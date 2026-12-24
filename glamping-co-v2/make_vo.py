"""Voice-over with VoxCPM2 (free, CPU, about 4 s of work per 1 s of speech).
python make_vo.py SEED [line ids...]                 -> vo/takes/<id>.<seed>.wav, cloned from vo/ref-voice.wav
python make_vo.py design SEED "(voice description)"  -> vo/ref-voice.wav, a new synthetic voice"""
import json, os, sys
import soundfile as sf, torch
torch.set_num_threads(os.cpu_count() or 4)
if not hasattr(torch.jit, "script"):  # removed in recent torch, still used by voxcpm
    torch.jit.script = lambda f=None, *a, **k: f
from huggingface_hub import snapshot_download
from voxcpm import VoxCPM
m = VoxCPM(snapshot_download('openbmb/VoxCPM2'), enable_denoiser=False, optimize=False, device='cpu'); SR = m.tts_model.sample_rate
def say(path, seed, text, **k):
    torch.manual_seed(seed); w = m.generate(text=text, inference_timesteps=10, cfg_value=2.0, **k); sf.write(path, w, SR); print(path, round(len(w) / SR, 2), 's', flush=True)
if sys.argv[1] == 'design':
    say('vo/ref-voice.wav', int(sys.argv[2]), sys.argv[3] + 'Liburan akhir tahun, lo nginep di gunung bareng keluarga. Ada satu kebiasaan kecil yang bisa bikin lo nggak bangun lagi.')
else:
    seed, ids, style = int(sys.argv[1]), sys.argv[2:], json.load(open('config.json'))['style']; os.makedirs('vo/takes', exist_ok=True)
    for l in json.load(open('script.json')):
        if not ids or l['id'] in ids: say(f"vo/takes/{l['id']}.{seed}.wav", seed, style + l.get('say', l['text']), reference_wav_path='vo/ref-voice.wav')
