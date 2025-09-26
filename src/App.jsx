import React, { useState } from 'react'
import Home from './components/Home'
import Results from './components/Results'

/**
 * Main App component that handles state management
 * Manages the uploaded file and analysis results
 */
function App() {
  // State for storing uploaded file
  const [uploadedFile, setUploadedFile] = useState(null)
  // State for storing analysis results
  const [analysisResults, setAnalysisResults] = useState(null)
  // State for loading status during analysis
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  // State for current page
  const [currentPage, setCurrentPage] = useState('home') // 'home' or 'results'
  // State for backend connection status
  const [backendConnected, setBackendConnected] = useState(false)

  // Check backend connection on component mount
  React.useEffect(() => {
    checkBackendConnection()
    // Test Tailwind CSS loading
    console.log('Tailwind CSS should be loaded - check for blue background and white text')
  }, [])

  /**
   * Check if backend API is available
   */
  const checkBackendConnection = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/health')
      const data = await response.json()
      if (data.status === 'ok') {
        setBackendConnected(true)
      }
    } catch (error) {
      console.log('Backend not connected:', error.message)
      setBackendConnected(false)
    }
  }

  /**
   * Analyzes the uploaded report using the backend API
   * Sends file to backend for PDF parsing and health analysis
   */
  const analyzeReport = async () => {
    if (!uploadedFile) return
    
    setIsAnalyzing(true)
    
    try {
      // Create FormData to send file to backend
      const formData = new FormData()
      formData.append('file', uploadedFile)
      
      // Send file to backend API
      const response = await fetch('http://localhost:3001/api/analyze', {
        method: 'POST',
        body: formData
      })
      
      const data = await response.json()
      
      if (data.success) {
        setAnalysisResults({
          results: data.data.results,
          summary: data.data.summary,
          fileName: data.data.fileName,
          fileType: data.data.fileType,
          accuracyLevel: data.data.accuracyLevel,
          overallConfidence: data.data.overallConfidence,
          analysisDate: data.data.analysisDate
        })
        setCurrentPage('results')
      } else {
        throw new Error(data.error || 'Analysis failed')
      }
    } catch (error) {
      console.error('Analysis error:', error)
      alert(`Analysis failed: ${error.message}. Please try again.`)
    } finally {
      setIsAnalyzing(false)
    }
  }

  /**
   * Resets the application state to allow new file upload
   */
  const resetAnalysis = () => {
    setUploadedFile(null)
    setAnalysisResults(null)
    setIsAnalyzing(false)
    setCurrentPage('home')
  }

  /**
   * Navigate to results page
   */
  const goToResults = () => {
    setCurrentPage('results')
  }

  /**
   * Navigate to home page
   */
  const goToHome = () => {
    setCurrentPage('home')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-gray-900">AI Health Report Analyzer</h1>
              {/* Backend Status Indicator */}
              <div className={`ml-3 flex items-center px-2 py-1 rounded-full text-xs ${
                backendConnected 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                <div className={`w-2 h-2 rounded-full mr-1 ${
                  backendConnected ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                {backendConnected ? 'API Connected' : 'API Offline'}
              </div>
            </div>
            {(uploadedFile || analysisResults) && (
              <button
                onClick={resetAnalysis}
                className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
              >
                Start New Analysis
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentPage === 'home' ? (
          <Home 
            uploadedFile={uploadedFile}
            setUploadedFile={setUploadedFile}
            analyzeReport={analyzeReport}
            isAnalyzing={isAnalyzing}
            analysisResults={analysisResults}
            goToResults={goToResults}
            backendConnected={backendConnected}
          />
        ) : (
          <Results 
            results={analysisResults}
            fileName={uploadedFile?.name}
            onReset={resetAnalysis}
            goToHome={goToHome}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-gray-600">
            <p>&copy; 2024 AI Health Report Analyzer. Built with React & Tailwind CSS.</p>
            <p className="text-sm mt-1">For educational purposes only. Consult healthcare professionals for medical advice.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App