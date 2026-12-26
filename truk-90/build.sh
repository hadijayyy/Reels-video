#!/usr/bin/env bash
# From vo/vo.wav + audio_meta.json to the final MP4.   ./build.sh          full render
# ./build.sh draft   540p preview, about 20 s of work
# ./build.sh check   build, lint and sound only        ./build.sh patch 4.2 5 12 15.3   re-render those seconds only
set -euo pipefail; cd "$(dirname "$0")"; PY=${ASR:-python3}; [ -e node_modules ] || npm install --silent
# separate lines on purpose: set -e does not stop on a failure in the middle of an && chain
node build.mjs
node render.mjs cues
$PY lint.py
$PY make_audio.py
case "${1:-}" in check) exit 0;; patch) shift; node render.mjs range "$@";; draft) node render.mjs draft;; *) node render.mjs;; esac
OUT=$(python3 -c "import json;print(json.load(open('config.json'))['name'])").mp4; [ "${1:-}" != draft ] || OUT=out/draft.mp4
ffmpeg -y -loglevel error -i out/video.mp4 -i out/mix.wav -filter_complex "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map 0:v -map "[a]" \
  -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest out/final.mp4
mv out/final.mp4 "$OUT"; echo "done -> $OUT"
