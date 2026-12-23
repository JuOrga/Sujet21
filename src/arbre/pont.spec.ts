import { describe, expect, it } from 'vitest'
import { TRANSFOS_CYCLE } from '../game/cycle'
import { cleGeste, type Equipement } from '../game/gestes'
import { amelioration, ouSeGagne, prixOrbe } from '../game/marchand'
import { Records } from '../game/records'
import { statut } from './modele'
import { etatEnJeu, noeudsEnJeu, prendEnJeu, tisseEnJeu, transfoSurLArbre, type RegistresArbre } from './pont'

// Les VRAIS registres (game/records.ts), sur une mémoire de poche : un double
// aurait laissé passer un achat que le jeu refuse.
function registres(
  depart: Partial<{
    memoire: number
    eveil: string[]
    orbes: string[]
    ameliorations: string[]
    gestesEquipes: Equipement
  }> = {},
  fins = { devoir: 0, liberte: 0 },
) {
  const boite = new Map<string, string>()
  const r = new Records({
    getItem: (k) => boite.get(k) ?? null,
    setItem: (k, v) => void boite.set(k, v),
    removeItem: (k) => void boite.delete(k),
  })
  if (depart.memoire) r.gagneMemoire(depart.memoire)
  for (const id of depart.eveil ?? []) r.recoitTransfo(id)
  for (const id of depart.orbes ?? []) r.gagneOrbe(id)
  for (const id of depart.ameliorations ?? []) r.acheteAmelioration(id, 0)
  const reg: RegistresArbre = {
    memoire: () => r.memoire(),
    eveilAcquis: () => r.eveilAcquis(),
    verrousCycle: () => r.verrousCycle(),
    orbes: () => r.orbes(),
    ameliorations: () => r.ameliorations(),
    equipement: () => r.equipement(),
    fins: () => fins,
    acheteOrbe: (id, prix) => r.acheteOrbe(id, prix),
    tisseAvecOrbe: (id) => r.tisseAvecOrbe(id),
    acheteAmelioration: (id, prix) => r.acheteAmelioration(id, prix),
    equipeGeste: (id) => r.equipeGeste(id),
  }
  return { r, reg }
}

const N = noeudsEnJeu()
const par = (id: string) => N.find((n) => n.id === id)!
const suite = (reg: RegistresArbre, id: string): string => statut(par(id), etatEnJeu(reg, N)).suite

describe("le pont de l'arbre — un seul prix par chose", () => {
  it('les transformations et la Glace VI portent le prix du jeu', () => {
    expect(par('sublimation').prix).toBe(prixOrbe('sublimation'))
    expect(par('condensation').prix).toBe(prixOrbe('condensation'))
    expect(par('glace-six').prix).toBe(amelioration('froid-interieur')!.prix)
    expect(par('glace-six').prix).toBe(60)
  })

  it('la glace et la vapeur n’ont pas de prix : elles disent à quel nœud elles se gagnent', () => {
    for (const id of ['solidification', 'vaporisation']) {
      expect(par(id).prix).toBeNull()
      expect(par(id).gagne).toBe(ouSeGagne(id))
    }
    expect(par('vaporisation').gagne).toContain('SECOND NŒUD')
  })

  it('tout l’arbre coûte 1 650 de mémoire', () => {
    expect(N.reduce((s, n) => s + (n.prix ?? 0), 0)).toBe(1650)
  })

  it('aucune transformation qui se tisse ne reste sans nœud', () => {
    for (const t of TRANSFOS_CYCLE) expect(transfoSurLArbre(t.id), t.id).toBe(t.etat !== 'mystere' && t.etat !== 'acquis-depart')
  })
})

