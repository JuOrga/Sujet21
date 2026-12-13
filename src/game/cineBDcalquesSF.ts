// L'OUVERTURE EN BANDE DESSINÉE ANIMÉE (demande du concepteur, 08/12) :
// (le même soir, après un premier essai sur papier crème : « reviens à une
// version BD mais avec plus de design SF comme notre jeu ». Les pages sont
// donc des écrans de la station : fond du vide avec sa grille, cases aux
// coins coupés cerclées de la lueur de l'interface, cartouches en panneaux
// de bord, l'astronome en « signal entrant », et des passages de page de
// machine — volets blindés, diaphragme, dissolution en blocs.)
// la même ouverture — mêmes répliques, mêmes durées, même chanson — mais
// racontée en PAGES de cases, comme une BD qu'on lirait guidé : la caméra
// glisse de case en case, chaque case entre à sa façon (encre qui coule,
// coupe franche, glissé, iris), et les pages se succèdent par des
// transitions variées (goutte, flash, page tournée, stores, déchirure…).
//
// POURQUOI UN RENDU PUR DU TEMPS. Tout ce module est une fonction de
// l'instant `t` (s depuis le début de la chanson) : rien n'est minuté, rien
// n'est retenu d'une image à l'autre. Le lecteur n'a qu'à le peindre à
// chaque image sur l'horloge du son (il reste calé sur la musique même si
// la page cale), et le film d'aperçu le peint image par image, à l'identique.
//
// LE DÉCOUPAGE NE TOUCHE PAS AU MONTAGE : les 26 planches de
// CINEMATIQUE_ESSAI restent les 26 « temps » de la BD, avec leurs durées
// calées sur la chanson ; chacun vise une case. Les répliques paraissent
// mot à mot, au rythme de cinematique.ts (horaireBlocs, horaireMots), dans
// des cartouches de récit ou des bulles.

import {
  blocsTexte,
  horaireBlocs,
  horaireMots,
  texteAffiche,
  type CinematiqueDef,
} from './cinematique'
import { dessinePanneauRebours } from './compteAReboursVue'
import { casesCompteur, panneauCompteur, parseCompteur } from './compteurCine'

// ---------------------------------------------------------------------------
// LE DÉCOUPAGE

/** Une page mesure 1600 × 900 unités : le format de l'écran, la caméra n'a
 *  qu'à la cadrer. */
export const PAGE_L = 1600
export const PAGE_H = 900

type Pt = [number, number]

export type EntreeCase = 'deja' | 'fondu' | 'coupe' | 'balayage' | 'glisse-haut' | 'glisse-gauche' | 'iris'
export type Mouvement = 'fixe' | 'zoom-avant' | 'zoom-arriere' | 'pan-haut'
export type PlaceTexte = 'haut-gauche' | 'haut-droite' | 'bas-gauche' | 'bas-droite' | 'centre' | 'bas' | 'sous'
export type Transition = 'aucune' | 'goutte' | 'flash' | 'volets' | 'glisse' | 'stores' | 'blocs' | 'iris' | 'plonge'

export interface CaseBD {
  /** le temps (index de planche) où la case entre et que la caméra vise */
  temps: number
  /** le cadre, en unités de page : un rectangle, un polygone ou un cercle */
  rect?: [number, number, number, number]
  poly?: Pt[]
  cercle?: { cx: number; cy: number; r: number }
  /** l'image ; « compteur » : le panneau du hub peint en direct */
  image: string
  /** le point de l'image à garder au centre (0..1) et le grossissement
   *  au-delà du cadrage « cover » */
  foyer?: Pt
  zoom?: number
  /** une même image étalée sous plusieurs cases (polyptyque) : le rectangle
   *  de page où elle est posée, chaque case n'en montre que sa part */
  etale?: [number, number, number, number]
  mouvement?: Mouvement
  entree: EntreeCase
  place?: PlaceTexte
  /** les répliques en bulle (on entend quelqu'un) plutôt qu'en cartouche */
  bulle?: boolean
  /** un ciel étoilé à la place d'une image (le noir où parle l'astronome) */
  nuit?: boolean
}

export interface PageBD {
  /** les temps couverts par la page, du premier au dernier */
  de: number
  a: number
  /** le bandeau de la page, en haut à gauche, comme un écran d'archive */
  titre?: string
  /** comment on y entre depuis la page précédente */
  transition: Transition
  cases: CaseBD[]
  /** 'noir' : pas de papier, les cartouches flottent dans le noir ;
   *  'plein' : l'image à fond perdu, la BD s'est ouverte sur le volume */
  fond?: 'papier' | 'noir' | 'plein'
}

const M = 36 // la marge de la page
const G = 22 // la gouttière entre deux cases

