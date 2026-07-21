/**
 * @file middlewares/authMiddleware.js
 * @description JWT-based authentication and role-based authorization middleware.
 *
 * Exports:
 *  - `protect` — Verifies the JWT token and attaches the decoded user to req.user
 *  - `restrictTo` — Role-based guard factory, restricts access to specific roles
 *
 * Usage in routes:
 *   router.get('/profile', protect, getProfile);
 *   router.get('/admin/stats', protect, restrictTo('admin'), getStats);
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncWrapper = require('../utils/asyncWrapper');

/**
 * Middleware: protect
 * Verifies the Bearer JWT token from the Authorization header.
 * On success, attaches the full user document (minus password) to req.user.
 * On failure, passes an AppError to the global error handler.
 */
const protect = asyncWrapper(async (req, res, next) => {
  // ── 1. Extract Token ────────────────────────────────────────────────────────
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Alternatively: token = req.cookies?.accessToken; (if using HTTP-only cookies)

  if (!token) {
    return next(new AppError('You are not authenticated. Please log in to access this resource.', 401));
  }

  // ── 2. Verify Token ─────────────────────────────────────────────────────────
  // jwt.verify throws JsonWebTokenError or TokenExpiredError if invalid
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // ── 3. Check if User Still Exists ──────────────────────────────────────────
  // The user may have been deleted after the token was issued
  const currentUser = await User.findById(decoded.id).select('-password');
  if (!currentUser) {
    return next(new AppError('The user associated with this token no longer exists.', 401));
  }

  // ── 4. Check if Account is Active ──────────────────────────────────────────
  if (!currentUser.isActive) {
    return next(new AppError('Your account has been deactivated. Please contact support.', 401));
  }

  // ── 5. Attach User to Request ───────────────────────────────────────────────
  req.user = currentUser;
  next();
});

/**
 * Middleware Factory: restrictTo
 * Creates a middleware that checks if the authenticated user has one of the allowed roles.
 * Must be used AFTER the `protect` middleware.
 *
 * @param {...string} roles - One or more allowed roles (e.g., 'admin', 'prospect')
 * @returns {Function} Express middleware function
 *
 * @example
 * router.delete('/users/:id', protect, restrictTo('admin'), deleteUser);
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    // req.user is set by the protect middleware
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', 403)
      );
    }
    next();
  };
};

module.exports = { protect, restrictTo };
