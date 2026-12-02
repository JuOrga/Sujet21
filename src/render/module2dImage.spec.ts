import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PAS_X } from '../carteNeo/biomes'
import { poseEnJeu } from '../carteNeo/grilleJeu'
import { MODULES_BIOMES, centreDeSalle } from './coqueModules'
import { TOILE_MAX, centreCellule, fenetreProche, fenetreVue, miseEnPage, pasVoie, type Rect, type VueModule2d } from './module2d'
import { imageTient, miseEnPageImage } from './module2dImage'

const source = (f: string): string => readFileSync(new URL(f, import.meta.url), 'utf8')

// une salle du jeu (1068 de large, coque comprise à peu près), posée ailleurs
// qu'à l'origine : un décalage oublié ne passe pas
const salle = (hr: number): Rect => ({ minX: 300, maxX: 1500, minY: -200, maxY: -200 + 1200 * hr })
const vue = (rang: number, voie: number, rangs = 6, voies = 3): VueModule2d => ({ rangs, voies, rang, voie, joues: [], suivants: () => [] })

/** un point de la toile (pixels, y vers le bas) → le monde (y vers le haut) */
function versMonde(mp: ReturnType<typeof miseEnPageImage>, x: number, y: number): { x: number; y: number } {
  const ux = (mp.monde.maxX - mp.monde.minX) / mp.largeur
  const uy = (mp.monde.maxY - mp.monde.minY) / mp.hauteur
  return { x: mp.monde.minX + x * ux, y: mp.monde.maxY - y * uy }
}

describe('le module autour de la salle, quand son biome est une image', () => {
  // le défaut vécu (02/12) : derrière la mini-carte, le Cryostat ; en
  // dézoomant du tableau, la station étagée du moteur. Si la salle ne tombe
  // pas sur SA case de l'image, on a quitté une salle et on en retrouve une autre
  it('la salle jouée tombe sur la case de son rang et de sa voie, pour les dix modules', () => {
    for (const [cle, r] of Object.entries(MODULES_BIOMES))
      for (let rang = 0; rang < 6; rang++)
        for (let voie = 0; voie < 3; voie++) {
          const mp = miseEnPageImage(salle(0.66), vue(rang, voie), cle, r)
          const im = mp.image!
          const e = im.l / r.largeur
          const c = centreDeSalle(r, rang, voie - 1)
          expect((mp.salle.minX + mp.salle.maxX) / 2, `${cle} ${rang}-${voie} x`).toBeCloseTo(im.x + c.x * e, 3)
          expect((mp.salle.minY + mp.salle.maxY) / 2, `${cle} ${rang}-${voie} y`).toBeCloseTo(im.y + c.y * e, 2)
        }
  })

  it('le monde et la toile se répondent : le trou de la salle, reporté dans le monde, est la salle', () => {
    for (const hr of [0.5, 0.66, 1, 1.6]) {
      const s = salle(hr)
      const mp = miseEnPageImage(s, vue(4, 0), 'puits', MODULES_BIOMES.puits)
      const hg = versMonde(mp, mp.salle.minX, mp.salle.minY)
      const bd = versMonde(mp, mp.salle.maxX, mp.salle.maxY)
      expect(hg.x).toBeCloseTo(s.minX, 6)
      expect(hg.y).toBeCloseTo(s.maxY, 6)
      expect(bd.x).toBeCloseTo(s.maxX, 6)
      expect(bd.y).toBeCloseTo(s.minY, 6)
    }
  })

  // le même contrat que la coque montée : ce que le reste du jeu en lit
  it('les autres salles restent où le moteur les met (centreCellule), comme sous la coque montée', () => {
    const s = salle(0.66)
    const v = vue(2, 1)
    const r = MODULES_BIOMES.cryostat
    const mp = miseEnPageImage(s, v, 'cryostat', r)
    const e = mp.image!.l / r.largeur
    for (let rang = 0; rang < 6; rang++)
      for (let voie = 0; voie < 3; voie++) {
        const c = centreDeSalle(r, rang, voie - 1)
        const m = versMonde(mp, mp.image!.x + c.x * e, mp.image!.y + c.y * e)
        const attendu = centreCellule(s, v, rang, voie)
        expect(m.x, `${rang}-${voie}`).toBeCloseTo(attendu.x, 1)
        expect(m.y, `${rang}-${voie}`).toBeCloseTo(attendu.y, 1)
      }
  })

  it('la grille de la carte (poseEnJeu) pose ses rangs sur ceux de l’image', () => {
    const r = MODULES_BIOMES.tokamak
    const v = vue(3, 2)
    const mp = miseEnPageImage(salle(0.66), v, 'tokamak', r)
    const q = poseEnJeu(mp, v)
    const e = mp.image!.l / r.largeur
    // un rang de la grille vaut PAS_X unités : sur la toile, le pas de l'image
    expect(q.k * PAS_X).toBeCloseTo(r.pasRang * e, 3)
    for (let rang = 0; rang < 6; rang++) {
      const [x, y] = q.pos(rang, 1)
      if (rang === v.rang) continue
      const c = centreDeSalle(r, rang, 0)
      expect(q.ox + x * q.k, `rang ${rang}`).toBeCloseTo(mp.image!.x + c.x * e, 2)
      expect(q.oy + y * q.k, `rang ${rang}`).toBeCloseTo(mp.image!.y + c.y * e, 1)
    }
  })

  it('un module plus court est centré sur son image, comme derrière la mini-carte', () => {
    const r = MODULES_BIOMES.pompage
    const mp = miseEnPageImage(salle(0.66), vue(0, 1, 3), 'pompage', r)
    const e = mp.image!.l / r.largeur
    // trois salles pour une image de six : la première à un rang et demi
    expect((mp.salle.minX + mp.salle.maxX) / 2).toBeCloseTo(mp.image!.x + (r.rang0X + 1.5 * r.pasRang) * e, 3)
    expect(imageTient(r, 3)).toBe(true)
    expect(imageTient(r, 6)).toBe(true)
    expect(imageTient(r, 7)).toBe(false)
  })

  it('une salle haute écarte les voies au pas du moteur, sans étirer l’image', () => {
    const r = MODULES_BIOMES.laboratoire
    const hr = 2
    expect(pasVoie(hr)).toBeGreaterThan(r.pasVoie / r.pxParSalle)
    const mp = miseEnPageImage(salle(hr), vue(1, 0), 'laboratoire', r)
    const im = mp.image!
    // l'image garde ses proportions
    expect(im.l / im.h).toBeCloseTo(r.largeur / r.hauteur, 6)
    // la voie du milieu de la GRILLE reste sur celle de l'image
    const e = im.l / r.largeur
    const milieu = (mp.salle.minY + mp.salle.maxY) / 2 + pasVoie(hr) * mp.densite
    expect(milieu).toBeCloseTo(im.y + r.voieMilieuY * e, 2)
    expect(im.voile.y).toBeCloseTo(milieu, 6)
  })

  it('la toile est la boîte de ce que l’image montre, jamais plus fine qu’elle, et rien de la coque montée n’y reste', () => {
    for (const [cle, r] of Object.entries(MODULES_BIOMES)) {
      const mp = miseEnPageImage(salle(0.66), vue(5, 2), cle, r)
      expect(mp.densite, cle).toBeLessThanOrEqual(r.pxParSalle)
      expect(mp.largeur, cle).toBeLessThanOrEqual(TOILE_MAX)
      expect(mp.hauteur, cle).toBeLessThanOrEqual(TOILE_MAX)
      const e = mp.image!.l / r.largeur
      expect(mp.largeur, cle).toBe(Math.ceil(r.contenu.l * e))
      expect(mp.hauteur, cle).toBe(Math.ceil(r.contenu.h * e))
      // l'image couvre toute la toile
      expect(mp.image!.x, cle).toBeLessThanOrEqual(0)
      expect(mp.image!.y, cle).toBeLessThanOrEqual(0)
      expect(mp.image!.x + mp.image!.l, cle).toBeGreaterThanOrEqual(mp.largeur - 1)
      expect(mp.image!.y + mp.image!.h, cle).toBeGreaterThanOrEqual(mp.hauteur - 1)
      for (const k of ['silhouette', 'cellules', 'tubes', 'raccords', 'machines', 'elements', 'details', 'equipements'] as const) expect(mp[k], `${cle} ${k}`).toEqual([])
    }
  })

  it('les fenêtres fines du moteur s’y posent : autour de la salle, et sur la vue', () => {
    const s = salle(0.66)
    const mp = miseEnPageImage(s, vue(2, 1), 'cryostat', MODULES_BIOMES.cryostat)
    const fp = fenetreProche(mp)
    expect(fp.k).toBeGreaterThan(1)
    expect(fp.x).toBeGreaterThanOrEqual(0)
    expect(fp.x + fp.l).toBeLessThanOrEqual(mp.largeur)
    expect(fp.monde.minX).toBeLessThan(s.minX)
    expect(fp.monde.maxX).toBeGreaterThan(s.maxX)
    // la vue de jeu, la salle en plein écran : une fenêtre à la finesse de l'écran
    const fv = fenetreVue(mp, { minX: s.minX - 100, maxX: s.maxX + 100, minY: s.minY - 100, maxY: s.maxY + 100 }, 1.2)
    expect(fv).not.toBeNull()
    expect(fv!.k).toBeGreaterThan(1)
  })

  it('la coque montée, elle, ne porte pas d’image', () => {
    expect(miseEnPage(salle(0.66), vue(2, 1), 'etagee', 'cryo').image).toBeUndefined()
  })
})

