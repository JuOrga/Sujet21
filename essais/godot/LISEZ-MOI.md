# Essai : Sujet 21 sous Godot

Un essai limité, **à part du jeu** : rien ici n'est chargé par le jeu web, et
ce dossier ne touche ni à `dev` ni à la production. Il sert à juger deux
choses avant toute décision de portage :

1. **le rendu et le ressenti du liquide** sous Godot ;
2. **l'effort** qu'un portage complet demanderait.

Ce qu'il contient : le hub (la rotonde du module Méduse, avec sa cuve, sa baie
vitrée et le compte à rebours) et une salle (« Le sas », tableau 1 : parois
hydrophobes, hydrophile, éponge). On passe de l'un à l'autre par les sorties,
comme dans le jeu.

## Jouer

| Geste | Souris / clavier | Manette (Steam Deck) |
| --- | --- | --- |
| Éjecter (se propulser) | maintenir le clic gauche : le jet part **vers** le curseur | stick : on pousse **vers où l'on veut aller** |
| Se rassembler | clic droit ou Espace | A |
| Recommencer | R | Start |
| Aller au hub / à la salle | H / S | — |

## Ce qui est repris, ce qui est réécrit

- **Repris tel quel** : les niveaux (exportés par le code du jeu lui-même :
  `outils/export-niveaux.spec.ts.txt`), les images (`images/`, les WebP du
  jeu), les polices, les textes des étiquettes, les réglages du liquide
  (mêmes valeurs que `src/sim/params.ts`).
- **Réécrit** : le solveur du liquide (`extension/src/fluide_pbf.cpp`, le cœur
  de `src/sim/solver.ts`), le rendu du liquide (`shaders/goutte.gdshader` et
  `shaders/liquide.gdshader`, l'équivalent de la passe fluide de
  `src/render/renderer.ts`), les parois (`scripts/collision.gd`), la caméra,
  le hub et l'interface (`scripts/principal.gd`).
- **Pas dans l'essai** : glace, vapeur, plasma, lasers, puits, coupelles, la
  carte de la station, les marchands, les mémoires, les cinématiques, les
  éditeurs, la sauvegarde, le multijoueur, le son. Le regard du sujet non
  plus. L'éponge freine l'eau mais ne la boit pas.

## Ce que l'essai a mesuré (conteneur, 4 cœurs, sans carte graphique)

- **Le liquide en GDScript seul est trop lent** : 900 particules, 32 ms par
  pas de physique, alors que le jeu en demande 120 par seconde
  (`outils/banc-gdscript/`). Le même solveur en C++ (une « GDExtension ») :
  **0,77 ms par pas** dans la salle, 0,92 ms au hub (`outils/banc-natif.gd`).
  Le jeu web a rencontré le même mur et l'a passé par WebAssembly
  (`asm/noyaux.ts`).
- **La conservation de l'élan** est la même que dans le jeu : au repos le
  corps ne dérive pas (vitesse < 0,001 u/s après 2 s) ; 1 s de jet
  (32 particules, 3,5 % du volume) le lance à 50 u/s — le document
  fonctionnel annonce ~100 u/s pour 2 s de poussée.
- **Le précalcul des parois** : 8 ms pour la salle, 126 à 147 ms pour le hub.

## Construire

Godot **4.7** (l'éditeur ouvre ce dossier tel quel : `project.godot`). Les
bibliothèques du liquide sont déjà construites dans `bin/` pour Linux
(Steam Deck), Windows et le Web. Pour les refaire :

```bash
git clone --branch godot-4.5-stable https://github.com/godotengine/godot-cpp
cd extension
scons platform=linux   target=template_release GODOT_CPP=/chemin/godot-cpp
scons platform=windows target=template_release GODOT_CPP=/chemin/godot-cpp use_mingw=yes
# Web : Emscripten 4.0.20, la version qui a construit Godot 4.7
scons platform=web     target=template_release threads=no GODOT_CPP=/chemin/godot-cpp
```

Captures et vidéo sans écran : `outils/capture.sh <dossier> <images> [salle]`
(mode « Movie Maker » de Godot, geste scripté rejoué à l'identique).
