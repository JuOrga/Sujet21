// L'écran PARAMÈTRES en deux colonnes : chaque choix vit dans une ligne de
// réglage, et chaque ligne a un nom et une explication à montrer à droite.
// Un réglage ajouté hors d'une ligne n'aurait aucun détail (la colonne
// resterait sur le précédent) ; une ligne sans explication laisserait la
// colonne vide — d'où ce garde-fou sur la page elle-même.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const HTML = readFileSync(new URL('../../index.html', import.meta.url), 'utf-8')

/** Le corps de la liste des paramètres, de son ouverture à la colonne de détail. */
function corpsParams(): string {
  const debut = HTML.indexOf('<div class="params-corps">')
  const fin = HTML.indexOf('<aside id="params-detail"')
  expect(debut).toBeGreaterThan(0)
  expect(fin).toBeGreaterThan(debut)
  return HTML.slice(debut, fin)
}

describe('PARAMÈTRES : la liste à gauche, le détail à droite', () => {
  const morceaux = corpsParams().split(/class="params-reglage"/)
  const lignes = morceaux.slice(1)

  it('aucun choix ne vit hors d’une ligne de réglage', () => {
    expect(morceaux[0]).not.toMatch(/params-choix|params-nom|<button/)
  })

  it('chaque ligne a un nom et une explication', () => {
    expect(lignes.length).toBeGreaterThanOrEqual(25)
    for (const l of lignes) {
      const noms = l.match(/class="params-nom"/g) ?? []
      expect(noms.length, l.slice(0, 120)).toBe(1)
      // l'explication : un params-desc SANS id (ceux à id sont des états vivants)
      expect(l, l.slice(0, 120)).toMatch(/<div class="params-desc">/)
    }
  })

  it('la colonne de détail existe, avec son titre et son texte', () => {
    expect(HTML).toMatch(
      /<aside id="params-detail"[^>]*>\s*<div class="params-detail-nom"><\/div>\s*<div class="params-detail-texte"><\/div>/,
    )
  })
})
