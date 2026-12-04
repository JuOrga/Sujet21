import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  DEMI_FENETRE_BANDEAU,
  DEMI_LARGEUR_BANDEAU,
  IMAGES_CUISSON,
  LAMPE_ETENDUE_GLSL,
  PART_SOURCE_LOCALE,
  PASSES_LUMIERE,
  PEN_MAX,
  PEN_MIN,
  RAYON_LAMPE_RONDE,
  TRANCHES_PASSE,
  grainLampe,
  lignesTranche,
  penombre,
  poidsPasse,
  pointVise,
  rayonSource,
  tremble,
} from './lampeEtendue'

// LA LAMPE EST UNE SOURCE ÉTENDUE (04/12 : « les ombres ne font pas forcément
// naturel »). Le cuiseur visait un point par lampe — et, sous un bandeau, le
// point du segment le plus proche de chaque texel : des ombres en barres
// parallèles à travers la salle. Il vise maintenant, passe après passe, des
// points répartis sur la surface de la lampe, et la carte est leur moyenne.
// Le shader ne tourne pas sous vitest : les règles pures sont testées, la
// SOURCE lue.
const source = readFileSync(fileURLToPath(new URL('./renderer.ts', import.meta.url)), 'utf8')
const debutCuiseur = source.indexOf('const LIGHT_FS = `')
const cuiseur = source.slice(debutCuiseur, source.indexOf('const SPONGE_VS = `'))
const cuisson = source.slice(source.indexOf('  private bakeLight('), source.indexOf('  private remplitLampes('))

describe('les points visés sur la lampe', () => {
  it('la passe 0 vise le centre : seule à l’écran une image, elle ressemble déjà à la lampe', () => {
    expect(pointVise(0, PASSES_LUMIERE)).toEqual([0, 0, 0])
  })

  it('tous tombent dans le disque, et le long du bandeau entre ses deux bouts', () => {
    for (let s = 0; s < PASSES_LUMIERE; s++) {
      const [x, y, le] = pointVise(s, PASSES_LUMIERE)
      expect(Math.hypot(x, y)).toBeLessThanOrEqual(1)
      expect(Math.abs(le)).toBeLessThanOrEqual(1)
    }
  })

  it('le long du bandeau, chaque passe a SA strate : aucune part du tube n’est visée deux fois', () => {
    const strates = new Set<number>()
    for (let s = 0; s < PASSES_LUMIERE; s++) {
      const le = pointVise(s, PASSES_LUMIERE)[2]
      strates.add(Math.min(PASSES_LUMIERE - 1, Math.floor(((le + 1) / 2) * PASSES_LUMIERE)))
    }
    // (la passe 0, au centre exact, partage la strate d'une voisine)
    expect(strates.size).toBeGreaterThanOrEqual(PASSES_LUMIERE - 1)
  })

  it('n’importe quel DÉBUT de la suite couvre déjà le disque : la moyenne s’affiche avant la fin', () => {
    // les quatre quadrants sont touchés dès 8 passes, et le barycentre des
    // points reste près du centre à toute étape (une ombre qui se déplacerait
    // pendant l'affinage se verrait)
    for (const n of [8, 16, PASSES_LUMIERE]) {
      const quadrants = new Set<number>()
      let gx = 0
      let gy = 0
      for (let s = 1; s < n; s++) {
        const [x, y] = pointVise(s, PASSES_LUMIERE)
        quadrants.add((x >= 0 ? 1 : 0) + (y >= 0 ? 2 : 0))
        gx += x / (n - 1)
        gy += y / (n - 1)
      }
      expect(quadrants.size).toBe(4)
      expect(Math.hypot(gx, gy)).toBeLessThan(0.25)
    }
  })
})

