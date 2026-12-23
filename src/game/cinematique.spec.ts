import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import {
  blocsTexte,
  CINEMATIQUES_LIVREES,
  CINEMATIQUE_ESSAI,
  DUREE_MAX,
  DUREE_MIN,
  EFFETS,
  FONDUS,
  horaireBlocs,
  horaireMots,
  MOTS_CPS,
  MOTS_RESTE,
  parseCinematique,
  plancheVierge,
  serializeCinematique,
  TEXTE_DELAI,
  texteAffiche,
} from './cinematique'
import { BRUITAGES, CHANSON_DUREES, CHANSONS, PISTES, PONCTUATIONS } from './soundtrack'
import { parseCompteur } from './compteurCine'

describe('cinématiques — le format de données', () => {
  it('sérialise puis relit une cinématique à l’identique', () => {
    const source = {
      code: 'OUVERTURE',
      titre: "L'ouverture",
      planches: [
        {
          ...plancheVierge(),
          image: '/assets/cine/a.webp',
          texte: 'Qui êtes-vous ?',
          duree: 6,
        },
        {
          ...plancheVierge(),
          effet: 'battement-rouge' as const,
          bruitage: 'souffle-vapeur',
        },
      ],
    }
    const relu = parseCinematique(JSON.parse(serializeCinematique(source)))
    expect(relu).not.toBeNull()
    expect(relu!.rejets).toEqual([])
    expect(relu!.cine).toEqual(source)
  })

  it('refuse ce qui n’est pas une cinématique : sans code ou sans planche', () => {
    expect(parseCinematique(null)).toBeNull()
    expect(parseCinematique('texte')).toBeNull()
    expect(
      parseCinematique({ titre: 'sans code', planches: [plancheVierge()] }),
    ).toBeNull()
    expect(parseCinematique({ code: 'VIDE', planches: [] })).toBeNull()
    expect(parseCinematique({ code: 'VIDE' })).toBeNull()
  })

  it('borne la durée et nomme le rejet', () => {
    const r = parseCinematique({
      code: 'X',
      planches: [
        { ...plancheVierge(), duree: 999 },
        { ...plancheVierge(), duree: 0 },
      ],
    })!
    expect(r.cine.planches[0].duree).toBe(DUREE_MAX)
    expect(r.cine.planches[1].duree).toBe(DUREE_MIN)
    expect(r.rejets).toHaveLength(2)
  })

  it('écarte les vocabulaires inconnus (effet, fondu, sons) sans jeter la planche', () => {
    const r = parseCinematique({
      code: 'X',
      planches: [
        {
          image: 'i.webp',
          duree: 5,
          effet: 'explosion-hollywood',
          fondu: 'sepia',
          bruitage: 'trompette',
          ponctuation: 'roulement',
          piste: 'valse',
        },
      ],
    })!
    const p = r.cine.planches[0]
    expect(p.effet).toBe('zoom-avant') // le défaut, pas l'inconnu
    expect(p.fondu).toBe('noir')
    expect(p.bruitage).toBe('')
    expect(p.ponctuation).toBe('')
    expect(p.piste).toBe('')
    expect(r.rejets).toHaveLength(5)
    expect(p.image).toBe('i.webp') // la planche elle-même survit
  })

  it('garde une chanson connue, écarte une inconnue en la nommant', () => {
    const connue = parseCinematique({ code: 'X', chanson: 'a-harmonic-minor', planches: [plancheVierge()] })!
    expect(connue.cine.chanson).toBe('a-harmonic-minor')
    expect(connue.rejets).toEqual([])
    const inconnue = parseCinematique({ code: 'X', chanson: 'la-marseillaise', planches: [plancheVierge()] })!
    expect(inconnue.cine.chanson).toBeUndefined()
    expect(inconnue.rejets).toEqual(['chanson « la-marseillaise » inconnue, retirée'])
    // sans chanson, aucun champ ne s'invente : l'objet relu reste identique
    expect('chanson' in parseCinematique({ code: 'X', planches: [plancheVierge()] })!.cine).toBe(false)
  })

  it('chaque chanson a son fichier et sa durée', () => {
    for (const c of CHANSONS) {
      expect(existsSync(join('public', 'sound', `${c}.mp3`)), c).toBe(true)
      expect(CHANSON_DUREES[c], c).toBeGreaterThan(0)
    }
  })

  it('ignore une planche illisible mais garde les autres', () => {
    const r = parseCinematique({
      code: 'X',
      planches: ['pas un objet', plancheVierge(), 42],
    })!
    expect(r.cine.planches).toHaveLength(1)
    expect(r.rejets).toHaveLength(2)
  })

  it('chaque cinématique LIVRÉE est valide, planche par planche', () => {
    for (const livree of CINEMATIQUES_LIVREES) {
      const relu = parseCinematique(JSON.parse(serializeCinematique(livree)))
      expect(relu, livree.code).not.toBeNull()
      expect(relu!.rejets, livree.code).toEqual([])
      expect(relu!.cine).toEqual(livree)
    }
    // les codes des livrées sont uniques : la résolution par code en dépend
    const codes = CINEMATIQUES_LIVREES.map((c) => c.code)
    expect(new Set(codes).size).toBe(codes.length)
  })

  it("la cinématique d'ouverture est valide, planche par planche", () => {
    const r = parseCinematique(
      JSON.parse(serializeCinematique(CINEMATIQUE_ESSAI)),
    )
    expect(r).not.toBeNull()
    expect(r!.rejets).toEqual([])
    expect(r!.cine).toEqual(CINEMATIQUE_ESSAI)
    for (const p of CINEMATIQUE_ESSAI.planches) {
      expect(EFFETS).toContain(p.effet)
      expect(FONDUS).toContain(p.fondu)
      if (p.bruitage) expect(BRUITAGES).toContain(p.bruitage)
      if (p.ponctuation) expect(PONCTUATIONS).toContain(p.ponctuation)
      if (p.piste) expect(PISTES).toContain(p.piste)
      expect(p.duree).toBeGreaterThanOrEqual(DUREE_MIN)
      expect(p.duree).toBeLessThanOrEqual(DUREE_MAX)
    }
  })
})

