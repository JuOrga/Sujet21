// LES GESTES DE L'ARBRE : ce que le joueur a appris, et ce qu'il a en main.
//
// La règle du concepteur (« pas juste du buff ») : un nœud de l'arbre n'est jamais
// un pourcentage, c'est quelque chose que le corps SAIT FAIRE. La plupart
// passent par UN SEUL bouton neuf, le SECOND GESTE : un par état (eau, glace,
// vapeur), choisi librement au hub et aux nœuds. Les autres s'ajoutent à un
// bouton qui existe déjà (se geler, se vaporiser, se rassembler).
//
// Pur : ni solveur, ni registres, ni DOM. sim/gestes.ts les fait ; main.ts
// branche les mains ; l'arbre les vend.

import type { EtatManuel } from './input'

export type GesteId =
  | 'dash' | 'filament' | 'part' | 'miroir' // en eau
  | 'fissure' | 'crampon' | 'eclat' // en glace
  | 'virage' | 'souffle' | 'aspiration' // en vapeur

/** Ce qui s'ajoute à un geste, ou à un bouton d'état : rien à équiper. */
export type AjoutId =
  | 'ancrage' | 'boulet' | 'grappin' | 'reveil'
  | 'fissure2' | 'detente' | 'cale'
  | 'lacet' | 'courant' | 'charge'
  | 'coque' | 'precipitation' | 'mue' | 'capsule'

export interface GesteDef {
  id: GesteId
  nom: string
  etat: EtatManuel
  /** tenu : le bouton reste enfoncé tant que le geste dure */
  tenu: boolean
  /** où regarde le stick : 'devant' = il montre où l'on envoie le geste ;
   *  'pousse' = il montre où l'on VEUT ALLER, comme pour le jet */
  stick: 'devant' | 'pousse'
}

export const GESTES: readonly GesteDef[] = [
  { id: 'dash', nom: 'Dash d’eau', etat: 'eau', tenu: false, stick: 'pousse' },
  { id: 'filament', nom: 'Filament', etat: 'eau', tenu: true, stick: 'devant' },
  { id: 'part', nom: 'Part laissée', etat: 'eau', tenu: false, stick: 'devant' },
  { id: 'miroir', nom: 'Le miroir', etat: 'eau', tenu: true, stick: 'devant' },
  { id: 'fissure', nom: 'Fissure', etat: 'glace', tenu: false, stick: 'devant' },
  { id: 'crampon', nom: 'Crampon', etat: 'glace', tenu: true, stick: 'devant' },
  { id: 'eclat', nom: 'Éclat', etat: 'glace', tenu: false, stick: 'devant' },
  { id: 'virage', nom: 'Virage', etat: 'vapeur', tenu: false, stick: 'devant' },
  { id: 'souffle', nom: 'Souffle', etat: 'vapeur', tenu: false, stick: 'devant' },
  { id: 'aspiration', nom: 'Aspiration', etat: 'vapeur', tenu: true, stick: 'devant' },
]

export const AJOUTS: readonly AjoutId[] = [
  'ancrage', 'boulet', 'grappin', 'reveil', 'fissure2', 'detente', 'cale',
  'lacet', 'courant', 'charge', 'coque', 'precipitation', 'mue', 'capsule',
]

export type Equipement = Partial<Record<EtatManuel, GesteId>>

export function geste(id: string): GesteDef | null {
  return GESTES.find((g) => g.id === id) ?? null
}

/** Est-ce un geste ou un ajout que l'arbre vend ? */
export function estGesteDeLArbre(id: string): boolean {
  return geste(id) !== null || (AJOUTS as readonly string[]).includes(id)
}

/** Les registres rangent les gestes appris parmi les améliorations durables,
 *  sous ce préfixe : « souffle » y désigne déjà le second échantillon. */
export const PREFIXE_GESTE = 'geste-'
export const cleGeste = (id: string): string => PREFIXE_GESTE + id
export function gestesAppris(ameliorations: readonly string[]): string[] {
  return ameliorations.filter((a) => a.startsWith(PREFIXE_GESTE)).map((a) => a.slice(PREFIXE_GESTE.length)).filter(estGesteDeLArbre)
}

/** Le geste EN MAIN pour cet état. Un choix qui ne vaut plus (jamais appris,
 *  ou d'un autre état) laisse la place au premier geste appris : qui vient
 *  d'acheter son premier geste l'a en main sans rien régler. */
export function gesteEnMain(etat: EtatManuel, appris: readonly string[], equipe: Equipement): GesteDef | null {
  const choisi = equipe[etat]
  if (choisi && appris.includes(choisi)) {
    const g = geste(choisi)
    if (g?.etat === etat) return g
  }
  return GESTES.find((g) => g.etat === etat && appris.includes(g.id)) ?? null
}

/** Prend un geste en main : l'état se lit sur le geste. L'entrée ne change pas. */
export function equipe(e: Equipement, id: GesteId): Equipement {
  const g = geste(id)
  return g ? { ...e, [g.etat]: id } : e
}

/** Relit un équipement stocké : ce qui n'a pas de sens tombe sans bruit. */
export function litEquipement(brut: unknown): Equipement {
  const out: Equipement = {}
  if (!brut || typeof brut !== 'object') return out
  for (const g of GESTES) if ((brut as Record<string, unknown>)[g.etat] === g.id) out[g.etat] = g.id
  return out
}
