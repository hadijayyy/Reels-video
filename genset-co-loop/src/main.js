// Cuma dua yang pulang. Every answer opens the next question; the machine is shown only when it is named.
import { tl, T, E, DUR, S, lerp, hits, snd, beat, cam, scene, hold, slam, pop, rise, mark, ken, hide, meter, clock, start } from './engine.js';
import { createWorld } from './world-kit.js';

const RB = [-1.8, 1.8, .1, 2.55, -2.3, 2.3], HB = [-2.3, .2, .1, 2.7, -3.4, -.2], G0 = { x: -.95, z: -1.65, ry: .3 };
const room = (o = {}) => ({ set: 'room', gen: null, beds: 3, away: 1, phones: [0, 1, 1, 1, 0], ...o }), house = (o = {}) => ({ set: 'house', ...o }), mosque = (o = {}) => ({ set: 'mosque', ...o });
const five = { beds: 0, away: 0, phones: [1, 1, 1, 1, 1], lamp: .4 };

// ---------- 3D ----------
beat(0, cam(0, 5.3, 3.5, 0, 0, .1, 46), cam(0, 5.0, 3.2, 0, 0, .1, 46), () => room(five));
beat(T('h1', 'hp') - .02, cam(3.6, 2.0, 16.5, 0, 2.7, 0), cam(2.6, 1.9, 14.6, 0, 2.6, 0), () => mosque());
beat(T('h2'), cam(0, 5.2, 3.4, 0, 0, .1, 46), cam(0, 5.0, 3.2, 0, 0, .1, 46), t => room({ ...five, away: S(T('h2', 'dua') - .1, E('h2') + .15, t) }));
beat(T('q1'), cam(1.5, 1.2, 1.5, 0, .05, -.3, 44), cam(1.2, 1.0, 1.2, 0, .05, -.3, 44), () => room({ beds: 0, lamp: .25 }));
beat(T('a1'), cam(0, 3.2, 3.3, 0, .1, .85, 46), cam(0, 5.2, 4.9, 0, .1, .85, 42), () => room({ lamp: .4 }));
beat(T('a1', 'di'), cam(-3.2, 1.8, 13.6, 0, 2.3, 0), cam(-2.6, 1.7, 12.8, 0, 2.3, 0), () => mosque({ lit: .35 }));
beat(T('q2'), cam(.2, 2.4, 2.7, 0, .3, .8, 42), cam(.05, 2.1, 2.4, 0, .3, .75, 42), () => room({ lamp: .4 }));
beat(T('a2'), cam(2.6, 1.9, 15.6, 0, 2.6, 0), cam(2.0, 1.8, 14.2, 0, 2.5, 0), (t, s) => mosque({ lit: 0, dawn: S(s - .6, s + 1.4, t) }));
beat(T('a2', 'seorang'), cam(-1.8, 1.6, 10.0, 0, 1.8, 0), cam(-.9, 1.5, 7.4, 0, 1.5, 0), () => mosque({ lit: 0, dawn: 1 }));
beat(T('q3'), cam(.4, 1.3, 4.6, 0, 1.1, 0), cam(.1, 1.1, 2.6, 0, 1.0, 0), () => mosque({ lit: 0, dawn: 1 }));
beat(T('a3'), cam(1.15, 2.4, 3.0, 1.12, .3, .85, 42), cam(1.12, 2.2, 2.7, 1.12, .3, .8, 42), () => room({ dawn: 1, lamp: .15, breath: 0 }));
beat(T('a3', 'ketiganya'), cam(0, 4.6, 4.8, 0, .1, .85, 42), cam(0, 5.2, 5.2, 0, .1, .85, 42), () => room({ dawn: 1, lamp: .2, breath: 0 }));
{ const d = T('a3', 'dua'), e = E('a3'); beat(d, cam(0, 1.9, 1.5, 0, 0, -.2, 44), cam(0, 1.6, 1.2, 0, 0, -.2, 44), t => room({ beds: 0, lamp: .12, dawn: 1, dim: .5, phones: [0, 1 - S(d + .25, d + .5, t), 1, 1 - S(e - .3, e - .05, t), 0] })); snd('off', d + .25, .9); snd('off', e - .3, .9); hits.push(d + .25, e - .3); }
beat(T('q4'), cam(1.4, 1.5, 2.2, .3, 1.1, -2.4, 50), cam(1.1, 1.4, 1.6, .3, 1.1, -2.4, 50), () => room({ beds: 0, lamp: .18, dim: .6, phones: [0, 0, 0, 0, 0] }));
beat(T('a4'), cam(1.5, 1.3, 1.6, .6, .8, -2.2, 48), cam(.9, 1.2, 1.1, -.7, .7, -1.8, 48), () => room({ gen: G0, beds: 0, lamp: .12, dim: .34, phones: [0, 0, 0, 0, 0] }));
beat(T('a4', 'mesin'), cam(-.2, 1.1, .7, -.85, .55, -1.6, 44), cam(-.35, 1.0, .4, -.85, .55, -1.6, 44), () => room({ gen: G0, beds: 0, lamp: .14, dim: .38, phones: [0, 0, 0, 0, 0] }));
beat(T('q5'), cam(-.55, .8, -.35, -.95, .5, -1.5, 44), cam(-.62, .75, -.5, -.95, .5, -1.5, 44), () => room({ gen: G0, beds: 0, lamp: .16, dim: .44, phones: [0, 0, 0, 0, 0] }));
beat(T('a5'), cam(.9, 1.4, 1.0, -.85, .5, -1.6, 42), cam(.6, 1.25, .6, -.85, .52, -1.6, 42), () => room({ gen: G0, beds: 0, lamp: .85, away: 0, phones: [1, 1, 1, 1, 1] }));
beat(T('a5', 'dipakai'), cam(.7, 5.4, 6.4, 0, .4, -.5, 40), cam(.4, 5.0, 5.9, 0, .4, -.5, 40), () => room({ ...five, gen: G0, lamp: .6 }));
beat(T('a5', 'karena'), cam(-3.0, 1.7, 13.4, 0, 2.3, 0), cam(-2.4, 1.7, 12.6, 0, 2.3, 0), t => { const p = T('a5', 'lagi'); return mosque({ lit: t < p ? 1 : t < p + .1 ? .3 : t < p + .18 ? .8 : 0 }); }); snd('off', T('a5', 'lagi'), 1); hits.push(T('a5', 'lagi'));
beat(T('q6'), cam(1.5, 1.0, .1, -.3, .6, -1.6, 44), cam(1.2, .95, -.2, -.35, .6, -1.65, 44), (t, s) => room({ gen: G0, lamp: .5, gas: { fill: S(s, s + 4, t) * .3, box: RB, size: .14 } }));
beat(T('a6'), cam(.2, 6.4, 6.8, 0, .3, .1, 40), cam(0, 5.9, 6.2, 0, .3, .1, 40), (t, s) => room({ gen: G0, lamp: .5, gas: { fill: lerp(.35, 1, S(s, T('a6', 'nggak'), t)), box: RB } }));
beat(T('a6', 'nggak'), cam(-1.2, 2.6, 2.9, -1.12, .3, .8, 42), cam(-1.12, 2.2, 2.5, -1.12, .3, .75, 42), (t, s) => room({ gen: G0, lamp: .5, gas: { fill: 1, box: RB, size: .12, tint: lerp(1, .04, S(s + .2, s + 1.1, t)) } }));
beat(T('a7'), cam(-3, 2.0, 15.5, 0, 2.2, 0), cam(-2.2, 1.9, 14.6, 0, 2.2, 0), () => mosque({ lit: 0, dawn: 1 }), { dim: .55 });
beat(T('q7'), cam(-2.6, 1.8, 10.0, -.3, 1.2, 0), cam(-1.8, 1.7, 9.2, -.4, 1.2, 0), () => house({ gen: { x: -.1, z: -1.5 } }));
beat(T('t0'), cam(3.8, 3.2, 11.6, -.2, 1.35, -1), cam(3.4, 3.1, 11.2, -.2, 1.35, -1), (t, s) => house({ xray: S(s, s + .25, t), gen: { x: -.6, z: -.9, ry: 1.7 }, gas: { fill: S(s - .6, s + 1.0, t), box: HB } }));
{ const u = T('t1', 'luar'), far = t => S(u - .5, u + .7, t); beat(T('t1'), cam(7.2, 4.6, 16.5, .9, 1.0, 2.2), cam(6.8, 4.4, 16.0, .9, .9, 2.4), t => house({ gen: { x: lerp(1.0, 1.6, far(t)), z: lerp(1.0, 6.4, far(t)), ry: lerp(2.7, -1.35, far(t)) } })); }
beat(T('t1', 'minimal'), cam(9.6, 5.0, 14.6, 1.0, .5, 2.7, 44), cam(9.0, 4.7, 14.0, 1.0, .5, 2.7, 44), t => house({ dist: S(T('t1', '6') - .1, T('t1', '6') + .5, t), gen: { x: 1.4, z: 6.4, ry: -1.35 }, gas: { fill: 1, open: 1 } }));
beat(T('q8'), cam(1.12, 2.5, 2.8, 1.12, .3, .85, 42), cam(1.12, 2.2, 2.5, 1.12, .3, .8, 42), () => room({ gen: G0, lamp: .4, gas: { fill: 1, box: RB, size: .12, tint: .7 } }));
beat(T('t2'), cam(-.32, 1.3, -1.6, -.32, 1.2, 4, 60), cam(-.32, 1.4, 3.4, -.2, 1.7, 9, 60), () => house({ gen: null }));
beat(T('t2', 'telepon'), cam(-3.0, 1.8, 13.2, 0, 1.7, 0), cam(-2.5, 1.7, 12.4, 0, 1.7, 0), () => house({ gen: null, sleep: false }), { dim: .35 });
beat(T('c1'), cam(-2.8, 1.8, 13.6, 0, 1.6, 0), cam(-1.6, 1.7, 11.8, 0, 1.6, 0), t => house({ gen: null, lit: t < E('c1') + .15 ? 1 : .1 }), { dim: .3 }); snd('off', E('c1') + .15, 1); hits.push(E('c1') + .15);

