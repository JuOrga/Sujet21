import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { centreDeSalle, imageDeLaVignette, imageDuModule, MODULES_BIOMES } from './coqueModules'
import { PAS_RANG, pasVoie } from './module2d'

// la serre et la chaufferie gardent leur coque en pièces : dix modules entiers
const DIX = ['collecteurs', 'cryostat', 'dortoir', 'echangeurs', 'infirmerie', 'laboratoire', 'pompage', 'puits', 'tokamak', 'turbines']
// la case d'une salle de la mini-carte, en largeurs de salle (carteNeo,
// CAISSON : 79 × 59 depuis le 02/12, sur un pas de rang de 226, qui vaut
// 1,35 largeur)
const CAISSON = { l: 0.472, h: 0.352 }

describe('les modules entiers des biomes', () => {
  it('les dix sont là, chacun avec son image et sa vignette', () => {
    expect(Object.keys(MODULES_BIOMES).sort()).toEqual(DIX)
    for (const biome of DIX) {
      expect(existsSync(new URL(`../../public/${imageDuModule(biome)}`, import.meta.url)), biome).toBe(true)
      expect(existsSync(new URL(`../../public/${imageDeLaVignette(biome)}`, import.meta.url)), biome).toBe(true)
    }
  })

  // la baie d'un module est trois sur deux (carteNeo) : une vignette d'une
  // autre proportion y serait étirée, et un cadrage qui sort de l'image
  // montrerait du vide
  it('chaque vignette est prise dans son image, trois sur deux', () => {
    for (const [biome, r] of Object.entries(MODULES_BIOMES)) {
      const v = r.vignette
      expect(v.x, biome).toBeGreaterThanOrEqual(0)
      expect(v.y, biome).toBeGreaterThanOrEqual(0)
      expect(v.x + v.l, biome).toBeLessThanOrEqual(r.largeur)
      expect(v.y + v.h, biome).toBeLessThanOrEqual(r.hauteur)
      expect(v.l / v.h, biome).toBeCloseTo(3 / 2, 2)
    }
  })

  // un repère faux ne se voit pas à la cuisson : la mini-carte tomberait à
  // côté de la coque, ou à cheval sur son bord
  it('la grille des salles tient tout entière dans chaque image', () => {
    for (const [biome, r] of Object.entries(MODULES_BIOMES)) {
      const hautGauche = centreDeSalle(r, 0, -1)
      const basDroit = centreDeSalle(r, r.rangs - 1, 1)
      const dx = (CAISSON.l / 2) * r.pxParSalle
      const dy = (CAISSON.h / 2) * r.pxParSalle
      expect(hautGauche.x - dx, biome).toBeGreaterThan(0)
      expect(hautGauche.y - dy, biome).toBeGreaterThan(0)
      expect(basDroit.x + dx, biome).toBeLessThan(r.largeur)
      expect(basDroit.y + dy, biome).toBeLessThan(r.hauteur)
    }
  })

  // LIVRÉES OPAQUES le 01/12 (le rendu n'avait pas son film transparent),
  // les images étaient des dalles noires qui cachaient le ciel derrière la
  // mini-carte. Elles sont découpées depuis (coque2d.py, decoupe) ; un
  // nouveau rendu opaque doit tomber ici, pas à l'écran
  it('chaque image de module est découpée de son fond : un WebP avec alpha', () => {
    for (const biome of DIX) {
      const o = readFileSync(new URL(`../../public/${imageDuModule(biome)}`, import.meta.url))
      expect(o.subarray(12, 16).toString('latin1'), biome).toBe('VP8X')
      // le drapeau « alpha » de l'en-tête étendu, et le morceau d'alpha lui-même
      expect(o[20] & 0x10, biome).toBe(0x10)
      expect(o.subarray(30, 34).toString('latin1'), biome).toBe('ALPH')
    }
  })

  // la carte cadre le module sur son contenu : une boîte fausse, et la
  // silhouette sort de l'écran ou la grille sort du cadre
  it('la boîte du contenu tient dans l’image et contient la grille', () => {
    for (const [biome, r] of Object.entries(MODULES_BIOMES)) {
      const c = r.contenu
      expect(c.x, biome).toBeGreaterThanOrEqual(0)
      expect(c.y, biome).toBeGreaterThanOrEqual(0)
      expect(c.x + c.l, biome).toBeLessThanOrEqual(r.largeur)
      expect(c.y + c.h, biome).toBeLessThanOrEqual(r.hauteur)
      const hautGauche = centreDeSalle(r, 0, -1)
      const basDroit = centreDeSalle(r, r.rangs - 1, 1)
      const dx = (CAISSON.l / 2) * r.pxParSalle
      const dy = (CAISSON.h / 2) * r.pxParSalle
      expect(hautGauche.x - dx, biome).toBeGreaterThan(c.x)
      expect(hautGauche.y - dy, biome).toBeGreaterThan(c.y)
      expect(basDroit.x + dx, biome).toBeLessThan(c.x + c.l)
      expect(basDroit.y + dy, biome).toBeLessThan(c.y + c.h)
    }
  })

  // Blender recopie ces deux pas à la main (biomes_module.py, PAS_R et PAS_V) :
  // si le moteur change les siens, les images ne tombent plus sous les salles
  it('les pas sont ceux du moteur, à l’échelle du rendu', () => {
    for (const [biome, r] of Object.entries(MODULES_BIOMES)) {
      expect(r.pasRang / r.pxParSalle, biome).toBeCloseTo(PAS_RANG, 3)
      expect(r.pasVoie / r.pxParSalle, biome).toBeCloseTo(pasVoie(2 / 3), 3)
    }
  })
})
