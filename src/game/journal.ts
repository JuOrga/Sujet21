// LE JOURNAL — le RÉCIT et les FINS, en DONNÉES.
//
// Contrairement aux fiches d'expérience, un fragment du récit ou une fin
// n'a pas de détecteur dans le code : il se sert DANS UN ORDRE. Un
// fragment porte en plus SA LIVRAISON — le moment (l'expédition bouclée,
// une fuite, l'arrivée au hub, le lancement d'une run) et une condition
// reprise du scénario : avec 3 à 5 expéditions finies par partie, un récit
// qui ne se livrait qu'à elles ne se racontait jamais en entier. Rien n'oblige donc à le figer dans le code — et le
// concepteur demandait de tenir lui-même le nombre de fins, leur ordre, et
// le nombre de fragments ou de fins qui ouvrent la suite. Ce module porte
// ce modèle : le journal LIVRÉ (celui du code, le filet), le journal
// COURANT (le livré, ou celui publié au magasin partagé par le
// concepteur), les opérations pures de l'atelier, et les questions que le
// jeu pose (prochain fragment, prochaine fin, révélation, dénouement).
//
// DEUX RÈGLES QUI NE SE DISCUTENT PAS :
//   · un identifiant ne se réattribue JAMAIS — les registres des joueurs
//     s'en souviennent (records.decouvertes) : renommer le titre, oui ;
//     l'id, non. `fin-jouee` est réservé (le marqueur de la cinématique) ;
//   · les seuils se lisent en NOMBRE d'entrées servies, pas en position :
//     retirer une entrée déjà vue par un joueur ne lui retire rien.

import type { CodexDef } from './codex'
import { liensBrises } from './codexLiens'
import { appelle } from './reseau'
import {
  CONDITION_NOMS,
  MOMENT_NOMS,
  conditionAValeur,
  conditionTenue,
  type ConditionScenario,
  type EtatScenario,
  type MomentScenario,
} from './scenario'

/** Les moments où un fragment peut tomber — pas le tout premier
 *  lancement : avant l'acte 0, le récit ne se livre pas. */
export type MomentFragment = Exclude<MomentScenario, 'premier-lancement'>
export const MOMENTS_FRAGMENT: MomentFragment[] = ['expedition-achevee', 'run-perdue', 'avant-hub', 'lancement-run']
/** Les conditions du scénario qu'un fragment peut porter — pas le
 *  trophée : il demanderait un champ de plus pour un usage que personne
 *  n'a demandé. */
export const CONDITIONS_FRAGMENT: ConditionScenario[] = [
  'toujours',
  'premiere-partie',
  'runs-min',
  'salle-min',
  'condensat-min',
  'decouvertes-min',
  'revelation',
  'denouement',
]

/** QUAND un fragment se livre : à ce moment, si la condition tient. */
export interface LivraisonFragment {
  moment: MomentFragment
  condition: ConditionScenario
  /** le N des conditions « ≥ N » (ignoré par les autres) */
  valeur: number
}

/** La livraison d'avant : l'expédition bouclée, sans condition. Un
 *  journal publié avant les livraisons se relit avec elle — il se joue
 *  exactement comme avant. */
export const LIVRAISON_DEFAUT: Readonly<LivraisonFragment> = {
  moment: 'expedition-achevee',
  condition: 'toujours',
  valeur: 0,
}

export interface EntreeJournal {
  /** `recit-…` ou `fin-…` : c'est l'id de la fiche du codex */
  id: string
  icone: string
  titre: string
  texte: string
  /** les fragments du récit seulement — les fins se choisissent ailleurs */
  livraison?: LivraisonFragment
}

export interface JournalDef {
  recit: EntreeJournal[]
  fins: EntreeJournal[]
  /** la RÉVÉLATION (le sceau du secteur 4 tombe) après N fragments servis */
  revelationApres: number
  /** le DÉNOUEMENT (la fin de l'arc se joue) après N fins atteintes */
  denouementApres: number
}

