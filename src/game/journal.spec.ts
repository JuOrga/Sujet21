import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CODEX_EXPERIENCES, fichesCodex } from './codex'
import type { EtatScenario } from './scenario'
import {
  ID_RESERVE,
  JOURNAL_LIVRE,
  ajouteEntree,
  denouementAtteint,
  deplaceEntree,
  estAttention,
  LIVRAISON_DEFAUT,
  MOMENTS_FRAGMENT,
  CONDITIONS_FRAGMENT,
  fichesJournal,
  finsVues,
  fragmentAuMoment,
  libelleLivraison,
  litLivraison,
  livraisonDe,
  modifieLivraison,
  fragmentsVus,
  idLibreJournal,
  journalCourant,
  litJournal,
  memeJournal,
  modifieEntree,
  poseJournal,
  poseSeuil,
  prochainFragment,
  prochaineFin,
  revelationAtteinte,
  supprimeEntree,
  verifieJournal,
  type JournalDef,
} from './journal'

const ids = (j: JournalDef) => [...j.recit, ...j.fins].map((e) => e.id)
const etat = (runs: number, plus: Partial<EtatScenario> = {}): EtatScenario => ({
  runs,
  salleMax: 0,
  condensat: 0,
  decouvertes: 0,
  revelation: false,
  denouement: false,
  trophee: () => false,
  ...plus,
})

describe('le journal livré', () => {
  it('onze fragments — la cuve ouvre, ceux d’avant ferment — et la fin de l’arc', () => {
    expect(JOURNAL_LIVRE.recit.length).toBe(11)
    expect(JOURNAL_LIVRE.recit[0].id).toBe('recit-sas-d-isolement')
    expect(JOURNAL_LIVRE.recit[10].id).toBe('recit-precurseurs')
    expect(JOURNAL_LIVRE.fins.map((e) => e.id)).toEqual(['fin-miroir'])
    expect(JOURNAL_LIVRE.revelationApres).toBe(11)
    expect(JOURNAL_LIVRE.denouementApres).toBe(1)
  })

  it('les ids sont uniques, préfixés par leur groupe, jamais le marqueur réservé ; tout est écrit', () => {
    expect(new Set(ids(JOURNAL_LIVRE)).size).toBe(ids(JOURNAL_LIVRE).length)
    for (const e of JOURNAL_LIVRE.recit) expect(e.id.startsWith('recit-'), e.id).toBe(true)
    for (const e of JOURNAL_LIVRE.fins) expect(e.id.startsWith('fin-'), e.id).toBe(true)
    expect(ids(JOURNAL_LIVRE).includes(ID_RESERVE)).toBe(false)
    for (const e of [...JOURNAL_LIVRE.recit, ...JOURNAL_LIVRE.fins]) {
      expect(e.titre.length, e.id).toBeGreaterThan(3)
      expect(e.texte.length, e.id).toBeGreaterThan(80) // un vrai jalon, pas un stub
    }
    expect(verifieJournal(JOURNAL_LIVRE)).toEqual([])
  })

  it('les fragments écrits pour le journal publié de septembre sont partis, sauf la cuve', () => {
    // tranché le 28/11 : ce texte-là n'est pas à conserver (la cuve, si)
    for (const id of ['recit-0-l-eveil', 'recit-module-meduse', 'recit-sas-de-sortie'])
      expect(ids(JOURNAL_LIVRE)).not.toContain(id)
    expect(ids(JOURNAL_LIVRE)).toContain('recit-sas-d-isolement')
  })

  it('tient la bible du lore : ni Véga, ni le sujet 12, ni le complot, ni la carrière', () => {
    const tout = JOURNAL_LIVRE.recit.map((e) => `${e.titre} ${e.texte}`).join(' ')
    for (const interdit of [/Véga/, /N\.V\./, /sujets? 1[2-9]/i, /12 à 20/, /en sachant ce qu/, /ce qui doit partir/, /carrières/, /Semblable/, /orbite depuis/, /miroir de rechange/])
      expect(tout, String(interdit)).not.toMatch(interdit)
    // les paliers de mémoire (game/paliers.ts) liront un jour les crochets
    // simples comme des mots à révéler : aucun dans le récit
    expect(tout.replace(/\[\[[^\]]*\]\]/g, '')).not.toMatch(/[[\]]/)
  })

  it('chaque fragment dit quand il se livre ; l’expédition bouclée en garde la majorité des textes clés', () => {
    for (const e of JOURNAL_LIVRE.recit) {
      expect(e.livraison, e.id).toBeDefined()
      expect(MOMENTS_FRAGMENT).toContain(e.livraison!.moment)
      expect(CONDITIONS_FRAGMENT).toContain(e.livraison!.condition)
    }
    expect(JOURNAL_LIVRE.recit.filter((e) => e.livraison!.moment === 'expedition-achevee').length).toBeGreaterThanOrEqual(3)
    expect(JOURNAL_LIVRE.fins.every((e) => e.livraison === undefined)).toBe(true)
  })

  it('se lit tel quel : un journal relu est le même journal', () => {
    expect(litJournal(JSON.parse(JSON.stringify(JOURNAL_LIVRE)))).toEqual(JOURNAL_LIVRE)
  })

  it('produit les fiches du codex, groupe recit puis fins, sans combinaison', () => {
    const f = fichesJournal(JOURNAL_LIVRE)
    expect(f.length).toBe(12)
    expect(f.slice(0, 11).every((d) => d.groupe === 'recit')).toBe(true)
    expect(f[11]).toMatchObject({ id: 'fin-miroir', groupe: 'fins' })
    expect(f.every((d) => d.mat === undefined)).toBe(true)
  })
})

