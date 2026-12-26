// Bagian laut yang paling tenang. Rip current: the calm gap between breaking waves is where the water runs back out to sea.
import { tl, T, E, DUR, S, lerp, hits, snd, beat, cam, scene, hold, slam, pop, rise, mark, ken, hide, OK, X, draw, steps, start } from './engine.js';
import { createWorld } from './world-kit.js';

const sea = (o = {}) => ({ set: 'beach', day: 1, flag: [2.7, 1.5], ...o }), sw = (x, z, o = {}) => ({ x, z, y: -1.12, ry: 0, arm: .35, ...o }), wob = (t, a = .1) => Math.sin(t * 2.4) * a;
const swimmer = (x, z, t, o = {}) => sw(x, z, { y: -1.12 + wob(t, .05), arm: .45 + Math.sin(t * 7) * .25, armX: .5, ...o }), tired = (x, z, t, o = {}) => sw(x, z, { y: -1.24 + wob(t, .06), arm: .75 + Math.sin(t * 3) * .2, bow: .1, ...o });
const DRONE = [cam(0, 9.5, 8.6, 0, 0, -5.2, 46), cam(0, 8.6, 7.4, 0, 0, -5.2, 46)], LOW = [cam(-.9, 2.3, 5.4, 0, .1, -5, 44), cam(-.4, 2.0, 4.2, 0, .1, -5, 44)], TOP = [cam(0, 15.5, .5, 0, 0, -5.4, 44), cam(0, 14.6, .2, 0, 0, -5.4, 44)];
const kids = [{ x: -1.35, z: 1.5, ry: 2.7 }, { x: 1.2, z: 2.0, ry: -2.8 }];