export const PAGES_OUVERTURE: PageBD[] = [
  // PROLOGUE — le noir, rien que la voix
  { de: 0, a: 1, titre: 'PROLOGUE', transition: 'aucune', fond: 'noir', cases: [] },
  // I. LA NUIT OÙ IL A FAIT JOUR — l'étoile, sa mort, la Terre qui ne sait pas
  {
    de: 2,
    a: 5,
    titre: 'I · LA NUIT OÙ IL A FAIT JOUR',
    transition: 'goutte',
    cases: [
      { temps: 2, rect: [M, M, 800, 420], image: 'etoile', foyer: [0.4, 0.5], zoom: 1.1, mouvement: 'zoom-avant', entree: 'deja', place: 'haut-gauche' },
      { temps: 3, rect: [M + 800 + G, M, PAGE_L - 2 * M - 800 - G, 420], image: 'etoile-mourante', foyer: [0.5, 0.5], zoom: 1.15, mouvement: 'zoom-arriere', entree: 'coupe', place: 'bas-droite' },
      { temps: 4, rect: [M, M + 420 + G, PAGE_L - 2 * M, PAGE_H - 2 * M - 420 - G], image: 'premisse-1', foyer: [0.5, 0.42], mouvement: 'zoom-avant', entree: 'glisse-haut', place: 'haut-gauche' },
    ],
  },
  // le second soleil, en pleine page : on y entre par le blanc du flash
  {
    de: 6,
    a: 6,
    titre: 'I · LE SECOND SOLEIL',
    transition: 'flash',
    cases: [{ temps: 6, rect: [M, M, PAGE_L - 2 * M, PAGE_H - 2 * M], image: 'premisse-2', mouvement: 'pan-haut', entree: 'deja', place: 'bas-gauche' }],
  },
  // le dessin d'enfant, puis ses deux soleils de tout près
  {
    de: 7,
    a: 8,
    titre: 'I · DEUX SOLEILS',
    transition: 'volets',
    cases: [
      { temps: 7, rect: [M, M, 960, PAGE_H - 2 * M], image: 'dessin', foyer: [0.42, 0.4], zoom: 1.05, mouvement: 'zoom-avant', entree: 'deja', place: 'bas-gauche' },
      { temps: 8, rect: [M + 960 + G, M, PAGE_L - 2 * M - 960 - G, PAGE_H - 2 * M], image: 'dessin', foyer: [0.52, 0.2], zoom: 2.4, mouvement: 'zoom-arriere', entree: 'balayage', place: 'bas' },
    ],
  },
  // II. CE QUI VIENT DERRIÈRE — l'astronome, puis le front en trois cases
  // d'une seule image (le front, le vide, la Terre)
  {
    de: 9,
    a: 13,
    titre: 'II · CE QUI VIENT DERRIÈRE',
    transition: 'glisse',
    cases: [
      { temps: 9, rect: [M, M, 760, 250], image: '', nuit: true, entree: 'deja', place: 'centre', bulle: true },
      { temps: 10, rect: [M + 760 + G, M, PAGE_L - 2 * M - 760 - G, 250], image: '', nuit: true, entree: 'coupe', place: 'centre', bulle: true },
      ...[0, 1, 2].map((i): CaseBD => {
        const l = (PAGE_L - 2 * M - 2 * G) / 3
        return {
          temps: 11 + i,
          rect: [M + i * (l + G), M + 250 + G, l, PAGE_H - 2 * M - 250 - G],
          image: 'premisse-3',
          etale: [M, M + 250 + G, PAGE_L - 2 * M, PAGE_H - 2 * M - 250 - G],
          entree: 'balayage',
          place: 'haut-gauche',
        }
      }),
    ],
  },
  // le compteur s'allume, il défile d'une année ; III. CONTRE UNE ÉTOILE
  {
    de: 14,
    a: 17,
    titre: 'III · CONTRE UNE ÉTOILE',
    transition: 'stores',
    cases: [
      { temps: 14, rect: [M, M, PAGE_L - 2 * M, 330], image: 'compteur', entree: 'deja', place: 'sous' },
      { temps: 15, rect: [M, M, PAGE_L - 2 * M, 330], image: 'compteur', entree: 'deja' },
      { temps: 16, rect: [M, M + 330 + G, 744, PAGE_H - 2 * M - 330 - G], image: 'premisse-1', foyer: [0.5, 0.55], zoom: 1.05, mouvement: 'zoom-arriere', entree: 'fondu', place: 'haut-gauche' },
      { temps: 17, rect: [M + 744 + G, M + 330 + G, PAGE_L - 2 * M - 744 - G, PAGE_H - 2 * M - 330 - G], image: 'premisse-4', mouvement: 'zoom-avant', entree: 'glisse-gauche', place: 'haut-droite' },
    ],
  },
  // le bouclier : une image, deux cases, coupées en biais
  {
    de: 18,
    a: 19,
    titre: 'III · LE BOUCLIER',
    transition: 'blocs',
    cases: [
      { temps: 18, poly: [[M, M], [PAGE_L - M, M], [PAGE_L - M, 330], [M, 540]], image: 'premisse-5', etale: [M, M, PAGE_L - 2 * M, PAGE_H - 2 * M], entree: 'deja', place: 'haut-gauche' },
      { temps: 19, poly: [[M, 540 + G * 1.2], [PAGE_L - M, 330 + G * 1.2], [PAGE_L - M, PAGE_H - M], [M, PAGE_H - M]], image: 'premisse-5', etale: [M, M, PAGE_L - 2 * M, PAGE_H - 2 * M], entree: 'balayage', place: 'bas-droite' },
    ],
  },
  // IV. L'ŒIL — le compteur à deux ans, la station, le hublot (une case ronde)
  {
    de: 20,
    a: 22,
    titre: 'IV · L’ŒIL',
    transition: 'iris',
    cases: [
      { temps: 20, rect: [M, M, PAGE_L - 2 * M, 300], image: 'compteur', entree: 'deja', place: 'sous' },
      { temps: 21, rect: [M, M + 300 + G, 1000, PAGE_H - 2 * M - 300 - G], image: 'approche-5', foyer: [0.55, 0.45], mouvement: 'zoom-avant', entree: 'glisse-gauche', place: 'haut-gauche' },
      { temps: 22, cercle: { cx: M + 1000 + G + 264, cy: M + 300 + G + 253, r: 253 }, image: 'approche-6', foyer: [0.5, 0.5], zoom: 1.25, mouvement: 'zoom-avant', entree: 'iris', place: 'bas' },
    ],
  },
  // LE ZOOM SUR LE VOLUME : on plonge par le hublot, la BD s'ouvre, plus de
  // cases — l'image à fond perdu, comme le volume qu'on rejoint
  {
    de: 23,
    a: 25,
    transition: 'plonge',
    fond: 'plein',
    cases: [
      { temps: 23, rect: [0, 0, PAGE_L, PAGE_H], image: 'ouverture-1', mouvement: 'zoom-avant', entree: 'deja' },
      { temps: 24, rect: [0, 0, PAGE_L, PAGE_H], image: 'volume-1', mouvement: 'zoom-avant', entree: 'deja' },
      { temps: 25, rect: [0, 0, PAGE_L, PAGE_H], image: 'volume-2', mouvement: 'zoom-avant', entree: 'deja' },
    ],
  },
]

// Les durées des effets, en secondes.
const TRANSITION_S: Record<Transition, number> = {
  aucune: 0,
  goutte: 1.1,
  flash: 1.3, // le blanc qui se lève sur la page suivante (le flash lui-même est le temps 5)
  volets: 1.3,
  glisse: 0.9,
  stores: 1.1,
  blocs: 1.1,
  iris: 1.1,
  plonge: 1.8,
}
const ENTREE_S = 0.7
const CAMERA_S = 1.0

// ---------------------------------------------------------------------------
// LES RESSOURCES

export interface RessourcesBD {
  /** l'image d'un nom de planche (« etoile », « premisse-3 »…), ou null si
   *  elle n'est pas encore là : la case reste blanche */
  image(nom: string): CanvasImageSource | null
  /** l'image de fond du compte à rebours */
  fondCompteur(): CanvasImageSource | null
  /** la police du lettrage, déjà chargée */
  police: string
}

interface Toiles {
  a: HTMLCanvasElement
  b: HTMLCanvasElement
  compteur: HTMLCanvasElement
  ciel: HTMLCanvasElement | null
}
let toiles: Toiles | null = null
function toile(l: number, h: number, t?: HTMLCanvasElement): HTMLCanvasElement {
  const c = t ?? document.createElement('canvas')
  if (c.width !== l) c.width = l
  if (c.height !== h) c.height = h
  return c
}

