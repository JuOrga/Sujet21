# Sujet 21 en 3D, sous Godot

Le même jeu que le site, vu du haut et tout en relief. La physique n'est pas
une copie : elle est **traduite** du code du site, et vérifiée nombre par nombre.

| Dossier | Ce qu'il contient |
| --- | --- |
| `jeu/` | le projet Godot 4.7 : scènes, scripts, shaders, textures, sons, niveaux |
| `extension/` | la bibliothèque C++ : physique traduite (`src/genere.hpp`, ne pas éditer), lecteur de niveaux, contours et maillages |
| `pont/` | le traducteur TypeScript vers C++, les règles d'une partie (`partie.ts`) et le banc de parité |
| `outils/` | les textures, fabriquées par script (`matieres.py`) |

## Ce qui commande

- **La physique, les cartes, les gestes** se changent dans `src/` (le jeu web),
  jamais dans `extension/src/genere.hpp`. Ensuite : `pont/parite.sh`, qui
  retraduit, rejoue les mêmes parties des deux côtés et s'arrête au premier écart.
- **Ce que la 3D règle autrement que le site** tient dans `reglages3D()`
  (`pont/partie.ts`) : le recul du jet ne frappe que l'eau voisine, l'eau part
  par billes de six gouttes, et une tension ramasse le corps en boule. Le site
  garde ses valeurs ; le banc de parité joue les deux jeux de réglages.
- **Le volume** : la bibliothèque calcule l'épaisseur (`epaisseur()` dans
  `extension/src/bind.cpp`), `shaders/liquide.gdshader` la sculpte. `ROND` y
  règle l'écart à la boule parfaite.
- **Les niveaux** sont les JSON de l'éditeur actuel, lus tels quels. Ceux de
  `jeu/niveaux/parcours/` font la descente, dans l'ordre de leur nom.

## Construire

```bash
# une fois : godot-cpp, branche godot-4.5-stable, à côté (ou GODOT_CPP=…)
scons -C ~/godot-cpp platform=linux target=template_release
scons -C ~/godot-cpp platform=windows target=template_release use_mingw=yes

extension/compile.sh linux      # → jeu/natif/libsujet21.so
extension/compile.sh windows    # → jeu/natif/sujet21.dll (mingw)
pont/web.sh godot/pont/donnees.ts /tmp/donnees.cjs && node /tmp/donnees.cjs jeu/donnees.json   # cartes et gestes
godot --headless --path jeu --import
godot --headless --path jeu --export-release Windows ../export/windows/Sujet21-3D.exe
```

**L'installeur Steam Deck** : `installeur/construit.sh DOSSIER SORTIE.zip`, où DOSSIER tient
l'export Linux, `LISEZ-MOI.txt` et `niveaux/`. Sur le Deck : extraire, double-clic sur
« Installer Sujet 21 ». Il copie le jeu dans `~/Games/Sujet21-3D`, pose l'icône, l'ajoute à
Steam par l'outil de SteamOS et range les images de la bibliothèque. Relancé, il met à jour
sans toucher aux niveaux déjà là.

Rien de tout cela ne part de GitHub : aucun workflow, donc aucune minute d'Actions.

## La démo : apprendre les surfaces

Quatorze salles de la bibliothèque, dans un ordre choisi, en trois chapitres (l'eau, la
glace, la vapeur). Chaque salle présente UNE surface, puis demande de s'en servir. Tout est
dans `jeu/scripts/demo.gd` (la conduite) et `jeu/scripts/lecons.gd` (les textes, l'ordre, les
cartes) ; les salles sont des copies retouchées, dans `jeu/niveaux/demo/`.

- **Dans le jeu complet** : bouton « LA DÉMO » de l'accueil. Les cartes et les gestes de la
  partie sont mis de côté pendant la démo, puis rendus.
- **Toute seule** : exports « Démo Windows » et « Démo Linux » (option `demo`, accueil réduit).
  Installeur : `DEMO=1 installeur/construit.sh DOSSIER SORTIE.zip`.
- **Après tout changement de la physique** : `GODOT=… outils/demo.sh` rejoue les quatorze
  salles sans mains ; toutes doivent finir « gagne ».
- `demo=6` après `--` ouvre directement la septième salle.

## Essayer sans mains

`jeu/scripts/essai.gd` lance le vrai jeu avec de vrais événements de souris, de
clavier ou de manette, prend des images, et joue les six salles jusqu’au sas :

```bash
godot --headless --path jeu --fixed-fps 60 res://jeu.tscn -- \
  salle=res://niveaux/parcours/1-le-cerveau.json trajet=$PWD/outils/trajets/1-le-cerveau.json
```

## Ce qui n'y est pas encore

Le hub, la carte de la station, les marchands, l'arbre de compétences (ses
gestes sont là, son écran non), les mini-jeux, l'éditeur.
