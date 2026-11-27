#!/usr/bin/env bash
# Rendu final robuste → ../Studio_Nino_Campaign.mp4
# Vidéo rendue par segments (reprise possible : un segment déjà présent n'est pas refait),
# assemblée sans réencodage ; audio rendu séparément puis masterisé (limiteur −0,9 dBFS).
set -e
cd "$(dirname "$0")/.."
mkdir -p out/chunks
CONC=${CONC:-2}
RANGES=("0-299" "300-599" "600-899" "900-1199" "1200-1499")
: > out/chunks/list.txt
for r in "${RANGES[@]}"; do
  f="out/chunks/v_${r}.mp4"
  if [ ! -s "$f" ]; then
    npx remotion render StudioNino "$f" --frames="$r" --codec=h264 --crf=16 --pixel-format=yuv420p \
      --muted --concurrency="$CONC" --x264-preset=slow "$@"
  fi
  echo "file '$(basename "$f")'" >> out/chunks/list.txt
done
ffmpeg -loglevel error -y -f concat -safe 0 -i out/chunks/list.txt -c copy out/video.mp4
npx remotion render StudioNino out/audio.wav --codec=wav "$@"
ffmpeg -loglevel error -y -i out/video.mp4 -i out/audio.wav -map 0:v -map 1:a -c:v copy \
  -af "volume=-1.5dB,alimiter=limit=0.89:level=false" -c:a aac -b:a 320k -ar 48000 -shortest \
  -movflags +faststart ../Studio_Nino_Campaign.mp4
echo "✓ Studio_Nino_Campaign.mp4"
