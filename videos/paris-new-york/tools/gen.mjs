// Episode "De Paris à New York à pied" (FR) — Three.js globe (GeoGlobeTales v2 look).
// Imagery: NASA GIBS Blue Marble (public domain) + EOX Sentinel-2 cloudless 2016 (CC BY 4.0). Everything else coded.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { feature } from "topojson-client";
import { chibi, flagChar, OL } from "./chars.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const nm = (p) => path.join(here, "node_modules", p);
const r1 = (v) => Math.round(v * 1000) / 1000;

// ---------------- words / captions
const words = JSON.parse(fs.readFileSync(path.join(root, "assets/audio/vo.words.json"), "utf8"));
const toks = fs.readFileSync(path.join(root, "script.txt"), "utf8").trim().split(/\s+/);
const VO_END = words[words.length - 1][1];
const DUR = +(VO_END + 0.9).toFixed(2);
const w = (i) => words[i][0];
const caps = []; let cur = [];
toks.forEach((t, i) => { cur.push(i); const brk = /[.,?:…!]$/.test(t) || cur.length >= 3; if (brk || i === toks.length - 1) { caps.push(cur); cur = []; } });
const capHTML = caps.map((c, k) => {
  const s = words[c[0]][0], e = k < caps.length - 1 ? words[caps[k + 1][0]][0] : DUR;
  const txt = c.map((i) => toks[i]).join(" ").replace(/[,:.]$/, "").replace(/…/g, "").replace(/([?!])$/, " $1");
  return `<div class="cap" id="cap${k}" data-s="${s}" data-e="${e.toFixed(2)}">${txt}</div>`;
}).join("\n");

// ---------------- geodata
const wa = JSON.parse(fs.readFileSync(nm("world-atlas/countries-10m.json"), "utf8"));
const countries = feature(wa, wa.objects.countries).features;
const us = JSON.parse(fs.readFileSync(nm("us-atlas/states-10m.json"), "utf8"));
const states = feature(us, us.objects.states).features;
const polysOf = (geom, keep = () => true) => {
  const P = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  return P.filter((p) => keep(p[0])).map((p) => p.map((ring) => ring.map(([a, b]) => [r1(a), r1(b)])));
};
const bboxIn = (w0, e0, s0, n0) => (ring) => ring.every(([a, b]) => a >= w0 && a <= e0 && b >= s0 && b <= n0);
const C = (id) => countries.find((f) => f.id === id).geometry;
const FRA = polysOf(C("250"), bboxIn(-6, 10, 41, 52));
const DEU = polysOf(C("276")), POL = polysOf(C("616")), BLR = polysOf(C("112"));
const RUSW = polysOf(C("643")).map((p) => p.map((ring) => ring.map(([a, b]) => [a < 0 ? r1(a + 360) : a, b])));
const CAN = polysOf(C("124"));
const conus = bboxIn(-126, -65, 24, 50);
const USA = [
  ...states.filter((f) => !["02", "15", "72", "60", "66", "69", "78"].includes(f.id)).flatMap((f) => polysOf(f.geometry, conus)),
  ...polysOf(states.find((f) => f.id === "02").geometry, (r) => r.every(([a]) => a < 0 && a > -180)),
];
const NYS = polysOf(states.find((f) => f.id === "36").geometry);
const ellipse = (lon, lat, rx, ry) => [[[...Array(41)].map((_, i) => [r1(lon + rx * Math.cos(i / 40 * 6.283)), r1(lat + ry * Math.sin(i / 40 * 6.283))])]];
const ICE = ellipse(-169.0, 65.9, 2.3, 1.5);

const BLUE = "#2f5fc4", ORANGE = "#e8741f", GREEN = "#3fae4a", GOLD = "#e0a526";
const regions = [
  { id: "fra", color: ORANGE, polys: FRA, px: 1400, z: 2 },
  { id: "deu", color: GOLD, polys: DEU, px: 1000, z: 1 },
  { id: "pol", color: GOLD, polys: POL, px: 1000, z: 1 },
  { id: "blr", color: GOLD, polys: BLR, px: 1000, z: 1 },
  { id: "rusw", color: GREEN, polys: RUSW, px: 2600, z: 2 },
  { id: "usa", color: GOLD, polys: USA, px: 2600, z: 2 },
  { id: "can", color: "#5d8dff", polys: CAN, px: 2600, z: 1 },
  { id: "nys", color: ORANGE, polys: NYS, px: 1200, z: 3 },
  { id: "ice", color: "#eaf6ff", polys: ICE, px: 900, z: 1, alpha: .85, shadow: .4 },
];

