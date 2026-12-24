import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// LES LEÇONS des nœuds 1 (glace) et 2 (vapeur), câblées dans main.ts (docs/mecaniques-biomes.md
// §4 bis). main.ts ne s'importe pas en test : on lit sa source, comme
// main-depot.spec.ts.

const SRC = readFileSync(new URL('./main.ts', import.meta.url), 'utf-8')

const corps = (nom: string): string =>
  SRC.match(new RegExp(`function ${nom}\\([^)]*\\)[^{]*\\{([\\s\\S]*?)\\n\\}`))?.[1] ?? ''

describe('la porte des nœuds 1 et 2', () => {
  it('tant que l’état du nœud manque, sa leçon est la SEULE porte — avant toute pioche', () => {
    const f = corps('propositionsVoie')
    const lecon = f.indexOf('leconPour(module.id, orbesAcquis())')
    expect(lecon).toBeGreaterThan(-1)
    expect(f.slice(lecon, lecon + 600)).toContain('lv: lecon.tableau')
    expect(f.slice(lecon, lecon + 600)).toContain('lecon: true')
    // la leçon passe avant le dépôt et la pioche du pool
    expect(lecon).toBeLessThan(f.indexOf('salleDuDepot('))
    expect(lecon).toBeLessThan(f.indexOf('piocheDuPool(p.mecanique'))
  })

  it('choisie, elle s’intercale sans aller au butin', () => {
    const f = corps('prendSalleVoie')
    expect(f).toMatch(/if \(c\.lecon\) voieGenereeChoisie = c\.lv\s+else if \(c\.generee\)/)
  })
})

describe('un nœud est un seul niveau', () => {
  it('les portes d’un nœud se réduisent à une carte, dans l’habillage du choix', () => {
    expect(SRC).toContain("return module && placeDe(module.id).genre === 'noeud' ? [carteDuNoeud(cartes)] : cartes")
    const f = corps('carteDuNoeud')
    expect(f).toContain('c.voie === 1')
  })

  it('la mini-carte d’un nœud n’a qu’une salle — pas trois caissons dont un seul s’ouvre', () => {
    expect(corps('tisseModule')).toContain("return placeDe(m.id).genre === 'noeud' ? aUneVoie(mc) : mc")
  })

  it('sans tissage non plus, un nœud ne propose qu’une carte', () => {
    expect(corps('propositionsVoie')).toContain("if (cartes.length >= 1 && module && placeDe(module.id).genre === 'noeud') return [carteDuNoeud(cartes)]")
  })
})

describe('l’orbe d’éveil', () => {
  it('se pose à l’entrée de la salle tant que sa transformation n’est pas tenue', () => {
    expect(SRC).toMatch(/orbeEveilEssai =\s+oe && !transfoTenue\(oe\.transfo, records\.eveilAcquis\(\), records\.verrousCycle\(\)\)/)
  })

  it('se sème aussi dans la salle de départ, posée sans essai remis à zéro', () => {
    expect(corps('poseLevel')).toContain('if (level.code !== orbeEveilPour) semeOrbeEveil()')
    expect(corps('resetLasers')).toContain('semeOrbeEveil()')
  })

  it('le calque des mécanismes se peint pour elle seule — la leçon n’a rien d’autre à y poser', () => {
    expect(corps('drawMecanismes')).toContain('(orbeEveilEssai || ceremonieEveil ? 1 : 0)')
  })

  it('bue, elle tisse la transformation — jamais sous un outil ni par l’aide de conception', () => {
    const f = corps('absorbeOrbeEveil')
    expect(f).toContain('const reel = !testLevel && !leconParAide')
    expect(f).toContain('records.recoitTransfo(o.transfo)')
    expect(f).toContain('transfoADevoiler = o.transfo')
    expect(f).toContain('posePhrase(o)')
  })

  it('par l’aide de conception, la transformation est prêtée : la salle demande de s’en servir', () => {
    expect(corps('absorbeOrbeEveil')).toContain('if (!testLevel && leconParAide) eveilPrete = o.transfo')
    expect(corps('semeOrbeEveil')).toContain('eveilPrete = null')
    expect(SRC).toContain('transfoTenue(t.id, eveilEnMain(), records.verrousCycle())')
    // au nœud 2 on tient déjà la glace du nœud 1
    expect(corps('eveilEnMain')).toContain('leconParAide?.colonne === 2) acquis.push(LECONS[0].orbe)')
  })

  it('la cérémonie gèle le corps, puis désigne le bouton — au rythme de SA phrase', () => {
    expect(SRC).toContain('tempsEveil(performance.now() / 1000 - ceremonieEveil.t0, phraseEveil(ceremonieEveil.transfo).length)')
    expect(SRC).toContain("if (goute === 'glace') sim.freezeIntent = true")
    // la vapeur se goûte SANS péage : posée sur le solveur, jamais sur les boutons
    expect(SRC).toContain("else if (goute === 'vapeur') sim.gasIntent = true")
    expect(corps('majBoutonEveil')).toContain("stateGlace.classList.toggle('st-eveil', etat === 'glace')")
  })

  it('le plan suivant anime les coursives que la transformation ouvre, une fois', () => {
    const f = corps('sourceStationNeo')
    expect(f).toContain('cond?.orbe === transfoADevoiler')
    expect(f).toContain('transfoADevoiler = null')
    expect(f).toContain('devoile: true')
  })

  it('le sas ne rend plus l’orbe : c’est l’orbe qu’on boit', () => {
    expect(SRC).toContain('const orbeRendu = sasOutil ? null : prendOrbeDuModule()')
    expect(SRC).not.toContain('prendLeconGlace')
  })

  it('l’écran des mémoires dit où se gagne un orbe qui n’est plus à l’étal', () => {
    expect(SRC).toContain('ORBE MANQUANT · ${ouSeGagne(t.id) ?? `${t.cout} AU MARCHAND`}')
  })
})
