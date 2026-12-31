// LES GESTES DE L'ARBRE, dans le solveur.
//
// Chaque geste est une règle posée AUTOUR du pas (avantPas / apresPas) : il
// écrit des vitesses et des marques, le solveur garde la main sur la matière.
// Rien n'est retenu par indice de particule — le re-tri spatial les change
// toutes les 0,25 s. Ce qu'un geste doit suivre porte une MARQUE (solver.ts).
//
// LA RÈGLE QUI PRIME : AUCUN GESTE NE POUSSE GRATUITEMENT. On avance parce
// qu'on rejette (dash d'eau, fissure, souffle, capsule), parce qu'on laisse
// quelque chose derrière (grappin), ou parce qu'une paroi rend l'élan qu'on
// lui a apporté (détente). Tout le reste PRÊTE une vitesse et la reprend. Une
// spec le tient, geste par geste (gestes.spec.ts).

import { dansForme, type FormeBox } from '../game/formes'
import { MAT_GRILLE, MAT_HYDROPHOBE } from '../game/level'
import type { AjoutId, GesteId } from '../game/gestes'
import {
  KIND_FREE,
  KIND_PLAYER,
  MARQUE_ANCRE,
  MARQUE_BOULET,
  MARQUE_BRAS,
  MARQUE_BUE,
  MARQUE_COEUR,
  MARQUE_COLLE,
  MARQUE_COQUE,
  MARQUE_ECLAT,
  MARQUE_FIGE,
  MARQUE_PART,
  MARQUE_RAPPEL,
  MARQUE_RIEN,
  type FluidSim,
} from './solver'

/** Les chiffres des gestes, mesurés au solveur (gestes.spec.ts les garde). */
export const G = {
  dashPart: 0.15, // du corps, en un paquet
  dashVitesse: 1400,
  dashEventail: 0.35, // rad : sans le boulet, le paquet s'ouvre en gerbe
  bouletDuree: 2.5,
  brasPart: 0.24,
  brasLong: 420,
  brasVitesse: 650,
  brasRetour: 450,
  grappinPart: 0.03,
  grappinVitesse: 350,
  partPart: 0.3,
  rappelVitesse: 420,
  rappelDuree: 6,
  fissurePart: 0.06,
  fissureVitesse: 2200,
  cramponPrise: 5, // u : à cette distance d'une paroi, les crochets prennent
  eclatPart: 0.03,
  fenetreDash: 2.5, // s : au-delà, ce n'est plus un dash, c'est une dérive
  virageMin: 90, // u/s
  lacetTaux: 6, // rad/s
  soufflePart: 0.06,
  souffleVitesse: 700,
  soufflePousse: 520,
  soufflePortee: 460,
  courantLong: 700,
  courantLarge: 260,
  courantDuree: 4,
  courantAllure: 300,
  aspirePortee: 460,
  aspireVitesse: 380,
  aspirePeage: 5, // une goutte bue sur cinq se perd
  chargeGouttes: 60, // gouttes gardées pour rallumer un dash
  muePart: 0.2,
  coqueEpaisseur: 14,
  coqueChoc: 230, // u/s de changement de vitesse d'un pas à l'autre
  capsuleGaz: 0.18,
  capsuleJet: 1.5, // le gaz enfermé presse : chaque goutte part plus vite
  precipPortee: 300,
  precipDuree: 0.9,
} as const

export interface Courant {
  x: number
  y: number
  dx: number
  dy: number
  long: number
  large: number
  reste: number
}

/** Un bloc se trouve-t-il dans l'emprise de cette porte ? */
export function porteCalee(b: FormeBox | null, blocs: readonly BlocFige[]): boolean {
  return b !== null && blocs.some((c) => c.minX < b.maxX && c.maxX > b.minX && c.minY < b.maxY && c.maxY > b.minY)
}

/** Un bloc de glace cloué dans la salle, vu de l'extérieur (laser, portes). */
export interface BlocFige {
  numero: number
  sorte: 'cale' | 'mue'
  minX: number
  minY: number
  maxX: number
  maxY: number
  n: number
}

export class Gestes {
  /** ce que le joueur a appris (AjoutId) : change ce que les gestes font */
  ajouts = new Set<AjoutId>()
  courants: Courant[] = []
  blocs: BlocFige[] = []

  // le geste TENU, tel que les mains le demandent à cet instant
  private tenu: GesteId | null = null
  private viseX = 0
  private viseY = 0

  private numero = 1
  private boulet = 0
  private bras = { actif: false, L: 0, dx: 1, dy: 0, n: 0, accroche: false, ax: 0, ay: 0, servi: false }
  private colles = false
  private part = { posee: false, x: 0, y: 0, n: 0, rappel: 0 }
  private fissures = 0
  private crampon = { pris: false, vitesse: 0, repos: 0 }
  private vitesseAvant = 0
  private dash = { t: 0, vire: false }
  private bues = 0
  private charge = 0
  private abri = { sorte: null as null | 'coque' | 'capsule', vx: 0, vy: 0, jet: 0, age: 0 }
  private precip = { t: 0, x: 0, y: 0, vx: 0, vy: 0 }
  private ancre = { actif: false, vu: false, x: 0, y: 0, vx: 0, vy: 0, refuse: false }

  constructor(readonly sim: FluidSim) {}

  // ---- Ce que le jeu lit ------------------------------------------------------

  get partPosee(): boolean {
    return this.part.posee
  }
  /** où elle attend, pour le dessin */
  get partLaissee(): { x: number; y: number; rayon: number; rappel: boolean } | null {
    const p = this.part
    if (!p.posee) return null
    return { x: p.x, y: p.y, rayon: this.rayonDe(p.n), rappel: p.rappel > 0 }
  }
  get abrite(): 'coque' | 'capsule' | null {
    return this.abri.sorte
  }
  get cramponPris(): boolean {
    return this.crampon.pris
  }
  /** le miroir tenu : où repart un faisceau */
  get miroir(): { dx: number; dy: number } | null {
    if (this.tenu !== 'miroir' || !this.entier('eau', 0.5)) return null
    const dx = this.viseX - this.sim.stats.centroidX
    const dy = this.viseY - this.sim.stats.centroidY
    const d = Math.hypot(dx, dy)
    return d < 1 ? null : { dx: dx / d, dy: dy / d }
  }
  get grappinPris(): boolean {
    return this.bras.accroche
  }
  get fissuresRestantes(): number {
    return Math.max(0, (this.ajouts.has('fissure2') ? 2 : 1) - this.fissures)
  }
  /** 0..1 : où en est le dash que l'aspiration rallume */
  get chargeFrac(): number {
    return this.ajouts.has('charge') ? this.charge / this.plein : 0
  }

  // ---- Les outils -------------------------------------------------------------

  /** gouttes à boire pour rallumer un dash, en particules */
  private get plein(): number {
    return G.chargeGouttes * this.sim.params.grains
  }

  /** Le rayon d'une masse de `n` particules au repos : un disque, ou une boule. */
  private rayonDe(n: number): number {
    const s = this.sim
    const e = s.params.particleSpacing
    return s.vol ? s.vol.rayon(n, e) : e * Math.sqrt((n * 0.866) / Math.PI)
  }

  private *corps(): Generator<number> {
    const s = this.sim
    for (let i = 0; i < s.count; i++) if (s.kind[i] === KIND_PLAYER) yield i
  }

