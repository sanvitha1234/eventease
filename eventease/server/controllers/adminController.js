const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const ContactMessage = require('../models/ContactMessage');
const createNotification = require('../utils/createNotification');

// @desc    Admin overview analytics & charts
// @route   GET /api/admin/overview
// @access  Private/Admin
const getAdminOverview = async (req, res, next) => {
  try {
    const now = new Date();

    const [
      totalUsers,
      totalEvents,
      upcomingEventsCount,
      totalBookings,
      verifiedPayments,
      recentBookings,
      eventsByCategory,
      recentPayments,
      unreadMessagesCount,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Event.countDocuments(),
      Event.countDocuments({ date: { $gte: now }, status: { $ne: 'cancelled' } }),
      Booking.countDocuments(),
      Payment.find({ status: 'success' }).select('amount createdAt'),
      Booking.find()
        .populate('user', 'name email')
        .populate('event', 'title date venue')
        .populate('paymentRef', 'paymentId status method')
        .sort({ createdAt: -1 })
        .limit(8),
      Event.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, seats: { $sum: '$totalSeats' } } },
        { $sort: { count: -1 } },
      ]),
      Payment.aggregate([
        { $match: { status: 'success' } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$amount' },
            transactions: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
      ]),
      ContactMessage.countDocuments({ status: 'unread' }),
    ]);

    const totalRevenue = verifiedPayments.reduce((sum, p) => sum + p.amount, 0);

    const bookingsByStatusAgg = await Booking.aggregate([
      { $group: { _id: '$bookingStatus', count: { $sum: 1 } } },
    ]);

    res.json({
      stats: {
        totalUsers,
        totalEvents,
        upcomingEventsCount,
        totalBookings,
        totalRevenue,
        verifiedTransactions: verifiedPayments.length,
        unreadMessagesCount,
      },
      charts: {
        revenueTrend: recentPayments.map((d) => ({
          date: d._id,
          revenue: d.revenue,
          transactions: d.transactions,
        })),
        categoryDistribution: eventsByCategory.map((c) => ({
          category: c._id,
          events: c.count,
          seats: c.seats,
        })),
        bookingStatusDistribution: bookingsByStatusAgg.map((b) => ({
          status: b._id,
          count: b.count,
        })),
      },
      recentBookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin get all bookings with search/filter
// @route   GET /api/admin/bookings
// @access  Private/Admin
const getAllBookings = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    const query = {};
    if (status && status !== 'all') query.bookingStatus = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.bookingId = regex;
    }

    const bookings = await Booking.find(query)
      .populate('user', 'name email phone')
      .populate('event', 'title date time venue category')
      .populate('paymentRef', 'paymentId method upiApp status amount isDemo verifiedAt')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin update booking status (confirm, cancel, refund)
// @route   PATCH /api/admin/bookings/:id
// @access  Private/Admin
const updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingStatus, reason } = req.body;
    const allowed = ['pending', 'confirmed', 'cancelled', 'refunded'];
    if (!allowed.includes(bookingStatus)) {
      return res.status(400).json({ message: 'Invalid booking status' });
    }

    const booking = await Booking.findById(req.params.id).populate('event', 'title');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const wasConfirmedPaid = booking.bookingStatus === 'confirmed' && booking.paymentStatus === 'paid';

    if ((bookingStatus === 'cancelled' || bookingStatus === 'refunded') && wasConfirmedPaid) {
      await Event.findOneAndUpdate(
        { _id: booking.event._id, 'ticketCategories.name': booking.ticketCategory },
        {
          $inc: {
            'ticketCategories.$.availableSeats': booking.quantity,
            availableSeats: booking.quantity,
          },
        }
      );
      if (bookingStatus === 'refunded') {
        booking.paymentStatus = 'refunded';
        if (booking.paymentRef) {
          await Payment.findByIdAndUpdate(booking.paymentRef, { status: 'refunded' });
        }
      }
    }

    booking.bookingStatus = bookingStatus;
    if (reason) booking.cancellationReason = reason;
    await booking.save();

    await createNotification({
      user: booking.user,
      title: `Booking ${bookingStatus.charAt(0).toUpperCase() + bookingStatus.slice(1)}`,
      message: `Admin updated booking ${booking.bookingId} (${booking.event?.title || 'Event'}) to ${bookingStatus}.`,
      type: bookingStatus === 'cancelled' || bookingStatus === 'refunded' ? 'cancellation' : 'booking',
      relatedBooking: booking._id,
    });

    res.json({ message: 'Booking status updated', booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin get all users with search
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const query = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    const bookingCounts = await Booking.aggregate([
      { $group: { _id: '$user', count: { $sum: 1 }, spent: { $sum: '$totalAmount' } } },
    ]);
    const countMap = new Map(bookingCounts.map((b) => [b._id.toString(), b]));

    const enriched = users.map((u) => {
      const info = countMap.get(u._id.toString()) || { count: 0, spent: 0 };
      return {
        ...u.toObject(),
        bookingCount: info.count,
        totalSpent: info.spent,
      };
    });

    res.json({ users: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin get specific user's booking history
// @route   GET /api/admin/users/:id/bookings
// @access  Private/Admin
const getUserBookingHistory = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.params.id })
      .populate('event', 'title date venue category')
      .populate('paymentRef', 'paymentId status amount method')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin toggle user active/inactive
// @route   PATCH /api/admin/users/:id/toggle-status
// @access  Private/Admin
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      message: `User account ${user.isActive ? 'activated' : 'deactivated'}`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin get all payment transactions
// @route   GET /api/admin/payments
// @access  Private/Admin
const getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('user', 'name email')
      .populate({
        path: 'booking',
        select: 'bookingId ticketCategory quantity event',
        populate: { path: 'event', select: 'title' },
      })
      .sort({ createdAt: -1 });
    res.json({ payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin get all contact messages
// @route   GET /api/admin/messages
// @access  Private/Admin
const getContactMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ messages });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin mark contact message as read
// @route   PATCH /api/admin/messages/:id/read
// @access  Private/Admin
const markMessageRead = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: 'read' },
      { new: true }
    );
    if (!msg) {
      return res.status(404).json({ message: 'Message not found' });
    }
    res.json({ message: 'Marked as read', contactMessage: msg });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin delete contact message
