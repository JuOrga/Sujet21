import { describe, expect, it } from 'vitest'
import {
  COUPELLE_R_DEFAUT,
  COUPELLE_SEUIL_DEFAUT,
  COUPELLE_SEUIL_MAX,
  LAMPE_PORTEE_MAX,
  LAMPE_PORTEE_MIN,
  MIRE_POINTS_DEFAUT,
  MIRE_R_DEFAUT,
  bornePorteeLampe,
} from './level'
import { tableauCibles, tableauOrbites } from './minijeux'
import {
  checkLevel,
  decodeCode21,
  decodeCodeAtelier,
  lettresOrdre,
  estCodeHub,
  numeroTableau,
  parseLevel,
  serializeLevel,
} from './levelIO'
import {
  MAT_BAIE,
  MAT_MIROIR,
  MAT_VIDE,
  MAT_WALL,
  TABLEAU_1BIS,
  TABLEAUX,
  zoneForceAt,
  type LevelDef,
} from './level'
import { FORME_COIN, FORME_DISQUE } from './formes'
import { MAX_BOXES } from '../render/renderer'

describe('levelIO — aller-retour JSON', () => {
  it('un tableau livré se sérialise et se relit à l’identique', () => {
    for (const t of [...TABLEAUX, TABLEAU_1BIS]) {
      const { level, rejets } = parseLevel(JSON.parse(serializeLevel(t)))
      expect(rejets, `${t.code} : rejets inattendus`).toEqual([])
      expect(level).not.toBeNull()
      expect(level!.code).toBe(t.code)
      expect(level!.boxes).toEqual(t.boxes)
      expect(level!.sponges).toEqual(t.sponges)
      expect(level!.labels).toEqual(t.labels)
      expect(level!.spawn).toEqual(t.spawn)
      expect(level!.exit).toEqual(t.exit)
    }
  })

  it('normalise les boîtes retournées et écarte les pièces cassées', () => {
    const { level, rejets } = parseLevel({
      name: 'Essai',
      bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
      boxes: [
        { minX: 200, minY: 100, maxX: 60, maxY: 20, material: 0 }, // retournée
        { minX: 0, minY: 0, maxX: 10, maxY: 10, material: 99 }, // matériau inconnu
        { minX: 0, minY: 0, maxX: 0, maxY: 50, material: 0 }, // épaisseur nulle
      ],
    })
    expect(level!.boxes).toHaveLength(1)
    expect(level!.boxes[0]).toEqual({
      minX: 60,
      minY: 20,
      maxX: 200,
      maxY: 100,
      material: 0,
    })
    expect(rejets).toHaveLength(2)
  })

  it('les formes survivent à l’aller-retour, bornées, défauts effacés', () => {
    const { level, rejets } = parseLevel({
      name: 'Formes',
      bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
      boxes: [
        { minX: 0, minY: 0, maxX: 100, maxY: 100, material: 0, forme: 1 }, // disque
        {
          minX: 0,
          minY: 0,
          maxX: 100,
          maxY: 100,
          material: 4,
          forme: 4,
          p0: 0.5,
          p1: 120,
        }, // arc réglé
        {
          minX: 0,
          minY: 0,
          maxX: 100,
          maxY: 100,
          material: 2,
          forme: 3,
          p0: 2,
        }, // coin orienté
        {
          minX: 0,
          minY: 0,
          maxX: 100,
          maxY: 100,
          material: 0,
          forme: 4,
          p0: 0.35,
          p1: 90,
        }, // arc aux défauts
        {
          minX: 0,
          minY: 0,
          maxX: 100,
          maxY: 100,
          material: 0,
          forme: 99,
          p0: 7,
        }, // forme inconnue
        {
          minX: 0,
          minY: 0,
          maxX: 100,
          maxY: 100,
          material: 0,
          forme: 2,
          skin: 3,
        }, // le skin est rect-only
      ],
    })
    expect(rejets).toEqual([])
    const bx = level!.boxes
    expect(bx[0]).toMatchObject({ forme: 1 })
    expect(bx[0].p0).toBeUndefined()
    expect(bx[1]).toMatchObject({ forme: 4, p0: 0.5, p1: 120 })
    expect(bx[2]).toMatchObject({ forme: 3, p0: 2 })
    // les défauts d'arc n'encombrent pas le fichier
    expect(bx[3].forme).toBe(4)
    expect(bx[3].p0).toBeUndefined()
    expect(bx[3].p1).toBeUndefined()
    // forme inconnue : retour au rectangle, paramètres balayés
    expect(bx[4].forme).toBeUndefined()
    expect(bx[4].p0).toBeUndefined()
    // l'habillage est calé sur la boîte : une forme n'en porte pas
    expect(bx[5].forme).toBe(2)
    expect(bx[5].skin).toBeUndefined()
    // et l'aller-retour est stable
    const again = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(again.level!.boxes).toEqual(bx)
  })

  it('le SENS du tuyau d’une plaque froide, ou de la rampe d’une chaudière, survit ; ailleurs, il s’efface', () => {
    const b = { minX: 0, minY: 0, maxX: 100, maxY: 120 }
    const { level, rejets } = parseLevel({
      name: 'sens',
      code: '21-X',
      bounds: { minX: -500, minY: -500, maxX: 500, maxY: 500 },
      spawn: { x: -300, y: 0, n: 200 },
      exit: { minX: 300, minY: -50, maxX: 400, maxY: 50 },
      boxes: [
        { ...b, material: 4, sens: 1 }, // couché
        { ...b, material: 4, sens: 0 }, // auto : la clé s'efface
        { ...b, material: 4, sens: 7 }, // inconnu : auto
        { ...b, material: 0, sens: 2 }, // pas une plaque froide
        { ...b, material: 4, forme: 1, sens: 2 }, // une forme : pas de tuyau
        { ...b, material: 6, sens: 2 }, // la rampe d'une chaudière : debout
        { ...b, material: 6, forme: 1, sens: 1 }, // une chaudière à forme : pas de rampe
      ],
    })
    expect(rejets).toEqual([])
    const bx = level!.boxes
    expect(bx[0].sens).toBe(1)
    for (const k of [1, 2, 3, 4, 6]) expect(bx[k].sens).toBeUndefined()
    expect(bx[5].sens).toBe(2)
    const again = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(again.level!.boxes).toEqual(bx)
  })

  it('la VITRE est un habillage comme un autre : elle survit, et rien au-delà', () => {
    const { level, rejets } = parseLevel({
      name: 'Vitrage',
      bounds: { minX: -500, minY: -300, maxX: 500, maxY: 300 },
      boxes: [
        { minX: 0, minY: 0, maxX: 200, maxY: 40, material: 0, skin: 9 },
        // au-delà du dernier habillage connu : ramené à la vitre, jamais
        // une tuile d'atlas qui n'existe pas
        { minX: 0, minY: 60, maxX: 200, maxY: 100, material: 0, skin: 42 },
      ],
    })
    expect(rejets).toEqual([])
    expect(level!.boxes[0].skin).toBe(9)
    expect(level!.boxes[1].skin).toBe(9)
    const again = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(again.level!.boxes).toEqual(level!.boxes)
  })

  it('les lampes survivent à l’aller-retour, bornées, défauts effacés', () => {
    const { level, rejets } = parseLevel({
      name: 'Lampes',
      bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
      boxes: [],
      lumieres: [
        { x: 0, y: 100 }, // tout au défaut
        {
          x: -300,
          y: 0,
          h: 150,
          portee: 900,
          intensite: 1.4,
          couleur: '#FF8A3C',
        },
        { x: 300, y: 0, h: 9999, intensite: 99, couleur: 'rouge' }, // hors bornes
        { x: 0, y: -100, couleur: '#ffffff' }, // le blanc neutre s'efface
      ],
    })
    expect(rejets).toEqual([])
    const lm = level!.lumieres!
    expect(lm[0]).toEqual({ x: 0, y: 100 })
    // la couleur se normalise en minuscules ; une couleur illisible s'efface
    expect(lm[1]).toEqual({
      x: -300,
      y: 0,
      h: 150,
      portee: 900,
      intensite: 1.4,
      couleur: '#ff8a3c',
    })
    expect(lm[2].h).toBe(2000)
    expect(lm[2].intensite).toBe(2)
    expect(lm[2].couleur).toBeUndefined()
    expect(lm[3]).toEqual({ x: 0, y: -100 })
    const again = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(again.level!.lumieres).toEqual(lm)
  })

  it('une lampe peut être PETITE et LOCALE : portée dès 40 u, diffusion gardée', () => {
    // (04/12) « je ne peux pas mettre la portée à moins de 200, cela revient
    // tout le temps à 200 » : le plancher était écrit en dur, ici et à
    // l'éditeur
    expect(LAMPE_PORTEE_MIN).toBe(40)
    expect(bornePorteeLampe(120)).toBe(120)
    expect(bornePorteeLampe(5)).toBe(LAMPE_PORTEE_MIN)
    expect(bornePorteeLampe(1e6)).toBe(LAMPE_PORTEE_MAX)
    const { level, rejets } = parseLevel({
      name: 'Veilleuses',
      bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
      boxes: [],
      lumieres: [
        { x: 0, y: 0, portee: 120, locale: true },
        { x: 100, y: 0, portee: 5 }, // sous le plancher : remontée à 40
        { x: 200, y: 0, portee: 600, locale: false }, // large : la clé s'efface
        { x: 300, y: 0, portee: 600, locale: 'oui' }, // illisible : large
      ],
    })
    expect(rejets).toEqual([])
    const lm = level!.lumieres!
    expect(lm[0]).toEqual({ x: 0, y: 0, portee: 120, locale: true })
    expect(lm[1]).toEqual({ x: 100, y: 0, portee: 40 })
    expect(lm[2]).toEqual({ x: 200, y: 0, portee: 600 })
    expect(lm[3]).toEqual({ x: 300, y: 0, portee: 600 })
    const again = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(again.level!.lumieres).toEqual(lm)
  })

  it('garde le corps masqué d’une lampe, et rien d’autre que « false »', () => {
    // (04/12 : les suspensions. Le corps se voit par défaut ; seul « masqué »
    // s'écrit, pour que les tableaux d'avant restent tels quels)
    const { level, rejets } = parseLevel({
      name: 'Veilleuses',
      bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
      boxes: [],
      lumieres: [
        { x: 0, y: 0, corps: false },
        { x: 100, y: 0, corps: true }, // visible : la clé s'efface
        { x: 200, y: 0, corps: 'non' }, // illisible : visible
        { x: 300, y: 0 },
      ],
    })
    expect(rejets).toEqual([])
    const lm = level!.lumieres!
    expect(lm[0]).toMatchObject({ x: 0, y: 0, corps: false })
    for (const l of lm.slice(1)) expect('corps' in l).toBe(false)
    const again = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(again.level!.lumieres).toEqual(lm)
  })

  it('garde la direction d’une lampe orientée, et son ouverture si elle n’est pas celle par défaut', () => {
    // (04/12 : les lampes orientables. Sans direction la lampe reste celle
    // d'avant : les tableaux existants ne gagnent aucune clé)
    const { level, rejets } = parseLevel({
      name: 'Appliques',
      bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
      boxes: [],
      lumieres: [
        { x: 0, y: 0, direction: 90 },
        { x: 100, y: 0, direction: -90, ouverture: 60 }, // ramenée dans 0..360
        { x: 200, y: 0, direction: 0, ouverture: 180 }, // le défaut : la clé s'efface
        { x: 300, y: 0, direction: 45, ouverture: 5 }, // sous le plancher : remontée à 30
        { x: 400, y: 0, ouverture: 90 }, // sans direction, une ouverture ne veut rien dire
        { x: 500, y: 0, direction: 'nord' }, // illisible : libre
        { x: 600, y: 0, forme: 'bandeau', angle: 90, direction: 180 },
        { x: 700, y: 0 },
      ],
    })
    expect(rejets).toEqual([])
    const lm = level!.lumieres!
    expect(lm[0]).toEqual({ x: 0, y: 0, direction: 90 })
    expect(lm[1]).toEqual({ x: 100, y: 0, direction: 270, ouverture: 60 })
    expect(lm[2]).toEqual({ x: 200, y: 0, direction: 0 })
    expect(lm[3]).toEqual({ x: 300, y: 0, direction: 45, ouverture: 30 })
    expect(lm[4]).toEqual({ x: 400, y: 0 })
    expect(lm[5]).toEqual({ x: 500, y: 0 })
    expect(lm[6]).toMatchObject({ forme: 'bandeau', angle: 90, direction: 180 })
    expect('ouverture' in lm[6]).toBe(false)
    expect(lm[7]).toEqual({ x: 700, y: 0 })
    const again = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(again.level!.lumieres).toEqual(lm)
  })

  it('refuse un document qui n’est pas un tableau', () => {
    expect(parseLevel('bonjour').level).toBeNull()
    expect(
      parseLevel({ bounds: { minX: 0, minY: 0, maxX: 10, maxY: 10 } }).level,
    ).toBeNull()
  })

  it('conserve les zones et le par', () => {
    const src = {
      name: 'Zoné',
      bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
      par: 3,
      zones: [
        {
          minX: -200,
          minY: -200,
          maxX: 200,
          maxY: 200,
          force: 'vapeur',
          label: 'Le conduit',
        },
      ],
    }
    const { level } = parseLevel(src)
    expect(level!.par).toBe(3)
    expect(level!.zones).toHaveLength(1)
    expect(zoneForceAt(level!, 0, 0)).toBe('vapeur')
    expect(zoneForceAt(level!, 900, 0)).toBe('libre')
    // une force inconnue retombe sur « libre » au lieu de casser le chargement
    const { level: l2 } = parseLevel({
      ...src,
      zones: [{ minX: -10, minY: -10, maxX: 10, maxY: 10, force: 'plasma' }],
    })
    expect(zoneForceAt(l2!, 0, 0)).toBe('libre')
  })
})

