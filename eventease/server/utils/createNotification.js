const Notification = require('../models/Notification');

const createNotification = async ({ user, title, message, type = 'system', relatedBooking = null }) => {
  try {
    return await Notification.create({
      user,
      title,
      message,
      type,
      relatedBooking,
    });
  } catch (err) {
    console.error('Notification creation failed:', err.message);
    return null;
  }
};

module.exports = createNotification;
