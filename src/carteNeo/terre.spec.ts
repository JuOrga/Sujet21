import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SOLEIL, geoTerre } from './terre'

const source = (f: string): string => readFileSync(new URL(f, import.meta.url), 'utf8')

describe('la Terre de jour sous la station', () => {
  // LA DEMANDE (02/12) : « j'aimerais voir avec la Terre plutôt que de
  // nuit », en bas de l'écran, et qu'elle tourne.
  it('une calotte en bas de l’écran, sur toute la largeur, sur PC comme au téléphone', () => {
    for (const [w, h] of [
      [1280, 800],
      [1280, 720],
      [390, 844],
    ]) {
      const { cx, cy, R, calotte } = geoTerre(w, h)
      // le haut du globe affleure au-dessus du bord bas, d'une calotte
      expect(cy - R).toBeCloseTo(h - calotte, 6)
      expect(calotte).toBeGreaterThan(h * 0.12)
      expect(calotte).toBeLessThan(h * 0.25)
      // le globe déborde des deux côtés : on ne voit pas sa silhouette entière
      expect(cx - R).toBeLessThan(0)
      expect(cx + R).toBeGreaterThan(w)
    }
  })

  it('le Soleil est en haut à droite, un peu devant', () => {
    expect(Math.hypot(...SOLEIL)).toBeCloseTo(1, 9)
    expect(SOLEIL[0]).toBeGreaterThan(0)
    expect(SOLEIL[1]).toBeGreaterThan(0)
    expect(SOLEIL[2]).toBeGreaterThan(0)
  })

  it('le ciel peint le globe, sans plus de villes de nuit', () => {
    const scene = source('./scene.ts')
    expect(scene).toMatch(/this\.terre\.peint\(g, w, h, t, A\)/)
    expect(scene).not.toMatch(/E\.villes/)
  })

  it('le globe se recalcule par tranches, jamais d’un bloc pendant qu’il tourne', () => {
    const terre = source('./terre.ts')
    expect(terre).toMatch(/neuve \? lh : Math\.min\(lh, s\.j \+ Math\.ceil\(lh \/ TRANCHES\)\)/)
  })
})

describe('la station vivante et dans sa lumière', () => {
  const scene = source('./scene.ts')
  const jeu = source('./enJeu.ts')
  it('la lumière du décor se pose sur la station, après elle', () => {
    expect(jeu).toMatch(/peintVolume\(g, this\.volume\.x, this\.volume\.y, t\)\s*(\/\/[^\n]*\n\s*)+g\.setTransform\(base\)\s*\n\s*if \(fige\) eclaireStationSurPhoto\(g, [^\n]*\n\s*else eclaireStation\(/)
  })
  it('une lumière qui multiplie : le noir reste noir, aucun cadre sur le ciel', () => {
    // LE DÉFAUT VU (02/12) : en lumière ajoutée, le voile éclaircissait le
    // ciel et son bord dessinait un rectangle sur le noir
    const corps = scene.slice(scene.indexOf('export function eclaireStation('), scene.indexOf('/** La copie de la photo'))
    const modes = [...corps.matchAll(/globalCompositeOperation = '([a-z-]+)'/g)].map((m) => m[1])
    expect(modes.length).toBeGreaterThan(0)
    for (const m of modes) expect(['multiply', 'color-dodge']).toContain(m)
    expect(corps).not.toMatch(/rgba\(/)
  })
  it('sur une photo de la station (toile transparente), la lumière ne reste que sur la tôle', () => {
    // LE DÉFAUT VU (02/12) : un flash blanc entre la station et la
    // mini-carte — le voile d'ombre, posé en multiply sur le transparent de
    // la photo, la couvrait toute de blanc
    expect(jeu).toMatch(/if \(fige\) eclaireStationSurPhoto\(g, /)
    const photo = scene.slice(scene.indexOf('export function eclaireStationSurPhoto'), scene.indexOf('// ---- Les particules'))
    expect(photo).toMatch(/gm\.drawImage\(toile, 0, 0\)\s*\n\s*eclaireStation\(g, w, h, atmosphere\)/)
    expect(photo).toMatch(/globalCompositeOperation = 'destination-in'\s*\n\s*g\.drawImage\(m, 0, 0\)/)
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
