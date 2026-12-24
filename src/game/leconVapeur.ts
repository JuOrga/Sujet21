// LA LEÇON DE VAPEUR : le tableau du nœud 2, où la vaporisation se prend.
//
// Décision du concepteur (23/12) : « ok pour la vapeur au second nœud ». Elle
// ne s'achète plus : elle se gagne en jouant, comme la glace au nœud 1, dont
// ce tableau reprend le principe (game/leconGlace.ts) : l'état est d'abord
// IMPOSÉ, là où il sert, puis l'orbe en fait un geste à soi.
//
// La première version était une galerie droite, à un seul chemin (le
// concepteur, 24/12 : « il y a un seul chemin en général avec des cul de sac
// avec des bonus dedans, c'est dommage »). Elle avait un second défaut,
// mesuré au solveur : un nuage n'a pas d'élan. Vaporisé dans la conduite, le
// corps s'arrêtait net contre la grille et s'y étiolait (88 % du corps à
// l'entrée, 16 % trente secondes plus tard, toujours du mauvais côté). La
// conduite rompue SOUFFLE donc, comme une conduite rompue : c'est le courant
// qui porte le nuage à travers la grille.
//
// Le monde a y vers le HAUT. La salle est une TURBINE. De gauche à droite :
//   1. SANS DANGER, hors de la route : en haut une grille d'essai, où l'eau
//      bute ; en bas une conduite d'essai, où l'on devient nuage ;
//   2. LE ROTOR, qu'on contourne par-dessus OU par-dessous. Ses deux pales
//      verticales vont jusqu'à la cage et sont des grilles, AU CŒUR de la
//      conduite rompue : le corps y passe en nuage sans rien demander ;
//   3. L'ORBE, au col où les deux passages se rejoignent. Le corps y arrive
//      redevenu eau. Le courant se prolonge SOUS l'orbe et au-delà : la
//      cérémonie donne un goût de vapeur, et un nuage qui se recondense à
//      l'arrêt perd bien plus que dans un souffle ;
//   4. TROIS GALERIES, UNE PAR ÉTAT. En haut une grille sans conduite : la
//      vapeur qu'on vient de gagner. En bas un rideau sans hublot : la glace
//      du nœud 1. Au milieu rien : l'eau passe. C'est la première salle où
//      les trois états sont en main, elle les montre côte à côte.
// Deux passages puis trois galeries : six trajets, aucun en impasse, et
// l'eau seule suffit toujours à sortir (docs/mecaniques-biomes.md §4).
//
// Comme la leçon de glace : en dur, jamais pioché, joué au nœud 2 tant que la
// vapeur manque. Qui la tient déjà (achetée à l'étal avant ce changement)
// retrouve au nœud son tableau ordinaire.

import { box, disque, facette, planche } from './leconPieces'
import { MAT_BAIE, MAT_GRILLE, MAT_HYDROPHILE, MAT_HYDROPHOBE, MAT_RIDEAU, MAT_WALL, type LevelDef } from './level'

/** L'orbe que le nœud 2 donne. */
export const ORBE_DU_NOEUD_2 = 'vaporisation'

/** Hors du code atelier : aucune pioche ne le lit. */
export const CODE_LECON_VAPEUR = 'N2-GAZ'

/** La conduite rompue, sur toute la hauteur de la cage. Elle commence 400
 *  avant les grilles : une zone n'impose son état qu'à 95 % du corps dedans,
 *  et un nuage qui se forme s'étale. */
export const CONDUITE_ROUTE = { minX: -420, minY: -750, maxX: 340, maxY: 750, force: 'vapeur' as const }

/** Les deux pales grillagées du rotor, une par passage. Elles entrent dans
 *  le moyeu : aucune fente. */
export const GRILLES_ROUTE = [box(-20, 150, 20, 750, MAT_GRILLE), box(-20, -750, 20, -150, MAT_GRILLE)]

/** Les portes des deux galeries d'état : hors de toute zone, elles demandent
 *  le geste. */
