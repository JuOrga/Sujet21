import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LecteurCinematique, poseSousTitres, type SonsCine } from './cinelecteur'
import { FilmCine, type Video } from './filmCine'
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
  addEventListener(type: string, f: () => void): void {
    this.ecoutes.set(type, f)
  }
  readonly ecoutes = new Map<string, () => void>()
  // ce qu'une balise <video> a de plus ; `pret` : ce qu'elle a chargé
  currentTime = 0
  playbackRate = 1
  readyState = 0
  seeking = false
  paused = true
  refus = ''
  play(): Promise<void> {
    if (this.refus) return Promise.reject(Object.assign(new Error('refus'), { name: this.refus }))
    this.paused = false
    return Promise.resolve()
  }
  pause(): void {
    this.paused = true
  }
  load(): void {}
  removeAttribute(): void {
    this.src = ''
  }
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

// Le film (23/12/2026) : l'ouverture est une vidéo 3D posée sur la chanson.
// Les planches se déroulent toujours dessous, et reprennent l'écran sans elle.
describe('le film à la place des planches', () => {
  const FILM = '/assets/cine/essai.mp4'
  const avecFilm = (durees: number[]): CinematiqueDef => ({ ...cine(durees), film: FILM })
  const monte = (sons: SonsCine): { root: FauxEl; video: FauxEl; lecteur: LecteurCinematique } => {
    const root = new FauxEl()
    const video = root.querySelector('.cn-film')
    return { root, video, lecteur: new LecteurCinematique(root as unknown as HTMLElement, sons) }
  }

  it('prêt à temps : il est à l’écran dès la première note, les images ne se chargent pas', async () => {
    const { sons } = sonsAvec(true)
    const { root, video, lecteur } = monte(sons)
    video.readyState = 4
    void lecteur.joue(avecFilm([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(0)
    expect(video.src).toBe(FILM)
    expect(video.hidden).toBe(false)
    expect(affichee(root)).toBe('')
  })

  it('la chanson attend le film sur le noir, mais pas plus de 3,5 s', async () => {
    const { sons, appels } = sonsAvec(true)
    const { root, video, lecteur } = monte(sons)
    void lecteur.joue(avecFilm([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(3400)
    expect(appels).toEqual([])
    await vi.advanceTimersByTimeAsync(200)
    // il n'est pas venu : les planches commencent sans lui
    expect(appels[0].nom).toBe('a-harmonic-minor')
    expect(video.hidden).toBe(true)
    expect(affichee(root)).toBe('/p0.webp')
  })

  it('en retard, il se cale d’abord, et ne relève les planches qu’au changement suivant', async () => {
    const { sons, horloge } = sonsAvec(true)
    const { root, video, lecteur } = monte(sons)
    void lecteur.joue(avecFilm([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(3600)
    video.readyState = 4
    horloge.t = 1.5
    await vi.advanceTimersByTimeAsync(60)
    expect(video.currentTime).toBe(1.5) // calé…
    expect(video.hidden).toBe(true) // …mais pas encore montré
    horloge.t = 2.01
    video.currentTime = 2
    await vi.advanceTimersByTimeAsync(2100)
    expect(video.hidden).toBe(false)
    expect(affichee(root)).toBe('/p0.webp')
  })

  it('un toucher saute dans le film à l’instant où la planche suivante commence', async () => {
    const { sons, horloge } = sonsAvec(true)
    const { video, lecteur } = monte(sons)
    video.readyState = 4
    void lecteur.joue(avecFilm([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(0)
    horloge.t = 0.5
    video.currentTime = 0.5
    for (const t of touches) t({ key: ' ', preventDefault: () => {} })
    await vi.advanceTimersByTimeAsync(120)
    expect(video.currentTime).toBeCloseTo(2, 5)
    expect(video.hidden).toBe(false)
  })

  it('refusé par le navigateur : la planche en cours revient aussitôt', async () => {
    const { sons, horloge } = sonsAvec(true)
    const { root, video, lecteur } = monte(sons)
    video.readyState = 4
    video.refus = 'NotAllowedError'
    void lecteur.joue(avecFilm([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(0)
    horloge.t = 0.1
    await vi.advanceTimersByTimeAsync(120)
    expect(video.hidden).toBe(true)
    expect(affichee(root)).toBe('/p0.webp')
  })

  it('passé, il ne laisse ni image ni téléchargement derrière lui', async () => {
    const { sons } = sonsAvec(true)
    const { video, lecteur } = monte(sons)
    video.readyState = 4
    const fin = lecteur.joue(avecFilm([2, 3, 4]))
    await vi.advanceTimersByTimeAsync(0)
    for (const t of touches)
      t({ key: 'Escape', preventDefault: () => {}, stopImmediatePropagation: () => {} })
    await fin
    expect(video.hidden).toBe(true)
    expect(video.src).toBe('')
    expect(video.paused).toBe(true)
  })
})

describe('l’image suit le son', () => {
  const film = (): { v: FauxEl; f: FilmCine } => {
    const v = new FauxEl()
    const f = new FilmCine(v as unknown as Video)
    f.prepare('/assets/cine/essai.mp4')
    v.readyState = 4
    return { v, f }
  }

  it('un petit écart se rattrape en douceur, un grand se saute', () => {
    const { v, f } = film()
    v.currentTime = 10
    f.suit(10.1, 0)
    expect(v.currentTime).toBe(10)
    expect(v.playbackRate).toBeGreaterThan(1)
    expect(v.playbackRate).toBeLessThanOrEqual(1.08)
    v.currentTime = 10.3
    f.suit(10.2, 50)
    expect(v.playbackRate).toBeLessThan(1)
    f.suit(14, 100)
    expect(v.currentTime).toBe(14)
    expect(v.playbackRate).toBe(1)
  })

  it('s’arrête quand le morceau est suspendu, repart avec lui', () => {
    const { v, f } = film()
    f.suit(0.1, 0)
    expect(v.paused).toBe(false)
    f.suit(0.1, 50) // page cachée : l'horloge du son ne bouge plus
    expect(v.paused).toBe(true)
    f.suit(0.15, 100)
    expect(v.paused).toBe(false)
  })

  it('à sec trop longtemps, il rend l’écran', () => {
    const { v, f } = film()
    v.readyState = 1
    expect(f.suit(1, 1000)).toBe(true)
    expect(f.suit(2, 2000)).toBe(true)
    expect(f.suit(3, 3000)).toBe(false)
    v.readyState = 4
    expect(f.suit(3.1, 3050)).toBe(true)
  })
})
