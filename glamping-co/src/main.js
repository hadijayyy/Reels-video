// Timeline of the reel. No time is typed in: every visual is cued to a spoken word.
import gsap from 'gsap';
import { createWorld } from './world.js';

const META = window.META, V0 = .12, TAIL = 1.5, DUR = Math.round((META.duration + V0 + TAIL) * 30) / 30;
const W = META.words.map(w => ({ ...w, start: w.start + V0, end: w.end + V0 })), by = {}; W.forEach(w => (by[w.line] ??= []).push(w));
const nrm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const find = (l, k = 0) => { const a = by[l]; if (!a) throw Error('no line ' + l); const w = typeof k === 'string' ? a.find(x => nrm(x.text).startsWith(k)) : a.at(k); if (!w) throw Error(`cue "${k}" not found in ${l}`); return w; };
const T = (l, k) => find(l, k).start, E = (l, k = -1) => find(l, k).end;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const S = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const L3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const sfx = []; const snd = (n, t, v = 1) => sfx.push([n, +t.toFixed(3), v]);
const tl = gsap.timeline({ paused: true }), $ = (q, r = document) => r.querySelector(q);

// ---------- 3D beats: [start, seconds of camera move, camera from, camera to, params(t, start)] ----------
const Y = .22, beats = [];
const beat = (s, c0, c1, f, o = {}) => beats.push({ s, c0, c1, f, ...o });
const cam = (px, py, pz, lx, ly, lz, fov = 42) => [px, py, pz, lx, ly, lz, fov];
const lampHits = [];
const warm = { set: 'camp', glow: 1, door: 0 };
const br = (x, z, o = {}) => ({ x, z, y: Y, ...o });

// hook
beat(0, cam(3.4, 1.5, 15.5, .1, 1.9, 0), cam(2.0, 1.6, 12.2, .1, 1.8, 0), () => ({ ...warm, glow: .55, brazier: br(1.45, 3.9), door: .5 }));
beat(T('h1', 'dinginnya'), cam(.5, 2.1, 2.3, 0, .75, -1.2, 50), cam(.15, 1.9, 1.7, 0, .7, -1.3, 50), t => ({ ...warm, glow: .3, dim: 1.1, breath: 0, brazier: null, bulbs: 1, shiver: Math.sin(t * 44) * .012 }));
beat(T('h2'), cam(0, 1.75, -.7, 0, .75, 2.6, 60), cam(0, 1.7, -.7, 0, .62, 2.2, 60), (t, s) => { const k = S(s + .1, T('h2', 'tenda'), t); return { ...warm, glow: .35, door: 1, brazier: { x: 0, z: lerp(3.5, 1.0, k), y: .52 + Math.abs(Math.sin(t * 6)) * .03 * (1 - k), ry: Math.PI, gloves: true, light: .7 } }; });
beat(T('h2', 'anget'), cam(.4, 1.5, 2.5, 0, .55, 0, 54), cam(.25, 1.38, 2.3, 0, .55, 0, 54), () => ({ ...warm, glow: .45, brazier: br(0, .95) }));
beat(T('h3'), cam(-1.6, 1.6, 13.5, 0, 1.85, 0), cam(-1.0, 1.6, 11.8, 0, 1.8, 0), () => ({ set: 'camp', dawn: 1, glow: 0, bulbs: 0, brazier: null }));
// case
beat(T('k1'), cam(-3.5, 2.6, 15, 0, 1.4, 0), cam(-2.6, 2.4, 14, 0, 1.4, 0), () => ({ ...warm, glow: .35, brazier: null }), { dim: .62 });
{ const a = T('k2', 'empat'), z = E('k2');
  beat(T('k2'), cam(0, 1.3, 14.6, 0, 1.75, 0), cam(0, 1.3, 13.6, 0, 1.7, 0), t => { const off = [0, 1, 2, 3].map(i => 1 - S(a + .25 + i * (z - a - .5) / 3.4, a + .5 + i * (z - a - .5) / 3.4, t)); return { ...warm, glow: .15 + .5 * off.reduce((x, y) => x + y) / 4, bulbs: .25, brazier: null, lanterns: off }; });
  for (let i = 0; i < 4; i++) { const h = a + .3 + i * (z - a - .5) / 3.4; snd('off', h, .8); lampHits.push(h); } }
