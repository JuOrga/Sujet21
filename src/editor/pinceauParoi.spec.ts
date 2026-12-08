import { describe, expect, it } from 'vitest'
import { dansForme, FORME_DISQUE } from '../game/formes'
import { MAT_CHAUD, MAT_WALL, type ObstacleBox } from '../game/level'
import { accroche, peindreParoi, redresseTrait, sommetCarre, type PointTrait } from './pinceauParoi'

const PAROI: ObstacleBox = { minX: 0, minY: 0, maxX: 0, maxY: 0, material: MAT_WALL }

/** Un trait tremblé : la main suit la courbe à ± `tremble` près. */
function trace(f: (t: number) => [number, number], n: number, tremble = 0, graine = 7): PointTrait[] {
  let s = graine
  const alea = (): number => {
    s = (s * 16807) % 2147483647
    return s / 2147483647 - 0.5
  }
  const out: PointTrait[] = []
  for (let i = 0; i <= n; i++) {
    const [x, y] = f(i / n)
    out.push({ x: x + alea() * 2 * tremble, y: y + alea() * 2 * tremble })
  }
  return out
}

describe('pinceau de parois — le redressement (« les zones à peu près droites doivent ressortir vraiment droites »)', () => {
  it('un trait horizontal tremblé devient un segment horizontal, sur l’unité entière', () => {
    const t = redresseTrait(trace((u) => [100 + 400 * u, 200], 80, 3), 32)
    expect(t).toHaveLength(2)
    expect(t[0].y).toBe(t[1].y)
    for (const p of t) {
      expect(Number.isInteger(p.x)).toBe(true)
      expect(Number.isInteger(p.y)).toBe(true)
    }
  })

  it('une rampe tracée « à peu près » à 45° sort à 45° pile', () => {
    // 41° à la main
    const a = (41 * Math.PI) / 180
    const t = redresseTrait(trace((u) => [300 * u * Math.cos(a), 300 * u * Math.sin(a)], 60, 2), 32)
    expect(t).toHaveLength(2)
    expect(Math.abs(t[1].x - t[0].x)).toBe(Math.abs(t[1].y - t[0].y))
  })

  it('une droite penchée tracée d’une main qui tremble fort reste UNE droite', () => {
    // 63°, tremblement de ± 6 u au pinceau 32 et un crochet au départ : trois planches coudées
    // avant de tendre les coudes presque plats (capture du 05/12)
    const t = redresseTrait(trace((u) => [200 * u, 400 * u], 50, 6, 5), 32)
    expect(t).toHaveLength(2)
  })

  it('un L tracé à main levée garde ses deux branches, droites', () => {
    const pts = [
      ...trace((u) => [400 * u, 0], 40, 2),
      ...trace((u) => [400, 300 * u], 30, 2, 11),
    ]
    const t = redresseTrait(pts, 32)
    expect(t).toHaveLength(3)
    expect(t[0].y).toBe(t[1].y)
    expect(t[1].x).toBe(t[2].x)
  })

  it('une vraie courbe n’est PAS redressée : elle garde plusieurs directions', () => {
    const t = redresseTrait(
      trace((u) => [200 * Math.cos(Math.PI * u), 200 * Math.sin(Math.PI * u)], 120),
      32,
    )
    expect(t.length).toBeGreaterThanOrEqual(5)
  })

  it('un simple clic pose un carré (pointe carrée) ou un disque (pointe ronde)', () => {
    const c = peindreParoi([], [{ x: 50.4, y: 80.6 }], 40, 'carree', PAROI)
    expect(c.boxes).toHaveLength(1)
    expect(c.boxes[0].maxX - c.boxes[0].minX).toBe(40)
    expect(c.boxes[0].maxY - c.boxes[0].minY).toBe(40)
    const r = peindreParoi([], [{ x: 50.4, y: 80.6 }], 40, 'ronde', PAROI)
    expect(r.boxes).toHaveLength(1)
    expect(r.boxes[0].forme).toBe(FORME_DISQUE)
  })
})

/** Le trait tel que la pointe carrée le couvre : les carrés des sommets,
 *  et la bande de largeur `taille` le long de chaque segment. */
