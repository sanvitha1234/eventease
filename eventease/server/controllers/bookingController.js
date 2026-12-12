const crypto = require('crypto');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const Payment = require('../models/Payment');
const createNotification = require('../utils/createNotification');

const generateBookingCode = () => {
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  const year = new Date().getFullYear();
  return `EE-${year}-${random}`;
};

// @desc    Create a pending booking (Step 1/2 -> Step 3)
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res, next) => {
  try {
    const { eventId, ticketCategory, showtime, quantity, idempotencyKey } = req.body;
    const qty = Number(quantity);

    if (!eventId || !ticketCategory || !qty || qty < 1 || qty > 10) {
      return res.status(400).json({ message: 'Valid event, ticket category, and quantity (1-10) are required' });
    }

    // Prevent duplicate booking creation if same idempotencyKey is submitted twice
    if (idempotencyKey) {
      const existing = await Booking.findOne({
        user: req.user._id,
        idempotencyKey,
      }).populate('event', 'title date time venue location image category organizer');
      if (existing) {
        return res.status(200).json({
          message: 'Existing booking session retrieved',
          booking: existing,
        });
      }
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.status === 'cancelled' || event.status === 'completed') {
      return res.status(400).json({ message: `Bookings are closed for this ${event.status} event` });
    }

    const categoryObj = event.ticketCategories.find((c) => c.name === ticketCategory);
    if (!categoryObj) {
      return res.status(400).json({ message: 'Selected ticket category does not exist for this event' });
    }

    if (categoryObj.availableSeats < qty) {
      return res.status(409).json({
        message: `Only ${categoryObj.availableSeats} seat(s) left in ${categoryObj.name}`,
      });
    }

    // Never trust prices sent from frontend — compute strictly on backend
    const pricePerTicket = categoryObj.price;
    const convenienceFee = 0;
    const totalAmount = pricePerTicket * qty + convenienceFee;

    const selectedShowtime =
      (showtime && String(showtime).trim()) ||
      (event.showtimes?.[0] ? `${event.showtimes[0].label} • ${event.showtimes[0].stage}` : event.time);

    const booking = await Booking.create({
      bookingId: generateBookingCode(),
      user: req.user._id,
      event: event._id,
      ticketCategory: categoryObj.name,
      showtime: selectedShowtime,
      quantity: qty,
      pricePerTicket,
      convenienceFee,
      totalAmount,
      bookingStatus: 'pending',
      paymentStatus: 'pending',
      idempotencyKey: idempotencyKey || undefined,
    });

    const populated = await Booking.findById(booking._id).populate(
      'event',
      'title date time endTime venue location image category organizer'
    );

    res.status(201).json({
      message: 'Booking summary created. Proceed to payment to confirm your tickets.',
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's bookings
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event', 'title date time endTime venue location image category status organizer')
      .populate('paymentRef', 'paymentId method upiApp status amount verifiedAt isDemo')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking by Mongo _id or human bookingId
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const param = req.params.id;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(param);
    const booking = await Booking.findOne(isObjectId ? { _id: param } : { bookingId: param })
      .populate('event', 'title date time endTime venue location image category status organizer')
      .populate('user', 'name email phone')
      .populate('paymentRef', 'paymentId method upiApp upiId status amount verifiedAt isDemo gatewayPaymentId');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event', 'title');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.bookingStatus === 'cancelled' || booking.bookingStatus === 'refunded') {
      return res.status(400).json({ message: 'This booking is already cancelled' });
    }

    const wasConfirmed = booking.bookingStatus === 'confirmed' && booking.paymentStatus === 'paid';

    if (wasConfirmed) {
      // Restore reserved seats atomically
      await Event.findOneAndUpdate(
        {
          _id: booking.event._id,
          'ticketCategories.name': booking.ticketCategory,
        },
        {
          $inc: {
            'ticketCategories.$.availableSeats': booking.quantity,
            availableSeats: booking.quantity,
          },
        }
      );

      booking.bookingStatus = 'refunded';
      booking.paymentStatus = 'refunded';

      if (booking.paymentRef) {
        await Payment.findByIdAndUpdate(booking.paymentRef, { status: 'refunded' });
      }
    } else {
      booking.bookingStatus = 'cancelled';
    }

    booking.cancellationReason = req.body.reason || 'Cancelled by user';
    await booking.save();

    await createNotification({
      user: booking.user,
      title: 'Booking Cancelled',
      message: `Your booking ${booking.bookingId} for ${booking.event?.title || 'the event'} has been ${
        wasConfirmed ? 'cancelled and marked for refund' : 'cancelled'
      }.`,
      type: 'cancellation',
      relatedBooking: booking._id,
    });

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};