describe('les questions du jeu', () => {
  it('le prochain fragment est le premier non-vu ; un id inconnu ne casse pas l’ordre', () => {
    expect(prochainFragment(JOURNAL_LIVRE, [])).toBe('recit-sas-d-isolement')
    expect(prochainFragment(JOURNAL_LIVRE, ['recit-sas-d-isolement', 'fantome', 'fin-jouee'])).toBe('recit-livraison')
    expect(prochainFragment(JOURNAL_LIVRE, JOURNAL_LIVRE.recit.map((e) => e.id))).toBeNull()
  })

  it('les fins suivent leur propre file, indifférente au récit', () => {
    expect(prochaineFin(JOURNAL_LIVRE, ['recit-livraison'])).toBe('fin-miroir')
    expect(prochaineFin(JOURNAL_LIVRE, ['fin-miroir'])).toBeNull()
  })

  it('révélation et dénouement se comptent en entrées servies, jamais en position', () => {
    const vues = ['recit-le-choix', 'recit-alerte'] // deux fragments, pas les premiers
    expect(fragmentsVus(JOURNAL_LIVRE, vues)).toBe(2)
    expect(revelationAtteinte(JOURNAL_LIVRE, vues)).toBe(false)
    expect(revelationAtteinte(JOURNAL_LIVRE, JOURNAL_LIVRE.recit.map((e) => e.id))).toBe(true)
    expect(finsVues(JOURNAL_LIVRE, ['fin-jouee'])).toBe(0) // le marqueur n'est pas une fin
    expect(denouementAtteint(JOURNAL_LIVRE, [])).toBe(false)
    expect(denouementAtteint(JOURNAL_LIVRE, ['fin-miroir'])).toBe(true)
    // un seuil à 0 : atteint d'emblée
    expect(revelationAtteinte(poseSeuil(JOURNAL_LIVRE, 'revelationApres', 0), [])).toBe(true)
  })
})

