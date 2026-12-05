import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { placeDe } from './carteNeoRegles'
import { MORCEAUX, lieuMusical, morceauDuLieu } from './musiquesLieux'

describe('les morceaux de lieu', () => {
  it('le hub passe devant le module resté posé sur la carte', () => {
    // au retour d'une run, carteRun.module désigne encore le dernier biome
    expect(lieuMusical(true, placeDe('T3'))).toBe('hub')
  })

  it('la rangée du biome dit son état : haut glace, milieu liquide, bas gaz', () => {
    expect(lieuMusical(false, placeDe('T1'))).toBe('glace')
    expect(lieuMusical(false, placeDe('C2'))).toBe('liquide')
    expect(lieuMusical(false, placeDe('P3'))).toBe('gaz')
  })

  it('l’Observatoire a son morceau', () => {
    expect(lieuMusical(false, placeDe('OBS'))).toBe('observatoire')
    expect(morceauDuLieu('observatoire')).toBe('ahhh')
  })

  it('nœuds, antichambre et tableau hors carte : pas de lieu', () => {
    for (const id of ['N1', 'ANTI', 'ZZZ']) expect(lieuMusical(false, placeDe(id))).toBeNull()
    expect(lieuMusical(false, null)).toBeNull()
  })

  it('un lieu sans morceau garde la paire de cuves (le liquide, pour l’instant)', () => {
    expect(morceauDuLieu('liquide')).toBeNull()
    expect(morceauDuLieu(null)).toBeNull()
    expect(morceauDuLieu('hub')).toBe('orbital-silence')
    expect(morceauDuLieu('glace')).toBe('cryogenic-silence')
    expect(morceauDuLieu('gaz')).toBe('pressure-build')
  })

  it('chaque morceau nommé existe dans public/sound/', () => {
    // un nom mal recopié ne lève rien en jeu : le flux échoue et le lieu se tait
    for (const m of Object.values(MORCEAUX)) {
      expect(existsSync(join(__dirname, '../../public/sound', `${m!.fichier}.mp3`))).toBe(true)
    }
  })
})