// ---------- 3D ----------
beat(0, ...DRONE, t => sea({ people: kids }));
beat(T('h1', 'satu') - .05, ...LOW, t => sea());
beat(T('h2'), ...DRONE, (t, s) => sea({ people: kids, swim: [swimmer(.1, lerp(-1.8, -9.5, S(s - .3, E('h2') + .5, t)), t, { arm: .9 + Math.sin(t * 8) * .1 })] }));
beat(T('q1'), cam(.5, 1.5, 2.6, 0, .1, -6, 42), cam(.2, 1.4, 1.8, 0, .1, -6, 42), () => sea());
{ const k = T('a1', 8); beat(T('a1'), cam(-3.4, 3.2, 5.0, -3.4, 0, -5, 46), cam(-3.0, 2.8, 4.2, -3.0, 0, -5, 46), () => sea({ wave: 1.6 })); beat(k, ...TOP, t => sea({ feed: 1, flow: S(k + .5, T('a1', 'laut') + .1, t) })); }
beat(T('q2'), cam(1.5, 1.9, 5.8, .6, .9, 0, 42), cam(1.2, 1.8, 5.2, .6, .9, 0, 42), () => sea({ people: [{ x: .7, z: 2.2, ry: Math.PI }], flag: null }));
beat(T('a2'), ...DRONE, () => sea({ flow: 1, feed: .8 }));
beat(T('a2', 'namanya'), ...TOP, () => sea({ flow: 1, feed: 1 }));
beat(T('q3'), ...LOW, () => sea({ flow: 1 }));
beat(T('a3'), cam(2.5, 2.1, .6, 0, .1, -4.6, 42), cam(2.0, 1.9, -1.8, 0, .1, -7.2, 42), (t, s) => sea({ flow: 1, swim: [swimmer(0, -3.4 - (t - s) * 1.6, t)] }));
beat(T('a3', 'perenang'), ...DRONE, (t, s) => sea({ flow: 1, swim: [swimmer(0, -4.5 - (t - s) * 1.3, t)] }));
beat(T('q4'), cam(.8, 1.5, -2.6, 0, .1, -6.4, 42), cam(.6, 1.4, -3.0, 0, .1, -6.4, 42), t => sea({ swim: [swimmer(0, -6.2, t)] }));
beat(T('a4'), ...TOP, (t, s) => sea({ flow: 1, swim: [swimmer(0, -4.2 - (t - s) * .9, t)] }));
beat(T('a4', 'tenaganya'), cam(.7, 1.2, -4.2, 0, .15, -7.2, 40), cam(.5, 1.1, -4.8, 0, .1, -7.2, 40), t => sea({ swim: [tired(0, -7.2, t, { bow: .35 })] }), { dim: .15 });
beat(T('q5'), ...DRONE, t => sea({ flow: .8, swim: [tired(0, -6, t)] }));
beat(T('t1'), cam(1.2, 1.7, -3.4, 0, .1, -6, 40), cam(.9, 1.5, -3.6, 0, .1, -6, 40), t => sea({ wave: .7, swim: [sw(0, -6, { arm: .55, bow: -.6, y: -1.05 + wob(t, .06) })] }));
{ const s = T('t1', 'terus'); beat(s, ...TOP, t => sea({ flow: .55, side: 1, sideZ: -6, swim: [swimmer(lerp(0, 2.4, S(s + .3, E('t1') + .4, t)), -6, t, { ry: Math.PI / 2 })] })); }
beat(T('q6'), cam(-1.4, 2.0, 5.0, -.2, .7, -2, 42), cam(-1.0, 1.9, 4.4, -.2, .7, -2, 42), t => sea({ people: [{ x: -.5, z: 1.7, ry: Math.PI, arm: .1 }], swim: [tired(.3, -6.4, t)] }));
beat(T('a7'), cam(-2.4, 1.9, 5.4, -.4, .7, -1, 44), cam(-1.6, 1.8, 4.8, -.4, .7, -1, 44), (t, s) => { const k = S(s, s + .5, t); return sea({ people: [{ x: -.6, z: lerp(2.2, 1.1, k), ry: Math.PI, step: Math.sin(t * 12) * .6 * (1 - k) }], swim: [tired(.4, -6.6, t)] }); }, { dim: .25 });
beat(T('a7', 'di'), ...LOW, () => sea({ flag: [2.2, 1.0] }), { dim: .55 });
beat(T('a7', 'satu'), ...DRONE, (t, s) => sea({ flow: .7, swim: [tired(.1, lerp(-3.5, -7, S(s, s + 1.4, t)), t)] }));
beat(T('a7', 9), ...DRONE, (t, s) => sea({ flow: .7, swim: [tired(.1, -7.2, t), swimmer(-.75, lerp(-.6, -5.6, S(s, s + 1.7, t)), t, { ry: Math.PI }), swimmer(.85, lerp(-.3, -4.8, S(s, s + 1.8, t)), t + 1, { ry: Math.PI })] }));
beat(T('q7'), cam(.8, 2.0, -.6, 0, .1, -6.4, 44), cam(.5, 1.8, -1.1, 0, .1, -6.4, 44), t => sea({ swim: [tired(.2, -7.2, t), tired(-.8, -6.2, t + 1), tired(.75, -5.6, t + 2)] }));
beat(T('a8'), cam(1.2, 1.9, 5.0, 0, .6, .9, 42), cam(.8, 1.7, 4.4, 0, .6, .9, 42), () => sea({ day: 0, dawn: 1, flag: null, swim: [{ x: -.1, z: 1.2, ry: .3, sit: 1, bow: .5, y: .02 }] }));
beat(T('a8', 'satu'), cam(0, 4.2, 6.4, 0, .1, -8, 44), cam(0, 3.4, 4.6, 0, .1, -9, 44), () => sea({ day: 0, dawn: 1, wave: .6, flag: null }), { dim: .12 });
beat(T('a8', 'sampai'), cam(0, 2.0, 3.0, 0, .3, -12, 44), cam(0, 1.8, 1.2, 0, .3, -12, 44), () => sea({ day: 0, dawn: 1, wave: .5, flag: null }), { dim: .4 });
{ const s = T('t2', 'lempar'), e = T('t2', 'pelampung') + .55; beat(T('t2'), cam(-2.0, 3.0, 6.2, .1, .5, -3, 44), cam(-1.6, 2.7, 5.6, .1, .5, -3, 44), t => { const k = S(s + .1, e, t); return sea({ people: [{ x: -1.15, z: 1.2, ry: Math.PI - .25, armX: .3 + k * .9 }], swim: [tired(.75, -5.2, t)], ring: [lerp(-1.05, .55, k), .15 + (1 - k) * 1.0 + Math.sin(k * Math.PI) * 2.2, lerp(.9, -4.6, k)] }); }); }
beat(T('t2', 'terus'), cam(3.6, 1.8, 5.4, 1.7, 1.1, .8, 42), cam(3.2, 1.7, 4.8, 1.7, 1.1, .8, 42), t => sea({ flag: [2.5, .8], people: [null, null, null, null, { x: 1.4, z: .9, ry: .7, arm: .75 + Math.sin(t * 7) * .12 }] }));
beat(T('c1'), cam(-.5, 4.0, 9.0, 0, .9, -2, 48), cam(0, 3.6, 8.2, 0, .9, -2, 48), () => sea({ people: kids }), { dim: .22 });
['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'].forEach(q => snd('pop', T(q), .9)); ['q1', 'q7'].forEach(q => snd('riser', T(q), .6));