// un hasard rejouable : le grain du papier et les bords d'encre sont les
// mêmes à chaque image (sinon ils grouilleraient)
function hasard(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

// LES CALQUES (export pour le montage) : on ne peint qu'une couche à la fois
export type Calque = 'tout' | 'fond' | 'images' | 'cadres' | 'effets' | 'texte'
let CALQUE: Calque = 'tout'
export function choisisCalque(c: Calque): void {
  CALQUE = c
}
const vois = (c: Calque): boolean => CALQUE === 'tout' || CALQUE === c

// ---------------------------------------------------------------------------
// LE TEMPS

export interface HoraireBD {
  debuts: number[]
  total: number
}
export function horaireBD(cine: CinematiqueDef): HoraireBD {
  const debuts: number[] = []
  let t = 0
  for (const p of cine.planches) {
    debuts.push(t)
    t += p.duree
  }
  return { debuts, total: t }
}

/** Le temps (index de planche) à l'instant t. */
function tempsA(h: HoraireBD, t: number): number {
  let i = 0
  while (i + 1 < h.debuts.length && t >= h.debuts[i + 1]) i++
  return i
}

const lisse = (x: number): number => {
  const c = Math.min(1, Math.max(0, x))
  return c * c * (3 - 2 * c)
}
const lisse3 = (x: number): number => {
  const c = Math.min(1, Math.max(0, x))
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2
}

// ---------------------------------------------------------------------------
// LA CAMÉRA : un rectangle de page (x, y, l, h au format de l'écran)

type Cam = [number, number, number, number]

function boite(c: CaseBD): [number, number, number, number] {
  if (c.rect) return c.rect
  if (c.cercle) return [c.cercle.cx - c.cercle.r, c.cercle.cy - c.cercle.r, 2 * c.cercle.r, 2 * c.cercle.r]
  const xs = c.poly!.map((p) => p[0])
  const ys = c.poly!.map((p) => p[1])
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y]
}

function camSur(b: [number, number, number, number], marge: number, ratio: number): Cam {
  let [x, y, l, h] = [b[0] - marge, b[1] - marge, b[2] + 2 * marge, b[3] + 2 * marge]
  if (l / h > ratio) {
    const nh = l / ratio
    y -= (nh - h) / 2
    h = nh
  } else {
    const nl = h * ratio
    x -= (nl - l) / 2
    l = nl
  }
  return [x, y, l, h]
}
const PAGE_CAM: Cam = [0, 0, PAGE_L, PAGE_H]

/** la caméra ne sort pas de la page : une case très large ne laisse pas
 *  voir le vide au-delà du bord du papier */
function dansPage(c: Cam): Cam {
  const [l, h] = [c[2], c[3]]
  const x = l >= PAGE_L ? (PAGE_L - l) / 2 : Math.min(PAGE_L - l, Math.max(0, c[0]))
  const y = h >= PAGE_H ? (PAGE_H - h) / 2 : Math.min(PAGE_H - h, Math.max(0, c[1]))
  return [x, y, l, h]
}

function camCase(page: PageBD, c: CaseBD, ratio: number): Cam {
  if (page.fond === 'plein' || page.cases.length === 1) return camSur([0, 0, PAGE_L, PAGE_H], 0, ratio)
  // la case remplit l'écran, avec un liseré de papier autour : on sait
  // qu'on lit une page ; une case large laisse de la place au cartouche dessous
  const b = boite(c)
  if (c.place === 'sous') return dansPage(camSur([b[0], b[1], b[2], b[3] + 150], 46, ratio))
  return dansPage(camSur(b, 46, ratio))
}

function lerpCam(a: Cam, b: Cam, k: number): Cam {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]
}
/** une lente respiration de la caméra pendant le temps : elle n'est jamais
 *  tout à fait immobile */
function derive(c: Cam, k: number): Cam {
  const s = 1 - 0.035 * k
  const l = c[2] * s
  const h = c[3] * s
  return [c[0] + (c[2] - l) / 2, c[1] + (c[3] - h) / 2, l, h]
}

/** La caméra d'une page à l'instant t : sur la case du temps en cours,
 *  après avoir glissé depuis la précédente. */
function camPage(page: PageBD, h: HoraireBD, t: number, ratio: number): Cam {
  const tps = Math.min(page.a, Math.max(page.de, tempsA(h, t)))
  const vise = page.cases.filter((c) => c.temps <= tps).pop()
  if (!vise) return camSur([0, 0, PAGE_L, PAGE_H], 0, ratio)
  const d0 = h.debuts[vise.temps]
  const duree = (h.debuts[vise.temps + 1] ?? h.total) - d0
  const k = (t - d0) / duree
  let cam = derive(camCase(page, vise, ratio), lisse(k))
  // le compteur qui défile : on s'en approche
  if (vise.image === 'compteur' && page.cases.some((c) => c.temps < vise.temps && c.image === 'compteur'))
    cam = derive(camSur(boite(vise), -10, ratio), 0.4 + 0.6 * lisse(k))
  const avant = page.cases.filter((c) => c.temps < vise.temps && c.temps >= page.de).pop()
  if (avant && t - d0 < CAMERA_S) {
    const da = h.debuts[avant.temps]
    const ka = (d0 - da) / (d0 - da || 1)
    const depuis = derive(camCase(page, avant, ratio), lisse(ka))
    return lerpCam(depuis, cam, lisse3((t - d0) / CAMERA_S))
  }
  return cam
}

// ---------------------------------------------------------------------------
// LE DESSIN D'UNE PAGE

// les coins coupés de l'interface du jeu (en haut à gauche, en bas à droite)
const PAN = 22

function traceForme(g: CanvasRenderingContext2D, c: CaseBD): void {
  g.beginPath()
  if (c.rect) {
    const [x, y, l, h] = c.rect
    const p = Math.min(PAN, l / 6, h / 6)
    g.moveTo(x + p, y)
    g.lineTo(x + l, y)
    g.lineTo(x + l, y + h - p)
    g.lineTo(x + l - p, y + h)
    g.lineTo(x, y + h)
    g.lineTo(x, y + p)
    g.closePath()
  }
  else if (c.cercle) g.arc(c.cercle.cx, c.cercle.cy, c.cercle.r, 0, Math.PI * 2)
  else {
    c.poly!.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])))
    g.closePath()
  }
}

function dims(img: CanvasImageSource): [number, number] {
  const i = img as { naturalWidth?: number; width: number; naturalHeight?: number; height: number }
  return [i.naturalWidth || i.width, i.naturalHeight || i.height]
}

/** pose une image en « cover » dans r, centrée sur `foyer`, grossie de `z` */
function poseImage(g: CanvasRenderingContext2D, img: CanvasImageSource, r: [number, number, number, number], foyer: Pt, z: number, decale: Pt = [0, 0]): void {
  const [il, ih] = dims(img)
  if (!il || !ih) return
  const s = Math.max(r[2] / il, r[3] / ih) * z
  const l = il * s
  const h = ih * s
  // le foyer au centre du cadre, sans jamais découvrir un bord
  let x = r[0] + r[2] / 2 - foyer[0] * l + decale[0] * r[2]
  let y = r[1] + r[3] / 2 - foyer[1] * h + decale[1] * r[3]
  x = Math.min(r[0], Math.max(r[0] + r[2] - l, x))
  y = Math.min(r[1], Math.max(r[1] + r[3] - h, y))
  g.drawImage(img, x, y, l, h)
}

function cielEtoile(): HTMLCanvasElement {
  const T = toiles!
  if (T.ciel) return T.ciel
  const c = toile(800, 260)
  const g = c.getContext('2d')!
  const fond = g.createRadialGradient(400, 130, 20, 400, 130, 520)
  fond.addColorStop(0, '#10151f')
  fond.addColorStop(1, '#030407')
  g.fillStyle = fond
  g.fillRect(0, 0, 800, 260)
  for (let i = 0; i < 260; i++) {
    const a = 0.25 + hasard(i * 3.1) * 0.75
    g.fillStyle = `rgba(235, 240, 255, ${a * a})`
    const r = hasard(i * 7.7) < 0.93 ? 0.9 : 1.8
    g.beginPath()
    g.arc(hasard(i * 1.3) * 800, hasard(i * 5.9) * 260, r, 0, Math.PI * 2)
    g.fill()
  }
  T.ciel = c
  return c
}

