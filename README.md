# 🏥 AI Health Report Analyzer

A modern, enhanced React.js application for analyzing medical reports with AI-powered insights, OCR processing, and comprehensive accuracy assessment.

## ⚠️ **Important Medical Disclaimer**

**This application CANNOT guarantee 100% accuracy and is for educational purposes only.**

- ❌ **NOT a substitute** for professional medical advice, diagnosis, or treatment
- ❌ **NOT suitable** for making medical decisions
- ✅ **ALWAYS consult** qualified healthcare professionals for medical matters
- ✅ **Manual verification required** for all extracted values

## 🚀 Features

### Core Functionality
- **📄 Multi-Format Support**: PDF and image file processing (JPEG, PNG, GIF, WebP)
- **🔍 OCR Processing**: Real text extraction from medical images using Tesseract.js
- **📊 Pattern Recognition**: Advanced regex patterns for medical value extraction
- **📈 Results Visualization**: Color-coded test results with detailed explanations
- **📱 Responsive Design**: Works seamlessly on desktop and mobile devices

### 🎯 Enhanced Accuracy Features

#### Confidence Scoring System
- **Individual Test Confidence**: Each extracted value receives a confidence score (0-100%)
- **Overall Analysis Confidence**: Combined assessment of entire document analysis
- **Accuracy Levels**: HIGH, MEDIUM, LOW, VERY_LOW classifications
- **Extraction Method Tracking**: Shows how each value was obtained (OCR, pattern matching, etc.)

#### Quality Assessment
- **OCR Quality Metrics**: Automatic evaluation of image text extraction quality
- **Medical Relevance Scoring**: Assessment of document's medical content relevance
- **Processing Warnings**: Real-time notifications about potential accuracy issues
- **Validation Checks**: Comprehensive validation of extracted health metrics

#### Error Handling & Edge Cases
- **File Validation**: Thorough checking of uploaded files before processing
- **Edge Case Detection**: Identification of potential issues with text extraction
- **Graceful Degradation**: System continues working even with partial failures
- **Detailed Error Messages**: Clear explanations when processing encounters issues

### 📋 Supported Medical Tests

- **Lipid Panel**: Total Cholesterol, HDL, LDL
- **Metabolic Panel**: Blood Glucose, Fasting Glucose
- **Diabetes Screening**: Hemoglobin A1C
- **Vitamin Panel**: Vitamin D, Vitamin B12
- **Thyroid Panel**: TSH (Thyroid Stimulating Hormone)
- **Vital Signs**: Blood Pressure
- **Complete Blood Count**: Hemoglobin, White Blood Cell Count
- **And more**: Extensible pattern recognition system

## 🏗️ Project Structure

```
├── src/
│   ├── App.jsx                 # Main app with routing and state management
│   ├── components/
│   │   ├── Home.jsx           # Enhanced upload interface
│   │   ├── Upload.jsx         # File upload component
│   │   └── Results.jsx        # Results table with accuracy indicators
│   └── data/
│       └── sampleResults.json # Mock medical data for testing
├── backend/
│   ├── server.js              # Enhanced Express server with error handling
│   ├── utils/
│   │   ├── healthAnalyzer.js  # Advanced health data analysis with confidence scoring
│   │   ├── ocrProcessor.js    # OCR processing with Tesseract.js
│   │   ├── validators.js      # File and data validation utilities
│   │   └── errorHandler.js    # Comprehensive error handling system
│   └── data/
│       └── sampleResults.json # Sample medical data
└── README.md                  # This file
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ai-health-report-analyzer.git
   cd ai-health-report-analyzer
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

4. **Start the backend server**
   ```bash
   cd backend
   npm start
   ```
   Backend will run on `http://localhost:3001`

5. **Start the frontend development server**
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

6. **Open your browser**
   Navigate to `http://localhost:5173`

## 🔧 Configuration

### Backend Configuration
The backend server can be configured through environment variables:

```bash
# Server port (default: 3001)
PORT=3001

# Environment (development/production)
NODE_ENV=development
```

### Frontend Configuration
Frontend connects to backend API at `http://localhost:3001` by default. Update the API endpoints in `src/App.jsx` if needed.

## 📊 API Endpoints

### Health Check
```http
GET /api/health
```
Returns server status and availability.

### Analyze Medical Document
```http
POST /api/analyze
Content-Type: multipart/form-data

Body: 
- file: Medical document (PDF or image)
```

Returns enhanced analysis results with:
- Extracted test results with confidence scores
- Overall accuracy assessment
- Processing warnings and recommendations
- OCR quality metrics (for images)

### Sample Analysis
```http
GET /api/sample-analysis
```
Returns sample medical analysis data for testing.

## 🎨 Technologies Used

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router DOM** - Client-side routing

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Tesseract.js** - OCR text extraction from images
- **pdf-parse** - PDF text extraction
- **Multer** - File upload handling
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

## ⚡ Performance & Accuracy

### Accuracy Factors
- **Document Quality**: Higher resolution images (300+ DPI) provide better results
- **Text Clarity**: Clear, readable text improves extraction accuracy
- **Standard Formats**: Standard lab report formats are better recognized
- **File Type**: PDFs generally provide higher accuracy than images

### Performance Optimization
- **File Size Limits**: 10MB maximum file size
- **Rate Limiting**: 50 requests per IP per 15 minutes
- **Memory Management**: Automatic cleanup of uploaded files
- **Error Recovery**: Graceful handling of processing failures

## 🔒 Security Features

- **File Validation**: Strict validation of uploaded file types and sizes
- **Sanitization**: Filename sanitization to prevent security issues
- **Rate Limiting**: Protection against abuse and DoS attacks
- **CORS Configuration**: Controlled cross-origin access
- **Helmet Security**: Security headers and protection

## ⚠️ Limitations & Disclaimers

### Technical Limitations
- **OCR Accuracy**: Dependent on image quality and text clarity
- **Pattern Recognition**: Limited to predefined medical test patterns
- **Language Support**: Optimized for English medical documents
- **Format Dependency**: Best results with standard lab report formats

### Medical Limitations
- **Not a Medical Device**: This is educational software, not medical equipment
- **No Clinical Validation**: Results have not been clinically validated
- **Context Ignorance**: Cannot consider individual medical history or conditions
- **Reference Range Variations**: Uses general reference ranges, not lab-specific

### Usage Guidelines
- ✅ Use for educational purposes and preliminary information gathering
- ✅ Always verify results against original medical documents
- ✅ Consult healthcare professionals for medical interpretation
- ❌ Do not use for medical diagnosis or treatment decisions
- ❌ Do not rely solely on automated analysis results

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

### Development Guidelines
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, questions, or suggestions:
- Open an issue on GitHub
- Contact the development team
- Check the documentation and FAQs

## 🙏 Acknowledgments

- **Tesseract.js** team for OCR capabilities
- **React** team for the excellent framework
- **Tailwind CSS** for the utility-first CSS framework
- **Medical professionals** who provided guidance on reference ranges

---

**⚠️ IMPORTANT REMINDER: This application is for educational purposes only and cannot guarantee 100% accuracy. Always consult qualified healthcare professionals for medical advice, diagnosis, and treatment decisions.**