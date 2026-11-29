// LES PALIERS DE COMPRÉHENSION (bible du lore §10, chantier M3).
//
// Le volume comprend le monde des scientifiques un peu plus à chaque palier
// de mémoire : le même écriteau, revu plus tard, en dit davantage. TROIS
// paliers pour tous les éléments, des seuils COMMUNS à tout le jeu :
//   1 — incompréhensible ;
//   2 — quelques mots (ou quelques gestes compris) ;
//   3 — presque tout.
//
// LA FORME D'UN TEXTE À PALIERS — commune à tous les chantiers d'écriture
// (journaux des salles, pancartes, écrans, rapports) : une CHAÎNE ordinaire,
// pour qu'un champ texte de l'éditeur, un JSON publié ou une constante du
// code la portent sans rien changer à leur format.
//
//   · Mode abrégé — on écrit le texte complet (palier 3) et on met entre
//     [crochets] les mots déjà lisibles au palier 2 :
//       « [Cuve] 2 — ne pas [ouvrir] pendant le pompage. »
//     Palier 1 : tout brouillé ; palier 2 : tout brouillé sauf les
//     crochets ; palier 3 : tout, crochets retirés.
//   · Mode explicite — quand le palier 2 n'est pas un extrait du 3 (une
//     scène, un geste) : des lignes qui commencent par « §1 », « §2 »,
//     « §3 » donnent chaque palier mot pour mot. Un bloc qui porte des
//     crochets n'en montre que les crochets (le reste brouillé) : c'est
//     ainsi qu'un palier 2 peut MAL lire (« SUJET 21 » avant « 2.1 »). Un
//     palier absent se déduit du §3 comme en mode abrégé.
//   · Un texte SANS crochets ni § est identique à tous les paliers : les
//     pancartes de jeu (« PAROI PHOBE ») ne doivent jamais se brouiller,
//     c'est la règle du tableau qu'elles annoncent.
//   · « \[ » et « \] » écrivent un crochet littéral.
//
// Le brouillage est DÉTERMINISTE (le même texte rend toujours les mêmes
// glyphes) : une pancarte reconstruite à chaque entrée de salle ne doit pas
// scintiller. Il garde les espaces, la ponctuation et la longueur des mots :
// on voit qu'il y a là une phrase, on ne la lit pas.

export type Palier = 1 | 2 | 3

/**
 * LES SEUILS, en MÉMOIRE ACQUISE (cumulée, voir `Records.memoireAcquise`) :
 * l'unique endroit où les régler. Valeurs CHOISIES par JuC137 le 29/11/2026
 * (« réglage combiné »), avec la baisse des gains qui va avec : la première
 * proposition (150 / 1200) tombait dès la première run, car une première
 * traversée gravait alors 14 × le confinement. Non mesurées en partie :
 * ESTIMÉES d'après `recolte.memoireDuSas` (5 par sas, +2 la première fois,
 * +1 par record, rien de plus pour une salle générée, ×1 à ×3 selon le
 * confinement ; +10 à l'expédition bouclée ; trophées et fiches à 5) sur
 * une route d'une trentaine de salles :
 *   · un premier échec grave de l'ordre de 80 ;
 *   · la première expédition bouclée, de l'ordre de 350 ;
 *   · les suivantes (salles déjà vues), de l'ordre de 200.
 * D'où : « quelques mots » après deux ou trois runs, vers la première fin
 * (300), « presque tout » vers la deuxième ou la troisième fin (1300).
 */
export const SEUILS_PALIERS: Readonly<{ quelquesMots: number; presqueTout: number }> = {
  quelquesMots: 300,
  presqueTout: 1300,
}

/** Le palier atteint pour une mémoire acquise donnée. */
export function palierDe(
  memoireAcquise: number,
  seuils: { quelquesMots: number; presqueTout: number } = SEUILS_PALIERS,
): Palier {
  const m = Number.isFinite(memoireAcquise) ? memoireAcquise : 0
  if (m >= seuils.presqueTout) return 3
  if (m >= seuils.quelquesMots) return 2
  return 1
}

// ---- LA SOURCE DU PALIER ----------------------------------------------------
// Le module reste sans état de jeu : main.ts y branche la lecture des
// registres une fois, et tout appelant (pancartes, rapports, cinématiques à
// venir) lit `palierCourant()` sans avoir à connaître les registres.

let source: () => number = () => 0
let force: Palier | null = null

/** Branche la lecture de la mémoire acquise (main.ts, au démarrage). */
export function brancheMemoireAcquise(lire: () => number): void {
  source = lire
}

/** Force un palier (aperçu `?palier=`, captures, tests) ; null le relâche. */
export function forcePalier(p: Palier | null): void {
  force = p
}

/** Lit `?palier=1|2|3` dans une chaîne de requête ; null sinon. */
export function palierDeRequete(search: string): Palier | null {
  const v = new URLSearchParams(search).get('palier')
  return v === '1' || v === '2' || v === '3' ? (Number(v) as Palier) : null
}

export function palierCourant(): Palier {
  return force ?? palierDe(source())
}

// ---- LE TEXTE À PALIERS -----------------------------------------------------

