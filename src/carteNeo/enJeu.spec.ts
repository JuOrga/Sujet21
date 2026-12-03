import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CARTE_LIVREE } from '../game/carteStation'
import { carteCompatible } from './enJeu'

describe('la nouvelle carte ne remplace l’ancienne que pour une carte qu’elle sait peindre', () => {
  it('la carte livrée a sa place sur le nouveau plan', () => {
    expect(carteCompatible(CARTE_LIVREE)).toBe(true)
  })

  it('une carte publiée qui ajoute un module inconnu garde l’ancien plan', () => {
    const m = CARTE_LIVREE.modules[1]
    const publiee = { ...CARTE_LIVREE, modules: [...CARTE_LIVREE.modules, { ...m, id: 'X9' }] }
    expect(carteCompatible(publiee)).toBe(false)
  })

  it('une carte dont le départ n’est pas le hub, ou vide, garde l’ancien plan', () => {
    expect(carteCompatible({ ...CARTE_LIVREE, regles: { ...CARTE_LIVREE.regles, depart: 'T1' } })).toBe(false)
    expect(carteCompatible({ ...CARTE_LIVREE, modules: [] })).toBe(false)
  })
})

// main.ts ne s'importe pas en test : son câblage se lit dans sa source.
// Ces trois nœuds sont ceux qui manquaient à l'intégration du 01/12 — la
// carte était là, mais ses transitions ne se jouaient pas dans le jeu (« il
// n'y a pas les belles transitions […], j'ai vu apparaître l'ancien système
// pendant une transition »). La page d'essai et le banc, eux, les jouaient :
// ils ne passent pas par main.ts.
describe('les transitions de la carte dans le jeu (main.ts)', () => {
  const MAIN = readFileSync(new URL('../main.ts', import.meta.url), 'utf-8')
  const corps = (nom: string): string => {
    const i = MAIN.indexOf(`function ${nom}(`)
    expect(i).toBeGreaterThan(-1)
    return MAIN.slice(i, MAIN.indexOf('\nfunction ', i + 10))
  }

  it('entrer dans un module ne cache pas la carte : elle plonge du plan dans la mini-carte', () => {
    // mbCartes() fermait la carte ; rouverte aussitôt, elle ne se savait
    // plus « sur le plan » et montrait le module d'un bloc
    expect(corps('entreModuleRun')).toMatch(/mbCartes\(carteNeoJeu\?\.visible\(\) \?\? false\)/)
    expect(corps('mbCartes')).toMatch(/if \(!gardeCarte\) carteNeoCache\(\)/)
  })

  it('avec la carte peinte, le moteur ne joue plus sa transition d’arrivée', () => {
    const r = corps('restart')
    // la porte le dit…
    expect(MAIN).toMatch(/ouvre: \(\) => \{[\s\S]{0,400}arriveeParCarte = true/)
    // … restart le lit une fois (le plan large tient alors le temps du
    // fondu), et ne lance l'ancienne transition (le module en 2D qui tient
    // l'écran, la cellule qui grossit) que si la carte peinte n'est pas là
    expect(r).toMatch(/const parCarte = arriveeParCarte\s+arriveeParCarte = false/)
    expect(r).toMatch(/if \(carteNeoActive\(\)\) \{[\s\S]{0,700}\} else dureeTransition2d = lanceTransition2d\(/)
    expect(r.match(/lanceTransition2d\(/g)).toHaveLength(1)
  })

  it('la carte tient l’écran jusqu’à ce que le moteur ait rendu la salle, puis s’efface', () => {
    expect(corps('restart')).toMatch(/carteNeoJeu\?\.retiensEcran\(\)\) carteNeoImagesAvantFondu = \d/)
    expect(MAIN).toMatch(/--carteNeoImagesAvantFondu === 0\) carteNeoJeu\?\.leveEcran\(\)/)
  })
})

describe('la coursive qui s’ouvre (devoile)', () => {
  it('la lueur suit la courbe de la coursive, celle que la station trace et que le volume suit', async () => {
    const { readFileSync } = await import('node:fs')
    const src = readFileSync(new URL('./enJeu.ts', import.meta.url), 'utf-8')
    const f = src.slice(src.indexOf('private peintDevoilement'), src.indexOf('private peintDevoilement') + 2500)
    expect(f).toContain('const cb = l ? courbe(de, m) : arc(de, m)')
    expect(f).toContain('traceEntre(g, cb, 0, ease(course))')
    expect(f).not.toContain('g.lineTo(x, y)')
  })
})
