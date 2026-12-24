#!/usr/bin/env bash
# Rebuild from the committed voice-over (vo/vo.wav + audio_meta.json) to the final MP4.
# To redo the voice: make_vo.py -> pick_takes.py -> align.py (see README.md).
set -euo pipefail; cd "$(dirname "$0")"; PY=${PY:-python3}
[ -e node_modules ] || npm install --silent
node build.mjs && node render.mjs cues && $PY lint.py && $PY make_audio.py && node render.mjs
ffmpeg -y -loglevel error -i out/video.mp4 -i out/mix.wav -filter_complex "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map 0:v -map "[a]" \
  -c:v libx264 -preset medium -crf 19 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest gas-maut-glamping.mp4
echo "done -> gas-maut-glamping.mp4"