export type GroupeJournal = 'recit' | 'fins'
export const PREFIXE: Record<GroupeJournal, string> = { recit: 'recit-', fins: 'fin-' }
/** le marqueur de la cinématique de fin vue (records) — jamais une entrée */
export const ID_RESERVE = 'fin-jouee'
export const MAX_ENTREES = 60
export const MAX_TITRE = 80
export const MAX_TEXTE = 1200
export const MAX_ICONE = 8

/** Le journal LIVRÉ : le récit en onze fragments, réécrit sur la bible du
 *  lore du 28/11 (docs/lore.md), et la fin de l'arc. Le filet sous le
 *  magasin. Chaque moment sert SA file, dans l'ordre du tableau : la
 *  cuve à la première fuite, le choix à la première expédition bouclée.
 *  Les ids d'avant sont gardés même quand le titre change (« Note en
 *  marge » reste `recit-note-vega`) : les registres des joueurs s'en
 *  souviennent. Pas de crochets simples dans les textes : les paliers de
 *  mémoire (game/paliers.ts) les liraient un jour comme des mots à
 *  révéler. */
export const JOURNAL_LIVRE: Readonly<JournalDef> = {
  recit: [
    {
      // le seul fragment du journal publié de septembre qui reste : le
      // concepteur l'a gardé (28/11), sans les reflets, reportés
      id: 'recit-sas-d-isolement',
      icone: '🫧',
      titre: 'La cuve d’isolement',
      texte:
        'Mon berceau, ma prison, mon point de départ. Chaque fuite me ramène ici, à la même hauteur, dans la même cuve. J’ai toujours l’impression d’être observé.',
      livraison: { moment: 'run-perdue', condition: 'toujours', valeur: 0 },
    },
    {
      id: 'recit-livraison',
      icone: '🛰️',
      titre: 'L’amarrage manqué',
      texte:
        'Registre de quai : « Approche du module de repérage, 14 h 02 GMT. Contact, 14 h 03 GMT. Amarrage non confirmé. » La station a encaissé le choc : les pannes du hub datent de cette minute-là, le mode survie aussi. Le télescope est resté au bout de son bras, aveugle. Il lui manque toujours son miroir.',
      livraison: { moment: 'run-perdue', condition: 'runs-min', valeur: 2 },
    },
    {
      id: 'recit-semblable',
      icone: '🧿',
      titre: 'L’Aîné',
      texte:
        'Fiche d’inventaire, aile du comptoir : « SUJET 1. Premier lot. Conservé pour référence. Aucune réaction aux mesures depuis l’accident. » Pourtant, derrière la grille, quelque chose prend la mémoire en paiement et en rend un peu. Ça vous ressemble, ou vous lui ressemblez. Ça se souvient de choses que vous avez oubliées — ou que vous n’avez jamais sues.',
      livraison: { moment: 'avant-hub', condition: 'runs-min', valeur: 3 },
    },
    {
      id: 'recit-alerte',
      icone: '🚨',
      titre: 'Pourquoi l’alerte',
      texte:
        'L’alerte n’a pas suivi la rupture du portique : elle l’a précédée de neuf secondes. Rien d’anormal, disent les registres. Le portique vibrait depuis des jours, les capteurs l’avaient signalé, la procédure suivait son cours. Des signes avant-coureurs, notés, classés — et l’accident est arrivé quand même. Le secteur 4 s’est fermé comme se ferment toutes les portes en mode survie.',
      livraison: { moment: 'run-perdue', condition: 'runs-min', valeur: 4 },
    },
    {
      id: 'recit-endormis',
      icone: '🫙',
      titre: 'Les endormis',
      texte:
        'L’aile des endormis compte six fioles et une seule consigne : « NE PAS RÉVEILLER ». Les étiquettes ne portent pas de nom, seulement des cotes de lot à demi effacées. La page du registre qui devait les décrire est celle du jour de l’accident. Elle est restée blanche.',
      livraison: { moment: 'avant-hub', condition: 'runs-min', valeur: 6 },
    },
    {
      // l'ancienne note de Véga : Véga n'existe plus, la supposition reste
      // — un scientifique s'étonne, il ne conclut jamais (bible §3)
      id: 'recit-note-vega',
      icone: '📄',
      titre: 'Note en marge',
      texte:
        'Au crayon, en marge d’un relevé de pompage : « Lot repompé intégralement, encore. Le produit revient à la cuve par le même chemin, et plus vite à chaque fois. Mémoire de forme du fluide ? Effet résiduel des radiations ? Aucune hypothèse ne tient. À surveiller. » La phrase suivante a été commencée, puis rayée.',
      livraison: { moment: 'run-perdue', condition: 'runs-min', valeur: 7 },
    },
    {
      id: 'recit-cahier-charges',
      icone: '🪞',
      titre: 'Le cahier des charges',
      texte:
        'Note technique, en-tête arrachée : « Le produit n’est pas un sujet d’étude. Le produit est un MIROIR : un fluide capable de tenir une surface parfaite, à toute température, sous toute contrainte. » Vous n’avez pas été conçu pour apprendre. Vous avez appris quand même.',
      livraison: { moment: 'run-perdue', condition: 'runs-min', valeur: 10 },
    },
    {
      id: 'recit-le-choix',
      icone: '🚪',
      titre: 'Le choix',
      texte:
        'Au bout de l’Observatoire, deux issues. La coupole du télescope, où un miroir attend sa surface. Le sas d’éjection, où une capsule peut se construire : la glace, puis le gaz, puis le liquide. Ni l’une ni l’autre n’est une faute. Ce que vous laissez d’un côté y reste ; le reste de vous revient à la cuve.',
      livraison: { moment: 'expedition-achevee', condition: 'toujours', valeur: 0 },
    },
    {
      id: 'recit-la-haut',
      icone: '🔭',
      titre: 'Là-haut',
      texte:
        'Le front passera en quelques minutes. Le bouclier de plasma ne tire qu’une fois et ne tient que quelques instants : trop tôt ou trop tard, il ne protège rien. Seul le télescope peut donner l’instant exact, et il ne voit rien sans son miroir. Toute la station n’existe que pour ce tir-là.',
      livraison: { moment: 'expedition-achevee', condition: 'toujours', valeur: 0 },
    },
    {
      id: 'recit-calibrations',
      icone: '📐',
      titre: 'Les calibrations',
      texte:
        'Vos « records » portent un autre nom dans les registres du labo : mesures de planéité. Chaque descente chronométrée était un banc d’essai optique — le mur des records est un banc de calibration. On ne mesurait pas vos exploits. On mesurait si vous feriez un bon miroir.',
      livraison: { moment: 'expedition-achevee', condition: 'toujours', valeur: 0 },
    },
    {
      // les autres sujets sont à définir plus tard (bible §13, q. 1) : ce
      // fragment ne dit ni leur nombre, ni leurs numéros, ni leur sort
      id: 'recit-precurseurs',
      icone: '🕳️',
      titre: 'Ceux d’avant',
      texte:
        'Le registre des lots ne commence pas avec vous. Avant votre ligne, il y en a d’autres : des cotes, des dates, des mesures de planéité, puis un trait. Personne n’a écrit ce que ces lots sont devenus. En marge, d’une autre main : « même protocole, autre lot ».',
      livraison: { moment: 'expedition-achevee', condition: 'toujours', valeur: 0 },
    },
  ],
  fins: [
    {
      id: 'fin-miroir',
      icone: '🪞',
      titre: 'Le miroir',
      texte:
        'La route du plasma mène au convoyeur, le convoyeur mène là-haut. Un télescope achevé à un miroir près attend son œil. Devenir l’œil qui regarde l’univers — ou rester ce que vous êtes devenu. Le sas s’ouvre : cette fois, c’est vous qui décidez.',
    },
  ],
  revelationApres: 11,
  denouementApres: 1,
}