beat(T('k3'), cam(4.5, 3.8, 11.5, 0, 1, 0), cam(4.2, 3.5, 11, 0, 1, 0), () => ({ ...warm, glow: .3, brazier: null }), { dim: .7 });
beat(T('k4'), cam(5.2, 5.4, 11.8, 0, 1.35, .2), cam(3.6, 4.6, 11.4, 0, 1.3, .2), (t, s) => ({ ...warm, glow: .25, xray: S(s, s + .5, t), brazier: br(.1, 1.3), gas: { fill: S(T('k4', 'karbon') - .2, E('k4') + .8, t) } }));
beat(T('k4', 'gas'), cam(-2.4, 2.3, 7.4, 0, 1.2, .2, 48), cam(-1.8, 2.1, 6.6, 0, 1.25, .2, 48), t => ({ ...warm, glow: .25, xray: 1, brazier: br(.1, 1.3), gas: { fill: S(T('k4', 'karbon') - .2, E('k4') + .8, t) } }));
beat(T('k4', 'nyala'), cam(1.0, 1.7, 4.3, .1, .95, .9, 46), cam(.7, 1.6, 3.9, .1, 1.0, .9, 46), t => ({ ...warm, glow: .2, xray: 1, noEdges: true, brazier: br(.1, 1.3), gas: { fill: S(T('k4', 'karbon') - .2, E('k4') + .8, t), size: .16 } }));
// open loop
const outside = [cam(3.2, 1.7, 12.4, .4, 1.55, 0), cam(2.5, 1.5, 10.6, .55, 1.4, 0)];
beat(T('o1'), ...outside, () => ({ ...warm, glow: .55, brazier: br(1.35, 3.9) }));
beat(T('o1', 'alasannya'), cam(2.2, 1.0, 7.2, 1.2, .8, 3.4), cam(1.9, .95, 6.4, 1.25, .75, 3.6), () => ({ ...warm, glow: .55, brazier: br(1.35, 3.9) }));
// mechanism
beat(T('m1'), cam(0, 0, 8.6, 0, -.15, 0), cam(0, 0, 7.4, 0, -.15, 0), t => ({ set: 'mol', y: 0, op: lerp(1, .26, S(T('m1', 'berwarna'), E('m1', 'berwarna') + .3, t)) }));
beat(T('m1', 'jadi'), cam(-.1, 2.15, .55, -.62, .6, -1.9, 44), cam(-.35, 1.85, .1, -.66, .62, -1.95, 44), () => ({ ...warm, glow: .3, brazier: null, gas: { fill: 1, size: .13 } }));
beat(T('m2'), cam(.3, 1.6, 8.8, 0, .15, 0), cam(-.2, 1.2, 7.8, 0, .1, 0), t => ({ set: 'blood', swap: clamp((t - T('m2', 'ngerebut') + .1) / (E('m2') - T('m2', 'ngerebut') - .5)) }));
beat(T('m3'), cam(0, 4.3, .9, 0, 0, -1.75, 52), cam(0, 3.9, .5, 0, 0, -1.85, 52), t => ({ ...warm, xray: 1, noEdges: true, glow: lerp(.4, .05, S(T('m3', 'meninggal'), E('m3'), t)), dim: lerp(1, .35, S(T('m3', 'meninggal'), E('m3'), t)), brazier: null, gas: { fill: 1, size: .12, tint: .55 } }));
beat(T('m3', 'ngerasa'), cam(-.62, 3.0, -.6, -.62, .5, -2.1, 46), cam(-.62, 2.8, -.7, -.62, .5, -2.1, 46), (t, s) => ({ ...warm, xray: 1, noEdges: true, glow: .12, dim: lerp(.6, .22, S(s, E('m3') + .4, t)), brazier: null, gas: { fill: 1, size: .1, tint: .6 } }));
// steps
beat(T('t0'), cam(-4, 3, 15, 0, 1.3, 0), cam(-3.4, 2.8, 14.4, 0, 1.3, 0), () => ({ ...warm, glow: .4, brazier: null }), { dim: .72 });
{ const o = T('t1', 'semuanya');
  beat(T('t1'), cam(-4.6, 4.6, 11.8, 0, 1.15, .6), cam(-3.7, 4.2, 11.6, 0, 1.1, .9), (t, s) => { const k = S(o, o + .9, t); return { ...warm, glow: .3, xray: 1, door: S(o - .3, o + .2, t), brazier: br(lerp(.1, .35, k), lerp(1.3, 5.6, k), { y: lerp(Y, 0, S(.75, 1, k)) }), gas: { fill: .62 * (1 - k), mode: 'in' } }; });
  beat(T('t1', 'buka'), cam(.9, 1.5, 9.4, 0, 1.45, 0), cam(.4, 1.4, 7.9, 0, 1.4, 0), (t, s) => ({ ...warm, glow: .25, xray: .8, door: .16 * S(s + .1, s + .7, t), brazier: br(.2, .6), gas: { fill: .95 } })); }
{ const s = T('t2');
  beat(s, cam(1.2, 1.7, 5.9, 0, .75, 3.4, 38), cam(.7, 1.45, 5.3, 0, .8, 3.4, 38), t => ({ ...warm, glow: .2, bulbs: .4, brazier: br(0, 3.7, { ember: 1 - S(s + .1, T('t2', 'mati'), t) }), gas: { fill: S(T('t2', 'masih') - .1, T('t2', 'masih') + .1, t), mode: 'open', size: .2, tint: 1.7 } }));
  beat(T('t2', 'jangan'), cam(3.8, 4.4, 11, 0, 1.2, .3), cam(3.2, 4.1, 10.4, 0, 1.2, .3), (t, q) => ({ ...warm, glow: .2, xray: 1, brazier: br(.1, 1.3, { ember: .04 }), gas: { fill: S(q - 1.2, q + 1.6, t) } })); }
