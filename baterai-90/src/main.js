// Apinya di lantai satu. Case: Kemayoran, 9 Dec 2025, and Bekasi, 9 Dec 2026. Causes stay "diduga".
import { T, E, DUR, S, lerp, hits, snd, beat, cam, scene, show, proof, quiz, pin, X, draw, hide, steps, start } from './engine.js';
import { createWorld } from './world-kit.js';

const tw = (o = {}) => ({ set: 'tower', day: 1, people: [], ...o }), cl = (o = {}) => ({ set: 'cells', ...o }), lv = (o = {}) => ({ set: 'living', lamp: .55, people: [], ...o });
const WIDE = [cam(1.2, 5.0, 20, 0, 3.3, 0, 46), cam(.6, 4.9, 18.6, 0, 3.3, 0, 46)], F1 = [cam(.5, 1.7, 6.6, -.6, .55, -.4, 44), cam(.1, 1.5, 5.6, -.7, .55, -.4, 44)], F3 = (x = -.3, d = 7.4) => [cam(x + .5, 4.5, d, x, 3.35, -.3, 42), cam(x + .2, 4.4, d - .7, x, 3.35, -.3, 42)];
const PH = [cam(-.1, 1.75, .9, -.85, .5, -1.32, 42), cam(-.3, 1.55, .5, -.88, .5, -1.32, 42)], ROOM = [cam(1.5, 2.0, 5.0, -.35, .75, -1.2, 46), cam(1.1, 1.9, 4.5, -.4, .75, -1.2, 46)];
const fl = n => (n - 1) * 1.5, staff = (o = {}) => [[-.6, 2, 0], [-1.3, 3, .4], [.1, 3, -.4], [-.9, 4, .3], [.2, 4, -.6], [-.5, 5, .2], [-1.2, 6, .5], [.2, 6, -.3]].map(([x, n, ry]) => ({ x, y: fl(n), z: .1, ry, s: .76, ...o }));
const burnPhone = k => ({ hot: k, fire: { at: [-.9, .58, -1.32], k, w: .28, s: .42, h: .75 }, plume: { at: [-.9, .8, -1.3], k: k * .8, h: 2.3, w: .6, ceil: 2.45 } });