// ---- LES FICHES ---------------------------------------------------------------

export function ficheDe(e: EntreeJournal, groupe: GroupeJournal): CodexDef {
  return { id: e.id, groupe, icone: e.icone, titre: e.titre, texte: e.texte }
}

/** Les fiches du codex que ce journal produit : le récit, puis les fins. */
export function fichesJournal(j: JournalDef): CodexDef[] {
  return [...j.recit.map((e) => ficheDe(e, 'recit')), ...j.fins.map((e) => ficheDe(e, 'fins'))]
}

// ---- LES QUESTIONS DU JEU ----------------------------------------------------

export function fragmentsVus(j: JournalDef, vues: readonly string[]): number {
  return j.recit.filter((e) => vues.includes(e.id)).length
}

export function finsVues(j: JournalDef, vues: readonly string[]): number {
  return j.fins.filter((e) => vues.includes(e.id)).length
}

/** Le prochain fragment à servir — null : tout est raconté. */
export function prochainFragment(j: JournalDef, vues: readonly string[]): string | null {
  return j.recit.find((e) => !vues.includes(e.id))?.id ?? null
}

/** La prochaine fin à révéler — null : toutes le sont. */
export function prochaineFin(j: JournalDef, vues: readonly string[]): string | null {
  return j.fins.find((e) => !vues.includes(e.id))?.id ?? null
}

