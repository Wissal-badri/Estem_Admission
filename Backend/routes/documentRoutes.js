/**
 * @file routes/documentRoutes.js
 */
const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');
const asyncWrapper = require('../utils/asyncWrapper');
const Document = require('../models/Document');
const AppError = require('../utils/AppError');

// Upload a document
router.post('/upload', protect, uploadMiddleware.single, asyncWrapper(async (req, res, next) => {
  if (!req.file) return next(new AppError('No file uploaded.', 400));
  const { documentType, applicationId } = req.body;

  const doc = await Document.create({
    owner: req.user._id,
    application: applicationId || null,
    originalName: req.file.originalname,
    storedName: req.file.filename,
    fileType: req.file.mimetype,
    fileSize: req.file.size,
    filePath: req.file.path,
    documentType: documentType || 'other',
  });

  res.status(201).json({ success: true, message: 'Document uploaded successfully.', data: doc });
}));

// Get my documents
router.get('/my', protect, asyncWrapper(async (req, res) => {
  const docs = await Document.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: docs });
}));

// Admin & Commercial: get all documents or filter by application
router.get('/', protect, restrictTo('admin', 'commercial'), asyncWrapper(async (req, res) => {
  const filter = {};
  if (req.query.application) filter.application = req.query.application;
  const docs = await Document.find(filter).populate('owner', 'firstName lastName email').sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: docs });
}));

// Delete a document
router.delete('/:id', protect, asyncWrapper(async (req, res, next) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) return next(new AppError('Document not found.', 404));
  if (doc.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('Not authorized.', 403));
  }
  await doc.deleteOne();
  res.status(200).json({ success: true, message: 'Document deleted.' });
}));

module.exports = router;
