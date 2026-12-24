# L'ouverture sans spoiler — « Remise en cuve »

Une seconde proposition d'ouverture, reprise de zéro : 110 secondes, vrai film
3D (Blender, Cycles au processeur), indépendante de la première
(`tools/cine/film3d`). **Rien n'est branché dans le jeu** tant que le choix
entre les deux n'est pas fait.

## Le parti pris

On ne raconte rien. Une seule soirée à bord, sans narrateur : la « fuite »
est vécue, pas expliquée. Sont tenus cachés exprès : la supernova, le front,
le compte à rebours, le bouclier, le miroir, à quoi sert le télescope, le vrai
numéro du sujet. L'accident, lui, se voit : c'est l'amarrage raté du télescope à
la coupole (demande du 24/12 sur la première version). Le seul texte est celui que la station
écrit pour elle-même (`terminal.py`), puis le titre.

| Plan | Durée | Ce qu'on voit |
| --- | --- | --- |
| p01 | 10 s | un croissant : une planète à l'aube… non, de l'eau |
| p02 | 8 s | le laboratoire, la cuve, quelqu'un devant |
| e01 | 8 s | dehors, de la cuve du hub à la coupole : la station de la carte ; au bout, le télescope arrive |
| p03 | 5 s | il lève la main et la pose sur la vitre |
| p04 | 3 s | sa visière : pas de visage, le volume dedans |
| e02 | 6 s | les derniers mètres de l'amarrage ; le télescope se met de travers |
| p05 | 4,5 s | le volume vient à la main |
| e03 | 5 s | l'anneau heurte le port, la queue enfonce la coupole |
| e04 | 5,6 s | le choc remonte la station, les modules meurent un à un jusqu'à la cuve |
| e05 | 2,4 s | au laboratoire, la main est arrachée de la vitre |
| p07 | 4 s | le noir, un gyrophare |
| p08 | 3,2 s | la fissure court |
| p09 | 4,2 s | la vitre cède, au ralenti |
| p10 | 8 s | mille gouttes se rejoignent |
| p11 | 3,5 s | il se tourne vers la porte |
| p12 | 3,4 s | le couloir, de face |
| p13 | 4 s | le couloir, de dos ; la Terre dans l'iris qui se ferme |
| p14 | 5,6 s | l'écrasement sur l'iris, puis la pompe |
| txt | 6,6 s | le terminal : « AMARRAGE INTERROMPU », puis « REMISE EN CUVE » |
| p15 | 9,6 s | le croissant, et le titre qui naît goutte à goutte |

## La station, d'après la carte

`station.py` reconstruit en volume la carte du jeu (`src/carteNeo`), aux mêmes
places : le croissant et sa cuve, trois colonnes de trois modules, les nœuds,
l'antichambre, la coupole. Les baies montrent les intérieurs du jeu
(`public/assets/coque2d-module-*`). Chaque morceau porte un numéro de section
compté depuis la coupole : c'est l'ordre dans lequel `accident.py` les secoue
et les éteint.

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
   `station.py` (une minute), puis `fond.py` (le couloir vu par la porte du laboratoire).
5. **Liquide** — la simulation, puis les peaux :
   `sim_breche.py .0165 62 breche_l 22 .18 10 42`,
   `sim_porte.py .0165 135 porte 22 .18 6.2 13`,
   `sim_course.py .0175 170 course 25 36 7.5`,
   puis `maille.py sim/<nom> <pas> .55`. Pour `sim_reunion.py`
   (peaux : `maille_reunion.py`), les réglages exacts n'ont pas été notés :
   les retrouver à l'œil.
6. **Images** : `./rendre.sh 0/2 p01 p02 …` et `./rendre.sh 1/2 …` côte à
   côte. Une image déjà faite est sautée : effacer celles qu'on veut refaire.
   Compter 10 à 25 s par image sur quatre cœurs.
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
- **Le squelette du paquet MakeHuman est livré décalé** d'une dizaine de
  centimètres par rapport à la peau. Le poignet pliait donc au milieu de la
  paume, et la main paraissait cassée. `homme.py` le recale d'après les
  jointures des poids ; `geste.py` pose ensuite la paume sur le cylindre de
  verre, distance mesurée au millimètre.
