// Les formes d'obstacle (2026) : la géométrie cesse d'être un rectangle.
// Chaque forme vit DANS la boîte englobante de son ObstacleBox (minX..maxX ×
// minY..maxY, avant rotation) : tout le code de picking grossier, de budget,
// de sérialisation et de rejet rapide continue de raisonner en boîtes.
// La physique, le laser et le shader ne consomment qu'un champ de distance
// signée : dist < 0 dedans, (nx, ny) = gradient normalisé sortant — le même
// contrat que le rectangle historique (obstacles.ts).

export const FORME_RECT = 0
export const FORME_DISQUE = 1 // ellipse inscrite dans la boîte (cercle si carrée)
export const FORME_CAPSULE = 2 // pilule : segment sur le grand axe, bouts ronds
export const FORME_COIN = 3 // triangle rectangle : la moitié de la boîte (p0 = coin 0..3)
export const FORME_ARC = 4 // arc d'anneau centré (p0 = épaisseur 0..1, p1 = demi-ouverture °)
// LA COQUE : une forme CREUSE d'un seul tenant — un module de station, pas
// huit rectangles assemblés. Un anneau inscrit dans la boîte, aux quatre
// angles chanfreinés (0 : un cadre droit · fort : un octogone), percé
// d'OUVERTURES centrées sur les côtés qu'on désigne. Épaisse au point de se
// refermer, elle devient un octogone PLEIN — c'est la même forme, remplie.
export const FORME_COQUE = 5
// LA CONDUITE D'AMMONIAC (plaque froide) : un tuyau givré, ses brides de
// bout et ses joints — l'UNION des rectangles que dessine l'atlas (voir
// CONDUITE plus bas). Jamais choisie à l'éditeur ni sérialisée : conduite.ts
// la pose sur toute plaque froide rectangulaire au chargement, pour que la
// collision soit EXACTEMENT ce que l'on voit — ni la boîte (des coins durs
// sur du sol visible), ni une pilule (qui ne connaît pas les brides).
export const FORME_CONDUITE = 6
// LA CHAUDIÈRE (rampe de résistances) : la même idée que la conduite — le
// capot, le boîtier, le câble et la plaque de sol que dessine son atlas,
// réunis (voir CHAUDIERE plus bas). Posée par conduite.ts sur toute
// chaudière rectangulaire, jamais choisie ni sérialisée.
export const FORME_CHAUDIERE = 7
// LE SURCHAUFFEUR (borne à vapeur sous verre) : son tube et ses têtes,
// réunis (voir SURCHAUFFEUR plus bas). Posé par conduite.ts sur
// tout surchauffeur rectangulaire, jamais choisi ni sérialisé.
export const FORME_SURCHAUFFEUR = 8

export const FORME_NAMES: Record<number, string> = {
  [FORME_RECT]: 'Rectangle',
  [FORME_DISQUE]: 'Disque',
  [FORME_CAPSULE]: 'Capsule',
  [FORME_COIN]: 'Coin',
  [FORME_ARC]: 'Arc',
  [FORME_COQUE]: 'Coque (creuse)',
}

// ——— LA COQUE : ses réglages, empaquetés dans p0 et p1 ————————————————
//
// Le shader ne reçoit que DEUX nombres par forme (q0 ∈ 0..127, q1 ∈ 0..1023,
// cf. le packing de renderer.ts). La coque en demande quatre : les côtés
// ouverts, le chanfrein, l'épaisseur, la largeur des portes. On les serre
// donc à deux, en base fixe — le même tour que l'arc joue déjà avec ses
// bouts (ouverture + 256·bout).
//
//   p0 = côtés ouverts (0..15) + 16 · chanfrein par huitièmes (0..7)
//   p1 = épaisseur par pas de 8 u (0..31) + 32 · porte par pas de 32 u (0..31)

export const COQUE_NORD = 1
export const COQUE_EST = 2
export const COQUE_SUD = 4
export const COQUE_OUEST = 8
export const COQUE_COTES = [COQUE_NORD, COQUE_EST, COQUE_SUD, COQUE_OUEST]
export const COQUE_COTE_NOMS = ['Nord', 'Est', 'Sud', 'Ouest']

export const COQUE_EP_PAS = 8 // l'épaisseur se règle par pas de 8 unités
export const COQUE_PORTE_PAS = 32 // la porte, par pas de 32 unités
export const COQUE_EP_DEFAUT = 64
export const COQUE_PORTE_DEFAUT = 256
export const COQUE_CHANFREIN_DEFAUT = 0.25 // en part du plus petit demi-côté

const bornePas = (v: number, pas: number): number =>
  Math.max(0, Math.min(31, Math.round(v / pas)))

/** Les quatre réglages d'une coque → les deux nombres du format. */
export function coquePack(r: {
  cotes: number
  chanfrein: number
  ep: number
  porte: number
}): { p0: number; p1: number } {
  const cotes = Math.max(0, Math.min(15, Math.round(r.cotes)))
  const ch = Math.max(0, Math.min(7, Math.round((r.chanfrein / 0.5) * 7)))
  return {
    p0: cotes + 16 * ch,
    p1: bornePas(r.ep, COQUE_EP_PAS) + 32 * bornePas(r.porte, COQUE_PORTE_PAS),
  }
}

/** …et le chemin inverse, tel que le SDF et l'éditeur les relisent. */
export function coqueUnpack(b: {
  p0?: number
  p1?: number
}): { cotes: number; chanfrein: number; ep: number; porte: number } {
  const p0 = Math.max(0, Math.round(b.p0 ?? 0))
  const p1 = Math.max(0, Math.round(b.p1 ?? 0))
  return {
    cotes: p0 % 16,
    chanfrein: (Math.floor(p0 / 16) % 8) * (0.5 / 7),
    ep: (p1 % 32) * COQUE_EP_PAS,
    porte: Math.floor(p1 / 32) * COQUE_PORTE_PAS,
  }
}

// Défauts des paramètres de forme — partagés par l'éditeur et la lecture.
export const ARC_EPAISSEUR_DEFAUT = 0.35
export const ARC_OUVERTURE_DEFAUT = 90 // demi-ouverture en degrés : 90 = demi-anneau

// Les BOUTS de l'arc (p2) : la forme des deux extrémités.
export const ARC_BOUT_ROND = 0 // calotte demi-ronde (l'historique)
export const ARC_BOUT_DROIT = 1 // coupe franche à 90° de la courbe (radiale)
export const ARC_BOUT_POINTE = 2 // griffe : l'anneau s'effile en pointe
export const ARC_BOUT_NOMS = ['Arrondis', 'Droits (90°)', 'En pointe']

// UNE COUPE : un demi-plan qui TRONQUE la forme, en coordonnées monde. Ce
// qui reste est l'intersection de la forme et du demi-plan « derrière » la
// ligne : (p − o)·n ≤ 0, n étant la normale SORTANTE de la coupe. C'est ce
// qui fait une porte à moitié matérialisée (porte.ts) : un rectangle dont
// un front droit avance ou pivote. Le champ signé d'une intersection est le
// MAX des deux champs — exact pour le signe, et la normale est celle du
// terme qui l'emporte : une particule prise juste derrière le front est
// poussée PAR le front, pas vers le bord du rectangle. Jamais empaquetée
// pour le shader : les portes ne passent pas par la carte de lumière.
export interface Coupe {
  x: number
  y: number
  nx: number
  ny: number
}

export interface FormeBox {
  minX: number
  minY: number
  maxX: number
  maxY: number
  angle?: number // degrés, rotation autour du centre (comme ObstacleBox)
  forme?: number // absent/0 : rectangle — le chemin rapide partout
  p0?: number // COIN : orientation 0..3 · ARC : épaisseur relative 0..1
  p1?: number // ARC : demi-ouverture en degrés
  p2?: number // ARC : bouts (0 arrondis, 1 droits, 2 en pointe)
  coupe?: Coupe // un demi-plan qui tronque la forme (monde, hors rotation)
  sens?: number // CONDUITE : le sens du tuyau (SENS_AUTO, _HORIZONTAL, _VERTICAL)
  bouts?: number // CONDUITE : ses bouts plongés dans un mur (BOUT_MUR_*), calculés au chargement
  pieces?: Piece[] // CONDUITE, CHAUDIÈRE : ses pièces, précalculées par formePhysique
}

/** Une pièce pleine d'une conduite ou d'une chaudière, en repère local (s le
 *  long, t en travers, centrés) : [s0, s1, demi-épaisseur, rayon des coins].
 *  Le rayon (absent : 0) arrondit le rectangle — égal aux deux demi-côtés,
 *  c'est un DISQUE : la chaudière compacte est ronde, et la collision aussi. */
export type Piece = [number, number, number] | [number, number, number, number]

export interface FormeContact {
  dist: number // signée : négative dedans
  nx: number // gradient normalisé sortant (vers le point interrogé)
  ny: number
}

// ---- Le rectangle historique (déplacé d'obstacles.ts, comportement intact) --

function rectContactAxe(
  x: number,
  y: number,
  b: { minX: number; minY: number; maxX: number; maxY: number },
  out: FormeContact,
): void {
  const inside = x > b.minX && x < b.maxX && y > b.minY && y < b.maxY
  if (!inside) {
    const cx = x < b.minX ? b.minX : x > b.maxX ? b.maxX : x
    const cy = y < b.minY ? b.minY : y > b.maxY ? b.maxY : y
    const dx = x - cx
    const dy = y - cy
    const d = Math.hypot(dx, dy)
    out.dist = d
    if (d > 1e-9) {
      out.nx = dx / d
      out.ny = dy / d
    } else {
      out.nx = 0
      out.ny = 1
    }
    return
  }
  const pLeft = x - b.minX
  const pRight = b.maxX - x
  const pBottom = y - b.minY
  const pTop = b.maxY - y
  let pen = pLeft
  let nx = -1
  let ny = 0
  if (pRight < pen) {
    pen = pRight
    nx = 1
    ny = 0
  }
  if (pBottom < pen) {
    pen = pBottom
    nx = 0
    ny = -1
  }
  if (pTop < pen) {
    pen = pTop
    nx = 0
    ny = 1
  }
  out.dist = -pen
  out.nx = nx
  out.ny = ny
}