describe('levelIO — garde-fous du level design', () => {
  const base = (): LevelDef => ({
    name: 'Essai',
    code: '21-Z',
    journal:
      'Une entrée de journal suffisamment longue pour passer le seuil des quarante signes.',
    bounds: { minX: -1200, minY: -750, maxX: 1200, maxY: 750 },
    spawn: { x: -950, y: 0, n: 900 },
    exit: { minX: 1040, minY: -120, maxX: 1180, maxY: 120 },
    boxes: [{ minX: -100, minY: -400, maxX: -40, maxY: 400, material: 1 }],
    sponges: [],
    labels: [{ x: 1110, y: 0, text: 'SAS', tone: 'sas' }],
  })

  it('un tableau bien formé ne lève rien', () => {
    expect(checkLevel(base())).toEqual([])
  })

  it('signale un départ né dans une surface', () => {
    const l = base()
    l.boxes.push({
      minX: -1000,
      minY: -100,
      maxX: -900,
      maxY: 100,
      material: 0,
    })
    const v = checkLevel(l)
    expect(
      v.some((x) => x.niveau === 'erreur' && /départ naît/.test(x.message)),
    ).toBe(true)
  })

  it('une baie vitrée ou un vide sous le départ ne le bloque pas', () => {
    // Signalé : une baie posée sur le point de départ le refusait (« naît
    // dans une surface »), alors qu'elle n'a pas de physique.
    for (const material of [MAT_BAIE, MAT_VIDE]) {
      const l = base()
      l.boxes.push({ minX: -1100, minY: -200, maxX: -800, maxY: 200, material })
      expect(checkLevel(l).some((x) => /départ naît/.test(x.message))).toBe(false)
    }
  })

  it('le dégagement du départ suit la forme ET la rotation', () => {
    // Signalé : un arc posé sur le départ, puis pivoté pour éloigner sa
    // matière, criait encore — le garde-fou mesurait la boîte englobante,
    // qui ne bouge pas en pivotant. Témoin déterministe : un coin dont la
    // boîte frôle le départ (80 u) mais dont le triangle est à ~187 u.
    const l = base()
    l.boxes.push({
      minX: -1150,
      minY: -400,
      maxX: -750,
      maxY: -80,
      material: 1,
      forme: FORME_COIN,
      p0: 0,
    })
    expect(checkLevel(l).some((x) => /départ naît/.test(x.message))).toBe(false)
    // la même pièce pivotée de 180° ramène son triangle à 80 u : erreur
    l.boxes[l.boxes.length - 1].angle = 180
    expect(checkLevel(l).some((x) => /départ naît/.test(x.message))).toBe(true)
  })

  it('signale un sas hors cuve et un sas trop proche du départ', () => {
    const l = base()
    l.exit = { minX: 1150, minY: -60, maxX: 1400, maxY: 60 }
    expect(
      checkLevel(l).some(
        (x) => x.niveau === 'erreur' && /déborde/.test(x.message),
      ),
    ).toBe(true)
    const l2 = base()
    l2.exit = { minX: -600, minY: -60, maxX: -400, maxY: 60 }
    expect(checkLevel(l2).some((x) => /800 u/.test(x.message))).toBe(true)
  })

  it('signale un évent sans moyen de le franchir', () => {
    const l = base()
    l.boxes.push({ minX: 0, minY: -750, maxX: 40, maxY: 750, material: 5 })
    expect(checkLevel(l).some((x) => /évent barre/.test(x.message))).toBe(true)
    // avec une zone vapeur, l'avertissement disparaît
    l.zones = [
      { minX: -400, minY: -300, maxX: -200, maxY: 300, force: 'vapeur' },
    ]
    expect(checkLevel(l).some((x) => /évent barre/.test(x.message))).toBe(false)
  })
})

it('conserve le lit musical choisi pour le tableau', () => {
  const src = { ...TABLEAUX[0], ambiance: 'zone-hublot' }
  const { level } = parseLevel(JSON.parse(serializeLevel(src)))
  expect(level!.ambiance).toBe('zone-hublot')
  // sans valeur, le tableau suit la cuve : le champ ne doit pas apparaître
  const nu = parseLevel(
    JSON.parse(serializeLevel({ ...TABLEAUX[0], ambiance: undefined })),
  )
  expect(nu.level!.ambiance).toBeUndefined()
  expect(serializeLevel(TABLEAUX[0])).not.toContain('ambiance')
})

it('le rayon d’action d’une zone couvre TOUT son rectangle — murs et coins compris', () => {
  const z = {
    minX: -300,
    minY: -200,
    maxX: 300,
    maxY: 200,
    force: 'glace' as const,
  }
  const lvl: LevelDef = {
    ...TABLEAUX[0],
    zones: [z],
  }
  // toute la zone répond : le centre, les bords ET les coins — l'eau
  // plaquée contre une paroi posée au ras de la zone compte comme dedans
  // (régression : la lisière ondulée inscrite laissait une bande morte le
  // long des murs, et le seuil des 95 % devenait inatteignable)
  expect(zoneForceAt(lvl, 0, 0)).toBe('glace')
  expect(zoneForceAt(lvl, 270, 0)).toBe('glace')
  expect(zoneForceAt(lvl, -270, 0)).toBe('glace')
  expect(zoneForceAt(lvl, 0, 178)).toBe('glace')
  expect(zoneForceAt(lvl, 0, -178)).toBe('glace')
  expect(zoneForceAt(lvl, -298, -198)).toBe('glace') // coin : plus de bande morte
  expect(zoneForceAt(lvl, 298, 198)).toBe('glace')
  expect(zoneForceAt(lvl, 299.9, 0)).toBe('glace') // au ras du mur : dedans
  // et rien ne déborde du rectangle déclaré
  expect(zoneForceAt(lvl, 305, 0)).toBe('libre')
  expect(zoneForceAt(lvl, 0, 205)).toBe('libre')
  expect(zoneForceAt(lvl, -301, -201)).toBe('libre')
})

it('conserve les décals au passage par l’éditeur (aller-retour JSON)', () => {
  const src = {
    ...TABLEAUX[0],
    decals: [
      { x: 500, y: 400, w: 320, h: 200, kind: 'tuyaux' as const },
      {
        x: 700,
        y: -400,
        w: 180,
        h: 180,
        kind: 'vanne' as const,
        flip: true,
        fade: 0.7,
      },
    ],
  }
  const { level, rejets } = parseLevel(JSON.parse(serializeLevel(src)))
  expect(rejets).toEqual([])
  expect(level!.decals).toHaveLength(2)
  expect(level!.decals![0].kind).toBe('tuyaux')
  expect(level!.decals![1]).toMatchObject({
    kind: 'vanne',
    flip: true,
    fade: 0.7,
  })
  // un décal cassé est écarté sans faire tomber le tableau
  const { level: l2, rejets: r2 } = parseLevel({
    ...src,
    decals: [{ x: 0, y: 0, w: 0, h: 10, kind: 'tuyaux' }],
  })
  expect(l2!.decals).toBeUndefined()
  expect(r2.length).toBe(1)
})

it('conserve les mécanismes laser (émetteurs, cibles, portes) à l’aller-retour', () => {
  const src = {
    ...TABLEAUX[0],
    lasers: [{ x: -600, y: 200, angle: 315 }],
    cibles: [{ x: 700, y: -300, r: 30 }],
    portes: [{ minX: 100, minY: -200, maxX: 140, maxY: 200, canal: 1 }],
  }
  const { level, rejets } = parseLevel(JSON.parse(serializeLevel(src)))
  expect(rejets).toEqual([])
  expect(level!.lasers).toEqual(src.lasers)
  expect(level!.cibles).toEqual(src.cibles)
  expect(level!.portes).toEqual(src.portes)
  // une porte asservie à un canal fantôme est signalée par le contrôle
  const verdicts = checkLevel({
    ...level!,
    portes: [{ ...src.portes[0], canal: 5 }],
  })
  expect(
    verdicts.some(
      (v) => v.niveau === 'erreur' && v.message.includes('canal nº 5'),
    ),
  ).toBe(true)
})