describe('la moyenne courante', () => {
  it('après chaque passe, la carte vaut la moyenne des passes cuites', () => {
    const valeurs = Array.from({ length: PASSES_LUMIERE }, (_, s) => (Math.sin(s * 12.9898) + 1) / 2)
    let carte = 0
    let somme = 0
    for (let s = 0; s < PASSES_LUMIERE; s++) {
      // le mélange à alpha constant du cuiseur : src·a + dst·(1 − a)
      const a = poidsPasse(s)
      carte = valeurs[s] * a + carte * (1 - a)
      somme += valeurs[s]
      expect(carte).toBeCloseTo(somme / (s + 1), 12)
    }
  })

  it('le cuiseur la tient ainsi : la passe 0 écrase, les suivantes se mêlent à alpha constant', () => {
    expect(cuisson).toMatch(/if \(passe === 0\) \{\s*gl\.disable\(gl\.BLEND\)/)
    expect(cuisson).toContain('gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA)')
    expect(cuisson).toContain('gl.blendColor(0, 0, 0, poidsPasse(passe))')
    // le mélange ne reste pas allumé pour la suite de l'image
    expect(cuisson.lastIndexOf('gl.disable(gl.BLEND)')).toBeGreaterThan(cuisson.indexOf('gl.drawArrays('))
  })

  it('un décor changé repart de la passe 0, et une cuisson finie ne redessine plus rien', () => {
    expect(cuisson).toMatch(
      /if \(key !== this\.lightKey\) \{\s*this\.lightKey = key\s*this\.lightPasses = 0\s*this\.lightTranche = 0\s*\}/,
    )
    expect(cuisson).toContain('if (this.lightPasses >= PASSES_LUMIERE) return')
  })
})

describe('les tranches : l’affinage ne pèse jamais une cuisson entière sur une image', () => {
  it('la passe 0 se cuit d’un bloc, quelle que soit la tranche', () => {
    for (const h of [48, 300, 480]) expect(lignesTranche(0, 0, h)).toEqual([0, h])
  })

  it('les tranches d’une passe pavent la carte : ni trou, ni ligne cuite deux fois', () => {
    // une ligne cuite deux fois dans la même passe compterait double dans la
    // moyenne ; une ligne sautée garderait une passe de retard pour toujours
    for (const h of [48, 49, 50, 51, 299, 300, 301, 479, 480]) {
      let suivante = 0
      for (let t = 0; t < TRANCHES_PASSE; t++) {
        const [y0, n] = lignesTranche(5, t, h)
        expect(y0).toBe(suivante)
        expect(n).toBeGreaterThan(0)
        suivante = y0 + n
      }
      expect(suivante).toBe(h)
    }
  })

  it('une cuisson complète prend une image, plus une par tranche de chaque passe d’affinage', () => {
    expect(IMAGES_CUISSON).toBe(1 + (PASSES_LUMIERE - 1) * TRANCHES_PASSE)
    // rejouée comme le fait bakeLight : passes et tranches avancent ensemble
    let passes = 0
    let tranche = 0
    let images = 0
    while (passes < PASSES_LUMIERE) {
      images++
      if (passes === 0 || ++tranche >= TRANCHES_PASSE) {
        tranche = 0
        passes++
      }
    }
    expect(images).toBe(IMAGES_CUISSON)
  })

  it('le cuiseur borne son dessin aux lignes de la tranche, et rend les ciseaux', () => {
    expect(cuisson).toContain('const [ligne0, nLignes] = lignesTranche(passe, this.lightTranche, h)')
    expect(cuisson).toMatch(/if \(passe === 0 \|\| \+\+this\.lightTranche >= TRANCHES_PASSE\) \{\s*this\.lightTranche = 0\s*this\.lightPasses\+\+\s*\}/)
    expect(cuisson).toMatch(
      /gl\.enable\(gl\.SCISSOR_TEST\)\s*gl\.scissor\(0, ligne0, w, nLignes\)\s*gl\.drawArrays\(gl\.TRIANGLES, 0, 3\)\s*gl\.disable\(gl\.SCISSOR_TEST\)/,
    )
    // nulle part ailleurs : des ciseaux restés fermés tronqueraient l'image
    expect(source.match(/gl\.enable\(gl\.SCISSOR_TEST\)/g)).toHaveLength(1)
  })
})

describe('le grain, le tremblé et la pénombre d’une passe', () => {
  it('le grain d’un disque recouvre l’écart entre deux points voisins, sans dépasser la lampe', () => {
    const g = grainLampe(false, PASSES_LUMIERE)
    // n points se partagent πR² : chacun un carré de R·√(π/n)
    const ecart = RAYON_LAMPE_RONDE * Math.sqrt(Math.PI / PASSES_LUMIERE)
    expect(g).toBeGreaterThan(ecart)
    expect(g).toBeLessThan(RAYON_LAMPE_RONDE)
  })

  it('le grain d’un bandeau est celui de sa fenêtre, quelle que soit sa longueur', () => {
    const g = grainLampe(true, PASSES_LUMIERE)
    expect(g).toBeCloseTo((1.5 * 2 * DEMI_FENETRE_BANDEAU) / PASSES_LUMIERE, 12)
    // plus large que l'écart entre deux points visés dans la fenêtre
    expect(g).toBeGreaterThan((2 * DEMI_FENETRE_BANDEAU) / PASSES_LUMIERE)
  })

  it('le tremblé décale chaque texel d’une strate entière, pas plus', () => {
    const [disque, bandeau] = tremble(PASSES_LUMIERE)
    expect(disque).toBeCloseTo(Math.sqrt(Math.PI / PASSES_LUMIERE), 12)
    expect(bandeau).toBeCloseTo(2 / PASSES_LUMIERE, 12)
  })

  it('la pénombre d’une passe se resserre avec la distance, entre ses deux bornes', () => {
    const g = grainLampe(false, PASSES_LUMIERE)
    expect(penombre(1, g)).toBe(PEN_MIN)
    expect(penombre(1e6, g)).toBe(PEN_MAX)
    expect(penombre(10 * g, g)).toBeCloseTo(10, 12)
    let avant = 0
    for (let d = 0; d < 2000; d += 25) {
      const p = penombre(d, g)
      expect(p).toBeGreaterThanOrEqual(avant)
      avant = p
    }
  })

  it('une lampe locale a la source de sa tache ; une lampe large garde son plafonnier', () => {
    expect(rayonSource(false, 120)).toBe(RAYON_LAMPE_RONDE)
    expect(rayonSource(false, 4000)).toBe(RAYON_LAMPE_RONDE)
    expect(rayonSource(true, 120)).toBe(PART_SOURCE_LOCALE * 120)
    expect(rayonSource(true, 4000)).toBe(RAYON_LAMPE_RONDE)
    // et son grain suit : des ombres plus nettes sous une petite source
    expect(grainLampe(false, PASSES_LUMIERE, 30)).toBeLessThan(grainLampe(false, PASSES_LUMIERE))
  })
})

describe('un bandeau éclaire droit devant lui : les bandes d’ombre et de lumière', () => {
  // (04/12, sur l'aperçu : « c'est dommage, il n'y a plus ces jolis effets
  // de contraste ».) Le premier essai visait le tube d'un bout à l'autre :
  // derrière une rangée de blocs posée le long d'un bandeau, les bandes
  // d'ombre et de lumière de la prod se fondaient en une pénombre uniforme.
  // Le point visé, jumeau TypeScript de pointSource pour un bandeau : la
  // position le long du tube (u monde, depuis son centre)
  const leLong = (proj: number, demi: number, ech: number, alea = 0.5): number => {
    const le =
      Math.min(Math.max(proj, -demi), demi) + (ech + (alea - 0.5) * tremble(PASSES_LUMIERE)[1]) * DEMI_FENETRE_BANDEAU
    return Math.min(Math.max(le, -demi), demi)
  }

  it('chaque texel vise le point du tube en face de lui, à une petite fenêtre près', () => {
    for (const proj of [-700, -310, 0, 42, 655]) {
      for (let s = 0; s < PASSES_LUMIERE; s++) {
        for (const alea of [0, 0.5, 1]) {
          const le = leLong(proj, 700, pointVise(s, PASSES_LUMIERE)[2], alea)
          expect(Math.abs(le - proj)).toBeLessThanOrEqual(DEMI_FENETRE_BANDEAU * (1 + 1 / PASSES_LUMIERE) + 1e-9)
          expect(Math.abs(le)).toBeLessThanOrEqual(700)
        }
      }
    }
    // la passe 0, seule à l'écran une image : exactement le point en face
    expect(leLong(42, 700, pointVise(0, PASSES_LUMIERE)[2])).toBe(42)
  })

  it('la fenêtre est petite devant un bloc : elle adoucit le bord des bandes, elle ne les efface pas', () => {
    // la pénombre d'une source de largeur 2W derrière un bloc à D du tube,
    // à la distance s : 2W·s/D. Blocs à 70 u du tube, bandes de 80 u : la
    // pénombre doit rester plus étroite qu'une demi-bande jusqu'à 200 u
    const penombreA = (s: number, d: number): number => (2 * DEMI_FENETRE_BANDEAU * s) / d
    expect(penombreA(200, 70)).toBeLessThan(40)
    // le tube entier (760 u) effaçait tout dès 10 u
    expect((760 * 10) / 70).toBeGreaterThan(80)
  })

  it('au-delà de ses bouts, le bandeau éclaire depuis son extrémité', () => {
    expect(leLong(5000, 380, 0)).toBe(380)
    expect(leLong(-5000, 380, 1)).toBeCloseTo(-380 + DEMI_FENETRE_BANDEAU, 9)
  })

  it('le cuiseur le fait ainsi', () => {
    expect(LAMPE_ETENDUE_GLSL).toContain(`#define DEMI_FENETRE_BANDEAU ${DEMI_FENETRE_BANDEAU.toFixed(1)}`)
    expect(LAMPE_ETENDUE_GLSL).toContain('vec2 pointSource(int li, vec2 alea, vec2 p) {')
    expect(LAMPE_ETENDUE_GLSL).toMatch(
      /float le = clamp\(dot\(p - c, axe\), -demi, demi\)\s*\+ \(uEch\.z \+ \(alea\.x - 0\.5\) \* uTremble\.y\) \* DEMI_FENETRE_BANDEAU;/,
    )
    expect(LAMPE_ETENDUE_GLSL).toContain('return c + axe * clamp(le, -demi, demi)')
  })
})

describe('le cuiseur vise le point de la passe pour l’ombre, le plus proche pour la retombée', () => {
  it('les jumeaux GLSL portent les mêmes constantes', () => {
    expect(LAMPE_ETENDUE_GLSL).toContain(`#define DEMI_LARGEUR_BANDEAU ${DEMI_LARGEUR_BANDEAU.toFixed(1)}`)
    expect(LAMPE_ETENDUE_GLSL).toContain(`#define PEN_MIN ${PEN_MIN.toFixed(1)}`)
    expect(LAMPE_ETENDUE_GLSL).toContain(`#define PEN_MAX ${PEN_MAX.toFixed(1)}`)
    expect(LAMPE_ETENDUE_GLSL).toContain('return clamp(dist / max(grain, 1e-3), PEN_MIN, PEN_MAX);')
    expect(LAMPE_ETENDUE_GLSL).toContain('* uLampesRayon[li];')
    expect(cuiseur).toContain('${LAMPE_ETENDUE_GLSL}')
  })

  it('la retombée ne dépend pas de la passe : le sol que rien n’ombre garde sa lumière', () => {
    expect(cuiseur).toContain('float distN = max(length(pointLampe(li, p) - p), 1e-4);')
    expect(cuiseur).toContain('vec2 toL = pointSource(li, alea, p) - p;')
    expect(cuiseur).toContain('float fall = retombeeSol(distN, uLampes[li].w, hL, uLampesFix[li].x);')
    expect(cuiseur).toContain('float pen = penombre(distL, uLampesGrain[li]);')
  })

  it('bakeLight envoie le point visé, le tremblé (graine renouvelée à chaque passe), le grain et le rayon', () => {
    expect(cuisson).toContain('const vise = pointVise(passe, PASSES_LUMIERE)')
    expect(cuisson).toContain("gl.uniform3f(lu['uEch'], vise[0], vise[1], vise[2])")
    expect(cuisson).toMatch(/gl\.uniform3f\(lu\['uTremble'\], tr\[0\], tr\[1\], [^)]*passe[^)]*\)/)
    expect(cuisson).toContain("gl.uniform1fv(lu['uLampesGrain[0]'], this.lampGrainScratch)")
    expect(cuisson).toContain("gl.uniform1fv(lu['uLampesRayon[0]'], this.lampRayonScratch)")
    expect(cuisson).toContain('rayonSource(l.locale, l.portee)')
  })
})

