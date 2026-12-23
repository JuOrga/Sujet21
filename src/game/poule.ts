// Le POOL de salles : à chaque rang de la run (les deux lettres du code
// « 21XX-MMD »), plusieurs tableaux peuvent coexister — en fin de salle,
// après la récompense, le jeu en PROPOSE DEUX au choix. La sélection est
// automatique, sur les critères du code :
//   · le MOMENT le plus proche de la phase réelle de la run d'abord ;
//   · puis la DIVERSITÉ : deux mécaniques différentes si possible,
//     sinon l'écart de difficulté le plus parlant.

import type { LevelDef } from './level'
import {
  decodeCode21,
  decodeCodeAtelier,
  type Code21,
  type CodeAtelier,
} from './levelIO'

/** L'IDENTITÉ D'UNE SALLE dans le registre d'une descente : son NOM. Le code
 *  range les salles par trigramme et ne les distingue plus : L'ancrage, Le
 *  sas et Le sablier portent tous « 101 », jouer l'une écartait les deux
 *  autres de toute la descente. À l'inverse, L'ancrage existe sous trois
 *  codes (« 21AC-100 », « 101 », « 21-03 ») et pouvait revenir trois fois
 *  dans la même descente (relevé du 23/12). */
export function cleSalle(lv: { code: string; name: string }): string {
  return lv.name.trim() || lv.code
}

/** La salle est-elle au registre ? Le code compte encore : c'est ce que
 *  gardaient les descentes sauvegardées avant l'identité par le nom. */
export function dejaVue(lv: { code: string; name: string }, vues: ReadonlySet<string>): boolean {
  return vues.has(cleSalle(lv)) || vues.has(lv.code)
}

/** LA SALLE QU'UN CHOIX DÉSIGNE dans la séquence : la même salle d'abord ; à
 *  défaut (renommée entre la porte et le sas), la première de son code. */
export function indexDeSalle(niveaux: readonly LevelDef[], elue: LevelDef): number {
  const i = niveaux.findIndex((lv) => lv.code === elue.code && lv.name === elue.name)
  return i >= 0 ? i : niveaux.findIndex((lv) => lv.code === elue.code)
}

/** UNE SALLE GÉNÉRÉE HORS DE LA RÈGLE DU BIOME cède sa porte à une salle
 *  écrite qui la respecte. Le générateur ne connaît pas les rangées : sa
 *  leçon « eau » pose toujours une membrane, que la rangée du milieu exclut.
 *  Quand la pioche n'a plus rien, la générée reste : la voie ne meurt pas. */
export function conformeOuEcrite(
  generee: LevelDef,
  conforme: (lv: LevelDef) => boolean,
  pioche: () => LevelDef | null,
): LevelDef {
  return conforme(generee) ? generee : (pioche() ?? generee)
}

/** La salle tient-elle LA RAMPE du rang visé ? Son cahier se lit, et son
 *  moment est celui du plan. Une salle de fin n'a pas à remplacer une salle
 *  générée au début de la descente, même éligible au biome. */
export function tientLaRampe(lv: LevelDef, vise: CodeAtelier): boolean {
  return decodeCodeAtelier(lv.code)?.moment === vise.moment
}

/** La salle arrive-t-elle TROP TÔT ? Son cahier la range dans un moment plus
 *  tardif que le rang visé. Une salle sans cahier n'est pas jugée : rien ne
 *  dit à quel moment elle appartient. */
export function vientTropTot(lv: LevelDef, vise: CodeAtelier): boolean {
  const cahier = decodeCodeAtelier(lv.code)
  return cahier !== null && cahier.moment > vise.moment
}

/** La phase de la run (1 début · 2 milieu · 3 fin) au rang donné. */
export function phaseRun(rang: number, total: number): 1 | 2 | 3 {
  const t = Math.max(1, total)
  const p = 1 + Math.min(2, Math.floor(((rang - 1) / t) * 3))
  return p as 1 | 2 | 3
}

/** Les candidats du POOL au rang donné : tous les tableaux dont le code
 * « 21XX-MMD » porte cet ordre. */
export function candidatsAuRang(niveaux: LevelDef[], rang: number): LevelDef[] {
  return niveaux.filter((lv) => decodeCode21(lv.code)?.ordre === rang)
}

/** Les DEUX propositions de fin de salle — ou [] si le pool du rang n'a pas
 * au moins deux tableaux (l'enchaînement reste alors linéaire). */
