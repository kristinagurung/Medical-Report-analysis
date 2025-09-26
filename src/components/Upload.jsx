import React, { useRef, useState } from 'react'

/**
 * Upload component for handling PDF and image file uploads
 * Supports both drag-and-drop and click-to-upload functionality
 */
const Upload = ({ onFileSelect, uploadedFile }) => {
  const fileInputRef = useRef(null)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')

  /**
   * Validates if the uploaded file is a PDF or image
   */
  const validateFile = (file) => {
    const validTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/webp'
    ]
    const maxSize = 10 * 1024 * 1024 // 10MB

    if (!validTypes.includes(file.type)) {
      setError('Please upload a PDF or image file (JPEG, PNG, GIF, WebP).')
      return false
    }

    if (file.size > maxSize) {
      setError('File size must be less than 10MB.')
      return false
    }

    setError('')
    return true
  }

  /**
   * Handles file selection from input or drop
   */
  const handleFileSelect = (file) => {
    if (validateFile(file)) {
      onFileSelect(file)
    }
  }

  /**
   * Handles drag events
   */
  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  /**
   * Handles file drop
   */
  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  /**
   * Handles file input change
   */
  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0])
    }
  }

  /**
   * Triggers file input click
   */
  const onButtonClick = () => {
    fileInputRef.current?.click()
  }

  /**
   * Removes the selected file
   */
  const removeFile = () => {
    onFileSelect(null)
    setError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Upload Area */}
      <div
        className={`
          upload-area relative border-2 border-dashed rounded-lg p-8 text-center
          ${dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : uploadedFile 
              ? 'border-green-400 bg-green-50' 
              : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100'
          }
          ${!uploadedFile ? 'cursor-pointer' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={!uploadedFile ? onButtonClick : undefined}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
          onChange={handleInputChange}
          className="hidden"
        />

        {!uploadedFile ? (
          <>
            {/* Upload Icon */}
            <div className="mx-auto w-16 h-16 mb-4">
              <svg 
                className={`w-full h-full ${dragActive ? 'text-blue-500' : 'text-gray-400'}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" 
                />
              </svg>
            </div>

            {/* Upload Text */}
            <h3 className={`text-lg font-medium mb-2 ${dragActive ? 'text-blue-700' : 'text-gray-700'}`}>
              {dragActive ? 'Drop your file here' : 'Upload Medical Report'}
            </h3>
            <p className="text-gray-500 mb-4">
              Drag and drop your PDF or image file here, or click to browse
            </p>

            {/* Upload Button */}
            <button
              type="button"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Choose File
            </button>

            <p className="text-xs text-gray-400 mt-3">
              Supported: PDF, JPEG, PNG, GIF, WebP files up to 10MB
            </p>
          </>
        ) : (
          /* File Selected State */
          <div className="text-center">
            {/* Success Icon */}
            <div className="mx-auto w-16 h-16 mb-4">
              <svg className="w-full h-full text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>

            {/* File Info */}
            <h3 className="text-lg font-medium text-green-700 mb-2">File Ready</h3>
            <p className="text-gray-600 mb-4">{uploadedFile.name}</p>
            <p className="text-sm text-gray-500 mb-6">
              Size: {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>

            {/* Remove Button */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                removeFile()
              }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Remove File
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default Upload