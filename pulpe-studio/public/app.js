import * as store from './store.js';
import { characterPrompt, locationPrompt, framePrompt, videoPrompt, thumbnailPrompt, place } from './prompts.js';

const $ = (q, e = document) => e.querySelector(q);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const view = $('#view');
const PAYS = [['Français-France', 'French from France', 'fr'], ['Portugais-Brésil', 'Brazilian Portuguese', 'pt'], ['Espagnol-Mexique', 'Mexican Spanish', 'es'], ['Espagnol-Espagne', 'Spanish from Spain', 'es'], ['Anglais-États-Unis', 'American English', 'en'], ['Anglais-Angleterre', 'British English', 'en']];
const SERVICES = {
  openai: { nom: 'ChatGPT', role: 'Analyse ta vidéo de référence, écrit l’histoire et crée les images.', url: 'https://platform.openai.com/api-keys', debut: 'sk-' },
  grok: { nom: 'Grok', role: 'Crée les vidéos à partir des images.', url: 'https://console.x.ai', debut: 'xai-' },
  claude: { nom: 'Claude (facultatif)', role: 'Peut écrire l’histoire à la place de ChatGPT. Tu n’en as pas besoin.', url: 'https://platform.claude.com', debut: 'sk-ant-' },
};
const UTILES = ['openai', 'grok']; // Claude est facultatif
let cles = {};
try { cles = JSON.parse(localStorage.getItem('pulpe-cles')) || {}; } catch { /* stockage indisponible */ }
const headers = (k = cles) => Object.fromEntries(Object.entries(k).map(([n, v]) => [`x-cle-${n}`, v]));
let etat = {}, P = null, have = new Set(), urls = new Map();

/* ---------- Petits outils ---------- */
let tm;
const say = (t) => { const e = $('#say'); e.textContent = t; e.hidden = false; clearTimeout(tm); tm = setTimeout(() => (e.hidden = true), 3200); };
function confirmBox(title, text, yes) {
  const d = $('#box');
  d.innerHTML = `<form method="dialog" class="stack"><h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row"><button class="go" value="oui">${esc(yes)}</button><button value="non">Annuler</button></div></form>`;
  d.returnValue = 'non'; d.showModal();
  return new Promise((ok) => d.addEventListener('close', () => ok(d.returnValue === 'oui'), { once: true }));
}
async function api(method, url, body, raw, k) {
  let r;
  try { r = await fetch(url, { method, headers: { ...headers(k), ...(body && !raw ? { 'content-type': 'application/json' } : {}) }, body: raw ? body : body && JSON.stringify(body) }); } catch { const e = new Error('Pas de connexion au serveur.'); e.offline = true; throw e; }
  if (!r.ok) {
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && !url.endsWith('connexion')) { etat.connecte = false; route(); }
    const e = new Error(d.error || 'Le serveur ne répond pas bien. Réessaie.'); e.status = r.status; e.offline = r.status >= 502 && !d.error; throw e;
  }
  return r;
}
// Attend une tâche du serveur. Une coupure de réseau ne la perd pas : on continue d'attendre.
async function follow(id, onProgress) {
  for (let fails = 0; ;) {
    await wait(id.startsWith('v_') ? 6000 : 2500);
    let s;
    try { s = await (await api('GET', `/api/taches/${id}`)).json(); fails = 0; } catch (e) { if (e.status === 401 || ++fails > 40) throw e; continue; }
    if (s.status === 'done') return s;
    if (s.status === 'failed') throw new Error(s.error);
    onProgress?.(s.progress);
  }
}
const textJob = async (task, o) => (await follow((await (await api('POST', '/api/taches', { kind: 'text', task, ...o })).json()).id)).json;
const dataUrl = (blob) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(blob); });
const toJpeg = (src, w, h, max) => { const z = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * z); c.height = Math.round(h * z); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; };
const save = () => store.putProject(P);

