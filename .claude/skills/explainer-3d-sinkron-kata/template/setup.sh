#!/usr/bin/env bash
# One-time tools. VoxCPM2 is several GB, so set VENV_DIR to share the venvs between videos.
set -euo pipefail; cd "$(dirname "$0")"; D=${VENV_DIR:-$PWD}
[ -e node_modules ] || npm install --silent
[ -e "$D/.venv-asr" ] || { python3 -m venv "$D/.venv-asr"; "$D/.venv-asr/bin/pip" -q install faster-whisper soundfile numpy; }
[ -e "$D/.venv-vox" ] || { python3 -m venv "$D/.venv-vox"; "$D/.venv-vox/bin/pip" -q install torch torchaudio --index-url https://download.pytorch.org/whl/cpu; "$D/.venv-vox/bin/pip" -q install voxcpm soundfile; }
echo "VOX=$D/.venv-vox/bin/python ASR=$D/.venv-asr/bin/python"