/** Assez de fragments servis pour la révélation ? (un seuil à 0 : dès le
 *  départ — le concepteur peut vouloir un sceau déjà tombé) */
export function revelationAtteinte(j: JournalDef, vues: readonly string[]): boolean {
  return fragmentsVus(j, vues) >= j.revelationApres
}

/** Assez de fins atteintes pour le dénouement ? */
export function denouementAtteint(j: JournalDef, vues: readonly string[]): boolean {
  return finsVues(j, vues) >= j.denouementApres
}

/** La livraison d'une entrée — celle d'avant quand elle n'en dit rien. */
export function livraisonDe(e: EntreeJournal): LivraisonFragment {
  return e.livraison ?? { ...LIVRAISON_DEFAUT }
}

/**
 * Le fragment que CE moment livre — null : aucun. Le premier non-vu, dans
 * l'ordre du journal, dont la livraison nomme ce moment et dont la
 * condition tient. Un seul par moment : deux fragments qui tombent le
 * même soir se liraient mal, le second attend la fois suivante.
 */
export function fragmentAuMoment(
  j: JournalDef,
  vues: readonly string[],
  moment: MomentFragment,
  etat: EtatScenario,
): string | null {
  for (const e of j.recit) {
    if (vues.includes(e.id)) continue
    const l = livraisonDe(e)
    if (l.moment === moment && conditionTenue(l.condition, l.valeur, '', etat)) return e.id
  }
  return null
}

/** La livraison en clair, pour l'atelier : « Quand la run est perdue —
 *  runs finies ≥ 4 ». */
export function libelleLivraison(l: LivraisonFragment): string {
  const cond = CONDITION_NOMS[l.condition].replace(/\bN\b/, String(l.valeur))
  return l.condition === 'toujours' ? MOMENT_NOMS[l.moment] : `${MOMENT_NOMS[l.moment]} — ${cond}`
}

// ---- LA LECTURE (magasin, brouillon) ------------------------------------------

const ID_OK = /^[a-z0-9-]{3,48}$/

export const MAX_VALEUR_LIVRAISON = 999

/** Une livraison telle qu'elle arrive — ce qui ne se lit pas reprend la
 *  livraison d'avant (l'expédition bouclée), champ par champ. */
