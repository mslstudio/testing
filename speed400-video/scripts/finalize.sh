#!/usr/bin/env bash
# Loudness-normalise the render for social (-14 LUFS, -1 dBTP). Video stream is copied untouched.
set -euo pipefail
cd "$(dirname "$0")/.."
IN=out/speed400.mp4
TMP=out/.speed400_norm.mp4
ffmpeg -v error -y -i "$IN" -c:v copy -af "loudnorm=I=-14:TP=-1:LRA=11" -ar 48000 -c:a aac -b:a 256k -movflags +faststart "$TMP"
mv "$TMP" "$IN"
echo "normalised $IN"
