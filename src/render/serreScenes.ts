// LES SCÈNES DE LA SERRE (02/12) — ce qui s'y passe pendant qu'on joue.
//
// La serre vivait déjà par le shader (le feuillage, les bulles, la brume :
// module2dShader.ts) ; le concepteur voulait « quelque chose de plus animé »,
// sur le modèle de l'humain qu'on aperçoit derrière la vitre du hub, mais
// détaillé. Trois scènes retenues : le RELEVÉ (un scientifique et sa
// pipette), le DRONE D'ARROSAGE, le BRAS DE SEMIS. Elles sont rendues dans
// Blender (tools/images/blender/serre_scenes.py) en séquences d'images,
// rangées en planches (tools/images/serre_scenes_atlas.py) ; ce fichier dit
// QUAND et OÙ elles se jouent — des fonctions pures, que le moteur interroge
// à chaque image.
//
// Une scène à la fois, jamais sur la salle, dans une case de la serre proche
// d'elle (casesSerre : la même que celle que la toile montre), puis un temps
// de calme. Tout se calcule depuis l'horloge : aucun état à garder d'une
// image à l'autre que le programme tiré à l'entrée du module.
// (Les cases viennent de casesSerre, module2dCanvas.ts, passées dans le monde.)


/** La fiche d'une planche (serre_scenes_atlas.py). */
export interface FicheSequence {
  images: number
  colonnes: number
  l: number
  h: number
  /** l'origine de la scène dans une case, en pixels (depuis le coin haut gauche) */
  origine: [number, number]
  pxParSalle: number
}

export const SEQUENCES = ['drone-vol', 'drone-arrose', 'bras-semis'] as const
export type NomSequence = (typeof SEQUENCES)[number]

/** Ce qu'on montre à un instant : quelle image de quelle séquence, où tombe
 *  son origine dans le monde, retournée ou non, son opacité. */
export interface EtatScene {
  sequence: NomSequence
  image: number
  x: number
  y: number
  miroir: boolean
  alpha: number
}

/** Une case de la serre, dans le monde (y vers le HAUT), et la largeur d'une
 *  salle dans le monde — l'unité des scènes. */
export interface CaseMonde {
  minX: number
  minY: number
  maxX: number
  maxY: number
  piece: string
  poste: boolean
  salle: number
}

export type GenreScene = 'drone' | 'bras'

export interface Scene {
  genre: GenreScene
  case: CaseMonde
  /** l'heure de départ (secondes de l'horloge du moteur) */
  debut: number
  /** de gauche à droite, ou l'inverse */
  sens: 1 | -1
}

const IPS = 12
/** l'entrée et la sortie : la scène naît de la cloison et y retourne */
const FONDU = 0.6

export const DUREES: Record<GenreScene, number> = { drone: 15, bras: 3 * (48 / IPS) + 4 * 1.6 }

const lisse = (x: number) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}
const fondu = (t: number, d: number) => Math.min(1, t / FONDU, (d - t) / FONDU)

/** LE DRONE : il entre par la cloison à la hauteur des feuilles, longe la
 *  culture, ralentit au milieu pour l'arroser, repart. */
function etatDrone(s: Scene, t: number): EtatScene {
  const d = DUREES.drone
  const k = s.case
  const u = t / d
  // la course : vite à l'entrée et à la sortie, lente pendant l'arrosage
  // (une vitesse en cloche inversée, intégrée)
  const p = u + (0.6 / (2 * Math.PI)) * Math.sin(2 * Math.PI * u)
  const marge = 0.05 * k.salle
  const x0 = k.minX + marge
  const x1 = k.maxX - marge
  const x = s.sens > 0 ? x0 + (x1 - x0) * p : x1 - (x1 - x0) * p
  const y = k.minY + (k.maxY - k.minY) * 0.68 + 0.01 * k.salle * Math.sin(t * 1.3)
  const arrose = u > 0.32 && u < 0.68
  const image = Math.floor(t * IPS) % 12
  return { sequence: arrose ? 'drone-arrose' : 'drone-vol', image, x, y, miroir: s.sens < 0, alpha: fondu(t, d) }
}

/** LE BRAS DE SEMIS : le chariot roule sous le bac du dessus, s'arrête trois
 *  fois, descend une pousse, remonte. */
function etatBras(s: Scene, t: number): EtatScene {
  const d = DUREES.bras
  const k = s.case
  const pique = 48 / IPS
  const roule = 1.6
  const arrets = [0.25, 0.5, 0.75]
  // la case : [roule, pique] × 3, puis roule — où en est-on ?
  let reste = t
  let pos = 0
  let image = 0
  for (let i = 0; i <= arrets.length; i++) {
    const de = i === 0 ? 0.02 : arrets[i - 1]
    const a = i === arrets.length ? 0.98 : arrets[i]
    if (reste < roule) {
      pos = de + (a - de) * lisse(reste / roule)
      image = 0
      break
    }
    reste -= roule
    pos = a
    if (i === arrets.length) break
    if (reste < pique) {
      image = Math.min(47, Math.floor(reste * IPS))
      break
    }
    reste -= pique
  }
  const x = s.sens > 0 ? k.minX + (k.maxX - k.minX) * pos : k.maxX - (k.maxX - k.minX) * pos
  // sous le bac du dessus : le haut de la case
  const y = k.maxY - 0.012 * k.salle
  return { sequence: 'bras-semis', image, x, y, miroir: false, alpha: fondu(t, d) }
}