// ---------- text ----------
{ const q = scene(0, T('q1'), `<div class="c big" style="top:290px" id="a">JANGAN BERENANG<br><span class="r">DI SINI</span></div><div class="c" style="top:560px"><span class="tag" id="b">AIRNYA PALING TENANG</span></div><div class="c big r" style="top:290px" id="d">KESERET</div>`); q('#a').style.fontSize = '112px'; hold(q('#a')); pop(q('#b'), T('h1', 'tenang') - .2); hide(q('#a'), T('h2')); hide(q('#b'), T('h2')); q('#d').style.fontSize = '170px'; slam(q('#d'), T('h2', 'keseret'), 1.3); }
{ const k = T('a1', 8), q = scene(T('a1'), T('q2'), `<div class="c mid" style="top:290px" id="a">OMBAK DORONG AIR<br><span class="a">KE PANTAI</span></div><div class="c mid" style="top:290px" id="b">HARUS <span class="r">BALIK KE LAUT</span></div>`); q('#a').style.fontSize = q('#b').style.fontSize = '82px'; rise(q('#a'), T('a1', 'dorong')); hide(q('#a'), k); rise(q('#b'), T('a1', 'balik')); snd('whoosh', T('a1', 'laut'), .8); }
{ const n = T('a2', 'namanya'), q = scene(T('a2'), T('q3'), `<div class="c mid" style="top:290px" id="a">LEWAT YANG <span class="a">TENANG</span></div><div class="c big r" style="top:290px" id="b">RIP CURRENT</div>`); q('#a').style.fontSize = '84px'; rise(q('#a'), T('a2', 'tenang')); hide(q('#a'), n); q('#b').style.fontSize = '146px'; slam(q('#b'), T('a2', 'rip'), 1.2); }
{ const p = T('a3', 'perenang'), q = scene(T('a3'), T('q4'), `<div class="c big r" style="top:280px;font-size:200px" id="a">2+ METER</div><div class="c" style="top:510px"><span class="tag" id="b">PER DETIK</span></div><div class="c mid" style="top:290px" id="d">PERENANG OLIMPIADE</div><div class="c big r" style="top:395px" id="e">KALAH</div><div class="src" style="top:1262px">NOAA, badan kelautan AS</div>`); slam(q('#a'), T('a3', '2'), 1.2); pop(q('#b'), T('a3', 'detik')); hide(q('#a'), p); hide(q('#b'), p); q('#d').style.fontSize = '82px'; rise(q('#d'), p); slam(q('#e'), T('a3', 'kalah')); }
{ const n = T('a4', 'tenaganya'), q = scene(T('a4'), T('q5'), `<div class="c big r" style="top:290px" id="a">JANGAN DILAWAN</div><div class="c big" style="top:290px" id="b">TENAGA <span class="r">HABIS</span></div>`); q('#a').style.fontSize = '116px'; slam(q('#a'), T('a4', 'tenggelam') - .3); hide(q('#a'), n); slam(q('#b'), T('a4', 'habis') - .05, 1.1); }
{ const s = T('t1', 'terus'), q = scene(T('t1'), T('q6'), `<div class="c big g" style="top:290px" id="a">NGAPUNG DULU</div><div class="c big g" style="top:290px" id="b">KE SAMPING</div><div class="c" style="top:450px"><span class="tag g" id="d">SEJAJAR PANTAI</span></div>`); q('#a').style.fontSize = q('#b').style.fontSize = '122px'; slam(q('#a'), T('t1', 'ngapung')); hide(q('#a'), s); slam(q('#b'), T('t1', 'samping') - .1, 1.2); pop(q('#d'), T('t1', 'sejajar')); }
{ const d = T('a7', 'di'), s = T('a7', 'satu'), w = T('a7', 9), q = scene(T('a7'), T('q7'), `<div class="c big r" style="top:290px" id="z">JANGAN NYUSUL</div><div class="card" id="c" style="top:290px;height:400px"><img src="assets/parangtritis.png"><div class="hl" id="h" style="left:44px;top:206px;width:668px;height:68px"></div></div><div class="src" style="top:704px" id="s">detikJogja · Apr 2025</div><div class="c mid" style="top:290px" id="a">1 KESERET</div><div class="c mid" style="top:390px" id="b"><span class="a">2 NOLONGIN</span></div>`); q('#z').style.fontSize = '118px'; slam(q('#z'), T('a7')); hide(q('#z'), d); tl.set([q('#c'), q('#s')], { display: 'none' }, 0).set([q('#c'), q('#s')], { display: 'block' }, d); rise(q('#c'), d); ken(q('#c'), d, s); mark(q('#h'), T('a7', 'april')); hide(q('#c'), s); hide(q('#s'), s); slam(q('#a'), T('a7', 'keseret'), .7); slam(q('#b'), T('a7', 'nolongin') - .1, .8); }
{ const s = T('a8', 'satu'), q = scene(T('a8'), T('t2'), `<div class="c mid" style="top:290px" id="a">YANG KESERET<br><span class="g">SELAMAT</span></div><div class="c big" style="top:290px" id="b">1 PENOLONG<br><span class="r">HILANG</span></div><div class="c" style="top:590px"><span class="tag" id="d">PENCARIAN DITUTUP HARI KE-7</span></div><div class="src" style="top:1262px">Basarnas Yogyakarta, dikutip Harian Jogja</div>`); rise(q('#a'), T('a8', 'keseret')); hide(q('#a'), s); q('#b').style.fontSize = '140px'; slam(q('#b'), T('a8', 'nggak') - .1, 1.4); pop(q('#d'), T('a8', 'pencarian')); }
{ const s = T('t2', 'terus'), q = scene(T('t2'), T('c1'), `<div class="c mid" style="top:290px" id="a">LEMPAR <span class="g">PELAMPUNG</span></div><div class="c mid" style="top:290px" id="b">PANGGIL <span class="g">PENJAGA</span></div>`); q('#a').style.fontSize = '92px'; slam(q('#a'), T('t2', 'pelampung') - .1); hide(q('#a'), s); slam(q('#b'), T('t2', 'panggil')); }
{ const q = scene(T('c1'), DUR + 1, `<div class="c mid" style="top:290px;font-size:80px" id="a">KIRIM KE TEMEN<br><span class="a">YANG MAU KE PANTAI</span></div><div class="c" style="top:1130px"><span class="ser" id="d">DIKIRA AMAN · @ryanhadiii</span></div>`); rise(q('#a'), T('c1')); pop(q('#a').lastElementChild, T('c1', 'pantai')); pop(q('#d'), E('c1') + .1); }

// one segment per question
steps([0, ...['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'].map(q => T(q)), DUR]);
start(createWorld);
