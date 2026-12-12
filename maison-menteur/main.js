import * as THREE from 'three';
import * as E from './engine.js';
import { WORDS } from './words.js';
const { M, clamp, lerp, eio, eout, eback, ebounce, rng, houses, hp, put, idle, walk, climb, wave, armsUp, point, headPos } = E;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

// ================= WORLD =================
const HL = [
  ['leo', { x: 0, z: -16, wall: '#bfe58a', roof: '#6b45c9', shutter: '#3b6fd1' }],
  ['hook', { x: -28, z: -16, wall: '#efc98f', roof: '#2fae55', shutter: '#e0574a' }],
  ['n2', { x: 28, z: -16, wall: '#9fd8f0', roof: '#f0a020', shutter: '#ffffff' }],
  ['n3', { x: 52, z: -16, wall: '#f6e2a0', roof: '#d8443a', lift: 2 }],
  ['n4', { x: -52, z: -16, wall: '#f3b7c9', roof: '#3f7be0' }],
  ['n5', { x: -78, z: -16, wall: '#d6c3f5', roof: '#2fae55', lift: 3 }],
  ['n6', { x: 78, z: -16, wall: '#ffd0a0', roof: '#6b45c9' }],
  ['vase', { x: -17, z: 16, ry: PI, wall: '#f6b3c0', roof: '#d8443a', shutter: '#ffffff', lift: 3 }],
  ['seller', { x: 17, z: 16, ry: PI, wall: '#f2d36b', roof: '#2f6fd6', lift: 10 }],
  ['post', { x: 39, z: 16, ry: PI, wall: '#c9e6a6', roof: '#e86a2a', lift: 40 }],
  ['step', { x: -39, z: 16, ry: PI, wall: '#ffd9a8', roof: '#2fae55', lift: 1.5 }],
  ['s5', { x: -65, z: 16, ry: PI, wall: '#a8e0d0', roof: '#d8443a' }],
  ['s6', { x: 65, z: 16, ry: PI, wall: '#f5f0b0', roof: '#3f7be0', lift: 5 }],
  ['mayor', { x: 70, z: -75, wall: '#e9c24a', roof: '#d9a520', shutter: '#ffffff', trim: '#fff3c4', door: '#2a3f8f', lift: 74, w: 12, d: 9, h: 7 }],
];
for (const [n, o] of HL) E.makeHouse(n, o);
// far houses for depth
{ const r = rng(9); const pal = ['#f3b7c9', '#9fd8f0', '#f6e2a0', '#c9e6a6', '#d6c3f5', '#ffd9a8']; const roofs = ['#d8443a', '#3f7be0', '#2fae55', '#6b45c9', '#f0a020'];
  for (let i = 0; i < 10; i++) E.makeHouse('far' + i, { x: -130 + i * 30, z: -60 - r() * 30, wall: pal[i % 6], roof: roofs[i % 5], lift: r() < .5 ? Math.floor(r() * 12) : 0 }); }
// mayor decor: columns + dome + ladder
{ const Hm = houses.mayor; const g = Hm.extras;
  for (const x of [-4.5, -1.6, 1.6, 4.5]) E.box(g, 0.8, 7, 0.8, '#ffffff', x, 0.6 + 3.5, Hm.d / 2 + 0.7, { r: 0.3 });
  E.box(g, 11, 0.6, 2.2, '#fff3c4', 0, 7.9, Hm.d / 2 + 0.7, { r: 0.1 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.8, 24, 12, 0, PI * 2, 0, PI / 2), E.mat('#e2b23a', { phong: true, shine: 80 })); dome.position.set(0, 0.6 + Hm.h + Hm.rh + 0.2, 0); g.add(dome);
  E.box(g, 0.15, 3, 0.15, '#333', 0, 0.6 + Hm.h + Hm.rh + 4, 0);
  E.box(g, 1.6, 1.0, 0.08, '#e0262e', 0.85, 0.6 + Hm.h + Hm.rh + 5, 0, { r: 0 });
  Hm.ladder = new THREE.Group(); g.add(Hm.ladder); Hm.ladder.position.set(6.5, 0, Hm.d / 2 + 4.4);
  E.ladder(Hm.ladder, 74 * M + 12).position.y = -74 * M - 10;
}
// seller decor
{ const Hs = houses.seller; const g = Hs.extras;
  const c = E.car(g, '#2fa84f'); c.position.set(-1, 0.55, Hs.d / 2 + 6.5); c.rotation.y = 0.15;
  const sign = E.textBoard(g, 'OCCASIONS', 9, 2.2, '#ffd23a', '#d8302a'); sign.position.set(0, 0.6 + Hs.h + Hs.rh + 1.8, 0.5);
  for (const s of [-1, 1]) E.box(g, 0.2, 2.6, 0.2, '#555', s * 3, 0.6 + Hs.h + Hs.rh, 0.5);
}
// postman ladder
{ const Hp = houses.post; const L = E.ladder(Hp.extras, 40 * M + 3, 1.8); L.position.set(3.5, -40 * M, Hp.d / 2 + 5.2); }
// step ladder
{ const Hs = houses.step; const L = E.stepLadder(Hs.extras, 1.5 * M + 0.8); L.position.set(0, -1.5 * M, Hs.d / 2 + 6.0); L.rotation.y = 0; }
// stepladder pole for hook man? (none)
// leo extras: rope (dynamic), meter
const ropeMat = new THREE.LineBasicMaterial({ color: 0xd8b070 });
const ropeGeo = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 1, 0)]);
const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 6), E.mat('#cfa060')); rope.visible = false; E.scene.add(rope);
function setRope(a, b) { rope.visible = true; const mid = a.clone().add(b).multiplyScalar(0.5); rope.position.copy(mid); const dir = b.clone().sub(a); rope.scale.set(1, dir.length(), 1); rope.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); }
// bus stop
const bus = new THREE.Group(); bus.position.set(-50, 0.3, 7.0); bus.rotation.y = Math.PI; E.scene.add(bus);
E.box(bus, 6, 0.25, 2.2, '#3a7bd5', 0, 4.4, 0); for (const s of [-1, 1]) E.box(bus, 0.2, 4.2, 0.2, '#777', s * 2.8, 2.1, -0.9);
E.box(bus, 5.6, 3.2, 0.12, '#bfe3ff', 0, 2.2, -1.0, { transparent: true, opacity: 0.5, cast: false });
E.box(bus, 4.6, 0.3, 0.9, '#8a5a2b', 0, 1.3, -0.4);
{ const s = E.textBoard(bus, 'BUS', 1.6, 1.0, '#ffffff', '#2a5bb8'); s.position.set(2.9, 5.4, 0.3); }

