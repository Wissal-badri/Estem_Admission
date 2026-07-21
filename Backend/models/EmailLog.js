/**
 * @file models/EmailLog.js
 * @description Stores audit records for outbound email attempts.
 */

const mongoose = require('mongoose');

const emailLogSchema = new mongoose.Schema(
  {
    recipientEmail: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    templateName: { type: String, default: null },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    triggeredBy: {
      resourceType: { type: String, default: null },
      resourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
    },
    status: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
    sentAt: { type: Date, default: null },
    errorMessage: { type: String, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

emailLogSchema.index({ recipientEmail: 1, createdAt: -1 });
emailLogSchema.index({ recipient: 1 });

const EmailLog = mongoose.model('EmailLog', emailLogSchema);
module.exports = EmailLog;
