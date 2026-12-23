// LES LUMINAIRES — le corps visible d'une lampe, cinquième façon (23/12).
//
// Quatre façons ont été retirées avant celle-ci :
//  - le CAPOT (16/11 → 03/12) : un acier sombre cerclé de clair, posé sur
//    l'eau, et pour un bandeau UNE barre de toute sa longueur. « On croit
//    que c'est des obstacles, des parois » (le concepteur, 03/12) ;
//  - RIEN (03/12 → 04/12) : la lumière seule. « Je n'aime pas non plus sans
//    les assets » (le concepteur, 04/12) ;
//  - la CLOCHE DE VERRE des lampes rondes (04/12 → 23/12) : un disque de
//    100 u cerclé, un moyeu, trois rayons. « C'est trop bizarre, on dirait des
//    éléments du décor avec lesquels on peut interagir » (le concepteur,
//    23/12) — et pour cause : ce qui est ROND ET CERCLÉ, dans ce jeu, c'est
//    ce qui sert (l'iris du sas, les vannes, les mires, les tampons) ;
//  - le NÉON COURT (quelques heures, le 23/12) : un tube de bandeau, seul,
//    pendu en pleine salle. « Je n'aime pas, le fait qu'elle flotte comme ça
//    surtout » (le concepteur) : rien ne le tenait, il n'avait pas d'ombre,
//    et il passait devant le liquide.
//
// Une lampe ronde est donc maintenant une LAMPE DE COURSIVE, choisie par le
// concepteur entre trois fixations : une platine VISSÉE sur la tôle du fond,
// son ombre de contact, et un CÂBLE qui court jusqu'à la paroi. Elle est AU
// FOND : le liquide passe devant, les sommets du relief la cachent, comme un
// décalque. Allongée, jamais ronde. (« Ronde » reste le nom de la forme : un
// POINT de lumière, qui éclaire en rond.) Où la visser, et par où passe son
// câble : poseCoursive.
//
// Un bandeau est une RANGÉE DE TUBES nus. Ce qui les sépare d'un obstacle :
//  - leur verre S'AJOUTE à ce qu'il y a dessous au lieu de le couvrir (la
//    carte de lumière de l'image, renderer.ts : LUMINAIRE_FS) : le sol et le
//    liquide se voient à travers. Il ne reste d'opaque que des culots, des
//    étriers, des haubans ;
//  - un bandeau n'est plus une ligne continue — c'est elle qui se lisait
//    comme une cloison — mais des tubes SÉPARÉS, jamais étirés.
//
// LES LAMPES ORIENTÉES (04/12, le soir). Une lampe peut n'éclairer que dans
// une direction (retombee.ts : le faisceau) — « mettre des lumières contre
// les parois comme si elles éclairaient sur le côté […] et que l'asset
// s'adapte » (le concepteur). Un tube nu ne dit pas de quel côté il éclaire :
// une lampe orientée prend donc un corps qui a un DOS et un DEVANT, tourné
// vers sa direction —
//  - ronde : une APPLIQUE, un néon court couché le long de la paroi, un
//    réflecteur sur son dos ; ce dos passe par la source (posée au ras d'une
//    paroi, elle s'y adosse), le néon est devant ;
//  - bandeau : des RÉGLETTES, les mêmes tubes doublés d'un réflecteur fin
//    sur leur dos, du côté que la direction ne regarde pas.
// Mêmes règles que leurs aînées : du verre qui s'ajoute, presque rien
// d'opaque, des pièces séparées.
//
// Ce module est pur : les tailles, la rangée d'un bandeau, la pièce et la
// pose d'une lampe de coursive et de son câble, celles d'une lampe orientée, et la règle qui dit si une lampe montre son
// corps. Les images sortent de
// tools/images/blender/lampes.py puis tools/images/lampes.py (mêmes cadres).

/** La demi-longueur du néon d'une applique (u monde), et la part de
 *  la demi-image qu'elle occupe : la marge est celle de sa lueur. */
export const DEMI_NEON = 36
export const CADRE_NEON = 0.4

/** La demi-longueur d'un tube (u monde), et sa part de la demi-image. */
export const DEMI_TUBE = 62
export const CADRE_TUBE = 0.6

/** L'entraxe visé entre deux tubes d'une rangée : un tube, puis à peu près
 *  la moitié d'un tube de vide — assez pour que la rangée ne fasse jamais
 *  une ligne. */
export const PAS_TUBES = 185

/** L'entraxe en dessous duquel on retire un tube : il reste entre deux
 *  voisins au moins un cinquième de tube. À l'arrondi seul, un bandeau de
 *  280 u portait deux tubes à 16 u l'un de l'autre — presque une barre, celle
 *  qu'on ne veut plus (le test « il reste du vide » l'a trouvé). */
