// LE PINCEAU DE PAROIS (05/12). Demandé par JuC137 : un pinceau pour
// construire des parois, « surtout pour faire des formes originales » —
// libres, organiques, qu'aucun rectangle ni moule ne donne. Deux exigences :
//   • le rendu doit être PROPRE : ce qu'on a tracé à peu près droit ressort
//     vraiment droit (une main, une souris ou un stick tremblent toujours) ;
//   • la limite de 159 blocs par tableau : un trait ne doit pas semer des
//     dizaines de pièces. La gomme a déjà appris cette leçon (575 / 159 en
//     quelques coups, puis 214 / 159 en surchauffeur) ; on reprend donc ses
//     briques telles quelles — le trait se lit en convexes (gomme.ts), la
//     matière qui en sort se redit d'un coup en rectangles et coins qui
//     peuvent se chevaucher (decoupe.ts, couverture).
//
// Le moteur ne connaît pas de « forme libre » : une paroi peinte est faite
// des pièces qu'il connaît déjà (rectangles et coins), à l'angle 0. Un vrai
// type de forme libre serait un autre chantier.

import { couverture, decoupe, polyPiece, type P2 } from './decoupe'
import { cleRecolle, coinsBoite, enveloppe, repere, serecouvrent, simplifie, type Pt } from './gomme'
import { coinSommets, FORME_CAPSULE, FORME_COIN, FORME_DISQUE, FORME_RECT } from '../game/formes'
import { versMondeBoite, type ObstacleBox } from '../game/level'
import { piecesEconomes } from './traitEconome'

export interface PointTrait {
  x: number
  y: number
}

/** Les directions vers lesquelles un segment presque droit est redressé :
 *  l'horizontale, la verticale et les deux diagonales. */
const PAS_REDRESSE = 45

/** LA FORCE DU REDRESSEMENT (demandée par JuC137 le 05/12, après la
 *  livraison : « il faudrait pouvoir décider de la puissance du
 *  redressement »). Une force règle trois choses : la tolérance de la
 *  simplification (en fraction de la taille de pointe), l'écart d'angle
 *  sous lequel un segment est ramené à 0/45/90°, et l'écart sous lequel un
 *  coude presque plat est tendu. « Normal » est le réglage livré le 05/12. */
export type ForceRedresse = 'aucun' | 'doux' | 'normal' | 'fort'

export const FORCES_REDRESSE: Readonly<
  Record<ForceRedresse, { nom: string; simplifie: number; angle: number; tend: number }>
> = {
  // aucun : la main telle quelle, à peine allégée (sans quoi un trait
  // coûterait un bloc par pixel parcouru)
  aucun: { nom: 'Aucun', simplifie: 1 / 10, angle: 0, tend: 0 },
  doux: { nom: 'Doux', simplifie: 1 / 6, angle: 4, tend: 1 / 4 },
  normal: { nom: 'Normal', simplifie: 1 / 4, angle: 8, tend: 1 / 2 },
  fort: { nom: 'Fort', simplifie: 1 / 3, angle: 15, tend: 1 },
}

/** Les réglages d'un trait : la force du redressement, et les ANCRES —
 *  les points où le trait doit commencer et finir exactement (l'accroche
 *  magnétique) ; le redressement ne les déplace pas. */
export interface ReglageTrait {
  force?: ForceRedresse
  debut?: PointTrait | null
  fin?: PointTrait | null
}

/** Le trait REDRESSÉ : simplifié (Douglas–Peucker), chaque segment presque
 *  droit ramené sur l'horizontale, la verticale ou une diagonale, les
 *  segments qui prennent la même direction fondus en un seul, les sommets
 *  posés sur l'unité entière.
 *
 *  Pourquoi les diagonales : une rampe tracée à la main à « environ 45° »
 *  sortait à 41° ou 47° ; à 45° pile, les coins qui la disent sont tous
 *  semblables et se recollent. Pourquoi l'unité entière : des sommets à
 *  0,37 près laissaient des liserés que la découpe devait ensuite dire. */
