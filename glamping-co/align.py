"""Join the chosen takes with the script's pauses and force-align every word.
Writes vo/vo.wav (48 kHz) and audio_meta.json."""
import json, re, difflib, sys
import numpy as np, soundfile as sf, torch
torch.set_num_threads(4)
import torchaudio, torchaudio.functional as F
rep = json.load(open('vo/asr_report.json')); pick = json.load(open('vo/pick.json')) if len(sys.argv) > 1 else {}
B = torchaudio.pipelines.MMS_FA; model = B.get_model(with_star=False).eval(); D = B.get_dict(star=None); SR = 48000
clean = lambda w: re.sub(r"[^a-z']", '', w.lower())
out, words, lines, t = [], [], [], 0.0
for l in json.load(open('script.json')):
    f = pick.get(l['id']) or rep[l['id']][0]['file']; a, sr = sf.read('vo/takes/' + f, dtype='float32'); assert sr == SR
    env = np.sqrt(np.convolve(a ** 2, np.ones(480) / 480, 'same')); on = np.where(env > .012 * max(1, 1))[0]; a = a[max(0, on[0] - 960):on[-1] + 2400].copy()
    a[:240] *= np.linspace(0, 1, 240); a[-1200:] *= np.linspace(1, 0, 1200)
    v = a[np.abs(a) > .02]; a *= .11 / np.sqrt((v ** 2).mean())
    say = [w for w in l.get('say', l['text']).split() if clean(w)]
    w16 = torchaudio.functional.resample(torch.tensor(a)[None], SR, 16000)
    with torch.inference_mode(): em, _ = model(w16)
    em = torch.log_softmax(em, -1); toks = [[D[c] for c in clean(w)] for w in say]
    al, sc = F.forced_align(em, torch.tensor([[x for y in toks for x in y]], dtype=torch.int32), blank=0); sp = F.merge_tokens(al[0], sc[0].exp()); k = w16.shape[1] / em.shape[1] / 16000
    sw, i = [], 0
    for w, y in zip(say, toks): s = sp[i:i + len(y)]; i += len(y); sw.append([clean(w), s[0].start * k, s[-1].end * k])
    # cap pauses inside the line (never speed the voice up)
    MAX, x = .27, np.linspace(0, 1, 480, dtype='float32'); cut = 0.0
    for q in range(1, len(sw)):
        g0, g1 = sw[q - 1][2], sw[q][1]
        lim = MAX + (.08 if re.search(r'[.?]$', say[q - 1]) else 0)
        if g1 - g0 > lim:
            d = g1 - g0 - lim; c0 = int((g0 + lim * .55) * SR); c1 = c0 + int(d * SR)
            a = np.concatenate([a[:c0 - 480], a[c0 - 480:c0] * (1 - x) + a[c1 - 480:c1] * x, a[c1:]])
            for r in sw[q:]: r[1] -= d; r[2] -= d
            cut += d
    trimmed = globals().get('trimmed', 0) + cut
    a0, a1 = max(0, int((sw[0][1] - .06) * SR)), int((sw[-1][2] + .12) * SR); a = a[a0:a1].copy(); a[:480] *= np.linspace(0, 1, len(a[:480])); a[-3000:] *= np.linspace(1, 0, 3000)
    for r in sw: r[1] -= a0 / SR; r[2] -= a0 / SR
    cap = l['text'].split(); A, C = [w[0] for w in sw], [clean(c) or re.sub(r'\D', '', c) for c in cap]
    A = ['glamping' if x == 'glemping' else x for x in A]
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, C, A, autojunk=False).get_opcodes():
        for n, c in enumerate(cap[i1:i2]):
            if op == 'equal': s, e = sw[j1 + n][1:]
            else: s0, e0 = sw[j1][1], sw[j2 - 1][2]; q = (e0 - s0) / (i2 - i1); s, e = s0 + n * q, s0 + (n + 1) * q
            words.append({'text': c, 'start': round(t + s, 3), 'end': round(t + e, 3), 'line': l['id']})
    lines.append({'id': l['id'], 'start': round(t, 3), 'end': round(t + len(a) / SR, 3), 'take': f}); out += [a, np.zeros(int(l['gap'] * SR), 'float32')]; t += len(a) / SR + l['gap']
w = np.concatenate(out); sf.write('vo/vo.wav', w, SR)
json.dump({'duration': round(len(w) / SR, 3), 'lines': lines, 'words': words}, open('audio_meta.json', 'w'), indent=1, ensure_ascii=False)
g = [(round(b['start'] - a['end'], 2), a['text'], b['text']) for a, b in zip(words, words[1:])]
print('jeda dipotong', round(trimmed, 1), 'dtk'); print('durasi', len(w) / SR, 'kata', len(words), 'jeda terpanjang', sorted(g, reverse=True)[:8])
