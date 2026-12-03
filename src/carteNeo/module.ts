// LA MINI-CARTE, REFAITE — le chemin DANS un module, au niveau de la carte.
//
// Le concepteur (01/12), après la nouvelle carte de la station : la mini-carte
// doit être « aussi bonne », le chemin au sein d'un module est « encore
// grossier », et le chemin qu'on voit en dézoomant d'un tableau comme les
// transitions station ↔ mini-carte sont « mal exécutés ».
//
// Ce qu'on avait : trois dessins sans parenté. La carte de la station (un
// plan), la mini-carte de la cérémonie (des octogones plats reliés par des
// traits, render en SVG), et la coque du module autour de la salle (des
// cellules rectangulaires) — et entre eux, des coupes franches ou une
// cellule qui grossit. On changeait de langage à chaque écran.
//
// Ici, UN SEUL LANGAGE ET UN SEUL ZOOM :
//  · le module est un vaisseau en coupe, bâti avec les pièces du jeu
//    (coque2d-*.webp : la tôle, les bouts, les bords, la trappe du sas),
//    comme la coque de la station (vaisseau.ts) ;
//  · chaque salle est un CAISSON, le même que les biomes de la station
//    (modules.ts) : une baie ouvre sur la salle, éclairée à la lumière de
//    sa mécanique (givre, eau au sol, vapeur) — pas une bulle, le
//    concepteur l'a écarté pour la station le même jour ; les haltes et
//    les rencontres sont des trappes, comme les nœuds du plan ;
//  · les coursives sont celles de la station : un tube, une âme de lumière,
//    le liquide qui les remplit derrière le volume ;
//  · on passe d'un niveau à l'autre en ZOOMANT PAR LA BAIE : la baie du
//    caisson du biome s'ouvre sur son module, celle d'une salle sur son
//    tableau. Le dézoom fait le chemin inverse, en continu, à la molette.
//
// Ce fichier ne tient aucun état de run : il reçoit une vue, il peint.
// page.ts tient la run, les gestes et le zoom.

import type { LevelDef } from '../game/level'
import { PART_PLAN_OUVERTURE } from '../render/camera'
import { HAUTEUR_BLOCS } from '../render/hauteurs'
import { fractionSommet, pointDuSommet } from '../render/reliefParois'
import { hauteurPropre } from '../render/volume'
import { FORME_COQUE, coquePieces, formeOutline } from '../game/formes'
import {
  MAT_BAIE,
  MAT_CHAUD,
  MAT_EXIT,
  MAT_FROID,
  MAT_GRILLE,
  MAT_HYDROPHILE,
  MAT_HYDROPHOBE,
  MAT_MEMBRANE,
  MAT_MIROIR,
  MAT_RIDEAU,
  MAT_SURCHAUFFEUR,
  MAT_VIDE,
} from '../game/level'
import { ICONES_NOEUD, iconeDuNoeud, noeudsVisibles, type MiniCarte, type NoeudVoie } from '../game/voiesModule'
import { peintBaie, peintSas as peintTrappe } from './modules'
import { cuite, motif as motifCuit } from './cuisson'
import type { Rangee } from '../game/carteNeoRegles'
import { PAS_X, PAS_Y, fondPret, geometrieBiome, type GeoBiome } from './biomes'
import {
  TEINTES,
  chevron,
  ease,
  etiquette,
  halo,
  pastille,
  peintBague,
  point,
  tailleLue,
  traceEntre,
  type Courbe,
} from './scene'

// ---- Les pièces du jeu -------------------------------------------------------

const PIECES = [
  'tempere-tole',
  'chaud-tole',
  'tempere-bout-gauche',
  'tempere-bout-droit',
  'chaud-bout-gauche',
  'chaud-bout-droit',
  'tempere-bord-haut',
  'tempere-bord-bas',
  'chaud-bord-haut',
  'chaud-bord-bas',
  'tempere-trappe',
  'detail-vanne',
  'detail-aerations',
  'detail-panneau',
  'detail-cuve',
  'equipement-radiateur',
  'equipement-antenne',
  'equipement-petit-solaire',
  'equipement-reservoir',
  'equipement-mat',
] as const
type Piece = (typeof PIECES)[number]

const images = new Map<Piece, HTMLImageElement>()
export function chargePiecesModule(): void {
  for (const p of PIECES) {
    if (images.has(p)) continue
    const im = new Image()
    im.onload = () => setTimeout(() => prechauffe(p, im), 0)
    im.src = `assets/coque2d-${p}.webp`
    images.set(p, im)
  }
}

// Les pièces cuites d'avance, dès leur arrivée : cuire un filtre coûte (une
// image de 512 px passée au filtre), et ces cuissons tombaient toutes sur la
// première image de la plongée — un à-coup de ~140 ms mesuré sans tête
// (01/12). Chacune se cuit ici, à part, quand la page n'a rien d'autre à faire.
function prechauffe(p: Piece, im: HTMLImageElement): void {
  const filtres = p.startsWith('equipement-')
    ? ['brightness(1.75) contrast(1.1)']
    : p.includes('-bout-')
      ? ['brightness(1.35)']
      : p.includes('-bord-')
        ? ['brightness(1.2)']
        : p.startsWith('detail-')
          ? ['brightness(0.85)']
          : p === 'tempere-trappe'
            ? ['brightness(1.6)', 'brightness(0.9) saturate(0.6)']
            : []
  for (const f of filtres) cuite(im, f)
  if (p.endsWith('-tole')) {
    const g = document.createElement('canvas').getContext('2d')!
    for (const e of p === 'tempere-tole' ? [0.1, 0.05] : [0.07]) motif(g, p, e)
  }
}
const prete = (p: Piece): HTMLImageElement | null => {
  const im = images.get(p)
  return im && im.complete && im.naturalWidth ? im : null
}

// ---- La vue d'un module ------------------------------------------------------

/** Ce que la page sait du module où l'on joue. */
export interface VueModule {
  nom: string
  /** la rangée du biome (null : nœud, antichambre, observatoire) — elle
   *  donne la tôle et la teinte de la coque */
  rangee: Rangee | null
  teinte: (typeof TEINTES)['haut']
  mc: MiniCarte
  /** la voie jouée à chaque salle franchie */
  trace: readonly number[]
  /** les salles franchies */
  niveau: number
  /** le nœud visé (survol, clavier) : « rang-voie », ou « sas » */
  vise: string | null
  /** un déplacement en cours dans le module : de la salle quittée (ou de
   *  l'entrée) vers une salle, ou vers le sas */
  trajet: { de: [number, number]; vers: [number, number]; t: number } | null
  /** l'apparition, 0 → 1 : les caissons s'allument de l'entrée vers le sas */
  eclosion: number
}

/** LA MISE EN PAGE d'un module, en unités du monde du module. */
export interface PlanModule {
  n: number
  x: (r: number) => number
  y: (v: number) => number
  /** le demi-gabarit d'un caisson de salle */
  r: number
  entree: [number, number]
  sas: [number, number]
  coque: { x0: number; x1: number; y0: number; y1: number }
  monde: { x: number; y: number; w: number; h: number }
  /** LE CADRE SERRÉ d'un petit écran (03/12, Steam Deck) : la coque et ses
   *  abords, sans les bouts du module entier. descente.ts le prend quand le
   *  module entier tomberait sous SEUIL_SERRE px par unité. Absent : le
   *  module se cadre toujours entier. */
  serre?: { x: number; y: number; w: number; h: number }
  /** LE BIOME DERRIÈRE LA MINI-CARTE (biomes.ts) : la vraie coque du jeu,
   *  posée sous les caissons. Absent : le caisson générique d'avant. */
  fond?: GeoBiome
}

// la grille est celle de la coque du jeu (biomes.ts) : les caissons tombent
// sur ses rangs et ses voies
export { PAS_X, PAS_Y }
/** LA CASE D'UNE SALLE DE LA MINI-CARTE, et sa baie.
 *
 *  SON HISTOIRE (02/12). Les premières cases étaient les caissons du plan de
 *  la station (150 × 110 réduits à 128 × 94, 57 % du pas d'un rang), « un peu
 *  trop gros » pour le concepteur, qui voulait « un mix en taille entre celle
 *  de la nouvelle version et celle de l'ancienne » (les tuiles de l'ancienne
 *  mini-carte tenaient 39 % du pas). Ramenés à 108 × 79 (48 %), caisson ET
 *  icône rétrécissaient ensemble — et le second retour a précisé : ce sont
 *  les CONTENANTS qu'il fallait réduire, « sans réduire les icônes, ou alors
 *  les faire différents afin qu'on ne confonde pas avec les modules du
 *  vaisseau ». Les deux sont faits : la case n'est plus un caisson de la
 *  station mais un écran cerclé de la teinte de la salle (peintCaseSalle),
 *  serré autour d'une baie qui garde la taille de celle des caissons à 108 ×
 *  79 — l'icône aussi, donc. 79 sur 226 : 35 % du pas d'un rang. Le module
 *  que le jeu montre autour de la salle lit la même taille (grilleJeu.ts). */
export const CAISSON = { w: 79, h: 59 }
/** la baie de la case, au centre : c'est par elle qu'on zoome sur le tableau */
export const BAIE_SALLE = { w: 67, h: 47 }
/** du premier rang au col d'entrée, et du dernier au sas : partagé avec la
 *  grille que le jeu peint autour de la salle (grilleJeu.ts) */
