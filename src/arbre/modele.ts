// L'ARBRE DES MÉMOIRES — le modèle, pur.
//
// La demande du concepteur (05/12) : à la place de l'écran du cycle, un
// ARBRE DE COMPÉTENCES en rosace — le volume au centre, et QUATRE branches
// qui partent vers les bords : en haut le LIQUIDE, à droite la GLACE, en bas
// le GÉNÉRAL, à gauche la VAPEUR.
//
// Ce fichier ne sait rien du DOM : il dit ce qu'est un nœud, où il se pose
// sur le disque, où il en est pour un joueur donné, et vers quel voisin mène
// une pression de la croix. L'écran (ecran.ts) ne fait que peindre ce qu'il
// lit ici, et le contenu (noeuds.ts) n'est qu'une table — c'est ce qui
// permet de REMPLIR l'arbre sans toucher au dessin.

/** Les quatre branches, dans le sens des aiguilles depuis le haut. */
export type BrancheId = 'liquide' | 'glace' | 'general' | 'vapeur'

/** La silhouette d'un nœud : une par branche, pour que la famille se lise
 *  SANS la couleur (le bleu du liquide et le bleu pâle de la glace sont
 *  voisins, et un écran de Deck au soleil les confond). */
export type FormeNoeud = 'rond' | 'hexagone' | 'octogone' | 'nuee'

export interface Branche {
  id: BrancheId
  nom: string
  sous: string
  /** l'axe de la branche, en degrés à l'écran : 0 = droite, 90 = bas */
  angle: number
  teinte: string
  forme: FormeNoeud
}

export const BRANCHES: readonly Branche[] = [
  { id: 'liquide', nom: 'LIQUIDE', sous: 'L’ORIGINE', angle: -90, teinte: '#63b7e6', forme: 'rond' },
  { id: 'glace', nom: 'GLACE', sous: 'LE SOLIDE', angle: 0, teinte: '#c6eeff', forme: 'hexagone' },
  { id: 'general', nom: 'GÉNÉRAL', sous: 'LE CORPS', angle: 90, teinte: '#b9a4ff', forme: 'octogone' },
  { id: 'vapeur', nom: 'VAPEUR', sous: 'LE GAZ', angle: 180, teinte: '#f2c98e', forme: 'nuee' },
]

export function branche(id: BrancheId): Branche {
  return BRANCHES.find((b) => b.id === id)!
}

/** Les glyphes au trait de l'écran (icones.ts). */
export type Glyphe =
  | 'goutte'
  | 'flocon'
  | 'vapeur'
  | 'mystere'
  | 'jet'
  | 'regroupement'
  | 'cohesion'
  | 'adherence'
  | 'peau'
  | 'ancre'
  | 'bascule'
  | 'patins'
  | 'semelles'
  | 'eclat'
  | 'sas'
  | 'detente'
  | 'nuage'
  | 'visee'
  | 'buse'
  | 'rosee'
  | 'bonbonne'
  | 'fiole'
  | 'soupape'
  | 'oeil'
  | 'tri'
  | 'logement'
  | 'carte'
  | 'tourbillon'
  | 'scission'
  | 'fissure'
  | 'crampon'
  | 'glacons'
  | 'virage'
  | 'aspiration'
  | 'souffle'
  | 'eclaireur'
  | 'prevision'
  | 'fantome'
  | 'filament'
  | 'miroir'
  | 'coque'
  | 'point'

/** L'icône d'un nœud : un glyphe, ou une transformation (d'où → vers quoi). */
export type IconeNoeud = Glyphe | { de: Glyphe; vers: Glyphe }

