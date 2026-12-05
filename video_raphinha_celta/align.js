// node align.js voice.wav script.txt out.json  — alignement gratuit mots/voix (pauses + syllabes, DP)
const fs = require('fs'); const { spawnSync } = require('child_process');
const [, , WAV, TXT, OUT] = process.argv;
const words = fs.readFileSync(TXT, 'utf8').trim().split(/\s+/);
const syl = (w) => { const s = w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ0-9]/g, '');
  const v = (s.match(/[aeiouy]+/g) || []).length || 1; return v + 0.12 * s.length; };
const W = words.map(syl);
const punct = words.map((w) => /[.!:]$|\.\.\.$/.test(w) ? 2 : /,$/.test(w) ? 1 : 0);
const dur = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', WAV], { encoding: 'utf8' }).stdout;
const r = spawnSync('ffmpeg', ['-i', WAV, '-af', 'silencedetect=noise=-30dB:d=0.035', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const st = [...r.matchAll(/silence_start: (-?[0-9.]+)/g)].map((m) => +m[1]), en = [...r.matchAll(/silence_end: ([0-9.]+)/g)].map((m) => +m[1]);
let gaps = st.map((s, i) => [Math.max(0, s), en[i] ?? dur]);
const t0 = gaps.length && gaps[0][0] < 0.02 ? gaps.shift()[1] : 0;
const tEnd = gaps.length && gaps[gaps.length - 1][1] > dur - 0.02 ? gaps.pop()[0] : dur;
// anchors: 0 = start, gaps..., last = end. Each anchor has [a,b] (speech ends at a, resumes at b)
const A = [[t0, t0], ...gaps, [tEnd, tEnd]];
const speech = (j1, j2) => { let s = A[j2][0] - A[j1][1]; for (let j = j1 + 1; j < j2; j++) s -= 0; return s; };
const N = words.length, M = A.length;
const cumW = [0]; W.forEach((w) => cumW.push(cumW[cumW.length - 1] + w));
let totalSpeech = (tEnd - t0) - gaps.reduce((a, [x, y]) => a + (y - x), 0);
const rate = totalSpeech / cumW[N];
const INF = 1e18; const dp = Array.from({ length: M }, () => new Float64Array(N + 1).fill(INF)); const bk = Array.from({ length: M }, () => new Array(N + 1));
dp[0][0] = 0;
for (let j = 1; j < M; j++) for (let k = 1; k <= N; k++) {
  if (j === M - 1 && k !== N) continue;
  const gapLen = j < M - 1 ? A[j][1] - A[j][0] : 0;
  const pb = k < N ? punct[k - 1] : 0;
  const bonus = j < M - 1 ? (pb === 2 ? -1.5 : pb === 1 ? -0.8 : 0) - Math.min(gapLen, 0.4) * (pb ? 4 : 0) : 0;
  for (let jp = Math.max(0, j - 12); jp < j; jp++) for (let kp = Math.max(0, k - 14); kp < k; kp++) {
    if (dp[jp][kp] >= INF) continue;
    let act = A[j][0] - A[jp][1]; let skipped = 0;
    for (let q = jp + 1; q < j; q++) { const g = A[q][1] - A[q][0]; act -= g; skipped += (g / 0.06) ** 2; }
    const exp = rate * (cumW[k] - cumW[kp]);
    let c = ((act - exp) / (0.08 + 0.2 * exp)) ** 2 + 0.6 * skipped;
    for (let q = kp; q < k - 1; q++) if (punct[q] === 2) c += 3; else if (punct[q] === 1) c += 1;
    const v = dp[jp][kp] + c + bonus;
    if (v < dp[j][k]) { dp[j][k] = v; bk[j][k] = [jp, kp]; }
  }
}
let j = M - 1, k = N; const spans = [];
while (j > 0) { const [jp, kp] = bk[j][k]; spans.unshift([jp, j, kp, k]); j = jp; k = kp; }
const out = [];
for (const [jp, jj, kp, kk] of spans) {
  // speech pieces between anchors jp..jj (skipping inner gaps)
  const pieces = []; let s = A[jp][1];
  for (let q = jp + 1; q < jj; q++) { pieces.push([s, A[q][0]]); s = A[q][1]; } pieces.push([s, A[jj][0]]);
  const tot = pieces.reduce((a, [x, y]) => a + y - x, 0); const toT = (x) => { for (const [a, b] of pieces) { if (x <= b - a) return a + x; x -= b - a; } return pieces[pieces.length - 1][1]; };
  const wsum = cumW[kk] - cumW[kp]; let acc = 0;
  for (let i = kp; i < kk; i++) { const a = toT(tot * acc / wsum); acc += W[i]; out.push({ w: words[i], start: +a.toFixed(3), end: +toT(tot * acc / wsum).toFixed(3) }); }
}
fs.writeFileSync(OUT, JSON.stringify(out));
console.log(out.length, 'mots alignés, ancres', spans.length, 'rate', rate.toFixed(3));
