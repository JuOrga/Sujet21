// LE SOUFFLE — ce qu'on voit d'un courant de poussée (level.ts, ChasseDef).
//
// Un courant se lisait à un rectangle bleu rempli de petites flèches : un
// panneau de signalisation posé sur le décor. JuC137, 24/12 : « avec les
// petites flèches et tout, c'est vraiment archaïque ». Il se lit maintenant
// à ce qu'il FAIT : de l'air qui file, et la poussière qu'il emporte.
//
//  · LES FILETS : des grains portés par le MÊME servo que le corps (6/s,
//    solver.ts, applyChasse), courant après courant. Ils prennent donc les
//    virages comme lui, passent d'un tronçon au suivant sans couture, et leur
//    traîne — une durée, pas une longueur — dit l'allure : courte dans un
//    courant lent, étirée dans un rapide.
//  · LA NAPPE : une brume très pâle, striée dans le sens du souffle, qui dit
//    OÙ il souffle. Ses bords fondent ; au raccord de deux courants, les deux
//    fondus se complètent.
//
// UN COURANT MUET garde son sens : ses grains flottent presque sur place et
// tressaillent ensemble du côté où il soufflera.
//
// Rendu seulement : rien ici ne touche à la simulation. Le tampon part au
// renderer (drawSouffle), qui le peint SOUS le liquide et sous les sommets.

/** Un courant à montrer : un rectangle (tourné ou non), un sens, une allure. */
export interface Veine {
  cx: number
  cy: number
  demiL: number // demi-côté le long de `axe`
  demiH: number
  axe: number // l'orientation du rectangle (rad) — 0 pour une chasse
  ux: number // le sens du souffle, unitaire
  uy: number
  allure: number // u/s
  actif: boolean
  force?: number // 0..1 : un courant qui s'éteint de lui-même
  chaud?: boolean // le souffle laissé par le joueur : une teinte de vapeur
}

/** Ce que les filets doivent savoir de la salle. */
export interface MondeSouffle {
  solide: (x: number, y: number) => boolean
  bornes: { minX: number; minY: number; maxX: number; maxY: number }
  // le corps : les filets le contournent
  corps: { x: number; y: number; r: number } | null
}

export interface VueSouffle {
  minX: number
  minY: number
  maxX: number
  maxY: number
  zoom: number
}

// position (2), coordonnées dans la pièce (2), alpha, genre, deux réglages
export const SOUFFLE_STRIDE = 8
export const FILETS_MAX = 720
const POINTS = 11 // la traîne : dix segments…
const PAS_TRAINE = 0.085 // … qui couvrent moins d’une seconde
export const VEINES_MAX = 64
const NAPPE_SOMMETS = 16 // une grille 4 × 4 : le fondu des bords est à ses sommets
const SOMMETS_MAX = FILETS_MAX * POINTS * 2 + VEINES_MAX * NAPPE_SOMMETS
export const SOUFFLE_FLOTTANTS = SOMMETS_MAX * SOUFFLE_STRIDE
const INDICES_MAX = FILETS_MAX * (POINTS - 1) * 6 + VEINES_MAX * 54

export const GENRE_FILET = 0
export const GENRE_NAPPE = 1

const PRISE = 6 // la prise du courant sur l'eau (applyChasse)
const LISIERE = 46 // u : le fondu d'une rive, le long du souffle
const LISIERE_BOUT = 130 // u : celui d'un bout — l'air n'y a pas d'arête
const SURFACE_PAR_FILET = 2600 // u² — la densité, de près
const PIXELS_PAR_FILET = 25 // px — de loin, elle se compte à l'écran

const lisse = (a: number, b: number, v: number): number => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Le point est-il dans le rectangle du courant ? */
export function dansVeine(v: Veine, x: number, y: number): boolean {
  const c = Math.cos(v.axe)
  const s = Math.sin(v.axe)
  const dx = x - v.cx
  const dy = y - v.cy
  return Math.abs(dx * c + dy * s) <= v.demiL && Math.abs(dy * c - dx * s) <= v.demiH
}

export class Souffle {
  readonly tampon = new Float32Array(SOUFFLE_FLOTTANTS)
  readonly indices = new Uint16Array(INDICES_MAX)
  nIndices = 0
  nSommets = 0
  /** filets en vie (sonde) */
  vivants = 0