export const COL_MODULE = 126
export const R_SALLE = CAISSON.h / 2
/** UNE HALTE, UNE RENCONTRE : le rayon de sa trappe (il suivait la hauteur
 *  des caissons, 39,5 à 79 de haut), et son icône, gardée à sa taille quand
 *  la trappe s'est resserrée avec les cases (02/12) */
export const R_TRAPPE = 30
const ICONE_TRAPPE = 26
export function baieDe(x: number, y: number, k = 1): { x: number; y: number; w: number; h: number } {
  return { x, y, w: BAIE_SALLE.w * k, h: BAIE_SALLE.h * k }
}

export function planModule(mc: MiniCarte, biome?: string | null, visuel?: string | null): PlanModule {
  const n = Math.max(1, mc.rangs.length)
  const X0 = 200
  const x = (r: number): number => X0 + r * PAS_X
  const y = (v: number): number => 168 + v * PAS_Y
  if (biome) {
    // LE MODULE EST SON BIOME : la coque du jeu donne le corps (où vivent
    // les salles) et le cadre (ce qu'on montre d'elle — ses dômes, son
    // berceau, l'équipement de son toit ; la pointe d'une tour peut passer
    // sous le titre, elle ne commande pas l'échelle)
    const geo = geometrieBiome(biome, n, x(0), y(1), visuel)
    const c = geo.corps, t = geo.toile
    const coque = { x0: c.x, x1: c.x + c.w, y0: c.y, y1: c.y + c.h }
    let gauche = Math.max(t.x, coque.x0 - 330), droite = Math.min(t.x + t.w, coque.x1 + 330)
    let haut = Math.max(t.y, coque.y0 - 150), bas = Math.min(t.y + t.h, coque.y1 + 170)
    if (geo.visuel) {
      // UN MODULE ENTIER SE MONTRE ENTIER : sa silhouette est ce qui le fait
      // reconnaître (les silos du cryostat, le puits qui pend sous le puits
      // froid). Le cadre prend donc toute sa largeur, et toute sa hauteur
      // moins ce qui peut passer SOUS le titre, qui reste à l'écran
      // (descente.ts, camModule : 118 px réservés en haut, 60 sur un petit
      // écran)
      gauche = t.x
      droite = t.x + t.w
      haut = Math.max(t.y, Math.min(t.y + SOUS_LE_TITRE, haut))
      bas = Math.min(t.y + t.h, Math.max(t.y + t.h - SOUS_LE_BOUTON, bas))
    }
    return {
      n,
      x,
      y,
      r: R_SALLE,
      entree: [x(0) - COL_MODULE, y(1)],
      sas: [x(n - 1) + COL_MODULE, y(1)],
      coque,
      monde: { x: gauche, y: haut, w: droite - gauche, h: bas - haut },
      serre: serreDe(coque, { x: gauche, y: haut, w: droite - gauche, h: bas - haut }),
      fond: geo,
    }
  }
  const x0 = 0
  const x1 = x(n - 1) + 196
  const coque = { x0, x1, y0: 40, y1: 168 + 2 * PAS_Y + 128 }
  return {
    n,
    x,
    y,
    r: R_SALLE,
    entree: [x0 + 46, y(1)],
    sas: [x1 - 40, y(1)],
    coque,
    // la coque, ses bouts, et l'équipement qui dépasse dessus et dessous
    monde: { x: x0 - 130, y: coque.y0 - 90, w: x1 - x0 + 260, h: coque.y1 - coque.y0 + 180 },
  }
}

/** L'échelle de base du module à l'écran (sans la loupe), posée par
 *  descente.ts (cadreDuModule) : les étiquettes s'y règlent, comme celles
 *  du plan sur `lecture` (scene.ts). */
export const lectureModule = { s: 1 }

/** LE CADRE SERRÉ : la coque, plus ABORDS de chaque côté — de quoi voir
 *  l'entrée, le sas et le départ des dômes, qui disent encore « un module ».
 *  Sur Steam Deck (1280 × 800), le module entier mettait une case de salle à
 *  40 px et son « SALLE 1 » à 5 px (capture du 03/12). */
const ABORDS = 120
function serreDe(coque: PlanModule['coque'], m: { x: number; y: number; w: number; h: number }): { x: number; y: number; w: number; h: number } | undefined {
  const x0 = Math.max(m.x, coque.x0 - ABORDS), x1 = Math.min(m.x + m.w, coque.x1 + ABORDS)
  if (x1 - x0 >= m.w * 0.95) return undefined
  return { x: x0, y: m.y, w: x1 - x0, h: m.h }
}

/** ce qu'un module entier peut glisser sous le titre et sous la bande du
 *  bas, en unités du monde : à l'échelle d'un écran (0,5 à 1,1 px par unité)
 *  cela reste dans les bandes que la carte leur réserve. Presque rien en
 *  bas : le bouton « voir la station » y est au milieu, et il cachait le
 *  fond du puits froid (capture du 02/12 en 1280 × 800) */
const SOUS_LE_TITRE = 90
const SOUS_LE_BOUTON = 20

export const cleNoeud = (r: number, v: number): string => `${r}-${v}`

/** Ce que le chemin dit d'un nœud : déjà joué, porte du rang, joignable
 *  plus loin, ou fermé par les choix. Trois états pour le joueur — la
 *  relecture du 25/09 l'avait tranché, cinq gris ne se distinguaient pas. */
export type EtatNoeud = 'joue' | 'porte' | 'loin' | 'ferme'

export function portes(mc: MiniCarte, niveau: number, trace: readonly number[]): number[] {
  if (!mc.rangs[niveau]) return []
  const rang = noeudsVisibles(mc, niveau)
  if (niveau === 0) return rang.map((n) => n.voie)
  const avant = mc.rangs[niveau - 1]?.[trace[niveau - 1]]
  return avant ? [...avant.suivants] : rang.map((n) => n.voie)
}

/** Les nœuds encore joignables depuis les portes du rang. */
export function joignables(mc: MiniCarte, niveau: number, trace: readonly number[]): Set<string> {
  const out = new Set<string>()
  let front = new Set(portes(mc, niveau, trace))
  for (let r = niveau; r < mc.rangs.length && front.size; r++) {
    const suite = new Set<number>()
    for (const v of front) {
      out.add(cleNoeud(r, v))
      for (const s of mc.rangs[r][v]?.suivants ?? []) suite.add(s)
    }
    front = suite
  }
  return out
}

export function etatNoeud(v: Pick<VueModule, 'mc' | 'niveau' | 'trace'>, nd: NoeudVoie, j: Set<string>): EtatNoeud {
  if (nd.rang < v.niveau) return v.trace[nd.rang] === nd.voie ? 'joue' : 'ferme'
  if (nd.rang === v.niveau) return j.has(cleNoeud(nd.rang, nd.voie)) ? 'porte' : 'ferme'
  return j.has(cleNoeud(nd.rang, nd.voie)) ? 'loin' : 'ferme'
}

// ---- Les teintes des nœuds --------------------------------------------------

/** La mécanique d'une salle, lue comme une rangée de la station : la glace
 *  givre, la vapeur bouillonne, l'eau ondule — la même cuve qu'en haut. */
export function rangeeDeSalle(nd: NoeudVoie): Rangee {
  return nd.mecanique === 1 ? 'haut' : nd.mecanique === 2 ? 'bas' : 'milieu'
}

const HALTES: Record<string, { c: string; nom: string }> = {
  evenement: { c: '#c39bff', nom: 'RENCONTRE' },
  economat: { c: '#7fffd4', nom: 'ÉCONOMAT' },
  repos: { c: '#a9b8ff', nom: 'ALCÔVE' },
  don: { c: '#63d6c6', nom: 'BONBONNE' },
  coffre: { c: '#ffd36b', nom: 'CACHE' },
  minijeu: { c: '#ff9ad5', nom: 'MINI-JEU' },
}

export const PRIMES: Record<string, { c: string; court: string }> = {
  memoire: { c: '#c39bff', court: 'MÉMOIRE ×2' },
  condensat: { c: '#ffcc3d', court: 'CONDENSAT ×2' },
  tirage: { c: '#7fffd4', court: 'TIRAGE' },
}

export function teinteNoeud(nd: NoeudVoie): string {
  if (nd.depot) return TEINTES.depot.c
  if (nd.nature !== 'salle') return HALTES[nd.nature]?.c ?? '#cfe0f2'
  if (nd.mecanique === 3) return '#cfe0f2'
  return TEINTES[rangeeDeSalle(nd)].c
}

export function nomNoeud(nd: NoeudVoie): string {
  if (nd.depot) return 'VOTRE DÉPÔT'
  if (nd.nature !== 'salle') return HALTES[nd.nature]?.nom ?? nd.nature.toUpperCase()
  if (nd.ecrite) return 'TABLEAU DU POOL'
  const meca = ['LIQUIDE', 'GLACE', 'GAZ', 'TOUS ÉTATS'][nd.mecanique] ?? 'LIQUIDE'
  return nd.figure ? `FIGURE · ${meca}` : `SALLE · ${meca}`
}

/** L'icône du nœud — le vocabulaire de la mini-carte du jeu (ICONES_NOEUD),
 *  peint sur la toile, à la taille `s`. */
