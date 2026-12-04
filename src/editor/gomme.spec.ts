import { describe, expect, it } from 'vitest'
import {
  ARC_BOUT_DROIT,
  dansForme,
  FORME_ARC,
  FORME_COIN,
  FORME_DISQUE,
} from '../game/formes'
import { MAT_WALL, subtractBox, type ObstacleBox, type SpongeDef } from '../game/level'
import {
  coinsZone,
  dansZone,
  gommerBoite,
  gommerEponge,
  zoneDroite,
  zoneDuTrace,
  type ZoneGomme,
} from './gomme'

/** La distance (approchée) d'un point au bord de la zone. */
function distBordZone(z: ZoneGomme, x: number, y: number): number {
  const co = Math.cos((z.angle * Math.PI) / 180)
  const si = Math.sin((z.angle * Math.PI) / 180)
  const u = Math.abs(co * (x - z.cx) + si * (y - z.cy))
  const v = Math.abs(-si * (x - z.cx) + co * (y - z.cy))
  if (u <= z.hx && v <= z.hy) return Math.min(z.hx - u, z.hy - v)
  return Math.hypot(Math.max(0, u - z.hx), Math.max(0, v - z.hy))
}

/** Le point est-il franchement dedans ou dehors de la forme (pas sur son bord) ? */
function franc(b: ObstacleBox, x: number, y: number, d: number): boolean {
  const ici = dansForme(b, x, y)
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4
    if (dansForme(b, x + d * Math.cos(a), y + d * Math.sin(a)) !== ici) return false
  }
  return true
}

/** LA PROPRIÉTÉ de la gomme, vérifiée sur une grille : ce qui est dans la
 *  zone disparaît, ce qui était de la matière hors de la zone (à `marge`
 *  près) reste, et rien n'apparaît où il n'y avait rien. */
function verifie(b: ObstacleBox, z: ZoneGomme, morceaux: ObstacleBox[], marge = 1.5): void {
  const pad = 20
  const fautes: string[] = []
  for (let x = b.minX - pad - 200; x <= b.maxX + pad + 200; x += 3.7) {
    for (let y = b.minY - pad - 200; y <= b.maxY + pad + 200; y += 3.3) {
      if (!franc(b, x, y, 1.5)) continue
      const avant = dansForme(b, x, y)
      const apres = morceaux.some((m) => dansForme(m, x, y))
      const dz = distBordZone(z, x, y)
      if (dz < marge) continue
      const dedansZone = dansZone(z, x, y)
      if (dedansZone && apres) fautes.push(`(${x.toFixed(1)}, ${y.toFixed(1)}) gommé mais resté`)
      if (!dedansZone && avant && !apres) fautes.push(`(${x.toFixed(1)}, ${y.toFixed(1)}) perdu hors de la zone`)
      if (!avant && apres) fautes.push(`(${x.toFixed(1)}, ${y.toFixed(1)}) apparu`)
    }
  }
  expect(fautes.slice(0, 5)).toEqual([])
}

const paroi = (r: Partial<ObstacleBox> & { minX: number; minY: number; maxX: number; maxY: number }): ObstacleBox => ({
  material: MAT_WALL,
  ...r,
})

