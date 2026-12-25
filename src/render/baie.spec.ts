import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { DEPART_REFLET, PAS_REFLET, REFLET_BAIE_GLSL, refletBaie } from './baie'

const source = readFileSync(fileURLToPath(new URL('./renderer.ts', import.meta.url)), 'utf8')

/** Combien de reflets distincts on compte en traversant la baie. */
function bandes(etendue: number, temps: number): number {
  let n = 0
  let dedans = false
  for (let s = 0; s <= etendue; s += 2) {
    const allume = refletBaie(s, etendue, temps) > 0.02
    if (allume && !dedans) n++
    dedans = allume
  }
  return n
}

describe('le reflet d’une baie vitrée', () => {
  it('jamais deux reflets à la fois, du hublot à la salle entière', () => {
    for (const etendue of [120, 400, 900, 2000, 4500, 8050]) {
      for (let t = 0; t < 900; t += 7) expect(bandes(etendue, t)).toBeLessThanOrEqual(1)
    }
  })

  it('un hublot garde le balayage qu’il avait', () => {
    // l'ancien dessin, à son décalage de phase près (le reflet part du tiers de la baie)
    const ancien = (s: number, t: number) => {
      const x = Math.min(1, Math.max(0, (0.5 + 0.5 * Math.cos(s * 0.016 - t * 0.22) - 0.88) / 0.115))
      return x * x * (3 - 2 * x)
    }
    for (const t of [0, 5, 13]) {
      for (let s = 0; s < 290; s += 5) expect(refletBaie(s, 290, t)).toBeCloseTo(ancien(s - 290 * DEPART_REFLET, t), 2)
    }
  })

  it('sur une grande baie, il est plus large et plus pâle', () => {
    let creteGrande = 0
    let largeur = 0
    for (let s = 0; s < 8050; s += 2) {
      const e = refletBaie(s, 8050, 300)
      creteGrande = Math.max(creteGrande, e)
      if (e > 0.02) largeur += 2
    }
    expect(creteGrande).toBeLessThan(0.6)
    expect(largeur).toBeGreaterThan(PAS_REFLET)
  })

  it('à l’ouverture, le reflet est déjà sur le verre', () => {
    for (const etendue of [400, 2000, 8050]) expect(bandes(etendue, 0)).toBe(1)
  })

  it('le shader se sert de cette règle, et plus de la bande répétée', () => {
    expect(source).toContain('${REFLET_BAIE_GLSL}')
    expect(source).toContain('refletBaie(')
    expect(source).not.toContain('(world.x + world.y) * 0.016')
    expect(REFLET_BAIE_GLSL).toContain('float refletBaie(')
  })

  it('toute baie reflète le corps, et celles du jeu les lampes — sauf derrière ce qui se dresse devant', () => {
    // le verre est retenu pour les DEUX habillages : au sortir du if, pas dedans
    expect(source).toMatch(/vitreLampes = max\(vitreLampes, verre\);\s+\}\s+vitreBaie = max\(vitreBaie, verre\);/)
    // une paroi, un sas ou un trou posés sur la baie cachent son reflet
    const i = source.indexOf('vitreBaie *= smoothstep(-edgeW, 0.0, dCouv)')
    const j = source.indexOf('refletLampes(world)')
    const k = source.indexOf('refletCorps(world)')
    expect(i).toBeGreaterThan(-1)
    expect(j).toBeGreaterThan(i)
    expect(k).toBeGreaterThan(i)
    expect(source).toContain('vitreBaie *= 1.0 - aMask')
    expect(source).toContain('vitreBaie *= 1.0 - fill')
  })
})