export function peintIcone(g: CanvasRenderingContext2D, nom: string, x: number, y: number, s: number, couleur: string): void {
  const traits = ICONES_NOEUD[nom]
  if (!traits) return
  g.save()
  g.translate(x - s / 2, y - s / 2)
  g.scale(s / 24, s / 24)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  // L'ICÔNE GARDE LA PRÉSENCE DE SON NŒUD : elle posait son opacité à elle
  // par-dessus celle qu'on lui passait, et une salle fermée par les choix —
  // un caisson éteint, presque effacé — portait une icône d'un blanc plein,
  // plus vive que celles des portes ouvertes (vu en dézoomant d'un tableau,
  // 01/12 : « surtout les icônes »)
  const presence = g.globalAlpha
  // pas d'ombre floue : un liseré sombre sous chaque trait détache l'icône
  // de la baie pour une fraction du prix (l'ombre se recalculait par trait,
  // par nœud, à chaque image)
  for (const tr of traits) {
    const p = new Path2D(tr.d)
    g.globalAlpha = presence * (tr.opacite ?? 1) * 0.8
    g.strokeStyle = 'rgba(0,0,0,0.9)'
    g.lineWidth = (tr.ep ?? 0) + 3
    g.stroke(p)
    g.globalAlpha = presence * (tr.opacite ?? 1)
    if (tr.plein) {
      g.fillStyle = couleur
      g.fill(p)
    }
    if (tr.ep) {
      g.strokeStyle = couleur
      g.lineWidth = tr.ep
      g.stroke(p)
    }
  }
  g.restore()
}

// ---- Le vaisseau du module -----------------------------------------------------

function poseParPied(g: CanvasRenderingContext2D, p: Piece, ax: number, ay: number, s: number, bas = false): void {
  const im = prete(p)
  if (!im) return
  const w = im.naturalWidth * s, h = im.naturalHeight * s
  g.save()
  g.translate(ax, ay)
  if (bas) g.scale(1, -1)
  g.drawImage(cuite(im, 'brightness(1.75) contrast(1.1)').toile, -w / 2, -h, w, h)
  g.restore()
}

function poseCentre(g: CanvasRenderingContext2D, p: Piece, cx: number, cy: number, w: number, h: number, filtre = 'brightness(1.3)'): void {
  const im = prete(p)
  if (!im) return
  g.drawImage(cuite(im, filtre).toile, cx - w / 2, cy - h / 2, w, h)
}

// La tôle d'origine fait jusqu'à 1536 px : posée en motif réduit à 5–10 %,
// elle se re-filtrait à chaque remplissage (le second coupable du lag de la
// carte, 01/12). Le carreau est cuit à sa taille d'usage, une fois.
const motifs = new Map<string, CanvasPattern>()
function motif(g: CanvasRenderingContext2D, p: Piece, echelle: number): CanvasPattern | null {
  const cle = `${p}@${echelle}`
  const m = motifs.get(cle)
  if (m) return m
  const im = prete(p)
  if (!im) return null
  const pat = motifCuit(g, im, echelle)
  motifs.set(cle, pat)
  return pat
}

function silhouetteModule(g: CanvasRenderingContext2D, c: PlanModule['coque'], marge = 0): void {
  const pan = 46 + marge * 0.4
  const a = c.x0 - marge, b = c.x1 + marge, h = c.y0 - marge, d = c.y1 + marge
  g.beginPath()
  g.moveTo(a + pan, h)
  g.lineTo(b - pan, h)
  g.lineTo(b, h + pan)
  g.lineTo(b, d - pan)
  g.lineTo(b - pan, d)
  g.lineTo(a + pan, d)
  g.lineTo(a, d - pan)
  g.lineTo(a, h + pan)
  g.closePath()
}

/** LA COQUE DU MODULE : un caisson bâti des pièces du jeu, ses bouts — le
 *  col d'amarrage côté station, la trappe du sas au bout —, son équipement
 *  dehors, et dedans trois ponts, un par voie. */
function peintCoqueFixe(g: CanvasRenderingContext2D, p: PlanModule, v: VueModule): void {
  const c = p.coque
  const chaud = v.rangee === 'bas'
  const th = chaud ? 'chaud' : 'tempere'
  const tr = v.teinte

  // dehors : ce qui fait d'un caisson un vaisseau, posé au-dessus et dessous
  const milieu = (c.x0 + c.x1) / 2
  poseParPied(g, 'equipement-radiateur', c.x0 + 170, c.y0 + 4, 0.16)
  poseParPied(g, 'equipement-radiateur', c.x0 + 170, c.y1 - 4, 0.16, true)
  if (p.n >= 3) {
    poseParPied(g, 'equipement-petit-solaire', milieu, c.y0 + 4, 0.19)
    poseParPied(g, 'equipement-petit-solaire', milieu, c.y1 - 4, 0.19, true)
  }
  poseParPied(g, 'equipement-antenne', c.x1 - 150, c.y0 + 6, 0.15)
  poseParPied(g, 'equipement-reservoir', c.x1 - 160, c.y1 - 4, 0.18, true)

  // les bouts : à gauche le col qui vient de la station, à droite le sas
  const hBout = (c.y1 - c.y0) * 0.86
  const bg = prete(`${th}-bout-gauche` as Piece), bd = prete(`${th}-bout-droit` as Piece)
  if (bg) {
    const w = (bg.naturalWidth / bg.naturalHeight) * hBout
    g.drawImage(cuite(bg, 'brightness(1.35)').toile, c.x0 - w * 0.62, (c.y0 + c.y1) / 2 - hBout / 2, w, hBout)
  }
  if (bd) {
    const w = (bd.naturalWidth / bd.naturalHeight) * hBout
    g.drawImage(cuite(bd, 'brightness(1.35)').toile, c.x1 - w * 0.38, (c.y0 + c.y1) / 2 - hBout / 2, w, hBout)
  }

  // l'ombre portée sur le ciel, puis la tôle
  g.save()
  g.shadowColor = 'rgba(0,0,0,0.85)'
  g.shadowBlur = 50
  silhouetteModule(g, c)
  g.fillStyle = '#0a1018'
  g.fill()
  g.restore()

  g.save()
  silhouetteModule(g, c)
  g.clip()
  const tole = motif(g, `${th}-tole` as Piece, chaud ? 0.07 : 0.1)
  if (tole) {
    g.fillStyle = tole
    g.fillRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0)
  }
  // le volume et un voile : les cuves se détachent de la tôle
  const vol = g.createLinearGradient(0, c.y0, 0, c.y1)
  vol.addColorStop(0, 'rgba(4,8,14,0.66)')
  vol.addColorStop(0.5, 'rgba(8,14,24,0.38)')
  vol.addColorStop(1, 'rgba(4,8,14,0.7)')
  g.fillStyle = vol
  g.fillRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0)
  // la lumière du biome, en nappe sur la tôle
  const nappe = g.createRadialGradient(milieu, (c.y0 + c.y1) / 2, 40, milieu, (c.y0 + c.y1) / 2, (c.x1 - c.x0) * 0.6)
  nappe.addColorStop(0, hexA(tr.c, 0.1))
  nappe.addColorStop(1, hexA(tr.c, 0))
  g.fillStyle = nappe
  g.fillRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0)

  // les bords haut et bas : la pièce du jeu, en frise
  const bh = prete(`${th}-bord-haut` as Piece), bb = prete(`${th}-bord-bas` as Piece)
  const hb = 46
  for (const [im, y, bas] of [[bh, c.y0, false], [bb, c.y1 - hb, true]] as const) {
    if (!im) continue
    const w = (im.naturalWidth / im.naturalHeight) * hb
    const { toile: cu } = cuite(im, 'brightness(1.2)')
    for (let x = c.x0; x < c.x1; x += w - 1) {
      if (bas) g.drawImage(cu, 0, cu.height * 0.55, cu.width, cu.height * 0.45, x, y + hb * 0.45, w, hb * 0.55)
      else g.drawImage(cu, 0, 0, cu.width, cu.height * 0.45, x, y, w, hb * 0.45)
    }
  }

  // les ponts : un plancher sous chaque voie, une coursive de service
  for (let vv = 0; vv < 3; vv++) {
    const y = p.y(vv) + p.r + 28
    if (vv === 2) continue
    const pl = g.createLinearGradient(0, y - 3, 0, y + 5)
    pl.addColorStop(0, 'rgba(120,150,180,0.35)')
    pl.addColorStop(0.4, 'rgba(20,30,44,0.8)')
    pl.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = pl
    g.fillRect(c.x0 + 70, y - 3, c.x1 - c.x0 - 140, 8)
  }
  // les cloisons entre les salles : une nervure double, rivetée
  for (let r = 0; r <= p.n; r++) {
    const x = r === p.n ? p.x(r - 1) + PAS_X / 2 + 10 : p.x(r) - PAS_X / 2
    if (r === 0) continue
    const ner = g.createLinearGradient(x - 8, 0, x + 8, 0)
    ner.addColorStop(0, 'rgba(0,0,0,0.55)')
    ner.addColorStop(0.45, 'rgba(70,95,120,0.5)')
    ner.addColorStop(0.55, 'rgba(30,45,60,0.55)')
    ner.addColorStop(1, 'rgba(0,0,0,0.55)')
    g.fillStyle = ner
    g.fillRect(x - 8, c.y0 + 20, 16, c.y1 - c.y0 - 40)
    g.fillStyle = 'rgba(150,180,210,0.32)'
    for (let y = c.y0 + 30; y < c.y1 - 24; y += 20) {
      g.fillRect(x - 5, y, 2, 2)
      g.fillRect(x + 3, y, 2, 2)
    }
  }
  // quelques détails du jeu sur la tôle, à des places fixes (le même module
  // se revoit pareil) : une vanne, des aérations, un panneau
  const details: Piece[] = ['detail-vanne', 'detail-aerations', 'detail-panneau', 'detail-cuve']
  for (let r = 0; r < p.n - 1; r++) {
    const d = details[r % details.length]
    const x = p.x(r) + PAS_X / 2 + 34
    const y = r % 2 ? c.y0 + 78 : c.y1 - 74
    const im = prete(d)
    if (!im) continue
    const h = d === 'detail-cuve' ? 30 : 34
    poseCentre(g, d, x, y, (im.naturalWidth / im.naturalHeight) * h, h, 'brightness(0.85)')
  }
  g.restore()

  // le profilé du bord
  g.save()
  silhouetteModule(g, c)
  g.lineJoin = 'round'
  g.strokeStyle = '#1b2735'
  g.lineWidth = 12
  g.stroke()
  const arete = g.createLinearGradient(0, c.y0, 0, c.y1)
  arete.addColorStop(0, '#9db6cf')
  arete.addColorStop(0.5, '#4a6178')
  arete.addColorStop(1, '#2c3c4e')
  g.strokeStyle = arete
  g.lineWidth = 2.5
  g.stroke()
  silhouetteModule(g, c, -8)
  g.strokeStyle = hexA(tr.c, 0.28)
  g.lineWidth = 1.5
  g.stroke()
  g.restore()

  // le nom du module, au pochoir sur la tôle
  g.save()
  g.font = '11px Michroma, sans-serif'
  g.fillStyle = hexA(tr.c, 0.55)
  g.textBaseline = 'middle'
  g.fillText(v.nom.split('').join(' '), c.x0 + 58, c.y0 + 24)
  g.restore()
}