it('la matérialisation d’une porte survit à l’aller-retour, et une façon inconnue retombe sur « d’un coup »', () => {
  const src = {
    ...TABLEAUX[0],
    cibles: [{ x: 700, y: -300, r: 30 }],
    portes: [
      { minX: 100, minY: -200, maxX: 140, maxY: 200, canal: 1, materialisation: 'rideau' as const, sens: 0, allure: 120 },
      { minX: 200, minY: -200, maxX: 240, maxY: 200, canal: 1, materialisation: 'eventail' as const, pivot: 3, horaire: true as const },
      { minX: 300, minY: -200, maxX: 340, maxY: 200, canal: 1 },
    ],
  }
  const { level, rejets } = parseLevel(JSON.parse(serializeLevel(src)))
  expect(rejets).toEqual([])
  expect(level!.portes).toEqual(src.portes)
  // une façon inconnue, ou des réglages sans façon : rien ne passe
  const brut = JSON.parse(serializeLevel(src)) as { portes: Record<string, unknown>[] }
  brut.portes[0].materialisation = 'tourbillon'
  brut.portes[2].sens = 45
  brut.portes[2].allure = 90
  const again = parseLevel(brut)
  expect(again.level!.portes![0]).toEqual({ minX: 100, minY: -200, maxX: 140, maxY: 200, canal: 1 })
  expect(again.level!.portes![2]).toEqual({ minX: 300, minY: -200, maxX: 340, maxY: 200, canal: 1 })
})

it('matérialisation : le sens se normalise, et l’allure ne tombe jamais à zéro', () => {
  const base = { minX: 100, minY: -200, maxX: 140, maxY: 200, canal: 1, materialisation: 'rideau' as const }
  const lu = (p: Record<string, unknown>): Record<string, unknown> =>
    parseLevel({ ...TABLEAUX[0], cibles: [{ x: 700, y: -300, r: 30 }], portes: [p] })
      .level!.portes![0] as unknown as Record<string, unknown>
  // 270° est parfaitement jouable (« vers le bas »), mais le curseur de la
  // fiche est borné à ±180 : sans normalisation il l'écrasait à 180 — le
  // rideau changeait de côté — à la première retouche venue
  expect(lu({ ...base, sens: 270 }).sens).toBe(-90)
  expect(lu({ ...base, sens: -270 }).sens).toBe(90)
  expect(lu({ ...base, sens: 540 }).sens).toBe(180)
  expect(lu({ ...base, sens: 45 }).sens).toBe(45)
  // une allure qui s'arrondit à zéro donnait une porte qui pope en se
  // disant rideau, et disparaissait à la relecture suivante
  expect(lu({ ...base, allure: 0.4 }).allure).toBe(1)
  expect(lu({ ...base, allure: -5 }).allure).toBeUndefined()
  // et l'aller-retour converge : ce qu'on écrit est ce qu'on relit
  const unTour = lu({ ...base, allure: 0.4, sens: 270 })
  const deuxTours = lu(unTour)
  expect(deuxTours).toEqual(unTour)
})

it('canaux : le n° d’une cible survit, l’héritage porte.cible (indice) se traduit', () => {
  const src = {
    ...TABLEAUX[0],
    lasers: [{ x: -600, y: 200, angle: 315 }],
    // deux pastilles qui PARTAGENT le n° 1, une troisième à son propre n°
    cibles: [
      { x: 700, y: -300, r: 30 },
      { x: 700, y: 300, r: 30, canal: 1 },
      { x: 500, y: 0, r: 26, canal: 7 },
    ],
    portes: [
      {
        minX: 100,
        minY: -200,
        maxX: 140,
        maxY: 200,
        canal: 1,
        regle: 'et' as const,
      },
      { minX: 200, minY: -200, maxX: 240, maxY: 200, canal: 7 },
    ],
  }
  const again = parseLevel(JSON.parse(serializeLevel(src)))
  expect(again.rejets).toEqual([])
  expect(again.level!.cibles).toEqual(src.cibles)
  expect(again.level!.portes).toEqual(src.portes)
  // un canal égal à la position reste implicite dans le fichier
  const brut = JSON.parse(serializeLevel(src)) as {
    cibles: Record<string, unknown>[]
  }
  expect(brut.cibles[0].canal).toBeUndefined()
  expect(brut.cibles[1].canal).toBe(1)
  // héritage : un vieux fichier où `cible` était un INDICE — la porte se
  // rattache au n° logique de la pastille désignée
  const vieux = parseLevel({
    ...JSON.parse(serializeLevel(TABLEAUX[0])),
    cibles: [
      { x: 0, y: 0, r: 26 },
      { x: 40, y: 0, r: 26, canal: 5 },
    ],
    portes: [
      { minX: 10, minY: -30, maxX: 14, maxY: 30, cible: 1 },
      { minX: 20, minY: -30, maxX: 24, maxY: 30, cible: -1 },
    ],
  })
  expect(vieux.level!.portes![0].canal).toBe(5)
  expect(vieux.level!.portes![1].canal).toBe(-1) // scénarisée, conservée
  // le contrôle accepte un canal partagé et une porte scénarisée
  expect(
    checkLevel(vieux.level!).some((v) => v.message.includes('canal')),
  ).toBe(false)
})

it('conserve les cachettes (pans voilés) et écarte celles de taille nulle', () => {
  const src = {
    ...TABLEAUX[0],
    caches: [{ minX: 100, minY: -200, maxX: 400, maxY: 100 }],
  }
  const { level, rejets } = parseLevel(JSON.parse(serializeLevel(src)))
  expect(rejets).toEqual([])
  expect(level!.caches).toEqual(src.caches)
  // bornes inversées : normalisées ; taille nulle : écartée avec un rejet
  const tordu = parseLevel({
    ...JSON.parse(serializeLevel(TABLEAUX[0])),
    caches: [
      { minX: 400, minY: 100, maxX: 100, maxY: -200 },
      { minX: 0, minY: 0, maxX: 0, maxY: 50 },
    ],
  })
  expect(tordu.level!.caches).toEqual([
    { minX: 100, minY: -200, maxX: 400, maxY: 100 },
  ])
  expect(tordu.rejets.length).toBe(1)
})

it('cachettes : style paroi, formes et rotation survivent à l’aller-retour', () => {
  const src = {
    ...TABLEAUX[0],
    caches: [
      { minX: 0, minY: 0, maxX: 200, maxY: 150, style: 'paroi' as const },
      { minX: -300, minY: -200, maxX: -100, maxY: 0, forme: 1, angle: 30 },
      { minX: 300, minY: 0, maxX: 500, maxY: 200, forme: 4, p0: 0.5, p1: 60 },
    ],
  }
  const { level, rejets } = parseLevel(JSON.parse(serializeLevel(src)))
  expect(rejets).toEqual([])
  expect(level!.caches).toEqual(src.caches)
  // un style inconnu ou une forme hors bornes s'effacent sans casser
  const brut = parseLevel({
    ...JSON.parse(serializeLevel(TABLEAUX[0])),
    caches: [{ minX: 0, minY: 0, maxX: 100, maxY: 100, style: 'x', forme: 9 }],
  })
  expect(brut.level!.caches).toEqual([
    { minX: 0, minY: 0, maxX: 100, maxY: 100 },
  ])
})

it('conserve les rails magnétiques et écarte les moignons', () => {
  const src = {
    ...TABLEAUX[0],
    lasers: [{ x: -600, y: 0, angle: 0 }],
    cibles: [{ x: 700, y: -300, r: 30 }],
    rails: [
      {
        points: [
          { x: 0, y: 0 },
          { x: 200, y: 0 },
          { x: 200, y: 300 },
        ],
      },
    ],
  }
  const { level, rejets } = parseLevel(JSON.parse(serializeLevel(src)))
  expect(rejets).toEqual([])
  expect(level!.rails).toEqual(src.rails)
  // un rail d'un seul point est écarté sans faire tomber le tableau
  const { level: l2, rejets: r2 } = parseLevel({
    ...src,
    rails: [{ points: [{ x: 0, y: 0 }] }],
  })
  expect(l2!.rails).toBeUndefined()
  expect(r2.length).toBe(1)
  // un rail sans émetteur laser mérite un avertissement
  const verdicts = checkLevel({ ...level!, lasers: [] })
  expect(
    verdicts.some(
      (v) => v.niveau === 'avertissement' && v.message.includes('rail'),
    ),
  ).toBe(true)
})

// LE DRAPEAU CONDUIT SURVIT À L'ENREGISTREMENT — la panne du miroir, gravée.
// « readBox » jetait toute boîte dont le matériau manquait à une liste, en
// silence : on posait un miroir, on enregistrait, il n'était plus là. Le
// même piège attendait ici — la lecture d'un rail reconstruisait
// `{ points }` et rien d'autre, donc un conduit serait redevenu un rail
// ordinaire à la relecture, sans une erreur.
it('conserve le drapeau CONDUIT d’un rail, sur deux allers-retours', () => {
  const src = {
    ...TABLEAUX[0],
    rails: [
      { points: [{ x: 0, y: 0 }, { x: 400, y: 0 }], conduit: true },
      { points: [{ x: 0, y: 200 }, { x: 400, y: 200 }] },
    ],
  }
  // DEUX allers-retours : c'est au second que la perte se voyait, pour le
  // miroir — le premier passe encore par l'objet d'origine en mémoire.
  const un = parseLevel(JSON.parse(serializeLevel(src)))
  expect(un.rejets).toEqual([])
  const deux = parseLevel(JSON.parse(serializeLevel(un.level!)))
  expect(deux.rejets).toEqual([])
  expect(deux.level!.rails![0].conduit).toBe(true)
  // et le rail ORDINAIRE ne gagne pas le champ au passage
  expect(deux.level!.rails![1].conduit).toBeUndefined()
})

// UN CONDUIT RÉCLAME UN ÉMETTEUR, LUI AUSSI. La dispense d'origine était
// fondée sur la règle « la vapeur seule ouvre le tube », abandonnée : le
// conduit ne s'ouvre qu'au PLASMA, donc à un arc. Sans laser, ce n'est pas
// un raccourci mais une paroi invisible que rien n'ouvrira jamais — le pire
// des tableaux, celui qui a l'air jouable.
it('réclame un émetteur laser MÊME pour un rail marqué conduit', () => {
  const conduitSansLaser = checkLevel({
    ...TABLEAUX[0],
    lasers: [],
    rails: [{ points: [{ x: 0, y: 0 }, { x: 400, y: 0 }], conduit: true }],
  } as never)
  expect(conduitSansLaser.some((v) => /émetteur laser/.test(v.message))).toBe(true)
  // et le rail de GUIDAGE reste signalé comme avant
  const guidage = checkLevel({
    ...TABLEAUX[0],
    lasers: [],
    rails: [{ points: [{ x: 0, y: 0 }, { x: 400, y: 0 }] }],
  } as never)
  expect(guidage.some((v) => /émetteur laser/.test(v.message))).toBe(true)
})

