# Chantier vidéo

Application web qui guide la création d'une vidéo de construction en timelapse, en 8 étapes :
idée, script, langue, plan, images, clips, montage, livraison.

- `app.js` : étapes, demandes à Claude, prompts des images et des clips, sauvegarde locale.
- `video.js` : montage et export dans le navigateur (canvas + MediaRecorder), musique et bruitages synthétisés.

Aucun fichier importé ne quitte l'appareil. Les textes sont écrits par Claude quand la page est ouverte
sur claude.ai ; ailleurs, on copie la demande et on colle la réponse. Pour l'essayer en local :
`python3 -m http.server` dans ce dossier.
