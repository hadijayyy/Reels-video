#!/usr/bin/env bash
# script.json -> voice, word timing, lint, 540p preview. Only changed lines are spoken again.   Final video: ./build.sh
set -euo pipefail; cd "$(dirname "$0")"; : "${VOX:?export VOX}" "${ASR:?export ASR}"
$VOX make_vo.py 2> >(grep -vE "it/s|Warning|weight_norm|Loading|Running|Fetching|WeightNorm|zipenhancer" >&2)
$VOX align.py
./build.sh draft
