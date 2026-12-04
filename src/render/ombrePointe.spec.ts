import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { OMBRE_FONDU_EXPOSANT, OMBRE_POINTE_GLSL, fonduPointe, lumiereDerriere } from './ombrePointe'

// L'OMBRE PORTÉE S'ÉCLAIRCIT DU PIED À LA POINTE. D'abord un seuil (16/11 :
// « des sortes d'arcs » au bout des ombres), puis un fondu du dernier tiers,
// enfin (04/12 : « la façon dont elles sont dessinées n'est pas toujours très
// jolie ») un fondu sur toute la hauteur, composé avec la pénombre HORS du
// SDF. Le shader ne tourne pas sous vitest : la règle pure est testée, sa
// SOURCE lue.
const source = readFileSync(fileURLToPath(new URL('./renderer.ts', import.meta.url)), 'utf8')
const a = source.indexOf('const LIGHT_FS = `')
const i = source.indexOf('vec2 sceneSdf(', a)
const sceneSdf = i < 0 ? '' : source.slice(i, source.indexOf('\n}\n', i))

describe('une ombre portée s’éclaircit de son pied à sa pointe', () => {
  it('au ras du sol l’obstacle ombre en plein, à son sommet il n’ombre plus', () => {
    expect(fonduPointe(0, 140)).toBe(0)
    expect(fonduPointe(140, 140)).toBe(1)
    // au-dessus du sommet : le seuil qui suit (alt ≥ h, enjambé) ne se voit pas
    expect(fonduPointe(200, 140)).toBe(1)
    expect(fonduPointe(-5, 140)).toBe(0)
  })

  it('entre les deux la lumière monte sans marche, et lentement d’abord : l’ombre garde son pied', () => {
    let avant = 0
    for (let alt = 0; alt <= 140; alt += 0.5) {
      const f = fonduPointe(alt, 140)
      expect(f).toBeGreaterThanOrEqual(avant)
      expect(f - avant).toBeLessThan(0.02)
      avant = f
    }
    // la courbe : (altitude / hauteur) à la puissance de l'exposant
    expect(fonduPointe(35, 140)).toBeCloseTo(Math.pow(0.25, OMBRE_FONDU_EXPOSANT), 12)
    expect(fonduPointe(70, 140)).toBeCloseTo(Math.pow(0.5, OMBRE_FONDU_EXPOSANT), 12)
  })

  it('une cloison isole encore : à mi-hauteur l’ombre est presque entière, aux trois quarts elle domine', () => {
    // (à l'exposant 2 du premier essai, 25 % et 56 % : le sas vert de
    // « L'ancrage » passait en plein jour derrière ses cloisons)
    expect(fonduPointe(70, 140)).toBeLessThan(0.1)
    expect(fonduPointe(105, 140)).toBeLessThan(0.35)
    // et la pointe s'ouvre quand même : plus de la moitié aux neuf dixièmes
    expect(fonduPointe(126, 140)).toBeGreaterThan(0.5)
  })

  it('la même part pour un mur de 20 u et un bloc de 200 : elle ne dépend que de la hauteur', () => {
    // la « levée » de distance d'avant dépendait de la profondeur lue dans
    // l'obstacle — d'où les rides. Ici la pénombre (0 au cœur de l'ombre,
    // quelle que soit l'épaisseur traversée) se compose avec le fondu.
    expect(lumiereDerriere(0, 0.36)).toBeCloseTo(0.36, 12)
    expect(lumiereDerriere(-7, 0.36)).toBeCloseTo(0.36, 12)
  })

  it('pénombre et fondu ombrent ensemble, aucune ne noircit plus que l’autre ne le permet', () => {
    expect(lumiereDerriere(0, 0)).toBe(0)
    expect(lumiereDerriere(1, 0)).toBe(1)
    expect(lumiereDerriere(0, 1)).toBe(1)
    expect(lumiereDerriere(5, 0.2)).toBe(1) // hors de la silhouette : pleine lumière
    for (const p of [0, 0.25, 0.5, 0.75, 1])
      for (const f of [0, 0.25, 0.5, 0.75, 1]) {
        const l = lumiereDerriere(p, f)
        expect(l).toBeGreaterThanOrEqual(Math.max(p, f) - 1e-12)
        expect(l).toBeLessThanOrEqual(1)
      }
  })

  it('les jumeaux GLSL disent la même règle', () => {
    expect(OMBRE_POINTE_GLSL).toContain('float fonduPointe(float alt, float h)')
    expect(OMBRE_POINTE_GLSL).toContain(`pow(clamp(alt / max(h, 1e-3), 0.0, 1.0), ${OMBRE_FONDU_EXPOSANT.toFixed(1)})`)
    expect(OMBRE_POINTE_GLSL).toContain('float lumiereDerriere(float penombre, float fondu)')
    expect(OMBRE_POINTE_GLSL).toContain('return 1.0 - (1.0 - clamp(penombre, 0.0, 1.0)) * (1.0 - fondu);')
  })

  it('le cuiseur fond CHAQUE obstacle, formes et pièces comprises — la coque exceptée', () => {
    expect(source).toContain('${OMBRE_POINTE_GLSL}')
    // la coque monte au plafond : derrière le mur d'une salle, pas de fondu
    expect(sceneSdf).toContain('float fo = dec.y > 4.5 ? 0.0 : fonduPointe(alt, hObs);')
    // UNE seule sortie de la boucle pose la distance, et le fondu avec elle :
    // celui de l'obstacle le plus proche (une forme ou une pièce qui poserait
    // la sienne à part garderait le fondu d'un voisin)
    expect(sceneSdf.match(/\bd = [^;]*;/g)).toEqual(['d = borne;', 'd = dB;'])
    expect(sceneSdf).toMatch(/if \(dB < d\) \{\s*d = dB;\s*fondu = fo;\s*\}/)
    expect(sceneSdf).toContain('return vec2(d, fondu);')
    // les deux marches (le sol, les toits) composent pénombre et fondu
    expect(source.split('sceneSdf(p + dir * ').length - 1).toBe(2)
    expect(source).toContain('res = min(res, lumiereDerriere(pen * sc.x / t, sc.y));')
    expect(source).toContain('resT = min(resT, lumiereDerriere(pen * sT.x / tT, sT.y));')
  })
})