describe('levelIO — boîtes obliques', () => {
  it('l’angle d’une boîte survit à l’aller-retour JSON', () => {
    const src = JSON.parse(serializeLevel(TABLEAUX[0])) as Record<
      string,
      unknown
    >
    ;(src.boxes as Record<string, unknown>[])[0].angle = 30
    const { level } = parseLevel(src)
    expect(level?.boxes[0].angle).toBe(30)
    // et repart tel quel à la sérialisation
    const rejoue = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(rejoue.level?.boxes[0].angle).toBe(30)
  })
})

describe('levelIO — mode des récepteurs (TOR/NOR)', () => {
  it('le mode nor survit à l’aller-retour, le TOR reste implicite', () => {
    const src = {
      bounds: { minX: -100, minY: -100, maxX: 100, maxY: 100 },
      spawn: { x: 0, y: 0, n: 100 },
      exit: { minX: 50, minY: -20, maxX: 90, maxY: 20 },
      boxes: [],
      lasers: [{ x: -90, y: 0, angle: 0 }],
      cibles: [
        { x: 0, y: 0, r: 26 },
        { x: 40, y: 0, r: 26, mode: 'nor' },
      ],
      portes: [{ minX: 10, minY: -30, maxX: 14, maxY: 30, canal: 2 }],
    }
    const { level } = parseLevel(src)
    expect(level).not.toBeNull()
    expect(level!.cibles![0].mode).toBeUndefined()
    expect(level!.cibles![1].mode).toBe('nor')
    const again = parseLevel(JSON.parse(serializeLevel(level!))).level
    expect(again!.cibles![0].mode).toBeUndefined()
    expect(again!.cibles![1].mode).toBe('nor')
  })

  it('lumière générale : sérialisée, relue, bornée à 0..1', () => {
    const base = (): LevelDef => ({
      name: 'Essai',
      code: '21-Z',
      journal:
        'Une entrée de journal suffisamment longue pour passer le seuil des quarante signes.',
      bounds: { minX: -1200, minY: -750, maxX: 1200, maxY: 750 },
      spawn: { x: -950, y: 0, n: 900 },
      exit: { minX: 1040, minY: -120, maxX: 1180, maxY: 120 },
      boxes: [],
      sponges: [],
      labels: [],
    })
    const relit = (l: unknown): LevelDef =>
      parseLevel(l as object).level as LevelDef
    const lvl = relit(JSON.parse(serializeLevel({ ...base(), ambiante: 0.06 })))
    expect(lvl.ambiante).toBeCloseTo(0.06)
    // absente : elle le reste (le tableau garde le niveau historique)
    expect(relit(JSON.parse(serializeLevel(base()))).ambiante).toBeUndefined()
    // bornée : un fichier étranger ne peut pas injecter n'importe quoi
    expect(
      relit({ ...JSON.parse(serializeLevel(base())), ambiante: 7 }).ambiante,
    ).toBe(1)
  })

  it('cinématiques ancrées : avant/après et zone déclencheuse font le voyage', () => {
    const base = (): LevelDef => ({
      name: 'Essai',
      code: '21-Z',
      journal:
        'Une entrée de journal suffisamment longue pour passer le seuil des quarante signes.',
      bounds: { minX: -1200, minY: -750, maxX: 1200, maxY: 750 },
      spawn: { x: -950, y: 0, n: 900 },
      exit: { minX: 1040, minY: -120, maxX: 1180, maxY: 120 },
      boxes: [],
      sponges: [],
      labels: [],
    })
    const relit = (l: unknown): LevelDef =>
      parseLevel(l as object).level as LevelDef
    const lvl = relit(
      JSON.parse(
        serializeLevel({
          ...base(),
          cineAvant: 'OUVERTURE',
          cineApres: 'FIN-21Z',
          zones: [
            {
              minX: 0,
              minY: 0,
              maxX: 300,
              maxY: 200,
              force: 'libre',
              cine: 'SURPRISE',
            },
          ],
        }),
      ),
    )
    expect(lvl.cineAvant).toBe('OUVERTURE')
    expect(lvl.cineApres).toBe('FIN-21Z')
    expect(lvl.zones![0].cine).toBe('SURPRISE')
    // absents : ils le restent — et un code démesuré est tronqué, pas gardé
    const nu = relit(JSON.parse(serializeLevel(base())))
    expect(nu.cineAvant).toBeUndefined()
    expect(nu.cineApres).toBeUndefined()
    const long = relit({
      ...JSON.parse(serializeLevel(base())),
      cineAvant: 'X'.repeat(60),
    })
    expect(long.cineAvant).toHaveLength(24)
  })
})

describe('le code HUB : un mot-clé, pas une casse à deviner', () => {
  const nu = (code: string) => ({
    name: 'H',
    code,
    bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
    boxes: [],
  })
  it('canonise « hub », « Hub », «  HUB  » vers HUB', () => {
    for (const forme of ['hub', 'Hub', 'HUB', '  hUb  ']) {
      expect(parseLevel(nu(forme)).level!.code).toBe('HUB')
    }
  })
  it('ne touche pas aux autres codes', () => {
    expect(parseLevel(nu('21-A bis')).level!.code).toBe('21-A bis')
    expect(parseLevel(nu('21-hub')).level!.code).toBe('21-hub')
  })
  it('la famille des chantiers (hub2…) se canonise aussi', () => {
    expect(parseLevel(nu('hub2')).level!.code).toBe('HUB2')
    expect(parseLevel(nu(' Hub2 ')).level!.code).toBe('HUB2')
  })
  it('estCodeHub reconnaît toute la famille — et elle seule', () => {
    for (const oui of ['HUB', 'hub', ' Hub ', 'HUB2', 'hub2', 'HUB13']) {
      expect(estCodeHub(oui)).toBe(true)
    }
    // le hublot n'est pas un hub, ni les codes de salle ordinaires
    for (const non of ['HUBLOT', '21-A', '21-hub', 'HUB-2', '']) {
      expect(estCodeHub(non)).toBe(false)
    }
  })
  it('decodeCodeAtelier lit les trois chiffres de la convention', () => {
    expect(decodeCodeAtelier('111')).toEqual({
      moment: 1,
      mecanique: 1,
      difficulte: 1,
    })
    expect(decodeCodeAtelier('203')).toEqual({
      moment: 2,
      mecanique: 0,
      difficulte: 3,
    })
    expect(decodeCodeAtelier(' 332 ')).toEqual({
      moment: 3,
      mecanique: 3,
      difficulte: 2,
    })
  })
  it('decodeCodeAtelier refuse ce qui sort de la convention', () => {
    // pas trois chiffres, moment hors 1-3, mécanique inconnue (4..9),
    // codes livrés, hub…
    for (const non of [
      '21-A',
      'HUB',
      '11',
      '1111',
      '141',
      '411',
      '011',
      '1a1',
      '',
    ]) {
      expect(decodeCodeAtelier(non)).toBeNull()
    }
  })
  it('decodeCode21 lit la codification complète « 21XX-MMD »', () => {
    expect(decodeCode21('21AA-111')).toEqual({
      ordre: 1,
      atelier: { moment: 1, mecanique: 1, difficulte: 1 },
    })
    // l'exemple du concepteur, espaces tolérées : B,E = (2-1)×26 + 5 = 31e rang
    expect(decodeCode21('21BE - 121')).toEqual({
      ordre: 31,
      atelier: { moment: 1, mecanique: 2, difficulte: 1 },
    })
    expect(decodeCode21('21az-303')?.ordre).toBe(26) // minuscules acceptées
    expect(decodeCode21('21BA-101')?.ordre).toBe(27)
    for (const non of [
      '21A-111',
      '21AAA-111',
      '21AA-411',
      '21AA-011',
      '111',
      '21-01',
    ]) {
      expect(decodeCode21(non), non).toBeNull()
    }
  })
  it('lettresOrdre est l’inverse du décodage', () => {
    expect(lettresOrdre(1)).toBe('AA')
    expect(lettresOrdre(2)).toBe('AB')
    expect(lettresOrdre(26)).toBe('AZ')
    expect(lettresOrdre(27)).toBe('BA')
    for (const o of [1, 5, 26, 27, 31, 120]) {
      expect(decodeCode21(`21${lettresOrdre(o)}-111`)?.ordre).toBe(o)
    }
  })
  it('decodeCodeAtelier lit aussi les chiffres de la forme complète', () => {
    expect(decodeCodeAtelier('21BE-121')).toEqual({
      moment: 1,
      mecanique: 2,
      difficulte: 1,
    })
  })
  it('numeroTableau lit le numéro d’ordre en tête du nom', () => {
    expect(numeroTableau('12 La chaudière')).toEqual({
      numero: 12,
      lettre: '',
    })
    expect(numeroTableau('12a La chaudière bis')).toEqual({
      numero: 12,
      lettre: 'a',
    })
    expect(numeroTableau(' 3 - Petit gel ')).toEqual({
      numero: 3,
      lettre: '',
    })
    expect(numeroTableau('7B')).toEqual({ numero: 7, lettre: 'b' })
    for (const non of ['La chaudière', 'a12', '']) {
      expect(numeroTableau(non)).toBeNull()
    }
  })
})

