const express = require('express');
const {
  getUserDashboard,
  updateProfile,
  changePassword,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/dashboard', getUserDashboard);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);

module.exports = router;