// ---------- 3D ----------
beat(0, cam(.9, 2.0, 8.0, -.7, .5, -.4, 46), cam(.2, 1.6, 6.0, -.8, .55, -.4, 46), () => tw({ burn: 1, smoke: .22 }));
{ const a = T('h2', 'tiga'), b = T('h2', 'empat'); beat(T('h2') - .1, ...WIDE, t => tw({ burn: 1, smoke: lerp(.25, .85, S(T('h2'), a, t)), hl: [0, 0, S(a, a + .15, t), S(b, b + .15, t), 0, 0] })); }
beat(T('q1'), cam(3.4, .9, 7.8, .4, 4.2, 0, 54), cam(3.0, .9, 7.0, .4, 4.6, 0, 54), () => tw({ burn: 1, smoke: .9 }));
beat(T('a1'), ...WIDE, () => tw({ people: staff() }));
beat(T('a1', 'jam'), ...F3(-.4, 7.8), t => tw({ people: staff({ bow: .1 + .05 * Math.sin(t * 3) }) }), { dim: .1 });
beat(T('a2'), cam(-2.4, 5.4, 19, 0, 3.4, 0, 46), cam(-1.8, 5.2, 17.6, 0, 3.4, 0, 46), () => tw({ burn: 1, smoke: 1 }), { dim: .5 });
beat(T('a2', 'pemicunya'), cam(-.8, 1.1, 2.9, -1.35, .55, -.9, 42), cam(-1.1, 1.0, 2.2, -1.35, .6, -.9, 42), () => tw());
beat(T('a2', 'juga'), ...PH, () => lv());
beat(T('q2'), ...ROOM, () => lv({ people: [{ x: .75, z: -.6, ry: -.6, bow: .3 }] }));
beat(T('a3'), cam(2.6, 5.0, 6.4, -.2, .7, 0, 42), cam(2.0, 4.6, 5.8, -.2, .7, 0, 42), () => cl());
beat(T('a3', 'di'), cam(-.6, 1.4, 3.6, -1.35, .5, -.9, 42), cam(-1.0, 1.3, 2.9, -1.35, .5, -.9, 42), () => tw());
beat(T('a3', 'rumah') - .1, ...PH, () => lv());
beat(T('a3', 'sampai'), cam(2.3, 1.9, 3.7, .95, .65, -1.4, 48), cam(2.0, 1.8, 3.3, .95, .65, -1.4, 48), () => lv({ moto: 1, lamp: .8 }));
beat(T('q3'), ...F1, () => tw({ burn: 1, smoke: .2 }));
beat(T('a4'), cam(1.2, 1.6, 6.8, -.2, .5, 0, 44), cam(.9, 1.5, 6.2, -.2, .5, 0, 44), t => tw({ burn: 1, smoke: .2, apar: Math.max(0, Math.floor((t - T('a4', 'lima') + .2) / .22) + 1), people: [{ x: .5, z: .2, s: .76, ry: -1.4, armX: .9, bow: .15 }] }));
beat(T('a4', 'tetap'), cam(.2, 1.4, 5.4, -.9, .6, -.4, 44), cam(-.2, 1.3, 4.6, -1.0, .6, -.4, 44), t => tw({ burn: 1.25, smoke: .32, apar: 5 }));
beat(T('q4'), cam(1.2, .9, 4.0, .28, .35, .7, 42), cam(1.0, .8, 3.6, .28, .35, .7, 42), () => tw({ burn: 1, apar: 5 }));
{ const s = T('a5', 'satu'), m = T('a5', 'manasin'), n = T('a5', 'terus'); beat(T('a5'), cam(2.4, 4.8, 6.4, -.2, .7, 0, 42), cam(2.0, 4.4, 5.8, -.2, .7, 0, 42), () => cl());
  beat(s, cam(1.2, 3.8, 4.8, -.5, 1.0, .8, 42), cam(.6, 3.4, 4.0, -.5, 1.0, .8, 42), t => cl({ heat: .2 * S(s, s + .6, t), plume: { at: [-.44, 1.9, .88], k: .25 * S(s + .3, m, t), h: 2, w: .3, s: .4, g: .4 } }));
  beat(m, cam(2.2, 5.0, 6.0, -.2, .7, 0, 42), cam(1.8, 5.2, 6.4, -.1, .7, 0, 42), t => cl({ heat: lerp(.2, .62, S(m, n, t)) + .38 * S(n, n + .7, t), plume: { at: [-.2, 1.9, .2], k: .5 * S(m, n + .5, t), h: 3, w: 1.0, g: .35 } })); }
{ const n = T('a6', 'nyala'), b = T('a6', 'dan'); beat(T('a6'), cam(1.6, 4.4, 6.2, -.1, .8, 0, 42), cam(1.3, 4.0, 5.6, -.1, .8, 0, 42), t => cl({ heat: 1, dead: S(T('a6'), T('a6', 'padam'), t) * (1 - S(n - .1, n + .15, t)), plume: { at: [0, 1.9, 0], k: .5, h: 3, w: 1.0, g: .35 }, fire: t > n ? { at: [-.2, 1.9, .3], k: S(n, n + .3, t), w: 1.2, s: 1.3, h: 1.5 } : null }));
  beat(b, cam(1.2, 2.2, 6.6, 0, 2.6, 0, 46), cam(1.0, 2.2, 6.0, 0, 2.8, 0, 46), () => cl({ heat: 1, plume: { at: [0, 1.9, 0], k: 1, h: 4.2, w: 1.5, g: .1, s: .9 }, fire: { at: [-.2, 1.9, .3], k: .9, w: 1.2, s: 1.2, h: 1.3 } })); }
