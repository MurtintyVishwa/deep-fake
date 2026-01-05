// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const removeFile = document.getElementById('removeFile');
const analyzeBtn = document.getElementById('analyzeBtn');
const analyzeBtnText = document.getElementById('analyzeBtnText');
const clearBtn = document.getElementById('clearBtn');
const resultsSection = document.getElementById('resultsSection');
const previewVideo = document.getElementById('previewVideo');
const previewAudio = document.getElementById('previewAudio');
const resultStatus = document.getElementById('resultStatus');
const statusIcon = document.getElementById('statusIcon');
const statusText = document.getElementById('statusText');
const statusDescription = document.getElementById('statusDescription');
const confidenceValue = document.getElementById('confidenceValue');
const meterFill = document.getElementById('meterFill');
const videoResult = document.getElementById('videoResult');
const audioResult = document.getElementById('audioResult');
const facialFrames = document.getElementById('facialFrames');
const audioEmbeddings = document.getElementById('audioEmbeddings');
const processingTime = document.getElementById('processingTime');

// Mode selector elements
const videoModeBtn = document.getElementById('videoModeBtn');
const audioModeBtn = document.getElementById('audioModeBtn');
const modeSubtitle = document.getElementById('modeSubtitle');
const uploadText = document.getElementById('uploadText');
const mediaPreviewTitle = document.getElementById('mediaPreviewTitle');

// Audio-specific result elements
const videoResults = document.getElementById('videoResults');
const audioOnlyResults = document.getElementById('audioOnlyResults');
const videoTechnicalDetails = document.getElementById('videoTechnicalDetails');
const audioTechnicalDetails = document.getElementById('audioTechnicalDetails');
const audioAnalysisResult = document.getElementById('audioAnalysisResult');
const melSpectrogramResult = document.getElementById('melSpectrogramResult');
const melSpectrogramFeatures = document.getElementById('melSpectrogramFeatures');
const cnnAnalysis = document.getElementById('cnnAnalysis');
const audioProcessingTime = document.getElementById('audioProcessingTime');

// State
let selectedFile = null;
let isAnalyzing = false;
let detectionMode = 'video'; // 'video' or 'audio'

// File size limit (100MB)
const MAX_FILE_SIZE = 100 * 1024 * 1024;

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Validate file based on detection mode
function validateFile(file) {
    if (detectionMode === 'video') {
        if (!file.type.startsWith('video/')) {
            alert('Please upload a valid video file for video deepfake detection.');
            return false;
        }
    } else if (detectionMode === 'audio') {
        if (!file.type.startsWith('audio/')) {
            alert('Please upload a valid audio file for audio deepfake detection.');
            return false;
        }
    }
    
    if (file.size > MAX_FILE_SIZE) {
        alert(`File size exceeds the maximum limit of ${formatFileSize(MAX_FILE_SIZE)}.`);
        return false;
    }
    
    return true;
}

// Handle file selection
function handleFileSelect(file) {
    if (!validateFile(file)) {
        return;
    }
    
    selectedFile = file;
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    
    // Show file info and hide upload area
    fileInfo.style.display = 'block';
    uploadArea.style.display = 'none';
    
    // Enable analyze button
    if (analyzeBtn) {
        analyzeBtn.disabled = false;
        console.log('Analyze button enabled');
    }
    
    if (clearBtn) {
        clearBtn.style.display = 'inline-flex';
    }
    
    // Create preview URL based on file type
    const fileURL = URL.createObjectURL(file);
    if (detectionMode === 'video' || file.type.startsWith('video/')) {
        previewVideo.src = fileURL;
        previewVideo.style.display = 'block';
        previewAudio.style.display = 'none';
    } else if (detectionMode === 'audio' || file.type.startsWith('audio/')) {
        previewAudio.src = fileURL;
        previewAudio.style.display = 'block';
        previewVideo.style.display = 'none';
    }
}

// Drag and drop handlers
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileSelect(files[0]);
    }
});

uploadArea.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

// Remove file
removeFile.addEventListener('click', () => {
    clearSelection();
});

clearBtn.addEventListener('click', () => {
    clearSelection();
});

