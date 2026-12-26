// tools/rendu.cjs — rendu image par image (30 i/s), relançable : node tools/rendu.cjs <dossier> <DUR> i/n
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), [, , out, dur, part] = process.argv, [pi, pn] = part.split('/').map(Number);
const mt = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.ttf': 'font/ttf' };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.evaluate(() => window.__hf.buildReady['sb-3d'].then(() => 1));
  const N = Math.round(dur * 30);
  for (let i = pi; i < N; i += pn) { const f = `${out}/${String(i).padStart(5, '0')}.jpg`; if (fs.existsSync(f)) continue; await p.evaluate((t) => window.__renderAt(t), i / 30); await p.screenshot({ path: f + '.tmp', type: 'jpeg', quality: 95 }); fs.renameSync(f + '.tmp', f); }
  await b.close(); srv.close(); console.log('ok', part);
})();
