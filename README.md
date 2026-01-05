# Multimodal Computational Intelligence System for Deepfake Detection

A front-end interface for a Multimodal Computational Intelligence System designed to detect deepfakes in video content by independently analyzing visual and audio information using ResNet-based architecture for video frames and lightweight CNN for audio Mel-spectrograms, integrated through decision-level fusion.

## Project Overview

This system independently analyzes visual and audio information extracted from videos using computational intelligence techniques. Convolutional neural networks are employed for modality-specific learning, with a ResNet-based architecture used for video frame analysis and a lightweight CNN applied to audio representations derived from Mel-spectrograms. The independently trained audio and video classifiers are integrated through decision-level fusion to produce a final classification.

## Features

- **Modern, Professional UI**: Clean, responsive design with dark theme
- **Dual Detection Modes**: 
  - **Video Deepfake Detection**: Analyzes both video frames and audio from video files using ResNet and CNN
  - **Audio Deepfake Detection**: Analyzes standalone audio files using lightweight CNN on Mel-spectrograms
- **Flexible File Upload**: Drag-and-drop or file browser for video and audio uploads
- **Real-time Analysis**: Progress tracking and status updates during analysis
- **Decision-Level Fusion**: Combines video and audio analysis results for video mode
- **Detailed Results**: Analysis report with confidence scores and technical metrics
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Error Handling**: Robust error handling with user-friendly notifications

## Technology Stack

### Frontend
- **HTML5**: Semantic markup for accessibility
- **CSS3**: Modern styling with CSS variables and animations
- **JavaScript (ES6+)**: Vanilla JavaScript for all functionality

### Backend
- **Flask**: Python web framework for API server
- **PyTorch**: Deep learning framework for model inference
- **TorchVision**: Computer vision utilities
- **TorchAudio**: Audio processing utilities
- **OpenCV**: Video processing
- **FFmpeg**: Audio extraction from videos

## File Structure

```
deepfake/
├── index.html          # Main HTML structure
├── styles.css          # All styling and responsive design
├── script.js           # JavaScript functionality and API integration
├── README.md           # Project documentation
└── backend/            # Backend API server
    ├── app.py          # Flask API server
    ├── inference_api.py # Model inference functions
    ├── requirements.txt # Python dependencies
    ├── start_server.bat # Windows startup script
    └── README.md       # Backend documentation
```

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (optional, for development)

### Installation

1. Clone or download this repository
2. Open `index.html` in a web browser, or
3. Use a local web server for development:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using PHP
php -S localhost:8000
```

4. Navigate to `http://localhost:8000` in your browser

## Usage

### Video Deepfake Detection

1. **Select Mode**: Click "Video Deepfake Detection" mode (default)
2. **Upload Video**: Click "Browse Files" or drag and drop a video file
3. **Analyze**: Click "Analyze for Deepfakes" button
4. **View Results**: Review the analysis results including:
   - Detection status (Authentic/Deepfake)
   - Confidence score
   - Video analysis results (ResNet-based frame analysis)
   - Audio analysis results (CNN-based Mel-spectrogram analysis)
   - Technical details (facial frames analyzed, audio embeddings, processing time)

### Audio Deepfake Detection

1. **Select Mode**: Click "Audio Deepfake Detection" mode
2. **Upload Audio**: Click "Browse Files" or drag and drop an audio file (MP3, WAV, etc.)
3. **Analyze**: Click "Detect Deepfake Audio" button
4. **View Results**: Review the audio analysis results including:
   - Detection status (Authentic/Deepfake)
   - Confidence score
   - Mel-Spectrogram analysis results
   - CNN analysis results
   - Technical details (Mel-spectrogram features, CNN analysis, processing time)

## Backend Integration

The frontend is now integrated with a Flask backend API that uses the trained deepfake detection models.

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Verify model files exist** at:
   - `C:\Users\adyra\OneDrive\Desktop\multimodal\multimodal-deepfake\multimodal-deepfake\video_model.pth`
   - `C:\Users\adyra\OneDrive\Desktop\multimodal\multimodal-deepfake\multimodal-deepfake\audio_model.pth`

