/**
 * Enhanced Health Data Analyzer
 * Extracts and analyzes health metrics from medical reports with improved accuracy
 * Includes confidence scoring and advanced pattern recognition
 */

/**
 * Parse health metrics from PDF text
 * @param {string} text - Extracted PDF text
 * @returns {Array} - Array of extracted health metrics
 */
function parseHealthMetrics(text) {
  const metrics = [];
  const confidenceScores = [];
  
  // Enhanced health test patterns with improved regex and confidence tracking
  const testPatterns = [
    // Enhanced Cholesterol tests with multiple format support
    {
      names: ['total cholesterol', 'cholesterol total', 'cholesterol', 'chol total', 't-chol'],
      pattern: /(?:total\s+)?(?:cholesterol|chol|t-chol)[:\s=-]*(\d+(?:\.\d+)?)\s*(?:mg\/dl|mg\/dL|mg\/100ml|mmol\/L)?/gi,
      unit: 'mg/dL',
      normalRange: { min: 0, max: 200 },
      category: 'Lipid Panel',
      priority: 'high'
    },
    {
      names: ['hdl cholesterol', 'hdl', 'high density lipoprotein', 'hdl-c', 'good cholesterol'],
      pattern: /(?:hdl|hdl-c|hdl\s+cholesterol|high\s+density)[:\s=-]*(\d+(?:\.\d+)?)\s*(?:mg\/dl|mg\/dL|mg\/100ml|mmol\/L)?/gi,
      unit: 'mg/dL',
      normalRange: { min: 40, max: 999 }, // 40+ is good
      category: 'Lipid Panel',
      priority: 'high'
    },
    {
      names: ['ldl cholesterol', 'ldl', 'low density lipoprotein', 'ldl-c', 'bad cholesterol'],
      pattern: /(?:ldl|ldl-c|ldl\s+cholesterol|low\s+density)[:\s=-]*(\d+(?:\.\d+)?)\s*(?:mg\/dl|mg\/dL|mg\/100ml|mmol\/L)?/gi,
      unit: 'mg/dL',
      normalRange: { min: 0, max: 100 },
      category: 'Lipid Panel',
      priority: 'high'
    },
    
    // Enhanced Blood sugar tests
    {
      names: ['glucose', 'blood glucose', 'fasting glucose', 'blood sugar', 'fbs', 'fbg', 'random glucose'],
      pattern: /(?:fasting\s+)?(?:blood\s+)?(?:glucose|sugar|fbs|fbg|random\s+glucose)[:\s=-]*(\d+(?:\.\d+)?)\s*(?:mg\/dl|mg\/dL|mg\/100ml|mmol\/L)?/gi,
      unit: 'mg/dL',
      normalRange: { min: 70, max: 99 },
      category: 'Metabolic Panel',
      priority: 'high'
    },
    {
      names: ['hemoglobin a1c', 'hba1c', 'a1c', 'glycated hemoglobin', 'glycosylated hemoglobin', 'hgb a1c'],
      pattern: /(?:hemoglobin\s+|hgb\s+|glycated\s+|glycosylated\s+)?a1c[:\s=-]*(\d+(?:\.\d+)?)\s*%?/gi,
      unit: '%',
      normalRange: { min: 0, max: 5.7 },
      category: 'Diabetes Screening',
      priority: 'high'
    },
    
    // Enhanced Vitamins and minerals
    {
      names: ['vitamin d', 'vitamin d3', '25-hydroxy vitamin d', 'vit d', '25(oh)d', '25-oh-d'],
      pattern: /(?:vitamin\s+d|vit\s+d|25-hydroxy|25\(oh\)d|25-oh-d)[3]?[:\s=-]*(\d+(?:\.\d+)?)\s*(?:ng\/ml|ng\/mL|nmol\/L)?/gi,
      unit: 'ng/mL',
      normalRange: { min: 30, max: 50 },
      category: 'Vitamin Panel',
      priority: 'medium'
    },
    {
      names: ['vitamin b12', 'b12', 'cobalamin', 'vit b12', 'cyanocobalamin'],
      pattern: /(?:vitamin\s+b12|vit\s+b12|b12|cobalamin|cyanocobalamin)[:\s=-]*(\d+(?:\.\d+)?)\s*(?:pg\/ml|pg\/mL|pmol\/L)?/gi,
      unit: 'pg/mL',
      normalRange: { min: 300, max: 900 },
      category: 'Vitamin Panel',
      priority: 'medium'
    },
    
    // Enhanced Thyroid tests
    {
      names: ['tsh', 'thyroid stimulating hormone', 'thyrotropin', 'thyroid-stimulating hormone'],
      pattern: /(?:tsh|thyroid\s+stimulating|thyrotropin)[:\s=-]*(\d+(?:\.\d+)?)\s*(?:miu\/l|mIU\/L|μiu\/ml|uiu\/ml)?/gi,
      unit: 'mIU/L',
      normalRange: { min: 0.4, max: 4.0 },
      category: 'Thyroid Panel',
      priority: 'high'
    },
    
    // Enhanced Blood pressure (special handling)
    {
      names: ['blood pressure', 'bp', 'systolic/diastolic', 'blood press'],
      pattern: /(?:blood\s+pressure|blood\s+press|bp)[:\s=-]*(\d+)\s*[\/\-]\s*(\d+)\s*(?:mmhg|mmHg|mm\s+hg)?/gi,
      unit: 'mmHg',
      normalRange: { systolic: { max: 120 }, diastolic: { max: 80 } },
      category: 'Vital Signs',
      special: 'blood_pressure',
      priority: 'high'
    },
    
    // Enhanced Complete Blood Count
    {
      names: ['hemoglobin', 'hgb', 'hb', 'haemoglobin'],
      pattern: /(?:hemoglobin|haemoglobin|hgb|hb)[:\s=-]*(\d+(?:\.\d+)?)\s*(?:g\/dl|g\/dL|g\/100ml|mmol\/L)?/gi,
      unit: 'g/dL',
      normalRange: { min: 12.0, max: 15.5 }, // General range, varies by gender
      category: 'Complete Blood Count',
      priority: 'medium'
    },
    {
      names: ['white blood cell', 'wbc', 'white blood cells', 'leukocytes', 'white cell count'],
      pattern: /(?:white\s+blood\s+cell|white\s+cell|wbc|leukocytes)[s]?[:\s=-]*(\d+(?:\.\d+)?)\s*(?:k\/ul|K\/μL|×10³\/μL|10\^3\/μL|thou\/ul)?/gi,
      unit: 'K/μL',
      normalRange: { min: 4.5, max: 11.0 },
      category: 'Complete Blood Count',
      priority: 'medium'
    },
  ];
  
  // Enhanced extraction with confidence scoring
  testPatterns.forEach(testPattern => {
    let match;
    const regex = new RegExp(testPattern.pattern.source, testPattern.pattern.flags);
    
    while ((match = regex.exec(text)) !== null) {
      const confidence = calculateExtractionConfidence(match, testPattern, text);
      
      if (testPattern.special === 'blood_pressure') {
        // Special handling for blood pressure
        const systolic = parseInt(match[1]);
        const diastolic = parseInt(match[2]);
        
        // Validate blood pressure values
        if (systolic >= 60 && systolic <= 250 && diastolic >= 40 && diastolic <= 150) {
          metrics.push({
            test_name: 'Blood Pressure',
            value: `${systolic}/${diastolic} ${testPattern.unit}`,
            raw_value: { systolic, diastolic },
            unit: testPattern.unit,
            category: testPattern.category,
            normalRange: testPattern.normalRange,
            confidence: confidence,
            priority: testPattern.priority || 'medium',
            extractionMethod: 'pattern_match'
          });
        }
      } else {
        const value = parseFloat(match[1]);
        
        // Enhanced validation for numeric values
        if (isValidHealthValue(value, testPattern.unit)) {
          metrics.push({
            test_name: testPattern.names[0].split(' ').map(word => 
              word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' '),
            value: `${value} ${testPattern.unit}`,
            raw_value: value,
            unit: testPattern.unit,
            category: testPattern.category,
            normalRange: testPattern.normalRange,
            confidence: confidence,
            priority: testPattern.priority || 'medium',
            extractionMethod: 'pattern_match'
          });
        }
      }
    }
  });
  
  // Sort by confidence and priority
  metrics.sort((a, b) => {
    const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
    const aPriority = priorityOrder[a.priority] || 1;
    const bPriority = priorityOrder[b.priority] || 1;
    
    if (aPriority !== bPriority) {
      return bPriority - aPriority;
    }
    return b.confidence - a.confidence;
  });
  
  return metrics;
}

