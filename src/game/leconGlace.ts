// LA LEÇON DE GLACE : le tableau du nœud 1, où la solidification se prend.
//
// Les décisions du concepteur (03/12, docs/mecaniques-biomes.md §4 bis) : la
// glace ne s'achète plus au marchand du hub, elle se GAGNE au premier nœud,
// une fois pour toutes ; le nœud est UN niveau, présenté dans l'habillage du
// choix à trois portes mais avec une seule carte ; et la glace s'y prend en
// absorbant une ORBE rayonnante posée dans le tableau (game/orbeEveil.ts) —
// cérémonie de gel, bouton mis en valeur, phrase inscrite au mur.
//
// Ce que la salle doit tenir :
//   · le joueur n'a PAS la glace en y entrant — un hublot fendu la lui
//     impose, pour qu'il la goûte avant de la posséder ;
//   · à la première run, le nœud 1 n'est pas l'examen de 1A : le joueur n'y
//     est jamais allé (1A reste sous cadenas tant que l'orbe manque). Le
//     rideau lamellaire s'y PRÉSENTE donc — d'abord hors de la route, où
//     l'eau bute, puis sur la route, au cœur du hublot, où la glace passe ;
//   · l'orbe attend passé le rideau : absorbée, la solidification se tisse
//     sur-le-champ — la run continue vers 2A (le cryostat), qui exige la
//     glace manuelle ;
//   · plusieurs vrais chemins mènent au sas (le concepteur, 24/12 : « il y a
//     un seul chemin en général avec des cul de sac avec des bonus dedans,
//     c'est dommage »). La première version était une galerie droite : on y
//     lisait la leçon, on n'y choisissait rien. Les condensats sont posés
//     SUR les chemins, aucun au fond d'une impasse.
//
// Le tableau est en dur, comme l'Économat : il n'appartient à aucune
// bibliothèque, il n'est jamais pioché, il ne se joue qu'au nœud 1 et tant
// que la glace manque. Qui la tient déjà (achetée avant ce changement,
// trouvée, tissée) retrouve au nœud son tableau ordinaire.

import { FORME_COIN, FORME_DISQUE } from './formes'
import { MAT_BAIE, MAT_HYDROPHILE, MAT_HYDROPHOBE, MAT_RIDEAU, MAT_WALL, type LevelDef, type ObstacleBox } from './level'

/** L'orbe que le nœud 1 donne. */
export const ORBE_DU_NOEUD_1 = 'solidification'

/** Le code du tableau : hors du code atelier (aucune pioche ne le lit), et
 *  unique. */
export const CODE_LECON_GLACE = 'N1-GEL'

export function estLeconGlace(level: { code: string }): boolean {
  return level.code === CODE_LECON_GLACE
}

function box(minX: number, minY: number, maxX: number, maxY: number, material: number): ObstacleBox {
  return { minX, minY, maxX, maxY, material }
}

/** une pièce ronde, posée par son centre et son rayon */
function disque(cx: number, cy: number, r: number, material: number): ObstacleBox {
  return { ...box(cx - r, cy - r, cx + r, cy + r, material), forme: FORME_DISQUE }
}

/** une facette : la moitié d'une boîte. `coin` dit où est l'angle droit,
 *  0 bas-gauche, 1 bas-droite, 2 haut-droite, 3 haut-gauche */
function facette(minX: number, minY: number, maxX: number, maxY: number, coin: number, material: number): ObstacleBox {
  return { ...box(minX, minY, maxX, maxY, material), forme: FORME_COIN, p0: coin }
}

/** une planche d'un point à l'autre : le serti de la gemme */
function planche(a: { x: number; y: number }, b: { x: number; y: number }, epaisseur: number, material: number): ObstacleBox {
  const demi = Math.hypot(b.x - a.x, b.y - a.y) / 2
  const cx = (a.x + b.x) / 2
  const cy = (a.y + b.y) / 2
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  return { ...box(cx - demi, cy - epaisseur / 2, cx + demi, cy + epaisseur / 2, material), angle }
}

