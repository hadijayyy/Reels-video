"""Fail the build on the things that lose viewers."""
import json, re, sys
c, m = json.load(open('cues.json')), json.load(open('audio_meta.json')); bad = []
h = [0] + c['hits'] + [c['dur']]
bad += [f'{b - a:.2f} dtk tanpa visual baru di {a:.1f}' for a, b in zip(h, h[1:]) if b - a > 1.9]
W = m['words']; bad += [f"jeda {b['start'] - a['end']:.2f} dtk setelah \"{a['text']}\"" for a, b in zip(W, W[1:]) if b['start'] - a['end'] > .62]
if c['dur'] > 179: bad.append('lebih dari 2:59')
if c['beats'][1] > 2: bad.append('potongan pertama lewat 2 detik')
said = ' '.join(w['text'] for w in W).lower(); src = open('src/main.js').read().split('// ---------- 2D overlays')[1]
src = re.sub(r'(top|left|width|height|font-size|padding|margin|right|bottom)\s*:[^;"\']*', '', src); shown = set()
for t in re.findall(r'>([^<>`${}]+)<', src): shown |= set(re.findall(r'\d[\d.]*', t))
# clock props, source dates, list numbers and synonyms spoken as words are fine
ok = {'22.00', '06.00', '16', '15', '12', '2025', '1', '2', '3', '4', '0'}
bad += [f'angka di layar tidak diucapkan: {n}' for n in shown - ok if n.strip('.') not in said]
print('\n'.join('LINT ' + b for b in bad) or 'lint bersih'); print('durasi', c['dur'], '| adegan 3D', len(c['beats']), '| visual baru', len(c['hits'])); sys.exit(bool(bad))
