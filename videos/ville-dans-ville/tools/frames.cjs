// node tools/frames.cjs <outdir> f1,f2,…  |  <outdir> part/parts   (one loop = 605 frames)
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.dirname(__dirname), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const T = { ".js": "text/javascript", ".html": "text/html" };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.setDefaultTimeout(180000);
  p.on("response", (r) => r.status() === 404 && setTimeout(() => process.exit(1), 300) && !/favicon/.test(r.url()) && console.log("404", r.url())); p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("CON", m.text().slice(0, 600)));
  const t0 = Date.now(); await p.goto(`http://localhost:${srv.address().port}/index.html`); await p.waitForFunction(() => window.__ready, null, { timeout: 45000 }); console.log("ready", Date.now() - t0);
  const a = process.argv[3]; let F; if (a.includes("/")) { const [i, n] = a.split("/").map(Number); F = Array.from({ length: 605 }, (_, j) => j).filter((j) => j % n === i); } else F = a.split(",").map(Number);
  for (const f of F) { const fn = path.join(out, String(f).padStart(4, "0") + ".jpg"); if (a.includes("/") && fs.existsSync(fn)) continue; const s = Date.now(); const d = await p.evaluate((t) => { window.__renderAt(t); return document.getElementById("gl").toDataURL("image/jpeg", 0.97); }, f / 30); fs.writeFileSync(fn + ".tmp", Buffer.from(d.split(",")[1], "base64")); fs.renameSync(fn + ".tmp", fn); if (!a.includes("/")) console.log(f, Date.now() - s, "ms"); }
  await b.close(); srv.close();
})().catch((e) => { console.log("FAIL", e.message); process.exit(1); });