/* ---------- Éléments à créer ---------- */
const fk = (i, k) => `f${i}-${k}`, vk = (i) => `v${i}`;
function info(key) {
  const st = P.story;
  if (key === 'mini') return { kind: 'image', label: 'Miniature', size: 'portrait', needs: st.thumbnail.characters.map((n) => `c:${n}`), prompt: () => thumbnailPrompt(st, P) };
  if (key.startsWith('c:')) { const c = st.characters.find((x) => x.name === key.slice(2)); return { kind: 'image', label: c.name, size: 'landscape', needs: [], prompt: () => characterPrompt(c) }; }
  if (key.startsWith('l:')) { const l = place(st, key.slice(2)); return { kind: 'image', label: l.name, size: 'portrait', needs: [], prompt: () => locationPrompt(l) }; }
  if (key[0] === 'f') {
    const [i, k] = key.slice(1).split('-').map(Number), s = st.scenes[i];
    return { kind: 'image', label: `Scène ${i + 1}, image ${k + 1}`, size: 'portrait', needs: [...s.shots[k].characters.map((n) => `c:${n}`), `l:${s.location_id}`], prompt: () => framePrompt(st, i, k) };
  }
  const i = Number(key.slice(1)), s = st.scenes[i];
  return { kind: 'video', label: `Vidéo ${i + 1}`, frames: s.shots.map((_, k) => fk(i, k)), refs: s.characters.map((c) => `c:${c.name}`), needs: [...s.shots.map((_, k) => fk(i, k)), ...s.characters.map((c) => `c:${c.name}`)], prompt: () => videoPrompt(st, i, P) };
}
const allKeys = () => { const s = P.story; return [...s.characters.map((c) => `c:${c.name}`), ...s.locations.map((l) => `l:${l.id}`), ...s.scenes.flatMap((x, i) => x.shots.map((_, k) => fk(i, k))), 'mini', ...s.scenes.map((_, i) => vk(i))]; };
const promptOf = (key) => P.prompts[key] ?? info(key).prompt();
const price = (keys) => keys.reduce((t, k) => { const x = info(k); return t + (x.kind === 'image' ? 0.06 : P.duration * (P.resolution === '480p' ? 0.08 : 0.14) + 0.01 * x.refs.length); }, 0);
const money = (keys) => `environ ${price(keys).toFixed(2).replace('.', ',')} $`;

/* ---------- Création, une file d'attente par projet ---------- */
const active = new Map(); // clé complète -> progression
const id = (key) => `${P.id}/${key}`;
async function make(key) {
  const p = P, x = info(key), full = id(key);
  active.set(full, null); refresh(key);
  try {
    let job = p.jobs[key];
    if (!job) {
      const load = async (k) => dataUrl(await store.getFile(p.id, k));
      const body = { kind: x.kind, prompt: promptOf(key), label: x.label };
      if (x.kind === 'image') Object.assign(body, { size: x.size, refs: await Promise.all(x.needs.map(load)) });
      else Object.assign(body, { duration: p.duration, resolution: p.resolution, frames: await Promise.all(x.frames.map(load)), refs: await Promise.all(x.refs.map(load)) });
      job = (await (await api('POST', '/api/taches', body)).json()).id;
      p.jobs[key] = job; await store.putProject(p);
    }
    await follow(job, (g) => { active.set(full, g); if (P === p) refresh(key); });
    const blob = await (await api('GET', `/api/taches/${job}/fichier`)).blob();
    await store.putFile(p.id, key, blob);
    if (P === p) { have.add(key); dropUrl(key); }
    delete p.jobs[key]; delete p.errors[key];
  } catch (e) {
    if (e.offline || e.status === 401) { active.delete(full); if (P === p) { refresh(key); setTimeout(() => P === p && tick(), 15000); } return; } // on garde la tâche
    delete p.jobs[key]; p.errors[key] = e.message;
  }
  p.queue = p.queue.filter((k) => k !== key);
  active.delete(full);
  await store.putProject(p);
  if (P === p) { refresh(key); tick(); }
}
function tick() {
  if (!P?.story) return;
  const busy = (kind) => [...active.keys()].filter((f) => f.startsWith(`${P.id}/`) && info(f.slice(P.id.length + 1)).kind === kind).length;
  for (const key of [...P.queue]) {
    if (active.has(id(key))) continue;
    const x = info(key);
    if (busy(x.kind) >= 3) continue;
    const missing = x.needs.filter((n) => !have.has(n) || P.queue.includes(n));
    if (missing.length && !P.jobs[key]) {
      if (missing.some((n) => !P.queue.includes(n))) { P.queue = P.queue.filter((k) => k !== key); P.errors[key] = `Il manque d'abord : ${missing.map((n) => info(n).label).join(', ')}.`; refresh(key); }
      continue;
    }
    make(key);
  }
  save(); progress();
}
async function launch(keys) {
  keys = keys.filter((k) => !P.queue.includes(k));
  if (!keys.length) return;
  for (const k of keys) { delete P.errors[k]; P.queue.push(k); }
  await save(); keys.forEach(refresh); tick();
}
async function everything() {
  const keys = allKeys().filter((k) => !have.has(k));
  const v = keys.filter((k) => k[0] === 'v').length, n = keys.length - v;
  const real = etat.openai || etat.grok;
  if (await confirmBox('Tout créer ?', `${n} images et ${v} vidéos. ${real ? `Prix estimé : ${money(keys)}, payé avec tes clés. ` : 'Mode démo : gratuit, avec de fausses images. '}Garde l'application ouverte pendant la création. Si tu la fermes, elle reprendra à ton retour.`, 'Tout créer')) launch(keys);
}

