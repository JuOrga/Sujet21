// LES FINS — le devoir et la liberté (bible du lore, docs/lore.md §9).
//
// Deux compteurs SÉPARÉS, trois emplacements chacun : les trois miroirs du
// télescope d'un côté, les trois éléments de la capsule de l'autre. Toute
// fin atteinte remplit un emplacement — il n'existe pas de fin incomplète,
// et aucune question de quantité : arriver petit ou gros à l'Observatoire
// ne change rien. Trois du même côté : les crédits ; ce côté-là se FERME,
// l'autre garde ses emplacements.
//
// Pourquoi un registre À PART, et pas un champ de plus dans records.ts ?
// Parce que d'autres chantiers lisent ce compteur sans rien d'autre des
// registres : le ciel du hub et le compte à rebours avancent au rythme du
// PLUS HAUT des deux compteurs (bible §6). Une clé à elle se lit d'un
// appel, sans instancier les registres ni risquer leurs migrations — et
// le passage au nouveau système de fins n'a rien à migrer : l'ancienne
// fin unique (« fin-miroir », « fin-jouee ») n'avait pas de compteur, le
// concepteur a tranché qu'elle pouvait être oubliée.

import type { StorageLike } from './records'

export type CoteFin = 'devoir' | 'liberte'

/** Les deux compteurs, chacun de 0 à EMPLACEMENTS_FIN. */
export interface CompteursFins {
  devoir: number
  liberte: number
}

/** Trois miroirs, trois éléments de capsule : trois fins d'un même côté
 *  font les crédits. */
export const EMPLACEMENTS_FIN = 3

export const CLE_FINS = 'projet21.fins.v1'

/** Les trois éléments de la capsule, DANS L'ORDRE IMPOSÉ (bible §9) : la
 *  coque de glace, puis le gaz inséré dedans, puis le liquide qui chasse
 *  le gaz et propulse. L'élément n se pose à la n-ième fin liberté. */
export const ELEMENTS_CAPSULE = ['coque', 'gaz', 'liquide'] as const
export type ElementCapsule = (typeof ELEMENTS_CAPSULE)[number]

function borne(n: unknown): number {
  const v = typeof n === 'number' && Number.isFinite(n) ? Math.floor(n) : 0
  return Math.max(0, Math.min(EMPLACEMENTS_FIN, v))
}

function stockageParDefaut(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/** LA LECTURE SEULE des compteurs — l'entrée des autres chantiers (le ciel,
 *  le compte à rebours). Jamais d'exception : sans sauvegarde, ou si elle
 *  est corrompue, c'est le départ (0 et 0). */
export function lisCompteursFins(
  stockage: StorageLike | null = stockageParDefaut(),
): CompteursFins {
  try {
    const brut = stockage?.getItem(CLE_FINS)
    if (!brut) return { devoir: 0, liberte: 0 }
    const d = JSON.parse(brut) as Partial<CompteursFins> | null
    return { devoir: borne(d?.devoir), liberte: borne(d?.liberte) }
  } catch {
    return { devoir: 0, liberte: 0 }
  }
}

/** Le PLUS HAUT des deux compteurs — ce qui fait avancer le ciel et le
 *  compte à rebours (bible §6). Pas la somme : à 2 devoir contre 1
 *  liberté, une fin liberté laisse le maximum à 2. */
export function maxFins(c: CompteursFins): number {
  return Math.max(c.devoir, c.liberte)
}

/** Un côté est FERMÉ quand ses trois emplacements sont pleins : sa fin
 *  finale est jouée, il ne reste que l'autre. */
export function coteFerme(c: CompteursFins, cote: CoteFin): boolean {
  return c[cote] >= EMPLACEMENTS_FIN
}

/** Les CRÉDITS ont-ils été vus ? Trois fins d'un même côté suffisent. */
export function creditsAtteints(c: CompteursFins): boolean {
  return coteFerme(c, 'devoir') || coteFerme(c, 'liberte')
}

/** Reste-t-il un choix à faire à l'Observatoire ? Non quand les deux côtés
 *  sont pleins : il n'y a plus d'emplacement nulle part. */
export function choixOuvert(c: CompteursFins): boolean {
  return !coteFerme(c, 'devoir') || !coteFerme(c, 'liberte')
}

/** Ce qu'une fin vient de remplir. `rang` est le numéro de l'emplacement
 *  (1 à 3) ; `finale` dit que c'est le troisième — la fin finale de ce
 *  côté, celle des crédits. */
export interface FinNotee {
  cote: CoteFin
  rang: number
  finale: boolean
  compteurs: CompteursFins
}

/** Le registre des fins, en écriture. Un seul écrivain : le choix fait
 *  dans la salle de l'Observatoire. */
export class RegistreFins {
  private stockage: StorageLike | null

  constructor(stockage: StorageLike | null = stockageParDefaut()) {
    this.stockage = stockage
  }

  compteurs(): CompteursFins {
    return lisCompteursFins(this.stockage)
  }

  /** Remplit l'emplacement suivant du côté choisi. Null si ce côté est
   *  déjà fermé : la salle ne doit pas le proposer, et un appel de trop ne
   *  doit pas faire déborder le compteur. */
  noteFin(cote: CoteFin): FinNotee | null {
    const c = this.compteurs()
    if (coteFerme(c, cote)) return null
    const apres: CompteursFins = { ...c, [cote]: c[cote] + 1 }
    try {
      this.stockage?.setItem(CLE_FINS, JSON.stringify(apres))
    } catch {
      // stockage plein ou interdit : la fin se joue, sans persistance
    }
    return {
      cote,
      rang: apres[cote],
      finale: apres[cote] >= EMPLACEMENTS_FIN,
      compteurs: apres,
    }
  }

  /** Repart de zéro (l'effacement des registres). */
  efface(): void {
    try {
      this.stockage?.removeItem(CLE_FINS)
    } catch {
      // rien à effacer
    }
  }
}
