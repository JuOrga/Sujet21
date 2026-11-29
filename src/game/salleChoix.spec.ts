// La salle du choix : deux alcôves, l'avancement dans le décor, le côté
// terminé scellé, et un geste qui ne se fait pas en coup de vent.
import { describe, expect, it } from 'vitest'
import {
  CODE_SALLE_CHOIX,
  DUREE_ENGAGEMENT,
  ENGAGEMENT_NUL,
  ZONES_CHOIX,
  avanceEngagement,
  coteSous,
  estSalleChoix,
  salleDuChoix,
} from './salleChoix'
import { MAT_MIROIR } from './level'
import { dansForme, type FormeBox } from './formes'
import { sansSas } from './ronde'
import { TABLEAU_ECONOMAT } from './economat'

const centre = (z: { minX: number; minY: number; maxX: number; maxY: number }) => ({
  x: (z.minX + z.maxX) / 2,
  y: (z.minY + z.maxY) / 2,
})
const libre = (lv: ReturnType<typeof salleDuChoix>, x: number, y: number): boolean =>
  lv.boxes.every((b) => !dansForme(b as unknown as FormeBox, x, y))
const textes = (lv: ReturnType<typeof salleDuChoix>) => lv.labels.map((l) => l.text).join(' / ')

describe('la salle du choix — l’Observatoire', () => {
  it('se reconnaît à son code, appartient au biome Observatoire, et n’a pas de sas', () => {
    const lv = salleDuChoix({ devoir: 0, liberte: 0 })
    expect(lv.code).toBe(CODE_SALLE_CHOIX)
    expect(lv.biome).toBe('observatoire')
    expect(estSalleChoix(lv)).toBe(true)
    expect(estSalleChoix(TABLEAU_ECONOMAT)).toBe(false)
    expect(sansSas(lv)).toBe(true)
  })

  it('le départ est dégagé, et chaque alcôve a de la place pour le corps', () => {
    const lv = salleDuChoix({ devoir: 2, liberte: 2 })
    expect(libre(lv, lv.spawn.x, lv.spawn.y)).toBe(true)
    for (const cote of ['devoir', 'liberte'] as const) {
      const z = ZONES_CHOIX[cote]
      // la bouche de l'alcôve, côté salle : le volume peut y entrer
      const xBouche = cote === 'devoir' ? z.maxX - 40 : z.minX + 40
      expect(libre(lv, xBouche, 0), cote).toBe(true)
    }
  })

  it('la coupole montre ses miroirs : posés (des miroirs), ou vides', () => {
    const vide = salleDuChoix({ devoir: 0, liberte: 0 })
    expect(vide.boxes.filter((b) => b.material === MAT_MIROIR)).toHaveLength(0)
    expect(textes(vide)).toContain('MIROIR 1|EMPLACEMENT VIDE')
    const deux = salleDuChoix({ devoir: 2, liberte: 0 })
    expect(deux.boxes.filter((b) => b.material === MAT_MIROIR)).toHaveLength(2)
    expect(textes(deux)).toContain('MIROIR 2|POSÉ')
    expect(textes(deux)).toContain('MIROIR 3|EMPLACEMENT VIDE')
    expect(textes(deux)).toContain('2 / 3 MIROIRS')
  })

  it('la capsule se construit dans l’ordre : coque de glace, puis gaz, puis liquide', () => {
    const t0 = textes(salleDuChoix({ devoir: 0, liberte: 0 }))
    expect(t0).toContain('1. COQUE DE GLACE|À FORMER')
    const t1 = textes(salleDuChoix({ devoir: 0, liberte: 1 }))
    expect(t1).toContain('1. COQUE DE GLACE|FORMÉE')
    expect(t1).toContain('2. GAZ|À INSÉRER')
    const t2 = textes(salleDuChoix({ devoir: 0, liberte: 2 }))
    expect(t2).toContain('2. GAZ|INSÉRÉ DANS LA COQUE')
    expect(t2).toContain('3. LIQUIDE|À VERSER')
  })

  it('après les crédits, le côté terminé est scellé — et on ne peut plus y choisir', () => {
    const c = { devoir: 3, liberte: 1 }
    const lv = salleDuChoix(c)
    expect(textes(lv)).toContain('SCELLÉ|LES TROIS MIROIRS SONT POSÉS')
    // la paroi ferme la bouche : le centre de la bouche n'est plus libre
    expect(libre(lv, ZONES_CHOIX.devoir.maxX + 30, 0)).toBe(false)
    expect(coteSous(centre(ZONES_CHOIX.devoir).x, 0, c)).toBeNull()
    // l'autre côté garde ses emplacements et reste ouvert
    expect(coteSous(centre(ZONES_CHOIX.liberte).x, 0, c)).toBe('liberte')
    expect(textes(lv)).toContain('1. COQUE DE GLACE|FORMÉE')
  })

  it('le centre de la salle ne décide rien', () => {
    expect(coteSous(0, 0, { devoir: 0, liberte: 0 })).toBeNull()
    expect(coteSous(centre(ZONES_CHOIX.devoir).x, 0, { devoir: 0, liberte: 0 })).toBe('devoir')
  })

  it('le geste demande de SE TENIR dans l’alcôve : un passage, ou un aller-retour, ne choisit pas', () => {
    let e = ENGAGEMENT_NUL
    let r = avanceEngagement(e, 'devoir', DUREE_ENGAGEMENT / 2)
    expect(r.choisi).toBeNull()
    e = r.engagement
    // ressortir remet à zéro
    r = avanceEngagement(e, null, 0.016)
    e = r.engagement
    r = avanceEngagement(e, 'devoir', DUREE_ENGAGEMENT / 2)
    expect(r.choisi).toBeNull()
    // changer de côté aussi
    r = avanceEngagement(r.engagement, 'liberte', DUREE_ENGAGEMENT * 0.9)
    expect(r.choisi).toBeNull()
    r = avanceEngagement(r.engagement, 'liberte', DUREE_ENGAGEMENT * 0.2)
    expect(r.choisi).toBe('liberte')
    expect(r.engagement).toEqual(ENGAGEMENT_NUL)
  })
})