// ---------------- animation keys (pure functions of t, evaluated in the engine)
const anim = {}; const last = {};
const kf = (key, t, v, d = .4, e = "io") => { (anim[key] = anim[key] || [[0, 0]]); anim[key].push([+t.toFixed(3), last[key] ?? 0], [+(t + d).toFixed(3), v, e]); last[key] = v; };
const on = (k, t, d) => kf(k, t, 1, d ?? .45);
const off = (k, t, d) => kf(k, t, 0, d ?? .35);
const blink = (k, t, n = 3, lo = .35) => { for (let i = 0; i < n; i++) { kf(k, t + i * .36, lo, .18); kf(k, t + i * .36 + .18, 1, .18); } };

// ---------------- the walk (route points + times the walker reaches them)
const P = {
  paris: [2.35, 48.86], berlin: [13.4, 52.52], varsovie: [21.0, 52.23], minsk: [27.56, 53.9], moscou: [37.62, 55.75],
  ekat: [60.6, 56.84], novo: [82.92, 55.03], irk: [104.3, 52.29], yak: [129.73, 62.03], oym: [143.2, 63.46], sus: [148.15, 62.78],
  bili: [166.4, 68.05], anad: [177.5, 64.73], uelen: [-169.8, 66.16], wales: [-168.09, 65.61], fair: [-147.7, 64.84],
  white: [-135.05, 60.72], edm: [-113.5, 53.55], thunder: [-89.25, 48.38], niag: [-79.07, 43.08], albany: [-73.75, 42.65], nyc: [-74.0, 40.71],
};
const YEL = "#ffd23a", PISTE = "#ffffff", GLACE = "#8fe6ff";
// [from, to, t0, t1, color]
const legs = [
  ["paris", "berlin", w(27), w(31) + .1], ["berlin", "varsovie", w(31) + .1, w(34) + .1], ["varsovie", "minsk", w(34) + .1, w(36) + .2],
  ["minsk", "moscou", w(36) + .2, w(41) + .1], ["moscou", "ekat", w(50) - .3, w(52) + .3], ["ekat", "novo", w(59), w(64) + .1],
  ["novo", "irk", w(64) + .1, w(65) + .3], ["irk", "yak", w(66), w(71) + .2], ["yak", "oym", w(72), w(77) + .2], ["oym", "sus", w(77) + .2, w(83)],
  ["sus", "bili", w(94), w(98) + .3, PISTE], ["bili", "anad", w(98) + .3, w(100) + .4, PISTE], ["anad", "uelen", w(109), w(115), PISTE],
  ["uelen", "wales", w(137) - .1, w(139) + .2, GLACE], ["wales", "fair", w(145), w(149) + .3], ["fair", "white", w(150), w(156) + .1],
  ["white", "edm", w(157), w(160)], ["edm", "thunder", w(160), w(163) + .2], ["thunder", "niag", w(163) + .2, w(167) + .1],
  ["niag", "albany", w(172), w(178) + .3], ["albany", "nyc", w(182), w(187) + .1],
];
const arcs = legs.map(([a, b, , , col], k) => ({ id: "r" + k, from: P[a], to: P[b], width: k >= 19 ? .0017 : .0042, lift: .12, color: col || YEL }));
arcs.push({ id: "atl", from: P.paris, to: P.nyc, width: .0045, lift: .45, color: "#ffffff" });
arcs.push({ id: "ural", from: [59.2, 67.8], to: [58.4, 51.6], width: .0035, lift: 0.01, color: "#ffffff" });
legs.forEach(([, , t0, t1], k) => kf("a:r" + k, t0, 1, Math.max(.2, t1 - t0), "lin"));

// ---------------- camera keys [t, lon, lat, alt, heading, tilt]
const CAM = [
  [0, -15, 42, 3.1, 0, 0], [1.3, -2, 46, 1.0, 0, 8], [2.6, 2.4, 47.6, .62, 0, 16], [3.7, 2.45, 47.7, .58, -3, 18],
  [5.0, -38, 44, 3.7, 0, 0], [5.6, -36, 44.5, 3.75, 0, 0],
  [6.6, 10, 51, .8, 0, 10], [9.0, 24, 53, .78, 0, 10], [10.4, 36, 55.3, .72, 0, 12],
  [12.2, 72, 60, 1.9, 0, 4], [13.6, 60, 57.5, 1.0, 0, 8], [15.2, 66, 57, 1.05, 0, 8],
  [16.8, 88, 55, 1.0, 0, 10], [18.4, 106, 55, .95, 0, 10], [19.9, 126, 60, 1.0, 0, 10],
  [21.2, 141, 63.2, .55, 0, 16], [26.8, 147, 62.8, .5, 0, 18],
  [28.2, 166, 66, .95, 0, 10], [32.0, 178, 66, .85, 0, 10],
  [33.5, -170, 66.1, .45, 0, 18], [34.9, -170.6, 66, .5, 0, 16], [35.5, -178, 66, 1.05, 0, 6], [36.7, -178.6, 66, 1.05, 0, 6],
  [37.5, -169, 65.9, .42, 0, 20], [40.3, -168.7, 65.9, .38, 0, 24],
  [42.0, -152, 64, 1.0, 0, 10], [44.0, -134, 60, 1.0, 0, 10], [45.6, -108, 54, 1.5, 0, 6], [47.3, -82, 45, 1.0, 0, 10],
  [49.2, -77, 43, .5, 0, 14], [51.0, -74.6, 41.9, .42, 0, 18], [52.8, -74.0, 40.95, .3, 0, 22],
  [54.9, 60, 84, 3.5, 0, 0], [61.3, 95, 86, 3.75, 0, 0],
  [63.8, -33, 55, 3.45, 0, 0], [DUR, -24, 57.5, 3.7, 0, 0],
];
const CAM2 = [[0, -152, 63.5, 1.15, 0, 6], [DUR, -150.5, 63.2, 1.08, 0, 6]];