describe('gomme — les arcs (signalé le 04/12 : « la gomme ne fonctionne pas sur les arcs »)', () => {
  // un demi-anneau de rayon 200 ouvert vers la droite : le centre de sa
  // boîte tombe dans son CREUX — l'ancienne gomme exigeait qu'il soit dans
  // la zone, et frotter la matière ne faisait rien
  const arc = paroi({ minX: 0, minY: -200, maxX: 200, maxY: 200, forme: FORME_ARC, p0: 0.3, p1: 90, p2: ARC_BOUT_DROIT })

  it('frotter le haut de l’arc le coupe, même loin du centre de sa boîte', () => {
    const z = zoneDroite({ minX: -10, minY: 100, maxX: 210, maxY: 210 })
    // l'ancienne règle : le centre de la boîte n'est pas dans la zone
    expect(dansZone(z, (arc.minX + arc.maxX) / 2, (arc.minY + arc.maxY) / 2)).toBe(false)
    const r = gommerBoite(arc, z)
    expect(r.verdict).toBe('rognee')
    expect(r.morceaux.length).toBe(1)
    expect(r.morceaux[0].forme).toBe(FORME_ARC)
    verifie(arc, z, r.morceaux, 0.3 * 200 + 2)
  })

  it('une zone en travers du milieu laisse deux tronçons, chacun un arc du même anneau', () => {
    const z = zoneDroite({ minX: 100, minY: -40, maxX: 250, maxY: 40 })
    const r = gommerBoite(arc, z)
    expect(r.verdict).toBe('rognee')
    expect(r.morceaux.length).toBe(2)
    for (const m of r.morceaux) expect(m.forme).toBe(FORME_ARC)
    verifie(arc, z, r.morceaux, 0.3 * 200 + 2)
  })

  it('un arc tourné, gommé par une zone inclinée', () => {
    const tourne = { ...arc, angle: 40 }
    // centre de l’anneau : (23,4 ; −64,3) ; la zone mord la courbe vers 100°
    const z: ZoneGomme = { cx: -6, cy: 103, hx: 70, hy: 25, angle: -25 }
    const r = gommerBoite(tourne, z)
    expect(r.verdict).toBe('rognee')
    verifie(tourne, z, r.morceaux, 0.3 * 200 + 2)
  })

  it('un anneau complet perd le seul tronçon couvert', () => {
    const anneau = paroi({ minX: -200, minY: -200, maxX: 200, maxY: 200, forme: FORME_ARC, p0: 0.25, p1: 180 })
    const z = zoneDroite({ minX: 150, minY: -50, maxX: 260, maxY: 50 })
    const r = gommerBoite(anneau, z)
    expect(r.verdict).toBe('rognee')
    expect(r.morceaux.length).toBe(1)
    verifie(anneau, z, r.morceaux, 0.25 * 200 + 2)
  })

  it('une zone dans le creux ne touche pas l’arc ; une zone qui le couvre l’efface', () => {
    expect(gommerBoite(arc, zoneDroite({ minX: 0, minY: -50, maxX: 60, maxY: 50 })).verdict).toBe('intacte')
    expect(gommerBoite(arc, zoneDroite({ minX: -20, minY: -220, maxX: 220, maxY: 220 })).verdict).toBe('effacee')
  })
})

describe('gomme — les formes qui ne se découpent pas', () => {
  const disque = paroi({ minX: 0, minY: 0, maxX: 100, maxY: 100, forme: FORME_DISQUE })
  it('part entière quand la zone couvre plus de la moitié de sa matière', () => {
    expect(gommerBoite(disque, zoneDroite({ minX: -10, minY: -10, maxX: 70, maxY: 110 })).verdict).toBe('effacee')
  })
  it('est épargnée (et on le dit) quand la zone n’en mord qu’un bord', () => {
    expect(gommerBoite(disque, zoneDroite({ minX: -10, minY: -10, maxX: 25, maxY: 110 })).verdict).toBe('epargnee')
  })
})

