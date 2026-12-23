// L'ARBRE DES MÉMOIRES : le modèle, pur.
//
// L'arbre EST le diagramme de phases de l'eau. La pression monte, la
// température va vers la droite : la glace tient la gauche, le liquide le
// haut, la vapeur le bas. D'où trois familles, et le joueur lit la règle
// dans la place du nœud :
//   · un TERRITOIRE donne des GESTES, faits par le second geste (un seul
//     bouton), ou ce qui s'y ajoute ;
//   · une FRONTIÈRE donne un passage d'un état à l'autre, toujours actif, sur
//     les boutons d'état ;
//   · un SOMMET (le point triple, le point critique, le bout du liquide)
//     reste voilé tant que l'histoire ne l'a pas ouvert.
//
// Ce fichier ne sait rien du DOM, ni des registres : ce qu'est un nœud, où
// il en est pour un joueur donné, et vers quel voisin mène la croix. Le
// contenu est dans noeuds.ts, le jeu dans pont.ts, le dessin dans ecran.ts.

import type { CoteFin } from '../game/fins'
import type { GesteId } from '../game/gestes'
import type { GlyphePhases } from './glyphes'

export type Territoire = 'liquide' | 'glace' | 'vapeur' | 'frontiere' | 'sommet'

export const TERRITOIRES: readonly { id: Territoire; nom: string }[] = [
  { id: 'glace', nom: 'GLACE' },
  { id: 'frontiere', nom: 'FRONTIÈRE' },
  { id: 'liquide', nom: 'LIQUIDE' },
  { id: 'sommet', nom: 'SOMMET' },
  { id: 'vapeur', nom: 'VAPEUR' },
]

/** Ce qu'un nœud veut dire dans le jeu. */
export type Source =
  /** su depuis la sortie de cuve */
  | { sorte: 'origine' }
  /** une transformation du cycle (game/cycle.ts) */
  | { sorte: 'transfo'; id: string }
  /** une amélioration durable de l'Aîné (game/marchand.ts) */
  | { sorte: 'amelioration'; id: string }
  /** un geste ou un ajout (game/gestes.ts), au prix du nœud */
  | { sorte: 'geste' }
  /** rien encore : le nœud reste voilé */
  | { sorte: 'scelle' }

export interface NoeudArbre {
  id: string
  nom: string
  territoire: Territoire
  /** au centre, sur le plateau de 1200 × 1000 */
  x: number
  y: number
  r: number
  /** ce qu'il faut savoir avant : TOUS */
  parents: readonly string[]
  icone: GlyphePhases
  source: Source
  /** en mémoire ; null : ne s'achète pas (su d'origine, ou gagné en run) */
  prix: number | null
  /** où il se gagne, s'il ne s'achète pas */
  gagne?: string
  /** le geste qu'il met en main : il s'équipe */
  geste?: GesteId
  /** voilé tant qu'aucune fin de ce côté n'a été atteinte */
  fin?: CoteFin
  /** par quel bouton on le fait */
  acte: string
  /** ce qu'il fait, en une phrase */
  dit: string
  /** ce qu'on en fait */
  plus: string
}

/** Le plateau, tel que Blender l'a rendu (tools/images/blender/phases.py). */
export const PLATEAU = { largeur: 1200, hauteur: 1000 } as const
/** Le vide à garder entre deux nœuds, bord à bord : en dessous, l'arbre
 *  redevient un bloc (la demande d'espacement du concepteur). */
export const ECART_MIN = 34

export interface EtatArbre {
  memoire: number
  /** les nœuds sus */
  sus: ReadonlySet<string>
  /** ceux dont l'orbe est en poche : ils se tissent sans mémoire ni voie */
  orbes: ReadonlySet<string>
  /** les gestes en main, un par état */
  enMain: ReadonlySet<string>
  /** les côtés dont une fin a été atteinte */
  fins: ReadonlySet<CoteFin>
}

/** Où en est un nœud. */
export type Suite =
  | 'su'
  | 'pret' // il se tisse maintenant
  | 'cher' // la voie est ouverte, la mémoire manque
  | 'gagne' // il se prend en run
  | 'ferme' // il manque quelque chose avant lui
  | 'voile'

