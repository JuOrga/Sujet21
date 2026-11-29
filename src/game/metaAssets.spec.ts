// Les assets du méta : les décalques synthétisés collent aux données posées,
// et la planche d'icônes couvre tout ce que le commerce sait vendre.
import { describe, expect, it } from 'vitest'
import {
  ICONES_COLONNES,
  ICONES_RANGEES,
  MARCHAND_HAUTEUR,
  PART_PASSAGE_SAS,
  RAPPORT_ALCOVE,
  RAPPORT_BANC,
  RAPPORT_AINE,
  RAPPORT_AUTOMATE,
  RAPPORT_SAS,
  caseIcone,
  ceremonieDeMonnaie,
  decalsDuMeta,
  figureMarchand,
  tubeAutomate,
  iconeMetaHTML,
  iconeMonnaieHTML,
  vuesEclat,
} from './metaAssets'
import { jonctionsDesStructures } from './structures'
import { ARTICLES_ETAL_IDS, TABLEAU_ECONOMAT, ETAL_ECONOMAT } from './economat'
import { ARTICLES_COMPTOIR_IDS, TABLEAU_HUB } from './hub'
import { TABLEAUX, type LevelDef } from './level'
import { TABLEAU_HUB_ROTONDE } from './hubRotonde'

const nu: LevelDef = {
  name: 'nu',
  code: 'NU',
  journal: '',
  par: 1,
  bounds: { minX: -100, minY: -100, maxX: 100, maxY: 100 },
  spawn: { x: 0, y: 0, n: 100 },
  exit: { minX: 50, minY: -10, maxX: 90, maxY: 10 },
  boxes: [],
  sponges: [],
  labels: [],
}

