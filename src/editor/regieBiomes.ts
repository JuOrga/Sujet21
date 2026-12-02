// LES BIOMES DANS LA RÉGIE — le récapitulatif de ce que la carte tire.
//
// Le concepteur, le 02/12 : « un récap fonctionnel, une doc en gros dans la
// Régie pour expliquer le tirage ». Un document à part (docs/) se périme
// dès que la règle bouge ; ici le texte est posé à côté de CE QUE LE CODE
// TIRE VRAIMENT, avec la bibliothèque publiée : les chiffres de la page
// sont recalculés à chaque ouverture, jamais recopiés à la main.
//
// La page ne joue rien et ne publie rien : elle lit carteNeoRegles.ts.

import {
  COLONNE_1,
  ETAT_DE_RANGEE,
  MECANIQUES,
  ORBE_DE_RANGEE,
  SALLES_PAR_MECANIQUE,
  disponiblesDe,
  mecanique,
  mecaniquesDeSalle,
  rangeesDeSalle,
  tirePlan,
  type ContenuSalle,
  type Rangee,
} from '../game/carteNeoRegles'
import { iconeOutil } from './iconesAtelier'

const esc = (t: string): string =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const RANGEES: readonly Rangee[] = ['haut', 'milieu', 'bas']

/** Les noms des cases, dans l'ordre de la grille (colonnes 1 à 3). Lus sur
 *  la carte jouée quand elle les porte : une carte publiée qui renomme un
 *  module se voit ici aussi. */
const IDS: Record<Rangee, readonly string[]> = {
  haut: ['T1', 'C1', 'P1'],
  milieu: ['T2', 'C2', 'P2'],
  bas: ['T3', 'C3', 'P3'],
}

const NOM_RANGEE: Record<Rangee, string> = { haut: 'HAUT', milieu: 'MILIEU', bas: 'BAS' }
const NOM_ORBE: Record<string, string> = { solidification: 'solidification', vaporisation: 'vaporisation' }

/** Une puce de mécanique : son pictogramme d'atelier et son nom. */
function puce(id: string): string {
  const m = mecanique(id)
  return `<span class="rgb-puce" title="${esc(m.dit)}">${iconeOutil(m.picto)}${esc(m.nom)}</span>`
}

export interface SourceBiomes {
  /** les salles jouables de la bibliothèque (ni hub, ni mini-jeu) */
  salles: readonly (ContenuSalle & { code?: string; name?: string })[]
  /** le nom d'un module de la carte jouée, par son identifiant */
  nom: (id: string) => string
}

