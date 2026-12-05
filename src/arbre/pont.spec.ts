import { describe, expect, it } from 'vitest'
import { TRANSFOS_CYCLE, transfoCycle } from '../game/cycle'
import { AMELIORATIONS, amelioration, prixOrbe } from '../game/marchand'
import { rangsDe, statut, verifieArbre, type NoeudArbre } from './modele'
import { NOEUDS_ARBRE } from './noeuds'
import { SOURCES, etatEnJeu, noeudsEnJeu, tisseEnJeu, transfoSurLArbre, type RegistresArbre } from './pont'

// Des registres de poche, qui obéissent aux mêmes règles que game/records.ts :
// un achat refuse si la mémoire manque ou si on tient déjà, tisser consomme
// l'orbe. Le journal garde ce que le pont a demandé, dans l'ordre.
function registres(depart: Partial<{ memoire: number; acquis: string[]; verrous: string[]; orbes: string[]; ameliorations: string[] }> = {}) {
  const r = { memoire: 0, acquis: [] as string[], verrous: [] as string[], orbes: [] as string[], ameliorations: [] as string[], ...depart }
  const journal: string[] = []
  const reg: RegistresArbre = {
    memoire: () => r.memoire,
    eveilAcquis: () => [...r.acquis],
    verrousCycle: () => [...r.verrous],
    orbes: () => [...r.orbes],
    ameliorations: () => [...r.ameliorations],
    acheteOrbe(id, prix) {
      journal.push(`acheteOrbe ${id} ${prix}`)
      if (r.orbes.includes(id) || r.memoire < prix) return false
      r.memoire -= prix
      r.orbes.push(id)
      return true
    },
    tisseAvecOrbe(id) {
      journal.push(`tisseAvecOrbe ${id}`)
      if (!r.orbes.includes(id) || r.acquis.includes(id)) return false
      r.orbes = r.orbes.filter((o) => o !== id)
      r.acquis.push(id)
      return true
    },
    acheteAmelioration(id, prix) {
      journal.push(`acheteAmelioration ${id} ${prix}`)
      if (r.ameliorations.includes(id) || r.memoire < prix) return false
      r.memoire -= prix
      r.ameliorations.push(id)
      return true
    },
  }
  return { r, reg, journal }
}

const EN_JEU = noeudsEnJeu(NOEUDS_ARBRE)
const par = (id: string): NoeudArbre => {
  const n = EN_JEU.find((x) => x.id === id)
  if (!n) throw new Error(`pas de nœud « ${id} »`)
  return n
}

describe("le pont de l'arbre — ce que le jeu sait déjà faire", () => {
  it('chaque source désigne un nœud de la table, et une chose que le jeu connaît', () => {
    for (const [id, s] of Object.entries(SOURCES)) {
      expect(NOEUDS_ARBRE.some((n) => n.id === id), `nœud « ${id} »`).toBe(true)
      if (s.sorte === 'transfo') expect(transfoCycle(s.id), `transformation « ${s.id} »`).toBeDefined()
      if (s.sorte === 'amelioration') expect(amelioration(s.id), `amélioration « ${s.id} »`).toBeDefined()
    }
  })

  it('aucune transformation qui se tisse aujourd’hui ne reste sans nœud', () => {
    // ce que l'ancien écran laissait tisser doit avoir sa place sur l'arbre : fusion et
    // liquéfaction sont offertes d'origine (elles ne se tissent que sous verrou de régie)
    const transfos = Object.values(SOURCES).flatMap((s) => (s.sorte === 'transfo' ? [s.id] : []))
    const attendues = TRANSFOS_CYCLE.filter((t) => t.etat !== 'mystere' && t.etat !== 'acquis-depart').map((t) => t.id)
    expect(transfos.sort()).toEqual(attendues.sort())
  })

  it('ce qui n’a pas de source est « à venir », quoi qu’en dise la table', () => {
    for (const n of EN_JEU) {
      if (n.mystere) continue
      expect(!!n.aVenir, n.id).toBe(!SOURCES[n.id])
    }
    // deux gestes que la table croit jouables et que le jeu ne sait pas encore faire
    expect(par('rappel').aVenir).toBe(true)
    expect(par('quatrieme-carte').aVenir).toBe(true)
  })

  it('les dix-sept gestes neufs restent sous cadenas', () => {
    for (const n of NOEUDS_ARBRE) if (n.aVenir) expect(par(n.id).aVenir, n.id).toBe(true)
    expect(NOEUDS_ARBRE.filter((n) => n.aVenir)).toHaveLength(17)
  })

  it('le prix est celui du jeu, pas celui de la table', () => {
    expect(par('vaporisation').couts).toEqual([prixOrbe('vaporisation')])
    expect(par('sublimation').couts).toEqual([prixOrbe('sublimation')])
    expect(par('condensation').couts).toEqual([prixOrbe('condensation')])
    expect(par('second-echantillon').couts).toEqual([amelioration('souffle')?.prix])
    expect(par('flair-de-cachette').couts).toEqual([amelioration('flair')?.prix])
    expect(par('soupape-de-secours').couts).toEqual([amelioration('secours')?.prix])
  })

  it('la solidification ne s’achète pas : elle se gagne là où le marchand le dit', () => {
    expect(par('solidification').couts).toBeUndefined()
    expect(par('solidification').gagne).toBe('AU NŒUD DES COURSIVES')
  })

  it('la vaporisation s’achète : la table la dit « au second nœud », le jeu la vend', () => {
    expect(par('vaporisation').gagne).toBeUndefined()
  })

  it('les orbes de cache gardent leur cache', () => {
    expect(par('sublimation').gagne).toBe('DANS LA CACHE DU CRYOSTAT')
    expect(par('condensation').gagne).toBe('DANS LA CACHE DU TOKAMAK')
  })

  it('la table du jeu tient debout', () => {
    expect(verifieArbre(EN_JEU)).toEqual([])
  })
})