/* ---------- Affichage des éléments ---------- */
const dropUrl = (key) => { const u = urls.get(id(key)); if (u) { URL.revokeObjectURL(u); urls.delete(id(key)); } };
async function fillMedia(root = view) {
  const p = P;
  for (const e of root.querySelectorAll('[data-src]')) {
    const key = e.dataset.src, full = `${p.id}/${key}`; e.removeAttribute('data-src');
    if (!urls.has(full)) { const b = await store.getFile(p.id, key); if (!b) continue; if (!urls.has(full)) urls.set(full, URL.createObjectURL(b)); }
    e.src = urls.get(full);
  }
}
function item(key, { wide = false, edit = true } = {}) {
  const x = info(key), vid = x.kind === 'video', on = active.has(id(key)), queued = P.queue.includes(key), got = have.has(key), g = active.get(id(key));
  const pic = on || queued ? `<span>${on ? '<div class="spin"></div>' : ''}${on ? `Création en cours${g ? ` ${Math.round(g)} %` : ''}` : 'En attente'}</span>` : got ? (vid ? `<video data-src="${esc(key)}" controls playsinline preload="metadata"></video>` : `<img data-src="${esc(key)}" alt="${esc(x.label)}">`) : '<span>Pas encore créée</span>';
  return `<div class="item ${vid ? 'vid' : ''}" data-item="${esc(key)}"><div class="pic ${wide ? 'wide' : ''}">${pic}</div><b>${esc(x.label)}</b>${P.errors[key] ? `<p class="err">${esc(P.errors[key])}</p>` : ''}
  <div class="row"><button data-do="${got ? 'redo' : 'make'}" ${on || queued ? 'disabled' : ''}>${got ? 'Refaire' : 'Créer'}</button>${got && !queued ? '<button data-do="save">Enregistrer</button>' : ''}</div>
  ${edit ? `<details><summary>Modifier</summary><div class="stack"><label>Prompt (en anglais)<textarea data-prompt>${esc(promptOf(key))}</textarea></label><div class="row"><button data-do="copy">Copier</button>${P.prompts[key] != null ? '<button data-do="reset">Prompt d’origine</button>' : ''}${vid ? '' : '<button data-do="import">Importer une image</button>'}</div></div></details>` : ''}</div>`;
}
function refresh(key) {
  for (const e of view.querySelectorAll(`[data-item="${CSS.escape(key)}"]`)) {
    if (e.contains(document.activeElement) && document.activeElement.matches('textarea')) continue;
    const open = $('details', e)?.open, t = document.createElement('div');
    t.innerHTML = item(key, { wide: !!$('.wide', e), edit: !!$('details', e) });
    const n = t.firstElementChild; if (open && $('details', n)) $('details', n).open = true;
    e.replaceWith(n); fillMedia(n);
  }
  progress();
}
function progress() {
  const box = $('#auto'); if (!box || !P?.story) return;
  const keys = allKeys(), ok = keys.filter((k) => have.has(k)).length, left = keys.length - ok, busy = P.queue.length;
  box.innerHTML = `<div class="row" style="justify-content:space-between"><b>${left ? `${ok} créations faites sur ${keys.length}` : 'Tout est créé'}</b>${busy ? `<span>${busy} en cours ou en attente</span>` : ''}</div><div class="bar"><i style="width:${(ok / keys.length) * 100}%"></i></div>
  ${left ? `<div class="row">${busy ? '<button id="stop">Arrêter la file</button>' : '<button class="go" id="all">Tout créer automatiquement</button>'}</div>` : '<div class="row"><a class="btn" style="text-decoration:none" href="#' + P.id + '-episode">Voir mon épisode</a></div>'}`;
  const next = $('#next'); if (next) next.hidden = P.story.scenes.some((_, i) => !have.has(vk(i)));
}