/** LA PAGE ENTIÈRE, pour une graine donnée. */
export function pageBiomes(src: SourceBiomes, graine: string): string {
  const dispo = src.salles.length ? disponiblesDe(src.salles) : undefined
  const plan = tirePlan(graine, dispo)

  // ---- le tirage de la graine, en grille
  const grille =
    `<table class="rg-table rgb-grille"><thead><tr><th></th><th>Colonne 1 <small>fixe</small></th><th>Colonne 2 <small>tirée</small></th><th>Colonne 3 <small>tirée</small></th></tr></thead><tbody>` +
    RANGEES.map(
      (r) =>
        `<tr><th class="rgb-r rgb-${r}">${NOM_RANGEE[r]}<small>${ETAT_DE_RANGEE[r]}</small></th>` +
        ([1, 2, 3] as const)
          .map((c) => `<td><b>${esc(src.nom(IDS[r][c - 1]))}</b><span class="rgb-puces">${plan[c][r].map((id) => puce(id)).join('')}</span></td>`)
          .join('') +
        `</tr>`,
    ).join('') +
    `</tbody></table>`

  // ---- ce que la bibliothèque sait montrer, mécanique par rangée
  const compte: Record<Rangee, Map<string, number>> = { haut: new Map(), milieu: new Map(), bas: new Map() }
  const eligibles: Record<Rangee, number> = { haut: 0, milieu: 0, bas: 0 }
  let aucune = 0
  for (const lv of src.salles) {
    const rs = rangeesDeSalle(lv)
    if (!rs.length) aucune++
    const m = mecaniquesDeSalle(lv)
    for (const r of rs) {
      eligibles[r]++
      for (const id of m) compte[r].set(id, (compte[r].get(id) ?? 0) + 1)
    }
  }
  const cellule = (r: Rangee, id: string): string => {
    const n = compte[r].get(id) ?? 0
    // une mécanique d'état d'une autre rangée ne s'y tire jamais : un tiret
    const fam = mecanique(id).famille
    const horsRangee =
      (fam === 'glace' && r !== 'haut' && !(r === 'bas' && id === 'aura-froide')) ||
      (fam === 'gaz' && r !== 'bas') ||
      (r === 'milieu' && (id === 'membrane' || id === 'zone-eau'))
    if (horsRangee) return `<td class="rgb-tiret">–</td>`
    const ok = n >= SALLES_PAR_MECANIQUE
    return `<td class="${ok ? 'rgb-ok' : 'rgb-manque'}" title="${ok ? 'tirable' : 'écartée du tirage : pas assez de salles'}">${n}</td>`
  }
  const stock =
    `<table class="rg-table rgb-stock"><thead><tr><th>Mécanique</th><th>Haut</th><th>Milieu</th><th>Bas</th></tr></thead><tbody>` +
    MECANIQUES.map((m) => `<tr><td>${puce(m.id)}</td>${RANGEES.map((r) => cellule(r, m.id)).join('')}</tr>`).join('') +
    `<tr class="rgb-total"><td>Salles éligibles</td>${RANGEES.map((r) => `<td>${eligibles[r]}</td>`).join('')}</tr>` +
    `</tbody></table>`

  const col1 = RANGEES.map((r) => `<li><b>${NOM_RANGEE[r]}</b> · ${COLONNE_1[r].map((id) => puce(id)).join('')}</li>`).join('')

  return (
    `<h3>◫ LES BIOMES <small>ce que la carte tire, et pourquoi</small></h3>` +
    `<p class="rg-texte">Chaque run tire une <b>paire de mécaniques</b> pour chaque biome de la carte. Le joueur la lit au survol du module, avant de choisir sa coursive, puis sous le nom du module qu’il traverse. Cette page explique la règle et montre ce que le code tire vraiment avec la bibliothèque publiée. Les chiffres sont recalculés à chaque ouverture.</p>` +
    // 1. la rangée
    `<h4 class="rgb-h">1 · La rangée fait l’état</h4>` +
    `<ul class="rgb-liste">` +
    RANGEES.map(
      (r) =>
        `<li><b class="rgb-r rgb-${r}">${NOM_RANGEE[r]}</b> ${ETAT_DE_RANGEE[r].toLowerCase()} — ` +
        (ORBE_DE_RANGEE[r]
          ? `on n’y entre qu’avec l’orbe de <b>${NOM_ORBE[ORBE_DE_RANGEE[r]!]}</b>, à chaque colonne : depuis le hub et depuis les nœuds 1 et 2 (les coursives sont cadenassées sur la carte).`
          : `toujours ouvert : c’est la voie d’un joueur sans orbe. Tout s’y résout en liquide ; la glace et le gaz y restent permis à qui les possède.`) +
        `</li>`,
    ).join('') +
    `</ul>` +
    // 2. la paire
    `<h4 class="rgb-h">2 · Deux mécaniques par biome</h4>` +
    `<p class="rg-texte"><b>La colonne 1 est fixe</b> : c’est l’école, elle apprend la même chose à chaque run.</p><ul class="rgb-liste">${col1}</ul>` +
    `<p class="rg-texte"><b>Les colonnes 2 et 3 sont tirées</b> à la graine de la run. La descente du jour tire sur la date : tous les postes ont les mêmes paires ce jour-là. Les règles du tirage :</p>` +
    `<ul class="rgb-liste">` +
    `<li>En haut et en bas, une paire vaut <b>une mécanique d’état</b> de la rangée et <b>une commune</b>. Au milieu, deux communes, sans la membrane ni la zone liquide (elles n’y demandent rien).</li>` +
    `<li>L’aura froide est <b>tolérée en bas</b> : presque tous les tableaux à gaz en portent une, pour recondenser.</li>` +
    `<li>Les zones forcées et le puits de gravité <b>attendent la colonne 3</b>.</li>` +
    `<li>Chaque mécanique d’état sort <b>au moins une fois</b> dans sa rangée, <b>jamais deux fois la même paire</b> dans une run, et <b>du neuf</b> d’une colonne à l’autre tant qu’il en reste.</li>` +
    `<li>Une mécanique ne se tire dans une rangée que si <b>${SALLES_PAR_MECANIQUE} salles éligibles au moins</b> la montrent (votre choix du 02/12). Le tableau du bas dit lesquelles sont écartées aujourd’hui ; elles reviendront d’elles-mêmes quand leurs salles seront écrites.</li>` +
    `</ul>` +
    `<p class="rg-texte"><b>Le nœud</b> reprend les mécaniques tirées dans les trois biomes de sa colonne. <b>L’antichambre</b> regroupe tout ce que la run a tiré : c’est l’examen général.</p>` +
    // 3. un tirage
    `<h4 class="rgb-h">3 · Un tirage, pour voir</h4>` +
    `<div class="rg-outils rgb-graine"><label class="rg-combien">GRAINE <input type="text" id="rgb-graine" value="${esc(graine)}" spellcheck="false" autocomplete="off"></label>` +
    `<button type="button" id="rgb-autre">⟳ UNE AUTRE</button>` +
    `<button type="button" id="rgb-jour">LA DESCENTE DU JOUR</button></div>` +
    `<div class="rg-defil rgb-bloc">${grille}</div>` +
    // 4. l'éligibilité
    `<h4 class="rgb-h">4 · Quelle salle va dans quel biome</h4>` +
    `<p class="rg-texte">Aucune salle n’est étiquetée à la main : le jeu <b>lit ce qu’elle contient</b> (ses matériaux, ses zones, ses faisceaux, ses éponges, ses puits, ses courants). Une salle est <b>éligible à une rangée</b> quand tout ce qu’elle met en jeu peut se tirer dans cette rangée, et, en haut et en bas, quand elle porte au moins une mécanique d’état de la rangée. Une salle qu’on retouche change de rangée d’elle-même. Une salle qui mêle glace et gaz, ou qui porte une coupelle ou un tir de glace (hors du schéma), ne va dans aucune rangée : elle reste pour les nœuds et l’antichambre.</p>` +
    `<p class="rg-texte">Dans un biome, la pioche cherche d’abord une salle éligible qui montre une mécanique de la paire, puis une salle éligible, puis n’importe quelle salle jouable : tant que la bibliothèque est courte, la descente ne s’arrête jamais. La rampe (moment, difficulté) tranche à l’intérieur de chaque palier.</p>` +
    `<div class="rg-defil rgb-bloc">${stock}</div>` +
    `<p class="rg-texte rgb-legende"><span class="rgb-ok">vert</span> tirable · <span class="rgb-manque">rouge</span> écartée, moins de ${SALLES_PAR_MECANIQUE} salles · – ne se tire pas dans cette rangée. ${src.salles.length} salles lues, dont ${aucune} réservées aux nœuds et à l’antichambre.</p>`
  )
}

