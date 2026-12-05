// LE COMPTE À REBOURS DANS L'OUVERTURE, peint en direct (champ `compteur`
// d'une planche).
//
// Pourquoi en direct : le 05/12, le concepteur a voulu que le compteur
// « défile d'une année de plus avec une animation sur le passage d'un
// chiffre à l'autre ». Une image figée ne roule pas ; et peinte d'avance en
// 1600 × 900 puis zoomée, elle était floue. Le panneau est donc celui du
// hub, peint par sa vraie fonction (compteAReboursVue.ts) sur une toile
// posée sur l'image de fond, à chaque image, net à toute taille d'écran.
//
// LE CHAMP. « 09 11 28 » : le compteur arrêté sur 9 ans, 11 mois, 28 jours.
// « 09 11 28 > 08 11 28 » : il roule de l'un à l'autre pendant la planche.
// Les heures, minutes et secondes restent « -- » : au début, on ne les
// connaît pas, c'est le télescope qui donnera la seconde (le concepteur,
// 05/12).
//
// LE DÉFILEMENT. Le compteur descend d'un jour à la fois, comme un vrai :
// les jours tournent trop vite pour se lire, les mois tombent un à un,
// l'année bascule une fois. Un mois compte ici trente jours : c'est un
// affichage, pas un calendrier, et le compte tombe juste (une année = 360).

import type { CaseRebours } from './compteAReboursVue'

export interface CompteurCine {
  /** années, mois, jours au début de la planche */
  de: [number, number, number]
  /** où il arrive à la fin du défilement — null : il ne bouge pas */
  a: [number, number, number] | null
}

const JOURS_MOIS = 30
const JOURS_AN = 12 * JOURS_MOIS

/** Le compteur roule de DEBUT s après l'entrée de la planche jusqu'à
 *  FIN_MARGE s avant sa fin : il attend que le fondu d'entrée se lève, et
 *  se tient immobile un instant à l'arrivée, le temps qu'on lise l'année. */
export const DEFILE_DEBUT = 0.35
export const DEFILE_FIN_MARGE = 0.5

function date(s: string): [number, number, number] | null {
  const m = /^\s*(\d{1,2})\s+(\d{1,2})\s+(\d{1,2})\s*$/.exec(s)
  if (!m) return null
  const v: [number, number, number] = [Number(m[1]), Number(m[2]), Number(m[3])]
  if (v[1] >= 12 || v[2] >= JOURS_MOIS) return null
  return v
}

/** « 09 11 28 » ou « 09 11 28 > 08 11 28 » ; null si illisible. */
export function parseCompteur(s: string): CompteurCine | null {
  const [de, a, ...reste] = s.split('>')
  if (reste.length > 0) return null
  const d = date(de)
  if (!d) return null
  if (a === undefined) return { de: d, a: null }
  const f = date(a)
  return f ? { de: d, a: f } : null
}

const enJours = (v: [number, number, number]): number => v[0] * JOURS_AN + v[1] * JOURS_MOIS + v[2]

function cases(jours: number): string[] {
  const an = Math.floor(jours / JOURS_AN)
  const mois = Math.floor((jours % JOURS_AN) / JOURS_MOIS)
  const j = jours % JOURS_MOIS
  return [an, mois, j].map((n) => String(n).padStart(2, '0'))
}

// lent au départ, lancé au milieu, freiné à l'arrivée : un compteur qui
// s'emballe puis se pose, pas un tapis roulant
const lisse = (x: number): number => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)

/** Les six cases du panneau à l'instant `t` (s depuis l'entrée de la
 *  planche, qui dure `duree` s). Une case entre deux valeurs porte celle
 *  qu'elle quitte (`avant`) et où elle en est (`bascule`, 0 → 1) : le
 *  panneau fait rouler ses chiffres de l'un à l'autre. */
export function casesCompteur(c: CompteurCine, t: number, duree: number): CaseRebours[] {
  const de = enJours(c.de)
  const a = c.a ? enJours(c.a) : de
  const fin = Math.max(DEFILE_DEBUT + 0.1, duree - DEFILE_FIN_MARGE)
  const x = Math.min(1, Math.max(0, (t - DEFILE_DEBUT) / (fin - DEFILE_DEBUT)))
  const v = de + (a - de) * lisse(x)
  // la valeur qu'on quitte et celle où l'on va : le compteur descend, il
  // quitte l'entier du dessus pour celui du dessous
  const haut = Math.ceil(v - 1e-9)
  const bas = Math.floor(v + 1e-9)
  const quitte = cases(a <= de ? haut : bas)
  const vise = cases(a <= de ? bas : haut)
  const bascule = haut === bas ? 0 : a <= de ? haut - v : v - bas
  const legendes = ['ANNÉES', 'MOIS', 'JOURS']
  const date = vise.map(
    (valeur, i): CaseRebours =>
      quitte[i] === valeur ? { valeur, legende: legendes[i] } : { valeur, legende: legendes[i], avant: quitte[i], bascule },
  )
  return [...date, { valeur: '--', legende: 'HEURES' }, { valeur: '--', legende: 'MIN' }, { valeur: '--', legende: 'SEC' }]
}

/** Où se dresse le panneau sur la toile du compteur (L × H), de face : la
 *  même place que sur l'image de fond (tools/cine/rebours.cjs), qui garde
 *  son halo derrière lui. Le bas reste libre : c'est la bande des
 *  sous-titres. */
export function panneauCompteur(L: number, H: number): { gx: number; gy: number; dx: number; dy: number; h: number } {
  const largeur = L * 0.625
  const h = H * 0.311
  const base = H * 0.444 + h / 2
  return { gx: (L - largeur) / 2, gy: base, dx: (L + largeur) / 2, dy: base, h }
}
