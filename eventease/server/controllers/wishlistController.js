const Wishlist = require('../models/Wishlist');
const Event = require('../models/Event');

// @desc    Get current user's wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res, next) => {
  try {
    const items = await Wishlist.find({ user: req.user._id })
      .populate('event')
      .sort({ createdAt: -1 });
    // Filter out items whose events were deleted
    const validItems = items.filter((item) => item.event !== null);
    res.json({ wishlist: validItems });
  } catch (error) {
    next(error);
  }
};

// @desc    Add or toggle event in wishlist
// @route   POST /api/wishlist
// @access  Private
const toggleWishlist = async (req, res, next) => {
  try {
    const { eventId } = req.body;
    if (!eventId) {
      return res.status(400).json({ message: 'Event ID is required' });
    }

    const eventExists = await Event.findById(eventId);
    if (!eventExists) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const existing = await Wishlist.findOne({ user: req.user._id, event: eventId });
    if (existing) {
      await existing.deleteOne();
      return res.json({ saved: false, message: 'Removed from wishlist' });
    }

    await Wishlist.create({ user: req.user._id, event: eventId });
    res.status(201).json({ saved: true, message: 'Added to wishlist' });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove event from wishlist
// @route   DELETE /api/wishlist/:eventId
// @access  Private
const removeFromWishlist = async (req, res, next) => {
  try {
    await Wishlist.findOneAndDelete({ user: req.user._id, event: req.params.eventId });
    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getWishlist, toggleWishlist, removeFromWishlist };
