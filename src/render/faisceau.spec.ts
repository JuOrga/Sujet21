import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  BORD_FAISCEAU,
  FAISCEAU_GLSL,
  HALO_FAISCEAU,
  OUVERTURE_DEFAUT,
  OUVERTURE_MAX,
  OUVERTURE_MIN,
  PIED_FAISCEAU,
  RETOMBEE_GLSL,
  borneDirection,
  borneOuverture,
  bornesFaisceau,
  directionRad,
  faisceau,
} from './retombee'

// LE FAISCEAU D'UNE LAMPE ORIENTÉE (04/12 : « j'aimerais pouvoir mettre des
// lumières contre les parois comme si elles éclairaient sur le côté […] est-ce
// que ce serait possible de choisir la direction de la lumière »). Une lampe
// sans direction reste la lampe d'avant, au texel près ; une lampe orientée
// n'éclaire que son secteur. Le shader ne tourne pas sous vitest : la règle
// pure est testée, la SOURCE lue.
const source = readFileSync(fileURLToPath(new URL('./renderer.ts', import.meta.url)), 'utf8')
const compose = source.slice(source.indexOf('const COMPOSE_FS = `'), source.indexOf('const LIGHT_FS = `'))
const cuiseur = source.slice(source.indexOf('const LIGHT_FS = `'), source.indexOf('const SPONGE_VS = `'))

/** Le faisceau au point placé à `dist` de la lampe, dans la direction `vers`
 *  (degrés) — la règle reçoit le vecteur DU POINT VERS LA SOURCE. */
const auPoint = (f: readonly [number, number, number, number], vers: number, dist: number): number => {
  const a = (vers * Math.PI) / 180
  return faisceau(-Math.cos(a) * dist, -Math.sin(a) * dist, f)
}

describe('une lampe sans direction reste la lampe d’avant', () => {
  it('son faisceau vaut 1 partout, sans une branche', () => {
    const libre = bornesFaisceau(undefined, undefined)
    expect(libre).toEqual([1, 0, -3, -2])
    for (let vers = 0; vers < 360; vers += 7)
      for (const dist of [0, 1, 16, 48, 300, 5000]) expect(auPoint(libre, vers, dist)).toBe(1)
    // une ouverture sans direction ne veut rien dire : la lampe reste libre
    expect(bornesFaisceau(undefined, 90)).toEqual(libre)
    expect(bornesFaisceau(Number.NaN, 90)).toEqual(libre)
    expect(directionRad(undefined)).toBeNull()
  })

  it('aucun cosinus n’atteint ses bornes : c’est ce qui la reconnaît dans le shader', () => {
    const libre = bornesFaisceau(undefined, undefined)
    expect(libre[2]).toBeLessThan(-2.5)
    // une lampe orientée, elle, a toujours ses bornes dans [−1, 1]
    for (let o = OUVERTURE_MIN; o <= OUVERTURE_MAX; o += 10) {
      const f = bornesFaisceau(40, o)
      expect(f[2]).toBeGreaterThanOrEqual(-1)
      expect(f[2]).toBeLessThan(f[3])
      expect(f[3]).toBeLessThanOrEqual(1)
    }
  })
})

