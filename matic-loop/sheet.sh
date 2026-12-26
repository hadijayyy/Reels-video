#!/usr/bin/env bash
# Contact sheet of stills near the end of each 3D beat, before the full render: ./sheet.sh out/sheet.jpg [from] [to]
set -euo pipefail; cd "$(dirname "$0")"; rm -f out/still_*
T=$(python3 -c "
import json,sys; c=json.load(open('cues.json')); b=c['beats']+[c['dur']]; print(*[round(x+(y-x)*.85,2) for x,y in zip(b,b[1:])][int(sys.argv[1]):int(sys.argv[2])])" "${2:-0}" "${3:-99}")
node render.mjs still $T; n=$(ls out/still_* | wc -l); ffmpeg -v error -y -pattern_type glob -i 'out/still_*.jpg' -vf "scale=360:-1,tile=6x$(( (n+5)/6 ))" -frames:v 1 "$1"