export const GRILLE_GALERIE = box(2400, 260, 2440, 750, MAT_GRILLE)
export const RIDEAU_GALERIE_BASSE = box(2400, -750, 2440, -260, MAT_RIDEAU)

/** La demi-hauteur du col : au-delà, un corps pourrait passer à côté de
 *  l'orbe (la même cote, pour la même raison, qu'au nœud 1). */
export const COL_ORBE_VAPEUR = 290

/** un courant et son reflet sous l'axe : `angle` est celui du haut */
function souffle(minX: number, maxX: number, y0: number, y1: number, angle: number, allure: number) {
  return [
    { minX, minY: y0, maxX, maxY: y1, angle: (angle + 360) % 360, allure },
    { minX, minY: -y1, maxX, maxY: -y0, angle: (360 - angle) % 360, allure },
  ]
}

/** les pales courtes du rotor, par leur angle : les deux horizontales sont
 *  plus longues, elles séparent les passages */
const PALES = [0, 45, 135, 180, 225, 315].map((a) => {
  const c = Math.cos((a * Math.PI) / 180)
  const s = Math.sin((a * Math.PI) / 180)
  const bout = a % 180 ? 250 : 330
  return planche({ x: 140 * c, y: 140 * s }, { x: bout * c, y: bout * s }, 44, MAT_WALL)
})

