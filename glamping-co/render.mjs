// node render.mjs             -> out/video.mp4 (silent), rendered by parallel browsers
// node render.mjs still 1.5 … -> out/still_*.jpg       node render.mjs cues -> cues.json
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process'; import { writeFileSync, mkdirSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import path from 'node:path';
let pw; try { pw = await import('playwright'); } catch { pw = createRequire('/')('playwright'); } const { chromium } = pw;
mkdirSync('out', { recursive: true }); const FPS = 30, mode = process.argv[2];
async function open() {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => { console.error('PAGE', e.message); process.exit(1); });
  await p.goto(pathToFileURL(path.resolve('index.html')).href); await p.evaluate(() => window.ready); return { b, p };
}
const shot = async (p, t, q = 93) => { await p.evaluate(t => window.renderFrame(t), t); return p.screenshot({ type: 'jpeg', quality: q }); };
if (mode === 'still') {
  const { b, p } = await open(); for (const a of process.argv.slice(3)) writeFileSync(`out/still_${(+a).toFixed(2).padStart(6, '0')}.jpg`, await shot(p, +a, 85)); await b.close();
} else if (mode === 'cues') {
  const { b, p } = await open(); writeFileSync('cues.json', JSON.stringify(await p.evaluate(() => ({ dur: DUR, sfx: __sfx, beats: __beats, hits: __hits })))); await b.close();
} else {
  const N = +(process.env.WORKERS || 4), first = await open(), n = Math.round(await first.p.evaluate(() => DUR) * FPS), per = Math.ceil(n / N), t0 = Date.now(); let done = 0;
  await Promise.all(Array.from({ length: N }, async (_, w) => {
    const { b, p } = w ? await open() : first;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-threads', '1', '-pix_fmt', 'yuv420p', `out/part${w}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = w * per; i < Math.min(n, (w + 1) * per); i++) { if (!ff.stdin.write(await shot(p, i / FPS))) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 300 === 0) console.log(`${done}/${n} ${Math.round((Date.now() - t0) / 1000)}s`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  }));
  writeFileSync('out/parts.txt', Array.from({ length: N }, (_, w) => `file part${w}.mp4`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', 'out/parts.txt', '-c', 'copy', 'out/video.mp4']); console.log('video ok', n);
}
