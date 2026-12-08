// LE TRAIT ÉCONOME : un trait libre de pointe ronde, dit en aussi peu de
// pièces que possible SANS changer sa forme.
//
// Pourquoi : la pointe ronde posait une capsule par segment du trait
// simplifié. JuC137 a écrit « Bienvenue ! » au pinceau (redressement Aucun,
// taille 32) : 183 blocs pour 159 au plus (08/12). Une écriture, une boucle,
// une vague sont faites de COURBES ; le moteur sait poser un arc d'anneau
// d'un seul bloc (FORME_ARC, bouts ronds) — une courbe de dix segments peut
// donc tenir en un arc, et un bout presque droit en une seule capsule.
//
// Ce qui ne change pas : la forme. Une suite de sommets n'est remplacée par
// un arc ou une capsule que si TOUS ses sommets restent à moins de `tol` de
// la pièce qui les remplace (une fraction de la pointe, bien moins que
// l'épaisseur du trait). Le trait reste libre : rien n'est redressé ici.
import { FORME_CAPSULE } from '../game/formes'
import type { ObstacleBox } from '../game/level'
import { cercleDe, pieceArc, type ArcCercle } from './formesReconnues'
import { piece, type PointTrait } from './pinceauParoi'

type V = PointTrait

/** L'écart toléré, en fraction de la taille de pointe : un sixième, soit
 *  ~5 unités pour une pointe de 32 — invisible sous l'épaisseur du trait. */
export const TOLERANCE_ECONOME = 1 / 10

/** Un arc plus ouvert que ça se coupe en deux (au-delà de 170°, l'arc
 *  d'anneau du moteur tourne court sur lui-même ; deux pièces, c'est sûr). */
const DEMI_MAX = 85
/** En dessous, l'arc du moteur se lit comme une corde : on ne le pose pas. */
const DEMI_MIN = 15

function distSegment(p: V, a: V, b: V): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const L2 = dx * dx + dy * dy
  if (L2 < 1e-9) return Math.hypot(p.x - a.x, p.y - a.y)
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2))
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

/** Les sommets i..j tiennent-ils sur la droite i→j ? (la capsule passe
 *  au plus à `tol` de chacun, et de chaque segment entre eux) */
function tientDroit(t: readonly V[], i: number, j: number, tol: number): boolean {
  for (let k = i + 1; k < j; k++) if (distSegment(t[k], t[i], t[j]) > tol) return false
  return true
}

/** Le sommet au milieu du chemin i..j, en longueur parcourue. */
function milieuParcours(t: readonly V[], i: number, j: number): number {
  let total = 0
  for (let k = i; k < j; k++) total += Math.hypot(t[k + 1].x - t[k].x, t[k + 1].y - t[k].y)
  let acc = 0
  for (let k = i; k < j; k++) {
    acc += Math.hypot(t[k + 1].x - t[k].x, t[k + 1].y - t[k].y)
    if (acc >= total / 2) return k + 1 === j ? k : k + 1
  }
  return i + 1
}

/** L'arc d'anneau qui porte les sommets i..j, s'il y en a un : chaque
 *  sommet à moins de `tol` du cercle, rangé DANS l'ordre le long de l'arc,
 *  et chaque segment sans s'en écarter (sa flèche sous `tol`). */
