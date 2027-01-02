import type { SimParams } from './params'
import { KIND_FREE, KIND_PLAYER, MARQUE_RIEN, type FluidSim } from './solver'

/**
 * L'EAU EN VOLUME : la troisième dimension du liquide, pour la version 3D.
 *
 * POURQUOI UN MODULE À CÔTÉ. Le jeu web joue à plat, et ses salles sont
 * réglées au pixel sur cette physique-là : rien ici ne tourne quand
 * `params.relief` vaut 0, et rien n'y change d'un chiffre. En 3D, au
 * contraire, l'eau gonflée après coup ne convainquait pas (« le volume n'est
 * toujours pas en vraie boule », « on a l'impression que c'est un shader qui
 * simule ») : chaque particule a donc une hauteur, et la pression, la
 * viscosité, la tension et l'éjection se calculent dans les trois axes.
 *
 * CE QUI RESTE À PLAT. Les parois montent tout droit : une collision ne
 * dépend que de x et y, comme les courants, les zones, le sas. C'est ce qui
 * garde les niveaux de l'éditeur compatibles sans y toucher.
 */

const VOISINS = 26 // demi-liste : chaque paire n'est tenue que par un des deux
const CASES = 12289 // premier : les colonnes voisines ne tombent pas ensemble
const NAPPE = 40000 // cases de la grille de tension, au plus
const JETS_ESSAIS = 5 // endroits de la surface comparés avant une goutte

/** Ce que les réglages à plat deviennent pour une eau en volume. `grains` :
 *  combien de particules valent une goutte du jeu web. Les débits et les
 *  litres sont comptés en gouttes : ils suivent, la partie reste la même. */
export function enVolume(p: SimParams): SimParams {
  const g = Math.max(1, p.grains)
  // le même rayon au repos que la flaque du jeu web : les passages gardent leur jeu
  const v = ((4 / 3) * Math.PI * p.rayonBoule * p.rayonBoule * p.rayonBoule) / (900 * g)
  const s = Math.cbrt(v * Math.SQRT2) // empilement serré : un grain occupe s³/√2
  const h = s * 1.72
  return {
    ...p,
    particleSpacing: s,
    kernelRadius: h,
    ejectRate: p.ejectRate * g,
    heatLossRate: p.heatLossRate * g,
    gasIdleLossRate: p.gasIdleLossRate * g,
    recondRate: p.recondRate * g,
    litersPerParticle: p.litersPerParticle / g,
  }
}

/** La densité au repos d'un empilement serré de pas `s`, au cœur. */
function densiteRepos(h: number, s: number, poly6: number): number {
  const h2 = h * h
  const a = s * Math.SQRT2 // l'arête du cube à faces centrées
  const n = Math.ceil(h / (a * 0.5)) + 1
  let d = 0
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++)
      for (let k = -n; k <= n; k++) {
        if (((i + j + k) & 1) !== 0) continue
        const r2 = (i * i + j * j + k * k) * a * a * 0.25
        if (r2 < h2) d += poly6 * (h2 - r2) * (h2 - r2) * (h2 - r2)
      }
  return d
}

export class Volume {
  posZ: Float32Array
  prdZ: Float32Array
  velZ: Float32Array
  /** secondes d'élan qu'il reste à recevoir, sur combien, et la vitesse à gagner */
  elan: Float32Array
  duree: Float32Array
  elanX: Float32Array
  elanY: Float32Array
  elanZ: Float32Array
  retard: Float32Array // s avant que son tour vienne : la queue part après la tête
  goutte: Float32Array // la goutte dont il fait partie : chacune a son propre recul
  /** les gouttes parties depuis le début (les sons, les effets) */
  gouttes = 0
  /** où la dernière s'est arrachée */
  jetX = 0
  jetY = 0
  jetZ = 0

  private readonly dpZ: Float32Array
  private readonly gX: Float32Array
  private readonly gY: Float32Array
  private readonly gZ: Float32Array
  private readonly g2: Float32Array
  private readonly nbStart: Int32Array
  private readonly nbList: Int32Array
  private readonly pX: Float32Array
  private readonly pY: Float32Array
  private readonly pZ: Float32Array
  private readonly pW: Float32Array
  private readonly pC: Float32Array

  // la grille : des cases en trois axes, repliées dans une table
  private readonly casier: Int32Array
  private readonly debut: Int32Array
  private readonly curseur: Int32Array
  private readonly entree: Int32Array
  private readonly tX: Float32Array
  private readonly tY: Float32Array
  private readonly tZ: Float32Array
  private readonly tL: Int32Array
  private readonly rang: Int32Array // la place de chacun dans la table
  private readonly pas = new Int32Array(14)
  private listeBonne = false // les paires valent encore pour les indices du moment
  private ox = 0
  private oy = 0
  private nx = 1
  private ny = 1

  private readonly nappe: Float32Array
  private readonly nappeB: Float32Array
  private readonly somme: Float32Array
  private readonly sommeV: Float32Array
  private readonly combien: Int32Array

  private poly6 = 0
  private spiky = 0
  private rho0 = 1
  private h = 0
  private s = 0
  private graine = 7
  private readonly recul = new Float64Array(8 * 7) // par goutte en train de partir : combien, où, quel élan
  private reserve = 0
  private suivante = 1
  private dernier = -1000

