/**
 * Comprehensive Error Handling Utility
 * Provides standardized error handling and edge case detection for medical analysis
 */

/**
 * Error types for medical analysis
 */
const ErrorTypes = {
  FILE_VALIDATION: 'FILE_VALIDATION',
  OCR_PROCESSING: 'OCR_PROCESSING', 
  TEXT_EXTRACTION: 'TEXT_EXTRACTION',
  METRIC_PARSING: 'METRIC_PARSING',
  ANALYSIS_ERROR: 'ANALYSIS_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  ACCURACY_WARNING: 'ACCURACY_WARNING'
};

/**
 * Error severity levels
 */
const ErrorSeverity = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL'
};

/**
 * Custom error class for medical analysis
 */
class MedicalAnalysisError extends Error {
  constructor(message, type, severity = ErrorSeverity.MEDIUM, details = {}) {
    super(message);
    this.name = 'MedicalAnalysisError';
    this.type = type;
    this.severity = severity;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Validate file for medical analysis
 * @param {Object} file - File object to validate
 * @returns {Object} - Validation result
 */
function validateMedicalFile(file) {
  const result = {
    isValid: true,
    errors: [],
    warnings: []
  };

  // Check file existence
  if (!file) {
    result.isValid = false;
    result.errors.push(new MedicalAnalysisError(
      'No file provided for analysis',
      ErrorTypes.FILE_VALIDATION,
      ErrorSeverity.HIGH
    ));
    return result;
  }

  // Check file size (10MB limit)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    result.isValid = false;
    result.errors.push(new MedicalAnalysisError(
      `File size ${(file.size / 1024 / 1024).toFixed(2)}MB exceeds maximum limit of 10MB`,
      ErrorTypes.FILE_VALIDATION,
      ErrorSeverity.HIGH,
      { fileSize: file.size, maxSize }
    ));
  }

  // Check file type
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'image/webp'
  ];

  if (!allowedTypes.includes(file.type)) {
    result.isValid = false;
    result.errors.push(new MedicalAnalysisError(
      `File type ${file.type} is not supported. Please use PDF or image files (JPEG, PNG, GIF, WebP)`,
      ErrorTypes.FILE_VALIDATION,
      ErrorSeverity.HIGH,
      { fileType: file.type, allowedTypes }
    ));
  }