/** Le compte à rebours, tel que le hub le montre : son fond, et le panneau
 *  peint en direct, à l'instant `tp` de son temps. */
function compteurImage(res: RessourcesBD, champ: string, tp: number, duree: number): HTMLCanvasElement | null {
  const T = toiles!
  const c = toile(2560, 1440, T.compteur)
  const g = c.getContext('2d')!
  const fond = res.fondCompteur()
  g.fillStyle = '#05070a'
  g.fillRect(0, 0, c.width, c.height)
  if (fond) g.drawImage(fond, 0, 0, c.width, c.height)
  const cc = parseCompteur(champ)
  if (!cc) return c
  dessinePanneauRebours(g, panneauCompteur(c.width, c.height), casesCompteur(cc, tp, duree), {
    arrete: false,
    temps: 0,
    opacite: 1,
    titre: 'ARRIVÉE DU FRONT',
  })
  return c
}

function dessineCase(
  g: CanvasRenderingContext2D,
  page: PageBD,
  c: CaseBD,
  cine: CinematiqueDef,
  h: HoraireBD,
  t: number,
  res: RessourcesBD,
): void {
  const d0 = h.debuts[c.temps]
  const duree = (h.debuts[c.temps + 1] ?? h.total) - d0
  const tl = t - d0 // le temps local de la case
  const plein = page.fond === 'plein'
  const b = boite(c)
  if (tl < 0 && !plein) {
    if (!vois('cadres')) return
    // pas encore entrée : le cadre vide, crayonné
    g.save()
    traceForme(g, c)
    g.strokeStyle = 'rgba(150, 200, 235, 0.16)'
    g.lineWidth = 1.5
    g.setLineDash([4, 7])
    g.stroke()
    g.restore()
    return
  }
  if (tl < 0) return
  const k = Math.min(1, Math.max(0, tl / duree)) // l'avancement du mouvement
  const e = c.entree === 'deja' ? 1 : Math.min(1, tl / ENTREE_S)

  g.save()
  traceForme(g, c)
  g.clip()
  // l'entrée de la case : ce qu'on en montre
  let alpha = 1
  let decale: Pt = [0, 0]
  if (c.entree === 'fondu') alpha = lisse(e)
  if (c.entree === 'glisse-haut') decale = [0, 0.35 * (1 - lisse3(e))]
  if (c.entree === 'glisse-gauche') decale = [0.35 * (1 - lisse3(e)), 0]
  let balai = -1 // la position du trait de balayage, s'il y en a un
  const haute = b[3] > b[2] * 1.2
  if (c.entree === 'balayage' && e < 1) {
    // un trait de lumière balaie la case et la révèle derrière lui
    balai = (haute ? b[1] : b[0]) + (haute ? b[3] : b[2]) * lisse(e)
    g.beginPath()
    if (haute) g.rect(b[0] - 5, b[1] - 5, b[2] + 10, balai - b[1] + 5)
    else g.rect(b[0] - 5, b[1] - 5, balai - b[0] + 5, b[3] + 10)
    g.clip()
  }
  if (c.entree === 'iris' && e < 1) {
    g.beginPath()
    g.arc(b[0] + b[2] / 2, b[1] + b[3] / 2, Math.max(1, (Math.hypot(b[2], b[3]) / 2) * lisse3(e)), 0, Math.PI * 2)
    g.clip()
  }
  g.globalAlpha = alpha
  // le fond de la case
  if (vois('images')) {
  g.fillStyle = '#030710'
  g.fillRect(b[0], b[1], b[2], b[3])
  if (c.nuit) {
    g.drawImage(cielEtoile(), b[0], b[1], b[2], b[3])
  } else {
    const img = c.image === 'compteur' ? compteurImage(res, cine.planches[c.temps].compteur ?? '', tl, duree) : res.image(c.image)
    if (img) {
      let z = c.zoom ?? 1
      let foyer: Pt = c.foyer ?? [0.5, 0.5]
      if (c.image === 'compteur') foyer = [0.5, 0.444]
      const m = c.mouvement ?? 'fixe'
      if (m === 'zoom-avant') z *= 1 + 0.07 * k
      if (m === 'zoom-arriere') z *= 1.07 - 0.07 * k
      if (m === 'pan-haut') {
        z *= 1.12
        foyer = [foyer[0], 0.62 - 0.24 * lisse(k)]
      }
      if (plein) z *= 1 + 0.03 * k
      poseImage(g, img, c.etale ?? b, foyer, z, decale)
    }
  }
  }
  // des lignes de balayage très fines : une image vue sur un écran de bord
  if (!plein && vois('images')) {
    g.globalAlpha = 0.07
    g.fillStyle = '#000'
    for (let y = b[1]; y < b[1] + b[3]; y += 4) g.fillRect(b[0], y, b[2], 1.5)
  }
  // la coupe franche : un éclair, puis des bandes décalées (le signal saute)
  if (c.entree === 'coupe' && tl < 0.35 && vois('effets')) {
    g.globalAlpha = tl < 0.1 ? 0.8 * (1 - tl / 0.1) : 0
    g.fillStyle = '#eaf6ff'
    g.fillRect(b[0], b[1], b[2], b[3])
    const n = Math.floor(tl * 40)
    for (let i = 0; i < 4; i++) {
      const y = b[1] + hasard(n * 13 + i) * b[3]
      g.globalAlpha = 0.5 * (1 - tl / 0.35)
      g.fillStyle = i % 2 ? 'rgba(109, 255, 184, 0.6)' : 'rgba(99, 183, 230, 0.7)'
      g.fillRect(b[0], y, b[2], 3 + hasard(n + i) * 10)
    }
  }
  // le trait de balayage, éclatant, et sa traîne
  if (balai >= 0 && vois('effets')) {
    g.globalAlpha = 1
    g.shadowColor = '#a7ddf5'
    g.shadowBlur = 18
    g.fillStyle = '#eaf6ff'
    if (haute) g.fillRect(b[0], balai - 2, b[2], 4)
    else g.fillRect(balai - 2, b[1], 4, b[3])
    g.shadowBlur = 0
    const tr = haute ? g.createLinearGradient(0, balai - 60, 0, balai) : g.createLinearGradient(balai - 60, 0, balai, 0)
    tr.addColorStop(0, 'rgba(99, 183, 230, 0)')
    tr.addColorStop(1, 'rgba(99, 183, 230, 0.35)')
    g.fillStyle = tr
    if (haute) g.fillRect(b[0], balai - 60, b[2], 60)
    else g.fillRect(balai - 60, b[1], 60, b[3])
  }
  g.restore()
  if (plein) return
  if (vois('cadres')) cadreSF(g, c, c.entree === 'fondu' ? lisse(e) : 1, t)
}

