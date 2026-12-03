// ---- LE VERSEMENT, VU : « OÙ VERSER LE SURPLUS ? » en écran de récompense ---
//
// L'écran d'avant posait deux cuves nues sur le vide, de part et d'autre d'un
// cercle au trait : rien n'y disait qu'on venait de GAGNER quelque chose, ni
// ce que chaque choix rapportait (« pas du tout un écran de récompense de jeu
// vidéo », le concepteur, 03/12). Le surplus devient une goutte vivante — le
// corps qu'on joue, en petit — entre DEUX CARTES bâties comme celles du
// tirage : un genre, l'objet rendu dans sa vitrine, le nom, ce que ça fait,
// la mesure avant → après, et le gain en pied. Viser une carte fait pencher
// la goutte vers elle ; la choisir l'y fait couler, et sa cuve monte.
//
// LA MAÎTRISE MONTE ICI, plus sur un écran à part (03/12, le lendemain du
// reste) : l'écran suivant reposait la même colonne en grand, la vidait et
// la remplissait une seconde fois — on regardait deux fois le même
// versement, et la poutre du palier passait devant l'anneau qui se brisait.
// La carte choisie passe au centre et grandit ; sa colonne coule UNE fois,
// palier par palier (main.ts mène la coulée, CouleeMaitrise la peint).
//
// Ce module décide CE QUI SE LIT (lisVersement, textesVersement : testés) et
// bâtit la scène ; main.ts garde ce qui se JOUE — les crédits, la garde du
// geste, le son, le feu, la suite de la cérémonie.

import { compteur } from './ceremonie'
import { cuveHTML } from './ceremonieObjets'
import { anneauxHTML, colonneMaitrise, niveauColonne, type Colonne } from './colonneMaitrise'
import { PALIERS_XP } from './instruments'
import { virgule } from './recolte'

/** Ce que la run tient au moment de verser. */
export interface EtatVersement {
  /** le surplus livré par la salle, en litres */
  surplus: number
  /** la réserve avant le versement, et sa contenance */
  reserve: number
  cap: number
  /** la maîtrise (litres cumulés) avant le versement */
  xp: number
}

/** Ce que chaque destination ferait du surplus. */
export interface LectureVersement {
  /** ce que la réserve prendrait, et ce qui déborderait vers la maîtrise */
  verse: number
  excedent: number
  /** la réserve ne prend plus rien : la maîtrise est le seul chemin */
  pleine: boolean
  /** le palier suivant (litres), son numéro dans la table — null au bout */
  prochain: number | null
  rangPalier: number
  /** les paliers que le surplus ENTIER franchirait */
  franchis: number
  /** la fenêtre de la colonne, figée pour l'écran */
  colonne: Colonne
}

const borne = (v: number): number => Math.max(0, Math.min(1, v))

/** La règle du versement, telle que main.ts la crédite : la réserve prend ce
 *  qu'elle peut, le reste va à la maîtrise ; un palier est franchi quand la
 *  maîtrise l'ATTEINT. */
export function lisVersement(e: EtatVersement, table: readonly number[] = PALIERS_XP): LectureVersement {
  const espace = Math.max(0, e.cap - e.reserve)
  const verse = Math.min(e.surplus, espace)
  const atteints = (xp: number): number => table.filter((p) => xp >= p).length
  const avant = atteints(e.xp)
  return {
    verse,
    excedent: e.surplus - verse,
    pleine: espace < 0.01,
    prochain: table.find((p) => e.xp < p) ?? null,
    rangPalier: Math.min(table.length, avant + 1),
    franchis: atteints(e.xp + e.surplus) - avant,
    colonne: colonneMaitrise(e.xp, table),
  }
}

/** Les mots d'une carte : tout ce que le joueur lit, hors des chiffres qui
 *  roulent. `plus` est la ligne de pied, quand le choix rapporte autre chose
 *  que ses litres — un palier franchi, un excédent qui déborde. */
