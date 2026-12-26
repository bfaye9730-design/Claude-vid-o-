const KANAC = ["#ff5f9e", "#5b8cff", "#ff9a2a", "#2fae6a", "#9a6cf0", "#ff6a4a"];
function drawCard(g, cx, cy, spec, t) {
  const W2 = 460, H2 = 470, x = -W2 / 2, y = -H2 / 2;
  const [kind, a, b] = spec;
  const txt = (s, X, Y, size, col, maxW = 420) => { g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width; if (w > maxW) g.font = `900 ${size * maxW / w}px ${FONT}`; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, X, Y); };
  if (kind === "em") {
    cardBase(g, x, y, W2, H2); g.fillStyle = TH === 2 ? "#fff0d2" : "#e6eaff"; g.beginPath(); g.arc(0, -55, 150, 0, 7); g.fill();
    emoji(g, a, 0, -50 + Math.sin(t * 7) * 6, 200); txt(b, 0, 160, 84, "#2b2b2b");
  } else if (kind === "kana") {
    const c = KANAC[b]; g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(12, 16, 225, 240, 0, 0, 7); g.fill();
    g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 225, 240, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-26, 262); g.lineTo(26, 262); g.lineTo(0, 232); g.fill();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(-110, -120, 34, 60, 0.6, 0, 7); g.fill(); bigText(g, a, 0, 10, 270, "#fff", "rgba(0,0,0,0.28)");
  } else if (kind === "month") {
    cardBase(g, x, y, W2, H2, "誕生月", "#8e63d6"); txt(`${a}月`, 0, 50, 180, "#2b2b2b"); emoji(g, b, 0, 180, 76);
  } else if (kind === "name") {
    cardBase(g, x - 10, y - 30, W2 + 20, H2 + 70, `${spec[4]}月`, "#d4252a"); g.strokeStyle = "#e0a92e"; g.lineWidth = 6; rr(g, x + 8, y + 108, W2 - 16, H2 - 88, 18); g.stroke();
    emoji(g, spec[3], 0, -60, 110); txt(a, 0, 75, 165, "#1c1c1c"); txt(b, 0, 200, 62, "#d4252a");
  }
}