// @route   DELETE /api/admin/messages/:id
// @access  Private/Admin
const deleteContactMessage = async (req, res, next) => {
  try {
    const msg = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!msg) {
      return res.status(404).json({ message: 'Message not found' });
    }
    res.json({ message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};

const Notification = require('../models/Notification');

// @desc    Admin verify & check-in a ticket by Booking ID
// @route   POST /api/admin/verify-ticket
// @access  Private/Admin
const verifyAndCheckInTicket = async (req, res, next) => {
  try {
    const { bookingId, markCheckedIn = true } = req.body;
    if (!bookingId || !bookingId.trim()) {
      return res.status(400).json({ message: 'Please enter a Booking ID to verify' });
    }

    const booking = await Booking.findOne({ bookingId: bookingId.trim().toUpperCase() })
      .populate('user', 'name email phone')
      .populate('event', 'title date time venue location')
      .populate('paymentRef', 'paymentId status amount method isDemo');

    if (!booking) {
      return res.status(404).json({ valid: false, message: `No booking found with ID ${bookingId}` });
    }

    if (booking.bookingStatus !== 'confirmed' || booking.paymentStatus !== 'paid') {
      return res.status(400).json({
        valid: false,
        message: `Ticket is NOT valid for entry (Booking: ${booking.bookingStatus}, Payment: ${booking.paymentStatus})`,
        booking,
      });
    }

    const alreadyCheckedIn = booking.checkedIn;
    if (markCheckedIn && !alreadyCheckedIn) {
      booking.checkedIn = true;
      booking.checkedInAt = new Date();
      await booking.save();
    }

    res.json({
      valid: true,
      alreadyCheckedIn,
      message: alreadyCheckedIn
        ? `Ticket ${booking.bookingId} was already checked in at ${new Date(booking.checkedInAt).toLocaleTimeString('en-IN')}.`
        : `Ticket ${booking.bookingId} verified & checked in successfully!`,
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin broadcast notification to all active users (or attendees of an event)
// @route   POST /api/admin/broadcast
// @access  Private/Admin
const broadcastNotification = async (req, res, next) => {
  try {
    const { title, message, type = 'event', eventId } = req.body;
    if (!title?.trim() || !message?.trim()) {
      return res.status(400).json({ message: 'Title and message are required for broadcast' });
    }

    let recipientIds = [];
    if (eventId) {
      const bookings = await Booking.find({ event: eventId, bookingStatus: 'confirmed' }).distinct('user');
      recipientIds = bookings;
    } else {
      const users = await User.find({ role: 'user', isActive: true }).select('_id');
      recipientIds = users.map((u) => u._id);
    }

    if (recipientIds.length === 0) {
      return res.status(400).json({ message: 'No eligible recipients found for this broadcast' });
    }

    await Notification.insertMany(
      recipientIds.map((uid) => ({
        user: uid,
        title: title.trim(),
        message: message.trim(),
        type,
      }))
    );

    res.status(201).json({
      message: `Broadcast sent to ${recipientIds.length} user(s)!`,
      recipients: recipientIds.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminOverview,
  getAllBookings,
  updateBookingStatus,
  getAllUsers,
  getUserBookingHistory,
  toggleUserStatus,
  getAllPayments,
  getContactMessages,
  markMessageRead,
  deleteContactMessage,
  verifyAndCheckInTicket,
  broadcastNotification,
};
