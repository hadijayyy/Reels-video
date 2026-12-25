"""Voice-over with VoxCPM2 (free, CPU). All lines are spoken in one batch, see voxbatch.py.
python make_vo.py                      -> speaks only new or changed lines, checks them with $ASR, repeats the weak ones
python make_vo.py SEED id [id...]      -> three more takes of those lines, any previous takes are kept
python make_vo.py design SEED "(voice description)"  -> vo/ref-voice.wav, a new synthetic voice"""
import glob, json, os, subprocess, sys, time
import soundfile as sf, torch
torch.set_num_threads(os.cpu_count() or 4); T0 = time.time(); log = lambda *a: print(f'[{time.time() - T0:.0f}s]', *a, flush=True)
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f=None, *a, **k: f  # removed in recent torch, still used by voxcpm
os.makedirs('vo/takes', exist_ok=True); IDX = 'vo/takes/index.json'; idx = json.load(open(IDX)) if os.path.exists(IDX) else {}
args = sys.argv[1:]; L = json.load(open('script.json')); C = json.load(open('config.json'))
# a second speaker: "voices": {"q": {"ref": "vo/ref-voice-q.wav", "style": "(...)"}} in config.json, "voice": "q" on its lines
V = {None: {'ref': 'vo/ref-voice.wav', 'style': C['style']}, **C.get('voices', {})}; who = {l['id']: V[l.get('voice')] for l in L}; say = {l['id']: who[l['id']]['style'] + l.get('say', l['text']) for l in L}
for l in L:  # takes of an older wording are useless
    for f in glob.glob(f"vo/takes/{l['id']}.*.wav"):
        if idx.get(os.path.basename(f), say[l['id']]) != say[l['id']]: os.remove(f)
have = lambda i: glob.glob(f'vo/takes/{i}.*.wav'); auto = not args
todo = [l['id'] for l in L if not have(l['id'])] if auto else args[1:]
if auto and not todo: log('semua baris sudah punya suara')
M = None
def load():
    global M, REF
    # The checkpoint replaces every weight, so filling them with random numbers first is wasted time.
    for c in (torch.nn.Linear, torch.nn.Embedding): c.reset_parameters = lambda s: None
    from huggingface_hub import snapshot_download
    from voxcpm import VoxCPM
    try: d = snapshot_download('openbmb/VoxCPM2', local_files_only=True)
    except Exception: d = snapshot_download('openbmb/VoxCPM2')
    M = VoxCPM(d, enable_denoiser=False, optimize=False, device='cpu'); log('model siap')
if args[:1] == ['design']:
    load(); torch.manual_seed(int(args[1])); w = M.generate(text=args[2] + 'Liburan akhir tahun, lo nginep di gunung bareng keluarga. Ada satu kebiasaan kecil yang bisa bikin lo nggak bangun lagi.', inference_timesteps=10, cfg_value=2.0); sf.write('vo/ref-voice.wav', w, M.tts_model.sample_rate); sys.exit()
def record(ids, seed, takes):
    global REF
    import voxbatch
    if M is None:
        load()
        with torch.inference_mode(): REF = {v['ref']: M.tts_model._encode_wav(v['ref']) for v in V.values()}  # without this, gradients fill the RAM
    rows = [(i, k) for i in ids for k in range(takes(i))]; log(len(rows), 'take, seed', seed)
    for (i, k), w in zip(rows, voxbatch.speak(M.tts_model, [(say[i], REF[who[i]['ref']]) for i, _ in rows], seed)):
        if w is None: log('dibuang, tidak berhenti:', i); continue
        f = f"{i}.{seed}{'abc'[k]}.wav"; sf.write('vo/takes/' + f, w, M.tts_model.sample_rate); idx[f] = say[i]
    json.dump(idx, open(IDX, 'w')); log('suara jadi')
hook = [l['id'] for l in L[:2]]  # the first seconds decide everything, so they get three tries at once
if todo: record(todo, 11 if auto else int(args[0]), lambda i: 3 if not auto or i in hook else 1)
if auto:
    asr = os.environ.get('ASR') or sys.exit('set ASR to the python of the ASR venv')
    for seed in (12, 13, 14):
        ok = subprocess.run([asr, 'pick_takes.py']).returncode == 0; log('dicek')
        if ok: break
        rep = json.load(open('vo/asr_report.json')) ; record([i for i in say if not rep.get(i) or rep[i][0]['match'] < .9], seed, lambda i: 3)
    else: sys.exit(subprocess.run([asr, 'pick_takes.py']).returncode)