export interface NoeudArbre {
  id: string
  branche: BrancheId
  /** l'anneau, du cœur (1) au bord (4). L'anneau 5 est HORS du disque, sur
   *  la lunette : la place du mystère, et de lui seul. */
  rang: 1 | 2 | 3 | 4 | 5
  /** l'écart à l'axe de la branche, en crans d'angle : 0 = sur l'axe,
   *  positif = dans le sens des aiguilles. Un nœud posé « sous » son parent
   *  porte le même cran que lui : ils sont sur le même rayon. */
  cran: number
  /** les nœuds d'où part un trait vers celui-ci — vide : le cœur. UN SEUL
   *  parent entamé (un rang suffit) ouvre la voie. */
  parents: readonly string[]
  /** ce qu'il faut tenir EN PLUS, où que ce soit dans l'arbre (TOUS) —
   *  aucun trait n'est tiré : la fiche le dit. */
  exige?: readonly string[]
  nom: string
  /** la ligne sous le nom (« SOLIDE → LIQUIDE ») */
  sous?: string
  desc: string
  /** ce que donne CHAQUE rang, quand ce n'est pas « le même effet en plus
   *  fort » mais des paliers différents d'un même geste — la fiche les
   *  montre alors un par un */
  paliers?: readonly string[]
  icone: IconeNoeud
  /** le prix de CHAQUE rang, en mémoire — un nœud simple n'en a qu'un. Vide
   *  ou absent : le nœud ne s'achète pas (offert d'origine, gagné en run,
   *  mystère). */
  couts?: readonly number[]
  /** tenu dès la sortie de cuve — la fiche le dit autrement qu'un achat */
  origine?: boolean
  /** le nœud SE GAGNE EN RUN : où (« AU NŒUD DES COURSIVES »). Sans prix,
   *  il ne se gagne que là ; avec un prix, c'est l'autre chemin. */
  gagne?: string
  /** le MAÎTRE de sa branche : plus gros, il la couronne */
  maitre?: boolean
  /** voilé : il se devine, rien ne s'y tisse */
  mystere?: boolean
  /** le geste N'EXISTE PAS ENCORE dans le jeu : le nœud se montre, annonce
   *  ce qu'il donnera, et ne se tisse pas (on ne vend pas ce qui n'est pas
   *  construit). Retirer le drapeau le jour où le geste est jouable. */
  aVenir?: boolean
}

/** Le nombre de rangs d'un nœud (au moins un). */
export function rangsDe(n: NoeudArbre): number {
  return Math.max(1, n.couts?.length ?? 1)
}

// ---- LA GÉOMÉTRIE DU DISQUE ----------------------------------------------------
// Tout est en unités du dessin : le disque tient dans un carré de 1000, le
// cœur en (0, 0). L'écran n'a qu'à poser le viewBox.

export const GEO = {
  // LA DISPOSITION EST AÉRÉE EXPRÈS. Le premier jet serrait : 14 unités entre deux gestes
  // voisins, 3 entre le cœur et une racine (une dizaine de pixels sur un Steam Deck), et
  // l'arbre se lisait comme un bloc. Les alvéoles ont rétréci, les anneaux se sont écartés,
  // et `ECART_MIN` (plus bas) empêche la table de resserrer tout ça sans qu'on le décide.
  /** le rayon de chaque anneau (l'indice 0 est le cœur ; le 5 est la lunette) —
   *  à tenir d'accord avec les anneaux gravés du plateau (tools/images/blender/arbre.py) */
  rayons: [0, 128, 236, 326, 388, 468] as readonly number[],
  /** un cran, en degrés : seize gestes d'entrée font le tour, à égale distance */
  cran: 22.5,
  /** le rayon d'un nœud, d'un maître, du cœur */
  noeud: 29,
  maitre: 34,
  hublot: 25,
  coeur: 48,
  /** les bords de la lunette graduée */
  bord: 441,
  dehors: 496,
  /** le demi-angle d'un secteur : au-delà, un nœud mord sur la branche voisine */
  demiSecteur: 42,
} as const

export const COEUR = 'coeur'

/** Le vide à garder entre deux alvéoles, bord à bord, en unités du dessin
 *  (~22 px sur un Steam Deck) : en dessous, l'arbre redevient un bloc. */
export const ECART_MIN = 30

export interface Point {
  x: number
  y: number
}

const rad = (deg: number): number => (deg * Math.PI) / 180