describe('gomme — la zone oblique', () => {
  it('zoneDuTrace : les deux points du glisser sont deux coins opposés', () => {
    const z = zoneDuTrace(10, 20, 110, 80, 30)
    const c = coinsZone(z)
    const proche = (x: number, y: number): boolean => c.some(([a, b]) => Math.hypot(a - x, b - y) < 1e-6)
    expect(proche(10, 20)).toBe(true)
    expect(proche(110, 80)).toBe(true)
  })

  it('droite sur paroi droite : exactement la découpe d’avant', () => {
    const b = paroi({ minX: 0, minY: 0, maxX: 200, maxY: 60 })
    const r = { minX: 50, minY: -10, maxX: 90, maxY: 100 }
    const res = gommerBoite(b, zoneDroite(r))
    expect(res.verdict).toBe('rognee')
    expect(res.morceaux.map(({ minX, minY, maxX, maxY }) => ({ minX, minY, maxX, maxY }))).toEqual(
      subtractBox(b, r).map(({ minX, minY, maxX, maxY }) => ({ minX, minY, maxX, maxY })),
    )
  })

  it('une bande oblique tranche une paroi droite en rectangles et en coins', () => {
    const b = paroi({ minX: 0, minY: 0, maxX: 300, maxY: 80, skin: 4 })
    const z: ZoneGomme = { cx: 150, cy: 40, hx: 15, hy: 200, angle: 35 }
    const res = gommerBoite(b, z)
    expect(res.verdict).toBe('rognee')
    expect(res.morceaux.some((m) => m.forme === FORME_COIN)).toBe(true)
    // l'habillage suit les morceaux
    for (const m of res.morceaux) expect(m.skin).toBe(4)
    // de chaque côté un trapèze : un rectangle et un coin, pas davantage
    expect(res.morceaux.length).toBe(4)
    verifie(b, z, res.morceaux)
  })

  it('une paroi oblique se raccourcit d’une gomme inclinée au même angle : des rectangles seulement', () => {
    const b = paroi({ minX: 0, minY: 0, maxX: 300, maxY: 40, angle: 30 })
    const z: ZoneGomme = { cx: 150 + 120 * Math.cos(Math.PI / 6), cy: 20 + 120 * Math.sin(Math.PI / 6), hx: 40, hy: 60, angle: 30 }
    const res = gommerBoite(b, z)
    expect(res.verdict).toBe('rognee')
    for (const m of res.morceaux) {
      expect(m.forme ?? 0).toBe(0)
      expect(m.angle).toBe(30)
    }
    verifie(b, z, res.morceaux)
  })

  it('une paroi oblique coupée d’une gomme d’un autre angle', () => {
    const b = paroi({ minX: 0, minY: 0, maxX: 300, maxY: 50, angle: 20 })
    const z: ZoneGomme = { cx: 140, cy: 60, hx: 25, hy: 120, angle: -10 }
    const res = gommerBoite(b, z)
    expect(res.verdict).toBe('rognee')
    verifie(b, z, res.morceaux)
  })

  it('un coin entamé par une gomme inclinée', () => {
    const b = paroi({ minX: 0, minY: 0, maxX: 200, maxY: 120, forme: FORME_COIN, p0: 0 })
    const z: ZoneGomme = { cx: 40, cy: 40, hx: 30, hy: 90, angle: 50 }
    const res = gommerBoite(b, z)
    expect(res.verdict).toBe('rognee')
    verifie(b, z, res.morceaux)
  })

  it('une bande fine et très penchée ne laisse ni trou ni excès', () => {
    const b = paroi({ minX: 0, minY: 0, maxX: 120, maxY: 400 })
    const z: ZoneGomme = { cx: 60, cy: 200, hx: 400, hy: 8, angle: 80 }
    const res = gommerBoite(b, z)
    expect(res.verdict).toBe('rognee')
    verifie(b, z, res.morceaux)
  })

  it('une zone qui couvre toute la paroi l’efface, une zone à côté n’y touche pas', () => {
    const b = paroi({ minX: 0, minY: 0, maxX: 100, maxY: 40 })
    expect(gommerBoite(b, { cx: 50, cy: 20, hx: 200, hy: 200, angle: 45 }).verdict).toBe('effacee')
    // la boîte englobante de la zone mord la paroi, la zone inclinée non
    expect(gommerBoite(b, { cx: 140, cy: 80, hx: 50, hy: 10, angle: 45 }).verdict).toBe('intacte')
  })

  it('une éponge perd les cellules dont le centre est dans la zone inclinée', () => {
    const sp: SpongeDef = { minX: 0, minY: 0, cols: 10, rows: 6, cellSize: 20, capacityPerCell: 4 }
    const z: ZoneGomme = { cx: 100, cy: 60, hx: 15, hy: 200, angle: 40 }
    const reste = gommerEponge(sp, z)
    const cellules = new Set<string>()
    for (const e of reste) {
      expect(e.cellSize).toBe(20)
      for (let c = 0; c < e.cols; c++)
        for (let l = 0; l < e.rows; l++) cellules.add(`${e.minX + c * 20}:${e.minY + l * 20}`)
    }
    let attendu = 0
    for (let c = 0; c < 10; c++)
      for (let l = 0; l < 6; l++) {
        const pris = dansZone(z, c * 20 + 10, l * 20 + 10)
        expect(cellules.has(`${c * 20}:${l * 20}`), `${c},${l}`).toBe(!pris)
        if (!pris) attendu++
      }
    expect(cellules.size).toBe(attendu)
    expect(attendu).toBeLessThan(60)
  })
})