// ================= CAST =================
const C = E.makeChar;
const leo = C({ skin: '#f0c08c', shirt: '#2e9e5a', hoodie: 1, pants: '#24398a', hair: 'short', hairColor: '#e07a2a', seed: 1, scale: 0.85 });
const sis = C({ skin: '#f2c79a', shirt: '#f5c518', pants: '#f5c518', shoes: '#ff5fa2', hair: 'pigtails', hairColor: '#e0a030', bow: '#ff5fa2', scale: 0.7, seed: 2, sleeves: 'short' });
const dad = C({ skin: '#e3b07f', shirt: '#f4f4f4', tie: '#c8202a', buttons: 1, pants: '#283a6a', hairColor: '#4a2a14', briefcase: 1, seed: 3 });
const mom = C({ skin: '#f3c9a0', shirt: '#7b4fd6', pants: '#2b3e7a', hair: 'long', hairColor: '#e8953c', seed: 4 });
const hookMan = C({ skin: '#7a4a2a', shirt: '#e8b830', pants: '#333344', hat: 'cap', capColor: '#d8302a', seed: 5 });
const seller = C({ skin: '#c98e5a', shirt: '#d83a3a', pants: '#2a2a2a', hairColor: '#1a1a1a', glasses: 1, seed: 6 });
const postman = C({ skin: '#8a5a36', shirt: '#2a5bb8', pants: '#1f2f60', hat: 'cap', capColor: '#1f3f88', bag: 1, seed: 7 });
const stepMan = C({ skin: '#f0c08c', shirt: '#f08a24', pants: '#24398a', hairColor: '#6b3d1e', seed: 8 });
const vaseLady = C({ skin: '#f3c9a0', shirt: '#a77be0', pants: '#3a3a6a', hair: 'long', hairColor: '#f2cf5a', seed: 9 });
const mayor = C({ skin: '#f0c8a0', shirt: '#1e2a55', suit: 1, tie: '#d0202a', pants: '#1e2a55', hat: 'top', hairColor: '#cfcfcf', stache: '#cfcfcf', seed: 10 });
const baker = C({ skin: '#f0c08c', shirt: '#ffffff', apron: 1, pants: '#e2e2e2', hat: 'chef', stache: '#5a3418', seed: 11 });
const twinA = C({ skin: '#f0c08c', shirt: '#3fb5e8', stripe: '#ffffff', pants: '#2a2a6a', hair: 'spiky', hairColor: '#6b3d1e', scale: 0.68, seed: 12 });
const twinB = C({ skin: '#f0c08c', shirt: '#3fb5e8', stripe: '#ffffff', pants: '#2a2a6a', hair: 'spiky', hairColor: '#6b3d1e', scale: 0.68, seed: 13 });
const catLady = C({ skin: '#f3c9a0', shirt: '#f27aa8', pants: '#6a4a8a', hair: 'bun', hairColor: '#c4c4c4', glasses: 1, seed: 14 });
const cat = E.makeCat();
const crowd = [];
{ const r = rng(21); const skins = ['#f0c08c', '#e3b07f', '#c98e5a', '#8a5a36', '#f3c9a0', '#6b3f22'];
  const shirts = ['#e0574a', '#3f7be0', '#2fae55', '#f0a020', '#a77be0', '#f27aa8', '#3fb5e8', '#ffd23a', '#ffffff', '#555566'];
  const hairs = ['short', 'long', 'spiky', 'bun', 'short', 'pigtails']; const hcs = ['#1a1a1a', '#6b3d1e', '#e0a030', '#e07a2a', '#4a2a14', '#c4c4c4'];
  for (let i = 0; i < 22; i++) crowd.push(C({ skin: skins[Math.floor(r() * 6)], shirt: shirts[Math.floor(r() * 10)], pants: ['#24398a', '#333344', '#6a4a2a', '#2a5a3a'][Math.floor(r() * 4)], hair: hairs[Math.floor(r() * 6)], hairColor: hcs[Math.floor(r() * 6)], bow: '#ff5fa2', scale: 0.72 + r() * 0.25, seed: 30 + i, sleeves: r() < .4 ? 'short' : 'long' })); }

