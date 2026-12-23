import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// LE BRANCHEMENT DE LA PRISE EN MAIN dans le jeu (la règle elle-même est
// testée dans game/priseEnMain.spec.ts). main.ts ne s'importe pas en test (il
// bâtit la page en se chargeant) : on lit sa source.

const SRC = readFileSync(new URL('./main.ts', import.meta.url), 'utf-8')
const HTML = readFileSync(new URL('../index.html', import.meta.url), 'utf-8')
const corps = (nom: string): string => {
  const de = SRC.search(new RegExp(`\\nfunction ${nom}\\(`))
  return de < 0 ? '' : SRC.slice(de, SRC.indexOf('\n}\n', de))
}

describe('le réveil', () => {
  it('la signature attend le premier retour, et rien ne la réclame avant', () => {
    expect(SRC).toContain("if (manque() && pem.etape === 'finie') montre()")
    expect(corps('requireName')).toContain("if (pem.etape !== 'finie') return false")
    expect(corps('retourAuLabo')).toMatch(/entrerHub\(\)\s+majBoutonsRun\(\)\s+if \(premierRetour\) demandeSignature\(\)/)
  })

  it('sans nom, rien ne part aux tableaux partagés', () => {
    expect(SRC).toMatch(/if \(!sasOutil && records\.operator\(\)\)\s+pushTableauRecord\(/)
    expect(SRC).toMatch(/if \(!sasOutil && records\.operator\(\)\)\s+pushExpeditionRecord\(/)
  })

  it('le hub éteint ne répond pas : plots, pupitres, banc, étal, sas de côté', () => {
    expect(SRC).toContain('const plotsNiveau = eteint ? [] : (level.plots ?? [])')
    expect(SRC).toContain('const pupitres = eteint ? [] : (level.pupitres ?? [])')
    expect(SRC).toContain('const zonesHub = salleHub() && !eteint && !sim.dispersed ?')
    expect(SRC).toContain('const zonesSas = auSasDuHub && !eteint ? zonesDuHub(level) : null')
    expect(SRC).toContain('if (salleHub() && !eteint && !sim.dispersed && !(level.pupitres')
  })

  it('le sas mène droit à la première salle, tirée comme les autres', () => {
    expect(SRC).toMatch(/if \(pem\.etape === 'reveil'\) \{\s+gardePem\(\{ \.\.\.pem, etape: 'descente' \}\)\s+newExpedition\('premiere'\)/)
    const f = corps('ouvrePremiereDescente')
    expect(f).toContain('propositionsVoie(playedLevels())')
    expect(f).toContain('prendSalleVoie(c)')
  })
})

describe('la première descente', () => {
  it('le calque des mécanismes se peint aussi pour une phrase ou la nuit du hub', () => {
    expect(corps('drawMecanismes')).toContain('(leconMur || auReveil() ? 1 : 0)')
  })

  it('les deux premières salles vont droit aux portes', () => {
    expect(corps('montreMiseEnBonbonne')).toMatch(/if \(premiereDescente\(\) && finAllegee\(pem, run\.conclues\)/)
  })

  it('relancer et bannir attendent la deuxième', () => {
    expect(corps('mbPoseOutils')).toMatch(/if \(premiereDescente\(\)\) return\s+barre\.hidden = false/)
  })

  it('trophées et fiches se taisent jusqu’au retour', () => {
    expect(corps('majToast')).toContain("const enSourdine = pem.etape !== 'finie'")
  })

  it('le bouton SE RASSEMBLER agit sans pointeur dans la salle : le pas physique l’écoute', () => {
    expect(SRC).toMatch(/pousseeFantome = null\s+if \(\s+\(input\.aimActive \|\| boutonRassemble\) &&/)
    expect(SRC).toContain('} else if (rassembleAuCentre) sim.rassemble(params.dt)')
  })

  it('la phrase ne promet que ce que le rappel atteint', () => {
    const portee = 'Math.max(rmsRadius * 2.5, params.kernelRadius * 6)'
    expect(corps('partDetachee')).toContain(portee)
    const solveur = readFileSync(new URL('./sim/solver.ts', import.meta.url), 'utf-8')
    expect(solveur).toContain('const capture = Math.max(this.stats.rmsRadius * 2.5, p.kernelRadius * 6)')
  })

  it('le premier tirage est offert, sans bourse ni prix', () => {
    expect(SRC).toContain('premierTirage() ? cartes.map((c) => ({ ...c, prix: 0 })) : cartes')
    expect(SRC).toMatch(/\(premierTirage\(\)\s+\? 'VOTRE PREMIER INSTRUMENT'/)
  })

  it('jamais dans un essai ni au hub', () => {
    expect(corps('premiereDescente')).toContain("return pem.etape === 'descente' && !auHub && testLevel === null")
  })

  it('la feuille cache chaque élément que le jeu retient', () => {
    for (const c of SRC.matchAll(/b\.toggle\('(pem-[a-z-]+)'/g)) expect(HTML, c[1]).toContain(`body.${c[1]} `)
  })
})

describe('refaire la prise en main', () => {
  it('repart du réveil, et prévient quand une descente se perdrait', () => {
    const bouton = SRC.match(/protoRejouer\?\.addEventListener\('click'[\s\S]*?\n\}\)/)?.[0] ?? ''
    expect(bouton).toContain('CONFIRMER — LA DESCENTE SERA PERDUE')
    expect(bouton).toMatch(/quitteAuMenu\(\)[^\n]*\n\s*gardePem\(priseEnMainNeuve\(\)\)/)
    expect(bouton).toContain('entrerHub()')
  })
})
