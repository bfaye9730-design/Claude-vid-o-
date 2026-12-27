// tools/couverture.cjs — miniatures 3:4 et 9:16 (image propre de la vidéo + titre) : node tools/couverture.cjs <t>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), t = Number(process.argv[2] || 21.2);
const mt = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.ttf': 'font/ttf' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.evaluate(() => window.__hf.buildReady['sb-3d'].then(() => 1));
  await p.addStyleTag({ content: `canvas{transform:scale(1.05);transform-origin:50% 30%}#caps,#bubbles{display:none!important}
   .shade{position:absolute;left:0;right:0;bottom:0;height:1100px;background:linear-gradient(to top,rgba(0,0,0,.88),rgba(0,0,0,0))}
   .t{position:absolute;left:30px;right:30px;bottom:calc(var(--b) + 120px);text-align:center;color:#fff;font-weight:900;font-size:106px;line-height:1;text-shadow:0 7px 0 #000,0 0 30px rgba(0,0,0,.6)} .t b{color:#ffd400}
   .bb{position:absolute;left:50%;top:var(--tp);transform:translateX(-50%);background:#fff;border-radius:40px;padding:24px 44px;font-weight:800;font-size:56px;color:#111;white-space:nowrap;box-shadow:0 10px 30px rgba(0,0,0,.35)}` });
  await p.evaluate((t) => { window.__renderAt(t); const r = document.getElementById('root'); r.insertAdjacentHTML('beforeend', '<div class="shade"></div><div class="t">LA&nbsp;GUERRE&nbsp;DE&nbsp;LA<br><b>CHOCOLATINE</b></div><div class="bb">Et toi, tu dis quoi ?</div>'); }, t);
  for (const [n, y, h, bot, top] of [['9x16', 0, 1920, 310, 330], ['3x4', 240, 1440, 260, 330]]) { await p.evaluate(([a, c]) => { document.documentElement.style.setProperty('--b', a + 'px'); document.documentElement.style.setProperty('--tp', c + 'px'); }, [bot, top]); await p.screenshot({ path: `${root}/renders/couverture-${n}.png`, clip: { x: 0, y, width: 1080, height: h } }); }
  await b.close(); srv.close();
})();
