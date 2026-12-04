import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { OMBRE_COURTE_PAR_HAUTEUR } from './volume'
import { CleHauteurs, MAX_BOXES, cleBoitesLumiere } from './renderer'
import { RETOMBEE_GLSL } from './retombee'
import type { ObstacleBox } from '../game/level'
import { occurrencesDans } from './blocsSource'

// LES HAUTEURS PAR BOÎTE (volume des parois, volet 4). Chaque solide a la
// hauteur que volume.ts lui donne (hauteursPartagees) : l'ombre courte, la
// carte cuite et la lumière du dessus la lisent, boîte par boîte, au lieu
// de la constante HAUTEUR_BLOCS. Le shader ne tourne pas sous vitest : on
// lit la SOURCE, comme epaisseur.spec.ts et lumiere.spec.ts.
const source = readFileSync(fileURLToPath(new URL('./renderer.ts', import.meta.url)), 'utf8')

const entre = (debut: string, fin: string, depuis = 0): string => {
  const a = source.indexOf(debut, depuis)
  expect(a).toBeGreaterThanOrEqual(0)
  const b = source.indexOf(fin, a + debut.length)
  expect(b).toBeGreaterThan(a)
  return source.slice(a, b)
}

const composeFs = entre('const COMPOSE_FS = `', '\n}`')
const lightFs = entre('const LIGHT_FS = `', '\n}`')
// (16/11 : la marche donne aussi la distance de pleine lumière ; 04/12 :
// c'est la BORNE de la marche, et le SDF rend aussi le fondu de l'obstacle
// — ombrePointe.ts ; le repère suit la signature)
const sceneSdf = entre('vec2 sceneSdf(vec2 p, float alt, float borne) {', '\n}', source.indexOf('const LIGHT_FS = `'))
const epaisseur = entre("// ——— L'ÉPAISSEUR", '// ——— LE FLANC')

