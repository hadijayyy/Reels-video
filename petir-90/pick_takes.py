"""Transcribe every take, keep the one closest to the script. Writes vo/asr_report.json.
Exits 1 if a line's best take matches below 0.9: reword it or make another seed."""
import glob, json, re, difflib, os, sys
import numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from faster_whisper import WhisperModel
m = None  # loaded on first use; four takes are transcribed at once
S = 'nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas'.split()
def spell(n):
    if n < 12: return S[n]
    if n < 20: return S[n - 10] + ' belas'
    for b, w, one in ((10**9, 'miliar', 0), (10**6, 'juta', 0), (1000, 'ribu', 1), (100, 'ratus', 1), (10, 'puluh', 0)):
        if n >= b: q, r = divmod(n, b); return (('se' + w) if one and q == 1 else spell(q) + ' ' + w) + (' ' + spell(r) if r else '')
def norm(s, digits=False):
    s = re.sub(r'(?<=\d)\.(?=\d{3})', '', s.lower()); s = re.sub(r'\b(nggak|enggak|ngga)\b', 'gak', s).replace('ppm', 'pe pe em').replace('%', ' persen')
    s = re.sub(r'\d+', lambda k: ' ' + (' '.join(S[int(c)] for c in k[0]) if digits else spell(int(k[0]))) + ' ', s); return re.sub(r'[^a-z]', '', s)
old = json.load(open('vo/asr_report.json')) if os.path.exists('vo/asr_report.json') else {}; seen = {(c['file'], c.get('mtime'), i): c for i, v in old.items() for c in v}
def hear(f):
    a, sr = sf.read(f, dtype='float32'); b = np.interp(np.linspace(0, len(a) - 1, int(len(a) * 16000 / sr)), np.arange(len(a)), a).astype('float32')
    return ' '.join(s.text.strip() for s in m.transcribe(b, language='id', beam_size=5)[0]), round(len(a) / sr, 2)
LS = json.load(open('script.json')); F = {l['id']: sorted(glob.glob(f"vo/takes/{l['id']}.*.wav")) for l in LS}
new = [f for i, v in F.items() for f in v if (os.path.basename(f), os.path.getmtime(f), i) not in seen]
if new:
    n = os.cpu_count() or 4; m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=1, num_workers=n)
    with ThreadPoolExecutor(n) as ex: heard = dict(zip(new, ex.map(hear, new)))
rep, bad = {}, []
for l in LS:
    want = norm(l.get('say', l['text'])); rep[l['id']] = []
    for f in F[l['id']]:
        b, mt = os.path.basename(f), os.path.getmtime(f); c = seen.get((b, mt, l['id'])); txt, sec = heard[f] if f in new else (c['heard'], c['sec'])
        r = max(difflib.SequenceMatcher(None, want, norm(txt, d), autojunk=False).ratio() for d in (False, True))
        rep[l['id']].append({'file': os.path.basename(f), 'match': round(r, 3), 'sec': sec, 'heard': txt, 'mtime': mt})
    if not rep[l['id']]: bad.append(l['id']); continue
    rep[l['id']].sort(key=lambda c: -c['match']); b = rep[l['id']][0]; print(l['id'], b['match'], b['sec'], b['heard'], flush=True)
    if b['match'] < .9: bad.append(l['id'])
json.dump(rep, open('vo/asr_report.json', 'w'), indent=1, ensure_ascii=False)
if bad: print('LEMAH:', *bad); sys.exit(1)
