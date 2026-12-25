// Lampu merah, di sebelah kiri truk. Case: Cengkareng, 5 June 2026. The accident itself is never shown.
import { T, E, DUR, S, lerp, hits, snd, beat, cam, scene, show, proof, quiz, pin, slam, steps, start } from './engine.js';
import { createWorld } from './world-kit.js';

const tk = (o = {}) => ({ set: 'truck', day: 1, motos: [0, 0, 0, 0, 0, 0], ...o }), one = [1, 0, 0, 0, 0, 0], front = [0, 1, 1, 0, 0, 0], all = [1, 1, 1, 1, 1, 1];
const POV = [cam(.55, 2.98, -3.75, .4, 2.5, -9, 64), cam(.55, 2.98, -3.85, .3, 2.45, -9, 60)], pov = (o = {}) => tk({ driver: false, motos: all, ...o });
const TOP = [cam(0, 33, 1.3, 0, 0, 1.2, 50), cam(0, 31, 1.3, 0, 0, 1.2, 50)], MIR = [cam(-2.75, 1.45, -1.9, -1.72, 2.62, -5, 46), cam(-2.55, 1.5, -2.3, -1.68, 2.66, -5, 44)];
const TURN = cam(-3.4, 36, -7.9, -3.4, 0, -8, 48);