export const STYLE_BIOMES = `
.rgb-puces { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
.rgb-puce { display: inline-flex; align-items: center; gap: 5px; padding: 1px 8px 1px 3px; border-radius: 10px;
  background: rgba(120,170,220,0.1); font-size: 11px; white-space: nowrap; }
.rgb-puce svg { width: 16px; height: 16px; flex: none; }
.rgb-h { margin: 10px 0 0; font-family: var(--font-display); font-size: calc(11px * var(--ui)); letter-spacing: 0.16em;
  font-weight: 600; color: #8fc8ee; text-transform: uppercase; padding-bottom: 5px; border-bottom: 1px solid rgba(120,170,220,0.16); }
.rgb-liste { margin: 6px 0 8px; padding-left: 18px; font-size: calc(12px * var(--ui)); line-height: 1.55; color: #b9cede; }
.rgb-liste li { margin: 3px 0; }
.rgb-liste b { color: #dbe8f6; }
.rgb-liste .rgb-puce { margin-left: 4px; }
.rgb-r { letter-spacing: 0.08em; font-weight: 600; }
.rgb-r small { display: block; font-weight: 400; opacity: 0.7; font-size: 10px; }
.rgb-haut { color: #a7ddf5; }
.rgb-milieu { color: #63b7e6; }
.rgb-bas { color: #f2c98e; }
.rgb-grille td { vertical-align: top; }
.rgb-stock td:not(:first-child), .rgb-stock th:not(:first-child) { text-align: center; }
.rgb-ok { color: #3fd69b; }
.rgb-manque { color: #e0685c; font-weight: 600; }
.rgb-tiret { opacity: 0.35; }
.rgb-total td { border-top: 1px solid rgba(160,200,240,0.25); font-weight: 600; }
.rgb-bloc { flex: none; overflow-x: auto; }
.rgb-graine { align-items: center; flex-wrap: wrap; }
.rgb-graine input { width: 11em; }
.rgb-h + .rg-texte, .rgb-h + .rgb-liste { margin-top: 0; }
.rgb-legende { font-size: 11px; opacity: 0.85; }
`