/**
 * Calculate confidence score for extracted value
 * @param {Array} match - Regex match result
 * @param {Object} testPattern - Test pattern object
 * @param {string} fullText - Full extracted text
 * @returns {number} - Confidence score (0-100)
 */
function calculateExtractionConfidence(match, testPattern, fullText) {
  let confidence = 70; // Base confidence
  
  // Check context around the match
  const matchIndex = match.index;
  const contextBefore = fullText.substring(Math.max(0, matchIndex - 50), matchIndex);
  const contextAfter = fullText.substring(matchIndex + match[0].length, matchIndex + match[0].length + 50);
  
  // Boost confidence for medical context keywords
  const medicalContext = ['test', 'result', 'lab', 'normal', 'range', 'reference', 'value', 'level'];
  const contextText = (contextBefore + ' ' + contextAfter).toLowerCase();
  
  medicalContext.forEach(keyword => {
    if (contextText.includes(keyword)) {
      confidence += 3;
    }
  });
  
  // Boost confidence for unit presence
  if (match[0].includes(testPattern.unit) || contextAfter.toLowerCase().includes(testPattern.unit.toLowerCase())) {
    confidence += 10;
  }
  
  // Boost confidence for exact test name match
  testPattern.names.forEach(name => {
    if (contextBefore.toLowerCase().includes(name.toLowerCase())) {
      confidence += 5;
    }
  });
  
  // Reduce confidence for ambiguous contexts
  const ambiguousKeywords = ['maybe', 'approximately', 'about', 'around', 'estimated'];
  ambiguousKeywords.forEach(keyword => {
    if (contextText.includes(keyword)) {
      confidence -= 5;
    }
  });
  
  return Math.min(95, Math.max(10, confidence));
}

