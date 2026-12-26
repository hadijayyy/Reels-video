#!/usr/bin/env bash
# contact sheet near the end of every beat: ./sheet.sh out.jpg from to
set -e; rm -f out/still_*; T=$(python3 -c "
import json,sys; c=json.load(open('cues.json')); b=c['beats']+[c['dur']]; print(*[round(x+(y-x)*.85,2) for x,y in zip(b,b[1:])][int('$2'):int('$3')])")
node render.mjs still $T; n=$(ls out/still_* | wc -l); ffmpeg -v error -y -pattern_type glob -i 'out/still_*.jpg' -vf "scale=400:-1,tile=6x$(( (n+5)/6 ))" -frames:v 1 "$1"
