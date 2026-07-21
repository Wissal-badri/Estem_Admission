/**
 * @file models/Prospect.js
 * @description Mongoose schema for the Prospect collection.
 *
 * A Prospect is the extended profile of a user with role 'prospect'.
 * It holds academic background, personal details, and admission interest data
 * that goes beyond what the User model captures.
 *
 * Relationship: One-to-one with User (via the 'user' reference field).
 */

const mongoose = require('mongoose');

const prospectSchema = new mongoose.Schema(
  {
    // â”€â”€ Reference to User â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // Each user can have exactly one prospect profile
    },

    // â”€â”€ Personal Information â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    dateOfBirth: {
      type: Date,
      default: null,
    },
    placeOfBirth: {
      type: String,
      trim: true,
      default: null,
    },
    cinOrPassport: {
      type: String,
      trim: true,
      default: null,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
      default: null,
    },
    nationality: {
      type: String,
      trim: true,
      default: null,
    },
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true, default: 'Morocco' },
      postalCode: { type: String, trim: true },
    },

    // â”€â”€ Academic Background â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    highSchoolName: {
      type: String,
      trim: true,
      default: null,
    },
    baccalaureateYear: {
      type: Number,
      min: [1990, 'Year seems too far in the past'],
      max: [new Date().getFullYear() + 1, 'Year cannot be in the future'],
      default: null,
    },
    baccalaureateStream: {
      type: String, // e.g., 'Sciences MathÃ©matiques A', 'Sciences ExpÃ©rimentales'
      trim: true,
      default: null,
    },
    baccalaureateGrade: {
      type: String,
      enum: ['Passable', 'Assez Bien', 'Bien', 'TrÃ¨s Bien', null],
      default: null,
    },
    currentDiploma: {
      type: String, // Formation actuelle ou Diplôme obtenu (préciser spécialité)
      trim: true,
      default: null,
    },
    lastInstitution: {
      type: String, // Dernier établissement supérieur fréquenté
      trim: true,
      default: null,
    },
    grades: {
      math: { type: Number, default: null },
      physics: { type: Number, default: null },
      french: { type: Number, default: null },
      english: { type: Number, default: null },
    },

    // â”€â”€ Admission Interest â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    desiredProgram: {
      type: String,
      trim: true,
      default: null, // Which ESTEM program the prospect is interested in
    },
    desiredStartDate: {
      type: String, // e.g., 'September 2025', 'February 2026'
      default: null,
    },
    howDidYouHear: {
      type: String,
      enum: ['social_media', 'friend', 'google', 'event', 'chatbot', 'other', null],
      default: null, // Source tracking for marketing insights
    },
    referralName: {
      type: String,
      trim: true,
      default: null,
    },
    motivation: {
      type: String,
      trim: true,
      maxlength: [2000, 'Motivation statement cannot exceed 2000 characters'],
      default: null,
    },

    // â”€â”€ Prospect Status & Progress â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    profileCompleteness: {
      type: Number,
      min: 0,
      max: 100,
      default: 0, // Percentage â€” calculated dynamically based on filled fields
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'in_progress', 'converted', 'lost'],
      default: 'new', // 'converted' when prospect becomes an enrolled student
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [5000, 'Admin notes cannot exceed 5000 characters'],
      default: null, // Admin-only field for internal notes
    },

    // â”€â”€ Chatbot Integration â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    createdByChat: {
      type: Boolean,
      default: false, // True if this prospect profile was auto-created by the chatbot
    },
    chatConversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      default: null, // Link to the initial chatbot conversation that created this prospect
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
prospectSchema.index({ status: 1 });
prospectSchema.index({ desiredProgram: 1 });
prospectSchema.index({ createdAt: -1 });

const Prospect = mongoose.model('Prospect', prospectSchema);
module.exports = Prospect;
