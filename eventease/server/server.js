const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const ensureSeeded = require('./utils/ensureSeeded');
const { sampleEvents } = require('./utils/seedData');
const { uploadDir } = require('./middleware/uploadMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const contactRoutes = require('./routes/contactRoutes');

const app = express();

// Normalize allowed origins from CLIENT_URL (supports comma-separated Netlify/local URLs)
const normalizeOrigin = (url) => (url ? url.trim().replace(/\/+$/, '') : '');
const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = normalizeOrigin(origin);
      if (
        configuredOrigins.includes('*') ||
        configuredOrigins.includes(cleanOrigin) ||
        (process.env.NODE_ENV !== 'production' && cleanOrigin.startsWith('http://localhost:'))
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static uploads directory
app.use('/uploads', express.static(uploadDir));

// Ensure MongoDB Atlas connection & one-time auto-seed in serverless environments
const ensureDatabaseReady = async () => {
  await connectDB();
  if (!global._eventeaseSeedPromise) {
    global._eventeaseSeedPromise = ensureSeeded({ sampleEvents }).catch((err) => {
      global._eventeaseSeedPromise = null;
      console.error('Seed check error:', err.message);
    });
  }
  await global._eventeaseSeedPromise;
};

app.get('/', (req, res, next) => {
  if (process.env.SERVE_CLIENT === 'true') {
    return next();
  }
  res.json({
    status: 'ok',
    service: 'EventEase API Server',
    health: '/api/health',
  });
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    res.json({
      status: 'ok',
      database: 'connected',
      service: 'EventEase API',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: error.message,
    });
  }
});

// Lazy DB connection middleware for all /api routes (required for Vercel serverless)
app.use('/api', async (req, res, next) => {
  try {
    await ensureDatabaseReady();
    next();
  } catch (error) {
    res.status(500).json({ message: 'Database connection failed', error: error.message });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/contact', contactRoutes);

// Optional single-service static client serving when SERVE_CLIENT=true
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (process.env.SERVE_CLIENT === 'true' && fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get(/^\/(?!api|uploads).*/, (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await ensureDatabaseReady();
  app.listen(PORT, () => {
    console.log(`EventEase server running on http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