describe('les décalques du méta', () => {
  it('un tableau sans méta n’ajoute rien au décor', () => {
    expect(decalsDuMeta(nu)).toEqual([])
    // et aucun tableau livré ordinaire n'en gagne par surprise
    for (const t of TABLEAUX) expect(decalsDuMeta(t), t.code).toEqual([])
  })

  it('chaque plot pose son alcôve, centrée et JAMAIS déformée', () => {
    const metas = decalsDuMeta(TABLEAU_ECONOMAT)
    const alcoves = metas.filter((d) => d.kind === 'meta-alcove')
    expect(alcoves.length).toBe(ETAL_ECONOMAT.length)
    for (const a of ETAL_ECONOMAT) {
      const d = alcoves.find(
        (x) =>
          x.x === (a.plot.minX + a.plot.maxX) / 2 && x.kind === 'meta-alcove',
      )
      expect(d, a.id).toBeDefined()
      expect(d!.y).toBe((a.plot.minY + a.plot.maxY) / 2)
      // la pièce garde SON rapport…
      expect(d!.w / d!.h).toBeCloseTo(RAPPORT_ALCOVE, 5)
      // …et tient tout entière dans le rectangle du plot
      expect(d!.w).toBeLessThanOrEqual(a.plot.maxX - a.plot.minX + 1e-6)
      expect(d!.h).toBeLessThanOrEqual(a.plot.maxY - a.plot.minY + 1e-6)
    }
  })

  it('le marchand pose sa masse sur son point, le banc sur son rectangle', () => {
    const eco = decalsDuMeta(TABLEAU_ECONOMAT)
    const m = eco.find((d) => d.kind === 'meta-automate')
    expect(m).toBeDefined()
    expect(m!.x).toBe(TABLEAU_ECONOMAT.marchand!.x)
    expect(m!.y).toBe(TABLEAU_ECONOMAT.marchand!.y)
    expect(m!.h).toBe(MARCHAND_HAUTEUR)
    expect(m!.w / m!.h).toBeCloseTo(RAPPORT_AUTOMATE, 5)
    // la colonne PHYSIQUE de pesée tombe sur le tube DESSINÉ, à l'unité
    // près (elle en est tirée, arrondie) : l'art et la salle disent la
    // même chose
    const colonne = TABLEAU_ECONOMAT.boxes.find((b) => b.forme === 2)!
    const tube = tubeAutomate(m!.x, m!.y)
    expect(Math.abs(colonne.minX - tube.minX)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(colonne.maxX - tube.maxX)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(colonne.minY - tube.minY)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(colonne.maxY - tube.maxY)).toBeLessThanOrEqual(0.5)
    // le tube est DANS l'armoire, et centré sur elle à quelques unités près
    expect(tube.minX).toBeGreaterThan(m!.x - m!.w / 2)
    expect(tube.maxX).toBeLessThan(m!.x + m!.w / 2)
    expect(Math.abs((tube.minX + tube.maxX) / 2 - m!.x)).toBeLessThan(5)
    // et l'armoire tient dans sa chambre, entre les murs derrière la grille
    expect(m!.x - m!.w / 2).toBeGreaterThan(-640)
    expect(m!.x + m!.w / 2).toBeLessThan(640)

    const hub = decalsDuMeta(TABLEAU_HUB)
    const b = hub.find((d) => d.kind === 'meta-banc')
    const banc = TABLEAU_HUB.bancMemoires!
    expect(b).toBeDefined()
    expect(b!.w / b!.h).toBeCloseTo(RAPPORT_BANC, 5)
    expect(b!.w).toBeLessThanOrEqual(banc.maxX - banc.minX + 1e-6)
    expect(b!.h).toBeLessThanOrEqual(banc.maxY - banc.minY + 1e-6)
  })

  it('chaque pupitre posé a un corps : la console du banc, à son rapport', () => {
    // un pupitre est du MOBILIER : sans décalque, l'éditeur montrerait un
    // rectangle et le jeu, rien du tout — on se poserait sur du vide
    const lv: LevelDef = {
      ...nu,
      pupitres: [
        { minX: 0, minY: 0, maxX: 600, maxY: 200, ecran: 'records' },
        { minX: 800, minY: 0, maxX: 1400, maxY: 200, ecran: 'station' },
      ],
    }
    const consoles = decalsDuMeta(lv).filter((d) => d.kind === 'meta-banc')
    expect(consoles.length).toBe(2)
    for (let i = 0; i < consoles.length; i++) {
      const d = consoles[i]
      const q = lv.pupitres![i]
      expect(d.w / d.h).toBeCloseTo(RAPPORT_BANC, 5)
      expect(d.w).toBeLessThanOrEqual(q.maxX - q.minX + 1e-6)
      expect(d.h).toBeLessThanOrEqual(q.maxY - q.minY + 1e-6)
      expect(d.x).toBeCloseTo((q.minX + q.maxX) / 2, 6)
      expect(d.y).toBeCloseTo((q.minY + q.maxY) / 2, 6)
    }
    // sans pupitre, rien ne s'ajoute — le cas de l'immense majorité
    expect(decalsDuMeta(nu).filter((d) => d.kind === 'meta-banc').length).toBe(
      0,
    )
  })

  it('les pièces du méta ne sont jamais posables à la main (hors du format)', async () => {
    // levelIO écarte une sorte inconnue : les sortes « meta-* » n'existent
    // qu'à l'exécution, un fichier ne peut pas en porter
    const { parseLevel } = await import('./levelIO')
    const { level, rejets } = parseLevel({
      ...nu,
      decals: [{ x: 0, y: 0, w: 10, h: 10, kind: 'meta-automate' }],
    })
    expect(level!.decals).toBeUndefined()
    expect(rejets.length).toBe(1)
  })
})

describe('les deux marchands (bible du lore, §8)', () => {
  it('l’Économat est tenu par l’automate, les hubs par l’Aîné', () => {
    expect(figureMarchand(TABLEAU_ECONOMAT)).toBe('automate')
    expect(figureMarchand(TABLEAU_HUB)).toBe('aine')
    expect(figureMarchand(TABLEAU_HUB_ROTONDE)).toBe('aine')
    expect(figureMarchand(nu)).toBeNull()
    // et chacun pose SA pièce, à SON rapport
    for (const [lv, kind, rapport] of [
      [TABLEAU_HUB, 'meta-aine', RAPPORT_AINE],
      [TABLEAU_HUB_ROTONDE, 'meta-aine', RAPPORT_AINE],
      [TABLEAU_ECONOMAT, 'meta-automate', RAPPORT_AUTOMATE],
    ] as const) {
      const pieces = decalsDuMeta(lv).filter((d) => d.kind === 'meta-aine' || d.kind === 'meta-automate')
      expect(pieces.length, lv.code).toBe(1)
      expect(pieces[0].kind).toBe(kind)
      expect(pieces[0].w / pieces[0].h).toBeCloseTo(rapport, 5)
    }
  })

  it('sans figure posée, la monnaie des plots décide (copies de bibliothèque d’avant)', () => {
    // une copie de l'Économat enregistrée avant la distinction : un marchand
    // nu, un étal en condensat — c'est l'automate, pas l'Aîné
    const copie: LevelDef = { ...TABLEAU_ECONOMAT, marchand: { x: 0, y: 590 } }
    expect(figureMarchand(copie)).toBe('automate')
    // un marchand posé seul, ou devant un comptoir en mémoire : l'Aîné
    expect(figureMarchand({ ...nu, marchand: { x: 0, y: 0 } })).toBe('aine')
    // la figure posée l'emporte sur l'étal
    expect(figureMarchand({ ...copie, marchand: { x: 0, y: 590, figure: 'aine' } })).toBe('aine')
  })

  it('la figure fait l’aller-retour du format, une valeur inconnue s’efface', async () => {
    const { parseLevel, serializeLevel } = await import('./levelIO')
    const pose = { ...nu, marchand: { x: 10, y: 20, figure: 'automate' as const } }
    const relu = parseLevel(JSON.parse(serializeLevel(pose))).level!
    expect(relu.marchand).toEqual({ x: 10, y: 20, figure: 'automate' })
    const inconnue = parseLevel({ ...nu, marchand: { x: 1, y: 2, figure: 'semblable' } }).level!
    expect(inconnue.marchand).toEqual({ x: 1, y: 2 })
  })
})

