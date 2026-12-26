// Build index.html + dist/bundle.js from audio_meta.json and config.json.
import { readFileSync, writeFileSync } from 'node:fs'; import { buildSync } from 'esbuild';
const j = f => JSON.parse(readFileSync(f, 'utf8')), meta = j('audio_meta.json'), c = j('config.json');
buildSync({ entryPoints: ['src/main.js'], bundle: true, minify: true, outfile: 'dist/bundle.js', logLevel: 'warning' });
// loudness of the voice, 30 values per second (0-9): drives the presenter's mouth
try { const b = readFileSync('vo/vo.wav'), d = b.indexOf('data') + 8, sr = b.readUInt32LE(24), ch = b.readUInt16LE(22), bits = b.readUInt16LE(34), n = Math.floor((b.length - d) / (bits / 8) / ch), st = Math.floor(sr / 30), e = []; if (bits === 16) { for (let i = 0; i + st <= n; i += st) { let q = 0; for (let k = 0; k < st; k += 4) q += (b.readInt16LE(d + (i + k) * 2 * ch) / 32768) ** 2; e.push(Math.sqrt(q / (st / 4))); } const top = [...e].sort((a, b) => a - b)[Math.floor(e.length * .93)]; meta.env = e.map(v => Math.min(9, Math.floor(v / top * 9))).join(''); } } catch { }
if (c.tail !== undefined) meta.tail = c.tail;
const html = { BRAND: c.brand ? `<div id="brand">${c.brand}</div>` : '', TITLE: c.title, HANDLE: c.handle, META: JSON.stringify(meta).replace(/</g, '\\u003c') };
writeFileSync('index.html', readFileSync('src/index.template.html', 'utf8').replace(/__(TITLE|HANDLE|META|BRAND)__/g, (_, k) => html[k])); console.log('build ok');
