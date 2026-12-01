// LES RÈGLES DE LA NOUVELLE CARTE — ce qui se décide avant d'être dessiné.
//
// La carte livrée (carteStation.json) dit OÙ sont les modules et quelles
// coursives les relient ; elle ne dit rien de ce qu'on joue DEDANS au-delà
// d'un code de biome. Les règles fixées le 01/12 (fil « Analyser la
// progression des mécaniques par biome ») ajoutent trois choses :
//
//  · la RANGÉE dit l'état exigé : en haut la glace manuelle, au milieu le
//    liquide seul, en bas le gaz manuel ;
//  · chaque biome porte DEUX MÉCANIQUES, affichées sur la carte au survol ;
//    la colonne 1 est fixe (c'est elle qui apprend), les colonnes 2 et 3
//    sont tirées au hasard SOUS CONTRAINTES — le concepteur voulait « une
//    part d'aléatoire », pas une grille figée ;
//  · le NŒUD qui suit une colonne reprend les mécaniques tirées dans sa
//    colonne, et garde une voie faisable en liquide ; l'antichambre, unique,
//    regroupe tout ce que la run a pu croiser.
//
// Et une règle d'accès : entrer en haut ou en bas demande l'orbe de la
// transformation (solidification, vaporisation), à CHAQUE colonne — la
// carte livrée ne cadenasse que HUB→T1 et HUB→T3. Cette page en essai lit
// le cadenas par la rangée, sans toucher à la carte livrée.
//
// La référence de conception est docs/mecaniques-biomes.md (PR 676) ; ce
// fichier en est le tirage, en essai derrière ?carte-neo.
//
// Tout est pur et rejouable à la graine : la même graine donne les mêmes
// paires, sur tous les postes. Rien ici ne lit le DOM.

/** La rangée d'un biome : ce qu'elle exige du corps. */
export type Rangee = 'haut' | 'milieu' | 'bas'

/** Une mécanique telle que la carte la nomme. `picto` est la clé du
 *  pictogramme de l'atelier (editor/iconesAtelier.ts) : le joueur retrouve
 *  sur la carte le dessin que le concepteur voit dans sa barre. */
export interface Mecanique {
  id: string
  nom: string
  picto: string
  /** où elle peut tomber : une mécanique d'ÉTAT n'appartient qu'à sa
   *  rangée ; une COMMUNE va partout */
  famille: 'glace' | 'gaz' | 'commune'
  /** une phrase de joueur, pour la fiche du survol */
  dit: string
}

// Le schéma du concepteur (01/12, 10 h 15) : seize mécaniques. La coupelle et
// le tir de glace n'y sont pas — ils ne sont donc pas tirés ici.
export const MECANIQUES: readonly Mecanique[] = [
  { id: 'aura-froide', nom: 'Aura froide', picto: 'box:4', famille: 'glace', dit: 'gèle le liquide qui s’y attarde' },
  { id: 'rideau', nom: 'Rideau lamellaire', picto: 'box:8', famille: 'glace', dit: 'seule la glace l’écarte' },
  { id: 'zone-glace', nom: 'Zone glace', picto: 'zone:glace', famille: 'glace', dit: 'force la glace tant qu’on y reste' },
  { id: 'event', nom: 'Évent', picto: 'box:5', famille: 'gaz', dit: 'arrête liquide et glace, laisse passer le gaz' },
  { id: 'chaudiere', nom: 'Chaudière', picto: 'box:6', famille: 'gaz', dit: 'vaporise ce qui s’y baigne' },
  { id: 'surchauffeur', nom: 'Surchauffeur', picto: 'box:9', famille: 'gaz', dit: 'frôlé en gaz, il rend un élan' },
  { id: 'zone-gaz', nom: 'Zone gaz', picto: 'zone:vapeur', famille: 'gaz', dit: 'force le gaz tant qu’on y reste' },
  { id: 'membrane', nom: 'Membrane', picto: 'box:7', famille: 'commune', dit: 'seul le liquide la traverse' },
  { id: 'zone-eau', nom: 'Zone liquide', picto: 'zone:eau', famille: 'commune', dit: 'rend liquide tant qu’on y reste' },
  { id: 'hydrophobe', nom: 'Hydrophobe', picto: 'box:2', famille: 'commune', dit: 'le liquide y glisse et rebondit' },
  { id: 'hydrophile', nom: 'Hydrophile', picto: 'box:1', famille: 'commune', dit: 'le liquide s’y accroche' },
  { id: 'laser', nom: 'Laser', picto: 'laser', famille: 'commune', dit: 'un faisceau qui ronge le volume' },
  { id: 'eponge', nom: 'Éponge', picto: 'sponge', famille: 'commune', dit: 'boit le liquide, le rend pressée' },
  { id: 'vide', nom: 'Vide', picto: 'box:11', famille: 'commune', dit: 'le plancher manque : le dehors' },
  { id: 'puits', nom: 'Puits de gravité', picto: 'puits', famille: 'commune', dit: 'attire tout ce qui passe' },
  { id: 'courant', nom: 'Courant', picto: 'chasse', famille: 'commune', dit: 'pousse dans un sens' },
]