// LA COQUE CUITE. Peinte à chaque image, elle coûtait plus que tout le reste
// du module : l'ombre portée floue de 50 px, la tôle, les frises, les
// cloisons rivetées, les pièces. Rien de tout cela ne bouge : on la peint une
// fois dans une toile hors écran, par palier d'échelle à l'écran (une
// marche tous les ×√2, pour rester net pendant le zoom sans repeindre à
// chaque image), et on la pose d'un drawImage. Seuls les hublots, qui
// s'allument en vague, restent peints en direct.
const coques = new Map<string, { toile: HTMLCanvasElement; ech: number }>()
const COTE_MAX = 4096

function peintCoque(g: CanvasRenderingContext2D, p: PlanModule, v: VueModule, t: number): void {
  // LE BIOME, s'il est cuit : sa coque, un voile pour que les caissons s'en
  // détachent, le nom au pochoir. Sinon le caisson générique, le temps
  // qu'il arrive (descente.ts le demande à l'entrée, et attend)
  const fond = p.fond && fondPret(p.fond)
  if (fond) {
    g.drawImage(fond.toile, fond.x, fond.y, fond.w, fond.h)
    // un module entier déborde de la grille de tous les côtés : le voile,
    // taillé au corps de la coque du moteur, y dessinait un rectangle
    if (p.fond!.visuel) return
    const c = p.coque
    const nuit = g.createLinearGradient(0, c.y0, 0, c.y1)
    nuit.addColorStop(0, 'rgba(4,8,14,0.26)')
    nuit.addColorStop(0.5, 'rgba(4,8,14,0.12)')
    nuit.addColorStop(1, 'rgba(4,8,14,0.32)')
    g.fillStyle = nuit
    g.fillRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0)
    return
  }
  const m = p.monde
  const tr = g.getTransform()
  const vraie = Math.hypot(tr.a, tr.b)
  let ech = Math.SQRT2 ** Math.ceil(Math.log(Math.max(0.25, vraie)) / Math.log(Math.SQRT2))
  ech = Math.min(ech, COTE_MAX / m.w, COTE_MAX / m.h)
  // les pièces arrivent en différé : tant qu'il en manque, la clé change et
  // la coque se recuit quand elles sont là (sinon elle resterait sans tôle)
  const pretes = PIECES.reduce((n, pc) => n + (prete(pc) ? 1 : 0), 0)
  const cle = `${p.n}|${v.rangee}|${v.teinte.c}|${v.nom}|${ech.toFixed(3)}|${pretes}`
  let cu = coques.get(cle)
  if (!cu) {
    if (coques.size > 12) coques.clear()
    const toile = document.createElement('canvas')
    toile.width = Math.max(1, Math.ceil(m.w * ech))
    toile.height = Math.max(1, Math.ceil(m.h * ech))
    const c = toile.getContext('2d')!
    c.setTransform(ech, 0, 0, ech, -m.x * ech, -m.y * ech)
    peintCoqueFixe(c, p, v)
    cu = { toile, ech }
    coques.set(cle, cu)
  }
  g.drawImage(cu.toile, m.x, m.y, cu.toile.width / cu.ech, cu.toile.height / cu.ech)
  peintHublots(g, p, v, t)
}

/** Les hublots du bord, qui s'allument en vague de l'entrée vers le sas :
 *  le sens de la marche, sans une flèche. */
function peintHublots(g: CanvasRenderingContext2D, p: PlanModule, v: VueModule, t: number): void {
  const c = p.coque, tr = v.teinte
  for (let x = c.x0 + 80; x < c.x1 - 70; x += 38) {
    const a = 0.5 + 0.5 * Math.sin(t * 2.4 - x * 0.02)
    for (const y of [c.y0, c.y1]) {
      g.fillStyle = hexA(tr.clair, 0.2 + a * 0.6)
      g.beginPath()
      g.arc(x, y, 2, 0, 6.283)
      g.fill()
    }
  }
}