describe('levelIO — les décalques de LA SERRE', () => {
  const base = {
    name: 'Serre',
    bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
    spawn: { x: -800, y: 0, n: 60 },
    exit: { minX: 900, minY: -60, maxX: 980, maxY: 60 },
    boxes: [{ minX: 0, minY: -600, maxX: 60, maxY: -400, material: 0 }],
  }

  it('accepte les trois cultures, et les rend telles quelles', () => {
    const { level, rejets } = parseLevel({
      ...base,
      decals: [
        { x: 0, y: 0, w: 400, h: 120, kind: 'serre-ble-nain' },
        { x: 0, y: 200, w: 400, h: 90, kind: 'serre-rampe' },
        { x: 0, y: 400, w: 400, h: 100, kind: 'serre-rampe-a', flip: true },
      ],
    })
    expect(rejets).toEqual([])
    expect(level!.decals!.map((d) => d.kind)).toEqual([
      'serre-ble-nain',
      'serre-rampe',
      'serre-rampe-a',
    ])
    expect(level!.decals![2].flip).toBe(true)
    // et l'aller-retour JSON les conserve
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.decals).toEqual(level!.decals)
  })

  // LES PIÈCES DU HUB : posées par l'admin dans l'éditeur, gardées dans la
  // bibliothèque. Une sorte oubliée dans la liste de la lecture, et la
  // pièce disparaît en silence au premier rechargement du tableau.
  it('relit les cinq pièces du hub sans les écarter', () => {
    const cinq = [
      'hub-eclairage',
      'hub-table-depart',
      'hub-mur-records',
      'hub-bac-sable',
      'hub-distillateur',
    ] as const
    const { level, rejets } = parseLevel({
      ...base,
      decals: cinq.map((kind, i) => ({ x: i * 300, y: 0, w: 240, h: 240, kind })),
    })
    expect(rejets).toEqual([])
    expect(level!.decals!.map((d) => d.kind)).toEqual([...cinq])
    // l'aller-retour JSON (la sauvegarde de l'éditeur) les garde aussi
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.rejets).toEqual([])
    expect(relu.level!.decals).toEqual(level!.decals)
  })

  // LE DRAPEAU DE PANNE est d'exécution (appliqueReparations le pose sur un
  // clone du hub) : ni un fichier, ni la bibliothèque ne doivent le porter —
  // sinon la pièce resterait sombre une fois la station réparée.
  it('le drapeau panne ne s’écrit jamais et ne se relit jamais', () => {
    const brut = parseLevel({
      ...base,
      decals: [{ x: 0, y: 0, w: 240, h: 240, kind: 'hub-distillateur' }],
    }).level!
    // le clone dégradé, tel que appliqueReparations le rend
    const sombre = { ...brut, decals: brut.decals!.map((d) => ({ ...d, panne: true })) }
    // écrit : le fichier ne le porte pas
    const json = serializeLevel(sombre)
    expect(json).not.toContain('panne')
    // relu depuis un fichier qui le porterait quand même (main, vieux poste)
    const { level, rejets } = parseLevel(JSON.parse(JSON.stringify(sombre)))
    expect(rejets).toEqual([])
    expect('panne' in level!.decals![0]).toBe(false)
    // et l'écriture n'a pas touché le tableau en mémoire
    expect(sombre.decals[0].panne).toBe(true)
  })

  it('les pastilles de condensat et la fiole posées main font l’aller-retour', () => {
    const { level, rejets } = parseLevel({
      ...base,
      condensats: [
        { x: 100, y: -200, cl: 12 },
        { x: 500, y: 300, cl: 999 }, // borné à 200
        { x: 800, y: 0 }, // valeur par défaut : 6 cL (le même défaut que le semis)
      ],
      fiole: { x: -400, y: 250 },
    })
    expect(rejets).toEqual([])
    expect(level!.condensats).toEqual([
      { x: 100, y: -200, cl: 12 },
      { x: 500, y: 300, cl: 200 },
      { x: 800, y: 0, cl: 6 },
    ])
    expect(level!.fiole).toEqual({ x: -400, y: 250 })
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.condensats).toEqual(level!.condensats)
    expect(relu.level!.fiole).toEqual(level!.fiole)
    // absents, les champs n'encombrent pas le fichier
    const nu = parseLevel({ ...base })
    expect(JSON.parse(serializeLevel(nu.level!)).condensats).toBeUndefined()
    expect(JSON.parse(serializeLevel(nu.level!)).fiole).toBeUndefined()
  })

  it('le cycle des états du tableau fait l’aller-retour : etats libres, exigences', () => {
    const { level, rejets } = parseLevel({
      ...base,
      etats: 'libres',
      exige: ['glace', 'plasma', 'vapeur'], // la sorte inconnue s'écarte
    })
    expect(rejets).toEqual([])
    expect(level!.etats).toBe('libres')
    expect(level!.exige).toEqual(['glace', 'vapeur'])
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.etats).toBe('libres')
    expect(relu.level!.exige).toEqual(['glace', 'vapeur'])
    // le défaut (cycle, aucune exigence) reste implicite : rien au fichier
    const nu = parseLevel({ ...base, etats: 'cycle' })
    expect(nu.level!.etats).toBeUndefined()
    expect(JSON.parse(serializeLevel(nu.level!)).etats).toBeUndefined()
    expect(JSON.parse(serializeLevel(nu.level!)).exige).toBeUndefined()
  })

  it('le méta posé fait l’aller-retour : plots, banc, marchand, éclats', () => {
    const { level, rejets } = parseLevel({
      ...base,
      plots: [
        // rectangle donné à l'envers : remis à l'endroit
        { minX: 300, minY: -100, maxX: 100, maxY: -300, article: 'gouttes' },
        {
          minX: 0,
          minY: 0,
          maxX: 200,
          maxY: 150,
          article: 'viatique',
          monnaie: 'memoire',
          prix: 5000, // borné à 999
        },
        { minX: 0, minY: 0, maxX: 10, maxY: 10, article: 'perlimpinpin' },
      ],
      bancMemoires: { minX: 500, minY: 400, maxX: 300, maxY: 200 },
      marchand: { x: 40, y: -60 },
      eclats: [
        { x: 10, y: 20, memoire: 4 },
        { x: 30, y: 40 }, // valeur par défaut : 2
        { x: 50, y: 60, memoire: 1000 }, // bornée à 99
      ],
    })
    // l'article inconnu s'écarte : la liste des ids reste fermée
    expect(rejets).toEqual(["plot d'article inconnu écarté (perlimpinpin)"])
    expect(level!.plots).toEqual([
      {
        minX: 100,
        minY: -300,
        maxX: 300,
        maxY: -100,
        article: 'gouttes',
        monnaie: 'condensat',
      },
      {
        minX: 0,
        minY: 0,
        maxX: 200,
        maxY: 150,
        article: 'viatique',
        monnaie: 'memoire',
        prix: 999,
      },
    ])
    expect(level!.bancMemoires).toEqual({
      minX: 300,
      minY: 200,
      maxX: 500,
      maxY: 400,
    })
    expect(level!.marchand).toEqual({ x: 40, y: -60 })
    expect(level!.eclats).toEqual([
      { x: 10, y: 20, memoire: 4 },
      { x: 30, y: 40, memoire: 2 },
      { x: 50, y: 60, memoire: 99 },
    ])
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.plots).toEqual(level!.plots)
    expect(relu.level!.bancMemoires).toEqual(level!.bancMemoires)
    expect(relu.level!.marchand).toEqual(level!.marchand)
    expect(relu.level!.eclats).toEqual(level!.eclats)
    // absents, les champs n'encombrent pas le fichier
    const nu = JSON.parse(serializeLevel(parseLevel({ ...base }).level!))
    expect(nu.plots).toBeUndefined()
    expect(nu.bancMemoires).toBeUndefined()
    expect(nu.marchand).toBeUndefined()
    expect(nu.eclats).toBeUndefined()
  })

  it('les pupitres font l’aller-retour ; un écran inconnu est écarté', () => {
    const { level, rejets } = parseLevel({
      ...base,
      pupitres: [
        // rectangle donné à l'envers : remis à l'endroit
        { minX: 900, minY: 700, maxX: 600, maxY: 400, ecran: 'records' },
        {
          minX: 0,
          minY: 0,
          maxX: 200,
          maxY: 120,
          ecran: 'station',
          titre: '  PLAN DU COMPLEXE  ', // rogné aux deux bouts
        },
        // un titre vide ne s'écrit pas dans le fichier
        { minX: 0, minY: 0, maxX: 10, maxY: 10, ecran: 'reparations', titre: '  ' },
        // l'écran hors catalogue est ÉCARTÉ : un pupitre muet vaut mieux
        // qu'un pupitre qui ouvrirait le mauvais voile
        { minX: 0, minY: 0, maxX: 10, maxY: 10, ecran: 'la-lune' },
      ],
    })
    expect(rejets).toEqual(['pupitre d’écran inconnu écarté (la-lune)'])
    expect(level!.pupitres).toEqual([
      { minX: 600, minY: 400, maxX: 900, maxY: 700, ecran: 'records' },
      {
        minX: 0,
        minY: 0,
        maxX: 200,
        maxY: 120,
        ecran: 'station',
        titre: 'PLAN DU COMPLEXE',
      },
      { minX: 0, minY: 0, maxX: 10, maxY: 10, ecran: 'reparations' },
    ])
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.pupitres).toEqual(level!.pupitres)
    // absent, le champ n'encombre pas le fichier
    const nu = JSON.parse(serializeLevel(parseLevel({ ...base }).level!))
    expect(nu.pupitres).toBeUndefined()
  })

  it('un pupitre posé dans une paroi est signalé au concepteur', () => {
    // muet et sans raison visible, c'est le pire des défauts : rien à
    // l'écran ne dirait pourquoi la console ne s'ouvre pas
    const mur = {
      minX: 1000,
      minY: 1000,
      maxX: 1400,
      maxY: 1400,
      material: 0,
    }
    const dansLeMur = checkLevel({
      ...parseLevel({ ...base, boxes: [mur] }).level!,
      pupitres: [
        { minX: 1100, minY: 1100, maxX: 1300, maxY: 1300, ecran: 'records' },
      ],
    })
    expect(
      dansLeMur.filter((x) => x.message.includes('pupitre')).length,
    ).toBe(1)
    // posé à côté du mur, plus rien à signaler
    const aCote = checkLevel({
      ...parseLevel({ ...base, boxes: [mur] }).level!,
      pupitres: [
        { minX: 1500, minY: 1100, maxX: 1700, maxY: 1300, ecran: 'records' },
      ],
    })
    expect(aCote.filter((x) => x.message.includes('pupitre')).length).toBe(0)
  })

  it('…y compris dans la paroi d’une COQUE, qui n’est posée nulle part', () => {
    // Le vrai piège : un module bâti au kit n'a AUCUNE paroi dans ses
    // boîtes — elles naissent de l'expansion des structures. checkLevel
    // travaille déjà sur le tableau expansé ; si l'on jugeait sur les
    // boîtes du fichier, une console plantée dans un mur de coque passerait
    // inaperçue (et le double appel à niveauExpanse, lui, reposerait les
    // mêmes murs une seconde fois pour rien).
    const coque = {
      ...parseLevel({
        ...base,
        boxes: [],
        coque: 'structures',
        structures: [
          { type: 0, minX: 0, minY: 0, maxX: 1200, maxY: 1200, ep: 100 },
        ],
      }).level!,
    }
    expect(coque.boxes.length).toBe(0) // rien n'est posé : tout est structure
    const dansLaCoque = checkLevel({
      ...coque,
      // le pan ouest de la chambre : x 0..100
      pupitres: [
        { minX: 10, minY: 500, maxX: 90, maxY: 700, ecran: 'records' },
      ],
    })
    expect(
      dansLaCoque.filter((x) => x.message.includes('pupitre')).length,
    ).toBe(1)
    // et au milieu du vide de la même chambre, rien à signaler
    const dansLeVide = checkLevel({
      ...coque,
      pupitres: [
        { minX: 500, minY: 500, maxX: 700, maxY: 700, ecran: 'records' },
      ],
    })
    expect(dansLeVide.filter((x) => x.message.includes('pupitre')).length).toBe(
      0,
    )
  })

  it('les ancres méta font l’aller-retour ; rôle ou station inconnus écartés', () => {
    const { level, rejets } = parseLevel({
      ...base,
      ancres: [
        // rectangle à l'envers : remis à l'endroit
        {
          minX: 300,
          minY: 100,
          maxX: 100,
          maxY: -100,
          role: 'station',
          id: 'distillateur',
        },
        { minX: 0, minY: 0, maxX: 40, maxY: 200, role: 'degat', id: 'bac-sable' },
        { minX: 0, minY: 0, maxX: 100, maxY: 100, role: 'sas-givre', id: 'inutile' },
        { minX: 0, minY: 0, maxX: 10, maxY: 10, role: 'salle-des-fetes' },
        { minX: 0, minY: 0, maxX: 10, maxY: 10, role: 'station', id: 'cafetiere' },
      ],
    })
    expect(rejets).toEqual([
      'ancre méta de rôle inconnu écartée (salle-des-fetes)',
      'ancre de station inconnue écartée (cafetiere)',
    ])
    expect(level!.ancres).toEqual([
      { minX: 100, minY: -100, maxX: 300, maxY: 100, role: 'station', id: 'distillateur' },
      { minX: 0, minY: 0, maxX: 40, maxY: 200, role: 'degat', id: 'bac-sable' },
      // un rôle sans station ne garde pas d'id parasite
      { minX: 0, minY: 0, maxX: 100, maxY: 100, role: 'sas-givre' },
    ])
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.ancres).toEqual(level!.ancres)
    // absentes, elles n'encombrent pas le fichier
    const nu = JSON.parse(serializeLevel(parseLevel({ ...base }).level!))
    expect(nu.ancres).toBeUndefined()
  })

  it('les structures de coque font l’aller-retour ; les défauts ne s’écrivent pas', () => {
    const { level, rejets } = parseLevel({
      ...base,
      coque: 'structures',
      structures: [
        // rectangle à l'envers : remis à l'endroit ; réglages hors bornes : ramenés
        { type: 0, minX: 600, minY: 400, maxX: -600, maxY: -400, ep: 9999, chanfrein: 9 },
        { type: 1, minX: -300, minY: -100, maxX: 300, maxY: 100, axe: 0, bouchon: 5, angle: 30, raccord: false, ouvertures: 3, porte: 320 },
        { type: 7, minX: 0, minY: 0, maxX: 100, maxY: 100 },
        { type: 0, minX: 0, minY: 0, maxX: 60, maxY: 60 }, // sans intérieur
      ],
    })
    expect(rejets).toEqual([
      'structure de sorte inconnue écartée (7)',
      'une structure sans intérieur a été écartée (coque trop épaisse)',
    ])
    expect(level!.structures).toEqual([
      { type: 0, minX: -600, minY: -400, maxX: 600, maxY: 400, ep: 240, chanfrein: 0.5 },
      {
        type: 1,
        minX: -300,
        minY: -100,
        maxX: 300,
        maxY: 100,
        angle: 30,
        axe: 0,
        raccord: false,
        ouvertures: 3,
        porte: 320,
        bouchon: 5,
      },
    ])
    expect(level!.coque).toBe('structures')
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.structures).toEqual(level!.structures)
    expect(relu.level!.coque).toBe('structures')
    // absentes, elles n'encombrent pas le fichier
    const nu = JSON.parse(serializeLevel(parseLevel({ ...base }).level!))
    expect(nu.structures).toBeUndefined()
    expect(nu.coque).toBeUndefined()
  })

  it('le verdict compte les parois des structures dans le budget de blocs', () => {
    // une chambre de plus que le budget : le test suit MAX_BOXES au lieu
    // d'un chiffre en dur, qui s'est déjà retrouvé SOUS le plafond quand
    // celui-ci a monté (96 → 160) — et le test ne testait plus rien
    const chambres = []
    for (let i = 0; i < MAX_BOXES; i++)
      chambres.push({
        type: 0,
        minX: -3000 + (i % 12) * 460,
        minY: -400 + Math.floor(i / 12) * 20,
        maxX: -3000 + (i % 12) * 460 + 440,
        maxY: 400 + Math.floor(i / 12) * 20,
      })
    const { level } = parseLevel({ ...base, structures: chambres })
    const trop = checkLevel(level!).filter((x) => x.message.includes('Trop de blocs'))
    expect(trop.length).toBe(1)
  })

  it('écarte toujours une sorte inconnue — la liste reste fermée', () => {
    const { level, rejets } = parseLevel({
      ...base,
      decals: [
        { x: 0, y: 0, w: 400, h: 120, kind: 'serre-courgettes' },
        { x: 0, y: 0, w: 400, h: 120, kind: 'serre-rampe' },
      ],
    })
    expect(level!.decals!.map((d) => d.kind)).toEqual(['serre-rampe'])
    expect(rejets.length).toBe(1)
  })
})

