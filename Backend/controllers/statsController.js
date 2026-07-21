/**
 * @file controllers/statsController.js
 * @description Dashboard statistics controller for the admin panel.
 *
 * Endpoints managed:
 *  GET /api/stats/overview    → Summary KPI cards
 *  GET /api/stats/monthly     → Monthly registration trends
 *  GET /api/stats/programs    → Applications by program
 *  GET /api/stats/funnel      → Conversion funnel data
 */

const User = require('../models/User');
const Application = require('../models/Application');
const Prospect = require('../models/Prospect');
const Conversation = require('../models/Conversation');
const asyncWrapper = require('../utils/asyncWrapper');

// ─────────────────────────────────────────────
// @route   GET /api/stats/overview
// @desc    Get high-level KPI summary for the dashboard
// @access  Private/Admin
// ─────────────────────────────────────────────
const getOverview = asyncWrapper(async (req, res, next) => {
  // Run all count queries in parallel for performance
  const [
    totalProspects,
    totalApplications,
    pendingApplications,
    validatedApplications,
    rejectedApplications,
    totalConversations,
    newProspectsThisMonth,
  ] = await Promise.all([
    User.countDocuments({ role: 'prospect' }),
    Application.countDocuments(),
    Application.countDocuments({ status: 'pending' }),
    Application.countDocuments({ status: 'validated' }),
    Application.countDocuments({ status: 'rejected' }),
    Conversation.countDocuments(),
    User.countDocuments({
      role: 'prospect',
      createdAt: {
        $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      },
    }),
  ]);

  // Calculate conversion rate: validated / total applications
  const conversionRate = totalApplications > 0
    ? Math.round((validatedApplications / totalApplications) * 100)
    : 0;

  res.status(200).json({
    success: true,
    data: {
      totalProspects,
      totalApplications,
      pendingApplications,
      validatedApplications,
      rejectedApplications,
      totalConversations,
      newProspectsThisMonth,
      conversionRate, // Percentage
    },
  });
});

// ─────────────────────────────────────────────
// @route   GET /api/stats/monthly
// @desc    Get monthly prospect registrations for the last 12 months
// @access  Private/Admin
// ─────────────────────────────────────────────
const getMonthlyStats = asyncWrapper(async (req, res, next) => {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  // Aggregate prospects registered per month (prospect role users)
  const monthlyProspects = await User.aggregate([
    {
      $match: {
        role: 'prospect',
        createdAt: { $gte: twelveMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Aggregate applications submitted per month
  const monthlyApplications = await Application.aggregate([
    {
      $match: { createdAt: { $gte: twelveMonthsAgo } },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Aggregate enrolled students per month (Prospect status: converted)
  const monthlyEnrolled = await Prospect.aggregate([
    {
      $match: {
        status: 'converted',
        createdAt: { $gte: twelveMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Aggregate prospects in progress per month (Prospect status: contacted or in_progress or new)
  const monthlyInProgress = await Prospect.aggregate([
    {
      $match: {
        status: { $in: ['in_progress', 'contacted', 'new'] },
        createdAt: { $gte: twelveMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Aggregate validated dossiers per month (Application status: validated)
  const monthlyValidated = await Application.aggregate([
    {
      $match: {
        status: 'validated',
        createdAt: { $gte: twelveMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      prospects: monthlyProspects,
      applications: monthlyApplications,
      enrolled: monthlyEnrolled,
      inProgress: monthlyInProgress,
      validated: monthlyValidated,
    },
  });
});

// ─────────────────────────────────────────────
// @route   GET /api/stats/programs
// @desc    Get application count grouped by desired program
// @access  Private/Admin
// ─────────────────────────────────────────────
const getProgramStats = asyncWrapper(async (req, res, next) => {
  const programStats = await Application.aggregate([
    {
      $group: {
        _id: '$desiredProgram',
        total: { $sum: 1 },
        validated: {
          $sum: { $cond: [{ $eq: ['$status', 'validated'] }, 1, 0] },
        },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
        },
        rejected: {
          $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] },
        },
      },
    },
    { $sort: { total: -1 } },
  ]);

  res.status(200).json({
    success: true,
    data: programStats,
  });
});

// ─────────────────────────────────────────────
// @route   GET /api/stats/funnel
// @desc    Get prospect-to-enrollment conversion funnel data
// @access  Private/Admin
// ─────────────────────────────────────────────
const getFunnelStats = asyncWrapper(async (req, res, next) => {
  const [totalProspects, appliedProspects, validatedApplications] = await Promise.all([
    User.countDocuments({ role: 'prospect' }),
    Application.distinct('applicant').then((ids) => ids.length),
    Application.countDocuments({ status: 'validated' }),
  ]);

  res.status(200).json({
    success: true,
    data: [
      { stage: 'Prospects Registered', count: totalProspects },
      { stage: 'Applied', count: appliedProspects },
      { stage: 'Validated (Admitted)', count: validatedApplications },
    ],
  });
});

module.exports = {
  getOverview,
  getMonthlyStats,
  getProgramStats,
  getFunnelStats,
};