// Le monde a y vers le HAUT. La salle est une GÉODE : une gemme sertie au
// milieu, les facettes de la roche autour. Lecture de gauche à droite :
//   1. SANS DANGER, deux essais hors de la route : en haut le rideau
//      d'essai, où l'eau bute ; en bas le hublot d'essai, où l'on gèle
//      sans rien risquer — la glace se goûte sur la peau ;
//   2. LA GEMME, qu'on contourne par-dessus OU par-dessous. Chaque passage
//      est barré par son rideau, AU CŒUR d'un même hublot fendu (le modèle
//      des « Régimes », 21-09, où l'évent est dans la conduite qui
//      vaporise). Le hublot impose la glace, la glace garde son élan, le
//      rideau s'écarte : la porte qu'on ne passait pas, on la passe dans
//      l'état qu'on ne possède pas encore ;
//   3. L'ORBE, au COL où les deux passages se rejoignent : sorti du hublot,
//      le corps redevient eau, et c'est en eau qu'il la boit — ce qui était
//      imposé devient un geste à soi. Le col est assez étroit pour qu'un
//      corps entier ne puisse pas passer à côté (COL_ORBE) ;
//   4. LES DEUX GALERIES, de part et d'autre d'une cloison : en haut un
//      rideau SANS hublot, qui demande la glace qu'on vient de gagner ; en
//      bas rien n'oblige à geler. Manquer son premier gel ne bloque donc
//      personne : on redescend par l'autre galerie.
// Deux passages puis deux galeries : quatre trajets, qui se croisent à
// l'orbe. Tous tiennent la leçon, aucun n'est une impasse.
//
// Il reste plus de 2 200 u entre l'orbe et le sas, que le corps remonte
// pendant la cérémonie. La phrase s'inscrit sur la paroi haute, devant lui ;
// une fois écrite, le bouton s'anime — le tout AVANT le sas (le concepteur,
// 03/12 : « agrandir la salle sur la droite pour laisser le temps au joueur
// de lire la phrase »).
// Une zone n'impose son état qu'à 95 % du corps dedans (main.ts, les zones
// d'état), et le corps de 900 gouttes fait ~220 de large : le hublot de la
// route commence 340 avant les rideaux, pour que le corps y gèle EN ENTIER
// avant de toucher les lames (la conduite des « Régimes » n'en laisse que
// 180 — un évent se passe en nuage étiré, un rideau veut un bloc). Il finit
// 200 après : la glace tient jusqu'à ce que le corps ait passé, puis il
// ressort et l'état qu'il avait choisi lui revient — l'eau.
export const HUBLOT_ROUTE = { minX: -300, minY: -750, maxX: 280, maxY: 750, force: 'glace' as const }

/** La gemme : demi-hauteur, serti compris. Les deux passages font 605 de
 *  haut ; sous ~380 un corps qui s'y engage en biais se déchire. */
export const GEMME = { minX: -300, minY: -145, maxX: 280, maxY: 145 }

/** Les deux rideaux de la route, un par passage. Ils entrent dans le serti :
 *  aucune fente entre la gemme et les lames. */
export const RIDEAUX_ROUTE = [box(40, 125, 80, 750, MAT_RIDEAU), box(40, -750, 80, -125, MAT_RIDEAU)]

/** Le rideau de la galerie haute, HORS de tout hublot : l'exercice d'après. */
export const RIDEAU_GALERIE = box(2130, 40, 2170, 750, MAT_RIDEAU)

/** L'orbe de la leçon : au col, passé la sortie du hublot (280). */
export const ORBE_LECON = { x: 870, y: 0 }

/** La demi-hauteur du col où l'orbe attend. Un corps de ~220 de large qui
 *  en rase le bord descend encore à 70 de l'orbe, et l'orbe se boit à 70
 *  (RAYON_ORBE_EVEIL + 14) : plus large, on pourrait sortir du nœud sans la
 *  glace ; nettement plus étroit (215 a été essayé), le corps s'y déchire. */
export const COL_ORBE = 290

/** La phrase : sur la paroi haute de la galerie, devant le corps. */
export const PHRASE_LECON = { x: 1490, y: 560 }

/** le tour de la gemme, dans l'axe du serti */
const TOUR_GEMME = [
  { x: -450, y: 0 },
  { x: -280, y: 125 },
  { x: 260, y: 125 },
  { x: 430, y: 0 },
  { x: 260, y: -125 },
  { x: -280, y: -125 },
]