  private readonly x = new Float32Array(FILETS_MAX)
  private readonly y = new Float32Array(FILETS_MAX)
  private readonly vx = new Float32Array(FILETS_MAX)
  private readonly vy = new Float32Array(FILETS_MAX)
  private readonly age = new Float32Array(FILETS_MAX).fill(-1) // < 0 : libre
  private readonly vie = new Float32Array(FILETS_MAX)
  private readonly large = new Float32Array(FILETS_MAX)
  private readonly eclat = new Float32Array(FILETS_MAX)
  private readonly dehors = new Float32Array(FILETS_MAX) // depuis quand hors de tout courant
  private readonly chaud = new Uint8Array(FILETS_MAX)
  private readonly trX = new Float32Array(FILETS_MAX * POINTS)
  private readonly trY = new Float32Array(FILETS_MAX * POINTS)
  private horlogeTraine = 0
  private t = 0
  private forces: number[] = []
  private phases: number[] = []
  private bords: { cle: string; ouvert: [boolean, boolean, boolean, boolean] }[] = []
  private neuf = true

  constructor(private readonly rand: () => number = Math.random) {}

  /** Tout oublier : un tableau neuf. */
  reset(): void {
    this.age.fill(-1)
    this.forces = []
    this.phases = []
    this.bords = []
    this.neuf = true
    this.vivants = 0
    this.nIndices = 0
    this.nSommets = 0
  }

  /** Une image : on avance l'air, puis on remplit le tampon. */
  avance(dtReel: number, veines: readonly Veine[], m: MondeSouffle, vue: VueSouffle): void {
    if (veines.length === 0) {
      if (this.vivants > 0 || this.forces.length > 0) this.reset()
      this.nIndices = 0
      this.nSommets = 0
      return
    }
    const dt = Math.min(0.05, Math.max(0, dtReel))
    while (this.forces.length < veines.length) {
      const v = veines[this.forces.length]
      // à l'ouverture de la salle, un courant qui souffle souffle déjà
      this.forces.push(this.neuf && v.actif ? 1 : 0)
      this.phases.push(this.forces.length * 137)
    }
    this.forces.length = veines.length
    this.phases.length = veines.length
    if (this.neuf) {
      // l'air était en route avant qu'on arrive : ni salle vide au premier
      // regard, ni bouffée de filets qui naissent tous ensemble
      this.neuf = false
      for (let k = 0; k < 24; k++) this.pas(0.05, veines, m, vue, 0.12)
    }
    this.pas(dt, veines, m, vue, Math.min(1, dt * 5))
    this.remplit(veines, m, vue)
  }