export function rayonNoeud(n: Pick<NoeudArbre, 'maitre' | 'rang'>): number {
  // sur la lunette, le nœud tient dans l'épaisseur de la bague
  if (n.rang === 5) return GEO.hublot
  return n.maitre ? GEO.maitre : GEO.noeud
}

/** L'angle (radians, écran) et le rayon d'un nœud. */
export function polaire(n: Pick<NoeudArbre, 'branche' | 'rang' | 'cran'>): { a: number; r: number } {
  return { a: rad(branche(n.branche).angle + n.cran * GEO.cran), r: GEO.rayons[n.rang] }
}

export function position(n: Pick<NoeudArbre, 'branche' | 'rang' | 'cran'>): Point {
  const { a, r } = polaire(n)
  return { x: Math.cos(a) * r, y: Math.sin(a) * r }
}

export interface Lien {
  de: string // un id de nœud, ou COEUR
  vers: string
}

export function liens(noeuds: readonly NoeudArbre[]): Lien[] {
  const out: Lien[] = []
  for (const n of noeuds) {
    if (n.parents.length === 0) out.push({ de: COEUR, vers: n.id })
    else for (const p of n.parents) out.push({ de: p, vers: n.id })
  }
  return out
}

/** Le tracé d'un lien, bord à bord. Entre deux nœuds d'une même branche le
 *  trait SUIT LES ANNEAUX : il passe par le milieu en polaire (rayon moyen,
 *  angle moyen) — un capillaire qui épouse le disque plutôt qu'une corde
 *  tirée à la règle. */
export function traceLien(noeuds: readonly NoeudArbre[], l: Lien): string {
  const vers = noeuds.find((n) => n.id === l.vers)!
  const b = position(vers)
  const f = (v: number): string => v.toFixed(1)
  if (l.de === COEUR) {
    const d = Math.hypot(b.x, b.y)
    const ux = b.x / d
    const uy = b.y / d
    const fin = d - rayonNoeud(vers) - 5
    return `M${f(ux * (GEO.coeur + 5))} ${f(uy * (GEO.coeur + 5))}L${f(ux * fin)} ${f(uy * fin)}`
  }
  const de = noeuds.find((n) => n.id === l.de)!
  const a = position(de)
  const pa = polaire(de)
  const pb = polaire(vers)
  const am = (pa.a + pb.a) / 2
  const rm = (pa.r + pb.r) / 2
  // pour que la courbe PASSE par le milieu polaire m (et non qu'elle s'en
  // approche), son point de contrôle est c = 2·m − (a + b)/2
  const c = { x: 2 * Math.cos(am) * rm - (a.x + b.x) / 2, y: 2 * Math.sin(am) * rm - (a.y + b.y) / 2 }
  const rogne = (p: Point, rayon: number): Point => {
    const d = Math.hypot(c.x - p.x, c.y - p.y) || 1
    const k = (rayon + 5) / d
    return { x: p.x + (c.x - p.x) * k, y: p.y + (c.y - p.y) * k }
  }
  const a2 = rogne(a, rayonNoeud(de))
  const b2 = rogne(b, rayonNoeud(vers))
  return `M${f(a2.x)} ${f(a2.y)}Q${f(c.x)} ${f(c.y)} ${f(b2.x)} ${f(b2.y)}`
}

// ---- OÙ EN EST UN NŒUD ---------------------------------------------------------------

/** Ce que l'arbre lit des registres du joueur. */
export interface EtatArbre {
  /** les rangs tenus de chaque nœud (id → rangs ; absent : aucun) */
  rangs: Readonly<Record<string, number>>
  memoire: number
  /** les nœuds dont on a L'ORBE EN POCHE (le jeu d'aujourd'hui : une transformation se tisse
   *  avec son orbe, trouvé en cache ou acheté chez l'Aîné). Un tel nœud se tisse tout de
   *  suite, sans mémoire et sans condition de voie : l'orbe en main, rien ne le retient. */
  orbes?: readonly string[]
}

