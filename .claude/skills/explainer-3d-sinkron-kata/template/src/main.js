// The only file that is about the topic, together with world.js. No second is typed in: use T() and E().
import { T, E, DUR, S, beat, cam, scene, hold, slam, pop, rise, hide, OK, draw, meter, clock, start } from './engine.js';
import { createWorld } from './world.js';

// ---------- 3D ----------
beat(0, cam(3.4, 1.6, 9.5, .7, 1.3, 0), cam(2.9, 1.5, 8.4, .8, 1.2, 0), () => ({}));
beat(T('h1', 'luar'), cam(2.9, 1.7, 5.8, 1.4, .75, 2.2), cam(2.6, 1.5, 5.1, 1.5, .75, 2.4), () => ({}));
beat(T('h2'), cam(5.4, 3.4, 8.2, .5, 1.2, 0), cam(4.5, 3.0, 7.6, .4, 1.2, -.4), (t, s) => ({ gas: S(s - .2, E('h2', 'masuk') + .4, t), xray: S(s, s + .5, t) }));
beat(T('h2', 'lewat'), cam(-3.6, 2.2, 7.2, 0, 1.4, -1), cam(-2.8, 2.0, 6.4, 0, 1.5, -1), () => ({ gas: 1, xray: 1 }));
beat(T('t1'), cam(3.8, 3.0, 13, 1.2, 1.2, 2), cam(4.4, 2.6, 12, 1.6, 1.0, 3), (t, s) => { const k = S(s, E('t1', 'jauh'), t); return { brazier: [1.6 + 1.2 * k, 2.6 + 3.6 * k], gas: 1 - k }; });
beat(T('t1', 'matiin'), cam(3.9, 1.9, 9.4, 2.8, .7, 6.2), cam(3.6, 1.7, 8.8, 2.8, .7, 6.2), t => ({ brazier: [2.8, 6.2], ember: 1 - S(T('t1', 'matiin'), E('t1', 'total'), t) }));
beat(T('c1'), cam(-3.2, 1.8, 11, 0, 1.6, 0), cam(-2.2, 1.8, 9.8, 0, 1.6, 0), () => ({ brazier: [2.8, 6.2], ember: 0 }));

// ---------- text ----------
{ const q = scene(0, T('h2'), `<div class="c big" style="top:290px" id="a">TUNGKU<br><span class="g">DI LUAR</span></div><div class="c" style="top:590px"><span class="tag a" id="b">AMAN?</span></div>`); hold(q('#a')); pop(q('#b'), T('h1', 'tenda')); }
{ const q = scene(T('h2'), T('t1'), `<div class="c big r" style="top:290px" id="a">TETAP MASUK</div><div class="c big a" style="top:290px" id="b">200 ppm</div><div class="c" style="top:450px"><span class="tag" id="d">BATAS AMAN</span></div><div class="src" style="top:1262px">Polda Jateng · 15 Juni 2026</div>`); slam(q('#a'), T('h2', 'masuk')); hide(q('#a'), T('h2', '200')); pop(q('#d'), T('h2', 'batas')); slam(q('#b'), T('h2', '200')); }
{ const q = scene(T('t1'), T('c1'), `<div class="c big g" style="top:290px" id="a">TARUH JAUH</div><div class="c mid" style="top:440px" id="b">MATIIN TOTAL</div>${OK('k', 425, 580)}`); slam(q('#a'), T('t1', 'jauh')); slam(q('#b'), T('t1', 'matiin')); draw(q('#k'), T('t1', 'total'), false); }
{ const q = scene(T('c1'), DUR + 1, `<div class="c mid" style="top:290px;font-size:80px" id="a">KIRIM KE <span class="a">GRUP KELUARGA</span></div><div class="c" style="top:420px"><span class="tag a" id="b">Follow @ryanhadiii</span></div>`); rise(q('#a'), T('c1')); pop(q('#b'), E('c1')); }

// progress marker from the first second: the night runs from 22.00 to 06.00. A ppm or rupiah meter needs a source for its values.
meter(clock, [[.1, 1320], [T('c1'), 1800]], { min: 1320, step: 5 });
start(createWorld);
