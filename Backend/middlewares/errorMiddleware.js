/**
 * @file middlewares/errorMiddleware.js
 * @description Global error handling middleware for Express.
 *
 * This module exports two middleware functions:
 *
 *  1. `notFound` — Catches any request that doesn't match a defined route
 *     and forwards a 404 AppError to the error handler.
 *
 *  2. `errorHandler` — The central error handler. It processes all errors
 *     passed via `next(error)` and returns a consistent JSON error response.
 *     In development mode, it includes the full stack trace.
 *     In production mode, it only exposes operational (expected) errors.
 *
 * This middleware MUST be mounted LAST in server.js, after all routes.
 */

const AppError = require('../utils/AppError');

/**
 * Middleware: notFound
 * Intercepts requests that don't match any defined route and creates a 404 error.
 *
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const notFound = (req, res, next) => {
  const error = new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404);
  next(error);
};

/**
 * Middleware: errorHandler
 * Centralized error handler — converts all errors into a consistent JSON response.
 *
 * Error types handled:
 *  - AppError (operational): User-facing errors with a specific statusCode
 *  - ValidationError (Mongoose): Invalid data types or missing required fields
 *  - CastError (Mongoose): Invalid MongoDB ObjectId format
 *  - MongoServerError code 11000: Duplicate key (e.g., duplicate email)
 *  - JsonWebTokenError: Invalid JWT signature
 *  - TokenExpiredError: JWT has expired
 *  - Programming errors: Unexpected errors (return generic 500 in production)
 *
 * @param {Error} err - The error object
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 * @param {Function} next - Express next middleware function (required signature)
 */
const errorHandler = (err, req, res, next) => {
  // Set default values if not already defined
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // ── Handle Mongoose Bad ObjectId ──────────────────────────────────────────
  // e.g., /api/users/not-an-id → CastError
  if (err.name === 'CastError') {
    const message = `Resource not found. Invalid ID: ${err.value}`;
    error = new AppError(message, 404);
  }

  // ── Handle Mongoose Duplicate Key Error ───────────────────────────────────
  // e.g., Trying to register with an email that already exists
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `An account with this ${field} already exists. Please use a different value.`;
    error = new AppError(message, 400);
  }

  // ── Handle Mongoose Validation Error ─────────────────────────────────────
  // e.g., Missing required fields, invalid enum values
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    const message = `Validation failed: ${messages.join('. ')}`;
    error = new AppError(message, 400);
  }

  // ── Handle Multer File Upload Errors ──────────────────────────────────────
  if (err.name === 'MulterError' || err.code === 'LIMIT_FILE_SIZE') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      error = new AppError('Le fichier dépasse la taille maximale autorisée (20 Mo).', 400);
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      error = new AppError('Le nombre maximal de fichiers autorisés a été dépassé.', 400);
    } else {
      error = new AppError(`Erreur lors du téléversement du fichier : ${err.message}`, 400);
    }
  }

  // ── Handle JWT Errors ──────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid authentication token. Please log in again.', 401);
  }
  if (err.name === 'TokenExpiredError') {
    error = new AppError('Your session has expired. Please log in again.', 401);
  }

  // ── Build the Response ─────────────────────────────────────────────────────
  const response = {
    success: false,
    status: error.statusCode >= 500 ? 'error' : 'fail',
    message: error.message || 'An unexpected error occurred',
  };

  // In development, add the full stack trace for easier debugging
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    response.error = err;
  }

  // In production, hide internal error details for non-operational errors
  if (process.env.NODE_ENV === 'production' && !err.isOperational) {
    response.message = 'Something went wrong. Please try again later.';
    delete response.stack;
  }

  res.status(error.statusCode).json(response);
};

module.exports = { notFound, errorHandler };