// ---------- 3D ----------
beat(0, cam(-4.4, 2.3, 4.4, -1.5, 1.7, -5, 50), cam(-4.0, 2.1, 3.2, -1.5, 1.7, -5, 50), () => tk({ motos: one }));
beat(T('h1', 'berhenti') - .05, cam(-5.6, 2.2, -8.6, -1.2, 1.5, -3.4, 48), cam(-5.0, 2.0, -8.0, -1.2, 1.5, -3.4, 48), () => tk({ motos: one }));
beat(T('h2'), cam(-3.9, 1.5, -6.6, -1.9, 1.05, -3.2, 44), cam(-3.6, 1.4, -6.2, -1.9, 1.05, -3.2, 44), () => tk({ motos: one }));
beat(T('h2', 'tapi'), cam(.6, 3.3, -9.6, .35, 2.6, -4, 44), cam(.5, 3.2, -8.6, .4, 2.65, -4, 44), () => tk({ motos: one }));
beat(T('q1'), cam(-3.6, 1.3, .6, -1.6, 1.5, -4.5, 50), cam(-3.3, 1.3, .0, -1.6, 1.5, -4.5, 50), () => tk({ motos: one }));
beat(T('q1', 'nggak'), cam(.6, 3.2, -9.0, .4, 2.6, -4, 40), cam(.5, 3.1, -8.4, .45, 2.65, -4, 40), () => tk({ motos: one }));
beat(T('h3'), cam(-6.6, 4.4, -12.5, -.6, 1.3, -1.5, 48), cam(-5.8, 4.0, -11.8, -.6, 1.3, -1.5, 48), t => tk({ motos: one, mark: S(T('h3'), T('h3') + .3, t) }));
beat(T('h3', 'nanti'), ...MIR, () => tk({ mring: 1 }));
beat(T('a1'), cam(5.4, 3.3, -7.6, .8, 2.5, -4, 46), cam(3.0, 3.1, -6.6, .7, 2.6, -4, 46), () => tk());
beat(T('a1', 'dari'), ...POV, () => pov());
beat(T('q2'), cam(.55, 2.98, -3.8, .1, 2.4, -9, 58), cam(.55, 2.98, -3.8, -.5, 2.4, -9, 58), () => pov());
beat(T('a2'), cam(-3.4, 1.9, -11.6, 0, 1.3, -5.4, 48), cam(-2.6, 1.8, -10.9, 0, 1.3, -5.4, 48), t => tk({ motos: front, mark: S(T('a2', 'dua') - .1, T('a2', 'dua') + .2, t) }));
beat(T('q3'), ...POV, () => pov());
beat(T('a3'), cam(2.6, 1.6, -10.6, 0, 1.1, -5.6, 46), cam(2.2, 1.6, -10.0, 0, 1.1, -5.6, 46), () => tk({ motos: front }));
beat(T('a3', 'kursinya'), cam(8.2, 2.6, -8.4, .2, 1.9, -6.6, 50), cam(7.6, 2.6, -8.0, .2, 1.9, -6.6, 50), t => tk({ motos: front, zone: [S(T('a3', 'jadi'), T('a3', 'ketutup'), t), 0, 0, 0] }));
beat(T('a3', 'bisa'), cam(5.6, 7.5, -13.5, 0, .5, -7.4, 50), cam(5.2, 7.0, -13, 0, .5, -7.4, 50), t => tk({ motos: front, zone: [.8 + .2 * Math.sin(t * 7), 0, 0, 0] }));
beat(T('a4'), cam(-9, 9, -14, 0, .5, .6, 52), cam(-7.4, 11, -13, 0, .5, 1.2, 52), t => tk({ motos: [0, 1, 2, 3, 4, 5].map(i => t > T('a4', 'sekeliling') + i * .2 ? 1 : 0) }));
beat(T('a4', 'sopirnya'), ...TOP, () => tk({ motos: all }), { dim: .35 });
beat(T('q4'), cam(.6, 3.3, -9.0, .4, 2.6, -4, 44), cam(.5, 3.2, -8.2, .45, 2.65, -4, 44), () => tk({ motos: front }), { dim: .35 });
const green = [0, 0, 0, 0, 0, 1];
beat(T('a5'), ...TOP, t => tk({ motos: all }), { dim: .25 });
beat(T('a5', 'cuma'), cam(5.2, 5.6, 25, 1.7, .4, 5, 48), cam(4.8, 5.2, 23, 1.7, .4, 5, 48), t => tk({ motos: green, mark: 1 }));
beat(T('a6'), cam(0, 31, 1.3, 0, 0, 1.2, 50), cam(0, 30, 1.3, 0, 0, 1.2, 50), t => tk({ motos: all, mark: 1 }));
{ const z = ['depan', 'belakang', 'kanan', 'kiri'].map(w => T('a6', w)); beat(z[0], cam(0, 30, 1.3, 0, 0, 1.2, 50), cam(0, 28.5, 1.8, 0, 0, 1.7, 50), t => tk({ motos: all, mark: .7, zone: z.map(s => S(s, s + .2, t)) })); beat(z[3] - .5, cam(0, 28.5, 1.8, -.6, 0, 1.7, 50), cam(-1, 27, 1.9, -1.6, 0, 1.8, 50), t => tk({ motos: all, mark: .7, zone: [.35, .35, .35, S(z[3] - .3, z[3], t) * (1.2 + .3 * Math.sin(t * 9))] })); }
beat(T('q5'), cam(-7.6, 3.4, -9.6, -2, .9, 1, 50), cam(-7.2, 3.2, -8.8, -2, .9, 1, 50), () => tk({ motos: one, zone: [0, 0, 0, 1] }));
beat(T('a7'), cam(-.4, 3.2, -9.8, .15, 2.6, -4, 44), cam(.1, 3.1, -8.4, .3, 2.65, -4, 44), () => tk());
beat(T('a7', 'kata'), cam(-7.4, 6.4, 14.5, -2.4, 0, .5, 52), cam(-7.0, 7.4, 13.4, -2.6, 0, 1, 52), t => tk({ motos: one, zone: [0, 0, 0, S(T('a7', 'kata'), T('a7', 'belasan'), t)] }));
beat(T('q6'), cam(-4.4, 2.3, 4.0, -1.5, 1.9, -5, 50), cam(-4.0, 2.1, 3.2, -1.5, 1.9, -5, 50), () => tk({ duo: [-2.05, -3.2] }), { dim: .25 });
beat(T('a8'), cam(2, 4.4, 17, 0, 2.2, 0, 48), cam(1, 4.0, 15.6, 0, 2.2, 0, 48), () => tk({ duo: [-2.05, -3.2] }), { dim: .15 });
beat(T('a8', 'seorang'), cam(-4.6, 1.5, -6.4, -2.05, 1.05, -3.2, 42), cam(-4.2, 1.4, -6.0, -2.05, 1.05, -3.2, 42), () => tk({ duo: [-2.05, -3.2] }));
beat(T('q6b'), cam(-5.2, 2.6, -8.6, -1.6, 1.3, -3.2, 48), cam(-4.8, 2.4, -8.2, -1.6, 1.3, -3.2, 48), () => tk({ duo: [-2.05, -3.2] }));
beat(T('a9'), cam(-4.6, 2.3, 4.2, -1.6, 1.9, -5, 50), cam(-4.2, 2.1, 3.4, -1.6, 1.9, -5, 50), () => tk({ duo: [-2.05, -3.2] }));
{ const g = T('a9', 'hijau'), d = t => Math.max(0, t - g - .35) ** 1.6 * 1.1; beat(T('a9', 'lampunya'), cam(.6, 3.6, -1.5, 1.0, 4.5, -8.6, 46), cam(.6, 3.7, -3.2, 1.0, 4.5, -8.6, 46), t => tk({ motos: [0, 0, 0, 0, 0, 0], driver: false, light: t > g ? 2 : 0, truckless: 1 }));
  beat(T('a9', 'dua'), cam(-4.8, 2.4, 3.6, -1.7, 1.6, -5, 50), cam(-4.8, 2.4, 1.6, -1.7, 1.6, -8, 50), t => tk({ light: 2, go: d(t), duo: [-2.05, -3.2 - d(t)] })); }