// ================= HELPERS =================
const cam = E.camera;
let shakeAmt = 0;
function camSet(p, l, fov = 42) { cam.position.copy(p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(l); }
function C2(p0, p1, l0, l1, k, fov = 42) { const e = eio(k); camSet(p0.clone().lerp(p1, e), l0.clone().lerp(l1, e), fov); }
// house-local camera
function HC(Hs, p0, p1, l0, l1, k, fov) { C2(hp(Hs, ...p0), hp(Hs, ...p1), hp(Hs, ...l0), hp(Hs, ...l1), k, fov); }
// face cam: in front of char at distance d, yaw offset
function FC(ch, k, o = {}) {
  ch.root.updateMatrixWorld(true);
  const h = headPos(ch); const ry = ch.root.rotation.y + (o.yaw ?? 0.25) + ((o.yaw1 ?? o.yaw ?? 0.25) - (o.yaw ?? 0.25)) * eio(k);
  const d = lerp(o.d ?? 6.5, o.d1 ?? o.d ?? 5.8, eio(k)) * 1.6 * ch.root.scale.x;
  const look = h.clone().add(V(0, (o.ly ?? -0.55) * 1.6 * ch.root.scale.x, 0));
  const cp = V(h.x + Math.sin(ry) * d, h.y + (o.dy ?? 0.4), h.z + Math.cos(ry) * d);
  camSet(cp, look, o.fov ?? 38);
  const seg = h.clone().sub(cp); const L = seg.length(); seg.normalize();
  for (const c of E.chars) { if (c === ch || !c.root.visible) continue; const q = headPos(c).sub(cp); const along = q.dot(seg); if (along < 0 || along > L - 0.5) continue; const perp = q.clone().sub(seg.clone().multiplyScalar(along)).length(); if (perp < 3.0) c.root.visible = false; }
}
function onH(ch, Hs, lx, lz, ry = 0, ly = 0) { put(ch, hp(Hs, lx, Hs.porchY + ly, lz), Hs.root.rotation.y + ry); }
function lift(name, v) { houses[name].setLift(v); }
const steps = (k, arr) => { let v = arr[0][1]; for (const [t, val, dur = 0.5, f = eback] of arr) { if (k >= t) { const p = clamp((k - t) / dur); v = lerp(v, val, f(p)); } } return v; };

// ================= UI =================
const out = document.getElementById('out'); const g = out.getContext('2d');
let UI = [];
const ui = (type, o) => UI.push({ type, ...o });
function project(p) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * E.W, (1 - v.y) / 2 * E.H, v.z]; }
function bubbleAt(ch, text, lt, o = {}) { ch.root.updateMatrixWorld(true); const h = headPos(ch).add(V(0, 1.25 * ch.root.scale.x, 0)); ui('bubble', { text, w: h, lt, ...o }); }
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function drawBubble(b) {
  let x, y;
  if (b.w) { [x, y] = project(b.w); } else { x = b.x; y = b.y; }
  x = clamp(x, 140, E.W - 140); y = clamp(y, 330, 1600);
  const s = eback(clamp(b.lt / 0.25)) * (b.scale ?? 1);
  g.save(); g.translate(x, y); g.scale(s, s);
  const fs = (b.fs ?? 46) * 1.12; g.font = `600 ${fs}px Fredoka`;
  const lines = String(b.text).split('\n'); const tw = Math.max(...lines.map(l => g.measureText(l).width));
  const bw = Math.min(tw + 64, 980), bh = lines.length * fs * 1.15 + 34;
  g.shadowColor = 'rgba(0,0,0,0.25)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
  g.fillStyle = b.bg ?? '#ffffff'; rr(-bw / 2, -bh - 26, bw, bh, 26); g.fill();
  g.beginPath(); g.moveTo(-18, -28); g.lineTo(0, -2); g.lineTo(18, -28); g.fill();
  g.shadowColor = 'transparent'; g.fillStyle = b.fg ?? '#1b1b1f'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, 0, -bh - 26 + 17 + fs * 0.6 + i * fs * 1.15));
  g.restore();
}
function outlined(text, x, y, fs, fill, o = {}) {
  g.font = `700 ${fs}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = o.stroke ?? '#2a1a0a'; g.lineWidth = fs * 0.2;
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 0; g.shadowOffsetY = fs * 0.08;
  g.strokeText(text, x, y); g.shadowColor = 'transparent'; g.fillStyle = fill; g.fillText(text, x, y);
}
function drawMeter(v, lt) {
  const x = 70, y0 = 520, h = 520; g.save(); g.globalAlpha = clamp(lt / 0.2);
  g.fillStyle = 'rgba(0,0,0,0.35)'; rr(x - 9, y0, 18, h, 9); g.fill();
  const k = clamp(v / 45); g.fillStyle = '#ffd23a'; rr(x - 7, y0 + h * (1 - k), 14, h * k, 7); g.fill();
  const yy = y0 + h * (1 - k);
  g.fillStyle = '#1b1b1f'; rr(x - 46, yy - 44, 92, 88, 16); g.fill();
  g.fillStyle = '#ffd23a'; g.font = '700 20px Fredoka'; g.textAlign = 'center'; g.fillText('MÈTRES', x, yy - 20);
  g.fillStyle = '#fff'; g.font = '700 40px Fredoka'; g.fillText(String(Math.round(v)), x, yy + 18);
  g.restore();
}
function drawStamp(text, lt) {
  const s = lerp(2.2, 1, eout(clamp(lt / 0.25))); g.save(); g.translate(540, 760); g.rotate(-0.16); g.scale(s, s); g.globalAlpha = clamp(lt / 0.15);
  g.font = '700 74px Fredoka'; const w = g.measureText(text).width + 60;
  g.fillStyle = '#ffffff'; rr(-w / 2, -60, w, 120, 18); g.fill(); g.strokeStyle = '#e0262e'; g.lineWidth = 10; rr(-w / 2 + 10, -50, w - 20, 100, 12); g.stroke();
  g.fillStyle = '#e0262e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4); g.restore();
}
function drawCTA(lt, tComment, tSub) {
  // comment card
  if (lt >= tComment) {
    const k = eback(clamp((lt - tComment) / 0.35));
    g.save(); g.translate(540, 300); g.scale(k, k);
    g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
    g.fillStyle = '#fff'; rr(-420, -80, 840, 160, 40); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#2e9e5a'; g.beginPath(); g.arc(-330, 0, 50, 0, 7); g.fill();
    g.fillStyle = '#f0c08c'; rr(-358, -30, 56, 54, 14); g.fill(); g.fillStyle = '#e07a2a'; rr(-360, -40, 60, 20, 8); g.fill();
    g.fillStyle = '#1b1b1f'; g.font = '700 44px Fredoka'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Moi, j\'aurais menti !', -260, -14);
    g.fillStyle = '#888'; g.font = '500 30px Fredoka'; g.fillText('Répondre  ·  à l\'instant', -260, 34);
    // heart
    const hb = 1 + 0.15 * Math.sin(lt * 12) * clamp((lt - tComment - 0.4) * 3);
    g.save(); g.translate(350, 0); g.scale(hb, hb); g.fillStyle = '#ff3b5c'; g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-46, -12, -22, -46, 0, -22); g.bezierCurveTo(22, -46, 46, -12, 0, 20); g.fill(); g.restore();
    g.restore();
  }
  if (lt >= tSub) {
    const k = eback(clamp((lt - tSub) / 0.35)); const clicked = lt > tSub + 0.9;
    g.save(); g.translate(540, 1500); g.scale(k, k);
    const press = clicked ? 1 : 1 - 0.08 * Math.sin(clamp((lt - tSub - 0.6) / 0.3) * PI);
    g.scale(press, press);
    g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 24; g.shadowOffsetY = 10;
    g.fillStyle = clicked ? '#3a3a44' : '#e0262e'; rr(-330, -80, 660, 160, 80); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#fff'; g.font = '700 62px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(clicked ? 'ABONNÉ ✓' : "S'ABONNER", -40, 4);
    // bell
    g.save(); g.translate(230, 0); g.rotate(clicked ? 0.35 * Math.sin((lt - tSub) * 18) * Math.exp(-(lt - tSub - 0.9) * 1.5) : 0);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-26, 22); g.quadraticCurveTo(-26, -34, 0, -34); g.quadraticCurveTo(26, -34, 26, 22); g.closePath(); g.fill(); rr(-34, 18, 68, 10, 5); g.fill(); g.beginPath(); g.arc(0, 34, 9, 0, 7); g.fill();
    g.restore();
    // hand cursor
    if (!clicked || lt < tSub + 1.4) {
      const hk = eio(clamp((lt - tSub - 0.2) / 0.45)); const hx = lerp(260, 20, hk), hy = lerp(260, 40, hk);
      g.save(); g.translate(hx, hy); g.rotate(-0.4); g.fillStyle = '#fff'; g.strokeStyle = '#1b1b1f'; g.lineWidth = 8;
      rr(-22, -70, 44, 90, 22); g.fill(); g.stroke(); rr(-50, 0, 100, 90, 30); g.fill(); g.stroke(); g.restore();
    }
    g.restore();
  }
}

// subtitles
const PINK = /^(léo|mensonge|mensonges|menteur|menteurs|maire|vérité|super|boing|boum|papa|maman|dessert|trente|vingt|sept|cinq|trois|40|abonne-toi|commentaire|voler|nuages|chat|jumeaux|boulanger|toi)$/i;
const SUBS = [];
{ let i = 0; while (i < WORDS.length) { const w = WORDS[i]; let txt = w.w.replace(/[.,]+$/, ''); let s = w.s; let n = 1;
    const nx = WORDS[i + 1]; const bare = txt.replace(/[^\p{L}\d]/gu, '');
    if (nx && bare.length <= 3 && !/[.,!?]$/.test(w.w) && nx.s - w.e < 0.25) { txt += ' ' + nx.w.replace(/[.,]+$/, ''); n = 2; }
    SUBS.push({ s: s - 0.04, text: txt, pink: PINK.test(txt.split(' ').pop().replace(/[!?… ]/g, '')) || PINK.test(txt.split(' ')[0]) }); i += n; } }
for (let i = 0; i < SUBS.length; i++) SUBS[i].e = i + 1 < SUBS.length ? SUBS[i + 1].s : SUBS[i].s + 0.9;
function drawSub(t) {
  const s = SUBS.find(x => t >= x.s && t < x.e); if (!s) return;
  const k = eback(clamp((t - s.s) / 0.14)); g.save(); g.translate(540, 1150); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
  outlined(s.text, 0, 0, s.text.length > 12 ? 92 : 104, s.pink ? '#ff6bb5' : '#ffd23a'); g.restore();
}

// ================= SHOTS =================
const Wd = i => WORDS[i].s;
const SH = [];
const S = (i, fn, o = {}) => SH.push({ t: i === 0 ? 0 : Wd(i) - 0.08 + (o.off ?? 0), fn });
const night = () => E.setMode('night');

// ---- P1
S(0, ({ lt, k, t }) => { // hook
  const Hh = houses.hook; const L = steps(t, [[0, 0], [1.9, 1, 0.6]]); Hh.setLift(L);
  onH(hookMan, Hh, 0.5, 6, 0); idle(hookMan, t); hookMan.face(t < 1.9 ? { mouth: 'smirk', eyes: 'open' } : { eyes: 'wide', mouth: 'o', brows: 'up' });
  if (t > 0.15 && t < 1.9) bubbleAt(hookMan, "J'ai jamais triché !", lt);
  HC(Hh, [-1, 6.5, 32], [0, 6, 28], [0, 4.5, 2], [0, 5, 2], k, 42); ui('meter', { v: L, lt });
});
S(11, ({ k }) => { E.setMode('day'); C2(V(-40, 45, 60), V(-10, 40, 55), V(0, 6, -10), V(20, 8, -15), k, 48); });
S(18, ({ t, lt, k }) => { const Hs = houses.n2; [crowd[0], crowd[1], crowd[2]].forEach((c, i) => { onH(c, Hs, -3.5 + i * 3.5, 6.2, 0); idle(c, t); c.face({ mouth: 'grin', eyes: i === 1 ? 'happy' : 'open' }); if (i !== 1) wave(c, t + i, 1); });
  HC(Hs, [1.5, 5.5, 30], [1, 5, 26], [0, 4, 4], [0, 4, 4], k, 40); });
S(26, ({ t, lt, k }) => { const Hs = houses.step; const ky = clamp(lt / 1.6);
  const base = hp(Hs, 0, -1.5 * M + 0.3, Hs.d / 2 + 6.2); put(stepMan, base.clone().add(V(0, ky * 1.5 * M + 0.2, 0).applyAxisAngle(V(0, 1, 0), 0)), Hs.root.rotation.y + PI); climb(stepMan, t, 5);
  stepMan.root.position.y = base.y + eio(ky) * (1.5 * M + 0.2); stepMan.face({ mouth: 'grin', brows: 'up' });
  HC(Hs, [-4, 10, 29], [-3, 9.5, 27], [0, 2, 8], [0, 2.5, 7], k, 42); ui('meter', { v: 1.5, lt }); });
S(36, ({ t, lt, k }) => { const Hs = houses.seller; onH(seller, Hs, 3, 5.8, 0.3); idle(seller, t); wave(seller, t, 1); seller.face({ mouth: 'grin' });
  HC(Hs, [-3, 1, 40], [-2, 5, 34], [0, 2, 2], [0, 4.5, 2], k, 44); ui('meter', { v: 10, lt }); });
S(45, ({ k, lt }) => { C2(V(30, 5, -1), V(29, 5, -2), V(17, 11, 16), V(17, 15, 16), k, 50); ui('meter', { v: 10, lt }); });
S(47, ({ t, lt, k }) => { const Hs = houses.post; const y = lerp(28, 42, k);
  const p = hp(Hs, 3.5, -40 * M + y, Hs.d / 2 + 5.9); put(postman, p, Hs.root.rotation.y + PI); climb(postman, t, 7); postman.face({ mouth: 'flat', sweat: 1 });
  const h = headPos(postman); C2(h.clone().add(V(9, -2, -16)), h.clone().add(V(8, 0, -15)), h.clone().add(V(0, -1.5, 0)), h.clone().add(V(0, -1, 0)), 0, 40);
  ui('meter', { v: lerp(0, 40, eout(clamp((t - Wd(55)) / 0.5))), lt }); });
S(57, ({ k }) => { const Hm = houses.mayor; const b = hp(Hm, 6.5, 0, Hm.d / 2 + 4.4);
  C2(V(b.x - 4, 20, b.z + 26), V(b.x - 4, 75, b.z + 30), V(b.x, 30, b.z), V(b.x, 112, b.z), k, 50); });
S(60, ({ t, lt, k }) => { const Hm = houses.mayor; onH(mayor, Hm, 0, 7.2, 0); idle(mayor, t); mayor.face({ mouth: 'smirk', eyes: 'squint' });
  HC(Hm, [-30, 9, 42], [-20, 8, 36], [0, 5, 0], [0, 5, 2], k, 42); });
S(66, ({ t, lt, k }) => { const Hs = houses.vase; const L = steps(t, [[0, 3], [Wd(75), 0, 0.7, ebounce]]); Hs.setLift(L);
  onH(vaseLady, Hs, 0, 6, 0); idle(vaseLady, t); vaseLady.face(t < Wd(70) ? { mouth: 'flat' } : t < Wd(75) ? { mouth: 'wobble', brows: 'sad', blush: 1 } : { eyes: 'happy', mouth: 'smile' });
  if (t > Wd(70) - 0.1) bubbleAt(vaseLady, "J'ai cassé ton vase…", t - Wd(70));
  HC(Hs, [-2, 9, 26], [-1, 8, 23], [0, 4.5, 2], [0, 4, 2], k, 42); ui('meter', { v: L, lt }); });
S(78, ({ t, lt, k }) => { const Hs = houses.leo; Hs.setLift(0); onH(leo, Hs, 0, 6, 0); idle(leo, t); wave(leo, t, 1); leo.face({ eyes: 'happy', mouth: 'grin' }); FC(leo, k, { d: 7, d1: 6, yaw: 0.35 }); });
S(81, ({ t, k }) => { const Hs = houses.leo; Hs.setLift(0); const fam = [dad, mom, leo, sis]; fam.forEach((c, i) => { onH(c, Hs, -4.5 + i * 3, 6, 0); idle(c, t); c.face({ mouth: 'grin', eyes: i % 2 ? 'happy' : 'open' }); }); wave(sis, t, 0);
  HC(Hs, [-2, 5.5, 36], [0, 5, 31], [0, 4.5, 2], [0, 4.5, 2], k, 42); });
S(88, ({ t, lt, k }) => { const Hs = houses.leo; onH(sis, Hs, 0, 6, 0); idle(sis, t); sis.face({ choco: 1, mouth: t > Wd(95) ? 'smirk' : 'smile', eyes: t > Wd(95) ? 'squint' : 'open' });
  if (t > Wd(95) - 0.1) bubbleAt(sis, "C'est pas moi qui ai\nmangé le gâteau !", t - Wd(95), { fs: 42 }); FC(sis, k, { d: 7.5, d1: 6.5, yaw: -0.3 }); });
S(103, ({ t, lt, k }) => { const Hs = houses.leo; const L = steps(lt, [[0, 0], [0.05, 1, 0.45]]); Hs.setLift(L); [dad, mom, leo, sis].forEach((c, i) => { onH(c, Hs, -4.5 + i * 3, 6, 0); armsUp(c, t, 0.8); c.face({ eyes: 'wide', mouth: 'open' }); });
  HC(Hs, [-3, 4, 36], [-3, 4, 34], [0, 5, 2], [0, 5.5, 2], k, 44); ui('meter', { v: L, lt }); });
S(108, ({ t, lt, k }) => { const Hs = houses.leo; Hs.setLift(1); onH(sis, Hs, 0, 6, 0); idle(sis, t); sis.face({ choco: 1, mouth: 'wobble', brows: 'sad', tears: 2, eyes: 'closed' });
  if (t > Wd(111) - 0.1) bubbleAt(sis, "Bon d'accord, c'est moi !", t - Wd(111)); FC(sis, k, { d: 6.5, d1: 6, yaw: 0.25 }); });
S(115, ({ t, lt, k }) => { const Hs = houses.leo; const L = steps(lt, [[0, 1], [0.05, 0, 0.35, x => x * x]]); Hs.setLift(L); [dad, mom, leo, sis].forEach((c, i) => { onH(c, Hs, -4.5 + i * 3, 6, 0); idle(c, t); c.face({ eyes: 'wide', mouth: 'o' }); });
  shakeAmt = lt > 0.4 && lt < 1.0 ? 0.35 * (1 - (lt - 0.4) / 0.6) : 0; HC(Hs, [3, 5, 34], [3, 5, 32], [0, 4, 2], [0, 4, 2], k, 44); ui('meter', { v: L, lt }); });
// ---- P2
S(119, ({ k }) => { E.setMode('dusk'); C2(V(-30, 28, 42), V(-18, 24, 40), V(0, 5, -16), V(0, 5, -16), k, 46); });
S(125, ({ t, k }) => { E.setMode('dusk'); const x = lerp(-14, -7, k); put(dad, V(x, 0.3, -6.4), PI / 2); walk(dad, t, 6); dad.face({ mouth: 'flat', eyes: 'squint' }); dad.arms[1].rotation.x = 0;
  C2(V(-25, 5, 5), V(-23, 5, 4), V(-13, 3.5, -6.4), V(-10, 3.5, -6.4), k, 40); });
S(129, ({ t, lt, k }) => { E.setMode('dusk'); const Hs = houses.leo; onH(mom, Hs, 0, 6, 0); idle(mom, t); mom.face({ mouth: 'smile', brows: 'up' }); if (t > Wd(132) - 0.1) bubbleAt(mom, 'Ça va, le travail ?', t - Wd(132)); FC(mom, k, { yaw: -0.3 }); });
S(136, ({ t, lt, k }) => { E.setMode('dusk'); const Hs = houses.leo; onH(dad, Hs, 0, 6, PI * 0.1); idle(dad, t); dad.face({ mouth: 'grin', eyes: t > Wd(139) ? 'happy' : 'open' }); if (t > Wd(139) - 0.1) bubbleAt(dad, 'Super !', t - Wd(139), { fs: 54 }); FC(dad, k, { yaw: 0.35, d: 6.5, d1: 5.5 }); });
S(140, ({ t, lt, k }) => { E.setMode('dusk'); const Hs = houses.leo; const L = steps(t, [[0, 0], [Wd(145), 1, 0.6]]); Hs.setLift(L); onH(dad, Hs, -1.5, 6, 0); onH(mom, Hs, 1.5, 6, 0); [dad, mom].forEach(c => { idle(c, t); c.face({ eyes: 'wide', mouth: 'o' }); });
  shakeAmt = t < Wd(145) ? 0.25 : 0.06; HC(Hs, [-3, 4, 36], [-2, 4.5, 32], [0, 5, 2], [0, 5.5, 2], k, 44); ui('meter', { v: L, lt }); });
S(151, ({ t, k }) => { E.setMode('day'); lift('leo', 1); for (let i = 0; i < 7; i++) { const c = crowd[3 + i]; put(c, V(-9 + i * 3 + (i % 2) * 0.6, 0.3, -5.6 - (i % 2) * 1.5), PI); idle(c, t); c.face({ eyes: 'wide', mouth: i % 3 ? 'o' : 'frown', brows: 'up' }); c.neck.rotation.x = -0.25; } if (crowd[4]) point(crowd[4], 1);
  C2(V(-4, 5.5, 14), V(-1, 5, 12), V(0, 6, -14), V(0, 6, -14), k, 44); });
S(159, ({ t, lt, k }) => { E.setMode('day'); put(leo, V(-50, 0.45, 7.4), PI); leo.body.position.y = 0; leo.legs.forEach(l => l.rotation.x = -PI / 2); leo.face({ mouth: 'frown', brows: 'sad', eyes: 'open', look: 'left' }); leo.neck.rotation.x = 0.25;
  const a = crowd[12], b = crowd[13]; put(a, V(-53.2, 0.3, 6.2), PI + 1.0); put(b, V(-54.6, 0.3, 7.4), PI + 1.1); [a, b].forEach(c => { c.face({ eyes: 'happy', mouth: 'laugh' }); point(c, 1); c.body.rotation.z = 0.05 * Math.sin(t * 14); });
  if (t > Wd(163) - 0.1) bubbleAt(a, 'Fils du menteur !', t - Wd(163));
  C2(V(-49, 4.8, -7.2), V(-50, 4.6, -6.6), V(-52, 2.8, 7), V(-52, 2.8, 7), k, 46); });
S(169, ({ t, k }) => { E.setMode('morning'); const Hs = houses.leo; Hs.setLift(1); const x = lerp(-2, 6, k); put(dad, V(x, 0.3, -6.2), PI / 2); walk(dad, t, 6); dad.face({ mouth: 'smile' });
  C2(V(19, 5, 3), V(19, 5, 2), V(x, 3.6, -6), V(x + 1, 3.6, -6), k, 38); });
S(176, ({ t, lt, k }) => { E.setMode('dusk'); const Hs = houses.leo; Hs.setLift(1); onH(dad, Hs, 0, 6, 0); idle(dad, t); dad.face({ mouth: 'grin' }); if (t > Wd(180) - 0.1) bubbleAt(dad, 'Super !', t - Wd(180), { fs: 54 }); FC(dad, k, { yaw: -0.3, d: 6, d1: 5.4 }); });
S(181, ({ t, lt, k }) => { E.setMode('dusk'); const Hs = houses.leo; const L = steps(t, [[0, 1], [Wd(181), 3, 0.4], [Wd(183), 5, 0.4], [Wd(184), 7, 0.4]]); Hs.setLift(L);
  camSet(V(0, 4, 22), V(0, L * M + 4, -16), 46); ui('meter', { v: L, lt }); });
// rain
S(185, ({ t, k }) => { E.setMode('rain'); lift('leo', 7); E.setRain(true, t, cam.position); C2(V(-4, 24, 34), V(2, 22, 32), V(0, 8, -16), V(0, 8, -16), k, 46); E.setRain(true, t, cam.position); });
S(190, ({ t, k }) => { E.setMode('rain'); const Hs = houses.leo; Hs.setLift(7); onH(leo, Hs, 0, 7.2, 0); idle(leo, t); leo.face({ mouth: 'frown', brows: 'sad', look: 'up' }); leo.arms[0].rotation.x = leo.arms[1].rotation.x = -0.9; FC(leo, k, { yaw: 0.45, d: 7, d1: 6.5 }); E.setRain(true, t, cam.position); });
S(194, ({ t, lt, k }) => { night(); E.setWater(lerp(0.2, 3, k)); C2(V(-6, 30, 36), V(-2, 26, 34), V(0, 2, -6), V(0, 3, -8), k, 48); E.setRain(true, t, cam.position); ui('big', { text: '4e NUIT', y: 470, lt, color: '#ffd23a' }); });
S(201, ({ t, k }) => { night(); E.setWater(lerp(3, 6, k)); C2(V(40, 38, 45), V(30, 34, 40), V(0, 3, -10), V(-5, 3, -10), k, 50); E.setRain(true, t, cam.position); });
S(207, ({ t, k }) => { night(); E.setWater(lerp(6, 8.4, k)); C2(V(-27, 22, 22), V(-26, 20, 18), V(-26, 6, -16), V(-26, 7, -16), k, 48); E.setRain(true, t, cam.position); });
S(216, ({ t, k }) => { night(); E.setWater(8.6); const Hs = houses.hook, Hv = houses.vase;
  [crowd[14], crowd[15], crowd[16]].forEach((c, i) => { put(c, hp(Hs, -1.4 + i * 1.4, Hs.roofTop - 0.9, 0.2), 0); idle(c, t); c.face({ mouth: 'frown', brows: 'sad', eyes: 'open' }); if (i === 1) wave(c, t, 1); });
  HC(Hs, [-1, 15, 24], [-0.5, 14, 21], [0, 11.5, 0], [0, 11.5, 0], k, 42); E.setRain(true, t, cam.position); });
S(222, ({ t, lt, k }) => { night(); const Hm = houses.mayor; onH(mayor, Hm, 4.5, 7.0, -PI / 2.2); idle(mayor, t); mayor.face({ mouth: 'smirk', eyes: 'squint' }); mayor.arms[0].rotation.x = mayor.arms[1].rotation.x = -2.2;
  Hm.ladder.position.y = lerp(0, 30, eio(clamp((t - Wd(227)) / 1.2))); HC(Hm, [-12, 9, 34], [-8, 8.5, 30], [3, 4, 4], [4, 4, 5], k, 40); });
S(230, ({ t, lt, k }) => { night(); E.setWater(lerp(8.6, 9.6, k)); const Hs = houses.leo; Hs.setLift(7); [dad, mom, leo, sis].forEach((c, i) => { onH(c, Hs, -4.5 + i * 3, 6, 0); idle(c, t); c.face({ mouth: 'frown', brows: 'sad' }); });
  HC(Hs, [-1, -1, 40], [0, 1, 36], [0, 0, 0], [0, 3, 0], k, 46); E.setRain(true, t, cam.position); ui('meter', { v: 7, lt }); });
S(236, ({ t, lt, k }) => { night(); E.setWater(lerp(9.8, 10.9, k)); const Hs = houses.leo; onH(leo, Hs, 0.5, 6.4, 0); idle(leo, t); leo.face({ eyes: 'wide', mouth: 'o', brows: 'up' }); leo.neck.rotation.x = 0.35;
  HC(Hs, [3, 6, 24], [2, 5, 21], [0, 1.5, 7], [0, 2, 7], k, 42); E.setRain(true, t, cam.position); });
S(241, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; onH(leo, Hs, 0, 6, 0); idle(leo, t); leo.face({ eyes: 'open', mouth: 'flat', look: 'up', brows: 'up' }); leo.arms[1].rotation.set(-2.2, 0, 0.6);
  if (t > Wd(245) - 0.2) bubbleAt(leo, 'Le gâteau…', t - Wd(245)); FC(leo, k, { yaw: 0.3 }); E.setRain(true, t, cam.position); });
S(249, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; onH(leo, Hs, 0, 6, 0); idle(leo, t); leo.face({ eyes: 'wide', mouth: 'o' }); bubbleAt(leo, 'mensonge = +1 m', lt); FC(leo, k, { yaw: -0.3, d: 7, d1: 6 }); E.setRain(true, t, cam.position); });
S(256, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; onH(leo, Hs, 0, 6, 0); idle(leo, t); leo.face({ mouth: 'wobble', brows: 'sad', sweat: 1 }); FC(leo, k, { yaw: 0.2, d: 6, d1: 5.5 }); E.setRain(true, t, cam.position); });
S(264, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; onH(leo, Hs, 0, 6, 0); idle(leo, t); leo.face({ mouth: 'flat', brows: 'angry' }); FC(leo, k, { yaw: -0.15, d: 7, d1: 5 }); E.setRain(true, t, cam.position); });
S(272, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; onH(leo, Hs, 0, 6, 0); armsUp(leo, t, 0.9); leo.face({ mouth: 'shout', brows: 'angry', eyes: 'squint' }); bubbleAt(leo, 'JE SUIS LE MAIRE !', lt, { fs: 56 }); FC(leo, k, { yaw: 0.1, d: 7.5, d1: 7, ly: -0.3 }); shakeAmt = 0.05; E.setRain(true, t, cam.position); });
S(276, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; const L = lerp(7, 27, eout(clamp(lt / 1.0))); Hs.setLift(L); [dad, mom, leo, sis].forEach((c, i) => { onH(c, Hs, -4.5 + i * 3, 6, 0); armsUp(c, t, 0.7); c.face({ eyes: 'wide', mouth: 'open' }); });
  const b = hp(Hs, 0, 0, 0); C2(V(b.x - 22, 4 + 10.5 + 8, b.z + 70), V(b.x - 22, 34, b.z + 80), V(b.x, 18, b.z), V(b.x, 38, b.z), k, 46); E.setRain(true, t, cam.position);
  ui('meter', { v: L, lt }); ui('big', { text: '+20 m', y: 520, lt: t - Wd(281), color: '#ffd23a', show: t > Wd(281) - 0.1 }); });
const ropeTo = () => hp(houses.vase, 0, houses.vase.roofTop - 0.3, 0);
S(283, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; Hs.setLift(27); onH(leo, Hs, 3.5, 7.6, 0.4); leo.face({ mouth: 'grin', brows: 'angry' });
  const th = clamp((t - Wd(284)) / 0.5); leo.arms[1].rotation.x = lerp(-2.8, -1.2, eout(th)); const hand = hp(Hs, 4.8, 3.5, 8.6);
  const end = hand.clone().lerp(ropeTo(), eout(th)); setRope(hand, end);
  [crowd[14], crowd[15], crowd[16]].forEach((c, i) => { put(c, hp(houses.vase, -1.6 + i * 1.6, houses.vase.roofTop - 1.6 + (i === 1 ? 0.6 : 0), 0.8 - i * 0.2), PI); armsUp(c, t, 0.8); c.face({ eyes: 'wide', mouth: 'open' }); });
  houses.vase.setLift(0); const lp = hp(Hs, 3.5, 3.6, 7.6); C2(lp.clone().add(V(5, 3, 14)), lp.clone().add(V(4.5, 3.2, 13)), lp.clone().add(V(-2, -2.5, 1)), lp.clone().add(V(-2, -2.8, 1.5)), k, 54); E.setRain(true, t, cam.position); });
S(291, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; Hs.setLift(27); onH(leo, Hs, 0, 6, 0); leo.face({ mouth: 'grin', eyes: 'squint' }); const f = Math.sin(t * 16); leo.arms[0].rotation.z = -1.4 - 0.6 * f; leo.arms[1].rotation.z = 1.4 + 0.6 * f;
  bubbleAt(leo, 'Je sais voler !', lt, { fs: 52 }); FC(leo, k, { yaw: 0.3, d: 9, d1: 8.5, ly: -1.2 }); E.setRain(true, t, cam.position); });
S(294, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; const L = lerp(27, 31, eout(clamp(lt / 0.6))); Hs.setLift(L); const b = hp(Hs, 0, 0, 0);
  C2(V(b.x + 30, b.y - 14, b.z + 50), V(b.x + 28, b.y - 10, b.z + 48), V(b.x, b.y, b.z), V(b.x, b.y + 2, b.z), k, 46); E.setRain(true, t, cam.position); ui('meter', { v: L, lt }); });
function climber(ch, t, lt, k, scale = 1, o = {}) { night(); E.setWater(10.9); const Hs = houses.leo; Hs.setLift(31);
  const top = hp(Hs, 4.6, 0.2, 8.9); const bot = top.clone().add(V(0, -36, 0)); setRope(top, bot);
  const y = lerp(-9, -6, k) * (o.sp ?? 1); put(ch, top.clone().add(V(0.0, y - 4.2 * (ch.root.scale.x), -0.75 * ch.root.scale.x)), 0); if (ch.arms.length) climb(ch, t, 7); ch.face({ mouth: 'grin', brows: 'up', ...(o.face ?? {}) });
  const h = headPos(ch); camSet(h.clone().add(V(-6, 7, 15)), h.clone().add(V(0, -1.2, 0)), 42); E.setRain(true, t, cam.position); }
S(297, ({ t, lt, k }) => climber(baker, t, lt, k));
S(301, ({ t, lt, k }) => { climber(twinA, t, lt, k); const p = twinA.root.position; put(twinB, p.clone().add(V(0, -3.6, 0.0)), 0); climb(twinB, t + 0.4, 7); twinB.face({ mouth: 'grin' }); });
S(304, ({ t, lt, k }) => climber(catLady, t, lt, k, 1, { face: { mouth: 'o', eyes: 'wide' } }));
S(309, ({ t, lt, k }) => { climber(cat, t, lt, k); cat.body.rotation.x = -PI / 2.3; cat.root.position.add(V(0, 2.2, 0.6)); const h = cat.root.position.clone(); camSet(h.clone().add(V(-4, 5, 10)), h.clone().add(V(0, 0, 0)), 42); });
S(312, ({ t, lt, k }) => { night(); E.setWater(10.9); const Hs = houses.leo; Hs.setLift(31); onH(leo, Hs, 0, 6, 0); leo.face({ mouth: 'wobble', eyes: 'squint', sweat: 1, brows: 'sad' }); leo.arms[1].rotation.set(-2.6, 0, 0.75); idle(leo, t);
  const lies = ["J'ai 100 ans !", 'Je suis un pirate !', 'La lune est en fromage !']; const i = Math.min(2, Math.floor(lt / 0.75)); bubbleAt(leo, lies[i], lt - i * 0.75, { fs: 44 }); FC(leo, k, { yaw: -0.25, d: 6.5, d1: 6 }); E.setRain(true, t, cam.position); });
function packed(t, L, faceFn) { const Hs = houses.leo; Hs.setLift(L);
  const ppl = [dad, mom, leo, sis, baker, twinA, twinB, catLady, ...crowd.slice(0, 22)];
  ppl.forEach((c, i) => { const row = Math.floor(i / 10), col = i % 10; let lx = -7.5 + col * 1.67, lz = 8.6 - row * 1.6;
    if (row === 0) lz = 6.7; if (row === 1) lz = 5.0; if (row === 2) { lx = -8 + col * 1.8; lz = 9.4; }
    onH(c, Hs, lx, lz, 0, row === 2 ? -0.55 : 0); c.root.scale.setScalar(Math.min(c.o.scale ?? 1, 0.82)); idle(c, t); c.face(faceFn ? faceFn(c, i) : { mouth: 'smile' }); });
  put(cat, hp(Hs, 6.6, 0.6 + 6.2, 0), 0); cat.root.position.y = hp(Hs, 0, Hs.porchY + 0.0, 0).y; cat.root.position.copy(hp(Hs, 7.5, Hs.porchY, 6.5)); cat.root.visible = true; return ppl; }
S(321, ({ t, lt, k }) => { night(); E.setWater(10.9); packed(t, 31, (c, i) => ({ mouth: i % 3 ? 'smile' : 'grin', eyes: i % 4 ? 'open' : 'happy' })); const b = hp(houses.leo, 0, 0, 0);
  C2(V(b.x - 14, b.y + 2, b.z + 46), V(b.x - 8, b.y + 4, b.z + 40), V(b.x, b.y + 4, b.z), V(b.x, b.y + 4, b.z), k, 46); E.setRain(true, t, cam.position); ui('meter', { v: 31, lt }); });
// ---- P3
S(333, ({ t, lt, k }) => { E.setMode('morning'); packed(t, 31, () => ({ eyes: 'squint', mouth: 'flat' })); const b = hp(houses.leo, 0, 0, 0); C2(V(b.x + 50, b.y + 30, b.z + 80), V(b.x + 40, b.y + 22, b.z + 70), V(b.x, b.y - 10, b.z), V(b.x, b.y - 5, b.z), k, 48); });
S(338, ({ t, lt, k }) => { E.setMode('morning'); packed(t, 31, () => ({ eyes: 'wide', mouth: 'frown', brows: 'sad' })); const b = hp(houses.leo, 0, 0, 0); C2(V(0, 6, 40), V(0, 6, 37), V(0, b.y - 4, -16), V(0, b.y + 1, -16), k, 40); ui('meter', { v: 31, lt }); });
S(352, ({ t, lt, k }) => { E.setMode('morning'); packed(t, 31, () => ({ mouth: 'flat' })); dad.face({ mouth: t > Wd(362) ? 'wobble' : 'frown', brows: 'sad', tears: t > Wd(362) ? 2 : 0 }); dad.neck.rotation.x = 0.15;
  if (t > Wd(362) - 0.1) bubbleAt(dad, "J'ai perdu mon travail.", t - Wd(362)); FC(dad, k, { yaw: 0.25, d: 7.5, d1: 6.5 }); });
S(366, ({ t, lt, k }) => { E.setMode('morning'); const L = lerp(31, 20, eout(clamp(lt / 0.35))); packed(t, L, () => ({ eyes: 'wide', mouth: 'open' })); const b = hp(houses.leo, 0, 0, 0); shakeAmt = lt > 0.3 && lt < 0.8 ? 0.25 : 0;
  C2(V(2, 36, 36), V(2, 30, 36), V(0, 38, -16), V(0, 28, -16), k, 50); ui('meter', { v: L, lt }); });
S(372, ({ t, lt, k }) => { E.setMode('morning'); packed(t, 20); mom.face({ mouth: 'smirk', brows: 'raise' }); if (t > Wd(375) - 0.1) bubbleAt(mom, 'Je le savais.', t - Wd(375)); FC(mom, k, { yaw: -0.3, d: 7, d1: 6.2 }); });
S(378, ({ t, lt, k }) => { E.setMode('morning'); const L = lerp(20, 14, eout(clamp(lt / 0.35))); packed(t, L, () => ({ eyes: 'wide', mouth: 'o' })); const b = hp(houses.leo, 0, 0, 0);
  C2(V(3, 22, 34), V(3, 18, 32), V(0, 22, -16), V(0, 18, -16), k, 46); ui('meter', { v: L, lt }); });
S(381, ({ t, lt, k }) => { E.setMode('morning'); packed(t, 14); baker.face({ mouth: 'wobble', brows: 'sad', blush: 1 }); if (t > Wd(385) - 0.1) bubbleAt(baker, 'Mes croissants…\nils sont surgelés.', t - Wd(385), { fs: 44 }); FC(baker, k, { yaw: 0.3, d: 7.5, d1: 6.5 }); });
S(390, ({ t, lt, k }) => { E.setMode('morning'); const ppl = packed(t, 14, () => ({ eyes: 'happy', mouth: 'laugh' })); ppl.forEach((c, i) => { c.body.rotation.z = 0.06 * Math.sin(t * 15 + i); }); const b = hp(houses.leo, 0, 0, 0);
  C2(V(b.x + 4, b.y + 6, b.z + 26), V(b.x + 2, b.y + 6, b.z + 23), V(b.x, b.y + 4, b.z + 6), V(b.x, b.y + 4, b.z + 6), k, 44); });
S(397, ({ t, lt, k }) => { E.setMode('morning'); const L = lerp(14, 8, eout(clamp(lt / 0.35))); packed(t, L, () => ({ eyes: 'happy', mouth: 'grin' })); const b = hp(houses.leo, 0, 0, 0);
  C2(V(-3, 14, 34), V(-3, 11, 32), V(0, 14, -16), V(0, 10, -16), k, 46); ui('meter', { v: L, lt }); });
S(400, ({ t, lt, k }) => { E.setMode('morning'); const L = lerp(8, 3, eio(k)); const ppl = packed(t, L, () => ({ mouth: 'smile' })); const b = hp(houses.leo, 0, 0, 0);
  const said = [[crowd[2], "J'ai triché au loto."], [twinA, "C'est moi le grand !"], [catLady, 'Je déteste les chats.']]; const i = Math.min(2, Math.floor(lt / 0.75));
  said[i][0].face({ mouth: 'wobble', blush: 1, brows: 'sad' }); bubbleAt(said[i][0], said[i][1], lt - i * 0.75, { fs: 42 });
  C2(V(b.x + 6, b.y + 7, b.z + 30), V(b.x + 4, b.y + 6, b.z + 27), V(b.x, b.y + 4, b.z + 6), V(b.x, b.y + 4, b.z + 6), k, 44); ui('meter', { v: L, lt }); });
S(410, ({ t, lt, k }) => { E.setMode('day'); const L = lerp(3, 0, eio(clamp(lt / 1.6))); const ppl = packed(t, L, () => ({ eyes: 'happy', mouth: 'grin' })); if (lt > 1.4) ppl.forEach((c, i) => i % 2 && armsUp(c, t + i, 0.8));
  C2(V(-3, 9, 34), V(-2, 7, 28), V(0, 4, -12), V(0, 4, -12), k, 44); });
S(420, ({ t, lt, k }) => { E.setMode('day'); const Hm = houses.mayor; Hm.ladder.position.y = 30; onH(mayor, Hm, 0, 7.2, 0); idle(mayor, t, 0.3); mayor.face({ mouth: 'flat', eyes: 'open', brows: 'flat' });
  HC(Hm, [-34, 10, 46], [-10, 6.5, 26], [0, 4, 0], [0, 4.5, 5], k, 42); });
S(433, ({ t, lt, k }) => { E.setMode('day'); const Hs = houses.leo; Hs.setLift(0); onH(mom, Hs, 0, 6, 0); idle(mom, t); mom.face({ mouth: 'flat', brows: 'raise', eyes: 'squint' });
  if (t > Wd(437) - 0.1) bubbleAt(mom, 'Trente mensonges, Léo ?', t - Wd(437)); FC(mom, k, { yaw: 0.3, d: 6.6, d1: 5.8 }); });
S(440, ({ t, lt, k }) => { E.setMode('day'); const Hs = houses.leo; onH(leo, Hs, 0, 6, 0); idle(leo, t); leo.face({ mouth: 'frown', brows: 'sad', tears: 1 }); FC(leo, k, { yaw: -0.2, d: 6.2, d1: 5.6 }); ui('stamp', { text: 'PRIVÉ DE DESSERT', lt }); });
// CTA
S(443, ({ t, lt, k }) => { E.setMode('day'); const Hs = houses.leo; onH(leo, Hs, 0, 6, 0); idle(leo, t); leo.face({ mouth: 'grin', eyes: 'open', brows: 'up' }); point(leo, 1); leo.arms[1].rotation.set(-1.5, 0, 0);
  if (t < Wd(452) - 0.2) bubbleAt(leo, 'Et toi ?', lt, { fs: 56 });
  FC(leo, k, { yaw: 0.0, d: 8.5, d1: 7.8, ly: -0.6 }); ui('cta', { lt: t - Wd(443), tc: Wd(452) - Wd(443), ts: Wd(456) - Wd(443) }); });

SH.sort((a, b) => a.t - b.t);
export const DURATION = WORDS[WORDS.length - 1].e + 1.2;

// ================= RENDER =================
const defaultLifts = {}; for (const k in houses) defaultLifts[k] = houses[k].base;
function renderAt(t) {
  UI = []; shakeAmt = 0; rope.visible = false;
  for (const c of E.chars) c.reset(); for (const k in houses) houses[k].setLift(defaultLifts[k]); houses.mayor.ladder.position.y = 0;
  E.setMode('day'); E.setWater(0); E.setRain(false); crowd.forEach(c => c.root.scale.setScalar(c.o.scale ?? 1)); [dad, mom, leo, sis, baker, twinA, twinB, catLady].forEach(c => c.root.scale.setScalar(c.o.scale ?? 1));
  let i = 0; while (i + 1 < SH.length && SH[i + 1].t <= t) i++;
  const sh = SH[i], d = (SH[i + 1]?.t ?? DURATION) - sh.t, lt = t - sh.t;
  sh.fn({ t, lt, d, k: clamp(lt / d) });
  if (shakeAmt) { cam.position.x += Math.sin(t * 53) * shakeAmt; cam.position.y += Math.sin(t * 41 + 1) * shakeAmt; }
  else { cam.position.x += Math.sin(t * 1.3) * 0.04; cam.position.y += Math.sin(t * 1.7) * 0.03; }
  cam.updateMatrixWorld(); const tp = cam.position.clone().add(cam.getWorldDirection(V(0, 0, 0)).multiplyScalar(20)); E.sunAt(tp.x, tp.y, tp.z, 34);
  E.renderer.render(E.scene, cam);
  g.clearRect(0, 0, E.W, E.H); g.drawImage(E.canvas3d, 0, 0);
  if (window.CLEAN) UI = [];
  for (const u of UI) {
    if (u.type === 'bubble') drawBubble(u);
    if (u.type === 'meter') drawMeter(u.v, u.lt);
    if (u.type === 'big' && (u.show ?? true)) { const s = eback(clamp(u.lt / 0.3)); g.save(); g.translate(540, u.y); g.scale(s, s); outlined(u.text, 0, 0, 120, u.color); g.restore(); }
    if (u.type === 'stamp') drawStamp(u.text, u.lt);
    if (u.type === 'cta') drawCTA(u.lt, u.tc, u.ts);
  }
  if (!window.CLEAN) drawSub(t);
}
window.renderAt = renderAt; window.DURATION = DURATION; window.SHOTS = SH.map(s => s.t);
window.frameJPEG = (t, q = 0.9) => { renderAt(t); return out.toDataURL('image/jpeg', q); };
document.fonts.load('700 40px Fredoka').then(() => document.fonts.load('600 40px Fredoka')).then(() => { window.READY = true; });