/* ---------- Écran du projet ---------- */
const TABS = [['histoire', 'Histoire'], ['personnages', 'Personnages'], ['decors', 'Décors'], ['scenes', 'Scènes'], ['episode', 'Épisode']];
const PAGES = {
  histoire: (s) => `<div class="stack"><p>${esc(s.summary)}</p><p class="mute">Lis l'histoire et change les répliques si tu veux. Ensuite, touche « Tout créer automatiquement ».</p></div>
    ${s.scenes.map((x, i) => `<section class="scene"><h3>Scène ${i + 1} : ${esc(x.title)}</h3><p>${esc(x.summary)}</p>${lines(x, i)}</section>`).join('')}
    <details><summary>La question de fin et la réponse secrète</summary><div class="stack"><p><b>${esc(s.cliffhanger_question)}</b></p><p>${esc(s.secret_answer)}</p></div></details>`,
  personnages: (s) => `<div class="grid">${s.characters.map((c) => `<div>${item(`c:${c.name}`, { wide: true })}<p class="mute">${esc(c.species)}. ${esc(c.role)}</p></div>`).join('')}</div>`,
  decors: (s) => `<div class="grid">${s.locations.map((l) => item(`l:${l.id}`)).join('')}</div>`,
  scenes: (s) => s.scenes.map((x, i) => `<section class="scene"><h3>Scène ${i + 1} : ${esc(x.title)}</h3><p class="mute">${esc(x.summary)}</p><div class="shots">${x.shots.map((_, k) => item(fk(i, k))).join('')}</div>${item(vk(i))}</section>`).join(''),
  episode: (s) => `<div class="stack"><div class="next" id="next" hidden><h2>L'épisode ${P.episode} est prêt</h2><p>${esc(s.cliffhanger_question)}</p><p><b>Veux-tu l'épisode ${P.episode + 1} ?</b></p><div class="row"><button class="go" id="suite">Oui, écris la suite</button><button id="nouvelle">Non, nouvelle histoire</button></div></div>
    <h2>Ton épisode</h2><div class="row"><button class="go" id="montage">Assembler et télécharger l'épisode</button></div><p class="mute">Les scènes sont mises bout à bout dans l'ordre. Tu peux aussi les enregistrer une par une.</p>
    <div class="shots">${s.scenes.map((_, i) => item(vk(i), { edit: false })).join('')}</div>
    <h2>Miniature</h2><div style="max-width:300px">${item('mini')}</div>
    <h2>Pour publier</h2>${[['Titres', s.social.titles.join('\n')], ['Légende', s.social.caption], ['Hashtags', s.social.hashtags.join(' ')], ['Commentaire à épingler', s.social.pinned_comment], ['Texte de la miniature', s.thumbnail.title]].map(([t, v]) => `<div class="stack" style="gap:4px"><b>${t}</b><p style="white-space:pre-line">${esc(v)}</p><div><button data-copy="${esc(v)}">Copier</button></div></div>`).join('')}</div>`,
};
const lines = (x, i) => x.shots.map((h, k) => (h.speaker ? `<label class="say"><b>${esc(h.speaker)}</b><input data-line="${i}-${k}" value="${esc(h.line)}"></label>` : '')).join('');

async function studio(pid, tab) {
  if (P?.id !== pid) {
    const p = await store.getProject(pid); if (!p) { location.hash = ''; return; }
    for (const u of urls.values()) URL.revokeObjectURL(u); urls = new Map();
    have = new Set(await store.fileKeys(pid)); P = p;
  }
  if (!P.story) return writing();
  const s = P.story;
  view.innerHTML = `<div class="stack"><p class="mute">Épisode ${P.episode}, ${esc(P.locale)}, ${s.scenes.length} scènes de ${P.duration} secondes</p><h1>${esc(s.title)}</h1><div class="auto" id="auto"></div>
  <label>Qualité des vidéos <select id="reso"><option value="720p">720p : plus net, environ 0,14 $ la seconde</option><option value="480p">480p : moins cher, environ 0,08 $ la seconde</option></select></label></div>
  <nav class="tabs" aria-label="Étapes">${TABS.map(([k, t]) => `<a href="#${pid}-${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${PAGES[tab](s)}`;
  $('#reso').value = P.resolution;
  $('#reso').onchange = (e) => { P.resolution = e.target.value; save(); };
  const t = $('.tabs [aria-current]'); $('.tabs').scrollLeft = t.offsetLeft - 60;
  progress(); fillMedia(); tick();
}

// L'histoire est en train d'être écrite (reprend après un rechargement).
let writingId = null;
async function writing() {
  const p = P;
  view.innerHTML = `<div class="stack" style="text-align:center;padding-top:12vh"><div class="spin"></div><h2>${p.errors.story ? 'Petit problème' : `L'épisode ${p.episode} s'écrit`}</h2><p style="margin:auto">${p.errors.story ? esc(p.errors.story) : 'Personnages, décors, dialogues et plans. Cela prend une à quatre minutes.'}</p>${p.errors.story ? '<div><button class="go" id="again">Réessayer</button></div>' : ''}</div>`;
  if (p.errors.story) { $('.spin').remove(); $('#again').onclick = () => { delete p.errors.story; writing(); }; return; }
  if (writingId === p.id) return;
  writingId = p.id;
  try {
    if (!p.jobs.story) { p.jobs.story = (await (await api('POST', '/api/taches', { kind: 'text', task: 'story', ...p.ask })).json()).id; await store.putProject(p); }
    const st = (await follow(p.jobs.story)).json;
    await adopt(p, st);
  } catch (e) { if (!e.offline && e.status !== 401) delete p.jobs.story; p.errors.story = e.message; }
  writingId = null;
  await store.putProject(p);
  if (P === p) { have = new Set(await store.fileKeys(p.id)); route(); }
}
// Dans une suite, les personnages et décors déjà créés gardent leur fiche et leur image.
async function adopt(p, st) {
  const old = p.from && (await store.getProject(p.from));
  if (old) {
    for (const [list, key, pre] of [['characters', 'name', 'c:'], ['locations', 'id', 'l:']]) {
      st[list] = await Promise.all(st[list].map(async (x) => {
        const same = old.story[list].find((o) => o[key] === x[key]); if (!same) return x;
        const b = await store.getFile(p.from, pre + x[key]); if (b) await store.putFile(p.id, pre + x[key], b);
        return same;
      }));
    }
  }
  p.story = st; delete p.jobs.story; delete p.errors.story;
}
const fresh = (o) => ({ id: `p${Date.now().toString(36)}`, at: Date.now(), episode: 1, resolution: '720p', story: null, prompts: {}, jobs: {}, errors: {}, queue: [], history: [], ...o });
async function create(p) { await store.putProject(p); navigator.storage?.persist?.(); location.hash = `${p.id}-histoire`; }
async function sequel() {
  const s = P.story, episode = P.episode + 1, history = [...P.history, { episode: P.episode, summary: s.summary }];
  await create(fresh({ episode, history, from: P.id, locale: P.locale, langue: P.langue, code: P.code, duration: P.duration, resolution: P.resolution,
    ask: { locale: P.locale, duration: P.duration, scenes: s.scenes.length, episode, history: P.history, idea: '', previous: { title: s.title, summary: s.summary, characters: s.characters, locations: s.locations, scenes: s.scenes.map((x) => ({ title: x.title, summary: x.summary })), last_scene: s.scenes.at(-1), cliffhanger_question: s.cliffhanger_question, secret_answer: s.secret_answer } } }));
}