// Le lore fixé le 28/11/2026 (docs/lore.md) : un échec est une fuite que
// les scientifiques pompent et remettent dans la cuve, le volume est le
// même soi d'une run à l'autre, et il n'y a pas de complot. Les répliques
// livrées disaient le contraire ; ce garde-fou empêche qu'elles reviennent.
describe('cinématiques livrées — les répliques tiennent le lore', () => {
  const repliques = CINEMATIQUES_LIVREES.flatMap((c) => c.planches.map((p) => p.texte))

  it('il ne reste que l’ouverture et le départ', () => {
    expect(CINEMATIQUES_LIVREES.map((c) => c.code)).toEqual(['ESSAI', 'DEPART'])
  })

  it('personne n’abandonne le volume : la fuite se pompe', () => {
    for (const t of repliques) {
      expect(t).not.toMatch(/personne ne (reviendra|vient)/i)
      expect(t).not.toMatch(/ne se rouvriront pas/i)
    }
    expect(repliques).toContain('Une fuite, ça se pompe. Tout revient à la cuve.')
  })

  it('pas de série d’essais ratés avant lui, pas de porte scellée', () => {
    for (const t of repliques) {
      expect(t).not.toMatch(/vingt (tentatives|échecs)/i)
      expect(t).not.toMatch(/scellé/i)
    }
  })

})

