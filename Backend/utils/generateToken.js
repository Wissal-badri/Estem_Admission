/**
 * @file utils/generateToken.js
 * @description JWT token generation utilities.
 *
 * Centralizes all token creation logic so the signing algorithm,
 * secret, and expiry are defined in one place and consistent across the app.
 */

const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT access token for a given user ID.
 * Access tokens are short-lived (default: 15 minutes in production).
 *
 * @param {string} userId - The MongoDB ObjectId of the user (_id)
 * @returns {string} - Signed JWT token string
 */
const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * Generate a signed JWT refresh token for a given user ID.
 * Refresh tokens are long-lived (default: 30 days) and used to get new access tokens.
 *
 * @param {string} userId - The MongoDB ObjectId of the user (_id)
 * @returns {string} - Signed JWT refresh token string
 */
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + '_refresh',
    { expiresIn: '30d' }
  );
};

/**
 * Generate a random hex token for password reset or email verification.
 * This is NOT a JWT — it's a random string stored (hashed) in the database.
 *
 * @returns {string} - Random hex string (40 chars)
 */
const generateResetToken = () => {
  const crypto = require('crypto');
  return crypto.randomBytes(20).toString('hex');
};

/**
 * Hash a token using SHA-256 (for storing reset/verification tokens in the DB).
 * We store the hash, never the raw token, for security.
 *
 * @param {string} token - The raw token to hash
 * @returns {string} - The SHA-256 hash of the token
 */
const hashToken = (token) => {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(token).digest('hex');
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateResetToken,
  hashToken,
};