describe('la livraison des fragments', () => {
  it('chaque moment sert sa file : la cuve à la première fuite, le choix à la première expédition', () => {
    expect(fragmentAuMoment(JOURNAL_LIVRE, [], 'run-perdue', etat(0))).toBe('recit-sas-d-isolement')
    expect(fragmentAuMoment(JOURNAL_LIVRE, [], 'expedition-achevee', etat(0))).toBe('recit-le-choix')
    // rien n'est livré au hub tant que la condition ne tient pas
    expect(fragmentAuMoment(JOURNAL_LIVRE, [], 'avant-hub', etat(2))).toBeNull()
    expect(fragmentAuMoment(JOURNAL_LIVRE, [], 'avant-hub', etat(3))).toBe('recit-semblable')
    expect(fragmentAuMoment(JOURNAL_LIVRE, [], 'lancement-run', etat(99))).toBeNull()
  })

  it('un fragment dont la condition tient mais qu’un autre précède attend la fois suivante', () => {
    // à la 5e fuite, l'amarrage (≥ 2) et l'alerte (≥ 4) tiennent : l'ordre gagne
    const vues = ['recit-sas-d-isolement']
    expect(fragmentAuMoment(JOURNAL_LIVRE, vues, 'run-perdue', etat(5))).toBe('recit-livraison')
    expect(fragmentAuMoment(JOURNAL_LIVRE, [...vues, 'recit-livraison'], 'run-perdue', etat(5))).toBe('recit-alerte')
    // tout vu : plus rien, à aucun moment
    const tout = JOURNAL_LIVRE.recit.map((e) => e.id)
    for (const m of MOMENTS_FRAGMENT) expect(fragmentAuMoment(JOURNAL_LIVRE, tout, m, etat(99))).toBeNull()
  })

  it('les conditions sont celles du scénario, lues de la même façon', () => {
    const j = modifieLivraison(JOURNAL_LIVRE, 'recit-le-choix', 'condition', 'salle-min')
    const j2 = modifieLivraison(j, 'recit-le-choix', 'valeur', 8)
    expect(fragmentAuMoment(j2, [], 'expedition-achevee', etat(0, { salleMax: 7 }))).toBe('recit-la-haut')
    expect(fragmentAuMoment(j2, [], 'expedition-achevee', etat(0, { salleMax: 8 }))).toBe('recit-le-choix')
    const j3 = modifieLivraison(JOURNAL_LIVRE, 'recit-le-choix', 'condition', 'denouement')
    expect(fragmentAuMoment(j3, [], 'expedition-achevee', etat(0, { denouement: true }))).toBe('recit-le-choix')
  })

  it('un journal publié AVANT les livraisons se relit tout à l’expédition : il se joue comme avant', () => {
    const ancien = litJournal({
      recit: [
        { id: 'recit-a', titre: 'A', texte: 't' },
        { id: 'recit-b', titre: 'B', texte: 't' },
      ],
      fins: [{ id: 'fin-x', titre: 'X', texte: 't' }],
    })!
    expect(ancien.recit.map((e) => e.livraison)).toEqual([LIVRAISON_DEFAUT, LIVRAISON_DEFAUT])
    expect(ancien.fins[0].livraison).toBeUndefined()
    expect(fragmentAuMoment(ancien, [], 'expedition-achevee', etat(0))).toBe('recit-a')
    expect(fragmentAuMoment(ancien, [], 'run-perdue', etat(9))).toBeNull()
  })

  it('une livraison abîmée reprend la livraison d’avant, champ par champ', () => {
    expect(litLivraison(null)).toEqual(LIVRAISON_DEFAUT)
    expect(litLivraison({ moment: 'premier-lancement', condition: 'trophee', valeur: 'x' })).toEqual(LIVRAISON_DEFAUT)
    expect(litLivraison({ moment: 'run-perdue', condition: 'runs-min', valeur: 4.6 })).toEqual({ moment: 'run-perdue', condition: 'runs-min', valeur: 5 })
    expect(litLivraison({ moment: 'avant-hub', valeur: 5000 }).valeur).toBe(999)
    expect(livraisonDe({ id: 'recit-z', icone: '', titre: '', texte: '' })).toEqual(LIVRAISON_DEFAUT)
  })

  it('modifier la livraison ne touche que ce fragment, jamais l’original', () => {
    const j = modifieLivraison(JOURNAL_LIVRE, 'recit-la-haut', 'moment', 'avant-hub')
    expect(j.recit.find((e) => e.id === 'recit-la-haut')!.livraison!.moment).toBe('avant-hub')
    expect(JOURNAL_LIVRE.recit.find((e) => e.id === 'recit-la-haut')!.livraison!.moment).toBe('expedition-achevee')
    expect(modifieLivraison(JOURNAL_LIVRE, 'recit-la-haut', 'moment', 'nulle-part').recit.find((e) => e.id === 'recit-la-haut')!.livraison!.moment).toBe('expedition-achevee')
    expect(ajouteEntree(JOURNAL_LIVRE, 'recit', 'Neuf').recit.at(-1)!.livraison).toEqual(LIVRAISON_DEFAUT)
  })

  it('se dit en clair pour l’atelier', () => {
    expect(libelleLivraison(LIVRAISON_DEFAUT)).toBe('Quand l’expédition est achevée')
    expect(libelleLivraison({ moment: 'run-perdue', condition: 'runs-min', valeur: 4 })).toBe('Quand la run est perdue — runs finies ≥ 4')
  })

  it('la vérification prévient d’un récit que l’expédition ne raconte plus, ou d’un fragment qui ne tombera jamais', () => {
    let j = JOURNAL_LIVRE as JournalDef
    for (const e of JOURNAL_LIVRE.recit) j = modifieLivraison(j, e.id, 'moment', 'run-perdue')
    expect(verifieJournal(j).some((v) => estAttention(v) && v.includes('expédition bouclée'))).toBe(true)
    const k = modifieLivraison(JOURNAL_LIVRE, 'recit-la-haut', 'condition', 'revelation')
    expect(verifieJournal(k).some((v) => estAttention(v) && v.includes('ne se livrera jamais'))).toBe(true)
    expect(verifieJournal(poseSeuil(k, 'revelationApres', 5)).filter((v) => v.includes('ne se livrera jamais'))).toEqual([])
  })

  it('le magasin partagé garde les mêmes moments et conditions que le jeu', () => {
    // sans ces listes côté serveur, publier jetait la livraison : tout
    // retombait à l'expédition bouclée pour tous les joueurs
    const api = readFileSync(new URL('../../api/journal.ts', import.meta.url), 'utf8')
    for (const m of MOMENTS_FRAGMENT) expect(api, m).toContain(`'${m}'`)
    for (const c of CONDITIONS_FRAGMENT) expect(api, c).toContain(`'${c}'`)
    expect(api).toMatch(/e\.livraison = litLivraison\(p\.livraison\)/)
  })
})