// ---- La conduite d'ammoniac : ses pièces --------------------------------------

/** Les proportions des images de la conduite (tools/images/conduite_atlas.py),
 *  en fraction de l'ÉPAISSEUR T du bloc — la bride en fait toute la largeur.
 *  Mesurées sur les images générées ; le shader les reçoit TELLES QUELLES
 *  (renderer.ts les interpole dans son GLSL) : une seule vérité. Une
 *  nouvelle image impose de les remesurer. */
export const CONDUITE = {
  /** demi-épaisseur du tuyau, givre compris (la collision) */
  tuyau: 0.28,
  /** demi-hauteur du tronçon dessiné (frange et stalactites comprises) */
  bandeCorps: 0.309,
  /** longueur d'un motif de tronçon, répété en miroir */
  motif: 1.856,
  /** la pièce de bout — la TRAVERSÉE DE SOL : une bride, puis le coude
   *  qui plonge dans une plaque boulonnée au plancher. Sa longueur (image)
   *  et sa demi-hauteur ; le tronçon s'arrête sous la bride (finCorps),
   *  qui cache le changement de diamètre, comme un réducteur */
  bout: 1.366,
  boutDemiH: 0.5096,
  finCorps: 1.2,
  /** la plaque de sol, comptée depuis le bout du bloc : toute sa largeur */
  brideDe: 0,
  brideA: 0.979,
  /** la bride avant le coude, comptée depuis le bout, et sa demi-hauteur */
  brideBoutDe: 1.027,
  brideBoutA: 1.359,
  brideBoutDemi: 0.34,
  /** le tuyau file jusqu'au bout du bloc (sous la plaque) */
  embout: 0,
  /** demi-épaisseur du tuyau de la traversée, givre compris (l'arceau) */
  tuyauTraversee: 0.205,
  /** sous ce rapport L / T, la conduite devient une tête de VANNE */
  seuilVanne: 1.6,
  /** l'image de la vanne autour de sa plaque (côté c = la plaque) : largeur
   *  et hauteur de l'image, en c — la plaque en est centrée */
  vanneImgL: 1.0195,
  vanneImgH: 0.9942,
  /** le joint à brides : demi-longueur de l'image, haut et bas de l'image
   *  autour de l'axe, demi-longueur de ses brides */
  jointDemi: 0.698,
  jointHaut: 0.557,
  jointBas: 0.574,
  brideJoint: 0.322,
  /** l'écart entre deux joints sur une longue conduite (unités monde) */
  pas: 280,
} as const

/** Les cadres des quatre pièces dans l'atlas conduite-atlas.webp :
 *  [x, y, largeur, hauteur] en pixels depuis le coin HAUT-gauche. JUMEAUX
 *  de tools/images/conduite_atlas.py (vérifié par conduite.spec.ts). */
export const CONDUITE_ATLAS = {
  taille: 1024,
  // (17/11) l'atlas s'agrandit VERS LE BAS : les pièces du dessus restent où
  // elles étaient, la moitié basse loge la tranche du relief 2.5D
  hauteur: 2048,
  corps: [0, 0, 1024, 341],
  bout: [0, 350, 370, 276],
  joint: [380, 350, 451, 365],
  givre: [384, 720, 608, 304],
  vanne: [0, 640, 370, 361],
  // la TRANCHE de la conduite, pour le relief 2.5D (FLANC_PIECES) : une
  // période de la bande rendue par tools/images/blender/flanc_conduite.py
  flanc: [16, 1040, 992, 120],
} as const

/** LE SENS du tuyau (ObstacleBox.sens) : 0 auto — le long du grand côté —,
 *  1 horizontal, 2 vertical. JUMEAU de conduiteHoriz dans le shader. */
export const SENS_AUTO = 0
export const SENS_HORIZONTAL = 1
export const SENS_VERTICAL = 2
export const SENS_NOMS = ['Auto (grand côté)', 'Horizontal', 'Vertical']

export function conduiteHoriz(w: number, h: number, sens?: number): boolean {
  if (sens === SENS_HORIZONTAL) return true
  if (sens === SENS_VERTICAL) return false
  return w >= h
}

/** Une conduite est LONGUE si ses deux pièces de bout y tiennent ; sinon,
 *  c'est un plot : un seul joint au milieu. */
export function conduiteLongue(L: number, T: number): boolean {
  return L >= 2 * CONDUITE.bout * T
}

/** LE DESSIN SELON LA PLACE (L / T). Une conduite longue a sa place ; en
 *  dessous, ses pièces se chevauchaient (vu en aperçu sur iPad : un joint
 *  écrasé entre deux moignons, deux traversées l'une dans l'autre) :
 *  · VANNE (moins de 1,6) : une tête de vanne gelée, carrée, au centre ;
 *  · ARCEAU (jusqu'à 2 traversées bout à bout) : le tuyau sort du sol et y
 *    replonge — les deux traversées se rejoignent bride contre bride,
 *    réduites ensemble (echelleArceau) pour tenir ;
 *  · LONGUE : tronçon, joints, traversées ou murs aux bouts. */
export type ModeConduite = 'vanne' | 'arceau' | 'longue'
export function modeConduite(L: number, T: number): ModeConduite {
  if (conduiteLongue(L, T)) return 'longue'
  return L < CONDUITE.seuilVanne * T ? 'vanne' : 'arceau'
}
/** La réduction des deux traversées d'un arceau : elles se touchent au
 *  milieu. 1 au seuil de la conduite longue. */
export function echelleArceau(L: number, T: number): number {
  return Math.min(1, L / (2 * CONDUITE.bout * T))
}

/** Les joints d'une conduite, en abscisse le long du bloc (centrée) : un tous
 *  les `pas` tant qu'ils restent à l'écart des pièces de bout ; au milieu,
 *  seul, sur un plot. */
export function jointsConduite(L: number, T: number): number[] {
  if (!conduiteLongue(L, T)) return []
  const libre = L / 2 - (CONDUITE.bout + 0.05 + CONDUITE.jointDemi) * T
  const out: number[] = []
  const n = Math.floor(libre / CONDUITE.pas)
  for (let k = -n; k <= n; k++) out.push(k * CONDUITE.pas)
  return out
}

/** Les bouts d'une conduite qui plongent DANS UN MUR (bit à bit) : le
 *  côté des s négatifs (gauche ou bas), le côté des s positifs. */
export const BOUT_MUR_NEG = 1
export const BOUT_MUR_POS = 2

/** Les rectangles pleins de la conduite, en repère local (s le long, t en
 *  travers, centrés) : [s0, s1, demi-épaisseur]. Le tuyau, les brides de
 *  bout, les brides des joints — leur union est la forme. */
export function piecesConduite(L: number, T: number, bouts = 0): Piece[] {
  const C = CONDUITE
  const mode = modeConduite(L, T)
  if (mode === 'vanne') {
    // la plaque carrée de la vanne, centrée, du côté de l'épaisseur
    const c = Math.min(L, T)
    return [[-c / 2, c / 2, c / 2]]
  }
  if (mode === 'arceau') {
    // deux traversées bride contre bride, réduites de k ; les murs n'y
    // changent rien — la pièce entière tient dans le bloc
    const k = echelleArceau(L, T)
    return [
      [-L / 2, L / 2, C.tuyauTraversee * k * T],
      [L / 2 - C.brideA * k * T, L / 2 - C.brideDe * k * T, (k * T) / 2],
      [-L / 2 + C.brideDe * k * T, -L / 2 + C.brideA * k * T, (k * T) / 2],
      [L / 2 - C.brideBoutA * k * T, L / 2 - C.brideBoutDe * k * T, C.brideBoutDemi * k * T],
      [-L / 2 + C.brideBoutDe * k * T, -L / 2 + C.brideBoutA * k * T, C.brideBoutDemi * k * T],
    ]
  }
  // LONGUE — un bout DANS UN MUR (bouts : 1 côté négatif, 2 côté positif)
  // n'a pas de traversée : le tuyau file jusqu'au bord du bloc, et le mur
  // le prend
  const murNeg = (bouts & BOUT_MUR_NEG) !== 0
  const murPos = (bouts & BOUT_MUR_POS) !== 0
  const out: Piece[] = [
    [-L / 2 + (murNeg ? 0 : C.embout * T), L / 2 - (murPos ? 0 : C.embout * T), C.tuyau * T],
  ]
  if (!murPos) {
    out.push([L / 2 - C.brideA * T, L / 2 - C.brideDe * T, T / 2])
    out.push([L / 2 - C.brideBoutA * T, L / 2 - C.brideBoutDe * T, C.brideBoutDemi * T])
  }
  if (!murNeg) {
    out.push([-L / 2 + C.brideDe * T, -L / 2 + C.brideA * T, T / 2])
    out.push([-L / 2 + C.brideBoutDe * T, -L / 2 + C.brideBoutA * T, C.brideBoutDemi * T])
  }
  for (const j of jointsConduite(L, T)) {
    out.push([Math.max(-L / 2, j - C.brideJoint * T), Math.min(L / 2, j + C.brideJoint * T), T / 2])
  }
  return out
}

// ---- La chaudière : ses pièces ---------------------------------------------

/** Les proportions des images de la chaudière (tools/images/chaudiere_atlas.py),
 *  en fraction de l'ÉPAISSEUR T du bloc — les brides du joint en font toute
 *  la largeur, comme celles de la conduite. Mesurées sur les images
 *  générées le 26/09 ; la physique et le shader les lisent TELLES QUELLES
 *  (renderer.ts les écrit dans son GLSL). Une nouvelle image impose de les
 *  remesurer, ici et dans le script. */