  // Check file name for suspicious patterns
  const suspiciousPatterns = [
    /[<>:"|?*]/,  // Invalid filename characters
    /^\./,        // Hidden files
    /\.(exe|bat|cmd|scr|com|pif)$/i // Executable files
  ];

  suspiciousPatterns.forEach(pattern => {
    if (pattern.test(file.name)) {
      result.warnings.push(new MedicalAnalysisError(
        `Suspicious file name pattern detected: ${file.name}`,
        ErrorTypes.FILE_VALIDATION,
        ErrorSeverity.MEDIUM,
        { fileName: file.name }
      ));
    }
  });

  // Warn for very small files
  if (file.size < 1024) { // Less than 1KB
    result.warnings.push(new MedicalAnalysisError(
      'File is very small and may not contain sufficient medical data',
      ErrorTypes.FILE_VALIDATION,
      ErrorSeverity.LOW,
      { fileSize: file.size }
    ));
  }

  return result;
}

/**
 * Detect edge cases in extracted text
 * @param {string} text - Extracted text content
 * @returns {Object} - Edge case detection result
 */
function detectTextEdgeCases(text) {
  const issues = [];
  const warnings = [];

  // Check for empty or very short text
  if (!text || text.trim().length === 0) {
    issues.push(new MedicalAnalysisError(
      'No text content extracted from document',
      ErrorTypes.TEXT_EXTRACTION,
      ErrorSeverity.CRITICAL
    ));
    return { issues, warnings };
  }

  if (text.length < 50) {
    issues.push(new MedicalAnalysisError(
      'Very little text extracted - document may be corrupted or image quality too poor',
      ErrorTypes.TEXT_EXTRACTION,
      ErrorSeverity.HIGH,
      { textLength: text.length }
    ));
  }

  // Check for OCR artifacts
  const ocrArtifacts = [
    /[!@#$%^&*()]{3,}/g,  // Multiple special characters
    /\d{10,}/g,           // Very long numbers
    /[A-Z]{10,}/g,        // Very long uppercase sequences
    /\s{5,}/g             // Multiple spaces
  ];

  ocrArtifacts.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches && matches.length > 3) {
      warnings.push(new MedicalAnalysisError(
        'OCR artifacts detected - text quality may be poor',
        ErrorTypes.OCR_PROCESSING,
        ErrorSeverity.MEDIUM,
        { artifacts: matches.slice(0, 5) } // First 5 examples
      ));
    }
  });

  // Check for medical content
  const medicalKeywords = [
    'test', 'result', 'lab', 'laboratory', 'blood', 'urine',
    'cholesterol', 'glucose', 'hemoglobin', 'vitamin', 'thyroid',
    'mg/dl', 'mg/dL', 'mmhg', 'ng/ml', 'pg/ml', '%'
  ];

  const foundKeywords = medicalKeywords.filter(keyword => 
    text.toLowerCase().includes(keyword.toLowerCase())
  );

  if (foundKeywords.length < 2) {
    warnings.push(new MedicalAnalysisError(
      'Document may not contain standard medical test results',
      ErrorTypes.TEXT_EXTRACTION,
      ErrorSeverity.MEDIUM,
      { foundKeywords }
    ));
  }

  // Check for foreign language content
  const englishPattern = /[a-zA-Z]/g;
  const englishMatches = text.match(englishPattern) || [];
  const englishRatio = englishMatches.length / text.length;

  if (englishRatio < 0.3) {
    warnings.push(new MedicalAnalysisError(
      'Document may contain non-English text which could affect analysis accuracy',
      ErrorTypes.TEXT_EXTRACTION,
      ErrorSeverity.MEDIUM,
      { englishRatio: Math.round(englishRatio * 100) }
    ));
  }

  return { issues, warnings };
}

/**
 * Validate extracted health metrics
 * @param {Array} metrics - Extracted health metrics
 * @returns {Object} - Validation result
 */
function validateHealthMetrics(metrics) {
  const result = {
    validMetrics: [],
    invalidMetrics: [],
    warnings: []
  };

  if (!Array.isArray(metrics)) {
    result.warnings.push(new MedicalAnalysisError(
      'Invalid metrics format - expected array',
      ErrorTypes.METRIC_PARSING,
      ErrorSeverity.HIGH
    ));
    return result;
  }

  metrics.forEach((metric, index) => {
    const validation = validateSingleMetric(metric, index);
    
    if (validation.isValid) {
      result.validMetrics.push(metric);
    } else {
      result.invalidMetrics.push({
        metric,
        errors: validation.errors
      });
    }

    result.warnings.push(...validation.warnings);
  });

  return result;
}

/**
 * Validate a single health metric
 * @param {Object} metric - Health metric to validate
 * @param {number} index - Metric index for error reporting
 * @returns {Object} - Validation result
 */