/** Le cadre d'une case : un liseré sombre, la lueur de l'interface, des
 *  équerres aux coins entiers et une étiquette de caméra ; le hublot a sa
 *  bague d'acier boulonnée. */
function cadreSF(g: CanvasRenderingContext2D, c: CaseBD, alpha: number, t: number): void {
  g.save()
  g.globalAlpha = alpha
  g.lineJoin = 'miter'
  if (c.cercle) {
    const { cx, cy, r } = c.cercle
    const bague = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r)
    bague.addColorStop(0, '#5a6d7a')
    bague.addColorStop(0.5, '#1c2a33')
    bague.addColorStop(1, '#3a4d59')
    g.lineWidth = 18
    g.strokeStyle = bague
    g.beginPath()
    g.arc(cx, cy, r + 8, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = '#8aa0ad'
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.13
      g.beginPath()
      g.arc(cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8), 3, 0, Math.PI * 2)
      g.fill()
    }
    g.shadowColor = 'rgba(99, 183, 230, 0.8)'
    g.shadowBlur = 14
    g.lineWidth = 1.6
    g.strokeStyle = 'rgba(167, 221, 245, 0.75)'
    g.beginPath()
    g.arc(cx, cy, r + 18, 0, Math.PI * 2)
    g.stroke()
    g.restore()
    return
  }
  traceForme(g, c)
  g.lineWidth = 6
  g.strokeStyle = '#030710'
  g.stroke()
  g.shadowColor = 'rgba(99, 183, 230, 0.85)'
  g.shadowBlur = 12
  g.lineWidth = 1.8
  g.strokeStyle = 'rgba(167, 221, 245, 0.8)'
  g.stroke()
  g.shadowBlur = 0
  const [x, y, l, h] = boite(c)
  if (c.rect) {
    // les équerres, aux deux coins entiers
    const q = 26
    g.lineWidth = 3.5
    g.strokeStyle = '#a7ddf5'
    g.beginPath()
    g.moveTo(x + l - q, y - 6)
    g.lineTo(x + l + 6, y - 6)
    g.lineTo(x + l + 6, y + q)
    g.moveTo(x - 6, y + h - q)
    g.lineTo(x - 6, y + h + 6)
    g.lineTo(x + q, y + h + 6)
    g.stroke()
  }
  // l'étiquette de la caméra, et son voyant qui bat
  if (!c.nuit) {
    const tag = `CAM ${String(c.temps).padStart(2, '0')}`
    g.font = "10px Michroma, 'Arial Black', sans-serif"
    const tl = g.measureText(tag).width + 26
    const ty = c.poly ? Math.min(...c.poly.map((p) => p[1])) : y
    const tx = c.poly ? Math.min(...c.poly.map((p) => p[0])) + 30 : x + PAN + 8
    g.fillStyle = '#030710'
    g.fillRect(tx, ty - 9, tl, 18)
    g.fillStyle = 'rgba(167, 221, 245, 0.85)'
    g.fillText(tag, tx + 18, ty + 4)
    g.fillStyle = Math.sin(t * 5 + c.temps) > -0.3 ? '#e0685c' : 'rgba(224, 104, 92, 0.25)'
    g.beginPath()
    g.arc(tx + 9, ty, 3, 0, Math.PI * 2)
    g.fill()
  }
  g.restore()
}

/** La secousse d'une coupe franche, en unités de page. */
function secousse(page: PageBD, h: HoraireBD, t: number): Pt {
  for (const c of page.cases) {
    if (c.entree !== 'coupe') continue
    const tl = t - h.debuts[c.temps]
    if (tl >= 0 && tl < 0.35) {
      const a = 9 * (1 - tl / 0.35)
      return [Math.sin(tl * 95) * a, Math.cos(tl * 77) * a * 0.6]
    }
  }
  return [0, 0]
}

/** Le fond d'une page : le vide de l'interface, sa grille de relevé, des
 *  marques de cadrage et le bandeau d'archive. */
function fondSF(g: CanvasRenderingContext2D, page: PageBD, t: number): void {
  const noir = page.fond === 'noir'
  g.save()
  if (vois('fond')) {
  const v = g.createRadialGradient(PAGE_L / 2, PAGE_H / 2, 100, PAGE_L / 2, PAGE_H / 2, PAGE_L * 0.8)
  v.addColorStop(0, '#0a1420')
  v.addColorStop(1, '#030710')
  g.fillStyle = v
  g.fillRect(-PAGE_L, -PAGE_H, PAGE_L * 3, PAGE_H * 3)
  g.lineWidth = 1
  for (let x = 0; x <= PAGE_L; x += 40) {
    g.strokeStyle = x % 200 === 0 ? 'rgba(150, 200, 235, 0.09)' : 'rgba(150, 200, 235, 0.035)'
    g.beginPath()
    g.moveTo(x, -PAGE_H)
    g.lineTo(x, PAGE_H * 2)
    g.stroke()
  }
  for (let y = 0; y <= PAGE_H; y += 40) {
    g.strokeStyle = y % 200 === 0 ? 'rgba(150, 200, 235, 0.09)' : 'rgba(150, 200, 235, 0.035)'
    g.beginPath()
    g.moveTo(-PAGE_L, y)
    g.lineTo(PAGE_L * 2, y)
    g.stroke()
  }
  }
  if (noir || !vois('cadres')) {
    g.restore()
    return
  }
  // le bandeau d'archive en haut, la référence de planche en bas
  g.font = "11px Michroma, 'Arial Black', sans-serif"
  g.fillStyle = 'rgba(127, 156, 176, 0.9)'
  g.fillText(`SUJET 21 · ARCHIVE · ${page.titre ?? ''}`, M + 4, 24)
  const i = PAGES_OUVERTURE.indexOf(page)
  const ref = `PL. ${String(i).padStart(2, '0')} / ${String(PAGES_OUVERTURE.length - 2).padStart(2, '0')}`
  g.fillText(ref, PAGE_L - M - g.measureText(ref).width - 4, PAGE_H - 13)
  g.font = "10px 'IBM Plex Mono', monospace"
  g.fillStyle = 'rgba(99, 183, 230, 0.6)'
  g.fillText(`T+${t.toFixed(1).padStart(5, '0')}  ·  SIGNAL ${Math.sin(t * 3) > 0 ? '▮▮▮▯' : '▮▮▮▮'}`, M + 4, PAGE_H - 13)
  g.restore()
}

/** Peint une page entière, vue par la caméra `cam`, à l'instant t. */
function dessinePage(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  page: PageBD,
  cam: Cam,
  cine: CinematiqueDef,
  h: HoraireBD,
  t: number,
  res: RessourcesBD,
): void {
  g.save()
  g.clearRect(0, 0, W, H)
  if (vois('fond')) {
    g.fillStyle = '#030710'
    g.fillRect(0, 0, W, H)
  }
  const s = W / cam[2]
  const [sx, sy] = secousse(page, h, t)
  g.setTransform(s, 0, 0, s, -(cam[0] + sx) * s, -(cam[1] + sy) * s)
  if (page.fond !== 'plein') fondSF(g, page, t)
  for (const c of page.cases) dessineCase(g, page, c, cine, h, t, res)
  g.restore()
}