// ---------------- labels
const L = (id, text, lon, lat, h, o = {}) => ({ id, text, lon, lat, h, ...o });
const HAND = { font: "italic 700 {s}px PFI", color: "#ffe14a" };
const labels = [
  L("paris", "Paris", 2.35, 49.35, .95),
  L("berlin", "Berlin", 13.4, 53.5, 1.0), L("pol", "Pologne", 19.5, 51.2, .85), L("blr", "Biélorussie", 28.0, 52.6, .85),
  L("moscou", "Moscou", 37.62, 56.75, 1.1),
  L("voyage", "le vrai voyage", 76, 64.5, 3.4, { ...HAND, rot: 6 }),
  L("oural", "Oural", 61.2, 62.5, 1.5), L("eur", "Europe", 49, 53.5, 1.4), L("asie", "Asie", 70, 53.5, 1.4),
  L("siberie", "Sibérie", 98, 62.5, 2.0), L("novo", "Novossibirsk", 82.92, 56.3, 1.2), L("irk", "Irkoutsk", 102.5, 51.0, 1.2),
  L("baikal", "Baïkal", 110.5, 55.8, 1.2), L("yak", "Iakoutsk", 129.73, 63.4, 1.2),
  L("kolyma", "Route de la Kolyma", 145.4, 64.45, .62),
  L("tchou", "Tchoukotka", 170.5, 70.2, 1.3),
  L("bering", "Détroit de Béring", -169.0, 67.55, .42),
  L("asie2", "Asie", 174, 68.3, 1.9), L("amer", "Amérique", -152, 66.2, 1.9),
  L("alaska", "Alaska", -151, 67.6, 1.6), L("yukon", "Yukon", -135.5, 62.7, 1.5), L("canada", "Canada", -97, 58.5, 2.2),
  L("niag", "Niagara", -79.07, 43.95, 1.0),
  L("nys", "État de New York", -75.7, 43.15, .6), L("nyc", "New York", -73.75, 40.3, .42),
  L("paris2", "Paris", -1, 53.2, 2.8), L("nyc2", "New York", -72, 45.2, 2.8),
];

// ================= SHOTS (keys)
kf("clouds", 0, .7, .01); kf("clouds", 1.1, 0, .5);
on("r:fra", 1.5, .6); on("l:paris", 2.0); off("l:paris", 4.4);
// "dans l'autre sens": the direct way (white) vs the route
kf("ao:atl", 0, 1, .01); kf("a:atl", w(17) - .2, 1, .7); kf("ao:atl", w(23), .25, .4); kf("ao:atl", 6.4, 0, .3);
// Europe
on("r:deu", w(29) - .1); on("l:berlin", w(31)); on("r:pol", w(34) - .2); on("l:pol", w(34)); on("r:blr", w(36) - .2); on("l:blr", w(36));
on("l:moscou", w(41)); off("l:berlin", w(34)); off("l:pol", 10.4); off("l:blr", 10.6);
// Russia — "le vrai voyage"
on("r:rusw", w(42) - .2, .6); on("l:voyage", w(47) - .1); off("l:voyage", 13.3); off("l:moscou", 13.3);
// Ural: Europe / Asia
kf("a:ural", w(51), 1, .6); on("l:oural", w(52)); on("l:eur", w(56)); on("l:asie", w(58)); off("l:eur", 15.4); off("l:asie", 15.4); off("l:oural", 15.6); kf("ao:ural", 15.4, 0, .3);
// Siberia
on("l:siberie", w(63) - .1); on("l:novo", w(64)); on("l:irk", w(65)); on("l:baikal", w(69) - .1); on("l:yak", w(71));
off("l:siberie", 20.4); off("l:novo", 20.4); off("l:irk", 20.4); off("l:baikal", 20.4); off("l:yak", 20.6);
// Kolyma
on("l:kolyma", w(77) - .1); off("l:kolyma", 27.0);
// Chukotka
on("l:tchou", w(100) - .1); off("l:tchou", 32.4);
// Bering
on("l:bering", w(117) - .1); off("l:bering", 35.1);
kf("split", w(126) - .35, 1, .4); on("l:asie2", w(127) - .1); on("l:amer", w(129) - .1); kf("split", w(130) - .1, 0, .4); off("l:asie2", w(130)); off("l:amer", w(130));
on("r:ice", w(134) - .15, .5); blink("r:ice", w(144) - .1, 3, .45);
// Alaska / Canada
on("r:usa", w(129) - .1); on("l:alaska", w(149)); off("r:ice", 42.0, .5); off("l:alaska", 43.6);
on("l:yukon", w(156) - .1); off("l:yukon", 45.6); on("r:can", w(163) - .2); on("l:canada", w(163)); off("l:canada", 47.6);
on("l:niag", w(167) - .1); off("l:niag", 49.6);
// New York
on("r:nys", w(178) - .2); on("l:nys", w(178)); off("l:nys", 51.6); on("l:nyc", w(186) - .1); off("l:nyc", 53.3);
// End: Paris / New York + the plane arc
on("l:paris2", 63.9); on("l:nyc2", 64.1); kf("ao:atl", 62.0, 1, .01); kf("a:atl", 62.0, 0, .01); kf("a:atl", 64.0, 1, .8);
Object.values(anim).forEach((k) => k.sort((a, b) => a[0] - b[0]));

