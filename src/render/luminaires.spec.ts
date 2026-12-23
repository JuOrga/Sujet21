import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  CADRE_NEON,
  DEMI_QUAD_COURSIVE,
  DEPART_CABLE,
  ECART_MAX,
  LARGE_CABLE,
  MAILLE_CABLE,
  PLATINE,
  SOL,
  TROU,
  type Appui,
  CADRE_TUBE,
  DEMI_NEON,
  DEMI_QUAD_NEON,
  DEMI_TUBE,
  PAS_TUBES,
  RECUL_ADOSSE,
  corpsVisible,
  coteReglette,
  demiQuadTube,
  dosLuminaire,
  forceVerre,
  maillesDuCable,
  pieceLuminaire,
  poseCoursive,
  poseLuminaire,
  teinteVerre,
  tubesDuBandeau,
} from './luminaires'

// LE CORPS D'UNE LAMPE, cinquième façon (23/12). Le capot (retiré le 03/12 :
// « on croit que c'est des obstacles, des parois »), rien du tout (« je
// n'aime pas non plus sans les assets », 04/12), la cloche de verre (« on
// dirait des éléments du décor avec lesquels on peut interagir », 23/12) puis
// le néon court (« je n'aime pas, le fait qu'elle flotte comme ça », 23/12)
// ont précédé la LAMPE DE COURSIVE, vissée au fond avec son câble. Un bandeau
// est une rangée de tubes qu'on voit À TRAVERS. Ces tests tiennent ce qui les
// sépare d'un obstacle — et tombent si le capot, la barre continue, le trait
// de la monture, le disque de la cloche ou une lampe sans attache reviennent.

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

  it('ni la cloche : le corps d’une lampe ronde n’est pas un rond', () => {
    expect(source).not.toMatch(/lampe-cloche/)
    expect(existsSync(assets('lampe-cloche.webp'))).toBe(false)
    // les pièces de la lampe ronde se bâtissent sans disque ni cerclage : le
    // rond cerclé est la forme de ce qui sert (iris, vannes, mires)
    const blender = outil('blender/lampes.py')
    for (const piece of ['coursive', 'neon_nu', 'applique']) {
      const i = blender.indexOf(`def ${piece}(at`)
      expect(i, piece).toBeGreaterThanOrEqual(0)
      expect(blender.slice(i, blender.indexOf('\ndef ', i + 1)), piece).not.toMatch(/at\.(disque|anneau|prisme)\(/)
    }
  })

  it('ni le néon court, pendu en pleine salle sans rien qui le tienne', () => {
    expect(source).not.toMatch(/lampe-neon/)
    expect(existsSync(assets('lampe-neon.webp'))).toBe(false)
    // la passe des tubes, par-dessus le liquide, saute les lampes vissées
    expect(passe).toContain("if (piece === 'coursive') continue")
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

describe('une lampe se voit à travers', () => {
  it('les images sont livrées, en deux moitiés (le corps, la carte de lumière)', () => {
    for (const nom of ['lampe-coursive.webp', 'lampe-cable.webp', 'lampe-tube.webp']) {
      expect(existsSync(assets(nom)), nom).toBe(true)
      expect(source).toContain(`'/assets/${nom}'`)
    }
    expect(shader).toContain('texture(uTexLuminaire, vec2(u * 0.5, vUv.y))')
    expect(shader).toContain('texture(uTexLuminaire, vec2(0.5 + u * 0.5, vUv.y)).r * uForce')
    // et chacune s'arrête avant la couture : sans cette marge, la carte de
    // lumière (alpha plein) bavait en un trait noir au bord droit du corps
    expect(shader).toContain('float u = clamp(vUv.x, bord, 1.0 - bord);')
  })

  it('le verre d’un tube S’AJOUTE à ce qu’il y a dessous : seul le corps couvre', () => {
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

  it('un tube se dessine par-dessus le sol et le liquide, et pas sans lumière', () => {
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

  it('le néon d’une applique est le même tube, plus court', () => {
    expect(DEMI_QUAD_NEON * CADRE_NEON).toBeCloseTo(DEMI_NEON, 12)
    // assez court pour ne pas se lire comme un bandeau, assez long pour
    // rester un tube et non un point
    expect(DEMI_NEON).toBeLessThan(0.7 * DEMI_TUBE)
    expect(DEMI_NEON).toBeGreaterThan(0.45 * DEMI_TUBE)
  })
})

describe('les cadres sont les mêmes dans le moteur et dans les outils', () => {
  it('le rendu Blender et l’assemblage portent les nombres de luminaires.ts', () => {
    const blender = outil('blender/lampes.py')
    const assemble = outil('lampes.py')
    for (const src of [blender, assemble]) {
      expect(src).toMatch(new RegExp(`^CADRE_NEON = ${CADRE_NEON}\\b`, 'm'))
      expect(src).toMatch(new RegExp(`^CADRE_TUBE = ${CADRE_TUBE}\\b`, 'm'))
      expect(src).toMatch(new RegExp(`^DEMI_NEON = ${DEMI_NEON}\\.0\\b`, 'm'))
      expect(src).toMatch(new RegExp(`^DEMI_TUBE = ${DEMI_TUBE}\\.0\\b`, 'm'))
      expect(src).toMatch(new RegExp(`^DEMI_QUAD_COURSIVE = ${DEMI_QUAD_COURSIVE}\\.0\\b`, 'm'))
      expect(src).toMatch(new RegExp(`^MAILLE_CABLE = ${MAILLE_CABLE}\\.0\\b`, 'm'))
    }
    expect(blender).toMatch(new RegExp(`^LARGE_CABLE = ${LARGE_CABLE}\\.0\\b`, 'm'))
    // la platine et le boîtier que la pose fait tenir sont ceux qu'on a bâtis
    expect(blender).toContain(`gelule(at, 'plat', c, c, ${PLATINE.demiLong} * k, ${PLATINE.demiLarge} * k,`)
    expect(blender).toContain(`pave('capot', -${PLATINE.demiBoitier}, ${PLATINE.demiBoitier}, 14, 27,`)
    expect(blender).toContain(`pave('plat', -4.5, 4.5, 25, ${PLATINE.boitier},`)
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

// LA LAMPE DE COURSIVE (23/12). Le néon court « flottait » : ces tests
// tiennent ce qui l'ancre — un appui sous toute la platine, un câble qui va
// jusqu'à une paroi, le liquide devant.
describe('une lampe ronde est fixée au décor', () => {
  // une salle de 2000 × 1200 ; `pieces` : des rectangles et leur appui, le
  // dernier l'emporte (comme à l'écran)
  type Piece = [number, number, number, number, number]
  const salle =
    (...pieces: Piece[]): Appui =>
    (x, y) => {
      if (Math.abs(x) > 1000 || Math.abs(y) > 600) return Infinity
      let a = SOL
      for (const [x0, y0, x1, y1, appui] of pieces) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) a = appui
      return a
    }

  it('vissée où elle éclaire, son câble monte jusqu’à la paroi du dessus', () => {
    const libre = poseCoursive(100, 0, salle())
    expect(libre).toMatchObject({ x: 100, y: 0, sens: [0, 1] })
    expect(libre!.cable).toBeCloseTo(600, 0)
    // il s'arrête à la face du premier solide, au quart d'unité près
    const mur = poseCoursive(100, 0, salle([-1000, 333.3, 1000, 400, 140]))
    expect(Math.abs(mur!.cable - 333.3)).toBeLessThanOrEqual(0.25)
  })

  it('jamais de câble devant une baie : il part vers la plus proche des autres parois', () => {
    const pose = poseCoursive(700, 0, salle([-1000, 200, 1000, 400, TROU]))
    expect(pose).toMatchObject({ x: 700, y: 0, sens: [1, 0] })
    expect(pose!.cable).toBeCloseTo(300, 0)
    // cernée de trous, elle reste vissée, sans câble
    const cernee = salle([-300, -300, 300, 300, TROU], [-100, -100, 100, 100, SOL])
    expect(poseCoursive(0, 0, cernee)).toEqual({ x: 0, y: 0, sens: [0, 1], cable: 0 })
  })

  it('à cheval sur un bord, elle se décale sans changer d’appui', () => {
    // un mur dont la face est à 12 u de la lumière : la platine en fait 40
    const appui = salle([112, -600, 300, 600, 140])
    const pose = poseCoursive(100, 0, appui)!
    expect(pose.x).toBeLessThan(100)
    expect(Math.hypot(pose.x - 100, pose.y)).toBeLessThanOrEqual(ECART_MAX + 1e-9)
    expect(appui(pose.x + PLATINE.demiLong, pose.y)).toBe(SOL)
    expect(pose.sens).toEqual([0, 1])
  })

  it('sur un solide : sur son dessus s’il la porte en entier, sinon pas de corps', () => {
    expect(poseCoursive(0, 0, salle([-200, -100, 200, 100, 140]))).toEqual({ x: 0, y: 0, sens: [0, 1], cable: 0 })
    // un mur debout, trop mince pour elle couchée : elle se met debout
    expect(poseCoursive(0, 0, salle([-30, -300, 30, 300, 140]))!.sens[1]).toBe(0)
    // un tampon de 60 u : elle déborderait — elle éclaire sans corps
    expect(poseCoursive(0, 0, salle([-30, -30, 30, 30, 90]))).toBeNull()
  })

  it('rien où visser : le vide, une baie, l’enceinte', () => {
    expect(poseCoursive(0, 0, salle([-200, -200, 200, 200, TROU]))).toBeNull()
    expect(poseCoursive(1100, 0, salle())).toBeNull()
  })

  it('les mailles du câble se suivent, entières côté paroi, de la paroi au boîtier', () => {
    for (const long of [DEPART_CABLE + 5, 88, 300, 601.3]) {
      const m = maillesDuCable(long)
      expect(m[0][1]).toBe(long)
      expect(m[m.length - 1][0]).toBe(DEPART_CABLE)
      m.forEach(([debut, fin], i) => {
        if (i > 0) expect(fin).toBeCloseTo(m[i - 1][0], 9)
        if (i < m.length - 1) expect(fin - debut).toBeCloseTo(MAILLE_CABLE, 9)
        expect(fin).toBeGreaterThan(debut)
      })
    }
    expect(maillesDuCable(0)).toEqual([])
  })

  it('le liquide passe DEVANT, et le relief la cache comme un décalque du sol', () => {
    expect(shader).toContain('if (uFixee > 0.5) {')
    expect(shader).toMatch(/outColor = vec4\(corps\.rgb \+ lum, corps\.a\) \* \(1\.0 - smoothstep\(uThreshold - sfn/)
    const fixees = entre('private drawLampesFixees(', '// LES LUMINAIRES PENDUS OU ADOSSÉS')
    expect(fixees).toContain('this.passeSousSommets(h < 0)')
    // le même programme peint ensuite les tubes : il est rendu à leur règle
    expect(fixees).toContain("gl.uniform1f(lu['uFixee'], 0)")
    // le câble derrière la machinerie, la lampe devant
    const decor = source.indexOf('this.drawDecals(decals, camera')
    expect(source.indexOf("this.drawLampesFixees(fixees, 'cable'")).toBeLessThan(decor)
    expect(source.indexOf("this.drawLampesFixees(fixees, 'coursive'")).toBeGreaterThan(decor)
  })
})

// LES PIÈCES ORIENTÉES (04/12 : « est-ce que ce serait possible de choisir la
// direction de la lumière et que l'asset s'adapte, même s'il faut le
// changer »). Un tube nu éclaire des deux côtés : rien n'y dit vers où. Une lampe orientée prend donc une pièce qui a un DOS et un DEVANT
// — l'applique, la réglette — et la tourne avec elle.
describe('une lampe orientée change de pièce, et la tourne avec elle', () => {
  const rad = (d: number): number => (d * Math.PI) / 180

  it('quatre pièces : libre ou orientée, ronde ou bandeau', () => {
    expect(pieceLuminaire(false, false)).toBe('coursive')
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
    // l'outil les assemble avec les autres, et le script Blender les rend
    for (const piece of ['coursive', 'cable', 'tube', 'applique', 'reglette'])
      expect(outil('lampes.py')).toContain(`('${piece}', ${piece}),`)
    expect(outil('blender/lampes.py')).toContain("LAMPES = ['coursive', 'cable', 'tube', 'applique', 'reglette']")
  })

  it('un bandeau libre garde sa pose d’avant : le tube sur son axe', () => {
    const t = poseLuminaire(true, rad(90), null)
    expect(t.u[0]).toBeCloseTo(0, 12)
    expect(t.u[1]).toBeCloseTo(1, 12)
    expect(t.v[0]).toBeCloseTo(-1, 12)
    expect(t.v[1]).toBeCloseTo(0, 12)
  })

  it('le devant de l’applique (la droite de son image) regarde sa direction', () => {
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
