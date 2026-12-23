import { describe, expect, it } from 'vitest'
import type { AjoutId } from '../game/gestes'
import type { ObstacleBox, SpongeDef } from '../game/level'
import { DEFAULT_PARAMS } from './params'
import { FluidSim, KIND_FREE, KIND_PLAYER, MARQUE_FIGE, MARQUE_PART, type Bounds } from './solver'
import { Gestes } from './gestes'

// Les gestes de l'arbre, jugés à ce qu'ils FONT au corps. Un corps de 400
// gouttes suffit partout où l'on ne mesure pas une longueur.
const LARGE: Bounds = { minX: -4000, minY: -4000, maxX: 4000, maxY: 4000 }
const N = 400
const mur = (x: number): ObstacleBox => ({ minX: x, maxX: x + 40, minY: -300, maxY: 300, material: 0 })

function monte(o: { ajouts?: AjoutId[]; boites?: ObstacleBox[]; eponges?: SpongeDef[]; n?: number; etat?: 'glace' | 'vapeur' } = {}) {
  const s = new FluidSim({ ...DEFAULT_PARAMS }, LARGE, 1400)
  s.setLevel(o.boites ?? [], o.eponges ?? [])
  s.spawnDisc(0, 0, o.n ?? N, KIND_PLAYER)
  const g = new Gestes(s)
  for (const a of o.ajouts ?? []) g.ajouts.add(a)
  s.relabel()
  if (o.etat === 'glace') s.freezeIntent = true
  if (o.etat === 'vapeur') {
    s.gasIntent = true
    s.naitEnVapeur()
    s.dashBudget = 3
  }
  avance(s, g, o.etat ? 0.7 : 0.1)
  return { s, g, n0: s.playerCount }
}
function avance(s: FluidSim, g: Gestes, t: number, f?: () => void): void {
  const dt = s.params.dt
  for (let x = 0; x < t; x += dt) {
    f?.()
    g.avantPas(dt)
    s.step(dt)
    g.apresPas()
  }
  s.updatePlayerStats()
}
const marques = (s: FluidSim, m: number): number => {
  let n = 0
  for (let i = 0; i < s.count; i++) if (s.marque[i] === m) n++
  return n
}
const vitesse = (s: FluidSim): number => Math.hypot(s.stats.velX, s.stats.velY)