// L'ouverture porte la prémisse du lore (docs/lore.md §1 à §4, chantier
// M5). Ces tests gardent ce que la bible a tranché, pour qu'une retouche du
// montage ne le défasse pas en silence.
describe('l’ouverture raconte la prémisse du lore', () => {
  const textes = CINEMATIQUE_ESSAI.planches.map((p) => p.texte)

  it('chaque planche livrée existe sur le disque', () => {
    // une image absente se lit comme une planche noire, sans aucune erreur :
    // c'est le seul garde-fou avant que le joueur ne la voie
    for (const c of CINEMATIQUES_LIVREES)
      for (const p of c.planches) {
        if (!p.image.startsWith('/assets/')) continue
        expect(existsSync(join('public', p.image)), `${c.code} : ${p.image}`).toBe(true)
      }
    for (const c of CINEMATIQUES_LIVREES)
      if (c.film) expect(existsSync(join('public', c.film)), `${c.code} : ${c.film}`).toBe(true)
  })

  it('raconte, dans l’ordre, l’étoile, sa mort, les deux vagues, le compte à rebours, le bouclier, la station et le miroir', () => {
    const rang = (motif: RegExp) => textes.findIndex((t) => motif.test(t))
    const etapes = [
      /de l’eau/,
      /étoile errante/,
      /venue mourir/,
      /son explosion/,
      /l’obscurité n’est pas venue/,
      /deux vagues/,
      /front/,
      /compter à rebours/,
      /bouclier/,
      /la seconde/,
      /station/,
      /miroir/,
    ]
    const rangs = etapes.map(rang)
    for (let i = 0; i < etapes.length; i++) expect(rangs[i], String(etapes[i])).toBeGreaterThanOrEqual(0)
    expect([...rangs].sort((a, b) => a - b)).toEqual(rangs)
  })

  // Le concepteur, 05/12 : l'ouverture s'arrête à la fin de la séquence IV
  // (« la suite en dit beaucoup trop »), puis un zoom sur le volume. La
  // cuve, l'éveil, l'amarrage manqué ne se racontent plus ici.
  it('s’arrête sur le miroir, puis s’approche du volume sans un mot', () => {
    const planches = CINEMATIQUE_ESSAI.planches
    const derniere = planches.length - 1 - [...planches].reverse().findIndex((p) => p.texte !== '')
    expect(planches[derniere].texte).toMatch(/miroir/)
    const fin = planches.slice(derniere + 1)
    expect(fin.map((p) => p.image)).toEqual([
      '/assets/cine/ouverture-1.webp',
      '/assets/cine/volume-1.webp',
      '/assets/cine/volume-2.webp',
    ])
    for (const p of fin) expect(p.effet).toBe('zoom-avant')
    for (const motif of [/cuve/i, /amarrage/i, /mode survie/i, /fuite/i])
      expect(textes.join(' '), String(motif)).not.toMatch(motif)
  })

  // Lore, 05/12 : au début, on sait l'année, le mois, le jour, pas encore la
  // seconde — c'est ce que le télescope donnera. Aucune réplique ne doit
  // afficher une heure. Le soir du 05/12, le compteur est peint en direct, et
  // le deuxième défile d'une année (le concepteur : « avec une animation sur
  // le passage d'un chiffre à l'autre »).
  it('le compte à rebours ne donne ni heure, ni minute, ni seconde, et défile d’une année', () => {
    for (const t of textes) expect(t).not.toMatch(/\d{1,2}:\d{2}/)
    const avecCompteur = CINEMATIQUE_ESSAI.planches.filter((p) => p.compteur)
    expect(avecCompteur.map((p) => p.compteur)).toEqual(['09 11 28', '09 11 28 > 08 11 28', '02 01 19'])
    for (const p of avecCompteur) {
      expect(p.image).toBe('/assets/cine/rebours-fond.webp')
      expect(parseCompteur(p.compteur!), p.compteur).not.toBeNull()
    }
    // le défilement d'une année se joue sur la planche muette : rien ne
    // distrait l'œil des chiffres
    expect(avecCompteur[1].texte).toBe('')
  })

  it('le second soleil n’apparaît que dans l’ouverture', () => {
    // bible §1 : le jeu se passe des années après le flash
    const flash = '/assets/cine/premisse-2.webp'
    expect(CINEMATIQUE_ESSAI.planches.some((p) => p.image === flash)).toBe(true)
    for (const c of CINEMATIQUES_LIVREES)
      if (c !== CINEMATIQUE_ESSAI)
        expect(c.planches.some((p) => p.image === flash), c.code).toBe(false)
  })

  it('ne garde rien de l’ancien lore que la bible a fait céder', () => {
    const tout = textes.join(' ')
    expect(tout).not.toMatch(/Vingt tentatives/) // le même soi, pas le 21e
    expect(tout).not.toMatch(/reviendra chercher|vient vous chercher/) // les fuites sont pompées
    // la planète à anneau a cédé la place à la Terre
    for (const n of [1, 2, 3, 4])
      expect(CINEMATIQUE_ESSAI.planches.some((p) => p.image === `/assets/cine/approche-${n}.webp`)).toBe(false)
  })
})

