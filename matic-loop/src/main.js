// Rem normal, tapi blong. Why a scooter loses its brakes on a long descent. The label in the corner is the brake heat.
import { tl, T, E, DUR, S, lerp, hits, snd, beat, cam, scene, hold, slam, pop, rise, mark, ken, hide, OK, X, draw, meter, steps, start } from './engine.js';
import { createWorld } from './world-kit.js';

const hill = (t, v, o = {}) => ({ set: 'hill', day: 1, dist: t * v, riders: 1, ...o }), pump = (t, r = 1.6) => .5 + .5 * Math.sin(t * r * 6.283);
const SIDE = [cam(.4, 1.6, 7.0, .1, 1.15, 0, 40), cam(.2, 1.5, 6.4, .1, 1.12, 0, 40)], GRIP = [cam(1.26, 1.36, .8, .44, 1.05, .26, 34), cam(1.2, 1.3, .75, .44, 1.05, .26, 34)], DISC = [cam(1.25, .62, 1.5, .62, .27, .06, 36), cam(1.05, .52, 1.2, .64, .28, .06, 36)], BACK = [cam(-4.6, 3.0, 1.9, 1.5, .1, -.2, 46), cam(-4.0, 2.7, 1.6, 1.5, .1, -.2, 46)], FRONT = [cam(4.7, .75, 3.7, 0, 1.12, 0, 42), cam(3.9, .7, 3.1, 0, 1.08, 0, 42)], FAR = [cam(-2.5, 3.6, 12.5, .8, .9, -1, 44), cam(-1.9, 3.3, 11.4, .8, .9, -1, 44)];
const clutch = (t, gap) => ({ set: 'clutch', gap, dist: t * 3.2 });

// ---------- 3D ----------
beat(0, ...FRONT, t => hill(t, 7));
beat(T('h1', 'motor') + .05, ...FAR, t => hill(t, 7));
beat(T('h1', 'remnya'), ...GRIP, t => hill(t, 7, { brake: pump(t, 1.1), close: 1 }));
beat(T('h2'), ...BACK, t => hill(t, 11, { brake: 1 }));
{ const k = T('h2', 'kosong'); beat(T('h2', 'remnya'), ...GRIP, t => hill(t, 14, { brake: pump(t, 2.6), close: 1, shake: 2 })); beat(k, cam(.7, 1.2, 6.0, .1, 1.15, 0, 42), cam(.1, 1.1, 5.3, .1, 1.1, 0, 42), t => hill(t, 17, { brake: 1, heat: .9, smoke: .8, shake: 3 })); }
beat(T('q1'), ...DISC, t => hill(t, 12, { heat: .15 }));
beat(T('a1'), ...DISC, (t, s) => hill(t, 9, { heat: S(s, T('a1', 'tekan'), t), smoke: S(s + .4, s + 1.4, t) }));
beat(T('a1', 'tekan'), ...GRIP, t => hill(t, 9, { brake: 1, close: 1 }));
beat(T('q2'), ...BACK, t => hill(t, 9, { heat: .8, smoke: .6 }));
beat(T('a2'), ...FAR, t => hill(t, 9, { riders: 2 }), { dim: .1 });
beat(T('a2', 4), ...FAR.slice().reverse(), t => hill(t, 9, { riders: 0 }), { dim: .6 });
beat(T('a2', 'polisi'), cam(-3, 2.6, 10, 1, .8, -1, 44), cam(-2.4, 2.4, 9, 1, .8, -1, 44), t => hill(t, 0, { riders: 0 }), { dim: .6 });
beat(T('q3'), ...FRONT, t => hill(t, 8, { brake: 1 }));
beat(T('q3', 'harus'), ...BACK, t => hill(t, 8, { brake: 1 }));
beat(T('a3'), ...SIDE, t => hill(t, 8, { brake: 1, heat: .4 }));
beat(T('a3', 'cuma'), ...DISC, t => hill(t, 8, { heat: .75, smoke: .5 }));
beat(T('q4'), cam(.6, 1.6, 6.6, 0, .1, 0, 42), cam(.3, 1.4, 5.9, 0, .1, 0, 42), t => clutch(t, 0));
beat(T('a4'), ...GRIP, (t, s) => hill(t, 9, { close: 1, gas: 1 - S(T('a4', 'gasnya'), T('a4', 'tutup') + .15, t) }));
{ const m = T('a4', 'motor'); beat(m, cam(-.5, 1.6, 6.8, 0, .1, 0, 42), cam(-.2, 1.4, 6.2, 0, .1, 0, 42), t => clutch(t, S(m, m + .5, t))); }
beat(T('q5'), ...GRIP, t => hill(t, 9, { close: 1, gas: 0 }));
beat(T('t1'), ...SIDE, t => hill(t, 7), { dim: .15 });
{ const g = T('t1', 'gas'); beat(T('t1', 'turunan') - .1, ...GRIP, t => hill(t, 7, { close: 1, gas: .38 * S(g - .1, g + .35, t) })); beat(T('t1', 'biar'), cam(.6, 1.6, 6.4, 0, .1, 0, 42), cam(.3, 1.4, 5.8, 0, .1, 0, 42), (t, s) => clutch(t, 1 - S(s + .1, s + .7, t))); }
beat(T('q6'), ...BACK, t => hill(t, 6));
beat(T('t2'), ...FAR, t => hill(t, 4));
{ const d = T('t2', 'depan'), b = T('t2', 'belakang'), H = [cam(-.95, 2.15, 0, .3, 1.02, 0, 54), cam(-.85, 2.05, 0, .3, 1.02, 0, 54)]; beat(d - .3, ...H, t => hill(t, 5, { riders: 0, glow: 1, brake: S(d - .1, d + .1, t) * (1 - S(b - .15, b, t)), brakeB: S(b - .1, b + .1, t) })); }
beat(T('q7'), ...DISC, t => hill(t, 5, { heat: 1, smoke: 1 }));
{ const s0 = T('t3'), j = T('t3', 'jangan'), w = T('t3', 'tunggu'); beat(s0, ...SIDE, t => hill(0, 0, { dist: 4 * Math.min(.8, t - s0) - 1.2 * Math.min(.8, t - s0) ** 2, riders: 0, smoke: .7, shake: 0, heat: .9 })); beat(w, ...DISC, t => hill(0, 0, { riders: 0, heat: 1 - S(w, j, t), smoke: .8 * (1 - S(w, j, t)), shake: 0 })); beat(j, cam(1.7, 1.0, 2.1, .5, .35, 0, 38), cam(1.5, .9, 1.9, .5, .35, 0, 38), t => hill(0, 0, { riders: 0, shake: 0, heat: .2 })); }
beat(T('c1'), ...FAR, t => hill(t, 5), { dim: .2 });
['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'].forEach(q => snd('pop', T(q), .9)); ['q1', 'q4'].forEach(q => snd('riser', T(q), .6));

