import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  compteur,
  douce,
  GARDE_GESTE_MS,
  gesteAuVersement,
  gesteTropTot,
  motDeNote,
  PAS_LIGNE_MS,
  rangDeSalle,
  SEUILS_RANG,
  sortieDouce,
  TEMPS_BILAN,
  titreDuTirage,
} from './ceremonie'
import { LEVIER_FIN_MS } from './finDescente'

// LES AIDES DES GARDES DE LA CÉRÉMONIE. Vitest tourne sans navigateur : les
// gardes lisent main.ts et index.html en TEXTE. `corps` rend le corps d'une
// fonction de main.ts, `regle` le bloc d'une règle de la feuille (la
// première à ce sélecteur, indentée comme la feuille l'écrit). Partagées
// par tous les blocs qui gardent un écran.
const HTML = readFileSync(new URL('../../index.html', import.meta.url), 'utf-8')
const MAIN = readFileSync(new URL('../main.ts', import.meta.url), 'utf-8')
const ONDE = readFileSync(new URL('./ondeVue.ts', import.meta.url), 'utf-8')
const VUE = readFileSync(new URL('./versementVue.ts', import.meta.url), 'utf-8')
const corps = (nom: string): string => {
  const debut = MAIN.indexOf(`\nfunction ${nom}(`)
  expect(debut, `la fonction ${nom} manque`).toBeGreaterThan(-1)
  return MAIN.slice(debut, MAIN.indexOf('\n}\n', debut))
}
const regle = (selecteur: string): string => {
  const debut = HTML.indexOf(`\n      ${selecteur} {`)
  expect(debut, `la règle « ${selecteur} » manque`).toBeGreaterThan(-1)
  return HTML.slice(debut, HTML.indexOf('}', debut))
}