/** Une couleur #rrggbb à l'opacité a. */
export function hexA(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

// ---- Les coursives du module ------------------------------------------------

/** Une coursive entre deux salles : la courbe en S de la station. */
export function courbeEntre(a: [number, number], b: [number, number]): Courbe {
  const dx = (b[0] - a[0]) * 0.5
  return { p0: a, p1: [a[0] + dx, a[1]], p2: [b[0] - dx, b[1]], p3: b }
}

type ModeTube = 'joue' | 'ouvre' | 'loin' | 'ferme'

function peintTube(g: CanvasRenderingContext2D, cb: Courbe, mode: ModeTube, teinte: string, t: number, apparition: number, flou = 1): void {
  if (apparition <= 0) return
  g.save()
  g.lineCap = 'round'
  g.globalAlpha = mode === 'ferme' ? 0.28 : 1
  // la gaine
  traceEntre(g, cb, 0, apparition)
  g.strokeStyle = 'rgba(150,190,230,0.2)'
  g.lineWidth = 15
  g.stroke()
  g.strokeStyle = '#08111c'
  g.lineWidth = 12
  g.stroke()
  // l'âme
  traceEntre(g, cb, 0, apparition)
  if (mode === 'joue') {
    g.strokeStyle = teinte
    g.lineWidth = 6
    g.shadowColor = teinte
    g.shadowBlur = 14 * flou
    g.stroke()
    // le liquide passé laisse un reflet qui coule encore, lentement
    g.shadowBlur = 0
    g.strokeStyle = 'rgba(255,255,255,0.35)'
    g.lineWidth = 1.5
    g.setLineDash([2, 18])
    g.lineDashOffset = -t * 20
    g.stroke()
  } else if (mode === 'ouvre') {
    g.strokeStyle = teinte
    g.lineWidth = 2.6
    g.shadowColor = teinte
    g.shadowBlur = 10 * flou
    g.setLineDash([9, 12])
    g.lineDashOffset = -t * 55
    g.stroke()
    g.setLineDash([])
    g.shadowBlur = 16 * flou
    for (let k = 0; k < 2; k++) {
      const u = (t * 0.45 + k / 2) % 1
      const [x, y] = point(cb, u)
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(x, y, 2.8, 0, 6.283)
      g.fill()
    }
  } else {
    g.strokeStyle = mode === 'loin' ? 'rgba(140,180,220,0.45)' : 'rgba(120,150,180,0.35)'
    g.lineWidth = 1.8
    g.stroke()
  }
  g.restore()
}

// ---- Les nœuds -----------------------------------------------------------------

function peintLosange(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  g.beginPath()
  g.moveTo(x, y - r)
  g.lineTo(x + r, y)
  g.lineTo(x, y + r)
  g.lineTo(x - r, y)
  g.closePath()
}

/** l'icône d'un nœud fermé : plus présente que son caisson (0,32), pour rester lisible */
const PRESENCE_ICONE_FERMEE = 0.5

/** LA CASE D'UNE SALLE : un écran serré autour de sa baie, cerclé de la
 *  teinte de la salle, deux bornes où les coursives se branchent. Ni tôle,
 *  ni roues, ni bandeau de feux, ni code au pochoir : ce sont les signes des
 *  modules de la station (modules.ts, peintCaisson), et les deux se
 *  confondaient (02/12). La baie, elle, est la même salle (peintBaie). */
function peintCaseSalle(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  b: { x: number; y: number; w: number; h: number },
  rangee: Rangee | 'anti',
  te: string,
  e: { vif: boolean; eteint: boolean; ouvert: boolean },
  t: number,
  F: number,
): void {
  const x0 = x - w / 2, y0 = y - h / 2
  const rc = Math.min(w, h) * 0.18
  g.save()
  // l'ombre : un décalage plutôt qu'un flou, la mini-carte en pose une
  // vingtaine à chaque image
  g.fillStyle = 'rgba(0,0,0,0.45)'
  g.beginPath()
  g.roundRect(x0 + 2, y0 + 4, w, h, rc)
  g.fill()
  const fond = g.createLinearGradient(0, y0, 0, y0 + h)
  fond.addColorStop(0, '#1c2733')
  fond.addColorStop(1, '#0a1119')
  g.fillStyle = fond
  g.beginPath()
  g.roundRect(x0, y0, w, h, rc)
  g.fill()
  // le cercle de la teinte : il s'allume quand on vise ou qu'on peut entrer
  g.strokeStyle = hexA(te, e.eteint ? 0.22 : e.vif ? 0.95 : 0.55)
  g.lineWidth = e.vif ? 2.4 : 1.6
  if (e.vif) {
    g.shadowColor = te
    g.shadowBlur = 12 * F
  }
  g.stroke()
  g.restore()
  peintBaie(g, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, rangee, { vif: e.vif, eteint: e.eteint }, t + x * 0.01)
  // les deux bornes : la coursive y entre à gauche, en sort à droite ; leur
  // feu bat quand la case s'ouvre pour vous
  const feu = e.ouvert ? 0.55 + 0.45 * Math.sin(t * 6) : e.eteint ? 0.15 : 0.5
  for (const bx of [x0, x0 + w]) {
    g.save()
    g.fillStyle = '#0a141f'
    g.strokeStyle = hexA(e.ouvert ? '#7fffd4' : te, feu)
    g.lineWidth = 1.6
    g.beginPath()
    g.arc(bx, y, 4.5, 0, 6.283)
    g.fill()
    g.stroke()
    g.restore()
  }
}

/** UN NŒUD : un caisson pour une salle — sa baie montre la mécanique —,
 *  une trappe cerclée de sa teinte pour une halte ou une rencontre. */
export function peintNoeud(
  g: CanvasRenderingContext2D,
  nd: NoeudVoie,
  x: number,
  y: number,
  e: EtatNoeud,
  vise: boolean,
  t: number,
  apparition: number,
  o: OptionsGrille = {},
): void {
  if (apparition <= 0) return
  const F = o.flou ?? 1
  const te = teinteNoeud(nd)
  const pres = { joue: 0.9, porte: 1, loin: 0.8, ferme: 0.32 }[e] * ease(apparition)
  const vif = e === 'porte' || vise
  const k = (vise ? 1.08 : 1) * (0.6 + 0.4 * ease(apparition))
  const w = CAISSON.w * k, h = CAISSON.h * k
  const baie = baieDe(x, y, k)
  g.save()
  g.globalAlpha = pres
  // figé (le module vu du jeu), le pouls s'arrête à mi-course : sa phase
  // suit x, et chaque porte se serait figée à un éclat différent
  const pouls = o.fixe ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3 + x * 0.02)
  halo(g, x, y, h * 0.62, te, e === 'porte' ? 0.25 + pouls * 0.25 : vise ? 0.45 : 0.06)

  // la prime : un liseré en tirets qui court autour du caisson
  if (nd.prime && e !== 'ferme') {
    const pr = PRIMES[nd.prime]
    g.save()
    g.strokeStyle = pr.c
    g.lineWidth = 2
    g.setLineDash([7, 6])
    g.lineDashOffset = -t * 18
    g.shadowColor = pr.c
    g.shadowBlur = 8 * F
    g.beginPath()
    g.roundRect(x - w / 2 - 9, y - h / 2 - 9, w + 18, h + 18, 10)
    g.stroke()
    g.restore()
  }
  // le dépôt : un cadre ambré qui respire, l'éclat qui en fait le tour
  if (nd.depot && e !== 'joue') {
    const res = 0.5 + 0.5 * Math.sin(t * 2.2)
    halo(g, x, y, h * 0.7, 'rgba(255,200,60,0.9)', 0.35 + res * 0.2)
    const m = 10 + res * 3
    g.strokeStyle = hexA(TEINTES.depot.c, 0.75)
    g.lineWidth = 2
    g.beginPath()
    g.roundRect(x - w / 2 - m, y - h / 2 - m, w + 2 * m, h + 2 * m, 12)
    g.stroke()
    // l'éclat suit le cadre
    const per = 2 * (w + h + 4 * m)
    let d = ((t * 90) % per + per) % per
    const L = w + 2 * m, Hh = h + 2 * m
    let ex = x - L / 2, ey = y - Hh / 2
    if (d < L) ex += d
    else if ((d -= L) < Hh) (ex += L), (ey += d)
    else if ((d -= Hh) < L) (ex += L - d), (ey += Hh)
    else ey += Hh - (d - L)
    g.save()
    g.translate(ex, ey)
    g.rotate(t * 2)
    g.fillStyle = TEINTES.depot.c
    g.shadowColor = TEINTES.depot.c
    g.shadowBlur = 12 * F
    peintLosange(g, 0, 0, 6)
    g.fill()
    g.restore()
  }

  if (nd.nature === 'salle') {
    const rangee = nd.mecanique === 3 ? 'anti' : rangeeDeSalle(nd)
    peintCaseSalle(g, x, y, w, h, baie, rangee, te, { vif, eteint: e === 'ferme', ouvert: e === 'porte' && !o.fixe }, t, F)
    // l'icône dans la baie : la nature de la salle (pool, figure, mécanique)
    const ic = iconeDuNoeud(nd)
    g.save()
    // fermée, l'icône reste lisible : on doit encore voir ce qu'on a laissé
    g.globalAlpha = e === 'ferme' ? PRESENCE_ICONE_FERMEE * ease(apparition) : pres * 0.95
    peintIcone(g, ic, baie.x, baie.y, Math.min(baie.w, baie.h) * 0.62, nd.depot ? TEINTES.depot.clair : '#ffffff')
    g.restore()
  } else {
    // une halte, une rencontre : une trappe, cerclée de sa teinte
    const r = R_TRAPPE * k
    g.save()
    g.strokeStyle = vif ? te : hexA(te, 0.55)
    g.lineWidth = 3
    g.shadowColor = te
    g.shadowBlur = vif ? 16 * F : 0
    if (nd.nature === 'evenement') peintLosange(g, x, y, r * 1.32)
    else {
      g.beginPath()
      g.arc(x, y, r + 6, 0, 6.283)
    }
    g.stroke()
    g.restore()
    peintTrappe(g, x, y, r, t, vif, e === 'porte' && !o.fixe, F)
    // le moyeu de la trappe porte l'icône
    g.save()
    g.fillStyle = 'rgba(4,8,16,0.9)'
    g.strokeStyle = te
    g.lineWidth = 1.5
    g.beginPath()
    g.arc(x, y, r * 0.5, 0, 6.283)
    g.fill()
    g.stroke()
    g.restore()
    g.save()
    if (e === 'ferme') g.globalAlpha = PRESENCE_ICONE_FERMEE * ease(apparition)
    peintIcone(g, iconeDuNoeud(nd), x, y, ICONE_TRAPPE * k, te)
    g.restore()
  }

  // la coche des salles jouées
  if (e === 'joue') {
    const cx = x + w / 2 - 8, cy = y - h / 2 + 2
    g.fillStyle = 'rgba(6,12,22,0.92)'
    g.strokeStyle = '#7fffd4'
    g.lineWidth = 1.5
    g.beginPath()
    g.arc(cx, cy, 9, 0, 6.283)
    g.fill()
    g.stroke()
    g.lineWidth = 2.2
    g.beginPath()
    g.moveTo(cx - 4, cy)
    g.lineTo(cx - 1, cy + 3)
    g.lineTo(cx + 4.5, cy - 3)
    g.stroke()
  }
  g.restore()
  // figé, ni chevron ni pastille : ce sont les invites d'un écran où l'on
  // choisit, et dans le jeu on ne choisit rien sur le module
  if (o.fixe) return
  if (e === 'porte') chevron(g, x, y - h / 2 - 16, '#ffffff', t)
  if (nd.prime && (e === 'porte' || vise)) pastille(g, PRIMES[nd.prime].court, x, y + h / 2 + 16, PRIMES[nd.prime].c)
  else if (vise || (nd.depot && e !== 'joue' && e !== 'ferme')) pastille(g, nomNoeud(nd), x, y + h / 2 + 16, te)
}

/** Le sas du bout : la trappe ronde du jeu, qui s'ouvre quand le module est
 *  traversé. */
function peintSas(g: CanvasRenderingContext2D, x: number, y: number, ouvert: boolean, vise: boolean, t: number, fixe = false): void {
  const r = 34
  if (ouvert) halo(g, x, y, r, '#7fffd4', fixe ? 0.45 : 0.35 + 0.25 * Math.sin(t * 3))
  const im = prete('tempere-trappe')
  g.save()
  g.translate(x, y)
  if (im) {
    const cu = cuite(im, ouvert ? 'brightness(1.6)' : 'brightness(0.9) saturate(0.6)').toile
    // la roue tourne quand elle s'ouvre
    g.rotate(ouvert && !fixe ? Math.sin(t * 1.2) * 0.15 : 0)
    g.drawImage(cu, -r * (vise ? 1.1 : 1), -r * (vise ? 1.1 : 1), 2 * r * (vise ? 1.1 : 1), 2 * r * (vise ? 1.1 : 1))
  } else {
    g.fillStyle = '#16212e'
    g.beginPath()
    g.arc(0, 0, r, 0, 6.283)
    g.fill()
  }
  g.restore()
  if (fixe) return
  if (ouvert) chevron(g, x, y - r - 14, '#7fffd4', t)
  etiquette(g, 'SAS', x, y + r + 18, 9.5, ouvert ? '#7fffd4' : 'rgba(170,190,210,0.6)', 2)
}
/** La trappe du sas est-elle arrivée ? (grilleJeu.ts : la toile du jeu ne se
 *  peint qu'une fois par salle, elle attend les pièces.) */
