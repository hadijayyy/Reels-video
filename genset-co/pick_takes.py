"""Transcribe every take, keep the one closest to the script. Writes vo/asr_report.json.
Exits 1 if a line's best take matches below 0.9: reword it or make another seed."""
import glob, json, re, difflib, os, sys
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 4)
S = 'nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas'.split()
def spell(n):
    if n < 12: return S[n]
    if n < 20: return S[n - 10] + ' belas'
    for b, w, one in ((10**9, 'miliar', 0), (10**6, 'juta', 0), (1000, 'ribu', 1), (100, 'ratus', 1), (10, 'puluh', 0)):
        if n >= b: q, r = divmod(n, b); return (('se' + w) if one and q == 1 else spell(q) + ' ' + w) + (' ' + spell(r) if r else '')
def norm(s, digits=False):
    s = re.sub(r'(?<=\d)\.(?=\d{3})', '', s.lower()); s = re.sub(r'\b(nggak|enggak|ngga)\b', 'gak', s).replace('ppm', 'pe pe em').replace('%', ' persen')
    s = re.sub(r'\d+', lambda k: ' ' + (' '.join(S[int(c)] for c in k[0]) if digits else spell(int(k[0]))) + ' ', s); return re.sub(r'[^a-z]', '', s)
rep, bad = {}, []
for l in json.load(open('script.json')):
    want = norm(l.get('say', l['text'])); rep[l['id']] = []
    for f in sorted(glob.glob(f"vo/takes/{l['id']}.*.wav")):
        a, sr = sf.read(f, dtype='float32'); b = np.interp(np.linspace(0, len(a) - 1, int(len(a) * 16000 / sr)), np.arange(len(a)), a).astype('float32')
        txt = ' '.join(s.text.strip() for s in m.transcribe(b, language='id', beam_size=5)[0])
        r = max(difflib.SequenceMatcher(None, want, norm(txt, d), autojunk=False).ratio() for d in (False, True))
        rep[l['id']].append({'file': os.path.basename(f), 'match': round(r, 3), 'sec': round(len(a) / sr, 2), 'heard': txt})
    if not rep[l['id']]: sys.exit('no take for ' + l['id'])
    rep[l['id']].sort(key=lambda c: -c['match']); b = rep[l['id']][0]; print(l['id'], b['match'], b['sec'], b['heard'], flush=True)
    if b['match'] < .9: bad.append(l['id'])
json.dump(rep, open('vo/asr_report.json', 'w'), indent=1, ensure_ascii=False)
if bad: print('LEMAH:', *bad); sys.exit(1)
