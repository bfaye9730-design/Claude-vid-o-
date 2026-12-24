// node tools/cover.cjs : cover/34 + cover/916 -> renders/couverture-*.png
const { chromium } = require("playwright"), path = require("path"), root = path.dirname(__dirname);
(async () => { const b = await chromium.launch(); for (const [d, h, n] of [["34", 1440, "3x4"], ["916", 1920, "9x16"]]) { const p = await b.newPage({ viewport: { width: 1080, height: h } }); await p.goto("file://" + path.join(root, "cover", d, "index.html")); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(root, "renders", `couverture-${n}.png`) }); } await b.close(); })();