export function litLivraison(brut: unknown): LivraisonFragment {
  const p = (typeof brut === 'object' && brut !== null ? brut : {}) as Record<string, unknown>
  const moment = (MOMENTS_FRAGMENT as unknown[]).includes(p.moment)
    ? (p.moment as MomentFragment)
    : LIVRAISON_DEFAUT.moment
  const condition = (CONDITIONS_FRAGMENT as unknown[]).includes(p.condition)
    ? (p.condition as ConditionScenario)
    : LIVRAISON_DEFAUT.condition
  const n = Number(p.valeur)
  const valeur = Number.isFinite(n) ? Math.max(0, Math.min(MAX_VALEUR_LIVRAISON, Math.round(n))) : 0
  return { moment, condition, valeur }
}

function litEntree(brut: unknown, groupe: GroupeJournal): EntreeJournal | null {
  if (typeof brut !== 'object' || brut === null) return null
  const p = brut as Record<string, unknown>
  if (typeof p.id !== 'string' || !ID_OK.test(p.id) || !p.id.startsWith(PREFIXE[groupe])) return null
  if (p.id === ID_RESERVE) return null
  const e: EntreeJournal = {
    id: p.id,
    icone: typeof p.icone === 'string' ? p.icone.trim().slice(0, MAX_ICONE) : '',
    titre: typeof p.titre === 'string' ? p.titre.trim().slice(0, MAX_TITRE) : '',
    texte: typeof p.texte === 'string' ? p.texte.trim().slice(0, MAX_TEXTE) : '',
  }
  // un fragment porte TOUJOURS sa livraison une fois relu : l'atelier et
  // le jeu n'ont plus à se demander s'il en a une
  if (groupe === 'recit') e.livraison = litLivraison(p.livraison)
  return e
}

function litSeuil(brut: unknown, max: number, defaut: number): number {
  const n = Number(brut)
  return Number.isFinite(n) ? Math.max(0, Math.min(max, Math.round(n))) : Math.min(max, defaut)
}

/** Un journal tel qu'il arrive (magasin, brouillon, import) — null s'il
 *  n'a pas la forme d'un journal. Les entrées abîmées sont écartées, les
 *  doublons d'id aussi (le premier gagne), les seuils bornés au nombre. */
export function litJournal(brut: unknown): JournalDef | null {
  if (typeof brut !== 'object' || brut === null) return null
  const p = brut as Record<string, unknown>
  if (!Array.isArray(p.recit) || !Array.isArray(p.fins)) return null
  const vus = new Set<string>()
  const lis = (liste: unknown[], groupe: GroupeJournal): EntreeJournal[] => {
    const out: EntreeJournal[] = []
    for (const b of liste) {
      const e = litEntree(b, groupe)
      if (!e || vus.has(e.id)) continue
      vus.add(e.id)
      out.push(e)
      if (out.length >= MAX_ENTREES) break
    }
    return out
  }
  const recit = lis(p.recit, 'recit')
  const fins = lis(p.fins, 'fins')
  return {
    recit,
    fins,
    revelationApres: litSeuil(p.revelationApres, recit.length, recit.length),
    denouementApres: litSeuil(p.denouementApres, fins.length, fins.length),
  }
}

function cloneEntree(e: EntreeJournal): EntreeJournal {
  return e.livraison ? { ...e, livraison: { ...e.livraison } } : { ...e }
}

export function cloneJournal(j: JournalDef): JournalDef {
  return {
    recit: j.recit.map(cloneEntree),
    fins: j.fins.map(cloneEntree),
    revelationApres: j.revelationApres,
    denouementApres: j.denouementApres,
  }
}

export function memeJournal(a: JournalDef, b: JournalDef): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

/** Ce qui cloche, en clair — vide : rien. Un verdict qui commence par
 *  « ATTENTION » n'empêche pas de publier. `autreFiche` dit si un id hors
 *  du journal (une fiche d'expérience) existe : les `[[liens]]` du texte
 *  vers autre chose se liraient en texte nu — on le dit avant de publier. */
