import { describe, expect, it } from 'vitest'
import {
  ARC_BOUT_DROIT,
  dansForme,
  FORME_ARC,
  FORME_COIN,
  FORME_DISQUE,
} from '../game/formes'
import { MAT_CHAUD, MAT_SURCHAUFFEUR, MAT_WALL, subtractBox, type ObstacleBox, type SpongeDef } from '../game/level'
import {
  coinsZone,
  dansZone,
  gommerBoite,
  gommerEponge,
  zoneDroite,
  zoneDuTrace,
  zonesPinceau,
  gommerPieces,
  recoller,
  type Zone,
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

describe('gomme — le pinceau (demandé le 05/12 : « une gomme en genre de pinceau avec taille adaptable »)', () => {
  /** Applique un trait à des pièces, zone après zone, comme l'éditeur. */
  const passe = (boxes: ObstacleBox[], zones: Zone[]): ObstacleBox[] =>
    zones.reduce((bs, z) => bs.flatMap((b) => gommerBoite(b, z).morceaux), boxes)

  /** Ce qui est sous le trait disparaît, le reste de la matière demeure. */
  function verifieTrait(avant: ObstacleBox[], zones: Zone[], apres: ObstacleBox[]): void {
    const dans = (x: number, y: number): boolean => zones.some((z) => dansZone(z, x, y))
    const matiere = (bs: ObstacleBox[], x: number, y: number): boolean => bs.some((b) => dansForme(b, x, y))
    const fautes: string[] = []
    for (let x = -60; x <= 560; x += 3.7) {
      for (let y = -60; y <= 360; y += 3.3) {
        // loin des bords (zone et pièces) : le verdict doit être franc
        let net = true
        const ici = [dans(x, y), matiere(avant, x, y)]
        for (let k = 0; k < 8 && net; k++) {
          const a = (k * Math.PI) / 4
          const px = x + 2 * Math.cos(a)
          const py = y + 2 * Math.sin(a)
          if (dans(px, py) !== ici[0] || matiere(avant, px, py) !== ici[1]) net = false
        }
        if (!net) continue
        const reste = matiere(apres, x, y)
        if (ici[0] && reste) fautes.push(`(${x.toFixed(1)}, ${y.toFixed(1)}) sous le trait mais resté`)
        if (!ici[0] && ici[1] && !reste) fautes.push(`(${x.toFixed(1)}, ${y.toFixed(1)}) perdu hors du trait`)
        if (!ici[1] && reste) fautes.push(`(${x.toFixed(1)}, ${y.toFixed(1)}) apparu`)
      }
    }
    expect(fautes.slice(0, 5)).toEqual([])
  }

  it('un simple clic retire un carré de la taille du pinceau', () => {
    const zs = zonesPinceau([{ x: 100, y: 30 }], 40, 0)
    expect(zs.length).toBe(1)
    const b = paroi({ minX: 0, minY: 0, maxX: 300, maxY: 60 })
    const apres = passe([b], zs)
    verifieTrait([b], zs, apres)
    // un carré droit dans une paroi droite : des rectangles, aucun coin
    for (const m of apres) expect(m.forme ?? 0).toBe(0)
  })

  it('un trait horizontal à travers une paroi droite ne laisse que des rectangles', () => {
    const pts = Array.from({ length: 30 }, (_, i) => ({ x: 40 + i * 5, y: 30 + (i % 2) * 0.4 }))
    const zs = zonesPinceau(pts, 24, 0)
    // le tremblé de la main est lissé : un seul segment
    expect(zs.length).toBe(1)
    const b = paroi({ minX: 0, minY: 0, maxX: 300, maxY: 60 })
    const apres = passe([b], zs)
    verifieTrait([b], zs, apres)
    for (const m of apres) expect(m.forme ?? 0).toBe(0)
  })

  it('un trait courbe, à main levée, à travers plusieurs pièces et un arc', () => {
    const pts = Array.from({ length: 80 }, (_, i) => {
      const t = i / 79
      return { x: -20 + t * 520, y: 150 + 110 * Math.sin(t * Math.PI * 1.5) }
    })
    const zs = zonesPinceau(pts, 30, 0)
    expect(zs.length).toBeGreaterThan(2)
    expect(zs.length).toBeLessThan(40)
    const avant = [
      paroi({ minX: 0, minY: 100, maxX: 200, maxY: 160 }),
      paroi({ minX: 250, minY: 0, maxX: 310, maxY: 340, angle: 15 }),
      paroi({ minX: 380, minY: 120, maxX: 520, maxY: 220, forme: FORME_COIN, p0: 2 }),
    ]
    const apres = passe(avant, zs)
    verifieTrait(avant, zs, apres)
  })

  it('la pointe suit l’inclinaison de la gomme', () => {
    const [z] = zonesPinceau([{ x: 0, y: 0 }], 20, 45)
    // un carré de 20 tourné de 45° : ses sommets sont sur les axes
    expect(dansZone(z, 13.5, 0)).toBe(true)
    expect(dansZone(z, 9, 9)).toBe(false)
  })

  it('le pinceau coupe un arc le long de sa courbe', () => {
    const arc = paroi({ minX: 0, minY: -200, maxX: 200, maxY: 200, forme: FORME_ARC, p0: 0.3, p1: 90, p2: ARC_BOUT_DROIT })
    const zs = zonesPinceau([{ x: 120, y: 160 }, { x: 175, y: 70 }], 40, 0)
    const r = zs.reduce((bs, z) => bs.flatMap((b) => gommerBoite(b, z).morceaux), [arc])
    expect(r.length).toBe(2)
    for (const m of r) expect(m.forme).toBe(FORME_ARC)
  })
})

describe('gomme — la découpe économe (05/12 : « 575 / 159 blocs » après quelques coups de pinceau)', () => {
  // un tableau plein, creusé de dix traits de pinceau en courbe
  function scenario(): { boxes: ObstacleBox[]; traits: { x: number; y: number }[][] } {
    const boxes: ObstacleBox[] = [
      { minX: 0, minY: 0, maxX: 1300, maxY: 100, material: 0 },
      { minX: 0, minY: 100, maxX: 600, maxY: 450, material: 0 },
      { minX: 600, minY: 100, maxX: 1300, maxY: 450, material: 0 },
      { minX: 0, minY: 500, maxX: 1300, maxY: 900, material: 0 },
    ]
    let s = 7
    const r = (): number => ((s = (s * 16807) % 2147483647) / 2147483647)
    const traits: { x: number; y: number }[][] = []
    for (let k = 0; k < 10; k++) {
      const x0 = r() * 1300, y0 = r() * 900, x1 = r() * 1300, y1 = r() * 900, b = (r() - 0.5) * 400
      const pts = []
      for (let i = 0; i <= 120; i++) {
        const t = i / 120
        pts.push({ x: x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * b + r() * 2, y: y0 + (y1 - y0) * t + Math.cos(t * Math.PI * 2) * b * 0.3 + r() * 2 })
      }
      traits.push(pts)
    }
    return { boxes, traits }
  }

  it('dix traits dans un tableau plein restent sous 200 blocs (1 620 avec la découpe trait par trait)', () => {
    const { boxes, traits } = scenario()
    let bs = boxes
    const toutes = traits.map((t) => zonesPinceau(t, 48, 0))
    for (const zs of toutes) bs = gommerPieces(bs, zs).restantes
    expect(bs.length).toBeLessThan(200)
    // et la matière est la bonne : rien n'apparaît, presque rien ne se perd
    // (les liserés de moins d'une demi-unité sont balayés)
    let perdus = 0
    let apparus = 0
    let total = 0
    for (let x = 1; x < 1300; x += 6.1) {
      for (let y = 1; y < 900; y += 5.3) {
        const attendu = boxes.some((b) => dansForme(b, x, y)) && !toutes.some((zs) => zs.some((z) => dansZone(z, x, y)))
        const obtenu = bs.some((b) => dansForme(b, x, y))
        total++
        if (attendu && !obtenu) perdus++
        if (!attendu && obtenu) apparus++
      }
    }
    expect(apparus).toBe(0)
    expect(perdus / total).toBeLessThan(0.005)
  })

  it('recoller : un mur émietté en 65 morceaux redevient quelques pièces, à l’identique', () => {
    // un rectangle 600 × 200 découpé en grille 12 × 5, dont la dernière
    // colonne est elle-même coupée en deux coins sur sa diagonale
    const morceaux: ObstacleBox[] = []
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 5; j++) {
        const r = { minX: i * 50, minY: j * 40, maxX: (i + 1) * 50, maxY: (j + 1) * 40 }
        if (i === 11) {
          morceaux.push(paroi({ ...r, forme: FORME_COIN, p0: 0, skin: 1 }), paroi({ ...r, forme: FORME_COIN, p0: 2, skin: 1 }))
        } else morceaux.push(paroi({ ...r, skin: 1 }))
      }
    // une pièce d'une autre matière ne se mêle pas au mur
    morceaux.push({ minX: 100, minY: 300, maxX: 200, maxY: 340, material: 1 })
    const r = recoller(morceaux)
    expect(morceaux.length).toBe(66)
    expect(r.length).toBeLessThanOrEqual(3)
    expect(r.filter((b) => b.material === 1)).toHaveLength(1)
    for (const b of r) if (b.material === MAT_WALL) expect(b.skin).toBe(1)
    for (let x = -10; x < 620; x += 4.7)
      for (let y = -10; y < 360; y += 4.3)
        expect(r.some((b) => dansForme(b, x, y)), `${x},${y}`).toBe(morceaux.some((b) => dansForme(b, x, y)))
  })

  it('recoller : des pièces penchées au même angle se recollent, à angles différents non', () => {
    const a = paroi({ minX: 0, minY: 0, maxX: 100, maxY: 40, angle: 30 })
    // la voisine exacte, le long de l'axe penché
    const dx = 100 * Math.cos(Math.PI / 6)
    const dy = 100 * Math.sin(Math.PI / 6)
    const b = paroi({ minX: dx, minY: dy, maxX: 100 + dx, maxY: 40 + dy, angle: 30 })
    const r = recoller([a, b])
    expect(r).toHaveLength(1)
    expect(r[0].angle).toBeCloseTo(30)
    expect(r[0].maxX - r[0].minX).toBeCloseTo(200)
    const c = paroi({ minX: dx, minY: dy, maxX: 100 + dx, maxY: 40 + dy, angle: 31 })
    expect(recoller([a, c])).toHaveLength(2)
  })

  it('recoller ne touche pas aux formes courbes', () => {
    const disques = [
      paroi({ minX: 0, minY: 0, maxX: 50, maxY: 50, forme: FORME_DISQUE }),
      paroi({ minX: 50, minY: 0, maxX: 100, maxY: 50, forme: FORME_DISQUE }),
    ]
    expect(recoller(disques)).toEqual(disques)
  })

  it('recoller recolle AUSSI le surchauffeur et la chaudière (05/12 : « rien à recoller » devant 214 / 159 blocs)', () => {
    for (const material of [MAT_SURCHAUFFEUR, MAT_CHAUD]) {
      const morceaux = [
        { minX: 0, minY: 0, maxX: 50, maxY: 20, material },
        { minX: 50, minY: 0, maxX: 100, maxY: 20, material },
        { minX: 100, minY: 0, maxX: 150, maxY: 20, material },
      ]
      const r = recoller(morceaux)
      expect(r).toHaveLength(1)
      expect(r[0]).toMatchObject({ minX: 0, maxX: 150, minY: 0, maxY: 20, material })
    }
  })
})

