// L'axe de la symétrie se place soi-même : il reste dans la salle, la grille
// et le milieu l'aimantent, et les reflets suivent l'axe placé — pas le
// milieu de la salle, comme avant.
import { describe, expect, it } from 'vitest'
import { centreSymetrie, miroirsAutour, placeAxe, priseAxeSous, priseDuMode, pousseAxe } from './symetrie'

const salle = { minX: 0, minY: 0, maxX: 1000, maxY: 600 }

describe("l'axe de la symétrie, placé soi-même", () => {
  it('sans placement, il passe au milieu ; placé, il reste dans la salle', () => {
    expect(centreSymetrie(salle, null)).toEqual({ x: 500, y: 300 })
    expect(centreSymetrie(salle, { x: 200, y: 450 })).toEqual({ x: 200, y: 450 })
    // la salle a rétréci depuis : l'axe revient au bord
    expect(centreSymetrie(salle, { x: 1400, y: -30 })).toEqual({ x: 1000, y: 0 })
  })

  it('les reflets se font autour de l’axe placé', () => {
    const [id, v, h, vh] = miroirsAutour('double', { x: 200, y: 100 })
    const p = { x: 260, y: 130 }
    expect(id(p)).toEqual(p)
    expect(v(p)).toEqual({ x: 140, y: 130 })
    expect(h(p)).toEqual({ x: 260, y: 70 })
    expect(vh(p)).toEqual({ x: 140, y: 70 })
    expect(miroirsAutour('non', { x: 200, y: 100 })).toHaveLength(1)
    expect(miroirsAutour('verticale', { x: 200, y: 100 })[1](p)).toEqual({ x: 140, y: 130 })
  })

  it('on attrape le trait visé, le croisement en premier', () => {
    const c = { x: 300, y: 200 }
    expect(priseAxeSous('verticale', c, { x: 305, y: 50 }, 8)).toBe('x')
    expect(priseAxeSous('verticale', c, { x: 320, y: 50 }, 8)).toBeNull()
    // l'horizontale n'existe pas en mode gauche ⇄ droite
    expect(priseAxeSous('verticale', c, { x: 600, y: 202 }, 8)).toBeNull()
    expect(priseAxeSous('horizontale', c, { x: 600, y: 202 }, 8)).toBe('y')
    expect(priseAxeSous('double', c, { x: 303, y: 197 }, 8)).toBe('xy')
    expect(priseAxeSous('non', c, c, 8)).toBeNull()
    expect(priseDuMode('double')).toBe('xy')
    expect(priseDuMode('non')).toBeNull()
  })

  it('placé : la grille et le milieu l’aimantent, ce qu’on ne tient pas ne bouge pas', () => {
    const c = { x: 500, y: 300 }
    // grille de 20 : 213 → 220 ; y n'est pas tenu
    expect(placeAxe(salle, c, 'x', { x: 213, y: 77 }, 20, 12)).toEqual({ x: 220, y: 300 })
    // près du milieu : happé par lui, même hors grille
    expect(placeAxe(salle, c, 'y', { x: 0, y: 309 }, 0, 12)).toEqual({ x: 500, y: 300 })
    // grille éteinte : au point près
    expect(placeAxe(salle, c, 'xy', { x: 123.5, y: 456.25 }, 0, 12)).toEqual({ x: 123.5, y: 456.25 })
    // jamais hors de la salle
    expect(placeAxe(salle, c, 'xy', { x: -80, y: 900 }, 20, 12)).toEqual({ x: 0, y: 600 })
  })

  it('la croix pousse l’axe montré, et seulement lui', () => {
    const c = { x: 500, y: 300 }
    expect(pousseAxe(salle, c, 'verticale', 'x', -20)).toEqual({ x: 480, y: 300 })
    expect(pousseAxe(salle, c, 'verticale', 'y', 20)).toEqual(c)
    expect(pousseAxe(salle, c, 'double', 'y', 20)).toEqual({ x: 500, y: 320 })
    expect(pousseAxe(salle, { x: 990, y: 300 }, 'double', 'x', 20)).toEqual({ x: 1000, y: 300 })
  })
})