/* ---------- Discussion pour un nouvel épisode ---------- */
let chatRun = 0;
async function chat() {
  const me = ++chatRun;
  view.innerHTML = '<div class="chat" id="chat"></div>';
  const box = $('#chat');
  const add = (html, cls) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; box.append(e); e.scrollIntoView({ block: 'end', behavior: 'smooth' }); return e; };
  const bot = (t) => add(esc(t), 'msg'), user = (t) => add(esc(t), 'msg me');
  const alive = () => me === chatRun && box.isConnected;
  const pick = (q, list, pills) => new Promise((ok) => {
    bot(q); const o = add(list.map(([t, small], i) => `<button data-i="${i}">${esc(t)}${small ? `<small>${esc(small)}</small>` : ''}</button>`).join(''), `opts${pills ? ' pills' : ''}`);
    o.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; o.remove(); user(list[b.dataset.i][0]); ok(Number(b.dataset.i)); };
  });
  const write = (q, hint, label) => new Promise((ok) => {
    bot(q); const o = add(`<textarea aria-label="${esc(q)}" placeholder="${esc(hint)}"></textarea><button class="go">${esc(label)}</button>`, 'stack');
    $('button', o).onclick = () => { const v = $('textarea', o).value.trim(); if (!v) return $('textarea', o).focus(); o.remove(); user(v); ok(v); };
  });
  const think = async (t, work) => {
    for (;;) {
      const e = add(`<div class="spin" style="margin:0 0 6px"></div><span>${esc(t)}</span>`, 'msg');
      try { const r = await work((m) => ($('span', e).textContent = m)); e.remove(); return r; } catch (x) { e.remove(); if (!alive()) throw x; if (await pick(x.message, [['Réessayer'], ['Retour à l’accueil']])) { location.hash = ''; throw x; } }
    }
  };
  try {
    const start = await pick('On crée un épisode. As-tu une vidéo de référence ?', [['Oui, je l’envoie', 'Je l’analyse et je propose une version originale, avec le même rythme.'], ['Non, propose-moi des idées'], ['J’ai déjà mon idée'], ['Le mariage de mon ex', 'Ton histoire déjà écrite : 10 scènes de 10 secondes, en français.']]);
    if (start === 3) {
      const story = await think('J’ouvre ton histoire…', async () => (await api('GET', '/api/modele')).json());
      if (alive()) await create(fresh({ story, locale: PAYS[0][0], langue: PAYS[0][1], code: 'fr', duration: 10 }));
      return;
    }
    let file;
    if (start === 0) file = await new Promise((ok) => {
      bot('Choisis ta vidéo (3 minutes et 120 Mo maximum).');
      const o = add('<label class="btn go" style="background:var(--lemon);color:var(--dark);display:inline-block">Choisir la vidéo<input type="file" accept="video/*" hidden></label>', '');
      $('input', o).onchange = (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 120 * 1048576) return say('Cette vidéo est trop lourde (120 Mo maximum).'); o.remove(); user(f.name); ok(f); };
    });
    const n = await pick('Langue et pays ?', [...PAYS.map((p) => [p[0]]), ['Autre']], true);
    let [locale, langue, code] = PAYS[n] || [];
    if (!locale) { locale = await write('Quelle langue et quel pays ?', 'Ex : Italien-Italie', 'Valider'); langue = `the language and accent of "${locale}"`; code = ''; }
    const duration = [10, 15][await pick('Durée de chaque scène ?', [['10 secondes', '4 plans par scène'], ['15 secondes', '5 plans par scène']])];
    const scenes = [3, 5, 10][await pick('Combien de scènes ?', [['3 scènes', 'Le moins cher, parfait pour un essai'], ['5 scènes'], ['10 scènes', 'L’épisode complet']])];
    const base = { locale, duration, scenes };
    let idea = '', reference = null;
    if (file) {
      const seen = await think('Je regarde ta vidéo…', () => grab(file));
      const { transcript } = await think('J’écoute les paroles…', async () => (await follow((await (await api('PUT', '/api/reference', file, true)).json()).id)).json);
      if (!transcript) bot('Je n’ai pas pu lire les paroles. Je me base sur les images.');
      let r, note;
      for (;;) {
        r = await think('J’analyse l’histoire, le rythme et la fin. Une à deux minutes…', () => textJob('version', { ...base, ...seen, transcript, ...(r ? { before: r.version, note } : {}) }));
        if (!alive()) return;
        bot(`Ce que j’ai compris : ${r.understood}`); if (r.ending) bot(`Pourquoi on veut voir la suite : ${r.ending}`);
        add(`<b>Ta version : ${esc(r.version.title)}</b><p>${esc(r.version.pitch)}</p><ol>${r.version.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`, 'msg');
        if (!await pick('Cette version te plaît ?', [['Oui, écris l’épisode'], ['Je veux changer quelque chose']])) break;
        note = await write('Qu’est-ce que je change ?', 'Ex : mets une histoire d’héritage à la place', 'Envoyer');
      }
      reference = { ...r.version, rhythm: r.rhythm }; idea = r.version.pitch;
    } else if (start === 1) {
      const { ideas } = await think('Je cherche 10 idées…', () => textJob('ideas', base));
      const x = ideas[await pick('Quelle idée ?', ideas.map((i) => [i.title, i.pitch]))]; idea = `${x.title}. ${x.pitch}`;
    } else idea = await write('Raconte-moi ton idée en une ou deux phrases.', 'Ex : une serveuse découvre que le marié est son mari', 'Écrire l’épisode');
    if (alive()) await create(fresh({ locale, langue, code, duration, ask: { ...base, idea, reference, episode: 1 } }));
  } catch (e) { if (alive()) console.error(e); }
}
// Prend des captures régulières dans la vidéo de référence.
async function grab(file) {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(file);
  const on = (ev) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('Je n’arrive pas à lire cette vidéo. Essaie un fichier MP4.')), 20000); v.addEventListener(ev, () => { clearTimeout(t); ok(); }, { once: true }); v.addEventListener('error', () => { clearTimeout(t); no(new Error('Je n’arrive pas à lire cette vidéo. Essaie un fichier MP4.')); }, { once: true }); });
  try {
    const ready = on('loadeddata'); v.load(); await ready;
    if (!(v.duration <= 185)) throw new Error('Cette vidéo est trop longue (3 minutes maximum).');
    const n = Math.max(8, Math.min(24, Math.ceil(v.duration / 2.5))), frames = [], times = [];
    for (let i = 0; i < n; i++) {
      const t = (v.duration * (i + 0.5)) / n, s = on('seeked'); v.currentTime = t; await s;
      frames.push(toJpeg(v, v.videoWidth, v.videoHeight, 768).toDataURL('image/jpeg', 0.7)); times.push(Math.round(t * 10) / 10);
    }
    return { frames, times };
  } finally { URL.revokeObjectURL(v.src); }
}