describe('une lampe orientée n’éclaire que devant elle', () => {
  it('pleine dans son axe, éteinte dans son dos, à toutes les directions', () => {
    for (let dir = 0; dir < 360; dir += 15) {
      const f = bornesFaisceau(dir, undefined)
      expect(auPoint(f, dir, 400)).toBeCloseTo(1, 6)
      expect(auPoint(f, dir + 180, 400)).toBe(0)
      // le monde a y vers le haut : 90° regarde vers le haut
      expect(f[0]).toBeCloseTo(Math.cos((dir * Math.PI) / 180), 12)
      expect(f[1]).toBeCloseTo(Math.sin((dir * Math.PI) / 180), 12)
    }
  })

  it('par défaut elle éclaire un demi-plan : le long de sa paroi il reste de la lumière', () => {
    // (à 150°, un coin d'ombre restait entre le secteur et la paroi, de part
    // et d'autre de l'applique — essais en jeu)
    expect(OUVERTURE_DEFAUT).toBe(180)
    const f = bornesFaisceau(0, undefined)
    expect(auPoint(f, 90, 400)).toBeGreaterThan(0.4)
    expect(auPoint(f, 270, 400)).toBeGreaterThan(0.4)
    expect(auPoint(f, 90 - BORD_FAISCEAU - 1, 400)).toBeCloseTo(1, 3)
    // et rien au-delà de la pénombre
    expect(auPoint(f, 90 + BORD_FAISCEAU + 2, 400)).toBe(0)
    expect(auPoint(f, 270 - BORD_FAISCEAU - 2, 400)).toBe(0)
  })

  it('l’ouverture resserre le secteur, et la pénombre ne mange jamais son cœur', () => {
    const etroit = bornesFaisceau(0, 60)
    expect(auPoint(etroit, 0, 400)).toBeCloseTo(1, 6)
    expect(auPoint(etroit, 30 - BORD_FAISCEAU - 1, 400)).toBeCloseTo(1, 3)
    expect(auPoint(etroit, 30 + BORD_FAISCEAU + 2, 400)).toBe(0)
    // au plus étroit (30°), le bord se réduit à la moitié de la demi-ouverture
    const f = bornesFaisceau(0, OUVERTURE_MIN)
    expect(f[3]).toBeCloseTo(Math.cos(((OUVERTURE_MIN / 4) * Math.PI) / 180), 12)
    expect(auPoint(f, 0, 400)).toBeCloseTo(1, 6)
    // hors bornes, une ouverture est ramenée dans les siennes
    expect(borneOuverture(5)).toBe(OUVERTURE_MIN)
    expect(borneOuverture(1000)).toBe(OUVERTURE_MAX)
    expect(bornesFaisceau(0, 5)).toEqual(bornesFaisceau(0, OUVERTURE_MIN))
    // (la loi en cosinus exige demi-ouverture + bord ≤ 180°)
    expect(OUVERTURE_MAX / 2 + BORD_FAISCEAU).toBeLessThanOrEqual(180)
  })

  it('le secteur ne dépend pas de la distance, passé le pied', () => {
    const f = bornesFaisceau(30, 120)
    for (const vers of [30, 60, 85, 100, 150, 210]) {
      const loin = auPoint(f, vers, 2000)
      expect(auPoint(f, vers, 600)).toBeCloseTo(loin, 2)
    }
  })

  it('une direction est ramenée dans 0..360', () => {
    expect(borneDirection(-90)).toBe(270)
    expect(borneDirection(720 + 45)).toBe(45)
    expect(borneDirection(360)).toBe(0)
    expect(bornesFaisceau(-90, 120)).toEqual(bornesFaisceau(270, 120))
  })
})

describe('le halo : tout près d’elle, elle éclaire encore un peu derrière', () => {
  it('sans lui, une bande noire restait entre un bandeau et sa paroi (essai 1 en jeu)', () => {
    // le cas vécu : le point du sol à 30 u DERRIÈRE un bandeau orienté
    const f = bornesFaisceau(270, undefined)
    expect(auPoint(f, 90, 30)).toBeGreaterThan(0.25)
    // retiré, le halo laisse ce point au noir : c'est le secteur seul
    const lisse = (a: number, b: number, x: number): number => {
      const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
      return t * t * (3 - 2 * t)
    }
    const secteurSeul = lisse(f[2], f[3], -30 / Math.sqrt(30 * 30 + PIED_FAISCEAU * PIED_FAISCEAU))
    expect(secteurSeul).toBe(0)
  })

  it('il meurt avant d’avoir traversé une paroi : la pièce d’à côté reste dans le noir', () => {
    // une paroi fait 40 u, l'applique est à 4 u devant elle : l'autre face
    // est à 44 u de la source. Il n'y reste presque rien (et l'ombre du mur
    // lui-même fait le reste), plus rien du tout 4 u plus loin.
    expect(HALO_FAISCEAU).toBeLessThanOrEqual(48)
    const f = bornesFaisceau(0, undefined)
    expect(auPoint(f, 180, 44)).toBeLessThan(0.07)
    expect(auPoint(f, 180, HALO_FAISCEAU)).toBe(0)
    expect(auPoint(f, 180, 300)).toBe(0)
    // au pied même de la lampe, pas de pointe noire sur un pixel
    expect(auPoint(f, 180, 0)).toBe(1)
    expect(auPoint(f, 0, 0)).toBe(1)
  })
})