beat(T('t3'), cam(1.9, 2.5, 6.0, -.1, 2.0, -1), cam(1.4, 2.4, 5.4, -.05, 2.05, -1), () => ({ set: 'bath', fill: 0 }), { dim: .2 });
beat(T('t3', 'solok'), cam(1.2, 2.3, 5.4, 0, 2.0, -1), cam(.9, 2.3, 5.2, 0, 2.0, -1), () => ({ set: 'bath', fill: 0 }), { dim: .66 });
beat(T('t3', 'diduga'), cam(1.1, 2.6, 2.7, .5, 2.35, -1.2, 46), cam(1.0, 2.5, 2.2, .5, 2.4, -1.2, 46), (t, s) => ({ set: 'bath', fill: S(s - .2, s + 3.2, t) }), { dim: .34 });
beat(T('t4'), cam(2.0, 2.7, 6.3, -.1, 2.1, -1), cam(1.7, 2.6, 5.9, -.1, 2.1, -1), (t, s) => ({ set: 'bath', fill: lerp(.55, 1, S(s, s + 2, t)) }), { dim: .42 });
// symptoms
beat(T('g1'), cam(.6, 2.2, 1.6, 0, .6, -1.4, 50), cam(.3, 2.05, 1.3, 0, .6, -1.5, 50), t => ({ ...warm, glow: .25, brazier: null, gas: { fill: 1, size: .13 } }), { dim: .45 });
beat(T('g1', 'langsung'), cam(0, 1.65, -.4, 0, 1.5, 4, 62), cam(0, 1.65, 3.6, 0, 1.75, 9, 62), (t, s) => ({ ...warm, glow: .3, door: S(s, s + .5, t), brazier: null }));
beat(T('g1', 'telepon'), cam(-2.8, 1.5, 13.4, 0, 1.9, 0), cam(-2.3, 1.5, 12.6, 0, 1.9, 0), () => ({ ...warm, glow: .8, door: 1, brazier: null, sleepers: false }), { dim: .4 });
// payoff
beat(T('p1'), ...outside, () => ({ ...warm, glow: .55, brazier: br(1.35, 3.9) }));
beat(T('p2'), cam(4.2, 5.0, 11.8, 0, 2.2, 0), cam(3.6, 4.8, 11.4, 0, 2.2, 0), (t, s) => ({ ...warm, glow: .25, xray: 1, brazier: br(.1, 1.3), gas: { fill: S(s, T('p2', '2000') + .5, t) } }), { dim: .22 });
beat(T('p2', 'ngasilin'), cam(.6, 2.5, 7.6, 0, 2.35, 0, 48), cam(.3, 2.4, 6.9, 0, 2.3, 0, 48), t => ({ ...warm, glow: .25, xray: 1, brazier: br(.1, 1.3), gas: { fill: S(T('p2'), T('p2', '2000') + .5, t) } }), { dim: .22 });
beat(T('p3'), cam(-4.4, 3.6, 11.8, 0, 1.9, 1.0), cam(-3.2, 3.2, 11.0, .1, 1.9, 1.0), (t, s) => ({ ...warm, glow: .25, xray: 1, door: .12, brazier: br(.45, 4.0), gas: { fill: S(s - .3, E('p3') + .3, t), mode: 'leak' } }));
{ const s = T('p4', 'taruh'), m = T('p4', 'matiin');
  beat(T('p4'), cam(-2.8, 4.4, 18.5, .7, .75, 3.6), cam(-2.4, 4.1, 18.0, .75, .7, 3.8), t => { const k = S(s - .15, s + .9, t); return { ...warm, glow: .5, brazier: br(lerp(.45, -.1, k), lerp(4, 8.4, k), { y: lerp(Y, 0, S(.2, .5, k)), ember: 1 - S(m, m + .7, t) }) }; }); }
beat(T('c1'), cam(2.8, 2.2, 15.5, 0, 1.7, 0), cam(2.0, 2.1, 14.5, 0, 1.7, 0), () => ({ ...warm, glow: .8, brazier: null }), { dim: .5 });
beats.sort((a, b) => a.s - b.s);