/**
 * Enhanced validation for health values
 * @param {number} value - Numeric value to validate
 * @param {string} unit - Unit of measurement
 * @returns {boolean} - Whether value is reasonable
 */
function isValidHealthValue(value, unit) {
  if (typeof value !== 'number' || isNaN(value) || value < 0) {
    return false;
  }
  
  // Enhanced reasonable ranges for different units
  const ranges = {
    'mg/dL': { min: 0, max: 2000 },
    '%': { min: 0, max: 100 },
    'ng/mL': { min: 0, max: 1000 },
    'pg/mL': { min: 0, max: 50000 },
    'mIU/L': { min: 0, max: 200 },
    'g/dL': { min: 0, max: 30 },
    'K/μL': { min: 0, max: 100 },
    'mmHg': { min: 0, max: 300 }
  };
  
  const range = ranges[unit];
  if (range && (value < range.min || value > range.max)) {
    return false;
  }
  
  return true;
}

/**
 * Enhanced analysis with confidence and accuracy assessment
 * @param {Array} metrics - Extracted health metrics
 * @param {Object} ocrQuality - OCR quality assessment (optional)
 * @returns {Object} - Analysis results with accuracy information
 */
function analyzeHealthData(metrics, ocrQuality = null) {
  const results = [];
  let overallConfidence = 0;
  
  // If no metrics found, return sample data for demonstration
  if (metrics.length === 0) {
    console.log('No health metrics found in document, returning sample data');
    const sampleData = require('../data/sampleResults.json').results;
    return {
      results: sampleData.map(result => ({
        ...result,
        confidence: 30, // Low confidence for sample data
        source: 'sample_data',
        accuracy_warning: 'Using sample data - no actual metrics found in document'
      })),
      summary: {
        totalTests: sampleData.length,
        overallConfidence: 30,
        accuracyLevel: 'LOW',
        dataSource: 'sample',
        recommendations: [
          'Document may not contain readable medical test results',
          'Try uploading a clearer image or PDF with standard lab report format',
          'Ensure document contains numerical test values with units'
        ]
      }
    };
  }
  
  // Process each metric
  metrics.forEach(metric => {
    const analysis = analyzeMetric(metric);
    results.push(analysis);
    overallConfidence += metric.confidence || 70;
  });
  
  // Calculate overall metrics
  overallConfidence = overallConfidence / metrics.length;
  const accuracyLevel = getAccuracyLevel(overallConfidence, ocrQuality);
  
  return {
    results,
    summary: {
      totalTests: results.length,
      overallConfidence: Math.round(overallConfidence),
      accuracyLevel,
      dataSource: 'extracted',
      ocrQuality: ocrQuality ? {
        textQuality: ocrQuality.qualityLevel,
        ocrConfidence: Math.round(ocrQuality.confidence),
        medicalRelevance: Math.round(ocrQuality.medicalRelevanceScore)
      } : null,
      recommendations: generateAccuracyRecommendations(accuracyLevel, overallConfidence, ocrQuality)
    }
  };
}

/**
 * Determine overall accuracy level
 * @param {number} confidence - Overall confidence score
 * @param {Object} ocrQuality - OCR quality assessment
 * @returns {string} - Accuracy level
 */