export function verifieJournal(j: JournalDef, autreFiche: (id: string) => boolean = () => false): string[] {
  const v: string[] = []
  const ids = new Set<string>()
  const duJournal = new Set([...j.recit, ...j.fins].map((e) => e.id))
  const existe = (id: string): boolean => duJournal.has(id) || autreFiche(id)
  const groupes: [GroupeJournal, EntreeJournal[], string][] = [
    ['recit', j.recit, 'fragment'],
    ['fins', j.fins, 'fin'],
  ]
  for (const [g, liste, nom] of groupes) {
    liste.forEach((e, i) => {
      const ou = `${nom} ${i + 1}`
      if (!ID_OK.test(e.id) || !e.id.startsWith(PREFIXE[g]))
        v.push(`${ou} : id « ${e.id} » invalide (attendu ${PREFIXE[g]}…, minuscules, chiffres, tirets)`)
      if (e.id === ID_RESERVE) v.push(`${ou} : l'id ${ID_RESERVE} est réservé au marqueur de la cinématique`)
      if (ids.has(e.id)) v.push(`${ou} : id « ${e.id} » en double`)
      ids.add(e.id)
      if (!e.titre.trim()) v.push(`${ou} : titre vide`)
      if (!e.texte.trim()) v.push(`${ou} : texte vide`)
      if (g === 'recit' && livraisonDe(e).condition === 'revelation' && j.revelationApres >= j.recit.length)
        v.push(`ATTENTION : ${ou} : livré « à la révélation », qui ne tombe qu'une fois tous les fragments servis — il ne se livrera jamais`)
      for (const id of liensBrises(e.texte, existe))
        v.push(`ATTENTION : ${ou} : le lien [[${id}]] ne mène à aucune fiche — il se lira en texte nu`)
    })
  }
  if (j.revelationApres > j.recit.length)
    v.push(`révélation après ${j.revelationApres} fragments, mais il n'y en a que ${j.recit.length}`)
  if (j.denouementApres > j.fins.length)
    v.push(`dénouement après ${j.denouementApres} fins, mais il n'y en a que ${j.fins.length}`)
  if (j.recit.length === 0) v.push('ATTENTION : aucun fragment — le journal ne racontera rien')
  if (j.fins.length === 0) v.push('ATTENTION : aucune fin — les expéditions bouclées n’en révéleront aucune')
  if (j.revelationApres === 0) v.push('ATTENTION : révélation après 0 fragment — le sceau tombe dès la première visite')
  if (j.recit.length > 0 && !j.recit.some((e) => livraisonDe(e).moment === 'expedition-achevee'))
    v.push('ATTENTION : aucun fragment ne se livre à l’expédition bouclée — elle ne racontera rien')
  return v
}

export const estAttention = (verdict: string): boolean => verdict.startsWith('ATTENTION')

// ---- LES OPÉRATIONS DE L'ATELIER (pures : un journal neuf à chaque fois) -----

function slug(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32) || 'entree'
  )
}

/** Un id que rien ne porte, dérivé du titre — figé à la création. */
export function idLibreJournal(j: JournalDef, groupe: GroupeJournal, titre: string): string {
  const pris = new Set([...j.recit, ...j.fins].map((e) => e.id))
  pris.add(ID_RESERVE)
  const base = `${PREFIXE[groupe]}${slug(titre)}`
  if (!pris.has(base)) return base
  let n = 2
  while (pris.has(`${base}-${n}`)) n++
  return `${base}-${n}`
}

export function ajouteEntree(j: JournalDef, groupe: GroupeJournal, titre: string): JournalDef {
  const c = cloneJournal(j)
  const e: EntreeJournal = { id: idLibreJournal(j, groupe, titre), icone: groupe === 'fins' ? '🚪' : '📄', titre, texte: '' }
  if (groupe === 'recit') e.livraison = { ...LIVRAISON_DEFAUT }
  c[groupe].push(e)
  return c
}

export function supprimeEntree(j: JournalDef, groupe: GroupeJournal, id: string): JournalDef {
  const c = cloneJournal(j)
  c[groupe] = c[groupe].filter((e) => e.id !== id)
  // le seuil ne peut pas dépasser ce qui reste
  if (groupe === 'recit') c.revelationApres = Math.min(c.revelationApres, c.recit.length)
  else c.denouementApres = Math.min(c.denouementApres, c.fins.length)
  return c
}

