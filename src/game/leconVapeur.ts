// LA LEÇON DE VAPEUR : le tableau du nœud 2, où la vaporisation se prend.
//
// Décision du concepteur (23/12) : « ok pour la vapeur au second nœud ». Elle
// ne s'achète plus : elle se gagne en jouant, comme la glace au nœud 1, dont
// ce tableau reprend la leçon mot pour mot (game/leconGlace.ts) : l'état
// est d'abord IMPOSÉ, là où il sert, puis l'orbe en fait un geste à soi.
//
// Lecture de gauche à droite, en quatre temps :
//   1. SANS DANGER, hors de la route : en haut une grille d'essai, où l'eau
//      bute ; en bas une conduite d'essai, où l'on devient nuage ;
//   2. SUR LA ROUTE : la grille barre toute la hauteur, AU CŒUR d'une conduite
//      rompue qui impose la vapeur. Le nuage la passe sans la voir ;
//   3. L'ORBE, passé la grille : sorti de la conduite, le corps retombe en
//      eau et c'est en eau qu'il la boit ;
//   4. LA GALERIE, libre, le temps de lire la phrase avant le sas.
//
// La conduite et sa grille ont les cotes de celles des « Régimes » (21-09),
// jouées depuis des mois : 180 u avant la grille suffisent, un nuage s'étire
// là où un bloc de glace demande de geler en entier.
//
// Comme la leçon de glace : en dur, jamais pioché, joué au nœud 2 tant que la
// vapeur manque. Qui la tient déjà (achetée à l'étal avant ce changement)
// retrouve au nœud son tableau ordinaire.

import { MAT_GRILLE, MAT_WALL, type LevelDef, type ObstacleBox } from './level'

/** L'orbe que le nœud 2 donne. */
export const ORBE_DU_NOEUD_2 = 'vaporisation'

/** Hors du code atelier : aucune pioche ne le lit. */
export const CODE_LECON_VAPEUR = 'N2-GAZ'

function box(minX: number, minY: number, maxX: number, maxY: number, material: number): ObstacleBox {
  return { minX, minY, maxX, maxY, material }
}

export const GRILLE_ROUTE = box(100, -750, 140, 750, MAT_GRILLE)
export const CONDUITE_ROUTE = { minX: -80, minY: -750, maxX: 320, maxY: 750, force: 'vapeur' as const }

export const TABLEAU_LECON_VAPEUR: LevelDef = {
  name: 'La leçon de vapeur',
  code: CODE_LECON_VAPEUR,
  journal:
    'Second nœud des coursives, [conduite rompue]. La vapeur chaude y disperse tout ce qui entre ; dispersé, l’échantillon traverse la grille et se reforme derrière. Relevé au sas : le lot [se disperse sans conduite], puis se rassemble. Aucune fuite constatée. Reclasser le lot : [vaporisation observée]. — Quart d’observation',
  bounds: { minX: -1200, minY: -750, maxX: 3000, maxY: 750 },
  spawn: { x: -950, y: 0, n: 900 },
  exit: { minX: 2840, minY: -120, maxX: 2980, maxY: 120 },
  par: 10,
  boxes: [
    // 1. la grille d'essai, en haut, hors de la route : l'eau y bute
    box(-640, 300, -600, 750, MAT_GRILLE),
    // un muret sous elle : l'essai se fait de face
    box(-640, 260, -480, 300, MAT_WALL),
    // 2. la grille de la route, au cœur de la conduite rompue
    GRILLE_ROUTE,
    // 3. l'entonnoir du sas
    box(2560, 260, 2620, 750, MAT_WALL),
    box(2560, -750, 2620, -260, MAT_WALL),
  ],
  sponges: [],
  zones: [
    // 1 bis. la conduite d'essai, en bas, hors de la route
    { minX: -740, minY: -700, maxX: -380, maxY: -300, force: 'vapeur', label: 'CONDUITE D’ESSAI' },
    CONDUITE_ROUTE,
  ],
  labels: [
    { x: -560, y: 200, text: 'GRILLE — L’EAU BUTE', tone: 'grille' },
    { x: -560, y: -240, text: 'CONDUITE ROMPUE — IMPOSE LA VAPEUR', tone: 'chaud' },
    { x: 640, y: -560, text: 'EN NUAGE, ON PASSE LA GRILLE', tone: 'chaud', rang: 'secteur' },
    { x: 2910, y: 180, text: 'SAS', tone: 'sas' },
  ],
  decals: [{ x: -1080, y: -540, w: 160, h: 160, kind: 'tuyaux', fade: 0.4 }],
  lumieres: [
    { x: -560, y: 0, forme: 'bandeau', longueur: 900, angle: 90, h: 150, portee: 760, intensite: 1.0, couleur: '#ffe2bd', taille: 1 },
    { x: 120, y: 0, forme: 'bandeau', longueur: 1000, angle: 90, h: 180, portee: 860, intensite: 1.1, couleur: '#e8a05a', taille: 1 },
    // la galerie : la paroi haute, où la phrase s'inscrit
    { x: 1500, y: 660, forme: 'bandeau', longueur: 1600, angle: 0, h: 170, portee: 820, intensite: 0.9, couleur: '#f0c795', taille: 1 },
    { x: 2910, y: 0, h: 300, portee: 500, intensite: 1.0, couleur: '#3fd69b', taille: 1 },
  ],
  ambiante: 0,
  orbeEveil: { x: 620, y: 0, transfo: ORBE_DU_NOEUD_2, phrase: { x: 1560, y: 560 } },
}