export const CHAUDIERE = {
  /** demi-épaisseur du carter à ailettes, rails compris (la collision) :
   *  536 px de carter pour 660 de brides, sur la planche des raccords */
  corps: 0.4061,
  /** longueur d'un motif de tronçon — l'image se raccorde bord à bord
   *  (mesuré : écart 14 entre les deux bords, 13 entre deux colonnes
   *  voisines), elle se RÉPÈTE, sans miroir */
  motif: 2.7432,
  /** la pièce de bout — le capot, puis le boîtier de raccordement dont le
   *  câble plonge dans une plaque de sol. Sa longueur (image) et sa
   *  demi-hauteur ; le tronçon s'arrête sous le capot (finCorps) */
  bout: 1.517,
  boutDemiH: 0.5,
  finCorps: 1.45,
  /** les pièces du bout, comptées depuis le bout du bloc : [de, à, demi] */
  capot: [1.3554, 1.4998, 0.4577],
  chanfrein: [1.252, 1.3554, 0.36],
  boitier: [0.7048, 1.252, 0.2769],
  cable: [0.5631, 0.7048, 0.1007],
  plaque: [0, 0.5631, 0.2802],
  /** LA RAMPE COURTE (sans place pour deux boîtiers) : fermée par le seul
   *  capot, lu dans la même image que le bout — ses 16 % de tête */
  capotCourt: 0.2451,
  capotCourtImg: 0.1616,
  capotCourtCapot: [0.0835, 0.2279, 0.4577],
  capotCourtChanfrein: [0, 0.0835, 0.36],
  /** sous ce rapport L / T, la chaudière devient COMPACTE (ronde) */
  seuilCompacte: 1.6,
  /** sous ce diamètre (unités monde), la compacte cède au brûleur carré :
   *  ses manomètres et son hublot n'y seraient plus qu'une tache */
  compacteMin: 80,
  /** le joint : demi-longueur de l'image, demi-longueur de ses brides */
  jointDemi: 0.3212,
  brideJoint: 0.2197,
  /** l'écart entre deux joints sur une longue rampe (unités monde) */
  pas: 320,
} as const

/** Les cadres des pièces dans l'atlas chaudiere-atlas.webp : [x, y,
 *  largeur, hauteur] depuis le coin HAUT-gauche. JUMEAUX de
 *  tools/images/chaudiere_atlas.py (vérifié par chaudiere.spec.ts). */
export const CHAUDIERE_ATLAS = {
  // la largeur ; la HAUTEUR est de 2048 — la moitié basse loge le
  // surchauffeur (SURCHAUFFEUR_ATLAS)
  taille: 1024,
  hauteur: 2048,
  corps: [0, 0, 1024, 303],
  bout: [0, 312, 440, 290],
  joint: [450, 312, 200, 311],
  bruleur: [660, 312, 185, 185],
  compacte: [0, 628, 396, 396],
  sol: [404, 628, 616, 308],
  // la TRANCHE de la rampe, pour le relief 2.5D (FLANC_PIECES)
  flanc: [16, 1802, 992, 120],
} as const

/** LES FLANCS DES ÉLÉMENTS À PIÈCES. Relief allumé, l'image de la chaudière
 *  et celle du surchauffeur se soulevaient sans rien entre leur pied et
 *  elles. Chacun a sa bande dans l'atlas des chaleurs (`flanc`, rendue par
 *  tools/images/blender/flancs_pieces.py) : sa largeur est UNE PÉRIODE, de
 *  `periode` unités de jeu le long de l'arête ; sa hauteur, celle du solide,
 *  du pied (en bas) au sommet. JUMEAU de PERIODE dans flancs_pieces.py. */
export const FLANC_PIECES = {
  periode: 580,
} as const

/** LE DESSIN SELON LA PLACE :
 *  · COMPACTE (moins de 1,6) : la chaudière ronde à hublot, ou le brûleur
 *    carré sous 80 u ;
 *  · COURTE : la rampe fermée de deux capots ;
 *  · LONGUE (l'arrivée, un capot et au moins 1,5 T de rampe) : la rampe
 *    reçoit son COURANT — un boîtier dont le câble plonge dans le sol, à UN
 *    bout ; l'autre est fermé d'un capot. Deux boîtiers mangeaient la rampe
 *    d'un bloc de 400 × 120 (vu en capture, 26/09) : il n'y restait que
 *    deux ailettes, et une rampe réelle n'a qu'une alimentation. Un bout
 *    contre un mur y plonge : le courant vient du mur. */
export type ModeChaudiere = 'compacte' | 'courte' | 'longue'
export function modeChaudiere(L: number, T: number): ModeChaudiere {
  if (L >= (CHAUDIERE.bout + CHAUDIERE.capotCourt + 1.5) * T) return 'longue'
  return L < CHAUDIERE.seuilCompacte * T ? 'compacte' : 'courte'
}

/** Ce qui termine chaque bout d'une LONGUE rampe : 0 le mur (elle y
 *  plonge), 1 un capot, 2 l'arrivée de courant (boîtier, câble, plaque).
 *  L'arrivée va au bout positif, sauf si un bout est déjà dans un mur :
 *  le courant vient alors de là. JUMEAU de finChaudiere dans le shader. */
export function finsChaudiere(bouts: number): { neg: 0 | 1 | 2; pos: 0 | 1 | 2 } {
  const murNeg = (bouts & BOUT_MUR_NEG) !== 0
  const murPos = (bouts & BOUT_MUR_POS) !== 0
  return { neg: murNeg ? 0 : 1, pos: murPos ? 0 : murNeg ? 1 : 2 }
}

/** Les joints d'une longue rampe, centrés, à l'écart des bouts. */
export function jointsChaudiere(L: number, T: number): number[] {
  if (modeChaudiere(L, T) !== 'longue') return []
  const libre = L / 2 - (CHAUDIERE.bout + 0.05 + CHAUDIERE.jointDemi) * T
  const out: number[] = []
  const n = Math.floor(libre / CHAUDIERE.pas)
  for (let k = -n; k <= n; k++) out.push(k * CHAUDIERE.pas)
  return out
}

/** Les pièces pleines de la chaudière (voir Piece) : leur union est sa
 *  forme, ce qui arrête l'eau et le faisceau. */
export function piecesChaudiere(L: number, T: number, bouts = 0): Piece[] {
  const C = CHAUDIERE
  const mode = modeChaudiere(L, T)
  if (mode === 'compacte') {
    const c = Math.min(L, T)
    // la compacte est un disque ; le brûleur, un carré
    return c >= C.compacteMin ? [[-c / 2, c / 2, c / 2, c / 2]] : [[-c / 2, c / 2, c / 2]]
  }
  const deux = (de: number, a: number, e: number, out: Piece[], neg: boolean, pos: boolean): void => {
    if (pos) out.push([L / 2 - a * T, L / 2 - de * T, e * T])
    if (neg) out.push([-L / 2 + de * T, -L / 2 + a * T, e * T])
  }
  if (mode === 'courte') {
    const out: Piece[] = [[-L / 2 + C.capotCourtCapot[0] * T, L / 2 - C.capotCourtCapot[0] * T, C.corps * T]]
    for (const [de, a, e] of [C.capotCourtCapot, C.capotCourtChanfrein]) deux(de, a, e, out, true, true)
    return out
  }
  const fin = finsChaudiere(bouts)
  // le carter file jusqu'au bord au mur, jusque sous le capot sinon
  const retrait = (f: number): number => (f === 0 ? 0 : f === 1 ? C.capotCourtCapot[0] : C.capot[0]) * T
  const out: Piece[] = [[-L / 2 + retrait(fin.neg), L / 2 - retrait(fin.pos), C.corps * T]]
  for (const [de, a, e] of [C.capot, C.chanfrein, C.boitier, C.cable, C.plaque]) {
    deux(de, a, e, out, fin.neg === 2, fin.pos === 2)
  }
  for (const [de, a, e] of [C.capotCourtCapot, C.capotCourtChanfrein]) deux(de, a, e, out, fin.neg === 1, fin.pos === 1)
  for (const j of jointsChaudiere(L, T)) {
    out.push([Math.max(-L / 2, j - C.brideJoint * T), Math.min(L / 2, j + C.brideJoint * T), T / 2])
  }
  return out
}

// ---- Le surchauffeur : ses pièces -------------------------------------------

/** Les proportions des images du surchauffeur — une BORNE À VAPEUR SOUS
 *  VERRE (tools/images/chaudiere_atlas.py, moitié basse) —, en fraction de
 *  l'ÉPAISSEUR T du bloc : la tête d'acier en fait toute la largeur.
 *  Mesurées sur les images du 27/09 ; la physique et le shader les lisent
 *  telles quelles. */
export const SURCHAUFFEUR = {
  /** demi-épaisseur du tube, rails compris (la collision) : 578 px de tube
   *  pour 673 de tête */
  corps: 0.4294,
  /** longueur d'un motif de tube (trois travées de verre), répété sans miroir */
  motif: 2.6016,
  /** la bande de VERRE du tube, en demi-épaisseur (la vapeur y vit) : lignes
   *  113..600 sur 717 */
  verre: 0.2913,
  /** la TÊTE (un bout) : sa longueur (image) ; le tube s'arrête sous sa bride */
  bout: 1.1055,
  finCorps: 1.08,
  /** les pièces de la tête, comptées depuis le bout du bloc : [de, à, demi] */
  couvercle: [0, 0.1397, 0.26],
  tambourA: [0.1397, 0.63, 0.43],
  tambourB: [0.63, 0.7786, 0.5],
  tambourC: [0.7786, 0.8529, 0.43],
  bride: [0.8529, 1.0609, 0.45],
  /** la PLAQUE qui ferme le tube d'une borne courte, à l'autre bout */
  plaque: [0, 0.12, 0.45],
  /** le voyant dans l'image de la tête (fractions du cadre) */
  voyantX: 0.7056,
  voyantY: 0.3848,
  /** sous ce rapport L / T, le surchauffeur est un DÔME rond */
  seuilDome: 1.6,
  /** le dôme : rayon de son anneau (la collision) et de son verre (le
   *  tourbillon), en part du côté du cadre */
  rayonDome: 0.4545,
  rayonVerre: 0.3394,
} as const

/** Les cadres du surchauffeur dans chaudiere-atlas.webp (moitié basse) —
 *  JUMEAUX de tools/images/chaudiere_atlas.py. */
export const SURCHAUFFEUR_ATLAS = {
  corps: [0, 1036, 1024, 338],
  bout: [0, 1384, 453, 410],
  dome: [463, 1384, 400, 400],
  // la TRANCHE de la borne, pour le relief 2.5D (FLANC_PIECES)
  flanc: [16, 1926, 992, 120],
} as const