/* ---------- Accueil, connexion ---------- */
async function home() {
  const list = (await store.allProjects()).sort((a, b) => b.at - a.at);
  view.innerHTML = `<section class="hero"><h1>Tes mini-séries de fruits, de l'idée à l'épisode</h1><p>ChatGPT écrit et dessine, Grok anime.</p><button class="go" id="new">Nouvel épisode</button></section><div class="stack">${UTILES.every((k) => etat[k]) ? '' : `<div class="auto"><b>Mode démo${UTILES.some((k) => etat[k]) ? ' pour une partie' : ''}</b><p>${esc(UTILES.filter((k) => !etat[k]).map((k) => SERVICES[k].nom).join(', '))} : pas encore connecté. Connecte tout pour créer de vrais épisodes.</p><div><a class="btn" style="text-decoration:none" href="#connexions">Connecter mes comptes</a></div></div>`}${list.length ? '<h2>Mes épisodes</h2>' : ''}
  ${list.map((p) => `<div class="row" style="flex-wrap:nowrap"><button class="proj" data-open="${p.id}"><i></i><span><b>${esc(p.story?.title || 'Histoire en cours')}</b>Épisode ${p.episode}, ${esc(p.locale)}</span></button><button data-del="${p.id}" style="flex:none;padding:10px 12px;font-size:14px">Supprimer</button></div>`).join('')}
  <p class="mute">Tes épisodes sont gardés sur cet appareil. Enregistre tes vidéos dans tes photos dès qu'elles sont prêtes.</p></div>`;
  $('#new').onclick = () => (location.hash = 'nouveau');
  for (const p of list) { const b = (await store.getFile(p.id, 'mini')) || (await store.getFile(p.id, 'f0-0')); const e = view.querySelector(`[data-open="${p.id}"] i`); if (b && e) { const i = new Image(); i.alt = ''; i.onload = () => URL.revokeObjectURL(i.src); i.src = URL.createObjectURL(b); e.replaceWith(i); } }
}
function login() {
  view.innerHTML = `<form class="stack" style="max-width:380px;margin:10vh auto"><h1>Connexion</h1><label>Mot de passe de l'application<input type="password" id="pw" autocomplete="current-password" required></label><button class="go">Entrer</button><p class="err" id="pe"></p></form>`;
  $('form', view).onsubmit = async (e) => { e.preventDefault(); try { await api('POST', '/api/connexion', { motDePasse: $('#pw').value }); await boot(); } catch (x) { $('#pe').textContent = x.message; } };
}
/* ---------- Connexions : Claude, ChatGPT, Grok ---------- */
function connexions() {
  P = null;
  view.innerHTML = `<div class="stack"><h1>Connexions</h1><p>Connecte ChatGPT et Grok avec une clé API. La clé se crée sur leur site et se paie à l'utilisation, à part de ton abonnement.</p></div>
  ${Object.entries(SERVICES).map(([k, x]) => { const on = etat[k], fixe = !cles[k] && etat.serveur?.includes(k); return `<section class="scene" data-service="${k}"><div class="row" style="justify-content:space-between"><h2>${x.nom}</h2><b class="${on ? 'ok' : 'mute'}">${on ? 'Connecté' : 'Pas connecté'}</b></div><p>${x.role}</p>
  ${fixe ? '<p class="mute">Cette clé est réglée dans Render.</p>' : on ? '<div><button data-off>Déconnecter</button></div>' : `<p><a href="${x.url}" target="_blank" rel="noopener">Créer ma clé ${x.nom}</a></p><form class="stack"><label>Colle ta clé ici<input type="password" id="cle-${k}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${x.debut}…" required></label><p class="err" hidden></p><div><button class="go">Connecter ${x.nom}</button></div></form>`}</section>`; }).join('')}
  <div class="stack"><p class="mute">Tes clés sont gardées seulement sur cet appareil. Elles passent par ton serveur pour créer les images et les vidéos, sans y être enregistrées. N'utilise pas cet écran sur le téléphone de quelqu'un d'autre et n'envoie jamais tes clés à personne.</p><p class="mute">Sans connexion, l'application marche en mode démo, avec de fausses images.</p><div><a class="btn" style="text-decoration:none" href="#">Retour à l'accueil</a></div></div>`;
  for (const s of view.querySelectorAll('[data-service]')) {
    const k = s.dataset.service, nom = SERVICES[k].nom;
    const keep = async () => { try { localStorage.setItem('pulpe-cles', JSON.stringify(cles)); } catch { say('Cet appareil ne peut pas garder la clé.'); } await boot(); };
    const f = $('form', s), off = $('[data-off]', s);
    if (off) off.onclick = async () => { if (await confirmBox(`Déconnecter ${nom} ?`, 'La clé sera effacée de cet appareil.', 'Déconnecter')) { delete cles[k]; await keep(); } };
    if (f) f.onsubmit = async (e) => {
      e.preventDefault();
      const b = $('button', f), err = $('.err', f), key = $('input', f).value.replace(/\s+/g, '');
      err.hidden = true;
      if (!/^[\x21-\x7e]{10,400}$/.test(key) || !key.startsWith(SERVICES[k].debut)) { err.textContent = `Une clé ${nom} commence par « ${SERVICES[k].debut} ». Recopie-la en entier.`; err.hidden = false; return; }
      b.disabled = true; b.textContent = 'Vérification…';
      try { await api('POST', `/api/cles/${k}`, {}, false, { ...cles, [k]: key }); cles[k] = key; await keep(); say(`${nom} est connecté`); } catch (x) { err.textContent = x.message; err.hidden = false; b.disabled = false; b.textContent = `Connecter ${nom}`; }
    };
  }
}
function route() {
  chatRun++;
  if (!etat.connecte) return login();
  if (location.hash === '#connexions') return connexions();
  if (etat.bloque) { view.innerHTML = '<div class="stack"><h1>Encore une étape</h1><p>Tes clés sont en place, mais il manque un mot de passe. Sans lui, n’importe qui pourrait dépenser ton crédit.</p><p>Dans Render, ouvre ton service, puis Environment, et ajoute <b>APP_PASSWORD</b> avec le mot de passe de ton choix.</p></div>'; return; }
  const h = location.hash.slice(1);
  if (h === 'nouveau') return chat();
  const m = /^(p[a-z0-9]+)-(\w+)$/.exec(h);
  if (m && PAGES[m[2]]) return studio(m[1], m[2]);
  P = null; return home();
}