describe('en eau', () => {
  it('le dash : 15 % du corps d’un côté, le corps de l’autre, l’élan total inchangé', () => {
    const { s, g, n0 } = monte()
    const avant = s.totalMomentum()
    expect(g.appuie('dash', -500, 0)).toBe(true)
    const apres = s.totalMomentum()
    expect(s.playerCount / n0).toBeCloseTo(0.85, 2)
    expect(apres.px).toBeCloseTo(avant.px, 0)
    expect(apres.py).toBeCloseTo(avant.py, 0)
    // plus du double du jet tenu deux secondes (107 u/s, mesuré le 23/12)
    expect(s.stats.velX).toBeGreaterThan(214)
  })

  it('le boulet : le paquet reste groupé là où la gerbe s’ouvre', () => {
    const etale = (ajouts: AjoutId[]): number => {
      const { s, g } = monte({ ajouts })
      g.appuie('dash', -500, 0)
      avance(s, g, 0.5)
      let y2 = 0
      let n = 0
      for (let i = 0; i < s.count; i++) if (s.kind[i] === KIND_FREE) { y2 += s.posY[i] ** 2; n++ }
      return Math.sqrt(y2 / n)
    }
    expect(etale(['boulet'])).toBeLessThan(etale([]) / 3)
  })

  it('le filament s’étire loin du corps, revient entier, et ne fait pas avancer', () => {
    const { s, g, n0 } = monte({ n: 600 })
    g.appuie('filament', 900, 0)
    let loin = 0
    avance(s, g, 1, () => {
      for (let i = 0; i < s.count; i++) if (s.kind[i] === KIND_PLAYER) loin = Math.max(loin, s.posX[i])
    })
    expect(loin).toBeGreaterThan(230)
    g.relache()
    avance(s, g, 1.2)
    expect(s.playerCount / n0).toBeGreaterThan(0.98)
    expect(Math.hypot(s.stats.centroidX, s.stats.centroidY)).toBeLessThan(12)
    expect(vitesse(s)).toBeLessThan(10)
  })

  it('le grappin hale le corps vers la paroi, et y laisse sa pointe', () => {
    const sans = monte({ n: 600, boites: [mur(260)] })
    sans.g.appuie('filament', 900, 0)
    avance(sans.s, sans.g, 1.3)
    expect(sans.s.stats.centroidX).toBeLessThan(15)
    const { s, g, n0 } = monte({ n: 600, boites: [mur(260)], ajouts: ['grappin'] })
    g.appuie('filament', 900, 0)
    avance(s, g, 1.3)
    expect(s.stats.centroidX).toBeGreaterThan(60)
    g.relache()
    avance(s, g, 0.1)
    expect(s.playerCount).toBeLessThan(n0)
  })

  it('la part laissée attend sans se laisser reprendre, puis revient sans pousser', () => {
    const { s, g, n0 } = monte()
    g.appuie('part', 500, 0)
    expect(s.playerCount / n0).toBeCloseTo(0.7, 1)
    avance(s, g, 0.5) // le corps la touche encore : elle n'est pas reprise
    expect(marques(s, MARQUE_PART)).toBe(Math.round(n0 * 0.3))
    s.lanceCorps(-150, 0)
    avance(s, g, 0.6)
    const v = s.stats.velX
    expect(g.appuie('part', 0, 0)).toBe(true)
    avance(s, g, 2.5)
    expect(g.partPosee).toBe(false)
    expect(s.playerCount / n0).toBeGreaterThan(0.95)
    expect(Math.abs(s.stats.velX - v)).toBeLessThan(25)
  })

  it('le réveil échange les deux corps sans rien bouger', () => {
    const { s, g, n0 } = monte({ ajouts: ['reveil'] })
    g.appuie('part', 500, 0)
    s.lanceCorps(-150, 0)
    avance(s, g, 1)
    const loin = s.stats.centroidX
    expect(g.appuie('part', 0, 0)).toBe(true)
    expect(s.stats.centroidX).toBeGreaterThan(loin + 80)
    expect(s.playerCount / n0).toBeCloseTo(0.3, 1)
    avance(s, g, 0.3)
    g.appuie('part', 0, 0)
    expect(s.playerCount / n0).toBeCloseTo(0.7, 1)
  })

  it('l’ancrage tient le bout touché ; un corps rond ne peut pas ramper avec', () => {
    const { s, g } = monte({ ajouts: ['ancrage'] })
    for (let i = 0; i < s.count; i++) {
      s.posX[i] = (i % 100) * 6.6
      s.posY[i] = Math.floor(i / 100) * 5.7
      s.velX[i] = s.velY[i] = 0
    }
    s.relabel()
    expect(s.stats.centroidX).toBeGreaterThan(300)
    avance(s, g, 2, () => expect(g.ancrage(s.params.dt, 4, 8)).toBe(true))
    expect(Math.hypot(s.stats.centroidX - 4, s.stats.centroidY - 8)).toBeLessThan(20)
    avance(s, g, 0.2)
    expect(vitesse(s)).toBeLessThan(5) // la vitesse prêtée est reprise
    const x = s.stats.centroidX
    expect(g.ancrage(s.params.dt, x + 45, s.stats.centroidY)).toBe(false)
  })
})

