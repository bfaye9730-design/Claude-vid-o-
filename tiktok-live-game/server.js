// Station Comète — serveur
// Se connecte à ton LIVE TikTok, transforme chaque événement (commentaire,
// cadeau, like, abonnement, partage) en message simple, et l'envoie à la page
// du jeu par WebSocket.
//
//   node server.js @ton_pseudo      → jeu branché sur ton LIVE
//   node server.js --demo           → faux spectateurs automatiques (test)
//   node server.js                  → aucun LIVE : utilise le panneau de test
//
// En ligne (hébergeur comme Render) : réglages par variables d'environnement
//   TIKTOK_USERNAME  ton pseudo TikTok
//   SIM_CODE         code secret pour utiliser le panneau de test en ligne
//   DEMO=1           active le mode démo

import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const args = process.argv.slice(2);
const DEMO = args.includes('--demo') || process.env.DEMO === '1';
const username = (args.find((a) => !a.startsWith('--')) || process.env.TIKTOK_USERNAME || '')
  .replace(/^@/, '')
  .trim();

// ---------------------------------------------------------------------------
// Serveur web + WebSocket
// ---------------------------------------------------------------------------
const app = express();
app.use(express.static(path.join(__dirname, 'public')));
// La page du jeu appelle cette adresse régulièrement pour que l'hébergeur
// gratuit ne mette pas le serveur en veille pendant le LIVE.
app.get('/health', (_req, res) => res.json({ ok: true }));

// Panneau de test : libre en local, protégé par un code une fois en ligne.
const SIM_CODE = process.env.SIM_CODE || '';
const ONLINE = Boolean(process.env.RENDER || process.env.ONLINE);
const simulationAllowed = (code) => (SIM_CODE ? code === SIM_CODE : !ONLINE);
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

let status = { mode: DEMO ? 'demo' : username ? 'live' : 'offline', connected: false, username };

function broadcast(msg) {
  const data = JSON.stringify(msg);
  for (const client of wss.clients) if (client.readyState === 1) client.send(data);
}

function emit(event) {
  broadcast({ kind: 'event', event: { ...event, ts: Date.now() } });
}

function setStatus(patch) {
  status = { ...status, ...patch };
  broadcast({ kind: 'status', status });
}

// Signal régulier : permet à la page du jeu de voir que la connexion est vivante.
setInterval(() => broadcast({ kind: 'ping' }), 15000);

wss.on('connection', (socket) => {
  socket.send(JSON.stringify({ kind: 'status', status }));
  // Le panneau de test (control.html) envoie de faux événements par ici.
  socket.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw);
      if (msg.kind === 'simulate' && msg.event && typeof msg.event.type === 'string') {
        if (simulationAllowed(String(msg.code || ''))) emit(msg.event);
        else socket.send(JSON.stringify({ kind: 'simDenied' }));
      }
    } catch {
      /* message ignoré */
    }
  });
});

// ---------------------------------------------------------------------------
// Normalisation des événements TikTok
// (les noms de champs varient selon la version du protocole : on teste les deux)
// ---------------------------------------------------------------------------
function normUser(u = {}) {
  const id = u.uniqueId || u.displayId || u.userId || u.id || 'inconnu';
  const avatar =
    u.profilePicture?.url?.[0] ||
    u.profilePicture?.urls?.[0] ||
    u.avatarThumb?.urlList?.[0] ||
    u.avatarMedium?.urlList?.[0] ||
    '';
  return { id: String(id), name: u.nickname || String(id), avatar };
}

function normGift(d) {
  const details = d.giftDetails || d.gift || d.extendedGiftInfo || {};
  return {
    giftId: Number(d.giftId) || 0,
    giftName: details.giftName || details.name || `Cadeau #${d.giftId}`,
    diamonds: Number(details.diamondCount) || 1,
    // giftType 1 = cadeau « en série » (combo) : TikTok envoie un message à
    // chaque clic, puis un dernier avec repeatEnd = true.
    streakable: Number(details.giftType ?? details.type) === 1,
    repeatEnd: Boolean(d.repeatEnd),
    count: Number(d.repeatCount) || Number(d.comboCount) || 1,
    image: details.giftImage?.giftPictureUrl || details.image?.urlList?.[0] || details.icon?.urlList?.[0] || '',
  };
}

