/**
 * @file routes/applicationRoutes.js
 */

const express = require('express');
const router = express.Router();

const {
  submitApplication,
  getMyApplication,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  addComment,
  updateComment,
  sendDecisionEmail,
} = require('../controllers/applicationController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

// All routes require authentication
router.use(protect);

router.post('/', restrictTo('prospect'), uploadMiddleware.fields([
  { name: 'baccalaureate', maxCount: 1 },
  { name: 'transcripts', maxCount: 1 },
  { name: 'postBacDiplomas', maxCount: 1 },
  { name: 'latestTranscripts', maxCount: 1 },
]), submitApplication);
router.get('/my', restrictTo('prospect'), getMyApplication);
router.get('/', restrictTo('admin', 'commercial'), getAllApplications);
router.get('/:id', getApplicationById);
router.put('/:id/status', restrictTo('admin', 'commercial'), updateApplicationStatus);
router.post('/:id/comment', restrictTo('admin', 'commercial'), addComment);
router.put('/:id/comment/:commentId', restrictTo('admin', 'commercial'), updateComment);
router.post('/:id/send-decision', restrictTo('admin', 'commercial'), sendDecisionEmail);

module.exports = router;