const EP = { patches: [], regions, labels, arcs, cam: CAM, cam2: CAM2, anim, fov: 34, space: "#0a1828",
  clouds: { lon: 2.4, lat: 48.9, dlon: 14, dlat: 9, r0: .1, r1: .8, size: .075, n: 18 } };
const META = JSON.parse(fs.readFileSync(path.join(root, "assets/map/meta.json"), "utf8"));
for (const k of ["world", "eur", "sib", "berw", "bere", "nam", "ny", "paris"]) EP.patches.push({ src: `assets/map/${k}.jpg`, ...META[k], feather: .05 });

// ================= DOM overlays
const pic = {
  boot: `<path d="M-22 -40 H14 V6 Q40 8 46 26 V36 H-26 Z" fill="#8a5a2b" stroke="#2b2b2b" stroke-width="5" stroke-linejoin="round"/><rect x="-28" y="30" width="78" height="10" rx="4" fill="#2b2b2b"/><path d="M-22 -24 H14 M-22 -10 H14" stroke="#e9c46a" stroke-width="4"/>`,
  boat: `<path d="M-48 10 H48 L34 34 H-34 Z" fill="#1f3c88" stroke="#2b2b2b" stroke-width="5" stroke-linejoin="round"/><rect x="-24" y="-12" width="44" height="22" fill="#f4f4f4" stroke="#2b2b2b" stroke-width="4"/><rect x="-8" y="-36" width="14" height="24" fill="#d8322f" stroke="#2b2b2b" stroke-width="4"/>`,
  plane: `<g transform="rotate(-35)"><path d="M-46 -6 Q-50 0 -46 6 L40 8 Q54 0 40 -8 Z" fill="#f4f4f4" stroke="#2b2b2b" stroke-width="5"/><path d="M-4 -6 L-22 -44 L-8 -44 L18 -6 Z M-4 6 L-22 44 L-8 44 L18 6 Z" fill="#2b7de1" stroke="#2b2b2b" stroke-width="4" stroke-linejoin="round"/><path d="M-40 -6 L-50 -24 L-40 -24 L-30 -6 Z" fill="#2b7de1" stroke="#2b2b2b" stroke-width="4"/></g>`,
  thermo: `<rect x="-11" y="-46" width="22" height="68" rx="11" fill="#fff" stroke="#2b2b2b" stroke-width="5"/><circle cx="0" cy="28" r="18" fill="#2b7de1" stroke="#2b2b2b" stroke-width="5"/><rect x="-5" y="0" width="10" height="26" fill="#2b7de1"/>${[-34, -22, -10].map((y) => `<path d="M13 ${y} H24" stroke="#2b2b2b" stroke-width="4"/>`).join("")}`,
  road: `<path d="M-18 -44 H18 L44 40 H-44 Z" fill="#555b66" stroke="#2b2b2b" stroke-width="5" stroke-linejoin="round"/>${[-30, -8, 16].map((y) => `<rect x="-4" y="${y}" width="8" height="14" fill="#ffd23a"/>`).join("")}`,
  snow: `<g stroke="#2b7de1" stroke-width="8" stroke-linecap="round">${[0, 60, 120].map((a) => `<g transform="rotate(${a})"><path d="M0 -42 V42 M-12 -30 L0 -20 L12 -30 M-12 30 L0 20 L12 30"/></g>`).join("")}</g>`,
};
const svgWrap = (inner, s = 1, vb = "-60 -60 120 120", size = 120) => `<svg width="${size * s}" height="${size * s}" viewBox="${vb}" style="overflow:visible">${inner}</svg>`;
const anc = (id, lon, lat, inner, o = {}) => `<div class="anc" id="${id}" data-lon="${lon}" data-lat="${lat}"${o.h ? ` data-h="${o.h}"` : ""}${o.arc ? ` data-arc="${o.arc}" data-arcu="${o.arcu}"` : ""}${o.view ? ` data-view="${o.view}"` : ""}>${inner}</div>`;
const badge = (id, p, dx = 0, dy = 0, size = 150) => `<div class="bd" id="${id}" style="left:${dx - size / 2}px;top:${dy - size / 2}px;width:${size}px;height:${size}px">${svgWrap(p, size / 150 * 1.1, "-60 -60 120 120", 120)}</div>`;
const stamp = (id, ok, dx, dy, size = 150) => `<div class="st" id="${id}" style="left:${dx - size / 2}px;top:${dy - size / 2}px;width:${size}px;height:${size}px">${svgWrap(ok
  ? `<circle r="52" fill="#2fb34a" stroke="#fff" stroke-width="7"/><path d="M-24 2 L-6 20 L26 -16" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`
  : `<circle r="52" fill="#e5322d" stroke="#fff" stroke-width="7"/><path d="M-20 -20 L20 20 M20 -20 L-20 20" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`, size / 150 * 1.1, "-60 -60 120 120", 120)}</div>`;
