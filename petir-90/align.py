"""Join the chosen takes with the script's pauses and force-align every word.
Writes vo/vo.wav (48 kHz) and audio_meta.json. Long pauses are cut; the voice is never sped up.
Force a take with vo/pick.json: {"h1": "h1.12.wav"}."""
import json, os, re, difflib
import numpy as np, soundfile as sf, torch
torch.set_num_threads(os.cpu_count() or 4)
import torchaudio, torchaudio.functional as F
rep = json.load(open('vo/asr_report.json')); pick = json.load(open('vo/pick.json')) if os.path.exists('vo/pick.json') else {}
B = torchaudio.pipelines.MMS_FA; model = B.get_model(with_star=False).eval(); D = B.get_dict(star=None); SR, MAX = 48000, .27
clean = lambda w: re.sub(r"[^a-z']", '', w.lower())
out, words, lines, t, trimmed, x = [], [], [], 0.0, 0.0, np.linspace(0, 1, 480, dtype='float32')
for l in json.load(open('script.json')):
    f = pick.get(l['id']) or rep[l['id']][0]['file']; a, sr = sf.read('vo/takes/' + f, dtype='float32')
    if sr != SR: a = torchaudio.functional.resample(torch.tensor(a)[None], sr, SR)[0].numpy()
    env = np.sqrt(np.convolve(a ** 2, np.ones(480) / 480, 'same')); on = np.where(env > .012)[0]; a = a[max(0, on[0] - 960):on[-1] + 2400].copy()
    a[:240] *= np.linspace(0, 1, 240); a[-1200:] *= np.linspace(1, 0, 1200); v = a[np.abs(a) > .02]; a *= .11 / np.sqrt((v ** 2).mean())
    say = [w for w in l.get('say', l['text']).split() if clean(w)]
    if re.search(r'\d', ' '.join(say)): raise SystemExit(f"{l['id']}: tulis angka sebagai kata di \"say\"")
    w16 = torchaudio.functional.resample(torch.tensor(a)[None], SR, 16000)
    with torch.inference_mode(): em, _ = model(w16)
    em = torch.log_softmax(em, -1); toks = [[D[c] for c in clean(w)] for w in say]
    al, sc = F.forced_align(em, torch.tensor([[c for y in toks for c in y]], dtype=torch.int32), blank=0); sp = F.merge_tokens(al[0], sc[0].exp()); k = w16.shape[1] / em.shape[1] / 16000
    sw, i = [], 0
    for w, y in zip(say, toks): s = sp[i:i + len(y)]; i += len(y); sw.append([clean(w), s[0].start * k, s[-1].end * k])
    for q in range(1, len(sw)):
        g0, g1 = sw[q - 1][2], sw[q][1]; lim = MAX + (.08 if re.search(r'[.?]$', say[q - 1]) else 0)
        if g1 - g0 > lim:
            d = g1 - g0 - lim; c0 = int((g0 + lim * .55) * SR); c1 = c0 + int(d * SR)
            a = np.concatenate([a[:c0 - 480], a[c0 - 480:c0] * (1 - x) + a[c1 - 480:c1] * x, a[c1:]]); trimmed += d
            for r in sw[q:]: r[1] -= d; r[2] -= d
    a0, a1 = max(0, int((sw[0][1] - .06) * SR)), int((sw[-1][2] + .12) * SR); a = a[a0:a1].copy(); a[:480] *= x[:len(a[:480])]; a[-3000:] *= np.linspace(1, 0, 3000)
    for r in sw: r[1] -= a0 / SR; r[2] -= a0 / SR
    cap = l['text'].split(); A, C = [w[0] for w in sw], [clean(c) or re.sub(r'\D', '', c) for c in cap]
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, C, A, autojunk=False).get_opcodes():
        if op == 'insert': continue
        if op == 'delete': raise SystemExit(f"{l['id']}: \"{' '.join(cap[i1:i2])}\" ada di caption tapi tidak diucapkan")
        for n, c in enumerate(cap[i1:i2]):
            if i2 - i1 == j2 - j1: s, e = sw[j1 + n][1:]  # same count: one spoken word per caption word
            else: s0, e0 = sw[j1][1], sw[j2 - 1][2]; q = (e0 - s0) / (i2 - i1); s, e = s0 + n * q, s0 + (n + 1) * q
            words.append({'text': c, 'start': round(t + s, 3), 'end': round(t + e, 3), 'line': l['id']})
    lines.append({'id': l['id'], 'voice': l.get('voice'), 'start': round(t, 3), 'end': round(t + len(a) / SR, 3), 'take': f}); out += [a, np.zeros(int(l['gap'] * SR), 'float32')]; t += len(a) / SR + l['gap']
w = np.concatenate(out); sf.write('vo/vo.wav', w, SR)
json.dump({'duration': round(len(w) / SR, 3), 'lines': lines, 'words': words}, open('audio_meta.json', 'w'), indent=1, ensure_ascii=False)
print('durasi', round(len(w) / SR, 2), '| kata', len(words), '| kata/dtk', round(len(words) / (len(w) / SR), 2), '| jeda dipotong', round(trimmed, 1), 'dtk')
