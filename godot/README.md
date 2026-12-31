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
- **L'eau est simulée en trois dimensions** (`src/sim/volume.ts`) dès que
  `params.relief` n'est pas nul : 2 700 particules, une boule d'un mètre de
  rayon dans une salle haute de 2,16 m. Le site garde `relief: 0` et son plan.
  Les parois, elles, montent tout droit : un niveau de l'éditeur vaut des deux côtés.
- **Ce que la 3D règle autrement que le site** tient dans `reglages3D()`
  (`pont/partie.ts`) : débit du jet, tension, prise de l'hydrophile. Le banc de
  parité joue les deux jeux de réglages.
- **La surface** est un vrai maillage, tendu à chaque image sur les particules
  (`extension/src/surface.hpp`). `shaders/liquide.gdshader` ne dit que la
  matière : une bosse à l'écran est une bosse de la simulation.
- **La physique et le maillage tournent sur un autre fil** (`_calcule` dans
  `jeu.gd`) : appeler `_attend()` avant de toucher à `s` hors de `_process`.
- **Les hauteurs du décor** ont été dessinées pour un corps à 0,44 m ; `Salle.haut()`
  les porte à celles de la boule (milieu à 1,08 m). Une pièce qui a son propre
  repère le dit : `forge.leve = false`.
- **Les caméras** sont dans `regard.gd` : ajouter une ligne à `VUES` suffit.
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

## Essayer sans mains

`jeu/scripts/essai.gd` lance le vrai jeu avec de vrais événements de souris, de
clavier ou de manette, prend des images, et joue les six salles jusqu’au sas :

```bash
godot --headless --path jeu --fixed-fps 60 res://jeu.tscn -- \
  salle=res://niveaux/parcours/1-le-cerveau.json trajet=$PWD/outils/trajets/1-le-cerveau.json
```

Une descente entière, du hub à l'Observatoire, par les vrais ordres du jeu (seule la
fin de chaque salle est décrétée) ; `tours=3` va jusqu'aux crédits, `perd=1` meurt en route :

```bash
godot --headless --path jeu --fixed-fps 60 res://essai_descente.tscn -- essai=1 tours=3
```

Un écran seul, sans le jeu, avec une image à la clé : voir l'en-tête de
`jeu/scripts/ecrans/banc_ecrans.gd` (`res://ecrans.tscn -- ecran=hub sortie=/tmp/hub.png`).

## Les écrans

Chaque écran est un `Plateau` (`jeu/scripts/ecrans/plateau.gd`) : un décor, sa caméra,
des cibles que la croix parcourt, et le texte par-dessus. `expedition.gd` les enchaîne ;
`descente.gd` et `memoires.gd` tiennent les règles, sans une ligne d'écran.

- `jeu/ecrans.json` (arbre, carte, marchands) sort de `src/` : `pont/web.sh
  godot/pont/ecrans.ts /tmp/ecrans.cjs && node /tmp/ecrans.cjs jeu/ecrans.json`.
- Les modules (`jeu/modules/*.res`) sortent des coques Blender du site :
  `outils/module_scene.py`, `module_cuit.py`, `modules_faits.py`, puis `modules.gd`.
- L'arbre a trois décors, à changer en haut de l'écran : la cuve, la goutte, la verrerie.
- `ui.gd` garde l'affichage en salle ; ses anciens menus ne servent plus qu'à la démo.

## Ce qui n'y est pas encore

Les mini-jeux, l'éditeur, la bonbonne et ce qui s'y rapporte (dashs et clef de l'Économat).
