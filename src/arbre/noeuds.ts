// L'ARBRE DES MÉMOIRES — le CONTENU. Une table, rien d'autre.
//
// ⚠️ CONTENU QUI VA BOUGER. Les trente-deux nœuds sont la liste du document
// « Arbre de compétences : que mettre dedans » (05/12, deuxième version), sur
// laquelle le concepteur a dit de partir en prévenant qu'il y aurait beaucoup
// de changements ; prix et monnaie ne sont pas tranchés. L'écran ne lit que
// cette table — changer un nom, un texte, un prix ou l'ordre ne demande de
// toucher ni au dessin ni à la navigation.
//
// LA RÈGLE DU CONTENU : un nœud donne un GESTE ou une capacité, jamais un
// pourcentage (« pas juste du buff » — les bonus chiffrés restent aux cartes
// de run). Quelques gestes ont deux paliers, et chaque palier change ce que
// le geste fait : il porte donc son propre texte (`paliers`).
//
// REMPLIR L'ARBRE. Chaque branche a la même charpente :
//
//     cœur ── RACINE ──┬── geste d'entrée ── capacité
//                      ├── geste d'entrée ── MAÎTRE    (sur l'axe de la branche)
//                      └── geste d'entrée ── capacité
//
// et quatre aides l'écrivent : `racine`, `geste`, `capacite`, `maitre`. Une
// branche porte TROIS ou QUATRE gestes d'entrée (les éventails `TROIS` et
// `QUATRE` donnent leurs places), et une capacité n'est pas obligée d'en
// pendre : les branches n'ont pas toutes la même taille. Un nœud hors
// charpente s'écrit en clair (voir le mystère, en bas). Le test
// noeuds.spec.ts passe la table au garde-fou du modèle : un nœud qui en
// chevauche un autre, un trait qui part de nulle part ou une case hors de
// son secteur font tomber le test, avec le nom du fautif.
//
// `aVenir: true` marque un geste qui N'EXISTE PAS ENCORE dans le jeu (dix-sept
// sur trente-deux). La consigne du 05/12 : ne pas les développer pour
// l'instant, mais qu'ils soient PRÉSENTS dans l'arbre, sous cadenas, et
// lisibles sur ce qu'ils proposent. Un tel nœud se montre donc avec sa fiche,
// ne se tisse pas, et ne ferme pas la voie de ce qui pend sous lui. Retirer
// le drapeau le jour où le geste est jouable.

import type { BrancheId, IconeNoeud, NoeudArbre } from './modele'

interface Fiche {
  nom: string
  desc: string
  icone: IconeNoeud
  sous?: string
  /** un texte par palier, quand chacun change le geste */
  paliers?: readonly string[]
  aVenir?: boolean
}

/** L'entrée d'une branche, collée au cœur. Sans prix : `origine` (tenue à
 *  la sortie de cuve) ou `gagne` (où elle se gagne en run). */
function racine(
  id: string,
  branche: BrancheId,
  f: Fiche,
  acces: { prix: number } | { origine: true } | { gagne: string },
): NoeudArbre {
  return {
    id,
    branche,
    rang: 1,
    cran: 0,
    parents: [],
    ...f,
    ...('prix' in acces ? { couts: [acces.prix] } : acces),
  }
}

/** Les places des gestes d'entrée sur le deuxième anneau, en crans (négatif :
 *  à rebours des aiguilles). À quatre, l'éventail se décale d'un demi-cran :
 *  les seize places font alors le tour du plateau à égale distance, et le
 *  dernier geste d'une branche n'est pas plus près de la voisine que de son frère. */
const TROIS = [-1, 0, 1] as const
const QUATRE = [-1.5, -0.5, 0.5, 1.5] as const

/** Un geste d'entrée, sur le deuxième anneau, à la place `cote` de son
 *  éventail. Deux textes de palier = deux paliers, au barème. */