function tientArc(t: readonly V[], i: number, j: number, tol: number, taille: number): ArcCercle | null {
  if (j - i < 2) return null
  const m = milieuParcours(t, i, j)
  if (m <= i || m >= j) return null
  // le cercle des moindres carrés sur TOUS les sommets (un cercle par trois
  // sommets suivait leur tremblement et cassait la courbe trop tôt)
  const k = cercleDe(t.slice(i, j + 1))
  if (!k) return null
  const ang0 = (q: V): number => Math.atan2(q.y - k.c.y, q.x - k.c.x)
  const norm0 = (x: number): number => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  const t0 = ang0(t[i])
  let sweep = norm0(ang0(t[j]) - t0)
  if (norm0(ang0(t[m]) - t0) > sweep) sweep -= 2 * Math.PI
  const a: ArcCercle = { centre: k.c, rayon: k.R, milieu: (t0 + sweep / 2) * (180 / Math.PI), demi: Math.abs(sweep) / 2 * (180 / Math.PI) }
  // un rayon plus petit que la pointe : l'anneau se refermerait en disque
  if (a.rayon < taille * 0.75) return null
  if (a.demi < DEMI_MIN || a.demi > DEMI_MAX) return null
  const RAD = Math.PI / 180
  const span = 2 * a.demi * RAD
  const norm = (x: number): number => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  const ang = (q: V): number => Math.atan2(q.y - a.centre.y, q.x - a.centre.x)
  const ta = ang(t[i])
  // le sens de parcours : tourner de `span` depuis t[i] mène-t-il à t[j]
  // dans le sens direct, ou à rebours ?
  const ecart = norm(ta + span - ang(t[j]))
  const sgn = Math.min(ecart, 2 * Math.PI - ecart) < 1e-3 ? 1 : -1
  // la position de chaque sommet le long de l'arc, de 0 (t[i]) à 1 (t[j])
  const pos = (q: V): number => norm(sgn * (ang(q) - ta)) / span
  let prec = 0
  for (let k = i; k <= j; k++) {
    if (Math.abs(Math.hypot(t[k].x - a.centre.x, t[k].y - a.centre.y) - a.rayon) > tol) return null
    if (k > i && k < j) {
      const p = pos(t[k])
      // hors de l'arc, ou à rebours : la courbe revient sur elle-même
      if (p > 1 + 1e-6 || p + 1e-6 < prec) return null
      prec = p
    }
    if (k < j) {
      // la flèche du segment k → k+1 sous l'arc : sa corde reste près
      const c = Math.hypot(t[k + 1].x - t[k].x, t[k + 1].y - t[k].y)
      const fleche = a.rayon - Math.sqrt(Math.max(0, a.rayon * a.rayon - (c * c) / 4))
      // la corde est l'œuvre de la simplification (Douglas–Peucker jusqu'à
      // un quart de pointe en Normal) : la main passait sur la courbe, pas
      // sur la corde — on tolère donc la flèche jusqu'à ce quart
      if (fleche > Math.max(tol, taille / 4)) return null
    }
  }
  return a
}

/** LES PIÈCES ÉCONOMES d'un trait déjà redressé (pointe ronde) : de chaque
 *  sommet, on avance aussi loin que les sommets suivants tiennent sur une
 *  seule capsule ou un seul arc d'anneau, et on pose la plus longue. */
export function piecesEconomes(t: readonly V[], taille: number, m: ObstacleBox, tol = taille * TOLERANCE_ECONOME): ObstacleBox[] {
  if (t.length === 0 || taille <= 0) return []
  if (t.length === 1) return [piece(t[0], t[0], taille, m, FORME_CAPSULE)]
  const out: ObstacleBox[] = []
  let i = 0
  while (i < t.length - 1) {
    let meilleur: { j: number; arc: ArcCercle | null } = { j: i + 1, arc: null }
    // on cherche le plus loin : un arc qui échoue à j peut tenir à j+1 (le
    // sommet du milieu change) — on tente donc toute la suite, bornée
    const borne = Math.min(t.length - 1, i + 60)
    for (let j = i + 2; j <= borne; j++) {
      if (tientDroit(t, i, j, tol)) meilleur = { j, arc: null }
      else {
        const a = tientArc(t, i, j, tol, taille)
        if (a) meilleur = { j, arc: a }
      }
    }
    out.push(
      meilleur.arc ? pieceArc(meilleur.arc, taille, m, 'ronde') : piece(t[i], t[meilleur.j], taille, m, FORME_CAPSULE),
    )
    i = meilleur.j
  }
  return out
}

// ——— RECALCULER les traits déjà posés ————————————————————————————————————
// Les traits peints avant le trait économe sont des chaînes de capsules,
// une par segment, bout à bout. On retrouve ces chaînes (mêmes matière,
// habillage et largeur, bouts qui se touchent) et on les redit en pièces
// économes. Une chaîne qui n'y gagne rien reste telle quelle.

/** Les deux bouts de l'axe d'une capsule (centres de ses demi-disques). */
function boutsCapsule(b: ObstacleBox): [V, V] {
  const cx = (b.minX + b.maxX) / 2
  const cy = (b.minY + b.maxY) / 2
  const hx = (b.maxX - b.minX) / 2
  const hy = (b.maxY - b.minY) / 2
  const r = ((b.angle ?? 0) * Math.PI) / 180
  const d = Math.max(0, hx - hy)
  return [
    { x: cx - Math.cos(r) * d, y: cy - Math.sin(r) * d },
    { x: cx + Math.cos(r) * d, y: cy + Math.sin(r) * d },
  ]
}

