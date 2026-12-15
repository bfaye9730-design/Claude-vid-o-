# 🚧 Douane du Live : jeu interactif pour TikTok LIVE (100 % iPhone)

Un jeu de douane que tes spectateurs pilotent pendant ton live :

- **Ils écrivent dans le chat** → leur voiture entre dans la file, avec leur photo de profil au volant.
- **Pour chaque conducteur, le chat vote** : `passe`, `demi-tour` ou `prison`.
- **Les cadeaux** font avancer dans la file, passer 1er, forcer la douane, danser le douanier ou libérer la prison.
- **La voix du douanier** annonce les joueurs, les votes et les cadeaux (elle ne lit jamais les messages du chat).
- **Les likes** remplissent une barre d'objectif (fête + confettis quand elle est pleine).
- **Les abonnements et partages** font avancer dans la file.

## Comment ça marche

```
Ton live TikTok ──► Serveur en ligne (gratuit) ──► Page du jeu dans Safari ──► Partage d'écran TikTok
   (cadeaux, chat)        (server.js)                    (public/)                 (tes spectateurs voient le jeu)
```

L'iPhone ne peut pas lire les cadeaux du live tout seul. Un petit serveur en ligne s'en charge et les envoie au jeu.

---

## Étape 1 : mettre le jeu en ligne (une seule fois, ~10 min, depuis l'iPhone)

Hébergement gratuit avec **Render** :

1. Dans Safari, va sur **render.com** et crée un compte avec **« Sign in with GitHub »**.
2. Touche **New +** → **Blueprint**, puis choisis ce dépôt GitHub (`Claude-vid-o-`).
   Render trouve tout seul le fichier `render.yaml`.
3. Il te demande `TIKTOK_USERNAME` : mets ton pseudo TikTok **sans @**, ou laisse vide pour le taper plus tard dans le jeu.
4. Touche **Apply** et attends que le service passe au vert (**Live**), 2 à 5 minutes.
5. Render te donne une adresse du type `https://douane-live-xxxx.onrender.com`. C'est ton jeu !

> ℹ️ L'offre gratuite de Render **met le serveur en veille** après 15 minutes sans visite.
> Ouvre la page du jeu **1 à 2 minutes avant ton live** pour le réveiller.

## Étape 2 : préparer l'iPhone

1. Ouvre l'adresse du jeu dans **Safari**.
2. Touche le bouton **Partager** → **Sur l'écran d'accueil**. Le jeu s'ouvre alors en plein écran, comme une appli.
3. Ouvre le jeu depuis l'écran d'accueil. Le **panneau du douanier** s'affiche :
   - Tape ton **pseudo TikTok** et touche **Connecter**.
   - Coche **Mode démo** pour tester le jeu avec de faux spectateurs (pense à le décocher avant le live !).
   - Les boutons de test simulent cadeaux, votes, likes…
4. Touche **Fermer et jouer**.
   Pour rouvrir le panneau : **touche 3 fois le coin en haut à gauche** de l'écran.
5. Dans **Réglages → Luminosité et affichage → Verrouillage automatique**, choisis **Jamais**.
6. Active **Ne pas déranger** pour que tes notifications n'apparaissent pas dans le live.

## Étape 3 : lancer le live

1. Ouvre **TikTok** → **+** → **LIVE**.
2. Choisis le mode **Jeu mobile / Partage d'écran** (*Mobile gaming*), puis lance le live.
3. Retourne sur le jeu (écran d'accueil). Tes spectateurs voient maintenant le jeu.
4. Le statut **« Connecté au live de @ton_pseudo »** dans le panneau confirme que les cadeaux arrivent.
   Si le jeu se connectait avant que le live ne commence, il réessaie tout seul toutes les 20 secondes.

> Il faut avoir le droit de faire des LIVE sur TikTok (en général 18 ans et un minimum d'abonnés, selon le pays).

---

## Personnaliser le jeu

Tout se règle dans **`public/config.js`** (modifiable directement sur github.com depuis l'iPhone).

> ⚠️ Après chaque modification, va sur Render → ton service **Douane-live** → **Manual Deploy** → **Deploy latest commit** pour mettre le jeu à jour (le service est relié par lien public, donc il ne se met pas à jour tout seul).


| Réglage | À quoi ça sert |
|---|---|
| `title`, `city` | Le titre en haut et la ville dans « BIENVENUE À … ! » |
| `voteSeconds` | Durée du vote |
| `likeGoal`, `likeGoalStep` | Objectif de likes |
| `commands` | Les mots acceptés pour voter |
| `joinOnAnyComment`, `joinWords` | Qui entre dans la file |
| `giftsByName` | Action d'un cadeau précis (nom anglais du cadeau, en minuscules) |
| `giftsByValue` | Action selon le prix du cadeau en pièces |
| `motifs`, `coffre` | Les textes drôles tirés au hasard |
| `snow`, `sound` | Neige et sons |

Actions disponibles pour les cadeaux : `avance1`, `avance5`, `premier`, `force`, `danse`, `evasion`.

## Tester sur un ordinateur (facultatif)

```bash
cd douane-live
npm install
npm start
# puis ouvrir http://localhost:3000/?demo=1
```

Adresses utiles : `?demo=1` (mode démo), `?user=ton_pseudo` (pseudo prérempli), `?admin` (ouvre le panneau).

## Bon à savoir

- La lecture du live utilise la librairie open source [TikTok-Live-Connector](https://github.com/zerodytrash/TikTok-Live-Connector). Ce n'est pas un outil officiel de TikTok : si TikTok change quelque chose, il faudra peut-être mettre la librairie à jour (`npm update`).
- TikTok encadre les lives qui réclament trop de cadeaux. Le jeu marche aussi sans cadeaux (chat + likes) : garde-le comme ça.
