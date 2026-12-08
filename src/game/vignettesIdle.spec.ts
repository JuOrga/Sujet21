// Les vignettes d'inactivité : le Sujet ne touche à son corps qu'au repos,
// et lâche son ancre quand quelque chose l'emporte (la panne du 08/12 : un
// corps lancé s'arrêtait net après quelques secondes sans geste).
import { describe, expect, it } from 'vitest'
import { ANCRE_LACHEE, VITESSE_REPOS, ancreTenue, vignettesPossibles } from './vignettesIdle'

describe('vignettesPossibles', () => {
  it('au repos, près d’une paroi : le toc-toc et le pseudopode (deux billets) sont permis', () => {
    const c = vignettesPossibles({ vitesse: 2, murD: 120, rayon: 80 })
    expect(c).toContain('tapote')
    expect(c.filter((v) => v === 'tentacule')).toHaveLength(2)
  })

  it('un corps LANCÉ ne tire ni pseudopode ni toc-toc : il regarde, il garde son élan', () => {
    const c = vignettesPossibles({ vitesse: 120, murD: 120, rayon: 80 })
    expect(c).not.toContain('tentacule')
    expect(c).not.toContain('tapote')
    expect(c).toEqual(['toilette', 'sas', 'etire'])
  })

  it('le seuil est la vitesse de repos', () => {
    expect(vignettesPossibles({ vitesse: VITESSE_REPOS, murD: 120, rayon: 80 })).toContain('tentacule')
    expect(vignettesPossibles({ vitesse: VITESSE_REPOS + 1, murD: 120, rayon: 80 })).not.toContain('tentacule')
  })

  it('sans paroi à portée, rien qui la touche, même au repos', () => {
    expect(vignettesPossibles({ vitesse: 0, murD: 2000, rayon: 80 })).toEqual(['toilette', 'sas', 'etire'])
  })
})

describe('ancreTenue', () => {
  it('tient tant que le corps reste près de son point de départ', () => {
    expect(ancreTenue(0, 0, 10, -10)).toBe(true)
  })
  it('lâche quand une force extérieure l’emporte', () => {
    expect(ancreTenue(0, 0, ANCRE_LACHEE, 0)).toBe(false)
    expect(ancreTenue(100, 100, 100, 100 + ANCRE_LACHEE + 1)).toBe(false)
  })
})