describe('la lecture d’un journal reçu', () => {
  it('refuse ce qui n’a pas la forme d’un journal', () => {
    expect(litJournal(null)).toBeNull()
    expect(litJournal({ recit: 'x', fins: [] })).toBeNull()
  })

  it('écarte les entrées abîmées, les doublons, le marqueur réservé, et borne les seuils', () => {
    const j = litJournal({
      recit: [
        { id: 'recit-a', titre: 'A', texte: 't', icone: '📄' },
        { id: 'recit-a', titre: 'A bis', texte: 't' }, // doublon
        { id: 'fin-b', titre: 'mal rangé', texte: 't' }, // préfixe du mauvais groupe
        { id: 'Recit-C', titre: 'majuscule', texte: 't' },
        'pas un objet',
      ],
      fins: [{ id: 'fin-jouee', titre: 'réservé', texte: 't' }, { id: 'fin-ok', titre: 'OK', texte: 't' }],
      revelationApres: 40,
      denouementApres: -3,
    })!
    expect(j.recit.map((e) => e.id)).toEqual(['recit-a'])
    expect(j.fins.map((e) => e.id)).toEqual(['fin-ok'])
    expect(j.revelationApres).toBe(1)
    expect(j.denouementApres).toBe(0)
  })

  it('un seuil absent vaut « tout » ; les textes sont bornés', () => {
    const j = litJournal({ recit: [{ id: 'recit-a', titre: 'x'.repeat(200), texte: 'y'.repeat(5000) }], fins: [] })!
    expect(j.revelationApres).toBe(1)
    expect(j.denouementApres).toBe(0)
    expect(j.recit[0].titre.length).toBe(80)
    expect(j.recit[0].texte.length).toBe(1200)
  })
})