const PAR_ID = new Map(MECANIQUES.map((m) => [m.id, m]))
export function mecanique(id: string): Mecanique {
  const m = PAR_ID.get(id)
  if (!m) throw new Error(`mécanique inconnue : ${id}`)
  return m
}

/** Le concepteur (01/12, 10 h 18) : l'aura froide est TOLÉRÉE en bas. Elle
 *  y reste une mécanique d'état — un froid qu'on traverse en gaz. */
const TOLEREES_EN_BAS = ['aura-froide']

/** Au milieu, ni membrane ni zone liquide : elles ne demandent rien au
 *  liquide qu'il ne fasse déjà, la paire serait creuse. */
const EXCLUES_DU_MILIEU = ['membrane', 'zone-eau']

/** LA COLONNE 1, FIXE : la première fois qu'on entre dans une rangée, on y
 *  apprend la même chose à chaque run. */
export const COLONNE_1: Readonly<Record<Rangee, readonly [string, string]>> = {
  haut: ['rideau', 'hydrophobe'],
  milieu: ['hydrophile', 'hydrophobe'],
  bas: ['event', 'surchauffeur'],
}

/** L'orbe qui ouvre une rangée — null : libre. */
export const ORBE_DE_RANGEE: Readonly<Record<Rangee, string | null>> = {
  haut: 'solidification',
  milieu: null,
  bas: 'vaporisation',
}

export const ETAT_DE_RANGEE: Readonly<Record<Rangee, string>> = {
  haut: 'GLACE MANUELLE',
  milieu: 'LIQUIDE SEUL',
  bas: 'GAZ MANUEL',
}

/** Un générateur pseudo-aléatoire rejouable (mulberry32), amorcé par un
 *  hachage du texte : la graine d'une run est un mot, pas un nombre. */