export const TABLEAU_LECON_VAPEUR: LevelDef = {
  name: 'La leçon de vapeur',
  code: CODE_LECON_VAPEUR,
  journal:
    'Second nœud des coursives, [turbine arrêtée, conduite rompue]. La vapeur chaude y disperse tout ce qui entre ; dispersé, l’échantillon traverse la grille et se reforme derrière. Relevé au sas : le lot [se disperse sans conduite], puis se rassemble. Trois galeries en partent, une par état ; il n’en a manqué aucune. Reclasser le lot : [vaporisation observée]. — Quart d’observation',
  bounds: { minX: -1950, minY: -750, maxX: 3750, maxY: 750 },
  spawn: { x: -1700, y: 0, n: 900 },
  exit: { minX: 3520, minY: -170, maxX: 3695, maxY: 170 },
  par: 10,
  boxes: [
    // 1. la grille d'essai, en haut, hors de la route : l'eau y bute. Un
    // muret sous elle : l'essai se fait de face
    box(-1490, 330, -1450, 750, MAT_GRILLE),
    box(-1490, 290, -1330, 330, MAT_WALL),
    // 2. la cage de la turbine, qui s'ouvre puis se referme au col
    facette(-1000, 420, -560, 750, 3, MAT_WALL),
    facette(-1000, -750, -560, -420, 0, MAT_WALL),
    facette(560, COL_ORBE_VAPEUR, 960, 750, 2, MAT_WALL),
    facette(560, -750, 960, -COL_ORBE_VAPEUR, 1, MAT_WALL),
    box(960, COL_ORBE_VAPEUR, 1000, 750, MAT_WALL),
    box(960, -750, 1000, -COL_ORBE_VAPEUR, MAT_WALL),
    // le rotor : un moyeu percé d'une baie, ses pales
    disque(0, 0, 165, MAT_WALL),
    disque(0, 0, 95, MAT_BAIE),
    ...PALES,
    ...GRILLES_ROUTE,
    // 4. les deux cloisons des trois galeries. L'hydrophobe en gaine les
    // bouts : il partage un corps qui hésite au lieu de le retenir
    box(2030, 220, 2900, 260, MAT_WALL),
    box(2030, -260, 2900, -220, MAT_WALL),
    disque(2030, 240, 48, MAT_HYDROPHOBE),
    disque(2030, -240, 48, MAT_HYDROPHOBE),
    disque(2900, 240, 20, MAT_WALL),
    disque(2900, -240, 20, MAT_WALL),
    GRILLE_GALERIE,
    RIDEAU_GALERIE_BASSE,
    // 5. l'entonnoir du sas, comme au nœud 1
    facette(3120, 200, 3580, 750, 2, MAT_HYDROPHOBE),
    facette(3120, -750, 3580, -200, 1, MAT_HYDROPHOBE),
    box(3580, 200, 3750, 750, MAT_WALL),
    box(3580, -750, 3750, -200, MAT_WALL),
    box(3700, -200, 3750, 200, MAT_HYDROPHILE),
  ],
  sponges: [],
  zones: [
    // 1 bis. la conduite d'essai, en bas, hors de la route
    { minX: -1600, minY: -700, maxX: -1240, maxY: -330, force: 'vapeur', label: 'CONDUITE D’ESSAI' },
    CONDUITE_ROUTE,
  ],
  // Le vestibule est sans courant : rien ne part tant qu'on n'a pas choisi.
  chasses: [
    // la conduite rompue, puis le retour vers le col
    ...souffle(-420, 420, 190, 710, 0, 200),
    ...souffle(420, 780, 90, 700, -47, 170),
    // sous l'orbe : on se recondense porté
    { minX: 780, minY: -COL_ORBE_VAPEUR, maxX: 1430, maxY: COL_ORBE_VAPEUR, angle: 0, allure: 170 },
    // l'aiguillage : un coup de pouce vers le haut ou vers le bas suffit, le
    // milieu n'est pas ventilé
    ...souffle(1450, 1980, 140, 520, 38, 155),
    // la galerie de vapeur souffle à travers sa grille ; celle de glace
    // seulement après son rideau (un bloc garde son élan, lui)
    { minX: 1980, minY: 270, maxX: 2900, maxY: 740, angle: 0, allure: 170 },
    { minX: 2660, minY: -740, maxX: 2960, maxY: -270, angle: 0, allure: 150 },
    // et tout converge vers le sas
    ...souffle(2960, 3420, 170, 700, -42, 170),
  ],
  // sur les chemins, autant dans chacun
  condensats: [
    [-300, 440], [300, 440], [-300, -440], [300, -440],
    [2180, 510], [2640, 510], [2180, -560], [2640, -560], [2180, 0], [2640, 0],
  ].map(([x, y]) => ({ x, y, cl: 7 })),
  labels: [
    { x: -1410, y: 235, text: 'GRILLE — L’EAU BUTE', tone: 'grille' },
    { x: -1420, y: -270, text: 'CONDUITE ROMPUE — IMPOSE LA VAPEUR', tone: 'chaud' },
    { x: 0, y: -690, text: 'EN NUAGE, ON PASSE LA GRILLE', tone: 'chaud', rang: 'secteur' },
    { x: 2200, y: 310, text: 'GRILLE — SANS CONDUITE', tone: 'chaud' },
    { x: 2200, y: -320, text: 'RIDEAU LAMELLAIRE — SANS HUBLOT', tone: 'froid' },
    { x: 3400, y: 0, text: 'SAS', tone: 'sas' },
  ],
  decals: [{ x: -1850, y: 520, w: 190, h: 285, kind: 'tuyaux', fade: 0.4 }],
  // La braise est au moyeu : c'est elle qui éclaire les pales. Au-delà du
  // col, une lumière par galerie dirait trop fort laquelle prendre : une
  // seule bande, sur la paroi haute, où la phrase s'inscrit.
  lumieres: [
    { x: -1690, y: 690, forme: 'bandeau', longueur: 360, angle: 0, h: 220, portee: 1300, intensite: 1.4, couleur: '#ffe2bd', taille: 1 },
    { x: 0, y: 0, h: 420, portee: 1600, intensite: 2.2, couleur: '#ff9a4a', taille: 1 },
    { x: 1900, y: 690, forme: 'bandeau', longueur: 1600, angle: 0, h: 190, portee: 1300, intensite: 1.1, couleur: '#f0c795', taille: 1 },
    { x: 3600, y: 0, h: 300, portee: 1000, intensite: 1.3, couleur: '#3fd69b', taille: 1 },
  ],
  ambiante: 0,
  orbeEveil: { x: 960, y: 0, transfo: ORBE_DU_NOEUD_2, phrase: { x: 1500, y: 600 } },
}