  constructor(
    readonly capacite: number,
    readonly demi: number, // demi-hauteur de la salle : l'eau ne sort pas de là
  ) {
    const c = capacite
    this.posZ = new Float32Array(c)
    this.prdZ = new Float32Array(c)
    this.velZ = new Float32Array(c)
    this.elan = new Float32Array(c)
    this.duree = new Float32Array(c)
    this.goutte = new Float32Array(c)
    this.elanX = new Float32Array(c)
    this.elanY = new Float32Array(c)
    this.elanZ = new Float32Array(c)
    this.retard = new Float32Array(c)
    this.dpZ = new Float32Array(c)
    this.gX = new Float32Array(c)
    this.gY = new Float32Array(c)
    this.gZ = new Float32Array(c)
    this.g2 = new Float32Array(c)
    this.nbStart = new Int32Array(c + 1)
    this.nbList = new Int32Array(c * VOISINS + 1)
    this.pX = new Float32Array(c * VOISINS)
    this.pY = new Float32Array(c * VOISINS)
    this.pZ = new Float32Array(c * VOISINS)
    this.pW = new Float32Array(c * VOISINS)
    this.pC = new Float32Array(c * VOISINS)
    this.casier = new Int32Array(c)
    this.debut = new Int32Array(CASES + 1)
    this.curseur = new Int32Array(CASES)
    this.entree = new Int32Array(c)
    this.tX = new Float32Array(c)
    this.tY = new Float32Array(c)
    this.tZ = new Float32Array(c)
    this.tL = new Int32Array(c)
    this.rang = new Int32Array(c)
    this.nappe = new Float32Array(NAPPE)
    this.nappeB = new Float32Array(NAPPE)
    this.somme = new Float32Array(c)
    this.sommeV = new Float32Array(c)
    this.combien = new Int32Array(c)
  }

  regle(p: SimParams): void {
    if (p.kernelRadius === this.h && p.particleSpacing === this.s) return
    const h = p.kernelRadius
    this.h = h
    this.s = p.particleSpacing
    this.poly6 = 315 / (64 * Math.PI * Math.pow(h, 9))
    this.spiky = -45 / (Math.PI * Math.pow(h, 6))
    this.rho0 = densiteRepos(h, p.particleSpacing, this.poly6)
  }

  private hasard(): number {
    this.graine = (this.graine * 48271) % 2147483647
    return this.graine / 2147483647
  }
  /** Autour de zéro, rarement loin : la somme de trois dés. */
  private cloche(): number {
    return (this.hasard() + this.hasard() + this.hasard()) * 2 - 3
  }

  // ---- la vie d'une particule --------------------------------------------------
  pose(i: number, z: number): void {
    this.listeBonne = false
    this.posZ[i] = z
    this.prdZ[i] = z
    this.velZ[i] = 0
    this.elan[i] = 0
    this.retard[i] = 0
  }
  /** La particule `j`, la dernière, prend la place `i`. */
  copie(i: number, j: number): void {
    this.listeBonne = false
    if (i === j) return
    this.posZ[i] = this.posZ[j]
    this.prdZ[i] = this.prdZ[j]
    this.velZ[i] = this.velZ[j]
    this.elan[i] = this.elan[j]
    this.duree[i] = this.duree[j]
    this.goutte[i] = this.goutte[j]
    this.elanX[i] = this.elanX[j]
    this.elanY[i] = this.elanY[j]
    this.elanZ[i] = this.elanZ[j]
    this.retard[i] = this.retard[j]
  }
  permute(perm: Int32Array, n: number): void {
    this.listeBonne = false
    const f = this.somme
    for (const a of [this.posZ, this.prdZ, this.velZ, this.elan, this.duree, this.goutte, this.elanX, this.elanY, this.elanZ, this.retard]) {
      for (let i = 0; i < n; i++) f[i] = a[perm[i]]
      a.set(f.subarray(0, n))
    }
  }
  prends(v: Volume, n: number): void {
    this.posZ.set(v.posZ.subarray(0, n))
    this.prdZ.set(v.prdZ.subarray(0, n))
    this.velZ.set(v.velZ.subarray(0, n))
    this.elan.set(v.elan.subarray(0, n))
    this.duree.set(v.duree.subarray(0, n))
    this.goutte.set(v.goutte.subarray(0, n))
    this.elanX.set(v.elanX.subarray(0, n))
    this.elanY.set(v.elanY.subarray(0, n))
    this.elanZ.set(v.elanZ.subarray(0, n))
    this.retard.set(v.retard.subarray(0, n))
    this.graine = v.graine
    this.reserve = v.reserve
    this.suivante = v.suivante
    this.dernier = v.dernier
  }

  /** Les `n` places les plus proches du centre, en empilement serré. */
  boule(n: number, s: number): { x: number; y: number; z: number; d2: number }[] {
    const a = s * Math.SQRT2 * 0.5
    const m = Math.ceil(Math.cbrt(n) * 0.9) + 3
    const zMax = this.demi - s * 0.5
    const r: { x: number; y: number; z: number; d2: number }[] = []
    for (let i = -m; i <= m; i++)
      for (let j = -m; j <= m; j++)
        for (let k = -m; k <= m; k++) {
          if (((i + j + k) & 1) !== 0) continue
          const z = k * a
          if (z > zMax || z < -zMax) continue
          const x = i * a
          const y = j * a
          r.push({ x, y, z, d2: x * x + y * y + z * z })
        }
    r.sort((p, q) => p.d2 - q.d2)
    return r
  }
  rayon(n: number, s: number): number {
    return Math.cbrt((3 * n * s * s * s) / (Math.SQRT2 * 4 * Math.PI))
  }

