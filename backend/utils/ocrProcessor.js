/**
 * OCR Processing Utility
 * Enhanced image text extraction for medical reports
 */

const Tesseract = require('tesseract.js');
const fs = require('fs');

/**
 * Extract text from image using OCR
 * @param {string} imagePath - Path to the image file
 * @returns {Promise<Object>} - OCR results with text and confidence
 */
async function extractTextFromImage(imagePath) {
  try {
    console.log(`Starting OCR processing for: ${imagePath}`);
    
    // Configure Tesseract for medical text recognition
    const { data } = await Tesseract.recognize(imagePath, 'eng', {
      logger: m => {
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
      tessedit_pageseg_mode: Tesseract.PSM.AUTO,
      tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,:/-%()[]{}=<>+- ',
    });

    console.log(`OCR completed with confidence: ${data.confidence}%`);
    
    return {
      text: data.text,
      confidence: data.confidence,
      words: data.words,
      paragraphs: data.paragraphs
    };
  } catch (error) {
    console.error('OCR processing error:', error);
    throw new Error(`Failed to extract text from image: ${error.message}`);
  }
}

/**
 * Enhanced preprocessing for medical images
 * @param {string} imagePath - Path to the image file
 * @returns {Promise<string>} - Preprocessed image path
 */
async function preprocessMedicalImage(imagePath) {
  // For now, return original path
  // Future enhancement: implement image preprocessing
  // - Noise reduction
  // - Contrast enhancement
  // - Rotation correction
  return imagePath;
}

/**
 * Validate OCR results quality
 * @param {Object} ocrResult - OCR extraction result
 * @returns {Object} - Validation result with quality score
 */
function validateOCRQuality(ocrResult) {
  const { text, confidence, words } = ocrResult;
  
  // Calculate quality metrics
  const textLength = text.length;
  const wordCount = words ? words.length : 0;
  const averageWordConfidence = words ? 
    words.reduce((sum, word) => sum + word.confidence, 0) / wordCount : 0;
  
  // Detect medical terms presence
  const medicalKeywords = [
    'cholesterol', 'glucose', 'hemoglobin', 'vitamin', 'thyroid',
    'blood', 'pressure', 'test', 'result', 'normal', 'high', 'low',
    'mg/dl', 'mg/dL', 'mmhg', 'mmHg', '%', 'ng/ml', 'pg/ml', 'miu/l'
  ];
  
  const medicalTermsFound = medicalKeywords.filter(keyword => 
    text.toLowerCase().includes(keyword.toLowerCase())
  ).length;
  
  const medicalRelevanceScore = (medicalTermsFound / medicalKeywords.length) * 100;
  
  // Overall quality assessment
  let qualityLevel = 'LOW';
  let qualityScore = 0;
  
  if (confidence > 80 && textLength > 50 && medicalRelevanceScore > 20) {
    qualityLevel = 'HIGH';
    qualityScore = Math.min(95, (confidence + medicalRelevanceScore) / 2);
  } else if (confidence > 60 && textLength > 20 && medicalRelevanceScore > 10) {
    qualityLevel = 'MEDIUM';
    qualityScore = Math.min(75, (confidence + medicalRelevanceScore) / 2);
  } else {
    qualityLevel = 'LOW';
    qualityScore = Math.min(50, confidence);
  }
  
  return {
    qualityLevel,
    qualityScore,
    confidence,
    textLength,
    wordCount,
    averageWordConfidence,
    medicalTermsFound,
    medicalRelevanceScore,
    recommendations: generateQualityRecommendations(qualityLevel, confidence, medicalRelevanceScore)
  };
}

/**
 * Generate recommendations for improving OCR quality
 * @param {string} qualityLevel - Quality assessment level
 * @param {number} confidence - OCR confidence score
 * @param {number} medicalRelevance - Medical relevance score
 * @returns {Array} - Array of recommendations
 */
function generateQualityRecommendations(qualityLevel, confidence, medicalRelevance) {
  const recommendations = [];
  
  if (confidence < 70) {
    recommendations.push('Image quality may be poor. Try scanning at higher resolution (300+ DPI)');
    recommendations.push('Ensure image is well-lit and text is clearly visible');
  }
  
  if (medicalRelevance < 15) {
    recommendations.push('Document may not contain standard medical test results');
    recommendations.push('Verify this is a laboratory report or medical test document');
  }
  
  if (qualityLevel === 'LOW') {
    recommendations.push('Consider re-scanning the document with better lighting');
    recommendations.push('Ensure the document is flat and not skewed');
    recommendations.push('Use PDF format if possible for better text extraction');
  }
  
  return recommendations;
}

module.exports = {
  extractTextFromImage,
  preprocessMedicalImage,
  validateOCRQuality,
  generateQualityRecommendations
};