  private pas(dt: number, veines: readonly Veine[], m: MondeSouffle, vue: VueSouffle, part: number): void {
    this.t += dt
    const montee = 1 - Math.exp(-5 * dt)
    for (let i = 0; i < veines.length; i++) {
      this.forces[i] += ((veines[i].actif ? 1 : 0) - this.forces[i]) * montee
      this.phases[i] += veines[i].allure * this.forces[i] * dt
    }
    // LE TRESSAILLEMENT d'un courant muet : tout le monde ensemble, une fois
    // toutes les trois secondes, du côté où il soufflera
    const batt = Math.pow(Math.max(0, Math.sin((this.t * 2 * Math.PI) / 3)), 6)

    // ---- naissances : la densité est celle de ce qu'on VOIT
    const marge = 120
    let surface = 0
    const poids: number[] = []
    const pleins: [number, number, number, number][] = []
    for (const v of veines) {
      // la boîte du courant, rognée par la vue
      const c = Math.abs(Math.cos(v.axe))
      const s = Math.abs(Math.sin(v.axe))
      const ex = v.demiL * c + v.demiH * s
      const ey = v.demiL * s + v.demiH * c
      const x0 = Math.max(v.cx - ex, vue.minX - marge)
      const x1 = Math.min(v.cx + ex, vue.maxX + marge)
      const y0 = Math.max(v.cy - ey, vue.minY - marge)
      const y1 = Math.min(v.cy + ey, vue.maxY + marge)
      const a = x1 > x0 && y1 > y0 ? (x1 - x0) * (y1 - y0) * (v.actif ? 1 : 0.4) * (v.force ?? 1) : 0
      surface += a
      poids.push(a)
      pleins.push([x0, y0, x1, y1])
    }
    const parFilet = Math.max(SURFACE_PAR_FILET, (PIXELS_PAR_FILET / Math.max(0.05, vue.zoom)) ** 2)
    const voulus = Math.min(FILETS_MAX, Math.round(surface / parFilet))
    let budget = Math.min(voulus - this.vivants, Math.ceil(voulus * part))
    for (let i = 0; i < FILETS_MAX && budget > 0; i++) {
      if (this.age[i] >= 0) continue
      budget--
      let q = this.rand() * surface
      let k = 0
      while (k < poids.length - 1 && q >= poids[k]) q -= poids[k++]
      const [x0, y0, x1, y1] = pleins[k]
      const v = veines[k]
      const x = x0 + this.rand() * (x1 - x0)
      const y = y0 + this.rand() * (y1 - y0)
      if (!dansVeine(v, x, y) || m.solide(x, y)) continue
      this.x[i] = x
      this.y[i] = y
      const elan = v.allure * this.forces[k]
      this.vx[i] = v.ux * elan
      this.vy[i] = v.uy * elan
      this.age[i] = 0
      this.vie[i] = 1.6 + this.rand() * 2.2
      // beaucoup de fins, quelques larges : une seule taille ferait une trame
      const r = this.rand()
      this.large[i] = 1.5 + 4.5 * r * r * r
      this.eclat[i] = 0.35 + 0.65 * this.rand()
      this.dehors[i] = 0
      this.chaud[i] = v.chaud ? 1 : 0
      this.trX.fill(x, i * POINTS, (i + 1) * POINTS)
      this.trY.fill(y, i * POINTS, (i + 1) * POINTS)
    }

    // ---- la marche : le servo du corps, à l'identique
    const k6 = 1 - Math.exp(-PRISE * dt)
    const traine = this.horlogeTraine + dt
    const decale = traine >= PAS_TRAINE
    this.horlogeTraine = decale ? traine - PAS_TRAINE : traine
    let vivants = 0
    for (let i = 0; i < FILETS_MAX; i++) {
      if (this.age[i] < 0) continue
      this.age[i] += dt
      const x = this.x[i]
      const y = this.y[i]
      let porte = false
      for (let j = 0; j < veines.length; j++) {
        const v = veines[j]
        if (!dansVeine(v, x, y)) continue
        porte = true
        const f = this.forces[j]
        const allure = v.allure * f + (1 - f) * (7 + 95 * batt)
        // L'AIR ONDULE : une déviation lue sur le lieu, pas sur le grain — les
        // voisins serpentent ensemble, en mèches, au lieu de trembler chacun
        const dev = 0.2 * Math.sin(x * 0.0062 + this.t * 0.8) * Math.cos(y * 0.0085 - this.t * 0.6 + x * 0.002)
        const tx = (v.ux - v.uy * dev) * allure
        const ty = (v.uy + v.ux * dev) * allure
        this.vx[i] += (tx - this.vx[i]) * k6
        this.vy[i] += (ty - this.vy[i]) * k6
      }
      if (porte) this.dehors[i] = 0
      else {
        // sorti : il finit sur son élan et se dissipe
        this.dehors[i] += dt
        const frein = Math.exp(-1.6 * dt)
        this.vx[i] *= frein
        this.vy[i] *= frein
      }
      if (m.corps) {
        // LE CORPS FEND LE SOUFFLE : ce qui l'approche glisse autour de lui
        const dx = x - m.corps.x
        const dy = y - m.corps.y
        const d = Math.hypot(dx, dy)
        const R = m.corps.r * 1.35
        if (d < R && d > 1) {
          const appui = (1 - d / R) * Math.hypot(this.vx[i], this.vy[i]) * 9 * dt
          this.vx[i] += (dx / d) * appui
          this.vy[i] += (dy / d) * appui
        }
      }
      let nx = x + this.vx[i] * dt
      let ny = y + this.vy[i] * dt
      if (m.solide(nx, ny)) {
        // contre une paroi, l'air la longe ; dans un angle, il s'éteint
        if (!m.solide(nx, y)) ny = y
        else if (!m.solide(x, ny)) nx = x
        else {
          nx = x
          ny = y
          this.vie[i] = Math.min(this.vie[i], this.age[i] + 0.25)
        }
      }
      this.x[i] = nx
      this.y[i] = ny
      // parti loin du regard (la vue a glissé) : il rend sa place à l'air visible
      const loin = nx < vue.minX - 2 * marge || nx > vue.maxX + 2 * marge || ny < vue.minY - 2 * marge || ny > vue.maxY + 2 * marge
      if (this.age[i] >= this.vie[i] || this.dehors[i] >= 0.5 || loin) {
        this.age[i] = -1
        continue
      }
      vivants++
      const b = i * POINTS
      if (decale) {
        this.trX.copyWithin(b + 1, b, b + POINTS - 1)
        this.trY.copyWithin(b + 1, b, b + POINTS - 1)
      }
      this.trX[b] = nx
      this.trY[b] = ny
    }
    this.vivants = vivants
  }