function geste(id: string, de: NoeudArbre, cote: number, f: Fiche): NoeudArbre {
  const couts = (f.paliers?.length ?? 1) > 1 ? [ENTREE, SECOND_PALIER] : [ENTREE]
  return { id, branche: de.branche, rang: 2, cran: cote, parents: [de.id], couts, ...f }
}

/** Une capacité du second rang : elle pend sous son geste, sur le même rayon. */
function capacite(id: string, de: NoeudArbre, f: Fiche): NoeudArbre {
  return { id, branche: de.branche, rang: 3, cran: de.cran, parents: [de.id], couts: [CAPACITE], ...f }
}

/** Le maître : au bord du disque, TOUJOURS sur l'axe de la branche (même si
 *  le geste dont il pend ne l'est pas), plus gros que les autres. */
function maitre(id: string, de: NoeudArbre, f: Fiche, plus: Pick<NoeudArbre, 'exige' | 'gagne'> = {}): NoeudArbre {
  return { id, branche: de.branche, rang: 4, cran: 0, parents: [de.id], couts: [MAITRE], maitre: true, ...f, ...plus }
}

// le barème de la proposition : cinq prix, pas un de plus
const ENTREE = 30
const SECOND_PALIER = 50
const CAPACITE = 70
const MAITRE = 140
const RACINE_GENERAL = 20

// ---- EN HAUT : LE LIQUIDE — bondir, se rassembler, rappeler ce qu'on a semé ----------
const liquide = racine(
  'liquide',
  'liquide',
  {
    nom: 'LIQUIDE',
    sous: 'FUSION · LIQUÉFACTION',
    desc: 'Revenir au liquide depuis la glace et depuis la vapeur. C’est l’origine : on sort de cuve en le sachant.',
    icone: 'goutte',
  },
  { origine: true },
)
const dash = geste('dash-d-eau', liquide, QUATRE[0], {
  nom: 'DASH D’EAU',
  desc: 'Éjecter d’un coup une plus grande réserve d’eau, et bondir à l’opposé.',
  paliers: ['Le corps éjecte d’un coup une grande réserve d’eau et bondit à l’opposé.', 'Viser le bond ralentit le temps.'],
  icone: 'jet',
  aVenir: true,
})
const regroupement = geste('regroupement', liquide, QUATRE[1], {
  nom: 'REGROUPEMENT',
  desc: 'Toucher le corps le rassemble.',
  paliers: ['Toucher le corps le rassemble en son centre, où qu’on touche.', 'Il se rassemble là où on le touche.'],
  icone: 'regroupement',
})
const filament = geste('filament', liquide, QUATRE[2], {
  nom: 'FILAMENT',
  desc: 'Étirer un bras d’eau jusqu’à un point sans le détacher. Avec l’ancrage, tout le corps suit.',
  icone: 'filament',
  aVenir: true,
})
const rappel = geste('rappel', liquide, QUATRE[3], {
  nom: 'RAPPEL',
  desc: 'Un tourbillon au point visé ramène les gouttes éparpillées et les dépose.',
  icone: 'tourbillon',
})

// ---- À DROITE : LA GLACE — corriger, tirer, se planter ---------------------------------
const solidification = racine(
  'solidification',
  'glace',
  {
    nom: 'SOLIDIFICATION',
    sous: 'LIQUIDE → GLACE',
    desc: 'Se changer en glace au bouton : le bloc garde son élan.',
    icone: 'flocon',
  },
  { gagne: 'AU NŒUD DES COURSIVES' },
)
const eclat = geste('eclat', solidification, QUATRE[0], {
  nom: 'ÉCLAT',
  desc: 'En glace, viser ralentit le temps ; relâcher détache un éclat du corps, qui part droit devant.',
  icone: 'eclat',
})
const fissure = geste('fissure', solidification, QUATRE[1], {
  nom: 'FISSURE',
  desc: 'Du gaz se forme au cœur du bloc et sort par une fissure : le bloc dévie à l’opposé.',
  paliers: ['Une correction par gel.', 'Deux corrections par gel.'],
  icone: 'fissure',
  aVenir: true,
})
const crampon = geste('crampon', solidification, QUATRE[2], {
  nom: 'CRAMPON',
  desc: 'Tenir le geste avant un contact : le bloc se plante dans la paroi au lieu de rebondir.',
  icone: 'crampon',
  aVenir: true,
})
const coque = geste('coque', solidification, QUATRE[3], {
  nom: 'COQUE',
  desc: 'Ne geler que la surface : un bloc dehors, de l’eau dedans.',
  icone: 'coque',
  aVenir: true,
})

