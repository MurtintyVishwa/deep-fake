# Quick Start Guide - Backend Integration

## ✅ Integration Complete!

Your backend models have been successfully integrated into the project. Here's how to get started:

## Step 1: Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

**Important:** Make sure you have FFmpeg installed:
- **Windows:** Download from https://ffmpeg.org/download.html and add to PATH
- **Linux:** `sudo apt-get install ffmpeg`
- **macOS:** `brew install ffmpeg`

## Step 2: Verify Model Files

Ensure these files exist:
- `C:\Users\adyra\OneDrive\Desktop\multimodal\multimodal-deepfake\multimodal-deepfake\video_model.pth`
- `C:\Users\adyra\OneDrive\Desktop\multimodal\multimodal-deepfake\multimodal-deepfake\audio_model.pth`

## Step 3: Start Backend Server

```bash
cd backend
python app.py
```

Or use the batch file:
```bash
backend\start_server.bat
```

You should see:
```
============================================================
Multimodal Deepfake Detection API Server
============================================================
Loading video model...
Loading audio model...
Starting server on http://localhost:8000
```

## Step 4: Start Frontend

Open a **new terminal** and run:

```bash
# Navigate to project root
cd C:\Users\adyra\OneDrive\Desktop\project-files\deepfake

# Start a simple HTTP server
python -m http.server 8080
```

## Step 5: Open in Browser

Navigate to: `http://localhost:8080`

## Testing

1. **Test Video Detection:**
   - Select "Video Deepfake Detection" mode
   - Upload a video file (MP4 preferred)
   - Click "Analyze for Deepfakes"
   - Wait for results (may take 10-30 seconds depending on video length)

2. **Test Audio Detection:**
   - Select "Audio Deepfake Detection" mode
   - Upload an audio file (WAV, MP3, etc.)
   - Click "Detect Deepfake Audio"
   - Wait for results (usually faster, 2-5 seconds)

## Troubleshooting

### "Model file not found"
- Check that model files exist at the specified path
- Update `BACKEND_MODEL_PATH` in `backend/app.py` and `backend/inference_api.py` if needed

### "FFmpeg not found"
- Install FFmpeg and ensure it's in your system PATH
- Test with: `ffmpeg -version`

### "Port 8000 already in use"
- Change port in `backend/app.py`: `app.run(port=8001)`
- Update frontend API URL in `script.js`: `baseURL: 'http://localhost:8001'`

### "CUDA out of memory" or slow processing
- The models will automatically use CPU if GPU is not available
- CPU processing is slower but will work

### Frontend shows "Analysis failed"
- Check backend console for error messages
- Ensure backend is running on port 8000
- Check browser console (F12) for API errors

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/analyze` - Video analysis (multimodal)
- `POST /api/analyze-audio` - Audio-only analysis

## File Size Limits

- Maximum: 100MB per file
- Supported video: MP4, AVI, MOV, MKV, WEBM, FLV, WMV
- Supported audio: WAV, MP3, FLAC, OGG, M4A, AAC

## Notes

- **Video format:** MP4 is preferred. Other formats will be processed but may require FFmpeg conversion.
- **Processing time:** 
  - Video: 10-30 seconds (depends on length and hardware)
  - Audio: 2-5 seconds
- **Models:** Loaded once at startup, reused for all requests

## Next Steps

- Test with various video/audio files
- Monitor backend logs for any errors
- Adjust confidence thresholds if needed (in `backend/inference_api.py`)

For detailed backend documentation, see `backend/README.md`

