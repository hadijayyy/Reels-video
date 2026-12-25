// node render.mjs              -> out/video.mp4 (silent, final quality), rendered by parallel browsers
// node render.mjs draft        -> out/video.mp4 at 540x960, 15 fps, for judging pace and cuts
// node render.mjs still 1.5 …  -> out/still_*.jpg       node render.mjs cues -> cues.json
// node render.mjs range a b …  -> re-renders only seconds a-b (one pair per part) and patches them into out/video.mp4
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process'; import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import path from 'node:path'; import os from 'node:os';
let pw; try { pw = await import('playwright'); } catch { pw = createRequire('/')('playwright'); } const { chromium } = pw;
mkdirSync('out', { recursive: true }); const [mode, ...rest] = process.argv.slice(2), draft = mode === 'draft', FPS = draft ? 15 : 30, SC = draft ? .5 : 1, cores = os.cpus().length, sleep = ms => new Promise(r => setTimeout(r, ms));
const url = pathToFileURL(path.resolve('index.html')).href + (draft ? '?gl=.34' : ''), GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'];
const enc = out => { const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', draft ? 'ultrafast' : 'veryfast', '-crf', draft ? '26' : '17', '-maxrate', '14M', '-bufsize', '28M', '-threads', '1', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  return { add: async j => { if (!ff.stdin.write(j)) await new Promise(r => ff.stdin.once('drain', r)); }, end: () => new Promise((r, x) => { ff.on('close', c => c ? x(Error('ffmpeg ' + c)) : r()); ff.stdin.end(); }) }; };

/** Ordinary page. Works everywhere, slower to capture. */
async function openPage() {
  const b = await chromium.launch({ args: GL }), p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: SC }); p.on('pageerror', e => { console.error('PAGE', e.message); process.exit(1); });
  await p.goto(url); await p.evaluate(() => window.ready); return { ev: s => p.evaluate(s), shot: async (t, q = 93) => { await p.evaluate(t => window.renderFrame(t), t); return p.screenshot({ type: 'jpeg', quality: q }); }, close: () => b.close() };
}
/** Page whose frames are issued one by one (beginFrame): draw and capture in a single step, without waiting for the screen refresh. */
async function openFast() {
  const b = await chromium.launch({ args: [...GL, '--enable-begin-frame-control', '--run-all-compositor-stages-before-draw', '--disable-new-content-rendering-timeout', '--disable-threaded-animation', '--disable-threaded-scrolling', '--disable-checker-imaging', '--disable-image-animation-resync'] });
  const s = await b.newBrowserCDPSession(), { targetId } = await s.send('Target.createTarget', { url: 'about:blank', width: 1080, height: 1920, enableBeginFrameControl: true }), { sessionId } = await s.send('Target.attachToTarget', { targetId, flatten: false });
  let id = 0; const wait = new Map(); s.on('Target.receivedMessageFromTarget', m => { const r = JSON.parse(m.message), w = wait.get(r.id); if (w) { wait.delete(r.id); r.error ? w[1](Error(r.error.message)) : w[0](r.result); } });
  const send = (method, params = {}) => new Promise((a, x) => { wait.set(++id, [a, x]); s.send('Target.sendMessageToTarget', { sessionId, message: JSON.stringify({ id, method, params }) }).catch(x); });
  const ev = async (expression, awaitPromise = false) => { const r = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true }); if (r.exceptionDetails) throw Error('PAGE ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
  await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: SC, mobile: false }); await send('Page.navigate', { url });
  const pump = async (f, what) => { for (const end = Date.now() + 20000; ;) { if (await f()) return; if (Date.now() > end) throw Error(what); await send('HeadlessExperimental.beginFrame'); await sleep(15); } };
  await pump(() => ev('document.readyState==="complete"&&location.protocol==="file:"'), 'halaman tidak selesai dimuat'); if (!await ev('!!window.renderFrame')) throw Error('PAGE skrip gagal jalan');
  let ok = false, bad; ev('window.ready.then(()=>true)', true).then(() => { ok = true; }, e => { bad = e; }); await pump(() => { if (bad) throw bad; return ok; }, 'aset tidak siap');
  const shot = async (t, q = 93) => { await ev(`window.renderFrame(${t})`); for (let k = 0; k < 3; k++) { const r = await send('HeadlessExperimental.beginFrame', { screenshot: { format: 'jpeg', quality: q, optimizeForSpeed: true } }); if (r.screenshotData) return Buffer.from(r.screenshotData, 'base64'); } throw Error('gambar kosong di ' + t); };
  await shot(0); return { ev, shot, close: () => b.close() };
}
let fast = !process.env.SLOW; const open = async () => { if (fast) try { return await openFast(); } catch (e) { if (/^PAGE/.test(e.message)) { console.error(e.message); process.exit(1); } if (fast) console.log('beginFrame tidak jalan, pakai cara biasa:', e.message); fast = false; } return openPage(); };
/** Runs f(page, job) for every job, on n browsers. */
const pool = (n, jobs, f) => Promise.all(Array.from({ length: Math.min(n, jobs.length) }, async () => { const p = await open(); for (let j; (j = jobs.shift());) await f(p, j); await p.close(); }));
const N = +(process.env.WORKERS || Math.max(2, Math.round(cores * 1.5)));

