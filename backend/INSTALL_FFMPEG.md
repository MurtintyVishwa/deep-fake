# Installing FFmpeg on Windows

FFmpeg is required for extracting audio from video files. Here are several ways to install it:

## Method 1: Using Chocolatey (Recommended - Easiest)

If you have Chocolatey package manager installed:

```powershell
choco install ffmpeg
```

If you don't have Chocolatey, install it first from: https://chocolatey.org/install

## Method 2: Manual Installation

1. **Download FFmpeg:**
   - Go to https://www.gyan.dev/ffmpeg/builds/
   - Download "ffmpeg-release-essentials.zip" (or latest release)

2. **Extract the ZIP file:**
   - Extract to a folder like `C:\ffmpeg`

3. **Add to PATH:**
   - Press `Win + X` and select "System"
   - Click "Advanced system settings"
   - Click "Environment Variables"
   - Under "System variables", find and select "Path", then click "Edit"
   - Click "New" and add: `C:\ffmpeg\bin` (or wherever you extracted ffmpeg)
   - Click "OK" on all dialogs

4. **Verify Installation:**
   - Open a **new** PowerShell or Command Prompt window
   - Run: `ffmpeg -version`
   - You should see version information

## Method 3: Using Winget (Windows 10/11)

```powershell
winget install ffmpeg
```

## Method 4: Using Scoop

If you have Scoop installed:

```powershell
scoop install ffmpeg
```

## Verify Installation

After installation, **restart your terminal/command prompt** and run:

```bash
ffmpeg -version
```

You should see FFmpeg version information. If you get "command not found", make sure:
1. You restarted your terminal after adding to PATH
2. The PATH was set correctly
3. FFmpeg is installed in the correct location

## After Installation

1. **Restart your Flask server** (if it's running)
2. The server will detect FFmpeg automatically on startup
3. You should see "FFmpeg is available ✓" in the console

## Troubleshooting

### "FFmpeg not found" even after installation
- Make sure you restarted your terminal/PowerShell window
- Verify PATH: `echo $env:PATH` (PowerShell) or `echo %PATH%` (CMD)
- Try running `ffmpeg -version` directly in a new terminal

### Still having issues?
- Try using the full path to ffmpeg.exe in the code (not recommended, but works)
- Or use Method 1 (Chocolatey) which handles PATH automatically