/** LE RIDEAU LAMELLAIRE : une porte de chambre froide à lanières de PVC
 *  givré, tendue entre deux MONTANTS (docs/assets-ia.md §32). Ses lanières
 *  et ses montants sont vus de FACE : relief allumé, ils habillent la
 *  TRANCHE du bloc, et son dessus est le rail vu d'en haut (RIDEAU_DESSUS).
 *  Relief éteint — pas de tranche —, ils restent sur le dessus. Sa physique
 *  reste le BLOC ENTIER — un filtre troué laisserait passer ce que sa règle
 *  arrête ; seul le dessin change. Les proportions sont MESURÉES sur les
 *  images (tools/images/filtres_atlas.py), en fractions de l'épaisseur T :
 *  · montant : sa largeur — sa hauteur est tout T ;
 *  · haut / bas : où tombent le rail et le bas du seuil sur le montant
 *    (lignes 116 et 1466 d'un poteau de 19 à 1487) : le tronçon occupe
 *    cette bande, et ses rails s'y raccordent à ceux du montant ;
 *  · pince / finLaniere : où la lanière sort de sa pince et où elle
 *    s'arrête, en fractions de la hauteur du TRONÇON (lignes 111 et 832
 *    sur 1..876) — seule cette partie s'écarte, le rail et le seuil ne
 *    bougent pas. */
export const RIDEAU = {
  montant: 332 / 1468,
  haut: (116 - 19) / 1468,
  bas: (1466 - 19) / 1468,
  lanieres: 8,
  pince: 110 / 875,
  finLaniere: 831 / 875,
  /** le FÛT du poteau dans l'image du montant (fractions de sa largeur) :
   *  ce que montre le BOUT du rideau, sur la tranche de son petit côté */
  fut: [0.36, 0.76],
} as const

/** LE DESSUS DU RIDEAU (27/11), relief allumé : le rail vu d'EN HAUT
 *  (tools/images/blender/rideau_dessus.py, dont ce sont les JUMEAUX). En
 *  travers du bloc, en fractions de T depuis chaque face : un longeron, une
 *  FENTE — vide dans l'image : le shader y peint le noir du dessous, et la
 *  lanière que la glace pousse y paraît —, puis le rail que coiffent les
 *  lanières repliées. `fente` : ses deux bords, du longeron vers le rail. */
export const RIDEAU_DESSUS = {
  longeron: 0.17,
  fente: [0.2, 0.365],
  rail: [0.4, 0.6],
} as const

/** LE DESSUS TEL QU'IL EST PEINT EN JEU (03/12) : les mêmes pièces, en
 *  fractions de T depuis chaque face, mais le rail ÉLARGI. Aux proportions
 *  de l'image, le rail clair ne tient qu'un cinquième de l'épaisseur, entre
 *  deux longerons sombres qui se fondent dans le sol : « le dessus c'est pas
 *  terrible, c'est trop fin, on voit pas bien » (le concepteur). Le shader
 *  étire donc le rail (0,4–0,6 de l'image → 0,3–0,7 à l'écran), resserre les
 *  longerons (0,17 → 0,12) et garde la fente entre les deux : l'image ne
 *  change pas, seule sa répartition en travers. */
export const RIDEAU_DESSUS_VU = {
  longeron: 0.12,
  rail: [0.3, 0.7],
} as const

/** L'ATLAS DES FILTRES (filtres-atlas.webp, 1024 × 2048) : la grille de
 *  l'évent en haut — une tuile de 960 bordée de 32 px de sa propre
 *  répétition —, le rideau en bas : de face (corps, montant) et d'en haut
 *  (dessus, chapeau). Les cadres de filtres_atlas.py. */
export const FILTRES_ATLAS = {
  taille: 1024,
  hauteur: 2048,
  grille: [0, 0, 1024, 1024],
  margeGrille: 32,
  corps: [0, 1034, 880, 440],
  montant: [0, 1484, 108, 478],
  // le DESSUS : une période de huit lanières, bordée de `margeDessus` px
  // de sa propre répétition le long du rail ; et le chapeau d'un montant
  dessus: [128, 1494, 880, 266],
  margeDessus: 8,
  chapeau: [128, 1770, 60, 266],
} as const

/** L'ÉLARGISSEMENT des lanières. Aux proportions de l'image, une lanière
 *  fait 0,3 fois sa hauteur pendante : sur un rideau mince, le jeu en
 *  montrait des dizaines de 9 u — « pas assez larges par rapport à
 *  l'asset » (retour du concepteur, 27/09). Elles sont donc étirées en
 *  largeur : moins nombreuses, chacune plus lisible. */
export const RIDEAU_ELARGI = 1.8

/** Le pas d'une lanière, en fractions de T : le tronçon (880 × 440 px)
 *  couvre la bande haut..bas, chacune de ses 8 lanières y fait 110 px — et
 *  s'élargit de RIDEAU_ELARGI. */
export const RIDEAU_PAS =
  (FILTRES_ATLAS.corps[2] / RIDEAU.lanieres / FILTRES_ATLAS.corps[3]) * (RIDEAU.bas - RIDEAU.haut) * RIDEAU_ELARGI

/** LA DISPOSITION d'un rideau de longueur L et d'épaisseur T (L ≥ T : la
 *  longueur est le grand côté) : un montant à chaque bout, et entre eux un
 *  nombre ENTIER de lanières, au pas mesuré à peine étiré — une lanière
 *  coupée par un montant se lirait comme un raccord raté. Au moins une :
 *  un rideau carré en garde une. JUMEAU de rideauDispo dans le shader. */
export function dispositionRideau(L: number, T: number): { montant: number; n: number; pas: number } {
  const montant = RIDEAU.montant * T
  const reste = L - 2 * montant
  const n = Math.max(1, Math.floor(reste / (RIDEAU_PAS * T) + 0.5))
  return { montant, n, pas: reste / n }
}

/** LE DESSIN SELON LA PLACE :
 *  · DÔME (moins de 1,6) : le dôme de verre rond, au centre ;
 *  · COURTE : une tête à un bout, une plaque ferme l'autre ;
 *  · LONGUE (deux têtes et un demi-T de tube) : une tête à chaque bout.
 *  Contre un mur, la tête reste : une borne sous pression ne plonge pas
 *  (conduite.ts, boutsEnMur rend 0 pour elle). */
export type ModeSurchauffeur = 'dome' | 'courte' | 'longue'
export function modeSurchauffeur(L: number, T: number): ModeSurchauffeur {
  if (L >= (2 * SURCHAUFFEUR.bout + 0.5) * T) return 'longue'
  return L < SURCHAUFFEUR.seuilDome * T ? 'dome' : 'courte'
}

/** Ce qui termine chaque bout : 0 le mur, 1 une plaque, 2 une tête. Une
 *  courte a UNE tête : au bout positif, sauf si ce bout est dans un mur —
 *  elle passe alors à l'autre. JUMEAU de finSurch dans le shader. */
export function finsSurchauffeur(L: number, T: number, bouts: number): { neg: 0 | 1 | 2; pos: 0 | 1 | 2 } {
  const murNeg = (bouts & BOUT_MUR_NEG) !== 0
  const murPos = (bouts & BOUT_MUR_POS) !== 0
  if (modeSurchauffeur(L, T) === 'longue') return { neg: murNeg ? 0 : 2, pos: murPos ? 0 : 2 }
  return { pos: murPos ? 0 : 2, neg: murNeg ? 0 : murPos ? 2 : 1 }
}

/** Les pièces pleines du surchauffeur : leur union est ce qui arrête l'eau
 *  et la glace (la vapeur, elle, frôle son rectangle : solver.ts). */
export function piecesSurchauffeur(L: number, T: number, bouts = 0): Piece[] {
  const C = SURCHAUFFEUR
  if (modeSurchauffeur(L, T) === 'dome') {
    const r = C.rayonDome * Math.min(L, T)
    return [[-r, r, r, r]]
  }
  const fin = finsSurchauffeur(L, T, bouts)
  const out: Piece[] = [[-L / 2, L / 2, C.corps * T]]
  const pose = (de: number, a: number, e: number, neg: boolean, pos: boolean): void => {
    if (pos) out.push([L / 2 - a * T, L / 2 - de * T, e * T])
    if (neg) out.push([-L / 2 + de * T, -L / 2 + a * T, e * T])
  }
  for (const [de, a, e] of [C.couvercle, C.tambourA, C.tambourB, C.tambourC, C.bride]) {
    pose(de, a, e, fin.neg === 2, fin.pos === 2)
  }
  pose(C.plaque[0], C.plaque[1], C.plaque[2], fin.neg === 1, fin.pos === 1)
  return out
}

// LES PIÈCES, UNE FOIS PAR BOÎTE. Elles ne dépendent que de (L, T, bouts),
// mais piecesContactAxe tourne dans la boucle la plus chaude du solveur
// — par particule et par sous-pas — et les recalculait chaque fois, deux
// tableaux alloués à la clé : des milliers d'objets éphémères par pas, que
// le ramasse-miettes paie en à-coups sur mobile. La boîte (copie stable
// que formePhysique donne au solveur) garde les siennes ; une boîte qui
// change de taille les recalcule. La consultation n'alloue rien.
type Fabrique = (L: number, T: number, bouts: number) => Piece[]
const piecesParBoite = new WeakMap<object, { f: Fabrique; L: number; T: number; bouts: number; pieces: Piece[] }>()
function piecesDe(b: object, f: Fabrique, L: number, T: number, bouts: number): Piece[] {
  const c = piecesParBoite.get(b)
  if (c && c.f === f && c.L === L && c.T === T && c.bouts === bouts) return c.pieces
  const pieces = f(L, T, bouts)
  piecesParBoite.set(b, { f, L, T, bouts, pieces })
  return pieces
}