export const TABLEAU_LECON_GLACE: LevelDef = {
  name: 'La leçon de glace',
  code: CODE_LECON_GLACE,
  journal:
    'Nœud des coursives, [hublot fendu]. Le froid du dehors fige tout ce qui passe ; dans le hublot, le rideau lamellaire s’écarte devant l’échantillon gelé. Relevé au sas : le lot [se fige sans hublot], de lui-même. Aucune instruction ne prévoit ce comportement. Reclasser le lot : [solidification observée]. — Quart d’observation',
  bounds: { minX: -1950, minY: -750, maxX: 3350, maxY: 750 },
  spawn: { x: -1700, y: 0, n: 900 },
  exit: { minX: 3120, minY: -170, maxX: 3295, maxY: 170 },
  par: 9,
  boxes: [
    // 1. le rideau d'essai, en haut, hors de la route : l'eau y bute. Un
    // muret sous lui : l'essai se fait de face, il ne se contourne pas
    // par-dessous sans qu'on l'ait vu
    box(-1490, 330, -1450, 750, MAT_RIDEAU),
    box(-1490, 290, -1330, 330, MAT_WALL),
    // 2. la géode : la roche s'ouvre devant la gemme, et se referme au col
    facette(-1070, 480, -620, 750, 3, MAT_WALL),
    facette(-1070, -750, -620, -480, 0, MAT_WALL),
    facette(520, COL_ORBE, 860, 750, 2, MAT_WALL),
    facette(520, -750, 860, -COL_ORBE, 1, MAT_WALL),
    box(860, COL_ORBE, 900, 750, MAT_WALL),
    box(860, -750, 900, -COL_ORBE, MAT_WALL),
    // la gemme est une verrière : on y voit le dehors, d'où vient le froid
    box(-280, -115, 260, 115, MAT_BAIE),
    facette(-430, 0, -280, 115, 1, MAT_BAIE),
    facette(-430, -115, -280, 0, 2, MAT_BAIE),
    facette(260, 0, 410, 115, 0, MAT_BAIE),
    facette(260, -115, 410, 0, 3, MAT_BAIE),
    ...TOUR_GEMME.map((p, i) => planche(p, TOUR_GEMME[(i + 1) % TOUR_GEMME.length], 40, MAT_WALL)),
    ...RIDEAUX_ROUTE,
    // 4. la cloison des deux galeries. L'hydrophobe la gaine : il écarte le
    // corps au lieu de le retenir, et son bout rond partage sans couper
    box(1450, -40, 2300, 40, MAT_WALL),
    disque(1450, 0, 70, MAT_HYDROPHOBE),
    disque(2300, 0, 40, MAT_WALL),
    box(1450, 40, 2120, 70, MAT_HYDROPHOBE),
    box(1450, -70, 2300, -40, MAT_HYDROPHOBE),
    RIDEAU_GALERIE,
    // 5. l'entonnoir du sas, en hydrophobe : un corps qui arrive trop haut
    // ou trop bas y glisse au lieu de s'y coller. L'hydrophile, derrière le
    // sas, retient ce qui arrive
    facette(2700, 200, 3180, 750, 2, MAT_HYDROPHOBE),
    facette(2700, -750, 3180, -200, 1, MAT_HYDROPHOBE),
    box(3180, 200, 3350, 750, MAT_WALL),
    box(3180, -750, 3350, -200, MAT_WALL),
    box(3300, -200, 3350, 200, MAT_HYDROPHILE),
  ],
  sponges: [],
  zones: [
    // 1 bis. le hublot d'essai, en bas, hors de la route : on y entre, on
    //    gèle, on en ressort — rien ne presse
    { minX: -1600, minY: -700, maxX: -1280, maxY: -340, force: 'glace', label: 'HUBLOT D’ESSAI' },
    // 2. le hublot de la route, sur les deux passages
    HUBLOT_ROUTE,
  ],
  // sur les chemins, des deux côtés à la fois : aucun ne vaut plus que
  // l'autre, et rien n'attend au fond d'une impasse
  condensats: [
    [-330, 340], [340, 330], [-330, -340], [340, -330],
    [1650, 340], [2330, 330], [2720, 190], [1650, -330], [2330, -330], [2720, -190],
  ].map(([x, y]) => ({ x, y, cl: 7 })),
  labels: [
    {
      x: -1440,
      y: 235,
      text: 'RIDEAU LAMELLAIRE — L’EAU BUTE',
      tone: 'froid',
      picto: { couleur: '#8fb4d8', eau: 0, glace: 3, vapeur: 0 },
    },
    { x: -1440, y: -280, text: 'HUBLOT FENDU — IMPOSE LA GLACE', tone: 'froid' },
    { x: -10, y: -640, text: 'DANS LA GLACE, LE RIDEAU S’ÉCARTE', tone: 'froid', rang: 'secteur' },
    { x: 2150, y: -130, text: 'RIDEAU LAMELLAIRE — SANS HUBLOT', tone: 'froid' },
    { x: 2960, y: 0, text: 'SAS', tone: 'sas' },
  ],
  decals: [{ x: -1850, y: 520, w: 190, h: 285, kind: 'vanne', fade: 0.4 }],
  // La lumière suit la gamme : ambiante nulle, une bande au ras de la
  // paroi près des essais (posée entre eux, elle barrait la route), la couleur du froid au cœur de la gemme (c'est elle qui éclaire
  // les facettes), la balise verte au sas.
  lumieres: [
    {
      x: -1690,
      y: 690,
      forme: 'bandeau',
      longueur: 360,
      angle: 0,
      h: 220,
      portee: 1300,
      intensite: 1.4,
      couleur: '#bfe0ff',
      taille: 1,
    },
    { x: -10, y: 0, h: 420, portee: 1600, intensite: 2.2, couleur: '#9fd8ff', taille: 1 },
    // la galerie : la lumière froide se prolonge le long de la paroi HAUTE,
    // où la phrase s'inscrit (posée sur la route, la bande se lisait comme
    // un rail en travers du chemin)
    {
      x: 1900,
      y: 660,
      forme: 'bandeau',
      longueur: 1600,
      angle: 0,
      h: 170,
      portee: 900,
      intensite: 0.9,
      couleur: '#9fd0f0',
      taille: 1,
    },
    { x: 3207, y: 0, h: 300, portee: 800, intensite: 1.2, couleur: '#3fd69b', taille: 1 },
  ],
  ambiante: 0,
  orbeEveil: { x: ORBE_LECON.x, y: ORBE_LECON.y, transfo: ORBE_DU_NOEUD_1, phrase: PHRASE_LECON },
}
