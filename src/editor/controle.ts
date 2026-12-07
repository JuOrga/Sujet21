// LE CONTRÔLE QUI MONTRE : un message du pli Contrôle désigne l'élément en
// faute (Verdict.ou), et l'éditeur en fait un bouton qui le cadre et le
// choisit. Avant, « Une porte est asservie au canal nº 4… » laissait chercher
// LAQUELLE parmi six portes — le message disait le défaut, pas l'endroit.
//
// Sans DOM, pour être testé : l'éditeur ne fait que lire le cadre rendu ici.

import type { LevelDef } from '../game/level'
import type { LieuVerdict } from '../game/levelIO'

export interface Cadre {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

/** Un élément ponctuel (lampe, laser, puits…) se cadre dans un carré de ce
 *  demi-côté : assez pour voir ce qui l'entoure, pas toute la salle. */
const DEMI_POINT = 200

const boite = (r: Cadre | undefined): Cadre | null =>
  r ? { minX: r.minX, minY: r.minY, maxX: r.maxX, maxY: r.maxY } : null

const autour = (x: number, y: number, r: number = DEMI_POINT): Cadre => ({
  minX: x - r,
  minY: y - r,
  maxX: x + r,
  maxY: y + r,
})

/** Le cadre, en unités du monde, de l'élément qu'un verdict désigne — ou
 *  `null` s'il n'existe plus (le verdict date d'avant une suppression). */
export function cadreDuLieu(level: LevelDef, ou: LieuVerdict): Cadre | null {
  switch (ou.kind) {
    case 'spawn':
      return autour(level.spawn.x, level.spawn.y)
    case 'exit':
      return boite(level.exit)
    case 'porte':
      return boite(level.portes?.[ou.index])
    case 'chasse':
      return boite(level.chasses?.[ou.index])
    case 'zone':
      return boite(level.zones?.[ou.index])
    case 'pupitre':
      return boite(level.pupitres?.[ou.index])
    case 'lumiere': {
      const l = level.lumieres?.[ou.index]
      return l ? autour(l.x, l.y) : null
    }
    case 'laser': {
      const l = level.lasers?.[ou.index]
      return l ? autour(l.x, l.y) : null
    }
    case 'cible': {
      const c = level.cibles?.[ou.index]
      return c ? autour(c.x, c.y, Math.max(DEMI_POINT, c.r * 2)) : null
    }
    case 'mire': {
      const m = level.mires?.[ou.index]
      return m ? autour(m.x, m.y, Math.max(DEMI_POINT, m.r * 2)) : null
    }
    case 'coupelle': {
      const k = level.coupelles?.[ou.index]
      return k ? autour(k.x, k.y, Math.max(DEMI_POINT, k.r * 2)) : null
    }
    case 'puits': {
      // le cœur entier : c'est lui que les messages du puits mettent en cause
      const p = level.puits?.[ou.index]
      return p ? autour(p.x, p.y, Math.max(DEMI_POINT, p.rayon ?? 300)) : null
    }
    case 'rail': {
      const r = level.rails?.[ou.index]
      if (!r || r.points.length === 0) return null
      const xs = r.points.map((q) => q.x)
      const ys = r.points.map((q) => q.y)
      return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) }
    }
  }
}

/** La vue qui montre un cadre : centrée dessus, le cadre occupant à peu près
 *  le tiers de la scène — on voit l'élément ET ce qui l'entoure. Le zoom
 *  reste dans les bornes communes (zoomVue.ts) : un cadre minuscule ne fait
 *  pas plonger la vue au-delà de ce que la roulette permet. */
export function vueSurCadre(
  c: Cadre,
  largeurPx: number,
  hauteurPx: number,
  zoomMin: number,
  zoomMax: number,
): { camX: number; camY: number; zoom: number } {
  const w = Math.max(1, c.maxX - c.minX)
  const h = Math.max(1, c.maxY - c.minY)
  const zoom = Math.min(largeurPx / (w * 3), hauteurPx / (h * 3))
  return {
    camX: (c.minX + c.maxX) / 2,
    camY: (c.minY + c.maxY) / 2,
    zoom: Math.max(zoomMin, Math.min(zoomMax, zoom)),
  }
}