function clearSelection() {
    selectedFile = null;
    fileInput.value = '';
    fileInfo.style.display = 'none';
    uploadArea.style.display = 'block';
    analyzeBtn.disabled = true;
    clearBtn.style.display = 'none';
    resultsSection.style.display = 'none';
    
    // Clear preview URLs
    if (previewVideo.src) {
        URL.revokeObjectURL(previewVideo.src);
        previewVideo.src = '';
        previewVideo.style.display = 'none';
    }
    if (previewAudio.src) {
        URL.revokeObjectURL(previewAudio.src);
        previewAudio.src = '';
        previewAudio.style.display = 'none';
    }
}

// Progress tracking
let progressInterval = null;

function startProgressAnimation() {
    let progress = 0;
    progressInterval = setInterval(() => {
        progress = Math.min(progress + Math.random() * 10, 95);
        updateProgressBar(progress);
    }, 500);
}

function stopProgressAnimation() {
    if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
    }
    updateProgressBar(100);
}

function updateProgressBar(percentage) {
    const progressBar = document.getElementById('progressBar');
    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
    }
}

// Analyze button handler
if (analyzeBtn) {
    analyzeBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        console.log('Analyze button clicked', { selectedFile, isAnalyzing, detectionMode });
        
        if (!selectedFile || isAnalyzing) {
            console.warn('Cannot analyze: no file selected or already analyzing');
            return;
        }
        
        isAnalyzing = true;
        analyzeBtn.disabled = true;
        
        // Hide button text and show loader
        const btnText = analyzeBtn.querySelector('.btn-text');
        const btnLoader = analyzeBtn.querySelector('.btn-loader');
        if (btnText) btnText.style.display = 'none';
        if (btnLoader) btnLoader.style.display = 'inline-flex';
        
        // Show results section
        if (resultsSection) {
            resultsSection.style.display = 'block';
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        
        // Reset results to analyzing state
        setAnalyzingState();
        startProgressAnimation();
        
        try {
            let results;
            if (detectionMode === 'audio') {
                // Use real API for audio analysis
                results = await analyzeAudio(selectedFile);
            } else {
                // Use real API for video analysis
                results = await analyzeVideo(selectedFile);
            }
            
            stopProgressAnimation();
            // Display results
            displayResults(results);
        } catch (error) {
            stopProgressAnimation();
            console.error('Analysis error:', error);
            showError(error.message || 'An error occurred during analysis. Please try again.');
            setErrorState();
        } finally {
            isAnalyzing = false;
            analyzeBtn.disabled = false;
            if (btnText) btnText.style.display = 'inline';
            if (btnLoader) btnLoader.style.display = 'none';
        }
    });
}

// Show error message
function showError(message) {
    // Create or update error notification
    let errorDiv = document.getElementById('errorNotification');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.id = 'errorNotification';
        errorDiv.className = 'error-notification';
        document.body.appendChild(errorDiv);
    }
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Set analyzing state
function setAnalyzingState() {
    statusIcon.className = 'status-icon analyzing';
    statusIcon.textContent = '⏳';
    statusText.textContent = 'Analyzing...';
    if (detectionMode === 'audio') {
        statusDescription.textContent = 'Processing audio features...';
    } else {
        statusDescription.textContent = 'Processing video and audio streams...';
    }
    confidenceValue.textContent = '0%';
    meterFill.style.width = '0%';
    
    if (detectionMode === 'audio') {
        if (audioAnalysisResult) audioAnalysisResult.textContent = 'Processing...';
        if (melSpectrogramResult) melSpectrogramResult.textContent = 'Processing...';
    } else {
        videoResult.textContent = 'Processing...';
        audioResult.textContent = 'Processing...';
    }
    
    // Show progress bar
    const progressContainer = document.getElementById('progressContainer');
    if (progressContainer) {
        progressContainer.style.display = 'block';
    }
}

// Set error state
function setErrorState() {
    statusIcon.className = 'status-icon deepfake';
    statusIcon.textContent = '⚠️';
    statusText.textContent = 'Analysis Failed';
    statusDescription.textContent = 'Unable to complete analysis. Please try again.';
}

