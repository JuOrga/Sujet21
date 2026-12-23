import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { HAUTEUR_BLOCS, HAUTEUR_CORPS } from './hauteurs'
import { HAUTEUR_DE_RANG, RANG_DE_MATIERE } from './volume'
import { MAT_GRILLE, MAT_MEMBRANE, MAT_RIDEAU } from '../game/level'
import { COQUE_EST, COQUE_NORD, FORME_ARC, coinSommets, coqueSdfLocal, formeContact, type FormeContact } from '../game/formes'
import {
  MATIERES_PERMEABLES,
  RELIEF_PAROIS_GLSL,
  corpsSousSommets,
  TRAVERS_PERMEABLE,
  devantTranche,
  facteurRelief,
  fonduRelief,
  faceFlanc,
  facesTranche,
  flancAffine,
  flancBalaye,
  flancBalayeCapsule,
  flancBalayeDisque,
  flancBalayeTriangle,
  AFFINAGE,
  PAS_AFFINE,
  fractionSommet,
  hauteurAppui,
  hauteurVueAutres,
  basesDuCorps,
  corpsVu,
  CORPS_RELIEF_GLSL,
  GALBE_CORPS,
  profilGalbe,
  LUEUR_HAUT_FLANC,
  lueurCorpsFlanc,
  PAS_CORPS,
  pointDuSommet,
  pointPose,
  solCache,
} from './reliefParois'
import { blocApres, occurrencesDans } from './blocsSource'
import { MODULE2D_VS } from './module2dShader'

// LE RELIEF 2.5D RÉPARÉ (volume des parois, volet 1). Les règles pures sont
// testées ici ; le shader ne tourne pas sous vitest : on lit sa SOURCE, comme
// epaisseur.spec.ts et hauteursBoites.spec.ts.
const lire = (chemin: string): string =>
  readFileSync(fileURLToPath(new URL(chemin, import.meta.url)), 'utf8')
const source = lire('./renderer.ts')
const main = lire('../main.ts')

// un morceau de la source, de `debut` à `fin` — vide s'il manque : chaque
// test échoue alors sur ce qu'il attend, pas le fichier entier au chargement
const entre = (debut: string, fin: string, depuis = 0): string => {
  const a = source.indexOf(debut, depuis)
  if (a < 0) return ''
  const b = source.indexOf(fin, a + debut.length)
  return b < 0 ? '' : source.slice(a, b)
}
const composeFs = entre('const COMPOSE_FS = `', '\n}`')
const debutCompo = source.indexOf('const COMPOSE_FS = `')
const couverture = entre('// ——— LA COUVERTURE', '// LA LUMIÈRE SUR LE DESSUS', debutCompo)
const lumiereToit = entre('// LA LUMIÈRE SUR LE DESSUS', '// ——— RELIEF 2.5D', debutCompo)
const boucle = entre('// ——— RELIEF 2.5D', "// L'OMBRE COURTE SUR LES TOITS", debutCompo)
const epaisseur = entre("// ——— L'ÉPAISSEUR", '// ——— LE FLANC', debutCompo)
const flanc = entre('// ——— LE FLANC', 'if (mat < 2.5) {', debutCompo)
const matiereFlanc = entre('vec3 matiereFlanc(', '\n}\n', debutCompo)
const drawVie = entre('private drawVie(', '\n  }\n')
const drawDecals = entre('private drawDecals(', '\n  }\n')
const decalFs = entre('const DECAL_FS = `', '}`')
const rendu = entre('// Passe B — composition', '// Passe C — cellules')
const decorNet = entre('private drawDecorNet(', '\n  }\n')
// publique : la toile 2D y lit le support des coupelles (main.ts)
const sousDecal = entre('\n  hauteurSousDecal(x: number', '\n  }\n')
const passeSous = entre('private passeSousSommets(', '\n  }\n')
const drawModule = entre('private drawModule2d(', '\n  }\n')
const ecrit = entre('private ecritProfondeur(', '\n  }\n')

// les matières SOLIDES, d'après la table des hauteurs (volume.ts) : tout ce
// qui a un rang a un corps
const SOLIDES = Object.keys(RANG_DE_MATIERE).map(Number)
// un relief allumé (RELIEF_K.fort, main.ts) pour les règles pures
const R = 0.07

describe('les règles pures du relief', () => {
  it('le sommet s’écarte selon la hauteur : un mur haut garde son flanc, une plaque basse en a un court', () => {
    expect(facteurRelief(HAUTEUR_DE_RANG.haut)).toBe(1)
    expect(facteurRelief(HAUTEUR_DE_RANG.moyen)).toBeCloseTo(90 / 140, 6)
    expect(facteurRelief(HAUTEUR_DE_RANG.bas)).toBeCloseTo(40 / 140, 6)
    // bornée au mur haut, comme la coque pour l'image
    expect(facteurRelief(2400)).toBe(1)
    expect(facteurRelief(0)).toBe(0)
    expect(facteurRelief(-5)).toBe(0)
    expect(HAUTEUR_DE_RANG.haut).toBe(HAUTEUR_BLOCS)
  })

  it('le relief se fond au zoom de carte, comme le shader', () => {
    expect(fonduRelief(1)).toBe(1)
    expect(fonduRelief(0.5)).toBeCloseTo(0.6, 6)
    expect(fonduRelief(0)).toBe(0)
    expect(fractionSommet(0.07, 1, HAUTEUR_BLOCS)).toBeCloseTo(0.07, 6)
    expect(fractionSommet(0.07, 0.5, 90)).toBeCloseTo(0.07 * 0.6 * (90 / 140), 6)
    expect(fractionSommet(0, 1, HAUTEUR_BLOCS)).toBe(0)
  })

  it('pointDuSommet est la réciproque de la règle du shader : un décalque tombe sur le sommet', () => {
    // le shader montre, au point w de l'écran, le sommet du point c + (w − c)(1 − f)
    const c: [number, number] = [120, -40]
    for (const f of [0, 0.02, 0.07]) {
      for (const q of [[0, 0], [500, 300], [-800, 120]] as const) {
        const [wx, wy] = pointDuSommet(q[0], q[1], c[0], c[1], f)
        expect(c[0] + (wx - c[0]) * (1 - f)).toBeCloseTo(q[0], 6)
        expect(c[1] + (wy - c[1]) * (1 - f)).toBeCloseTo(q[1], 6)
      }
    }
    // f = 0 : le décalque ne bouge pas
    expect(pointDuSommet(310, 20, 0, 0, 0)).toEqual([310, 20])
  })

  it('relief éteint, la règle vaut 0 partout : le rendu d’avant reste, par construction', () => {
    // relief éteint, le shader appelle la règle avec dV = d (le sommet ne
    // bouge pas) et flanc = 0 — or, sur la base, 1 − smoothstep(−w, 0, d)
    // vaut 1 : sans le facteur de relief, une ligne sortie de sa garde
    // uRelief cachait le fluide dans tout solide (membrane, rideau, évent),
    // par défaut. La règle prend le relief et vaut 0 sans lui, quoi qu'on
    // lui passe d'autre.
    for (let d = -60; d <= 60; d += 0.5) {
      for (const dV of [d, d - 20, d + 20, -35, 12]) {
        for (const flanc of [0, 0.5, 1]) {
          for (const op of [0.4, 1]) {
            expect(solCache(0, d, dV, flanc, 2.5, op), `d ${d} dV ${dV} flanc ${flanc}`).toBe(0)
          }
        }
      }
    }
    // relief allumé, hors du dessus et hors de la tranche, rien n'est caché
    for (const d of [0.5, 4, 60]) expect(solCache(R, d, d, 0, 2.5)).toBe(0)
    // le jumeau GLSL porte la même porte d'entrée
    expect(RELIEF_PAROIS_GLSL).toMatch(/float solCache\(float relief, [^)]*\) \{\s*if \(relief <= 0\.0\) return 0\.0;/)
  })

  it('relief éteint, le shader ne calcule pas la règle : chaque appel est DANS une garde uRelief', () => {
    // appariement d'accolades (blocsSource.ts) : une regex « A[\s\S]*B » ne
    // vérifiait qu'un ordre, et la ligne sortie du bloc la satisfaisait encore
    const garde = blocApres(boucle, 'if (uRelief > 0.0 && solide) {')
    expect(garde).toContain('solPropre = solCache(uRelief, d, dV, flanc, edgeW, opaciteDessus, matPermeable(mat) ? 1.0 : 0.0);')
    expect(garde).toContain('solSousSommets = max(solSousSommets, solPropre);')
    // le masque du fluide ne grandit que sous une garde uRelief — les solides
    // comme les trois branches à pièces (surchauffeur, chaudière, conduite),
    // et la TRANCHE de la chaudière, du surchauffeur et de la conduite
    // (17/11) : elle cache le sol comme le flanc d'un mur
    const versements = occurrencesDans(composeFs, 'solSousSommets = max(')
    // (et la réunion des deux masques, étanches et perméables)
    versements.push(...occurrencesDans(composeFs, 'solSousPermeable = max('))
    expect(versements.length).toBe(9)
    for (const v of versements) {
      expect(v.entetes.some((e) => e.includes('uRelief > 0.0')), composeFs.slice(v.position, v.position + 90)).toBe(true)
    }
    // et chaque appel de la règle lui passe le relief
    const appels = occurrencesDans(composeFs, 'solCache(')
    expect(appels.length).toBe(4)
    for (const a of appels) expect(composeFs.startsWith('solCache(uRelief, ', a.position)).toBe(true)
  })

  it('un dessus opaque cache ce qui est dessous, partout où il couvre', () => {
    // sous le dessus, base comprise : le fluide qui traverse un solide
    // perméable (membrane, évent, rideau) entre sous le dessus et ressort
    // au-delà du débord
    expect(solCache(R, -3, -35, 0, 2.5)).toBe(1)
    expect(solCache(R, -20, -5, 0, 2.5)).toBe(1)
    expect(solCache(R, -12, -12, 0, 2.5)).toBe(1)
  })

  it('un solide mince, du fluide dans sa base : aucune transition sous le dessus', () => {
    // une membrane de 40 u, relief fort à 480 u du centre : son sommet glisse
    // de 21,6 u. Coupe en x : d la base, dV le sommet, la tranche côté centre.
    const T = 40
    const delta = 21.6
    const w = 2.5
    const coupe = (x: number, permeable: number): number => {
      const d = Math.abs(x) - T / 2
      const dV = Math.abs(x - delta) - T / 2
      const flanc = d <= 0 && dV > 0 ? 1 : 0
      return solCache(R, d, dV, flanc, w, 1, permeable)
    }
    const valeurs: number[] = []
    for (let x = -T / 2 + delta + w; x <= T / 2 + delta - w; x += 0.5) valeurs.push(coupe(x, 1))
    expect(valeurs.length).toBeGreaterThan(20)
    // une seule valeur sous tout le dessus : pas de couture au milieu
    for (const v of valeurs) expect(v).toBe(1)
    // DEVANT LA TRANCHE, côté centre : la face est opaque, le fluide que la
    // base contient ne s'y peint pas (il se lisait devant le mur — relecture
    // finale, mineur 1)… sauf une bande de pied d'environ un fondu, où il
    // touche le bas du flanc
    for (let x = -T / 2 + 1.5 * w; x < -T / 2 + delta; x += 0.5) expect(coupe(x, 1), `x ${x}`).toBe(1)
    for (let x = -T / 2 + 0.05; x <= -T / 2 + 0.5 * w; x += 0.25) expect(coupe(x, 1), `x ${x}`).toBe(0)
  })

  it('un solide étanche : devant sa tranche, sur la base, rien n’est caché — le pied y est la lisière', () => {
    // un étanche ne contient rien dans sa base que la lisière du fluide qui
    // touche son pied : la tranche ne la cache pas
    for (const d of [-0.5, -2, -10, -30]) expect(solCache(R, d, 12, 1, 2.5)).toBe(0)
    expect(solCache(R, -10, 12, 1, 2.5, 1, 0)).toBe(0)
    // un perméable, au-delà de la bande de pied : caché ; dans la bande : non
    expect(solCache(R, -10, 12, 1, 2.5, 1, 1)).toBe(1)
    expect(solCache(R, -0.5, 12, 1, 2.5, 1, 1)).toBe(0)
    // relief éteint, rien, perméable ou pas
    expect(solCache(0, -10, 12, 1, 2.5, 1, 1)).toBe(0)
  })

  it('les perméables sont les solides que le fluide traverse : évent, membrane, rideau', () => {
    // la vapeur passe l'évent, l'eau la membrane, la glace le rideau (level.ts)
    expect([...MATIERES_PERMEABLES].sort()).toEqual([MAT_GRILLE, MAT_MEMBRANE, MAT_RIDEAU].sort())
    // le jumeau GLSL, généré de la même liste
    for (const m of MATIERES_PERMEABLES) expect(RELIEF_PAROIS_GLSL).toContain(`abs(mat - ${m}.0) < 0.5`)
    expect(RELIEF_PAROIS_GLSL).toContain('bool matPermeable(float mat)')
    // et le shader le passe à la règle, boîte par boîte
    expect(boucle).toContain('solPropre = solCache(uRelief, d, dV, flanc, edgeW, opaciteDessus, matPermeable(mat) ? 1.0 : 0.0);')
  })

  it('le dessus translucide de la vitre ne cache le sol qu’à son opacité', () => {
    expect(solCache(R, 5, -20, 0, 2.5, 0.4)).toBeCloseTo(0.4, 6)
    expect(solCache(R, -5, -20, 0, 2.5, 1)).toBe(1)
    // sa tranche (le dormant) reste opaque
    expect(solCache(R, 6, 9, 1, 2.5, 0.4)).toBe(1)
  })

  it('le sol que le sommet recouvre au-delà du pied est caché ; le pied vu reste visible', () => {
    // au-delà du pied (d > 0), sous le sommet (dV ≤ 0) : caché — le fluide
    // qui touche le pied de ce côté passe dessous
    expect(solCache(R, 3, -25, 0, 2.5)).toBe(1)
    expect(solCache(R, 20, -6, 0, 2.5)).toBe(1)
    // la lisière du fluide sous le pied, de ce même côté : cachée aussi
    expect(solCache(R, -3, -35, 0, 2.5)).toBe(1)
    // le sol libre : visible
    expect(solCache(R, 10, 15, 0, 2.5)).toBe(0)
    // côté où le pied se voit : la tranche sur la base — le fluide y touche
    // le bas du flanc, rien n'est caché
    expect(solCache(R, -4, 12, 1, 2.5)).toBe(0)
    expect(solCache(R, -1, 30, 1, 2.5)).toBe(0)
    // une face latérale vue de biais, hors de la base : elle cache le sol
    expect(solCache(R, 6, 9, 1, 2.5)).toBe(1)
  })
})

