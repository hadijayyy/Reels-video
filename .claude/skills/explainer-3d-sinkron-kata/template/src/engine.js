// Reel engine. Nothing here knows the topic: every visual is cued to a spoken word.
import gsap from 'gsap';
const META = window.META, V0 = .12, TAIL = 1.5;
export const DUR = Math.round((META.duration + V0 + TAIL) * 30) / 30;
const W = META.words.map(w => ({ ...w, start: w.start + V0, end: w.end + V0 })), by = {}; W.forEach(w => (by[w.line] ??= []).push(w));
const nrm = s => s.toLowerCase().replace(/[^a-z0-9]/g, ''), $ = (q, r = document) => r.querySelector(q);
const find = (l, k = 0) => { const a = by[l]; if (!a) throw Error('no line ' + l); const w = typeof k === 'string' ? a.find(x => nrm(x.text).startsWith(nrm(k))) : a.at(k); if (!w) throw Error(`cue "${k}" not found in ${l}`); return w; };
/** T('h2','gasnya') = second the word starts. E(...) = second it ends. A missing word stops the build. */
export const T = (l, k) => find(l, k).start, E = (l, k = -1) => find(l, k).end;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const S = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const tl = gsap.timeline({ paused: true });
export const hits = []; const sfx = [], bigs = [], beats = [], ticks = [], list = []; let progress = null;
/** Sound cue: cut whoosh thump pop tick mark no yes off riser */
export const snd = (n, t, v = 1) => sfx.push([n, +t.toFixed(3), v]);

// ---------- 3D: beat(start, camera from, camera to, (t, start) => world params, {dim}) ----------
export const cam = (px, py, pz, lx, ly, lz, fov = 42) => [px, py, pz, lx, ly, lz, fov];
export const beat = (s, c0, c1, f, o = {}) => { if (beats.length && s <= beats.at(-1).s) throw Error('beats out of order at ' + s); beats.push({ s, c0, c1, f, ...o }); };

// ---------- 2D: scene(start, end, html) returns q('#id') inside that scene ----------
export function scene(s, e, html) { const d = document.createElement('div'); d.className = 's'; d.innerHTML = html; $('#scenes').append(d); list.push({ s, e, d }); tl.set(d, { visibility: 'visible' }, s).set(d, { visibility: 'hidden' }, e); return q => $(q, d); }
export const slam = (el, t, v = 1) => { tl.fromTo(el, { opacity: 0, scale: 1.34, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: .28, ease: 'power4.out' }, t); snd('thump', t, v); hits.push(t); bigs.push(t); };
/** Text that is already on screen in frame 0. Use it for the hook: the first frame is what stops the scroll. */
export const hold = el => { tl.fromTo(el, { scale: 1.06 }, { scale: 1, duration: .4, ease: 'power3.out' }, 0); snd('thump', 0, .8); hits.push(0); bigs.push(0); };
export const pop = (el, t, v = .7) => { tl.fromTo(el, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, t); snd('pop', t, v); hits.push(t); };
export const rise = (el, t) => { tl.fromTo(el, { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: .36, ease: 'power3.out' }, t); snd('tick', t, .6); hits.push(t); };
/** Yellow marker over a screenshot (div.hl). */
export const mark = (el, t, d = .4) => { tl.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: d, ease: 'power2.inOut' }, t); snd('mark', t, .5); hits.push(t); };
/** Slow zoom so a card never freezes. */
export const ken = (el, s, e) => tl.fromTo(el, { scale: 1 }, { scale: 1.05, duration: e - s, ease: 'none' }, s);
/** Hide inside a scene. Uses display, because visibility leaks when seeking backwards. */
export const hide = (el, t) => tl.set(el, { display: 'none' }, t);
const two = (d, c) => d.map(p => `<path pathLength="1" stroke="#0008" style="stroke-width:40" d="${p}"/>`).join('') + d.map(p => `<path pathLength="1" stroke="${c}" d="${p}"/>`).join('');
const icon = (id, l, t, d, c) => `<svg class="x" id="${id}" style="left:${l}px;top:${t}px" viewBox="0 0 200 200">${two(d, c)}</svg>`;
export const X = (id, l, t) => icon(id, l, t, ['M40 40L160 160', 'M160 40L40 160'], '#ff4b3a'), OK = (id, l, t) => icon(id, l, t, ['M36 104L84 152L166 54'], '#3ddc84');
export const draw = (el, t, bad = true) => { const p = [...el.children], n = p.length / 2; for (let i = 0; i < n; i++) tl.fromTo([p[i], p[i + n]], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .16, ease: 'power2.out' }, t + i * .13); p.forEach(e => tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .01 }, t)); snd(bad ? 'no' : 'yes', t, .8); hits.push(t); };

// ---------- progress markers ----------
const fmt = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, '.');
/** Running number at the top right for the whole video. pts = [[second, value], …]; turns red above `danger`.
 *  unit is a string, or a function value => text (see clock). */
