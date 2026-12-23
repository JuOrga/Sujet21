// LE MARCHAND DU HUB : l'Aîné, alias « Sujet 1 », vend ce qui DURE.
//
// L'Aîné est une part ancienne du volume — ou un autre : la bible du lore
// (§8) veut l'ambiguïté, aucun texte ne doit trancher.
//
// La décision du concepteur (03/09) : le condensat se perd à la fin de la
// run ; la mémoire est la monnaie durable ; les ORBES d'essence de
// conscience s'achètent ici contre de la mémoire (ou se trouvent en run),
// et l'écran des mémoires les dépense pour tisser les transformations. Le
// marchand vend aussi d'autres AMÉLIORATIONS DURABLES — elles valent à
// chaque descente, pour toujours, là où les provisions du comptoir ne
// valent que pour la suivante.
//
// Ce fichier est le CATALOGUE, pur : ce qui est en vente et à quel prix.
// Les prix des orbes sont ceux du cycle (TransfoCycle.cout) — une seule
// table de valeurs, pas deux qui divergent en silence. L'inventaire et les
// achats vivent dans records.ts ; l'étal, dans main.ts.

import { ORBES, type Orbe } from './carteStation'
import { TRANSFOS_CYCLE, transfoCycle, transfoTenue } from './cycle'
import { GEL_PARTOUT } from './gelPartout'

export interface Amelioration {
  id: string
  nom: string
  detail: string
  icone: string
  prix: number // en mémoire
  /** La transformation qu'il faut déjà tenir : sans elle l'amélioration
   *  n'aurait aucun effet, et l'étal ne vend pas du vent. */
  exige?: string
}

/** Les améliorations durables. Trois pour commencer, puis la soupape — des provisions du
 *  comptoir rendues permanentes : ce sont les effets que le joueur connaît
 *  déjà, et le prix dit qu'on les achète une fois pour toutes. À étoffer
 *  avec le concepteur. */
export const AMELIORATIONS: readonly Amelioration[] = [
  {
    id: 'reserve',
    nom: 'RÉSERVE ÉLARGIE',
    detail: '+0,5 L à la bonbonne au départ de CHAQUE descente, pour toujours',
    icone: '🫙',
    prix: 12,
  },
  {
    id: 'souffle',
    nom: 'SECOND ÉCHANTILLON',
    detail: '+1 vie au départ de chaque descente, pour toujours',
    icone: '💠',
    prix: 20,
  },
  {
    // LE SECOURS DE LA BONBONNE (game/bonbonne.ts) : donné d'office, il
    // retirait sa tension à la descente — c'est un achat (27/11), et le plus
    // cher du rayon : il rattrape une fin de course à chaque salle.
    id: 'secours',
    nom: 'SOUPAPE DE SECOURS',
    detail: 'à la dernière impulsion, la bonbonne se verse TOUTE SEULE dans le corps — à chaque descente, pour toujours',
    icone: '🛟',
    prix: 25,
  },
  {
    id: 'flair',
    nom: 'FLAIR DE CACHETTE',
    detail: 'les voiles du premier tableau tombent d’emblée, à chaque descente',
    icone: '🗝️',
    prix: 15,
  },
  {
    // LA GLACE VI (game/gelPartout.ts, demande du 23/12) : au prix des
    // deux grandes transformations, parce qu'elle lève des obstacles de salle
    // là où les autres améliorations ne donnent qu'une provision de plus.
    id: GEL_PARTOUT,
    nom: 'GLACE VI',
    detail: 'la glace prend et tient partout : zones d’eau ou de vapeur imposées, chaudières',
    icone: '❄️',
    prix: 60,
    exige: 'solidification',
  },
]

export function amelioration(id: string): Amelioration | null {
  return AMELIORATIONS.find((a) => a.id === id) ?? null
}

/** Ce qu'il faut tisser d'abord pour que l'amélioration serve — le nom de la
 *  transformation, ou null : elle se vend. */
export function manquePour(
  a: Pick<Amelioration, 'exige'>,
  tissees: readonly string[],
  verrous: readonly string[] = [],
): string | null {
  if (!a.exige || transfoTenue(a.exige, tissees, verrous)) return null
  return transfoCycle(a.exige)?.nom ?? a.exige
}

/** LES ORBES QUI NE SE VENDENT PAS : ils se gagnent en run, à un endroit
 *  dit. La solidification se prend au NŒUD 1 (décision du 03/12,
 *  docs/mecaniques-biomes.md §4 bis) : restée à l'étal, le nœud n'aurait
 *  plus rien offert à qui l'avait achetée avant d'y passer. Ceux qui la
 *  tiennent déjà la gardent — rien ne se reprend, l'étal seul change.
 *  La vaporisation a suivi le même chemin au NŒUD 2 (décision du 23/12). */
export const ORBES_HORS_ETAL: Readonly<Record<string, string>> = {
  solidification: 'AU NŒUD DES COURSIVES',
  vaporisation: 'AU SECOND NŒUD DES COURSIVES',
}

/** Où se trouve un orbe qui n'est pas à l'étal — null : il se vend. */
export function ouSeGagne(id: string): string | null {
  return ORBES_HORS_ETAL[id] ?? null
}

/** Le prix d'un orbe au marchand — celui de sa transformation. Un orbe
 *  d'état, une transformation mystère, ou un orbe qui se gagne en run
 *  (ORBES_HORS_ETAL) n'est pas en vente : null. */
export function prixOrbe(id: string): number | null {
  const t = transfoCycle(id)
  if (!t || t.etat === 'mystere' || ouSeGagne(id) !== null) return null
  return t.cout
}

export interface OrbeEnVente extends Orbe {
  prix: number
  desc: string
}

/** L'étal des orbes : les transformations non mystères, dans l'ordre du
 *  cycle. Les orbes offerts d'origine (fusion, liquéfaction) y figurent —
 *  ils ne servent que sous verrou narratif, et l'étal le dira. */
export function orbesEnVente(): OrbeEnVente[] {
  const out: OrbeEnVente[] = []
  for (const t of TRANSFOS_CYCLE) {
    const prix = prixOrbe(t.id)
    if (prix === null) continue
    const o = ORBES.find((x) => x.id === t.id)
    if (!o) continue
    out.push({ ...o, prix, desc: t.desc })
  }
  return out
}