beat(T('q5'), ...F3(-.4, 8), t => tw({ smoke: .62, people: staff({ arm: .2 }) }));
{ const n = T('a7', 'di'), k = T('a7', 'lantai'); beat(T('a7'), cam(2.8, 2.4, 13, .6, 2.6, 0, 50), cam(2.4, 4.2, 13, .5, 3.4, 0, 50), (t, s) => tw({ burn: 1, smoke: lerp(.12, .6, S(s, n, t)) })); beat(n, ...WIDE, t => tw({ burn: 1, smoke: lerp(.6, 1.05, S(n, k, t)), hl: [0, 0, 0, 0, 0, S(k, k + .3, t)] })); }
beat(T('q6'), ...F3(-.2, 6.4), () => tw({ smoke: .45, people: [null, { x: -.2, y: 3, z: .3, s: .78, ry: .4 }] }));
const me = (o = {}) => [null, { x: .1, y: 3, z: .45, s: .78, ...o }];
beat(T('a8'), ...F3(.2, 6.6), t => tw({ smoke: .8, clear: 3, people: me({ ry: 1.1 }) }), { dim: .1 });
beat(T('a8', 'tangganya'), cam(2.6, 4.4, 5.2, 1.3, 3.6, -.2, 46), cam(2.4, 4.3, 4.7, 1.3, 3.6, -.2, 46), () => tw({ smoke: 1, clear: 3, people: me({ x: .45, ry: 1.3 }) }), { dim: .1 });
beat(T('a8', 'naik'), ...F3(.2, 7.6), () => tw({ smoke: 1, clear: 3, people: me({ ry: .3 }) }), { dim: .35 });
beat(T('q7'), cam(3.0, 3.4, 9.0, .9, 5.2, 0, 50), cam(2.8, 3.8, 8.4, .9, 5.6, 0, 50), () => tw({ smoke: 1 }), { dim: .3 });
{ const m = T('a9', 'masuk'), d = T('a9', 'tutup'), c = T('a9', 'sumpel'); beat(T('a9'), cam(2.6, 5.0, 8.4, 1.2, 4.6, 0, 46), cam(2.6, 6.4, 8.2, 1.2, 6.0, 0, 46), (t, s) => { const u = (t - s) / (m - s); return tw({ smoke: 1, people: [null, { x: 1.5, y: 3.2 + u * 2.6, z: .5 - .7 * ((u * 2) % 1), s: .74, ry: 3.1, step: Math.sin(t * 13) * .6, bow: .2 }] }); });
  beat(m, ...F3(-.1, 7.2), (t, s) => tw({ smoke: 1, clear: 3, people: me({ x: lerp(1.3, -.6, S(s, s + 1.2, t)), ry: -1.4, step: Math.sin(t * 11) * .5 * (1 - S(s + .9, s + 1.2, t)) }), hl: [0, 0, 0, 0, 0, 0] }));
  beat(d, cam(-1.0, 4.2, 5.4, .5, 3.4, .2, 44), cam(-.7, 4.1, 4.9, .6, 3.4, .2, 44), t => tw({ smoke: 1, clear: 3, door: S(d, d + .4, t), people: me({ x: .3, z: .7, ry: 1.5, armX: .9 }) }));
  beat(c, cam(-.9, 3.9, 4.0, .75, 3.25, .5, 42), cam(-.7, 3.8, 3.5, .78, 3.2, .5, 42), t => tw({ smoke: 1, clear: 3, door: 1, cloth: t > T('a9', 'celahnya') - .1 ? 1 : 0, people: me({ x: .25, z: .6, ry: 1.5, kneel: 1, armX: .8, bow: .5 }) })); }
