// ANNULER ET RÉTABLIR AU DOIGT, comme Procreate : un tap à deux doigts
// annule, un tap à trois doigts rétablit (JuC137, 07/12). Sur iPad, les
// boutons ↶ ↷ de l'éditeur obligeaient à lâcher la salle des yeux à chaque
// retouche.
//
// Un TAP n'est ni un pincement ni un glisser à deux doigts : les doigts se
// posent, ne bougent presque pas, et se relèvent vite. On juge le geste
// entier, du premier doigt posé au dernier relevé ; le verdict tombe quand
// le dernier se relève. Sans DOM, pour être testé : l'éditeur ne fait que
// lui passer les pointeurs tactiles.

/** Au-delà, un doigt a glissé : c'était un pincement ou un déplacement de
 *  la vue. 24 px : un doigt posé « immobile » tremble de quelques pixels. */
export const TAP_BOUGE_MAX_PX = 24

/** Au-delà, les doigts sont restés posés : c'était un appui, pas un tap.
 *  Procreate tolère à peu près ce temps-là. */
export const TAP_DUREE_MAX_MS = 350

export type GesteTap = 'annuler' | 'retablir'

interface Doigt {
  x0: number
  y0: number
}

export class TapDoigts {
  private doigts = new Map<number, Doigt>()
  /** le plus de doigts posés ensemble pendant le geste */
  private max = 0
  private debut = 0
  /** un doigt a glissé, ou le geste a été annulé : il ne vaut plus rien */
  private gate = false

  /** Un doigt se pose. */
  pose(id: number, x: number, y: number, t: number): void {
    if (this.doigts.size === 0) {
      this.max = 0
      this.debut = t
      this.gate = false
    }
    this.doigts.set(id, { x0: x, y0: y })
    this.max = Math.max(this.max, this.doigts.size)
  }

  /** Un doigt bouge. */
  bouge(id: number, x: number, y: number): void {
    const d = this.doigts.get(id)
    if (d && Math.hypot(x - d.x0, y - d.y0) > TAP_BOUGE_MAX_PX) this.gate = true
  }

  /** Un doigt se relève. Au dernier, le verdict : annuler (deux doigts),
   *  rétablir (trois), ou rien (un seul doigt, un glisser, un appui). */
  leve(id: number, t: number): GesteTap | null {
    if (!this.doigts.delete(id)) return null
    if (this.doigts.size > 0) return null
    if (this.gate || t - this.debut > TAP_DUREE_MAX_MS) return null
    if (this.max === 2) return 'annuler'
    if (this.max === 3) return 'retablir'
    return null
  }

  /** Le système reprend un doigt (pointercancel) : le geste ne compte pas. */
  annule(id: number): void {
    this.doigts.delete(id)
    this.gate = true
  }
}