/** La nature d'une capsule hors géométrie : matière, habillage, largeur. */
function natureCapsule(b: ObstacleBox): string {
  const { minX: _a, minY: _b, maxX: _c, maxY: _d, angle: _e, forme: _f, p0: _g, p1: _h, p2: _i, ...reste } = b
  const champs = Object.keys(reste)
    .sort()
    .map((k) => [k, (reste as Record<string, unknown>)[k]])
  return JSON.stringify([Math.round((b.maxY - b.minY) * 2) / 2, champs])
}

export interface BilanRecalcul {
  boxes: ObstacleBox[]
  avant: number
  apres: number
}

/** RECALCULER : chaque chaîne de capsules bout à bout redite en pièces
 *  économes. Les autres pièces ne bougent pas, et gardent leur ordre. */
export function recalculeTraits(boxes: readonly ObstacleBox[], jointure = 1.5): BilanRecalcul {
  const avant = boxes.length
  const idx = boxes.map((b, i) => ((b.forme ?? 0) === FORME_CAPSULE ? i : -1)).filter((i) => i >= 0)
  const bouts = new Map<number, [V, V]>(idx.map((i) => [i, boutsCapsule(boxes[i])]))
  const nature = new Map<number, string>(idx.map((i) => [i, natureCapsule(boxes[i])]))
  // les voisins par bout : capsules de même nature dont un bout touche
  const voisins = new Map<string, { i: number; bout: 0 | 1 }[]>() // clé = `${i}:${bout}`
  const proche = (p: V, q: V): boolean => Math.hypot(p.x - q.x, p.y - q.y) <= jointure
  for (const i of idx)
    for (const bi of [0, 1] as const) {
      const l: { i: number; bout: 0 | 1 }[] = []
      for (const j of idx)
        if (j !== i && nature.get(j) === nature.get(i))
          for (const bj of [0, 1] as const) if (proche(bouts.get(i)![bi], bouts.get(j)![bj])) l.push({ i: j, bout: bj })
      voisins.set(`${i}:${bi}`, l)
    }
  // une jointure n'est suivie que si elle est SIMPLE (deux capsules, pas un
  // carrefour) : un carrefour garde ses pièces, la chaîne s'y arrête
  const suite = (i: number, bi: 0 | 1): { i: number; bout: 0 | 1 } | null => {
    const l = voisins.get(`${i}:${bi}`)!
    return l.length === 1 && voisins.get(`${l[0].i}:${l[0].bout}`)!.length === 1 ? l[0] : null
  }
  const vu = new Set<number>()
  const remplace = new Map<number, ObstacleBox[]>() // première capsule → pièces neuves
  const retire = new Set<number>()
  for (const i0 of idx) {
    if (vu.has(i0)) continue
    // remonter jusqu'au début de la chaîne (ou faire le tour d'une boucle)
    let i = i0
    let entree: 0 | 1 = 0
    for (let n = 0; n < idx.length; n++) {
      const p = suite(i, entree)
      if (!p || p.i === i0) break
      i = p.i
      entree = p.bout === 0 ? 1 : 0
    }
    // descendre : la chaîne, et ses sommets dans l'ordre
    const chaine: number[] = []
    const pts: V[] = [bouts.get(i)![entree]]
    let sortie: 0 | 1 = entree === 0 ? 1 : 0
    for (let n = 0; n < idx.length && !vu.has(i); n++) {
      vu.add(i)
      chaine.push(i)
      pts.push(bouts.get(i)![sortie])
      const p = suite(i, sortie)
      if (!p || vu.has(p.i)) break
      i = p.i
      sortie = p.bout === 0 ? 1 : 0
    }
    if (chaine.length < 2) continue
    const m: ObstacleBox = { ...boxes[chaine[0]] }
    delete m.angle
    delete m.forme
    delete m.p0
    delete m.p1
    delete m.p2
    const taille = boxes[chaine[0]].maxY - boxes[chaine[0]].minY
    const neuves = piecesEconomes(pts, taille, m)
    if (neuves.length >= chaine.length) continue
    remplace.set(chaine[0], neuves)
    for (const k of chaine.slice(1)) retire.add(k)
  }
  const out: ObstacleBox[] = []
  boxes.forEach((b, i) => {
    if (retire.has(i)) return
    const r = remplace.get(i)
    if (r) out.push(...r)
    else out.push(b)
  })
  return { boxes: out, avant, apres: out.length }
}