  // ---- les voisins ---------------------------------------------------------------
  private batit(x: Float32Array, y: Float32Array, z: Float32Array, n: number, minX: number, minY: number, maxX: number, maxY: number, cote: number): void {
    const { casier, debut, curseur, entree, tX, tY, tZ, tL, rang } = this
    // deux cases de marge : une goutte hors des bornes ne se replie pas en face
    this.ox = minX - cote * 2
    this.oy = minY - cote * 2
    this.nx = Math.max(1, Math.ceil((maxX - minX) / cote) + 5)
    this.ny = Math.max(1, Math.ceil((maxY - minY) / cote) + 5)
    const nx = this.nx
    const ny = this.ny
    const oz = -this.demi - cote
    const inv = 1 / cote
    debut.fill(0)
    for (let i = 0; i < n; i++) {
      const cx = Math.max(1, Math.min(nx - 2, Math.floor((x[i] - this.ox) * inv)))
      const cy = Math.max(1, Math.min(ny - 2, Math.floor((y[i] - this.oy) * inv)))
      const cz = Math.max(0, Math.floor((z[i] - oz) * inv))
      const l = (cz * ny + cy) * nx + cx
      casier[i] = l
      debut[(l % CASES) + 1]++
    }
    for (let c = 0; c < CASES; c++) {
      debut[c + 1] += debut[c]
      curseur[c] = debut[c]
    }
    for (let i = 0; i < n; i++) {
      const c = casier[i] % CASES
      const e = curseur[c]
      curseur[c] = e + 1
      entree[e] = i
      rang[i] = e
      tX[e] = x[i]
      tY[e] = y[i]
      tZ[e] = z[i]
      tL[e] = casier[i]
    }
  }
  /** Prépare la recherche autour des positions posées (relabel). */
  range(sim: FluidSim, x: Float32Array, y: Float32Array, z: Float32Array, cote: number): void {
    const b = sim.bounds
    this.batit(x, y, z, sim.count, b.minX, b.minY, b.maxX, b.maxY, cote)
  }
  /** Les voisins de `i` à moins de `r` (r ≤ côté des cases), dans `out`. */
  autour(i: number, x: number, y: number, z: number, r: number, out: Int32Array): number {
    const { debut, entree, tX, tY, tZ, tL } = this
    const nx = this.nx
    const ny = this.ny
    const r2 = r * r
    const c0 = this.casier[i]
    let n = 0
    for (let dz = -1; dz <= 1; dz++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const l = c0 + (dz * ny + dy) * nx + dx
          if (l < 0) continue
          const c = l % CASES
          const fin = debut[c + 1]
          for (let e = debut[c]; e < fin; e++) {
            if (tL[e] !== l) continue
            const ex = tX[e] - x
            const ey = tY[e] - y
            const ez = tZ[e] - z
            if (ex * ex + ey * ey + ez * ez > r2) continue
            const j = entree[e]
            if (j === i) continue
            out[n] = j
            n++
            if (n >= out.length) return n
          }
        }
    return n
  }

  /**
   * QUI SE TOUCHE, d'après les paires de la dernière pression. L'étiquetage en
   * profondeur recherchait tout le voisinage une seconde fois ; ici chaque
   * paire marie deux familles. Rend le nombre d'amas, ou -1 si la liste n'est
   * plus bonne (une particule est née ou partie) ou ne porte pas assez loin.
   * `garde` : 0 tout le monde sauf `hors`, 1 la glace seule.
   */
  familles(sim: FluidSim, x: Float32Array, y: Float32Array, z: Float32Array, r: number, labels: Int32Array, glace: boolean, horsA: number, horsB: number): number {
    if (!this.listeBonne || r > this.h * 1.12) return -1
    const n = sim.count
    const { frozen, marque } = sim
    const { nbStart, nbList, combien: pere } = this
    const r2 = r * r
    const dedans = (i: number): boolean => marque[i] !== horsA && marque[i] !== horsB && (!glace || frozen[i] === 1)
    const tete = (i: number): number => {
      let k = i
      while (pere[k] !== k) {
        pere[k] = pere[pere[k]]
        k = pere[k]
      }
      return k
    }
    for (let i = 0; i < n; i++) pere[i] = i
    for (let i = 0; i < n; i++) {
      if (!dedans(i)) continue
      const fin = nbStart[i + 1]
      let a = tete(i)
      for (let e = nbStart[i]; e < fin; e++) {
        const j = nbList[e]
        if (pere[j] === a || !dedans(j)) continue
        const dx = x[i] - x[j]
        const dy = y[i] - y[j]
        const dz = z[i] - z[j]
        if (dx * dx + dy * dy + dz * dz > r2) continue
        const b = tete(j)
        // le plus petit indice mène : l'ordre des amas ne dépend pas des paires
        if (b < a) {
          pere[a] = b
          a = b
        } else pere[b] = a
      }
    }
    let k = 0
    for (let i = 0; i < n; i++) {
      const a = tete(i)
      if (a === i) labels[i] = k++
      else labels[i] = labels[a]
    }
    return k
  }

