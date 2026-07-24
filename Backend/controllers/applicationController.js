/**
 * @file controllers/applicationController.js
 * @description Application (dossier) controller — handles admission requests.
 *
 * Endpoints managed:
 *  POST /api/applications           → Submit a new application (prospect)
 *  GET  /api/applications           → Get all applications (admin)
 *  GET  /api/applications/my        → Get my application (prospect)
 *  GET  /api/applications/:id       → Get one application by ID
 *  PUT  /api/applications/:id/status → Update application status (admin)
 *  POST /api/applications/:id/comment → Add admin comment
 */

const Application = require('../models/Application');
const Prospect = require('../models/Prospect');
const AppError = require('../utils/AppError');
const asyncWrapper = require('../utils/asyncWrapper');
const emailService = require('../services/emailService');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────
// @route   POST /api/applications
// @desc    Submit a new admission application
// @access  Private/Prospect
// ─────────────────────────────────────────────
const submitApplication = asyncWrapper(async (req, res, next) => {
  let data = req.body;
  if (req.body.applicationData) {
    try {
      data = JSON.parse(req.body.applicationData);
    } catch (e) {
      return next(new AppError('Format de données invalide', 400));
    }
  }

  const { 
    firstName, lastName, email,
    desiredProgram, academicYear, motivationLetter,
    phone, cinOrPassport, dateOfBirth, placeOfBirth, 
    nationality, city, baccalaureateStream, highSchoolName,
    grades, howDidYouHear, referralName,
    admissionType, desiredEntryYear, currentDiploma, lastInstitution
  } = data;

  // Ensure the prospect hasn't already submitted an application
  const existing = await Application.findOne({ applicant: req.user._id, status: { $ne: 'withdrawn' } });
  if (existing) {
    return next(new AppError('You already have an active application. You cannot submit another one.', 400));
  }

  // Find the prospect profile to link it
  const prospect = await Prospect.findOne({ user: req.user._id });
  if (!prospect) {
    return next(new AppError('Prospect profile not found. Please complete your profile first.', 404));
  }

  // Update User profile (phone, firstName, lastName, email)
  const User = require('../models/User');
  const userUpdates = {};
  if (phone) userUpdates.phone = phone;
  if (firstName) userUpdates.firstName = firstName;
  if (lastName) userUpdates.lastName = lastName;
  if (email) userUpdates.email = email;
  
  if (Object.keys(userUpdates).length > 0) {
    await User.findByIdAndUpdate(req.user._id, userUpdates);
  }

  // Update Prospect profile with all the form fields
  prospect.cinOrPassport = cinOrPassport || prospect.cinOrPassport;
  prospect.dateOfBirth = dateOfBirth || prospect.dateOfBirth;
  prospect.placeOfBirth = placeOfBirth || prospect.placeOfBirth;
  prospect.nationality = nationality || prospect.nationality;
  if (city) {
    prospect.address = prospect.address || {};
    prospect.address.city = city;
  }
  prospect.baccalaureateStream = baccalaureateStream || prospect.baccalaureateStream;
  prospect.highSchoolName = highSchoolName || prospect.highSchoolName;
  if (grades) prospect.grades = grades;
  prospect.howDidYouHear = howDidYouHear || prospect.howDidYouHear;
  prospect.referralName = referralName || prospect.referralName;
  prospect.desiredProgram = desiredProgram || prospect.desiredProgram;
  
  if (currentDiploma) prospect.currentDiploma = currentDiploma;
  if (lastInstitution) prospect.lastInstitution = lastInstitution;
  
  await prospect.save();

  const application = await Application.create({
    applicant: req.user._id,
    prospect: prospect._id,
    admissionType: admissionType || 'bachelier',
    desiredProgram,
    desiredEntryYear,
    academicYear,
    motivationLetter,
    statusHistory: [{
      status: 'pending',
      changedBy: req.user._id,
      note: 'Application submitted by prospect.',
    }],
  });

  // Handle Document uploads (Atomicity check)
  if (req.files) {
    const Document = require('../models/Document');
    try {
      const docPromises = [];
      const createDoc = (fileArray, type) => {
        if (fileArray && fileArray.length > 0) {
          const file = fileArray[0];
          docPromises.push(Document.create({
            owner: req.user._id,
            application: application._id,
            originalName: file.originalname,
            storedName: file.filename,
            fileType: file.mimetype,
            fileSize: file.size,
            filePath: file.path,
            documentType: type,
          }));
        }
      };

      createDoc(req.files.baccalaureate, 'baccalaureate');
      createDoc(req.files.transcripts, 'transcripts');
      createDoc(req.files.postBacDiplomas, 'other');
      createDoc(req.files.latestTranscripts, 'transcripts');

      await Promise.all(docPromises);
    } catch (err) {
      // Rollback: delete the application if document creation fails
      await Application.findByIdAndDelete(application._id);
      logger.error(`Application rollback for ${req.user.email} due to document upload failure: ${err.message}`);
      return next(new AppError('Erreur lors de l\'enregistrement des documents. La candidature n\'a pas été enregistrée.', 500));
    }
  }

  // Send confirmation email (non-blocking)
  emailService.sendApplicationConfirmation(req.user, application).catch((err) => {
    logger.error(`Confirmation email failed for application ${application._id}: ${err.message}`);
  });

  logger.info(`New application submitted: ${application.referenceNumber} by ${req.user.email}`);

  res.status(201).json({
    success: true,
    message: 'Your application has been successfully submitted!',
    data: application,
  });
});

