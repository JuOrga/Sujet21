import { describe, expect, it } from 'vitest'
import { DEFAULT_PARAMS, type SimParams } from './params'
import { FluidSim, KIND_FREE, KIND_PLAYER, type Bounds } from './solver'

// Salle assez vaste pour que rien ne touche les parois pendant les tests
// (le contact paroi absorbe légitimement de la quantité de mouvement).
const OPEN_SPACE: Bounds = { minX: -3000, minY: -3000, maxX: 3000, maxY: 3000 }

function makeSim(overrides: Partial<SimParams> = {}): FluidSim {
  const params: SimParams = { ...DEFAULT_PARAMS, ...overrides }
  return new FluidSim(params, OPEN_SPACE, 2048)
}

describe('FluidSim — invariants physiques', () => {
  it('conserve la quantité de mouvement au repos', () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 200, KIND_PLAYER)
    for (let s = 0; s < 60; s++) sim.step(sim.params.dt)
    const { px, py } = sim.totalMomentum()
    expect(Math.abs(px)).toBeLessThan(0.5)
    expect(Math.abs(py)).toBeLessThan(0.5)
  })

  it("conserve la quantité de mouvement pendant l'éjection (§3.3)", () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    // 1 seconde de poussée continue vers la droite
    const steps = 120
    for (let s = 0; s < steps; s++) {
      sim.eject(500, 0, sim.params.dt)
      sim.step(sim.params.dt)
    }
    const { px, py } = sim.totalMomentum()
    // La somme corps + gouttelettes éjectées reste nulle
    expect(Math.abs(px)).toBeLessThan(5)
    expect(Math.abs(py)).toBeLessThan(5)
    // Le corps, lui, est bien parti à l'opposé du point visé
    expect(sim.stats.velX).toBeLessThan(-10)
  })

  it("l'éjection entraîne le liquide voisin : le corps se creuse au départ", () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    sim.eject(500, 0, 1 / sim.params.ejectRate) // exactement une éjection
    let maxVx = -Infinity
    let sumVx = 0
    for (let i = 0; i < sim.count; i++) {
      if (sim.kind[i] !== KIND_PLAYER) continue
      maxVx = Math.max(maxVx, sim.velX[i])
      sumVx += sim.velX[i]
    }
    // les voisines du point de départ filent vers la sortie (creusement)…
    expect(maxVx).toBeGreaterThan(60)
    // …tandis que le corps dans son ensemble recule (réaction, §3.3)
    expect(sumVx).toBeLessThan(0)
  })

  it('le recul localisé déforme : le côté éjection recule plus que le côté opposé', () => {
    // entraînement coupé pour isoler le recul pur
    const sim = makeSim({ recoilLocality: 1, ejectEntrain: 0 })
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    sim.eject(500, 0, 1 / sim.params.ejectRate) // une éjection vers +x
    let nearVx = 0
    let nearN = 0
    let farVx = 0
    let farN = 0
    for (let i = 0; i < sim.count; i++) {
      if (sim.kind[i] !== KIND_PLAYER) continue
      if (sim.posX[i] > 20) {
        nearVx += sim.velX[i]
        nearN++
      } else if (sim.posX[i] < -20) {
        farVx += sim.velX[i]
        farN++
      }
    }
    // le côté éjection (près du point de départ) encaisse le recul…
    expect(nearVx / nearN).toBeLessThan(-10)
    // …bien plus que le côté opposé : c'est un fluide, pas un solide
    expect(nearVx / nearN).toBeLessThan((farVx / Math.max(1, farN)) - 10)
  })

  it('par billes : les gouttes partent ensemble, au même débit', () => {
    const sim = makeSim({ ejectBille: 5 })
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    const parties: number[] = []
    let avant = 0
    for (let i = 0; i < 120; i++) {
      sim.eject(500, 0, sim.params.dt)
      let n = 0
      for (let k = 0; k < sim.count; k++) if (sim.kind[k] !== KIND_PLAYER) n++
      if (n !== avant) parties.push(n - avant)
      avant = n
    }
    expect(parties.length).toBeGreaterThan(3)
    expect(parties.every((n) => n === 5)).toBe(true)
    expect(Math.abs(avant - sim.params.ejectRate)).toBeLessThanOrEqual(5)
  })

  /** Un C : trois quarts d'anneau, l'ouverture vers +x. */
  function posteC(sim: FluidSim): void {
    for (let y = -160; y <= 160; y += 5.7)
      for (let x = -160; x <= 160; x += 6.6) {
        const r = Math.hypot(x, y)
        if (r > 85 && r < 140 && Math.abs(Math.atan2(y, x)) > 0.75) sim.addParticle(x, y, KIND_PLAYER)
      }
    sim.relabel()
  }
  /** L'étalement : 1 pour un disque, davantage pour tout le reste. */
  function etalement(sim: FluidSim): { x: number; r: number } {
    let x = 0
    let y = 0
    let r = 0
    for (let i = 0; i < sim.count; i++) {
      x += sim.posX[i] / sim.count
      y += sim.posY[i] / sim.count
    }
    for (let i = 0; i < sim.count; i++) r += ((sim.posX[i] - x) ** 2 + (sim.posY[i] - y) ** 2) / sim.count
    return { x, r: Math.sqrt(r) / (sim.rayonCompact() * Math.SQRT1_2) }
  }

  it('la tension ramasse un C en boule sans le déplacer ; sans elle il reste un C', () => {
    const libre = makeSim({ tensionForce: 0 })
    const tendu = makeSim({ tensionForce: 2200 })
    posteC(libre)
    posteC(tendu)
    const depart = etalement(tendu)
    for (let i = 0; i < 240; i++) {
      libre.step(libre.params.dt)
      tendu.step(tendu.params.dt)
    }
    expect(etalement(libre).r).toBeGreaterThan(depart.r * 0.9)
    const fin = etalement(tendu)
    expect(fin.r).toBeLessThan(depart.r * 0.85) // elle oscille encore, comme une vraie goutte
    // interne : elle déforme, elle ne propulse pas
    expect(Math.abs(fin.x - depart.x)).toBeLessThan(3)
  })

  it('éjecter coûte du volume : se déplacer, c’est rétrécir (§1)', () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    const before = sim.playerCount
    for (let s = 0; s < 120; s++) {
      sim.eject(500, 0, sim.params.dt)
      sim.step(sim.params.dt)
    }
    expect(sim.playerCount).toBeLessThan(before)
  })

  it('le corps reste cohésif en apesanteur (§2.1)', () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    sim.updatePlayerStats()
    const r0 = sim.stats.rmsRadius
    for (let s = 0; s < 240; s++) sim.step(sim.params.dt)
    sim.updatePlayerStats()
    expect(sim.stats.rmsRadius).toBeLessThan(r0 * 1.6)
  })

  it('le retour des égarées reste CALME : la goutte revient, elle ne charge pas', () => {
    const sim = makeSim()
    sim.setLevel([], [])
    sim.spawnDisc(0, 0, 200, KIND_PLAYER)
    // une goutte du corps égarée à portée de capture, au repos
    const i = sim.addParticle(200, 0, KIND_FREE)
    ;(sim as unknown as { duCorps: Uint8Array }).duCorps[i] = 1
    let vMax = 0
    for (let s = 0; s < 240; s++) {
      sim.step(sim.params.dt)
      for (let k = 0; k < sim.count; k++) {
        vMax = Math.max(vMax, Math.hypot(sim.velX[k], sim.velY[k]))
      }
    }
    // avant réglage, le rappel visait 420 u/s plein plafond : la goutte
    // traversait l'écran. Désormais elle converge sous ~300 u/s, toujours.
    expect(vMax).toBeLessThan(300)
    // et elle revient bien : réabsorbée ou à toucher le corps
    sim.relabel()
    expect(sim.playerCount).toBeGreaterThanOrEqual(200)
  })

  it('verserAuCorps pose la matière dans les CREUX, jamais sur le corps', () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    const avant = sim.count
    const poses = sim.verserAuCorps(0, 0, 150, KIND_PLAYER)
    expect(poses).toBe(150)
    expect(sim.count).toBe(avant + 150)
    // aucune particule versée ne chevauche une autre (c'était l'explosion :
    // 150 particules posées au centroïde, la densité expulsait tout)
    const seuil2 = (0.85 * sim.params.particleSpacing) ** 2
    for (let i = avant; i < sim.count; i++) {
      for (let j = 0; j < i; j++) {
        const dx = sim.posX[i] - sim.posX[j]
        const dy = sim.posY[i] - sim.posY[j]
        expect(dx * dx + dy * dy).toBeGreaterThan(seuil2)
      }
    }
  })

  it('le versement ne fait pas exploser le corps (vitesses bornées après coup)', () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    for (let s = 0; s < 30; s++) sim.step(sim.params.dt) // le corps se tasse
    sim.updatePlayerStats()
    const r0 = sim.stats.rmsRadius
    sim.verserAuCorps(sim.stats.centroidX, sim.stats.centroidY, 150, KIND_PLAYER)
    for (let s = 0; s < 60; s++) sim.step(sim.params.dt)
    // pas de gerbe : aucune particule n'est propulsée à une vitesse folle,
    // et le corps regonflé reste un corps (rayon borné, pas une explosion)
    let vMax = 0
    for (let i = 0; i < sim.count; i++) {
      vMax = Math.max(vMax, Math.hypot(sim.velX[i], sim.velY[i]))
    }
    expect(vMax).toBeLessThan(sim.params.ejectSpeed)
    sim.updatePlayerStats()
    expect(sim.stats.rmsRadius).toBeLessThan(r0 * 2)
  })

  it('LE VERSEMENT NE GONFLE PAS LE VOLUME DE DÉPART', () => {
    // LE DÉFAUT, rapporté depuis le hub : « le volume regonfle d'un coup et
    // trop par rapport au gain constaté dans la barre ». La barre affiche
    // playerCount / baseVolume, et verser faisait `baseVolume += poses` :
    // le corps revenait à son plein pendant que la jauge, elle, montrait de
    // moins en moins. MESURÉ avant correctif, quatre versements au hub :
    // base 900 → 967 → 1035 → 1104 → 1176, jauge tombée à 76 % pour un
    // corps POURTANT PLEIN. Le volume de départ est celui du DÉPART.
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    expect(sim.baseVolume).toBe(300)
    // on dépense, puis on rend — plusieurs fois, comme au hub
    for (let cycle = 0; cycle < 3; cycle++) {
      for (let s = 0; s < 60; s++) {
        sim.eject(3000, 0, sim.params.dt)
        sim.step(sim.params.dt)
      }
      sim.relabel()
      const manque = Math.max(0, 300 - sim.aliveCount())
      sim.verserAuCorps(sim.stats.centroidX, sim.stats.centroidY, manque, KIND_PLAYER)
      expect(sim.baseVolume, `après le versement ${cycle + 1}`).toBe(300)
    }
    // et la jauge dit donc la vérité : un corps plein se lit plein
    sim.relabel()
    expect(sim.playerCount / sim.baseVolume).toBeGreaterThan(0.85)
  })

  it('le versement hérite de la vitesse moyenne du corps', () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 200, KIND_PLAYER)
    for (let i = 0; i < sim.count; i++) sim.velX[i] = 40
    const avant = sim.count
    const poses = sim.verserAuCorps(0, 0, 60, KIND_PLAYER)
    expect(poses).toBe(60)
    for (let i = avant; i < sim.count; i++) {
      expect(sim.velX[i]).toBeCloseTo(40, 3)
    }
  })

  it('deux masses en contact fusionnent (§3.1)', () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 200, KIND_PLAYER)
    // Masse libre juste à côté, en contact avec le corps
    const spacing = sim.params.particleSpacing
    sim.spawnDisc(spacing * 9, 0, 60, KIND_FREE)
    sim.relabel()
    expect(sim.playerCount).toBe(260)
  })

  it('une masse détachée ne fusionne pas', () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 200, KIND_PLAYER)
    sim.spawnDisc(500, 0, 60, KIND_FREE) // loin du corps
    sim.relabel()
    expect(sim.playerCount).toBe(200)
  })

  it('sous le volume critique, le corps est signalé mais NE MEURT PAS (§3.1)', () => {
    // Refonte 2026 : il n'y a plus de minimum à ramener. Le seuil annonce la
    // dernière impulsion — c'est le jeu qui conclut, à l'arrêt du corps.
    const sim = makeSim({
      criticalVolumeLiters: 0.5, // 100 particules : la moitié des 200 du départ
      ejectRate: 2000,
      reabsorbCooldown: 10,
      dispersalGrace: 0.1,
    })
    sim.spawnDisc(0, 0, 200, KIND_PLAYER)
    sim.relabel()
    expect(sim.dispersed).toBe(false)
    // Sur-éjection massive : plus de la moitié du volume part en gouttelettes
    for (let s = 0; s < 10; s++) {
      sim.eject(500, 0, sim.params.dt)
      sim.step(sim.params.dt)
    }
    for (let s = 0; s < 60; s++) sim.step(sim.params.dt)
    expect(sim.belowCritical).toBe(true) // le manque est constaté…
    expect(sim.dispersed).toBe(false) // …mais l'essai continue
  })

  it('se rassembler resserre un corps étalé, gratuitement et sans le pousser', () => {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    // on étale le corps : chaque particule reçoit une vitesse de fuite radiale
    for (let i = 0; i < sim.count; i++) {
      const d = Math.hypot(sim.posX[i], sim.posY[i]) || 1
      sim.velX[i] = (sim.posX[i] / d) * 220
      sim.velY[i] = (sim.posY[i] / d) * 220
    }
    for (let s = 0; s < 60; s++) sim.step(sim.params.dt) // un demi-seconde d'étalement
    sim.updatePlayerStats()
    const rEtale = sim.stats.rmsRadius
    const before = sim.playerCount
    const avant = sim.totalMomentum()
    // une seconde de rassemblement maintenu
    for (let s = 0; s < 120; s++) {
      sim.rassemble(sim.params.dt)
      sim.step(sim.params.dt)
    }
    sim.updatePlayerStats()
    // le corps s'est resserré…
    expect(sim.stats.rmsRadius).toBeLessThan(rEtale * 0.75)
    // …sans payer une seule goutte — au contraire, des gouttes détachées par
    // l'étalement peuvent revenir au corps qui se recompose…
    expect(sim.playerCount).toBeGreaterThanOrEqual(before)
    // …et sans se faire pousser : le rappel est interne, la quantité de
    // mouvement d'ensemble est celle d'avant (la dérive reste une trajectoire)
    const apres = sim.totalMomentum()
    expect(Math.abs(apres.px - avant.px)).toBeLessThan(5)
    expect(Math.abs(apres.py - avant.py)).toBeLessThan(5)
  })

  // Le point de rassemblement : un corps ÉTIRÉ (lancé en éventail le long de
  // x, avec une dérive verticale commune) que l'on touche à son bout. Le
  // témoin est le même corps rassemblé au centre (stick au neutre).
  function corpsEtire(): FluidSim {
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    for (let i = 0; i < sim.count; i++) {
      sim.velX[i] = sim.posX[i] * 5
      sim.velY[i] = 30 // la dérive d'ensemble, que le geste doit respecter
    }
    for (let s = 0; s < 40; s++) sim.step(sim.params.dt)
    sim.updatePlayerStats()
    return sim
  }
  function boutDroit(sim: FluidSim): { x: number; y: number } {
    let k = -1
    for (let i = 0; i < sim.count; i++) {
      if (sim.kind[i] !== KIND_PLAYER) continue
      if (k < 0 || sim.posX[i] > sim.posX[k]) k = i
    }
    return { x: sim.posX[k], y: sim.posY[k] }
  }

  it('toucher le bout d’un corps étiré l’y rassemble, sans le lancer', () => {
    const temoin = corpsEtire()
    const sim = corpsEtire()
    const bout = boutDroit(sim)
    const trajet = bout.x - sim.stats.centroidX
    expect(trajet).toBeGreaterThan(80) // le corps est bien étiré
    // deux secondes de geste maintenu, puis relâché
    for (let s = 0; s < 240; s++) {
      temoin.rassemble(temoin.params.dt)
      temoin.step(temoin.params.dt)
      sim.rassemble(sim.params.dt, bout.x, bout.y)
      sim.step(sim.params.dt)
    }
    for (let s = 0; s < 30; s++) {
      temoin.step(temoin.params.dt)
      sim.step(sim.params.dt)
    }
    temoin.updatePlayerStats()
    sim.updatePlayerStats()
    // le corps s'est ramassé VERS le bout touché, pas au centre : il l'englobe
    // (le trajet est raccourci du rayon du corps compact, ~60 u ici)
    const glisse = sim.stats.centroidX - temoin.stats.centroidX
    expect(glisse).toBeGreaterThan((trajet - 60) * 0.7)
    expect(glisse).toBeLessThan(trajet)
    expect(Math.abs(sim.stats.centroidY - temoin.stats.centroidY)).toBeLessThan(10)
    // …ramassé pour de bon…
    expect(sim.stats.rmsRadius).toBeLessThan(temoin.stats.rmsRadius * 1.2)
    // …et RELÂCHÉ sans élan : la dérive est celle du témoin
    expect(Math.abs(sim.stats.velX - temoin.stats.velX)).toBeLessThan(3)
    expect(Math.abs(sim.stats.velY - temoin.stats.velY)).toBeLessThan(3)
  })

  it('relâcher le geste en route ne lance pas le corps', () => {
    const temoin = corpsEtire()
    const sim = corpsEtire()
    const bout = boutDroit(sim)
    // un toucher bref : le corps est encore en plein glissement au relâché
    for (let s = 0; s < 20; s++) {
      temoin.rassemble(temoin.params.dt)
      temoin.step(temoin.params.dt)
      sim.rassemble(sim.params.dt, bout.x, bout.y)
      sim.step(sim.params.dt)
    }
    for (let s = 0; s < 60; s++) {
      temoin.step(temoin.params.dt)
      sim.step(sim.params.dt)
    }
    temoin.updatePlayerStats()
    sim.updatePlayerStats()
    expect(Math.abs(sim.stats.velX - temoin.stats.velX)).toBeLessThan(3)
    expect(Math.abs(sim.stats.velY - temoin.stats.velY)).toBeLessThan(3)
  })

  it('toucher le bord d’un corps déjà ramassé ne le fait pas ramper', () => {
    // sans le rayon compact retranché, chaque toucher au bord avancerait le
    // corps d'un rayon : une locomotion gratuite, sans une goutte payée
    const sim = makeSim()
    sim.spawnDisc(0, 0, 300, KIND_PLAYER)
    for (let s = 0; s < 30; s++) sim.step(sim.params.dt)
    sim.updatePlayerStats()
    const x0 = sim.stats.centroidX
    const y0 = sim.stats.centroidY
    for (let toucher = 0; toucher < 3; toucher++) {
      const bord = boutDroit(sim)
      for (let s = 0; s < 120; s++) {
        sim.rassemble(sim.params.dt, bord.x, bord.y)
        sim.step(sim.params.dt)
      }
      sim.step(sim.params.dt) // relâché
    }
    sim.updatePlayerStats()
    expect(Math.abs(sim.stats.centroidX - x0)).toBeLessThan(6)
    expect(Math.abs(sim.stats.centroidY - y0)).toBeLessThan(6)
  })

  it('une gouttelette éjectée respecte son délai de réabsorption', () => {
    const sim = makeSim({ reabsorbCooldown: 60 })
    sim.spawnDisc(0, 0, 200, KIND_PLAYER)
    sim.updatePlayerStats()
    sim.eject(sim.stats.centroidX + 1000, sim.stats.centroidY, 1 / sim.params.ejectRate + 1e-6)
    expect(sim.playerCount).toBe(199)
    // Même si elle touche encore le corps, elle n'est pas reprise tant que
    // le cooldown court
    sim.relabel()
    expect(sim.playerCount).toBeLessThan(200)
  })
})