describe('la planche d’icônes du méta', () => {
  it('chaque article vendable a son dessin : la monnaie à la cérémonie, le reste sa case dans la grille', () => {
    for (const id of [...ARTICLES_ETAL_IDS, ...ARTICLES_COMPTOIR_IDS]) {
      if (ceremonieDeMonnaie(id)) continue
      const c = caseIcone(id)
      expect(c, id).not.toBeNull()
      expect(c!).toBeGreaterThanOrEqual(0)
      expect(c!).toBeLessThan(ICONES_COLONNES * ICONES_RANGEES)
    }
  })

  it('un id inconnu n’a pas de case : on retombe sur l’emoji', () => {
    expect(caseIcone('perlimpinpin')).toBeNull()
  })

  it('le viatique et la fiole de gouttes partagent leur case (même objet)', () => {
    expect(caseIcone('viatique')).toBe(caseIcone('gouttes'))
  })
})

// UNE MONNAIE, UN SEUL DESSIN : le condensat, la mémoire et la vie (et
// l'échantillon de secours, qui DONNE une vie) prennent l'icône de la
// cérémonie partout où l'interface les montre — un toast d'éclat ne doit pas
// dessiner la mémoire autrement que le bilan de la salle.
describe('les monnaies du méta prennent le dessin de la cérémonie', () => {
  it('condensat, mémoire, vie et secours sortent par la planche de la cérémonie', () => {
    expect(iconeMetaHTML('condensat', '💠')).toContain('ico-ceremonie')
    expect(iconeMetaHTML('memoire', '🧠')).toContain('ico-ceremonie')
    expect(iconeMetaHTML('vie', '💠')).toBe(iconeMetaHTML('secours', '💠'))
    expect(iconeMetaHTML('secours', '💠')).toContain('ico-ceremonie')
    for (const id of ['condensat', 'memoire', 'vie', 'secours']) expect(iconeMetaHTML(id, '?'), id).not.toContain('ico-meta')
  })

  it('les autres articles du commerce restent sur leur planche', () => {
    for (const id of ['gouttes', 'viatique', 'dashs', 'clef', 'sac']) expect(iconeMetaHTML(id, '?'), id).toContain('ico-meta')
  })

  it('la planche générée ne leur garde plus de case : le canvas de l’Économat ne peut plus la lire pour elles', () => {
    for (const id of ['condensat', 'memoire', 'vie', 'secours']) expect(caseIcone(id), id).toBeNull()
    expect(ceremonieDeMonnaie('vie')).toBe('secours')
    expect(ceremonieDeMonnaie('secours')).toBe('secours')
    expect(ceremonieDeMonnaie('gouttes')).toBeNull()
  })

  it('iconeMonnaieHTML ne répond que pour une monnaie — jamais pour un nom hérité d’Object', () => {
    expect(iconeMonnaieHTML('memoire')).toContain('ico-ceremonie')
    expect(iconeMonnaieHTML('gouttes')).toBeNull()
    expect(iconeMonnaieHTML('toString')).toBeNull()
    expect(iconeMonnaieHTML('constructor')).toBeNull()
  })
})