  private entier(etat: 'eau' | 'glace' | 'vapeur', seuil = 0.6): boolean {
    const s = this.sim
    if (s.dispersed || s.playerCount < 12) return false
    let n = 0
    for (const i of this.corps()) {
      const e = s.frozen[i] === 1 ? 'glace' : s.gaseous[i] === 1 ? 'vapeur' : 'eau'
      if (e === etat) n++
    }
    return n >= s.playerCount * seuil
  }

  /** la direction corps → visée, ou null si l'on vise son propre centre */
  private vers(aimX: number, aimY: number): { dx: number; dy: number; d: number } | null {
    this.sim.updatePlayerStats()
    const dx = aimX - this.sim.stats.centroidX
    const dy = aimY - this.sim.stats.centroidY
    const d = Math.hypot(dx, dy)
    return d < 1e-3 ? null : { dx: dx / d, dy: dy / d, d }
  }

  /** jusqu'où l'on va dans cette direction avant une paroi */
  private libre(x: number, y: number, dx: number, dy: number, max: number): number {
    const s = this.sim
    for (let d = 12; d <= max; d += 12) {
      const px = x + dx * d
      const py = y + dy * d
      if (px < s.bounds.minX || px > s.bounds.maxX || py < s.bounds.minY || py > s.bounds.maxY) return d - 12
      // une grille n'arrête pas la vapeur, et ce regard ne sert qu'à elle
      for (const b of s.boxes) if (b.material !== MAT_GRILLE && dansForme(b as FormeBox, px, py)) return d - 12
    }
    return max
  }

  private pousse(ax: number, ay: number): void {
    const s = this.sim
    for (const i of this.corps()) {
      s.velX[i] += ax
      s.velY[i] += ay
    }
  }

  /** le corps contre une paroi (ou le bord de la cuve) : la normale moyenne */
  private paroi(marge: number): { nx: number; ny: number } | null {
    const s = this.sim
    const b = s.bounds
    const r = s.params.particleSpacing * 0.5 + marge
    let nx = 0
    let ny = 0
    let k = 0
    for (const i of this.corps()) {
      if (s.contactMat[i] >= 0 && s.contactMat[i] !== MAT_HYDROPHOBE) k++
      if (s.posX[i] < b.minX + r) { nx++; k++ }
      if (s.posX[i] > b.maxX - r) { nx--; k++ }
      if (s.posY[i] < b.minY + r) { ny++; k++ }
      if (s.posY[i] > b.maxY - r) { ny--; k++ }
    }
    return k > 0 ? { nx, ny } : null
  }

  // ---- LE SECOND GESTE : l'appui, puis le relâchement -------------------------

  /** Le bouton s'enfonce. Rend vrai si le geste est parti (retour de manette,
   *  son) ; un geste tenu part ici et vit dans avantPas. */
  appuie(id: GesteId, x: number, y: number): boolean {
    if (this.abri.sorte) return false // sous sa coque, le corps n'agit plus dehors
    this.viseX = x
    this.viseY = y
    switch (id) {
      case 'dash': return this.dashEau(x, y)
      case 'part': return this.part.posee ? this.ajouts.has('reveil') ? this.saute() : this.rappelle() : this.laisse(x, y)
      case 'fissure': return this.fissure(x, y)
      case 'eclat': return this.eclat(x, y)
      case 'souffle': return this.souffle(x, y)
      case 'virage':
        if (this.ajouts.has('lacet')) break
        return this.vire(x, y)
    }
    this.tenu = id
    return id === 'filament' ? this.tendBras(x, y) : true
  }

  /** La main bouge, bouton enfoncé. */
  vise(x: number, y: number): void {
    this.viseX = x
    this.viseY = y
  }

  relache(): void {
    const id = this.tenu
    this.tenu = null
    if (id === 'crampon') this.lacheCrampon()
    if (id === 'filament') this.lacheBras()
  }

  /** La part laissée revient, même quand l'appui court sert au réveil. */
  rappelle(): boolean {
    const s = this.sim
    if (!this.part.posee || this.part.rappel > 0) return false
    this.part.rappel = G.rappelDuree
    for (let i = 0; i < s.count; i++) {
      if (s.marque[i] !== MARQUE_PART) continue
      s.marque[i] = MARQUE_RAPPEL
      s.cooldown[i] = 0
    }
    return true
  }

  // ---- L'EAU ------------------------------------------------------------------

  // LE DASH D'EAU : une grosse réserve qui part d'un coup vers le point visé,
  // et le corps de l'autre côté. Même règle que le jet, donc même main.
  private dashEau(x: number, y: number): boolean {
    const s = this.sim
    const p = s.params
    if (!this.entier('eau')) return false
    const v = this.vers(x, y)
    if (!v) return false
    const boulet = this.ajouts.has('boulet')
    const n = Math.round(s.playerCount * G.dashPart)
    const rang: { i: number; d: number }[] = []
    for (const i of this.corps()) {
      if (s.frozen[i] === 1 || s.gaseous[i] === 1) continue
      rang.push({ i, d: (s.posX[i] - s.stats.centroidX) * v.dx + (s.posY[i] - s.stats.centroidY) * v.dy })
    }
    if (rang.length < n + 6) return false
    rang.sort((a, b) => b.d - a.d)
    const { velX, velY } = s.stats
    let px = 0
    let py = 0
    for (let k = 0; k < n; k++) {
      const i = rang[k].i
      // la gerbe s'ouvre selon la place dans la couche : le bord part de côté
      const lat = (s.posY[i] - s.stats.centroidY) * v.dx - (s.posX[i] - s.stats.centroidX) * v.dy
      const a = boulet ? 0 : (Math.max(-1, Math.min(1, lat / Math.max(1, s.stats.rmsRadius))) * G.dashEventail)
      const vt = G.dashVitesse * (boulet ? 1 : 0.85 + 0.3 * ((k * 0.618) % 1))
      const ux = v.dx * Math.cos(a) - v.dy * Math.sin(a)
      const uy = v.dx * Math.sin(a) + v.dy * Math.cos(a)
      const nx = velX + ux * vt
      const ny = velY + uy * vt
      px += nx - s.velX[i]
      py += ny - s.velY[i]
      s.velX[i] = nx
      s.velY[i] = ny
      s.posX[i] += v.dx * p.kernelRadius
      s.posY[i] += v.dy * p.kernelRadius
      s.kind[i] = KIND_FREE
      s.cooldown[i] = p.reabsorbCooldown * s.reabsorbFactor
      s.duCorps[i] = 2
      s.enPretCount++
      s.marque[i] = boulet ? MARQUE_BOULET : MARQUE_RIEN
      s.playerCount--
    }
    // la réaction, exacte, sur tout ce qui reste
    this.pousse(-px / s.playerCount, -py / s.playerCount)
    if (boulet) this.boulet = G.bouletDuree
    s.updatePlayerStats()
    return true
  }

  // LE BOULET : le paquet garde UNE vitesse et se tient serré. Les chocs lui
  // en retirent ; il ne s'en rend pas.
  private tientBoulet(dt: number): void {
    const s = this.sim
    this.boulet -= dt
    let n = 0
    let x = 0
    let y = 0
    let vx = 0
    let vy = 0
    for (let i = 0; i < s.count; i++) {
      if (s.marque[i] !== MARQUE_BOULET) continue
      n++
      x += s.posX[i]
      y += s.posY[i]
      vx += s.velX[i]
      vy += s.velY[i]
    }
    if (n === 0) return
    x /= n
    y /= n
    vx /= n
    vy /= n
    const k = 1 - Math.exp(-14 * dt)
    for (let i = 0; i < s.count; i++) {
      if (s.marque[i] !== MARQUE_BOULET) continue
      if (this.boulet <= 0) {
        s.marque[i] = MARQUE_RIEN
        continue
      }
      s.velX[i] += (vx + (x - s.posX[i]) * 2 - s.velX[i]) * k
      s.velY[i] += (vy + (y - s.posY[i]) * 2 - s.velY[i]) * k
      if (s.vol) s.vol.velZ[i] += (-s.vol.posZ[i] * 2 - s.vol.velZ[i]) * k
    }
  }