/** Ce qui attend le joueur sur un nœud. */
export type Suite =
  | 'pleine' // tout est tenu
  | 'pret' // le prochain rang est payable
  | 'cher' // la voie est ouverte, la mémoire manque
  | 'run' // la voie est ouverte, mais ce nœud se gagne en run
  | 'ferme' // la voie n'est pas ouverte
  | 'avenir' // le geste n'est pas encore construit
  | 'mystere'

export interface StatutNoeud {
  /** les rangs tenus, et leur nombre total */
  tenus: number
  max: number
  suite: Suite
  /** le prix du prochain rang — null : rien à payer ici */
  prix: number | null
}

export function tenus(n: NoeudArbre, e: EtatArbre): number {
  return Math.max(0, Math.min(rangsDe(n), e.rangs[n.id] ?? 0))
}

/** La voie vers un nœud est-elle ouverte : un parent entamé (ou le cœur),
 *  et toutes ses exigences ? */
export function voieOuverte(n: NoeudArbre, e: EtatArbre, noeuds: readonly NoeudArbre[]): boolean {
  const tient = (id: string): boolean => (e.rangs[id] ?? 0) > 0
  // Un parent « à venir » ne peut pas être tissé : s'il fermait la voie, tout ce
  // qui pend sous lui — et qui EXISTE, lui — resterait hors d'atteinte jusqu'à ce
  // qu'il soit construit. La voie le traverse donc, et s'ouvre comme la sienne.
  const passe = (id: string): boolean => {
    if (tient(id)) return true
    const p = noeuds.find((x) => x.id === id)
    return !!p?.aVenir && (p.parents.length === 0 || p.parents.some(passe))
  }
  return (n.parents.length === 0 || n.parents.some(passe)) && (n.exige ?? []).every(tient)
}

export function statut(n: NoeudArbre, e: EtatArbre, noeuds: readonly NoeudArbre[]): StatutNoeud {
  const max = rangsDe(n)
  if (n.mystere) return { tenus: 0, max, suite: 'mystere', prix: null }
  const t = tenus(n, e)
  // ce qu'on tient, on le tient — même si la voie qui y mène ne l'est pas
  // (la glace se gagne en pleine run, quoi que dise l'arbre)
  if (t >= max) return { tenus: t, max, suite: 'pleine', prix: null }
  if (e.orbes?.includes(n.id)) return { tenus: t, max, suite: 'pret', prix: 0 }
  const prix = n.couts?.[t] ?? null
  if (n.aVenir) return { tenus: t, max, suite: 'avenir', prix }
  if (!voieOuverte(n, e, noeuds)) return { tenus: t, max, suite: 'ferme', prix }
  if (prix === null) return { tenus: t, max, suite: 'run', prix: null }
  return { tenus: t, max, suite: e.memoire >= prix ? 'pret' : 'cher', prix }
}

/** Une branche est GELÉE tant que sa racine se gagne en run et qu'on ne l'a
 *  pas : elle se voit, rien ne s'y tisse (la règle du 22/11 : ne rien
 *  proposer d'un état qu'on n'a pas). Une branche dont la racine S'ACHÈTE
 *  n'est jamais gelée — elle attend seulement son premier achat. */
export function brancheGelee(noeuds: readonly NoeudArbre[], b: BrancheId, e: EtatArbre): boolean {
  const racines = noeuds.filter((n) => n.branche === b && n.parents.length === 0)
  if (racines.length === 0 || racines.some((n) => tenus(n, e) > 0)) return false
  return racines.every((n) => !n.couts || n.couts.length === 0)
}

/** Un lien COULE quand ses deux bouts sont entamés (le cœur l'est toujours). */
export function lienCoule(l: Lien, e: EtatArbre): boolean {
  return (l.de === COEUR || (e.rangs[l.de] ?? 0) > 0) && (e.rangs[l.vers] ?? 0) > 0
}

/** Un lien est AMORCÉ quand sa source est entamée et que sa cible attend :
 *  c'est par là que la prochaine mémoire passera. */