const pill = (id, txt, dx, dy, bg = "#d8322f") => `<div class="pill" id="${id}" style="left:${dx}px;top:${dy}px;background:${bg}">${txt}</div>`;
const qm = (id, dx, dy, s) => `<div class="qm" id="${id}" style="left:${dx}px;top:${dy}px;font-size:${s}px">?</div>`;
const charSvg = (inner, s, w0 = 360, h0 = 460, ox = 180, oy = 420) => `<svg class="cs" width="${w0 * s}" height="${h0 * s}" viewBox="${-ox} ${-oy} ${w0} ${h0}" style="left:${-ox * s}px;top:${-oy * s}px;overflow:visible">${inner}</svg>`;
const walkerAv = (id) => `<div class="av" id="${id}">${svgWrap(`<circle r="54" fill="${ORANGE}" stroke="#fff" stroke-width="7"/><g transform="translate(0,58) scale(.33)">${chibi(id + "c", { coat: "#2a7d6f", hair: "brown", hat: "beanie" })}</g>`, 1, "-60 -60 120 120", 110)}</div>`;

const overlays = [
  anc("A_paris", ...P.paris, [
    badge("bdBoot", pic.boot, 0, -400), badge("bdBoat", pic.boat, -230, -300), stamp("stBoat", false, -165, -240, 100),
    badge("bdPlane", pic.plane, 230, -300), stamp("stPlane", false, 295, -240, 100),
  ].join("")),
  anc("A_frflag", 2.6, 48.2, charSvg(flagChar("fFR", "fra"), .62)),
  anc("A_ruflag", 40.5, 54.8, charSvg(flagChar("fRU", "rus"), .62)),
  anc("A_gulag", 146.6, 61.75, [-130, 0, 130].map((x, i) => `<div style="position:absolute;left:${x}px;top:${i === 1 ? 26 : 0}px">${charSvg(chibi("pr" + i, { coat: "#7d8590", trim: "#5b626b", pants: "#6b7079", hat: "beanie", hidden: true }), .46)}</div>`).join("")
    + badge("bdTh", pic.thermo, 0, -430, 140) + pill("pillTh", "−70 °C", -95, -340, "#2b6fd8")),
  anc("A_road", 171, 66.7, badge("bdRoad", pic.road, 0, -150) + stamp("stRoad", false, 65, -90, 100)),
  anc("A_ber", -168.95, 65.85, pill("pillBer", "&lt; 100 km", -110, -260, "#2b2b2b") + badge("bdSnow", pic.snow, 0, -330, 140)),
  anc("A_usflag", -157, 61.3, charSvg(flagChar("fUS", "usa"), .62)),
  anc("A_caflag", -88, 51, charSvg(flagChar("fCA", "can"), .62)),
  anc("A_nyc", -73.97, 40.76, stamp("stNyc", true, 0, -150, 130)),
  anc("A_total", 120, 70, pill("pillTot", "20 000 km", -120, -40, "#d8322f")),
  anc("A_atl", -38, 53, pill("pillAtl", "8 h ✈", -80, -90, "#2b2b2b")),
  anc("A_end", 9, 44.5, `<div style="position:absolute;left:0;top:0">${charSvg(chibi("hk", { coat: "#2a7d6f", hair: "brown", hat: "beanie", propR: "sack", hidden: true }), .55)}</div>`
    + [[-120, -300, 90], [10, -360, 120], [130, -290, 100]].map(([x, y, s], i) => qm("q" + i, x, y, s)).join("")),
  ...legs.map((_, k) => anc("W" + k, ...P[legs[k][0]], walkerAv("wk" + k), { arc: "r" + k, arcu: "a:r" + k })),
].join("\n");

