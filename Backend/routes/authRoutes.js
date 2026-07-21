/**
 * @file routes/authRoutes.js
 * @description Express router for authentication endpoints.
 *
 * Routes:
 *  POST /api/auth/register
 *  POST /api/auth/login
 *  POST /api/auth/forgot-password
 *  POST /api/auth/reset-password/:token
 *  GET  /api/auth/me  (protected)
 */

const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');

const {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

// Stricter rate limit for auth routes — prevents brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000,                // Increased for development/testing
  message: { success: false, message: 'Too many authentication attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPassword);

// Protected route — requires a valid JWT
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);

module.exports = router;
