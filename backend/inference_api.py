"""
API-friendly inference functions for multimodal deepfake detection
Adapted from the original inference.py to work with Flask API
"""
import os
import sys
import time
import torch
import torch.nn.functional as F
import soundfile as sf
import torchaudio
import subprocess
import tempfile
import shutil

# Add the backend model directory to Python path
BACKEND_MODEL_PATH = r"C:\Users\adyra\OneDrive\Desktop\multimodal\multimodal-deepfake\multimodal-deepfake"
sys.path.insert(0, os.path.join(BACKEND_MODEL_PATH, 'src'))

from video.video_dataset import VideoDataset
from models.video_model import VideoResNet
from models.audio_model import AudioCNN

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
MODEL_DIR = BACKEND_MODEL_PATH

# Global variables for loaded models
video_model = None
audio_model = None
mel_transform = None


def load_models():
    """Load models into memory (called once at startup)"""
    global video_model, audio_model, mel_transform
    
    if video_model is None:
        print(f"Loading video model from {os.path.join(MODEL_DIR, 'video_model.pth')}")
        video_model = VideoResNet().to(DEVICE)
        video_model.load_state_dict(
            torch.load(os.path.join(MODEL_DIR, 'video_model.pth'), map_location=DEVICE)
        )
        video_model.eval()
        print("Video model loaded successfully")
    
    if audio_model is None:
        print(f"Loading audio model from {os.path.join(MODEL_DIR, 'audio_model.pth')}")
        audio_model = AudioCNN().to(DEVICE)
        audio_model.load_state_dict(
            torch.load(os.path.join(MODEL_DIR, 'audio_model.pth'), map_location=DEVICE)
        )
        audio_model.eval()
        print("Audio model loaded successfully")
    
    if mel_transform is None:
        mel_transform = torchaudio.transforms.MelSpectrogram(
            sample_rate=16000,
            n_mels=64
        )
        print("Mel-spectrogram transform initialized")