export interface TextesCarte {
  genre: string
  nom: string
  phrase: string
  /** ce que mesure la ligne chiffrée, et son unité de fin (« / 8 L ») */
  mesure: string
  sur: string
  gain: string
  plus: string
  /** `plus` annonce un tirage : il se lit à l'ambre de ce qui se gagne */
  ouvre: boolean
  /** la phrase longue, pour l'infobulle et les lecteurs d'écran */
  titre: string
}

/** La ligne de pied de la maîtrise : ce que `franchis` paliers ouvrent,
 *  `rang` étant le numéro du premier. Vide quand aucun ne tombe. */
export function motsDesPaliers(franchis: number, rang: number): string {
  return franchis > 1
    ? `${franchis} PALIERS FRANCHIS — ${franchis} TIRAGES OUVERTS`
    : franchis === 1
      ? `PALIER ${rang} FRANCHI — TIRAGE OUVERT`
      : ''
}

/** Ce que la colonne vise depuis `xp` : « Palier 2 à 6 L », ou la table finie. */
export function mesureMaitrise(xp: number, table: readonly number[] = PALIERS_XP): string {
  const k = table.findIndex((p) => xp < p)
  return k < 0 ? 'Table complète' : `Palier ${k + 1} à ${table[k]} L`
}

export function textesVersement(e: EtatVersement, l: LectureVersement): { reserve: TextesCarte; maitrise: TextesCarte } {
  const litres = (v: number): string => `${virgule(v)} L`
  const paliers = motsDesPaliers(l.franchis, l.rangPalier)
  return {
    reserve: {
      genre: 'PROVISION',
      nom: 'RÉSERVE',
      phrase: l.pleine
        ? 'Elle ne prend plus une goutte : le surplus ira à la maîtrise.'
        : 'À reverser dans le corps, en pleine salle.',
      mesure: 'Bonbonne',
      sur: ` / ${e.cap} L`,
      gain: l.pleine ? 'PLEINE' : `+${litres(l.verse)}`,
      plus: !l.pleine && l.excedent > 0.01 ? `ET +${litres(l.excedent)} À LA MAÎTRISE` : '',
      ouvre: false,
      titre: l.pleine
        ? `Réserve pleine (${e.cap} / ${e.cap} L) — tout le surplus ira à la maîtrise`
        : `Réserve : ${virgule(e.reserve)} → ${virgule(e.reserve + l.verse)} L sur ${e.cap} L — à reverser dans le corps, en pleine salle` +
          (l.excedent > 0.01 ? ` ; ${virgule(l.excedent)} L d’excédent vers la maîtrise` : ''),
    },
    maitrise: {
      genre: 'PROGRESSION',
      nom: 'MAÎTRISE',
      phrase: 'Chaque palier franchi ouvre un tirage d’instrument.',
      mesure: mesureMaitrise(e.xp),
      sur: ' L',
      gain: `+${litres(e.surplus)}`,
      plus: paliers,
      ouvre: l.franchis > 0,
      titre:
        `Maîtrise : ${virgule(e.xp, 1)} → ${virgule(e.xp + e.surplus, 1)} L` +
        (l.prochain !== null ? `, palier à ${l.prochain} L` : ', table complète') +
        ' — chaque palier ouvre un tirage d’instrument',
    },
  }
}

export type Cote = 'g' | 'd'

/** LA DURÉE DU DÉVERSEMENT dans la réserve, en millisecondes : la goutte
 *  file vers la carte (480), la bonbonne monte et son chiffre roule (jusqu'à
 *  1100), puis un souffle pour LIRE le résultat avant la suite. Un geste
 *  pendant ce temps enchaîne sans attendre. */
export const DEVERSE_MS = 1250
/** L'instant où la goutte touche la cuve : le feu et le clac tombent là. */
export const IMPACT_MS = 480
const ROULE_MS = 620
/** L'élue, seule en scène, grandit au plus d'autant ; et garde cette marge
 *  (px) sous elle. */