  // LE FILAMENT : un bras de trois gouttes de large. `place` numérote les
  // gouttes depuis la pointe ; chacune suit sa place le long du bras. Le reste
  // du corps encaisse l'opposé : s'étirer ne fait pas avancer.
  private tendBras(x: number, y: number): boolean {
    const s = this.sim
    const b = this.bras
    if (b.actif) return false
    const v = this.vers(x, y)
    if (!v || !this.entier('eau')) return false
    const n = Math.round(s.playerCount * G.brasPart)
    const rang: { i: number; d: number }[] = []
    for (const i of this.corps()) {
      if (s.frozen[i] === 1 || s.gaseous[i] === 1) continue
      const rx = s.posX[i] - s.stats.centroidX
      const ry = s.posY[i] - s.stats.centroidY
      const la = ry * v.dx - rx * v.dy
      rang.push({ i, d: rx * v.dx + ry * v.dy - (s.vol ? Math.hypot(la, s.vol.posZ[i]) : Math.abs(la)) * 0.8 })
    }
    if (rang.length < n * 2) return false
    rang.sort((p, q) => q.d - p.d)
    for (let k = 0; k < n; k++) {
      s.marque[rang[k].i] = MARQUE_BRAS
      s.place[rang[k].i] = k
    }
    Object.assign(b, { actif: true, L: 20, dx: v.dx, dy: v.dy, n, accroche: false, servi: false })
    return true
  }

  private lacheBras(): void {
    if (this.bras.accroche) this.decroche()
  }

  private decroche(): void {
    const s = this.sim
    const b = this.bras
    b.accroche = false
    b.servi = true // une accroche par bras tendu
    // la pointe reste sur la paroi : c'est le prix du trajet
    for (let i = 0; i < s.count; i++) {
      if (s.marque[i] !== MARQUE_COLLE || s.kind[i] !== KIND_PLAYER) continue
      this.colles = true
      s.kind[i] = KIND_FREE
      s.cooldown[i] = 3
      s.duCorps[i] = 1
      s.playerCount--
    }
    s.updatePlayerStats()
  }

  private majBras(dt: number): void {
    const s = this.sim
    const b = this.bras
    let bx = 0
    let by = 0
    let bvx = 0
    let bvy = 0
    let m = 0
    for (const i of this.corps()) {
      if (s.marque[i] === MARQUE_BRAS || s.marque[i] === MARQUE_COLLE) continue
      bx += s.posX[i]
      by += s.posY[i]
      bvx += s.velX[i]
      bvy += s.velY[i]
      m++
    }
    if (m < 6 || s.dispersed) return this.rangeBras()
    bx /= m
    by /= m
    bvx /= m
    bvy /= m
    const R = this.rayonDe(m) * 0.8
    const tenu = this.tenu === 'filament' && !b.servi

    if (b.accroche) {
      // LE GRAPPIN : la paroi tient la pointe, le corps s'y hale. C'est elle
      // qui encaisse, et la pointe qu'on y laisse paie le trajet.
      const dx = b.ax - bx
      const dy = b.ay - by
      const d = Math.hypot(dx, dy)
      // il freine en arrivant : lancé jusqu'au bout, il s'écrasait sur la
      // paroi et s'étalait. Lâché en route, il garde son élan.
      const arrive = s.rayonCompact()
      if (!tenu || d < arrive + 24) return this.decroche()
      b.dx = dx / d
      b.dy = dy / d
      const k = 1 - Math.exp(-5 * dt)
      const v = Math.min(G.grappinVitesse, (d - arrive) * 3.5)
      for (const i of this.corps()) {
        if (s.marque[i] === MARQUE_COLLE) {
          s.velX[i] = 0
          s.velY[i] = 0
          continue
        }
        s.velX[i] += (b.dx * v - s.velX[i]) * k
        s.velY[i] += (b.dy * v - s.velY[i]) * k
      }
      b.L = Math.max(0, d - R)
      return
    }

    // la pointe : où elle en est vraiment (une paroi l'arrête, le bras ne
    // s'étire pas au travers)
    let tipL = 0
    let tipN = 0
    let touche = 0
    let tx = 0
    let ty = 0
    const q = Math.max(6, Math.round(b.n * 0.08))
    for (const i of this.corps()) {
      if (s.marque[i] !== MARQUE_BRAS || s.place[i] >= q) continue
      tipL += (s.posX[i] - bx) * b.dx + (s.posY[i] - by) * b.dy
      tipN++
      const bo = s.bounds
      const r = s.params.particleSpacing
      const bord = s.posX[i] < bo.minX + r || s.posX[i] > bo.maxX - r || s.posY[i] < bo.minY + r || s.posY[i] > bo.maxY - r
      if (bord || (s.contactMat[i] >= 0 && s.contactMat[i] !== MAT_HYDROPHOBE)) {
        touche++
        tx += s.posX[i]
        ty += s.posY[i]
      }
    }
    tipL = tipN > 0 ? tipL / tipN - R : 0
    if (tenu) {
      const ax = this.viseX - bx
      const ay = this.viseY - by
      const d = Math.hypot(ax, ay)
      if (d > 1) {
        const a0 = Math.atan2(b.dy, b.dx)
        let da = Math.atan2(ay, ax) - a0
        da = Math.atan2(Math.sin(da), Math.cos(da))
        const a = a0 + Math.max(-3 * dt, Math.min(3 * dt, da))
        b.dx = Math.cos(a)
        b.dy = Math.sin(a)
      }
      const but = Math.max(20, Math.min(d - R, G.brasLong, (b.n / (s.vol ? 7 : 3)) * s.params.particleSpacing * 0.9))
      b.L = Math.min(but, b.L + G.brasVitesse * dt, Math.max(20, tipL + 60))
      if (this.ajouts.has('grappin') && touche >= 2) {
        this.accroche(tx / touche, ty / touche)
        return
      }
    } else {
      b.L -= G.brasRetour * dt
      if (b.L <= 0) return this.rangeBras()
    }
    const e = s.params.particleSpacing
    const k = 1 - Math.exp(-28 * dt)
    let ix = 0
    let iy = 0
    for (const i of this.corps()) {
      if (s.marque[i] !== MARQUE_BRAS) continue
      // les rangées se suivent à écart FIXE derrière la pointe : ce qui n'est
      // pas encore sorti reste du corps ordinaire. Le bras coule hors du corps
      // et y rentre — il ne se tasse jamais, sinon il éclaterait en rentrant.
      // à plat, un ruban de trois gouttes de large ; en volume, une corde de sept brins
      const brins = s.vol ? 7 : 3
      const brin = s.place[i] % brins
      const le = R + b.L - Math.floor(s.place[i] / brins) * e * 0.9
      if (le < R * 0.6) {
        if (!tenu) {
          // rentrée : elle rend sa vitesse au corps au lieu de le traverser
          s.marque[i] = MARQUE_RIEN
          ix += bvx - s.velX[i]
          iy += bvy - s.velY[i]
          s.velX[i] = bvx
          s.velY[i] = bvy
        }
        continue
      }
      const tourne = (brin * Math.PI) / 3
      const la = s.vol ? (brin === 6 ? 0 : Math.cos(tourne) * e) : (brin - 1) * e * 0.9
      if (s.vol) s.vol.velZ[i] += (((brin === 6 ? 0 : Math.sin(tourne) * e) - s.vol.posZ[i]) * 14 - s.vol.velZ[i]) * k
      const ex = bx + b.dx * le - b.dy * la - s.posX[i]
      const ey = by + b.dy * le + b.dx * la - s.posY[i]
      const d = Math.hypot(ex, ey)
      const v = d > 1e-6 ? Math.min(800, d * 14) / d : 0
      const gx = (bvx + ex * v - s.velX[i]) * k
      const gy = (bvy + ey * v - s.velY[i]) * k
      s.velX[i] += gx
      s.velY[i] += gy
      ix += gx
      iy += gy
    }
    for (const i of this.corps()) {
      if (s.marque[i] === MARQUE_BRAS) continue
      s.velX[i] -= ix / m
      s.velY[i] -= iy / m
    }
  }

