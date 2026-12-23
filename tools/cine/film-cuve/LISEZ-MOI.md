# L'ouverture sans spoiler — « Remise en cuve »

Une seconde proposition d'ouverture, reprise de zéro : 92 secondes, vrai film
3D (Blender, Cycles au processeur), indépendante de la première
(`tools/cine/film3d`). **Rien n'est branché dans le jeu** tant que le choix
entre les deux n'est pas fait.

## Le parti pris

On ne raconte rien. Une seule soirée à bord, sans narrateur : la « fuite »
est vécue, pas expliquée. Sont tenus cachés exprès : la supernova, le front,
le compte à rebours, le bouclier, le rôle du télescope et du miroir, la cause
de l'accident, le vrai numéro du sujet. Le seul texte est celui que la station
écrit pour elle-même (`terminal.py`), puis le titre.

| Plan | Durée | Ce qu'on voit |
| --- | --- | --- |
| p01 | 10 s | un croissant : une planète à l'aube… non, de l'eau |
| p02 | 8 s | le laboratoire, la cuve, quelqu'un devant |
| p03 | 5 s | il lève la main |
| p04 | 3 s | sa visière : pas de visage, le volume dedans |
| p05 | 5,5 s | le volume vient à la main ; la lumière cligne |
| p06 | 8 s | dehors, la station s'éteint section par section |
| p07 | 4 s | le noir, un gyrophare |
| p08 | 3,2 s | la fissure court |
| p09 | 4,2 s | la vitre cède, au ralenti |
| p10 | 8 s | mille gouttes se rejoignent |
| p11 | 3,5 s | il se tourne vers la porte |
| p12 | 3,4 s | le couloir, de face |
| p13 | 4 s | le couloir, de dos ; la Terre dans l'iris qui se ferme |
| p14 | 5,6 s | l'écrasement sur l'iris, puis la pompe |
| txt | 6,6 s | le terminal : « REMISE EN CUVE » |
| p15 | 9,6 s | le croissant, et le titre qui naît goutte à goutte |

## Refaire le film

Tout se fabrique dans un dossier de travail hors dépôt (`FILM`, par défaut
`/tmp/film`, une vingtaine de gigaoctets) : `tex/`, `sim/`, `npm/`, `img/`.

1. **Python 3.13** avec `bpy` 5.3.1, `numba`, `pysplashsurf`, `opencv`,
   `OpenEXR`, `scikit-image`, `scipy`, `pillow` ; et `ffmpeg`.
2. **À déposer à la main**, parce que ce n'est pas à nous :
   - `tex/michroma.ttf` et `tex/plex.ttf` (IBM Plex Mono) ;
   - `npm/three-globe` 2.45.7 (`npm pack`, photos de la Terre) ;
   - `npm/makehuman-data` 0.0.2 (le corps du technicien). Licence annoncée
     AGPL : il sert à calculer l'image, **ne pas le ranger dans le dépôt**.
3. **Matières** : `textures.py`, `ecrans.py`, `terre.py`.
4. **Décors** (la lumière est cuite dans les sommets, environ 1 h 30) :
   `labo.py 16 $FILM/labo_f.blend`,
   `python -c "import couloir; couloir.fabrique(14, FILM + '/couloir_f.blend')"`,
   `dehors.py`, puis `fond.py` (le couloir vu par la porte du laboratoire).
5. **Liquide** — la simulation, puis les peaux :
   `sim_breche.py .0165 62 breche_l 22 .18 10 42`,
   `sim_porte.py .0165 135 porte 22 .18 6.2 13`,
   `sim_course.py .0175 170 course 25 36 7.5`,
   puis `maille.py sim/<nom> <pas> .55`. Pour `sim_reunion.py`
   (peaux : `maille_reunion.py`), les réglages exacts n'ont pas été notés :
   les retrouver à l'œil.
6. **Images** : `./rendre.sh 0/2 p01 p02 …` et `./rendre.sh 1/2 …` côte à
   côte. Une image déjà faite est sautée : effacer celles qu'on veut refaire.
   Compter 10 à 20 s par image sur quatre cœurs.
7. **Son** : `son.py`. Les musiques sont celles du jeu (`masters/sound`), les
   bruits sont fabriqués par le script et calés sur `duree.py`.
8. **Montage** : `montage.py final sortie.mp4 20`.

Pour juger sans attendre : `plans.py brouillon p05`, puis
`planche.py brouillon p05 planche.jpg`.

## Ce qu'on a appris

- **Le coût, c'est le nombre d'échantillons.** Moins de lampes ou
  l'échantillonnage adaptatif n'ont rien fait gagner ; passer de 8 à 6
  échantillons, si.
- **Les plans calmes sont calculés à 12 images/s** (le titre à 24) et complétés par flot
  optique au montage ; les plans rapides à 24, sinon les gouttes se déchirent.
- **Livrer en 1080p à qualité constante** (crf 20 à 23). À 300 kbit/s, un
  film 3D devient illisible sur téléphone (vécu avec la première version).