export function propositionsSalles(
  niveaux: LevelDef[],
  rang: number,
  totalRun: number,
  exclus: ReadonlySet<string> = new Set(),
): LevelDef[] {
  // un tableau déjà joué de la run ne se repropose pas, même s'il porte
  // l'ordre du rang : depuis que la voie pioche, un saut arrière peut
  // ramener la séquence sur un rang déjà traversé
  const cands = candidatsAuRang(niveaux, rang).filter((lv) => !dejaVue(lv, exclus))
  if (cands.length < 2) return []
  const phase = phaseRun(rang, totalRun)
  const code = (lv: LevelDef): Code21 => decodeCode21(lv.code)!
  // moment le plus proche de la phase d'abord ; difficulté douce ensuite
  const tri = [...cands].sort((a, b) => {
    const da = Math.abs(code(a).atelier.moment - phase)
    const db = Math.abs(code(b).atelier.moment - phase)
    if (da !== db) return da - db
    return code(a).atelier.difficulte - code(b).atelier.difficulte
  })
  const premier = tri[0]
  const a1 = code(premier).atelier
  const reste = tri.slice(1)
  // la DIVERSITÉ fait le choix intéressant : une mécanique différente si le
  // pool en offre une — sinon l'écart de difficulté le plus grand
  const second =
    reste.find((lv) => code(lv).atelier.mecanique !== a1.mecanique) ??
    [...reste].sort(
      (a, b) =>
        Math.abs(code(b).atelier.difficulte - a1.difficulte) -
        Math.abs(code(a).atelier.difficulte - a1.difficulte),
    )[0]
  return [premier, second]
}

// ---- LA PIOCHE DU POOL : le trigramme, pas le rang ------------------------
// L'ORDRE N'EST PLUS L'ORDRE. Jusqu'ici la descente prenait le tableau écrit
// à la POSITION suivante de la bibliothèque (`seq[levelIndex + 1]`) : deux
// runs enchaînaient donc les mêmes tableaux dans le même ordre, et les deux
// lettres du code « 21XX » figeaient un rang unique. Le pool devient une
// vraie pioche : à chaque rang, le plan dit ce qu'il VEUT (moment ·
// mécanique · difficulté — le trigramme « 111 », « 213 »…) et l'on tire,
// parmi les tableaux qui s'en approchent le plus, celui qu'on n'a pas
// encore vu de la run.
//
// L'ÉCART se lit dans cet ordre, du plus lourd au plus léger :
//   · le MOMENT d'abord — un tableau de fin n'ouvre pas une descente ;
//   · la DIFFICULTÉ ensuite — c'est la rampe, elle prime sur la couleur ;
//   · la MÉCANIQUE enfin — la moins contraignante des trois, et la
//     mécanique 0 (l'eau seule) passe partout : elle n'exige aucun lien.
// À écart égal, le hasard tranche : deux descentes ne se ressemblent pas.

// LES QUATRE POIDS SONT DES RÉGLAGES, pas des constantes de compilation.
// Ils étaient figés dans ce fichier ; l'écran LA DESCENTE les met entre les
// mains du concepteur, parce que ce sont eux — et rien d'autre — qui
// décident si une descente respecte la rampe ou brasse la bibliothèque.
// Les valeurs par défaut sont celles qui tenaient ici : sans réglage, la
// pioche se comporte exactement comme avant.
export interface PoidsPioche {
  /** ce que coûte un moment d'écart (un tableau de fin en ouverture) */
  moment: number
  /** ce que coûte un cran de difficulté d'écart */
  difficulte: number
  /** le malus d'une mécanique qu'on vient de jouer — la foulée varie */
  mecaRepetee: number
  /** le coût d'un tableau SANS cahier lisible (cf. plus bas) */
  sansCahier: number
}

export const POIDS_PIOCHE_DEFAUTS: PoidsPioche = {
  moment: 100,
  difficulte: 10,
  mecaRepetee: 3,
  sansCahier: 1000,
}

/** Ramène des poids (réglés à l'écran, relus du stockage) dans les bornes.
 * Le poids « sans cahier » garde un plancher : au-dessous du pire écart
 * réel, un tableau muet passerait devant un tableau codé et la nomenclature
 * ne servirait plus à rien. */
export function clampPoidsPioche(p: Partial<PoidsPioche> | null): PoidsPioche {
  const n = (v: unknown, d: number): number =>
    typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : d
  const moment = Math.max(0, Math.min(999, n(p?.moment, 100)))
  const difficulte = Math.max(0, Math.min(999, n(p?.difficulte, 10)))
  return {
    moment,
    difficulte,
    mecaRepetee: Math.max(0, Math.min(999, n(p?.mecaRepetee, 3))),
    // le pire écart réel : 2 moments + 9 crans de difficulté
    sansCahier: Math.max(
      moment * 2 + difficulte * 9 + 1,
      Math.min(99999, n(p?.sansCahier, 1000)),
    ),
  }
}

/** L'écart d'un tableau à la case du plan — d'ordinaire le MOMENT pèse dix
 * fois la difficulté, la difficulté dix fois le reste : c'est la rampe qui
 * commande. Les poids se règlent (cf. PoidsPioche). Plus l'écart est petit,
 * mieux le tableau remplit la case. */
export function ecartAuCahier(
  a: CodeAtelier,
  vise: CodeAtelier,
  poids: PoidsPioche = POIDS_PIOCHE_DEFAUTS,
): number {
  return (
    Math.abs(a.moment - vise.moment) * poids.moment +
    Math.abs(a.difficulte - vise.difficulte) * poids.difficulte
  )
}

