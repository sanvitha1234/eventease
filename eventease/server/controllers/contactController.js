const ContactMessage = require('../models/ContactMessage');

// @desc    Submit a contact form message
// @route   POST /api/contact
// @access  Public
const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Please fill in all contact form fields' });
    }

    const contact = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });

    res.status(201).json({
      message: 'Thank you for reaching out! Your message has been received by our team.',
      contact: {
        _id: contact._id,
        createdAt: contact.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitContactMessage };
