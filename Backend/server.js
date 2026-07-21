/**
 * @file server.js
 * @description Application entry point for the ESTEM REST API.
 *
 * This file is responsible for:
 *  1. Loading environment variables from .env
 *  2. Connecting to the MongoDB database
 *  3. Initialising the Express application with all middleware
 *  4. Mounting all API routes under the /api prefix
 *  5. Attaching global error handling middleware
 *  6. Starting the HTTP server on the configured PORT
 *
 * Keep this file lean — configuration and business logic live in
 * their respective modules (config/, routes/, middlewares/).
 */

// ─────────────────────────────────────────────
// 1. Environment Variables (must be first!)
// ─────────────────────────────────────────────
const dotenv = require('dotenv');
dotenv.config();

// ─────────────────────────────────────────────
// 2. Core Dependencies
// ─────────────────────────────────────────────
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');

// ─────────────────────────────────────────────
// 3. Internal Modules
// ─────────────────────────────────────────────
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');
const logger = require('./utils/logger');

// ─────────────────────────────────────────────
// 4. Route Imports
// ─────────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const prospectRoutes = require('./routes/prospectRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const documentRoutes = require('./routes/documentRoutes');
const chatRoutes = require('./routes/chatRoutes');
const statsRoutes = require('./routes/statsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const ttsRoutes = require('./routes/ttsRoutes');

// ─────────────────────────────────────────────
// 5. Connect to MongoDB
// ─────────────────────────────────────────────
connectDB();

// ─────────────────────────────────────────────
// 6. Express Application Setup
// ─────────────────────────────────────────────
const app = express();

// ── Security Headers ──────────────────────────
// helmet sets various HTTP headers to protect against common web vulnerabilities
app.use(helmet());

// ── CORS ──────────────────────────────────────
// Allow requests from the configured frontend origin(s).
// Vite may shift to port 5174 if 5173 is taken, so both are whitelisted.
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
].filter(Boolean); // remove undefined if CLIENT_URL not set

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests (no origin) and whitelisted origins
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS policy: origin "${origin}" not allowed.`));
      }
    },
    credentials: true, // Allow cookies to be sent
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ── Rate Limiting ─────────────────────────────
// Limit each IP to 100 requests per 15 minutes (applies globally)
// Auth routes have a stricter limit defined in the route file
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', globalLimiter);

// ── Body Parsers ──────────────────────────────
// Parse incoming JSON bodies (limit prevents large payload attacks)
app.use(express.json({ limit: '50mb' }));
// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ── NoSQL Injection Sanitization ──────────────
// Strips $ and . from user-supplied data to prevent MongoDB operator injection
app.use(mongoSanitize());

// ── HTTP Request Logging ──────────────────────
// In development: colorful, verbose logs. In production: combined format to file.
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  // In production, log to a file (handled by the Winston logger stream)
  app.use(
    morgan('combined', {
      stream: { write: (message) => logger.info(message.trim()) },
    })
  );
}

// ── Static File Serving ───────────────────────
// Serve files from the /uploads directory at the /uploads URL path
// This allows the frontend to access uploaded documents
app.use('/uploads', express.static('uploads'));

// ─────────────────────────────────────────────
// 7. API Routes
// ─────────────────────────────────────────────
// All routes are prefixed with /api for clear separation from static files
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/prospects', prospectRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/tts', ttsRoutes);

// ── Health Check Endpoint ─────────────────────
// A simple endpoint to verify the API is running (used by monitoring tools)
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🎓 ESTEM API is running...',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────
// 8. Error Handling Middleware (must be LAST)
// ─────────────────────────────────────────────
// notFound handles any request that doesn't match the routes above
app.use(notFound);
// errorHandler catches all errors passed via next(error) and returns a clean JSON response
app.use(errorHandler);

// ─────────────────────────────────────────────
// 9. Start HTTP Server
// ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// ── Graceful Shutdown ─────────────────────────
// Handle unhandled promise rejections (e.g., DB connection failure after startup)
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  // Close the server gracefully before exiting
  server.close(() => {
    logger.error('Server closed due to unhandled rejection. Exiting...');
    process.exit(1);
  });
});

// Handle uncaught synchronous exceptions
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});

module.exports = app; // Export for testing purposes

// triggered restart
