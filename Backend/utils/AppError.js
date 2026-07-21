/**
 * @file utils/AppError.js
 * @description Custom error class for operational (expected) application errors.
 *
 * Why a custom error class?
 * Extending the native Error class allows us to:
 *  1. Attach a statusCode to the error (so we don't need to pass it separately)
 *  2. Mark the error as "operational" — errors we anticipate and handle gracefully
 *     (vs. programming errors caused by bugs, which are unexpected)
 *  3. Let the global error handler differentiate between these two types
 *
 * Usage:
 *   throw new AppError('User not found', 404);
 *   next(new AppError('Unauthorized', 401));
 */

class AppError extends Error {
  /**
   * @param {string} message - Human-readable error description (sent to the client)
   * @param {number} statusCode - HTTP status code (e.g., 400, 401, 403, 404, 500)
   */
  constructor(message, statusCode) {
    // Call the parent Error constructor with the message
    super(message);

    this.statusCode = statusCode;

    // HTTP status semantics: 4xx = client error ('fail'), 5xx = server error ('error')
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';

    // isOperational = true marks this as an expected, handled error
    // The global error handler uses this to decide how much detail to reveal
    this.isOperational = true;

    // Capture a clean stack trace that doesn't include this constructor call
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
