// usage: node tools/snap.js out_dir t1,t2,... [scale]   (server must run on :8765)
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const out = process.argv[2]; let times = process.argv[3] === "shots" ? null : process.argv[3].split(",").map(Number);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("console", (m) => { if (m.type() === "error") console.log("PAGE", m.text()); });
  p.on("pageerror", (e) => console.log("PAGEERR", e.message));
  await p.goto("http://localhost:8765/index.html");
  await p.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  if (!times) { const S = await p.evaluate(() => [window.SHOTS, window.EP.DUR]); const A = S[0].concat([S[1]]); times = A.slice(0, -1).map((t, i) => +((t + A[i + 1]) / 2).toFixed(2)); }
  let i = 0;
  for (const t of times) {
    const t0 = Date.now();
    await p.evaluate((t) => window.renderAt(t), t);
    await p.screenshot({ path: `${out}/s${String(i++).padStart(3, "0")}.jpg`, type: "jpeg", quality: 85 });
    console.log("t", t, Date.now() - t0, "ms");
  }
  await b.close();
})();