/* ---------- Boutons ---------- */
async function keep(blob, name) {
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const ext = (b) => ({ 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'video/mp4': 'mp4' }[b.type] || 'jpg');
const copy = async (t) => { try { await navigator.clipboard.writeText(t); say('Copié'); } catch { say('Copie impossible : sélectionne le texte à la main.'); } };
let ready = null; // épisode assemblé, prêt à partager
async function montage(b) {
  if (ready?.id === P.id) return keep(ready.blob, ready.name);
  const p = P, n = p.story.scenes.length;
  if (p.story.scenes.some((_, i) => !have.has(vk(i)))) return say('Il manque encore des vidéos.');
  b.disabled = true;
  try {
    const mid = crypto.randomUUID();
    for (let i = 0; i < n; i++) { b.textContent = `Envoi de la scène ${i + 1} sur ${n}…`; await api('PUT', `/api/montage/${mid}/${i}`, await store.getFile(p.id, vk(i)), true); }
    b.textContent = 'Assemblage…';
    ready = { id: p.id, name: `episode-${p.episode}.mp4`, blob: await (await api('POST', `/api/montage/${mid}`, { total: n })).blob() };
    b.textContent = 'Enregistrer l’épisode'; say('Épisode prêt');
  } catch (e) { b.textContent = 'Assembler et télécharger l’épisode'; say(e.message); }
  b.disabled = false;
}
view.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.open) location.hash = `${b.dataset.open}-histoire`;
  if (b.dataset.del && await confirmBox('Supprimer cet épisode ?', 'Ses images et ses vidéos seront effacées de cet appareil.', 'Supprimer')) { await store.delProject(b.dataset.del); home(); }
  if (b.dataset.copy != null) copy(b.dataset.copy);
  if (b.id === 'all') everything();
  if (b.id === 'stop') { P.queue = P.queue.filter((k) => active.has(id(k))); await save(); route(); say('Les créations déjà parties vont se terminer.'); }
  if (b.id === 'suite') { b.disabled = true; sequel(); }
  if (b.id === 'nouvelle') location.hash = 'nouveau';
  if (b.id === 'montage') montage(b);
  const key = b.closest('[data-item]')?.dataset.item, act = b.dataset.do; if (!key || !act) return;
  if (act === 'make') { if (info(key).kind === 'image' || !etat.grok || await confirmBox('Créer cette vidéo ?', `Prix estimé : ${money([key])}.`, 'Créer')) launch([key]); }
  if (act === 'redo' && await confirmBox('Refaire ?', `La version actuelle sera remplacée.${etat.openai || etat.grok ? ` Prix estimé : ${money([key])}.` : ''}`, 'Refaire')) { ready = null; launch([key]); }
  if (act === 'save') { const f = await store.getFile(P.id, key); keep(f, `${info(key).label.replace(/[^\p{L}\d]+/gu, '-')}.${ext(f)}`); }
  if (act === 'copy') copy(promptOf(key));
  if (act === 'reset') { delete P.prompts[key]; await save(); refresh(key); }
  if (act === 'import') {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = async () => { try { const im = new Image(); im.src = URL.createObjectURL(i.files[0]); await im.decode(); const c = toJpeg(im, im.naturalWidth, im.naturalHeight, 1536); URL.revokeObjectURL(im.src); await store.putFile(P.id, key, await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9))); have.add(key); delete P.errors[key]; dropUrl(key); await save(); refresh(key); } catch { say('Cette image n’a pas pu être lue.'); } };
    i.click();
  }
});
view.addEventListener('change', (e) => {
  const t = e.target;
  if (t.matches('[data-prompt]')) { const key = t.closest('[data-item]').dataset.item; P.prompts[key] = t.value; save(); say('Prompt modifié'); }
  if (t.dataset.line) { const [i, k] = t.dataset.line.split('-'); P.story.scenes[i].shots[k].line = t.value.trim(); save(); say('Réplique modifiée'); }
});
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });

async function boot() {
  try { etat = await (await api('GET', '/api/etat')).json(); } catch { view.innerHTML = '<div class="stack"><h2>Le serveur se réveille</h2><p>Sur l’offre gratuite de Render, cela prend environ une minute.</p></div>'; setTimeout(boot, 5000); return; }
  const n = UTILES.filter((k) => etat[k]).length;
  $('#mode').textContent = n === 2 ? 'Connexions' : n ? `Connexions ${n}/2` : 'Connexions (démo)';
  route();
}
boot();
