/**
 * Validation utilities for file uploads and data processing
 */

/**
 * Validate PDF and image files
 * @param {Object} file - Multer file object
 * @returns {boolean} - Whether file is valid PDF or image
 */
function validateFile(file) {
  // Check file type
  const allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png', 
    'image/gif',
    'image/webp'
  ];
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return false;
  }
  
  // Check file extension
  const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const fileExtension = file.originalname.toLowerCase().match(/\.[^.]+$/);
  if (!fileExtension || !allowedExtensions.includes(fileExtension[0])) {
    return false;
  }
  
  return true;
}

/**
 * Validate PDF file (legacy function for backward compatibility)
 * @param {Object} file - Multer file object
 * @returns {boolean} - Whether file is valid PDF
 */
function validatePDF(file) {
  // Check file type
  const allowedMimeTypes = ['application/pdf'];
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return false;
  }
  
  // Check file extension
  const allowedExtensions = ['.pdf'];
  const fileExtension = file.originalname.toLowerCase().slice(-4);
  if (!allowedExtensions.includes(fileExtension)) {
    return false;
  }
  
  return true;
}

/**
 * Sanitize filename to prevent security issues
 * @param {string} filename - Original filename
 * @returns {string} - Sanitized filename
 */
function sanitizeFileName(filename) {
  // Remove path traversal attempts and dangerous characters
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_') // Replace special chars with underscore
    .replace(/\.+/g, '.') // Replace multiple dots with single dot
    .replace(/^\.+/, '') // Remove leading dots
    .substring(0, 100); // Limit length
}

/**
 * Validate health metric value
 * @param {number} value - Numeric value
 * @param {string} unit - Unit of measurement
 * @returns {boolean} - Whether value is reasonable
 */
function validateHealthValue(value, unit) {
  if (typeof value !== 'number' || isNaN(value) || value < 0) {
    return false;
  }
  
  // Define reasonable ranges for different units
  const ranges = {
    'mg/dL': { min: 0, max: 1000 },
    '%': { min: 0, max: 100 },
    'ng/mL': { min: 0, max: 500 },
    'pg/mL': { min: 0, max: 10000 },
    'mIU/L': { min: 0, max: 100 },
    'g/dL': { min: 0, max: 30 },
    'K/μL': { min: 0, max: 50 }
  };
  
  const range = ranges[unit];
  if (range && (value < range.min || value > range.max)) {
    return false;
  }
  
  return true;
}

module.exports = {
  validateFile,
  validatePDF,
  sanitizeFileName,
  validateHealthValue
};