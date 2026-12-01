// LE VAISSEAU — un vaisseau MODULAIRE : des caissons distincts, reliés par
// leurs coursives, accrochés au croissant de coque du hub.
//
// Deux retours du concepteur (01/12), dans l'ordre :
// 1. « on ne remarque même plus que c'est un vaisseau » — les cuves
//    flottaient dans le ciel. On les avait alors enfermées dans une grande
//    coque en coupe ;
// 2. « on ne distingue plus la station comme dans l'ancien écran : un gros
//    bloc qui contient tous les modules, alors qu'avant c'était un vaisseau
//    modulaire ». Le gros bloc est parti. On reprend la silhouette de
//    l'ancien écran station (dessinCarte.ts) : le croissant de coque où
//    s'amarre le hub, à gauche, et de lui partent les modules, chacun son
//    caisson, reliés par des coursives pressurisées cerclées d'anneaux ;
//    l'observatoire au bout de son col. Ce qui dit « vaisseau » est porté par
//    les pièces : le croissant et ses panneaux, les tubes, les caissons.
//
// LES PIÈCES SONT CELLES DU JEU. Le concepteur veut des assets « très bons
// et en cohérence » : on ne redessine pas une tôle, on prend celles que
// tools/images/coque2d.py a rendues pour le module 2D (public/assets/
// coque2d-*.webp) — la même tôle, les mêmes panneaux solaires, la même
// antenne qu'en jeu. Ce qui n'existe pas en pièce (le profilé du bord, les
// baies, les nervures) se dessine, comme render/module2dCanvas.ts le fait
// déjà pour son cadre.

import type { CarteStation } from '../game/carteStation'
import { placeDe } from '../game/carteNeoRegles'
import { cuite, motif } from './cuisson'

const PIECES = [
  'tempere-tole',
  'tube',
  'tube-collier',
  'equipement-grand-solaire',
  'equipement-radiateur',
  'equipement-antenne',
  'equipement-reservoir',
] as const
type Piece = (typeof PIECES)[number]

const images = new Map<Piece, HTMLImageElement>()
export function chargeVaisseau(): void {
  for (const p of PIECES) {
    const im = new Image()
    im.src = `assets/coque2d-${p}.webp`
    images.set(p, im)
  }
}
const prete = (p: Piece): HTMLImageElement | null => {
  const im = images.get(p)
  return im && im.complete && im.naturalWidth ? im : null
}

/** LE CROISSANT DE COQUE, en unités du monde : ses deux pointes, et les
 *  points de contrôle de son bord extérieur (bombé vers la gauche) et de son
 *  bord intérieur (où s'amarre le hub). Le croissant de l'ancien écran
 *  station, à la même place. */
export const CROISSANT = { x: 330, haut: 118, bas: 686, dehors: -10, dedans: 120 }

/** Un point du croissant : bord `extérieur` ou intérieur, au paramètre u. */
function bord(u: number, exterieur: boolean): [number, number] {
  const { x, haut, bas, dehors, dedans } = CROISSANT
  const k = exterieur ? dehors : dedans
  const v = 1 - u
  return [v * v * x + 2 * u * v * k + u * u * x, haut + (bas - haut) * u]
}

function silhouette(g: CanvasRenderingContext2D): void {
  const { x, haut, bas, dehors, dedans } = CROISSANT
  const mi = (haut + bas) / 2
  g.beginPath()
  g.moveTo(x, haut)
  g.quadraticCurveTo(dehors, mi, x, bas)
  g.quadraticCurveTo(dedans, mi, x, haut)
  g.closePath()
}

/** Une pièce posée par son pied (ax, ay), à l'échelle `s`, dressée dans la
 *  direction `angle` (0 : vers le haut, -π/2 : vers la gauche). */
function pose(g: CanvasRenderingContext2D, p: Piece, ax: number, ay: number, s: number, angle = 0): void {
  const im = prete(p)
  if (!im) return
  const w = im.naturalWidth * s, h = im.naturalHeight * s
  g.save()
  g.translate(ax, ay)
  g.rotate(angle)
  // les pièces sont rendues pour l'intérieur d'un module, à la lumière
  // d'une salle ; dehors, sous le soleil, on les relève d'un cran (cuit
  // d'avance : voir cuisson.ts)
  g.drawImage(cuite(im, 'brightness(1.55) contrast(1.08)', 640).toile, -w / 2, -h, w, h)
  g.restore()
}

let motifs: { tole: CanvasPattern } | null = null
function motifsDe(g: CanvasRenderingContext2D): typeof motifs {
  if (motifs) return motifs
  const a = prete('tempere-tole')
  if (!a) return null
  // une plaque de tôle d'environ 120 unités : à l'échelle des caissons
  motifs = { tole: motif(g, a, 0.125) }
  return motifs
}