describe('LE MIROIR SURVIT À L’ENREGISTREMENT', () => {
  // Le miroir était offert dans la palette de l'éditeur, réfléchissait le
  // faisceau et arrêtait le corps — mais son matériau manquait à MATERIALS,
  // la liste que « readBox » consulte pour juger une surface. On en posait
  // un, on ENREGISTRAIT sans la moindre erreur, et il avait disparu à la
  // relecture : le seul endroit qui l'ignorait était celui qui décidait de
  // sa survie.
  const avec = (boxes: unknown[]): ReturnType<typeof parseLevel> =>
    parseLevel({
      name: 'Essai miroir',
      code: '21-TEST',
      bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
      spawn: { x: -800, y: 0, n: 700 },
      exit: { minX: 860, minY: -60, maxX: 940, maxY: 60 },
      boxes,
    })

  it('un miroir rectangulaire traverse l’aller-retour', () => {
    const { level, rejets } = avec([
      { minX: -100, minY: -200, maxX: -60, maxY: 200, material: MAT_MIROIR },
    ])
    expect(rejets).toEqual([])
    expect(level!.boxes).toHaveLength(1)
    expect(level!.boxes[0].material).toBe(MAT_MIROIR)
  })

  it('un COIN en miroir aussi — la forme et le matériau tiennent ensemble', () => {
    // le cas signalé : un coin biseauté, matériau miroir
    const coin = {
      minX: 120,
      minY: -80,
      maxX: 320,
      maxY: 120,
      material: MAT_MIROIR,
      forme: FORME_COIN,
      p0: 2,
    }
    const { level, rejets } = avec([coin])
    expect(rejets).toEqual([])
    expect(level!.boxes).toHaveLength(1)
    expect(level!.boxes[0].material).toBe(MAT_MIROIR)
    expect(level!.boxes[0].forme).toBe(FORME_COIN)
    expect(level!.boxes[0].p0).toBe(2)
    // et il tient un SECOND aller-retour : c'est là que la perte se voyait
    const encore = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(encore.level!.boxes).toEqual(level!.boxes)
  })

  it('une CHASSE fait l’aller-retour — les réglages absents restent absents, le canal 0 ne s’écrit pas', () => {
    const { level, rejets } = parseLevel({
      name: 'Essai chasse',
      code: '21-TEST',
      bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
      spawn: { x: -800, y: 0, n: 700 },
      exit: { minX: 860, minY: -60, maxX: 940, maxY: 60 },
      boxes: [],
      cibles: [{ x: 0, y: 0, r: 26, canal: 4 }],
      chasses: [
        { minX: 100, minY: -100, maxX: 0, maxY: 100, angle: 90 }, // bornes à l'envers : remises d'aplomb
        { minX: 200, minY: -100, maxX: 400, maxY: 100, angle: -45, allure: 300, canal: 4, regle: 'et', duree: 1.5 },
        { minX: 500, minY: -100, maxX: 600, maxY: 100, angle: 0, canal: 0 },
        { minX: 700, minY: -100, maxX: 800, maxY: 100, angle: 0, canal: -3 },
        { minX: 900, minY: 0, maxX: 900, maxY: 100, angle: 0 }, // taille nulle : écartée
      ],
    })
    expect(rejets).toEqual(['une chasse a été écartée (taille nulle)'])
    expect(level!.chasses).toEqual([
      { minX: 0, minY: -100, maxX: 100, maxY: 100, angle: 90 },
      { minX: 200, minY: -100, maxX: 400, maxY: 100, angle: -45, allure: 300, canal: 4, regle: 'et', duree: 1.5 },
      { minX: 500, minY: -100, maxX: 600, maxY: 100, angle: 0 },
      { minX: 700, minY: -100, maxX: 800, maxY: 100, angle: 0, canal: -1 },
    ])
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.chasses).toEqual(level!.chasses)
    // asservie à un canal qu'aucune cible ne porte : une erreur, comme pour une porte
    const verdicts = checkLevel({
      ...level!,
      chasses: [{ minX: 0, minY: 0, maxX: 100, maxY: 100, angle: 0, canal: 9 }],
    })
    expect(verdicts.some((v) => v.niveau === 'erreur' && /chasse.*canal nº 9/.test(v.message))).toBe(true)
  })

  it('le VIDE et la BAIE (ouvertures sur le dehors) font l’aller-retour, forme comprise', () => {
    // le même piège que le miroir : un matériau offert par la palette mais
    // absent de MATERIALS disparaîtrait à la relecture, sans un mot
    const { level, rejets } = avec([
      { minX: -300, minY: -300, maxX: 300, maxY: 300, material: MAT_VIDE, forme: FORME_DISQUE },
      { minX: 400, minY: -100, maxX: 800, maxY: 100, material: MAT_BAIE, angle: 30 },
    ])
    expect(rejets).toEqual([])
    expect(level!.boxes.map((b) => b.material)).toEqual([MAT_VIDE, MAT_BAIE])
    expect(level!.boxes[0].forme).toBe(FORME_DISQUE)
    expect(level!.boxes[1].angle).toBe(30)
    const encore = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(encore.level!.boxes).toEqual(level!.boxes)
  })

  it('le sas reste hors palette : ce n’est pas une surface qu’on trace', () => {
    // MAT_EXIT (3) est absent de MATERIALS et doit le rester — le sas est un
    // champ à part. Ce test garde la distinction entre les deux absences.
    const { level } = avec([
      { minX: 0, minY: 0, maxX: 50, maxY: 50, material: 3 },
      { minX: 60, minY: 0, maxX: 110, maxY: 50, material: MAT_WALL },
    ])
    expect(level!.boxes).toHaveLength(1)
    expect(level!.boxes[0].material).toBe(MAT_WALL)
  })
})

