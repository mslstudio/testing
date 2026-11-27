#!/usr/bin/env bash
# Trim the music to the video length, fade it, and duck it under the voiceover.
# In:  public/audio/music.mp3, public/audio/voiceover.wav   Out: public/audio/music_bed.wav
set -euo pipefail
cd "$(dirname "$0")/../public/audio"
DUR=39
ffmpeg -v error -y -i music.mp3 -i voiceover.wav -filter_complex "\
[0:a]atrim=0:${DUR},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=0.42,\
afade=t=in:st=0:d=0.6,afade=t=out:st=$((DUR-3)):d=3[m];\
[1:a]aformat=sample_rates=48000:channel_layouts=stereo,apad[v];\
[m][v]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=350:makeup=1[out]" \
-map "[out]" -t ${DUR} music_bed.wav
echo "wrote public/audio/music_bed.wav"
