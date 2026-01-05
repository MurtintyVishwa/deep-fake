# Backend API Server for Multimodal Deepfake Detection

This Flask API server integrates the trained deepfake detection models (video and audio) with the frontend interface.

## Setup

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

**Note:** Make sure you have FFmpeg installed on your system for audio extraction from videos.

- **Windows:** Download from https://ffmpeg.org/download.html and add to PATH
- **Linux:** `sudo apt-get install ffmpeg`
- **macOS:** `brew install ffmpeg`

### 2. Verify Model Files

Ensure the following model files exist at the specified path:
- `C:\Users\adyra\OneDrive\Desktop\multimodal\multimodal-deepfake\multimodal-deepfake\video_model.pth`
- `C:\Users\adyra\OneDrive\Desktop\multimodal\multimodal-deepfake\multimodal-deepfake\audio_model.pth`

### 3. Update Model Path (if needed)

If your model files are in a different location, update the `BACKEND_MODEL_PATH` variable in:
- `backend/app.py` (line 12)
- `backend/inference_api.py` (line 15)

## Running the Server

```bash
cd backend
python app.py
```

The server will start on `http://localhost:8000`

## API Endpoints

### `GET /api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "message": "Multimodal Deepfake Detection API is running"
}
```

### `POST /api/analyze`
Analyze video file for deepfake detection (multimodal: video + audio).

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: FormData with `video` field containing the video file

**Response:**
```json
{
  "mode": "video",
  "isDeepfake": true,
  "confidence": 85.5,
  "videoAnalysis": {
    "result": "Suspicious",
    "facialFrames": 10,
    "score": 78.2
  },
  "audioAnalysis": {
    "result": "Authentic",
    "embeddings": "Mel-spectrogram",
    "quality": "Normal",
    "score": 35.1
  },
  "processingTime": 12.5,
  "label": "FAKE",
  "reasons": ["Video shows clear manipulation artifacts"]
}
```

### `POST /api/analyze-audio`
Analyze audio file for deepfake detection.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: FormData with `audio` field containing the audio file

**Response:**
```json
{
  "mode": "audio",
  "isDeepfake": false,
  "confidence": 32.5,
  "audioAnalysis": {
    "result": "Authentic",
    "score": 32.5
  },
  "melSpectrogram": {
    "result": "Normal Patterns",
    "features": 64
  },
  "cnnAnalysis": {
    "result": "Natural Audio"
  },
  "processingTime": 2.3,
  "label": "REAL"
}
```

## Configuration

### File Size Limits
- Maximum file size: 100MB (configurable in `app.py`)

### Supported Formats
- **Video:** MP4, AVI, MOV, MKV, WEBM, FLV, WMV
- **Audio:** WAV, MP3, FLAC, OGG, M4A, AAC

### Device
- Automatically uses GPU (CUDA) if available, otherwise CPU
- Check console output on startup to see which device is being used

## Troubleshooting

### Model Loading Errors
- Verify model files exist at the specified path
- Check that PyTorch is installed correctly: `python -c "import torch; print(torch.__version__)"`

### FFmpeg Errors
- Ensure FFmpeg is installed and accessible from command line
- Test: `ffmpeg -version`

### CUDA/GPU Issues
- If GPU is not available, the models will run on CPU (slower)
- To force CPU: Modify `DEVICE = "cpu"` in `inference_api.py`

### Port Already in Use
- Change port in `app.py`: `app.run(host='0.0.0.0', port=8000)`
- Update frontend API URL in `script.js` accordingly

## Development

### Logging
The server logs errors and warnings to console. For production, consider adding proper logging configuration.

### Performance
- Models are loaded once at startup and reused for all requests
- Consider using a production WSGI server (e.g., Gunicorn) for deployment

## License

Part of the Multimodal Computational Intelligence System for Deepfake Detection project.

