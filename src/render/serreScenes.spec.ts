import { describe, expect, it } from 'vitest'
import { DUREES, casesPour, etatScene, prochesDe, quadDe, sceneA, type CaseMonde, type FicheSequence, type Scene } from './serreScenes'

const S = 100
const kase = (minX: number, minY: number, extra: Partial<CaseMonde> = {}): CaseMonde => ({
  minX,
  minY,
  maxX: minX + 2 * S,
  maxY: minY + S,
  piece: 'bande-a',
  poste: false,
  salle: S,
  ...extra,
})
const salle = { minX: 0, minY: 0, maxX: S, maxY: S }

describe('serreScenes — où', () => {
  it('écarte les cases qui touchent la salle et celles trop loin', () => {
    const dessus = kase(-50, 0)
    const voisine = kase(0, 110)
    const loin = kase(1000, 1000)
    expect(prochesDe([dessus, voisine, loin], salle)).toEqual([voisine])
  })

  it('ne joue ni sur les postes, ni sur la poutre, ni dans les cuves', () => {
    const cases = [kase(0, 0, { poste: true }), kase(0, 0, { piece: 'haut' }), kase(0, 0, { piece: 'algues' }), kase(0, 0)]
    expect(casesPour('drone', cases)).toHaveLength(1)
  })
})

describe('serreScenes — quand', () => {
  const cases = [kase(0, 110), kase(-250, 0)]

  it('la même heure donne la même scène (rien à mémoriser)', () => {
    expect(sceneA(cases, salle, 0, 40, 3)).toEqual(sceneA(cases, salle, 0, 40, 3))
  })

  it('les genres se relaient et ne se chevauchent pas', () => {
    const vues: Scene[] = []
    for (let t = 0; t < 200; t += 0.5) {
      const s = sceneA(cases, salle, 0, t)
      if (s && !vues.some((v) => v.debut === s.debut)) vues.push(s)
    }
    expect(vues.length).toBeGreaterThan(4)
    for (let i = 1; i < vues.length; i++) {
      expect(vues[i].genre).not.toBe(vues[i - 1].genre)
      expect(vues[i].debut).toBeGreaterThanOrEqual(vues[i - 1].debut + DUREES[vues[i - 1].genre] + 5)
    }
  })

  it('sans case proche, rien ne se joue', () => {
    expect(sceneA([kase(5000, 5000)], salle, 0, 30)).toBeNull()
  })
})

describe('serreScenes — ce qu\'on montre', () => {
  const c = kase(0, 110)

  it('le drone traverse la case, arrose au milieu, naît et meurt en fondu', () => {
    const s: Scene = { genre: 'drone', case: c, debut: 10, sens: 1 }
    expect(etatScene(s, 9)).toBeNull()
    expect(etatScene(s, 10)!.alpha).toBe(0)
    const milieu = etatScene(s, 10 + DUREES.drone / 2)!
    expect(milieu.sequence).toBe('drone-arrose')
    expect(milieu.x).toBeCloseTo((c.minX + c.maxX) / 2, 5)
    expect(etatScene(s, 11)!.sequence).toBe('drone-vol')
    expect(etatScene(s, 10 + DUREES.drone + 0.1)).toBeNull()
  })

  it('le drone retourné va de droite à gauche', () => {
    const s: Scene = { genre: 'drone', case: c, debut: 0, sens: -1 }
    const a = etatScene(s, 1)!
    const b = etatScene(s, 3)!
    expect(a.miroir).toBe(true)
    expect(b.x).toBeLessThan(a.x)
  })

  it('le bras s\'arrête pour piquer, roule entre deux', () => {
    const s: Scene = { genre: 'bras', case: c, debut: 0, sens: 1 }
    const roule = etatScene(s, 0.8)!
    expect(roule.image).toBe(0)
    const pique = etatScene(s, 1.6 + 2)!
    expect(pique.image).toBe(24)
    expect(pique.x).toBeCloseTo(c.minX + 0.25 * (c.maxX - c.minX), 5)
    // l'image ne dépasse jamais la séquence
    for (let t = 0; t < DUREES.bras; t += 0.05) expect(etatScene(s, t)!.image).toBeLessThan(48)
  })

  it('quadDe pose l\'origine au point voulu et retourne les u en miroir', () => {
    const f: FicheSequence = { images: 12, colonnes: 4, l: 100, h: 50, origine: [20, 10], pxParSalle: 1024 }
    const e = { sequence: 'drone-vol' as const, image: 5, x: 0, y: 0, miroir: false, alpha: 1 }
    const q = quadDe(e, f, 1, 400, 150)
    expect(q.monde).toEqual({ minX: -20, minY: -40, maxX: 80, maxY: 10 })
    expect(q.uv).toEqual([0.25, 50 / 150, 0.5, 100 / 150])
    const m = quadDe({ ...e, miroir: true }, f, 1, 400, 150)
    expect(m.monde.minX).toBe(-80)
    expect(m.uv[0]).toBe(0.5)
  })
})
