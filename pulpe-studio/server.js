// Pulpe Studio : sert l'application et parle à Claude (histoire), OpenAI (images) et xAI (vidéos Grok).
// Les clés viennent de l'écran Connexions (gardées dans le navigateur, envoyées à chaque demande) ou des
// réglages du serveur. Elles ne sont jamais enregistrées ni affichées ici. Les projets, images et vidéos sont gardés dans le navigateur de l'utilisateur.
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { ideasPrompt, ideasSchema, versionPrompt, versionSchema, storyPrompt, storySchema, checkStory } from './story.js';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const env = process.env;
const SERVER_KEYS = { claude: (env.ANTHROPIC_API_KEY || '').trim(), openai: (env.OPENAI_API_KEY || '').trim(), grok: (env.XAI_API_KEY || '').trim() };
const HAS_SERVER_KEYS = Object.values(SERVER_KEYS).some(Boolean);
const store = new AsyncLocalStorage(); // clés de la demande en cours
const keys = () => store.getStore();
const anyKey = () => Object.values(keys()).some(Boolean);
const PASSWORD = env.APP_PASSWORD || '';
const CLAUDE_MODEL = env.CLAUDE_MODEL || 'claude-opus-5-6';
const TEXT_MODEL = env.TEXT_MODEL || 'gpt-6.1-terra'; // seulement sans clé Claude
const IMAGE_MODEL = env.IMAGE_MODEL || 'gpt-image-2.6-flare';
const IMAGE_QUALITY = env.IMAGE_QUALITY || 'medium';
const VIDEO_MODEL = env.VIDEO_MODEL || 'grok-imagine-video-1.5';
const OPENAI_URL = env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const XAI_URL = env.XAI_BASE_URL || 'https://api.x.ai/v1';
const LIMITS = { text: Number(env.MAX_TEXTES_JOUR || 40), image: Number(env.MAX_IMAGES_JOUR || 120), video: Number(env.MAX_VIDEOS_JOUR || 20) };
const MB = 1024 * 1024;

// Les clés du serveur ne servent que si un mot de passe protège l'application.
const keysOf = (req) => Object.fromEntries(Object.keys(SERVER_KEYS).map((k) => {
  const own = String(req.headers[`x-cle-${k}`] || '').trim();
  return [k, /^[\x21-\x7e]{10,400}$/.test(own) ? own : PASSWORD ? SERVER_KEYS[k] : ''];
}));

class Fail extends Error { constructor(status, message) { super(message); this.status = status; } }

/* ---------- Mot de passe ---------- */
const sign = (v) => createHmac('sha256', `pulpe:${PASSWORD}`).update(v).digest('hex');
const same = (a, b) => { const x = Buffer.from(sign(a)), y = Buffer.from(sign(b)); return timingSafeEqual(x, y); };
let tries = [];
const isIn = (req) => !PASSWORD || same((/(?:^|;\s*)pulpe=([a-f0-9]+)/.exec(req.headers.cookie || '') || [])[1] || '', sign('session'));

/* ---------- Limite par jour ---------- */
let day = '', used = new Map();
function spend(kind, key) {
  if (!key) return; // démo : gratuit
  const today = new Date().toISOString().slice(0, 10);
  if (day !== today) { day = today; used = new Map(); }
  const who = `${kind}:${createHash('sha256').update(key).digest('hex')}`, n = used.get(who) || 0;
  if (n >= LIMITS[kind]) throw new Fail(429, `Limite du jour atteinte (${LIMITS[kind]}). Tu peux la changer dans les réglages de Render.`);
  used.set(who, n + 1);
}

/* ---------- Tâches en mémoire (texte et images) ---------- */
const jobs = new Map();
setInterval(() => { for (const [id, j] of jobs) if (Date.now() - j.at > 45 * 60e3) jobs.delete(id); }, 60e3).unref();
function startJob(work) {
  const id = `j_${randomUUID()}`;
  const job = { at: Date.now(), status: 'pending' };
  jobs.set(id, job);
  work().then((r) => Object.assign(job, { status: 'done', ...r }), (e) => {
    console.error('Tâche échouée :', e.message);
    Object.assign(job, { status: 'failed', error: e instanceof Fail ? e.message : 'Erreur inattendue du serveur. Réessaie.' });
  });
  return id;
}

