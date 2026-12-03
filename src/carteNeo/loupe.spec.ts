import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LOUPE_MAX, appliqueLoupe, facteurMolette, glisseLoupe, loupeNeutre, zoomeLoupe } from './loupe'

const source = (f: string): string => readFileSync(new URL(f, import.meta.url), 'utf8')
const W = 1280, H = 800

describe('la loupe du plan et de la mini-carte', () => {
  it('neutre, elle rend le cadrage tel quel', () => {
    const c = { s: 0.8, ox: 120, oy: 40 }
    expect(appliqueLoupe(c, loupeNeutre())).toEqual(c)
  })

  it('le point visé reste sous le pointeur quand on grossit', () => {
    const c = { s: 0.8, ox: 120, oy: 40 }
    const l = zoomeLoupe(loupeNeutre(), 2, 400, 300, W, H)
    const avant = { x: (400 - c.ox) / c.s, y: (300 - c.oy) / c.s }
    const v = appliqueLoupe(c, l)
    expect(avant.x * v.s + v.ox).toBeCloseTo(400, 6)
    expect(avant.y * v.s + v.oy).toBeCloseTo(300, 6)
  })

  it('ni sous le cadrage, ni au-delà de LOUPE_MAX, ni le vide au bord', () => {
    expect(zoomeLoupe(loupeNeutre(), 0.5, 10, 10, W, H)).toEqual({ k: 1, dx: 0, dy: 0 })
    let l = loupeNeutre()
    for (let i = 0; i < 40; i++) l = zoomeLoupe(l, 1.3, 1270, 790, W, H)
    expect(l.k).toBe(LOUPE_MAX)
    // l'écran agrandi couvre toujours l'écran
    l = glisseLoupe(l, 1e5, -1e5, W, H)
    expect(l.dx).toBe(0)
    expect(l.dy).toBe(H * (1 - LOUPE_MAX))
  })

  it('un cran de molette vers soi grossit, vers l’écran réduit, autant l’un que l’autre', () => {
    expect(facteurMolette(-120)).toBeGreaterThan(1)
    expect(facteurMolette(120)).toBeLessThan(1)
    expect(facteurMolette(-120) * facteurMolette(120)).toBeCloseTo(1, 9)
    // Firefox compte en lignes
    expect(facteurMolette(3, 1)).toBeCloseTo(facteurMolette(48), 9)
  })
})

describe('la loupe, branchée', () => {
  // LE MANQUE (02/12) : « il faut pouvoir permettre le zoom et dézoom dans
  // la station et la mini-map quand on fait les choix » — la molette ne
  // faisait que sauter de palier, rien ne glissait ni ne se pinçait.
  const jeu = source('./enJeu.ts')
  const descente = source('./descente.ts')
  it('le plan se voit à travers la loupe, et ses boutons la suivent', () => {
    expect(jeu).toMatch(/get cam\(\): Camera \{[\s\S]*?return appliqueLoupe\(\{ s: b\.s, ox: b\.ox \+ this\.flotte\.x, oy: b\.oy \+ this\.flotte\.y \}, this\.loupe\)/)
    expect(jeu).toMatch(/private metLoupe[\s\S]*?this\.majCibles\(\)/)
  })
  it('la mini-carte aussi, et la photo du zoom dans un tableau le sait', () => {
    expect(descente).toMatch(/return appliqueLoupe\(cadreDuModule\(this\.mod!\.plan, W, H\), this\.loupe\)/)
    expect(descente).toMatch(/\|\$\{cleLoupe\(this\.loupe\)\}`/)
  })
  it('la molette, le doigt, les touches et la manette y mènent', () => {
    expect(jeu).toMatch(/'wheel'[\s\S]*?this\.loupeStation\(\)[\s\S]*?facteurMolette/)
    expect(jeu).toMatch(/doigts\.size >= 2[\s\S]*?this\.zoomeVue\(d1 \/ d0/)
    expect(jeu).toMatch(/if \(this\.avaleClic\)|if \(!this\.avaleClic\) return/)
    expect(jeu).toMatch(/touch-action: none/)
    expect(source('../main.ts')).toMatch(/carteVue\.pad\(manette\.panX, manette\.panY, manette\.rtVal, manette\.ltVal, dt\)/)
  })
})