  /** les pointes laissées derrière : elles tiennent à la paroi, à reprendre
   *  en repassant dessus */
  private tientColles(): void {
    const s = this.sim
    this.colles = false
    for (let i = 0; i < s.count; i++) {
      if (s.marque[i] !== MARQUE_COLLE || s.kind[i] === KIND_PLAYER) continue
      this.colles = true
      s.velX[i] = 0
      s.velY[i] = 0
    }
  }

  private accroche(x: number, y: number): void {
    const s = this.sim
    const b = this.bras
    const colle = Math.max(4, Math.round(s.playerCount * G.grappinPart))
    for (const i of this.corps())
      if (s.marque[i] === MARQUE_BRAS && s.place[i] < colle) s.marque[i] = MARQUE_COLLE
    b.accroche = true
    b.ax = x
    b.ay = y
  }

  private rangeBras(): void {
    const s = this.sim
    if (this.bras.accroche) this.decroche()
    this.bras.actif = false
    for (let i = 0; i < s.count; i++) if (s.marque[i] === MARQUE_BRAS) s.marque[i] = MARQUE_RIEN
  }

  // LA PART LAISSÉE : un tiers du corps, du côté visé, ne suit plus. Elle
  // tient sa place — elle garde une plaque, bouche une fente — et ne revient
  // qu'appelée. Ce qu'on laisse emporte SON élan, rien de plus.
  private laisse(x: number, y: number): boolean {
    const s = this.sim
    if (!this.entier('eau')) return false
    const v = this.vers(x, y) ?? { dx: 1, dy: 0, d: 1 }
    const n = Math.round(s.playerCount * G.partPart)
    const rang: { i: number; d: number }[] = []
    for (const i of this.corps())
      if (s.frozen[i] === 0 && s.gaseous[i] === 0) rang.push({ i, d: s.posX[i] * v.dx + s.posY[i] * v.dy })
    if (rang.length < n * 2) return false
    rang.sort((a, b) => b.d - a.d)
    let px = 0
    let py = 0
    for (let k = 0; k < n; k++) {
      const i = rang[k].i
      this.devientPart(i)
      px += s.posX[i]
      py += s.posY[i]
    }
    this.part = { posee: true, x: px / n, y: py / n, n, rappel: 0 }
    s.updatePlayerStats()
    return true
  }

  private devientPart(i: number): void {
    const s = this.sim
    s.marque[i] = MARQUE_PART
    s.kind[i] = KIND_FREE
    s.duCorps[i] = 1
    s.cooldown[i] = 0
    s.playerCount--
  }

  // LE RÉVEIL : la conscience change de corps. Rien ne bouge dans la salle —
  // seul change celui des deux que l'on joue.
  private saute(): boolean {
    const s = this.sim
    if (this.part.rappel > 0 || s.dispersed) return false
    let n = 0
    for (let i = 0; i < s.count; i++) if (s.marque[i] === MARQUE_PART) n++
    if (n < 12) return false
    s.updatePlayerStats()
    const { centroidX, centroidY } = s.stats
    this.rangeBras()
    for (let i = 0; i < s.count; i++) {
      if (s.marque[i] === MARQUE_PART) {
        s.marque[i] = MARQUE_RIEN
        s.kind[i] = KIND_PLAYER
        s.duCorps[i] = 0
        s.playerCount++
      } else if (s.kind[i] === KIND_PLAYER) this.devientPart(i)
    }
    this.part.x = centroidX
    this.part.y = centroidY
    s.updatePlayerStats()
    s.relabel()
    return true
  }

  private majPart(dt: number): void {
    const s = this.sim
    const p = this.part
    const rappel = p.rappel > 0
    if (rappel) p.rappel -= dt
    const { centroidX, centroidY, velX, velY } = s.stats
    const rc = s.rayonCompact()
    const k = 1 - Math.exp(-8 * dt)
    let n = 0
    for (let i = 0; i < s.count; i++) {
      const m = s.marque[i]
      if (m !== MARQUE_PART && m !== MARQUE_RAPPEL) continue
      if (s.kind[i] === KIND_PLAYER) continue
      n++
      if (m === MARQUE_RAPPEL) {
        if (p.rappel <= 0) {
          // coincée derrière une paroi : elle se repose là où elle est
          s.marque[i] = MARQUE_PART
          continue
        }
        const dx = centroidX - s.posX[i]
        const dy = centroidY - s.posY[i]
        const d = Math.hypot(dx, dy) || 1
        // elle ralentit en touchant au but : lancée à fond, elle bousculait
        // le corps, et le rappel devenait une poussée
        const v = Math.min(G.rappelVitesse, 70 + Math.max(0, d - rc) * 3) / d
        s.velX[i] += (velX + dx * v - s.velX[i]) * k
        s.velY[i] += (velY + dy * v - s.velY[i]) * k
      } else {
        // elle attend : posée, resserrée sur elle-même, sans dériver
        const dx = p.x - s.posX[i]
        const dy = p.y - s.posY[i]
        const d = Math.hypot(dx, dy)
        const v = d > 1e-6 ? Math.min(60, d * 0.8) / d : 0
        s.velX[i] += (dx * v - s.velX[i]) * k
        s.velY[i] += (dy * v - s.velY[i]) * k
      }
    }
    p.n = n
    if (n === 0) p.posee = false
    else if (rappel && p.rappel <= 0) {
      let x = 0
      let y = 0
      for (let i = 0; i < s.count; i++)
        if (s.marque[i] === MARQUE_PART) { x += s.posX[i]; y += s.posY[i] }
      p.x = x / n
      p.y = y / n
    }
  }

  // L'ANCRAGE : toucher le BOUT de son corps le retient, le reste vient à lui.
  // Il retient dans la dérive du corps, pas dans la salle : cloué au vide, il
  // serait un frein gratuit. Rend faux si le corps n'est pas étiré — le
  // regroupement d'avant s'en charge alors (et toucher en boucle le bord d'un
  // corps rond ne le fait pas ramper).
  ancrage(dt: number, x: number, y: number): boolean {
    const s = this.sim
    const a = this.ancre
    a.vu = true
    if (a.refuse) return false
    if (!a.actif) {
      s.updatePlayerStats()
      const rc = s.rayonCompact()
      const d = Math.hypot(x - s.stats.centroidX, y - s.stats.centroidY)
      if (!this.ajouts.has('ancrage') || d < rc * 1.6 || !this.entier('eau')) {
        a.refuse = true
        return false
      }
      Object.assign(a, { actif: true, x, y, vx: s.stats.velX, vy: s.stats.velY })
      for (const i of this.corps())
        if (Math.hypot(s.posX[i] - x, s.posY[i] - y) < s.params.kernelRadius * 2.5) s.marque[i] = MARQUE_ANCRE
    }
    a.x += a.vx * dt
    a.y += a.vy * dt
    const k = 1 - Math.exp(-5 * dt)
    for (const i of this.corps()) {
      if (s.frozen[i] === 1 || s.gaseous[i] === 1) continue
      if (s.marque[i] === MARQUE_ANCRE) {
        s.velX[i] = a.vx
        s.velY[i] = a.vy
        continue
      }
      const dx = a.x - s.posX[i]
      const dy = a.y - s.posY[i]
      const d = Math.hypot(dx, dy) || 1
      const v = Math.min(Math.sqrt(s.params.regroupAccel * d), s.params.regroupDamp * d, 420) / d
      s.velX[i] += (a.vx + dx * v - s.velX[i]) * k
      s.velY[i] += (a.vy + dy * v - s.velY[i]) * k
    }
    return true
  }

