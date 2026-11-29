// LA PRÉSENCE D'UN MARCHAND, dessinée PAR-DESSUS le fluide (fx-canvas).
//
// Le décalque de l'occupant descend sous l'eau, comme toute matière : un
// corps qui passe devant le cache. Ce qui reste au-dessus, c'est le signe
// qu'il y a là quelqu'un — ou quelque chose — avec qui échanger. Les deux
// figures du lore (bible, §8) ne se signalent pas de la même façon, et
// c'est voulu : la différence se lit avant même que les images arrivent.
//
//  · L'AUTOMATE pèse : un trait ambre balaie sa colonne de bas en haut, PAR
//    CRANS, et ses coins s'allument comme un cadre de lecture. Une
//    machine ne respire pas — elle cadence. Rien ne le fait regarder le
//    volume : le balayage tourne seul, qu'il y ait client ou non.
//  · L'AÎNÉ respire : une lueur menthe pâle, lente, à peine plus vive que
//    le liquide lui-même — la même matière, plus vieille. L'ancien anneau
//    rose du « Semblable » est parti avec lui.
//
// Les cadences se calculent à part (sans canvas) pour être testées.

import type { FigureMarchand } from '../game/level'
import { TUBE_AUTOMATE } from '../game/metaAssets'

/** Le nombre de crans du balayage de l'automate, et sa période (s). */
export const CRANS_PESEE = 8
export const PERIODE_PESEE = 2.4

/** Le cran du balayage à l'instant t : 0 en bas de la colonne, CRANS − 1
 *  en haut. Un ENTIER — la machine saute d'une graduation à la suivante,
 *  elle ne glisse pas. */
export function cranPesee(t: number): number {
  const p = (((t / PERIODE_PESEE) % 1) + 1) % 1
  return Math.min(CRANS_PESEE - 1, Math.floor(p * CRANS_PESEE))
}

/** La période du souffle de l'Aîné (s) : plus lente que tout ce qui bat
 *  dans la salle (les pastilles, l'éclat) — il est ancien. */
export const PERIODE_SOUFFLE = 6.5

/** L'intensité du souffle à l'instant t, entre 0 et 1. */
export function souffleAine(t: number): number {
  return 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / PERIODE_SOUFFLE)
}

/** Où la présence se dessine, en pixels d'écran : le centre, et la taille
 *  de la pièce à l'écran (sa largeur et sa hauteur). */
export interface CadrePresence {
  sx: number
  sy: number
  w: number
  h: number
}

/** Dessine la présence de la figure. `t` en secondes. */
export function dessinePresence(
  g: CanvasRenderingContext2D,
  figure: FigureMarchand,
  c: CadrePresence,
  t: number,
): void {
  if (figure === 'automate') dessineAutomate(g, c, t)
  else dessineAine(g, c, t)
}

function dessineAutomate(g: CanvasRenderingContext2D, c: CadrePresence, t: number): void {
  const { sx, sy, w, h } = c
  // le cadre de lecture : quatre équerres, pas un contour — on devine une
  // machine qui vise, pas une vitrine
  const x0 = sx - w / 2
  const x1 = sx + w / 2
  const y0 = sy - h / 2
  const y1 = sy + h / 2
  const bras = Math.max(5, Math.min(w, h) * 0.12)
  const cran = cranPesee(t)
  // l'équerre s'avive au cran du haut : la pesée est lue
  const lu = cran === CRANS_PESEE - 1
  g.strokeStyle = `rgba(255,190,110,${lu ? 0.75 : 0.4})`
  g.lineWidth = 1.6
  g.beginPath()
  for (const [x, y, dx, dy] of [
    [x0, y0, 1, 1],
    [x1, y0, -1, 1],
    [x0, y1, 1, -1],
    [x1, y1, -1, -1],
  ] as const) {
    g.moveTo(x, y + dy * bras)
    g.lineTo(x, y)
    g.lineTo(x + dx * bras, y)
  }
  g.stroke()
  // le trait de pesée : dans le tube de verre, du bas vers le haut — y
  // écran croît vers le BAS, comme dans l'image
  const tx0 = x0 + TUBE_AUTOMATE.x0 * w
  const tx1 = x0 + TUBE_AUTOMATE.x1 * w
  const ty0 = y0 + TUBE_AUTOMATE.y0 * h
  const ty1 = y0 + TUBE_AUTOMATE.y1 * h
  const yc = ty1 - ((cran + 0.5) / CRANS_PESEE) * (ty1 - ty0)
  const grad = g.createLinearGradient(tx0, 0, tx1, 0)
  grad.addColorStop(0, 'rgba(255,190,110,0)')
  grad.addColorStop(0.5, 'rgba(255,200,130,0.7)')
  grad.addColorStop(1, 'rgba(255,190,110,0)')
  g.fillStyle = grad
  g.fillRect(tx0, yc - 1, tx1 - tx0, 2)
}

function dessineAine(g: CanvasRenderingContext2D, c: CadrePresence, t: number): void {
  const { sx, sy, w, h } = c
  const s = souffleAine(t)
  // une lueur allongée comme sa capsule, qui gonfle à peine
  const r = Math.max(10, Math.max(w, h) * 0.5) * (0.9 + 0.1 * s)
  const grad = g.createRadialGradient(sx, sy, 0, sx, sy, r)
  grad.addColorStop(0, `rgba(170,240,220,${0.08 + 0.1 * s})`)
  grad.addColorStop(1, 'rgba(170,240,220,0)')
  g.save()
  g.translate(sx, sy)
  g.scale(Math.min(1, (w / h) * 1.6), 1)
  g.translate(-sx, -sy)
  g.fillStyle = grad
  g.beginPath()
  g.arc(sx, sy, r, 0, Math.PI * 2)
  g.fill()
  g.restore()
}