if (mode === 'still') await pool(cores, rest.map(Number), async (p, t) => writeFileSync(`out/still_${t.toFixed(2).padStart(6, '0')}.jpg`, await p.shot(t, 85)));
else if (mode === 'cues') { const p = await openPage(); writeFileSync('cues.json', JSON.stringify(await p.ev('window.cues()'))); await p.close(); }
else if (mode === 'range') {
  const a = rest.map(x => Math.round(x * FPS)), R = []; for (let i = 0; i < a.length; i += 2) R.push([a[i], a[i + 1]]); const segs = R.map((_, i) => `out/seg${i}.mp4`);
  await pool(N, R.map((r, i) => ({ r, i })), async (p, { r, i }) => { const e = enc(segs[i]); for (let f = r[0]; f < r[1]; f++) await e.add(await p.shot(f / FPS)); await e.end(); });
  let fc = '', last = '0:v'; R.forEach((r, i) => { fc += `[${i + 1}:v]setpts=PTS-STARTPTS+${r[0]}/30/TB[s${i}];[${last}][s${i}]overlay=eof_action=pass:enable='between(n,${r[0]},${r[1] - 1})'[v${i}];`; last = `v${i}`; });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'out/video.mp4', ...segs.flatMap(s => ['-i', s]), '-filter_complex', fc.slice(0, -1), '-map', `[${last}]`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-maxrate', '14M', '-bufsize', '28M', '-pix_fmt', 'yuv420p', 'out/video2.mp4']); renameSync('out/video2.mp4', 'out/video.mp4'); console.log('patched -> out/video.mp4');
} else {
  const t0 = Date.now(), n = Math.round(JSON.parse(readFileSync('cues.json', 'utf8')).dur * FPS), per = FPS * 5, parts = Array.from({ length: Math.ceil(n / per) }, (_, i) => i); let done = 0; // 5-second parts, so no browser sits idle at the end
  await pool(N, [...parts].map(i => ({ i })), async (p, { i }) => { const e = enc(`out/part${i}.mp4`); for (let f = i * per; f < Math.min(n, (i + 1) * per); f++) { await e.add(await p.shot(f / FPS)); if (++done % 500 === 0) console.log(`${done}/${n} ${Math.round((Date.now() - t0) / 1000)}s`); } await e.end(); });
  writeFileSync('out/parts.txt', parts.map(i => `file part${i}.mp4`).join('\n')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', 'out/parts.txt', '-c', 'copy', 'out/video.mp4']); console.log(`video ok ${n} frame, ${Math.round((Date.now() - t0) / 1000)}s`);
}
