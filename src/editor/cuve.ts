// LE REDIMENSIONNEMENT DE LA CUVE À LA MAIN.
//
// Jusqu'au 06/12, la taille du tableau ne se changeait qu'en tapant quatre
// nombres (X min, X max, Y min, Y max) au fond de la colonne de droite :
// on tape, on regarde, on retape — « très pénible », dit le concepteur.
// Le bouton Redimensionner de la scène met des poignées sur le contour de
// la cuve : on tire un bord ou un coin, et le tableau suit la souris.
// À la manette, la croix pousse les bords deux à deux (pousseCuve).
//
// Ici, le calcul seul, sans DOM : il se teste (cuve.spec.ts).

export interface Bornes {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

/** Le plus petit écart permis entre deux bords — le même que les champs
 *  numériques (editor.ts, majBounds) : une cuve dégénérée ne se crée pas. */
export const CUVE_MIN = 400
/** Les bords ne partent pas plus loin que ce que les champs acceptent. */
export const CUVE_LIMITE = 20000

/** Le code d'une poignée : N (haut, maxY — le monde a l'axe y vers le
 *  haut), S, E, W, ou un coin (NE, NW, SE, SW). */
export type PoigneeCuve = 'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW'

type VersEcran = (x: number, y: number) => { sx: number; sy: number }

/**
 * La poignée sous le pointeur. Tout le CONTOUR est une prise, pas seulement
 * les carrés dessinés : on vise un trait de plusieurs centaines de pixels,
 * pas une cible de 9 px — au pavé tactile du Deck comme au doigt, c'est ce
 * qui rend le geste confortable. Un coin l'emporte sur les côtés qui s'y
 * croisent (il tire les deux à la fois).
 */
export function poigneeCuveSous(
  b: Bornes,
  sx: number,
  sy: number,
  versEcran: VersEcran,
  prise: number,
): PoigneeCuve | null {
  const hg = versEcran(b.minX, b.maxY) // haut gauche à l'écran
  const bd = versEcran(b.maxX, b.minY) // bas droit
  if (sx < hg.sx - prise || sx > bd.sx + prise) return null
  if (sy < hg.sy - prise || sy > bd.sy + prise) return null
  const pres = (v: number, t: number): boolean => Math.abs(v - t) <= prise
  let code = ''
  if (pres(sy, hg.sy)) code += 'N'
  else if (pres(sy, bd.sy)) code += 'S'
  if (pres(sx, hg.sx)) code += 'W'
  else if (pres(sx, bd.sx)) code += 'E'
  return (code || null) as PoigneeCuve | null
}

const borne = (v: number): number =>
  Math.max(-CUVE_LIMITE, Math.min(CUVE_LIMITE, v))

/**
 * Les bornes après avoir tiré la poignée `code` de (dx, dy) unités du monde
 * depuis `depart`. Seuls les bords que la poignée tient bougent ; les autres
 * restent cloués. `aimante` arrondit chaque bord tiré (la grille de
 * l'éditeur) ; l'écart minimal et la limite gagnent toujours sur lui.
 */
export function tireCuve(
  depart: Bornes,
  code: PoigneeCuve,
  dx: number,
  dy: number,
  aimante: (v: number) => number = (v) => v,
): Bornes {
  const b = { ...depart }
  if (code.includes('W'))
    b.minX = Math.min(borne(aimante(depart.minX + dx)), depart.maxX - CUVE_MIN)
  if (code.includes('E'))
    b.maxX = Math.max(borne(aimante(depart.maxX + dx)), depart.minX + CUVE_MIN)
  if (code.includes('S'))
    b.minY = Math.min(borne(aimante(depart.minY + dy)), depart.maxY - CUVE_MIN)
  if (code.includes('N'))
    b.maxY = Math.max(borne(aimante(depart.maxY + dy)), depart.minY + CUVE_MIN)
  return b
}

/**
 * LA MANETTE : élargir (delta > 0) ou rétrécir (delta < 0) d'un cran sur un
 * axe, les deux bords à la fois, de delta / 2 chacun — le tableau grandit
 * autour de son milieu, rien de ce qui est posé ne se retrouve collé au
 * bord. Sous l'écart minimal, on s'arrête au minimum, toujours centré.
 */
export function pousseCuve(b: Bornes, axe: 'x' | 'y', delta: number): Bornes {
  const n = { ...b }
  const [lo, hi] = axe === 'x' ? (['minX', 'maxX'] as const) : (['minY', 'maxY'] as const)
  const milieu = (b[lo] + b[hi]) / 2
  const demi = Math.max(CUVE_MIN / 2, (b[hi] - b[lo] + delta) / 2)
  n[lo] = borne(Math.round(milieu - demi))
  n[hi] = borne(Math.round(milieu + demi))
  return n
}

/** Combien de rectangles débordent (même en partie) des bornes : ce que
 *  le rétrécissement laisse dehors, à dire avant qu'on ne s'en étonne. */
export function debordent(b: Bornes, rects: readonly Bornes[]): number {
  let n = 0
  for (const r of rects)
    if (r.minX < b.minX || r.maxX > b.maxX || r.minY < b.minY || r.maxY > b.maxY) n++
  return n
}

/** « 2400 × 1500 » — la mesure affichée pendant le geste. */
export const dimensionsCuve = (b: Bornes): string =>
  `${Math.round(b.maxX - b.minX)} × ${Math.round(b.maxY - b.minY)}`