describe('les puits de gravité et l’impulsion de départ font l’aller-retour', () => {
  const base = {
    name: 'Essai puits',
    code: '21-TEST',
    bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
    spawn: { x: -800, y: 0, n: 700 },
    exit: { minX: 860, minY: -60, maxX: 940, maxY: 60 },
    boxes: [],
  }

  it('un puits complet et un puits aux défauts omis relus tels quels ; un rayon nul, une force nulle ou un centre illisible écartés, et dits — chacun pour sa raison', () => {
    const { level, rejets } = parseLevel({
      ...base,
      puits: [
        { x: 0, y: 0, force: 540, rayon: 300, portee: 900 },
        { x: 400.4, y: -100 }, // les défauts vivent dans le code : rien ne s'écrit
        { x: 450, y: 0, sens: -1 }, // une clé inconnue (le sens, retiré : la gravité n'en a pas) : ignorée
        { x: 500, y: 0, rayon: 0 }, // écarté
        { x: 600, y: 0, force: -5 }, // écarté
        { x: 'abc', y: 0 }, // écarté
      ],
    })
    expect(rejets).toEqual(['un puits a été écarté (rayon nul)', 'un puits a été écarté (force nulle)', 'un puits a été écarté (centre illisible)'])
    expect(level!.puits).toEqual([
      { x: 0, y: 0, force: 540, rayon: 300, portee: 900 },
      { x: 400.4, y: -100 },
      { x: 450, y: 0 },
    ])
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.puits).toEqual(level!.puits)
    // sans puits, la clé n'existe pas
    expect(parseLevel(base).level!.puits).toBeUndefined()
    expect(JSON.parse(serializeLevel(parseLevel(base).level!)).puits).toBeUndefined()
  })

  it('l’impulsion de départ : angle et vitesse arrondis, relus tels quels ; une vitesse nulle n’est pas une impulsion', () => {
    const { level, rejets } = parseLevel({ ...base, spawn: { x: -800, y: 0, n: 700, impulsion: { angle: -30.4, vitesse: 350.6 } } })
    expect(rejets).toEqual([])
    expect(level!.spawn.impulsion).toEqual({ angle: -30, vitesse: 351 })
    const relu = parseLevel(JSON.parse(serializeLevel(level!)))
    expect(relu.level!.spawn).toEqual(level!.spawn)
    const nulle = parseLevel({ ...base, spawn: { x: -800, y: 0, n: 700, impulsion: { angle: 10, vitesse: 0 } } })
    expect(nulle.rejets).toEqual(['l’impulsion de départ a été écartée (vitesse nulle)'])
    expect(nulle.level!.spawn.impulsion).toBeUndefined()
    expect(parseLevel(base).level!.spawn.impulsion).toBeUndefined()
  })

  it('la validation : un puits hors cuve est une erreur, l’impulsion trop forte aussi ; un départ au fond d’un cœur sans impulsion, deux cœurs qui se recouvrent et une portée sous le cœur avertissent', () => {
    const lv = parseLevel({ ...base, puits: [{ x: 0, y: 0 }] }).level!
    const propre = checkLevel(lv)
    expect(propre.some((v) => /puits|impulsion/.test(v.message))).toBe(false)
    expect(checkLevel({ ...lv, puits: [{ x: 5000, y: 0 }] }).some((v) => v.niveau === 'erreur' && /puits.*hors de la cuve/.test(v.message))).toBe(true)
    expect(
      checkLevel({ ...lv, spawn: { ...lv.spawn, impulsion: { angle: 0, vitesse: 3001 } } }).some((v) => v.niveau === 'erreur' && /impulsion/.test(v.message)),
    ).toBe(true)
    expect(checkLevel({ ...lv, spawn: { ...lv.spawn, x: 50, y: 0 } }).some((v) => v.niveau === 'avertissement' && /fond d’un puits/.test(v.message))).toBe(true)
    // avec une impulsion, naître dans le cœur est un choix : rien à dire
    expect(checkLevel({ ...lv, spawn: { ...lv.spawn, x: 50, y: 0, impulsion: { angle: 0, vitesse: 300 } } }).some((v) => /fond d’un puits/.test(v.message))).toBe(false)
    expect(
      checkLevel({ ...lv, puits: [{ x: 0, y: 0 }, { x: 400, y: 0 }] }).some((v) => v.niveau === 'avertissement' && /recouvrent/.test(v.message)),
    ).toBe(true)
    expect(checkLevel({ ...lv, puits: [{ x: -400, y: 0 }, { x: 400, y: 0, rayon: 300 }] }).some((v) => /recouvrent/.test(v.message))).toBe(false)
    // une portée plus courte que le cœur : la gravité s'éteint avant la lisière dessinée
    expect(checkLevel({ ...lv, puits: [{ x: 0, y: 0, rayon: 300, portee: 200 }] }).some((v) => v.niveau === 'avertissement' && /portée plus courte/.test(v.message))).toBe(true)
    expect(checkLevel({ ...lv, puits: [{ x: 0, y: 0, rayon: 300, portee: 900 }] }).some((v) => /portée plus courte/.test(v.message))).toBe(false)
  })
})

describe('les mires et les réglages du tableau', () => {
  const base = {
    name: 'Essai mires',
    code: '21-TEST',
    bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
    spawn: { x: -800, y: 0, n: 700 },
    exit: { minX: 860, minY: -60, maxX: 940, maxY: 60 },
    boxes: [],
  }
  it('une mire se relit telle quelle, un rayon ou des points absents prennent le défaut, un centre illisible est écarté et dit', () => {
    const { level, rejets } = parseLevel({
      ...base,
      mires: [
        { x: 100, y: -200, r: 90, points: 5 },
        { x: 300, y: 0 }, // rayon et points par défaut
        { x: 'ici', y: 0 }, // écarté
      ],
    })
    expect(rejets).toEqual(['une mire a été écartée (centre illisible)'])
    expect(level!.mires).toEqual([
      { x: 100, y: -200, r: 90, points: 5 },
      { x: 300, y: 0, r: MIRE_R_DEFAUT, points: MIRE_POINTS_DEFAUT },
    ])
    expect(parseLevel(JSON.parse(serializeLevel(level!))).level!.mires).toEqual(level!.mires)
    expect(JSON.parse(serializeLevel(parseLevel(base).level!)).mires).toBeUndefined()
  })

  it('les réglages : seules les clés du banc, finies, sont relues ; une clé inconnue est écartée et dite ; rien ne s’écrit sans réglage', () => {
    const { level, rejets } = parseLevel({ ...base, reglages: { glaceTir: 0.1, ejectSpeed: 2000, inconnu: 3, thawTime: 'lent' } })
    expect(level!.reglages).toEqual({ glaceTir: 0.1, ejectSpeed: 2000 })
    expect(rejets).toEqual(['un réglage a été écarté (inconnu : inconnu du banc ou illisible)', 'un réglage a été écarté (thawTime : inconnu du banc ou illisible)'])
    expect(parseLevel(JSON.parse(serializeLevel(level!))).level!.reglages).toEqual(level!.reglages)
    expect(JSON.parse(serializeLevel(parseLevel(base).level!)).reglages).toBeUndefined()
  })

  it('la validation : une mire hors cuve est une erreur ; des mires sans le tir de glace avertissent, avec lui rien', () => {
    const lv = parseLevel({ ...base, mires: [{ x: 0, y: 0 }] }).level!
    expect(checkLevel({ ...lv, mires: [{ x: 9000, y: 0, r: 60, points: 1 }] }).some((v) => v.niveau === 'erreur' && /mire.*hors de la cuve/.test(v.message))).toBe(true)
    expect(checkLevel(lv).some((v) => v.niveau === 'avertissement' && /sans le tir de glace/.test(v.message))).toBe(true)
    expect(checkLevel({ ...lv, reglages: { glaceTir: 0.1 } }).some((v) => /sans le tir de glace/.test(v.message))).toBe(false)
  })
})