  private finAncrage(): void {
    const s = this.sim
    const a = this.ancre
    if (a.actif) {
      // la vitesse prêtée est reprise : la dérive d'avant est celle d'après
      s.updatePlayerStats()
      this.pousse(a.vx - s.stats.velX, a.vy - s.stats.velY)
      for (let i = 0; i < s.count; i++) if (s.marque[i] === MARQUE_ANCRE) s.marque[i] = MARQUE_RIEN
    }
    a.actif = false
    a.refuse = false
  }

  // ---- LA GLACE ---------------------------------------------------------------

  // LA FISSURE : un souffle de gaz formé au cœur sort par l'arrière du bloc,
  // qui part de l'autre côté. Une correction par gel, deux avec la double.
  private fissure(x: number, y: number): boolean {
    const s = this.sim
    if (this.fissuresRestantes === 0 || !this.entier('glace', 0.95)) return false
    const v = this.vers(x, y)
    if (!v) return false
    const n = Math.round(s.playerCount * G.fissurePart)
    const rang: { i: number; d: number }[] = []
    for (const i of this.corps())
      rang.push({ i, d: -((s.posX[i] - s.stats.centroidX) * v.dx + (s.posY[i] - s.stats.centroidY) * v.dy) })
    rang.sort((a, b) => b.d - a.d)
    let px = 0
    let py = 0
    for (let k = 0; k < n; k++) {
      const i = rang[k].i
      const a = ((k / Math.max(1, n - 1)) * 2 - 1) * 0.3
      const ux = -(v.dx * Math.cos(a) - v.dy * Math.sin(a))
      const uy = -(v.dx * Math.sin(a) + v.dy * Math.cos(a))
      const nx = s.stats.velX + ux * G.fissureVitesse
      const ny = s.stats.velY + uy * G.fissureVitesse
      px += nx - s.velX[i]
      py += ny - s.velY[i]
      s.velX[i] = nx
      s.velY[i] = ny
      s.posX[i] -= v.dx * 14
      s.posY[i] -= v.dy * 14
      s.frozen[i] = 0
      s.frost[i] = 0
      s.vapor[i] = 1
      s.gaseous[i] = 1
      s.gasLink[i] = 1
      s.souffle[i] = 1.6
      s.kind[i] = KIND_FREE
      s.cooldown[i] = s.params.reabsorbCooldown
      s.duCorps[i] = 0 // perdu : ce gaz ne revient pas de lui-même
      s.playerCount--
    }
    this.pousse(-px / s.playerCount, -py / s.playerCount)
    s.iceDirty = true
    s.updatePlayerStats()
    this.fissures++
    return true
  }

  // L'ÉCLAT : le tir de glace du moteur, sans carte ni ralenti. Avec la CALE,
  // il se fige où il touche.
  private eclat(x: number, y: number): boolean {
    return this.sim.lanceEclat(x, y, Math.max(G.eclatPart, this.sim.params.glaceTir), MARQUE_ECLAT, this.numero++) > 0
  }

  private figeEclats(): void {
    const s = this.sim
    const b = s.bounds
    const r = s.params.particleSpacing * 0.5 + 1
    const touches = new Set<number>()
    for (let i = 0; i < s.count; i++) {
      if (s.marque[i] !== MARQUE_ECLAT || s.kind[i] !== KIND_FREE || s.frozen[i] !== 1) continue
      const bord = s.posX[i] <= b.minX + r || s.posX[i] >= b.maxX - r || s.posY[i] <= b.minY + r || s.posY[i] >= b.maxY - r
      if (bord || s.contactMat[i] >= 0) touches.add(s.place[i])
    }
    if (touches.size === 0) return
    for (let i = 0; i < s.count; i++)
      if (s.marque[i] === MARQUE_ECLAT && touches.has(s.place[i])) s.marque[i] = MARQUE_FIGE
    for (const numero of touches) this.blocs.push({ numero, sorte: 'cale', minX: 0, minY: 0, maxX: 0, maxY: 0, n: 0 })
    this.majBlocs()
  }

  // LES BLOCS, à l'état de l'instant : la chaleur les fond, particule par
  // particule. Un bloc fondu n'est plus un bloc.
  private majBlocs(): void {
    const s = this.sim
    let figes = 0
    const par = new Map(this.blocs.map((b) => [b.numero, Object.assign(b, { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity, n: 0 })]))
    let dedans = false
    for (let i = 0; i < s.count; i++) {
      if (s.marque[i] !== MARQUE_FIGE) continue
      const b = par.get(s.place[i])
      if (s.frozen[i] === 0 || !b) {
        s.marque[i] = MARQUE_RIEN
        s.duCorps[i] = 1
        continue
      }
      figes++
      s.velX[i] = 0
      s.velY[i] = 0
      b.n++
      if (s.posX[i] - 4 < b.minX) b.minX = s.posX[i] - 4
      if (s.posY[i] - 4 < b.minY) b.minY = s.posY[i] - 4
      if (s.posX[i] + 4 > b.maxX) b.maxX = s.posX[i] + 4
      if (s.posY[i] + 4 > b.maxY) b.maxY = s.posY[i] + 4
    }
    s.figes = figes
    this.blocs = this.blocs.filter((b) => b.n > 0)
    // la mue laisse sortir celui qui vient d'y naître, puis se referme
    const mue = par.get(s.corpsDansFige)
    if (mue && mue.n > 0) {
      for (const i of this.corps())
        if (s.posX[i] > mue.minX && s.posX[i] < mue.maxX && s.posY[i] > mue.minY && s.posY[i] < mue.maxY) {
          dedans = true
          break
        }
    }
    if (!dedans) s.corpsDansFige = -1
  }

  // LE CRAMPON : tenu, le bloc prend la première paroi qu'il touche. Il garde
  // en mémoire la vitesse de son arrivée : LA DÉTENTE la rend, où l'on vise.
  private majCrampon(): void {
    const s = this.sim
    const c = this.crampon
    if (!c.pris) {
      if (this.tenu !== 'crampon' || c.repos > 0 || !this.entier('glace', 0.95)) return
      if (!this.paroi(G.cramponPrise)) return
      c.pris = true
      c.vitesse = this.vitesseAvant
    }
    for (const i of this.corps()) {
      s.velX[i] = 0
      s.velY[i] = 0
      if (s.frozen[i] === 1) s.welded[i] = 1
    }
    if (!this.entier('glace', 0.5)) c.pris = false // fondu : plus rien ne tient
  }