function piecesContactAxe(
  x: number,
  y: number,
  fab: Fabrique,
  b: {
    minX: number
    minY: number
    maxX: number
    maxY: number
    sens?: number
    bouts?: number
    pieces?: Piece[]
  },
  out: FormeContact,
): void {
  const w = b.maxX - b.minX
  const h = b.maxY - b.minY
  const horiz = conduiteHoriz(w, h, b.sens)
  const L = horiz ? w : h
  const T = horiz ? h : w
  const px = x - (b.minX + b.maxX) / 2
  const py = y - (b.minY + b.maxY) / 2
  const s = horiz ? px : py
  const t = horiz ? py : px
  // l'union : le plus proche des rectangles l'emporte, sa normale avec
  let best = Infinity
  let ns = 0
  let nt = 1
  // les pièces précalculées de la copie physique (formePhysique) — un champ,
  // pas une recherche ; à défaut (une boîte bâtie ailleurs), le cache
  for (const pc of b.pieces ?? piecesDe(b, fab, L, T, b.bouts ?? 0)) {
    const [s0, s1, e] = pc
    // un coin arrondi : le rectangle réduit du rayon, puis la distance
    // diminuée d'autant — le disque de la chaudière compacte en est un
    const r = pc[3] ?? 0
    const cs = (s0 + s1) / 2
    const hs = (s1 - s0) / 2 - r
    const qs = Math.abs(s - cs) - hs
    const qt = Math.abs(t - 0) - (e - r)
    let d: number
    let gs: number
    let gt: number
    if (qs > 0 || qt > 0) {
      const as = Math.max(qs, 0)
      const at = Math.max(qt, 0)
      d = Math.hypot(as, at)
      gs = d > 1e-9 ? (as / d) * Math.sign(s - cs || 1) : 0
      gt = d > 1e-9 ? (at / d) * Math.sign(t || 1) : 1
    } else if (qs > qt) {
      d = qs
      gs = Math.sign(s - cs || 1)
      gt = 0
    } else {
      d = qt
      gs = 0
      gt = Math.sign(t || 1)
    }
    d -= r
    if (d < best) {
      best = d
      ns = gs
      nt = gt
    }
  }
  out.dist = best
  out.nx = horiz ? ns : nt
  out.ny = horiz ? nt : ns
}

// ---- Les nouvelles formes (repère local, boîte déjà dépivotée) -------------

// Ellipse inscrite : SDF approché classique (exact pour le cercle) — le
// gradient reste exact, seule la distance est légèrement compressée sur les
// ellipses très allongées, ce qui suffit à une bande de contact.
function disqueContactAxe(
  x: number,
  y: number,
  b: { minX: number; minY: number; maxX: number; maxY: number },
  out: FormeContact,
): void {
  const rx = Math.max(1e-6, (b.maxX - b.minX) / 2)
  const ry = Math.max(1e-6, (b.maxY - b.minY) / 2)
  const px = x - (b.minX + b.maxX) / 2
  const py = y - (b.minY + b.maxY) / 2
  const k0 = Math.hypot(px / rx, py / ry)
  if (k0 < 1e-6) {
    out.dist = -Math.min(rx, ry)
    out.nx = 0
    out.ny = 1
    return
  }
  const gx = px / (rx * rx)
  const gy = py / (ry * ry)
  const k1 = Math.hypot(gx, gy)
  out.dist = (k0 * (k0 - 1)) / k1
  out.nx = gx / k1
  out.ny = gy / k1
}

// Capsule inscrite : segment sur le grand axe, rayon = la demi-épaisseur.
function capsuleContactAxe(
  x: number,
  y: number,
  b: { minX: number; minY: number; maxX: number; maxY: number },
  out: FormeContact,
): void {
  const hx = (b.maxX - b.minX) / 2
  const hy = (b.maxY - b.minY) / 2
  const cx = (b.minX + b.maxX) / 2
  const cy = (b.minY + b.maxY) / 2
  let dx: number
  let dy: number
  let r: number
  if (hx >= hy) {
    r = hy
    const a = hx - r
    const qx = Math.min(a, Math.max(-a, x - cx))
    dx = x - cx - qx
    dy = y - cy
  } else {
    r = hx
    const a = hy - r
    const qy = Math.min(a, Math.max(-a, y - cy))
    dx = x - cx
    dy = y - cy - qy
  }
  const d = Math.hypot(dx, dy)
  out.dist = d - r
  if (d > 1e-9) {
    out.nx = dx / d
    out.ny = dy / d
  } else {
    out.nx = 0
    out.ny = 1
  }
}

// Les trois sommets du coin : p0 désigne le coin qui porte l'angle droit
// (0 bas-gauche, 1 bas-droit, 2 haut-droit, 3 haut-gauche), les deux autres
// sommets sont ses voisins — le triangle est la moitié de la boîte, coupée
// sur la diagonale. Sens trigonométrique garanti (les tests de côté comptent).
export function coinSommets(b: {
  minX: number
  minY: number
  maxX: number
  maxY: number
  p0?: number
}): [number, number, number, number, number, number] {
  const o = ((Math.round(b.p0 ?? 0) % 4) + 4) % 4
  switch (o) {
    case 1:
      return [b.maxX, b.minY, b.maxX, b.maxY, b.minX, b.minY]
    case 2:
      return [b.maxX, b.maxY, b.minX, b.maxY, b.maxX, b.minY]
    case 3:
      return [b.minX, b.maxY, b.minX, b.minY, b.maxX, b.maxY]
    default:
      return [b.minX, b.minY, b.maxX, b.minY, b.minX, b.maxY]
  }
}

