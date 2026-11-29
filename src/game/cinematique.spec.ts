import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import {
  CINEMATIQUES_LIVREES,
  CINEMATIQUE_ESSAI,
  DUREE_MAX,
  DUREE_MIN,
  EFFETS,
  FONDUS,
  parseCinematique,
  plancheVierge,
  serializeCinematique,
} from './cinematique'
import { BRUITAGES, PISTES, PONCTUATIONS } from './soundtrack'

describe('cinématiques — le format de données', () => {
  it('sérialise puis relit une cinématique à l’identique', () => {
    const source = {
      code: 'OUVERTURE',
      titre: "L'ouverture",
      planches: [
        {
          ...plancheVierge(),
          image: '/assets/cine/a.webp',
          texte: 'Qui êtes-vous ?',
          duree: 6,
        },
        {
          ...plancheVierge(),
          effet: 'battement-rouge' as const,
          bruitage: 'souffle-vapeur',
        },
      ],
    }
    const relu = parseCinematique(JSON.parse(serializeCinematique(source)))
    expect(relu).not.toBeNull()
    expect(relu!.rejets).toEqual([])
    expect(relu!.cine).toEqual(source)
  })

  it('refuse ce qui n’est pas une cinématique : sans code ou sans planche', () => {
    expect(parseCinematique(null)).toBeNull()
    expect(parseCinematique('texte')).toBeNull()
    expect(
      parseCinematique({ titre: 'sans code', planches: [plancheVierge()] }),
    ).toBeNull()
    expect(parseCinematique({ code: 'VIDE', planches: [] })).toBeNull()
    expect(parseCinematique({ code: 'VIDE' })).toBeNull()
  })

  it('borne la durée et nomme le rejet', () => {
    const r = parseCinematique({
      code: 'X',
      planches: [
        { ...plancheVierge(), duree: 999 },
        { ...plancheVierge(), duree: 0 },
      ],
    })!
    expect(r.cine.planches[0].duree).toBe(DUREE_MAX)
    expect(r.cine.planches[1].duree).toBe(DUREE_MIN)
    expect(r.rejets).toHaveLength(2)
  })

  it('écarte les vocabulaires inconnus (effet, fondu, sons) sans jeter la planche', () => {
    const r = parseCinematique({
      code: 'X',
      planches: [
        {
          image: 'i.webp',
          duree: 5,
          effet: 'explosion-hollywood',
          fondu: 'sepia',
          bruitage: 'trompette',
          ponctuation: 'roulement',
          piste: 'valse',
        },
      ],
    })!
    const p = r.cine.planches[0]
    expect(p.effet).toBe('zoom-avant') // le défaut, pas l'inconnu
    expect(p.fondu).toBe('noir')
    expect(p.bruitage).toBe('')
    expect(p.ponctuation).toBe('')
    expect(p.piste).toBe('')
    expect(r.rejets).toHaveLength(5)
    expect(p.image).toBe('i.webp') // la planche elle-même survit
  })

  it('ignore une planche illisible mais garde les autres', () => {
    const r = parseCinematique({
      code: 'X',
      planches: ['pas un objet', plancheVierge(), 42],
    })!
    expect(r.cine.planches).toHaveLength(1)
    expect(r.rejets).toHaveLength(2)
  })

  it('chaque cinématique LIVRÉE est valide, planche par planche', () => {
    for (const livree of CINEMATIQUES_LIVREES) {
      const relu = parseCinematique(JSON.parse(serializeCinematique(livree)))
      expect(relu, livree.code).not.toBeNull()
      expect(relu!.rejets, livree.code).toEqual([])
      expect(relu!.cine).toEqual(livree)
    }
    // les codes des livrées sont uniques : la résolution par code en dépend
    const codes = CINEMATIQUES_LIVREES.map((c) => c.code)
    expect(new Set(codes).size).toBe(codes.length)
  })

  it("la cinématique d'ouverture est valide, planche par planche", () => {
    const r = parseCinematique(
      JSON.parse(serializeCinematique(CINEMATIQUE_ESSAI)),
    )
    expect(r).not.toBeNull()
    expect(r!.rejets).toEqual([])
    expect(r!.cine).toEqual(CINEMATIQUE_ESSAI)
    for (const p of CINEMATIQUE_ESSAI.planches) {
      expect(EFFETS).toContain(p.effet)
      expect(FONDUS).toContain(p.fondu)
      if (p.bruitage) expect(BRUITAGES).toContain(p.bruitage)
      if (p.ponctuation) expect(PONCTUATIONS).toContain(p.ponctuation)
      if (p.piste) expect(PISTES).toContain(p.piste)
      expect(p.duree).toBeGreaterThanOrEqual(DUREE_MIN)
      expect(p.duree).toBeLessThanOrEqual(DUREE_MAX)
    }
  })
})

