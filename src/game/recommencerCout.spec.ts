import { describe, expect, it } from 'vitest'
import { coutRecommencer } from './recommencerCout'

describe('Recommencer en pleine run (03/12)', () => {
  it('coûte un échantillon de secours tant qu’il en reste un', () => {
    expect(coutRecommencer({ enRun: true, vies: 3 })).toBe('paye')
    expect(coutRecommencer({ enRun: true, vies: 2 })).toBe('paye')
  })
  it('est fermé au dernier échantillon', () => {
    expect(coutRecommencer({ enRun: true, vies: 1 })).toBe('ferme')
  })
  it('reste libre hors run (hub, essai d’éditeur)', () => {
    expect(coutRecommencer({ enRun: false, vies: 1 })).toBe('libre')
  })
})
