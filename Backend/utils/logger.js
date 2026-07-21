/**
 * @file utils/logger.js
 * @description Application logger using the Winston library.
 *
 * Provides structured, leveled logging with:
 *  - Console output (colorized in development)
 *  - File output (error.log for errors, combined.log for all levels)
 *
 * Usage anywhere in the app:
 *   const logger = require('../utils/logger');
 *   logger.info('Server started');
 *   logger.error('Something failed', { error: err });
 *   logger.warn('Resource not found');
 */

const winston = require('winston');
const path = require('path');

// ── Log Format ─────────────────────────────────────────────────────────────────
const { combine, timestamp, printf, colorize, errors } = winston.format;

// Custom log line format: [2025-01-01 12:00:00] INFO: Message
const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `[${timestamp}] ${level.toUpperCase()}: ${stack || message}`;
});

// ── Transport: Console ────────────────────────────────────────────────────────
const consoleTransport = new winston.transports.Console({
  format: combine(
    colorize({ all: true }), // Color-code by log level
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }), // Include stack traces for Error objects
    logFormat
  ),
});

// ── Transport: Error File ──────────────────────────────────────────────────────
const errorFileTransport = new winston.transports.File({
  filename: path.join(__dirname, '..', 'logs', 'error.log'),
  level: 'error', // Only log errors and above
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    logFormat
  ),
  maxsize: 5242880, // 5MB — rotate after this size
  maxFiles: 5,      // Keep last 5 rotated files
});

// ── Transport: Combined File ──────────────────────────────────────────────────
const combinedFileTransport = new winston.transports.File({
  filename: path.join(__dirname, '..', 'logs', 'combined.log'),
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    logFormat
  ),
  maxsize: 10485760, // 10MB
  maxFiles: 5,
});

// ── Logger Instance ────────────────────────────────────────────────────────────
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  // Always use both transports; console only in development
  transports: [
    ...(process.env.NODE_ENV !== 'test' ? [consoleTransport] : []),
    errorFileTransport,
    combinedFileTransport,
  ],
  // Prevent Winston from crashing the process on uncaught exceptions
  exitOnError: false,
});

module.exports = logger;
