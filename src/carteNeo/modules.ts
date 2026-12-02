// LES MODULES EUX-MÊMES — des caissons de vaisseau, pas des bulles.
//
// Second retour du concepteur (01/12) : « ce sont les éléments, modules etc.
// eux-mêmes qui doivent rappeler des modules / biomes de vaisseau ; là ce
// sont des bulles qui contiennent du liquide ». La coque autour ne suffisait
// pas : chaque biome était une cuve ronde.
//
// Un biome est désormais un CAISSON PRESSURISÉ vu de côté : sa tôle (celle
// du biome, tempérée ou chaude), ses deux sas latéraux par où arrivent les
// coursives, et une baie qui laisse voir la salle — la cellule du module 2D
// du jeu, éclairée à la lumière de la rangée : givre en haut, eau au sol au
// milieu, vapeur et braises en bas. Un nœud est un SAS rond, l'antichambre
// un caisson plus grand coiffé de machinerie, le hub la cuve du jeu.
//
// Comme pour la coque (vaisseau.ts), aucune pièce n'est redessinée : ce
// sont les rendus de tools/images/coque2d.py (public/assets/coque2d-*.webp).

import type { Rangee } from '../game/carteNeoRegles'
import { cuite, motif } from './cuisson'
import { apercuBiome } from './biomes'

const PIECES = [
  'cellule-neutre',
  'tempere-trappe',
  'chaud-trappe',
  'detail-cuve',
  'detail-aerations',
  'chaud-machinerie',
  'tempere-tole',
  'chaud-tole',
] as const
type Piece = (typeof PIECES)[number]

const images = new Map<Piece, HTMLImageElement>()
export function chargeModules(): void {
  for (const p of PIECES) {
    // une seule fois : la carte et la grille du jeu (grilleJeu.ts) la
    // demandent toutes deux, et une image redemandée repart « pas prête »
    if (images.has(p)) continue
    const im = new Image()
    im.src = `assets/coque2d-${p}.webp`
    images.set(p, im)
  }
}
const prete = (p: Piece): HTMLImageElement | null => {
  const im = images.get(p)
  return im && im.complete && im.naturalWidth ? im : null
}
/** Ce qu'il faut pour peindre un caisson et une trappe est-il arrivé ? */
export const caissonsPrets = (): boolean => (['cellule-neutre', 'tempere-tole', 'chaud-tole', 'tempere-trappe'] as const).every((p) => prete(p) !== null)

let motifs: Partial<Record<'tempere' | 'chaud', CanvasPattern>> = {}
function tole(g: CanvasRenderingContext2D, sorte: 'tempere' | 'chaud'): CanvasPattern | null {
  if (motifs[sorte]) return motifs[sorte]!
  const im = prete(`${sorte}-tole`)
  if (!im) return null
  // plus serrée que la coque : un caisson est une pièce plus fine
  const m = motif(g, im, sorte === 'chaud' ? 0.05 : 0.075)
  motifs = { ...motifs, [sorte]: m }
  return m
}

/** La lumière d'une salle, par rangée : ce que la baie laisse voir. */
const LUMIERE: Record<Rangee | 'anti', { teinte: string; lueur: string; rgb: string }> = {
  haut: { teinte: '#a9dcff', lueur: 'rgba(170,230,255,', rgb: '170,230,255' },
  milieu: { teinte: '#6fb4ff', lueur: 'rgba(80,170,255,', rgb: '80,170,255' },
  bas: { teinte: '#ffaa66', lueur: 'rgba(255,150,70,', rgb: '255,150,70' },
  anti: { teinte: '#b5c4ff', lueur: 'rgba(170,180,255,', rgb: '170,180,255' },
}

function pans(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, p: number): void {
  const a = x - w / 2, b = x + w / 2, c = y - h / 2, d = y + h / 2
  g.beginPath()
  g.moveTo(a + p, c)
  g.lineTo(b - p, c)
  g.lineTo(b, c + p)
  g.lineTo(b, d - p)
  g.lineTo(b - p, d)
  g.lineTo(a + p, d)
  g.lineTo(a, d - p)
  g.lineTo(a, c + p)
  g.closePath()
}