  // ---- la pression ------------------------------------------------------------------
  /** Position prédite, paires, puis les corrections de densité. */
  presse(sim: FluidSim, dt: number, palet: boolean): void {
    const p = sim.params
    this.regle(p)
    const n = sim.count
    const { prdX, prdY, gaseous, frozen, kind, lambda, dpX, dpY, density } = sim
    const { posZ, prdZ, velZ, elan, dpZ, gX, gY, gZ, g2, nbStart, nbList, pX, pY, pZ, pW, pC, casier, debut, entree, tX, tY, tZ, tL } = this
    for (let i = 0; i < n; i++) prdZ[i] = posZ[i] + velZ[i] * dt
    const h = this.h
    const h2 = h * h
    const portee = h * 1.12 // les itérations déplacent un peu les grains
    const b = sim.bounds
    this.batit(prdX, prdY, prdZ, n, b.minX, b.minY, b.maxX, b.maxY, portee)
    const nx = this.nx
    const ny = this.ny
    const { pas } = this
    pas[0] = 0
    pas[1] = 1
    for (let q = 2; q < 5; q++) pas[q] = nx + q - 3
    for (let q = 5; q < 14; q++) pas[q] = (ny + Math.floor((q - 5) / 3) - 1) * nx + ((q - 5) % 3) - 1
    const r2max = portee * portee
    const { rang } = this
    let cur = 0
    let gaz = false
    for (let i = 0; i < n && !gaz; i++) gaz = gaseous[i] === 1
    for (let i = 0; i < n; i++) {
      nbStart[i] = cur
      const fini = cur + VOISINS
      const xi = prdX[i]
      const yi = prdY[i]
      const zi = prdZ[i]
      const c0 = casier[i]
      // treize cases sur vingt-sept, et la sienne : l'autre moitié nous trouve
      for (let q = 0; q < 14; q++) {
        const l = c0 + pas[q]
        const c = l % CASES
        const fin = debut[c + 1]
        let e = debut[c]
        if (q === 0) e = rang[i] + 1
        for (; e < fin && cur < fini; e++) {
          const ex = xi - tX[e]
          const ey = yi - tY[e]
          const ez = zi - tZ[e]
          // on écrit toujours, on n'avance que si c'est un voisin : un saut de
          // moins que le processeur devine mal, et la recherche va deux fois plus vite
          nbList[cur] = entree[e]
          if (tL[e] === l && ex * ex + ey * ey + ez * ez < r2max) cur++
        }
      }
      if (gaz) {
        // l'eau et la vapeur ne se pressent pas
        let k = nbStart[i]
        for (let e = k; e < cur; e++) {
          const j = nbList[e]
          nbList[k] = j
          if (gaseous[j] === gaseous[i]) k++
        }
        cur = k
      }
    }
    nbStart[n] = cur
    this.listeBonne = true
    if (palet) return
    const poly6 = this.poly6
    const spiky = this.spiky
    const inv0 = 1 / this.rho0
    const soi = poly6 * h2 * h2 * h2
    const dq = p.sCorrDq * h
    const tq = h2 - dq * dq
    const invWq = 1 / (poly6 * tq * tq * tq)
    const pasMax = p.maxDeltaPFactor * h
    const pasMax2 = pasMax * pasMax
    for (let iter = 0; iter < p.solverIterations; iter++) {
      for (let i = 0; i < n; i++) {
        density[i] = soi
        gX[i] = 0
        gY[i] = 0
        gZ[i] = 0
        g2[i] = 0
        dpX[i] = 0
        dpY[i] = 0
        dpZ[i] = 0
      }
      for (let i = 0; i < n; i++) {
        if (gaseous[i] === 1) continue
        const xi = prdX[i]
        const yi = prdY[i]
        const zi = prdZ[i]
        let rho = 0
        let sx = 0
        let sy = 0
        let sz = 0
        let s2 = 0
        const fin = nbStart[i + 1]
        for (let e = nbStart[i]; e < fin; e++) {
          const j = nbList[e]
          const dx = xi - prdX[j]
          const dy = yi - prdY[j]
          const dz = zi - prdZ[j]
          const r2 = dx * dx + dy * dy + dz * dz
          if (r2 >= h2 || r2 < 1e-9) {
            pC[e] = 0
            continue
          }
          const t = h2 - r2
          const w = poly6 * t * t * t
          const r = Math.sqrt(r2)
          const tg = h - r
          const c = ((spiky * tg * tg) / r) * inv0
          pX[e] = dx
          pY[e] = dy
          pZ[e] = dz
          pW[e] = w
          pC[e] = c
          const vx = c * dx
          const vy = c * dy
          const vz = c * dz
          const v2 = vx * vx + vy * vy + vz * vz
          rho += w
          sx += vx
          sy += vy
          sz += vz
          s2 += v2
          density[j] += w
          gX[j] -= vx
          gY[j] -= vy
          gZ[j] -= vz
          g2[j] += v2
        }
        density[i] += rho
        gX[i] += sx
        gY[i] += sy
        gZ[i] += sz
        g2[i] += s2
      }
      for (let i = 0; i < n; i++) {
        if (gaseous[i] === 1) {
          lambda[i] = 0
          continue
        }
        // L'EAU POUSSE, ELLE NE TIRE PAS. Corriger aussi les creux de densité
        // faisait trembler chaque grain de 190 unités par seconde au repos : ce
        // bouillonnement invisible freinait tout, les ondes mouraient aussitôt
        // (« on dirait un flan ») et les gouttes s'arrachaient comme d'une colle.
        // Ce qui tient le corps ensemble est la tension, et elle seule. Une goutte
        // partie n'a pas de nappe à elle : là, ses grains se retiennent encore,
        // sinon elle s'effiloche en copeaux
        const c = density[i] * inv0 - 1
        const C = c > 0 || (kind[i] === KIND_FREE && elan[i] <= 0) ? c : 0
        lambda[i] = -C / (g2[i] + gX[i] * gX[i] + gY[i] * gY[i] + gZ[i] * gZ[i] + p.epsilonLambda)
      }
      for (let i = 0; i < n; i++) {
        if (gaseous[i] === 1) continue
        const li = lambda[i]
        let sx = 0
        let sy = 0
        let sz = 0
        const fin = nbStart[i + 1]
        for (let e = nbStart[i]; e < fin; e++) {
          const c = pC[e]
          if (c === 0) continue
          const j = nbList[e]
          const q = pW[e] * invWq
          const k = (li + lambda[j] - p.sCorrK * q * q * q * q) * c
          let vx = k * pX[e]
          let vy = k * pY[e]
          let vz = k * pZ[e]
          const m2 = vx * vx + vy * vy + vz * vz
          if (m2 > pasMax2) {
            const s = pasMax / Math.sqrt(m2)
            vx *= s
            vy *= s
            vz *= s
          }
          sx += vx
          sy += vy
          sz += vz
          dpX[j] -= vx
          dpY[j] -= vy
          dpZ[j] -= vz
        }
        dpX[i] += sx
        dpY[i] += sy
        dpZ[i] += sz
      }
      const z1 = this.demi - this.s * 0.5
      for (let i = 0; i < n; i++) {
        if (frozen[i] === 1) continue
        prdX[i] += dpX[i]
        prdY[i] += dpY[i]
        const z = prdZ[i] + dpZ[i]
        prdZ[i] = z > z1 ? z1 : z < -z1 ? -z1 : z
      }
    }
  }

  /** La vitesse en hauteur, une fois les positions corrigées. */
  vitesses(sim: FluidSim, dt: number): void {
    const n = sim.count
    const inv = 1 / dt
    const m = sim.params.maxSpeed
    for (let i = 0; i < n; i++) {
      if (sim.frozen[i] === 1) continue
      const v = (this.prdZ[i] - this.posZ[i]) * inv
      this.velZ[i] = v > m ? m : v < -m ? -m : v
    }
  }