function validateSingleMetric(metric, index) {
  const errors = [];
  const warnings = [];

  // Required fields check
  const requiredFields = ['test_name', 'value', 'raw_value'];
  requiredFields.forEach(field => {
    if (!metric.hasOwnProperty(field) || metric[field] === null || metric[field] === undefined) {
      errors.push(new MedicalAnalysisError(
        `Missing required field '${field}' in metric ${index + 1}`,
        ErrorTypes.METRIC_PARSING,
        ErrorSeverity.HIGH,
        { metricIndex: index, missingField: field }
      ));
    }
  });

  // Value validation
  if (metric.raw_value !== null && metric.raw_value !== undefined) {
    if (typeof metric.raw_value === 'object' && metric.test_name !== 'Blood Pressure') {
      errors.push(new MedicalAnalysisError(
        `Invalid raw_value type for metric ${metric.test_name}`,
        ErrorTypes.METRIC_PARSING,
        ErrorSeverity.MEDIUM
      ));
    }

    if (typeof metric.raw_value === 'number') {
      if (isNaN(metric.raw_value) || !isFinite(metric.raw_value)) {
        errors.push(new MedicalAnalysisError(
          `Invalid numeric value for ${metric.test_name}: ${metric.raw_value}`,
          ErrorTypes.METRIC_PARSING,
          ErrorSeverity.HIGH
        ));
      }

      if (metric.raw_value < 0) {
        warnings.push(new MedicalAnalysisError(
          `Negative value detected for ${metric.test_name}: ${metric.raw_value}`,
          ErrorTypes.METRIC_PARSING,
          ErrorSeverity.MEDIUM
        ));
      }
    }
  }

  // Confidence validation
  if (metric.confidence !== undefined) {
    if (typeof metric.confidence !== 'number' || metric.confidence < 0 || metric.confidence > 100) {
      warnings.push(new MedicalAnalysisError(
        `Invalid confidence score for ${metric.test_name}: ${metric.confidence}`,
        ErrorTypes.METRIC_PARSING,
        ErrorSeverity.LOW
      ));
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Handle analysis errors gracefully
 * @param {Error} error - Error object
 * @param {Object} context - Additional context
 * @returns {Object} - Error response
 */
function handleAnalysisError(error, context = {}) {
  console.error('Analysis Error:', error);

  let errorType = ErrorTypes.SERVER_ERROR;
  let severity = ErrorSeverity.HIGH;
  let userMessage = 'An unexpected error occurred during analysis.';
  let recommendations = [];

  // Categorize error types
  if (error.name === 'MedicalAnalysisError') {
    errorType = error.type;
    severity = error.severity;
    userMessage = error.message;
  } else if (error.message.includes('OCR')) {
    errorType = ErrorTypes.OCR_PROCESSING;
    userMessage = 'Failed to extract text from image. Please try a clearer image or PDF format.';
    recommendations = [
      'Ensure image is well-lit and text is clearly visible',
      'Try scanning at higher resolution (300+ DPI)',
      'Use PDF format if possible for better accuracy'
    ];
  } else if (error.message.includes('PDF')) {
    errorType = ErrorTypes.TEXT_EXTRACTION;
    userMessage = 'Failed to extract text from PDF. The PDF may be corrupted or contain scanned images.';
    recommendations = [
      'Ensure PDF contains selectable text (not scanned images)',
      'Try re-saving the PDF or use a different file',
      'Convert to image format if PDF is problematic'
    ];
  } else if (error.message.includes('parse') || error.message.includes('invalid')) {
    errorType = ErrorTypes.METRIC_PARSING;
    userMessage = 'Failed to parse medical data from document.';
    recommendations = [
      'Verify document contains standard medical test results',
      'Ensure numerical values have proper units (mg/dL, %, etc.)',
      'Try uploading a different medical report'
    ];
  }

  return {
    success: false,
    error: {
      type: errorType,
      severity,
      message: userMessage,
      originalError: process.env.NODE_ENV === 'development' ? error.message : undefined,
      timestamp: new Date().toISOString(),
      context
    },
    recommendations: recommendations.length > 0 ? recommendations : [
      'Please try uploading a different medical document',
      'Ensure the document is a clear, readable medical report',
      'Contact support if the problem persists'
    ]
  };
}

module.exports = {
  ErrorTypes,
  ErrorSeverity,
  MedicalAnalysisError,
  validateMedicalFile,
  detectTextEdgeCases,
  validateHealthMetrics,
  validateSingleMetric,
  handleAnalysisError
};