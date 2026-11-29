// Les fins : deux compteurs séparés, trois emplacements chacun, et le plus
// haut des deux pour le ciel et le compte à rebours (bible du lore §6, §9).
import { describe, expect, it } from 'vitest'
import {
  CLE_FINS,
  RegistreFins,
  choixOuvert,
  coteFerme,
  creditsAtteints,
  lisCompteursFins,
  maxFins,
} from './fins'
import type { StorageLike } from './records'

function memoire(): StorageLike & { m: Map<string, string> } {
  const m = new Map<string, string>()
  return {
    m,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  }
}

describe('les fins — devoir et liberté', () => {
  it('sans sauvegarde, tout est à zéro', () => {
    expect(lisCompteursFins(memoire())).toEqual({ devoir: 0, liberte: 0 })
    expect(lisCompteursFins(null)).toEqual({ devoir: 0, liberte: 0 })
  })

  it('une sauvegarde corrompue ou hors bornes se relit bornée, sans exception', () => {
    const s = memoire()
    s.setItem(CLE_FINS, '{pas du json')
    expect(lisCompteursFins(s)).toEqual({ devoir: 0, liberte: 0 })
    s.setItem(CLE_FINS, JSON.stringify({ devoir: 9, liberte: -2 }))
    expect(lisCompteursFins(s)).toEqual({ devoir: 3, liberte: 0 })
    s.setItem(CLE_FINS, JSON.stringify({ devoir: '2', liberte: 1.7 }))
    expect(lisCompteursFins(s)).toEqual({ devoir: 0, liberte: 1 })
  })

  it('chaque fin remplit l’emplacement suivant de SON côté — les compteurs sont séparés', () => {
    const s = memoire()
    const r = new RegistreFins(s)
    expect(r.noteFin('devoir')).toMatchObject({ cote: 'devoir', rang: 1, finale: false })
    expect(r.noteFin('liberte')).toMatchObject({ cote: 'liberte', rang: 1, finale: false })
    expect(r.noteFin('devoir')).toMatchObject({ rang: 2 })
    expect(lisCompteursFins(s)).toEqual({ devoir: 2, liberte: 1 })
  })

  it('la troisième d’un côté est la finale ; le côté se ferme et ne déborde pas', () => {
    const r = new RegistreFins(memoire())
    r.noteFin('liberte')
    r.noteFin('liberte')
    const finale = r.noteFin('liberte')
    expect(finale).toMatchObject({ rang: 3, finale: true })
    expect(coteFerme(finale!.compteurs, 'liberte')).toBe(true)
    expect(creditsAtteints(finale!.compteurs)).toBe(true)
    expect(r.noteFin('liberte')).toBeNull()
    expect(r.compteurs().liberte).toBe(3)
    // après les crédits, l'autre côté reste ouvert, ses emplacements gardés
    expect(choixOuvert(r.compteurs())).toBe(true)
    expect(r.noteFin('devoir')).toMatchObject({ rang: 1 })
  })

  it('deux côtés pleins : plus aucun choix à faire', () => {
    expect(choixOuvert({ devoir: 3, liberte: 3 })).toBe(false)
    expect(choixOuvert({ devoir: 3, liberte: 2 })).toBe(true)
  })

  it('le ciel suit le MAXIMUM, pas la somme (l’exemple du concepteur : 2 contre 1, puis 2 contre 2)', () => {
    expect(maxFins({ devoir: 2, liberte: 1 })).toBe(2)
    expect(maxFins({ devoir: 2, liberte: 2 })).toBe(2)
    expect(maxFins({ devoir: 0, liberte: 3 })).toBe(3)
  })

  it('l’effacement repart de zéro', () => {
    const s = memoire()
    const r = new RegistreFins(s)
    r.noteFin('devoir')
    r.efface()
    expect(s.m.has(CLE_FINS)).toBe(false)
    expect(r.compteurs()).toEqual({ devoir: 0, liberte: 0 })
  })
})
