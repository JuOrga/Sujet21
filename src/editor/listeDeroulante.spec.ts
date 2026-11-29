import { describe, expect, it } from 'vitest'
import { lignesDe, placeListe } from './listeDeroulante'

const opt = (text: string, value = text, parent: { tagName: string; label?: string; disabled?: boolean } | null = null, disabled = false) => ({
  text,
  value,
  disabled,
  parentElement: parent ?? { tagName: 'SELECT' },
})

describe('lignesDe', () => {
  it('une ligne par option, la choisie marquée', () => {
    const l = lignesDe([opt('A'), opt('B'), opt('C')], 1)
    expect(l.map((x) => x.texte)).toEqual(['A', 'B', 'C'])
    expect(l.map((x) => x.choisie)).toEqual([false, true, false])
    expect(l.map((x) => x.index)).toEqual([0, 1, 2])
  })
  it('chaque optgroup annoncé par un intitulé, une seule fois', () => {
    const g1 = { tagName: 'OPTGROUP', label: 'Corps' }
    const g2 = { tagName: 'OPTGROUP', label: 'États' }
    const l = lignesDe([opt('a', 'a', g1), opt('b', 'b', g1), opt('c', 'c', g2)], 0)
    expect(l.map((x) => `${x.genre}:${x.texte}`)).toEqual([
      'groupe:Corps',
      'option:a',
      'option:b',
      'groupe:États',
      'option:c',
    ])
    // l'index reste celui de l'option dans le select, intitulés non comptés
    expect(l.filter((x) => x.genre === 'option').map((x) => x.index)).toEqual([0, 1, 2])
  })
  it("une option vide garde une ligne qu'on voit", () => {
    expect(lignesDe([opt('', '')], -1)[0].texte).toBe('—')
    expect(lignesDe([opt('  ', 'x')], -1)[0].texte).toBe('x')
  })
  it('option ou groupe inactif : la ligne ne se choisit pas', () => {
    const g = { tagName: 'OPTGROUP', label: 'G', disabled: true }
    const l = lignesDe([opt('a', 'a', null, true), opt('b', 'b', g)], -1)
    expect(l.filter((x) => x.genre === 'option').every((x) => x.inactive)).toBe(true)
  })
})

describe('placeListe', () => {
  const ecran = { largeur: 1280, hauteur: 800 }
  it('sous le bouton quand la place suffit', () => {
    const p = placeListe({ left: 100, top: 100, bottom: 134, width: 150 }, 300, ecran)
    expect(p.y).toBe(136)
    expect(p.hauteurMax).toBe(300)
    expect(p.largeur).toBe(220) // jamais plus étroite que 220 px
  })
  it("au-dessus quand le bouton est au bas d'un écran de 800 px", () => {
    const p = placeListe({ left: 1000, top: 700, bottom: 734, width: 240 }, 400, ecran)
    expect(p.y + p.hauteurMax).toBeLessThanOrEqual(700)
    expect(p.hauteurMax).toBe(400)
  })
  it("ne sort jamais de l'écran à droite", () => {
    const p = placeListe({ left: 1200, top: 100, bottom: 134, width: 150 }, 100, ecran)
    expect(p.x + p.largeur).toBeLessThanOrEqual(1280 - 8)
  })
  it("trop longue des deux côtés : elle prend le plus grand et défile", () => {
    const p = placeListe({ left: 10, top: 380, bottom: 414, width: 150 }, 2000, ecran)
    expect(p.y).toBeGreaterThanOrEqual(8)
    expect(p.y + p.hauteurMax).toBeLessThanOrEqual(800 - 8 + 2)
    expect(p.hauteurMax).toBe(Math.max(380 - 8, 800 - 414 - 8))
  })
})