// ---- EN BAS : LE GÉNÉRAL — lire une salle, trier ses cartes, survivre à une erreur -----
const echantillon = racine(
  'second-echantillon',
  'general',
  {
    nom: 'SECOND ÉCHANTILLON',
    desc: 'Un échantillon de secours de plus au départ de chaque descente.',
    icone: 'fiole',
  },
  { prix: RACINE_GENERAL },
)
const prevision = geste('prevision', echantillon, TROIS[2], {
  nom: 'PRÉVISION',
  desc: 'Sur demande, la vraie trajectoire du corps se dessine sur trois secondes.',
  icone: 'prevision',
})
const tri = geste('tri-du-tirage', echantillon, TROIS[1], {
  nom: 'TRI DU TIRAGE',
  desc: 'Reprendre la main sur le tirage de cartes de fin de salle.',
  paliers: ['Relancer un tirage de cartes.', 'Bannir une carte pour le reste de la run.'],
  icone: 'tri',
})
const flair = geste('flair-de-cachette', echantillon, TROIS[0], {
  nom: 'FLAIR DE CACHETTE',
  desc: 'Les voiles du premier tableau tombent d’emblée.',
  icone: 'oeil',
})

// ---- À GAUCHE : LA VAPEUR — piloter le nuage, retomber où l'on veut, se partager -------
const vaporisation = racine(
  'vaporisation',
  'vapeur',
  {
    nom: 'VAPORISATION',
    sous: 'LIQUIDE → VAPEUR',
    desc: 'Se changer en vapeur au bouton : passer les évents, viser, dasher.',
    icone: 'vapeur',
  },
  { gagne: 'AU SECOND NŒUD DES COURSIVES' },
)
const virage = geste('virage', vaporisation, QUATRE[3], {
  nom: 'VIRAGE',
  desc: 'Maintenir la visée pendant un dash : sa trajectoire se courbe vers elle.',
  icone: 'virage',
  aVenir: true,
})
const precipitation = geste('precipitation', vaporisation, QUATRE[2], {
  nom: 'PRÉCIPITATION',
  desc: 'Toucher un point : le nuage s’y rassemble et y retombe en eau, d’un seul tenant.',
  icone: 'rosee',
  aVenir: true,
})
const aspiration = geste('aspiration', vaporisation, QUATRE[1], {
  nom: 'ASPIRATION',
  desc: 'Le nuage boit les gouttes libres qu’il traverse.',
  icone: 'aspiration',
  aVenir: true,
})
const souffle = geste('souffle', vaporisation, QUATRE[0], {
  nom: 'SOUFFLE',
  desc: 'Le dash pousse ce qu’il frôle : gouttes libres, éclats, glaçons.',
  icone: 'souffle',
  aVenir: true,
})

