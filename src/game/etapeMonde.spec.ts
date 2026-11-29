import { describe, expect, it } from 'vitest'
import { CLE_FINS } from './fins'
import { compteursFins, coteFinal, etapeMonde, lisEtapeApercu } from './etapeMonde'

describe('les étapes du monde (bible §6)', () => {
  it('suit le plus haut des deux compteurs, pas leur somme', () => {
    expect(etapeMonde({ devoir: 0, liberte: 0 })).toBe(1)
    expect(etapeMonde({ devoir: 1, liberte: 0 })).toBe(2)
    expect(etapeMonde({ devoir: 0, liberte: 2 })).toBe(3)
    expect(etapeMonde({ devoir: 3, liberte: 1 })).toBe(4)
    // l'exemple du concepteur : 2 contre 1, puis une fin liberté (2 contre 2)
    expect(etapeMonde({ devoir: 2, liberte: 1 })).toBe(3)
    expect(etapeMonde({ devoir: 2, liberte: 2 })).toBe(3)
  })

  it('ne saute pas au bout sur une sauvegarde abîmée', () => {
    expect(etapeMonde({ devoir: Number.NaN, liberte: -4 })).toBe(1)
    expect(etapeMonde({ devoir: 99, liberte: 0 })).toBe(4)
    expect(etapeMonde({ devoir: 1.9, liberte: 0 })).toBe(2)
  })

  it('suit les fins sauvegardées (fins.ts), et reste à l’étape 1 sans sauvegarde', () => {
    const memoire = new Map<string, string>()
    const stockage = {
      getItem: (k: string) => memoire.get(k) ?? null,
      setItem: (k: string, v: string) => void memoire.set(k, v),
      removeItem: (k: string) => void memoire.delete(k),
    }
    expect(etapeMonde(compteursFins(stockage))).toBe(1)
    memoire.set(CLE_FINS, JSON.stringify({ devoir: 2, liberte: 1 }))
    expect(etapeMonde(compteursFins(stockage))).toBe(3)
    memoire.set(CLE_FINS, '{abîmée')
    expect(etapeMonde(compteursFins(stockage))).toBe(1)
    expect(etapeMonde(compteursFins(null))).toBe(1)
  })

  it('dit le côté de la fin finale, et seulement à l’endgame', () => {
    expect(coteFinal({ devoir: 2, liberte: 2 })).toBeNull()
    expect(coteFinal({ devoir: 3, liberte: 1 })).toBe('devoir')
    expect(coteFinal({ devoir: 0, liberte: 3 })).toBe('liberte')
    expect(coteFinal({ devoir: 3, liberte: 3 })).toBe('devoir')
    expect(coteFinal({ devoir: 3, liberte: 3 }, 'liberte')).toBe('liberte')
  })

  it('lit la prévisualisation dans l’adresse', () => {
    expect(lisEtapeApercu('')).toBeNull()
    expect(lisEtapeApercu('?etape=2')).toEqual({ etape: 2, cote: null })
    expect(lisEtapeApercu('?tableau=3&etape=3')).toEqual({ etape: 3, cote: null })
    expect(lisEtapeApercu('?etape=4')).toEqual({ etape: 4, cote: 'devoir' })
    expect(lisEtapeApercu('?etape=4d')).toEqual({ etape: 4, cote: 'devoir' })
    expect(lisEtapeApercu('?etape=4L')).toEqual({ etape: 4, cote: 'liberte' })
    for (const faux of ['?etape=0', '?etape=5', '?etape=2l', '?etape=deux', '?etape='])
      expect(lisEtapeApercu(faux)).toBeNull()
  })
})