// Simulate video analysis (Replace with actual API call)
// This function is for demonstration purposes only
// When backend is ready, replace calls to this function with analyzeVideo(selectedFile)
async function simulateAnalysis() {
    // Simulate processing time with realistic stages
    const stages = [
        { name: 'Extracting frames...', duration: 800 },
        { name: 'Processing video features...', duration: 1000 },
        { name: 'Analyzing audio...', duration: 800 },
        { name: 'Fusing modalities...', duration: 400 }
    ];
    
    for (const stage of stages) {
        await new Promise(resolve => setTimeout(resolve, stage.duration));
        if (statusDescription) {
            statusDescription.textContent = stage.name;
        }
    }
    
    // Generate mock results
    const isDeepfake = Math.random() > 0.5;
    const confidence = Math.floor(Math.random() * 30) + (isDeepfake ? 60 : 20);
    
    return {
        mode: 'video',
        isDeepfake: isDeepfake,
        confidence: confidence,
        videoAnalysis: {
            result: isDeepfake ? 'Suspicious' : 'Authentic',
            facialFrames: Math.floor(Math.random() * 200) + 100
        },
        audioAnalysis: {
            result: isDeepfake ? 'Suspicious' : 'Authentic',
            embeddings: 'Mel-spectrogram',
            quality: isDeepfake ? 'Anomalous' : 'Normal'
        },
        processingTime: (Math.random() * 2 + 3).toFixed(2)
    };
}

// Simulate audio-only analysis (Replace with actual API call)
// This function is for demonstration purposes only
// When backend is ready, replace calls to this function with analyzeAudio(selectedFile)
async function simulateAudioAnalysis() {
    // Simulate processing time with realistic stages
    const stages = [
        { name: 'Extracting audio features...', duration: 600 },
        { name: 'Analyzing Mel-Spectrogram...', duration: 800 },
        { name: 'Processing with CNN...', duration: 700 }
    ];
    
    for (const stage of stages) {
        await new Promise(resolve => setTimeout(resolve, stage.duration));
        if (statusDescription) {
            statusDescription.textContent = stage.name;
        }
    }
    
    // Generate mock results for audio detection
    const isDeepfake = Math.random() > 0.5;
    const confidence = Math.floor(Math.random() * 30) + (isDeepfake ? 60 : 20);
    
    return {
        mode: 'audio',
        isDeepfake: isDeepfake,
        confidence: confidence,
        audioAnalysis: {
            result: isDeepfake ? 'Suspicious' : 'Authentic'
        },
        melSpectrogram: {
            result: isDeepfake ? 'Anomalous Patterns Detected' : 'Normal Patterns',
            features: Math.floor(Math.random() * 500) + 200
        },
        cnnAnalysis: {
            result: isDeepfake ? 'Synthetic Audio Detected' : 'Natural Audio'
        },
        processingTime: (Math.random() * 1.5 + 2).toFixed(2)
    };
}

