// L'ANNONCE DES NOUVEAUTÉS : une fenêtre qui se pose UNE fois sur la fiche
// d'accueil pour dire ce qui vient d'arriver — ici, COMMUNAUTÉ (l'éditeur
// ouvert aux joueurs, et les créations de la communauté). Le concepteur,
// 25/11 : « une fenêtre qui passe par-dessus le menu principal la première
// fois et qui se ferme, pour indiquer de manière ergonomique et récréative
// les nouveautés, avec image dans l'idéal ».
//
// Trois cartes à feuilleter plutôt qu'un mur de texte : OÙ c'est, ce qu'on
// y FAIT (bâtir), ce qu'on y TROUVE (jouer celles des autres). Chaque carte
// a son dessin, fait des pictogrammes de l'éditeur lui-même : le joueur y
// reconnaîtra la barre qu'il trouvera en entrant. Aucune promesse que le
// jeu ne tienne — la modération, pas encore faite, n'est pas annoncée.
//
// Sans DOM : main.ts pose le HTML que ce module rend, et retient dans le
// coffre (comme le voyant du codex) les annonces déjà vues.
//
// La même fenêtre sert depuis le 03/12 à une SECONDE annonce, LA STATION
// (« les présenter aux joueurs via la même méthode que pour la
// communauté », le concepteur) : ce qui a changé pour qui joue, et rien
// d'autre. Les annonces se suivent dans ANNONCES, une seule par lancement :
// deux fenêtres d'affilée, c'est un mur de texte en deux fois.

import { ICONES_ATELIER } from '../editor/iconesAtelier'

export interface CarteAnnonce {
  /** le surtitre, en petites capitales */
  sur: string
  titre: string
  texte: string
  puces: string[]
  /** le dessin, en SVG en ligne */
  dessin: string
  /** dans l'application elle-même, la carte ne paraît pas (proposer de
   *  l'installer à qui l'a installée n'a pas de sens) */
  horsApplication?: boolean
}

/** Un bouton de la dernière carte. */
export interface ActionAnnonce {
  /** l'id du bouton, que main.ts écoute */
  id: string
  libelle: string
  primaire?: boolean
  horsApplication?: boolean
}

export interface Annonce {
  /** l'identifiant retenu une fois vue — en changer, c'est la remontrer */
  id: string
  cartes: CarteAnnonce[]
  /** les boutons de la dernière carte, le primaire en dernier */
  fin: ActionAnnonce[]
  /** QUI la voit : tous, dès que son lieu paraît dans le rail ; ou ceux
   *  qui ont déjà joué — dire « la station a changé » à qui ne l'a jamais
   *  vue n'aurait pas de sens ; il la verra au retour de sa première partie,
   *  comme une visite guidée */
  pour: 'tous' | 'joueurs'
}

/** La clé du coffre : les annonces déjà vues (une liste d'identifiants). */
export const CLE_ANNONCES_VUES = 'sujet21-annonces-vues'

// ---- LES DESSINS ---------------------------------------------------------------
// 320 × 180, les teintes de la fiche : le fond de la cuve, le bleu du verbe,
// l'ambre des voyants.

const FOND = '#050b14'
const LIGNE = '#1d3448'
const ENCRE = '#d6e8f5'
const GLOW = '#63b7e6'
const TERNE = '#6f8799'

const cadre = (corps: string, titre: string): string =>
  `<svg class="an-dessin" viewBox="0 0 320 180" role="img" aria-label="${titre}" xmlns="http://www.w3.org/2000/svg">` +
  `<rect width="320" height="180" rx="10" fill="${FOND}"/>${corps}</svg>`

/** Un pictogramme de l'éditeur (32 × 32) posé en (x, y), à l'échelle k. */
const icone = (outil: string, x: number, y: number, k = 1): string => {
  const brut = ICONES_ATELIER[outil] ?? ''
  const interieur = brut.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
  return `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke-linecap="round" stroke-linejoin="round">${interieur}</g>`
}

const texte = (x: number, y: number, t: string, couleur = ENCRE, taille = 9, extra = ''): string =>
  `<text x="${x}" y="${y}" fill="${couleur}" font-family="ui-monospace, monospace" font-size="${taille}" letter-spacing="1.2" ${extra}>${t}</text>`

