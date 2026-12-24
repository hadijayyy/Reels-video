"""Transcribe every take, keep the one closest to the script. Writes vo/asr_report.json."""
import glob, json, re, difflib, os
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
NUM = {'2026': 'dua ribu dua puluh enam', '200': 'dua ratus', '2000': 'dua ribu', '119': 'satu satu sembilan', '1': 'satu', '2': 'dua', '3': 'tiga', '4': 'empat', 'ppm': 'pe pe em', '3hal': 'tiga hal'}
def norm(s):
    s = s.lower().replace('2.000', '2000').replace('glemping', 'glamping'); s = re.sub(r'\b(nggak|enggak|ngga)\b', 'gak', s)
    s = re.sub(r'[^a-z0-9 ]', ' ', s); return ' '.join(NUM.get(w, w) for w in s.split())
rep = {}
for l in json.load(open('script.json')):
    best = None
    for f in sorted(glob.glob(f"vo/takes/{l['id']}.*.wav")):
        a, sr = sf.read(f, dtype='float32'); n = int(len(a) * 16000 / sr); b = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype('float32')
        txt = ' '.join(s.text.strip() for s in m.transcribe(b, language='id', beam_size=5)[0])
        want, got = norm(l.get('say', l['text'])), norm(txt); r = difflib.SequenceMatcher(None, want.replace(' ', ''), got.replace(' ', '')).ratio()
        c = {'file': os.path.basename(f), 'match': round(r, 3), 'sec': round(len(a) / sr, 2), 'heard': txt}
        rep.setdefault(l['id'], []).append(c)
    rep[l['id']].sort(key=lambda c: -c['match']); b = rep[l['id']][0]; print(l['id'], b['match'], b['sec'], b['heard'], '|', [(c['file'].split('.')[1], c['match'], c['sec']) for c in rep[l['id']]], flush=True)
json.dump(rep, open('vo/asr_report.json', 'w'), indent=1, ensure_ascii=False)
