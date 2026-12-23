import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ARTICLES_COMPTOIR } from './hub'
import { AMELIORATIONS, orbesEnVente } from './marchand'
import {
  RAYONS_MARCHAND,
  achetable,
  apresAchat,
  articlesDuRayon,
  badge,
  compteRayon,
  etatCourt,
  filtre,
  filtreSuivant,
  iconeArticleHTML,
  libelleBouton,
  tenu,
  type EtatRegistres,
} from './marchandVue'

const vide: EtatRegistres = {
  memoire: 0,
  orbes: [],
  tissees: [],
  verrous: [],
  ameliorations: [],
  servies: [],
}
const riche = { ...vide, memoire: 1000 }

describe('les rayons du marchand', () => {
  it('vendent exactement ce que le catalogue vend — les orbes non mystères, les améliorations, les provisions', () => {
    expect(RAYONS_MARCHAND.map((r) => r.id)).toEqual(['orbes', 'ameliorations', 'provisions'])
    expect(articlesDuRayon('orbes', vide).map((a) => a.id)).toEqual(orbesEnVente().map((o) => o.id))
    expect(articlesDuRayon('ameliorations', vide).map((a) => a.id)).toEqual(AMELIORATIONS.map((a) => a.id))
    expect(articlesDuRayon('provisions', vide).map((a) => a.id)).toEqual(ARTICLES_COMPTOIR.map((a) => a.id))
    // aucun orbe mystère n'est à l'étal
    // la solidification non plus : elle se gagne au nœud 1 (03/12)
    expect(articlesDuRayon('orbes', vide).some((a) => a.id === 'solidification')).toBe(false)
    // ni la vaporisation, au nœud 2 (23/12)
    expect(articlesDuRayon('orbes', vide).some((a) => a.id === 'vaporisation')).toBe(false)
    expect(articlesDuRayon('orbes', vide).some((a) => a.nom.includes('???'))).toBe(false)
  })

  it('un orbe se lit dans l’ordre : tissé, en poche, offert d’origine, sinon à vendre', () => {
    const etat = (s: Partial<EtatRegistres>, id: string) =>
      articlesDuRayon('orbes', { ...riche, ...s }).find((a) => a.id === id)!.etat
    expect(etat({ tissees: ['sublimation'] }, 'sublimation')).toBe('tissee')
    expect(etat({ orbes: ['sublimation'] }, 'sublimation')).toBe('en-poche')
    expect(etat({}, 'sublimation')).toBe('a-vendre')
    // la fusion est offerte d'origine — sauf verrou du scénario
    expect(etat({}, 'fusion')).toBe('offerte')
    expect(etat({ verrous: ['fusion'] }, 'fusion')).toBe('a-vendre')
    expect(etat({ verrous: ['fusion'], orbes: ['fusion'] }, 'fusion')).toBe('en-poche')
  })

  it('la mémoire décide entre à vendre et trop cher', () => {
    const a = articlesDuRayon('ameliorations', { ...vide, memoire: AMELIORATIONS[0].prix })
    expect(a[0].etat).toBe('a-vendre')
    expect(articlesDuRayon('ameliorations', vide)[0].etat).toBe('trop-cher')
    expect(articlesDuRayon('ameliorations', { ...riche, ameliorations: [AMELIORATIONS[0].id] })[0].etat).toBe('acquise')
    expect(articlesDuRayon('provisions', { ...riche, servies: ['clef'] }).find((a) => a.id === 'clef')!.etat).toBe('servie')
  })
})

describe('une amélioration qui exige une transformation', () => {
  const froid = (s: Partial<EtatRegistres>) =>
    articlesDuRayon('ameliorations', { ...riche, ...s }).find((a) => a.id === 'froid-interieur')!

  it('reste fermée tant que la glace manque, bourse pleine ou non, et dit ce qu’il faut', () => {
    const a = froid({})
    expect(a.etat).toBe('fermee')
    expect(achetable(a)).toBe(false)
    expect(tenu(a)).toBe(false)
    expect(etatCourt(a)).toBe('EXIGE SOLIDIFICATION')
    expect(libelleBouton(a)).toBe('D’ABORD LA SOLIDIFICATION')
    expect(apresAchat(a, 1000)).toBe('il faut d’abord la solidification')
  })

  it('se vend une fois la glace tissée, et se tient pour toujours', () => {
    expect(froid({ tissees: ['solidification'] }).etat).toBe('a-vendre')
    expect(froid({ tissees: ['solidification'], memoire: 59 }).etat).toBe('trop-cher')
    expect(froid({ ameliorations: ['froid-interieur'] }).etat).toBe('acquise')
  })
})

