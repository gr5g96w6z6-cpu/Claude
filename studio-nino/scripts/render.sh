#!/usr/bin/env bash
# Rendu final + mastering audio (limiteur à −0,9 dBFS pour éviter tout écrêtage).
set -e
cd "$(dirname "$0")/.."
mkdir -p out
npx remotion render StudioNino out/studio-nino.raw.mp4 --codec=h264 --crf=16 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=320k "$@"
ffmpeg -loglevel error -y -i out/studio-nino.raw.mp4 -c:v copy -af "volume=-1.5dB,alimiter=limit=0.89:level=false" -c:a aac -b:a 320k -movflags +faststart out/studio-nino.mp4
rm out/studio-nino.raw.mp4
echo "✓ out/studio-nino.mp4"
