import { describe, expect, it } from 'vitest'
import { injecteDepot } from '../game/depotCondensat'
import { aleaDeGraine } from '../game/voie'
import { TISSAGE_DEFAUT, tisseMiniCarte, type MiniCarte } from '../game/voiesModule'
import { cadreSalle, contoursPiece, etatNoeud, joignables, lisse, planModule, portes, posVolumeModule, rangeeDeSalle, reliefPiece, teinteNoeud } from './module'
import { FORME_DISQUE } from '../game/formes'
import { MAT_HYDROPHILE, MAT_VIDE, MAT_WALL, type LevelDef } from '../game/level'
import { Camera } from '../render/camera'
import { HAUTEUR_BLOCS } from '../render/hauteurs'
import { fractionSommet } from '../render/reliefParois'
import { TEINTES } from './scene'

const tisse = (graine: string, n = 6): MiniCarte =>
  tisseMiniCarte(n, aleaDeGraine(graine), [0, 1, 2], () => 1, { debut: 1, suite: 1 }, true, TISSAGE_DEFAUT)

describe('la mini-carte du module, en essai', () => {
  it('au premier rang, les trois voies sont des portes ; ensuite, celles que la salle jouée annonce', () => {
    const mc = tisse('a')
    expect(portes(mc, 0, [])).toEqual([0, 1, 2])
    for (const v of [0, 1, 2]) expect(portes(mc, 1, [v])).toEqual(mc.rangs[0][v].suivants)
    // au-delà du dernier rang : plus de porte, c'est le sas
    expect(portes(mc, mc.rangs.length, [0, 0, 0, 0, 0, 0])).toEqual([])
  })

  it('une salle hors de portée se lit fermée, le chemin joué se lit joué', () => {
    const mc = tisse('b')
    const trace = [1]
    const j = joignables(mc, 1, trace)
    for (const rang of mc.rangs)
      for (const nd of rang) {
        const e = etatNoeud({ mc, niveau: 1, trace }, nd, j)
        if (nd.rang === 0) expect(e).toBe(nd.voie === 1 ? 'joue' : 'ferme')
        else if (nd.rang === 1) expect(e).toBe(mc.rangs[0][1].suivants.includes(nd.voie) ? 'porte' : 'ferme')
        else expect(['loin', 'ferme']).toContain(e)
      }
  })

  it('le dépôt reste une salle à la voie du milieu du premier rang, et prend la teinte du dépôt', () => {
    const mc = injecteDepot(tisse('c'))
    const nd = mc.rangs[0][1]
    expect(nd.depot).toBe(true)
    expect(nd.nature).toBe('salle')
    expect(teinteNoeud(nd)).toBe(TEINTES.depot.c)
  })

  it('la cuve d’une salle dit sa mécanique comme les rangées de la station', () => {
    const mc = tisse('d')
    for (const rang of mc.rangs)
      for (const nd of rang)
        expect(rangeeDeSalle(nd)).toBe(nd.mecanique === 1 ? 'haut' : nd.mecanique === 2 ? 'bas' : 'milieu')
  })

  it('la coque contient chaque salle, l’entrée et le sas — et le cadre contient la coque', () => {
    for (const n of [1, 3, 6]) {
      const mc = tisse('e', n)
      const p = planModule(mc)
      const { x0, x1, y0, y1 } = p.coque
      for (let r = 0; r < n; r++)
        for (let v = 0; v < 3; v++) {
          expect(p.x(r) - p.r).toBeGreaterThan(x0)
          expect(p.x(r) + p.r).toBeLessThan(x1)
          expect(p.y(v) - p.r).toBeGreaterThan(y0)
          expect(p.y(v) + p.r).toBeLessThan(y1)
        }
      expect(p.sas[0]).toBeLessThan(x1)
      expect(p.entree[0]).toBeGreaterThan(x0)
      expect(p.monde.x).toBeLessThan(x0)
      expect(p.monde.x + p.monde.w).toBeGreaterThan(x1)
      expect(p.monde.y).toBeLessThan(y0)
      expect(p.monde.y + p.monde.h).toBeGreaterThan(y1)
    }
  })

  it('le volume attend au col avant la première salle, puis sur la dernière jouée', () => {
    const mc = tisse('f')
    const p = planModule(mc)
    expect(posVolumeModule(p, { niveau: 0, trace: [] })).toEqual(p.entree)
    expect(posVolumeModule(p, { niveau: 2, trace: [0, 2] })).toEqual([p.x(1), p.y(2)])
  })

  it('le zoom part et arrive à l’arrêt (pas de saut au premier ni au dernier pas)', () => {
    expect(lisse(0)).toBe(0)
    expect(lisse(1)).toBe(1)
    expect(lisse(0.01)).toBeLessThan(0.001)
    expect(1 - lisse(0.99)).toBeLessThan(0.001)
    expect(lisse(-1)).toBe(0)
    expect(lisse(2)).toBe(1)
  })
})