describe('les deux shaders lisent la même règle', () => {
  it('le jumeau GLSL porte les constantes du module', () => {
    expect(FAISCEAU_GLSL).toContain('float faisceau(vec2 dl, vec4 f) {')
    expect(FAISCEAU_GLSL).toContain(`float c = -dot(dl, f.xy) / sqrt(d2 + ${PIED_FAISCEAU * PIED_FAISCEAU}.0);`)
    expect(FAISCEAU_GLSL).toContain(
      `return max(smoothstep(f.z, f.w, c), 1.0 - smoothstep(0.0, ${HALO_FAISCEAU * HALO_FAISCEAU}.0, d2));`,
    )
    // il voyage avec la retombée : les deux shaders l'interpolent déjà
    expect(RETOMBEE_GLSL).toContain(FAISCEAU_GLSL)
  })

  it('le cuiseur n’éclaire, n’ombre et ne pèse que dans le secteur', () => {
    expect(cuiseur).toContain('uniform vec4 uLampesDir[MAX_LUMIERES];')
    expect(cuiseur).toContain('float fx = faisceau(toL, uLampesDir[li]);')
    // hors du secteur, rien à cuire : on saute les deux marches
    expect(cuiseur).toContain('if (fx < 0.002) continue;')
    expect(cuiseur).toContain('vis[li] = clamp(res * tamis, 0.0, 1.0) * fx;')
    expect(cuiseur).toContain('wT *= fx;')
    expect(cuiseur).toContain('total += uLampesCol[li] * (res * fall * fx * uLampesInt[li]);')
  })

  it('la composition aussi : au sol, sur les toits, et dans la direction dominante', () => {
    expect(compose).toContain('uniform vec4 uLampesDir[MAX_LUMIERES];')
    expect(compose).toContain('float fx = faisceau(dl, uLampesDir[li]);')
    expect(compose).toContain('w *= fx;')
    // le dessus d'un solide reprend le faisceau à SA place, pas à son pied
    expect(compose).toContain('fx = faisceau(dlT, uLampesDir[li]);')
    expect(compose).toContain('lumHaut += uLampesCol[li] * (fall * fx * uLampesInt[li]);')
  })

  it('le faisceau voyage jusqu’aux deux shaders, et entre dans la clé de cuisson', () => {
    expect(source).toContain('faisceau: bornesFaisceau(l.direction, l.ouverture),')
    expect(source).toContain('this.lampDirScratch.set(lampes[i].faisceau, i * 4)')
    expect(source).toContain("gl.uniform4fv(lu['uLampesDir[0]'], this.lampDirScratch)")
    expect(source).toContain("gl.uniform4fv(cu['uLampesDir[0]'], this.lampDirScratch)")
    // sans lui dans la clé, tourner une lampe à l'éditeur laisserait la
    // carte d'avant à l'écran
    expect(source).toContain("`,F${l.faisceau.join('/')}`")
  })
})

describe('l’ombre courte ne se couche pas au pied de la paroi d’une applique', () => {
  // Vécu en jeu : l'ombre courte d'un solide remonte VERS la lumière sur
  // 56 u pour savoir s'il la cache. Une applique est à 4 u de sa paroi : la
  // marche la traversait, entrait dans le mur derrière elle, et couchait une
  // ombre au pied de ce mur, sous la lampe.
  it('la marche s’arrête à la lampe orientée qui éclaire ce sol', () => {
    expect(compose).toContain(
      'float jusquA = clamp((distOrientee - OMBRE_COURTE_FLOU) / max(lO, 1e-3), 0.0, 1.0);',
    )
    expect(compose).toContain('versLum *= jusquA;')
    // et elle s'efface au pied même de la lampe, au lieu de sonder sur place
    expect(compose).toContain(
      'float o = (1.0 - smoothstep(0.0, OMBRE_COURTE_FLOU, dO)) * smoothstep(0.0, 0.2, jusquA);',
    )
  })

  it('les tableaux sans lampe orientée ne changent pas : leur distance reste hors d’atteinte', () => {
    expect(compose).toContain('float distOrientee = 1e4;')
    // une lampe libre (bornes à −3) pèse pour 1e4 u : jusquA vaut 1, l'ombre
    // courte est celle d'avant
    expect(compose).toContain('accD += w * (uLampesDir[li].z > -2.5 ? dn : 1e4);')
    expect(compose).toContain('if (accW > 1e-5) distOrientee = accD / accW;')
    const libre = bornesFaisceau(undefined, undefined)
    expect(libre[2] > -2.5).toBe(false)
    expect(bornesFaisceau(0, OUVERTURE_MAX)[2] > -2.5).toBe(true)
  })
})
