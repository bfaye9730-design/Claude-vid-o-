# BIRTHDAY CHALLENGE 3 — Short jeu d'élimination façon Roblox (EN)

- Vidéo : `renders/bday-3.mp4` — miniatures `renders/couverture-*.png` — textes `publication.txt` — script `script.txt`
- Moteur commun (`assets/ep.js`), réglages propres à la vidéo (personnage, couleurs, dates, manches, cadeau) dans `assets/cfg.js` et `tools/cfg.json`.
- Reconstruire : `python3 tools/vo2.py 1.1 && python3 tools/build.py "BIRTHDAY CHALLENGE" && python3 tools/party.py`
  puis `npx --yes hyperframes@0.8.181 render . -o renders/bday-3.mp4 --fps 30 -w 4`.
