// LA SERRE VIT, LES AUTRES RESPIRENT : le code envoyé par le moteur et celui
// que le shader teste doivent dire la même chose — un code que le shader ne
// connaît pas n'animerait rien, en silence.
import { describe, expect, it } from 'vitest'
import { ANIM_AUCUNE, ANIM_SERRE, animDuModule } from './module2dAnim'
import { MODULE2D_FS } from './module2dShader'

describe('module 2D — ce qui vit', () => {
  it('la serre, et elle seule, a ses gestes', () => {
    expect(animDuModule('cylindre')).toBe(ANIM_SERRE)
    expect(animDuModule('fuseau')).toBe(ANIM_AUCUNE)
    // un module habillé de son image entière n'a pas encore ses gestes
    expect(animDuModule('cylindre', 'pompage')).toBe(ANIM_AUCUNE)
  })

  it('le shader anime la serre sur son code, et jamais sous « moins d’animations »', () => {
    expect(ANIM_SERRE).toBe(1)
    expect(MODULE2D_FS).toContain('uniform float uAnim;')
    expect(MODULE2D_FS).toMatch(/uTemps > 0\.0 && uAnim > 0\.5\) c = serre\(/)
  })
})