// ---------- 2D overlays ----------
const scenes = $('#scenes');
function scene(s, e, html) { const d = document.createElement('div'); d.className = 's'; d.dataset.at = s; d.innerHTML = html; scenes.append(d); tl.set(d, { visibility: 'visible' }, s).set(d, { visibility: 'hidden' }, e); return q => $(q, d); }
const slam = (el, t, v = 1) => { tl.fromTo(el, { opacity: 0, scale: 1.34, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .28, ease: 'power4.out' }, t); snd('thump', t, v); hits.push(t); };
const pop = (el, t, v = .7) => { tl.fromTo(el, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, t); snd('pop', t, v); hits.push(t); };
const rise = (el, t) => { tl.fromTo(el, { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: .36, ease: 'power3.out' }, t); snd('tick', t, .6); hits.push(t); };
const mark = (el, t, d = .4) => { tl.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: d, ease: 'power2.inOut' }, t); snd('mark', t, .5); hits.push(t); };
const hits = [];
const X = (id, l, t, c = '#ff4b3a') => `<svg class="x" id="${id}" style="left:${l}px;top:${t}px" viewBox="0 0 200 200"><path pathLength="1" stroke="#0008" style="stroke-width:40" d="M40 40L160 160"/><path pathLength="1" stroke="#0008" style="stroke-width:40" d="M160 40L40 160"/><path pathLength="1" stroke="${c}" d="M40 40L160 160"/><path pathLength="1" stroke="${c}" d="M160 40L40 160"/></svg>`;
const OK = (id, l, t) => `<svg class="x" id="${id}" style="left:${l}px;top:${t}px" viewBox="0 0 200 200"><path pathLength="1" stroke="#0008" style="stroke-width:40" d="M36 104L84 152L166 54"/><path pathLength="1" stroke="#3ddc84" d="M36 104L84 152L166 54"/></svg>`;
const draw = (el, t, bad = true) => { const p = [...el.children]; const n = p.length / 2; for (let i = 0; i < n; i++) tl.fromTo([p[i], p[i + n]], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .16, ease: 'power2.out' }, t + i * .13); p.forEach(e => tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .01 }, t)); snd(bad ? 'no' : 'yes', t, .8); hits.push(t); };
const NX = l => T(l); // next line's start