export function redresseTrait(pts: readonly PointTrait[], taille: number, reglage: ReglageTrait = {}): PointTrait[] {
  if (pts.length === 0) return []
  const F = FORCES_REDRESSE[reglage.force ?? 'normal']
  const brut = [...pts]
  // les ancres remplacent les bouts du trait AVANT la simplification : le
  // trait est lu comme s'il y avait commencé ou fini
  if (reglage.debut) brut[0] = { ...reglage.debut }
  if (reglage.fin) brut[brut.length - 1] = { ...reglage.fin }
  const tol = Math.max(1, taille * F.simplifie)
  const s = tend(simplifie(brut, tol), taille / 2, F.tend > 0 ? taille * F.tend : 0)
  const ECART_REDRESSE = F.angle
  const out: PointTrait[] = [
    reglage.debut ? { ...reglage.debut } : { x: Math.round(s[0].x), y: Math.round(s[0].y) },
  ]
  let dirPrec: number | null = null
  for (let i = 1; i < s.length; i++) {
    const der = out[out.length - 1]
    // on part du point REDRESSÉ précédent : les écarts ne s'additionnent pas
    const dx = s[i].x - der.x
    const dy = s[i].y - der.y
    const L = Math.hypot(dx, dy)
    if (L < 1) continue
    const a = (Math.atan2(dy, dx) * 180) / Math.PI
    const cible = Math.round(a / PAS_REDRESSE) * PAS_REDRESSE
    const ecart = Math.abs(a - cible)
    // presque droit : l'écart d'angle est petit, ou le bout ne s'écarte de
    // la droite que de l'épaisseur d'un tremblement
    const droit = ECART_REDRESSE > 0 && (ecart <= ECART_REDRESSE || L * Math.sin((ecart * Math.PI) / 180) <= tol / 2)
    let p: PointTrait
    let dir: number | null
    if (droit) {
      const r = (cible * Math.PI) / 180
      // la longueur projetée sur la direction, à l'unité : en diagonale,
      // dx et dy égaux et entiers
      const l = dx * Math.cos(r) + dy * Math.sin(r)
      const ux = Math.round(Math.cos(r))
      const uy = Math.round(Math.sin(r))
      const pas = ux !== 0 && uy !== 0 ? Math.round(l / Math.SQRT2) : Math.round(l)
      if (pas <= 0) continue
      p = { x: der.x + ux * pas, y: der.y + uy * pas }
      dir = ((cible % 360) + 360) % 360
    } else {
      p = { x: Math.round(s[i].x), y: Math.round(s[i].y) }
      dir = null
    }
    // même direction que le segment d'avant : on prolonge au lieu d'ajouter
    if (dir !== null && dir === dirPrec && out.length >= 2) out[out.length - 1] = p
    else out.push(p)
    dirPrec = dir
  }
  // l'ancre de fin est tenue au point près : le dernier segment s'y
  // raccorde, quitte à perdre son redressement (un trait accroché à une
  // paroi doit la toucher, pas s'arrêter à côté)
  if (reglage.fin) {
    if (out.length >= 2) out[out.length - 1] = { ...reglage.fin }
    else out.push({ ...reglage.fin })
  }
  return out
}

/** Un coude PRESQUE plat disparaît : le sommet s'écarte de la corde d'un
 *  quart de pointe au plus, ou d'une demi-pointe si le trait n'y tourne
 *  que de moins de 12°. Le plus plat part d'abord.
 *  Une rampe tracée d'une main qui tremble se lisait en trois planches
 *  coudées (vu à la première capture) ; c'est une seule droite. Une vraie
 *  courbe tourne davantage à chaque coude et garde ses sommets. */