beat(T('a10'), cam(0, 4.6, 6.4, -.5, 3.75, -.3, 44), cam(-.2, 4.5, 5.8, -.5, 3.7, -.3, 44), () => tw({ smoke: 1, clear: 3, door: 1, cloth: 1, people: me({ x: -.5, z: .1, ry: .2, armX: 1.3, bow: .15 }) }));
beat(T('a10', 'terus'), cam(.4, 4.6, 5.8, -.5, 3.5, -1, 42), cam(.1, 4.5, 5.0, -.5, 3.55, -1, 42), t => tw({ smoke: 1, clear: 3, door: 1, cloth: 1, people: me({ x: -.4, z: -.85, ry: Math.PI, arm: .72 + .22 * Math.sin(t * 9) }) }));
{ const m = T('a11', 'merunduk'); beat(T('q7b'), ...F3(0, 7.4), t => tw({ smoke: .5, people: me({ x: -.6, ry: 1.2 }) })); beat(m, cam(.6, 3.9, 6.4, .2, 3.15, 0, 42), cam(.9, 3.8, 6.0, .6, 3.0, 0, 42), (t, s) => tw({ smoke: .5, people: me({ x: lerp(-.9, 1.5, S(s, E('a11') + .3, t)), ry: 1.5, bow: 1.5, step: Math.sin(t * 11) * .45, s: .76 }) })); }
beat(T('q8'), ...ROOM, () => lv({ lamp: .9, moto: 1 }));
beat(T('a12'), cam(-1.0, 2.2, 5.8, -.3, .85, -1.2, 48), cam(-.6, 2.1, 5.2, -.3, .85, -1.2, 48), () => lv({ lamp: .35 }), { dim: .3 });
beat(T('a12', 'persis'), cam(1.0, 2.0, 5.2, -.3, .85, -1.2, 48), cam(.8, 1.9, 4.8, -.3, .85, -1.2, 48), () => lv({ lamp: .35 }), { dim: .3 });
beat(T('a12', 'hp'), ...PH, () => lv({ lamp: .3 }));
{ const m = T('a13', 'meledak'), r = T('a13', 'tiga'); beat(T('a13'), cam(.2, 1.6, 1.6, -.8, .7, -1.3, 44), cam(.4, 1.7, 2.1, -.8, .8, -1.3, 44), t => lv({ lamp: .3, ...burnPhone(S(m, m + .2, t)) }));
  beat(r, cam(1.5, 2.1, 5.2, -.35, .95, -1.2, 46), cam(1.3, 2.0, 4.8, -.35, .95, -1.2, 46), () => lv({ lamp: .15, hot: 1.6, fire: { at: [-1.0, .7, -1.5], k: 1.3, w: 1.1, s: 1.0, h: 1.3 }, plume: { at: [-.9, 1.0, -1.4], k: 1, h: 2.4, w: 1.1, ceil: 2.3, s: .8 } }), { dim: .15 }); beat(T('a13', 'satu'), cam(0, 2.0, 5.4, -.1, 1.0, -1.2, 46), cam(0, 2.0, 5.0, -.1, 1.0, -1.2, 46), () => lv({ lamp: .12, phone: null, plume: { at: [-.9, .8, -1.4], k: .5, h: 2.4, w: .8, ceil: 2.3 } }), { dim: .5 }); }
