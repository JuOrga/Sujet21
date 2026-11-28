import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// LE NUMÉRO DE FUITE COMPTE LES RUNS. Il comptait les dispersions : une run
// sauvée par deux échantillons de secours avançait de trois numéros, et une
// run bouclée ou abandonnée d'aucun. Le lore (docs/lore.md §5) veut une
// fuite par run, quelle qu'en soit l'issue : perdue, bouclée, abandonnée.
//
// main.ts ne s'importe pas en test : on lit sa source, comme
// main-essaiSansButin.spec.ts.

const SRC = readFileSync(new URL('./main.ts', import.meta.url), 'utf-8')

/** Le corps d'une fonction du module, jusqu'à sa première accolade de fin. */
const corps = (nom: string): string =>
  SRC.match(new RegExp(`function ${nom}\\([^)]*\\)[^{]*\\{([\\s\\S]*?)\\n\\}`))?.[1] ?? ''

describe('une fuite par run', () => {
  it('le retour à la cuve (perdue ou bouclée) clôt la fuite, hors essai', () => {
    expect(corps('retourAuLabo')).toMatch(/if \(!testLevel\) records\.noteFuite\(\)/)
  })

  it('l’abandon clôt la fuite, aux conditions du bouton QUITTER', () => {
    expect(corps('quitteAuMenu')).toMatch(/if \(!auHub && !testLevel && hasPlayed\) records\.noteFuite\(\)/)
    expect(corps('majBoutonsRun')).toContain('btnAband.hidden = auHub || !!testLevel || !hasPlayed')
  })

  it('nulle part ailleurs : une run ne se compte pas deux fois', () => {
    expect(SRC.match(/records\.noteFuite\(\)/g)).toHaveLength(2)
  })

  it('le hub et la scène de fin disent « FUITE Nº »', () => {
    expect(SRC).toContain('recEssai.textContent = `FUITE Nº ${records.essaiNumber()}`')
    expect(SRC).toMatch(/titresFin\(issue, vide\.prise, records\.essaiNumber\(\)\)/)
    expect(SRC).not.toContain('ÉCHANTILLON Nº')
  })
})
