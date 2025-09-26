const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

// Import analysis modules
const { analyzeHealthData, parseHealthMetrics } = require('./utils/healthAnalyzer');
const { validateFile, sanitizeFileName } = require('./utils/validators');
const { extractTextFromImage, validateOCRQuality } = require('./utils/ocrProcessor');
const { 
  validateMedicalFile, 
  detectTextEdgeCases, 
  validateHealthMetrics, 
  handleAnalysisError,
  MedicalAnalysisError,
  ErrorTypes,
  ErrorSeverity 
} = require('./utils/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5174', 'http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const sanitizedName = sanitizeFileName(file.originalname);
    const uniqueName = `${Date.now()}-${sanitizedName}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (validateFile(file)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files (JPEG, PNG, GIF, WebP) are allowed!'), false);
    }
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'AI Health Report Analyzer Backend is running',
    timestamp: new Date().toISOString()
  });
});

// Enhanced Upload and analyze file endpoint with comprehensive error handling
app.post('/api/analyze', upload.single('file'), async (req, res) => {
  try {
    // Validate file presence
    if (!req.file) {
      return res.status(400).json(handleAnalysisError(
        new MedicalAnalysisError(
          'No file uploaded',
          ErrorTypes.FILE_VALIDATION,
          ErrorSeverity.HIGH
        )
      ));
    }

    console.log(`Processing file: ${req.file.originalname}`);

    // Enhanced file validation
    const fileValidation = validateMedicalFile(req.file);
    if (!fileValidation.isValid) {
      // Clean up uploaded file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      return res.status(400).json({
        success: false,
        error: fileValidation.errors[0].message,
        validationErrors: fileValidation.errors.map(err => ({
          type: err.type,
          severity: err.severity,
          message: err.message
        })),
        recommendations: [
          'Ensure file is a PDF or image (JPEG, PNG, GIF, WebP)',
          'File size must be less than 10MB',
          'Use clear, readable medical documents'
        ]
      });
    }

    let extractedText = '';
    let ocrQuality = null;
    let processingWarnings = [];
    const isImage = req.file.mimetype.startsWith('image/');
    
    try {
      if (isImage) {
        // Enhanced OCR processing with error handling
        console.log('Processing image with OCR...');
        
        try {
          const ocrResult = await extractTextFromImage(req.file.path);
          extractedText = ocrResult.text;
          ocrQuality = validateOCRQuality(ocrResult);
          
          console.log(`OCR completed with ${ocrQuality.qualityLevel} quality (${ocrQuality.qualityScore}% score)`);
          
          // Add OCR warnings to processing warnings
          if (ocrQuality.recommendations) {
            processingWarnings.push(...ocrQuality.recommendations);
          }
          
          if (ocrQuality.qualityLevel === 'LOW' && ocrQuality.qualityScore < 30) {
            console.log('OCR quality too low, using sample data');
            extractedText = 'Low quality OCR result - using sample data for demonstration';
            processingWarnings.push('OCR quality is very poor - results may not be reliable');
          }
        } catch (ocrError) {
          console.error('OCR processing failed:', ocrError.message);
          
          // Handle OCR failure gracefully
          extractedText = 'OCR processing failed - using sample data for demonstration';
          ocrQuality = {
            qualityLevel: 'VERY_LOW',
            qualityScore: 10,
            confidence: 10,
            recommendations: [
              'OCR processing failed - image may be corrupted or unreadable',
              'Try uploading a clearer image or use PDF format',
              'Ensure image contains text and is not purely graphical'
            ]
          };
          processingWarnings.push('OCR processing failed - using fallback sample data');
        }
      } else {
        // Enhanced PDF processing with error handling
        try {
          const dataBuffer = fs.readFileSync(req.file.path);
          const pdfData = await pdfParse(dataBuffer);
          extractedText = pdfData.text;
          console.log(`Extracted text length: ${extractedText.length} characters`);
          
          // Create quality assessment for PDF
          ocrQuality = {
            qualityLevel: extractedText.length > 100 ? 'HIGH' : 'MEDIUM',
            qualityScore: Math.min(95, Math.max(20, extractedText.length / 10)),
            confidence: extractedText.length > 50 ? 90 : 60,
            textLength: extractedText.length,
            medicalRelevanceScore: 80 // Assume good for PDFs
          };
          
          if (extractedText.length < 50) {
            processingWarnings.push('PDF contains very little text - may not be a standard medical report');
          }
        } catch (pdfError) {
          throw new MedicalAnalysisError(
            'Failed to extract text from PDF. The file may be corrupted or contain only images.',
            ErrorTypes.TEXT_EXTRACTION,
            ErrorSeverity.HIGH,
            { originalError: pdfError.message }
          );
        }
      }

      // Detect text-related edge cases
      const textValidation = detectTextEdgeCases(extractedText);
      if (textValidation.issues.length > 0) {
        // Critical text issues - cannot proceed
        throw textValidation.issues[0];
      }
      
      // Add text warnings to processing warnings
      textValidation.warnings.forEach(warning => {
        processingWarnings.push(warning.message);
      });

      // Parse health metrics from extracted text
      const extractedMetrics = parseHealthMetrics(extractedText);
      
      // Validate extracted metrics
      const metricsValidation = validateHealthMetrics(extractedMetrics);
      const validMetrics = metricsValidation.validMetrics;
      
      // Add metric validation warnings
      metricsValidation.warnings.forEach(warning => {
        processingWarnings.push(warning.message);
      });
      
      if (metricsValidation.invalidMetrics.length > 0) {
        console.log(`Found ${metricsValidation.invalidMetrics.length} invalid metrics`);
        processingWarnings.push(`${metricsValidation.invalidMetrics.length} metrics were invalid and excluded from analysis`);
      }
      
      // Enhanced analysis with confidence scoring
      const analysisResults = analyzeHealthData(validMetrics, ocrQuality);

      // Clean up uploaded file
      fs.unlinkSync(req.file.path);

      // Return enhanced results with warnings
      res.json({
        success: true,
        data: {
          fileName: req.file.originalname,
          fileType: isImage ? 'image' : 'pdf',
          extractedText: extractedText.substring(0, 500) + '...', // First 500 chars for debugging
          results: analysisResults.results,
          summary: {
            ...analysisResults.summary,
            processingWarnings: processingWarnings.length > 0 ? processingWarnings : undefined,
            validMetricsCount: validMetrics.length,
            totalMetricsFound: extractedMetrics.length,
            invalidMetricsCount: metricsValidation.invalidMetrics.length
          },
          analysisDate: new Date().toISOString(),
          totalTests: analysisResults.results.length,
          accuracyLevel: analysisResults.summary.accuracyLevel,
          overallConfidence: analysisResults.summary.overallConfidence
        },
        warnings: processingWarnings.length > 0 ? processingWarnings : undefined
      });

    } catch (processingError) {
      // Handle processing-specific errors
      console.error('Processing error:', processingError);
      
      // Clean up file if it exists
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      const errorResponse = handleAnalysisError(processingError, {
        fileName: req.file.originalname,
        fileType: isImage ? 'image' : 'pdf',
        processingStage: 'text_extraction_or_analysis'
      });
      
      res.status(500).json(errorResponse);
    }

  } catch (error) {
    console.error('Analysis error:', error);
    
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    const errorResponse = handleAnalysisError(error, {
      fileName: req.file?.originalname,
      processingStage: 'initial_validation'
    });
    
    res.status(500).json(errorResponse);
  }
});

// Test endpoint with sample data
app.get('/api/sample-analysis', (req, res) => {
  const sampleResults = require('./data/sampleResults.json');
  
  res.json({
    success: true,
    data: {
      fileName: 'sample-report.pdf',
      results: sampleResults.results,
      analysisDate: new Date().toISOString(),
      totalTests: sampleResults.results.length
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File too large. Maximum size is 10MB.'
      });
    }
  }
  
  if (error.message === 'Only PDF and image files (JPEG, PNG, GIF, WebP) are allowed!') {
    return res.status(400).json({
      success: false,
      error: 'Only PDF and image files are allowed.'
    });
  }

  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 AI Health Report Analyzer Backend running on port ${PORT}`);
  console.log(`📡 API endpoints available at http://localhost:${PORT}/api/`);
  console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
});