// node mkwords.js stt.json  -> words.json   (Annexe B, adaptée à l'allemand)
// stt.json = {"segments":[{text,start,end},...]} renvoyé par speech_to_text
const fs = require('fs');
const { BLOCKS } = require('./config.js');
const segs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).segments;
// À ADAPTER à chaque vidéo : nombres écrits en chiffres par la transcription -> mots du script
const SPLIT = { '80': ['achtzig'], '3:0': ['drei', 'zu', 'null'], '3': ['drei'], '0': ['zu', 'null'], '14': ['vierzehn'], '11': ['elf'] };
// Mots ajoutés par la transcription à supprimer : [mot, mot précédent, mot suivant]
const DROP = [];
const norm = (w) => (w || '').toLowerCase().replace('raphinha', 'rafinha').replace(/[¡!¿?.,;:…"«»\-–]/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '');
const out = [];
for (let i = 0; i < segs.length; i++) {
  const s = segs[i];
  // un segment peut contenir plusieurs mots : on répartit le temps
  const toks = s.text.trim().split(/\s+/).filter(Boolean);
  const expanded = [];
  toks.forEach((t) => { const k = t.replace(/[.,!?…:]+$/, ''); if (SPLIT[k]) expanded.push(...SPLIT[k]); else expanded.push(t); });
  const d = (s.end - s.start) / Math.max(1, expanded.length);
  expanded.forEach((w, k) => {
    if (DROP.some(([x]) => norm(x) === norm(w))) return;
    out.push({ w, start: s.start + k * d, end: s.start + (k + 1) * d });
  });
}
fs.writeFileSync('words.json', JSON.stringify(out));
const script = BLOCKS.map((b) => b.text).join(' ').split(/\s+/);
console.log(out.length, 'mots (script:', script.length + ')');
let diff = 0;
for (let i = 0; i < Math.max(script.length, out.length); i++) {
  if (norm(script[i]) !== norm(out[i] && out[i].w)) { diff++; if (diff < 15) console.log('  diff', i, script[i], '<>', out[i] && out[i].w); }
}
console.log(diff ? diff + ' différences' : 'AUCUNE différence');