describe('le branchement dans le jeu', () => {
  // lu dans les sources, comme le branchement de la carte (visuels.spec.ts) :
  // main.ts ne se charge pas dans un test, et c'est là que l'écart vivait
  const main = source('../main.ts')
  it('la salle relevée note le visuel de son module, avec la carte peinte seulement', () => {
    expect(main).toMatch(/visuel: neo && reel && m \? visuelEnJeu\(m\.id, vue\.rangs\) : null/)
  })
  it('le module se met en page sur son image, et la coque du moteur ne revient que si elle manque', () => {
    expect(main).toMatch(/const imageModule = demandeImageModule\(salle2d\.visuel\)/)
    expect(main).toMatch(/const visuel = imageModule === 'rate' \? null : salle2d\.visuel/)
    expect(main).toMatch(/const mp = visuel\s*\? miseEnPageImage\(avecCoque, salle2d\.vue, visuel, MODULES_BIOMES\[visuel\], salle2d\.forme, salle2d\.biome\)\s*: miseEnPage\(avecCoque/)
    // l'état de l'image est dans la clé : la toile se repeint à son arrivée
    expect(main).toMatch(/\|\$\{visuel \? imageModule : 'coque'\}`/)
  })
  it('le peintre peint l’image AVANT la grille, et rien de la coque montée', () => {
    const peintre = source('./module2dCanvas.ts')
    const i = peintre.indexOf('if (mp.image) {')
    expect(i).toBeGreaterThan(-1)
    expect(peintre.slice(i, i + 200)).toMatch(/peintImageModule\(c, mp\.image\)\s*grille\?\.\(c, K\)\s*return toile/)
    // avant la tôle : la première chose que le peintre fait de la toile
    expect(i).toBeLessThan(peintre.indexOf('const th = themeDuBiome(mp.biome)'))
  })
})