describe('la table des hauteurs arrive au shader', () => {
  it('un quart de vec4 par boîte, dans les deux shaders : le budget d’uniformes tient', () => {
    // un vec4 par boîte coûterait 160 cases de plus à chaque shader, déjà
    // au-delà des 224 que WebGL2 garantit ; quatre hauteurs par vec4 n'en
    // coûtent que 40 (budgets.spec.ts tient MAX_BOXES lui-même)
    for (const fs of [composeFs, lightFs]) {
      expect(fs).toContain('uniform vec4 uBoxH[MAX_BOXES / 4];')
      expect(fs).toContain('float hauteurBoite(int bi)')
    }
  })

  it('MAX_BOXES se range en vec4 entiers : uBoxH[MAX_BOXES / 4] couvre toutes les boîtes', () => {
    // une division entière tronquerait : les dernières boîtes liraient hors
    // de la table
    expect(MAX_BOXES % 4).toBe(0)
  })

  it('son cache se périme avec la matière, l’habillage, la place — pas sans eux', () => {
    const mur: ObstacleBox = { minX: 0, minY: 0, maxX: 100, maxY: 20, material: 0 }
    const cache = new CleHauteurs()
    const perimee = (bs: ObstacleBox[]): boolean => cache.perimee(bs, bs.length, cleBoitesLumiere(bs, bs.length))
    // la première image calcule
    expect(perimee([mur])).toBe(true)
    // la même scène, d'autres objets : rien à refaire — c'est tout le cache
    expect(perimee([{ ...mur }])).toBe(false)
    expect(perimee([{ ...mur }])).toBe(false)
    // un mur devenu rideau est bas
    expect(perimee([{ ...mur, material: 8 }])).toBe(true)
    expect(perimee([{ ...mur, material: 8 }])).toBe(false)
    // un mur habillé en vitre (9) aussi, sans qu'aucune coordonnée bouge
    expect(perimee([mur])).toBe(true)
    expect(perimee([{ ...mur, skin: 9 }])).toBe(true)
    expect(perimee([{ ...mur, skin: 9 }])).toBe(false)
    // déplacé, ou une boîte de plus
    expect(perimee([{ ...mur, skin: 9, maxX: 120 }])).toBe(true)
    expect(perimee([{ ...mur, skin: 9, maxX: 120 }, mur])).toBe(true)
    expect(perimee([{ ...mur, skin: 9, maxX: 120 }, mur])).toBe(false)
  })

  it('l’image ne colle aucune chaîne de plus quand rien ne change', () => {
    // le cache compare la clé des boîtes (déjà bâtie pour l'image) et les
    // habillages un à un : il ne recolle plus une chaîne par boîte
    const corps = entre('perimee(boxes: readonly ObstacleBox[]', '\n  }\n')
    expect(corps).not.toMatch(/\+= `|\.join\(/)
    // la clé de cuisson porte la VERSION de la table, pas la table jointe
    expect(source).not.toContain('this.hauteurScratch.subarray(0, boxCount).join(')
    expect(source).toContain("key += '|H' + this.hauteursVersion")
    // et la version change là où la table se refait, et nulle part ailleurs
    const refaite = occurrencesDans(source, 'this.hauteursVersion++')
    expect(refaite).toHaveLength(1)
    expect(refaite[0].entetes[0]).toMatch(/^if \(.*this\.hauteursCle\.perimee\(.*\)$/)
  })

  it('elle vient de hauteursPartagees, une fois par décor, et suit l’ordre de peinture', () => {
    // UN seul appel, et DANS le bloc qui compare la clé à celle du dernier
    // calcul (this.hauteursCle) : sans ce cache, hauteursPartagees tournerait
    // à chaque image — 3 à 11 ms sur le hub (R2) — sans que rien ne le dise.
    // (appariement d'accolades : `if (true)` à la place du test passait vert)
    const appels = occurrencesDans(source, 'hauteursPartagees(')
    expect(appels).toHaveLength(1)
    expect(appels[0].entetes[0]).toMatch(/^if \(.*this\.hauteursCle.*\)$/)
    // case k du shader = boîte rangs[k] de la liste
    expect(source).toMatch(/this\.hauteurScratch\[k\]\s*=\s*this\.hauteursBoites\[i\]/)
    // la composition ne reçoit que les boîtes de la VUE (portee.ts) : le tri
    // lit cette table et recopie la hauteur de chaque boîte gardée à sa
    // nouvelle case — même ordre (portee.spec.ts). Le cuiseur, lui, cuit le
    // tableau entier : il garde la table telle quelle.
    expect(source).toMatch(/boitesDansLaVue\(\s*boxCount,\s*this\.boxScratch,\s*this\.auxScratch,\s*this\.hauteurScratch,/)
    expect(source).toContain("gl.uniform4fv(cu['uBoxH[0]'], this.vue.hauteurs)")
    expect(source).toContain("gl.uniform4fv(lu['uBoxH[0]'], this.hauteurScratch)")
  })
})

describe('la carte cuite lit la hauteur de chaque boîte', () => {
  it("chaque boîte est enjambée à SA hauteur ; la coque garde HAUTEUR_COQUE", () => {
    expect(sceneSdf).toContain('hauteurBoite(i)')
    expect(sceneSdf).toMatch(/dec\.y > 4\.5 \? HAUTEUR_COQUE : hauteurBoite\(i\)/)
    // la constante seule ne décide plus
    expect(sceneSdf).not.toMatch(/HAUTEUR_COQUE\s*:\s*HAUTEUR_BLOCS/)
  })

  it('les tamis (évent, vitre) se bornent aussi à la hauteur de leur boîte', () => {
    for (const nom of ['float grilleTrans(', 'float vitreTrans(']) {
      const corps = entre(nom, '\n}', source.indexOf('const LIGHT_FS = `'))
      expect(corps).toContain('hauteurBoite(i)')
    }
  })

  it('la borne de marche est la plus haute hauteur posée, pas la constante', () => {
    expect(source).toMatch(/hautMax = Math\.max\(hautMax, this\.hauteurScratch\[k\]\)/)
  })

  it("un toit bas reçoit l'ombre d'un voisin plus haut : la carte en porte la visibilité dans son alpha", () => {
    // le cuiseur marche une seconde fois, depuis le TOIT, à la hauteur du toit
    expect(lightFs).toContain('float hT = hauteurToit(p);')
    expect(lightFs).toMatch(/sceneSdf\(p \+ dir \* tT, hT \+ tT \* monte, max\(200\.0, tT \/ pen\)\)/)
    expect(lightFs).toContain('outColor = vec4(clamp(total, 0.0, 1.0), toitVis);')
    // la composition la lit et l'applique à la lumière du dessus
    expect(composeFs).toMatch(/toitVis = lm4\.a;/)
    expect(composeFs).toMatch(/lumHaut \*= mix\(1\.0, toitVis, step\(dCouv, 0\.0\)\);/)
  })

  it('la visibilité des toits pèse chaque lampe par ce qu’elle apporte au toit, comme lumHaut', () => {
    // une seule formule (retombee.ts), interpolée dans les deux shaders
    expect(source.match(/float retombeeToit\(/g)).toBeNull()
    expect(RETOMBEE_GLSL.match(/float retombeeToit\(/g)).toHaveLength(1)
    expect(source).toContain('const RETOMBEE_TOIT_GLSL = RETOMBEE_GLSL')
    for (const fs of [composeFs, lightFs]) expect(fs).toContain('${RETOMBEE_TOIT_GLSL}')
    // (le dernier argument : la diffusion de la lampe, large ou locale)
    expect(composeFs).toContain('float fall = retombeeToit(dn, uLampes[li].w, hRel, uLampesFix[li].x);')
    // au cuiseur : la hauteur de la lampe au-dessus du TOIT, et la retombée
    // en poids — l'intensité seule faisait compter une lampe lointaine masquée
    expect(lightFs).toContain('float hRelT = max(hL - hT, 0.0);')
    // (distN : la distance au point de la source le plus proche — la
    // retombée ne dépend pas du point que la passe vise, lampeEtendue.ts)
    expect(lightFs).toContain(
      'float wT = uLampesInt[li] * retombeeToit(max(distN, 1.0), uLampes[li].w, hRelT, uLampesFix[li].x);',
    )
    expect(lightFs).toContain('toitPoids += wT;')
    expect(lightFs).not.toContain('toitPoids += uLampesInt[li];')
  })
})

describe('la lumière du dessus et l’ombre courte suivent la hauteur', () => {
  it('le dessus prend la lumière à SA hauteur', () => {
    expect(composeFs).toContain('float hToit = iCouv >= 0 ? hauteurBoite(iCouv) : HAUTEUR_BLOCS;')
    expect(composeFs).toContain('float hRel = max(uLampes[li].z - hToit, 0.0);')
    expect(composeFs).not.toContain('uLampes[li].z - HAUTEUR_BLOCS')
  })

  it("l'ombre courte est longue de la hauteur de la boîte au-dessus de ce qui la reçoit", () => {
    const m = /#define OMBRE_COURTE_PAR_HAUTEUR ([0-9.]+)/.exec(source)
    expect(m).not.toBeNull()
    expect(Number(m![1])).toBeCloseTo(OMBRE_COURTE_PAR_HAUTEUR, 6)
    expect(epaisseur).toContain('float lO = OMBRE_COURTE_PAR_HAUTEUR * max(hauteurBoite(bi) - hRecoit, 0.0);')
    expect(epaisseur).toMatch(/vec2 versLum = lampeDir \* lO;/)
    // sur le toit d'un voisin plus bas, elle est retenue et peinte APRÈS la
    // boucle des boîtes : le toit se peint peut-être après la source
    expect(epaisseur).toContain('ombreToit = max(ombreToit')
    const apres = source.indexOf("// L'OMBRE COURTE SUR LES TOITS")
    expect(apres).toBeGreaterThan(source.indexOf("// ——— L'ÉPAISSEUR"))
    expect(source.slice(apres, apres + 1200)).toMatch(/col = mix\(col, col \* vec3\(0\.50, 0\.56, 0\.70\), ombreToit \* 0\.65\);/)
  })

  it("l'aura des hydro part au-delà du contact et laisse lire l'ombre courte", () => {
    const aura = entre('float aura = (1.0 - smoothstep(0.0, uHydroBand', 'col += auraCol')
    expect(aura).toContain('aura *= (1.0 - contact) * (1.0 - 0.4 * ombreCourte);')
  })
})