beat(T('a10'), cam(-3.1, 1.1, .4, -1.7, 1.2, -4, 46), cam(-2.7, 1.2, -.6, -1.5, 1.3, -4.4, 46), (t, s) => tk({ light: 2, go: (t - s) * 1.0, duo: [-2.05 + .22 * S(s, s + 1.2, t), -3.2 - (t - s) * 1.0] }), { dim: .2 });
beat(T('a10', 'anaknya'), cam(-3.4, 1.4, 6, -1.2, 1.6, -14, 46), cam(-3.4, 1.7, 7.2, -1.2, 1.6, -14, 46), (t, s) => tk({ light: 2, go: 11 + (t - s) * 1.2 }), { dim: .55 });
beat(T('q7'), ...POV, () => pov({ light: 2, motos: [0, 0, 0, 0, 0, 0] }));
beat(T('a11'), cam(.6, 3.3, -9.0, .4, 2.6, -4, 44), cam(.5, 3.2, -8.0, .45, 2.65, -4, 44), () => tk());
beat(T('a11', 'motornya'), cam(-7.4, 7.0, -11.5, -2.4, .2, .2, 50), cam(-7.0, 7.6, -11, -2.6, .2, .6, 50), t => tk({ duo: [-2.05, -3.2], zone: [0, 0, 0, S(T('a11', 'titik'), T('a11', 'buta'), t)] }));
beat(T('q8'), cam(-3.6, 1.3, .8, -1.7, 1.9, -4.8, 50), cam(-3.4, 1.4, .2, -1.7, 2.0, -4.8, 50), () => tk({ motos: one }));
beat(T('a12'), cam(-3.2, 1.4, -1.0, -1.7, 2.4, -5, 50), MIR[1], t => tk({ mring: S(T('a12', 'spionnya') - .1, T('a12', 'spionnya') + .2, t) }));
beat(T('a12', 'kalau'), cam(-2.3, 1.75, -2.9, -1.66, 2.72, -5, 44), cam(-2.2, 1.85, -3.1, -1.65, 2.72, -5, 40), () => tk());
beat(T('a12', 'dia'), ...POV, () => pov({ motos: one }));
beat(T('q9'), cam(-4.4, 1.5, -6.6, -1.9, 1.1, -3.2, 44), cam(-4.0, 1.4, -6.2, -1.9, 1.1, -3.2, 44), () => tk({ motos: one }));
{ const p = T('a13', 'pindah'), g = T('a13', 'hijau'); beat(T('a13'), cam(-5.2, 2.2, 3.4, -1.6, 1.2, -3, 48), cam(-4.8, 2.2, 3.0, -1.6, 1.2, -3, 48), () => tk({ motos: one, mark: 1 }));
  beat(p, cam(-4.6, 4.8, 28, -.4, .6, 9, 48), cam(-4.0, 4.4, 27, -.3, .6, 11, 48), (t, s) => { const u = S(s, s + 1.5, t); return tk({ motos: one, mpos: [[lerp(-2.6, -.2, S(s + .8, s + 1.6, t)), lerp(7, 16.4, u)]] }); });
  beat(T('a13', 'pas'), cam(1.4, 2.7, 25, -.1, 1.5, 8, 48), cam(1.2, 2.6, 24, -.1, 1.5, 6, 48), t => tk({ light: 2, motos: one, mpos: [[-.2, 16.4]], go: Math.max(0, t - g - .4) ** 1.5 * 2.2 })); }
