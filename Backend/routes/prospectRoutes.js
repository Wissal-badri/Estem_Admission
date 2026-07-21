/**
 * @file routes/prospectRoutes.js
 */
const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const asyncWrapper = require('../utils/asyncWrapper');
const Prospect = require('../models/Prospect');

router.get('/my', protect, asyncWrapper(async (req, res) => {
  const prospect = await Prospect.findOne({ user: req.user._id });
  res.status(200).json({ success: true, data: prospect });
}));

router.put('/my', protect, asyncWrapper(async (req, res) => {
  const prospect = await Prospect.findOneAndUpdate(
    { user: req.user._id },
    { ...req.body },
    { new: true, runValidators: true }
  );
  res.status(200).json({ success: true, data: prospect });
}));

router.get('/', protect, restrictTo('admin', 'commercial'), asyncWrapper(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;
  const [prospects, total] = await Promise.all([
    Prospect.find().populate('user', 'firstName lastName email phone createdAt').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    Prospect.countDocuments(),
  ]);
  res.status(200).json({ success: true, data: prospects, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
}));

module.exports = router;
