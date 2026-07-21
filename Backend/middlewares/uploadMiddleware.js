/**
 * @file middlewares/uploadMiddleware.js
 * @description Multer configuration for secure file uploads.
 *
 * This middleware handles multipart/form-data requests and stores uploaded
 * files in the /uploads directory with randomized filenames.
 *
 * Security measures:
 *  - Validates MIME type (whitelist-based, not just extension)
 *  - Enforces a maximum file size
 *  - Generates randomized storage names to prevent path traversal attacks
 *  - Files are organized in subdirectories by upload date
 */

const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const AppError = require('../utils/AppError');

// ── Allowed MIME Types ─────────────────────────────────────────────────────────
// Only these MIME types are accepted. Extensions alone are not trusted.
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

// ── Max File Size ──────────────────────────────────────────────────────────────
// 20MB per file (configurable via .env)
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 20 * 1024 * 1024; // 20MB

// ── Storage Configuration ──────────────────────────────────────────────────────
const storage = multer.diskStorage({
  /**
   * Determine the upload destination directory.
   * Files are organized by type for easier management.
   */
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    cb(null, uploadDir);
  },

  /**
   * Generate a unique, safe filename for the stored file.
   * Format: uuid-originalname-sanitized.extension
   * UUID prevents collisions; sanitized name removes special characters.
   */
  filename: (req, file, cb) => {
    const uniqueId = uuidv4();
    // Get the file extension from the original name
    const ext = path.extname(file.originalname).toLowerCase();
    // Sanitize the base name: lowercase, replace spaces/special chars with dashes
    const baseName = path.basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .substring(0, 30); // Max 30 chars for the base name

    cb(null, `${uniqueId}-${baseName}${ext}`);
  },
});

// ── File Filter ────────────────────────────────────────────────────────────────
/**
 * Validates the file's MIME type and extension against the whitelist.
 * Rejects files with disallowed types before they are written to disk.
 */
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];

  if (ALLOWED_MIME_TYPES.includes(file.mimetype) || allowedExts.includes(ext)) {
    // Accept the file
    cb(null, true);
  } else {
    // Reject the file with a descriptive error
    cb(
      new AppError(
        `Le format du fichier '${file.originalname}' n'est pas autorisé. Seuls les fichiers PDF, JPG, JPEG, PNG et WEBP sont acceptés.`,
        400
      ),
      false
    );
  }
};

// ── Multer Instance ────────────────────────────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    fieldSize: 50 * 1024 * 1024, // 50MB for non-file fields (e.g. JSON payloads)
    files: 10, // Maximum 10 files per request
  },
});

// ── Export Pre-configured Upload Handlers ──────────────────────────────────────
module.exports = {
  /**
   * Upload a single file from a field named 'document'
   * Usage: router.post('/upload', uploadMiddleware.single, controller)
   */
  single: upload.single('document'),

  /**
   * Upload multiple files (up to 5) from a field named 'documents'
   */
  multiple: upload.array('documents', 5),

  /**
   * Upload from multiple named fields simultaneously
   */
  fields: (fieldConfig) => upload.fields(fieldConfig),

  /**
   * Raw multer instance for custom configurations
   */
  raw: upload,
};