describe('les filtres et les mots', () => {
  const liste = articlesDuRayon('provisions', { ...vide, memoire: 4, servies: ['sac'] })

  it('ABORDABLES garde ce qui se paie, ACQUIS ce qu’on a déjà', () => {
    expect(filtre(liste, 'tous')).toHaveLength(liste.length)
    expect(filtre(liste, 'ok').every(achetable)).toBe(true)
    expect(filtre(liste, 'ok').map((a) => a.id)).toEqual(['viatique', 'clef'])
    expect(filtre(liste, 'tenus').map((a) => a.id)).toEqual(['sac'])
    expect(filtre(liste, 'tenus').every(tenu)).toBe(true)
  })

  it('le filtre tourne en boucle', () => {
    expect(filtreSuivant('tous')).toBe('ok')
    expect(filtreSuivant('ok')).toBe('tenus')
    expect(filtreSuivant('tenus')).toBe('tous')
  })

  it('les libellés disent l’état sans se contredire', () => {
    const sac = liste.find((a) => a.id === 'sac')!
    const secours = liste.find((a) => a.id === 'secours')!
    const clef = liste.find((a) => a.id === 'clef')!
    expect(badge(sac)).toBe('DÉJÀ SERVIE')
    expect(badge(clef)).toBe('')
    expect(etatCourt(sac)).toBe('DÉJÀ SERVIE')
    expect(etatCourt(secours)).toBe('TROP CHER')
    expect(etatCourt(clef)).toBe('PROCHAINE DESCENTE')
    expect(libelleBouton(clef)).toBe('ACHETER — 4 MÉMOIRE')
    expect(libelleBouton(secours)).toBe('MÉMOIRE INSUFFISANTE')
    expect(libelleBouton(sac)).toContain('SERVIE')
    expect(apresAchat(clef, 4)).toBe('reste 0 mémoire')
    expect(apresAchat(secours, 4)).toBe('manque 4 mémoire')
    expect(apresAchat(sac, 4)).toBe('déjà à vous')
    expect(compteRayon(liste)).toBe('1 acquis · 4')
    expect(compteRayon(filtre(liste, 'ok'))).toBe('2 articles')
  })
})

// UNE MONNAIE, UN SEUL DESSIN : l'échantillon de secours (la vie) et la
// mémoire, seule monnaie du marchand, prennent l'icône de la cérémonie ;
// orbes et améliorations n'ont pas de dessin rendu et gardent leur glyphe.
describe('les icônes du marchand', () => {
  const s: EtatRegistres = { ...vide, memoire: 99 }
  const provision = (id: string) => articlesDuRayon('provisions', s).find((a) => a.id === id)!

  it('l’échantillon de secours prend l’icône « secours » de la cérémonie', () => {
    const h = iconeArticleHTML(provision('secours'))
    expect(h).toContain('ico-ceremonie')
    expect(h).not.toContain(provision('secours').icone)
  })

  it('les autres articles gardent leur glyphe', () => {
    for (const a of [provision('clef'), ...articlesDuRayon('ameliorations', s), ...articlesDuRayon('orbes', s)]) {
      expect(iconeArticleHTML(a), a.id).toBe(`<i>${a.icone}</i>`)
    }
  })

  it('la bourse de mémoire porte l’icône « mémoire » de la cérémonie', () => {
    const ecran = readFileSync(new URL('./ecranMarchand.ts', import.meta.url), 'utf-8')
    expect(ecran).toMatch(/mr-bourse--memoire">\$\{iconeCeremonieHTML\('memoire'\)\}/)
    expect(ecran).not.toContain('<i>${a.icone}</i>')
  })
})