// LA COQUE D'UN CAISSON, cuite : son ombre portée et sa tôle en motif
// coûtaient, repeintes à chaque image pour une douzaine de caissons, plus
// que tout le reste de la carte sur un écran dense (01/12, voir cuisson.ts).
// Ce qui ne bouge pas — l'ombre, la tôle, le volume, le givre du haut — est
// peint une fois par rangée, puis simplement posé.
//
// Il est cuit 25 % PLUS GRAND qu'il ne s'affiche, et réutilisé tant qu'il
// reste assez fin : le zoom au survol (×1,12) ne le recuit donc jamais. Le
// recuire en plein zoom faisait un à-coup (retour du concepteur, 01/12).
//
// PLUSIEURS PALIERS se gardent côte à côte : le jeu peint les mêmes caissons
// sur ses propres toiles (grilleJeu.ts), à d'autres échelles que la carte.
// Avec un seul palier par rangée, chacun aurait recuit celui de l'autre à
// chaque passage de la salle à la carte — l'à-coup, de retour.
const COQUE_MARGE = 30
const PALIERS_GARDES = 4
type Coque = { toile: HTMLCanvasElement; w: number; h: number; palier: number }
const coques = new Map<string, Coque[]>()
function coqueCaisson(g: CanvasRenderingContext2D, rangee: Rangee | 'anti', w: number, h: number, palierMax = Infinity): Coque | null {
  const sorte = rangee === 'bas' ? 'chaud' : 'tempere'
  const tr = g.getTransform()
  const besoin = Math.min(palierMax, Math.max(16, h * Math.hypot(tr.a, tr.b)))
  const cle = `${rangee}|${(w / h).toFixed(3)}`
  const lot = coques.get(cle) ?? []
  // assez fin, et pas démesuré (un redimensionnement de la fenêtre)
  const deja = lot.find((c) => c.palier >= besoin && c.palier <= besoin * 2)
  if (deja) return deja
  const palier = Math.ceil((besoin * 1.25) / 16) * 16
  const motif = tole(g, sorte)
  if (!motif) return null
  const sc = palier / h, M = COQUE_MARGE, pan = h * 0.14
  const toile = document.createElement('canvas')
  toile.width = Math.ceil((w + 2 * M) * sc)
  toile.height = Math.ceil((h + 2 * M) * sc)
  const c = toile.getContext('2d')!
  c.setTransform(sc, 0, 0, sc, (w / 2 + M) * sc, (h / 2 + M) * sc)
  c.save()
  c.shadowColor = 'rgba(0,0,0,0.75)'
  c.shadowBlur = 18 * sc
  c.shadowOffsetY = 6 * sc
  pans(c, 0, 0, w, h, pan)
  c.fillStyle = '#121a24'
  c.fill()
  c.restore()
  c.save()
  pans(c, 0, 0, w, h, pan)
  c.clip()
  c.fillStyle = motif
  c.fillRect(-w / 2, -h / 2, w, h)
  // le volume du cylindre : une arête claire en haut, l'ombre dessous
  const vol = c.createLinearGradient(0, -h / 2, 0, h / 2)
  vol.addColorStop(0, 'rgba(220,235,255,0.22)')
  vol.addColorStop(0.12, 'rgba(220,235,255,0.04)')
  vol.addColorStop(0.7, 'rgba(0,0,0,0.25)')
  vol.addColorStop(1, 'rgba(0,0,0,0.6)')
  c.fillStyle = vol
  c.fillRect(-w / 2, -h / 2, w, h)
  // la rangée du haut est givrée : du blanc sur les arêtes
  if (rangee === 'haut') {
    const givre = c.createLinearGradient(0, -h / 2, 0, -h / 2 + 12)
    givre.addColorStop(0, 'rgba(235,250,255,0.55)')
    givre.addColorStop(1, 'rgba(235,250,255,0)')
    c.fillStyle = givre
    c.fillRect(-w / 2, -h / 2, w, 12)
  }
  c.restore()
  const cq = { toile, w, h, palier }
  lot.push(cq)
  if (lot.length > PALIERS_GARDES) lot.shift()
  coques.set(cle, lot)
  return cq
}

const CELLULE = { calme: 'brightness(1.25)', vive: 'brightness(1.9)', eteinte: 'brightness(0.35) saturate(0.3)' }
const eclatDe = (e: Pick<EtatCaisson, 'vif' | 'eclat'>): number => e.eclat ?? (e.vif ? 1 : 0)

/** TOUT CUIRE D'AVANCE, dès que les pièces sont là : cuire une variante au
 *  premier survol (la cellule fait 1 229 px) coûtait une image entière, un
 *  à-coup au moment précis où l'on zoome. Appelée à chaque image tant que
 *  tout n'est pas prêt ; ensuite, elle ne fait plus rien. */