describe('l’ombre du corps se fond comme celles de la carte', () => {
  const j = source.indexOf('float ombreVolume(vec2 world, float dansEau) {')
  const ombreVolume = source.slice(j, source.indexOf('\n}\n', j))

  it('dense au pied, éteinte à sa portée : plus de traînée au bout coupé', () => {
    // elle tombait à 45 % de sa force puis s'arrêtait net
    expect(ombreVolume).toContain('float reste = 1.0 - t / max(port, 1.0);')
    expect(ombreVolume).toContain('float dur = reste * reste;')
    expect(ombreVolume).not.toContain('1.0 - 0.55 * (t / max(port, 1.0))')
  })

  it('sous un bandeau, le corps ne cache qu’une part du tube, d’autant moindre qu’on s’éloigne', () => {
    expect(ombreVolume).toContain('float tube = uLampesFix[li].y > 0.5 ? 2.0 * uLampesFix[li].z : 0.0;')
    expect(ombreVolume).toContain(
      'if (tube > 0.0) dur *= clamp(LARGEUR_CORPS * dl / (max(t, 1.0) * tube), 0.0, 1.0);',
    )
    expect(source).toMatch(/#define LARGEUR_CORPS [0-9.]+/)
  })

  it('son grain est un bruit à gradient entrelacé, pas un bruit blanc qui fourmille', () => {
    expect(ombreVolume).toContain(
      'float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));',
    )
    expect(ombreVolume).not.toContain('43758.5453')
  })
})