/** Ce qu'une scène montre à l'heure `maintenant`, ou null si elle est finie
 *  (ou pas commencée). */
export function etatScene(s: Scene, maintenant: number): EtatScene | null {
  const t = maintenant - s.debut
  if (t < 0 || t > DUREES[s.genre]) return null
  return s.genre === 'drone' ? etatDrone(s, t) : etatBras(s, t)
}

// un tirage reproductible : la même heure, la même scène
const tirage = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** Les cases où chaque scène peut se jouer : le drone et le bras au-dessus
 *  des cultures (pas des cuves d'algues, pas des postes ni de la poutre). */
export function casesPour(genre: GenreScene, cases: readonly CaseMonde[]): CaseMonde[] {
  void genre
  return cases.filter((c) => !c.poste && c.piece !== 'haut' && c.piece !== 'bas' && c.piece !== 'algues')
}

/** PRÈS DE LA SALLE, PAS DESSUS : le centre de la case à moins de 1,6 salle
 *  du centre de la salle (on la voit en jouant), et la case ne touche pas la
 *  salle (elle la couvre ; la scène y serait cachée). */
export function prochesDe(cases: readonly CaseMonde[], salle: { minX: number; minY: number; maxX: number; maxY: number }): CaseMonde[] {
  const cx = (salle.minX + salle.maxX) / 2
  const cy = (salle.minY + salle.maxY) / 2
  return cases.filter((c) => {
    const touche = c.maxX > salle.minX && c.minX < salle.maxX && c.maxY > salle.minY && c.minY < salle.maxY
    const d = Math.hypot((c.minX + c.maxX) / 2 - cx, (c.minY + c.maxY) / 2 - cy) / c.salle
    return !touche && d < 1.6
  })
}

/** LE PROGRAMME : à partir de `debut`, une scène, un calme de 5 à 12 s, une
 *  autre… La n-ième scène se tire de n seulement : rien à mémoriser. Rend la
 *  scène en cours (ou la dernière commencée) à `maintenant`. */
export function sceneA(cases: readonly CaseMonde[], salle: { minX: number; minY: number; maxX: number; maxY: number }, debut: number, maintenant: number, graine = 0): Scene | null {
  const proches = prochesDe(cases, salle)
  const genres: GenreScene[] = ['drone', 'bras']
  let t = debut + 3
  for (let n = 0; n < 1000; n++) {
    // (les genres se relaient : deux fois le même bras d'affilée lassait)
    const g = genres[(n + graine) % genres.length]
    const possibles = casesPour(g, proches)
    const d = DUREES[g]
    if (possibles.length && maintenant < t + d) {
      if (maintenant < t) return null
      const c = possibles[Math.floor(tirage(n * 7 + graine + 1) * possibles.length)]
      return { genre: g, case: c, debut: t, sens: tirage(n * 11 + graine + 2) < 0.5 ? 1 : -1 }
    }
    t += (possibles.length ? d : 0) + 5 + 7 * tirage(n * 13 + graine + 3)
  }
  return null
}

/** Où se pose l'image d'une séquence dans le monde, et quel morceau de sa
 *  planche : `k` = unités du monde par pixel de la séquence. */
export function quadDe(e: EtatScene, f: FicheSequence, k: number, largeurPlanche: number, hauteurPlanche: number) {
  const [ox, oy] = f.origine
  const minX = e.miroir ? e.x - (f.l - ox) * k : e.x - ox * k
  const maxY = e.y + oy * k
  const col = e.image % f.colonnes
  const rang = Math.floor(e.image / f.colonnes)
  const u0 = (col * f.l) / largeurPlanche
  const u1 = ((col + 1) * f.l) / largeurPlanche
  return {
    monde: { minX, minY: maxY - f.h * k, maxX: minX + f.l * k, maxY },
    // v descend dans l'image ; en miroir, u court à l'envers
    uv: [e.miroir ? u1 : u0, (rang * f.h) / hauteurPlanche, e.miroir ? u0 : u1, ((rang + 1) * f.h) / hauteurPlanche] as [number, number, number, number],
  }
}

/** Les planches et leurs fiches, chargées une fois, à la première serre. */
export interface Planches {
  images: Map<NomSequence, HTMLImageElement>
  fiches: Map<NomSequence, FicheSequence>
}
let planches: Promise<Planches | null> | null = null
export function chargePlanches(base = '/assets/serre-scenes'): Promise<Planches | null> {
  planches ??= Promise.all(
    SEQUENCES.map(async (n) => {
      const fiche = (await (await fetch(`${base}/${n}.json`)).json()) as FicheSequence
      const im = new Image()
      im.src = `${base}/${n}.webp`
      await im.decode()
      return [n, im, fiche] as const
    }),
  )
    .then((l) => ({ images: new Map(l.map(([n, im]) => [n, im])), fiches: new Map(l.map(([n, , f]) => [n, f])) }))
    // sans planches, la serre vit quand même (le shader) : rien ne casse
    .catch(() => null)
  return planches
}