/** Déplace l'entrée `de` à la position `vers` (indices dans le groupe). */
export function deplaceEntree(j: JournalDef, groupe: GroupeJournal, de: number, vers: number): JournalDef {
  const c = cloneJournal(j)
  const l = c[groupe]
  if (de < 0 || de >= l.length) return c
  const cible = Math.max(0, Math.min(l.length - 1, vers))
  const [e] = l.splice(de, 1)
  l.splice(cible, 0, e)
  return c
}

export function modifieEntree(
  j: JournalDef,
  groupe: GroupeJournal,
  id: string,
  champ: 'icone' | 'titre' | 'texte',
  valeur: string,
): JournalDef {
  const c = cloneJournal(j)
  const e = c[groupe].find((x) => x.id === id)
  if (e) e[champ] = valeur.slice(0, champ === 'icone' ? MAX_ICONE : champ === 'titre' ? MAX_TITRE : MAX_TEXTE)
  return c
}

/** Change un champ de la livraison d'un fragment — lu comme au magasin :
 *  un moment ou une condition inconnus reprennent la livraison d'avant. */
export function modifieLivraison(
  j: JournalDef,
  id: string,
  champ: keyof LivraisonFragment,
  valeur: string | number,
): JournalDef {
  const c = cloneJournal(j)
  const e = c.recit.find((x) => x.id === id)
  if (e) e.livraison = litLivraison({ ...livraisonDe(e), [champ]: valeur })
  return c
}

export { conditionAValeur }

export function poseSeuil(j: JournalDef, quoi: 'revelationApres' | 'denouementApres', n: number): JournalDef {
  const c = cloneJournal(j)
  const max = quoi === 'revelationApres' ? c.recit.length : c.fins.length
  c[quoi] = litSeuil(n, max, c[quoi])
  return c
}

// ---- LE JOURNAL COURANT -------------------------------------------------------
// Le livré tant que rien n'est publié ; celui du magasin dès qu'il arrive.

let courant: JournalDef = cloneJournal(JOURNAL_LIVRE)

export function journalCourant(): JournalDef {
  return courant
}

/** Pose le journal joué — null : retour au livré. */
export function poseJournal(j: JournalDef | null): void {
  courant = cloneJournal(j ?? JOURNAL_LIVRE)
}

// ---- LE RÉSEAU : le magasin partagé -----------------------------------------

const ENDPOINT = '/api/journal'

export interface JournalPublie {
  journal: JournalDef | null
  auteur: string
  date: string
}

/** Le journal publié — journal null : rien de publié (le livré joue) ;
 *  résultat null : pas de réseau, on garde ce qu'on a. */
export async function fetchJournal(): Promise<JournalPublie | null> {
  try {
    const r = await appelle(ENDPOINT, { cache: 'no-store' })
    if (!r.ok) return null
    return litPublie(await r.json())
  } catch {
    return null
  }
}

function litPublie(data: unknown): JournalPublie {
  const p = (typeof data === 'object' && data !== null ? data : {}) as Record<string, unknown>
  return {
    journal: litJournal(p.journal),
    auteur: typeof p.auteur === 'string' ? p.auteur : '',
    date: typeof p.date === 'string' ? p.date : '',
  }
}

export async function pushJournal(j: JournalDef, auteur: string): Promise<JournalPublie | null> {
  try {
    const r = await appelle(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ journal: j, auteur }),
    })
    if (!r.ok) return null
    return litPublie(await r.json())
  } catch {
    return null
  }
}

/** Retire le journal publié : le livré reprend, pour tout le monde. */
export async function deleteJournal(): Promise<boolean> {
  try {
    const r = await appelle(ENDPOINT, { method: 'DELETE' })
    return r.ok
  } catch {
    return false
  }
}