4. **Install FFmpeg** (required for audio extraction):
   - Windows: Download from https://ffmpeg.org/download.html
   - Linux: `sudo apt-get install ffmpeg`
   - macOS: `brew install ffmpeg`

5. **Start the backend server:**
   ```bash
   python app.py
   ```
   Or use the provided batch file:
   ```bash
   start_server.bat
   ```

   The server will start on `http://localhost:8000`

6. **Start the frontend** (in a separate terminal):
   ```bash
   # Using Python
   python -m http.server 8080
   ```
   
   Navigate to `http://localhost:8080` in your browser.

### API Configuration

The frontend is configured to connect to `http://localhost:8000` by default. If your backend runs on a different port, update `API_CONFIG.baseURL` in `script.js`.

3. **Expected API Response Formats:**
   
   **Video Detection Response:**
   ```json
   {
       "mode": "video",
       "isDeepfake": boolean,
       "confidence": number (0-100),
       "videoAnalysis": {
           "result": "Authentic" | "Suspicious",
           "facialFrames": number
       },
       "audioAnalysis": {
           "result": "Authentic" | "Suspicious",
           "embeddings": "Mel-spectrogram",
           "quality": "Normal" | "Anomalous"
       },
       "processingTime": number (seconds)
   }
   ```
   
   **Audio Detection Response:**
   ```json
   {
       "mode": "audio",
       "isDeepfake": boolean,
       "confidence": number (0-100),
       "audioAnalysis": {
           "result": "Authentic" | "Suspicious"
       },
       "melSpectrogram": {
           "result": "Normal Patterns" | "Anomalous Patterns Detected",
           "features": number
       },
       "cnnAnalysis": {
           "result": "Natural Audio" | "Synthetic Audio Detected"
       },
       "processingTime": number (seconds)
   }
   ```

## API Endpoints

### POST `/api/analyze`
Analyzes uploaded video for deepfake detection.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: FormData with 'video' field

**Response:**
- Status: 200 OK
- Body: JSON object with video analysis results (see format above)

### POST `/api/analyze-audio`
Analyzes uploaded audio file for deepfake detection.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: FormData with 'audio' field

**Response:**
- Status: 200 OK
- Body: JSON object with audio analysis results (see format above)

### GET `/api/health`
Health check endpoint (optional).

**Response:**
- Status: 200 OK if service is available

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## File Size Limits

- Maximum file size: 100MB
- Supported video formats: All video formats supported by the browser (MP4, AVI, MOV, etc.)
- Supported audio formats: All audio formats supported by the browser (MP3, WAV, OGG, M4A, etc.)

## Customization

### Colors and Theme

Edit CSS variables in `styles.css`:
```css
:root {
    --primary-color: #2563eb;
    --background: #0f172a;
    --surface: #1e293b;
    /* ... more variables */
}
```

### File Size Limit

Update in `script.js`:
```javascript
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
```

## Development

### Adding New Features

1. **New UI Components**: Add HTML in `index.html`, style in `styles.css`
2. **New Functionality**: Add JavaScript functions in `script.js`
3. **API Integration**: Use the `analyzeVideo()` function template

### Testing

- Test file upload with various video formats
- Test drag-and-drop functionality
- Test error handling with invalid files
- Test responsive design on different screen sizes

## Project Status

- ✅ Front-end structure complete
- ✅ UI/UX design implemented
- ✅ File upload and validation (video and audio files)
- ✅ Dual detection modes (Video Deepfake & Audio Deepfake)
- ✅ Multimodal detection results display
- ✅ Error handling
- ✅ Backend API server integrated
- ✅ Model inference functions implemented
- ✅ Real-time deepfake detection using trained models

## License

This project is part of a Final Year Project in Computational Intelligence & Cybersecurity.

## Contact & Support

For questions or issues related to the front-end, please refer to the project documentation or contact the development team.

---

**Note**: This front-end is ready for backend integration. Once your deepfake detection model is trained and the backend API is ready, simply update the API configuration and replace the simulation function with the actual API call.