  /** La viscosité : chacun prend un peu l'allure de ses voisins. */
  freine(sim: FluidSim): void {
    const p = sim.params
    if (p.xsphC <= 0) return
    const n = sim.count
    const { prdX, prdY, velX, velY, gaseous, frozen, dvX, dvY } = sim
    const { prdZ, velZ, dpZ, nbStart, nbList } = this
    const h2 = this.h * this.h
    const k = (p.xsphC * this.poly6) / this.rho0
    for (let i = 0; i < n; i++) {
      dvX[i] = 0
      dvY[i] = 0
      dpZ[i] = 0
    }
    for (let i = 0; i < n; i++) {
      if (gaseous[i] === 1) continue
      const xi = prdX[i]
      const yi = prdY[i]
      const zi = prdZ[i]
      const ui = velX[i]
      const vi = velY[i]
      const wi = velZ[i]
      let ax = 0
      let ay = 0
      let az = 0
      const fin = nbStart[i + 1]
      for (let e = nbStart[i]; e < fin; e++) {
        const j = nbList[e]
        const dx = xi - prdX[j]
        const dy = yi - prdY[j]
        const dz = zi - prdZ[j]
        const r2 = dx * dx + dy * dy + dz * dz
        if (r2 >= h2) continue
        const t = h2 - r2
        const w = k * t * t * t
        const u = (velX[j] - ui) * w
        const v = (velY[j] - vi) * w
        const q = (velZ[j] - wi) * w
        ax += u
        ay += v
        az += q
        dvX[j] -= u
        dvY[j] -= v
        dpZ[j] -= q
      }
      dvX[i] += ax
      dvY[i] += ay
      dpZ[i] += az
    }
    for (let i = 0; i < n; i++) {
      if (frozen[i] === 1 || gaseous[i] === 1) continue
      velX[i] += dvX[i]
      velY[i] += dvY[i]
      velZ[i] += dpZ[i]
    }
  }

  /** Le nuage : ses grains se repoussent, et une houle le tord. */
  souffle(sim: FluidSim, dt: number, t: number): void {
    const p = sim.params
    const n = sim.count
    const { prdX, prdY, velX, velY, gaseous } = sim
    const { prdZ, velZ, nbStart, nbList } = this
    const h = this.h
    const h2 = h * h
    const frein = Math.exp(-p.gasDrag * dt)
    const turb = p.gasTurb * dt
    const k1 = 0.011
    const k2 = 0.023
    for (let i = 0; i < n; i++) {
      if (gaseous[i] !== 1) continue
      const x = prdX[i]
      const y = prdY[i]
      const z = prdZ[i]
      velX[i] = velX[i] * frein + (Math.sin(y * k1 - t * 0.6) * Math.cos(z * k2 + t * 0.8) * 0.65 + Math.sin(z * k2 - t * 1.3) * Math.cos(y * k2 + t) * 0.35) * turb
      velY[i] = velY[i] * frein + (Math.sin(z * k1 + t * 0.7) * Math.cos(x * k1 - t * 0.6) * 0.65 + Math.sin(x * k2 + t * 1.1) * Math.cos(z * k2 - t) * 0.35) * turb
      velZ[i] = velZ[i] * frein + (Math.sin(x * k1 + t * 0.8) * Math.cos(y * k1 + t * 0.5) * 0.65 + Math.sin(y * k2 - t * 1.2) * Math.cos(x * k2 + t * 1.1) * 0.35) * turb
      let ax = 0
      let ay = 0
      let az = 0
      const fin = nbStart[i + 1]
      for (let e = nbStart[i]; e < fin; e++) {
        const j = nbList[e]
        const dx = x - prdX[j]
        const dy = y - prdY[j]
        const dz = z - prdZ[j]
        const r2 = dx * dx + dy * dy + dz * dz
        if (r2 >= h2 || r2 < 1e-6) continue
        const r = Math.sqrt(r2)
        const a = ((p.gasExpand * (1 - r / h)) / r) * dt
        ax += dx * a
        ay += dy * a
        az += dz * a
        velX[j] -= dx * a
        velY[j] -= dy * a
        velZ[j] -= dz * a
      }
      velX[i] += ax
      velY[i] += ay
      velZ[i] += az
    }
  }

  /** Un bloc de glace monte ou descend d'une pièce. `labels` : ses amas. */
  tientBlocs(sim: FluidSim, labels: Int32Array, amas: number, dt: number): void {
    const n = sim.count
    const { posZ, prdZ, velZ, somme, sommeV, combien } = this
    somme.fill(0, 0, amas)
    sommeV.fill(0, 0, amas)
    combien.fill(0, 0, amas)
    for (let i = 0; i < n; i++) {
      if (sim.frozen[i] === 0) continue
      const c = labels[i]
      somme[c] += posZ[i]
      sommeV[c] += velZ[i]
      combien[c]++
    }
    for (let i = 0; i < n; i++) {
      if (sim.frozen[i] === 0) continue
      const c = labels[i]
      const m = combien[c]
      velZ[i] = sommeV[c] / m - ((somme[c] / m) * 9 + (sommeV[c] / m) * 3) * dt
      prdZ[i] = posZ[i] + velZ[i] * dt
    }
  }
  fin(n: number): void {
    this.posZ.set(this.prdZ.subarray(0, n))
  }

