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

## La salle vide (toute la physique)

C'est ce qui s'ouvre au lancement (`scenes/labo.tscn`). Une salle sans décor
ni objectif, avec un exemplaire de chaque élément physique du jeu
(`scripts/labo_plan.gd`). Le solveur n'est plus la version allégée du
premier essai : c'est **`src/sim/solver.ts` porté en entier en C++**
(`extension/src/solveur_jeu.cpp`), fonction par fonction, mêmes réglages.

| Geste | Souris / clavier | Manette (Steam Deck) |
| --- | --- | --- |
| Éjecter (en eau) | maintenir le clic gauche vers où le jet part | stick : vers où l'on veut aller |
| Dash (en vapeur) / tir d'éclat (en glace) | viser au clic, lâcher pour lancer | viser au stick, le relâcher pour lancer |
| Geler / dégeler | F | LB |
| Vapeur / condenser | G | RB |
| Se rassembler | clic droit (vers le point) ou Espace | A |
| Vortex | V (au curseur) | Y |
| Vue d'ensemble | Tab | Select |
| Recommencer | R | Start |
| Le hub, la salle « Le sas » | H, S (et L pour revenir ici) | — |

**Couvert** : le liquide (pression, cohésion, viscosité), l'éjection et son
recul, le rassemblement, la glace (gel volontaire et par la plaque froide,
blocs rigides qui tournent et rebondissent, soudure à la plaque, givre qui
engourdit, éclats tirés), la vapeur (péage de 20 %, dashs comptés, souffle
qui perle, expansion, turbulence, pertes au repos, aux mailles et dans la
chaudière, rosée qui se recondense au froid), l'hydrophile, l'hydrophobe,
l'amorti des parois neutres, la grille, la membrane, le rideau, la
chaudière (le corps bascule en vapeur quand 95 % de lui baigne dans
son aura, comme main.ts), le surchauffeur, l'éponge (elle boit, se gorge et devient mur),
les puits de gravité, les chasses, le vortex, l'aspiration du sas,
l'identité du corps et la dispersion.

**Pas couvert** : les rails, conduits et le plasma ; les lasers, miroirs,
cibles et portes asservies ; les coupelles ; l'aspiration du vide ; les
formes autres que rectangle (tourné ou non) et disque (coques, arcs,
capsules, coins) ; le
refroidissement progressif du vaisseau (`chill` reste à 0) ; les cartes et
instruments embarqués. Le tir d'éclat est activé (`glaceTir` 0,1, la valeur
du mini-jeu des cibles) alors que le jeu ne l'active que dans ce mini-jeu.

Banc sans écran (`outils/banc-labo.gd`) : 15 comportements joués et mesurés,
~1 ms par pas de physique pour 900 particules.

## Jouer (hub et salle « Le sas »)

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

Captures et vidéo sans écran : `outils/capture.sh <dossier> <images> [salle|hub]`
(sans troisième argument : la visite scriptée de la salle vide)
(mode « Movie Maker » de Godot, geste scripté rejoué à l'identique).