// ─────────────────────────────────────────────
// @route   GET /api/applications/my
// @desc    Get the currently authenticated prospect's application
// @access  Private/Prospect
// ─────────────────────────────────────────────
const getMyApplication = asyncWrapper(async (req, res, next) => {
  const application = await Application.findOne({ applicant: req.user._id })
    .populate('applicant', 'firstName lastName email')
    .populate('reviewedBy', 'firstName lastName');

  if (!application) {
    return res.status(200).json({
      success: true,
      data: null,
      message: 'No application found. You have not submitted an application yet.',
    });
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

// ─────────────────────────────────────────────
// @route   GET /api/applications
// @desc    Get all applications with filters and pagination (admin)
// @access  Private/Admin
// ─────────────────────────────────────────────
const getAllApplications = asyncWrapper(async (req, res, next) => {
  const { page = 1, limit = 20, status, program, search, type } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Build filter object
  const filter = {};
  if (status) filter.status = status;
  if (program) filter.desiredProgram = { $regex: program, $options: 'i' };
  if (type) filter.admissionType = type;
  
  if (search) {
    // We will search by referenceNumber
    // Or we could search by applicant name if we populate it and filter later, but a DB query is better.
    // For simplicity, search by referenceNumber.
    // To search by user name, we'd need a complex pipeline. Let's just do referenceNumber for now in DB.
    filter.referenceNumber = { $regex: search, $options: 'i' };
  }

  let query = Application.find(filter)
    .populate('applicant', 'firstName lastName email phone')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const [applications, total] = await Promise.all([
    query,
    Application.countDocuments(filter),
  ]);

  // If search was provided, we might want to manually filter applications where the applicant name matches
  // because $regex on referenceNumber only matches the reference number.
  let finalApplications = applications;
  let finalTotal = total;
  
  if (search) {
    // Note: since we only searched by referenceNumber in the DB, 
    // to search by applicant name, we should have done a lookup.
    // Since the database might not be massive, we can just do a broad query if we wanted to.
    // We'll leave it as referenceNumber search in DB to keep pagination accurate.
  }

  res.status(200).json({
    success: true,
    data: finalApplications,
    pagination: {
      total: finalTotal,
      page: parseInt(page),
      pages: Math.ceil(finalTotal / parseInt(limit)),
      limit: parseInt(limit),
    },
  });
});

// ─────────────────────────────────────────────
// @route   GET /api/applications/:id
// @desc    Get a single application by ID
// @access  Private (admin or owner)
// ─────────────────────────────────────────────
const getApplicationById = asyncWrapper(async (req, res, next) => {
  const application = await Application.findById(req.params.id)
    .populate('applicant', 'firstName lastName email phone')
    .populate('reviewedBy', 'firstName lastName')
    .populate('adminComments.author', 'firstName lastName')
    .populate('prospect');

  if (!application) {
    return next(new AppError('Application not found.', 404));
  }

  // Non-admin/commercial users can only view their own application
  if (req.user.role !== 'admin' && req.user.role !== 'commercial' && application.applicant._id.toString() !== req.user._id.toString()) {
    return next(new AppError('You are not authorized to view this application.', 403));
  }

  // Auto update status to 'consulted' if it's currently 'pending' and viewed by admin/commercial
  if (application.status === 'pending' && (req.user.role === 'admin' || req.user.role === 'commercial')) {
    application.status = 'consulted';
    application.statusHistory.push({
      status: 'consulted',
      changedBy: req.user._id,
      note: 'Dossier consulté automatiquement',
      changedAt: new Date(),
    });
    await application.save();
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

// ─────────────────────────────────────────────
// @route   PUT /api/applications/:id/status
// @desc    Update the status of an application (admin only)
// @access  Private/Admin
// ─────────────────────────────────────────────
const updateApplicationStatus = asyncWrapper(async (req, res, next) => {
  const { status, note } = req.body;
  const validStatuses = ['pending', 'consulted', 'in_review', 'incomplete', 'validated', 'rejected', 'withdrawn', 'email_sent'];

  if (!validStatuses.includes(status)) {
    return next(new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400));
  }

  const application = await Application.findById(req.params.id).populate('applicant');
  if (!application) {
    return next(new AppError('Application not found.', 404));
  }

  const previousStatus = application.status;
  application.status = status;
  application.reviewedBy = req.user._id;
  application.reviewedAt = new Date();

  // Append to status history for full audit trail
  application.statusHistory.push({
    status,
    changedBy: req.user._id,
    note: note || null,
    changedAt: new Date(),
  });

  if (status === 'validated' || status === 'rejected') {
    application.decisionDate = new Date();
    application.decisionNote = note || null;
  }

  await application.save();

  // Send appropriate email based on new status (non-blocking)
  const applicantUser = application.applicant;
  if (status === 'validated') {
    emailService.sendApplicationValidation(applicantUser, application).catch(logger.error);
  } else if (status === 'rejected') {
    emailService.sendApplicationRejection(applicantUser, application, note).catch(logger.error);
  }

  logger.info(`Application ${application.referenceNumber} status: ${previousStatus} → ${status} by ${req.user.email}`);

  res.status(200).json({
    success: true,
    message: `Application status updated to '${status}'.`,
    data: application,
  });
});

// ─────────────────────────────────────────────
// @route   POST /api/applications/:id/comment
// @desc    Add an admin comment to an application
// @access  Private/Admin
// ─────────────────────────────────────────────
const addComment = asyncWrapper(async (req, res, next) => {
  const { text } = req.body;

  if (!text || text.trim() === '') {
    return next(new AppError('Comment text is required.', 400));
  }

  const application = await Application.findByIdAndUpdate(
    req.params.id,
    {
      $push: {
        adminComments: {
          author: req.user._id,
          text: text.trim(),
          createdAt: new Date(),
        },
      },
    },
    { new: true }
  ).populate('adminComments.author', 'firstName lastName');

  if (!application) {
    return next(new AppError('Application not found.', 404));
  }

  res.status(201).json({
    success: true,
    message: 'Comment added successfully.',
    data: application.adminComments,
  });
});

// ─────────────────────────────────────────────
// @route   PUT /api/applications/:id/comment/:commentId
// @desc    Update an admin comment
// @access  Private/Admin
// ─────────────────────────────────────────────
const updateComment = asyncWrapper(async (req, res, next) => {
  const { text } = req.body;
  
  if (!text || text.trim() === '') {
    return next(new AppError('Comment text is required.', 400));
  }

  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, 'adminComments._id': req.params.commentId },
    {
      $set: {
        'adminComments.$.text': text.trim(),
      },
    },
    { new: true }
  ).populate('adminComments.author', 'firstName lastName');

  if (!application) {
    return next(new AppError('Application or comment not found.', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Comment updated successfully.',
    data: application.adminComments,
  });
});

// ─────────────────────────────────────────────
// @route   POST /api/applications/:id/send-decision
// @desc    Send decision email and update status to email_sent
// @access  Private/Admin
// ─────────────────────────────────────────────
const sendDecisionEmail = asyncWrapper(async (req, res, next) => {
  const { decision, subject, customMessage } = req.body; // 'admission' or 'refus' / 'rejection'
  const application = await Application.findById(req.params.id).populate('applicant');
  
  if (!application) {
    return next(new AppError('Application not found.', 404));
  }

  const isAdmission = decision === 'admission';

  // Update status to email_sent & record audit trail
  application.status = 'email_sent';
  application.reviewedBy = req.user._id;
  application.reviewedAt = new Date();
  application.decisionDate = new Date();
  
  application.statusHistory.push({
    status: 'email_sent',
    changedBy: req.user._id,
    note: `E-mail d'${isAdmission ? 'admission' : 'refus'} validé et envoyé au candidat (${application.applicant?.email || 'email'})`,
    changedAt: new Date(),
  });

  await application.save();

  // Send real/templated email notification via emailService
  try {
    if (application.applicant && application.applicant.email) {
      if (isAdmission) {
        await emailService.sendApplicationValidation(application.applicant, application, customMessage, subject);
      } else {
        await emailService.sendApplicationRejection(application.applicant, application, customMessage, subject);
      }
    }
  } catch (emailErr) {
    logger.warn(`Email sending notice: ${emailErr.message}`);
  }
  
  res.status(200).json({
    success: true,
    message: `E-mail d'${isAdmission ? 'admission' : 'refus'} envoyé avec succès et statut mis à jour.`,
    data: application,
  });
});

module.exports = {
  submitApplication,
  getMyApplication,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  addComment,
  updateComment,
  sendDecisionEmail,
};