// ---------------------------------------------------------------------------
// LE LETTRAGE : cartouches de récit et bulles, mot à mot

interface Lettre {
  mots: string[]
  instants: number[]
  debut: number
  fin: number
  dernier: boolean
}

function lettresDuTemps(cine: CinematiqueDef, i: number, h: HoraireBD, retard: number): Lettre[] {
  const duree = (h.debuts[i + 1] ?? h.total) - h.debuts[i] - retard
  const blocs = blocsTexte(cine.planches[i].texte)
  const hor = horaireBlocs(blocs, duree)
  return blocs.map((bloc, j) => {
    const mots = texteAffiche(bloc).split(' ')
    const { debut, fin } = hor[j]
    return {
      mots,
      instants: horaireMots(mots, debut, fin, j === 0).map((x) => x + retard),
      debut: debut + retard,
      fin: fin + retard,
      dernier: j === blocs.length - 1,
    }
  })
}

function coupeLignes(g: CanvasRenderingContext2D, mots: string[], largeur: number): string[][] {
  const lignes: string[][] = [[]]
  for (const m of mots) {
    const l = lignes[lignes.length - 1]
    const essai = [...l, m].join(' ')
    if (l.length && g.measureText(essai).width > largeur) lignes.push([m])
    else l.push(m)
  }
  return lignes
}

function dessineLettre(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  L: Lettre,
  tl: number,
  zone: [number, number, number, number],
  place: PlaceTexte,
  bulle: boolean,
  police: string,
  surNoir: boolean,
): void {
  if (tl < L.instants[0] - 0.05) return
  // le cartouche s'efface juste avant le suivant
  let alpha = 1
  if (!L.dernier) alpha = 1 - lisse((tl - (L.fin - 0.35)) / 0.35)
  if (alpha <= 0) return
  const taille = Math.round(H * 0.034)
  g.save()
  g.font = `${taille}px ${police}`
  const maxL = Math.min(zone[2] * 0.86, W * (bulle ? 0.4 : 0.46))
  const lignes = coupeLignes(g, L.mots, maxL)
  const interligne = taille * 1.18
  const largeur = Math.max(...lignes.map((l) => g.measureText(l.join(' ')).width))
  const pad = taille * 0.62
  const bl = largeur + pad * 2
  const bh = lignes.length * interligne + pad * 1.5
  const marge = Math.max(14, H * 0.025)
  let x = zone[0] + marge
  let y = zone[1] + marge
  if (place.endsWith('droite')) x = zone[0] + zone[2] - bl - marge
  if (place.startsWith('bas')) y = zone[1] + zone[3] - bh - marge
  if (place === 'centre' || place === 'bas') x = zone[0] + (zone[2] - bl) / 2
  if (place === 'centre') y = zone[1] + (zone[3] - bh) / 2
  if (place === 'sous') y = zone[1] + zone[3] + marge * 0.8
  // jamais hors de l'écran
  x = Math.min(W - bl - 10, Math.max(10, x))
  y = Math.min(H - bh - 10, Math.max(10, y))
  // le cartouche apparaît d'un petit bond
  const pop = lisse((tl - (L.instants[0] - 0.05)) / 0.18)
  g.globalAlpha = alpha * pop
  g.translate(x + bl / 2, y + bh / 2)
  g.scale(0.92 + 0.08 * pop, 0.92 + 0.08 * pop)
  g.translate(-bl / 2, -bh / 2)
  const trait = Math.max(1, H * 0.0012)
  if (!surNoir) {
    // un panneau de bord : verre sombre, liseré, coin coupé, barre d'accent
    const p = bh * 0.22
    const couleur = bulle ? '#ffd24a' : '#63b7e6'
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(bl - p, 0)
    g.lineTo(bl, p)
    g.lineTo(bl, bh)
    g.lineTo(0, bh)
    g.closePath()
    g.fillStyle = 'rgba(6, 13, 22, 0.9)'
    g.fill()
    g.shadowColor = bulle ? 'rgba(255, 210, 74, 0.5)' : 'rgba(99, 183, 230, 0.55)'
    g.shadowBlur = 10
    g.lineWidth = trait
    g.strokeStyle = bulle ? 'rgba(255, 217, 119, 0.7)' : 'rgba(150, 200, 235, 0.5)'
    g.stroke()
    g.shadowBlur = 0
    g.fillStyle = couleur
    g.fillRect(0, 0, Math.max(3, H * 0.004), bh)
    if (bulle) {
      // le signal entrant : on entend quelqu'un, on ne le voit pas
      g.font = `${Math.round(taille * 0.42)}px Michroma, 'Arial Black', sans-serif`
      g.fillStyle = '#ffd24a'
      g.fillText('● SIGNAL ENTRANT', pad, -taille * 0.35)
      g.font = `${taille}px ${police}`
    }
  }
  g.fillStyle = surNoir ? '#d9ecf7' : bulle ? '#ffe7a8' : '#d9ecf7'
  g.textBaseline = 'alphabetic'
  let n = 0
  lignes.forEach((ligne, li) => {
    let cx = pad
    const cy = pad * 0.75 + li * interligne + taille * 0.86
    for (const m of ligne) {
      const tm = L.instants[n++]
      const a = lisse((tl - tm) / 0.16)
      if (a > 0) {
        g.globalAlpha = alpha * pop * a
        g.fillText(m, cx, cy + (1 - a) * taille * 0.12)
      }
      cx += g.measureText(m + ' ').width
    }
  })
  g.restore()
}

/** La zone d'écran d'une case, vue par la caméra. */
function zoneEcran(c: CaseBD, cam: Cam, W: number): [number, number, number, number] {
  const b = boite(c)
  const s = W / cam[2]
  return [(b[0] - cam[0]) * s, (b[1] - cam[1]) * s, b[2] * s, b[3] * s]
}

// ---------------------------------------------------------------------------
// LES TRANSITIONS ENTRE DEUX PAGES

