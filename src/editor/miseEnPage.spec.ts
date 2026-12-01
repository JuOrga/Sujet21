import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// LA MISE EN PAGE DE L'ÉDITEUR NE SE TESTE PAS AU PIXEL ICI (vitest tourne
// sans navigateur) — mais ses garde-fous, si. Chacun d'eux a été posé après
// une panne vécue : la palette de gauche qui partait de côté d'un coup de
// molette ou d'un glisser oblique (mesuré : 59 px de trop dans une colonne
// de 232), la barre d'outils qui recouvrait le haut des panneaux en écran
// étroit (jusqu'à 90 px sur iPad en ÉNORME). Un « nettoyage » qui retire
// l'une de ces lignes rend la panne sans qu'aucun test ne bouge : celui-ci
// la nomme.
const HTML = readFileSync(new URL('../../index.html', import.meta.url), 'utf-8')
const MAIN = readFileSync(new URL('../main.ts', import.meta.url), 'utf-8')

// le corps d'une règle CSS, repéré par son sélecteur exact en tête de ligne
function regle(css: string, selecteur: string): string {
  const debut = css.indexOf(`\n      ${selecteur} {`)
  expect(debut, `la règle « ${selecteur} » manque`).toBeGreaterThan(-1)
  return css.slice(debut, css.indexOf('}', debut))
}

