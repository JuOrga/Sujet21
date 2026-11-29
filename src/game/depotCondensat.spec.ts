import { describe, expect, it } from 'vitest'
import { aleaDeGraine } from './voie'
import { dessinMiniCarteSVG, ditNoeud, iconeDuNoeud, ICONES_NOEUD, portesDuRang, tisseMiniCarte, TISSAGE_DEFAUT, typesDuModule } from './voiesModule'
import { genereNiveauAtelier, OPTIONS_DEFAUT } from './generateur'
import { parseLevel, serializeLevel } from './levelIO'
import { CLE_DEPOT, clDuDepot, injecteDepot, litDepot, MEMOIRE_DEPOT, pointDuDepot, VOIE_DEPOT } from './depotCondensat'

// LE DÉPÔT DE LA DERNIÈRE MORT (lore du 28/11, chantier L4) : ce que la
// règle fixe se vérifie ici, sur le module pur. Le câblage dans main.ts
// (quand on meurt, quand on abandonne, quand l'Observatoire efface) se lit
// dans main-depot.spec.ts.

const tisse = (graine: string, niveaux = 4) =>
  tisseMiniCarte(niveaux, aleaDeGraine(graine), [0, 1, 2, 3], () => 2, { debut: 1, suite: 2 }, true, TISSAGE_DEFAUT)

describe('ce que garde le dépôt', () => {
  it('les deux tiers de la bourse, jamais plus, jamais négatif', () => {
    expect(clDuDepot(300)).toBe(200)
    expect(clDuDepot(100)).toBe(66) // arrondi vers le bas : la purge garde le reste
    expect(clDuDepot(1)).toBe(0)
    expect(clDuDepot(0)).toBe(0)
    expect(clDuDepot(-40)).toBe(0)
    expect(clDuDepot(Number.NaN)).toBe(0)
    for (let cl = 0; cl < 500; cl += 7) expect(clDuDepot(cl)).toBeLessThanOrEqual((cl * 2) / 3)
  })

  it('rend cinq de mémoire, sous sa propre clé de sauvegarde', () => {
    expect(MEMOIRE_DEPOT).toBe(5)
    expect(CLE_DEPOT).toMatch(/^sujet21-/)
  })
})

describe('la relecture du dépôt', () => {
  it('relit un dépôt écrit, et retombe sur rien quand le texte ne tient pas', () => {
    const d = { cl: 120, salle: { name: 'x' }, code: 'S-1', x: 10, y: -20, module: 'm1', cause: 'abandon' }
    expect(litDepot(JSON.parse(JSON.stringify(d)))).toEqual(d)
    expect(litDepot(null)).toBeNull()
    expect(litDepot('texte')).toBeNull()
    expect(litDepot({ cl: 'beaucoup', x: 0, y: 0 })).toBeNull()
    expect(litDepot({ cl: 10, x: 0 })).toBeNull()
  })

  it('la salle d’une mort se relit telle qu’elle était — une générée comprise (son biome aussi)', () => {
    const lv = { ...genereNiveauAtelier({ moment: 2, mecanique: 0, difficulte: 4 }, 'DEPO', OPTIONS_DEFAUT), biome: 'cryo' }
    // ce que poseDepot écrit, puis ce que salleDuDepot relit, après un
    // passage par le texte du stockage
    const stocke = JSON.parse(JSON.stringify({ salle: JSON.parse(serializeLevel(lv)) }))
    const relue = parseLevel(stocke.salle).level
    expect(relue).not.toBeNull()
    expect(relue!.code).toBe(lv.code)
    expect(relue!.biome).toBe('cryo')
    expect(relue!.boxes.length).toBe(lv.boxes.length)
    expect(relue!.spawn).toEqual(lv.spawn)
    // un dépôt tient dans la sauvegarde : quelques dizaines de ko au plus
    expect(JSON.stringify(stocke).length).toBeLessThan(80_000)
  })

  it('un dépôt sans salle reste un dépôt (mort en mini-jeu) ; une cause inconnue vaut une mort', () => {
    const d = litDepot({ cl: 40, salle: null, x: 0, y: 0, cause: 'autre' })
    expect(d?.salle).toBeNull()
    expect(d?.cause).toBe('mort')
    expect(d?.code).toBe('')
  })
})