{ const q = scene(0, T('h2'), `<div class="c" style="top:300px"><span class="clock" id="k">22.00</span></div>`); pop(q('#k'), .02, .4); }
{ const q = scene(T('h2'), T('h3'), `<div class="c big" style="top:290px" id="a"><span class="a">TUNGKU</span><br>ARANG</div><div class="c big a" style="top:330px" id="b">ANGET.</div>`);
  slam(q('#a'), T('h2', 'tungku')); tl.set(q('#a'), { display: 'none' }, T('h2', 'anget')); slam(q('#b'), T('h2', 'anget'), .45); }
{ const q = scene(T('h3'), T('k1'), `<div class="c" style="top:270px"><span class="clock" id="k">06.00</span></div><div class="c big" style="top:400px" id="a"><span class="r">NGGAK ADA</span><br>YANG BANGUN</div>`); pop(q('#k'), T('h3') + .02, .5); slam(q('#a'), T('h3', 'nggak'), 1.3); }
{ const q = scene(T('k1'), T('k2'), `<div class="c" style="top:330px"><span class="tag r" id="p">KEJADIAN NYATA</span></div><div class="card" id="c" style="top:470px;height:630px"><img src="assets/kompas-judul.png"><div class="hl" id="h1" style="left:46px;top:62px;width:656px;height:86px"></div><div class="hl" id="h2" style="left:46px;top:172px;width:732px;height:86px"></div><div class="hl" id="h3" style="left:46px;top:280px;width:320px;height:86px"></div></div><div class="src" style="top:1116px">Kompas.com · 16 Juni 2026</div><div class="c" style="top:1190px"><span class="tag a" id="m">MEI 2026</span></div>`);
  rise(q('#c'), T('k1')); pop(q('#p'), T('k1', 'nyata')); mark(q('#h1'), T('k1', 'posong') - .25, .3); mark(q('#h2'), T('k1', 'posong'), .3); mark(q('#h3'), T('k1', 'temanggung'), .25); pop(q('#m'), T('k1', 'mei')); }
{ const q = scene(T('k2'), T('k3'), `<div class="c mid" style="top:290px" id="a">SATU KELUARGA</div><div class="c big r" style="top:400px" id="b">4 ORANG</div>`); rise(q('#a'), T('k2')); slam(q('#b'), T('k2', 'empat')); }
{ const q = scene(T('k3'), T('k4'), `<div class="c" style="top:320px"><span class="tag" id="p">MAKANANNYA DICEK</span></div><div class="card" id="c" style="top:470px;height:480px"><img src="assets/polres-makanan.png"><div class="hl" id="h1" style="left:502px;top:362px;width:344px;height:50px"></div><div class="hl" id="h2" style="left:46px;top:424px;width:760px;height:50px"></div></div><div class="src" style="top:966px">Polda Jateng · 15 Juni 2026</div><div class="c mid g" style="top:1060px" id="b">NGGAK ADA RACUN</div>`);
  rise(q('#c'), T('k3')); pop(q('#p'), T('k3', 'makanannya')); mark(q('#h1'), T('k3', 'nggak') - .1, .2); mark(q('#h2'), T('k3', 'nggak') + .1, .25); slam(q('#b'), T('k3', 'racun')); }
{ const q = scene(T('k4'), T('o1'), `<div class="c big" style="top:270px;font-size:120px" id="a"><span class="r">KARBON<br>MONOKSIDA</span></div><div class="c" style="top:560px"><span class="tag r" id="b">DARI TUNGKU DI DALAM TENDA</span></div>`); slam(q('#a'), T('k4', 'karbon'), 1.2); pop(q('#b'), T('k4', 'tungku')); }
{ const q = scene(T('o1'), T('m1'), `<div class="c mid" style="top:290px" id="a">TUNGKU DI LUAR</div><div class="c big a" style="top:400px" id="b">AMAN?</div><div class="c" style="top:570px"><span class="tag a" id="d">JAWABANNYA DI AKHIR</span></div>`); rise(q('#a'), T('o1', 'luar')); slam(q('#b'), T('o1', 'aman')); pop(q('#d'), T('o1', 'gue')); }
{ const q = scene(T('m1'), T('m2'), `<div class="c mid" style="top:290px" id="a">TANPA <span class="a">WARNA</span></div><div class="c mid" style="top:400px" id="b">TANPA <span class="a">BAU</span></div><div class="c mid" style="top:300px" id="d">HIDUNG LO<br><span class="r">NGGAK NGASIH TANDA</span></div>`);
  slam(q('#a'), T('m1', 'berwarna'), .8); slam(q('#b'), T('m1', 'berbau'), .8); tl.set([q('#a'), q('#b')], { display: 'none' }, T('m1', 'jadi')); rise(q('#d'), T('m1', 'hidung')); q('#d').style.fontSize = '80px'; }
{ const q = scene(T('m2'), T('m3'), `<div class="c" style="top:300px"><span class="tag" id="a" style="color:#8fd2ff;border-color:#58b7ff">OKSIGEN</span> &nbsp;<span class="tag r" id="b">CO</span></div><div class="c big a" style="top:400px;font-size:190px" id="d">200×</div><div class="c" style="top:600px;font-size:50px;text-shadow:0 3px 14px #000" id="e">lebih kuat dari oksigen</div><div class="src" style="top:1262px">Prof. Tjandra Yoga Aditama · detikHealth</div>`);
  pop(q('#b'), T('m2', 'dia')); pop(q('#a'), T('m2', 'oksigen')); slam(q('#d'), T('m2', '200'), 1.1); rise(q('#e'), T('m2', 'lebih')); }
{ const q = scene(T('m3'), T('t0'), `<div class="c mid" style="top:290px" id="a">PAS LAGI TIDUR</div><div class="c mid r" style="top:400px" id="b">SEBELUM SEMPAT<br>NGERASA</div>`); rise(q('#a'), T('m3', 'tidur')); slam(q('#b'), T('m3', 'sebelum')); }
{ const a = T('t0'), q = scene(a, T('t1'), `<div class="c big" style="top:330px" id="h">CEK <span class="a">3 HAL</span></div><div style="position:absolute;left:0;top:560px;width:1080px"><div class="row" id="r1"><div class="num">1</div>Api di tenda</div><div class="row" id="r2"><div class="num">2</div>Arang bekas</div><div class="row" id="r3"><div class="num">3</div>Kamar mandi</div></div>`);
  slam(q('#h'), T('t0', 'cek')); const e = E('t0'); ['#r1', '#r2', '#r3'].forEach((r, i) => rise(q(r), lerp(a + .25, e - .15, i / 2))); }
{ const q = scene(T('t1'), T('t2'), `<div id="p1"><div class="c mid" style="top:270px" id="a"><span class="r">JANGAN</span> ADA API<br>DI DALAM</div><div class="c" style="top:500px"><span class="tag" id="b">ARANG</span> &nbsp;<span class="tag" id="c">KOMPOR PORTABEL</span></div>${X('x', 425, 760)}<div class="c" style="top:600px"><span class="tag g" id="g">SEMUANYA DI LUAR</span></div></div><div id="p2"><div class="c mid" style="top:270px" id="d">BUKA DIKIT<br><span class="r">NGGAK CUKUP</span></div><div class="src" style="top:1262px">Cheshire Fire &amp; Rescue</div></div>`);
  slam(q('#a'), T('t1', 'jangan')); draw(q('#x'), T('t1', 'dalam')); pop(q('#b'), T('t1', 'arang')); pop(q('#c'), T('t1', 'kompor')); pop(q('#g'), T('t1', 'semuanya')); tl.set(q('#x'), { display: 'none' }, T('t1', 'semuanya')); snd('whoosh', T('t1', 'semuanya'), .8);
  tl.set(q('#p1'), { display: 'none' }, T('t1', 'buka')).set(q('#p2'), { opacity: 0 }, 0).set(q('#p2'), { opacity: 1 }, T('t1', 'buka')); slam(q('#d'), T('t1', 'resleting')); }
{ const q = scene(T('t2'), T('t3'), `<div id="p1"><div class="c mid" style="top:280px" id="a">KELIHATAN <span style="color:#aab3bf">MATI</span></div><div class="c big r" style="top:400px" id="b">BERJAM-JAM</div><div class="c" style="top:560px"><span class="tag r" id="c">GASNYA MASIH KELUAR</span></div></div><div id="p2"><div class="c mid" style="top:290px" id="d"><span class="r">JANGAN DISIMPAN</span><br>DI DALAM</div>${X('x', 425, 700)}</div>`);
  slam(q('#a'), T('t2', 'mati'), .8); pop(q('#c'), T('t2', 'masih')); slam(q('#b'), T('t2', 'berjam')); tl.set(q('#p1'), { display: 'none' }, T('t2', 'jangan')); slam(q('#d'), T('t2', 'jangan')); draw(q('#x'), T('t2', 'dalam')); }
{ const q = scene(T('t3'), T('t4'), `<div class="c mid" style="top:290px" id="a">CEK <span class="a">KAMAR MANDI</span></div><div id="p1"><div class="c" style="top:330px"><span class="tag a" id="p">SOLOK · OKTOBER 2025</span></div><div class="card" id="c" style="top:470px;height:380px"><img src="assets/detik-judul.png"><div class="hl" id="h0" style="left:46px;top:60px;width:792px;height:80px;background:#bfe8c9"></div><div class="hl" id="h9" style="left:262px;top:158px;width:428px;height:80px"></div><div class="hl" id="h1" style="left:702px;top:158px;width:162px;height:80px"></div><div class="hl" id="h2" style="left:46px;top:256px;width:510px;height:80px"></div></div><div class="src" style="top:866px">detikSumut · 12 Oktober 2025</div></div><div id="p2"><div class="c mid" style="top:270px" id="d">DIDUGA GAS<br><span class="r">PEMANAS AIR</span></div><div class="c" style="top:490px"><span class="tag" id="e" style="font-size:34px">Penyebab pastinya belum disimpulkan polisi</span></div></div>`);
  slam(q('#a'), T('t3', 'kamar'), .8); tl.set(q('#a'), { display: 'none' }, T('t3', 'solok')).set(q('#p1'), { opacity: 0 }, 0).set(q('#p1'), { opacity: 1 }, T('t3', 'solok')); rise(q('#c'), T('t3', 'solok')); pop(q('#p'), T('t3', 'solok') + .3); mark(q('#h0'), T('t3', 'pengantin'), .4); mark(q('#h9'), T('t3', 'tergeletak'), .3); mark(q('#h1'), T('t3', 'istrinya'), .2); mark(q('#h2'), T('t3', 'istrinya') + .2, .3); tl.set(q('#p1'), { display: 'none' }, T('t3', 'diduga')); slam(q('#d'), T('t3', 'diduga')); pop(q('#e'), T('t3', 'gas')); }
{ const q = scene(T('t4'), T('g1'), `<div class="c" style="top:290px"><span class="tag r" id="a">PEMANAS GAS DI DALAM</span></div><div class="c" style="top:395px"><span class="tag r" id="b">NGGAK ADA VENTILASI</span></div><div class="c mid g" style="top:510px" id="d">MINTA<br>PINDAH KAMAR</div>`); pop(q('#a'), T('t4', 'pemanas')); pop(q('#b'), T('t4', 'nggak')); slam(q('#d'), T('t4', 'minta')); }
{ const face = (m, ex = '') => `<svg width="150" height="150" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#ffc46b"/>${m}${ex}</svg>`, eye = '<circle cx="35" cy="44" r="5" fill="#2a1700"/><circle cx="65" cy="44" r="5" fill="#2a1700"/>';
  const dizzy = face('<path d="M27 38l14 12M41 38L27 50M59 38l14 12M73 38L59 50" stroke="#2a1700" stroke-width="5" stroke-linecap="round"/><path d="M34 70q8-8 16 0t16 0" fill="none" stroke="#2a1700" stroke-width="5" stroke-linecap="round"/>'), sick = `<svg width="150" height="150" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#a9d06a"/>${eye}<path d="M34 74q16-18 32 0" fill="none" stroke="#2a1700" stroke-width="5" stroke-linecap="round"/><ellipse cx="24" cy="60" rx="8" ry="5" fill="#7fae45"/><ellipse cx="76" cy="60" rx="8" ry="5" fill="#7fae45"/></svg>`, weak = face('<path d="M27 46h16M57 46h16" stroke="#2a1700" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="70" rx="8" ry="6" fill="#2a1700"/>');
  const q = scene(T('g1'), T('p1'), `<div id="p1"><div class="c" style="top:560px"><div class="sym" id="a">${dizzy}PUSING</div><div class="sym" id="b">${sick}MUAL</div><div class="sym" id="c">${weak}LEMES</div></div><div class="src" style="top:920px">NHS</div></div><div class="c big g" style="top:290px" id="d">KELUAR</div><div class="c mid" style="top:440px" id="e">CARI UDARA SEGAR</div><div id="p3"><div class="c mid" style="top:340px" id="f">TELEPON</div><div class="c big a" style="top:440px;font-size:260px" id="g">119</div><div class="src" style="top:1262px">Layanan gawat darurat Kemenkes</div></div>`);
  pop(q('#a'), T('g1', 'pusing')); pop(q('#b'), T('g1', 'mual')); pop(q('#c'), T('g1', 'lemes')); const c = T('g1', 'langsung'), d = T('g1', 'telepon'); tl.set(q('#p1'), { display: 'none' }, c); slam(q('#d'), T('g1', 'keluar')); rise(q('#e'), T('g1', 'cari')); snd('whoosh', c, 1); tl.set([q('#d'), q('#e')], { display: 'none' }, d).set(q('#p3'), { opacity: 0 }, 0).set(q('#p3'), { opacity: 1 }, d); rise(q('#f'), d); slam(q('#g'), T('g1', '119'), 1.2); }
{ const q = scene(T('p1'), T('p2'), `<div class="c mid" style="top:290px" id="a">DI LUAR TENDA</div><div class="c big r" style="top:400px" id="b">KENAPA BAHAYA?</div>`); q('#b').style.fontSize = '112px'; rise(q('#a'), T('p1', 'luar')); slam(q('#b'), T('p1', 'bahaya')); }
{ const n = T('p2', '2000'), q = scene(T('p2'), T('p3'), `<div class="c" style="top:270px"><span class="tag" id="s">SIMULASI POLISI</span></div><div class="c big r" style="top:370px;font-size:170px" id="n">0</div><div id="gauge"><div class="bl"><span>Di dalam tenda</span><span class="r">ppm</span></div><div class="bar"><div id="b1" style="background:var(--red);width:100%"></div></div><div id="g2"><div class="bl"><span>Batas aman</span><span class="g">200 ppm</span></div><div class="bar"><div id="b2" style="background:var(--green);width:10%"></div></div></div></div><div class="src" style="top:1262px">Polda Jateng · 15 Juni 2026</div>`);
  pop(q('#s'), T('p2', 'simulasi')); rise(q('#n'), T('p2', 'tungku')); const o = { v: 0 }, el = q('#n'); tl.fromTo(o, { v: 0 }, { v: 2000, duration: Math.max(.5, E('p2', 'ppm') - T('p2', 'bisa')), ease: 'power2.in', onUpdate() { el.textContent = Math.round(o.v / 10) * 10 >= 1000 ? (Math.round(o.v / 10) * 10 / 1000).toFixed(3).replace('.', '.') : String(Math.round(o.v / 10) * 10); } }, T('p2', 'bisa'));
  tl.fromTo(q('#b1'), { scaleX: 0 }, { scaleX: 1, duration: Math.max(.5, E('p2', 'ppm') - T('p2', 'bisa')), ease: 'power2.in' }, T('p2', 'bisa')); snd('thump', n + .1, 1.1); hits.push(n); snd('riser', T('p2', 'bisa'), .7); tl.fromTo(q('#g2'), { opacity: 0 }, { opacity: 1, duration: .25 }, T('p2', 'batas')); tl.fromTo(q('#b2'), { scaleX: 0 }, { scaleX: 1, duration: .35, ease: 'power3.out' }, T('p2', '200')); snd('pop', T('p2', 'batas')); hits.push(T('p2', 'batas')); }
{ const q = scene(T('p3'), T('p4'), `<div class="card" id="c" style="top:280px;height:266px"><img src="assets/polres-ppm.png" style="top:-417px"><div class="hl" id="h1" style="left:380px;top:75px;width:492px;height:50px"></div><div class="hl" id="h2" style="left:46px;top:137px;width:780px;height:50px"></div><div class="hl" id="h3" style="left:46px;top:199px;width:196px;height:50px"></div></div><div class="src" style="top:556px">Polda Jateng</div><div class="c big r" style="top:610px;font-size:104px" id="b">TETAP MASUK</div>`);
  rise(q('#c'), T('p3')); mark(q('#h1'), T('p3', 'gasnya'), .3); slam(q('#b'), T('p3', 'masuk'), 1.2); mark(q('#h2'), T('p3', 'lewat') - .1, .3); mark(q('#h3'), T('p3', 'batas'), .2); }
{ const q = scene(T('p4'), T('c1'), `<div class="c big g" style="top:290px" id="a">TARUH JAUH</div><div class="c mid" style="top:440px" id="b">MATIIN TOTAL</div>${OK('k', 425, 560)}`); slam(q('#a'), T('p4', 'jauh')); snd('whoosh', T('p4', 'taruh'), .7); slam(q('#b'), T('p4', 'matiin')); draw(q('#k'), T('p4', 'total'), false); }
{ const s = T('c1'), q = scene(s, DUR + 1, `<div class="c mid" style="top:270px;font-size:80px" id="h">KIRIM KE <span class="a">GRUP KELUARGA</span></div><div id="phone"><div class="hd">Keluarga Besar</div><div class="msg" id="m1" style="left:34px;top:190px;background:#22324a">Besok jadi ke gunung ya!</div><div class="msg" id="m2" style="right:34px;top:290px;width:430px;height:330px;background:#1f5c43;padding:14px"><div style="height:220px;border-radius:18px;background:linear-gradient(160deg,#16284a,#c46a2c);display:grid;place-items:center"><svg width="90" height="90" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff"/><path d="M40 30l32 20-32 20z" fill="#0b111d"/></svg></div><div style="padding:14px 8px;font-size:34px">Tonton dulu sebelum packing</div></div><div class="msg" id="m3" style="left:34px;top:655px;background:#22324a">Untung dikasih tau 🙏</div></div><div class="c" style="top:1222px"><span class="tag a" id="f" style="font-size:52px">Follow @ryanhadiii</span></div>`);
  rise(q('#phone'), s); slam(q('#h'), T('c1', 'grup')); pop(q('#m1'), s + .25, .5); pop(q('#m2'), T('c1', 'sebelum')); pop(q('#m3'), T('c1', 'berangkat')); pop(q('#f'), E('c1') + .1, .9); }