// Display results
function displayResults(results) {
    // Hide progress bar
    const progressContainer = document.getElementById('progressContainer');
    if (progressContainer) {
        progressContainer.style.display = 'none';
    }
    
    const isFake = results.isDeepfake;
    const mode = results.mode || detectionMode;
    
    // Update status based on mode
    if (mode === 'audio') {
        // Audio-only detection results
        if (isFake) {
            statusIcon.className = 'status-icon deepfake';
            statusIcon.textContent = '🚨';
            statusText.textContent = 'Deepfake Audio Detected';
            statusDescription.textContent = 'This audio appears to be manipulated. Exercise caution.';
        } else {
            statusIcon.className = 'status-icon authentic';
            statusIcon.textContent = '✓';
            statusText.textContent = 'Authentic Audio';
            statusDescription.textContent = 'No signs of manipulation detected in this audio.';
        }
        
        // Show audio-only results, hide video results
        if (audioOnlyResults) audioOnlyResults.style.display = 'flex';
        if (videoResults) videoResults.style.display = 'none';
        if (audioTechnicalDetails) audioTechnicalDetails.style.display = 'block';
        if (videoTechnicalDetails) videoTechnicalDetails.style.display = 'none';
        if (mediaPreviewTitle) mediaPreviewTitle.textContent = 'Audio Preview';
        
        // Update audio-specific results
        if (audioAnalysisResult && results.audioAnalysis) audioAnalysisResult.textContent = results.audioAnalysis.result;
        if (melSpectrogramResult && results.melSpectrogram) melSpectrogramResult.textContent = results.melSpectrogram.result;
        
        // Update audio technical details
        if (melSpectrogramFeatures && results.melSpectrogram) {
            melSpectrogramFeatures.textContent = `${results.melSpectrogram.features} features extracted`;
        }
        if (cnnAnalysis && results.cnnAnalysis) {
            cnnAnalysis.textContent = results.cnnAnalysis.result;
        }
        if (audioProcessingTime) {
            audioProcessingTime.textContent = `${results.processingTime} seconds`;
        }
        
        // Color code audio results
        updateAudioResultColors(results);
    } else {
        // Video detection results
        if (isFake) {
            statusIcon.className = 'status-icon deepfake';
            statusIcon.textContent = '🚨';
            statusText.textContent = 'Deepfake Detected';
            statusDescription.textContent = 'This media appears to be manipulated. Exercise caution.';
        } else {
            statusIcon.className = 'status-icon authentic';
            statusIcon.textContent = '✓';
            statusText.textContent = 'Authentic Content';
            statusDescription.textContent = 'No signs of manipulation detected in this media.';
        }
        
        // Show video results, hide audio-only results
        if (videoResults) videoResults.style.display = 'flex';
        if (audioOnlyResults) audioOnlyResults.style.display = 'none';
        if (videoTechnicalDetails) videoTechnicalDetails.style.display = 'block';
        if (audioTechnicalDetails) audioTechnicalDetails.style.display = 'none';
        if (mediaPreviewTitle) mediaPreviewTitle.textContent = 'Video Preview';
        
        // Update video-specific results
        if (videoResult && results.videoAnalysis) videoResult.textContent = results.videoAnalysis.result;
        if (audioResult && results.audioAnalysis) audioResult.textContent = results.audioAnalysis.result;
        
        // Update technical details
        if (facialFrames && results.videoAnalysis) facialFrames.textContent = `${results.videoAnalysis.facialFrames} frames analyzed`;
        if (audioEmbeddings && results.audioAnalysis) audioEmbeddings.textContent = `${results.audioAnalysis.embeddings} (${results.audioAnalysis.quality})`;
        if (processingTime) processingTime.textContent = `${results.processingTime} seconds`;
        
        // Add color coding to results
        updateResultColors(results);
    }
    
    // Update confidence meter with animation
    const confidence = results.confidence;
    confidenceValue.textContent = `${confidence}%`;
    setTimeout(() => {
        meterFill.style.width = `${confidence}%`;
    }, 100);
}

// Update result colors based on video analysis
function updateResultColors(results) {
    const resultItems = document.querySelectorAll('#videoResults .result-value');
    
    resultItems.forEach((item, index) => {
        if (index === 0 && results.videoAnalysis) { // Video result
            item.style.color = results.videoAnalysis.result === 'Suspicious' 
                ? 'var(--danger-color)' 
                : 'var(--success-color)';
        } else if (index === 1 && results.audioAnalysis) { // Audio result
            item.style.color = results.audioAnalysis.result === 'Suspicious' 
                ? 'var(--danger-color)' 
                : 'var(--success-color)';
        }
    });
}

// Update audio result colors based on analysis
function updateAudioResultColors(results) {
    const resultItems = document.querySelectorAll('#audioOnlyResults .result-value');
    
    resultItems.forEach((item) => {
        const text = item.textContent;
        if (text.includes('Suspicious') || text.includes('Anomalous') || text.includes('Synthetic')) {
            item.style.color = 'var(--danger-color)';
        } else if (text.includes('Authentic') || text.includes('Normal') || text.includes('Natural')) {
            item.style.color = 'var(--success-color)';
        }
    });
}

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
            // Update active nav link
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            this.classList.add('active');
        }
    });
});

// Update active nav on scroll
let sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// API Configuration
const API_CONFIG = {
    baseURL: 'http://localhost:8000', // Update this with your backend URL
    endpoints: {
        analyze: '/api/analyze',
        analyzeAudio: '/api/analyze-audio',
        health: '/api/health'
    },
    timeout: 300000 // 5 minutes for video processing
};

