import { afterEach, describe, expect, it } from 'vitest'
import {
  aDesPaliers,
  annonceDePalier,
  brancheMemoireAcquise,
  brouille,
  forcePalier,
  palierCourant,
  palierDe,
  palierDeRequete,
  SEUILS_PALIERS,
  textePalier,
  troisPaliers,
} from './paliers'
import { Records, type StorageLike } from './records'

const LETTRE = /[\p{L}\p{N}]/u

function memoire(): StorageLike {
  const m = new Map<string, string>()
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  }
}

describe('les seuils des paliers', () => {
  it('trois paliers, aux seuils communs', () => {
    expect(palierDe(0)).toBe(1)
    expect(palierDe(SEUILS_PALIERS.quelquesMots - 1)).toBe(1)
    expect(palierDe(SEUILS_PALIERS.quelquesMots)).toBe(2)
    expect(palierDe(SEUILS_PALIERS.presqueTout - 1)).toBe(2)
    expect(palierDe(SEUILS_PALIERS.presqueTout)).toBe(3)
    expect(palierDe(Number.NaN)).toBe(1)
  })

  it('des seuils passés en argument remplacent les communs', () => {
    expect(palierDe(10, { quelquesMots: 5, presqueTout: 20 })).toBe(2)
  })
})

describe('le palier courant', () => {
  afterEach(() => {
    forcePalier(null)
    brancheMemoireAcquise(() => 0)
  })

  it('suit la mémoire ACQUISE : dépenser ne fait pas oublier', () => {
    const r = new Records(memoire())
    brancheMemoireAcquise(() => r.memoireAcquise())
    r.gagneMemoire(SEUILS_PALIERS.quelquesMots)
    expect(palierCourant()).toBe(2)
    expect(r.depenseMemoire(SEUILS_PALIERS.quelquesMots)).toBe(true)
    expect(r.memoire()).toBe(0)
    expect(palierCourant()).toBe(2)
  })

  it('un registre d’avant les paliers part de son solde', () => {
    const s = memoire()
    s.setItem(
      'projet21.registres.v1',
      JSON.stringify({ essais: 3, tableaux: {}, history: [], memoire: 200 }),
    )
    expect(new Records(s).memoireAcquise()).toBe(200)
  })

  it('l’aperçu ?palier= force le palier', () => {
    expect(palierDeRequete('?palier=3')).toBe(3)
    expect(palierDeRequete('?palier=7')).toBeNull()
    forcePalier(3)
    expect(palierCourant()).toBe(3)
  })
})

describe('le texte à paliers', () => {
  it('sans crochets ni §, identique partout (les pancartes de règle)', () => {
    const t = 'HYDROPHOBE|ELLE REPOUSSE'
    expect(aDesPaliers(t)).toBe(false)
    expect(troisPaliers(t)).toEqual([t, t, t])
  })

  it('mode abrégé : tout brouillé, puis les crochets, puis tout', () => {
    const t = 'Niveau [constant] après chaque [fuite].'
    const [p1, p2, p3] = troisPaliers(t)
    expect(p3).toBe('Niveau constant après chaque fuite.')
    expect(p2).toContain('constant')
    expect(p2).toContain('fuite')
    expect(p2).not.toContain('Niveau')
    expect(p2).not.toContain('après')
    expect(p1).not.toContain('constant')
    expect([...p1].some((c) => LETTRE.test(c))).toBe(false)
  })

  it('le brouillage garde la forme : longueur, espaces, ponctuation, plaque', () => {
    const t = '[CUVE] DE RÉCUPÉRATION|CONTENANCE FIXE.'
    const p1 = textePalier(t, 1)
    expect([...p1].length).toBe([...'CUVE DE RÉCUPÉRATION|CONTENANCE FIXE.'].length)
    expect(p1.split(' ').map((m) => [...m].length)).toEqual([4, 2, 23, 5])
    expect(p1).toContain('|')
    expect(p1.endsWith('.')).toBe(true)
  })

  it('déterministe : la même pancarte ne scintille pas', () => {
    const t = 'Le [miroir] attend.'
    expect(textePalier(t, 1)).toBe(textePalier(t, 1))
    expect(textePalier(t, 2)).toBe(textePalier(t, 2))
    expect(brouille('abc')).toBe(brouille('abc'))
  })

  it('mode explicite : chaque palier écrit à la main', () => {
    const t = '§1 Une forme passe.\n§2 Un humain passe.\n§3 Une technicienne passe.'
    expect(troisPaliers(t)).toEqual([
      'Une forme passe.',
      'Un humain passe.',
      'Une technicienne passe.',
    ])
  })

  it('mode explicite : un bloc à crochets ne montre qu’eux (le 21 mal lu)', () => {
    const t = '§2 [CUVE] DE RÉCUPÉRATION|[SUJET 21]\n§3 CUVE DE RÉCUPÉRATION|SUJET 2.1'
    const [p1, p2, p3] = troisPaliers(t)
    expect(p3).toBe('CUVE DE RÉCUPÉRATION|SUJET 2.1')
    expect(p2).toContain('CUVE')
    expect(p2).toContain('SUJET 21')
    expect(p2).not.toContain('RÉCUPÉRATION')
    expect(p1).not.toContain('SUJET')
  })

  it('mode explicite : un palier absent se déduit du §3', () => {
    const t = '§3 Le [miroir] attend.'
    expect(textePalier(t, 3)).toBe('Le miroir attend.')
    expect(textePalier(t, 2)).toContain('miroir')
    expect(textePalier(t, 2)).not.toContain('attend')
  })

  it('un bloc explicite tient sur plusieurs lignes', () => {
    const t = '§3 ligne un\nligne deux\n§2 [ligne]'
    expect(textePalier(t, 3)).toBe('ligne un\nligne deux')
  })

  it('« \\[ » écrit un crochet littéral', () => {
    expect(aDesPaliers('note \\[sic\\]')).toBe(false)
    expect(textePalier('note \\[sic\\]', 1)).toBe('note [sic]')
  })
})

describe('l’annonce d’un palier', () => {
  it('ne dit que la montée', () => {
    expect(annonceDePalier(1, 1)).toBeNull()
    expect(annonceDePalier(2, 1)).toBeNull()
    expect(annonceDePalier(1, 2)).toMatch(/Quelques mots/)
    expect(annonceDePalier(2, 3)).toMatch(/presque/)
  })
})