describe('les opérations de l’atelier', () => {
  it('ajouter dérive un id du titre, unique, figé — et ne touche pas l’original', () => {
    const j = ajouteEntree(JOURNAL_LIVRE, 'fins', 'La Fin Évil !')
    expect(j.fins.length).toBe(2)
    expect(j.fins[1].id).toBe('fin-la-fin-evil')
    expect(JOURNAL_LIVRE.fins.length).toBe(1)
    const j2 = ajouteEntree(j, 'fins', 'La fin evil')
    expect(j2.fins[2].id).toBe('fin-la-fin-evil-2')
    expect(idLibreJournal(JOURNAL_LIVRE, 'fins', 'jouee')).toBe('fin-jouee-2') // le marqueur reste réservé
    expect(idLibreJournal(JOURNAL_LIVRE, 'recit', '???')).toBe('recit-entree')
  })

  it('déplacer réordonne dans le groupe, aux bornes près', () => {
    const j = deplaceEntree(JOURNAL_LIVRE, 'recit', 10, 0)
    expect(j.recit[0].id).toBe('recit-precurseurs')
    expect(j.recit[1].id).toBe('recit-sas-d-isolement')
    expect(deplaceEntree(JOURNAL_LIVRE, 'recit', 0, 99).recit[10].id).toBe('recit-sas-d-isolement')
    expect(memeJournal(deplaceEntree(JOURNAL_LIVRE, 'recit', 42, 0), JOURNAL_LIVRE)).toBe(true)
  })

  it('supprimer rabat le seuil sur ce qui reste', () => {
    const j = supprimeEntree(JOURNAL_LIVRE, 'recit', 'recit-alerte')
    expect(j.recit.length).toBe(10)
    expect(j.revelationApres).toBe(10)
    expect(supprimeEntree(JOURNAL_LIVRE, 'fins', 'fin-miroir').denouementApres).toBe(0)
  })

  it('modifier change titre, texte ou icône, jamais l’id', () => {
    const j = modifieEntree(JOURNAL_LIVRE, 'fins', 'fin-miroir', 'titre', 'Le miroir, vraiment')
    expect(j.fins[0]).toMatchObject({ id: 'fin-miroir', titre: 'Le miroir, vraiment' })
    expect(modifieEntree(JOURNAL_LIVRE, 'fins', 'fin-absente', 'titre', 'x')).toEqual(JOURNAL_LIVRE)
  })

  it('poser un seuil le borne au nombre d’entrées', () => {
    expect(poseSeuil(JOURNAL_LIVRE, 'revelationApres', 3).revelationApres).toBe(3)
    expect(poseSeuil(JOURNAL_LIVRE, 'revelationApres', 30).revelationApres).toBe(11)
    expect(poseSeuil(JOURNAL_LIVRE, 'denouementApres', NaN).denouementApres).toBe(1)
  })

  it('vérifier nomme ce qui cloche, et distingue l’attention de l’erreur', () => {
    let j = ajouteEntree(JOURNAL_LIVRE, 'fins', 'Vide')
    expect(verifieJournal(j)).toEqual(['fin 2 : texte vide'])
    j = { ...j, fins: [...j.fins, { ...j.fins[0] }], denouementApres: 9 }
    const v = verifieJournal(j)
    expect(v.some((x) => x.includes('en double'))).toBe(true)
    expect(v.some((x) => x.includes('dénouement après 9'))).toBe(true)
    const vide = litJournal({ recit: [], fins: [] })!
    const a = verifieJournal(vide)
    expect(a.length).toBe(3)
    expect(a.every(estAttention)).toBe(true)
  })
})

describe('le journal courant', () => {
  it('le livré joue tant que rien n’est posé ; poser change les fiches du codex ; null rétablit', () => {
    expect(journalCourant()).toEqual(JOURNAL_LIVRE)
    expect(fichesCodex().length).toBe(CODEX_EXPERIENCES.length + 12)
    poseJournal(ajouteEntree(JOURNAL_LIVRE, 'fins', 'Evil'))
    expect(fichesCodex().length).toBe(CODEX_EXPERIENCES.length + 13)
    expect(fichesCodex().at(-1)!.id).toBe('fin-evil')
    poseJournal(null)
    expect(fichesCodex().length).toBe(CODEX_EXPERIENCES.length + 12)
  })
})
