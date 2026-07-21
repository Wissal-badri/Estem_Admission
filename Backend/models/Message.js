/**
 * @file models/Message.js
 * @description Mongoose schema for individual chat messages within a Conversation.
 *
 * Each document represents a single message exchanged between the user and the AI.
 * Messages are stored separately from Conversations to allow efficient querying,
 * pagination, and to avoid unbounded array growth in the Conversation document.
 */

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    // ── Relationship ──────────────────────────────────────────────────────────
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
    },

    // ── Message Content ───────────────────────────────────────────────────────
    role: {
      type: String,
      enum: {
        values: ['user', 'assistant', 'system'],
        message: 'Role must be user, assistant, or system',
      },
      required: true,
      // 'user' = message from the human
      // 'assistant' = response from the AI
      // 'system' = invisible system prompt (not shown in UI)
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
      trim: true,
      maxlength: [10000, 'Message cannot exceed 10000 characters'],
    },

    // ── AI Metadata ───────────────────────────────────────────────────────────
    // Metadata about the AI response (tokens used, model, etc.)
    aiMetadata: {
      model: { type: String, default: null },       // e.g., 'gpt-4o'
      promptTokens: { type: Number, default: 0 },
      completionTokens: { type: Number, default: 0 },
      totalTokens: { type: Number, default: 0 },
    },

    // ── Feedback ──────────────────────────────────────────────────────────────
    // User can rate AI responses for quality improvement
    feedback: {
      type: String,
      enum: ['positive', 'negative', null],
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
messageSchema.index({ conversation: 1, createdAt: 1 }); // For fetching conversation history in order

const Message = mongoose.model('Message', messageSchema);
module.exports = Message;