/** 1. OÙ : le rail de la fiche, COMMUNAUTÉ ouvert sur ses deux choix. */
const DESSIN_MENU = cadre(
  [
    // le rail
    ...['MÉMOIRES', 'CODEX', 'RECORDS', 'MULTI'].map((n, i) => texte(30, 34 + i * 20, n, TERNE)),
    `<rect x="22" y="106" width="150" height="20" fill="#0b1826"/>`,
    `<path d="M22 106h6M22 106v6M172 126h-6M172 126v-6" stroke="${GLOW}" stroke-width="1.5"/>`,
    texte(30, 120, 'COMMUNAUTÉ ›', GLOW),
    `<path d="M34 130v38" stroke="${LIGNE}"/>`,
    texte(44, 144, 'ÉDITEUR', ENCRE, 8),
    texte(44, 162, 'CRÉATIONS DE LA COMMUNAUTÉ', ENCRE, 8),
    // la flèche qui le désigne, et le voyant ambre
    `<path class="an-pointe" d="M232 116h-44m8-7-8 7 8 7" stroke="#f2c98e" stroke-width="2.5" fill="none"/>`,
    `<circle cx="252" cy="116" r="12" fill="#f2c98e" opacity=".18"/><circle cx="252" cy="116" r="5" fill="#f2c98e"/>`,
    texte(218, 150, 'NOUVEAU', '#f2c98e', 10, 'font-weight="700"'),
  ].join(''),
  'Le menu principal : COMMUNAUTÉ, ouvert sur ÉDITEUR et CRÉATIONS DE LA COMMUNAUTÉ',
)

/** 2. BÂTIR : une salle en chantier — le départ, des parois, la sortie — et
 *  la barre de l'éditeur dessous, avec ses vrais pictogrammes. */
const DESSIN_EDITEUR = cadre(
  [
    // la salle
    `<rect x="16" y="12" width="288" height="112" rx="4" fill="#07111c" stroke="${LIGNE}"/>`,
    `<rect x="16" y="112" width="288" height="12" fill="#4a6b80"/>`,
    `<rect x="120" y="62" width="70" height="10" fill="#a878e8"/>`,
    `<rect x="210" y="40" width="10" height="72" fill="#35c9a0" opacity=".8"/>`,
    `<circle cx="155" cy="40" r="16" fill="none" stroke="${GLOW}" stroke-dasharray="2 3"/><circle cx="155" cy="40" r="3" fill="${ENCRE}"/>`,
    `<rect x="262" y="70" width="28" height="42" rx="2" fill="none" stroke="#3fd69b" stroke-width="2"/>`,
    // la goutte qui rebondit sur l'hydrophobe (animée par la feuille de style)
    `<g class="an-goutte"><path d="M60 72c6 7 9 11 9 15a9 9 0 0 1-18 0c0-4 3-8 9-15z" fill="${GLOW}"/></g>`,
    `<path d="M70 96 Q 110 40 150 60" stroke="${GLOW}" stroke-dasharray="3 4" fill="none" opacity=".7"/>`,
    // la barre
    `<rect x="16" y="132" width="288" height="38" rx="4" fill="#0a1420" stroke="${LIGNE}"/>`,
    icone('select', 24, 136, 0.9),
    icone('box:0', 70, 136, 0.9),
    icone('box:2', 106, 136, 0.9),
    icone('zone:glace', 142, 136, 0.9),
    icone('puits', 178, 136, 0.9),
    icone('laser', 214, 136, 0.9),
    icone('lumiere', 250, 136, 0.9),
    `<path d="M58 138v26" stroke="${LIGNE}"/>`,
  ].join(''),
  'L’éditeur : une salle en chantier et la barre de ses éléments',
)

/** 3. JOUER : trois salles partagées, leurs auteurs et leur record — la
 *  dernière, toute neuve, n'en a pas encore : la place est à prendre.
 *  (Des noms inventés, pour l'image.) */
