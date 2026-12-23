// LA PRISE EN MAIN : la première descente d'un nouveau venu.
//
// Le concepteur (23/12) : la première heure était illisible, tout arrivait
// d'un coup et rien ne se présentait ; l'ancien tuto (des cartes de texte
// qui figent le jeu) ne lui plaisait pas. Ce qui le remplace tient en trois
// règles :
//   1. LA LEÇON SUIT LE JOUEUR, pas la salle. Les salles restent tirées par
//      les règles du biome ; une mécanique se présente la première fois
//      qu'on la touche, où que ce soit, par une phrase écrite au mur. Une
//      seule à la fois, chacune une seule fois dans la vie du joueur.
//   2. L'ÉCRAN SE REMPLIT PEU À PEU : un chiffre paraît quand il se met à
//      servir, pas avant.
//   3. UN JOUEUR QUI CONNAÎT DÉJÀ LE JEU n'en voit rien, sauf s'il le
//      demande (PARAMÈTRES › REFAIRE LA PRISE EN MAIN).
//
// Ce fichier est PUR : les étapes, les mots, la chronologie. Le dessin et le
// branchement vivent dans main.ts.

export const CLE_PRISE_EN_MAIN = 'sujet21-prise-en-main-v1'

/** Où en est le joueur :
 *  · `reveil` : dans la cuve, hub éteint, jusqu'au sas ;
 *  · `descente` : la première descente, jusqu'au premier retour ;
 *  · `finie` : le jeu tel que tout le monde le connaît. */
export type EtapePriseEnMain = 'reveil' | 'descente' | 'finie'

export interface PriseEnMain {
  etape: EtapePriseEnMain
  /** les leçons de rencontre sont-elles dues à ce joueur ? Elles survivent
   *  au premier retour : l'éponge peut n'arriver qu'à la troisième descente */
  suivi: boolean
  /** les leçons déjà données, par identifiant */
  lecons: string[]
}

const ETAPES: readonly EtapePriseEnMain[] = ['reveil', 'descente', 'finie']

export function priseEnMainNeuve(): PriseEnMain {
  return { etape: 'reveil', suivi: true, lecons: [] }
}

/** Lit l'état gardé. Rien de gardé : une partie qui a déjà une trace est
 *  celle d'un joueur d'avant, il ne voit rien ; une partie vierge commence. */
export function litPriseEnMain(texte: string | null, dejaJoue: boolean): PriseEnMain {
  const connu: PriseEnMain = { etape: 'finie', suivi: false, lecons: [] }
  if (!texte) return dejaJoue ? connu : priseEnMainNeuve()
  try {
    const v = JSON.parse(texte) as Partial<PriseEnMain> | null
    if (!v || !ETAPES.includes(v.etape as EtapePriseEnMain)) return connu
    return {
      etape: v.etape as EtapePriseEnMain,
      suivi: v.suivi === true,
      lecons: Array.isArray(v.lecons) ? v.lecons.filter((x): x is string => typeof x === 'string') : [],
    }
  } catch {
    // illisible : dans le doute, ne jamais renvoyer un joueur au réveil
    return connu
  }
}

// ---- LES LEÇONS ------------------------------------------------------------

/** La phrase de chaque leçon. Les identifiants des mécaniques sont ceux de
 *  carteNeoRegles.ts (MECANIQUES) ; `bouger` et `separe` sont des gestes. */
export const LECONS_RENCONTRE: Readonly<Record<string, string>> = {
  bouger: 'Se déplacer, c’est rétrécir',
  separe: 'Ce qui est séparé peut revenir',
  hydrophile: 'Le mouillé retient',
  hydrophobe: 'La cire renvoie',
  'aura-froide': 'Le froid prend ce qui s’attarde',
  chaudiere: 'La chaleur change tout en vapeur',
  rideau: 'Seule la glace écarte ces lames',
  event: 'Seule la vapeur passe ces fentes',
  membrane: 'Seule l’eau traverse cette peau',
  surchauffeur: 'En vapeur, frôlez-le : il rend un élan',
  eponge: 'L’éponge boit ce qui la touche',
  laser: 'La lumière ouvre les portes',
  vide: 'Sous cette grille, il n’y a plus rien',
  puits: 'Le puits attire : passez à côté',
  courant: 'Le courant porte sans rien coûter',
  'zone-glace': 'Ici, tout devient glace',
  'zone-gaz': 'Ici, tout devient vapeur',
  'zone-eau': 'Ici, tout redevient eau',
}

/** Cette leçon est-elle encore à donner ? */
export function leconDue(p: PriseEnMain, id: string): boolean {
  return p.suivi && id in LECONS_RENCONTRE && !p.lecons.includes(id)
}

