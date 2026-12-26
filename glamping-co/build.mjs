// Build index.html + dist/bundle.js from audio_meta.json.
import { readFileSync, writeFileSync } from 'node:fs'; import { buildSync } from 'esbuild';
const meta = JSON.parse(readFileSync('audio_meta.json', 'utf8')); const dur = Math.round((meta.duration + .12 + 1.5) * 30) / 30;
buildSync({ entryPoints: ['src/main.js'], bundle: true, minify: true, outfile: 'dist/bundle.js', logLevel: 'warning' });
writeFileSync('index.html', readFileSync('src/index.template.html', 'utf8').replace('__DUR__', dur).replace('__META__', () => JSON.stringify(meta))); console.log('durasi', dur);
