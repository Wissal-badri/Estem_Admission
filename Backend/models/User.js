/**
 * @file models/User.js
 * @description Mongoose schema and model for the User collection.
 *
 * This is the primary authentication model. It stores both prospects and admins.
 * Passwords are hashed automatically before saving using a pre-save hook.
 *
 * Relationships:
 *  - A User with role 'prospect' has a corresponding Prospect document
 *  - A User with role 'admin' has direct access to all admin routes
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // ── Identity ────────────────────────────────────────────────────────────
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: [50, 'First name cannot exceed 50 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: [50, 'Last name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // Enforced at DB level with a unique index
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },

    // ── Authentication ───────────────────────────────────────────────────────
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // NEVER include password in query results by default
    },
    role: {
      type: String,
      enum: {
        values: ['prospect', 'admin', 'commercial'],
        message: 'Role must be prospect, admin, or commercial',
      },
      default: 'prospect',
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },

    // ── Profile ──────────────────────────────────────────────────────────────
    phone: {
      type: String,
      trim: true,
      match: [/^[+\d\s\-()]{7,20}$/, 'Please provide a valid phone number'],
    },
    avatar: {
      type: String, // URL or file path to the uploaded avatar image
      default: null,
    },

    // ── Password Reset ───────────────────────────────────────────────────────
    passwordResetToken: {
      type: String,
      select: false, // Never exposed in responses
    },
    passwordResetExpire: {
      type: Date,
      select: false,
    },

    // ── Account Status ───────────────────────────────────────────────────────
    isActive: {
      type: Boolean,
      default: true, // Admin can deactivate accounts without deleting them
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      select: false,
    },

    // ── Security & Audit ─────────────────────────────────────────────────────
    lastLoginAt: {
      type: Date,
      default: null,
    },
    loginAttempts: {
      type: Number,
      default: 0, // Track failed login attempts for lockout policy
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
    // Add a virtual 'fullName' field that won't be stored in the DB
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────
// email already has a unique index from the schema definition above
// Add compound index for common queries
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ createdAt: -1 });

// ─────────────────────────────────────────────
// Virtuals
// ─────────────────────────────────────────────
/**
 * Virtual field: fullName
 * Combines firstName and lastName. Not stored in DB — computed on access.
 */
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// ─────────────────────────────────────────────
// Pre-Save Hooks
// ─────────────────────────────────────────────
/**
 * Hash the password before saving to the database.
 * Only runs if the password field was actually modified (prevents re-hashing on other updates).
 * Uses bcrypt with 12 salt rounds — a good balance of security and performance.
 */
userSchema.pre('save', async function (next) {
  // Skip hashing if password wasn't modified (e.g., only updating email)
  if (!this.isModified('password')) return next();

  // Hash with 12 salt rounds (higher = more secure but slower)
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ─────────────────────────────────────────────
// Instance Methods
// ─────────────────────────────────────────────
/**
 * Compare a plaintext password with the stored hashed password.
 * Used during login to verify credentials.
 *
 * @param {string} candidatePassword - The password provided by the user at login
 * @returns {Promise<boolean>} - True if the passwords match, false otherwise
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Check if a password reset token is still valid (not expired).
 *
 * @returns {boolean} - True if the reset token is valid and not expired
 */
userSchema.methods.isResetTokenValid = function () {
  return this.passwordResetToken && this.passwordResetExpire > Date.now();
};

const User = mongoose.model('User', userSchema);
module.exports = User;