function coinContactAxe(
  x: number,
  y: number,
  b: { minX: number; minY: number; maxX: number; maxY: number; p0?: number },
  out: FormeContact,
): void {
  const [ax, ay, bx, by, cx, cy] = coinSommets(b)
  // dedans : à gauche des trois arêtes (sommets en sens trigonométrique)
  const inside =
    (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= 0 &&
    (cx - bx) * (y - by) - (cy - by) * (x - bx) >= 0 &&
    (ax - cx) * (y - cy) - (ay - cy) * (x - cx) >= 0
  // point le plus proche sur les trois arêtes
  let best = Infinity
  let qx = ax
  let qy = ay
  const arete = (x0: number, y0: number, x1: number, y1: number): void => {
    const ex = x1 - x0
    const ey = y1 - y0
    const t = Math.min(
      1,
      Math.max(0, ((x - x0) * ex + (y - y0) * ey) / (ex * ex + ey * ey || 1)),
    )
    const px = x0 + t * ex
    const py = y0 + t * ey
    const d2 = (x - px) * (x - px) + (y - py) * (y - py)
    if (d2 < best) {
      best = d2
      qx = px
      qy = py
    }
  }
  arete(ax, ay, bx, by)
  arete(bx, by, cx, cy)
  arete(cx, cy, ax, ay)
  const d = Math.sqrt(best)
  out.dist = inside ? -d : d
  if (d > 1e-9) {
    const s = inside ? -1 : 1
    out.nx = (s * (x - qx)) / d
    out.ny = (s * (y - qy)) / d
  } else {
    out.nx = 0
    out.ny = 1
  }
}

/** L'étendue angulaire de l'EFFILAGE d'un bout en pointe : la griffe se
 *  resserre sur ce dernier segment d'angle avant de mourir à ±ouverture. */
export function arcTaper(rm: number, ht: number, ouverture: number): number {
  return Math.min(ouverture * 0.7, Math.max(0.12, (2.2 * ht) / rm))
}

/** L'arc en géométrie UNITAIRE (rayon extérieur 1) + les ÉCHELLES qui le
 *  font remplir la boîte : la boîte est la boîte englobante EXACTE de
 *  l'arc — étiré en ellipse s'il le faut, comme le disque. Fini la moitié
 *  de boîte vide au-dessus d'un demi-anneau (signalé : les coins de la
 *  boîte collent désormais à l'arc, petit ou grand).
 *
 *  Les BOUTS comptent dans ce calcul : la calotte ronde déborde le plan de
 *  coupe, la coupe franche s'arrête net, la griffe meurt sur le rayon
 *  médian — trois silhouettes, trois boîtes. Changer de bout resserre donc
 *  la boîte sur ce qu'on voit, sans marge morte (signalé). */
export function arcRayons(b: {
  minX: number
  minY: number
  maxX: number
  maxY: number
  p0?: number
  p1?: number
  p2?: number
}): {
  rm: number
  ht: number
  ouverture: number
  taper: number
  bout: number
  cu: number
  sx: number
  sy: number
} {
  const t = Math.min(1, Math.max(0.08, b.p0 ?? ARC_EPAISSEUR_DEFAUT))
  const ouverture =
    (Math.min(180, Math.max(15, b.p1 ?? ARC_OUVERTURE_DEFAUT)) * Math.PI) / 180
  const bout = Math.min(2, Math.max(0, Math.round(b.p2 ?? ARC_BOUT_ROND)))
  const rm = 1 - t / 2
  const ht = t / 2
  const ri = Math.max(0, rm - ht) // le rayon intérieur (l'extérieur vaut 1)
  const taper = arcTaper(rm, ht, ouverture)
  // la boîte englobante de l'arc unitaire : [xmin..1] × [-ymax..ymax] — le
  // bord DROIT est toujours le rayon extérieur (l'arc passe par θ = 0)
  // un anneau COMPLET n'a pas de bouts : quelle que soit la finition, sa
  // boîte est celle de l'anneau (le champ signé fait le même choix)
  const coupe = ouverture < Math.PI - 1e-4
  let xmin: number
  let ymax: number
  if (bout === ARC_BOUT_DROIT && coupe) {
    // secteur d'anneau : les extrêmes sont sur la coupe (ou sur l'anneau
    // lui-même quand il franchit un quart de tour)
    const c = Math.cos(ouverture)
    xmin = c < 0 ? c : ri * c
    ymax = ouverture >= Math.PI / 2 ? 1 : Math.sin(ouverture)
  } else if (bout === ARC_BOUT_POINTE && coupe) {
    // griffe à tranchants droits : le corps va jusqu'à φ, la pointe est un
    // SOMMET — des bords droits n'ont d'extrêmes qu'aux sommets
    const phi = ouverture - taper
    const c = Math.cos(phi)
    xmin = Math.min(c < 0 ? c : ri * c, rm * Math.cos(ouverture))
    ymax = Math.max(
      phi >= Math.PI / 2 ? 1 : Math.sin(phi),
      rm * Math.sin(ouverture),
    )
  } else {
    xmin = rm * Math.cos(ouverture) - ht // la calotte déborde toujours
    ymax = ouverture < Math.PI / 2 ? rm * Math.sin(ouverture) + ht : 1
  }
  return {
    rm,
    ht,
    ouverture,
    taper,
    bout,
    cu: (xmin + 1) / 2, // centre x de cette boîte unitaire
    sx: Math.max(1e-6, (b.maxX - b.minX) / (1 - xmin)),
    sy: Math.max(1e-6, (b.maxY - b.minY) / (2 * ymax)),
  }
}

type ArcBoite = {
  minX: number
  minY: number
  maxX: number
  maxY: number
  p0?: number
  p1?: number
  p2?: number
}

/** Ce qu'un arc a de FIXE, calculé une fois par boîte. Le solveur interroge
 *  la même boîte pour chaque particule, à chaque pas, et refaisait à chaque
 *  fois les cosinus de l'ouverture et un objet neuf. Le champ des arcs pesait
 *  un tiers du pas de calcul dans les salles qui en sont faites (mesuré le
 *  24/12/2026 sur « AH crop circle »). La boîte peut bouger ou changer de réglage (l'éditeur, un
 *  mobile) : ses sept nombres sont relus, le moindre écart refait le calcul.
 *  Les valeurs sont celles d'arcRayons au bit près : la physique, et donc les
 *  parties rejouées, n'en savent rien. */
interface ArcFixe {
  minX: number
  minY: number
  maxX: number
  maxY: number
  p0: number | undefined
  p1: number | undefined
  p2: number | undefined
  rm: number
  ht: number
  ouverture: number
  bout: number
  cu: number
  sx: number
  sy: number
  cosO: number
  sinO: number
  phi: number // la fin du corps d'une griffe
  cosPhi: number
  sinPhi: number
  creux: number // le rayon où aucun morceau de l'arc n'entre
}
const arcParBoite = new WeakMap<object, ArcFixe>()
function arcFixe(b: ArcBoite): ArcFixe {
  const c = arcParBoite.get(b)
  if (
    c &&
    c.minX === b.minX &&
    c.minY === b.minY &&
    c.maxX === b.maxX &&
    c.maxY === b.maxY &&
    c.p0 === b.p0 &&
    c.p1 === b.p1 &&
    c.p2 === b.p2
  )
    return c
  const { rm, ht, ouverture, taper, bout, cu, sx, sy } = arcRayons(b)
  const phi = ouverture - taper
  // le creux : le rayon intérieur, sauf pour une griffe, dont le tranchant
  // DROIT coupe la corde et passe un peu en dessous
  let creux = Math.max(0, rm - ht)
  if (bout === ARC_BOUT_POINTE) {
    const ix = creux * Math.cos(phi)
    const iy = creux * Math.sin(phi)
    const ex = rm * Math.cos(ouverture) - ix
    const ey = rm * Math.sin(ouverture) - iy
    const t = Math.min(1, Math.max(0, -(ix * ex + iy * ey) / (ex * ex + ey * ey || 1)))
    creux = Math.min(creux, Math.hypot(ix + t * ex, iy + t * ey))
  }
  const neuf: ArcFixe = {
    minX: b.minX,
    minY: b.minY,
    maxX: b.maxX,
    maxY: b.maxY,
    p0: b.p0,
    p1: b.p1,
    p2: b.p2,
    rm,
    ht,
    ouverture,
    bout,
    cu,
    sx,
    sy,
    cosO: Math.cos(ouverture),
    sinO: Math.sin(ouverture),
    phi,
    cosPhi: Math.cos(phi),
    sinPhi: Math.sin(phi),
    creux,
  }
  arcParBoite.set(b, neuf)
  return neuf
}

// Arc d'anneau : bande radiale sur ±ouverture autour de +x (la rotation de
// la boîte oriente l'arc), et des BOUTS au choix (p2) — calotte ronde,
// coupe franche à 90° de la courbe, ou griffe en pointe. Évalué en espace
// UNITAIRE puis remis à l'échelle de la boîte — même approche (et même
// approximation de distance) que l'ellipse : le gradient est exact, la
// distance légèrement compressée sur les arcs très étirés. La boîte reste
// celle des bouts RONDS quel que soit p2 : changer de bout ne déplace ni ne
// remet à l'échelle l'arc — les bouts droits et pointus vivent un cheveu en
// retrait des coins.
function arcContactAxe(
  x: number,
  y: number,
  b: ArcBoite,
  out: FormeContact,
): void {
  const { rm, ht, ouverture, bout, cu, sx, sy, cosO, sinO, phi, cosPhi, sinPhi } = arcFixe(b)
  const qx = (x - (b.minX + b.maxX) / 2) / sx + cu
  const qy = (y - (b.minY + b.maxY) / 2) / sy
  const L = Math.hypot(qx, qy)
  const th = Math.atan2(qy, qx)
  // pli de symétrie : on travaille sur |angle|, le signe déplie la normale
  const a = Math.abs(th)
  const sg = th >= 0 ? 1 : -1
  const ri = Math.max(0, rm - ht)
  const ro = rm + ht
  let dU: number
  let nx: number
  let ny: number
  const radiale = (): void => {
    const dr = L - rm
    dU = Math.abs(dr) - ht
    if (L > 1e-9) {
      const sgn = dr >= 0 ? 1 : -1
      nx = (sgn * qx) / L
      ny = (sgn * qy) / L
    } else {
      nx = 0
      ny = 1
    }
  }
  nx = 0
  ny = 1
  dU = 0
  // un anneau COMPLET (ouverture pleine) n'a pas de bouts : les couper
  // laisserait une fente d'épaisseur nulle — un cheveu clair en travers
  const coupe = ouverture < Math.PI - 1e-4
  if (bout === ARC_BOUT_DROIT && coupe) {
    if (a <= ouverture) {
      radiale()
      // la coupe : distance signée au plan radial de l'extrémité (≤ 0 ici) —
      // l'intersection avec la bande donne la coupe franche à 90°
      const scut = L * Math.sin(a - ouverture)
      if (scut > dU) {
        dU = scut
        nx = -sinO
        ny = cosO * sg
      }
    } else {
      // au-delà de la coupe : le plus proche est le SEGMENT de coupe (ri→ro)
      const t = Math.min(ro, Math.max(ri, qx * cosO + Math.abs(qy) * sinO))
      const dx = qx - t * cosO
      const dy = Math.abs(qy) - t * sinO
      const d = Math.hypot(dx, dy)
      dU = d
      if (d > 1e-9) {
        nx = dx / d
        ny = (dy / d) * sg
      }
    }
  } else if (bout === ARC_BOUT_POINTE && coupe) {
    // La GRIFFE : le corps de l'anneau court jusqu'à φ, puis DEUX TRANCHANTS
    // DROITS se rejoignent en une pointe posée sur le rayon médian. Des
    // bords droits, c'est une boîte englobante exacte (les extrêmes sont aux
    // sommets) — et la distance se lit sur les quatre morceaux de bord d'un
    // seul tenant : aucune couture, donc aucun trait clair en travers.
    const px = ro * cosPhi // le bout de l'arc extérieur
    const py = ro * sinPhi
    const ix = ri * cosPhi // celui de l'arc intérieur
    const iy = ri * sinPhi
    const tx = rm * cosO // la pointe
    const ty = rm * sinO
    const ax = qx
    const ay = Math.abs(qy)
    let bd2 = Infinity
    let bx = 0
    let by = 0
    const cand = (cx2: number, cy2: number): void => {
      const d2 = (ax - cx2) * (ax - cx2) + (ay - cy2) * (ay - cy2)
      if (d2 < bd2) {
        bd2 = d2
        bx = cx2
        by = cy2
      }
    }
    const seg = (x0: number, y0: number, x1: number, y1: number): void => {
      const ex = x1 - x0
      const ey = y1 - y0
      const t = Math.min(
        1,
        Math.max(0, ((ax - x0) * ex + (ay - y0) * ey) / (ex * ex + ey * ey || 1)),
      )
      cand(x0 + t * ex, y0 + t * ey)
    }
    if (a <= phi) {
      // sous le corps de l'anneau : les deux arcs se projettent radialement
      const ux = L > 1e-9 ? ax / L : 1
      const uy = L > 1e-9 ? ay / L : 0
      cand(ro * ux, ro * uy)
      cand(ri * ux, ri * uy)
    } else {
      cand(px, py)
      cand(ix, iy)
    }
    seg(px, py, tx, ty)
    seg(tx, ty, ix, iy)
    const c1 = (tx - px) * (ay - py) - (ty - py) * (ax - px)
    const c2 = (ix - tx) * (ay - ty) - (iy - ty) * (ax - tx)
    const c3 = (px - ix) * (ay - iy) - (py - iy) * (ax - ix)
    const griffe = !(
      (c1 < 0 || c2 < 0 || c3 < 0) &&
      (c1 > 0 || c2 > 0 || c3 > 0)
    )
    const dedans = (a <= phi && L >= ri && L <= ro) || griffe
    const d = Math.sqrt(bd2)
    dU = dedans ? -d : d
    if (d > 1e-9) {
      const s = dedans ? -1 : 1
      nx = (s * (ax - bx)) / d
      ny = (s * (ay - by) * sg) / d
    }
  } else if (a <= ouverture) {
    radiale()
  } else {
    // bouts RONDS (l'historique) : la calotte au bout du rayon médian
    const dx = qx - rm * cosO
    const dy = qy - rm * (th >= 0 ? sinO : -sinO)
    const d = Math.hypot(dx, dy)
    dU = d - ht
    if (d > 1e-9) {
      nx = dx / d
      ny = dy / d
    }
  }
  // retour au monde : gradient transformé par l'inverse des échelles
  const gx = nx / sx
  const gy = ny / sy
  const gl = Math.hypot(gx, gy) || 1e-9
  out.dist = dU / gl
  out.nx = gx / gl
  out.ny = gy / gl
}


// ——— LA COQUE : le champ de distance ————————————————————————————————
//
// Un OCTOGONE creux : l'intersection de la boîte et des quatre plans
// diagonaux, moins le même octogone rentré d'une épaisseur, moins les
// fentes des côtés ouverts. Tout en une seule forme — pas d'assemblage.

const boxSdf = (px: number, py: number, hx: number, hy: number): number => {
  const qx = Math.abs(px) - hx
  const qy = Math.abs(py) - hy
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0)
  )
}