let prechauffe = false
export function prechauffeModules(): void {
  if (prechauffe) return
  const cel = prete('cellule-neutre'), tt = prete('tempere-trappe'), ct = prete('chaud-trappe'), mach = prete('chaud-machinerie')
  if (!cel || !tt || !ct || !mach) return
  for (const f of Object.values(CELLULE)) cuite(cel, f)
  for (const tr of [tt, ct]) for (const f of ['brightness(0.6)', 'brightness(1.35)']) cuite(tr, f, 256)
  for (const f of ['brightness(1.6)', 'brightness(1.1)']) cuite(tt, f, 256)
  for (const f of ['brightness(0.5)', 'brightness(1.3)']) cuite(mach, f)
  prechauffe = true
}

/** Assombrit un caisson SANS le rendre transparent : un module passé ou hors
 *  d'atteinte s'éteint, mais reste une pièce de métal pleine — on ne voit
 *  pas le ciel au travers (retour du concepteur, 01/12). */
export function voileCaisson(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, force: number): void {
  if (force <= 0) return
  pans(g, x, y, w, h, h * 0.14)
  g.fillStyle = `rgba(5,9,16,${force})`
  g.fill()
}

export interface EtatCaisson {
  /** la salle est-elle éclairée (choix, courant, visé) */
  vif: boolean
  /** la même chose, en fondu de 0 à 1 : la lumière monte et descend en
   *  douceur au survol, au lieu de basculer d'une image à l'autre */
  eclat?: number
  /** déjà traversé : les lumières sont coupées */
  eteint: boolean
  /** on peut y aller : les feux des sas clignotent */
  ouvert: boolean
  /** le code peint au pochoir sur la tôle */
  code: string
  /** LE BIOME QU'ON VOIT PAR LA BAIE (un module de la station) : son vrai
   *  intérieur — la serre, la chaufferie, le cryo — au lieu de la cellule
   *  neutre. Absent : une salle de la mini-carte, qui dit sa mécanique. */
  biome?: string
  /** la finesse à laquelle la tôle se cuit au plus, en pixels de hauteur du
   *  caisson. La toile fine du jeu compte ~9 px par unité : sans plafond, un
   *  caisson qu'on aperçoit à peine au bord de l'écran s'y serait cuit en
   *  ~2 000 × 1 800 px, par rangée */
  palierMax?: number
}