  // ---- la tension et la hauteur --------------------------------------------------------
  /**
   * LA TENSION : l'eau s'attire elle-même. On étale sa masse sur une grille
   * lâche ; la pente de cette nappe tire la surface vers le dedans, d'autant
   * plus que la bosse est pointue. C'est elle qui fait la boule, et c'est elle
   * qui la fait onduler : un creux laissé par le jet se referme, dépasse, et
   * l'onde fait le tour du corps.
   */
  tire(sim: FluidSim, dt: number): void {
    const p = sim.params
    const n = sim.count
    const { posX, posY, velX, velY, kind, frozen, gaseous, dvX, dvY } = sim
    const { posZ, velZ, dpZ } = this
    let m = 0
    let x0 = Infinity
    let y0 = Infinity
    let z0 = Infinity
    let x1 = -Infinity
    let y1 = -Infinity
    let z1 = -Infinity
    let mz = 0
    let mvz = 0
    let mzz = 0
    let mzv = 0
    for (let i = 0; i < n; i++) {
      if (gaseous[i] === 1 || frozen[i] === 1) continue
      if (kind[i] !== KIND_PLAYER) {
        // une goutte libre redescend doucement au milieu : on peut l'y rejoindre
        velZ[i] -= (posZ[i] * 5 + velZ[i] * 1.6) * dt
        continue
      }
      m++
      const x = posX[i]
      const y = posY[i]
      const z = posZ[i]
      mz += z
      mvz += velZ[i]
      mzz += z * z
      mzv += z * velZ[i]
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
      if (z < z0) z0 = z
      if (z > z1) z1 = z
    }
    if (m < 2) return
    // le corps entier flotte à mi-hauteur : un ressort lent, le même pour tous
    const rappel = ((mz / m) * 14 + (mvz / m) * 3) * dt
    // et il ne pousse pas en hauteur : sans rien pour l'en retenir il s'y
    // allongeait d'un quart, là où aucune paroi ne le serre jamais. Seulement
    // l'excès sur la boule de même volume, et toujours autour de son milieu
    const zc = mz / m
    const vc = mvz / m
    const zz = Math.max(1, mzz / m - zc * zc)
    const bon = this.rayon(m, this.s) ** 2 / 5
    const serre = zz > bon ? Math.min(0.6, zz / bon - 1) * dt : 0
    const presse = serre > 0 ? serre * 25 + ((mzv / m - zc * vc) / zz) * 2 * dt : 0
    const L = p.tensionPortee
    let cell = L * 0.4 // étalée deux fois d'une case de chaque côté : elle porte à L environ
    const marge = L + cell * 3
    x0 -= marge
    y0 -= marge
    z0 -= marge
    x1 += marge
    y1 += marge
    z1 += marge
    let w = 0
    let h = 0
    let d = 0
    for (;;) {
      w = Math.ceil((x1 - x0) / cell) + 2
      h = Math.ceil((y1 - y0) / cell) + 2
      d = Math.ceil((z1 - z0) / cell) + 2
      if (w * h * d <= NAPPE) break
      cell *= 1.15 // un corps étiré sur toute la salle : des cases plus larges
    }
    const a = this.nappe
    const wh = w * h
    a.fill(0, 0, wh * d)
    const inv = 1 / cell
    const poids = (this.s * this.s * this.s) / (Math.SQRT2 * cell * cell * cell)
    // les gouttes qui s'arrachent pèsent aussi : l'eau dessous les suit, et le col se forme
    for (let i = 0; i < n; i++) {
      if (gaseous[i] === 1 || frozen[i] === 1) continue
      const fx = (posX[i] - x0) * inv
      const fy = (posY[i] - y0) * inv
      const fz = (posZ[i] - z0) * inv
      if (fx < 0 || fy < 0 || fz < 0 || fx >= w - 1 || fy >= h - 1 || fz >= d - 1) continue
      const ix = Math.floor(fx)
      const iy = Math.floor(fy)
      const iz = Math.floor(fz)
      const u = fx - ix
      const v = fy - iy
      const q = (fz - iz) * poids
      const o = poids - q
      const k = iz * wh + iy * w + ix
      const c00 = (1 - u) * (1 - v)
      const c10 = u * (1 - v)
      const c01 = (1 - u) * v
      const c11 = u * v
      a[k] += c00 * o
      a[k + 1] += c10 * o
      a[k + w] += c01 * o
      a[k + w + 1] += c11 * o
      a[k + wh] += c00 * q
      a[k + wh + 1] += c10 * q
      a[k + wh + w] += c01 * q
      a[k + wh + w + 1] += c11 * q
    }
    for (let t = 0; t < 2; t++) this.etale(w, h, d, 1)
    const g = p.tensionForce * L * dt * inv
    let sx = 0
    let sy = 0
    let sz = 0
    for (let i = 0; i < n; i++) {
      if (kind[i] !== KIND_PLAYER || frozen[i] === 1 || gaseous[i] === 1) continue
      const fx = (posX[i] - x0) * inv
      const fy = (posY[i] - y0) * inv
      const fz = (posZ[i] - z0) * inv
      const ix = Math.floor(fx)
      const iy = Math.floor(fy)
      const iz = Math.floor(fz)
      const u = fx - ix
      const v = fy - iy
      const q = fz - iz
      const k = iz * wh + iy * w + ix
      const a0 = a[k]
      const a1 = a[k + 1]
      const a2 = a[k + w]
      const a3 = a[k + w + 1]
      const b0 = a[k + wh]
      const b1 = a[k + wh + 1]
      const b2 = a[k + wh + w]
      const b3 = a[k + wh + w + 1]
      const gx = (((a1 - a0) * (1 - v) + (a3 - a2) * v) * (1 - q) + ((b1 - b0) * (1 - v) + (b3 - b2) * v) * q) * g
      const gy = (((a2 - a0) * (1 - u) + (a3 - a1) * u) * (1 - q) + ((b2 - b0) * (1 - u) + (b3 - b1) * u) * q) * g
      const gz = (((b0 - a0) * (1 - u) + (b1 - a1) * u) * (1 - v) + ((b2 - a2) * (1 - u) + (b3 - a3) * u) * v) * g
      dvX[i] = gx
      dvY[i] = gy
      dpZ[i] = gz
      sx += gx
      sy += gy
      sz += gz
    }
    // des forces du corps sur lui-même : leur somme est nulle, à la grille près
    sx /= m
    sy /= m
    sz = sz / m + rappel
    for (let i = 0; i < n; i++) {
      if (kind[i] !== KIND_PLAYER || frozen[i] === 1 || gaseous[i] === 1) continue
      velX[i] += dvX[i] - sx
      velY[i] += dvY[i] - sy
      velZ[i] += dpZ[i] - sz - (posZ[i] - zc) * presse
    }
  }
  private etale(w: number, h: number, d: number, r: number): void {
    const a = this.nappe
    const b = this.nappeB
    const wh = w * h
    this.etaleAxe(a, b, w, 1, h, w, d, wh, r)
    this.etaleAxe(b, a, h, w, w, 1, d, wh, r)
    this.etaleAxe(a, b, d, wh, w, 1, h, w, r)
    a.set(b.subarray(0, wh * d))
  }
  private etaleAxe(a: Float32Array, b: Float32Array, n: number, pas: number, n1: number, p1: number, n2: number, p2: number, r: number): void {
    const k = 1 / (2 * r + 1)
    for (let i2 = 0; i2 < n2; i2++)
      for (let i1 = 0; i1 < n1; i1++) {
        const o = i2 * p2 + i1 * p1
        let s = 0
        for (let i = 0; i <= r && i < n; i++) s += a[o + i * pas]
        for (let i = 0; i < n; i++) {
          b[o + i * pas] = s * k
          if (i + r + 1 < n) s += a[o + (i + r + 1) * pas]
          if (i - r >= 0) s -= a[o + (i - r) * pas]
        }
      }
  }

