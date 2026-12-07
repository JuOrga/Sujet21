// LE CONTRÔLE QUI MONTRE (07/12) : un message qui met en cause UN élément
// dit lequel (Verdict.ou), l'atelier du joueur le garde en le redisant, et
// l'éditeur sait le cadrer. Avant, « Une porte est asservie au canal nº 4 »
// laissait chercher laquelle parmi toutes les portes de la salle.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { LevelDef } from '../game/level'
import { checkLevel } from '../game/levelIO'
import { cadreDuLieu, vueSurCadre } from './controle'
import { verdictsJoueur } from './profilJoueur'
import { ZOOM_MAX, ZOOM_MIN } from './zoomVue'

const salle = (extra: Partial<LevelDef> = {}): LevelDef => ({
  name: 'Essai',
  code: 'J-BROUILLON',
  journal: '',
  bounds: { minX: -1200, minY: -750, maxX: 1200, maxY: 750 },
  spawn: { x: -950, y: 0, n: 900 },
  exit: { minX: 1040, minY: -120, maxX: 1180, maxY: 120 },
  boxes: [{ minX: -100, minY: 300, maxX: 100, maxY: 330, material: 0 }],
  sponges: [],
  labels: [],
  ...extra,
})

describe('un verdict désigne l’élément en faute', () => {
  it('la porte au canal orphelin : la DEUXIÈME, pas la première', () => {
    const l = salle({
      cibles: [{ x: 0, y: -300, r: 26 }],
      lasers: [{ x: -600, y: -300, angle: 0 }],
      portes: [
        { minX: 300, minY: -200, maxX: 330, maxY: 200, canal: 1 },
        { minX: 600, minY: -200, maxX: 630, maxY: 200, canal: 4 },
      ],
    })
    const v = checkLevel(l).find((x) => x.message.startsWith('Une porte est asservie'))
    expect(v?.ou).toEqual({ kind: 'porte', index: 1 })
  })

  it('le départ, le sas, la lampe, le puits : chacun se désigne', () => {
    const l = salle({
      spawn: { x: -950, y: 0, n: 900, impulsion: { angle: 0, vitesse: 1e6 } },
      exit: { minX: 1040, minY: -10, maxX: 1060, maxY: 10 },
      lumieres: [{ x: 0, y: 0 }, { x: 5000, y: 0 }],
      puits: [{ x: 0, y: 0 }, { x: 100, y: 0 }],
    })
    const ou = (debut: string): unknown => checkLevel(l).find((x) => x.message.startsWith(debut))?.ou
    expect(ou('L’impulsion de départ')).toEqual({ kind: 'spawn' })
    expect(ou('Le sas est trop petit')).toEqual({ kind: 'exit' })
    expect(ou('Une lampe est hors de la cuve')).toEqual({ kind: 'lumiere', index: 1 })
    expect(ou('Deux cœurs de puits')).toEqual({ kind: 'puits', index: 1 })
  })

  it('un verdict sur la salle entière ne désigne rien', () => {
    const v = checkLevel(salle()).find((x) => x.message.startsWith('L’entrée de journal'))
    expect(v).toBeDefined()
    expect(v?.ou).toBeUndefined()
  })

  it('l’atelier du joueur redit le message ET garde l’élément', () => {
    const l = salle({ portes: [{ minX: 500, minY: -200, maxX: 530, maxY: 200, canal: 4 }] })
    const porte = verdictsJoueur(checkLevel(l)).find((x) => x.message.includes('porte'))
    expect(porte?.message).not.toMatch(/canal/)
    expect(porte?.ou).toEqual({ kind: 'porte', index: 0 })
  })
})

describe('le cadre de l’élément', () => {
  it('un rectangle se cadre tel quel, un point dans un carré autour de lui', () => {
    const l = salle({ lumieres: [{ x: 100, y: 50 }], portes: [{ minX: 500, minY: -200, maxX: 530, maxY: 200, canal: 4 }] })
    expect(cadreDuLieu(l, { kind: 'porte', index: 0 })).toEqual({ minX: 500, minY: -200, maxX: 530, maxY: 200 })
    expect(cadreDuLieu(l, { kind: 'lumiere', index: 0 })).toEqual({ minX: -100, minY: -150, maxX: 300, maxY: 250 })
    expect(cadreDuLieu(l, { kind: 'exit' })).toEqual(l.exit)
  })

  it('un rail se cadre sur tout son tracé', () => {
    const l = salle({ rails: [{ points: [{ x: -300, y: 10 }, { x: 0, y: 400 }, { x: 250, y: -20 }] }] })
    expect(cadreDuLieu(l, { kind: 'rail', index: 0 })).toEqual({ minX: -300, minY: -20, maxX: 250, maxY: 400 })
  })

  it('un élément supprimé depuis ne se cadre plus (le message reste du texte)', () => {
    expect(cadreDuLieu(salle(), { kind: 'porte', index: 3 })).toBeNull()
  })

  it('la vue se centre dessus, le cadre au tiers, dans les bornes du zoom', () => {
    const v = vueSurCadre({ minX: 0, minY: 0, maxX: 400, maxY: 200 }, 1200, 600, ZOOM_MIN, ZOOM_MAX)
    expect(v).toEqual({ camX: 200, camY: 100, zoom: 1 })
    // un cadre minuscule ne fait pas plonger plus loin que la roulette
    expect(vueSurCadre({ minX: 0, minY: 0, maxX: 1, maxY: 1 }, 1200, 600, ZOOM_MIN, ZOOM_MAX).zoom).toBe(ZOOM_MAX)
  })
})

describe('l’éditeur en fait un bouton', () => {
  const ED = readFileSync(new URL('./editor.ts', import.meta.url), 'utf-8')
  it('le message qui désigne un élément devient un bouton qui le montre', () => {
    expect(ED).toMatch(/x\.ou && cadreDuLieu\(this\.level, x\.ou\)[\s\S]{0,80}<button type="button" class="\$\{classe\} ed-v-lieu"/)
    expect(ED).toMatch(/addEventListener\('click', \(\) => this\.montreLieu\(ou\)\)/)
  })
})
