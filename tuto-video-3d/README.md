# Vidéo 3D « chaque solution crée un problème »

Démo de 16 s fabriquée par script : une tente au bord d'un lac devient une maison.

    pip install bpy pillow numpy        # Python 3.13, plus ffmpeg
    python scene.py --test 1 5 12       # quelques images, pour vérifier le cadrage
    python scene.py                     # toutes les images dans rendu/
    python montage.py                   # sous-titres + bruitages -> demo.mp4

- `scenario.py` : textes et instants d'impact. À modifier en premier.
- `scene.py --blend` : enregistre `scene.blend` pour continuer dans Blender.
- `PCT=100 ECH=64 python scene.py` : pleine définition (défaut : 50 % et 16 échantillons ;
  la démo fournie a été rendue avec `PCT=50 ECH=6`).
- `voix.mp3` posé dans ce dossier est mélangé automatiquement au montage.
- `guide/index.html` : l'analyse et la méthode.

Police Rubik : licence OFL (`polices/OFL.txt`).