def check_ffmpeg():
    """Check if FFmpeg is available in the system PATH"""
    try:
        result = subprocess.run(
            ["ffmpeg", "-version"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=5
        )
        return result.returncode == 0
    except (FileNotFoundError, subprocess.TimeoutExpired):
        return False


def is_audio_file(path):
    """Check if file is an audio file"""
    return path.lower().endswith((".wav", ".mp3", ".flac", ".ogg", ".m4a", ".aac"))


def predict_video(video_path):
    """
    Predict deepfake probability from video file
    
    Args:
        video_path: Path to video file
        
    Returns:
        float: Probability of being fake (0-1), or None if error
    """
    global video_model
    
    if video_model is None:
        load_models()
    
    try:
        # Create a temporary directory with just this video file
        temp_dir = tempfile.mkdtemp()
        temp_video_path = os.path.join(temp_dir, os.path.basename(video_path))
        shutil.copy2(video_path, temp_video_path)
        
        try:
            dataset = VideoDataset(
                video_dir=temp_dir,
                label=0
            )
            
            if len(dataset) == 0:
                return None
            
            frames, _ = dataset[0]
            frames = frames.unsqueeze(0).to(DEVICE)
            
            with torch.no_grad():
                logits = video_model(frames)
                prob = F.softmax(logits, dim=1)[0, 1].item()
            
            return prob
        finally:
            # Clean up temporary directory
            shutil.rmtree(temp_dir, ignore_errors=True)
            
    except Exception as e:
        print(f"Video prediction error: {str(e)}")
        import traceback
        traceback.print_exc()
        return None


def predict_audio(input_path):
    """
    Predict deepfake probability from audio file or extract audio from video
    
    Args:
        input_path: Path to audio or video file
        
    Returns:
        float: Probability of being fake (0-1), or None if error
    """
    global audio_model, mel_transform
    
    if audio_model is None:
        load_models()
    
    try:
        # If input is already audio, use directly
        if is_audio_file(input_path):
            audio_path = input_path
            temp_audio = False
        else:
            # Extract audio from video using ffmpeg
            # Check if FFmpeg is available
            if not check_ffmpeg():
                raise Exception(
                    "FFmpeg is not installed or not in PATH. "
                    "Please install FFmpeg from https://ffmpeg.org/download.html "
                    "and add it to your system PATH. "
                    "On Windows, you can also use: choco install ffmpeg"
                )
            
            temp_audio = True
            temp_file = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
            audio_path = temp_file.name
            temp_file.close()
            
            cmd = [
                "ffmpeg", "-y",
                "-i", input_path,
                "-ac", "1",  # Mono
                "-ar", "16000",  # 16kHz sample rate
                "-loglevel", "error",  # Suppress ffmpeg output
                audio_path
            ]
            
            try:
                result = subprocess.run(
                    cmd,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.PIPE,
                    timeout=60
                )
                
                if result.returncode != 0:
                    error_msg = result.stderr.decode('utf-8', errors='ignore')
                    raise Exception(f"FFmpeg extraction failed: {error_msg}")
            except FileNotFoundError:
                raise Exception(
                    "FFmpeg executable not found. "
                    "Please install FFmpeg and ensure it's in your system PATH. "
                    "Download from: https://ffmpeg.org/download.html"
                )
        
        try:
            # Load audio file
            waveform, sr = sf.read(audio_path)
            waveform = torch.tensor(waveform, dtype=torch.float32)
            
            # Convert to mono if stereo
            if waveform.ndim > 1:
                waveform = waveform.mean(dim=1)
            
            waveform = waveform.unsqueeze(0)
            
            # Convert to mel-spectrogram
            mel = mel_transform(waveform)
            mel = torch.log(mel + 1e-6)
            
            # Pad or truncate to fixed length (400 frames)
            if mel.shape[2] > 400:
                mel = mel[:, :, :400]
            else:
                mel = F.pad(mel, (0, 400 - mel.shape[2]))
            
            mel = mel.unsqueeze(0).to(DEVICE)
            
            # Predict
            with torch.no_grad():
                logits = audio_model(mel)
                prob = F.softmax(logits, dim=1)[0, 1].item()
            
            return prob
            
        finally:
            # Clean up temporary audio file if created
            if temp_audio and os.path.exists(audio_path):
                os.remove(audio_path)
                
    except Exception as e:
        print(f"Audio prediction error: {str(e)}")
        import traceback
        traceback.print_exc()
        return None


def predict_multimodal(input_path):
    """
    Predict deepfake probability using both video and audio from video file
    
    Args:
        input_path: Path to video file
        
    Returns:
        dict: Complete prediction results with scores, states, label, and reasons
    """
    start_time = time.time()
    
    # Predict video and audio
    video_score = predict_video(input_path)
    audio_score = predict_audio(input_path)
    
    processing_time = time.time() - start_time
    
    # Determine video state
    if video_score is None:
        video_state = "unavailable"
    elif video_score >= 0.7:
        video_state = "manipulated"
    elif video_score >= 0.4:
        video_state = "suspicious"
    else:
        video_state = "authentic"
    
    # Determine audio state
    if audio_score is None:
        audio_state = "unavailable"
    elif audio_score >= 0.5:
        audio_state = "manipulated"
    else:
        audio_state = "authentic"
    
    # Final label using decision-level fusion
    if video_state == "manipulated" or audio_state == "manipulated":
        label = "FAKE"
    elif video_state == "suspicious":
        label = "MOST LIKELY FAKE"
    else:
        label = "REAL"
    
    # Calculate final confidence score (weighted fusion)
    if video_score is not None and audio_score is not None:
        final_score = 0.6 * video_score + 0.4 * audio_score
    elif video_score is not None:
        final_score = video_score
    elif audio_score is not None:
        final_score = audio_score
    else:
        final_score = 0.0
    
    # Generate reasons
    reasons = []
    if video_state == "manipulated":
        reasons.append("Video shows clear manipulation artifacts")
    elif video_state == "suspicious":
        reasons.append("Video exhibits suspicious patterns")
    
    if audio_state == "manipulated":
        reasons.append("Audio contains synthetic voice characteristics")
    
    if not reasons:
        reasons.append("Both audio and video appear authentic")
    
    return {
        'video_score': video_score,
        'audio_score': audio_score,
        'video_state': video_state,
        'audio_state': audio_state,
        'final_score': final_score,
        'label': label,
        'reasons': reasons,
        'processing_time': round(processing_time, 2),
        'facial_frames': 10  # Default number of frames analyzed
    }


# Load models when module is imported
print("Initializing inference API...")
load_models()

# Check FFmpeg availability
ffmpeg_available = check_ffmpeg()
if ffmpeg_available:
    print("FFmpeg is available ✓")
else:
    print("⚠ WARNING: FFmpeg not found in PATH!")
    print("  Video analysis will work, but audio extraction from videos requires FFmpeg.")
    print("  Install FFmpeg from: https://ffmpeg.org/download.html")
    print("  Or use: choco install ffmpeg (if you have Chocolatey)")

print("Inference API ready!")