// Check API health (optional - can be called on page load)
async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.health}`, {
            method: 'GET',
            timeout: 5000
        });
        return response.ok;
    } catch (error) {
        console.warn('API health check failed:', error);
        return false;
    }
}

// API Integration Function for Video Analysis (Ready for backend)
async function analyzeVideo(file) {
    const formData = new FormData();
    formData.append('video', file);
    formData.append('filename', file.name);
    formData.append('filesize', file.size);
    formData.append('filetype', file.type);
    
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);
        
        const response = await fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.analyze}`, {
            method: 'POST',
            body: formData,
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Analysis failed with status ${response.status}`);
        }
        
        const results = await response.json();
        return results;
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Analysis timeout: The video processing took too long. Please try with a shorter video.');
        }
        console.error('API Error:', error);
        throw error;
    }
}


// API Integration Function for Audio-Only Analysis (Ready for backend)
async function analyzeAudio(file) {
    const formData = new FormData();
    formData.append('audio', file);
    formData.append('filename', file.name);
    formData.append('filesize', file.size);
    formData.append('filetype', file.type);
    
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 180000); // 3 minutes for audio
        
        const response = await fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoints.analyzeAudio}`, {
            method: 'POST',
            body: formData,
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `Analysis failed with status ${response.status}`);
        }
        
        const results = await response.json();
        return results;
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Analysis timeout: The audio processing took too long. Please try with a shorter audio file.');
        }
        console.error('API Error:', error);
        throw error;
    }
}

// Mode switching functionality
function switchDetectionMode(mode) {
    detectionMode = mode;
    
    // Update button states
    if (videoModeBtn && audioModeBtn) {
        if (mode === 'video') {
            videoModeBtn.classList.add('active');
            audioModeBtn.classList.remove('active');
        } else {
            audioModeBtn.classList.add('active');
            videoModeBtn.classList.remove('active');
        }
    }
    
    // Update UI text
    if (modeSubtitle) {
        if (mode === 'video') {
            modeSubtitle.textContent = 'Support for video files with audio. Maximum file size: 100MB';
        } else {
            modeSubtitle.textContent = 'Support for audio files (MP3, WAV, etc.). Maximum file size: 100MB';
        }
    }
    
    if (uploadText) {
        if (mode === 'video') {
            uploadText.textContent = 'Drag and drop your video file here';
        } else {
            uploadText.textContent = 'Drag and drop your audio file here';
        }
    }
    
    if (analyzeBtnText) {
        if (mode === 'video') {
            analyzeBtnText.textContent = 'Analyze for Deepfakes';
        } else {
            analyzeBtnText.textContent = 'Detect Deepfake Audio';
        }
    }
    
    // Update file input accept attribute
    if (fileInput) {
        fileInput.setAttribute('accept', mode === 'video' ? 'video/*' : 'audio/*');
    }
    
    // Clear current selection if file type doesn't match
    if (selectedFile) {
        const isVideo = selectedFile.type.startsWith('video/');
        const isAudio = selectedFile.type.startsWith('audio/');
        
        if ((mode === 'video' && !isVideo) || (mode === 'audio' && !isAudio)) {
            clearSelection();
        }
    }
}

// Initialize mode selector buttons
if (videoModeBtn) {
    videoModeBtn.addEventListener('click', () => switchDetectionMode('video'));
}

if (audioModeBtn) {
    audioModeBtn.addEventListener('click', () => switchDetectionMode('audio'));
}

// Theme Management
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

// Get theme from localStorage or default to dark
function getTheme() {
    return localStorage.getItem('theme') || 'dark';
}

// Set theme
function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

// Initialize theme on page load
function initTheme() {
    const savedTheme = getTheme();
    setTheme(savedTheme);
}

// Toggle theme
function toggleTheme() {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    
    // Add animation class for smooth transition
    html.classList.add('theme-transitioning');
    setTimeout(() => {
        html.classList.remove('theme-transitioning');
    }, 300);
}

// Theme toggle button event listener
if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
}

// Initialize theme before DOM is fully loaded to prevent flash
initTheme();

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('TrueFrame AI - Frontend Initialized');
    console.log('Ready for backend integration');
    console.log('Detection modes: Video Deepfake Detection | Audio Deepfake Detection');
    console.log('Theme:', getTheme());
    
    // Verify button is available
    if (!analyzeBtn) {
        console.error('Analyze button not found!');
    } else {
        console.log('Analyze button initialized successfully');
    }
    
    // Set initial mode
    switchDetectionMode('video');
    
    // Optional: Check API health on load
    // Uncomment when backend is ready
    // checkAPIHealth().then(isHealthy => {
    //     if (!isHealthy) {
    //         console.warn('Backend API is not available');
    //     }
    // });
});

