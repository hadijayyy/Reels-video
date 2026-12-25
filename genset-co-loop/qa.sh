#!/usr/bin/env bash
# Check the final MP4: size, loudness, black or frozen frames, spoken text, contact sheet (out/qa.jpg).
set -euo pipefail; cd "$(dirname "$0")"; F=${1:-$(python3 -c "import json;print(json.load(open('config.json'))['name'])").mp4}
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 "$F"
ffmpeg -hide_banner -nostats -i "$F" -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):" & P1=$!
{ ffmpeg -hide_banner -nostats -i "$F" -map 0:v -vf "scale=270:-1,blackdetect=d=0.05,freezedetect=n=-60dB:d=1" -f null - 2>&1 | grep -oE "(black|freeze)_[a-z]+: ?[0-9.]+" || echo "tidak ada frame hitam atau beku"; } & P2=$!
wait $P1 $P2; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F")
ffmpeg -v error -y -i "$F" -vf "fps=48/$D,scale=200:-1,tile=12x4" -frames:v 1 out/qa.jpg; ffmpeg -v error -y -i "$F" -ac 1 -ar 16000 out/qa.wav
[ -z "${ASR:-}" ] || "$ASR" -c "
import soundfile as sf; from faster_whisper import WhisperModel
for s in WhisperModel('small', device='cpu', compute_type='int8').transcribe(sf.read('out/qa.wav', dtype='float32')[0], language='id')[0]: print(f'{s.start:.1f} {s.text.strip()}')"
