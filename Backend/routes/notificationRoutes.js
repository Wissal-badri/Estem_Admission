/**
 * @file routes/notificationRoutes.js
 */
const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const asyncWrapper = require('../utils/asyncWrapper');
const Notification = require('../models/Notification');

router.get('/', protect, asyncWrapper(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(50);
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  res.status(200).json({ success: true, data: notifications, unreadCount });
}));

router.put('/:id/read', protect, asyncWrapper(async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { isRead: true, readAt: new Date() });
  res.status(200).json({ success: true, message: 'Notification marked as read.' });
}));

router.put('/read-all', protect, asyncWrapper(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true, readAt: new Date() });
  res.status(200).json({ success: true, message: 'All notifications marked as read.' });
}));

module.exports = router;