// ---------------- scene 1: blueprint — 20 000 km ÷ 25 km/jour = 800+ jours = 2 ans+
const cal = (i) => { const c = i % 8, r = Math.floor(i / 8); return `<g class="cal" id="cal${i}" opacity=".18"><rect x="${150 + c * 100}" y="${1000 + r * 100}" width="80" height="80" rx="10" fill="#fff"/><rect x="${150 + c * 100}" y="${1000 + r * 100}" width="80" height="22" rx="6" fill="#f08a24"/></g>`; };
const bpSvg = `<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>
 <radialGradient id="bpg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#2a74c9"/><stop offset="1" stop-color="#0f3c7c"/></radialGradient>
 <pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse"><path d="M54 0 H0 V54" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2"/></pattern></defs>
<g id="bpcam" transform="translate(0,0) scale(1)">
 <rect x="-60" y="-60" width="1200" height="2040" fill="url(#bpg)"/><rect x="-60" y="-60" width="1200" height="2040" fill="url(#grid)"/>
 <g transform="translate(540,330) scale(1.8)">${pic.boot}</g>
 <text x="540" y="500" text-anchor="middle" font-family="IN" font-weight="700" font-size="60" fill="#fff">À PIED</text>
 <g id="bxD"><rect x="120" y="560" width="380" height="110" rx="10" fill="#f08a24" stroke="#fff" stroke-width="4"/><text x="310" y="636" text-anchor="middle" font-family="IN" font-weight="700" font-size="56" fill="#fff">20 000 km</text></g>
 <g id="bxJ"><rect x="580" y="560" width="380" height="110" rx="10" fill="#f08a24" stroke="#fff" stroke-width="4"/><text x="770" y="636" text-anchor="middle" font-family="IN" font-weight="700" font-size="56" fill="#fff">25 km / jour</text></g>
 <text id="bxDiv" x="540" y="636" text-anchor="middle" font-family="IN" font-weight="700" font-size="64" fill="#fff" opacity="0">÷</text>
 <text id="nJ" x="540" y="830" text-anchor="middle" font-family="IN" font-weight="700" font-size="104" fill="#ffd23a" opacity="0">800+ jours</text>
 <g id="gCal">${[...Array(24)].map((_, i) => cal(i)).join("")}</g>
 <text id="nA" x="540" y="1640" text-anchor="middle" font-family="IN" font-weight="700" font-size="150" fill="#ffd23a" opacity="0">2 ANS+</text>
</g></svg>`;

// ---------------- scene 2: walking vs flying (diagonal split)
const planeBig = `<g id="pl"><g transform="translate(830,820) scale(3.2)">${pic.plane}</g></g>`;
const cmpSvg = `<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs><clipPath id="cL"><path d="M-100 -100 H640 L440 2020 H-100 Z"/></clipPath><clipPath id="cR"><path d="M640 -100 H1200 V2020 H440 Z"/></clipPath></defs>
<g id="vcam" transform="translate(0,0) scale(1)">
 <g clip-path="url(#cL)"><rect x="-100" y="-100" width="1300" height="2200" fill="#f3d9b8"/><rect x="-100" y="1500" width="1300" height="600" fill="#c99a6b"/>
  <text x="270" y="520" text-anchor="middle" font-family="EBG" font-weight="700" font-size="84" fill="#5a3b1c">À pied</text>
  <g transform="translate(260,1250) scale(1.05)">${chibi("wL", { coat: "#2a7d6f", hair: "brown", hat: "beanie", propR: "sack" })}</g>
  <g id="tL" opacity="0"><rect x="120" y="640" width="290" height="110" rx="18" fill="#d8322f" stroke="#fff" stroke-width="6"/><text x="265" y="718" text-anchor="middle" font-family="IN" font-weight="700" font-size="64" fill="#fff">2 ans</text></g></g>
 <g clip-path="url(#cR)"><rect x="-100" y="-100" width="1300" height="2200" fill="#cfe3f5"/><rect x="-100" y="1500" width="1300" height="600" fill="#8fa9c4"/>
  <text x="820" y="520" text-anchor="middle" font-family="EBG" font-weight="700" font-size="84" fill="#1d3557">En avion</text>${planeBig}
  <g id="tR" opacity="0"><rect x="700" y="1060" width="250" height="110" rx="18" fill="#2b2b2b" stroke="#fff" stroke-width="6"/><text x="825" y="1138" text-anchor="middle" font-family="IN" font-weight="700" font-size="64" fill="#fff">8 h</text></g></g>
 <path d="M640 -100 L440 2020" stroke="#fff" stroke-width="12"/>
</g></svg>`;

