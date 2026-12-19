// usage: node tools/render.js out_dir worker nworkers   -> out_dir/f%05d.jpg (frames where i % n == worker)
const { chromium } = require("playwright"); const fs = require("fs");
(async () => {
  const [out, wk, nw] = [process.argv[2], +process.argv[3], +process.argv[4]]; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("pageerror", (e) => console.log("PAGEERR", e.message));
  await p.goto("http://localhost:8765/index.html");
  await p.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const DUR = await p.evaluate(() => window.EP.DUR); const NF = Math.floor(DUR * 30);
  for (let i = wk; i < NF; i += nw) {
    const f = `${out}/f${String(i).padStart(5, "0")}.jpg`; if (fs.existsSync(f)) continue;
    await p.evaluate((t) => window.renderAt(t), i / 30);
    await p.screenshot({ path: f + ".tmp.jpg", type: "jpeg", quality: 93 }); fs.renameSync(f + ".tmp.jpg", f);
    if (i % 300 === wk) console.log("w" + wk, i, "/", NF);
  }
  await b.close(); console.log("w" + wk, "done");
})();