const DESSIN_CREATIONS = cadre(
  [
    ...[
      ['LE PUITS SANS FOND', 'NOVA', '12,4 L', '0:41'],
      ['GLACE ET MIROIRS', 'KIRA', '9,8 L', '1:07'],
      ['LA GRANDE CHASSE', 'ORION', '', ''],
    ].map(([nom, auteur, litres, temps], i) => {
      const y = 18 + i * 52
      const neuve = !litres
      return (
        `<rect x="16" y="${y}" width="288" height="44" rx="5" fill="${neuve ? '#0b1826' : '#081320'}" stroke="${neuve ? GLOW : LIGNE}"/>` +
        `<rect x="24" y="${y + 6}" width="52" height="32" rx="3" fill="#07111c" stroke="${LIGNE}"/>` +
        `<rect x="28" y="${y + 30}" width="44" height="4" fill="#4a6b80"/>` +
        `<circle cx="${40 + i * 8}" cy="${y + 20}" r="4" fill="${GLOW}"/>` +
        texte(86, y + 19, nom, ENCRE, 9) +
        texte(86, y + 34, `par ${auteur}`, TERNE, 8) +
        (neuve
          ? texte(222, y + 21, 'AUCUN RECORD', GLOW, 7.5) + texte(222, y + 34, 'À PRENDRE !', '#f2c98e', 8)
          : `<path d="M226 ${y + 12}h12v6a6 6 0 0 1-12 0z" fill="#f2c98e"/><path d="M229 ${y + 25}h6" stroke="#f2c98e" stroke-width="2"/>` +
            texte(244, y + 19, litres, ENCRE, 8) +
            texte(244, y + 33, temps, TERNE, 8))
      )
    }),
  ].join(''),
  'Les créations de la communauté : des salles, leurs auteurs et leurs records',
)

// ---- L'ANNONCE DU 25/11 ----------------------------------------------------------

export const ANNONCE_COMMUNAUTE: Annonce = {
  id: 'communaute-2026-11',
  pour: 'tous',
  fin: [
    { id: 'an-creations', libelle: 'JOUER LES CRÉATIONS' },
    { id: 'an-editeur', libelle: 'OUVRIR L’ÉDITEUR', primaire: true },
  ],
  cartes: [
    {
      sur: 'NOUVEAU DANS LE LABORATOIRE',
      titre: 'COMMUNAUTÉ',
      texte: 'Un nouveau lieu du menu principal. Il s’ouvre sur deux portes : bâtir vos propres salles, et jouer celles des autres.',
      puces: ['Menu principal › COMMUNAUTÉ', 'ÉDITEUR — pour bâtir', 'CRÉATIONS DE LA COMMUNAUTÉ — pour jouer'],
      dessin: DESSIN_MENU,
    },
    {
      sur: 'COMMUNAUTÉ › ÉDITEUR',
      titre: 'BÂTISSEZ VOTRE SALLE',
      texte: 'Parois, zones d’effet, mécanismes, lumière : choisissez un élément dans la barre, posez-le dans la salle.',
      puces: [
        'Restez une seconde sur un élément : la bulle dit comment il marche.',
        'ESSAYER pour tester, ESSAYER ET PUBLIER pour la partager.',
        'Elle se publie quand VOUS atteignez sa sortie : une salle partagée est une salle traversable.',
      ],
      dessin: DESSIN_EDITEUR,
    },
    {
      sur: 'COMMUNAUTÉ › CRÉATIONS DE LA COMMUNAUTÉ',
      titre: 'JOUEZ CELLES DES AUTRES',
      texte: 'Les salles partagées par les joueurs, hors de l’expédition : rien à perdre, tout à battre.',
      puces: [
        'Chaque salle a ses records : le volume sauvé et le chrono.',
        '« Mes créations » : vos salles publiées, à retoucher dans l’éditeur.',
      ],
      dessin: DESSIN_CREATIONS,
    },
  ],
}

// ---- L'ANNONCE DU 03/12 : LA STATION ----------------------------------------------
// Ce qui est arrivé en production les 03/12 (PR 692 et 697), trié pour qui
// JOUE : la carte et ses modules, la loi des étages, l'orbe d'éveil, ce que
// l'ATH montre, l'application. Rien de ce qui n'est pas livré (l'écran du
// versement, les étiquettes en givre) ; rien de la régie ni des outils.

const GIVRE = '#9fdcff'
const BRAISE = '#f08a4b'
const AMBRE = '#f2c98e'
const MEMOIRE = '#6fe0a0'

/** Une case de la station : la vignette du module (la même que la baie de
 *  la carte), ou, pour la Serre et la Chaufferie qui n'en ont pas, un fond
 *  à sa teinte. */
const caseModule = (x: number, y: number, nom: string, vignette: string | null, teinte: string, i: number): string => {
  const id = `an-case-${i}`
  return (
    `<clipPath id="${id}"><rect x="${x}" y="${y}" width="76" height="46" rx="5"/></clipPath>` +
    `<g clip-path="url(#${id})">` +
    (vignette
      ? `<image href="assets/coque2d-vignette-${vignette}.webp" x="${x}" y="${y - 2}" width="76" height="51" preserveAspectRatio="xMidYMid slice"/>`
      : `<rect x="${x}" y="${y}" width="76" height="46" fill="${teinte}"/>`) +
    `<rect x="${x}" y="${y + 34}" width="76" height="12" fill="#030710" opacity=".72"/>` +
    `</g>` +
    `<rect x="${x}" y="${y}" width="76" height="46" rx="5" fill="none" stroke="${LIGNE}"/>` +
    texte(x + 5, y + 43, nom, ENCRE, 6.5)
  )
}

