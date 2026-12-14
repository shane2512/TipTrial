# TipTrail pitch

Run from this folder with Chrome, Python, FFmpeg and FFprobe on PATH. Install Python packages with "python -m pip install playwright Pillow opencv-python". Run "npm ci --prefix ../landing" if the landing dependencies are missing. The canvas uses the landing site's GSAP build.

## Prepare the recording in PowerShell

Set $source to the local original recording (186.809 seconds). This edit is timed to that take. Keep the recording, frame caches, voiceover and exports private. Use empty cache directories for a new take.

~~~powershell
New-Item -ItemType Directory -Force out/demo,out/arc,out/missing
ffmpeg -loglevel error -i "$source" -an -vf "setpts=(PTS-STARTPTS)*98/186.808667,fps=30,tpad=stop_mode=clone:stop_duration=1" -frames:v 2940 -preset veryfast -crf 14 -pix_fmt yuv420p public/demo.mp4
ffmpeg -loglevel error -i public/demo.mp4 -q:v 1 -start_number 0 out/demo/%d.jpg
ffmpeg -loglevel error -i public/arc.mp4 -vf "format=gray,lutyuv=y='clip((val-125)*2,0,219)+16'" -q:v 2 -start_number 0 out/arc/%d.jpg
# Set $missing to the 29.77-second Bankpocalypse recording.
ffmpeg -y -loglevel error -ss 5.5 -i "$missing" -vf "setpts=(PTS-STARTPTS)/2,fps=30,tpad=stop_mode=clone:stop_duration=1" -frames:v 390 -q:v 1 -start_number 0 out/missing/%d.jpg
python render.py review
python render.py
python verify.py
~~~

Edit motion.js for the animated sections and index.html for timing and the two live demonstrations. The live recordings occupy frames 1350 through 4679, inclusive. render.py seeks the paused GSAP composition once per frame and pipes the frames to FFmpeg. It overwrites out/final.mp4 with a silent visual master. Save any narrated export under a different filename.

## Review and narration

Play out/final.mp4 directly. For optional Remotion review run "npm ci" here, then "npm run dev". Keep the studio local as it serves the private out directory. Place a narration take in out/voice.m4a and set voiceFile to voice.m4a in Studio to audition it. Use video.md for recording cues. Transcribe the actual take for captions after timing is locked.

## Assets

The wordmark, motion footage and Inter Medium come from TipTrail. See public/LICENSE_FONT for Inter.

- [CoinGecko branding](https://www.coingecko.com/en/branding) · [icon](https://framerusercontent.com/images/K77ZcU820akgOUWuPXGdBtc5JA.png)
- [Jupiter icon](https://jup.ag/apple-touch-icon.png)
- [Solana logo](https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png)
- [Repository](https://github.com/shane2512/TipTrial) and [Android APK](https://github.com/shane2512/TipTrial/releases/download/v0.2.0/TipTrail-v0.2.0.apk)