describe('l’éditeur — les panneaux et la barre tiennent dans leur cadre', () => {
  it('les panneaux latéraux interdisent le défilement de côté', () => {
    // « overflow-y: auto » seul vaut aussi « overflow-x: auto » : sans cette
    // ligne, tout libellé plus large que la colonne rend le panneau
    // défilable de côté.
    expect(regle(HTML, '.ed-side')).toMatch(/overflow-x:\s*hidden/)
  })

  it('les libellés des outils s’enroulent au lieu de déborder', () => {
    // les boutons de l'éditeur sont sur une ligne par défaut ; les outils
    // aux noms longs (PLOT D'ARTICLE (CONDENSAT)…) passent à la ligne
    expect(regle(HTML, '#editor button.ed-tool')).toMatch(/white-space:\s*normal/)
  })

  it('en écran étroit, la barre d’outils prend sa hauteur au lieu de 46 px', () => {
    // la barre s'enroule sur deux à quatre lignes en dessous de 900 px :
    // une rangée fixée la faisait déborder sur le haut des panneaux
    // (plusieurs blocs portent cette largeur : on vise celui de l'éditeur)
    const debut = HTML.indexOf('@media (max-width: 900px) {\n        #editor {')
    expect(debut, 'la règle d’écran étroit de #editor manque').toBeGreaterThan(-1)
    const editeur = HTML.slice(debut, HTML.indexOf('}', debut))
    expect(editeur).toMatch(/grid-template-rows:\s*auto\b/)
  })

  it('le glisser au doigt et le stick ne poussent pas de côté un panneau qui l’interdit', () => {
    // scrollLeft s'écrit même sur un « overflow-x: hidden » : sans la garde,
    // un glisser oblique pousse la palette hors champ et rien ne la ramène
    expect(MAIN).toContain('if (suivi.lateral) suivi.cible.scrollLeft = suivi.left0 - dx')
    expect(MAIN).toContain('if (defileDeCote(sc)) sc.scrollLeft += vx * 1100 * dt')
    expect(MAIN).toMatch(/function defileDeCote\(el: HTMLElement\): boolean \{\s*return \/\(auto\|scroll\)\/\.test\(getComputedStyle\(el\)\.overflowX\)/)
  })
})

// LA COLONNE DE DROITE refaite le 29/11/2026. Le concepteur : « la liste des
// tableaux dans le bandeau de droite doit se replier et on ne la déplie qu'à
// la main quand on veut changer de niveau ». Ces garde-fous tiennent ce qu'il
// a demandé : sans eux, un attribut `open` ajouté par mégarde ou un oubli de
// repli rendrait la liste dépliée sans qu'aucun test ne bouge.
describe('l’éditeur — la colonne de droite et sa liste des tableaux', () => {
  const ED = readFileSync(new URL('./editor.ts', import.meta.url), 'utf-8')
  const colonne = HTML.slice(
    HTML.indexOf('<aside class="ed-side ed-side--right">'),
    HTML.indexOf('</aside>', HTML.indexOf('<aside class="ed-side ed-side--right">')),
  )

  it('la liste des tableaux vit dans un pli fermé au chargement', () => {
    const pli = /<details class="[^"]*ed-pli-lib[^"]*" id="ed-lib-pli"([^>]*)>/.exec(colonne)
    expect(pli, 'le pli de la liste manque').not.toBeNull()
    expect(pli?.[1]).not.toMatch(/\bopen\b/)
    expect(colonne.indexOf('id="ed-lib"')).toBeGreaterThan(colonne.indexOf('id="ed-lib-pli"'))
  })

  it('choisir un tableau (dans la liste ou parmi les modèles gravés) replie la liste', () => {
    expect(ED).toMatch(/this\.renderLibrary\(\)\n\s*this\.replieBibliotheque\(\)\n\s*this\.commit\(`« \$\{entry\.level\.name\} » ouvert\.`\)/)
    expect(ED).toMatch(/this\.renderLibrary\(\)\n\s*this\.replieBibliotheque\(\)\n\s*this\.commit\(\n\s*`Copie de/)
  })

  it('la liste repliée ne garde pas son état ouvert d’une session à l’autre', () => {
    // les plis thématiques se souviennent (data-pli) ; celui de la liste non
    expect(/<details[^>]*id="ed-lib-pli"[^>]*>/.exec(colonne)?.[0]).not.toContain('data-pli')
  })

  it('le profil joueur retrouve ses plis : sélection, contrôle, sa salle', () => {
    // appliqueProfilDom garde les .ed-group qui portent ces champs : chaque
    // pli doit rester un .ed-group direct de la colonne
    for (const id of ['ed-props', 'ed-check', 'ed-name']) {
      const avant = colonne.slice(0, colonne.indexOf(`id="${id}"`))
      // le dernier pli ouvert avant le champ n'est pas encore refermé (les
      // fermetures de premier niveau sont indentées de huit espaces)
      expect(avant.lastIndexOf('<details class="ed-group ed-pli"')).toBeGreaterThan(avant.lastIndexOf('\n        </details>'))
    }
  })

  it('une ligne filtrée se cache vraiment (le display: flex écrasait hidden)', () => {
    expect(HTML).toContain('.ed-lib-row[hidden] { display: none; }')
  })

  // LA MÊME REFONTE POUR L'ATELIER DU JOUEUR (01/12/2026). Avant : l'encart
  // de publication et MES SALLES dépliée passaient avant le nom de la salle,
  // qui tombait sous la ligne de flottaison en 1280 × 800.
  it('MES SALLES vit dans le bandeau replié, à la place de la bibliothèque', () => {
    const debut = colonne.indexOf('id="ed-lib-pli"')
    const fin = colonne.indexOf('\n        </details>', debut)
    const mesSalles = colonne.indexOf('id="ed-mes-salles"')
    expect(mesSalles).toBeGreaterThan(debut)
    expect(mesSalles).toBeLessThan(fin)
  })

  it('ouvrir une salle de MES SALLES, ou en créer une, replie la liste', () => {
    expect(ED).toMatch(/this\.chargeSalle\(level, s\.cle, s\.creationId, s\.base\)\n(\s*\/\/.*\n)*\s*this\.replieBibliotheque\(\)/)
    expect(ED).toMatch(/this\.renderLibrary\(\)\n\s*this\.replieBibliotheque\(\)\n\s*this\.commit\(this\.joueur \? 'Nouvelle salle/)
  })

  it('la publication a son pli à pastille, après le nom de la salle', () => {
    const pli = colonne.indexOf('<details class="ed-group ed-pli" data-pli="publication"')
    expect(pli, 'le pli Publication manque').toBeGreaterThan(-1)
    expect(colonne.indexOf('id="ed-name"')).toBeLessThan(pli)
    const fin = colonne.indexOf('\n        </details>', pli)
    for (const id of ['ed-pub-badge', 'ed-etat-salle']) {
      expect(colonne.indexOf(`id="${id}"`)).toBeGreaterThan(pli)
      expect(colonne.indexOf(`id="${id}"`)).toBeLessThan(fin)
    }
  })

  it('le pli Publication ne paraît pas chez le concepteur', () => {
    // par le CSS : l'éditeur naît concepteur sans passer par appliqueProfilDom
    expect(HTML).toContain("#editor:not(.ed-joueur) .ed-pli[data-pli='publication'] { display: none; }")
  })

  it('l’atelier ne force plus ses plis ouverts : ils se retiennent, par profil', () => {
    expect(ED).not.toMatch(/g instanceof HTMLDetailsElement\) g\.open = true/)
    expect(ED).toContain('localStorage.setItem(clePlis(this.joueur)')
  })

  it('le filtre et les salles filtrées se cachent vraiment', () => {
    expect(HTML).toContain('#editor .ed-lib-filtre[hidden] { display: none; }')
    expect(HTML).toContain('#editor .ed-mes-salles li[hidden] { display: none; }')
  })
})
