const CARDS = {
  1: { d1: [["em", "🛏️", "ゴロゴロ", [10]], ["em", "📱", "片手スマホ", [4]], ["em", "🚽", "トイレ", [12]]], d2: [["em", "📚", "本当は勉強", [1]], ["em", "🍿", "食べながら", [14]], ["em", "🙉", "聞くフリ", [7]]], d3: [["em", "🦵", "足を組んでる", []], ["em", "🫣", "こっそり", [3]], ["em", "😏", "ニヤッ", [11]]], d4: [["em", "🥱", "パジャマ", [9]], ["em", "📝", "宿題まだ", []]] },
  2: { d1: [["em", "🍜", "ラーメン", [10, 4]], ["em", "🍣", "お寿司", []], ["em", "🍛", "カレー", [12]]], d2: [["em", "🥩", "焼肉", [1]], ["em", "🍗", "からあげ", [14]], ["em", "🍖", "ハンバーグ", [7]]], d3: [["em", "🍕", "ピザ", [3]], ["em", "🍳", "オムライス", []], ["em", "🥟", "餃子", [11]]], d4: [["em", "🐙", "たこ焼き", []], ["em", "🐷", "とんかつ", []], ["em", "🥢", "うどん", [13]]] },
  3: { d1: [["kana", "あ", 0, [10]], ["month", 3, "🌸", [4]], ["kana", "ゆ", 1, []], ["month", 8, "🌻", [12]]], d2: [["kana", "み", 2, [1]], ["month", 12, "🎄", []], ["kana", "た", 3, [14]], ["month", 6, "☔", [7]]], d3: [["kana", "は", 4, [3]], ["month", 10, "🎃", []], ["kana", "り", 5, []], ["month", 2, "⛄", [11]]], d4: [["kana", "さ", 1, [9]], ["month", 7, "🎋", []], ["kana", "ま", 0, [13]]] },
  4: Object.fromEntries([["雪梅", "シュエメイ", "❄️"], ["迎春", "インチュン", "🌱"], ["桃花", "タオホア", "🌸"], ["思雨", "スーユー", "🌧️"], ["小蘭", "シャオラン", "🌷"], ["若蓮", "ルオリエン", "🪷"], ["星宇", "シンユー", "🌟"], ["海波", "ハイボー", "🌊"], ["明月", "ミンユエ", "🌕"], ["秋菊", "チウジュー", "🌼"], ["小楓", "シャオフォン", "🍁"], ["冬陽", "ドンヤン", "🌞"]].map((x, i) => [`m${i + 1}`, [["name", x[0], x[1], x[2], i + 1]]])),
}[TH];
// lines where one rule eliminates kids (board drawing in drawBoard)
const RULES = { 1: { bat: [8], bday: [5], share: [2, 13] }, 2: { summer: [8], winter: [5], fridge: [9], still: [6], share: [2] }, 3: { bday: [8], count: [5], still: [6], share: [2] }, 4: {} }[TH];
const ITEM_LINES = Object.keys(CARDS);
const CARDLIST = [];
for (const k of ITEM_LINES) {
  const its = items(k);
  CARDS[k].forEach((spec, j) => {
    const it = TH === 4 ? its[0] : its[j];
    const t = it.s - 0.1, next = TH === 4 ? Le(k) : (its[j + 1] ? its[j + 1].s : Le(k));
    const elim = TH === 4 ? [] : spec[3];
    CARDLIST.push({ k, j, spec, t, stamp: elim.length ? Math.min(t + 0.5, next - 0.05) : null, elim });
  });
}
const ELIM = CARDLIST.filter((c) => c.elim.length).map((c) => [c.stamp, c.elim]);
const outAt = (k) => { const l = LN[k]; const i = l.t.lastIndexOf("アウト"); return i >= 0 ? l.c[i] + 0.25 : l.e - 0.3; };
for (const [k, ids] of Object.entries(RULES)) ELIM.push([outAt(k), ids]);
const OUT_AT = new Array(15).fill(Infinity);
for (const [t, ids] of ELIM) for (const i of ids) OUT_AT[i] = Math.min(OUT_AT[i], t);
const alive = (t) => OUT_AT.filter((x) => x > t).length;
// theme 4: which kids are born in each month (they jump when their card shows)
const MKIDS = { m1: [0, 12], m2: [3, 9], m3: [1, 14], m4: [2, 10], m5: [4, 13], m6: [6, 11], m7: [7, 0], m8: [8, 3], m9: [1, 5], m10: [2, 9], m11: [4, 12], m12: [3, 7] };
