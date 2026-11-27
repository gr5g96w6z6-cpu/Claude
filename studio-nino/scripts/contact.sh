#!/usr/bin/env bash
# Planche-contact : scripts/contact.sh <from> <to> <step> <out.jpg>
set -e
FROM=$1; TO=$2; STEP=$3; OUT=$4
TMP=$(mktemp -d)
for ((f=FROM; f<=TO; f+=STEP)); do LIST="$LIST $f"; done
npx remotion render StudioNino "$TMP/seq" --sequence --image-format=jpeg --frames=$FROM-$TO --every-nth-frame=$STEP --muted --log=error >/dev/null
i=0; for img in $(ls "$TMP"/seq/*.jpeg | sort); do
  n=$(echo $LIST | cut -d' ' -f$((i+1)))
  ffmpeg -loglevel error -y -i "$img" -vf "scale=270:480,drawtext=text='$n':x=8:y=8:fontsize=22:fontcolor=yellow" "$TMP/l_$(printf %04d $i).jpg"
  i=$((i+1))
done
ffmpeg -loglevel error -y -pattern_type glob -i "$TMP/l_*.jpg" -vf "tile=8x$(( (i+7)/8 ))" -frames:v 1 "$OUT"
rm -rf "$TMP"
