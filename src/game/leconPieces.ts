// Les pièces des leçons de nœud : quatre façons de poser un bloc à la main.
// Les tableaux des leçons sont en dur (game/leconGlace.ts, leconVapeur.ts) ;
// les écrire en minX/maxX rendait leurs cotes illisibles.

import { FORME_COIN, FORME_DISQUE } from './formes'
import type { ObstacleBox } from './level'

export function box(minX: number, minY: number, maxX: number, maxY: number, material: number): ObstacleBox {
  return { minX, minY, maxX, maxY, material }
}

/** une pièce ronde, posée par son centre et son rayon */
export function disque(cx: number, cy: number, r: number, material: number): ObstacleBox {
  return { ...box(cx - r, cy - r, cx + r, cy + r, material), forme: FORME_DISQUE }
}

/** une facette : la moitié d'une boîte. `coin` dit où est l'angle droit,
 *  0 bas-gauche, 1 bas-droite, 2 haut-droite, 3 haut-gauche */
export function facette(minX: number, minY: number, maxX: number, maxY: number, coin: number, material: number): ObstacleBox {
  return { ...box(minX, minY, maxX, maxY, material), forme: FORME_COIN, p0: coin }
}

/** une planche d'un point à l'autre : un serti, une pale */
export function planche(a: { x: number; y: number }, b: { x: number; y: number }, epaisseur: number, material: number): ObstacleBox {
  const demi = Math.hypot(b.x - a.x, b.y - a.y) / 2
  const cx = (a.x + b.x) / 2
  const cy = (a.y + b.y) / 2
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  return { ...box(cx - demi, cy - epaisseur / 2, cx + demi, cy + epaisseur / 2, material), angle }
}
