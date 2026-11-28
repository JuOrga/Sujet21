import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// LE DÉPÔT DE LA DERNIÈRE MORT, câblé dans main.ts (chantier L4 du lore).
// main.ts ne s'importe pas en test : on lit sa source, comme
// main-continuer.spec.ts. Chaque règle tranchée le 28/11 a sa ligne.

const SRC = readFileSync(new URL('./main.ts', import.meta.url), 'utf-8')

const corps = (nom: string): string =>
  SRC.match(new RegExp(`function ${nom}\\([^)]*\\)[^{]*\\{([\\s\\S]*?)\\n\\}`))?.[1] ?? ''

describe('quand le dépôt se pose', () => {
  it('la mort sur le DERNIER échantillon en pose un, avant la purge du retour', () => {
    const f = corps('afficheDispersion')
    const reprise = f.indexOf("ecranDispersion = 'relance'")
    const fin = f.indexOf("ecranDispersion = 'fin'")
    const pose = f.indexOf("poseDepot('mort')")
    expect(reprise).toBeGreaterThan(-1)
    // la reprise sur échantillon de secours (avant) n'en pose aucun
    expect(pose).toBeGreaterThan(fin)
    expect(f.slice(0, fin)).not.toContain('poseDepot')
  })

  it('l’abandon en pose un, sauf après une mort déjà déposée ou une expédition bouclée', () => {
    const f = corps('quitteAuMenu')
    expect(f).toMatch(/!run\.ended && ecranDispersion !== 'fin'\) poseDepot\('abandon'\)/)
    // avant la purge de la bourse
    expect(f.indexOf("poseDepot('abandon')")).toBeLessThan(f.indexOf('purgeCondensat()'))
  })

  it('le dépôt garde les deux tiers de la bourse et REMPLACE le précédent', () => {
    const f = corps('poseDepot')
    expect(f).toContain('cl: clDuDepot(condensat)')
    expect(f).toContain('coffre.stockage.setItem(CLE_DEPOT')
    expect(f).toContain('if (testLevel) return')
  })
})

describe('quand le dépôt se rend ou s’efface', () => {
  it('y passer rend le dépôt et cinq de mémoire, une seule fois', () => {
    const f = corps('recupereDepot')
    expect(f).toContain('gagneCondensat(d.cl)')
    expect(f).toContain('records.gagneMemoire(MEMOIRE_DEPOT)')
    expect(f.indexOf('effaceDepot()')).toBeLessThan(f.indexOf('gagneCondensat(d.cl)'))
  })

  it('au contact de l’auréole, ou au plus tard au sas de la salle', () => {
    expect(SRC).toMatch(/absorbePastilles\(\[aureoleDepot\][\s\S]{0,200}recupereDepot\(\)/)
    expect(SRC).toMatch(/if \(run\.dansDepot\) recupereDepot\(\)\s*\n\s*const condSas = condensatDuSas/)
  })

  it('une expédition bouclée à l’Observatoire efface le dépôt en attente', () => {
    expect(SRC).toMatch(/gagneMemoireRun\(10\)[^\n]*\n[\s\S]{0,300}if \(!sasOutil\) effaceDepot\(\)/)
  })
})

describe('la salle du dépôt dans la run suivante', () => {
  it('s’injecte au premier module à salles qu’on entre, et y reste', () => {
    expect(corps('entreModuleRun')).toContain('if (m && !run.depotModule && depotRecoit(m) && depotEnAttente()) run.depotModule = m.id')
    expect(corps('miniCarteDuModule')).toContain('avecDepot(m) ? injecteDepot(mc) : mc')
    // une run neuve repart sans module élu ; la sauvegarde s'en souvient
    expect(corps('newExpedition')).toContain('run.depotModule = null')
    expect(corps('sauveRun')).toContain('depotModule: run.depotModule')
    expect(corps('reprendreRun')).toContain('run.depotModule = save.depotModule ?? null')
  })

  it('la porte du dépôt rouvre la salle de la mort, et l’auréole s’y pose', () => {
    expect(corps('propositionsVoie')).toMatch(/const salleDepot = depot \? salleDuDepot\(depot\) : null/)
    expect(SRC).toContain('run.dansDepot = c.depot === true')
    expect(SRC).toMatch(/const depotIci = run\.dansDepot && !testLevel/)
  })
})
