// every frame of the video, logic only: reports characters or arms that jump inside a shot. node tools/jumps.cjs /tmp/x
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
  const res = await p.evaluate(() => { window.__noRender = true; const out = []; let prev = null; const N = Math.round(window.EP.DUR * 30);
    for (let f = 0; f < N; f++) { window.__renderAt(f / 30 + 1e-4); const q = window.__pose(); if (prev && prev.i === q.i) for (const a of q.ch) { const b = prev.ch.find((x) => x[0] === a[0]); if (!b) continue; const d = Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]); const r = Math.max(...[4, 5, 6, 7].map((k) => Math.abs(a[k] - b[k]))); if (d > 0.3 || r > 0.45) out.push(`t=${(f / 30).toFixed(2)} shot ${q.i} char ${a[0]} move ${d.toFixed(2)} arm ${r.toFixed(2)}`); } prev = q; } return { N, out }; });
  console.log(res.N, "frames,", res.out.length, "jumps"); console.log(res.out.join("\n"));
  await b.close(); srv.close();
})().catch((e) => { console.log("FAIL", e.message); process.exit(1); });