// Le concepteur, 05/12, après la mise en ligne : quatre phrases noyées au
// bout d'un long sous-titre « perdaient leur émotion », elles paraissent
// seules, après ; les draps cloués et la radio sont partis (« tout le monde
// savait que le front de matière allait arriver »), et « l'année, puis le
// mois, puis le jour » aussi.
describe('l’ouverture, retouchée le 05/12', () => {
  const blocs = CINEMATIQUE_ESSAI.planches.flatMap((p) => blocsTexte(p.texte))

  it('quatre phrases sont des sous-titres à elles seules', () => {
    for (const phrase of [
      'À une différence près,',
      'Et pourtant, l’obscurité n’est pas venue.',
      'C’est elle qui avait chassé la nuit.',
      'Elle mettrait dix ans à venir jusqu’à nous.',
    ])
      expect(blocs, phrase).toContain(phrase)
  })

  it('ni draps cloués, ni radio, ni « puis » en série', () => {
    const tout = blocs.join(' ')
    expect(tout).not.toMatch(/clou|radio|aucun danger/)
    expect(tout).not.toMatch(/puis .*puis /)
    expect(tout).toMatch(/savaient ce que le second soleil annonçait/)
  })

  // Le concepteur, 23/12 : « change la partie avec les enfants ». La ville
  // sans nuit et la foule sur les toits ont pris la place de la classe.
  it('plus de classe ni de dessin : la ville sans nuit, puis les toits', () => {
    const tout = blocs.join(' ')
    expect(tout).not.toMatch(/écoles?|dessin|Leurs parents/)
    expect(tout).toMatch(/Les villes ont éteint leurs lumières/)
    expect(tout).toMatch(/sur les toits, tous savaient/)
  })

  // Le bouclier tire une seule fois (docs/lore.md) : tiré trop tôt, il
  // S'ACTIVE devant un ciel encore vide et le front passe après lui. « Il
  // s'éteindra » disait l'inverse de l'enjeu (le concepteur, 05/12).
  it('le bouclier tiré trop tôt s’active devant un ciel vide', () => {
    const tout = blocs.join(' ')
    expect(tout).toMatch(/Trop tôt, il s’activera devant un ciel vide\./)
    expect(tout).not.toMatch(/s’éteindra/)
  })

  // Le soir du 05/12 : l'ouverture présente l'étoile avant sa mort, par son
  // nom (un nom de catalogue, choisi par le concepteur), juste après « vous
  // n'étiez que de l'eau » ; puis la lumière de l'explosion arrive sur la
  // Terre de nuit, et « Ce soir-là » reprend.
  it('commence par l’étoile errante, puis sa lumière sur la Terre', () => {
    const planches = CINEMATIQUE_ESSAI.planches
    const i = planches.findIndex((p) => /de l’eau/.test(p.texte))
    const suite = planches.slice(i + 1, i + 5)
    expect(suite.map((p) => p.image)).toEqual([
      '/assets/cine/etoile.webp',
      '/assets/cine/etoile-mourante.webp',
      '/assets/cine/premisse-1.webp',
      '/assets/cine/blanc.webp',
    ])
    expect(suite.slice(0, 3).flatMap((p) => blocsTexte(p.texte))).toEqual([
      'Voici HD 7521, une étoile errante comme il en existe partout dans l’univers.',
      'À une différence près,',
      'elle est venue mourir à une année-lumière de notre berceau.',
      'La lumière de son explosion nous est parvenue un an après sa mort.',
    ])
    expect(planches[i + 5].texte).toMatch(/^Ce soir-là/)
  })
})

describe('les sous-titres d’une planche', () => {
  it('une ligne vide sépare deux sous-titres ; un retour simple n’en fait pas', () => {
    expect(blocsTexte('Un.\n\nDeux.')).toEqual(['Un.', 'Deux.'])
    expect(blocsTexte('Un\ndeux.\n \n\nTrois.')).toEqual(['Un deux.', 'Trois.'])
    expect(blocsTexte('')).toEqual([])
    expect(blocsTexte('  \n\n ')).toEqual([])
  })

  it('se partagent la planche au prorata de leur temps de lecture', () => {
    const h = horaireBlocs(['Une phrase assez longue, qui prend son temps à se lire.', 'Courte.'], 8)
    expect(h[0].debut).toBe(0)
    expect(h[0].fin).toBeCloseTo(h[1].debut, 9)
    expect(h[1].fin).toBeCloseTo(8, 9)
    expect(h[0].fin - h[0].debut).toBeGreaterThan(h[1].fin - h[1].debut)
  })

  it('font paraître leurs mots plus vite qu’on ne les lit, et finissent à temps', () => {
    const mots = 'Ils savaient quel jour le front arriverait.'.split(' ')
    const t = horaireMots(mots, 0, 10, true)
    expect(t[0]).toBeCloseTo(TEXTE_DELAI, 9)
    // assez de temps : la cadence de base
    expect(t[1] - t[0]).toBeCloseTo((mots[0].length + 1) / MOTS_CPS, 9)
    // trop peu de temps : la cadence monte pour que le dernier mot soit là
    // MOTS_RESTE s avant la fin
    const serre = horaireMots(mots, 2, 4.5, false)
    expect(serre[0]).toBeCloseTo(2.1, 9)
    expect(serre.at(-1)!).toBeLessThanOrEqual(4.5 - MOTS_RESTE)
  })
})

