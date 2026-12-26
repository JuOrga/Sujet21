import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { apresPerte, CLE_PERTE, PERTES_RAPPROCHEES_MS } from './perteContexte'

function memoire() {
  const m = new Map<string, string>()
  return () => ({
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  })
}

describe('La perte du contexte graphique', () => {
  it('recharge à la première, s’arrête à la seconde si elle suit de près', () => {
    const m = memoire()
    expect(apresPerte(1_000_000, m)).toBe('recharger')
    expect(apresPerte(1_000_000 + PERTES_RAPPROCHEES_MS - 1, m)).toBe('arreter')
  })

  it('recharge encore quand les pertes sont éloignées (deux mises en veille)', () => {
    const m = memoire()
    expect(apresPerte(1_000_000, m)).toBe('recharger')
    expect(apresPerte(1_000_000 + PERTES_RAPPROCHEES_MS, m)).toBe('recharger')
  })

  it('recharge quand le stockage est refusé', () => {
    expect(
      apresPerte(1, () => {
        throw new Error('refusé')
      }),
    ).toBe('recharger')
  })

  it('la garde d’index.html relit la même clé', () => {
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf-8')
    expect(html).toContain(`sessionStorage.getItem('${CLE_PERTE}')`)
  })
})
