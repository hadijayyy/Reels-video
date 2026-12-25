---
name: explainer-3d-kuis-90-detik
description: Bikin video 3D 9:16 berdurasi 90-110 detik dengan satu pertanyaan besar yang ditahan di layar, kuis "tebak dulu", dan dua suara (narator + penonton), dari riset kasus nyata sampai MP4 dan caption. Pakai saat user minta video minimal 90 detik, "versi upgrade", video kuis, open loop versi panjang, atau "kayak video petir, truk, baterai". Untuk video 45-80 detik pakai explainer-3d-sinkron-kata.
---

# Explainer 3D dengan kuis, 90-110 detik

Contoh jadi: `petir-90/`, `truk-90/`, `baterai-90/` di repo ini. Mesin render, suara, dan dunia 3D-nya memakai `../explainer-3d-sinkron-kata/template`, jadi kedua folder skill harus ada. Baca juga SKILL.md skill itu untuk API engine, pemasangan alat, dan jebakan teknis.

Belum ada data retention yang membuktikan format ini lebih baik dari versi 50 detik. Jangan menjanjikan angka.

## Alur

1. **Pilih topik.** Kejadian nyata terbaru di Indonesia, dengan refleks sehari-hari yang ternyata salah. Kalau user minta beberapa video, topiknya harus beda satu sama lain dan beda dari folder yang sudah ada.
2. **Riset.** Buka sumber asli untuk tiap klaim. Dugaan tetap ditulis "diduga". Saran keselamatan dicek dua arah: cari juga sumber atau kejadian yang membantahnya. Yang tidak terbukti dibuang.
3. **Tulis naskah** sebagai teks biasa. Mulai dari `contoh-naskah.txt`, lalu `python3 scripts/naskah.py cek naskah.txt` sampai bersih. Ini gratis, sedangkan rekam ulang makan menit.
4. **Buat proyek** dari akar repo: `python3 .claude/skills/explainer-3d-kuis-90-detik/scripts/naskah.py buat NAMA-90 naskah.txt`. Hasilnya folder lengkap dengan `src/main.js` awal.
5. **Rekam suara:** `cd NAMA-90 && $VOX make_vo.py && $VOX align.py`. Cara memasang `VOX` dan `ASR` ada di skill sebelah (`setup.sh`). Jangan jalankan bersamaan dengan render.
6. **Bangun adegan** di `src/main.js` selagi suara direkam. File awalnya cuma satu gambar lebar per baris, jadi lint pasti menolak sampai tiap adegan punya kamera sendiri dan dipecah.
7. **Cek:** `node build.mjs && node render.mjs cues && $ASR lint.py`, lalu `./sheet.sh out/sheet.jpg` dan lihat gambarnya.
8. **Render:** `./build.sh && ./qa.sh` di background. Buka `out/qa.jpg` dan baca transkripnya baris demi baris. Kata penting yang terdengar lain direkam ulang: ubah kalimatnya di `script.json`, ulangi langkah 5, lalu render penuh karena semua waktu bergeser.
9. **Kirim** MP4, `CAPTION.md` (caption, teks cover, tabel klaim dan sumber, hal yang perlu dijaga), dan `README.md`. Sebutkan detik yang perlu didengar user, karena Claude tidak bisa mendengar audio. Ingatkan label AI. Jangan posting tanpa persetujuan user.

Beberapa video sekaligus: rekam dan render bergantian, jangan paralel. CPU-nya rebutan.

## Format naskah

```
# nama: di-sebelah-kiri-truk
# judul: Dikira aman: Lampu merah
# akun: @ryanhadiii
# buka: h3
# jawab: a12
# kuis: a4
# hening: a10

h1||.14|Lampu merah. Lo berhenti di sebelah kiri truk.
q1|q|.18|Masa segede gue nggak kelihatan?
a8||.22|Juni 2026, lampu merah Cengkareng.|Juni dua ribu dua puluh enam, lampu merah Cengkareng.
```

`nama` jadi nama file MP4. `buka`, `jawab`, dan `kuis` menunjuk id baris yang membuka pertanyaan besar, menjawabnya, dan membacakan pilihan kuis. `hening` (boleh kosong) mematikan musik di baris paling berat.

Kolomnya: id, suara (kosong = narator, `q` = penonton), jeda, teks caption, ucapan kalau beda. Tambahan opsional: `# minimal: 90` dan `# angka: 5` untuk angka yang tampil di layar tapi diucapkan sebagai kata.

## Urutan cerita

| Detik | Isi |
|---|---|
| 0-5 | Situasi atau fakta paling ganjil, teks besar sudah ada di frame pertama |
| 5-12 | Suara penonton bertanya, lalu kasusnya dengan potongan judul berita |
| sebelum 35 | **Pertanyaan besar dibuka**, tertulis di layar lewat `pin()` |
| 28-55 | **Kuis**: tiga pilihan, penonton menebak salah, narator menjawab dengan alasan |
| 38-75 | **Pertanyaan besar dijawab**, dengan gambar yang tidak bisa difoto |
| sisanya | Yang harus dilakukan, tiap tips dipancing satu pertanyaan |
| akhir | "Kirim ini ke [orang tertentu]" |

Kuis boleh sebelum atau sesudah jawaban besar. Kasusnya juga boleh di tengah, seperti di `truk-90`.

Patokan dari tiga video itu: 264 sampai 284 kata, 30 sampai 32 baris, 11 sampai 13 pertanyaan, 56 sampai 59 adegan 3D, durasi 104 sampai 109 detik.

- Jarak antar pertanyaan maksimal 13 detik. Kalau lewat, selipkan pertanyaan penonton, jangan naikkan batasnya.
- Pertanyaan penonton minimal dua kata dan memang akan ditanyakan orang. Jawabannya langsung, baru alasannya.
- Pilihan salah di kuis harus masuk akal, dan jawaban benarnya punya sumber.
- Semua pertanyaan keselamatan harus terjawab di dalam video.

## Pola di main.js

```js
pin('CARA CEK 1 DETIK?', T('h3', 'nanti'), T('a12', 'muka'), 'LIHAT MUKANYA');     // buka, jawab, teks setelah terjawab
quiz(T('a5', 'cuma'), [['1 motor', T('a4', 'sopirnya')], ['3 motor', T('a4', 'bisa')], ['5 motor', T('a4', 'lihat')]], T('a5'), 0);  // selesai, pilihan + detik muncul, detik jawaban, nomor yang benar mulai 0
proof(T('a8'), T('a8', 'seorang'), 'truk.png', 320, 'Metro TV · Juni 2026', [[360, 122, 473, 76, T('a8', '2026')]]);  // potongan judul + stabilo
```

Kata yang awalannya sama bisa salah tangkap ("Baterainya" juga cocok dengan `'baterai'`). Pakai argumen ketiga: `T('a3', 'baterai', 1)`. Untuk tahu detik sebuah kata: `python3 …/scripts/naskah.py detik NAMA-90 a12:muka`.

Tempat yang sudah ada: `storm`, `truck`, `tower`, `cells`, `living` di `src/sets-city.js`, sisanya di `sets-outdoor.js` dan `world-kit.js`. Daftar parameternya di atas `update()`. Tempat baru ditambahkan di template skill sebelah, supaya video berikutnya ikut dapat.

## Batas

- Tanpa nama, foto, atau wajah korban. Kecelakaannya tidak diperlihatkan.
- Kalau hubungan sebab akibat di kasusnya belum pasti, narator harus bilang begitu.
- Angka dari negara lain disebut asalnya di layar.
