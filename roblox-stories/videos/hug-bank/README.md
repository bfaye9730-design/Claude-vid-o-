# HUG BANK — Short « In this world… » façon Roblox (EN)

- Vidéo finale : `renders/hug-bank.mp4` (1080x1920, 30 i/s, ~60 s, voix Fish Audio + piano)
- Miniatures : `renders/couverture-3x4.png`, `renders/couverture-9x16.png`
- Textes TikTok / YouTube : `publication.txt` — script : `script.txt`

Moteur : kit du master prompt RobloxStories (Three.js r181 + HyperFrames 0.8.181), épisode dans `assets/ep.js`.
Différence avec le kit : la transcription mot à mot vient des horodatages Fish Audio (`tools/vo2.py`)
au lieu de faster-whisper (modèle non téléchargeable depuis cet environnement).

Reconstruire : `python tools/vo2.py 1.33 && python tools/build.py "HUG BANK" && python tools/piano.py 64 && bash tools/mix.sh`
puis `npx --yes hyperframes@0.8.181 render . -o renders/hug-bank.mp4 --fps 30 -w 4`.
