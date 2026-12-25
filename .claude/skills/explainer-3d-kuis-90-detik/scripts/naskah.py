#!/usr/bin/env python3
"""Check a 90-110 s quiz script before recording, then turn it into a project.
naskah.py cek NASKAH.txt            structure, estimated length, risky wording
naskah.py buat FOLDER NASKAH.txt    same check, then FOLDER with script.json, config.json and a starter src/main.js
naskah.py detik FOLDER a12:muka     second a word is spoken in FOLDER (after recording)
Script lines: id|voice|pause|caption|spoken text (optional). Voice is empty (narrator) or q (viewer). Settings start with '#'."""
import json, re, shutil, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; BASE = HERE.parents[1] / 'explainer-3d-sinkron-kata' / 'template'
RATE, TAIL = 2.7, 1.5  # spoken words per second including pauses, and the silent end: measured on petir-90, truk-90, baterai-90

def read(f):
    head, L = {}, []
    for n, r in enumerate(Path(f).read_text(encoding='utf8').splitlines(), 1):
        if not r.strip(): continue
        if r.startswith('#'):
            k, sep, v = r[1:].partition(':')
            if sep: head[k.strip()] = v.strip()
            continue
        p = [x.strip() for x in r.split('|')]
        if len(p) not in (4, 5) or p[1] not in ('', 'q'): sys.exit(f'baris {n}: formatnya id|q atau kosong|jeda|teks|ucapan')
        try: gap = float(p[2])
        except ValueError: sys.exit(f'baris {n}: jeda harus angka, misalnya .2')
        L.append(dict(id=p[0], text=p[3], gap=gap, **({'voice': 'q'} if p[1] else {}), **({'say': p[4]} if len(p) > 4 and p[4] else {})))
    for k in ('nama', 'judul', 'akun', 'buka', 'jawab', 'kuis'):
        if not head.get(k): sys.exit(f'tambahkan baris "# {k}: ..."')
    if not re.fullmatch(r'[a-z0-9-]+', head['nama']): sys.exit('nama: huruf kecil, angka, dan tanda hubung saja')
    return head, L

def check(head, L):
    bad, at, t = [], {}, 0
    for l in L:
        if l['id'] in at: bad.append(f"id dobel: {l['id']}")
        at[l['id']] = t; l['_t'] = t; t += len(l.get('say', l['text']).split()) / RATE
    dur = t + TAIL; lo = float(head.get('minimal', 90)); q = [0] + [l['_t'] for l in L if l.get('voice')]
    if dur < lo + 3: bad.append(f'perkiraan {dur:.0f} dtk, terlalu dekat atau di bawah minimal {lo:.0f}. Tambah isi, jangan panjangkan jeda')
    if dur > 115: bad.append(f'perkiraan {dur:.0f} dtk, kepanjangan')
    bad += [f'{b - a:.0f} dtk tanpa pertanyaan mulai detik {a:.0f} (maks 13)' for a, b in zip(q, q[1:] + [t]) if b - a > 13]
    if len(q) < 11: bad.append(f'baru {len(q) - 1} baris suara kedua, minimal 10')
    for k in ('buka', 'jawab', 'kuis'):
        if head[k] not in at: sys.exit(f"{k}: id {head[k]} tidak ada di naskah")
    b, j = at[head['buka']], at[head['jawab']]
    if b > 35: bad.append(f'pertanyaan besar baru dibuka di detik {b:.0f} (maks 35)')
    if j < 38: bad.append(f'pertanyaan besar sudah dijawab di detik {j:.0f} (minimal 38)')
    ids = [l['id'] for l in L]; k = ids.index(head['kuis'])
    if k + 2 >= len(L) or not L[k + 1].get('voice') or L[k + 2].get('voice'): bad.append('setelah baris kuis harus ada tebakan suara kedua, lalu jawaban narator')
    for l in L:
        s = l.get('say', l['text'])
        if re.search(r'\d', s): bad.append(f"{l['id']}: tulis angkanya sebagai kata di kolom ucapan")
        if '—' in l['text'] + s: bad.append(f"{l['id']}: ada em dash")
        if l.get('voice') and len(s.split()) < 2: bad.append(f"{l['id']}: pertanyaan satu kata sering salah baca, pakai minimal dua")
        bad += [f"{l['id']}: kalimat {len(x.split())} kata, pecah" for x in re.split(r'(?<=[.?!])\s+', s) if len(x.split()) > 18]
    print('\n'.join('NASKAH ' + x for x in bad) or 'naskah bersih')
    print(f'perkiraan {dur:.0f} dtk | {len(L)} baris | {len(q) - 1} pertanyaan | ditahan dari detik {b:.0f} sampai {j:.0f} | kuis di {at[head["kuis"]]:.0f}')
    for l in L: del l['_t']
    return not bad