/** UN CAISSON DE BIOME, centré en (x, y), de largeur w et hauteur h. */
export function peintCaisson(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rangee: Rangee | 'anti',
  e: EtatCaisson,
  t: number,
): void {
  const L = LUMIERE[rangee]
  const pan = h * 0.14

  // l'ombre, la caisse, sa tôle et son volume : cuits d'avance
  const cq = coqueCaisson(g, rangee, w, h, e.palierMax)
  if (cq) {
    const r = w / cq.w, M = COQUE_MARGE
    g.drawImage(cq.toile, x - (cq.w / 2 + M) * r, y - (cq.h / 2 + M) * r, (cq.w + 2 * M) * r, (cq.h + 2 * M) * r)
  } else {
    pans(g, x, y, w, h, pan)
    g.fillStyle = '#121a24'
    g.fill()
  }

  g.save()
  pans(g, x, y, w, h, pan)
  g.clip()
  // la lumière de la salle déborde sur la tôle autour de la baie
  if (!e.eteint) {
    const deb = g.createRadialGradient(x, y - h * 0.04, h * 0.2, x, y, w * 0.6)
    deb.addColorStop(0, `${L.lueur}${0.12 + 0.2 * eclatDe(e)})`)
    deb.addColorStop(1, `${L.lueur}0)`)
    g.fillStyle = deb
    g.fillRect(x - w / 2, y - h / 2, w, h)
  }
  // la rangée du bas chauffe : un rougeoiement par en dessous
  if (rangee === 'bas' && !e.eteint) {
    const braise = g.createLinearGradient(0, y + h / 2 - 16, 0, y + h / 2)
    braise.addColorStop(0, 'rgba(255,120,40,0)')
    braise.addColorStop(1, `rgba(255,120,40,${0.3 + 0.1 * Math.sin(t * 3)})`)
    g.fillStyle = braise
    g.fillRect(x - w / 2, y + h / 2 - 16, w, 16)
  }
  g.restore()

  // le profilé de la caisse
  g.save()
  pans(g, x, y, w, h, pan)
  const arete = g.createLinearGradient(0, y - h / 2, 0, y + h / 2)
  arete.addColorStop(0, '#a9c0d6')
  arete.addColorStop(0.5, '#4d6378')
  arete.addColorStop(1, '#25313f')
  g.strokeStyle = arete
  g.lineWidth = 2.5
  g.stroke()
  g.restore()

  // LA BAIE : on voit dans la salle
  const bw = w * 0.62, bh = h * 0.6, bx = x - bw / 2, by = y - h * 0.06 - bh / 2
  peintBaie(g, bx, by, bw, bh, rangee, e, t)

  // LES DEUX SAS, de part et d'autre : c'est par eux qu'arrivent les coursives
  const trappe = prete(rangee === 'bas' ? 'chaud-trappe' : 'tempere-trappe')
  const ts = h * 0.44
  const tc = trappe && cuite(trappe, e.eteint ? 'brightness(0.6)' : 'brightness(1.35)', 256)
  if (tc)
    for (const sx2 of [x - w / 2, x + w / 2]) {
      g.drawImage(tc.toile, sx2 - ts / 2, y - ts / 2, ts, ts)
      // son feu : il clignote quand le sas s'ouvre pour vous
      const feu = e.ouvert ? 0.5 + 0.5 * Math.sin(t * 6) : e.eteint ? 0 : 0.35
      if (feu > 0) {
        g.save()
        g.globalCompositeOperation = 'lighter'
        g.fillStyle = e.ouvert ? `rgba(120,255,190,${feu})` : `${L.lueur}${feu})`
        g.beginPath()
        g.arc(sx2, y - ts / 2 - 3, 2.4, 0, 6.283)
        g.fill()
        g.restore()
      }
    }

  // le bandeau de feux au-dessus de la baie
  for (let i = 0; i < 5; i++) {
    const lx = x - bw / 2 + 6 + (i * (bw - 12)) / 4
    const a = e.eteint ? 0.08 : 0.4 + 0.45 * Math.max(0, Math.sin(t * 2.4 - i * 0.9))
    g.fillStyle = `rgba(${L.rgb},${a})`
    g.fillRect(lx - 3, y - h / 2 + 5, 6, 2)
  }
  // les aérations, en bas à gauche, et le code au pochoir, en bas à droite
  const aer = prete('detail-aerations')
  if (aer) {
    g.save()
    g.globalAlpha *= 0.85
    g.drawImage(aer, x - w / 2 + pan * 0.9, y + h / 2 - h * 0.24, h * 0.22, h * 0.19)
    g.restore()
  }
  g.save()
  g.font = '600 9px "IBM Plex Mono", monospace'
  g.textAlign = 'right'
  g.fillStyle = e.eteint ? 'rgba(200,210,220,0.25)' : 'rgba(225,235,245,0.6)'
  g.fillText(e.code, x + w / 2 - pan * 0.9, y + h / 2 - 7)
  g.restore()
}

/** LA BAIE D'UN CAISSON : ce qu'on voit dans la salle — l'aperçu du biome,
 *  ou la cellule neutre à la teinte de sa rangée, sa lampe, sa vie (givre,
 *  eau, braises), le reflet de la vitre et son cadre. Sortie de peintCaisson
 *  pour que la case d'une salle de la mini-carte (module.ts, peintCaseSalle)
 *  montre la MÊME salle dans un contenant à elle. */