function transition(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  type: Transition,
  p: number,
  avant: HTMLCanvasElement,
  apres: HTMLCanvasElement,
): void {
  const q = lisse3(p)
  switch (type) {
    case 'goutte': {
      // une goutte tombe dans le noir et s'ouvre en tache : la page dedans
      g.drawImage(avant, 0, 0)
      const r = Math.hypot(W, H) * 0.55 * lisse3(p) * 1.05
      g.save()
      g.beginPath()
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 90) {
        const rr = r * (1 + 0.06 * Math.sin(a * 7 + 1.3) + 0.035 * Math.sin(a * 13 + 0.4) + 0.02 * Math.sin(a * 29))
        const x = W / 2 + Math.cos(a) * rr
        const y = H / 2 + Math.sin(a) * rr
        if (a === 0) g.moveTo(x, y)
        else g.lineTo(x, y)
      }
      g.closePath()
      g.clip()
      g.clearRect(0, 0, W, H)
      g.drawImage(apres, 0, 0)
      g.restore()
      break
    }
    case 'flash': {
      // la page sort du blanc du flash
      g.drawImage(apres, 0, 0)
      g.fillStyle = `rgba(234, 246, 250, ${1 - q})`
      if (vois('effets')) g.fillRect(0, 0, W, H)
      break
    }
    case 'volets': {
      // des volets blindés se ferment sur l'ancienne page, la jointure
      // s'allume, puis ils s'ouvrent sur la nouvelle
      const ferme = p < 0.5
      g.drawImage(ferme ? avant : apres, 0, 0)
      const k = ferme ? lisse3(p * 2) : 1 - lisse3((p - 0.5) * 2)
      const l = (W / 2) * k
      for (const cote of vois('effets') ? [0, 1] : []) {
        const x = cote ? W - l : 0
        const acier = g.createLinearGradient(x, 0, x + l, 0)
        acier.addColorStop(0, '#0a1420')
        acier.addColorStop(0.5, '#1c2a33')
        acier.addColorStop(1, '#0a1420')
        g.fillStyle = acier
        g.fillRect(x, 0, l, H)
        g.strokeStyle = 'rgba(150, 200, 235, 0.14)'
        g.lineWidth = 1
        for (let y = H * 0.1; y < H; y += H * 0.2) {
          g.beginPath()
          g.moveTo(x, y)
          g.lineTo(x + l, y)
          g.stroke()
        }
        // le bord du volet, avec ses chevrons d'alerte
        const bx = cote ? W - l : l
        g.fillStyle = '#2d4a63'
        g.fillRect(bx - 6, 0, 12, H)
      }
      if (k > 0.97 && vois('effets')) {
        g.save()
        g.shadowColor = '#a7ddf5'
        g.shadowBlur = 30
        g.fillStyle = `rgba(234, 246, 255, ${(k - 0.97) / 0.03})`
        g.fillRect(W / 2 - 2, 0, 4, H)
        g.restore()
      }
      break
    }
    case 'glisse': {
      // la nouvelle page pousse l'ancienne, comme on fait défiler un album
      g.drawImage(avant, -W * q, 0)
      g.drawImage(apres, W * (1 - q), 0)
      if (vois('effets')) {
      g.save()
      g.shadowColor = '#a7ddf5'
      g.shadowBlur = 24
      g.fillStyle = 'rgba(234, 246, 255, 0.9)'
      g.fillRect(W * (1 - q) - 2, 0, 3, H)
      g.restore()
      }
      break
    }
    case 'stores': {
      // des stores : des bandes noires se ferment sur l'ancienne page, puis
      // s'ouvrent sur la nouvelle, l'une après l'autre
      const n = 9
      const ferme = p < 0.5
      g.drawImage(ferme ? avant : apres, 0, 0)
      g.fillStyle = '#030710'
      const hb = H / n
      for (let i = 0; i < (vois('effets') ? n : 0); i++) {
        const loc = ferme ? lisse(p * 2 * 1.6 - (i / n) * 0.6) : 1 - lisse((p - 0.5) * 2 * 1.6 - (i / n) * 0.6)
        const e = hb * loc
        g.fillRect(0, i * hb + (hb - e) / 2, W, e + 0.5)
      }
      break
    }
    case 'blocs': {
      // la page se recompose par blocs, comme un écran qui reçoit l'image
      g.drawImage(avant, 0, 0)
      const nx = 16
      const ny = 9
      const bl = W / nx
      const bh = H / ny
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const seuil = hasard(i * 31 + j * 7) * 0.7 + (i / nx) * 0.3
          const loc = (p - seuil * 0.75) / 0.25
          if (loc <= 0) continue
          g.clearRect(i * bl, j * bh, bl, bh)
          g.drawImage(apres, i * bl, j * bh, bl, bh, i * bl, j * bh, bl, bh)
          if (loc < 1 && vois('effets')) {
            g.fillStyle = `rgba(99, 183, 230, ${0.55 * (1 - loc)})`
            g.fillRect(i * bl, j * bh, bl, bh)
            g.strokeStyle = `rgba(167, 221, 245, ${0.8 * (1 - loc)})`
            g.strokeRect(i * bl + 0.5, j * bh + 0.5, bl - 1, bh - 1)
          }
        }
      break
    }
    case 'iris': {
      // un diaphragme à huit lames : il se ferme sur l'ancienne page en
      // tournant, puis s'ouvre sur la nouvelle
      const ferme = p < 0.5
      const k = ferme ? 1 - lisse3(p * 2) : lisse3((p - 0.5) * 2)
      const r = Math.hypot(W, H) * 0.56 * k
      const rot = p * 1.6
      g.drawImage(ferme ? avant : apres, 0, 0)
      g.save()
      g.beginPath()
      g.rect(0, 0, W, H)
      for (let i = 0; i <= 8; i++) {
        const a = rot + (i / 8) * Math.PI * 2
        const x = W / 2 + Math.cos(a) * Math.max(0.5, r)
        const y = H / 2 + Math.sin(a) * Math.max(0.5, r)
        if (i === 0) g.moveTo(x, y)
        else g.lineTo(x, y)
      }
      g.fillStyle = '#0a1420'
      if (vois('effets')) g.fill('evenodd')
      // les arêtes des lames
      g.strokeStyle = 'rgba(150, 200, 235, 0.35)'
      g.lineWidth = 2
      for (let i = 0; i < (vois('effets') ? 8 : 0); i++) {
        const a = rot + (i / 8) * Math.PI * 2
        const x = W / 2 + Math.cos(a) * r
        const y = H / 2 + Math.sin(a) * r
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + Math.cos(a + 1.9) * W, y + Math.sin(a + 1.9) * W)
        g.stroke()
      }
      g.restore()
      break
    }
    default:
      g.drawImage(apres, 0, 0)
  }
}

// ---------------------------------------------------------------------------
// LE RENDU

function pageDuTemps(pages: PageBD[], i: number): number {
  return Math.max(0, pages.findIndex((p) => i >= p.de && i <= p.a))
}

/** Peint l'ouverture en BD à l'instant `t` (s depuis le début de la
 *  chanson) sur `g`, qui mesure W × H. */