/** La Serre sans vignette : des feuilles qui ondulent, des bulles qui montent
 *  (la serre animée du 02/12, en raccourci). */
const SERRE_VIVE =
  `<g class="an-feuilles">` +
  [14, 30, 46, 62]
    .map((dx, i) => `<path d="M${70 + dx} 108c-6-8-4-16 2-20c2 8 4 14-2 20z" fill="#4fbf7a" opacity="${0.55 + i * 0.1}"/>`)
    .join('') +
  `</g>` +
  `<circle class="an-bulle" cx="96" cy="100" r="2" fill="${GLOW}"/>` +
  `<circle class="an-bulle an-bulle-2" cx="124" cy="102" r="1.6" fill="${GLOW}"/>`

/** La Chaufferie sans vignette : deux gueules de chaudière qui rougeoient. */
const CHAUFFERIE_VIVE = [80, 112]
  .map(
    (x, i) =>
      `<rect x="${x - 10}" y="140" width="20" height="24" rx="3" fill="#3a1c10" stroke="#6a3a22"/>` +
      `<circle class="an-braise${i ? ' an-braise-2' : ''}" cx="${x}" cy="154" r="6" fill="${BRAISE}"/>`,
  )
  .join('')

/** 1. LA STATION : la grille des modules derrière le hub, avec leurs vrais
 *  visages ; un cadre de survol passe de l'un à l'autre. */
const DESSIN_STATION = cadre(
  [
    // le hub et ses coursives
    `<path d="M18 74h12l8 8v30l-8 8H18l-8-8V82z" fill="#0b1826" stroke="${GLOW}" stroke-width="1.2"/>`,
    texte(13, 102, 'HUB', GLOW, 7),
    `<path d="M38 97H62M50 97V39H62M50 97v58H62" stroke="${LIGNE}" stroke-width="1.5" fill="none"/>`,
    // les trois colonnes, rangées haut / milieu / bas
    caseModule(64, 16, 'ÉCHANGEURS', 'echangeurs', '#0d2236', 0),
    caseModule(64, 74, 'SERRE', null, '#0c2418', 1),
    SERRE_VIVE,
    caseModule(64, 132, 'CHAUFFERIE', null, '#2a140c', 2),
    CHAUFFERIE_VIVE,
    caseModule(152, 16, 'CRYOSTAT', 'cryostat', '#0d2236', 3),
    caseModule(152, 74, 'POMPAGE', 'pompage', '#0a1a2a', 4),
    caseModule(152, 132, 'TURBINES', 'turbines', '#2a140c', 5),
    caseModule(240, 16, 'PUITS FROID', 'puits', '#0d2236', 6),
    caseModule(240, 74, 'LABORATOIRE', 'laboratoire', '#0a1a2a', 7),
    caseModule(240, 132, 'TOKAMAK', 'tokamak', '#2a140c', 8),
    // le survol, qui va de module en module (feuille de style)
    `<rect class="an-survol" x="62" y="14" width="80" height="50" rx="6" fill="none" stroke="${AMBRE}" stroke-width="2"/>`,
  ].join(''),
  'La carte de la station : le hub, et neuf modules sur trois rangées, chacun avec son décor',
)

/** Un flocon à six branches, centré en (x, y). */
const flocon = (x: number, y: number, r: number, couleur: string): string =>
  `<g class="an-flocon" style="transform-origin:${x}px ${y}px" stroke="${couleur}" stroke-width="1.6" stroke-linecap="round">` +
  [0, 60, 120]
    .map((a) => `<path d="M${x} ${y - r}V${y + r}" transform="rotate(${a} ${x} ${y})"/>`)
    .join('') +
  [0, 60, 120, 180, 240, 300]
    .map((a) => `<path d="M${x - 3} ${y - r + 4}L${x} ${y - r + 7}L${x + 3} ${y - r + 4}" fill="none" transform="rotate(${a} ${x} ${y})"/>`)
    .join('') +
  `</g>`

