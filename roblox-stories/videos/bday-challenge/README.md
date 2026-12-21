# BIRTHDAY CHALLENGE — Short jeu d'élimination façon Roblox (EN)

- Vidéo finale : `renders/bday-challenge.mp4` (1080x1920, 30 i/s, ~46 s, voix Fish Audio + musique de fête + bruitages)
- Miniatures : `renders/couverture-3x4.png`, `renders/couverture-9x16.png`
- Textes YouTube / TikTok : `publication.txt` — script : `script.txt`

Refaite d'après la vidéo modèle « Birthday Challenge » avec un nouveau présentateur (Leo, casquette rouge,
sweat turquoise), une nouvelle salle de fête, de nouvelles dates et manches (abonnement, batterie, partage WhatsApp)
et deux appels au partage à la fin (« Send this to your best friend… they owe you a pizza », flèche « TAP SHARE »).

Moteur : Three.js r181 + HyperFrames 0.8.181. Scène + tableau HTML dans `assets/ep.js`.
Reconstruire : `python3 tools/vo2.py 1.08 && python3 tools/build.py "BIRTHDAY CHALLENGE" && python3 tools/party.py`
puis `npx --yes hyperframes@0.8.181 render . -o renders/bday-challenge.mp4 --fps 30 -w 4`.