describe('la marche écarte les obstacles lointains par leur cercle englobant', () => {
  // un tirage reproductible
  let graine = 12345
  const alea = (): number => {
    graine = (Math.imul(graine, 1664525) + 1013904223) >>> 0
    return graine / 4294967296
  }
  // la distance signée à un rectangle tourné autour de son centre
  const sdfRect = (px: number, py: number, cx: number, cy: number, dx: number, dy: number, ang: number): number => {
    const ca = Math.cos(ang)
    const sa = Math.sin(ang)
    const lx = Math.abs(ca * (px - cx) + sa * (py - cy)) - dx
    const ly = Math.abs(-sa * (px - cx) + ca * (py - cy)) - dy
    return Math.hypot(Math.max(lx, 0), Math.max(ly, 0)) + Math.min(Math.max(lx, ly), 0)
  }

  it('le cercle est une borne BASSE de la distance : ce qu’il écarte ne pouvait pas compter', () => {
    for (let k = 0; k < 4000; k++) {
      const cx = (alea() - 0.5) * 2000
      const cy = (alea() - 0.5) * 1200
      const dx = 5 + alea() * 300
      const dy = 5 + alea() * 300
      const px = (alea() - 0.5) * 3000
      const py = (alea() - 0.5) * 2000
      const cercle = Math.hypot(px - cx, py - cy) - Math.hypot(dx, dy)
      expect(cercle).toBeLessThanOrEqual(sdfRect(px, py, cx, cy, dx, dy, alea() * Math.PI) + 1e-9)
    }
  })

  it('le rejet est le PREMIER geste de la boucle, avant décodage, pivot et forme', () => {
    const i = cuiseur.indexOf('vec2 sceneSdf(vec2 p, float alt, float borne) {')
    const corps = cuiseur.slice(i, cuiseur.indexOf('\n}\n', i))
    expect(corps).toContain('float d = borne;')
    expect(corps).toMatch(
      /for \(int i = 0; i < min\(uBoxCount, MAX_BOXES\); i\+\+\) \{\s*vec2 demiB = 0\.5 \* \(uBoxes\[i\]\.zw - uBoxes\[i\]\.xy\);\s*if \(length\(p - \(uBoxes\[i\]\.xy \+ demiB\)\) - length\(demiB\) >= d\) continue;\s*vec4 dec = decodeAux/,
    )
  })

  it('la borne est celle de la marche : son plus grand pas, ou la distance de pleine lumière', () => {
    // au-delà de 200 u le pas est borné (clamp), au-delà de t / pen la
    // pénombre vaut 1 : une distance plus grande ne change ni l'un ni l'autre
    expect(cuiseur).toContain('max(200.0, t / pen)')
    expect(cuiseur).toContain('max(200.0, tT / pen)')
    expect(cuiseur).toContain('t += clamp(sc.x, 8.0, 200.0);')
    expect(cuiseur).toContain('tT += clamp(sT.x, 8.0, 200.0);')
  })
})
