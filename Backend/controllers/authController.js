/**
 * @file controllers/authController.js
 * @description Authentication controller — handles all auth-related HTTP requests.
 *
 * Endpoints managed:
 *  POST /api/auth/register   → Register a new prospect
 *  POST /api/auth/login      → Login (prospect or admin)
 *  POST /api/auth/logout     → Logout (invalidate token client-side)
 *  POST /api/auth/forgot-password → Request a password reset link
 *  POST /api/auth/reset-password/:token → Reset password using the token
 *  GET  /api/auth/me         → Get the currently authenticated user
 */

const User = require('../models/User');
const Prospect = require('../models/Prospect');
const AppError = require('../utils/AppError');
const asyncWrapper = require('../utils/asyncWrapper');
const { generateAccessToken, generateResetToken, hashToken } = require('../utils/generateToken');
const emailService = require('../services/emailService');
const logger = require('../utils/logger');

// ── Helper: Send Token Response ────────────────────────────────────────────────
/**
 * Generates a JWT, attaches it to the response, and sends the user data.
 * Centralizes the "login success" response pattern used in register and login.
 *
 * @param {Object} user - The user document
 * @param {number} statusCode - HTTP status code (200 or 201)
 * @param {Response} res - Express response object
 */
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateAccessToken(user._id);

  // Remove sensitive fields before sending to client
  const userResponse = {
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };

  res.status(statusCode).json({
    success: true,
    token,
    user: userResponse,
  });
};

// ─────────────────────────────────────────────
// @route   POST /api/auth/register
// @desc    Register a new prospect user
// @access  Public
// ─────────────────────────────────────────────
const register = asyncWrapper(async (req, res, next) => {
  const { firstName, lastName, email, password, phone } = req.body;

  // Check if the email is already registered
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('An account with this email already exists.', 400));
  }

  // Create the User record (password is hashed by the pre-save hook in User model)
  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    role: 'prospect', // New registrations are always prospects; admins are created manually
  });

  // Create an associated (initially empty) Prospect profile
  await Prospect.create({ user: user._id });

  // Send welcome email (non-blocking — a failure here shouldn't stop registration)
  emailService.sendWelcomeEmail(user).catch((err) => {
    logger.error(`Welcome email failed for ${user.email}: ${err.message}`);
  });

  logger.info(`New prospect registered: ${user.email}`);

  sendTokenResponse(user, 201, res);
});

// ─────────────────────────────────────────────
// @route   POST /api/auth/login
// @desc    Login with email and password
// @access  Public
// ─────────────────────────────────────────────
const login = asyncWrapper(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate that both fields are provided
  if (!email || !password) {
    return next(new AppError('Please provide both email and password.', 400));
  }

  // Find the user and explicitly include the password field (which is select: false)
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  // Generic error message to prevent user enumeration attacks
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Please contact support.', 401));
  }

  // Update last login timestamp using findByIdAndUpdate to avoid
  // triggering the pre-save hook which would re-hash the already-hashed password
  await User.findByIdAndUpdate(user._id, {
    lastLoginAt: new Date(),
    loginAttempts: 0,
  });

  logger.info(`User logged in: ${user.email} (role: ${user.role})`);

  sendTokenResponse(user, 200, res);
});

// ─────────────────────────────────────────────
// @route   GET /api/auth/me
// @desc    Get the currently authenticated user
// @access  Private (requires valid JWT)
// ─────────────────────────────────────────────
const getMe = asyncWrapper(async (req, res, next) => {
  // req.user is populated by the protect middleware
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  res.status(200).json({
    success: true,
    user,
  });
});

// ─────────────────────────────────────────────
// @route   POST /api/auth/forgot-password
// @desc    Send a password reset email to the user
// @access  Public
// ─────────────────────────────────────────────
const forgotPassword = asyncWrapper(async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return next(new AppError('Please provide your email address.', 400));
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  // Always respond with success to prevent email enumeration
  // (Don't reveal whether the email exists in our system)
  if (!user) {
    return res.status(200).json({
      success: true,
      message: 'If an account with this email exists, you will receive a password reset link shortly.',
    });
  }

  // Generate and store the reset token (hashed version)
  const rawToken = generateResetToken();
  user.passwordResetToken = hashToken(rawToken);
  user.passwordResetExpire = new Date(Date.now() + 30 * 60 * 1000); // Expires in 30 minutes
  await user.save({ validateBeforeSave: false });

  // Send the reset email with the raw (unhashed) token in the link
  const sent = await emailService.sendPasswordReset(user, rawToken);

  if (!sent) {
    // Clean up the reset token if the email failed
    user.passwordResetToken = undefined;
    user.passwordResetExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new AppError('Failed to send the password reset email. Please try again.', 500));
  }

  res.status(200).json({
    success: true,
    message: 'Password reset link has been sent to your email address.',
  });
});

// ─────────────────────────────────────────────
// @route   POST /api/auth/reset-password/:token
// @desc    Reset password using the token from the email link
// @access  Public
// ─────────────────────────────────────────────
const resetPassword = asyncWrapper(async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!password) {
    return next(new AppError('Please provide a new password.', 400));
  }

  // Hash the incoming raw token to compare with the stored hash
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpire: { $gt: Date.now() }, // Token must not be expired
  });

  if (!user) {
    return next(new AppError('Password reset token is invalid or has expired.', 400));
  }

  // Set the new password (the pre-save hook will hash it)
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpire = undefined;
  await user.save();

  logger.info(`Password reset successfully for: ${user.email}`);

  // Log the user in automatically after reset
  sendTokenResponse(user, 200, res);
});

// ─────────────────────────────────────────────
// @route   PUT /api/auth/change-password
// @desc    Change password (for forced password change on first login)
// @access  Private
// ─────────────────────────────────────────────
const changePassword = asyncWrapper(async (req, res, next) => {
  const { password } = req.body;

  if (!password || password.length < 8) {
    return next(new AppError('Le mot de passe doit contenir au moins 8 caractères.', 400));
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    return next(new AppError('Utilisateur non trouvé.', 404));
  }

  // Update password and reset mustChangePassword flag
  user.password = password;
  user.mustChangePassword = false;
  await user.save();

  logger.info(`Password changed successfully for: ${user.email}`);

  // Send the updated user details back (without password)
  const userResponse = {
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    createdAt: user.createdAt,
    mustChangePassword: user.mustChangePassword,
  };

  res.status(200).json({
    success: true,
    message: 'Mot de passe mis à jour avec succès.',
    user: userResponse,
  });
});

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
};
