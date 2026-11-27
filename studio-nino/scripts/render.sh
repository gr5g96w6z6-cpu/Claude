#!/usr/bin/env bash
# Rendu final robuste → ../$OUT (par défaut Studio_Nino_Campaign.mp4)
# Vidéo rendue par segments (reprise possible : un segment déjà présent n'est pas refait),
# assemblée sans réencodage ; audio rendu séparément puis masterisé (limiteur −0,9 dBFS).
set -e
cd "$(dirname "$0")/.."
CHUNKS=${CHUNKS:-out/chunks}            # dossier des segments (reprise possible)
OUT=${OUT:-Studio_Nino_Campaign.mp4}    # nom du fichier final (à la racine du dépôt)
mkdir -p "$CHUNKS"
CONC=${CONC:-2}
RANGES=("0-299" "300-599" "600-899" "900-1199" "1200-1499")
: > "$CHUNKS/list.txt"
for r in "${RANGES[@]}"; do
  f="$CHUNKS/v_${r}.mp4"
  if [ ! -s "$f" ]; then
    npx remotion render StudioNino "$f" --frames="$r" --codec=h264 --crf=16 --pixel-format=yuv420p \
      --muted --concurrency="$CONC" --x264-preset=slow "$@"
  fi
  echo "file '$(basename "$f")'" >> "$CHUNKS/list.txt"
done
ffmpeg -loglevel error -y -f concat -safe 0 -i "$CHUNKS/list.txt" -c copy out/video.mp4
npx remotion render StudioNino out/audio.wav --codec=wav "$@"
# vidéo : plage TV (yuv420p, BT.709) ; audio : −14 LUFS, crête vraie −1,5 dBTP (normes réseaux sociaux)
ffmpeg -loglevel error -y -i out/video.mp4 -i out/audio.wav -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 15 -profile:v high -level 4.2 \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 320k -ar 48000 -shortest \
  -movflags +faststart "../$OUT"
echo "✓ $OUT"
