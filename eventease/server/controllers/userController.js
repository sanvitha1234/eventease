const User = require('../models/User');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Wishlist = require('../models/Wishlist');
const Notification = require('../models/Notification');

// @desc    Get user dashboard overview summary
// @route   GET /api/users/dashboard
// @access  Private
const getUserDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const [bookings, payments, wishlistCount, unreadNotifications] = await Promise.all([
      Booking.find({ user: userId })
        .populate('event', 'title date time venue city location image category status showtimes')
        .populate('paymentRef', 'paymentId status method upiApp isDemo')
        .sort({ createdAt: -1 }),
      Payment.find({ user: userId, status: 'success' }).select('amount'),
      Wishlist.countDocuments({ user: userId }),
      Notification.countDocuments({ user: userId, isRead: false }),
    ]);

    const confirmedBookings = bookings.filter((b) => b.bookingStatus === 'confirmed');
    const upcomingEvents = confirmedBookings.filter(
      (b) => b.event && new Date(b.event.date) >= now && b.event.status !== 'completed'
    ).length;
    const completedEvents = confirmedBookings.filter(
      (b) => b.event && (new Date(b.event.date) < now || b.event.status === 'completed')
    ).length;
    const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      stats: {
        totalBookings: bookings.length,
        confirmedBookings: confirmedBookings.length,
        upcomingEvents,
        completedEvents,
        wishlistCount,
        unreadNotifications,
        totalSpent,
      },
      recentBookings: bookings.slice(0, 5),
      nextUpcomingBooking:
        confirmedBookings.find((b) => b.event && new Date(b.event.date) >= now) || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged-in user's profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (email && email.toLowerCase().trim() !== user.email) {
      const existing = await User.findOne({ email: email.toLowerCase().trim(), _id: { $ne: user._id } });
      if (existing) {
        return res.status(409).json({ message: 'That email address is already in use' });
      }
      user.email = email.toLowerCase().trim();
    }

    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change logged-in user's password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide current password and new password' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserDashboard,
  updateProfile,
  changePassword,
};