export function lienAmorce(noeuds: readonly NoeudArbre[], l: Lien, e: EtatArbre): boolean {
  if (!(l.de === COEUR || (e.rangs[l.de] ?? 0) > 0)) return false
  if ((e.rangs[l.vers] ?? 0) > 0) return false
  const n = noeuds.find((x) => x.id === l.vers)
  if (!n) return false
  const s = statut(n, e, noeuds).suite
  return s === 'pret' || s === 'cher' || s === 'run'
}

/** Le chemin du cœur à un nœud, par ses parents ENTAMÉS de préférence — la
 *  route que prend la mémoire quand on tisse. Du cœur vers le nœud. */
export function cheminDepuisCoeur(noeuds: readonly NoeudArbre[], id: string, e: EtatArbre): Lien[] {
  const par = new Map(noeuds.map((n) => [n.id, n]))
  const out: Lien[] = []
  let n = par.get(id)
  for (let garde = 0; n && garde < 12; garde++) {
    if (n.parents.length === 0) {
      out.unshift({ de: COEUR, vers: n.id })
      break
    }
    const p = n.parents.find((x) => (e.rangs[x] ?? 0) > 0) ?? n.parents[0]
    out.unshift({ de: p, vers: n.id })
    n = par.get(p)
  }
  return out
}

/** L'avancement d'une branche, en RANGS : ce qu'on tient sur ce qui peut se
 *  tenir (le mystère ne compte pas). */
export function avancement(
  noeuds: readonly NoeudArbre[],
  b: BrancheId | null,
  e: EtatArbre,
): { tenus: number; total: number; prets: number } {
  let t = 0
  let total = 0
  let prets = 0
  for (const n of noeuds) {
    if ((b !== null && n.branche !== b) || n.mystere) continue
    const s = statut(n, e, noeuds)
    total += s.max
    t += s.tenus
    if (s.suite === 'pret') prets++
  }
  return { tenus: t, total, prets }
}

// ---- LA CROIX ------------------------------------------------------------------------

export type Direction = 'haut' | 'bas' | 'gauche' | 'droite'

const VECTEURS: Record<Direction, Point> = {
  haut: { x: 0, y: -1 },
  bas: { x: 0, y: 1 },
  gauche: { x: -1, y: 0 },
  droite: { x: 1, y: 0 },
}

// le cône d'une direction : au-delà, le nœud est « sur le côté », pas devant
const CONE = rad(64)

function lieu(noeuds: readonly NoeudArbre[], id: string): Point | null {
  if (id === COEUR) return { x: 0, y: 0 }
  const n = noeuds.find((x) => x.id === id)
  return n ? position(n) : null
}

/** Le voisin d'un nœud dans une direction : le plus proche DEVANT, un écart
 *  à l'axe coûtant plus cher qu'un peu de distance — la main attend que
 *  « droite » aille à droite, pas au plus près. null : rien de ce côté. */
export function voisin(noeuds: readonly NoeudArbre[], depuis: string, dir: Direction): string | null {
  const o = lieu(noeuds, depuis)
  if (!o) return null
  const v = VECTEURS[dir]
  let mieux: string | null = null
  let note = Infinity
  const essaie = (id: string, p: Point): void => {
    if (id === depuis) return
    const dx = p.x - o.x
    const dy = p.y - o.y
    const devant = dx * v.x + dy * v.y
    if (devant < 12) return
    const cote = Math.abs(dx * v.y - dy * v.x)
    const ecart = Math.atan2(cote, devant)
    if (ecart > CONE) return
    const n = Math.hypot(dx, dy) * (1 + 2.2 * (ecart / CONE) ** 2)
    if (n < note - 1e-6) {
      note = n
      mieux = id
    }
  }
  essaie(COEUR, { x: 0, y: 0 })
  for (const n of noeuds) essaie(n.id, position(n))
  return mieux
}

/** La branche voisine, dans le sens des aiguilles (+1) ou à rebours (−1). */
export function brancheVoisine(b: BrancheId, sens: 1 | -1): BrancheId {
  const i = BRANCHES.findIndex((x) => x.id === b)
  return BRANCHES[(i + sens + BRANCHES.length) % BRANCHES.length].id
}

