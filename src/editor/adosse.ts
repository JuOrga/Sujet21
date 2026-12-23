// ADOSSER UNE LAMPE À UNE PAROI (04/12) — « j'aimerais pouvoir mettre des
// lumières contre les parois comme si elles éclairaient sur le côté » (le
// concepteur). Une lampe orientée se pose au ras d'un mur et lui tourne le
// dos : à la main, il fallait viser le bord de la paroi à l'unité près, puis
// saisir la direction. Ce module trouve LA FACE LA PLUS PROCHE d'un point —
// celle d'un bloc, ou une des quatre parois de la cuve — et rend où poser la
// lampe et vers où elle regarde.
//
// Pur : aucune dépendance sur l'éditeur, le test le tient seul.
import { RANG_DE_MATIERE } from '../render/volume'

/** Une paroi candidate : le rectangle d'une boîte et son angle (degrés,
 *  sens trigonométrique, autour de son centre). */
export interface ParoiAdosse {
  minX: number
  minY: number
  maxX: number
  maxY: number
  angle?: number
  material?: number
  forme?: number
}

/** Les bornes de la cuve : ses quatre parois regardent DEDANS. */
export interface BornesAdosse {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

export interface Adossement {
  /** Le point de la face le plus proche (monde). */
  x: number
  y: number
  /** La normale sortante de la face : vers où la lampe regarde (degrés,
   *  0 : vers la droite, 90 : vers le haut). */
  direction: number
  /** La distance du point visé à la face. */
  dist: number
}

/** Le retrait de la source devant la face (u monde) : le dos du
 *  réflecteur de l'applique passe par la source, ses étriers (3,5 u) vont
 *  jusqu'au mur. */
export const RETRAIT_APPLIQUE = 4
/** Idem pour un bandeau : le réflecteur et les étriers de ses réglettes
 *  tiennent dans ces 12 u (tools/images/blender/lampes.py : reglette). */
export const RETRAIT_REGLETTE = 12
/** Jusqu'où l'on cherche une paroi autour du point visé (u monde). */
export const RAYON_ADOSSE = 160

const degres = (rad: number): number => ((Math.round((rad * 180) / Math.PI) % 360) + 360) % 360

/** Une boîte porte-t-elle une lampe ? Un SOLIDE rectangulaire seulement :
 *  ni le sas, ni le vide, ni une baie (rien à quoi s'adosser), ni un disque
 *  ou une conduite (leur face n'est pas un plan — on vise à la main). */
export function porteUneLampe(b: ParoiAdosse): boolean {
  if (b.material !== undefined && RANG_DE_MATIERE[b.material] === undefined) return false
  return !b.forme
}

/** LA FACE LA PLUS PROCHE du point (x, y), à `rayon` au plus : parmi les
 *  boîtes qui portent une lampe, et les parois de la cuve si on donne ses
 *  bornes. `null` : aucune paroi à portée. Dans un bloc, le point est
 *  ramené sur sa face la plus proche. */
export function paroiLaPlusProche(
  parois: readonly ParoiAdosse[],
  bornes: BornesAdosse | null,
  x: number,
  y: number,
  rayon = RAYON_ADOSSE,
): Adossement | null {
  let meilleur: Adossement | null = null
  const propose = (px: number, py: number, nx: number, ny: number, dist: number): void => {
    if (dist > rayon) return
    if (meilleur && dist >= meilleur.dist) return
    meilleur = { x: px, y: py, direction: degres(Math.atan2(ny, nx)), dist }
  }
  for (const b of parois) {
    if (!porteUneLampe(b)) continue
    const cx = (b.minX + b.maxX) / 2
    const cy = (b.minY + b.maxY) / 2
    const hw = (b.maxX - b.minX) / 2
    const hh = (b.maxY - b.minY) / 2
    if (hw <= 0 || hh <= 0) continue
    const a = ((b.angle ?? 0) * Math.PI) / 180
    const ca = Math.cos(a)
    const sa = Math.sin(a)
    // le point dans le repère de la boîte
    const lx = ca * (x - cx) + sa * (y - cy)
    const ly = -sa * (x - cx) + ca * (y - cy)
    // la face la plus proche : celle dont le point dépasse le plus (dehors),
    // ou dont il est le plus près (dedans)
    const ex = Math.abs(lx) - hw
    const ey = Math.abs(ly) - hh
    let fx: number
    let fy: number
    let nx: number
    let ny: number
    if (ex > ey) {
      nx = lx >= 0 ? 1 : -1
      ny = 0
      fx = nx * hw
      fy = Math.max(-hh, Math.min(hh, ly))
    } else {
      nx = 0
      ny = ly >= 0 ? 1 : -1
      fx = Math.max(-hw, Math.min(hw, lx))
      fy = ny * hh
    }
    const dist = Math.hypot(lx - fx, ly - fy)
    // retour au monde
    propose(cx + ca * fx - sa * fy, cy + sa * fx + ca * fy, ca * nx - sa * ny, sa * nx + ca * ny, dist)
  }
  if (bornes && x >= bornes.minX && x <= bornes.maxX && y >= bornes.minY && y <= bornes.maxY) {
    propose(bornes.minX, y, 1, 0, x - bornes.minX)
    propose(bornes.maxX, y, -1, 0, bornes.maxX - x)
    propose(x, bornes.minY, 0, 1, y - bornes.minY)
    propose(x, bornes.maxY, 0, -1, bornes.maxY - y)
  }
  return meilleur
}

/** OÙ POSER LA LAMPE contre la face trouvée : la source un peu devant la
 *  face (le retrait de sa pièce), et ses champs — une ronde regarde la
 *  pièce ; un bandeau se couche le long de la face et éclaire du même côté. */
export function lampeAdossee(
  a: Adossement,
  bandeau: boolean,
): { x: number; y: number; direction: number; angle?: number } {
  const r = (a.direction * Math.PI) / 180
  const retrait = bandeau ? RETRAIT_REGLETTE : RETRAIT_APPLIQUE
  // (« + 0 » : Math.round rend −0 pour un cosinus à −1e−16 près, et un −0
  // dans la fiche ou dans le fichier du tableau n'a rien à y faire)
  const pose = {
    x: Math.round(a.x + Math.cos(r) * retrait) + 0,
    y: Math.round(a.y + Math.sin(r) * retrait) + 0,
    direction: a.direction,
  }
  if (!bandeau) return pose
  // l'axe du bandeau : la face, un quart de tour avant sa normale — ramené
  // dans 0..180 (un bandeau n'a pas de sens)
  return { ...pose, angle: (a.direction + 270) % 180 }
}

/** VISER : la direction d'une lampe quand on tire sa poignée vers (wx, wy).
 *  Une ronde regarde le pointeur, aimantée au `cran` (15° ; 1 : au degré
 *  près). Un bandeau n'a que DEUX côtés : celui où est le pointeur. */
export function directionVisee(
  l: { x: number; y: number; forme?: 'bandeau'; angle?: number },
  wx: number,
  wy: number,
  cran = 15,
): number {
  const vers = (Math.atan2(wy - l.y, wx - l.x) * 180) / Math.PI
  if (l.forme === 'bandeau') {
    const axe = l.angle ?? 0
    // le côté du pointeur : le signe de son écart à l'axe
    const cote = Math.sin(((vers - axe) * Math.PI) / 180) >= 0 ? 90 : 270
    return (((axe + cote) % 360) + 360) % 360
  }
  return (((Math.round(vers / cran) * cran) % 360) + 360) % 360
}

/** Le côté qu'un bandeau orienté éclaire, pour la fiche : 'a' (un quart de
 *  tour à gauche de son axe), 'b' (l'autre), '' (libre : les deux). */
export function coteDuBandeau(l: { angle?: number; direction?: number }): '' | 'a' | 'b' {
  if (l.direction === undefined) return ''
  return Math.sin(((l.direction - (l.angle ?? 0)) * Math.PI) / 180) >= 0 ? 'a' : 'b'
}

/** La direction d'un bandeau d'angle `angle` qui éclaire le côté `cote`. */
export function directionDuCote(angle: number, cote: 'a' | 'b'): number {
  return (((angle + (cote === 'a' ? 90 : 270)) % 360) + 360) % 360
}