const GRANDIT_MAX = 1.12
const MARGE_BAS = 14
/** L'élan de la carte élue (crt-elue, index.html) : elle finit grossie de
 *  4 % et levée de 6 px. Le grandissement se compose avec lui — le mesurer
 *  sans le compter, c'est viser plus bas que l'écran. */
const ELAN_ELUE = 1.04
const LEVEE_ELUE = 6
/** La réserve déborde : sa bonbonne se remplit D'ABORD (le chiffre finit de
 *  rouler à 620), puis l'excédent coule dans la maîtrise. */
export const DEBORDE_MS = 700

export interface CarteVersement {
  btn: HTMLButtonElement
  liquide: HTMLElement | null
  /** là où la goutte arrive, et d'où le feu jaillit */
  vitrine: HTMLElement
}

/** LA COULÉE DE LA MAÎTRISE, peinte dans sa carte. main.ts la mène (les
 *  tronçons de couleeColonne, le son, le feu, le saut au geste) ; ceci écrit
 *  dans la carte ce qu'elle doit montrer à chaque instant. */
export interface CouleeMaitrise {
  /** La colonne va couler de `depart` à `arrivee` : la carte annonce CE gain
   *  — l'excédent seul, quand c'est la réserve qui déborde vers elle. */
  ouvre(depart: number, arrivee: number): void
  /** La fenêtre de paliers `col` se pose : ses anneaux (brisés jusqu'à `xp`,
   *  luisants jusqu'à `arrivee`) et le fantôme de ce qui reste à monter. */
  fenetre(col: Colonne, xp: number, arrivee: number): void
  /** Le liquide et le chiffre de la carte, pour `xp` dans la fenêtre `col`. */
  peint(xp: number, col: Colonne): void
  /** L'anneau du siège `k` (du bas vers le haut). */
  anneau(k: number): HTMLElement | null
  /** Un palier tombe : la ligne de pied le tamponne. Rend la ligne. */
  palier(no: number): HTMLElement | null
  /** Réarmement : la colonne se vide d'un trait avant de remonter. */
  vidange(oui: boolean): void
  /** La coulée est finie : la ligne de pied redit tout ce qu'elle a ouvert. */
  conclut(depart: number, arrivee: number): void
}

export interface VueVersement {
  scene: HTMLDivElement
  reserve: CarteVersement
  maitrise: CarteVersement
  coulee: CouleeMaitrise
  /** La visée : la goutte penche vers la carte, son filet y coule. Sans
   *  effet une fois le choix fait — la goutte versée ne se redresse pas. */
  vise(cote: Cote | null): void
  /** Le choix : l'autre carte tombe, l'élue vient au centre et grandit, la
   *  goutte y file — sauf quand la réserve déborde : la maîtrise reste en
   *  scène, l'excédent lui revient, et chacune garde sa place. `fixe` : sans
   *  animation, la goutte est d'emblée partie. */
  deverse(cote: Cote, fixe: boolean): void
  /** L'IMPACT : la goutte a touché la carte. La réserve se remplit et son
   *  chiffre roule ; la maîtrise, elle, attend sa coulée. Une fois. */
  impact(fixe: boolean): void
  /** Arrête ce qui roule encore (la cérémonie se ferme, ou enchaîne). */
  arrete(): void
}

/** Pose une cuve rendue dans son hôte ; rend son liquide. main.ts la donne
 *  (mbPoseCuve) : elle cache une image en échec plutôt que de laisser
 *  l'icône cassée du navigateur au cœur d'une carte. */
export type PoseCuve = (hote: HTMLElement, html: string) => HTMLElement | null

