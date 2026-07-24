/**
 * @file services/emailService.js
 * @description Email sending service using Nodemailer.
 *
 * This service abstracts all email sending logic from controllers.
 * It reads HTML templates from the /emails/templates directory,
 * injects dynamic variables, and sends the email via the configured SMTP server.
 *
 * All sent emails are logged in the EmailLog collection for audit purposes.
 *
 * Usage:
 *   const emailService = require('../services/emailService');
 *   await emailService.sendWelcomeEmail(user);
 *   await emailService.sendApplicationConfirmation(user, application);
 */

const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const EmailLog = require('../models/EmailLog');
const logger = require('../utils/logger');

// ── Nodemailer Transporter ─────────────────────────────────────────────────────
// The transporter is created once and reused for all emails
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_PORT === '465', // true for port 465 (SSL), false for 587 (TLS)
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  // Connection timeout settings
  connectionTimeout: 10000, // 10 seconds
  greetingTimeout: 10000,
});

// ── Template Loader ────────────────────────────────────────────────────────────
/**
 * Load an HTML email template and replace {{placeholder}} variables with actual values.
 *
 * @param {string} templateName - Name of the template file (without .html extension)
 * @param {Object} variables - Key-value pairs to inject into the template
 * @returns {string} - The rendered HTML string
 */
const loadTemplate = (templateName, variables = {}) => {
  const templatePath = path.join(__dirname, '..', 'emails', 'templates', `${templateName}.html`);

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Email template '${templateName}' not found at ${templatePath}`);
  }

  let html = fs.readFileSync(templatePath, 'utf-8');

  // Replace all {{variable}} placeholders with actual values
  Object.entries(variables).forEach(([key, value]) => {
    html = html.replaceAll(`{{${key}}}`, value || '');
  });

  return html;
};

// ── Core Send Function ─────────────────────────────────────────────────────────
/**
 * Send an email and log the result in the EmailLog collection.
 *
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject line
 * @param {string} options.html - The rendered HTML body
 * @param {string} options.templateName - Template name (for logging)
 * @param {string|null} options.recipientId - MongoDB User ID of the recipient (if registered)
 * @param {Object|null} options.triggeredBy - { resourceType, resourceId } for audit logging
 * @returns {Promise<boolean>} - true if sent successfully, false if failed
 */
const sendEmail = async ({ to, subject, html, templateName, recipientId = null, triggeredBy = null }) => {
  const logEntry = {
    recipientEmail: to,
    subject,
    templateName,
    recipient: recipientId,
    triggeredBy,
    status: 'pending',
  };

  try {
    // Attempt to send the email
    await transporter.sendMail({
      from: `"ESTEM Admission" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    logEntry.status = 'sent';
    logEntry.sentAt = new Date();
    logger.info(`📧 Email sent successfully to ${to} (template: ${templateName})`);

    return true;
  } catch (error) {
    logEntry.status = 'failed';
    logEntry.errorMessage = error.message;
    logger.error(`❌ Email sending failed to ${to}: ${error.message}`);

    return false;
  } finally {
    // Always log the attempt (success or failure) for audit
    await EmailLog.create(logEntry).catch((err) => {
      logger.error(`Failed to create EmailLog entry: ${err.message}`);
    });
  }
};

// ── Named Email Functions ──────────────────────────────────────────────────────
// These are the functions controllers should use — not sendEmail directly

/**
 * Send a welcome email to a newly registered user.
 * @param {Object} user - User document { firstName, email, _id }
 */
const sendWelcomeEmail = async (user) => {
  const html = loadTemplate('welcome', {
    firstName: user.firstName,
    email: user.email,
    loginUrl: `${process.env.CLIENT_URL}/login`,
    year: new Date().getFullYear(),
  });

  return sendEmail({
    to: user.email,
    subject: '🎓 Bienvenue sur la plateforme ESTEM !',
    html,
    templateName: 'welcome',
    recipientId: user._id,
  });
};

/**
 * Send an application confirmation email after submission.
 * @param {Object} user - User document
 * @param {Object} application - Application document (with referenceNumber)
 */
const sendApplicationConfirmation = async (user, application) => {
  const html = loadTemplate('confirmation', {
    firstName: user.firstName,
    referenceNumber: application.referenceNumber,
    program: application.desiredProgram,
    trackingUrl: `${process.env.CLIENT_URL}/my-application`,
    year: new Date().getFullYear(),
  });

  return sendEmail({
    to: user.email,
    subject: `✅ Dossier reçu — Réf. ${application.referenceNumber}`,
    html,
    templateName: 'confirmation',
    recipientId: user._id,
    triggeredBy: { resourceType: 'application', resourceId: application._id },
  });
};

const sendApplicationValidation = async (user, application, customMessage = '', customSubject = '') => {
  const html = loadTemplate('validation', {
    firstName: user.firstName,
    referenceNumber: application.referenceNumber,
    program: application.desiredProgram,
    customMessage: customMessage || 'Nous avons le plaisir de vous informer que votre dossier d\'admission a été retenu.',
    nextStepsUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/my-application`,
    year: new Date().getFullYear(),
  });

  return sendEmail({
    to: user.email,
    subject: customSubject || `🎉 Félicitations ! Votre dossier a été validé — ${application.referenceNumber}`,
    html,
    templateName: 'validation',
    recipientId: user._id,
    triggeredBy: { resourceType: 'application', resourceId: application._id },
  });
};

const sendApplicationRejection = async (user, application, reason = '', customSubject = '') => {
  const html = loadTemplate('rejection', {
    firstName: user.firstName,
    referenceNumber: application.referenceNumber,
    program: application.desiredProgram,
    reason: reason || 'Votre dossier ne correspond pas aux critères requis pour cette année.',
    contactUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/contact`,
    year: new Date().getFullYear(),
  });

  return sendEmail({
    to: user.email,
    subject: customSubject || `Décision sur votre dossier — ${application.referenceNumber}`,
    html,
    templateName: 'rejection',
    recipientId: user._id,
    triggeredBy: { resourceType: 'application', resourceId: application._id },
  });
};

/**
 * Send a password reset email with a time-limited link.
 * @param {Object} user - User document
 * @param {string} resetToken - The raw (unhashed) reset token
 */
const sendPasswordReset = async (user, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  const html = loadTemplate('resetPassword', {
    firstName: user.firstName,
    resetUrl,
    expireMinutes: 30,
    year: new Date().getFullYear(),
  });

  return sendEmail({
    to: user.email,
    subject: '🔐 Réinitialisation de votre mot de passe ESTEM',
    html,
    templateName: 'resetPassword',
    recipientId: user._id,
  });
};

module.exports = {
  sendWelcomeEmail,
  sendApplicationConfirmation,
  sendApplicationValidation,
  sendApplicationRejection,
  sendPasswordReset,
};