export function noteLecon(p: PriseEnMain, id: string): PriseEnMain {
  return p.lecons.includes(id) ? p : { ...p, lecons: [...p.lecons, id] }
}

/** LA CHRONOLOGIE D'UNE PHRASE : elle s'écrit, elle se lit, elle se grave,
 *  pâle, jusqu'à la suivante ou la sortie de la salle. Le jeu ne s'arrête
 *  jamais pour elle. */
export const TEMPS_LECON = {
  lettresParSeconde: 26,
  lecture: 3.5,
  fondu: 1,
  gravee: 0.28,
  /** l'éclat de la paroi touchée */
  eclat: 1.4,
} as const

export function tempsLecon(
  t: number,
  longueur: number,
): { lettres: number; alpha: number; eclat: number; occupe: boolean } {
  const c = TEMPS_LECON
  const finVive = longueur / c.lettresParSeconde + c.lecture
  const u = Math.max(0, Math.min(1, (t - finVive) / c.fondu))
  return {
    lettres: t < 0 ? 0 : Math.min(longueur, Math.floor(t * c.lettresParSeconde) + 1),
    alpha: t < 0 ? 0 : 1 - (1 - c.gravee) * u,
    eclat: t < 0 ? 0 : Math.max(0, 1 - t / c.eclat),
    // tant qu'elle se lit, aucune autre ne commence
    occupe: t < finVive + c.fondu,
  }
}

/** La lettre d'une leçon, en unités du monde : plus grande que la phrase
 *  d'une orbe (46), qu'on lit à l'arrêt. Celle-ci se lit en mouvement. */
export const TAILLE_LECON = 64

/** Où la phrase s'écrit : au-dessus du corps, sans sortir de la salle. */
export function poseLecon(
  corps: { x: number; y: number },
  salle: { minX: number; minY: number; maxX: number; maxY: number },
  longueur: number,
): { x: number; y: number } {
  // une lettre fait un peu plus d'une demi-hauteur de large
  const demi = Math.min((salle.maxX - salle.minX) / 2, longueur * TAILLE_LECON * 0.275 + 40)
  const dessus = corps.y + 230
  return {
    x: Math.max(salle.minX + demi, Math.min(salle.maxX - demi, corps.x)),
    y: dessus > salle.maxY - 60 ? Math.max(salle.minY + 60, corps.y - 230) : dessus,
  }
}

// ---- L'ÉCRAN QUI SE REMPLIT ---------------------------------------------------

/** Les échantillons de secours de la première descente. Le compteur ne se
 *  montre qu'au premier perdu : avant, il n'apprend rien. */
export const VIES_PREMIERE_DESCENTE = 3

export interface ContexteEcran {
  /** salles conclues dans la descente */
  conclues: number
  vies: number
  /** la glace ou la vapeur se tient à la main */
  etatManuel: boolean
  /** un Économat a été visité dans cette descente */
  economat: boolean
}

export interface EcranVisible {
  volume: boolean
  reserve: boolean
  etats: boolean
  vies: boolean
  condensat: boolean
  /** le rang, la mémoire, la coque : ce qui ne parle qu'à qui a déjà joué */
  descente: boolean
}

export function ecranVisible(p: PriseEnMain, c: ContexteEcran): EcranVisible {
  const tout = p.etape === 'finie'
  const enRoute = p.etape === 'descente'
  return {
    volume: tout || (enRoute && (p.lecons.includes('bouger') || c.conclues > 0)),
    reserve: tout || (enRoute && c.conclues >= 2),
    etats: tout || (enRoute && c.etatManuel),
    vies: tout || (enRoute && c.vies < VIES_PREMIERE_DESCENTE),
    condensat: tout || (enRoute && c.economat),
    descente: tout,
  }
}

// ---- LES FINS DE SALLE ----------------------------------------------------------

/** Les deux premières salles mènent droit aux portes : pas de bilan, pas de
 *  versement à choisir, la réserve se remplit seule. */
export function finAllegee(p: PriseEnMain, conclues: number): boolean {
  return p.etape === 'descente' && conclues <= 2
}

/** La troisième ouvre la maîtrise et donne le premier instrument. */
export function finPremierInstrument(p: PriseEnMain, conclues: number): boolean {
  return p.etape === 'descente' && conclues === 3
}

/** Combien de cartes au tirage : deux pour le tout premier instrument. */
export function cartesDuTirage(p: PriseEnMain, tenus: number, ordinaire: number): number {
  return p.etape === 'descente' && tenus === 0 ? 2 : ordinaire
}
