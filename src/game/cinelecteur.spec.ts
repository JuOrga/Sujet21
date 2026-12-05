import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LecteurCinematique, type SonsCine } from './cinelecteur'
import { plancheVierge, type CinematiqueDef } from './cinematique'

// Le lecteur vit dans le DOM, les tests tournent sous node : un faux
// élément suffit — le lecteur n'en lit que des noms de classes, une source
// d'image et des écouteurs. On suit la planche affichée par la source de
// son image.
class FauxEl {
  className = ''
  textContent = ''
  src = ''
  hidden = true
  offsetWidth = 0
  style = { setProperty: (): void => {} }
  classList = { add: (): void => {}, remove: (): void => {}, toggle: (): void => {} }
  readonly enfants = new Map<string, FauxEl>()
  set innerHTML(_html: string) {}
  querySelector(sel: string): FauxEl {
    let e = this.enfants.get(sel)
    if (!e) this.enfants.set(sel, (e = new FauxEl()))
    return e
  }
  addEventListener(): void {}
}

let touches: ((e: unknown) => void)[] = []
beforeEach(() => {
  // la montre du lecteur est performance.now() : elle aussi doit être factice
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance'],
  })
  touches = []
  const g = globalThis as Record<string, unknown>
  g.window = {
    setTimeout: (f: () => void, ms: number) => setTimeout(f, ms),
    clearTimeout: (id: number) => clearTimeout(id),
    addEventListener: (type: string, f: (e: unknown) => void) => {
      if (type === 'keydown') touches.push(f)
    },
    removeEventListener: (type: string, f: (e: unknown) => void) => {
      if (type === 'keydown') touches = touches.filter((t) => t !== f)
    },
  }
  g.Image = class {
    src = ''
  }
})
afterEach(() => {
  vi.useRealTimers()
})

function cine(durees: number[], chanson = true): CinematiqueDef {
  return {
    code: 'T',
    titre: 'T',
    ...(chanson ? { chanson: 'a-harmonic-minor' as const } : {}),
    planches: durees.map((duree, i) => ({ ...plancheVierge(), image: `/p${i}.webp`, duree })),
  }
}

/** Une chanson dont le test tient l'horloge ; `null` : elle ne joue pas. */
function sonsAvec(joue: boolean | 'jamais'): {
  sons: SonsCine
  horloge: { t: number }
  appels: { nom: string | null; depuis: number }[]
} {
  const horloge = { t: 0 }
  const appels: { nom: string | null; depuis: number }[] = []
  const sons: SonsCine = {
    bruitage: () => {},
    ponctuation: () => {},
    piste: () => {},
    chanson: (nom, depuis) => {
      appels.push({ nom, depuis: nom ? depuis() : 0 })
      if (joue === 'jamais') return new Promise(() => {})
      if (!nom || !joue) return Promise.resolve(null)
      horloge.t = depuis()
      return Promise.resolve(() => horloge.t)
    },
  }
  return { sons, horloge, appels }
}

const affichee = (root: FauxEl): string => root.querySelector('.cn-img').src

describe('le lecteur monté sur une chanson', () => {
  it('chaque planche finit à l’instant du morceau, pas à la montre', async () => {
    const root = new FauxEl()
    const { sons, horloge } = sonsAvec(true)
    const lecteur = new LecteurCinematique(root as unknown as HTMLElement, sons)
    void lecteur.joue(cine([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(0)
    expect(affichee(root)).toBe('/p0.webp')
    // la page est cachée : le son est suspendu, son horloge ne bouge pas —
    // la planche l'attend au lieu de filer sans elle
    await vi.advanceTimersByTimeAsync(5000)
    expect(affichee(root)).toBe('/p0.webp')
    // le son reprend et atteint la fin de la planche 0 (2 s)
    horloge.t = 2
    await vi.advanceTimersByTimeAsync(2000)
    expect(affichee(root)).toBe('/p1.webp')
    // la planche 1 finit à 2 + 3 = 5 s du morceau : visée 3 s plus tard ;
    // si la chanson a pris du retard, la planche le rattrape avec elle
    horloge.t = 4.9
    await vi.advanceTimersByTimeAsync(3000)
    expect(affichee(root)).toBe('/p1.webp')
    horloge.t = 5
    await vi.advanceTimersByTimeAsync(100)
    expect(affichee(root)).toBe('/p2.webp')
  })

  it('un toucher passe à la planche suivante ET y reprend la chanson', async () => {
    const root = new FauxEl()
    const { sons, horloge, appels } = sonsAvec(true)
    const lecteur = new LecteurCinematique(root as unknown as HTMLElement, sons)
    void lecteur.joue(cine([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(0)
    horloge.t = 0.5
    for (const t of touches) t({ key: ' ', preventDefault: () => {} })
    await vi.advanceTimersByTimeAsync(0)
    expect(affichee(root)).toBe('/p1.webp')
    // relancée là où la planche 1 commence : 2 s du morceau
    expect(appels.at(-1)).toEqual({ nom: 'a-harmonic-minor', depuis: 2 })
    expect(horloge.t).toBe(2)
  })

  it('sans chanson (son coupé), les planches tombent aux mêmes instants, à la montre', async () => {
    const root = new FauxEl()
    const { sons } = sonsAvec(false)
    const lecteur = new LecteurCinematique(root as unknown as HTMLElement, sons)
    void lecteur.joue(cine([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(0)
    expect(affichee(root)).toBe('/p0.webp')
    await vi.advanceTimersByTimeAsync(1990)
    expect(affichee(root)).toBe('/p0.webp')
    await vi.advanceTimersByTimeAsync(20)
    expect(affichee(root)).toBe('/p1.webp')
  })

  it('attend la chanson sur le noir, mais pas plus de 2,5 s', async () => {
    const root = new FauxEl()
    const { sons } = sonsAvec('jamais')
    const lecteur = new LecteurCinematique(root as unknown as HTMLElement, sons)
    void lecteur.joue(cine([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(2400)
    expect(affichee(root)).toBe('')
    await vi.advanceTimersByTimeAsync(200)
    expect(affichee(root)).toBe('/p0.webp')
  })

  it('arrête la chanson quand on passe la cinématique', async () => {
    const root = new FauxEl()
    const { sons, appels } = sonsAvec(true)
    const lecteur = new LecteurCinematique(root as unknown as HTMLElement, sons)
    const fin = lecteur.joue(cine([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(0)
    for (const t of touches)
      t({ key: 'Escape', preventDefault: () => {}, stopImmediatePropagation: () => {} })
    await fin
    expect(appels.at(-1)?.nom).toBeNull()
  })

  it('une cinématique sans chanson ne la demande jamais', async () => {
    const root = new FauxEl()
    const { sons, appels } = sonsAvec(true)
    const lecteur = new LecteurCinematique(root as unknown as HTMLElement, sons)
    void lecteur.joue(cine([2, 3], false))
    await vi.advanceTimersByTimeAsync(0)
    expect(affichee(root)).toBe('/p0.webp')
    await vi.advanceTimersByTimeAsync(5100)
    expect(appels).toEqual([])
  })
})