// ================= GSAP timeline (DOM only)
const css = `
@font-face { font-family: IN; src: url(assets/fonts/Inter-700.woff2); font-weight: 700; }
@font-face { font-family: EBG; src: url(assets/fonts/EBGaramond-700.woff2); font-weight: 700; }
@font-face { font-family: PFI; src: url(assets/fonts/PlayfairDisplay-700-italic.woff2); font-style: italic; font-weight: 400 900; }
html, body { margin: 0; background: #0a1828; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #0a1828; }
#gl { position: absolute; inset: 0; width: 1080px; height: 1920px; }
#ovl { position: absolute; inset: 0; }
.anc { position: absolute; left: 0; top: 0; width: 0; height: 0; }
.anc > * { position: absolute; }
.bd { border-radius: 50%; background: #f1e9d8; box-shadow: 0 10px 24px rgba(0,0,0,.45), inset 0 -6px 0 rgba(0,0,0,.08); display: flex; align-items: center; justify-content: center; opacity: 0; }
.st { opacity: 0; filter: drop-shadow(0 8px 14px rgba(0,0,0,.4)); display: flex; align-items: center; justify-content: center; }
.pill { position: absolute; padding: 10px 22px; border-radius: 16px; color: #fff; font: 700 40px IN; white-space: nowrap; border: 4px solid #fff; box-shadow: 0 8px 20px rgba(0,0,0,.45); opacity: 0; }
.qm { position: absolute; color: #fff; font: 700 1em IN; text-shadow: 0 8px 18px rgba(0,0,0,.6); opacity: 0; transform-origin: 50% 80%; }
.cs { position: absolute; filter: drop-shadow(0 10px 14px rgba(0,0,0,.45)); }
.av { left: -55px; top: -110px; opacity: 0; filter: drop-shadow(0 8px 14px rgba(0,0,0,.5)); }
.scene { position: absolute; inset: 0; clip-path: circle(0% at 50% 45%); }
.scene svg { position: absolute; left: 0; top: 0; }
.cap { position: absolute; left: 60px; right: 60px; top: 1352px; text-align: center; color: #fff; font: 700 46px IN; letter-spacing: .2px; text-shadow: 0 3px 10px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.6); opacity: 0; }
#shake { position: absolute; inset: 0; }
`;
const helpers = fs.readFileSync(path.join(here, "helpers.js"), "utf8");
const legT = legs.map(([, , t0]) => +t0.toFixed(3));
const js = `
${helpers}
// hook — boots / boat / plane
pop("#bdBoot", w(11) - .1); pop("#bdBoat", w(14) - .1); pop("#stBoat", w(14) + .25, { from: 2.2, d: .25 }); shake(w(14) + .3);
pop("#bdPlane", w(16) - .1); pop("#stPlane", w(16) + .25, { from: 2.2, d: .25 }); shake(w(16) + .3);
["#bdBoot", "#bdBoat", "#stBoat", "#bdPlane", "#stPlane"].forEach((s, i) => out(s, 4.3 + i * .04));
// flags
flagIn("fFR", w(24) - .1); flagWave("fFR", w(24), 7.4); flagBlinks("fFR", w(24), 7.4); mouth("fFR", 0, 0); talk("fFR", w(24) + .1, .5); out("#fFR", 7.4);
flagIn("fRU", w(42) - .1); flagWave("fRU", w(42), 13.2); flagBlinks("fRU", w(42), 13.2); mouth("fRU", 0, 0); mouth("fRU", 3, w(47)); flagArm("fRU", w(47), 3); out("#fRU", 13.2);
// walker along the legs
const LT = ${JSON.stringify(legT)};
LT.forEach((t, k) => { show("#wk" + k, t); hide("#wk" + k, k < LT.length - 1 ? LT[k + 1] : 53.4); });
hide("#wk12", w(126) - .4); show("#wk12", w(130) + .3);
// Kolyma prisoners + -70 °C
[0, 1, 2].forEach((k) => { chIn("pr" + k, w(81) - .2 + k * .15); mouth("pr" + k, 2, w(81)); blinks("pr" + k, w(81), 27, k * .5); breathe("pr" + k, w(81) + .4, 26.9, 3, 1 + k * .1); });
pop("#bdTh", w(91) - .1); pop("#pillTh", w(92)); shake(w(92) + .1);
[0, 1, 2].forEach((k) => { mouth("pr" + k, 3, w(92) + k * .05); up("pr" + k, w(92), .12, -10, 0, "power2.out"); up("pr" + k, w(92) + .12, .3, 0, 0, "bounce.out"); });
[0, 1, 2].forEach((k) => out("#pr" + k, 26.9)); out("#bdTh", 26.9); out("#pillTh", 26.9);
// no more road
pop("#bdRoad", w(108) - .2); pop("#stRoad", w(108) + .15, { from: 2.2, d: .25 }); shake(w(108) + .2); out("#bdRoad", 32.3); out("#stRoad", 32.3);
// Bering
pop("#pillBer", w(122) - .1); out("#pillBer", 35.1); pop("#bdSnow", w(134) - .1); tl.to("#bdSnow", { rotation: 60, duration: 2.2, ease: "none" }, w(134)); out("#bdSnow", 40.5);
// Alaska / Canada flags
flagIn("fUS", w(149) - .1); flagWave("fUS", w(149), 43.7); flagBlinks("fUS", w(149), 43.7); mouth("fUS", 0, 0); out("#fUS", 43.7);
flagIn("fCA", w(163) - .1); flagWave("fCA", w(163), 47.5); flagBlinks("fCA", w(163), 47.5); mouth("fCA", 0, 0); flagArm("fCA", w(163) + .2, 3); out("#fCA", 47.5);
// arrival
pop("#stNyc", w(187), { from: 2.2, d: .25 }); out("#stNyc", 53.3);
// total
pop("#pillTot", w(192) - .1); out("#pillTot", 56.5);
// scene 1 — blueprint
sceneIn("#sc1", w(202) - .25); drift("#bpcam", w(202) - .25, w(219), "translate(-30,-40) scale(1.05)");
tl.from("#bxD", { opacity: 0, y: 20, duration: .3 }, w(202)); fade("#bxDiv", w(203) - .05, 1, .25); tl.from("#bxJ", { opacity: 0, y: 20, duration: .3 }, w(203));
fade("#nJ", w(210) - .1, 1, .3);
${[...Array(24)].map((_, i) => `tl.to("#cal${i}", { opacity: 1, duration: .1 }, w(212) + ${i} * .045);`).join(" ")}
fade("#nA", w(215) - .05, 1, .25); shake(w(215) + .1);
sceneOut("#sc1", w(219) - .2);
// scene 2 — walking vs flying
sceneIn("#sc2", w(219) - .1); drift("#vcam", w(219) - .1, w(229), "translate(-20,-30) scale(1.04)");
mouth("wL", 2, w(219)); blinks("wL", w(219), w(229)); walkLegs("wL", w(219), 1.6, .22, 6);
fade("#tL", w(220), 1, .25); fade("#tR", w(226) - .1, 1, .25); tl.fromTo("#pl", { x: -40, y: 20 }, { x: 40, y: -20, duration: 2.0, ease: "none" }, w(221));
sceneOut("#sc2", w(229) - .15);
// end — plane pill + hiker wondering
pop("#pillAtl", 64.3);
chIn("hk", w(229)); blinks("hk", w(229), D); mouth("hk", 3, w(233)); look("hk", w(233), 10);
[0, 1, 2].forEach((i) => pop("#q" + i, w(233) - .15 + i * .12, { origin: "50% 80%" }));
[0, 1, 2].forEach((i) => tl.to("#q" + i, { rotation: i % 2 ? 10 : -10, duration: .3, repeat: 1, yoyo: true, ease: "sine.inOut" }, w(233) + .3 + i * .1));
mouth("hk", 0, w(236)); talk("hk", w(236), .8); cheer("hk", w(240), 1.6);
`;

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=1080, height=1920">
<script src="assets/vendor/gsap.min.js"></script>
<script type="importmap">{ "imports": { "three": "./assets/vendor/three/build/three.module.js" } }</script>
<style>${css}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
  <div id="shake">
    <canvas id="gl" width="1080" height="1920"></canvas>
    <div id="ovl">
