// the 11 cities and their containers. City unit: disc of radius 50, camera on +z.
import { Kit, pick, rng } from "./kit.js";
const lit = (r, p) => r() < p;
// windows on the 3 visible faces of a w x d block
function wins(k, r, w, d, y0, h, o) {
  const F = o.fh || 3, n = o.n || 2, nf = Math.max(1, Math.floor(h / F));
  for (let f = 0; f < nf; f++) for (let i = 0; i < n; i++) for (const s of [0, 1, -1]) {
    if (s === 0 && f === 0 && o.door !== false && n % 2 && i === (n >> 1)) continue;
    const L = s ? d : w, u = ((i + 0.5) / n - 0.5) * L * 0.9, y = y0 + f * F + F * 0.28, ww = o.w || 1.1, hh = o.h || 1.5, on = lit(r, o.lit ?? 0.4), b = on ? "e" : "g", c = on ? pick(r, o.on || ["#ffe39a", "#fff0bf"]) : pick(r, o.off || ["#2f6f9f", "#245a86"]);
    const put = (kk, cc, a, yy, q, W, H, D) => (s ? k.box(kk, cc, s * (w / 2 + q), yy, a, D, H, W) : k.box(kk, cc, a, yy, d / 2 + q, W, H, D));
    if (o.frame) put("m", o.frame, u, y - 0.15, 0.02, ww + 0.36, hh + 0.3, 0.16);
    put(b, c, u, y, 0.07, ww, hh, 0.14);
    if (o.bar) { put("m", o.frame, u, y, 0.1, 0.12, hh, 0.14); put("m", o.frame, u, y + hh * 0.48, 0.1, ww, 0.1, 0.14); }
    if (o.awn && f === 0 && s === 0) k.box("m", pick(r, o.awn), u, y + hh + 0.05, d / 2 + 0.5, ww + 0.6, 0.18, 1.1, 0, 0.35);
  }
}
const door = (k, c, d, w = 1.5, h = 2.4) => { k.box("m", c, 0, 0, d / 2 + 0.05, w, h, 0.16); };
const tree = (k, x, z, c, s = 1) => { k.cyl("m", "#7a4c2b", x, 0, z, 0.3 * s, 2 * s, 0.8, 8); k.sph("m", c, x, 3 * s, z, 1.6 * s, 1.5 * s, 1.6 * s); k.sph("m", c, x + 0.8 * s, 2.5 * s, z + 0.5 * s, 1.1 * s); };
const pine = (k, x, z, s = 1) => { k.cyl("m", "#6b4227", x, 0, z, 0.35 * s, 1.2 * s, 1, 8); for (let i = 0; i < 3; i++) { k.cyl("m", "#1f7a4d", x, (1 + i * 1.5) * s, z, (2.1 - i * 0.5) * s, 2.2 * s, 0.05, 10); k.cyl("m", "#ffffff", x, (2.05 + i * 1.5) * s, z, (1.12 - i * 0.27) * s, 1.18 * s, 0.05, 10); } };
const palm = (k, x, z, s = 1) => { for (let i = 0; i < 5; i++) k.cyl("m", "#9a6a3c", x + i * 0.12 * s, i * 1.2 * s, z, 0.34 * s, 1.25 * s, 0.8, 8); for (let i = 0; i < 7; i++) { const a = i * 0.898; for (const [q, t, y] of [[0.9, 0.2, 6.2], [2.2, -0.5, 5.8]]) k.box("m", i % 2 ? "#3fae52" : "#2f9645", x + 0.5 * s + Math.cos(a) * q * s, y * s, z - Math.sin(a) * q * s, 1.7 * s, 0.14 * s, 0.75 * s, a, 0, t); } };
const blossom = (k, x, z, s = 1) => { k.cyl("m", "#5b3526", x, 0, z, 0.35 * s, 2.6 * s, 0.7, 8); for (const [a, b, c, q] of [[0, 3.6, 0, 1.7], [1.4, 3.1, 0.4, 1.25], [-1.4, 3.2, 0.2, 1.3], [0.3, 3.3, 1.2, 1.2]]) k.sph("m", q > 1.5 ? "#ffb3d4" : "#ff9dc6", x + a * s, b * s, z + c * s, q * s); };
const LB = ["#e3322b", "#ffc721", "#2368d6", "#2fa84a", "#ffffff", "#ff8a1f"];
export const W = [
  { // 0 — brick city, in a cardboard box
    name: "ville", b: 5, light: [2.6, "#fff0d6", 1.15, "#f4c88a"], pave: ["brick", "#e2c396", "#cfa878", "#a98458"], road: "#3a4152", line: "#ffffff", walk: "#d9cdb8", lawn: "#8cc26a", rim: "#7fb75e",
    house(k, r, x, z, h, back) {
      const w = 7.2, d = 6.6;
      if (back && r() < 0.6) { k.box("g", "#7fb0d3", 0, 0, 0, w * 0.82, h * 1.18, d * 0.8); wins(k, r, w * 0.82, d * 0.8, 0.4, h * 1.18, { n: 3, w: 1.3, h: 2, fh: 2.8, lit: 0.35, frame: "#e8eef2", door: false }); k.box("m", "#c9d7e0", 0, h * 1.18, 0, w * 0.62, 1.4, d * 0.6); k.cyl("m", "#e8eef2", 0, h * 1.18, 0, 0.14, 5, 0.4, 6); return; }
      const c = pick(r, ["#c8553d", "#f1e2c4", "#d9694a", "#f3d9a0", "#e9ddc9", "#b84a39"]);
      k.box("m", c, 0, 0, 0, w, h, d); k.box("m", "#fff6e6", 0, h - 0.35, 0, w + 0.4, 0.5, d + 0.4); wins(k, r, w, d, 0.5, h - 0.8, { n: 3, frame: "#ffffff", bar: 1, lit: 0.35, awn: r() < 0.6 ? ["#e8a51c", "#2f8f5b", "#d23b2e"] : 0 }); door(k, "#6b3f22", d);
      k.hip("m", pick(r, ["#e4572e", "#4d6fa0", "#e4572e", "#5b7fb0"]), 0, h + 0.15, 0, w + 1, 2.6, d + 1, 0.15); k.box("m", "#a5452f", w * 0.25, h + 0.8, -d * 0.15, 0.8, 2.2, 0.8);
    },
    extra(k, r) { for (const [x, z] of [[-6.6, 24], [6.6, 38], [-6.6, 44], [18, -13], [-18, -13]]) tree(k, x, z, "#5fae4b", 0.8); },
    box(k) { const c = "#d3a263", c2 = "#c59152", i = "#dcae70";
      k.box("m", c2, 0, -5, 0, 116, 4.4, 116); k.box("m", i, 0, -5, 57, 116, 17, 2); for (const s of [-1, 1]) { k.box("m", c, s * 57, -5, 0, 2, 33, 116); k.box("m", i, s * 74, 24, 0, 38, 1.6, 114, 0, 0, s * 0.42); }
      k.box("m", c, 0, -5, -57, 116, 92, 2); k.box("m", c2, 0, 27.4, -55.8, 116, 0.5, 0.5); k.box("m", i, 0, 3, 72, 114, 1.6, 32, 0, 0.62); },
  },
  { // 1 — snowy village, snow globe
    name: "neige", b: 16, light: [2.3, "#fff1e0", 1.3, "#bcd0f5"], pave: ["cobble", "#9fb6e2", "#c6d6f4", "#7c93c4"], road: "#b7c6e6", line: "#dfe8fa", walk: "#e6eefc", lawn: "#f1f6ff", rim: "#f4f8ff",
    house(k, r, x, z, h, back) {
      const w = 7, d = 6.6, c = pick(r, ["#b8322c", "#f3e3c3", "#2f6b4f", "#c23b30", "#efd9ae"]), t = "#5c3420";
      k.box("m", c, 0, 0, 0, w, h, d); for (const a of [-1, 1]) { k.box("m", t, a * w * 0.49, 0, d * 0.49, 0.5, h, 0.5); k.box("m", t, a * w * 0.49, 0, -d * 0.49, 0.5, h, 0.5); } for (let y = 3; y < h; y += 3.2) k.box("m", t, 0, y, 0, w + 0.3, 0.32, d + 0.3);
      wins(k, r, w, d, 0.4, h, { n: 3, fh: 3.2, lit: 0.8, frame: "#fff7e8", bar: 1, on: ["#ffd46b", "#ffe39a"] }); door(k, "#7a2a20", d);
      k.gable("m", t, 0, h, 0, w + 1.5, 4.4, d + 1.4); k.gable("m", "#ffffff", 0, h + 0.75, -0.1, w + 1.3, 4.4, d + 1.1); k.box("m", "#8c4a34", w * 0.28, h + 1.4, -1, 1, 3.2, 1); k.box("m", "#ffffff", w * 0.28, h + 4.6, -1, 1.3, 0.4, 1.3);
    },
    extra(k, r) { for (const [x, z, s] of [[-7, 21, 1], [7.2, 27, 1.1], [-7, 40, 1.1], [17.4, 12, 1.2], [-17.4, 7, 1.2], [17.6, -12, 1.3], [-17.6, -13, 1.2], [27.5, 22, 1.1], [-27.5, 17, 1.1], [7, 45, 1]]) pine(k, x, z, s); k.at(-9.5, 0, -8, 0.6); k.sph("m", "#ffffff", 0, 1, 0, 1.2); k.sph("m", "#ffffff", 0, 2.6, 0, 0.85); k.sph("m", "#ffffff", 0, 3.8, 0, 0.6); k.g("m", "#ff8a1f", CONE(), 0, 3.8, 0.5, 0.14, 0.8, 0.14, 1.57); k.cyl("m", "#222", 0, 4.25, 0, 0.6, 0.12); k.cyl("m", "#222", 0, 4.3, 0, 0.4, 0.7); k.at(); },
    box(k) { k.cyl("g", "#4a2417", 0, -16, 0, 64, 13, 0.93, 48); k.cyl("t", "#e0a93a", 0, -4, 0, 59, 3, 0.98, 48); k.tor("t", "#f0bd4d", 0, -1, 0, 56.5, 2, Math.PI / 2); k.tor("t", "#e0a93a", 0, -14.5, 0, 63.5, 1.6, Math.PI / 2); k.rbox("t", "#ffcf55", 0, -13.5, 61.5, 30, 6, 3); },
    glass: [60, 14],
    fall: { c: "#ffffff", n: 90, s: 0.32 },
  },
  { // 2 — candy town, in a red cup
    name: "bonbons", b: 26, light: [2.4, "#fff2ea", 1.45, "#ffc9de"], pave: ["check", "#ff9fc6", "#ffe6ef", "#fff"], road: "#7b4530", line: "#fff1de", walk: "#ffd9e8", lawn: "#ffb7d5", rim: "#ff9cc4",
    house(k, r, x, z, h) {
      const c = pick(r, ["#ffb1d0", "#a8e6cf", "#e9b06c", "#ffd9a0", "#c9b6f2", "#a8e6cf"]), R = 3.5;
      k.cyl("g", c, 0, 0, 0, R, h, 0.94, 14);
      for (let f = 0; f * 3 + 2.2 < h; f++) for (let i = 0; i < 5; i++) { const a = -1.5 + i * 0.75 + (f % 2) * 0.2, q = R * (1 - (0.06 * (f * 3 + 1)) / h) + 0.02, on = r() < 0.5; k.box("m", "#ffffff", Math.sin(a) * q, f * 3 + 0.75, Math.cos(a) * q, 1.35, 1.8, 0.2, a); k.box(on ? "e" : "g", on ? "#ffe39a" : "#4b7fae", Math.sin(a) * (q + 0.08), f * 3 + 0.95, Math.cos(a) * (q + 0.08), 1, 1.4, 0.2, a); }
      k.sph("g", "#fffaf2", 0, h + 0.1, 0, R * 1.18, 1.5, R * 1.18); k.sph("g", "#fffaf2", 0.2, h + 1.3, 0, R * 0.8, 1.3, R * 0.8); k.sph("g", "#fffaf2", 0, h + 2.3, 0.1, R * 0.45, 1, R * 0.45);
      for (let i = 0; i < 9; i++) { const a = i * 0.698; k.sph("g", "#fffaf2", Math.sin(a) * R * 1.02, h - 0.7 - (i % 3) * 0.45, Math.cos(a) * R * 1.02, 0.62, 1.2, 0.62); }
      for (let i = 0; i < 14; i++) { const a = r() * 6.28, q = 1.4 + r() * 2; k.box("g", pick(r, ["#ff4d6d", "#45b8ff", "#ffd23f", "#5bd16a"]), Math.sin(a) * q, h + 1.75 - q * 0.22, Math.cos(a) * q, 0.5, 0.2, 0.2, r() * 3); }
      k.sph("g", "#e8213c", 0, h + 3.5, 0, 0.85);
    },
    extra(k, r) { const L = (x, z, h, c, s = 1) => { for (let i = 0; i < h; i++) k.cyl("g", i % 2 ? "#ff5f86" : "#ffffff", x, i, z, 0.28, 1, 1, 8); k.cyl("g", "#ffffff", x, h + 1.9 * s, z - 0.35, 2 * s, 0.7, 1, 28, Math.PI / 2); for (const [q, w] of [[1.65, 0.24], [1.05, 0.22], [0.42, 0.24]]) k.tor("g", c, x, h + 1.9 * s, z + 0.36, q * s, w * s); };
      const C = ["#ff5f86", "#7fd36b", "#a878e8", "#ffc23d", "#57c4e8"]; [[-7, 22, 5], [7, 26, 6], [-7, 42, 5], [7.2, 44, 4], [17.5, 7, 9], [-17.5, 2, 9], [17.5, -13, 12], [-17.5, -23, 15], [27.5, -23, 15], [-27.5, 12, 8], [28, 17, 7], [-27.5, -13, 12], [5.5, -13, 10], [-37, 2, 8], [37, -3, 9]].forEach(([x, z, h], i) => L(x, z, h, C[i % 5], 1.15)); },
    box(k) { const o = "#e23a2c"; k.lathe("d", o, [[36, -25], [44, -24], [54, -14], [60, 0], [63, 16], [61, 16.8], [59, 16], [56, 1], [52, -1.6]]); k.tor("g", "#ee4a3a", 0, 16.2, 0, 61.5, 1.9, Math.PI / 2); k.tor("g", o, 66, -3, 0, 13, 4, 0, 0, -1.5, 3.3); k.lathe("d", "#fff8ef", [[0, -25.8], [50, -25.6], [80, -21], [82, -20], [80, -22.5], [50, -26]]); k.cyl("m", "#f7c9da", 0, -2.4, 0, 55, 1.6, 1, 40); },
  },
  { // 3 — brick-toy city, in a blue lunch box
    name: "briques", b: 14, light: [2.6, "#ffffff", 1.2, "#d6e4ff"], pave: ["tile", "#aeb6c2", "#c6ccd5", "#858d9a"], road: "#4a505c", line: "#ffffff", walk: "#c4c9d2", lawn: "#35ad4e", rim: "#2f9f47",
    house(k, r, x, z, h) {
      const w = 7, d = 6.4, n = Math.max(2, Math.round(h / 2.7)); let c0 = "";
      for (let i = 0; i < n; i++) { let c = pick(r, LB); if (c === c0) c = LB[(LB.indexOf(c) + 1) % 6]; c0 = c; const y = i * 2.7; k.rbox("g", c, 0, y, 0, w, 2.66, d); for (const s of [0, 1, -1]) for (const u of [-1.7, 1.7]) { if (s) { k.box("g", "#ffffff", s * w * 0.5, y + 0.6, u, 0.2, 1.6, 1.6); k.box("g", "#5fb4ea", s * (w * 0.5 + 0.06), y + 0.8, u, 0.2, 1.2, 1.2); } else { k.box("g", "#ffffff", u, y + 0.6, d * 0.5, 1.6, 1.6, 0.2); k.box(r() < 0.25 ? "e" : "g", "#5fb4ea", u, y + 0.8, d * 0.5 + 0.06, 1.2, 1.2, 0.2); } } }
      const c = pick(r, LB); k.rbox("g", c, 0, n * 2.7, 0, w, 1, d); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) k.cyl("g", c, a * 2.1, n * 2.7 + 0.95, b * 1.9, 0.72, 0.6, 1, 14);
    },
    extra(k) { for (const [x, z] of [[-7, 20], [7, 23], [-7, 30], [7, 35], [-7, 41], [17.5, 12], [-17.5, 12], [17.5, -13], [-17.5, -13], [27.5, 2], [-27.5, 2]]) { k.cyl("g", "#8a5a34", x, 0, z, 0.35, 1, 1, 8); k.cyl("g", "#2fa84a", x, 1, z, 1.15, 0.9, 1, 14); k.cyl("g", "#37bd55", x, 1.9, z, 0.85, 0.9, 1, 14); k.cyl("g", "#2fa84a", x, 2.8, z, 0.4, 0.4, 1, 12); } },
    box(k) { const c = "#2b93dd", c2 = "#3aa5ee"; k.rbox("g", c, 0, -14, 0, 126, 12, 122); k.box("g", c2, 0, -2.6, 0, 120, 2, 116); k.rbox("g", c, 0, -6, 59, 126, 15, 5); for (const s of [-1, 1]) { k.rbox("g", c, s * 61, -6, 0, 5, 15, 122); k.rbox("t", "#c9d2da", s * 36, -9, 62, 14, 14, 4); }
      k.rbox("g", c, 0, -4, -62, 126, 96, 7); k.box("g", c2, 0, 2, -58.8, 114, 84, 1); k.rbox("g", "#ffd42e", 0, 54, -58, 72, 24, 1.6); },
  },
  { // 4 — desert city, in a suitcase
    name: "sable", b: 15, light: [2.9, "#ffe2b0", 1.0, "#f6c27a"], pave: ["brick", "#e6b773", "#d79f58", "#b67f3f"], road: "#dba862", line: "#f3d39b", walk: "#e9c383", lawn: "#e2b36c", rim: "#dcab61",
    house(k, r, x, z, h, back) {
      const w = 7, d = 6.6, c = pick(r, ["#f0d49a", "#e9c786", "#f6e0b2"]);
      k.box("m", c, 0, 0, 0, w, h, d); wins(k, r, w, d, 0.6, h, { n: 3, fh: 3.1, w: 0.95, h: 1.6, lit: 0.3, frame: "#d9b06a", off: ["#1f8f98", "#2b6f8a"] }); door(k, "#1f8f98", d);
      for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) { k.box("m", c, i * 2.95, h, s * (d / 2 - 0.35), 1.2, 1, 0.7); k.box("m", c, s * (w / 2 - 0.35), h, i * 2.7, 0.7, 1, 1.2); }
      const q = r(); if (q < 0.42) { k.cyl("m", c, 0, h, 0, 2.3, 0.9, 1, 18); k.dome("g", "#1fa3a8", 0, h + 0.9, 0, 2.3, 2.4); k.cyl("t", "#ffc933", 0, h + 3.2, 0, 0.12, 1.3, 0.3, 6); } else if (back && q < 0.7) { k.box("m", c, 0, h, 0, 3.6, 5, 3.4); k.hip("m", "#cf8f4a", 0, h + 5, 0, 4.4, 4, 4.2); }
      if (r() < 0.5) k.box("m", pick(r, ["#d6452f", "#f2b632", "#1f8f98"]), 0, 2.9, d / 2 + 0.8, w * 0.8, 0.2, 1.8, 0, 0.3);
    },
    extra(k) { for (const [x, z, s] of [[-7, 20, 1], [7, 25, 1.1], [-7, 35, 1], [7, 43, 1], [17.5, 7, 1.3], [-17.5, 12, 1.3], [17.5, -13, 1.4], [-17.5, -14, 1.4], [27.5, 12, 1.1], [-27.5, 22, 1.1]]) palm(k, x, z, s); },
    box(k) { const c = "#5a2a1b", c2 = "#4a2115"; k.rbox("g", c, 0, -15, 0, 128, 13, 122); k.box("m", "#c89a5c", 0, -2.6, 0, 122, 2, 116); k.rbox("g", c, 0, -8, 60, 128, 18, 5); for (const s of [-1, 1]) { k.rbox("g", c, s * 62, -8, 0, 5, 18, 122); k.rbox("t", "#e0a93a", s * 58, -15.5, 57, 14, 27, 13); k.rbox("t", "#e0a93a", s * 60, 82, -61, 12, 12, 9); }
      for (let i = -5; i <= 5; i++) k.box("m", c2, i * 11, -14, 62.6, 0.7, 23, 0.5); k.rbox("m", "#2e1610", 0, -7, 64, 34, 7, 5);
      k.rbox("g", c, 0, -4, -62, 128, 98, 7); k.box("m", "#efdcae", 0, 2, -58.8, 114, 86, 1); k.box("m", "#e0503c", -34, 58, -58, 19, 12, 0.6, 0, 0, 0.16); k.box("m", "#46a86a", 34, 64, -58, 18, 13, 0.6, 0, 0, -0.12); k.box("m", "#3d8fd6", 6, 40, -58, 18, 12, 0.6, 0, 0, 0.05); },
  },
  { // 5 — coral city, in a fish bowl
    name: "corail", b: 12, light: [2.2, "#eafcff", 1.45, "#8fe6e2"], pave: ["cobble", "#4fc4c4", "#8fe0dc", "#2f9a9f"], road: "#56bdbb", line: "#b9f1ec", walk: "#86dcd6", lawn: "#4db9b3", rim: "#f0dfb6",
    house(k, r, x, z, h) {
      const c = pick(r, ["#ef8f86", "#5cc3c9", "#f4a79a", "#49aebb"]), R = 3.3;
      k.cyl("g", c, 0, 0, 0, R, h, 0.72, 16); for (let i = 0; i < 8; i++) { const a = i * 0.785; k.box("g", "#fdeee2", Math.sin(a) * R * 0.87, 0, Math.cos(a) * R * 0.87, 0.22, h, 0.5, a); }
      for (let f = 0; f * 3 + 2.4 < h; f++) for (let i = 0; i < 4; i++) { const a = -1.18 + i * 0.785, q = R * (1 - (0.28 * (f * 3 + 1.5)) / h) + 0.02; k.g("m", "#fdeee2", DISC(), Math.sin(a) * q, f * 3 + 1.6, Math.cos(a) * q, 0.85, 1.05, 0.12, 0, a, 0); k.g(r() < 0.75 ? "e" : "g", r() < 0.75 ? "#fff0a8" : "#2b7fa8", DISC(), Math.sin(a) * (q + 0.07), f * 3 + 1.6, Math.cos(a) * (q + 0.07), 0.62, 0.82, 0.12, 0, a, 0); }
      const R2 = R * 0.72; k.tor("g", "#fdeee2", 0, h, 0, R2, 0.4, Math.PI / 2); k.sph("g", "#fffaf2", 0, h + 0.6, 0, R2 * 0.95, 1.9, R2 * 0.95); k.sph("g", "#fffaf2", 0, h + 2.4, 0, 0.8, 1.1, 0.8);
    },
    extra(k, r) { const co = (x, z, s, c) => { for (let i = 0; i < 6; i++) { const a = i * 1.05, t = 0.35 + (i % 2) * 0.25; k.g("g", c, CYL8(), x, 0, z, 0.32 * s, (3.4 + (i % 3)) * s, 0.32 * s, Math.cos(a) * t, 0, Math.sin(a) * t); k.sph("g", c, x - Math.sin(a) * Math.sin(t) * (3.4 + (i % 3)) * s, Math.cos(t) * (3.4 + (i % 3)) * s * 0.97, z + Math.cos(a) * Math.sin(t) * (3.4 + (i % 3)) * s, 0.46 * s); } };
      [[-7, 20, 1], [7, 25, 1], [-7, 36, 1], [7.2, 42, 1], [17.5, 7, 1.7], [-17.5, 12, 1.6], [17.5, -13, 2], [-17.5, -12, 2], [27.5, 17, 1.4], [-27.5, 2, 1.7], [28, -8, 1.7], [-6, -14, 1.6]].forEach(([x, z, s], i) => co(x, z, s, ["#c86bd0", "#f0a53a", "#ff6f91"][i % 3])); },
    box(k) { k.lathe("d", "#f2e2b8", [[0, -11.6], [40, -11.4], [50, -7], [56, -1.5], [50, -1]]); k.tor("g", "#eafaff", 0, 66, 0, 44, 2.2, Math.PI / 2); k.lathe("glass", "#e6fbff", [[30, -12], [46, -8], [58, 4], [64, 22], [62, 42], [54, 57], [44, 66]]); },
    fall: { c: "#e8ffff", n: 60, s: 0.5, up: 1 },
  },
  { // 6 — neon city, in a pink shell
    name: "néon", b: 12, light: [1.1, "#b9c0ff", 1.0, "#7a6cff"], pave: ["tile", "#252a63", "#313880", "#171a40"], road: "#14162e", line: "#4de8ff", walk: "#23264f", lawn: "#1b1e42", rim: "#ff7ec8", night: 1,
    house(k, r, x, z, h) {
      const w = 6.6, d = 6.2, H = h * 1.15, c = pick(r, ["#3df0ff", "#ff4fd0", "#c8ff3d", "#ffd23d", "#5dffa0"]);
      k.box("g", "#1a1c33", 0, 0, 0, w, H, d); wins(k, r, w, d, 0.4, H, { n: 3, fh: 2.6, w: 1.35, h: 1.5, lit: 0.62, on: ["#ffe08a", "#ffd06a", "#fff0b8"], off: ["#29406e", "#7a3440", "#2a2d55"], door: false });
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.box("n", c, a * w * 0.5, 0, b * d * 0.5, 0.2, H, 0.2); for (const s of [-1, 1]) { k.box("n", c, 0, H, s * d * 0.5, w + 0.3, 0.26, 0.26); k.box("n", c, s * w * 0.5, H, 0, 0.26, 0.26, d + 0.3); }
      k.box("g", "#23264a", 0, H, 0, w * 0.5, 1.4, d * 0.5); k.cyl("m", "#555", 1.5, H, 0, 0.1, 4, 0.5, 6); if (r() < 0.5) k.box("n", pick(r, ["#ff4fd0", "#3df0ff", "#ff5a3d"]), w * 0.28, 3.4, d / 2 + 0.5, 1.1, 4.4, 0.4);
    },
    extra(k) { for (const s of [-1, 1]) for (let z = 18; z < 48; z += 4) k.box("n", s > 0 ? "#3df0ff" : "#ff4fd0", s * 4.7, 0.05, z, 0.14, 0.14, 2.4); },
    box(k) { k.lathe("d", "#f7b8dc", [[0, -11.8], [34, -11.6], [56, -4], [63, 3], [61, 4], [54, -1], [50, -1.6]]); k.tor("n", "#ff5fb8", 0, 0.4, 0, 51.5, 0.5, Math.PI / 2);
      for (let i = -7; i <= 7; i++) { const a = i * 0.155; k.g("g", i % 2 ? "#ffcbe6" : "#f9b4da", CAP(), Math.sin(a) * 12, -6, -50, 8.6, 104 - Math.abs(i) * 1.6, 5, -0.2, 0, -a); } k.rbox("g", "#f3a5d0", 0, -9, -56, 40, 14, 12); },
  },
  { // 7 — Japanese town at night, in an orange TV
    name: "japon", b: 14, light: [1.15, "#ffe0c0", 0.95, "#8f86d8"], pave: ["brick", "#b3a08a", "#cbb9a0", "#7c6d5c"], road: "#cfc8b8", line: "#cfc8b8", walk: "#ddd6c6", lawn: "#7fba6a", rim: "#7fba6a", night: 1,
    house(k, r, x, z, h) {
      const n = Math.max(1, Math.round(h / 5)), R = "#c8281e"; let y = 0;
      for (let i = 0; i < n; i++) { const w = 6.6 - i * 0.7, d = 6 - i * 0.7; k.box("m", R, 0, y, 0, w + 0.5, 0.4, d + 0.5); k.box("m", "#f3ead6", 0, y + 0.4, 0, w, 2.9, d); for (const a of [-1, 0, 1]) { k.box("m", R, a * w * 0.48, y + 0.4, d * 0.5, 0.35, 2.9, 0.35); } for (const s of [-1, 1]) { k.box(r() < 0.72 ? "e" : "g", "#ffc964", s * w * 0.24, y + 0.8, d * 0.5 + 0.05, w * 0.34, 1.9, 0.16); k.box("m", "#5a2418", s * w * 0.24, y + 0.8, d * 0.5 + 0.12, 0.14, 1.9, 0.16); k.box("e", "#ffc964", s * (w * 0.5 + 0.05), y + 0.9, 0, 0.16, 1.6, d * 0.5); }
        k.hip("m", "#2b3352", 0, y + 3.2, 0, w + 3.6, 1.8, d + 3.6, 0.45); k.box("m", "#20263f", 0, y + 3.05, 0, w + 3.7, 0.25, d + 3.7); for (const a of [-1, 1]) { k.g("m", R, BOXC(), a * (w * 0.5 + 1.9), y + 3.5, d * 0.5 + 1.9, 0.9, 0.35, 0.9, 0, 0.78, 0); k.sph("n", "#ff8a3a", a * (w * 0.5 + 1.2), y + 2.4, d * 0.5 + 1.5, 0.32, 0.42, 0.32); } y += 4.7; }
      k.cyl("t", "#ffc933", 0, y + 0.2, 0, 0.22, 2, 0.1, 6);
    },
    extra(k) { for (const z of [19, 34]) { const R = "#dd2a1e"; for (const s of [-1, 1]) k.cyl("g", R, s * 5.2, 0, z, 0.5, 8, 0.9, 12); k.rbox("g", R, 0, 5.8, z, 12.4, 0.8, 0.8); k.rbox("g", R, 0, 7.6, z, 14, 0.8, 1); k.rbox("m", "#20263f", 0, 8.3, z, 15.4, 0.7, 1.6); }
      [[-7.4, 25, 1.1], [7.6, 28, 1.2], [-7.6, 44, 1.2], [17.5, 17, 1.4], [-17.5, 7, 1.5], [17.5, -3, 1.5], [-17.5, -14, 1.6], [27.5, 27, 1.2], [-27.5, 27, 1.3], [27.5, -13, 1.6], [-27.5, -8, 1.5], [6, -14, 1.3]].forEach((a) => blossom(k, ...a)); },
    box(k) { const c = "#ef7f22", c2 = "#d96c14"; k.rbox("g", c, 0, -14, 0, 136, 12.4, 116); for (const s of [-1, 1]) k.rbox("g", c, s * 63, -8, 0, 10, 100, 116); k.rbox("g", c, 0, 86, -2, 138, 10, 112); k.box("m", "#0d0f22", 0, -4, -56, 118, 94, 2); k.box("m", "#171a33", -57.6, -2, 0, 0.6, 88, 112); k.box("m", "#171a33", 57.6, -2, 0, 0.6, 88, 112); k.box("m", c2, 0, -3, 0, 116, 1.4, 112); k.rbox("m", "#20160f", 0, -6, 59, 130, 5, 3);
      for (let i = 0; i < 4; i++) k.cyl("g", "#fff2d6", 63, 14 + i * 13, 57, 3.6, 3, 0.9, 18, Math.PI / 2); for (const s of [-1, 1]) k.cyl("t", "#c9d2da", s * 4, 95, -4, 0.9, 52, 0.6, 8, 0, s * -0.6);
      const r = rng(9); for (let i = 0; i < 90; i++) k.sph("n", "#cfd8ff", -56 + r() * 112, 30 + r() * 56, -54.7, 0.16 + r() * 0.22); },
    shade: false, fall: { c: "#ffc0dc", n: 60, s: 0.34 },
  },
  { // 8 — medieval town, in a blue bowl
    name: "médiéval", b: 20, light: [2.6, "#fff0d2", 1.15, "#c7d6f2"], pave: ["cobble", "#b5a58e", "#cdbfa8", "#8a7b66"], road: "#cdb78f", line: "#cdb78f", walk: "#d8c6a2", lawn: "#86bb5e", rim: "#d9c394",
    house(k, r, x, z, h, back) {
      if (x === 0 && z < -35) { const s = "#cfc8bb"; const tw = (a, b, R, H, c) => { k.cyl("m", s, a, 0, b, R, H, 0.96, 18); k.cyl("m", "#bdb5a6", a, H, b, R * 1.18, 1.2, 1, 18); k.cyl("g", c, a, H + 1.2, b, R * 1.25, R * 3, 0.02, 18); k.box("m", "#d6322a", a + 0.8, H + 1 + R * 3, b, 1.6, 0.8, 0.1); for (let y = 5; y < H - 2; y += 6) k.box("e", "#ffd98a", a, y, b + R * 0.97, 0.8, 1.8, 0.3); };
        k.box("m", s, 0, 0, 0, 20, 20, 9); for (let i = -4; i <= 4; i++) k.box("m", s, i * 2.3, 20, 4, 1.3, 1.4, 1); k.box("m", "#5a3a22", 0, 0, 4.6, 5, 8, 0.3); tw(0, -1, 4, 38, "#2f62c4"); tw(-7, 0, 2.8, 32, "#d6322a"); tw(7, 0, 2.8, 32, "#d6322a"); tw(-12, 3, 2.8, 23, "#2f62c4"); tw(12, 3, 2.8, 23, "#2f62c4"); return; }
      const w = 7, d = 6.4, t = "#6b4226"; h = Math.min(h, 17); k.box("m", "#f7ecd6", 0, 0, 0, w, h, d); k.box("m", "#b9ad98", 0, 0, 0, w + 0.3, 1.2, d + 0.3); for (const a of [-1, 1]) k.box("m", t, a * w * 0.49, 0, d * 0.49, 0.45, h, 0.45); for (let y = 3; y < h; y += 3.2) k.box("m", t, 0, y, 0, w + 0.25, 0.3, d + 0.25);
      wins(k, r, w, d, 0.5, h, { n: 3, fh: 3.2, lit: 0.45, frame: t, w: 1, h: 1.4 }); door(k, t, d); k.gable("m", pick(r, ["#dd5a30", "#c94a28", "#e56a3a"]), 0, h, 0, w + 1.5, 4.6, d + 1.4); k.box("m", "#a89c88", w * 0.25, h + 1.2, -1, 1, 3.4, 1);
    },
    extra(k) { for (const [x, z, s] of [[-7, 21, 0.9], [7, 26, 0.9], [-7, 42, 0.9], [17.5, 12, 1.1], [-17.5, 7, 1.1], [17.5, -13, 1.2], [-27.5, 17, 1], [27.5, 2, 1]]) tree(k, x, z, "#5da843", s); },
    box(k) { const c = "#1f3fa8"; k.lathe("d", c, [[26, -19.8], [28, -16], [44, -11], [57, 0], [64, 14], [62, 14.6], [55, 2], [50, -1.6]]); k.tor("t", "#f0bd4d", 0, 14.4, 0, 63, 1.6, Math.PI / 2); k.tor("t", "#f0bd4d", 0, -17, 0, 28.5, 1.4, Math.PI / 2); for (const s of [0, 5]) k.g("g", "#d6281e", CYL8(), 82 + s, -18, 44 + s, 1.6, 120, 1.6, -0.86, 0, 0.42); },
  },
  { // 9 — space base, in a treasure chest
    name: "espace", b: 16, light: [2.0, "#eef4ff", 1.25, "#a9c0ff"], pave: ["tile", "#8b97c0", "#a5b0d6", "#67729c"], road: "#59637f", line: "#ffc13d", walk: "#8d98b8", lawn: "#7c87a8", rim: "#8d98b8",
    house(k, r, x, z, h, back) {
      const q = r(); if (x === -12.5 && z === -28) { k.cyl("m", "#59637f", 0, 0, 0, 3.6, 1.5); k.cyl("g", "#ffffff", 0, 3, 0, 2.3, 17, 0.9, 20); k.cyl("g", "#ffffff", 0, 20, 0, 2.07, 7, 0.05, 20); k.cyl("g", "#e23a2c", 0, 9, 0, 2.3, 1.2, 0.98, 20); for (let i = 0; i < 4; i++) k.box("g", "#e23a2c", Math.cos(i * 1.57 + 0.78) * 2.6, 1.5, Math.sin(i * 1.57 + 0.78) * 2.6, 2.6, 5, 0.4, -(i * 1.57 + 0.78)); k.g("g", "#58b8ff", DISC(), 0, 16, 2.1, 0.9, 0.9, 0.3); return; }
      if ((back && q < 0.7) || q < 0.25) { const H = back ? h * (0.7 + r() * 0.5) : h; k.cyl("g", "#f4f8ff", 0, 0, 0, 2.9, H, 0.9, 20); k.dome("g", pick(r, ["#ffffff", "#ffffff", "#f07a1e", "#4f8df0"]), 0, H, 0, 2.6, 2.6); for (let y = 2.2; y < H; y += 2.8) k.tor("n", "#9fdcff", 0, y, 0, 2.93 - (0.29 * y) / H, 0.09, Math.PI / 2); return; }
      if (q < 0.55) { k.box("m", "#434b63", 0, 0, 0, 6.6, 2, 5.6); k.cyl("m", "#2f3548", 0, 2, 0, 0.35, 2.4); for (const s of [-1, 1]) { k.box("g", "#1f55d6", s * 2, 4, 0, 3.7, 0.25, 5.6, 0, 0.5, s * 0.1); k.box("m", "#dfe7f7", s * 2, 3.9, 0, 3.9, 0.2, 5.8, 0, 0.5, s * 0.1); } return; }
      if (q < 0.8) { k.dome("glass", "#d8f4ff", 0, 0, 0, 3.8, 3.8); for (let i = 0; i < 4; i++) k.tor("g", "#e8f1ff", 0, 0, 0, 3.8, 0.13, 0, i * 0.785, 0, 3.1416); k.tor("n", "#8fe8c0", 0, 0.3, 0, 3.8, 0.13, Math.PI / 2); tree(k, 0, 0, "#58b86a", 0.75); return; }
      k.rbox("g", "#f4f8ff", 0, 0, 0, 6.8, 4.6, 5.8); for (const u of [-2, 0, 2]) k.box("e", "#ffe9a8", u, 1.6, 2.95, 1.2, 1.4, 0.16); k.cyl("g", "#dfe7f7", 0, 4.4, 0, 1.6, 0.9);
    },
    extra(k) { for (const [x, z] of [[17.5, 17], [-17.5, 17], [17.5, -13], [-17.5, -13], [28, 7], [-28, 7]]) { k.cyl("m", "#434b63", x, 0, z, 0.16, 7, 1, 6); k.sph("n", "#ff4a3d", x, 7.2, z, 0.35); } },
    box(k) { const c = "#4a2116", c2 = "#371710", g = "#e6ae3c"; k.box("g", c, 0, -16, 0, 130, 14, 116); k.box("m", "#2a120c", 0, -2.4, 0, 122, 1.8, 108); k.box("g", c, 0, -16, 57, 130, 27, 5); k.box("g", c, 0, -16, -57, 130, 42, 5); for (const s of [-1, 1]) { k.box("g", c, s * 63, -16, 0, 5, 36, 116); k.box("t", g, s * 48, -16.4, 58, 9, 28.4, 5); k.box("t", g, s * 48, 0, -56, 9, 27, 5.4); } for (let i = 0; i < 3; i++) k.box("m", c2, 0, -11 + i * 7, 59.6, 129, 0.6, 0.4);
      k.g("g", c, BAR(), 0, 54, -84, 130, 30, 25); for (const q of [-1, 0, 1]) k.g("t", g, BAR(), q * 48, 54, -84, 9, 31, 26); for (const q of [-1, 1]) k.g("t", g, BAR(), q * 64, 54, -84, 3, 31, 26); k.box("g", c2, 0, 22, -82, 126, 4, 30);
      k.rbox("t", g, 0, -4, 60.6, 15, 13, 3); },
  },
  { // 10 — cardboard city, in an astronaut helmet
    name: "carton", b: 20, light: [2.6, "#fff0d8", 1.2, "#f0d2a4"], pave: ["brick", "#b98247", "#cc9658", "#8f6030"], road: "#9a6a3a", line: "#f6e6c8", walk: "#c99a5e", lawn: "#c08c50", rim: "#c49255",
    house(k, r, x, z, h) {
      const n = Math.max(1, Math.round(h / 4.6)); for (let i = 0; i < n; i++) { const w = 6.8 - (i % 2) * 0.5, d = 6.2 - (i % 2) * 0.5, y = i * 4.6, wh = r() < 0.4, c = wh ? "#f6efe2" : pick(r, ["#cf9a58", "#c68f4c", "#d8a565"]); k.box("m", c, 0, y, 0, w, 4.5, d, (r() - 0.5) * 0.08); k.box("m", "#efe0b4", 0, y + 0.02, d / 2 + 0.03, 0.9, 4.5, 0.14); for (const s of [-1, 1]) { k.box("m", "#1d1512", s * 1.9, y + 1.2, d / 2 + 0.05, 1.3, 1.9, 0.14); k.box("m", pick(r, ["#e4572e", "#3f8fd6", "#3fae62", "#f2b632"]), s * 1.9, y + 3.15, d / 2 + 0.35, 1.7, 0.3, 0.8); k.box("m", "#1d1512", s * (w / 2 + 0.05), y + 1.2, 0, 0.2, 1.9, 1.4); } }
      const y = n * 4.6 - 0.1, c = "#dcae70"; for (const s of [-1, 1]) { k.box("m", c, s * 4.3, y + 0.5, 0, 2.6, 0.16, 5.8, 0, 0, s * 0.6); k.box("m", c, 0, y + 0.5, s * 3.9, 6.2, 0.16, 2.4, 0, s * -0.6); } k.box("m", "#8a5e30", 0, y, 0, 5.8, 0.12, 5.2); if (r() < 0.35) k.cyl("m", "#f6efe2", 1.5, y, 0, 0.7, 2.6, 1, 14);
    },
    extra(k) { for (const [x, z, s] of [[-7, 21, 1], [7, 27, 1], [-7, 41, 1], [17.5, 12, 1.3], [-17.5, 7, 1.3], [17.5, -13, 1.5], [-17.5, -13, 1.5]]) { k.box("m", "#8a5e30", x, 0, z, 0.5, 1.4 * s, 0.3); for (const a of [0, 1.57]) k.g("m", "#4fae52", GAB(), x, 1.3 * s, z, 3 * s, 4 * s, 0.25, 0, a, 0); } },
    box(k) { k.g("d", "#f5f7fa", SHELL(), 0, 16, 0, 66, 66, 66, 0.72); const a = 0.72, e = 1.02, R = 66; k.tor("g", "#f07a1e", 0, 16 + Math.cos(a) * Math.cos(e) * R, Math.sin(a) * Math.cos(e) * R, R * Math.sin(e) + 0.5, 3, a + Math.PI / 2); for (const s of [-1, 1]) { k.g("g", "#dfe6ee", CYL8(), s * 62, 16, 0, 11, 11, 11, 0, 0, s * -1.57); k.g("g", "#f07a1e", CYL8(), s * 70, 16, 0, 7, 6, 7, 0, 0, s * -1.57); } k.cyl("g", "#dfe6ee", 0, -19.8, 0, 52, 8, 0.96, 40); },
    shade: false,
  },
];
// a few extra primitives
import * as THREE from "three"; import { GEO } from "./kit.js";
const M = {}; const mm = (k, f) => (M[k] ||= f());
const CONE = () => GEO.cyl(0, 16), CYL8 = () => GEO.cyl(1, 16), GAB = () => GEO.gable(), BOXC = () => GEO.box();
const DISC = () => mm("disc", () => new THREE.CylinderGeometry(1, 1, 1, 18).rotateX(Math.PI / 2));
const CAP = () => mm("cap", () => new THREE.SphereGeometry(1, 14, 18).scale(1, 0.5, 1).translate(0, 0.5, 0));
const BAR = () => mm("bar", () => new THREE.CylinderGeometry(1, 1, 1, 32).rotateZ(Math.PI / 2));
const SHELL = () => mm("shell", () => new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 1.02, Math.PI - 1.02));
Kit.prototype.lathe = function (k, c, pts) { return this.g(k, c, new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 56), 0, 0, 0, 1, 1, 1); };
