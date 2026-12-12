const express = require('express');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  updateLiveStatus,
  addEventReview,
  deleteEvent,
  uploadImage,
} = require('../controllers/eventController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getEvents);
router.get('/:id', getEventById);
router.post('/:id/reviews', protect, addEventReview);
router.post('/upload', protect, adminOnly, upload.single('image'), uploadImage);
router.post('/', protect, adminOnly, upload.single('image'), createEvent);
router.put('/:id', protect, adminOnly, upload.single('image'), updateEvent);
router.patch('/:id/live-status', protect, adminOnly, updateLiveStatus);
router.delete('/:id', protect, adminOnly, deleteEvent);

module.exports = router;