export const PAS_TUBES_MIN = 2 * DEMI_TUBE * 1.2

/** La demi-largeur du quad d'une applique (carré), marge de lueur comprise. */
export const DEMI_QUAD_NEON = DEMI_NEON / CADRE_NEON

/** LA RANGÉE D'UN BANDEAU : où poser ses tubes, le long de son axe (0 : le
 *  milieu du bandeau), et à quelle échelle. Autant de tubes que la longueur
 *  en loge à l'entraxe visé — un de moins s'ils se toucheraient presque —,
 *  répartis d'un bout à l'autre ; un bandeau plus
 *  court qu'un tube n'en porte qu'un, RÉDUIT à sa longueur — la lumière ne
 *  vient jamais de plus loin que ce qu'on voit allumé. */
export function tubesDuBandeau(demiLong: number): { centres: number[]; echelle: number } {
  const long = 2 * Math.max(demiLong, 0)
  const n = Math.max(1, Math.min(Math.round(long / PAS_TUBES), Math.floor(long / PAS_TUBES_MIN)))
  const pas = long / n
  const centres: number[] = []
  for (let i = 0; i < n; i++) centres.push(-long / 2 + pas * (i + 0.5))
  // un tube ne déborde ni de sa part de la rangée ni du bandeau
  const echelle = Math.min(1, pas / (2 * DEMI_TUBE))
  return { centres, echelle }
}

/** Le demi-quad d'un tube à l'échelle `echelle` : [le long, en travers]
 *  (l'image fait 2 × 1). */
export function demiQuadTube(echelle: number): [number, number] {
  const le = (DEMI_TUBE / CADRE_TUBE) * echelle
  return [le, le / 2]
}

/** Les pièces livrées (public/assets/lampe-<pièce>.webp ; `lampe-cable` va
 *  avec la lampe de coursive). */
export type PieceLuminaire = 'coursive' | 'tube' | 'applique' | 'reglette'

/** LA PIÈCE D'UNE LAMPE : selon sa forme, et selon qu'elle est orientée. */
export function pieceLuminaire(bandeau: boolean, orientee: boolean): PieceLuminaire {
  if (bandeau) return orientee ? 'reglette' : 'tube'
  return orientee ? 'applique' : 'coursive'
}

/** LA LAMPE DE COURSIVE, en u monde (mêmes nombres dans
 *  tools/images/blender/lampes.py) : le demi-quad de son image, puis ce que
 *  sa matière y occupe — une platine de 80 × 32, et le boîtier du câble qui
 *  dépasse d'un côté. */
export const DEMI_QUAD_COURSIVE = 90
export const PLATINE = { demiLong: 40, demiLarge: 16, boitier: 31, demiBoitier: 8 } as const

/** LE CÂBLE : la largeur de son image, la longueur d'une maille (un collier
 *  par maille), et d'où il part — sous le presse-étoupe, à 3 u de son bout. */
export const LARGE_CABLE = 24
export const MAILLE_CABLE = 60
export const DEPART_CABLE = PLATINE.boitier - 3

/** CE QUI PORTE une lampe en un point : la hauteur du solide qui s'y dresse
 *  (> = 0), la tôle du fond (SOL), ou rien où visser (TROU : le plancher
 *  manque, une baie vitrée, l'iris d'un sas). Hors de la salle, c'est
 *  l'enceinte : Infinity, un mur comme un autre. */
export const SOL = -1
export const TROU = -2
export type Appui = (x: number, y: number) => number

/** Jusqu'où le corps peut s'écarter de sa lumière pour trouver où se visser,
 *  et par quels pas. Une demi-platine : au-delà, on ne lirait plus que c'est
 *  LUI qui éclaire. */
export const ECART_MAX = 40
const PAS_ECART = 8

/** Le pas (u) auquel on suit le câble : la plus fine des parois de l'éditeur
 *  en fait le double. */
const PAS_CABLE = 4
const CABLE_MAX = 6000

type Sens = readonly [number, number]
const HAUT: Sens = [0, 1]
const AUTRES: readonly Sens[] = [[1, 0], [-1, 0], [0, -1]]

/** Où une lampe de coursive est vissée : son centre, le sens de son câble (le
 *  haut de son image) et la longueur de celui-ci depuis le centre — 0 : pas
 *  de câble. */
export interface PoseCoursive {
  x: number
  y: number
  sens: Sens
  cable: number
}

/** LA PLATINE TIENT-ELLE ICI, tout entière sur le même appui que `appuiVoulu` ?
 *  Son contour, ses vis et le boîtier : à cheval sur un bord, elle
 *  déborderait dans le vide ou se peindrait en travers d'un mur. */