describe('en glace', () => {
  it('la fissure corrige la trajectoire, une fois par gel — deux avec la double', () => {
    for (const [ajouts, fois] of [[[], 1], [['fissure2'], 2]] as [AjoutId[], number][]) {
      const { s, g } = monte({ etat: 'glace', ajouts })
      s.lanceCorps(220, 0)
      const avant = s.totalMomentum()
      expect(g.appuie('fissure', 0, 900)).toBe(true)
      expect(s.totalMomentum().py).toBeCloseTo(avant.py, 0)
      avance(s, g, 0.2)
      const angle = (Math.atan2(s.stats.velY, s.stats.velX) * 180) / Math.PI
      expect(angle).toBeGreaterThan(25)
      expect(angle).toBeLessThan(45)
      let encore = 1
      while (g.appuie('fissure', 0, 900)) encore++
      expect(encore).toBe(fois)
      s.freezeIntent = false
      avance(s, g, 2)
      expect(g.fissuresRestantes).toBe(fois)
    }
  })

  it('le crampon prend la paroi ; la détente rend la vitesse d’arrivée, où l’on vise', () => {
    const { s, g } = monte({ etat: 'glace', boites: [mur(150)], ajouts: ['detente'] })
    s.lanceCorps(300, 0)
    g.appuie('crampon', 0, 0)
    avance(s, g, 0.8)
    expect(g.cramponPris).toBe(true)
    const x = s.stats.centroidX
    avance(s, g, 0.4)
    expect(s.stats.centroidX).toBeCloseTo(x, 1)
    g.vise(x - 500, s.stats.centroidY + 500)
    g.relache()
    avance(s, g, 0.1)
    expect(vitesse(s)).toBeCloseTo(300, -1)
    expect(s.stats.velY).toBeGreaterThan(190)
  })

  it('la cale : l’éclat se fige où il touche, et un palet y bute sans se souder', () => {
    const { s, g } = monte({ etat: 'glace', boites: [mur(300)], ajouts: ['cale'] })
    expect(g.appuie('eclat', 900, 0)).toBe(true)
    avance(s, g, 0.6)
    expect(g.blocs).toHaveLength(1)
    const cale = marques(s, MARQUE_FIGE)
    expect(cale).toBeGreaterThan(8)
    s.lanceCorps(250, 0)
    avance(s, g, 1.5)
    expect(s.stats.velX).toBeLessThan(0) // rendu par le bloc
    expect(marques(s, MARQUE_FIGE)).toBe(cale)
  })

  it('la mue laisse la coque en place : ni gerbe, ni prison', () => {
    const { s, g, n0 } = monte({ etat: 'glace', ajouts: ['mue'] })
    s.freezeIntent = false
    s.gasIntent = true
    expect(g.mue()).toBe(true)
    expect(s.playerCount / n0).toBeCloseTo(0.8, 1)
    avance(s, g, 3.5)
    s.gasDash(900, 0)
    avance(s, g, 1)
    expect(s.stats.centroidX).toBeGreaterThan(150)
    expect(marques(s, MARQUE_FIGE)).toBe(n0 - Math.round(n0 * 0.8))
    expect(s.corpsDansFige).toBe(-1)
  })
})

describe('en vapeur', () => {
  it('le virage tourne le dash sans l’accélérer, une seule fois', () => {
    const { s, g } = monte({ etat: 'vapeur' })
    expect(g.appuie('virage', 0, 900)).toBe(false) // pas de dash, pas de virage
    s.gasDash(900, 0)
    g.dashParti()
    avance(s, g, 0.2)
    const v = vitesse(s)
    expect(g.appuie('virage', s.stats.centroidX, 900)).toBe(true)
    s.updatePlayerStats()
    expect(vitesse(s)).toBeCloseTo(v, 0)
    expect(s.stats.velY).toBeGreaterThan(v * 0.98)
    expect(g.appuie('virage', 900, 0)).toBe(false)
  })

  it('le lacet suit la main tant qu’on tient', () => {
    const { s, g } = monte({ etat: 'vapeur', ajouts: ['lacet'] })
    s.gasDash(900, 0)
    g.dashParti()
    g.appuie('virage', 900, 0)
    avance(s, g, 0.6, () => g.vise(s.stats.centroidX - 300, s.stats.centroidY + 1))
    expect(s.stats.velX).toBeLessThan(-100) // demi-tour complet
  })

  it('le souffle pousse ce qui est libre devant, coûte un dash et fait reculer', () => {
    const { s, g } = monte({ etat: 'vapeur' })
    const goutte = s.addParticle(260, 0, KIND_FREE)
    const derriere = s.addParticle(-260, 0, KIND_FREE)
    const avant = s.playerCount
    expect(g.appuie('souffle', 900, 0)).toBe(true)
    expect(s.velX[goutte]).toBeGreaterThan(300)
    expect(s.velX[derriere]).toBe(0)
    expect(s.dashBudget).toBe(2)
    expect(s.playerCount).toBeLessThan(avant)
    expect(s.stats.velX).toBeLessThan(-20)
  })

  it('le courant d’air porte le corps redevenu glace, pas le nuage', () => {
    const { s, g } = monte({ etat: 'vapeur', ajouts: ['courant'] })
    g.appuie('souffle', 900, 0)
    avance(s, g, 0.2)
    expect(s.stats.velX).toBeLessThan(10)
    s.gasIntent = false
    avance(s, g, 0.6)
    s.freezeIntent = true
    avance(s, g, 1.4)
    expect(s.stats.velX).toBeGreaterThan(200)
    avance(s, g, 2)
    expect(g.courants).toHaveLength(0)
  })

  it('l’aspiration boit les gouttes sans élan gratuit ; la charge rallume un dash', () => {
    for (const ajouts of [[], ['charge']] as AjoutId[][]) {
      const { s, g } = monte({ etat: 'vapeur', ajouts })
      s.dashBudget = 1
      for (let k = 0; k < 90; k++) s.addParticle(250 + (k % 10) * 6.6, Math.floor(k / 10) * 6.6 - 27, KIND_FREE)
      const avant = s.playerCount
      g.appuie('aspiration', 0, 0)
      avance(s, g, 1.8)
      expect(s.playerCount - avant).toBeGreaterThan(55)
      expect(s.playerCount - avant).toBeLessThan(80) // le péage : une sur cinq
      expect(vitesse(s)).toBeLessThan(40)
      expect(s.dashBudget).toBe(ajouts.length ? 2 : 1)
    }
  })

  it('la précipitation retombe d’un seul tenant, au point visé, sans lancer le corps', () => {
    const { s, g, n0 } = monte({ etat: 'vapeur', ajouts: ['precipitation'] })
    s.gasIntent = false
    expect(g.precipite(s.stats.centroidX + 200, s.stats.centroidY)).toBe(true)
    const x = s.stats.centroidX
    avance(s, g, 1.1)
    expect(s.stats.centroidX - x).toBeGreaterThan(150)
    expect(s.playerCount / n0).toBeGreaterThan(0.95)
    expect(vitesse(s)).toBeLessThan(35)
  })
})

