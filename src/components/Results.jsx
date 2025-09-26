import React from 'react'

/**
 * Enhanced Results page component with accuracy indicators and disclaimers
 * Shows test results with color-coded status indicators, confidence scores, and accuracy information
 */
const Results = ({ results, fileName, onReset, goToHome }) => {
  // Handle both old format (array) and new format (object with results and summary)
  const analysisData = Array.isArray(results) ? { results, summary: null } : results;
  const testResults = analysisData?.results || [];
  const summary = analysisData?.summary;
  
  // Show message if no results available
  if (!testResults || testResults.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">No Results Available</h2>
        <p className="text-gray-600 mb-6">Please upload a medical report to see analysis results.</p>
        <button
          onClick={goToHome || onReset}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          Upload Report
        </button>
      </div>
    )
  }

  /**
   * Returns appropriate styling classes based on test status
   */
  const getStatusStyle = (status) => {
    switch (status.toLowerCase()) {
      case 'normal':
        return {
          bg: 'bg-green-50',
          text: 'text-green-800',
          border: 'border-green-200',
          icon: '🟢'
        }
      case 'high':
        return {
          bg: 'bg-red-50',
          text: 'text-red-800',
          border: 'border-red-200',
          icon: '🔴'
        }
      case 'low':
        return {
          bg: 'bg-red-50',
          text: 'text-red-800',
          border: 'border-red-200',
          icon: '🔴'
        }
      case 'critical':
        return {
          bg: 'bg-red-100',
          text: 'text-red-900',
          border: 'border-red-300',
          icon: '🚨'
        }
      default:
        return {
          bg: 'bg-gray-50',
          text: 'text-gray-800',
          border: 'border-gray-200',
          icon: '⚪'
        }
    }
  }

  /**
   * Counts results by status for summary
   */
  const getStatusCounts = () => {
    const counts = {
      normal: 0,
      abnormal: 0,
      critical: 0,
      total: testResults.length
    }

    testResults.forEach(result => {
      const status = result.status.toLowerCase();
      if (status === 'normal') {
        counts.normal++
      } else if (status === 'critical') {
        counts.critical++
      } else {
        counts.abnormal++
      }
    })

    return counts
  }

  /**
   * Get accuracy level styling
   */
  const getAccuracyStyle = (level) => {
    switch (level) {
      case 'HIGH':
        return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-300' };
      case 'MEDIUM':
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300' };
      case 'LOW':
        return { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' };
      case 'VERY_LOW':
        return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' };
    }
  }

  const statusCounts = getStatusCounts()

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Analysis Results
            </h1>
            {fileName && (
              <p className="text-gray-600">
                File: <span className="font-medium">{fileName}</span>
              </p>
            )}
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={goToHome || onReset}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Analyze New Report
            </button>
            
            <button
              onClick={() => window.print()}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print Results
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{statusCounts.total}</p>
                <p className="text-gray-600">Total Tests</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{statusCounts.normal}</p>
                <p className="text-gray-600">Normal</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mr-4">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600">{statusCounts.abnormal + statusCounts.critical}</p>
                <p className="text-gray-600">Needs Attention</p>
              </div>
            </div>
          </div>
        </div>

        {/* Accuracy Information Section */}
        {summary && (
          <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Analysis Accuracy & Confidence
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Overall Confidence */}
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 mb-1">{summary.overallConfidence || 'N/A'}%</div>
                <div className="text-sm text-gray-600">Overall Confidence</div>
              </div>
              
              {/* Accuracy Level */}
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${
                  getAccuracyStyle(summary.accuracyLevel).bg
                } ${
                  getAccuracyStyle(summary.accuracyLevel).text
                } ${
                  getAccuracyStyle(summary.accuracyLevel).border
                }`}>
                  {summary.accuracyLevel || 'UNKNOWN'}
                </div>
                <div className="text-sm text-gray-600 mt-2">Accuracy Level</div>
              </div>
              
              {/* Data Source */}
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-900 mb-1 capitalize">
                  {summary.dataSource || 'Unknown'}
                </div>
                <div className="text-sm text-gray-600">Data Source</div>
              </div>
            </div>
            
            {/* OCR Quality Info */}
            {summary.ocrQuality && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-900 mb-2">Image Processing Quality</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-blue-700 font-medium">Text Quality: </span>
                    <span className="text-blue-800">{summary.ocrQuality.textQuality}</span>
                  </div>
                  <div>
                    <span className="text-blue-700 font-medium">OCR Confidence: </span>
                    <span className="text-blue-800">{summary.ocrQuality.ocrConfidence}%</span>
                  </div>
                  <div>
                    <span className="text-blue-700 font-medium">Medical Relevance: </span>
                    <span className="text-blue-800">{summary.ocrQuality.medicalRelevance}%</span>
                  </div>
                </div>
              </div>
            )}
            
            {/* Recommendations */}
            {summary.recommendations && summary.recommendations.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 mb-2">Accuracy Recommendations:</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  {summary.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Detailed Results</h2>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Test Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Explanation
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {testResults.map((result, index) => {
                const statusStyle = getStatusStyle(result.status)
                return (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {result.test_name}
                      </div>
                      {result.category && (
                        <div className="text-xs text-gray-500">
                          {result.category}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-medium">
                        {result.value}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`
                        inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border
                        ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}
                      `}>
                        <span className="mr-1">{statusStyle.icon}</span>
                        {result.status.toUpperCase()}
                      </span>
                      {result.severity && result.severity !== 'none' && (
                        <div className="text-xs text-gray-500 mt-1 capitalize">
                          {result.severity} severity
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="text-sm font-medium text-gray-900">
                          {result.confidence || 'N/A'}%
                        </div>
                        <div className={`ml-2 w-2 h-2 rounded-full ${
                          (result.confidence || 0) >= 80 ? 'bg-green-500' :
                          (result.confidence || 0) >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></div>
                      </div>
                      {result.extractionMethod && (
                        <div className="text-xs text-gray-500">
                          {result.extractionMethod.replace('_', ' ')}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-700 max-w-md">
                        {result.explanation}
                      </div>
                      {result.actionRequired && result.actionRequired !== 'none' && (
                        <div className={`text-xs mt-2 px-2 py-1 rounded ${
                          result.actionRequired === 'immediate' ? 'bg-red-100 text-red-800' :
                          result.actionRequired === 'consultation' ? 'bg-orange-100 text-orange-800' :
                          result.actionRequired === 'lifestyle' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          Action: {result.actionRequired.replace('_', ' ')}
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden">
          {testResults.map((result, index) => {
            const statusStyle = getStatusStyle(result.status)
            return (
              <div key={index} className="p-6 border-b border-gray-200 last:border-b-0">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-medium text-gray-900">
                    {result.test_name}
                  </h3>
                  <span className={`
                    inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border
                    ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}
                  `}>
                    <span className="mr-1">{statusStyle.icon}</span>
                    {result.status.toUpperCase()}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <span className="text-sm text-gray-500">Value: </span>
                    <span className="text-sm font-medium text-gray-900">{result.value}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Confidence: </span>
                    <span className="text-sm font-medium text-gray-900">{result.confidence || 'N/A'}%</span>
                  </div>
                </div>
                
                {result.category && (
                  <div className="mb-3">
                    <span className="text-sm text-gray-500">Category: </span>
                    <span className="text-sm text-gray-700">{result.category}</span>
                  </div>
                )}
                
                <div className="mb-3">
                  <span className="text-sm text-gray-500">Explanation: </span>
                  <p className="text-sm text-gray-700 mt-1">{result.explanation}</p>
                </div>
                
                {result.actionRequired && result.actionRequired !== 'none' && (
                  <div className={`text-xs px-2 py-1 rounded inline-block ${
                    result.actionRequired === 'immediate' ? 'bg-red-100 text-red-800' :
                    result.actionRequired === 'consultation' ? 'bg-orange-100 text-orange-800' :
                    result.actionRequired === 'lifestyle' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    Action Required: {result.actionRequired.replace('_', ' ')}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Enhanced Medical Disclaimer and Accuracy Warning */}
      <div className="mt-8 space-y-4">
        {/* Accuracy Warning */}
        {summary && summary.accuracyLevel && ['LOW', 'VERY_LOW'].includes(summary.accuracyLevel) && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-start">
              <svg className="w-6 h-6 text-red-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.502 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div>
                <h3 className="text-lg font-semibold text-red-900 mb-2">⚠️ Low Accuracy Warning</h3>
                <p className="text-red-800 mb-3">
                  <strong>This analysis has {summary.accuracyLevel.toLowerCase()} accuracy ({summary.overallConfidence}% confidence)</strong>. Results may not be reliable and should NOT be used for medical decisions.
                </p>
                <ul className="text-red-700 text-sm space-y-1">
                  <li>• Manual verification against original document is REQUIRED</li>
                  <li>• Do not make any medical decisions based on these results</li>
                  <li>• Consult healthcare professionals immediately for proper analysis</li>
                  <li>• Consider re-uploading with better image quality or PDF format</li>
                </ul>
              </div>
            </div>
          </div>
        )}
        
        {/* Standard Medical Disclaimer */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-start">
            <svg className="w-6 h-6 text-yellow-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.502 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            <div>
              <h3 className="text-lg font-semibold text-yellow-900 mb-2">📋 Medical Disclaimer</h3>
              <p className="text-yellow-800 mb-3">
                <strong>This analysis is for educational and informational purposes only.</strong> It cannot guarantee 100% accuracy and should never replace professional medical advice.
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-yellow-900 mb-2">❌ DO NOT:</h4>
                  <ul className="text-yellow-700 text-sm space-y-1">
                    <li>• Make medical decisions based solely on this analysis</li>
                    <li>• Use as a substitute for professional medical consultation</li>
                    <li>• Assume 100% accuracy of extracted values</li>
                    <li>• Ignore symptoms based on "normal" results</li>
                    <li>• Delay seeking medical care for urgent concerns</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-yellow-900 mb-2">✅ ALWAYS:</h4>
                  <ul className="text-yellow-700 text-sm space-y-1">
                    <li>• Consult qualified healthcare providers for medical advice</li>
                    <li>• Verify results against your original medical documents</li>
                    <li>• Seek immediate medical attention for urgent health concerns</li>
                    <li>• Follow your doctor's recommendations over this analysis</li>
                    <li>• Use this as a preliminary information tool only</li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-yellow-100 rounded border border-yellow-300">
                <p className="text-yellow-900 text-sm font-medium">
                  🔬 <strong>Accuracy Limitations:</strong> AI analysis cannot account for individual medical history, medications, symptoms, or specific health conditions that may affect interpretation of test results.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Technical Accuracy Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <svg className="w-6 h-6 text-blue-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">🔧 Technical Accuracy Information</h3>
              <p className="text-blue-800 mb-3">
                This system uses pattern recognition and OCR technology to extract medical values. Accuracy depends on several factors:
              </p>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-semibold text-blue-900 mb-2">Factors Affecting Accuracy:</h4>
                  <ul className="text-blue-700 space-y-1">
                    <li>• Document image quality and resolution</li>
                    <li>• Text clarity and font readability</li>
                    <li>• Standard vs. non-standard lab report formats</li>
                    <li>• Presence of handwritten notes or annotations</li>
                    <li>• Document scanning quality and orientation</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900 mb-2">Current System Capabilities:</h4>
                  <ul className="text-blue-700 space-y-1">
                    <li>• Pattern-based value extraction</li>
                    <li>• OCR processing for image files</li>
                    <li>• Confidence scoring for extracted data</li>
                    <li>• Standard medical reference ranges</li>
                    <li>• Basic interpretation guidelines</li>
                  </ul>
                </div>
              </div>
              
              {summary && (
                <div className="mt-4 p-3 bg-blue-100 rounded border border-blue-300">
                  <p className="text-blue-900 text-sm">
                    <strong>Current Analysis:</strong> {summary.overallConfidence}% confidence, {summary.accuracyLevel.toLowerCase()} accuracy level
                    {summary.dataSource === 'sample' && ' (using sample data due to extraction issues)'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Results