function peintFixe(g: CanvasRenderingContext2D, c: CarteStation): void {
  const obs = c.modules.find((m) => m.id === c.regles.objectif)
  const { x, haut, bas } = CROISSANT

  // l'équipement, au dos du croissant, tourné vers le dehors : deux grands
  // panneaux solaires, le radiateur entre eux, et un petit panneau à
  // chaque pointe
  const dos = (y: number): [number, number] => bord((y - haut) / (bas - haut), true)
  for (const [y, p, s] of [
    [290, 'equipement-grand-solaire', 0.14],
    [402, 'equipement-radiateur', 0.12],
    [514, 'equipement-grand-solaire', 0.14],
  ] as const) {
    const [px] = dos(y)
    pose(g, p, px + 6, y, s, -Math.PI / 2)
  }
  pose(g, 'equipement-antenne', x - 30, haut + 26, 0.1, -0.5)
  pose(g, 'equipement-reservoir', x - 30, bas - 22, 0.12, Math.PI + 0.5)

  // le col de l'observatoire : un tube isolé, cerclé de colliers — la pièce
  // de coursive du module 2D
  if (obs) {
    const anti = c.modules.find((m) => placeDe(m.id).genre === 'antichambre')
    const x0 = anti ? anti.x + 70 : obs.x - 200
    const tube = prete('tube'), collier = prete('tube-collier')
    const L = obs.x - 60 - x0
    if (tube && L > 0) g.drawImage(cuite(tube, 'none', 768).toile, x0, obs.y - 22, L, 44)
    if (collier && L > 0) for (const cx of [x0 + 10, x0 + L / 2, obs.x - 70]) g.drawImage(collier, cx - 6, obs.y - 26, 12, 52)
  }

  // l'ombre portée du croissant sur le ciel
  g.save()
  g.shadowColor = 'rgba(0,0,0,0.8)'
  g.shadowBlur = 30
  silhouette(g)
  g.fillStyle = '#0a1018'
  g.fill()
  g.restore()

  // sa tôle, son volume, ses nervures
  const m = motifsDe(g)
  g.save()
  silhouette(g)
  g.clip()
  if (m) {
    g.fillStyle = m.tole
    g.fillRect(0, haut, x + 10, bas - haut)
  }
  const vol = g.createLinearGradient(140, 0, 260, 0)
  vol.addColorStop(0, 'rgba(0,0,0,0.55)')
  vol.addColorStop(0.55, 'rgba(160,200,240,0.10)')
  vol.addColorStop(1, 'rgba(0,0,0,0.35)')
  g.fillStyle = vol
  g.fillRect(0, haut, x + 10, bas - haut)
  g.strokeStyle = 'rgba(0,0,0,0.6)'
  g.lineWidth = 4
  g.beginPath()
  for (const u of [0.16, 0.3, 0.42, 0.58, 0.7, 0.84]) {
    const a = bord(u, true), b = bord(u, false)
    g.moveTo(a[0], a[1])
    g.lineTo(b[0], b[1])
  }
  g.stroke()
  g.strokeStyle = 'rgba(150,185,220,0.25)'
  g.lineWidth = 1
  g.stroke()
  g.restore()

  // le profilé du bord
  g.save()
  silhouette(g)
  g.lineJoin = 'round'
  g.strokeStyle = '#1b2735'
  g.lineWidth = 7
  g.stroke()
  g.strokeStyle = '#7f9ab4'
  g.lineWidth = 1.5
  g.stroke()
  g.restore()
}

function peintAnime(g: CanvasRenderingContext2D, t: number): void {
  // les hublots du croissant, qui s'allument en vague d'une pointe à l'autre
  for (let u = 0.1; u < 0.92; u += 0.055) {
    const a = bord(u, true), b = bord(u, false)
    const x = a[0] + (b[0] - a[0]) * 0.45, y = a[1]
    const l = 0.5 + 0.5 * Math.sin(t * 2 - u * 9)
    g.fillStyle = `rgba(150,225,255,${0.2 + l * 0.6})`
    g.fillRect(x - 1.5, y - 5, 3, 10)
  }
  // les deux feux de navigation, aux pointes, à éclats
  const eclat = (t % 1.6) < 0.12
  const { x, haut, bas } = CROISSANT
  for (const [y, c2] of [[haut + 4, '#ff4a4a'], [bas - 4, '#4aff8a']] as const) {
    g.fillStyle = eclat ? c2 : 'rgba(80,80,80,0.6)'
    g.beginPath()
    g.arc(x - 4, y, eclat ? 4 : 3, 0, 6.283)
    g.fill()
    if (eclat) {
      g.fillStyle = c2 === '#ff4a4a' ? 'rgba(255,74,74,0.25)' : 'rgba(74,255,138,0.25)'
      g.beginPath()
      g.arc(x - 4, y, 12, 0, 6.283)
      g.fill()
    }
  }
}

// LE CROISSANT NE BOUGE PAS : on la peint une fois dans une toile hors écran,
// aux pixels près de l'écran, et on la recopie à chaque image. Repeinte
// telle quelle à chaque image, sa tôle en motif et son ombre portée
// coûtaient l'essentiel du temps d'image sur un écran dense (01/12, voir
// cuisson.ts). On la repeint seulement si la vue change (taille, caméra) ou
// tant que toutes ses pièces ne sont pas arrivées.
let fixe: { toile: HTMLCanvasElement; cle: string } | null = null

const toutesPretes = (): boolean => PIECES.every((p) => prete(p))

/** LE VAISSEAU : le croissant de coque et son équipement, le col de
 *  l'observatoire — puis ce qui bouge : les hublots et les feux. */
export function peintVaisseau(g: CanvasRenderingContext2D, c: CarteStation, t: number): void {
  const m = g.getTransform()
  const cle = [g.canvas.width, g.canvas.height, m.a, m.d, m.e, m.f].map((v) => v.toFixed(3)).join(',')
  if (fixe?.cle !== cle) {
    if (!toutesPretes()) {
      peintFixe(g, c)
      peintAnime(g, t)
      return
    }
    const toile = fixe?.toile ?? document.createElement('canvas')
    toile.width = g.canvas.width
    toile.height = g.canvas.height
    const f = toile.getContext('2d')!
    f.setTransform(m)
    peintFixe(f, c)
    fixe = { toile, cle }
  }
  g.save()
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.drawImage(fixe.toile, 0, 0)
  g.restore()
  peintAnime(g, t)
}

