# Reels-video

Short vertical videos (TikTok / Reels / Shorts) built entirely in code.

| Video | Topic | Length |
|---|---|---|
| [`rupiah-rekor/rupiah-rekor-terlemah.mp4`](rupiah-rekor/rupiah-rekor-terlemah.mp4) | Rupiah hits a record low of Rp18.270/US$ (16 Nov 2026) | 44.7 s, 1080×1920, 30 fps |
| [`doctorx-bogor/doctor-x-syuting-bogor.mp4`](doctorx-bogor/doctor-x-syuting-bogor.mp4) | Viral: K-drama *Doctor X* allegedly filmed in Cariu, Bogor (17 Nov 2026). Voice: OmniVoice (VoiceStudio) | 35.3 s, 1080×1920, 30 fps |
| [`glamping-co/gas-maut-glamping.mp4`](glamping-co/gas-maut-glamping.mp4) | Carbon monoxide in glamping tents: the Posong case and three checks before sleeping (Dec 2026). Voice: VoxCPM2 | 95.4 s, 1080×1920, 30 fps |
| [`glamping-co-v2/gas-maut-glamping-v2.mp4`](glamping-co-v2/gas-maut-glamping-v2.mp4) | Version 2 of the glamping video: twist in the first frame, first tip at 24 s, running clock (Dec 2026). Voice: VoxCPM2 | 77.2 s, 1080×1920, 30 fps |
| [`genset-co/dikira-aman-genset.mp4`](genset-co/dikira-aman-genset.mp4) | Carbon monoxide from generators: the Tanah Datar blackout case and three things people think are safe (Dec 2026). Voice: VoxCPM2 | 89.8 s, 1080×1920, 30 fps |
| [`genset-co-loop/cuma-dua-yang-pulang.mp4`](genset-co-loop/cuma-dua-yang-pulang.mp4) | The same generator case told as a chain of questions, with a second voice asking for the viewer (Dec 2026). Voices: VoxCPM2 | 50.9 s, 1080×1920, 30 fps |
| [`sumur-loop/lima-orang-satu-sumur.mp4`](sumur-loop/lima-orang-satu-sumur.mp4) | Question chain: how one person in a well became five deaths, the Pamekasan case (Dec 2026). Voices: VoxCPM2 | 51.3 s, 1080×1920, 30 fps |
| [`matic-loop/rem-normal-tapi-blong.mp4`](matic-loop/rem-normal-tapi-blong.mp4) | Question chain: why scooter brakes fail on long descents (Dec 2026). Voices: VoxCPM2 | 50.7 s, 1080×1920, 30 fps |
| [`pantai-loop/laut-yang-paling-tenang.mp4`](pantai-loop/laut-yang-paling-tenang.mp4) | Question chain: rip currents and the calm gap between waves, the Parangtritis case (Dec 2026). Voices: VoxCPM2 | 50.7 s, 1080×1920, 30 fps |
| [`petir-90/dua-orang-satu-pohon.mp4`](petir-90/dua-orang-satu-pohon.mp4) | Long question chain with a quiz: two people under one tree in Jembrana, and how lightning travels through the ground (Dec 2026). Voices: VoxCPM2 | 104.7 s, 1080×1920, 30 fps |
| [`truk-90/di-sebelah-kiri-truk.mp4`](truk-90/di-sebelah-kiri-truk.mp4) | Long question chain with a quiz: truck blind spots seen from the driver's seat, the Cengkareng case (Dec 2026). Voices: VoxCPM2 | 108.9 s, 1080×1920, 30 fps |
| [`baterai-90/apinya-di-lantai-satu.mp4`](baterai-90/apinya-di-lantai-satu.mp4) | Long question chain with a quiz: lithium battery fires and rising smoke, the Kemayoran and Bekasi cases (Dec 2026). Voices: VoxCPM2 | 104.6 s, 1080×1920, 30 fps |
| [`kontrak-cek/ijazah-lu-diminta.mp4`](kontrak-cek/ijazah-lu-diminta.mp4) | "Cek dulu" series: four checks before signing a job contract under Law 27/2026 (Dec 2026). Voice: VoxCPM2, male | 65.8 s, 1080×1920, 30 fps |
| [`ktp-cek/ditolak-gara-gara-utang.mp4`](ktp-cek/ditolak-gara-gara-utang.mp4) | "Cek dulu" series: ID card photos sent with job applications and loans you never took (Dec 2026). Voice: VoxCPM2, male | 63.3 s, 1080×1920, 30 fps |
| [`cv-cek/bukan-ditolak-robot.mp4`](cv-cek/bukan-ditolak-robot.mp4) | "Cek dulu" series: why job applications get no reply (Dec 2026). Voice: VoxCPM2, male | 61.3 s, 1080×1920, 30 fps |
| [`isinya-lu-semua/isinya-lu-semua.mp4`](isinya-lu-semua/isinya-lu-semua.mp4) | "Bongkar": what the most viral videos of five personal branding accounts share (Dec 2026). Voice: VoxCPM2, male | 57.9 s, 1080×1920, 30 fps |

Each video folder holds the script (`script.json`), voiceover and music generators (`make_vo.py`, `make_audio.py`), the canvas animation (`reel.html`), the frame renderer (`render.mjs`), and `build.sh` to rebuild everything. Requires ffmpeg, Node with Playwright + Chromium, Python with numpy and gTTS. Caption, hashtags and sources are in `CAPTION.md`.

`glamping-co` uses a different pipeline (3D scenes cued to spoken words); see its own [README](glamping-co/README.md). The research behind it is in [`riset/analisis-hanifmuh.md`](riset/analisis-hanifmuh.md).

To make a new video this way, use the Claude Code skill [`explainer-3d-sinkron-kata`](.claude/skills/explainer-3d-sinkron-kata/SKILL.md). Its `template/` is a 12-second project that renders as is. For 90 to 110 second videos with a held question and a quiz, use [`explainer-3d-kuis-90-detik`](.claude/skills/explainer-3d-kuis-90-detik/SKILL.md), which builds on the same template.