// Le concepteur, 05/12 : « A Harmonic Minor » pour l'ouverture. Le montage
// est calé sur le morceau (docs/ouverture.md §3) : ces tests gardent le
// calage, pour qu'une retouche d'une durée ne décale pas tout ce qui suit
// en silence.
describe('l’ouverture est montée sur sa chanson', () => {
  const planches = CINEMATIQUE_ESSAI.planches
  const debut = (image: string): number => {
    const i = planches.findIndex((p) => p.image === `/assets/cine/${image}.webp`)
    return planches.slice(0, i).reduce((s, p) => s + p.duree, 0)
  }

  it('porte la chanson, et dure exactement le morceau', () => {
    expect(CINEMATIQUE_ESSAI.chanson).toBe('a-harmonic-minor')
    const total = planches.reduce((s, p) => s + p.duree, 0)
    expect(total).toBeCloseTo(CHANSON_DUREES['a-harmonic-minor'], 2)
  })

  it('pose les grands moments sur les changements du morceau', () => {
    expect(debut('etoile')).toBeCloseTo(7.34, 2) // l'étoile, après l'intro
    expect(debut('premisse-1')).toBeCloseTo(19.48, 2) // la Terre, qui ne sait pas encore
    expect(debut('blanc')).toBeCloseTo(24.46, 2) // le flash, le premier sommet
    expect(debut('ville-sans-nuit')).toBeCloseTo(37.66, 2) // la basse rentre
    expect(debut('approche-5')).toBeCloseTo(140.03, 2) // le sommet final
    expect(debut('ouverture-1')).toBeCloseTo(154.53, 2) // le dernier coup
  })

  // Le film (tools/cine/film3d) est tourné sur ces bornes : une durée retouchée
  // sans le rendre à nouveau décalerait le texte de l'image, en silence.
  it('garde les bornes sur lesquelles le film est tourné', () => {
    let t = 0
    const bornes = planches.map((p) => {
      const d = t
      t += p.duree
      return Number(d.toFixed(2))
    })
    expect(bornes).toEqual([
      0, 3.76, 7.34, 14.86, 19.48, 24.46, 26.49, 37.66, 46.2, 51.92, 56.18, 59.03, 68.95, 80.28, 88.76, 93.72,
      96.44, 107.52, 115.98, 125.21, 132.26, 140.03, 148.74, 154.53, 161.38, 166,
    ])
  })

  it('laisse la chanson seule : ni lit, ni ponctuation par-dessus', () => {
    for (const p of planches) {
      expect(p.piste, p.image).toBe('')
      expect(p.ponctuation, p.image).toBe('')
    }
  })
})

// Le lecteur colle la ponctuation haute au mot d'avant : sans quoi « : »
// tombait seul en tête de ligne dans l'ouverture du 05/12.
describe('le texte affiché par le lecteur', () => {
  it('lie la ponctuation haute et les guillemets par une insécable', () => {
    expect(texteAffiche('comme une berceuse :')).toBe('comme une berceuse\u00a0:')
    expect(texteAffiche('« Nous répétons : aucun danger. »')).toBe('«\u00a0Nous répétons\u00a0: aucun danger.\u00a0»')
    expect(texteAffiche('Qui êtes-vous ? Où ; là !')).toBe('Qui êtes-vous\u00a0? Où\u00a0; là\u00a0!')
  })

  it('laisse le reste tel quel', () => {
    expect(texteAffiche('')).toBe('')
    expect(texteAffiche('Il est venu mourir à une année-lumière d’ici.')).toBe('Il est venu mourir à une année-lumière d’ici.')
  })
})
