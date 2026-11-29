import { describe, expect, it } from 'vitest'
import { observationDe, OBSERVATIONS, rapportFuite, rapportFuiteHTML, type FaitsFuite } from './rapportFuite'

const PERDUE: FaitsFuite = { numero: 14, issue: 'perdue', module: 'Cryogénie', salle: 7, vide: false }
const LETTRE = /[\p{L}\p{N}]/u

describe('le rapport de fuite', () => {
  it('dit le numéro, le lieu, la cause et le pompage', () => {
    const t = rapportFuite(PERDUE)
    expect(t).toContain('RAPPORT DE [FUITE] Nº [14]')
    expect(t).toContain('module Cryogénie, salle 7')
    expect(t).toContain('[dispersion]')
    expect(t).toContain('reversé en [cuve]')
  })

  it('le vide a sa cause', () => {
    const t = rapportFuite({ ...PERDUE, vide: true })
    expect(t).toContain('[vide]')
    expect(t).not.toContain('[dispersion]')
  })

  it('bouclée : l’Observatoire atteint, les résidus repompés', () => {
    const t = rapportFuite({ ...PERDUE, issue: 'bouclee' })
    expect(t).toContain('[Observatoire]')
    expect(t).toContain('Résidus [repompés]')
    expect(t).not.toContain('Perte constatée')
  })

  it('une observation stable par numéro, qui tourne avec lui', () => {
    expect(observationDe(14)).toBe(observationDe(14))
    expect(observationDe(1)).not.toBe(observationDe(2))
    expect(observationDe(Number.NaN)).toBe(OBSERVATIONS[0])
  })

  it('les scientifiques supposent, jamais ne concluent qu’il pense', () => {
    for (const o of OBSERVATIONS) expect(o).not.toMatch(/consci|pense|vivant|intelligen/i)
  })
})

describe('le rapport lu par paliers', () => {
  it('palier 1 : rien de lisible, pas même les lignes sans crochets', () => {
    const html = rapportFuiteHTML(PERDUE, 1)
    const texte = html.replace(/<[^>]+>/g, ' ')
    expect([...texte].some((c) => LETTRE.test(c))).toBe(false)
    expect(html).toContain('mb-rapport-p1')
  })

  it('palier 2 : quelques mots seulement', () => {
    const html = rapportFuiteHTML(PERDUE, 2)
    expect(html).toContain('FUITE')
    expect(html).toContain('14')
    expect(html).toContain('cuve')
    expect(html).not.toContain('Cryogénie')
    expect(html).not.toContain('constatée')
  })

  it('palier 3 : presque tout, crochets retirés', () => {
    const html = rapportFuiteHTML(PERDUE, 3)
    expect(html).toContain('RAPPORT DE FUITE Nº 14')
    expect(html).toContain('module Cryogénie, salle 7')
    expect(html).not.toContain('[')
  })

  it('échappe ce qu’il pose (un nom de module vient de la carte publiée)', () => {
    const html = rapportFuiteHTML({ ...PERDUE, module: '<img onerror=x>' }, 3)
    expect(html).not.toContain('<img')
  })
})