/** Un cadenas, en (x, y) le coin haut-gauche de l'anse. */
const cadenas = (x: number, y: number, couleur: string): string =>
  `<path d="M${x + 2} ${y + 8}v-3a5 5 0 0 1 10 0v3" fill="none" stroke="${couleur}" stroke-width="1.6"/>` +
  `<rect x="${x}" y="${y + 8}" width="14" height="10" rx="2" fill="${couleur}"/>`

/** 2. LES ÉTAGES : en haut on gèle, au milieu on coule, en bas on bout. */
const DESSIN_ETAGES = cadre(
  [
    // en haut : la glace
    `<rect x="10" y="10" width="300" height="50" rx="6" fill="#0d2236" stroke="#2a5a7a"/>`,
    flocon(42, 35, 13, GIVRE),
    texte(70, 31, 'EN HAUT', TERNE, 7.5),
    texte(70, 45, 'LA GLACE', GIVRE, 11, 'font-weight="700"'),
    texte(206, 39, '−40 °C', GIVRE, 9),
    cadenas(276, 22, GIVRE),
    // au milieu : le liquide
    `<rect x="10" y="65" width="300" height="50" rx="6" fill="#0a1a2a" stroke="${LIGNE}"/>`,
    `<g class="an-goutte-etage"><path d="M42 74c6 7 9 11 9 15a9 9 0 0 1-18 0c0-4 3-8 9-15z" fill="${GLOW}"/></g>`,
    `<path d="M24 108h36" stroke="${GLOW}" stroke-width="2" opacity=".5"/>`,
    texte(70, 86, 'AU MILIEU', TERNE, 7.5),
    texte(70, 100, 'LE LIQUIDE', GLOW, 11, 'font-weight="700"'),
    texte(206, 94, '18 °C', GLOW, 9),
    texte(256, 94, 'LIBRE', '#3fd69b', 8),
    // en bas : le gaz
    `<rect x="10" y="120" width="300" height="50" rx="6" fill="#2a140c" stroke="#6a3a22"/>`,
    ...[30, 42, 54].map(
      (x, i) =>
        `<path class="an-vapeur an-vapeur-${i}" d="M${x} 162c-5-6 5-10 0-16s5-10 0-16" fill="none" stroke="${BRAISE}" stroke-width="2" stroke-linecap="round" opacity=".85"/>`,
    ),
    texte(70, 141, 'EN BAS', TERNE, 7.5),
    texte(70, 155, 'LE GAZ', BRAISE, 11, 'font-weight="700"'),
    texte(206, 149, '80 °C', BRAISE, 9),
    cadenas(276, 132, BRAISE),
  ].join(''),
  'Les trois étages de la station : la glace en haut, le liquide au milieu, le gaz en bas',
)

/** 3. L'ORBE D'ÉVEIL : la coursive du premier nœud, l'orbe au bout, la
 *  phrase qui se grave au mur une fois bue. */
const DESSIN_ORBE = cadre(
  [
    `<defs><radialGradient id="an-orbe-halo"><stop offset="0" stop-color="${GIVRE}" stop-opacity=".9"/><stop offset=".45" stop-color="${GLOW}" stop-opacity=".35"/><stop offset="1" stop-color="${GLOW}" stop-opacity="0"/></radialGradient></defs>`,
    // la coursive : plafond, sol, et le trait de givre qui la suit
    `<rect x="10" y="20" width="300" height="8" fill="#1a2c3c"/>`,
    `<rect x="10" y="138" width="300" height="12" fill="#4a6b80"/>`,
    `<path d="M10 138H310" stroke="${GIVRE}" stroke-width="1.5" stroke-dasharray="6 5" opacity=".7"/>`,
    texte(16, 16, 'NŒUD DES COURSIVES', TERNE, 7),
    // la phrase, gravée dans le décor
    `<g class="an-grave">` +
      texte(26, 56, 'TRANSFORMATION MANUELLE', GIVRE, 8.5, 'font-weight="700"') +
      texte(26, 70, 'EN GLACE DÉBLOQUÉE', GIVRE, 8.5, 'font-weight="700"') +
      `</g>`,
    // le volume en route, et sa traîne
    `<path d="M78 128q30-26 150-30" stroke="${GLOW}" stroke-dasharray="3 5" fill="none" opacity=".6"/>`,
    `<path d="M70 112c7 8 11 13 11 18a11 11 0 0 1-22 0c0-5 4-10 11-18z" fill="${GLOW}"/>`,
    `<circle cx="66" cy="128" r="2" fill="#030710"/><circle cx="74" cy="128" r="2" fill="#030710"/>`,
    // l'orbe
    `<circle class="an-orbe-halo" cx="250" cy="96" r="38" fill="url(#an-orbe-halo)"/>`,
    `<circle cx="250" cy="96" r="13" fill="#e9f7ff" stroke="${GIVRE}" stroke-width="2"/>`,
    flocon(250, 96, 8, '#3a7fb0'),
  ].join(''),
  'Au premier nœud, la goutte s’approche de l’orbe d’éveil ; au mur, « Transformation manuelle en glace débloquée »',
)