describe("le pont de l'arbre — rien n'est retiré au joueur", () => {
  it('un joueur tout neuf tient déjà tout ce que le jeu donne', () => {
    const { reg } = registres()
    const e = etatEnJeu(reg, EN_JEU)
    for (const id of ['liquide', 'regroupement', 'eclat', 'prevision', 'tri-du-tirage', 'fantome']) {
      expect(statut(par(id), e, EN_JEU).suite, id).toBe('pleine')
      expect(e.rangs[id], id).toBe(rangsDe(par(id)))
    }
  })

  it('rien de ce qui est donné ne peut se payer', () => {
    const { reg, r, journal } = registres({ memoire: 999 })
    for (const [id, s] of Object.entries(SOURCES)) {
      if (s.sorte !== 'donne' && s.sorte !== 'origine') continue
      expect(tisseEnJeu(reg, par(id)), id).toBe(false)
    }
    expect(r.memoire).toBe(999)
    expect(journal).toEqual([])
  })

  it('ce qu’on tient chez l’Aîné est tenu sur l’arbre', () => {
    const { reg } = registres({ ameliorations: ['souffle', 'secours'], acquis: ['solidification'] })
    const e = etatEnJeu(reg, EN_JEU)
    expect(statut(par('second-echantillon'), e, EN_JEU).suite).toBe('pleine')
    expect(statut(par('soupape-de-secours'), e, EN_JEU).suite).toBe('pleine')
    expect(statut(par('solidification'), e, EN_JEU).suite).toBe('pleine')
    expect(statut(par('flair-de-cachette'), e, EN_JEU).suite).not.toBe('pleine')
  })

  it('un geste à venir ne se vend pas, même la bourse pleine', () => {
    const { reg, r } = registres({ memoire: 999 })
    for (const n of EN_JEU.filter((x) => x.aVenir)) expect(tisseEnJeu(reg, n), n.id).toBe(false)
    expect(r.memoire).toBe(999)
  })
})

describe("le pont de l'arbre — tisser", () => {
  it('l’orbe en poche se tisse sans rien payer, même la voie fermée', () => {
    // la sublimation exige la vaporisation et pend sous la glace : rien de tout cela n'est tenu
    const { reg, r, journal } = registres({ orbes: ['sublimation'] })
    const e = etatEnJeu(reg, EN_JEU)
    expect(e.orbes).toEqual(['sublimation'])
    expect(statut(par('sublimation'), e, EN_JEU)).toMatchObject({ suite: 'pret', prix: 0 })
    expect(tisseEnJeu(reg, par('sublimation'))).toBe(true)
    expect(journal).toEqual(['tisseAvecOrbe sublimation'])
    expect(r.acquis).toEqual(['sublimation'])
    expect(statut(par('sublimation'), etatEnJeu(reg, EN_JEU), EN_JEU).suite).toBe('pleine')
  })

  it('sans orbe, la mémoire achète l’orbe au prix de l’étal et le tisse dans le même geste', () => {
    const prix = prixOrbe('vaporisation') as number
    const { reg, r, journal } = registres({ memoire: prix + 3 })
    expect(statut(par('vaporisation'), etatEnJeu(reg, EN_JEU), EN_JEU)).toMatchObject({ suite: 'pret', prix })
    expect(tisseEnJeu(reg, par('vaporisation'))).toBe(true)
    expect(journal).toEqual([`acheteOrbe vaporisation ${prix}`, 'tisseAvecOrbe vaporisation'])
    expect(r).toMatchObject({ memoire: 3, acquis: ['vaporisation'], orbes: [] })
  })

  it('la mémoire manque : rien ne bouge', () => {
    const { reg, r } = registres({ memoire: 1 })
    expect(statut(par('vaporisation'), etatEnJeu(reg, EN_JEU), EN_JEU).suite).toBe('cher')
    expect(tisseEnJeu(reg, par('vaporisation'))).toBe(false)
    expect(r).toMatchObject({ memoire: 1, acquis: [], orbes: [] })
  })

  it('la solidification ne s’achète nulle part : sans son orbe, elle attend la run', () => {
    const { reg, r, journal } = registres({ memoire: 999 })
    expect(statut(par('solidification'), etatEnJeu(reg, EN_JEU), EN_JEU).suite).toBe('run')
    expect(tisseEnJeu(reg, par('solidification'))).toBe(false)
    expect(r.memoire).toBe(999)
    expect(journal).toEqual([])
  })

  it('une amélioration s’achète au prix de l’Aîné, une seule fois', () => {
    const a = AMELIORATIONS.find((x) => x.id === 'souffle')
    if (!a) throw new Error('pas de « souffle » chez l’Aîné')
    const { reg, r, journal } = registres({ memoire: a.prix * 2 })
    expect(tisseEnJeu(reg, par('second-echantillon'))).toBe(true)
    expect(tisseEnJeu(reg, par('second-echantillon'))).toBe(false)
    expect(journal[0]).toBe(`acheteAmelioration souffle ${a.prix}`)
    expect(r).toMatchObject({ memoire: a.prix, ameliorations: ['souffle'] })
  })
})

describe("le pont de l'arbre — ce qui reste à l'ancien écran", () => {
  it('fusion et liquéfaction n’ont pas de nœud : sous verrou, elles se retissent ailleurs', () => {
    expect(transfoSurLArbre('fusion')).toBe(false)
    expect(transfoSurLArbre('liquefaction')).toBe(false)
    expect(transfoSurLArbre('sublimation')).toBe(true)
  })
})
