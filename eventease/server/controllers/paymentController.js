const crypto = require('crypto');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Event = require('../models/Event');
const createNotification = require('../utils/createNotification');
const sendEmail = require('../utils/sendEmail');

const generatePaymentCode = () => {
  return `PAY-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
};

const isRazorpayConfigured = () => {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
};

// Helper to confirm booking & decrement seats atomically after verified/simulated payment
const finalizeBookingAfterPayment = async ({ booking, payment }) => {
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: booking.event,
      ticketCategories: {
        $elemMatch: {
          name: booking.ticketCategory,
          availableSeats: { $gte: booking.quantity },
        },
      },
    },
    {
      $inc: {
        'ticketCategories.$.availableSeats': -booking.quantity,
        availableSeats: -booking.quantity,
      },
    },
    { new: true }
  );

  if (!updatedEvent) {
    return { error: 'Not enough seats remaining for this ticket category' };
  }

  const qrPayload = JSON.stringify({
    app: 'EventEase',
    bookingId: booking.bookingId,
    paymentId: payment.paymentId,
    eventId: booking.event.toString(),
    category: booking.ticketCategory,
    showtime: booking.showtime || updatedEvent.time,
    tickets: booking.quantity,
    verified: true,
  });

  booking.bookingStatus = 'confirmed';
  booking.paymentStatus = 'paid';
  booking.paymentRef = payment._id;
  booking.ticketIssuedAt = new Date();
  booking.qrPayload = qrPayload;
  await booking.save();

  await createNotification({
    user: booking.user,
    title: 'Booking Confirmed!',
    message: `Your booking ${booking.bookingId} for ${updatedEvent.title} (${booking.quantity}x ${booking.ticketCategory}) is confirmed. Your digital ticket is ready.`,
    type: 'booking',
    relatedBooking: booking._id,
  });

  await createNotification({
    user: booking.user,
    title: 'Payment Verified',
    message: `Payment ${payment.paymentId} of ₹${payment.amount} was ${
      payment.isDemo ? 'verified in Demo Mode' : 'verified via Razorpay'
    } for booking ${booking.bookingId}.`,
    type: 'payment',
    relatedBooking: booking._id,
  });

  return { updatedEvent, booking };
};

// @desc    Get payment gateway config (safe public info only)
// @route   GET /api/payments/config
// @access  Private
const getPaymentConfig = async (req, res) => {
  const razorpayConfigured = isRazorpayConfigured();
  res.json({
    paymentMode: razorpayConfigured && process.env.PAYMENT_MODE === 'razorpay' ? 'razorpay' : 'demo',
    razorpayConfigured,
    razorpayKeyId: razorpayConfigured ? process.env.RAZORPAY_KEY_ID : null,
    demoUpiHandle: 'eventease.demo@upi',
  });
};

// @desc    Initialize payment order (UPI Demo or Razorpay test mode)
// @route   POST /api/payments/create-order
// @access  Private
const createPaymentOrder = async (req, res, next) => {
  try {
    const { bookingId, method = 'upi_demo', upiApp = 'Google Pay', upiId = '' } = req.body;

    const booking = await Booking.findById(bookingId).populate('event', 'title ticketCategories');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to pay for this booking' });
    }

    if (booking.paymentStatus === 'paid' || booking.bookingStatus === 'confirmed') {
      return res.status(409).json({
        message: 'This booking has already been paid and confirmed. Duplicate payment is prevented.',
      });
    }

    if (booking.bookingStatus === 'cancelled' || booking.bookingStatus === 'refunded') {
      return res.status(400).json({ message: 'Cannot pay for a cancelled booking' });
    }

    const cat = booking.event?.ticketCategories?.find((c) => c.name === booking.ticketCategory);
    if (!cat || cat.availableSeats < booking.quantity) {
      return res.status(409).json({ message: 'Insufficient seats available to complete this booking' });
    }

    const paymentCode = generatePaymentCode();

    // Razorpay Test Mode path when requested and configured
    if (method === 'razorpay') {
      if (!isRazorpayConfigured()) {
        return res.status(400).json({
          message: 'Razorpay keys are not configured on the server. Use Demo UPI Payment Mode instead.',
        });
      }

      const Razorpay = require('razorpay');
      const instance = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });

      const order = await instance.orders.create({
        amount: Math.round(booking.totalAmount * 100),
        currency: 'INR',
        receipt: booking.bookingId,
        notes: {
          bookingId: booking.bookingId,
          userId: req.user._id.toString(),
        },
      });

      const payment = await Payment.create({
        paymentId: paymentCode,
        booking: booking._id,
        user: req.user._id,
        amount: booking.totalAmount,
        currency: 'INR',
        method: 'razorpay',
        upiApp: 'Razorpay Checkout',
        gatewayOrderId: order.id,
        isDemo: false,
        status: 'created',
      });

      return res.status(201).json({
        mode: 'razorpay',
        order,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID,
        payment,
      });
    }

    // Clearly labelled Demo Payment Mode path
    const payment = await Payment.create({
      paymentId: paymentCode,
      booking: booking._id,
      user: req.user._id,
      amount: booking.totalAmount,
      currency: 'INR',
      method: 'upi_demo',
      upiApp: upiApp || 'Google Pay',
      upiId: upiId ? upiId.trim() : '',
      gatewayOrderId: `DEMO-ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      isDemo: true,
      status: 'created',
    });

    const upiQrUri = `upi://pay?pa=eventease.demo@upi&pn=EventEase%20Demo&am=${booking.totalAmount}&cu=INR&tr=${payment.paymentId}&tn=Booking%20${booking.bookingId}`;

    res.status(201).json({
      mode: 'demo',
      payment,
      upiQrUri,
      message: 'Demo UPI payment session initialized. Select Simulate Success or Simulate Failure to verify.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Demo UPI Payment (explicit simulated success or failure)
// @route   POST /api/payments/verify-demo
// @access  Private
const verifyDemoPayment = async (req, res, next) => {
  try {
    const { bookingId, paymentId, outcome, upiApp, upiId } = req.body;

    if (!bookingId || !paymentId || !['success', 'failed'].includes(outcome)) {
      return res.status(400).json({
        message: 'bookingId, paymentId, and explicit outcome ("success" or "failed") are required',
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (booking.paymentStatus === 'paid' || booking.bookingStatus === 'confirmed') {
      return res.status(409).json({ message: 'Duplicate payment rejected: booking is already confirmed' });
    }

    const payment = await Payment.findOne({ _id: paymentId, booking: booking._id });
    if (!payment) {
      return res.status(404).json({ message: 'Payment session not found for this booking' });
    }
    if (payment.status === 'success') {
      return res.status(409).json({ message: 'Payment record has already been verified' });
    }

    if (upiApp) payment.upiApp = upiApp;
    if (upiId !== undefined) payment.upiId = String(upiId).trim();

    if (outcome === 'failed') {
      payment.status = 'failed';
      payment.failureReason = 'Simulated payment failure in Demo Mode';
      await payment.save();

      booking.paymentStatus = 'failed';
      booking.paymentRef = payment._id;
      await booking.save();

      await createNotification({
        user: booking.user,
        title: 'Payment Failed (Demo)',
        message: `Demo payment ${payment.paymentId} failed for booking ${booking.bookingId}. You can retry payment from your dashboard.`,
        type: 'payment',
        relatedBooking: booking._id,
      });

      const populatedFailed = await Booking.findById(booking._id)
        .populate('event', 'title date time venue location image category organizer')
        .populate('paymentRef');

      return res.status(200).json({
        success: false,
        message: 'Simulated payment failure recorded. Ticket was NOT issued.',
        booking: populatedFailed,
        payment,
      });
    }

    // outcome === 'success'
    payment.status = 'success';
    payment.verifiedAt = new Date();
    payment.gatewayPaymentId = `DEMO-UPI-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const result = await finalizeBookingAfterPayment({ booking, payment });
    if (result.error) {
      payment.status = 'failed';
      payment.failureReason = result.error;
      await payment.save();
      return res.status(409).json({ message: result.error });
    }

    await payment.save();

    await sendEmail({
      to: req.user.email,
      subject: `EventEase Ticket Confirmed - ${booking.bookingId}`,
      text: `Your booking ${booking.bookingId} for ${result.updatedEvent.title} is confirmed.`,
      html: `<h2>Booking Confirmed!</h2><p>Booking ID: <strong>${booking.bookingId}</strong></p><p>Event: ${result.updatedEvent.title}</p><p>Amount Paid: ₹${payment.amount}</p>`,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('event', 'title date time endTime venue location image category organizer')
      .populate('user', 'name email phone')
      .populate('paymentRef');

    res.json({
      success: true,
      message: 'Demo payment verified and digital ticket issued!',
      booking: populatedBooking,
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay Payment Signature (Server-side HMAC-SHA256)
// @route   POST /api/payments/verify-razorpay
// @access  Private
const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { bookingId, paymentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!isRazorpayConfigured()) {
      return res.status(400).json({ message: 'Razorpay is not configured on the server' });
    }

    if (!bookingId || !paymentId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing Razorpay verification parameters' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (booking.paymentStatus === 'paid' || booking.bookingStatus === 'confirmed') {
      return res.status(409).json({ message: 'Booking is already paid and confirmed' });
    }

    const payment = await Payment.findOne({ _id: paymentId, booking: booking._id });
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      payment.status = 'failed';
      payment.failureReason = 'Invalid Razorpay signature';
      await payment.save();

      booking.paymentStatus = 'failed';
      await booking.save();

      return res.status(400).json({ message: 'Payment signature verification failed' });
    }

    payment.status = 'success';
    payment.gatewayPaymentId = razorpay_payment_id;
    payment.gatewaySignature = razorpay_signature;
    payment.verifiedAt = new Date();

    const result = await finalizeBookingAfterPayment({ booking, payment });
    if (result.error) {
      payment.status = 'failed';
      payment.failureReason = result.error;
      await payment.save();
      return res.status(409).json({ message: result.error });
    }

    await payment.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('event', 'title date time endTime venue location image category organizer')
      .populate('user', 'name email phone')
      .populate('paymentRef');

    res.json({
      success: true,
      message: 'Razorpay payment verified and booking confirmed!',
      booking: populatedBooking,
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's payment history
// @route   GET /api/payments/my
// @access  Private
const getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate({
        path: 'booking',
        select: 'bookingId ticketCategory quantity bookingStatus event',
        populate: { path: 'event', select: 'title date venue' },
      })
      .sort({ createdAt: -1 });
    res.json({ payments });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPaymentConfig,
  createPaymentOrder,
  verifyDemoPayment,
  verifyRazorpayPayment,
  getMyPayments,
};
