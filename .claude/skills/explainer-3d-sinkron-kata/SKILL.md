---
name: explainer-3d-sinkron-kata
description: Bikin video explainer 9:16 (45-80 detik) dengan dunia 3D Three.js, suara gratis VoxCPM2, bukti berita asli, dan visual yang muncul pas katanya diucapkan, sampai jadi MP4. Pakai saat user minta video bahaya sehari-hari, kasus nyata, tips keselamatan, "bikin kayak video glamping", atau explainer gaya Hanif versi 3D.
---

# Explainer 3D sinkron kata

Suara dibuat dulu. Waktu tiap kata jadi timeline untuk gambar, teks, caption, dan efek suara. `template/` adalah proyek 12 detik yang langsung bisa dirender. Contoh penuh 95 detik ada di `glamping-co/` di repo hadijayyy/reels-video.

Tiru metodenya, jangan kontennya. Script, model 3D, dan gambar harus orisinal.

## Tanya dulu

Topik (atau minta user pilih dari 3 hasil riset), tujuan (views, followers, jualan), suara, dan nama akun. Yang sudah disebut user jangan ditanya lagi.

## Mulai

```bash
cp -r .claude/skills/explainer-3d-sinkron-kata/template NAMA-VIDEO && cd NAMA-VIDEO
VENV_DIR=/folder/bersama ./setup.sh   # sekali saja, mengunduh beberapa GB, lalu export VOX dan ASR dari hasilnya
```

Butuh Node, ffmpeg, Python 3, dan Playwright + Chromium. Jalankan dari sesi yang boleh mengakses npm, PyPI, download.pytorch.org, dan Hugging Face.

## Alur

1. **Riset.** Cari kejadian nyata terbaru di Indonesia. Buka sumber asli untuk tiap klaim: polisi, kementerian, media besar, jurnal. Ringkasan hasil pencarian belum dihitung sebagai bukti. Klaim yang tidak terbukti dibuang. Dugaan tetap ditulis "diduga".
2. **Script** di `script.json`: `id`, `text` (caption), `say` (ucapan, angka ditulis sebagai kata), `gap` (jeda setelahnya). Langkah pertama harus ber-`id` `t1`. Minta user cek script sebelum lanjut kalau dia ingin ikut menentukan.
3. **Rencana adegan.** Tabel singkat sebelum koding: kata pemicu, gambar, teks. Satu adegan satu objek utama. Tulis `src/main.js` selagi suara direkam (langkah 5 bisa jalan di background).
4. **Pakai set yang sudah ada.** `src/world-kit.js` berisi lapangan, rumah + garasi, ruangan tertutup, masjid, ruko, sel darah, plus genset, HP, orang tidur, kipas, kabel, dan gas. Impor itu dulu, tambah benda baru di file yang sama hanya kalau perlu. Contoh pemakaian: `genset-co/src/main.js`. Di `src/sets-outdoor.js` ada potongan sumur, motor matic di turunan, kopling mesin dan roda, pantai dengan arus balik, serta orang yang bisa berdiri, duduk, memanjat, dan berenang. Contohnya `sumur-loop/`, `matic-loop/`, `pantai-loop/`. Di `src/sets-city.js` ada sawah saat badai (pohon, gubuk, rumah, mobil, petir, arus di tanah), truk (kursi sopir, titik buta, spion, belok lebar), gedung enam lantai yang dipotong (asap, api, tangga, pintu), sel baterai, dan ruang tengah malam hari. Daftar parameternya ada di atas `update()`. Contohnya `petir-90/`, `truk-90/`, `baterai-90/`.
5. **`./make.sh`** di background. Satu perintah: merekam semua kalimat sekaligus, mencek transkrip, mengulang yang lemah, mengunci waktu kata, lint, dan membuat `out/draft.mp4` (540p). Kalau dijalankan lagi, hanya kalimat yang berubah yang direkam.
6. **Cek murah dulu.** `./build.sh check` sampai lint bersih, lalu `./sheet.sh out/sheet.jpg` (beberapa detik) dan lihat gambarnya sendiri.
7. **Render.** `./build.sh` di background, sekali saja di akhir. Untuk melihat tempo pakai `./build.sh draft`.
8. **Cek hasil.** `./qa.sh`, buka `out/qa.jpg`. Bagian yang salah dirender ulang saja: `./build.sh patch 4.2 5.1`.
9. **Kirim** MP4 dan `CAPTION.md` (caption, sumber tiap klaim, catatan posting).