const octoSdf = (
  px: number,
  py: number,
  hx: number,
  hy: number,
  c: number,
): number => {
  const d = boxSdf(px, py, hx, hy)
  if (c <= 0) return d
  // le pan coupé : la demi-distance au plan x + y = hx + hy − c
  const diag = (Math.abs(px) + Math.abs(py) - (hx + hy - c)) * Math.SQRT1_2
  return Math.max(d, diag)
}

/** Le SDF d'une coque, en coordonnées LOCALES (centre à l'origine). */
export function coqueSdfLocal(
  px: number,
  py: number,
  hx: number,
  hy: number,
  r: { cotes: number; chanfrein: number; ep: number; porte: number },
): number {
  const petit = Math.min(hx, hy)
  const c = Math.max(0, Math.min(petit * 0.9, r.chanfrein * petit))
  const t = Math.max(1, Math.min(petit, r.ep))
  let d = octoSdf(px, py, hx, hy, c)
  // le creux : le même octogone rentré d'une épaisseur (les plans
  // diagonaux reculent de t le long de leur normale, soit t·√2 sur x + y)
  const hix = hx - t
  const hiy = hy - t
  if (hix > 0 && hiy > 0) {
    const ci = Math.max(0, c - t * (Math.SQRT2 - 1))
    d = Math.max(d, -octoSdf(px, py, hix, hiy, ci))
  }
  // LES PORTES : une fente centrée par côté ouvert, qui traverse la paroi
  if (r.cotes && r.porte > 0) {
    const demi = r.porte / 2
    // La fente est aussi PROFONDE que large. Une soustraction de champs ne
    // donne qu'une distance MINORÉE : creuser au ras de la paroi ferait
    // annoncer, en plein milieu d'une porte, un dégagement de quelques
    // unités — et la validation de traversée (marge du corps : 40 u) la
    // déclarerait bouchée. Profonde, la porte annonce sa vraie largeur.
    const prof = t + demi
    if (r.cotes & COQUE_NORD)
      d = Math.max(d, -boxSdf(px, py - hy, demi, prof))
    if (r.cotes & COQUE_SUD) d = Math.max(d, -boxSdf(px, py + hy, demi, prof))
    if (r.cotes & COQUE_EST) d = Math.max(d, -boxSdf(px - hx, py, prof, demi))
    if (r.cotes & COQUE_OUEST) d = Math.max(d, -boxSdf(px + hx, py, prof, demi))
  }
  return d
}

function coqueContactAxe(
  x: number,
  y: number,
  b: FormeBox,
  out: FormeContact,
): void {
  const cx = (b.minX + b.maxX) / 2
  const cy = (b.minY + b.maxY) / 2
  const hx = Math.max(1e-6, (b.maxX - b.minX) / 2)
  const hy = Math.max(1e-6, (b.maxY - b.minY) / 2)
  const r = coqueUnpack(b)
  const px = x - cx
  const py = y - cy
  out.dist = coqueSdfLocal(px, py, hx, hy, r)
  // le gradient par différences centrées : la coque est faite de max() et
  // de plans, son champ est régulier partout sauf sur les arêtes — un pas
  // d'une demi-unité suffit, et la normale reste unitaire
  const h = 0.5
  const gx =
    coqueSdfLocal(px + h, py, hx, hy, r) - coqueSdfLocal(px - h, py, hx, hy, r)
  const gy =
    coqueSdfLocal(px, py + h, hx, hy, r) - coqueSdfLocal(px, py - h, hx, hy, r)
  const g = Math.hypot(gx, gy)
  if (g > 1e-9) {
    out.nx = gx / g
    out.ny = gy / g
  } else {
    out.nx = 0
    out.ny = 1
  }
}

/** LE POINT EST-IL AU FOND DU CREUX D'UNE COQUE, à plus de `marge` de toute
 *  paroi ? Le rejet rapide que la boîte englobante ne sait pas faire.
 *
 *  POURQUOI. Une coque est une pièce : sa boîte englobante, c'est la pièce
 *  ENTIÈRE. Le rejet par boîte (horsBoite) laissait donc passer chaque
 *  goutte qui s'y trouve, et chacune payait le champ complet — cinq
 *  évaluations (la distance, puis quatre pour le gradient), chacune avec
 *  deux octogones et les fentes des portes : 0,4 à 0,9 µs, contre 0,05 pour
 *  un rectangle. MESURÉ dans la rotonde, où le corps vit DANS les coques
 *  (900 gouttes, moteur WASM branché) : un pas physique à ~4,5 ms contre
 *  ~1,5 ms dans une salle — et comme la
 *  boucle abandonne le temps qu'elle n'a pas pu simuler dans son budget, le
 *  hub tournait au RALENTI sur une machine juste, là où les salles
 *  tenaient la cadence.
 *
 *  POURQUOI C'EST EXACT, et pas une approximation. Le champ de la coque est
 *  un max() : max(octogone, −creux, −fentes). Il vaut donc AU MOINS
 *  −creux. Si −creux dépasse la marge, le champ complet la dépasse aussi,
 *  et l'appelant n'en aurait rien fait (contact, bande, aura : tous se
 *  taisent au-delà de leur marge). La coupe, appliquée ensuite, ne peut
 *  qu'augmenter la distance. Rien ne change dans le résultat — seulement
 *  ce qu'on évite de calculer. */
export function creuxDeCoque(
  b: FormeBox,
  x: number,
  y: number,
  marge: number,
): boolean {
  if (b.forme !== FORME_COQUE) return false
  const cx = (b.minX + b.maxX) / 2
  const cy = (b.minY + b.maxY) / 2
  const hx = Math.max(1e-6, (b.maxX - b.minX) / 2)
  const hy = Math.max(1e-6, (b.maxY - b.minY) / 2)
  let px = x - cx
  let py = y - cy
  // le même repère local que formeContact : la rotation inverse
  if (b.angle) {
    const rad = (b.angle * Math.PI) / 180
    const ca = Math.cos(rad)
    const sa = Math.sin(rad)
    const lx = px * ca + py * sa
    py = -px * sa + py * ca
    px = lx
  }
  const r = coqueUnpack(b)
  const petit = Math.min(hx, hy)
  const c = Math.max(0, Math.min(petit * 0.9, r.chanfrein * petit))
  const t = Math.max(1, Math.min(petit, r.ep))
  const hix = hx - t
  const hiy = hy - t
  // pleine (épaisse au point de se refermer) : pas de creux où se cacher
  if (hix <= 0 || hiy <= 0) return false
  const ci = Math.max(0, c - t * (Math.SQRT2 - 1))
  return -octoSdf(px, py, hix, hiy, ci) > marge
}

/** LE CREUX D'UN ARC, et ses coins : le point est-il à plus de `marge` de la
 *  bande, à en juger par son seul rayon ? Un demi-anneau occupe une petite
 *  part de sa boîte, et une salle en arcs concentriques les emboîte tous :
 *  chaque goutte payait l'angle et la distance complète pour des arcs dont
 *  elle est loin.
 *
 *  POURQUOI C'EST EXACT. Tout l'arc, bouts compris, tient entre `creux` et
 *  le rayon extérieur : la distance unitaire vaut au moins l'écart à cette
 *  couronne, et le retour au monde la multiplie par au moins la plus petite
 *  des deux échelles. Au-delà de la marge, l'appelant n'en aurait rien fait
 *  (même contrat que creuxDeCoque). Un cheveu de garde couvre l'arrondi. */
export function horsCouronneArc(
  b: FormeBox,
  x: number,
  y: number,
  marge: number,
): boolean {
  if (b.forme !== FORME_ARC) return false
  const a = arcFixe(b)
  let px = x - (b.minX + b.maxX) / 2
  let py = y - (b.minY + b.maxY) / 2
  if (b.angle) {
    const rad = (b.angle * Math.PI) / 180
    const ca = Math.cos(rad)
    const sa = Math.sin(rad)
    const lx = px * ca + py * sa
    py = -px * sa + py * ca
    px = lx
  }
  const qx = px / a.sx + a.cu
  const qy = py / a.sy
  const l2 = qx * qx + qy * qy
  const m = marge / Math.min(a.sx, a.sy) + 1e-6
  const ro = a.rm + a.ht + m
  const ri = a.creux - m
  return l2 > ro * ro || (ri > 0 && l2 < ri * ri)
}

/** LES MORCEAUX d'une coque, en polygones MONDE : de quoi la TRACER (à
 * l'éditeur) sans repasser par le champ. Huit pans au plus — quatre côtés
 * coupés par leur porte, quatre chanfreins — chacun un quadrilatère. */
export function coquePieces(b: FormeBox): { x: number; y: number }[][] {
  const cx = (b.minX + b.maxX) / 2
  const cy = (b.minY + b.maxY) / 2
  const hx = Math.max(1e-6, (b.maxX - b.minX) / 2)
  const hy = Math.max(1e-6, (b.maxY - b.minY) / 2)
  const r = coqueUnpack(b)
  const petit = Math.min(hx, hy)
  const c = Math.max(0, Math.min(petit * 0.9, r.chanfrein * petit))
  const t = Math.max(1, Math.min(petit, r.ep))
  const ci = Math.max(0, c - t * (Math.SQRT2 - 1))
  const rad = ((b.angle ?? 0) * Math.PI) / 180
  const ca = Math.cos(rad)
  const sa = Math.sin(rad)
  const monde = (px: number, py: number): { x: number; y: number } => ({
    x: cx + px * ca - py * sa,
    y: cy + px * sa + py * ca,
  })
  const out: { x: number; y: number }[][] = []
  const quad = (
    a: [number, number],
    b2: [number, number],
    c2: [number, number],
    d2: [number, number],
  ): void => {
    out.push([monde(...a), monde(...b2), monde(...c2), monde(...d2)])
  }
  const demi = r.cotes && r.porte > 0 ? r.porte / 2 : 0
  // les quatre côtés droits, coupés en deux par leur porte s'ils en ont une
  const cote = (ouvert: boolean, axe: 'x' | 'y', signe: number): void => {
    const long = axe === 'x' ? hx - c : hy - c
    const bornes: [number, number][] = ouvert
      ? [
          [-long, -Math.min(demi, long)],
          [Math.min(demi, long), long],
        ]
      : [[-long, long]]
    for (const [u0, u1] of bornes) {
      if (u1 - u0 < 1) continue
      const e0 = axe === 'x' ? hy : hx
      const e1 = e0 - t
      if (axe === 'x')
        quad(
          [u0, signe * e0],
          [u1, signe * e0],
          [u1, signe * e1],
          [u0, signe * e1],
        )
      else
        quad(
          [signe * e0, u0],
          [signe * e0, u1],
          [signe * e1, u1],
          [signe * e1, u0],
        )
    }
  }
  cote((r.cotes & COQUE_NORD) !== 0, 'x', 1)
  cote((r.cotes & COQUE_SUD) !== 0, 'x', -1)
  cote((r.cotes & COQUE_EST) !== 0, 'y', 1)
  cote((r.cotes & COQUE_OUEST) !== 0, 'y', -1)
  // les quatre chanfreins : la bande diagonale entre les faces
  if (c > 0.5)
    for (const [sx, sy] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ] as const) {
      quad(
        [sx * (hx - c), sy * hy],
        [sx * hx, sy * (hy - c)],
        [sx * (hx - t), sy * (hy - t - ci)],
        [sx * (hx - t - ci), sy * (hy - t)],
      )
    }
  return out
}