  private lacheCrampon(): void {
    const s = this.sim
    const c = this.crampon
    if (!c.pris) return
    c.pris = false
    c.repos = 0.25
    for (const i of this.corps()) s.welded[i] = 0
    const v = this.ajouts.has('detente') ? this.vers(this.viseX, this.viseY) : null
    if (v) {
      s.lanceCorps(v.dx * c.vitesse, v.dy * c.vitesse)
      s.iceDirty = true
    }
  }

  // ---- LA VAPEUR --------------------------------------------------------------

  /** le jeu vient de lancer un dash de vapeur : le virage s'y greffe */
  dashParti(): void {
    this.dash = { t: G.fenetreDash, vire: false }
  }

  // LE VIRAGE : un angle net, une fois par dash. La vitesse ne change pas de
  // valeur, seulement de sens.
  private vire(x: number, y: number): boolean {
    if (this.dash.t <= 0 || this.dash.vire) return false
    const v = this.vers(x, y)
    const s = this.sim
    const u = Math.hypot(s.stats.velX, s.stats.velY)
    if (!v || u < G.virageMin) return false
    this.tourne(Math.atan2(v.dy, v.dx) - Math.atan2(s.stats.velY, s.stats.velX))
    this.dash.vire = true
    return true
  }

  private tourne(a: number): void {
    const s = this.sim
    const c = Math.cos(a)
    const n = Math.sin(a)
    for (const i of this.corps()) {
      const vx = s.velX[i]
      const vy = s.velY[i]
      s.velX[i] = vx * c - vy * n
      s.velY[i] = vx * n + vy * c
    }
  }

  private lacet(dt: number): void {
    const s = this.sim
    if (this.dash.t <= 0) return
    const v = this.vers(this.viseX, this.viseY)
    if (!v || Math.hypot(s.stats.velX, s.stats.velY) < G.virageMin) return
    let a = Math.atan2(v.dy, v.dx) - Math.atan2(s.stats.velY, s.stats.velX)
    a = Math.atan2(Math.sin(a), Math.cos(a))
    this.tourne(Math.max(-G.lacetTaux * dt, Math.min(G.lacetTaux * dt, a)))
  }

  // LE SOUFFLE : un dash dépensé vers l'avant. Un peu de nuage part, ce qui
  // est libre devant est poussé, et le corps recule de ce qu'il a soufflé.
  // Avec le COURANT D'AIR, l'air reste en mouvement quatre secondes.
  private souffle(x: number, y: number): boolean {
    const s = this.sim
    if (s.dashBudget <= 0 || !this.entier('vapeur')) return false
    const v = this.vers(x, y)
    if (!v) return false
    s.dashBudget--
    const { centroidX: cx, centroidY: cy } = s.stats
    const rang: { i: number; d: number }[] = []
    for (const i of this.corps()) if (s.gaseous[i] === 1) rang.push({ i, d: (s.posX[i] - cx) * v.dx + (s.posY[i] - cy) * v.dy })
    rang.sort((a, b) => b.d - a.d)
    const n = Math.min(rang.length - 12, Math.round(rang.length * G.soufflePart))
    let px = 0
    let py = 0
    for (let k = 0; k < n; k++) {
      const i = rang[k].i
      const a = ((k / Math.max(1, n - 1)) * 2 - 1) * 0.4
      const nx = s.stats.velX + (v.dx * Math.cos(a) - v.dy * Math.sin(a)) * G.souffleVitesse
      const ny = s.stats.velY + (v.dx * Math.sin(a) + v.dy * Math.cos(a)) * G.souffleVitesse
      px += nx - s.velX[i]
      py += ny - s.velY[i]
      s.velX[i] = nx
      s.velY[i] = ny
      s.kind[i] = KIND_FREE
      s.cooldown[i] = s.params.reabsorbCooldown
      s.duCorps[i] = 0
      s.souffle[i] = 2
      s.playerCount--
    }
    this.pousse(-px / s.playerCount, -py / s.playerCount)
    // ce qui est libre devant, tant qu'une paroi ne l'abrite pas
    for (let i = 0; i < s.count; i++) {
      if (s.kind[i] !== KIND_FREE || s.souffle[i] > 0 || s.marque[i] === MARQUE_FIGE) continue
      const dx = s.posX[i] - cx
      const dy = s.posY[i] - cy
      const d = Math.hypot(dx, dy)
      if (d > G.soufflePortee || d < 1 || (dx * v.dx + dy * v.dy) / d < 0.8) continue
      if (this.libre(cx, cy, dx / d, dy / d, d) < d - 14) continue
      const g = G.soufflePousse * (1 - (0.5 * d) / G.soufflePortee)
      s.velX[i] += v.dx * g
      s.velY[i] += v.dy * g
      if (s.marque[i] === MARQUE_PART) s.marque[i] = MARQUE_RIEN // chassée : elle n'attend plus
    }
    if (this.ajouts.has('courant')) {
      const long = this.libre(cx, cy, v.dx, v.dy, G.courantLong)
      if (long > 80) this.courants.push({ x: cx, y: cy, dx: v.dx, dy: v.dy, long, large: G.courantLarge, reste: G.courantDuree })
      if (this.courants.length > 3) this.courants.shift()
    }
    s.updatePlayerStats()
    return true
  }

  // Le courant porte tout ce qui passe, le corps compris — mais pas le nuage
  // qui l'a soufflé : il faut redevenir glace ou eau pour s'y laisser porter.
  private majCourants(dt: number): void {
    const s = this.sim
    const eau = 1 - Math.exp(-6 * dt)
    const glace = 1 - Math.exp(-2.5 * dt)
    for (const c of this.courants) {
      c.reste -= dt
      const f = Math.min(1, c.reste / 0.6) // il s'essouffle, il ne s'éteint pas
      for (let i = 0; i < s.count; i++) {
        if (s.gaseous[i] === 1 && s.kind[i] === KIND_PLAYER) continue
        if (s.marque[i] === MARQUE_FIGE || s.marque[i] === MARQUE_COLLE) continue
        if (s.abrite && s.kind[i] === KIND_PLAYER) continue
        const rx = s.posX[i] - c.x
        const ry = s.posY[i] - c.y
        const l = rx * c.dx + ry * c.dy
        if (l < -40 || l > c.long || Math.abs(ry * c.dx - rx * c.dy) > c.large / 2) continue
        const k = (s.frozen[i] === 1 ? glace : eau) * f
        s.velX[i] += (c.dx * G.courantAllure - s.velX[i]) * k
        s.velY[i] += (c.dy * G.courantAllure - s.velY[i]) * k
      }
    }
    this.courants = this.courants.filter((c) => c.reste > 0)
  }

  // L'ASPIRATION : les gouttes libres viennent au nuage. Une sur cinq se perd
  // en route (le péage), et elles arrivent sans élan (solver.ts, relabel).
  private aspire(dt: number): void {
    const s = this.sim
    if (!this.entier('vapeur')) return
    const { centroidX, centroidY } = s.stats
    const k = 1 - Math.exp(-6 * dt)
    for (let i = 0; i < s.count; i++) {
      if (s.kind[i] !== KIND_FREE || s.frozen[i] === 1 || s.gaseous[i] === 1) continue
      const m = s.marque[i]
      if (m === MARQUE_PART || m === MARQUE_FIGE) continue
      const dx = centroidX - s.posX[i]
      const dy = centroidY - s.posY[i]
      const d = Math.hypot(dx, dy)
      if (d > G.aspirePortee || d < 1e-3) continue
      s.marque[i] = MARQUE_BUE
      if (s.cooldown[i] > 0) s.cooldown[i] = Math.max(0, s.cooldown[i] - 3 * dt)
      const v = Math.min(G.aspireVitesse, d * 4) / d
      s.velX[i] += (dx * v - s.velX[i]) * k
      s.velY[i] += (dy * v - s.velY[i]) * k
    }
  }