beat(T('q9'), ...PH, () => lv({ lamp: .4 }));
beat(T('a14'), cam(1.2, 1.9, 4.6, -.7, .6, -1.3, 44), cam(.8, 1.8, 4.0, -.7, .6, -1.3, 44), () => lv({ lamp: .3 }));
beat(T('a14', 'jangan', 1), ...PH, t => lv({ lamp: .6, pillow: t > T('a14', 'ketutup') ? 2 : 1 }));
beat(T('a14', 'kalau'), cam(.3, 1.15, -.2, -.88, .6, -1.32, 40), cam(.05, 1.0, -.45, -.88, .6, -1.32, 40), t => lv({ lamp: .8, phone: .2, pillow: 0, bulge: S(T('a14', 'kembung') - .3, T('a14', 'kembung') + .3, t) }));
beat(T('a15'), cam(2.3, 1.9, 4.0, 1.0, .65, -1.4, 48), cam(2.0, 1.8, 3.6, 1.0, .65, -1.4, 48), () => lv({ moto: 1, lamp: .8 }));
beat(T('a15', 'kalau'), cam(-.4, 1.8, 4.2, 1.0, .75, -1.4, 48), cam(-.1, 1.7, 3.8, 1.0, .75, -1.4, 48), t => lv({ moto: 1, lamp: .4, hot: 0, fire: { at: [1.2, .55, -1.2], k: S(T('a15', 'kebakar') - .2, T('a15', 'kebakar') + .3, t) * 1.2, w: 1.1, s: .95, h: 1.3 }, plume: { at: [1.2, .9, -1.3], k: .9 * S(T('a15', 'kebakar') - .1, T('a15', 'nggak'), t), h: 2.3, w: .9, ceil: 2.35 } }));
beat(T('q10'), ...PH, () => lv({ lamp: .5, hot: .45, plume: { at: [-.9, .6, -1.32], k: .55, h: 2, w: .4, g: .4, s: .4 } }));
{ const k = T('a16', 'keluar'), d = T('a16', 'tutup'), p = T('a16', 'telepon'), sm = q => ({ hot: .5, plume: { at: [-.9, .6, -1.32], k: q, h: 2.3, w: .7, ceil: 2.4, g: .25 } }); beat(T('a16'), cam(1.4, 1.9, 4.6, -.3, .8, -1.2, 46), cam(1.2, 1.8, 4.2, -.3, .8, -1.2, 46), () => lv({ lamp: .5, ...sm(.7), people: [null, { x: .15, z: -.3, ry: -2.2, armX: .7 }] }));
  beat(k, cam(-.3, 1.8, 4.8, .9, .95, -1.6, 46), cam(0, 1.7, 4.3, 1.0, .95, -1.6, 46), (t, s) => lv({ lamp: .5, ...sm(.9), door: 1 - S(d, d + .4, t), people: t < d + .15 ? [null, { x: lerp(.1, 1.5, S(s, d, t)), z: lerp(-.4, -2.1, S(s, d, t)), ry: 2.5, step: Math.sin(t * 12) * .5 }] : [] }));
  beat(p, cam(.6, 1.7, 4.2, 1.2, 1.0, -2, 44), cam(.8, 1.7, 3.8, 1.3, 1.0, -2, 44), () => lv({ lamp: .4, ...sm(1) }), { dim: .25 }); }
beat(T('c1'), ...PH, () => lv({ lamp: .5 }));
beat(T('c1', 'terus'), cam(1.7, 2.0, 5.2, -.3, .85, -1.2, 46), cam(1.3, 1.9, 4.8, -.3, .85, -1.2, 46), () => lv({ lamp: .9, moto: 0, people: [{ x: .15, z: -.9, ry: -.3 }, { x: .85, z: -.6, ry: -.6, s: .8 }] }));
for (let i = 1; i <= 10; i++) snd('pop', T('q' + i), .9); snd('pop', T('q7b'), .9); snd('riser', T('a7') - .5, .7); snd('riser', T('q7'), .6); [T('a6', 'nyala'), T('a13', 'meledak'), T('a9', 'pintu'), T('a16', 'tutup') + .3].forEach(t => { snd('thump', t, 1.2); hits.push(t); }); for (let i = 0; i < 5; i++) snd('tick', T('a4', 'lima') - .2 + i * .22, .9);