function bandeCarree(pts: PointTrait[], taille: number): (x: number, y: number) => boolean {
  const t = redresseTrait(pts, taille)
  const h = taille / 2
  return (x, y) => {
    for (let i = 0; i < t.length; i++)
      if (sommetCarre(t, i) && Math.abs(x - t[i].x) <= h && Math.abs(y - t[i].y) <= h) return true
    for (let i = 0; i + 1 < t.length; i++) {
      const a = t[i]
      const b = t[i + 1]
      const L = Math.hypot(b.x - a.x, b.y - a.y)
      if (L < 1e-9) continue
      const ux = (b.x - a.x) / L
      const uy = (b.y - a.y) / L
      const s = (x - a.x) * ux + (y - a.y) * uy
      const n = -(x - a.x) * uy + (y - a.y) * ux
      // segment droit : la bande déborde des carrés ; oblique : la planche,
      // prolongée d'une demi-pointe là où le sommet n'a pas de carré
      const droit = Math.abs(ux) < 1e-9 || Math.abs(uy) < 1e-9
      const ea = sommetCarre(t, i) ? 0 : h
      const eb = sommetCarre(t, i + 1) ? 0 : h
      if (droit ? s >= -h && s <= L + h && Math.abs(n) <= h : s >= -ea && s <= L + eb && Math.abs(n) <= h) return true
    }
    return false
  }
}

/** Le trait tel que la pointe ronde le couvre : à moins de taille/2 du tracé. */
function bandeRonde(pts: PointTrait[], taille: number): (x: number, y: number) => boolean {
  const t = redresseTrait(pts, taille)
  const h = taille / 2
  return (x, y) => {
    if (t.length === 1) return Math.hypot(x - t[0].x, y - t[0].y) <= h
    for (let i = 0; i + 1 < t.length; i++) {
      const a = t[i]
      const b = t[i + 1]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)))
      if (Math.hypot(x - a.x - k * dx, y - a.y - k * dy) <= h) return true
    }
    return false
  }
}

/** La matière peinte couvre-t-elle exactement le trait ? On sonde une
 *  grille : un point franchement dans le trait doit être dans une pièce, un
 *  point franchement hors du trait dans aucune. */
function fidele(
  boxes: ObstacleBox[],
  dedansT: (x: number, y: number) => boolean,
  pas = 3,
  marge = 0.8,
): { manque: number; deborde: number } {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const b of boxes) {
    const r = Math.max(b.maxX - b.minX, b.maxY - b.minY)
    x0 = Math.min(x0, (b.minX + b.maxX) / 2 - r)
    x1 = Math.max(x1, (b.minX + b.maxX) / 2 + r)
    y0 = Math.min(y0, (b.minY + b.maxY) / 2 - r)
    y1 = Math.max(y1, (b.minY + b.maxY) / 2 + r)
  }
  let manque = 0
  let deborde = 0
  const dedansB = (x: number, y: number): boolean => boxes.some((b) => dansForme(b, x, y))
  for (let x = x0; x <= x1; x += pas)
    for (let y = y0; y <= y1; y += pas) {
      // loin des bords seulement (à un cheveu près, la sonde hésite)
      const t = dedansT(x, y)
      let franc = true
      for (const [dx, dy] of [
        [marge, 0],
        [-marge, 0],
        [0, marge],
        [0, -marge],
      ])
        if (dedansT(x + dx, y + dy) !== t) franc = false
      if (!franc) continue
      const b = dedansB(x, y)
      if (t && !b) manque++
      if (!t && b) deborde++
    }
  return { manque, deborde }
}

const vague = trace((u) => [600 * u, 120 * Math.sin(u * Math.PI * 2)], 150, 1.5)
const cercle = trace((u) => [400 + 220 * Math.cos(2 * Math.PI * u), 400 + 220 * Math.sin(2 * Math.PI * u)], 200, 1.5)
const rampe = trace((u) => [300 * u, 300 * u], 60, 2)

