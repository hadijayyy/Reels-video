// Build index.html + dist/bundle.js from audio_meta.json and config.json.
import { readFileSync, writeFileSync } from 'node:fs'; import { buildSync } from 'esbuild';
const j = f => JSON.parse(readFileSync(f, 'utf8')), meta = j('audio_meta.json'), c = j('config.json');
buildSync({ entryPoints: ['src/main.js'], bundle: true, minify: true, outfile: 'dist/bundle.js', logLevel: 'warning' });
const html = { TITLE: c.title, HANDLE: c.handle, META: JSON.stringify(meta).replace(/</g, '\\u003c') };
writeFileSync('index.html', readFileSync('src/index.template.html', 'utf8').replace(/__(TITLE|HANDLE|META)__/g, (_, k) => html[k])); console.log('build ok');
