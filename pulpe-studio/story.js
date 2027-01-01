// Écriture de l'histoire : consignes et format donnés au modèle de texte.
const str = { type: 'string' };
const list = (items) => ({ type: 'array', items });
const obj = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });

export const ideasSchema = obj({ ideas: list(obj({ title: str, pitch: str })) });

export const storySchema = obj({
  title: str, summary: str,
  characters: list(obj({ name: str, species: str, species_en: str, gender: { type: 'string', enum: ['man', 'woman'] }, role: str, sign: str, voice_en: str, look_en: str, description_en: str })),
  locations: list(obj({ id: str, name: str, description_en: str, short_en: str, panels_en: list(str) })),
  scenes: list(obj({
    title: str, summary: str, location_id: str,
    characters: list(obj({ name: str, position_en: str })),
    props_en: str,
    shots: list(obj({ characters: list(str), frame_en: str, action_en: str, speaker: str, emotion_en: str, line: str, transition_en: str })),
    end_frame_en: str,
  })),
  cliffhanger_question: str, secret_answer: str,
  thumbnail: obj({ title: str, characters: list(str), scene_en: str }),
  social: obj({ titles: list(str), caption: str, hashtags: list(str), pinned_comment: str }),
});

export const shotsFor = (duration) => (duration === 15 ? 5 : 4);

const SAFE = `Aucune marque, aucun logo, aucune personne réelle. Rien de sexuel. Uniquement des personnages adultes. Pas de moquerie sur la couleur de peau, le poids ou la pauvreté.`;

export function ideasPrompt({ universe, locale }) {
  return {
    system: `Tu es scénariste de mini-séries 3D pour TikTok avec des ${universe} humanisés. ${SAFE}`,
    user: `Propose 5 idées d'épisode très différentes, qui se passent dans ce pays et cette langue : ${locale}. Écris en français simple. Pour chacune : un titre court, puis un pitch de 3 phrases avec l'image choc, le secret, le retournement et le cliffhanger final.`,
  };
}