// LE TABLEAU PEINT ET LA SALLE DU JEU SE PASSENT L'ÉCRAN (enJeu.ts,
// rendEcran) : la carte s'efface en fondu sur la salle que le moteur vient
// de rendre. Les deux images doivent donc se superposer — le 01/12, la
// carte cadrait son tableau avec ses marges à elle, le moteur avec son plan
// d'ouverture, et l'on rejouait l'ancienne transition pour cacher l'écart.
describe('le tableau au cadre du jeu se superpose à la salle que le moteur rend', () => {
  const salle = (b: LevelDef['bounds']): LevelDef => ({ bounds: b }) as LevelDef
  const SALLES = [
    { minX: -1200, minY: -750, maxX: 1200, maxY: 750 },
    { minX: -1185, minY: -645, maxX: 1185, maxY: 645 },
    // une salle qui n'est pas centrée sur l'origine, et plus haute que large
    { minX: 200, minY: -1900, maxX: 1400, maxY: 500 },
  ]
  const ECRANS = [
    [1280, 720],
    [1920, 1080],
    [844, 390],
    [390, 844],
  ]

  it('même échelle que le plan d’ouverture de la caméra, même centre', () => {
    for (const b of SALLES)
      for (const [W, H] of ECRANS) {
        const cam = new Camera()
        cam.startIntro(b, W, H)
        const { s, ox, oy } = cadreSalle(salle(b), W, H, true)
        expect(s).toBeCloseTo(cam.zoom, 9)
        // le point que la caméra regarde tombe au centre de l'écran
        // (le monde a y vers le haut, l'écran vers le bas)
        expect(ox + cam.x * s).toBeCloseTo(W / 2, 6)
        expect(oy - cam.y * s).toBeCloseTo(H / 2, 6)
      }
  })

  it('le cadre de la carte (la page d’essai, le dézoom) garde ses marges : ce n’est pas celui du jeu', () => {
    const b = SALLES[0]
    expect(cadreSalle(salle(b), 1280, 720).s).not.toBeCloseTo(cadreSalle(salle(b), 1280, 720, true).s, 3)
  })

  it('les parois s’y dressent comme dans le moteur : leur dessus fuit le centre de l’écran', () => {
    const W = 1280, H = 720
    const b = SALLES[0]
    const { s, ox, oy } = cadreSalle(salle(b), W, H, true)
    const X = (x: number): number => ox + x * s
    const Y = (y: number): number => oy - y * s
    const mur = { minX: -600, minY: 250, maxX: -520, maxY: 750, material: MAT_WALL }
    const vs = { cadre: 'moteur' as const, relief: 0.07 }
    const f = reliefPiece(vs, s, mur)
    // la fraction du moteur, pour un mur haut, au zoom du plan d'ouverture
    expect(f).toBeCloseTo(fractionSommet(0.07, s, HAUTEUR_BLOCS), 9)
    expect(f).toBeGreaterThan(0.03)
    const [pied] = contoursPiece(mur, X, Y, W / 2, H / 2, 0)
    const [dessus] = contoursPiece(mur, X, Y, W / 2, H / 2, f)
    // le pied reste où la physique le pose…
    expect(pied[0]).toEqual([X(mur.minX), Y(mur.minY)])
    // … le dessus est son image par l'homothétie du shader, 1 / (1 − f), autour du centre
    for (let i = 0; i < pied.length; i++) {
      expect(dessus[i][0] - W / 2).toBeCloseTo((pied[i][0] - W / 2) / (1 - f), 6)
      expect(dessus[i][1] - H / 2).toBeCloseTo((pied[i][1] - H / 2) / (1 - f), 6)
    }
    // mesuré dans le vrai jeu le 01/12 (1280 × 720, relief fort) : une
    // dizaine de pixels aux cloisons — assez pour voir chaque paroi en double
    expect(Math.abs(dessus[0][0] - pied[0][0])).toBeGreaterThan(8)
  })

  it('une pièce moins haute se dresse moins, le vide pas du tout ; hors du cadre du jeu, rien ne bouge', () => {
    const s = 0.4416
    const vs = { cadre: 'moteur' as const, relief: 0.07 }
    const haut = reliefPiece(vs, s, { material: MAT_WALL })
    const moyen = reliefPiece(vs, s, { material: MAT_HYDROPHILE })
    expect(moyen).toBeGreaterThan(0)
    expect(moyen).toBeLessThan(haut)
    expect(reliefPiece(vs, s, { material: MAT_VIDE })).toBe(0)
    // relief éteint dans les réglages : le moteur peint à plat, la carte aussi
    expect(reliefPiece({ cadre: 'moteur', relief: 0 }, s, { material: MAT_WALL })).toBe(0)
    // la page d'essai, le tableau vu dans sa cuve : pas de relief
    expect(reliefPiece({ relief: 0.07 }, s, { material: MAT_WALL })).toBe(0)
  })

  it('une pièce ronde se peint ronde : un disque n’est pas sa boîte', () => {
    const disque = { minX: -140, minY: -140, maxX: 140, maxY: 140, material: MAT_WALL, forme: FORME_DISQUE }
    const [c] = contoursPiece(disque, (x) => x, (y) => -y, 0, 0, 0)
    expect(c.length).toBeGreaterThan(8)
    for (const [x, y] of c) expect(Math.hypot(x, y)).toBeCloseTo(140, 6)
  })
})
