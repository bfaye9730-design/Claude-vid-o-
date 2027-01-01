# Pulpe Studio

Une application qui crée des mini-séries 3D de fruits pour TikTok.

- **Claude** écrit l'histoire, analyse ta vidéo de référence et prépare la suite (épisode 2, 3…).
- **ChatGPT (OpenAI)** crée les images et écoute les paroles de la vidéo de référence.
- **Grok (xAI)** crée les vidéos à partir de ces images.

Sans clé, l'application marche en **mode démo** : gratuit, avec de fausses images et vidéos.

## Mettre en ligne sur Render

1. Sur **render.com** : **New +**, puis **Web Service**, puis ce dépôt.
2. Remplis : **Root Directory** `pulpe-studio`, **Build Command** `npm install`, **Start Command** `npm start`, **Instance Type** `Free`.
3. Touche **Deploy**. Render te donne l'adresse de ton application.

## Passer en vrai

Dans Render, ouvre ton service, puis **Environment**, et ajoute :

| Nom | Valeur |
|---|---|
| `APP_PASSWORD` | Le mot de passe de ton choix (obligatoire avec des clés) |
| `ANTHROPIC_API_KEY` | Ta clé Claude, créée sur platform.claude.com |
| `OPENAI_API_KEY` | Ta clé OpenAI, créée sur platform.openai.com |
| `XAI_API_KEY` | Ta clé Grok, créée sur console.x.ai |

Ne partage jamais ces clés. Mets un petit crédit prépayé sur chaque compte et laisse la recharge automatique désactivée : c'est la meilleure limite de dépense.

## Réglages facultatifs

`MAX_IMAGES_JOUR` (120), `MAX_VIDEOS_JOUR` (20), `MAX_TEXTES_JOUR` (40) : limites par jour, remises à zéro si le serveur redémarre. `CLAUDE_MODEL`, `IMAGE_MODEL`, `IMAGE_QUALITY` (`low`, `medium`, `high`), `VIDEO_MODEL` : modèles utilisés.

Le modèle Claude par défaut (Claude Opus 5.6) demande qu'Anthropic conserve les données 30 jours.

## Bon à savoir

- Les projets, images et vidéos sont gardés **dans ton navigateur**, pas sur le serveur. Enregistre tes vidéos dans tes photos.
- L'offre gratuite de Render met le serveur en veille : la première ouverture prend environ une minute.
- Les prix affichés dans l'application sont des estimations.