describe('les cartes imposées par un tableau', () => {
  const base = {
    name: 'Essai cartes',
    code: '21-TEST',
    bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
    spawn: { x: -800, y: 0, n: 700 },
    exit: { minX: 860, minY: -60, maxX: 940, maxY: 60 },
    boxes: [],
  }
  it('des identifiants relus tels quels, sans doublon ni vide ; rien ne s’écrit sans carte', () => {
    const { level } = parseLevel({ ...base, cartes: ['eclateur', 'eclateur', '', 7, 'ballast'] })
    expect(level!.cartes).toEqual(['eclateur', 'ballast'])
    expect(parseLevel(JSON.parse(serializeLevel(level!))).level!.cartes).toEqual(['eclateur', 'ballast'])
    expect(JSON.parse(serializeLevel(parseLevel(base).level!)).cartes).toBeUndefined()
    expect(parseLevel({ ...base, cartes: 'eclateur' }).level!.cartes).toBeUndefined()
  })
  it('la validation : une carte inconnue avertit sans être perdue ; l’Éclateur imposé suffit aux mires ; preset + carte, les parts s’additionnent et c’est dit', () => {
    const lv = parseLevel({ ...base, cartes: ['carte-fantome'] }).level!
    expect(lv.cartes).toEqual(['carte-fantome'])
    expect(checkLevel(lv).some((v) => v.niveau === 'avertissement' && /carte-fantome.*inconnue/.test(v.message))).toBe(true)
    expect(checkLevel({ ...lv, cartes: ['eclateur'] }).some((v) => /inconnue/.test(v.message))).toBe(false)
    const mires = parseLevel({ ...base, mires: [{ x: 0, y: 0 }], cartes: ['eclateur'] }).level!
    expect(checkLevel(mires).some((v) => /sans le tir de glace/.test(v.message))).toBe(false)
    expect(checkLevel(mires).some((v) => /s’additionnent/.test(v.message))).toBe(false)
    const deux = checkLevel({ ...mires, reglages: { glaceTir: 0.1 } })
    expect(deux.some((v) => v.niveau === 'avertissement' && /s’additionnent \(20 %/.test(v.message))).toBe(true)
  })
})

describe('un mini-jeu survit à l’enregistrement', () => {
  it('la salle des cibles se relit avec son mini-jeu, ses mires et ses réglages ; un type inconnu est écarté et dit', () => {
    const lv = tableauCibles()
    const relu = parseLevel(JSON.parse(serializeLevel(lv)))
    expect(relu.rejets).toEqual([])
    expect(relu.level!.minijeu).toEqual(lv.minijeu)
    expect(relu.level!.mires).toEqual(lv.mires)
    expect(relu.level!.reglages).toEqual(lv.reglages)
    expect(relu.level!.puits).toEqual(lv.puits)
    const orbites = parseLevel(JSON.parse(serializeLevel(tableauOrbites())))
    expect(orbites.level!.minijeu?.type).toBe('orbites')
    const faux = parseLevel({ ...JSON.parse(serializeLevel(lv)), minijeu: { type: 'flipper', regles: {} } })
    expect(faux.level!.minijeu).toBeUndefined()
    expect(faux.rejets).toEqual(['le mini-jeu a été écarté (type inconnu)'])
    // une copie publiée AVANT la série (sans serieDelai ni serieMax) : les
    // défauts du code comblent — sans quoi le compte faisait NaN
    const brut = JSON.parse(serializeLevel(lv))
    delete brut.minijeu.regles.serieDelai
    delete brut.minijeu.regles.serieMax
    const ancien = parseLevel(brut).level!
    expect((ancien.minijeu as { regles: { serieMax: number; serieDelai: number } }).regles.serieMax).toBe(3)
    expect((ancien.minijeu as { regles: { serieMax: number; serieDelai: number } }).regles.serieDelai).toBe(2)
    // la validation : des paliers qui ne décroissent pas, une durée trop courte
    expect(checkLevel(lv).some((v) => /paliers|dure moins/.test(v.message))).toBe(false)
    const mal = { ...lv, minijeu: { ...lv.minijeu!, regles: { ...(lv.minijeu as { regles: object }).regles, paliers: [10, 30, 60] as [number, number, number], duree: 3 } } }
    const verdicts = checkLevel(mal as typeof lv)
    expect(verdicts.some((v) => v.niveau === 'erreur' && /paliers/.test(v.message))).toBe(true)
    expect(verdicts.some((v) => v.niveau === 'erreur' && /cinq secondes/.test(v.message))).toBe(true)
  })
})

describe('les coupelles (péages en volume)', () => {
  const base = {
    name: 'Essai coupelles',
    code: '21-TEST',
    bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
    spawn: { x: -800, y: 0, n: 700 },
    exit: { minX: 860, minY: -60, maxX: 940, maxY: 60 },
    boxes: [],
  }
  const porte = { minX: 400, minY: -100, maxX: 440, maxY: 100, canal: 2 }

  it('une coupelle se relit telle quelle ; les absents prennent le défaut, le trait est borné, un centre illisible est écarté et dit', () => {
    const { level, rejets } = parseLevel({
      ...base,
      portes: [porte],
      coupelles: [
        { x: 100, y: -200, r: 80, seuil: 0.25, canal: 2, aspiration: 0.8 },
        { x: 300, y: 0 }, // rayon, trait et canal par défaut, aspiration absente
        { x: 0, y: 300, seuil: 5, canal: -3, aspiration: 4 }, // trait et aspiration plafonnés, canal ramené à 1
        { x: 'ici', y: 0 }, // écarté
      ],
    })
    expect(rejets).toEqual(['une coupelle a été écartée (centre illisible)'])
    expect(level!.coupelles).toEqual([
      { x: 100, y: -200, r: 80, seuil: 0.25, canal: 2, aspiration: 0.8 },
      { x: 300, y: 0, r: COUPELLE_R_DEFAUT, seuil: COUPELLE_SEUIL_DEFAUT, canal: 1 },
      { x: 0, y: 300, r: COUPELLE_R_DEFAUT, seuil: COUPELLE_SEUIL_MAX, canal: 1, aspiration: 1 },
    ])
    expect(parseLevel(JSON.parse(serializeLevel(level!))).level!.coupelles).toEqual(level!.coupelles)
    expect(JSON.parse(serializeLevel(parseLevel(base).level!)).coupelles).toBeUndefined()
  })

  it('une porte peut viser le canal d’une coupelle sans aucune cible laser', () => {
    const { level } = parseLevel({ ...base, portes: [porte], coupelles: [{ x: 0, y: 0, r: 60, seuil: 0.1, canal: 2 }] })
    expect(checkLevel(level!).some((v) => v.niveau === 'erreur' && /canal nº 2/.test(v.message))).toBe(false)
    // sans la coupelle, la même porte vise un canal que personne ne porte
    const { level: seule } = parseLevel({ ...base, portes: [porte] })
    expect(checkLevel(seule!).some((v) => v.niveau === 'erreur' && /canal nº 2/.test(v.message))).toBe(true)
  })

  it('l’éditeur prévient : coupelle hors cuve, sans rien à ouvrir, sur le départ, traits impayables', () => {
    const msgs = (coupelles: unknown[]): string[] =>
      checkLevel(parseLevel({ ...base, portes: [porte], coupelles }).level!).map((v) => v.message)
    expect(msgs([{ x: 5000, y: 0, r: 60, seuil: 0.1, canal: 2 }]).some((m) => /coupelle est hors de la cuve/.test(m))).toBe(true)
    expect(msgs([{ x: 0, y: 0, r: 60, seuil: 0.1, canal: 7 }]).some((m) => /canal nº 7.*pour rien/.test(m))).toBe(true)
    expect(msgs([{ x: -780, y: 0, r: 60, seuil: 0.1, canal: 2 }]).some((m) => /touche le départ/.test(m))).toBe(true)
    // hors de portée de la bouche seule, mais pas de son courant à pleine aspiration
    const loin = { x: -550, y: 0, r: 60, seuil: 0.1, canal: 2 }
    expect(msgs([{ ...loin, aspiration: 0 }]).some((m) => /touche le départ/.test(m))).toBe(false)
    expect(msgs([{ ...loin, aspiration: 1 }]).some((m) => /touche le départ/.test(m))).toBe(true)
    expect(
      msgs([
        { x: 0, y: 0, r: 60, seuil: 0.5, canal: 2 },
        { x: 0, y: 300, r: 60, seuil: 0.5, canal: 2 },
      ]).some((m) => /ensemble 100 % du corps/.test(m)),
    ).toBe(true)
    // une coupelle bien posée ne dit rien
    expect(msgs([{ x: 0, y: 0, r: 60, seuil: 0.1, canal: 2 }]).filter((m) => /coupelle/i.test(m))).toEqual([])
  })
})

describe('les fonctions logiques : récepteurs, règles, état de repos', () => {
  const base = {
    name: 'Essai logique',
    code: '21-TEST',
    bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
    spawn: { x: -800, y: 0, n: 700 },
    exit: { minX: 860, minY: -60, maxX: 940, maxY: 60 },
    boxes: [],
  }

  it('les récepteurs MAINTIEN et BASCULE, la règle OUEX et la porte ouverte au repos se relisent ; l’inconnu retombe au défaut', () => {
    const { level } = parseLevel({
      ...base,
      cibles: [
        { x: 0, y: 0, r: 30, mode: 'maintien', canal: 1 },
        { x: 100, y: 0, r: 30, mode: 'bascule', canal: 1 },
        { x: 200, y: 0, r: 30, mode: 'clignotant', canal: 2 }, // inconnu : TOR
      ],
      portes: [
        { minX: 400, minY: -100, maxX: 440, maxY: 100, canal: 1, regle: 'ouex', repos: 'ouverte' },
        { minX: 500, minY: -100, maxX: 540, maxY: 100, canal: 2, regle: 'peut-etre', repos: 'entrouverte' }, // inconnus : OU, fermée
      ],
      chasses: [{ minX: 0, minY: 200, maxX: 100, maxY: 300, angle: 0, canal: 1, regle: 'ouex' }],
    })
    expect(level!.cibles!.map((c) => c.mode)).toEqual(['maintien', 'bascule', undefined])
    expect(level!.portes![0]).toMatchObject({ regle: 'ouex', repos: 'ouverte' })
    expect(level!.portes![1].regle).toBeUndefined()
    expect(level!.portes![1].repos).toBeUndefined()
    expect(level!.chasses![0].regle).toBe('ouex')
    const relu = parseLevel(JSON.parse(serializeLevel(level!))).level!
    // (un canal égal à la position s'omet à l'écriture : on compare les modes)
    expect(relu.cibles!.map((c) => c.mode)).toEqual(level!.cibles!.map((c) => c.mode))
    expect(relu.portes).toEqual(level!.portes)
    expect(relu.chasses![0].regle).toBe('ouex')
  })

  it('les récepteurs MÉMOIRE et EFFACE se relisent et se réécrivent', () => {
    const { level } = parseLevel({
      ...base,
      cibles: [
        { x: 0, y: 0, r: 30, mode: 'memoire', canal: 4 },
        { x: 100, y: 0, r: 30, mode: 'efface', canal: 4 },
      ],
      portes: [{ minX: 400, minY: -100, maxX: 440, maxY: 100, canal: 4 }],
    })
    expect(level!.cibles!.map((c) => c.mode)).toEqual(['memoire', 'efface'])
    const relu = parseLevel(JSON.parse(serializeLevel(level!))).level!
    expect(relu.cibles).toEqual(level!.cibles)
  })

  it('une EFFACE sans MÉMOIRE sur son canal est signalée ; une porte qui n’a qu’elle n’a pas de source', () => {
    const messages = (cibles: unknown[]) =>
      checkLevel(
        parseLevel({
          ...base,
          lasers: [{ x: -500, y: 0, angle: 0 }],
          cibles,
          portes: [{ minX: 400, minY: -100, maxX: 440, maxY: 100, canal: 4 }],
        }).level!,
      ).map((m) => `${m.niveau} : ${m.message}`)
    const efface = { x: 100, y: 0, r: 30, mode: 'efface', canal: 4 }
    // le montage complet : rien à dire de la mémoire
    const complet = messages([{ x: 0, y: 0, r: 30, mode: 'memoire', canal: 4 }, efface])
    expect(complet.filter((m) => /EFFACE|canal nº 4/.test(m))).toEqual([])
    // l'EFFACE seule : elle n'efface rien, et la porte n'a aucune source
    const seule = messages([efface])
    expect(seule.some((m) => m.startsWith('avertissement') && m.includes('EFFACE'))).toBe(true)
    expect(seule.some((m) => m.startsWith('erreur') && m.includes('canal nº 4'))).toBe(true)
    // une TOR du même numéro n'est pas une mémoire qu'on efface
    const avecTor = messages([{ x: 0, y: 0, r: 30, canal: 4 }, efface])
    expect(avecTor.some((m) => m.includes('EFFACE'))).toBe(true)
    expect(avecTor.some((m) => m.startsWith('erreur') && m.includes('canal nº 4'))).toBe(false)
  })

  it('une porte scénarisée ouverte au repos : l’éditeur prévient que rien ne la fermera', () => {
    const msgs = (repos?: 'ouverte'): string[] =>
      checkLevel(parseLevel({ ...base, portes: [{ minX: 400, minY: -100, maxX: 440, maxY: 100, canal: -1, ...(repos ? { repos } : {}) }] }).level!).map((v) => v.message)
    expect(msgs('ouverte').some((m) => /scénarisée est ouverte au repos/.test(m))).toBe(true)
    expect(msgs().some((m) => /ouverte au repos/.test(m))).toBe(false)
  })
})
