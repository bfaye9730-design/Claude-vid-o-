// Station Comète — logique du jeu (navigateur)
(() => {
  'use strict';

  const cfg = window.GAME_CONFIG;
  const params = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rand = (a, b) => a + Math.random() * (b - a);

  // ======================================================================
  // Mise à l'échelle de la scène 1080×1920
  // ======================================================================
  const stage = $('stage');
  function fit() {
    const s = Math.min(innerWidth / 1080, innerHeight / 1920);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  stage.style.transformOrigin = '50% 50%';
  addEventListener('resize', fit);
  fit();

  $('title').textContent = cfg.title;
  $('subtitle').textContent = cfg.subtitle;
  $('host-name').textContent = cfg.hostName;
  if (params.has('clean')) document.body.classList.add('clean');

  // ======================================================================
  // Utilitaires spectateurs
  // ======================================================================
  const COLORS = ['#ff6b81', '#ffb84d', '#5cf29a', '#4dc3ff', '#b28dff', '#ff8de1', '#ffe94d', '#6bffea'];
  function colorFor(id) {
    let h = 0;
    for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) | 0;
    return COLORS[Math.abs(h) % COLORS.length];
  }
  const safeUrl = (u) => (typeof u === 'string' && /^https:\/\/[^\s"'()\\]+$/.test(u) ? u : '');
  const initial = (name) => (Array.from(String(name).trim())[0] || '?').toUpperCase();

  // Nom prononçable par la voix : sans emoji ni symboles, raccourci.
  function spokenName(name) {
    const clean = String(name)
      .normalize('NFC')
      .replace(/[^\p{L}\p{N} '\-]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 22);
    return clean || 'astronaute mystère';
  }

  function avatarEl(user) {
    const el = document.createElement('div');
    el.className = 'avatar';
    el.style.backgroundColor = colorFor(user.id);
    const url = safeUrl(user.avatar);
    if (url) el.style.backgroundImage = `url("${url}")`;
    else el.textContent = initial(user.name);
    return el;
  }

  const imgCache = new Map();
  function avatarImg(user) {
    const url = safeUrl(user.avatar);
    if (!url) return null;
    let e = imgCache.get(url);
    if (!e) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      e = { img, ok: false };
      img.onload = () => (e.ok = true);
      img.src = url;
      imgCache.set(url, e);
    }
    return e.ok ? e.img : null;
  }

  // ======================================================================
  // Son (synthétisé, aucun fichier nécessaire)
  // ======================================================================
  let audio = null;
  const soundOn = cfg.sounds && !params.has('mute');
  function tone(freq, dur, { type = 'sine', vol = 0.15, slide = 0, delay = 0 } = {}) {
    if (!audio || !soundOn) return;
    const t = audio.currentTime + delay;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + dur);
  }
  function noise(dur, vol = 0.2) {
    if (!audio || !soundOn) return;
    const len = Math.floor(audio.sampleRate * dur);
    const buf = audio.createBuffer(1, len, audio.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audio.createBufferSource();
    const f = audio.createBiquadFilter();
    const g = audio.createGain();
    src.buffer = buf;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(3000, audio.currentTime);
    f.frequency.exponentialRampToValueAtTime(200, audio.currentTime + dur);
    g.gain.value = vol;
    src.connect(f).connect(g).connect(audio.destination);
    src.start();
  }
  const sfx = {
    next: () => { tone(660, 0.12); tone(880, 0.15, { delay: 0.1 }); },
    accept: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { type: 'triangle', delay: i * 0.08 })),
    refuse: () => { tone(220, 0.5, { type: 'sawtooth', vol: 0.1, slide: -120 }); noise(0.6, 0.15); },
    sparkle: () => [1200, 1600, 2000].forEach((f, i) => tone(f, 0.15, { vol: 0.06, delay: i * 0.05 })),
    whoosh: () => { noise(2.2, 0.25); tone(90, 2, { type: 'sawtooth', vol: 0.06, slide: 300 }); },
    boom: () => { noise(1.5, 0.4); tone(60, 1.2, { type: 'sine', vol: 0.4, slide: -30 }); },
    warp: () => tone(120, 3, { type: 'sawtooth', vol: 0.08, slide: 1500 }),
    pop: () => tone(900, 0.08, { type: 'square', vol: 0.05 }),
  };

  // ======================================================================
  // Voix (synthèse vocale du navigateur)
  // ======================================================================
  const tts = 'speechSynthesis' in window && cfg.voice.enabled && !params.has('mute') ? window.speechSynthesis : null;
  let voice = null;
  function pickVoice() {
    if (!tts) return;
    const voices = tts.getVoices().filter((v) => v.lang.toLowerCase().startsWith(cfg.voice.lang.slice(0, 2)));
    voice = voices.find((v) => /google|natural|neural|online/i.test(v.name)) || voices[0] || null;
  }
  if (tts) {
    pickVoice();
    tts.onvoiceschanged = pickVoice;
  }

  const speechQueue = [];
  let speaking = false;
  // Renvoie une promesse résolue quand la phrase est finie (ou après un délai de secours).
  function speak(text, { important = true } = {}) {
    return new Promise((resolve) => {
      // Pas de voix disponible (ex. navigateur sans synthèse vocale) : on n'attend pas.
      if (!tts || !started || (!voice && !tts.getVoices().length)) return resolve();
      if (!important && speechQueue.length >= 2) return resolve(); // évite les embouteillages
      speechQueue.push({ text, resolve });
      pumpSpeech();
    });
  }
  function pumpSpeech() {
    if (speaking || !speechQueue.length) return;
    const { text, resolve } = speechQueue.shift();
    speaking = true;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = cfg.voice.lang;
    if (voice) u.voice = voice;
    u.rate = cfg.voice.rate;
    u.pitch = cfg.voice.pitch;
    u.volume = cfg.voice.volume;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      speaking = false;
      resolve();
      pumpSpeech();
    };
    u.onend = finish;
    u.onerror = finish;
    setTimeout(finish, 2000 + text.length * 80); // secours si la voix ne répond pas
    tts.speak(u);
  }

  // ======================================================================
  // État du jeu
  // ======================================================================
  let started = false;
  let queue = []; // { user, priority, at }
  let current = null;
  const crew = []; // spectateurs acceptés (pour l'orbite)
  const donors = new Map(); // id → { user, total }
  const score = { accepted: 0, refused: 0 };
  let fuel = 0;
  let fuelGoal = cfg.likeGoal;

  const normalize = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const keywords = cfg.joinKeywords.map(normalize);
  const wantsToJoin = (text) => normalize(text).split(/[^\p{L}\p{N}]+/u).some((w) => keywords.includes(w));

  function enqueue(user, priority = 0) {
    if (current && current.user.id === user.id) return;
    const existing = queue.find((q) => q.user.id === user.id);
    if (existing) {
      existing.priority += priority;
      existing.user = user;
    } else {
      if (queue.length >= cfg.maxQueue && priority === 0) return;
      queue.push({ user, priority, at: performance.now() });
    }
    queue.sort((a, b) => b.priority - a.priority || a.at - b.at);
    if (queue.length > cfg.maxQueue) queue.length = cfg.maxQueue;
    renderQueue();
  }

  function renderQueue() {
    const list = $('queue-list');
    list.replaceChildren();
    if (!queue.length) {
      const li = document.createElement('li');
      li.className = 'empty-line';
      li.textContent = `Écris « ${cfg.joinKeywords[0].toUpperCase()} » !`;
      list.append(li);
    }
    queue.slice(0, 5).forEach((q, i) => {
      const li = document.createElement('li');
      if (q.priority > 0) li.className = 'vip';
      const n = document.createElement('span');
      n.className = 'n';
      n.textContent = `${i + 1}. ${q.user.name}`;
      li.append(avatarEl(q.user), n);
      if (q.priority > 0) {
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = 'VIP';
        li.append(tag);
      }
      list.append(li);
    });
    if (queue.length > 5) {
      const li = document.createElement('li');
      li.className = 'empty-line';
      li.textContent = `+ ${queue.length - 5} autres`;
      list.append(li);
    }
    $('stat-queue').textContent = queue.length;
  }

  function renderDonors() {
    const list = $('donor-list');
    list.replaceChildren();
    const top = [...donors.values()].sort((a, b) => b.total - a.total).slice(0, 5);
    if (!top.length) {
      const li = document.createElement('li');
      li.className = 'empty-line';
      li.textContent = 'Envoie un cadeau 🎁';
      list.append(li);
    }
    top.forEach((d, i) => {
      const li = document.createElement('li');
      const n = document.createElement('span');
      n.className = 'n';
      n.textContent = `${['🥇', '🥈', '🥉', '4.', '5.'][i]} ${d.user.name}`;
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = `${d.total} 💎`;
      li.append(avatarEl(d.user), n, tag);
      list.append(li);
    });
  }

  function renderScore() {
    $('stat-accepted').textContent = score.accepted;
    $('stat-refused').textContent = score.refused;
  }

  function renderFuel() {
    $('fuel-count').textContent = `${fuel} / ${fuelGoal}`;
    $('fuel-fill').style.width = `${Math.min(100, (fuel / fuelGoal) * 100)}%`;
  }

  function toast(user, text, kind = '') {
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    const t = document.createElement('span');
    t.className = 't';
    t.textContent = text;
    el.append(avatarEl(user), t);
    const box = $('toasts');
    box.prepend(el);
    while (box.children.length > 5) box.lastChild.remove();
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 400);
    }, 4500);
  }

  let announceTimer = 0;
  function announce(big, small = '') {
    const el = $('announce');
    el.classList.remove('show');
    el.replaceChildren(document.createTextNode(big));
    if (small) {
      const s = document.createElement('small');
      s.textContent = small;
      el.append(s);
    }
    void el.offsetWidth; // relance l'animation
    el.classList.add('show');
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => el.classList.remove('show'), 3000);
  }

  // ======================================================================
  // Entretiens : la commandante reçoit les candidats un par un
  // ======================================================================
  function showWaiting() {
    $('interview').classList.add('empty');
    $('waiting').textContent = queue.length
      ? '…'
      : `🛰️ La station recrute !\nÉcris « ${cfg.joinKeywords[0].toUpperCase()} » dans le chat pour candidater`;
    $('waiting').style.whiteSpace = 'pre-line';
  }

  async function interviewLoop() {
    for (;;) {
      if (!started || !queue.length) {
        showWaiting();
        await sleep(400);
        continue;
      }
      current = queue.shift();
      renderQueue();
      const { user } = current;
      const job = pick(cfg.jobs);
      const motivation = pick(cfg.motivations);

      const av = $('cand-avatar');
      av.replaceWith(Object.assign(avatarEl(user), { id: 'cand-avatar' }));
      $('cand-name').textContent = user.name;
      $('cand-bubble').textContent = `« Je suis ${job}. ${motivation} »`;
      $('stamp').className = '';
      $('interview').classList.remove('empty');
      sfx.next();

      const t0 = performance.now();
      await speak(`Candidat suivant : ${spokenName(user.name)}. Je suis ${job}. ${motivation}`);
      await sleep(Math.max(0, cfg.interviewSeconds * 1000 - (performance.now() - t0)));

      const gifted = donors.get(user.id)?.total || 0;
      const vip = gifted >= cfg.vipDiamonds;
      const ok = vip || Math.random() < cfg.acceptRate;
      const stamp = $('stamp');
      stamp.textContent = ok ? (vip ? 'VIP ✔' : 'ACCEPTÉ') : 'REFUSÉ';
      stamp.className = `show ${ok ? 'ok' : 'ko'}`;

      if (ok) {
        score.accepted++;
        sfx.accept();
        fx.confetti(540, 700, 80);
        fx.board(user);
      } else {
        score.refused++;
        sfx.refuse();
        fx.eject(user);
      }
      renderScore();
      const line = pick(ok ? cfg.acceptLines : cfg.refuseLines).replace('{name}', spokenName(user.name));
      const said = speak(line);
      await Promise.all([said, sleep(cfg.verdictSeconds * 1000)]);

      $('interview').classList.add('empty');
      current = null;
      await sleep(450);
    }
  }

  // ======================================================================
  // Événements du LIVE
  // ======================================================================
  function tierFor(value) {
    let tier = null;
    for (const t of cfg.giftTiers) if (value >= t.min) tier = t;
    return tier;
  }

  function onEvent(e) {
    const user = e.user || { id: 'inconnu', name: 'Inconnu', avatar: '' };
    switch (e.type) {
      case 'comment':
        if (wantsToJoin(e.text || '')) {
          const wasThere = queue.some((q) => q.user.id === user.id);
          enqueue(user);
          if (!wasThere) sfx.pop();
        }
        break;

      case 'gift': {
        const count = Math.max(1, e.count || 1);
        const value = (e.diamonds || 1) * count;
        const d = donors.get(user.id) || { user, total: 0 };
        d.user = user;
        d.total += value;
        donors.set(user.id, d);
        renderDonors();
        enqueue(user, value); // un cadeau fait passer devant dans la file
        toast(user, `${user.name} : ${count > 1 ? count + '× ' : ''}${e.giftName || 'cadeau'} 🎁`, 'gift');
        const tier = tierFor(value);
        if (tier) fx[tier.effect]?.(user, value);
        if (value >= cfg.speakGiftsFrom) {
          speak(`Merci ${spokenName(user.name)} pour ${count > 1 ? count + ' ' : ''}${e.giftName || 'ce cadeau'} !`, { important: false });
        }
        break;
      }

      case 'like':
        fuel += Math.max(1, e.count || 1);
        if (fuel >= fuelGoal) {
          fuel = 0;
          fuelGoal = Math.round(fuelGoal * cfg.likeGoalGrowth);
          fx.warp();
          announce('HYPERESPACE !', 'Merci pour les likes ❤️');
          speak('Carburant au maximum ! Passage en hyperespace !', { important: false });
        }
        renderFuel();
        break;

      case 'follow':
        toast(user, `${user.name} rejoint la base ❤️`, 'follow');
        fx.stars(user, 1);
        break;

      case 'share':
        toast(user, `${user.name} a partagé le signal 📡`);
        break;

      case 'viewers':
        viewers = e.count;
        renderStatus();
        break;
    }
  }

  // ======================================================================
  // Connexion au serveur
  // ======================================================================
  let serverStatus = null;
  let viewers = 0;
  let wsOpen = false;
  function renderStatus() {
    const s = serverStatus;
    let txt = wsOpen ? '● serveur OK' : '○ serveur déconnecté';
    if (s) {
      if (s.mode === 'demo') txt += ' · mode démo';
      else if (s.mode === 'live') txt += s.connected ? ` · LIVE @${s.username}` : ` · en attente du LIVE @${s.username}`;
      else txt += ' · test (aucun LIVE)';
    }
    if (viewers) txt += ` · 👀 ${viewers}`;
    $('status').textContent = txt;
  }

  // Sur iPhone, Safari coupe la connexion quand on passe sur une autre app.
  // On surveille donc le lien et on le rétablit dès qu'il est muet ou fermé.
  let ws = null;
  let lastMsg = 0;
  let reconnectTimer = 0;
  function connect() {
    clearTimeout(reconnectTimer);
    if (ws) {
      ws.onopen = ws.onclose = ws.onmessage = null;
      try { ws.close(); } catch { /* déjà fermé */ }
    }
    const sock = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    ws = sock;
    lastMsg = Date.now();
    sock.onopen = () => { wsOpen = true; lastMsg = Date.now(); renderStatus(); };
    sock.onclose = () => {
      if (ws !== sock) return;
      wsOpen = false;
      renderStatus();
      reconnectTimer = setTimeout(connect, 2000);
    };
    sock.onmessage = (m) => {
      lastMsg = Date.now();
      let msg;
      try { msg = JSON.parse(m.data); } catch { return; }
      if (msg.kind === 'status') { serverStatus = msg.status; renderStatus(); }
      else if (msg.kind === 'event' && started) onEvent(msg.event);
    };
  }
  // Le serveur envoie un signal toutes les 15 s : sans nouvelles depuis 35 s, on se reconnecte.
  function checkConnection() {
    if (!ws || ws.readyState > 1 || Date.now() - lastMsg > 35000) connect();
  }
  setInterval(checkConnection, 5000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkConnection();
  });
  addEventListener('pageshow', checkConnection);
  addEventListener('online', connect);

  // ======================================================================
  // Décor animé (canvas)
  // ======================================================================
  const canvas = $('sky');
  const ctx = canvas.getContext('2d');
  const W = 1080, H = 1920;
  const CX = 540, CY = 760; // point de fuite des étoiles
  const STATION = { x: 800, y: 1235 };

  const stars = Array.from({ length: 260 }, () => newStar(true));
  function newStar(anywhere) {
    return { a: rand(0, Math.PI * 2), d: anywhere ? rand(0, 1300) : rand(0, 60), z: rand(0.2, 1), tw: rand(0, 6) };
  }

  let particles = [];
  let flash = 0;
  let warpT = 0;
  const flyers = []; // avatars en mouvement (embarquement / éjection / fusée)

  function drawAvatar(user, x, y, r, alpha = 1, rot = 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = colorFor(user.id);
    ctx.fill();
    ctx.lineWidth = Math.max(2, r * 0.12);
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.clip();
    const img = avatarImg(user);
    if (img) ctx.drawImage(img, -r, -r, r * 2, r * 2);
    else {
      ctx.fillStyle = '#fff';
      ctx.font = `900 ${r}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initial(user.name), 0, r * 0.06);
    }
    ctx.restore();
  }

  const fx = {
    stars(user, value = 1) {
      sfx.sparkle();
      const n = Math.min(14, 3 + value * 2);
      for (let i = 0; i < n; i++) {
        particles.push({ kind: 'shoot', x: rand(-200, W), y: rand(-300, 500), vx: rand(700, 1000), vy: rand(500, 750), life: 0, max: rand(1.2, 2), size: rand(2, 4), delay: i * 0.08 });
      }
    },
    meteors(user) {
      sfx.boom();
      for (let i = 0; i < 40; i++) {
        particles.push({ kind: 'meteor', x: rand(0, W + 600), y: rand(-600, -50), vx: rand(-700, -500), vy: rand(900, 1300), life: 0, max: 2.6, size: rand(6, 16), delay: rand(0, 2) });
      }
      announce('☄️ PLUIE DE MÉTÉORES', user.name);
    },
    rocket(user) {
      sfx.whoosh();
      flyers.push({ kind: 'rocket', user, x: rand(260, 820), y: H + 200, t: 0, dur: 3.6 });
      announce('🚀 DÉCOLLAGE !', user.name);
    },
    supernova(user) {
      sfx.boom();
      flash = 1;
      particles.push({ kind: 'ring', x: CX, y: CY, life: 0, max: 1.8 });
      fx.confetti(CX, CY, 220, 1400);
      announce('💥 SUPERNOVA', `${user.name} est une légende !`);
    },
    warp() {
      sfx.warp();
      warpT = 4;
    },
    confetti(x, y, n, power = 900) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2), s = rand(0.2, 1) * power;
        particles.push({ kind: 'confetti', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 300, life: 0, max: rand(1.5, 2.6), color: pick(COLORS), rot: rand(0, 6), vr: rand(-10, 10), size: rand(10, 18) });
      }
    },
    board(user) {
      flyers.push({ kind: 'board', user, x: 245, y: 665, t: 0, dur: 1.1 });
    },
    eject(user) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      flyers.push({ kind: 'eject', user, x: 245, y: 665, vx: dir * rand(500, 800), vy: rand(-400, -100), t: 0, dur: 2.5 });
    },
  };

  function drawPlanet(t) {
    const px = 120, py = 1930, pr = 430;
    const g = ctx.createRadialGradient(px + 120, py - 160, 40, px, py, pr);
    g.addColorStop(0, '#b28dff');
    g.addColorStop(0.6, '#5a2fb8');
    g.addColorStop(1, '#22104f');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.35);
    ctx.strokeStyle = '#ffd84a55';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, pr * 1.45, pr * 0.28, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.restore();
    // petite lune
    const mx = 960 + Math.cos(t * 0.1) * 20, my = 360 + Math.sin(t * 0.1) * 10;
    ctx.fillStyle = '#d9e4ff';
    ctx.beginPath();
    ctx.arc(mx, my, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#aab8e6';
    [[-12, -8, 10], [14, 10, 7], [6, -20, 5]].forEach(([dx, dy, r]) => {
      ctx.beginPath();
      ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawStation(t) {
    const { x, y } = STATION;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 0.8) * 6);
    // panneaux solaires
    ctx.fillStyle = '#2d5bd8';
    ctx.strokeStyle = '#9fd8ff';
    ctx.lineWidth = 3;
    for (const s of [-1, 1]) {
      ctx.fillRect(s > 0 ? 70 : -190, -26, 120, 52);
      ctx.strokeRect(s > 0 ? 70 : -190, -26, 120, 52);
    }
    ctx.fillStyle = '#c8d2f0';
    ctx.fillRect(-75, -6, 150, 12);
    // anneau tournant
    ctx.rotate(t * 0.25);
    ctx.strokeStyle = '#dfe7ff';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62);
      ctx.stroke();
    }
    // lumières
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.fillStyle = (Math.floor(t * 3) + i) % 2 ? '#ff4d6d' : '#5cf29a';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 62, Math.sin(a) * 62, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // moyeu
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y + Math.sin(t * 0.8) * 6, 26, 0, Math.PI * 2);
    ctx.fill();

    // équipage en orbite (les 14 derniers acceptés)
    const shown = crew.slice(-14);
    shown.forEach((u, i) => {
      const a = t * 0.35 + (i / shown.length) * Math.PI * 2;
      drawAvatar(u, x + Math.cos(a) * 165, y + Math.sin(a) * 120, 26);
    });
    if (crew.length) {
      ctx.fillStyle = '#ffffffcc';
      ctx.font = '800 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Équipage : ${crew.length}`, x, y + 175);
    }
  }

  function drawRocket(f) {
    const p = f.t / f.dur;
    const y = H + 200 - p * p * (H + 600);
    f.y = y;
    ctx.save();
    ctx.translate(f.x, y);
    // flamme
    const fl = 60 + Math.random() * 40;
    const g = ctx.createLinearGradient(0, 70, 0, 70 + fl);
    g.addColorStop(0, '#fff6a8');
    g.addColorStop(0.5, '#ff9b3d');
    g.addColorStop(1, '#ff4d6d00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-26, 70);
    ctx.lineTo(0, 70 + fl);
    ctx.lineTo(26, 70);
    ctx.fill();
    // corps
    ctx.fillStyle = '#f4f6ff';
    ctx.beginPath();
    ctx.moveTo(0, -120);
    ctx.quadraticCurveTo(55, -60, 45, 70);
    ctx.lineTo(-45, 70);
    ctx.quadraticCurveTo(-55, -60, 0, -120);
    ctx.fill();
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath();
    ctx.moveTo(0, -120);
    ctx.quadraticCurveTo(30, -95, 38, -70);
    ctx.lineTo(-38, -70);
    ctx.quadraticCurveTo(-30, -95, 0, -120);
    ctx.fill();
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 45, 20);
      ctx.lineTo(s * 80, 85);
      ctx.lineTo(s * 42, 70);
      ctx.fill();
    }
    ctx.restore();
    drawAvatar(f.user, f.x, y - 10, 32);
    ctx.fillStyle = '#ffd84a';
    ctx.font = '900 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.user.name.slice(0, 18), f.x, y + 170);
    // fumée
    particles.push({ kind: 'smoke', x: f.x + rand(-15, 15), y: y + 90, vx: rand(-60, 60), vy: rand(80, 160), life: 0, max: 1.2, size: rand(14, 26) });
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    // fond
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#070b1f');
    bg.addColorStop(0.55, '#141a4a');
    bg.addColorStop(1, '#2a1559');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // étoiles (fuyantes, accélèrent en hyperespace)
    if (warpT > 0) warpT -= dt;
    const warp = warpT > 0 ? Math.min(1, warpT, 4 - warpT) : 0;
    for (const s of stars) {
      const speed = (12 + s.d * 0.04) * s.z * (1 + warp * 40);
      s.d += speed * dt;
      if (s.d > 1400) Object.assign(s, newStar(false));
      const x = CX + Math.cos(s.a) * s.d, y = CY + Math.sin(s.a) * s.d * 1.3;
      const tw = 0.6 + 0.4 * Math.sin(t * 2 + s.tw);
      if (warp > 0.05) {
        const len = s.d * 0.25 * warp;
        ctx.strokeStyle = `rgba(200,225,255,${0.4 + 0.6 * s.z})`;
        ctx.lineWidth = s.z * 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - Math.cos(s.a) * len, y - Math.sin(s.a) * len * 1.3);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(255,255,255,${tw * s.z})`;
        ctx.fillRect(x, y, s.z * 3, s.z * 3);
      }
    }

    drawPlanet(t);
    drawStation(t);

    // particules
    particles = particles.filter((p) => {
      if (p.delay > 0) { p.delay -= dt; return true; }
      p.life += dt;
      if (p.life > p.max) return false;
      const k = 1 - p.life / p.max;
      if (p.kind === 'shoot' || p.kind === 'meteor') {
        p.x += p.vx * dt * (p.kind === 'shoot' ? 1 : 0.9);
        p.y += p.vy * dt;
        const tail = p.kind === 'shoot' ? 0.12 : 0.18;
        const g = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * tail, p.y - p.vy * tail);
        g.addColorStop(0, p.kind === 'shoot' ? '#ffffff' : '#ffe1a0');
        g.addColorStop(1, '#ffffff00');
        ctx.strokeStyle = g;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * tail, p.y - p.vy * tail);
        ctx.stroke();
        if (p.kind === 'meteor') {
          ctx.fillStyle = '#ff9b3d';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.kind === 'confetti') {
        p.vy += 900 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        ctx.save();
        ctx.globalAlpha = Math.min(1, k * 2);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else if (p.kind === 'smoke') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.fillStyle = `rgba(220,225,255,${0.35 * k})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (2 - k), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = `rgba(255,216,74,${k})`;
        ctx.lineWidth = 30 * k;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (1 - k) * 1300, 0, Math.PI * 2);
        ctx.stroke();
      }
      return true;
    });

    // avatars en mouvement
    for (let i = flyers.length - 1; i >= 0; i--) {
      const f = flyers[i];
      f.t += dt;
      const p = Math.min(1, f.t / f.dur);
      if (f.kind === 'board') {
        const e = 1 - (1 - p) ** 3;
        const x = f.x + (STATION.x - f.x) * e;
        const y = f.y + (STATION.y - f.y) * e - Math.sin(p * Math.PI) * 200;
        drawAvatar(f.user, x, y, 90 - 64 * e);
        if (p >= 1) crew.push(f.user);
      } else if (f.kind === 'eject') {
        f.vy += 200 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        drawAvatar(f.user, f.x, f.y, 90 * (1 - p * 0.7), 1 - p, f.t * 8);
      } else if (f.kind === 'rocket') {
        drawRocket(f);
      }
      if (p >= 1) flyers.splice(i, 1);
    }

    if (flash > 0) {
      ctx.fillStyle = `rgba(255,250,220,${flash})`;
      ctx.fillRect(0, 0, W, H);
      flash = Math.max(0, flash - dt * 1.2);
    }

    requestAnimationFrame(frame);
  }

  // ======================================================================
  // Démarrage
  // ======================================================================
  function start() {
    if (started) return;
    started = true;
    $('start-overlay').classList.add('hidden');
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; }
    // Certains navigateurs ne chargent les voix qu'après une action de l'utilisateur.
    pickVoice();
    keepScreenOn();
  }

  // Empêche l'écran du téléphone de se mettre en veille pendant le LIVE.
  let wakeLock = null;
  async function keepScreenOn() {
    try {
      if ('wakeLock' in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => (wakeLock = null));
      }
    } catch { /* non disponible : penser à désactiver le verrouillage auto */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (started && document.visibilityState === 'visible') keepScreenOn();
  });

  // Garde le serveur en ligne éveillé (les hébergeurs gratuits l'endorment sinon).
  setInterval(() => fetch('/health', { cache: 'no-store' }).catch(() => {}), 4 * 60 * 1000);
  $('start-btn').addEventListener('click', start);
  if (params.has('autostart')) start();

  renderQueue();
  renderDonors();
  renderScore();
  renderFuel();
  renderStatus();
  connect();
  interviewLoop();
  requestAnimationFrame(frame);

  // Accès console pour tester : window.stationComete.onEvent({...})
  window.stationComete = { onEvent, fx };
})();
