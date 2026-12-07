// L'AXE DE LA SYMÉTRIE du pinceau de parois : où il passe, et comment on le
// déplace. Au début, il passait toujours par le milieu de la salle — on ne
// pouvait pas dessiner un motif en miroir autour d'un pilier décentré, ni
// répéter une forme dans la moitié gauche seulement. On le place désormais
// soi-même : glissé à la souris ou au doigt, poussé à la croix de la manette.
// Tout ici est pur (aucun canevas) : l'éditeur ne fait que l'appeler.

export type ModeSymetrie = 'non' | 'verticale' | 'horizontale' | 'double'
export type Point = { x: number; y: number }
export type Bornes = { minX: number; minY: number; maxX: number; maxY: number }
/** Quel trait de l'axe on tient : la ligne verticale (elle se déplace en x),
 *  l'horizontale (en y), ou leur croisement (les deux). */
export type PriseAxe = 'x' | 'y' | 'xy'

/** Le milieu de la salle : la place de l'axe tant qu'on ne l'a pas bougé. */
export function milieuSalle(b: Bornes): Point {
  return { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 }
}

/** Le centre RÉEL de la symétrie : celui qu'on a placé, ramené dans la
 *  salle (elle a pu rétrécir depuis), ou le milieu à défaut. */
export function centreSymetrie(b: Bornes, place: Point | null): Point {
  if (!place) return milieuSalle(b)
  return {
    x: Math.min(b.maxX, Math.max(b.minX, place.x)),
    y: Math.min(b.maxY, Math.max(b.minY, place.y)),
  }
}

/** Les MIROIRS : l'identité d'abord, puis les reflets autour du centre. */
export function miroirsAutour(mode: ModeSymetrie, c: Point): ((p: Point) => Point)[] {
  const id = (p: Point): Point => ({ x: p.x, y: p.y })
  const v = (p: Point): Point => ({ x: 2 * c.x - p.x, y: p.y })
  const h = (p: Point): Point => ({ x: p.x, y: 2 * c.y - p.y })
  const vh = (p: Point): Point => ({ x: 2 * c.x - p.x, y: 2 * c.y - p.y })
  switch (mode) {
    case 'verticale':
      return [id, v]
    case 'horizontale':
      return [id, h]
    case 'double':
      return [id, v, h, vh]
    default:
      return [id]
  }
}

/** Ce que l'on tient en touchant `p` : un trait de l'axe à moins de `tol`
 *  (unités du monde), le croisement d'abord (il porte la poignée). */
export function priseAxeSous(mode: ModeSymetrie, c: Point, p: Point, tol: number): PriseAxe | null {
  const surV = (mode === 'verticale' || mode === 'double') && Math.abs(p.x - c.x) <= tol
  const surH = (mode === 'horizontale' || mode === 'double') && Math.abs(p.y - c.y) <= tol
  if (surV && surH) return 'xy'
  if (surV) return 'x'
  if (surH) return 'y'
  return null
}

/** La prise qui convient au mode quand on place l'axe n'importe où (le
 *  bouton « Placer l'axe », la manette) : tout ce que le mode montre. */
export function priseDuMode(mode: ModeSymetrie): PriseAxe | null {
  return mode === 'verticale' ? 'x' : mode === 'horizontale' ? 'y' : mode === 'double' ? 'xy' : null
}

/** L'axe tenu par `prise`, amené en `p` : sur la grille si elle aimante
 *  (`pas` > 0), happé par le milieu de la salle à moins de `aimant`, et
 *  jamais hors de la salle. Ce qu'on ne tient pas ne bouge pas. */
export function placeAxe(
  b: Bornes,
  c: Point,
  prise: PriseAxe,
  p: Point,
  pas: number,
  aimant: number,
): Point {
  const m = milieuSalle(b)
  const regle = (v: number, mil: number, lo: number, hi: number): number => {
    if (Math.abs(v - mil) <= aimant) return mil
    const s = pas > 0 ? Math.round(v / pas) * pas : v
    return Math.min(hi, Math.max(lo, s))
  }
  return {
    x: prise === 'y' ? c.x : regle(p.x, m.x, b.minX, b.maxX),
    y: prise === 'x' ? c.y : regle(p.y, m.y, b.minY, b.maxY),
  }
}

/** Un cran de la croix : l'axe vertical glisse en x, l'horizontal en y. Un
 *  axe que le mode ne montre pas ne bouge pas (rien ne bougerait à l'écran,
 *  et le cran semblerait perdu). */
export function pousseAxe(b: Bornes, c: Point, mode: ModeSymetrie, axe: 'x' | 'y', delta: number): Point {
  if (axe === 'x' && mode !== 'verticale' && mode !== 'double') return c
  if (axe === 'y' && mode !== 'horizontale' && mode !== 'double') return c
  return axe === 'x'
    ? { x: Math.min(b.maxX, Math.max(b.minX, c.x + delta)), y: c.y }
    : { x: c.x, y: Math.min(b.maxY, Math.max(b.minY, c.y + delta)) }
}
