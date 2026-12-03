import { describe, expect, it } from 'vitest'
import { MAT_FROID, MAT_HYDROPHILE, MAT_HYDROPHOBE, MAT_WALL, type ObstacleBox } from '../game/level'
import {
  degageAuSol,
  eclaircit,
  GIVRE_ECRITURE,
  GIVRE_FONTE,
  GIVRE_TENUE,
  pasGivre,
  placeEtiquette,
  PORTEE_ACCROCHE,
  styleDeSalle,
  styleEtiquettesDepuis,
  volumeDans,
  type EtatGivre,
} from './etiquettesDecor'

const boite = (minX: number, minY: number, maxX: number, maxY: number, material: number): ObstacleBox => ({
  minX,
  minY,
  maxX,
  maxY,
  material,
})

describe('les étiquettes dans le décor', () => {
  it('le givre au hub, les étiquettes HTML ailleurs ; l’adresse prime', () => {
    expect(styleEtiquettesDepuis('')).toBe(null)
    expect(styleEtiquettesDepuis('?etiquettes=n-importe')).toBe(null)
    expect(styleEtiquettesDepuis('?tableau=2&etiquettes=plaque')).toBe('plaque')
    expect(styleDeSalle(null, true)).toBe('givre')
    expect(styleDeSalle(null, false)).toBe('html')
    expect(styleDeSalle('html', true)).toBe('html')
    expect(styleDeSalle('givre', false)).toBe('givre')
  })

  it('se peint sur la pièce qui la porte, dans le sens de sa longueur', () => {
    // « PLAQUE FROIDE » posée DANS une plaque froide haute et fine
    const p = placeEtiquette({ x: -470, y: 430, tone: 'froid' }, [boite(-500, 150, -440, 750, MAT_FROID)])
    expect(p.support).toBe('paroi')
    expect(p.vertical).toBe(true)
    expect(p.cx).toBe(-470)
    // jamais plus épaisse que la pièce
    expect(p.epaisseur).toBeLessThan(60)
  })

  it('va chercher, à portée, la pièce de la matière qu’elle nomme', () => {
    const phobe = boite(220, -120, 300, 750, MAT_HYDROPHOBE)
    const mur = boite(100, 300, 150, 500, MAT_WALL)
    const p = placeEtiquette({ x: 60, y: 400, tone: 'phobe' }, [mur, phobe])
    expect(p.support).toBe('paroi')
    expect(p.cx).toBe(260) // l'hydrophobe, pas le mur plus proche
  })

  it('se peint au sol quand rien ne la porte', () => {
    const loin = boite(60 + PORTEE_ACCROCHE + 50, 0, 600, 100, MAT_HYDROPHOBE)
    const p = placeEtiquette({ x: 60, y: 50, tone: 'phobe' }, [loin])
    expect(p.support).toBe('sol')
    expect([p.cx, p.cy]).toEqual([60, 50])
    // le SAS est un marquage de seuil, même posé sur une pièce
    const sas = placeEtiquette({ x: 0, y: 0, tone: 'sas' }, [boite(-50, -50, 50, 50, MAT_WALL)])
    expect(sas.support).toBe('sol')
  })

  it('ne choisit pas une pièce trop fine pour qu’on y lise', () => {
    const p = placeEtiquette({ x: 0, y: 0, tone: 'phile' }, [boite(-200, -5, 200, 5, MAT_HYDROPHILE)])
    expect(p.support).toBe('sol')
  })

  it('le long d’une longue cloison, se pose près du point voulu', () => {
    const p = placeEtiquette({ x: -1000, y: 0, tone: 'mur' }, [boite(-1200, -40, 1200, 40, MAT_WALL)])
    expect(p.vertical).toBe(false)
    expect(p.cx).toBe(-900) // 300 de lecture depuis le bout, pas le centre
    expect(p.longueur).toBeCloseTo(600 * 0.88)
  })

  it('au sol, glisse à côté de l’éponge au lieu de passer dessous', () => {
    const e = { cx: 584, cy: -60, long: 120, large: 30, vertical: false, support: 'sol' as const }
    const eponge = { minX: 560, minY: -400, maxX: 608, maxY: 400 }
    const r = degageAuSol(e, [eponge])
    const libre = r.cx - 66 >= eponge.maxX || r.cx + 66 <= eponge.minX
    expect(libre).toBe(true)
    // déjà libre : il ne bouge pas ; sur une paroi : jamais
    expect(degageAuSol({ ...e, cx: 0 }, [eponge])).toEqual({ cx: 0, cy: -60 })
    expect(degageAuSol({ ...e, support: 'paroi' }, [eponge])).toEqual({ cx: 584, cy: -60 })
  })

  it('éclaircit vers le blanc', () => {
    expect(eclaircit('#000000', 0.5)).toBe('rgb(128, 128, 128)')
    expect(eclaircit('#b48ad8', 0)).toBe('rgb(180, 138, 216)')
  })

  it('le givre s’écrit au contact, tient, puis fond et se réécrit depuis le début', () => {
    let e: EtatGivre = { ecrit: 0, alpha: 0, depuis: Infinity }
    // jamais touché : rien
    e = pasGivre(e, false, 0.5)
    expect(e.alpha).toBe(0)
    // touché : lettre à lettre
    e = pasGivre(e, true, GIVRE_ECRITURE / 2)
    expect(e.ecrit).toBeCloseTo(0.5)
    expect(e.alpha).toBe(1)
    // le contact cesse en cours d'écriture : le mot se finit quand même
    e = pasGivre(e, false, GIVRE_ECRITURE)
    expect(e.ecrit).toBe(1)
    // il tient…
    e = pasGivre(e, false, GIVRE_TENUE - GIVRE_ECRITURE - 0.1)
    expect(e.alpha).toBe(1)
    // … puis fond
    e = pasGivre(e, false, 0.2 + GIVRE_FONTE / 2)
    expect(e.alpha).toBeGreaterThan(0)
    expect(e.alpha).toBeLessThan(1)
    e = pasGivre(e, false, GIVRE_FONTE)
    expect(e).toMatchObject({ ecrit: 0, alpha: 0 })
    // un contact pendant la fonte le ravive sans le réécrire
    let f: EtatGivre = { ecrit: 1, alpha: 0.4, depuis: GIVRE_TENUE + 1 }
    f = pasGivre(f, true, 0.016)
    expect(f).toMatchObject({ ecrit: 1, alpha: 1, depuis: 0 })
  })

  it('reconnaît le volume dans un rectangle, et lui seul', () => {
    const xs = [0, 50, 500]
    const ys = [0, 50, 500]
    const r = { minX: 400, minY: 400, maxX: 600, maxY: 600 }
    expect(volumeDans(r, xs, ys, 3, () => true, 1)).toBe(true)
    expect(volumeDans(r, xs, ys, 3, (i) => i !== 2, 1)).toBe(false)
    expect(volumeDans(r, xs, ys, 2, () => true, 1)).toBe(false)
  })
})
