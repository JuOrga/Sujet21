import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  FLAQUE_FORCE,
  PLANCHER_LARGE_SOL,
  PLANCHER_LARGE_TOIT,
  RETOMBEE_GLSL,
  porteLampe,
  rayonFlaque,
  retombeeSol,
  retombeeToit,
} from './retombee'

// LA RETOMBÉE D'UNE LAMPE, LARGE OU LOCALE (04/12 : « j'aimerais un moyen de
// faire des lumières très locales, là il y a toujours énormément de
// dispersion »). Une lampe LARGE garde la formule de toujours — les tableaux
// existants ne changent pas d'un texel ; une lampe LOCALE s'éteint à sa
// portée. Le shader ne tourne pas sous vitest : la règle pure est testée, la
// SOURCE lue.
const source = readFileSync(fileURLToPath(new URL('./renderer.ts', import.meta.url)), 'utf8')
const compose = source.slice(source.indexOf('const COMPOSE_FS = `'), source.indexOf('const LIGHT_FS = `'))
const cuiseur = source.slice(source.indexOf('const LIGHT_FS = `'), source.indexOf('const SPONGE_VS = `'))

const lisse = (a: number, b: number, x: number): number => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}

describe('une lampe large éclaire comme avant', () => {
  it('au sol : la formule du cuiseur d’avant, à l’identique', () => {
    for (const portee of [200, 900, 1736])
      for (const hL of [80, 420, 2000])
        for (let dn = 0; dn <= 3000; dn += 37) {
          const avant = 1 - 0.55 * lisse(0, portee, dn) + 0.85 * Math.pow(Math.max(0, 1 - dn / (hL * 0.55 + 60)), 1.6)
          expect(retombeeSol(dn, portee, hL, false)).toBeCloseTo(avant, 12)
        }
  })

  it('sur un toit : la formule d’avant, à l’identique', () => {
    for (const portee of [200, 900, 1736])
      for (const hRel of [0, 280, 1860])
        for (let dn = 0; dn <= 3000; dn += 37) {
          const avant = 1 - 0.72 * lisse(0, portee, dn) + 0.85 * Math.pow(Math.max(0, 1 - dn / (hRel * 0.55 + 60)), 1.6)
          expect(retombeeToit(dn, portee, hRel, false)).toBeCloseTo(avant, 12)
        }
  })

  it('elle porte loin : au-delà de sa portée il en reste le plancher, partout', () => {
    expect(retombeeSol(5000, 300, 110, false)).toBeCloseTo(PLANCHER_LARGE_SOL, 12)
    expect(retombeeToit(5000, 300, 110, false)).toBeCloseTo(PLANCHER_LARGE_TOIT, 12)
  })
})

describe('une lampe locale s’éteint à sa portée', () => {
  it('plus rien à la portée ni au-delà, au sol comme sur les toits', () => {
    // la balise du signalement : portée 200, hauteur 110
    for (const [portee, h] of [[200, 110], [40, 80], [120, 420], [600, 2000]] as const)
      for (const dn of [portee, portee * 1.01, portee * 3, 1e5]) {
        expect(retombeeSol(dn, portee, h, true)).toBe(0)
        expect(retombeeToit(dn, portee, h, true)).toBe(0)
      }
  })

  it('pleine au pied, puis elle baisse sans remonter jusqu’à zéro', () => {
    for (const [portee, h] of [[200, 110], [40, 80], [120, 420]] as const) {
      expect(retombeeSol(0, portee, h, true)).toBeCloseTo(1 + FLAQUE_FORCE, 12)
      let avant = Infinity
      for (let dn = 0; dn <= portee; dn += portee / 64) {
        const f = retombeeSol(dn, portee, h, true)
        expect(f).toBeLessThanOrEqual(avant + 1e-12)
        avant = f
      }
    }
  })

  it('sa flaque ne déborde pas d’elle : une lampe haute de petite portée garde une petite tache', () => {
    // la flaque suit la HAUTEUR (un cône) : à 2000 u de haut elle ferait
    // 1160 u de rayon, bien plus que la portée demandée
    expect(rayonFlaque(2000, 120, false)).toBeCloseTo(1160, 9)
    expect(rayonFlaque(2000, 120, true)).toBeCloseTo(72, 9)
    expect(rayonFlaque(2000, 120, true)).toBeLessThan(120)
    // basse, la flaque est déjà plus petite que la portée : inchangée
    expect(rayonFlaque(110, 600, true)).toBe(rayonFlaque(110, 600, false))
  })

  it('porteLampe : 1 au pied dans les deux diffusions, puis le plancher ou zéro', () => {
    expect(porteLampe(0, 500, false)).toBe(1)
    expect(porteLampe(0, 500, true)).toBe(1)
    expect(porteLampe(500, 500, false)).toBeCloseTo(PLANCHER_LARGE_SOL, 12)
    expect(porteLampe(500, 500, true)).toBe(0)
    // à mi-portée, la locale a perdu la moitié, la large un peu plus du quart
    expect(porteLampe(250, 500, true)).toBeCloseTo(0.5, 12)
    expect(porteLampe(250, 500, false)).toBeCloseTo(1 - (1 - PLANCHER_LARGE_SOL) / 2, 12)
  })
})

describe('les deux shaders lisent la même règle', () => {
  it('les jumeaux GLSL portent les constantes du module', () => {
    expect(RETOMBEE_GLSL).toContain('float porteLampe(float dn, float portee, float locale, float plancher)')
    expect(RETOMBEE_GLSL).toContain(
      'return 1.0 - mix(1.0 - plancher, 1.0, step(0.5, locale)) * smoothstep(0.0, max(portee, 1e-3), dn);',
    )
    expect(RETOMBEE_GLSL).toContain('return locale > 0.5 ? min(r, 0.6 * portee) : r;')
    expect(RETOMBEE_GLSL).toContain(`porteLampe(dn, portee, locale, ${PLANCHER_LARGE_SOL}) + ${FLAQUE_FORCE} * flaque`)
    expect(RETOMBEE_GLSL).toContain(`porteLampe(dn, portee, locale, ${PLANCHER_LARGE_TOIT}) + ${FLAQUE_FORCE} * flaque`)
  })

  it('la composition et le cuiseur l’interpolent, et lui donnent la diffusion de chaque lampe', () => {
    for (const fs of [compose, cuiseur]) expect(fs).toContain('${RETOMBEE_TOIT_GLSL}')
    expect(cuiseur).toContain('retombeeSol(distN, uLampes[li].w, hL, uLampesFix[li].x)')
    expect(cuiseur).toContain('retombeeToit(max(distN, 1.0), uLampes[li].w, hRelT, uLampesFix[li].x)')
    expect(compose).toContain('retombeeToit(dn, uLampes[li].w, hRel, uLampesFix[li].x)')
    // la direction dominante : une lampe locale ne tourne pas vers elle les
    // chanfreins de l'autre bout de la salle
    expect(compose).toContain(`porteLampe(dn, uLampes[li].w, uLampesFix[li].x, ${PLANCHER_LARGE_SOL})`)
  })

  it('la diffusion voyage jusqu’aux shaders, et entre dans la clé de cuisson', () => {
    expect(source).toContain('locale: l.locale === true,')
    expect(source).toMatch(/this\.lampFixScratch\[i \* 4\] = lampes\[i\]\.locale \? 1 : 0/)
    // sans elle dans la clé, basculer une lampe en locale à l'éditeur
    // laissait la carte d'avant à l'écran
    expect(source).toContain('`,${l.bandeau ? 1 : 0},${l.demiLong},${l.angleRad},${l.locale ? 1 : 0}`')
  })
})