// evidence cards never sit still
[['k1', 'k2'], ['k3', 'k4'], ['t3', 't4'], ['p3', 'p4']].forEach(([a, b]) => { const c = [...scenes.children].find(d => d.dataset.at == T(a)).querySelector('.card'); tl.fromTo(c, { scale: 1 }, { scale: 1.05, duration: T(b) - T(a), ease: 'none' }, T(a)); });
// step progress bar
{ const h = $('#hud'), b = [...h.querySelectorAll('b')], st = [T('t1'), T('t2'), T('t3'), T('g1')]; tl.set(h, { visibility: 'visible' }, st[0]).set(h, { visibility: 'hidden' }, st[3]); b.forEach((e, i) => tl.fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: st[i + 1] - st[i] - .05, ease: 'none' }, st[i])); }

// ---------- captions: 2-4 words, current word in amber ----------
{ const cap = $('#cap'), G = []; let g = []; const flush = () => { if (g.length) G.push(g); g = []; };
  W.forEach((w, i) => { const len = [...g, w].map(x => x.text).join(' ').length; if (g.length && (g[0].line !== w.line || len > 24 || g.length >= 4)) flush(); g.push(w); if (/[.?!,]$/.test(w.text)) flush(); }); flush();
  G.forEach((a, i) => { const d = document.createElement('div'); d.className = 'g0'; a.forEach((w, j) => { const s = document.createElement('span'); s.textContent = w.text.replace(/[.,]$/, ''); d.append(s, j < a.length - 1 ? ' ' : ''); const e = j < a.length - 1 ? a[j + 1].start : w.end + .05; tl.set(s, { className: 'on' }, w.start).set(s, { className: '' }, e); });
    cap.append(d); const nx = G[i + 1]?.[0].start ?? DUR, end = Math.min(nx, a.at(-1).end + .45); tl.set(d, { visibility: 'visible' }, i ? a[0].start : 0).set(d, { visibility: 'hidden' }, end); tl.fromTo(d, { y: 10, scale: .96 }, { y: 0, scale: 1, duration: .12, ease: 'power2.out' }, a[0].start); }); }