describe('le shader : la longueur du flanc suit la hauteur', () => {
  it('la règle GLSL est dans la composition', () => {
    expect(composeFs).toContain('${RELIEF_PAROIS_GLSL}')
  })

  it('le sommet de chaque boîte s’écarte de SA part du déplacement', () => {
    expect(boucle).toMatch(/relB = relDisp \* facteurRelief\(hauteurBoite\(bi\)\)/)
    expect(boucle).toContain('vec2 wT = world - relB;')
    // le chemin de la tranche aussi : relB, dépivoté dans le repère de la boîte
    expect(boucle).toContain('vec2 rL = vec2(caR * relB.x + saR * relB.y, -saR * relB.x + caR * relB.y);')
    // plus rien ne prend le déplacement entier
    expect(boucle).not.toContain('world - relDisp;')
    expect(boucle).not.toMatch(/world - relDisp \* \(float/)
    // la couverture (qui recouvre qui) voit les mêmes sommets
    expect(couverture).toMatch(/if \(uRelief > 0\.0\) pV -= relDisp \* facteurRelief\(hauteurBoite\(bi\)\);\s*float dc = sdfVisible\(bi, pV\);/)
  })

  it('la lumière du toit (et l’ombre des voisins plus hauts) se lit sous le sommet, pas au sol', () => {
    expect(lumiereToit).toMatch(/pToit = world - relDisp \* facteurRelief\(hauteurBoite\(iCouv\)\)/)
    expect(lumiereToit).toMatch(/toitVis = textureLod\(uLightMap, [^;]*pToit/)
    expect(lumiereToit).toMatch(/pointLampe\(li, pToit\) - pToit/)
  })

  it('relief éteint, la lumière du toit reprend les distances de la première boucle des lampes', () => {
    // pToit = world relief éteint : la seconde boucle recalculait pointLampe
    // et sa longueur pour chaque lampe et chaque pixel, pour le même nombre
    // (relecture finale, mineur 7). La première boucle les retient.
    const premiere = blocApres(composeFs, 'for (int li = 0; li < MAX_LUMIERES; li++) {', composeFs.indexOf('vec2 lampeDir = uLumiereDefaut;'))
    expect(premiere).toContain('float dn = max(length(dl), 1.0);')
    expect(premiere).toContain('dnSol[li] = dn;')
    expect(composeFs).toContain('float dnSol[MAX_LUMIERES];')
    expect(lumiereToit).toContain('float dn = dnSol[li];')
    // le recalcul, relief allumé seulement — là où pToit a glissé
    const recalculs = occurrencesDans(composeFs, 'pointLampe(li, pToit)')
    expect(recalculs).toHaveLength(1)
    expect(recalculs[0].entetes[0]).toBe('if (uRelief > 0.0 && iCouv >= 0)')
  })
})

describe('le shader : le dessus suit son sommet', () => {
  it('les motifs et les textures du dessus se lisent au sommet (wS), pas au sol', () => {
    expect(boucle).toMatch(/textureGrad\(uTexWall, wS \//)
    expect(boucle).toMatch(/textureGrad\(uTexPhile, wS \//)
    expect(boucle).toMatch(/textureGrad\(uTexPhobe, wS \//)
    // le relief des surfaces (R3) se lit au même sommet
    expect(boucle).toMatch(/\(wS \+ vec2\(pW, 0\.0\)\) \/ cW/)
    expect(boucle).not.toMatch(/\(world \+ vec2\(p[WAHB], 0\.0\)\)/)
  })
})

describe('le shader : les flancs absents (hydro, miroir)', () => {
  it('chaque solide mesure le sol que son sommet cache, à la règle solCache', () => {
    expect(boucle).toMatch(/solPropre = solCache\(uRelief, d, dV, flanc, edgeW, opaciteDessus, matPermeable\(mat\) \? 1\.0 : 0\.0\)/)
  })

  it('le dessus de la vitre ne cache le sol qu’à son opacité, celle de son remplissage', () => {
    // une seule recette pour les deux : le remplissage et le relief
    expect(boucle).toMatch(/opaciteDessus = opaciteVitre\(vitreReflDur\(uBoxes\[bi\], wbV\)\)/)
    expect(composeFs).toMatch(/fillA = opaciteVitre\(rdV\);/)
    expect(RELIEF_PAROIS_GLSL).toContain('float solCache(float relief, float d, float dV, float flanc, float w, float opacite, float permeable)')
  })

  it('l’aura des hydro, l’ombre de contact et l’ombre courte ne se peignent plus sur le sommet de leur propre boîte', () => {
    expect(epaisseur).toMatch(/float sol = step\(0\.0, d\) \* libre \* \(1\.0 - solPropre\) \* solVu;/)
    expect(boucle).toMatch(/aura \*= 1\.0 - solPropre;/)
  })

  it('le dessus du miroir suit le sommet : il ne recouvre plus sa propre tranche', () => {
    // il se peignait sur d (la base), le seul solide à le faire
    const miroir = entre('// MIROIR FIXE', '} else if (mat > 8.5) {', debutCompo)
    expect(miroir).toContain('smoothstep(-edgeW, 0.0, dV)')
    expect(miroir).not.toMatch(/smoothstep\(-edgeW, 0\.0, d\)/)
    expect(miroir).not.toMatch(/abs\(d\)\)/)
  })
})

describe('le corps sous un sommet : un mur plein le cache, une paroi qu’il traverse le laisse voir', () => {
  it('rien de caché : le corps d’avant, exactement (relief éteint, tout l’écran)', () => {
    expect(corpsSousSommets(0, 0)).toBe(1)
  })

  it('sous un étanche, il ne reste RIEN — ni fond, ni contour', () => {
    // le défaut (JuC137, 23/12, « on dirait que ça bugue ») : un fond à 0,5 et
    // un contour à 0,95 restaient peints en cyan clair par-dessus le mur
    expect(corpsSousSommets(1, 0)).toBe(0)
    // même là où il recouvre un perméable
    expect(corpsSousSommets(1, 1)).toBe(0)
    // sous un verre (cache partiel), l'eau se voit à son opacité près
    expect(corpsSousSommets(0.32, 0)).toBeCloseTo(0.68, 12)
  })

  it('sous un perméable, le corps ne se perd pas : on le voit au travers, la paroi reste devant', () => {
    // « continuer à le voir » (le concepteur, 16/11)
    expect(corpsSousSommets(0, 1)).toBeCloseTo(TRAVERS_PERMEABLE, 12)
    expect(TRAVERS_PERMEABLE).toBeGreaterThan(0.3)
    expect(TRAVERS_PERMEABLE).toBeLessThan(0.8)
  })

  it('monotone et bornée', () => {
    let avant = 1
    for (let c = 0; c <= 1.0001; c += 0.1) {
      const v = corpsSousSommets(0, c)
      expect(v).toBeLessThanOrEqual(avant + 1e-12)
      expect(corpsSousSommets(c, 0)).toBeLessThanOrEqual(v + 1e-12)
      avant = v
    }
    expect(corpsSousSommets(2, -1)).toBe(0)
    expect(corpsSousSommets(-1, 2)).toBeCloseTo(TRAVERS_PERMEABLE, 12)
  })

  it('le jumeau GLSL dit la même règle, avec la même constante', () => {
    const g = blocApres(RELIEF_PAROIS_GLSL, 'float corpsSousSommets(float etanche, float permeable) {')
    expect(g).toContain(
      `return (1.0 - clamp(etanche, 0.0, 1.0)) * (1.0 - clamp(permeable, 0.0, 1.0) * (1.0 - ${String(TRAVERS_PERMEABLE)}));`,
    )
  })

  it('le shader : les deux masques passent par la règle, et le corps garde sa couleur', () => {
    expect(occurrencesDans(composeFs, 'body *= corpsSousSommets(solSousEtanche, solSousPermeable);').length).toBe(1)
    // chaque solide verse dans le masque de sa matière
    expect(boucle).toMatch(
      /if \(matPermeable\(mat\)\) solSousPermeable = max\(solSousPermeable, solPropre\);\s*else solSousSommets = max\(solSousSommets, solPropre\);/,
    )
    // les étanches seuls sont retenus AVANT la réunion, et la réunion (que
    // lisent la profondeur et l'ombre du corps) avant le masque du fluide
    const seuls = composeFs.indexOf('float solSousEtanche = solSousSommets;')
    const reunis = composeFs.indexOf('solSousSommets = max(solSousSommets, solSousPermeable);')
    expect(seuls).toBeGreaterThan(0)
    expect(reunis).toBeGreaterThan(seuls)
    expect(reunis).toBeLessThan(composeFs.indexOf('dansEau *= 1.0 - solSousSommets;'))
    // plus de lueur peinte à la place de l'eau cachée
    const eau = blocApres(composeFs, 'if (body > 0.001 && uPasse < 2.5) {')
    expect(eau).not.toContain('solSousSommets')
  })
})

describe('le shader : le fluide passe sous les sommets', () => {
  it('chaque solide verse le sol que son sommet cache dans le masque de l’image', () => {
    expect(boucle).toMatch(/solSousSommets = max\(solSousSommets, solPropre\)/)
  })

  it('la conduite, la chaudière et le surchauffeur à pièces cachent le sol sous leur image déplacée', () => {
    // leur dessus est l'image (alpha) posée sur la silhouette des pièces : le
    // sol caché se mesure sur ELLE, pas sur la boîte
    const n = [...boucle.matchAll(/solSousSommets = max\(solSousSommets, solCache\(uRelief, dG, dGV, 0\.0, edgeW\) \* fill \* \w+\.a\)/g)]
    expect(n.length).toBe(3)
  })

  it('le fluide (et ses ondes, reflets, éclaboussures : tout passe par body) est masqué avant d’être peint', () => {
    const masque = composeFs.indexOf('body *= corpsSousSommets(solSousEtanche, solSousPermeable);')
    expect(masque).toBeGreaterThan(0)
    // avant la sortie de la couche d'eau seule, et avant le mélange de l'eau
    expect(masque).toBeLessThan(composeFs.indexOf('if (uPasse > 1.5 && uPasse < 2.5 && body <= 0.001)'))
    expect(masque).toBeLessThan(composeFs.indexOf('col = mix(col, water, body);'))
    // l'ombre du corps ne s'exempte plus là où il est caché : sa silhouette
    // se découpait en clair sur le dessus du mur
    expect(composeFs).toContain('dansEau *= 1.0 - solSousSommets;')
    // les ondes d'éjection gonflent le champ AVANT que body ne se calcule :
    // elles passent par le masque
    expect(composeFs.indexOf('waveGlow')).toBeLessThan(masque)
  })

  it('le module autour de la salle passe SOUS les sommets : le dessus d’une cloison collée à l’enceinte le cache', () => {
    // JuC137, 04/12 : le tube bleu du module se voyait « à travers » la paroi,
    // au bout d'une cloison collée à l'enceinte. Le dessus de la cloison
    // déborde de la salle ; le module, peint partout hors de la salle, le
    // recouvrait, et la face de la coque — qui se tait sous un sommet — ne
    // repassait pas dessus. Le décor du module lit donc le masque, lui aussi.
    expect(rendu).toContain('if (!this.solModules) this.drawModule2d(camera, viewportW, viewportH, timeSec, 0, sommetsCachent)')
    const i = drawModule.indexOf('gl.drawArrays(gl.TRIANGLES, 0, 6)')
    expect(i).toBeGreaterThan(0)
    expect(drawModule.slice(0, i)).toMatch(/if \(sousSommets\) this\.passeSousSommets\(true\)\s*$/)
    expect(drawModule.slice(i)).toMatch(/^gl\.drawArrays\(gl\.TRIANGLES, 0, 6\)\s*if \(sousSommets\) this\.passeSousSommets\(false\)/)
    // sans qu'on le demande, rien ne change : la COUVERTURE d'une transition
    // (modes 1 et 2) reste par-dessus toute la salle, sommets compris
    expect(drawModule).toMatch(/mode = 0, sousSommets = false\)/)
    expect(source).toMatch(/this\.drawModule2d\(camera, viewportW, viewportH, timeSec, 1\)\s*this\.drawModule2d\(camera, viewportW, viewportH, timeSec, 2\)/)
    // le quad du module est à la profondeur 0,5, comme les points de vie :
    // sous le masque d'un sommet (0), devant tout le reste (1)
    expect(MODULE2D_VS).toMatch(/gl_Position = vec4\([^;]*, 0\.0, 1\.0\);/)
    // et la face de la coque, peinte APRÈS lui, lit le même masque : sous un
    // sommet ni l'un ni l'autre ne se peint, ailleurs la face couvre le module
    expect(source.indexOf('this.drawModule2d(camera, viewportW, viewportH, timeSec, 0, sommetsCachent)'))
      .toBeLessThan(source.indexOf('this.drawHull(sim, camera, viewportW, viewportH, boxes, timeSec)'))
  })

  it('la passe de vie (motes, lueur des gouttes perdues) lit le masque dans la profondeur', () => {
    // la composition écrit sa profondeur : 0 sous un sommet, 1 ailleurs
    expect(composeFs).toMatch(/void main\(\) \{(\s*\/\/[^\n]*)*\s*gl_FragDepth = 1\.0;/)
    expect(composeFs).toContain('gl_FragDepth = solSousSommets > 0.5 ? 0.0 : 1.0;')
    // relief allumé : la composition écrit, la vie teste
    expect(rendu).toMatch(/if \(sommetsCachent && !decorNet\) this\.ecritProfondeur\(true\)/)
    expect(decorNet).toContain('this.ecritProfondeur(sommetsCachent)')
    expect(drawVie).toContain('if (sommetsCachent) this.passeSousSommets(true)')
    expect(drawVie).toContain('if (sommetsCachent) this.passeSousSommets(false)')
    // passer sous : le point (profondeur 0,5) ne se peint que là où le masque vaut 1
    expect(passeSous).toContain('gl.depthFunc(gl.LESS)')
    expect(passeSous).toContain('gl.depthMask(false)')
    expect(passeSous).toContain('gl.disable(gl.DEPTH_TEST)')
    // écrire : chaque pixel de la composition pose sa profondeur
    expect(ecrit).toContain('gl.depthFunc(gl.ALWAYS)')
  })
})

describe('le shader : chaque flanc porte sa matière', () => {
  it('chaque matière solide hors pièces a sa branche de flanc', () => {
    expect(SOLIDES.length).toBeGreaterThanOrEqual(10)
    for (const m of SOLIDES) expect(matiereFlanc, `mat ${m}`).toMatch(new RegExp(`\\bmi == ${m}\\b`))
    // le sas, le vide et la baie n'ont pas de corps
    for (const m of [3, 11, 12]) expect(matiereFlanc).not.toMatch(new RegExp(`\\bmi == ${m}\\b`))
  })

  it('la tranche lit la texture de la matière, projetée sur l’arête et la hauteur', () => {
    expect(flanc).toContain('matiereFlanc(')
    // les teintes calculées d'avant (bas et haut de tranche par matière) sont parties
    expect(flanc).not.toContain('basC')
    expect(flanc).not.toContain('hautC')
    for (const tex of ['uTexWall', 'uTexWallA', 'uTexPhile', 'uTexPhobe', 'uTexParoi']) {
      expect(matiereFlanc).toMatch(new RegExp(`textureGrad\\(${tex},`))
    }
    // l'abscisse le long de l'arête, l'ordonnée la hauteur depuis le pied
    expect(flanc).toMatch(/vec2 ft = vec2\(/)
    expect(flanc).toContain('float hB = hauteurBoite(bi);')
    expect(flanc).toContain('htFlanc * hB')
  })

  it('chaque branche recopie une recette qui existe encore dans le dessus : un réglage du dessus fait tomber la garde', () => {
    // les teintes (vec3) et les seuils (smoothstep) d'une tranche sont ceux
    // de son dessus : changés sur le dessus seul, la tranche ne suivrait pas.
    // On les cherche dans la composition HORS de matiereFlanc. Propre à la
    // tranche, et dit ici : le filet sombre de la feuille de verre, vue sur
    // le chant du dormant de la vitre.
    const PROPRES_A_LA_TRANCHE = ['vec3(0.05, 0.10, 0.11)', 'smoothstep(0.10, 0.18,']
    const dessus = composeFs.replace(matiereFlanc, '')
    const branches = matiereFlanc.split(/if \(mi == /).slice(1)
    expect(branches.length).toBeGreaterThanOrEqual(10)
    let vus = 0
    for (const b of branches) {
      // et chaque branche dit, en clair, avec quoi la garder en phase
      expect(b, b.slice(0, 40)).toContain('à garder en phase avec')
      for (const m of b.matchAll(/vec3\([0-9., ]+\)|smoothstep\([0-9.]+, [0-9.]+,/g)) {
        if (PROPRES_A_LA_TRANCHE.includes(m[0]) || m[0] === 'vec3(0.0)') continue
        expect(dessus, `mi == ${b.slice(0, 2)} : ${m[0]}`).toContain(m[0])
        vus++
      }
    }
    expect(vus).toBeGreaterThanOrEqual(25)
    // les textures recopiées, avec le même facteur que leur dessus
    expect(matiereFlanc).toContain('return c * 0.95;')
    expect(dessus).toContain('fillCol = texWallC * 0.95 *')
    expect(matiereFlanc).toContain('gx * k, gy * k).rgb * 0.92;')
    expect(dessus).toContain('fillCol = paroi4.rgb * 0.92 *')
    expect(matiereFlanc).toContain('gy / cB).rgb * 0.75')
    expect(dessus).toContain('texPhobeC * 0.75 *')
  })

  it('assombrie au pied, éclairée par la lumière (la direction par défaut lumière éteinte)', () => {
    expect(flanc).toMatch(/dot\(nrm, lampeDir\)/)
    // la tranche regarde la lampe même lumière éteinte : lampeDir y vaut la
    // direction par défaut — plus de garde uLumiere autour
    expect(flanc).not.toContain('if (uLumiere > 0.5)')
    expect(flanc).toMatch(/mix\([0-9.]+, 1\.0, sqrt\(htFlanc\)\)/)
  })
})

describe('les décalques plaqués sur un mur suivent son sommet', () => {
  it('drawDecals cherche le solide sous le décalque et pose ses sommets sur le dessus déplacé', () => {
    expect(drawDecals).toContain('this.hauteurSousDecal(')
    expect(sousDecal).toContain('dansForme(')
    // seuls les solides portent un dessus (le sas, le vide, la baie : non)
    expect(sousDecal).toContain('RANG_DE_MATIERE[bx.material] === undefined')
    expect(drawDecals).toContain('fractionSommet(')
    expect(drawDecals).toContain('pointDuSommet(')
    // l'eau qui l'efface se lit au pied (le décalque est sur le dessus)
    expect(decalFs).toContain('uniform float uSommet;')
    expect(decalFs).toMatch(/\(gl_FragCoord\.xy - 0\.5 \* uCanvasSize\) \* \(1\.0 - uSommet\)/)
  })

  it('un décalque posé au sol passe sous les sommets, comme le fluide', () => {
    expect(drawDecals).toContain('this.passeSousSommets(')
  })

  it('relief éteint, ni recherche, ni appel GL, ni tableau de plus par décalque', () => {
    // tout le travail du relief, par décalque, sous une seule garde
    expect(drawDecals).toMatch(/if \(this\.reliefK > 0\) \{\s*const hSupport = this\.hauteurSousDecal\([^}]*this\.passeSousSommets\(hSupport < 0\)\s*gl\.uniform1f\(du\['uSommet'\], f\)[^}]*gl\.uniform1f\(du\['uCorps'\], [^}]*\}/)
    // aucun tableau par coin quand le décalque ne bouge pas
    expect(drawDecals).not.toMatch(/: \[x, y\]/)
    expect(drawDecals).toMatch(/if \(f > 0\) \{\s*const p = pointDuSommet\(/)
    // l'état rendu en fin de passe, relief allumé seulement
    expect(drawDecals).toMatch(/if \(this\.reliefK > 0\) \{\s*this\.passeSousSommets\(false\)/)
  })

  it('uSommet revient à 0 en fin de passe : le prochain qui reprend ce programme n’en hérite pas', () => {
    expect(drawDecals).toMatch(/this\.passeSousSommets\(false\)\s*\/\/[^\n]*\n(\s*\/\/[^\n]*\n)*\s*gl\.uniform1f\(du\['uSommet'\], 0\)/)
  })
})

// FORT PAR DÉFAUT (demande du concepteur, 17/11, après LÉGER le 16/11) : le
// relief était OFF le temps de sa validation. Le défaut ne joint que
// l'appareil sans réglage posé : les choix anciens sont effacés à part
// (remiseReglages.spec.ts). Les deux crans gardent leur force.
describe('le relief est fort par défaut', () => {
  it('sans réglage posé, sujet21-relief vaut fort ; off reste un choix qui ne déplace rien', () => {
    expect(main).toContain("localStorage.getItem('sujet21-relief') ?? 'fort'")
    expect(main).toMatch(/const RELIEF_K = \{ off: 0, leger: 0\.035, fort: 0\.07 \}/)
  })
})

// LES PORTES SUIVENT LE SOMMET DES MURS (retour du concepteur, 15/11,
// aperçu d'ensemble) : relief allumé, les barres rouges du hub restaient au
// PIED des cloisons quand leur dessus fuyait le centre de l'écran — « les
// portes ne sont plus placées correctement » ; relief éteint, elles
// l'étaient. Elles se dessinent à part, en 2D (la toile des effets de
// main.ts) : elles passent donc elles-mêmes sur le sommet, comme les
// décalques d'un mur (drawDecals). Depuis le 22/11 ce sont des dalles
// blindées qui sortent du sol (render/porteBlindee.ts) : la boucle leur
// donne le sommet des murs ET le sol, la dalle monte de l'un à l'autre.
describe('les portes suivent le sommet des murs', () => {
  const a = main.indexOf('// portes : des dalles blindées')
  const portes = a < 0 ? '' : main.slice(a, main.indexOf('// LE COUPERET', a))

  it('la boucle des portes donne à la dalle le sommet (auSommet) et le sol (auPied), et ne pose rien elle-même au pied', () => {
    const boucle = portes.slice(Math.max(0, portes.indexOf('for (let i = 0; i < portes.length')))
    expect(boucle).toContain('dessinePorte(')
    expect(boucle).toMatch(/sommet: auSommet,/)
    expect(boucle).toMatch(/pied: auPied,/)
    expect(boucle).not.toMatch(/[^A-Za-z]S\(/)
  })

  it("le sommet est celui d'un mur haut, au relief choisi et au zoom de la caméra", () => {
    expect(main).toMatch(
      /fractionSommet\(\s*RELIEF_K\[reliefChoix\],\s*camera\.zoom,\s*HAUTEUR_BLOCS\s*\)/,
    )
    expect(main).toMatch(/pointDuSommet\([^)]*vw \* 0\.5, vh \* 0\.5, fPortes\)/)
  })

  it("à l'écran ou dans le monde, le sommet tombe au même pixel (la toile 2D le calcule à l'écran)", () => {
    // S : le passage monde → écran de la toile (main.ts), caméra (cx, cy, z)
    const vw = 1280
    const vh = 720
    const cx = -2311
    const cy = -10
    const z = 0.45
    const S = (x: number, y: number): [number, number] => [
      vw * 0.5 + (x - cx) * z,
      vh * 0.5 - (y - cy) * z,
    ]
    const f = fractionSommet(0.035, z, HAUTEUR_BLOCS)
    expect(f).toBeGreaterThan(0)
    for (const [x, y] of [[-3000, 200], [-1700, -220], [cx, cy]] as const) {
      const [wx, wy] = pointDuSommet(x, y, cx, cy, f)
      const viaMonde = S(wx, wy)
      const [ex, ey] = S(x, y)
      const viaEcran = pointDuSommet(ex, ey, vw * 0.5, vh * 0.5, f)
      expect(viaEcran[0]).toBeCloseTo(viaMonde[0], 6)
      expect(viaEcran[1]).toBeCloseTo(viaMonde[1], 6)
    }
  })
})

// LES CHASSES SUIVENT LE SOMMET DES MURS (retour du concepteur, 16/11) :
// relief allumé, le cadre et les chevrons d'un courant de poussée restaient
// au PIED quand le dessus des murs qui le bordent fuyait le centre de
// l'écran — un jour entre la chasse et la cloison d'un côté, la chasse qui
// mord sous le mur de l'autre ; relief éteint, elle tombait juste. Une
// chasse remplit l'espace entre deux murs hauts, comme une porte : elle
// prend le même sommet (auSommet), dessinée elle aussi sur la toile 2D.
describe('les chasses suivent le sommet des murs', () => {
  const a = main.indexOf('// chasses : des courants de poussée')
  const chasses = a < 0 ? '' : main.slice(a, main.indexOf('// rails magnétiques', a))

  it('le cadre de la chasse passe par le sommet, plus aucun coin au pied', () => {
    expect(chasses).toContain('const chasses = level.chasses')
    expect(chasses).not.toMatch(/[^A-Za-z]S\(/)
    expect(chasses).toMatch(/const a = auSommet\(c\.minX, c\.maxY\)/)
    expect(chasses).toMatch(/const b = auSommet\(c\.maxX, c\.minY\)/)
  })
})

// LE FLANC D'UNE BOÎTE, BALAYÉ EXACTEMENT (retour du concepteur, 16/11) :
// relief allumé, au coin libre d'une paroi (les hydrophobes isolées, la
// porte D2 contre le mur), le bord en biais du flanc tombait en ESCALIER —
// quatre marches. Hors de la base, le flanc était la réunion de cinq copies
// de la boîte (pied, quart, moitié, trois quarts, sommet) ; entre deux
// copies, le coin dessinait une marche. La règle prend maintenant TOUT le
// chemin du pied au sommet : la boîte balayée le long du déplacement.
describe('le flanc d\'une boîte est le balayage exact du pied au sommet', () => {
  // la référence : le chemin pied → sommet découpé très fin
  const boite = (x: number, y: number, b: readonly number[]): number => {
    const cx = (b[0] + b[2]) / 2
    const cy = (b[1] + b[3]) / 2
    const qx = Math.abs(x - cx) - (b[2] - b[0]) / 2
    const qy = Math.abs(y - cy) - (b[3] - b[1]) / 2
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0)
  }
  const N = 4000
  const reference = (x: number, y: number, b: readonly number[], rx: number, ry: number) => {
    let dMin = Infinity
    let tSortie = -1
    for (let k = 0; k <= N; k++) {
      const t = k / N
      const dd = boite(x - t * rx, y - t * ry, b)
      dMin = Math.min(dMin, dd)
      if (dd <= 0) tSortie = t
    }
    return { dMin, tSortie }
  }
  const B = [0, 0, 40, 120] as const
  const deplacements = [
    [30, 12],
    [-25, 18],
    [8, -35],
    [0, 20],
    [22, 0],
  ] as const

  it('dehors, la distance est celle du balayage : pas de marche au coin', () => {
    for (const [rx, ry] of deplacements) {
      for (let x = -40; x <= 90; x += 3.7) {
        for (let y = -40; y <= 170; y += 4.3) {
          const ref = reference(x, y, B, rx, ry)
          if (ref.dMin <= 0.05) continue
          const [d] = flancBalaye(x, y, B, rx, ry)
          expect(d).toBeCloseTo(ref.dMin, 1)
        }
      }
    }
  })

  it('dedans, la hauteur vue est le dernier passage du dedans au dehors', () => {
    for (const [rx, ry] of deplacements) {
      for (let x = -40; x <= 90; x += 3.7) {
        for (let y = -40; y <= 170; y += 4.3) {
          const ref = reference(x, y, B, rx, ry)
          if (ref.dMin >= -0.05) continue
          const [d, t] = flancBalaye(x, y, B, rx, ry)
          expect(d).toBeLessThanOrEqual(0)
          expect(Math.abs(t - ref.tSortie)).toBeLessThan(2 / N + 1e-6)
        }
      }
    }
  })

  it('le bord en biais est une droite : entre les quatre anciennes copies, le flanc ne se creuse plus', () => {
    // le point au milieu du bord en biais, entre deux anciens échantillons
    // (t = 1/8) : à un pixel en dedans du balayage, il est DANS le flanc
    const [rx, ry] = [32, 16]
    const t = 1 / 8
    // le coin (40, 0) glissé de t·r, puis un pas vers l'intérieur du biais
    const nx = ry / Math.hypot(rx, ry)
    const ny = -rx / Math.hypot(rx, ry)
    const x = 40 + t * rx - nx * 0.6
    const y = 0 + t * ry - ny * 0.6
    expect(flancBalaye(x, y, B, rx, ry)[0]).toBeLessThan(0)
  })

  it('le shader prend la règle pour les boîtes', () => {
    expect(RELIEF_PAROIS_GLSL).toContain('vec2 flancBalaye(vec2 p, vec4 b, vec2 r)')
    expect(boucle).toMatch(/flancBalaye\(wb, uBoxes\[bi\], rL\)/)
  })
})

// LA FACE QU'ON VOIT (retour du concepteur, 16/11, « quelques bugs sur les
// faces verticales ») : aux deux bouts d'une tranche, un triangle sombre, et
// un autre mal éclairé sous une rangée de blocs collés. La tranche prenait sa
// normale et sa hauteur à l'arête de la base LA PLUS PROCHE DU PIXEL ; près
// d'un bout, c'est l'arête d'à côté — celle qu'on ne voit pas.
describe('la face que montre un point de la tranche', () => {
  const B = [0, 0, 100, 60] as const

  it('près d’un bout, ce n’est pas l’arête la plus proche : le cas des captures', () => {
    // le sommet glisse vers la gauche et un peu vers le haut : on voit la face
    // DROITE. Le point de cette face à mi-hauteur, 3 u sous le coin du haut,
    // s'affiche à 1 u de l'arête du HAUT et à 5 u de celle de droite
    const [rx, ry] = [-10, 4]
    const [x, y] = [100 + 0.5 * rx, 57 + 0.5 * ry]
    expect(60 - y).toBeLessThan(100 - x)
    expect(faceFlanc(x, y, B, rx, ry)).toEqual([1, 0])
    expect(flancBalaye(x, y, B, rx, ry)[1]).toBeCloseTo(0.5, 9)
  })

  it('partout sur la tranche : le pied tombe sur la face rendue, et elle regarde l’œil', () => {
    for (const [rx, ry] of [[-10, 4], [14, 9], [-6, -17], [20, 0], [0, -12]] as const) {
      let vus = 0
      for (let x = -25; x <= 125; x += 1.7) {
        for (let y = -25; y <= 85; y += 1.3) {
          const [d, t] = flancBalaye(x, y, B, rx, ry)
          // sur la tranche seulement : dans le balayage, hors du dessus
          if (d > -0.2 || t >= 1 - 1e-9) continue
          const [nx, ny] = faceFlanc(x, y, B, rx, ry)
          expect(Math.abs(nx) + Math.abs(ny)).toBe(1)
          // le pied de ce point est SUR cette face de la base
          const [fx, fy] = [x - t * rx, y - t * ry]
          const ecart = nx !== 0 ? fx - (nx > 0 ? B[2] : B[0]) : fy - (ny > 0 ? B[3] : B[1])
          expect(Math.abs(ecart)).toBeLessThan(1e-6)
          // et la face est de celles qu'on voit : le sommet s'en éloigne
          expect(nx * rx + ny * ry).toBeLessThan(0)
          vus++
        }
      }
      expect(vus).toBeGreaterThan(50)
    }
  })

  it('le shader : la normale vient de la face vue, la hauteur du balayage — plus de l’arête la plus proche', () => {
    expect(RELIEF_PAROIS_GLSL).toContain('vec2 faceFlanc(vec2 p, vec4 b, vec2 r)')
    expect(flanc).toMatch(/faceFlanc\(wb, uBoxes\[bi\], /)
    // les formes : le gradient se lit AU PIED du point, pas sous le pixel
    expect(flanc).not.toMatch(/gradSdfBoite\(bi, wb, d,/)
    expect(flanc).toMatch(/gradSdfBoite\(bi, wbPied, /)
    // dans la base, plus aucune forme ne devine sa hauteur par deux
    // distances (18/11 : l'arc et la coque la gardaient — fausse dès que le
    // chemin passe le creux d'une coque)
    expect(boucle).not.toContain('htFlanc = clamp(-d / max(dV - d')
    expect(boucle).not.toMatch(/else if \(d <= 0\.0\)/)
  })
})

// LA PORTE A UNE TRANCHE (retour du concepteur, 16/11) : posée sur le sommet
// des murs, elle tombait juste, mais « on ne voit pas de hauteur » — une
// plaque peinte au niveau des toits. Ses faces LIBRES tournées vers l'œil
// descendent maintenant du sommet au pied ; les deux bouts, collés aux murs
// qu'elle relie, n'en ont pas (ils se peindraient sur les murs).
describe("la tranche d'une porte", () => {
  // une porte couchée, 200 × 20, au-dessus et à droite du centre de l'écran
  const P = { minX: 100, minY: 300, maxX: 300, maxY: 320 }
  const C = [
    { x: 100, y: 300 },
    { x: 300, y: 300 },
    { x: 300, y: 320 },
    { x: 100, y: 320 },
  ]
  const nom = (f: { a: { x: number; y: number }; b: { x: number; y: number } }) =>
    `${f.a.x},${f.a.y}>${f.b.x},${f.b.y}`

  it("seule la face qui regarde le centre se voit ; les bouts contre les murs, jamais", () => {
    // la caméra en bas à gauche : la face du bas regarde l'œil
    expect(facesTranche(C, P, 0, 0).map(nom)).toEqual(['100,300>300,300'])
    // la caméra au-dessus : la face du haut
    expect(facesTranche(C, P, 200, 900).map(nom)).toEqual(['300,320>100,320'])
    // la caméra loin à droite, à hauteur de la porte : le bout de droite
    // regarde l'œil, mais il est contre un mur — rien
    expect(facesTranche(C, P, 900, 310)).toEqual([])
  })

  it("une porte debout perd ses bouts en haut et en bas", () => {
    const D = { minX: 0, minY: 0, maxX: 20, maxY: 200 }
    const CD = [
      { x: 0, y: 0 },
      { x: 20, y: 0 },
      { x: 20, y: 200 },
      { x: 0, y: 200 },
    ]
    expect(facesTranche(CD, D, 500, 100).map(nom)).toEqual(['20,0>20,200'])
    expect(facesTranche(CD, D, 10, -500)).toEqual([])
  })

  it("une porte qui se ferme : le FRONT, au milieu du passage, a sa tranche", () => {
    // la moitié gauche matérialisée, le front en x = 200
    const M = [
      { x: 100, y: 300 },
      { x: 200, y: 300 },
      { x: 200, y: 320 },
      { x: 100, y: 320 },
    ]
    expect(facesTranche(M, P, 900, 310).map(nom)).toEqual(['200,300>200,320'])
  })

  it("la porte peint sa face du pied au haut, sous le dessus — relief allumé seulement", () => {
    // (22/11) le dessin est passé dans render/porteBlindee.ts : la dalle
    // sort du sol, sa face va du pied au haut de ce qui est levé
    const src = lire('./porteBlindee.ts')
    const corps = src.slice(src.indexOf('export function dessinePorte('))
    // (le sens vient des murs, sensPorte : 22/11)
    // (22/11, le soir) chaque face se peint sur un calque, puis le volume des
    // murs devant son plan en est effacé (surCalque, effaceVolumes)
    const face = corps.indexOf('facesTranche(contour, p, vue.oeil.x, vue.oeil.y, couchee, masquer)')
    expect(face).toBeGreaterThan(0)
    expect(corps.slice(face, face + 900)).toMatch(/dessineFace\(c, a, b, vue\.pied, haut,/)
    expect(corps.slice(face, face + 900)).toMatch(/effaceVolumes\(c, occ, projette, \{ a, n \}\)/)
    // relief éteint, pas de face : l'œil n'est donné que relief allumé
    expect(corps).toMatch(/if \(vue\.oeil\) \{[\s\S]{0,1600}for \(const \{ a, b \} of facesTranche/)
    expect(main).toMatch(/oeil: fPortes > 0 \? \{ x: camera\.x, y: camera\.y \} : null/)
    // avant le dessus, qui la recouvre
    expect(face).toBeLessThan(corps.indexOf('// 3. LE DESSUS'))
  })
})

// CE QUI EST DEVANT SE VOIT (retour du concepteur, 16/11) : relief allumé,
// deux blocs collés montraient la face verticale de l'un PAR-DESSUS le
// dessus de l'autre — une paroi qui devrait être cachée — et, dans l'angle
// d'un bloc horizontal et d'un bloc vertical, le vertical passait devant.
// Les flancs se peignaient dans l'ordre du tableau, sans égard à la hauteur.
// La couverture mesure maintenant LA HAUTEUR VUE en chaque pixel — le dessus
// le plus haut qui le couvre franchement, ou le point de tranche que le
// chemin pied → sommet y traverse — et une boîte ne peint ni sa tranche ni
// son dessus sous une surface plus haute qu'eux.
describe('relief allumé, la surface la plus haute cache les autres', () => {
  const hauteurTranche = entre('float hauteurTranche(', '\n}\n')

  it('la hauteur de la tranche se lit au balayage exact, dans le repère de la boîte', () => {
    expect(hauteurTranche).toContain('flancBalaye(')
    expect(hauteurTranche).toMatch(/fb\.y \* hb/)
    // le disque, la capsule et le coin y entrent (18/11) ; l'arc et la coque,
    // non : leur balayage n'a pas de forme close
    expect(hauteurTranche).toMatch(/if \(dec\.y > 3\.5\) return -1\.0;/)
    expect(hauteurTranche).toMatch(/dec\.y < 1\.5 \? flancBalayeDisque\(wb, uBoxes\[bi\], rL\)/)
    expect(hauteurTranche).toMatch(/dec\.y < 2\.5 \? flancBalayeCapsule\(wb, uBoxes\[bi\], rL\)/)
  })

  it('la couverture retient la hauteur vue : un dessus franc, sinon une tranche ; relief éteint, rien', () => {
    expect(couverture).toMatch(/float zVis = -1\.0;/)
    expect(couverture).toMatch(/if \(uRelief > 0\.0\) \{[\s\S]*float zb = dc < -edgeW \? hb : hauteurTranche\(/)
    expect(couverture).toMatch(/if \(zb > zVis\) \{\s*zVis2 = zVis;\s*zVis = zb;\s*iVis = bi;\s*\} else \{\s*zVis2 = max\(zVis2, zb\);/)
  })

  it('une tranche sous une surface plus haute ne se peint pas', () => {
    expect(flanc).toMatch(/step\(zVis - 0\.5, htFlanc \* hB\)/)
    expect(flanc).toMatch(/col = mix\(col, fc, flanc \* devant\)/)
  })

  it('un dessus sous une surface plus haute non plus — à hauteur égale, l’ordre du tableau reste', () => {
    expect(source).toMatch(/if \(uRelief > 0\.0 && hauteurBoite\(bi\) < zVis - 0\.5\) dV = max\(dV, 1\.0e4\);/)
  })
})

// LE FLANC D'UN COIN (le triangle, la moitié d'une boîte), BALAYÉ EXACTEMENT
// (retour du concepteur, 16/11, second tour) : « effet escalier sur l'arête
// du bloc hydro » — un triangle hydrophobe collé à un bloc. Les formes
// gardaient les cinq copies ; le sommet de la tranche du triangle sortait en
// dents de scie. Un triangle est convexe : le chemin pied → sommet s'y lit
// arête par arête, comme les tranches de la boîte.
describe("le flanc d'un coin est le balayage exact du pied au sommet", () => {
  const T = [0, 0, 240, 0, 0, 300] as const // angle droit en (0, 0)
  const segment = (x: number, y: number, ax: number, ay: number, bx: number, by: number): number => {
    const ex = bx - ax
    const ey = by - ay
    const t = Math.min(Math.max(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0), 1)
    return Math.hypot(x - ax - t * ex, y - ay - t * ey)
  }
  const dedans = (x: number, y: number): boolean => x >= 0 && y >= 0 && x / 240 + y / 300 <= 1
  const triangle = (x: number, y: number): number => {
    const d = Math.min(segment(x, y, 0, 0, 240, 0), segment(x, y, 240, 0, 0, 300), segment(x, y, 0, 300, 0, 0))
    return dedans(x, y) ? -d : d
  }
  const N = 4000
  const reference = (x: number, y: number, rx: number, ry: number) => {
    let dMin = Infinity
    let tSortie = -1
    for (let k = 0; k <= N; k++) {
      const t = k / N
      const dd = triangle(x - t * rx, y - t * ry)
      dMin = Math.min(dMin, dd)
      if (dd <= 0) tSortie = t
    }
    return { dMin, tSortie }
  }
  const deplacements = [
    [30, 12],
    [-25, 18],
    [8, -35],
    [-20, -28],
  ] as const

  it('dehors, la distance est celle du balayage : plus de dents au sommet de la tranche', () => {
    for (const [rx, ry] of deplacements) {
      for (let x = -50; x <= 290; x += 6.1) {
        for (let y = -50; y <= 350; y += 7.3) {
          const ref = reference(x, y, rx, ry)
          if (ref.dMin <= 0.05) continue
          expect(flancBalayeTriangle(x, y, T, rx, ry)[0]).toBeCloseTo(ref.dMin, 1)
        }
      }
    }
  })

  it('dedans, la hauteur vue est le dernier passage du dedans au dehors', () => {
    for (const [rx, ry] of deplacements) {
      for (let x = -50; x <= 290; x += 6.1) {
        for (let y = -50; y <= 350; y += 7.3) {
          const ref = reference(x, y, rx, ry)
          if (ref.dMin >= -0.05) continue
          const [d, t] = flancBalayeTriangle(x, y, T, rx, ry)
          expect(d).toBeLessThanOrEqual(0)
          expect(Math.abs(t - ref.tSortie)).toBeLessThan(2 / N + 1e-6)
        }
      }
    }
  })

  it("le sens des sommets ne compte pas : le même triangle, parcouru à l'envers", () => {
    const E = [0, 0, 0, 300, 240, 0] as const
    for (const [x, y] of [[250, 20], [100, 100], [-10, 310], [130, 160]] as const) {
      const a = flancBalayeTriangle(x, y, T, 30, 12)
      const b = flancBalayeTriangle(x, y, E, 30, 12)
      expect(b[0]).toBeCloseTo(a[0], 6)
      expect(b[1]).toBeCloseTo(a[1], 6)
    }
  })

  it('le shader la prend pour les coins, tranche peinte et hauteur vue', () => {
    expect(RELIEF_PAROIS_GLSL).toContain('vec2 flancBalayeTriangle(vec2 p, vec2 A, vec2 B, vec2 C, vec2 r)')
    expect(boucle).toMatch(/flancBalayeCoin\(wb, uBoxes\[bi\], dec\.z, rL\)/)
    expect(entre('float hauteurTranche(', '\n}\n')).toMatch(/flancBalayeCoin\(/)
  })
})

// LE FLANC D'UN DISQUE ET D'UNE CAPSULE, BALAYÉ EXACTEMENT (conception du
// 18/11, docs/superpowers/specs/2026-11-18-formes-courbes-design.md) : relief
// allumé, leur tranche était l'empilement de cinq copies de la silhouette
// (pied, ¼, ½, ¾, sommet) ; sur le bord en biais, les copies se lisaient en
// marches. Un disque balayé est une capsule, une capsule balayée un
// parallélogramme arrondi : l'intervalle des t et la distance se lisent en
// formule fermée.
describe("le flanc d'un disque et d'une capsule est le balayage exact du pied au sommet", () => {
  const N = 4000
  // les silhouettes de formeSdf (renderer.ts), dans le repère de la boîte
  const capsuleExacte = (b: readonly number[]) => (x: number, y: number): number => {
    const hx = (b[2] - b[0]) / 2
    const hy = (b[3] - b[1]) / 2
    const R = Math.min(hx, hy)
    const ax = Math.max(hx - R, 0)
    const ay = Math.max(hy - R, 0)
    const qx = x - (b[0] + b[2]) / 2
    const qy = y - (b[1] + b[3]) / 2
    return Math.hypot(qx - Math.min(Math.max(qx, -ax), ax), qy - Math.min(Math.max(qy, -ay), ay)) - R
  }
  // l'ellipse inscrite : DEDANS se lit exactement ; la distance est celle,
  // approchée, du shader (k0·(k0 − 1)/k1 — exacte pour un cercle)
  const ellipseApprochee = (b: readonly number[]) => (x: number, y: number): number => {
    const hx = (b[2] - b[0]) / 2
    const hy = (b[3] - b[1]) / 2
    const qx = x - (b[0] + b[2]) / 2
    const qy = y - (b[1] + b[3]) / 2
    const k0 = Math.hypot(qx / hx, qy / hy)
    if (k0 < 1e-6) return -Math.min(hx, hy)
    return (k0 * (k0 - 1)) / Math.hypot(qx / (hx * hx), qy / (hy * hy))
  }
  const reference = (forme: (x: number, y: number) => number, x: number, y: number, rx: number, ry: number) => {
    let dMin = Infinity
    let tSortie = -1
    for (let k = 0; k <= N; k++) {
      const t = k / N
      const dd = forme(x - t * rx, y - t * ry)
      dMin = Math.min(dMin, dd)
      if (dd <= 0) tSortie = t
    }
    return { dMin, tSortie }
  }
  // les quatre quadrants, et les deux axes
  const deplacements = [
    [30, 12],
    [-25, 18],
    [8, -35],
    [-20, -28],
    [0, 20],
    [22, 0],
  ] as const
  type Cas = {
    nom: string
    b: readonly number[]
    sdf: (x: number, y: number) => number
    flanc: (x: number, y: number, b: readonly number[], rx: number, ry: number) => [number, number]
  }
  const ROND = [0, 0, 120, 120] as const
  const OVALE = [0, 0, 220, 80] as const
  const COUCHEE = [0, 0, 200, 60] as const
  const DEBOUT = [0, 0, 50, 180] as const
  const cas: Cas[] = [
    { nom: 'disque rond', b: ROND, sdf: ellipseApprochee(ROND), flanc: flancBalayeDisque },
    { nom: 'disque ovale', b: OVALE, sdf: ellipseApprochee(OVALE), flanc: flancBalayeDisque },
    { nom: 'capsule couchée', b: COUCHEE, sdf: capsuleExacte(COUCHEE), flanc: flancBalayeCapsule },
    { nom: 'capsule debout', b: DEBOUT, sdf: capsuleExacte(DEBOUT), flanc: flancBalayeCapsule },
  ]
  // la grille : la base, la tranche, et le dehors tout autour — une fois
  // pour toutes (la référence coûte quatre mille pas par point)
  const points = cas.map((c) => {
    const pts: { x: number; y: number; rx: number; ry: number; dMin: number; tSortie: number }[] = []
    for (const [rx, ry] of deplacements) {
      for (let x = c.b[0] - 45; x <= c.b[2] + 45; x += (c.b[2] - c.b[0] + 90) / 23) {
        for (let y = c.b[1] - 45; y <= c.b[3] + 45; y += (c.b[3] - c.b[1] + 90) / 19) {
          pts.push({ x, y, rx, ry, ...reference(c.sdf, x, y, rx, ry) })
        }
      }
    }
    return pts
  })

  it('dedans, la hauteur vue est le dernier passage du dedans au dehors — sur la base comme dans la tranche', () => {
    cas.forEach((c, i) => {
      let base = 0
      let tranche = 0
      for (const p of points[i]) {
        if (p.dMin >= -0.05) continue
        const [d, t] = c.flanc(p.x, p.y, c.b, p.rx, p.ry)
        expect(d, `${c.nom} (${p.x}, ${p.y})`).toBeLessThanOrEqual(0)
        expect(Math.abs(t - p.tSortie), `${c.nom} (${p.x}, ${p.y}) r (${p.rx}, ${p.ry})`).toBeLessThan(2 / N + 1e-6)
        if (c.sdf(p.x, p.y) <= 0) base++
        else tranche++
      }
      // la grille passe bien par les deux
      expect(base, c.nom).toBeGreaterThan(50)
      expect(tranche, c.nom).toBeGreaterThan(20)
    })
  })

  it('dehors, la distance est celle du balayage : le disque rond et la capsule, exactement', () => {
    for (const i of [0, 2, 3]) {
      for (const p of points[i]) {
        if (p.dMin <= 0.05) continue
        const [d] = cas[i].flanc(p.x, p.y, cas[i].b, p.rx, p.ry)
        expect(d, `${cas[i].nom} (${p.x}, ${p.y}) r (${p.rx}, ${p.ry})`).toBeCloseTo(p.dMin, 1)
      }
    }
  })

  it("dehors, l'ovale : le bon côté partout, et la distance du shader près du bord, là où se joue l'anticrénelage", () => {
    for (const p of points[1]) {
      if (p.dMin <= 0.05) continue
      const [d] = flancBalayeDisque(p.x, p.y, OVALE, p.rx, p.ry)
      expect(d).toBeGreaterThan(0)
      if (p.dMin < 4) expect(Math.abs(d - p.dMin), `(${p.x}, ${p.y}) r (${p.rx}, ${p.ry})`).toBeLessThan(0.5)
    }
  })

  it('le bord en biais est une droite : entre les anciennes copies, la tranche ne se creuse plus', () => {
    // un petit disque (rayon 10) qui glisse loin : le point de la tangente au
    // milieu du balayage, entre deux anciennes copies (t = 3/8), un peu en
    // dedans
    const PETIT = [0, 0, 20, 20] as const
    const [rx, ry] = [40, 20]
    const L = Math.hypot(rx, ry)
    const [nx, ny] = [ry / L, -rx / L] // la normale de la tangente, vers le dehors
    const t = 3 / 8
    const x = 10 + 10 * nx + t * rx - 0.6 * nx
    const y = 10 + 10 * ny + t * ry - 0.6 * ny
    expect(flancBalayeDisque(x, y, PETIT, rx, ry)[0]).toBeLessThan(0)
    // les cinq copies, elles, laissaient ce point dehors : la marche
    const petit = ellipseApprochee(PETIT)
    expect(Math.min(...[0, 1, 2, 3, 4].map((k) => petit(x - (k / 4) * rx, y - (k / 4) * ry)))).toBeGreaterThan(0)
    // une petite capsule couchée, par son bout droit, de même
    const CAPS = [0, 0, 60, 20] as const
    const cx = 50 + 10 * nx + t * rx - 0.6 * nx
    const cy = 10 + 10 * ny + t * ry - 0.6 * ny
    expect(flancBalayeCapsule(cx, cy, CAPS, rx, ry)[0]).toBeLessThan(0)
    const caps = capsuleExacte(CAPS)
    expect(Math.min(...[0, 1, 2, 3, 4].map((k) => caps(cx - (k / 4) * rx, cy - (k / 4) * ry)))).toBeGreaterThan(0)
  })

  it('le shader les prend : la tranche peinte et sa hauteur vue, plus de copies pour eux', () => {
    expect(RELIEF_PAROIS_GLSL).toContain('vec2 flancBalayeDisque(vec2 p, vec4 b, vec2 r)')
    expect(RELIEF_PAROIS_GLSL).toContain('vec2 flancBalayeCapsule(vec2 p, vec4 b, vec2 r)')
    // la distance de l'ellipse, celle de formeSdf à l'identique
    expect(RELIEF_PAROIS_GLSL).toContain('return k0 * (k0 - 1.0) / length(o / (h * h));')
    expect(source).toContain('return k0 * (k0 - 1.0) / k1;')
    // une seule branche pour les quatre formes convexes, la boîte d'abord
    expect(boucle).toMatch(
      /if \(dec\.y < 3\.5\) \{[\s\S]*?vec2 fb = dec\.y < 0\.5 \? flancBalaye\(wb, uBoxes\[bi\], rL\)\s*: dec\.y < 1\.5 \? flancBalayeDisque\(wb, uBoxes\[bi\], rL\)\s*: dec\.y < 2\.5 \? flancBalayeCapsule\(wb, uBoxes\[bi\], rL\)\s*: flancBalayeCoin\(wb, uBoxes\[bi\], dec\.z, rL\);/,
    )
  })
})

// LA TRANCHE D'UN ARC ET D'UNE COQUE, AFFINÉE (conception du 18/11) : ni
// convexes ni closes (la coque est creuse et percée de portes), elles n'ont
// pas de balayage en formule fermée. Le chemin pied → sommet se lit en douze
// pas — les marches de la couverture quatre fois plus petites qu'à trois — et
// le DERNIER passage du dedans au dehors s'affine par dichotomie : la hauteur
// vue n'est plus linéaire par morceaux entre deux copies.
describe("la tranche d'un arc et d'une coque : douze pas, puis l'affinage", () => {
  const N = 4000
  const H = { cotes: COQUE_NORD | COQUE_EST, chanfrein: 0.25, ep: 64, porte: 256 }
  const coque = (x: number, y: number): number => coqueSdfLocal(x, y, 600, 400, H)
  const sortie: FormeContact = { dist: 0, nx: 0, ny: 1 }
  const ARC = { minX: -300, minY: -40, maxX: 300, maxY: 260, forme: FORME_ARC, p0: 0.35, p1: 120, p2: 0 }
  const arc = (x: number, y: number): number => {
    formeContact(x, y, ARC, sortie)
    return sortie.dist
  }
  // la référence : le dernier passage, et la longueur de la dernière course
  // DEDANS (plus courte qu'un pas, douze pas peuvent l'enjamber — la limite
  // assumée de l'échantillonnage)
  const reference = (sdf: (x: number, y: number) => number, x: number, y: number, rx: number, ry: number) => {
    let tSortie = -1
    let tEntree = -1
    let avant = false
    for (let k = 0; k <= N; k++) {
      const t = k / N
      const dedans = sdf(x - t * rx, y - t * ry) <= 0
      if (dedans && !avant) tEntree = t
      if (dedans) tSortie = t
      avant = dedans
    }
    return { tSortie, course: tSortie - tEntree }
  }
  const formes = [
    { nom: 'coque', sdf: coque, x0: -680, x1: 680, y0: -480, y1: 480, pas: 17, lipschitz: true },
    { nom: 'arc', sdf: arc, x0: -340, x1: 340, y0: -80, y1: 300, pas: 21, lipschitz: false },
  ]

  it('la hauteur vue tombe à un huitième de pas du dernier passage du dedans au dehors', () => {
    expect(PAS_AFFINE).toBe(12)
    expect(AFFINAGE).toBe(3)
    for (const f of formes) {
      let vus = 0
      for (const [rx, ry] of [[-45, -30], [38, -20], [12, 44], [-50, 8]] as const) {
        for (let x = f.x0; x <= f.x1; x += f.pas) {
          for (let y = f.y0; y <= f.y1; y += f.pas * 0.9) {
            // seulement là où le shader l'appelle : le sommet ne couvre pas
            if (f.sdf(x - rx, y - ry) <= 0) continue
            // (loin des parois d'une coque, le chemin ne les touche pas : la
            // référence s'y épargne ses quatre mille pas)
            if (f.lipschitz && f.sdf(x, y) > Math.hypot(rx, ry) + 2) continue
            const ref = reference(f.sdf, x, y, rx, ry)
            if (ref.tSortie < 0 || ref.course < 1 / PAS_AFFINE) continue
            const [couv, t] = flancAffine(f.sdf, x, y, rx, ry)
            expect(couv).toBeGreaterThan(0)
            expect(Math.abs(t - ref.tSortie), `${f.nom} (${x}, ${y}) r (${rx}, ${ry})`).toBeLessThan(
              1 / (PAS_AFFINE * 2 ** AFFINAGE) + 2 / N,
            )
            vus++
          }
        }
      }
      expect(vus, f.nom).toBeGreaterThan(100)
    }
  })

  it('une coque se rejette loin de ses parois : même image, sans les quinze distances', () => {
    // sa distance est 1-lipschitzienne (volume.ts) : à plus du déplacement et
    // du fondu de toute paroi, aucun pas ne peut toucher la silhouette. La
    // hauteur vue ne se lit que là où la tranche couvre (le shader la garde
    // derrière flanc > 0,003) : sans couverture, elle ne change rien.
    let rejetes = 0
    for (const [rx, ry] of [[-45, -30], [12, 44]] as const) {
      for (let x = -680; x <= 680; x += 37) {
        for (let y = -480; y <= 480; y += 29) {
          const vite = flancAffine(coque, x, y, rx, ry, true)
          const lent = flancAffine(coque, x, y, rx, ry)
          expect(vite[0]).toBe(lent[0])
          if (lent[0] > 0) expect(vite[1]).toBe(lent[1])
          if (coque(x, y) > Math.hypot(rx, ry) + 1.5) rejetes++
        }
      }
    }
    // le creux de la coque en est fait, presque entier
    expect(rejetes).toBeGreaterThan(500)
  })

  it('le shader prend la règle : douze pas, trois dichotomies, plus les trois pas ni l’estime', () => {
    const affine = entre('vec2 flancAffine(', '\n}\n')
    // des bornes que le compilateur ne peut pas compter : bornées par des
    // constantes, les deux boucles se déroulaient — quinze formeSdf dans la
    // boucle des boîtes, payées par chaque pixel au banc logiciel
    expect(affine).toContain('int nPas = ${PAS_AFFINE} + int(min(dec.y, 0.0));')
    expect(affine).toContain('int nAff = ${AFFINAGE} + int(min(dec.y, 0.0));')
    expect(affine).toContain('for (int k = 1; k <= nPas; k++) {')
    expect(affine).toContain('for (int i = 0; i < nAff; i++) {')
    // le dernier pas est le sommet, déjà mesuré
    expect(affine).toContain('float dM = k == ${PAS_AFFINE} ? dV : formeSdf(wb - rL * t, b, dec.y, dec.z, dec.w);')
    // la sécante dans l'intervalle affiné
    expect(affine).toContain('return vec2(couv, lo + (hi - lo) * dLo / (dLo - dHi));')
    // le rejet, pour la coque seule (l'arc a une distance approchée)
    expect(affine).toMatch(/if \(dec\.y > 4\.5 && d > length\(rL\) \+ 1\.5\) return vec2\(0\.0\);/)
    // la boucle des boîtes l'appelle pour l'arc et la coque, sur la base aussi
    expect(boucle).toMatch(/\} else \{[^}]*vec2 fa = flancAffine\(wb, rL, uBoxes\[bi\], dec, d, dV\);\s*(\/\/[^\n]*\n\s*)*flanc = d <= 0\.0 \? 1\.0 : fa\.x;\s*htFlanc = fa\.y;/)
    // plus les trois pas à ¼ ½ ¾
    expect(boucle).not.toMatch(/\/ 4\.0\)/)
    expect(boucle).not.toMatch(/for \(int fs = 1; fs <= 3; fs\+\+\)/)
  })
})

// LE HALO DES HYDRO S'ARRÊTE AUX SOLIDES (retour du concepteur, 16/11) :
// « le halo traverse les murs quand collé à une surface » — la brume d'un
// bloc hydrophobe se peignait sur le dessus du bloc voisin. C'est une
// lecture du SOL : là où un autre solide couvre le pixel, elle se tait.
describe('le halo des hydro ne se peint pas sur un autre solide', () => {
  const aura = entre("// L'aura dit la portée", 'col += auraCol * aura')
  it("sous le dessus d'un voisin (libre), relief éteint ou allumé", () => {
    expect(aura).toMatch(/aura \*= libre;/)
  })
  it('relief allumé : ni sur une tranche, ni sur un dessus déplacé (la hauteur vue)', () => {
    expect(aura).toMatch(/if \(uRelief > 0\.0\) aura \*= 1\.0 - step\(0\.0, zVis\);/)
  })
})

// Le concepteur, 16/11 : le corps collé à une paroi s'aplatissait contre une
// bande qui se lisait comme du sol — la tranche, face verticale vue de biais.
describe('relief allumé, le corps a une hauteur : il passe devant le bas de la tranche', () => {
  const H_CORPS = 95
  it('relief éteint, une seule lecture, au pied : le rendu d’avant', () => {
    expect(basesDuCorps(0.8, 0.5, 0)).toEqual([0.8])
    expect(CORPS_RELIEF_GLSL).toMatch(/if \(f <= 0\.0\) return t;/)
  })
  it('le dernier point lu est le DESSUS : la règle des sommets, à la hauteur du corps', () => {
    for (const zoom of [0.9, 1.2, 2]) {
      const f = fractionSommet(R, zoom, H_CORPS)
      for (const u of [0.05, 0.4, 0.5, 0.93]) {
        const bases = basesDuCorps(u, 0.5, f)
        expect(bases).toHaveLength(PAS_CORPS + 1)
        expect(bases[0]).toBe(u)
        // le sommet du point de base b se voit en u : pointDuSommet(b) = u
        const b = bases[PAS_CORPS]
        expect(pointDuSommet(b, 0, 0.5, 0, f)[0]).toBeCloseTo(u, 9)
        // les pas vont du pied au dessus, vers le centre, sans le dépasser
        for (let i = 1; i < bases.length; i++) {
          expect(Math.abs(bases[i] - 0.5)).toBeLessThanOrEqual(Math.abs(bases[i - 1] - 0.5) + 1e-12)
        }
      }
    }
  })
  it('plus bas qu’un mur haut, il n’en recouvre pas toute la tranche', () => {
    // le dessus du corps glisse de 95/140 de ce que glisse celui du mur
    const fC = fractionSommet(R, 1.2, H_CORPS)
    const fM = fractionSommet(R, 1.2, HAUTEUR_BLOCS)
    expect(fC / fM).toBeCloseTo(H_CORPS / HAUTEUR_BLOCS, 9)
  })
  it('la composition lit le champ par cette règle, relief de l’eau compris', () => {
    expect(source).toContain('#define HAUTEUR_CORPS ${glslFloat(HAUTEUR_CORPS)}')
    expect(HAUTEUR_CORPS).toBe(H_CORPS)
    expect(composeFs).toContain(
      'vec4 tex = champCorps(uField, uv, uRelief * clamp(uZoom * 1.2, 0.0, 1.0) * facteurRelief(HAUTEUR_CORPS), uThreshold * uFieldScale, uvEau, rSommetCorps);',
    )
    // les quatre voisins du relief de l'eau se lisent là où le corps a été vu
    expect(occurrencesDans(composeFs, 'texture(uField, uvEau ')).toHaveLength(4)
    expect(composeFs).not.toMatch(/texture\(uField, uv [-+]/)
    // l'épaule du corps, assombrie en dégradé large — sous une garde uRelief
    // — et le corps seul : une goutte éjectée (player 0) n'a pas d'épaule
    expect(composeFs).toContain('if (uRelief > 0.0) water *= mix(1.0, mix(0.86, 1.0, smoothstep(th * 0.6, th * (2.0 + GALBE_CORPS), rSommetCorps / uFieldScale)), clamp(player, 0.0, 1.0));')
    // plus le cran net d'un seuil de large, qui dessinait un ruban
    expect(composeFs).not.toMatch(/smoothstep\(th - s, th \+ s, rSommetCorps/)
  })
  it('un décalque au sol s’efface aussi sous le dessus du corps ; sur un mur, au pied comme avant', () => {
    expect(source).toContain('champCorps(uField, auPied / uCanvasSize, uCorps, uThreshold * uFieldScale, uvVu, rSommet)')
    expect(drawDecals).toContain(
      "gl.uniform1f(du['uCorps'], hSupport < 0 ? fractionSommet(this.reliefK, this.zoomRelief, HAUTEUR_CORPS) : 0)",
    )
  })
})

describe('le corps éclaire la tranche de la paroi qu’il approche', () => {
  const H_CORPS = 95
  it('sans corps devant le pied, la tranche garde son modelé : 0 à toute hauteur', () => {
    for (let z = 0; z <= 140; z += 5) expect(lueurCorpsFlanc(0, z, H_CORPS)).toBe(0)
  })
  it('pleine jusqu’à la hauteur du corps, elle retombe au-dessus sans s’éteindre ni remonter', () => {
    for (const z of [0, 30, 0.7 * H_CORPS]) expect(lueurCorpsFlanc(1, z, H_CORPS)).toBe(1)
    let avant = 1
    for (let z = 0; z <= 200; z += 1) {
      const l = lueurCorpsFlanc(1, z, H_CORPS)
      expect(l, `z ${z}`).toBeLessThanOrEqual(avant + 1e-9)
      expect(l).toBeGreaterThanOrEqual(LUEUR_HAUT_FLANC - 1e-9)
      avant = l
    }
    expect(lueurCorpsFlanc(1, 140, H_CORPS)).toBeLessThan(0.6)
  })
  it('elle suit la présence du corps, bornée à 0..1', () => {
    expect(lueurCorpsFlanc(0.5, 0, H_CORPS)).toBeCloseTo(0.5, 6)
    expect(lueurCorpsFlanc(3, 0, H_CORPS)).toBe(1)
    expect(lueurCorpsFlanc(-1, 0, H_CORPS)).toBe(0)
  })
  it('le shader porte le jumeau, et le lit sur la tranche — devant le pied du point regardé', () => {
    expect(RELIEF_PAROIS_GLSL).toContain('float lueurCorpsFlanc(float corps, float z, float hCorps)')
    const tranche = blocApres(flanc, 'if (flanc > 0.003 && !aPieces) {')
    expect(tranche).toContain('vec2 pied = world - relB * htFlanc;')
    expect(tranche).toContain('lueurCorpsFlanc(corps, htFlanc * hB, HAUTEUR_CORPS)')
    // avant que la tranche ne se pose sur l'image
    expect(tranche.indexOf('lueurCorpsFlanc(')).toBeLessThan(tranche.indexOf('col = mix(col, fc, flanc * devant);'))
  })
  it('ni la vapeur ni les gouttes égarées n’éclairent, et le champ se lit sans gradient implicite', () => {
    const lecture = blocApres(source, 'float corpsAuPied(vec2 pw) {')
    expect(lecture).toContain('textureLod(uField, fuv, 0.0)')
    expect(lecture).toContain('* (1.0 - vap) * joueur')
    expect(CORPS_RELIEF_GLSL).not.toMatch(/\btexture\(/)
  })
})

// LES COUPELLES RESTENT AU CENTRE DE LEUR LOGEMENT (16/11). Dessinées au
// pied par la toile 2D, elles quittaient le logement rond plaqué sur le mur
// — lui suit le sommet — dès qu'elles s'éloignaient du milieu de l'écran ;
// caméra au-dessus, tout tombait juste (le concepteur).
describe('ce que la toile 2D pose sur un mur suit son sommet, comme un décalque', () => {
  const vw = 1590
  const vh = 820
  const cam = { x: 400, y: -150, z: 0.62 }
  const S = (x: number, y: number): [number, number] => [
    vw * 0.5 + (x - cam.x) * cam.z,
    vh * 0.5 - (y - cam.y) * cam.z,
  ]

  it('une coupelle sur un mur tombe au pixel du centre du décalque de son logement', () => {
    const k = 0.035
    for (const h of [HAUTEUR_BLOCS, 90, 40]) {
      for (const [x, y] of [[-700, 420], [1500, 430], [1500, -700], [cam.x, cam.y]] as const) {
        // le décalque : ses coins passent sur le sommet dans le MONDE
        // (drawDecals), autour de la caméra — son centre avec eux
        const f = fractionSommet(k, cam.z, h)
        const [wx, wy] = pointDuSommet(x, y, cam.x, cam.y, f)
        const logement = S(wx, wy)
        const [ex, ey] = S(x, y)
        const coupelle = pointPose(ex, ey, vw * 0.5, vh * 0.5, k, cam.z, h)
        expect(coupelle[0]).toBeCloseTo(logement[0], 6)
        expect(coupelle[1]).toBeCloseTo(logement[1], 6)
      }
    }
  })

  it("au bord de l'écran elle s'écarte bel et bien du pied ; au centre, pas du tout", () => {
    const [ex, ey] = S(1500, 430)
    const p = pointPose(ex, ey, vw * 0.5, vh * 0.5, 0.035, cam.z, HAUTEUR_BLOCS)
    // l'écart que le concepteur voyait : plus d'une dizaine de pixels
    expect(Math.hypot(p[0] - ex, p[1] - ey)).toBeGreaterThan(10)
    // elle fuit le centre, comme le dessus du mur
    expect(Math.hypot(p[0] - vw * 0.5, p[1] - vh * 0.5)).toBeGreaterThan(
      Math.hypot(ex - vw * 0.5, ey - vh * 0.5),
    )
    expect(pointPose(vw * 0.5, vh * 0.5, vw * 0.5, vh * 0.5, 0.07, 1, HAUTEUR_BLOCS)).toEqual([
      vw * 0.5,
      vh * 0.5,
    ])
  })

  it('au sol (−1) ou relief éteint, rien ne bouge', () => {
    expect(pointPose(1400, 60, 795, 410, 0.07, 1, -1)).toEqual([1400, 60])
    expect(pointPose(1400, 60, 795, 410, 0, 1, HAUTEUR_BLOCS)).toEqual([1400, 60])
  })

  it('la toile cherche le support par la recherche des décalques, et les coupelles s\'y posent', () => {
    const pose = main.slice(main.indexOf('const surSupport = '), main.indexOf('for (let i = 0; i < portes.length'))
    expect(pose).toContain('renderer.hauteurSousDecal(x, y)')
    expect(pose).toMatch(/pointPose\(\s*q\.sx, q\.sy, vw \* 0\.5, vh \* 0\.5, kRelief, camera\.zoom,/)
    // relief éteint : ni recherche ni calcul
    expect(pose).toMatch(/if \(kRelief <= 0\) return q/)
    const coupelles = main.slice(
      main.indexOf('const defs = level.coupelles ?? []\n    const t = performance.now()'),
      main.indexOf('// les pastilles de CONDENSAT'),
    )
    expect(coupelles).toContain('const p = surSupport(k.x, k.y)')
    expect(coupelles).not.toMatch(/[^A-Za-z]S\(/)
  })
})

// LES PORTES ET LES CHASSES À LA HAUTEUR DE CE QU'ELLES TOUCHENT (16/11).
// Elles prenaient d'office le sommet d'un mur haut : entre deux solides plus
// bas, elles dépassaient leur dessus — le même écart que les coupelles.
describe("une porte ou une chasse prend le sommet des solides qui la bordent", () => {
  // un passage vertical de 200 u de large, fermé par une porte horizontale
  const porte = { minX: -100, minY: -10, maxX: 100, maxY: 10 }
  // deux solides de part et d'autre, de hauteurs données ; le sol entre eux
  const salle =
    (hGauche: number, hDroite: number) =>
    (x: number, _y: number): number =>
      x < -100 ? hGauche : x > 100 ? hDroite : -1

  it('entre deux murs hauts : le mur haut, comme avant', () => {
    expect(hauteurAppui(porte, salle(HAUTEUR_BLOCS, HAUTEUR_BLOCS))).toBe(HAUTEUR_BLOCS)
  })

  it('entre deux solides bas : leur hauteur, pas celle du mur haut', () => {
    expect(hauteurAppui(porte, salle(40, 40))).toBe(40)
    expect(hauteurAppui(porte, salle(90, 90))).toBe(90)
  })

  it('entre un haut et un bas : le plus haut', () => {
    expect(hauteurAppui(porte, salle(40, HAUTEUR_BLOCS))).toBe(HAUTEUR_BLOCS)
  })

  it('une chasse bordée par le haut et le bas se lit aussi (les quatre côtés sont sondés)', () => {
    const chasse = { minX: -300, minY: -60, maxX: 300, maxY: 60 }
    const couloir = (_x: number, y: number): number => (Math.abs(y) > 60 ? 90 : -1)
    expect(hauteurAppui(chasse, couloir)).toBe(90)
  })

  it('rien autour : −1, et la toile garde alors le mur haut', () => {
    expect(hauteurAppui(porte, () => -1)).toBe(-1)
    expect(main).toMatch(/return h < 0 \? fMurHaut : fractionSommet\(RELIEF_K\[reliefChoix\], camera\.zoom, h\)/)
  })

  it("l'écart que la règle retire : une porte entre deux vitres ne dépasse plus leur dessus", () => {
    // au bord d'un écran de 1590 px, zoom 0,62, relief léger
    const k = 0.035
    const z = 0.62
    const bord: [number, number] = [1500, 410]
    const centre: [number, number] = [795, 410]
    const vitre = pointDuSommet(bord[0], bord[1], centre[0], centre[1], fractionSommet(k, z, 40))
    const avant = pointDuSommet(bord[0], bord[1], centre[0], centre[1], fractionSommet(k, z, HAUTEUR_BLOCS))
    const apres = pointDuSommet(
      bord[0], bord[1], centre[0], centre[1],
      fractionSommet(k, z, hauteurAppui(porte, salle(40, 40))),
    )
    expect(avant[0] - vitre[0]).toBeGreaterThan(10) // plus de dix pixels de trop
    expect(apres[0]).toBeCloseTo(vitre[0], 6)
  })

  it('la toile règle le sommet avant chaque porte et chaque chasse, par la recherche des décalques', () => {
    expect(main).toContain('const hauteurEn = (x: number, y: number): number => renderer.hauteurSousDecal(x, y)')
    expect(main).toContain('const h = hauteurAppui(r, hauteurEn)')
    // relief éteint : pas de sonde
    expect(main).toMatch(/if \(fMurHaut <= 0\) return 0/)
    expect(main).toMatch(/fPortes = fractionAppui\(p\)\n\s*const avance =/)
    expect(main).toMatch(/fPortes = fractionAppui\(c\)\n\s*const a = auSommet\(c\.minX, c\.maxY\)/)
  })
})

// LE CORPS EST GALBÉ (16/11) : « trop ruban, et comme si le haut du volume
// était plat » (le concepteur). Extrudé, il gardait la même silhouette du
// pied au dessus ; sa section rétrécit désormais en montant.
describe('relief allumé, le corps est un dôme, pas un prisme', () => {
  const TH = 0.8
  // la lisière d'un corps : le champ monte du dehors vers le cœur (x en px)
  const champ = (x: number): number => Math.max(0, 3.2 * Math.min(1, x / 40))
  // ce que montre le pixel x, le dessus glissant de `glisse` px vers +x
  // (le centre de l'écran est du côté du cœur)
  const vu = (x: number, glisse: number, galbe: boolean): number => {
    const d: number[] = []
    for (let i = 0; i <= PAS_CORPS; i++) d.push(champ(x + (glisse * i) / PAS_CORPS))
    return galbe ? corpsVu(d, TH).r : Math.max(...d)
  }
  const bord = (glisse: number, galbe: boolean): number => {
    for (let x = -60; x < 60; x += 0.25) if (vu(x, glisse, galbe) >= TH) return x
    return NaN
  }

  it('le profil est un quart de cercle : nul au pied, entier au dessus, raide puis plat', () => {
    expect(profilGalbe(0)).toBe(0)
    expect(profilGalbe(1)).toBe(1)
    // à mi-hauteur la section n'a perdu que 13 % : l'épaule monte vite…
    expect(profilGalbe(0.5)).toBeCloseTo(1 - Math.sqrt(0.75), 9)
    expect(profilGalbe(0.5)).toBeLessThan(0.15)
    // …et croît sans cesse
    for (let t = 0.1; t <= 1; t += 0.1) expect(profilGalbe(t)).toBeGreaterThan(profilGalbe(t - 0.1))
  })

  it('le dessus demande un champ de cœur, pas de lisière', () => {
    // le shader fait commencer le cœur à 1,8 seuil et l'atteint à 3,2
    expect(1 + GALBE_CORPS).toBeGreaterThan(1.8)
    expect(1 + GALBE_CORPS).toBeLessThan(3.2)
  })

  it('le dessus déborde moins du pied que celui du prisme : plus de bande de largeur constante', () => {
    const pied = bord(0, true)
    for (const glisse of [15, 30, 45]) {
      const prisme = pied - bord(glisse, false)
      const dome = pied - bord(glisse, true)
      // le prisme déborde de tout le glissement ; le dôme, nettement moins
      expect(prisme).toBeCloseTo(glisse, 0)
      expect(dome).toBeGreaterThan(0)
      expect(dome).toBeLessThan(prisme * 0.75)
    }
  })

  it('le corps ne perd rien là où il était : jamais moins que le pied', () => {
    for (const x of [-20, 0, 8, 20, 60]) {
      for (const glisse of [0, 20, 45]) expect(vu(x, glisse, true)).toBeGreaterThanOrEqual(champ(x))
    }
  })

  it('une goutte trop mince pour le dessus est simplement moins haute', () => {
    // son champ ne dépasse pas 1,5 seuil : le dernier pas (le dessus) ne la montre pas
    const goutte = [0, 0, 0, 1.5 * TH]
    expect(corpsVu(goutte, TH).r).toBeLessThan(TH)
    // un corps plein, lui, se voit par son dessus
    const plein = [0, 0, 0, 3.2]
    expect(corpsVu(plein, TH)).toEqual({ r: 3.2 - TH * GALBE_CORPS, pas: PAS_CORPS })
  })

  it('le shader applique la même règle, et rend le texel entier à l\'échelle', () => {
    expect(CORPS_RELIEF_GLSL).toContain('float leve, out vec2 uvVu, out float rSommet')
    expect(CORPS_RELIEF_GLSL).toContain(
      `float e = s.b - leve * ${GALBE_CORPS.toFixed(1)} * (1.0 - sqrt(1.0 - h * h));`,
    )
    // au-dessus du pied, la part du joueur (b), jamais tout le champ (r)
    expect(CORPS_RELIEF_GLSL).not.toContain('float e = s.r')
    expect(CORPS_RELIEF_GLSL).toContain('if (e > t.r) { t = s * (e / max(s.r, 1e-6)); uvVu = u; }')
    expect(source).toContain('#define GALBE_CORPS ${glslFloat(GALBE_CORPS)}')
  })
})

// LES GOUTTES ÉJECTÉES RESTENT À PLAT (17/11) : galbées comme le corps,
// chacune devenait un petit dôme décalé — « l'effet sur ces dernières n'est
// vraiment pas terrible, je préférerais sans » (le concepteur).
describe('relief allumé, seul le corps a une hauteur : les gouttes éjectées restent au pied', () => {
  const TH = 0.8
  it('une goutte libre, même dense, n\'est lue qu\'au pied', () => {
    // une goutte bien formée glisse sous le pixel : le dessus la verrait…
    const goutte = [0, 0, 2.6, 3.2]
    expect(corpsVu(goutte, TH).pas).toBeGreaterThan(0)
    // …mais elle n'est pas du corps (canal b nul) : rien ne monte
    expect(corpsVu(goutte, TH, [0, 0, 0, 0])).toEqual({ r: 0, pas: 0 })
    // et là où elle est vraiment, elle reste entière
    expect(corpsVu([1.5, 0, 0, 0], TH, [0, 0, 0, 0])).toEqual({ r: 1.5, pas: 0 })
  })
  it('le corps garde sa hauteur, une goutte voisine ne la change pas', () => {
    const corps = [0, 0, 0, 3.2]
    const seul = corpsVu(corps, TH, corps)
    expect(seul).toEqual({ r: 3.2 - TH * GALBE_CORPS, pas: PAS_CORPS })
    // une goutte libre au même étage gonfle r, pas b : même lecture
    expect(corpsVu([0, 0, 0, 4.4], TH, corps)).toEqual(seul)
  })
})

// LES PAROIS HYDRO DE « UNSTUCK YOURSELF » (le concepteur, 24/11, une
// capture). Deux défauts, une même cause : ce qui se peignait sans regarder
// la hauteur vue des AUTRES boîtes.
//  1. Un coin hydrophobe posé sur un surchauffeur : la tranche du
//     surchauffeur (ses pièces) se peignait par-dessus le dessus du coin —
//     l'appareil semblait traverser la paroi.
//  2. L'angle d'un coin, d'un mur hydrophobe et d'un mur neutre enterré
//     dessous : le pied du mur enterré traçait son ombre de contact en
//     travers des tranches voisines — des arêtes sombres dans l'angle.
// La géométrie est celle du tableau (y vers le haut), la caméra celle de la
// capture rejouée au banc : centre (507, 280), zoom 0,75, relief FORT.
describe('relief allumé, ce qui se peint sous une autre surface plus haute', () => {
  const H = HAUTEUR_BLOCS // tout le groupe prend la hauteur du surchauffeur
  const k = fractionSommet(0.07, 0.75, H)
  const depl = (x: number, y: number): [number, number] => [(x - 507) * k, (y - 280) * k]
  // la hauteur vue d'une boîte en un pixel : son dessus, sinon sa tranche
  const zBoite = (x: number, y: number, b: number[]): number => {
    const [rx, ry] = depl(x, y)
    const [d, t] = flancBalaye(x, y, b, rx, ry)
    return d < -1 ? t * H : -1
  }
  const zCoin = (x: number, y: number, b: number[], p0: number): number => {
    const [rx, ry] = depl(x, y)
    const tri = coinSommets({ minX: b[0], minY: b[1], maxX: b[2], maxY: b[3], p0 })
    const [d, t] = flancBalayeTriangle(x, y, tri, rx, ry)
    return d < -1 ? t * H : -1
  }

  it('la hauteur vue des autres ignore la boîte elle-même', () => {
    expect(hauteurVueAutres([30, 90, -1], 1)).toBe(30)
    expect(hauteurVueAutres([30, 90, -1], 0)).toBe(90)
    expect(hauteurVueAutres([-1, 90], 1)).toBe(-1)
    expect(hauteurVueAutres([], 0)).toBe(-1)
  })

  it('la tranche du surchauffeur se tait sous le dessus du coin qui le coiffe', () => {
    // le surchauffeur (0..300 × −290..−230) et, posé sur lui, le coin
    // hydrophobe (−700..501 × −230..−170, angle droit en bas à droite)
    const coin = [-700, -230, 501, -170]
    // un pixel au-dessus du pied nord du surchauffeur, au milieu : sa tranche
    // y serait vue (le chemin pied → sommet sort par sa face nord)…
    const [x, y] = [150, -240]
    const [rx, ry] = depl(x, y)
    const [dS, tS] = flancBalaye(x, y, [0, -290, 300, -230], rx, ry)
    expect(dS).toBeLessThan(0)
    expect(tS).toBeGreaterThan(0)
    expect(tS).toBeLessThan(1)
    // …mais le dessus du coin, déplacé, y passe : il le couvre franchement
    const tri = coinSommets({ minX: coin[0], minY: coin[1], maxX: coin[2], maxY: coin[3], p0: 1 })
    const [dC, tC] = flancBalayeTriangle(x, y, tri, rx, ry)
    expect(dC).toBeLessThan(-1)
    expect(tC).toBe(1)
    const zAutres = hauteurVueAutres([tS * H, tC * H], 0)
    expect(devantTranche(zAutres, tS, H)).toBe(0)
    // seul, rien ne le cache : sa tranche se peint
    expect(devantTranche(hauteurVueAutres([tS * H], 0), tS, H)).toBe(1)
  })

  it('dans l’angle, le pied du mur enterré ne trace plus d’ombre sur les tranches voisines', () => {
    const mur = [1240, -170, 1300, 355] // hydrophobe, la paroi verticale
    const enterre = [1240, -810, 1300, -170] // neutre, sous le mur, contre le coin
    const coin = [870, -230, 1240, -170] // hydrophobe, la pente qui monte au mur
    // la bande de contact du mur enterré : juste à gauche de son flanc ouest
    // (x = 1240) et juste au-dessus de son flanc nord (y = −170), au sol —
    // c'est là qu'il traçait ses deux arêtes
    for (const [x, y] of [
      [1238, -185],
      [1238, -200],
      [1255, -168],
      [1270, -167],
    ]) {
      expect(zBoite(x, y, enterre)).toBeLessThan(0) // hors de son pied
      const z = [zBoite(x, y, mur), zCoin(x, y, coin, 1), zBoite(x, y, enterre)]
      // une tranche voisine se dresse devant ce sol : il n'est pas vu
      expect(hauteurVueAutres(z, 2)).toBeGreaterThanOrEqual(0)
    }
  })

  it('le shader : la tranche des pièces regarde la hauteur vue des autres', () => {
    expect(RELIEF_PAROIS_GLSL).toContain('float devantTranche(float zAutres, float ht, float h) {\n  return step(zAutres - 0.5, ht * h);')
    expect(composeFs).toMatch(/float zAutres = bi == iVis \? zVis2 : zVis;/)
    // la chaudière, le surchauffeur et la conduite : leurs trois tranches
    for (const sorte of [0, 1, 2]) {
      expect(composeFs).toMatch(
        new RegExp(`vec2 fp = flancPieces\\(${sorte}, [^;]*;\\s*fp\\.x \\*= devantTranche\\(zAutres, fp\\.y, hauteurBoite\\(bi\\)\\);`),
      )
    }
  })

  it('le shader : ce qui se pose au sol se tait sous un autre solide dressé', () => {
    expect(composeFs).toMatch(/float solVu = uRelief > 0\.0 \? 1\.0 - step\(0\.0, zAutres\) : 1\.0;/)
    // l'ombre de contact et l'ombre courte des boîtes
    expect(composeFs).toMatch(/float sol = step\(0\.0, d\) \* libre \* \(1\.0 - solPropre\) \* solVu;/)
    // le sol des pièces : pied, halo, sol chauffé ou givré
    expect(occurrencesDans(composeFs, 'float surSol = (iCouv == bi || dCouv > 0.0) ? solVu : 0.0;')).toHaveLength(3)
  })
})
