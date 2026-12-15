// ============================================================
//  RÉGLAGES DU JEU : tu peux tout modifier ici.
// ============================================================
window.GAME_CONFIG = {
  // Nom affiché en haut de l'écran
  title: 'DOUANE DU LIVE',
  // Nom de la ville dans "BIENVENUE À ... !"
  city: 'LIVEVILLE',

  // Durée du vote du chat, en secondes
  voteSeconds: 12,
  // S'il n'y a aucun vote, le douanier choisit tout seul au hasard.
  // Pause entre deux voitures, en secondes
  pauseSeconds: 1.5,

  // Objectif de likes (barre rouge). Quand il est atteint, le douanier danse
  // et l'objectif augmente de likeGoalStep.
  likeGoal: 2000,
  likeGoalStep: 2000,

  // Neige qui tombe (true/false)
  snow: true,

  // Sons (true/false). Sur iPhone, il faut toucher l'écran une fois pour les activer.
  sound: true,

  // Voix du douanier qui annonce les conducteurs, les votes et les cadeaux (true/false).
  // Elle ne lit jamais les messages du chat, seulement les pseudos.
  voice: true,
  // Vitesse de la voix (1 = normal, 1.2 = plus rapide)
  voiceRate: 1.1,

  // Mots acceptés dans le chat pour voter (en minuscules)
  commands: {
    passe: ['passe', 'passer', 'p', '1', 'go', 'ok'],
    demitour: ['demi-tour', 'demi tour', 'demitour', 'dt', '2', 'retour'],
    prison: ['prison', '3', 'jail', 'cellule'],
  },

  // Mots pour entrer dans la file d'attente.
  // Mettre joinOnAnyComment à true pour que n'importe quel message fasse entrer dans la file.
  joinWords: ['douane', 'moi', 'je passe', 'joindre', 'join'],
  joinOnAnyComment: true,
  // Les spectateurs qui arrivent sur le live entrent aussi dans la file
  joinOnEnter: true,

  // Ce que fait chaque cadeau. On cherche d'abord par nom (en minuscules)...
  // Actions possibles : avance1, avance5, premier, force, danse, evasion
  giftsByName: {
    'rose': 'avance1',
    'tiktok': 'avance1',
    'gg': 'avance5',
    'ice cream cone': 'avance5',
    'finger heart': 'avance5',
    'doughnut': 'premier',
    'donut': 'premier',
    'perfume': 'force',
    'hand hearts': 'danse',
  },
  // ...sinon par prix en pièces (le plus grand seuil atteint gagne).
  giftsByValue: [
    { min: 1, action: 'avance1' },
    { min: 5, action: 'avance5' },
    { min: 30, action: 'premier' },
    { min: 99, action: 'force' },
    { min: 199, action: 'danse' },
    { min: 500, action: 'evasion' },
  ],

  // Texte et icône de chaque action (affichés dans la colonne de droite)
  actions: {
    avance1: { label: 'AVANCE 1 PLACE', icon: '🌹' },
    avance5: { label: 'AVANCE 5 PLACES', icon: '🍦' },
    premier: { label: 'PASSE 1ER', icon: '🍩' },
    force: { label: 'FORCE LA DOUANE', icon: '💎' },
    danse: { label: 'LE DOUANIER DANSE', icon: '🕺' },
    evasion: { label: 'ÉVASION DE PRISON', icon: '🔓' },
  },

  // Raisons de passage tirées au hasard (si le conducteur n'a rien écrit)
  motifs: [
    'Je viens juste acheter du pain',
    'Je rends visite à ma grand-mère',
    "J'ai un entretien d'embauche dans 5 minutes",
    'Je livre une pizza très urgente',
    'Je cherche mon chat, il est parti par là',
    'Je pars en vacances à la mer',
    'Je ramène la voiture de mon cousin',
    'Je vais au match ce soir',
  ],

  // Objets trouvés dans le coffre pendant la fouille
  coffre: [
    '3 baguettes', '1 chèvre', '12 kg de fromage', 'un piano', 'des chaussettes sales',
    '200 bonbons', 'un sapin de Noël', 'rien du tout (suspect)', 'une valise de billets de Monopoly',
    'un canapé', '47 boîtes de sardines', 'un poisson rouge', 'la télécommande de la télé',
  ],
};