export const sasPret = (): boolean => prete('tempere-trappe') !== null

// ---- Tout le module ------------------------------------------------------------

/** La position d'un nœud dans le monde du module. */
export function posNoeud(p: PlanModule, r: number, v: number): [number, number] {
  return [p.x(r), p.y(v)]
}

/** Où se tient le volume dans le module : sur la dernière salle jouée, ou
 *  au col d'entrée avant la première. */
export function posVolumeModule(p: PlanModule, v: Pick<VueModule, 'niveau' | 'trace'>): [number, number] {
  if (v.niveau === 0) return p.entree
  if (v.niveau >= p.n) return [p.x(p.n - 1), p.y(v.trace[p.n - 1] ?? 1)]
  return [p.x(v.niveau - 1), p.y(v.trace[v.niveau - 1] ?? 1)]
}

/** OÙ SE POSE LA GRILLE d'un module — ses nœuds, son col d'entrée, son sas —,
 *  en unités du monde du module. Deux poses pour UN SEUL DESSIN (peintGrille) :
 *  celle de la mini-carte (poseDuPlan), et celle du module que le moteur
 *  montre autour de la salle jouée (grilleJeu.ts). Tant que les deux avaient
 *  chacune leur peintre, elles ont divergé : le jeu gardait ses tubes droits
 *  et ses pastilles quand la mini-carte était passée aux caissons (retour du
 *  concepteur, 01/12 : « surtout les chemins et les icônes »). */
export interface PoseGrille {
  n: number
  pos: (r: number, v: number) => [number, number]
  entree: [number, number]
  sas: [number, number]
  /** l'étendue en x, pour l'éclosion de l'entrée vers le sas */
  x0: number
  x1: number
  /** LA SALLE OÙ L'ON JOUE, quand le moteur la montre à taille réelle : son
   *  caisson ne se peint pas (elle est là), et les coursives s'arrêtent à ses
   *  bords, à `demiL` de son centre */
  ici?: { rang: number; voie: number; demiL: number }
}

/** `fixe` : une image arrêtée, sans invite (ni chevron, ni pastille, ni
 *  étiquette) — la toile du jeu se peint une fois par salle. `flou` : les
 *  pixels de la toile par unité du monde ; le flou d'une ombre se compte en
 *  pixels de la toile, hors transformation, et la toile fine du jeu en a
 *  quatre fois plus que sa toile entière — la même lueur y aurait fondu. */
export interface OptionsGrille {
  fixe?: boolean
  flou?: number
}

export function poseDuPlan(p: PlanModule): PoseGrille {
  return { n: p.n, pos: (r, v) => posNoeud(p, r, v), entree: p.entree, sas: p.sas, x0: p.coque.x0, x1: p.coque.x1 }
}

/** LA GRILLE : le col d'entrée, les coursives, les caissons et les trappes,
 *  le sas. Le même geste pour la mini-carte et pour le jeu. */
export function peintGrille(g: CanvasRenderingContext2D, q: PoseGrille, v: VueModule, t: number, o: OptionsGrille = {}): void {
  const mc = v.mc
  const F = o.flou ?? 1
  const j = joignables(mc, v.niveau, v.trace)
  const app = (x: number): number => Math.min(1, (v.eclosion * 2.4 - (x - q.x0) / (q.x1 - q.x0)) * 2.5)
  const fini = v.niveau >= q.n
  const estIci = (r: number, vv: number): boolean => q.ici !== undefined && q.ici.rang === r && q.ici.voie === vv
  // les sas latéraux d'un caisson : on y entre à gauche, on en sort à droite
  // — ou les bords de la salle jouée
  const demi = (r: number, vv: number): number => (estIci(r, vv) ? q.ici!.demiL : CAISSON.w / 2)
  const entreeDe = (r: number, vv: number): [number, number] => {
    const [x, y] = q.pos(r, vv)
    return [x - demi(r, vv), y]
  }
  const sortieDe = (r: number, vv: number): [number, number] => {
    const [x, y] = q.pos(r, vv)
    return [x + demi(r, vv), y]
  }

  // l'entrée : le col où le volume arrive de la station
  const [ex, ey] = q.entree
  halo(g, ex, ey, 18, v.teinte.c, 0.35)
  g.save()
  g.fillStyle = '#0a141f'
  g.strokeStyle = hexA(v.teinte.c, 0.8)
  g.lineWidth = 2
  g.beginPath()
  g.arc(ex, ey, 14, 0, 6.283)
  g.fill()
  g.stroke()
  g.restore()

  // les coursives, sous les cuves
  const teinteVers = (r: number, vv: number): string => {
    const nd = mc.rangs[r]?.[vv]
    return nd ? teinteNoeud(nd) : v.teinte.c
  }
  for (const nd of noeudsVisibles(mc, 0)) {
    const e = etatNoeud(v, nd, j)
    const mode: ModeTube = e === 'joue' ? 'joue' : e === 'porte' ? 'ouvre' : e === 'ferme' ? 'ferme' : 'loin'
    peintTube(g, courbeEntre(q.entree, entreeDe(0, nd.voie)), mode, teinteNoeud(nd), t, app(q.pos(0, nd.voie)[0]), F)
  }
  for (let r = 0; r < mc.rangs.length; r++)
    for (const nd of noeudsVisibles(mc, r)) {
      const e = etatNoeud(v, nd, j)
      for (const s of nd.suivants) {
        const es = mc.rangs[nd.rang + 1]?.[s]
        if (!es) continue
        const ee = etatNoeud(v, es, j)
        let mode: ModeTube = 'loin'
        if (e === 'joue' && ee === 'joue') mode = 'joue'
        else if (e === 'joue' && ee === 'porte') mode = 'ouvre'
        else if (e === 'ferme' || ee === 'ferme') mode = 'ferme'
        peintTube(g, courbeEntre(sortieDe(nd.rang, nd.voie), entreeDe(nd.rang + 1, s)), mode, teinteVers(nd.rang + 1, s), t, app(q.pos(nd.rang + 1, s)[0]), F)
      }
    }
  for (const nd of noeudsVisibles(mc, q.n - 1)) {
    const e = etatNoeud(v, nd, j)
    const mode: ModeTube = e === 'joue' ? (fini ? 'ouvre' : 'joue') : e === 'ferme' ? 'ferme' : 'loin'
    peintTube(g, courbeEntre(sortieDe(nd.rang, nd.voie), q.sas), mode, '#7fffd4', t, app(q.sas[0]), F)
  }

  // le déplacement en cours : le liquide remplit la coursive derrière le volume
  if (v.trajet) {
    const cb = courbeEntre(v.trajet.de, v.trajet.vers)
    g.save()
    traceEntre(g, cb, 0, ease(v.trajet.t))
    g.strokeStyle = v.teinte.c
    g.shadowColor = v.teinte.c
    g.shadowBlur = 16 * F
    g.lineWidth = 6
    g.lineCap = 'round'
    g.stroke()
    g.restore()
  }

  // les caissons
  for (let r = 0; r < mc.rangs.length; r++)
    for (const nd of noeudsVisibles(mc, r)) {
      if (estIci(nd.rang, nd.voie)) continue
      const e = etatNoeud(v, nd, j)
      const [x, y] = q.pos(nd.rang, nd.voie)
      peintNoeud(g, nd, x, y, e, v.vise === cleNoeud(nd.rang, nd.voie), t, app(x), o)
    }
  peintSas(g, q.sas[0], q.sas[1], fini, v.vise === 'sas', t, o.fixe)
}

export function peintModuleNeo(g: CanvasRenderingContext2D, p: PlanModule, v: VueModule, t: number): void {
  peintCoque(g, p, v, t)
  peintGrille(g, poseDuPlan(p), v, t)
  // les numéros des salles, au pied de la coque
  const fini = v.niveau >= p.n
  for (let r = 0; r < p.n; r++) {
    const ici = r === v.niveau && !fini
    // 10 px au moins à l'écran : 5 px sur Steam Deck avant le 03/12
    const tl = tailleLue(9, 10, lectureModule.s)
    etiquette(g, `SALLE ${r + 1}`, p.x(r), p.coque.y1 - 18 - (tl - 9) / 2, tl, ici ? '#ffffff' : 'rgba(190,206,222,0.75)', 2 * Math.min(1, 9 / tl))
    if (ici) {
      g.fillStyle = hexA(v.teinte.c, 0.8)
      g.fillRect(p.x(r) - 22, p.coque.y1 - 8, 44, 2)
    }
  }
}

// ---- Le tableau --------------------------------------------------------------

/** LA SALLE, vue de face : le vrai tableau généré (sa géométrie, ses
 *  matériaux, son sas), peint dans le langage de la carte. Le moteur ne
 *  se monte pas ici : on ne joue pas, on voit où l'on est. */
export interface VueSalle {
  nd: NoeudVoie
  niveau: LevelDef | null
  /** la réussite en cours : le volume file vers le sas, 0 → 1 (null : rien) */
  reussite: number | null
  teinte: (typeof TEINTES)['haut']
  /** `moteur` : le tableau se cadre comme le plan d'ouverture du jeu
   *  (cadreSalle) — la carte et le moteur se passent alors l'écran sans que
   *  la salle bouge d'un pixel */
  cadre?: 'moteur'
  /** le relief du moteur (RELIEF_K du réglage, 0 ou absent : éteint), lu
   *  seulement au cadre `moteur` : les parois s'y dressent comme en jeu */
  relief?: number
}