export const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}.${String(Math.floor(m % 60)).padStart(2, '0')}`;
export function meter(unit, pts, { min = 0, max = Math.max(...pts.map(p => p[1])), danger = Infinity, step = 10 } = {}) {
  const m = $('#meter'), s = $('span', m), b = $('b', m), end = pts.at(-1)[0]; progress = Math.min(progress ?? 1e9, pts[0][0]);
  ticks.push(t => { m.style.visibility = t >= pts[0][0] && t <= end ? 'visible' : 'hidden'; let i = pts.findIndex(p => p[0] > t); if (i < 1) i = i ? pts.length - 1 : 1; const [a, u] = pts[i - 1], [c, v] = pts[i], x = lerp(u, v, clamp((t - a) / (c - a))), k = x >= danger ? 'var(--red)' : 'var(--amber)';
    const n = Math.round(x / step) * step; s.textContent = typeof unit === 'function' ? unit(n) : `${fmt(n)} ${unit}`; s.style.color = b.style.background = k; b.style.transform = `scaleX(${clamp((x - min) / (max - min))})`; });
}
/** Step bar. at = start of every step, plus the end of the last one. */
export function steps(at) { const h = $('#hud'); h.innerHTML = '<i><b></b></i>'.repeat(at.length - 1); progress = Math.min(progress ?? 1e9, at[0]); tl.set(h, { visibility: 'visible' }, at[0]).set(h, { visibility: 'hidden' }, at.at(-1)); h.querySelectorAll('b').forEach((e, i) => tl.fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: at[i + 1] - at[i] - .05, ease: 'none' }, at[i])); }

// ---------- captions: 2-4 words, current word in amber ----------
/** A second speaker's captions get the class v-<voice>, drawn as a speech bubble. */
const VOICE = Object.fromEntries(META.lines.map(l => [l.id, l.voice]));
function captions() { const cap = $('#cap'), G = []; let g = []; const flush = () => { if (g.length) G.push(g); g = []; };
  W.forEach(w => { const len = [...g, w].map(x => x.text).join(' ').length; if (g.length && (g[0].line !== w.line || len > 24 || g.length >= 4)) flush(); g.push(w); if (/[.?!,]$/.test(w.text)) flush(); }); flush();
  G.forEach((a, i) => { const d = document.createElement('div'); d.className = 'g0' + (VOICE[a[0].line] ? ' v-' + VOICE[a[0].line] : ''); a.forEach((w, j) => { const s = document.createElement('span'), last = j === a.length - 1; s.textContent = w.text.replace(/[.,]$/, ''); d.append(s, last ? '' : ' '); tl.set(s, { className: 'on' }, w.start).set(s, { className: '' }, last ? w.end + .05 : a[j + 1].start); });
    cap.append(d); tl.set(d, { visibility: 'visible' }, i ? a[0].start : 0).set(d, { visibility: 'hidden' }, Math.min(G[i + 1]?.[0].start ?? DUR, a.at(-1).end + .45)); tl.fromTo(d, { y: 10, scale: .96 }, { y: 0, scale: 1, duration: .12, ease: 'power2.out' }, a[0].start); }); }

/** Text that leaves the frame or runs into the captions, measured near the end of each scene. */
function layout() { const bad = []; for (const { s, e, d } of list) { window.renderFrame(e - .05); for (const el of d.querySelectorAll('.c,.src,.row,.tag')) { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); if (b.width && (b.left < 24 || b.right > 1056 || b.bottom > 1345)) bad.push(`${s.toFixed(1)}s "${el.textContent.trim().slice(0, 30)}" x ${b.left | 0}-${b.right | 0} y ${b.bottom | 0}`); } } return bad; }

/** Call once, after all beats and scenes. */
export function start(createWorld) {
  captions(); /* 3D at 720x1280 under full-size text: 2.3x fewer pixels, hard to tell apart on a phone. ?gl=1 for full size */ const gs = +(new URLSearchParams(location.search).get('gl') || 2 / 3), world = createWorld($('#gl'), Math.round(1080 * gs), Math.round(1920 * gs)), dim = $('#dim');
  tl.set({}, {}, DUR); beats.slice(1).forEach(b => snd('cut', b.s, .5));
  window.renderFrame = t => { tl.seek(Math.max(t, .001), false); /* seeking to exactly 0 draws nothing */ ticks.forEach(f => f(t)); let i = beats.length - 1; while (i > 0 && beats[i].s > t + 1e-4) i--;
    const b = beats[i], e = beats[i + 1]?.s ?? DUR, q = 1 - (1 - clamp((t - b.s) / (e - b.s))) ** 1.6, c = b.c0.map((v, n) => lerp(v, b.c1[n], q));
    world.render({ t, ...b.f(t, b.s), cam: { p: c.slice(0, 3), l: c.slice(3, 6), fov: c[6] } }); dim.style.opacity = (b.dim || 0) * S(b.s - .01, b.s + .18, t); };
  window.DUR = DUR;
  window.cues = () => ({ dur: DUR, sfx, beats: beats.map(b => b.s), hits: [...hits, ...beats.map(b => b.s)].sort((a, b) => a - b), firstBig: Math.min(...bigs), progress, layout: layout(),
    text: list.map(({ d }) => { const c = d.cloneNode(true); c.querySelectorAll('.src,.num,.clock').forEach(e => e.remove()); return c.textContent; }).join(' ') });
  window.ready = Promise.all([document.fonts.load('800 60px PJ'), document.fonts.load('700 60px PJ'), ...[...document.images].map(i => i.decode())]).then(() => window.renderFrame(0));
}