/** 4. L'ATH : le litrage, le condensat, la MÉMOIRE (nouvelle) et la
 *  RÉSERVE (nommée) — des chiffres inventés, pour l'image. */
const DESSIN_ATH = cadre(
  [
    // la capsule d'état
    `<rect x="14" y="16" width="292" height="44" rx="22" fill="#0a1420" stroke="${LIGNE}"/>`,
    `<path d="M40 27c5 6 7 9 7 12a7 7 0 0 1-14 0c0-3 2-6 7-12z" fill="${GLOW}"/>`,
    `<rect x="54" y="33" width="74" height="8" rx="4" fill="#132536"/><rect x="54" y="33" width="52" height="8" rx="4" fill="${GLOW}"/>`,
    texte(56, 54, '12,4 L', ENCRE, 7.5),
    `<path d="M146 30l6 7-6 7-6-7z" fill="${AMBRE}"/>`,
    texte(157, 41, '36', AMBRE, 9),
    // la pastille MÉMOIRE, qui s'allume
    `<g class="an-memoire"><rect x="186" y="26" width="108" height="24" rx="12" fill="#0b2a1c" stroke="${MEMOIRE}"/>` +
      `<circle cx="200" cy="38" r="5" fill="none" stroke="${MEMOIRE}" stroke-width="1.6"/><circle cx="200" cy="38" r="1.6" fill="${MEMOIRE}"/>` +
      texte(212, 42, '412 mém.', MEMOIRE, 9.5, 'font-weight="700"') +
      `</g>`,
    `<path d="M240 66v10" stroke="${MEMOIRE}" stroke-width="1.5"/>`,
    texte(198, 88, 'NOUVEAU', MEMOIRE, 8, 'font-weight="700"'),
    // la plaque RÉSERVE
    `<rect x="14" y="70" width="150" height="30" rx="6" fill="#0b1826" stroke="${LIGNE}"/>`,
    texte(24, 89, 'RÉSERVE', ENCRE, 8.5),
    ...[0, 1, 2].map((i) => `<rect x="${86 + i * 24}" y="78" width="18" height="14" rx="2" fill="${i < 2 ? GLOW : '#132536'}"/>`),
    // la lampe : sa lumière, plus de corps
    `<rect x="14" y="110" width="140" height="58" rx="6" fill="#07111c" stroke="${LIGNE}"/>`,
    `<ellipse cx="84" cy="164" rx="52" ry="8" fill="${AMBRE}" opacity=".18"/>`,
    `<path d="M60 116l-18 48h84l-18-48z" fill="${AMBRE}" opacity=".08"/>`,
    texte(24, 132, 'LA LUMIÈRE RESTE,', TERNE, 7),
    texte(24, 144, 'LA LAMPE S’EFFACE', TERNE, 7),
    // PARAMÈTRES : la liste à gauche, l'explication à droite
    `<rect x="166" y="110" width="140" height="58" rx="6" fill="#07111c" stroke="${LIGNE}"/>`,
    ...[0, 1, 2, 3].map(
      (i) => `<rect x="174" y="${118 + i * 11}" width="46" height="7" rx="2" fill="${i === 1 ? GLOW : '#1a2c3c'}"/>`,
    ),
    `<rect x="228" y="118" width="70" height="42" rx="3" fill="#0b1826" stroke="${GLOW}" stroke-opacity=".5"/>`,
    ...[0, 1, 2].map((i) => `<rect x="234" y="${125 + i * 10}" width="${54 - i * 12}" height="4" rx="2" fill="${TERNE}"/>`),
  ].join(''),
  'L’affichage en partie : la mémoire et la réserve visibles ; les lampes sans corps ; les paramètres expliqués',
)