export interface Statut {
  suite: Suite
  /** ce qu'il en coûte de le tisser maintenant (0 : un orbe en poche) */
  prix: number
  /** les nœuds qui manquent avant lui */
  manque: string[]
}

export function statut(n: NoeudArbre, e: EtatArbre): Statut {
  const manque = n.parents.filter((p) => !e.sus.has(p))
  const s = (suite: Suite, prix = n.prix ?? 0): Statut => ({
    suite,
    prix,
    manque,
  })
  if (e.sus.has(n.id)) return s('su')
  if (n.source.sorte === 'scelle' || (n.fin && !e.fins.has(n.fin))) return s('voile')
  // l'orbe en main, rien ne retient : c'est la règle du cycle depuis toujours
  if (e.orbes.has(n.id)) return s('pret', 0)
  if (n.prix === null) return s('gagne')
  if (manque.length > 0) return s('ferme')
  return s(e.memoire >= n.prix ? 'pret' : 'cher')
}

export function noeud(noeuds: readonly NoeudArbre[], id: string): NoeudArbre | null {
  return noeuds.find((n) => n.id === id) ?? null
}

// ---- LES LIENS ----------------------------------------------------------------

export interface Lien {
  de: string
  vers: string
}

/** Les conduites que le plateau montre. Une FRONTIÈRE n'en a pas : elle est
 *  déjà posée sur la ligne qui sépare ses deux états, et la doubler de deux
 *  tuyaux brouillait le dessin. Restent les deux premières, qui disent par où
 *  l'on entre dans chaque territoire. */
export function liens(noeuds: readonly NoeudArbre[]): Lien[] {
  const out: Lien[] = []
  for (const n of noeuds) {
    const montre = n.territoire !== 'frontiere' && n.territoire !== 'sommet'
    const entree = n.id === 'solidification' || n.id === 'vaporisation' || n.id === 'miroir'
    if (montre || entree) for (const p of n.parents) out.push({ de: p, vers: n.id })
  }
  return out
}

/** Le tracé d'une conduite, bord à bord, à peine cintrée. */
export function traceLien(a: Pick<NoeudArbre, 'x' | 'y' | 'r'>, b: Pick<NoeudArbre, 'x' | 'y' | 'r'>): string {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const l = Math.hypot(dx, dy) || 1
  const u = dx / l
  const v = dy / l
  const fleche = Math.min(16, l * 0.07)
  const x0 = a.x + u * a.r
  const y0 = a.y + v * a.r
  const x1 = b.x - u * b.r
  const y1 = b.y - v * b.r
  const f = (n: number): string => n.toFixed(1)
  return `M${f(x0)} ${f(y0)}Q${f((x0 + x1) / 2 - v * fleche)} ${f((y0 + y1) / 2 + u * fleche)} ${f(x1)} ${f(y1)}`
}

/** Les trois frontières du diagramme, du point triple vers leurs bords : les
 *  mêmes points que le rendu du plateau (phases.py), pour que la lumière
 *  coule exactement dans la rainure. */
const TRIPLE = [455, 600]
const CRITIQUE = [965, 300]
const FRONTIERES: Readonly<Record<string, readonly (readonly number[])[]>> = {
  fusion: [TRIPLE, [437, 440], [408, 250], [380, 40]],
  vapo: [TRIPLE, [640, 562], [820, 455], CRITIQUE],
  subli: [TRIPLE, [372, 700], [250, 800], [40, 892]],
}
/** Quel savoir allume quelle frontière. */
export const ALLUME: Readonly<Record<string, readonly string[]>> = {
  fusion: ['solidification'],
  vapo: ['vaporisation'],
  subli: ['sublimation', 'condensation'],
}

