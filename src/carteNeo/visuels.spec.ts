import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import carte from '../game/carteStation.json'
import { aleaDeGraine } from '../game/voie'
import { TISSAGE_DEFAUT, tisseMiniCarte } from '../game/voiesModule'
import { MODULES_BIOMES, centreDeSalle, imageDeLaVignette, imageDuModule } from '../render/coqueModules'
import { PAS_X, PAS_Y, geometrieBiome } from './biomes'
import { CAISSON, planModule, posNoeud } from './module'
import { visuelDuModule, visuelEnJeu } from './visuels'

const source = (f: string): string => readFileSync(new URL(f, import.meta.url), 'utf8')

describe('quel visuel pour quel module', () => {
  // la grille validée par le concepteur (01/12) : A en haut, B au milieu, C
  // en bas, colonnes 1 à 3. T, C, P : les colonnes de la carte livrée
  it('chaque emplacement de la grille a le sien', () => {
    expect(['T1', 'C1', 'P1'].map(visuelDuModule)).toEqual(['echangeurs', 'cryostat', 'puits'])
    expect(['T2', 'C2', 'P2'].map(visuelDuModule)).toEqual([null, 'pompage', 'laboratoire'])
    expect(['T3', 'C3', 'P3'].map(visuelDuModule)).toEqual([null, 'turbines', 'tokamak'])
  })

  // en jeu, autour de la salle : le même module que derrière la mini-carte,
  // et la coque du moteur dès que l'image ne tient plus ses rangs — sur les
  // deux écrans à la fois (une carte publiée peut allonger un module)
  it('en jeu le visuel est le même, tant que le module tient dans son image', () => {
    expect(visuelEnJeu('C1', 6)).toBe('cryostat')
    expect(visuelEnJeu('C2', 3)).toBe('pompage')
    expect(visuelEnJeu('C1', 7)).toBeNull()
    expect(geometrieBiome('cryo', 7, 0, 0, 'cryostat').visuel).toBeUndefined()
    for (const id of ['HUB', 'T2', 'T3', 'N1', 'ANTI', 'OBS', '']) expect(visuelEnJeu(id, 6), id).toBeNull()
  })

  it('la Serre, la Chaufferie, les nœuds, l’antichambre et l’observatoire gardent la coque du moteur', () => {
    for (const id of ['HUB', 'T2', 'T3', 'N1', 'N2', 'N3', 'ANTI', 'OBS', 'INVENTE', '']) expect(visuelDuModule(id), id).toBeNull()
  })

  it('tout module de la carte livrée qui a un visuel a son image, sa vignette, et tient dans ses rangs', () => {
    let vus = 0
    for (const m of carte.modules) {
      const v = visuelDuModule(m.id)
      if (!v) continue
      vus++
      expect(existsSync(new URL(`../../public/${imageDuModule(v)}`, import.meta.url)), m.id).toBe(true)
      expect(existsSync(new URL(`../../public/${imageDeLaVignette(v)}`, import.meta.url)), m.id).toBe(true)
      // plus long que son image, un module retomberait sur la coque du moteur
      expect(m.niveaux, m.id).toBeLessThanOrEqual(MODULES_BIOMES[v].rangs)
      expect(planModule({ voies: 3, rangs: Array.from({ length: m.niveaux }, () => []) } as never, m.biome, v).fond?.visuel, m.id).toBe(v)
    }
    expect(vus).toBe(7)
  })
})

