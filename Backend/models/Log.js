/**
 * @file models/Log.js
 * @description System activity and error audit log.
 *
 * Records important system events (user actions, admin operations, errors)
 * for auditing, debugging, and security monitoring.
 */

const mongoose = require('mongoose');

const logSchema = new mongoose.Schema(
  {
    level: {
      type: String,
      enum: ['info', 'warn', 'error', 'debug'],
      default: 'info',
    },
    action: {
      type: String,
      required: true,
      trim: true,
      // e.g., 'USER_LOGIN', 'APPLICATION_VALIDATED', 'FILE_UPLOAD', 'AUTH_FAILED'
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // null for system-generated logs
    },
    // Target of the action (optional)
    target: {
      resourceType: { type: String, default: null },
      resourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
    },
    // Request metadata for security analysis
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
    // Additional context data (flexible, stored as mixed type)
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
    // Logs are only created, never updated — use capped collection in production
    // for automatic size management
  }
);

logSchema.index({ level: 1, createdAt: -1 });
logSchema.index({ actor: 1 });
logSchema.index({ action: 1 });

const Log = mongoose.model('Log', logSchema);
module.exports = Log;
