#!/usr/bin/env bash
# Rendu final + mastering audio (limiteur à −0,9 dBFS) → ../Studio_Nino_Campaign.mp4
set -e
cd "$(dirname "$0")/.."
mkdir -p out
npx remotion render StudioNino out/raw.mp4 --codec=h264 --crf=16 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=320k --concurrency=4 "$@"
ffmpeg -loglevel error -y -i out/raw.mp4 -c:v copy -af "volume=-1.5dB,alimiter=limit=0.89:level=false" -c:a aac -b:a 320k -movflags +faststart ../Studio_Nino_Campaign.mp4
rm out/raw.mp4
echo "✓ Studio_Nino_Campaign.mp4"
