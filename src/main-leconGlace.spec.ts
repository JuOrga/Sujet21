import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// LA LEÇON DE GLACE du nœud 1, câblée dans main.ts (docs/mecaniques-biomes.md
// §4 bis). main.ts ne s'importe pas en test : on lit sa source, comme
// main-depot.spec.ts.

const SRC = readFileSync(new URL('./main.ts', import.meta.url), 'utf-8')

const corps = (nom: string): string =>
  SRC.match(new RegExp(`function ${nom}\\([^)]*\\)[^{]*\\{([\\s\\S]*?)\\n\\}`))?.[1] ?? ''

describe('la porte du nœud 1', () => {
  it('tant que la glace manque, la leçon est la SEULE porte — avant toute pioche', () => {
    const f = corps('propositionsVoie')
    const lecon = f.indexOf('leconDue(module.id, orbesAcquis())')
    expect(lecon).toBeGreaterThan(-1)
    expect(f.slice(lecon, lecon + 600)).toContain('lv: TABLEAU_LECON_GLACE')
    expect(f.slice(lecon, lecon + 600)).toContain('lecon: true')
    // la leçon passe avant le dépôt et la pioche du pool
    expect(lecon).toBeLessThan(f.indexOf('salleDuDepot('))
    expect(lecon).toBeLessThan(f.indexOf('piocheDuPool(p.mecanique'))
  })

  it('choisie, elle s’intercale sans aller au butin', () => {
    const f = corps('mbMontreSallesVoie')
    expect(f).toMatch(/if \(c\.lecon\) voieGenereeChoisie = c\.lv\s+else if \(c\.generee\)/)
  })
})

describe('l’orbe au sas', () => {
  it('le sas de la leçon rend la solidification DÉJÀ TISSÉE, au nœud 1 seulement, jamais sous un outil', () => {
    const f = corps('prendLeconGlace')
    expect(f).toContain('if (!estLeconGlace(level) || testLevel) return null')
    expect(f).toContain('estNoeud1(m.id)')
    expect(f).toContain('records.recoitTransfo(ORBE_DU_NOEUD_1)')
    expect(f).toContain('run.recolte.orbes.push')
  })

  it('le sas l’appelle là où la cache rend le sien, sauf sous un outil', () => {
    expect(SRC).toContain('const orbeRendu = sasOutil ? null : (prendLeconGlace() ?? prendOrbeDuModule())')
  })

  it('l’écran des mémoires dit où se gagne un orbe qui n’est plus à l’étal', () => {
    expect(SRC).toContain('ORBE MANQUANT · ${ouSeGagne(t.id) ?? `${t.cout} AU MARCHAND`}')
  })
})