Waktu mesin terukur (video 90 detik, CPU 4 core): suara sampai draft sekitar 4 menit, render final sekitar 2,5 menit, contact sheet 6 detik, patch pendek belasan detik.

Jangan jalankan VoxCPM2 bersamaan dengan proses torch lain atau render. CPU-nya rebutan dan bisa macet.

## Struktur script

| Detik | Isi | Kenapa |
|---|---|---|
| 0 | Teks besar berisi klaim paling mengejutkan | Frame pertama harus menghentikan scroll |
| 0-4 | "Lo" ada di situasinya, lalu refleksnya dibilang salah | Pola dua reel Hanif yang paling ramai |
| 4-12 | Kasus nyata + potongan berita | Bukti sebelum penjelasan |
| 12-25 | Mekanisme, satu gambar yang tidak bisa difoto | |
| maks 30 | Langkah pertama (`t1`) | Manfaatnya jangan telat |
| tengah | 3 langkah, plus satu pertanyaan yang ditahan | |
| akhir | Jawaban pertanyaan, lalu "kirim ke [orang tertentu]" | Alasan nonton sampai habis dan share |

Kalimat pendek, bahasa sehari-hari, sekitar 2,8 sampai 3 kata per detik. Total 60 sampai 80 detik lebih aman daripada 95.

### Alternatif: rantai pertanyaan (45-60 detik)

Cocok kalau kasusnya punya misteri. Tiap jawaban memancing pertanyaan baru, dan suara kedua mengucapkan pertanyaan penonton. Penyebabnya baru disebut di tengah, tips singkat menyusul. Semua pertanyaan soal keselamatan harus terjawab. Contoh lengkap: `genset-co-loop/`, `sumur-loop/`, `matic-loop/`, `pantai-loop/`. Belum ada data retention yang membuktikan pola ini lebih baik.

- `config.json`: `"format": "loop"` dan `"voices": {"q": {"ref": "vo/ref-voice-q.wav", "style": "(penasaran, nada bertanya)"}}`.
- `script.json`: tambahkan `"voice": "q"` di baris pertanyaan. Caption-nya otomatis jadi balon chat.
- Lint menolak jarak antar pertanyaan di atas 9 detik. Aturan langkah pertama `t1` tidak dicek di format ini.
- Kalimat tanya satu atau dua kata sering salah baca. Pakai minimal dua kata yang jelas, misalnya "Mesinnya apa?".

### Versi 90-110 detik

Pakai skill [`explainer-3d-kuis-90-detik`](../explainer-3d-kuis-90-detik/SKILL.md): satu pertanyaan besar ditahan di layar, kuis, dan dua suara. Mesinnya template ini juga.

### Gaya "cek dulu" dengan presenter (60-70 detik)

Untuk topik tips dan checklist, terutama kerja dan karir. Contoh lengkap: `kontrak-cek/`, `ktp-cek/`, `cv-cek/`. Datanya di `riset/analisis-reel-interview-palsu.md`.

- Hook 3D 7-10 detik, lalu latar gelap dengan presenter kartun. `src/office.js` berisi kantor, empat orang berekspresi, brankas, laptop, HP, robot, KTP, dan tumpukan CV: `import { createWorld } from './office.js'`. Ada juga `clones` (lima kembaran), `crowd`, `kid`, `teen`, lima HP bergambar (`phones`), piala, mic, pulpen, dan jalan kota (`street: true`). Contoh pakainya: `isinya-lu-semua/`.
- `src/flat.js`: `flat(detik)` ganti tampilan 2D (dihitung potongan, maks 4,5 detik), `step(1, 4, 'SIMPEN', 'IJAZAH LU.', [t, t, t], akhir)`, `board(...)` teks dan daftar, `art(...)` kertas atau kartu, `comment(...)`, `outro(...)`, dan `host([[detik, { x, y, s, l, r, face }], ...])` untuk presenter. Mulutnya ikut volume suara.
- Di `config.json`: `"brand": "cek dulu"`, `"t1_max": 12`, `"tail": 0.7`.
- Pertanyaan komentar di tengah, bukan di akhir. Hook menjanjikan satu hal yang baru dijawab di langkah keempat. Tanpa rekap.
- Kamera 3D: teks di atas, jadi wajah harus di tengah layar. Arahkan kamera sedikit di atas kepala, jarak minimal 1,2 meter.

## API engine