def make(out, head, L):
    out = Path(out)
    if out.exists(): sys.exit(f'{out} sudah ada, pakai nama lain')
    if not BASE.is_dir(): sys.exit(f'butuh skill explainer-3d-sinkron-kata di {BASE.parent}')
    shutil.copytree(BASE, out, ignore=shutil.ignore_patterns('__pycache__', 'node_modules', 'out', 'dist'))
    shutil.copy(HERE.parent / 'assets/ref-voice-q.wav', out / 'vo'); dump = lambda f, d: (out / f).write_text(json.dumps(d, indent=1, ensure_ascii=False) + '\n', encoding='utf8')
    nums = sorted({n.strip('.') for l in L for n in re.findall(r'\d[\d.]*', l['text'])} | {x.strip() for x in head.get('angka', '').split(',') if x.strip()})
    dump('script.json', L)
    dump('config.json', {'name': head['nama'], 'title': head['judul'], 'handle': head['akun'], 'format': 'loop', 'min_sec': float(head.get('minimal', 90)), 'question_gap': 13,
        'style': '(suara pria, cerita pelan tapi tegang, serius, ngobrol santai)', 'pitch_hz': [85, 170], 'voices': {'q': {'ref': 'vo/ref-voice-q.wav', 'style': '(penasaran, nada bertanya, ngobrol santai)', 'pitch_hz': [165, 300]}},
        'music_mute': [x.strip() for x in head.get('hening', '').split(',') if x.strip()], 'wind': .05, 'numbers_ok': nums})
    js = json.dumps; a = L[[l['id'] for l in L].index(head['kuis']) + 2]['id']; qs = [l['id'] for l in L if l.get('voice')]
    (out / 'src/main.js').write_text('\n'.join([f"// {head['judul']}. Starter: one wide shot per line. Give every beat its own camera and split it until lint is clean.",
        "import { T, E, DUR, S, lerp, hits, snd, beat, cam, scene, show, proof, quiz, pin, steps, start } from './engine.js';", "import { createWorld } from './world-kit.js';", '',
        "const w = (o = {}) => ({ set: 'storm', ...o }), A = cam(0, 3, 14, 0, 2, 0, 46), B = cam(0, 2.8, 12, 0, 2, 0, 46);", '', '// ---------- 3D ----------',
        *[f"beat({f'T({js(l['id'])})' if i else 0}, A, B, (t, s) => w());  // {l['text']}" for i, l in enumerate(L)], f"for (const q of {js(qs)}) snd('pop', T(q), .9);", '', '// ---------- text ----------',
        f"show(0, T({js(L[1]['id'])}), [['big', 'TEKS HOOK', 0, 0, {{ size: 124 }}]]);", f"pin('PERTANYAAN BESAR?', T({js(head['buka'])}), T({js(head['jawab'])}), 'TERJAWAB');",
        f"quiz(E({js(a)}), [['Pilihan satu', T({js(head['kuis'])})], ['Pilihan dua', T({js(head['kuis'])}) + .5], ['Pilihan tiga', T({js(head['kuis'])}) + 1]], T({js(a)}), 0);  // last number: index of the right answer",
        f"steps([.02, T({js(head['buka'])}), T({js(head['kuis'])}), T({js(head['jawab'])}), DUR]);", 'start(createWorld);', '']), encoding='utf8')
    print('dibuat:', out)

def when(d, spots):
    m = json.loads((Path(d) / 'audio_meta.json').read_text(encoding='utf8'))
    for s in spots:
        i, _, k = s.partition(':'); w = next((w for w in m['words'] if w['line'] == i and re.sub(r'[^\w-]', '', w['text'].lower()).startswith(k.lower())), None)
        print(s, round(w['start'] + .12, 1) if w else 'tidak ketemu')

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) == 2 and a[0] == 'cek': sys.exit(not check(*read(a[1])))
    elif len(a) == 3 and a[0] == 'buat':
        h, L = read(a[2]); check(h, L) or sys.exit('perbaiki naskahnya dulu'); make(a[1], h, L)
    elif len(a) > 2 and a[0] == 'detik': when(a[1], a[2:])
    else: sys.exit(__doc__)
