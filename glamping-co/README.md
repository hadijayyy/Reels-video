# Gas maut di glamping

Explainer 9:16 yang seluruhnya dibuat dari kode, memakai metode di [artikel Hanif](https://x.com/hanifproduktif/status/2100079222513631272): suara dulu, lalu waktu tiap kata jadi timeline. Script, karakter, dan gambarnya orisinal.

## Render ulang

```bash
./build.sh   # butuh Node, ffmpeg, Playwright + Chromium, Python dengan numpy dan soundfile
```

## Ganti kalimat

Teks ada di `script.json` (`text` untuk caption, `say` untuk ucapan). Setelah diubah:

```bash
python make_vo.py vo/ref-voice.wav 11 h1 h2   # VoxCPM2, gratis, sekitar 4 detik per 1 detik suara di CPU 4 core
python pick_takes.py                          # Whisper memilih take yang paling cocok dengan script
python align.py                               # waktu per kata, jeda panjang dipotong
./build.sh
```

`vo/takes/` tidak ikut disimpan di git, jadi `align.py` butuh semua baris dibuat ulang dulu.

Visual dikunci ke kata lewat `T('h2', 'tungku')` di `src/main.js`. Kalau katanya hilang dari script, build berhenti dengan pesan error.

| File | Isi |
|---|---|
| `src/world.js` | Dunia 3D (Three.js): tenda, tungku, gas, sel darah, kamar mandi |
| `src/main.js` | Adegan, teks, caption, isyarat efek suara |
| `make_audio.py` | Efek suara dan musik, dibuat dengan numpy |
| `lint.py` | Menggagalkan build kalau ada bagian tanpa visual baru lebih dari 1,9 detik, jeda suara lebih dari 0,62 detik, atau angka di layar yang tidak diucapkan |
