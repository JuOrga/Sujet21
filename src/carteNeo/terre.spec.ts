import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SOLEIL_VUE, disqueTerre } from '../render/fondCommun'
import { eclaireStation } from './scene'
import { repereVue } from './terre'

const source = (f: string): string => readFileSync(new URL(f, import.meta.url), 'utf8')

describe('la Terre du fond commun, sur la carte de la station', () => {
  // LA DEMANDE (02/12) : « le fond n'est pas toujours le même, que ce soit
  // dans le hub, la station ou un tableau » ; le concepteur a retenu le
  // fond C, la Terre ENTIÈRE à droite.
  it('la Terre entière, à droite, sur les écrans en paysage', () => {
    for (const [w, h] of [
      [1280, 800],
      [1280, 720],
      [1920, 1080],
      [2560, 1080],
    ]) {
      const { cx, cy, r } = disqueTerre(w, h)
      expect(cx).toBeGreaterThan(w / 2)
      expect(cx + r).toBeLessThanOrEqual(w)
      expect(cy - r).toBeGreaterThanOrEqual(0)
      expect(cy + r).toBeLessThanOrEqual(h)
    }
  })

  it('le Soleil est fixe, hors champ, en haut à gauche, un peu devant', () => {
    expect(Math.hypot(...SOLEIL_VUE)).toBeCloseTo(1, 9)
    expect(SOLEIL_VUE[0]).toBeLessThan(0)
    expect(SOLEIL_VUE[1]).toBeGreaterThan(0)
    expect(SOLEIL_VUE[2]).toBeGreaterThan(0)
  })

  it('le repère de la vue est orthonormé, le nord en haut, où que soit le joueur', () => {
    for (const [lat, lon] of [
      [48.9, 2.3],
      [-33.9, 151.2],
      [0, -75],
    ]) {
      const { C, U, R } = repereVue(lat, lon)
      const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
      expect(dot(C, C)).toBeCloseTo(1, 9)
      expect(dot(U, U)).toBeCloseTo(1, 9)
      expect(dot(R, R)).toBeCloseTo(1, 9)
      expect(dot(C, U)).toBeCloseTo(0, 9)
      expect(dot(C, R)).toBeCloseTo(0, 9)
      expect(dot(U, R)).toBeCloseTo(0, 9)
      // le haut de l'écran penche vers le pôle Nord
      expect(U[2]).toBeGreaterThan(0)
    }
  })

  it('le ciel peint la Terre, et le même fond composé que le hub', () => {
    const scene = source('./scene.ts')
    expect(scene).toMatch(/this\.terre\.peint\(g, w, h, A, dpr\)/)
    expect(scene).toMatch(/new FondCompose\(\)/)
    const main = source('../main.ts')
    expect(main).toMatch(/new FondCompose\(/)
    expect(main).toMatch(/renderer\.setFond\(/)
  })

  it('le globe se calcule par tranches, jamais d’un bloc une fois posé', () => {
    const terre = source('./terre.ts')
    expect(terre).toMatch(/this\.toile \? Math\.min\(d, s\.j \+ Math\.ceil\(d \/ TRANCHES\)\) : d/)
  })

  it('la Terre ne tourne plus : rien dans son calcul ne dépend du temps', () => {
    const terre = source('./terre.ts')
    expect(terre).not.toMatch(/performance\.now|Date\.now/)
  })
})

describe('la station vivante et dans sa lumière', () => {
  const scene = source('./scene.ts')
  const jeu = source('./enJeu.ts')
  it('la lumière du décor se pose sur la station, après elle', () => {
    expect(jeu).toMatch(/peintVolume\(g, this\.volume\.x, this\.volume\.y, t\)\s*(\/\/[^\n]*\n\s*)+g\.setTransform\(base\)\s*\n\s*eclaireStation\(g, /)
  })
  it('la lumière ne touche que la station, jamais la Terre ni le ciel derrière elle', () => {
    // LE DÉFAUT VU (02/12, fond commun) : posée sur tout l'écran, l'ombre et
    // le bleu renvoyé tombaient sur la Terre, derrière la station en bas à
    // droite — terne et bleuie, elle n'était plus celle du hub. La station
    // se peint donc sur une toile transparente, éclairée seule, puis posée.
    const corps = jeu.slice(jeu.indexOf('private peintCoucheStation('), jeu.indexOf('private image(): void'))
    expect(corps).toMatch(/if \(!fige\) \{[\s\S]*?g = c\.getContext\('2d'\)!?[\s\S]*?g\.clearRect\(/)
    expect(corps).toMatch(/ecran\.drawImage\(g\.canvas, 0, 0\)/)
    expect(corps).not.toMatch(/eclaireStation\(ecran/)
  })
  it('chaque voile de lumière en source-atop : rien hors de la tôle, l’alpha intact', () => {
    // LES DÉFAUTS VUS (02/12) : en lumière ajoutée, un cadre sur le ciel ;
    // en multiply sur une toile transparente, la couleur du voile posée telle
    // quelle — le flash blanc de la plongée, puis un halo clair autour des
    // lueurs douces de la station
    const modes: string[] = []
    const degrade = { addColorStop: () => {} }
    const g = {
      globalCompositeOperation: 'source-over',
      fillStyle: '' as unknown,
      save() {},
      restore() {},
      createLinearGradient: () => degrade,
      createRadialGradient: () => degrade,
      fillRect() {
        modes.push(this.globalCompositeOperation)
      },
    }
    eclaireStation(g as unknown as CanvasRenderingContext2D, 1280, 800, 1)
    eclaireStation(g as unknown as CanvasRenderingContext2D, 1280, 800, 0)
    expect(modes.length).toBe(6)
    for (const m of modes) expect(m).toBe('source-atop')
  })
  it('sur une photo de la station (toile transparente), la même lumière, sans masque', () => {
    expect(scene).not.toMatch(/eclaireStationSurPhoto|masquePhoto/)
    expect(jeu).not.toMatch(/eclaireStationSurPhoto/)
  })
  it('la lumière ne glisse plus : rien en elle ne dépend du temps', () => {
    // LE DÉFAUT VU (02/12) : un reflet qui glissait en quarante secondes
    // passait sur les aperçus des biomes en barre claire
    const tete = scene.slice(scene.indexOf('export function eclaireStation'))
    expect(tete.slice(0, tete.indexOf('{'))).not.toMatch(/\bt: number/)
  })
  it('la station flotte, sauf pendant une plongée (sa photo se reprendrait à chaque image)', () => {
    expect(jeu).toMatch(/if \(!this\.descente\.actif\(\) && !this\.env\.sansAnimation\(\)\) \{\s*\n\s*this\.flotte = /)
    expect(jeu).toMatch(/ox: b\.ox \+ this\.flotte\.x, oy: b\.oy \+ this\.flotte\.y/)
    expect(jeu).toMatch(/this\.ciel\.peint\(this\.g, this\.W, this\.H, t, this\.souris, this\.flotte\)/)
  })
})
