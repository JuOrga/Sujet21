import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GEL_PARTOUT, glaceResiste, zoneLaisse } from './gelPartout'
import { Input, type EtatManuel } from './input'
import type { ZoneForce } from './level'
import { amelioration, manquePour } from './marchand'

// Une image de jeu, réduite à ce que la zone fait du corps — les mêmes trois
// appels que main.ts, dans le même ordre.
function image(i: Input, zone: ZoneForce, droit: boolean): EtatManuel {
  i.peutDevenir = (vers) => zoneLaisse(vers, i.etatManuel(), zone, droit) ?? cycle(i.etatManuel(), vers)
  if (zone !== 'libre' && !glaceResiste(zone, i.glaceChoisie, droit)) i.impose(zone)
  return i.etatManuel()
}
// le cycle d'un joueur qui a la glace et la vapeur, sans les raccourcis
// (ni sublimation, ni condensation)
const cycle = (de: EtatManuel, vers: EtatManuel): boolean => de === 'eau' || vers === 'eau'

describe('le froid intérieur — geler là où la zone impose autre chose', () => {
  for (const zone of ['eau', 'vapeur'] as const) {
    it(`en zone « ${zone} », la glace demandée prend et tient`, () => {
      const i = new Input()
      expect(image(i, zone, true)).toBe(zone)
      i.demande('glace')
      for (let k = 0; k < 5; k++) expect(image(i, zone, true)).toBe('glace')
      // re-presser ❄ la lâche : la zone reprend le corps
      i.demande('glace')
      expect(image(i, zone, true)).toBe(zone)
    })

    it(`sans l'amélioration, la zone « ${zone} » reprend le corps à l'image suivante`, () => {
      const i = new Input()
      image(i, zone, false)
      i.demande('glace')
      expect(image(i, zone, false)).toBe(zone)
      expect(i.glaceChoisie).toBe(false)
    })
  }

  it('la glace choisie avant la zone y entre sans fondre, et en ressort glace', () => {
    const i = new Input()
    image(i, 'libre', true)
    i.demande('glace')
    for (const z of ['libre', 'eau', 'glace', 'vapeur', 'libre'] as const) expect(image(i, z, true), z).toBe('glace')
  })

  it('la glace SUBIE fond comme avant : hublot fendu, puis zone d’eau', () => {
    const i = new Input()
    expect(image(i, 'glace', true)).toBe('glace')
    expect(image(i, 'libre', true)).toBe('glace') // l'état persiste à la sortie
    expect(image(i, 'eau', true)).toBe('eau')
  })

  it('une glace levée par le décor ne se souvient pas d’avoir été choisie', () => {
    const i = new Input()
    i.demande('glace')
    i.impose('eau') // salle neuve
    i.impose('glace') // cryostase, hublot
    expect(i.glaceChoisie).toBe(false)
    i.demande('eau')
    i.demande('glace')
    i.toggleFreeze() // chaudière
    i.toggleFreeze()
    expect(i.glaceChoisie).toBe(false)
  })

  it('en glace, demander l’état que la zone refuserait ne fait pas fondre le bloc', () => {
    const i = new Input()
    image(i, 'eau', true)
    i.demande('glace')
    image(i, 'eau', true)
    i.demande('vapeur')
    expect(image(i, 'eau', true)).toBe('glace')
  })

  it('hors zone et en zone de glace, le cycle des mémoires garde la main', () => {
    expect(zoneLaisse('glace', 'vapeur', 'libre', true)).toBeNull()
    expect(zoneLaisse('eau', 'glace', 'glace', true)).toBeNull()
    expect(zoneLaisse('glace', 'eau', 'eau', false)).toBeNull()
    expect(glaceResiste('libre', true, true)).toBe(false)
  })
})

describe('le froid intérieur à l’étal', () => {
  it('ne se vend qu’à qui sait déjà geler', () => {
    const a = amelioration(GEL_PARTOUT)!
    expect(manquePour(a, [])).toBe('SOLIDIFICATION')
    expect(manquePour(a, ['solidification'])).toBeNull()
    // les autres n'exigent rien
    expect(manquePour(amelioration('souffle')!, [])).toBeNull()
  })
})

// main.ts ne s'importe pas en test : on lit sa source (comme main-depot.spec.ts)
describe('le froid intérieur dans la boucle', () => {
  const SRC = readFileSync(new URL('../main.ts', import.meta.url), 'utf-8')
  it('ne vaut pas à l’essai d’un tableau : la salle s’y juge comme tout le monde la jouera', () => {
    const f = SRC.match(/function gelPartoutTenu\(\)[^{]*\{([\s\S]*?)\n\}/)?.[1] ?? ''
    expect(f).toContain('testLevel === null &&')
    expect(f).toContain('records.aAmelioration(GEL_PARTOUT)')
    expect(f).toContain("transfoTenue('solidification'")
  })
  it('la zone s’impose par impose(), sauf à la glace qui résiste ; la chaudière aussi', () => {
    expect(SRC).toMatch(/!glaceResiste\(zoneActive, input\.glaceChoisie, sim\.gelTenace\)\)\s+input\.impose\(zoneActive\)/)
    expect(SRC).toContain('!(sim.gelTenace && input.glaceChoisie) &&')
  })
  it('aucun chemin ne recoupe les boutons derrière le cadran', () => {
    expect(SRC).not.toContain('stateGlace.disabled = ')
  })
})