beat(T('q10'), cam(-6.4, 3.2, -11.6, -.6, 1.4, -2.5, 48), cam(-6.0, 3.0, -11.2, -.6, 1.4, -2.5, 48), () => tk({ light: 2, motos: one }));
{ const r = T('a14', 'truk'), a = T('a15'), e = T('q11'), G = (t) => t < a ? [lerp(-2.2, -2.0, S(r, a, t)), lerp(1, -4.6, S(r, a, t)), 0] : [lerp(-2.0, -2.8, S(a, T('a15', 'celahnya'), t)), lerp(-4.6, -10.5, S(a, T('a15', 'celahnya'), t)), S(a, T('a15', 'celahnya'), t) * .6];
  beat(T('a14'), cam(-5.4, 2.2, 5.6, -1.5, 1.6, -5, 50), cam(-5.0, 2.2, 5.0, -1.5, 1.6, -5, 50), () => tk({ light: 2, motos: one, mpos: [[-2.3, 1.5]] }));
  beat(r, TURN, cam(-3.4, 34, -8.4, -3.4, 0, -8.5, 48), t => tk({ light: 2, turn: S(r - .3, a + .6, t) * .28, ghost: G(t) }));
  beat(a, cam(-3.4, 34, -8.4, -3.4, 0, -8.5, 48), cam(-3.8, 31, -9.9, -3.8, 0, -10, 48), t => tk({ light: 2, turn: lerp(.255, .6, S(a, T('a15', 'dalam') + .4, t)), ghost: G(t) }));
  beat(T('a15', 'celahnya'), cam(-6.4, 9, -1, -2.9, .4, -10.6, 48), cam(-6.0, 7.6, -2.4, -2.9, .4, -10.6, 48), t => tk({ light: 2, turn: lerp(.59, .66, S(T('a15', 'celahnya'), T('a15', 'hilang') + .3, t)), ghost: G(t) })); }
beat(T('q11'), cam(2.6, 3.0, 25.5, .6, 1.3, 9, 48), cam(2.4, 2.8, 24.5, .6, 1.3, 9, 48), () => tk({ light: 2, motos: [0, 0, 0, 1, 0, 0], mpos: [, , , [.4, 16.5]] }));
{ const b = T('a16', 'begitu'), k = T('a16', 'klakson'), m = z => [, , , [3.35, z]], R = [0, 0, 0, 1, 0, 0]; beat(T('a16'), cam(6.8, 4.0, 21, 1.6, 1, 5, 48), cam(6.4, 3.8, 19, 1.6, 1, 4, 48), (t, s) => tk({ light: 2, motos: R, mpos: [, , , [lerp(.6, 3.35, S(s, s + .8, t)), lerp(16.5, 12, S(s, k, t))]] }));
  beat(k, cam(6.6, 1.9, 2, 2.2, 1.4, 9, 48), cam(6.6, 1.9, -1, 2.0, 1.4, 6, 48), t => tk({ light: 2, motos: R, mpos: m(lerp(12, 4, S(k, b, t))) }));
  beat(b, cam(7.4, 5.2, -17, 1.0, .8, -3, 50), cam(6.6, 4.8, -19.5, 1.2, .8, -7, 50), (t, s) => tk({ light: 2, motos: R, mpos: [, , , [3.35, lerp(2, -14, S(s, s + 2.2, t))]] }));
  beat(T('a16', 'jangan'), cam(-3.6, 3.4, -13.6, 0, .9, -6.6, 50), cam(-3.2, 3.2, -13.2, 0, .9, -6.6, 50), t => tk({ light: 2, motos: [0, 1, 0, 0, 0, 0], mpos: [, [0, -6.3]], mark: 1, zone: [.8, 0, 0, 0] })); }
beat(T('c1'), cam(-5.0, 2.4, 4.6, -1.5, 1.8, -5, 50), cam(-4.4, 2.2, 3.6, -1.5, 1.8, -5, 50), () => tk({ motos: one }));
beat(T('c1', 'satu') - .05, ...MIR, () => tk({ mring: 1, mirror: 1 }));
for (let i = 1; i <= 11; i++) snd('pop', T('q' + i), .9); snd('pop', T('q6b'), .9); for (let i = 0; i < 6; i++) { snd('pop', T('a4', 'sekeliling') + i * .2, .6); hits.push(T('a4', 'sekeliling') + i * .2); } snd('riser', T('h3', 'nanti') - .6, .7); snd('riser', T('q8'), .7); snd('thump', T('a15', 'motong'), 1.2); hits.push(T('a15', 'motong'), T('a14', 'celah'));