// ---------- text ----------
show(0, T('q1'), [['big', 'APINYA DI<br><span class="r">LANTAI 1</span>', 0, T('h2'), { size: 146 }], ['mid', 'KORBAN TERBANYAK', T('h2', 'korban'), T('h2', 'lantai') - .05], ['big', 'LANTAI 3 & 4', T('h2', 'lantai'), 0, { c: 'r', size: 124 }]]);
pin('KENAPA LANTAI 3 & 4?', T('q1'), T('a7', 'naik'), 'ASAPNYA NAIK');
{ const a = T('a1', 'jam'), p = T('a2', 'pemicunya'); proof(T('a1'), a, 'kemayoran.png', 310, 'detikNews · Des 2025', [[48, 124, 560, 70, T('a1', 'jakarta')], [48, 204, 177, 70, T('a1', '2025')]]); show(a, T('q2'), [['mid', 'JAM MAKAN SIANG', a, T('a2')], ['tag', 'KANTOR · 6 LANTAI', T('a1', 'kantor'), T('a2'), { top: 460 }], ['big', '22 ORANG', T('a2'), p, { size: 170, c: 'r' }], ['tag', 'MENINGGAL', T('a2', 'meninggal'), p, { top: 540 }], ['mid', 'DIDUGA PEMICUNYA', T('a2', 'diduga') - .3, T('a2', 'juga')], ['big', 'ADA DI<br><span class="a">KANTONG LO</span>', T('a2', 'juga'), 0, { size: 124 }]]); }
show(T('a3'), T('q3'), [['big', 'BATERAI', T('a3'), T('a3', 'di'), { c: 'a', size: 180 }], ['mid', 'BATERAI <span class="a">DRONE</span>', T('a3', 'baterai', 1), T('a3', 'rumah') - .1], ['tag', 'DI RUMAH', T('a3', 'rumah'), T('a3', 'hp'), { top: 330 }], ['tag', 'HP', T('a3', 'hp'), 0, { top: 330, c: 'a' }], ['tag', 'POWER BANK', T('a3', 'power'), 0, { top: 440, c: 'a' }], ['tag', 'MOTOR LISTRIK', T('a3', 'motor') - .1, 0, { top: 550, c: 'a' }]]);
show(T('a4'), T('q4'), [['mid', 'ADA', T('a4'), T('a4', 'lima') - .1], ['big', '5 APAR', T('a4', 'lima') - .1, T('a4', 'tetap'), { size: 180 }], ['tag', 'UDAH DIPAKAI', T('a4', 'dipakai') - .1, T('a4', 'tetap'), { top: 560 }], ['big', 'TETAP GAGAL', T('a4', 'nggak') - .15, 0, { c: 'r', size: 120 }]]);
show(T('a5'), T('q5'), [['big', 'BEDA', T('a5', 'beda') - .3, T('a5', 'satu'), { c: 'a', size: 180 }], ['mid', '1 SEL KEPANASAN', T('a5', 'sel'), T('a5', 'manasin')], ['mid', 'MANASIN SEBELAHNYA', T('a5', 'manasin'), T('a5', 'terus'), { size: 82 }], ['big', 'NYAMBUNG', T('a5', 'nyambung') - .2, T('a6'), { c: 'r', size: 140 }], ['mid', 'UDAH PADAM...', T('a6', 'padam') - .2, T('a6', 'nyala')], ['big', 'NYALA LAGI', T('a6', 'nyala'), T('a6', 'dan'), { c: 'r', size: 134 }], ['big', 'ASAP<br>BERACUN', T('a6', 'asapnya'), 0, { c: 'r' }]]);
show(T('a7'), T('q6'), [['big', 'ASAP NAIK', T('a7', 'naik') - .25, T('a7', 'di'), { c: 'a', size: 146 }], ['big', 'SAMPAI<br><span class="r">LANTAI 6</span>', T('a7', 'sampai'), 0, { size: 128 }]]);
show(T('a8'), T('a8', 'naik') - .07, [['big', 'TEBAK DULU', T('a8', 'tebak'), T('a8', 'di'), { c: 'a', size: 128 }], ['mid', 'LO DI LANTAI 3', T('a8', 'di'), T('a8', 'tangganya')], ['big', 'TANGGA<br><span class="r">PENUH ASAP</span>', T('a8', 'tangganya'), 0, { size: 124 }]]);
quiz(T('a9', 'bareng'), [['Naik ke atap', T('a8', 'naik')], ['Turun', T('a8', 'turun')], ['Masuk ruangan', T('a8', 'masuk')]], T('a9'), 2);
show(T('a9', 'bareng'), T('q8'), [['mid', 'LARI BARENG <span class="r">ASAP</span>', T('a9', 'bareng'), T('a9', 'masuk')], ['mid', 'RUANGAN<br><span class="g">BERJENDELA</span>', T('a9', 'ruangan'), T('a9', 'tutup')], ['big', 'TUTUP PINTU', T('a9', 'tutup'), T('a9', 'sumpel'), { c: 'g', size: 124 }], ['mid', 'SUMPEL <span class="g">CELAHNYA</span>', T('a9', 'sumpel'), T('a10')], ['big', '113', T('a10', '113') - .1, T('a10', 'terus'), { c: 'a', size: 260 }], ['tag', 'PEMADAM KEBAKARAN', T('a10', '113') + .4, T('a10', 'terus'), { top: 620 }], ['mid', 'KASIH TANDA', T('a10', 'kasih'), T('q7b')], ['tag', 'DARI JENDELA', T('a10', 'jendela'), T('q7b'), { top: 460 }], ['mid', 'ASAP MASIH <span class="g">TIPIS?</span>', T('q7b', 'asapnya'), T('a11')], ['big', 'MERUNDUK', T('a11'), T('a11', 'keluar'), { size: 140 }], ['big', 'KELUAR', T('a11', 'keluar'), 0, { c: 'g', size: 180 }]]);
{ const h = T('a12', 'hp'); proof(T('a12'), h, 'bekasi.png', 310, 'detikSumut · Des 2026', [[48, 44, 674, 70, T('a12', 'desember')], [48, 204, 375, 70, T('a12', '2026')]]); show(T('a12', 'persis'), h, [['tag', 'PERSIS SETAHUN KEMUDIAN', T('a12', 'persis'), 0, { top: 710, c: 'a' }]]);
  show(h, T('q9'), [['mid', 'HP LAGI <span class="a">DICAS</span>', h, T('a12', 'jam')], ['big', 'JAM 1 PAGI', T('a12', 'jam'), T('a13'), { size: 136 }], ['big', 'DIDUGA<br><span class="r">MELEDAK</span>', T('a13', 'meledak') - .15, T('a13', 'tiga'), { size: 146 }], ['big', '3 RUMAH', T('a13', 'tiga'), T('a13', 'satu'), { c: 'r', size: 180 }], ['mid', '1 ORANG MENINGGAL', T('a13', 'orang') - .1]]); }