  private compteBues(): void {
    const s = this.sim
    const n = s.goutteBues - this.bues
    if (n <= 0) return
    this.bues = s.goutteBues
    let perdues = 0
    for (let k = s.goutteBues - n + 1; k <= s.goutteBues; k++) if (k % G.aspirePeage === 0) perdues++
    for (let i = s.count - 1; i >= 0 && perdues > 0; i--) {
      if (s.kind[i] !== KIND_PLAYER || s.playerCount <= 12) continue
      s.removeParticle(i)
      perdues--
      this.charge--
    }
    if (!this.ajouts.has('charge')) {
      this.charge = 0
      return
    }
    this.charge = Math.max(0, this.charge + n)
    // réserve pleine, la charge attend : boire n'est jamais perdu
    if (this.charge >= this.plein && s.dashBudget < s.dashBudgetMax) {
      this.charge -= this.plein
      s.dashBudget++
    }
    this.charge = Math.min(this.charge, this.plein)
  }

  // ---- LES FRONTIÈRES ---------------------------------------------------------

  /** les gouttes de la surface du corps, sur `epaisseur` unités */
  private surface(epaisseur: number, max = Infinity): number[] {
    const s = this.sim
    const vol = s.vol
    const R = vol ? s.params.particleSpacing * 2.3 : 22
    const cases = new Map<number, number[]>()
    const cle = (x: number, y: number): number => Math.floor(x / R) * 65536 + Math.floor(y / R)
    const tous = [...this.corps()]
    for (const i of tous) {
      const c = cle(s.posX[i], s.posY[i])
      const l = cases.get(c)
      if (l) l.push(i)
      else cases.set(c, [i])
    }
    const autour = (i: number, r: number, f: (j: number, dx: number, dy: number, dz: number) => boolean | void): boolean => {
      for (let ox = -1; ox <= 1; ox++)
        for (let oy = -1; oy <= 1; oy++)
          for (const j of cases.get(cle(s.posX[i] + ox * R, s.posY[i] + oy * R)) ?? []) {
            const dx = s.posX[j] - s.posX[i]
            const dy = s.posY[j] - s.posY[i]
            const dz = vol ? vol.posZ[j] - vol.posZ[i] : 0
            if (j !== i && dx * dx + dy * dy + dz * dz < r * r && f(j, dx, dy, dz)) return true
          }
      return false
    }
    // une goutte de surface n'a pas de voisines d'un côté
    const bord = new Uint8Array(s.count)
    const ecart: { i: number; e: number }[] = []
    for (const i of tous) {
      let n = 0
      let sx = 0
      let sy = 0
      let sz = 0
      autour(i, R, (_j, dx, dy, dz) => {
        n++
        sx += dx
        sy += dy
        sz += dz
      })
      const e = n === 0 ? 99 : (vol ? Math.hypot(sx, sy, sz) : Math.hypot(sx, sy)) / n
      ecart.push({ i, e })
      if (e > R * 0.24) bord[i] = 1
    }
    const out = ecart.filter(({ i }) => bord[i] === 1 || autour(i, epaisseur, (j) => bord[j] === 1))
    if (out.length <= max) return out.map((q) => q.i)
    return out.sort((a, b) => b.e - a.e).slice(0, max).map((q) => q.i)
  }

  // LA MUE : en se sublimant, le corps abandonne sa coque de glace. Elle reste
  // clouée en place, vide, et remplace la gerbe de gouttes du péage.
  mue(): boolean {
    const s = this.sim
    if (!this.ajouts.has('mue') || !this.entier('glace', 0.95)) return false
    const n = Math.round(s.playerCount * G.muePart * s.vaporTollFactor)
    const ids = this.surface(G.coqueEpaisseur, n)
    if (ids.length < 12) return false
    const numero = this.numero++
    for (const i of ids) {
      s.kind[i] = KIND_FREE
      s.duCorps[i] = 1
      s.marque[i] = MARQUE_FIGE
      s.place[i] = numero
      s.playerCount--
    }
    s.iceDirty = true
    s.corpsDansFige = numero
    this.blocs.push({ numero, sorte: 'mue', minX: 0, minY: 0, maxX: 0, maxY: 0, n: 0 })
    s.transfoVapeur(true)
    s.updatePlayerStats()
    this.majBlocs()
    return true
  }

  // LA COQUE : la surface prend, l'eau reste dedans. Rien ne l'atteint —
  // éponge, vide, courant — et elle ne s'en va qu'au premier gros choc.
  // LA CAPSULE ajoute le gaz au cœur : pressée, l'eau pousse plus fort.
  enCoque(sorte: 'coque' | 'capsule'): boolean {
    const s = this.sim
    // l'appui long commence un gel : un corps encore froid du gel précédent
    // est déjà pris quand la coque se décide. Seule la vapeur l'interdit.
    if (!this.ajouts.has(sorte) || this.abri.sorte || !(this.entier('eau', 0.01) || this.entier('glace'))) return false
    if (this.entier('vapeur', 0.3)) return false
    this.rangeBras()
    this.finAncrage()
    s.updatePlayerStats()
    for (const i of this.corps()) {
      s.frozen[i] = 0
      s.frost[i] = 0
      s.welded[i] = 0
    }
    for (const i of this.surface(G.coqueEpaisseur)) {
      s.marque[i] = MARQUE_COQUE
      s.frost[i] = 1
      s.frozen[i] = 1
      s.vapor[i] = 0
      s.gaseous[i] = 0
    }
    if (sorte === 'capsule') {
      const c: { i: number; d: number }[] = []
      for (const i of this.corps())
        if (s.marque[i] !== MARQUE_COQUE) c.push({ i, d: s.vol ? Math.hypot(s.posX[i] - s.stats.centroidX, s.posY[i] - s.stats.centroidY, s.vol.posZ[i]) : Math.hypot(s.posX[i] - s.stats.centroidX, s.posY[i] - s.stats.centroidY) })
      c.sort((a, b) => a.d - b.d)
      for (const { i } of c.slice(0, Math.round(s.playerCount * G.capsuleGaz))) s.marque[i] = MARQUE_COEUR
    }
    s.iceDirty = true
    s.abrite = true
    this.abri = { sorte, vx: s.stats.velX, vy: s.stats.velY, jet: 0, age: 0 }
    return true
  }

  /** la coque s'ouvre : au choc, au bouton d'état, ou quand il n'y a plus d'eau */
  ouvreCoque(): void {
    const s = this.sim
    if (!this.abri.sorte) return
    this.abri.sorte = null
    s.abrite = false
    for (let i = 0; i < s.count; i++) {
      if (s.marque[i] === MARQUE_COEUR) {
        s.gaseous[i] = 0
        s.vapor[i] = 0.4
      } else if (s.marque[i] !== MARQUE_COQUE) continue
      else {
        s.frozen[i] = 0
        s.frost[i] = 0
      }
      s.marque[i] = MARQUE_RIEN
    }
    s.iceDirty = true
  }