describe('pinceau de parois — peu de blocs (la limite des 159), fidèle au trait', () => {
  it('un trait horizontal tremblé donne UN rectangle', () => {
    const r = peindreParoi([], trace((u) => [100 + 400 * u, 200], 80, 3), 32, 'carree', PAROI)
    expect(r.boxes).toHaveLength(1)
    expect(r.boxes[0].forme).toBeUndefined()
    expect(r.boxes[0].angle).toBeUndefined()
  })

  it('un L à main levée, pointe carrée : deux blocs au plus, angle droit net', () => {
    const pts = [...trace((u) => [400 * u, 0], 40, 2), ...trace((u) => [400, 300 * u], 30, 2, 11)]
    const r = peindreParoi([], pts, 32, 'carree', PAROI)
    expect(r.apres).toBeLessThanOrEqual(2)
    const f = fidele(r.boxes, bandeCarree(pts, 32))
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('une rampe à 45°, pointe carrée : une planche inclinée, pas un escalier', () => {
    const r = peindreParoi([], rampe, 32, 'carree', PAROI)
    // mesuré : 20 rectangles et coins en escalier avant la planche ; une
    // seule planche, sans carrés droits qui dépassent à ses bouts
    expect(r.apres).toBe(1)
    expect(r.boxes.some((b) => b.angle === 45)).toBe(true)
    const f = fidele(r.boxes, bandeCarree(rampe, 32))
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('une forme libre (une vague), pointe ronde : moins d’un bloc par segment, fidèle', () => {
    const r = peindreParoi([], vague, 32, 'ronde', PAROI)
    // le trait économe (08/12) : les courbes en arcs d'anneau, moins de
    // blocs qu'une capsule par segment
    expect(r.apres).toBeLessThan(redresseTrait(vague, 32).length - 1)
    // les arcs suivent la courbe là où la référence suit les cordes du trait
    // simplifié : l'écart permis est la flèche de ces cordes (un quart de
    // pointe en Normal), au-delà rien ne doit manquer ni déborder
    const f = fidele(r.boxes, bandeRonde(vague, 32), 3, 32 / 4 + 1)
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('un cercle à main levée, pointe ronde : se ferme, sans trou ni débord', () => {
    // redressement Aucun : la main telle quelle (en Normal, le redressement
    // ramène d'abord des segments à 45°, et le cercle n'est plus rond)
    const r = peindreParoi([], cercle, 48, 'ronde', PAROI, undefined, { force: 'aucun' })
    // le trait économe (08/12) dit la courbe en arcs d'anneau : 3 blocs
    // mesurés
    expect(r.apres).toBeLessThanOrEqual(6)
    // … et ces arcs suivent le CERCLE tracé (rayon 220, tremblement de 1,5)
    // plutôt que les cordes du trait simplifié : on juge contre l'anneau
    // vrai, à l'épaisseur du tremblement près
    const anneau = (x: number, y: number): boolean => Math.abs(Math.hypot(x - 400, y - 400) - 220) <= 24
    const f = fidele(r.boxes, anneau, 3, 3)
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('la même vague en pointe carrée reste raisonnable', () => {
    const r = peindreParoi([], vague, 32, 'carree', PAROI)
    expect(r.apres).toBeLessThanOrEqual(30)
    const f = fidele(r.boxes, bandeCarree(vague, 32))
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('peindre le long d’un mur de même matière l’épaissit : un seul bloc', () => {
    const mur: ObstacleBox = { minX: 0, minY: 0, maxX: 400, maxY: 40, material: MAT_WALL }
    const r = peindreParoi([mur], trace((u) => [400 * u, 50], 40, 2), 24, 'carree', PAROI)
    expect(r.fondues).toBe(1)
    expect(r.apres).toBeLessThanOrEqual(2)
  })

  it('une autre matière ne se fond pas : le trait passe par-dessus', () => {
    const chaud: ObstacleBox = { minX: 0, minY: 0, maxX: 400, maxY: 40, material: MAT_CHAUD }
    const r = peindreParoi([chaud], trace((u) => [200, -100 + 200 * u], 20), 24, 'carree', PAROI)
    expect(r.fondues).toBe(0)
    expect(r.boxes[0]).toBe(chaud)
    expect(r.apres).toBe(2)
  })

  it('la peinture ne déborde pas de la cuve', () => {
    const r = peindreParoi([], trace((u) => [-100 + 300 * u, 50], 20), 40, 'carree', PAROI, {
      minX: 0,
      minY: 0,
      maxX: 1000,
      maxY: 1000,
    })
    expect(r.boxes).toHaveLength(1)
    expect(r.boxes[0].minX).toBeGreaterThanOrEqual(0)
  })
})

describe('pinceau de parois — la force du redressement (demandée le 05/12)', () => {
  // 41° à la main, un peu tremblé
  const a = (41 * Math.PI) / 180
  const rampe41 = trace((u) => [300 * u * Math.cos(a), 300 * u * Math.sin(a)], 60, 2)

  it('aucun : le trait garde son angle, rien n’est ramené à 45°', () => {
    const t = redresseTrait(rampe41, 32, { force: 'aucun' })
    const d = t[t.length - 1]
    expect(Math.abs(d.x - t[0].x)).not.toBe(Math.abs(d.y - t[0].y))
  })

  it('doux : 41° reste 41° (l’écart dépasse 4°) ; normal et fort le ramènent à 45°', () => {
    const doux = redresseTrait(rampe41, 32, { force: 'doux' })
    const fin = doux[doux.length - 1]
    expect(Math.abs(fin.x - doux[0].x)).not.toBe(Math.abs(fin.y - doux[0].y))
    for (const force of ['normal', 'fort'] as const) {
      const t = redresseTrait(rampe41, 32, { force })
      expect(t).toHaveLength(2)
      expect(Math.abs(t[1].x - t[0].x)).toBe(Math.abs(t[1].y - t[0].y))
    }
  })

  it('plus la force est grande, moins le trait a de sommets (donc de blocs)', () => {
    const vague = trace((u) => [600 * u, 120 * Math.sin(u * Math.PI * 2)], 150, 1.5)
    const n = (['aucun', 'doux', 'normal', 'fort'] as const).map((force) => redresseTrait(vague, 32, { force }).length)
    for (let i = 1; i < n.length; i++) expect(n[i]).toBeLessThanOrEqual(n[i - 1])
    expect(n[0]).toBeGreaterThan(n[3])
  })
})

describe('pinceau de parois — l’accroche magnétique (demandée le 05/12)', () => {
  const mur: ObstacleBox = { minX: 0, minY: 0, maxX: 200, maxY: 40, material: MAT_WALL }

  it('près du début du trait, l’accroche referme la boucle', () => {
    const a = accroche({ x: 105, y: 297 }, [mur], 16, { x: 100, y: 300 })
    expect(a).toEqual({ x: 100, y: 300, sorte: 'debut' })
  })

  it('près d’un angle de mur : le sommet passe avant le bord', () => {
    const a = accroche({ x: 196, y: 48 }, [mur], 16)
    expect(a).toEqual({ x: 200, y: 40, sorte: 'sommet' })
  })

  it('le long d’un mur : le bout se pose sur le bord', () => {
    const a = accroche({ x: 100, y: 50 }, [mur], 16)
    expect(a).toEqual({ x: 100, y: 40, sorte: 'bord' })
  })

  it('le bout d’un trait rond déjà peint est une accroche', () => {
    const r = peindreParoi([], [{ x: 0, y: 300 }, { x: 200, y: 300 }], 32, 'ronde', PAROI)
    const a = accroche({ x: 206, y: 305 }, r.boxes, 16)
    expect(a?.sorte).toBe('sommet')
    expect(a?.x).toBeCloseTo(200, 6)
    expect(a?.y).toBeCloseTo(300, 6)
  })

  it('trop loin : aucune accroche', () => {
    expect(accroche({ x: 100, y: 120 }, [mur], 16)).toBeNull()
  })

  it('un trait accroché finit EXACTEMENT sur la cible, même redressé', () => {
    // un trait presque horizontal qui finit sur le bord haut du mur, en biais
    const pts = trace((u) => [300 - 200 * u, 140 - 98 * u], 40, 1)
    const fin = { x: 100, y: 40 }
    const t = redresseTrait(pts, 32, { fin })
    expect(t[t.length - 1]).toEqual(fin)
    for (const pointe of ['carree', 'ronde'] as const) {
      const r = peindreParoi([mur], pts, 32, pointe, PAROI, undefined, { fin })
      // la paroi peinte TOUCHE le mur : la matière neuve couvre le bord visé
      const neuves = r.boxes.filter((b) => b !== mur)
      expect(neuves.some((b) => dansForme(b, 100, 41)), pointe).toBe(true)
    }
  })

  it('une boucle accrochée à son début se referme sans interstice', () => {
    const cercle = trace((u) => [220 * Math.cos(2 * Math.PI * u * 0.97), 220 * Math.sin(2 * Math.PI * u * 0.97)], 120, 1)
    const debut = { x: Math.round(cercle[0].x), y: Math.round(cercle[0].y) }
    const t = redresseTrait(cercle, 32, { debut, fin: debut })
    expect(t[0]).toEqual(debut)
    expect(t[t.length - 1]).toEqual(debut)
  })
})