export function peintBaie(
  g: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  rangee: Rangee | 'anti',
  e: Pick<EtatCaisson, 'vif' | 'eclat' | 'eteint' | 'biome'>,
  t: number,
): void {
  const L = LUMIERE[rangee]
  const x = bx + bw / 2
  g.save()
  g.beginPath()
  g.roundRect(bx, by, bw, bh, 5)
  g.clip()
  const cel = prete('cellule-neutre')
  // L'APERÇU DU BIOME (biomes.ts) : déjà à sa teinte et à ses trois éclats,
  // cuits d'avance — tant qu'il n'est pas prêt, la cellule neutre tient la place
  const vue = e.biome ? (e2: 'calme' | 'vif' | 'eteint') => apercuBiome(e.biome!, e2) : null
  const duBiome = !!vue?.('calme')
  if (duBiome) {
    if (e.eteint) g.drawImage(vue!('eteint')!, bx, by, bw, bh)
    else {
      const k = eclatDe(e)
      if (k < 1) g.drawImage(vue!('calme')!, bx, by, bw, bh)
      if (k > 0.01) {
        const a = g.globalAlpha
        g.globalAlpha = a * k
        g.drawImage(vue!('vif')!, bx, by, bw, bh)
        g.globalAlpha = a
      }
    }
  } else if (cel) {
    // la cellule cadrée sur son intérieur (l'image porte son propre cadre) ;
    // allumée, la version vive se pose par-dessus en fondu
    const pose = (filtre: string): void => {
      const c = cuite(cel, filtre)
      const sx = c.toile.width * 0.06, sy = c.toile.height * 0.08
      g.drawImage(c.toile, sx, sy, c.toile.width - 2 * sx, c.toile.height - 2 * sy, bx, by, bw, bh)
    }
    if (e.eteint) pose(CELLULE.eteinte)
    else {
      const k = eclatDe(e)
      if (k < 1) pose(CELLULE.calme)
      if (k > 0.01) {
        const a = g.globalAlpha
        g.globalAlpha = a * k
        pose(CELLULE.vive)
        g.globalAlpha = a
      }
    }
  } else {
    g.fillStyle = '#0b1420'
    g.fillRect(bx, by, bw, bh)
  }
  if (!e.eteint) {
    // la teinte de la salle — l'aperçu d'un biome porte déjà la sienne
    if (!duBiome) {
      g.globalCompositeOperation = 'multiply'
      g.fillStyle = L.teinte
      g.fillRect(bx, by, bw, bh)
    }
    g.globalCompositeOperation = 'screen'
    const lampe = g.createRadialGradient(x, by, 2, x, by + bh * 0.4, bw * 0.7)
    lampe.addColorStop(0, `${L.lueur}${0.25 + 0.3 * eclatDe(e)})`)
    lampe.addColorStop(1, `${L.lueur}0)`)
    g.fillStyle = lampe
    g.fillRect(bx, by, bw, bh)
    g.globalCompositeOperation = 'source-over'
    peintSalle(g, rangee, bx, by, bw, bh, t + x * 0.01, e.vif)
  }
  // le reflet de la vitre
  const reflet = g.createLinearGradient(bx, by, bx + bw * 0.6, by + bh)
  reflet.addColorStop(0, 'rgba(255,255,255,0.16)')
  reflet.addColorStop(0.35, 'rgba(255,255,255,0.03)')
  reflet.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = reflet
  g.fillRect(bx, by, bw, bh)
  g.restore()
  // son cadre
  g.save()
  g.beginPath()
  g.roundRect(bx, by, bw, bh, 5)
  g.strokeStyle = '#0a0f16'
  g.lineWidth = 4
  g.stroke()
  g.strokeStyle = 'rgba(170,195,220,0.45)'
  g.lineWidth = 1
  g.stroke()
  g.restore()
}

/** Ce qui se passe dans la salle, derrière la vitre. */
function peintSalle(g: CanvasRenderingContext2D, r: Rangee | 'anti', x: number, y: number, w: number, h: number, t: number, vif: boolean): void {
  g.save()
  if (r === 'haut') {
    // du givre sur la vitre, et des cristaux qui tombent
    const v = g.createRadialGradient(x + w / 2, y + h / 2, h * 0.3, x + w / 2, y + h / 2, w * 0.62)
    v.addColorStop(0, 'rgba(230,248,255,0)')
    v.addColorStop(1, 'rgba(230,248,255,0.5)')
    g.fillStyle = v
    g.fillRect(x, y, w, h)
    g.fillStyle = 'rgba(240,252,255,0.85)'
    for (let k = 0; k < 9; k++) {
      const u = (t * 0.12 + k * 0.137) % 1
      g.fillRect(x + ((k * 0.31 + Math.sin(t + k) * 0.03) % 1) * w, y + u * h, 1.4, 1.4)
    }
  } else if (r === 'milieu') {
    // l'eau au sol de la salle : on y voit le liquide, pas une bulle
    const surface = y + h * 0.74
    g.beginPath()
    g.moveTo(x, y + h)
    for (let i = 0; i <= 16; i++) g.lineTo(x + (w * i) / 16, surface + Math.sin(i * 0.9 + t * 1.6) * 1.6)
    g.lineTo(x + w, y + h)
    g.closePath()
    const eau = g.createLinearGradient(0, surface, 0, y + h)
    eau.addColorStop(0, `rgba(170,225,255,${vif ? 0.95 : 0.7})`)
    eau.addColorStop(0.2, 'rgba(60,160,255,0.75)')
    eau.addColorStop(1, 'rgba(10,50,120,0.85)')
    g.fillStyle = eau
    g.fill()
  } else if (r === 'bas') {
    // la vapeur qui monte, et des braises
    g.globalCompositeOperation = 'screen'
    for (let k = 0; k < 4; k++) {
      const u = (t * 0.18 + k * 0.25) % 1
      g.fillStyle = `rgba(255,210,170,${0.22 * (1 - u)})`
      g.beginPath()
      g.ellipse(x + w * (0.2 + 0.2 * k), y + h - u * h, 10 + u * 10, 5 + u * 4, 0, 0, 6.283)
      g.fill()
    }
    g.fillStyle = 'rgba(255,170,80,0.9)'
    for (let k = 0; k < 6; k++) {
      const u = (t * 0.4 + k * 0.17) % 1
      g.fillRect(x + w * ((k * 0.37) % 1), y + h - u * h, 1.5, 1.5)
    }
  } else {
    // l'antichambre : les trois lumières s'y mêlent et tournent
    g.globalCompositeOperation = 'screen'
    const cg = g.createConicGradient(t * 0.5, x + w / 2, y + h / 2)
    cg.addColorStop(0, 'rgba(143,225,255,0.35)')
    cg.addColorStop(0.33, 'rgba(58,168,255,0.35)')
    cg.addColorStop(0.66, 'rgba(255,160,77,0.35)')
    cg.addColorStop(1, 'rgba(143,225,255,0.35)')
    g.fillStyle = cg
    g.fillRect(x, y, w, h)
  }
  g.restore()
}