// LE COÛT D'UN TABLEAU SANS CAHIER LISIBLE (poids.sansCahier) est plus
// grand que le pire écart réel (2 moments + 9 crans de difficulté) : un
// tableau codé, même mal assorti, passe toujours devant un tableau muet —
// mais le muet reste tirable, et c'est essentiel. La convention
// « 21XX-MMD » existe dans le code ; AUCUN tableau livré ne la porte encore
// (ils sont en « 21-A », « 21-07 »…). Une pioche strictement trigrammée
// aurait donc fait DISPARAÎTRE la carte écrite de toutes les descentes. Ici
// la bibliothèque non migrée continue de se proposer, dans son ordre, comme
// avant — et chaque tableau qu'on code passe aussitôt devant. La migration
// peut se faire tableau par tableau, sans palier.

/** Les tableaux du pool, avec leur cahier quand le code en porte un. Le hub
 * et ses annexes sont déjà écartés en amont (playedLevels). */
export function candidatsPool(
  niveaux: LevelDef[],
): { lv: LevelDef; atelier: CodeAtelier | null }[] {
  return niveaux.map((lv) => ({ lv, atelier: decodeCodeAtelier(lv.code) }))
}

/** LA PIOCHE : le tableau écrit qui remplit le mieux la case du plan.
 *  · `vise` — ce que le rang demande (moment · difficulté ; la mécanique
 *    du cahier visé n'entre pas dans l'écart, elle est portée par
 *    `eviteMecanique`) ;
 *  · `exclus` — les salles déjà jouées dans cette run (cleSalle) : on ne
 *    repasse pas ;
 *  · `jouable` — le filtre du jeu (un tableau qui EXIGE un état que les
 *    mémoires n'ont pas tissé est écarté) ;
 *  · `eviteMecanique` — celle qu'on vient de jouer : à écart égal, une
 *    autre couleur passe devant, sans jamais vider le chapeau ;
 *  · `alea` — départage les ex æquo, et c'est là que vit la variété ;
 *  · `poids` — les quatre poids de l'écart, réglés à l'écran LA DESCENTE.
 * Null : le pool n'a rien pour cette case — la descente reste alors
 * procédurale, ce qui est une réponse et non un échec. */
export function piocheEcrite(
  niveaux: LevelDef[],
  vise: CodeAtelier,
  exclus: ReadonlySet<string>,
  jouable: (lv: LevelDef) => boolean,
  alea: () => number,
  eviteMecanique: CodeAtelier['mecanique'] | null = null,
  poids: PoidsPioche = POIDS_PIOCHE_DEFAUTS,
): LevelDef | null {
  const cands = candidatsPool(niveaux).filter(
    (c) => !dejaVue(c.lv, exclus) && jouable(c.lv),
  )
  if (cands.length === 0) return null
  const note = (c: { atelier: CodeAtelier | null }): number =>
    c.atelier === null
      ? poids.sansCahier
      : ecartAuCahier(c.atelier, vise, poids) +
        (eviteMecanique !== null && c.atelier.mecanique === eviteMecanique
          ? poids.mecaRepetee
          : 0)
  let meilleur = Infinity
  for (const c of cands) meilleur = Math.min(meilleur, note(c))
  const exAequo = cands.filter((c) => note(c) === meilleur)
  // les tableaux MUETS gardent l'ordre de la bibliothèque : tant qu'ils ne
  // sont pas codés, la descente les enchaîne comme avant plutôt que de les
  // battre au hasard — le hasard ne se justifie qu'entre égaux ASSUMÉS.
  if (meilleur === poids.sansCahier) return exAequo[0].lv
  return exAequo[Math.floor(alea() * exAequo.length)].lv
}

/** LA SALLE QUI SUIT quand aucune porte n'a été choisie (l'enchaînement
 * linéaire, la sortie d'une halte, la reprise d'un module) : l'index visé
 * s'il n'a pas déjà été joué de la run — sinon le premier tableau NON VU
 * après lui, puis avant lui (le saut arrière est permis depuis que la voie
 * pioche). Sans ce filtre, `index + 1` et le garde-fou de fin de séquence
 * renvoyaient sur un tableau déjà joué, parfois celui qu'on venait de
 * finir : deux fois le même tableau de suite (signalé le 27/11).
 *
 * LE POOL À SEC (tout vu) ne bloque pas la descente : on rejoue le tableau
 * vu il y a le plus longtemps — `vues` garde l'ordre des passages (un Set
 * garde l'ordre d'insertion, et l'appelant replace en queue un tableau
 * rejoué). Le tout dernier joué ne revient qu'en ultime recours, quand la
 * séquence n'a qu'un tableau. */
export function indexNonVu(
  niveaux: readonly LevelDef[],
  vise: number,
  vues: ReadonlySet<string>,
): number {
  const n = niveaux.length
  if (n === 0) return 0
  const depart = Math.max(0, Math.min(n - 1, vise))
  for (let k = 0; k < n; k++) {
    const i = (depart + k) % n
    if (!dejaVue(niveaux[i], vues)) return i
  }
  // tout est vu : le plus ancien passage d'abord
  for (const vue of vues) {
    const i = niveaux.findIndex((lv) => cleSalle(lv) === vue || lv.code === vue)
    if (i >= 0) return i
  }
  return depart
}
