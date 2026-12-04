import { describe, expect, it } from 'vitest'
import { lisseDuree, passeVerrou } from './cadence'

// Simule `secondes` de rappels d'écran à `hz` (avec un tremblement
// d'horodatage déterministe), passés au verrou ; rend la cadence affichée
// par le compteur et la cadence réellement rendue.
function joue(hz: number, cap: number, secondes = 20, tremblement = 0.4) {
  const horloge = { precedent: 0 }
  let duree = 1 / 60
  let dernier = 0
  let rendues = 0
  const n = Math.round(hz * secondes)
  for (let i = 1; i <= n; i++) {
    const now = (i * 1000) / hz + Math.sin(i * 12.9898) * tremblement
    if (!passeVerrou(horloge, now, cap)) continue
    if (dernier > 0) duree = lisseDuree(duree, (now - dernier) / 1000)
    dernier = now
    rendues++
  }
  return { affiche: 1 / duree, reel: rendues / secondes }
}

describe('le verrou de fréquence et son compteur', () => {
  // les cas du Steam Deck : écran LCD à 60 Hz, OLED à 90 Hz
  for (const [hz, cap] of [
    [60, 30],
    [60, 45],
    [60, 50],
    [60, 60],
    [90, 30],
    [90, 45],
    [90, 50],
    [90, 60],
    [144, 60],
    [144, 90],
  ] as const) {
    it(`écran ${hz} Hz, verrou ${cap} : le compteur affiche le verrou`, () => {
      const { affiche, reel } = joue(hz, cap)
      expect(Math.abs(reel - cap)).toBeLessThan(1)
      expect(Math.abs(affiche - cap)).toBeLessThan(1.5)
    })
  }

  it('un verrou au-dessus de l’écran laisse passer toutes les images', () => {
    const { affiche, reel } = joue(60, 120)
    expect(Math.abs(reel - 60)).toBeLessThan(1)
    expect(Math.abs(affiche - 60)).toBeLessThan(1.5)
  })

  it('une pause ne déclenche pas de rafale au retour', () => {
    const horloge = { precedent: 0 }
    expect(passeVerrou(horloge, 1000, 45)).toBe(true)
    expect(passeVerrou(horloge, 60000, 45)).toBe(true)
    expect(passeVerrou(horloge, 60000 + 16.7, 45)).toBe(false)
  })
})
