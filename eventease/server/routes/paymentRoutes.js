const express = require('express');
const {
  getPaymentConfig,
  createPaymentOrder,
  verifyDemoPayment,
  verifyRazorpayPayment,
  getMyPayments,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/config', getPaymentConfig);
router.get('/my', getMyPayments);
router.post('/create-order', createPaymentOrder);
router.post('/verify-demo', verifyDemoPayment);
router.post('/verify-razorpay', verifyRazorpayPayment);

module.exports = router;
