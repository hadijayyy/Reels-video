"""Voice-over with VoxCPM2 (free, CPU). Usage: python make_vo.py REF.wav SEED [line ids...]
Writes vo/takes/<id>.<seed>.wav, each line cloned from the same designed voice."""
import glob, json, os, sys
import soundfile as sf, torch
torch.set_num_threads(4)
if not hasattr(torch.jit, "script"):  # removed in recent torch, still used by voxcpm
    torch.jit.script = lambda f=None, *a, **k: f
from voxcpm import VoxCPM
ref, seed, ids = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
p = glob.glob(os.path.expanduser('~/.cache/huggingface/hub/*VoxCPM2/snapshots/*'))[0]
m = VoxCPM(p, enable_denoiser=False, optimize=False, device='cpu')
os.makedirs('vo/takes', exist_ok=True)
for l in json.load(open('script.json')):
    if ids and l['id'] not in ids: continue
    torch.manual_seed(seed)
    w = m.generate(text='(ngobrol santai tapi serius, tempo agak cepat)' + l.get('say', l['text']),
                   reference_wav_path=ref, inference_timesteps=10, cfg_value=2.0)
    sf.write(f"vo/takes/{l['id']}.{seed}.wav", w, m.tts_model.sample_rate)
    print(l['id'], round(len(w)/m.tts_model.sample_rate, 2), flush=True)