${overlays}
    </div>
  </div>
  <div class="scene" id="sc1">${bpSvg}</div>
  <div class="scene" id="sc2">${cmpSvg}</div>
${capHTML}
  <audio id="mix" class="clip" data-start="0" data-duration="${DUR}" src="assets/audio/mix.wav"></audio>
</div>
<script>
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["globe"] = new Promise((r) => (window.__globeReady = r));
const W = ${JSON.stringify(words.map((x) => x[0]))};
const w = (i) => W[i];
const D = ${DUR};
const tl = gsap.timeline({ paused: true });
${js}
flush();
document.querySelectorAll(".cap").forEach((c) => { const s = +c.dataset.s, e = +c.dataset.e; tl.set(c, { opacity: 1 }, s); tl.set(c, { opacity: 0 }, e - 0.02); });
tl.set({}, {}, D);
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
</script>
<script type="module">
import { createGlobe } from "./assets/globe.js";
const EP = ${JSON.stringify(EP)};
await Promise.all([document.fonts.load("700 40px EBG"), document.fonts.load("italic 700 40px PFI"), document.fonts.load("700 40px IN")]);
const G = await createGlobe({ canvas: document.getElementById("gl"), EP });
window.__globe = G;
window.addEventListener("hf-seek", (e) => G.renderAt(e.detail.time));
G.renderAt(window.__hfThreeTime || 0);
window.__globeReady();
</script>
</body></html>`;
fs.writeFileSync(path.join(root, "index.html"), html);
const camT = [1.3, 3.7, 5.6, 9.0, 10.4, 12.2, 13.6, 15.2, 16.8, 18.4, 19.9, 26.8, 28.2, 32.0, 34.9, 36.7, 40.3, 42.0, 44.0, 45.6, 47.3, 49.2, 52.8, 61.3];
fs.writeFileSync(path.join(here, "camtimes.json"), JSON.stringify(camT));
console.log("ok dur", DUR, "caps", caps.length, "html KB", (html.length / 1024) | 0);