/* ---------- Appels aux services ---------- */
async function call(name, url, key, body) {
  let res;
  try {
    res = await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers: { authorization: `Bearer ${key}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(body ? 290e3 : 30e3),
    });
  } catch (e) { throw new Fail(504, `${name} ne répond pas (${e.name === 'TimeoutError' ? 'trop long' : 'connexion coupée'}). Réessaie.`); }
  const text = await res.text();
  let data = {};
  try { data = JSON.parse(text); } catch { /* réponse non JSON */ }
  if (!res.ok) {
    const detail = String(typeof data.error === 'string' ? data.error : data.error?.message || '').slice(0, 300);
    const why = {
      401: 'la clé est refusée. Vérifie-la dans Connexions.',
      402: 'il faut ajouter du crédit sur ton compte API.',
      403: 'ton compte n’a pas accès à ce service, ou il manque du crédit.',
      404: 'modèle introuvable. Vérifie son nom dans Render.',
      429: 'trop de demandes, ou crédit épuisé.',
    }[res.status] || 'demande refusée.';
    throw new Fail(502, `${name} : ${why}${detail ? ` Détail : ${detail}` : ''}`);
  }
  return data;
}

async function askClaude({ system, user, frames = [] }, schema) {
  const images = frames.map((f) => ({ type: 'image', source: { type: 'base64', media_type: f.slice(5, f.indexOf(';')), data: f.slice(f.indexOf(',') + 1) } }));
  let m;
  try {
    m = await new Anthropic({ apiKey: keys().claude }).beta.messages.stream({
      model: CLAUDE_MODEL, max_tokens: 64000, system,
      messages: [{ role: 'user', content: [...images, { type: 'text', text: user }] }],
      output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
      // Si un filtre refuse la demande par erreur, un autre modèle Claude prend le relais.
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    }).finalMessage();
  } catch (e) {
    console.error('Claude :', e.message);
    if (e instanceof Anthropic.AuthenticationError) throw new Fail(502, 'Claude : la clé est refusée. Vérifie-la dans Connexions.');
    if (e instanceof Anthropic.PermissionDeniedError || /credit/i.test(e.message)) throw new Fail(502, 'Claude : ajoute du crédit sur ton compte API Claude.');
    if (e instanceof Anthropic.RateLimitError) throw new Fail(502, 'Claude : trop de demandes en même temps. Attends une minute.');
    if (e instanceof Anthropic.APIConnectionError) throw new Fail(504, 'Claude ne répond pas. Réessaie.');
    if (e instanceof Anthropic.APIError) throw new Fail(502, `Claude a refusé la demande. Détail : ${String(e.message).slice(0, 300)}`);
    throw new Fail(502, 'La réponse de Claude est illisible. Réessaie.');
  }
  if (m.stop_reason === 'refusal') throw new Fail(422, 'Claude a refusé cette idée. Change-la un peu et réessaie.');
  if (m.stop_reason !== 'end_turn') throw new Fail(502, "L'histoire n'est pas arrivée en entier. Réessaie, ou choisis moins de scènes.");
  try { return JSON.parse(m.content.filter((c) => c.type === 'text').at(-1).text); } catch { throw new Fail(502, 'La réponse de Claude est illisible. Réessaie.'); }
}

async function askOpenAI({ system, user, frames = [] }, name, schema) {
  const data = await call('OpenAI', `${OPENAI_URL}/responses`, keys().openai, {
    model: TEXT_MODEL, instructions: system, store: false,
    input: [{ role: 'user', content: [...frames.map((image_url) => ({ type: 'input_image', image_url, detail: 'auto' })), { type: 'input_text', text: user }] }],
    reasoning: { effort: 'low' }, max_output_tokens: 48000,
    text: { format: { type: 'json_schema', name, schema, strict: true } },
  });
  const parts = (data.output || []).flatMap((o) => o.content || []);
  if (parts.some((p) => p.type === 'refusal')) throw new Fail(422, 'OpenAI a refusé cette idée. Change-la un peu et réessaie.');
  if (data.status === 'incomplete') throw new Fail(502, "L'histoire était trop longue et a été coupée. Essaie avec moins de scènes.");
  try { return JSON.parse(parts.filter((p) => p.type === 'output_text').map((p) => p.text).join('')); } catch { throw new Fail(502, "La réponse d'OpenAI est illisible. Réessaie."); }
}
const askText = (p, name, schema) => (keys().claude ? askClaude(p, schema) : askOpenAI(p, name, schema));

// Extrait le son de la vidéo de référence et le transcrit.
async function transcribe(buf) {
  if (!keys().openai) return '';
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'pulpe-ref-'));
  try {
    await fsp.writeFile(path.join(dir, 'ref'), buf);
    const code = await ffmpeg(['-v', 'error', '-y', '-i', 'ref', '-vn', '-ac', '1', '-ar', '16000', '-b:a', '32k', '-t', '600', 'son.mp3'], dir);
    if (code !== 0) return ''; // vidéo sans son
    const form = new FormData();
    form.append('file', new Blob([await fsp.readFile(path.join(dir, 'son.mp3'))], { type: 'audio/mpeg' }), 'son.mp3');
    form.append('model', env.TRANSCRIBE_MODEL || 'gpt-transcribe');
    form.append('response_format', 'json');
    const r = await fetch(`${OPENAI_URL}/audio/transcriptions`, { method: 'POST', headers: { authorization: `Bearer ${keys().openai}` }, body: form, signal: AbortSignal.timeout(180e3) });
    if (!r.ok) { console.error('Transcription :', r.status, (await r.text()).slice(0, 300)); return ''; }
    return String((await r.json()).text || '').slice(0, 20000);
  } catch (e) { console.error('Transcription :', e.message); return ''; } finally { await fsp.rm(dir, { recursive: true, force: true }); }
}

const readDemo = async () => JSON.parse(await fsp.readFile(path.join(DIR, 'data/mariage.json'), 'utf8'));

async function makeText(b) {
  const opts = {
    locale: clean(b.locale, 80), idea: clean(b.idea, 4000), note: clean(b.note, 1000), before: b.before || null,
    scenes: [3, 5, 10].includes(b.scenes) ? b.scenes : 5, duration: b.duration === 15 ? 15 : 10,
    episode: Math.max(1, Math.min(999, Number(b.episode) || 1)), previous: b.previous || null, reference: b.reference || null,
    history: Array.isArray(b.history) ? b.history.slice(-10) : [],
    times: Array.isArray(b.times) ? b.times.slice(0, 24).map(Number) : [], transcript: clean(b.transcript, 20000),
  };
  if (!keys().claude && !keys().openai) {
    const demo = await readDemo();
    const example = { title: demo.title, pitch: `${demo.summary} (Exemple du mode démo.)` };
    if (b.task === 'ideas') return { json: { ideas: [example] } };
    if (b.task === 'version') return { json: { understood: "Mode démo : ta vidéo n'a pas été analysée. Ajoute ta clé Claude pour une vraie analyse.", rhythm: '', ending: '', version: { ...example, steps: demo.scenes.slice(0, opts.scenes).map((s) => s.summary) } } };
    demo.scenes = demo.scenes.slice(0, opts.scenes);
    return { json: demo };
  }
  if (b.task === 'ideas') return { json: await askText(ideasPrompt(opts), 'idees', ideasSchema) };
  if (b.task === 'version') return { json: await askText({ ...versionPrompt(opts), frames: b.frames }, 'version', versionSchema) };
  const p = storyPrompt(opts);
  let story = await askText(p, 'histoire', storySchema);
  let bad = checkStory(story, opts);
  if (bad.length) {
    p.user += `\n\nTa première version avait ces erreurs, corrige-les :\n- ${bad.slice(0, 15).join('\n- ')}`;
    story = await askText(p, 'histoire', storySchema);
    bad = checkStory(story, opts);
    if (bad.length) throw new Fail(502, `L'histoire reçue est incomplète (${bad[0]}). Réessaie.`);
  }
  return { json: story };
}

const SIZES = { portrait: '720x1280', landscape: '1536x1024' };
async function makeImage(b) {
  const size = SIZES[b.size] || SIZES.portrait;
  if (!keys().openai) {
    const [w, h] = size.split('x');
    const label = clean(b.label, 40).replace(/[<>&"']/g, ' ');
    const hue = [...label].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
    return { type: 'image/svg+xml', buf: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="hsl(${hue} 55% 42%)"/><circle cx="50%" cy="42%" r="${w / 5}" fill="hsl(${hue} 70% 62%)"/><text x="50%" y="72%" fill="#fff" font-family="sans-serif" font-weight="700" font-size="${w / 14}" text-anchor="middle">${label}</text><text x="50%" y="79%" fill="#fff" font-family="sans-serif" font-size="${w / 24}" text-anchor="middle">image de démo</text></svg>`) };
  }
  const base = { model: IMAGE_MODEL, prompt: b.prompt, size, quality: IMAGE_QUALITY, output_format: 'jpeg', output_compression: 88 };
  const data = b.refs.length
    ? await call('OpenAI', `${OPENAI_URL}/images/edits`, keys().openai, { ...base, images: b.refs.map((image_url) => ({ image_url })) })
    : await call('OpenAI', `${OPENAI_URL}/images/generations`, keys().openai, base);
  const b64 = data.data?.[0]?.b64_json;
  if (!b64) throw new Fail(502, "OpenAI n'a pas renvoyé d'image. Réessaie.");
  return { type: 'image/jpeg', buf: Buffer.from(b64, 'base64') };
}

async function startVideo(b) {
  const [first, ...rest] = b.frames;
  const step = b.duration / b.frames.length;
  const data = await call('Grok', `${XAI_URL}/videos/generations`, keys().grok, {
    model: VIDEO_MODEL, prompt: b.prompt, duration: b.duration, aspect_ratio: '9:16', resolution: b.resolution,
    image: { url: first },
    ...(rest.length ? { keyframes: rest.map((url, i) => ({ image: { url }, timestamp_s: step * (i + 1) })) } : {}),
    ...(b.refs.length ? { reference_images: b.refs.map((url) => ({ url })) } : {}),
  });
  if (!data.request_id) throw new Fail(502, "Grok n'a pas accepté la vidéo. Réessaie.");
  return `v_${data.request_id}`;
}

async function videoState(id) {
  const d = await call('Grok', `${XAI_URL}/videos/${encodeURIComponent(id.slice(2))}`, keys().grok);
  if (d.status === 'failed') return { status: 'failed', error: `Grok n'a pas réussi la vidéo.${d.error?.message ? ` Détail : ${String(d.error.message).slice(0, 300)}` : ''}` };
  if (d.status === 'expired') return { status: 'failed', error: 'Cette vidéo a expiré chez Grok. Il faut la refaire.' };
  if (d.video?.respect_moderation === false) return { status: 'failed', error: 'Grok a bloqué cette vidéo (filtre de sécurité). Change un peu le texte.' };
  if (d.video?.url) return { status: 'done', url: d.video.url };
  return { status: 'pending', progress: d.progress ?? null };
}

/* ---------- Contrôle des demandes ---------- */
const clean = (v, max) => String(v ?? '').slice(0, max).trim();
const pictures = (v, max) => {
  if (!Array.isArray(v) || v.length > max) throw new Fail(400, "Trop d'images dans la demande.");
  const re = anyKey() ? /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/ : /^data:image\//;
  for (const x of v) if (typeof x !== 'string' || !re.test(x)) throw new Fail(400, 'Une image de référence a un mauvais format. Refais-la ou importe un fichier JPEG ou PNG.');
  return v;
};

async function readBody(req, max) {
  const parts = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > max) throw new Fail(413, 'Fichier trop lourd.'); parts.push(c); }
  return Buffer.concat(parts);
}
async function readJson(req, max) {
  if (!/^application\/json/.test(req.headers['content-type'] || '')) throw new Fail(415, 'Format inattendu.');
  const raw = await readBody(req, max);
  try { const v = JSON.parse(raw); if (v && typeof v === 'object') return v; } catch { /* plus bas */ }
  throw new Fail(400, 'Demande illisible.');
}

/* ---------- Montage de l'épisode ---------- */
async function ffmpegPath() {
  if (env.FFMPEG_PATH) return env.FFMPEG_PATH;
  try { const p = (await import('ffmpeg-static')).default; if (p && fs.existsSync(p)) return p; } catch { /* essaie celui du système */ }
  return 'ffmpeg';
}
async function ffmpeg(args, cwd) {
  const bin = await ffmpegPath();
  return new Promise((ok) => {
    const p = spawn(bin, args, { cwd, stdio: ['ignore', 'ignore', 'inherit'] });
    p.on('error', () => ok(-1)); p.on('close', ok);
  });
}
const cutDir = (id) => path.join(os.tmpdir(), `pulpe-${id}`);
async function join(id, count, res) {
  const dir = cutDir(id);
  try {
    for (let i = 0; i < count; i++) if (!fs.existsSync(path.join(dir, `${i}.mp4`))) throw new Fail(400, `Il manque la scène ${i + 1}.`);
    await fsp.writeFile(path.join(dir, 'liste.txt'), Array.from({ length: count }, (_, i) => `file '${i}.mp4'`).join('\n'));
    const code = await ffmpeg(['-v', 'error', '-y', '-f', 'concat', '-i', 'liste.txt', '-c', 'copy', '-movflags', '+faststart', 'episode.mp4'], dir);
    if (code !== 0) throw new Fail(500, "Le montage n'a pas marché. Télécharge les scènes une par une et assemble-les dans CapCut.");
    const out = path.join(dir, 'episode.mp4');
    res.writeHead(200, { 'content-type': 'video/mp4', 'content-length': (await fsp.stat(out)).size, 'cache-control': 'no-store' });
    await pipeline(fs.createReadStream(out), res);
  } finally { await fsp.rm(dir, { recursive: true, force: true }); }
}

/* ---------- Routes ---------- */
const send = (res, status, data, headers = {}) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers }); res.end(JSON.stringify(data)); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;
  if (route === 'GET /api/etat') {
    return send(res, 200, { connecte: isIn(req), motDePasse: !!PASSWORD, claude: !!keys().claude, openai: !!keys().openai, grok: !!keys().grok, serveur: PASSWORD ? Object.keys(SERVER_KEYS).filter((k) => SERVER_KEYS[k]) : [], bloque: !PASSWORD && HAS_SERVER_KEYS });
  }
  if (route === 'POST /api/connexion') {
    const now = Date.now(); tries = tries.filter((t) => now - t < 15 * 60e3);
    if (tries.length >= 20) throw new Fail(429, "Trop d'essais. Attends 15 minutes.");
    const b = await readJson(req, 4096);
    if (!PASSWORD || !same(clean(b.motDePasse, 200), PASSWORD.trim())) { tries.push(now); throw new Fail(401, 'Mot de passe incorrect.'); }
    const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    return send(res, 200, { ok: true }, { 'set-cookie': `pulpe=${sign('session')}; Path=/; HttpOnly; SameSite=Strict; Max-Age=7776000${secure}` });
  }
  if (!isIn(req)) throw new Fail(401, 'Connecte-toi d’abord.');

  // Vérifie une clé avec une demande gratuite (liste des modèles).
  const v = /^POST \/api\/cles\/(claude|openai|grok)$/.exec(route);
  if (v) {
    const key = keys()[v[1]];
    if (!key) throw new Fail(400, 'Cette clé ne ressemble pas à une clé API. Recopie-la en entier.');
    if (v[1] === 'claude') {
      try { await new Anthropic({ apiKey: key, timeout: 30e3 }).models.list({ limit: 1 }); } catch (e) {
        if (e instanceof Anthropic.AuthenticationError) throw new Fail(400, 'Claude refuse cette clé. Vérifie que tu l’as copiée en entier.');
        throw new Fail(502, 'Claude ne répond pas bien. Réessaie dans une minute.');
      }
    } else await call(v[1] === 'grok' ? 'Grok' : 'ChatGPT', `${v[1] === 'grok' ? XAI_URL : OPENAI_URL}/models`, key);
    return send(res, 200, { ok: true });
  }

  if (route === 'GET /api/modele') return send(res, 200, await readDemo());

  if (route === 'PUT /api/reference') {
    const buf = await readBody(req, 120 * MB);
    spend('text', keys().openai);
    return send(res, 202, { id: startJob(async () => ({ json: { transcript: await transcribe(buf) } })) });
  }
  if (route === 'POST /api/taches') {
    const b = await readJson(req, 45 * MB);
    if (b.kind === 'text') { if (b.task === 'version') b.frames = pictures(b.frames || [], 24); spend('text', keys().claude || keys().openai); return send(res, 202, { id: startJob(() => makeText(b)) }); }
    const prompt = clean(b.prompt, 30000);
    if (!prompt) throw new Fail(400, 'Le prompt est vide.');
    if (b.kind === 'image') {
      const job = { prompt, refs: pictures(b.refs || [], 8), size: b.size, label: b.label };
      spend('image', keys().openai); return send(res, 202, { id: startJob(() => makeImage(job)) });
    }
    if (b.kind === 'video') {
      const job = { prompt, frames: pictures(b.frames, 5), refs: pictures(b.refs || [], 7), duration: b.duration === 15 ? 15 : 10, resolution: b.resolution === '480p' ? '480p' : '720p' };
      if (!job.frames.length) throw new Fail(400, "Il faut d'abord les images clés.");
      if (!keys().grok) return send(res, 202, { id: startJob(async () => ({ type: 'video/mp4', buf: await fsp.readFile(path.join(DIR, 'data/demo.mp4')) })) });
      spend('video', keys().grok); return send(res, 202, { id: await startVideo(job) });
    }
    throw new Fail(400, 'Demande inconnue.');
  }

  const t = /^\/api\/taches\/([jv]_[\w.-]{1,120})(\/fichier)?$/.exec(url.pathname);
  if (t && req.method === 'GET') {
    const [, id, file] = t;
    if (id.startsWith('v_')) {
      if (!keys().grok) throw new Fail(404, 'Vidéo introuvable.');
      const s = await videoState(id);
      if (!file) return send(res, 200, { status: s.status, progress: s.progress, error: s.error });
      if (s.status !== 'done') throw new Fail(409, "La vidéo n'est pas prête.");
      const v = await fetch(s.url, { signal: AbortSignal.timeout(180e3) }).catch(() => null);
      if (!v?.ok) throw new Fail(502, 'La vidéo est prête, mais le téléchargement a échoué. Réessaie.');
      res.writeHead(200, { 'content-type': 'video/mp4', 'cache-control': 'no-store' });
      return pipeline(Readable.fromWeb(v.body), res);
    }
    const j = jobs.get(id);
    if (!j) return send(res, 200, { status: 'failed', error: 'Le serveur a redémarré pendant la création. Relance-la.' });
    if (!file) return send(res, 200, { status: j.status, error: j.error, json: j.json });
    if (!j.buf) throw new Fail(409, "L'image n'est pas prête.");
    res.writeHead(200, { 'content-type': j.type, 'content-length': j.buf.length, 'cache-control': 'no-store' });
    return res.end(j.buf);
  }

  const m = /^\/api\/montage\/([a-f0-9-]{36})(?:\/(\d))?$/.exec(url.pathname);
  if (m && req.method === 'PUT' && m[2]) {
    await fsp.mkdir(cutDir(m[1]), { recursive: true });
    await fsp.writeFile(path.join(cutDir(m[1]), `${Number(m[2])}.mp4`), await readBody(req, 60 * MB));
    return send(res, 200, { ok: true });
  }
  if (m && req.method === 'POST' && !m[2]) {
    const b = await readJson(req, 1024);
    return join(m[1], Math.max(1, Math.min(10, Number(b.total) || 0)), res);
  }
  throw new Fail(404, 'Page introuvable.');
}

const PUBLIC = path.join(DIR, 'public');
async function page(req, res, url) {
  const name = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).slice(1);
  const file = path.join(PUBLIC, name);
  if (!file.startsWith(PUBLIC + path.sep)) throw new Fail(404, 'Page introuvable.');
  const buf = await fsp.readFile(file).catch(() => { throw new Fail(404, 'Page introuvable.'); });
  res.writeHead(200, {
    'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer',
    'content-security-policy': "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-ancestors 'none'",
  });
  res.end(buf);
}

export const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://local');
    await (url.pathname.startsWith('/api/') ? store.run(keysOf(req), () => api(req, res, url)) : page(req, res, url));
  } catch (e) {
    if (!(e instanceof Fail)) console.error(e);
    if (res.headersSent) return res.destroy();
    send(res, e.status || 500, { error: e instanceof Fail ? e.message : 'Erreur inattendue du serveur.' });
  }
});
const PORT = Number(env.PORT ?? 3000);
server.listen(PORT, () => console.log(`Pulpe Studio sur le port ${server.address().port}.`));
