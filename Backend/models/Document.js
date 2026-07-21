/**
 * @file models/Document.js
 * @description Mongoose schema for uploaded documents.
 *
 * Stores metadata about files uploaded by prospects.
 * The actual file is stored on disk (in /uploads) or in cloud storage.
 * This model only stores the metadata needed to reference and manage the file.
 */

const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    // ── Ownership ────────────────────────────────────────────────────────────
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null, // Some documents may be uploaded before an application is submitted
    },

    // ── File Metadata ─────────────────────────────────────────────────────────
    originalName: {
      type: String,
      required: true, // The original filename as provided by the user
    },
    storedName: {
      type: String,
      required: true, // The randomized filename used to store the file on disk
    },
    fileType: {
      type: String,
      required: true, // MIME type (e.g., 'application/pdf', 'image/jpeg')
    },
    fileSize: {
      type: Number,
      required: true, // File size in bytes
    },
    filePath: {
      type: String,
      required: true, // Relative path from server root (e.g., 'uploads/abc123.pdf')
    },

    // ── Document Classification ───────────────────────────────────────────────
    documentType: {
      type: String,
      required: true,
      enum: {
        values: ['national_id', 'baccalaureate', 'transcripts', 'photo', 'cv', 'motivation_letter', 'other'],
        message: 'Invalid document type',
      },
    },

    // ── Validation Status ─────────────────────────────────────────────────────
    // Admin can mark documents as valid or invalid after reviewing them
    isValidated: {
      type: Boolean,
      default: false,
    },
    validationNote: {
      type: String,
      trim: true,
      default: null, // Admin note if the document is rejected (e.g., 'Document is blurry')
    },
    validatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    validatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ─────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────
documentSchema.index({ owner: 1 });
documentSchema.index({ application: 1 });
documentSchema.index({ documentType: 1 });

const Document = mongoose.model('Document', documentSchema);
module.exports = Document;
