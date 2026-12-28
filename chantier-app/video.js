// Moteur de montage : dessine la vidéo sur un canvas et l'enregistre, le tout dans le navigateur.
const Montage = (() => {
  const VOIR = 0.42; // part de chaque plan utilisée par le fondu vers l'image suivante
  let actx, stop = null;

  // sous-titres : 3 à 5 mots à la fois, sans jamais mélanger deux phrases
  const decouper = texte => (texte.match(/[^.!?…。！？]+[.!?…。！？»"”]*/g) || [texte]).filter(x => x.trim()).flatMap(grouper);
  function grouper(texte) {
    const m = texte.trim().split(/\s+/);
    if (m.length < 3 && texte.length > 14) return texte.match(/.{1,10}/gsu); // langues sans espaces
    const r = [];
    while (m.length) r.push(m.splice(0, m.length === 6 ? 3 : m.length < 6 && m.length > 4 ? 3 : 4).join(' '));
    return r;
  }
  // Répartit la durée totale selon la longueur de la phrase dite sur chaque plan
  function durees(phrases, total) {
    const p = phrases.map(x => Math.max(12, (x || '').length)), s = p.reduce((a, b) => a + b, 0);
    return p.map(x => x / s * total);
  }
  function plansDe(o) {
    let t = 0; const d = durees(o.phrases, o.duree);
    return d.map((x, i) => { const r = { i, a: t, b: t + x }; t += x; return r; });
  }
  function couvrir(c, src, w, h, z = 1) {
    const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height;
    if (!sw) return; const k = Math.max(w / sw, h / sh) * z;
    c.drawImage(src, (w - sw * k) / 2, (h - sh * k) / 2, sw * k, sh * k);
  }
  function texte(c, txt, y, taille, W, coul = '#fff') {
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const police = s => c.font = `800 ${s}px "Barlow Condensed",Impact,sans-serif`;
    police(taille); let lignes = [], l = '';
    for (const m of txt.split(/\s+/)) { const e = l ? l + ' ' + m : m; if (l && c.measureText(e).width > W * .86) { lignes.push(l); l = m; } else l = e; }
    lignes.push(l);
    const large = Math.max(...lignes.map(x => c.measureText(x).width));
    if (large > W * .9) { taille *= W * .9 / large; police(taille); }
    lignes.forEach((x, i) => { const yy = y + (i - (lignes.length - 1) / 2) * taille * 1.08;
      c.lineWidth = taille * .24; c.strokeStyle = '#120c0a'; c.strokeText(x, W / 2, yy); c.fillStyle = coul; c.fillText(x, W / 2, yy); });
  }
  function regle(c, W, H, p) { // règle graduée du hook visuel
    const y = H * .36, x0 = W * .1, l = W * .8 * Math.min(1, p * 2.5); c.fillStyle = '#ffd21f'; c.fillRect(x0, y, l, H * .022); c.fillStyle = '#120c0a';
    for (let i = 0; i <= 40; i++) { const x = i / 40 * W * .8; if (x <= l) c.fillRect(x0 + x, y, W * .003, H * (i % 5 ? .008 : .015)); }
  }
  function dessiner(c, o, plans, t) {
    const W = c.canvas.width, H = c.canvas.height, k = plans.findIndex(p => t < p.b), i = k < 0 ? plans.length - 1 : k, p = plans[i], q = Math.min(1, (t - p.a) / (p.b - p.a));
    const med = o.medias[i], v = med.clip, zg = 1.03 + .03 * Math.sin(t / 6);
    if (v && v.readyState >= 2) couvrir(c, v, W, H);
    else {
      const dern = i === plans.length - 1;
      if (med.image) couvrir(c, med.image, W, H, dern ? 1.18 - .18 * q * (2 - q) : zg);
      const s = o.medias[i + 1];
      if (s?.image && q > 1 - VOIR) { c.globalAlpha = (q - 1 + VOIR) / VOIR; couvrir(c, s.image, W, H, i + 1 === plans.length - 1 ? 1.18 : zg); c.globalAlpha = 1; }
    }
    if (o.hook && t < 3) { if (o.regle) regle(c, W, H, t / 3); texte(c, o.hook, H * .26, H * .052, W, '#ffd21f'); }
    const fin = o.cta && t > o.duree - 4;
    if (fin) texte(c, o.cta, H * .28, H * .046, W, '#ffd21f');
    if (o.sousTitres && o.phrases[i]) {
      const g = decouper(o.phrases[i]), tot = g.reduce((a, x) => a + x.length + 2, 0); let acc = 0;
      for (const x of g) { acc += x.length + 2; if (q <= acc / tot) { texte(c, x, H * .7, H * .042, W); break; } }
    }
  }
  // ---- son synthétisé
  function bruit(ac) { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  function note(ac, dst, t, f, d, v, type = 'sine', f2) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(dst); o.start(t); o.stop(t + d); }
  function souffle(ac, dst, nb, t, d, v, f, att = .01) {
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .8;
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(g).connect(dst); s.start(t); s.stop(t + d); }
  function musique(ac, dst, nb, t0, duree) {
    const pas = 60 / 112 / 2, acc = [[110, 220, 262, 330], [87, 175, 220, 262], [131, 262, 330, 392], [98, 196, 247, 294]];
    for (let n = 0; n * pas < duree - .3; n++) { const t = t0 + n * pas, a = acc[Math.floor(n / 16) % 4];
      if (n % 4 === 0) note(ac, dst, t, 140, .25, .8, 'sine', 45); if (n % 4 === 2) souffle(ac, dst, nb, t, .14, .3, 1900);
      if (n % 2) souffle(ac, dst, nb, t, .05, .12, 8000); if (n % 8 === 0 || n % 8 === 3) note(ac, dst, t, a[0], .35, .35, 'triangle'); note(ac, dst, t, a[1 + n % 3] * 2, .22, .1, 'triangle'); } }
  function bruitages(ac, dst, nb, t0, plans) {
    const coup = t => { note(ac, dst, t, 900, .07, .3, 'square', 300); souffle(ac, dst, nb, t, .06, .4, 3000); };
    const pelle = t => souffle(ac, dst, nb, t, .35, .6, 1100, .12), camion = (t, d) => souffle(ac, dst, nb, t, d, .8, 130, d * .4);
    for (const p of plans) { const t = t0 + p.a, d = p.b - p.a, n = p.i + 1;
      if (n <= 3) for (let k = .4; k < d - .4; k += .9) pelle(t + k);
      if (n === 1 || n === 3 || n === 4) camion(t + d * .3, Math.min(2.2, d * .7));
      if (n >= 3 && n <= 8 || n === 11) for (let k = .3; k < d - .2; k += n % 2 ? .42 : .6) coup(t + k);
      if (n === 9 || n === 10) for (let k = .3; k < d - .5; k += .7) souffle(ac, dst, nb, t + k, .5, .35, 4200, .2);
      if (n === 12) note(ac, dst, t + d * .7, 2200, .03, .5, 'square'); } }
  const TYPES = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/mp4', 'video/webm'];
  const format = () => typeof MediaRecorder === 'undefined' ? null : TYPES.find(t => MediaRecorder.isTypeSupported(t)) || null;
  const audio = () => { actx ||= new (window.AudioContext || window.webkitAudioContext)(); return actx; };
  const decoder = async blob => audio().decodeAudioData(await blob.arrayBuffer());

  // o : {canvas, phrases, medias:[{image,clip}], duree, voix, musique, avecMusique, avecBruits, sousTitres, hook, regle, cta, enregistrer, avance}
  async function jouer(o) {
    stop?.('remplace'); const ac = audio(); await ac.resume(); await document.fonts?.load('800 40px "Barlow Condensed"').catch(() => {});
    const c = o.canvas.getContext('2d'), plans = plansDe(o), sortie = ac.createGain(), nb = bruit(ac);
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -8; lim.ratio.value = 12; sortie.connect(lim); lim.connect(ac.destination);
    let rec, morceaux = [], dest;
    if (o.enregistrer) { dest = ac.createMediaStreamDestination(); lim.connect(dest);
      rec = new MediaRecorder(new MediaStream([...o.canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]), { mimeType: format(), videoBitsPerSecond: o.canvas.width > 800 ? 10e6 : 6e6, audioBitsPerSecond: 160000 });
      rec.ondataavailable = e => e.data.size && morceaux.push(e.data); }
    o.medias.forEach(m => { if (m.clip) { m.clip.pause(); m.clip.currentTime = 0; } });
    dessiner(c, o, plans, 0); rec?.start(1000);
    const t0 = ac.currentTime + .12;
    if (o.voix) { const s = ac.createBufferSource(); s.buffer = o.voix; s.connect(sortie); s.start(t0); }
    if (o.avecMusique) { const g = ac.createGain(), bas = o.voix ? .2 : .5, r = t0 + plans[plans.length - 2].a; g.gain.setValueAtTime(bas, t0); g.gain.setValueAtTime(bas, r); g.gain.linearRampToValueAtTime(Math.min(.6, bas * 1.8), r + 1);
      g.gain.setValueAtTime(Math.min(.6, bas * 1.8), t0 + o.duree - 1); g.gain.linearRampToValueAtTime(.001, t0 + o.duree); g.connect(sortie);
      if (o.musique) { const s = ac.createBufferSource(); s.buffer = o.musique; s.loop = true; s.connect(g); s.start(t0); s.stop(t0 + o.duree); } else musique(ac, g, nb, t0, o.duree); }
    if (o.avecBruits) { const g = ac.createGain(); g.gain.value = o.voix ? .14 : .3; g.connect(sortie); bruitages(ac, g, nb, t0, plans); }
    return new Promise((ok, ko) => {
      let courant = -1, anim, fini = false; const wake = navigator.wakeLock?.request('screen').catch(() => null);
      const fin = raison => { if (fini) return; fini = true; cancelAnimationFrame(anim); document.removeEventListener('visibilitychange', cache); wake?.then(w => w?.release());
        o.medias.forEach(m => m.clip?.pause()); stop = null; sortie.gain.value = 0; setTimeout(() => { sortie.disconnect(); lim.disconnect(); }, 300);
        if (!rec) return ok(null);
        rec.onstop = () => raison ? ko(new Error(raison)) : ok(new Blob(morceaux, { type: rec.mimeType })); rec.stop(); };
      const cache = () => document.hidden && fin('cache'); document.addEventListener('visibilitychange', cache); stop = r => fin(r || 'arret');
      const tour = () => { const t = Math.max(0, ac.currentTime - t0);
        if (t >= o.duree) { dessiner(c, o, plans, o.duree - .001); return setTimeout(() => fin(), 60); }
        const i = Math.max(0, plans.findIndex(p => t < p.b));
        if (i !== courant) { o.medias[courant]?.clip?.pause(); courant = i; const v = o.medias[i].clip;
          if (v) { v.playbackRate = Math.min(8, Math.max(.25, v.duration / (plans[i].b - plans[i].a) || 1)); v.play().catch(() => {}); } }
        dessiner(c, o, plans, t); o.avance?.(t / o.duree); anim = requestAnimationFrame(tour); };
      tour(); });
  }
  return { jouer, arreter: () => stop?.('arret'), format, decoder, dessiner, plansDe, decouper };
})();
