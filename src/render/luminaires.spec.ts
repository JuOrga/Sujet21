import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  CADRE_CLOCHE,
  CADRE_TUBE,
  DEMI_QUAD_CLOCHE,
  DEMI_TUBE,
  PAS_TUBES,
  RAYON_CLOCHE,
  RECUL_ADOSSE,
  corpsVisible,
  coteReglette,
  demiQuadTube,
  dosLuminaire,
  forceVerre,
  pieceLuminaire,
  poseLuminaire,
  teinteVerre,
  tubesDuBandeau,
} from './luminaires'

// LE CORPS D'UNE LAMPE, troisième façon (04/12). Le capot (retiré le 03/12 :
// « on croit que c'est des obstacles, des parois ») puis rien du tout (« je
// n'aime pas non plus sans les assets », 04/12) ont précédé les SUSPENSIONS :
// une cloche de verre, des tubes nus, qu'on voit À TRAVERS. Ces tests
// tiennent ce qui les sépare d'un obstacle — et tombent si le capot, la
// barre continue ou le trait de la monture reviennent.

const source = readFileSync(fileURLToPath(new URL('./renderer.ts', import.meta.url)), 'utf8')
const assets = (nom: string): string => fileURLToPath(new URL(`../../public/assets/${nom}`, import.meta.url))
const outil = (nom: string): string =>
  readFileSync(fileURLToPath(new URL(`../../tools/images/${nom}`, import.meta.url)), 'utf8')
const entre = (debut: string, fin: string): string => {
  const i = source.indexOf(debut)
  expect(i, debut).toBeGreaterThanOrEqual(0)
  const j = source.indexOf(fin, i + debut.length)
  expect(j, fin).toBeGreaterThan(i)
  return source.slice(i, j)
}
const shader = entre('const LUMINAIRE_FS = `', '}`')
const passe = entre('private drawLuminaires(', '\n  private drawDecals(')