// ---------- text ----------
show(0, T('q1'), [['big', 'LAMPU MERAH', 0, T('h1', 'berhenti'), { c: 'r', size: 124 }], ['big', 'DI KIRI TRUK', T('h1', 'sebelah') - .3, T('h2', 'tapi'), { size: 130 }], ['tag', 'DIEM · NGGAK NYALIP', T('h2', 'diem'), T('h2', 'tapi'), { top: 500 }], ['big', 'SOPIRNYA<br><span class="r">NGGAK TAHU</span>', T('h2', 'bisa') + .1, 0, { size: 132 }]]);
show(T('h3'), T('a1'), [['big', 'BISA', T('h3'), T('h3', 'cuma'), { c: 'r', size: 190 }], ['big', '1 DETIK', T('h3', 'satu') - .3, 0, { c: 'a', size: 190 }]]);
pin('CARA CEK 1 DETIK?', T('h3', 'nanti'), T('a12', 'muka'), 'LIHAT MUKANYA');
show(T('a1'), T('q2'), [['mid', 'DARI KURSI SOPIR', T('a1', 'kursi') - .3, T('a1', 'dari')], ['big', 'KOSONG?', T('a1', 'kosong'), 0, { size: 160 }]]);
show(T('a2'), T('q3'), [['big', 'ADA <span class="r">2 MOTOR</span>', T('a2', 'dua') - .1, 0, { size: 122 }]]);
show(T('a3'), T('a4'), [['mid', 'DARI TADI DI SITU', T('a3'), T('a3', 'kursinya')], ['mid', 'KURSINYA <span class="a">TINGGI</span>', T('a3', 'kursinya'), T('a3', 'yang')], ['big', 'KETUTUP', T('a3', 'ketutup') - .2, T('a3', 'bisa'), { c: 'r', size: 160 }], ['big', '6 METER', T('a3', 'enam') - .2, 0, { c: 'r', size: 180 }]]);
show(T('a4'), T('a4', 'sopirnya') - .06, [['big', 'TEBAK DULU', T('a4', 'tebak'), T('a4', 'enam') - .1, { c: 'a', size: 128 }], ['big', '6 MOTOR', T('a4', 'enam') - .1, 0, { size: 180 }]]);
quiz(T('a5', 'cuma'), [['1 motor', T('a4', 'sopirnya')], ['3 motor', T('a4', 'bisa')], ['5 motor', T('a4', 'lihat')]], T('a5'), 0);
show(T('a5', 'cuma'), T('q5'), [['mid', 'MASUK <span class="g">SPION</span>', T('a5', 'jauh'), T('a6')], ['tag', 'CUMA YANG INI', T('a5', 'masuk'), T('a6'), { c: 'g', top: 460 }], ['big', '5 NGGAK<br>KELIHATAN', T('a6'), T('a6', 'depan'), { c: 'r' }], ['tag', 'DEPAN', T('a6', 'depan'), T('a6', 'belakang'), { c: 'r', top: 330 }], ['tag', 'BELAKANG', T('a6', 'belakang'), T('a6', 'kanan'), { c: 'r', top: 330 }], ['tag', 'KANAN', T('a6', 'kanan'), T('a6', 'dan'), { c: 'r', top: 330 }], ['big', 'KIRI', T('a6', 'kiri') - .15, 0, { c: 'r', size: 200 }], ['tag', 'PALING LUAS', T('a6', 'kiri') + .2, 0, { top: 570 }]]);
show(T('a7'), T('q6'), [['mid', 'DUDUKNYA DI <span class="a">KANAN</span>', T('a7', 'duduk'), T('a7', 'kata'), { size: 80 }], ['big', 'BELASAN<br>METER', T('a7', 'belasan'), 0, { c: 'r' }], ['tag', 'Jusri Pulubuhu, JDDC', T('a7', 'instruktur'), 0, { top: 620 }]]);
proof(T('a8'), T('a8', 'seorang'), 'truk.png', 320, 'Metro TV · Juni 2026', [[360, 122, 473, 76, T('a8', '2026')], [122, 202, 398, 76, T('a8', 'cengkareng')]]);
show(T('a8', 'seorang'), T('q7'), [['mid', 'AYAH &amp; ANAKNYA', T('a8', 'ayah'), T('q6b')], ['big', 'NGGAK', T('a9'), T('a9', 'berhenti'), { size: 170 }], ['mid', 'BERHENTI DI KIRI', T('a9', 'berhenti'), T('a9', 'lampunya')], ['big', 'HIJAU', T('a9', 'hijau') - .1, T('a9', 'dua'), { c: 'g', size: 190 }], ['mid', 'DUA-DUANYA JALAN', T('a9', 'dua'), T('a10')], ['big', 'KESENGGOL', T('a10', 'nyenggol') - .3, T('a10', 'anaknya'), { c: 'r', size: 134 }], ['mid', 'ANAKNYA MENINGGAL', T('a10', 'jatuh'), 0, { size: 84 }], ['tag', 'DI TEMPAT', T('a10', 'di'), 0, { top: 460 }]]);
show(T('a11'), T('q8'), [['big', 'DIDUGA<br>NGGAK TAHU', T('a11'), T('a11', 'motornya'), { size: 120 }], ['big', 'TITIK BUTA', T('a11', 'titik'), 0, { c: 'r', size: 140 }], ['tag', 'SEBELAH KIRI', T('a11', 'sebelah'), 0, { top: 510 }]]);
show(T('a12'), T('q9'), [['mid', 'CARI <span class="a">SPIONNYA</span>', T('a12'), T('a12', 'kalau')], ['mid', 'NGGAK LIHAT MUKANYA?', T('a12', 'muka') - .5, T('a12', 'dia'), { size: 78 }], ['big', 'DIA NGGAK<br>LIHAT LO', T('a12', 'dia'), 0, { c: 'r', size: 134 }]]);
show(T('a13'), T('q10'), [['big', 'JANGAN<br>DI SITU', T('a13'), T('a13', 'pindah'), { c: 'r' }], ['big', 'KE BELAKANG', T('a13', 'pindah'), T('a13', 'pas'), { c: 'g', size: 122 }], ['tag', 'SISAIN JARAK', T('a13', 'sisain'), T('a13', 'pas'), { c: 'g', top: 490 }], ['mid', 'BIARIN DIA<br>JALAN DULU', T('a13', 'biarin')]]);
show(T('a14'), T('q11'), [['big', 'JEBAKAN', T('a14', 'jebakannya') - .1, T('a14', 'truk'), { c: 'a', size: 170 }], ['mid', 'AMBIL KANAN DULU', T('a14', 'ambil'), T('a14', 'celah')], ['mid', 'CELAHNYA <span class="g">LEBAR?</span>', T('a14', 'celah'), T('a15')], ['mid', 'BADANNYA <span class="r">MOTONG</span>', T('a15', 'badannya'), T('a15', 'celahnya')], ['big', 'CELAH HILANG', T('a15', 'celahnya'), 0, { c: 'r', size: 116 }]]);
show(T('a16'), T('c1'), [['big', 'DARI KANAN', T('a16'), T('a16', 'klakson'), { c: 'g', size: 128 }], ['mid', 'KLAKSON + SEIN', T('a16', 'klakson'), T('a16', 'begitu')], ['big', 'MENJAUH', T('a16', 'langsung'), T('a16', 'jangan'), { c: 'g', size: 160 }], ['big', 'JANGAN MEPET', T('a16', 'jangan'), 0, { c: 'r', size: 112 }]]);
show(T('c1'), DUR + 1, [['mid', 'KIRIM KE TEMEN<br><span class="a">YANG SUKA NYELIP</span>', T('c1'), T('c1', 'satu') - .05, { size: 84 }], ['tag', 'DI SAMPING TRUK', T('c1', 'samping'), T('c1', 'satu') - .05, { top: 550 }], ['big', '1 DETIK', T('c1', 'satu'), 0, { c: 'a', size: 180 }], ['tag', 'LIHAT SPIONNYA', T('c1', 'spion'), 0, { top: 550 }], ['tag', 'DIKIRA AMAN · @ryanhadiii', E('c1') + .1, 0, { top: 1130, c: 'a' }]]);
steps([.02, T('a4'), T('q6'), T('q8'), T('q10'), DUR]);
start(createWorld);
