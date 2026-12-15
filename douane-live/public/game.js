/* =========================================================
   DOUANE DU LIVE : jeu interactif pour les lives TikTok
   ---------------------------------------------------------
   - Les spectateurs entrent dans la file en écrivant dans le chat.
   - Pour chaque conducteur, le chat vote : PASSE / DEMI-TOUR / PRISON.
   - Les cadeaux font avancer dans la file, forcer la douane, etc.
   ========================================================= */
(() => {
  'use strict';

  const CFG = window.GAME_CONFIG;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const W = 1080; // largeur logique ; la hauteur s'adapte à l'écran
  let H = 1920;
  let L = {}; // positions calculées par layout()

  const FONT = '"Arial Rounded MT Bold", "Arial Black", "Helvetica Neue", system-ui, sans-serif';
  const COLORS = { passe: '#22c55e', demitour: '#f59e0b', prison: '#ef4444' };
  const CHOICE_LABEL = { passe: 'PASSE', demitour: 'DEMI-TOUR', prison: 'PRISON' };

  // ---------------------------------------------------------------- état
  const SAVE_KEY = 'douane-live-save-v1';
  const saved = loadSave();
  const state = {
    queue: [],
    current: null, // conducteur au poste de douane
    phase: 'idle', // idle | arrive | vote | result | pause
    phaseTime: 0,
    votes: new Map(),
    outcome: null,
    stats: saved.stats || { entrees: 0, demitours: 0, prison: 0 },
    actionCount: saved.actionCount || {},
    likes: saved.likes || 0,
    likeGoal: saved.likeGoal || CFG.likeGoal,
    startTime: saved.startTime || Date.now(),
    jailed: saved.jailed || [], // derniers mis en prison
    feed: [],
    banner: null,
    barrier: 0, // 0 = fermée, 1 = levée
    danceUntil: 0,
    flash: {}, // action -> moment du dernier déclenchement
    particles: [],
    snow: [],
    lastComments: new Map(),
    idleSince: 0,
  };

  function loadSave() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch { return {}; }
  }
  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        stats: state.stats, actionCount: state.actionCount, likes: state.likes,
        likeGoal: state.likeGoal, startTime: state.startTime, jailed: state.jailed.slice(0, 8),
      }));
    } catch { /* stockage plein ou privé */ }
  }
  setInterval(save, 3000);

  // ---------------------------------------------------------------- outils
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const now = () => performance.now() / 1000;

  function hashColor(str) {
    let h = 0;
    for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return `hsl(${h % 360}, 70%, 55%)`;
  }
  function carColor(str) {
    const palette = ['#2f6fdf', '#e8443a', '#f4b400', '#16a35a', '#8b5cf6', '#f97316', '#0ea5e9', '#ec4899', '#475569', '#f1f5f9'];
    let h = 7;
    for (const c of String(str)) h = (h * 17 + c.charCodeAt(0)) >>> 0;
    return palette[h % palette.length];
  }
  function cut(text, max) {
    text = String(text || '').trim();
    return text.length > max ? text.slice(0, max - 1) + '…' : text;
  }

  // Images de profil (mises en cache)
  const imgCache = new Map();
  function getImg(url) {
    if (!url) return null;
    let img = imgCache.get(url);
    if (!img) {
      img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = url;
      imgCache.set(url, img);
      if (imgCache.size > 400) imgCache.delete(imgCache.keys().next().value);
    }
    return img.complete && img.naturalWidth > 0 ? img : null;
  }

  // ---------------------------------------------------------------- dessin de base
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function fillRR(x, y, w, h, r, fill, stroke, lw = 4) {
    rr(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function setFont(size, weight = 900) { ctx.font = `${weight} ${size}px ${FONT}`; }
  function fitFont(text, maxW, size, weight = 900) {
    setFont(size, weight);
    while (size > 10 && ctx.measureText(text).width > maxW) { size -= 2; setFont(size, weight); }
    return size;
  }
  function text(str, x, y, { size = 40, color = '#fff', stroke = null, lw = 8, align = 'center', base = 'middle', weight = 900, maxW = 0 } = {}) {
    if (maxW) fitFont(str, maxW, size, weight); else setFont(size, weight);
    ctx.textAlign = align;
    ctx.textBaseline = base;
    if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }
  // Avatar rond (ou carré arrondi) avec initiale si pas de photo
  function avatar(user, x, y, size, { round = true, border = '#fff', lw = 4 } = {}) {
    const img = getImg(user?.avatar);
    ctx.save();
    if (round) { ctx.beginPath(); ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2); } else rr(x, y, size, size, size * 0.18);
    ctx.clip();
    if (img) ctx.drawImage(img, x, y, size, size);
    else {
      ctx.fillStyle = hashColor(user?.id || '?');
      ctx.fillRect(x, y, size, size);
      text((user?.name || '?').replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || '?', x + size / 2, y + size / 2 + size * 0.04, { size: size * 0.5, color: '#fff' });
    }
    ctx.restore();
    if (border) {
      if (round) { ctx.beginPath(); ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2); } else rr(x, y, size, size, size * 0.18);
      ctx.lineWidth = lw; ctx.strokeStyle = border; ctx.stroke();
    }
  }

  // ---------------------------------------------------------------- mise en page
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    // En mode appli (écran d'accueil iPhone), on prend toute la hauteur de l'écran
    const standalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
    const cw = window.innerWidth;
    const ch = standalone ? Math.max(window.innerHeight, screen.height) : window.innerHeight;
    canvas.style.height = ch + 'px';
    H = clamp(Math.round(W * ch / cw), 1500, 2600);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    layout();
  }
  function layout() {
    const top = Math.round(H * 0.085); // laisse la place aux barres de TikTok
    L.top = top;
    L.title = { x: 30, y: top, w: 1020, h: 104 };
    L.stats = { x: 30, y: top + 120, w: 690, h: 60 };
    L.likes = { x: 30, y: top + 194, w: 690, h: 40 };
    L.timer = { x: 30, y: top + 246, w: 690, h: 44 };
    L.legend = { x: 738, y: top + 120, w: 312, itemH: 64 };
    L.card = { x: 30, y: top + 304, w: 690, h: 250 };
    L.sceneTop = Math.max(L.card.y + L.card.h + 14, L.legend.y + Object.keys(CFG.actions).length * L.legend.itemH + 10);
    L.horizon = L.sceneTop + 26;
    L.barrier = Math.round(L.horizon + (H - L.horizon) * 0.55);
    L.roadX = 540;
    L.roadHW = 330; // demi-largeur de la route au niveau de la barrière
    L.vote = { x: 650, y: L.sceneTop + 14, w: 410, h: 300 };
    L.feed = { x: 18, y: L.sceneTop + 14, w: 450 };
    L.prison = { x: 862, y: L.barrier - 240, w: 200, h: 260 };
    L.booth = { x: 14, y: L.barrier - 250, w: 196, h: 250 };
    L.bannerY = L.barrier + (H - L.barrier) * 0.36;
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 300));
  setTimeout(resize, 500);

  // Perspective : z = 1 au niveau de la barrière, plus grand = plus loin.
  const zToY = (z) => L.horizon + (L.barrier - L.horizon) / z;
  const zToScale = (z) => 1 / z;
  const slotZ = (i) => 1 + (i + 1) * 0.6; // places dans la file (0 = juste derrière le poste)
  const roadHalfAt = (y) => L.roadHW * (y - L.horizon) / (L.barrier - L.horizon);

  // ---------------------------------------------------------------- sons
  let audio = null;
  function unlockAudio() {
    unlockVoice();
    if (!CFG.sound) return;
    try {
      // Sur iPhone : jouer le son même si le mode silencieux est activé (Safari 16.4+)
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== 'running') audio.resume();
      // Petit son muet : débloque le son sur iOS
      const buf = audio.createBuffer(1, 1, 22050);
      const src = audio.createBufferSource();
      src.buffer = buf;
      src.connect(audio.destination);
      src.start(0);
    } catch { /* son indisponible */ }
  }
  function tone(freq, start, dur, type = 'sine', vol = 0.15) {
    if (!audio) return;
    if (audio.state !== 'running') audio.resume().catch(() => {});
    const t = audio.currentTime + start;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  const SFX = {
    vote: () => { tone(880, 0, 0.15); tone(1320, 0.12, 0.25); },
    passe: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle')),
    demitour: () => [600, 450, 300].forEach((f, i) => tone(f, i * 0.12, 0.25, 'sawtooth', 0.08)),
    prison: () => { for (let i = 0; i < 4; i++) { tone(700, i * 0.3, 0.15, 'square', 0.07); tone(950, i * 0.3 + 0.15, 0.15, 'square', 0.07); } },
    gift: () => { tone(1200, 0, 0.12, 'triangle'); tone(1600, 0.08, 0.2, 'triangle'); },
    big: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.3, 'triangle')),
    tick: () => tone(1000, 0, 0.05, 'square', 0.04),
  };
  const sfx = (name) => { try { SFX[name]?.(); } catch { /* son indisponible */ } };

  // ---------------------------------------------------------------- voix du douanier
  const synth = window.speechSynthesis;
  let voiceOn = localStorage.getItem('douane-voice') !== null ? localStorage.getItem('douane-voice') === '1' : CFG.voice !== false;
  let frVoice = null;
  let voiceUnlocked = false;
  let speaking = 0;
  function pickVoice() {
    if (!synth) return;
    const voices = synth.getVoices().filter((v) => /^fr/i.test(v.lang));
    frVoice = voices.find((v) => /fr[-_]FR/i.test(v.lang) && /thomas|daniel|nicolas/i.test(v.name))
      || voices.find((v) => /fr[-_]FR/i.test(v.lang)) || voices[0] || null;
  }
  if (synth) { pickVoice(); synth.addEventListener?.('voiceschanged', pickVoice); }
  // Pseudo lisible à voix haute : sans emojis ni symboles, pas trop long
  function sayName(name) {
    const n = String(name || '').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
    return cut(n || 'Anonyme', 22).replace('…', '');
  }
  function say(text, important = false) {
    if (!synth || !voiceOn || !voiceUnlocked) return;
    if (speaking >= (important ? 4 : 2)) return; // évite d'accumuler du retard
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    if (frVoice) u.voice = frVoice;
    u.rate = CFG.voiceRate || 1.1;
    u.pitch = 1;
    speaking++;
    const done = () => { speaking = Math.max(0, speaking - 1); };
    u.onend = done;
    u.onerror = done;
    synth.speak(u);
  }
  function unlockVoice() {
    if (!synth || voiceUnlocked) return;
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      synth.speak(u);
      voiceUnlocked = true;
    } catch { /* voix indisponible */ }
  }

  // Empêche l'écran de l'iPhone de se mettre en veille pendant le live
  let wakeLock = null;
  async function keepAwake() {
    try {
      if ('wakeLock' in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      }
    } catch { /* refusé : désactiver le verrouillage auto dans Réglages */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { keepAwake(); if (audio && audio.state !== 'running') audio.resume().catch(() => {}); }
  });
  window.addEventListener('pageshow', () => { if (audio && audio.state !== 'running') audio.resume().catch(() => {}); });
  // Sur iPhone, le son ne peut démarrer que pendant un "touchend" ou un "click"
  window.addEventListener('pointerdown', keepAwake, { capture: true });
  window.addEventListener('touchend', unlockAudio, { capture: true });
  window.addEventListener('click', unlockAudio, { capture: true });

  // ---------------------------------------------------------------- file d'attente
  function normUser(u) {
    return { id: String(u?.id || u?.name || Math.random()), name: String(u?.name || u?.id || 'Anonyme'), avatar: u?.avatar || '' };
  }
  function findInQueue(id) { return state.queue.findIndex((e) => e.id === id); }

  function addToQueue(u) {
    const user = normUser(u);
    if (state.current && state.current.id === user.id) return -1;
    const idx = findInQueue(user.id);
    if (idx >= 0) {
      const e = state.queue[idx];
      if (user.avatar) e.avatar = user.avatar;
      e.name = user.name;
      return idx;
    }
    if (state.queue.length >= 2000) return -1;
    const farZ = Math.max(slotZ(Math.min(state.queue.length, 14)) + 1.5, ...state.queue.slice(-3).map((e) => e.vz + 0.6));
    state.queue.push({ ...user, vz: farZ, color: carColor(user.id), forced: false });
    return state.queue.length - 1;
  }
  function moveUp(u, places) {
    let idx = addToQueue(u);
    if (idx < 0) return false;
    const [e] = state.queue.splice(idx, 1);
    const target = Math.max(0, idx - places);
    state.queue.splice(target, 0, e);
    return true;
  }

  // ---------------------------------------------------------------- déroulement d'un passage
  function setPhase(p) { state.phase = p; state.phaseTime = now(); }

  function startNext() {
    let next = state.queue.shift();
    if (!next) return false;
    next.motif = state.lastComments.get(next.id) || pick(CFG.motifs);
    next.coffre = pick(CFG.coffre);
    next.x = 0;
    next.alpha = 1;
    next.spin = 0;
    state.current = next;
    state.votes.clear();
    state.outcome = null;
    state.barrier = 0;
    setPhase('arrive');
    return true;
  }

  function startVote() {
    if (state.current.forced) return resolve('passe', true);
    state.votes.clear();
    setPhase('vote');
    sfx('vote');
    say(`Au tour de ${sayName(state.current.name)} ! Passe, demi-tour, ou prison ?`, true);
  }

  function tally() {
    const t = { passe: 0, demitour: 0, prison: 0 };
    for (const v of state.votes.values()) t[v]++;
    return t;
  }

  function resolve(choice, forced = false) {
    let auto = false;
    if (!choice) {
      const t = tally();
      const max = Math.max(t.passe, t.demitour, t.prison);
      if (max === 0) {
        auto = true;
        const r = Math.random();
        choice = r < 0.5 ? 'passe' : r < 0.8 ? 'demitour' : 'prison';
      } else {
        choice = pick(Object.keys(t).filter((k) => t[k] === max));
      }
    }
    const c = state.current;
    state.outcome = { choice, auto, forced };
    setPhase('result');
    if (choice === 'passe') {
      state.stats.entrees++;
      showBanner(forced ? `${cut(c.name, 16).toUpperCase()} FORCE LA DOUANE !` : `BIENVENUE À ${CFG.city} !`, forced ? '#a855f7' : COLORS.passe);
      sfx(forced ? 'big' : 'passe');
      if (forced) confetti(80);
      say(forced ? `${sayName(c.name)} force la douane !` : `${sayName(c.name)} entre à ${CFG.city.toLowerCase()} !`, true);
    } else if (choice === 'demitour') {
      state.stats.demitours++;
      showBanner('DEMI-TOUR !', COLORS.demitour);
      sfx('demitour');
      say(`Demi-tour pour ${sayName(c.name)} !`, true);
    } else {
      state.stats.prison++;
      showBanner('DIRECTION LA PRISON !', COLORS.prison);
      sfx('prison');
      say(`${sayName(c.name)}, direction la prison !`, true);
    }
    if (auto) addFeed({ name: 'Le douanier', id: 'douanier' }, 'Personne n\'a voté…', `il décide : ${CHOICE_LABEL[choice]}`);
    save();
  }

  function finishResult() {
    const c = state.current;
    if (state.outcome?.choice === 'prison' && c) {
      state.jailed.unshift({ id: c.id, name: c.name, avatar: c.avatar });
      state.jailed = state.jailed.slice(0, 8);
    }
    state.current = null;
    setPhase('pause');
  }

  // Personnages quand personne n'est dans la file
  const NPC = ['Touriste perdu', 'Mamie Josette', 'Le livreur', 'Tonton Michel', 'Le facteur', 'Monsieur Patate', 'Kevin en scooter', 'La voisine'];
  function spawnNpc() {
    const name = pick(NPC);
    addToQueue({ id: 'npc-' + Math.random().toString(36).slice(2), name, avatar: '' });
  }

  function update(dt) {
    const t = now();
    const el = t - state.phaseTime;

    switch (state.phase) {
      case 'idle':
        if (state.queue.length) startNext();
        else if (!state.idleSince) state.idleSince = t;
        else if (t - state.idleSince > 4) { spawnNpc(); state.idleSince = 0; }
        break;
      case 'arrive': {
        const c = state.current;
        c.vz = lerp(c.vz, 1, Math.min(1, dt * 3.2));
        if (el > 1.3) { c.vz = 1; startVote(); }
        break;
      }
      case 'vote': {
        const left = CFG.voteSeconds - el;
        const prevLeft = left + dt;
        if (left <= 3 && Math.ceil(left) !== Math.ceil(prevLeft) && left > 0) sfx('tick');
        if (left <= 0) resolve(null);
        break;
      }
      case 'result': {
        const c = state.current;
        const k = state.outcome.choice;
        if (k === 'passe') {
          state.barrier = ease(el / 0.6);
          if (el > 0.5) { c.vz = Math.max(0.3, c.vz - dt * (1.2 + (el - 0.5) * 2)); c.alpha = clamp((c.vz - 0.3) / 0.25, 0, 1); }
        } else if (k === 'demitour') {
          c.spin = ease(el / 0.8);
          if (el > 0.6) { c.vz += dt * 2.5 * (el - 0.4); c.alpha = clamp(1 - (el - 1.2) / 1.2, 0, 1); }
        } else {
          c.x = lerp(0, L.prison.x + L.prison.w / 2 - L.roadX, ease((el - 0.3) / 1.4));
          c.vz = lerp(1, 1.25, ease(el / 1.6));
          c.alpha = clamp(1 - (el - 1.5) / 0.6, 0, 1);
        }
        if (el > 2.6) finishResult();
        break;
      }
      case 'pause':
        state.barrier = Math.max(0, state.barrier - dt * 2.5);
        if (el > CFG.pauseSeconds) {
          setPhase('idle');
          state.idleSince = 0;
        }
        break;
    }

    // Les voitures de la file glissent vers leur place
    state.queue.forEach((e, i) => {
      const target = slotZ(i);
      e.vz = lerp(e.vz, target, Math.min(1, dt * (i < 12 ? 2.5 : 6)));
    });

    // Fil d'actualité : on retire les anciens messages
    state.feed = state.feed.filter((f) => t - f.t < 7);

    // Particules
    for (const p of state.particles) {
      p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0 && p.y < H + 50);

    if (CFG.snow) {
      while (state.snow.length < 90) state.snow.push({ x: rand(0, W), y: rand(-H, 0), s: rand(3, 9), v: rand(60, 160), w: rand(0, 6) });
      for (const f of state.snow) {
        f.y += f.v * dt; f.x += Math.sin(t + f.w) * 20 * dt;
        if (f.y > H) { f.y = -10; f.x = rand(0, W); }
      }
    }
  }

  // ---------------------------------------------------------------- événements du live
  const cmdMap = new Map();
  for (const [k, words] of Object.entries(CFG.commands)) for (const w of words) cmdMap.set(w, k);

  function parseVote(comment) {
    const c = comment.toLowerCase().trim().replace(/[!?.]+$/g, '').replace(/\s+/g, ' ');
    if (cmdMap.has(c)) return cmdMap.get(c);
    const first = c.split(' ')[0];
    if (cmdMap.has(first)) return cmdMap.get(first);
    if (c.includes('prison')) return 'prison';
    if (c.includes('demi-tour') || c.includes('demi tour')) return 'demitour';
    return null;
  }

  function handleEvent(ev) {
    if (!ev || !ev.type) return;
    const user = ev.user ? normUser(ev.user) : null;
    switch (ev.type) {
      case 'chat': {
        const comment = String(ev.comment || '');
        const vote = parseVote(comment);
        if (vote && state.phase === 'vote') state.votes.set(user.id, vote);
        if (!vote && comment.length > 1) state.lastComments.set(user.id, cut(comment, 70));
        const wantsJoin = CFG.joinOnAnyComment || CFG.joinWords.some((w) => comment.toLowerCase().includes(w));
        if (wantsJoin) addToQueue(user);
        break;
      }
      case 'join':
        if (CFG.joinOnEnter) addToQueue(user);
        break;
      case 'like': {
        state.likes += Number(ev.count) || 1;
        if (state.likes >= state.likeGoal) {
          state.likeGoal += CFG.likeGoalStep;
          state.danceUntil = now() + 8;
          showBanner('OBJECTIF LIKES ATTEINT !', '#ff2d55');
          confetti(120);
          sfx('big');
          say('Objectif de likes atteint ! Le douanier danse !', true);
        }
        break;
      }
      case 'follow':
        moveUp(user, 3);
        addFeed(user, `${user.name} s'est abonné(e)`, 'avance de 3 places ➕');
        sfx('gift');
        say(`Merci ${sayName(user.name)} pour l'abonnement !`);
        break;
      case 'share':
        moveUp(user, 1);
        addFeed(user, `${user.name} a partagé le live`, 'avance d\'1 place 🔁');
        break;
      case 'gift':
        handleGift(user, ev);
        break;
    }
  }

  function giftAction(ev) {
    const byName = CFG.giftsByName[String(ev.giftName || '').toLowerCase()];
    if (byName) return byName;
    const value = Number(ev.diamonds) || 1;
    let action = 'avance1';
    for (const r of CFG.giftsByValue) if (value >= r.min) action = r.action;
    return action;
  }

  function handleGift(user, ev) {
    const action = ev.action || giftAction(ev);
    const count = Math.max(1, Number(ev.count) || 1);
    const giftLabel = `${ev.giftName || 'un cadeau'}${count > 1 ? ' x' + count : ''}`;
    const a = CFG.actions[action] || { label: action, icon: '🎁' };
    state.actionCount[action] = (state.actionCount[action] || 0) + count;
    state.flash[action] = now();
    const isCurrent = state.current && state.current.id === user.id;

    switch (action) {
      case 'avance1':
        if (!isCurrent) moveUp(user, count);
        break;
      case 'avance5':
        if (!isCurrent) moveUp(user, 5 * count);
        break;
      case 'premier':
        if (!isCurrent) moveUp(user, 100000);
        break;
      case 'force':
        if (isCurrent && (state.phase === 'vote' || state.phase === 'arrive')) {
          state.current.forced = true;
          resolve('passe', true);
        } else if (!isCurrent) {
          moveUp(user, 100000);
          state.queue[0].forced = true;
        }
        break;
      case 'danse':
        state.danceUntil = Math.max(now(), state.danceUntil) + 6 * count;
        showBanner(`${cut(user.name, 14).toUpperCase()} FAIT DANSER LE DOUANIER !`, '#a855f7');
        confetti(60);
        break;
      case 'evasion':
        if (state.jailed.length) {
          confetti(60, L.prison.x + 100, L.prison.y + 80);
          state.jailed = [];
        }
        showBanner('ÉVASION GÉNÉRALE !', '#0ea5e9');
        confetti(100);
        break;
    }
    addFeed(user, `${user.name} a envoyé ${giftLabel}`, `${a.icon} ${a.label.toLowerCase()}`);
    const spoken = { avance1: count > 1 ? `${count} places de gagnées !` : 'Une place de gagnée !', avance5: `${5 * count} places de gagnées !`, premier: 'Direct en première place !', force: 'Laissez-passer accordé !', danse: 'Le douanier danse !', evasion: 'Évasion générale !' }[action] || '';
    if (action !== 'force' || !isCurrent) say(`Merci ${sayName(user.name)} ! ${spoken}`, ['premier', 'force', 'danse', 'evasion'].includes(action));
    sfx(['force', 'danse', 'evasion'].includes(action) ? 'big' : 'gift');
    save();
  }

  function addFeed(user, line1, line2) {
    state.feed.unshift({ user, line1, line2, t: now() });
    state.feed = state.feed.slice(0, 4);
  }
  function showBanner(str, color) { state.banner = { str, color, t: now() }; }
  function confetti(n, x = W / 2, y = L.bannerY || H / 2) {
    const cols = ['#ff2d55', '#ffd60a', '#30d158', '#0a84ff', '#bf5af2', '#ff9f0a', '#fff'];
    for (let i = 0; i < n; i++) {
      state.particles.push({ x, y, vx: rand(-700, 700), vy: rand(-1300, -300), r: rand(0, 6), vr: rand(-10, 10), s: rand(10, 22), c: pick(cols), life: rand(1.5, 3) });
    }
  }

  // ---------------------------------------------------------------- dessin de la scène
  function drawScene(t) {
    const g = ctx.createLinearGradient(0, 0, 0, L.horizon);
    g.addColorStop(0, '#5aa9e6');
    g.addColorStop(1, '#bfe3fb');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, L.horizon + 2);

    // Collines au loin
    ctx.fillStyle = '#e6f1fa';
    ctx.beginPath();
    ctx.moveTo(0, L.horizon);
    for (let x = 0; x <= W; x += 60) ctx.lineTo(x, L.horizon - 18 - Math.sin(x / 140) * 14);
    ctx.lineTo(W, L.horizon); ctx.closePath(); ctx.fill();

    // Sol enneigé
    const gg = ctx.createLinearGradient(0, L.horizon, 0, H);
    gg.addColorStop(0, '#eef6fb');
    gg.addColorStop(1, '#d8e7f2');
    ctx.fillStyle = gg;
    ctx.fillRect(0, L.horizon, W, H - L.horizon);

    // Route
    const hwB = roadHalfAt(H + 50);
    ctx.fillStyle = '#6b7280';
    ctx.beginPath();
    ctx.moveTo(L.roadX - 6, L.horizon);
    ctx.lineTo(L.roadX + 6, L.horizon);
    ctx.lineTo(L.roadX + hwB, H + 50);
    ctx.lineTo(L.roadX - hwB, H + 50);
    ctx.closePath(); ctx.fill();
    // Bords de route
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(L.roadX - 6, L.horizon); ctx.lineTo(L.roadX - hwB, H + 50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(L.roadX + 6, L.horizon); ctx.lineTo(L.roadX + hwB, H + 50); ctx.stroke();

    // Ligne centrale pointillée (au-dessus de la barrière)
    ctx.fillStyle = '#fde047';
    for (let z = 1.15; z < 12; z += 0.55) {
      const y1 = zToY(z), y2 = zToY(z + 0.25), s = zToScale(z);
      ctx.fillRect(L.roadX - 5 * s, y2, 10 * s, y1 - y2);
    }

    // Passage piéton après la barrière
    const cw0 = L.barrier + 70, cw1 = L.barrier + 190;
    for (let i = -6; i <= 6; i++) {
      const hw0 = roadHalfAt(cw0), hw1 = roadHalfAt(cw1);
      const f = i / 6.5;
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.beginPath();
      ctx.moveTo(L.roadX + f * hw0 - hw0 * 0.045, cw0);
      ctx.lineTo(L.roadX + f * hw0 + hw0 * 0.045, cw0);
      ctx.lineTo(L.roadX + f * hw1 + hw1 * 0.045, cw1);
      ctx.lineTo(L.roadX + f * hw1 - hw1 * 0.045, cw1);
      ctx.closePath(); ctx.fill();
    }
    // Ligne d'arrêt
    ctx.fillStyle = '#fff';
    ctx.fillRect(L.roadX - L.roadHW, L.barrier + 8, L.roadHW * 2, 10);

    // Sapins le long de la route (du plus loin au plus proche)
    for (let z = 9; z >= 1.3; z -= 0.9) drawTreePair(z, t);
  }

  function drawTreePair(z, t) {
    const y = zToY(z), s = zToScale(z);
    const off = roadHalfAt(y) + 90 * s;
    drawTree(L.roadX - off, y, s, t + z);
    drawTree(L.roadX + off, y, s, t + z * 2);
  }
  function drawTree(x, y, s, seed) {
    const h = 230 * s, w = 150 * s;
    ctx.fillStyle = '#7c4a24';
    ctx.fillRect(x - 12 * s, y - 34 * s, 24 * s, 34 * s);
    for (let i = 0; i < 3; i++) {
      const ty = y - 30 * s - i * h * 0.27;
      const tw = w * (1 - i * 0.22);
      ctx.fillStyle = i % 2 ? '#15803d' : '#166534';
      ctx.beginPath(); ctx.moveTo(x - tw / 2, ty); ctx.lineTo(x + tw / 2, ty); ctx.lineTo(x, ty - h * 0.42); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(x - tw * 0.18, ty - h * 0.3); ctx.lineTo(x + tw * 0.18, ty - h * 0.3); ctx.lineTo(x, ty - h * 0.42); ctx.closePath(); ctx.fill();
    }
    // Guirlande qui clignote
    const lights = ['#ff2d55', '#ffd60a', '#0a84ff', '#30d158'];
    for (let i = 0; i < 5; i++) {
      const on = Math.sin(now() * 4 + i + seed) > 0;
      ctx.fillStyle = on ? lights[i % 4] : 'rgba(255,255,255,.4)';
      ctx.beginPath(); ctx.arc(x - w * 0.3 + i * w * 0.15, y - 40 * s - (i % 2) * 22 * s - h * 0.12, 6 * s, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Voiture vue de face. (x, y) = bas au centre.
  function drawCar(x, y, s, color, user, { alpha = 1, spin = 0, label = false, police = false } = {}) {
    if (s < 0.06 || alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(s * (1 - spin * 0.5), s);
    if (spin) ctx.rotate(spin * 0.25);

    // Ombre
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath(); ctx.ellipse(0, -4, 170, 22, 0, 0, Math.PI * 2); ctx.fill();
    // Roues
    ctx.fillStyle = '#111827';
    fillRR(-150, -60, 56, 62, 14, '#111827');
    fillRR(94, -60, 56, 62, 14, '#111827');
    // Carrosserie
    fillRR(-160, -150, 320, 110, 34, color, 'rgba(0,0,0,.35)', 5);
    // Toit + pare-brise
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-120, -140); ctx.lineTo(-92, -238); ctx.quadraticCurveTo(0, -256, 92, -238); ctx.lineTo(120, -140); ctx.closePath();
    ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();
    ctx.fillStyle = '#bfe7ff';
    ctx.beginPath();
    ctx.moveTo(-100, -146); ctx.lineTo(-78, -226); ctx.quadraticCurveTo(0, -240, 78, -226); ctx.lineTo(100, -146); ctx.closePath(); ctx.fill();
    // Conducteur dans le pare-brise
    if (user) avatar(user, -46, -222, 92, { border: '#fff', lw: 5 });
    // Phares
    const glow = Math.sin(now() * 6) > 0;
    fillRR(-148, -126, 64, 36, 14, '#fff7cc', '#475569', 3);
    fillRR(84, -126, 64, 36, 14, '#fff7cc', '#475569', 3);
    // Calandre + plaque
    fillRR(-70, -122, 140, 34, 10, '#1f2937');
    fillRR(-62, -80, 124, 30, 6, '#fff', '#1e3a8a', 3);
    text((user?.name || '').slice(0, 7).toUpperCase(), 0, -64, { size: 20, color: '#1e3a8a', maxW: 112 });
    if (police) {
      fillRR(-50, -268, 46, 24, 6, glow ? '#ef4444' : '#7f1d1d');
      fillRR(4, -268, 46, 24, 6, glow ? '#1e3a8a' : '#3b82f6');
    }
    ctx.restore();
    if (label && user && alpha > 0.5) {
      const name = cut(user.name, 16).toUpperCase();
      const fs = 44 * s;
      setFont(fs);
      const w = ctx.measureText(name).width + 60 * s;
      fillRR(x - w / 2, y - 330 * s, w, 64 * s, 32 * s, '#e11d48', '#fff', 5 * s);
      text(name, x, y - 296 * s, { size: fs, color: '#fff', stroke: '#9f1239', lw: 6 * s });
    }
  }

  function drawQueue() {
    // Du plus loin au plus proche
    const visible = state.queue.slice(0, 14);
    for (let i = visible.length - 1; i >= 0; i--) {
      const e = visible[i];
      const z = e.vz;
      drawCar(L.roadX, zToY(z), zToScale(z), e.color, i < 8 ? e : { name: e.name, id: e.id }, { alpha: clamp((14 - z) / 3, 0, 1) });
      if (e.forced && i < 6) text('💎', L.roadX + 130 * zToScale(z), zToY(z) - 240 * zToScale(z), { size: 60 * zToScale(z) });
    }
  }

  function drawBooth(t) {
    const b = L.booth;
    // Cabine
    fillRR(b.x, b.y + 40, b.w, b.h - 40, 12, '#f8fafc', '#334155', 5);
    fillRR(b.x - 10, b.y + 10, b.w + 20, 46, 10, '#1d4ed8', '#1e3a8a', 5);
    text('DOUANE', b.x + b.w / 2, b.y + 34, { size: 30, color: '#fff' });
    fillRR(b.x + 20, b.y + 72, b.w - 40, 86, 10, '#bfe7ff', '#334155', 4);
    // Neige sur le toit
    fillRR(b.x - 14, b.y + 2, b.w + 28, 16, 8, '#fff');
    // Nombre de voitures en attente, au-dessus de la cabine
    const n = state.queue.length;
    fillRR(b.x - 4, b.y - 62, b.w + 30, 50, 25, '#dc2626', '#fff', 4);
    text(`${n} EN ATTENTE`, b.x + b.w / 2 + 11, b.y - 36, { size: 28, color: '#fff', maxW: b.w + 6 });

    // Douanier devant la cabine
    const dancing = now() < state.danceUntil;
    const ox = b.x + b.w + 26, oy = L.barrier + 10;
    const bob = dancing ? Math.sin(t * 12) * 12 : Math.sin(t * 2) * 2;
    const tilt = dancing ? Math.sin(t * 6) * 0.25 : 0;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(tilt);
    // Jambes
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-22, -70, 18, 70 + (dancing ? Math.sin(t * 12) * 6 : 0));
    ctx.fillRect(4, -70, 18, 70 - (dancing ? Math.sin(t * 12) * 6 : 0));
    // Corps
    fillRR(-36, -170 + bob, 72, 110, 18, '#1d4ed8', '#1e3a8a', 4);
    fillRR(-6, -160 + bob, 12, 90, 4, '#facc15');
    // Bras (un bras levé pour dire STOP, ou les deux qui bougent en dansant)
    ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 20; ctx.lineCap = 'round';
    const armA = dancing ? Math.sin(t * 10) * 1.2 : (state.phase === 'vote' ? -1.2 : 0.3);
    const armB = dancing ? -Math.sin(t * 10) * 1.2 : 0.3;
    ctx.beginPath(); ctx.moveTo(30, -150 + bob); ctx.lineTo(30 + Math.cos(armA) * 60, -150 + bob + Math.sin(armA) * 60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-30, -150 + bob); ctx.lineTo(-30 - Math.cos(armB) * 60, -150 + bob + Math.sin(armB) * 60); ctx.stroke();
    // Tête
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(0, -205 + bob, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(-12, -208 + bob, 4.5, 0, Math.PI * 2); ctx.arc(12, -208 + bob, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5b3416';
    fillRR(-18, -194 + bob, 36, 9, 4, '#5b3416'); // moustache
    // Casquette
    fillRR(-40, -252 + bob, 80, 30, 10, '#0f172a');
    fillRR(-48, -228 + bob, 96, 12, 6, '#0f172a');
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(0, -238 + bob, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawBarrier() {
    const px = L.booth.x + L.booth.w - 10, py = L.barrier - 70;
    const len = L.roadX + L.roadHW + 40 - px;
    const ang = -state.barrier * Math.PI * 0.45;
    // Poteau
    fillRR(px - 16, py - 10, 32, 80, 6, '#334155');
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    fillRR(0, -14, len, 28, 14, '#fff', '#334155', 4);
    ctx.save();
    rr(0, -14, len, 28, 14); ctx.clip();
    ctx.fillStyle = '#ef4444';
    for (let x = 20; x < len; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, -14); ctx.lineTo(x + 40, -14); ctx.lineTo(x + 20, 14); ctx.lineTo(x - 20, 14); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // Panneau STOP
    const sx = len * 0.62;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      ctx.lineTo(sx + Math.cos(a) * 48, Math.sin(a) * 48);
    }
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.save(); ctx.translate(sx, 0); ctx.rotate(-ang);
    text('STOP', 0, 2, { size: 30, color: '#fff' });
    ctx.restore();
    ctx.restore();
  }

  function drawPrison() {
    const p = L.prison;
    fillRR(p.x, p.y + 30, p.w, p.h - 30, 10, '#94a3b8', '#334155', 5);
    fillRR(p.x - 8, p.y, p.w + 16, 50, 10, '#b91c1c', '#7f1d1d', 5);
    text('PRISON', p.x + p.w / 2, p.y + 26, { size: 34, color: '#fff' });
    fillRR(p.x - 10, p.y - 8, p.w + 20, 14, 7, '#fff');
    // Fenêtres avec les derniers prisonniers
    const cell = 76;
    for (let i = 0; i < 4; i++) {
      const cx = p.x + 18 + (i % 2) * (cell + 12), cy = p.y + 66 + Math.floor(i / 2) * (cell + 14);
      fillRR(cx, cy, cell, cell, 8, '#1e293b');
      const j = state.jailed[i];
      if (j) avatar(j, cx + 6, cy + 6, cell - 12, { round: false, border: null });
      ctx.fillStyle = '#e2e8f0';
      for (let k = 1; k < 4; k++) ctx.fillRect(cx + k * cell / 4 - 3, cy, 6, cell);
    }
    text(`${state.stats.prison} DÉTENUS`, p.x + p.w / 2, p.y + p.h - 18, { size: 24, color: '#fff', stroke: '#334155', lw: 6 });
  }

  // ---------------------------------------------------------------- interface (HUD)
  function drawHUD(t) {
    // Titre
    const T = L.title;
    const g = ctx.createLinearGradient(0, T.y, 0, T.y + T.h);
    g.addColorStop(0, '#2563eb'); g.addColorStop(1, '#1e3a8a');
    fillRR(T.x, T.y, T.w, T.h, 26, g, '#fff', 7);
    text(`★ ${CFG.title} ★`, W / 2, T.y + T.h / 2 + 4, { size: 66, color: '#fff', stroke: '#0b1a4a', lw: 12, maxW: T.w - 60 });

    // Compteurs
    const S = L.stats;
    const pills = [
      { v: state.stats.entrees, l: state.stats.entrees > 1 ? 'ENTRÉES' : 'ENTRÉE', c: COLORS.passe },
      { v: state.stats.demitours, l: state.stats.demitours > 1 ? 'DEMI-TOURS' : 'DEMI-TOUR', c: COLORS.demitour },
      { v: state.stats.prison, l: 'PRISON', c: COLORS.prison },
    ];
    const pw = (S.w - 20) / 3;
    pills.forEach((p, i) => {
      const x = S.x + i * (pw + 10);
      fillRR(x, S.y, pw, S.h, S.h / 2, p.c, '#fff', 5);
      text(`${p.v} ${p.l}`, x + pw / 2, S.y + S.h / 2 + 2, { size: 30, color: '#fff', stroke: 'rgba(0,0,0,.35)', lw: 6, maxW: pw - 24 });
    });

    // Barre de likes
    const K = L.likes;
    const prevGoal = state.likeGoal - CFG.likeGoalStep;
    const ratio = clamp((state.likes - Math.max(0, prevGoal)) / (state.likeGoal - Math.max(0, prevGoal)), 0, 1);
    fillRR(K.x, K.y, K.w, K.h, K.h / 2, 'rgba(15,23,42,.65)', '#fff', 4);
    if (ratio > 0.02) fillRR(K.x + 4, K.y + 4, (K.w - 8) * ratio, K.h - 8, (K.h - 8) / 2, '#ff2d55');
    text(`❤ ${state.likes.toLocaleString('fr-FR')} / ${state.likeGoal.toLocaleString('fr-FR')} LIKES`, K.x + K.w / 2, K.y + K.h / 2 + 2, { size: 24, color: '#fff', stroke: '#000', lw: 5 });

    // Temps de service
    const Tm = L.timer;
    const sec = Math.floor((Date.now() - state.startTime) / 1000);
    const hh = Math.floor(sec / 3600), mm = Math.floor(sec / 60) % 60, ss = sec % 60;
    const dur = (hh ? hh + ':' : '') + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
    fillRR(Tm.x + 90, Tm.y, Tm.w - 180, Tm.h, Tm.h / 2, '#0f172a', '#334155', 3);
    text(`👮 DOUANIER EN SERVICE DEPUIS ${dur}`, Tm.x + Tm.w / 2, Tm.y + Tm.h / 2 + 2, { size: 22, color: '#fca5a5', maxW: Tm.w - 220 });

    drawLegend(t);
    drawCard(t);
  }

  function drawLegend(t) {
    const G = L.legend;
    Object.entries(CFG.actions).forEach(([key, a], i) => {
      const y = G.y + i * G.itemH;
      const hot = t - (state.flash[key] || -99) < 1.2;
      fillRR(G.x, y, G.w, G.itemH - 8, 16, hot ? 'rgba(255,214,10,.95)' : 'rgba(15,23,42,.72)', hot ? '#fff' : 'rgba(255,255,255,.35)', 3);
      text(a.icon, G.x + 34, y + (G.itemH - 8) / 2 + 2, { size: 34 });
      text(a.label, G.x + 64, y + (G.itemH - 8) / 2 + 2, { size: 22, color: hot ? '#111' : '#fff', align: 'left', maxW: G.w - 130 });
      const n = state.actionCount[key] || 0;
      fillRR(G.x + G.w - 58, y + 10, 48, G.itemH - 28, 10, hot ? '#111' : '#ff2d55');
      text(String(n > 999 ? '999+' : n), G.x + G.w - 34, y + (G.itemH - 8) / 2 + 2, { size: 22, color: '#fff', maxW: 42 });
    });
  }

  function drawCard(t) {
    const C = L.card;
    const c = state.current;
    fillRR(C.x, C.y, C.w, C.h, 20, '#fff', '#1e3a8a', 6);
    fillRR(C.x, C.y, C.w, 50, 20, '#1d4ed8');
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(C.x, C.y + 30, C.w, 20);
    text('FICHE DE CONTRÔLE', C.x + 24, C.y + 27, { size: 26, color: '#fff', align: 'left' });
    if (state.phase === 'vote') {
      const left = Math.max(0, Math.ceil(CFG.voteSeconds - (t - state.phaseTime)));
      text(`⏱ ${left}s`, C.x + C.w - 24, C.y + 27, { size: 26, color: '#fde047', align: 'right' });
    }
    if (!c) {
      text('En attente du prochain conducteur…', C.x + C.w / 2, C.y + 140, { size: 30, color: '#64748b', weight: 700 });
      text('Écris dans le chat pour passer la douane !', C.x + C.w / 2, C.y + 190, { size: 26, color: '#1d4ed8', weight: 700 });
      return;
    }
    avatar(c, C.x + 22, C.y + 66, 164, { round: false, border: '#1e3a8a', lw: 5 });
    const tx = C.x + 206, maxW = C.w - 228;
    text('CONDUCTEUR', tx, C.y + 78, { size: 18, color: '#64748b', align: 'left' });
    text(cut(c.name, 22), tx, C.y + 112, { size: 38, color: '#0f172a', align: 'left', maxW });
    text('MOTIF DU PASSAGE', tx, C.y + 148, { size: 18, color: '#64748b', align: 'left' });
    wrapText(`« ${c.motif} »`, tx, C.y + 178, maxW, 26, 2, '#0f172a');
    text(`🧳 Coffre : ${c.coffre}`, tx, C.y + 232, { size: 22, color: '#b45309', align: 'left', maxW, weight: 800 });

    // Tampon du résultat
    if (state.phase === 'result' || c.forced) {
      const k = state.outcome?.choice || 'passe';
      const label = c.forced ? 'LAISSEZ-PASSER' : { passe: 'ACCEPTÉ', demitour: 'REFOULÉ', prison: 'ARRÊTÉ' }[k];
      const col = c.forced ? '#7c3aed' : COLORS[k];
      const el = state.phase === 'result' ? t - state.phaseTime : 1;
      const sc = 1 + Math.max(0, 1 - el * 4) * 1.5;
      ctx.save();
      ctx.translate(C.x + C.w - 150, C.y + 150);
      ctx.rotate(-0.22);
      ctx.scale(sc, sc);
      ctx.globalAlpha = 0.9;
      setFont(36);
      const w = ctx.measureText(label).width + 36;
      rr(-w / 2, -32, w, 64, 10);
      ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke();
      text(label, 0, 2, { size: 36, color: col });
      ctx.restore();
    }
  }

  function wrapText(str, x, y, maxW, size, maxLines, color) {
    setFont(size, 700);
    const words = str.split(/\s+/);
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,2}$/, '…'); }
    lines.forEach((l, i) => text(l, x, y + i * (size + 4), { size, color, align: 'left', weight: 700 }));
  }

  function drawVotePanel(t) {
    if (state.phase !== 'vote') return;
    const V = L.vote;
    const el = t - state.phaseTime;
    const pop = ease(el / 0.3);
    ctx.save();
    ctx.translate(V.x + V.w / 2, V.y + V.h / 2);
    ctx.scale(pop, pop);
    ctx.translate(-(V.x + V.w / 2), -(V.y + V.h / 2));
    fillRR(V.x, V.y, V.w, V.h, 22, 'rgba(15,23,42,.88)', '#ff2d55', 5);
    text('À TOI DE DÉCIDER !', V.x + V.w / 2, V.y + 36, { size: 32, color: '#fff' });
    text('Écris dans le chat :', V.x + V.w / 2, V.y + 72, { size: 22, color: '#cbd5e1', weight: 700 });
    const tl = tally();
    const total = tl.passe + tl.demitour + tl.prison;
    ['passe', 'demitour', 'prison'].forEach((k, i) => {
      const y = V.y + 98 + i * 64;
      const r = total ? tl[k] / total : 0;
      fillRR(V.x + 18, y, V.w - 36, 52, 14, 'rgba(255,255,255,.12)');
      if (r > 0) fillRR(V.x + 18, y, Math.max(28, (V.w - 36) * r), 52, 14, COLORS[k]);
      text(CHOICE_LABEL[k], V.x + 36, y + 28, { size: 28, color: '#fff', align: 'left', stroke: 'rgba(0,0,0,.4)', lw: 5 });
      text(`${tl[k]} (${Math.round(r * 100)}%)`, V.x + V.w - 36, y + 28, { size: 24, color: '#fff', align: 'right', stroke: 'rgba(0,0,0,.4)', lw: 5 });
    });
    // Compte à rebours
    const left = Math.max(0, CFG.voteSeconds - el);
    const cx = V.x + V.w - 10, cy = V.y + 10;
    ctx.fillStyle = '#ff2d55';
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left / CFG.voteSeconds)); ctx.stroke();
    text(String(Math.ceil(left)), cx, cy + 2, { size: 30, color: '#fff' });
    ctx.restore();
  }

  function drawFeed(t) {
    const F = L.feed;
    state.feed.forEach((f, i) => {
      const age = t - f.t;
      const a = clamp(Math.min(age * 5, (7 - age) * 2), 0, 1);
      const y = F.y + i * 92;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate((1 - Math.min(1, age * 5)) * -200, 0);
      fillRR(F.x, y, F.w, 80, 40, 'rgba(15,23,42,.72)');
      avatar(f.user, F.x + 6, y + 6, 68, { border: '#fff', lw: 3 });
      text(cut(f.line1, 34), F.x + 86, y + 26, { size: 22, color: '#fff', align: 'left', maxW: F.w - 100, weight: 800 });
      text(cut(f.line2, 34), F.x + 86, y + 56, { size: 22, color: '#fde047', align: 'left', maxW: F.w - 100, weight: 800 });
      ctx.restore();
    });
  }

  function drawBanner(t) {
    const b = state.banner;
    if (!b) return;
    const el = t - b.t;
    if (el > 2.8) { state.banner = null; return; }
    const sc = el < 0.25 ? ease(el / 0.25) * 1.15 : el < 0.4 ? lerp(1.15, 1, (el - 0.25) / 0.15) : 1;
    const a = el > 2.4 ? 1 - (el - 2.4) / 0.4 : 1;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(W / 2, L.bannerY);
    ctx.scale(sc, sc);
    ctx.rotate(-0.04);
    text(b.str, 0, 0, { size: 84, color: '#fff', stroke: b.color, lw: 22, maxW: W - 60 });
    ctx.restore();
  }

  function drawParticles() {
    for (const p of state.particles) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    }
    if (CFG.snow) {
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      for (const f of state.snow) { ctx.beginPath(); ctx.arc(f.x, f.y, f.s / 2, 0, Math.PI * 2); ctx.fill(); }
    }
  }

  function render(t) {
    const scale = canvas.width / W;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawScene(t);
    drawQueue();
    drawPrison();
    const c = state.current;
    const carArgs = c && [L.roadX + (c.x || 0), zToY(c.vz), zToScale(c.vz), c.color, c, { alpha: c.alpha ?? 1, spin: c.spin || 0, label: c.vz > 0.95 && state.phase !== 'result', police: state.outcome?.choice === 'prison' }];
    if (c && c.vz >= 1) drawCar(...carArgs);
    drawBooth(t);
    drawBarrier();
    if (c && c.vz < 1) drawCar(...carArgs);
    drawFeed(t);
    drawVotePanel(t);
    drawHUD(t);
    drawBanner(t);
    drawParticles();
  }

  // ---------------------------------------------------------------- boucle
  let last = now();
  function frame() {
    const t = now();
    const dt = Math.min(0.05, t - last);
    last = t;
    update(dt);
    render(t);
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- connexion au serveur
  const params = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  const panel = $('panel'), statusEl = $('status'), userInput = $('username'), demoBox = $('demo');
  let ws = null;
  let serverStatus = null;

  function setStatusText(msg, kind) {
    statusEl.textContent = msg;
    statusEl.className = 'status' + (kind ? ' ' + kind : '');
  }

  function connectWs() {
    if (!/^https?:$/.test(location.protocol)) {
      setStatusText('Page ouverte sans serveur : seul le mode démo marche.', 'err');
      return;
    }
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    ws.onopen = () => {
      const u = localStorage.getItem('douane-username');
      setStatusText('Serveur connecté.', 'ok');
      if (u && !demoBox.checked) sendConnect(u);
    };
    ws.onmessage = (m) => {
      let ev;
      try { ev = JSON.parse(m.data); } catch { return; }
      if (ev.type === 'status') {
        serverStatus = ev;
        setStatusText(ev.message, ev.state === 'connected' ? 'ok' : ev.state === 'error' ? 'err' : '');
        return;
      }
      if (!demoBox.checked) handleEvent(ev);
    };
    ws.onclose = () => {
      setStatusText('Serveur déconnecté, nouvelle tentative…', 'err');
      setTimeout(connectWs, 3000);
    };
  }
  function sendConnect(u) {
    if (ws && ws.readyState === 1 && (!serverStatus || serverStatus.username !== u || ['error', 'idle', 'ended'].includes(serverStatus.state))) {
      ws.send(JSON.stringify({ type: 'connect', username: u }));
    }
  }

  // ---------------------------------------------------------------- mode démo
  const FAKE_NAMES = ['Lea', 'Yanis', 'mimi_33', 'Kenzo', 'Sarah.b', 'Lucas', 'Ines', 'Noah_off', 'Jade', 'Rayan', 'Chloé', 'Adam', 'Manon', 'Ilyes', 'Emma', 'Nathan', 'Lina', 'Hugo', 'Zoé', 'Sofiane', 'Camille', 'Enzo', 'Maëlys', 'Théo', 'Anaïs', 'Mehdi', 'Louna', 'Gabin', 'Nour', 'Tom'];
  const FAKE_COMMENTS = ['Je dois aller chez le dentiste', 'Laisse-moi passer stp', 'Ma femme est enceinte !', 'je suis en retard au travail', 'trop drôle ce live', 'coucou depuis Lyon', 'je ramène des croissants', "j'ai rien fait monsieur", 'bonsoir tout le monde', "c'est mon anniversaire"];
  const fakeUsers = FAKE_NAMES.map((n, i) => ({ id: 'demo-' + i, name: n, avatar: '' }));
  let demoTimer = null;
  function demoTick() {
    const u = pick(fakeUsers);
    const r = Math.random();
    if (r < 0.45) {
      const comment = state.phase === 'vote' && Math.random() < 0.7 ? pick(['passe', 'prison', 'demi-tour', 'passe', 'p', 'prison']) : pick(FAKE_COMMENTS);
      handleEvent({ type: 'chat', user: u, comment });
    } else if (r < 0.55) handleEvent({ type: 'join', user: u });
    else if (r < 0.9) handleEvent({ type: 'like', user: u, count: Math.floor(rand(5, 40)) });
    else if (r < 0.98) {
      const g = pick([{ n: 'Rose', d: 1 }, { n: 'Rose', d: 1 }, { n: 'GG', d: 5 }, { n: 'Doughnut', d: 30 }, { n: 'Perfume', d: 99 }, { n: 'Hand Hearts', d: 199 }]);
      handleEvent({ type: 'gift', user: u, giftName: g.n, diamonds: g.d, count: g.d === 1 ? Math.ceil(rand(1, 6)) : 1 });
    } else handleEvent({ type: 'follow', user: u });
    demoTimer = setTimeout(demoTick, rand(250, 900));
  }
  function setDemo(on) {
    clearTimeout(demoTimer);
    localStorage.setItem('douane-demo', on ? '1' : '0');
    if (on) demoTick();
    else if (ws && ws.readyState === 1) {
      const u = localStorage.getItem('douane-username');
      if (u) sendConnect(u);
    }
  }

  // ---------------------------------------------------------------- panneau
  function openPanel() { panel.classList.remove('hidden'); }
  function closePanel() { panel.classList.add('hidden'); unlockAudio(); keepAwake(); }

  let taps = [];
  $('secret').addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const t = Date.now();
    taps = taps.filter((x) => t - x < 900);
    taps.push(t);
    if (taps.length >= 3) { taps = []; openPanel(); }
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'p' || e.key === 'Escape') panel.classList.toggle('hidden'); });

  $('btnConnect').addEventListener('click', () => {
    const u = userInput.value.trim().replace(/^@/, '');
    if (!u) return;
    localStorage.setItem('douane-username', u);
    demoBox.checked = false;
    setDemo(false);
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'connect', username: u }));
    else setStatusText('Serveur pas encore connecté…', 'err');
  });
  demoBox.addEventListener('change', () => setDemo(demoBox.checked));
  const voiceBox = $('voice');
  voiceBox.checked = voiceOn;
  voiceBox.addEventListener('change', () => {
    voiceOn = voiceBox.checked;
    localStorage.setItem('douane-voice', voiceOn ? '1' : '0');
    if (!voiceOn && synth) synth.cancel();
    else { unlockVoice(); say('La voix est activée.', true); }
  });
  $('btnClose').addEventListener('click', closePanel);
  $('btnSound').addEventListener('click', () => {
    unlockAudio();
    // Sur iPhone, la toute première phrase doit être lancée directement pendant le toucher
    let voiceInfo = 'voix indisponible';
    if (synth) {
      try {
        synth.cancel();
        pickVoice();
        const u = new SpeechSynthesisUtterance('Bonjour ! Je suis le douanier du live.');
        u.lang = 'fr-FR';
        if (frVoice) u.voice = frVoice;
        u.rate = CFG.voiceRate || 1.1;
        synth.speak(u);
        voiceUnlocked = true;
        speaking = 0;
        voiceInfo = `voix : ${synth.getVoices().length} dispo`;
      } catch (e) { voiceInfo = 'voix : erreur'; }
    }
    setTimeout(() => sfx('passe'), 50);
    $('btnSound').textContent = `${audio && audio.state === 'running' ? '🔊 Son : OK' : '🔇 Son : ' + (audio ? audio.state : 'non')} · ${voiceInfo}`;
  });
  $('btnReset').addEventListener('click', () => {
    if (!confirm('Remettre les compteurs et la file à zéro ?')) return;
    Object.assign(state.stats, { entrees: 0, demitours: 0, prison: 0 });
    state.actionCount = {};
    state.likes = 0;
    state.likeGoal = CFG.likeGoal;
    state.startTime = Date.now();
    state.jailed = [];
    state.queue = [];
    save();
  });

  const me = { id: 'test-moi', name: 'Moi (test)', avatar: '' };
  panel.querySelectorAll('[data-test]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.test;
    const u = pick(fakeUsers);
    if (k === 'like') handleEvent({ type: 'like', user: u, count: 100 });
    else if (k === 'follow') handleEvent({ type: 'follow', user: u });
    else if (k === 'join') for (let i = 0; i < 10; i++) handleEvent({ type: 'join', user: { id: 'j' + Math.random(), name: pick(FAKE_NAMES) + Math.floor(rand(1, 99)) } });
    else handleEvent({ type: 'gift', user: k === 'force' ? me : u, giftName: 'Test', action: k, count: 1 });
  }));
  panel.querySelectorAll('[data-vote]').forEach((b) => b.addEventListener('click', () => {
    if (state.phase !== 'vote') return;
    for (let i = 0; i < 3; i++) handleEvent({ type: 'chat', user: { id: 'v' + Math.random(), name: 'votant' }, comment: CFG.commands[b.dataset.vote][0] });
  }));

  // Mode vidéo promo (?promo) : permet d'envoyer des événements à la main
  if (params.has('promo')) { window.douaneEvent = handleEvent; window.douaneState = state; }

  // ---------------------------------------------------------------- démarrage
  const savedUser = params.get('user') || localStorage.getItem('douane-username') || '';
  if (params.get('user')) localStorage.setItem('douane-username', savedUser);
  userInput.value = savedUser;
  const demoOn = params.has('demo') ? params.get('demo') !== '0' : localStorage.getItem('douane-demo') === '1';
  demoBox.checked = demoOn;
  if (demoOn) setDemo(true);
  if (!savedUser && !demoOn) openPanel();
  if (params.has('admin')) openPanel();

  resize();
  connectWs();
  requestAnimationFrame(frame);
})();