/** L'arbre entier, dans l'ordre des branches (haut, droite, bas, gauche). */
export const NOEUDS_ARBRE: readonly NoeudArbre[] = [
  liquide,
  dash,
  regroupement,
  filament,
  rappel,
  capacite('adherence', dash, {
    nom: 'ADHÉRENCE',
    desc: 'Tenir le geste au contact d’une paroi : le corps s’y colle et s’y arrête, puis repart d’un bond.',
    icone: 'adherence',
    aVenir: true,
  }),
  maitre('ancrage', regroupement, {
    nom: 'ANCRAGE',
    desc: 'Le point touché ne bouge plus : sur un corps étiré, toute la masse éloignée vient à lui.',
    icone: 'ancre',
    aVenir: true,
  }),
  capacite('miroir', filament, {
    nom: 'MIROIR',
    desc: 'La surface du corps renvoie un laser un court instant.',
    icone: 'miroir',
    aVenir: true,
  }),
  capacite('scission', rappel, {
    nom: 'SCISSION',
    desc: 'Se couper en deux à la demande pour passer deux ouvertures, puis se rejoindre.',
    icone: 'scission',
    aVenir: true,
  }),

  solidification,
  eclat,
  fissure,
  crampon,
  coque,
  capacite('jet-fige', eclat, {
    nom: 'JET FIGÉ',
    desc: 'Geler ce qu’on vient d’éjecter : les gouttes deviennent des glaçons qui calent une porte ou font un pont.',
    icone: 'glacons',
    aVenir: true,
  }),
  maitre(
    'sublimation',
    fissure,
    {
      nom: 'SUBLIMATION',
      sous: 'GLACE → VAPEUR',
      desc: 'Glace vers vapeur d’un souffle, sans repasser par le liquide.',
      icone: { de: 'flocon', vers: 'vapeur' },
    },
    { exige: ['vaporisation'], gagne: 'DANS LA CACHE DU CRYOSTAT' },
  ),
  capacite('ricochet', crampon, {
    nom: 'RICOCHET',
    desc: 'Appuyer au moment du choc : le rebond garde toute sa vitesse.',
    icone: 'patins',
    aVenir: true,
  }),

  echantillon,
  prevision,
  tri,
  flair,
  capacite('fantome', prevision, {
    nom: 'FANTÔME',
    desc: 'La silhouette de son record rejoue la salle : on voit où elle a gelé, dashé, viré.',
    icone: 'fantome',
  }),
  maitre('quatrieme-carte', tri, {
    nom: 'QUATRIÈME CARTE',
    desc: 'Une carte de plus à chaque tirage de fin de salle.',
    icone: 'carte',
  }),
  capacite('soupape-de-secours', flair, {
    nom: 'SOUPAPE DE SECOURS',
    desc: 'À la dernière impulsion, la bonbonne se verse toute seule dans le corps.',
    icone: 'soupape',
  }),

  vaporisation,
  virage,
  precipitation,
  aspiration,
  souffle,
  capacite('dernier-souffle', virage, {
    nom: 'DERNIER SOUFFLE',
    desc: 'Réserve de dashs à sec : un dash de plus, payé en volume.',
    icone: 'buse',
    aVenir: true,
  }),
  maitre(
    'condensation',
    precipitation,
    {
      nom: 'CONDENSATION',
      sous: 'VAPEUR → GLACE',
      desc: 'Vapeur vers glace d’un claquement, sans repasser par le liquide.',
      icone: { de: 'vapeur', vers: 'flocon' },
    },
    { exige: ['solidification'], gagne: 'DANS LA CACHE DU TOKAMAK' },
  ),
  capacite('eclaireur', aspiration, {
    nom: 'ÉCLAIREUR',
    desc: 'Ne vaporiser qu’une part du corps : elle part en nuage, le reste attend en liquide.',
    icone: 'eclaireur',
    aVenir: true,
  }),

  // le quatrième état : les deux liens mystère de l'écran d'avant. Il se
  // devine au bout de la vapeur, rien ne s'y tisse
  {
    id: 'plasma',
    branche: 'vapeur',
    rang: 5,
    // 23° après l'axe : entre le voyant de la plaque « VAPEUR » et le premier glyphe de la rigole
    cran: 1.02,
    parents: ['condensation'],
    nom: '???',
    sous: 'SECTEUR SCELLÉ',
    desc: 'Une entité inconnue, au-delà de la vapeur. Le lien se devine ; la mémoire ne se tisse pas encore.',
    icone: 'mystere',
    mystere: true,
  },
]