  /** Un bord de courant s'ouvre-t-il sur le vide, ou bute-t-il sur un mur ?
   *  Ouvert, son fondu déborde (deux courants bout à bout s'y rejoignent) ;
   *  fermé, il reste dedans, pour ne pas peindre la paroi. */
  private bordsDe(i: number, v: Veine, m: MondeSouffle): [boolean, boolean, boolean, boolean] {
    const cle = `${v.cx | 0},${v.cy | 0},${v.demiL | 0},${v.demiH | 0},${v.axe.toFixed(2)}`
    const su = this.bords[i]
    if (su && su.cle === cle) return su.ouvert
    const c = Math.cos(v.axe)
    const s = Math.sin(v.axe)
    const B = m.bornes
    const libre = (l: number, h: number): boolean => {
      const x = v.cx + l * c - h * s
      const y = v.cy + l * s + h * c
      return x > B.minX && x < B.maxX && y > B.minY && y < B.maxY && !m.solide(x, y)
    }
    const cote = (f: (q: number) => boolean): boolean => {
      let n = 0
      for (const q of [-0.8, -0.4, 0, 0.4, 0.8]) if (f(q)) n++
      return n >= 3
    }
    const e = LISIERE * 0.4
    const ouvert: [boolean, boolean, boolean, boolean] = [
      cote((q) => libre(-v.demiL - e, q * v.demiH)),
      cote((q) => libre(v.demiL + e, q * v.demiH)),
      cote((q) => libre(q * v.demiL, -v.demiH - e)),
      cote((q) => libre(q * v.demiL, v.demiH + e)),
    ]
    this.bords[i] = { cle, ouvert }
    return ouvert
  }