// ---- Le dispatch : dépivoter, résoudre en local, repivoter la normale ------

function formeContactAxe(
  x: number,
  y: number,
  b: FormeBox,
  out: FormeContact,
): void {
  switch (b.forme ?? FORME_RECT) {
    case FORME_DISQUE:
      disqueContactAxe(x, y, b, out)
      return
    case FORME_CAPSULE:
      capsuleContactAxe(x, y, b, out)
      return
    case FORME_COIN:
      coinContactAxe(x, y, b, out)
      return
    case FORME_ARC:
      arcContactAxe(x, y, b, out)
      return
    case FORME_COQUE:
      coqueContactAxe(x, y, b, out)
      return
    case FORME_CONDUITE:
      piecesContactAxe(x, y, piecesConduite, b, out)
      return
    case FORME_CHAUDIERE:
      piecesContactAxe(x, y, piecesChaudiere, b, out)
      return
    case FORME_SURCHAUFFEUR:
      piecesContactAxe(x, y, piecesSurchauffeur, b, out)
      return
    default:
      rectContactAxe(x, y, b, out)
  }
}

/** Contact signé contre n'importe quelle forme, rotation comprise — le même
 *  contrat que le boxContact historique. */
export function formeContact(
  x: number,
  y: number,
  b: FormeBox,
  out: FormeContact,
): void {
  if (b.angle) {
    const cx = (b.minX + b.maxX) / 2
    const cy = (b.minY + b.maxY) / 2
    const rad = (b.angle * Math.PI) / 180
    const ca = Math.cos(rad)
    const sa = Math.sin(rad)
    const rx = x - cx
    const ry = y - cy
    formeContactAxe(cx + rx * ca + ry * sa, cy - rx * sa + ry * ca, b, out)
    const nx = out.nx * ca - out.ny * sa
    const ny = out.nx * sa + out.ny * ca
    out.nx = nx
    out.ny = ny
  } else {
    formeContactAxe(x, y, b, out)
  }
  // la coupe se lit en MONDE, après la rotation : l'intersection prend le
  // champ le plus grand des deux, et sa normale avec
  const c = b.coupe
  if (c) {
    const d = (x - c.x) * c.nx + (y - c.y) * c.ny
    if (d > out.dist) {
      out.dist = d
      out.nx = c.nx
      out.ny = c.ny
    }
  }
}

const scratch: FormeContact = { dist: 0, nx: 0, ny: 1 }

/** Le point (x, y) est-il dans la forme ? Rectangle : le chemin rapide
 *  historique (bornes strictes) ; autres formes : le signe du SDF. */
export function dansForme(b: FormeBox, x: number, y: number): boolean {
  if (!(b.forme ?? FORME_RECT) && !b.coupe) {
    if (!b.angle) return x > b.minX && x < b.maxX && y > b.minY && y < b.maxY
    const cx = (b.minX + b.maxX) / 2
    const cy = (b.minY + b.maxY) / 2
    const rad = (b.angle * Math.PI) / 180
    const ca = Math.cos(rad)
    const sa = Math.sin(rad)
    const rx = x - cx
    const ry = y - cy
    const lx = cx + rx * ca + ry * sa
    const ly = cy - rx * sa + ry * ca
    return lx > b.minX && lx < b.maxX && ly > b.minY && ly < b.maxY
  }
  formeContact(x, y, b, scratch)
  return scratch.dist < 0
}

// ---- Le contour, pour l'éditeur (précédent : zoneOutline) ------------------

/** Le contour de la forme en coordonnées MONDE (rotation comprise) : ce que
 *  l'éditeur trace en lineTo est ce que le shader évalue en SDF. */
export function formeOutline(
  b: FormeBox,
  steps = 48,
): { x: number; y: number }[] {
  const cx = (b.minX + b.maxX) / 2
  const cy = (b.minY + b.maxY) / 2
  const pts: { x: number; y: number }[] = []
  const f = b.forme ?? FORME_RECT
  if (f === FORME_DISQUE) {
    const rx = (b.maxX - b.minX) / 2
    const ry = (b.maxY - b.minY) / 2
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 2
      pts.push({ x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) })
    }
  } else if (f === FORME_CAPSULE) {
    const hx = (b.maxX - b.minX) / 2
    const hy = (b.maxY - b.minY) / 2
    const horiz = hx >= hy
    const r = horiz ? hy : hx
    const a = (horiz ? hx : hy) - r
    const n = Math.max(6, Math.floor(steps / 2))
    // deux demi-cercles reliés : centres à ±a sur le grand axe
    for (let i = 0; i <= n; i++) {
      const t = -Math.PI / 2 + (i / n) * Math.PI
      const px = a + r * Math.cos(t)
      const py = r * Math.sin(t)
      pts.push(horiz ? { x: cx + px, y: cy + py } : { x: cx - py, y: cy + px })
    }
    for (let i = 0; i <= n; i++) {
      const t = Math.PI / 2 + (i / n) * Math.PI
      const px = -a + r * Math.cos(t)
      const py = r * Math.sin(t)
      pts.push(horiz ? { x: cx + px, y: cy + py } : { x: cx - py, y: cy + px })
    }
  } else if (f === FORME_COIN) {
    const [ax, ay, bx, by, cx2, cy2] = coinSommets(b)
    pts.push({ x: ax, y: ay }, { x: bx, y: by }, { x: cx2, y: cy2 })
  } else if (f === FORME_COQUE) {
    // la silhouette EXTÉRIEURE de la coque : l'octogone. Le creux et les
    // portes se tracent morceau par morceau (coquePieces).
    const hx = (b.maxX - b.minX) / 2
    const hy = (b.maxY - b.minY) / 2
    const { chanfrein } = coqueUnpack(b)
    const c = Math.max(0, Math.min(Math.min(hx, hy) * 0.9, chanfrein * Math.min(hx, hy)))
    for (const [sx, sy] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ] as const) {
      pts.push({ x: cx + sx * (hx - c), y: cy + sy * hy })
      pts.push({ x: cx + sx * hx, y: cy + sy * (hy - c) })
    }
    // remettre les huit sommets dans l'ordre du tour
    pts.splice(
      0,
      pts.length,
      { x: cx + hx - c, y: cy + hy },
      { x: cx - (hx - c), y: cy + hy },
      { x: cx - hx, y: cy + hy - c },
      { x: cx - hx, y: cy - (hy - c) },
      { x: cx - (hx - c), y: cy - hy },
      { x: cx + hx - c, y: cy - hy },
      { x: cx + hx, y: cy - (hy - c) },
      { x: cx + hx, y: cy + hy - c },
    )
  } else if (f === FORME_ARC) {
    const { rm, ht, ouverture, taper, bout, cu, sx, sy } = arcRayons(b)
    const monde = (ux: number, uy: number): { x: number; y: number } => ({
      x: cx + (ux - cu) * sx,
      y: cy + uy * sy,
    })
    const n = Math.max(8, Math.floor(steps / 2))
    const ro = rm + ht
    const ri = Math.max(0, rm - ht)
    // l'étendue angulaire des lisières : en pointe, elles s'arrêtent où les
    // tranchants commencent — le bout lui-même est un sommet unique
    const fin = bout === ARC_BOUT_POINTE ? ouverture - taper : ouverture
    for (let i = 0; i <= n; i++) {
      const t = -fin + (i / n) * 2 * fin
      pts.push(monde(ro * Math.cos(t), ro * Math.sin(t)))
    }
    const capN = 6
    const cap = (phi: number, depart: number): void => {
      const ex = rm * Math.cos(phi)
      const ey = rm * Math.sin(phi)
      for (let i = 1; i < capN; i++) {
        const t = depart + (i / capN) * Math.PI
        pts.push(monde(ex + ht * Math.cos(t), ey + ht * Math.sin(t)))
      }
    }
    // BOUTS : ronds — la calotte ; droits — rien (la fermeture du polygone
    // trace la coupe radiale) ; en pointe — le sommet de la griffe
    if (bout === ARC_BOUT_ROND) cap(ouverture, ouverture)
    else if (bout === ARC_BOUT_POINTE)
      pts.push(monde(rm * Math.cos(ouverture), rm * Math.sin(ouverture)))
    for (let i = n; i >= 0; i--) {
      const t = -fin + (i / n) * 2 * fin
      pts.push(monde(ri * Math.cos(t), ri * Math.sin(t)))
    }
    if (bout === ARC_BOUT_ROND) cap(-ouverture, -ouverture + Math.PI)
    else if (bout === ARC_BOUT_POINTE)
      pts.push(monde(rm * Math.cos(-ouverture), rm * Math.sin(-ouverture)))
  } else {
    pts.push(
      { x: b.minX, y: b.minY },
      { x: b.maxX, y: b.minY },
      { x: b.maxX, y: b.maxY },
      { x: b.minX, y: b.maxY },
    )
  }
  if (b.angle) {
    const rad = (b.angle * Math.PI) / 180
    const ca = Math.cos(rad)
    const sa = Math.sin(rad)
    for (const p of pts) {
      const rx = p.x - cx
      const ry = p.y - cy
      p.x = cx + rx * ca - ry * sa
      p.y = cy + rx * sa + ry * ca
    }
  }
  return pts
}