export function storyPrompt({ universe, locale, idea, scenes, duration, episode, previous }) {
  const shots = shotsFor(duration);
  const words = duration === 15 ? 30 : 20;
  const system = `Tu es scénariste, réalisateur, chef opérateur et monteur de mini-séries 3D pour TikTok avec des ${universe} humanisés. ${SAFE}

LANGUES : les champs qui finissent par "_en" sont en anglais. Les dialogues (line), le titre de la miniature et le bloc "social" sont dans la langue choisie. Tout le reste est en français simple.

PERSONNAGES : 3 à 5 adultes, une seule espèce et une seule couleur par personnage. Vrais prénoms humains courants dans le pays, courts, en MAJUSCULES, première lettre différente pour chacun, jamais un nom inspiré de l'espèce. Tailles, âges et coiffures différents, plus un détail drôle.
- voice_en : 10 mots (âge, timbre, débit, accent).
- look_en : une phrase courte de 20 à 35 mots qui suffit à le reconnaître (espèce, couleur de peau, cheveux, tenue).
- description_en : 80 à 100 mots (âge, taille, posture, peau, visage, cheveux devant et derrière, tenue devant et derrière, chaussures, accessoires).

LIEUX : ${scenes <= 3 ? '1 ou 2 lieux' : '2 à 4 lieux'} du pays choisi, avec des détails locaux. description_en : 80 à 110 mots (architecture, murs, sol, meubles, objets, heure, lumière). short_en : 30 à 40 mots. panels_en : exactement 4 angles de caméra différents du même lieu vide.

HISTOIRE : exactement ${scenes} scènes de ${duration} secondes, exactement ${shots} plans par scène. Première scène : choc immédiat, sans introduction. Cache un petit indice sur la fin dans la première moitié. Gros retournement au milieu. Révélation devant tous juste avant la fin.

DERNIÈRE SCÈNE : elle règle d'abord le problème de l'épisode. Avant-dernier plan : le héros croit que tout est fini, silence. Dernier plan : une révélation ouvre une question encore plus grande (objet, arrivée impossible, phrase coupée, traître, danger ou message), slow push-in to extreme close-up, un seul bruit fort, puis smash cut to black. N'explique rien, ne dis jamais "à suivre".

PLANS :
- characters : uniquement les prénoms visibles dans ce plan. 4 personnages maximum par scène, 5 pour la révélation.
- frame_en : la première image du plan, 35 à 60 mots : taille de plan, angle, position gauche ou droite de chaque personnage, geste en cours, expression extrême, objet important.
- action_en : ce qui bouge pendant le plan, avec un seul mouvement de caméra.
- speaker, emotion_en, line : celui qui parle doit être visible. Laisse les trois vides ("") pour un plan muet.
- transition_en : hard cut le plus souvent, 2 transitions spéciales maximum par scène.
- Chacun garde le même côté pendant toute la scène. Au moins un plan muet de réaction et un gros plan d'objet par scène. Si le lieu ne change pas, commence sur la fin de la scène précédente.
- ${words} mots de dialogue maximum par scène, 7 mots maximum par plan. Phrases courtes et naturelles.
- Jamais de musique, de chanson, de radio, d'instrument, de voix off ni de texte lisible à l'image.

MINIATURE : title de 2 à 5 mots en majuscules, qui intrigue sans révéler la fin. characters : 3 maximum.
SOCIAL : 3 titres avec le numéro de l'épisode, 1 légende, 5 hashtags, 1 commentaire à épingler qui pose la question de la fin sans y répondre.`;

  let user = `Pays et langue : ${locale}\nÉpisode numéro : ${episode}\n`;
  if (previous) {
    user += `C'est la suite directe. Reprends exactement à la seconde du cliffhanger, réponds à la question dans les premières scènes, puis crée un nouveau problème et un nouveau cliffhanger d'un type différent. Recopie à l'identique les personnages et les lieux déjà existants que tu réutilises (mêmes prénoms, mêmes id).\n\nÉPISODE PRÉCÉDENT :\n${JSON.stringify(previous)}\n`;
  }
  user += `\nIDÉE DE L'UTILISATEUR :\n${idea || 'Invente la suite.'}`;
  return { system, user };
}

// Vérifie que l'histoire est utilisable. Renvoie la liste des problèmes.
export function checkStory(story, { scenes, duration }) {
  const bad = [];
  const names = new Set(story.characters.map((c) => c.name));
  const places = new Set(story.locations.map((l) => l.id));
  if (names.size !== story.characters.length) bad.push('deux personnages ont le même prénom');
  if (story.characters.length > 6) bad.push('trop de personnages');
  if (story.scenes.length !== scenes) bad.push(`il faut ${scenes} scènes, pas ${story.scenes.length}`);
  story.scenes.forEach((s, i) => {
    const n = i + 1;
    const cast = new Set(s.characters.map((c) => c.name));
    if (!places.has(s.location_id)) bad.push(`scène ${n} : lieu inconnu`);
    if (s.shots.length !== shotsFor(duration)) bad.push(`scène ${n} : il faut ${shotsFor(duration)} plans`);
    for (const c of cast) if (!names.has(c)) bad.push(`scène ${n} : personnage inconnu ${c}`);
    s.shots.forEach((p, k) => {
      for (const c of p.characters) if (!names.has(c)) bad.push(`scène ${n}, plan ${k + 1} : personnage inconnu ${c}`);
      if (p.line && !p.characters.includes(p.speaker)) bad.push(`scène ${n}, plan ${k + 1} : celui qui parle n'est pas visible`);
    });
  });
  for (const c of story.thumbnail.characters) if (!names.has(c)) bad.push(`miniature : personnage inconnu ${c}`);
  return bad;
}
