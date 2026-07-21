const jwt = require('jsonwebtoken');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Prospect = require('../models/Prospect');
const aiService = require('../services/aiService');
const AppError = require('../utils/AppError');
const asyncWrapper = require('../utils/asyncWrapper');
const { v4: uuidv4 } = require('uuid');

// ─────────────────────────────────────────────
// @route   POST /api/chat/message
// @desc    Send a message and receive an AI response
// @access  Public (authenticated users get personalized context)
// ─────────────────────────────────────────────
const sendMessage = asyncWrapper(async (req, res, next) => {
  const { message, sessionId } = req.body;
  let userId = req.user?._id || null;

  // ── Optional Authentication ────────────────────────────────────────────────
  // Check authorization header even if route is public
  if (!userId && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const User = require('../models/User');
      const currentUser = await User.findById(decoded.id).select('-password');
      if (currentUser && currentUser.isActive) {
        userId = currentUser._id;
        req.user = currentUser;
      }
    } catch (err) {
      // Ignore token verification errors for chat messaging
    }
  }

  if (!message || message.trim() === '') {
    return next(new AppError('Message content is required.', 400));
  }

  // ── Find or Create Conversation ────────────────────────────────────────────
  // Use existing sessionId (from client) or create a new one
  const convSessionId = sessionId || uuidv4();

  let conversation = await Conversation.findOne({ sessionId: convSessionId });

  if (!conversation) {
    conversation = await Conversation.create({
      sessionId: convSessionId,
      user: userId,
      status: 'active',
      candidate: {
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        diplome: '',
        filiere: '',
        annee_integration: '',
        source_estem: '',
        questions_posees: [],
        conversation_complete: false
      }
    });
  }

  // ── Fetch Recent History ───────────────────────────────────────────────────
  // Get the last 10 messages to provide context to the AI
  const recentMessages = await Message.find({ conversation: conversation._id })
    .sort({ createdAt: 1 })
    .limit(10)
    .select('role content -_id');

  // Format for the AI API (only user and assistant roles, not system)
  const history = recentMessages
    .filter((m) => m.role !== 'system')
    .map((m) => ({ role: m.role, content: m.content }));

  // ── Save User Message ──────────────────────────────────────────────────────
  await Message.create({
    conversation: conversation._id,
    role: 'user',
    content: message.trim(),
  });

  // ── Get AI Response ────────────────────────────────────────────────────────
  const aiResponse = await aiService.getAIResponse(message.trim(), history, conversation.candidate);

  // Update conversation candidate profile
  if (aiResponse.candidate) {
    conversation.candidate = {
      ...conversation.candidate.toObject(),
      ...aiResponse.candidate
    };
  }

  // ── Save AI Response ───────────────────────────────────────────────────────
  const aiMessage = await Message.create({
    conversation: conversation._id,
    role: 'assistant',
    content: aiResponse.content,
    aiMetadata: {
      model: aiResponse.model || 'unknown',
      promptTokens: aiResponse.usage?.promptTokens || 0,
      completionTokens: aiResponse.usage?.completionTokens || 0,
      totalTokens: aiResponse.usage?.totalTokens || 0,
    },
  });

  // ── Sync with Prospect Profile (if user is authenticated) ──────────────────
  if (userId && aiResponse.candidate) {
    try {
      const prospectUpdate = {};
      const cand = aiResponse.candidate;

      if (cand.diplome) prospectUpdate.currentDiploma = cand.diplome;
      if (cand.filiere) prospectUpdate.desiredProgram = cand.filiere;
      if (cand.annee_integration) prospectUpdate.desiredStartDate = cand.annee_integration;
      
      if (cand.source_estem) {
        const src = cand.source_estem.toLowerCase();
        if (src.includes('insta') || src.includes('face') || src.includes('twitter') || src.includes('link') || src.includes('tik') || src.includes('social') || src.includes('résea')) {
          prospectUpdate.howDidYouHear = 'social_media';
        } else if (src.includes('ami') || src.includes('famill') || src.includes('proche') || src.includes('parent')) {
          prospectUpdate.howDidYouHear = 'friend';
        } else if (src.includes('goog') || src.includes('recherch') || src.includes('web') || src.includes('site')) {
          prospectUpdate.howDidYouHear = 'google';
        } else if (src.includes('salon') || src.includes('forum') || src.includes('événe') || src.includes('visite')) {
          prospectUpdate.howDidYouHear = 'event';
        } else if (src.includes('chat') || src.includes('naya') || src.includes('assistant')) {
          prospectUpdate.howDidYouHear = 'chatbot';
        } else {
          prospectUpdate.howDidYouHear = 'other';
        }
      }

      if (Object.keys(prospectUpdate).length > 0) {
        await Prospect.findOneAndUpdate({ user: userId }, prospectUpdate);
      }
    } catch (prospectErr) {
      logger.error(`Error syncing chatbot candidate memory to Prospect profile: ${prospectErr.message}`);
    }
  }

  // ── Update Conversation Metadata ───────────────────────────────────────────
  if (aiResponse.ready_for_application) {
    conversation.status = 'converted';
    conversation.convertedToProspect = true;
  }

  conversation.messageCount += 2; // +1 user message, +1 AI message
  conversation.lastMessageAt = new Date();
  if (userId && !conversation.user) {
    conversation.user = userId;
  }

  await conversation.save();

  res.status(200).json({
    success: true,
    data: {
      sessionId: convSessionId,
      conversationId: conversation._id,
      response: aiResponse.content,
      messageId: aiMessage._id,
      candidate: conversation.candidate,
      ready_for_application: aiResponse.ready_for_application || false,
    },
  });
});

// ─────────────────────────────────────────────
// @route   GET /api/chat/history/:sessionId
// @desc    Get the full message history for a conversation session
// @access  Private
// ─────────────────────────────────────────────
const getConversationHistory = asyncWrapper(async (req, res, next) => {
  const { sessionId } = req.params;

  const conversation = await Conversation.findOne({ sessionId });
  if (!conversation) {
    return next(new AppError('Conversation not found.', 404));
  }

  // Security: non-admins can only view their own conversations
  if (req.user.role !== 'admin' && conversation.user?.toString() !== req.user._id.toString()) {
    return next(new AppError('You are not authorized to view this conversation.', 403));
  }

  const messages = await Message.find({ conversation: conversation._id })
    .sort({ createdAt: 1 })
    .select('role content createdAt feedback');

  res.status(200).json({
    success: true,
    data: {
      conversation,
      messages,
      total: messages.length,
    },
  });
});

// ─────────────────────────────────────────────
// @route   GET /api/chat/conversations
// @desc    Get all conversation sessions (admin only)
// @access  Private/Admin
// ─────────────────────────────────────────────
const getAllConversations = asyncWrapper(async (req, res, next) => {
  const { page = 1, limit = 20, status } = req.query;
  const skip = (page - 1) * limit;

  const filter = {};
  if (status) filter.status = status;

  const conversations = await Conversation.find(filter)
    .populate('user', 'firstName lastName email')
    .sort({ lastMessageAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Conversation.countDocuments(filter);

  res.status(200).json({
    success: true,
    data: conversations,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      limit: parseInt(limit),
    },
  });
});

module.exports = {
  sendMessage,
  getConversationHistory,
  getAllConversations,
};