  /** LE JET DE LA CAPSULE : une goutte à la fois sort de la coque vers le
   *  point visé ; tout le reste, coque et gaz compris, encaisse. */
  jetCapsule(x: number, y: number, dt: number): boolean {
    const s = this.sim
    if (this.abri.sorte !== 'capsule') return false
    const p = s.params
    this.abri.jet += p.ejectRate * s.jetDebitFactor * dt
    while (this.abri.jet >= 1) {
      this.abri.jet -= 1
      const v = this.vers(x, y)
      if (!v) return true
      let best = -1
      let bd = -Infinity
      let bordD = 0
      for (const i of this.corps()) {
        const d = (s.posX[i] - s.stats.centroidX) * v.dx + (s.posY[i] - s.stats.centroidY) * v.dy
        if (d > bordD) bordD = d
        if (s.frozen[i] === 1 || s.gaseous[i] === 1) continue
        if (d > bd) {
          bd = d
          best = i
        }
      }
      if (best < 0) {
        this.ouvreCoque() // plus d'eau à pousser : la capsule a fini
        return true
      }
      const V = p.ejectSpeed * s.jetVitesseFactor * G.capsuleJet
      const nx = s.stats.velX + v.dx * V
      const ny = s.stats.velY + v.dy * V
      const gx = nx - s.velX[best]
      const gy = ny - s.velY[best]
      s.velX[best] = nx
      s.velY[best] = ny
      s.posX[best] = s.stats.centroidX + v.dx * (bordD + 16)
      s.posY[best] = s.stats.centroidY + v.dy * (bordD + 16)
      if (s.vol) s.vol.pose(best, 0)
      s.kind[best] = KIND_FREE
      s.marque[best] = MARQUE_RIEN
      s.cooldown[best] = p.reabsorbCooldown * s.reabsorbFactor
      s.duCorps[best] = 2
      s.enPretCount++
      s.playerCount--
      this.pousse(-gx / s.playerCount, -gy / s.playerCount)
      this.abri.vx -= gx / s.playerCount
      this.abri.vy -= gy / s.playerCount
    }
    return true
  }

  // La coque est rigide, l'eau dedans est libre : chacune entraîne l'autre,
  // sans rien créer. Un écart brusque de vitesse, c'est un choc.
  private majCoque(dt: number): void {
    const s = this.sim
    const a = this.abri
    a.age += dt
    s.updatePlayerStats()
    if (a.age > 0.1 && Math.hypot(s.stats.velX - a.vx, s.stats.velY - a.vy) > G.coqueChoc) return this.ouvreCoque()
    let c = 0
    let cx = 0
    let cy = 0
    let n = 0
    for (const i of this.corps()) {
      if (s.marque[i] === MARQUE_COQUE) {
        c++
        cx += s.velX[i]
        cy += s.velY[i]
      }
      n++
    }
    if (c < 12 || n - c < 12) return this.ouvreCoque()
    cx /= c
    cy /= c
    const ix = (s.stats.velX * n - cx * c) / (n - c)
    const iy = (s.stats.velY * n - cy * c) / (n - c)
    const k = 0.3
    for (const i of this.corps()) {
      const coque = s.marque[i] === MARQUE_COQUE
      s.velX[i] += (s.stats.velX - (coque ? cx : ix)) * k
      s.velY[i] += (s.stats.velY - (coque ? cy : iy)) * k
      if (s.marque[i] === MARQUE_COEUR) {
        // le gaz reste au centre : c'est l'eau qui touche la coque
        s.velX[i] += (s.stats.centroidX - s.posX[i]) * 6 * dt
        s.velY[i] += (s.stats.centroidY - s.posY[i]) * 6 * dt
        if (s.vol) s.vol.velZ[i] -= s.vol.posZ[i] * 6 * dt
      }
    }
    a.vx += (s.stats.velX - a.vx) * Math.min(1, 40 * dt)
    a.vy += (s.stats.velY - a.vy) * Math.min(1, 40 * dt)
  }

  // LA PRÉCIPITATION : le nuage retombe en UN corps, au point visé (jamais
  // plus loin que son propre voisinage, jamais à travers une paroi). La
  // vitesse du trajet est prêtée : à l'arrivée, il garde sa dérive d'avant.
  precipite(x: number, y: number): boolean {
    const s = this.sim
    if (!this.ajouts.has('precipitation') || !this.entier('vapeur')) return false
    const v = this.vers(x, y)
    const { centroidX, centroidY, velX, velY } = s.stats
    const d = v ? this.libre(centroidX, centroidY, v.dx, v.dy, Math.min(v.d, G.precipPortee)) : 0
    this.precip = {
      t: G.precipDuree,
      x: centroidX + (v ? v.dx * d : 0),
      y: centroidY + (v ? v.dy * d : 0),
      vx: velX,
      vy: velY,
    }
    return true
  }

  private majPrecip(dt: number): void {
    const s = this.sim
    const p = this.precip
    p.t -= dt
    p.x += p.vx * dt
    p.y += p.vy * dt
    const k = 1 - Math.exp(-14 * dt)
    const rc = s.rayonCompact() * 0.9
    for (const i of this.corps()) {
      if (s.frozen[i] === 1) continue
      const dx = p.x - s.posX[i]
      const dy = p.y - s.posY[i]
      const d = Math.hypot(dx, dy) || 1
      const v = d > rc ? Math.min(900, (d - rc * 0.7) * 7) / d : 0
      s.velX[i] += (p.vx + dx * v - s.velX[i]) * k
      s.velY[i] += (p.vy + dy * v - s.velY[i]) * k
      if (p.t < G.precipDuree * 0.45 && s.gaseous[i] === 1) {
        s.gaseous[i] = 0
        s.vapor[i] = 0.5
      }
    }
    if (p.t > 0) return
    s.updatePlayerStats()
    this.pousse(p.vx - s.stats.velX, p.vy - s.stats.velY)
  }

  // ---- LE PAS -----------------------------------------------------------------

  /** rien d'appris, rien en cours : le pas d'avant, au chiffre près */
  private get repos(): boolean {
    return (
      this.tenu === null && this.boulet <= 0 && !this.bras.actif && !this.part.posee &&
      !this.crampon.pris && this.crampon.repos <= 0 && this.dash.t <= 0 && this.precip.t <= 0 &&
      this.courants.length === 0 && !this.colles && !this.abri.sorte && !this.ancre.actif && !this.ancre.refuse
    )
  }

  avantPas(dt: number): void {
    if (this.repos) return
    const s = this.sim
    s.updatePlayerStats()
    this.vitesseAvant = Math.hypot(s.stats.velX, s.stats.velY)
    if (this.ancre.actif || this.ancre.refuse) {
      if (!this.ancre.vu) this.finAncrage()
      this.ancre.vu = false
    }
    if (this.boulet > 0) this.tientBoulet(dt)
    if (this.bras.actif) this.majBras(dt)
    if (this.colles) this.tientColles()
    if (this.part.posee) this.majPart(dt)
    if (this.crampon.repos > 0) this.crampon.repos -= dt
    if (this.dash.t > 0) this.dash.t -= dt
    if (this.tenu === 'virage') this.lacet(dt)
    if (this.tenu === 'aspiration') this.aspire(dt)
    if (this.precip.t > 0) this.majPrecip(dt)
    if (this.courants.length > 0) this.majCourants(dt)
    if (this.abri.sorte) this.majCoque(dt)
  }

  apresPas(): void {
    const s = this.sim
    if (this.fissures > 0) {
      let gele = false
      for (const i of this.corps()) if (s.frozen[i] === 1) { gele = true; break }
      if (!gele) this.fissures = 0 // refondu : le prochain gel aura ses corrections
    }
    if (this.crampon.pris || this.tenu === 'crampon') this.majCrampon()
    if (this.ajouts.has('cale')) this.figeEclats()
    if (this.blocs.length > 0) this.majBlocs()
    if (s.goutteBues !== this.bues) this.compteBues()
  }
}