  private remplit(veines: readonly Veine[], m: MondeSouffle, vue: VueSouffle): void {
    const T = this.tampon
    const I = this.indices
    let o = 0
    let n = 0
    let ni = 0
    const sommet = (x: number, y: number, a: number, b: number, alpha: number, genre: number, p: number, q: number): void => {
      T[o++] = x
      T[o++] = y
      T[o++] = a
      T[o++] = b
      T[o++] = alpha
      T[o++] = genre
      T[o++] = p
      T[o++] = q
      n++
    }

    // ---- les nappes, d'abord : les filets passent dessus
    for (let i = 0; i < Math.min(VEINES_MAX, veines.length); i++) {
      const v = veines[i]
      const r = Math.hypot(v.demiL, v.demiH) + LISIERE_BOUT
      if (v.cx + r < vue.minX || v.cx - r > vue.maxX || v.cy + r < vue.minY || v.cy - r > vue.maxY) continue
      const [g, d, bas, haut] = this.bordsDe(i, v, m)
      const enL = Math.abs(v.ux * Math.cos(v.axe) + v.uy * Math.sin(v.axe)) // le souffle suit-il la longueur ?
      const eL = Math.min(LISIERE + (LISIERE_BOUT - LISIERE) * enL * enL, v.demiL * 0.8)
      const eH = Math.min(LISIERE_BOUT + (LISIERE - LISIERE_BOUT) * enL * enL, v.demiH * 0.8)
      const L = [
        -v.demiL - (g ? eL / 2 : 0), -v.demiL + (g ? eL / 2 : eL),
        v.demiL - (d ? eL / 2 : eL), v.demiL + (d ? eL / 2 : 0),
      ]
      const H = [
        -v.demiH - (bas ? eH / 2 : 0), -v.demiH + (bas ? eH / 2 : eH),
        v.demiH - (haut ? eH / 2 : eH), v.demiH + (haut ? eH / 2 : 0),
      ]
      const c = Math.cos(v.axe)
      const s = Math.sin(v.axe)
      const force = (0.22 + 0.78 * this.forces[i]) * (v.force ?? 1)
      const base = n
      for (let b = 0; b < 4; b++) {
        for (let a = 0; a < 4; a++) {
          const x = v.cx + L[a] * c - H[b] * s
          const y = v.cy + L[a] * s + H[b] * c
          const plein = a > 0 && a < 3 && b > 0 && b < 3 ? force : 0
          // les stries se lisent le long du souffle, pas du rectangle ; la
          // phase est repliée pour garder sa précision en simple flottant
          const le = x * v.ux + y * v.uy - (this.phases[i] % 40960)
          const tr = y * v.ux - x * v.uy
          sommet(x, y, le, tr, plein, GENRE_NAPPE, i * 0.37, v.chaud ? 1 : 0)
        }
      }
      for (let b = 0; b < 3; b++) {
        for (let a = 0; a < 3; a++) {
          const p = base + b * 4 + a
          I[ni++] = p
          I[ni++] = p + 1
          I[ni++] = p + 5
          I[ni++] = p
          I[ni++] = p + 5
          I[ni++] = p + 4
        }
      }
    }

    // ---- les filets : un ruban par grain, effilé vers sa queue
    const z = Math.max(0.05, vue.zoom)
    for (let i = 0; i < FILETS_MAX; i++) {
      if (this.age[i] < 0) continue
      const b0 = i * POINTS
      const alpha =
        this.eclat[i] *
        lisse(0, 0.35, this.age[i]) *
        lisse(0, 0.45, this.vie[i] - this.age[i]) *
        (1 - lisse(0, 0.5, this.dehors[i]))
      if (alpha < 0.01) continue
      // de loin, un filet plus fin que le pixel scintillerait
      const demi = Math.max(this.large[i], 1 / z)
      // un grain presque immobile est un POINT : sans longueur, son ruban
      // n'aurait pas d'aire. On lui en donne une, dans son sens.
      const base = n
      let px = 0
      let py = 0
      for (let k = 0; k < POINTS; k++) {
        const x = this.trX[b0 + k]
        const y = this.trY[b0 + k]
        const kp = Math.min(k + 1, POINTS - 1)
        const km = Math.max(k - 1, 0)
        const dx = this.trX[b0 + km] - this.trX[b0 + kp]
        const dy = this.trY[b0 + km] - this.trY[b0 + kp]
        const d = Math.hypot(dx, dy)
        if (d > 0.3) {
          px = -dy / d
          py = dx / d
        } else if (k === 0) {
          const w = Math.hypot(this.vx[i], this.vy[i]) || 1
          px = -this.vy[i] / w
          py = this.vx[i] / w
        }
        const le = k / (POINTS - 1)
        // un fuseau : pointu en tête, plein juste derrière, effilé en queue
        const w = demi * (0.25 + 0.75 * lisse(0, 0.2, le)) * (1 - 0.7 * le)
        // la tête avance d'un rayon : le grain garde un corps, même au repos
        const av = k === 0 ? demi : 0
        const ax = x + py * av
        const ay = y - px * av
        sommet(ax + px * w, ay + py * w, le, 1, alpha, GENRE_FILET, this.chaud[i], 0)
        sommet(ax - px * w, ay - py * w, le, -1, alpha, GENRE_FILET, this.chaud[i], 0)
        if (k > 0) {
          const q = base + (k - 1) * 2
          I[ni++] = q
          I[ni++] = q + 1
          I[ni++] = q + 2
          I[ni++] = q + 1
          I[ni++] = q + 3
          I[ni++] = q + 2
        }
      }
    }
    this.nSommets = n
    this.nIndices = ni
  }
}
