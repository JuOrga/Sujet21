import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// LES LAMPES N'ONT PLUS DE CORPS (03/12). Un capot de métal se dessinait à
// la position de chaque lampe — une image (lampe-plafonnier.webp,
// lampe-bande.webp) ou, à défaut, un dessin dans le shader. Les joueurs le
// prenaient pour un obstacle, une paroi à contourner. Ces tests tombent si
// l'un de ces chemins revient ; la lumière elle-même, elle, doit rester.

const source = readFileSync(fileURLToPath(new URL('./renderer.ts', import.meta.url)), 'utf8')
const assets = (nom: string): string =>
  fileURLToPath(new URL(`../../public/assets/${nom}`, import.meta.url))

describe('les luminaires ne se dessinent plus', () => {
  it('aucune image de luminaire n’est chargée ni livrée', () => {
    expect(source).not.toMatch(/lampe-(plafonnier|bande)\.webp/)
    expect(existsSync(assets('lampe-plafonnier.webp'))).toBe(false)
    expect(existsSync(assets('lampe-bande.webp'))).toBe(false)
  })

  it('aucune passe ne dessine un sprite de lampe', () => {
    expect(source).not.toMatch(/drawLampes\s*\(/)
    expect(source).not.toMatch(/uLampeSprite/)
  })

  it('le shader de composition ne peint plus de capot ni de pattes', () => {
    expect(source).not.toMatch(/float capot\s*=/)
    expect(source).not.toMatch(/float pattes\s*=/)
  })

  it('ni la « monture » au pied : sans capot, elle traçait un trait lumineux', () => {
    expect(source).not.toMatch(/float halo = pow\(max\(0\.0, 1\.0 - dl \/ rayon\)/)
  })

  it('la lumière, elle, reste : la carte cuite éclaire le sol', () => {
    expect(source).toMatch(/uniform sampler2D uLightMap/)
    expect(source).toMatch(/eclFond = vec3\(uAmbiante\) \+ 0\.95 \* lm;/)
  })
})
