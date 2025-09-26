import React, { useEffect } from 'react'
import Upload from './Upload'

/**
 * Home page component that displays the main interface
 * Handles file upload and analysis initiation
 */
const Home = ({ 
  uploadedFile, 
  setUploadedFile, 
  analyzeReport, 
  isAnalyzing, 
  analysisResults,
  goToResults,
  backendConnected
}) => {
  // Navigate to results page when analysis is complete
  useEffect(() => {
    if (analysisResults && !isAnalyzing && goToResults) {
      goToResults()
    }
  }, [analysisResults, isAnalyzing, goToResults])

  /**
   * Handles the analyze button click
   */
  const handleAnalyze = async () => {
    if (!uploadedFile) return
    await analyzeReport()
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          AI Health Report Analyzer
        </h1>
        <p className="text-xl text-gray-600 mb-6 max-w-3xl mx-auto">
          Upload your medical report and get instant, easy-to-understand insights about your health metrics. 
          Our AI analyzes your lab results and provides clear explanations in simple terms.
        </p>
        
        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Instant Analysis</h3>
            <p className="text-gray-600">Get your results analyzed in seconds with AI-powered insights</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Easy to Understand</h3>
            <p className="text-gray-600">Complex medical terms explained in simple, clear language</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Detailed Insights</h3>
            <p className="text-gray-600">Color-coded results with actionable health recommendations</p>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Upload Your Medical Report
        </h2>
        
        <Upload 
          onFileSelect={setUploadedFile}
          uploadedFile={uploadedFile}
        />

        {/* Analyze Button */}
        {uploadedFile && (
          <div className="mt-8 text-center">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !backendConnected}
              className={`
                inline-flex items-center px-8 py-4 text-lg font-medium rounded-lg transition-all duration-200
                ${isAnalyzing || !backendConnected
                  ? 'bg-gray-400 cursor-not-allowed text-white' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg transform hover:-translate-y-0.5'
                }
              `}
            >
              {isAnalyzing ? (
                <>
                  <svg 
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" 
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24"
                  >
                    <circle 
                      className="opacity-25" 
                      cx="12" 
                      cy="12" 
                      r="10" 
                      stroke="currentColor" 
                      strokeWidth="4"
                    ></circle>
                    <path 
                      className="opacity-75" 
                      fill="currentColor" 
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Analyzing Report...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  Analyze Report
                </>
              )}
            </button>
            
            <p className="text-gray-500 text-sm mt-3">
              {backendConnected 
                ? 'Connected to AI analysis engine' 
                : 'Waiting for backend connection...'}
            </p>
          </div>
        )}
      </div>

      {/* Information Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start">
          <svg className="w-6 h-6 text-blue-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Important Notice</h3>
            <p className="text-blue-800 mb-3">
              This tool is designed to help you understand your medical reports better. 
              The analysis provided is for educational purposes only and should not replace professional medical advice.
            </p>
            <ul className="text-blue-700 text-sm space-y-1">
              <li>• Always consult with your healthcare provider about your results</li>
              <li>• This tool supports PDF format medical reports only</li>
              <li>• Your uploaded files are processed securely and not stored permanently</li>
              <li>• Results may vary based on report format and quality</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home