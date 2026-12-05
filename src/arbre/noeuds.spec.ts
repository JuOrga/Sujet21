import { describe, expect, it } from 'vitest'
import { BRANCHES, COEUR, rangsDe, statut, verifieArbre, voisin, type Direction } from './modele'
import { NOEUDS_ARBRE } from './noeuds'

const DIRECTIONS: Direction[] = ['haut', 'bas', 'gauche', 'droite']

describe("le contenu de l'arbre des mémoires", () => {
  it('tient debout : ni chevauchement, ni trait qui part de nulle part, ni nœud hors de son secteur', () => {
    expect(verifieArbre(NOEUDS_ARBRE)).toEqual([])
  })

  it('chaque branche a sa charpente : une racine, trois ou quatre gestes d’entrée, un seul maître, sur l’axe', () => {
    const tailles: Record<string, number> = {}
    for (const b of BRANCHES) {
      const siens = NOEUDS_ARBRE.filter((n) => n.branche === b.id && !n.mystere)
      tailles[b.id] = siens.length
      expect(siens.filter((n) => n.rang === 1), b.id).toHaveLength(1)
      expect([3, 4], b.id).toContain(siens.filter((n) => n.rang === 2).length)
      const maitres = siens.filter((n) => n.maitre)
      expect(maitres, b.id).toHaveLength(1)
      expect(maitres[0].cran, b.id).toBe(0)
      // une capacité pend sous UN geste d'entrée de sa branche
      for (const n of siens.filter((x) => x.rang >= 3))
        expect(siens.find((x) => x.id === n.parents[0])?.rang, n.id).toBe(2)
    }
    expect(tailles).toEqual({ liquide: 9, glace: 8, general: 7, vapeur: 8 })
  })

  it('aucun nœud ne vend un pourcentage : l’arbre donne des gestes, les cartes de run donnent les chiffres', () => {
    for (const n of NOEUDS_ARBRE) expect([n.desc, ...(n.paliers ?? [])].join(' '), n.id).not.toMatch(/%/)
  })

  it('un geste à deux paliers dit ce que CHAQUE palier change', () => {
    const doubles = NOEUDS_ARBRE.filter((n) => rangsDe(n) > 1)
    expect(doubles.map((n) => n.id)).toEqual(['dash-d-eau', 'regroupement', 'fissure', 'tri-du-tirage'])
    for (const n of doubles) expect(n.paliers, n.id).toHaveLength(rangsDe(n))
  })

  it('tout prix est un des cinq prix du barème', () => {
    for (const n of NOEUDS_ARBRE) for (const c of n.couts ?? []) expect([20, 30, 50, 70, 140], n.id).toContain(c)
  })

  it('dix-sept gestes restent à construire, et aucun ne ferme la voie d’un nœud qui existe', () => {
    expect(NOEUDS_ARBRE.filter((n) => n.aVenir)).toHaveLength(17)
    // les quatre racines tenues, rien d'autre : ce qui EXISTE sous un geste à venir doit pouvoir se tisser
    const e = { rangs: { liquide: 1, solidification: 1, vaporisation: 1, 'second-echantillon': 1 }, memoire: 9999 }
    const sousAVenir = NOEUDS_ARBRE.filter(
      (n) => !n.aVenir && !n.mystere && n.parents.some((p) => NOEUDS_ARBRE.find((x) => x.id === p)?.aVenir),
    )
    expect(sousAVenir.map((n) => n.id)).toEqual(['sublimation', 'condensation'])
    for (const n of sousAVenir) expect(statut(n, e, NOEUDS_ARBRE).suite, n.id).toBe('pret')
  })

  it('tout nœud s’atteint à la croix depuis le cœur, et on en revient', () => {
    const atteint = (depart: string): Set<string> => {
      const vus = new Set([depart])
      const file = [depart]
      while (file.length) {
        const id = file.shift()!
        for (const d of DIRECTIONS) {
          const v = voisin(NOEUDS_ARBRE, id, d)
          if (v && !vus.has(v)) {
            vus.add(v)
            file.push(v)
          }
        }
      }
      return vus
    }
    const depuisCoeur = atteint(COEUR)
    for (const n of NOEUDS_ARBRE) {
      expect(depuisCoeur.has(n.id), `le cœur ne mène pas à « ${n.id} »`).toBe(true)
      expect(atteint(n.id).has(COEUR), `« ${n.id} » ne ramène pas au cœur`).toBe(true)
    }
  })

  it('du cœur, les quatre directions mènent aux quatre racines', () => {
    expect(voisin(NOEUDS_ARBRE, COEUR, 'haut')).toBe('liquide')
    expect(voisin(NOEUDS_ARBRE, COEUR, 'droite')).toBe('solidification')
    expect(voisin(NOEUDS_ARBRE, COEUR, 'bas')).toBe('second-echantillon')
    expect(voisin(NOEUDS_ARBRE, COEUR, 'gauche')).toBe('vaporisation')
  })

  it('pousser vers le bord suit l’axe de la branche jusqu’au maître', () => {
    const suit = (depart: string, d: Direction): string[] => {
      const out = [depart]
      for (let v = voisin(NOEUDS_ARBRE, depart, d); v; v = voisin(NOEUDS_ARBRE, v, d)) out.push(v)
      return out
    }
    expect(suit('liquide', 'haut')).toEqual(['liquide', 'regroupement', 'ancrage'])
    expect(suit('solidification', 'droite')).toEqual(['solidification', 'fissure', 'sublimation'])
    expect(suit('second-echantillon', 'bas')).toEqual(['second-echantillon', 'tri-du-tirage', 'quatrieme-carte'])
    expect(suit('vaporisation', 'gauche')).toEqual(['vaporisation', 'precipitation', 'condensation'])
  })

  it('un joueur qui sort de cuve ne peut tisser que dans le liquide et le général', () => {
    const e = { rangs: { liquide: 1 }, memoire: 9999 }
    const construits = NOEUDS_ARBRE.map((n) => ({ ...n, aVenir: false }))
    const pretes = construits.filter((n) => statut(n, e, construits).suite === 'pret').map((n) => n.branche)
    expect(new Set(pretes)).toEqual(new Set(['liquide', 'general']))
  })

  it('le mystère ne se tisse pas, quoi qu’on tienne', () => {
    const tout = Object.fromEntries(NOEUDS_ARBRE.map((n) => [n.id, rangsDe(n)]))
    const plasma = NOEUDS_ARBRE.find((n) => n.mystere)!
    expect(statut(plasma, { rangs: tout, memoire: 9999 }, NOEUDS_ARBRE).suite).toBe('mystere')
  })
})
