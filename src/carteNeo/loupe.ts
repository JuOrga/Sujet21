// LA LOUPE — zoomer et faire glisser la vue du plan de la station et de la
// mini-carte d'un module pendant qu'on choisit.
//
// Le plan et la mini-carte se cadrent d'eux-mêmes pour tenir entiers dans
// l'écran (scene.ts, cadre ; descente.ts, camModule) : sur un écran de
// Steam Deck ou de téléphone, les caissons y sont petits, et rien ne
// permettait de s'en approcher — la molette sautait d'un palier à l'autre
// (station ↔ module ↔ tableau), sans rien entre. Le concepteur l'a demandé
// le 02/12 : « il faut pouvoir permettre le zoom et dézoom dans la station
// et la mini-map quand on fait les choix ».
//
// La loupe se pose PAR-DESSUS le cadrage, sur l'écran : un point p de
// l'écran cadré se voit en p·k + (dx, dy). Elle ne descend jamais sous le
// cadrage (k ≥ 1 : on voit déjà tout) et ne laisse jamais voir le vide
// au-delà de ses bords (l'écran cadré couvre toujours l'écran). Tout ce qui
// lit la caméra — la peinture, les boutons posés sur les modules, la fiche,
// le foyer d'une plongée — passe par `appliqueLoupe`, et suit donc la vue.
//
// Calcul pur, testable sans DOM.

import type { Camera } from './scene'

export interface Loupe {
  /** le grossissement, de 1 (le cadrage) à LOUPE_MAX */
  k: number
  /** le décalage de l'écran cadré, en px CSS */
  dx: number
  dy: number
}

/** Trois fois : un caisson de la mini-carte de Steam Deck y devient aussi
 *  grand que sur un écran de PC à 1 — au-delà, la tôle cuite se voit floue. */
export const LOUPE_MAX = 3

export const loupeNeutre = (): Loupe => ({ k: 1, dx: 0, dy: 0 })

export const estNeutre = (l: Loupe): boolean => l.k <= 1.0001

/** La caméra cadrée, vue à travers la loupe. */
export function appliqueLoupe(c: Camera, l: Loupe): Camera {
  return { s: c.s * l.k, ox: c.ox * l.k + l.dx, oy: c.oy * l.k + l.dy }
}

/** Le décalage tenu dans ses bornes : l'écran cadré, agrandi k fois,
 *  couvre toujours l'écran [0, W] × [0, H]. */
function borne(l: Loupe, W: number, H: number): Loupe {
  const k = Math.max(1, Math.min(LOUPE_MAX, l.k))
  return {
    k,
    dx: Math.max(W * (1 - k), Math.min(0, l.dx)),
    dy: Math.max(H * (1 - k), Math.min(0, l.dy)),
  }
}

/** Grossir de `f` (×1,2, ÷1,2…) autour du point (px, py) de l'écran : ce
 *  point reste sous le doigt, sous la souris — sauf contre un bord. */
export function zoomeLoupe(l: Loupe, f: number, px: number, py: number, W: number, H: number): Loupe {
  const k = Math.max(1, Math.min(LOUPE_MAX, l.k * f))
  const r = k / l.k
  return borne({ k, dx: px - (px - l.dx) * r, dy: py - (py - l.dy) * r }, W, H)
}

/** Faire glisser la vue de (mx, my) px : le plan suit le geste. */
export function glisseLoupe(l: Loupe, mx: number, my: number, W: number, H: number): Loupe {
  return borne({ k: l.k, dx: l.dx + mx, dy: l.dy + my }, W, H)
}

/** Le facteur d'un cran de molette : une molette de souris pas à pas et un
 *  pavé tactile en continu suivent la même pente (le pavé envoie beaucoup de
 *  petits deltaY, la molette quelques grands). */
export function facteurMolette(deltaY: number, deltaMode = 0): number {
  // deltaMode 1 : des lignes (Firefox), ~16 px chacune
  const px = deltaMode === 1 ? deltaY * 16 : deltaY
  return Math.exp(-Math.max(-120, Math.min(120, px)) * 0.0022)
}

/** Les mêmes, en clé, pour qu'une photo de la vue (cliche.ts) sache qu'elle
 *  n'est plus celle qu'on regarde. */
export const cleLoupe = (l: Loupe): string => `${l.k.toFixed(3)}|${l.dx.toFixed(1)}|${l.dy.toFixed(1)}`
