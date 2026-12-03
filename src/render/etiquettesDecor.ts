// LES ÉTIQUETTES DANS LE DÉCOR (essai du 03/12, derrière ?etiquettes=…).
//
// Le constat de JuC137 : les étiquettes « ne font pas partie du décor, on
// passe dessous, elles paraissent flotter ». Elles étaient en effet du HTML
// posé PAR-DESSUS la toile : taille de lecture fixe quel que soit le zoom,
// et le volume glissait sous les lettres. Les indices du générateur se
// disaient pourtant « peints au sol » — ils ne l'avaient jamais été.
//
// Ici, une étiquette devient une PIÈCE DU DÉCOR : un quad du monde, peint
// une fois dans une petite toile, dessiné par la passe des décalques. Elle
// grandit et rapetisse avec la carte, suit le dessus du mur quand le relief
// est allumé, et l'eau passe DEVANT (le champ de fluide l'efface, comme une
// vanne peinte). Deux manières de la poser, à départager à l'œil :
//
//   - « peint » : un marquage au pochoir, à même la paroi ou le sol, usé ;
//   - « plaque » : une plaque de tôle vissée sur la paroi qu'elle nomme.
//
// Ce fichier tient la PLACE (pur, testé) et la PEINTURE (toile 2D).

import type { ObstacleBox, WorldLabel, ZoneDef } from '../game/level'
import {
  MAT_BAIE,
  MAT_CHAUD,
  MAT_EXIT,
  MAT_FROID,
  MAT_GRILLE,
  MAT_HYDROPHILE,
  MAT_HYDROPHOBE,
  MAT_MEMBRANE,
  MAT_RIDEAU,
  MAT_VIDE,
  MAT_WALL,
} from '../game/level'

/** Un rectangle du monde : une pièce, une éponge — ce qu'un marquage au sol
 *  ne doit pas chevaucher (il passerait DESSOUS, à moitié caché). */