/** 5. L'APPLICATION : un PC et un Steam Deck, la flèche qui y descend. */
const DESSIN_APPLI = cadre(
  [
    // le PC
    `<rect x="30" y="34" width="110" height="72" rx="5" fill="#0b1826" stroke="${GLOW}" stroke-width="1.5"/>`,
    `<rect x="38" y="42" width="94" height="56" rx="2" fill="#07111c"/>`,
    `<path d="M74 106l-6 16h34l-6-16" fill="none" stroke="${GLOW}" stroke-width="1.5"/><path d="M58 124h54" stroke="${GLOW}" stroke-width="1.5"/>`,
    texte(60, 74, 'SUJET 21', GLOW, 9, 'font-weight="700"'),
    texte(44, 148, 'WINDOWS', ENCRE, 9),
    // le Steam Deck
    `<rect x="172" y="54" width="128" height="56" rx="20" fill="#0b1826" stroke="${GLOW}" stroke-width="1.5"/>`,
    `<rect x="206" y="62" width="60" height="40" rx="3" fill="#07111c"/>`,
    `<circle cx="188" cy="72" r="6" fill="none" stroke="${TERNE}"/><circle cx="284" cy="72" r="6" fill="none" stroke="${TERNE}"/>`,
    `<path d="M186 92h6M189 89v6" stroke="${TERNE}" stroke-width="1.5"/>`,
    ...[0, 1].map((i) => `<circle cx="${280 + i * 7}" cy="${90 + i * 5}" r="2.5" fill="${TERNE}"/>`),
    texte(218, 86, 'SUJET 21', GLOW, 7.5, 'font-weight="700"'),
    texte(196, 148, 'STEAM DECK', ENCRE, 9),
    // la flèche qui descend, de l'un à l'autre
    `<g class="an-telecharge"><path d="M156 16v26m-8-8 8 8 8-8" stroke="${AMBRE}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
      `<path d="M146 48h20" stroke="${AMBRE}" stroke-width="2.5" stroke-linecap="round"/></g>`,
  ].join(''),
  'L’application à installer, pour Windows et pour Steam Deck',
)

export const ANNONCE_STATION: Annonce = {
  id: 'station-2026-12',
  pour: 'joueurs',
  fin: [
    { id: 'an-application', libelle: 'VOIR L’APPLICATION', horsApplication: true },
    { id: 'an-plonger', libelle: 'PLONGER !', primaire: true },
  ],
  cartes: [
    {
      sur: 'DU NOUVEAU DANS LA STATION',
      titre: 'LA STATION SE MONTRE',
      texte:
        'Chaque module a désormais son vrai visage, vu en coupe : silos givrés, pompes, turbines, réacteur. De la carte au module, du module à la salle : on plonge sans coupure.',
      puces: [
        'Survolez un module : sa fiche dit ce qui vous y attend.',
        'La Serre respire : feuilles, bulles et spores bougent pour de vrai.',
        'Sur Steam Deck, la station et la mini-carte se lisent sans plisser les yeux.',
      ],
      dessin: DESSIN_STATION,
    },
    {
      sur: 'LA STATION › SES TROIS ÉTAGES',
      titre: 'CHAQUE ÉTAGE A SA LOI',
      texte:
        'La hauteur d’un module annonce ce que vous devrez devenir pour le traverser. Un cadenas sur la voie ? Il vous manque l’orbe qui l’ouvre.',
      puces: [
        'En haut, tout gèle : il faudra vous faire glace.',
        'Au milieu, le liquide suffit : la voie sûre.',
        'En bas, tout bout : il faudra vous évaporer.',
      ],
      dessin: DESSIN_ETAGES,
    },
    {
      sur: 'AU PREMIER NŒUD',
      titre: 'BUVEZ L’ORBE D’ÉVEIL',
      texte:
        'Au bout de la coursive, une orbe vous attend. Buvez-la : le froid vous saisit… et la glace est à vous.',
      puces: [
        'La transformation en glace se débloque pour de bon.',
        'Sur la carte, la voie gelée s’ouvre devant vous.',
      ],
      dessin: DESSIN_ORBE,
    },
    {
      sur: 'EN EXPÉDITION',
      titre: 'TOUT SOUS LES YEUX',
      texte:
        'Votre mémoire s’affiche maintenant en pleine partie, à côté du condensat, et la réserve porte enfin son nom.',
      puces: [
        'Les lampes ne ressemblent plus à des parois : seule leur lumière reste.',
        'PARAMÈTRES : chaque réglage s’explique à droite dès qu’on le vise.',
      ],
      dessin: DESSIN_ATH,
    },
    {
      sur: 'MENU PRINCIPAL › APPLICATION',
      titre: 'EMPORTEZ LE LABO',
      texte: 'Le jeu existe aussi en application à installer, pour Windows et pour Steam Deck.',
      puces: [
        'Sur PC, le premier chargement est bien plus court.',
        'QUITTER LE JEU depuis le menu, même à la manette.',
      ],
      dessin: DESSIN_APPLI,
      horsApplication: true,
    },
  ],
}

/** Les annonces, dans l'ordre où elles se montrent (une par lancement). */
export const ANNONCES: readonly Annonce[] = [ANNONCE_COMMUNAUTE, ANNONCE_STATION]

// ---- QUAND LA MONTRER ------------------------------------------------------------

/** Relit la liste des annonces vues — illisible : aucune. */
export function lisAnnoncesVues(brut: string | null): string[] {
  if (!brut) return []
  try {
    const v = JSON.parse(brut) as unknown
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** La liste, l'annonce marquée vue (sans doublon). */
export function marqueAnnonceVue(vues: readonly string[], id: string): string[] {
  return vues.includes(id) ? [...vues] : [...vues, id]
}

export interface EtatAnnonce {
  /** déjà vue sur cet emplacement */
  vues: readonly string[]
  /** COMMUNAUTÉ paraît dans le rail (accueil.ts, LIEUX_PREMIER_LANCEMENT) :
   *  annoncer un lieu invisible n'aurait pas de sens — si un jour il se
   *  cache encore, l'annonce attendra qu'il paraisse */
  lieuVisible: boolean
  /** une partie tourne derrière la fiche (une pause) : on n'interrompt pas */
  enPause: boolean
  /** la partie a laissé une trace (la fiche a grandi : main.ts, progression) */
  aJoue: boolean
}

export function annonceAMontrer(a: Annonce, e: EtatAnnonce): boolean {
  if (e.enPause || e.vues.includes(a.id)) return false
  return a.pour === 'joueurs' ? e.aJoue : e.lieuVisible
}

/** La première annonce de la liste qui attend d'être vue, ou null. */
export function prochaineAnnonce(liste: readonly Annonce[], e: EtatAnnonce): Annonce | null {
  return liste.find((a) => annonceAMontrer(a, e)) ?? null
}

/** L'annonce telle qu'on la montre ici : dans l'application, sans ce qui
 *  propose de l'installer. Le même id : vue ici, vue partout. */
export function annoncePourIci(a: Annonce, dansApplication: boolean): Annonce {
  if (!dansApplication) return a
  return {
    ...a,
    cartes: a.cartes.filter((c) => !c.horsApplication),
    fin: a.fin.filter((b) => !b.horsApplication),
  }
}

// ---- LE RENDU ----------------------------------------------------------------------

const esc = (t: string): string =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Le corps de la fenêtre pour la carte `i` : le dessin, les mots, les
 *  points de pagination et les boutons. La dernière carte porte les
 *  boutons de l'annonce (`fin`) : y aller tout de suite. */
export function rendCarteAnnonce(a: Annonce, i: number): string {
  const n = a.cartes.length
  const k = Math.max(0, Math.min(i, n - 1))
  const c = a.cartes[k]
  const derniere = k === n - 1
  return (
    `<div class="an-figure">${c.dessin}</div>` +
    `<div class="an-mots">` +
    `<p class="an-sur">${esc(c.sur)}</p>` +
    `<h2 id="an-titre">${esc(c.titre)}</h2>` +
    `<p class="an-texte">${esc(c.texte)}</p>` +
    `<ul class="an-puces">${c.puces.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` +
    `</div>` +
    `<div class="an-pied">` +
    `<div class="an-points" role="tablist" aria-label="Cartes">` +
    a.cartes
      .map(
        (_, j) =>
          `<button type="button" class="an-point" role="tab" data-carte="${j}" aria-selected="${j === k}" aria-label="Carte ${j + 1} sur ${n}"></button>`,
      )
      .join('') +
    `</div>` +
    `<div class="an-actions">` +
    (k > 0 ? `<button type="button" id="an-prec">‹ PRÉCÉDENT</button>` : '') +
    (derniere
      ? a.fin
          .map((b) => `<button type="button" id="${esc(b.id)}"${b.primaire ? ' class="primary"' : ''}>${esc(b.libelle)}</button>`)
          .join('')
      : `<button type="button" id="an-suiv" class="primary">SUIVANT ›</button>`) +
    `</div>` +
    `</div>`
  )
}
