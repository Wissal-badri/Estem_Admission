/**
 * @file models/Application.js
 * @description Mongoose schema for the Application (Dossier) collection.
 *
 * An Application represents a formal admission request submitted by a Prospect.
 * It tracks the full lifecycle of the dossier from submission to final decision,
 * and stores admin review notes and timestamps for each status transition.
 *
 * Relationships:
 *  - Belongs to one User (the applicant)
 *  - Belongs to one Prospect (extended profile)
 *  - Has many Documents (uploaded files)
 */

const mongoose = require('mongoose');

// â”€â”€ Sub-schema: Status History Entry â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Tracks every status change with who changed it and why
const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: null, // Admin can optionally add a note explaining the status change
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false } // No separate _id needed for sub-documents
);

// â”€â”€ Sub-schema: Admin Comment â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const commentSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: [2000, 'Comment cannot exceed 2000 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

// â”€â”€ Main Application Schema â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const applicationSchema = new mongoose.Schema(
  {
    // â”€â”€ References â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    prospect: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prospect',
      required: true,
    },

    // â”€â”€ Application Reference Number â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // Auto-generated unique reference (e.g., "ESTEM-2025-0001") for easy tracking
    referenceNumber: {
      type: String,
      unique: true,
      default: null, // Generated in the pre-save hook
    },

    // ── Program & Academic Info ────────────────────────────────────────────────
    admissionType: {
      type: String,
      enum: ['bachelier', 'parallele'],
      default: 'bachelier',
    },
    desiredProgram: {
      type: String,
      required: [true, 'Desired program is required'],
      trim: true,
    },
    desiredEntryYear: {
      type: String, // e.g. "1ère année", "3ème année (Licence)"
      trim: true,
      default: null,
    },
    academicYear: {
      type: String, // e.g., '2025-2026'
      required: [true, 'Academic year is required'],
    },

    // ── Application Status ────────────────────────────────────────────────────────
    status: {
      type: String,
      enum: {
        values: ['pending', 'consulted', 'in_review', 'incomplete', 'validated', 'rejected', 'withdrawn', 'email_sent'],
        message: 'Invalid application status',
      },
      default: 'pending',
    },

    // â”€â”€ Status History â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // Array of all past status changes â€” provides a full audit trail
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    // â”€â”€ Admin Review â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // The admin who last reviewed this application
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    adminComments: {
      type: [commentSchema],
      default: [], // Thread of admin comments on this application
    },

    // â”€â”€ Applicant's Motivation â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    motivationLetter: {
      type: String,
      trim: true,
      maxlength: [5000, 'Motivation letter cannot exceed 5000 characters'],
      default: null,
    },

    // â”€â”€ Required Documents Checklist â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // Tracks which required documents have been uploaded
    requiredDocuments: {
      nationalId: { type: Boolean, default: false },
      baccalaureate: { type: Boolean, default: false },
      transcripts: { type: Boolean, default: false },
      photo: { type: Boolean, default: false },
      cv: { type: Boolean, default: false },
      motivationLetterFile: { type: Boolean, default: false },
    },

    // â”€â”€ Decision â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // Final decision fields populated when status reaches 'validated' or 'rejected'
    decisionDate: {
      type: Date,
      default: null,
    },
    decisionNote: {
      type: String,
      trim: true,
      default: null, // Formal note sent to the applicant upon decision
    },

    // â”€â”€ Timestamps â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Indexes
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
applicationSchema.index({ applicant: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ createdAt: -1 });

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Pre-Save Hook â€” Generate Reference Number
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
applicationSchema.pre('save', async function (next) {
  if (this.isNew && !this.referenceNumber) {
    const year = new Date().getFullYear();
    // Count existing applications to generate a sequential number
    const count = await mongoose.model('Application').countDocuments();
    const sequence = String(count + 1).padStart(4, '0'); // e.g., '0042'
    this.referenceNumber = `ESTEM-${year}-${sequence}`;
  }
  next();
});

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Virtual: isComplete
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
/**
 * Virtual field that returns true if all required documents have been uploaded.
 * Used to determine if an application is ready for review.
 */
applicationSchema.virtual('isComplete').get(function () {
  const docs = this.requiredDocuments;
  return docs.nationalId && docs.baccalaureate && docs.transcripts && docs.photo;
});

const Application = mongoose.model('Application', applicationSchema);
module.exports = Application;
