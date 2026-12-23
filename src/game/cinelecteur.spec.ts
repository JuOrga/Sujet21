import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LecteurCinematique, poseSousTitres, type SonsCine } from './cinelecteur'
import { MOTS_RESTE, plancheVierge, TEXTE_DELAI, type CinematiqueDef } from './cinematique'

// Le lecteur vit dans le DOM, les tests tournent sous node : un faux
// élément suffit — le lecteur n'en lit que des noms de classes, une source
// d'image, des styles et des écouteurs. On suit la planche affichée par la
// source de son image.
class FauxEl {
  className = ''
  textContent = ''
  src = ''
  hidden = true
  offsetWidth = 0
  style: Record<string, unknown> = { setProperty: (): void => {} }
  classList = { add: (): void => {}, remove: (): void => {}, toggle: (): void => {} }
  readonly enfants = new Map<string, FauxEl>()
  fils: (FauxEl | string)[] = []
  set innerHTML(_html: string) {}
  querySelector(sel: string): FauxEl {
    let e = this.enfants.get(sel)
    if (!e) this.enfants.set(sel, (e = new FauxEl()))
    return e
  }
  replaceChildren(): void {
    this.fils = []
  }
  append(f: FauxEl | string): void {
    this.fils.push(f)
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
  g.document = { createElement: () => new FauxEl() }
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

  // la manette : l'ouverture revue depuis la fiche se pilote au Steam Deck
  it('à la manette, A passe à la planche suivante et B passe tout', async () => {
    const root = new FauxEl()
    const { sons, horloge, appels } = sonsAvec(true)
    const lecteur = new LecteurCinematique(root as unknown as HTMLElement, sons)
    const fin = lecteur.joue(cine([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(0)
    horloge.t = 0.5
    lecteur.suite()
    await vi.advanceTimersByTimeAsync(0)
    expect(affichee(root)).toBe('/p1.webp')
    lecteur.passe()
    await fin
    expect(lecteur.actif).toBe(false)
    expect(appels.at(-1)?.nom).toBeNull()
    // plus rien à piloter : les gestes suivants ne font rien
    lecteur.suite()
    lecteur.passe()
    expect(lecteur.actif).toBe(false)
  })

  it('le pied dit les gestes de la manette quand elle est branchée', () => {
    const root = new FauxEl()
    const lecteur = new LecteurCinematique(root as unknown as HTMLElement, sonsAvec(true).sons)
    lecteur.indiceManette(true)
    expect(root.querySelector('.cn-pied span').textContent).toBe('A — SUITE')
    expect(root.querySelector('.cn-pied b').textContent).toBe('B — PASSER')
    lecteur.indiceManette(false)
    expect(root.querySelector('.cn-pied span').textContent).toBe('TOUCHER — SUITE')
    expect(root.querySelector('.cn-pied b').textContent).toBe('MAINTENIR — PASSER')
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

describe('les sous-titres', () => {
  const mots = (p: FauxEl): FauxEl[] => p.fils.filter((f): f is FauxEl => typeof f !== 'string')
  const delai = (m: FauxEl): number => parseFloat(String(m.style.animationDelay))

  it('paraissent mot à mot, dans l’ordre, après que l’image s’installe', () => {
    const hote = new FauxEl()
    poseSousTitres(hote as unknown as HTMLElement, 'Il est venu mourir à une année-lumière d’ici.', 5)
    expect(hote.fils).toHaveLength(1)
    const ms = mots(hote.fils[0] as FauxEl)
    expect(ms.map((m) => m.textContent).join(' ')).toBe('Il est venu mourir à une année-lumière d’ici.')
    expect(delai(ms[0])).toBeCloseTo(TEXTE_DELAI, 2)
    for (let i = 1; i < ms.length; i++) expect(delai(ms[i])).toBeGreaterThan(delai(ms[i - 1]))
    // la phrase est entière avant la fin de la planche, avec le temps de la lire
    expect(delai(ms.at(-1)!)).toBeLessThanOrEqual(5 - MOTS_RESTE)
  })

  it('une ligne vide fait un sous-titre de plus, qui remplace le premier', () => {
    const hote = new FauxEl()
    poseSousTitres(
      hote as unknown as HTMLElement,
      'Ce soir-là, le Soleil s’est couché comme il le faisait depuis que le monde est monde.\n\nEt pourtant, l’obscurité n’est pas venue.',
      11,
    )
    expect(hote.fils).toHaveLength(2)
    const [a, b] = hote.fils as FauxEl[]
    // le premier s'efface ; le second, dernier de la planche, reste
    expect(String(a.style.animation)).toMatch(/^cn-efface /)
    expect(b.style.animation).toBeUndefined()
    const finA = parseFloat(String(a.style.animation).split(' ')[3]) + 0.35
    expect(delai(mots(b)[0])).toBeGreaterThanOrEqual(finA)
    expect(mots(b).map((m) => m.textContent).join(' ')).toBe('Et pourtant, l’obscurité n’est pas venue.')
  })

  it('une planche muette n’a pas de sous-titre', () => {
    const hote = new FauxEl()
    hote.fils = ['reste de la planche d’avant']
    poseSousTitres(hote as unknown as HTMLElement, '', 3)
    expect(hote.fils).toEqual([])
  })

  it('« : » reste collé au mot qui le précède (insécable)', () => {
    const hote = new FauxEl()
    poseSousTitres(hote as unknown as HTMLElement, 'Mais un jour, c’est trop long : il leur fallait la seconde.', 4)
    const ms = mots(hote.fils[0] as FauxEl).map((m) => m.textContent)
    expect(ms).toContain('long\u00a0:')
  })
})