// ---------- text ----------
{ const r = T('h1', 'remnya'), k = T('h2', 'kosong'), q = scene(0, T('q1'), `<div class="c big" style="top:290px" id="a">REM NORMAL<br><span class="r">TAPI BLONG</span></div><div class="c" style="top:580px"><span class="tag g" id="b">REM: AMAN</span></div><div class="c big r" style="top:290px" id="d">KOSONG</div>`); q('#a').style.fontSize = '132px'; hold(q('#a')); pop(q('#b'), r); hide(q('#b'), T('h2')); hide(q('#a'), T('h2', 'remnya')); q('#d').style.fontSize = '200px'; slam(q('#d'), k, 1.4); }
{ const t = T('a1', 'tekan'), q = scene(T('a1'), T('q2'), `<div class="c big r" style="top:290px" id="a">KEPANASAN</div><div class="c mid" style="top:290px" id="b">DITEKAN TERUS</div>`); q('#a').style.fontSize = '140px'; slam(q('#a'), T('a1', 'kepanasan')); hide(q('#a'), t); rise(q('#b'), t); }
{ const d = T('a2', 4), q = scene(T('a2'), T('q3'), `<div class="c mid" style="top:290px" id="a">BANDUNGAN,<br>SEMARANG</div><div class="c" style="top:500px"><span class="tag" id="b">DESEMBER 2025</span></div><div class="card" id="c" style="top:290px;height:400px"><img src="assets/bandungan.png"><div class="hl" id="h" style="left:44px;top:126px;width:384px;height:68px"></div><div class="hl" id="i" style="left:386px;top:46px;width:418px;height:68px"></div></div><div class="src" style="top:704px" id="s">detikJateng · Des 2025</div><div class="c" style="top:770px"><span class="tag r" id="u">DUA MENINGGAL</span></div><div class="c" style="top:770px"><span class="tag a" id="t">DUGAAN POLISI</span></div>`); pop(q('#b'), T('a2', 'desember')); rise(q('#a'), T('a2', 'bandungan')); hide(q('#a'), d); hide(q('#b'), d); hide(q('#c'), 0); tl.set(q('#c'), { display: 'block' }, d); tl.set(q('#s'), { opacity: 0 }, 0).set(q('#s'), { opacity: 1 }, d); rise(q('#c'), d); ken(q('#c'), d, T('q3')); mark(q('#h'), T('a2', 'orang') + .2); pop(q('#u'), T('a2', 'meninggal')); hide(q('#u'), T('a2', 'polisi')); pop(q('#t'), T('a2', 'polisi')); mark(q('#i'), T('a2', 'remnya')); }
{ const c = T('a3', 'cuma'), q = scene(T('a3'), T('q4'), `<div class="c big g" style="top:290px" id="a">HARUS</div><div class="c big" style="top:290px" id="b"><span class="r">CUMA REM</span><br>YANG NAHAN</div>`); q('#b').style.fontSize = '120px'; slam(q('#a'), T('a3'), .8); hide(q('#a'), c); slam(q('#b'), T('a3', 'rem')); }
{ const m = T('a4', 'motor'), q = scene(T('q4'), T('q5'), `<div class="c" style="top:300px" id="l"><span class="tag a">MESIN</span> &nbsp; <span class="tag" style="border-color:#4aa3d8">RODA</span></div><div class="c mid" style="top:290px" id="a">GAS <span class="r">DITUTUP</span></div><div class="c big r" style="top:410px" id="b">NETRAL</div>`); pop(q('#l'), T('q4', 'mesinnya')); hide(q('#l'), T('a4')); slam(q('#a'), T('a4', 'tutup')); q('#b').style.fontSize = '170px'; slam(q('#b'), T('a4', 'netral') - .1, 1.2); snd('off', m + .1, 1); }
{ const g = T('t1', 'gas'), b = T('t1', 'biar'), k = T('t1', 'knkt'), u = T('t1', 'turunan') - .1, q = scene(T('t1'), T('q6'), `<div class="c big g" style="top:290px" id="z">BETUL</div><div class="c" style="top:470px"><span class="tag" id="k">INVESTIGATOR KNKT</span></div><div class="c big g" style="top:290px" id="a">GAS DIKIT</div><div class="c mid" style="top:290px" id="b">MESINNYA<br><span class="g">BANTU NAHAN</span></div><div class="src" style="top:1262px">KNKT, dikutip Kompas.com · 2022</div>`); slam(q('#z'), T('t1'), .8); pop(q('#k'), k); hide(q('#z'), u); hide(q('#k'), u); q('#a').style.fontSize = '150px'; slam(q('#a'), g, 1.2); hide(q('#a'), b); rise(q('#b'), b); }
{ const d = T('t2', 'depan'), b = T('t2', 'belakang'), g = T('t2', 'gantian'), q = scene(T('t2'), T('q7'), `<div class="c big g" style="top:290px" id="a">PELAN DARI ATAS</div><div class="c big a" style="top:290px" id="b">DEPAN</div><div class="c big a" style="top:290px" id="d">BELAKANG</div><div class="c big g" style="top:290px" id="e">GANTIAN</div>`); q('#a').style.fontSize = '104px'; slam(q('#a'), T('t2', 'pelan')); hide(q('#a'), d - .3); slam(q('#b'), d, .8); hide(q('#b'), b); slam(q('#d'), b, .8); hide(q('#d'), g); slam(q('#e'), g, 1.1); }
{ const w = T('t3', 'tunggu'), j = T('t3', 'jangan'), q = scene(T('t3'), T('c1'), `<div class="c big g" style="top:290px" id="a">BERHENTI DULU</div><div class="c big" style="top:290px" id="b">TUNGGU <span class="g">DINGIN</span></div><div class="c big r" style="top:290px" id="d">JANGAN DISIRAM</div>${X('x', 380, 480)}`); for (const i of ['#a', '#b', '#d']) q(i).style.fontSize = '112px'; slam(q('#a'), T('t3', 'berhenti')); hide(q('#a'), w); slam(q('#b'), w); hide(q('#b'), j); rise(q('#d'), j); const x = q('#x'); x.style.width = x.style.height = '320px'; draw(x, T('t3', 'disiram')); }
{ const q = scene(T('c1'), DUR + 1, `<div class="c mid" style="top:290px;font-size:80px" id="a">KIRIM KE TEMEN<br><span class="a">YANG NAIK MATIC</span></div><div class="c" style="top:1130px"><span class="ser" id="d">DIKIRA AMAN · @ryanhadiii</span></div>`); rise(q('#a'), T('c1')); pop(q('#a').lastElementChild, T('c1', 'gunung')); pop(q('#d'), E('c1') + .1); }

meter(v => 'REM ' + (v < 40 ? 'DINGIN' : v < 75 ? 'HANGAT' : 'PANAS'), [[0, 5], [T('h2', 'kosong'), 100], [T('q2'), 100]], { min: 0, max: 100, step: 1, danger: 75 });
start(createWorld);