export function alea(graine: string): () => number {
  let h = 1779033703 ^ graine.length
  for (let i = 0; i < graine.length; i++) {
    h = Math.imul(h ^ graine.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pioche<T>(r: () => number, liste: readonly T[]): T {
  return liste[Math.floor(r() * liste.length)]
}

/** Les mécaniques qu'une rangée peut tirer, rangées en deux sacs : celle
 *  d'ÉTAT (une exactement, en haut et en bas) et les COMMUNES. */
function sacs(rangee: Rangee): { etat: string[]; communes: string[] } {
  const communes = MECANIQUES.filter((m) => m.famille === 'commune').map((m) => m.id)
  if (rangee === 'milieu') return { etat: [], communes: communes.filter((id) => !EXCLUES_DU_MILIEU.includes(id)) }
  const famille = rangee === 'haut' ? 'glace' : 'gaz'
  const etat = MECANIQUES.filter((m) => m.famille === famille).map((m) => m.id)
  if (rangee === 'bas') etat.push(...TOLEREES_EN_BAS)
  return { etat, communes }
}

/** Les zones qui imposent un état, et le puits : pas avant la colonne 3
 *  (docs/mecaniques-biomes.md, §3 — elles retirent le pilotage, on les
 *  garde pour la fin). */
const TARDIVES = ['zone-glace', 'zone-gaz', 'zone-eau', 'puits']

const clePaire = (p: readonly string[]): string => [...p].sort().join('+')

/** LA PAIRE D'UN BIOME des colonnes 2 et 3. Les contraintes
 *  (docs/mecaniques-biomes.md, §3) :
 *  · haut et bas : une mécanique d'état de la rangée + une commune ;
 *  · milieu : deux communes, hors membrane et zone liquide ;
 *  · les zones forcées et le puits pas avant la colonne 3 ;
 *  · chaque mécanique d'état sort au moins une fois dans sa rangée : on
 *    tire d'abord celles qui n'ont pas encore paru, et la colonne 2 laisse
 *    à la colonne 3 celles qu'elle seule peut prendre ;
 *  · jamais deux fois la même paire dans une run ;
 *  · DU NEUF d'une colonne à l'autre, tant qu'il en reste : une run qui
 *    reprendrait la paire de la colonne 1 n'apprendrait rien. */
function tirePaire(
  r: () => number,
  col: 2 | 3,
  rangee: Rangee,
  dejaVues: ReadonlySet<string>,
  paires: ReadonlySet<string>,
): [string, string] {
  const { etat, communes } = sacs(rangee)
  const permis = (l: string[]): string[] => (col === 3 ? l : l.filter((id) => !TARDIVES.includes(id)))
  const frais = (l: string[]): string[] => {
    const f = l.filter((id) => !dejaVues.has(id))
    return f.length ? f : l
  }
  for (let essai = 0; essai < 50; essai++) {
    let a: string
    if (rangee === 'milieu') a = pioche(r, frais(permis(communes)))
    else {
      // l'état d'abord : celles qui n'ont pas paru ; la colonne 2 ne prend
      // pas une mécanique que seule la colonne 3 pourrait sinon montrer
      const absentes = permis(etat).filter((id) => !dejaVues.has(id) && !(rangee === 'bas' && TOLEREES_EN_BAS.includes(id)))
      const tardivesAbsentes = etat.filter((id) => !dejaVues.has(id) && TARDIVES.includes(id))
      const reserve = col === 2 && tardivesAbsentes.length > 0
      a = pioche(r, absentes.length ? absentes : reserve ? permis(etat).filter((id) => !TARDIVES.includes(id)) : permis(etat))
    }
    const b = pioche(r, frais(permis(communes).filter((id) => id !== a)))
    if (!paires.has(clePaire([a, b]))) return [a, b]
  }
  throw new Error(`aucune paire libre pour ${rangee}, colonne ${col}`)
}

/** Le plan des mécaniques d'une run : pour chaque colonne (1 à 3) et chaque
 *  rangée, la paire. */
export type PlanMecaniques = Record<1 | 2 | 3, Record<Rangee, readonly [string, string]>>

export function tirePlan(graine: string): PlanMecaniques {
  const r = alea(`mecaniques:${graine}`)
  const vues: Record<Rangee, Set<string>> = {
    haut: new Set(COLONNE_1.haut),
    milieu: new Set(COLONNE_1.milieu),
    bas: new Set(COLONNE_1.bas),
  }
  const paires = new Set(Object.values(COLONNE_1).map(clePaire))
  const plan = { 1: { ...COLONNE_1 } } as PlanMecaniques
  for (const col of [2, 3] as const) {
    const c = {} as Record<Rangee, readonly [string, string]>
    for (const rangee of ['haut', 'milieu', 'bas'] as const) {
      const p = tirePaire(r, col, rangee, vues[rangee], paires)
      c[rangee] = p
      p.forEach((id) => vues[rangee].add(id))
      paires.add(clePaire(p))
    }
    plan[col] = c
  }
  return plan
}

/** OÙ SE TROUVE UN MODULE DANS LA GRILLE. La carte livrée nomme ses biomes
 *  T/C/P + 1, 2, 3 (colonne par lettre, rangée par chiffre) et ses nœuds
 *  N1 à N3. Lu par l'identifiant : la carte ne porte pas (encore) la
 *  rangée comme une donnée. */
export interface Place {
  genre: 'hub' | 'biome' | 'noeud' | 'antichambre' | 'observatoire' | 'autre'
  colonne?: 1 | 2 | 3
  rangee?: Rangee
}

const COLONNES: Record<string, 1 | 2 | 3> = { T: 1, C: 2, P: 3 }
const RANGEES: Record<string, Rangee> = { '1': 'haut', '2': 'milieu', '3': 'bas' }

export function placeDe(id: string): Place {
  if (id === 'HUB') return { genre: 'hub' }
  if (id === 'ANTI') return { genre: 'antichambre' }
  if (id === 'OBS') return { genre: 'observatoire' }
  const b = /^([TCP])([123])$/.exec(id)
  if (b) return { genre: 'biome', colonne: COLONNES[b[1]], rangee: RANGEES[b[2]] }
  const n = /^N([123])$/.exec(id)
  if (n) return { genre: 'noeud', colonne: Number(n[1]) as 1 | 2 | 3 }
  return { genre: 'autre' }
}

/** Les mécaniques d'un module, selon le plan :
 *  · un biome : sa paire ;
 *  · un nœud : l'union des trois paires de SA colonne (jusqu'à six) ;
 *  · l'antichambre : tout ce que le plan a tiré, colonne après colonne. */
export function mecaniquesDe(plan: PlanMecaniques, id: string): string[] {
  const p = placeDe(id)
  const union = (cols: (1 | 2 | 3)[]): string[] => {
    const s = new Set<string>()
    for (const c of cols) for (const r of ['haut', 'milieu', 'bas'] as const) plan[c][r].forEach((m) => s.add(m))
    return [...s]
  }
  if (p.genre === 'biome') return [...plan[p.colonne!][p.rangee!]]
  if (p.genre === 'noeud') return union([p.colonne!])
  if (p.genre === 'antichambre') return union([1, 2, 3])
  return []
}

/** L'orbe qui manque pour entrer dans ce module, ou null. */
export function orbeManquant(id: string, orbes: ReadonlySet<string>): string | null {
  const p = placeDe(id)
  if (p.genre !== 'biome') return null
  const o = ORBE_DE_RANGEE[p.rangee!]
  return o && !orbes.has(o) ? o : null
}