/** la tranche d'une paroi dressée : l'acier dans l'ombre de son dessus */
const TRANCHE = '#060b13'

const COULEUR_MAT: Record<number, string> = {
  [MAT_HYDROPHILE]: '#4fd18b',
  [MAT_HYDROPHOBE]: '#b48cff',
  [MAT_FROID]: '#8fe1ff',
  [MAT_GRILLE]: '#ffb066',
  [MAT_CHAUD]: '#ff6a3d',
  [MAT_MEMBRANE]: '#3aa8ff',
  [MAT_RIDEAU]: '#bdefff',
  [MAT_SURCHAUFFEUR]: '#ff4a6a',
  [MAT_MIROIR]: '#e6eef8',
}

/** Le cadre du tableau dans l'écran : centré, marges pour la tête et le pied
 *  — ou, en jeu (`moteur`), celui du plan d'ouverture du moteur. */
export function cadreSalle(lv: LevelDef, W: number, H: number, moteur = false): { s: number; ox: number; oy: number } {
  const b = lv.bounds
  const w = b.maxX - b.minX, h = b.maxY - b.minY
  if (moteur) {
    const s = Math.min(W / w, H / h) * PART_PLAN_OUVERTURE
    return { s, ox: W / 2 - ((b.minX + b.maxX) / 2) * s, oy: H / 2 + ((b.minY + b.maxY) / 2) * s }
  }
  const mh = W < 700 ? 120 : 110, mb = 76
  const s = Math.min((W - 40) / w, (H - mh - mb) / h)
  return { s, ox: (W - w * s) / 2 - b.minX * s, oy: mh + (H - mh - mb - h * s) / 2 + b.maxY * s }
}

type Boite = LevelDef['boxes'][number]

/** La fraction dont le DESSUS d'une pièce s'écarte du centre de l'écran, au
 *  tableau peint : celle du moteur (reliefParois.ts, fractionSommet) au cadre
 *  du jeu, 0 partout ailleurs — et 0 pour ce qui n'a pas de hauteur (le vide,
 *  la baie). `s` : l'échelle du tableau, qui est alors le zoom de la caméra. */
export function reliefPiece(vs: Pick<VueSalle, 'cadre' | 'relief'>, s: number, bx: Pick<Boite, 'material' | 'forme' | 'skin'>): number {
  if (vs.cadre !== 'moteur' || !vs.relief) return 0
  return fractionSommet(vs.relief, s, hauteurPropre(bx.material, bx.forme ?? 0, bx.skin ?? 0))
}

/** Les contours d'une pièce à l'écran — SA FORME, celle que le moteur évalue
 *  (formes.ts), pas sa boîte : un disque peint en carré changeait de forme
 *  sous les yeux au moment où la carte s'efface sur la salle. `X`, `Y` : du
 *  monde à l'écran ; `f` : la fraction dont le dessus s'écarte du centre
 *  (cx, cy) de l'écran, 0 pour le pied. */
export function contoursPiece(
  bx: Boite,
  X: (x: number) => number,
  Y: (y: number) => number,
  cx: number,
  cy: number,
  f: number,
): [number, number][][] {
  const polys = bx.forme === FORME_COQUE ? coquePieces(bx) : [formeOutline(bx, 32)]
  return polys.map((poly) => poly.map((p) => pointDuSommet(X(p.x), Y(p.y), cx, cy, f)))
}

export function peintSalle(g: CanvasRenderingContext2D, vs: VueSalle, W: number, H: number, t: number): void {
  // le fond : l'intérieur d'un module, plus sombre que la coque
  const f = g.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H / 2, Math.max(W, H) * 0.8)
  f.addColorStop(0, hexA(vs.teinte.fonce, 0.95))
  f.addColorStop(1, '#02050b')
  g.fillStyle = f
  // plus grand que l'écran : vu dans sa cuve, le tableau remplit un disque
  // qui déborde l'écran en haut et en bas
  g.fillRect(-W, -H, 3 * W, 3 * H)
  const lv = vs.niveau
  if (!lv) {
    peintHalte(g, vs, W, H, t)
    return
  }
  const { s, ox, oy } = cadreSalle(lv, W, H, vs.cadre === 'moteur')
  // le monde du jeu a y vers le HAUT : on retourne
  const X = (x: number): number => ox + x * s
  const Y = (y: number): number => oy - y * s
  const b = lv.bounds
  const tole = motif(g, 'tempere-tole', 0.05)

  // LE RELIEF DU MOTEUR, au cadre du jeu. Le tableau peint et la salle
  // rendue se fondent l'un dans l'autre (enJeu.ts, rendEcran) : cadrés au
  // même nombre, ils ne se superposaient pourtant pas — le moteur dresse ses
  // parois (le DESSUS d'un solide fuit le centre de l'écran, reliefParois.ts),
  // la carte les peignait à plat. Mesuré le 01/12 sur un 1280 × 720, relief
  // FORT : 10 px d'écart aux cloisons, 22 px aux bords de la cuve — pendant
  // le fondu, chaque paroi se voyait en double. On peint donc le dessus où
  // le moteur le montre, et la tranche qu'il découvre.
  const fMur = vs.cadre === 'moteur' ? fractionSommet(vs.relief ?? 0, s, HAUTEUR_BLOCS) : 0
  const [cx0, cy0] = pointDuSommet(X(b.minX), Y(b.maxY), W / 2, H / 2, fMur)
  const [cx1, cy1] = pointDuSommet(X(b.maxX), Y(b.minY), W / 2, H / 2, fMur)
  /** Trace le contour d'une pièce (contoursPiece) et rend son emprise à
   *  l'écran. `f` : la fraction dont son dessus s'écarte du centre (0 : le pied). */
  const contour = (bx: Boite, f: number): { x: number; y: number; w: number; h: number } => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    g.beginPath()
    for (const poly of contoursPiece(bx, X, Y, W / 2, H / 2, f)) {
      for (let i = 0; i < poly.length; i++) {
        const [px, py] = poly[i]
        if (i) g.lineTo(px, py)
        else g.moveTo(px, py)
        if (px < x0) x0 = px
        if (px > x1) x1 = px
        if (py < y0) y0 = py
        if (py > y1) y1 = py
      }
      g.closePath()
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
  }

  // la cuve de la salle : un fond quadrillé, la lumière de la mécanique
  g.save()
  g.beginPath()
  g.rect(cx0, cy0, cx1 - cx0, cy1 - cy0)
  g.clip()
  const fond = g.createLinearGradient(0, Y(b.maxY), 0, Y(b.minY))
  fond.addColorStop(0, '#07111d')
  fond.addColorStop(1, '#0b1a2b')
  g.fillStyle = fond
  g.fillRect(cx0, cy0, cx1 - cx0, cy1 - cy0)
  g.strokeStyle = 'rgba(120,170,220,0.06)'
  g.lineWidth = 1
  const pas = 40 * s
  for (let x = X(b.minX); x < X(b.maxX); x += pas) {
    g.beginPath()
    g.moveTo(x, Y(b.maxY))
    g.lineTo(x, Y(b.minY))
    g.stroke()
  }
  for (let y = Y(b.maxY); y < Y(b.minY); y += pas) {
    g.beginPath()
    g.moveTo(X(b.minX), y)
    g.lineTo(X(b.maxX), y)
    g.stroke()
  }
  if (fMur > 0) {
    // la tranche de la coque : entre le pied de la cuve et son dessus
    g.beginPath()
    g.rect(cx0, cy0, cx1 - cx0, cy1 - cy0)
    g.rect(X(b.minX), Y(b.maxY), (b.maxX - b.minX) * s, (b.maxY - b.minY) * s)
    g.fillStyle = TRANCHE
    g.fill('evenodd')
  }
  halo(g, W / 2, H / 2, Math.min(W, H) * 0.3, hexA(vs.teinte.c, 0.5), 0.25)

  // les pièces
  for (const bx of lv.boxes) {
    if (bx.material === MAT_EXIT) continue
    const creux = bx.material === MAT_VIDE || bx.material === MAT_BAIE
    const f = reliefPiece(vs, s, bx)
    g.save()
    if (f > 0) {
      // la tranche : le pied de la pièce, que son dessus découvre du côté du centre
      contour(bx, 0)
      g.fillStyle = TRANCHE
      g.fill()
    }
    const { x, y, w, h } = contour(bx, f)
    if (creux) {
      g.fillStyle = '#01030a'
      g.fill()
      g.strokeStyle = 'rgba(160,200,240,0.4)'
      g.stroke()
      g.clip()
      g.fillStyle = 'rgba(200,220,255,0.6)'
      for (let k = 0; k < (w * h) / 900; k++) g.fillRect(x + ((k * 37) % w), y + ((k * 53) % h), 1, 1)
    } else {
      const c = COULEUR_MAT[bx.material]
      if (c) {
        g.fillStyle = hexA(c, bx.material === MAT_MEMBRANE || bx.material === MAT_RIDEAU ? 0.35 : 0.55)
        g.fill()
        if (bx.material === MAT_CHAUD || bx.material === MAT_SURCHAUFFEUR || bx.material === MAT_FROID) {
          // la lueur qui respire, en trait large translucide : une ombre
          // floue par pavé chaud coûtait cher sur les salles qui en ont des dizaines
          g.strokeStyle = hexA(c, 0.18 + 0.1 * Math.sin(t * 3 + x))
          g.lineWidth = 7
          g.stroke()
        }
        g.strokeStyle = c
        g.lineWidth = 1.5
        g.stroke()
        if (bx.material === MAT_RIDEAU || bx.material === MAT_GRILLE) {
          g.clip()
          g.strokeStyle = hexA(c, 0.7)
          g.lineWidth = 1
          const pasL = Math.max(4, 7 * s)
          for (let k = x + pasL; k < x + w; k += pasL) {
            g.beginPath()
            g.moveTo(k, y)
            g.lineTo(k, y + h)
            g.stroke()
          }
        }
      } else {
        // la paroi : la tôle du jeu, une arête claire en haut
        g.fillStyle = tole ?? '#1a2636'
        g.fill()
        g.fillStyle = 'rgba(8,14,24,0.35)'
        g.fill()
        g.strokeStyle = 'rgba(0,0,0,0.6)'
        g.lineWidth = 1
        g.stroke()
        g.clip()
        g.fillStyle = 'rgba(170,200,230,0.35)'
        g.fillRect(x, y, w, Math.min(2, h))
      }
    }
    g.restore()
  }

  // le sas de sortie : il respire
  const ex = lv.exit
  const sx = X(ex.minX), sy = Y(ex.maxY), sw = (ex.maxX - ex.minX) * s, sh = (ex.maxY - ex.minY) * s
  halo(g, sx + sw / 2, sy + sh / 2, Math.max(sw, sh) / 2, 'rgba(127,255,212,0.9)', 0.35 + 0.2 * Math.sin(t * 3))
  g.strokeStyle = '#7fffd4'
  g.lineWidth = 2
  g.setLineDash([6, 5])
  g.lineDashOffset = -t * 20
  g.strokeRect(sx, sy, sw, sh)
  g.setLineDash([])

  // le volume : au départ, ou en route vers le sas quand la salle est réussie
  const u = vs.reussite === null ? 0 : ease(vs.reussite)
  const ax = X(lv.spawn.x), ay = Y(lv.spawn.y)
  const bxx = sx + sw / 2, byy = sy + sh / 2
  const vx = ax + (bxx - ax) * u
  const vy = ay + (byy - ay) * u - Math.sin(u * Math.PI) * 60
  const rv = Math.max(9, Math.min(26, Math.sqrt(lv.spawn.n) * 0.9 * s)) * (1 - u * 0.6)
  peintFlaque(g, vx, vy, rv, t)
  g.restore()

  // le cadre de la cuve : l'acier épais du module
  g.save()
  g.strokeStyle = '#1b2735'
  g.lineWidth = 10
  g.strokeRect(cx0 - 5, cy0 - 5, cx1 - cx0 + 10, cy1 - cy0 + 10)
  g.strokeStyle = hexA(vs.teinte.c, 0.55)
  g.lineWidth = 1.5
  g.strokeRect(cx0 - 10, cy0 - 10, cx1 - cx0 + 20, cy1 - cy0 + 20)
  g.restore()
}