  // ---- l'éjection -----------------------------------------------------------------------
  /**
   * LE JET. À plat, la goutte la plus proche du pointeur sautait d'un coup hors
   * du corps, toujours au même endroit : « on voit que ça part d'un point ».
   * Ici une goutte SE DÉTACHE. Plusieurs endroits de la face tournée vers la
   * visée sont comparés, et c'est là où l'eau bombe déjà que la suivante part,
   * donc jamais deux fois au même. Une poignée de grains, plus ou moins grosse,
   * y prend de la vitesse, lentement d'abord, la tête avant la queue : la surface
   * gonfle, s'étire, et le col casse. À chaque instant l'eau juste derrière elle
   * encaisse exactement l'élan contraire (voir `lance`).
   *
   * Les départs restent près de l'équateur : vues du dessus, celles qui partaient
   * du haut ou du bas de la boule semblaient sortir de son milieu.
   */
  ejecte(sim: FluidSim, aimX: number, aimY: number, dt: number, pas: number): void {
    const p = sim.params
    const debit = p.ejectRate * sim.jetDebitFactor
    this.reserve += debit * dt
    const repos = (pas - this.dernier - 1) * dt
    if (repos > 0) this.reserve = Math.min(this.suivante, this.reserve + repos * debit)
    this.dernier = pas
    if (this.reserve < this.suivante) return
    const { posX, posY, kind, frozen, gaseous } = sim
    const { posZ } = this
    const n = sim.count
    const cx = sim.stats.centroidX
    const cy = sim.stats.centroidY
    let ax = aimX - cx
    let ay = aimY - cy
    const la = Math.hypot(ax, ay)
    if (la < 1e-6) {
      ax = 1
      ay = 0
    } else {
      ax /= la
      ay /= la
    }
    let site = -1
    let mieux = -Infinity
    for (let e = 0; e < JETS_ESSAIS; e++) {
      const lacet = this.cloche() * 0.34
      const site3 = this.cloche() * 0.2
      const c = Math.cos(site3)
      const ux = (ax * Math.cos(lacet) - ay * Math.sin(lacet)) * c
      const uy = (ax * Math.sin(lacet) + ay * Math.cos(lacet)) * c
      const uz = Math.sin(site3)
      let bout = -1
      let bd = -Infinity
      for (let i = 0; i < n; i++) {
        if (kind[i] !== KIND_PLAYER || frozen[i] === 1 || gaseous[i] === 1) continue
        const dx = posX[i] - cx
        const dy = posY[i] - cy
        const dz = posZ[i]
        const l = dx * ux + dy * uy + dz * uz
        if (l * 1.7 < bd) continue // trop court, même au milieu du rayon
        const q = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - l * l))
        const v = l - q * 0.7
        if (v > bd) {
          bd = v
          bout = i
        }
      }
      if (bout < 0) return // tout le corps est gelé : temps mort, rien à éjecter
      if (bd > mieux) {
        mieux = bd
        site = bout
      }
    }
    const m = Math.min(this.suivante, sim.playerCount - 1)
    if (m < 1) {
      sim.dispersed = true
      return
    }
    this.reserve -= m
    // de la larme à la grosse goutte ; les petites sont les plus nombreuses
    const taille = this.hasard()
    this.suivante = Math.max(1, Math.round(p.ejectBille * (0.35 + 1.5 * taille * taille * taille + 0.6 * this.hasard())))
    const sx = posX[site]
    const sy = posY[site]
    const sz = posZ[site]
    this.jetX = sx
    this.jetY = sy
    this.jetZ = sz
    const pris: { i: number; d: number }[] = []
    const r2 = Math.pow(this.s * (1.2 + Math.cbrt(m) * 1.1), 2)
    for (let i = 0; i < n; i++) {
      if (kind[i] !== KIND_PLAYER || frozen[i] === 1 || gaseous[i] === 1) continue
      const d2 = (posX[i] - sx) * (posX[i] - sx) + (posY[i] - sy) * (posY[i] - sy) + (posZ[i] - sz) * (posZ[i] - sz)
      if (d2 < r2) pris.push({ i, d: d2 })
    }
    pris.sort((a, b) => a.d - b.d)
    // vers la visée, un peu dans le sens de la surface : le jet s'ouvre
    let dx = aimX - sx
    let dy = aimY - sy
    let l = Math.hypot(dx, dy)
    if (l < 1e-6 || dx * ax + dy * ay <= 0) {
      dx = ax
      dy = ay
      l = 1
    }
    const ln = Math.max(1, Math.hypot(sx - cx, sy - cy, sz))
    dx = dx / l + ((sx - cx) / ln) * 0.12
    dy = dy / l + ((sy - cy) / ln) * 0.12
    const dz = (sz / ln) * 0.12
    l = Math.hypot(dx, dy, dz)
    const v = p.ejectSpeed * sim.jetVitesseFactor * (0.86 + 0.28 * this.hasard())
    const duree = p.ejectDuree * (0.75 + 0.5 * this.hasard())
    for (let k = 0; k < m && k < pris.length; k++) {
      const i = pris[k].i
      const avant = ((posX[i] - sx) * dx + (posY[i] - sy) * dy + (posZ[i] - sz) * dz) / l
      const q = Math.max(0, Math.min(1, -avant / (this.s * 2.4))) // 0 : la tête, 1 : la queue
      const part = 1.1 - 0.3 * q
      this.elan[i] = duree
      this.duree[i] = duree
      this.goutte[i] = this.gouttes % 8
      this.retard[i] = q * duree * 0.4
      this.elanX[i] = (dx / l) * v * part
      this.elanY[i] = (dy / l) * v * part
      this.elanZ[i] = (dz / l) * v * part
      kind[i] = KIND_FREE
      sim.marque[i] = MARQUE_RIEN
      sim.cooldown[i] = p.reabsorbCooldown * sim.reabsorbFactor
      sim.duCorps[i] = 2 // à portée de reprise : encore à soi
      sim.enPretCount++
      sim.playerCount--
    }
    this.gouttes++
  }

  /** L'élan des gouttes qui s'arrachent, et le recul de l'eau qui les pousse. */
  lance(sim: FluidSim, dt: number): void {
    const n = sim.count
    const { velX, velY, kind, frozen, gaseous } = sim
    const { velZ, elan, duree, retard, goutte, elanX, elanY, elanZ, recul } = this
    recul.fill(0)
    let actif = false
    for (let i = 0; i < n; i++) {
      if (elan[i] <= 0) continue
      if (frozen[i] === 1 || gaseous[i] === 1) {
        elan[i] = 0
        continue
      }
      actif = true
      const o = goutte[i] * 7
      recul[o]++
      recul[o + 1] += sim.posX[i]
      recul[o + 2] += sim.posY[i]
      recul[o + 3] += this.posZ[i]
      if (retard[i] > 0) {
        retard[i] -= dt
        continue
      }
      // la poussée monte en ligne droite : la bosse d'abord, l'arrachement ensuite
      const a = 1 - elan[i] / duree[i]
      elan[i] -= dt
      const b = elan[i] > 0 ? 1 - elan[i] / duree[i] : 1
      const t = b * b - a * a
      const ux = elanX[i] * t
      const uy = elanY[i] * t
      const uz = elanZ[i] * t
      velX[i] += ux
      velY[i] += uy
      velZ[i] += uz
      recul[o + 4] += ux
      recul[o + 5] += uy
      recul[o + 6] += uz
      if (elan[i] <= 0 && kind[i] === KIND_FREE) this.reprend(sim, i)
    }
    if (!actif || sim.playerCount === 0) return
    for (let o = 0; o < recul.length; o += 7) if (recul[o] > 0) this.encaisse(sim, o)
  }

  /** Un grain que l'eau a retenu n'est pas parti : il redevient du corps, au
   *  lieu de flotter dedans sans en être jusqu'à la fin de son délai. */
  private reprend(sim: FluidSim, i: number): void {
    const { elanX, elanY, elanZ } = this
    const v2 = elanX[i] * elanX[i] + elanY[i] * elanY[i] + elanZ[i] * elanZ[i]
    const va = (sim.velX[i] - sim.stats.velX) * elanX[i] + (sim.velY[i] - sim.stats.velY) * elanY[i] + this.velZ[i] * elanZ[i]
    if (va > v2 * 0.3) return
    sim.kind[i] = KIND_PLAYER
    sim.cooldown[i] = 0
    if (sim.duCorps[i] === 2) sim.enPretCount = Math.max(0, sim.enPretCount - 1)
    sim.duCorps[i] = 1
    sim.playerCount++
  }

  /** Le recul d'une goutte : il creuse la surface d'où elle part, la pression le
   *  porte au reste. Chacune le sien : pris ensemble, leur milieu tombait parfois
   *  au cœur du corps, qui reculait en bloc comme un solide. */
  private encaisse(sim: FluidSim, o: number): void {
    const n = sim.count
    const { posX, posY, velX, velY, kind, frozen, gaseous, dvX } = sim
    const { posZ, velZ, recul } = this
    const x = recul[o + 1] / recul[o]
    const y = recul[o + 2] / recul[o]
    const z = recul[o + 3] / recul[o]
    const R = sim.params.recoilRayon
    let s = 0
    let corps = 0
    for (let i = 0; i < n; i++) {
      dvX[i] = 0
      if (kind[i] !== KIND_PLAYER || frozen[i] === 1 || gaseous[i] === 1) continue
      corps++
      const dx = posX[i] - x
      const dy = posY[i] - y
      const dz = posZ[i] - z
      const d2 = dx * dx + dy * dy + dz * dz
      if (d2 >= R * R) continue
      const w = 1 - Math.sqrt(d2) / R
      dvX[i] = w
      s += w
    }
    if (corps === 0) return // le reste du corps est gelé : la glace encaisse
    if (s < 3) {
      // la goutte est déjà loin : tout le corps encaisse la fin de sa poussée
      s = corps
      for (let i = 0; i < n; i++) if (kind[i] === KIND_PLAYER && frozen[i] === 0 && gaseous[i] === 0) dvX[i] = 1
    }
    for (let i = 0; i < n; i++) {
      const w = dvX[i]
      if (w === 0) continue
      velX[i] -= (recul[o + 4] * w) / s
      velY[i] -= (recul[o + 5] * w) / s
      velZ[i] -= (recul[o + 6] * w) / s
    }
  }
}