export interface RectMonde {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

function gonfleRect(r: RectMonde, m: number): RectMonde {
  return { minX: r.minX - m, minY: r.minY - m, maxX: r.maxX + m, maxY: r.maxY + m }
}

export type StyleEtiquette = 'html' | 'peint' | 'plaque' | 'givre'

/** Le style demandé par l'adresse : `?etiquettes=peint`, `=plaque`,
 *  `=givre` ou `=html`. Sans paramètre : null, le jeu choisit (le givre au
 *  hub, voir styleDeSalle). */
export function styleEtiquettesDepuis(recherche: string): StyleEtiquette | null {
  const v = new URLSearchParams(recherche).get('etiquettes')
  return v === 'peint' || v === 'plaque' || v === 'givre' || v === 'html' ? v : null
}

/** LE STYLE D'UNE SALLE. Piste B, retenue par JuC137 le 03/12 pour le hub :
 *  le nom s'écrit en givre sur ce que le volume touche, puis s'efface. Les
 *  tableaux gardent leurs étiquettes en attendant sa décision. L'adresse
 *  prime, pour essayer un style partout. */
export function styleDeSalle(demande: StyleEtiquette | null, auHub: boolean): StyleEtiquette {
  return demande ?? (auHub ? 'givre' : 'html')
}

/** Où se pose l'étiquette, en unités du monde (y vers le HAUT). */
export interface PlaceEtiquette {
  cx: number
  cy: number
  /** la longueur offerte au texte, le long de sa ligne */
  longueur: number
  /** l'épaisseur offerte, en travers de la ligne */
  epaisseur: number
  /** vrai : le texte se lit de bas en haut, le long d'un mur dressé */
  vertical: boolean
  /** paroi : sur le dessus d'une pièce ; sol : à même le plancher */
  support: 'paroi' | 'sol'
  /** la pièce qui la porte (paroi) : c'est elle que le volume doit toucher */
  appui?: RectMonde
}

// Les matières qu'une étiquette de ce ton NOMME : c'est sur l'une d'elles
// qu'elle doit se poser, pas sur le mur voisin.
const MATIERES_DU_TON: Record<WorldLabel['tone'], number[]> = {
  mur: [MAT_WALL],
  phile: [MAT_HYDROPHILE, MAT_MEMBRANE],
  phobe: [MAT_HYDROPHOBE],
  eponge: [],
  froid: [MAT_FROID, MAT_RIDEAU],
  chaud: [MAT_CHAUD],
  grille: [MAT_GRILLE],
  sas: [],
}

// Ce qui ne porte pas d'inscription : le vide, la verrière, la bouche du sas
const SANS_SUPPORT = new Set([MAT_VIDE, MAT_BAIE, MAT_EXIT])

/** Jusqu'où une étiquette posée dans le vide va chercher la pièce qu'elle
 *  nomme (unités du monde). Au-delà, elle se peint au sol, où elle est. */
export const PORTEE_ACCROCHE = 160
/** En dessous de cette épaisseur, une pièce est trop fine pour porter un
 *  texte qu'on lise : le marquage descend au sol. */
const EPAISSEUR_MIN = 22

function droite(b: ObstacleBox): boolean {
  return !b.angle && !b.forme
}

function distanceBoite(b: ObstacleBox, x: number, y: number): number {
  const dx = Math.max(b.minX - x, 0, x - b.maxX)
  const dy = Math.max(b.minY - y, 0, y - b.maxY)
  return Math.hypot(dx, dy)
}

/** La place d'une étiquette : sur la pièce qui la porte (ou qu'elle nomme,
 *  à portée), sinon au sol à l'endroit même. Pur : ni DOM ni GL. */
export function placeEtiquette(
  l: Pick<WorldLabel, 'x' | 'y' | 'tone'>,
  boxes: readonly ObstacleBox[],
): PlaceEtiquette {
  // le SAS ne nomme pas une paroi : c'est un marquage de seuil, au sol
  if (l.tone !== 'sas') {
    const nommees = MATIERES_DU_TON[l.tone]
    let choisie: ObstacleBox | null = null
    let meilleure = Infinity
    for (const b of boxes) {
      if (SANS_SUPPORT.has(b.material) || !droite(b)) continue
      const w = b.maxX - b.minX
      const h = b.maxY - b.minY
      if (Math.min(w, h) < EPAISSEUR_MIN) continue
      const d = distanceBoite(b, l.x, l.y)
      // dedans : la pièce qui la porte, quelle qu'elle soit ; dehors : seule
      // une pièce de la matière nommée l'attire (un mur voisin n'est pas
      // l'« hydrophobe » qu'annonce le texte)
      const nomme = nommees.includes(b.material)
      if (d > 0 && (!nomme || d > PORTEE_ACCROCHE)) continue
      const cle = d + (nomme ? 0 : 0.5)
      if (cle < meilleure) {
        meilleure = cle
        choisie = b
      }
    }
    if (choisie) {
      const b = choisie
      const w = b.maxX - b.minX
      const h = b.maxY - b.minY
      const vertical = h > w * 1.15
      const epaisseur = (vertical ? w : h) * 0.78
      // le long de la pièce, le texte se pose au plus près du point voulu —
      // une longue cloison ne se fait pas barrer d'un bout à l'autre — en
      // gardant au moins 300 unités de lecture, ou la pièce entière
      const [a0, a1] = vertical ? [b.minY, b.maxY] : [b.minX, b.maxX]
      const voulu = vertical ? l.y : l.x
      const demi = Math.min((a1 - a0) / 2, 300)
      const centre = Math.min(Math.max(voulu, a0 + demi), a1 - demi)
      const longueur = Math.min(centre - a0, a1 - centre) * 2 * 0.88
      const cx = vertical ? (b.minX + b.maxX) / 2 : centre
      const cy = vertical ? centre : (b.minY + b.maxY) / 2
      return { cx, cy, longueur, epaisseur, vertical, support: 'paroi', appui: { minX: b.minX, minY: b.minY, maxX: b.maxX, maxY: b.maxY } }
    }
  }
  return { cx: l.x, cy: l.y, longueur: 560, epaisseur: 34, vertical: false, support: 'sol' }
}

/** Une zone d'état s'écrit au sol, en haut de son emprise, comme avant. */
export function placeZone(z: ZoneDef): PlaceEtiquette {
  return {
    cx: (z.minX + z.maxX) / 2,
    cy: z.maxY - 40,
    longueur: Math.max(120, (z.maxX - z.minX) * 0.9),
    epaisseur: 26,
    vertical: false,
    support: 'sol',
  }
}

// ---- LA PEINTURE ----------------------------------------------------------

/** Les couleurs des tons, celles de la légende (index.html, .wl-*). */
export const COULEUR_TON: Record<WorldLabel['tone'] | 'zone', string> = {
  mur: '#7f92a3',
  phile: '#4fc4cf',
  phobe: '#b48ad8',
  eponge: '#d0b26a',
  froid: '#b3dcf8',
  chaud: '#ff9c5b',
  grille: '#8fb3cc',
  sas: '#7fd6a0',
  zone: '#8fb3cc',
}

/** Une étiquette peinte : sa toile et le quad du monde qu'elle couvre. */
export interface EtiquettePeinte {
  toile: HTMLCanvasElement
  cx: number
  cy: number
  /** taille du quad dans le monde, AVANT rotation (le long de la ligne × en travers) */
  long: number
  large: number
  vertical: boolean
  support: 'paroi' | 'sol'
  /** où le volume doit passer pour la faire apparaître (style givre) */
  contact: RectMonde
  /** style givre : la part écrite (0..1, le long du texte) et l'opacité ;
   *  absents, l'étiquette est là, entière */
  ecrit?: number
  alpha?: number
}

// Pixels de toile par unité du monde : assez pour rester net au zoom fort
// (les lettres font ~20 unités, ~60 px de haut à 3 px/unité)
const DENSITE = 3

/** La couleur `hex` rapprochée du blanc de `t` (0..1). */
export function eclaircit(hex: string, t: number): string {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * t))
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`
}

/** Un bruit déterministe, pour l'usure : la même étiquette s'use pareil. */
function hache(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Peint une étiquette dans le style voulu. `texte` peut avoir plusieurs
 *  lignes ; « SUR-TITRE|TITRE » donne un sur-titre en petit. */
export function peintEtiquette(
  texte: string,
  couleur: string,
  place: PlaceEtiquette,
  style: 'peint' | 'plaque' | 'givre',
  graine: number,
): EtiquettePeinte | null {
  const brut = texte.trim()
  if (!brut) return null
  const [sur, titre] = brut.includes('|') ? brut.split('|') : ['', brut]
  const lignes = titre.split('\n').map((s) => s.trim()).filter(Boolean)
  if (lignes.length === 0) return null
  const lignesSur = sur ? sur.split('\n').map((s) => s.trim()).filter(Boolean) : []

  // mesure à une taille de référence, puis on met à l'échelle du support
  const mesure = document.createElement('canvas').getContext('2d')!
  const REF = 100
  const police = (px: number): string => `${px}px Michroma, 'Arial Black', sans-serif`
  const policeSur = (px: number): string => `${px}px 'IBM Plex Mono', ui-monospace, monospace`
  mesure.font = police(REF)
  const espace = REF * (style === 'plaque' ? 0.12 : 0.16)
  const largeurLigne = (s: string): number => mesure.measureText(s).width + espace * Math.max(0, s.length - 1)
  let largeurRef = Math.max(...lignes.map(largeurLigne))
  mesure.font = policeSur(REF * 0.42)
  for (const s of lignesSur) largeurRef = Math.max(largeurRef, mesure.measureText(s).width + REF * 0.42 * 0.3 * s.length)
  const interligne = 1.32
  const hauteurRef = REF * interligne * lignes.length + (lignesSur.length ? REF * 0.6 * lignesSur.length : 0)

  // la marge de la plaque (tôle autour du texte) ; le pochoir n'en a presque pas
  // (le givre garde de la place pour son halo)
  const margeRef = style === 'plaque' ? REF * 0.55 : style === 'givre' ? REF * 0.45 : REF * 0.25
  const totalW = largeurRef + margeRef * 2
  const totalH = hauteurRef + margeRef * (style === 'plaque' ? 1.6 : 1.0)
  // la hauteur de lettre visée : le sol a une taille fixe, la paroi s'adapte
  // le GIVRE s'écrit plus gros (JuC137, 03/12 : « un peu plus grosse la
  // police ») : il ne reste que quelques secondes, il a le droit de déborder
  // un peu de la pièce qui le porte, en travers
  const g1 = style === 'givre' ? 1.5 : 1
  const k = Math.min(
    // en LONGUEUR il ne déborde pas : le bout du mot tombait au sol, sous
    // l'eau qui touche la pièce, et s'effaçait (« YDROPHILE »)
    place.longueur / totalW,
    (place.epaisseur * g1) / totalH,
    ((place.support === 'sol' ? 24 : 28) * g1) / REF,
  )
  if (!(k > 0)) return null
  const long = totalW * k
  const large = totalH * k

  const toile = document.createElement('canvas')
  const pxParRef = k * DENSITE
  toile.width = Math.max(8, Math.min(2048, Math.ceil(totalW * pxParRef)))
  toile.height = Math.max(8, Math.min(1024, Math.ceil(totalH * pxParRef)))
  const g = toile.getContext('2d')!
  const s = toile.width / totalW // px de toile par unité de référence
  g.scale(s, s)
  g.textBaseline = 'middle'

  if (style === 'plaque') {
    // LA TÔLE : un rectangle sombre à peine bleuté, un biseau clair en haut,
    // sombre en bas, quatre vis aux coins — un objet monté, pas un texte
    const r = REF * 0.12
    const trace = (x: number, y: number, w: number, h: number, rr: number): void => {
      g.beginPath()
      g.moveTo(x + rr, y)
      g.arcTo(x + w, y, x + w, y + h, rr)
      g.arcTo(x + w, y + h, x, y + h, rr)
      g.arcTo(x, y + h, x, y, rr)
      g.arcTo(x, y, x + w, y, rr)
      g.closePath()
    }
    const inset = REF * 0.04
    trace(inset, inset, totalW - inset * 2, totalH - inset * 2, r)
    const fond = g.createLinearGradient(0, 0, 0, totalH)
    fond.addColorStop(0, '#2b3947')
    fond.addColorStop(1, '#141d27')
    g.fillStyle = fond
    g.fill()
    // l'ombre portée sur la paroi, sous la plaque (côté bas-droit)
    g.lineWidth = REF * 0.06
    g.strokeStyle = 'rgba(0,0,0,0.55)'
    g.stroke()
    trace(inset * 2.6, inset * 2.6, totalW - inset * 5.2, totalH - inset * 5.2, r * 0.8)
    g.lineWidth = REF * 0.035
    g.strokeStyle = 'rgba(190,215,235,0.22)'
    g.stroke()
    // le liseré du ton, fin, en dedans — le code couleur de la légende
    trace(margeRef * 0.45, margeRef * 0.45, totalW - margeRef * 0.9, totalH - margeRef * 0.9, r * 0.5)
    g.lineWidth = REF * 0.03
    g.strokeStyle = couleur
    g.globalAlpha = 0.55
    g.stroke()
    g.globalAlpha = 1
    // les vis
    const vis = (x: number, y: number): void => {
      g.beginPath()
      g.arc(x, y, REF * 0.075, 0, Math.PI * 2)
      g.fillStyle = '#8b9aa8'
      g.fill()
      g.beginPath()
      g.moveTo(x - REF * 0.05, y)
      g.lineTo(x + REF * 0.05, y)
      g.lineWidth = REF * 0.025
      g.strokeStyle = '#2a333d'
      g.stroke()
    }
    const v = margeRef * 0.24
    vis(v, v)
    vis(totalW - v, v)
    vis(v, totalH - v)
    vis(totalW - v, totalH - v)
  }

  // LE TEXTE : lettre par lettre (l'espacement des lettres n'est pas sûr
  // partout dans une toile), centré
  const ecrit = (ligne: string, cy: number, fonte: string, esp: number): void => {
    g.font = fonte
    const larg = g.measureText(ligne).width + esp * Math.max(0, ligne.length - 1)
    let x = (totalW - larg) / 2
    for (const ch of ligne) {
      g.fillText(ch, x, cy)
      x += g.measureText(ch).width + esp
    }
  }
  let y = (totalH - hauteurRef) / 2
  if (lignesSur.length) {
    g.fillStyle = style === 'plaque' ? 'rgba(200,215,228,0.6)' : style === 'givre' ? eclaircit(couleur, 0.6) : couleur
    g.globalAlpha = style === 'plaque' ? 1 : 0.75
    for (const ligne of lignesSur) {
      ecrit(ligne, y + REF * 0.3, policeSur(REF * 0.42), REF * 0.42 * 0.3)
      y += REF * 0.6
    }
    g.globalAlpha = 1
  }
  // la peinture est plus claire que le code couleur : posée sur une pièce
  // de la MÊME teinte (l'hydrophobe violet), le mot violet s'y perdait
  g.fillStyle = style === 'peint' ? eclaircit(couleur, 0.45) : style === 'givre' ? eclaircit(couleur, 0.82) : couleur
  if (style === 'givre') {
    // LE GIVRE : des lettres presque blanches, cernées d'un halo à la
    // couleur de la matière — la buée qui gèle au contact du volume
    g.shadowColor = couleur
    g.shadowBlur = REF * 0.32
  } else if (style === 'plaque') {
    // rétroéclairé : un halo serré de la couleur du ton
    g.shadowColor = couleur
    g.shadowBlur = REF * 0.18
  }
  for (const ligne of lignes) {
    ecrit(ligne, y + (REF * interligne) / 2, police(REF), espace)
    // le givre repasse : le halo d'un seul passage était trop pâle
    if (style === 'givre') ecrit(ligne, y + (REF * interligne) / 2, police(REF), espace)
    y += REF * interligne
  }
  g.shadowBlur = 0
  if (style === 'givre') {
    // le trait de givre sous ce qui est écrit (le même que la phrase de
    // l'orbe d'éveil : une seule écriture pour ce que le volume « lit »)
    g.fillStyle = eclaircit(couleur, 0.5)
    g.globalAlpha = 0.6
    g.fillRect(margeRef * 0.6, totalH - margeRef * 0.55, totalW - margeRef * 1.2, REF * 0.045)
    g.globalAlpha = 1
  }

  if (style === 'peint') {
    // L'USURE DU POCHOIR : la peinture manque par plaques et par grains —
    // des traces de passage, plus marquées au sol, où l'on roule dessus
    g.globalCompositeOperation = 'destination-out'
    // l'usure se règle sur la taille des lettres : sur un petit mot, les
    // mêmes grains mangeaient le texte entier
    const usure = (place.support === 'sol' ? 1 : 0.6) * Math.min(1, k / 0.2)
    const n = Math.round(((totalW * totalH) / (REF * REF)) * 26 * usure)
    for (let i = 0; i < n; i++) {
      const x = hache(graine + i * 3.1) * totalW
      const yy = hache(graine + i * 7.7) * totalH
      const rr = REF * (0.015 + hache(graine + i * 1.3) ** 3 * 0.09)
      g.globalAlpha = 0.35 + hache(graine + i * 5.3) * 0.65
      g.beginPath()
      g.arc(x, yy, rr, 0, Math.PI * 2)
      g.fill()
    }
    // une rayure, deux au plus : le frottement d'une caisse traînée
    g.lineCap = 'round'
    for (let i = 0; i < 2; i++) {
      const y0 = hache(graine + 40 + i) * totalH
      g.globalAlpha = 0.5
      g.lineWidth = REF * 0.05
      g.beginPath()
      g.moveTo(0, y0)
      g.lineTo(totalW, y0 + (hache(graine + 50 + i) - 0.5) * totalH * 0.6)
      g.stroke()
    }
    g.globalCompositeOperation = 'source-over'
    g.globalAlpha = 1
    // au sol, deux filets de marquage encadrent le mot
    if (place.support === 'sol') {
      g.fillStyle = couleur
      g.globalAlpha = 0.55
      const ep = REF * 0.07
      g.fillRect(margeRef * 0.4, REF * 0.06, totalW - margeRef * 0.8, ep)
      g.fillRect(margeRef * 0.4, totalH - REF * 0.06 - ep, totalW - margeRef * 0.8, ep)
      g.globalAlpha = 1
    }
  }

  // la zone de contact : la pièce qui la porte, à un souffle près ; au sol,
  // les abords du marquage (le volume s'approche, il ne roule pas dessus)
  const hw = (place.vertical ? large : long) / 2
  const hh = (place.vertical ? long : large) / 2
  const contact = place.appui
    ? gonfleRect(place.appui, MARGE_CONTACT)
    : gonfleRect({ minX: place.cx - hw, minY: place.cy - hh, maxX: place.cx + hw, maxY: place.cy + hh }, PORTEE_SOL)
  const e: EtiquettePeinte = { toile, cx: place.cx, cy: place.cy, long, large, vertical: place.vertical, support: place.support, contact }
  if (style === 'givre') {
    e.ecrit = 0
    e.alpha = 0
  }
  return e
}


/** Le marquage AU SOL qui chevauche une pièce ou une éponge glisse à côté :
 *  « ÉPONGE », posé sur l'éponge même, se lisait « ÉP…GE ». On essaie des
 *  décalages de plus en plus grands (en x d'abord : le texte est couché),
 *  et l'on garde le premier libre ; rien de libre à 240 unités : il reste. */
export function degageAuSol(
  e: { cx: number; cy: number; long: number; large: number; vertical: boolean; support: 'paroi' | 'sol' },
  obstacles: readonly RectMonde[],
): { cx: number; cy: number } {
  if (e.support !== 'sol') return { cx: e.cx, cy: e.cy }
  const hw = (e.vertical ? e.large : e.long) / 2 + 6
  const hh = (e.vertical ? e.long : e.large) / 2 + 6
  const libre = (x: number, y: number): boolean =>
    !obstacles.some((o) => x + hw > o.minX && x - hw < o.maxX && y + hh > o.minY && y - hh < o.maxY)
  if (libre(e.cx, e.cy)) return { cx: e.cx, cy: e.cy }
  for (let d = 20; d <= 240; d += 20)
    for (const [dx, dy] of [
      [d, 0],
      [-d, 0],
      [0, -d],
      [0, d],
    ])
      if (libre(e.cx + dx, e.cy + dy)) return { cx: e.cx + dx, cy: e.cy + dy }
  return { cx: e.cx, cy: e.cy }
}

// ---- LE GIVRE QUI S'ÉCRIT (piste B) ------------------------------------------

/** À quelle distance d'une pièce une goutte du volume compte comme un
 *  contact (unités du monde : le rayon d'une particule et un peu d'air). */
export const MARGE_CONTACT = 26
/** Au sol, le marquage s'écrit quand le volume passe à cette distance. */
export const PORTEE_SOL = 170
/** Le temps d'écrire le mot entier, celui qu'il reste après le dernier
 *  contact, et celui qu'il met à s'effacer (secondes). */
export const GIVRE_ECRITURE = 0.9
export const GIVRE_TENUE = 2.2
export const GIVRE_FONTE = 1.4

/** Où en est le givre d'une étiquette. `depuis` : secondes depuis le dernier
 *  contact (Infinity : jamais touchée). */
export interface EtatGivre {
  ecrit: number
  alpha: number
  depuis: number
}

/** Un pas du givre : au contact il s'écrit lettre à lettre et brille ; sans
 *  contact il TIENT un moment, puis fond. Fondu entièrement, il se réécrira
 *  depuis la première lettre au contact suivant — chaque contact est une
 *  lecture, pas une étiquette qu'on rallume. Pur. */
export function pasGivre(e: EtatGivre, touche: boolean, dt: number): EtatGivre {
  const depuis = touche ? 0 : e.depuis + dt
  if (touche || depuis < GIVRE_TENUE) {
    const ecrit = touche || e.ecrit > 0 ? Math.min(1, e.ecrit + dt / GIVRE_ECRITURE) : 0
    return { ecrit, alpha: ecrit > 0 ? 1 : 0, depuis }
  }
  const alpha = Math.max(0, e.alpha - dt / GIVRE_FONTE)
  return { ecrit: alpha > 0 ? e.ecrit : 0, alpha, depuis }
}

/** Une goutte du volume est-elle dans ce rectangle ? On regarde une goutte
 *  sur `pas` : quelques centaines suffisent, le volume est d'un tenant. */
export function volumeDans(
  r: RectMonde,
  posX: ArrayLike<number>,
  posY: ArrayLike<number>,
  n: number,
  estVolume: (i: number) => boolean,
  pas = 3,
): boolean {
  for (let i = 0; i < n; i += pas) {
    const x = posX[i]
    const y = posY[i]
    if (x >= r.minX && x <= r.maxX && y >= r.minY && y <= r.maxY && estVolume(i)) return true
  }
  return false
}
