// tools/shot.cjs — captures de contrôle : node tools/shot.cjs <dossier> t1,t2,... | mid
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = process.argv[2];
const mt = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.ttf': 'font/ttf', '.wav': 'audio/wav' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', (m) => { if (m.type() === 'error') { console.log('ERR', m.text()); if (m.text().startsWith('EP')) process.exit(1); } }); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.evaluate(() => Promise.race([window.__sceneReady && window.__hf.buildReady['sb-3d'], new Promise((r) => setTimeout(r, 90000))]));
  const ts = process.argv[3] === 'mid' ? await p.evaluate(() => window.__shotMids) : process.argv[3].split(',').map(Number);
  const [pi, pn] = (process.argv[4] || '0/1').split('/').map(Number);
    fs.mkdirSync(out, { recursive: true }); let i = 0;
  for (const t of ts) { if (i % pn !== pi) { i++; continue; } const t0 = Date.now(); await p.evaluate((t) => window.__renderAt(t), t); await p.screenshot({ path: `${out}/${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 85 }); console.log(t.toFixed(2), Date.now() - t0, 'ms'); }
  await b.close(); srv.close();
})();