export function dessineBD(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  cine: CinematiqueDef,
  res: RessourcesBD,
  pages: PageBD[] = PAGES_OUVERTURE,
): void {
  if (!toiles) toiles = { a: toile(W, H), b: toile(W, H), compteur: toile(2560, 1440), ciel: null }
  toile(W, H, toiles.a)
  toile(W, H, toiles.b)
  const h = horaireBD(cine)
  const ratio = W / H
  const i = tempsA(h, t)
  const pi = pageDuTemps(pages, i)
  const page = pages[pi]
  const debutPage = h.debuts[page.de]
  const dt = t - debutPage
  const duree = TRANSITION_S[page.transition]

  // LE FLASH (temps 5) : la page s'emballe de lumière jusqu'au blanc
  const flash = pages[pi + 1]?.transition === 'flash' && i === pages[pi + 1].de - 1

  if (page.transition === 'plonge' && dt < duree) {
    // on plonge par le hublot : la caméra fonce dans la case ronde de la
    // page d'avant, puis l'image à fond perdu monte par-dessus
    const prec = pages[pi - 1]
    const rond = prec.cases.find((c) => c.cercle)!
    const finPrec = debutPage - 1e-3
    const depuis = camPage(prec, h, finPrec, ratio)
    const r = rond.cercle!
    const dedans = camSur([r.cx - r.r * 0.3, r.cy - r.r * 0.3, r.r * 0.6, r.r * 0.6], 0, ratio)
    const k = dt / duree
    const cam = lerpCam(depuis, dedans, lisse3(Math.min(1, k * 1.25)))
    const fondu = lisse((k - 0.45) / 0.55)
    if (CALQUE === 'cadres' || CALQUE === 'effets') {
      // la page d'arrivée n'a ni cadre ni effet : sur ces calques, c'est
      // l'ancienne page qui s'efface, sinon ses cadres resteraient par-dessus
      const ga = toiles.a.getContext('2d')!
      dessinePage(ga, W, H, prec, cam, cine, h, finPrec, res)
      g.save()
      g.globalAlpha = 1 - fondu
      g.drawImage(toiles.a, 0, 0)
      g.restore()
      return
    }
    dessinePage(g, W, H, prec, cam, cine, h, finPrec, res)
    const gb = toiles.b.getContext('2d')!
    dessinePage(gb, W, H, page, PAGE_CAM, cine, h, t, res)
    g.save()
    g.globalAlpha = fondu
    g.drawImage(toiles.b, 0, 0)
    g.restore()
  } else if (dt < duree && pi > 0) {
    const prec = pages[pi - 1]
    const finPrec = debutPage - 1e-3
    const ga = toiles.a.getContext('2d')!
    const gb = toiles.b.getContext('2d')!
    if (page.transition === 'flash') {
      ga.clearRect(0, 0, W, H)
      ga.fillStyle = '#eaf6fa'
      if (vois('effets')) ga.fillRect(0, 0, W, H)
    } else dessinePage(ga, W, H, prec, camPage(prec, h, finPrec, ratio), cine, h, finPrec, res)
    dessinePage(gb, W, H, page, camPage(page, h, t, ratio), cine, h, t, res)
    transition(g, W, H, page.transition, dt / duree, toiles.a, toiles.b)
  } else {
    dessinePage(g, W, H, page, camPage(page, h, t, ratio), cine, h, t, res)
  }

  if (flash && CALQUE === 'effets') {
    // seul sur son calque, le blanc ne peut s'ajouter à l'image : on pose
    // l'opacité qu'aurait l'addition puis le recouvrement
    const d0 = h.debuts[i]
    const k = (t - d0) / ((h.debuts[i + 1] ?? h.total) - d0)
    const a1 = lisse(k * 1.4) * 0.9
    const a2 = lisse((k - 0.35) / 0.4)
    g.fillStyle = `rgba(234, 246, 250, ${1 - (1 - a1) * (1 - a2)})`
    g.fillRect(0, 0, W, H)
  } else if (flash && CALQUE === 'tout') {
    // un blanc qui monte du bas de la page (la Terre) et mange tout
    const d0 = h.debuts[i]
    const k = (t - d0) / ((h.debuts[i + 1] ?? h.total) - d0)
    g.save()
    g.globalCompositeOperation = 'lighter'
    g.fillStyle = `rgba(234, 246, 250, ${lisse(k * 1.4) * 0.9})`
    g.fillRect(0, 0, W, H)
    g.restore()
    g.fillStyle = `rgba(234, 246, 250, ${lisse((k - 0.35) / 0.4)})`
    g.fillRect(0, 0, W, H)
  }

  // la goutte du prologue (temps 1) : elle tombe sur le noir, au son
  if (page.fond === 'noir' && i === 1 && vois('effets')) {
    const tl = t - h.debuts[1]
    const chute = Math.min(1, tl / 0.45)
    if (tl < 1.6) {
      g.save()
      if (chute < 1) {
        const y = H * 0.08 + (H * 0.62 - H * 0.08) * chute * chute
        g.fillStyle = 'rgba(200, 225, 240, 0.9)'
        g.beginPath()
        g.ellipse(W / 2, y, H * 0.006, H * 0.011, 0, 0, Math.PI * 2)
        g.fill()
      } else {
        for (let o = 0; o < 3; o++) {
          const k = (tl - 0.45 - o * 0.18) / 1.0
          if (k < 0 || k > 1) continue
          g.strokeStyle = `rgba(200, 225, 240, ${0.6 * (1 - k)})`
          g.lineWidth = 2
          g.beginPath()
          g.ellipse(W / 2, H * 0.62, W * 0.12 * k, H * 0.025 * k, 0, 0, Math.PI * 2)
          g.stroke()
        }
      }
      g.restore()
    }
  }

  // LE LETTRAGE, par-dessus tout, à la taille de l'écran
  if (page.transition === 'plonge' || page.fond === 'plein' || !vois('texte')) return
  const texte = cine.planches[i].texte
  if (!texte) return
  const retard = i === page.de ? duree * 0.75 : 0
  const lettres = lettresDuTemps(cine, i, h, retard)
  const tl = t - h.debuts[i]
  const c = page.cases.find((x) => x.temps === i)
  const cam = camPage(page, h, t, ratio)
  const zone: [number, number, number, number] = c ? zoneEcran(c, cam, W) : [0, 0, W, H]
  const surNoir = page.fond === 'noir'
  for (const L of lettres) {
    if (tl > L.fin + 0.01 && !L.dernier) continue
    dessineLettre(g, W, H, L, tl, zone, surNoir ? 'centre' : c?.place ?? 'haut-gauche', !!c?.bulle, res.police, surNoir)
  }
}

/** La durée totale de l'ouverture en BD : celle du montage. */
export function dureeBD(cine: CinematiqueDef): number {
  return horaireBD(cine).total
}

/** Les blocs de texte, en temps absolu : début, fin, texte (pour le .srt
 *  et la découpe des plans de la piste des textes). */
export function blocsBD(cine: CinematiqueDef, pages: PageBD[] = PAGES_OUVERTURE): { debut: number; fin: number; texte: string; temps: number }[] {
  const h = horaireBD(cine)
  const out: { debut: number; fin: number; texte: string; temps: number }[] = []
  cine.planches.forEach((p, i) => {
    if (!p.texte) return
    const page = pages[pageDuTemps(pages, i)]
    if (page.transition === 'plonge' || page.fond === 'plein') return
    const retard = i === page.de ? TRANSITION_S[page.transition] * 0.75 : 0
    const fin = h.debuts[i + 1] ?? h.total
    for (const L of lettresDuTemps(cine, i, h, retard))
      out.push({ temps: i, texte: L.mots.join(' '), debut: h.debuts[i] + L.instants[0] - 0.05, fin: L.dernier ? fin : h.debuts[i] + L.fin })
  })
  return out
}
export function pagesBD(cine: CinematiqueDef, pages: PageBD[] = PAGES_OUVERTURE): { debut: number; titre: string }[] {
  const h = horaireBD(cine)
  return pages.map((p, n) => ({ debut: h.debuts[p.de], titre: (p as { titre?: string }).titre ?? (n === 0 ? 'PROLOGUE' : 'LE VOLUME') }))
}