/** Le texte porte-t-il des paliers (crochets ou lignes §) ? */
export function aDesPaliers(source: string): boolean {
  return /(^|\n)\s*§[123]/.test(source) || /(^|[^\\])\[/.test(source)
}

function aCrochets(s: string): boolean {
  return /(^|[^\\])\[/.test(s)
}

/** Les blocs « §N » d'un texte explicite (null si le texte n'en a pas). */
function blocs(source: string): Partial<Record<Palier, string>> | null {
  if (!/(^|\n)\s*§[123]/.test(source)) return null
  const out: Partial<Record<Palier, string>> = {}
  let courant: Palier | null = null
  const lignes: string[] = []
  const ferme = (): void => {
    if (courant) out[courant] = lignes.join('\n').trim()
    lignes.length = 0
  }
  for (const ligne of source.split('\n')) {
    const m = /^\s*§([123])\s?(.*)$/.exec(ligne)
    if (m) {
      ferme()
      courant = Number(m[1]) as Palier
      lignes.push(m[2])
    } else if (courant) {
      lignes.push(ligne)
    }
  }
  ferme()
  return out
}

/** Un segment du mode abrégé : du texte, lisible ou non au palier 2. */
interface Segment {
  texte: string
  motsLisibles: boolean
}

/** Découpe « a [b] c » en segments ; « \[ » et « \] » restent littéraux. */
function segments(source: string): Segment[] {
  const out: Segment[] = []
  let buf = ''
  let dedans = false
  for (let i = 0; i < source.length; i++) {
    const c = source[i]
    if (c === '\\' && (source[i + 1] === '[' || source[i + 1] === ']')) {
      buf += source[i + 1]
      i++
    } else if (c === '[' && !dedans) {
      if (buf) out.push({ texte: buf, motsLisibles: false })
      buf = ''
      dedans = true
    } else if (c === ']' && dedans) {
      out.push({ texte: buf, motsLisibles: true })
      buf = ''
      dedans = false
    } else {
      buf += c
    }
  }
  // un crochet resté ouvert compte comme lisible : l'auteur l'a voulu
  if (buf) out.push({ texte: buf, motsLisibles: dedans })
  return out
}

/** Les glyphes du brouillage : l'écriture des humains vue par le liquide,
 *  des traits sans valeur de lettre. Tous existent dans les polices de
 *  secours (blocs et filets Unicode), aucun ne casse la mise en page. */
const GLYPHES = '▖▗▘▝▚▞▙▟▛▜▌▐▀▄░▒'

/** Une empreinte stable (FNV-1a) : le même texte, les mêmes glyphes. */
function empreinte(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Brouille lettres et chiffres ; garde espaces, ponctuation et sauts de
 *  ligne (le « | » des plaques compris). `graine` rend le résultat stable. */
export function brouille(texte: string, graine = empreinte(texte)): string {
  let h = graine || 1
  let out = ''
  for (const c of texte) {
    if (/[\p{L}\p{N}]/u.test(c)) {
      // xorshift32 : un pas par caractère, déterministe
      h ^= h << 13
      h ^= h >>> 17
      h ^= h << 5
      out += GLYPHES[(h >>> 0) % GLYPHES.length]
    } else {
      out += c
    }
  }
  return out
}

/** Le texte du palier 3 en mode abrégé : les crochets retirés. */
function complet(source: string): string {
  return segments(source)
    .map((s) => s.texte)
    .join('')
}

/** Déduit un palier (1 ou 2) d'un texte de palier 3 en mode abrégé. */
function deduit(source3: string, p: 1 | 2): string {
  const graine = empreinte(complet(source3))
  return segments(source3)
    .map((s, i) => (p === 2 && s.motsLisibles ? s.texte : brouille(s.texte, graine + i)))
    .join('')
}

/**
 * LE TEXTE À MONTRER au palier `p`. Pure : la même source et le même
 * palier rendent toujours la même chaîne.
 */
export function textePalier(source: string, p: Palier): string {
  if (!aDesPaliers(source)) return source.replace(/\\([[\]])/g, '$1')
  const b = blocs(source)
  if (b) {
    const base = b[3] ?? b[2] ?? b[1] ?? ''
    if (p === 3) return complet(base)
    // un bloc écrit pour ce palier se montre tel quel ; s'il porte des
    // crochets, seuls eux sont lisibles (« quelques mots » choisis à la main)
    const explicite = b[p]
    if (explicite !== undefined) return aCrochets(explicite) ? deduit(explicite, 2) : complet(explicite)
    // palier 2 absent : déduit du 3 ; palier 1 absent : brouille le 2 s'il
    // est écrit (on brouille ce qu'on comprendra bientôt), sinon le 3
    if (p === 1 && b[2] !== undefined && b[3] === undefined) return deduit(b[2], 1)
    return deduit(base, p)
  }
  return p === 3 ? complet(source) : deduit(source, p)
}

/** Les trois versions d'un texte, pour l'éditeur et les tests. */
export function troisPaliers(source: string): [string, string, string] {
  return [textePalier(source, 1), textePalier(source, 2), textePalier(source, 3)]
}

/** Ce que dit le passage d'un palier, au retour à la cuve (null : rien). */
export function annonceDePalier(avant: Palier, apres: Palier): string | null {
  if (apres <= avant) return null
  return apres === 3
    ? 'Les écritures des humains se lisent presque toutes, maintenant.'
    : 'Quelques mots des humains prennent un sens.'
}
