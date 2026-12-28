{
const $ = s => document.querySelector(s), esc = x => String(x ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ETAPES = ['Idée', 'Script', 'Langue', 'Plan', 'Images', 'Clips', 'Montage', 'Livraison'];
const MOTS = { 'français': 150, 'anglais américain': 155, 'espagnol': 155, 'portugais brésilien': 145, 'allemand': 130 };
const PHOTO = 'Photorealistic, real smartphone photo, natural daylight, realistic textures, realistic human proportions, same street and same neighboring buildings as the reference, change only the construction progress, vertical 9:16, no text, no logo, not 3D render, not cartoon.';
const TLAPSE = 'Photorealistic construction timelapse, fast motion, natural motion blur, continuous progress, stable neighboring buildings, no morphing, no extra limbs, no text, no speech.';
const DOUX = 'Photorealistic, smooth motion, stable buildings, no morphing, no text, no speech.';
const PHASES = ['Terrain vide et abandonné, aucun ouvrier', 'Nettoyage ou terrassement', 'Fondations, coffrage et ferraillage', 'Dalle en béton', 'Structure et murs du rez-de-chaussée', "Rez-de-chaussée terminé, plancher de l'étage", 'Étage en construction, échafaudage, caméra plus reculée et plus haute', 'Toit', 'Enduit ou façade brute', 'Peinture et revêtement', 'Porte, fenêtres, balcon, échafaudage retiré', 'Maison finie de jour, plantes, sol propre, aucun ouvrier', 'Même maison au crépuscule ou de nuit, lumières chaudes'];
const REGLES = `Tu es réalisateur de vidéos TikTok de construction en timelapse, photoréalistes, verticales 9:16, d'environ 62 secondes. Un terrain difficile et abandonné devient une petite maison surprenante. Terrains, rues et maisons originaux ; aucun logo, aucune marque, aucun nom de compte. L'histoire est fictive. Écris en français simple sauf indication contraire.`;
const PAYS = `Adapte tout au pays, y compris la méthode de construction. Brésil : briques creuses orange, poteaux en béton, tuiles en terre cuite, réservoir d'eau bleu, câbles électriques, portails métalliques. France : parpaings, enduit, volets, tuiles ou ardoises, trottoirs étroits. États-Unis : ossature en bois, bardage, large trottoir, bouche d'incendie, boîtes aux lettres. Allemagne : béton cellulaire ou briques, isolation, toit pentu, pavés, rue propre. Autre pays : ses vrais matériaux, façades, rues, véhicules et végétation.`;
const EXEMPLES = [
 { pays: 'Brésil', ville: 'Salvador', rue: 'Ruelle populaire en pente', terrain: 'Passage de 1,20 m entre deux maisons, 9 m de long', probleme: 'On touche les deux murs en écartant les bras', maison: 'Trois étages étroits, briques et façade jaune', surprise: "Escalier en colimaçon jusqu'au toit-terrasse", fin: 'drone', note: 9 },
 { pays: 'France', ville: 'Marseille', rue: 'Coin de rue, vieux centre', terrain: 'Triangle de 14 m² entre deux rues', probleme: 'La pointe fait à peine 60 cm de large', maison: 'Deux étages en proue de bateau, enduit ocre, volets bleus', surprise: 'Balcon arrondi sur la pointe', fin: 'nuit', note: 8 },
 { pays: 'Japon', ville: 'Nagasaki', rue: 'Escalier de quartier', terrain: 'Pente raide de 5 m sur 8 m', probleme: 'Aucun camion ne peut y accéder', maison: 'Maison en bois sur trois niveaux décalés', surprise: 'Jardin minuscule sur chaque toit', fin: 'visite intérieure', note: 8 }];
const vide = () => ({ v: 1, etape: 0, idees: EXEMPLES, ex: true, idee: null, propo: null, hook: null, script: null, cta: null, langue: '', final: null, plan: null, m: { st: true, mus: true, bru: true, regle: true, hd: false, hook: '', cta: '' }, liv: null });
let S = vide(), med = {}, sample = null, dl = null, occupe = null, sortie = null, voixBuf = null;
try { const x = JSON.parse(localStorage.getItem('chantier') || 'null'); if (x?.v === 1) S = { ...vide(), ...x, m: { ...vide().m, ...x.m } }; } catch {}
const garder = () => { try { localStorage.setItem('chantier', JSON.stringify(S)); } catch {} };
let tm; const dire = (t, d = 5000) => { const m = $('#msg'); m.textContent = t; m.hidden = false; clearTimeout(tm); tm = setTimeout(() => m.hidden = true, d); };

// ---------- fichiers importés, gardés dans ce navigateur
let base; const bd = () => base ||= new Promise((ok, ko) => { const r = indexedDB.open('chantier', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const tx = async (mode, fn) => { const d = await bd(); return new Promise((ok, ko) => { const t = d.transaction('f', mode), r = fn(t.objectStore('f')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ko(t.error); }); };
async function charger(k, blob) {
  if (med[k]?.url) URL.revokeObjectURL(med[k].url);
  const m = { blob, url: URL.createObjectURL(blob) };
  if (k.startsWith('img')) { m.el = new Image(); m.el.src = m.url; await m.el.decode(); }
  if (k.startsWith('clip')) { const v = m.el = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
    await new Promise((ok, ko) => { const x = setTimeout(() => ko(new Error('delai')), 15000); v.onloadeddata = () => { clearTimeout(x); ok(); }; v.onerror = () => { clearTimeout(x); ko(new Error('format')); }; v.src = m.url; v.load(); }); }
  if (k === 'voix' || k === 'musique') m.buf = await Montage.decoder(blob);
  med[k] = m;
}
async function importer(k, file) {
  try { await charger(k, new Blob([await file.arrayBuffer()], { type: file.type })); } catch { return dire(`Ce fichier ne peut pas être lu : ${file.name}`); }
  try { await tx('readwrite', s => s.put(med[k].blob, k)); } catch { dire('Fichier ajouté, mais il ne sera pas gardé si tu fermes la page (mémoire pleine).'); }
}
const duree = () => med.voix?.buf?.duration || 62;

// ---------- demander à Claude
const ERR = { not_granted: "Tu n'as pas autorisé Claude pour cette page. Recharge-la pour changer d'avis, ou utilise « Sans Claude ».", rate_limited: "Limite d'utilisation Claude atteinte. Réessaie plus tard.", invalid_json: 'Réponse incomplète. Réessaie.', refused: 'Claude a refusé cette demande. Change ton texte et réessaie.', session_expired: 'Reconnecte-toi à Claude, puis réessaie.' };
async function claudeDit(cle, prompt, accepter) {
  if (occupe) return; const ctl = new AbortController(); occupe = { cle, ctl, n: 0 }; rendre();
  try { const r = await sample.json(prompt, { cache: false, signal: ctl.signal, onText: ({ text }) => { const e = $('#etat'); if (e) e.textContent = `Claude écrit… ${text.length} caractères`; } }); accepter(r); garder(); }
  catch (e) { if (e?.code !== 'cancelled') dire(ERR[e?.code] || (e?.code ? 'Claude ne répond pas. Réessaie dans un moment.' : 'La réponse est incomplète. Réessaie.'), 9000); }
  occupe = null; rendre();
}
const DEM = {}; // cle -> {prompt, accepter}
function demande(cle, titre, prompt, accepter, second) {
  DEM[cle] = { prompt, accepter };
  if (occupe?.cle === cle) return `<div class="act" role="status"><span id="etat">Claude réfléchit… cela peut prendre une minute.</span><button class="b2" data-a="stop">Arrêter</button></div>`;
  return `<div class="act"><button class="${second ? 'b2' : ''}" data-a="gen" data-k="${cle}" ${!sample || occupe ? 'disabled' : ''}>${titre}</button></div>
  <details><summary>Sans Claude : copier la demande et coller la réponse</summary><button class="b2" data-a="copdem" data-k="${cle}">Copier la demande</button><label style="margin-top:12px">Réponse collée<textarea id="col-${cle}"></textarea></label><button class="b2" data-a="coller" data-k="${cle}">Utiliser cette réponse</button></details>`;
}
const liste = (x, n) => { if (!Array.isArray(x) || x.length < n) throw new Error('forme'); return x; };
const ideeTxt = () => { const i = S.idee; return `${i.pays}, ${i.ville}. Rue : ${i.rue}. Terrain : ${i.terrain}. Problème : ${i.probleme}. Maison : ${i.maison}. Surprise : ${i.surprise}. Fin : ${i.fin}.`; };
const unites = t => (t.match(/[^.!?…。！？\n]+[.!?…。！？»"”]*\s*/g) || [t]).map(x => x.trim()).filter(Boolean);
function repartir(un, plan) { // phrases -> 13 plans, dans l'ordre et sans trou
  const g = plan.map(p => (Array.isArray(p.phrases) ? p.phrases : []).map(Number)), plat = g.flat();
  if (plat.length === un.length && plat.every((x, i) => x === i + 1)) return g.map(a => a.map(n => un[n - 1]).join(' '));
  const mots = un.join(' ').split(/\s+/), r = []; for (let i = 0; i < 13; i++) r.push(mots.slice(Math.round(i * mots.length / 13), Math.round((i + 1) * mots.length / 13)).join(' ')); return r;
}
const refs = n => n === 1 ? 'Aucune image de référence : elle fixe le décor.' : n === 2 ? "Joins l'image 1 comme référence." : n < 8 ? `Joins l'image 1 (décor) et l'image ${n - 1} (chantier).` : n === 8 ? "Joins l'image 1 (décor) et l'image 7 (chantier et cadrage)." : `Joins l'image 1 (décor), l'image ${n - 1} (chantier) et l'image 7 (cadrage).`;
const promptImg = i => { const p = S.plan; return `${p.decor_en} ${i < 6 ? p.cadre1_en : p.cadre2_en} ${p.images[i].prompt_en} ${i === 12 ? PHOTO.replace('natural daylight', 'dusk, warm house lights') : PHOTO}`; };
const promptClip = i => { const cam = i === 5 ? 'The camera slowly pulls back and rises to the new wider framing.' : i === 12 ? '' : 'Locked static camera.'; return `${i === 0 ? 'Empty lot for less than one second, then workers arrive and start immediately. ' : i === 11 ? 'Daylight fades to dusk, the house lights switch on. ' : ''}${S.plan.images[i].clip_en} ${cam} ${i > 10 ? DOUX : TLAPSE}`.replace(/\s+/g, ' '); };

// ---------- guide complet à copier ou télécharger
function guide() {
  const L = ['# Guide de production', ''], a = (t, x) => x && L.push(`## ${t}`, '', x, '');
  if (S.idee) a('Idée', ideeTxt()); a('Hook', S.hook && `${S.hook.texte}\nHook visuel : ${S.hook.visuel}`); a('CTA', S.cta);
  a(`Script final (${S.langue})`, S.final?.script); a('Traduction', S.final?.traduction); a('Voix conseillée', S.final?.voix);
  if (S.plan) { a('Décor', S.plan.decor); S.plan.images.forEach((p, i) => { a(`Image ${i + 1} : ${p.titre}`, `${refs(i + 1)}\n\n${promptImg(i)}\n\nVoix : ${S.plan.voix[i]}`); a(`Clip ${i + 1}`, `${i < 12 ? `De l'image ${i + 1} à l'image ${i + 2}.` : `À partir de l'image 13.`}\n\n${promptClip(i)}`); }); }
  if (S.liv) { a('Titre', S.liv.titre); a('Description', S.liv.description); a('Hashtags', S.liv.hashtags.join(' ')); }
  return L.join('\n');
}
async function copier(t) { try { await navigator.clipboard.writeText(t); dire('Copié.'); } catch { dire('Copie refusée par le navigateur. Sélectionne le texte à la main.'); } }
async function sauver(nom, data) {
  if (dl) { try { await dl.save({ filename: nom, data }); dire('Fichier enregistré.'); } catch (e) { dire(e?.code === 'declined' ? 'Enregistrement annulé.' : e?.code === 'host_unavailable' ? "Cette application ne peut pas enregistrer. Ouvre la page dans un navigateur." : "L'enregistrement n'a pas marché. Réessaie, ou ouvre la page dans un navigateur.", 9000); } return; }
  if (window.claude) return dire("L'enregistrement n'est pas disponible ici. Ouvre la page dans un navigateur sur claude.ai.", 9000);
  const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), l = document.createElement('a'); l.href = u; l.download = nom; l.click(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}

// ---------- écrans
const suite = (ok, t = 'Étape suivante') => `<div class="act"><button data-a="aller" data-n="${S.etape + 1}" ${ok ? '' : 'disabled'}>${t}</button></div>`;
const manque = (n, t) => `<p>${t}</p><div class="act"><button data-a="aller" data-n="${n}">Aller à l'étape « ${ETAPES[n]} »</button></div>`;
const choix = (k, i, on, html) => `<button class="ch" data-a="choix" data-k="${k}" data-i="${i}" aria-pressed="${on}">${html}</button>`;
const slots = (k, prompt, fait) => PHASES.map((_, i) => { const m = med[k + i], p = S.plan.images[i]; return `<div class="slot">${m ? (k === 'img' ? `<img class="vig" src="${m.url}" alt="Image ${i + 1}">` : `<video class="vig" src="${m.url}" muted playsinline loop autoplay></video>`) : `<div class="vig">${i + 1}</div>`}<div><h3>${i + 1}. ${esc(p.titre)}</h3><p>${fait(i + 1)}</p><details><summary>Voir le prompt</summary><div class="pr">${esc(prompt(i))}</div></details><div class="act"><button class="b2" data-a="cop" data-k="${k}" data-i="${i}">Copier le prompt</button>${m ? `<button class="b2" data-a="oter" data-k="${k + i}">Retirer</button>` : ''}</div><label style="margin-top:10px">${m ? 'Remplacer' : 'Importer'}<input type="file" id="f-${k + i}" data-f="${k + i}" accept="${k === 'img' ? 'image/*' : 'video/*'}"></label></div></div>`; }).join('');
const nb = k => PHASES.filter((_, i) => med[k + i]).length;
const V = [
() => `<h2>Choisis un terrain impossible</h2>${S.ex ? '<p>Trois exemples pour commencer. Demande tes 10 idées, ou écris la tienne plus bas.</p>' : ''}
<label>Pays ou envie particulière (facultatif)<input id="envie" placeholder="Sénégal, terrain en bord de mer…"></label>
${demande('idees', 'Proposer 10 idées', '', r => { S.idees = liste(r, 3).slice(0, 10); S.ex = false; })}
<div class="gr">${S.idees.map((x, i) => choix('idee', i, JSON.stringify(S.idee) === JSON.stringify(x), `<span class="note">${esc(x.note)}/10</span><h3>${esc(x.ville)}, ${esc(x.pays)}</h3><span>${esc(x.rue)}</span><span><b>Terrain :</b> ${esc(x.terrain)}</span><span><b>Impossible car :</b> ${esc(x.probleme)}</span><span><b>Maison :</b> ${esc(x.maison)}</span><span><b>Surprise :</b> ${esc(x.surprise)}</span><span><b>Fin :</b> ${esc(x.fin)}</span>`)).join('')}</div>
<h3>Ou ta propre idée</h3><div class="gr">${[['pays', 'Pays'], ['ville', 'Ville'], ['terrain', 'Terrain et dimensions'], ['maison', 'Maison finale']].map(([k, l]) => `<label>${l}<input id="mon-${k}"></label>`).join('')}</div><button class="b2" data-a="mienne">Utiliser mon idée</button>${suite(S.idee)}`,
() => !S.idee ? manque(0, "Choisis d'abord une idée de terrain.") : `<h2>Hook, script et question finale</h2><p>${esc(ideeTxt())}</p>
${demande('propo', S.propo ? 'Proposer autre chose' : 'Écrire les propositions', `${REGLES}\n\nIdée choisie : ${ideeTxt()}\n\nÉcris :\n- 5 hooks de 12 mots maximum, un par type : choc, question, défi, colère, mystère. Pour chacun, un hook visuel (dimensions affichées, règle graduée, contour jaune du terrain ou prix).\n- 3 scripts complets de 62 secondes à voix haute (environ 150 mots chacun, hook et question finale compris) avec ces histoires : 1) le propriétaire qui pense s'être fait arnaquer 2) le défi que tout le monde croyait impossible 3) les voisins qui se moquaient puis se taisent. Langage parlé, phrases très courtes, humour, une relance vers 30 secondes, une vraie surprise à la fin. Le texte suit les images : terrain, chantier, étages, finitions, révélation.\n- 5 CTA : une question facile qui divise et donne envie de commenter.\n\nRéponds uniquement en JSON : {"hooks":[{"type":"choc","texte":"","visuel":""}],"scripts":[{"titre":"","texte":""}],"ctas":[""]}`, r => { liste(r.hooks, 1); liste(r.scripts, 1); liste(r.ctas, 1); S.propo = r; S.hook = S.script = S.cta = null; }, !!S.propo)}
${S.propo ? `<h3>Le hook</h3><div class="gr">${S.propo.hooks.map((x, i) => choix('hook', i, S.hook?.texte === x.texte, `<h3>${esc(x.texte)}</h3><span><b>${esc(x.type)}</b> · ${esc(x.visuel)}</span>`)).join('')}</div><h3>Le script</h3><div class="gr">${S.propo.scripts.map((x, i) => choix('script', i, S.script?.titre === x.titre, `<h3>${esc(x.titre)}</h3><span>${esc(x.texte)}</span>`)).join('')}</div><h3>La question finale</h3><div class="gr">${S.propo.ctas.map((x, i) => choix('cta', i, S.cta === x, `<h3>${esc(x)}</h3>`)).join('')}</div>${suite(S.hook && S.script && S.cta)}` : ''}`,
() => { if (!(S.hook && S.script && S.cta)) return manque(1, 'Choisis un hook, un script et une question finale.'); const n = MOTS[S.langue] || 145;
return `<h2>Dans quelle langue veux-tu la voix off ?</h2><p>La langue du pays (${esc(S.idee.pays)}) donne en général la vidéo la plus crédible.</p><label>Langue<input id="langue" list="lg" value="${esc(S.langue)}" placeholder="portugais brésilien"></label><datalist id="lg">${[...Object.keys(MOTS), 'italien', 'arabe marocain', 'wolof', 'japonais', 'anglais britannique'].map(x => `<option value="${x}">`).join('')}</datalist>
${demande('final', S.final ? 'Réécrire le script final' : 'Écrire le script final', '', r => { if (typeof r.script !== 'string' || !r.script.trim()) throw new Error('forme'); S.final = r; S.m.hook = r.hook_ecran || ''; S.m.cta = r.cta_ecran || ''; S.plan = S.liv = null; }, !!S.final)}
${S.final ? `<h3>Script final</h3><label>Tu peux le corriger ici<textarea id="scriptfinal" style="min-height:260px">${esc(S.final.script)}</textarea></label><p>${S.final.script.trim().split(/\s+/).length} mots, pour un repère d'environ ${n}.</p><div class="act"><button data-a="copscript">Copier le script</button></div><p><b>Voix conseillée :</b> ${esc(S.final.voix)}</p><details><summary>Traduction en français</summary><div class="pr">${esc(S.final.traduction)}</div></details>
<h3>Ta voix off</h3><p>Génère-la avec ton outil habituel ou enregistre-toi, puis importe le fichier.</p>${voix()}${suite(S.final, med.voix ? 'Étape suivante' : 'Continuer sans voix pour le moment')}` : ''}`; },
() => !S.final ? manque(2, "Écris d'abord le script final.") : `<h2>Le décor et les 13 images</h2><p>Durée de la vidéo : ${duree().toFixed(1)} s${med.voix ? ', mesurée sur ta voix off' : ' (62 s par défaut, sans voix off)'}.</p>
${demande('plan', S.plan ? 'Refaire le plan' : 'Créer le plan', (() => { const u = unites(S.final.script); return `${REGLES}\n${PAYS}\n\nIdée : ${ideeTxt()}\n\nScript découpé en ${u.length} phrases numérotées :\n${u.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nPrépare 13 images, dans cet ordre, adaptées au terrain et à la méthode du pays :\n${PHASES.map((x, i) => `${i + 1}. ${x}`).join('\n')}\nImages 1 à 6 : cadrage identique. Images 7 à 13 : un seul nouveau cadrage, plus large, dans la même rue.\n\nRéponds uniquement en JSON : {"decor":"éléments fixes en français : maisons voisines, murs, trottoir, route, poteaux, végétation, lumière, tenues des ouvriers","decor_en":"same fixed setting in English, 50 words max, very concrete","cadre1_en":"camera framing for images 1-6, English","cadre2_en":"wider framing for images 7-13, English","images":[{"titre":"titre court en français","action":"ce qu'on voit, en français, 15 mots max","prompt_en":"what this image shows, English, 40 words max, without repeating the setting","clip_en":"what moves in this clip, English, 25 words max","phrases":[1]}]}\nIl faut exactement 13 images. "phrases" : les numéros des phrases dites pendant ce plan. Chaque numéro apparaît une seule fois, dans l'ordre ; une liste peut être vide. Clips 1 à 12 vont de l'image X à X+1 ; le clip 13 est la fin : ${S.idee.fin}.`; })(), r => { if (liste(r.images, 13).length !== 13) throw new Error('forme'); r.voix = repartir(unites(S.final.script), r.images); S.plan = r; }, !!S.plan)}
${S.plan ? `<p><b>Décor fixe :</b> ${esc(S.plan.decor)}</p>${S.plan.images.map((p, i) => `<div class="slot"><div class="vig" style="aspect-ratio:1">${i + 1}</div><div><h3>${esc(p.titre)}</h3><p>${esc(p.action)}</p><label>Voix pendant ce plan<textarea style="min-height:70px" id="vx${i}" data-vx="${i}">${esc(S.plan.voix[i])}</textarea></label></div></div>`).join('')}${suite(1)}` : ''}`,
() => !S.plan ? manque(3, "Crée d'abord le plan des 13 images.") : `<h2>Les 13 images : ${nb('img')} sur 13</h2><p>Copie chaque prompt dans ton générateur d'images, au format 9:16, puis importe le résultat. Vérifie le décor, les mains et les proportions avant de passer à la suivante. Ton générateur peut être payant.</p>
<label>Importer plusieurs images d'un coup (dans l'ordre des noms de fichiers)<input type="file" id="lot" data-lot="img" accept="image/*" multiple></label>${slots('img', promptImg, refs)}${suite(nb('img'))}`,
() => !S.plan ? manque(3, "Crée d'abord le plan des 13 images.") : `<h2>Les 13 clips : ${nb('clip')} sur 13</h2><p>Cette étape est facultative. Sans clip, le montage passe d'une image à l'autre en fondu, sans rien coûter. Pour dépenser peu, anime seulement les clips 1, 6 et 12.</p>
${slots('clip', promptClip, n => n < 13 ? `Image de départ : ${n}. Image de fin : ${n + 1}.` : `Image de départ : 13. Fin choisie : ${esc(S.idee.fin)}.`)}${suite(1, 'Passer au montage')}`,
() => { if (!S.plan) return manque(3, "Crée d'abord le plan des 13 images."); if (!nb('img') && !nb('clip')) return manque(4, 'Importe au moins une image pour commencer le montage.'); const f = Montage.format(), mp4 = f?.includes('mp4');
return `<h2>Le montage, gratuit et sur ton appareil</h2><div class="stu"><div><canvas id="toile" width="${S.m.hd ? 1080 : 720}" height="${S.m.hd ? 1920 : 1280}"></canvas><div class="act" style="justify-content:center"><button class="b2" data-a="apercu">Voir l'aperçu</button><button class="b2" data-a="arret">Arrêter</button></div></div><div>
<p>${nb('img')} image(s), ${nb('clip')} clip(s), ${duree().toFixed(1)} s. ${nb('img') < 13 ? 'Un plan sans image reprend la précédente.' : ''}</p>${voix()}
<label>Texte du hook, 3 premières secondes<input id="m-hook" data-m="hook" value="${esc(S.m.hook)}"></label><label>Question finale, 4 dernières secondes<input id="m-cta" data-m="cta" value="${esc(S.m.cta)}"></label>
${[['st', 'Sous-titres, 3 à 4 mots à la fois'], ['regle', 'Règle graduée jaune pendant le hook'], ['mus', 'Musique'], ['bru', 'Bruitages de chantier'], ['hd', 'Haute définition 1080 × 1920 (appareil puissant)']].map(([k, l]) => `<label class="c"><input type="checkbox" id="m-${k}" data-m="${k}" ${S.m[k] ? 'checked' : ''}>${l}</label>`).join('')}
<details><summary>Utiliser ma propre musique</summary><label>Fichier audio libre de droits<input type="file" id="f-musique" data-f="musique" accept="audio/*"></label>${med.musique ? '<button class="b2" data-a="oter" data-k="musique">Revenir à la musique intégrée</button>' : ''}</details>
${f ? `<div class="act"><button data-a="export">Créer la vidéo</button></div><p>La création dure le temps de la vidéo, environ ${Math.ceil(duree())} s. Garde cette page ouverte à l'écran.${mp4 ? '' : ' Ton navigateur crée un fichier WebM. Pour un MP4 prêt pour TikTok, utilise Safari ou Chrome à jour.'}</p>` : "<p>Ce navigateur ne peut pas créer de vidéo. Utilise Chrome ou Safari à jour.</p>"}
<progress id="av" max="1" value="0" hidden></progress>${sortie ? `<div class="act"><button data-a="dlv">Enregistrer la vidéo (${(sortie.size / 1e6).toFixed(0)} Mo)</button></div>` : ''}${suite(1, 'Préparer la publication')}</div></div>`; },
() => !S.final ? manque(2, "Écris d'abord le script final.") : `<h2>Prêt à publier</h2>${demande('liv', S.liv ? 'Réécrire' : 'Écrire le titre, la description et les hashtags', `${REGLES}\n\nIdée : ${ideeTxt()}\nScript : ${S.final.script}\n\nÉcris en ${S.langue} : un titre court, une description de 2 phrases et exactement 5 hashtags. En français : une idée d'image de couverture.\nRéponds uniquement en JSON : {"titre":"","description":"","hashtags":["#"],"couverture":""}`, r => { liste(r.hashtags, 1); S.liv = r; }, !!S.liv)}
${S.liv ? `<div class="pr" id="pub">${esc(`${S.liv.titre}\n\n${S.liv.description}\n\n${S.liv.hashtags.join(' ')}`)}</div><button class="b2" data-a="coppub">Copier</button><p style="margin-top:14px"><b>Couverture :</b> ${esc(S.liv.couverture)}</p>` : ''}
${med.img12 || med.img11 ? '<div class="act"><button class="b2" data-a="couv">Enregistrer une image de couverture</button></div>' : ''}
<h3>Avant de publier</h3>${['Regarder la vidéo en entier, avec le son', 'Relire les textes à l\'écran', 'Activer l\'étiquette « contenu généré par IA » sur TikTok'].map((x, i) => `<label class="c"><input type="checkbox" id="ck${i}">${x}</label>`).join('')}
<h3 style="margin-top:26px">Le guide complet</h3><p>Idée, script, plan, prompts et publication dans un seul document.</p><div class="act"><button data-a="copguide">Copier le guide</button><button class="b2" data-a="dlguide">Enregistrer le guide</button></div>
<h3 style="margin-top:26px">Une autre vidéo</h3><div class="act"><button class="b2" data-a="raz">Commencer un nouveau projet</button></div>`];
const voix = () => { const d = med.voix?.buf?.duration; return `<label>${d ? `Voix off importée : ${d.toFixed(1)} s. La remplacer` : 'Importer la voix off (MP3, WAV, M4A)'}<input type="file" id="f-voix" data-f="voix" accept="audio/*"></label>${d && Math.abs(d - 62) > 8 ? `<p>Ta voix ${d > 62 ? 'dépasse' : 'est plus courte que'} les 62 s visées. Le montage s'adapte quand même.</p>` : ''}`; };

function maison() {
  const fait = [S.idee, S.script && S.cta, S.final, S.plan, nb('img') === 13, nb('clip') || sortie, sortie, S.liv && sortie], n = fait.filter(Boolean).length, r = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
  const voisin = (x, w, h, c, o) => r(x, 150 - h, w, h, c) + r(x + w - 14, 150 - h, 14, h, o) + [0, 1].map(e => [0, 1].map(k => r(x + 22 + k * (w / 2 - 10), 150 - h + 18 + e * 42, 26, 26, '#7a2408')).join('')).join('');
  const P = [r(196, 144, 128, 8, '#b9aea6'), r(200, 100, 10, 44, '#d8d0c8') + r(310, 100, 10, 44, '#d8d0c8'), r(200, 96, 120, 6, '#d8d0c8') + r(210, 102, 100, 42, '#f0803c'), r(210, 54, 100, 42, '#f0803c') + r(200, 50, 120, 6, '#d8d0c8'), '<path d="M190 50L260 14L330 50Z" fill="#5e1c08"/><path d="M260 14L330 50H290Z" fill="#431303"/>', r(206, 56, 108, 40, '#ffd97a') + r(206, 102, 108, 42, '#ffd97a') + r(300, 56, 14, 88, '#e8b94c'), r(246, 112, 24, 32, '#0b49c9') + r(222, 64, 26, 22, '#dff1ff') + r(272, 64, 26, 22, '#dff1ff') + r(214, 90, 92, 4, '#431303'), '<circle cx="185" cy="138" r="13" fill="#3c8a34"/><circle cx="335" cy="140" r="11" fill="#3c8a34"/>' + r(224, 66, 22, 18, '#ffb52e') + r(274, 66, 22, 18, '#ffb52e')];
  $('#maison').innerHTML = `<circle cx="430" cy="34" r="17" fill="#ffd97a"/>` + voisin(60, 124, 104, '#e9a27e', '#cf7f58') + voisin(336, 130, 90, '#efb798', '#d58c68') + r(0, 150, 520, 20, '#7a2408') + (n ? '' : '<path d="M196 150q8-22 14-2q6-16 12 0q30-14 50 0q8-24 16 0q10-12 34 2z" fill="#8a9a3a"/>') + P.slice(0, n).join('');
  $('#nav').innerHTML = ETAPES.map((e, i) => `<button data-a="aller" data-n="${i}" class="${fait[i] ? 'ok' : ''}" ${S.etape === i ? 'aria-current="step"' : ''}>${e}</button>`).join('');
}
function rendre() { const saisie = {}; $('#vue').querySelectorAll('input[id]:not([type=file]):not([data-m]),textarea[id^=col-]').forEach(e => saisie[e.id] = e.type === 'checkbox' ? e.checked : e.value);
  maison(); $('#vue').innerHTML = V[S.etape](); for (const [k, v] of Object.entries(saisie)) { const e = document.getElementById(k); if (e) e.type === 'checkbox' ? e.checked = v : e.value = v; }
  if ($('#toile')) affiche(); }
function options(enr) { let im = PHASES.map((_, i) => med['img' + i]?.el).find(Boolean); return { canvas: $('#toile'), phrases: S.plan.voix, duree: duree(), voix: med.voix?.buf, musique: med.musique?.buf, avecMusique: S.m.mus, avecBruits: S.m.bru, sousTitres: S.m.st, hook: S.m.hook, regle: S.m.regle, cta: S.m.cta, enregistrer: enr,
  medias: PHASES.map((_, i) => ({ image: im = med['img' + i]?.el || im, clip: med['clip' + i]?.el })) }; }
function affiche() { const o = options(false); Montage.dessiner(o.canvas.getContext('2d'), o, Montage.plansDe(o), 1.5); }
function preparer(k) { // demandes qui dépendent d'un champ à l'écran
  if (k === 'idees') { const e = $('#envie').value.trim(); DEM[k].prompt = `${REGLES}\n\nPropose 10 idées de terrain et de construction${e ? `, en respectant cette envie : ${e}` : ', dans au moins 5 pays différents'}. Le terrain est difficile (passage très étroit, triangle, pente raide, bande très longue, terrain derrière un mur…).${S.ex ? '' : `\nÉvite celles-ci : ${S.idees.map(x => `${x.ville} (${x.terrain})`).join(' ; ')}`}\n\nRéponds uniquement en JSON, une liste de 10 objets : [{"pays":"","ville":"","rue":"type de rue","terrain":"terrain et dimensions","probleme":"ce qui fait dire impossible de construire ici","maison":"forme, étages, couleurs, matériaux","surprise":"détail surprise","fin":"nuit, drone ou visite intérieure","note":8}]\n"note" : note virale sur 10. Chaque champ : 15 mots maximum.`; }
  if (k === 'final') { const l = $('#langue').value.trim(); if (!l) { dire('Écris la langue de la voix off.'); return false; } S.langue = l; DEM[k].prompt = `${REGLES}\n\nIdée : ${ideeTxt()}\nHook choisi : ${S.hook.texte}\nHook visuel : ${S.hook.visuel}\nScript choisi : ${S.script.texte}\nQuestion finale choisie : ${S.cta}\n\nÉcris le script final en ${l}. Pas de traduction mot à mot : adapte les expressions, l'humour, la monnaie et les mesures au pays. Il commence par le hook et finit par la question. Durée : 62 secondes à voix haute, environ ${MOTS[l.toLowerCase()] || 145} mots. Phrases très courtes, seulement le texte à dire, sans indication de scène.\n\nRéponds uniquement en JSON : {"script":"","traduction":"en français","voix":"type de voix et émotion conseillés, en français","hook_ecran":"texte court affiché 3 secondes, en ${l}, avec dimension ou prix si utile","cta_ecran":"question courte affichée à la fin, en ${l}"}`; }
  return true;
}
let arme = null; const sur = (id, t) => { if (arme === id) { arme = null; return true; } arme = id; dire(t, 6000); setTimeout(() => { if (arme === id) arme = null; }, 6000); return false; };
const viderTextes = () => Object.assign(S, { propo: null, hook: null, script: null, cta: null, final: null, plan: null, liv: null });
const A = {
  aller: d => { Montage.arreter(); S.etape = +d.n; garder(); rendre(); scrollTo(0, 0); },
  gen: d => { if (preparer(d.k)) claudeDit(d.k, DEM[d.k].prompt, DEM[d.k].accepter); },
  stop: () => occupe?.ctl.abort(), copdem: d => preparer(d.k) && copier(DEM[d.k].prompt),
  coller: d => { if (!preparer(d.k)) return; const t = $('#col-' + d.k).value, a = t.search(/[[{]/), b = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']')); try { DEM[d.k].accepter(JSON.parse(t.slice(a, b + 1))); $('#col-' + d.k).value = ''; garder(); rendre(); } catch { dire('Cette réponse est incomplète. Colle toute la réponse, sans la modifier.'); } },
  choix: d => { const i = +d.i;
    if (d.k === 'idee') { const n = S.idees[i]; if (JSON.stringify(n) === JSON.stringify(S.idee)) return; if (S.propo && !sur('i' + i, "Changer d'idée efface les scripts et le plan. Appuie encore une fois pour confirmer.")) return; S.idee = n; viderTextes(); }
    else S[d.k] = S.propo[d.k + 's'][i]; garder(); const y = scrollY; rendre(); scrollTo(0, y); },
  mienne: () => { const g = k => $('#mon-' + k).value.trim(); if (!g('pays') || !g('terrain')) return dire('Indique au moins le pays et le terrain.'); if (S.propo && !sur('m', "Changer d'idée efface les scripts et le plan. Appuie encore une fois pour confirmer.")) return;
    const x = { pays: g('pays'), ville: g('ville') || 'ville au choix', rue: 'rue ordinaire', terrain: g('terrain'), probleme: 'terrain jugé inconstructible', maison: g('maison') || 'petite maison originale', surprise: 'un détail inattendu', fin: 'drone', note: '–' }; S.idees = [x, ...S.idees]; S.idee = x; viderTextes(); S.etape = 1; garder(); rendre(); scrollTo(0, 0); },
  copscript: () => copier(S.final.script), cop: d => copier(d.k === 'img' ? promptImg(+d.i) : promptClip(+d.i)), coppub: () => copier($('#pub').textContent), copguide: () => copier(guide()), dlguide: () => sauver('guide-chantier.md', guide()),
  oter: async d => { if (!sur(d.k, 'Appuie encore une fois pour retirer ce fichier.')) return; URL.revokeObjectURL(med[d.k].url); delete med[d.k]; await tx('readwrite', s => s.delete(d.k)).catch(() => {}); const y = scrollY; rendre(); scrollTo(0, y); },
  apercu: () => Montage.jouer(options(false)).catch(() => dire("L'aperçu n'a pas pu démarrer.")), arret: () => Montage.arreter(),
  export: async (d, b) => { b.disabled = true; const p = $('#av'); p.hidden = false; $('#vue').querySelectorAll('input,button').forEach(e => { if (e.dataset.a !== 'arret') e.disabled = true; });
    try { sortie = await Montage.jouer({ ...options(true), avance: x => p.value = x }); dire('Vidéo prête. Tu peux l\'enregistrer.'); }
    catch (e) { dire(e.message === 'cache' ? "Création arrêtée : la page n'était plus à l'écran. Recommence en la gardant ouverte." : e.message === 'arret' ? 'Création arrêtée.' : "La vidéo n'a pas pu être créée sur cet appareil. Désactive la haute définition et réessaie.", 9000); } rendre(); },
  dlv: () => sauver('chantier.' + (sortie.type.includes('mp4') ? 'mp4' : 'webm'), sortie),
  couv: () => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const e = (med.img12 || med.img11).el; const o = { phrases: ['x'], duree: 9, medias: [{ image: e }], hook: S.m.hook }; Montage.dessiner(c.getContext('2d'), o, Montage.plansDe(o), 1); c.toBlob(b => sauver('couverture.jpg', b), 'image/jpeg', .92); },
  raz: async () => { if (!sur('raz', 'Tout le projet sera effacé, fichiers compris. Appuie encore une fois pour confirmer.')) return; Object.values(med).forEach(m => URL.revokeObjectURL(m.url)); med = {}; sortie = null; S = vide(); garder(); await tx('readwrite', s => s.clear()).catch(() => {}); rendre(); scrollTo(0, 0); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset, b); });
document.addEventListener('input', e => { const t = e.target;
  if (t.dataset.m) { S.m[t.dataset.m] = t.type === 'checkbox' ? t.checked : t.value; sortie = null; if (t.dataset.m === 'hd') { $('#toile').width = t.checked ? 1080 : 720; $('#toile').height = t.checked ? 1920 : 1280; } affiche(); }
  if (t.dataset.vx) S.plan.voix[t.dataset.vx] = t.value; if (t.id === 'scriptfinal') { S.final.script = t.value; } if (t.id === 'langue') S.langue = t.value; garder(); });
document.addEventListener('change', async e => { const t = e.target, y = scrollY; if (!t.files?.length) return;
  dire('Import en cours…', 60000); $('#msg').hidden = false; const avant = $('#msg').textContent;
  if (t.dataset.lot) { const f = [...t.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })).slice(0, 13); for (let i = 0; i < f.length; i++) await importer('img' + i, f[i]); } else await importer(t.dataset.f, t.files[0]);
  if ($('#msg').textContent === avant) $('#msg').hidden = true; sortie = null; rendre(); scrollTo(0, y); });
rendre();
(async () => { try { const cles = await tx('readonly', s => s.getAllKeys()); for (const k of cles) { const b = await tx('readonly', s => s.get(k)); await charger(k, b).catch(() => {}); } if (cles.length) rendre(); } catch {} })();
window.claude?.use('downloads').then(x => dl = x); window.claude?.use('sample').then(x => { sample = x; if (x) rendre(); });
}
