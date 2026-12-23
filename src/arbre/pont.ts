// LE PONT ENTRE L'ARBRE ET LE JEU : ce que chaque nœud veut dire AUJOURD'HUI.
//
// L'arbre ne tient aucun registre. Le jeu a déjà les siens : des
// transformations qui se tissent avec un orbe, des améliorations durables de
// l'Aîné, des gestes appris (rangés parmi ces améliorations, sous un préfixe).
// Trois règles, toutes ici :
//
//   1. LE PRIX d'une transformation ou d'une amélioration est celui du JEU,
//      pas de la table : le même objet ne peut pas coûter deux prix ;
//   2. rien ne se RETIRE : ce qui a été acheté avant l'arbre s'y montre su ;
//   3. l'arbre épargne l'aller-retour chez l'Aîné (l'orbe s'achète et se tisse
//      dans le même geste), il ne change pas le prix.
//
// Pur : ni écran, ni main.ts, seulement ce qu'il lit des registres.

import { transfoTenue } from '../game/cycle'
import type { CoteFin } from '../game/fins'
import { cleGeste, gesteEnMain, gestesAppris, type Equipement, type GesteId } from '../game/gestes'
import { amelioration, ouSeGagne, prixOrbe } from '../game/marchand'
import { NOEUDS_ARBRE } from './noeuds'
import { statut, type EtatArbre, type NoeudArbre } from './modele'

/** Ce que le pont lit et écrit (game/records.ts le remplit tel quel, aux
 *  fins près, qui ont leur propre registre). */
export interface RegistresArbre {
  memoire(): number
  eveilAcquis(): string[]
  verrousCycle(): string[]
  orbes(): string[]
  ameliorations(): string[]
  equipement(): Equipement
  fins(): Readonly<Record<CoteFin, number>>
  acheteOrbe(id: string, prix: number): boolean
  tisseAvecOrbe(id: string): boolean
  acheteAmelioration(id: string, prix: number): boolean
  equipeGeste(id: GesteId): boolean
}

/** Cette transformation du cycle a-t-elle un nœud sur l'arbre ? Fusion et
 *  liquéfaction n'en ont pas : offertes d'origine, elles ne se tissent que
 *  sous un verrou de régie — main.ts rouvre alors l'ancien écran pour elles. */
export function transfoSurLArbre(id: string): boolean {
  return NOEUDS_ARBRE.some((n) => n.source.sorte === 'transfo' && n.source.id === id)
}

/** La table telle que le JEU la montre : les prix et les lieux du marchand. */
export function noeudsEnJeu(table: readonly NoeudArbre[] = NOEUDS_ARBRE): NoeudArbre[] {
  return table.map((n) => {
    if (n.source.sorte === 'transfo') {
      const gagne = ouSeGagne(n.source.id)
      return { ...n, prix: prixOrbe(n.source.id), ...(gagne ? { gagne } : {}) }
    }
    if (n.source.sorte === 'amelioration') return { ...n, prix: amelioration(n.source.id)?.prix ?? null }
    return n
  })
}

/** L'instantané que l'écran dessine. */
export function etatEnJeu(reg: RegistresArbre, noeuds: readonly NoeudArbre[]): EtatArbre {
  const acquis = reg.eveilAcquis()
  const verrous = reg.verrousCycle()
  const poche = reg.orbes()
  const durables = reg.ameliorations()
  const sus = new Set<string>()
  const orbes = new Set<string>()
  for (const n of noeuds) {
    const s = n.source
    if (s.sorte === 'origine') sus.add(n.id)
    else if (s.sorte === 'transfo') {
      if (transfoTenue(s.id, acquis, verrous)) sus.add(n.id)
      else if (poche.includes(s.id)) orbes.add(n.id)
    } else if (s.sorte === 'amelioration') {
      if (durables.includes(s.id)) sus.add(n.id)
    } else if (s.sorte === 'geste' && durables.includes(cleGeste(n.id))) sus.add(n.id)
  }
  const appris = gestesAppris(durables)
  const enMain = new Set<string>()
  for (const etat of ['eau', 'glace', 'vapeur'] as const) {
    const g = gesteEnMain(etat, appris, reg.equipement())
    if (g) enMain.add(g.id)
  }
  const f = reg.fins()
  const fins = new Set<CoteFin>()
  if (f.devoir > 0) fins.add('devoir')
  if (f.liberte > 0) fins.add('liberte')
  return { memoire: reg.memoire(), sus, orbes, enMain, fins }
}

/** Tisse un nœud par le chemin que le jeu connaît déjà. Le statut se relit
 *  ici : l'écran ne décide pas de ce qui est permis. false : rien n'a bougé. */
export function tisseEnJeu(reg: RegistresArbre, noeuds: readonly NoeudArbre[], id: string): boolean {
  const n = noeuds.find((x) => x.id === id)
  if (!n || statut(n, etatEnJeu(reg, noeuds)).suite !== 'pret') return false
  const s = n.source
  if (s.sorte === 'transfo') {
    if (!reg.orbes().includes(s.id) && !(n.prix !== null && reg.acheteOrbe(s.id, n.prix))) return false
    return reg.tisseAvecOrbe(s.id)
  }
  if (n.prix === null) return false
  if (s.sorte === 'amelioration') return reg.acheteAmelioration(s.id, n.prix)
  return s.sorte === 'geste' && reg.acheteAmelioration(cleGeste(n.id), n.prix)
}

/** Prend le geste d'un nœud en main, pour son état. */
export function prendEnJeu(reg: RegistresArbre, n: Pick<NoeudArbre, 'geste'>): boolean {
  return !!n.geste && reg.equipeGeste(n.geste)
}