function getAccuracyLevel(confidence, ocrQuality) {
  const ocrConfidence = ocrQuality ? ocrQuality.confidence : 80;
  const combinedScore = (confidence + ocrConfidence) / 2;
  
  if (combinedScore >= 85) return 'HIGH';
  if (combinedScore >= 70) return 'MEDIUM';
  if (combinedScore >= 50) return 'LOW';
  return 'VERY_LOW';
}

/**
 * Generate accuracy recommendations
 * @param {string} accuracyLevel - Accuracy assessment
 * @param {number} confidence - Confidence score
 * @param {Object} ocrQuality - OCR quality data
 * @returns {Array} - Array of recommendations
 */
function generateAccuracyRecommendations(accuracyLevel, confidence, ocrQuality) {
  const recommendations = [];
  
  if (accuracyLevel === 'VERY_LOW' || accuracyLevel === 'LOW') {
    recommendations.push('Results may not be reliable - manual verification strongly recommended');
    recommendations.push('Consider re-uploading document with better image quality');
  }
  
  if (confidence < 70) {
    recommendations.push('Low extraction confidence - verify results against original document');
  }
  
  if (ocrQuality && ocrQuality.qualityLevel === 'LOW') {
    recommendations.push('Poor image quality detected - scan at higher resolution if possible');
  }
  
  if (accuracyLevel === 'HIGH') {
    recommendations.push('High confidence results - but always consult healthcare professionals');
  }
  
  recommendations.push('This analysis is for educational purposes only');
  recommendations.push('Always consult qualified healthcare professionals for medical decisions');
  
  return recommendations;
}

/**
 * Enhanced individual metric analysis
 * @param {Object} metric - Health metric object with confidence data
 * @returns {Object} - Analysis result with enhanced information
 */
function analyzeMetric(metric) {
  let status = 'NORMAL';
  let explanation = '';
  let severity = 'none';
  let actionRequired = 'none';
  
  if (metric.test_name === 'Blood Pressure') {
    const { systolic, diastolic } = metric.raw_value;
    
    if (systolic >= 180 || diastolic >= 120) {
      status = 'CRITICAL';
      severity = 'high';
      actionRequired = 'immediate';
      explanation = 'HYPERTENSIVE CRISIS: Your blood pressure is dangerously high. Seek immediate medical attention.';
    } else if (systolic >= 140 || diastolic >= 90) {
      status = 'HIGH';
      severity = 'medium';
      actionRequired = 'consultation';
      explanation = 'Stage 2 Hypertension: Your blood pressure is elevated. Please consult your doctor for treatment options.';
    } else if (systolic >= 130 || diastolic >= 80) {
      status = 'HIGH';
      severity = 'low';
      actionRequired = 'lifestyle';
      explanation = 'Stage 1 Hypertension: Consider lifestyle changes like reduced sodium and increased exercise.';
    } else if (systolic < 90 || diastolic < 60) {
      status = 'LOW';
      severity = 'low';
      actionRequired = 'monitoring';
      explanation = 'Low blood pressure detected. Monitor for symptoms like dizziness or fatigue.';
    } else {
      status = 'NORMAL';
      explanation = 'Your blood pressure is within the normal range (less than 120/80 mmHg).';
    }
  } else {
    // Enhanced analysis for other metrics
    const value = metric.raw_value;
    const range = metric.normalRange;
    
    if (value < range.min) {
      status = 'LOW';
      severity = calculateSeverity(value, range, 'low');
      actionRequired = severity === 'high' ? 'consultation' : 'monitoring';
      explanation = generateEnhancedLowExplanation(metric, severity);
    } else if (value > range.max) {
      status = 'HIGH';
      severity = calculateSeverity(value, range, 'high');
      actionRequired = severity === 'high' ? 'consultation' : 'lifestyle';
      explanation = generateEnhancedHighExplanation(metric, severity);
    } else {
      status = 'NORMAL';
      explanation = generateEnhancedNormalExplanation(metric);
    }
  }
  
  return {
    test_name: metric.test_name,
    value: metric.value,
    status: status,
    explanation: explanation,
    confidence: metric.confidence || 70,
    category: metric.category,
    severity: severity,
    actionRequired: actionRequired,
    priority: metric.priority || 'medium',
    extractionMethod: metric.extractionMethod || 'unknown'
  };
}

/**
 * Calculate severity level for abnormal values
 * @param {number} value - Test value
 * @param {Object} range - Normal range
 * @param {string} direction - 'high' or 'low'
 * @returns {string} - Severity level
 */