// ---------------------------------------------------------------------------
// Connexion au LIVE
// ---------------------------------------------------------------------------
async function connectLive() {
  const { TikTokLiveConnection, WebcastEvent, ControlEvent } = await import('tiktok-live-connector');
  const options = { enableExtendedGiftInfo: true, processInitialData: false };
  if (process.env.EULER_API_KEY) options.apiKey = process.env.EULER_API_KEY;

  let retryDelay = 5000;

  const start = async () => {
    const connection = new TikTokLiveConnection(username, options);

    connection.on(WebcastEvent.CHAT, (d) => emit({ type: 'comment', user: normUser(d.user), text: d.comment || '' }));

    connection.on(WebcastEvent.GIFT, (d) => {
      const g = normGift(d);
      // On attend la fin d'une série pour compter le total en une fois.
      if (g.streakable && !g.repeatEnd) return;
      emit({ type: 'gift', user: normUser(d.user), ...g });
    });

    connection.on(WebcastEvent.LIKE, (d) =>
      emit({ type: 'like', user: normUser(d.user), count: Number(d.likeCount) || 1, total: Number(d.totalLikeCount) || 0 })
    );
    connection.on(WebcastEvent.FOLLOW, (d) => emit({ type: 'follow', user: normUser(d.user) }));
    connection.on(WebcastEvent.SHARE, (d) => emit({ type: 'share', user: normUser(d.user) }));
    connection.on(WebcastEvent.MEMBER, (d) => emit({ type: 'join', user: normUser(d.user) }));
    connection.on(WebcastEvent.ROOM_USER, (d) => emit({ type: 'viewers', count: Number(d.viewerCount) || 0 }));

    connection.on(WebcastEvent.STREAM_END, () => {
      console.log('⏹  Le LIVE est terminé.');
      setStatus({ connected: false });
    });
    connection.on(ControlEvent.DISCONNECTED, () => {
      console.log('⚠️  Déconnecté. Nouvelle tentative dans', retryDelay / 1000, 's');
      setStatus({ connected: false });
      setTimeout(start, retryDelay);
    });
    connection.on(ControlEvent.ERROR, (err) => console.error('Erreur TikTok :', err?.info || err?.message || err));

    try {
      const state = await connection.connect();
      retryDelay = 5000;
      console.log(`✅ Connecté au LIVE de @${username} (salle ${state.roomId})`);
      setStatus({ connected: true });
    } catch (err) {
      const reason = err?.constructor?.name === 'UserOfflineError' ? `@${username} n'est pas en LIVE` : err?.message || err;
      console.log(`❌ Connexion impossible : ${reason}. Nouvelle tentative dans ${retryDelay / 1000} s`);
      setStatus({ connected: false });
      setTimeout(start, retryDelay);
      retryDelay = Math.min(retryDelay * 2, 60000);
    }
  };

  start();
}

// ---------------------------------------------------------------------------
// Mode démo : faux spectateurs
// ---------------------------------------------------------------------------
function startDemo() {
  const names = ['Lina', 'Yanis', 'Chloé', 'Mehdi', 'Inès', 'Lucas', 'Sofia', 'Noah', 'Jade', 'Rayan', 'Emma', 'Adam', 'Léa', 'Hugo', 'Nour', 'Sami'];
  const gifts = [
    { giftName: 'Rose', diamonds: 1 },
    { giftName: 'Coeur', diamonds: 5 },
    { giftName: 'Donut', diamonds: 30 },
    { giftName: 'Fusée', diamonds: 100 },
    { giftName: 'Galaxie', diamonds: 1000 },
  ];
  const comments = ['go', 'trop bien', 'je veux monter !', 'go', 'salut', 'embarquer', '🔥🔥', 'go go go'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const user = () => {
    const n = pick(names);
    return { id: n.toLowerCase() + Math.floor(Math.random() * 90 + 10), name: n, avatar: '' };
  };

  setStatus({ connected: true });
  setInterval(() => {
    const r = Math.random();
    if (r < 0.45) emit({ type: 'comment', user: user(), text: pick(comments) });
    else if (r < 0.75) emit({ type: 'like', user: user(), count: Math.ceil(Math.random() * 15) });
    else if (r < 0.87) emit({ type: 'gift', user: user(), count: 1, ...pick(gifts.slice(0, Math.random() < 0.85 ? 3 : 5)) });
    else if (r < 0.95) emit({ type: 'follow', user: user() });
    else emit({ type: 'share', user: user() });
  }, 1200);
}

// ---------------------------------------------------------------------------
server.listen(PORT, () => {
  console.log('\n🚀 Station Comète');
  console.log(`   Jeu            → http://localhost:${PORT}/`);
  console.log(`   Panneau de test → http://localhost:${PORT}/control.html\n`);
  if (DEMO) {
    console.log('🎭 Mode démo : de faux spectateurs arrivent automatiquement.');
    startDemo();
  } else if (username) {
    console.log(`📡 Connexion au LIVE de @${username}…`);
    connectLive();
  } else {
    console.log('ℹ️  Aucun pseudo donné : lance "npm start -- ton_pseudo" pour brancher ton LIVE.');
    console.log('   En attendant, utilise le panneau de test pour simuler des spectateurs.');
  }
});
