# 🚀 Station Comète — jeu interactif pour TikTok LIVE

![Aperçu du jeu](docs/apercu.png)

Un jeu que tu diffuses pendant ton LIVE TikTok. Tes spectateurs y participent
avec leurs commentaires, leurs likes et leurs cadeaux.

| Action du spectateur | Ce qui se passe dans le jeu |
|---|---|
| Écrit **« go »** (ou *embarquer*, *monter*, *moi*) | Il entre dans la file d'embarquement |
| — | La **Commandante Nova** lit sa candidature à voix haute, puis tamponne **ACCEPTÉ** (il rejoint l'équipage en orbite) ou **REFUSÉ** (éjecté par le sas) |
| Envoie un **cadeau** | Il passe devant dans la file. À partir de 30 💎 cumulés, il est accepté d'office (VIP) |
| 1 💎 et plus | Pluie d'étoiles filantes |
| 5 💎 et plus | Pluie de météores |
| 30 💎 et plus | Une fusée décolle avec son nom |
| 100 💎 et plus | SUPERNOVA (flash et confettis) |
| **Likes** | Remplissent la jauge de carburant. Une fois pleine : passage en **HYPERESPACE** |
| **S'abonne / partage** | Notification avec son nom à l'écran |

Le classement des plus gros soutiens et les compteurs (acceptés, refusés, en attente)
sont affichés en permanence.

---

## 📱 Version iPhone seulement (sans ordinateur)

Le jeu est mis **en ligne** sur un hébergeur gratuit (ici Render), puis ouvert
dans Safari sur l'iPhone et montré dans le LIVE grâce au **partage d'écran** de TikTok.

1. Crée un compte sur **https://render.com** (bouton *Get Started*).
2. Clique sur **New +** puis **Web Service**, et choisis **Public Git Repository**.
3. Colle l'adresse : `https://github.com/bfaye9730-design/Claude-vid-o-`
4. Remplis le formulaire :

   | Champ | Valeur |
   |---|---|
   | Name | `station-comete` (ou un autre nom) |
   | Branch | `claude/funny-cerf-lzpo85` |
   | Root Directory | `tiktok-live-game` |
   | Build Command | `npm install` |
   | Start Command | `npm start` |
   | Instance Type | **Free** |

5. Dans **Environment Variables**, ajoute :
   - `TIKTOK_USERNAME` = ton pseudo TikTok (sans le @) ;
   - `SIM_CODE` = un code secret de ton choix (pour le panneau de test).
6. Clique sur **Deploy**. Après quelques minutes, Render te donne une adresse du
   type `https://station-comete-xxxx.onrender.com`.
7. Sur l'iPhone, ouvre cette adresse dans **Safari**. Bouton Partager, puis
   **« Sur l'écran d'accueil »** : le jeu s'ouvre alors en plein écran comme une app.
8. Pour tester : ouvre `https://ton-adresse.onrender.com/control.html?code=TON_CODE`.
9. Pour jouer : ouvre le jeu, touche **Démarrer**, puis lance ton LIVE TikTok en
   mode **partage d'écran / jeu mobile** et reviens sur le jeu.

> ℹ️ Sur l'offre gratuite, le serveur s'endort quand personne n'utilise le jeu. Le
> premier chargement peut alors prendre environ une minute. Pendant que le jeu est
> ouvert, il reste éveillé.

## 1. Installation (une seule fois)

1. Installe **Node.js** (version 18 ou plus) : https://nodejs.org (bouton « LTS »).
2. Télécharge ce dossier `tiktok-live-game` sur ton ordinateur.
3. Ouvre un terminal dans ce dossier et tape :

```bash
npm install
```

## 2. Tester sans être en LIVE

```bash
npm run demo
```

Ouvre **http://localhost:3000** dans Chrome et clique sur **« Démarrer le jeu »**.
De faux spectateurs arrivent automatiquement.

Tu préfères tout contrôler toi-même ? Lance `npm start`, puis ouvre aussi
**http://localhost:3000/control.html**. Ce panneau de test envoie des
commentaires, des cadeaux et des likes en un clic.

## 3. Jouer pendant ton LIVE

1. Lance ton LIVE sur TikTok (TikTok LIVE Studio ou téléphone).
2. Dans le terminal, lance le jeu avec **ton pseudo TikTok** :

   ```bash
   npm start -- ton_pseudo
   ```

   Le message `✅ Connecté au LIVE de @ton_pseudo` doit apparaître. Si tu n'es pas
   encore en LIVE, le jeu réessaie tout seul.
3. Ouvre **http://localhost:3000** dans Chrome et clique sur **« Démarrer le jeu »**.
   Ce clic est nécessaire pour activer le son et la voix.
4. Montre le jeu dans ton LIVE :
   - **TikTok LIVE Studio** : ajoute une source **« Capture de fenêtre »** et choisis
     la fenêtre Chrome du jeu. Utilise un format **vertical (9:16)**. Le jeu s'adapte
     automatiquement à la taille de la fenêtre (1080 × 1920 idéalement).
   - **OBS** : ajoute une **source Navigateur** avec l'URL
     `http://localhost:3000/?autostart&clean`, largeur 1080, hauteur 1920.
     ⚠️ La voix de la commandante ne marche pas dans OBS (les sons, si). Pour avoir
     la voix, utilise plutôt une capture de fenêtre Chrome.

> 💡 Ouvre le jeu dans **un seul** onglet. Chaque onglet a sa propre partie.

### Options de l'adresse du jeu

| Adresse | Effet |
|---|---|
| `?autostart` | Démarre sans clic (utile pour OBS) |
| `?clean` | Cache la petite ligne d'état en bas à droite |
| `?mute` | Coupe le son et la voix |

On peut les combiner : `http://localhost:3000/?autostart&clean`

## 4. Personnaliser ton univers

Tout se règle dans **`public/config.js`** (recharge la page après une modification) :

- le titre, la phrase d'appel, le nom de la commandante ;
- les mots qui font entrer dans la file (`joinKeywords`) ;
- la vitesse des entretiens et la probabilité d'être accepté ;
- les paliers de cadeaux et leurs effets ;
- l'objectif de likes ;
- les métiers, motivations et phrases de la commandante. C'est là que tu donnes
  ta personnalité au jeu, par exemple pour passer d'une station spatiale à une
  pizzeria, un château ou une île aux dinosaures.

Pour aller plus loin (nouveaux effets, nouveau décor), tout le jeu est dans
`public/game.js` et l'apparence dans `public/style.css`.

## Comment ça marche

```
TikTok LIVE ──► server.js ──(WebSocket)──► page du jeu (Chrome) ──► capture dans ton LIVE
              (tiktok-live-connector)       (public/game.js)
```

`server.js` lit les événements de ton LIVE grâce à la bibliothèque
[tiktok-live-connector](https://www.npmjs.com/package/tiktok-live-connector), les
simplifie et les envoie à la page du jeu. Toute la logique (file, entretiens,
effets) se trouve dans la page.

## À savoir

- **tiktok-live-connector n'est pas un outil officiel de TikTok.** Elle peut cesser
  de fonctionner quand TikTok change quelque chose. Dans ce cas, mets-la à jour avec
  `npm update tiktok-live-connector`. Elle passe par le service Euler Stream. Si tu
  atteins sa limite gratuite, crée une clé sur https://www.eulerstream.com et lance
  le jeu avec `EULER_API_KEY=ta_cle npm start -- ton_pseudo`.
- Pour faire un LIVE, ton compte doit y avoir accès (âge et conditions fixés par TikTok).
- Respecte les règles de TikTok : n'oblige personne à envoyer des cadeaux et ne
  promets pas de gains. Ici, les cadeaux donnent seulement des animations et un
  passage prioritaire.
- Rien n'est enregistré : la partie repart de zéro à chaque rechargement de la page.