// Le lore fixé le 28/11/2026 (docs/lore.md) : un échec est une fuite que
// les scientifiques pompent et remettent dans la cuve, le volume est le
// même soi d'une run à l'autre, et il n'y a pas de complot. Les répliques
// livrées disaient le contraire ; ce garde-fou empêche qu'elles reviennent.
describe('cinématiques livrées — les répliques tiennent le lore', () => {
  const repliques = CINEMATIQUES_LIVREES.flatMap((c) => c.planches.map((p) => p.texte))

  it('il ne reste que l’ouverture et le départ', () => {
    expect(CINEMATIQUES_LIVREES.map((c) => c.code)).toEqual(['ESSAI', 'DEPART'])
  })

  it('personne n’abandonne le volume : la fuite se pompe', () => {
    for (const t of repliques) {
      expect(t).not.toMatch(/personne ne (reviendra|vient)/i)
      expect(t).not.toMatch(/ne se rouvriront pas/i)
    }
    expect(repliques).toContain('Une fuite, ça se pompe. Tout revient à la cuve.')
  })

  it('pas de série d’essais ratés avant lui, pas de porte scellée', () => {
    for (const t of repliques) {
      expect(t).not.toMatch(/vingt (tentatives|échecs)/i)
      expect(t).not.toMatch(/scellé/i)
    }
  })

  it('l’ouverture nomme l’accident : l’amarrage manqué', () => {
    expect(CINEMATIQUE_ESSAI.planches.some((p) => /amarrage/i.test(p.texte))).toBe(true)
  })
})

// L'ouverture porte la prémisse du lore (docs/lore.md §1 à §4, chantier
// M5). Ces tests gardent ce que la bible a tranché, pour qu'une retouche du
// montage ne le défasse pas en silence.
describe('l’ouverture raconte la prémisse du lore', () => {
  const textes = CINEMATIQUE_ESSAI.planches.map((p) => p.texte)

  it('chaque planche livrée existe sur le disque', () => {
    // une image absente se lit comme une planche noire, sans aucune erreur :
    // c'est le seul garde-fou avant que le joueur ne la voie
    for (const c of CINEMATIQUES_LIVREES)
      for (const p of c.planches) {
        if (!p.image.startsWith('/assets/')) continue
        expect(existsSync(join('public', p.image)), `${c.code} : ${p.image}`).toBe(true)
      }
  })

  it('raconte, dans l’ordre, la supernova, le front, le bouclier, la station et la cuve', () => {
    const rang = (motif: RegExp) => textes.findIndex((t) => motif.test(t))
    const etapes = [/étoile errante/, /deux soleils/, /front/, /fusion/, /bouclier/, /station/, /miroir/, /cuve/, /mode survie/]
    const rangs = etapes.map(rang)
    for (let i = 0; i < etapes.length; i++) expect(rangs[i], String(etapes[i])).toBeGreaterThanOrEqual(0)
    expect([...rangs].sort((a, b) => a - b)).toEqual(rangs)
  })

  it('le second soleil n’apparaît que dans l’ouverture', () => {
    // bible §1 : le jeu se passe des années après le flash
    const flash = '/assets/cine/premisse-2.webp'
    expect(CINEMATIQUE_ESSAI.planches.some((p) => p.image === flash)).toBe(true)
    for (const c of CINEMATIQUES_LIVREES)
      if (c !== CINEMATIQUE_ESSAI)
        expect(c.planches.some((p) => p.image === flash), c.code).toBe(false)
  })

  it('ne garde rien de l’ancien lore que la bible a fait céder', () => {
    const tout = textes.join(' ')
    expect(tout).not.toMatch(/Vingt tentatives/) // le même soi, pas le 21e
    expect(tout).not.toMatch(/reviendra chercher|vient vous chercher/) // les fuites sont pompées
    // la planète à anneau a cédé la place à la Terre
    for (const n of [1, 2, 3, 4])
      expect(CINEMATIQUE_ESSAI.planches.some((p) => p.image === `/assets/cine/approche-${n}.webp`)).toBe(false)
  })
})
