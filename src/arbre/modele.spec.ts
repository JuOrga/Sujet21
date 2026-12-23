import { describe, expect, it } from 'vitest'
import {
  cheminVers,
  liens,
  noeud,
  statut,
  territoireVoisin,
  traceFrontiere,
  traceLien,
  verifieArbre,
  voisin,
  type Direction,
  type EtatArbre,
} from './modele'
import { noeudsEnJeu } from './pont'

const N = noeudsEnJeu()
const par = (id: string) => noeud(N, id)!
const etat = (
  e: Partial<{
    memoire: number
    sus: string[]
    orbes: string[]
    fins: ('devoir' | 'liberte')[]
  }> = {},
): EtatArbre => ({
  memoire: e.memoire ?? 0,
  sus: new Set(['regroupement', ...(e.sus ?? [])]),
  orbes: new Set(e.orbes ?? []),
  enMain: new Set(),
  fins: new Set(e.fins ?? []),
})

describe('où en est un nœud', () => {
  it('au premier retour au hub : le dash d’eau est là, et 40 suffisent', () => {
    expect(statut(par('dash'), etat({ memoire: 40 }))).toMatchObject({
      suite: 'pret',
      prix: 40,
    })
    expect(statut(par('dash'), etat({ memoire: 39 })).suite).toBe('cher')
  })

  it('un ajout attend son geste, et dit lequel', () => {
    expect(statut(par('boulet'), etat({ memoire: 500 }))).toMatchObject({
      suite: 'ferme',
      manque: ['dash'],
    })
    expect(statut(par('boulet'), etat({ memoire: 500, sus: ['dash'] })).suite).toBe('pret')
  })

  it('TOUS les parents comptent : la sublimation veut la glace et la vapeur', () => {
    expect(statut(par('sublimation'), etat({ memoire: 500, sus: ['solidification'] })).manque).toEqual(['vaporisation'])
    expect(statut(par('sublimation'), etat({ memoire: 500, sus: ['solidification', 'vaporisation'] })).suite).toBe('pret')
  })

  it('la glace et la vapeur se gagnent, elles ne s’achètent pas, si riche qu’on soit', () => {
    for (const id of ['solidification', 'vaporisation']) expect(statut(par(id), etat({ memoire: 9999 })).suite).toBe('gagne')
  })

  it('l’orbe en poche tisse sans mémoire ni voie', () => {
    expect(statut(par('vaporisation'), etat({ orbes: ['vaporisation'] }))).toMatchObject({ suite: 'pret', prix: 0 })
    expect(statut(par('sublimation'), etat({ orbes: ['sublimation'] }))).toMatchObject({ suite: 'pret', prix: 0 })
  })

  it('un sommet reste voilé jusqu’à la première fin de SON côté', () => {
    const riche = {
      memoire: 999,
      sus: ['solidification', 'vaporisation', 'dash', 'part', 'reveil'],
    }
    expect(statut(par('capsule'), etat(riche)).suite).toBe('voile')
    expect(statut(par('capsule'), etat({ ...riche, fins: ['devoir'] })).suite).toBe('voile')
    expect(statut(par('capsule'), etat({ ...riche, fins: ['liberte'] })).suite).toBe('pret')
    expect(statut(par('miroir'), etat({ ...riche, fins: ['devoir'] })).suite).toBe('pret')
    expect(statut(par('plasma'), etat({ ...riche, fins: ['devoir', 'liberte'] })).suite).toBe('voile')
  })
})

describe('se promener sur le plateau', () => {
  it('la croix atteint tous les nœuds depuis le regroupement', () => {
    const vus = new Set(['regroupement'])
    const file = ['regroupement']
    while (file.length > 0) {
      const id = file.pop()!
      for (const d of ['haut', 'bas', 'gauche', 'droite'] as Direction[]) {
        const v = voisin(N, id, d)
        if (v && !vus.has(v)) {
          vus.add(v)
          file.push(v)
        }
      }
    }
    expect(N.filter((n) => !vus.has(n.id)).map((n) => n.id)).toEqual([])
  })

  it('LB et RB font le tour des cinq territoires, et arrivent sur ce qui se tisse', () => {
    const e = etat({ memoire: 40, sus: ['dash', 'solidification'] })
    let id = 'dash'
    const tour: string[] = []
    for (let i = 0; i < 5; i++) {
      id = territoireVoisin(N, id, 1, e)!
      tour.push(par(id).territoire)
    }
    expect(new Set(tour).size).toBe(5)
    expect(tour[4]).toBe('liquide')
    expect(id).toBe('filament') // pas le regroupement, déjà su
  })
})

describe('les conduites', () => {
  it('les frontières n’en ont pas, sauf les deux entrées', () => {
    const vers = liens(N).map((l) => l.vers)
    expect(vers).toContain('solidification')
    expect(vers).toContain('vaporisation')
    expect(vers).not.toContain('coque')
    expect(vers).not.toContain('capsule')
    expect(vers).toContain('miroir')
  })

  it('un tracé va de bord à bord, une frontière part du point triple', () => {
    expect(traceLien({ x: 0, y: 0, r: 10 }, { x: 100, y: 0, r: 20 })).toMatch(/^M10\.0 0\.0Q.* 80\.0 0\.0$/)
    expect(traceFrontiere('vapo')).toMatch(/^M455 600C.*965 300$/)
  })

  it('le chemin de la mémoire part du regroupement', () => {
    expect(cheminVers(N, 'boulet')).toEqual(['regroupement', 'dash', 'boulet'])
    expect(cheminVers(N, 'cale')).toEqual(['regroupement', 'solidification', 'eclat', 'cale'])
  })

  it('le garde-fou nomme ce qui cloche', () => {
    const casse = [
      par('dash'),
      {
        ...par('boulet'),
        x: par('dash').x + 70,
        y: par('dash').y,
        parents: ['rien'],
      },
    ]
    const d = verifieArbre(casse).join(' ; ')
    expect(d).toContain('parent inconnu « rien »')
    expect(d).toContain('unités entre eux')
  })
})