function platineTient(x: number, y: number, [sx, sy]: Sens, appuiVoulu: number, appui: Appui): boolean {
  const { demiLong: L, demiLarge: l, boitier: b, demiBoitier: db } = PLATINE
  const points = [
    [0, 0], [-L, 0], [L, 0], [0, -l], [-L / 2, -l], [L / 2, -l], [-L / 2, l], [L / 2, l],
    [-0.85 * L, -0.7 * l], [0.85 * L, -0.7 * l], [-0.85 * L, 0.7 * l], [0.85 * L, 0.7 * l],
    [-db, b], [db, b],
  ]
  // (a, b) dans l'image : la droite de l'image est (sy, −sx), son haut (sx, sy)
  return points.every(([a, c]) => appui(x + a * sy + c * sx, y - a * sx + c * sy) === appuiVoulu)
}

/** La longueur du câble de (x, y) à la première paroi dans ce sens, ou null
 *  s'il passerait sur un trou : on ne tend pas un câble devant une baie. */
function longueurCable(x: number, y: number, [sx, sy]: Sens, appui: Appui): number | null {
  for (let d: number = PLATINE.boitier; d < CABLE_MAX; d += PAS_CABLE) {
    const a = appui(x + sx * d, y + sy * d)
    if (a === TROU) return null
    if (a !== SOL) {
      // la face exacte est dans le dernier pas : sans cela, un bout de tôle
      // nue séparait le câble de sa paroi
      let libre = d - PAS_CABLE
      let mur = d
      while (mur - libre > 0.25) {
        const m = (libre + mur) / 2
        if (appui(x + sx * m, y + sy * m) === SOL) libre = m
        else mur = m
      }
      return mur
    }
  }
  return null
}

/** LA POSE D'UNE LAMPE DE COURSIVE dont la lumière est en (x, y), ou null si
 *  rien ne peut la porter — elle éclaire alors sans qu'on la voie.
 *
 *  - AU FOND DE LA SALLE : vissée là, son câble monte à la paroi du dessus.
 *    S'il croisait un trou, il part vers la plus proche des autres parois, et
 *    la lampe se tourne avec lui ; cerné de trous, il n'y en a pas (il passe
 *    derrière la tôle).
 *  - SUR UN SOLIDE : vissée sur son dessus, sans câble (il est dans le mur).
 *  - À CHEVAL sur un bord : elle se décale de ce qu'il faut (ECART_MAX au
 *    plus) sans changer d'appui. Un bloc plus petit qu'elle ne la porte pas :
 *    une platine qui déborde de son support, c'est une lampe qui flotte.
 *  - SUR UN TROU : rien où visser. */
export function poseCoursive(x: number, y: number, appui: Appui): PoseCoursive | null {
  const porte = appui(x, y)
  if (porte === TROU || porte === Infinity) return null
  const places: [number, number][] = [[x, y]]
  for (let r = PAS_ECART; r <= ECART_MAX; r += PAS_ECART)
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4
      places.push([x + r * Math.cos(a), y + r * Math.sin(a)])
    }
  let sansCable: PoseCoursive | null = null
  for (const senses of [[HAUT], AUTRES])
    for (const [px, py] of places) {
      let mieux: PoseCoursive | null = null
      for (const sens of senses) {
        if (!platineTient(px, py, sens, porte, appui)) continue
        const pose = { x: px, y: py, sens, cable: 0 }
        if (porte !== SOL) return pose
        sansCable ??= pose
        const long = longueurCable(px, py, sens, appui)
        if (long !== null && (mieux === null || long < mieux.cable)) mieux = { ...pose, cable: long }
      }
      if (mieux) return mieux
    }
  return sansCable
}

/** LES MAILLES D'UN CÂBLE, de la paroi vers la lampe : [début, fin] de
 *  chacune, comptés depuis le centre de la lampe. Entières côté paroi — un
 *  collier tient toujours le câble près de là où il entre —, la dernière
 *  coupée sous le boîtier. */
export function maillesDuCable(cable: number): [number, number][] {
  const mailles: [number, number][] = []
  for (let fin = cable; fin > DEPART_CABLE; fin -= MAILLE_CABLE)
    mailles.push([Math.max(DEPART_CABLE, fin - MAILLE_CABLE), fin])
  return mailles
}

/** LE CÔTÉ QU'UN BANDEAU ORIENTÉ ÉCLAIRE : +1 si sa direction regarde le
 *  « travers » de son axe (l'axe tourné d'un quart de tour vers la gauche,
 *  le haut de l'image de la réglette), −1 si elle regarde l'autre — l'image
 *  est alors retournée, le réflecteur passe de l'autre côté. Une direction
 *  couchée sur l'axe ne choisit pas : +1. */
