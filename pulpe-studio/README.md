# Pulpe Studio

Une application qui crée des mini-séries 3D de fruits pour TikTok.

- **ChatGPT (OpenAI)** analyse ta vidéo de référence, écrit l'histoire, prépare la suite (épisode 2, 3…) et crée les images.
- **Grok (xAI)** crée les vidéos à partir de ces images.
- **Claude** est facultatif : s'il est connecté, il écrit l'histoire à la place de ChatGPT.

Sans clé, l'application marche en **mode démo** : gratuit, avec de fausses images et vidéos.

## Mettre en ligne sur Render

1. Sur **render.com** : **New +**, puis **Web Service**, puis ce dépôt.
2. Remplis : **Root Directory** `pulpe-studio`, **Build Command** `npm install`, **Start Command** `npm start`, **Instance Type** `Free`.
3. Touche **Deploy**. Render te donne l'adresse de ton application.

## Connecter ChatGPT et Grok

1. Ouvre l'application dans Safari, puis **Partager**, puis **Sur l'écran d'accueil**. Ouvre-la ensuite depuis cette icône : Safari peut effacer les données d'un site non utilisé pendant 7 jours, mais pas celles d'une application de l'écran d'accueil.
2. Touche **Connexions** en haut.
3. Pour chaque service, crée une clé sur son site, colle-la et touche **Connecter**.

Les clés sont gardées sur ton appareil seulement. Ne les partage jamais. Mets un petit crédit prépayé sur chaque compte et laisse la recharge automatique désactivée : c'est la meilleure limite de dépense.

Autre possibilité : mettre les clés dans Render (**Environment**) avec `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `XAI_API_KEY`. Dans ce cas, `APP_PASSWORD` est obligatoire.

## Réglages facultatifs

`MAX_IMAGES_JOUR` (120), `MAX_VIDEOS_JOUR` (20), `MAX_TEXTES_JOUR` (40) : limites par jour, remises à zéro si le serveur redémarre. `CLAUDE_MODEL`, `IMAGE_MODEL`, `IMAGE_QUALITY` (`low`, `medium`, `high`), `VIDEO_MODEL` : modèles utilisés.

Le modèle Claude par défaut (Claude Opus 5.6) demande qu'Anthropic conserve les données 30 jours.

## Bon à savoir

- Les projets, images et vidéos sont gardés **dans ton navigateur**, pas sur le serveur. Enregistre tes vidéos dans tes photos.
- L'offre gratuite de Render met le serveur en veille : la première ouverture prend environ une minute.
- Les prix affichés dans l'application sont des estimations.
