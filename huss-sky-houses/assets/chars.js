// Cast of the episode: HUSS + the people of the sky town.
import * as THREE from "three";
import { makeChar, std, sph, cyl, rbox, ctex, box } from "./sb.js";

function star(g, x, y, r) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

// HUSS: navy knit beanie with embroidered gold H, blue hoodie "HUSS" in gold serif, white drawstrings, jeans, white sneakers
export function hero() {
  const beanieTex = ctex(512, 256, (g, w, h) => {
    g.fillStyle = "#1b2a4e"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,0.07)"; g.lineWidth = 3; for (let x = 0; x < w; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = "#e8b828"; g.font = "900 120px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("H", w * 0.5, h * 0.58); g.fillText("H", 0, h * 0.58); g.fillText("H", w, h * 0.58);
  });
  const ch = makeChar({
    skin: "#f2c8a0", shirtColor: "#4f86d6", pants: "#3a5f9a", shoes: "#f4f4f4", hair: "none",
    shirt: (g, w, h) => {
      g.fillStyle = "#e8b828"; g.font = "900 64px Georgia, serif"; g.textAlign = "center"; g.fillText("HUSS", w / 2, 120);
      star(g, 40, 70, 12); star(g, w - 40, 70, 12);
      g.fillStyle = "#fff"; g.fillRect(w / 2 - 34, 0, 7, 60); g.fillRect(w / 2 + 27, 0, 7, 60);
      g.fillStyle = "#e8b828"; g.fillRect(w / 2 - 35, 58, 9, 12); g.fillRect(w / 2 + 26, 58, 9, 12);
      g.fillStyle = "rgba(0,0,0,0.13)"; g.fillRect(50, 160, w - 100, 70); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(50, 160, w - 100, 4);
    },
    hat: (head, HH) => {
      const m = new THREE.MeshStandardMaterial({ map: beanieTex, roughness: 0.9 });
      const b = sph(1, m, 40); b.scale.set(0.72, 0.6, 0.74); b.position.set(0, HH - 0.12, -0.02); head.add(b);
      const cuff = cyl(0.74, 0.74, 0.32, new THREE.MeshStandardMaterial({ map: beanieTex, roughness: 0.9 }), 40); cuff.position.set(0, HH - 0.12, -0.02); cuff.scale.z = 1.02; head.add(cuff);
    },
  });
  // hood behind the neck
  const hood = rbox(1.6, 0.6, 0.5, std("#447bcc"), 0.22); hood.position.set(0, 2.05, -0.45); ch.hips.add(hood);
  return ch;
}
export function friend() { // rich best friend: white polo, gold chain, sunglasses on head, slick hair
  const ch = makeChar({ skin: "#c98d5e", shirtColor: "#f4f4f4", pants: "#d9c7a0", shoes: "#c79b2c", hair: "short", hairColor: "#1a1a1a",
    shirt: (g, w) => { g.strokeStyle = "#e8b828"; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, 10, 70, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = "#e8b828"; g.beginPath(); g.arc(w / 2, 86, 16, 0, 7); g.fill(); g.font = "900 26px Georgia"; g.textAlign = "center"; g.fillStyle = "#111"; g.fillText("$", w / 2, 95); } });
  return ch;
}
export function guard() {
  return makeChar({ skin: "#8d5a3b", shirtColor: "#1c1c22", pants: "#16161a", shoes: "#0a0a0a", hair: "none", glasses: true,
    shirt: (g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 90); g.lineTo(w / 2 + 34, 0); g.fill(); g.fillStyle = "#111"; g.fillRect(w / 2 - 8, 20, 16, 80); g.fillStyle = "#e8b828"; g.font = "800 22px sans-serif"; g.textAlign = "center"; g.fillText("SECURITY", w / 2, 170); } });
}
export function billionaire() { // gold top hat, white suit, gold chain
  return makeChar({ skin: "#f0c49b", shirtColor: "#f7f3ea", pants: "#f7f3ea", shoes: "#d4a62a", hair: "none",
    shirt: (g, w) => { g.fillStyle = "#c8a24a"; g.beginPath(); g.moveTo(w / 2 - 34, 0); g.lineTo(w / 2, 100); g.lineTo(w / 2 + 34, 0); g.fill(); g.strokeStyle = "#e8b828"; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, 0, 80, 0.25, Math.PI - 0.25); g.stroke(); g.fillStyle = "#e8b828"; g.font = "900 54px Georgia"; g.textAlign = "center"; g.fillText("$", w / 2, 150); },
    hat: (head, HH) => {
      const gold = std("#e2b22b", { metalness: 0.7, roughness: 0.25 });
      const brim = cyl(1.0, 1.0, 0.1, gold, 32); brim.position.y = HH + 0.02; head.add(brim);
      const top = cyl(0.62, 0.62, 1.1, gold, 32); top.position.y = HH + 0.6; head.add(top);
      const band = cyl(0.64, 0.64, 0.2, std("#1a1a1a"), 32); band.position.y = HH + 0.18; head.add(band);
    } });
}
const PEOPLE = [
  { skin: "#f2c8a0", shirtColor: "#8a6f52", pants: "#4b4b4b", hair: "short", hairColor: "#5a3a20" },
  { skin: "#c98d5e", shirtColor: "#7a8a5a", pants: "#3a3a3a", hair: "long", hairColor: "#2b1a10" },
  { skin: "#8d5a3b", shirtColor: "#9a5a4a", pants: "#3f4a5a", hair: "bun", hairColor: "#111" },
  { skin: "#f0c49b", shirtColor: "#6f7d8c", pants: "#5a4a3a", hair: "spiky", hairColor: "#c8a050" },
];
const RICH = [
  { skin: "#f0c49b", shirtColor: "#e63f6e", pants: "#f2f2f2", shoes: "#ffffff", hair: "long", hairColor: "#f2d27a" },
  { skin: "#c98d5e", shirtColor: "#2ec4b6", pants: "#1c2d4a", shoes: "#ffffff", hair: "short", hairColor: "#111" },
  { skin: "#8d5a3b", shirtColor: "#ffd23f", pants: "#2b2b2b", shoes: "#ffffff", hair: "bun", hairColor: "#111" },
];
export const poor = (i) => makeChar(PEOPLE[i % PEOPLE.length]);
export const rich = (i) => makeChar(RICH[i % RICH.length]);

// basketball
const ballTex = ctex(512, 256, (g, w, h) => {
  g.fillStyle = "#e0731f"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + ((i * 37) % 10) / 100})`; g.fillRect((i * 97) % w, (i * 53) % h, 2, 2); }
  g.strokeStyle = "#1a1008"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  for (const x of [w / 4, (3 * w) / 4]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (const x of [0, w / 2, w]) { g.beginPath(); g.ellipse(x, h / 2, 60, h / 2, 0, 0, Math.PI * 2); g.stroke(); }
});
export function ball() { const b = sph(0.62, new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.55 }), 32); return b; }
// small crowd person (cheap, for instancing reference)
export function crowdGeo() { return { body: new THREE.BoxGeometry(1.6, 3.4, 0.9), head: new THREE.CylinderGeometry(0.55, 0.55, 1.0, 12) }; }