/** L'ANTICHAMBRE : un caisson plus grand, coiffé de sa machinerie. */
export function peintAntichambre(g: CanvasRenderingContext2D, x: number, y: number, s: number, e: EtatCaisson, t: number): void {
  const mach = prete('chaud-machinerie')
  if (mach) {
    const w = 130 * s, h = (w * mach.naturalHeight) / mach.naturalWidth
    g.drawImage(cuite(mach, e.eteint ? 'brightness(0.5)' : 'brightness(1.3)').toile, x - w / 2, y - 66 * s - h + 6, w, h)
  }
  peintCaisson(g, x, y, 168 * s, 132 * s, 'anti', e, t)
}

/** UN NŒUD : un sas rond, la trappe du jeu. Sa roue tourne quand il s'ouvre. */
export function peintSas(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, vif: boolean, tourne: boolean, flou = 1): void {
  const trappe = prete('tempere-trappe')
  g.save()
  g.shadowColor = 'rgba(0,0,0,0.7)'
  g.shadowBlur = 10 * flou
  g.translate(x, y)
  if (tourne) g.rotate(Math.sin(t * 1.5) * 0.4)
  if (trappe) g.drawImage(cuite(trappe, vif ? 'brightness(1.6)' : 'brightness(1.1)', 256).toile, -r, -r, 2 * r, 2 * r)
  else {
    g.fillStyle = '#1b2735'
    g.beginPath()
    g.arc(0, 0, r, 0, 6.283)
    g.fill()
  }
  g.restore()
}

/** LE HUB : la cuve du jeu, dressée, à la teinte du volume. */
export function peintCuveHub(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, vif: boolean): void {
  const cuve = prete('detail-cuve')
  g.save()
  g.translate(x, y)
  g.rotate(-Math.PI / 2)
  g.shadowColor = 'rgba(0,0,0,0.7)'
  g.shadowBlur = 16
  if (cuve) {
    // sa lueur qui respire : la pièce cuite à deux éclats, la plus vive
    // posée par-dessus selon le souffle — un filtre recalculé à chaque
    // image coûtait plus que tout le reste de la carte
    const base = vif ? 1.45 : 1.2
    g.drawImage(cuite(cuve, `brightness(${base - 0.08})`).toile, -h / 2, -w / 2, h, w)
    g.shadowBlur = 0
    g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.4)
    g.drawImage(cuite(cuve, `brightness(${base + 0.08})`).toile, -h / 2, -w / 2, h, w)
    g.globalAlpha = 1
  }
  g.shadowBlur = 0
  // le vert de la pièce devient le turquoise du volume — sur le verre
  // seulement : teinter toute l'image aurait viré l'acier au violet
  g.beginPath()
  g.rect(-h * 0.3, -w * 0.2, h * 0.6, w * 0.4)
  g.clip()
  g.globalCompositeOperation = 'color'
  g.fillStyle = '#3fd6e0'
  g.fillRect(-h / 2, -w / 2, h, w)
  g.restore()
}
