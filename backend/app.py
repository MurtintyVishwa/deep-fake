"""
Flask API Server for Multimodal Deepfake Detection
"""
import os
import sys
import traceback
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import tempfile
import shutil

# Add the backend model directory to Python path
BACKEND_MODEL_PATH = r"C:\Users\adyra\OneDrive\Desktop\multimodal\multimodal-deepfake\multimodal-deepfake"
sys.path.insert(0, os.path.join(BACKEND_MODEL_PATH, 'src'))

from inference_api import predict_video, predict_audio, predict_multimodal

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

# Configuration
UPLOAD_FOLDER = tempfile.mkdtemp()
ALLOWED_VIDEO_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'webm', 'flv', 'wmv'}
ALLOWED_AUDIO_EXTENSIONS = {'wav', 'mp3', 'flac', 'ogg', 'm4a', 'aac'}
MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE


def allowed_file(filename, file_type='video'):
    """Check if file extension is allowed"""
    if file_type == 'video':
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_VIDEO_EXTENSIONS
    else:
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_AUDIO_EXTENSIONS


@app.route('/', methods=['GET'])
def root():
    """Root endpoint - API information"""
    return jsonify({
        'name': 'Multimodal Deepfake Detection API',
        'version': '1.0.0',
        'status': 'running',
        'endpoints': {
            'health': '/api/health',
            'analyze_video': '/api/analyze (POST)',
            'analyze_audio': '/api/analyze-audio (POST)'
        },
        'message': 'API is running. Use the frontend interface or send POST requests to the API endpoints.'
    }), 200


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Multimodal Deepfake Detection API is running'
    }), 200


@app.route('/api/analyze', methods=['POST'])
def analyze_video():
    """Analyze video file for deepfake detection"""
    try:
        # Check if file is present
        if 'video' not in request.files:
            return jsonify({'error': 'No video file provided'}), 400
        
        file = request.files['video']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Validate file type
        if not allowed_file(file.filename, 'video'):
            return jsonify({
                'error': f'Invalid file type. Allowed formats: {", ".join(ALLOWED_VIDEO_EXTENSIONS)}'
            }), 400
        
        # Save uploaded file temporarily
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        try:
            # Run multimodal prediction (video + audio from video)
            result = predict_multimodal(filepath)
            
            # Format response to match frontend expectations
            response = {
                'mode': 'video',
                'isDeepfake': result['label'] in ['FAKE', 'MOST LIKELY FAKE'],
                'confidence': round(result['final_score'] * 100, 2),
                'videoAnalysis': {
                    'result': 'Suspicious' if result['video_state'] in ['manipulated', 'suspicious'] else 'Authentic',
                    'facialFrames': result.get('facial_frames', 10),
                    'score': round(result['video_score'] * 100, 2) if result['video_score'] else None
                },
                'audioAnalysis': {
                    'result': 'Suspicious' if result['audio_state'] == 'manipulated' else 'Authentic',
                    'embeddings': 'Mel-spectrogram',
                    'quality': 'Anomalous' if result['audio_state'] == 'manipulated' else 'Normal',
                    'score': round(result['audio_score'] * 100, 2) if result['audio_score'] else None
                },
                'processingTime': result.get('processing_time', 0),
                'label': result['label'],
                'reasons': result['reasons']
            }
            
            return jsonify(response), 200
            
        except Exception as e:
            app.logger.error(f'Prediction error: {str(e)}')
            app.logger.error(traceback.format_exc())
            return jsonify({
                'error': 'Analysis failed',
                'message': str(e)
            }), 500
        
        finally:
            # Clean up uploaded file
            if os.path.exists(filepath):
                os.remove(filepath)
    
    except Exception as e:
        app.logger.error(f'Request error: {str(e)}')
        app.logger.error(traceback.format_exc())
        return jsonify({
            'error': 'Request processing failed',
            'message': str(e)
        }), 500


@app.route('/api/analyze-audio', methods=['POST'])
def analyze_audio():
    """Analyze audio file for deepfake detection"""
    try:
        # Check if file is present
        if 'audio' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400
        
        file = request.files['audio']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Validate file type
        if not allowed_file(file.filename, 'audio'):
            return jsonify({
                'error': f'Invalid file type. Allowed formats: {", ".join(ALLOWED_AUDIO_EXTENSIONS)}'
            }), 400
        
        # Save uploaded file temporarily
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        try:
            # Run audio-only prediction
            audio_score = predict_audio(filepath)
            
            if audio_score is None:
                return jsonify({
                    'error': 'Audio analysis failed',
                    'message': 'Could not process audio file'
                }), 500
            
            # Determine audio state
            if audio_score >= 0.5:
                audio_state = 'manipulated'
                is_deepfake = True
            else:
                audio_state = 'authentic'
                is_deepfake = False
            
            # Format response to match frontend expectations
            response = {
                'mode': 'audio',
                'isDeepfake': is_deepfake,
                'confidence': round(audio_score * 100, 2),
                'audioAnalysis': {
                    'result': 'Suspicious' if audio_state == 'manipulated' else 'Authentic',
                    'score': round(audio_score * 100, 2)
                },
                'melSpectrogram': {
                    'result': 'Anomalous Patterns Detected' if audio_state == 'manipulated' else 'Normal Patterns',
                    'features': 64  # n_mels from model
                },
                'cnnAnalysis': {
                    'result': 'Synthetic Audio Detected' if audio_state == 'manipulated' else 'Natural Audio'
                },
                'processingTime': 0,  # Will be updated by inference function
                'label': 'FAKE' if is_deepfake else 'REAL'
            }
            
            return jsonify(response), 200
            
        except Exception as e:
            app.logger.error(f'Prediction error: {str(e)}')
            app.logger.error(traceback.format_exc())
            return jsonify({
                'error': 'Analysis failed',
                'message': str(e)
            }), 500
        
        finally:
            # Clean up uploaded file
            if os.path.exists(filepath):
                os.remove(filepath)
    
    except Exception as e:
        app.logger.error(f'Request error: {str(e)}')
        app.logger.error(traceback.format_exc())
        return jsonify({
            'error': 'Request processing failed',
            'message': str(e)
        }), 500


@app.errorhandler(413)
def request_entity_too_large(error):
    """Handle file size limit exceeded"""
    return jsonify({
        'error': 'File too large',
        'message': f'Maximum file size is {MAX_FILE_SIZE / (1024 * 1024):.0f}MB'
    }), 413


if __name__ == '__main__':
    print("=" * 60)
    print("Multimodal Deepfake Detection API Server")
    print("=" * 60)
    print(f"Backend Model Path: {BACKEND_MODEL_PATH}")
    print(f"Upload Folder: {UPLOAD_FOLDER}")
    print(f"Max File Size: {MAX_FILE_SIZE / (1024 * 1024):.0f}MB")
    print("=" * 60)
    print("Starting server on http://localhost:8000")
    print("Press Ctrl+C to stop")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=8000, debug=True)