export function coteReglette(angleRad: number, dirRad: number): 1 | -1 {
  return Math.sin(dirRad - angleRad) < -1e-9 ? -1 : 1
}

/** LA POSE D'UNE PIÈCE PENDUE OU ADOSSÉE (la lampe de coursive a la sienne,
 *  poseCoursive) : les deux axes (unitaires, monde) de son image —
 *  `u` vers sa droite, `v` vers son haut.
 *  - l'applique regarde sa direction : la droite de son image (son devant) ;
 *  - le tube suit l'axe du bandeau ;
 *  - la réglette aussi, et le haut de son image (son devant) passe du côté
 *    que la direction regarde. */
export function poseLuminaire(
  bandeau: boolean,
  angleRad: number,
  dirRad: number | null,
): { u: [number, number]; v: [number, number] } {
  if (!bandeau) {
    if (dirRad === null) return { u: [1, 0], v: [0, 1] }
    const c = Math.cos(dirRad)
    const s = Math.sin(dirRad)
    return { u: [c, s], v: [-s, c] }
  }
  const c = Math.cos(angleRad)
  const s = Math.sin(angleRad)
  const cote = dirRad === null ? 1 : coteReglette(angleRad, dirRad)
  return { u: [c, s], v: [-s * cote, c * cote] }
}

/** LE RECUL (u monde) où l'on cherche la paroi d'une lampe orientée : ce
 *  peu derrière son dos. Une applique se pose au ras de sa paroi, à quelques
 *  unités près (la grille de l'éditeur) : 14 u la trouvent sans prendre pour
 *  son mur un bloc qui passe plus loin derrière elle. */
export const RECUL_ADOSSE = 14

/** LE POINT DERRIÈRE LE DOS d'une pièce orientée posée en (x, y) : là où
 *  doit être sa paroi si elle y est ADOSSÉE. Le dos d'une applique est
 *  l'opposé de la droite de son image (son devant), celui d'une réglette
 *  l'opposé du haut de la sienne (son devant). Relief allumé, une pièce
 *  adossée SUIT LE SOMMET de sa paroi (renderer.ts : drawLuminaires) —
 *  restée au pied, l'applique d'un mur qui penche vers l'écran se dessinait
 *  sur son dessus, celle d'un mur qui penche de l'autre côté à un flanc de
 *  lui. */
export function dosLuminaire(
  x: number,
  y: number,
  bandeau: boolean,
  pose: { u: readonly [number, number]; v: readonly [number, number] },
): [number, number] {
  const devant = bandeau ? pose.v : pose.u
  return [x - devant[0] * RECUL_ADOSSE, y - devant[1] * RECUL_ADOSSE]
}

/** Une boîte, pour savoir si une lampe est posée sur un sas. */
interface Boite {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

/** UNE LAMPE MONTRE-T-ELLE SON CORPS ?
 *  - non si le concepteur l'a masqué (`corps: false`), ou l'avait rendu
 *    invisible du temps du capot (`taille: 0`, qui voulait déjà dire « elle
 *    éclaire sans qu'on la voie ») ;
 *  - non si elle est posée SUR UN SAS : la balise verte qui signale la
 *    sortie y est dans la plupart des tableaux, et une lampe par-dessus
 *    cacherait l'iris — la pièce du jeu qu'il faut voir entre toutes. */
export function corpsVisible(
  l: { x: number; y: number; corps?: boolean; taille?: number },
  sas: readonly Boite[],
): boolean {
  if (l.corps === false || l.taille === 0) return false
  for (const s of sas) if (l.x >= s.minX && l.x <= s.maxX && l.y >= s.minY && l.y <= s.maxY) return false
  return true
}

/** La teinte du verre : la couleur de la lampe ramenée à sa composante la
 *  plus forte (un bleu sombre choisi à l'éditeur reste un verre ALLUMÉ —
 *  c'est l'intensité qui éteint, pas la couleur). */
export function teinteVerre(rvb: readonly [number, number, number]): [number, number, number] {
  const m = Math.max(rvb[0], rvb[1], rvb[2])
  if (m < 1e-3) return [1, 1, 1]
  return [rvb[0] / m, rvb[1] / m, rvb[2] / m]
}

/** La force du verre : l'intensité de la lampe, bornée à 1 — une lampe
 *  poussée à 2 éclaire plus, son verre n'en devient pas un aplat blanc ; à
 *  0, la lampe est éteinte et son corps reste, sombre. */
export function forceVerre(intensite: number): number {
  return Math.max(0, Math.min(1, intensite))
}