function tend(pts: PointTrait[], crochet: number, ecartMax: number): PointTrait[] {
  const t = [...pts]
  // les CROCHETS aux bouts : la souris bouge un peu au moment où l'on
  // appuie ou relâche, et un segment plus court qu'une demi-pointe
  // tordait le départ de la droite (vu au banc)
  const court = (a: PointTrait, b: PointTrait): boolean => Math.hypot(b.x - a.x, b.y - a.y) < crochet
  while (t.length > 2 && court(t[0], t[1])) t.splice(1, 1)
  while (t.length > 2 && court(t[t.length - 2], t[t.length - 1])) t.splice(t.length - 2, 1)
  let change = ecartMax > 0
  while (change && t.length > 2) {
    change = false
    let meilleur = -1
    let plusPlat = Infinity
    for (let i = 1; i + 1 < t.length; i++) {
      const a = t[i - 1]
      const b = t[i]
      const c = t[i + 1]
      const a1 = Math.atan2(b.y - a.y, b.x - a.x)
      const a2 = Math.atan2(c.y - b.y, c.x - b.x)
      let d = Math.abs(a2 - a1)
      if (d > Math.PI) d = 2 * Math.PI - d
      const L = Math.hypot(c.x - a.x, c.y - a.y)
      const ecart = L < 1e-9 ? 0 : Math.abs((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / L
      // un sommet tout près de la corde (un quart de pointe) part quel que
      // soit l'angle : c'est un tremblement que la simplification a gardé
      const plat = ecart <= ecartMax / 2 || (d < (12 * Math.PI) / 180 && ecart <= ecartMax)
      if (plat && ecart < plusPlat) {
        plusPlat = ecart
        meilleur = i
      }
    }
    if (meilleur > 0) {
      t.splice(meilleur, 1)
      change = true
    }
  }
  return t
}

/** Le carré de la pointe, centré en (x, y) — droit : les parois peintes
 *  en pointe carrée sont des pièces droites. */
function carre(x: number, y: number, taille: number): Pt[] {
  const h = taille / 2
  return [
    [x - h, y - h],
    [x + h, y - h],
    [x + h, y + h],
    [x - h, y + h],
  ]
}

/** LA POINTE du pinceau. Ronde : le trait est une chaîne de CAPSULES, une
 *  par segment — les bouts ronds se recouvrent aux coudes, la forme est
 *  souple, et chaque segment ne coûte qu'UN bloc. Carrée : des pièces
 *  droites, pour les murs nets ; un segment oblique y devient une planche
 *  inclinée, pas un escalier (une rampe de 300 u au pinceau 32 se disait en
 *  20 rectangles et coins, mesuré — une planche, c'est 1). */
export type PointePinceau = 'ronde' | 'carree'

/** Ce qu'un segment est, en pointe carrée : droit (sur la grille des
 *  pièces, à l'horizontale ou à la verticale), ou oblique. */
const estDroit = (a: PointTrait, b: PointTrait): boolean => Math.abs(a.x - b.x) < 1e-9 || Math.abs(a.y - b.y) < 1e-9

/** Un sommet du trait porte-t-il un carré droit ? Oui s'il est seul, ou
 *  s'il touche un segment droit (le coude y est net). Entre deux segments
 *  obliques, ou au bout d'une planche, non : le carré droit dépassait de la
 *  planche penchée en petites dents (vu à la première capture). */
export function sommetCarre(t: readonly PointTrait[], i: number): boolean {
  if (t.length === 1) return true
  return (i > 0 && estDroit(t[i - 1], t[i])) || (i + 1 < t.length && estDroit(t[i], t[i + 1]))
}

/** Les convexes DROITS que balaie le trait en pointe carrée : chaque
 *  segment droit (le rectangle qui joint les carrés de ses bouts), et le
 *  carré des sommets qui en portent un. Les segments obliques sont dits à
 *  part (planches). */
export function convexesDuTrait(pts: readonly PointTrait[], taille: number, reglage: ReglageTrait = {}): Pt[][] {
  const t = redresseTrait(pts, taille, reglage)
  if (t.length === 0 || taille <= 0) return []
  const out: Pt[][] = t.filter((_, i) => sommetCarre(t, i)).map((p) => carre(p.x, p.y, taille))
  for (let i = 0; i + 1 < t.length; i++)
    if (estDroit(t[i], t[i + 1])) out.push(enveloppe([...carre(t[i].x, t[i].y, taille), ...carre(t[i + 1].x, t[i + 1].y, taille)]))
  return out
}

/** Une pièce allongée de `a` à `b`, de largeur `taille` : capsule (bouts
 *  ronds, débordant de taille/2) ou planche (bouts francs, prolongés de
 *  `ea` avant a et de `eb` après b). Un point seul : un disque. */
export function piece(
  a: PointTrait,
  b: PointTrait,
  taille: number,
  modele: ObstacleBox,
  forme: number,
  ea = 0,
  eb = 0,
): ObstacleBox {
  const L = Math.hypot(b.x - a.x, b.y - a.y)
  const ux = L > 0 ? (b.x - a.x) / L : 1
  const uy = L > 0 ? (b.y - a.y) / L : 0
  const cx = (a.x + b.x) / 2 + (ux * (eb - ea)) / 2
  const cy = (a.y + b.y) / 2 + (uy * (eb - ea)) / 2
  const long = forme === FORME_CAPSULE ? L + taille : L + ea + eb
  const hx = Math.max(long, taille) / 2
  const hy = taille / 2
  const r: ObstacleBox = { ...modele, minX: cx - hx, minY: cy - hy, maxX: cx + hx, maxY: cy + hy }
  if (forme === FORME_CAPSULE && L < 1) r.forme = FORME_DISQUE
  else if (forme !== FORME_RECT) r.forme = forme
  // l'angle ramené dans ]-90, 90] : une capsule ou une planche tournée de
  // 180° est la même
  let ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  ang = ((ang % 180) + 180) % 180
  if (ang > 90) ang -= 180
  ang = Math.round(ang * 100) / 100
  if (L >= 1 && ang !== 0) r.angle = ang
  return arrondit(r)
}

export interface Bornes {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

export interface BilanPeinture {
  boxes: ObstacleBox[]
  /** les pièces du tableau avant / après : le compte des blocs */
  avant: number
  apres: number
  /** les parois de même matière que le trait a rejointes */
  fondues: number
}

/** Le dehors de la cuve, en quatre bandes : la peinture ne déborde pas. */
function dehors(b: Bornes, marge: number): P2[][] {
  const { minX, minY, maxX, maxY } = b
  const m = marge
  const r = (x0: number, y0: number, x1: number, y1: number): P2[] => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]
  return [
    r(minX - m, minY - m, minX, maxY + m),
    r(maxX, minY - m, maxX + m, maxY + m),
    r(minX, minY - m, maxX, minY),
    r(minX, maxY, maxX, maxY + m),
  ]
}

/** PEINDRE : le trait (les points de la souris, bruts) devient de la
 *  matière `modele` (matière, habillage).
 *
 *  Pointe ronde : une capsule par segment, ajoutée telle quelle.
 *  Pointe carrée : les segments obliques deviennent des planches ; la part
 *  droite (segments droits, carrés des sommets) se fond avec les parois DE
 *  MÊME NATURE qu'elle touche, et la région entière se redit d'un coup en
 *  aussi peu de pièces que possible (couverture) — peindre le long d'un mur
 *  l'épaissit au lieu de lui coller des éclats. Les autres pièces ne
 *  bougent pas : le trait passe par-dessus. */
export function peindreParoi(
  boxes: readonly ObstacleBox[],
  pts: readonly PointTrait[],
  taille: number,
  pointe: PointePinceau,
  modele: ObstacleBox,
  bornes?: Bornes,
  reglage: ReglageTrait = {},
): BilanPeinture {
  const avant = boxes.length
  const rien = { boxes: [...boxes], avant, apres: avant, fondues: 0 }
  const t = redresseTrait(pts, taille, reglage)
  if (t.length === 0 || taille <= 0) return rien
  // la matière posée à plat : l'angle et la forme viennent du trait
  const m: ObstacleBox = { ...modele }
  delete m.angle
  delete m.forme
  delete m.p0
  delete m.p1
  delete m.p2
  // une pièce entièrement hors de la cuve ne sert à rien
  const dansCuve = (b: ObstacleBox): boolean => {
    if (!bornes) return true
    const c = coinsBoite(b)
    const xs = c.map((p) => p[0])
    const ys = c.map((p) => p[1])
    return (
      Math.min(...xs) < bornes.maxX && Math.max(...xs) > bornes.minX && Math.min(...ys) < bornes.maxY && Math.max(...ys) > bornes.minY
    )
  }

  if (pointe === 'ronde') {
    // le trait ÉCONOME (traitEconome.ts) : une capsule ou un arc d'anneau
    // par portion qui tient dessus, au lieu d'une capsule par segment —
    // « Bienvenue ! » écrit à la main coûtait 183 blocs pour 159 (08/12)
    const neuves = piecesEconomes(t, taille, m)
    const out = [...boxes, ...neuves.filter(dansCuve)]
    return { boxes: out, avant, apres: out.length, fondues: 0 }
  }

  const planches: ObstacleBox[] = []
  for (let i = 0; i + 1 < t.length; i++)
    if (!estDroit(t[i], t[i + 1]))
      // sans carré au sommet, la planche le couvre elle-même : prolongée
      // d'une demi-pointe, bout franc et penché comme elle
      planches.push(
        piece(t[i], t[i + 1], taille, m, FORME_RECT, sommetCarre(t, i) ? 0 : taille / 2, sommetCarre(t, i + 1) ? 0 : taille / 2),
      )
  const trait = convexesDuTrait(pts, taille, reglage)
  const cle = cleRecolle(m)
  const groupe: ObstacleBox[] = []
  const restent: ObstacleBox[] = []
  for (const b of boxes) {
    if (cle !== null && cleRecolle(b) === cle) {
      const cb = coinsBoite(b)
      // une paroi qui touche le trait, même bord à bord, s'y fond
      if (trait.some((z) => serecouvrent(cb, gonfle(z, 0.5)))) {
        groupe.push(b)
        continue
      }
    }
    restent.push(b)
  }
  // le repère : à plat (le modèle est sans angle ; ses voisins de même clé aussi)
  const R = repere([...groupe, { ...m, minX: 0, minY: 0, maxX: 0, maxY: 0 }])
  const plus = [...R.polys.slice(0, groupe.length), ...trait.map((z) => z.map(R.versLocal))]
  const moins = bornes ? dehors(bornes, 4096).map((z) => z.map(R.versLocal)) : []
  // deux départs, comme la gomme : la région entière, ou ses morceaux
  // exacts recollés — le glouton ne tombe pas toujours mieux du même côté
  const a = couverture(plus, moins)
  const b = couverture(decoupe(plus, moins).map(polyPiece))
  const pieces = (b.length < a.length ? b : a).map(R.pose).map(arrondit)
  const out = [...restent, ...pieces, ...planches.filter(dansCuve)]
  return { boxes: out, avant, apres: out.length, fondues: groupe.length }
}

/** Un convexe agrandi de `d` autour de son centre (assez pour qu'un mur
 *  bord à bord compte comme touché). */
function gonfle(p: Pt[], d: number): Pt[] {
  const cx = p.reduce((s, q) => s + q[0], 0) / p.length
  const cy = p.reduce((s, q) => s + q[1], 0) / p.length
  return p.map(([x, y]) => {
    const L = Math.hypot(x - cx, y - cy) || 1
    return [x + ((x - cx) / L) * d, y + ((y - cy) / L) * d] as Pt
  })
}

/** Les bornes au millième : la flottante laissait des 119,99999. */
function arrondit(b: ObstacleBox): ObstacleBox {
  const r = (v: number): number => Math.round(v * 1000) / 1000
  return { ...b, minX: r(b.minX), minY: r(b.minY), maxX: r(b.maxX), maxY: r(b.maxY) }
}


// ——— L'ACCROCHE MAGNÉTIQUE ———————————————————————————————————————————
// Demandée par JuC137 le 05/12 : « quand on trace et qu'on va terminer sur
// le début ou une paroi, il faudrait proposer ergonomiquement l'accroche
// magnétique ». Sans elle, une boucle se refermait à quelques unités près
// (un interstice où le liquide fuit) et un trait arrêté « contre » un mur
// s'arrêtait à côté. Près d'une cible, le bout du trait s'y colle ; l'éditeur
// montre la cible AVANT le relâcher, et Alt tenu la coupe.

export type SorteAccroche = 'debut' | 'sommet' | 'bord'

export interface Accroche {
  x: number
  y: number
  sorte: SorteAccroche
}

/** Le contour d'une pièce en monde, s'il sert d'accroche : rectangle (même
 *  incliné) ou coin. null pour les autres formes. */
function contourMonde(b: ObstacleBox): PointTrait[] | null {
  const f = b.forme ?? FORME_RECT
  if (f !== FORME_RECT && f !== FORME_COIN) return null
  const bcx = (b.minX + b.maxX) / 2
  const bcy = (b.minY + b.maxY) / 2
  let loc: [number, number][]
  if (f === FORME_COIN) {
    const [ax, ay, bx, by, cx, cy] = coinSommets(b)
    loc = [
      [ax, ay],
      [bx, by],
      [cx, cy],
    ]
  } else
    loc = [
      [b.minX, b.minY],
      [b.maxX, b.minY],
      [b.maxX, b.maxY],
      [b.minX, b.maxY],
    ]
  return loc.map(([x, y]) => versMondeBoite(b, x - bcx, y - bcy))
}

/** Les bouts de l'axe d'une capsule (là où un trait rond s'est arrêté), ou
 *  le centre d'un disque : un nouveau trait rond s'y raccorde sans couture. */
function boutsDAxe(b: ObstacleBox): PointTrait[] {
  const f = b.forme ?? FORME_RECT
  const cx = (b.minX + b.maxX) / 2
  const cy = (b.minY + b.maxY) / 2
  if (f === FORME_DISQUE) return [{ x: cx, y: cy }]
  if (f !== FORME_CAPSULE) return []
  const hx = (b.maxX - b.minX) / 2
  const hy = (b.maxY - b.minY) / 2
  const d = Math.abs(hx - hy)
  return hx >= hy
    ? [versMondeBoite(b, -d, 0), versMondeBoite(b, d, 0)]
    : [versMondeBoite(b, 0, -d), versMondeBoite(b, 0, d)]
}

/** L'ACCROCHE la plus utile près de `p`, à moins de `rayon` : le début du
 *  trait en cours (refermer une boucle) d'abord, puis un sommet de paroi
 *  (angle d'un mur, bout d'un trait rond déjà peint), puis le bord d'une
 *  paroi. Entre deux accroches de même sorte, la plus proche. */
export function accroche(
  p: PointTrait,
  boxes: readonly ObstacleBox[],
  rayon: number,
  debut?: PointTrait | null,
): Accroche | null {
  if (debut && Math.hypot(p.x - debut.x, p.y - debut.y) <= rayon) return { x: debut.x, y: debut.y, sorte: 'debut' }
  let sommet: Accroche | null = null
  let dS = rayon
  let bord: Accroche | null = null
  let dB = rayon
  for (const b of boxes) {
    // la boîte, gonflée du rayon, doit contenir le point (sinon rien à voir)
    const r = Math.max(b.maxX - b.minX, b.maxY - b.minY)
    const cx = (b.minX + b.maxX) / 2
    const cy = (b.minY + b.maxY) / 2
    if (Math.abs(p.x - cx) > r + rayon || Math.abs(p.y - cy) > r + rayon) continue
    const c = contourMonde(b)
    const sommets = c ?? boutsDAxe(b)
    for (const q of sommets) {
      const d = Math.hypot(p.x - q.x, p.y - q.y)
      if (d <= dS) {
        dS = d
        sommet = { x: q.x, y: q.y, sorte: 'sommet' }
      }
    }
    if (!c) continue
    for (let i = 0; i < c.length; i++) {
      const a = c[i]
      const e = c[(i + 1) % c.length]
      const dx = e.x - a.x
      const dy = e.y - a.y
      const L2 = dx * dx + dy * dy
      if (L2 < 1e-9) continue
      const k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2))
      const q = { x: a.x + k * dx, y: a.y + k * dy }
      const d = Math.hypot(p.x - q.x, p.y - q.y)
      if (d <= dB) {
        dB = d
        bord = { x: q.x, y: q.y, sorte: 'bord' }
      }
    }
  }
  return sommet ?? bord
}