```js
T('h2', 'gasnya')  T('a3', 'baterai', 1)  E('h2', 'masuk')  // angka = kata yang sama ke berapa, mulai 0; detik kata mulai / selesai. Kata hilang = build berhenti
beat(T('h2'), cam(x,y,z, lx,ly,lz, fov), cam(...), (t, s) => ({ gas: S(s, s + 1, t) }), { dim: .6 })
const q = scene(T('h2'), T('t1'), `<div class="c big r" style="top:290px" id="a">TETAP MASUK</div>`)
hold(q('#hook'))                         // teks hook, sudah tampil di frame pertama
slam(q('#a'), T('h2', 'masuk'))          // kata kunci. pop = label, rise = teks biasa
mark(q('#hl'), t)  ken(q('.card'), s, e) // stabilo di screenshot, zoom pelan supaya kartu tidak beku
draw(q('#x'), t)                         // X() merah = salah, OK() hijau = benar (argumen ketiga false)
meter(clock, [[.1, 1320], [T('c1'), 1800]], { min: 1320, step: 5 })  // penanda progres
steps([T('t1'), T('t2'), T('t3'), T('p1')])                          // bar langkah
show(s, e, [['big', 'TEKS', T('a1'), T('a1', 'lalu'), { c: 'r', size: 120 }], ['tag', 'LABEL', t, 0, { top: 550 }]])  // beberapa teks bergantian
proof(s, e, 'berita.png', 320, 'detikNews · Des 2026', [[x, y, w, h, t]])  // potongan judul + stabilo
pin('KENAPA KAKINYA?', t, tJawab, 'TERJAWAB')  quiz(e, [['Pilihan', t], …], tJawab, nomorBenar)
```

Kelas teks: `big`, `mid`, `tag`, `card`, `hl`, `src`; warna `a` kuning, `r` merah, `g` hijau. Isi penting di y 160 sampai 1340. Caption di y 1352.

`config.json`: nama file, judul, akun, gaya suara, `music_mute` (id baris yang musiknya dimatikan, cocok untuk kalimat paling berat), `numbers_ok` (angka di layar yang memang tidak diucapkan).

## Yang ditahan lint

Frame pertama tanpa teks besar, potongan pertama lewat 2 detik, tidak ada penanda progres sebelum detik ke-5, `t1` lewat 30 detik, satu adegan 3D lebih dari 4,5 detik, lebih dari 1,9 detik tanpa visual baru, jeda suara di atas 0,62 detik, angka di layar yang tidak diucapkan, dan teks yang keluar batas. Perbaiki videonya, jangan longgarkan batasnya.

## Jebakan

- `world.js` buatan sendiri: pakai `MeshLambertMaterial`, bukan `MeshStandardMaterial`. Untuk benda doff hasilnya mirip dan rendernya jauh lebih ringan di CPU.
- Kalau `beginFrame` gagal, `render.mjs` otomatis pindah ke cara biasa. Paksa dengan `SLOW=1`.
- Kamera di dalam ruangan gampang menembus dinding dan hasilnya layar polos. Lint tidak menangkap ini, jadi lihat contact sheet.
- `render(p)` di `world.js` harus murni dari parameternya. Tanpa `Math.random()`, `Date.now()`, atau state antar frame.
- Sembunyikan elemen di dalam scene dengan `hide()`, jangan `visibility`.
- TTS salah baca kata serapan dan singkatan. Tulis ejaannya di `say`: "glemping", "pe pe em".
- Potong jeda, jangan percepat suara.
- `meter` dengan angka ppm atau rupiah butuh sumber untuk nilainya. Kalau tidak ada, pakai jam atau hitungan langkah.

## Etika dan laporan

- Tanpa nama, foto, atau wajah korban. Sumber ditulis kecil di layar.
- **Nada suara diukur, bukan dipercaya dari label.** Sampel lama berlabel "pria tegas" ternyata 235 Hz, nada suara cewek, dan tiga belas video terlanjur pakai itu. `pitch_hz` di `config.json` menolak take di luar rentang: pria `[85, 170]`, wanita `[165, 300]`.
- `ref-voice.wav` suara pria sintetis, sekitar 122 Hz. Jangan ganti dengan rekaman orang tanpa izinnya. Suara baru: `$VOX make_vo.py design 11 "(Wanita muda Indonesia, suara jernih, ngobrol santai)"`.
- Claude tidak bisa mendengar audio. Bilang terus terang dan minta user cek intonasi serta efek suara.
- Ingatkan user menyalakan label AI. Jangan posting tanpa persetujuannya.