describe('gomme — les traits en diagonale (05/12 : « 214 / 159 blocs » en surchauffeur)', () => {
  // des barres de surchauffeur empilées, six traits en zigzag au pinceau 32
  function zigzags(graine = 3): { boxes: ObstacleBox[]; traits: { x: number; y: number }[][] } {
    const boxes: ObstacleBox[] = []
    const ys = [0, 60, 100, 150, 200, 250, 300, 340, 390, 460]
    for (let i = 0; i + 1 < ys.length; i++) boxes.push({ minX: 0, minY: ys[i], maxX: 640, maxY: ys[i + 1], material: MAT_SURCHAUFFEUR })
    let s = graine
    const r = (): number => ((s = (s * 16807) % 2147483647) / 2147483647)
    const traits: { x: number; y: number }[][] = []
    for (let k = 0; k < 6; k++) {
      const y0 = 60 + k * 60 + r() * 30
      const pts = []
      let x = 20, y = y0
      // zigzag en diagonale, segments de 60-120, pente ±0.3-0.8
      let dir = r() < 0.5 ? 1 : -1
      while (x < 620) {
        const L = 60 + r() * 60
        const p = (0.3 + r() * 0.5) * dir
        const n = Math.round(L / 4)
        for (let i = 0; i < n; i++) {
          x += 4 / Math.hypot(1, p); y += (4 * p) / Math.hypot(1, p)
          pts.push({ x: x + r() * 2, y: y + r() * 2 })
        }
        dir = -dir
      }
      traits.push(pts)
    }
    return { boxes, traits }
  }

  it('six zigzags dans des barres empilées restent sous 160 blocs (324 avant la couverture)', () => {
    const { boxes, traits } = zigzags()
    let bs: ObstacleBox[] = boxes
    const toutes = traits.map((t) => zonesPinceau(t, 32, 0))
    for (const zs of toutes) bs = gommerPieces(bs, zs).restantes
    expect(bs.length).toBeLessThan(160)
    // les pièces se chevauchent, mais la matière est la même : rien
    // n'apparaît, presque rien ne se perd
    let perdus = 0
    let apparus = 0
    let total = 0
    for (let x = 1; x < 640; x += 3.1) {
      for (let y = 1; y < 460; y += 2.9) {
        const attendu = boxes.some((b) => dansForme(b, x, y)) && !toutes.some((zs) => zs.some((z) => dansZone(z, x, y)))
        const obtenu = bs.some((b) => dansForme(b, x, y))
        total++
        if (attendu && !obtenu) perdus++
        if (!attendu && obtenu) apparus++
      }
    }
    expect(apparus).toBe(0)
    expect(perdus / total).toBeLessThan(0.005)
    for (const b of bs) expect(b.material).toBe(MAT_SURCHAUFFEUR)
  })

  it('le bilan compte les pièces d’origine', () => {
    const { boxes, traits } = zigzags()
    const r = gommerPieces(boxes, zonesPinceau(traits[0], 32, 0))
    expect(r.rognees + r.effacees).toBeGreaterThan(0)
    expect(r.rognees + r.effacees + r.epargnees).toBeLessThanOrEqual(boxes.length)
  })
})
