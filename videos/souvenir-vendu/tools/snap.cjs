// quick visual check: node tools/snap.cjs <outdir> [t1,t2,...]   (no list = middle of every shot)
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.dirname(__dirname), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const T = { ".js": "text/javascript", ".html": "text/html", ".glb": "model/gltf-binary", ".woff2": "font/woff2", ".ttf": "font/ttf" };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("CON", m.text().slice(0, 400)));
  await p.goto(`http://localhost:${srv.address().port}/index.html`);
  await p.waitForFunction(() => window.__SH, null, { timeout: 60000 });
  if (process.env.CLEAN) await p.addStyleTag({ content: "#caps,#bubbles{display:none!important}" });
  let ts = await p.evaluate(() => window.__SH); const dur = await p.evaluate(() => window.EP.DUR), all = ts.map((s, i) => s + ((ts[i + 1] ?? dur) - s) * 0.6);
  const list = process.argv[3] ? process.argv[3].split(",").map(Number) : all;
  for (const t of list) { const s = Date.now(); await p.evaluate((x) => window.__renderAt(x), t); await p.screenshot({ path: path.join(out, t.toFixed(2).padStart(6, "0") + ".jpg"), type: "jpeg", quality: 85 }); console.log(t.toFixed(2), Date.now() - s, "ms"); }
  await b.close(); srv.close();
})().catch((e) => { console.log("FAIL", e.message); process.exit(1); });