describe('ce qui a été retiré ne revient pas', () => {
  it('ni les images du capot, ni sa passe', () => {
    expect(source).not.toMatch(/lampe-(plafonnier|bande)\.webp/)
    expect(existsSync(assets('lampe-plafonnier.webp'))).toBe(false)
    expect(existsSync(assets('lampe-bande.webp'))).toBe(false)
    expect(source).not.toMatch(/drawLampes\s*\(/)
    expect(source).not.toMatch(/uLampeSprite/)
  })

  it('le shader de composition ne peint ni capot, ni pattes, ni « monture »', () => {
    expect(source).not.toMatch(/float capot\s*=/)
    expect(source).not.toMatch(/float pattes\s*=/)
    // (sans capot, la monture traçait un trait lumineux le long des bandeaux)
    expect(source).not.toMatch(/float halo = pow\(max\(0\.0, 1\.0 - dl \/ rayon\)/)
  })

  it('la lumière, elle, reste : la carte cuite éclaire le sol', () => {
    expect(source).toMatch(/uniform sampler2D uLightMap/)
    expect(source).toMatch(/eclFond = vec3\(uAmbiante\) \+ 0\.95 \* lm;/)
  })
})

describe('une suspension se voit à travers', () => {
  it('les deux images sont livrées, en deux moitiés (le corps, la carte de lumière)', () => {
    expect(existsSync(assets('lampe-cloche.webp'))).toBe(true)
    expect(existsSync(assets('lampe-tube.webp'))).toBe(true)
    expect(source).toContain("'/assets/lampe-cloche.webp'")
    expect(source).toContain("'/assets/lampe-tube.webp'")
    expect(shader).toContain('texture(uTexLuminaire, vec2(vUv.x * 0.5, vUv.y))')
    expect(shader).toContain('texture(uTexLuminaire, vec2(0.5 + vUv.x * 0.5, vUv.y)).r * uForce')
  })

  it('le verre S’AJOUTE à ce qu’il y a dessous : seul le corps couvre', () => {
    // sortie prémultipliée : couleur = corps + (1 − alpha du corps) · lumière,
    // alpha = celui du corps seul — la lumière n'en a pas, elle ne cache rien
    expect(shader).toContain('outColor = vec4(corps.rgb + (1.0 - corps.a) * lum, corps.a);')
    expect(passe).toContain('gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)')
    // et l'outil livre le corps prémultiplié, la lumière sans alpha
    expect(outil('lampes.py')).toContain('return np.concatenate([corps[..., :3] * a, a], axis=2)')
  })

  it('le verre prend la couleur de la lampe et blanchit vers son cœur', () => {
    expect(shader).toContain('vec3 lum = f * mix(uVerre, vec3(1.0), 0.55 * smoothstep(0.7, 1.0, f));')
    expect(passe).toContain('const verre = teinteVerre(l.rvb)')
    expect(passe).toContain("gl.uniform1f(lu['uForce'], forceVerre(l.intensite))")
    // un bleu sombre reste un verre allumé ; le noir ne divise pas par zéro
    expect(teinteVerre([0.1, 0.2, 0.4])).toEqual([0.25, 0.5, 1])
    expect(teinteVerre([0, 0, 0])).toEqual([1, 1, 1])
    // l'intensité éteint (0) sans jamais saturer (2)
    expect(forceVerre(0)).toBe(0)
    expect(forceVerre(0.5)).toBe(0.5)
    expect(forceVerre(2)).toBe(1)
  })

  it('elle se dessine par-dessus le sol et le liquide, et pas sans lumière', () => {
    const rendu = entre('this.drawDecals(decals, camera, viewportW, viewportH, params, timeSec)', 'this.drawModule2d(camera, viewportW, viewportH, timeSec, 1)')
    expect(rendu).toContain('if (lumiere > 0.5) this.drawLuminaires(lampes, boxes, boxCount, camera, viewportW, viewportH)')
    expect(rendu.indexOf('this.drawSponges(')).toBeLessThan(rendu.indexOf('this.drawLuminaires('))
  })
})

describe('un bandeau est une rangée de tubes, jamais une barre', () => {
  it('autant de tubes que la longueur en loge, répartis d’un bout à l’autre', () => {
    // 520 u (le bandeau de « Le rideau ») : trois tubes
    const r = tubesDuBandeau(260)
    expect(r.centres).toHaveLength(Math.round(520 / PAS_TUBES))
    expect(r.centres).toHaveLength(3)
    expect(r.echelle).toBe(1)
    // symétriques autour du milieu, à pas constant
    expect(r.centres[0]).toBeCloseTo(-r.centres[2], 9)
    expect(r.centres[1]).toBeCloseTo(0, 9)
    expect(r.centres[1] - r.centres[0]).toBeCloseTo(520 / 3, 9)
  })

  it('il reste du vide entre deux tubes : la rangée ne fait jamais une ligne', () => {
    for (let demi = 40; demi <= 800; demi += 5) {
      const { centres, echelle } = tubesDuBandeau(demi)
      const tube = 2 * DEMI_TUBE * echelle
      // aucun tube ne dépasse du bandeau
      expect(centres[0] - tube / 2).toBeGreaterThanOrEqual(-demi - 1e-9)
      expect(centres[centres.length - 1] + tube / 2).toBeLessThanOrEqual(demi + 1e-9)
      // et deux voisins ne se touchent pas (au moins un cinquième de tube)
      for (let i = 1; i < centres.length; i++)
        expect(centres[i] - centres[i - 1] - tube).toBeGreaterThanOrEqual(0.2 * tube - 1e-9)
    }
  })

  it('un bandeau plus court qu’un tube en porte un seul, réduit à sa longueur', () => {
    const r = tubesDuBandeau(40)
    expect(r.centres).toEqual([0])
    expect(r.echelle).toBeCloseTo(80 / (2 * DEMI_TUBE), 12)
    expect(r.echelle).toBeLessThan(1)
  })

  it('un tube n’est jamais étiré : son quad garde le rapport de l’image (2 × 1)', () => {
    for (const e of [1, 0.645, 0.3]) {
      const [le, travers] = demiQuadTube(e)
      expect(le / travers).toBe(2)
      expect(le * CADRE_TUBE).toBeCloseTo(DEMI_TUBE * e, 12)
    }
    // la passe ne pose que des quads de cette taille, un par centre
    expect(passe).toContain('const rangee = l.bandeau ? tubesDuBandeau(l.demiLong) : null')
    expect(passe).toContain('demiQuadTube(rangee.echelle)')
    expect(passe).not.toMatch(/demiLong \+/)
  })

  it('la cloche tient dans la moitié de son image : la marge est celle de sa lueur', () => {
    expect(DEMI_QUAD_CLOCHE * CADRE_CLOCHE).toBe(RAYON_CLOCHE)
  })
})

describe('les cadres sont les mêmes dans le moteur et dans les outils', () => {
  it('le rendu Blender et l’assemblage portent les nombres de luminaires.ts', () => {
    const blender = outil('blender/lampes.py')
    const assemble = outil('lampes.py')
    for (const src of [blender, assemble]) {
      expect(src).toMatch(new RegExp(`^CADRE_CLOCHE = ${CADRE_CLOCHE}\\b`, 'm'))
      expect(src).toMatch(new RegExp(`^CADRE_TUBE = ${CADRE_TUBE}\\b`, 'm'))
    }
    expect(assemble).toMatch(new RegExp(`^RAYON_CLOCHE = ${RAYON_CLOCHE}\\.0\\b`, 'm'))
    expect(assemble).toMatch(new RegExp(`^DEMI_TUBE = ${DEMI_TUBE}\\.0\\b`, 'm'))
  })
})

describe('quand une lampe montre son corps', () => {
  const sas = [{ minX: 1060, minY: -50, maxX: 1160, maxY: 50 }]

  it('par défaut, oui', () => {
    expect(corpsVisible({ x: 0, y: 0 }, sas)).toBe(true)
    expect(corpsVisible({ x: 0, y: 0, taille: 1 }, sas)).toBe(true)
  })

  it('pas si le concepteur l’a masqué — ni avec la taille 0 d’avant le 03/12', () => {
    expect(corpsVisible({ x: 0, y: 0, corps: false }, sas)).toBe(false)
    expect(corpsVisible({ x: 0, y: 0, taille: 0 }, sas)).toBe(false)
  })

  it('pas sur un sas : la balise de la sortie ne cache pas l’iris', () => {
    // (la lampe verte de « L'ancrage » et de « Le rideau » : 1110, 0)
    expect(corpsVisible({ x: 1110, y: 0 }, sas)).toBe(false)
    expect(corpsVisible({ x: 1040, y: 0 }, sas)).toBe(true)
    expect(passe).toContain('if (boxes[i].material === MAT_EXIT) sas.push(boxes[i])')
    expect(passe).toContain('if (!l.corps || !corpsVisible(l, sas)) continue')
  })

  it('la lampe par défaut de la cuve n’en a pas : personne ne l’a posée', () => {
    const defaut = entre('if (lumieres.length === 0) {', 'return lumieres.slice(0, MAX_LUMIERES)')
    expect(defaut).toContain('corps: false,')
  })
})

// LES PIÈCES ORIENTÉES (04/12 : « est-ce que ce serait possible de choisir la
// direction de la lumière et que l'asset s'adapte, même s'il faut le
// changer »). Une cloche vue de dessus est ronde : rien n'y dit vers où elle
// éclaire. Une lampe orientée prend donc une pièce qui a un DOS et un DEVANT
// — l'applique, la réglette — et la tourne avec elle.
describe('une lampe orientée change de pièce, et la tourne avec elle', () => {
  const rad = (d: number): number => (d * Math.PI) / 180

  it('quatre pièces : libre ou orientée, ronde ou bandeau', () => {
    expect(pieceLuminaire(false, false)).toBe('cloche')
    expect(pieceLuminaire(true, false)).toBe('tube')
    expect(pieceLuminaire(false, true)).toBe('applique')
    expect(pieceLuminaire(true, true)).toBe('reglette')
    expect(passe).toContain('const piece = pieceLuminaire(l.bandeau, l.dirRad !== null)')
  })

  it('les deux nouvelles images sont livrées, au format de celles qu’elles remplacent', () => {
    for (const nom of ['lampe-applique.webp', 'lampe-reglette.webp']) {
      expect(existsSync(assets(nom))).toBe(true)
      expect(source).toContain(`'/assets/${nom}'`)
    }
    // l'outil les assemble avec les deux autres, et le script Blender les rend
    expect(outil('lampes.py')).toContain(
      "PIECES = (('cloche', cloche), ('tube', tube), ('applique', applique), ('reglette', reglette))",
    )
    expect(outil('blender/lampes.py')).toContain("LAMPES = ['cloche', 'tube', 'applique', 'reglette']")
  })

  it('une lampe libre garde sa pose d’avant : la cloche droite, le tube sur son axe', () => {
    expect(poseLuminaire(false, 0, null)).toEqual({ u: [1, 0], v: [0, 1] })
    // (l'angle d'une lampe ronde ne compte pas)
    expect(poseLuminaire(false, rad(40), null)).toEqual({ u: [1, 0], v: [0, 1] })
    const t = poseLuminaire(true, rad(90), null)
    expect(t.u[0]).toBeCloseTo(0, 12)
    expect(t.u[1]).toBeCloseTo(1, 12)
    expect(t.v[0]).toBeCloseTo(-1, 12)
    expect(t.v[1]).toBeCloseTo(0, 12)
  })

  it('le verre de l’applique (la droite de son image) regarde sa direction', () => {
    for (let d = 0; d < 360; d += 15) {
      const { u, v } = poseLuminaire(false, 0, rad(d))
      expect(u[0]).toBeCloseTo(Math.cos(rad(d)), 12)
      expect(u[1]).toBeCloseTo(Math.sin(rad(d)), 12)
      // une rotation, pas un miroir : l'image n'est jamais retournée
      expect(u[0] * v[1] - u[1] * v[0]).toBeCloseTo(1, 12)
    }
  })

  it('la réglette reste sur l’axe du bandeau, son devant du côté qu’il éclaire', () => {
    // bandeau horizontal : vers le haut (90°) ou vers le bas (270°)
    expect(coteReglette(0, rad(90))).toBe(1)
    expect(coteReglette(0, rad(270))).toBe(-1)
    const haut = poseLuminaire(true, 0, rad(90))
    const bas = poseLuminaire(true, 0, rad(270))
    expect(haut.u).toEqual([1, 0])
    expect(bas.u).toEqual([1, 0])
    expect(haut.v[1]).toBeCloseTo(1, 12)
    expect(bas.v[1]).toBeCloseTo(-1, 12)
    // quels que soient l'axe et le côté, le devant (v) regarde la direction
    for (const angle of [0, 30, 90, 135])
      for (const cote of [90, 270]) {
        const dir = rad(angle + cote)
        const { v } = poseLuminaire(true, rad(angle), dir)
        expect(v[0] * Math.cos(dir) + v[1] * Math.sin(dir)).toBeCloseTo(1, 12)
      }
    // une direction couchée sur l'axe ne choisit pas : le côté d'un tube nu
    expect(coteReglette(0, 0)).toBe(1)
    expect(coteReglette(rad(90), rad(270))).toBe(1)
  })

  it('une pièce adossée suit le sommet de sa paroi, une pièce en pleine salle ne bouge pas', () => {
    // le dos : ce peu derrière la pièce, à l'opposé de son devant
    expect(dosLuminaire(100, 50, false, poseLuminaire(false, 0, 0))).toEqual([100 - RECUL_ADOSSE, 50])
    const versLeBas = dosLuminaire(0, 588, true, poseLuminaire(true, 0, rad(270)))
    expect(versLeBas[0]).toBeCloseTo(0, 9)
    expect(versLeBas[1]).toBeCloseTo(588 + RECUL_ADOSSE, 9)
    // (une applique se pose à 4 u de sa paroi, une réglette à 12 : le recul
    // les trouve toutes deux, sans aller chercher un bloc plus loin)
    expect(RECUL_ADOSSE).toBeGreaterThan(12)
    expect(RECUL_ADOSSE).toBeLessThan(40)
    // la passe ne déplace une pièce que portée par un solide : cherché dans le
    // dos d'une orientée, sous une libre
    expect(passe).toContain('if (this.reliefK > 0) {')
    expect(passe).toContain('l.dirRad !== null ? dosLuminaire(px, py, l.bandeau, pose) : [px, py]')
    expect(passe).toContain('const hParoi = this.hauteurSousDecal(ax, ay)')
    expect(passe).toContain('if (hParoi > 0) f = fractionSommet(this.reliefK, this.zoomRelief, hParoi)')
    expect(passe).toContain('if (f > 0) [x, y] = pointDuSommet(x, y, this.centreRelief[0], this.centreRelief[1], f)')
  })

  it('relief allumé, le dessus d’une paroi cache les lampes qui sont derrière elle', () => {
    // JuC137, 23/12 : une rangée de tubes pendue derrière une cloison se
    // peignait par-dessus son dessus
    const masque = passe.indexOf('this.passeSousSommets(hParoi <= 0)')
    expect(masque).toBeGreaterThan(0)
    // chaque pièce pose son masque avant de se peindre…
    expect(masque).toBeLessThan(passe.indexOf('gl.drawArrays(gl.TRIANGLES, 0, 6)'))
    // … et la passe rend la profondeur comme elle l'a trouvée
    expect(passe).toMatch(/if \(lance\) \{\s*if \(this\.reliefK > 0\) this\.passeSousSommets\(false\)/)
    // le masque ne vaut que si le quad est ENTRE ses deux valeurs (0 sous un
    // sommet, 1 ailleurs) : z = 0 à l'écran, 0,5 en profondeur
    expect(source).toMatch(/const DECAL_VS = [\s\S]*?gl_Position = vec4\([^;]*, 0\.0, 1\.0\);/)
  })
})