export function traceFrontiere(nom: string): string {
  const q = FRONTIERES[nom]
  const p = [q[0], ...q, q[q.length - 1]]
  let d = `M${q[0].join(' ')}`
  for (let i = 1; i < p.length - 2; i++) {
    const c1 = [0, 1].map((j) => (p[i][j] + (p[i + 1][j] - p[i - 1][j]) / 6).toFixed(1))
    const c2 = [0, 1].map((j) => (p[i + 1][j] - (p[i + 2][j] - p[i][j]) / 6).toFixed(1))
    d += `C${c1.join(' ')} ${c2.join(' ')} ${p[i + 1].join(' ')}`
  }
  return d
}

/** Le chemin que la mémoire suit pour atteindre un nœud, depuis le
 *  regroupement : de parent en parent, par le premier. */
export function cheminVers(noeuds: readonly NoeudArbre[], id: string): string[] {
  const out: string[] = []
  let n = noeud(noeuds, id)
  while (n && !out.includes(n.id)) {
    out.unshift(n.id)
    n = n.parents.length > 0 ? noeud(noeuds, n.parents[0]) : null
  }
  return out
}

// ---- LA CROIX -------------------------------------------------------------------

export type Direction = 'haut' | 'bas' | 'gauche' | 'droite'
const VECTEUR: Readonly<Record<Direction, readonly [number, number]>> = {
  haut: [0, -1],
  bas: [0, 1],
  gauche: [-1, 0],
  droite: [1, 0],
}

/** Le voisin dans une direction : le plus près, l'écart de côté comptant
 *  double (sinon « droite » partait volontiers en diagonale). */
export function voisin(noeuds: readonly NoeudArbre[], id: string, dir: Direction): string | null {
  const a = noeud(noeuds, id)
  if (!a) return noeuds[0]?.id ?? null
  const [ux, uy] = VECTEUR[dir]
  let mieux: string | null = null
  let score = Infinity
  for (const b of noeuds) {
    if (b.id === id) continue
    const dx = b.x - a.x
    const dy = b.y - a.y
    const devant = dx * ux + dy * uy
    const cote = Math.abs(dx * uy + dy * ux)
    const s = devant + cote * 2.1
    if (devant > 12 && s < score) {
      score = s
      mieux = b.id
    }
  }
  return mieux
}

/** Le territoire suivant (LB / RB), et par où l'on y entre : ce qui s'y
 *  tisse, sinon son premier nœud. */
export function territoireVoisin(noeuds: readonly NoeudArbre[], id: string, sens: 1 | -1, e: EtatArbre): string | null {
  const ici = TERRITOIRES.findIndex((t) => t.id === (noeud(noeuds, id)?.territoire ?? 'liquide'))
  const t = TERRITOIRES[(ici + sens + TERRITOIRES.length) % TERRITOIRES.length].id
  const la = noeuds.filter((n) => n.territoire === t)
  return (la.find((n) => statut(n, e).suite === 'pret') ?? la[0])?.id ?? null
}

/** La table tient-elle debout ? Une ligne par défaut : un nœud qui en touche
 *  un autre, un parent inconnu, une boucle, un nœud hors du plateau. */
export function verifieArbre(noeuds: readonly NoeudArbre[]): string[] {
  const out: string[] = []
  const ids = new Set(noeuds.map((n) => n.id))
  if (ids.size !== noeuds.length) out.push('deux nœuds portent le même id')
  for (const [i, n] of noeuds.entries()) {
    for (const p of n.parents) if (!ids.has(p)) out.push(`${n.id} : parent inconnu « ${p} »`)
    if (cheminVers(noeuds, n.id).length > noeuds.length) out.push(`${n.id} : boucle`)
    if (n.x - n.r < 40 || n.x + n.r > PLATEAU.largeur - 40 || n.y - n.r < 40 || n.y + n.r > PLATEAU.hauteur - 40)
      out.push(`${n.id} : hors du plateau`)
    for (const m of noeuds.slice(i + 1)) {
      const vide = Math.hypot(n.x - m.x, n.y - m.y) - n.r - m.r
      if (vide < ECART_MIN) out.push(`${n.id} et ${m.id} : ${vide.toFixed(0)} unités entre eux, il en faut ${ECART_MIN}`)
    }
  }
  return out
}