describe('le point du dépôt dans la salle', () => {
  const lv = { code: 'S-1', bounds: { minX: -1000, minY: -500, maxX: 1000, maxY: 500 }, spawn: { x: -900, y: 0, n: 500 } }
  const libre = (): boolean => true
  it('là où le corps s’est défait, quand le point est libre dans la même salle', () => {
    expect(pointDuDepot({ code: 'S-1', x: 300, y: 120 }, lv, libre)).toEqual({ x: 300, y: 120 })
  })
  it('au départ sinon : dans une paroi, hors de la cuve, ou dans une autre salle', () => {
    expect(pointDuDepot({ code: 'S-1', x: 300, y: 120 }, lv, () => false)).toEqual({ x: -900, y: 0 })
    expect(pointDuDepot({ code: 'S-1', x: 5000, y: 0 }, lv, libre)).toEqual({ x: -900, y: 0 })
    expect(pointDuDepot({ code: 'S-2', x: 300, y: 120 }, lv, libre)).toEqual({ x: -900, y: 0 })
  })
})

describe('le dépôt sur la mini-carte', () => {
  it('se pose au premier rang, sur la voie du milieu — une porte, quel que soit le module', () => {
    for (const g of ['a', 'b', 'c', 'jour@S3', 'r9x']) {
      const mc = injecteDepot(tisse(g))
      const portes = portesDuRang(mc, 0, null)
      const depot = portes.filter((n) => n.depot)
      expect(depot).toHaveLength(1)
      expect(depot[0].voie).toBe(VOIE_DEPOT)
      // une salle, jamais une halte ni une rencontre ; ni prime ni pool
      expect(depot[0].nature).toBe('salle')
      expect(depot[0].prime).toBeNull()
      expect(depot[0].ecrite).toBe(false)
      // aucun autre nœud ne porte le dépôt
      expect(mc.rangs.flat().filter((n) => n.depot)).toHaveLength(1)
    }
  })

  it('ne touche pas au tissage : les coursives restent, l’original reste intact', () => {
    const avant = tisse('a')
    const copie = JSON.parse(JSON.stringify(avant))
    const apres = injecteDepot(avant)
    expect(avant).toEqual(copie)
    expect(apres.rangs[0][VOIE_DEPOT].suivants).toEqual(avant.rangs[0][VOIE_DEPOT].suivants)
    expect(apres.rangs.slice(1)).toEqual(avant.rangs.slice(1))
  })

  it('un module sans salle reste tel quel', () => {
    const vide = tisse('a', 0)
    expect(injecteDepot(vide)).toBe(vide)
  })

  it('l’indicateur : son icône, son auréole, sa phrase, et le survol du module le dit', () => {
    const mc = injecteDepot(tisse('a'))
    const nd = mc.rangs[0][VOIE_DEPOT]
    expect(iconeDuNoeud(nd)).toBe('depot')
    expect(ICONES_NOEUD.depot.length).toBeGreaterThan(0)
    expect(ditNoeud(nd)).toMatch(/dépôt/)
    const svg = dessinMiniCarteSVG(mc, { rang: 0, trace: [], portes: [0, 1, 2] })
    expect(svg).toContain('mv-depot-aureole')
    expect(svg).toContain('mv-noeud mv-depot')
    expect(svg).toContain('href="#mv-i-depot"')
    expect(typesDuModule(mc)).toContain('votre dépôt')
    expect(typesDuModule(tisse('a'))).not.toContain('votre dépôt')
  })
})