/** Où poser le viseur en arrivant sur une branche : ce qui peut se tisser
 *  tout de suite, sinon ce qui attend son prix, sinon l'entrée de la branche. */
export function entreeBranche(noeuds: readonly NoeudArbre[], b: BrancheId, e: EtatArbre): string | null {
  const siens = noeuds
    .filter((n) => n.branche === b)
    .sort((x, y) => x.rang - y.rang || Math.abs(x.cran) - Math.abs(y.cran) || x.cran - y.cran)
  for (const voulu of ['pret', 'cher'] as const) {
    const n = siens.find((x) => statut(x, e, noeuds).suite === voulu)
    if (n) return n.id
  }
  return siens[0]?.id ?? null
}

// ---- LE GARDE-FOU DU CONTENU ------------------------------------------------------------

/** Ce qui cloche dans une table de nœuds — vide : elle tient debout. Le test
 *  du contenu l'appelle : qui remplit l'arbre sait tout de suite si deux
 *  nœuds se marchent dessus ou si un trait part de nulle part. */
export function verifieArbre(noeuds: readonly NoeudArbre[]): string[] {
  const err: string[] = []
  const ids = new Set<string>()
  for (const n of noeuds) {
    if (n.id === COEUR) err.push(`« ${COEUR} » est le nom du centre : un nœud ne peut pas le porter`)
    if (ids.has(n.id)) err.push(`deux nœuds portent l'id « ${n.id} »`)
    ids.add(n.id)
  }
  const par = new Map(noeuds.map((n) => [n.id, n]))
  for (const n of noeuds) {
    if (Math.abs(n.cran) * GEO.cran > GEO.demiSecteur)
      err.push(`« ${n.id} » sort de son secteur (cran ${n.cran})`)
    if (n.rang === 5 && !n.mystere) err.push(`« ${n.id} » est sur la lunette (anneau 5) : seul un mystère s'y pose`)
    for (const p of n.parents) {
      const parent = par.get(p)
      if (!parent) {
        err.push(`« ${n.id} » part d'un nœud inconnu : « ${p} »`)
        continue
      }
      if (parent.branche !== n.branche)
        err.push(`« ${n.id} » part de « ${p} », qui est d'une autre branche — cela se dit dans « exige »`)
      if (parent.rang >= n.rang)
        err.push(`« ${n.id} » (anneau ${n.rang}) part de « ${p} » (anneau ${parent.rang}) : un trait va du cœur vers le bord`)
    }
    if (n.parents.length === 0 && n.rang !== 1)
      err.push(`« ${n.id} » part du cœur depuis l'anneau ${n.rang} : seul l'anneau 1 touche le cœur`)
    for (const x of n.exige ?? []) if (!par.has(x)) err.push(`« ${n.id} » exige un nœud inconnu : « ${x} »`)
    if (!n.mystere && !n.origine && !n.gagne && !(n.couts && n.couts.length > 0))
      err.push(`« ${n.id} » n'a ni prix, ni lieu où se gagner`)
    if ((n.couts ?? []).some((c) => !(c > 0))) err.push(`« ${n.id} » a un rang gratuit ou négatif`)
    if (n.paliers && n.paliers.length !== rangsDe(n))
      err.push(`« ${n.id} » décrit ${n.paliers.length} paliers pour ${rangsDe(n)} rangs`)
  }
  for (let i = 0; i < noeuds.length; i++)
    for (let j = i + 1; j < noeuds.length; j++) {
      const a = position(noeuds[i])
      const b = position(noeuds[j])
      if (Math.hypot(a.x - b.x, a.y - b.y) < rayonNoeud(noeuds[i]) + rayonNoeud(noeuds[j]) + ECART_MIN)
        err.push(`« ${noeuds[i].id} » et « ${noeuds[j].id} » sont trop serrés (moins de ${ECART_MIN} entre eux)`)
    }
  return err
}
