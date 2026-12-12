// Ce que le banc tient : une ébauche qu'on ouvre ne doit ni être refusée,
// ni perdre une pièce à la lecture, ni arriver avec une erreur de Contrôle —
// et son code ne doit pas doubler celui d'un tableau livré, sinon
// ENREGISTRER l'ébauche retouchée écraserait le livré du même code.
import { describe, expect, it } from 'vitest'
import { TABLEAUX } from '../game/level'
import { checkLevel, parseLevel } from '../game/levelIO'
import { EBAUCHES } from './ebauches'

describe('les ébauches livrées avec l’éditeur', () => {
  it('ont des clés et des codes uniques, distincts des tableaux livrés', () => {
    const cles = EBAUCHES.map((e) => e.cle)
    expect(new Set(cles).size).toBe(cles.length)
    const codes = EBAUCHES.map((e) => (e.tableau as { code: string }).code)
    expect(new Set(codes).size).toBe(codes.length)
    const livres = new Set(TABLEAUX.map((t) => t.code))
    for (const c of codes) expect(livres.has(c), `le code ${c} double un tableau livré`).toBe(false)
  })

  for (const e of EBAUCHES) {
    it(`« ${e.nom} » se lit sans rejet et passe le Contrôle sans erreur`, () => {
      const { level, rejets } = parseLevel(JSON.parse(JSON.stringify(e.tableau)))
      expect(level, rejets.join(' · ')).not.toBeNull()
      expect(rejets).toEqual([])
      const erreurs = checkLevel(level!).filter((v) => v.niveau === 'erreur')
      expect(erreurs.map((v) => v.message)).toEqual([])
      // le sas et le départ ne sont pas collés au bord à mi-hauteur : le tube
      // du module y arrive et semblerait traverser la paroi (vu en jeu le 04/12)
      const b = level!.bounds
      for (const x of level!.boxes) {
        const auBord = x.minX <= b.minX + 1 || x.maxX >= b.maxX - 1
        const aMiHauteur = x.minY < 40 && x.maxY > -40
        const traversant = x.minY <= b.minY + 1 || x.maxY >= b.maxY - 1 // une cloison ou une bande de vide de bord à bord
        expect(auBord && aMiHauteur && !traversant, `un bloc de « ${e.nom} » est collé au bord à mi-hauteur`).toBe(false)
      }
    })
  }
})