describe('les coques', () => {
  const eponge: SpongeDef = { minX: 140, minY: -200, cols: 5, rows: 20, cellSize: 20, capacityPerCell: 4 } as SpongeDef
  it('la coque traverse l’éponge sans rien perdre', () => {
    const nu = monte({ eponges: [eponge] })
    nu.s.lanceCorps(250, 0)
    avance(nu.s, nu.g, 1.4)
    expect(nu.s.count / nu.n0).toBeLessThan(0.95)
    const { s, g, n0 } = monte({ eponges: [eponge], ajouts: ['coque'] })
    s.lanceCorps(250, 0)
    expect(g.enCoque('coque')).toBe(true)
    avance(s, g, 1.4)
    expect(s.count).toBe(n0)
    expect(s.stats.centroidX).toBeGreaterThan(280)
    expect(s.stats.velX).toBeGreaterThan(235)
  })

  it('un corps déjà pris par le gel qu’on tient garde son eau dedans', () => {
    const { s, g } = monte({ ajouts: ['coque'] })
    s.freezeIntent = true
    avance(s, g, 0.7)
    s.freezeIntent = false
    expect(g.enCoque('coque')).toBe(true)
    avance(s, g, 0.3)
    let eau = 0
    for (let i = 0; i < s.count; i++) if (s.frozen[i] === 0) eau++
    expect(eau / s.count).toBeGreaterThan(0.4)
    expect(g.abrite).toBe('coque')
  })

  it('elle tient aux petits chocs et se fend au premier gros', () => {
    for (const [v, tient] of [[100, true], [400, false]] as const) {
      const { s, g } = monte({ boites: [mur(200)], ajouts: ['coque'] })
      s.lanceCorps(v, 0)
      g.enCoque('coque')
      avance(s, g, 160 / v + 0.3)
      expect(g.abrite === 'coque').toBe(tient)
      expect(s.abrite).toBe(tient)
    }
  })

  it('la capsule pousse mieux que le jet, à volume égal, sans se fendre', () => {
    const nu = monte({ n: 600 })
    avance(nu.s, nu.g, 1.2, () => nu.s.eject(-900, 0, nu.s.params.dt))
    const { s, g, n0 } = monte({ n: 600, ajouts: ['capsule'] })
    expect(g.enCoque('capsule')).toBe(true)
    avance(s, g, 1.2, () => g.jetCapsule(-900, 0, s.params.dt))
    expect(g.abrite).toBe('capsule')
    const rend = (q: FluidSim, n: number): number => q.stats.velX / (1 - q.playerCount / n)
    expect(rend(s, n0)).toBeGreaterThan(rend(nu.s, nu.n0) * 1.2)
  })
})

it('sans geste en cours, le pas est celui d’avant, au bit près', () => {
  const a = monte()
  const b = monte()
  for (let k = 0; k < 60; k++) {
    a.s.eject(300, 100, a.s.params.dt)
    b.s.eject(300, 100, b.s.params.dt)
    a.s.step(a.s.params.dt)
    b.g.avantPas(b.s.params.dt)
    b.s.step(b.s.params.dt)
    b.g.apresPas()
  }
  expect([...b.s.posX.subarray(0, b.s.count)]).toEqual([...a.s.posX.subarray(0, a.s.count)])
})
