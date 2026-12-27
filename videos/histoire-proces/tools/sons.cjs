// tools/sons.cjs — exporte les instants des bruitages depuis la scène -> tools/sons.json
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), mt = { '.html': 'text/html', '.js': 'text/javascript' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 270, height: 480 } });
  await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.evaluate(() => window.__hf.buildReady['sb-3d'].then(() => 1));
  const s = await p.evaluate(() => window.__snd); fs.writeFileSync(root + '/tools/sons.json', JSON.stringify(s)); console.log(s.length, 'sons');
  await b.close(); srv.close();
})();