describe('l’éclat : vignette ou bande de vues', () => {
  it('une image carrée est une vignette — le moteur la fera pivoter', () => {
    expect(vuesEclat(256, 256)).toBe(1)
    expect(vuesEclat(512, 400)).toBe(1)
  })

  it('une bande large donne son nombre de vues', () => {
    expect(vuesEclat(2048, 256)).toBe(8)
    expect(vuesEclat(1536, 256)).toBe(6)
  })

  it('une hauteur absurde ne casse rien', () => {
    expect(vuesEclat(256, 0)).toBe(1)
  })
})

describe('le sas de raccord — la pièce qui joint deux modules', () => {
  it('un sas par jonction de couloir, et rien sans structures', () => {
    const j = jonctionsDesStructures(TABLEAU_HUB.structures)
    const sas = decalsDuMeta(TABLEAU_HUB).filter((d) =>
      d.kind.startsWith('sas-'),
    )
    expect(j.length).toBeGreaterThan(0)
    expect(sas.length).toBe(j.length)
    // un tableau sans structure n'en pose aucun
    expect(jonctionsDesStructures(undefined)).toEqual([])
  })

  it('l’ouverture DESSINÉE tombe pile sur la porte percée', () => {
    const j0 = jonctionsDesStructures(TABLEAU_HUB.structures)
    for (const j of j0) {
      expect(j.passage).toBeGreaterThan(100)
      expect(j.profondeur).toBeGreaterThan(40)
    }
    const sas = decalsDuMeta(TABLEAU_HUB).filter((d) => d.kind.startsWith('sas-'))
    for (const d of sas) {
      const j = j0.find((k) => k.x === d.x && k.y === d.y)!
      expect(j, `${d.x},${d.y}`).toBeDefined()
      // la dimension qui porte le trou est celle du passage…
      const porteuse = j.axe === 0 ? d.h : d.w
      expect(porteuse * PART_PASSAGE_SAS).toBeCloseTo(j.passage, 6)
      // …et la planche garde son rapport, jamais étirée
      const long = j.axe === 0 ? d.w : d.h
      expect(long / porteuse).toBeCloseTo(RAPPORT_SAS, 6)
      // le col monte franchement au-dessus du passage : un sas, pas un
      // cache-misère rogné au ras de la porte
      expect(porteuse).toBeGreaterThan(j.passage * 1.5)
      // et la pièce couvre la couture qu'elle vient masquer
      expect(long).toBeGreaterThan(j.profondeur)
      expect(d.fade).toBeGreaterThan(0.5)
    }
  })

  it('une couture plus épaisse que la pièce la fait GRANDIR, pas s’étirer', () => {
    // paroi énorme, porte étroite : le cas où le calage au passage seul
    // laisserait le joint dépasser de part et d'autre du sas
    const gros = {
      ...TABLEAU_HUB,
      structures: [
        { type: 0, minX: -1200, minY: -900, maxX: 0, maxY: 900, ep: 240, porte: 128 },
        { type: 1, minX: -200, minY: -64, maxX: 1200, maxY: 64, ep: 240, porte: 128 },
      ],
    }
    const js = jonctionsDesStructures(gros.structures)
    const sas = decalsDuMeta(gros).filter((d) => d.kind.startsWith('sas-'))
    expect(sas.length).toBe(js.length)
    for (const d of sas) {
      const j = js.find((k) => k.x === d.x && k.y === d.y)!
      const porteuse = j.axe === 0 ? d.h : d.w
      const long = j.axe === 0 ? d.w : d.h
      expect(long).toBeGreaterThan(j.profondeur)
      // grandie en bloc : le rapport de la planche est intact
      expect(long / porteuse).toBeCloseTo(RAPPORT_SAS, 6)
    }
  })

  it('un couloir dont le raccord est refusé n’a pas de sas', () => {
    const sans = {
      ...TABLEAU_HUB,
      structures: (TABLEAU_HUB.structures ?? []).map((s) => ({
        ...s,
        raccord: false as const,
      })),
    }
    expect(jonctionsDesStructures(sans.structures)).toEqual([])
  })

  it('les deux orientations existent : le col et son quart de tour', () => {
    const sortes = new Set(
      decalsDuMeta(TABLEAU_HUB)
        .filter((d) => d.kind.startsWith('sas-'))
        .map((d) => d.kind),
    )
    expect(sortes.has('sas-raccord')).toBe(true)
    expect(sortes.has('sas-raccord-v')).toBe(true)
  })
})
