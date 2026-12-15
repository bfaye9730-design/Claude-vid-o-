// Serveur du jeu "Douane du Live".
// 1. Sert la page du jeu (dossier public/).
// 2. Se connecte au live TikTok et renvoie les cadeaux, commentaires, likes...
//    à la page du jeu par WebSocket.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = process.env.PORT || 3000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (urlPath === '/health') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end('ok');
  }
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('Introuvable');
    }
    res.writeHead(200, {
      'content-type': MIME[path.extname(file)] || 'application/octet-stream',
      'cache-control': 'no-cache',
    });
    res.end(data);
  });
});

// ---------- Connexion TikTok ----------

let tiktok = null;
let currentUsername = process.env.TIKTOK_USERNAME || '';
let status = { state: 'idle', username: currentUsername, message: 'Pas connecté' };
let retryTimer = null;

const wss = new WebSocketServer({ server, path: '/ws' });

function broadcast(msg) {
  const data = JSON.stringify(msg);
  for (const client of wss.clients) {
    if (client.readyState === 1) client.send(data);
  }
}

function setStatus(state, message) {
  status = { state, username: currentUsername, message };
  console.log(`[tiktok] ${state}: ${message}`);
  broadcast({ type: 'status', ...status });
}

function firstUrl(img) {
  if (!img) return '';
  return img.urlList?.[0] || img.url?.[0] || img.urls?.[0] || '';
}

// Rend les infos d'un spectateur identiques quelle que soit la version des données TikTok.
function normUser(u = {}) {
  const id = u.uniqueId || u.displayId || u.userId || u.idStr || String(u.id || '') || 'anonyme';
  return {
    id: String(id),
    name: u.nickname || String(id),
    avatar:
      firstUrl(u.avatarThumb) ||
      firstUrl(u.avatarMedium) ||
      firstUrl(u.avatarLarge) ||
      firstUrl(u.profilePicture) ||
      u.profilePictureUrl ||
      '',
  };
}

function stopTikTok() {
  clearTimeout(retryTimer);
  if (tiktok) {
    tiktok.removeAllListeners?.();
    try { tiktok.disconnect(); } catch { /* déjà fermé */ }
    tiktok = null;
  }
}

function startTikTok(username) {
  stopTikTok();
  currentUsername = String(username || '').trim().replace(/^@/, '');
  if (!currentUsername) {
    setStatus('idle', 'Pas de pseudo TikTok');
    return;
  }
  setStatus('connecting', `Connexion au live de @${currentUsername}...`);

  const conn = new TikTokLiveConnection(currentUsername, {
    processInitialData: false,
    enableExtendedGiftInfo: true,
  });
  tiktok = conn;

  conn.on(WebcastEvent.CHAT, (d) => {
    broadcast({ type: 'chat', user: normUser(d.user), comment: String(d.comment ?? d.content ?? '') });
  });

  conn.on(WebcastEvent.GIFT, (d) => {
    const gift = d.gift || d.giftDetails || d.extendedGiftInfo || {};
    const giftType = gift.type ?? gift.giftType ?? d.giftType ?? 0;
    const repeatEnd = Boolean(d.repeatEnd);
    // Les cadeaux "en série" (type 1, ex : Rose x15) envoient plusieurs messages :
    // on ne compte que le dernier, qui contient le total.
    if (giftType === 1 && !repeatEnd) return;
    broadcast({
      type: 'gift',
      user: normUser(d.user),
      giftId: d.giftId ?? gift.id,
      giftName: String(gift.name || gift.giftName || d.extendedGiftInfo?.name || ''),
      diamonds: Number(gift.diamondCount ?? gift.diamond_count ?? d.extendedGiftInfo?.diamond_count ?? 1) || 1,
      count: Number(d.repeatCount) || 1,
      image: firstUrl(gift.image) || firstUrl(gift.icon) || firstUrl(gift.giftImage) || '',
    });
  });

  conn.on(WebcastEvent.LIKE, (d) => {
    broadcast({ type: 'like', user: normUser(d.user), count: Number(d.count ?? d.likeCount) || 1, total: Number(d.total ?? d.totalLikeCount) || 0 });
  });

  conn.on(WebcastEvent.MEMBER, (d) => broadcast({ type: 'join', user: normUser(d.user) }));
  conn.on(WebcastEvent.FOLLOW, (d) => broadcast({ type: 'follow', user: normUser(d.user) }));
  conn.on(WebcastEvent.SHARE, (d) => broadcast({ type: 'share', user: normUser(d.user) }));

  conn.on(WebcastEvent.STREAM_END, () => {
    setStatus('ended', 'Le live est terminé');
    scheduleRetry(30);
  });
  conn.on(ControlEvent.DISCONNECTED, () => {
    if (tiktok !== conn) return;
    setStatus('disconnected', 'Déconnecté, nouvelle tentative...');
    scheduleRetry(10);
  });
  conn.on(ControlEvent.ERROR, (err) => console.warn('[tiktok] erreur', err?.message || err));

  conn
    .connect()
    .then((state) => {
      if (tiktok !== conn) return;
      setStatus('connected', `Connecté au live de @${currentUsername} (salle ${state?.roomId ?? '?'})`);
    })
    .catch((err) => {
      if (tiktok !== conn) return;
      const offline = /offline|online|not.*live|UserOffline/i.test(String(err?.name) + String(err?.message));
      setStatus('error', offline ? `@${currentUsername} n'est pas en live. Nouvelle tentative dans 20 s.` : `Erreur : ${err?.message || err}`);
      scheduleRetry(20);
    });
}

function scheduleRetry(seconds) {
  clearTimeout(retryTimer);
  const username = currentUsername;
  retryTimer = setTimeout(() => {
    if (username && username === currentUsername) startTikTok(username);
  }, seconds * 1000);
}

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'status', ...status }));
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'connect' && typeof msg.username === 'string') {
      startTikTok(msg.username.slice(0, 60));
    } else if (msg.type === 'disconnect') {
      stopTikTok();
      currentUsername = '';
      setStatus('idle', 'Pas connecté');
    }
  });
});

// Garde les connexions WebSocket ouvertes derrière les hébergeurs (ping toutes les 25 s).
setInterval(() => {
  for (const client of wss.clients) {
    if (client.readyState === 1) client.ping();
  }
}, 25000);

server.listen(PORT, () => {
  console.log(`Douane du Live : http://localhost:${PORT}`);
  if (currentUsername) startTikTok(currentUsername);
});