/** Les lobes de la goutte : des billes qui tournent autour du noyau, chacune
 *  à son rythme — fondues par le filtre, elles font une silhouette qui ne
 *  tient jamais en place. [rayon de l'orbite, diamètre, durée du tour (s),
 *  départ (s), sens] — réglés à l'œil, sur le banc. Rayon et diamètre sont
 *  des NOMBRES, en « pixels de goutte » (--mb-g, dans la feuille) : la
 *  goutte rapetisse d'un mot sur un petit écran. */
const LOBES: ReadonlyArray<readonly [number, number, number, number, 1 | -1]> = [
  [26, 64, 7, 0, 1],
  [31, 52, 5.2, -1.7, -1],
  [36, 42, 8.6, -3.1, 1],
  [42, 30, 4.4, -0.9, -1],
  [66, 18, 6.3, -2.4, 1],
  [76, 11, 9.1, -5.2, -1],
]

function goutteHTML(surplus: number): string {
  const lobes = LOBES.map(
    ([r, d, t, dep, sens]) =>
      `<i class="mb-goutte-lobe" style="--r:${r};--d:${d};--t:${t}s;--dep:${dep}s;--sens:${sens}"></i>`,
  ).join('')
  return (
    // le filtre qui FOND les billes en une seule matière : un flou, puis un
    // seuil sur l'alpha — ce qui se touche se soude, ce qui s'écarte file
    `<svg class="mb-goutte-filtre" width="0" height="0" aria-hidden="true" focusable="false">` +
    `<filter id="mb-goutte-fond" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur in="SourceGraphic" stdDeviation="7" result="flou"/>` +
    `<feColorMatrix in="flou" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"/>` +
    `</filter></svg>` +
    `<span class="mb-flux mb-flux-g" aria-hidden="true"></span>` +
    `<span class="mb-flux mb-flux-d" aria-hidden="true"></span>` +
    `<span class="mb-goutte-corps" aria-hidden="true">` +
    `<span class="mb-goutte-matiere"><i class="mb-goutte-noyau"></i>${lobes}<i class="mb-goutte-bras"></i></span>` +
    `<i class="mb-goutte-coeur"></i>` +
    `</span>` +
    `<b class="mb-goutte-val">${virgule(surplus)} L</b>` +
    `<i class="mb-goutte-nom">SURPLUS</i>`
  )
}

