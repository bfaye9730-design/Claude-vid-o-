// epkit.js — small helpers + outfits shared by the four episodes
import { THREE, V, clamp, lerp, JF, F, headC, At, X } from "./lib.js";
export const k = At, c0 = (t) => t - 0.08, pop = (lt, t0, d = 0.25) => clamp((lt - t0) / d, 0, 1);
export const FF = (ch, o) => F(ch, { k: 1.75, ...o, ly: o.ly < 0 ? 0.38 : o.ly });
export const tee = (txt, col = "#fff") => (g, w) => { g.fillStyle = col; g.font = `900 70px ${JF}`; g.textAlign = "center"; g.fillText(txt, w / 2, 150); };
export const stripes = (c) => (g, w, h) => { g.fillStyle = c; for (let y = 60; y < h - 10; y += 48) g.fillRect(0, y, w, 20); };
export const dots = (c) => (g, w, h) => { g.fillStyle = c; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(24 + (i % 5) * 52 + (Math.floor(i / 5) % 2) * 22, 70 + Math.floor(i / 5) * 42, 8, 0, 7); g.fill(); } };
export const tie = (c) => (g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 50, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 50, 0); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(w / 2 - 14, 24); g.lineTo(w / 2 + 14, 24); g.lineTo(w / 2 + 22, 150); g.lineTo(w / 2, 180); g.lineTo(w / 2 - 22, 150); g.fill(); };
export const apron = (c) => (g, w, h) => { g.fillStyle = c; g.fillRect(44, 70, w - 88, h); g.fillRect(56, 0, 18, 80); g.fillRect(w - 74, 0, 18, 80); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(84, 150, w - 168, 60); };
export const kimono = (c, obi) => (g, w, h) => { g.strokeStyle = c; g.lineWidth = 26; g.beginPath(); g.moveTo(66, 0); g.lineTo(w / 2 + 30, 150); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 8; g.stroke(); g.strokeStyle = c; g.lineWidth = 26; g.beginPath(); g.moveTo(w - 66, 0); g.lineTo(w / 2 - 10, 120); g.stroke(); g.fillStyle = obi; g.fillRect(0, 165, w, 62); };
export const gakuran = (g, w, h) => { g.fillStyle = "#1c2030"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9c46a"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w / 2, 40 + i * 44, 8, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.fillRect(w / 2 - 34, 0, 68, 12); };
// look at a world point: cam([dx,dy,dz], end offset, look offset)
export const at = (pf, a0, b0 = a0, lo = [0, 0, 0], l1 = lo, K = 1.38, lift = 0.085) => (u) => { const p = pf(), a = a0.map((v) => v * K), b = b0.map((v) => v * K); return { pos: p.clone().add(V(...a)).lerp(p.clone().add(V(...b)), u), look: p.clone().add(V(...lo)).lerp(p.clone().add(V(...l1)), u).add(V(0, lift * lerp(Math.hypot(...a), Math.hypot(...b), u), 0)) }; };
export const W = (set, x, y, z) => V(X[set] + x, y, z);
// position of a hand (or any point of arm i) in set coordinates
export const handAt = (ch, i, set, y = -2.0, z = 0) => { ch.root.updateMatrixWorld(true); return ch.arms[i].localToWorld(V(0, y, z)).sub(V(X[set], 0, 0)); };
export const coat = (g, w, h) => { g.fillStyle = "#8ec5e8"; g.fillRect(w / 2 - 26, 0, 52, h); g.strokeStyle = "#c9d2da"; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 26, h); g.lineTo(w / 2 + s * 26, 90); g.lineTo(w / 2 + s * 70, 0); g.stroke(); } g.strokeStyle = "#39424e"; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, 20, 70, 0.2, Math.PI - 0.2); g.stroke(); };
