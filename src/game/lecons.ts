// LES DEUX LEÇONS DES NŒUDS : la glace au premier, la vapeur au second.
//
// Au nœud d'une colonne, tant que l'état qu'il donne manque, il n'y a qu'une
// porte : sa leçon. Qui tient déjà l'état retrouve au nœud son tableau
// ordinaire. Une seule table, pour que la carte, le choix des salles et les
// aides de conception ne divergent pas.

import { placeDe } from './carteNeoRegles'
import type { LevelDef } from './level'
import { ORBE_DU_NOEUD_1, TABLEAU_LECON_GLACE } from './leconGlace'
import { ORBE_DU_NOEUD_2, TABLEAU_LECON_VAPEUR } from './leconVapeur'

export interface Lecon {
  /** la colonne du nœud qui la donne */
  colonne: 1 | 2
  /** l'orbe qui attend dans la salle */
  orbe: string
  tableau: LevelDef
  /** ce que dit la porte, au choix des salles */
  etiquette: string
}

export const LECONS: readonly Lecon[] = [
  { colonne: 1, orbe: ORBE_DU_NOEUD_1, tableau: TABLEAU_LECON_GLACE, etiquette: 'LA LEÇON DE GLACE — L’ORBE DE SOLIDIFICATION ATTEND AU SAS' },
  { colonne: 2, orbe: ORBE_DU_NOEUD_2, tableau: TABLEAU_LECON_VAPEUR, etiquette: 'LA LEÇON DE VAPEUR — L’ORBE DE VAPORISATION ATTEND AU SAS' },
]

/** La leçon qui se joue à l'entrée de ce module, ou null. `orbesAcquis` : en
 *  poche ou tissés, la liste que lisent les cadenas de la carte. */
export function leconPour(moduleId: string | null | undefined, orbesAcquis: readonly string[]): Lecon | null {
  if (!moduleId) return null
  const p = placeDe(moduleId)
  if (p.genre !== 'noeud') return null
  return LECONS.find((l) => l.colonne === p.colonne && !orbesAcquis.includes(l.orbe)) ?? null
}

/** L'aide de conception : ?lecon=glace, ?lecon=vapeur. */
export function leconParNom(nom: string | null): Lecon | null {
  if (nom === 'glace') return LECONS[0]
  if (nom === 'vapeur') return LECONS[1]
  return null
}
