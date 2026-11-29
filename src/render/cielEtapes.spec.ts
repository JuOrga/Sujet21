import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TERRE_NEUTRE, cadreNebuleuse, cielDeLEtape, terreDeLEtape } from './cielEtapes'

describe('les quatre ciels (bible §6)', () => {
  it('la nébuleuse approche : plus grande et plus vive à chaque étape', () => {
    const [a, b, c] = [1, 2, 3].map((e) => cielDeLEtape(e as 1 | 2 | 3, null))
    expect(a.nebTaille).toBeLessThan(b.nebTaille)
    expect(b.nebTaille).toBeLessThan(c.nebTaille)
    expect(a.nebForce).toBeLessThanOrEqual(b.nebForce)
    expect(b.nebForce).toBeLessThanOrEqual(c.nebForce)
  })

  it('une image par étape, et chacune existe dans public/', () => {
    const urls = [1, 2, 3].map((e) => cielDeLEtape(e as 1 | 2 | 3, null).nebuleuse)
    expect(new Set(urls).size).toBe(3)
    for (const u of urls) expect(existsSync(`public${u}`)).toBe(true)
  })

  it('l’endgame n’a plus de nébuleuse, et le shader ne paie rien', () => {
    for (const cote of ['devoir', 'liberte'] as const) {
      const c = cielDeLEtape(4, cote)
      expect(c.nebuleuse).toBeNull()
      expect([...cadreNebuleuse(c, 1920, 1080)]).toEqual([0, 0, 0, 0])
    }
  })

  it('après la devoir, la Terre d’aujourd’hui ; après la liberté, sans atmosphère (si distinct)', () => {
    expect([...terreDeLEtape(cielDeLEtape(4, 'devoir'))]).toEqual(TERRE_NEUTRE)
    const libre = cielDeLEtape(4, 'liberte', true)
    expect(libre.atmosphere).toBe(0)
    expect(libre.villes).toBe(0)
    // un seul ciel d'endgame : la liberté rend la Terre de la devoir
    expect(cielDeLEtape(4, 'liberte', false)).toEqual(cielDeLEtape(4, 'devoir'))
  })

  it('cadre la nébuleuse en px CSS, y vers le haut, à la grande dimension de l’écran', () => {
    const c = cielDeLEtape(2, null)
    const f = cadreNebuleuse(c, 1600, 900)
    expect(f[0]).toBeCloseTo(c.nebX * 1600)
    expect(f[1]).toBeCloseTo(c.nebY * 900)
    expect(1 / f[2]).toBeCloseTo(c.nebTaille * 1600, 3)
    expect(f[3]).toBeCloseTo(c.nebForce)
    // en portrait, la grande dimension est la hauteur
    expect(1 / cadreNebuleuse(c, 900, 1600)[2]).toBeCloseTo(c.nebTaille * 1600, 3)
  })
})
