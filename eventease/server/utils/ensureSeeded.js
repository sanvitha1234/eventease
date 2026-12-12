const User = require('../models/User');
const Event = require('../models/Event');

const ensureSeeded = async ({ sampleEvents = [] } = {}) => {
  try {
    // Ensure Demo Admin exists without overwriting custom users
    let adminUser = await User.findOne({ email: 'admin@eventease.com' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'EventEase Admin',
        email: 'admin@eventease.com',
        phone: '9876543210',
        password: 'Password@123',
        role: 'admin',
        isActive: true,
      });
    } else if (!adminUser.isActive || adminUser.role !== 'admin') {
      adminUser.isActive = true;
      adminUser.role = 'admin';
      await adminUser.save();
    }

    // Ensure Demo User exists
    let demoUser = await User.findOne({ email: 'user@eventease.com' });
    if (!demoUser) {
      demoUser = await User.create({
        name: 'Aarav Sharma',
        email: 'user@eventease.com',
        phone: '9123456780',
        password: 'Password@123',
        role: 'user',
        isActive: true,
      });
    } else if (!demoUser.isActive) {
      demoUser.isActive = true;
      await demoUser.save();
    }

    // Auto-seed events only if database has 0 events
    const eventCount = await Event.countDocuments();
    if (eventCount === 0 && sampleEvents.length > 0) {
      await Event.syncIndexes();
      const created = await Event.insertMany(
        sampleEvents.map((e) => ({ ...e, createdBy: adminUser._id }))
      );
      for (const ev of created) {
        await ev.save();
      }
      console.log(`Auto-seeded ${created.length} live shows.`);
    }

    return { adminUser, demoUser };
  } catch (error) {
    console.error('Auto-seed check failed:', error.message);
    return {};
  }
};

module.exports = ensureSeeded;