describe('le rang d’une salle', () => {
  it('donne S à qui livre 90 % et plus — la prime peut porter au-delà du départ', () => {
    expect(rangDeSalle(0.9).rang).toBe('S')
    expect(rangDeSalle(1.0).rang).toBe('S')
    expect(rangDeSalle(1.4).rang).toBe('S')
  })

  it('descend palier par palier, aux seuils exacts', () => {
    expect(rangDeSalle(0.899).rang).toBe('A')
    expect(rangDeSalle(0.72).rang).toBe('A')
    expect(rangDeSalle(0.719).rang).toBe('B')
    expect(rangDeSalle(0.52).rang).toBe('B')
    expect(rangDeSalle(0.3).rang).toBe('C')
    expect(rangDeSalle(0.299).rang).toBe('D')
    expect(rangDeSalle(0).rang).toBe('D')
  })

  it('tombe au plus bas sur une part cassée, sans jamais lever', () => {
    expect(rangDeSalle(NaN).rang).toBe('D')
    expect(rangDeSalle(-1).rang).toBe('D')
    expect(rangDeSalle(Infinity).rang).toBe('D')
  })

  it('accompagne chaque lettre d’un mot, d’une teinte et d’étoiles décroissantes', () => {
    const rangs = SEUILS_RANG.map(([, seuil]) => rangDeSalle(seuil))
    for (const v of rangs) {
      expect(v.mot.length).toBeGreaterThan(0)
      expect(v.teinte).toMatch(/^#[0-9a-f]{6}$/i)
    }
    const etoiles = rangs.map((v) => v.etoiles)
    expect(etoiles).toEqual([5, 4, 3, 2, 1])
  })

  it('se lit en régimes d’écoulement, pas en lettres : du superfluide au figé', () => {
    const noms = SEUILS_RANG.map(([, seuil]) => rangDeSalle(seuil).nom)
    expect(noms).toEqual(['SUPERFLUIDE', 'LAMINAIRE', 'TURBULENT', 'VISQUEUX', 'FIGÉ'])
    // plus une seule lettre d'arcade sous les yeux du joueur
    for (const n of noms) expect(n.length).toBeGreaterThan(1)
  })

  it('garde ses seuils rangés du plus haut au plus bas — c’est l’ordre de lecture', () => {
    for (let i = 1; i < SEUILS_RANG.length; i++)
      expect(SEUILS_RANG[i][1]).toBeLessThan(SEUILS_RANG[i - 1][1])
    expect(SEUILS_RANG[SEUILS_RANG.length - 1][1]).toBe(0)
  })
})

describe('les temps de la lecture', () => {
  it('arrivent dans l’ordre du récit : titre, rang, litres, prime, lignes, condensat, puis la lecture est finie', () => {
    const t = TEMPS_BILAN
    expect(t.titre).toBe(0)
    expect(t.rang).toBeGreaterThan(t.titre)
    expect(t.litres).toBeGreaterThan(t.rang)
    expect(t.prime).toBeGreaterThan(t.litres)
    expect(t.lignes).toBeGreaterThan(t.prime)
    expect(t.condensat).toBeGreaterThan(t.lignes + PAS_LIGNE_MS * 2)
    expect(t.lu).toBeGreaterThan(t.condensat + 1000)
  })

  it('tiennent en moins de six secondes — au-delà, on saute', () => {
    expect(TEMPS_BILAN.lu).toBeLessThan(6000)
  })
})

// LE GESTE QUI OUVRE N'EST PAS CELUI QUI CHOISIT : le versement s'ouvre sous
// le geste qui a passé le bilan, et le second clic d'un double clic (ou le A
// suivant d'une rafale) choisissait la première cuve. La règle n'était
// gardée qu'en texte ; l'horloge fournie, elle se teste à ses bornes.
describe('la garde du geste qui ouvre le versement', () => {
  it('ignore tout geste pendant 400 ms, et rien après', () => {
    expect(GARDE_GESTE_MS).toBe(400)
    const ouvert = 10_000
    expect(gesteTropTot(ouvert, ouvert)).toBe(true) // le geste même qui ouvre
    expect(gesteTropTot(ouvert + 399.9, ouvert)).toBe(true)
    expect(gesteTropTot(ouvert + 400, ouvert)).toBe(false) // la borne : on obéit
    expect(gesteTropTot(ouvert + 5000, ouvert)).toBe(false)
  })
  it('obéit quand le versement ne s’est jamais ouvert', () => {
    expect(gesteTropTot(0, -Infinity)).toBe(false)
    expect(gesteTropTot(123, -Infinity)).toBe(false)
  })
  it('ne bloque pas pour toujours sur une horloge qui recule', () => {
    // performance.now() ne recule pas, mais une horloge fournie peut : un
    // écart négatif n'est pas « trop tôt », il est faux — on obéit
    expect(gesteTropTot(900, 1000)).toBe(false)
  })
})

// CHAQUE ÉTAPE SE PASSE D'UN GESTE, le déversement compris : le liquide
// monte 800 ms avant que la maîtrise ne prenne la scène, et un geste
// pendant ce temps (clic, Entrée, Espace, A) ne faisait rien — le choix
// absorbait tout. Il enchaîne désormais, mais une seule étape : le second
// clic d'un double clic qui vient de choisir ne saute pas le déversement.
describe('un geste pendant le versement', () => {
  const ouvert = 1000
  it('ne choisit rien sous le geste qui a ouvert, puis choisit', () => {
    expect(gesteAuVersement(ouvert + 100, ouvert, null)).toBe('ignore')
    expect(gesteAuVersement(ouvert + GARDE_GESTE_MS, ouvert, null)).toBe('choisit')
  })
  it('n’enchaîne pas sous le geste qui vient de choisir (une rafale saute une étape, pas deux)', () => {
    const choix = ouvert + 600
    expect(gesteAuVersement(choix, ouvert, choix)).toBe('ignore')
    expect(gesteAuVersement(choix + GARDE_GESTE_MS - 1, ouvert, choix)).toBe('ignore')
  })
  it('enchaîne tout de suite sur un geste pendant le déversement', () => {
    const choix = ouvert + 600
    expect(gesteAuVersement(choix + GARDE_GESTE_MS, ouvert, choix)).toBe('enchaine')
    expect(gesteAuVersement(choix + 700, ouvert, choix)).toBe('enchaine')
  })
})

describe('les courbes des compteurs', () => {
  it('partent de 0 et arrivent à 1, bornées hors du segment', () => {
    for (const f of [sortieDouce, douce]) {
      expect(f(0)).toBe(0)
      expect(f(1)).toBe(1)
      expect(f(-3)).toBe(0)
      expect(f(7)).toBe(1)
    }
  })

  it('montent sans jamais redescendre', () => {
    for (const f of [sortieDouce, douce]) {
      let prev = 0
      for (let i = 1; i <= 100; i++) {
        const v = f(i / 100)
        expect(v).toBeGreaterThanOrEqual(prev)
        prev = v
      }
    }
  })

  it('le compteur arrive EXACTEMENT à sa cible, et file vite au départ', () => {
    expect(compteur(0, 2.5, 1)).toBe(2.5)
    expect(compteur(0, 2.5, 1.4)).toBe(2.5)
    expect(compteur(0, 2.5, 0)).toBe(0)
    // à mi-course, plus des trois quarts du chemin : ça file, puis ça se pose
    expect(compteur(0, 100, 0.5)).toBeGreaterThan(75)
    expect(compteur(10, 10, 0.3)).toBe(10)
  })
})

describe('le mot de la note', () => {
  it('monte avec la note', () => {
    const mots = [0, 80, 180, 300].map(motDeNote)
    expect(new Set(mots).size).toBe(4)
  })
})

describe('le titre d’un tirage', () => {
  it('numérote le palier qu’on vient de franchir', () => {
    // l'origine seule : la consigne est devenue la question de l'étape (21/11)
    expect(titreDuTirage(1, 1, false)).toBe('PALIER DE MAÎTRISE 1')
    expect(titreDuTirage(0, 1, true)).toBe('SALLE SCELLÉE — TIRAGE GARANTI')
    // deux paliers d'un coup : le premier tirage est celui du palier 2, puis le 3
    expect(titreDuTirage(3, 2, false)).toContain('PALIER DE MAÎTRISE 2')
    expect(titreDuTirage(3, 1, false)).toContain('PALIER DE MAÎTRISE 3')
  })

  it('n’appelle pas « palier 0 » le tirage garanti d’une salle scellée', () => {
    // la panne : aucun palier franchi, un tirage garanti → « PALIER DE MAÎTRISE 0 »
    const t = titreDuTirage(0, 1, true)
    expect(t).not.toContain('PALIER')
    expect(t).toContain('TIRAGE GARANTI')
  })

  it('sert les paliers d’abord, le tirage garanti en dernier, sans décaler les numéros', () => {
    // un palier franchi (le 2) ET une salle scellée : deux tirages
    expect(titreDuTirage(2, 2, true)).toContain('PALIER DE MAÎTRISE 2')
    expect(titreDuTirage(2, 1, true)).toContain('TIRAGE GARANTI')
  })
})

// L'ÉCRAN NE SE MONTE PAS TOUT SEUL : sa coque est dans index.html, son
// code dans main.ts, et rien ne relie les deux qu'une poignée
// d'identifiants en toutes lettres. La cérémonie a été refaite de fond en
// comble : ce test garde que chaque poignée que main.ts va chercher existe
// bien dans la coque — un id renommé d'un côté donne, sans ce filet, un
// écran qui s'ouvre sur du vide, sans erreur.
describe('la cérémonie — la coque et ses poignées', () => {
  it('porte tous les identifiants « mb-… » que main.ts va chercher', () => {
    const ids = new Set<string>()
    for (const m of MAIN.matchAll(/mbEl\('([a-z0-9-]+)'\)/g)) ids.add(m[1])
    for (const m of MAIN.matchAll(/getElementById\('(mb-[a-z0-9-]+)'\)/g)) ids.add(m[1])
    expect(ids.size).toBeGreaterThan(12) // le test regarde bien quelque chose
    for (const id of ids)
      expect(HTML, `id="${id}" manque à index.html`).toContain(`id="${id}"`)
  })

  it('reste une couche de menu sans porte de sortie : on choisit, on ne ferme pas', () => {
    expect(MAIN).toMatch(/\{ id: 'mb-veil' \}/)
  })

  it('respecte le réglage « moins d’animations » : chaque mise en scène a son repli', () => {
    // la feuille de style de la cérémonie porte ses propres règles de
    // repli — sans elles, un joueur qui a demandé moins d'animations
    // verrait quand même la bannière claquer et les cartes se retourner
    const css = HTML.slice(HTML.indexOf('/* ==== LA CÉRÉMONIE DE FIN DE SALLE'), HTML.indexOf('/* ---- Le panneau du GÉNÉRATEUR'))
    expect(css.length).toBeGreaterThan(1000)
    expect(css).toContain('prefers-reduced-motion: reduce')
  })
})

// LE VERSEMENT « OÙ VERSER LE SURPLUS ? » (étape 2). Il se posait SOUS le
// bilan resté en grand : deux plaques à bocal et anneau SVG, des chiffres
// « avant → après », une jauge de 8 px — 789 px de scène pour 717 visibles
// à 1280 × 720, le bas des plaques coupé (inventaire). Le bilan s'en est
// allé ; puis, le 03/12, les deux cuves nues et le cercle au trait sont
// devenus un écran de RÉCOMPENSE : une goutte vivante entre deux cartes qui
// disent ce que chaque choix rapporte (game/versementVue.ts bâtit la scène,
// main.ts garde les crédits, la garde du geste, le son et la suite).
describe('la cérémonie — le versement', () => {
  it('le versement ne garde pas le bilan au-dessus de lui', () => {
    expect(corps('mbMontreVersement')).toMatch(/mbEl\('mb-releve'\)\.hidden = true|mbScene\.classList\.add\('mb-compact'\)/)
  })
  it('pose deux cartes à objet rendu : la bonbonne de route, la colonne cerclée de ses anneaux', () => {
    // la réserve EST la bonbonne (celle de l'ATH, celle du relevé) : elle
    // était une cuve à part, que rien d'autre dans le jeu ne montrait
    expect(VUE).toContain("cuveHTML('bonbonne', 'mb-v-res')")
    expect(VUE).toContain("cuveHTML('maitrise', 'mb-v-mai')")
    expect(VUE).toContain('anneauxHTML(')
    expect(VUE).toContain('colonneMaitrise(')
    // jamais une image cassée : la pose des cuves reste celle de main.ts
    expect(corps('mbMontreVersement')).toContain('poseVersement(etat, mbPoseCuve)')
  })
  it('chaque carte dit ce qu’elle rapporte : le genre, l’objet, le nom, la phrase, la mesure, le gain', () => {
    for (const c of ['mb-dest-genre', 'mb-dest-vitrine', 'mb-dest-nom', 'mb-dest-txt', 'mb-dest-mesure', 'mb-dest-gain', 'mb-dest-plus']) {
      expect(VUE, c).toContain(`class="${c}`)
      expect(HTML, c).toContain(`.${c} {`)
    }
    // ni la jauge de 8 px ni le bocal dessiné d'avant-hier ne reviennent
    expect(VUE).not.toContain('mb-dest-jauge')
    expect(VUE).not.toContain('mb-bocal')
    expect(HTML).not.toContain('.mb-dest-jauge')
    expect(HTML).not.toContain('.mb-bocal')
    // le chiffre seul sous la cuve (.mb-dest-val) est parti avec elle
    expect(HTML).not.toContain('.mb-dest-val')
  })
  it('crédite ce que les cartes annoncent : une seule lecture pour l’écran et pour la run', () => {
    const v = corps('mbMontreVersement')
    expect(v).toMatch(/const \{ verse, excedent: spill \} = lisVersement\(etat\)/)
    expect(v).toContain('run.bonbonneLiters = Math.min(cap, run.bonbonneLiters + verse)')
  })
  it('fait de la goutte une matière vivante : un noyau et des lobes fondus par un filtre, un cœur de lumière', () => {
    expect(VUE).toContain('<filter id="mb-goutte-fond"')
    expect(VUE).toContain('feGaussianBlur')
    expect(regle('.mb-goutte-matiere')).toMatch(/filter:\s*url\(#mb-goutte-fond\)/)
    for (const c of ['mb-goutte-noyau', 'mb-goutte-lobe', 'mb-goutte-bras', 'mb-goutte-coeur']) expect(VUE, c).toContain(c)
    // ses cotes tiennent à UN nombre : elle rapetisse d'un mot sur un petit écran
    expect(regle('.mb-versement')).toMatch(/--mb-g:\s*1px/)
    expect(regle('.mb-goutte-corps')).toMatch(/width:\s*calc\(176 \* var\(--mb-g\)\)/)
  })
  it('déverse la goutte dans la carte choisie, à sa voix — le feu et le plein tombent à l’impact', () => {
    const v = corps('mbMontreVersement')
    expect(v).toContain("sonCeremonie('deversement'")
    expect(v).not.toContain('sting-collecte') // les stings restent au rang, au record, au palier
    expect(v).toContain('vue.deverse(cote, fixe)')
    expect(VUE).toMatch(/--mb-niveau/) // le liquide de la cible monte
    // la trajectoire se MESURE au geste : un décalage écrit en dur manquait
    // la vitrine dès que la mise en page changeait
    expect(VUE).toMatch(/getBoundingClientRect\(\)[\s\S]*--mb-vol-x/)
    expect(regle('.mb-versement[data-verse] .mb-goutte-corps')).toMatch(/translate\(var\(--mb-vol-x, 0\), var\(--mb-vol-y, 0\)\)/)
    // l'impact : ni éclats ni plein avant que la goutte n'ait touché la cuve
    const impact = v.slice(v.indexOf('// L\'IMPACT'), v.indexOf('mbTimers.push(window.setTimeout(enchaine'))
    expect(impact).toContain('vue.impact(fixe)')
    expect(impact).toContain("sonCeremonie('plein')")
    expect(impact).toContain('mbEclate(c.vitrine')
    expect(impact).toContain('mbSecousse(')
    expect(v).toMatch(/window\.setTimeout\(enchaine, fixe \? 0 : IMPACT_MS\)/)
    // et la suite part de là, dans la même scène (la coulée de la maîtrise)
    expect(impact).toContain('mbVerseXp(avantXp, vue, cote)')
    // un geste pendant le déversement enchaîne (gesteAuVersement), une
    // seule fois ; la suite n'arrive que si la cérémonie en est encore là
    expect(v).toMatch(/=== 'enchaine'\) \{?\s*enchaine\(\)/)
    expect(v).toMatch(/if \(suivi \|\| !miseEnBonbonne \|\| mbEtape !== 'versement'\) return/)
  })
  it('garde la visée, la manette, la bonbonne pleine grisée et l’annonce du palier', () => {
    const v = corps('mbMontreVersement')
    for (const ev of ['pointerenter', 'pad-vise', 'focusin', 'pad-quitte']) expect(v, ev).toContain(`'${ev}'`)
    expect(VUE).toContain('mb-pauvre')
    expect(VUE).toContain('FRANCHI — TIRAGE OUVERT')
  })
  // la visée s'entend — mais le survol puis le focus d'une même carte en
  // donnaient deux : la goutte ne tombe que si la visée CHANGE de carte
  it('fait entendre la visée une fois par carte visée', () => {
    expect(corps('mbMontreVersement')).toMatch(/if \(cote && cote !== visee\) sonCeremonie\('visee'\)/)
  })
  // le focus posé d'office sur la réserve (pour qu'Entrée, Espace et A
  // trouvent une cible) déclenchait son focusin : l'orbe penchait vers la
  // réserve à l'ouverture, même pour un joueur à la souris qui n'avait rien
  // visé. Une vraie visée : le survol, la manette, la flèche, la tabulation.
  it('ne penche pas vers la carte que le focus d’ouverture désigne', () => {
    const v = corps('mbMontreVersement')
    expect(v).toMatch(/mbFocusOuverture = true;?\s*\n\s*[^\n]*\.focus\(\{ preventScroll: true \}\);?\s*\n\s*mbFocusOuverture = false/)
    expect(v).toMatch(/'focusin'[^\n]*\n?[^\n]*mbFocusOuverture/)
  })
  it('se vise aux flèches du clavier, comme à la croix de la manette', () => {
    const v = corps('mbMontreVersement')
    expect(v).toContain("'ArrowLeft'")
    expect(v).toContain("'ArrowRight'")
  })
  // la réserve était créditée au clic, la maîtrise seulement à
  // l'enchaînement (≤ 800 ms plus tard) — et l'enchaînement se tait si la
  // cérémonie s'est fermée entre-temps (un essai du pupitre) : le surplus
  // vers la maîtrise était perdu. Les deux crédits tombent au clic ; seule
  // la mise en scène attend
  it('crédite la maîtrise au clic, comme la réserve : seule la mise en scène attend', () => {
    const v = corps('mbMontreVersement')
    const clic = v.slice(v.indexOf("scene.addEventListener('click'"))
    expect(clic).toMatch(/run\.xp \+= spill[\s\S]*deverse\('g'/)
    expect(clic).toMatch(/run\.xp \+= b\.surplus[\s\S]*deverse\('d'/)
    // la mise en scène ne crédite plus : elle part de l'XP d'avant le clic
    expect(corps('mbVerseXp')).not.toMatch(/run\.xp \+=/)
    // ni la vue : elle ne connaît pas la run
    expect(VUE).not.toMatch(/\brun\./)
  })
  it('rend la bannière et le bandeau au palier qui suit', () => {
    const x = corps('mbVerseXp')
    expect(x).toContain("mbEl('mb-releve').hidden = false")
    expect(x).toContain("mbEl('mb-titre').textContent = 'SALLE FRANCHIE'")
  })
  it('n’écrit plus d’étiquette sous 10 px', () => {
    for (const s of ['.mb-goutte-nom', '.mb-dest-genre', '.mb-dest-plus']) {
      const t = /font-size:\s*calc\((\d+(?:\.\d+)?)px/.exec(regle(s))
      expect(t, s).not.toBeNull()
      expect(Number(t![1]), s).toBeGreaterThanOrEqual(10)
    }
  })
  // tout ce qui bouge au versement vit sous « no-preference » : sans
  // animation, la scène est d'emblée posée et le choix tombe sur son état
  // final (la garde « règle par règle », plus bas, le vérifie pour toute la
  // cérémonie ; celle-ci dit que le versement n'a plus besoin du repli)
  it('n’a plus rien à neutraliser dans le repli « moins d’animations »', () => {
    const moins = HTML.slice(HTML.indexOf("/* ---- MOINS D'ANIMATIONS : le jeu reste le même"))
    const repli = moins.slice(0, moins.indexOf('/* ---- Le panneau du GÉNÉRATEUR'))
    for (const s of ['.mb-goutte', '.mb-flux', '.mb-dest']) expect(repli, s).not.toMatch(new RegExp(`\\${s}\\b`))
    // et la vue pose l'état final d'un coup quand on le lui demande
    expect(VUE).toMatch(/if \(fixe \|\| !vue\) \{\s*\n\s*if \(val\) val\.textContent/)
    expect(VUE).toMatch(/if \(fixe \|\| !vue\) \{\s*\n\s*if \(a\) a\.textContent/)
  })
  // un téléphone couché (844 × 390) défilait : le genre et la phrase
  // s'effacent, la vitrine prend ce qui reste
  it('tient sur un téléphone couché sans ascenseur', () => {
    const bas = HTML.slice(HTML.indexOf('@media (max-height: 560px) and (min-width: 761px) {\n        /* le versement'))
    expect(bas.slice(0, 900)).toMatch(/\.mb-dest-genre, \.mb-dest-txt \{ display: none; \}/)
    expect(bas.slice(0, 900)).toMatch(/\.mb-versement \{ --mb-v-h: clamp\(/)
  })
})

// « MOINS D'ANIMATIONS », RÈGLE PAR RÈGLE. Les gardes d'avant cherchaient
// un nom de classe dans le dernier bloc de repli : elles passaient alors
// que l'orbe déversée filait encore (sa règle, plus spécifique, redéfinissait
// sa transition après le « transition: none » d'une classe seule) et que la
// colonne visée rejouait son entrée à chaque survol. Un @media n'ajoute
// aucune spécificité : un repli ne gagne que s'il vise le MÊME sélecteur,
// plus loin dans la feuille. Cette garde relève chaque règle de la
// cérémonie qui anime ou fait transiter quelque chose, et exige pour chacun
// de ses sélecteurs ce repli-là — ou que la règle vive sous
// « prefers-reduced-motion: no-preference ».
interface RegleCSS { selecteurs: string[]; corps: string; medias: string[]; pos: number }
function reglesCSS(source: string): RegleCSS[] {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, (m) => ' '.repeat(m.length))
  const regles: RegleCSS[] = []
  const pile: Array<{ prelude: string; pos: number }> = []
  let debut = 0
  for (let i = 0; i < css.length; i++) {
    const c = css[i]
    if (c === '{') {
      pile.push({ prelude: css.slice(debut, i).trim(), pos: i })
      debut = i + 1
    } else if (c === '}') {
      const b = pile.pop()
      const medias = pile.map((p) => p.prelude)
      // les images d'une @keyframes ne sont pas des règles
      if (b && !b.prelude.startsWith('@') && !medias.some((m) => m.startsWith('@keyframes')))
        regles.push({ selecteurs: b.prelude.split(',').map((x) => x.trim().replace(/\s+/g, ' ')), corps: css.slice(b.pos + 1, i), medias, pos: b.pos })
      debut = i + 1
    } else if (c === ';' && pile.length === 0) debut = i + 1
  }
  return regles
}
function trousDuRepli(source: string): string[] {
  const regles = reglesCSS(source)
  const reduit = (r: RegleCSS): boolean => r.medias.some((m) => m.includes('prefers-reduced-motion: reduce'))
  const tolere = (r: RegleCSS): boolean => r.medias.some((m) => m.includes('prefers-reduced-motion: no-preference'))
  const declare = (corps: string, prop: string): string | null => new RegExp(`(?:^|;|\\s)${prop}:\\s*([^;]+)`).exec(corps)?.[1].trim() ?? null
  const trous: string[] = []
  for (const r of regles) {
    if (reduit(r) || tolere(r)) continue
    for (const prop of ['animation', 'transition']) {
      const v = declare(r.corps, prop)
      if (v === null || /^none\b/.test(v)) continue
      for (const s of r.selecteurs) {
        const neutralise = regles.some((q) => reduit(q) && q.pos > r.pos && q.selecteurs.includes(s) && /^none\b/.test(declare(q.corps, prop) ?? ''))
        if (!neutralise) trous.push(`${prop} — ${s}`)
      }
    }
  }
  return trous
}
describe('la cérémonie — « moins d’animations », règle par règle', () => {
  it('voit le trou qu’un sélecteur plus spécifique creuse dans le repli', () => {
    // le cas de l'orbe déversée : la classe seule est neutralisée, la règle
    // plus spécifique ne l'est pas
    const piege =
      '.a { transition: opacity 1s; }\n.b .a { transition: transform 1s; }\n' +
      '@media (prefers-reduced-motion: no-preference) { .c { animation: x 1s; } }\n' +
      '@media (prefers-reduced-motion: reduce) { .a { transition: none; } }\n'
    expect(trousDuRepli(piege)).toEqual(['transition — .b .a'])
    // un repli écrit AVANT la règle perd à spécificité égale
    expect(trousDuRepli('@media (prefers-reduced-motion: reduce) { .a { animation: none; } }\n.a { animation: x 1s; }')).toEqual(['animation — .a'])
  })
  it('neutralise chaque animation et chaque transition de la cérémonie', () => {
    const css = HTML.slice(HTML.indexOf('/* ==== LA CÉRÉMONIE DE FIN DE SALLE'), HTML.indexOf('/* ---- Le panneau du GÉNÉRATEUR'))
    const animees = reglesCSS(css).filter((r) => /(?:^|;|\s)(?:animation|transition):\s*(?!none)/.test(r.corps))
    expect(animees.length).toBeGreaterThan(40) // la garde regarde bien quelque chose
    expect(trousDuRepli(css)).toEqual([])
  })
})

// LES SÉLECTEURS MORTS (relecture finale, m3). Laissés par les fusions et
// les lots successifs : une classe que plus personne ne pose (.mb-grande,
// que la base ajoutait au versement), une autre qu'aucun élément ne porte
// (.mb-ico), une transition de bordure sur une porte sans bordure. Ils ne
// font rien, mais font croire qu'ils font quelque chose.
describe('la cérémonie — pas de sélecteur mort', () => {
  it('ni .mb-grande, ni .mb-ico, ni bordure qui transite sur une porte sans bordure', () => {
    expect(HTML).not.toContain('mb-grande')
    expect(MAIN).not.toContain('mb-grande')
    expect(HTML).not.toMatch(/\.mb-ico\b(?!-)/)
    expect(regle('.mb-porte')).toMatch(/border:\s*0/)
    expect(regle('.mb-porte')).not.toContain('border-color')
  })
  // la taille et l'interlettrage de la question en compact ne s'écrivent
  // qu'une fois : la règle groupée qui les donnait aussi était écrasée
  it('la question en compact ne s’écrit qu’à un endroit, couleur comprise', () => {
    expect(HTML).not.toMatch(/\.mb-scene\.mb-question \.mb-titre,\s*\n\s*\.mb-scene\.mb-compact\.mb-question \.mb-titre/)
    // sa couleur l'emporte sur le titre replié (l'encre sourde). Son halo
    // menthe, lui, est parti avec le costume de station : à la charte de
    // l'accueil, aucun texte ne luit (21/11)
    expect(regle('.mb-scene.mb-compact.mb-question .mb-titre')).toMatch(/color:\s*var\(--mb-encre\)/)
    expect(regle('.mb-scene.mb-compact.mb-question .mb-titre')).not.toContain('text-shadow')
  })
})

// LES CONSTATS DE LA RELECTURE DU BILAN (F2) : trois règles que la cascade
// rendait muettes — une taille du Steam Deck qui écrasait celle des
// téléphones couchés, une bande de poutre trop large sur écran étroit, deux
// monnaies sans leur teinte. Le navigateur ne dit rien d'une règle perdue :
// on garde ce qui la fait gagner.
describe('la cérémonie — les règles que la cascade perdait', () => {
  const css = HTML.slice(HTML.indexOf('/* ==== LA CÉRÉMONIE DE FIN DE SALLE'), HTML.indexOf('/* ---- Le panneau du GÉNÉRATEUR'))
  /** la condition du @media qui enveloppe la première occurrence de `bout` */
  const media = (bout: string): string => {
    const i = css.indexOf(bout)
    expect(i, bout).toBeGreaterThan(-1)
    const m = css.lastIndexOf('@media (', i)
    return css.slice(m, css.indexOf('{', m))
  }
  /** le bloc d'un @media de la section, jusqu'à sa fermeture */
  const blocMedia = (condition: string): string => {
    const d = css.indexOf(`@media ${condition} {`)
    expect(d, condition).toBeGreaterThan(-1)
    return css.slice(d, css.indexOf('\n      }\n', d))
  }
  it('ne laisse pas la taille du Steam Deck écraser celle d’un téléphone couché', () => {
    // 844 × 390 : la règle des 761–1000 px ET celle des 820 px de haut
    // s'appliquent ; la seconde, écrite après, regrossissait le cœur
    // (260 au lieu de 230) et le sceau (136 au lieu de 124)
    expect(media('--mb-coeur-l: 260px')).toContain('min-width: 1001px')
    expect(media('--mb-sceau-l: 136px')).toContain('min-width: 1001px')
  })
  it('ne règle plus des bandes que le titre n’a plus', () => {
    // la bannière repliée (56 px de bande, 4 classes) l'emportait sur la
    // réduction à 36 px (1 classe) : la poutre débordait sur un téléphone.
    // Le titre n'est plus une poutre (21/11) : sans bandes de danger à
    // rentrer, plus aucune règle ne doit en régler la largeur — sept le
    // faisaient, d'un écran à l'autre
    expect(css).not.toContain('--mb-bande')
    // et le titre de la question retourne toujours à la ligne sur un téléphone
    expect(blocMedia('(max-width: 760px)')).toMatch(/\.mb-scene\.mb-compact\.mb-question \.mb-titre \{ white-space: normal; \}/)
  })
  it('donne sa teinte de liseré à chaque gain de la récolte', () => {
    const RECOLTE = readFileSync(new URL('./recolte.ts', import.meta.url), 'utf-8')
    const union = /cle: ((?:'[a-z]+'(?: \| )?)+)/.exec(RECOLTE)
    expect(union, 'le type des clés de Gain').not.toBeNull()
    const cles = [...union![1].matchAll(/'([a-z]+)'/g)].map((m) => m[1])
    expect(cles).toContain('instruments')
    for (const cle of cles) expect(regle(`.mb-cartouche-${cle}`), cle).toContain('--mb-liseret:')
  })
})

// LA CARTE DANS LA CÉRÉMONIE : le plan ne bouge pas sous le survol. Deux
// pannes vécues, deux garde-fous — la fiche qui passait d'une à trois
// lignes poussait la carte vers le bas (16/09) ; une ligne en nowrap plus
// longue que la scène élargissait la colonne « 1fr » de la grille, et la
// carte avec elle (mesuré à 1024 × 768 : 995 → 1067 px au survol d'AUCUNE
// TRANSFO, retour au survol suivant — le « léger décalage » à chaque
// changement de porte, 17/09). Vitest tourne sans navigateur : on garde
// les lignes qui tiennent la mise en page, pas les pixels.
describe('la cérémonie — la carte ne bouge pas sous le survol', () => {
  it('la fiche réserve ses trois lignes : elle ne pousse pas la carte', () => {
    expect(regle('.mb-station-fiche')).toMatch(/min-height:\s*calc\(3 \* 1\.55em\)/)
    expect(regle('.mb-station-fiche span')).toMatch(/white-space:\s*nowrap/)
    expect(regle('.mb-station-fiche span')).toMatch(/text-overflow:\s*ellipsis/)
  })

  it('la fiche ne mesure pas la colonne : une ligne trop longue se coupe, la carte garde sa largeur', () => {
    // « 1fr » vaut minmax(auto, 1fr) : le minimum « auto » lit la largeur
    // min-content de la fiche, donc sa ligne la plus longue en nowrap.
    // Sans « min-width: 0 », la colonne s'élargit à cette mesure à chaque
    // survol, et la carte (100 % de la colonne) suit.
    expect(regle('.mb-station-fiche')).toMatch(/min-width:\s*0/)
    expect(regle('.mb-station-fiche')).toMatch(/overflow:\s*hidden/)
  })
})

// LE CHOIX DE LA SALLE TIENT DANS L'ÉCRAN. « La page de choix des niveaux
// déborde souvent dans le bas de l'écran, il y a trop d'informations » (le
// joueur, 13/11) : au-dessus des portes s'empilaient le relevé de la salle
// déjà lue, la jauge de maîtrise, le rang des jauges, la consigne et une
// fiche réservée sous la mini-carte — à 1280 × 720, les portes passaient
// sous le bas de l'écran. L'étape a été épurée ; ces gardes tiennent
// l'épure, faute de navigateur pour mesurer les pixels sous Vitest.
describe('la cérémonie — le choix de la salle tient dans l’écran', () => {
  it('ni relevé, ni jauge de maîtrise, ni jauges, ni consigne au-dessus des portes', () => {
    for (const nom of ['mbMontreSallesVoie', 'mbMontreSalles']) {
      const f = corps(nom)
      expect(f, `${nom} retire le relevé`).toContain('mbReleveHors()')
      expect(f, `${nom} retire la jauge de maîtrise`).toContain(`mbEl('mb-etal').hidden = true`)
      expect(f, `${nom} remet la jauge mince`).not.toContain('mbJaugeMince()')
      expect(f, `${nom} remet le rang des jauges`).not.toContain('mbJauges()')
      expect(f, `${nom} remet une consigne`).not.toMatch(/Consigne/)
    }
  })

  it('la porte tient en une ligne courte : plus d’étiquette en pastille', () => {
    expect(corps('mbPorte')).not.toContain('mb-porte-tag')
    expect(corps('mbPorteNoeud')).not.toContain('mb-porte-tag')
    expect(regle('.mb-porte-ligne')).toMatch(/white-space:\s*nowrap/)
  })

  // une halte, le levier de « MODULE TRAVERSÉ » ou de la cache posent les
  // portes (et le plan) dans le même appel que le geste qui les ferme : un
  // A martelé ouvrait la première porte, encore invisible. Une rafale saute
  // une étape, pas deux — et la garde passe avant l'armement au doigt
  it('la porte et le plan ignorent le geste qui vient de les ouvrir', () => {
    for (const [nom, arme] of [
      ['mbPorte', 'if (!ouvre()) return'],
      ['mbPorteNoeud', 'if (!arme()) return'],
    ] as const) {
      const f = corps(nom)
      expect(f, nom).toMatch(/const ouvertA = performance\.now\(\)/)
      const garde = f.indexOf('if (gesteTropTot(performance.now(), ouvertA)) return')
      expect(garde, nom).toBeGreaterThan(-1)
      expect(garde, `${nom} : la garde avant l'armement`).toBeLessThan(f.indexOf(arme))
    }
    const c = corps('mbMontreCarte')
    expect(c).toMatch(/const ouvertA = performance\.now\(\)/)
    const choisit = c.slice(c.indexOf('const choisit = '))
    const garde = choisit.indexOf('if (gesteTropTot(performance.now(), ouvertA)) return')
    expect(garde, 'choisit garde le geste').toBeGreaterThan(-1)
    expect(garde, 'la garde avant la visée').toBeLessThan(choisit.indexOf('garde.clic('))
  })

  it('la mini-carte plafonne sa hauteur', () => {
    expect(regle('.mv-svg')).toMatch(/max-height:\s*22vh/)
    expect(corps('mbMontreSallesVoie')).not.toContain('visez une porte')
  })
  // « du texte qui apparaît au centre de la page quand on sélectionne un
  // tableau, il faut l'enlever » (le concepteur, 22/11) : la fiche de la
  // mini-carte (« VOIE DU HAUT · tableau du pool · ferme 10 cases ») est
  // partie ; la carte éteint toujours ce qu'une porte ferme
  it('ne pose plus de fiche sous la mini-carte quand on vise une porte ou une case', () => {
    expect(MAIN).not.toContain('ficheVoies')
    expect(MAIN).not.toContain('mv-fiche')
    expect(HTML).not.toContain('.mv-fiche')
    expect(corps('mbMontreSallesVoie')).toContain("classList.add('mv-perdu')")
  })
})

// LE VOCABULAIRE DE LA CÉRÉMONIE. « Tout est rectangulaire, carré… ça ne fait
// pas encore assez jeu vidéo » (le concepteur, 13/11) : la cérémonie était
// faite de rectangles arrondis et de pilules, et ses primitives (cadre,
// titre, cartouche, sceau, manomètre, verbe) s'étaient taillées en station —
// huit coins coupés, poutre rivetée, bandes de danger, leviers à reflet,
// lueurs menthe. Puis l'accueil a été refait, et « ce n'est plus cohérent
// avec la DA du nouveau menu principal » (le concepteur, 21/11) : les mêmes
// primitives reprennent SA charte. Ces gardes tiennent qu'aucune ne retombe
// dans l'arrondi NI dans le costume de station, et que chaque mise en scène
// a son repli « moins d'animations ».
describe('la cérémonie — le vocabulaire de la station', () => {
  const css = HTML.slice(HTML.indexOf('/* ==== LA CÉRÉMONIE DE FIN DE SALLE'), HTML.indexOf('/* ---- Le panneau du GÉNÉRATEUR'))
  const regle = (s: string): string => { const d = css.indexOf(`\n      ${s} {`); expect(d, s).toBeGreaterThan(-1); return css.slice(d, css.indexOf('}', d)) }
  it('taille ses cadres au coin coupé du verbe de l’accueil, pas à l’arrondi', () => {
    // UN coin, en haut à droite — celui de #start
    const coin = /clip-path:\s*polygon\(0 0, calc\(100% - var\(--mb-c\)\) 0, 100% var\(--mb-c\), 100% 100%, 0 100%\)/
    for (const s of ['.mb-coupe', '.mb-levier', '.mb-porte']) expect(regle(s), s).toMatch(coin)
    expect(HTML).toMatch(/#start \{[^}]*clip-path:\s*polygon\(0 0, calc\(100% - 14px\) 0, 100% 14px, 100% 100%, 0 100%\)/)
    expect(regle('#mb-veil')).toMatch(/--mb-chanfrein:\s*14px/)
    // le sceau reste un octogone : c'est un objet, pas un cadre
    expect(regle('.mb-sceau')).toMatch(/clip-path:\s*polygon\(/)
    expect(regle('.mb-levier')).not.toMatch(/border-radius:\s*999/)
    // les deux cadres (huit coins, deux coins en diagonale) n'en font plus qu'un
    expect(css).not.toMatch(/^\s*\.mb-coupe-diag\b/m) // plus aucune règle (un commentaire en garde la mémoire)
    expect(MAIN).not.toContain('mb-coupe-diag')
  })
  it('ne garde rien du costume de station', () => {
    // les bandes de danger et les rivets de la poutre, le reflet du levier,
    // la grille et le balayage du fond, la ligne de lecture des portes,
    // l'orbe qui battait, la plaque qui respirait
    for (const mort of ['--mb-bande', '--mb-ocre', 'repeating-linear-gradient', 'mb-levier-reflet', 'mb-derive', 'mb-balaye', 'mb-scan', 'mb-goutte-bat', 'mb-dest-respire', 'crt-eclat'])
      expect(css, mort).not.toContain(mort)
    expect(css).not.toMatch(/\.mb-fond::(?:before|after)/)
    expect(css).not.toMatch(/\.mb-(?:poutre|levier)::(?:before|after)/)
  })
  it('ne fait luire aucun texte : une ombre ne sert qu’à lire sur une image', () => {
    const ombres = [...css.matchAll(/text-shadow:\s*([^;]+);/g)].map((m) => m[1].trim())
    expect(ombres.length).toBeGreaterThan(0) // la garde regarde bien quelque chose
    for (const o of ombres) expect(o === 'none' || /^0 1px \dpx rgba\(0, 0, 0, 0\.\d+\)$/.test(o), o).toBe(true)
  })
  it('n’a qu’un aplat, le verbe, à la teinte et à l’encre de COMMENCER', () => {
    expect(regle('.mb-levier')).toMatch(/--mb-levier-teinte:\s*var\(--specimen\)/)
    expect(regle('.mb-levier')).toMatch(/background:\s*var\(--mb-levier-teinte\)/)
    expect(regle('.mb-levier')).toMatch(/color:\s*var\(--mb-coque-noire\)/)
    expect(regle('#mb-veil')).toMatch(/--mb-coque-noire:\s*var\(--void\)/)
    // visé, il s'éclaircit comme lui (le chanfrein rogne le liseré)
    expect(css).toMatch(/\.mb-levier:hover, \.mb-levier:focus-visible, \.mb-levier\.pad-focus \{ background: var\(--glow\); outline: none; \}/)
    // le verbe du bilan n'est plus éteint en acier
    expect(regle('.mb-passer')).not.toContain('--mb-levier-teinte')
  })
  it('pose sur chaque choix la visée des lieux de l’accueil : un voile, deux équerres', () => {
    const visee = regle('#mb-veil').match(/--mb-visee:([^;]+);/)?.[1] ?? ''
    expect(visee.match(/left top/g)?.length).toBe(2) // l'équerre du haut à gauche
    expect(visee.match(/right bottom/g)?.length).toBe(2) // celle du bas à droite
    expect(visee).toContain('var(--mb-voile)')
    for (const s of ['.mb-porte', '.mb-dest', '.mb-offre'])
      expect(css, s).toMatch(new RegExp(`\\${s}[^{}]*\\.pad-focus \\{[^}]*background:\\s*var\\(--mb-visee\\)`))
    // la carte du tirage garde son corps SOUS la visée
    expect(css).toMatch(/\.mb-pli \.crt-draft\.pad-focus \{[^}]*background:\s*var\(--mb-visee\), var\(--mb-coque\)/)
  })
  it('donne un repli « moins d’animations » à chaque primitive animée', () => {
    const moins = css.slice(css.lastIndexOf('prefers-reduced-motion: reduce'))
    for (const s of ['.mb-sceau', '.mb-cartouche', '.mb-poutre', '.mb-levier', '.mb-mano']) expect(moins, s).toContain(s)
  })
  // posée à une largeur (min(100 %, 940 px) en bannière), la poutre ajoutait
  // ses 2 × 143 px de rembourrage PAR-DESSUS : elle débordait la scène de
  // 46 px à 1280 × 720 (mesuré au banc : 1270 px de contenu pour 1224)
  it('compte le rembourrage de la poutre dans sa largeur : elle ne déborde pas', () => {
    expect(regle('.mb-poutre')).toMatch(/box-sizing:\s*border-box/)
  })
})

// LE BILAN « SALLE FRANCHIE ». Il se lisait comme un tableau de bord : une
// médaille ronde, un flacon en rectangle, trois lignes à barre de 6 px, des
// tuiles qui répétaient à chaque salle un paragraphe sur l'usage de la
// monnaie, des émojis (💧 ⏱ ❖ 🧊) ; et il ne se passait qu'au pointeur —
// ni Entrée, ni Espace, ni A n'y faisaient rien (inventaire, étape 1). Il
// devient une scène à UN héros, la bonbonne, et un levier qu'on presse.
describe('la cérémonie — le bilan « SALLE FRANCHIE »', () => {
  it('ne s’allonge pas : la lecture est finie au plus tard à 4,9 s', () => {
    expect(TEMPS_BILAN.lu).toBeLessThanOrEqual(4900)
  })
  // Le bilan passait SEUL au versement à 4,9 s : le rang, le record et les
  // gains partaient avant d'être lus. Il attend désormais un geste — aucun
  // minuteur de la lecture n'ouvre le versement, seul mbSauteBilan le fait.
  it('ne passe jamais seul : aucun minuteur n’ouvre le versement', () => {
    const bilan = corps('montreMiseEnBonbonne')
    expect(bilan).not.toMatch(/mbMontreVersement/)
    expect(corps('mbSauteBilan')).toMatch(/mbMontreVersement\(\)/)
  })
  it('le levier dit PASSER pendant la lecture, CONTINUER une fois lue', () => {
    const bilan = corps('montreMiseEnBonbonne')
    expect(bilan).toMatch(/mbEl\('mb-passer'\)\.textContent = 'PASSER ▸'/)
    expect(bilan).toMatch(/apres\(TEMPS_BILAN\.lu, \(\) => \{\s*mbEl\('mb-passer'\)\.textContent = 'CONTINUER ▸'/)
    // le levier ressert au palier : il y revient avec son premier mot
    expect(corps('mbFigeBilan')).toMatch(/mbEl\('mb-passer'\)\.textContent = 'PASSER ▸'/)
  })
  it('se passe d’un geste : le levier est un bouton focalisé à l’ouverture', () => {
    expect(HTML).toMatch(/<button[^>]*id="mb-passer"/)
    expect(corps('montreMiseEnBonbonne')).toMatch(/mbEl\('mb-passer'\)\.focus\(/)
  })
  it('saute une étape et une seule, même sous les gestes en rafale', () => {
    expect(corps('mbSauteBilan')).toMatch(/if \(mbEtape !== 'bilan'\) return/)
  })
  it('n’a plus aucun émoji dans le bilan', () => {
    const coque = HTML.slice(HTML.indexOf('id="mb-releve"'), HTML.indexOf('id="mb-etal"'))
    expect(coque).not.toMatch(/\p{Extended_Pictographic}/u)
  })

  // le levier, la touche et le clic qui le pressent mènent tous au même saut
  it('le clic du levier et le toucher de la scène appellent le même saut', () => {
    expect(MAIN).toMatch(/mbEl\('mb-passer'\)\.addEventListener\('click', mbSauteBilan\)/)
    const toucher = MAIN.slice(MAIN.indexOf("mbVeil?.addEventListener('pointerdown'"))
    expect(toucher.slice(0, 400)).toContain('mbSauteBilan()')
  })
  // ESPACE ÉTAIT AU JEU : la table des commandes en fait la PAUSE, et
  // input.ts l'annule (preventDefault) sur window — un bouton ne s'actionne
  // pas sur une touche annulée. C'est input.ts qui laisse les touches du
  // voile à la cérémonie (cibleHorsJeu, input.spec.ts) ; le voile ne coupe
  // plus leur remontée, qui les cachait au réveil du son (eveilAudio) et à
  // l'aide clavier du dossier. Une touche TENUE (répétition) n'actionne
  // toujours pas la cible suivante.
  it('laisse Entrée et Espace à ses boutons sans les cacher au reste, et ignore une touche tenue', () => {
    const touches = MAIN.slice(MAIN.indexOf("mbVeil?.addEventListener('keydown'"))
    expect(touches.length).toBeLessThan(MAIN.length)
    const h = touches.slice(0, touches.indexOf('\n})\n'))
    expect(h).not.toContain('stopPropagation()')
    expect(h).toMatch(/e\.repeat\)? e\.preventDefault\(\)/)
    const INPUT = readFileSync(new URL('./input.ts', import.meta.url), 'utf-8')
    const clavier = INPUT.slice(INPUT.indexOf("window.addEventListener('keydown'"))
    expect(clavier.slice(0, 400)).toContain('if (cibleHorsJeu(e.target')
  })
  // le second geste d'une rafale (double clic, A martelé) tombait sur la
  // première cuve, que le versement venait de poser sous le doigt
  it('le versement n’obéit pas au geste qui vient de l’ouvrir', () => {
    const v = corps('mbMontreVersement')
    expect(v).toMatch(/gesteAuVersement\(performance\.now\(\), mbVersementOuvertA, /)
    expect(v).toMatch(/\.focus\(\{ preventScroll: true \}\)/)
  })

  it('met en scène la bonbonne, son manomètre, le sceau du rang et les cartouches', () => {
    const f = corps('montreMiseEnBonbonne')
    expect(f).toContain("cuveHTML('bonbonne', 'mb-eau')")
    expect(f).toContain('sceauHTML(verdict.rang)')
    expect(f).toContain('cartoucheHTML')
    expect(HTML).toMatch(/<header class="mb-banniere mb-poutre"/)
    expect(HTML).toMatch(/<svg class="mb-mano" id="mb-mano"/)
    expect(HTML).toMatch(/class="mb-rang mb-sceau" id="mb-rang"/)
    expect(MAIN).not.toContain('function mbGainHTML')
  })
  // LA BONBONNE AVANT SES IMAGES (point de vigilance n° 1) : les rendus de
  // l'atelier n'étaient pas livrés, et Chrome dessinait à leur place l'icône
  // d'image cassée, cadre compris, au cœur du héros (vu au banc, 13/11). Une
  // image en échec se cache, la silhouette CSS tient la place jusqu'au dos.
  it('pose ses cuves sans jamais montrer une image cassée', () => {
    expect(corps('montreMiseEnBonbonne')).toContain("mbPoseCuve(mbEl('mb-bonbonne'), cuveHTML('bonbonne', 'mb-eau'))")
    const pose = corps('mbPoseCuve')
    expect(pose).toMatch(/'error'/)
    expect(pose).toMatch(/\.hidden = true/)
    expect(pose).toContain('mb-cuve-rendue')
    expect(HTML).toMatch(/\.mb-cuve::before,\s*\.mb-cuve::after \{[^}]*clip-path:\s*polygon\(/)
    expect(HTML).toMatch(/\.mb-cuve\.mb-cuve-rendue::before[^{]*\{[^}]*display: none/)
  })
  it('n’a plus ni lignes à barre ni titre de récolte', () => {
    expect(HTML).not.toContain('id="mb-lignes"')
    expect(HTML).not.toContain('id="mb-recolte-titre"')
    expect(MAIN).not.toContain("mbEl('mb-lignes')")
  })
  it('fait sonner chaque geste de sa voix', () => {
    const f = corps('montreMiseEnBonbonne')
    for (const v of ['sceau', 'compteur', 'cartouche']) expect(f, v).toContain(`sonCeremonie('${v}'`)
    expect(corps('mbSauteBilan')).toContain("sonCeremonie('levier'")
    // la sonde de la console n'a plus de raison d'être : la voix sert
    expect(MAIN).not.toContain('__sonCeremonie')
  })
  // le constat de la relecture du vocabulaire : un nom de rang trop long
  // descendait sous 10 px. (L'autre constat — 143 px de bande par côté de
  // la poutre sur un téléphone — est parti avec les bandes, le 21/11.)
  it('borne le mot du sceau à 10 px', () => {
    expect(regle('.mb-sceau-mot')).toMatch(/font-size:\s*max\(calc\(10px \* var\(--ui\)\)/)
  })
})

// LES FINS DE PARTIE (lot E). La descente bouclée — le plus grand moment
// du jeu —, la défaite définitive et « échantillon dispersé — reprise »
// s'affichaient dans #overlay : un rectangle, un paragraphe gris, un
// bouton. Elles deviennent des scènes du voile. Ce qui ne doit pas casser :
// la cinématique joue AVANT, la sauvegarde s'efface à la défaite, le levier
// fait ce que faisait le bouton de l'overlay (resetAction), et le voile est
// rendu propre à la cérémonie suivante.
describe('la cérémonie — les fins de partie', () => {
  it('la descente bouclée, la défaite et la reprise ne passent plus par l’overlay brut', () => {
    expect(corps('afficheDispersion')).not.toContain('showOverlay(')
    expect(corps('afficheDispersion')).toContain('mbMontreFinDescente(')
    expect(MAIN).not.toMatch(/showOverlay\(\s*'LA DESCENTE EST BOUCLÉE'/)
  })
  it('la scène de fin se quitte d’un geste', () => {
    expect(corps('mbMontreFinDescente')).toMatch(/\.focus\(/)
  })
  it('ouvre le voile à l’étape de fin : l’image rendue, la poutre, le relevé, un levier', () => {
    const f = corps('mbMontreFinDescente')
    expect(f).toContain("mbEtape = 'fin'")
    expect(f).toContain('mbVeil.hidden = false')
    expect(f).toContain('SCENES_FIN[issue]')
    expect(f).toContain('finDescenteHTML(')
    expect(f).toMatch(/className = 'mb-levier/)
    expect(f).toContain("sonCeremonie('levier')")
    expect(f).toContain("sonCeremonie('sceau'")
    // la poutre de la bannière porte le titre
    expect(HTML).toMatch(/<header class="mb-banniere mb-poutre" id="mb-banniere">/)
  })
  it('joue toujours la cinématique, et n’ouvre la scène qu’après elle', () => {
    // la scène s'ouvre quand la promesse de la cinématique se règle (tenue
    // ou rompue : une cinématique en panne ne doit pas laisser l'écran vide)
    const d = corps('afficheDispersion')
    expect(d).toMatch(/const ouvre = \(\): void => \{[^}]*mbMontreFinDescente\('perdue'/)
    expect(d).toContain("void joueMoment('run-perdue').then(ouvre, ouvre)")
    expect(MAIN).toMatch(/const ouvreFin = \(\): void => \{[^}]*mbMontreFinDescente\('bouclee'/)
    expect(MAIN).toContain("void joueMoment('expedition-achevee').then(ouvreFin, ouvreFin)")
  })
  it('efface toujours la sauvegarde à la défaite définitive', () => {
    const d = corps('afficheDispersion')
    expect(d.indexOf('effaceRun()')).toBeGreaterThan(-1)
    expect(d.indexOf('effaceRun()')).toBeLessThan(d.indexOf("mbMontreFinDescente('perdue'"))
  })
  it('suit le chemin du bouton de l’overlay, aux trois endroits', () => {
    const appels = MAIN.match(/mbMontreFinDescente\('(?:bouclee|perdue|reprise)'[^\n]*/g) ?? []
    expect(appels.length).toBe(3)
    for (const a of appels) expect(a).toContain('resetAction')
    // resetAction ferme la scène AVANT de se taire sous la cérémonie : sans
    // cela, le levier (et R) ne feraient plus rien
    const ra = corps('resetAction')
    expect(ra.indexOf('mbFinOuverte()')).toBeGreaterThan(-1)
    expect(ra.indexOf('mbFinOuverte()')).toBeLessThan(ra.indexOf('if (miseEnBonbonne) return'))
    // quitter la descente ferme la scène comme il fermait l'overlay
    expect(corps('quitteAuMenu')).toContain('mbFinOuverte()')
  })
  it('rend le voile propre à la cérémonie suivante', () => {
    const f = corps('fermeMiseEnBonbonne')
    expect(f).toContain("mbVeil.classList.remove('mb-fin-descente')")
    expect(f).toContain("mbEl('mb-fin-vue').hidden = true")
  })
  // une animation CSS portée par une classe laissée en place REJOUE quand
  // le voile repasse de hidden à visible : « FUITE Nº X », chaque
  // bilan, le plan de départ s'ouvraient sur un éclair blanc que personne
  // n'avait demandé (vérifié dans Chromium 151)
  it('éteint le flash en fermant : il ne rejoue pas à la réouverture du voile', () => {
    expect(corps('fermeMiseEnBonbonne')).toContain("mbEl('mb-flash').classList.remove('mb-on')")
  })
  it('laisse les fins d’essai, d’éditeur et de mini-jeu en test sur l’overlay', () => {
    expect(MAIN).toMatch(/showOverlay\(\s*r\.titre,/)
    expect(MAIN).toMatch(/showOverlay\(\s*fromEditor \? 'TABLEAU FRANCHI'/)
  })
  it('pose l’image de fin derrière la scène, visible même sans animation', () => {
    expect(HTML).toMatch(/<div class="mb-fin-vue" id="mb-fin-vue" hidden aria-hidden="true"><img alt="" draggable="false"><\/div>/)
    // un élément qui ne paraît que par son animation doit être là quand
    // l'animation est coupée : la règle de base ne le cache pas
    expect(regle('.mb-fin-vue')).not.toMatch(/opacity:\s*0[;\s]/)
    expect(regle('.mb-fin-tampon')).not.toMatch(/opacity:\s*0[;\s]/)
    // à 16:10 (Steam Deck), « cover » rognait 71 px de chaque côté et coupait
    // le nez de la capsule : l'image entière, sur le noir
    expect(regle('.mb-fin-vue img')).toMatch(/object-fit:\s*contain/)
  })
  it('ne laisse pas un geste en rafale presser le levier avant qu’il ait paru', () => {
    const f = corps('mbMontreFinDescente')
    expect(f).toMatch(/const ouvertA = performance\.now\(\)/)
    expect(f).toMatch(/if \(!levierFinPret\(performance\.now\(\), ouvertA, sansAnimation\(\)\)\) return/)
    // le délai du levier dans la feuille est celui que la règle attend
    const d = /animation-delay:\s*([\d.]+)s/.exec(regle('.mb-fin-levier'))
    expect(d, 'animation-delay de .mb-fin-levier').not.toBeNull()
    expect(Math.round(Number(d![1]) * 1000)).toBe(LEVIER_FIN_MS)
  })
  it('se ferme partout où l’overlay qu’elle remplace se retirait', () => {
    // Échap ouvre la fiche pendant la scène ; lancer une salle ou l'éditeur
    // depuis la fiche laissait le voile par-dessus, le jeu figé
    const fonctions: string[] = []
    let i = MAIN.indexOf("overlay.classList.remove('visible')")
    while (i > -1) {
      const f = /\n(?:async )?function (\w+)\(/g
      let nom = ''
      for (const m of MAIN.slice(0, i).matchAll(f)) nom = m[1]
      fonctions.push(nom)
      i = MAIN.indexOf("overlay.classList.remove('visible')", i + 1)
    }
    // la boucle de jeu retire l'overlay quand aucune fin n'est à l'écran :
    // elle ne doit pas fermer une scène de fin
    const ouvreurs = [...new Set(fonctions)].filter((n) => n !== 'corpsImage')
    for (const n of ['restart', 'openEditor', 'openEditeurCarte', 'avanceSalle', 'quitteAuMenu', 'resetAction'])
      expect(ouvreurs, n).toContain(n)
    for (const n of ouvreurs) {
      const debut = MAIN.search(new RegExp(`\\n(?:async )?function ${n}\\(`))
      expect(MAIN.slice(debut, MAIN.indexOf('\n}\n', debut)), n).toContain('mbFinOuverte()')
    }
  })
  it('n’écrit pas d’étiquette sous 10 px', () => {
    for (const s of ['.mb-fin-salles figcaption', '.mb-fin-tampon']) {
      const t = /font-size:\s*calc\((\d+(?:\.\d+)?)px/.exec(regle(s))
      expect(t, s).not.toBeNull()
      expect(Number(t![1]), s).toBeGreaterThanOrEqual(10)
    }
  })
})

// LE PALIER « LA MAÎTRISE MONTE » (étape 3). Une jauge horizontale en
// rectangle arrondi, deux cercles de bornes, un paragraphe qui expliquait
// la maîtrise à chaque salle ; la bande du palier, un ruban flou ; et
// l'étape ne se passait d'aucun geste (inventaire, étape 3). Le héros
// devient la colonne de maîtrise du versement : le liquide monte, l'anneau
// du palier franchi se brise.
// PUIS L'ÉCRAN À PART DISPARAÎT (03/12) : la colonne y était posée seule
// sur un écran vide, le liquide y montait une SECONDE fois (la carte du
// versement venait de le montrer), une poutre passait devant elle à
// l'instant où son anneau se brisait, et le levier PASSER était l'élément
// le plus lumineux de l'écran. La montée se joue désormais DANS la carte
// choisie du versement, venue au centre ; le palier prend le titre.
describe('la cérémonie — le palier', () => {
  it('n’explique plus la maîtrise en paragraphe : la phrase passe dans l’infobulle', () => {
    const phrase = 'les litres qu’on y verse'
    let n = 0
    for (let i = HTML.indexOf(phrase); i >= 0; i = HTML.indexOf(phrase, i + 1)) {
      n++
      const avant = HTML.slice(HTML.lastIndexOf('<', i), i)
      expect(avant, 'la phrase hors d’un attribut title').toMatch(/\btitle="[^"]*$/)
    }
    expect(n).toBeGreaterThan(0)
  })
  it('joue la montée DANS la carte choisie du versement, plus sur un écran à part', () => {
    const f = corps('mbAnimeEtalonnage')
    expect(f).toContain('vue.coulee') // la colonne de la carte, pas une seconde cuve
    expect(f).toContain('couleeColonne(') // la fenêtre figée, le réarmement
    expect(f).not.toContain('cuveHTML(')
    expect(f).not.toContain('mbPoseCuve(')
    expect(VUE).toContain('anneauxHTML(')
    expect(VUE).toContain("classList.add('mb-dest-coule')")
    // la colonne à part, sa cuve, son tampon et son gain sont partis
    for (const c of ['mb-etal-colonne', 'mb-etal-fluide', 'mb-etal-tampon', 'mb-etal-gain', 'mb-etal-tube']) {
      expect(HTML, c).not.toContain(c)
      expect(MAIN, c).not.toContain(c)
    }
    // la scène du versement RESTE pendant la coulée : l'hôte des cartes ne
    // se vide qu'à la suite
    const x = corps('mbVerseXp')
    expect(x.indexOf('mbAnimeEtalonnage(')).toBeGreaterThan(-1)
    expect(x.indexOf("mbCartes().innerHTML = ''")).toBeGreaterThan(x.indexOf('mbAnimeEtalonnage('))
  })
  // seule en scène, l'élue vient au centre et grandit ; translate et scale,
  // pas transform : l'élan de l'élue (crt-elue) anime transform, et l'aurait
  // écrasé. Le grandissement se mesure à ce que l'écran laisse SOUS elle
  // (grandie d'office, son pied passait sous le bord d'un téléphone)
  it('amène la carte élue au centre, et ne la grandit que s’il y a la place', () => {
    const r = regle('.mb-versement[data-centre] .mb-dest-elue')
    expect(r).toMatch(/translate:\s*var\(--mb-centre-x/)
    expect(r).toMatch(/scale:\s*var\(--mb-centre-k\)/)
    expect(r).not.toMatch(/\btransform:/)
    expect(VUE).toMatch(/getBoundingClientRect\(\)[\s\S]*--mb-centre-x/)
    expect(VUE).toMatch(/innerHeight[\s\S]*MARGE_BAS[\s\S]*--mb-centre-k/)
    expect(VUE).toMatch(/ELAN_ELUE/) // l'élan de l'élue compte dans la mesure
    // la scène rognait ce qui dépasse de sa boîte : elle laisse sortir la
    // carte grandie, et seulement elle
    expect(regle('.mb-scene:has(.mb-versement[data-grandit])')).toMatch(/overflow:\s*visible/)
  })
  // la réserve presque pleine déborde : la maîtrise reste en scène, sa
  // carte annonce l'excédent (plus le surplus entier), et la coulée attend
  // que la bonbonne soit pleine
  it('garde la maîtrise en scène quand la réserve déborde, et y coule l’excédent', () => {
    expect(VUE).toMatch(/l\.excedent > 0\.01\) \{\s*\n\s*scene\.dataset\.deborde = ''/)
    // (le temps que la bonbonne se remplisse, sa carte promettait encore le
    // surplus entier, palier compris, pour un choix qu'on n'avait pas fait)
    expect(VUE).toContain('gain.textContent = `+${virgule(l.excedent)} L`')
    expect(VUE).toContain('coulee.fenetre(colonneMaitrise(e.xp), e.xp, e.xp + l.excedent)')
    expect(HTML).toContain(".mb-versement[data-verse='g']:not([data-deborde]) .mb-dest-maitrise,")
    expect(corps('mbAnimeEtalonnage')).toMatch(/cote === 'g' && !sansAnimation\(\)\) mbTimers\.push\(window\.setTimeout\(lance, DEBORDE_MS\)\)/)
  })
  it('brise l’anneau du palier franchi, à sa voix', () => {
    const f = corps('mbAnimeEtalonnage')
    expect(f).toContain('mb-anneau-casse')
    expect(f).toContain("sonCeremonie('palier'")
    expect(f).toContain("sonCeremonie('compteur'")
    expect(f).toContain("bande.ponctuation('sting-record'") // le sting reste au palier
    expect(regle('.mb-anneau.mb-anneau-casse')).toMatch(/animation:/)
  })
  // la poutre traversait l'écran à mi-hauteur : devant la colonne, à
  // l'instant où son anneau se brisait
  it('fête le palier dans le titre et sur la carte, sans rien faire passer devant la colonne', () => {
    expect(HTML).not.toContain('mb-palier-eclair')
    expect(MAIN).not.toContain('mb-palier-eclair')
    const t = corps('mbTitrePalier')
    expect(t).toContain('`PALIER ${no} — TIRAGE OUVERT`')
    expect(t).toContain("classList.add('mb-titre-palier')")
    expect(HTML).toMatch(/\.mb-titre-palier \.mb-titre \{ color: var\(--mb-or\); \}/) // l'ambre de ce qui se gagne
    const f = corps('mbAnimeEtalonnage')
    expect(f).toContain('mbTitrePalier(no)')
    expect(f).toContain('c.palier(no)') // la ligne de pied de la carte se tamponne
    expect(VUE).toContain("classList.add('mb-dest-tampon')")
    // le titre ambré ne déteint pas sur l'étape suivante
    expect(corps('mbCartes')).toContain("'mb-titre-palier'")
  })
  it('se passe d’un geste, une étape et une seule', () => {
    const s = corps('mbSauteEtalonnage')
    expect(s).toMatch(/if \(mbEtape !== 'etalonnage'/)
    // le geste qui a fini le versement n'est pas celui qui passe le palier
    expect(s).toContain('gesteTropTot(performance.now(), mbEtalOuvertA)')
    expect(s).toContain("sonCeremonie('levier'")
    const f = corps('mbAnimeEtalonnage')
    // plus de levier PASSER : sa venue décalait la carte en pleine coulée.
    // Le geste tombe sur la carte, qui garde le focus du choix (Entrée,
    // Espace et A y cliquent), ou sur le voile
    expect(f).not.toContain('mb-passer')
    expect(MAIN).not.toMatch(/mbEl\('mb-passer'\)\.addEventListener\('click', mbSauteEtalonnage\)/)
    const v = corps('mbMontreVersement')
    expect(v).toMatch(/if \(mbEtape === 'etalonnage'\) \{\s*mbSauteEtalonnage\(\)/)
    expect(v).toMatch(/c\.btn\.focus\(\{ preventScroll: true \}\)/)
    // sauté, l'état final se tient le temps d'une garde avant le tirage :
    // le second geste d'une rafale ne tombe pas sur une carte
    expect(f).toMatch(/GARDE_GESTE_MS/)
    const toucher = MAIN.slice(MAIN.indexOf("mbVeil?.addEventListener('pointerdown'"))
    expect(toucher.slice(0, 400)).toContain('mbSauteEtalonnage()')
  })
  // en grand, la colonne restait au-dessus du tirage : 730 px de scène
  // pour 717 visibles à 1280 × 720 (banc, 13/11)
  it('retire la scène du versement quand la suite part', () => {
    const f = corps('mbAnimeEtalonnage')
    const part = f.slice(f.indexOf('const part = '), f.indexOf('onDone()', f.indexOf('const part = ')))
    expect(part).toContain('vue.arrete()')
    // partie une fois, et seulement si la cérémonie en est encore là
    expect(part).toMatch(/if \(parti \|\| !miseEnBonbonne \|\| mbEtape !== 'etalonnage'\) return/)
  })
  // à la fin de la salle, la maîtrise tient en UNE ligne : la colonne
  // « repliée », tampon compris, poussait les portes sous le bas d'un écran
  // de 800 px, et son compte rejouait un saut doré
  it('garde la maîtrise en une ligne à la fin de la salle, sans colonne ni saut doré', () => {
    const j = corps('mbJaugeMince')
    expect(j).toContain("mbEl('mb-etal').hidden = false")
    expect(j).toContain('mbPeintEtal(run.xp)')
    expect(HTML).not.toContain('.mb-etal-palier.saute')
    expect(MAIN).not.toContain("classList.add('saute')")
    expect(HTML).toContain('<div class="mb-etal-barre" aria-hidden="true"><i id="mb-etal-barre"></i></div>')
  })
  it('n’écrit plus d’étiquette sous 10 px', () => {
    for (const s of ['.mb-etal-nom', '.mb-etal-palier.d b']) {
      const t = /font-size:\s*calc\((\d+(?:\.\d+)?)px/.exec(regle(s))
      expect(t, s).not.toBeNull()
      expect(Number(t![1]), s).toBeGreaterThanOrEqual(10)
    }
  })
})

// « MODULE TRAVERSÉ » (étape 5). La fin de module était une plaque arrondie
// de tableau de bord : une coche dans un octogone menthe, des pastilles de
// salle en rectangles à étoiles, des tuiles en deux colonnes et une pilule
// qui respirait (inventaire, étape 7). Elle devient une scène de station :
// le sceau du module en héros, une rangée de petits sceaux de rang (un par
// salle, teinté de son régime), les gains en cartouches, un levier.
describe('la cérémonie — « MODULE TRAVERSÉ »', () => {
  it('pose le sceau du module en héros, et les gains en cartouches', () => {
    expect(corps('mbMontreBilanModule')).toContain('cartoucheHTML(')
    expect(corps('mbMontreBilanModule')).toContain("sceauHTML('module')")
    expect(corps('mbMontreBilanModule')).not.toContain('mbGainHTML(')
  })
  it('range les salles en petits sceaux de rang teintés, avec le code et les litres', () => {
    const f = corps('mbMontreBilanModule')
    expect(f).toContain('sceauHTML(p.rang)')
    expect(f).toMatch(/--mb-rang:\$\{p\.teinte\}/)
    expect(f).toContain('p.code')
    expect(f).toContain('p.litres')
    // le régime se lit au sceau (et dans l'infobulle) : plus d'étoiles en texte
    expect(f).not.toContain("'★'.repeat")
  })
  it('n’a plus ni émoji ni coche dans son gabarit', () => {
    expect(corps('mbMontreBilanModule')).not.toMatch(/\p{Extended_Pictographic}|✓/u)
  })
  // le sceau rendu de cinq rangs est un acier neutre que --mb-rang teinte :
  // sans teinte à lui, le sceau du module prendrait celle de la dernière
  // salle, restée sur le voile
  it('donne au sceau du module sa propre teinte', () => {
    expect(regle('.mb-module-sceau')).toMatch(/--mb-rang:/)
  })
  it('se passe d’un geste : un levier focalisé, à sa voix', () => {
    const f = corps('mbMontreBilanModule')
    expect(f).toContain('mb-levier')
    expect(f).not.toContain("'mb-continuer'")
    expect(f).toMatch(/\.focus\(\{ preventScroll: true \}\)/)
    expect(f).toContain("sonCeremonie('levier'")
  })
  // le geste qui ferme l'étape d'avant (A martelé, double clic, Entrée)
  // trouverait le levier sous lui, focalisé : il sauterait le bilan du
  // module sans qu'on l'ait vu. Une rafale saute une étape, pas deux.
  it('ignore le geste qui vient de l’ouvrir', () => {
    const f = corps('mbMontreBilanModule')
    expect(f).toMatch(/const ouvertA = performance\.now\(\)/)
    expect(f).toMatch(/gesteTropTot\(performance\.now\(\), ouvertA\)\) return/)
  })
  // le choc part à l'impact du sceau ; si le joueur a déjà passé, le
  // minuteur ne fait plus rien (pas de flash ni de choc sur le plan)
  it('fait sonner le sceau qui tombe, tant que l’étape est là', () => {
    const f = corps('mbMontreBilanModule')
    expect(f).toContain("sonCeremonie('sceau'")
    expect(f).toMatch(/if \(mbEtape !== 'module'\) return/)
  })
  it('n’écrit plus d’étiquette sous 10 px', () => {
    for (const s of ['.mb-module-total small', '.mb-module-nom small', '.mb-salle-code']) {
      const t = /font-size:\s*calc\((\d+(?:\.\d+)?)px/.exec(regle(s))
      expect(t, s).not.toBeNull()
      expect(Number(t![1]), s).toBeGreaterThanOrEqual(10)
    }
  })
  // six salles (le plus grand module de la station) tiennent sur une rangée
  // à 1280 px — mesuré au banc ; un module plus long (l'éditeur n'a pas de
  // plafond) passe à la ligne au lieu de pousser la scène de côté
  it('garde ses petits sceaux à taille fixe, et passe à la ligne au-delà', () => {
    expect(regle('.mb-salle-sceau')).toMatch(/--mb-sceau-l:\s*\d+px/)
    expect(regle('.mb-module-salles')).toMatch(/flex-wrap:\s*wrap/)
  })
})

// LES HALTES, RENCONTRES, CACHE ET MINI-JEU (étape 6). Des cartes arrondies
// à émoji (💠 🫙 💧, 🥌 🌬️ 🪐 🎯 🔪), des puces de texte (🫙 💧 🧠 💠 🜄 🗺️
// ⚠️ 🔮), une pilule ; un choix ne faisait qu'un sting, ni feu ni flash ; et
// l'alcôve s'appelait du type de son module, « ÉNIGME » (inventaire,
// étapes 9–12). Chaque halte prend son objet rendu en héros, ses offres et
// ses issues en cartouches, un levier ; un choix claque comme les autres.
describe('la cérémonie — les haltes', () => {
  // une halte au dernier rang (propositionsVoie rend null) mène à la fin
  // ordinaire : sans titre à elle, elle gardait celui de la halte — « REPOS »
  // au-dessus de « PAROI DU SAS OUVERTE » et des jauges
  it('la fin ordinaire qui suit une halte reprend son titre', () => {
    expect(corps('mbMontreFin')).toContain("mbEl('mb-titre').textContent = 'SALLE FRANCHIE'")
  })
  it('l’alcôve s’appelle REPOS, quel que soit le module', () => {
    expect(corps('mbMontreRepos')).toMatch(/'REPOS/)
  })
  it('un choix de halte claque comme les autres choix', () => {
    for (const f of ['mbMontreRepos', 'mbMontreDon', 'mbTranche', 'mbMontreCache'])
      expect(corps(f), f).toMatch(/mbFlash\(\)/)
  })
  it('aucun émoji ne reste dans les haltes', () => {
    for (const f of ['mbMontreRepos', 'mbMontreDon', 'mbPeintEvenement', 'mbTranche', 'mbMontreCache', 'mbMontreResultatMiniJeu', 'mbMontreChoixPalet'])
      expect(corps(f), f).not.toMatch(/\p{Extended_Pictographic}/u)
  })

  // « ÉNIGME » venait du type du module où l'alcôve se tient (une halte
  // tirée en voie vit dans un module d'énigmes) : ce n'est pas son nom
  it('ne nomme plus l’alcôve ni le don du type de leur module', () => {
    for (const f of ['mbMontreRepos', 'mbMontreDon']) expect(corps(f), f).not.toContain('carte.types[m.type]')
  })
  it('pose l’objet de chaque halte en héros', () => {
    expect(corps('mbMontreRepos')).toContain("iconeCeremonieHTML('repos')")
    expect(corps('mbMontreDon')).toContain("iconeCeremonieHTML('don')")
    expect(corps('mbPeintEvenement')).toContain("iconeCeremonieHTML('rencontre')")
    expect(corps('mbTranche')).toContain("iconeCeremonieHTML('rencontre')")
    expect(corps('mbMontreCache')).toContain("iconeCeremonieHTML('cache')")
    expect(corps('mbMontreChoixPalet')).toContain("iconeCeremonieHTML('palet')")
    // le mini-jeu par son identifiant : couperet, palet, rafales, orbites, cibles
    expect(corps('mbMontreResultatMiniJeu')).toMatch(/iconeCeremonieHTML\(level\.minijeu\?\.type \?\? 'couperet'\)/)
    for (const f of ['mbMontreRepos', 'mbMontreDon', 'mbPeintEvenement', 'mbTranche', 'mbMontreCache', 'mbMontreChoixPalet', 'mbMontreResultatMiniJeu'])
      expect(corps(f), f).toContain('mb-halte-heros')
  })
  it('met les offres et les issues en cartouches', () => {
    for (const f of ['mbMontreRepos', 'mbMontreDon', 'mbPeintEvenement', 'mbMontreChoixPalet'])
      expect(corps(f), f).toContain('offreHTML(')
    // le glyphe des données passe par la table, jamais tel quel dans le gabarit
    for (const f of ['mbMontreRepos', 'mbMontreDon']) expect(corps(f), f).toContain('glyphe: o.icone')
    expect(corps('mbTranche')).toContain('puceHTML(')
    expect(corps('mbMontreCache')).toMatch(/plaqueHTML\(|puceHTML\(/)
    for (const f of ['mbMontreRepos', 'mbMontreDon', 'mbPeintEvenement', 'mbMontreChoixPalet', 'mbTranche', 'mbMontreCache', 'mbMontreResultatMiniJeu'])
      expect(corps(f), f).not.toContain("'mb-carte ")
  })
  it('garde le récit d’une rencontre, dans un cadre de la station', () => {
    expect(corps('mbPeintEvenement')).toContain('htmlSafe(ev.texte)')
    expect(corps('mbPeintEvenement')).toMatch(/className = 'mb-ev-recit mb-coupe/)
    expect(corps('mbTranche')).toContain('htmlSafe(issue.texte)')
  })
  it('fait sonner chaque choix et chaque levier de sa voix', () => {
    for (const f of ['mbMontreRepos', 'mbMontreDon', 'mbPeintEvenement', 'mbTranche', 'mbMontreCache', 'mbMontreResultatMiniJeu', 'mbMontreChoixPalet', 'mbMontreFin'])
      expect(corps(f), f).toContain("sonCeremonie('levier'")
  })
  it('se passe d’un geste : un levier ou une offre focalisés, sous une garde de rafale', () => {
    for (const f of ['mbMontreRepos', 'mbMontreDon', 'mbPeintEvenement', 'mbTranche', 'mbMontreCache', 'mbMontreResultatMiniJeu', 'mbMontreChoixPalet', 'mbMontreFin']) {
      expect(corps(f), f).toMatch(/\.focus\(\{ preventScroll: true \}\)/)
      expect(corps(f), f).toMatch(/gesteTropTot\(performance\.now\(\), ouvertA\)/)
    }
    for (const f of ['mbTranche', 'mbMontreCache', 'mbMontreResultatMiniJeu', 'mbMontreFin']) {
      expect(corps(f), f).toContain('mb-levier')
      expect(corps(f), f).not.toContain("'mb-continuer'")
    }
  })
  it('n’écrit plus d’étiquette sous 10 px', () => {
    for (const s of ['.mb-ev-recit em', '.mb-ev-pari, .mb-ev-sur', '.mb-offre-detail', '.mb-puce-texte']) {
      const t = /font-size:\s*calc\((\d+(?:\.\d+)?)px/.exec(regle(s))
      expect(t, s).not.toBeNull()
      expect(Number(t![1]), s).toBeGreaterThanOrEqual(10)
    }
  })
  // le focus d'une offre (clavier et manette) se dessine DANS la forme :
  // le voile et les équerres, pas un liseré autour
  it('dessine la visée d’une offre dans sa forme', () => {
    expect(corps('mbMontreRepos')).toContain('mb-cartouche mb-offre')
    expect(HTML).toMatch(/\.mb-offre:focus-visible, \.mb-offre\.pad-focus \{[^}]*outline: none;[^}]*background: var\(--mb-visee\)/)
  })
})

// LA RELECTURE DES HALTES (tour 1)
describe('la cérémonie — les haltes, relues', () => {
  // le flash et le feu vivent dans #mb-veil : fermer la cérémonie dans le
  // même tour les cachait avant leur première image — le palet ne claquait
  // pas. Le motif de la fin ordinaire : on ferme 260 ms plus tard, si la
  // cérémonie est encore ouverte.
  it('laisse claquer le choix du palet avant de fermer la cérémonie', () => {
    const f = corps('mbMontreChoixPalet')
    expect(f).toMatch(/mbEclate\(btn[\s\S]*?window\.setTimeout\(\(\) => \{\s*if \(!miseEnBonbonne\) return\s*fermeMiseEnBonbonne\(\)\s*action\(\)/)
    expect(f).toMatch(/sansAnimation\(\) \? 0 : 260/)
  })
  it('pose le héros en grand, et la colonne du récit suit sa taille', () => {
    const l = (s: string): number => Number(/--mb-heros-l:\s*(\d+)px/.exec(regle(s))?.[1] ?? 0)
    expect(l('.mb-halte')).toBeGreaterThanOrEqual(200)
    expect(l('.mb-halte-a-recit')).toBeGreaterThanOrEqual(160)
    expect(regle('.mb-halte-a-recit')).toMatch(/grid-template-columns:[^;]*var\(--mb-heros-l\)/)
  })
  it('ne laisse pas d’explication à l’écran du repos', () => {
    expect(corps('mbMontreRepos')).not.toContain('PUIS LA CARTE SE ROUVRE')
  })
  // un risque ne luit pas : l'or est réservé à ce qui luit
  it('ne met pas en or la mention d’un pari', () => {
    expect(regle('.mb-ev-pari')).not.toMatch(/--mb-or|#ffd977/i)
  })
})

// LA FIN ORDINAIRE (étape 13, hors voie) : une rangée de jauges en texte à
// émojis (🫙 ◈ 💠 ⇣) et une pilule. Le même traitement que les haltes.
describe('la cérémonie — la fin ordinaire', () => {
  it('dit ses jauges en cartouches, sans émoji', () => {
    expect(corps('mbJauges')).toContain('plaqueHTML(')
    for (const f of ['mbJauges', 'mbMontreFin']) expect(corps(f), f).not.toMatch(/\p{Extended_Pictographic}/u)
  })
})

// LE CHOIX DE LA SALLE ET LA CARTE DE LA STATION, HABILLÉS (M3) : la
// disposition, l'épure du 13/11 et le plan ne bougent pas — les portes
// prennent le chanfrein, ENTRER devient un levier, l'icône d'un nœud vient
// de la planche rendue, le plan se taille comme un module.
describe('la cérémonie — les portes et le plan, habillés', () => {
  it('les portes sont taillées au chanfrein, ENTRER est un levier', () => {
    expect(regle('.mb-porte')).toMatch(/clip-path:\s*polygon\(/)
    expect(corps('mbPorte')).toContain('mb-levier')
  })
  it('la porte d’un nœud aussi, et son icône vient de la planche de cérémonie', () => {
    const f = corps('mbPorteNoeud')
    expect(f).toContain('mb-coupe')
    expect(f).toContain('mb-levier')
    expect(f).toContain('iconeCeremonieHTML(d.ceremonie)')
    expect(f).not.toContain('mb-ev-icone')
    expect(corps('mbPorte')).toContain('mb-coupe')
  })
  // le clip-path rogne l'outline : la porte armée au doigt et la visée de
  // la manette se dessinaient DEHORS, et auraient disparu
  it('dessine la porte armée et la visée de la manette dans sa forme', () => {
    expect(regle('.mb-porte.mb-armee')).not.toMatch(/outline:\s*2px/)
    // armée, elle garde la visée, un filet en plus — et son verbe paraît
    // (c'est lui qui dit « TOUCHEZ ENCORE » : caché au repos depuis le 21/11,
    // il ne doit pas le rester au doigt, où rien ne survole)
    expect(regle('.mb-porte.mb-armee')).toMatch(/background:\s*var\(--mb-visee\);\s*box-shadow:\s*inset/)
    expect(HTML).toMatch(/\.mb-porte\.pad-focus[^{]*\{[^}]*background:\s*var\(--mb-visee\)/)
    expect(HTML).toMatch(/\.mb-porte\.mb-armee \.mb-porte-entrer \{ opacity: 1; \}/)
  })
  it('taille le plan de la station comme un module', () => {
    expect(corps('mbMontreCarte')).toContain("'mb-station-carte mb-coupe'")
  })
  // la manette vise les portes et le plan par « pad-vise » : l'habillage ne
  // doit pas l'avoir débranché
  it('garde la visée de la manette sur les portes et sur le plan', () => {
    expect(corps('mbMontreSallesVoie')).toContain("'pad-vise'")
    expect(corps('mbMontreCarte')).toContain("'pad-vise'")
  })
  it('échappe les portes comme le reste : guillemets compris', () => {
    for (const f of ['mbPorte', 'mbPorteNoeud']) {
      expect(corps(f), f).not.toContain('const esc')
      expect(corps(f), f).toContain('htmlSafe(')
    }
  })
  it('n’écrit plus d’étiquette sous 10 px sur une porte', () => {
    for (const s of ['.mb-porte-no', '.mb-porte-ligne', '.mb-porte-entrer']) {
      const t = /font-size:\s*calc\((\d+(?:\.\d+)?)px/.exec(regle(s))
      expect(t, s).not.toBeNull()
      expect(Number(t![1]), s).toBeGreaterThanOrEqual(10)
    }
  })
})

// LE TIRAGE « CHOISISSEZ VOTRE INSTRUMENT » (étape 4). La colonne de maîtrise
// et son tampon restaient au-dessus des cartes ; les cartes portaient un
// émoji, un paragraphe et une étiquette de 7,5 px ; et le retournement
// montrait, au banc, la FACE EN MIROIR au lieu du dos. Aucun focus n'était
// posé et aucune garde ne tenait : le A martelé d'une rafale, arrivé après
// la garde du palier, tombait sur une carte et la CHOISISSAIT (relecture de
// F4). Le 13/11 la carte s'était réduite à une cartouche, la phrase rangée
// dans l'infobulle ; le 21/11 le concepteur la redemande — « plus de détails
// sur ce que ça fait », des cartes « un peu plus grandes », la consigne « en
// plus visible / grand », et plus de texte « déjà donné sur l'écran d'avant ».
describe('la cérémonie — le tirage', () => {
  // la table se pose dans mbPoseTirage (ouverture, relance, bannissement) :
  // le tirage se lit sur les deux
  const tirageCorps = (): string => corps('mbMontreDraft') + corps('mbPoseTirage')
  const css = HTML.slice(HTML.indexOf('/* ==== LA CÉRÉMONIE DE FIN DE SALLE'), HTML.indexOf('/* ---- Le panneau du GÉNÉRATEUR'))
  it('le tirage n’est pas surplombé par la jauge et son tampon', () => {
    expect(tirageCorps()).toContain(`mbEl('mb-etal').hidden = true`)
  })
  it('les cartes du tirage dessinent leur icône, sans émoji', () => {
    expect(corps('carteHTML')).toContain('iconeInstrumentHTML(')
    expect(corps('carteHTML')).not.toMatch(/\$\{d\.icone\}/)
  })
  it('n’obéit pas au geste qui vient de l’ouvrir', () => {
    const f = tirageCorps()
    expect(f).toMatch(/mbDraftOuvertA = performance\.now\(\)/)
    // le clic d'une carte (souris, Entrée, Espace, A) passe par la garde
    const clic = f.slice(f.indexOf("btn.addEventListener('click'"))
    expect(clic.slice(0, 400)).toContain('if (gesteTropTot(performance.now(), mbDraftOuvertA)) return')
  })
  it('pose le focus sur la première carte offerte, sans l’isoler ni l’incliner', () => {
    const f = tirageCorps()
    expect(f).toMatch(/mbFocusOuverture = true;?\s*\n\s*[^\n]*button:not\(:disabled\)[^\n]*\.focus\(\{ preventScroll: true \}\);?\s*\n\s*mbFocusOuverture = false/)
    // le focusin isole la carte (visée), sauf celui que le tirage pose lui-même
    expect(f).toMatch(/'focusin'[^\n]*mbFocusOuverture/)
  })
  it('se vise aux flèches du clavier, comme à la croix de la manette', () => {
    const f = tirageCorps()
    expect(f).toContain("'ArrowLeft'")
    expect(f).toContain("'ArrowRight'")
  })
  it('écrit sur la carte ce qu’elle fait — l’infobulle ne suffit ni au doigt ni à la manette', () => {
    const c = corps('carteHTML')
    expect(c).toMatch(/title="\$\{htmlSafe\(/)
    expect(c).toContain('descriptionInstrument(d)')
    // la phrase s'écrit dans TOUTES les variantes, tirage compris
    expect(c).toMatch(/\n\s*`<span class="crt-txt">\$\{htmlSafe\(sansPonctuationOrpheline\(phrase\)\)\}<\/span>` \+/)
    // … sans laisser un deux-points ouvrir une ligne : l'espace qui le
    // précède est insécable (« plus loin⏎: les traînardes », vu le 21/11)
    expect(corps('sansPonctuationOrpheline')).toMatch(/replace\(\/ \(\[:;!\?»\]\)\/g, '\\u00a0\$1'\)/)
    expect(c).not.toContain('condensee')
    // au tirage, la ligne de rang dit la famille, et le calibre seulement
    // quand il sort de l'ordinaire
    expect(c).toMatch(/o\.variante === 'draft'\s*\? htmlSafe\(fams\.map\([^\n]*\(cal === 'commun' \? '' :/)
    // et la feuille lui donne une taille lisible, pas les 7,5 px de l'atelier
    for (const s of ['.mb-pli .crt-rang', '.mb-pli .crt-txt']) {
      const t = /font-size:\s*calc\((\d+(?:\.\d+)?)px/.exec(regle(s))
      expect(t, s).not.toBeNull()
      expect(Number(t![1]), s).toBeGreaterThanOrEqual(10)
    }
  })
  it('pose la consigne en question, en grand, et retire ce que les écrans d’avant ont dit', () => {
    const f = tirageCorps()
    expect(f).toContain("mbQuestion('CHOISISSEZ VOTRE INSTRUMENT')")
    // le bandeau de la salle (régime, volume, bourse, mémoire) : le bilan
    // et le palier viennent de le dire
    expect(f).toContain('mbReleveHors()')
    // la ligne de contexte garde l'origine du tirage et la bourse — on paie ici
    expect(f).toMatch(/titreDuTirage\(.*\)\} · EN BOURSE : \$\{condensat\} cL/)
    for (const t of [titreDuTirage(1, 1, false), titreDuTirage(0, 1, true)]) expect(t).not.toContain('EMPORTEZ')
    // la fin ordinaire retrouve son bandeau, qu'un tirage l'ait précédée ou non
    expect(corps('mbMontreFin')).toContain("mbEl('mb-releve').hidden = false")
  })
  it('agrandit la carte : 380 px, 340 sur un écran bas, à la mesure du contenu sur téléphone', () => {
    expect(regle('.mb-pli .crt-draft')).toMatch(/min-height:\s*380px/)
    expect(css).toMatch(/@media \(max-height: 820px\) and \(min-width: 761px\) \{[^}]*\}\s*\.mb-pli, \.mb-pli \.crt-draft \{ min-height: 340px; \}/)
  })
  // L'ÉCRAN DE RÉCOMPENSE (04/12). « Pour l'écran des choix de récompenses,
  // qu'en penses-tu ? » (le concepteur) : l'icône rendue tenait dans 76 px
  // en tête d'une carte de texte, le calibre était un mot gris, le prix un
  // nombre au pied — rien ne disait « voilà ce que tu gagnes ». Refait dans
  // le langage des cartes du versement : l'objet en grand dans sa vitrine.
  it('pose l’instrument en grand dans une vitrine à la teinte de sa famille', () => {
    // la vitrine prend la hauteur que l'écran laisse (les cartes les plus
    // chargées et les outils tiennent à 1280 × 720 : prises 06d et 06e du banc)
    expect(regle('.mb-cartes.mb-draft')).toMatch(/--mb-t-h:\s*clamp\(84px, calc\(100vh - 590px\), 200px\)/)
    const ico = regle('.mb-pli .crt-ico')
    expect(ico).toMatch(/height:\s*var\(--mb-t-h\)/)
    expect(ico).toMatch(/font-size:\s*calc\(var\(--mb-t-h\) \* 0\.86\)/)
    expect(ico).toMatch(/background:\s*radial-gradient\([^;]*var\(--fam\) var\(--lueur\)/)
    // la famille, la vitrine, le nom : la tête partagée avec l'atelier
    // (carteHTML) n'est pas réécrite, ses boîtes s'effacent et `order` range
    expect(css).toMatch(/\.mb-pli \.crt-tete, \.mb-pli \.crt-titres \{ display: contents; \}/)
    expect(regle('.mb-pli .crt-rang')).toMatch(/order:\s*-2/)
    expect(ico).toMatch(/order:\s*-1/)
    // l'hexagone d'attente des planches ne fait pas un socle sous l'objet
    expect(css).toMatch(/\.mb-pli \.crt-ico > i \{[^}]*background-size: 800% 500%, 0 0;/)
    // sur un écran très bas, la vitrine se réduit au lieu de pousser les outils dehors
    expect(css).toMatch(/@media \(max-height: 480px\) and \(min-width: 761px\) \{[\s\S]*?\.mb-cartes\.mb-draft \{ --mb-t-h: 40px; \}/)
  })
  it('dit le calibre par le cadre et la vitrine, et d’un mot seulement quand il sort de l’ordinaire', () => {
    expect(css).toMatch(/\.mb-pli \.crt-draft\.cal-majeur \{[^}]*box-shadow: inset 0 0 0 2px var\(--crt-arete\);/)
    expect(regle('.mb-pli .cal-notable .crt-ico::before')).toMatch(/border:\s*1px solid/)
    expect(regle('.mb-pli .cal-majeur .crt-ico::before')).toMatch(/repeating-conic-gradient\(/)
    // le mot du calibre est une étiquette ; « Commun » ne s'écrit pas
    expect(corps('carteHTML')).toMatch(/\(cal === 'commun' \? '' : `<b class="crt-cal">\$\{CALIBRE_MOT\[cal\]\}<\/b>`\)/)
    expect(regle('.mb-pli .crt-cal')).toMatch(/border:\s*1px solid/)
    // rien ne se coupe sur une carte étroite (la table à quatre du Carnet) :
    // l'étiquette passe sous la famille, et toute la table réserve la ligne
    expect(regle('.mb-pli .crt-rang')).toMatch(/flex-wrap:\s*wrap/)
    expect(regle('.mb-pli .crt-rang')).toMatch(/white-space:\s*nowrap/)
    expect(css).toMatch(/\.mb-cartes\.mb-draft:has\(> \.mb-pli:nth-child\(4\)\) \.crt-rang \{ min-height:/)
  })
  it('affiche le prix en étiquette, à l’icône de ce qui paie, et dit ce qu’il manque', () => {
    expect(corps('carteHTML')).toContain("`<em class=\"crt-prix\">${iconeCeremonieHTML('condensat')}${o.prix} cL</em>`")
    const prix = regle('.mb-pli .crt-prix')
    expect(prix).toMatch(/border:\s*1px solid/)
    expect(prix).toMatch(/color:\s*var\(--mb-or\)/) // ce qui se paie est à l'ambre
    expect(prix).toMatch(/white-space:\s*nowrap/) // « 900 / CL » se coupait dans son cadre
    expect(regle('.mb-pli .crt-pied')).toMatch(/flex-wrap:\s*wrap/)
    // « 150 cL » grisé ne disait pas si l'on en était à 5 cL ou à 140
    expect(tirageCorps()).toContain('`<i class="crt-manque">il manque ${carte.prix - condensat} cL</i>`')
    // la carte trop chère s'éteint par un filtre : à 0,4 d'opacité, le fond
    // passait au travers et « il manque » ne se lisait plus
    const pauvre = regle('.mb-pli .crt-draft.mb-pauvre')
    expect(pauvre).toMatch(/filter:\s*grayscale\(/)
    expect(pauvre).not.toMatch(/opacity:/)
  })
  it('donne les cartes depuis la colonne de maîtrise qui vient d’ouvrir le tirage', () => {
    // le palier franchi par la carte de la maîtrise, seule au centre : elle
    // s'efface, et le tirage part de sa place — pas la réserve qui déborde
    // (rien n'est au centre), ni sous « moins d'animations »
    const v = corps('mbVerseXp')
    expect(v).toContain("const donne = mbDraftsRestants > 0 && cote === 'd' && !sansAnimation()")
    expect(v).toContain("vue.maitrise.btn.classList.add('mb-dest-sort')")
    expect(v).toMatch(/if \(miseEnBonbonne && mbEtape === 'etalonnage'\) suite\(\)\s*\n\s*\}, MB_SORT_MS\)/)
    expect(v).toContain('mbMontreDraft(donne)')
    expect(corps('mbPoseTirage')).toContain("host.classList.toggle('mb-donne', donne)")
    // une relance, un bannissement, un second tirage : le retournement d'avant
    expect(corps('mbPoseTirage')).toMatch(/^\nfunction mbPoseTirage\(cartes: CarteTirage\[\], donne = false\)/)
    // l'hôte remis à neuf ne garde pas la donne pour l'étape suivante
    expect(corps('mbCartes')).toMatch(/classList\.remove\([^)]*'mb-donne'/)
    // la feuille : le temps de sortie de la colonne est celui de main.ts
    expect(MAIN).toMatch(/const MB_SORT_MS = 220\b/)
    expect(css).toMatch(/\.mb-dest\.mb-dest-sort \{ animation: mb-dest-sort 0\.22s /)
    // la donne ne joue que sous « animations permises », et un téléphone
    // (cartes empilées : pas de centre de table) garde le retournement
    const permis = css.slice(css.indexOf('.mb-dest.mb-dest-sort {'))
    expect(permis.slice(0, permis.indexOf('@keyframes'))).toContain('.mb-cartes.mb-donne .mb-pli { animation-name: mb-donne; animation-duration: 0.9s; }')
    expect(css.lastIndexOf('@media (prefers-reduced-motion: no-preference)', css.indexOf('.mb-dest.mb-dest-sort {')))
      .toBeGreaterThan(css.lastIndexOf('@media (prefers-reduced-motion: reduce)', css.indexOf('.mb-dest.mb-dest-sort {')))
    expect(css).toMatch(/\.mb-cartes\.mb-donne \.mb-pli \{ animation-name: mb-retourne; \}/)
    // la carte part dos visible, du centre, et finit à plat à sa place —
    // sans rien qui aplatisse le pli pendant qu'il tourne
    const d = css.slice(css.indexOf('@keyframes mb-donne {'), css.indexOf('@keyframes mb-rayons'))
    expect(d).toMatch(/0% \{\s*transform: translateX\(calc\(\(\(var\(--n, 3\) - 1\) \/ 2 - var\(--i, 0\)\) \* \(100% \+ 18px\)\)\) scale\([\d.]+\) rotateY\(180deg\);/)
    expect(d).toMatch(/100% \{ transform: translateX\(0\) translateY\(0\) scale\(1\) rotateY\(0\); \}/)
    expect(d).not.toMatch(/(?:^|[;{\s])(?:opacity|filter|clip-path|overflow|isolation|mask|mix-blend-mode):/)
  })
  it('fête une carte majeure d’une gerbe quand elle se pose', () => {
    expect(tirageCorps()).toMatch(/if \(calibreInstrument\(def\) === 'majeur' && !sansAnimation\(\)\)/)
    // ses rayons tournent, et s'arrêtent sous « moins d'animations »
    expect(css).toMatch(/\.mb-pli \.cal-majeur \.crt-ico::before \{ animation: mb-rayons 40s linear infinite; \}/)
  })
  it('le banc pose la même carte que le jeu', () => {
    // fabrique.ts recopie carteHTML « à la lettre » (le banc n'importe pas
    // main.ts) : une recopie en retard photographiait l'ancien écran
    const banc = readFileSync(new URL('../../tools/banc-ceremonie/fabrique.ts', import.meta.url), 'utf-8')
    expect(banc).toContain("`<em class=\"crt-prix\">${iconeCeremonieHTML('condensat')}${o.prix} cL</em>`")
    expect(banc).toContain('`<b class="crt-cal">${CALIBRE_MOT[cal]}</b>`')
    const poses = readFileSync(new URL('../../tools/banc-ceremonie/poses.js', import.meta.url), 'utf-8')
    expect(poses).toContain('class="crt-manque">il manque ${c.prix - RUN.condensat} cL</i>')
  })
  it('sonne la carte élue de sa voix, et chaque carte posée de la sienne', () => {
    const f = tirageCorps()
    expect(f).toContain("sonCeremonie('elu'")
    expect(f).toContain("sonCeremonie('cartouche'")
    expect(f).not.toContain('sting-collecte') // les stings restent au rang, au record, au palier
    expect(f).toContain("bande.ponctuation('sting-record'")
  })
  it('taille ses cartes au chanfrein, et le dos aussi', () => {
    expect(regle('.mb-pli .crt-draft')).toMatch(/clip-path:\s*polygon\(/)
    expect(regle('.mb-pli-dos')).toMatch(/clip-path:\s*polygon\(/)
    expect(tirageCorps()).toContain('class="mb-pli-dos"')
  })
  // LE DOS. Une opacité sous 1, un filtre, un clip-path… posés sur l'élément
  // qui porte la 3D l'APLATISSENT (CSS Transforms 2, « grouping
  // properties ») : ses faces sont peintes à plat, puis l'ensemble tourne —
  // le dos se cache, et l'on voit la face EN MIROIR. Le pli s'effaçait en
  // tournant (opacité de 0 à 1 dans mb-retourne) et les cartes non visées
  // passaient à 0,3 : vu au banc à 550 ms, reproduit sur une page nue à
  // opacité 0,9 (SwiftShader et llvmpipe). L'opacité passe aux faces.
  it('montre un vrai dos au retournement : rien n’aplatit le pli pendant qu’il tourne', () => {
    expect(regle('.mb-pli')).toMatch(/transform-style:\s*preserve-3d/)
    expect(regle('.mb-pli .crt-draft')).toMatch(/backface-visibility:\s*hidden/)
    expect(regle('.mb-pli-dos')).toMatch(/backface-visibility:\s*hidden/)
    expect(regle('.mb-pli-dos')).toMatch(/transform:\s*rotateY\(180deg\)/)
    const debut = css.indexOf('@keyframes mb-retourne {')
    expect(debut).toBeGreaterThan(-1)
    let prof = 0
    let fin = debut
    for (let i = css.indexOf('{', debut); i < css.length; i++) {
      if (css[i] === '{') prof++
      else if (css[i] === '}' && --prof === 0) { fin = i; break }
    }
    const aplatit = /(?:^|[;{\s])(?:opacity|filter|clip-path|overflow|isolation|mask|mix-blend-mode):/
    expect(css.slice(debut, fin)).not.toMatch(aplatit)
    // les règles qui visent le pli lui-même tant qu'il peut tourner (le
    // choix fait, l'élue et les refusées sont sur leur face : elles peuvent)
    const visent = reglesCSS(css).filter((r) =>
      r.selecteurs.some((s) => {
        const dernier = s.split(/[\s>+~]+/).pop() ?? ''
        return /\.mb-pli(?![-\w])/.test(dernier) && !dernier.includes('::') && !s.includes('mb-elu')
      }))
    expect(visent.length).toBeGreaterThan(2) // la garde regarde bien quelque chose
    for (const r of visent) expect(r.corps, r.selecteurs.join(', ')).not.toMatch(aplatit)
  })
  // L'EAU DES CARTES (ondeVue.ts). L'inclinaison d'avant posait --rx/--ry à
  // chaque pointermove, sous une transition de 0,16 s relancée à chaque
  // fois, et se remettait à plat d'un coup : « ça fait buggé, pas fluide »
  // (le concepteur, 22/11). La visée, d'où qu'elle vienne, met l'eau en
  // mouvement ; le choix l'arrête.
  it('donne à chaque carte son eau, visée au pointeur, au clavier et à la manette', () => {
    const f = tirageCorps()
    expect(MAIN).not.toContain('mbIncline')
    expect(f).toContain('ondes.set(pli, ondeCarte(btn, pli, sansAnimation))')
    // l'eau s'installe AVANT les écouteurs de la visée : son pointerenter
    // pose la goutte là où le pointeur entre
    expect(f.indexOf('ondeCarte(btn')).toBeLessThan(f.indexOf("for (const ev of ['pointerenter', 'pad-vise'] as const)"))
    // la visée (survol, focus, manette) passe par isole, qui réveille l'eau
    expect(f).toMatch(/if \(c === pli\) ondes\.get\(c\)\?\.vise\(\)\s*\n\s*else ondes\.get\(c\)\?\.quitte\(\)/)
    // la carte élue : l'eau se tait d'un coup
    const clic = f.slice(f.indexOf("btn.addEventListener('click'"))
    expect(clic.slice(0, 1200)).toContain('for (const o of ondes.values()) o.arrete()')
  })
  it('laisse le pli suivre ses ressorts : ni transition, ni variables d’inclinaison', () => {
    expect(regle('.mb-pli')).not.toMatch(/transition:/)
    expect(css).not.toMatch(/--r[xy]\b/)
    // au repos, la feuille tient la flottaison que le ressort rejoint (FLOTTE)
    expect(css).toMatch(/\.mb-pli\.mb-vise \{ z-index: 2; transform: translateY\(-6px\); \}/)
    expect(ONDE).toMatch(/export const FLOTTE = -6\b/)
    // LE CONTOUR D'EAU : « pas du volume d'eau dans le cœur de la carte,
    // plutôt sur les bordures » (le concepteur, 22/11). La toile est un
    // enfant du pli (la face, au chanfrein, rognerait l'eau qui déborde),
    // tournée vers l'avant, dos caché ; tant qu'elle tient le contour, le
    // filet de la feuille s'efface — et le voile de la visée reste
    expect(ONDE).toContain('pli.append(toile)')
    expect(ONDE).not.toMatch(/face\.(?:prepend|append)\(toile\)/)
    expect(regle('.mb-pli .mb-rive')).toMatch(/backface-visibility:\s*hidden/)
    expect(regle('.mb-pli .mb-rive')).toMatch(/pointer-events:\s*none/)
    expect(css).toMatch(/\.mb-pli\.mb-liquide \.crt-draft\.pad-focus \{ box-shadow: none; \}/)
    expect(css.indexOf('.mb-pli.mb-liquide .crt-draft')).toBeGreaterThan(css.indexOf('.mb-pli.mb-vise .crt-draft, .mb-pli .crt-draft:focus-visible'))
    expect(regle('.mb-pli.mb-vise .crt-draft, .mb-pli .crt-draft:focus-visible, .mb-pli .crt-draft.pad-focus')).toContain('background: var(--mb-visee), var(--mb-coque)')
    // rien n'aplatit le pli
    expect(ONDE).not.toMatch(/pli\.style\.(?:opacity|filter|clipPath)|pli\.style\.setProperty\('(?:opacity|filter|clip-path)/)
  })
  // « applique cela au choix du surplus et au choix de la salle » (le
  // concepteur, 22/11) : les cuves du versement et les portes de salle —
  // celles d'une salle comme celles d'un nœud — prennent le même contour
  // d'eau, en retrait du bord (leur clip-path rognerait ce qui déborde)
  it('donne le contour d’eau aux cuves du versement et aux portes de salle', () => {
    const aide = corps('mbEauAuChoix')
    expect(aide).toMatch(/ondeCarte\(btn, btn, sansAnimation, \{ retrait: 5, amplitude: 0\.6, flotte: -4, perspective: 1200 \}\)/)
    // la visée au clavier et à la manette ; pas le focus que l'étape pose elle-même
    expect(aide).toMatch(/'focusin', \(\) => \{ if \(!mbFocusOuverture\) o\.vise\(\) \}/)
    expect(aide).toContain("btn.addEventListener('pad-vise', () => o.vise())")
    expect(aide).toContain("['focusout', 'pad-quitte']")
    // le choix fait, l'eau de toute la rangée se tait
    expect(aide).toMatch(/mbOndes\.get\(frere\)\?\.arrete\(\)/)
    for (const f of ['mbPorte', 'mbPorteNoeud']) expect(corps(f), f).toContain("mbEauAuChoix(btn, () => btn.classList.contains('mb-elue'))")
    // la réserve pleine se voit, elle ne se vise pas
    expect(corps('mbMontreVersement')).toMatch(/for \(const btn of \[cb, cx\]\) if \(!btn\.disabled\) mbEauAuChoix\(btn, \(\) => scene\.dataset\.verse !== undefined\)/)
    // la toile vit dans le bouton, par-dessus son contenu, sans prendre le pointeur
    expect(ONDE).toContain("toile.className = retrait ? 'mb-rive mb-rive-dedans' : 'mb-rive'")
    expect(regle('.mb-rive.mb-rive-dedans')).toMatch(/inset:\s*0/)
    expect(regle('.mb-rive.mb-rive-dedans')).toMatch(/pointer-events:\s*none/)
    // le tirage, lui, garde sa flottaison tenue par la feuille
    expect(ONDE).toContain('flotteTenue: options.flotteTenue ?? !retrait')
  })
  // « applique aussi cet effet aux différents boutons, passer, continuer et
  // avis », puis « également aux boutons dans les salles mystères,
  // rencontre etc. » (le concepteur, 22/11)
  it('donne l’eau aux boutons : le verbe de chaque étape, les crans de l’avis, les offres des haltes', () => {
    const aide = corps('mbEauAuBouton')
    // la visée que la feuille dessine : le focus VISIBLE, pas le focus posé
    // par programme sur le verbe à chaque bilan
    expect(aide).toContain("btn.matches(':focus-visible')")
    expect(aide).toContain("btn.addEventListener('pad-vise', () => o.vise())")
    // le verbe est un aplat : son bord ondule
    expect(MAIN).toMatch(/const MB_EAU_VERBE: OptionsOnde = \{\s*mode: 'bord'/)
    expect(MAIN).toContain("mbEauAuBouton(mbEl('mb-passer'), MB_EAU_VERBE)")
    for (const cls of ['mb-levier mb-module-levier', 'mb-levier mb-fin-levier', 'mb-levier mb-halte-levier'])
      expect(MAIN, cls).toContain(`btn.className = '${cls}'\n  mbEauAuBouton(btn, MB_EAU_VERBE)`)
    expect(MAIN.match(/mbEauAuBouton\(btn, MB_EAU_VERBE\)/g)?.length).toBe(6)
    // les offres : repos, don, rencontre, palet
    expect(MAIN.match(/mb-offre[^\n]*\n\s*mbEauAuBouton\(btn, MB_EAU_OFFRE\)/g)?.length).toBe(4)
    for (const f of ['mbMontreRepos', 'mbMontreDon', 'mbPeintEvenement', 'mbMontreChoixPalet'])
      expect(corps(f), f).toContain('mbEauAuBouton(btn, MB_EAU_OFFRE)')
    // les crans de l'avis, refaits à chaque bilan
    expect(corps('mbAvisOuvre')).toMatch(/for \(const cran of mbEl\('mb-avis-crans'\)\.children\)\s*mbEauAuBouton\(/)
    expect(css).toMatch(/\.mb-avis-cran\.mb-liquide \{ border-color: transparent; \}/)
    // ils portent la toile : relatifs
    for (const s of ['.mb-passer', '.mb-avis-cran', '.mb-halte-levier', '.mb-module-levier', '.mb-fin-levier'])
      expect(regle(s), s).toMatch(/position:\s*relative/)
    // un bouton désactivé se voit, il ne se vise pas ; un bouton caché sous
    // la visée lâche la boucle
    expect(ONDE).toContain('(face as HTMLButtonElement).disabled) return')
    expect(ONDE).toContain('e.pli.getClientRects().length === 0')
  })
  // « applique aussi l'effet au menu principal » (le concepteur, 22/11) :
  // le verbe COMMENCER (un aplat : son bord), les lieux et les
  // pictogrammes (le filet) ; RECOMMENCER et QUITTER, des mots sans cadre,
  // restent nus
  it('donne l’eau aux boutons du menu principal', () => {
    expect(MAIN).toContain("mbEauAuBouton(document.getElementById('start')!, { ...MB_EAU_VERBE, chanfrein: 14 })")
    expect(MAIN).toMatch(/for \(const lieu of document\.querySelectorAll<HTMLElement>\('#home \.acc-lieu'\)\)\s*mbEauAuBouton\(lieu,/)
    expect(MAIN).toMatch(/for \(const picto of document\.querySelectorAll<HTMLElement>\('#home \.acc-reglages button'\)\)\s*mbEauAuBouton\(picto,/)
    expect(MAIN).not.toMatch(/mbEauAuBouton\([^)]*(?:home-restart|start-abandon)/)
    // ils portent la toile ; le filet d'acier du pictogramme s'efface sous l'eau
    expect(HTML).toMatch(/#start \{[^}]*position: relative/)
    expect(HTML).toMatch(/\.acc-reglages button \{[^}]*position: relative/)
    expect(HTML).toMatch(/\.acc-lieu \{[^}]*position: relative/)
    expect(HTML).toContain('.acc-reglages button.mb-liquide { border-color: transparent; }')
    // le fond qui mord l'aplat : le vide, sous son nom du menu
    expect(ONDE).toContain("st.getPropertyValue('--void')")
  })
  it('se tait sous « moins d’animations » : ni eau, ni ressort', () => {
    const moins = css.slice(css.lastIndexOf('prefers-reduced-motion: reduce'))
    expect(moins).toMatch(/\.mb-pli \.mb-rive, \.mb-rive\.mb-rive-dedans \{ display: none; \}/)
    // relu à chaque geste : le réglage peut changer en cours de partie
    expect(ONDE).toMatch(/if \(e\.arretee \|\| sansAnimation\(\)\) return/)
  })
  // la règle est dans instruments.ts (instrumentOuvert) ; encore faut-il
  // que le tirage du jeu lui dise quels états sont ouverts — sans eux, le
  // défaut « tout ouvert » rendait le tirage d'avant, en silence
  it('dit au tirage quels états sont ouverts : ceux que la descente lit déjà', () => {
    expect(corps('mbMontreDraft')).toContain('tirage(Math.random, mbContexteTirage())')
    const ctx = corps('mbContexteTirage')
    expect(ctx).toContain('catalogue: catalogueRecompenses()')
    expect(ctx).toContain('ouverts: etatsOuverts()')
    const e = corps('etatsOuverts')
    expect(e).toContain("glace: transfoTenue('solidification', acquis, verrous)")
    expect(e).toContain("vapeur: transfoTenue('vaporisation', acquis, verrous)")
    // l'instrument qu'une salle événement offre suit la même règle
    expect(MAIN).toMatch(/!d\.contrepartie &&\s*instrumentOuvert\(d, ouverts\)/)
  })
  it('n’écrit plus d’étiquette sous 10 px', () => {
    for (const s of ['.mb-pli .crt-nom', '.mb-pli .crt-ctr', '.mb-pli .crt-perso', '.mb-pli .crt-prix']) {
      const t = /font-size:\s*calc\((\d+(?:\.\d+)?)px/.exec(regle(s))
      expect(t, s).not.toBeNull()
      expect(Number(t![1]), s).toBeGreaterThanOrEqual(10)
    }
  })
})

// LA QUESTION RESTAIT REPLIÉE. mbQuestion() pose « mb-question » (le titre
// en grand), mbCartes() la retire (le porte-cartes repart à neuf pour une
// étape sans question) : appelées dans cet ordre, la question s'effaçait
// aussitôt — les salles, la carte, le module et les haltes s'affichaient
// dans le style replié. Le commentaire de mbCartes le dit : « l'étape qui
// pose une QUESTION le regrossit elle-même », donc APRÈS.
describe('la cérémonie — la question se pose après le porte-cartes', () => {
  it('chaque étape qui pose une question la pose après mbCartes()', () => {
    const fonctions = [...MAIN.matchAll(/\nfunction (\w+)\(/g)].map((m) => m[1])
    const fautives: string[] = []
    let vues = 0
    for (const nom of fonctions) {
      const f = corps(nom)
      const q = f.lastIndexOf('mbQuestion(')
      const c = f.indexOf('mbCartes()')
      if (q < 0 || c < 0 || nom === 'mbQuestion' || nom === 'mbCartes') continue
      vues++
      if (q < c) fautives.push(nom)
    }
    expect(vues).toBeGreaterThan(8) // la garde regarde bien quelque chose
    expect(fautives).toEqual([])
  })
  // en grand, la question cassait sur deux lignes dans le titre replié
  // (F3, « CHOISISSEZ LA SALLE SUIVANTE ») : la bannière s'élargit, le
  // titre tient sur une ligne ; sur téléphone il retourne à la ligne
  it('tient la question sur une ligne dans le titre replié', () => {
    expect(regle('.mb-scene.mb-compact.mb-question .mb-banniere.mb-poutre')).toMatch(/width:\s*min\(100%,/)
    expect(HTML).toMatch(/\.mb-scene\.mb-compact\.mb-question \.mb-titre \{[^}]*white-space:\s*nowrap/)
    const petit = HTML.slice(HTML.indexOf('@media (max-width: 760px) {', HTML.indexOf('/* ==== LA CÉRÉMONIE DE FIN DE SALLE')))
    expect(petit.slice(0, petit.indexOf('\n      }\n'))).toMatch(/\.mb-scene\.mb-compact\.mb-question \.mb-titre \{ white-space: normal; \}/)
  })
})

// BANNIR ET RELANCER (le concepteur, 28/11). La règle (ce qui se propose,
// ce qui remplace la bannie) est testée dans instruments.spec.ts ; ici, ce
// que la cérémonie en fait — et surtout que la run s'en SOUVIENT : un
// bannissement que la reprise oublierait se rendrait en fermant l'onglet.
describe('la cérémonie — bannir et relancer', () => {
  it('le clic en mode BANNIR bannit, il n’emporte ni ne paie', () => {
    const f = corps('mbPoseTirage')
    const clic = f.slice(f.indexOf("btn.addEventListener('click'"))
    expect(clic.indexOf('if (mbModeBannir)')).toBeGreaterThan(-1)
    expect(clic.indexOf('if (mbModeBannir)')).toBeLessThan(clic.indexOf('depenseCondensat('))
    expect(clic.slice(clic.indexOf('if (mbModeBannir)'), clic.indexOf('depenseCondensat('))).toContain('mbBannit(cartes, carte.id)')
  })
  it('le bannissement entre dans la run, la relance se compte', () => {
    expect(corps('mbBannit')).toContain('run.bannies.push(id)')
    expect(corps('mbBannit')).toContain('remplaceBannie(Math.random, mbContexteTirage(), cartes, id)')
    expect(corps('mbContexteTirage')).toContain('bannies: run.bannies')
    expect(corps('mbPoseOutils')).toContain('run.relancesFaites += 1')
    expect(corps('mbPoseOutils')).toContain('relanceTirage(Math.random, mbContexteTirage(), cartes.map((c) => c.id))')
    // les deux gestes passent par la garde : un double clic ne relance pas deux fois
    expect(corps('mbPoseOutils').match(/gesteTropTot\(performance\.now\(\), mbDraftOuvertA\)/g)).toHaveLength(2)
  })
  it('la sauvegarde écrit les bannies et les relances, la reprise les relit', () => {
    expect(corps('sauveRun')).toContain('bannies: run.bannies')
    expect(corps('sauveRun')).toContain('relancesFaites: run.relancesFaites')
    expect(corps('runSauvee')).toMatch(/bannies: Array\.isArray\(d\.bannies\)/)
    expect(corps('runSauvee')).toContain('relancesFaites:')
    expect(corps('reprendreRun')).toContain('run.bannies = (save.bannies ?? []).slice()')
    expect(corps('reprendreRun')).toContain('run.relancesFaites =')
  })
  it('une run neuve, ou le retour au labo, rend tous les gestes', () => {
    for (const f of ['newExpedition', 'retourAuLabo']) {
      expect(corps(f), f).toContain('run.bannies = []')
      expect(corps(f), f).toContain('run.relancesFaites = 0')
    }
  })
  it('les gestes n’appartiennent qu’au tirage : le porte-cartes les éteint', () => {
    expect(corps('mbCartes')).toContain("mbEl('mb-outils').hidden = true")
    expect(corps('mbCartes')).toContain("'mb-bannir'")
    expect(HTML).toContain('id="mb-outils"')
  })
})