describe('le module entier derrière la mini-carte', () => {
  const CLES = Object.keys(MODULES_BIOMES)

  it('la grille tombe sur les salles de l’image : le rang 0, les deux pas, pour six rangs', () => {
    for (const cle of CLES) {
      const r = MODULES_BIOMES[cle]
      const g = geometrieBiome('cryo', 6, 200, 300, cle)
      expect(g.visuel).toBe(cle)
      for (const [rang, voie] of [[0, 0], [5, -1], [2, 1]] as const) {
        const c = centreDeSalle(r, rang, voie)
        // le centre de la salle, de l'image vers le monde du module
        expect(g.ox + c.x * g.u, cle).toBeCloseTo(200 + rang * PAS_X, 1)
        expect(g.oy + c.y * g.u, cle).toBeCloseTo(300 + voie * PAS_Y, 1)
      }
    }
  })

  // les Soutes de la carte livrée n'ont que trois salles : collées au rang 0
  // de l'image, elles laissaient la moitié droite du module vide
  it('un module plus court que l’image se pose en son milieu', () => {
    for (const cle of CLES) {
      const r = MODULES_BIOMES[cle]
      const g = geometrieBiome('tempere', 3, 200, 300, cle)
      const milieuImage = g.ox + (r.rang0X + ((r.rangs - 1) / 2) * r.pasRang) * g.u
      expect(milieuImage, cle).toBeCloseTo(200 + PAS_X, 1)
    }
  })

  it('un module plus long que l’image garde la coque du moteur (on n’étire pas les machines)', () => {
    expect(geometrieBiome('cryo', 7, 0, 0, 'cryostat').visuel).toBeUndefined()
    expect(geometrieBiome('cryo', 6, 0, 0, 'inconnu').visuel).toBeUndefined()
    expect(geometrieBiome('cryo', 6, 0, 0, null).visuel).toBeUndefined()
  })

  it('le corps reste celui de la grille : le col, le sas et les étiquettes ne bougent pas', () => {
    for (const n of [3, 6]) expect(geometrieBiome('cryo', n, 200, 300, 'cryostat').corps).toEqual(geometrieBiome('cryo', n, 200, 300).corps)
  })

  it('chaque caisson de la mini-carte tient dans le module, et le cadre montre toute sa largeur', () => {
    for (const cle of CLES)
      for (const n of [1, 3, 6]) {
        const mc = tisseMiniCarte(n, aleaDeGraine(`${cle}${n}`), [0, 1, 2], () => 1, { debut: 1, suite: 1 }, true, TISSAGE_DEFAUT)
        const p = planModule(mc, 'cryo', cle)
        const t = p.fond!.toile
        for (const rang of mc.rangs)
          for (const nd of rang) {
            const [x, y] = posNoeud(p, nd.rang, nd.voie)
            expect(x - CAISSON.w / 2, `${cle} ${n}`).toBeGreaterThan(t.x)
            expect(x + CAISSON.w / 2, `${cle} ${n}`).toBeLessThan(t.x + t.w)
            expect(y - CAISSON.h / 2, `${cle} ${n}`).toBeGreaterThan(t.y)
            expect(y + CAISSON.h / 2, `${cle} ${n}`).toBeLessThan(t.y + t.h)
          }
        expect(p.monde.x, cle).toBeCloseTo(t.x, 6)
        expect(p.monde.w, cle).toBeCloseTo(t.w, 6)
        // en hauteur : tout le module, moins ce qui passe sous le titre (90)
        // et sous la bande du bas (20) — jamais moins que la grille
        expect(p.monde.y - t.y, cle).toBeLessThanOrEqual(90 + 1e-6)
        expect(t.y + t.h - (p.monde.y + p.monde.h), cle).toBeLessThanOrEqual(20 + 1e-6)
        expect(p.monde.y, cle).toBeLessThan(p.coque.y0)
        expect(p.monde.y + p.monde.h, cle).toBeGreaterThan(p.coque.y1)
      }
  })
})

describe('le branchement dans la carte', () => {
  // la carte lit le visuel en trois endroits ; qu'un seul l'oublie, et la
  // baie de la station montre un biome, la mini-carte un autre
  it('la plongée, la cuisson d’avance et la baie de la station lisent toutes visuelDuModule', () => {
    const descente = source('./descente.ts')
    expect(descente.match(/planModule\(/g)?.length).toBe(2)
    expect(descente.match(/planModule\([^\n]*visuelDuModule\(m\.id\)\)/g)?.length).toBe(2)
    expect(source('./scene.ts')).toMatch(/peintCaisson\([^\n]*visuelDuModule\(m\.id\) \?\? m\.biome\)/)
  })
})
