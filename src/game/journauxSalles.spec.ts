// LES JOURNAUX DES SALLES PARLENT LA LANGUE DES SCIENTIFIQUES (lore, S3).
//
// La bible (docs/lore.md §3) pose la limite d'écriture : un scientifique
// peut s'étonner, jamais affirmer que le liquide pense. Les anciens
// journaux la franchissaient (« ce n'est plus un échantillon, c'est un
// équipier », « je ne sais plus lequel de nous deux conçoit les essais »),
// sous la signature d'un personnage supprimé du lore. Ces tests gardent
// les textes livrés ET la proposition pour la bibliothèque publiée
// (ops/journaux-salles.json) de ce côté de la limite, et dans la forme à
// paliers commune (les [crochets] du palier 2, src/game/paliers.ts).

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TABLEAUX, TABLEAUX_ECOLE, TABLEAUX_GAMME, TABLEAUX_PALIERS } from './level'
import { TABLEAU_HUB, TABLEAU_HUB_COMPACT } from './hub'
import { TABLEAU_HUB_ROTONDE } from './hubRotonde'

interface Salle {
  id: string
  code: string
  nom: string
  avant: string
  apres: string
}
const { salles } = JSON.parse(
  readFileSync(new URL('../../ops/journaux-salles.json', import.meta.url), 'utf-8'),
) as { salles: Salle[] }

const LIVRES = [
  ...TABLEAUX,
  ...TABLEAUX_ECOLE,
  ...TABLEAUX_GAMME,
  ...TABLEAUX_PALIERS,
  TABLEAU_HUB,
  TABLEAU_HUB_COMPACT,
  TABLEAU_HUB_ROTONDE,
]

// Ce qui CONCLUT à un être pensant, ou ramène le personnage retiré. Une
// supposition (« une constance… inhabituelle ») reste permise : elle n'est
// pas dans cette liste.
const INTERDITS = [/Véga/, /équipier/i, /il pense/i, /conscien/i, /lequel de nous deux/i, /il a compris/i, /curiosité/i]

const sansCrochets = (t: string): string => t.replace(/\\?[[\]]/g, '')

describe('les journaux des salles (lore S3)', () => {
  it('la proposition couvre les 83 salles relevées, une fois chacune', () => {
    expect(salles).toHaveLength(83)
    expect(new Set(salles.map((s) => s.id)).size).toBe(83)
  })

  it('aucun nouveau journal ne franchit la limite d’écriture', () => {
    for (const s of salles) for (const motif of INTERDITS) expect(s.apres, s.id).not.toMatch(motif)
  })

  it('aucun journal livré ne la franchit non plus', () => {
    for (const l of LIVRES) for (const motif of INTERDITS) expect(l.journal, l.name).not.toMatch(motif)
  })

  it('les crochets du palier 2 sont équilibrés et jamais imbriqués', () => {
    for (const t of [...salles.map((s) => s.apres), ...LIVRES.map((l) => l.journal)]) {
      let ouvert = false
      for (const c of t.replace(/\\[[\]]/g, '')) {
        if (c === '[') {
          expect(ouvert, t).toBe(false)
          ouvert = true
        } else if (c === ']') {
          expect(ouvert, t).toBe(true)
          ouvert = false
        }
      }
      expect(ouvert, t).toBe(false)
    }
  })

  it('chaque nouveau journal passe le contrôle de l’éditeur (40 caractères lus) et laisse lire quelques mots au palier 2', () => {
    for (const s of salles) {
      expect(sansCrochets(s.apres).trim().length, s.id).toBeGreaterThanOrEqual(40)
      expect(s.apres, s.id).toMatch(/\[[^\]]+\]/)
    }
  })

  it('le texte relevé est bien l’ancien : signé du personnage retiré, ou le texte par défaut', () => {
    for (const s of salles) expect(s.avant, s.id).toMatch(/Véga|^Entrée de journal du protocole/)
  })
})
