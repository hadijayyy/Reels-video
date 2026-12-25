"""Fail the build on the things that lose viewers."""
import json, re, sys
c, m, cfg = (json.load(open(f)) for f in ('cues.json', 'audio_meta.json', 'config.json')); bad = []; dur = c['dur']; W = m['words']
h = [0] + c['hits'] + [dur]
bad += [f'{b - a:.2f} dtk tanpa visual baru di {a:.1f}' for a, b in zip(h, h[1:]) if b - a > 1.9]
bad += [f"jeda {b['start'] - a['end']:.2f} dtk setelah \"{a['text']}\"" for a, b in zip(W, W[1:]) if b['start'] - a['end'] > .62]
b = c['beats'] + [dur]; bad += [f'adegan 3D {y - x:.1f} dtk di {x:.1f}, pecah jadi dua' for x, y in zip(b, b[1:]) if y - x > 4.5]
if dur > 179: bad.append('lebih dari 2:59')
if dur < cfg.get('min_sec', 0): bad.append(f"durasi {dur:.1f} dtk, di bawah minimal {cfg['min_sec']:.0f}")
if b[1] > 2: bad.append(f'potongan pertama baru di {b[1]:.1f} dtk (maks 2)')
if c['firstBig'] is None or c['firstBig'] > .2: bad.append(f"teks besar pertama di {c['firstBig'] if c['firstBig'] is not None else '-'} dtk, pakai hold() supaya ada di frame pertama")
if c['progress'] is None or c['progress'] > 5: bad.append('penanda progres (meter/steps) harus muncul sebelum detik ke-5')
t1 = next((l['start'] for l in m['lines'] if l['id'] == 't1'), None)
if cfg.get('format') == 'loop':  # a chain of questions: the tips may come late, but the viewer's voice must keep asking
    q = [0] + [l['start'] for l in m['lines'] if l.get('voice')]; bad += [f'{y - x:.1f} dtk tanpa pertanyaan baru di {x:.0f}' for x, y in zip(q, q[1:]) if y - x > cfg.get('question_gap', 9)]
    if len(q) < 5: bad.append('format loop butuh minimal 4 pertanyaan')
elif t1 is None: bad.append('langkah pertama harus punya id "t1"')
elif t1 > cfg.get('t1_max', 30): bad.append(f"langkah pertama baru di {t1:.0f} dtk (maks {cfg.get('t1_max', 30)})")
said = ' '.join(w['text'] for w in W); num = lambda s: {n.strip('.') for n in re.findall(r'\d[\d.]*', s)}
bad += [f'angka di layar tidak diucapkan: {n}' for n in sorted(num(c['text']) - num(said) - set(cfg['numbers_ok']))]
bad += ['teks keluar batas: ' + x for x in c['layout']]
print('\n'.join('LINT ' + x for x in bad) or 'lint bersih'); print('durasi', round(dur, 2), '| adegan 3D', len(c['beats']), '| visual baru', len(c['hits'])); sys.exit(bool(bad))
