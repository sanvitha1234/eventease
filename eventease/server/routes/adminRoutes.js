const express = require('express');
const {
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
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/overview', getAdminOverview);
router.get('/bookings', getAllBookings);
router.patch('/bookings/:id', updateBookingStatus);
router.get('/users', getAllUsers);
router.get('/users/:id/bookings', getUserBookingHistory);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/payments', getAllPayments);
router.get('/messages', getContactMessages);
router.patch('/messages/:id/read', markMessageRead);
router.delete('/messages/:id', deleteContactMessage);
router.post('/verify-ticket', verifyAndCheckInTicket);
router.post('/broadcast', broadcastNotification);

module.exports = router;
