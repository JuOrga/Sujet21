// L'ORBE D'ÉVEIL : la transformation qui se débloque au contact.
//
// Le concepteur (03/12) : la glace ne se donne plus au sas d'un tableau, elle
// se PREND — une orbe rayonnante, qui fait penser au froid, plus grosse que
// les pastilles de condensat, animée. Absorbée, elle joue une cérémonie en
// quatre temps :
//   1. le corps GÈLE de lui-même (il goûte l'état qu'il vient de gagner) ;
//   2. il REVIENT en liquide ;
//   3. la phrase « Transformation manuelle en glace débloquée » s'inscrit
//      DANS LE DÉCOR, lettre à lettre — à la manière des titres que certains
//      films et jeux posent sur les murs de la scène, pas dans un bandeau ;
//   4. une fois écrite, le bouton de la glace, au cadran, se met en valeur.
// Puis, au choix de la station suivante, la voie du haut s'ouvre en image
// (carteNeo/enJeu.ts, `devoile`).
//
// Ce fichier est PUR : la chronologie, les mots, les tailles. Le dessin et
// l'état vivent dans main.ts.

/** Le rayon de contact de l'orbe, en unités du monde — une pastille de
 *  condensat en fait 26 : l'orbe se voit d'abord, elle se boit ensuite. */
export const RAYON_ORBE_EVEIL = 56

/** La phrase que la cérémonie inscrit au mur, par transformation. */
export const PHRASES_EVEIL: Readonly<Record<string, string>> = {
  solidification: 'Transformation manuelle en glace débloquée',
  vaporisation: 'Transformation manuelle en vapeur débloquée',
}

export function phraseEveil(transfo: string): string {
  return PHRASES_EVEIL[transfo] ?? 'Transformation manuelle débloquée'
}

/** L'état visé par la transformation : ce que le corps goûte au premier
 *  temps. null : la cérémonie ne force aucun état. */
export function etatGoute(transfo: string): 'glace' | 'vapeur' | null {
  if (transfo === 'solidification') return 'glace'
  if (transfo === 'vaporisation') return 'vapeur'
  return null
}

// LA CHRONOLOGIE, en secondes depuis l'absorption. Le gel tient 1,4 s : le
// temps que le bloc se fige en entier (la glace prend en ~0,5 s) et qu'on le
// voie figé ; le dégel vient seul ensuite. La phrase commence pendant le gel
// et s'écrit à 22 lettres par seconde (42 lettres : ~1,9 s). LE BOUTON
// VIENT APRÈS LA PHRASE (le concepteur, 03/12 : « laisser le temps de lire
// la phrase, puis une fois écrite l'animation du bouton ») : il s'allume
// quand la dernière lettre est posée, et brille 3,5 s. La phrase reste vive
// jusqu'à la fin du bouton, puis se grave, pâle.
export const CEREMONIE_EVEIL = {
  gelDe: 0.1,
  gelA: 1.5,
  phraseDe: 0.9,
  lettresParSeconde: 22,
  /** le bouton s'allume ce temps après la dernière lettre */
  boutonApresPhrase: 0.25,
  boutonDuree: 3.5,
  phraseFondu: 1.2,
  /** l'opacité de la phrase gravée, une fois la cérémonie passée */
  phraseGravee: 0.3,
} as const

/** Quand la phrase finit de s'écrire, et quand le bouton s'allume et
 *  s'éteint — tout dépend de la longueur de la phrase. */
export function jalonsEveil(longueurPhrase: number): { finEcriture: number; boutonDe: number; boutonA: number } {
  const c = CEREMONIE_EVEIL
  const finEcriture = c.phraseDe + longueurPhrase / c.lettresParSeconde
  const boutonDe = Math.max(c.gelA, finEcriture + c.boutonApresPhrase)
  return { finEcriture, boutonDe, boutonA: boutonDe + c.boutonDuree }
}

export interface TempsEveil {
  /** le corps est tenu dans l'état goûté */
  gel: boolean
  /** l'onde de l'absorption, 0..1 (1 : passée) */
  onde: number
  /** le bouton du cadran est mis en valeur */
  bouton: boolean
  /** combien de lettres de la phrase sont écrites */
  lettres: number
  /** l'opacité de la phrase (0 : pas encore, phraseGravee : gravée) */
  phrase: number
}

/** Où en est la cérémonie, `t` secondes après l'absorption. */
export function tempsEveil(t: number, longueurPhrase: number): TempsEveil {
  const c = CEREMONIE_EVEIL
  const j = jalonsEveil(longueurPhrase)
  const ecrite = t - c.phraseDe
  const lettres = ecrite <= 0 ? 0 : Math.min(longueurPhrase, Math.floor(ecrite * c.lettresParSeconde) + 1)
  // vive tant que le bouton brille : on la lit, puis on regarde le bouton
  const finVive = j.boutonA
  const phrase =
    ecrite <= 0
      ? 0
      : t <= finVive
        ? 1
        : t >= finVive + c.phraseFondu
          ? c.phraseGravee
          : 1 - (1 - c.phraseGravee) * ((t - finVive) / c.phraseFondu)
  return {
    gel: t >= c.gelDe && t < c.gelA,
    onde: Math.max(0, Math.min(1, t / 0.9)),
    bouton: t >= j.boutonDe && t < j.boutonA,
    lettres,
    phrase,
  }
}

/** Où la phrase s'inscrit : posée par le tableau, sinon au-dessus de l'orbe. */
export function posePhrase(o: { x: number; y: number; phrase?: { x: number; y: number } }): { x: number; y: number } {
  return o.phrase ?? { x: o.x, y: o.y + 340 }
}
