// LE DÉPÔT DE LA DERNIÈRE MORT : ce que le volume laisse derrière lui quand
// une run s'arrête sans boucler l'expédition (lore, 28/11 : « à la
// FromSoft »). Jusqu'ici la fin de run confisquait TOUTE la bourse — le
// condensat ramassé ne servait qu'à la run en cours, et mourir en tenant
// 400 cL ne laissait rien. Désormais :
//
//  · la mort sur le DERNIER échantillon, ou l'ABANDON de la descente,
//    laisse un dépôt : la salle où l'on était, l'endroit où le corps s'est
//    défait, et les DEUX TIERS du condensat en poche (le dernier tiers part
//    à la purge, comme avant) ;
//  · une reprise sur échantillon de secours n'est pas une mort : rien ;
//  · SEULE LA DERNIÈRE compte : un nouveau dépôt remplace l'ancien, qu'on
//    l'ait atteint ou non ;
//  · la run suivante PROPOSE forcément la salle : elle s'injecte au premier
//    rang du premier module à salles qu'on entre — quel que soit le départ
//    ou le module, même d'un autre biome que celui de la mort ;
//  · y passer rend le dépôt et 5 de mémoire ;
//  · une expédition bouclée à l'Observatoire efface le dépôt en attente.
//
// Tout ici est pur : aucun DOM, aucun stockage. main.ts écrit et relit le
// dépôt (clé CLE_DEPOT, dans le coffre : il suit l'emplacement de
// sauvegarde), décide quand on meurt ; ce module dit ce que vaut le dépôt,
// comment il se lit, et où il se pose sur la mini-carte.

import type { LevelDef } from './level'
import type { MiniCarte } from './voiesModule'

/** La clé du dépôt dans le coffre (l'emplacement actif). */
export const CLE_DEPOT = 'sujet21-depot-v1'

/** La part de la bourse que le dépôt garde : deux tiers (lore, 28/11). */
export const PART_DEPOT = 2 / 3

/** La mémoire rendue en plus du condensat quand on passe par la salle. */
export const MEMOIRE_DEPOT = 5

/** La voie où le dépôt se pose au premier rang : celle du MILIEU. Au
 *  premier rang les trois voies sont des portes (portesDuRang) — n'importe
 *  laquelle serait proposée —, mais le milieu a deux voisines : la suite du
 *  module reste ouverte des deux côtés après le détour. */
export const VOIE_DEPOT = 1

export interface DepotCondensat {
  /** le condensat gardé, en cL (déjà réduit aux deux tiers) */
  cl: number
  /** la salle où la run s'est arrêtée, sérialisée (levelIO.serializeLevel
   *  relu en objet) — null : la mort a eu lieu hors d'une salle rejouable
   *  (mini-jeu, économat), la porte du dépôt ouvrira alors la salle que le
   *  nœud prévoyait, avec le dépôt au départ */
  salle: unknown | null
  /** le code de la salle, pour la porte et les journaux (vide sans salle) */
  code: string
  /** l'endroit où le corps s'est défait (ou se tenait à l'abandon) */
  x: number
  y: number
  /** le module où la run s'est arrêtée (l'info du relevé, pas la règle) */
  module: string
  /** comment la run s'est arrêtée */
  cause: 'mort' | 'abandon'
}

/** Ce que le dépôt garde d'une bourse : les deux tiers, arrondis au cL
 *  inférieur — la purge ne rend jamais plus qu'on ne tenait. */
export function clDuDepot(enPoche: number): number {
  if (!Number.isFinite(enPoche) || enPoche <= 0) return 0
  return Math.floor(Math.round(enPoche) * PART_DEPOT + 1e-9)
}

/** Relit un dépôt du stockage, en tolérant le pire : un texte cassé ou
 *  incomplet ne laisse pas de dépôt fantôme (null). */
export function litDepot(brut: unknown): DepotCondensat | null {
  if (typeof brut !== 'object' || brut === null) return null
  const o = brut as Record<string, unknown>
  const cl = Number(o.cl)
  const x = Number(o.x)
  const y = Number(o.y)
  if (!Number.isFinite(cl) || cl < 0 || !Number.isFinite(x) || !Number.isFinite(y)) return null
  const salle = typeof o.salle === 'object' && o.salle !== null ? o.salle : null
  return {
    cl: Math.floor(cl),
    salle,
    code: typeof o.code === 'string' ? o.code : '',
    x,
    y,
    module: typeof o.module === 'string' ? o.module : '',
    cause: o.cause === 'abandon' ? 'abandon' : 'mort',
  }
}

/** LE POINT DU DÉPÔT dans la salle rejouée : là où le corps s'est défait —
 *  sauf si ce point est hors de la cuve ou dans une paroi (le corps s'était
 *  tassé contre, ou la salle rejouée n'est pas la même) : le dépôt revient
 *  alors au point de départ, toujours atteignable. `franc` dit si un point
 *  est libre de toute pièce (condensat.ts, pointFranc). */
export function pointDuDepot(
  d: Pick<DepotCondensat, 'x' | 'y' | 'code'>,
  lv: Pick<LevelDef, 'bounds' | 'spawn' | 'code'>,
  franc: (x: number, y: number) => boolean,
): { x: number; y: number } {
  const b = lv.bounds
  const marge = 40
  const dedans = d.x > b.minX + marge && d.x < b.maxX - marge && d.y > b.minY + marge && d.y < b.maxY - marge
  if (d.code === lv.code && dedans && franc(d.x, d.y)) return { x: d.x, y: d.y }
  return { x: lv.spawn.x, y: lv.spawn.y }
}

/** LE DÉPÔT SUR LA MINI-CARTE : le nœud du milieu au premier rang devient
 *  la salle du dépôt — une salle (jamais une halte ni une rencontre), sans
 *  prime ni pioche du pool, ses coursives gardées. Rend une copie : le
 *  tissage, pur et retissé depuis sa graine, n'est jamais modifié en place. */
export function injecteDepot(mc: MiniCarte): MiniCarte {
  const premier = mc.rangs[0]
  if (!premier || premier.length === 0) return mc
  const v = Math.min(VOIE_DEPOT, premier.length - 1)
  return {
    ...mc,
    rangs: mc.rangs.map((rang, r) =>
      r !== 0
        ? rang
        : rang.map((nd) =>
            nd.voie !== v ? nd : { ...nd, nature: 'salle' as const, ecrite: false, prime: null, depot: true },
          ),
    ),
  }
}