// the viewer's questions: a bubble and a riser, nothing else on screen
['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8'].forEach(q => snd('pop', T(q), .9)); ['q4', 'q5'].forEach(q => snd('riser', T(q), .6));

// ---------- text ----------
const big = (s, e, html) => scene(s, e, html);
{ const q = big(0, T('q1'), `<div class="c big" style="top:290px" id="a">CUMA <span class="r">2</span><br>YANG PULANG</div><div class="c" style="top:590px"><span class="tag" id="b">5 REMAJA NGECAS HP</span></div>`); q('#a').style.fontSize = '132px'; hold(q('#a')); pop(q('#b'), T('h1', 'remaja')); const n = q('#a').firstElementChild, d = T('h2', 'dua'); n.style.display = 'inline-block'; tl.fromTo(n, { scale: 1 }, { scale: 1.35, duration: .14, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, d); snd('thump', d, .9); hits.push(d); }
{ const q = big(T('a1'), T('q2'), `<div class="c big a" style="top:290px" id="a">KETIDURAN</div><div class="c" style="top:470px"><span class="tag" id="b">DI RUANGAN BELAKANG</span></div>`); slam(q('#a'), T('a1')); pop(q('#b'), T('a1', 'ruangan')); }
{ const q = big(T('a2'), T('q3'), `<div class="c" style="top:300px"><span class="clock" id="a">05.30</span></div><div class="c mid" style="top:450px;font-size:72px" id="b">SEORANG IBU DATANG</div>`); pop(q('#a'), T('a2', 'setengah')); rise(q('#b'), T('a2', 'ibu')); }
{ const q = big(T('a3'), T('q4'), `<div class="c big r" style="top:290px" id="z">NGGAK</div><div class="c mid" style="top:290px" id="a">KETIGANYA<br>NGGAK SADAR</div><div class="c big r" style="top:290px;font-size:116px" id="b">2 MENINGGAL</div>`); slam(q('#z'), T('a3'), .8); hide(q('#z'), T('a3', 'ketiganya')); rise(q('#a'), T('a3', 'ketiganya') + .05); hide(q('#a'), T('a3', 'dua')); slam(q('#b'), T('a3', 'meninggal'), .7); }
{ const q = big(T('a4'), T('q5'), `<div class="c mid" style="top:290px" id="a">ADA <span class="a">SATU MESIN</span></div>`); slam(q('#a'), T('a4', 'satu')); }
{ const q = big(T('a5'), T('q6'), `<div class="c big r" style="top:290px;font-size:180px" id="a">GENSET</div><div class="c" style="top:520px"><span class="tag" id="b">BUAT NGECAS</span></div><div class="c big" style="top:290px" id="d">MATI LAMPU</div>`); slam(q('#a'), T('a5', 'genset') - .05, 1.4); pop(q('#b'), T('a5', 'ngecas')); for (const i of ['#a', '#b']) hide(q(i), T('a5', 'karena')); q('#d').style.fontSize = '130px'; slam(q('#d'), T('a5', 'mati'), .8); }
{ const q = big(T('a6'), T('a7'), `<div class="c big r" style="top:280px;font-size:120px" id="a">KARBON<br>MONOKSIDA</div><div class="c mid" style="top:290px" id="b">NGGAK KELIHATAN</div><div class="c mid" style="top:400px" id="d">NGGAK BERBAU</div>`); slam(q('#a'), T('a6', 'karbon')); hide(q('#a'), T('a6', 'nggak')); slam(q('#b'), T('a6', 'kelihatan') - .1, .8); slam(q('#d'), T('a6', 'berbau') - .1, .8); }
{ const q = big(T('a7'), T('q7'), `<div class="card" id="c" style="top:300px;height:446px"><img src="assets/tanahdatar.png"><div class="hl" id="h1" style="left:40px;top:120px;width:596px;height:72px"></div><div class="hl" id="h2" style="left:40px;top:197px;width:232px;height:72px"></div></div><div class="src" style="top:760px">Sumbar19 · Mei 2026</div><div class="c" style="top:830px"><span class="tag a" id="b">DUGAAN KUAT POLISI</span></div>`); rise(q('#c'), T('a7')); ken(q('#c'), T('a7'), T('q7')); pop(q('#b'), T('a7', 'menduga')); mark(q('#h1'), T('a7', 'itu'), .25); mark(q('#h2'), T('a7', 'penyebabnya'), .2); }
{ const g = T('t1'), m = T('t1', 'minimal'), q = big(T('t0'), T('q8'), `<div class="c big r" style="top:290px" id="z">NGGAK CUKUP</div><div class="c big g" style="top:290px" id="a">CUMA DI LUAR</div><div class="c big g" style="top:290px;font-size:190px" id="b">6 METER</div><div class="c" style="top:510px"><span class="tag" id="d">DARI PINTU DAN JENDELA</span></div><div class="src" style="top:1262px">CPSC, badan keselamatan produk AS</div>`); q('#z').style.fontSize = q('#a').style.fontSize = '118px'; slam(q('#z'), T('t0', 'nggak')); hide(q('#z'), g); slam(q('#a'), T('t1', 'luar')); snd('whoosh', T('t1', 'luar') - .3, 1); hide(q('#a'), m); slam(q('#b'), T('t1', '6'), 1.2); pop(q('#d'), T('t1', 'pintu')); }
{ const d = T('t2', 'telepon'), q = big(T('t2'), T('c1'), `<div class="c big g" style="top:290px" id="b">KELUAR DULU</div><div class="c mid" style="top:300px" id="f">TELEPON</div><div class="c big a" style="top:400px;font-size:260px" id="g">119</div>`); q('#b').style.fontSize = '120px'; slam(q('#b'), T('t2', 'keluar')); hide(q('#b'), d); rise(q('#f'), d); slam(q('#g'), T('t2', '119'), 1.2); }
{ const q = big(T('c1'), DUR + 1, `<div class="c mid" style="top:290px;font-size:80px" id="a">KIRIM KE YANG<br><span class="a">PUNYA GENSET</span></div><div class="c" style="top:1130px"><span class="ser" id="d">DIKIRA AMAN · @ryanhadiii</span></div>`); rise(q('#a'), T('c1')); pop(q('#a').lastElementChild, T('c1', 'genset')); pop(q('#d'), E('c1') + .1); }

// Power cut about 18.40, found about 05.30. The hours between are an illustration.
meter(clock, [[0, 1120], [T('q1'), 1180], [T('a2'), 1770], [T('q4'), 1770]], { min: 1120, step: 5 });
start(createWorld);
