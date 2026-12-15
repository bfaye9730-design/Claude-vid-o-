// ============================================================================
//  RÉGLAGES DU JEU — modifie ce fichier pour changer les textes et les règles.
//  Recharge la page du jeu (F5) après chaque modification.
// ============================================================================
window.GAME_CONFIG = {
  title: 'STATION COMÈTE',
  subtitle: 'Écris « GO » pour embarquer 🚀',
  hostName: 'Commandante Nova',

  // Mots qui font entrer un spectateur dans la file d'attente
  // (le commentaire doit contenir l'un de ces mots).
  joinKeywords: ['go', 'embarquer', 'monter', 'moi'],

  // Rythme des entretiens
  interviewSeconds: 6, // durée minimale d'une candidature à l'écran
  verdictSeconds: 2.5, // durée d'affichage du tampon ACCEPTÉ / REFUSÉ
  acceptRate: 0.7, // probabilité d'être accepté (0 à 1)
  maxQueue: 60,

  // Un spectateur qui a offert au moins ce nombre de diamants est accepté d'office.
  vipDiamonds: 30,

  // Jauge de carburant remplie par les likes → passage en HYPERESPACE
  likeGoal: 300,
  likeGoalGrowth: 1.5, // l'objectif suivant est 1,5 fois plus grand

  // Effet déclenché selon la valeur du cadeau (diamants × quantité).
  // Le palier le plus élevé atteint est utilisé.
  giftTiers: [
    { min: 1, effect: 'stars', label: 'Pluie d’étoiles' },
    { min: 5, effect: 'meteors', label: 'Pluie de météores' },
    { min: 30, effect: 'rocket', label: 'Décollage de fusée' },
    { min: 100, effect: 'supernova', label: 'SUPERNOVA' },
  ],
  // Au-dessus de ce montant, la commandante remercie à voix haute.
  speakGiftsFrom: 5,

  voice: { enabled: true, lang: 'fr-FR', rate: 1.08, pitch: 1.05, volume: 1 },
  sounds: true,

  // Candidatures générées au hasard : « Je suis <prénom>, <métier>. <motivation> »
  jobs: [
    'cuisinier de pizzas en apesanteur',
    'chasseur de météorites',
    'dresseur de robots',
    'DJ intergalactique',
    'jardinier de plantes martiennes',
    'pilote de vaisseau (sans permis)',
    'réparateur de fusées',
    'astronome amateur',
    'coiffeur pour extraterrestres',
    'champion de danse en apesanteur',
    'traducteur de langue alien',
    'goûteur officiel de nourriture lyophilisée',
  ],
  motivations: [
    'Je veux voir la Terre d’en haut !',
    'Ma mère m’a dit de viser la Lune.',
    'Je sais retenir ma respiration très longtemps.',
    'J’ai déjà regardé trois documentaires sur l’espace.',
    'Je promets de ne pas appuyer sur le gros bouton rouge.',
    'Je ronfle, mais dans l’espace personne ne vous entend.',
    'J’apporte des chips pour tout l’équipage.',
    'Je veux être le premier à faire un selfie avec un alien.',
  ],
  acceptLines: [
    'Bienvenue à bord, {name} !',
    'Accepté ! Enfile ta combinaison, {name}.',
    'Parfait, {name}, tu rejoins l’équipage !',
    '{name}, ton badge d’astronaute t’attend.',
  ],
  refuseLines: [
    'Désolée {name}, la fusée est trop lourde.',
    'Refusé ! Retente ta chance, {name}.',
    'Hmm… pas cette fois, {name}. Au sas !',
    '{name}, tu as oublié ton casque. Refusé !',
  ],
};
