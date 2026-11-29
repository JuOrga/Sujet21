// LES ÉTAPES DU MONDE — ce que le ciel du hub et le compte à rebours ont en
// commun (bible, docs/lore.md §6, « Les étapes du ciel et du compte à
// rebours »).
//
// L'étape suit le PLUS HAUT des deux compteurs de fins (devoir, liberté),
// jamais leur somme : à 2 devoir contre 1 liberté, une fin liberté (2 contre
// 2) ne fait rien avancer, le maximum est resté à 2 (l'exemple du
// concepteur, 28/11).
//
//   étape 1 — aucune fin            la nébuleuse, assez loin
//   étape 2 — maximum 1             plus proche
//   étape 3 — maximum 2             plus proche encore
//   étape 4 — maximum 3 (crédits)   plus de nébuleuse : l'endgame
//
// UN SEUL calcul pour le ciel (M2) et le compte à rebours (M1) : deux
// calculs finiraient par se contredire, et le joueur verrait le ciel d'une
// étape au-dessus d'un compteur de l'autre. Ce fichier est partagé À
// L'OCTET PRÈS entre les deux branches : le modifier, c'est prévenir l'autre.

import { lisCompteursFins } from './fins'
import type { StorageLike } from './records'

/** Les compteurs de fins. Même forme que `CompteursFins` de `fins.ts`
 *  (le choix à l'Observatoire, L2) : chaque valeur de 0 à 3. */
export interface CompteursFins {
  devoir: number
  liberte: number
}

export type EtapeMonde = 1 | 2 | 3 | 4

/** Le côté d'une fin finale. Il ne sert qu'à l'étape 4 : le ciel d'endgame
 *  peut différer selon que le bouclier a tenu (devoir) ou que l'humanité a
 *  disparu (liberté) — bible §13, question 5. */
export type CoteFinal = 'devoir' | 'liberte'

/** Le nombre de fins d'un même côté qui mène aux crédits (bible §9). */
export const FINS_POUR_CREDITS = 3

/**
 * Les compteurs de fins du joueur, tels que la salle du choix les a écrits
 * (`lisCompteursFins`, src/game/fins.ts). Tant que ce branchement manquait,
 * la fonction rendait zéro et le monde restait à l'étape 1 quoi qu'on ait
 * joué : le ciel et le compte à rebours ignoraient les fins. Le stockage
 * se passe pour les tests ; le jeu prend celui du navigateur.
 */
export function compteursFins(stockage?: StorageLike | null): CompteursFins {
  return stockage === undefined ? lisCompteursFins() : lisCompteursFins(stockage)
}

/** Une valeur de compteur lisible : un entier de 0 à 3. Une sauvegarde
 *  abîmée (NaN, négatif, texte) ne doit pas faire sauter le monde au bout. */
function borne(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return 0
  return Math.min(FINS_POUR_CREDITS, Math.floor(n))
}

/** L'étape du monde : le plus haut des deux compteurs, plus un. */
export function etapeMonde(c: CompteursFins): EtapeMonde {
  return (Math.max(borne(c.devoir), borne(c.liberte)) + 1) as EtapeMonde
}

/**
 * Le côté de la fin finale, ou null avant l'endgame. Si les DEUX côtés sont
 * allés au bout (l'après-crédits laisse jouer l'autre côté, bible §9), les
 * compteurs seuls ne disent pas lequel est venu d'abord : `premier` le dit
 * quand L2 le saura ; à défaut, le devoir, la fin où le monde est sauvé.
 */
export function coteFinal(c: CompteursFins, premier?: CoteFinal): CoteFinal | null {
  const d = borne(c.devoir) >= FINS_POUR_CREDITS
  const l = borne(c.liberte) >= FINS_POUR_CREDITS
  if (d && l) return premier ?? 'devoir'
  if (d) return 'devoir'
  if (l) return 'liberte'
  return null
}

/** Ce qu'une prévisualisation demande : une étape, et pour la 4 son côté. */
export interface ApercuEtape {
  etape: EtapeMonde
  cote: CoteFinal | null
}

/**
 * LA PRÉVISUALISATION par l'adresse : `?etape=1`, `2`, `3`, `4` (le devoir),
 * `4d` ou `4l` (la liberté). Le concepteur doit voir chaque étape sans jouer
 * trois fins, et sans toucher à sa sauvegarde : l'aperçu ne s'écrit nulle
 * part. Toute autre valeur est ignorée (null : le monde suit les compteurs).
 */
export function lisEtapeApercu(search: string): ApercuEtape | null {
  const v = new URLSearchParams(search).get('etape')?.trim().toLowerCase()
  if (!v) return null
  const m = /^([1-4])([dl]?)$/.exec(v)
  if (!m) return null
  const etape = Number(m[1]) as EtapeMonde
  if (etape < 4) return m[2] ? null : { etape, cote: null }
  return { etape, cote: m[2] === 'l' ? 'liberte' : 'devoir' }
}
