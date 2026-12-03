import { describe, expect, it } from 'vitest'
import { pageBiomes } from './regieBiomes'

describe('la page LES BIOMES de la régie', () => {
  const b = (...mats: number[]): { boxes: { material: number }[] } => ({ boxes: mats.map((material) => ({ material })) })
  const nom = (id: string): string => `MODULE ${id}`

  it('montre le tirage de la graine, avec les noms de la carte jouée', () => {
    const html = pageBiomes({ salles: [], nom }, 'g')
    expect(html).toContain('MODULE T1')
    expect(html).toContain('MODULE P3')
    expect(html).toContain('Rideau lamellaire') // la colonne 1, fixe
  })

  it('compte les salles éligibles par rangée, sans les recopier', () => {
    const html = pageBiomes({ salles: [b(8, 2), b(8, 2), b(1), b(8, 6)], nom }, 'g')
    // deux salles en haut, une au milieu, aucune en bas ; une réservée aux nœuds
    expect(html).toMatch(/Salles éligibles<\/td><td>2<\/td><td>1<\/td><td>0<\/td>/)
    expect(html).toContain('4 salles lues, dont 1 réservées')
  })

  it('échappe ce qui vient de la carte publiée', () => {
    expect(pageBiomes({ salles: [], nom: () => '<b>x' }, 'g')).not.toContain('<b>x')
  })
})
