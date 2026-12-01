// LE VAISSEAU AUTOUR DES MODULES — la coque, en coupe.
//
// Premier retour du concepteur sur l'essai (01/12) : « on ne remarque même
// plus que c'est un vaisseau ». Les cuves flottaient dans le ciel, reliées
// par des tubes : un plan de métro spatial, pas une station. Ici, la coque
// les enveloppe : on lit la station en coupe, ses modules dans leurs baies,
// l'observatoire au bout de son col, et dehors les panneaux, le radiateur,
// l'antenne, le réservoir.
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

const PIECES = [
  'tempere-tole',
  'chaud-tole',
  'tube',
  'tube-collier',
  'tempere-bout-gauche',
  'equipement-grand-solaire',
  'equipement-petit-solaire',
  'equipement-radiateur',
  'equipement-antenne',
  'equipement-reservoir',
  'tempere-machinerie',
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

/** La silhouette de la coque, en unités du monde. */
export const COQUE = { x0: 168, x1: 1372, y0: 112, y1: 722, pan: 64 }

function silhouette(g: CanvasRenderingContext2D, marge = 0): void {
  const { x0, x1, y0, y1, pan } = COQUE
  const a = x0 - marge, b = x1 + marge, h = y0 - marge, d = y1 + marge, p = pan + marge * 0.4
  g.beginPath()
  g.moveTo(a + p, h)
  g.lineTo(b - p, h)
  g.lineTo(b, h + p)
  g.lineTo(b, d - p)
  g.lineTo(b - p, d)
  g.lineTo(a + p, d)
  g.lineTo(a, d - p)
  g.lineTo(a, h + p)
  g.closePath()
}

/** Une pièce posée par son pied (ax, ay), à l'échelle `s`, retournée en
 *  hauteur si `bas` (elle pend sous la coque au lieu de s'y dresser). */
function pose(g: CanvasRenderingContext2D, p: Piece, ax: number, ay: number, s: number, bas = false, alpha = 1): void {
  const im = prete(p)
  if (!im) return
  const w = im.naturalWidth * s, h = im.naturalHeight * s
  g.save()
  g.globalAlpha *= alpha
  // les pièces sont rendues pour l'intérieur d'un module, à la lumière
  // d'une salle ; dehors, sous le soleil, on les relève d'un cran
  g.filter = 'brightness(1.55) contrast(1.08)'
  g.translate(ax, ay)
  if (bas) g.scale(1, -1)
  g.drawImage(im, -w / 2, -h, w, h)
  g.restore()
}

/** L'équipement de dehors : ce qui fait d'un caisson un vaisseau. */
function peintDehors(g: CanvasRenderingContext2D, t: number): void {
  const { y0, y1 } = COQUE
  // les grands panneaux solaires, dressés au-dessus et pendus dessous
  pose(g, 'equipement-grand-solaire', 640, y0 + 6, 0.2)
  pose(g, 'equipement-grand-solaire', 1020, y0 + 6, 0.2)
  pose(g, 'equipement-grand-solaire', 640, y1 - 6, 0.2, true)
  pose(g, 'equipement-grand-solaire', 1020, y1 - 6, 0.2, true)
  // le radiateur près du hub, qui dissipe ce que la cuve chauffe
  pose(g, 'equipement-radiateur', 360, y0 + 6, 0.17)
  pose(g, 'equipement-radiateur', 360, y1 - 6, 0.17, true)
  // l'antenne et le réservoir, vers l'avant
  pose(g, 'equipement-antenne', 1250, y0 + 8, 0.15)
  pose(g, 'equipement-reservoir', 1250, y1 - 4, 0.2, true)
  pose(g, 'equipement-petit-solaire', 830, y0 + 6, 0.16)
  pose(g, 'equipement-petit-solaire', 830, y1 - 6, 0.16, true)
  // un reflet qui balaie les panneaux, lentement : du métal sous un soleil
  const balaye = ((t * 0.08) % 1.6) - 0.3
  g.save()
  g.globalCompositeOperation = 'lighter'
  const gx = 400 + balaye * 900
  const r = g.createLinearGradient(gx - 60, 0, gx + 60, 0)
  r.addColorStop(0, 'rgba(160,200,255,0)')
  r.addColorStop(0.5, 'rgba(160,200,255,0.10)')
  r.addColorStop(1, 'rgba(160,200,255,0)')
  g.fillStyle = r
  g.fillRect(gx - 60, y0 - 160, 120, 160)
  g.fillRect(gx - 60, y1, 120, 160)
  g.restore()
}

let motifs: { tole: CanvasPattern; chaud: CanvasPattern } | null = null
function motifsDe(g: CanvasRenderingContext2D): typeof motifs {
  if (motifs) return motifs
  const a = prete('tempere-tole'), b = prete('chaud-tole')
  if (!a || !b) return null
  const ta = g.createPattern(a, 'repeat')!, tb = g.createPattern(b, 'repeat')!
  // une plaque de tôle d'environ 120 unités : à l'échelle des cuves (100)
  ta.setTransform(new DOMMatrix().scale(0.125))
  tb.setTransform(new DOMMatrix().scale(0.08))
  motifs = { tole: ta, chaud: tb }
  return motifs
}

/** LA COQUE, en coupe : la tôle, les baies où logent les modules, les
 *  cloisons entre les colonnes, le profilé du bord et ses feux. */
export function peintVaisseau(g: CanvasRenderingContext2D, c: CarteStation, t: number): void {
  const { x0, x1, y0, y1 } = COQUE
  const obs = c.modules.find((m) => m.id === c.regles.objectif)
  const hub = c.modules.find((m) => m.id === c.regles.depart)

  peintDehors(g, t)

  // le col de l'observatoire : un tube isolé, cerclé de colliers — la pièce
  // de coursive du module 2D
  if (obs) {
    const tube = prete('tube'), collier = prete('tube-collier')
    const L = obs.x - 60 - x1 + 8
    if (tube) g.drawImage(tube, x1 - 4, obs.y - 34, L, 68)
    if (collier) for (const x of [x1 + 10, x1 + L / 2, obs.x - 72]) g.drawImage(collier, x - 7, obs.y - 38, 14, 76)
  }
  // le sas d'amarrage du hub, à l'arrière
  if (hub) pose(g, 'tempere-bout-gauche', x0 - 22, hub.y + 150, 0.245)

  // l'ombre portée de la coque sur le ciel
  g.save()
  g.shadowColor = 'rgba(0,0,0,0.8)'
  g.shadowBlur = 40
  silhouette(g)
  g.fillStyle = '#0a1018'
  g.fill()
  g.restore()

  // la tôle
  const m = motifsDe(g)
  g.save()
  silhouette(g)
  g.clip()
  if (m) {
    g.fillStyle = m.tole
    g.fillRect(x0, y0, x1 - x0, y1 - y0)
    // la rangée du bas, côté machines, prend la tôle chaude
    g.globalAlpha = 0.55
    g.fillStyle = m.chaud
    g.fillRect(x0, 506, x1 - x0, y1 - 506)
    g.globalAlpha = 1
  }
  // le volume de la coque : plus clair au milieu, sombre aux bords — et un
  // voile, pour que les modules se détachent de la tôle
  const vol = g.createLinearGradient(0, y0, 0, y1)
  vol.addColorStop(0, 'rgba(4,8,14,0.6)')
  vol.addColorStop(0.5, 'rgba(10,18,30,0.3)')
  vol.addColorStop(1, 'rgba(4,8,14,0.62)')
  g.fillStyle = vol
  g.fillRect(x0, y0, x1 - x0, y1 - y0)
  // la lumière des rangées, très douce, sur la tôle : froid en haut, chaud en bas
  const rang = g.createLinearGradient(0, y0, 0, y1)
  rang.addColorStop(0, 'rgba(143,225,255,0.07)')
  rang.addColorStop(0.45, 'rgba(58,168,255,0.02)')
  rang.addColorStop(1, 'rgba(255,160,77,0.08)')
  g.fillStyle = rang
  g.fillRect(x0, y0, x1 - x0, y1 - y0)

  // les cloisons entre les colonnes : une nervure double, là où sont les nœuds
  const noeuds = c.modules.filter((mm) => placeDe(mm.id).genre === 'noeud')
  for (const n of noeuds) {
    const nervure = g.createLinearGradient(n.x - 10, 0, n.x + 10, 0)
    nervure.addColorStop(0, 'rgba(0,0,0,0.6)')
    nervure.addColorStop(0.45, 'rgba(70,95,120,0.55)')
    nervure.addColorStop(0.55, 'rgba(30,45,60,0.6)')
    nervure.addColorStop(1, 'rgba(0,0,0,0.6)')
    g.fillStyle = nervure
    g.fillRect(n.x - 10, y0, 20, y1 - y0)
    // ses rivets
    g.fillStyle = 'rgba(150,180,210,0.35)'
    for (let y = y0 + 14; y < y1; y += 22) {
      g.fillRect(n.x - 6, y, 2, 2)
      g.fillRect(n.x + 4, y, 2, 2)
    }
  }

  // les baies : chaque module loge dans un logement sombre, liseré d'acier
  for (const mm of c.modules) {
    const p = placeDe(mm.id)
    if (p.genre !== 'biome' && p.genre !== 'antichambre') continue
    const r = p.genre === 'biome' ? 74 : 82
    g.save()
    g.beginPath()
    g.roundRect(mm.x - r, mm.y - r, 2 * r, 2 * r + 46, 14)
    const fond = g.createRadialGradient(mm.x, mm.y, r * 0.4, mm.x, mm.y, r * 1.4)
    fond.addColorStop(0, 'rgba(2,5,10,0.92)')
    fond.addColorStop(1, 'rgba(6,10,18,0.75)')
    g.fillStyle = fond
    g.fill()
    g.strokeStyle = 'rgba(120,150,180,0.28)'
    g.lineWidth = 1.5
    g.stroke()
    // le bandeau lumineux en haut de la baie, à la teinte de la rangée
    const teinte = p.rangee === 'haut' ? '143,225,255' : p.rangee === 'bas' ? '255,160,77' : p.genre === 'antichambre' ? '159,192,255' : '58,168,255'
    g.fillStyle = `rgba(${teinte},${0.35 + 0.1 * Math.sin(t * 1.5 + mm.x)})`
    g.fillRect(mm.x - r + 18, mm.y - r + 3, 2 * r - 36, 2)
    g.restore()
  }
  g.restore()

  // le profilé du bord : acier épais, une arête claire, une gorge sombre
  g.save()
  silhouette(g)
  g.lineJoin = 'round'
  g.strokeStyle = '#1b2735'
  g.lineWidth = 14
  g.stroke()
  const arete = g.createLinearGradient(0, y0, 0, y1)
  arete.addColorStop(0, '#9db6cf')
  arete.addColorStop(0.5, '#4a6178')
  arete.addColorStop(1, '#2c3c4e')
  g.strokeStyle = arete
  g.lineWidth = 3
  g.stroke()
  silhouette(g, -9)
  g.strokeStyle = 'rgba(0,0,0,0.7)'
  g.lineWidth = 3
  g.stroke()
  g.restore()

  // les feux de bord : des hublots qui s'allument en vague le long de la coque
  for (let x = x0 + 90; x < x1 - 70; x += 46) {
    for (const [y, rgb] of [[y0, '150,225,255'], [y1, '255,190,120']] as const) {
      const a = 0.5 + 0.5 * Math.sin(t * 2 - x * 0.015)
      g.fillStyle = `rgba(${rgb},${0.25 + a * 0.6})`
      g.beginPath()
      g.arc(x, y, 2.2, 0, 6.283)
      g.fill()
    }
  }
  // les deux feux de navigation, rouge à bâbord, vert à tribord, à éclats
  const eclat = (t % 1.6) < 0.12
  for (const [x, y, c2] of [[x1 - 18, y0 + 18, '#ff4a4a'], [x1 - 18, y1 - 18, '#4aff8a']] as const) {
    g.fillStyle = eclat ? c2 : 'rgba(80,80,80,0.6)'
    g.shadowColor = c2
    g.shadowBlur = eclat ? 16 : 0
    g.beginPath()
    g.arc(x, y, 3, 0, 6.283)
    g.fill()
  }
  g.shadowBlur = 0
}
