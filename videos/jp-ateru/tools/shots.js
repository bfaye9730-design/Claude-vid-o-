const kidShot = (t0, kid, text) => S(t0, 42, kidCam(kid, 3.6, (kid % 5 - 2) * 0.12), (lt, d, t) => { crowd(t); clearFront(kid); return [{ who: KIDS[kid], at: 0.1, text, size: 48, up: 1.3, dx: 220 }]; });
const nextOuch = () => OUCH[ouch++ % OUCH.length];
for (const l of LINES) {
  const k = l.k, s = l.s;
  if (k === "hook") {
    S(0, 48, BOARD_WIDE, (lt, d, t) => crowd(t, "nervous"));
    const tq = At("hook", TH === 4 ? "中国" : "即") - 0.1;
    S(tq, 40, hostCam(3.4, 3.0, 0.05, 0.1), (lt, d, t) => { hostPose(t, TH === 4 ? "sparkle" : "smirk", true, "point", lt); crowd(t, "nervous"); });
  } else if (ITEM_LINES.includes(k)) {
    const cards = CARDLIST.filter((c) => c.k === k);
    cards.forEach((c, j) => S(c.t - 0.08, j % 2 ? 46 : 40, CU[cuI++ % CU.length], (lt, d, t) => crowd(t, TH === 4 ? "idle" : "nervous")));
    if (TH === 4) kidShot(items(k)[2].s - 0.05, MKIDS[k][0], SAY[k]);
    else {
      const last = [...cards].reverse().find((c) => c.elim.length), nx = cards[last.j + 1];
      if (!nx) kidShot(last.stamp + 0.25, last.elim[0], nextOuch());
      else if (nx.t - last.stamp > 0.95) { kidShot(last.stamp + 0.2, last.elim[0], nextOuch()); }
    }
  } else if (["k1", "k2", "alive", "joke"].includes(k)) {
    S(s - 0.1, 42, hostCam(3.6, 3.1, k === "alive" ? 0.3 : 0.15), (lt, d, t) => { hostPose(t, k === "alive" || k === "joke" ? "smirk" : "happy", t < l.v, k === "joke" ? "point" : "open", lt); crowd(t, k === "alive" ? "nervous" : "idle"); });
    if (k !== "k2" && l.e - s > 2.2) { const g = groupsOf(l).slice(-1)[0]; if (g.s - s > 0.8) S(g.s - 0.1, 48, k === "joke" ? CROWD_MED : CROWD_WIDE, (lt, d, t) => crowd(t, k === "joke" ? "relief" : "nervous")); }
  } else if (k === "sub") {
    S(s - 0.1, 44, hostCam(4.6, 4.0, 0.35, -0.6), (lt, d, t) => { hostPose(t, "squint", true, "point", lt); crowd(t, "nervous"); });
    S(At("sub", TH === 4 ? "名前" : TH === 2 ? "デザート" : "アウト") - 0.15, 40, boardCU(7.0, 6.2), (lt, d, t) => crowd(t, "nervous"));
  } else if (k === "life") {
    if (TH === 4) S(s - 0.1, 40, boardCU(7.2, 6.3), (lt, d, t) => crowd(t, "phone"));
    else {
      S(s - 0.1, 44, hostCam(4.4, 3.9, 0.4, 0.3), (lt, d, t) => { hostPose(t, "sparkle", true, "up"); crowd(t, "relief"); return [{ who: host, at: At("life", "ライフ") - s + 0.05, text: "+1 ライフ ❤", size: 48 }]; });
      S(At("life", "3秒") - 0.12, 40, boardCU(7.2, 6.3), (lt, d, t) => crowd(t, "phone"));
    }
  } else if (k === "cnt") {
    S(At("cnt", "いち") - 0.12, 40, boardCU(6.6, 6.1, 0.3, 0.1), (lt, d, t) => crowd(t, "phone"));
    S(At("cnt", "に") - 0.1, 46, boardMed(-0.8, -0.2), (lt, d, t) => crowd(t, "phone"));
    S(At("cnt", "さん") - 0.1, 38, boardCU(6.2, 5.6), (lt, d, t) => crowd(t, "phone"));
  } else if (k === "thx") {
    S(s - 0.1, 42, hostCam(3.6, 3.3, 0.2), (lt, d, t) => { hostPose(t, "happy", true, "wave", lt); crowd(t, "cheer"); });
  } else if (k === "share") {
    S(s - 0.1, 40, boardCU(6.6, 6.0), (lt, d, t) => crowd(t, "phone"));
    S(s + 1.0, 36, C([0.4, 12.6, 4.8], [0.4, 12.6, -11.4], [0.4, 12.6, 4.1], [0.4, 12.6, -11.4]), (lt, d, t) => crowd(t, "phone"));
    S(outAt("share") + 0.1, 48, CROWD_WIDE, (lt, d, t) => { crowd(t); return [{ who: KIDS[2], at: 0.2, text: "LINEだった…", size: 42, up: 1.3 }]; });
  } else if (RULES[k] || k === "still") {
    S(s - 0.1, 40, boardCU(7.0, 6.2), (lt, d, t) => crowd(t, k === "still" && TH === 1 ? "nervous" : "phone"));
    if (TH === 4) S(At("still", "お誕生日") - 0.1, 46, CROWD_WIDE, (lt, d, t) => { crowd(t, "cheer"); REF.confettiOn = true; REF.confT = lt + 1.5; return [{ who: KIDS[7], at: 0.2, text: "おめでとう！🎉", size: 46, up: 1.3 }]; });
    else {
      const o = outAt(k);
      if (o - s > 2.7) { const g = groupsOf(l)[1]; S(g.s - 0.1, 38, boardCU(6.4, 5.7, 0.3, 0), (lt, d, t) => crowd(t, "nervous")); }
      if (RULES[k]) kidShot(o + 0.15, RULES[k][0], nextOuch());
    }
  } else if (k === "leg") {
    S(s - 0.1, 44, kidCam(0, 4.2, -0.1), (lt, d, t) => { crowd(t, "cheer"); return [{ who: KIDS[0], at: 0.15, text: "残った！", size: 52, up: 1.5 }]; });
    S(At("leg", "生き残") - 0.1, 44, BOARD_WIDE, (lt, d, t) => crowd(t, "cheer"));
  } else if (k === "friend") {
    S(s - 0.1, 40, hostCam(3.4, 2.9, 0.1, 0.15), (lt, d, t) => { hostPose(t, "sparkle", true, "point", lt); crowd(t, "cheer"); return [{ who: host, at: 0.5, text: { 1: "親友に送って！📩", 2: "親友に送って！📩", 3: "親友に送って！📩", 4: "親友は何月？" }[TH], size: 46 }]; });
    S(At("friend", { 1: "今して", 2: "好きな", 3: "最初", 4: "新しい" }[TH]) - 0.1, 40, boardCU(7.0, 6.2), (lt, d, t) => crowd(t, "cheer"));
  } else if (k === "cmt") {
    S(s - 0.1, 40, boardCU(6.8, 6.0), (lt, d, t) => crowd(t, "phone"));
  } else if (k === "cta") {
    S(s - 0.1, 40, boardCU(7.4, 6.6), (lt, d, t) => crowd(t, "cheer"));
    S(s + 1.35, 48, C([-8.4, 6.0, 12.6], [-6.6, 3.6, -4], [-6.6, 7.6, 18], [-3.6, 4.8, -5]), (lt, d, t) => { hostPose(t, "happy", t < l.v, "wave", lt); crowd(t, "cheer"); REF.confettiOn = true; REF.confT = lt; });
  }
}
function groupsOf(l) { const o = []; for (const m of l.t.matchAll(/[^、。！？…]+[、。！？…]*/g)) o.push({ s: l.c[m.index], text: m[0] }); return o; }
