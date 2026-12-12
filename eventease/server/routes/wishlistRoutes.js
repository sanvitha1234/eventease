const express = require('express');
const {
  getWishlist,
  toggleWishlist,
  removeFromWishlist,
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getWishlist);
router.post('/', toggleWishlist);
router.delete('/:eventId', removeFromWishlist);

module.exports = router;