/** Bâtit la scène du versement. Rien ici ne crédite ni ne sonne. */
export function poseVersement(e: EtatVersement, poseCuve: PoseCuve, doc: Document = document): VueVersement {
  const l = lisVersement(e)
  const t = textesVersement(e, l)
  const scene = doc.createElement('div')
  scene.className = 'mb-versement'

  // UNE CARTE : le genre, l'objet dans sa vitrine, le nom, la phrase, la
  // mesure (avant → après, le chiffre d'après roulera au déversement), le
  // gain. Dans la cuve, le liquide se tient à son niveau d'avant ; un
  // fantôme montre jusqu'où le versement le portera (--mb-avant → --mb-apres).
  const carte = (
    o: 'reserve' | 'maitrise',
    tx: TextesCarte,
    i: number,
    cuve: string,
    niveau: number,
    apres: number,
    de: string,
    a: string,
  ): CarteVersement => {
    // rien à verser ici (la bonbonne pleine) : un seul chiffre, pas une
    // flèche de 8,00 à 8,00
    const mesure =
      de === a
        ? `<b class="mb-dest-a">${a}</b>`
        : `<span class="mb-dest-de">${de}</span><span class="mb-dest-vers" aria-hidden="true"> → </span><b class="mb-dest-a">${a}</b>`
    const btn = doc.createElement('button')
    btn.type = 'button'
    btn.className = `mb-dest mb-coupe mb-dest-${o}`
    btn.style.setProperty('--i', String(i))
    btn.title = tx.titre
    btn.innerHTML =
      `<span class="mb-dest-genre">${tx.genre}</span>` +
      `<span class="mb-dest-vitrine"><span class="mb-dest-cuve"></span></span>` +
      `<b class="mb-dest-nom">${tx.nom}</b>` +
      `<span class="mb-dest-txt">${tx.phrase}</span>` +
      `<span class="mb-dest-mesure"><i>${tx.mesure}</i>` +
      `<em>${mesure}${tx.sur}</em></span>` +
      `<b class="mb-dest-gain">${tx.gain}</b>` +
      `<em class="mb-dest-plus${tx.ouvre ? ' mb-dest-ouvre' : ''}">${tx.plus}</em>`
    const vitrine = btn.querySelector<HTMLElement>('.mb-dest-vitrine')!
    const liquide = poseCuve(btn.querySelector<HTMLElement>('.mb-dest-cuve')!, cuve)
    liquide?.style.setProperty('--mb-niveau', niveau.toFixed(3))
    liquide?.style.setProperty('--mb-avant', niveau.toFixed(3))
    liquide?.style.setProperty('--mb-apres', apres.toFixed(3))
    return { btn, liquide, vitrine }
  }

  // la RÉSERVE est la bonbonne de route : celle de l'ATH, celle du relevé
  const cap = Math.max(0.01, e.cap)
  const reserve = carte(
    'reserve',
    t.reserve,
    0,
    cuveHTML('bonbonne', 'mb-v-res'),
    borne(e.reserve / cap),
    borne((e.reserve + l.verse) / cap),
    virgule(e.reserve),
    virgule(e.reserve + l.verse),
  )
  if (l.pleine) {
    // la bonbonne pleine, grisée : on la voit, on ne la choisit pas
    reserve.btn.classList.add('mb-pauvre')
    reserve.btn.disabled = true
  }
  // la MAÎTRISE : la colonne et ses anneaux — un siège par palier à venir ;
  // celui que le surplus franchirait luit
  const maitrise = carte(
    'maitrise',
    t.maitrise,
    1,
    cuveHTML('maitrise', 'mb-v-mai'),
    niveauColonne(l.colonne, e.xp),
    niveauColonne(l.colonne, e.xp + e.surplus),
    virgule(e.xp, 1),
    virgule(e.xp + e.surplus, 1),
  )
  if (l.franchis > 0) maitrise.btn.classList.add('mb-dest-palier')
  maitrise.btn.querySelector('.mb-cuve')?.insertAdjacentHTML('beforeend', anneauxHTML(l.colonne, e.xp, e.xp + e.surplus))

  const goutte = doc.createElement('div')
  goutte.className = 'mb-goutte'
  goutte.innerHTML = goutteHTML(e.surplus)
  scene.append(reserve.btn, goutte, maitrise.btn)

  let verse = false
  let choisi: Cote | null = null
  let touche = false
  // ce qui roule encore s'arrête quand la scène s'en va : un compteur qui
  // écrirait dans une carte retirée ne ferait rien, mais tournerait
  let arrete = false
  const vue = doc.defaultView
  /** Un chiffre qui ROULE de `de` à `a` dans `el`, et arrive exactement. */
  const roule = (el: Element | null, de: number, a: number, decimales: number, suffixe = ''): void => {
    if (!el || !vue) return
    const t0 = vue.performance.now()
    const pas = (): void => {
      if (arrete) return
      const p = (vue.performance.now() - t0) / ROULE_MS
      el.textContent = virgule(compteur(de, a, p), decimales) + suffixe
      if (p < 1) vue.requestAnimationFrame(pas)
    }
    pas()
  }

  // LA COULÉE, dans la carte de la maîtrise. Les chiffres « avant → après »
  // cèdent la place au seul chiffre qui monte (.mb-dest-coule) ; le liquide
  // suit la coulée image par image, sans la transition des cuves.
  const mai = maitrise.btn
  const pied = mai.querySelector<HTMLElement>('.mb-dest-plus')
  const atteints = (xp: number): number => PALIERS_XP.filter((p) => xp >= p).length
  const coulee: CouleeMaitrise = {
    ouvre(depart, arrivee) {
      const franchis = atteints(arrivee) - atteints(depart)
      mai.classList.add('mb-dest-coule')
      mai.classList.toggle('mb-dest-palier', franchis > 0)
      const gain = mai.querySelector('.mb-dest-gain')
      if (gain) gain.textContent = `+${virgule(arrivee - depart)} L`
      if (pied) {
        pied.textContent = motsDesPaliers(franchis, Math.min(PALIERS_XP.length, atteints(depart) + 1))
        pied.classList.toggle('mb-dest-ouvre', franchis > 0)
        pied.classList.remove('mb-dest-tampon')
      }
    },
    fenetre(col, xp, arrivee) {
      const cuve = mai.querySelector('.mb-cuve')
      cuve?.querySelectorAll('.mb-anneau').forEach((a) => a.remove())
      cuve?.insertAdjacentHTML('beforeend', anneauxHTML(col, xp, arrivee))
      maitrise.liquide?.style.setProperty('--mb-avant', niveauColonne(col, xp).toFixed(3))
      maitrise.liquide?.style.setProperty('--mb-apres', niveauColonne(col, arrivee).toFixed(3))
    },
    peint(xp, col) {
      maitrise.liquide?.style.setProperty('--mb-niveau', niveauColonne(col, xp).toFixed(4))
      const a = mai.querySelector('.mb-dest-a')
      if (a) a.textContent = virgule(xp, 1)
      const m = mai.querySelector('.mb-dest-mesure i')
      if (m) m.textContent = mesureMaitrise(xp)
    },
    anneau(k) {
      return mai.querySelectorAll<HTMLElement>('.mb-anneau')[k] ?? null
    },
    palier(no) {
      if (!pied) return null
      pied.textContent = `PALIER ${no} — TIRAGE OUVERT`
      pied.classList.add('mb-dest-ouvre')
      // un second palier dans la même coulée relance le tampon
      pied.classList.remove('mb-dest-tampon')
      void pied.offsetWidth
      pied.classList.add('mb-dest-tampon')
      return pied
    },
    vidange(oui) {
      maitrise.liquide?.classList.toggle('mb-vidange', oui)
    },
    conclut(depart, arrivee) {
      const franchis = atteints(arrivee) - atteints(depart)
      // un seul palier : son tampon dit déjà tout (« PALIER 2 — TIRAGE OUVERT »)
      if (pied && franchis !== 1) {
        pied.textContent = motsDesPaliers(franchis, 0)
        pied.classList.toggle('mb-dest-ouvre', franchis > 0)
      } else if (pied) {
        pied.textContent = `PALIER ${atteints(arrivee)} — TIRAGE OUVERT`
        pied.classList.add('mb-dest-ouvre')
      }
    },
  }

  return {
    scene,
    reserve,
    maitrise,
    coulee,
    vise(cote) {
      if (verse) return
      if (cote) scene.dataset.vers = cote
      else delete scene.dataset.vers
    },
    deverse(cote, fixe) {
      if (verse) return
      verse = true
      choisi = cote
      const c = cote === 'g' ? reserve : maitrise
      // la réserve déborde : la maîtrise reste en scène, l'excédent y coulera
      if (cote === 'g' && l.excedent > 0.01) {
        scene.dataset.deborde = ''
        // et sa carte cesse de promettre le surplus ENTIER : le temps que
        // la bonbonne se remplisse, elle affichait encore « +4,50 L, palier
        // franchi » pour un choix qu'on venait de ne pas faire
        const franchis = atteints(e.xp + l.excedent) - atteints(e.xp)
        const gain = mai.querySelector('.mb-dest-gain')
        if (gain) gain.textContent = `+${virgule(l.excedent)} L`
        const a = mai.querySelector('.mb-dest-a')
        if (a) a.textContent = virgule(e.xp + l.excedent, 1)
        if (pied) {
          pied.textContent = motsDesPaliers(franchis, Math.min(PALIERS_XP.length, atteints(e.xp) + 1))
          pied.classList.toggle('mb-dest-ouvre', franchis > 0)
        }
        mai.classList.toggle('mb-dest-palier', franchis > 0)
        coulee.fenetre(colonneMaitrise(e.xp), e.xp, e.xp + l.excedent)
      }
      // SEULE EN SCÈNE, la carte vient au CENTRE — au-devant de la goutte,
      // qui n'a plus qu'à y tomber. L'écart se mesure au geste (deux
      // colonnes sur un téléphone, trois sur un écran large). Elle y venait
      // APRÈS l'impact : le feu jaillissait de là où elle n'était plus.
      let centre = 0
      if (!('deborde' in scene.dataset)) {
        const sc = scene.getBoundingClientRect()
        const b = c.btn.getBoundingClientRect()
        centre = Math.round(sc.left + sc.width / 2 - (b.left + b.width / 2))
        c.btn.style.setProperty('--mb-centre-x', `${centre}px`)
        scene.dataset.centre = ''
        // ELLE GRANDIT de ce que l'écran laisse SOUS elle, pas plus : sur
        // un téléphone, où la scène remplit déjà la hauteur, elle garde sa
        // taille (grandie d'office, son pied passait sous le bord)
        // (l'élan de l'élue s'y ajoute : compté sans lui, le pied de la
        // carte s'arrêtait à 2 px du bord d'un téléphone debout)
        const elan = fixe ? 1 : ELAN_ELUE
        const leve = fixe ? 0 : LEVEE_ELUE
        const libre = (vue?.innerHeight ?? 0) - MARGE_BAS - b.top
        const k = Math.max(1, Math.min(GRANDIT_MAX, libre / Math.max(1, b.height * elan - leve)))
        if (k > 1.02) {
          scene.style.setProperty('--mb-centre-k', k.toFixed(3))
          scene.dataset.grandit = ''
        }
      }
      // LA TRAJECTOIRE se mesure au geste : la goutte doit tomber dans la
      // vitrine de la carte, là où elle sera (un décalage écrit en dur la
      // manquait dès que la mise en page changeait)
      const corps = goutte.querySelector<HTMLElement>('.mb-goutte-corps')
      if (corps) {
        const g = corps.getBoundingClientRect()
        const v = c.vitrine.getBoundingClientRect()
        scene.style.setProperty('--mb-vol-x', `${Math.round(v.left + v.width / 2 + centre - (g.left + g.width / 2))}px`)
        scene.style.setProperty('--mb-vol-y', `${Math.round(v.top + v.height * 0.55 - (g.top + g.height / 2))}px`)
      }
      scene.dataset.vers = cote
      scene.dataset.verse = cote
      c.btn.classList.add('mb-dest-elue')
      // le compte de la goutte se vide pendant qu'elle file ; celui de la
      // carte attend l'impact — on ne remplit pas avant d'avoir versé
      const val = goutte.querySelector('.mb-goutte-val')
      if (fixe || !vue) {
        if (val) val.textContent = `${virgule(0)} L`
      } else roule(val, e.surplus, 0, 2, ' L')
    },
    impact(fixe) {
      if (!choisi || touche) return
      touche = true
      const c = choisi === 'g' ? reserve : maitrise
      c.btn.classList.add('mb-dest-versee')
      if (choisi === 'g') {
        // la réserve ne reçoit que ce qu'elle peut tenir : son chiffre
        // s'arrête là, l'excédent se lit sur sa ligne de pied
        c.liquide?.style.setProperty('--mb-niveau', c.liquide.style.getPropertyValue('--mb-apres'))
        const a = c.btn.querySelector('.mb-dest-a')
        if (fixe || !vue) {
          if (a) a.textContent = virgule(e.reserve + l.verse)
        } else roule(a, e.reserve, e.reserve + l.verse, 2)
      }
    },
    arrete() {
      arrete = true
    },
  }
}