show(T('a14'), T('q10'), [['mid', 'JANGAN DITINGGAL<br><span class="r">TIDUR</span>', T('a14', 'ditinggal'), T('a14', 'jangan', 1)], ['mid', 'JANGAN DI <span class="r">KASUR</span>', T('a14', 'kasur') - .2, T('a14', 'ketutup')], ['mid', 'KETUTUP <span class="r">BANTAL</span>', T('a14', 'ketutup'), T('a14', 'kalau')], ['big', 'KEMBUNG?', T('a14', 'kembung') - .2, T('a14', 'stop'), { c: 'a', size: 160 }], ['big', 'STOP PAKAI', T('a14', 'stop'), T('a15'), { c: 'r', size: 134 }], ['mid', 'MOTOR LISTRIK', T('a15'), T('a15', 'jangan')], ['mid', 'JANGAN DI<br><span class="r">JALAN KELUAR</span>', T('a15', 'jangan'), T('a15', 'kalau')], ['big', 'NGGAK ADA<br>PINTU', T('a15', 'nggak'), 0, { c: 'r', size: 140 }]]);
show(T('a16'), T('c1'), [['big', 'JANGAN<br>DIPADAMIN', T('a16'), T('a16', 'keluar'), { c: 'r' }], ['big', 'KELUAR', T('a16', 'keluar'), T('a16', 'tutup'), { c: 'g', size: 190 }], ['big', 'TUTUP PINTU', T('a16', 'tutup'), T('a16', 'telepon'), { c: 'g', size: 124 }], ['mid', 'TELEPON DAMKAR', T('a16', 'telepon')], ['big', '113', T('a16', 'damkar'), 0, { c: 'a', top: 430, size: 230 }]]);
show(T('c1'), DUR + 1, [['big', 'MALAM INI', T('c1'), T('c1', 'cek'), { size: 150 }], ['mid', 'HP LO<br><span class="a">DICAS DI MANA?</span>', T('c1', 'cek'), T('c1', 'terus')], ['mid', 'KIRIM KE<br><span class="a">ORANG RUMAH</span>', T('c1', 'terus')], ['tag', 'DIKIRA AMAN · @ryanhadiii', E('c1') + .1, 0, { top: 1130, c: 'a' }]]);
steps([.02, T('a3'), T('q5'), T('q6'), T('q8'), T('q9'), DUR]);
start(createWorld);
