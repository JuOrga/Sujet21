import { describe, expect, it } from 'vitest'
import { URL_APPLICATION, dansApplication } from './application'

describe("le lien vers l'application", () => {
  it('vise la page de publication « application » du dépôt', () => {
    expect(URL_APPLICATION).toBe('https://github.com/JuOrga/Sujet21/releases/tag/application')
  })
  it("se tait dans l'application (protocole sujet21:), parle partout ailleurs", () => {
    expect(dansApplication('sujet21:')).toBe(true)
    expect(dansApplication('https:')).toBe(false)
    expect(dansApplication('http:')).toBe(false)
  })
})
