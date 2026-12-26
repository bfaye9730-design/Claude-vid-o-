  if (t < HOOK_END) {} else if (TH !== 4) drawPlayers(g, t);
  else { g.fillStyle = "rgba(0,0,0,0.35)"; rr(g, 40, 128, 640, 70, 35); g.fill(); for (let i = 0; i < 12; i++) { const k = `m${i + 1}`, on = t >= Ls(k) - 0.1, x = 82 + i * 50.5; g.fillStyle = on ? "#ffd45a" : "rgba(255,255,255,0.18)"; g.beginPath(); g.arc(x, 163, 22, 0, 7); g.fill(); g.fillStyle = on ? "#8a1a10" : "rgba(255,255,255,0.6)"; g.font = `900 25px ${FONT}`; g.fillText(String(i + 1), x, 165); } }
  const cx = w / 2, cy = 530;
  const cur = (() => { let k = null; for (const l of LINES) if (t >= l.s - 0.12) k = l.k; return k || "hook"; })();
  const lt = t - Ls(cur), pop = (t0, dd = 0.3) => eout(clamp((t - t0) / dd, 0, 1));
  const with_ = (x, y, s, fn) => { if (s <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); fn(); g.restore(); };
  const foot = (txt, col = "#fff", size = 70) => fitText(g, txt, cx, 810, size, 660, col, STROKE);
  const ruleStamp = (y = cy - 40, s = 0.85) => { const tOut = outAt(cur) - 0.25; if (t > tOut) stampX(g, cx, y, t - tOut, s, false); };
  let lastCard = null, prevCard = null; for (const c of CARDLIST) if (t >= c.t) { prevCard = lastCard; lastCard = c; }
  if (ITEM_LINES.includes(cur) || (lastCard && ["k1", "k2", "alive"].includes(cur))) { drawItemCard(g, cx, cy - 10, t, lastCard, prevCard); }
  else if (cur === "hook") {
    with_(cx, cy - 20, 0.85 + 0.15 * pop(0, 0.4), () => {
      if (TH === 1) { emoji(g, "👀", 0, -30 + Math.sin(t * 5) * 8, 300); bigText(g, "？", 210, -150, 130, "#ffd84d", STROKE); }
      if (TH === 2) ["🍜", "🍣", "🍛", "🍕", "🥟", "🍗"].forEach((e, i) => { const a = i / 6 * 6.283 + t * 0.7; emoji(g, e, Math.cos(a) * 200, Math.sin(a) * 200, 120); });
      if (TH === 3) { with_(-120, -10, 0.72, () => drawCard(g, 0, 0, ["kana", "？", 0], t)); with_(140, 40, 0.68, () => drawCard(g, 0, 0, ["month", "？", "🎂"], t)); }
      if (TH === 4) { with_(0, -20, 0.88, () => drawCard(g, 0, 0, ["name", "？？", "あなたの名前", "🏮", "？"], t)); }
      if (TH === 2) bigText(g, "？", 0, 0, 200, "#fff", STROKE);
    });
    foot(TH === 4 ? "何月生まれ？" : "当てたら即アウト！");
  }
  else if (cur === "sub") {
    const u = pop(Ls("sub"));
    subButton(g, cx, cy - 40, 0.95 * u, false); bell(g, cx + 210, cy - 210, 0.9 * u, t);
    if (TH === 2 && t > At("sub", "デザート") - 0.1) { emoji(g, "🍰", cx, cy + 210, 190); const k = t - At("sub", "抜き"); if (k > 0) stampX(g, cx, cy + 210, k, 0.6, false); }
    else if (TH === 4 && t > At("sub", "名前") - 0.1) { bigText(g, "名前なし！", cx, cy + 180, 110, "#ffd84d", "#8a1a10"); }
    else bigText(g, "登録してる？", cx, cy + 150, 78, "#fff", STROKE);
  }
  else if (cur === "life") {
    const tl = TH === 4 ? Ls("life") : At("life", "ライフ") - 0.1, ts = At("life", "3秒") - 0.1;
    if (t < ts) { with_(cx, cy - 40, pop(tl), () => { g.fillStyle = "#ff3b5c"; heartPath(g, 0, 40, 330); g.fill(); bigText(g, "+1", 0, -20, 150, "#fff", "#a01030"); }); foot("ライフ", "#fff", 80); }
    else { with_(cx, cy - 40, 0.9 * pop(ts), () => {
      g.fillStyle = "#ddd"; rr(g, -30, -260, 60, 50, 10); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -20, 200, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = "#bbb"; g.stroke();
      g.fillStyle = "#333"; for (let k = 0; k < 12; k++) { g.save(); g.translate(0, -20); g.rotate((k / 12) * Math.PI * 2); g.fillRect(-4, -180, 8, 26); g.restore(); }
      const a = (t - ts) * 2.5; g.strokeStyle = "#e8463c"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -20); g.lineTo(Math.sin(a) * 150, -20 - Math.cos(a) * 150); g.stroke(); });
      foot("3秒！", "#fff", 90); }
  }
  else if (cur === "cnt") {
    const marks = [At("cnt", "いち"), At("cnt", "に"), At("cnt", "さん")];
    let n = 0; for (const m of marks) if (t >= m - 0.08) n++; n = Math.max(n, 1);
    const k = t - (marks[n - 1] - 0.08), prog = clamp((t - marks[0]) / 3, 0, 1);
    g.lineWidth = 34; g.strokeStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.arc(cx, cy - 40, 180, 0, 7); g.stroke();
    g.strokeStyle = "#ffd84d"; g.lineCap = "round"; g.beginPath(); g.arc(cx, cy - 40, 180, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2); g.stroke();
    with_(cx, cy - 40, 1.3 - 0.3 * eout(clamp(k / 0.2, 0, 1)), () => bigText(g, String(n), 0, 0, 210, "#fff", STROKE));
    subButton(g, cx, 800, 0.7, false);
  }
  else if (cur === "thx") {
    with_(cx, cy - 60, pop(Ls("thx")), () => { g.fillStyle = "#ff3b5c"; heartPath(g, 0, 40, 300); g.fill(); });
    bigText(g, "ありがとう！", cx, cy + 170, 84, "#fff", STROKE); subButton(g, cx, 800, 0.7, true);
  }
  else if (cur === "bat") drawPhone(g, t, "bat", Ls("bat"));
  else if (cur === "bday" && TH === 1) {
    if (t < At("bday", "1月") - 0.1) { with_(cx, cy - 40, pop(Ls("bday")), () => emoji(g, "🎂", 0, 0, 300)); foot("次は誕生日！"); }
    else { ["1月", "5月", "9月"].forEach((m, i) => with_(cx - 215 + i * 215, cy - 30, pop(At("bday", m) - 0.08, 0.2), () => { cardBase(g, -95, -130, 190, 250); g.fillStyle = "#e8463c"; g.font = `900 80px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(m, 0, 40); emoji(g, ["🎍", "🎏", "🎑"][i], 0, -65, 80); })); foot("この月＝アウト"); ruleStamp(); }
  }
  else if (cur === "summer" || cur === "winter") {
    const sm0 = cur === "summer", tf = At(cur, sm0 ? "かき氷" : "おでん") - 0.1;
    if (t < tf) { with_(cx, cy - 40, pop(Ls(cur)), () => { emoji(g, sm0 ? "🌻" : "⛄", 0, 0, 270); }); foot(sm0 ? "6月・7月・8月" : "12月・1月・2月"); }
    else { with_(cx, cy - 30, pop(tf), () => drawCard(g, 0, 0, ["em", sm0 ? "🍧" : "🍢", sm0 ? "かき氷" : "おでん"], t)); foot(sm0 ? "夏生まれ＝アウト" : "冬生まれ＝アウト"); ruleStamp(cy - 20); }
  }
  else if (cur === "fridge") {
    const op = eio(clamp((lt - 0.7) / 0.5, 0, 1)), tm = At("fridge", "マヨ") - 0.1;
    g.fillStyle = "#0d0d12"; rr(g, 205, 225, 330, 520, 30); g.fill(); g.fillStyle = "#e9f6ff"; rr(g, 215, 235, 310, 500, 24); g.fill();
    g.fillStyle = "#b8d4e6"; for (const y of [385, 545]) g.fillRect(215, y, 310, 12);
    emoji(g, "🥬", 285, 340, 78); emoji(g, "🥚", 370, 345, 70); emoji(g, "🥛", 455, 338, 80); emoji(g, "🍅", 285, 502, 74); emoji(g, "🧀", 460, 502, 74); emoji(g, "🍎", 280, 665, 80); emoji(g, "🍇", 465, 660, 80);
    with_(370, 620, t > tm ? 1 + 0.35 * pop(tm) + 0.04 * Math.sin(t * 9) : 0.9, () => { g.fillStyle = "#e52b2b"; rr(g, -17, -128, 34, 34, 8); g.fill(); g.fillStyle = "#fff3b8"; g.beginPath(); g.moveTo(-18, -94); g.quadraticCurveTo(-54, -60, -52, 0); g.lineTo(-46, 88); g.quadraticCurveTo(0, 104, 46, 88); g.lineTo(52, 0); g.quadraticCurveTo(54, -60, 18, -94); g.fill(); g.strokeStyle = "#e0c860"; g.lineWidth = 4; g.stroke(); g.fillStyle = "#e52b2b"; rr(g, -44, -22, 88, 58, 8); g.fill(); g.fillStyle = "#fff"; g.font = `900 34px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("マヨ", 0, 8); });
    if (op < 1) { g.fillStyle = "#e2402f"; rr(g, 205, 225, 330 * (1 - op) + 24, 520, 24); g.fill(); g.fillStyle = "#fff"; rr(g, 205 + 290 * (1 - op), 420, 14, 130, 7); g.fill(); }
    foot("マヨネーズ＝アウト"); ruleStamp(cy - 30, 0.85);
  }
  else if (cur === "bday" && TH === 3) {
    const u = pop(Ls("bday")), t2 = At("bday", "足して") + 0.25, t3 = At("bday", "20") - 0.1;
    with_(cx - 160, cy - 110, 0.55 * u, () => { cardBase(g, -190, -190, 380, 380, "月", "#8e63d6"); bigText(g, "8", 0, 50, 200, "#2b2b2b", "#fff"); }); with_(cx + 160, cy - 110, 0.55 * u, () => { cardBase(g, -190, -190, 380, 380, "日", "#ff5f9e"); bigText(g, "15", 0, 50, 200, "#2b2b2b", "#fff"); });
    bigText(g, "+", cx, cy - 100, 110, "#ffd84d", STROKE); with_(cx, cy + 110, pop(t2), () => bigText(g, "= 23", 0, 0, 170, "#fff", STROKE)); if (t > t3) foot("20より大きい＝アウト"); ruleStamp(cy - 60);
  }
  else if (cur === "count") {
    [..."あゆみ"].forEach((c, i) => { const t0 = Ls("count") + 0.35 + i * 0.42; with_(cx - 210 + i * 210, cy - 60, pop(t0, 0.2), () => { g.fillStyle = KANAC[i]; rr(g, -92, -110, 184, 220, 30); g.fill(); bigText(g, c, 0, 0, 140, "#fff", "rgba(0,0,0,0.25)"); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 165, 38, 0, 7); g.fill(); g.fillStyle = "#222"; g.font = `900 46px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), 0, 168); }); });
    foot("3文字＝アウト"); ruleStamp(cy - 40);
  }
  else if (cur === "still") {
    if (TH === 1) { const tm = At("still", "いま") - 0.1; if (t < tm) { with_(cx, cy - 40, pop(Ls("still")), () => { emoji(g, "🤫", 0, 0, 290); }); g.fillStyle = "rgba(0,0,0,0.4)"; rr(g, 100, 740, 520, 36, 18); g.fill(); g.fillStyle = "#ffd84d"; rr(g, 100, 740, Math.max(36, 520 * (1 - clamp(lt / (tm - Ls("still")), 0, 1))), 36, 18); g.fill(); fitText(g, "動かないで！", cx, 850, 78, 660, "#fff", STROKE); } else { with_(cx, cy - 40, pop(tm), () => emoji(g, "🫵", 0, 0, 290)); foot("動いたらアウト"); ruleStamp(); } }
    if (TH === 2) { with_(cx, cy - 40, pop(Ls("still")), () => { emoji(g, "🥢", -90, -20, 230); g.save(); g.translate(120, 20); g.scale(-1, 1); emoji(g, "✋", 0, 0, 220); g.restore(); }); foot("左きき＝アウト"); ruleStamp(); }
    if (TH === 3) { [..."〇〇こ"].forEach((c, i) => with_(cx - 210 + i * 210, cy - 40, pop(Ls("still") + i * 0.15) * (i === 2 ? 1 + 0.06 * Math.sin(t * 9) : 0.9), () => { g.fillStyle = i === 2 ? "#ff5f9e" : "rgba(255,255,255,0.3)"; rr(g, -95, -115, 190, 230, 30); g.fill(); bigText(g, c, 0, 0, 140, "#fff", "rgba(0,0,0,0.25)"); })); foot("最後が「こ」＝アウト"); ruleStamp(cy - 20); }
    if (TH === 4) { const tl = At("still", "とって") - 0.1; with_(cx, cy - 60, pop(Ls("still")), () => { emoji(g, "🎂", 0, 0, 280); if (t > tl) { emoji(g, "🎉", -220, -140, 120); emoji(g, "🎊", 220, -140, 120); } }); bigText(g, t > tl ? "ラッキー！" : "今月が誕生日？", cx, 780, t > tl ? 110 : 76, "#ffd84d", "#8a1a10"); }
  }
  else if (cur === "joke") { with_(cx, cy - 40, pop(Ls("joke")), () => emoji(g, "😜", 0, 0, 290)); foot(TH === 1 ? "うそだよ！" : "まだ早い！", "#ffd84d", 90); }
  else if (cur === "share") drawPhone(g, t, "share", Ls("share") + 0.1);
  else if (cur === "leg") {
    const tw = At("leg", "生き残") - 0.1;
    if (t < tw) { with_(cx, cy - 40, pop(Ls("leg")), () => bigText(g, `残り${alive(t)}人`, 0, 0, 150, "#ffd84d", STROKE)); }
    else {
      with_(cx, cy - 50, 0.9 * pop(tw, 0.4), () => {
      g.fillStyle = "rgba(255,240,180,0.25)"; g.beginPath(); g.arc(0, 0, 230, 0, 7); g.fill();
      const gold = g.createLinearGradient(-120, -150, 120, 150); gold.addColorStop(0, "#fff2a0"); gold.addColorStop(0.5, "#ffc42e"); gold.addColorStop(1, "#c98a00");
      g.fillStyle = gold; g.beginPath(); g.moveTo(-120, -150); g.lineTo(120, -150); g.quadraticCurveTo(120, 40, 0, 60); g.quadraticCurveTo(-120, 40, -120, -150); g.fill();
      g.lineWidth = 22; g.strokeStyle = "#ffc42e"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 120, -80, 50, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5, s < 0); g.stroke(); }
      g.fillStyle = gold; g.fillRect(-26, 55, 52, 70); rr(g, -100, 120, 200, 46, 10); g.fill();
      bigText(g, String(alive(t)), 0, -60, 120, "#fff", "#a86b00"); });
      bigText(g, "伝説！", cx, 780, 100, "#ffd84d", "#a83a10");
    }
  }
  else if (cur === "friend") {
    with_(cx, cy - 40, pop(Ls("friend")), () => { if (TH === 4) { emoji(g, "🧑", -150, 0, 200); emoji(g, "👧", 150, 0, 200); emoji(g, "🏮", 0, -170, 120); } else { emoji(g, { 1: "🍕", 2: "🍱", 3: "🎂" }[TH], 0, 0, 260); emoji(g, "😊", -230, -140, 100); emoji(g, "🤝", 230, -140, 100); } });
    foot({ 1: "ピザおごり！", 2: "ごはんおごり！", 3: "ケーキおごり！", 4: "新しい名前で呼んで！" }[TH], "#fff", 80);
  }
  else if (cur === "cmt") {
    with_(cx, cy - 120, pop(Ls("cmt")), () => emoji(g, "💬", 0, 0, 230));
    const msg = { 1: "ベッド・5月2日！", 2: "ラーメン・5月2日！", 3: "「あ」・5月2日！", 4: "私は桃花！" }[TH];
    const n = Math.floor(clamp((lt - 0.4) / 1.2, 0, 1) * [...msg].length);
    g.fillStyle = "#fff"; rr(g, 80, cy + 80, 560, 96, 48); g.fill();
    g.fillStyle = "#222"; g.font = `800 46px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText([...msg].slice(0, n).join("") + (Math.floor(t * 3) % 2 ? "|" : ""), 120, cy + 128);
    foot("コメントしてね！");
  }
  else if (cur === "cta") {
    const u = pop(Ls("cta")), done = t > Ls("cta") + 1.1;
    subButton(g, cx, cy - 60, (1 + 0.04 * Math.sin(t * 8)) * u, done); bell(g, cx, cy - 260, 0.9 * u, t);
    fitText(g, { 1: "次はあなた！", 2: "次はスイーツ！", 3: "次は一番に当てる！", 4: "次は英語の名前！" }[TH], cx, cy + 150, 84, 660, "#ffd84d", STROKE);
    hand(g, cx + 120, cy - 30 + (done ? 0 : 40 * (1 - clamp((lt - 0.4) / 0.5, 0, 1))), 1.3, clamp((lt - 0.9) / 0.3, 0, 1));
  }
