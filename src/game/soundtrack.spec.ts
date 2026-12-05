import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AudioFx } from './audio'
import { Soundtrack } from './soundtrack'

// LA MUSIQUE DU LIEU SE TAIT DÈS QUE L'OUVERTURE DEMANDE SA CHANSON.
//
// Mesuré le 05/12 au premier lancement (le jeu commence au hub, l'ouverture
// part aussitôt) : le morceau du hub jouait sous l'intro tant que la
// chanson se chargeait et se décodait — quatre secondes dans le conteneur,
// davantage sur un réseau lent —, parce que la bande-son ne se taisait
// qu'une fois la chanson PARTIE. Ici, un faux contexte audio et de faux
// lecteurs <audio> : on regarde si le morceau du lieu est en lecture.

class FauxLecteur {
  static tous: FauxLecteur[] = []
  src = ''
  preload = ''
  currentTime = 0
  duration = 180
  joue = false
  constructor() {
    FauxLecteur.tous.push(this)
  }
  get paused(): boolean {
    return !this.joue
  }
  play(): Promise<void> {
    this.joue = true
    return Promise.resolve()
  }
  pause(): void {
    this.joue = false
  }
  addEventListener(): void {}
  removeAttribute(): void {}
  load(): void {}
}

function fauxParam(): Record<string, unknown> {
  const p = { value: 0 }
  for (const m of ['setTargetAtTime', 'setValueAtTime', 'linearRampToValueAtTime', 'cancelScheduledValues', 'setValueCurveAtTime'])
    Object.assign(p, { [m]: () => p })
  return p
}
const noeud = (): Record<string, unknown> => ({ gain: fauxParam(), connect: () => {}, disconnect: () => {} })

function bandeEveillee(): Soundtrack {
  const ctx = {
    currentTime: 0,
    state: 'running',
    createGain: noeud,
    createMediaElementSource: () => ({ connect: () => {} }),
    createBufferSource: () => ({ ...noeud(), start: () => {}, stop: () => {}, onended: null }),
    decodeAudioData: () => new Promise(() => {}),
    addEventListener: () => {},
  }
  const fx = { graph: () => ({ ctx, bus: noeud(), post: noeud() }), resume: () => {} }
  const bande = new Soundtrack(fx as unknown as AudioFx)
  bande.eveiller()
  return bande
}

const morceauJoue = (): boolean => FauxLecteur.tous.some((l) => l.src.includes('orbital-silence') && l.joue)

describe('la musique du lieu sous la chanson de l’ouverture', () => {
  beforeEach(() => {
    FauxLecteur.tous = []
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
    vi.stubGlobal('Audio', FauxLecteur)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('se tait dès que la chanson est demandée, sans attendre qu’elle se charge', () => {
    // un chargement qui n'en finit pas : un réseau lent, un gros décodage
    vi.stubGlobal('fetch', () => new Promise(() => {}))
    const bande = bandeEveillee()
    bande.setScene('cuve')
    bande.setMorceau('orbital-silence')
    expect(morceauJoue()).toBe(true)
    void bande.chanson('a-harmonic-minor')
    // le fondu, puis la mise en pause du flux
    vi.advanceTimersByTime(3000)
    expect(morceauJoue()).toBe(false)
  })

  it('revient quand l’ouverture s’arrête avant que la chanson arrive', () => {
    vi.stubGlobal('fetch', () => new Promise(() => {}))
    const bande = bandeEveillee()
    bande.setScene('cuve')
    bande.setMorceau('orbital-silence')
    void bande.chanson('a-harmonic-minor')
    vi.advanceTimersByTime(3000)
    expect(morceauJoue()).toBe(false)
    // le joueur passe l'ouverture : le lecteur arrête la chanson
    void bande.chanson(null)
    expect(morceauJoue()).toBe(true)
  })

  it('revient si la chanson ne peut pas jouer', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('hors ligne')))
    const bande = bandeEveillee()
    bande.setScene('cuve')
    bande.setMorceau('orbital-silence')
    expect(await bande.chanson('a-harmonic-minor')).toBeNull()
    vi.advanceTimersByTime(3000)
    expect(morceauJoue()).toBe(true)
  })
})
