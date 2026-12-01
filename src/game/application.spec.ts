import { describe, expect, it } from 'vitest'
import { URL_APPLICATION, dansApplication, pontApplication, texteVersion } from './application'

describe("le lien vers l'application", () => {
  it('vise la page de publication « application » du dépôt', () => {
    expect(URL_APPLICATION).toBe('https://github.com/JuOrga/Sujet21/releases/tag/application')
  })
  it("se tait dans l'application, parle partout ailleurs", () => {
    const pont = { sujet21Application: { quitte: () => {} } }
    // l'application d'aujourd'hui : le site en ligne, en https, avec le pont
    expect(dansApplication(pont, 'https:')).toBe(true)
    // les premiers zips : le jeu embarqué, protocole maison, sans pont
    expect(dansApplication({}, 'sujet21:')).toBe(true)
    // un navigateur
    expect(dansApplication({}, 'https:')).toBe(false)
    expect(dansApplication({}, 'http:')).toBe(false)
  })
  it("QUITTER LE JEU n'existe qu'avec le pont de l'application", () => {
    expect(pontApplication({})).toBeNull()
    expect(pontApplication({ sujet21Application: {} })).toBeNull()
    expect(pontApplication({ sujet21Application: { quitte: 'non' } })).toBeNull()
    let quitte = 0
    const pont = pontApplication({ sujet21Application: { quitte: () => quitte++ } })
    pont?.quitte()
    expect(quitte).toBe(1)
  })
  it("le coin de l'accueil porte aussi la version de l'application", () => {
    expect(texteVersion('1.234', null)).toBe('v1.234')
    expect(texteVersion('1.234', { quitte: () => {} })).toBe('v1.234')
    expect(texteVersion('1.234', { quitte: () => {}, version: '0.2.0' })).toBe('v1.234 · app 0.2.0')
  })
})
