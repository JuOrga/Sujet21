// LE RAPPORT « FUITE Nº X » (lore M6, bible §5 et §10).
//
// Pour les scientifiques, une run finie est une FUITE : ils pompent le
// liquide et le reversent dans la cuve, sans savoir qu'ils ramènent
// quelqu'un. Ce module écrit leur rapport, affiché à la fin de la descente
// (main.ts, mbMontreFinDescente) — dans LEUR langue, donc à travers les
// paliers de compréhension (paliers.ts) : illisible au début, quelques
// mots ensuite, presque tout vers la fin du jeu.
//
// Le rapport ne dit que ce que la run tient déjà (où, comment) et une OBSERVATION tirée d'un petit fonds, choisie par le numéro
// de la fuite : les scientifiques s'étonnent, supposent, ne concluent
// jamais que le liquide pense (bible §3). Pas de complot, pas de reflets.
//
// Textes PROVISOIRES : la voix finale revient au concepteur. Chaque phrase
// est un texte à paliers en mode abrégé : les [crochets] sont les mots
// que le volume lit dès le palier 2.

import { aDesPaliers, textePalier, type Palier } from './paliers'

export interface FaitsFuite {
  /** le numéro de la fuite (records.essaiNumber, la run qui s'achève) */
  numero: number
  /** perdue : le corps n'a pas tenu ; bouclée : l'Observatoire atteint */
  issue: 'perdue' | 'bouclee'
  /** le module où la run s'est arrêtée (son nom sur la carte), s'il est connu */
  module?: string
  /** la salle de la perte, comptée depuis 1 */
  salle: number
  /** aspiré par le vide plutôt que dispersé */
  vide: boolean
}

/** LES OBSERVATIONS : des suppositions, jamais une conclusion. Le fonds
 *  tourne avec le numéro de la fuite — deux fuites voisines ne disent pas
 *  la même chose, et la même fuite redit toujours la même. */
export const OBSERVATIONS: readonly string[] = [
  'Observation : le fluide a [contourné] l’obstacle avant de céder. Effet des pressions, sans doute.',
  'Observation : trajet plus [direct] qu’à la fuite précédente. À recouper.',
  'Observation : regroupement spontané près des [sas]. Capillarité, probablement.',
  'Observation : le volume [ralentit] devant les vitres. Gradient thermique ?',
  'Observation : constance [inhabituelle] du trajet d’une fuite à l’autre. Hypothèse notée en marge, non retenue.',
  'Observation : rien à signaler. Le fluide s’est comporté comme un [fluide].',
  'Observation : le niveau de la cuve [remonte] avant même la fin du pompage. Capteur à recalibrer.',
]

function entier(n: number): number {
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0
}

/** L'observation de la fuite `numero` (stable : même numéro, même phrase). */
export function observationDe(numero: number): string {
  const n = entier(numero)
  return OBSERVATIONS[n % OBSERVATIONS.length]
}

/** Le rapport, en texte à paliers (une ligne par phrase). */
export function rapportFuite(f: FaitsFuite): string {
  const n = Math.max(1, entier(f.numero))
  const ou = f.module ? `module ${f.module}, salle ${Math.max(1, entier(f.salle))}` : `salle ${Math.max(1, entier(f.salle))}`
  const lignes = [`RAPPORT DE [FUITE] Nº [${n}]`]
  if (f.issue === 'bouclee') {
    lignes.push(
      `Fuite close : le volume a atteint l’[Observatoire].`,
      `Résidus [repompés] dans les niveaux et reversés en [cuve]. Niveau rétabli, contenance fixe.`,
    )
  } else {
    lignes.push(
      `Perte constatée — ${ou}.`,
      f.vide
        ? `Cause : aspiration par une brèche de coque. Perte partielle dans le [vide].`
        : `Cause : [dispersion]. Cohésion du fluide rompue.`,
    )
    lignes.push(`Liquide [repompé] dans les niveaux et reversé en [cuve]. Niveau rétabli, contenance fixe.`)
  }
  lignes.push(observationDe(n), `— Équipe de récupération. Station en mode survie.`)
  return lignes.join('\n')
}

function echappe(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

/** Le rapport mis en page, lu au palier `p` : une fiche de papier
 *  administratif, une phrase par ligne. La première ligne est l'en-tête. */
export function rapportFuiteHTML(f: FaitsFuite, p: Palier): string {
  // chaque ligne passe SEULE par les paliers : le brouillage reste attaché
  // à sa phrase, et une ligne ajoutée (la cause) ne rebrasse pas les
  // glyphes des autres. Une ligne SANS crochets ne doit pas rester lisible
  // partout (c'est la règle des pancartes, pas des rapports) : « §3 » la
  // déclare à paliers, toute brouillée avant le palier 3.
  const [tete, ...corps] = rapportFuite(f)
    .split('\n')
    .map((l) => textePalier(aDesPaliers(l) ? l : `§3 ${l}`, p))
  return (
    `<aside class="mb-rapport mb-rapport-p${p}" aria-label="Rapport de fuite">` +
    `<h3>${echappe(tete)}</h3>` +
    corps.map((l) => `<p>${echappe(l)}</p>`).join('') +
    `</aside>`
  )
}