// ---------- 3D driver ----------
const gl = $('#gl'), world = createWorld(gl, 1080, 1920), dim = $('#dim');
function draw3d(t) {
  let i = beats.length - 1; while (i > 0 && beats[i].s > t + 1e-4) i--; const b = beats[i], e = beats[i + 1]?.s ?? DUR, k = clamp((t - b.s) / (e - b.s)), q = 1 - (1 - k) ** 1.6, c = L3(b.c0, b.c1, q), p = b.f(t, b.s);
  if (p.shiver) c[3] += p.shiver; world.render({ t, ...p, cam: { p: c.slice(0, 3), l: c.slice(3, 6), fov: c[6] } }); dim.style.opacity = (b.dim || 0) * S(b.s - .01, b.s + .18, t);
}
const clock = { t: 0 }; tl.to(clock, { t: DUR, duration: DUR, ease: 'none', onUpdate: () => draw3d(tl.time()) }, 0);
beats.slice(1).forEach(b => snd('cut', b.s, .5));
window.__timelines = window.__timelines || {}; window.__timelines.main = tl; window.__sfx = sfx; window.__beats = beats.map(b => b.s); window.__hits = [...hits, ...lampHits, ...beats.map(b => b.s)].sort((a, b) => a - b); window.DUR = DUR;
window.renderFrame = t => { tl.seek(t, false); draw3d(t); };
window.ready = Promise.all([document.fonts.load('800 60px PJ'), document.fonts.load('700 60px PJ'), ...[...document.images].map(i => i.decode())]).then(() => window.renderFrame(0));
