/**
 * @file routes/chatRoutes.js
 */

const express = require('express');
const router = express.Router();

const { sendMessage, getConversationHistory, getAllConversations } = require('../controllers/chatController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Public route — visitors can chat without being logged in
// protect middleware is optional here (we use req.user?.id)
router.post('/message', sendMessage);

// Protected routes
router.get('/conversations', protect, restrictTo('admin'), getAllConversations);
router.get('/history/:sessionId', protect, getConversationHistory);

module.exports = router;