function calculateSeverity(value, range, direction) {
  if (direction === 'high') {
    const deviation = (value - range.max) / range.max;
    if (deviation > 0.5) return 'high';
    if (deviation > 0.2) return 'medium';
    return 'low';
  } else {
    const deviation = (range.min - value) / range.min;
    if (deviation > 0.5) return 'high';
    if (deviation > 0.2) return 'medium';
    return 'low';
  }
}

/**
 * Calculate severity level for abnormal values
 * @param {number} value - Test value
 * @param {Object} range - Normal range
 * @param {string} direction - 'high' or 'low'
 * @returns {string} - Severity level
 */
function calculateSeverity(value, range, direction) {
  if (direction === 'high') {
    const deviation = (value - range.max) / range.max;
    if (deviation > 0.5) return 'high';
    if (deviation > 0.2) return 'medium';
    return 'low';
  } else {
    const deviation = (range.min - value) / range.min;
    if (deviation > 0.5) return 'high';
    if (deviation > 0.2) return 'medium';
    return 'low';
  }
}

/**
 * Enhanced explanation generators with severity consideration
 */
function generateEnhancedNormalExplanation(metric) {
  const explanations = {
    'Total Cholesterol': 'Your cholesterol level is within the healthy range (less than 200 mg/dL). This reduces your risk of heart disease.',
    'HDL Cholesterol': 'Your HDL (good) cholesterol is at a healthy level. This helps protect against heart disease.',
    'LDL Cholesterol': 'Your LDL (bad) cholesterol is at an optimal level. This is good for heart health.',
    'Glucose': 'Your blood glucose level is normal (70-99 mg/dL). This indicates good blood sugar control.',
    'Hemoglobin A1C': 'Your A1C level indicates good blood sugar control over the past 2-3 months (normal: less than 5.7%).',
    'Vitamin D': 'Your vitamin D level is optimal (30-50 ng/mL). This supports bone health and immune function.',
    'TSH': 'Your thyroid function is normal (0.4-4.0 mIU/L). Your thyroid is working properly.',
    'Hemoglobin': 'Your hemoglobin level is normal, indicating good oxygen-carrying capacity of your blood.'
  };
  
  return explanations[metric.test_name] || `Your ${metric.test_name} level is within the normal range.`;
}

function generateEnhancedHighExplanation(metric, severity) {
  const baseExplanations = {
    'Total Cholesterol': 'Your cholesterol level is elevated (over 200 mg/dL)',
    'LDL Cholesterol': 'Your LDL (bad) cholesterol is elevated',
    'Glucose': 'Your fasting glucose is elevated (normal: 70-99 mg/dL)',
    'Hemoglobin A1C': 'Your A1C level indicates elevated blood sugar over the past 2-3 months',
    'TSH': 'Your TSH level is elevated, which may indicate an underactive thyroid (hypothyroidism)'
  };
  
  const severityActions = {
    'high': 'Immediate medical consultation is strongly recommended.',
    'medium': 'Schedule an appointment with your healthcare provider soon.',
    'low': 'Consider lifestyle modifications and monitor closely.'
  };
  
  const base = baseExplanations[metric.test_name] || `Your ${metric.test_name} level is above the normal range`;
  const action = severityActions[severity] || 'Please consult your healthcare provider.';
  
  return `${base}. ${action}`;
}

function generateEnhancedLowExplanation(metric, severity) {
  const baseExplanations = {
    'HDL Cholesterol': 'Your HDL (good) cholesterol is below optimal',
    'Vitamin D': 'Your vitamin D level is insufficient',
    'Vitamin B12': 'Your vitamin B12 level is low',
    'Hemoglobin': 'Your hemoglobin level is low, which may indicate anemia',
    'TSH': 'Your TSH level is low, which may indicate an overactive thyroid (hyperthyroidism)'
  };
  
  const severityActions = {
    'high': 'This requires prompt medical attention.',
    'medium': 'This should be evaluated by your healthcare provider.',
    'low': 'Consider dietary changes or supplements as recommended by your doctor.'
  };
  
  const base = baseExplanations[metric.test_name] || `Your ${metric.test_name} level is below the normal range`;
  const action = severityActions[severity] || 'Please consult your healthcare provider.';
  
  return `${base}. ${action}`;
}

module.exports = {
  parseHealthMetrics,
  analyzeHealthData,
  analyzeMetric,
  calculateExtractionConfidence,
  isValidHealthValue,
  getAccuracyLevel,
  generateAccuracyRecommendations
};