describe('apprendre', () => {
  it('le premier geste : 40 de mémoire, et il est en main sans rien régler', () => {
    const { r, reg } = registres({ memoire: 45 })
    expect(tisseEnJeu(reg, N, 'dash')).toBe(true)
    expect(r.memoire()).toBe(5)
    expect(r.ameliorations()).toContain(cleGeste('dash'))
    expect(etatEnJeu(reg, N).enMain.has('dash')).toBe(true)
    // deux fois : non, et rien ne se débite
    expect(tisseEnJeu(reg, N, 'dash')).toBe(false)
    expect(r.memoire()).toBe(5)
  })

  it('l’ÉCLAT n’est plus montré comme donné : le tir vaut 0 sans lui, il s’apprend à 40', () => {
    const { reg } = registres({ memoire: 40, eveil: ['solidification'] })
    expect(suite(reg, 'eclat')).toBe('pret')
    expect(par('eclat').prix).toBe(40)
  })

  it('refuse ce que l’écran n’aurait pas dû proposer : voie fermée, voilé, sans mémoire, inconnu', () => {
    const { r, reg } = registres({ memoire: 1000 })
    for (const id of ['boulet', 'fissure', 'capsule', 'miroir', 'plasma', 'vaporisation', 'rien'])
      expect(tisseEnJeu(reg, N, id), id).toBe(false)
    expect(r.memoire()).toBe(1000)
    const pauvre = registres({ memoire: 39 })
    expect(tisseEnJeu(pauvre.reg, N, 'dash')).toBe(false)
  })

  it('une transformation : l’orbe s’achète et se tisse dans le même geste ; en poche, il ne coûte rien', () => {
    const a = registres({
      memoire: 60,
      eveil: ['solidification', 'vaporisation'],
    })
    expect(tisseEnJeu(a.reg, N, 'sublimation')).toBe(true)
    expect(a.r.memoire()).toBe(0)
    expect(a.r.eveilAcquis()).toContain('sublimation')
    // une vaporisation achetée à l'étal avant qu'elle ne se gagne au nœud 2 : gardée
    const b = registres({ orbes: ['vaporisation'] })
    expect(suite(b.reg, 'vaporisation')).toBe('pret')
    expect(tisseEnJeu(b.reg, N, 'vaporisation')).toBe(true)
    expect(b.r.orbes()).not.toContain('vaporisation')
  })

  it('la Glace VI achetée chez l’Aîné se montre sue, et réciproquement', () => {
    const a = registres({
      eveil: ['solidification'],
      ameliorations: ['froid-interieur'],
    })
    expect(suite(a.reg, 'glace-six')).toBe('su')
    const b = registres({ memoire: 60, eveil: ['solidification'] })
    expect(tisseEnJeu(b.reg, N, 'glace-six')).toBe(true)
    expect(b.r.aAmelioration('froid-interieur')).toBe(true)
  })

  it('« souffle » de l’Aîné (second échantillon) n’est pas le souffle de l’arbre', () => {
    const { reg } = registres({
      eveil: ['vaporisation'],
      ameliorations: ['souffle'],
    })
    expect(suite(reg, 'souffle')).toBe('cher')
  })

  it('les sommets s’ouvrent avec les fins', () => {
    const { reg } = registres({ memoire: 150, eveil: ['solidification', 'vaporisation'] }, { devoir: 0, liberte: 1 })
    expect(tisseEnJeu(reg, N, 'capsule')).toBe(true)
  })
})

describe('prendre en main', () => {
  it('un geste par état, gratuit, sans toucher aux deux autres', () => {
    const { r, reg } = registres({
      memoire: 7,
      eveil: ['solidification'],
      ameliorations: ['dash', 'filament', 'fissure'].map(cleGeste),
    })
    expect([...etatEnJeu(reg, N).enMain].sort()).toEqual(['dash', 'fissure'])
    expect(prendEnJeu(reg, par('filament'))).toBe(true)
    expect([...etatEnJeu(reg, N).enMain].sort()).toEqual(['filament', 'fissure'])
    expect(r.memoire()).toBe(7)
  })

  it('jamais un geste qu’on ne sait pas, ni un ajout', () => {
    const { reg } = registres({ ameliorations: [cleGeste('dash')] })
    expect(prendEnJeu(reg, par('filament'))).toBe(false)
    expect(prendEnJeu(reg, par('boulet'))).toBe(false)
  })
})

describe('l’outil du concepteur', () => {
  it('désapprendre rend la mémoire, et ne touche pas aux améliorations de l’Aîné', () => {
    const { r } = registres({
      ameliorations: ['reserve', cleGeste('dash'), cleGeste('boulet')],
    })
    r.oublieGestes((id) => par(id).prix ?? 0)
    expect(r.memoire()).toBe(100)
    expect(r.ameliorations()).toEqual(['reserve'])
    expect(r.equipement()).toEqual({})
  })
})