/** Le volume dans la salle : une flaque vivante, pas la goutte de la carte. */
function peintFlaque(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number): void {
  halo(g, x, y, r, 'rgba(120,200,255,0.9)', 0.55)
  g.save()
  g.beginPath()
  const n = 26
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 6.283
    const rr = r * (1 + Math.sin(a * 3 + t * 3) * 0.07 + Math.sin(a * 5 - t * 2) * 0.04)
    const xx = x + Math.cos(a) * rr, yy = y + Math.sin(a) * rr * 0.86
    if (i === 0) g.moveTo(xx, yy)
    else g.lineTo(xx, yy)
  }
  g.closePath()
  const c = g.createRadialGradient(x - r * 0.3, y - r * 0.35, 1, x, y, r * 1.2)
  c.addColorStop(0, '#ffffff')
  c.addColorStop(0.3, '#9be0ff')
  c.addColorStop(1, '#1d74c9')
  g.fillStyle = c
  g.shadowColor = '#6cc8ff'
  g.shadowBlur = 18
  g.fill()
  g.restore()
}

/** Une halte ou une rencontre : pas de tableau, une alcôve et son icône. */
function peintHalte(g: CanvasRenderingContext2D, vs: VueSalle, W: number, H: number, t: number): void {
  const te = teinteNoeud(vs.nd)
  const cx = W / 2, cy = H * 0.48, r = Math.min(W, H) * 0.2
  halo(g, cx, cy, r, te, 0.4 + 0.1 * Math.sin(t * 2))
  peintBague(g, cx, cy, r, te, 0.15, t, 24)
  g.save()
  g.beginPath()
  g.arc(cx, cy, r, 0, 6.283)
  const f = g.createRadialGradient(cx, cy - r * 0.3, 4, cx, cy, r)
  f.addColorStop(0, hexA(te, 0.35))
  f.addColorStop(1, '#03070e')
  g.fillStyle = f
  g.fill()
  g.restore()
  peintIcone(g, iconeDuNoeud(vs.nd), cx, cy, r * 0.9, te)
  etiquette(g, nomNoeud(vs.nd), cx, cy + r + 40, 16, '#ffffff', 4)
  if (vs.reussite !== null) {
    g.save()
    g.globalAlpha = ease(vs.reussite)
    halo(g, cx, cy, r * (1 + vs.reussite), te, 0.6)
    g.restore()
  }
}

// ---- Le zoom d'un niveau à l'autre -----------------------------------------------

/** LE ZOOM PAR LA BAIE. À f = 0, le parent est à sa place et l'enfant tient
 *  dans la baie `foyer` (un rectangle de l'écran) ; à f = 1, la baie a
 *  grandi jusqu'à couvrir l'écran et l'enfant y est à sa taille. Le parent
 *  grossit AVEC la baie, centré sur elle : on s'approche de la vitre et
 *  l'on passe au travers, on ne coupe pas. La croissance est exponentielle
 *  — à vitesse d'œil constante, comme un vrai zoom.
 *
 *  Pourquoi c'est la transition : l'ancienne faisait « grossir une cellule
 *  sur la salle », deux images qui ne partageaient rien ; le concepteur la
 *  trouve mal exécutée. Ici, ce qu'on voit à l'arrivée était déjà là,
 *  derrière la baie, au départ. */
export interface Foyer {
  x: number
  y: number
  w: number
  h: number
}

export function lisse(x: number): number {
  const u = Math.min(1, Math.max(0, x))
  return u * u * (3 - 2 * u)
}

/** L'échelle où la baie couvre l'écran. */
export function echelleFinale(foyer: Foyer, W: number, H: number): number {
  return Math.max(W / foyer.w, H / foyer.h) * 1.02
}

export function compose(
  g: CanvasRenderingContext2D,
  dpr: number,
  W: number,
  H: number,
  f: number,
  foyer: Foyer,
  parent: (base: DOMMatrix, alpha: number) => void,
  enfant: (base: DOMMatrix) => void,
  teinte: string,
  voileEnfant: string | null,
  enfantPlein = false,
): void {
  const e = lisse(f)
  const S1 = echelleFinale(foyer, W, H)
  const S = Math.pow(S1, e)
  const px = foyer.x + (W / 2 - foyer.x) * e
  const py = foyer.y + (H / 2 - foyer.y) * e
  const aP = 1 - lisse((e - 0.6) / 0.4)
  if (aP > 0.001) parent(new DOMMatrix().scale(dpr).translate(px, py).scale(S).translate(-foyer.x, -foyer.y), aP)
  const bw = foyer.w * S, bh = foyer.h * S, rayon = Math.min(5 * S, 18)
  g.save()
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.beginPath()
  g.roundRect(px - bw / 2, py - bh / 2, bw, bh, rayon)
  g.clip()
  // la vitre qu'on traverse : sa teinte s'éclaircit en route
  if (voileEnfant) {
    g.fillStyle = voileEnfant
    g.globalAlpha = 1 - e
    g.fillRect(0, 0, W, H)
    g.globalAlpha = 1
  }
  // la salle se voit dans sa baie dès le départ (c'est le chemin vu du
  // tableau) ; le module, lui, naît dans la baie du biome
  g.globalAlpha = enfantPlein ? 1 : lisse(e * 3)
  enfant(new DOMMatrix().scale(dpr).translate(px, py).scale(S / S1).translate(-W / 2, -H / 2))
  // le reflet de la vitre, qui s'efface quand on la traverse
  g.globalAlpha = 1 - e
  const reflet = g.createLinearGradient(px - bw / 2, py - bh / 2, px - bw / 2 + bw * 0.6, py + bh / 2)
  reflet.addColorStop(0, 'rgba(255,255,255,0.14)')
  reflet.addColorStop(0.35, 'rgba(255,255,255,0.02)')
  reflet.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = reflet
  g.fillRect(px - bw / 2, py - bh / 2, bw, bh)
  g.restore()
  // le cadre de la baie, qui s'efface quand elle couvre l'écran
  if (e < 0.97) {
    g.save()
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.globalAlpha = 1 - lisse((e - 0.5) / 0.47)
    g.strokeStyle = '#0a0f16'
    g.lineWidth = 2 + 6 * e
    g.beginPath()
    g.roundRect(px - bw / 2, py - bh / 2, bw, bh, rayon)
    g.stroke()
    g.strokeStyle = teinte
    g.shadowColor = teinte
    g.shadowBlur = 14
    g.lineWidth = 1 + 2 * e
    g.stroke()
    g.restore()
  }
}
