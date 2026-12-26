import { T, DUR, S, lerp, clamp, cam, beat, scene, slam, pop, rise, snd, show, steps, start, tl, hits, tick, X, draw } from './engine.js';
import { flat, host, board, comment } from './flat.js';
import { createWorld } from './office.js';
const t1 = T('t1'), t2 = T('t2'), t3 = T('t3'), t4 = T('t4'), t5 = T('t5'), p1 = T('p1'), q1 = T('q1'), c1 = T('c1'), bl = t => (t + .3) % 2.3 < .1 ? 1 : 0, talk = t => .25 + .5 * Math.abs(Math.sin(t * 11));
steps([T('h2'), t1, t2, t3, t4, t5, p1]);
// five phones on the desk, one per account: the thread through the video
const PH = (t, up = -1) => [0, 1, 2, 3, 4].map(i => ({ at: [(i - 2) * .225, .965 + (i === up ? .03 : 0), i === up ? .12 : -.05 * Math.abs(i - 2)], rot: [-.06, (i - 2) * -.07 + .1 * Math.sin(t * 1.6 + i), 0], s: 1.08 }));
const close = (i, id, name, n, cut) => { const x = (i - 2) * .225, s = T(id), k = T(id, n); beat(s, cam(x + .2, 1.12, 1.32, x, 1.02, .1, 40), cam(x + .03, 1.06, 1.08, x, 1.02, .1, 40), t => ({ night: .35, phones: PH(t, i) })); show(s, cut, [['mid', name, s, 0, { top: 210, size: 104 }], ['big', `<span class="a">${n}</span> juta`, k, 0, { top: 325, size: 150 }]]); };
// ---------- hook ----------
const sp = T('h1', 'sepi'), mk = T('h1', 'mungkin'), h2 = T('h2'), h2b = T('h2', 'totalnya'), h3 = T('h3'), h3b = T('h3', 'pamer');
beat(0, cam(.35, 1.52, 1.36, -.02, 1.47, -.55, 40), cam(.18, 1.48, 1.16, -.02, 1.47, -.55, 40), t => ({ night: .5, you: { z: -.62, y: .56, brow: .9, smile: -.8, look: [0, -.5], nod: .1, blink: bl(t), hl: [-.13, .6, .2], hr: [.13, .6, .2] }, lap: { at: [0, .78, -.1], rot: [0, Math.PI, 0], s: .8, glow: .7 } }));
show(0, sp, [['big', 'Personal<br>branding lu', 0, 0, { top: 230, size: 144 }]]);
beat(sp, cam(.16, 1.28, 1.6, 0, 1.1, -.1, 40), cam(.04, 1.2, 1.35, 0, 1.08, -.1, 40), () => ({ night: .5, lap: { at: [0, .78, 0], s: 1, screen: 'sepi', glow: 1 } }));
show(sp, mk, [['big', '<span class="r">sepi?</span>', sp, 0, { top: 260, size: 210 }]]);
const me = [[-.3, .35], [.3, .35], [-.62, -.35], [0, -.4], [.62, -.35]];
beat(mk, cam(.5, 1.95, 3.7, 0, 1.86, 0, 40), cam(.1, 1.86, 3.2, 0, 1.86, 0, 40), (t, s) => ({ desk: false, clones: me.map(([x, z], i) => t < s + i * .28 ? null : { x, z, y: .92 + (z < 0 ? .16 : 0) + .03 * Math.abs(Math.sin(t * 5 + i)), ry: x * -.25, stand: true, smile: .9, open: talk(t + i), brow: .4, blink: bl(t + i * .4), tilt: .1 * Math.sin(t * 3 + i), hl: i % 2 ? [-.05, .4, .22] : [-.3, .02, .1], hr: i % 2 ? [.3, .02, .1] : [.05, .4, .22] }) }));
for (let i = 0; i < 5; i++) { hits.push(mk + i * .28); snd('pop', mk + i * .28, .8); }
show(mk, h2, [['big', 'isinya', T('h1', 'isinya'), 0, { top: 215, size: 120 }], ['big', '<span class="a">LU SEMUA</span>', T('h1', 'semua') - .12, 0, { top: 335, size: 176 }]]);
beat(h2, cam(-1.0, 1.35, 2.5, 0, 1.03, 0, 40), cam(-.15, 1.25, 3.0, 0, 1.08, 0, 40), t => ({ night: .35, phones: PH(t).map((p, i) => { const k = S(h2 + .1 + i * .14, h2 + .4 + i * .14, t); return { ...p, at: [p.at[0], p.at[1] + (1 - k) * 1.1, p.at[2]] }; }) }));
for (let i = 0; i < 5; i++) snd('tick', h2 + .36 + i * .14, .9);
show(h2, h2b, [['big', 'Video paling<br><span class="a">viral</span>', T('h2', 'paling'), T('h2', '5'), { top: 220, size: 136 }], ['big', '<span class="a">5</span> akun', T('h2', '5'), 0, { top: 215, size: 170 }], ['mid', 'personal branding', T('h2', 'personal'), 0, { top: 400, size: 84 }]]);
flat(h2b, [80, 70]); { const k = T('h2', '113'), q = board(h2b, h3, [['h', 'Totalnya', h2b, , { top: 280, size: 96 }], ['huge', '<span class="y" id="n">113</span>', k, , { top: 390, size: 400 }], ['ttl', 'juta view', T('h2', 'juta'), , { top: 770, size: 130 }], ['src l', 'Data TikTok, 26 Des 2026', k + .3, , { top: 930 }]]); tick(t => { q('#n').textContent = String(Math.round(113 * (1 - (1 - clamp((t - k) / .7)) ** 3))); }); }
beat(h3, cam(-.45, 1.55, 1.75, 0, 1.5, -.5, 40), cam(-.2, 1.52, 1.55, 0, 1.5, -.5, 40), t => ({ you: { z: -.6, y: .6, smile: .3, turn: .22 * Math.sin((t - h3) * 6), brow: .5, blink: bl(t), hl: [-.3, .3, .3], hr: [.3, .3, .3] } }));
show(h3, h3b, [['big', '<span class="r">Nggak ada</span><br>satu pun', h3, 0, { top: 230, size: 138 }]]);
beat(h3b, cam(.35, 1.55, 1.9, 0, 1.5, -.3, 40), cam(.1, 1.52, 1.65, 0, 1.5, -.3, 40), t => ({ you: { x: -.13, z: -.6, y: .56, smile: 1, open: .5, brow: .5, turn: .35, tilt: .08 * Math.sin(t * 6), blink: 0, look: [.8, 0], hl: [-.3, .02, .1], hr: [.31, .62, .26] }, trophy: { at: [.19, 1.22, -.31], rot: [0, t * 2, 0], s: .8 } }));
{ const q = show(h3b, t1, [['big', 'pamer sukses<br><span class="r">sendiri</span>', h3b, 0, { top: 215, size: 132 }]]), z = scene(h3b, t1, X('x', 680, 950)); draw(z('#x'), T('h3', 'sendiri')); }
// ---------- 1 Vina: answers one comment ----------
const a = T('t1', 'dia'), ab = T('t1', 'kerja');
close(0, 't1', 'Vina Muliana', '28', a);
flat(a, [20, 80]); { const k = T('t1', 'komentar'), q = scene(a, ab, `<div class="h" id="h" style="top:270px;font-size:92px">Cuma jawab</div><div class="ttl" id="b" style="top:380px;font-size:140px"><span class="y">1 komentar</span></div><div class="bub" id="c" style="left:64px;top:620px;width:760px">Ada nggak kerja dari rumah yang gajinya gede?</div>`); rise(q('#h'), T('t1', 'jawab')); slam(q('#b'), T('t1', 'satu')); pop(q('#c'), k); }
beat(ab, cam(.55, 1.52, 1.62, 0, 1.46, -.4, 40), cam(.25, 1.5, 1.42, 0, 1.46, -.4, 40), t => ({ you: { z: -.62, y: .56, smile: .9, open: .15, look: [0, -.4], nod: .08, blink: bl(t), hl: [-.13, .27 + .02 * Math.sin(t * 22), .42], hr: [.13, .27 + .02 * Math.cos(t * 22), .42] }, lap: { at: [0, .78, -.02], rot: [0, Math.PI, 0], s: .8, glow: .3 } }));
show(ab, t2, [['big', 'Kerja dari<br>rumah', ab, 0, { top: 215, size: 132 }], ['tag', 'gaji 2 digit', T('t1', 'gaji'), 0, { top: 510, c: 'g' }]]);
// ---------- 2 Raymond: a hot case in plain words ----------
const b = T('t2', 'dia'), bb = T('t2', 'pakai');
close(1, 't2', 'Raymond Chin', '24', b);
beat(b, cam(-.4, 1.62, 2.3, 0, 1.55, -.3, 40), cam(-.12, 1.58, 2.0, 0, 1.55, -.3, 40), (t, s) => ({ boss: { z: -.6, y: .6, smile: -.2, brow: .8, open: .2, look: [Math.sin(t * 4), .3], blink: bl(t), hl: [-.34, .4, .3], hr: [.34, .4, .3] }, bills: S(s, s + .5, t), billsAt: [0, 0, -1.7], billsDoc: 'koran', pile: { n: Math.round(lerp(10, 80, S(s, bb, t))), at: [0, .78, .05], cols: 3, w: .34 } }));
show(b, bb, [['big', 'Kasus <span class="r">korupsi</span>', T('t2', 'kasus'), 0, { top: 230, size: 122 }], ['mid', 'yang lagi rame', T('t2', 'lagi'), 0, { top: 390, size: 88 }]]);
flat(bb, [85, 78]); { const q = scene(bb, t3, `<div class="h" id="h" style="top:270px;font-size:92px">Pakai bahasa</div><div class="ttl y" id="b" style="top:380px;font-size:138px">tongkrongan</div><div class="bub" id="c" style="left:64px;top:620px">Jadi gini ceritanya...</div>`); rise(q('#h'), bb); pop(q('#c'), T('t2', 'bahasa')); slam(q('#b'), T('t2', 'tongkrongan')); }
// ---------- 3 Felicia: street interview ----------
const c = T('t3', 'dia'), cb = T('t3', 'ada'), cc = T('t3', 'punya');
close(2, 't3', 'Felicia Tjiasaka', '23', c);
const TEEN = t => ({ z: -.3, y: .92, stand: true, blink: bl(t) }), MIC = [.2, 1.38, .16];
beat(c, cam(-.5, 1.66, 2.8, 0, 1.6, -.3, 40), cam(-.2, 1.64, 2.5, 0, 1.62, -.3, 40), t => ({ street: true, desk: false, teen: { ...TEEN(t), smile: .7, look: [.6, 0], tilt: .06 * Math.sin(t * 3), hl: [-.24, .1, .18], hr: [.24, .1, .18] }, mic: { at: MIC, rot: [.2, 0, .9] } }));
show(c, cb, [['tag', 'Bajunya berapa?', T('t3', 'harga'), 0, { top: 230, c: 'a' }], ['big', 'Anak SCBD', T('t3', 'anak'), 0, { top: 340, size: 146 }]]);
beat(cb, cam(.4, 1.7, 2.0, .02, 1.67, -.3, 40), cam(.25, 1.69, 1.82, .02, 1.67, -.3, 40), t => ({ street: true, desk: false, teen: { ...TEEN(t), smile: -.1, brow: .7, look: [-.5, .6], open: talk(t) * .4, tilt: .12, hl: [-.36, .2, .2], hr: [.36, .2, .2] }, mic: { at: MIC, rot: [.2, 0, .9] } }));
show(cb, cc, [['big', '“Nggak tau...”', T('t3', 'nggak'), 0, { top: 260, size: 130 }], ['tag', 'jawabannya', T('t3', 'jawab'), T('t3', 'nggak'), { top: 280 }]]);
beat(cc, cam(-.12, 1.72, 1.75, .02, 1.74, -.3, 40), cam(-.05, 1.72, 1.6, .02, 1.74, -.3, 40), t => ({ street: true, desk: false, teen: { ...TEEN(t), smile: 1, open: .7, brow: .3, tilt: .1 * Math.sin(t * 9), hl: [-.4, .34, .16], hr: [.4, .34, .16] }, mic: { at: MIC, rot: [.2, 0, .9] } }));
show(cc, t4, [['big', '“Punya<br><span class="a">temen</span>”', cc, 0, { top: 205, size: 150 }]]);
// ---------- 4 GaryVee: a worried parent ----------
const d = T('t4', 'dia'), db = T('t4', 'anaknya');
close(3, 't4', 'GaryVee', '20', d);
beat(d, cam(.4, 1.64, 2.7, 0, 1.56, -.2, 40), cam(.15, 1.6, 2.45, 0, 1.57, -.2, 40), t => ({ desk: false, hr: { x: -.2, z: -.3, y: .92, ry: .2, stand: true, brow: 1, smile: -.7, turn: .25, look: [.7, -.6], blink: bl(t), hl: [-.1, .5, .24], hr: [.06, .52, .24] }, kid: { x: .3, z: 0, y: .66, s: .74, stand: true, smile: .4, look: [0, -.8], nod: .22, blink: bl(t + 1), hl: [-.08, .33, .3], hr: [.08, .33, .3] }, phone: { at: [.3, .95, .25], rot: [-.9, Math.PI, 0], s: .55 } }));
show(d, db, [['mid', 'Jawab', T('t4', 'jawab'), T('t4', 'takut'), { top: 220, size: 96 }], ['big', '1 orang tua', T('t4', 'orang'), T('t4', 'takut'), { top: 330, size: 140 }], ['big', 'yang <span class="r">takut</span>', T('t4', 'takut'), 0, { top: 260, size: 150 }]]);
beat(db, cam(-.3, 1.4, 1.5, 0, 1.33, 0, 40), cam(-.1, 1.38, 1.3, 0, 1.34, 0, 40), t => ({ night: 1, desk: false, kid: { x: 0, z: -.1, y: .76, s: .74, stand: true, smile: -.3, brow: .8, open: .25, look: [0, -.7], nod: .14, blink: bl(t), hl: [-.09, .4, .3], hr: [.09, .4, .3] }, lap: { at: [0, 1.0, .1], rot: [.5, Math.PI, 0], s: .3, glow: .6 } }));
show(db, t5, [['big', 'Bahaya<br><span class="r">internet</span>', T('t4', 'bahaya'), 0, { top: 215, size: 144 }], ['tag', 'anaknya', db, T('t4', 'bahaya'), { top: 270 }]]);
// ---------- 5 Jun Yuh: a list in 8 seconds ----------
const e = T('t5', 'cuma'), eb = T('t5', 'lagi'), ec = T('t5', 'lagi', 1);
close(4, 't5', 'Jun Yuh', '17', e);
flat(e, [85, 78]); board(e, eb, [['h', 'Cuma', e, , { top: 270, size: 96 }], ['huge', '<span class="y">8 detik</span>', T('t5', '8'), , { top: 380, size: 220 }], ['yes', 'Isinya daftar', T('t5', 'isinya'), , { top: 680, w: 620 }]]);
beat(eb, cam(-.42, 1.72, 1.75, 0, 1.3, -.4, 40), cam(-.18, 1.68, 1.6, 0, 1.28, -.4, 40), t => { const w = t > T('t5', 'nulis') - .1; return { you: { z: -.62, y: .56, brow: w ? 0 : 1, smile: w ? .7 : -.7, look: [0, w ? -.7 : .7], nod: w ? .16 : -.06, tilt: w ? 0 : .12, blink: bl(t), hl: w ? [-.16, .28, .4] : [-.12, .62, .2], hr: w ? [.12 + .03 * Math.sin(t * 16), .36, .44] : [.12, .62, .2] }, pen: w ? { at: [.1 + .03 * Math.sin(t * 16), .95, -.12], rot: [-.35, 0, -.35], s: 1.5 } : null, kontrak: null, pile: { n: 3, at: [.02, .78, -.08], cols: 1 } }; });
show(eb, ec, [['big', 'Overthinking?', T('t5', 'overthinking'), T('t5', 'nulis'), { top: 260, size: 128 }], ['big', '<span class="g">Nulis.</span>', T('t5', 'nulis'), 0, { top: 230, size: 190 }]]);
beat(ec, cam(.9, 1.75, 3.0, 0, 1.55, 0, 40), cam(.35, 1.7, 2.8, 0, 1.55, 0, 40), t => { const w = S(T('t5', 'jalan') - .2, T('t5', 'jalan') + .1, t), k = Math.sin(t * 8) * w; return { street: true, desk: false, you: { z: -.9 + .5 * S(T('t5', 'jalan') - .2, p1, t), y: .92 + .025 * Math.abs(k), stand: true, brow: lerp(1, 0, w), smile: w > .5 ? .9 : -.7, open: w > .5 ? .3 : 0, tilt: .05 * k, blink: bl(t), hl: w > .5 ? [-.27, .1, .1 + .25 * k] : [-.12, .62, .2], hr: w > .5 ? [.27, .1, .1 - .25 * k] : [.12, .62, .2] } }; });
show(ec, p1, [['big', 'Stres?', T('t5', 'stres'), T('t5', 'jalan'), { top: 240, size: 180 }], ['big', '<span class="g">Jalan kaki.</span>', T('t5', 'jalan'), 0, { top: 250, size: 150 }]]);
// ---------- pattern ----------
const pb = T('p1', 'penonton'), pc = T('p1', 'kreatornya');
beat(p1, cam(.6, 1.3, 2.6, 0, 1.05, 0, 40), cam(.1, 1.25, 2.95, 0, 1.08, 0, 40), t => ({ night: .35, phones: PH(t) }));
show(p1, pb, [['big', 'Polanya<br><span class="a">sama</span>', p1, 0, { top: 215, size: 156 }]]);
const row = [[-.28, .5], [.28, .5], [-.6, 0], [0, .02], [.6, 0]], CR = t => row.map(([x, z], i) => ({ x, z, y: .92 + (z < .1 ? .1 : 0) + .03 * Math.abs(Math.sin(t * 6 + i)), ry: x * -.2, stand: true, smile: .9, open: .4, brow: .3, blink: bl(t + i * .5), hl: i % 2 ? [-.3, .02, .1] : [-.34, .8, .1], hr: i % 2 ? [.34, .8, .1] : [.3, .02, .1] }));
beat(pb, cam(-.5, 1.8, 3.5, 0, 1.68, 0, 40), cam(-.1, 1.78, 3.2, 0, 1.68, 0, 40), t => ({ desk: false, crowd: CR(t) }));
show(pb, pc, [['big', '<span class="a">Penonton</span><br>duluan', pb, 0, { top: 215, size: 146 }]]);
beat(pc, cam(.5, 2.35, 3.5, 0, 1.9, -.6, 40), cam(.2, 2.25, 3.2, 0, 1.93, -.6, 40), (t, s) => ({ desk: false, crowd: CR(t), you: { x: 0, z: -1.0, y: 1.0 + .38 * S(s, s + .5, t), stand: true, smile: .9, open: .3, blink: bl(t), hl: [-.3, .02, .1], hr: [.34, .82 + .04 * Math.sin(t * 12), .1] } }));
show(pc, q1, [['big', 'Kreatornya<br><span class="a">belakangan</span>', pc, 0, { top: 215, size: 140 }]]);
// ---------- do it tonight ----------
const qb = T('q1', 'ambil'), qc = T('q1', 'jawab'), cm = (id, top, t) => `<div class="cmt" id="${id}" style="top:${top}px"><i></i><span>${t}</span></div>`;
flat(q1, [20, 78]); { const k = T('q1', 'buka'), q = scene(q1, qb, `<div class="h" id="h" style="top:270px;font-size:100px">Malem ini, buka</div><div class="ttl y" id="b" style="top:385px;font-size:136px">komentar lu</div>${cm('r0', 600, 'Bang, mulainya gimana?')}${cm('r1', 752, 'Alatnya pakai apa?')}`); rise(q('#h'), q1); pop(q('#r0'), k); pop(q('#r1'), k + .22); slam(q('#b'), T('q1', 'komentar')); }
flat(qb, [50, 60]); { const q = scene(qb, qc, `<div class="h" id="h" style="top:270px;font-size:100px">Ambil satu</div><div class="ttl y" id="b" style="top:385px;font-size:140px">pertanyaan</div>${cm('r', 640, 'Bang, mulainya gimana?')}`); rise(q('#h'), qb); slam(q('#b'), T('q1', 'pertanyaan')); tl.fromTo(q('#r'), { y: -40, scale: .9 }, { y: 0, scale: 1.04, duration: .4, ease: 'back.out(2)' }, qb); tl.to(q('#r'), { borderColor: '#f6c445', duration: .2 }, T('q1', 'satu')); }
beat(qc, cam(.3, 1.2, 1.25, 0, 1.06, 0, 40), cam(.04, 1.1, 1.05, 0, 1.05, 0, 40), (t, s) => ({ night: .4, phones: [null, null, null, null, null, { at: [0, .97 + .5 * (1 - S(s, s + .35, t)), .05], rot: [-.05, .12 * Math.sin(t * 3) + (1 - S(s, s + .5, t)) * 3, 0], s: 1.08 }] }));
show(qc, c1, [['mid', 'Jawab jadi', qc, 0, { top: 215, size: 100 }], ['big', '<span class="g">1 video</span>', T('q1', 'satu', 1), 0, { top: 325, size: 170 }]]);
// ---------- close ----------
const cx = T('c1', 'tulis'), cy = T('c1', 'gua', 1);
flat(c1, [80, 75]); board(c1, cx, [['ttl', 'Gua mulai', c1, , { top: 280, size: 140 }], ['ttl', '<span class="y">duluan</span>', T('c1', 'duluan'), , { top: 430, size: 170 }]]);
flat(cx, [80, 80]); comment(cx, cy, 'Tulis<br><span class="y">pertanyaan lu</span>', 'Bang, kalau...', T('c1', 'pertanyaan'), 290);
flat(cy, [80, 75]); board(cy, DUR, [['h', 'Gua jawab di', cy, , { top: 280, size: 90 }], ['ttl', '<span class="y">video berikutnya</span>', T('c1', 'video'), , { top: 390, size: 116 }], ['sub', 'Follow <b style="color:#f6c445">@ryanhadiii</b>', T('c1', 'berikutnya'), , { top: 560, size: 56 }]]);
// ---------- presenter ----------
const R = { x: 760, y: 800, s: .82 };
host([[h2b, { x: 800, y: 860, s: .76, l: 'open', r: 'open', face: 'wow' }], [h3, null], [a, { x: 830, y: 850, s: .76, l: 'side', r: 'down', face: 'ok', look: -1 }], [ab, null], [bb, { ...R, l: 'open', r: 'open', face: 'ok', look: 0 }], [t3, null], [e, { ...R, l: 'phone', r: 'down', face: 'ok' }], [T('t5', 'isinya'), { l: 'side', look: -1 }], [eb, null],
  [q1, { x: 830, y: 920, s: .7, l: 'phone', r: 'down', face: 'ok', look: -1 }], [qb, { x: 800, y: 860, s: .76, l: 'up', look: 0 }], [qc, null], [c1, { x: 760, y: 680, s: .96, l: 'thumb', r: 'down', face: 'ok' }], [cx, { ...R, l: 'side', look: -1 }], [cy, { ...R, l: 'open', r: 'phone', look: 0 }], [T('c1', 'berikutnya'), { l: 'thumb', r: 'down' }]]);
start(createWorld);
