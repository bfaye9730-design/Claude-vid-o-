"""Le scénario : c'est ICI qu'on écrit la vidéo. scene.py et montage.py le lisent."""
FPS = 30
DUREE = 16.0  # secondes

# (début, fin, texte). Les mots entre *étoiles* passent en jaune.
SOUS_TITRES = [
    (0.0, 0.8, "Si tu plantes"), (0.8, 1.5, "ta *tente*"), (1.5, 2.3, "au bord du lac,"),
    (2.3, 3.0, "t'as une chambre"), (3.0, 3.8, "avec *vue.*"),
    (4.0, 4.5, "Mais dès"), (4.5, 5.1, "qu'il pleut,"), (5.1, 5.7, "tu dors"), (5.7, 6.4, "dans *l'eau.*"),
    (6.6, 7.2, "Alors tu poses"), (7.2, 7.8, "un *plancher*"), (7.8, 8.5, "sur pilotis."),
    (8.6, 9.2, "Mais le *vent*"), (9.2, 10.0, "emporte la tente."),
    (10.1, 10.6, "Tu montes"), (10.6, 11.2, "des *murs,*"), (11.2, 11.8, "un toit,"),
    (11.8, 12.5, "une *baie vitrée*"), (12.5, 13.3, "et un ponton."),
    (13.6, 14.3, "Et dire"), (14.3, 14.9, "que tu voulais"), (14.9, 16.0, "*juste camper.*"),
]

# Instants (s) où chaque élément TOUCHE le sol. Le bruitage est calé dessus.
T = dict(tente=0.55, perso=2.5, pluie=4.0, crue=5.0, pilotis=6.9, plancher=7.35,
         tente_haut=8.0, vent=9.0, murs=10.75, toit=11.5, vitre=12.1, ponton=12.6,
         chaise=13.3, final=13.7)
