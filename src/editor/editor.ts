// Éditeur de tableaux — vue schématique en 2D, pensée pour la précision
// plutôt que pour la beauté : on y dessine des rectangles, on les déplace, on
// les redimensionne, et on essaie le tableau sans quitter la page.
//
// Le rendu WebGL du jeu n'est pas réutilisé ici : une vue à plat, avec les
// matériaux en aplats de couleur et les cotes lisibles, se lit mieux pour
// construire un niveau — l'aperçu réel, c'est le bouton ESSAYER.

import {
  LAMPE_COULEUR_DEFAUT,
  LAMPE_HAUTEUR_DEFAUT,
  LAMPE_HAUTEUR_MAX,
  LAMPE_HAUTEUR_MIN,
  LAMPE_PORTEE_MIN,
  bornePorteeLampe,
  MATERIAL_NAMES,
  MAT_CHAUD,
  MAT_FROID,
  MAT_GRILLE,
  MAT_MEMBRANE,
  MAT_RIDEAU,
  MAT_SURCHAUFFEUR,
  MAT_MIROIR,
  MAT_VIDE,
  MAT_BAIE,
  PLAFONDS_CONNUS,
  dansBoite,
  estUnFond,
  MAT_HYDROPHILE,
  MAT_HYDROPHOBE,
  MAT_WALL,
  TABLEAU_1BIS,
  TABLEAUX,
  TABLEAUX_ECOLE,
  ZONE_CAUSES,
  subtractBox,
  subtractBoxOblique,
  subtractSponge,
  zoneName,
  zoneOutline,
  type LevelDef,
  type ObstacleBox,
  type DecalDef,
  type SpongeDef,
  type StructureDef,
  type WorldLabel,
  type ZoneForce,
  type MonnaiePlot,
  type PlotMeta,
  type RailDef,
  type RoleAncre,
  FIGURES_MARCHAND,
  type FigureMarchand,
} from '../game/level'
import { figureMarchand } from '../game/metaAssets'
import {
  CHASSE_ALLURE_DEFAUT,
  CHASSE_DUREE_DEFAUT,
  PORTE_ALLURE_DEFAUT,
  PORTE_SENS_DEFAUT,
  PUITS_FORCE_DEFAUT,
  PUITS_RAYON_DEFAUT,
  MIRE_POINTS_DEFAUT,
  MIRE_R_DEFAUT,
  COUPELLE_R_DEFAUT,
  COUPELLE_SEUIL_DEFAUT,
  type PorteMaterialisation,
} from '../game/level'
import { bornerAspiration, bornerSeuil, champCoupelle } from '../game/coupelle'
import { traceTrajectoire } from '../game/trajectoire'
import { periodeCoeur } from '../game/puits'
import { tableauCibles, tableauCouperet, tableauOrbites, tableauPalet, tableauRafales } from '../game/minijeux'
import { tableauRonde } from '../game/ronde'
import { builtinPresets, loadStoredPresets, type Preset } from '../bench/presets'
import { iconeInstrumentHTML } from '../game/iconesStation'
import { catalogueRecompenses } from '../game/recompenses'
import { descriptionInstrument } from '../game/instruments'
import { grainsPuits, rayonNoyau } from '../game/puitsDessin'
import { FluidSim, KIND_PLAYER } from '../sim/solver'
import {
  PORTE_MATERIALISATION_NOMS,
  PORTE_PIVOT_NOMS,
  porteCoupe,
  porteDuree,
  portePart,
  portePolygone,
} from '../game/porte'
import {
  ARTICLES_COMPTOIR,
  ROLES_ANCRE,
  TABLEAU_HUB,
  TABLEAU_HUB_COMPACT,
} from '../game/hub'
import { TABLEAU_HUB_ROTONDE } from '../game/hubRotonde'
import { REPARATIONS, ficheReparation, fichesReparations } from '../game/reparations'
import {
  PUPITRES,
  fichePupitre,
  plaquePupitre,
  type EcranPupitre,
} from '../game/pupitres'
import {
  COQUE_COTES,
  COQUE_COTE_NOMS,
  FORME_COQUE,
  coquePieces,
} from '../game/formes'
import { aPieces, cleBoite, formesPhysiques } from '../game/conduite'
import { contourAura, porteesAura, type ContourPieces } from './aura'
import { grilleEponge } from './eponge'
import { dessinePorte } from '../render/porteBlindee'
import { PAS_TUBES } from '../render/luminaires'
import {
  deplaceDans,
  ditLeDeplacement,
  indicesDuGroupe,
  memeGroupeDePeinture,
  rangsDePeinture,
  type SensOrdre,
} from '../game/ordre'
import {
  CHANFREIN_MAX,
  EP_MAX,
  EP_MIN,
  STRUCT_CHAMBRE,
  STRUCT_COULOIR,
  boxesDesStructures,
  cotesOuverts,
  coutStructures,
  dansCoque,
  epaisseurDe,
  gommeStructure,
  structureNeuve,
  structureViable,
} from '../game/structures'
import { ETAL_ECONOMAT, TABLEAU_ECONOMAT } from '../game/economat'
import {
  angleGomme,
  boiteZone,
  coinsZone,
  dansZone,
  gommerEponges,
  gommerPieces,
  recoller,
  zoneDroite,
  zonesPinceau,
  zoneDuTrace,
  zoneEstDroite,
  type Zone,
  type ZoneGomme,
} from './gomme'
import {
  accroche,
  FORCES_REDRESSE,
  peindreParoi,
  piece,
  redresseTrait,
  sommetCarre,
  type Accroche,
  type ForceRedresse,
  type PointePinceau,
  type ReglageTrait,
} from './pinceauParoi'
import {
  arcEntre,
  contourDe,
  pieceAnneau,
  pieceArc,
  piecesPleines,
  reconnaisForme,
  type FormeReconnue,
  ecritReglageFormes,
  litReglageFormes,
} from './formesReconnues'
import { remplir } from './remplissage'
import {
  cleFiche,
  ficheElement,
  ficheStatique,
  type Fiche,
  type FicheSurcharge,
  type Surcharges,
} from './fiches'
import {
  COINS_OBLIQUES,
  COTES_OBLIQUES,
  POIGNEES_OBLIQUES,
  pivotPoignee,
  pointPoignee,
  redimensionneOblique,
  type Poignee,
} from './oblique'
import {
  accroche as accrocheRail,
  coupeRail,
  insereNoeud,
  longueurRail,
  longueurTroncon,
  noeudProche,
  railProche,
  regleLongueurTroncon,
  retireNoeud,
  tronconProche,
} from './rails'
import {
  ARC_EPAISSEUR_DEFAUT,
  ARC_OUVERTURE_DEFAUT,
  FORME_ARC,
  ARC_BOUT_NOMS,
  FORME_CAPSULE,
  FORME_COIN,
  FORME_DISQUE,
  FORME_NAMES,
  SENS_NOMS,
  FORME_RECT,
  formeOutline,
} from '../game/formes'
import {
  CODE_HUB,
  MECANIQUE_NOMS,
  MOMENT_NOMS,
  checkLevel,
  codeCanon,
  decodeCodeAtelier,
  estCodeHub,
  numeroTableau,
  parseLevel,
  serializeLevel,
  type LieuVerdict,
} from '../game/levelIO'
import {
  analyseSaisie,
  genereNiveau,
  genereNiveauAtelier,
  type OptionsGen,
} from '../game/generateur'
import { MAX_LUMIERES,
  MAX_BOXES,
} from '../render/renderer'
import { canalDeCible, traceLaser } from '../game/laser'
import {
  motifDeSelection,
  motifDeStructure,
  pave,
  PAVAGE_MAX,
  phrasePavage,
  REGLAGES_PAVAGE_DEFAUT,
  tailleMotif,
  type Jointure,
  type ReglagesPavage,
} from './pavage'
import {
  coteDuBandeau,
  directionDuCote,
  directionVisee,
  lampeAdossee,
  paroiLaPlusProche,
} from './adosse'
import {
  OUVERTURE_MAX,
  OUVERTURE_MIN,
  borneDirection,
  borneOuverture,
  OUVERTURE_DEFAUT,
} from '../render/retombee'
import {
  colle,
  copie,
  decalageDeCollage,
  DEMI_FIOLE,
  DEMI_MARCHAND,
  elementsDansCadre,
  type PressePapier,
} from './pressePapier'
import { DEFAULT_PARAMS, type SimParams } from '../sim/params'
import { PISTES, PISTE_NOMS, type Piste } from '../game/soundtrack'
import {
  deleteLevel,
  fetchLibrary,
  raisonDuRefus,
  reorderLibrary,
  saveLevel,
  type StoredLevel,
} from '../game/netLevels'
import { appelle } from '../game/reseau'
import { issueChargement, questionChargement, tableauOuvert } from './chargement'
import { EBAUCHES } from './ebauches'
import { Historique, type Pas, type Repere } from './historique'
import { iconeOutil } from './iconesAtelier'
import { aideDe } from './aidesAtelier'
import { defileLigne } from './defileLigne'
import { CLE_ATELIER_META, CLE_ATELIER_SALLE, CLE_ATELIER_SALLES } from '../game/clesAtelier'
import { ZOOM_MAX, ZOOM_MIN, zoomBorne } from './zoomVue'
import { cadreDuLieu, vueSurCadre } from './controle'
import { TapDoigts, type GesteTap } from './tapDoigts'
import { recalculeTraits } from './traitEconome'
import { centreSymetrie, miroirsAutour, placeAxe, priseAxeSous, priseDuMode, pousseAxe, type PriseAxe } from './symetrie'
import { debordent, dimensionsCuve, poigneeCuveSous, pousseCuve, tireCuve, type Bornes, type PoigneeCuve } from './cuve'
import { installeBandeaux, type Bandeaux, type Cote } from './bandeaux'
import {
  empreinteSalle,
  etatDeSalle,
  lisSalles,
  memeVersion,
  messageRetraits,
  nouvelleCleSalle,
  rangeSalle,
  retireSalle,
  retraitsPrevus,
  salleDeLaCreation,
  versEmpreinte,
  type SalleAtelier,
} from './sallesAtelier'
import { FILTRE_SALLES_DES, MOTS_BANDEAU, MOTS_PARTAGE, clePlis, lisPlis, pastillePartage, pliOuvert, type EtatPartage } from './plisColonne'
import {
  FAMILLES_JOUEUR,
  cleDOutil,
  commandesDe,
  coupeLiens,
  familleDuDock,
  basculePinceau,
  lisPalier,
  outilDeSelection,
  outilPermis,
  posePalier,
  verdictsJoueur,
  reglagesDeSelection,
  relie,
} from './profilJoueur'

const STORE_KEY = 'projet21.editeur.v1'
// À côté du brouillon : le LIEN avec la bibliothèque — quelle entrée est
// ouverte (openId) et le contenu qu'elle avait à la dernière synchro (base).
// C'est ce qui permet, à l'ouverture, de détecter qu'un autre appareil a
// enregistré une version plus récente du même tableau.
const META_KEY = 'projet21.editeur.meta.v1'
// (les plis de la colonne de droite, retenus par profil : editor/plisColonne.ts)
// les deux colonnes latérales repliées ou non (editor/bandeaux.ts)
const BANDEAUX_KEY = 'projet21.editeur.bandeaux.v1'
// les aides au placement (aimant de grille, alignement auto) : un réglage
// de la MAIN, pas du tableau — il suit le concepteur d'une séance à l'autre
const AIDES_KEY = 'projet21.editeur.aides.v1'
const FORMES_KEY = 'projet21.editeur.formes.v1'
// L'ATELIER DU JOUEUR a son brouillon À PART : celui du concepteur porte
// des éléments réservés (boutique, ancres…) et un lien avec la
// bibliothèque officielle — rien de cela ne doit passer chez le joueur, ni
// l'inverse. Son « openId » est l'identifiant de la CRÉATION publiée.
// L'ATELIER DU JOUEUR range ses salles DANS LE COFFRE de l'emplacement
// (game/clesAtelier.ts) : ce sont des créations du joueur, elles suivent sa
// partie, l'export et le Steam Cloud. Les clés y sont nommées ; l'éditeur
// les reçoit par le crochet stockageAtelier (le coffre), le navigateur à
// défaut (les essais, le banc).
const ATELIER_KEY = CLE_ATELIER_SALLE
const ATELIER_META_KEY = CLE_ATELIER_META
const ATELIER_SALLES_KEY = CLE_ATELIER_SALLES

// Couleurs des matériaux : celles de la légende du jeu, pour qu'on reconnaisse
// une surface d'un écran à l'autre.
const MAT_COLORS: Record<number, string> = {
  [MAT_WALL]: '#4a6b80',
  [MAT_HYDROPHILE]: '#2ec6c9',
  [MAT_HYDROPHOBE]: '#a878e8',
  [MAT_FROID]: '#8fc8ee',
  [MAT_GRILLE]: '#8fb0c6',
  [MAT_CHAUD]: '#ff8a3c',
  [MAT_MEMBRANE]: '#35c9a0',
  [MAT_RIDEAU]: '#9fb9d8',
  [MAT_SURCHAUFFEUR]: '#29d8ff',
  [MAT_MIROIR]: '#b8c8dc',
  [MAT_VIDE]: '#1a2a44',
  [MAT_BAIE]: '#5a7fb0',
}
const ZONE_COLORS: Record<ZoneForce, string> = {
  libre: '#7b93a8',
  eau: '#63b7e6',
  glace: '#8fc8ee',
  vapeur: '#f2c98e',
}

// LES DÉCALQUES : le décor sans physique. Une seule liste, lue par l'outil,
// par le panneau de propriétés et par les tests — le moteur lit la même
// (game/level.ts) et la lecture d'un tableau écarte tout ce qui n'y est pas.
// Exportées pour les tests (decalques.spec.ts) : la palette et la lecture
// doivent garder la même liste.
export const DECAL_SORTES: DecalDef['kind'][] = [
  'tuyaux',
  'vanne',
  'ecran-off',
  'ecran-on',
  'fiole-pleine',
  'fiole-vide',
  'serre-ble-nain',
  'serre-rampe',
  'serre-rampe-a',
  // les stations du hub : c'est l'admin qui les pose, le moteur ne fait que
  // les assombrir quand leur station est en panne (reparations.ts)
  'hub-eclairage',
  'hub-table-depart',
  'hub-mur-records',
  'hub-bac-sable',
  'hub-distillateur',
]
export const DECAL_NOMS: Record<DecalDef['kind'], string> = {
  tuyaux: 'Tuyaux',
  vanne: 'Vanne',
  'ecran-off': 'Écran éteint',
  'ecran-on': 'Écran allumé',
  'fiole-pleine': 'Fiole pleine',
  'fiole-vide': 'Fiole vide',
  'serre-ble-nain': 'Serre — blé nain',
  'serre-rampe': 'Serre — gouttière',
  'serre-rampe-a': 'Serre — gouttière (seconde)',
  // le méta : jamais dans la palette (ces pièces sont SYNTHÉTISÉES par le
  // moteur à partir des plots, du banc et du marchand posés) — mais le
  // dictionnaire les nomme quand même, la table doit être complète
  'meta-alcove': 'Méta — alcôve d’étal',
  'meta-banc': 'Méta — pupitre du banc',
  'meta-automate': 'Méta — l’automate de l’Économat',
  'meta-aine': 'Méta — l’Aîné du comptoir',
  'sas-raccord': 'Sas de raccord',
  'sas-raccord-v': 'Sas de raccord (quart de tour)',
  // la trappe d'une porte ouverte : synthétisée depuis les portes posées
  // (porteBlindee.ts), jamais dans la palette
  'porte-trappe': 'Porte — trappe',
  'porte-trappe-v': 'Porte — trappe (quart de tour)',
  'porte-trappe-bout': 'Porte — sabot de trappe',
  'porte-trappe-bout-v': 'Porte — sabot de trappe (quart de tour)',
  'porte-trappe-bout-v-haut': 'Porte — sabot de trappe (quart de tour, haut)',
  'hub-eclairage': 'Hub — réseau d’éclairage',
  'hub-table-depart': 'Hub — table de départ',
  'hub-mur-records': 'Hub — mur des records',
  'hub-bac-sable': 'Hub — bac d’essai',
  'hub-distillateur': 'Hub — distillateur',
}

/** Les deux figures de marchand, comme le panneau les nomme. */
const FIGURE_NOMS: Record<FigureMarchand, string> = {
  automate: 'L’automate (Économat, condensat)',
  aine: 'L’Aîné, Sujet 1 (mémoire)',
}

// LES ANCRES MÉTA : les rendez-vous du module. Jusqu'ici la géométrie du
// hub les devinait — donc un module rebâti à la main n'en avait aucun.
// Elles se POSENT maintenant comme le reste : un rectangle, un rôle.
const ANCRE_NOMS: Record<RoleAncre, string> = {
  station: 'Station de réparation',
  degat: 'Barrière d’aile condamnée',
  'table-depart': 'Table de départ',
  'sas-scelle': 'Alcôve du secteur 4',
  sceau: 'Sceau du secteur 4',
  'porte-cuve': 'Porte de la cuve (acte 0)',
  'sas-givre': 'Sortie gardée — givre',
  'sas-vapeur': 'Sortie gardée — vapeur',
}
const ANCRE_NOTES: Record<RoleAncre, string> = {
  station:
    'LA STATION : le corps qui entre dans ce rectangle PAIE la remise en état (le prix vit au catalogue des réparations). Tant qu’elle est en panne, sa plaque « EN PANNE — RÉPARER · N MÉMOIRE » s’affiche ici même.',
  degat:
    'LA BARRIÈRE : elle condamne l’aile de sa station tant que celle-ci n’est pas réparée — une porte d’énergie qu’aucun faisceau n’ouvre. Payer la station la lève à chaud, sans respawn.',
  'table-depart':
    'LA TABLE DE DÉPART : au contact, le récapitulatif de ce qu’on emporte (vies, bonbonne, fioles, provisions) — une fois la station « table de départ » réparée.',
  'sas-scelle':
    'L’ALCÔVE DU SECTEUR 4 : la 4e sortie. Quand tout le récit est raconté ET la passerelle réparée, y entrer joue la FIN.',
  sceau:
    'LE SCEAU : la barrière qui tient le secteur 4 même passerelle réparée — seule la fin de l’arc du récit la lève.',
  'porte-cuve':
    'LA PORTE DE LA CUVE : close tant que l’acte 0 n’est pas joué — le sujet naît enfermé, la séquence ALERTE la crève.',
  'sas-givre':
    'LA SORTIE GARDÉE PAR LE RIDEAU (la glace l’écarte) : y entrer lance une descente NEUVE.',
  'sas-vapeur':
    'LA SORTIE GARDÉE PAR LA GRILLE (la vapeur passe) : y entrer lance une descente NEUVE (descente du jour).',
}

/** La fiche catalogue d'un plot posé — la monnaie choisit le catalogue. */
function ficheArticle(
  p: PlotMeta,
): { id: string; nom: string; icone: string; prix: number } | null {
  return p.monnaie === 'memoire'
    ? (ARTICLES_COMPTOIR.find((a) => a.id === p.article) ?? null)
    : (ETAL_ECONOMAT.find((a) => a.id === p.article) ?? null)
}

// LES MATIÈRES D'UNE PORTE DE COULOIR : celles qui trient le passage.
// Le rideau n'écarte que la glace, la grille ne laisse que le souffle, la
// membrane ne laisse que l'eau — et la paroi ferme tout net.
const MATIERES_PORTE = [
  MAT_RIDEAU,
  MAT_GRILLE,
  MAT_MEMBRANE,
  MAT_WALL,
  MAT_FROID,
  MAT_CHAUD,
]

type Tool =
  | { kind: 'select' }
  | { kind: 'box'; material: number; forme?: number }
  // LE PINCEAU DE PAROIS (05/12) : un trait libre peint dans la matière
  // courante (comme les moules)
  | { kind: 'pinceau' }
  | { kind: 'sponge' }
  | { kind: 'zone'; force: ZoneForce }
  | { kind: 'cache' }
  // Le DÉCOR : un décalque posé à la main (jusqu'ici, seuls les tableaux
  // écrits ou générés en portaient — la serre demandait de pouvoir en poser)
  | { kind: 'decal'; sorte: DecalDef['kind'] }
  | { kind: 'spawn' }
  | { kind: 'exit' }
  | { kind: 'label' }
  | { kind: 'laser' }
  | { kind: 'cible' }
  | { kind: 'puits' }
  | { kind: 'mire' }
  | { kind: 'coupelle' }
  | { kind: 'porte' }
  | { kind: 'chasse' }
  // Le MÉTA : la pastille de condensat (la monnaie de run, bue au contact)
  // et l'emplacement de FIOLE (un seul par tableau)
  | { kind: 'condensat' }
  | { kind: 'fiole' }
  // Le MÉTA POSÉ : le plot d'article (rectangle d'achat, monnaie choisie à
  // l'outil), le banc des mémoires (un seul), le marchand (un seul), et
  // l'éclat de mémoire (+N gravés au contact, une fois par run)
  | { kind: 'plot'; monnaie: MonnaiePlot }
  | { kind: 'banc' }
  | { kind: 'pupitre' }
  | { kind: 'marchand' }
  | { kind: 'eclat' }
  // L'ANCRE MÉTA : station de réparation, barrière d'aile, table de départ,
  // secteur scellé, porte de cuve, sorties gardées — le rôle se choisit
  // ensuite dans le panneau
  | { kind: 'ancre' }
  // LE KIT DE COQUE : des structures VIDES qui dessinent le terrain de jeu.
  // On les RECOUVRE l'une l'autre : là où le vide de l'une traverse la
  // paroi de l'autre, la porte se perce toute seule.
  | { kind: 'structure'; type: number }
  | { kind: 'rail' }
  | { kind: 'lumiere' }
  | { kind: 'bande' }
  // L'APPLIQUE : une lampe ORIENTÉE, adossée à la paroi la plus proche du
  // clic (editor/adosse.ts) — glisser depuis elle la tourne
  | { kind: 'applique' }
  | { kind: 'cut' }
  | { kind: 'gomme' }

type Sel =
  | { kind: 'box'; index: number }
  | { kind: 'sponge'; index: number }
  | { kind: 'zone'; index: number }
  | { kind: 'cache'; index: number }
  | { kind: 'label'; index: number }
  | { kind: 'laser'; index: number }
  | { kind: 'cible'; index: number }
  | { kind: 'puits'; index: number }
  | { kind: 'mire'; index: number }
  | { kind: 'coupelle'; index: number }
  | { kind: 'porte'; index: number }
  | { kind: 'chasse'; index: number }
  | { kind: 'condensat'; index: number }
  | { kind: 'fiole' }
  | { kind: 'plot'; index: number }
  | { kind: 'banc' }
  | { kind: 'pupitre'; index: number }
  | { kind: 'marchand' }
  | { kind: 'eclat'; index: number }
  | { kind: 'ancre'; index: number }
  | { kind: 'structure'; index: number }
  | { kind: 'rail'; index: number }
  | { kind: 'lumiere'; index: number }
  | { kind: 'decal'; index: number }
  | { kind: 'exit' }
  | { kind: 'spawn' }
  | null

/** Ce que l'outil Superposition peut désigner : une paroi ou une éponge —
 *  l'une comme l'autre est de la matière qui peut prendre le dessus. */
type CutCible = { kind: 'box' | 'sponge'; index: number }

interface Rect {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

const HANDLE_PX = 9 // demi-côté d'une poignée, en pixels écran
// le bras de la poignée d'une lampe orientée (pixels écran) : hors du disque
// où l'on attrape la lampe elle-même (26 px au moins, hitTest)
const BRAS_LAMPE_PX = 62

export interface EditorHooks {
  /** Essayer le tableau dans le jeu ; l'éditeur se masque. Dans l'atelier,
   *  `publier` dit si la sortie atteinte publie la salle (« ESSAYER ET
   *  PUBLIER ») ou non (« ESSAYER » : un essai pour soi). */
  play(level: LevelDef, opts?: { publier?: boolean }): void
  /** Quitter l'éditeur et revenir à la fiche d'essai. */
  quit(): void
  /** Nom de l'opérateur, estampillé sur les tableaux enregistrés. */
  operator(): string
  /** La bibliothèque a changé : le jeu recharge sa séquence. */
  libraryChanged(levels: StoredLevel[]): void
  /** Ouvrir LA PLANCHE (l'écran d'ordonnancement en cartes visuelles) —
   * l'éditeur n'ordonne plus lui-même, il y renvoie. */
  planche?(): void
  /** Le modificateur de MULTI-SÉLECTION est-il tenu ? (L2 sur Steam Deck :
   * pas de touche Maj au trackpad — L2 + clic vaut Maj + clic.) */
  modMulti?(): boolean
  /** Les paramètres VIFS du banc de réglage — pas les défauts figés. Les
   * portées dessinées (aspiration du sas, auras, rails) suivent ainsi la
   * valeur renseignée, en direct. Absent : les défauts font l'affaire. */
  params?(): SimParams
  /** Les cinématiques connues (livrées, poste, partagées) — l'éditeur en
   * fait des menus déroulants : on choisit un TITRE, jamais un code de
   * mémoire. Absent : les champs restent des saisies libres. */
  cines?(): { code: string; titre: string }[]
  /** Les séquences in-map connues, même usage. */
  sequences?(): { code: string; titre: string }[]
  /** LES BIOMES de la carte de la station (code + nom du module) : le
   * champ Biome du tableau en fait un menu. Absent : le champ se cache. */
  biomes?(): { code: string; nom: string; horsJeu?: true }[]
  /** Où l'atelier du joueur range ses salles : le COFFRE de l'emplacement
   *  (coffre.stockage). Absent : le stockage du navigateur. */
  stockageAtelier?(): { getItem(c: string): string | null; setItem(c: string, v: string): void; removeItem(c: string): void }
}

/**
 * Un menu déroulant de codes (cinématiques, séquences). Le code COURANT est
 * conservé même s'il ne figure pas dans la liste — une cinématique pas
 * encore composée, ou une partagée pas encore arrivée, ne doit jamais
 * effacer le réglage d'un tableau.
 */
function optionsCodes(
  liste: { code: string; titre: string }[],
  courant: string,
): string {
  const orphelin = courant && !liste.some((c) => c.code === courant)
  return (
    `<option value="">— aucune —</option>` +
    liste
      .map(
        (c) =>
          `<option value="${c.code}"${c.code === courant ? ' selected' : ''}>${c.titre} [${c.code}]</option>`,
      )
      .join('') +
    (orphelin
      ? `<option value="${courant}" selected>${courant} (introuvable)</option>`
      : '')
  )
}

function blankLevel(): LevelDef {
  return {
    name: 'Nouveau tableau',
    code: '21-?',
    journal:
      'Entrée de journal du protocole : ce que le laboratoire a observé dans cette cuve.',
    bounds: { minX: -1200, minY: -750, maxX: 1200, maxY: 750 },
    spawn: { x: -950, y: 0, n: 900 },
    exit: { minX: 1040, minY: -120, maxX: 1180, maxY: 120 },
    boxes: [],
    sponges: [],
    labels: [{ x: 1110, y: 0, text: 'SAS', tone: 'sas' }],
    zones: [],
    par: 3,
  }
}

/** La salle vierge de l'atelier : une cuve, un départ, une sortie — rien
 *  de ce que la liste blanche retirerait (ni code, ni par, ni zones). */
function salleJoueurVierge(): LevelDef {
  return {
    name: 'Ma salle',
    code: 'J-BROUILLON',
    journal: '',
    bounds: { minX: -1200, minY: -750, maxX: 1200, maxY: 750 },
    spawn: { x: -950, y: 0, n: 900 },
    exit: { minX: 1040, minY: -120, maxX: 1180, maxY: 120 },
    boxes: [],
    sponges: [],
    labels: [{ x: 1110, y: 0, text: 'SAS', tone: 'sas' }],
  }
}

/** Les boutons de la barre que l'atelier du joueur ne montre pas : la
 *  bibliothèque officielle, le générateur, les échanges de fichiers, les
 *  outils de mise en scène. ESSAYER, annuler, zoomer, la grille, l'aimant
 *  et l'ALIGNEMENT restent — l'alignement y était caché par erreur (le
 *  concepteur, 24/11 : « il manque […] l'aide à l'alignement »). */
const BARRE_CONCEPTEUR = [
  'ed-gen', 'ed-save', 'ed-save-as', 'ed-import', 'ed-copy', 'ed-export',
  'ed-montage', 'ed-images', 'ed-fiches', 'ed-planche',
]

/** Le temps d'arrêt sur un outil de la barre avant que son aide s'ouvre
 *  (le concepteur, 24/11 : « après 1 à 2 secondes ») — assez pour qu'un
 *  simple passage de la souris ne fasse rien clignoter. */
export const DELAI_AIDE_MS = 1200

/** Les outils transverses de la barre de l'atelier, dans l'ordre de
 *  OUTILS_TRANSVERSES ; ce qu'ils font est dans leur aide (aidesAtelier.ts). */
const TRANSVERSES_DOCK: readonly { outil: string; nom: string }[] = [
  { outil: 'select', nom: 'Sélection' },
  // LE PINCEAU, BASCULE et non outil (06/12) : le joueur ne le trouvait
  // « que dans la gomme » — celui des parois dormait en dernier des Parois,
  // hors de la ligne visible. Le concepteur : « il faut que le choix pinceau
  // ou forme soit toujours accessible, comme sélection ». Il passe donc de
  // la forme au pinceau dans ce qu'on a en main : la gomme peint ou trace sa
  // zone, une paroi se peint dans sa matière, et un second appui rend la forme.
  { outil: 'pinceau', nom: 'Pinceau' },
  { outil: 'gomme', nom: 'Gomme' },
  { outil: 'cut', nom: 'Superposer' },
]

export class LevelEditor {
  /** La police des étiquettes — une seule définition : le TRACÉ et la ZONE
   * CLIQUABLE doivent se mesurer dans la même, sinon elles divergent en
   * silence et l'on reclique à côté de ce qu'on voit. */
  private static readonly POLICE_LABEL = '600 11px ui-monospace, monospace'

  private readonly host: HTMLElement
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly hooks: EditorHooks

  private level: LevelDef = blankLevel()
  private tool: Tool = { kind: 'select' }
  private sel: Sel = null
  private grid = 20
  private snap = true
  // LE NŒUD ACTIF du rail sélectionné : celui que le panneau décrit et
  // règle. Sans lui, un rail à plusieurs points n'offrait qu'un bloc à
  // pousser — impossible d'en reprendre un seul coude.
  private railNoeud = 0
  private railNoeudDe = -1 // le rail auquel ce rang se rapporte
  // L'ACCROCHE en cours (le nœud voisin où le point tiré va se poser) :
  // dessinée en halo, elle annonce la jonction AVANT le relâcher.
  private railAccroche: { x: number; y: number } | null = null
  // L'ALIGNEMENT AUTOMATIQUE (magnétisme aux voisins : bords, centres,
  // écarts égaux) est distinct de l'aimant de GRILLE. Il rend service la
  // plupart du temps, mais il tire parfois une pièce là où on ne veut pas
  // (signalé sur des arcs qu'on veut raccorder au pixel) : il se coupe à la
  // case ALIGNEMENT, ou momentanément en tenant Alt pendant le geste.
  private alignAuto = true

  // caméra de l'éditeur : monde → écran
  private camX = 0
  private camY = 0
  private zoom = 0.3
  /** Le zoom affiché à côté de ses boutons, dans la scène. */
  private readonly zoomVal: HTMLElement | null

  // Doigts posés sur la carte : à DEUX, on pince — l'écart zoome la CARTE
  // (pas la page : sur iPad, le pincement du navigateur emportait tout
  // l'écran, interface comprise) et le centre déplace la vue.
  private readonly doigts = new Map<number, { x: number; y: number }>()
  private pinceEcart: number | null = null
  private pinceCentre: { x: number; y: number } | null = null
  // Le dernier pointeur qui a parlé : une poignée de 9 px se vise à la
  // souris, jamais au doigt ni au stylet — sa ZONE SENSIBLE s'élargit donc
  // (le dessin, lui, ne bouge pas : viser large sans alourdir l'écran).
  private pointeur: 'mouse' | 'tactile' = 'mouse'

  // geste en cours
  private drag:
    | null
    | { mode: 'pan'; sx: number; sy: number; camX: number; camY: number }
    | { mode: 'create'; x0: number; y0: number; x1: number; y1: number }
    // le trait du PINCEAU de la gomme, point par point (monde, sans aimant)
    | { mode: 'pinceau'; pts: { x: number; y: number }[] }
    | { mode: 'arc3'; a: { x: number; y: number }; b: { x: number; y: number } }
    // l'AXE DE LA SYMÉTRIE tenu : sa ligne verticale, l'horizontale ou les deux
    | { mode: 'axe'; prise: PriseAxe }
    // LE CADRE DE SÉLECTION : tracé dans le vide à l'outil Sélection, il
    // retient tout ce qu'il entoure entièrement. `ajout` (Maj tenue) :
    // le cadre s'ajoute à la sélection en cours au lieu de la remplacer.
    | { mode: 'lasso'; x0: number; y0: number; x1: number; y1: number; ajout: boolean }
    | {
        mode: 'move'
        ox: number
        oy: number
        start: Rect
        pts?: { x: number; y: number }[]
      }
    | {
        mode: 'multimove'
        ox: number
        oy: number
        prevDx: number
        prevDy: number
      }
    | { mode: 'aim'; index: number }
    // la poignée d'une lampe orientée : glisser la tourne. `pose` : elle
    // vient d'être posée à l'outil Applique (le relâcher rend la main à la
    // sélection) ; `depuis` : là où le geste a commencé — sous quelques
    // pixels, c'est un clic, la direction trouvée à la pose reste
    | { mode: 'viseLampe'; index: number; pose?: boolean; depuis: { sx: number; sy: number } }
    // le puits vient d'être posé : glisser règle son rayon
    | { mode: 'rayon'; index: number }
    // la mire vient d'être posée : glisser règle son rayon
    | { mode: 'rayonMire'; index: number }
    // la coupelle vient d'être posée : glisser règle le rayon de sa bouche
    | { mode: 'rayonCoupelle'; index: number }
    // un nœud de rail au bout du doigt. `trace` : le point vient d'être
    // POSÉ à l'outil Rail (le relâcher juge alors s'il compte) ; sans lui,
    // c'est un coude existant qu'on reprend, et il reste où on le laisse.
    | { mode: 'railpt'; index: number; point: number; trace?: boolean }
    // pivot : le coin OPPOSÉ d'une boîte oblique — il reste cloué au monde,
    // le redimensionnement se calcule dans le repère local de la boîte
    | {
        mode: 'resize'
        edge: string
        start: Rect
        pivot?: { x: number; y: number; angle: number; poignee: Poignee }
      }
    | { mode: 'rotate'; index: number }
    // UN BORD DE LA CUVE au bout du pointeur (bouton Redimensionner) :
    // `depart` = les bornes au moment de la prise, le geste s'y rapporte
    | { mode: 'cuve'; code: PoigneeCuve; ox: number; oy: number; depart: Bornes } = null

  // LE MODE REDIMENSIONNER (bouton de la scène, R3 à la manette) : le
  // contour de la cuve porte des poignées, et le clic ne sert plus qu'à les
  // tirer — ou, dans le vide, à promener la vue. Rien d'autre ne se
  // sélectionne : on ne déplace pas une paroi en voulant agrandir la salle.
  private redimCuve = false

  // Sélection MULTIPLE (Maj + clic) : déplacée d'un bloc, supprimée d'un
  // coup, ou passée aux outils d'alignement du panneau.
  private multi: Sel[] = []
  /** Les réglages du PAVAGE (répéter un motif en grille), gardés d'un
   *  panneau à l'autre : le panneau se redessine à chaque commit, un champ
   *  qui ne vivrait que dans le DOM perdrait sa valeur au premier clic. */
  private pavage: ReglagesPavage = { ...REGLAGES_PAVAGE_DEFAUT }
  // l'APPUI LONG tactile en cours : il vaudra Maj + clic s'il tient 480 ms
  private appuiLong: { timer: number; sx: number; sy: number } | null = null
  // LE PRESSE-PAPIER (Ctrl+C / Ctrl+X / Ctrl+V) : des clones, pas des
  // indices — une suppression entre la copie et le collage ne le fausse pas
  private pressePapier: PressePapier | null = null
  // La souris sur la carte (monde), pour coller SOUS LE CURSEUR ; nulle
  // quand elle est sortie (le collage retombe alors sur un pas fixe)
  private souris: { x: number; y: number } | null = null

  private hint = ''

  // La bulle savante du survol : l'élément div, son minuteur d'apparition
  // (650 ms de souris posée), et la clé de l'élément qu'elle décrit.
  private bulle!: HTMLDivElement
  private bulleTimer: number | null = null
  private bulleCle = ''
  // Les fiches RÉÉCRITES par les concepteurs (magasin partagé /api/fiches) :
  // chargées à l'ouverture, elles remplacent le texte statique de la bulle.
  private surcharges: Surcharges = {}
  private ficheVoile: HTMLDivElement | null = null

  // Images du jeu (illustrations de zones, décals) : chargées à la demande,
  // le dessin se rafraîchit quand elles arrivent — l'éditeur montre la même
  // chose que la cuve.
  private readonly imgs = new Map<string, HTMLImageElement>()

  private img(name: string): HTMLImageElement | null {
    let im = this.imgs.get(name)
    if (!im) {
      im = new Image()
      im.src = `/assets/${name}.webp`
      im.onload = () => this.draw()
      this.imgs.set(name, im)
    }
    return im.complete && im.naturalWidth > 0 ? im : null
  }

  // Bibliothèque partagée : la liste, et l'entrée actuellement ouverte
  private library: StoredLevel[] = []
  private openId = ''
  // le contenu de l'entrée ouverte à la DERNIÈRE synchro (ouverture depuis
  // la séquence, ou enregistrement) : si le brouillon lui est identique,
  // c'est qu'aucun travail local n'attend — la bibliothèque peut rattraper
  private base = ''
  private busy = false
  // L'ATELIER DU JOUEUR (profilJoueur.ts) : le même éditeur, un autre
  // visage — palette réduite, paliers au lieu de nombres, brouillon à part,
  // aucune bibliothèque officielle. Une seule instance : le DOM de
  // l'éditeur n'en supporte qu'une, le profil se choisit à l'ouverture.
  private joueur = false
  /** les poignées qui replient les colonnes latérales (bandeaux.ts) */
  private bandeaux: Bandeaux | null = null
  // RELIER : la porte (ou la chasse) qui attend sa commande — le prochain
  // clic sur la carte la désigne
  private relierVers: Sel = null
  /** L'INCLINAISON de la gomme, en degrés (0 : la gomme droite d'avant).
   *  Retenue d'un gommage à l'autre, réglée dans la colonne de droite. */
  private gommeAngle = 0
  /** « Prendre l'angle d'une pièce » : le prochain clic, gomme en main,
   *  copie l'inclinaison de la pièce visée au lieu de gommer. */
  private gommePrendAngle = false
  /** LE PINCEAU (demandé le 05/12) : la gomme se promène au lieu de tracer
   *  un rectangle — sa pointe est un carré de `gommeTaille` unités, tourné
   *  comme la gomme. */
  private gommeMode: 'zone' | 'pinceau' = 'zone'
  private gommeTaille = 48
  /** LE PINCEAU DE PAROIS (05/12, « surtout pour faire des formes
   *  originales ») : sa pointe et sa taille, retenues d'un trait à l'autre. */
  private pinceauPointe: PointePinceau = 'ronde'
  private pinceauTaille = 32
  /** La force du redressement (« décider de la puissance du redressement »,
   *  JuC137, 05/12) — normal : le réglage livré d'abord. */
  private pinceauForce: ForceRedresse = 'normal'
  /** LES GESTES DU PINCEAU, regroupés (« groupe bien toutes ces
   *  fonctionnalités », JuC137, 06/12) : le trait LIBRE (qui reconnaît les
   *  formes), l'ARC EN TROIS POINTS, et REMPLIR une zone fermée. */
  private pinceauGeste: 'libre' | 'arc3' | 'remplir' = 'libre'
  /** Une forme reconnue se pose PLEINE (un bloc qu'on agrandit), en
   *  CONTOUR (des murs), ou pas du tout (le trait reste un trait). */
  /** LA RECONNAISSANCE DE FORME, un interrupteur (JuC137, 08/12) : on veut
   *  parfois un trait libre qui reste libre, sans qu'un « à peu près
   *  carré » devienne un carré. Retenue d'une séance à l'autre, comme les
   *  aides au placement ; le rendu (pleine ou contour) est gardé à part pour
   *  retrouver le sien en la rallumant. */
  private pinceauReconnait = litReglageFormes(LevelEditor.lisStockage(FORMES_KEY)).reconnait
  private pinceauRendu: 'pleines' | 'contour' = litReglageFormes(LevelEditor.lisStockage(FORMES_KEY)).rendu
  private get pinceauFormes(): 'pleines' | 'contour' | 'non' {
    return this.pinceauReconnait ? this.pinceauRendu : 'non'
  }
  private static lisStockage(cle: string): string | null {
    try {
      return localStorage.getItem(cle)
    } catch {
      return null
    }
  }
  private ecritFormes(): void {
    try {
      localStorage.setItem(FORMES_KEY, ecritReglageFormes({ reconnait: this.pinceauReconnait, rendu: this.pinceauRendu }))
    } catch {
      // stockage refusé : le réglage ne tiendra que la séance — sans gravité
    }
  }
  /** LA SYMÉTRIE : chaque geste se répète en miroir autour du milieu de la
   *  salle — vertical (gauche ⇄ droite), horizontal (haut ⇄ bas), ou les
   *  deux (quatre copies). */
  private pinceauSymetrie: 'non' | 'verticale' | 'horizontale' | 'double' = 'non'
  /** L'arc en trois points en attente de son troisième point : ses deux
   *  bouts sont posés, la souris le courbe. */
  private arcAttente: { a: { x: number; y: number }; b: { x: number; y: number } } | null = null
  /** Où passe l'axe de la symétrie : null = au milieu de la salle. On le
   *  place soi-même (JuC137, 06/12) : au milieu seulement, on ne dessinait
   *  pas en miroir autour d'un pilier décentré. */
  private axeSymetrie: { x: number; y: number } | null = null
  /** « Placer l'axe » enfoncé : toucher la salle y amène l'axe, et la croix
   *  de la manette le pousse (main.ts) au lieu de zoomer. */
  private axeEnMain = false
  /** L'ACCROCHE MAGNÉTIQUE : là où le trait a commencé collé (une paroi), la
   *  cible que propose la souris en ce moment, et si le trait s'est assez
   *  éloigné de son début pour pouvoir y revenir (refermer une boucle). */
  private pinceauDebut: Accroche | null = null
  private pinceauAimant: Accroche | null = null
  private pinceauParti = false
  /** Le moule tenu avant la bascule vers le pinceau (0 : le rectangle),
   *  rendu au second appui — basculePinceau. */
  private formeAvantPinceau = 0
  // LA BARRE DE L'ATELIER : la famille dont les outils sont montrés
  private familleDock = FAMILLES_JOUEUR[0].id
  // l'outil que la barre a vu au dernier tracé : la famille ne le suit
  // que quand il CHANGE (familleDuDock)
  private outilVuDock = ''
  /** La minuterie de la bulle d'aide de la barre (0 : aucune). */
  private minuterieAide = 0
  // la clé locale de la salle ouverte dans l'atelier (MES SALLES)
  private cleSalle = ''
  // LA DERNIÈRE PUBLICATION tentée, et ce qu'elle a donné : l'encart la
  // garde, même si l'écran de fin a été refermé avant la réponse
  private dernierePub: { ok: boolean; message: string } | null = null
  /** Ce que le dernier rangement a fait sortir de MES SALLES ('' : rien). */
  private avisRangement = ''

  constructor(host: HTMLElement, hooks: EditorHooks) {
    this.host = host
    this.hooks = hooks
    this.canvas = host.querySelector('#ed-canvas') as HTMLCanvasElement
    this.zoomVal = host.querySelector('#ed-zoom-val')
    this.ctx = this.canvas.getContext('2d')!
    // LA BULLE SAVANTE : au survol posé d'un élément, sa fiche (effet par
    // état, paramètres vifs) apparaît après un court délai — jamais pendant
    // un geste, jamais sous une souris qui bouge.
    this.bulle = document.createElement('div')
    this.bulle.className = 'ed-bulle'
    this.bulle.hidden = true
    document.body.appendChild(this.bulle)
    this.bulle.addEventListener('mouseleave', () => this.cacheBulle())
    this.bulle.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('.ed-bulle-mod')
      if (b instanceof HTMLElement && b.dataset.cle) {
        this.ouvreEditionFiche(b.dataset.cle)
        this.cacheBulle()
      }
    })
    this.bindBullesOutils()
    document
      .getElementById('ed-fiches')
      ?.addEventListener('click', () => this.ouvreRelectureFiches())
    this.bindUi()
    this.bindCanvas()
    this.restore()
    this.historique = new Historique(this.etat())
    this.majBoutonsHistoire()
    void this.refreshLibrary()
    // Sonde de test : l'éditeur depuis la console (comme __sim, __run, __fin)
    ;(window as unknown as { __editeur: LevelEditor }).__editeur = this
  }

  // ——— Annuler / Rétablir (Ctrl+Z / Ctrl+Y) ————————————————
  // L'historique retient des instantanés JSON du tableau : chaque commit qui
  // CHANGE le tableau en pousse un (les messages sans changement ne comptent
  // pas). Annuler remonte, rétablir redescend — toute action nouvelle coupe
  // la branche du futur, comme partout ailleurs. Chaque pas emporte aussi
  // l'ENTRÉE OUVERTE (cf. historique.ts : l'échangette écrasée du 28/08).
  private historique = new Historique({ snap: '', openId: '', base: '' })

  private etat(): Pas {
    return { snap: serializeLevel(this.level), openId: this.openId, base: this.base }
  }

  private histoire(): void {
    this.historique.note(this.etat())
    this.majBoutonsHistoire()
  }

  // LE TAP À DEUX OU TROIS DOIGTS (editor/tapDoigts.ts), comme Procreate :
  // deux doigts annulent, trois rétablissent. Le repère est pris quand le
  // premier doigt se pose — ce qu'il a fait seul (un clic, une pose) est
  // défait avec le geste, et l'annulation vise bien la retouche d'avant.
  private tapDoigts = new TapDoigts()
  private repereTap: Repere | null = null

  private gesteTap(geste: GesteTap): void {
    if (this.repereTap) {
      const courant = this.historique.revientA(this.repereTap)
      this.appliqueSnap(courant, '')
      this.repereTap = null
    }
    if (geste === 'annuler') this.undo()
    else this.redo()
  }

  private undo(): void {
    const pas = this.historique.annule({ openId: this.openId, base: this.base })
    if (!pas) {
      this.status('Rien à annuler.')
      return
    }
    this.appliqueSnap(pas, 'Annulé.')
  }

  private redo(): void {
    const pas = this.historique.retablit({ openId: this.openId, base: this.base })
    if (!pas) {
      this.status('Rien à rétablir.')
      return
    }
    this.appliqueSnap(pas, 'Rétabli.')
  }

  private appliqueSnap(pas: Pas, msg: string): void {
    const { level } = parseLevel(JSON.parse(pas.snap))
    if (!level) return // un instantané vient de serializeLevel : toujours lisible
    this.level = level
    // le contenu revient AVEC son entrée : annuler une ouverture rouvre le
    // tableau d'avant, et ENREGISTRER vise celui qu'on a sous les yeux
    const changeDEntree = pas.openId !== this.openId
    this.openId = pas.openId
    this.base = pas.base
    this.sel = null
    this.multi = []
    this.cutWinner = null
    this.previsionExacte = null // le tableau a changé : la ligne exacte, comme au commit
    this.persist()
    this.syncForm()
    this.majBoutonsHistoire()
    if (changeDEntree) this.renderLibrary()
    this.hint = msg
    this.draw()
  }

  private majBoutonsHistoire(): void {
    const u = this.host.querySelector('#ed-undo') as HTMLButtonElement | null
    const r = this.host.querySelector('#ed-redo') as HTMLButtonElement | null
    if (u) u.disabled = !this.historique.peutAnnuler
    if (r) r.disabled = !this.historique.peutRetablir
  }

  // ——— Ouverture / fermeture ———————————————————————————————
  open(level?: LevelDef): void {
    if (level) {
      this.level = structuredClone(level)
      this.histoire() // l'ouverture remplace le brouillon : elle s'annule aussi
    }
    this.host.classList.add('visible')
    this.fitView()
    this.syncForm()
    this.peintEtatSalle()
    this.draw()
    if (this.joueur) return // ni bibliothèque officielle, ni fiches du concepteur
    void this.refreshLibrary()
    void this.chargeSurcharges()
  }

  /** LE PROFIL : le concepteur (tout l'éditeur) ou le joueur (l'atelier).
   *  Basculer range le brouillon du profil quitté sous SA clé, reprend celui
   *  de l'autre, et repart d'un historique neuf — on n'annule pas d'un
   *  profil à l'autre. */
  setProfil(profil: 'concepteur' | 'joueur'): void {
    const joueur = profil === 'joueur'
    if (joueur === this.joueur) return
    this.persist()
    this.joueur = joueur
    this.level = joueur ? salleJoueurVierge() : blankLevel()
    this.openId = ''
    this.base = ''
    this.cleSalle = ''
    this.dernierePub = null
    this.restore()
    this.sel = null
    this.multi = []
    this.relierVers = null
    this.setTool({ kind: 'select' })
    this.historique = new Historique(this.etat())
    this.majBoutonsHistoire()
    this.appliqueProfilDom()
  }

  /** Le profil courant — main.ts route l'essai et sa conclusion selon lui. */
  get profil(): 'concepteur' | 'joueur' {
    return this.joueur ? 'joueur' : 'concepteur'
  }

  /** L'identifiant de la création publiée depuis ce brouillon (vide : pas
   *  encore publiée). Rangé comme l'entrée ouverte du concepteur. */
  get creationId(): string {
    return this.joueur ? this.openId : ''
  }

  /** Note l'identifiant que le serveur a donné à la salle publiée : les
   *  prochaines publications la RETOUCHENT au lieu d'en créer une autre. */
  noteCreation(id: string, publiee: LevelDef): void {
    if (!this.joueur) return
    this.openId = id
    // ce qui est EN LIGNE, en empreinte : l'encart « Votre salle » compare le
    // brouillon à cette version pour dire si des retouches attendent d'être
    // partagées (une copie entière doublait le poids du coffre)
    this.base = empreinteSalle(serializeLevel(publiee))
    this.persist()
    this.peintEtatSalle()
  }

  /** Ouvre une salle de MES SALLES : la salle en cours est rangée d'abord,
   *  et l'historique repart (on n'annule pas d'une salle à l'autre). */
  private ouvreSalle(cle: string): void {
    this.persist()
    const s = lisSalles(this.sa().getItem(ATELIER_SALLES_KEY)).find((x) => x.cle === cle)
    if (!s) return
    let level: LevelDef | null = null
    try {
      level = parseLevel(JSON.parse(s.salle)).level
    } catch {
      level = null
    }
    if (!level) {
      this.status('Cette salle ne se relit plus.')
      return
    }
    this.chargeSalle(level, s.cle, s.creationId, s.base)
    // comme la liste des tableaux du concepteur : la salle choisie, MES
    // SALLES se replie — on ne la déplie que pour changer de salle
    this.replieBibliotheque()
    this.status(`« ${level.name} » ouverte.`)
  }

  private chargeSalle(level: LevelDef, cle: string, creationId: string, base: string): void {
    this.level = level
    this.cleSalle = cle
    this.openId = creationId
    this.base = base
    this.sel = null
    this.multi = []
    this.relierVers = null
    this.dernierePub = null
    this.historique = new Historique(this.etat())
    this.majBoutonsHistoire()
    this.persist()
    this.fitView()
    this.syncForm()
    this.validate()
    this.peintEtatSalle()
    this.draw()
  }

  /** Ouvre dans l'atelier une salle PUBLIÉE (depuis l'écran CRÉATIONS) :
   *  sa copie locale si ce poste l'a, sinon la version en ligne, rangée
   *  dans MES SALLES. */
  ouvreCreation(creationId: string, enLigne: LevelDef): void {
    if (!this.joueur) return
    const deja = salleDeLaCreation(lisSalles(this.sa().getItem(ATELIER_SALLES_KEY)), creationId)
    if (deja) {
      this.ouvreSalle(deja.cle)
      return
    }
    this.persist()
    const cle = nouvelleCleSalle()
    const serialisee = serializeLevel(enLigne)
    if (!this.accepteRetraits({ cle, nom: enLigne.name, salle: serialisee, creationId, base: '', majLe: new Date().toISOString() })) return
    this.chargeSalle(structuredClone(enLigne), cle, creationId, empreinteSalle(serialisee))
  }

  /** AVANT d'ajouter une salle à MES SALLES : si la liste est pleine, dire
   *  lesquelles en sortiraient, et laisser renoncer. Vrai : on continue. */
  private accepteRetraits(nouvelle: SalleAtelier): boolean {
    const sortantes = retraitsPrevus(lisSalles(this.sa().getItem(ATELIER_SALLES_KEY)), nouvelle)
    if (sortantes.length === 0) return true
    return confirm(`${messageRetraits(sortantes, true)}\n\nContinuer ?`)
  }

  /** Ce qu'a donné la dernière publication — gardé dans l'encart, même si
   *  l'écran de fin s'est refermé avant la réponse du serveur. */
  notePublication(ok: boolean, message: string): void {
    this.dernierePub = { ok, message }
    this.peintEtatSalle()
  }

  /** MES SALLES : la liste, la salle ouverte en tête de lecture. */
  private peintMesSalles(): void {
    const el = this.host.querySelector<HTMLElement>('#ed-mes-salles')
    if (!el) return
    if (!this.joueur) {
      el.innerHTML = ''
      return
    }
    const esc = (t: string): string =>
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    const liste = lisSalles(this.sa().getItem(ATELIER_SALLES_KEY))
    const mots = MOTS_PARTAGE
    // le filtre ne paraît qu'à partir de huit salles (plisColonne.ts)
    const champ = this.host.querySelector<HTMLInputElement>('#ed-lib-filtre')
    if (champ) {
      champ.hidden = liste.length < FILTRE_SALLES_DES
      if (champ.hidden) champ.value = ''
    }
    el.innerHTML =
      `<span class="ed-ms-titre">MES SALLES <small>(${liste.length})</small></span>` +
      (liste.length === 0
        ? '<p class="ed-empty">Vos salles se rangent ici, sur ce poste.</p>'
        : `<ul>` +
          liste
            .map(
              (x) =>
                `<li${x.cle === this.cleSalle ? ' class="on"' : ''}>` +
                `<button type="button" class="ed-ms-ouvrir" data-salle="${esc(x.cle)}"${x.cle === this.cleSalle ? ' aria-current="true"' : ''}>` +
                `<b>${esc(x.nom || 'Sans nom')}</b><small>${mots[etatDeSalle(x)]}</small></button>` +
                (x.cle === this.cleSalle
                  ? ''
                  : `<button type="button" class="ed-ms-retirer" data-retirer="${esc(x.cle)}" aria-label="Retirer « ${esc(x.nom)} » de mes salles" title="Retirer de mes salles (une salle publiée reste en ligne)">✕</button>`) +
                `</li>`,
            )
            .join('') +
          `</ul>`)
    for (const b of Array.from(el.querySelectorAll<HTMLElement>('[data-salle]'))) {
      b.addEventListener('click', () => {
        if (b.dataset.salle && b.dataset.salle !== this.cleSalle) this.ouvreSalle(b.dataset.salle)
      })
    }
    for (const b of Array.from(el.querySelectorAll<HTMLElement>('[data-retirer]'))) {
      b.addEventListener('click', () => {
        const cle = b.dataset.retirer ?? ''
        const x = liste.find((y) => y.cle === cle)
        if (!x || !confirm(`Retirer « ${x.nom} » de vos salles ?${x.creationId ? ' Elle reste en ligne, dans les Créations de la communauté.' : ' Ce brouillon sera perdu.'}`)) return
        this.sa().setItem(ATELIER_SALLES_KEY, JSON.stringify(retireSalle(liste, cle)))
        this.peintMesSalles()
      })
    }
    this.filtreBibliotheque()
  }

  /** Où en est le partage de la salle OUVERTE (telle qu'elle est à l'écran,
   *  pas telle que le coffre l'a rangée au geste d'avant). */
  private etatPartage(): EtatPartage {
    if (!this.openId) return 'brouillon'
    return memeVersion(this.base, serializeLevel(this.level)) ? 'publiee' : 'retouchee'
  }

  /** L'ENCART « VOTRE SALLE » : où en est la salle — toujours enregistrée
   *  sur ce poste (à chaque geste, sans bouton), puis pas encore partagée,
   *  partagée et à jour, ou partagée avec des retouches qui attendent. Il
   *  répond à la question « comment je publie ? » là où elle se pose. */
  private peintEtatSalle(): void {
    const el = this.host.querySelector<HTMLElement>('#ed-etat-salle')
    if (!el) return
    const pastille = this.host.querySelector<HTMLElement>('#ed-pub-badge')
    if (!this.joueur) {
      el.innerHTML = ''
      if (pastille) pastille.textContent = ''
      return
    }
    const etat = this.etatPartage()
    // la pastille du pli PUBLICATION : l'état du partage se lit pli fermé
    if (pastille) {
      const p = pastillePartage(etat)
      pastille.className = `ed-pli-badge ${p.classe}`.trim()
      pastille.textContent = p.texte
    }
    const enregistree = '<p class="ok">Enregistrée sur ce poste — automatiquement, à chaque geste.</p>'
    let partage: string
    if (etat === 'brouillon') {
      partage =
        '<p class="attente">Pas encore publiée.</p><p>Pour la publier : <b>ESSAYER ET PUBLIER</b>, puis atteindre la sortie — une salle se publie quand vous avez prouvé qu’elle se traverse. <b>ESSAYER</b> seul la teste sans rien publier.</p>'
    } else if (etat === 'publiee') {
      partage = '<p class="ok">Publiée : elle est dans les Créations de la communauté, à jour.</p>'
    } else {
      partage =
        '<p class="attente">Publiée, mais vos retouches ne le sont pas encore.</p><p>Pour les publier : <b>ESSAYER ET PUBLIER</b>, puis atteindre la sortie. Ses records repartiront de votre partie.</p>'
    }
    const pub = this.dernierePub
      ? `<p class="${this.dernierePub.ok ? 'ok' : 'attente'}">${this.dernierePub.message.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`
      : ''
    const avis = this.avisRangement
      ? `<p class="attente">${this.avisRangement.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`
      : ''
    el.innerHTML = enregistree + avis + pub + partage
    this.peintMesSalles()
    this.peintCourant()
  }

  /** Montre ou cache ce que le profil réserve. Rien n'est retiré du DOM :
   *  bindUi, syncForm et validate lisent ces éléments sans garde — on les
   *  masque par une classe, et le profil concepteur les retrouve intacts. */
  private appliqueProfilDom(): void {
    const j = this.joueur
    this.host.classList.toggle('ed-joueur', j)
    // un ATTRIBUT, pas une classe : l'éditeur réécrit le className de
    // certains éléments (la lecture du code : el.className = '…') — la
    // classe de masque y sautait, et le texte du concepteur réapparaissait
    // chez le joueur (« Hors convention atelier… », l'aperçu du 24/11)
    const cache = (el: Element | null, oui: boolean): void => {
      el?.toggleAttribute('data-hors-profil', oui)
    }
    for (const b of Array.from(this.host.querySelectorAll<HTMLElement>('.ed-tool[data-tool]'))) {
      cache(b, j && !outilPermis(b.dataset.tool ?? ''))
    }
    // un groupe de palette dont tous les outils sont cachés se cache aussi
    for (const g of Array.from(this.host.querySelectorAll('.ed-side:not(.ed-side--right) .ed-group'))) {
      const outils = Array.from(g.querySelectorAll('.ed-tool'))
      cache(g, j && outils.length > 0 && outils.every((o) => o.hasAttribute('data-hors-profil')))
    }
    for (const id of BARRE_CONCEPTEUR) cache(this.host.querySelector(`#${id}`), j)
    cache(this.host.querySelector('#ed-budget'), j)
    // le panneau de droite : la sélection, le contrôle et, du « Tableau »,
    // le nom et la description seulement
    const droite = this.host.querySelector('.ed-side--right')
    for (const g of Array.from(droite?.querySelectorAll(':scope > .ed-group') ?? [])) {
      // l'atelier a cinq blocs : le bandeau de la salle ouverte (MES SALLES
      // repliée dedans), la sélection, le contrôle, sa salle, la publication
      const garde = g.querySelector('#ed-mes-salles, #ed-props, #ed-check, #ed-name, #ed-etat-salle')
      // (le pli Publication, propre au joueur, se cache au concepteur par
      // le CSS : l'éditeur naît concepteur sans passer par ici)
      cache(g, j && !garde)
      if (!g.querySelector('#ed-name')) continue
      for (const enfant of Array.from(g.children)) {
        const utile =
          enfant.classList.contains('k') ||
          enfant.querySelector('#ed-name') ||
          enfant.id === 'ed-journal'
        cache(enfant, j && !utile)
      }
      const titre = g.querySelector(':scope > .k')
      if (titre) {
        titre.textContent = j ? 'Votre salle' : 'Tableau'
      }
      const desc = g.querySelector('#ed-journal') as HTMLTextAreaElement | null
      if (desc) {
        desc.placeholder = j
          ? 'Une description pour les autres joueurs (280 signes, modérée).'
          : 'Entrée du journal de bord…'
        desc.maxLength = j ? 280 : -1
      }
      const nom = g.querySelector('#ed-name') as HTMLInputElement | null
      if (nom) nom.maxLength = j ? 40 : -1
    }
    // LE BANDEAU : « Tableau ouvert » et la bibliothèque pour le concepteur,
    // « Salle ouverte » et MES SALLES pour le joueur — un seul pli, replié à
    // chaque bascule (on ne le déplie que pour changer de salle)
    cache(this.host.querySelector('#ed-lib'), j)
    cache(this.host.querySelector('.ed-lib-livres'), j)
    const teteK = this.host.querySelector<HTMLElement>('#ed-lib-tete-k')
    if (teteK) teteK.textContent = j ? 'Salle ouverte' : 'Tableau ouvert'
    const tete = this.host.querySelector<HTMLElement>('#ed-lib-tete')
    if (tete) tete.title = j ? 'Déplier pour changer de salle' : 'Déplier pour changer de tableau'
    const filtre = this.host.querySelector<HTMLInputElement>('#ed-lib-filtre')
    if (filtre) {
      filtre.value = ''
      filtre.hidden = false // l'atelier le cache sous huit salles (peintMesSalles)
      filtre.placeholder = j ? 'filtrer : nom de la salle…' : 'filtrer : code, nom, auteur…'
      filtre.setAttribute('aria-label', j ? 'Filtrer mes salles' : 'Filtrer les tableaux')
    }
    this.replieBibliotheque()
    this.appliquePlis()
    this.peintDock()
    this.peintEtatSalle()
    // les libellés que l'atelier renomme : l'original se garde pour le retour
    // ESSAYER (pour soi) n'existe qu'au profil joueur
    cache(this.host.querySelector('#ed-essai-seul'), !j)
    for (const [id, libelle] of [['ed-play', '▶ ESSAYER ET PUBLIER'], ['ed-essai-seul', '▶ ESSAYER'], ['ed-new', 'Nouvelle salle']] as const) {
      const b = this.host.querySelector<HTMLElement>(`#${id}`)
      if (!b) continue
      b.dataset.libelle ??= b.textContent ?? ''
      b.textContent = j ? libelle : b.dataset.libelle
    }
    // le titre : l'écran s'appelle ÉDITEUR dans le menu COMMUNAUTÉ — « de
    // tableaux » est le mot du concepteur
    const titre = this.host.querySelector<HTMLElement>('.ed-bar .ed-title')
    if (titre) {
      titre.dataset.libelle ??= titre.textContent ?? ''
      titre.textContent = j ? 'ÉDITEUR — COMMUNAUTÉ' : titre.dataset.libelle
    }
  }

  close(): void {
    this.host.classList.remove('visible')
    // une prévision exacte en cours s'arrête (sa boucle lit ce champ) : le
    // jeu qui démarre n'a pas à partager sa machine avec un solveur invisible
    this.previsionExacte = null
  }

  /** Le menu Biome : les biomes de la carte, et le biome COURANT même s'il
   *  n'y figure plus (un module renommé ne doit pas effacer l'étiquette). */
  private peintBiome(): void {
    const sel = this.el('ed-biome') as HTMLSelectElement
    const biomes = this.hooks.biomes?.() ?? []
    const courant = this.level.biome ?? ''
    const lab = sel.closest('label') as HTMLElement | null
    if (lab) lab.hidden = biomes.length === 0 && !courant
    const orphelin = courant && !biomes.some((b) => b.code === courant)
    sel.innerHTML =
      `<option value=""${courant ? '' : ' selected'}>— universel (tout module) —</option>` +
      biomes
        .map(
          (b) =>
            `<option value="${b.code}"${b.code === courant ? ' selected' : ''}>${b.code} · ${b.nom}${b.horsJeu ? ' (carte non publiée)' : ''}</option>`,
        )
        .join('') +
      (orphelin ? `<option value="${courant}" selected>${courant} (plus sur la carte)</option>` : '')
  }

  currentLevel(): LevelDef {
    return this.level
  }

  // ——— Persistance locale ————————————————————————————————
  private persist(): void {
    try {
      if (this.joueur) {
        // LE COFFRE se réécrit en entier à chaque écriture : la salle ouverte
        // n'y est rangée qu'UNE fois, dans MES SALLES — la méta dit laquelle
        this.rangeSalleOuverte()
        this.sa().setItem(ATELIER_META_KEY, JSON.stringify({ openId: this.openId, base: this.base, cle: this.cleSalle }))
      } else {
        localStorage.setItem(STORE_KEY, serializeLevel(this.level))
        localStorage.setItem(META_KEY, JSON.stringify({ openId: this.openId, base: this.base }))
      }
    } catch {
      // stockage indisponible : l'édition continue, sans reprise après coup
    }
  }

  /** Le stockage de l'atelier : le coffre de l'emplacement, sinon le
   *  navigateur. Les brouillons du CONCEPTEUR, eux, restent au navigateur. */
  private sa(): { getItem(c: string): string | null; setItem(c: string, v: string): void; removeItem(c: string): void } {
    return this.hooks.stockageAtelier?.() ?? localStorage
  }

  /** Range la salle ouverte dans MES SALLES (l'atelier seulement). */
  private rangeSalleOuverte(): void {
    if (!this.cleSalle) this.cleSalle = nouvelleCleSalle()
    const liste = lisSalles(this.sa().getItem(ATELIER_SALLES_KEY))
    const salle = serializeLevel(this.level)
    const avant = liste.find((x) => x.cle === this.cleSalle)
    // la date ne bouge que si la salle a changé : la liste reste dans
    // l'ordre des vraies retouches, pas des ouvertures
    const majLe = avant && avant.salle === salle ? avant.majLe : new Date().toISOString()
    const { liste: rangee, retirees } = rangeSalle(liste, {
      cle: this.cleSalle,
      nom: this.level.name,
      salle,
      creationId: this.openId,
      base: this.base,
      majLe,
    })
    this.sa().setItem(ATELIER_SALLES_KEY, JSON.stringify(rangee))
    // une salle sortie en cours d'édition (la salle ouverte a grossi) : on
    // le dit dans l'encart, qui reste — un message d'état serait recouvert
    // par celui du geste
    if (retirees.length) {
      this.avisRangement = messageRetraits(retirees)
      this.peintEtatSalle()
    }
  }

  private restore(): void {
    if (this.joueur) {
      this.restoreAtelier()
      return
    }
    try {
      const raw = localStorage.getItem(STORE_KEY)
      if (!raw) return
      const { level } = parseLevel(JSON.parse(raw))
      if (level) this.level = level
      const meta = JSON.parse(localStorage.getItem(META_KEY) ?? '{}') as {
        openId?: string
        base?: string
      }
      this.openId = typeof meta.openId === 'string' ? meta.openId : ''
      this.base = typeof meta.base === 'string' ? meta.base : ''
    } catch {
      // brouillon illisible : on repart d'un tableau vierge
    }
  }

  /** La reprise de l'atelier : la salle que la méta désigne, lue dans MES
   *  SALLES ; à défaut, l'ancien brouillon unique (d'avant la liste). */
  private restoreAtelier(): void {
    try {
      const meta = JSON.parse(this.sa().getItem(ATELIER_META_KEY) ?? '{}') as {
        openId?: string
        base?: string
        cle?: string
      }
      this.openId = typeof meta.openId === 'string' ? meta.openId : ''
      this.base = typeof meta.base === 'string' ? versEmpreinte(meta.base) : ''
      this.cleSalle = typeof meta.cle === 'string' ? meta.cle : ''
      const rangee = lisSalles(this.sa().getItem(ATELIER_SALLES_KEY)).find((x) => x.cle === this.cleSalle)
      const raw = rangee?.salle ?? this.sa().getItem(ATELIER_KEY)
      if (!raw) return
      const { level } = parseLevel(JSON.parse(raw))
      if (level) this.level = level
      // l'ancien brouillon unique rejoint la liste AVANT de s'effacer :
      // un atelier refermé sans un geste ne doit pas le perdre
      if (!rangee && level) {
        this.rangeSalleOuverte()
        this.sa().removeItem(ATELIER_KEY)
      }
    } catch {
      // salle illisible : on repart d'une salle vierge
    }
  }

  // LES CONTOURS D'AURA, gardés d'un tracé à l'autre : l'éditeur redessine
  // à chaque mouvement de souris. La clé porte tout ce qui les décide — la
  // boîte, ses bouts plongés (qui dépendent des voisines), la portée et le
  // pas. La table est RENOUVELÉE à chaque tracé (seules les clés servies y
  // passent) : les pièces qu'on déplace n'y laissent pas de clés mortes, et
  // un grand tableau ne la vide pas en plein tracé.
  private contoursAura = new Map<string, ContourPieces | null>()
  private contourAuraCache(
    precedents: Map<string, ContourPieces | null>,
    forme: Parameters<typeof cleBoite>[0],
    portee: number,
    pas: number,
  ): ContourPieces | null {
    const cle = `${cleBoite(forme)}|${forme.bouts ?? 0}|${portee}|${pas}`
    let c = this.contoursAura.get(cle) ?? precedents.get(cle)
    if (c === undefined) c = contourAura(forme, portee, pas)
    this.contoursAura.set(cle, c)
    return c
  }

  // ——— Repères ————————————————————————————————————————
  private toScreen(x: number, y: number): { sx: number; sy: number } {
    const w = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    return {
      sx: w * 0.5 + (x - this.camX) * this.zoom,
      sy: h * 0.5 - (y - this.camY) * this.zoom,
    }
  }

  /** Écart entre les deux premiers doigts posés (null en dessous de deux). */
  private ecartDoigts(): number | null {
    if (this.doigts.size < 2) return null
    const [a, b] = [...this.doigts.values()]
    return Math.hypot(b.x - a.x, b.y - a.y)
  }

  /** Milieu du pincement — le point du monde qui doit rester sous les doigts. */
  private centreDoigts(): { x: number; y: number } | null {
    if (this.doigts.size < 2) return null
    const [a, b] = [...this.doigts.values()]
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  }

  private toWorld(sx: number, sy: number): { x: number; y: number } {
    const w = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    return {
      x: this.camX + (sx - w * 0.5) / this.zoom,
      y: this.camY - (sy - h * 0.5) / this.zoom,
    }
  }

  /** Les aides au placement retenues d'une séance à l'autre (réglage de la
   *  main, pas du tableau) — tout défaut manquant vaut « activé ». */
  private litAides(): { snap: boolean; align: boolean } {
    try {
      const o = JSON.parse(localStorage.getItem(AIDES_KEY) ?? '{}') as {
        snap?: unknown
        align?: unknown
      }
      return { snap: o.snap !== false, align: o.align !== false }
    } catch {
      return { snap: true, align: true }
    }
  }

  private ecritAides(): void {
    try {
      localStorage.setItem(
        AIDES_KEY,
        JSON.stringify({ snap: this.snap, align: this.alignAuto }),
      )
    } catch {
      // stockage refusé : le réglage ne tiendra que la séance — sans gravité
    }
  }

  private snapped(v: number): number {
    return this.snap ? Math.round(v / this.grid) * this.grid : Math.round(v)
  }

  /** Zoome la vue d'un facteur, centré sur le milieu de la vue — les
   *  boutons + et − de la scène, et les gâchettes de la manette (main.ts). */
  zoomVue(facteur: number): void {
    this.zoom = zoomBorne(this.zoom, facteur)
    this.draw()
  }

  /** Fait glisser la vue de (dx, dy) pixels d'écran — le stick droit. */
  deplaceVue(dx: number, dy: number): void {
    this.camX += dx / this.zoom
    this.camY -= dy / this.zoom
    this.draw()
  }

  /** Replie ou déplie une colonne latérale — LB et RB à la manette
   *  (main.ts). Au profil joueur, la colonne de gauche n'existe pas : LB
   *  ne fait rien plutôt que de basculer un état invisible. */
  basculeBandeau(cote: Cote): void {
    if (cote === 'g' && this.joueur) return
    this.bandeaux?.bascule(cote)
  }

  /** Entre dans le mode Redimensionner ou en sort (bouton de la scène,
   *  R3 à la manette, Échap). En entrant, la vue recule : il faut de la
   *  place autour de la cuve pour la tirer plus grande. */
  basculeRedim(oui = !this.redimCuve): void {
    if (oui === this.redimCuve) return
    this.redimCuve = oui
    if (this.drag?.mode === 'cuve') this.drag = null
    const bouton = this.host.querySelector<HTMLElement>('#ed-redim')
    bouton?.classList.toggle('active', oui)
    bouton?.setAttribute('aria-pressed', String(oui))
    this.host.classList.toggle('ed-redim', oui)
    if (oui) {
      this.sel = null
      this.multi = []
      if (this.tool.kind !== 'select') {
        this.redimCuve = false // setTool sortirait du mode qu'on ouvre
        this.setTool({ kind: 'select' })
        this.redimCuve = true
      }
      this.syncProps()
      this.fitView()
      this.zoom = zoomBorne(this.zoom, 0.7)
      this.canvas.style.cursor = 'grab'
      this.status(
        `Redimensionner (${dimensionsCuve(this.level.bounds)}) : tirez un bord ou un coin de la salle. Ailleurs, glisser déplace la vue. Échap ou le bouton pour finir.` +
          (this.manetteBranchee() ? ' Manette : la croix élargit ← → et grandit ↑ ↓, R3 pour finir.' : ''),
      )
    } else {
      this.canvas.style.cursor = 'default'
      this.status(`Salle de ${dimensionsCuve(this.level.bounds)}.`)
    }
  }

  /** Le mode Redimensionner est-il ouvert ? (main.ts : la croix de la
   *  manette change de rôle tant qu'il l'est) */
  redimEnCours(): boolean {
    return this.redimCuve
  }

  /** LA MANETTE en mode Redimensionner : un cran de la croix élargit ou
   *  rétrécit la salle sur un axe, des deux côtés à la fois. */
  pousseCuve(axe: 'x' | 'y', delta: number): void {
    if (!this.redimCuve) return
    const avant = { ...this.level.bounds }
    Object.assign(this.level.bounds, pousseCuve(this.level.bounds, axe, delta))
    const b = this.level.bounds
    if (b.minX === avant.minX && b.maxX === avant.maxX && b.minY === avant.minY && b.maxY === avant.maxY) {
      this.status(`Salle au plus petit dans ce sens (${dimensionsCuve(b)}).`)
      return
    }
    this.majChampsCuve()
    this.commit(this.messageCuve())
  }

  private manetteBranchee(): boolean {
    try {
      return Array.from(navigator.getGamepads?.() ?? []).some((p) => p?.connected)
    } catch {
      return false
    }
  }

  /** Les quatre champs « Dimensions de la cuve » suivent le geste : on lit
   *  les nombres en tirant, et ils restent justes si on y retouche ensuite. */
  private majChampsCuve(): void {
    const b = this.level.bounds
    const ecrit = (id: string, v: number): void => {
      const el = this.host.querySelector<HTMLInputElement>('#' + id)
      if (el) el.value = String(Math.round(v))
    }
    ecrit('ed-bxmin', b.minX)
    ecrit('ed-bxmax', b.maxX)
    ecrit('ed-bymin', b.minY)
    ecrit('ed-bymax', b.maxY)
  }

  /** Ce que dit la ligne d'aide après un redimensionnement : la taille, et
   *  ce qui déborde désormais — un rétrécissement peut laisser des parois
   *  dehors sans que rien ne bouge à l'écran. */
  private messageCuve(): string {
    const b = this.level.bounds
    const dehors =
      debordent(b, this.level.boxes) +
      ((this.level.spawn.x < b.minX || this.level.spawn.x > b.maxX || this.level.spawn.y < b.minY || this.level.spawn.y > b.maxY) ? 1 : 0)
    return (
      `Salle de ${dimensionsCuve(b)}.` +
      (dehors > 0
        ? ` Attention : ${dehors} élément${dehors > 1 ? 's' : ''} dépasse${dehors > 1 ? 'nt' : ''} du bord.`
        : '')
    )
  }

  /** Tout le tableau dans la vue — le bouton Recadrer, et L3. */
  recadre(): void {
    this.fitView()
    this.draw()
  }

  private fitView(): void {
    const b = this.level.bounds
    this.camX = (b.minX + b.maxX) / 2
    this.camY = (b.minY + b.maxY) / 2
    const w = Math.max(1, this.canvas.clientWidth)
    const h = Math.max(1, this.canvas.clientHeight)
    this.zoom = Math.min(w / (b.maxX - b.minX), h / (b.maxY - b.minY)) * 0.88
  }

  // ——— Sélection ————————————————————————————————————————
  private selRect(): Rect | null {
    const s = this.sel
    if (!s) return null
    if (s.kind === 'box') return this.level.boxes[s.index] ?? null
    if (s.kind === 'zone') return (this.level.zones ?? [])[s.index] ?? null
    if (s.kind === 'cache') return (this.level.caches ?? [])[s.index] ?? null
    if (s.kind === 'porte') return (this.level.portes ?? [])[s.index] ?? null
    if (s.kind === 'chasse') return (this.level.chasses ?? [])[s.index] ?? null
    if (s.kind === 'plot') return (this.level.plots ?? [])[s.index] ?? null
    if (s.kind === 'banc') return this.level.bancMemoires ?? null
    if (s.kind === 'pupitre')
      return (this.level.pupitres ?? [])[s.index] ?? null
    if (s.kind === 'ancre') return (this.level.ancres ?? [])[s.index] ?? null
    if (s.kind === 'structure')
      return (this.level.structures ?? [])[s.index] ?? null
    if (s.kind === 'exit') return this.level.exit
    if (s.kind === 'decal') {
      const d = (this.level.decals ?? [])[s.index]
      if (!d) return null
      return {
        minX: d.x - d.w / 2,
        minY: d.y - d.h / 2,
        maxX: d.x + d.w / 2,
        maxY: d.y + d.h / 2,
      }
    }
    if (s.kind === 'sponge') {
      const sp = this.level.sponges[s.index]
      if (!sp) return null
      return {
        minX: sp.minX,
        minY: sp.minY,
        maxX: sp.minX + sp.cols * sp.cellSize,
        maxY: sp.minY + sp.rows * sp.cellSize,
      }
    }
    return null
  }

  private applyRect(r: Rect): void {
    const s = this.sel
    if (!s) return
    const norm = {
      minX: Math.min(r.minX, r.maxX),
      minY: Math.min(r.minY, r.maxY),
      maxX: Math.max(r.minX, r.maxX),
      maxY: Math.max(r.minY, r.maxY),
    }
    if (s.kind === 'box') Object.assign(this.level.boxes[s.index], norm)
    else if (s.kind === 'zone')
      Object.assign((this.level.zones ?? [])[s.index], norm)
    else if (s.kind === 'cache')
      Object.assign((this.level.caches ?? [])[s.index], norm)
    else if (s.kind === 'porte')
      Object.assign((this.level.portes ?? [])[s.index], norm)
    else if (s.kind === 'chasse')
      Object.assign((this.level.chasses ?? [])[s.index], norm)
    else if (s.kind === 'plot')
      Object.assign((this.level.plots ?? [])[s.index], norm)
    else if (s.kind === 'ancre')
      Object.assign((this.level.ancres ?? [])[s.index], norm)
    else if (s.kind === 'pupitre')
      Object.assign((this.level.pupitres ?? [])[s.index], norm)
    else if (s.kind === 'structure') {
      // une coque doit garder son intérieur : sous deux parois plus le
      // passage minimal, on refuse la nouvelle taille
      const st = (this.level.structures ?? [])[s.index]
      if (st && structureViable({ ...st, ...norm })) Object.assign(st, norm)
    }
    else if (s.kind === 'banc' && this.level.bancMemoires)
      Object.assign(this.level.bancMemoires, norm)
    else if (s.kind === 'exit') Object.assign(this.level.exit, norm)
    else if (s.kind === 'decal') {
      const d = (this.level.decals ?? [])[s.index]
      if (d) {
        d.x = (norm.minX + norm.maxX) / 2
        d.y = (norm.minY + norm.maxY) / 2
        d.w = Math.max(8, norm.maxX - norm.minX)
        d.h = Math.max(8, norm.maxY - norm.minY)
      }
    } else if (s.kind === 'sponge') {
      // la grille suit le trait, comme une paroi (editor/eponge.ts)
      const sp = this.level.sponges[s.index]
      sp.minX = norm.minX
      sp.minY = norm.minY
      Object.assign(sp, grilleEponge(norm.maxX - norm.minX, norm.maxY - norm.minY, sp.cellSize))
    }
  }

  /** Maj + clic, L2 + clic (manette) ou appui long (tactile) : la sélection
   * MULTIPLE — l'élément sous le point s'ajoute ou se retire. */
  private basculeMulti(wx: number, wy: number): void {
    const hit = this.pick(wx, wy)
    if (!hit) return
    if (this.multi.length === 0 && this.sel && !this.sameSel(this.sel, hit)) {
      this.multi = [this.sel]
    }
    const deja = this.multi.findIndex((m) => this.sameSel(m, hit))
    if (deja >= 0) this.multi.splice(deja, 1)
    else this.multi.push(hit)
    this.sel = this.multi[this.multi.length - 1] ?? null
    this.syncProps()
    this.draw()
  }

  private annuleAppuiLong(): void {
    if (this.appuiLong) {
      window.clearTimeout(this.appuiLong.timer)
      this.appuiLong = null
    }
  }

  // ——— Sélection multiple : géométrie générique par élément ————————
  private sameSel(a: Sel, b: Sel): boolean {
    if (!a || !b || a.kind !== b.kind) return false
    const ia = 'index' in a ? a.index : -1
    const ib = 'index' in b ? b.index : -1
    return ia === ib
  }

  /** Boîte englobante (monde) de n'importe quel élément sélectionnable. */
  private boundsOf(s: Sel): Rect | null {
    if (!s) return null
    if (s.kind === 'spawn') {
      const p = this.level.spawn
      return { minX: p.x, minY: p.y, maxX: p.x, maxY: p.y }
    }
    if (s.kind === 'laser') {
      const l = (this.level.lasers ?? [])[s.index]
      return l ? { minX: l.x, minY: l.y, maxX: l.x, maxY: l.y } : null
    }
    if (s.kind === 'lumiere') {
      const l = (this.level.lumieres ?? [])[s.index]
      return l ? { minX: l.x, minY: l.y, maxX: l.x, maxY: l.y } : null
    }
    if (s.kind === 'cible') {
      const t = (this.level.cibles ?? [])[s.index]
      return t
        ? { minX: t.x - t.r, minY: t.y - t.r, maxX: t.x + t.r, maxY: t.y + t.r }
        : null
    }
    if (s.kind === 'puits') {
      const pu = (this.level.puits ?? [])[s.index]
      const r = pu?.rayon ?? PUITS_RAYON_DEFAUT
      return pu ? { minX: pu.x - r, minY: pu.y - r, maxX: pu.x + r, maxY: pu.y + r } : null
    }
    if (s.kind === 'mire') {
      const m = (this.level.mires ?? [])[s.index]
      return m ? { minX: m.x - m.r, minY: m.y - m.r, maxX: m.x + m.r, maxY: m.y + m.r } : null
    }
    if (s.kind === 'coupelle') {
      const k = (this.level.coupelles ?? [])[s.index]
      return k ? { minX: k.x - k.r, minY: k.y - k.r, maxX: k.x + k.r, maxY: k.y + k.r } : null
    }
    if (s.kind === 'condensat') {
      const c = (this.level.condensats ?? [])[s.index]
      return c
        ? { minX: c.x - 26, minY: c.y - 26, maxX: c.x + 26, maxY: c.y + 26 }
        : null
    }
    if (s.kind === 'fiole') {
      const f = this.level.fiole
      return f
        ? {
            minX: f.x - DEMI_FIOLE,
            minY: f.y - DEMI_FIOLE,
            maxX: f.x + DEMI_FIOLE,
            maxY: f.y + DEMI_FIOLE,
          }
        : null
    }
    if (s.kind === 'marchand') {
      const m = this.level.marchand
      return m
        ? {
            minX: m.x - DEMI_MARCHAND,
            minY: m.y - DEMI_MARCHAND,
            maxX: m.x + DEMI_MARCHAND,
            maxY: m.y + DEMI_MARCHAND,
          }
        : null
    }
    if (s.kind === 'eclat') {
      const e = (this.level.eclats ?? [])[s.index]
      return e
        ? { minX: e.x - 26, minY: e.y - 26, maxX: e.x + 26, maxY: e.y + 26 }
        : null
    }
    if (s.kind === 'label') {
      const l = this.level.labels[s.index]
      return l ? { minX: l.x, minY: l.y, maxX: l.x, maxY: l.y } : null
    }
    if (s.kind === 'rail') {
      const r = (this.level.rails ?? [])[s.index]
      if (!r) return null
      let minX = Infinity
      let minY = Infinity
      let maxX = -Infinity
      let maxY = -Infinity
      for (const p of r.points) {
        minX = Math.min(minX, p.x)
        minY = Math.min(minY, p.y)
        maxX = Math.max(maxX, p.x)
        maxY = Math.max(maxY, p.y)
      }
      return { minX, minY, maxX, maxY }
    }
    const garde = this.sel
    this.sel = s
    const r = this.selRect()
    this.sel = garde
    return r
  }

  /** Translate n'importe quel élément de (dx, dy) — la brique des outils
   * de groupe : déplacement multiple et alignement. */
  private moveSelBy(s: Sel, dx: number, dy: number): void {
    if (!s || (dx === 0 && dy === 0)) return
    if (s.kind === 'spawn') {
      this.level.spawn.x += dx
      this.level.spawn.y += dy
    } else if (s.kind === 'laser') {
      const l = (this.level.lasers ?? [])[s.index]
      if (l) {
        l.x += dx
        l.y += dy
      }
    } else if (s.kind === 'lumiere') {
      const l = (this.level.lumieres ?? [])[s.index]
      if (l) {
        l.x += dx
        l.y += dy
      }
    } else if (s.kind === 'cible') {
      const t = (this.level.cibles ?? [])[s.index]
      if (t) {
        t.x += dx
        t.y += dy
      }
    } else if (s.kind === 'puits') {
      const pu = (this.level.puits ?? [])[s.index]
      if (pu) {
        pu.x += dx
        pu.y += dy
      }
    } else if (s.kind === 'mire') {
      const m = (this.level.mires ?? [])[s.index]
      if (m) {
        m.x += dx
        m.y += dy
      }
    } else if (s.kind === 'coupelle') {
      const k = (this.level.coupelles ?? [])[s.index]
      if (k) {
        k.x += dx
        k.y += dy
      }
    } else if (s.kind === 'condensat') {
      const c = (this.level.condensats ?? [])[s.index]
      if (c) {
        c.x += dx
        c.y += dy
      }
    } else if (s.kind === 'fiole') {
      if (this.level.fiole) {
        this.level.fiole.x += dx
        this.level.fiole.y += dy
      }
    } else if (s.kind === 'marchand') {
      if (this.level.marchand) {
        this.level.marchand.x += dx
        this.level.marchand.y += dy
      }
    } else if (s.kind === 'eclat') {
      const e = (this.level.eclats ?? [])[s.index]
      if (e) {
        e.x += dx
        e.y += dy
      }
    } else if (s.kind === 'label') {
      const l = this.level.labels[s.index]
      if (l) {
        l.x += dx
        l.y += dy
      }
    } else if (s.kind === 'rail') {
      const r = (this.level.rails ?? [])[s.index]
      for (const p of r?.points ?? []) {
        p.x += dx
        p.y += dy
      }
    } else if (s.kind === 'sponge') {
      const sp = this.level.sponges[s.index]
      if (sp) {
        sp.minX += dx
        sp.minY += dy
      }
    } else {
      const garde = this.sel
      this.sel = s
      const r = this.selRect()
      if (r)
        this.applyRect({
          minX: r.minX + dx,
          minY: r.minY + dy,
          maxX: r.maxX + dx,
          maxY: r.maxY + dy,
        })
      this.sel = garde
    }
  }

  /** Aligne les éléments de la sélection multiple sur un même bord. */
  // Même largeur / hauteur : la PREMIÈRE boîte sélectionnée donne la
  // mesure, les autres l'adoptent autour de leur centre (façon Canva).
  private memeDimension(quoi: 'largeur' | 'hauteur'): void {
    const boites = this.multi.filter((m) => m?.kind === 'box') as {
      kind: 'box'
      index: number
    }[]
    if (boites.length < 2) {
      this.status(
        'Même dimension : sélectionnez au moins deux parois (Maj + clic).',
      )
      return
    }
    const ref = this.level.boxes[boites[0].index]
    const mesure =
      quoi === 'largeur' ? ref.maxX - ref.minX : ref.maxY - ref.minY
    for (const m of boites.slice(1)) {
      const b = this.level.boxes[m.index]
      if (quoi === 'largeur') {
        const c = (b.minX + b.maxX) / 2
        b.minX = c - mesure / 2
        b.maxX = c + mesure / 2
      } else {
        const c = (b.minY + b.maxY) / 2
        b.minY = c - mesure / 2
        b.maxY = c + mesure / 2
      }
    }
    this.commit(
      `${boites.length - 1} paroi${boites.length > 2 ? 's' : ''} à la même ${quoi} que la première (${Math.round(mesure)} u).`,
    )
  }

  private alignMulti(
    op: 'gauche' | 'droite' | 'haut' | 'bas' | 'centreH' | 'centreV',
  ): void {
    const items = this.multi
      .map((m) => ({ m, b: this.boundsOf(m) }))
      .filter((x): x is { m: Sel; b: Rect } => x.b !== null)
    if (items.length < 2) return
    const minX = Math.min(...items.map((x) => x.b.minX))
    const maxX = Math.max(...items.map((x) => x.b.maxX))
    const minY = Math.min(...items.map((x) => x.b.minY))
    const maxY = Math.max(...items.map((x) => x.b.maxY))
    for (const { m, b } of items) {
      if (op === 'gauche') this.moveSelBy(m, minX - b.minX, 0)
      else if (op === 'droite') this.moveSelBy(m, maxX - b.maxX, 0)
      else if (op === 'bas') this.moveSelBy(m, 0, minY - b.minY)
      else if (op === 'haut') this.moveSelBy(m, 0, maxY - b.maxY)
      else if (op === 'centreH')
        this.moveSelBy(m, (minX + maxX) / 2 - (b.minX + b.maxX) / 2, 0)
      else this.moveSelBy(m, 0, (minY + maxY) / 2 - (b.minY + b.maxY) / 2)
    }
    this.commit('Alignés.')
  }

  /** Répartit la sélection multiple ÉQUITABLEMENT dans la salle : mêmes
   * écarts entre les murs et chaque élément — deux parois dans la largeur
   * d'une pièce se posent d'un clic, sans calcul mental. */
  private repartir(axe: 'x' | 'y'): void {
    const items = this.multi
      .map((m) => ({ m, b: this.boundsOf(m) }))
      .filter((x): x is { m: Sel; b: Rect } => x.b !== null)
    if (items.length < 2) return
    const s = this.level.bounds
    const debut = axe === 'x' ? s.minX : s.minY
    const fin = axe === 'x' ? s.maxX : s.maxY
    items.sort((p, q) =>
      axe === 'x'
        ? p.b.minX + p.b.maxX - (q.b.minX + q.b.maxX)
        : p.b.minY + p.b.maxY - (q.b.minY + q.b.maxY),
    )
    const total = items.reduce(
      (t, x) => t + (axe === 'x' ? x.b.maxX - x.b.minX : x.b.maxY - x.b.minY),
      0,
    )
    const ecart = (fin - debut - total) / (items.length + 1)
    let pos = debut + ecart
    for (const { m, b } of items) {
      const taille = axe === 'x' ? b.maxX - b.minX : b.maxY - b.minY
      if (axe === 'x') this.moveSelBy(m, pos - b.minX, 0)
      else this.moveSelBy(m, 0, pos - b.minY)
      pos += taille + ecart
    }
    this.commit(
      `Répartis dans la ${axe === 'x' ? 'largeur' : 'hauteur'} de la salle — écarts égaux de ${Math.round(ecart)} u, murs compris.`,
    )
  }

  /** Le nom d'une pièce désignée par la Superposition. */
  private nomCible(c: CutCible): string {
    return c.kind === 'sponge'
      ? 'Éponge'
      : MATERIAL_NAMES[this.level.boxes[c.index].material]
  }

  /** L'empreinte RECTANGULAIRE d'une pièce — ce qu'elle retire au perdant.
   *  Une paroi oblique ou en forme n'en a pas : on refuse plutôt que de
   *  ronger à côté (la Gomme, elle, efface librement). */
  private empreinteCible(c: CutCible): Rect | null {
    if (c.kind === 'sponge') {
      const sp = this.level.sponges[c.index]
      return {
        minX: sp.minX,
        minY: sp.minY,
        maxX: sp.minX + sp.cols * sp.cellSize,
        maxY: sp.minY + sp.rows * sp.cellSize,
      }
    }
    const b = this.level.boxes[c.index]
    if (b.angle || b.forme) return null
    return { minX: b.minX, minY: b.minY, maxX: b.maxX, maxY: b.maxY }
  }

  /** Ce qui se trouve sous le point monde, du plus « au-dessus » au plus bas. */
  /** L'EMPRISE D'UNE ÉTIQUETTE, en unités du monde — celle du TEXTE qu'on
   * voit, marge comprise. Elle valait « 60 / zoom » en demi-hauteur et
   * « 96 / zoom » en demi-largeur : 192 × 60 pixels d'écran autour du point,
   * quelle que soit la longueur du mot. Une étiquette de trois lettres
   * couvrait donc une zone cinq à dix fois plus grande que ce qu'elle
   * montrait — et comme les étiquettes passent EN PREMIER au clic, elles
   * volaient la sélection de toute paroi qui passait dessous. On mesure
   * maintenant le texte lui-même, dans la police qui le dessine. */
  private empriseLabel(l: WorldLabel): { dx: number; dy: number } {
    const g = this.ctx
    g.save()
    g.font = LevelEditor.POLICE_LABEL
    const w = g.measureText(l.text).width
    g.restore()
    // 6 px de marge autour du texte, 11 px de corps : de quoi viser au doigt
    // sans déborder sur les surfaces voisines
    return { dx: (w / 2 + 6) / this.zoom, dy: (11 / 2 + 5) / this.zoom }
  }

  private pick(x: number, y: number): Sel {
    const inside = (r: Rect): boolean =>
      x >= r.minX && x <= r.maxX && y >= r.minY && y <= r.maxY
    const labels = this.level.labels
    for (let i = labels.length - 1; i >= 0; i--) {
      const l = labels[i]
      const e = this.empriseLabel(l)
      if (Math.abs(l.x - x) < e.dx && Math.abs(l.y - y) < e.dy) {
        return { kind: 'label', index: i }
      }
    }
    const lumieres = this.level.lumieres ?? []
    for (let i = lumieres.length - 1; i >= 0; i--) {
      if (
        Math.hypot(lumieres[i].x - x, lumieres[i].y - y) <
        Math.max(26, 28 / this.zoom)
      ) {
        return { kind: 'lumiere', index: i }
      }
    }
    const lasers = this.level.lasers ?? []
    for (let i = lasers.length - 1; i >= 0; i--) {
      if (
        Math.hypot(lasers[i].x - x, lasers[i].y - y) <
        Math.max(24, 26 / this.zoom)
      ) {
        return { kind: 'laser', index: i }
      }
    }
    const cibles = this.level.cibles ?? []
    for (let i = cibles.length - 1; i >= 0; i--) {
      if (Math.hypot(cibles[i].x - x, cibles[i].y - y) < cibles[i].r + 8) {
        return { kind: 'cible', index: i }
      }
    }
    const puits = this.level.puits ?? []
    for (let i = puits.length - 1; i >= 0; i--) {
      if (Math.hypot(puits[i].x - x, puits[i].y - y) < Math.max(28, 30 / this.zoom)) {
        return { kind: 'puits', index: i }
      }
    }
    const mires = this.level.mires ?? []
    for (let i = mires.length - 1; i >= 0; i--) {
      if (Math.hypot(mires[i].x - x, mires[i].y - y) < mires[i].r + 8) return { kind: 'mire', index: i }
    }
    const coupelles = this.level.coupelles ?? []
    for (let i = coupelles.length - 1; i >= 0; i--) {
      if (Math.hypot(coupelles[i].x - x, coupelles[i].y - y) < coupelles[i].r + 8) return { kind: 'coupelle', index: i }
    }
    const condensats = this.level.condensats ?? []
    for (let i = condensats.length - 1; i >= 0; i--) {
      if (
        Math.hypot(condensats[i].x - x, condensats[i].y - y) <
        Math.max(26, 28 / this.zoom)
      ) {
        return { kind: 'condensat', index: i }
      }
    }
    if (
      this.level.fiole &&
      Math.hypot(this.level.fiole.x - x, this.level.fiole.y - y) <
        Math.max(28, 30 / this.zoom)
    ) {
      return { kind: 'fiole' }
    }
    const eclats = this.level.eclats ?? []
    for (let i = eclats.length - 1; i >= 0; i--) {
      if (
        Math.hypot(eclats[i].x - x, eclats[i].y - y) <
        Math.max(26, 28 / this.zoom)
      ) {
        return { kind: 'eclat', index: i }
      }
    }
    if (
      this.level.marchand &&
      Math.hypot(this.level.marchand.x - x, this.level.marchand.y - y) <
        Math.max(34, 36 / this.zoom)
    ) {
      return { kind: 'marchand' }
    }
    const portes = this.level.portes ?? []
    for (let i = portes.length - 1; i >= 0; i--) {
      if (inside(portes[i])) return { kind: 'porte', index: i }
    }
    const chasses = this.level.chasses ?? []
    for (let i = chasses.length - 1; i >= 0; i--) {
      if (inside(chasses[i])) return { kind: 'chasse', index: i }
    }
    const plots = this.level.plots ?? []
    for (let i = plots.length - 1; i >= 0; i--) {
      if (inside(plots[i])) return { kind: 'plot', index: i }
    }
    // les PUPITRES avant le banc : le banc est unique et large — un
    // pupitre posé dedans doit rester attrapable
    const pupitres = this.level.pupitres ?? []
    for (let i = pupitres.length - 1; i >= 0; i--) {
      if (inside(pupitres[i])) return { kind: 'pupitre', index: i }
    }
    if (this.level.bancMemoires && inside(this.level.bancMemoires)) {
      return { kind: 'banc' }
    }
    const ancres = this.level.ancres ?? []
    for (let i = ancres.length - 1; i >= 0; i--) {
      if (inside(ancres[i])) return { kind: 'ancre', index: i }
    }
    // LE RAIL SE VISE LARGE : un pointillé d'un pixel et demi se manquait
    // au doigt comme à la souris — on ratait la ligne, on attrapait la
    // paroi derrière (plainte du concepteur, 06/09). La prise est celle
    // des poignées, qui s'élargit déjà d'elle-même au tactile.
    const proche = railProche(this.level.rails ?? [], x, y, this.priseMonde)
    if (proche !== null) return { kind: 'rail', index: proche }
    const sr = 70
    if (Math.hypot(this.level.spawn.x - x, this.level.spawn.y - y) < sr)
      return { kind: 'spawn' }
    if (inside(this.level.exit)) return { kind: 'exit' }
    // les décals sont dessinés PAR-DESSUS les parois : au clic, ils passent
    // avant elles — mais après tout ce qui se joue (lampes, cibles, portes…)
    const decals = this.level.decals ?? []
    for (let i = decals.length - 1; i >= 0; i--) {
      const d = decals[i]
      if (
        inside({
          minX: d.x - d.w / 2,
          minY: d.y - d.h / 2,
          maxX: d.x + d.w / 2,
          maxY: d.y + d.h / 2,
        })
      ) {
        return { kind: 'decal', index: i }
      }
    }
    // les FONDS (baie vitrée) se peignent sous tout : ils ne s'attrapent
    // qu'en dernier, avec les zones — sinon la baie volait le clic à la
    // paroi qu'on voit par-dessus
    for (let i = this.level.boxes.length - 1; i >= 0; i--) {
      const b = this.level.boxes[i]
      if (!estUnFond(b.material) && dansBoite(b, x, y))
        return { kind: 'box', index: i }
    }
    for (let i = this.level.sponges.length - 1; i >= 0; i--) {
      const sp = this.level.sponges[i]
      if (
        inside({
          minX: sp.minX,
          minY: sp.minY,
          maxX: sp.minX + sp.cols * sp.cellSize,
          maxY: sp.minY + sp.rows * sp.cellSize,
        })
      ) {
        return { kind: 'sponge', index: i }
      }
    }
    // LES STRUCTURES s'attrapent PAR LEURS MURS : leur intérieur reste
    // transparent au clic, on y pose le mobilier normalement
    const structures = this.level.structures ?? []
    for (let i = structures.length - 1; i >= 0; i--) {
      if (dansCoque(structures[i], structures, x, y))
        return { kind: 'structure', index: i }
    }
    const caches = this.level.caches ?? []
    for (let i = caches.length - 1; i >= 0; i--) {
      // une cachette a une FORME et un ANGLE, comme une paroi : le clic se
      // juge sur sa vraie silhouette — l'AABB brute laissait la « hitbox »
      // à l'angle d'avant après une rotation (signalé)
      if (dansBoite(caches[i], x, y)) return { kind: 'cache', index: i }
    }
    for (let i = this.level.boxes.length - 1; i >= 0; i--) {
      const b = this.level.boxes[i]
      if (estUnFond(b.material) && dansBoite(b, x, y))
        return { kind: 'box', index: i }
    }
    const zones = this.level.zones ?? []
    for (let i = zones.length - 1; i >= 0; i--) {
      if (inside(zones[i])) return { kind: 'zone', index: i }
    }
    return null
  }

  /** Poignée de redimensionnement sous le curseur, s'il y en a une. */
  // Superposition : la paroi cliquée en premier PREND LE DESSUS, la seconde
  // cède la zone commune (la GOMME, elle, efface librement une zone tracée)
  // La matière du prochain tracé : choisie dans « Surfaces », elle habille
  // aussi les outils de FORME (un disque de glace, un arc de chaudière…).
  private matiereCourante = MAT_WALL
  private cutWinner: CutCible | null = null
  // Guides magnétiques pendant un déplacement (façon Canva)
  private guides: { axe: 'v' | 'h'; pos: number }[] = []
  // Écarts ÉGAUX : les mesures roses dessinées quand l'aimant propose une
  // équirépartition — même espace de part et d'autre, ou rythme répété.
  // axe 'x' : un écart horizontal tracé à la latitude lat (y monde) ;
  // axe 'y' : un écart vertical tracé à la longitude lat (x monde).
  private ecarts: { axe: 'x' | 'y'; lat: number; a: number; b: number }[] = []

  // ——— La bulle savante ————————————————————————————————————————————
  /** Peint la fiche dans la bulle et la montre près du curseur. */
  private montreBulle(
    fiche: Fiche,
    cx: number,
    cy: number,
    cleF: string | null = null,
  ): void {
    const cleClasse = (c: string): string =>
      c === 'EAU'
        ? ' ed-cle-eau'
        : c === 'GLACE'
          ? ' ed-cle-glace'
          : c === 'VAPEUR'
            ? ' ed-cle-vapeur'
            : c === 'LASER'
              ? ' ed-cle-laser'
              : ''
    const esc = (t: string): string =>
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    const sur = cleF ? this.surcharges[cleF] : undefined
    this.bulle.innerHTML =
      `<div class="ed-bulle-titre">${esc(fiche.titre)}</div>` +
      (cleF
        ? `<button type="button" class="ed-bulle-mod" data-cle="${esc(cleF)}" title="Modifier cette fiche — pour tout le monde">✎</button>`
        : '') +
      `<div class="ed-bulle-resume">${esc(fiche.resume)}</div>` +
      fiche.lignes
        .map(
          (l) =>
            `<div class="ed-bulle-l"><span class="ed-bulle-cle${cleClasse(l.cle)}">${esc(l.cle)}</span><span>${esc(l.txt)}</span></div>`,
        )
        .join('') +
      (sur
        ? `<div class="ed-bulle-sur">réécrite par ${esc(sur.auteur || '?')} · ${esc(sur.date.slice(0, 10))}${sur.notes ? ' · une note attend en relecture' : ''}</div>`
        : '')
    this.bulle.hidden = false
    this.positionneBulle(cx, cy)
  }

  /** Place la bulle près du point (page), sans jamais sortir de l'écran. */
  private positionneBulle(cx: number, cy: number): void {
    const b = this.bulle
    b.style.left = '0px'
    b.style.top = '0px'
    const r = b.getBoundingClientRect()
    let x = cx + 16
    let y = cy + 18
    if (x + r.width > window.innerWidth - 8) x = Math.max(8, cx - r.width - 16)
    if (y + r.height > window.innerHeight - 8)
      y = Math.max(8, cy - r.height - 14)
    b.style.left = `${Math.round(x)}px`
    b.style.top = `${Math.round(y)}px`
  }

  private cacheBulle(): void {
    if (this.bulleTimer !== null) {
      clearTimeout(this.bulleTimer)
      this.bulleTimer = null
    }
    if (!this.bulle.hidden) this.bulle.hidden = true
    this.bulleCle = ''
  }

  /** Au survol du canevas : repousse l'apparition tant que la souris
   * bouge. Une bulle OUVERTE reste ancrée tant que le curseur demeure à
   * son voisinage (le couloir qui mène au ✎) — elle ne se ferme qu'en
   * s'éloignant vraiment, ou en changeant d'élément loin d'elle. */
  private majBulle(cx: number, cy: number, wx: number, wy: number): void {
    if (!this.bulle.hidden) {
      // le COULOIR : à moins de 28 px de la bulle, elle tient bon et ne
      // bouge plus — une cible mouvante ne se clique pas
      const r = this.bulle.getBoundingClientRect()
      if (
        cx >= r.left - 28 &&
        cx <= r.right + 28 &&
        cy >= r.top - 28 &&
        cy <= r.bottom + 28
      )
        return
    }
    const hit = this.pick(wx, wy)
    const cle = hit
      ? `${hit.kind}:${'index' in hit && hit.index !== undefined ? hit.index : ''}`
      : ''
    if (!cle) {
      this.cacheBulle()
      return
    }
    if (!this.bulle.hidden && cle === this.bulleCle) {
      this.positionneBulle(cx, cy)
      return
    }
    if (!this.bulle.hidden) this.bulle.hidden = true
    if (this.bulleTimer !== null) clearTimeout(this.bulleTimer)
    this.bulleTimer = window.setTimeout(() => {
      this.bulleTimer = null
      if (this.drag) return // jamais pendant un geste
      const fiche = ficheElement(hit, this.level, this.surcharges)
      if (!fiche) return
      this.bulleCle = cle
      this.montreBulle(fiche, cx, cy, cleFiche(hit, this.level))
    }, 650)
  }

  /** Charge les fiches réécrites depuis le magasin partagé. Sans réseau :
   * la bulle garde son texte d'origine, rien ne casse. */
  private async chargeSurcharges(): Promise<void> {
    try {
      const r = await appelle('/api/fiches')
      if (!r.ok) return
      const data = (await r.json()) as { surcharges?: FicheSurcharge[] }
      const map: Surcharges = {}
      for (const s of data.surcharges ?? []) if (s && s.cle) map[s.cle] = s
      this.surcharges = map
      this.majBoutonFiches()
    } catch {
      // hors-ligne : les fiches d'origine suffisent
    }
  }

  /** Le compteur du bouton « Fiches » de la barre : n réécritures. */
  private majBoutonFiches(): void {
    const b = document.getElementById('ed-fiches')
    if (!b) return
    const n = Object.keys(this.surcharges).length
    b.textContent = n > 0 ? `🗒 Fiches · ${n}` : '🗒 Fiches'
    b.classList.toggle('ed-fiches-marque', n > 0)
  }

  /** L'ÉDITION d'une fiche : titre, résumé et lignes se réécrivent, la
   * sauvegarde vaut pour tout le monde (magasin partagé). Les valeurs
   * vives (dimensions, canal, angle…) ne sont pas là : elles se
   * recalculent toutes seules et survivent à toute réécriture. */
  private ouvreEditionFiche(cleF: string): void {
    const statique = ficheStatique(cleF)
    if (!statique) return
    const actuel = this.surcharges[cleF] ?? statique
    const voile = document.createElement('div')
    voile.className = 'ed-fiches-voile'
    const esc = (t: string): string =>
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
    voile.innerHTML =
      `<div class="ed-fiches-carte">` +
      `<div class="ed-fiches-tete">MODIFIER LA FICHE <span>· ${esc(cleF)} · pour tout le monde</span></div>` +
      `<label class="ed-f"><span>Titre</span><input id="fm-titre" maxlength="80" value="${esc(actuel.titre)}"></label>` +
      `<label class="ed-f"><span>Résumé</span><input id="fm-resume" maxlength="400" value="${esc(actuel.resume)}"></label>` +
      `<label class="ed-f"><span>Lignes — une par ligne, « CLÉ | texte » (clés : EAU, GLACE, VAPEUR, LASER, ·)</span>` +
      `<textarea id="fm-lignes" rows="8">${esc(actuel.lignes.map((l) => `${l.cle} | ${l.txt}`).join('\n'))}</textarea></label>` +
      `<p class="ed-fiches-note">Les valeurs vives (dimensions, canal, angle, capacité…) s'ajoutent toutes seules sous la fiche : inutile de les écrire ici.</p>` +
      `<label class="ed-f"><span>Notes — remonter un problème (valeur vive fausse, manque…) : lisibles dans la relecture, jamais en jeu</span>` +
      `<textarea id="fm-notes" rows="3" placeholder="Ex. : le canal affiché ne suit pas quand on renumérote les pastilles…">${esc(this.surcharges[cleF]?.notes ?? '')}</textarea></label>` +
      `<div class="ed-fiches-actions">` +
      `<button type="button" class="ed-btn" id="fm-annuler">Annuler</button>` +
      (this.surcharges[cleF]
        ? `<button type="button" class="ed-btn" id="fm-retablir">Rétablir l'original</button>`
        : '') +
      `<button type="button" class="ed-btn ed-btn-vert" id="fm-enregistrer">Enregistrer pour tous</button>` +
      `</div></div>`
    document.body.appendChild(voile)
    const ferme = (): void => voile.remove()
    voile.addEventListener('click', (e) => {
      if (e.target === voile) ferme()
    })
    voile.querySelector('#fm-annuler')?.addEventListener('click', ferme)
    voile.querySelector('#fm-retablir')?.addEventListener('click', () => {
      void (async () => {
        try {
          const r = await appelle(`/api/fiches?cle=${encodeURIComponent(cleF)}`, {
            method: 'DELETE',
          })
          if (!r.ok) throw new Error(String(r.status))
          delete this.surcharges[cleF]
          this.majBoutonFiches()
          this.status('Fiche rétablie à l’original — pour tout le monde.')
          ferme()
        } catch {
          this.status('Rétablissement impossible (réseau ?) — réessayez.')
        }
      })()
    })
    voile.querySelector('#fm-enregistrer')?.addEventListener('click', () => {
      const titre = (
        voile.querySelector('#fm-titre') as HTMLInputElement
      ).value.trim()
      const resume = (
        voile.querySelector('#fm-resume') as HTMLInputElement
      ).value.trim()
      const notes = (
        voile.querySelector('#fm-notes') as HTMLTextAreaElement
      ).value.trim()
      const brut = (voile.querySelector('#fm-lignes') as HTMLTextAreaElement)
        .value
      const lignes = brut
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const i = l.indexOf('|')
          return i >= 0
            ? { cle: l.slice(0, i).trim() || '·', txt: l.slice(i + 1).trim() }
            : { cle: '·', txt: l }
        })
        .filter((l) => l.txt)
      if (!titre || lignes.length === 0) {
        this.status('Il faut au moins un titre et une ligne.')
        return
      }
      // l'opérateur vient des registres via le hook : la clé à plat d'avant
      // le coffre n'existe plus (balayée), une fiche partait anonyme
      const auteur = this.hooks.operator()
      void (async () => {
        try {
          const r = await appelle('/api/fiches', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              cle: cleF,
              titre,
              resume,
              lignes,
              auteur,
              notes,
            }),
          })
          if (!r.ok) throw new Error(String(r.status))
          const rep = (await r.json()) as { surcharge?: FicheSurcharge }
          if (rep.surcharge) this.surcharges[cleF] = rep.surcharge
          this.majBoutonFiches()
          this.status(
            'Fiche enregistrée — tout le monde la lit désormais ainsi.',
          )
          ferme()
        } catch {
          this.status('Enregistrement impossible (réseau ?) — réessayez.')
        }
      })()
    })
  }

  /** La RELECTURE : ce qui a été réécrit, fiche par fiche, avec l'écart
   * face au texte d'origine — pour corriger ensuite le système. */
  private ouvreRelectureFiches(): void {
    if (this.ficheVoile) this.ficheVoile.remove()
    const voile = document.createElement('div')
    voile.className = 'ed-fiches-voile'
    this.ficheVoile = voile
    const esc = (t: string): string =>
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    const cles = Object.keys(this.surcharges).sort()
    const diffChamp = (nom: string, avant: string, apres: string): string =>
      avant === apres
        ? ''
        : `<div class="ed-diff-champ"><b>${nom}</b>` +
          `<div class="ed-diff-avant">${esc(avant)}</div>` +
          `<div class="ed-diff-apres">${esc(apres)}</div></div>`
    const diffLignes = (avant: Fiche, apres: FicheSurcharge): string => {
      const cleTxt = (l: { cle: string; txt: string }): string =>
        `${l.cle} | ${l.txt}`
      const a = avant.lignes.map(cleTxt)
      const b = apres.lignes.map(cleTxt)
      if (a.join('\n') === b.join('\n')) return ''
      const enleve = a.filter((l) => !b.includes(l))
      const ajoute = b.filter((l) => !a.includes(l))
      return (
        `<div class="ed-diff-champ"><b>Lignes</b>` +
        enleve
          .map((l) => `<div class="ed-diff-avant">${esc(l)}</div>`)
          .join('') +
        ajoute
          .map((l) => `<div class="ed-diff-apres">${esc(l)}</div>`)
          .join('') +
        `</div>`
      )
    }
    voile.innerHTML =
      `<div class="ed-fiches-carte ed-fiches-large">` +
      `<div class="ed-fiches-tete">FICHES RÉÉCRITES <span>· l'écart face au texte d'origine — pour corriger le système ensuite</span>` +
      `<button type="button" class="ed-btn" id="fr-fermer">✕</button></div>` +
      (cles.length === 0
        ? `<p class="ed-fiches-note">Aucune fiche réécrite : toutes les bulles lisent le texte d'origine.</p>`
        : cles
            .map((cleF) => {
              const s = this.surcharges[cleF]
              const base = ficheStatique(cleF)
              const note = s.notes
                ? `<div class="ed-diff-champ"><b>Note du concepteur</b><div class="ed-diff-note">${esc(s.notes)}</div></div>`
                : ''
              const corps =
                (base
                  ? diffChamp('Titre', base.titre, s.titre) +
                    diffChamp('Résumé', base.resume, s.resume) +
                    diffLignes(base, s)
                  : `<p class="ed-fiches-note">Clé inconnue du code — fiche orpheline.</p>`) +
                note
              return (
                `<div class="ed-fiches-item">` +
                `<div class="ed-fiches-item-tete"><b>${esc(s.titre)}</b> <span>· ${esc(cleF)} · par ${esc(s.auteur || '?')} · ${esc(s.date.slice(0, 10))}</span>` +
                `<button type="button" class="ed-btn" data-mod="${esc(cleF)}">Modifier</button>` +
                `<button type="button" class="ed-btn" data-ret="${esc(cleF)}">Rétablir l'original</button></div>` +
                (corps ||
                  `<p class="ed-fiches-note">Identique à l'original (réécriture sans écart).</p>`) +
                `</div>`
              )
            })
            .join('')) +
      `</div>`
    document.body.appendChild(voile)
    const ferme = (): void => {
      voile.remove()
      this.ficheVoile = null
    }
    voile.addEventListener('click', (e) => {
      if (e.target === voile) ferme()
      const t = e.target as HTMLElement
      const mod = t.closest('[data-mod]') as HTMLElement | null
      if (mod?.dataset.mod) {
        ferme()
        this.ouvreEditionFiche(mod.dataset.mod)
      }
      const ret = t.closest('[data-ret]') as HTMLElement | null
      if (ret?.dataset.ret) {
        const cleF = ret.dataset.ret
        void (async () => {
          try {
            const r = await appelle(
              `/api/fiches?cle=${encodeURIComponent(cleF)}`,
              { method: 'DELETE' },
            )
            if (!r.ok) throw new Error(String(r.status))
            delete this.surcharges[cleF]
            this.majBoutonFiches()
            this.status('Fiche rétablie à l’original — pour tout le monde.')
            ferme()
            this.ouvreRelectureFiches()
          } catch {
            this.status('Rétablissement impossible (réseau ?) — réessayez.')
          }
        })()
      }
    })
    voile.querySelector('#fr-fermer')?.addEventListener('click', ferme)
  }

  /** Les mêmes fiches sur la PALETTE d'outils : survol posé d'un bouton
   * de surface (ou de l'éponge), la fiche du matériau s'ouvre à côté. */
  private bindBullesOutils(): void {
    const boutons = this.host.querySelectorAll<HTMLButtonElement>('.ed-tool')
    boutons.forEach((b) => {
      const outil = b.dataset.tool ?? ''
      const cleF = outil.startsWith('box:')
        ? `mat:${Number(outil.slice(4))}`
        : outil === 'sponge'
          ? 'genre:eponge'
          : null
      if (!cleF || !ficheStatique(cleF)) return
      let timer: number | null = null
      b.addEventListener('mouseenter', () => {
        timer = window.setTimeout(() => {
          const fiche = this.surcharges[cleF] ?? ficheStatique(cleF)
          if (!fiche) return
          const r = b.getBoundingClientRect()
          this.montreBulle(fiche, r.right + 4, r.top - 8, cleF)
        }, 650)
      })
      b.addEventListener('mouseleave', (e) => {
        if (timer !== null) clearTimeout(timer)
        timer = null
        // la souris part VERS la bulle : on la laisse ouverte (le ✎ est là)
        if (
          e.relatedTarget instanceof Node &&
          this.bulle.contains(e.relatedTarget)
        )
          return
        this.cacheBulle()
      })
    })
  }

  /** Les rectangles sur lesquels on s'aimante : parois droites, sas,
   * éponges — sans l'élément tenu (le sas qu'on déplace ne doit pas
   * s'aimanter sur lui-même). La salle s'ajoute à part (murs + centre). */
  private ciblesAimant(): Rect[] {
    const cibles: Rect[] = []
    this.level.boxes.forEach((b, i) => {
      if (this.sel?.kind === 'box' && this.sel.index === i) return
      if (this.multi.some((m) => m?.kind === 'box' && m.index === i)) return
      if (b.angle) return // les obliques ne proposent pas leurs bords droits
      cibles.push(b)
    })
    if (this.sel?.kind !== 'exit') cibles.push(this.level.exit)
    this.level.sponges.forEach((sp, i) => {
      if (this.sel?.kind === 'sponge' && this.sel.index === i) return
      cibles.push({
        minX: sp.minX,
        minY: sp.minY,
        maxX: sp.minX + sp.cols * sp.cellSize,
        maxY: sp.minY + sp.rows * sp.cellSize,
      })
    })
    return cibles
  }

  // Aimante un rectangle en mouvement sur les bords et centres des autres
  // éléments (parois, sas, éponges) ET de la salle — puis propose
  // l'ÉQUIRÉPARTITION : même écart de part et d'autre (murs compris) ou
  // rythme répété (l'écart des deux voisins se reproduit). Façon Canva :
  // qu'ils se touchent ou non, les alignements se proposent.
  private aimant(r: Rect): {
    rect: Rect
    guides: { axe: 'v' | 'h'; pos: number }[]
  } {
    const TH = 8 / this.zoom
    const cibles = this.ciblesAimant()
    // la salle propose ses murs et son centre, comme n'importe quel bord
    const ciblesBords: Rect[] = [...cibles, { ...this.level.bounds }]
    const cand = (t: Rect, axe: 'v' | 'h'): number[] =>
      axe === 'v'
        ? [t.minX, t.maxX, (t.minX + t.maxX) / 2]
        : [t.minY, t.maxY, (t.minY + t.maxY) / 2]
    const propre = {
      v: [r.minX, r.maxX, (r.minX + r.maxX) / 2],
      h: [r.minY, r.maxY, (r.minY + r.maxY) / 2],
    }
    let dx = 0
    let dy = 0
    let bestX = TH
    let bestY = TH
    const guides: { axe: 'v' | 'h'; pos: number }[] = []
    let gX: number | null = null
    let gY: number | null = null
    for (const t of ciblesBords) {
      for (const c of cand(t, 'v')) {
        for (const p of propre.v) {
          const d = Math.abs(c - p)
          if (d < bestX) {
            bestX = d
            dx = c - p
            gX = c
          }
        }
      }
      for (const c of cand(t, 'h')) {
        for (const p of propre.h) {
          const d = Math.abs(c - p)
          if (d < bestY) {
            bestY = d
            dy = c - p
            gY = c
          }
        }
      }
    }
    // ——— ÉQUIRÉPARTITION ———————————————————————————————————————————
    // Sur chaque axe : les voisins les plus proches de part et d'autre
    // (dans la bande du rectangle, murs de la salle compris). Deux
    // propositions, la plus proche l'emporte sur l'aimant de bord :
    //  · CENTRAGE — même écart à gauche et à droite ;
    //  · RYTHME — l'écart entre les deux voisins d'un côté se répète.
    this.ecarts = []
    const salle = this.level.bounds
    type Prop = { d: number; delta: number; ecarts: [number, number][] }
    const propositions = (axeX: boolean): Prop[] => {
      const lo = axeX ? r.minX : r.minY
      const hi = axeX ? r.maxX : r.maxY
      const mur0 = axeX ? salle.minX : salle.minY
      const mur1 = axeX ? salle.maxX : salle.maxY
      const enBande = (t: Rect): boolean =>
        axeX
          ? t.maxY > r.minY && t.minY < r.maxY
          : t.maxX > r.minX && t.minX < r.maxX
      // voisin immédiat de chaque côté (bord tourné vers nous) + suivant
      let g1 = mur0
      let d1 = mur1
      let g1lo: number | null = null // l'autre bord du voisin gauche
      let d1hi: number | null = null
      for (const t of cibles) {
        if (!enBande(t)) continue
        const tLo = axeX ? t.minX : t.minY
        const tHi = axeX ? t.maxX : t.maxY
        if (tHi <= lo + 1e-6 && tHi > g1) {
          g1 = tHi
          g1lo = tLo
        }
        if (tLo >= hi - 1e-6 && tLo < d1) {
          d1 = tLo
          d1hi = tHi
        }
      }
      const props: Prop[] = []
      const taille = hi - lo
      // CENTRAGE entre les deux voisins (ou les murs)
      if (d1 - g1 > taille + 2) {
        const cible = (g1 + d1) / 2
        const delta = cible - (lo + hi) / 2
        props.push({
          d: Math.abs(delta),
          delta,
          ecarts: [
            [g1, lo + delta],
            [hi + delta, d1],
          ],
        })
      }
      // RYTHME côté gauche/bas : l'écart d'avant se répète
      if (g1lo !== null) {
        let g2 = mur0
        for (const t of cibles) {
          if (!enBande(t)) continue
          const tHi = axeX ? t.maxX : t.maxY
          if (tHi <= g1lo + 1e-6 && tHi > g2) g2 = tHi
        }
        const pas = g1lo - g2
        if (pas > 2) {
          const delta = g1 + pas - lo
          props.push({
            d: Math.abs(delta),
            delta,
            ecarts: [
              [g2, g1lo],
              [g1, lo + delta],
            ],
          })
        }
      }
      // RYTHME côté droit/haut
      if (d1hi !== null) {
        let d2 = mur1
        for (const t of cibles) {
          if (!enBande(t)) continue
          const tLo = axeX ? t.minX : t.minY
          if (tLo >= d1hi - 1e-6 && tLo < d2) d2 = tLo
        }
        const pas = d2 - d1hi
        if (pas > 2) {
          const delta = d1 - pas - hi
          props.push({
            d: Math.abs(delta),
            delta,
            ecarts: [
              [hi + delta, d1],
              [d1hi, d2],
            ],
          })
        }
      }
      return props
    }
    const latX = (r.minY + r.maxY) / 2
    const latY = (r.minX + r.maxX) / 2
    for (const p of propositions(true)) {
      if (p.d < TH && p.d < bestX) {
        bestX = p.d
        dx = p.delta
        gX = null // les mesures remplacent le trait
        this.ecarts = this.ecarts.filter((ec) => ec.axe !== 'x')
        for (const [a, b] of p.ecarts)
          this.ecarts.push({ axe: 'x', lat: latX, a, b })
      }
    }
    for (const p of propositions(false)) {
      if (p.d < TH && p.d < bestY) {
        bestY = p.d
        dy = p.delta
        gY = null
        this.ecarts = this.ecarts.filter((ec) => ec.axe !== 'y')
        for (const [a, b] of p.ecarts)
          this.ecarts.push({ axe: 'y', lat: latY, a, b })
      }
    }
    if (gX !== null) guides.push({ axe: 'v', pos: gX })
    if (gY !== null) guides.push({ axe: 'h', pos: gY })
    return {
      rect: {
        minX: r.minX + dx,
        minY: r.minY + dy,
        maxX: r.maxX + dx,
        maxY: r.maxY + dy,
      },
      guides,
    }
  }

  // La poignée de ROTATION d'une boîte sélectionnée : au bout d'un bras qui
  // part du milieu du bord haut, DANS LE REPÈRE DE LA BOÎTE — elle tourne
  // avec elle, on sait toujours où la reprendre.
  private rotateHandlePos(): { sx: number; sy: number } | null {
    if (this.sel?.kind !== 'box') return null
    const b = this.level.boxes[this.sel.index]
    if (!b) return null
    const cx = (b.minX + b.maxX) / 2
    const cy = (b.minY + b.maxY) / 2
    const rad = ((b.angle ?? 0) * Math.PI) / 180
    // le bras tient la poignée de rotation HORS du disque de la poignée N :
    // deux rayons de prise et une marge — au doigt (prise large) l'ancien
    // 30 px laissait les deux disques se recouvrir, et la rotation gagnait
    const bras = (b.maxY - b.minY) / 2 + (this.prise * 2 + 6) / this.zoom
    return this.toScreen(cx - Math.sin(rad) * bras, cy + Math.cos(rad) * bras)
  }

  // LA POIGNÉE D'UNE LAMPE ORIENTÉE sélectionnée : au bout de sa flèche, à
  // distance fixe À L'ÉCRAN (elle se vise pareil à tous les zooms). La
  // tirer tourne la lampe ; un bandeau bascule d'un côté à l'autre.
  private poigneeLampePos(): { sx: number; sy: number } | null {
    if (this.sel?.kind !== 'lumiere') return null
    const l = (this.level.lumieres ?? [])[this.sel.index]
    if (!l || l.direction === undefined) return null
    const s = this.toScreen(l.x, l.y)
    const a = (l.direction * Math.PI) / 180
    return { sx: s.sx + Math.cos(a) * BRAS_LAMPE_PX, sy: s.sy - Math.sin(a) * BRAS_LAMPE_PX }
  }

  private hitPoigneeLampe(sx: number, sy: number): boolean {
    const h = this.poigneeLampePos()
    if (!h) return false
    return Math.hypot(sx - h.sx, sy - h.sy) <= this.prise + 2
  }

  private hitRotateHandle(sx: number, sy: number): boolean {
    const h = this.rotateHandlePos()
    if (!h) return false
    return Math.hypot(sx - h.sx, sy - h.sy) <= this.prise + 2
  }


  /** Rayon sensible d'une poignée : large au doigt et au stylet. */
  private get prise(): number {
    return this.pointeur === 'mouse' ? HANDLE_PX : HANDLE_PX * 2.4
  }

  /** La même prise, mais MESURÉE DANS LE MONDE : ce qui se vise en pixels
   *  d'écran doit se chercher en unités de cuve. Le plancher évite qu'un
   *  zoom arrière ne rende un rail intouchable. */
  private get priseMonde(): number {
    return Math.max(12, (this.prise + 8) / this.zoom)
  }

  /** Le rail sélectionné, s'il y en a un. */
  private railCourant(): RailDef | null {
    const s = this.sel
    if (s?.kind !== 'rail') return null
    return (this.level.rails ?? [])[s.index] ?? null
  }

  /** Le rang du nœud actif, ramené dans le tracé. Changer de rail remet
   *  la main sur son DERNIER point : c'est celui qu'on vient de poser. */
  private noeudActif(): number {
    const s = this.sel
    const r = this.railCourant()
    if (s?.kind !== 'rail' || !r) return 0
    if (this.railNoeudDe !== s.index) {
      this.railNoeudDe = s.index
      this.railNoeud = r.points.length - 1
    }
    return Math.max(0, Math.min(this.railNoeud, r.points.length - 1))
  }

  /** Désigne le nœud actif (clic sur une poignée, choix au panneau). */
  private viseNoeud(rail: number, noeud: number): void {
    this.railNoeudDe = rail
    this.railNoeud = Math.max(0, noeud)
  }

  /** La poignée de nœud sous le pointeur, dans le rail SÉLECTIONNÉ : c'est
   *  elle qui rend chaque coude — donc chaque longueur — réglable à part. */
  private hitRailNoeud(sx: number, sy: number): number | null {
    const r = this.railCourant()
    if (!r) return null
    // la prise se pense en PIXELS (le carré dessiné) et se cherche dans le
    // monde : le zoom fait la conversion, la poignée garde donc la même
    // taille apparente d'un bout à l'autre de la molette
    const w = this.toWorld(sx, sy)
    return noeudProche(r.points, w.x, w.y, (this.prise + 3) / this.zoom)
  }

  /** L'élément sélectionné s'il est OBLIQUE — une paroi, une cachette ou
   *  une coque tournée : ses poignées se pivotent et se tiennent dans son
   *  repère (editor/oblique.ts). Null : une pièce droite, ou rien. */
  private selOblique(): {
    minX: number
    minY: number
    maxX: number
    maxY: number
    angle: number
  } | null {
    const s = this.sel
    if (!s) return null
    const el =
      s.kind === 'box'
        ? this.level.boxes[s.index]
        : s.kind === 'cache'
          ? (this.level.caches ?? [])[s.index]
          : s.kind === 'structure'
            ? (this.level.structures ?? [])[s.index]
            : null
    if (!el || !el.angle) return null
    return { minX: el.minX, minY: el.minY, maxX: el.maxX, maxY: el.maxY, angle: el.angle }
  }

  /** Le curseur d'une poignée : un côté dit son axe, un coin sa diagonale —
   *  la seule annonce, avant de tirer, qu'un côté et non un coin est sous
   *  le pointeur. */
  private static curseurPoignee(code: string | null): string {
    if (!code) return 'default'
    if (code === 'N' || code === 'S') return 'ns-resize'
    if (code === 'E' || code === 'W') return 'ew-resize'
    if (code === 'NE' || code === 'SW') return 'nesw-resize'
    return 'nwse-resize'
  }

  private hitHandle(sx: number, sy: number): string | null {
    const r = this.selRect()
    if (!r) return null
    const p = this.prise
    // un élément OBLIQUE (paroi, cachette, coque) se redimensionne par ses
    // 4 coins et ses 4 milieux de côté, PIVOTÉS : la poignée opposée reste
    // clouée, tout se joue dans son repère (editor/oblique.ts)
    const ob = this.selOblique()
    if (ob) {
      // LA PLUS PROCHE, pas la première : sur un mur fin, le milieu d'un
      // côté est à quelques pixels des deux coins — servir le premier coin
      // rencontré rendait les poignées de côté inaccessibles là même où
      // elles servent (revue du 04/09)
      let meilleure: string | null = null
      let dist = p
      for (const poignee of POIGNEES_OBLIQUES) {
        const c = pointPoignee(ob, poignee)
        const ecran = this.toScreen(c.x, c.y)
        const d = Math.hypot(sx - ecran.sx, sy - ecran.sy)
        if (d <= dist) {
          dist = d
          meilleure = poignee.code
        }
      }
      return meilleure
    }
    const a = this.toScreen(r.minX, r.maxY)
    const b = this.toScreen(r.maxX, r.minY)
    const near = (v: number, t: number): boolean => Math.abs(v - t) <= p
    const withinX = sx >= a.sx - p && sx <= b.sx + p
    const withinY = sy >= a.sy - p && sy <= b.sy + p
    if (!withinX || !withinY) return null
    let edge = ''
    if (near(sy, a.sy)) edge += 'N'
    else if (near(sy, b.sy)) edge += 'S'
    if (near(sx, a.sx)) edge += 'W'
    else if (near(sx, b.sx)) edge += 'E'
    return edge || null
  }

  // ——— Souris ————————————————————————————————————————
  private bindCanvas(): void {
    const c = this.canvas

    c.addEventListener('contextmenu', (e) => e.preventDefault())

    // DOUBLE-CLIC SUR LE RAIL SÉLECTIONNÉ : sur un nœud, il se retire (le
    // coude se déplie) ; sur la ligne, un nœud naît là où l'on montre.
    // Deux gestes que le panneau propose aussi — mais qu'on veut sous la
    // main quand on ajuste un tracé, sans quitter la carte des yeux.
    c.addEventListener('dblclick', (e) => {
      if (this.tool.kind !== 'select') return
      const sel = this.sel
      const rail = this.railCourant()
      if (sel?.kind !== 'rail' || !rail) return
      const rect = c.getBoundingClientRect()
      const sx = e.clientX - rect.left
      const sy = e.clientY - rect.top
      const w = this.toWorld(sx, sy)
      const noeud = this.hitRailNoeud(sx, sy)
      if (noeud !== null) {
        const reste = retireNoeud(rail.points, noeud)
        if (!reste) {
          this.status(
            'Un rail garde au moins deux points — supprimez le rail entier (Suppr) pour l’effacer.',
          )
          return
        }
        rail.points = reste
        this.viseNoeud(sel.index, Math.max(0, noeud - 1))
        this.commit(`Point retiré — le rail tient en ${reste.length} points.`)
        return
      }
      const troncon = tronconProche(rail.points, w.x, w.y, this.priseMonde)
      if (troncon === null) return
      rail.points = insereNoeud(rail.points, troncon)
      this.viseNoeud(sel.index, troncon + 1)
      this.commit(
        'Point ajouté au milieu du tronçon — tirez-le pour plier le rail.',
      )
    })

    c.addEventListener('pointerdown', (e) => {
      this.cacheBulle() // un geste commence : la bulle s'efface
      try {
        c.setPointerCapture(e.pointerId)
      } catch {
        // pointeur déjà disparu (le second doigt d'un pincement qui se
        // relève, un événement synthétique) : sans gravité — mais la
        // capture ne doit JAMAIS emporter le reste du geste avec elle
      }
      this.pointeur = e.pointerType === 'mouse' ? 'mouse' : 'tactile'
      const rect = c.getBoundingClientRect()
      const sx = e.clientX - rect.left
      const sy = e.clientY - rect.top
      const w = this.toWorld(sx, sy)

      if (e.pointerType === 'touch') {
        if (this.doigts.size === 0) this.repereTap = this.historique.repere()
        this.tapDoigts.pose(e.pointerId, e.clientX, e.clientY, e.timeStamp)
      }
      this.doigts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (this.doigts.size >= 2) {
        // deuxième doigt : on passe au pincement — le geste en cours est
        // abandonné (on ne veut pas déplacer une paroi en zoomant)
        this.annuleAppuiLong()
        this.drag = null
        this.guides = []
        this.pinceEcart = this.ecartDoigts()
        this.pinceCentre = this.centreDoigts()
        this.draw()
        return
      }

      // RELIER (atelier) : le clic désigne la commande de la porte choisie
      if (this.relierVers && e.button === 0 && this.tool.kind === 'select') {
        const vers = this.relierVers
        this.relierVers = null
        const r = relie(this.level, vers, this.pick(w.x, w.y) ?? { kind: 'rien' })
        if (r.ok) {
          this.level = r.level
          this.sel = vers
          this.commit(r.message)
        } else {
          this.status(r.message)
          this.syncProps()
        }
        this.draw()
        return
      }

      // clic droit ou milieu : déplacer la vue
      if (e.button === 2 || e.button === 1) {
        this.drag = { mode: 'pan', sx, sy, camX: this.camX, camY: this.camY }
        return
      }

      // REDIMENSIONNER : un bord ou un coin de la cuve se tire ; ailleurs,
      // le glisser promène la vue (une grande salle se parcourt sans
      // quitter le mode). La prise est large : un trait se vise mal au pavé.
      if (this.redimCuve && e.button === 0) {
        const code = poigneeCuveSous(
          this.level.bounds,
          sx,
          sy,
          (x, y) => this.toScreen(x, y),
          Math.max(this.prise, 14),
        )
        this.drag = code
          ? { mode: 'cuve', code, ox: w.x, oy: w.y, depart: { ...this.level.bounds } }
          : { mode: 'pan', sx, sy, camX: this.camX, camY: this.camY }
        this.draw()
        return
      }

      // LA GOMME PREND L'ANGLE de la pièce visée (pour raccourcir une paroi
      // penchée d'une coupe qui la suit) — ce clic-là ne gomme pas
      if (this.gommePrendAngle && this.tool.kind === 'gomme' && e.button === 0) {
        this.gommePrendAngle = false
        const vise = this.pick(w.x, w.y)
        if (vise?.kind === 'box') {
          this.gommeAngle = angleGomme(this.level.boxes[vise.index]?.angle ?? 0)
          this.status(
            this.gommeAngle
              ? `Gomme inclinée à ${this.gommeAngle}°, comme la pièce : glissez pour tracer la zone.`
              : 'La pièce est droite : la gomme aussi.',
          )
        } else this.status('Gomme : aucune pièce sous le clic — l’inclinaison ne change pas.')
        this.syncProps()
        this.draw()
        return
      }

      if (this.tool.kind === 'select') {
        // TACTILE : l'appui long vaut Maj + clic — la multi-sélection au
        // doigt (annulé au moindre déplacement, au relâcher, au 2ᵉ doigt)
        if (e.pointerType === 'touch') {
          this.annuleAppuiLong()
          this.appuiLong = {
            sx,
            sy,
            timer: window.setTimeout(() => {
              this.appuiLong = null
              this.drag = null
              this.guides = []
              this.basculeMulti(w.x, w.y)
            }, 480),
          }
        }
        // Maj + clic (ou L2 + clic à la manette) : la sélection MULTIPLE —
        // dans le vide, un CADRE qui s'ajoute à ce qui est déjà retenu
        if (e.shiftKey || (this.hooks.modMulti?.() ?? false)) {
          if (this.pick(w.x, w.y) === null) {
            this.drag = { mode: 'lasso', x0: w.x, y0: w.y, x1: w.x, y1: w.y, ajout: true }
            return
          }
          this.basculeMulti(w.x, w.y)
          return
        }
        // clic sur un élément déjà dans la sélection multiple : tout se déplace
        if (this.multi.length > 1) {
          const hit = this.pick(w.x, w.y)
          if (hit && this.multi.some((m) => this.sameSel(m, hit))) {
            this.drag = {
              mode: 'multimove',
              ox: w.x,
              oy: w.y,
              prevDx: 0,
              prevDy: 0,
            }
            return
          }
          this.multi = []
        }
        // la poignée de rotation prime : elle vit hors du rectangle, aucun
        // conflit avec les poignées d'angle
        if (this.sel?.kind === 'box' && this.hitRotateHandle(sx, sy)) {
          this.drag = { mode: 'rotate', index: this.sel.index }
          return
        }
        // la poignée d'une lampe ORIENTÉE : au bout de sa flèche
        if (this.sel?.kind === 'lumiere' && this.hitPoigneeLampe(sx, sy)) {
          this.drag = { mode: 'viseLampe', index: this.sel.index, depuis: { sx: -1e6, sy: -1e6 } }
          return
        }
        // LES POIGNÉES DE NŒUD du rail sélectionné, avant les autres : tirer
        // UN coude allonge UN tronçon, et lui seul. Sans elles, un rail à
        // plusieurs points ne se déplaçait qu'en bloc — deux tracés mis
        // bout à bout devenaient une pièce coulée (plainte du 06/09).
        if (this.sel?.kind === 'rail') {
          const noeud = this.hitRailNoeud(sx, sy)
          if (noeud !== null) {
            this.viseNoeud(this.sel.index, noeud)
            this.drag = { mode: 'railpt', index: this.sel.index, point: noeud }
            this.syncProps()
            this.draw()
            return
          }
        }
        const edge = this.hitHandle(sx, sy)
        if (edge) {
          const r = this.selRect()
          if (r) {
            // élément oblique : on cloue la poignée OPPOSÉE à celle qu'on
            // saisit — le coin d'en face, ou le milieu du côté d'en face
            let pivot: { x: number; y: number; angle: number; poignee: Poignee } | undefined
            const ob = this.selOblique()
            if (ob) {
              const poignee = POIGNEES_OBLIQUES.find((q) => q.code === edge)
              if (poignee) {
                const p = pivotPoignee(ob, poignee)
                pivot = { x: p.x, y: p.y, angle: ob.angle, poignee }
              }
            }
            this.drag = { mode: 'resize', edge, start: { ...r }, pivot }
            return
          }
        }
        const hit = this.pick(w.x, w.y)
        // AU DOIGT ET AU STYLET, on sélectionne d'abord, on déplace ensuite :
        // le premier appui ne fait que désigner l'élément. Sans cela, la
        // moindre dérive de la pointe (inévitable sur iPad) déplaçait ce
        // qu'on voulait seulement choisir. À la souris, rien ne change :
        // le pointeur est précis, le glisser direct reste le geste juste.
        const auDoigt = e.pointerType !== 'mouse'
        const dejaVise =
          hit !== null && this.sel !== null && this.sameSel(this.sel, hit)
        this.sel = hit
        this.syncProps()
        if (!hit) {
          // le vide : le geste qui suit est un CADRE DE SÉLECTION — relâché
          // sans bouger, ce n'est qu'un clic qui a tout désélectionné
          this.drag = { mode: 'lasso', x0: w.x, y0: w.y, x1: w.x, y1: w.y, ajout: false }
          this.draw()
          return
        }
        if (auDoigt && hit && !dejaVise) {
          this.status(
            'Élément sélectionné — reposez le doigt dessus pour le déplacer (les poignées redimensionnent).',
          )
          this.draw()
          return
        }
        if (hit) {
          if (hit.kind === 'spawn') {
            this.drag = {
              mode: 'move',
              ox: w.x - this.level.spawn.x,
              oy: w.y - this.level.spawn.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'laser') {
            const l = (this.level.lasers ?? [])[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x - l.x,
              oy: w.y - l.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'cible') {
            const t = (this.level.cibles ?? [])[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x - t.x,
              oy: w.y - t.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'puits') {
            const pu = (this.level.puits ?? [])[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x - pu.x,
              oy: w.y - pu.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'mire') {
            const m = (this.level.mires ?? [])[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x - m.x,
              oy: w.y - m.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'coupelle') {
            const k = (this.level.coupelles ?? [])[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x - k.x,
              oy: w.y - k.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'condensat') {
            const c = (this.level.condensats ?? [])[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x - c.x,
              oy: w.y - c.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'fiole') {
            const f = this.level.fiole!
            this.drag = {
              mode: 'move',
              ox: w.x - f.x,
              oy: w.y - f.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'marchand') {
            const m = this.level.marchand!
            this.drag = {
              mode: 'move',
              ox: w.x - m.x,
              oy: w.y - m.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'eclat') {
            const e = (this.level.eclats ?? [])[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x - e.x,
              oy: w.y - e.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'rail') {
            const r = (this.level.rails ?? [])[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x,
              oy: w.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
              pts: r.points.map((p) => ({ ...p })),
            }
          } else if (hit.kind === 'label') {
            const l = this.level.labels[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x - l.x,
              oy: w.y - l.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else if (hit.kind === 'lumiere') {
            // la lampe est un POINT (x, y), pas un rectangle : le chemin
            // générique par selRect() la faisait planter — elle était le
            // seul élément impossible à déplacer à la souris
            const l = (this.level.lumieres ?? [])[hit.index]
            this.drag = {
              mode: 'move',
              ox: w.x - l.x,
              oy: w.y - l.y,
              start: { minX: 0, minY: 0, maxX: 0, maxY: 0 },
            }
          } else {
            const r = this.selRect()
            if (r) {
              this.drag = {
                mode: 'move',
                ox: w.x - r.minX,
                oy: w.y - r.minY,
                start: { ...r },
              }
            }
          }
        }
        this.draw()
        return
      }

      // DÉCOUPE par chevauchement : cliquer la paroi qui PREND LE DESSUS,
      // puis celle qui s'efface — seule la zone où elles se chevauchent est
      // rongée du perdant. Échap annule.
      if (this.tool.kind === 'cut') {
        // Une ÉPONGE est de la matière comme une paroi : elle peut prendre le
        // dessus, et elle peut se faire ronger (sa grille perd les cellules
        // couvertes). Sans ça, l'outil ne « voyait » pas les éponges du tout.
        const cible = ((): CutCible | null => {
          // Une fois le dessus choisi, on cherche d'abord une AUTRE pièce
          // sous le curseur : cliquer deux fois dans la zone commune est le
          // geste naturel (« enlève-moi ce chevauchement ») — il doit ronger,
          // pas re-désigner la même pièce et tout annuler.
          let leGagnant: CutCible | null = null
          const memeQueGagnant = (c: CutCible): boolean =>
            this.cutWinner !== null &&
            this.cutWinner.kind === c.kind &&
            this.cutWinner.index === c.index
          // du DESSUS vers le dessous, dans l'ordre de peinture : une baie
          // (un fond) ne vole plus le clic à la paroi qui la couvre
          const rangs = rangsDePeinture(this.level.boxes)
          for (let k = rangs.length - 1; k >= 0; k--) {
            const i = rangs[k]
            if (!dansBoite(this.level.boxes[i], w.x, w.y)) continue
            const c: CutCible = { kind: 'box', index: i }
            if (memeQueGagnant(c)) leGagnant = c
            else return c
          }
          for (let i = this.level.sponges.length - 1; i >= 0; i--) {
            const sp = this.level.sponges[i]
            const mx = sp.minX + sp.cols * sp.cellSize
            const my = sp.minY + sp.rows * sp.cellSize
            if (w.x < sp.minX || w.x > mx || w.y < sp.minY || w.y > my) continue
            const c: CutCible = { kind: 'sponge', index: i }
            if (memeQueGagnant(c)) leGagnant = c
            else return c
          }
          return leGagnant
        })()
        if (!cible) {
          this.status(
            this.cutWinner === null
              ? 'Superposition : cliquez la paroi qui prend le dessus (celle qui garde la matière).'
              : 'Superposition : cliquez l’autre paroi — celle qui doit s’effacer sous la première.',
          )
          return
        }
        if (this.cutWinner === null) {
          this.cutWinner = cible
          this.status(
            `${this.nomCible(cible)} prend le dessus (liseré doré) — cliquez maintenant l’autre pièce, ou le chevauchement lui-même.`,
          )
          this.draw()
          return
        }
        if (
          cible.kind === this.cutWinner.kind &&
          cible.index === this.cutWinner.index
        ) {
          this.cutWinner = null
          this.status(
            'Superposition : le dessus est désélectionné — cliquez une pièce pour recommencer.',
          )
          this.draw()
          return
        }
        const gagnant = this.cutWinner
        const nomG = this.nomCible(gagnant)
        const nomP = this.nomCible(cible)
        // Quand le rognage exact n'existe pas (forme, oblique, angles
        // différents), la Superposition fait ce qu'elle promet AUTREMENT :
        // le gagnant passe au PREMIER PLAN — dessiné par-dessus le perdant,
        // matière des deux intacte. C'est le rendu qu'on cherchait en
        // rognant, sans mutiler la géométrie.
        const premierPlan = (): void => {
          if (gagnant.kind !== 'box' || cible.kind !== 'box') return
          const gi = gagnant.index
          const ci = cible.index
          if (gi < ci) {
            const [g] = this.level.boxes.splice(gi, 1)
            this.level.boxes.splice(ci, 0, g) // ci a reculé d'un cran : g atterrit APRÈS le perdant
            this.sel = { kind: 'box', index: ci }
          } else {
            this.sel = { kind: 'box', index: gi }
          }
          this.cutWinner = null
          this.setTool({ kind: 'select' })
          this.commit(
            `Rognage exact impossible entre ces pièces — ${nomG} passe au PREMIER PLAN (dessinée par-dessus ${nomP}), la matière des deux reste intacte.`,
          )
        }
        // L'empreinte du GAGNANT : le rectangle qu'il retire au perdant. Une
        // paroi oblique ou en forme n'a pas d'empreinte rectangulaire — on
        // refuse plutôt que de ronger à côté.
        const empreinte = this.empreinteCible(gagnant)
        if (!empreinte) {
          if (gagnant.kind === 'box' && cible.kind === 'box') {
            premierPlan()
            return
          }
          this.status(
            'Superposition : la pièce du dessus est oblique ou en forme, et une éponge ne peut pas passer dessous. Utilisez la GOMME pour effacer librement.',
          )
          return
        }

        if (cible.kind === 'sponge') {
          // ÉPONGE rongée : sa grille perd les cellules couvertes
          const sp = this.level.sponges[cible.index]
          const morceaux = subtractSponge(sp, empreinte)
          if (morceaux.length === 1 && morceaux[0] === sp) {
            this.status(
              `${nomG} et ${nomP} ne se chevauchent pas : il n’y a rien à ronger.`,
            )
            return
          }
          this.level.sponges.splice(cible.index, 1, ...morceaux)
          this.cutWinner = null
          this.sel =
            morceaux.length > 0 ? { kind: 'sponge', index: cible.index } : null
          this.setTool({ kind: 'select' })
          this.commit(
            morceaux.length === 0
              ? `${nomP} était entièrement sous ${nomG} : elle a disparu.`
              : `Chevauchement rongé : ${nomG} garde la zone commune, ${nomP} y perd ses cellules (${morceaux.length} morceau${morceaux.length > 1 ? 'x' : ''}).`,
          )
          return
        }

        // PAROI rongée : la découpe exacte n'existe qu'à ANGLES ÉGAUX (les
        // morceaux restent des rectangles) — tout se passe dans son repère.
        const perdante = this.level.boxes[cible.index]
        const morceaux =
          gagnant.kind === 'box'
            ? subtractBoxOblique(perdante, this.level.boxes[gagnant.index])
            : perdante.angle || perdante.forme
              ? null
              : subtractBox(perdante, empreinte)
        if (!morceaux) {
          premierPlan()
          return
        }
        const intacte =
          morceaux.length === 1 &&
          Math.abs(morceaux[0].minX - perdante.minX) < 0.01 &&
          Math.abs(morceaux[0].minY - perdante.minY) < 0.01 &&
          Math.abs(morceaux[0].maxX - perdante.maxX) < 0.01 &&
          Math.abs(morceaux[0].maxY - perdante.maxY) < 0.01
        if (intacte) {
          this.status(
            `${nomG} et ${nomP} ne se chevauchent pas : il n’y a rien à ronger.`,
          )
          return
        }
        this.level.boxes.splice(cible.index, 1, ...morceaux)
        this.cutWinner = null
        // la pièce rognée reste SÉLECTIONNÉE : le rognage se joue sous
        // l'autre pièce, il ne se verrait pas autrement
        this.sel =
          morceaux.length > 0 ? { kind: 'box', index: cible.index } : null
        this.setTool({ kind: 'select' })
        this.commit(
          morceaux.length === 0
            ? `${nomP} était entièrement sous ${nomG} : elle a disparu.`
            : `Chevauchement rongé : ${nomG} garde la zone commune, ${nomP} s'efface dessous (${morceaux.length} morceau${morceaux.length > 1 ? 'x' : ''}, sélectionné${morceaux.length > 1 ? 's' : ''}).`,
        )
        return
      }

      // outils de création
      if (this.tool.kind === 'spawn') {
        this.level.spawn.x = this.snapped(w.x)
        this.level.spawn.y = this.snapped(w.y)
        this.setTool({ kind: 'select' })
        this.commit('Point de départ déplacé.')
        return
      }
      if (this.tool.kind === 'cible') {
        if (!this.level.cibles) this.level.cibles = []
        this.level.cibles.push({
          x: this.snapped(w.x),
          y: this.snapped(w.y),
          r: 26,
        })
        this.sel = { kind: 'cible', index: this.level.cibles.length - 1 }
        this.setTool({ kind: 'select' })
        this.commit('Cible posée — un faisceau qui la touche l’allume.')
        return
      }
      if (this.tool.kind === 'condensat') {
        if (!this.level.condensats) this.level.condensats = []
        this.level.condensats.push({
          x: this.snapped(w.x),
          y: this.snapped(w.y),
          cl: 6,
        })
        this.sel = {
          kind: 'condensat',
          index: this.level.condensats.length - 1,
        }
        this.setTool({ kind: 'select' })
        this.commit(
          'Pastille de condensat posée — sa valeur (cL) se règle à droite. Dès la PREMIÈRE pastille posée main, le semis automatique du tableau se coupe : c’est vous qui décidez.',
        )
        return
      }
      if (this.tool.kind === 'fiole') {
        this.level.fiole = { x: this.snapped(w.x), y: this.snapped(w.y) }
        this.sel = { kind: 'fiole' }
        this.setTool({ kind: 'select' })
        this.commit(
          'Emplacement de FIOLE posé (un seul par tableau — reposer le déplace). En jeu, la fiole n’apparaît que si la collection du joueur est incomplète.',
        )
        return
      }
      if (this.tool.kind === 'marchand') {
        this.level.marchand = { x: this.snapped(w.x), y: this.snapped(w.y) }
        this.sel = { kind: 'marchand' }
        this.setTool({ kind: 'select' })
        this.commit(
          'MARCHAND posé (un seul par tableau — reposer le déplace). Une présence : l’anneau pulse en jeu, les plots font le commerce.',
        )
        return
      }
      if (this.tool.kind === 'eclat') {
        if (!this.level.eclats) this.level.eclats = []
        this.level.eclats.push({
          x: this.snapped(w.x),
          y: this.snapped(w.y),
          memoire: 2,
        })
        this.sel = { kind: 'eclat', index: this.level.eclats.length - 1 }
        this.setTool({ kind: 'select' })
        this.commit(
          'ÉCLAT DE MÉMOIRE posé — sa valeur se règle à droite. Gravé au contact, UNE FOIS PAR RUN (Recommencer ne re-farme pas) ; rien ne se grave aux essais.',
        )
        return
      }
      if (this.tool.kind === 'lumiere' || this.tool.kind === 'bande') {
        if (!this.level.lumieres) this.level.lumieres = []
        if (this.level.lumieres.length >= MAX_LUMIERES) {
          this.status(
            `Déjà ${MAX_LUMIERES} lampes : c'est le plafond — supprimez-en une d'abord.`,
          )
          this.setTool({ kind: 'select' })
          return
        }
        this.level.lumieres.push(
          this.tool.kind === 'bande'
            ? { x: this.snapped(w.x), y: this.snapped(w.y), forme: 'bandeau' }
            : { x: this.snapped(w.x), y: this.snapped(w.y) },
        )
        this.sel = { kind: 'lumiere', index: this.level.lumieres.length - 1 }
        this.setTool({ kind: 'select' })
        this.commit(
          this.level.lumieres.at(-1)?.forme === 'bandeau'
            ? 'Bande lumineuse posée — longueur, angle et taille à droite. Elle éclaire sur toute sa longueur.'
            : 'Lampe posée — hauteur, portée et intensité à droite. Haute : ombres courtes et douces ; basse : ombres longues.',
        )
        return
      }
      if (this.tool.kind === 'applique') {
        if (!this.level.lumieres) this.level.lumieres = []
        if (this.level.lumieres.length >= MAX_LUMIERES) {
          this.status(
            `Déjà ${MAX_LUMIERES} lampes : c'est le plafond — supprimez-en une d'abord.`,
          )
          this.setTool({ kind: 'select' })
          return
        }
        // contre la paroi la plus proche du clic, dos au mur ; sans paroi à
        // portée, là où l'on a cliqué, tournée vers le bas — glisser la tourne
        const face = paroiLaPlusProche(this.level.boxes, this.level.bounds, w.x, w.y)
        this.level.lumieres.push(
          face
            ? lampeAdossee(face, false)
            : { x: this.snapped(w.x), y: this.snapped(w.y), direction: 270 },
        )
        const index = this.level.lumieres.length - 1
        this.sel = { kind: 'lumiere', index }
        this.drag = { mode: 'viseLampe', index, pose: true, depuis: { sx, sy } }
        this.draw()
        return
      }
      if (this.tool.kind === 'laser') {
        if (!this.level.lasers) this.level.lasers = []
        this.level.lasers.push({
          x: this.snapped(w.x),
          y: this.snapped(w.y),
          angle: 0,
        })
        const index = this.level.lasers.length - 1
        this.sel = { kind: 'laser', index }
        this.drag = { mode: 'aim', index } // glisser pour orienter le fût
        this.draw()
        return
      }
      if (this.tool.kind === 'puits') {
        if (!this.level.puits) this.level.puits = []
        this.level.puits.push({ x: this.snapped(w.x), y: this.snapped(w.y) })
        const index = this.level.puits.length - 1
        this.sel = { kind: 'puits', index }
        this.drag = { mode: 'rayon', index } // glisser pour régler le rayon du cœur
        this.draw()
        return
      }
      if (this.tool.kind === 'mire') {
        if (!this.level.mires) this.level.mires = []
        this.level.mires.push({ x: this.snapped(w.x), y: this.snapped(w.y), r: MIRE_R_DEFAUT, points: MIRE_POINTS_DEFAUT })
        const index = this.level.mires.length - 1
        this.sel = { kind: 'mire', index }
        this.drag = { mode: 'rayonMire', index } // glisser pour régler le rayon
        this.draw()
        return
      }
      if (this.tool.kind === 'coupelle') {
        if (!this.level.coupelles) this.level.coupelles = []
        // le canal : le premier qu'aucune pastille ni coupelle ne porte —
        // une coupelle neuve n'ouvre pas par accident la porte d'une autre
        const pris = new Set<number>()
        for (let i = 0; i < (this.level.cibles ?? []).length; i++) pris.add(canalDeCible(this.level.cibles!, i))
        for (const k of this.level.coupelles) pris.add(k.canal)
        let canal = 1
        while (pris.has(canal)) canal++
        this.level.coupelles.push({ x: this.snapped(w.x), y: this.snapped(w.y), r: COUPELLE_R_DEFAUT, seuil: COUPELLE_SEUIL_DEFAUT, canal })
        const index = this.level.coupelles.length - 1
        this.sel = { kind: 'coupelle', index }
        this.drag = { mode: 'rayonCoupelle', index } // glisser pour régler la bouche
        this.draw()
        return
      }
      if (this.tool.kind === 'rail') {
        // UN RAIL NE SE SOUDE PLUS À SON VOISIN. Auparavant, presser près
        // de l'extrémité de N'IMPORTE QUEL rail prolongeait ce rail : deux
        // tracés posés bout à bout ne faisaient plus qu'une polyligne,
        // qu'on ne pouvait plus régler qu'en bloc (plainte du 06/09).
        //
        // Désormais on ne PROLONGE que le rail SÉLECTIONNÉ — celui qu'on
        // vient de tracer, donc le chaînage naturel du tracé en cours.
        // Sur l'extrémité d'un autre rail, un NOUVEAU rail commence, dont
        // le premier point s'ACCROCHE exactement à ce nœud : la jonction
        // est au pixel près, et les deux rails restent deux objets.
        if (!this.level.rails) this.level.rails = []
        const rails = this.level.rails
        const tol = Math.max(16, (this.prise + 10) / this.zoom)
        let index = -1
        let point = -1
        const encours =
          this.sel?.kind === 'rail' ? (rails[this.sel.index] ?? null) : null
        if (encours && this.sel?.kind === 'rail') {
          const pts = encours.points
          const fin = pts[pts.length - 1]
          if (Math.hypot(fin.x - w.x, fin.y - w.y) < tol) {
            pts.push({ x: this.snapped(w.x), y: this.snapped(w.y) })
            index = this.sel.index
            point = pts.length - 1
          } else if (Math.hypot(pts[0].x - w.x, pts[0].y - w.y) < tol) {
            pts.unshift({ x: this.snapped(w.x), y: this.snapped(w.y) })
            index = this.sel.index
            point = 0
          }
        }
        if (index < 0) {
          // l'accroche suit la case ALIGNEMENT et se suspend à Alt, comme
          // partout ailleurs : sans quoi on ne pouvait plus poser le départ
          // d'un rail PRÈS d'un nœud existant sans lui sauter dessus
          const jonction =
            this.alignAuto && !e.altKey
              ? accrocheRail(rails, w.x, w.y, tol)
              : null
          const depart = jonction ?? {
            x: this.snapped(w.x),
            y: this.snapped(w.y),
          }
          rails.push({
            points: [
              { x: depart.x, y: depart.y },
              { x: this.snapped(w.x), y: this.snapped(w.y) },
            ],
          })
          index = rails.length - 1
          point = 1
          if (jonction) {
            this.status(
              'Nouveau rail accroché au bout du voisin — deux rails distincts, chacun réglable (Alt : sans accroche).',
            )
          }
        }
        this.sel = { kind: 'rail', index }
        this.viseNoeud(index, point)
        this.drag = { mode: 'railpt', index, point, trace: true }
        this.draw()
        return
      }
      if (this.tool.kind === 'label') {
        const text = prompt(
          'Texte de l’étiquette (elle sera peinte dans le décor) :',
          'PAROI',
        )
        if (text && text.trim()) {
          this.level.labels.push({
            x: this.snapped(w.x),
            y: this.snapped(w.y),
            text: text.trim().toUpperCase().slice(0, 40),
            tone: 'mur',
          })
          this.sel = { kind: 'label', index: this.level.labels.length - 1 }
        }
        this.setTool({ kind: 'select' })
        this.commit('Étiquette posée.')
        return
      }
      if (this.tool.kind === 'pinceau' && this.pinceauSymetrie !== 'non') {
        // l'AXE se prend partout quand « Placer l'axe » est enfoncé, sinon
        // par sa ligne pointillée (à quelques pixels près) — avant tout
        // geste : un trait qui commencerait sur l'axe ne le lâcherait pas
        const prise = this.axeEnMain
          ? priseDuMode(this.pinceauSymetrie)
          : priseAxeSous(
              this.pinceauSymetrie,
              centreSymetrie(this.level.bounds, this.axeSymetrie),
              w,
              Math.max(8, this.prise * 0.6) / this.zoom,
            )
        if (prise) {
          this.arcAttente = null
          this.drag = { mode: 'axe', prise }
          if (this.axeEnMain) this.amenerAxe(prise, w)
          this.canvas.style.cursor = prise === 'x' ? 'ew-resize' : prise === 'y' ? 'ns-resize' : 'move'
          this.draw()
          return
        }
      }
      if (this.tool.kind === 'pinceau' && this.pinceauGeste === 'remplir') {
        this.remplirZone(w)
        return
      }
      if (this.tool.kind === 'pinceau' && this.pinceauGeste === 'arc3') {
        if (this.arcAttente) {
          // le troisième point : l'arc passe par lui
          const { a, b } = this.arcAttente
          this.arcAttente = null
          this.poseArc3(a, b, w)
          return
        }
        const a = e.altKey ? null : accroche(w, this.level.boxes, this.rayonAccroche())
        const p = a ? { x: a.x, y: a.y } : { x: w.x, y: w.y }
        this.drag = { mode: 'arc3', a: p, b: { ...p } }
        this.draw()
        return
      }
      if (this.pinceauEnMain()) {
        // le pinceau de parois commence COLLÉ à la paroi visée (Alt : libre)
        if (this.tool.kind === 'pinceau') {
          this.pinceauDebut = e.altKey ? null : accroche(w, this.level.boxes, this.rayonAccroche())
          this.pinceauAimant = null
          this.pinceauParti = false
        }
        const p0 = this.tool.kind === 'pinceau' && this.pinceauDebut ? this.pinceauDebut : w
        this.drag = { mode: 'pinceau', pts: [{ x: p0.x, y: p0.y }] }
        this.draw()
        return
      }
      const x = this.snapped(w.x)
      const y = this.snapped(w.y)
      this.drag = { mode: 'create', x0: x, y0: y, x1: x, y1: y }
    })

    c.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') this.tapDoigts.bouge(e.pointerId, e.clientX, e.clientY)
      const rect = c.getBoundingClientRect()
      const sx = e.clientX - rect.left
      const sy = e.clientY - rect.top
      const w = this.toWorld(sx, sy)
      this.showCoords(w.x, w.y)
      // souris et stylet pointent : on colle sous eux ; le doigt, non
      if (e.pointerType !== 'touch') this.souris = { x: w.x, y: w.y }
      // le doigt bouge : ce n'est plus un appui long
      if (
        this.appuiLong &&
        Math.hypot(sx - this.appuiLong.sx, sy - this.appuiLong.sy) > 8
      )
        this.annuleAppuiLong()

      const doigt = this.doigts.get(e.pointerId)
      if (doigt) {
        doigt.x = e.clientX
        doigt.y = e.clientY
      }
      if (this.pinceEcart !== null) {
        // Deux doigts : l'écart zoome (ancré au centre du pincement — la
        // carte reste collée aux doigts), le centre déplace la vue.
        const d = this.ecartDoigts()
        const ctr = this.centreDoigts()
        if (d !== null && ctr !== null && this.pinceEcart > 1e-3) {
          const avant = this.toWorld(ctr.x - rect.left, ctr.y - rect.top)
          this.zoom = zoomBorne(this.zoom, d / this.pinceEcart)
          const apres = this.toWorld(ctr.x - rect.left, ctr.y - rect.top)
          this.camX += avant.x - apres.x
          this.camY += avant.y - apres.y
          this.pinceEcart = d
        }
        if (ctr !== null && this.pinceCentre !== null) {
          this.camX -= (ctr.x - this.pinceCentre.x) / this.zoom
          this.camY += (ctr.y - this.pinceCentre.y) / this.zoom
        }
        this.pinceCentre = ctr
        this.draw()
        return
      }

      if (!this.drag && this.redimCuve) {
        const code = poigneeCuveSous(
          this.level.bounds,
          sx,
          sy,
          (x, y) => this.toScreen(x, y),
          Math.max(this.prise, 14),
        )
        c.style.cursor = code ? LevelEditor.curseurPoignee(code) : 'grab'
        this.cacheBulle()
        return
      }
      if (!this.drag) {
        c.style.cursor =
          this.tool.kind !== 'select'
            ? 'crosshair'
            : this.sel?.kind === 'box' && this.hitRotateHandle(sx, sy)
              ? 'grab'
              : // une poignée de nœud sous le pointeur : elle se tire
                this.sel?.kind === 'rail' && this.hitRailNoeud(sx, sy) !== null
                ? 'grab'
                : LevelEditor.curseurPoignee(this.hitHandle(sx, sy))
        // la bulle savante n'existe qu'en mode Sélection, souris posée
        if (this.tool.kind === 'select' && this.pointeur === 'mouse')
          this.majBulle(e.clientX, e.clientY, w.x, w.y)
        else this.cacheBulle()
        // au-dessus de l'axe de la symétrie : il se prend, le curseur le dit
        if (this.tool.kind === 'pinceau' && this.pinceauSymetrie !== 'non') {
          const prise = this.axeEnMain
            ? priseDuMode(this.pinceauSymetrie)
            : priseAxeSous(
                this.pinceauSymetrie,
                centreSymetrie(this.level.bounds, this.axeSymetrie),
                w,
                Math.max(8, this.prise * 0.6) / this.zoom,
              )
          if (prise) c.style.cursor = prise === 'x' ? 'ew-resize' : prise === 'y' ? 'ns-resize' : 'move'
        }
        // la pointe du pinceau suit la souris
        if (this.pinceauEnMain()) {
          // au repos, l'anneau annonce où le trait COMMENCERA collé
          if (this.tool.kind === 'pinceau')
            this.pinceauAimant = e.altKey ? null : accroche(w, this.level.boxes, this.rayonAccroche())
          this.draw()
        }
        return
      }
      this.cacheBulle()
      const d = this.drag
      if (d.mode === 'cuve') {
        const n = tireCuve(d.depart, d.code, w.x - d.ox, w.y - d.oy, (v) => this.snapped(v))
        Object.assign(this.level.bounds, n)
        this.majChampsCuve()
        this.draw()
        return
      }
      if (d.mode === 'rotate') {
        const b = this.level.boxes[d.index]
        if (b) {
          const cx = (b.minX + b.maxX) / 2
          const cy = (b.minY + b.maxY) / 2
          // le bras de la poignée pointe vers +90° quand l'angle est nul
          let a = (Math.atan2(w.y - cy, w.x - cx) * 180) / Math.PI - 90
          a = ((a + 540) % 360) - 180 // ramené dans (-180, 180]
          // aimanté aux 15° — Alt pour l'angle libre (au degré près)
          const cran = e.altKey ? 1 : 15
          let ang = Math.round(a / cran) * cran
          // l'aimant d'ANGLE : à moins de 4° de l'angle d'une autre paroi
          // oblique, on adopte le sien — deux obliques de concert
          if (!e.altKey) {
            let bestA = 4
            this.level.boxes.forEach((autre, i) => {
              if (i === d.index) return
              const aa = autre.angle ?? 0
              if (!aa) return
              const dA = Math.abs(a - aa)
              if (dA < bestA) {
                bestA = dA
                ang = aa
              }
            })
          }
          if (ang) b.angle = ang
          else delete b.angle
        }
        this.draw()
        return
      }
      if (d.mode === 'pan') {
        this.camX = d.camX - (sx - d.sx) / this.zoom
        this.camY = d.camY + (sy - d.sy) / this.zoom
      } else if (d.mode === 'create') {
        d.x1 = this.snapped(w.x)
        d.y1 = this.snapped(w.y)
      } else if (d.mode === 'axe') {
        this.amenerAxe(d.prise, w)
      } else if (d.mode === 'arc3') {
        // le second bout de l'arc, collé lui aussi
        this.pinceauAimant = e.altKey ? null : accroche(w, this.level.boxes, this.rayonAccroche())
        d.b = this.pinceauAimant ? { x: this.pinceauAimant.x, y: this.pinceauAimant.y } : { x: w.x, y: w.y }
      } else if (d.mode === 'pinceau') {
        // un point par pixel d'écran parcouru suffit : le trait est lissé
        // au relâcher (zonesPinceau)
        const der = d.pts[d.pts.length - 1]
        if (Math.hypot(w.x - der.x, w.y - der.y) * this.zoom >= 2) d.pts.push({ x: w.x, y: w.y })
        if (this.tool.kind === 'pinceau') {
          // le début ne devient une cible qu'une fois qu'on s'en est éloigné :
          // sans quoi le trait s'y recollait dès le premier pixel
          const r = this.rayonAccroche()
          const p0 = d.pts[0]
          if (Math.hypot(w.x - p0.x, w.y - p0.y) > 2 * r) this.pinceauParti = true
          this.pinceauAimant = e.altKey
            ? null
            : accroche(w, this.level.boxes, r, this.pinceauParti && d.pts.length > 3 ? p0 : null)
        }
      } else if (d.mode === 'lasso') {
        // libre, sans aimant : on entoure, on ne pose rien
        d.x1 = w.x
        d.y1 = w.y
      } else if (d.mode === 'aim') {
        const l = (this.level.lasers ?? [])[d.index]
        if (l) {
          const a = (Math.atan2(w.y - l.y, w.x - l.x) * 180) / Math.PI
          l.angle = Math.round(((a % 360) + 360) % 360)
        }
      } else if (d.mode === 'viseLampe') {
        const l = (this.level.lumieres ?? [])[d.index]
        // sous 8 px du point de départ, c'est encore un clic : l'applique
        // garde la direction que sa paroi lui a donnée
        if (l && Math.hypot(sx - d.depuis.sx, sy - d.depuis.sy) > 8) {
          d.depuis = { sx: -1e6, sy: -1e6 }
          // aimantée aux 15° — Alt : au degré près
          l.direction = directionVisee(l, w.x, w.y, e.altKey ? 1 : 15)
        }
      } else if (d.mode === 'rayon') {
        const pu = (this.level.puits ?? [])[d.index]
        if (pu) {
          const r = Math.min(1200, Math.round(Math.hypot(w.x - pu.x, w.y - pu.y) / 10) * 10)
          // les bornes de la fiche (40…1200) ; un glisser trop court, ou qui
          // tombe sur le défaut, laisse la clé absente — la règle de la fiche
          if (r >= 40 && r !== PUITS_RAYON_DEFAUT) pu.rayon = r
          else delete pu.rayon
        }
      } else if (d.mode === 'rayonMire') {
        const m = (this.level.mires ?? [])[d.index]
        if (m) {
          const r = Math.round(Math.hypot(w.x - m.x, w.y - m.y) / 5) * 5
          if (r >= 20) m.r = Math.min(600, r) // un glisser trop court laisse le défaut
        }
      } else if (d.mode === 'rayonCoupelle') {
        const k = (this.level.coupelles ?? [])[d.index]
        if (k) {
          const r = Math.round(Math.hypot(w.x - k.x, w.y - k.y) / 5) * 5
          if (r >= 20) k.r = Math.min(400, r) // un glisser trop court laisse le défaut
        }
      } else if (d.mode === 'railpt') {
        const r = (this.level.rails ?? [])[d.index]
        const p = r?.points[d.point]
        if (p) {
          // le nœud tiré se COLLE au nœud voisin qu'il approche : deux
          // rails se raccordent au pixel près sans viser à la main. Le
          // point tiré et ses voisins de tracé sont hors jeu (il se
          // collerait à lui-même). Alt suspend l'accroche, comme ailleurs.
          const acc =
            this.alignAuto && !e.altKey
              ? accrocheRail(
                  this.level.rails ?? [],
                  w.x,
                  w.y,
                  this.priseMonde,
                  [
                    { rail: d.index, noeud: d.point },
                    { rail: d.index, noeud: d.point - 1 },
                    { rail: d.index, noeud: d.point + 1 },
                  ],
                )
              : null
          this.railAccroche = acc
          p.x = acc ? acc.x : this.snapped(w.x)
          p.y = acc ? acc.y : this.snapped(w.y)
        }
      } else if (d.mode === 'multimove') {
        // délta aimanté à la grille, appliqué en incrément : pas de dérive
        const ddx = this.snapped(w.x - d.ox)
        const ddy = this.snapped(w.y - d.oy)
        for (const m of this.multi)
          this.moveSelBy(m, ddx - d.prevDx, ddy - d.prevDy)
        d.prevDx = ddx
        d.prevDy = ddy
        // repères visuels sur les bords du groupe (sans magnétisme : le
        // groupe suit la grille, les pointillés montrent les alignements)
        let bb: Rect | null = null
        for (const m of this.multi) {
          const r = this.boundsOf(m)
          if (!r) continue
          bb = bb
            ? {
                minX: Math.min(bb.minX, r.minX),
                minY: Math.min(bb.minY, r.minY),
                maxX: Math.max(bb.maxX, r.maxX),
                maxY: Math.max(bb.maxY, r.maxY),
              }
            : { ...r }
        }
        if (bb) {
          this.guides =
            this.alignAuto && !e.altKey ? this.aimant(bb).guides : []
          this.ecarts = [] // le groupe montre les traits, pas les mesures
        }
      } else if (d.mode === 'move') {
        if (this.sel?.kind === 'rail' && d.pts) {
          const r = (this.level.rails ?? [])[this.sel.index]
          // L'AIMANT PORTE SUR L'ÉCART, PAS SUR CHAQUE POINT. Arrondir les
          // points un à un ré-alignait TOUT le tracé sur la grille au
          // premier pixel de glissement : les longueurs réglées au chiffre
          // près et les jonctions accrochées se perdaient en déplaçant
          // simplement le rail. Le groupe (multimove) fait déjà ainsi.
          const dxw = this.snapped(w.x - d.ox)
          const dyw = this.snapped(w.y - d.oy)
          if (r) {
            for (let k = 0; k < r.points.length; k++) {
              r.points[k].x = d.pts[k].x + dxw
              r.points[k].y = d.pts[k].y + dyw
            }
          }
        } else if (this.sel?.kind === 'laser') {
          const l = (this.level.lasers ?? [])[this.sel.index]
          l.x = this.snapped(w.x - d.ox)
          l.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'lumiere') {
          const l = (this.level.lumieres ?? [])[this.sel.index]
          l.x = this.snapped(w.x - d.ox)
          l.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'cible') {
          const t = (this.level.cibles ?? [])[this.sel.index]
          t.x = this.snapped(w.x - d.ox)
          t.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'puits') {
          const pu = (this.level.puits ?? [])[this.sel.index]
          pu.x = this.snapped(w.x - d.ox)
          pu.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'mire') {
          const m = (this.level.mires ?? [])[this.sel.index]
          m.x = this.snapped(w.x - d.ox)
          m.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'coupelle') {
          const k = (this.level.coupelles ?? [])[this.sel.index]
          k.x = this.snapped(w.x - d.ox)
          k.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'condensat') {
          const c = (this.level.condensats ?? [])[this.sel.index]
          c.x = this.snapped(w.x - d.ox)
          c.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'fiole') {
          const f = this.level.fiole!
          f.x = this.snapped(w.x - d.ox)
          f.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'marchand') {
          const m = this.level.marchand!
          m.x = this.snapped(w.x - d.ox)
          m.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'eclat') {
          const e = (this.level.eclats ?? [])[this.sel.index]
          e.x = this.snapped(w.x - d.ox)
          e.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'spawn') {
          this.level.spawn.x = this.snapped(w.x - d.ox)
          this.level.spawn.y = this.snapped(w.y - d.oy)
        } else if (this.sel?.kind === 'label') {
          const l = this.level.labels[this.sel.index]
          l.x = this.snapped(w.x - d.ox)
          l.y = this.snapped(w.y - d.oy)
        } else {
          const nx = this.snapped(w.x - d.ox)
          const ny = this.snapped(w.y - d.oy)
          const libre = {
            minX: nx,
            minY: ny,
            maxX: nx + (d.start.maxX - d.start.minX),
            maxY: ny + (d.start.maxY - d.start.minY),
          }
          // les guides magnétiques priment sur la grille : l'alignement
          // exact avec un autre élément se propose en pointillé — sauf si
          // l'aide est coupée (case ALIGNEMENT) ou mise en pause (Alt) :
          // la pièce se pose alors exactement où on la lâche
          if (this.alignAuto && !e.altKey) {
            const colle = this.aimant(libre)
            this.guides = colle.guides
            this.applyRect(colle.rect)
          } else {
            this.guides = []
            this.ecarts = []
            this.applyRect(libre)
          }
        }
      } else if (d.mode === 'resize') {
        if (d.pivot) {
          // Élément OBLIQUE (paroi, cachette, coque) : le pointeur et le
          // pivot se projettent sur les axes locaux — la poignée opposée
          // reste clouée au monde, l'élément s'étire dans son propre repère
          // (pas d'aimantation à la grille : elle est droite, lui ne l'est
          // pas). Un coin tire les deux axes ; un côté n'en tire qu'un,
          // l'épaisseur reste (oblique.ts). applyRect pose le rectangle
          // selon la sorte — une coque garde sa garde d'intérieur.
          const r = redimensionneOblique(
            d.pivot,
            d.pivot.angle,
            w,
            d.pivot.poignee,
            { w: d.start.maxX - d.start.minX, h: d.start.maxY - d.start.minY },
            Math.max(4, this.grid),
          )
          this.applyRect(r)
        } else {
          // le bord tiré s'aimante lui aussi (bords, centres, salle) —
          // même langage qu'au déplacement, la grille en repli
          const r = { ...d.start }
          this.guides = []
          this.ecarts = []
          const colle = (v: number, axe: 'v' | 'h'): number => {
            const TH = 8 / this.zoom
            let best = TH
            let pos = this.snapped(v)
            let gd: number | null = null
            for (const t of [
              ...this.ciblesAimant(),
              { ...this.level.bounds },
            ]) {
              const cs =
                axe === 'v'
                  ? [t.minX, t.maxX, (t.minX + t.maxX) / 2]
                  : [t.minY, t.maxY, (t.minY + t.maxY) / 2]
              for (const c of cs) {
                const dd = Math.abs(c - v)
                if (dd < best) {
                  best = dd
                  pos = c
                  gd = c
                }
              }
            }
            if (gd !== null) this.guides.push({ axe, pos: gd })
            return pos
          }
          if (d.edge.includes('W')) r.minX = colle(w.x, 'v')
          if (d.edge.includes('E')) r.maxX = colle(w.x, 'v')
          if (d.edge.includes('N')) r.maxY = colle(w.y, 'h')
          if (d.edge.includes('S')) r.minY = colle(w.y, 'h')
          this.applyRect(r)
        }
      }
      this.draw()
    })

    const doigtParti = (e: PointerEvent): void => {
      this.annuleAppuiLong() // relâché avant 480 ms : simple clic
      // le halo d'accroche s'efface ICI : le relâcher n'est pas le seul
      // moyen de finir un geste — un pincement qui s'invite ou une
      // annulation du pointeur le laissaient peint à sa dernière position
      this.railAccroche = null
      this.doigts.delete(e.pointerId)
      if (this.doigts.size < 2) {
        this.pinceEcart = null
        this.pinceCentre = null
      }
    }
    c.addEventListener('pointercancel', (e) => {
      this.tapDoigts.annule(e.pointerId)
      doigtParti(e)
    })
    c.addEventListener('pointerleave', (e) => {
      if (
        e.relatedTarget instanceof Node &&
        this.bulle.contains(e.relatedTarget)
      )
        return // la souris va cliquer le ✎ : la bulle reste
      this.cacheBulle()
      this.souris = null
      // la pointe du pinceau quitte la salle avec la souris
      if (this.pinceauEnMain() && !this.drag) {
        this.pinceauAimant = null
        this.draw()
      }
    })
    c.addEventListener('pointerup', (e) => {
      const pincait = this.pinceEcart !== null
      doigtParti(e)
      // le dernier doigt d'un tap à deux ou trois doigts : annuler, rétablir
      const tap = e.pointerType === 'touch' ? this.tapDoigts.leve(e.pointerId, e.timeStamp) : null
      if (tap) {
        this.drag = null
        this.guides = []
        this.gesteTap(tap)
        return
      }
      if (pincait) return // le pincement ne pose ni ne déplace rien
      const d = this.drag
      this.drag = null
      this.guides = []
      this.ecarts = []
      this.railAccroche = null
      if (!d) return
      if (d.mode === 'cuve') {
        const b = this.level.bounds
        if (b.minX === d.depart.minX && b.maxX === d.depart.maxX && b.minY === d.depart.minY && b.maxY === d.depart.maxY) {
          this.draw()
          return
        }
        this.commit(this.messageCuve())
        return
      }
      if (d.mode === 'aim') {
        this.setTool({ kind: 'select' })
        this.commit(
          'Émetteur posé — glissez depuis lui pour réorienter, ou réglez l’angle à droite.',
        )
        return
      }
      if (d.mode === 'viseLampe') {
        const l = (this.level.lumieres ?? [])[d.index]
        if (d.pose) this.setTool({ kind: 'select' })
        this.commit(
          d.pose
            ? this.joueur
              ? 'Applique posée, dos à la paroi la plus proche — tirez sa poignée pour la tourner, le faisceau se règle à droite.'
              : 'Applique posée, dos à la paroi la plus proche — tirez sa poignée pour la tourner, ouverture et portée à droite.'
            : `Lampe tournée vers ${l?.direction ?? 0}° — aimantée aux 15° (Alt : au degré près).`,
        )
        return
      }
      if (d.mode === 'rayon') {
        this.setTool({ kind: 'select' })
        this.commit('Puits posé — force, rayon et portée à droite. Les orbites vivent DANS le cœur ; la lisière déchire.')
        return
      }
      if (d.mode === 'rotate') {
        const b = this.level.boxes[d.index]
        this.commit(
          b?.angle
            ? `Boîte tournée à ${b.angle}° — aimantée aux 15° (Alt : au degré près).`
            : 'Boîte remise droite (0°).',
        )
        return
      }
      if (d.mode === 'railpt') {
        const r = (this.level.rails ?? [])[d.index]
        if (r && d.trace) {
          const p = r.points[d.point]
          const voisin = r.points[d.point - 1] ?? r.points[d.point + 1]
          // un tronçon quasi nul ne compte pas : on retire le point posé.
          // Seulement à la POSE : un coude qu'on reprend reste où on le
          // laisse, même collé à son voisin (c'est parfois voulu).
          if (
            voisin &&
            Math.hypot(p.x - voisin.x, p.y - voisin.y) < this.grid
          ) {
            r.points.splice(d.point, 1)
            if (r.points.length < 2) {
              this.level.rails!.splice(d.index, 1)
              this.sel = null
              this.commit(
                'Trop court : glissez pour tracer le tronçon de rail.',
              )
              return
            }
          }
        }
        if (!d.trace) {
          // un coude repris : on annonce la longueur obtenue — c'est la
          // mesure qu'on cherchait en tirant
          const amont = d.point > 0 ? longueurTroncon(r?.points ?? [], d.point - 1) : 0
          const aval = longueurTroncon(r?.points ?? [], d.point)
          this.commit(
            `Point ${d.point + 1} déplacé — tronçons ${amont ? Math.round(amont) : '—'} / ${
              aval ? Math.round(aval) : '—'
            } (le reste du rail n'a pas bougé).`,
          )
          return
        }
        // l'outil reste actif : reposez sur l'extrémité du rail EN COURS
        // pour le prolonger — sur celle d'un autre, un rail neuf s'accroche
        this.commit(
          'Rail tracé — les chevrons donnent le SENS de l’arc. Reposez sur une extrémité de CE rail pour le prolonger, Échap pour finir.',
        )
        return
      }
      if (d.mode === 'lasso') {
        this.finLasso(d)
        return
      }
      if (d.mode === 'axe') {
        this.canvas.style.cursor = 'crosshair'
        this.status(this.messageAxe())
        this.draw()
        return
      }
      if (d.mode === 'arc3') {
        this.pinceauAimant = null
        if (Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y) < Math.max(8, this.pinceauTaille)) {
          this.status('Arc : glissez d’un bout à l’autre, puis touchez le point par où il passe.')
          this.draw()
          return
        }
        this.arcAttente = { a: d.a, b: d.b }
        this.status('Arc : touchez maintenant le point par où il passe (Échap annule).')
        this.draw()
        return
      }
      if (d.mode === 'pinceau') {
        if (this.tool.kind === 'pinceau') {
          this.peindre(d.pts, { force: this.pinceauForce, debut: this.pinceauDebut, fin: this.pinceauAimant })
          this.pinceauDebut = null
          this.pinceauAimant = null
        }
        else this.gommeZones(zonesPinceau(d.pts, this.gommeTaille, angleGomme(this.gommeAngle)))
        this.draw()
        return
      }
      if (d.mode === 'create') {
        // la GOMME INCLINÉE : le glisser trace deux coins opposés d'un
        // rectangle tourné — pas de bornage à la cuve (hors cuve, il n'y a
        // rien à gommer)
        if (this.tool.kind === 'gomme' && angleGomme(this.gommeAngle) !== 0) {
          const z = zoneDuTrace(d.x0, d.y0, d.x1, d.y1, angleGomme(this.gommeAngle))
          if (z.hx * 2 < this.grid || z.hy * 2 < this.grid) {
            this.commit('Trop petit : glissez pour tracer la zone à gommer.')
            return
          }
          this.gomme(z)
          return
        }
        const minX = Math.min(d.x0, d.x1)
        const maxX = Math.max(d.x0, d.x1)
        const minY = Math.min(d.y0, d.y1)
        const maxY = Math.max(d.y0, d.y1)
        if (maxX - minX < this.grid || maxY - minY < this.grid) {
          this.commit('Trop petit : glissez pour tracer un rectangle.')
          return
        }
        this.createAt({ minX, minY, maxX, maxY })
        return
      }
      this.commit('')
    })

    // iPad : Safari IGNORE « user-scalable=no » depuis iOS 10 — le
    // pincement zoomait la PAGE (interface comprise) au lieu de la carte.
    // Ses événements de geste propriétaires sont donc étouffés sur la
    // scène : le pincement appartient à la carte, et à elle seule.
    const scene = c.parentElement
    for (const nom of ['gesturestart', 'gesturechange', 'gestureend']) {
      c.addEventListener(nom, (e) => e.preventDefault())
      scene?.addEventListener(nom, (e) => e.preventDefault())
    }

    c.addEventListener(
      'wheel',
      (e) => {
        this.cacheBulle()
        e.preventDefault()
        const rect = c.getBoundingClientRect()
        const before = this.toWorld(e.clientX - rect.left, e.clientY - rect.top)
        // Molette NORMALISÉE : pixels (mode 0), lignes (1, Firefox), pages
        // (2) — puis bornée. Un cran standard (±100 px) = un pas de ×1.12 ;
        // les molettes haute résolution (rafales de petits deltas) et les
        // molettes libres (gros deltas) convergent vers la même vitesse —
        // avant, chaque événement valait UN cran plein, quel que soit son
        // delta : certaines souris zoomaient d'un extrême à l'autre.
        const brut =
          e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 400 : 1)
        if (brut === 0) return
        const pas = Math.max(-3, Math.min(3, brut / 100))
        this.zoom = zoomBorne(this.zoom, Math.pow(1.12, -pas))
        const after = this.toWorld(e.clientX - rect.left, e.clientY - rect.top)
        this.camX += before.x - after.x
        this.camY += before.y - after.y
        this.draw()
      },
      { passive: false },
    )

    window.addEventListener('keydown', (e) => {
      if (!this.host.classList.contains('visible')) return
      const t = e.target as HTMLElement | null
      // dans un champ, le Ctrl+Z natif du champ garde la main
      if (
        t &&
        (t.tagName === 'INPUT' ||
          t.tagName === 'TEXTAREA' ||
          t.tagName === 'SELECT')
      )
        return
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault()
        if (e.shiftKey) this.redo()
        else this.undo()
        return
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault()
        this.redo()
        return
      }
      if ((e.ctrlKey || e.metaKey) && 'cxvCXV'.includes(e.key)) {
        // une touche tenue se répète : trente collages en une seconde —
        // un seul par pression
        if (e.repeat) return
        const k = e.key.toLowerCase()
        if (k === 'v') {
          if (!this.pressePapier) return
          e.preventDefault()
          this.coller()
          return
        }
        // sans sélection d'élément, ou avec du TEXTE sélectionné dans la
        // page, on laisse le raccourci au navigateur : c'est ce texte que
        // l'on veut copier
        if (this.sel === null && this.multi.length === 0) return
        if (window.getSelection()?.isCollapsed === false) return
        e.preventDefault()
        if (k === 'c') this.copier()
        else this.couper()
        return
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        this.deleteSel()
      } else if (e.key === 'Escape' && this.redimCuve) {
        this.basculeRedim(false)
      } else if (e.key === 'Escape' && this.axeEnMain) {
        this.basculeAxe(false)
      } else if (e.key === 'Escape') {
        // un arc à moitié posé : Échap n'annule que lui
        if (this.arcAttente) {
          this.arcAttente = null
          this.status('Arc annulé.')
          this.draw()
          return
        }
        if (this.cutWinner !== null) {
          this.cutWinner = null
          this.status('Superposition annulée.')
        }
        this.sel = null
        this.multi = []
        this.setTool({ kind: 'select' })
        this.draw()
      } else if (e.key === 'd' || e.key === 'D') {
        this.duplicateSel()
      }
    })

    window.addEventListener('resize', () => {
      if (this.host.classList.contains('visible')) this.draw()
    })
  }

  /** Ramène un rectangle dans la cuve : on ne construit pas dans le vide. */
  private clampToBounds(r: Rect): Rect {
    const b = this.level.bounds
    return {
      minX: Math.max(b.minX, Math.min(r.minX, b.maxX)),
      minY: Math.max(b.minY, Math.min(r.minY, b.maxY)),
      maxX: Math.max(b.minX, Math.min(r.maxX, b.maxX)),
      maxY: Math.max(b.minY, Math.min(r.maxY, b.maxY)),
    }
  }

  // ——— La GOMME : effacer la matière dans la zone tracée —————————————
  // Le geste est celui d'un gommage : on trace une zone, tout ce qui s'y
  // trouve disparaît. La zone est un rectangle, droit ou INCLINÉ (réglage
  // « Inclinaison » de la gomme). Une paroi ou un coin à cheval est ROGNÉ
  // (le reste survit en morceaux : rectangles, et coins là où la coupe est
  // oblique) ; un ARC circulaire est coupé le long de sa courbe ; les formes
  // qui ne se découpent pas (disque, capsule…) partent entières quand la
  // zone couvre la moitié de leur matière, sinon elles sont épargnées et on
  // le dit. La géométrie vit dans gomme.ts.
  private gomme(z: ZoneGomme): void {
    if (z.hx * 2 < 2 || z.hy * 2 < 2) {
      this.status(
        "Gomme : tracez une zone (glissez) — tout ce qu'elle couvre est effacé.",
      )
      return
    }
    this.gommeZones([z])
  }

  /** Un geste de gomme : une zone (le rectangle tracé) ou plusieurs (les
   *  segments d'un trait de PINCEAU), appliquées d'un seul cran d'historique. */
  private gommeZones(zones: Zone[]): void {
    if (zones.length === 0) return
    const bilan = gommerPieces(this.level.boxes, zones)
    const restantes = bilan.restantes
    const effacees = bilan.effacees
    const rognees = bilan.rognees
    const formesEpargnees = bilan.epargnees
    // les ÉPONGES sont de la matière comme le reste : la gomme leur retire
    // les cellules couvertes (la grille se redit en morceaux calés sur la
    // même trame), et celles qui ne gardent plus rien disparaissent. Rien
    // n'est écrit avant le verdict : sans quoi un gommage « sans effet »
    // laissait quand même les éponges entamées, hors historique.
    const ep = gommerEponges(this.level.sponges, zones)
    const spRestantes = ep.restantes
    const epEffacees = ep.effacees
    const epRognees = ep.rognees
    // LES COQUES (chambres et couloirs) sont de la matière, elles aussi.
    // Une coque ne se ROGNE pas — un anneau de parois coupé en deux n'est
    // plus une coque — alors la gomme la prend entière dès que le geste est
    // franc : mordre ses murs ET atteindre son cœur, c'est-à-dire traverser
    // la pièce et ressortir. Une zone tracée DANS le vide d'une chambre ne
    // la concerne pas (c'est là qu'on gomme le mobilier) ; arrêtée avant le
    // cœur, la coque survit et on le dit (gommeStructure tranche). Sous un
    // trait de pinceau, un seul segment franc suffit.
    const structures = this.level.structures ?? []
    const stRestantes: StructureDef[] = []
    let stChambres = 0
    let stCouloirs = 0
    let stEpargnees = 0
    for (const st of structures) {
      let verdict: 'intacte' | 'effacee' | 'epargnee' = 'intacte'
      for (const z of zones) {
        const v = gommeStructure(
          st,
          structures,
          boiteZone(z),
          zoneEstDroite(z) ? undefined : { coins: coinsZone(z), dedans: (x, y) => dansZone(z, x, y) },
        )
        if (v === 'effacee') {
          verdict = 'effacee'
          break
        }
        if (v === 'epargnee') verdict = 'epargnee'
      }
      if (verdict === 'effacee') {
        if (st.type === STRUCT_COULOIR) stCouloirs++
        else stChambres++
        continue
      }
      if (verdict === 'epargnee') stEpargnees++
      stRestantes.push(st)
    }
    const stEffacees = stChambres + stCouloirs
    if (
      effacees === 0 &&
      rognees === 0 &&
      epEffacees === 0 &&
      epRognees === 0 &&
      stEffacees === 0
    ) {
      this.status(
        stEpargnees > 0
          ? `Gomme : ${stEpargnees} coque${stEpargnees > 1 ? 's' : ''} mordue${stEpargnees > 1 ? 's' : ''} sur un bord — une coque part d'un bloc ou pas du tout. Poussez la zone jusqu'à son cœur, ou sélectionnez-la et Suppr.`
          : formesEpargnees > 0
            ? `Gomme : ${formesEpargnees} forme${formesEpargnees > 1 ? 's' : ''} (disque, capsule…) à peine mordue${formesEpargnees > 1 ? 's' : ''} — elle${formesEpargnees > 1 ? 's' : ''} ne se découpe${formesEpargnees > 1 ? 'nt' : ''} pas : couvrez-en au moins la moitié pour l'effacer.`
            : 'Gomme : rien à effacer dans cette zone.',
      )
      return
    }
    if (stEffacees > 0) this.level.structures = stRestantes
    this.level.sponges = spRestantes
    this.level.boxes = restantes
    this.sel = null
    this.multi = []
    this.setTool({ kind: 'gomme' }) // la gomme RESTE en main : on gomme en série
    const bouts: string[] = []
    if (effacees > 0)
      bouts.push(
        `${effacees} surface${effacees > 1 ? 's' : ''} effacée${effacees > 1 ? 's' : ''}`,
      )
    if (rognees > 0) bouts.push(`${rognees} rognée${rognees > 1 ? 's' : ''}`)
    if (epEffacees > 0)
      bouts.push(
        `${epEffacees} éponge${epEffacees > 1 ? 's' : ''} effacée${epEffacees > 1 ? 's' : ''}`,
      )
    if (epRognees > 0)
      bouts.push(
        `${epRognees} éponge${epRognees > 1 ? 's' : ''} entamée${epRognees > 1 ? 's' : ''}`,
      )
    if (stChambres > 0)
      bouts.push(
        `${stChambres} chambre${stChambres > 1 ? 's' : ''} effacée${stChambres > 1 ? 's' : ''}`,
      )
    if (stCouloirs > 0)
      bouts.push(
        `${stCouloirs} couloir${stCouloirs > 1 ? 's' : ''} effacé${stCouloirs > 1 ? 's' : ''}`,
      )
    if (formesEpargnees > 0)
      bouts.push(
        `${formesEpargnees} forme${formesEpargnees > 1 ? 's' : ''} épargnée${formesEpargnees > 1 ? 's' : ''} (couvrez-en la moitié pour l'effacer)`,
      )
    if (stEpargnees > 0)
      bouts.push(
        `${stEpargnees} coque${stEpargnees > 1 ? 's' : ''} épargnée${stEpargnees > 1 ? 's' : ''} (mordue sur un bord : une coque part d'un bloc)`,
      )
    this.commit(`Gomme : ${bouts.join(', ')}.`)
  }

  private createAt(raw: Rect): void {
    const r = this.clampToBounds(raw)
    const t = this.tool
    if (t.kind === 'gomme') {
      this.gomme(zoneDroite(r))
      return
    }
    if (t.kind === 'box') {
      // une FORME éventuelle (disque, capsule, coin, arc) naît avec ses
      // défauts — orientation et paramètres se règlent dans le panneau
      this.level.boxes.push({
        ...r,
        material: t.material,
        ...(t.forme ? { forme: t.forme } : {}),
      })
      this.sel = { kind: 'box', index: this.level.boxes.length - 1 }
      const nom = t.forme
        ? `${FORME_NAMES[t.forme]} (${MATERIAL_NAMES[t.material]})`
        : MATERIAL_NAMES[t.material]
      this.commit(`${nom} posé(e). Le matériau se change dans le panneau.`)
    } else if (t.kind === 'sponge') {
      // des cellules qui pavent EXACTEMENT le rectangle tracé : l'éponge
      // tombe sur la grille comme le reste, au lieu de sauter par 24 u
      const sp: SpongeDef = {
        minX: r.minX,
        minY: r.minY,
        ...grilleEponge(r.maxX - r.minX, r.maxY - r.minY),
        capacityPerCell: 5,
      }
      this.level.sponges.push(sp)
      this.sel = { kind: 'sponge', index: this.level.sponges.length - 1 }
      this.commit('Éponge posée.')
    } else if (t.kind === 'zone') {
      if (!this.level.zones) this.level.zones = []
      this.level.zones.push({ ...r, force: t.force })
      this.sel = { kind: 'zone', index: this.level.zones.length - 1 }
      this.commit(`Zone « ${t.force} » posée.`)
    } else if (t.kind === 'cache') {
      if (!this.level.caches) this.level.caches = []
      this.level.caches.push({ ...r })
      this.sel = { kind: 'cache', index: this.level.caches.length - 1 }
      this.commit(
        'Cachette posée — voilée en jeu, révélée quand le corps y entre.',
      )
    } else if (t.kind === 'plot') {
      if (!this.level.plots) this.level.plots = []
      // l'article naît sur le premier du catalogue de sa monnaie — il se
      // change dans le panneau, le prix du barème s'applique par défaut
      const article =
        t.monnaie === 'memoire' ? ARTICLES_COMPTOIR[0].id : ETAL_ECONOMAT[0].id
      this.level.plots.push({ ...r, article, monnaie: t.monnaie })
      this.sel = { kind: 'plot', index: this.level.plots.length - 1 }
      this.commit(
        t.monnaie === 'memoire'
          ? 'Plot d’article (MÉMOIRE) posé — l’achat au contact provisionne la PROCHAINE descente. Article et prix à droite.'
          : 'Plot d’article (CONDENSAT) posé — l’achat au contact, effet immédiat. Article et prix à droite.',
      )
    } else if (t.kind === 'structure') {
      if (!this.level.structures) this.level.structures = []
      const st = structureNeuve(t.type, r)
      if (!structureViable(st)) {
        this.commit(
          'Trop petit pour une coque : il faut deux parois plus un passage.',
        )
        return
      }
      // le budget du moteur : on refuse de poser ce qui ne se dessinerait pas
      const apres =
        this.level.boxes.length +
        coutStructures([...this.level.structures, st])
      if (apres > MAX_BOXES - 1) {
        this.commit(
          `Budget dépassé : cette structure porterait le tableau à ${apres} blocs (${MAX_BOXES - 1} au plus).`,
        )
        return
      }
      this.level.structures.push(st)
      this.sel = { kind: 'structure', index: this.level.structures.length - 1 }
      this.commit(
        t.type === STRUCT_COULOIR
          ? 'COULOIR posé — un tube ouvert aux deux bouts. RECOUVREZ une autre structure d’au moins son épaisseur : la porte se perce toute seule.'
          : 'CHAMBRE posée — une coque vide. Le chanfrein (panneau de droite) la fait passer du rectangle à l’octogone, jusqu’au chanfrein maximal.',
      )
    } else if (t.kind === 'ancre') {
      if (!this.level.ancres) this.level.ancres = []
      // toute ancre naît STATION (le rôle le plus fréquent) sur la première
      // réparation du catalogue — le rôle se change dans le panneau
      this.level.ancres.push({
        ...r,
        role: 'station',
        id: REPARATIONS[0].id,
      })
      this.sel = { kind: 'ancre', index: this.level.ancres.length - 1 }
      this.commit(
        'ANCRE MÉTA posée — station de réparation par défaut. Le rôle (barrière d’aile, table de départ, secteur scellé, porte de cuve, sortie gardée) se choisit à droite.',
      )
    } else if (t.kind === 'pupitre') {
      if (!this.level.pupitres) this.level.pupitres = []
      // tout pupitre naît sur le PREMIER écran du catalogue (les records) —
      // l'écran se choisit ensuite dans le panneau
      this.level.pupitres.push({ ...r, ecran: PUPITRES[0].id })
      this.sel = { kind: 'pupitre', index: this.level.pupitres.length - 1 }
      this.commit(
        'PUPITRE posé — le contact du corps ouvrira LES RECORDS. L’écran (plan de la station, tableau des avaries, mémoires, codex, fioles, table de départ) se choisit à droite.',
      )
    } else if (t.kind === 'banc') {
      // un seul banc par tableau : retracer le déplace
      this.level.bancMemoires = { ...r }
      this.sel = { kind: 'banc' }
      this.commit(
        'BANC DES MÉMOIRES posé (un seul par tableau — retracer le déplace). En jeu, le contact du corps ouvre l’écran du cycle.',
      )
    } else if (t.kind === 'decal') {
      if (!this.level.decals) this.level.decals = []
      // le décalque se donne en CENTRE + taille : le rectangle tracé le dit
      this.level.decals.push({
        x: (r.minX + r.maxX) / 2,
        y: (r.minY + r.maxY) / 2,
        w: r.maxX - r.minX,
        h: r.maxY - r.minY,
        kind: t.sorte,
      })
      this.sel = { kind: 'decal', index: this.level.decals.length - 1 }
      this.commit(
        `Décor « ${DECAL_NOMS[t.sorte] ?? t.sorte} » posé — pur décalque : aucune physique, l'eau passe devant.`,
      )
    } else if (t.kind === 'chasse') {
      if (!this.level.chasses) this.level.chasses = []
      // la poussée part le long du grand côté — vers l'est ou vers le nord ;
      // le panneau règle le reste
      this.level.chasses.push({
        ...r,
        angle: r.maxX - r.minX >= r.maxY - r.minY ? 0 : 90,
      })
      this.sel = { kind: 'chasse', index: this.level.chasses.length - 1 }
      this.commit(
        'Chasse posée — PERMANENTE tant qu’elle n’a pas de canal. Direction, allure, canal et bouffée se règlent à droite.',
      )
    } else if (t.kind === 'porte') {
      if (!this.level.portes) this.level.portes = []
      // asservie au canal de la cible la plus proche — modifiable au panneau
      const cx = (r.minX + r.maxX) / 2
      const cy = (r.minY + r.maxY) / 2
      let canal = 1
      let best = Infinity
      for (let i = 0; i < (this.level.cibles ?? []).length; i++) {
        const t2 = this.level.cibles![i]
        const d2 = Math.hypot(t2.x - cx, t2.y - cy)
        if (d2 < best) {
          best = d2
          canal = canalDeCible(this.level.cibles!, i)
        }
      }
      // une coupelle est une source comme une autre : la plus proche gagne
      for (const k of this.level.coupelles ?? []) {
        const d2 = Math.hypot(k.x - cx, k.y - cy)
        if (d2 < best) {
          best = d2
          canal = k.canal
        }
      }
      this.level.portes.push({ ...r, canal })
      this.sel = { kind: 'porte', index: this.level.portes.length - 1 }
      this.commit(
        Number.isFinite(best)
          ? `Porte posée, asservie au canal nº ${canal}.`
          : 'Porte posée — posez une cible ou une coupelle et asservissez-la dans le panneau.',
      )
    } else if (t.kind === 'exit') {
      Object.assign(this.level.exit, r)
      this.sel = { kind: 'exit' }
      this.commit('Sas déplacé.')
    }
    this.setTool({ kind: 'select' })
  }

  private deleteSel(): void {
    // sélection multiple : tout part d'un coup — UN pas d'annulation
    if (this.multi.length > 1) {
      this.supprimeRefs(this.refsSelection())
      this.sel = null
      this.multi = []
      this.commit('Sélection supprimée.')
      return
    }
    const s = this.sel
    if (!s) return
    if (!this.retire(s)) {
      this.commit('Le sas et le point de départ ne se suppriment pas.')
      return
    }
    this.sel = null
    this.commit('Supprimé.')
  }

  /** Retire un groupe, sans commit : indices décroissants par famille pour
   *  que les suppressions ne se décalent pas entre elles. Les uniques
   *  restent. Rend le nombre d'éléments partis. */
  private supprimeRefs(refs: readonly NonNullable<Sel>[]): number {
    const parKind = new Map<string, number[]>()
    for (const m of refs) {
      if (!('index' in m)) continue
      const liste = parKind.get(m.kind) ?? []
      liste.push(m.index)
      parKind.set(m.kind, liste)
    }
    let n = 0
    for (const [kind, indices] of parKind) {
      for (const i of [...new Set(indices)].sort((a, b) => b - a))
        if (this.retire({ kind: kind as 'box', index: i } as NonNullable<Sel>)) n++
    }
    return n
  }

  /** Retire UN élément du tableau, sans commit ; faux pour le sas et le
   *  départ, qui ne se suppriment pas. */
  private retire(s: NonNullable<Sel>): boolean {
    if (s.kind === 'box') this.level.boxes.splice(s.index, 1)
    else if (s.kind === 'sponge') this.level.sponges.splice(s.index, 1)
    else if (s.kind === 'zone') (this.level.zones ?? []).splice(s.index, 1)
    else if (s.kind === 'cache') (this.level.caches ?? []).splice(s.index, 1)
    else if (s.kind === 'laser') (this.level.lasers ?? []).splice(s.index, 1)
    else if (s.kind === 'lumiere')
      (this.level.lumieres ?? []).splice(s.index, 1)
    else if (s.kind === 'porte') (this.level.portes ?? []).splice(s.index, 1)
    else if (s.kind === 'chasse')
      (this.level.chasses ?? []).splice(s.index, 1)
    else if (s.kind === 'rail') (this.level.rails ?? []).splice(s.index, 1)
    else if (s.kind === 'condensat')
      (this.level.condensats ?? []).splice(s.index, 1)
    else if (s.kind === 'fiole') delete this.level.fiole
    else if (s.kind === 'plot') (this.level.plots ?? []).splice(s.index, 1)
    else if (s.kind === 'ancre') (this.level.ancres ?? []).splice(s.index, 1)
    else if (s.kind === 'pupitre')
      (this.level.pupitres ?? []).splice(s.index, 1)
    else if (s.kind === 'structure')
      (this.level.structures ?? []).splice(s.index, 1)
    else if (s.kind === 'banc') delete this.level.bancMemoires
    else if (s.kind === 'marchand') delete this.level.marchand
    else if (s.kind === 'eclat') (this.level.eclats ?? []).splice(s.index, 1)
    else if (s.kind === 'puits') (this.level.puits ?? []).splice(s.index, 1)
    else if (s.kind === 'mire') (this.level.mires ?? []).splice(s.index, 1)
    else if (s.kind === 'coupelle') (this.level.coupelles ?? []).splice(s.index, 1)
    else if (s.kind === 'cible') {
      // les numéros sont LOGIQUES : avant de retirer la pastille, chaque
      // survivante fige le sien — rien ne se renumérote, les portes tiennent
      const cs = this.level.cibles ?? []
      cs.forEach((c, i) => {
        if (c.canal === undefined) c.canal = i + 1
      })
      cs.splice(s.index, 1)
    } else if (s.kind === 'label') this.level.labels.splice(s.index, 1)
    else if (s.kind === 'decal') (this.level.decals ?? []).splice(s.index, 1)
    else return false
    return true
  }

  // ——— LE PAVAGE : un motif répété en grille, jointures comprises ————
  // Le geste du démineur : une cellule faite main (chambre, cachette,
  // pastille, portes), et « quatre par tableau ». La géométrie des
  // jointures — recouvrement des coques, faces en regard percées à la
  // largeur de la porte, portes à cheval, canaux par cellule, portes de
  // bord retirées — vit dans pavage.ts, pur et testé. Ici : le panneau.
  /** Les boutons du presse-papier : Copier dès qu'un élément est retenu,
   *  Coller dès que le presse-papier est plein — au doigt, sans clavier,
   *  c'est le seul chemin (le collage tombe alors d'un pas vers l'est). */
  private blocPressePapier(): string {
    const n = this.pressePapier?.total ?? 0
    return (
      (this.refsSelection().length > 0
        ? `<button type="button" class="ed-btn" id="p-copier" title="Ctrl+C — puis Coller pose le groupe, déjà sélectionné pour le déplacer">Copier (Ctrl+C)</button>`
        : '') +
      (n > 0
        ? `<button type="button" class="ed-btn" id="p-coller" title="Ctrl+V — sous la souris quand elle est sur la carte, sinon d'un pas vers l'est">Coller ${n} élément${n > 1 ? 's' : ''} (Ctrl+V)</button>`
        : '')
    )
  }

  private bindPressePapier(host: HTMLElement): void {
    host.querySelector('#p-copier')?.addEventListener('click', () => {
      this.copier()
      this.syncProps() // le bouton Coller apparaît
    })
    host.querySelector('#p-coller')?.addEventListener('click', () => this.coller())
  }

  private blocPavage(motif: string): string {
    const r = this.pavage
    const j = (v: Jointure, texte: string): string =>
      `<option value="${v}"${r.jointure === v ? ' selected' : ''}>${texte}</option>`
    return (
      `<div class="ed-props-head">Pavage — répéter en grille</div>` +
      `<p class="ed-astuce">Le MOTIF : ${motif}. Les colonnes vont vers l’est, les rangées vers le sud, le motif reste la première cellule. Sur une jointure, les faces en regard s’ouvrent des deux côtés à la largeur de la porte qui la traverse ; les portes du motif qui tomberaient sur le bord sont retirées. Chaque cellule reçoit ses numéros de canal, ses portes suivent.</p>` +
      `<div class="ed-fields">` +
      `<label class="ed-f"><span>Colonnes</span><input type="number" id="p-pav-c" min="1" max="${PAVAGE_MAX}" step="1" value="${r.colonnes}" /></label>` +
      `<label class="ed-f"><span>Rangées</span><input type="number" id="p-pav-r" min="1" max="${PAVAGE_MAX}" step="1" value="${r.rangees}" /></label>` +
      `<label class="ed-f"><span>Jointure</span><select id="p-pav-j">` +
      j('partagee', 'Paroi commune — les coques se recouvrent d’une épaisseur') +
      j('accolee', 'Parois accolées — dos à dos, la porte traverse les deux') +
      j('espacee', 'Espacées — un écart, à relier soi-même (rien n’est percé)') +
      `</select></label>` +
      (r.jointure === 'espacee'
        ? `<label class="ed-f"><span>Écart (u)</span><input type="number" id="p-pav-e" min="0" step="10" value="${r.ecart}" /></label>`
        : '') +
      `<div class="ed-f"><span>Canaux</span><span><label class="ed-chk"><input type="checkbox" id="p-pav-k"${r.canaux ? ' checked' : ''} /> Numéroter par cellule</label></span></div>` +
      `<button type="button" class="ed-btn" id="p-pav-go" title="Répète le motif en grille, jointures comprises. Ctrl+Z défait tout d’un coup.">⊞ Paver ${r.colonnes} × ${r.rangees}</button>` +
      `</div>`
    )
  }

  /** Les champs du pavage mettent à jour les réglages AVANT l'écouteur
   *  générique du panneau (qui relit, committe et redessine) : enregistrés
   *  d'abord, ils passent d'abord. */
  private bindPavage(host: HTMLElement): void {
    // chaque réglage redessine le panneau : le bouton dit « Paver 3 × 2 »,
    // et l'écart n'apparaît que pour la jointure espacée
    const num = (id: string, f: (v: number) => void): void => {
      host.querySelector<HTMLInputElement>('#' + id)?.addEventListener('change', (e) => {
        f(Number((e.target as HTMLInputElement).value))
        this.syncProps()
      })
    }
    num('p-pav-c', (v) => {
      this.pavage.colonnes = Math.max(1, Math.min(PAVAGE_MAX, Math.round(v) || 1))
    })
    num('p-pav-r', (v) => {
      this.pavage.rangees = Math.max(1, Math.min(PAVAGE_MAX, Math.round(v) || 1))
    })
    num('p-pav-e', (v) => {
      this.pavage.ecart = Math.max(0, Math.round(v) || 0)
    })
    host.querySelector<HTMLSelectElement>('#p-pav-j')?.addEventListener('change', (e) => {
      const v = (e.target as HTMLSelectElement).value
      this.pavage.jointure =
        v === 'accolee' || v === 'espacee' ? v : 'partagee'
      this.syncProps()
    })
    host.querySelector<HTMLInputElement>('#p-pav-k')?.addEventListener('change', (e) => {
      this.pavage.canaux = (e.target as HTMLInputElement).checked
    })
    host.querySelector('#p-pav-go')?.addEventListener('click', () => this.lancePavage())
  }

  private lancePavage(): void {
    const s = this.sel
    let motif
    let ignores: string[] = []
    if (this.multi.length > 1) {
      const refs = this.multi.filter((m): m is NonNullable<Sel> => m !== null)
      ;({ motif, ignores } = motifDeSelection(refs))
    } else if (s?.kind === 'structure') motif = motifDeStructure(this.level, s.index)
    else return
    if (tailleMotif(motif) === 0) {
      this.status('Rien à paver : la sélection ne contient que des éléments uniques.')
      return
    }
    const r: ReglagesPavage = { ...this.pavage }
    const bilan = pave(this.level, motif, r)
    if (bilan.cellules === 0) {
      this.status(phrasePavage(bilan, r))
      return
    }
    // les indices ont bougé (portes retirées, listes allongées) : la
    // sélection ne désigne plus ce qu'elle désignait
    this.sel = null
    this.multi = []
    if (bilan.bornesEtendues) this.fitView()
    this.commit(
      phrasePavage(bilan, r) +
        (ignores.length > 0 ? ` Non copié : ${ignores.join(', ')}.` : ''),
    )
  }

  // ——— Le cadre de sélection et le presse-papier ——————————————————
  /** Le cadre relâché : ce qu'il entoure devient la sélection (ou s'y
   *  ajoute, Maj tenue). Relâché sans bouger, c'est un clic dans le vide —
   *  la désélection a déjà eu lieu à l'appui. */
  private finLasso(d: { x0: number; y0: number; x1: number; y1: number; ajout: boolean }): void {
    // en pixels d'écran : un tremblement de souris n'est pas un cadre
    if (
      Math.abs(d.x1 - d.x0) * this.zoom < 4 &&
      Math.abs(d.y1 - d.y0) * this.zoom < 4
    ) {
      this.draw()
      return
    }
    const cadre = { minX: d.x0, minY: d.y0, maxX: d.x1, maxY: d.y1 }
    const pris = elementsDansCadre(this.level, cadre) as NonNullable<Sel>[]
    let retenus: NonNullable<Sel>[] = pris
    if (d.ajout) {
      retenus = this.refsSelection()
      for (const p of pris)
        if (!retenus.some((m) => this.sameSel(m, p))) retenus.push(p)
    }
    this.poseSelection(retenus)
    this.syncProps()
    this.status(
      retenus.length === 0
        ? 'Rien dans le cadre — il retient ce qu’il entoure entièrement.'
        : retenus.length === 1
          ? 'Un élément retenu. Ctrl+C le copie, Ctrl+V le colle sous la souris.'
          : `${retenus.length} éléments retenus — glissez l’un d’eux pour tout déplacer, Ctrl+C copie, Ctrl+V colle sous la souris.`,
    )
  }

  /** La sélection courante, sous forme de références (une ou plusieurs) —
   *  un tableau NEUF, qu'on peut allonger. */
  private refsSelection(): NonNullable<Sel>[] {
    if (this.multi.length > 1)
      return this.multi.filter((m): m is NonNullable<Sel> => m !== null)
    return this.sel ? [this.sel] : []
  }

  /** Fait de ces références LA sélection : multiple dès deux, simple sinon. */
  private poseSelection(refs: NonNullable<Sel>[]): void {
    if (refs.length > 1) {
      this.multi = refs
      this.sel = refs[refs.length - 1]
    } else {
      this.multi = []
      this.sel = refs[0] ?? null
    }
  }

  private copier(): void {
    const refs = this.refsSelection()
    if (refs.length === 0) return
    const { presse, ignores } = copie(this.level, refs)
    if (!presse) {
      this.status(
        `Rien à copier : ${ignores.join(', ')} ${ignores.length > 1 ? 'sont uniques' : 'est unique'} au tableau.`,
      )
      return
    }
    this.pressePapier = presse
    this.status(
      `${presse.total} élément${presse.total > 1 ? 's' : ''} copié${presse.total > 1 ? 's' : ''} — Ctrl+V colle sous la souris.` +
        (ignores.length > 0 ? ` Non copié : ${ignores.join(', ')}.` : ''),
    )
  }

  /** Copie, puis retire — en UN pas d'annulation, comme le collage qu'il
   *  prépare (le sas et le départ restent : ils ne se copient pas). */
  private couper(): void {
    const avant = this.pressePapier
    this.copier()
    if (this.pressePapier === avant) return // rien de copiable : rien ne part
    const n = this.supprimeRefs(this.refsSelection())
    this.sel = null
    this.multi = []
    this.commit(
      `${n} élément${n > 1 ? 's' : ''} coupé${n > 1 ? 's' : ''} — Ctrl+V colle sous la souris.`,
    )
  }

  /** Colle sous le curseur (le centre du groupe s'y aimante à la grille),
   *  ou d'un pas vers l'est sans souris sur la carte. Les nouveaux venus
   *  deviennent LA sélection : la souris les emporte aussitôt. */
  private coller(): void {
    const presse = this.pressePapier
    if (!presse) return
    const brut = decalageDeCollage(presse.emprise, this.souris, this.grid * 4)
    const dx = this.snapped(brut.dx)
    const dy = this.snapped(brut.dy)
    const { refs, ignores } = colle(this.level, presse, dx, dy)
    const neufs = refs as NonNullable<Sel>[]
    this.poseSelection(neufs)
    this.setTool({ kind: 'select' })
    this.commit(
      neufs.length === 0
        ? `Rien collé${ignores.length > 0 ? ` : ${ignores.join(', ')}` : ''}.`
        : `${neufs.length} élément${neufs.length > 1 ? 's' : ''} collé${neufs.length > 1 ? 's' : ''} et sélectionné${neufs.length > 1 ? 's' : ''} — glissez pour placer, Ctrl+V colle encore.` +
            (ignores.length > 0 ? ` Non collé : ${ignores.join(', ')}.` : ''),
    )
  }

  private duplicateSel(): void {
    const s = this.sel
    if (!s) return
    const off = this.grid * 4
    if (s.kind === 'box') {
      const b = this.level.boxes[s.index]
      this.level.boxes.push({ ...b, minX: b.minX + off, maxX: b.maxX + off })
      this.sel = { kind: 'box', index: this.level.boxes.length - 1 }
    } else if (s.kind === 'sponge') {
      const sp = this.level.sponges[s.index]
      this.level.sponges.push({ ...sp, minX: sp.minX + off })
      this.sel = { kind: 'sponge', index: this.level.sponges.length - 1 }
    } else if (s.kind === 'zone') {
      const z = (this.level.zones ?? [])[s.index]
      this.level.zones!.push({ ...z, minX: z.minX + off, maxX: z.maxX + off })
      this.sel = { kind: 'zone', index: this.level.zones!.length - 1 }
    } else if (s.kind === 'cache') {
      const c = (this.level.caches ?? [])[s.index]
      this.level.caches!.push({ ...c, minX: c.minX + off, maxX: c.maxX + off })
      this.sel = { kind: 'cache', index: this.level.caches!.length - 1 }
    } else if (s.kind === 'label') {
      const l = this.level.labels[s.index]
      this.level.labels.push({ ...l, x: l.x + off })
      this.sel = { kind: 'label', index: this.level.labels.length - 1 }
    } else if (s.kind === 'laser') {
      const l = (this.level.lasers ?? [])[s.index]
      this.level.lasers!.push({ ...l, x: l.x + off })
      this.sel = { kind: 'laser', index: this.level.lasers!.length - 1 }
    } else if (s.kind === 'lumiere') {
      if ((this.level.lumieres ?? []).length >= MAX_LUMIERES) {
        this.status(`Déjà ${MAX_LUMIERES} lampes : c'est le plafond.`)
        return
      }
      const l = (this.level.lumieres ?? [])[s.index]
      this.level.lumieres!.push({ ...l, x: l.x + off })
      this.sel = { kind: 'lumiere', index: this.level.lumieres!.length - 1 }
    } else if (s.kind === 'cible') {
      const t = (this.level.cibles ?? [])[s.index]
      // la copie garde le NUMÉRO de l'originale : dupliquer une « cible 1 »
      // fait une seconde cible 1 — elles partagent le canal
      this.level.cibles!.push({
        ...t,
        canal: canalDeCible(this.level.cibles!, s.index),
        x: t.x + off,
      })
      this.sel = { kind: 'cible', index: this.level.cibles!.length - 1 }
    } else if (s.kind === 'puits') {
      const pu = (this.level.puits ?? [])[s.index]
      this.level.puits!.push({ ...pu, x: pu.x + off })
      this.sel = { kind: 'puits', index: this.level.puits!.length - 1 }
    } else if (s.kind === 'mire') {
      const m = (this.level.mires ?? [])[s.index]
      this.level.mires!.push({ ...m, x: m.x + off })
      this.sel = { kind: 'mire', index: this.level.mires!.length - 1 }
    } else if (s.kind === 'coupelle') {
      // le double garde le canal : deux coupelles du même numéro, c'est une
      // porte en ET qui les attend toutes les deux (ou en OU, l'une suffit)
      const k = (this.level.coupelles ?? [])[s.index]
      this.level.coupelles!.push({ ...k, x: k.x + off })
      this.sel = { kind: 'coupelle', index: this.level.coupelles!.length - 1 }
    } else if (s.kind === 'condensat') {
      const c = (this.level.condensats ?? [])[s.index]
      this.level.condensats!.push({ ...c, x: c.x + off })
      this.sel = {
        kind: 'condensat',
        index: this.level.condensats!.length - 1,
      }
    } else if (s.kind === 'plot') {
      const p = (this.level.plots ?? [])[s.index]
      this.level.plots!.push({
        ...p,
        minX: p.minX + off,
        maxX: p.maxX + off,
      })
      this.sel = { kind: 'plot', index: this.level.plots!.length - 1 }
    } else if (s.kind === 'eclat') {
      const e = (this.level.eclats ?? [])[s.index]
      this.level.eclats!.push({ ...e, x: e.x + off })
      this.sel = { kind: 'eclat', index: this.level.eclats!.length - 1 }
    } else if (s.kind === 'structure') {
      const st = (this.level.structures ?? [])[s.index]
      this.level.structures!.push({
        ...st,
        minX: st.minX + off,
        maxX: st.maxX + off,
      })
      this.sel = { kind: 'structure', index: this.level.structures!.length - 1 }
    } else if (s.kind === 'ancre') {
      const a = (this.level.ancres ?? [])[s.index]
      this.level.ancres!.push({ ...a, minX: a.minX + off, maxX: a.maxX + off })
      this.sel = { kind: 'ancre', index: this.level.ancres!.length - 1 }
    } else if (s.kind === 'pupitre') {
      const q = (this.level.pupitres ?? [])[s.index]
      this.level.pupitres!.push({
        ...q,
        minX: q.minX + off,
        maxX: q.maxX + off,
      })
      this.sel = { kind: 'pupitre', index: this.level.pupitres!.length - 1 }
    } else if (s.kind === 'banc') {
      this.status('Un seul banc des mémoires par tableau.')
      return
    } else if (s.kind === 'marchand') {
      this.status('Un seul marchand par tableau.')
      return
    } else if (s.kind === 'fiole') {
      this.status('Un seul emplacement de fiole par tableau.')
      return
    } else if (s.kind === 'porte') {
      const q = (this.level.portes ?? [])[s.index]
      this.level.portes!.push({ ...q, minX: q.minX + off, maxX: q.maxX + off })
      this.sel = { kind: 'porte', index: this.level.portes!.length - 1 }
    } else if (s.kind === 'chasse') {
      const q = (this.level.chasses ?? [])[s.index]
      this.level.chasses!.push({ ...q, minX: q.minX + off, maxX: q.maxX + off })
      this.sel = { kind: 'chasse', index: this.level.chasses!.length - 1 }
    } else if (s.kind === 'rail') {
      const r = (this.level.rails ?? [])[s.index]
      this.level.rails!.push({
        points: r.points.map((p) => ({ x: p.x + off, y: p.y })),
      })
      this.sel = { kind: 'rail', index: this.level.rails!.length - 1 }
    } else if (s.kind === 'decal') {
      const d = (this.level.decals ?? [])[s.index]
      this.level.decals!.push({ ...d, x: d.x + off })
      this.sel = { kind: 'decal', index: this.level.decals!.length - 1 }
    } else return
    this.commit('Dupliqué (D).')
  }

  // Un message de guidage SANS commit : l'historique ne bouge pas
  private status(hint: string): void {
    this.hint = hint
    this.draw()
  }

  /** L'ORDRE DE PEINTURE de l'élément sélectionné. La sélection SUIT
   *  l'élément déplacé : sans cela, le panneau se rabattrait sur le voisin
   *  qui vient de prendre sa place, et le second clic bougerait le mauvais.
   *  La sélection multiple n'y a pas droit — déplacer l'un décalerait les
   *  indices des autres, et le panneau d'alignement mentirait. */
  private deplaceOrdre(sens: SensOrdre): void {
    const s = this.sel
    if (!s || this.multi.length > 1) return
    if (s.kind !== 'box' && s.kind !== 'structure') return
    // une boîte ne se déplace que parmi SON groupe de peinture : un fond
    // parmi les fonds, le mobilier parmi le mobilier — le rang annoncé est
    // celui qu'on VOIT
    const groupe = (s.kind === 'box' ? memeGroupeDePeinture : undefined) as
      | ((a: unknown, b: unknown) => boolean)
      | undefined
    const liste: unknown[] | undefined =
      s.kind === 'box' ? this.level.boxes : this.level.structures
    if (!liste || liste.length < 2) return
    const avant = s.index
    const rangAvant = indicesDuGroupe(liste, avant, groupe).indexOf(avant)
    const apres = deplaceDans(liste, avant, sens, groupe)
    if (apres !== avant) this.sel = { kind: s.kind, index: apres }
    const membres = indicesDuGroupe(liste, apres, groupe)
    // le rang se compte dans le groupe : le dire, sinon « couvre tout le
    // reste » serait faux dès qu'il y a des fonds d'un côté et du mobilier
    // de l'autre
    let portee = ''
    if (s.kind === 'box' && membres.length < liste.length)
      portee = estUnFond(this.level.boxes[apres].material)
        ? ' Parmi les fonds seulement : le mobilier reste dessus.'
        : ' Parmi le mobilier : les fonds (baies vitrées) restent dessous.'
    this.commit(
      ditLeDeplacement(sens, rangAvant, membres.indexOf(apres), membres.length) +
        portee,
    )
  }

  private commit(hint: string): void {
    // L'ATELIER : des mires sans le tir de glace, rien ne pourrait les
    // toucher (levelIO le signale) — la salle impose alors l'Éclateur, la
    // seule carte qu'une création peut imposer (api/_creation.ts)
    if (this.joueur) {
      if ((this.level.mires?.length ?? 0) > 0) this.level.cartes = ['eclateur']
      else delete this.level.cartes
    }
    this.histoire() // un instantané si (et seulement si) le tableau a changé
    this.hint = hint
    this.previsionExacte = null // le tableau a changé : la ligne exacte ne vaut plus
    this.persist()
    this.syncProps()
    this.validate()
    this.peintEtatSalle()
    this.draw()
  }

  // ——— Interface ————————————————————————————————————————
  private el<T extends HTMLElement>(id: string): T {
    return this.host.querySelector('#' + id) as T
  }

  private setTool(t: Tool): void {
    this.tool = t
    this.arcAttente = null
    // reprendre le pinceau lâche la forme qu'il vient de poser : sinon la
    // colonne montrait encore la sélection, pas les réglages du pinceau
    if (t.kind === 'pinceau') {
      this.sel = null
      this.multi = []
    }
    // prendre un outil, c'est quitter le redimensionnement
    if (this.redimCuve) this.basculeRedim(false)
    this.axeEnMain = false
    for (const b of Array.from(this.host.querySelectorAll('.ed-tool'))) {
      b.classList.toggle(
        'active',
        (b as HTMLElement).dataset.tool === this.toolKey(t),
      )
    }
    this.canvas.style.cursor = t.kind === 'select' ? 'default' : 'crosshair'
    if (t.kind !== 'gomme') this.gommePrendAngle = false
    if (this.joueur) this.peintDock()
    // rien de sélectionné : la colonne de droite montre l'outil en main
    // (la gomme y règle son inclinaison)
    if (!this.sel && this.multi.length <= 1 && this.el('ed-props')) this.syncProps()
  }

  /** LA BARRE DE L'ATELIER, sous la salle : les outils transverses
   *  (Sélection, Gomme, Superposer), les familles en onglets, puis les seuls outils de la famille ouverte, avec
   *  leur phrase. Un outil de la barre CLIQUE le bouton caché de la palette
   *  d'origine : même porte (le filtre du profil), même logique de pose. */
  private peintDock(): void {
    const dock = this.host.querySelector<HTMLElement>('#ed-dock')
    if (!dock) return
    if (!this.joueur) {
      dock.innerHTML = ''
      return
    }
    const esc = (t: string): string =>
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    const courant = cleDOutil(this.tool as Parameters<typeof cleDOutil>[0])
    // l'outil en main ouvre sa famille quand il CHANGE — pas à chaque
    // tracé : on doit pouvoir parcourir une autre famille, outil en main
    ;({ famille: this.familleDock, outilVu: this.outilVuDock } = familleDuDock(
      { famille: this.familleDock, outilVu: this.outilVuDock },
      courant,
    ))
    const fam = FAMILLES_JOUEUR.find((f) => f.id === this.familleDock) ?? FAMILLES_JOUEUR[0]
    dock.innerHTML =
      `<div class="ed-dock-familles" role="tablist" aria-label="Familles">` +
      `<span class="ed-dock-transverses">` +
      TRANSVERSES_DOCK.map(
        (t) =>
          `<button type="button" class="ed-dock-fam ed-dock-trans${t.outil === 'select' ? ' ed-dock-choisir' : ''}${t.outil === 'pinceau' ? ' ed-dock-bascule' : ''}" data-dock-outil="${t.outil}" aria-pressed="${t.outil === 'pinceau' ? this.pinceauEnMain() : courant === t.outil}" aria-label="${esc(t.nom)}"${t.outil === 'pinceau' ? ` title="${esc(this.pinceauEnMain() ? 'Revenir aux formes' : 'Peindre au pinceau (parois ou gomme)')}"` : ''}>${iconeOutil(t.outil)}<span>${esc(t.nom)}</span></button>`,
      ).join('') +
      `</span>` +
      FAMILLES_JOUEUR.map(
        (f) =>
          `<button type="button" role="tab" class="ed-dock-fam" aria-selected="${f.id === fam.id}" data-dock-famille="${f.id}" title="${esc(f.phrase)}">${esc(f.nom)}</button>`,
      ).join('') +
      `</div>` +
      `<div class="ed-dock-rang">` +
      `<button type="button" class="ed-dock-fleche" data-fleche="-1" aria-label="Outils précédents">‹</button>` +
      `<div class="ed-dock-outils" role="tabpanel" aria-label="${esc(fam.nom)}">` +
      fam.outils
        .map(
          (o) =>
            `<button type="button" class="ed-dock-outil" data-dock-outil="${o.outil}" aria-pressed="${o.outil === courant}">` +
            `${iconeOutil(o.outil)}<span><b>${esc(o.nom)}</b><small>${esc(o.phrase)}</small></span></button>`,
        )
        .join('') +
      `</div>` +
      `<button type="button" class="ed-dock-fleche" data-fleche="1" aria-label="Outils suivants">›</button>` +
      `</div>` +
      `<div class="ed-dock-aide" id="ed-dock-aide" role="tooltip" hidden></div>`
    // UNE SEULE LIGNE d'outils, qui défile de côté : au doigt et au trackpad
    // naturellement, et à la molette (verticale) que l'on convertit ici
    const ligne = dock.querySelector<HTMLElement>('.ed-dock-outils')
    // l'outil en main reste en vue quand la ligne est plus longue que l'écran
    ligne?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    if (ligne) defileLigne(dock, ligne)
    for (const b of Array.from(dock.querySelectorAll<HTMLElement>('[data-dock-famille]'))) {
      b.addEventListener('click', () => {
        this.familleDock = b.dataset.dockFamille ?? FAMILLES_JOUEUR[0].id
        this.peintDock()
      })
    }
    this.brancheAides(dock)
    for (const b of Array.from(dock.querySelectorAll<HTMLElement>('[data-dock-outil]'))) {
      b.addEventListener('click', () => {
        const cle = b.dataset.dockOutil ?? 'select'
        if (b.classList.contains('ed-dock-bascule')) {
          this.basculePinceau()
          this.peintDock()
          return
        }
        // le bouton d'origine, caché : sa logique de pose est la seule
        const origine = this.host.querySelector<HTMLElement>(`.ed-tool[data-tool="${cle}"]`)
        origine?.click()
        this.peintDock()
      })
    }
  }

  /** LA BULLE D'AIDE de la barre : après DELAI_AIDE_MS sur un outil (la
   *  souris immobile dessus, ou le focus au clavier), ce qu'il faut en
   *  savoir — le geste, et ce qu'il fait au corps (aidesAtelier.ts). Un
   *  passage rapide ne montre rien : la barre se parcourt sans bulles qui
   *  clignotent. Au doigt, pas de survol : la bulle ne s'ouvre pas, le
   *  nom et la phrase de l'outil restent lisibles sur le bouton. */
  private brancheAides(dock: HTMLElement): void {
    window.clearTimeout(this.minuterieAide)
    const bulle = dock.querySelector<HTMLElement>('#ed-dock-aide')
    if (!bulle) return
    const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const cache = (): void => {
      window.clearTimeout(this.minuterieAide)
      bulle.hidden = true
      for (const b of Array.from(dock.querySelectorAll('[aria-describedby="ed-dock-aide"]'))) {
        b.removeAttribute('aria-describedby')
      }
    }
    const montre = (b: HTMLElement): void => {
      const outil = b.dataset.dockOutil ?? ''
      const aide = aideDe(outil)
      if (!aide) return
      const nom = b.querySelector('b')?.textContent ?? b.textContent?.trim() ?? ''
      bulle.innerHTML =
        `<strong>${esc(nom)}</strong><p>${esc(aide.geste)}</p>` +
        `<ul>${aide.aSavoir.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
      bulle.hidden = false
      b.setAttribute('aria-describedby', 'ed-dock-aide')
      // au-dessus du bouton, sans déborder la barre ni à gauche ni à droite
      const d = dock.getBoundingClientRect()
      const r = b.getBoundingClientRect()
      const largeur = bulle.offsetWidth
      const gauche = Math.max(8, Math.min(r.left - d.left + r.width / 2 - largeur / 2, d.width - largeur - 8))
      bulle.style.left = `${Math.round(gauche)}px`
    }
    const arme = (b: HTMLElement): void => {
      cache()
      this.minuterieAide = window.setTimeout(() => montre(b), DELAI_AIDE_MS)
    }
    for (const b of Array.from(dock.querySelectorAll<HTMLElement>('[data-dock-outil]'))) {
      b.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch') arme(b)
      })
      b.addEventListener('pointerleave', cache)
      b.addEventListener('pointerdown', cache)
      b.addEventListener('focus', () => arme(b))
      b.addEventListener('blur', cache)
    }
    dock.querySelector('.ed-dock-outils')?.addEventListener('scroll', cache, { passive: true })
  }

  private toolKey(t: Tool): string {
    // les outils de FORME sont indépendants de la matière : leur clé ne
    // porte que la forme (la matière vient du dernier outil de surface)
    if (t.kind === 'box')
      return t.forme ? `forme:${t.forme}` : `box:${t.material}`
    if (t.kind === 'zone') return `zone:${t.force}`
    return t.kind
  }

  /** Peint les pastilles des outils de forme à la couleur de la matière
   *  courante : « disque » n'est pas une matière, c'est un moule. */
  private majPastillesFormes(): void {
    const col = MAT_COLORS[this.matiereCourante] ?? '#4a6b80'
    for (const b of Array.from(
      this.host.querySelectorAll('.ed-tool[data-tool^="forme:"] i'),
    )) {
      ;(b as HTMLElement).style.background =
        (b as HTMLElement).dataset.creux === '1' ? 'transparent' : col
      ;(b as HTMLElement).style.borderColor = col
    }
    const nom = this.el('ed-forme-matiere')
    if (nom) nom.textContent = MATERIAL_NAMES[this.matiereCourante] ?? ''
  }

  private bindUi(): void {
    for (const b of Array.from(this.host.querySelectorAll('.ed-tool'))) {
      b.addEventListener('click', () => {
        const key = (b as HTMLElement).dataset.tool ?? 'select'
        // L'ATELIER DU JOUEUR : c'est la SEULE porte des outils (aucun
        // raccourci clavier n'en choisit) — un outil hors du profil n'entre
        // pas, même si son bouton réapparaissait
        if (this.joueur && !outilPermis(key)) return
        this.relierVers = null
        if (key.startsWith('box:')) {
          // choisir une SURFACE fixe la matière courante — les moules
          // (disque, capsule…) s'y couleront ensuite
          const mat = Number(key.slice(4)) || 0
          this.matiereCourante = mat
          this.majPastillesFormes()
          this.setTool({ kind: 'box', material: mat })
        } else if (key.startsWith('forme:')) {
          // une FORME se pose dans la matière courante : glace, chaudière,
          // hydrophobe… tout matériau prend n'importe quel moule
          this.setTool({
            kind: 'box',
            material: this.matiereCourante,
            forme: Number(key.slice(6)) || 0,
          })
        } else if (key.startsWith('decal:')) {
          const sorte = key.slice(6) as DecalDef['kind']
          this.setTool({
            kind: 'decal',
            sorte: DECAL_SORTES.includes(sorte) ? sorte : 'tuyaux',
          })
        } else if (key.startsWith('zone:'))
          this.setTool({ kind: 'zone', force: key.slice(5) as ZoneForce })
        else if (key === 'sponge') this.setTool({ kind: 'sponge' })
        else if (key === 'spawn') this.setTool({ kind: 'spawn' })
        else if (key === 'exit') this.setTool({ kind: 'exit' })
        else if (key === 'label') this.setTool({ kind: 'label' })
        else if (key === 'laser') this.setTool({ kind: 'laser' })
        else if (key === 'cible') this.setTool({ kind: 'cible' })
        else if (key === 'puits') this.setTool({ kind: 'puits' })
        else if (key === 'mire') this.setTool({ kind: 'mire' })
        else if (key === 'coupelle') this.setTool({ kind: 'coupelle' })
        else if (key === 'condensat') this.setTool({ kind: 'condensat' })
        else if (key === 'fiole') this.setTool({ kind: 'fiole' })
        else if (key.startsWith('plot:'))
          this.setTool({
            kind: 'plot',
            monnaie: key.slice(5) === 'memoire' ? 'memoire' : 'condensat',
          })
        else if (key === 'banc') this.setTool({ kind: 'banc' })
        else if (key === 'pupitre') this.setTool({ kind: 'pupitre' })
        else if (key === 'ancre') this.setTool({ kind: 'ancre' })
        else if (key.startsWith('struct:'))
          this.setTool({
            kind: 'structure',
            type: Number(key.slice(7)) === STRUCT_COULOIR ? STRUCT_COULOIR : STRUCT_CHAMBRE,
          })
        else if (key === 'marchand') this.setTool({ kind: 'marchand' })
        else if (key === 'eclat') this.setTool({ kind: 'eclat' })
        else if (key === 'porte') this.setTool({ kind: 'porte' })
        else if (key === 'chasse') this.setTool({ kind: 'chasse' })
        else if (key === 'cache') this.setTool({ kind: 'cache' })
        else if (key === 'rail') this.setTool({ kind: 'rail' })
        else if (key === 'lumiere') this.setTool({ kind: 'lumiere' })
        else if (key === 'bande') this.setTool({ kind: 'bande' })
        else if (key === 'applique') this.setTool({ kind: 'applique' })
        else if (key === 'cut') this.setTool({ kind: 'cut' })
        else if (key === 'gomme') this.setTool({ kind: 'gomme' })
        else if (key === 'pinceau') this.setTool({ kind: 'pinceau' })
        else this.setTool({ kind: 'select' })
      })
    }
    this.majPastillesFormes() // les moules portent la couleur de la matière

    // Tableaux LIVRÉS : une copie s'ouvre comme brouillon — pour étudier la
    // construction des salles (miroirs, prisme, plasma…) ou en repartir.
    this.bindPlis()
    this.bandeaux = installeBandeaux(this.host, this.el('ed-stage'), BANDEAUX_KEY, () => this.draw())
    const selLivres = this.el<HTMLSelectElement>('ed-livres')
    // LE HUB JOUÉ en tête : la ROTONDE (code HUB3 = CODE_HUB, depuis le
    // 22/11). Publiée dans la bibliothèque sous ce code, sa copie REMPLACE
    // le laboratoire joué — sans jamais entrer dans la séquence. Elle porte
    // TOUT son méta en données (pupitres, banc, marchand, ancres) : la copie
    // s'ouvre ici pièce par pièce. Le grand module (HUB) et le compact (HUB2)
    // s'étudient et se copient aussi ; pour que l'un d'eux redevienne LE
    // laboratoire, renommer sa copie en HUB3.
    // L'ÉCONOMAT suit la même règle que le HUB : publié sous le code « ECO »,
    // sa copie remplace la salle-boutique jouée — plots, marchand compris.
    const livres = [
      TABLEAU_HUB_ROTONDE,
      TABLEAU_HUB,
      TABLEAU_HUB_COMPACT,
      TABLEAU_ECONOMAT,
      ...TABLEAUX_ECOLE,
      ...TABLEAUX,
      TABLEAU_1BIS,
      // les salles des MINI-JEUX et la ronde : construites par le code, elles
      // s'ouvrent ici en copie (le concepteur, 17/09 : « comment trouver la
      // salle dans l'éditeur ? ») — leur mini-jeu et leurs réglages suivent
      tableauCouperet(2),
      tableauPalet(),
      tableauRafales(),
      tableauOrbites(),
      tableauCibles(),
      tableauRonde(),
    ]
    selLivres.innerHTML = livres
      .map((t, i) => `<option value="${i}">${t.code} — ${t.name}</option>`)
      .join('')
    this.el('ed-livre-charger').addEventListener('click', () => {
      const lv = livres[Number(selLivres.value) || 0]
      if (!lv) return
      if (
        !confirm(
          `Ouvrir une copie de « ${lv.code} — ${lv.name} » ? Le brouillon en cours sera remplacé.`,
        )
      ) {
        return
      }
      this.level = structuredClone(lv)
      this.openId = ''
      this.base = ''
      this.sel = null
      this.multi = []
      this.fitView()
      this.syncForm()
      this.renderLibrary()
      this.replieBibliotheque()
      this.commit(
        `Copie de ${lv.code} ouverte — « Enregistrer comme… » pour la publier à votre nom.`,
      )
    })

    this.el('ed-undo').addEventListener('click', () => this.undo())
    this.el('ed-redo').addEventListener('click', () => this.redo())

    // Les deux aides au placement : l'AIMANT de grille (arrondir au pas) et
    // l'ALIGNEMENT automatique sur les voisins. Chacune se coupe seule, et
    // le choix se retient d'une séance à l'autre.
    const aides = this.litAides()
    const caseSnap = this.el('ed-snap') as HTMLInputElement
    const caseAlign = this.el('ed-align') as HTMLInputElement | null
    this.snap = aides.snap
    this.alignAuto = aides.align
    caseSnap.checked = this.snap
    if (caseAlign) caseAlign.checked = this.alignAuto
    caseSnap.addEventListener('change', (e) => {
      this.snap = (e.target as HTMLInputElement).checked
      this.ecritAides()
    })
    caseAlign?.addEventListener('change', (e) => {
      this.alignAuto = (e.target as HTMLInputElement).checked
      if (!this.alignAuto) {
        this.guides = []
        this.ecarts = []
      }
      this.hint = this.alignAuto
        ? 'Alignement automatique rétabli — les pièces se collent aux bords et centres voisins.'
        : 'Alignement automatique coupé — les pièces se posent exactement où on les lâche (Alt fait la même pause au coup par coup).'
      this.draw()
      this.ecritAides()
    })
    this.el('ed-grid').addEventListener('change', (e) => {
      this.grid = Math.max(
        1,
        Number((e.target as HTMLInputElement).value) || 20,
      )
      this.draw()
    })

    // Choix du lit musical : « suivre la cuve » reste le cas normal — la
    // musique suit alors le refroidissement de la coque, comme partout.
    const selAmb = this.el('ed-ambiance') as HTMLSelectElement
    selAmb.innerHTML =
      '<option value="">Suivre la cuve (refroidissement)</option>' +
      PISTES.map((p) => `<option value="${p}">${PISTE_NOMS[p]}</option>`).join(
        '',
      )
    selAmb.addEventListener('change', () => {
      this.level.ambiance = selAmb.value || undefined
      this.persist()
      this.commit(
        selAmb.value
          ? `Musique : ${PISTE_NOMS[selAmb.value as Piste]}.`
          : 'Musique : celle de la cuve.',
      )
    })

    this.el('ed-dashs').addEventListener('input', () => {
      const raw = (this.el('ed-dashs') as HTMLInputElement).value.trim()
      // vide : le tableau suit le réglage du banc ; sinon un budget propre
      this.level.dashBudget =
        raw === '' ? undefined : Math.max(0, Math.round(Number(raw) || 0))
      this.persist()
      this.validate()
    })
    // la frappe ne pousse pas d'instantané à chaque touche : c'est la sortie
    // du champ (change) qui grave l'étape dans l'historique
    this.el('ed-dashs').addEventListener('change', () => this.histoire())
    // LA PHYSIQUE DU TABLEAU : un preset du banc, COPIÉ dans le tableau (le
    // fichier reste autonome : si le preset change ou disparaît, le tableau
    // garde ce qu'il a) ; « celle du banc » efface la clé
    this.el('ed-preset').addEventListener('change', () => {
      const titre = (this.el('ed-preset') as HTMLSelectElement).value
      const p = this.presetsConnus().find((q) => q.title === titre)
      if (p) this.level.reglages = { ...p.params }
      else delete this.level.reglages
      this.persist()
      this.validate()
      this.syncForm()
      this.commit(p ? `Physique : ${p.title} (${Object.keys(p.params).length} réglages copiés).` : 'Physique : celle du banc.')
    })
    // LES CARTES IMPOSÉES : une case par carte du catalogue ; cocher ajoute
    // l'identifiant au tableau, décocher le retire — une carte inconnue
    // (venue d'un autre poste) garde sa case, pour qu'on puisse la retirer
    this.el('ed-cartes').addEventListener('change', (ev) => {
      const c = ev.target as HTMLInputElement
      if (!(c instanceof HTMLInputElement) || !c.dataset.carte) return
      const id = c.dataset.carte
      const liste = (this.level.cartes ?? []).filter((x) => x !== id)
      if (c.checked) liste.push(id)
      this.level.cartes = liste.length > 0 ? liste : undefined
      this.persist()
      this.validate()
      this.syncCartes()
      const d = catalogueRecompenses().find((x) => x.id === id)
      this.commit(c.checked ? `Carte imposée : ${d?.nom ?? id}.` : `Carte retirée : ${d?.nom ?? id}.`)
    })
    // LE CYCLE en descente : ce tableau suit-il les mémoires tissées, ou
    // laisse-t-il les trois états au bouton (leçons, tableaux d'atelier) ?
    this.el('ed-etats').addEventListener('change', () => {
      const v = (this.el('ed-etats') as HTMLSelectElement).value
      this.level.etats = v === 'libres' ? 'libres' : undefined
      this.persist()
      this.commit(
        v === 'libres'
          ? 'États : libres — les trois boutons, sans mémoires.'
          : 'États : suivant les mémoires (le cycle).',
      )
    })
    // Les EXIGENCES du tableau : la voie n'offre pas sa suite écrite tant
    // que le lien manuel correspondant n'est pas tissé aux mémoires.
    const litExige = (): void => {
      const ex: ('glace' | 'vapeur')[] = []
      if ((this.el('ed-exige-glace') as HTMLInputElement).checked)
        ex.push('glace')
      if ((this.el('ed-exige-vapeur') as HTMLInputElement).checked)
        ex.push('vapeur')
      this.level.exige = ex.length > 0 ? ex : undefined
      this.persist()
      this.commit(
        ex.length > 0
          ? `Le tableau exige au bouton : ${ex.join(' + ')}.`
          : 'Le tableau n’exige aucun état au bouton.',
      )
    }
    this.el('ed-exige-glace').addEventListener('change', litExige)
    this.el('ed-exige-vapeur').addEventListener('change', litExige)
    // LES RÈGLES DU MINI-JEU DES CIBLES (le concepteur, 17/09 : la durée et
    // les paliers sont à lui, pas au code) : la frappe applique, la sortie
    // du champ grave l'historique ; les paliers restent décroissants
    const litMiniJeu = (): void => {
      const mj = this.level.minijeu
      if (!mj || mj.type !== 'cibles') return
      const lit = (id: string, defaut: number): number => {
        const v = Math.round(Number((this.el(id) as HTMLInputElement).value))
        return Number.isFinite(v) && v > 0 ? v : defaut
      }
      mj.regles.duree = Math.max(5, lit('ed-mj-duree', mj.regles.duree))
      const p1 = lit('ed-mj-p1', mj.regles.paliers[0])
      const p2 = Math.min(p1, lit('ed-mj-p2', mj.regles.paliers[1]))
      const p3 = Math.min(p2, lit('ed-mj-p3', mj.regles.paliers[2]))
      mj.regles.paliers = [p1, p2, p3]
      this.persist()
      this.validate()
    }
    for (const id of ['ed-mj-duree', 'ed-mj-p1', 'ed-mj-p2', 'ed-mj-p3']) {
      this.el(id).addEventListener('input', litMiniJeu)
      this.el(id).addEventListener('change', () => {
        this.syncMiniJeu()
        this.histoire()
      })
    }
    // Lumière générale : champ optionnel — vide, le tableau garde le niveau
    // historique (52 %). La frappe applique tout de suite (le banc d'essai
    // montre la pénombre en direct), la sortie du champ grave l'historique.
    this.el('ed-lum-generale').addEventListener('input', () => {
      const brut = (this.el('ed-lum-generale') as HTMLInputElement).value.trim()
      if (brut === '') delete this.level.ambiante
      else {
        const v = Number(brut)
        if (Number.isFinite(v))
          this.level.ambiante = Math.max(0, Math.min(1, v / 100))
      }
      this.persist()
    })
    this.el('ed-lum-generale').addEventListener('change', () => this.histoire())
    this.el('ed-brume').addEventListener('input', () => {
      const brut = (this.el('ed-brume') as HTMLInputElement).value.trim()
      if (brut === '') delete this.level.brume
      else {
        const v = Number(brut)
        if (Number.isFinite(v))
          this.level.brume = Math.max(0, Math.min(1, v / 100))
      }
    })
    this.el('ed-brume').addEventListener('change', () => this.histoire())
    // le plafond du reflet : une variante par salle, champ libre + suggestions
    const dlPlafonds = this.el('ed-plafonds')
    if (dlPlafonds)
      dlPlafonds.innerHTML = PLAFONDS_CONNUS.map(
        (n) => `<option value="${n}"></option>`,
      ).join('')
    this.el('ed-plafond').addEventListener('input', () => {
      const v = (this.el('ed-plafond') as HTMLInputElement).value
        .trim()
        .slice(0, 24)
      if (v === '') delete this.level.plafond
      else this.level.plafond = v
    })
    this.el('ed-plafond').addEventListener('change', () => this.histoire())
    // LE SOL DES MODULES : le fond de cuve ne se peint qu'à l'intérieur des
    // coques, et la bordure de la toile se tait — le dehors devient le vide
    // LES SAS DE RACCORD : le col peint à chaque jonction de couloir —
    // décoché, les jonctions restent nues (la rotonde, 22/11)
    this.el('ed-raccords').addEventListener('change', () => {
      const on = (this.el('ed-raccords') as HTMLInputElement).checked
      if (on) delete this.level.raccords
      else this.level.raccords = 'aucun'
      this.commit(
        on
          ? 'Sas de raccord : un col d’amarrage masque chaque jonction de couloir.'
          : 'Sas de raccord retirés : les jonctions de couloir restent nues.',
      )
    })
    this.el('ed-sol-modules').addEventListener('change', () => {
      const on = (this.el('ed-sol-modules') as HTMLInputElement).checked
      if (on) this.level.coque = 'structures'
      else delete this.level.coque
      this.commit(
        on
          ? 'Sol dans les modules : le fond ne se peint qu’à l’intérieur des coques, le dehors est le vide.'
          : 'Sol sur toute la toile : la cuve retrouve son fond et sa bordure de coque.',
      )
    })
    // Cinématiques ancrées : le code (table de montage) joué à l'entrée du
    // tableau, et celui joué à sa conclusion — vide = aucune
    for (const [id, champ] of [
      ['ed-cine-avant', 'cineAvant'],
      ['ed-cine-apres', 'cineApres'],
      ['ed-sequence', 'sequence'],
    ] as const) {
      this.el(id).addEventListener('input', () => {
        const brut = (this.el(id) as HTMLInputElement).value.trim().slice(0, 24)
        if (brut) this.level[champ] = brut
        else delete this.level[champ]
        this.persist()
      })
      this.el(id).addEventListener('change', () => this.histoire())
    }
    // LE BIOME : le module de la carte qui peut proposer ce tableau ; vide,
    // le tableau est universel (tout module le pioche)
    this.el('ed-biome').addEventListener('change', () => {
      const v = (this.el('ed-biome') as HTMLSelectElement).value.trim()
      if (v) this.level.biome = v
      else delete this.level.biome
      this.persist()
      this.histoire()
    })
    for (const id of ['ed-name', 'ed-code', 'ed-par', 'ed-journal'] as const) {
      this.el(id).addEventListener('input', () => {
        this.level.name =
          (this.el('ed-name') as HTMLInputElement).value || 'Sans titre'
        // « hub » en minuscules désigne le hub tout autant : on canonise ici,
        // sinon le tableau partait dans l'expédition sans que rien ne le dise
        this.level.code =
          codeCanon((this.el('ed-code') as HTMLInputElement).value) || '21-?'
        this.level.par = Math.max(
          1,
          Number((this.el('ed-par') as HTMLInputElement).value) || 3,
        )
        this.level.journal = (
          this.el('ed-journal') as HTMLTextAreaElement
        ).value
        this.persist()
        this.validate()
        this.majLectureCode()
        this.peintCourant()
        // l'atelier : le bandeau, la pastille et MES SALLES suivent la
        // frappe (un nom retouché, et « publiée » devient « retouches en
        // attente » — l'encart ne le disait qu'au geste suivant)
        if (this.joueur) this.peintEtatSalle()
      })
      this.el(id).addEventListener('change', () => this.histoire())
    }

    // Dimensions de la cuve : LE réglage des grandes cartes — élargir X fait
    // un diptyque (~4800) ou un triptyque (~7200). La frappe applique tout de
    // suite (avec un écart minimal de 400 pour ne jamais créer une cuve
    // dégénérée) ; la sortie du champ renormalise l'affichage et grave
    // l'étape dans l'historique.
    const majBounds = (): void => {
      const lit = (id: string, def: number): number => {
        const v = Number((this.el(id) as HTMLInputElement).value)
        return Number.isFinite(v) ? Math.max(-20000, Math.min(20000, v)) : def
      }
      const b = this.level.bounds
      b.minX = lit('ed-bxmin', b.minX)
      b.maxX = Math.max(b.minX + 400, lit('ed-bxmax', b.maxX))
      b.minY = lit('ed-bymin', b.minY)
      b.maxY = Math.max(b.minY + 400, lit('ed-bymax', b.maxY))
      this.persist()
      this.validate()
      this.draw()
    }
    for (const id of ['ed-bxmin', 'ed-bxmax', 'ed-bymin', 'ed-bymax']) {
      this.el(id).addEventListener('input', majBounds)
      this.el(id).addEventListener('change', () => {
        this.syncForm()
        this.histoire()
      })
    }

    this.el('ed-redim')?.addEventListener('click', () => this.basculeRedim())
    this.el('ed-fit').addEventListener('click', () => {
      this.fitView()
      this.draw()
    })
    // Zoom aux boutons, centré sur la vue — pour quand la roulette fait
    // défaut (pavé tactile, Steam Deck, roulette capricieuse). Mêmes bornes
    // que la roulette ; le centre de la vue ne bouge pas.
    this.el('ed-zin').addEventListener('click', () => this.zoomVue(1.3))
    this.el('ed-zout').addEventListener('click', () => this.zoomVue(1 / 1.3))
    // LE MENU « PLUS » de la barre (index.html, .ed-plus) : il ne s'ouvre
    // que lorsque la barre est repliée (écran de 1640 px ou moins) — sur
    // grand écran, son bouton est masqué et ses gestes sont dans la barre
    const plus = this.el<HTMLButtonElement>('ed-plus')
    const plusBoite = plus.parentElement as HTMLElement
    const plusOuvre = (oui: boolean): void => {
      plusBoite.classList.toggle('ouvert', oui)
      plus.setAttribute('aria-expanded', String(oui))
    }
    plus.addEventListener('click', () => plusOuvre(!plusBoite.classList.contains('ouvert')))
    // un geste du menu le referme ; les réglages (grille, aimant,
    // alignement) le laissent ouvert : on en change souvent deux d'affilée
    plusBoite.querySelector('.ed-plus-menu')?.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('button')) plusOuvre(false)
    })
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (!plusBoite.contains(e.target as Node)) plusOuvre(false)
      },
      true,
    )
    this.el('ed-new').addEventListener('click', () => {
      // l'atelier range la salle en cours dans MES SALLES : rien ne se perd,
      // aucune question à poser
      if (this.joueur) {
        this.persist()
        const vierge = salleJoueurVierge()
        const cle = nouvelleCleSalle()
        if (!this.accepteRetraits({ cle, nom: vierge.name, salle: serializeLevel(vierge), creationId: '', base: '', majLe: new Date().toISOString() })) return
        this.cleSalle = cle
        this.dernierePub = null
        this.avisRangement = ''
      } else if (!confirm('Repartir d’un tableau vierge ? Le brouillon en cours sera perdu.')) {
        return
      }
      this.level = this.joueur ? salleJoueurVierge() : blankLevel()
      this.openId = ''
      this.base = ''
      this.sel = null
      // une salle neuve, un historique neuf : « annuler » ne ramène pas la
      // salle d'avant sous la clé de la nouvelle
      if (this.joueur) {
        this.historique = new Historique(this.etat())
        this.majBoutonsHistoire()
      }
      this.fitView()
      this.syncForm()
      this.renderLibrary()
      this.replieBibliotheque()
      this.commit(this.joueur ? 'Nouvelle salle — la précédente est rangée dans MES SALLES.' : 'Tableau vierge.')
    })
    // ---- Le panneau du GÉNÉRATEUR : les réglages voyagent dans le code ----
    this.el('ed-gen').addEventListener('click', () => {
      this.el('edg-voile').hidden = false
      ;(this.el('edg-code') as HTMLInputElement).focus()
    })
    this.el('edg-fermer').addEventListener('click', () => {
      this.el('edg-voile').hidden = true
    })
    this.el('edg-voile').addEventListener('click', (e) => {
      if (e.target === this.el('edg-voile')) this.el('edg-voile').hidden = true
    })
    const litOptionsPanneau = (): OptionsGen => {
      let familles = 0
      this.host
        .querySelectorAll<HTMLInputElement>('#edg-familles input')
        .forEach((c) => {
          if (c.checked) familles |= 1 << Number(c.dataset.fam)
        })
      return {
        salles: Number(
          (this.el('edg-salles') as HTMLSelectElement).value,
        ) as OptionsGen['salles'],
        familles: familles || 127, // tout décocher n'a pas de sens : tout
        dangers: Number(
          (this.el('edg-dangers') as HTMLSelectElement).value,
        ) as OptionsGen['dangers'],
        cachette: Number(
          (this.el('edg-cachette') as HTMLSelectElement).value,
        ) as OptionsGen['cachette'],
        decor: Number(
          (this.el('edg-decor') as HTMLSelectElement).value,
        ) as OptionsGen['decor'],
        laby: Number(
          (this.el('edg-laby') as HTMLSelectElement).value,
        ) as OptionsGen['laby'],
        contraste: Number(
          (this.el('edg-contraste') as HTMLSelectElement).value,
        ) as OptionsGen['contraste'],
        figure: Number((this.el('edg-figure') as HTMLSelectElement).value),
        ampleur: Number(
          (this.el('edg-ampleur') as HTMLSelectElement).value,
        ) as OptionsGen['ampleur'],
        mecanismes: Number(
          (this.el('edg-mecanismes') as HTMLSelectElement).value,
        ) as OptionsGen['mecanismes'],
        climat: Number(
          (this.el('edg-climat') as HTMLSelectElement).value,
        ) as OptionsGen['climat'],
      }
    }
    const genere = (): void => {
      const saisie = (this.el('edg-code') as HTMLInputElement).value
      const panneau = litOptionsPanneau()
      let niveau: LevelDef | null = null
      if (saisie.trim() === '') {
        niveau = genereNiveau(
          Math.floor(Math.random() * 36 ** 4),
          null,
          panneau,
        )
      } else {
        const lue = analyseSaisie(saisie)
        if (!lue) {
          this.commit(
            'Saisie illisible — un code atelier (« 101 », « 101-K7 ») ou une graine libre (base 36).',
          )
          return
        }
        // le suffixe « ~ » d'un code retapé EST l'identité de la salle :
        // ses réglages priment sur le panneau
        const options = lue.options ?? panneau
        niveau =
          lue.type === 'atelier'
            ? genereNiveauAtelier(
                lue.cahier,
                lue.variante ??
                  Math.floor(Math.random() * 36 ** 3)
                    .toString(36)
                    .toUpperCase(),
                options,
              )
            : genereNiveau(lue.graine, null, options)
      }
      this.el('edg-voile').hidden = true
      this.level = niveau
      this.openId = ''
      this.base = ''
      this.sel = null
      this.fitView()
      this.syncForm()
      this.renderLibrary()
      this.commit(
        `Salle générée — code ${this.level.code} (retapez-le pour la retrouver, réglages compris). Traversée prouvée par le traceur ; retouchez, puis Essayer.`,
      )
    }
    this.el('edg-generer').addEventListener('click', genere)
    ;(this.el('edg-code') as HTMLInputElement).addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Enter') genere()
      },
    )
    this.el('ed-save').addEventListener('click', () => void this.store(false))
    this.el('ed-save-as').addEventListener('click', () => void this.store(true))
    const essaie = (publier: boolean): void => {
      const errs = checkLevel(this.level).filter((v) => v.niveau === 'erreur')
      if (errs.length > 0) {
        this.commit('Corrigez les erreurs avant d’essayer.')
        return
      }
      this.persist()
      this.hooks.play(structuredClone(this.level), { publier: this.joueur && publier })
    }
    this.el('ed-play').addEventListener('click', () => essaie(true))
    // l'atelier : essayer pour soi, sans rien publier
    this.el('ed-essai-seul').addEventListener('click', () => essaie(false))
    this.el('ed-quit').addEventListener('click', () => this.hooks.quit())
    this.el('ed-prevision').addEventListener('click', () => this.lancePrevisionExacte())

    this.el('ed-export').addEventListener('click', () => {
      const json = serializeLevel(this.level)
      const blob = new Blob([json], { type: 'application/json' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `${this.level.code.replace(/[^\w-]+/g, '_')}-${this.level.name.replace(/[^\w-]+/g, '_')}.json`
      a.click()
      URL.revokeObjectURL(a.href)
      this.commit('Fichier exporté.')
    })
    this.el('ed-copy').addEventListener('click', () => {
      const json = serializeLevel(this.level)
      void navigator.clipboard?.writeText(json).then(
        () => this.commit('JSON copié dans le presse-papier.'),
        () => {
          ;(this.el('ed-json') as HTMLTextAreaElement).value = json
          this.el('ed-io').classList.add('open')
          this.commit('Presse-papier refusé : le JSON est affiché ci-dessous.')
        },
      )
    })
    this.el('ed-import').addEventListener('click', () => {
      this.el('ed-io').classList.toggle('open')
      ;(this.el('ed-json') as HTMLTextAreaElement).value = serializeLevel(
        this.level,
      )
    })
    this.el('ed-file').addEventListener('change', (e) => {
      const f = (e.target as HTMLInputElement).files?.[0]
      if (!f) return
      void f.text().then((txt) => this.loadJson(txt))
    })
    this.el('ed-load-json').addEventListener('click', () => {
      this.loadJson((this.el('ed-json') as HTMLTextAreaElement).value)
    })
    // LES ÉBAUCHES : le même chemin que « Charger ce JSON » — donc la même
    // question si un tableau de la bibliothèque est ouvert, et le même
    // détachement : ENREGISTRER crée un nouveau tableau, il n'écrase rien
    const ebauches = this.el('ed-ebauches')
    const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
    ebauches.innerHTML = EBAUCHES.map(
      (e) =>
        `<button type="button" data-ebauche="${esc(e.cle)}" title="Ouvrir une copie de « ${esc(e.nom)} »"><b>${esc(e.nom)}</b><small>${esc(e.dit)}</small><small>Au solveur : ${esc(e.mesure)}</small></button>`,
    ).join('')
    ebauches.addEventListener('click', (ev) => {
      const cle = (ev.target as HTMLElement).closest<HTMLElement>('[data-ebauche]')?.dataset.ebauche
      const e = EBAUCHES.find((x) => x.cle === cle)
      if (e) this.loadJson(JSON.stringify(e.tableau))
    })
  }

  // ——— Bibliothèque partagée ————————————————————————————
  /** Recharge la bibliothèque depuis le serveur : LA PLANCHE (l'écran
   * d'ordonnancement visuel, main.ts) vient de réordonner ou de renommer —
   * l'éditeur se met au diapason sans attendre sa prochaine ouverture. */
  rechargeBibliotheque(): void {
    void this.refreshLibrary()
  }

  /** Adopte une bibliothèque DÉJÀ à jour (la réponse du serveur à un geste
   * de LA PLANCHE) : re-télécharger tomberait sur le cache du magasin (le
   * pointeur reste servi 60 s) et faisait revenir l'ANCIEN ordre — signalé
   * par le concepteur après un réordonnancement resté invisible ici. */
  adopteBibliotheque(levels: StoredLevel[]): void {
    this.library = levels
    this.renderLibrary()
    // LE BROUILLON OUVERT SE CONFRONTE À LA NOUVELLE BIBLIOTHÈQUE. Sans
    // cela, renommer un code dans la planche laissait l'éditeur avec
    // l'ancien : ENREGISTRER depuis l'éditeur républiait le code d'avant et
    // annulait le renommage. Le rattrapage sait déjà trancher les trois
    // cas — identique (on renoue), sans travail local (on recharge),
    // divergent (on prévient sans rien écraser).
    this.rattrapeBibliotheque()
  }

  private async refreshLibrary(): Promise<void> {
    const lib = await fetchLibrary()
    if (lib) {
      this.library = lib
      this.hooks.libraryChanged(lib)
    }
    this.renderLibrary(lib === null)
    // le brouillon restauré peut dater d'une autre session : on le confronte
    // à la bibliothèque fraîchement chargée
    // (l'atelier du joueur n'a pas d'entrée de bibliothèque : son « openId »
    // est une création, le rattrapage le confondrait)
    if (lib && !this.joueur) this.rattrapeBibliotheque()
  }

  /** Les tableaux LIVRÉS absents de la bibliothèque : tant qu'ils n'y sont
   *  pas, ils se jouent en FIN de séquence et ne se réordonnent pas. */
  private livresManquants(): LevelDef[] {
    const codes = new Set(this.library.map((s) => s.level.code))
    return TABLEAUX.filter((t) => !codes.has(t.code))
  }

  /** Les copies semées DÉPASSÉES par une livraison plus récente : la copie
   *  du semis fige le tableau au moment du clic, et la bibliothèque PRIME
   *  sur les livrés — sans remise à jour, une refonte livrée (éclairage,
   *  géométrie…) reste invisible pour ce poste. Seules les copies JAMAIS
   *  modifiées (auteur « expédition livrée ») sont concernées : une copie
   *  retravaillée par le joueur n'est jamais touchée. */
  /** La forme CANONIQUE d'un livré : le même aller-retour de parseur que
   *  subit toute entrée de bibliothèque — sans quoi un simple ordre de clés
   *  différent entre l'objet du code et sa copie re-parsée ferait croire à
   *  une divergence éternelle. */
  private canonLivre(t: LevelDef): string {
    const { level } = parseLevel(structuredClone(t) as unknown)
    return level ? serializeLevel(level) : serializeLevel(t)
  }

  /** Cette entrée est-elle une SEMENCE (copie livrée jamais retravaillée) ?
   *  Le serveur normalise l'auteur — majuscules, tronqué à 12 caractères :
   *  « expédition livrée » y devient « EXPÉDITION L ». Un test d'égalité
   *  stricte ne trouvait donc jamais rien (bouton invisible, signalé) —
   *  on reconnaît le préfixe, insensible à la casse. */
  private estSemence(auteur: string): boolean {
    return /^exp[eé]dition/i.test(auteur.trim())
  }

  private livresDepasses(): { entry: StoredLevel; livre: LevelDef }[] {
    const parCode = new Map(TABLEAUX.map((t) => [t.code, t]))
    const out: { entry: StoredLevel; livre: LevelDef }[] = []
    for (const s of this.library) {
      const livre = parCode.get(s.level.code)
      if (!livre) continue
      if (!this.estSemence(s.auteur)) continue
      if (serializeLevel(s.level) === this.canonLivre(livre)) continue
      out.push({ entry: s, livre })
    }
    return out
  }

  /** Les copies MODIFIÉES par le joueur dont le livré a avancé depuis : on
   *  ne les touche pas, mais on prévient — leur silhouette diverge. */
  private modifiesDivergents(): number {
    const parCode = new Map(TABLEAUX.map((t) => [t.code, t]))
    let n = 0
    for (const s of this.library) {
      const livre = parCode.get(s.level.code)
      if (!livre || this.estSemence(s.auteur)) continue
      if (serializeLevel(s.level) !== this.canonLivre(livre)) n++
    }
    return n
  }

  /** Remet chaque copie semée non modifiée au niveau du tableau livré du
   *  moment — même entrée, même place dans la séquence, contenu rafraîchi. */
  private async majLivres(): Promise<void> {
    if (this.busy) return
    const depasses = this.livresDepasses()
    if (depasses.length === 0) return
    this.busy = true
    this.commit(`Mise à jour de ${depasses.length} tableau(x) livré(s)…`)
    try {
      for (const { entry, livre } of depasses) {
        const r = await saveLevel(
          structuredClone(livre),
          entry.id,
          'expédition livrée',
        )
        if (!r) {
          this.commit(
            `Mise à jour interrompue à « ${livre.code} » : bibliothèque injoignable. Les tableaux déjà à jour le restent.`,
          )
          void this.refreshLibrary()
          return
        }
        this.library = r.levels
      }
      this.hooks.libraryChanged(this.library)
      this.commit(
        `${depasses.length} tableau(x) livré(s) remis à jour — l'ordre n'a pas bougé, vos copies modifiées non plus.`,
      )
      this.renderLibrary()
    } finally {
      this.busy = false
    }
  }

  private renderLibrary(offline = false): void {
    this.peintCourant()
    const host = this.el('ed-lib')
    if (offline) {
      host.innerHTML =
        '<p class="ed-empty">Bibliothèque injoignable (hors ligne ou serveur local). Le brouillon reste conservé sur cet appareil.</p>'
      return
    }
    // Les livrés absents : un bouton les sème à leur place voulue — sans
    // lui, ils se jouent quand même, mais en fin de séquence, invisibles ici.
    const manquants = this.livresManquants()
    const semeur =
      manquants.length > 0 && this.library.length > 0
        ? `<button type="button" id="ed-lib-semer" title="Chaque tableau livré absent de la liste est ajouté À SA PLACE prévue dans la séquence (copie modifiable, votre ordre existant est conservé)">SEMER LES ${manquants.length} LIVRÉS MANQUANTS</button>` +
          `<p class="ed-astuce">Sans semis, les livrés absents se jouent quand même — mais EN FIN de séquence et sans réglage d'ordre possible ici.</p>`
        : ''
    // Les copies semées dépassées par une livraison : LA BIBLIOTHÈQUE PRIME
    // sur les livrés — sans ce bouton, une refonte livrée après le semis
    // (éclairage, géométrie…) resterait invisible sur ce poste.
    const depasses = this.livresDepasses()
    const divergents = this.modifiesDivergents()
    const majeur =
      depasses.length > 0
        ? `<button type="button" id="ed-lib-maj" title="Chaque copie semée JAMAIS modifiée (auteur « expédition livrée ») est remise au niveau du tableau livré actuel — même place dans la séquence. Vos copies retravaillées ne sont pas touchées.">METTRE À JOUR ${depasses.length} LIVRÉ(S) DÉPASSÉ(S)</button>` +
          `<p class="ed-astuce">Vos copies priment sur les livrés : sans mise à jour, les refontes livrées après votre semis (éclairage, tableaux revus…) ne se voient pas ici.${
            divergents > 0
              ? ` ${divergents} copie(s) modifiée(s) par vous divergent aussi du livré — elles ne sont jamais touchées.`
              : ''
          }</p>`
        : ''
    if (this.library.length === 0) {
      host.innerHTML =
        '<p class="ed-empty">Aucun tableau enregistré : l’expédition livrée se joue telle quelle, dans son ordre conçu. « Enregistrer » publie le brouillon ; le semis ci-dessous copie tous les livrés ici pour les réordonner.</p>' +
        (manquants.length > 0
          ? `<button type="button" id="ed-lib-semer">SEMER LES ${manquants.length} TABLEAUX LIVRÉS</button>`
          : '')
      this.el('ed-lib-semer')?.addEventListener(
        'click',
        () => void this.semerManquants(),
      )
      return
    }
    // L'ORDRE se règle dans LA PLANCHE (l'écran de cartes visuelles) : ici,
    // la liste sert à CHANGER de tableau d'un clic — le rang rappelle la
    // séquence, sans se laisser modifier (une seule maison pour l'ordre).
    const planchier = this.hooks.planche
      ? `<button type="button" id="ed-lib-planche" title="La planche d'ordonnancement : toutes les salles en cartes visuelles — glisser pour réordonner LA séquence (celle de cette liste)">▧ ORDONNER DANS LA PLANCHE</button>`
      : ''
    let rang = 0
    host.innerHTML =
      majeur +
      semeur +
      planchier +
      this.library
        .map((s) => {
          const errs = checkLevel(s.level).filter(
            (v) => v.niveau === 'erreur',
          ).length
          const hub = estCodeHub(s.level.code)
          if (!hub) rang++
          return (
            `<div class="ed-lib-row${s.id === this.openId ? ' open' : ''}" data-id="${s.id}">` +
            `<span class="ed-lib-rang" title="${hub ? 'Hors séquence' : 'Rang dans la séquence — se règle dans LA PLANCHE'}">${hub ? '·' : rang}</span>` +
            `<button type="button" class="ed-lib-open" data-id="${s.id}" title="${
              s.level.code === CODE_HUB
                ? 'Le LABORATOIRE : ce tableau remplace le hub et ne compte pas dans la séquence'
                : hub
                  ? `Un chantier de hub : hors séquence — publiez-le sous le code ${CODE_HUB} pour qu’il devienne le laboratoire joué`
                  : 'Ouvrir ce tableau'
            }">` +
            `<b>${s.level.code}</b> ${s.level.name}` +
            (s.level.code === CODE_HUB
              ? `<em class="ed-lib-hub">LABORATOIRE</em>`
              : hub
                ? `<em class="ed-lib-hub">HORS SÉQUENCE</em>`
                : '') +
            `<small>${s.auteur ? s.auteur + ' · ' : ''}par ${s.level.par ?? '?'}${errs ? ' · ' + errs + ' erreur(s)' : ''}</small>` +
            `</button>` +
            `<span class="ed-lib-ord">` +
            `<button type="button" data-del="${s.id}" title="Supprimer de la bibliothèque">✕</button>` +
            `</span></div>`
          )
        })
        .join('')

    this.el('ed-lib-semer')?.addEventListener(
      'click',
      () => void this.semerManquants(),
    )
    this.el('ed-lib-maj')?.addEventListener(
      'click',
      () => void this.majLivres(),
    )
    this.el('ed-lib-planche')?.addEventListener('click', () =>
      this.hooks.planche?.(),
    )
    for (const b of Array.from(host.querySelectorAll('.ed-lib-open'))) {
      b.addEventListener('click', () =>
        this.openFromLibrary((b as HTMLElement).dataset.id ?? ''),
      )
    }
    for (const b of Array.from(host.querySelectorAll('[data-del]'))) {
      b.addEventListener(
        'click',
        () => void this.removeFromLibrary((b as HTMLElement).dataset.del ?? ''),
      )
    }
    this.filtreBibliotheque()
  }

  /** LE BANDEAU DU TABLEAU OUVERT : le code, le rang dans la séquence et le
   *  nom de la salle éditée. La liste étant repliée, c'est lui qui dit
   *  « où suis-je » — et il suit la frappe du nom et du code. */
  private peintCourant(): void {
    const el = this.host.querySelector<HTMLElement>('#ed-lib-courant')
    if (!el) return
    const echappe = (t: string): string =>
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    if (this.joueur) {
      // l'atelier : pas de code ni de rang — le NOM, puis où en est le
      // partage, aux mots de MES SALLES et à la couleur de la pastille
      const etat = this.etatPartage()
      const nom = this.level.name || 'Sans nom'
      el.innerHTML = `<b>${echappe(nom)}</b><i class="${pastillePartage(etat).classe}">${MOTS_BANDEAU[etat]}</i>`
      el.title = `${nom} — ${MOTS_PARTAGE[etat]}`
      return
    }
    let rang = 0
    let trouve = 0
    for (const s of this.library) {
      if (estCodeHub(s.level.code)) continue
      rang++
      if (s.id === this.openId) {
        trouve = rang
        break
      }
    }
    const etat = !this.openId
      ? '<i>brouillon</i>'
      : trouve > 0
        ? `<i>n° ${trouve}</i>`
        : ''
    el.innerHTML = `<b>${echappe(this.level.code)}</b>${etat}${echappe(this.level.name)}`
    el.title = `${this.level.code} — ${this.level.name}`
  }

  /** La liste se replie d'elle-même une fois le tableau choisi : on ne
   *  l'ouvre que pour changer de tableau (le concepteur, 29/11/2026). */
  private replieBibliotheque(): void {
    const pli = this.host.querySelector<HTMLDetailsElement>('#ed-lib-pli')
    if (pli) pli.open = false
  }

  /** Le filtre de la liste : code, nom ou auteur, sans casse ni accents —
   *  quatre-vingts tableaux ne se parcourent pas à la molette. */
  private filtreBibliotheque(): void {
    const champ = this.host.querySelector<HTMLInputElement>('#ed-lib-filtre')
    // l'atelier filtre MES SALLES, le concepteur sa bibliothèque
    const host = this.host.querySelector<HTMLElement>(this.joueur ? '#ed-mes-salles' : '#ed-lib')
    if (!champ || !host) return
    const plie = (t: string): string =>
      t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    const q = plie(champ.value.trim())
    let vus = 0
    const lignes = Array.from(host.querySelectorAll<HTMLElement>(this.joueur ? 'li' : '.ed-lib-row'))
    for (const l of lignes) {
      const garde = !q || plie(l.textContent ?? '').includes(q)
      l.hidden = !garde
      if (garde) vus++
    }
    let vide = host.querySelector<HTMLElement>('.ed-lib-vide')
    if (q && lignes.length > 0 && vus === 0) {
      if (!vide) {
        vide = document.createElement('p')
        vide.className = 'ed-lib-vide'
        host.append(vide)
      }
      vide.textContent = `${this.joueur ? 'Aucune salle' : 'Aucun tableau'} ne répond à « ${champ.value.trim()} ».`
    } else vide?.remove()
  }

  /** LES PLIS de la colonne de droite : chacun se souvient d'être ouvert
   *  ou fermé, PAR PROFIL (plisColonne.ts) — le concepteur et le joueur
   *  partagent ce DOM, pas leurs habitudes ; la liste des tableaux (ou MES
   *  SALLES), elle, repart toujours repliée. */
  private bindPlis(): void {
    for (const d of this.plis()) {
      const cle = d.dataset.pli ?? ''
      // le défaut de la page, avant qu'un profil n'y touche
      d.dataset.pliDefaut = d.open ? '1' : '0'
      d.addEventListener('toggle', () => {
        const m = lisPlis(this.litPlis())
        // rien à retenir si le pli est déjà dans l'état que le profil lui
        // connaît (appliquePlis vient de l'y mettre, ou c'est son défaut)
        if (pliOuvert(m, cle, this.joueur, d.dataset.pliDefaut !== '0') === d.open) return
        m[cle] = d.open
        try {
          localStorage.setItem(clePlis(this.joueur), JSON.stringify(m))
        } catch {
          /* stockage refusé : les plis reprendront leur état par défaut */
        }
      })
    }
    this.appliquePlis()
    const pli = this.host.querySelector<HTMLDetailsElement>('#ed-lib-pli')
    pli?.addEventListener('toggle', () => {
      if (!pli.open) return
      // dépliée : le tableau ouvert se montre dans la liste, sans la
      // faire défiler toute (block: 'nearest')
      pli.querySelector('.ed-lib-row.open, .ed-mes-salles li.on')?.scrollIntoView({ block: 'nearest' })
    })
    this.host
      .querySelector('#ed-lib-filtre')
      ?.addEventListener('input', () => this.filtreBibliotheque())
  }

  private plis(): HTMLDetailsElement[] {
    return Array.from(this.host.querySelectorAll<HTMLDetailsElement>('.ed-pli[data-pli]'))
  }

  private litPlis(): string | null {
    try {
      return localStorage.getItem(clePlis(this.joueur))
    } catch {
      return null
    }
  }

  /** Remet chaque pli dans l'état que le profil COURANT avait laissé — à
   *  l'ouverture, et à chaque bascule de profil. L'écouteur « toggle » qui
   *  suit n'écrit rien : l'état posé est déjà celui du coffre. */
  private appliquePlis(): void {
    const memo = lisPlis(this.litPlis())
    for (const d of this.plis()) {
      if (d.dataset.pliDefaut === undefined) continue // bindPlis n'est pas encore passé
      d.open = pliOuvert(memo, d.dataset.pli ?? '', this.joueur, d.dataset.pliDefaut !== '0')
    }
  }

  /** Sème les tableaux livrés absents : chaque copie s'insère À SA PLACE
   *  prévue dans la séquence (l'ordre existant du joueur est conservé — les
   *  leçons se glissent devant le tableau livré qui les suit). */
  private async semerManquants(): Promise<void> {
    if (this.busy) return
    const manquants = this.livresManquants()
    if (manquants.length === 0) return
    this.busy = true
    this.commit(`Semis de ${manquants.length} tableau(x) livré(s)…`)
    try {
      const neufs = new Set<string>()
      for (const t of manquants) {
        const r = await saveLevel(structuredClone(t), '', 'expédition livrée')
        if (!r) {
          this.commit(
            `Semis interrompu à « ${t.code} » : bibliothèque injoignable. Les tableaux déjà semés restent.`,
          )
          void this.refreshLibrary()
          return
        }
        this.library = r.levels
        neufs.add(r.id)
      }
      // l'ordre : les entrées EXISTANTES gardent leur ordre ; chaque semé
      // s'insère devant la première entrée livrée qui le SUIT dans l'ordre
      // de conception (TABLEAUX) — la leçon précède son exigence
      const posD = new Map(TABLEAUX.map((t, i) => [t.code, i]))
      const attente = this.library
        .filter((s) => neufs.has(s.id))
        .sort(
          (a, b) =>
            (posD.get(a.level.code) ?? 999) - (posD.get(b.level.code) ?? 999),
        )
      const ordre: string[] = []
      for (const s of this.library) {
        if (neufs.has(s.id)) continue
        const p = posD.get(s.level.code)
        if (p !== undefined) {
          while (
            attente.length > 0 &&
            (posD.get(attente[0].level.code) ?? 999) < p
          ) {
            ordre.push(attente.shift()!.id)
          }
        }
        ordre.push(s.id)
      }
      for (const s of attente) ordre.push(s.id)
      const saved = await reorderLibrary(ordre)
      if (saved) {
        this.library = saved
        this.hooks.libraryChanged(saved)
        this.commit(
          `${manquants.length} tableau(x) semé(s) à leur place dans la séquence — réordonnez-les librement.`,
        )
      } else {
        this.commit(
          'Tableaux semés, mais réordonnancement refusé : ils sont en fin de liste — replacez-les à la main.',
        )
        void this.refreshLibrary()
      }
      this.renderLibrary()
    } finally {
      this.busy = false
    }
  }

  /** Ouvre un tableau de la bibliothèque depuis l'EXTÉRIEUR (le ✎ d'une
   * carte de LA PLANCHE) : même geste que le clic dans la liste. */
  ouvreTableau(id: string): void {
    this.openFromLibrary(id)
  }

  private openFromLibrary(id: string): void {
    const entry = this.library.find((l) => l.id === id)
    // L'ÉCHEC NE DOIT PLUS ÊTRE MUET. Sans entrée, l'éditeur gardait le
    // tableau précédent sans rien dire : on croyait éditer la salle
    // demandée, et ENREGISTRER publiait l'autre. Mieux vaut le dire.
    if (!entry) {
      this.commit(
        'Ce tableau n’est pas dans la bibliothèque de l’éditeur — rechargez la page si le décalage persiste.',
      )
      return
    }
    this.level = structuredClone(entry.level)
    this.openId = id
    this.base = serializeLevel(entry.level)
    this.sel = null
    this.fitView()
    this.syncForm()
    this.renderLibrary()
    this.replieBibliotheque()
    this.commit(`« ${entry.level.name} » ouvert.`)
  }

  // La bibliothèque a-t-elle avancé pendant qu'on avait le dos tourné (un
  // autre appareil, une autre session) ? Trois cas, à chaque ouverture :
  // — le brouillon est identique à l'entrée : rien à faire ;
  // — le brouillon n'a AUCUN travail local depuis la dernière synchro :
  //   l'entrée est simplement plus récente → on la recharge, silencieusement
  //   (c'était le bug du « vieux triptyque » à l'ouverture de l'éditeur) ;
  // — le brouillon diverge : on n'écrase rien — on PRÉVIENT, et le clic
  //   dans la séquence reste le geste qui charge la dernière version.
  private rattrapeBibliotheque(): void {
    const entry = this.openId
      ? this.library.find((l) => l.id === this.openId)
      : // vieux brouillons d'avant le lien persistant : on retrouve l'entrée
        // par le CODE du tableau — au pire, l'avertissement sera de trop
        this.library.find((l) => l.level.code === this.level.code)
    if (!entry) return
    const enLib = serializeLevel(entry.level)
    const ici = serializeLevel(this.level)
    if (enLib === ici) {
      // à jour : on (re)noue simplement le lien
      this.openId = entry.id
      this.base = enLib
      this.historique.relie({ openId: this.openId, base: this.base })
      this.persist()
      return
    }
    if (this.base === ici) {
      this.level = structuredClone(entry.level)
      this.openId = entry.id
      this.base = enLib
      this.sel = null
      this.multi = []
      this.fitView()
      this.syncForm()
      this.renderLibrary()
      this.commit(
        `« ${entry.level.name} » mis à jour : la bibliothèque avait une version plus récente.`,
      )
      return
    }
    this.commit(
      `⚠ La bibliothèque a une autre version de « ${entry.level.code} » — votre brouillon local en diffère. ` +
        `Cliquez le tableau dans la séquence pour charger la dernière version (le brouillon sera remplacé), ` +
        `ou ENREGISTRER pour publier la vôtre.`,
    )
  }

  private async removeFromLibrary(id: string): Promise<void> {
    const entry = this.library.find((l) => l.id === id)
    if (!entry) return
    if (
      !confirm(
        `Supprimer « ${entry.level.name} » de la bibliothèque ? C’est définitif.`,
      )
    )
      return
    const saved = await deleteLevel(id)
    if (saved) {
      this.library = saved
      if (this.openId === id) {
        this.openId = ''
        this.base = ''
      }
      this.hooks.libraryChanged(saved)
      this.renderLibrary()
      this.commit('Tableau supprimé.')
    } else {
      this.commit('Suppression refusée : bibliothèque injoignable.')
    }
  }

  /** Enregistre dans la bibliothèque ; `asNew` crée une entrée à part. */
  private async store(asNew: boolean): Promise<void> {
    if (this.busy) return
    const errs = checkLevel(this.level).filter((v) => v.niveau === 'erreur')
    if (errs.length > 0) {
      this.commit('Corrigez les erreurs avant d’enregistrer.')
      return
    }
    let id = asNew ? '' : this.openId
    if (asNew) {
      const proposed = prompt(
        'Nom du nouveau tableau dans la bibliothèque :',
        this.level.name,
      )
      if (proposed === null) return
      this.level.name = proposed.trim().slice(0, 60) || this.level.name
      ;(this.el('ed-name') as HTMLInputElement).value = this.level.name
    }
    // Le CODE se partage (il décrit la salle, il ne l'identifie pas) — c'est
    // le NUMÉRO en tête du nom qui doit rester unique dans la séquence.
    const num = numeroTableau(this.level.name)
    const memeNumero = num
      ? this.library.find((s) => {
          if (s.id === id || estCodeHub(s.level.code)) return false
          const n = numeroTableau(s.level.name)
          return (
            n !== null && n.numero === num.numero && n.lettre === num.lettre
          )
        })
      : null
    const suivante = num
      ? num.numero +
        (num.lettre ? String.fromCharCode(num.lettre.charCodeAt(0) + 1) : 'a')
      : ''
    if (
      memeNumero &&
      !confirm(
        `Le numéro « ${num!.numero}${num!.lettre} » est déjà porté par « ${memeNumero.level.name} ».\n` +
          `Deux tableaux au même numéro se disputent la même place dans la séquence — ` +
          `une lettre en plus les départage (« ${suivante} … »).\n\n` +
          `Enregistrer quand même ?`,
      )
    ) {
      this.commit(
        'Enregistrement annulé — départagez le numéro (une lettre en plus) avant de valider.',
      )
      return
    }
    this.busy = true
    this.commit('Enregistrement…')
    const saved = await saveLevel(this.level, id, this.hooks.operator())
    this.busy = false
    if (!saved) {
      // le serveur dit POURQUOI quand il refuse (plafond de poids) ; sans
      // raison, c'est le réseau, et « injoignable » est le mot juste
      this.commit(
        `Enregistrement refusé : ${raisonDuRefus() || 'bibliothèque injoignable'}.`,
      )
      return
    }
    this.library = saved.levels
    // l'identifiant retenu vient du SERVEUR (unique, jamais un homonyme
    // écrasé) — plus de devinette par le nom
    if (saved.id) id = saved.id
    this.openId = id
    this.base = serializeLevel(this.level) // le brouillon EST la version publiée
    this.hooks.libraryChanged(saved.levels)
    this.renderLibrary()
    this.commit('Enregistré dans la bibliothèque.')
  }

  private loadJson(txt: string): void {
    let parsed: unknown
    try {
      parsed = JSON.parse(txt)
    } catch {
      this.commit('JSON illisible : vérifiez les accolades et les virgules.')
      return
    }
    const { level, rejets } = parseLevel(parsed)
    if (!level) {
      this.commit(`Chargement refusé : ${rejets[0] ?? 'document invalide'}`)
      return
    }
    // un AUTRE tableau que l'entrée ouverte : ENREGISTRER l'écraserait
    // (cf. chargement.ts) — on demande, et l'on charge détaché
    const ouvert = tableauOuvert(this.openId, this.library, this.level)
    let detache = false
    if (ouvert && issueChargement(ouvert, level) === 'demande') {
      if (!confirm(questionChargement(ouvert.name, level.name))) {
        this.commit('Chargement annulé.')
        return
      }
      this.openId = ''
      this.base = ''
      detache = true
      this.renderLibrary()
    }
    this.level = level
    this.sel = null
    this.fitView()
    this.syncForm()
    this.commit(
      (rejets.length
        ? `Chargé, ${rejets.length} pièce(s) écartée(s).`
        : 'Tableau chargé.') +
        (detache ? ` Détaché de « ${ouvert!.name} » : ENREGISTRER créera un nouveau tableau.` : ''),
    )
  }

  /** Les presets que le menu propose : ceux du banc (livrés et enregistrés ici). */
  private presetsConnus(): Preset[] {
    const vus = new Set<string>()
    const out: Preset[] = []
    for (const p of [...builtinPresets(), ...loadStoredPresets()]) {
      if (vus.has(p.title)) continue
      vus.add(p.title)
      out.push(p)
    }
    return out
  }

  /** Le menu de la physique : les presets, et l'état du tableau — celui qui
   *  correspond à ses réglages, ou « réglages propres » s'ils ne sont ceux
   *  d'aucun (un preset modifié depuis, ou un fichier venu d'ailleurs). */
  private syncPreset(): void {
    const sel = this.el('ed-preset') as HTMLSelectElement
    const presets = this.presetsConnus()
    const r = this.level.reglages
    const cle = (o: object): string => JSON.stringify(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)))
    const courant = r && Object.keys(r).length > 0 ? presets.find((p) => cle(p.params) === cle(r))?.title ?? '(propres)' : ''
    sel.innerHTML =
      `<option value="">— celle du banc —</option>` +
      (courant === '(propres)' ? `<option value="(propres)">réglages propres (${Object.keys(r!).length})</option>` : '') +
      presets.map((p) => `<option value="${p.title.replace(/"/g, '&quot;')}">${p.title} (${Object.keys(p.params).length})</option>`).join('')
    sel.value = courant
  }

  /** Les cartes imposées : le catalogue entier (livrées, contreparties,
   *  atelier ou publiées), une case par carte, les cochées d'abord dans le
   *  compte ; un identifiant que le catalogue ignore reste listé, signalé. */
  private syncCartes(): void {
    const host = this.el('ed-cartes')
    const tenues = this.level.cartes ?? []
    const cat = catalogueRecompenses()
    const echappe = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
    // `ico` est déjà du HTML : la case rendue de l'instrument (ou l'émoji
    // d'une carte perso), comme le jeu la montrera
    const case_ = (id: string, ico: string, nom: string, desc: string, inconnue = false): string =>
      `<label class="${inconnue ? 'inconnue' : ''}" title="${echappe(desc)}"><input type="checkbox" data-carte="${echappe(id)}" ${tenues.includes(id) ? 'checked' : ''} /> ${ico} ${echappe(nom)}</label>`
    const groupes: [string, (typeof cat)[number][]][] = [
      ['Livrées', cat.filter((d) => !d.contrepartie && !d.perso)],
      ['Contreparties', cat.filter((d) => d.contrepartie)],
      ['Atelier / publiées', cat.filter((d) => d.perso)],
    ]
    host.innerHTML =
      groupes
        .filter(([, l]) => l.length > 0)
        .map(([titre, l]) => `<span class="k">${titre}</span>` + l.map((d) => case_(d.id, iconeInstrumentHTML(d), d.nom, descriptionInstrument(d))).join(''))
        .join('') +
      tenues
        .filter((id) => !cat.some((d) => d.id === id))
        .map((id) => case_(id, '?', `${id} (inconnue du catalogue)`, 'Aucune carte de ce nom ici : elle ne fera rien sur ce poste.', true))
        .join('')
    const compte = this.el('ed-cartes-compte')
    compte.innerHTML =
      tenues.length === 0
        ? 'aucune'
        : tenues
            .map((id) => {
              const d = cat.find((x) => x.id === id)
              return d ? iconeInstrumentHTML(d) : '?'
            })
            .join(' ') + ` ${tenues.length}`
  }

  /** Le panneau du mini-jeu : visible sur un tableau de cibles, et à jour. */
  private syncMiniJeu(): void {
    const mj = this.level.minijeu
    const host = this.el('ed-minijeu')
    const cibles = !!mj && mj.type === 'cibles'
    host.hidden = !cibles
    if (!cibles) return
    ;(this.el('ed-mj-duree') as HTMLInputElement).value = String(mj.regles.duree)
    ;(this.el('ed-mj-p1') as HTMLInputElement).value = String(mj.regles.paliers[0])
    ;(this.el('ed-mj-p2') as HTMLInputElement).value = String(mj.regles.paliers[1])
    ;(this.el('ed-mj-p3') as HTMLInputElement).value = String(mj.regles.paliers[2])
  }

  private syncForm(): void {
    ;(this.el('ed-name') as HTMLInputElement).value = this.level.name
    ;(this.el('ed-code') as HTMLInputElement).value = this.level.code
    this.peintBiome()
    ;(this.el('ed-par') as HTMLInputElement).value = String(this.level.par ?? 3)
    ;(this.el('ed-bxmin') as HTMLInputElement).value = String(
      this.level.bounds.minX,
    )
    ;(this.el('ed-bxmax') as HTMLInputElement).value = String(
      this.level.bounds.maxX,
    )
    ;(this.el('ed-bymin') as HTMLInputElement).value = String(
      this.level.bounds.minY,
    )
    ;(this.el('ed-bymax') as HTMLInputElement).value = String(
      this.level.bounds.maxY,
    )
    ;(this.el('ed-dashs') as HTMLInputElement).value =
      this.level.dashBudget === undefined ? '' : String(this.level.dashBudget)
    this.syncPreset()
    this.syncCartes()
    this.syncMiniJeu()
    ;(this.el('ed-etats') as HTMLSelectElement).value =
      this.level.etats === 'libres' ? 'libres' : 'cycle'
    ;(this.el('ed-exige-glace') as HTMLInputElement).checked =
      this.level.exige?.includes('glace') ?? false
    ;(this.el('ed-exige-vapeur') as HTMLInputElement).checked =
      this.level.exige?.includes('vapeur') ?? false
    ;(this.el('ed-plafond') as HTMLInputElement).value =
      this.level.plafond ?? ''
    ;(this.el('ed-sol-modules') as HTMLInputElement).checked =
      this.level.coque === 'structures'
    ;(this.el('ed-raccords') as HTMLInputElement).checked =
      this.level.raccords !== 'aucun'
    ;(this.el('ed-brume') as HTMLInputElement).value =
      this.level.brume === undefined || this.level.brume === 0
        ? ''
        : String(Math.round(this.level.brume * 100))
    ;(this.el('ed-lum-generale') as HTMLInputElement).value =
      this.level.ambiante === undefined
        ? ''
        : String(Math.round(this.level.ambiante * 100))
    // les menus se REMPLISSENT à chaque synchro : une cinématique composée
    // au montage pendant qu'on édite apparaît dès le retour au tableau
    const cines = this.hooks.cines?.() ?? []
    const seqs = this.hooks.sequences?.() ?? []
    this.el('ed-cine-avant').innerHTML = optionsCodes(
      cines,
      this.level.cineAvant ?? '',
    )
    this.el('ed-cine-apres').innerHTML = optionsCodes(
      cines,
      this.level.cineApres ?? '',
    )
    this.el('ed-sequence').innerHTML = optionsCodes(
      seqs,
      this.level.sequence ?? '',
    )
    ;(this.el('ed-journal') as HTMLTextAreaElement).value = this.level.journal
    ;(this.el('ed-ambiance') as HTMLSelectElement).value =
      this.level.ambiance ?? ''
    this.syncProps()
    this.validate()
    this.majLectureCode()
  }

  /** La LECTURE du code, sous le champ : la convention atelier décodée en
   * clair (« début de run · glace · difficulté 2 »), un signalement quand
   * le code sort de la convention, et le NUMÉRO d'ordre lu en tête du nom.
   * Un même code sur plusieurs salles est normal — le code décrit, c'est le
   * numéro qui range (son doublon s'alerte à l'ENREGISTREMENT). */
  private majLectureCode(): void {
    const el = this.host.querySelector('#ed-code-lecture') as HTMLElement | null
    if (!el) return
    const code = this.level.code.trim()
    if (estCodeHub(code)) {
      el.className = 'ed-code-lecture ok'
      el.textContent =
        code.toUpperCase() === CODE_HUB
          ? 'Code réservé : ce tableau devient le LABORATOIRE (hors séquence).'
          : `Chantier de hub : hors séquence tant qu’il ne s’appelle pas ${CODE_HUB}.`
      return
    }
    const num = numeroTableau(this.level.name)
    const ordre = num
      ? ` Ordre : numéro ${num.numero}${num.lettre}, lu en tête du nom.`
      : ' Le nom ne commence pas par un numéro : la salle se range à la main.'
    const d = decodeCodeAtelier(code)
    if (d) {
      el.className = 'ed-code-lecture ok'
      el.textContent =
        `Code atelier — ${MOMENT_NOMS[d.moment]} · ` +
        `mécanique : ${MECANIQUE_NOMS[d.mecanique]} · difficulté ${d.difficulte}.` +
        ordre
      return
    }
    el.className = 'ed-code-lecture hors'
    el.textContent =
      `Hors convention atelier (« 111 » : moment 1-3 · mécanique 0-3 · difficulté). ` +
      `La salle se joue normalement, mais échappe aux tris et filtres par code.` +
      ordre
  }

  /** Panneau de propriétés de l'objet sélectionné. */
  /** LE PANNEAU DE L'ATELIER : ce qu'est l'élément choisi (son nom, sa
   *  phrase), ses paliers en boutons, ses liens, et la corbeille. Chaque
   *  geste passe par commit : historique, brouillon, vérification. */
  /** LA GOMME EN MAIN, dans la colonne de droite : son inclinaison. Une
   *  zone oblique se gomme en inclinant la gomme, puis en glissant comme
   *  d'habitude — le tracé se peint tel qu'il effacera. Le concepteur a en
   *  plus un champ au degré près ; l'atelier du joueur, des paliers. */
  private blocGomme(degre: boolean): string {
    const a = angleGomme(this.gommeAngle)
    const presets = [-60, -45, -30, -15, 0, 15, 30, 45, 60]
    const pinceau = this.gommeMode === 'pinceau'
    const tailles = [16, 32, 48, 96, 192]
    return (
      `<div class="ed-pal-tete"><small>Outil</small><b>Gomme</b>` +
      (pinceau
        ? `<p>Promenez le pinceau sur la salle, bouton tenu : tout ce qu'il touche est effacé. Le carré en pointillé sous la souris montre sa taille.</p></div>`
        : `<p>Glissez sur la salle : tout ce que la zone couvre est effacé. Pour gommer en OBLIQUE, inclinez la gomme ci-dessous, ou prenez l'angle d'une pièce penchée pour la raccourcir proprement.</p></div>`) +
      `<fieldset class="ed-pal"><legend>Geste</legend><div class="ed-pal-choix">` +
      `<button type="button" class="ed-pal-btn${pinceau ? '' : ' on'}" aria-pressed="${!pinceau}" data-gomme-mode="zone">Zone</button>` +
      `<button type="button" class="ed-pal-btn${pinceau ? ' on' : ''}" aria-pressed="${pinceau}" data-gomme-mode="pinceau">Pinceau</button>` +
      `</div></fieldset>` +
      (pinceau
        ? `<fieldset class="ed-pal"><legend>Taille du pinceau : ${this.gommeTaille}</legend>` +
          `<div class="ed-pal-choix" style="flex-wrap:wrap">` +
          tailles
            .map(
              (v) =>
                `<button type="button" class="ed-pal-btn${v === this.gommeTaille ? ' on' : ''}" style="flex:1 0 18%" aria-pressed="${v === this.gommeTaille}" data-gomme-taille="${v}">${v}</button>`,
            )
            .join('') +
          `</div>` +
          `<div class="ed-pal-choix" style="margin-top:6px">` +
          `<button type="button" class="ed-pal-btn" data-gomme-fois="0.5">Plus fin</button>` +
          `<button type="button" class="ed-pal-btn" data-gomme-fois="2">Plus large</button>` +
          `</div></fieldset>` +
          (degre
            ? `<label class="ed-f"><span>Taille (u)</span><input type="number" step="4" min="4" max="1024" id="p-gomme-taille" value="${this.gommeTaille}" /></label>`
            : '')
        : '') +
      `<fieldset class="ed-pal"><legend>Inclinaison : ${a}°</legend>` +
      `<div class="ed-pal-choix" style="flex-wrap:wrap">` +
      presets
        .map(
          (v) =>
            `<button type="button" class="ed-pal-btn${v === a ? ' on' : ''}" style="flex:1 0 28%" aria-pressed="${v === a}" data-gomme-angle="${v}">${v > 0 ? '+' : ''}${v}°</button>`,
        )
        .join('') +
      `</div>` +
      `<div class="ed-pal-choix" style="margin-top:6px">` +
      `<button type="button" class="ed-pal-btn" data-gomme-pas="-5">−5°</button>` +
      `<button type="button" class="ed-pal-btn" data-gomme-pas="5">+5°</button>` +
      `</div></fieldset>` +
      (degre
        ? `<label class="ed-f"><span>Angle (°)</span><input type="number" step="1" min="-90" max="90" id="p-gomme-angle" value="${a}" /></label>`
        : '') +
      `<button type="button" class="ed-btn" id="p-gomme-prend">${this.gommePrendAngle ? 'Cliquez une pièce…' : 'Prendre l’angle d’une pièce'}</button>` +
      `<p class="ed-empty" style="margin-top:12px">Trop de blocs après avoir beaucoup gommé ? Les morceaux voisins de même matière peuvent être recollés : la salle reste identique, avec moins de pièces.</p>` +
      `<button type="button" class="ed-btn" id="p-gomme-recolle">Recoller les morceaux (${this.level.boxes.length} blocs)</button>`
    )
  }

  private bindGomme(host: HTMLElement): void {
    const regle = (v: number): void => {
      this.gommeAngle = angleGomme(v)
      this.gommePrendAngle = false
      this.status(
        this.gommeAngle
          ? `Gomme inclinée à ${this.gommeAngle}° : glissez pour tracer la zone.`
          : 'Gomme droite : glissez pour tracer la zone.',
      )
      this.syncProps()
    }
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-gomme-mode]')))
      b.addEventListener('click', () => {
        this.gommeMode = b.dataset.gommeMode === 'pinceau' ? 'pinceau' : 'zone'
        this.status(
          this.gommeMode === 'pinceau'
            ? `Gomme en pinceau (${this.gommeTaille}) : promenez-la, bouton tenu.`
            : 'Gomme en zone : glissez pour tracer la zone.',
        )
        this.syncProps()
        this.draw()
        // la bascule Pinceau de la barre du joueur suit ce choix
        if (this.joueur) this.peintDock()
      })
    const taille = (v: number): void => {
      this.gommeTaille = Math.max(4, Math.min(1024, Math.round(v)))
      this.status(`Pinceau : ${this.gommeTaille} unités.`)
      this.syncProps()
      this.draw()
    }
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-gomme-taille]')))
      b.addEventListener('click', () => taille(Number(b.dataset.gommeTaille)))
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-gomme-fois]')))
      b.addEventListener('click', () => taille(this.gommeTaille * Number(b.dataset.gommeFois)))
    host.querySelector<HTMLInputElement>('#p-gomme-taille')?.addEventListener('change', (e) => {
      const v = Number((e.target as HTMLInputElement).value)
      if (Number.isFinite(v) && v > 0) taille(v)
    })
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-gomme-angle]')))
      b.addEventListener('click', () => regle(Number(b.dataset.gommeAngle)))
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-gomme-pas]')))
      b.addEventListener('click', () => regle(angleGomme(this.gommeAngle) + Number(b.dataset.gommePas)))
    host.querySelector<HTMLInputElement>('#p-gomme-angle')?.addEventListener('change', (e) => {
      const v = Number((e.target as HTMLInputElement).value)
      if (Number.isFinite(v)) regle(v)
    })
    host.querySelector('#p-gomme-recolle')?.addEventListener('click', () => this.recollerTableau())
    host.querySelector('#p-gomme-prend')?.addEventListener('click', () => {
      this.gommePrendAngle = !this.gommePrendAngle
      this.status(
        this.gommePrendAngle
          ? 'Cliquez la pièce dont la gomme doit prendre l’angle.'
          : '',
      )
      this.syncProps()
    })
  }

  /** RECOLLER LES MORCEAUX (05/12) : un tableau émietté par la gomme —
   *  « 575 / 159 blocs » chez JuC137 — retrouve des pièces d'un seul
   *  tenant. Même matière, même habillage, même angle : les voisins se
   *  fondent (gomme.ts, recoller). Un cran d'historique : Annuler le défait. */
  private recollerTableau(): void {
    const avant = this.level.boxes.length
    const apres = recoller(this.level.boxes)
    if (apres.length >= avant) {
      this.status('Recoller : rien à recoller — aucune pièce n’a de voisine de même nature.')
      return
    }
    this.level.boxes = apres
    this.sel = null
    this.multi = []
    this.commit(`Morceaux recollés : ${avant} → ${apres.length} blocs.`)
  }

  /** Un pinceau est-il en main (gomme en pinceau, ou pinceau de parois) ?
   *  Sa pointe suit alors la souris. */
  /** LA BASCULE FORME ⇄ PINCEAU de la barre du joueur : la gomme change de
   *  geste ; une paroi (rectangle ou moule) devient le pinceau de sa
   *  matière ; le pinceau rend la forme qu'on tenait avant lui. Tout autre
   *  outil en main (sélection, zone, laser…) prend le pinceau de parois
   *  dans la dernière matière choisie. Passe par les boutons d'origine :
   *  même porte du profil, même logique de pose. */
  private basculePinceau(): void {
    const suite = basculePinceau(
      { ...this.tool, gommeMode: this.gommeMode },
      this.formeAvantPinceau,
      this.matiereCourante,
    )
    if ('gomme' in suite) {
      this.gommeMode = suite.gomme
      this.status(
        this.gommeMode === 'pinceau'
          ? `Gomme en pinceau (${this.gommeTaille}) : promenez-la, bouton tenu.`
          : 'Gomme en zone : glissez pour tracer la zone.',
      )
      this.syncProps()
      this.draw()
      return
    }
    this.formeAvantPinceau = suite.formeAvant
    this.host.querySelector<HTMLElement>(`.ed-tool[data-tool="${suite.outil}"]`)?.click()
  }

  private pinceauEnMain(): boolean {
    return (this.tool.kind === 'gomme' && this.gommeMode === 'pinceau') || this.tool.kind === 'pinceau'
  }

  /** PEINDRE UNE PAROI (05/12) : le trait devient de la matière courante,
   *  redressé et dit en peu de blocs (pinceauParoi.ts). Un cran d'historique ;
   *  le pinceau reste en main, on peint en série. */
  /** Le rayon (monde) sous lequel le bout du trait s'accroche : une
   *  demi-pointe, et jamais moins de 14 pixels d'écran (au doigt comme au
   *  stick, une cible plus fine ne se vise pas). */
  private rayonAccroche(): number {
    return Math.max(this.pinceauTaille / 2, 14 / this.zoom)
  }

  /** Ce que le pinceau MONTRE avant de poser : l'axe de symétrie et les
   *  reflets du geste en cours, la forme reconnue (son contour parfait et
   *  son nom, avant de relâcher), l'arc en trois points qui suit la souris. */
  private dessineAidesPinceau(g: CanvasRenderingContext2D): void {
    const ligne = (pts: { x: number; y: number }[], ferme: boolean): void => {
      pts.forEach((p, i) => {
        const e = this.toScreen(p.x, p.y)
        if (i === 0) g.moveTo(e.sx, e.sy)
        else g.lineTo(e.sx, e.sy)
      })
      if (ferme) g.closePath()
    }
    const arcPts = (a: { centre: { x: number; y: number }; rayon: number; milieu: number; demi: number }): { x: number; y: number }[] => {
      const n = 48
      return Array.from({ length: n + 1 }, (_, k) => {
        const t = ((a.milieu - a.demi + (2 * a.demi * k) / n) * Math.PI) / 180
        return { x: a.centre.x + a.rayon * Math.cos(t), y: a.centre.y + a.rayon * Math.sin(t) }
      })
    }
    const T = this.miroirs()
    // l'axe (ou les deux axes) de la symétrie
    if (T.length > 1) {
      const b = this.level.bounds
      const { x: cx, y: cy } = centreSymetrie(b, this.axeSymetrie)
      const tenu = this.axeEnMain || this.drag?.mode === 'axe'
      g.save()
      g.setLineDash([10, 6])
      g.strokeStyle = tenu ? 'rgba(214,200,255,0.95)' : 'rgba(180,160,255,0.75)'
      g.lineWidth = tenu ? 2.5 : 1.5
      g.beginPath()
      if (this.pinceauSymetrie !== 'horizontale') ligne([{ x: cx, y: b.minY }, { x: cx, y: b.maxY }], false)
      if (this.pinceauSymetrie !== 'verticale') ligne([{ x: b.minX, y: cy }, { x: b.maxX, y: cy }], false)
      g.stroke()
      // LA POIGNÉE : un losange au croisement (ou au milieu du trait seul),
      // pour dire que l'axe se prend — on la tire, ou toute la ligne
      g.setLineDash([])
      const px = this.pinceauSymetrie === 'horizontale' ? (b.minX + b.maxX) / 2 : cx
      const py = this.pinceauSymetrie === 'verticale' ? (b.minY + b.maxY) / 2 : cy
      const s = this.toScreen(px, py)
      const r = tenu ? 9 : 7
      g.beginPath()
      g.moveTo(s.sx, s.sy - r)
      g.lineTo(s.sx + r, s.sy)
      g.lineTo(s.sx, s.sy + r)
      g.lineTo(s.sx - r, s.sy)
      g.closePath()
      g.fillStyle = tenu ? 'rgba(214,200,255,0.95)' : 'rgba(180,160,255,0.8)'
      g.strokeStyle = 'rgba(20,16,40,0.9)'
      g.lineWidth = 1.5
      g.fill()
      g.stroke()
      g.restore()
    }
    const col = MAT_COLORS[this.matiereCourante] ?? '#4a6b80'
    // le trait libre en cours : ses reflets, et la forme qu'il devient
    if (this.drag?.mode === 'pinceau') {
      const pts = this.drag.pts
      g.save()
      g.strokeStyle = col
      g.globalAlpha = 0.6
      g.lineWidth = Math.max(1.5, this.pinceauTaille * this.zoom * 0.35)
      g.lineCap = 'round'
      for (const f of T.slice(1)) {
        g.beginPath()
        ligne(pts.map(f), false)
        g.stroke()
      }
      g.restore()
      const fr = this.pinceauFormes === 'non' ? null : reconnaisForme(pts, this.pinceauTaille)
      if (fr) {
        g.save()
        g.strokeStyle = '#6dffb8'
        g.lineWidth = 2
        g.setLineDash([6, 4])
        g.beginPath()
        let etiquette = { x: 0, y: 0 }
        if (fr.sorte === 'polygone') {
          ligne(fr.sommets, true)
          etiquette = fr.sommets.reduce((m, p) => (p.y > m.y ? p : m), fr.sommets[0])
        } else if (fr.sorte === 'ellipse') {
          const n = 64
          const a = (fr.angle * Math.PI) / 180
          ligne(
            Array.from({ length: n }, (_, k) => {
              const t = (2 * Math.PI * k) / n
              const x = fr.a * Math.cos(t)
              const y = fr.b * Math.sin(t)
              return { x: fr.centre.x + x * Math.cos(a) - y * Math.sin(a), y: fr.centre.y + x * Math.sin(a) + y * Math.cos(a) }
            }),
            true,
          )
          etiquette = { x: fr.centre.x, y: fr.centre.y + Math.max(fr.a, fr.b) }
        } else {
          for (const a of fr.arcs) ligne(arcPts(a), false)
          etiquette = arcPts(fr.arcs[0])[0]
        }
        g.stroke()
        g.setLineDash([])
        const e = this.toScreen(etiquette.x, etiquette.y)
        g.font = '600 12px ui-monospace, monospace'
        g.fillStyle = '#6dffb8'
        g.fillText(`${fr.nom} — relâchez`, e.sx + 8, e.sy - 10)
        g.restore()
      }
    }
    // l'arc en trois points : la corde pendant le glisser, puis l'arc qui
    // passe par la souris
    const arc = this.drag?.mode === 'arc3' ? { a: this.drag.a, b: this.drag.b, c: null } : this.arcAttente ? { ...this.arcAttente, c: this.souris } : null
    if (arc) {
      g.save()
      g.strokeStyle = col
      g.globalAlpha = 0.75
      g.lineWidth = Math.max(2, this.pinceauTaille * this.zoom)
      g.lineCap = this.pinceauPointe === 'ronde' ? 'round' : 'butt'
      for (const f of T) {
        g.beginPath()
        const ac = arc.c ? arcEntre(f(arc.a), f(arc.b), f(arc.c)) : null
        if (ac) ligne(arcPts(ac), false)
        else ligne([f(arc.a), f(arc.b)], false)
        g.stroke()
      }
      g.restore()
      for (const p of [arc.a, arc.b]) {
        const e = this.toScreen(p.x, p.y)
        g.beginPath()
        g.arc(e.sx, e.sy, 4, 0, Math.PI * 2)
        g.fillStyle = '#ffd76a'
        g.fill()
      }
    }
  }

  /** Met la sélection multiple À L'ÉCHELLE autour de son centre : chaque
   *  pièce garde sa forme, son angle et sa place relative — un triangle fait
   *  de deux coins reste un triangle. Les éléments qui ne sont pas des
   *  pièces (pastilles, lampes…) suivent sans changer de taille. */
  private echelleMulti(k: number): void {
    const boites = this.multi.map((m) => this.boundsOf(m)).filter((b): b is NonNullable<typeof b> => !!b)
    if (!boites.length) return
    const cx = (Math.min(...boites.map((b) => b.minX)) + Math.max(...boites.map((b) => b.maxX))) / 2
    const cy = (Math.min(...boites.map((b) => b.minY)) + Math.max(...boites.map((b) => b.maxY))) / 2
    const r = (v: number): number => Math.round(v * 1000) / 1000
    for (const m of this.multi) {
      if (m?.kind === 'box') {
        const b = this.level.boxes[m.index]
        if (!b) continue
        const bx = (b.minX + b.maxX) / 2
        const by = (b.minY + b.maxY) / 2
        const hx = ((b.maxX - b.minX) / 2) * k
        const hy = ((b.maxY - b.minY) / 2) * k
        const nx = cx + (bx - cx) * k
        const ny = cy + (by - cy) * k
        b.minX = r(nx - hx)
        b.maxX = r(nx + hx)
        b.minY = r(ny - hy)
        b.maxY = r(ny + hy)
        continue
      }
      const b = this.boundsOf(m)
      if (!b || !m) continue
      const bx = (b.minX + b.maxX) / 2
      const by = (b.minY + b.maxY) / 2
      this.moveSelBy(m, cx + (bx - cx) * k - bx, cy + (by - cy) * k - by)
    }
    this.commit(k > 1 ? 'Sélection agrandie de 10 %.' : 'Sélection réduite de 10 %.')
  }

  /** Les MIROIRS de la symétrie : l'identité d'abord, puis les reflets
   *  autour de l'axe (placé, ou le milieu de la salle). */
  private miroirs(): ((p: { x: number; y: number }) => { x: number; y: number })[] {
    return miroirsAutour(this.pinceauSymetrie, centreSymetrie(this.level.bounds, this.axeSymetrie))
  }

  /** « Placer l'axe » est-il enfoncé ? (main.ts : la croix de la manette
   *  pousse alors l'axe au lieu de zoomer) */
  axeEnCours(): boolean {
    return this.axeEnMain && this.tool.kind === 'pinceau' && this.pinceauSymetrie !== 'non'
  }

  /** Enfonce ou relâche « Placer l'axe ». */
  basculeAxe(oui = !this.axeEnMain): void {
    this.axeEnMain = oui && this.pinceauSymetrie !== 'non'
    this.syncProps()
    this.status(
      this.axeEnMain
        ? 'Placer l’axe : touchez ou glissez dans la salle, l’axe vient là.' +
            (this.manetteBranchee() ? ' Manette : la croix le pousse.' : '') +
            ' Échap ou le bouton pour finir.'
        : this.messageAxe(),
    )
    this.draw()
  }

  /** L'axe ramené au milieu de la salle. */
  axeAuMilieu(): void {
    this.axeSymetrie = null
    this.status('Axe de la symétrie au milieu de la salle.')
    this.draw()
  }

  /** LA MANETTE, « Placer l'axe » enfoncé : un cran de la croix pousse
   *  l'axe d'un carreau de grille. */
  pousseAxeSym(axe: 'x' | 'y', sens: number): void {
    if (!this.axeEnCours()) return
    const b = this.level.bounds
    const c = centreSymetrie(b, this.axeSymetrie)
    const n = pousseAxe(b, c, this.pinceauSymetrie, axe, sens * this.grid)
    if (n.x === c.x && n.y === c.y) return
    this.axeSymetrie = n
    this.status(this.messageAxe())
    this.draw()
  }

  /** L'axe tenu par `prise`, amené au point visé (grille, milieu aimanté). */
  private amenerAxe(prise: PriseAxe, w: { x: number; y: number }): void {
    const b = this.level.bounds
    this.axeSymetrie = placeAxe(
      b,
      centreSymetrie(b, this.axeSymetrie),
      prise,
      w,
      this.snap ? this.grid : 0,
      10 / this.zoom,
    )
  }

  private messageAxe(): string {
    const b = this.level.bounds
    const c = centreSymetrie(b, this.axeSymetrie)
    const m = { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 }
    const ecart = (v: number, mil: number, plus: string, moins: string): string =>
      Math.abs(v - mil) < 0.5 ? 'au milieu' : `${Math.round(Math.abs(v - mil))} ${v > mil ? plus : moins} du milieu`
    const morceaux: string[] = []
    if (this.pinceauSymetrie === 'verticale' || this.pinceauSymetrie === 'double')
      morceaux.push(`axe vertical ${ecart(c.x, m.x, 'à droite', 'à gauche')}`)
    if (this.pinceauSymetrie === 'horizontale' || this.pinceauSymetrie === 'double')
      morceaux.push(`axe horizontal ${ecart(c.y, m.y, 'au-dessus', 'au-dessous')}`)
    return `Symétrie : ${morceaux.join(', ')}.`
  }

  /** La matière courante, en modèle de pièce. */
  private modelePinceau(): ObstacleBox {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, material: this.matiereCourante }
  }

  /** Le TRAIT LIBRE posé (et ses reflets) : une forme reconnue devient
   *  parfaite et reste SÉLECTIONNÉE (on la déplace, l'agrandit, la réduit) ;
   *  sinon le trait se peint redressé, comme avant. */
  private peindre(pts: { x: number; y: number }[], reglage: ReglageTrait = {}): void {
    const avant = this.level.boxes.length
    let boxes = this.level.boxes
    const posees: ObstacleBox[] = []
    let fondues = 0
    let forme: FormeReconnue | null = null
    const T = this.miroirs()
    const transpose = <A extends { x: number; y: number }>(a: A | null | undefined, f: (p: { x: number; y: number }) => { x: number; y: number }): A | null =>
      a ? { ...a, ...f(a) } : null
    for (const f of T) {
      const P = pts.map(f)
      const r: ReglageTrait = { ...reglage, debut: transpose(reglage.debut, f), fin: transpose(reglage.fin, f) }
      const fr = this.pinceauFormes === 'non' ? null : reconnaisForme(P, this.pinceauTaille)
      if (fr) {
        forme = forme ?? fr
        const neuves = this.piecesDeForme(fr)
        if (neuves.trait) {
          // en contour, le polygone parfait se peint comme un trait,
          // sans plus rien redresser
          const bilan = peindreParoi(boxes, neuves.trait, this.pinceauTaille, this.pinceauPointe, this.modelePinceau(), this.level.bounds, {
            force: 'aucun',
          })
          const nouv = bilan.boxes.filter((q) => !boxes.includes(q))
          boxes = bilan.boxes
          fondues += bilan.fondues
          posees.push(...nouv)
        } else {
          boxes = [...boxes, ...neuves.pieces]
          posees.push(...neuves.pieces)
        }
        continue
      }
      const bilan = peindreParoi(boxes, P, this.pinceauTaille, this.pinceauPointe, this.modelePinceau(), this.level.bounds, r)
      boxes = bilan.boxes
      fondues += bilan.fondues
    }
    if (boxes.length === avant && fondues === 0 && posees.length === 0) {
      this.status('Pinceau : rien à peindre ici (hors de la salle ?).')
      return
    }
    this.level.boxes = boxes
    const delta = boxes.length - avant
    const max = MAX_BOXES - 1
    const nom = MATERIAL_NAMES[this.matiereCourante] ?? 'Paroi'
    const blocs = `${delta >= 0 ? '+' : ''}${delta} bloc${Math.abs(delta) > 1 ? 's' : ''}`
    const budget = ` — ${boxes.length} / ${max} blocs.` + (boxes.length > max ? ' Au-delà du budget : Ctrl+Z, ou des formes plus simples.' : '')
    if (forme) {
      // la forme parfaite reste en main, pour la déplacer et la régler
      this.selectionnePosees(posees)
      this.setTool({ kind: 'select' })
      const nomF = (forme as FormeReconnue).nom
      this.commit(
        `Forme reconnue : ${nomF}${this.pinceauFormes === 'contour' ? ' en contour' : ''} (${nom}), ${blocs}${budget} ` +
          `Elle reste sélectionnée : glissez-la, ses poignées l’agrandissent ; « Pinceau » pour repeindre.`,
      )
      return
    }
    this.sel = null
    this.multi = []
    this.commit(
      `${nom} peinte : ${blocs}` +
        (fondues > 0 ? `, fondue avec ${fondues} paroi${fondues > 1 ? 's' : ''} voisine${fondues > 1 ? 's' : ''}` : '') +
        budget,
    )
  }

  /** Les pièces d'une forme reconnue, selon le réglage Pleines / Contour. */
  private piecesDeForme(f: FormeReconnue): { pieces: ObstacleBox[]; trait?: { x: number; y: number }[] } {
    const m = this.modelePinceau()
    if (this.pinceauFormes !== 'contour') return { pieces: piecesPleines(f, m, this.pinceauTaille, this.pinceauPointe) }
    const c = contourDe(f)
    if ('trait' in c) return { pieces: [], trait: c.trait }
    if ('arcs' in c) return { pieces: c.arcs.map((a) => pieceArc(a, this.pinceauTaille, m, this.pinceauPointe)) }
    return { pieces: [pieceAnneau(c.anneau, this.pinceauTaille, m)] }
  }

  /** Sélectionne les pièces qu'on vient de poser (une : sa sélection et
   *  ses poignées ; plusieurs : la sélection multiple, qui se déplace et se
   *  met à l'échelle d'un bloc). */
  private selectionnePosees(posees: readonly ObstacleBox[]): void {
    const sels: Sel[] = posees
      .map((q) => this.level.boxes.indexOf(q))
      .filter((i) => i >= 0)
      .map((index) => ({ kind: 'box' as const, index }))
    this.multi = sels.length > 1 ? sels : []
    this.sel = sels[sels.length - 1] ?? null
  }

  /** L'ARC EN TROIS POINTS (et ses reflets) : de a à b, en passant par c. */
  private poseArc3(a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }): void {
    const m = this.modelePinceau()
    const posees: ObstacleBox[] = []
    for (const f of this.miroirs()) {
      const arc = arcEntre(f(a), f(b), f(c))
      // trois points alignés : une planche droite de a à b
      posees.push(
        arc ? pieceArc(arc, this.pinceauTaille, m, this.pinceauPointe) : piece(f(a), f(b), this.pinceauTaille, m, this.pinceauPointe === 'ronde' ? FORME_CAPSULE : FORME_RECT),
      )
    }
    this.level.boxes = [...this.level.boxes, ...posees]
    this.selectionnePosees(posees)
    const n = this.level.boxes.length
    this.commit(
      `Arc posé (${MATERIAL_NAMES[this.matiereCourante] ?? 'Paroi'}) : +${posees.length} bloc${posees.length > 1 ? 's' : ''} — ${n} / ${MAX_BOXES - 1} blocs. Glissez d’un bout à l’autre pour le suivant.`,
    )
  }

  /** REMPLIR la zone fermée sous le doigt (et ses reflets). */
  private remplirZone(w: { x: number; y: number }): void {
    const m = this.modelePinceau()
    const posees: ObstacleBox[] = []
    let refus: string | undefined
    for (const f of this.miroirs()) {
      const p = f(w)
      const r = remplir(
        { bounds: this.level.bounds, boxes: [...this.level.boxes, ...posees], spawn: this.level.spawn, exit: this.level.exit },
        p.x,
        p.y,
        m,
      )
      // le reflet tombé dans la zone qu'on vient de remplir : rien à faire
      if (r.refus === 'dans-une-paroi' && posees.length) continue
      if (r.refus) {
        refus = refus ?? r.refus
        continue
      }
      posees.push(...r.pieces)
    }
    if (!posees.length) {
      this.status(
        refus === 'ouverte'
          ? 'Remplir : cette zone n’est pas fermée (elle déborde sur plus de la moitié de la salle). Fermez-la d’un trait, puis touchez dedans.'
          : refus === 'depart-ou-sas'
            ? 'Remplir : le départ ou le sas est dans cette zone — on s’y emmurerait.'
            : refus === 'trop-de-blocs'
              ? 'Remplir : cette zone demanderait trop de blocs. Simplifiez ses bords.'
              : 'Remplir : touchez DANS une zone vide fermée par des parois.',
      )
      return
    }
    this.level.boxes = [...this.level.boxes, ...posees]
    this.sel = null
    this.multi = []
    const n = this.level.boxes.length
    this.commit(
      `Zone remplie (${MATERIAL_NAMES[this.matiereCourante] ?? 'Paroi'}) : +${posees.length} bloc${posees.length > 1 ? 's' : ''} — ${n} / ${MAX_BOXES - 1} blocs.`,
    )
  }

  /** LE PINCEAU DE PAROIS EN MAIN, dans la colonne de droite : sa pointe et
   *  sa taille. La matière est celle de la dernière surface choisie, comme
   *  pour les moules. */
  private blocPinceau(degre: boolean): string {
    const ronde = this.pinceauPointe === 'ronde'
    const tailles = [16, 32, 48, 96, 192]
    const nom = MATERIAL_NAMES[this.matiereCourante] ?? 'Paroi'
    const col = MAT_COLORS[this.matiereCourante] ?? '#4a6b80'
    const choix = <K extends string>(legende: string, attr: string, courant: K, options: [K, string][]): string =>
      `<fieldset class="ed-pal"><legend>${legende}</legend><div class="ed-pal-choix" style="flex-wrap:wrap">` +
      options
        .map(
          ([v, mot]) =>
            `<button type="button" class="ed-pal-btn${v === courant ? ' on' : ''}" style="flex:1 0 22%" aria-pressed="${v === courant}" data-${attr}="${v}">${mot}</button>`,
        )
        .join('') +
      `</div></fieldset>`
    const geste = this.pinceauGeste
    // LES GESTES DE DESSIN, en tête et groupés : on choisit d'abord ce
    // qu'on fait (tracer, arc, remplir), puis comment (formes, symétrie)
    const dessin =
      choix('Geste', 'pinceau-geste', geste, [
        ['libre', 'Trait libre'],
        ['arc3', 'Arc 3 points'],
        ['remplir', 'Remplir'],
      ]) +
      `<p class="ed-empty" style="margin:0 0 8px">${
        geste === 'arc3'
          ? 'Arc : glissez d’un bout à l’autre, puis touchez le point par où l’arc passe. Échap annule.'
          : geste === 'remplir'
            ? 'Remplir : touchez dans une zone fermée par des parois, elle se remplit de la matière. Le départ et le sas restent libres.'
            : this.pinceauReconnait
              ? 'Trait libre : bouton tenu. Un carré, un triangle, un trapèze, un cercle, un serpentin… tracés à peu près deviennent parfaits.'
              : 'Trait libre : bouton tenu. Reconnaissance de forme désactivée : le trait reste tel que vous le tracez (redressé selon le réglage plus bas).'
      }</p>` +
      (geste === 'libre'
        ? choix('Reconnaissance de forme', 'pinceau-reconnait', this.pinceauReconnait ? 'oui' : 'non', [
            ['oui', 'Activée'],
            ['non', 'Désactivée'],
          ]) +
          (this.pinceauReconnait
            ? choix('Forme reconnue posée', 'pinceau-formes', this.pinceauRendu, [
                ['pleines', 'Pleine'],
                ['contour', 'En contour'],
              ])
            : '')
        : '') +
      choix('Symétrie', 'pinceau-symetrie', this.pinceauSymetrie, [
        ['non', 'Aucune'],
        ['verticale', 'Gauche ⇄ droite'],
        ['horizontale', 'Haut ⇄ bas'],
        ['double', 'Les deux'],
      ]) +
      (this.pinceauSymetrie !== 'non'
        ? `<div class="ed-pal-choix" style="margin:0 0 6px">` +
          `<button type="button" class="ed-pal-btn${this.axeEnMain ? ' on' : ''}" style="flex:1 0 45%" aria-pressed="${this.axeEnMain}" data-pinceau-axe="placer">Placer l’axe</button>` +
          `<button type="button" class="ed-pal-btn" style="flex:1 0 45%" data-pinceau-axe="milieu"${this.axeSymetrie ? '' : ' disabled'}>Au milieu</button>` +
          `</div>` +
          `<p class="ed-empty" style="margin:0 0 8px">Chaque geste se répète en miroir autour de l’axe pointillé. Tirez-le par sa ligne ou son losange` +
          (this.manetteBranchee() ? ', ou « Placer l’axe » puis la croix de la manette' : '') +
          `.</p>`
        : '')
    return (
      `<div class="ed-pal-tete"><small>Outil</small><b>Pinceau de parois</b>` +
      `<p>Dessinez des parois : trait libre, arc, remplissage, en symétrie si vous voulez. Ce que vous tracez à peu près droit ressort droit ; une forme connue ressort parfaite.</p></div>` +
      `<p class="ed-empty" style="margin:0 0 8px"><i style="display:inline-block;width:12px;height:12px;border-radius:2px;vertical-align:-1px;margin-right:6px;background:${col}"></i>Matière : <b>${nom}</b> — choisissez une autre surface pour en changer.</p>` +
      dessin +
      (geste === 'remplir' ? '' : this.blocPinceauTrait(degre, ronde, tailles))
    )
  }

  /** La pointe, le redressement et la taille : ce qui règle un TRAIT (le
   *  libre et l'arc ; le remplissage n'en a pas). */
  private blocPinceauTrait(degre: boolean, ronde: boolean, tailles: number[]): string {
    return (
      `<fieldset class="ed-pal"><legend>Pointe</legend><div class="ed-pal-choix">` +
      `<button type="button" class="ed-pal-btn${ronde ? ' on' : ''}" aria-pressed="${ronde}" data-pinceau-pointe="ronde">Ronde</button>` +
      `<button type="button" class="ed-pal-btn${ronde ? '' : ' on'}" aria-pressed="${!ronde}" data-pinceau-pointe="carree">Carrée</button>` +
      `</div></fieldset>` +
      `<p class="ed-empty" style="margin:0 0 8px">${
        ronde
          ? 'Ronde : des formes souples, aux coudes arrondis. Un bloc par segment du trait.'
          : 'Carrée : des murs nets. Peinte contre une paroi de même matière, elle s’y fond au lieu d’ajouter des blocs.'
      }</p>` +
      `<fieldset class="ed-pal"><legend>Redressement : ${FORCES_REDRESSE[this.pinceauForce].nom}</legend><div class="ed-pal-choix">` +
      (Object.keys(FORCES_REDRESSE) as ForceRedresse[])
        .map(
          (f) =>
            `<button type="button" class="ed-pal-btn${f === this.pinceauForce ? ' on' : ''}" aria-pressed="${f === this.pinceauForce}" data-pinceau-force="${f}">${FORCES_REDRESSE[f].nom}</button>`,
        )
        .join('') +
      `</div></fieldset>` +
      `<p class="ed-empty" style="margin:0 0 8px">${
        this.pinceauForce === 'aucun'
          ? 'Aucun : le trait suit la main, sans rien redresser. Il coûte plus de blocs.'
          : this.pinceauForce === 'doux'
            ? 'Doux : seuls les traits presque parfaitement droits sont redressés.'
            : this.pinceauForce === 'fort'
              ? 'Fort : tout ce qui ressemble à une droite le devient, les courbes se tendent. Le moins de blocs.'
              : 'Normal : ce qui est à peu près droit ressort droit, une courbe reste une courbe.'
      }</p>` +
      `<p class="ed-empty" style="margin:0 0 8px">Accroche : en approchant du début du trait ou d’une paroi, un anneau vert apparaît et le bout s’y colle. Alt tenu : sans accroche.</p>` +
      `<fieldset class="ed-pal"><legend>Taille du pinceau : ${this.pinceauTaille}</legend>` +
      `<div class="ed-pal-choix" style="flex-wrap:wrap">` +
      tailles
        .map(
          (v) =>
            `<button type="button" class="ed-pal-btn${v === this.pinceauTaille ? ' on' : ''}" style="flex:1 0 18%" aria-pressed="${v === this.pinceauTaille}" data-pinceau-taille="${v}">${v}</button>`,
        )
        .join('') +
      `</div>` +
      `<div class="ed-pal-choix" style="margin-top:6px">` +
      `<button type="button" class="ed-pal-btn" data-pinceau-fois="0.5">Plus fin</button>` +
      `<button type="button" class="ed-pal-btn" data-pinceau-fois="2">Plus large</button>` +
      `</div></fieldset>` +
      (degre
        ? `<label class="ed-f"><span>Taille (u)</span><input type="number" step="4" min="4" max="1024" id="p-pinceau-taille" value="${this.pinceauTaille}" /></label>`
        : '') +
      `<p class="ed-empty" style="margin-top:12px">Blocs du tableau : ${this.level.boxes.length} / ${MAX_BOXES - 1}. Un trait simple et un pinceau large coûtent moins de blocs.</p>` +
      // RECALCULER (JuC137, 08/12) : les traits peints avant le trait
      // économe restent une capsule par segment ; ce bouton les redit
      `<button type="button" class="ed-pal-btn" style="width:100%" data-pinceau-recalcule="1">Recalculer les traits</button>`
    )
  }

  private bindPinceau(host: HTMLElement): void {
    host.querySelector<HTMLElement>('[data-pinceau-recalcule]')?.addEventListener('click', () => {
      const r = recalculeTraits(this.level.boxes)
      if (r.apres >= r.avant) {
        this.status('Rien à recalculer : les traits sont déjà au plus léger.')
        return
      }
      this.level.boxes = r.boxes
      this.sel = null
      this.multi = []
      this.commit(`Traits recalculés : ${r.avant} → ${r.apres} blocs, même forme.`)
    })
    const branche = (attr: string, f: (v: string) => void): void => {
      for (const b of Array.from(host.querySelectorAll<HTMLElement>(`[data-${attr}]`)))
        b.addEventListener('click', () => {
          f(b.getAttribute(`data-${attr}`) ?? '')
          this.arcAttente = null
          this.syncProps()
          this.draw()
        })
    }
    branche('pinceau-geste', (v) => {
      this.pinceauGeste = v === 'arc3' ? 'arc3' : v === 'remplir' ? 'remplir' : 'libre'
      this.status(
        this.pinceauGeste === 'arc3'
          ? 'Arc 3 points : glissez d’un bout à l’autre, puis touchez le point par où il passe.'
          : this.pinceauGeste === 'remplir'
            ? 'Remplir : touchez dans une zone fermée par des parois.'
            : 'Trait libre : peignez, bouton tenu.',
      )
    })
    branche('pinceau-reconnait', (v) => {
      this.pinceauReconnait = v !== 'non'
      this.ecritFormes()
      this.status(
        this.pinceauReconnait
          ? 'Reconnaissance de forme activée : un carré, un cercle… tracés à peu près ressortent parfaits.'
          : 'Reconnaissance de forme désactivée : le trait reste un trait.',
      )
    })
    branche('pinceau-formes', (v) => {
      this.pinceauRendu = v === 'contour' ? 'contour' : 'pleines'
      this.ecritFormes()
      this.status(`Forme reconnue posée ${this.pinceauRendu === 'contour' ? 'en contour (des murs)' : 'pleine (un bloc)'}.`)
    })
    branche('pinceau-symetrie', (v) => {
      this.pinceauSymetrie = v === 'verticale' || v === 'horizontale' || v === 'double' ? v : 'non'
      if (this.pinceauSymetrie === 'non') this.axeEnMain = false
      this.status(this.pinceauSymetrie === 'non' ? 'Symétrie : aucune.' : 'Symétrie : chaque geste se répète en miroir. ' + this.messageAxe())
    })
    branche('pinceau-axe', (v) => {
      if (v === 'milieu') this.axeAuMilieu()
      else this.basculeAxe()
    })
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-pinceau-pointe]')))
      b.addEventListener('click', () => {
        this.pinceauPointe = b.dataset.pinceauPointe === 'carree' ? 'carree' : 'ronde'
        this.status(`Pinceau, pointe ${this.pinceauPointe === 'ronde' ? 'ronde' : 'carrée'} : peignez, bouton tenu.`)
        this.syncProps()
        this.draw()
      })
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-pinceau-force]')))
      b.addEventListener('click', () => {
        const f = b.dataset.pinceauForce as ForceRedresse
        if (!(f in FORCES_REDRESSE)) return
        this.pinceauForce = f
        this.status(`Pinceau : redressement ${FORCES_REDRESSE[f].nom.toLowerCase()}.`)
        this.syncProps()
      })
    const taille = (v: number): void => {
      this.pinceauTaille = Math.max(4, Math.min(1024, Math.round(v)))
      this.status(`Pinceau : ${this.pinceauTaille} unités.`)
      this.syncProps()
      this.draw()
    }
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-pinceau-taille]')))
      b.addEventListener('click', () => taille(Number(b.dataset.pinceauTaille)))
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-pinceau-fois]')))
      b.addEventListener('click', () => taille(this.pinceauTaille * Number(b.dataset.pinceauFois)))
    host.querySelector<HTMLInputElement>('#p-pinceau-taille')?.addEventListener('change', (e) => {
      const v = Number((e.target as HTMLInputElement).value)
      if (Number.isFinite(v) && v > 0) taille(v)
    })
  }

  private peintPaliers(host: HTMLElement, s: Sel): void {
    const esc = (t: string): string =>
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    if (!s) {
      if (this.tool.kind === 'gomme') {
        host.innerHTML = this.blocGomme(false)
        this.bindGomme(host)
        return
      }
      if (this.tool.kind === 'pinceau') {
        host.innerHTML = this.blocPinceau(false)
        this.bindPinceau(host)
        return
      }
      host.innerHTML =
        '<p class="ed-empty">Rien de choisi. Prenez un élément dans la barre, sous la salle, puis cliquez ou glissez dans la salle. Cliquez un élément posé pour le régler ; glissez-le pour le déplacer.</p>'
      return
    }
    const sj = { kind: s.kind, index: 'index' in s ? s.index : undefined }
    const outil = outilDeSelection(this.level, sj)
    const reglages = reglagesDeSelection(sj, this.level)
    const parties: string[] = [
      `<div class="ed-pal-tete"><small>${esc(outil?.famille ?? '')}</small><b>${esc(outil?.nom ?? 'Élément')}</b>` +
        (outil ? `<p>${esc(outil.phrase)}</p>` : '<p>Un élément que l’atelier ne règle pas : déplacez-le, ou mettez-le à la corbeille.</p>') +
        `</div>`,
    ]
    for (const r of reglages) {
      const courant = lisPalier(this.level, sj, r)
      parties.push(
        `<fieldset class="ed-pal"><legend>${esc(r.nom)}</legend><div class="ed-pal-choix">` +
          r.paliers
            .map(
              (p, i) =>
                `<button type="button" class="ed-pal-btn${i === courant ? ' on' : ''}" aria-pressed="${i === courant}" data-reglage="${r.id}" data-palier="${i}">${esc(p.label)}</button>`,
            )
            .join('') +
          `</div></fieldset>`,
      )
    }
    if (s.kind === 'label') {
      const texte = this.level.labels[s.index]?.text ?? ''
      parties.push(
        `<label class="ed-f"><span>Texte (40 signes)</span><input id="pj-texte" maxlength="40" value="${esc(texte)}" /></label>`,
      )
    }
    const nomCommande = (c: { kind: string; index?: number }): string =>
      `${c.kind === 'cible' ? 'Pastille' : 'Coupelle'} nº ${(c.index ?? 0) + 1}`
    if (s.kind === 'porte' || s.kind === 'chasse') {
      const cmds = commandesDe(this.level, sj)
      parties.push(
        `<div class="ed-pal-liens"><span>COMMANDÉE PAR</span>` +
          (cmds.length
            ? cmds.map((c) => `<p>${nomCommande(c)}</p>`).join('')
            : `<p class="ed-empty">Aucune commande : ${s.kind === 'porte' ? 'elle reste dans son état de repos' : 'elle souffle en permanence'}.</p>`) +
          `<button type="button" class="ed-btn" id="pj-relier">${this.relierVers ? 'Cliquez une pastille ou une coupelle…' : 'Relier une commande'}</button>` +
          (cmds.length ? `<button type="button" class="ed-btn" id="pj-couper">Couper les liens</button>` : '') +
          `</div>`,
      )
    }
    if (s.kind === 'cible' || s.kind === 'coupelle') {
      parties.push(
        `<p class="ed-empty">Pour qu’elle ouvre quelque chose : choisissez la porte (ou la chasse), puis « Relier une commande », puis cliquez celle-ci.</p>`,
      )
    }
    if (s.kind !== 'exit' && s.kind !== 'spawn') {
      parties.push(
        `<button type="button" class="ed-btn" id="pj-dupliquer">Dupliquer (D)</button>` +
          `<button type="button" class="ed-danger" id="p-del">Supprimer (Ctrl+Z pour annuler)</button>`,
      )
    }
    host.innerHTML = parties.join('')

    for (const b of Array.from(host.querySelectorAll<HTMLButtonElement>('[data-reglage]'))) {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.palier)
        const r = reglages.find((x) => x.id === b.dataset.reglage)
        const neuf = posePalier(this.level, sj, b.dataset.reglage ?? '', i)
        if (!neuf || !r) return
        this.level = neuf
        this.commit(`${r.nom} : ${r.paliers[i].label}.`)
      })
    }
    host.querySelector('#pj-texte')?.addEventListener('change', (e) => {
      if (s.kind !== 'label' || !this.level.labels[s.index]) return
      // la règle de l'éditeur : des MAJUSCULES, 40 signes
      this.level.labels[s.index].text = (e.target as HTMLInputElement).value.toUpperCase().slice(0, 40)
      this.commit('Texte changé.')
    })
    host.querySelector('#pj-relier')?.addEventListener('click', () => {
      this.relierVers = s
      this.status('Cliquez la pastille ou la coupelle qui la commandera.')
      this.syncProps()
    })
    host.querySelector('#pj-couper')?.addEventListener('click', () => {
      const neuf = coupeLiens(this.level, sj)
      if (!neuf) return
      this.level = neuf
      this.commit('Liens coupés.')
    })
    host.querySelector('#pj-dupliquer')?.addEventListener('click', () => this.duplicateSel())
    host.querySelector('#p-del')?.addEventListener('click', () => this.deleteSel())
  }

  private syncProps(): void {
    const host = this.el('ed-props')
    // sélection multiple : le panneau devient l'atelier d'ALIGNEMENT
    if (this.multi.length > 1) {
      host.innerHTML =
        `<div class="ed-props-head">${this.multi.length} éléments sélectionnés</div>` +
        `<p class="ed-empty">Maj + clic pour ajouter ou retirer (Maj + glisser dans le vide : un cadre de plus). Glissez l’un d’eux : tout se déplace ensemble. Ctrl+C copie, Ctrl+V colle sous la souris.</p>` +
        `<div class="ed-fields">` +
        this.blocPressePapier() +
        // AGRANDIR / RÉDUIRE le groupe d'un bloc (une forme du pinceau faite
        // de plusieurs pièces se règle comme une seule — JuC137, 06/12)
        `<button type="button" class="ed-btn" id="p-ech-plus">Agrandir (+10 %)</button>` +
        `<button type="button" class="ed-btn" id="p-ech-moins">Réduire (−10 %)</button>` +
        `<button type="button" class="ed-btn" id="p-al-g">Aligner à gauche</button>` +
        `<button type="button" class="ed-btn" id="p-al-d">Aligner à droite</button>` +
        `<button type="button" class="ed-btn" id="p-al-h">Aligner en haut</button>` +
        `<button type="button" class="ed-btn" id="p-al-b">Aligner en bas</button>` +
        `<button type="button" class="ed-btn" id="p-al-ch">Centrer (vertical)</button>` +
        `<button type="button" class="ed-btn" id="p-al-cv">Centrer (horizontal)</button>` +
        `<button type="button" class="ed-btn" id="p-dim-l">Même largeur (1ʳᵉ sélection)</button>` +
        `<button type="button" class="ed-btn" id="p-dim-h">Même hauteur (1ʳᵉ sélection)</button>` +
        `<button type="button" class="ed-btn" id="p-rep-x">Répartir dans la largeur (salle)</button>` +
        `<button type="button" class="ed-btn" id="p-rep-y">Répartir dans la hauteur (salle)</button>` +
        `</div>` +
        this.blocPavage('la sélection, telle quelle') +
        `<button type="button" class="ed-danger" id="p-del">Tout supprimer</button>`
      this.bindPavage(host)
      this.bindPressePapier(host)
      host.querySelector('#p-ech-plus')?.addEventListener('click', () => this.echelleMulti(1.1))
      host.querySelector('#p-ech-moins')?.addEventListener('click', () => this.echelleMulti(1 / 1.1))
      host
        .querySelector('#p-al-g')
        ?.addEventListener('click', () => this.alignMulti('gauche'))
      host
        .querySelector('#p-al-d')
        ?.addEventListener('click', () => this.alignMulti('droite'))
      host
        .querySelector('#p-al-h')
        ?.addEventListener('click', () => this.alignMulti('haut'))
      host
        .querySelector('#p-al-b')
        ?.addEventListener('click', () => this.alignMulti('bas'))
      host
        .querySelector('#p-al-ch')
        ?.addEventListener('click', () => this.alignMulti('centreH'))
      host
        .querySelector('#p-al-cv')
        ?.addEventListener('click', () => this.alignMulti('centreV'))
      host
        .querySelector('#p-dim-l')
        ?.addEventListener('click', () => this.memeDimension('largeur'))
      host
        .querySelector('#p-dim-h')
        ?.addEventListener('click', () => this.memeDimension('hauteur'))
      host
        .querySelector('#p-rep-x')
        ?.addEventListener('click', () => this.repartir('x'))
      host
        .querySelector('#p-rep-y')
        ?.addEventListener('click', () => this.repartir('y'))
      host
        .querySelector('#p-del')
        ?.addEventListener('click', () => this.deleteSel())
      return
    }
    const s = this.sel
    // L'ATELIER DU JOUEUR : des paliers nommés, jamais de champ numérique —
    // et SURTOUT pas le branchement générique plus bas (readProps relit
    // chaque champ par son id ; un id absent se lit 0 et corromprait
    // l'élément)
    if (this.joueur) {
      this.peintPaliers(host, s)
      return
    }
    if (!s && this.tool.kind === 'gomme') {
      host.innerHTML = this.blocGomme(true)
      this.bindGomme(host)
      return
    }
    if (!s && this.tool.kind === 'pinceau') {
      host.innerHTML = this.blocPinceau(true)
      this.bindPinceau(host)
      return
    }
    if (!s) {
      host.innerHTML =
        '<p class="ed-empty">Rien de sélectionné. Cliquez un élément (Maj + clic : sélection multiple), ou glissez dans le vide pour tracer un CADRE qui retient tout ce qu’il entoure. Ctrl+C / Ctrl+V copie et colle sous la souris. Ou choisissez un outil et glissez pour tracer un élément.</p>' +
        (this.pressePapier
          ? `<div class="ed-fields">${this.blocPressePapier()}</div>`
          : '')
      this.bindPressePapier(host)
      return
    }
    const rows: string[] = []
    // L'arrondi d'affichage respecte les DÉCIMALES : arrondi à l'entier, il
    // écrasait toute valeur fine (intensité 0,5 → 1) au premier
    // rafraîchissement du panneau.
    const numField = (
      label: string,
      id: string,
      value: number,
      step = 10,
    ): string =>
      `<label class="ed-f"><span>${label}</span><input type="number" step="${step}" id="${id}" value="${+value.toFixed(3)}" /></label>`

    // Champ à CURSEUR, pour le tactile : la glissière (le doigt) et le nombre
    // (la précision) pilotent la même valeur — glisser applique en direct,
    // relâcher committe (un seul cran d'historique).
    const rangeField = (
      label: string,
      id: string,
      value: number,
      min: number,
      max: number,
      step: number,
    ): string => {
      const v = +Math.max(min, Math.min(max, value)).toFixed(3)
      return (
        `<label class="ed-f ed-fr"><span>${label}</span>` +
        `<input type="number" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" />` +
        `<input type="range" id="${id}-r" min="${min}" max="${max}" step="${step}" value="${v}" />` +
        `</label>`
      )
    }

    if (s.kind === 'box') {
      const b = this.level.boxes[s.index]
      rows.push(
        `<label class="ed-f"><span>Matériau</span><select id="p-mat">` +
          [
            MAT_WALL,
            MAT_HYDROPHILE,
            MAT_HYDROPHOBE,
            MAT_FROID,
            MAT_GRILLE,
            MAT_CHAUD,
            MAT_MEMBRANE,
            MAT_RIDEAU,
            MAT_SURCHAUFFEUR,
            MAT_MIROIR,
            MAT_VIDE,
            MAT_BAIE,
          ]
            .map(
              (m) =>
                `<option value="${m}"${m === b.material ? ' selected' : ''}>${MATERIAL_NAMES[m]}</option>`,
            )
            .join('') +
          `</select></label>`,
      )
      // la FORME de la pièce : tout matériau se coule dans tout moule —
      // la boîte min/max reste la boîte englobante de la forme
      rows.push(
        `<label class="ed-f"><span>Forme</span><select id="p-forme">` +
          [FORME_RECT, FORME_DISQUE, FORME_CAPSULE, FORME_COIN, FORME_ARC]
            .map(
              (f) =>
                `<option value="${f}"${f === (b.forme ?? 0) ? ' selected' : ''}>${FORME_NAMES[f]}</option>`,
            )
            .join('') +
          `</select></label>`,
      )
      rows.push(
        numField('X min', 'p-minX', b.minX),
        numField('X max', 'p-maxX', b.maxX),
      )
      rows.push(
        numField('Y min', 'p-minY', b.minY),
        numField('Y max', 'p-maxY', b.maxY),
      )
      rows.push(rangeField('Angle (°)', 'p-ang', b.angle ?? 0, -180, 180, 1))
      if ((b.forme ?? 0) === FORME_COIN) {
        // le coin qui porte l'angle droit : l'hypoténuse regarde à l'opposé
        const coins = ['Bas-gauche', 'Bas-droit', 'Haut-droit', 'Haut-gauche']
        rows.push(
          `<label class="ed-f"><span>Angle droit au coin</span><select id="p-fq0">` +
            coins
              .map(
                (n, i) =>
                  `<option value="${i}"${i === ((Math.round(b.p0 ?? 0) % 4) + 4) % 4 ? ' selected' : ''}>${n}</option>`,
              )
              .join('') +
            `</select></label>`,
        )
      }
      if ((b.forme ?? 0) === FORME_ARC) {
        rows.push(
          rangeField(
            'Épaisseur (%)',
            'p-fep',
            Math.round((b.p0 ?? ARC_EPAISSEUR_DEFAUT) * 100),
            8,
            100,
            1,
          ),
        )
        rows.push(
          rangeField(
            'Demi-ouverture (°)',
            'p-fouv',
            b.p1 ?? ARC_OUVERTURE_DEFAUT,
            15,
            180,
            5,
          ),
        )
        rows.push(
          `<label class="ed-f"><span>Bouts</span><select id="p-fbout">` +
            ARC_BOUT_NOMS.map(
              (n, i) =>
                `<option value="${i}"${i === Math.round(b.p2 ?? 0) ? ' selected' : ''}>${n}</option>`,
            ).join('') +
            `</select></label>`,
        )
      }
      if (aPieces(b)) {
        // le sens du tuyau d'ammoniac ou de la rampe de la chaudière :
        // l'épaisseur est l'AUTRE côté — un plot presque carré se couche ou
        // se dresse ; la collision suit
        rows.push(
          `<label class="ed-f"><span>${b.material === MAT_CHAUD ? 'Sens de la rampe' : b.material === MAT_SURCHAUFFEUR ? 'Sens de la borne' : 'Sens du tuyau'}</span><select id="p-sens">` +
            SENS_NOMS.map(
              (n, v) => `<option value="${v}"${v === (b.sens ?? 0) ? ' selected' : ''}>${n}</option>`,
            ).join('') +
            `</select></label>`,
        )
      }
      if (b.material === MAT_CHAUD) {
        // chaque chaudière règle sa portée d'aura : gros bloc à petite aura…
        rows.push(
          rangeField('Aura (× portée)', 'p-aura', b.aura ?? 1, 0.25, 4, 0.05),
        )
      }
      if (b.material === MAT_WALL && !(b.forme ?? 0)) {
        // habillage : pur décor, la physique reste celle d'une paroi neutre
        // (motifs calés sur la boîte : réservé aux rectangles)
        const skins = [
          'Standard',
          'Caissons',
          'Conduites',
          'Poutrelle',
          'Blindage',
          'Aération',
          'Hublots',
          'Écrans',
          'Câbles',
          'Vitre',
        ]
        rows.push(
          `<label class="ed-f"><span>Habillage (décor)</span><select id="p-skin">` +
            skins
              .map(
                (n, i) =>
                  `<option value="${i}"${i === (b.skin ?? 0) ? ' selected' : ''}>${n}</option>`,
              )
              .join('') +
            `</select></label>`,
        )
      }
    } else if (s.kind === 'zone') {
      const z = (this.level.zones ?? [])[s.index]
      rows.push(
        `<label class="ed-f"><span>État imposé</span><select id="p-force">` +
          (['libre', 'eau', 'glace', 'vapeur'] as ZoneForce[])
            .map(
              (f) =>
                `<option value="${f}"${f === z.force ? ' selected' : ''}>${f === 'eau' ? 'liquide' : f}</option>`,
            )
            .join('') +
          `</select></label>`,
      )
      rows.push(
        `<label class="ed-f"><span>Cause (le nom du lieu)</span>` +
          `<input id="p-zlabel" placeholder="${ZONE_CAUSES[z.force]}" value="${(z.label ?? '').replace(/"/g, '&quot;')}" /></label>`,
      )
      rows.push(
        `<label class="ed-f" title="La cinématique (table de montage) jouée quand le corps entre dans la zone, une fois par essai. Une zone « libre » qui en porte une est un pur déclencheur, sans effet d'état."><span>Cinématique</span>` +
          `<select id="p-zcine">${optionsCodes(this.hooks.cines?.() ?? [], z.cine ?? '')}</select></label>`,
      )
      rows.push(
        `<label class="ed-f" title="La SÉQUENCE in-map qui démarre quand le corps entre dans la zone, une fois par essai. C'est ainsi qu'on déclenche l'alerte au bon endroit."><span>Séquence</span>` +
          `<select id="p-zseq">${optionsCodes(this.hooks.sequences?.() ?? [], z.sequence ?? '')}</select></label>`,
      )
      rows.push(
        numField('X min', 'p-minX', z.minX),
        numField('X max', 'p-maxX', z.maxX),
      )
      rows.push(
        numField('Y min', 'p-minY', z.minY),
        numField('Y max', 'p-maxY', z.maxY),
      )
    } else if (s.kind === 'cache') {
      const c = (this.level.caches ?? [])[s.index]
      rows.push(
        `<p class="ed-empty">En jeu, ce pan est VOILÉ jusqu’à ce que le corps y ENTRE — le voile se lève alors pour l’essai (Recommencer re-voile). La physique ne change pas : ce qui est caché fonctionne.</p>`,
      )
      rows.push(
        `<label class="ed-f" title="BROUILLARD : un voile « non cartographié », assumé. PAROI FACTICE : le pan se rend comme une VRAIE paroi (ombres portées comprises) et se dissout à l'entrée — le passage secret classique."><span>Style</span><select id="p-kstyle">` +
          `<option value="brume"${c.style !== 'paroi' ? ' selected' : ''}>Brouillard</option>` +
          `<option value="paroi"${c.style === 'paroi' ? ' selected' : ''}>Paroi factice</option>` +
          `</select></label>`,
      )
      rows.push(
        `<label class="ed-f"><span>Forme</span><select id="p-kforme">` +
          [FORME_RECT, FORME_DISQUE, FORME_CAPSULE, FORME_COIN, FORME_ARC]
            .map(
              (f) =>
                `<option value="${f}"${f === (c.forme ?? 0) ? ' selected' : ''}>${FORME_NAMES[f]}</option>`,
            )
            .join('') +
          `</select></label>`,
      )
      rows.push(
        numField('X min', 'p-minX', c.minX),
        numField('X max', 'p-maxX', c.maxX),
      )
      rows.push(
        numField('Y min', 'p-minY', c.minY),
        numField('Y max', 'p-maxY', c.maxY),
      )
      rows.push(rangeField('Angle (°)', 'p-kang', c.angle ?? 0, -180, 180, 1))
      if ((c.forme ?? 0) === FORME_COIN) {
        const coins = ['Bas-gauche', 'Bas-droit', 'Haut-droit', 'Haut-gauche']
        rows.push(
          `<label class="ed-f"><span>Angle droit au coin</span><select id="p-kq0">` +
            coins
              .map(
                (n, i) =>
                  `<option value="${i}"${i === ((Math.round(c.p0 ?? 0) % 4) + 4) % 4 ? ' selected' : ''}>${n}</option>`,
              )
              .join('') +
            `</select></label>`,
        )
      }
      if ((c.forme ?? 0) === FORME_ARC) {
        rows.push(
          rangeField(
            'Épaisseur (%)',
            'p-kep',
            Math.round((c.p0 ?? ARC_EPAISSEUR_DEFAUT) * 100),
            8,
            100,
            1,
          ),
        )
        rows.push(
          rangeField(
            'Demi-ouverture (°)',
            'p-kouv',
            c.p1 ?? ARC_OUVERTURE_DEFAUT,
            15,
            180,
            1,
          ),
        )
        rows.push(
          `<label class="ed-f"><span>Bouts</span><select id="p-kbout">` +
            ARC_BOUT_NOMS.map(
              (n, i) =>
                `<option value="${i}"${i === Math.round(c.p2 ?? 0) ? ' selected' : ''}>${n}</option>`,
            ).join('') +
            `</select></label>`,
        )
      }
    } else if (s.kind === 'sponge') {
      const sp = this.level.sponges[s.index]
      rows.push(
        numField('X min', 'p-minX', sp.minX),
        numField('Y min', 'p-minY', sp.minY),
      )
      rows.push(
        numField('Colonnes', 'p-cols', sp.cols, 1),
        numField('Rangées', 'p-rows', sp.rows, 1),
      )
      rows.push(numField('Taille de cellule', 'p-cell', sp.cellSize, 2))
      rows.push(
        numField('Capacité par cellule', 'p-cap', sp.capacityPerCell, 1),
      )
    } else if (s.kind === 'exit') {
      const e = this.level.exit
      rows.push(
        numField('X min', 'p-minX', e.minX),
        numField('X max', 'p-maxX', e.maxX),
      )
      rows.push(
        numField('Y min', 'p-minY', e.minY),
        numField('Y max', 'p-maxY', e.maxY),
      )
    } else if (s.kind === 'spawn') {
      rows.push(
        numField('X', 'p-sx', this.level.spawn.x),
        numField('Y', 'p-sy', this.level.spawn.y),
      )
      rows.push(numField('Particules', 'p-sn', this.level.spawn.n, 50))
      const imp = this.level.spawn.impulsion
      rows.push(rangeField('Impulsion — angle (°) : 0 est, 90 nord', 'p-sia', imp?.angle ?? 0, -180, 180, 1))
      rows.push(numField('Impulsion — vitesse (u/s, 0 : né immobile)', 'p-siv', imp?.vitesse ?? 0, 10))
      rows.push(
        `<p class="ed-empty">L’IMPULSION lance le corps à sa naissance, à cette direction et cette vitesse exactes — servie à la fin du plan large de l’entrée de caméra. La ligne pointillée dessine où elle mène (les puits, les parois) ; « Prévision exacte » fait courir le vrai solveur.</p>`,
      )
    } else if (s.kind === 'laser') {
      const l = (this.level.lasers ?? [])[s.index]
      rows.push(numField('X', 'p-lax', l.x), numField('Y', 'p-lay', l.y))
      rows.push(numField('Angle (°)', 'p-laa', l.angle, 5))
    } else if (s.kind === 'lumiere') {
      const l = (this.level.lumieres ?? [])[s.index]
      rows.push(numField('X', 'p-lmx', l.x), numField('Y', 'p-lmy', l.y))
      rows.push(
        rangeField(
          'Hauteur',
          'p-lmh',
          l.h ?? LAMPE_HAUTEUR_DEFAUT,
          LAMPE_HAUTEUR_MIN,
          LAMPE_HAUTEUR_MAX,
          10,
        ),
      )
      rows.push(
        rangeField('Portée (0 = auto)', 'p-lmp', l.portee ?? 0, 0, 4000, 10),
      )
      rows.push(
        `<label class="ed-f"><span>Diffusion</span><select id="p-lmd">` +
          `<option value=""${l.locale ? '' : ' selected'}>Large (porte loin)</option>` +
          `<option value="locale"${l.locale ? ' selected' : ''}>Locale (s'éteint à la portée)</option>` +
          `</select></label>`,
      )
      rows.push(
        rangeField(
          'Intensité (0 = éteinte)',
          'p-lmi',
          l.intensite ?? 1,
          0,
          2,
          0.05,
        ),
      )
      rows.push(
        `<label class="ed-f"><span>Couleur</span>` +
          `<input type="color" id="p-lmc" value="${l.couleur ?? LAMPE_COULEUR_DEFAUT}" /></label>`,
      )
      rows.push(
        `<label class="ed-f"><span>Forme</span><select id="p-lmf">` +
          `<option value=""${l.forme !== 'bandeau' ? ' selected' : ''}>Ronde (un point)</option>` +
          `<option value="bandeau"${l.forme === 'bandeau' ? ' selected' : ''}>Bandeau (une ligne)</option>` +
          `</select></label>`,
      )
      if (l.forme === 'bandeau') {
        rows.push(
          rangeField('Longueur', 'p-lml', l.longueur ?? 260, 80, 1600, 20),
        )
        rows.push(rangeField('Angle (°)', 'p-lmg', l.angle ?? 0, 0, 345, 15))
      }
      // LE FAISCEAU : une lampe éclaire tout autour d'elle, ou dans UNE
      // direction. Une ronde vise où l'on veut ; un bandeau n'a que deux côtés.
      const orientee = l.direction !== undefined
      if (l.forme === 'bandeau') {
        const cote = coteDuBandeau(l)
        rows.push(
          `<label class="ed-f"><span>Éclaire</span><select id="p-lme">` +
            `<option value=""${cote === '' ? ' selected' : ''}>Des deux côtés</option>` +
            `<option value="a"${cote === 'a' ? ' selected' : ''}>D'un seul côté</option>` +
            `<option value="b"${cote === 'b' ? ' selected' : ''}>De l'autre côté</option>` +
            `</select></label>`,
        )
      } else {
        rows.push(
          `<label class="ed-f"><span>Éclaire</span><select id="p-lme">` +
            `<option value=""${orientee ? '' : ' selected'}>Tout autour</option>` +
            `<option value="dir"${orientee ? ' selected' : ''}>Dans une direction</option>` +
            `</select></label>`,
        )
        if (orientee) rows.push(rangeField('Direction (°)', 'p-lmo', l.direction ?? 0, 0, 355, 5))
      }
      if (orientee) {
        rows.push(
          rangeField(
            'Ouverture (°)',
            'p-lmv',
            l.ouverture ?? OUVERTURE_DEFAUT,
            OUVERTURE_MIN,
            OUVERTURE_MAX,
            10,
          ),
        )
      }
      rows.push(
        `<button type="button" class="ed-btn" id="p-lmw" title="Pose la lampe au ras de la paroi la plus proche (un bloc, ou une paroi de la cuve) et la tourne dos au mur. Un bandeau se couche le long de la paroi.">Adosser à la paroi</button>`,
      )
      // (une taille 0 du temps du capot voulait déjà dire « sans corps »)
      const sansCorps = l.corps === false || l.taille === 0
      rows.push(
        `<label class="ed-f"><span>Corps</span><select id="p-lmk">` +
          `<option value=""${sansCorps ? '' : ' selected'}>Visible (${orientee ? (l.forme === 'bandeau' ? 'réglettes' : 'applique') : l.forme === 'bandeau' ? 'tubes' : 'lampe câblée'})</option>` +
          `<option value="masque"${sansCorps ? ' selected' : ''}>Masqué (lumière seule)</option>` +
          `</select></label>`,
      )
      rows.push(
        `<p class="ed-empty">Le CORPS d'une lampe ronde est vissé au fond de la salle, derrière le liquide ; son câble monte seul jusqu'à la paroi du dessus (s'il croisait une baie ou le vide, il part vers une autre). Près d'un bord, elle se décale un peu pour tenir en entier ; sur un bloc trop petit, une baie ou le vide, elle éclaire sans corps. Un BANDEAU est une rangée de tubes de verre (un tous les ${PAS_TUBES} u environ), au-dessus du liquide : on voit à travers. Une lampe prend la couleur de la lampe. Masqué : la lampe éclaire sans qu'on la voie. Posée sur un sas, une lampe n'a jamais de corps (elle cacherait l'iris). Le BANDEAU éclaire depuis toute sa longueur.</p>`,
      )
      rows.push(
        `<p class="ed-empty">ÉCLAIRE — Tout autour : la lampe d'avant. Dans une direction : elle n'éclaire que son SECTEUR (le tracé en pointillé) — posée contre une paroi, elle éclaire la pièce et pas celle d'à côté. Son corps devient une APPLIQUE, un néon court à réflecteur (des RÉGLETTES à réflecteur pour un bandeau), tournée du côté qu'elle éclaire. Tirez la poignée au bout de la flèche pour la tourner (aimantée aux 15°, Alt : au degré près). L'OUVERTURE est l'angle du secteur : ${OUVERTURE_DEFAUT}° tout ce qui est devant elle (une applique), 60° un projecteur.</p>`,
      )
      rows.push(
        `<p class="ed-empty">La HAUTEUR sculpte l'ombre : haute (≥ ${LAMPE_HAUTEUR_DEFAUT}), la lampe enjambe les blocs — ombres courtes et douces ; basse (~${LAMPE_HAUTEUR_MIN}-200), elle rase le sol — ombres longues et dramatiques. Portée 0 : proportionnelle à la cuve (${LAMPE_PORTEE_MIN} u au moins sinon). DIFFUSION — Large : la lampe éclaire toute la salle, il en reste près de la moitié au-delà de sa portée ; Locale : sa lumière s'éteint à la portée, pour une balise ou une veilleuse qui n'éclaire que sa tache. Au plus ${MAX_LUMIERES} lampes par tableau ; sans lampe posée, la cuve garde sa lampe par défaut. Aperçu réel : ESSAYER.</p>`,
      )
    } else if (s.kind === 'puits') {
      const pu = (this.level.puits ?? [])[s.index]
      rows.push(rangeField('Force (u/s², au bord du cœur)', 'p-puf', pu.force ?? PUITS_FORCE_DEFAUT, 50, 3000, 10))
      rows.push(rangeField('Rayon du cœur (u)', 'p-pur', pu.rayon ?? PUITS_RAYON_DEFAUT, 40, 1200, 10))
      rows.push(numField('Portée (u, 0 : tout le tableau)', 'p-pup', pu.portee ?? 0, 10))
      rows.push(numField('X', 'p-pux', pu.x), numField('Y', 'p-puy', pu.y))
      const T = periodeCoeur(pu)
      const vc = Math.sqrt((pu.force ?? PUITS_FORCE_DEFAUT) * (pu.rayon ?? PUITS_RAYON_DEFAUT))
      rows.push(
        `<p class="ed-empty">UN PUITS DE GRAVITÉ attire tout ce qui est en portée — la seule force pure du solveur, celle qui fait orbiter. Dans le cœur, toute orbite a la même période : ${T.toFixed(1).replace('.', ',')} s ; vitesse circulaire au bord ${Math.round(vc)} u/s, évasion ${Math.round(vc * Math.SQRT2)} u/s. LES ORBITES VIVENT DANS LE CŒUR (à moins de 0,8 rayon) : à la lisière, le corps se déchire. Deux cœurs ne doivent pas se recouvrir. En jeu, pas d'anneau : une aura, un noyau, et des grains qui tombent vers le centre à l'accélération du puits — en cadence dans le cœur (isochrone), à la traîne dans le halo.</p>`,
      )
    } else if (s.kind === 'mire') {
      const m = (this.level.mires ?? [])[s.index]
      rows.push(numField('Points d’une touche pleine', 'p-mpts', m.points, 1))
      rows.push(numField('Rayon (u)', 'p-mr', m.r, 5))
      rows.push(numField('X', 'p-mx', m.x), numField('Y', 'p-my', m.y))
      rows.push(
        `<p class="ed-empty">UNE MIRE : une cible à points pour les ÉCLATS DE GLACE. Une touche vaut ses points au prorata de la taille de l'éclat (le premier tir vaut plein, un amas jusqu'au double) ; l'éclat disparaît, la mire reste. Le tir n'existe que si le tableau l'active : la physique « ⚙ Tir de glace » (panneau Tableau).</p>`,
      )
    } else if (s.kind === 'coupelle') {
      const k = (this.level.coupelles ?? [])[s.index]
      rows.push(rangeField('Trait (% du corps à l’entrée)', 'p-kseuil', Math.round(k.seuil * 100), 1, 90, 1))
      rows.push(rangeField('Aspiration (%) — 0 : la bouche seule · 100 : à trois rayons', 'p-kasp', Math.round(bornerAspiration(k.aspiration) * 100), 0, 100, 5))
      rows.push(numField('N° (canal)', 'p-kcanal', k.canal, 1))
      rows.push(numField('Rayon de la bouche (u)', 'p-kr', k.r, 5))
      rows.push(numField('X', 'p-kx', k.x), numField('Y', 'p-ky', k.y))
      const portes = (this.level.portes ?? []).filter((q) => q.canal === k.canal).length
      const chasses = (this.level.chasses ?? []).filter((q) => q.canal === k.canal).length
      rows.push(
        `<p class="ed-empty">UNE COUPELLE : une bouche d'aspiration et son outre. Son courant attire le liquide à portée (le cercle pointillé) ; elle boit ce qui entre dans la bouche — le corps comme les gouttes du jet — à débit borné, jusqu'à son trait. Pleine, l'outre est tendue, elle n'aspire plus et son canal reste allumé pour de bon. Rien ne se reprend. Le trait se compte en part du corps À L'ENTRÉE du tableau : la même énigme pour un corps gros ou maigre. La glace et la vapeur passent sans payer. Son canal se mêle aux cibles laser du même numéro. Canal nº ${k.canal} : ${portes} porte${portes > 1 ? 's' : ''}, ${chasses} chasse${chasses > 1 ? 's' : ''}.</p>`,
      )
    } else if (s.kind === 'cible') {
      const t = (this.level.cibles ?? [])[s.index]
      const canal = canalDeCible(this.level.cibles ?? [], s.index)
      rows.push(numField('N° (canal)', 'p-ccanal', canal, 1))
      rows.push(numField('X', 'p-cx', t.x), numField('Y', 'p-cy', t.y))
      rows.push(numField('Rayon', 'p-cr', t.r, 2))
      rows.push(
        `<label class="ed-f"><span>Récepteur</span><select id="p-cmode">` +
          `<option value="tor"${(t.mode ?? 'tor') === 'tor' ? ' selected' : ''}>TOR — un passage verrouille OUVERT</option>` +
          `<option value="nor"${t.mode === 'nor' ? ' selected' : ''}>NOR — maintien : la coupure SCELLE</option>` +
          `<option value="maintien"${t.mode === 'maintien' ? ' selected' : ''}>MAINTIEN — active tant que le faisceau tient</option>` +
          `<option value="bascule"${t.mode === 'bascule' ? ' selected' : ''}>BASCULE — chaque passage inverse</option>` +
          `<option value="memoire"${t.mode === 'memoire' ? ' selected' : ''}>MÉMOIRE — un passage l’écrit, une EFFACE la reprend</option>` +
          `<option value="efface"${t.mode === 'efface' ? ' selected' : ''}>EFFACE — remet à zéro les MÉMOIRES du canal</option>` +
          `</select></label>`,
      )
      const explications: Record<string, string> = {
        tor: 'un seul passage du faisceau l’allume pour de bon ; les portes s’y asservissent par ce numéro.',
        nor: 'la porte n’est ouverte que FAISCEAU TENU ; à la première coupure, la pastille grille et la porte se scelle pour de bon.',
        maintien: 'active TANT QUE le faisceau la tient, éteinte dès qu’il part — jamais grillée. Le bouton-poussoir : l’entrée qui suit son opérande.',
        bascule: 'chaque NOUVEAU passage du faisceau inverse son état — allumée, éteinte, allumée… L’interrupteur : une mémoire qu’on peut effacer.',
        memoire: 'un seul passage du faisceau l’écrit et elle reste allumée sans lui — jusqu’à ce qu’une pastille EFFACE du même numéro la remette à zéro. Elle se réécrit autant de fois qu’on veut.',
        efface: 'sous le faisceau, elle remet à zéro toutes les pastilles MÉMOIRE de son numéro, et rien ne s’y écrit tant qu’il la tient. Elle n’alimente aucune porte.',
      }
      rows.push(`<p class="ed-empty">Cible nº ${canal} — ${explications[t.mode ?? 'tor']}</p>`)
      // la fonction mémoire tient à DEUX pastilles du même numéro : dire tout
      // de suite ce que celle-ci a en face, plutôt que de laisser découvrir
      // en jeu qu'une mémoire ne s'efface jamais ou qu'une EFFACE ne reprend rien
      if (t.mode === 'memoire' || t.mode === 'efface') {
        const toutes = this.level.cibles ?? []
        const autre = t.mode === 'memoire' ? 'efface' : 'memoire'
        const n = toutes.filter((u, i) => u.mode === autre && canalDeCible(toutes, i) === canal).length
        rows.push(
          `<p class="ed-empty">${
            t.mode === 'memoire'
              ? n > 0
                ? `Canal nº ${canal} : ${n} pastille${n > 1 ? 's' : ''} EFFACE la reprend${n > 1 ? 'nent' : ''}.`
                : `Canal nº ${canal} : AUCUNE pastille EFFACE — cette mémoire ne s’effacera jamais (autant poser une TOR). Posez une cible EFFACE portant le nº ${canal}.`
              : n > 0
                ? `Canal nº ${canal} : elle reprend ${n} pastille${n > 1 ? 's' : ''} MÉMOIRE.`
                : `Canal nº ${canal} : AUCUNE pastille MÉMOIRE — elle n’efface rien. Donnez-lui le numéro des mémoires à reprendre.`
          }</p>`,
        )
      }
      rows.push(
        `<p class="ed-empty">Le N° se choisit librement : plusieurs pastilles peuvent porter le même — la porte décide alors si UNE suffit (OU), s’il les faut TOUTES (ET), ou s’il en faut UNE SEULE (OUEX). Son état de repos (ouverte) en fait le contraire : NON, NON-ET, NON-OU.</p>`,
      )
    } else if (s.kind === 'condensat') {
      const c = (this.level.condensats ?? [])[s.index]
      rows.push(numField('X', 'p-cdx', c.x), numField('Y', 'p-cdy', c.y))
      rows.push(numField('Valeur (cL)', 'p-cdcl', c.cl, 1))
      rows.push(
        `<p class="ed-empty">Une PASTILLE DE CONDENSAT : bue au contact du corps, elle nourrit la bourse de la run (purgée à la fin). Dès qu’un tableau porte SES pastilles posées main, le semis automatique se coupe.</p>`,
      )
    } else if (s.kind === 'fiole') {
      const f = this.level.fiole!
      rows.push(numField('X', 'p-fx', f.x), numField('Y', 'p-fy', f.y))
      rows.push(
        `<p class="ed-empty">L’emplacement de la FIOLE du tableau (un seul). En jeu, elle n’apparaît que si la collection du joueur est incomplète — la fiole offerte est tirée parmi les manquantes. Sans emplacement posé, le semis automatique décide (la cachette la plus profonde, une chance sur deux).</p>`,
      )
    } else if (s.kind === 'plot') {
      const p = (this.level.plots ?? [])[s.index]
      const catalogue =
        p.monnaie === 'memoire' ? ARTICLES_COMPTOIR : ETAL_ECONOMAT
      rows.push(
        `<label class="ed-f"><span>Article</span><select id="p-plart">` +
          catalogue
            .map(
              (a) =>
                `<option value="${a.id}"${a.id === p.article ? ' selected' : ''}>${a.icone} ${a.nom} — ${a.prix} ${p.monnaie === 'memoire' ? 'mém.' : 'cL'}</option>`,
            )
            .join('') +
          `</select></label>`,
      )
      rows.push(numField('Prix (0 = barème)', 'p-plprix', p.prix ?? 0, 0))
      rows.push(
        p.monnaie === 'memoire'
          ? `<p class="ed-empty">Plot payé en MÉMOIRE (la monnaie générale) : l’achat au contact PROVISIONNE LA PROCHAINE DESCENTE, comme au comptoir du hub — où que le plot soit posé. Un prix à 0 suit le barème du catalogue.</p>`
          : `<p class="ed-empty">Plot payé en CONDENSAT (la bourse de la run) : l’achat au contact agit IMMÉDIATEMENT, comme à l’étal de l’Économat. Un prix à 0 suit le barème du catalogue. Deux plots du même article ne servent qu’une fois par salle.</p>`,
      )
    } else if (s.kind === 'structure') {
      const st = (this.level.structures ?? [])[s.index]
      rows.push(
        `<label class="ed-f"><span>Sorte</span><select id="p-stype">` +
          `<option value="0"${st.type === STRUCT_CHAMBRE ? ' selected' : ''}>Chambre (coque fermée)</option>` +
          `<option value="1"${st.type === STRUCT_COULOIR ? ' selected' : ''}>Couloir (tube ouvert)</option>` +
          `</select></label>`,
      )
      rows.push(
        numField('X min', 'p-minX', st.minX),
        numField('Y min', 'p-minY', st.minY),
        numField('X max', 'p-maxX', st.maxX),
        numField('Y max', 'p-maxY', st.maxY),
      )
      rows.push(
        rangeField('Épaisseur de coque', 'p-stEp', epaisseurDe(st), EP_MIN, EP_MAX, 2),
      )
      if (st.type === STRUCT_CHAMBRE) {
        rows.push(
          rangeField(
            'Chanfrein (%)',
            'p-stCh',
            Math.round((st.chanfrein ?? 0.25) * 100),
            0,
            Math.round(CHANFREIN_MAX * 100),
            1,
          ),
        )
        rows.push(
          `<button type="button" class="ed-btn" id="p-stRect">Rectangle</button>` +
            `<button type="button" class="ed-btn" id="p-stOcto">Octogone</button>` +
            `<button type="button" class="ed-btn" id="p-stHexa">Chanfrein maxi</button>`,
        )
      } else {
        rows.push(
          `<label class="ed-f"><span>Axe</span><select id="p-stAxe">` +
            `<option value="0"${(st.axe ?? 0) === 0 ? ' selected' : ''}>Horizontal</option>` +
            `<option value="1"${st.axe === 1 ? ' selected' : ''}>Vertical</option>` +
            `</select></label>`,
        )
        rows.push(
          `<div class="ed-f"><span>Raccord</span><span><label class="ed-chk"><input type="checkbox" id="p-stRac"${st.raccord === false ? '' : ' checked'} /> S’arrêter au mur voisin</label></span></div>`,
        )
        rows.push(
          `<label class="ed-f"><span>Porte de matière</span><select id="p-stBou">` +
            `<option value="-1"${st.bouchon === undefined ? ' selected' : ''}>Aucune — libre</option>` +
            MATIERES_PORTE.map(
              (m) =>
                `<option value="${m}"${st.bouchon === m ? ' selected' : ''}>${MATERIAL_NAMES[m] ?? m}</option>`,
            ).join('') +
            `</select></label>`,
        )
      }
      rows.push(rangeField('Angle (°)', 'p-stAng', st.angle ?? 0, -180, 180, 1))
      // LES CÔTÉS OUVERTS : devinés par défaut (un voisin qui vient au
      // milieu d'une face y ouvre la porte), forçables à la main
      const auto = st.ouvertures === undefined
      const vus = cotesOuverts(st, this.level.structures ?? []).cotes
      rows.push(
        `<label class="ed-f"><span>Ouvertures</span><select id="p-stAuto">` +
          `<option value="1"${auto ? ' selected' : ''}>Devinées (les voisins)</option>` +
          `<option value="0"${auto ? '' : ' selected'}>Choisies à la main</option>` +
          `</select></label>`,
      )
      rows.push(
        `<div class="ed-f"><span>Côtés</span><span>` +
          COQUE_COTES.map(
            (bit, i) =>
              `<label class="ed-chk"><input type="checkbox" id="p-stC${i}"${vus & bit ? ' checked' : ''}${auto ? ' disabled' : ''} /> ${COQUE_COTE_NOMS[i]}</label>`,
          ).join(' ') +
          `</span></div>`,
      )
      const cout = coutStructures([st])
      rows.push(
        `<p class="ed-empty">Une COQUE VIDE, d’un seul tenant : le terrain de jeu. Le mobilier se pose dedans, à travers elle. LA RÈGLE DU KIT : deux modules se rejoignent CENTRE DE FACE contre CENTRE DE FACE — amenez un couloir au milieu d’une face, faites-le MORDRE dans la coque d’en face, et la porte s’ouvre toute seule. Le couloir s’arrête alors de lui-même à la face intérieure du module : la jonction se lit comme une seule pièce, sans marche ni double paroi (décochez « Raccord » pour garder l’emprise tracée). Une coque assez épaisse pour se refermer devient un octogone PLEIN (un pilier, une masse). Cette structure coûte <b>${cout} bloc${cout > 1 ? 's' : ''}</b>.</p>`,
      )
    } else if (s.kind === 'ancre') {
      const a = (this.level.ancres ?? [])[s.index]
      rows.push(
        `<label class="ed-f"><span>Rôle</span><select id="p-anrole">` +
          ROLES_ANCRE.map(
            (r) =>
              `<option value="${r}"${r === a.role ? ' selected' : ''}>${ANCRE_NOMS[r]}</option>`,
          ).join('') +
          `</select></label>`,
      )
      if (a.role === 'station' || a.role === 'degat') {
        rows.push(
          `<label class="ed-f"><span>Station</span><select id="p-anid">` +
            fichesReparations()
              .map(
                (r) =>
                  `<option value="${r.id}"${r.id === a.id ? ' selected' : ''}>${r.icone} ${r.nom} — ${r.prix} mém.</option>`,
              )
              .join('') +
            `</select></label>`,
        )
      }
      rows.push(`<p class="ed-empty">${ANCRE_NOTES[a.role]}</p>`)
    } else if (s.kind === 'pupitre') {
      const q = (this.level.pupitres ?? [])[s.index]
      rows.push(
        `<label class="ed-f"><span>Écran</span><select id="p-puecran">` +
          PUPITRES.map(
            (f) =>
              `<option value="${f.id}"${f.id === q.ecran ? ' selected' : ''}>${f.icone} ${f.nom}</option>`,
          ).join('') +
          `</select></label>`,
      )
      rows.push(
        `<label class="ed-f"><span>Plaque</span><input type="text" id="p-putitre" maxlength="40" placeholder="${fichePupitre(q.ecran)?.nom ?? ''}" value="${(q.titre ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}" /></label>`,
      )
      rows.push(
        `<p class="ed-empty">${fichePupitre(q.ecran)?.note ?? ''}</p>`,
      )
      rows.push(
        `<p class="ed-empty">UN PUPITRE : le corps qui ENTRE dans ce rectangle ouvre l’écran — une fois par entrée (ressortir et revenir le rouvre). La plaque est le titre gravé sur la console ; laissée vide, c’est le nom du catalogue. Autant de pupitres qu’on veut, dans n’importe quel tableau.</p>`,
      )
    } else if (s.kind === 'banc') {
      rows.push(
        `<p class="ed-empty">LE BANC DES MÉMOIRES (un seul par tableau) : en jeu, le corps qui glisse dans ce rectangle ouvre l’écran du cycle des états — on y tisse les transformations contre de la mémoire. Les poignées le redimensionnent.</p>`,
      )
    } else if (s.kind === 'marchand') {
      const m = this.level.marchand!
      rows.push(numField('X', 'p-mx', m.x), numField('Y', 'p-my', m.y))
      // la figure : « selon l'étal » laisse la déduction par les plots
      // (metaAssets.figureMarchand), le choix explicite la fige
      const choix: [string, string][] = [
        ['', `Selon l’étal (${FIGURE_NOMS[figureMarchand(this.level) ?? 'aine']})`],
        ...FIGURES_MARCHAND.map((f): [string, string] => [f, FIGURE_NOMS[f]]),
      ]
      rows.push(
        `<label class="ed-f"><span>Qui tient le comptoir</span><select id="p-mfig">` +
          choix
            .map(([v, n]) => `<option value="${v}"${v === (m.figure ?? '') ? ' selected' : ''}>${n}</option>`)
            .join('') +
          `</select></label>`,
      )
      rows.push(
        `<p class="ed-empty">LE MARCHAND (un seul par tableau) : une présence. L’AUTOMATE (l’Économat, le condensat) cadence sa pesée ; L’AÎNÉ (la mémoire) respire. Son image se pose sous le fluide, à ce point. Le commerce, lui, passe par les plots d’article.</p>`,
      )
    } else if (s.kind === 'eclat') {
      const e = (this.level.eclats ?? [])[s.index]
      rows.push(numField('X', 'p-ex', e.x), numField('Y', 'p-ey', e.y))
      rows.push(numField('Mémoire gravée (+N)', 'p-emem', e.memoire, 1))
      rows.push(
        `<p class="ed-empty">Un ÉCLAT DE MÉMOIRE : l’information cristallisée. Le contact grave +N mémoire aux registres, UNE FOIS PAR RUN — Recommencer la salle ne le fait pas repousser, la run suivante si. Aux essais d’éditeur, il se prend mais rien ne se grave.</p>`,
      )
    } else if (s.kind === 'chasse') {
      const q = (this.level.chasses ?? [])[s.index]
      rows.push(rangeField('Direction (°) — 0 est, 90 nord', 'p-chang', q.angle, -180, 180, 1))
      rows.push(numField('Allure (u/s)', 'p-chall', q.allure ?? CHASSE_ALLURE_DEFAUT, 10))
      // même pas de 1 que le canal d'une porte (cf. ci-dessous) : 0 est la
      // chasse PERMANENTE, −1 celle que seule une séquence déclenche
      rows.push(numField('Canal (0 permanente · −1 séquence seule)', 'p-chc', q.canal ?? 0, 1))
      rows.push(
        `<label class="ed-f"><span>Règle</span><select id="p-chregle">` +
          `<option value="ou"${!q.regle ? ' selected' : ''}>OU — une source du canal suffit (cible ou coupelle)</option>` +
          `<option value="et"${q.regle === 'et' ? ' selected' : ''}>ET — toutes les sources du canal</option>` +
          `<option value="ouex"${q.regle === 'ouex' ? ' selected' : ''}>OUEX — une SEULE source du canal (OU exclusif)</option>` +
          `</select></label>`,
      )
      rows.push(numField('Bouffée par séquence (s)', 'p-chd', q.duree ?? CHASSE_DUREE_DEFAUT, 0.5))
      rows.push(
        numField('X min', 'p-minX', q.minX),
        numField('X max', 'p-maxX', q.maxX),
      )
      rows.push(
        numField('Y min', 'p-minY', q.minY),
        numField('Y max', 'p-maxY', q.maxY),
      )
      rows.push(
        `<p class="ed-empty">Une CHASSE entraîne tout ce qui est dans son rectangle à l’allure réglée, dans sa direction — l’éjection sans déchirure. Sans canal elle souffle toujours ; avec un canal, tant que ses pastilles l’alimentent ; une séquence (action « chasse », valeur = son indice ${s.index}) la déclenche pour une bouffée.</p>`,
      )
    } else if (s.kind === 'porte') {
      const q = (this.level.portes ?? [])[s.index]
      // LE CANAL COMPTE PAR UN. Sans le pas explicite, le champ retombait
      // sur le défaut de numField — 10, celui des COORDONNÉES, qui se
      // règlent bien par dizaines d'unités monde. Un « input type=number »
      // à pas 10 ne se contente pas de sauter de dix : il n'accepte QUE la
      // grille du pas. Relevé dans le navigateur, en partant de 1 : la
      // flèche du haut donne 11, puis 21, puis 31 — et saisir 3 à la main
      // est refusé. D'où des numéros de canal qui semblaient tirés au sort.
      // Le canal de la CIBLE (« p-ccanal ») passait bien 1 ; celui de la
      // PORTE l'avait perdu. Pas de « min » : le canal −1 est la porte
      // SCÉNARISÉE, qu'aucun faisceau n'ouvre — et le pas 1 l'accepte.
      rows.push(numField('Canal visé (nº de cible ou de coupelle)', 'p-pc', q.canal, 1))
      rows.push(
        `<label class="ed-f"><span>Règle</span><select id="p-pregle">` +
          `<option value="ou"${!q.regle ? ' selected' : ''}>OU — une source du canal suffit (cible ou coupelle)</option>` +
          `<option value="et"${q.regle === 'et' ? ' selected' : ''}>ET — toutes les sources du canal</option>` +
          `<option value="ouex"${q.regle === 'ouex' ? ' selected' : ''}>OUEX — une SEULE source du canal (OU exclusif)</option>` +
          `</select></label>`,
      )
      // L'ÉTAT DE REPOS : fermée (l'historique) ou OUVERTE — alimentée par
      // son canal, la porte quitte son repos ; ouverte au repos, elle se
      // ferme donc quand le canal s'allume (le NON)
      rows.push(
        `<label class="ed-f"><span>État de repos</span><select id="p-prepos">` +
          `<option value="fermee"${q.repos !== 'ouverte' ? ' selected' : ''}>FERMÉE — s’ouvre quand le canal l’alimente</option>` +
          `<option value="ouverte"${q.repos === 'ouverte' ? ' selected' : ''}>OUVERTE — se ferme quand le canal l’alimente</option>` +
          `</select></label>`,
      )
      // LA MATÉRIALISATION : comment la paroi apparaît à la fermeture (et
      // s'efface à l'ouverture). Les réglages propres à chaque façon
      // s'affichent tous : changer la façon relit la fiche (voir le
      // rafraîchissement sur 'change'), inutile de les cacher.
      const mat = q.materialisation ?? ''
      rows.push(
        `<label class="ed-f"><span>Matérialisation</span><select id="p-pmat">` +
          (Object.keys(PORTE_MATERIALISATION_NOMS) as (PorteMaterialisation | '')[])
            .map(
              (k) =>
                `<option value="${k}"${mat === k ? ' selected' : ''}>${PORTE_MATERIALISATION_NOMS[k]}</option>`,
            )
            .join('') +
          `</select></label>`,
      )
      if (mat === 'rideau') {
        rows.push(
          rangeField(
            'Sens du front (°) — −90 du haut vers le bas, 0 vers l’est',
            'p-psens',
            q.sens ?? PORTE_SENS_DEFAUT,
            -180,
            180,
            1,
          ),
        )
      }
      if (mat === 'eventail') {
        rows.push(
          `<label class="ed-f"><span>Charnière</span><select id="p-ppivot">` +
            PORTE_PIVOT_NOMS.map(
              (n, k) => `<option value="${k}"${(q.pivot ?? 0) === k ? ' selected' : ''}>${n}</option>`,
            ).join('') +
            `</select></label>`,
        )
        rows.push(
          `<label class="ed-f"><span>Rotation</span><select id="p-prot">` +
            `<option value="trigo"${!q.horaire ? ' selected' : ''}>Trigonométrique (anti-horaire)</option>` +
            `<option value="horaire"${q.horaire ? ' selected' : ''}>Horaire</option>` +
            `</select></label>`,
        )
      }
      if (mat) {
        rows.push(numField('Allure du front (u/s)', 'p-pall', q.allure ?? PORTE_ALLURE_DEFAUT, 10))
        // LA PART À MI-COURSE dit ce que la durée ne dit pas. Le rideau est
        // régulier (50 % à mi-course, toujours) ; l'éventail balaie un
        // angle, et sur une porte étroite et longue pivotée sur un coin il
        // ne matérialise presque rien pendant la première moitié du temps
        // avant de se remplir d'un coup — le défaut même qu'on corrige.
        // Mieux vaut le chiffre sous les yeux de l'auteur qu'une surprise
        // en jeu : il lui reste à choisir une autre charnière.
        const part = Math.round(portePart(q, 0.5) * 100)
        rows.push(
          `<p class="ed-empty">Fermeture complète en ${porteDuree(q).toFixed(2)} s à cette allure. À mi-course, ${part} % du panneau est matérialisé.</p>`,
        )
        if (part < 25 || part > 75) {
          rows.push(
            `<div class="ed-v warn">! Matérialisation très irrégulière : l’essentiel du panneau apparaît d’un coup. Une charnière sur le milieu d’un côté, ou une porte moins allongée, répartissent mieux — la poussée sur le corps, elle, reste bornée à l’allure.</div>`,
          )
        }
      }
      rows.push(
        numField('X min', 'p-minX', q.minX),
        numField('X max', 'p-maxX', q.maxX),
      )
      rows.push(
        numField('Y min', 'p-minY', q.minY),
        numField('Y max', 'p-maxY', q.maxY),
      )
      rows.push(
        `<p class="ed-empty">La porte s’ouvre par le canal : le N° affiché sur les pastilles. La règle ne joue que si plusieurs pastilles portent ce numéro. Canal −1 : porte SCÉNARISÉE, qu’aucun faisceau n’ouvre.</p>`,
      )
      rows.push(
        `<p class="ed-empty">D’UN COUP, la paroi apparaît : un corps pris au milieu est coupé en deux. Avec un RIDEAU ou un ÉVENTAIL, un front la déploie et POUSSE ce qu’il rencontre — le corps est propulsé, jamais déchiré. L’ouverture rejoue le même geste à rebours.</p>`,
      )
    } else if (s.kind === 'rail') {
      const r = (this.level.rails ?? [])[s.index]
      const k = this.noeudActif()
      const pt = r.points[k]
      rows.push(
        `<p class="ed-empty">Ligne de champ en ${r.points.length} points, ${Math.round(
          longueurRail(r.points),
        )} de long. Un faisceau IONISÉ (passé dans la vapeur) qui frôle la ligne — n’importe où — s’y accroche et la suit DANS LE SENS DES CHEVRONS.</p>`,
      )
      rows.push(
        `<p class="ed-empty">Sur la carte : les CARRÉS sont les points du tracé — tirez-en un et lui seul bouge, le reste du rail ne suit pas. Glissez la LIGNE (entre deux points) pour déplacer le rail entier. Double-clic sur la ligne : un point de plus ; sur un point : il s’en va. Un point tiré près du bout d’un autre rail s’y COLLE (Alt pour l’en empêcher).</p>`,
      )
      // LE POINT COURANT : celui qu'on règle au chiffre près, et sur lequel
      // agissent les boutons. Le choix se fait aussi en cliquant sa poignée.
      rows.push(
        `<label class="ed-f"><span>Point réglé</span><select id="p-railnoeud">` +
          r.points
            .map(
              (_, i) =>
                `<option value="${i}"${i === k ? ' selected' : ''}>Point ${i + 1}${
                  i === 0
                    ? ' (départ de l’arc)'
                    : i === r.points.length - 1
                      ? ' (bout du rail)'
                      : ''
                }</option>`,
            )
            .join('') +
          `</select></label>`,
      )
      if (pt) {
        rows.push(
          `<label class="ed-f"><span>X du point</span><input type="number" step="10" id="p-railx" data-noeud="${k}" data-ref="${+pt.x.toFixed(3)}" value="${+pt.x.toFixed(3)}" /></label>`,
          `<label class="ed-f"><span>Y du point</span><input type="number" step="10" id="p-raily" data-noeud="${k}" data-ref="${+pt.y.toFixed(3)}" value="${+pt.y.toFixed(3)}" /></label>`,
        )
      }
      rows.push(
        `<button type="button" class="ed-btn" id="p-railadd">Ajouter un point après</button>`,
        `<button type="button" class="ed-btn" id="p-raildel">Supprimer ce point</button>`,
        `<button type="button" class="ed-btn" id="p-railcut">Couper le rail ici (deux rails)</button>`,
      )
      rows.push(
        `<p class="ed-empty">COUPER sépare le tracé en deux rails distincts, qui se touchent au point choisi — la sortie de secours quand un rail en a prolongé un autre par mégarde. Attention : l’arc ne SAUTE PAS la coupure (il quitte un rail à son bout et repart tout droit) — couper change donc le tableau, pas seulement sa manipulation.</p>`,
      )
      // LES LONGUEURS, TRONÇON PAR TRONÇON : régler l'une fait glisser
      // l'aval d'un bloc — les autres tronçons gardent leur mesure.
      for (let t = 0; t + 1 < r.points.length; t++) {
        rows.push(
          `<label class="ed-f"><span>Longueur tronçon ${t + 1}</span><input type="number" step="10" min="1" id="p-raillong-${t}" data-ref="${Math.round(
            longueurTroncon(r.points, t),
          )}" value="${Math.round(longueurTroncon(r.points, t))}" /></label>`,
        )
      }
      if (r.points.length > 2) {
        rows.push(
          `<p class="ed-empty">Régler une longueur pousse tout l’AVAL du même écart : la forme du reste du tracé ne bouge pas.</p>`,
        )
      }
      rows.push(
        `<button type="button" class="ed-btn" id="p-railrev">Inverser le sens</button>`,
      )
      // LE CONDUIT : le même tracé, mais en RACCOURCI au lieu d'énigme.
      rows.push(
        `<label class="ed-row"><input type="checkbox" id="p-railconduit"${
          r.conduit ? ' checked' : ''
        } /> <span>CONDUIT — raccourci traversable</span></label>`,
      )
      rows.push(
        `<p class="ed-empty">Coché, le rail prend un corps : PAROI en eau et en glace (on bute dessus), PASSAGE au PLASMA — il faut qu’un arc ionisé circule dessus, donc s’être vaporisé DANS le faisceau. Le nuage file alors à travers les cloisons jusqu’à l’autre bout. Un conduit RÉCLAME donc un émetteur laser dont le faisceau passe près du tube — sans lui, c’est une paroi que rien n’ouvrira. Décoché, c’est le rail de guidage d’arc habituel.</p>`,
      )
    } else if (s.kind === 'label') {
      const l = this.level.labels[s.index]
      // zone de texte (et non ligne unique) : ENTRÉE fait un vrai saut de
      // ligne, et « | » ouvre toujours la plaque (sur-titre puis titre)
      rows.push(
        `<label class="ed-f ed-f-txt"><span>Texte</span><textarea id="p-text" rows="3" spellcheck="false">${l.text
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')}</textarea></label>`,
        `<p class="ed-empty">ENTRÉE saute une ligne. « SUR-TITRE|TITRE » dessine une plaque de signalétique.</p>`,
      )
      rows.push(
        `<label class="ed-f"><span>Couleur</span><select id="p-tone">` +
          (
            [
              'mur',
              'phile',
              'phobe',
              'eponge',
              'froid',
              'grille',
              'sas',
              'chaud',
            ] as WorldLabel['tone'][]
          )
            .map(
              (t) =>
                `<option value="${t}"${t === l.tone ? ' selected' : ''}>${t}</option>`,
            )
            .join('') +
          `</select></label>`,
      )
      rows.push(numField('X', 'p-lx', l.x), numField('Y', 'p-ly', l.y))
    } else if (s.kind === 'decal') {
      const d = (this.level.decals ?? [])[s.index]
      rows.push(
        `<label class="ed-f"><span>Sorte</span><select id="p-dk">` +
          DECAL_SORTES.map(
            (k) =>
              `<option value="${k}"${k === d.kind ? ' selected' : ''}>${DECAL_NOMS[k]}</option>`,
          ).join('') +
          `</select></label>`,
      )
      rows.push(
        numField('X (centre)', 'p-dx', d.x),
        numField('Y (centre)', 'p-dy', d.y),
      )
      rows.push(
        numField('Largeur', 'p-dw', d.w),
        numField('Hauteur', 'p-dh', d.h),
      )
      rows.push(
        `<label class="ed-f"><span>Miroir</span><select id="p-df">` +
          `<option value="non"${!d.flip ? ' selected' : ''}>Non</option>` +
          `<option value="oui"${d.flip ? ' selected' : ''}>Oui — retourné horizontalement</option>` +
          `</select></label>`,
      )
      rows.push(rangeField('Opacité', 'p-do', d.fade ?? 0.55, 0.05, 1, 0.05))
      rows.push(
        `<p class="ed-empty">Machinerie de décor : aucune physique, aucune règle — glissez-la, les poignées la redimensionnent.</p>`,
      )
    }

    const kindName =
      s.kind === 'box'
        ? MATERIAL_NAMES[this.level.boxes[s.index].material] +
          ((this.level.boxes[s.index].forme ?? 0) > 0
            ? ` — ${FORME_NAMES[this.level.boxes[s.index].forme!]}`
            : '')
        : s.kind === 'zone'
          ? 'Zone d’état'
          : s.kind === 'cache'
            ? 'Cachette (pan voilé)'
            : s.kind === 'sponge'
              ? 'Éponge'
              : s.kind === 'exit'
                ? 'Sas'
                : s.kind === 'spawn'
                  ? 'Point de départ'
                  : s.kind === 'laser'
                    ? 'Émetteur laser'
                    : s.kind === 'lumiere'
                      ? `Lampe nº ${s.index + 1}`
                      : s.kind === 'puits'
                        ? 'Puits de gravité'
                        : s.kind === 'mire'
                        ? `Mire (${(this.level.mires ?? [])[s.index]?.points ?? 0} pts)`
                        : s.kind === 'coupelle'
                        ? `Coupelle nº ${(this.level.coupelles ?? [])[s.index]?.canal ?? 0} (${Math.round(((this.level.coupelles ?? [])[s.index]?.seuil ?? 0) * 100)} %)`
                        : s.kind === 'cible'
                        ? `Cible nº ${canalDeCible(this.level.cibles ?? [], s.index)}`
                        : s.kind === 'condensat'
                          ? 'Pastille de condensat'
                          : s.kind === 'fiole'
                            ? 'Emplacement de fiole'
                            : s.kind === 'porte'
                              ? 'Porte asservie'
                              : s.kind === 'chasse'
                                ? 'Chasse (courant de poussée)'
                              : s.kind === 'rail'
                                ? 'Rail magnétique'
                                : s.kind === 'decal'
                                  ? 'Décal (machinerie de décor)'
                                  : s.kind === 'plot'
                                    ? `Plot d’article (${(this.level.plots ?? [])[s.index]?.monnaie === 'memoire' ? 'mémoire' : 'condensat'})`
                                    : s.kind === 'structure'
                                      ? `Structure — ${(this.level.structures ?? [])[s.index]?.type === STRUCT_COULOIR ? 'couloir' : 'chambre'}`
                                      : s.kind === 'ancre'
                                      ? `Ancre — ${ANCRE_NOMS[(this.level.ancres ?? [])[s.index]?.role ?? 'station']}`
                                      : s.kind === 'pupitre'
                                        ? // LA PLAQUE EST DU TEXTE D'AUTEUR, et ce titre part en
                                          // innerHTML : un tableau venu de la bibliothèque partagée
                                          // porterait sinon le balisage qu'il veut, exécuté au simple
                                          // clic de sélection. Seule branche de cette cascade à citer
                                          // autre chose qu'une constante du code — d'où l'échappement.
                                          `Pupitre — ${plaquePupitre(
                                            (this.level.pupitres ?? [])[s.index] ?? {
                                              ecran: 'records',
                                            },
                                          )
                                            .replace(/&/g, '&amp;')
                                            .replace(/</g, '&lt;')}`
                                      : s.kind === 'banc'
                                        ? 'Banc des mémoires'
                                      : s.kind === 'marchand'
                                        ? 'Marchand'
                                        : s.kind === 'eclat'
                                          ? 'Éclat de mémoire'
                                          : 'Étiquette'

    // L'ORDRE DE PEINTURE — seulement là où il veut dire quelque chose : les
    // coques entre elles, le mobilier entre lui. Le reste (sas, départ,
    // lampes…) ne se recouvre pas, un bouton d'ordre n'y dirait rien.
    const ordreInfo =
      s.kind === 'box'
        ? { n: this.level.boxes.length, rang: s.index, meuble: true }
        : s.kind === 'structure'
          ? { n: (this.level.structures ?? []).length, rang: s.index, meuble: false }
          : null
    const blocOrdre =
      ordreInfo && ordreInfo.n > 1
        ? `<div class="ed-props-head">Ordre de peinture — rang ${ordreInfo.rang + 1} / ${ordreInfo.n}</div>` +
          `<p class="ed-astuce">Le DERNIER se peint dessus. Depuis que les silhouettes fusionnent, c’est la seule chose qui décide, en cas de chevauchement, quelle matière se voit${ordreInfo.meuble ? ' — et le mobilier passe toujours après les coques' : ''}.</p>` +
          `<div class="ed-fields">` +
          `<button type="button" class="ed-btn" id="p-ord-fond" title="Tout au fond : tout le reste se peindra par-dessus">⤓ Tout au fond</button>` +
          `<button type="button" class="ed-btn" id="p-ord-derriere" title="Reculer d’un rang : le voisin passe devant">◂ Derrière</button>` +
          `<button type="button" class="ed-btn" id="p-ord-devant" title="Avancer d’un rang : il passe devant son voisin">Devant ▸</button>` +
          `<button type="button" class="ed-btn" id="p-ord-dessus" title="Tout devant : il couvrira tout le reste">⤒ Tout devant</button>` +
          `</div>`
        : ''

    host.innerHTML =
      `<div class="ed-props-head">${kindName}</div><div class="ed-fields">${rows.join('')}</div>` +
      blocOrdre +
      (s.kind === 'structure'
        ? this.blocPavage('cette coque et tout ce qui est centré dans son emprise')
        : '') +
      `<div class="ed-fields">${this.blocPressePapier()}</div>` +
      (s.kind === 'exit' || s.kind === 'spawn'
        ? ''
        : `<button type="button" class="ed-danger" id="p-del">Supprimer</button>`)
    this.bindPressePapier(host)

    for (const [id, part] of [
      ['p-stRect', 0],
      ['p-stOcto', 0.25],
      ['p-stHexa', CHANFREIN_MAX],
    ] as const) {
      host.querySelector(`#${id}`)?.addEventListener('click', () => {
        const sel = this.sel
        if (sel?.kind !== 'structure') return
        const st = (this.level.structures ?? [])[sel.index]
        if (!st) return
        st.chanfrein = part
        this.commit(
          part === 0
            ? 'Chambre rectangulaire.'
            : part === 0.25
              ? 'Chambre octogonale.'
              : 'Chambre à chanfrein maximal — les pans droits se réduisent à l’épaisseur.',
        )
      })
    }
    host
      .querySelector('#p-del')
      ?.addEventListener('click', () => this.deleteSel())
    this.bindPavage(host)
    for (const [id, sens] of [
      ['p-ord-fond', 'fond'],
      ['p-ord-derriere', 'derriere'],
      ['p-ord-devant', 'devant'],
      ['p-ord-dessus', 'dessus'],
    ] as const) {
      host
        .querySelector('#' + id)
        ?.addEventListener('click', () => this.deplaceOrdre(sens))
    }
    // ADOSSER la lampe choisie à la paroi la plus proche (editor/adosse.ts)
    host.querySelector('#p-lmw')?.addEventListener('click', () => {
      if (this.sel?.kind !== 'lumiere') return
      const l = (this.level.lumieres ?? [])[this.sel.index]
      if (!l) return
      const face = paroiLaPlusProche(this.level.boxes, this.level.bounds, l.x, l.y, 1e6)
      if (!face) {
        this.status('Aucune paroi où adosser cette lampe.')
        return
      }
      const pose = lampeAdossee(face, l.forme === 'bandeau')
      l.x = pose.x
      l.y = pose.y
      l.direction = pose.direction
      if (pose.angle) l.angle = pose.angle
      else delete l.angle
      this.commit(
        l.forme === 'bandeau'
          ? 'Bandeau couché le long de la paroi la plus proche : il n’éclaire plus que ce côté.'
          : 'Lampe adossée à la paroi la plus proche : elle éclaire devant elle.',
      )
    })
    host.querySelector('#p-railrev')?.addEventListener('click', () => {
      const sel = this.sel
      const r = this.railCourant()
      if (sel?.kind !== 'rail' || !r) return
      // le POINT RÉGLÉ suit SON point : le tracé retourné, le rang k devient
      // n − 1 − k. Sans ce report, le panneau continuait de régler le rang,
      // donc l'autre bout du rail — et le X, la suppression ou la coupe
      // tombaient sur un point qu'on n'avait pas choisi.
      const k = this.noeudActif()
      r.points.reverse()
      this.viseNoeud(sel.index, r.points.length - 1 - k)
      this.commit(
        'Sens du rail inversé — les chevrons montrent la circulation de l’arc.',
      )
    })
    // AJOUTER un point : après le point courant s'il a un aval, sinon avant
    // lui (au bout du rail, le tronçon à couper en deux est l'amont).
    host.querySelector('#p-railadd')?.addEventListener('click', () => {
      const sel = this.sel
      const r = this.railCourant()
      if (sel?.kind !== 'rail' || !r) return
      const k = this.noeudActif()
      const troncon = k + 1 < r.points.length ? k : k - 1
      if (troncon < 0) return
      r.points = insereNoeud(r.points, troncon)
      this.viseNoeud(sel.index, troncon + 1)
      this.commit(
        'Point ajouté au milieu du tronçon — tirez-le sur la carte pour plier le rail.',
      )
    })
    host.querySelector('#p-raildel')?.addEventListener('click', () => {
      const sel = this.sel
      const r = this.railCourant()
      if (sel?.kind !== 'rail' || !r) return
      const k = this.noeudActif()
      const reste = retireNoeud(r.points, k)
      if (!reste) {
        this.status(
          'Un rail garde au moins deux points — supprimez le rail entier pour l’effacer.',
        )
        return
      }
      r.points = reste
      this.viseNoeud(sel.index, Math.max(0, k - 1))
      this.commit(`Point retiré — le rail tient en ${reste.length} points.`)
    })
    // COUPER : deux rails qui se touchent, chacun réglable pour lui-même.
    host.querySelector('#p-railcut')?.addEventListener('click', () => {
      const sel = this.sel
      const r = this.railCourant()
      if (sel?.kind !== 'rail' || !r) return
      const k = this.noeudActif()
      const paire = coupeRail(r.points, k)
      if (!paire) {
        this.status(
          'On ne coupe pas à une extrémité : choisissez un point du milieu.',
        )
        return
      }
      const rails = this.level.rails ?? []
      r.points = paire[0]
      // le second morceau se pose EN BOUT DE LISTE : l'insérer au milieu
      // décalerait le rang de tous les rails suivants, et une sélection
      // multiple en cours ne montrerait plus les mêmes. Il garde les
      // réglages du premier (conduit compris).
      rails.push({ ...r, points: paire[1] })
      this.viseNoeud(sel.index, paire[0].length - 1)
      this.commit(
        'Rail coupé en deux — chacun se déplace et se règle pour lui-même. L’arc, lui, ne saute pas la coupure.',
      )
    })
    for (const input of Array.from(
      host.querySelectorAll('input, select, textarea'),
    )) {
      input.addEventListener('change', () => this.readProps())
    }
    // Curseurs : la glissière applique EN DIRECT (le tableau suit le doigt),
    // le relâcher passe par le change générique — un seul cran d'historique.
    // Le nombre jumeau se synchronise dans les deux sens.
    for (const r of Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type="range"]'),
    )) {
      const num = host.querySelector<HTMLInputElement>(
        '#' + r.id.replace(/-r$/, ''),
      )
      r.addEventListener('input', () => {
        if (num) num.value = r.value
        this.appliqueProps()
        this.draw()
      })
      num?.addEventListener('input', () => {
        r.value = num.value
      })
    }
  }

  /** Relit le panneau, applique, et committe un cran d'historique. */
  private readProps(): void {
    this.appliqueProps()
    this.commit('')
  }

  /** Relit le panneau et applique les valeurs saisies (sans commit). */
  private appliqueProps(): void {
    const s = this.sel
    if (!s) return
    const val = (id: string): number => {
      const e = this.host.querySelector('#' + id) as HTMLInputElement | null
      return e ? Number(e.value) || 0 : 0
    }
    const text = (id: string): string => {
      const e = this.host.querySelector('#' + id) as
        | HTMLInputElement
        | HTMLSelectElement
        | null
      return e ? e.value : ''
    }

    if (s.kind === 'rail') {
      const r = (this.level.rails ?? [])[s.index]
      if (r) {
        const c = this.host.querySelector('#p-railconduit') as HTMLInputElement | null
        // le drapeau ne s'ÉCRIT que s'il est vrai : un rail ordinaire garde
        // exactement la forme qu'il avait, et les tableaux d'avant ne
        // gagnent pas un champ dont ils n'ont que faire
        if (c?.checked) r.conduit = true
        else delete r.conduit
        // ON NE RELIT QUE CE QUI A CHANGÉ (`data-ref` porte la valeur
        // affichée au rendu) : réécrire aveuglément tous les champs
        // annulerait le réglage qu'on vient de faire — régler une LONGUEUR
        // déplace l'aval, et le X du point, resté à sa vieille valeur,
        // l'aurait aussitôt ramené en arrière.
        const change = (id: string): number | null => {
          const e = this.host.querySelector('#' + id) as HTMLInputElement | null
          if (!e) return null
          const v = Number(e.value)
          if (!Number.isFinite(v)) return null
          return Math.abs(v - Number(e.dataset.ref ?? NaN)) < 1e-6 ? null : v
        }
        for (let t = 0; t + 1 < r.points.length; t++) {
          const l = change(`p-raillong-${t}`)
          if (l !== null) r.points = regleLongueurTroncon(r.points, t, l)
        }
        const champX = this.host.querySelector('#p-railx') as HTMLInputElement | null
        const k = Number(champX?.dataset.noeud ?? -1)
        const p = r.points[k]
        if (p) {
          const nx = change('p-railx')
          const ny = change('p-raily')
          if (nx !== null) p.x = nx
          if (ny !== null) p.y = ny
        }
        // le POINT RÉGLÉ : le choix du menu vaut celui de la poignée
        const menu = this.host.querySelector('#p-railnoeud') as HTMLSelectElement | null
        if (menu) this.viseNoeud(s.index, Number(menu.value) || 0)
      }
      return
    }

    if (s.kind === 'box') {
      const b = this.level.boxes[s.index]
      b.material = Number(text('p-mat'))
      Object.assign(
        b,
        this.normalized(
          val('p-minX'),
          val('p-minY'),
          val('p-maxX'),
          val('p-maxY'),
        ),
      )
      // l'oblique : un angle en degrés autour du centre — 0 efface la clé
      const ang = Math.max(-180, Math.min(180, val('p-ang')))
      if (ang) b.angle = ang
      else delete b.angle
      // la forme : rectangle (0) efface la clé, comme angle/aura/skin ; les
      // paramètres ne survivent que pour la forme qu'ils décrivent
      const forme = Math.max(0, Math.min(FORME_ARC, Math.round(val('p-forme'))))
      const ancienne = b.forme ?? 0
      if (forme) b.forme = forme
      else delete b.forme
      delete b.p0
      delete b.p1
      delete b.p2
      if (forme === FORME_COIN) {
        const q0 =
          ((Math.round(forme === ancienne ? val('p-fq0') : 0) % 4) + 4) % 4
        if (q0) b.p0 = q0
      } else if (forme === FORME_ARC && forme === ancienne) {
        const ep = Math.max(
          0.08,
          Math.min(1, (val('p-fep') || ARC_EPAISSEUR_DEFAUT * 100) / 100),
        )
        const ouv = Math.max(
          15,
          Math.min(180, val('p-fouv') || ARC_OUVERTURE_DEFAUT),
        )
        if (ep !== ARC_EPAISSEUR_DEFAUT) b.p0 = ep
        if (ouv !== ARC_OUVERTURE_DEFAUT) b.p1 = ouv
        const bout = Math.max(0, Math.min(2, Math.round(val('p-fbout'))))
        if (bout) b.p2 = bout
      }
      // sens du tuyau ou de la rampe (plaque froide, chaudière — rectangulaires) :
      // auto (0) efface la clé
      const sensEl = document.getElementById('p-sens') as HTMLSelectElement | null
      const aSens = aPieces(b)
      if (aSens && sensEl) {
        const sens = Math.max(0, Math.min(2, Math.round(Number(sensEl.value) || 0)))
        if (sens) b.sens = sens
        else delete b.sens
      } else if (!aSens) {
        delete b.sens
      }
      // portée d'aura propre (chaudière) : 1 (ou vide) efface la clé
      if (b.material === MAT_CHAUD) {
        const aura = Math.max(0.25, Math.min(4, val('p-aura') || 1))
        if (aura !== 1) b.aura = aura
        else delete b.aura
      } else {
        delete b.aura
      }
      // habillage d'une paroi neutre : 0 (standard) efface la clé — et les
      // motifs étant calés sur la boîte, une forme n'en porte pas
      if (b.material === MAT_WALL && !(b.forme ?? 0)) {
        const skin = Math.max(0, Math.min(9, Math.round(val('p-skin'))))
        if (skin > 0) b.skin = skin
        else delete b.skin
      } else {
        delete b.skin
      }
    } else if (s.kind === 'zone') {
      const z = (this.level.zones ?? [])[s.index]
      z.force = text('p-force') as ZoneForce
      z.label = text('p-zlabel').trim() || undefined
      const zcine = text('p-zcine').trim().slice(0, 24)
      if (zcine) z.cine = zcine
      else delete z.cine
      const zseq = text('p-zseq').trim().slice(0, 24)
      if (zseq) z.sequence = zseq
      else delete z.sequence
      Object.assign(
        z,
        this.normalized(
          val('p-minX'),
          val('p-minY'),
          val('p-maxX'),
          val('p-maxY'),
        ),
      )
    } else if (s.kind === 'cache') {
      const c = (this.level.caches ?? [])[s.index]
      Object.assign(
        c,
        this.normalized(
          val('p-minX'),
          val('p-minY'),
          val('p-maxX'),
          val('p-maxY'),
        ),
      )
      if (text('p-kstyle') === 'paroi') c.style = 'paroi'
      else delete c.style
      const kforme = Math.max(
        0,
        Math.min(FORME_ARC, Math.round(val('p-kforme'))),
      )
      if (kforme > 0) c.forme = kforme
      else delete c.forme
      const kang = Math.max(-180, Math.min(180, val('p-kang')))
      if (kang) c.angle = kang
      else delete c.angle
      if (kforme === FORME_COIN) {
        const q0 = ((Math.round(val('p-kq0')) % 4) + 4) % 4
        if (q0) c.p0 = q0
        else delete c.p0
        delete c.p1
        delete c.p2
      } else if (kforme === FORME_ARC) {
        const ep = Math.max(0.08, Math.min(1, val('p-kep') / 100))
        if (ep !== ARC_EPAISSEUR_DEFAUT) c.p0 = ep
        else delete c.p0
        const ouv = Math.max(15, Math.min(180, val('p-kouv')))
        if (ouv !== ARC_OUVERTURE_DEFAUT) c.p1 = ouv
        else delete c.p1
        const bout = Math.max(0, Math.min(2, Math.round(val('p-kbout'))))
        if (bout) c.p2 = bout
        else delete c.p2
      } else {
        delete c.p0
        delete c.p1
        delete c.p2
      }
    } else if (s.kind === 'sponge') {
      const sp = this.level.sponges[s.index]
      sp.minX = val('p-minX')
      sp.minY = val('p-minY')
      sp.cols = Math.max(1, Math.round(val('p-cols')))
      sp.rows = Math.max(1, Math.round(val('p-rows')))
      sp.cellSize = Math.max(4, val('p-cell'))
      sp.capacityPerCell = Math.max(1, Math.round(val('p-cap')))
    } else if (s.kind === 'exit') {
      Object.assign(
        this.level.exit,
        this.normalized(
          val('p-minX'),
          val('p-minY'),
          val('p-maxX'),
          val('p-maxY'),
        ),
      )
    } else if (s.kind === 'spawn') {
      this.level.spawn.x = val('p-sx')
      this.level.spawn.y = val('p-sy')
      this.level.spawn.n = Math.max(50, Math.min(3000, Math.round(val('p-sn'))))
      const vitesse = Math.round(val('p-siv'))
      if (vitesse > 0) this.level.spawn.impulsion = { angle: Math.round(val('p-sia')), vitesse }
      else delete this.level.spawn.impulsion
    } else if (s.kind === 'laser') {
      const l = (this.level.lasers ?? [])[s.index]
      l.x = val('p-lax')
      l.y = val('p-lay')
      l.angle = ((val('p-laa') % 360) + 360) % 360
    } else if (s.kind === 'lumiere') {
      const l = (this.level.lumieres ?? [])[s.index]
      l.x = val('p-lmx')
      l.y = val('p-lmy')
      // les défauts effacent la clé : le fichier reste minimal
      const h = Math.max(
        LAMPE_HAUTEUR_MIN,
        Math.min(LAMPE_HAUTEUR_MAX, val('p-lmh') || LAMPE_HAUTEUR_DEFAUT),
      )
      if (h !== LAMPE_HAUTEUR_DEFAUT) l.h = h
      else delete l.h
      const portee = val('p-lmp')
      if (portee > 0) l.portee = bornePorteeLampe(portee)
      else delete l.portee
      if (text('p-lmd') === 'locale') l.locale = true
      else delete l.locale
      const brutInt =
        (this.host.querySelector('#p-lmi') as HTMLInputElement | null)?.value ??
        '1'
      const intensite = Math.max(0, Math.min(2, Number(brutInt) || 0))
      if (intensite !== 1) l.intensite = intensite
      else delete l.intensite
      const couleur = text('p-lmc').toLowerCase()
      if (/^#[0-9a-f]{6}$/.test(couleur) && couleur !== LAMPE_COULEUR_DEFAUT)
        l.couleur = couleur
      else delete l.couleur
      // le corps : seul « masqué » s'écrit. Le rendre visible efface aussi
      // une taille 0 d'avant le 03/12, qui le masquerait encore
      if (text('p-lmk') === 'masque') l.corps = false
      else {
        delete l.corps
        if (l.taille === 0) delete l.taille
      }
      const etaitBandeau = l.forme === 'bandeau'
      if (text('p-lmf') === 'bandeau') {
        l.forme = 'bandeau'
        const longueur = Math.max(80, Math.min(1600, val('p-lml') || 260))
        if (longueur !== 260) l.longueur = longueur
        else delete l.longueur
        const angle = ((Math.round(val('p-lmg')) % 360) + 360) % 360
        if (angle !== 0) l.angle = angle
        else delete l.angle
      } else {
        delete l.forme
        delete l.longueur
        delete l.angle
      }
      // LE FAISCEAU. La fiche qu'on lit est celle de la forme D'AVANT : si
      // la forme vient de changer, son choix « Éclaire » ne parle pas la
      // même langue (un côté / une direction) — on garde alors la lampe
      // orientée ou libre comme elle l'était, vers le côté le plus proche.
      const etaitOrientee = l.direction !== undefined
      const choix = text('p-lme')
      const bandeau = l.forme === 'bandeau'
      if (bandeau !== etaitBandeau) {
        if (etaitOrientee && bandeau) l.direction = directionDuCote(l.angle ?? 0, coteDuBandeau(l) || 'a')
        delete l.ouverture
      } else if (choix === '') {
        delete l.direction
        delete l.ouverture
      } else {
        if (bandeau) l.direction = directionDuCote(l.angle ?? 0, choix === 'b' ? 'b' : 'a')
        // (le curseur n'existe qu'une fois la lampe orientée : à la bascule,
        // une ronde regarde vers le bas)
        else l.direction = this.host.querySelector('#p-lmo') ? borneDirection(Math.round(val('p-lmo'))) : 270
        const ouverture = this.host.querySelector('#p-lmv') ? borneOuverture(Math.round(val('p-lmv'))) : 0
        if (etaitOrientee && ouverture > 0 && ouverture !== OUVERTURE_DEFAUT) l.ouverture = ouverture
        else delete l.ouverture
      }
    } else if (s.kind === 'puits') {
      const pu = (this.level.puits ?? [])[s.index]
      // le défaut EFFACE la clé : le fichier ne porte que ce qui diffère du code
      const force = Math.round(val('p-puf'))
      if (force > 0 && force !== PUITS_FORCE_DEFAUT) pu.force = force
      else delete pu.force
      const rayon = Math.round(val('p-pur'))
      if (rayon > 0 && rayon !== PUITS_RAYON_DEFAUT) pu.rayon = rayon
      else delete pu.rayon
      const portee = Math.round(val('p-pup'))
      if (portee > 0) pu.portee = portee
      else delete pu.portee
      pu.x = val('p-pux')
      pu.y = val('p-puy')
    } else if (s.kind === 'mire') {
      const m = (this.level.mires ?? [])[s.index]
      m.points = Math.max(1, Math.round(val('p-mpts')))
      m.r = Math.max(8, Math.round(val('p-mr')))
      m.x = val('p-mx')
      m.y = val('p-my')
    } else if (s.kind === 'coupelle') {
      const k = (this.level.coupelles ?? [])[s.index]
      k.seuil = bornerSeuil(Math.round(val('p-kseuil')) / 100)
      k.aspiration = bornerAspiration(Math.round(val('p-kasp')) / 100)
      k.canal = Math.max(1, Math.round(val('p-kcanal') || 1))
      k.r = Math.max(8, Math.round(val('p-kr')))
      k.x = val('p-kx')
      k.y = val('p-ky')
    } else if (s.kind === 'cible') {
      const t = (this.level.cibles ?? [])[s.index]
      // le n° est LOGIQUE : il se pose sur la pastille et les portes le
      // visent — deux pastilles peuvent porter le même (un canal)
      t.canal = Math.max(1, Math.round(val('p-ccanal') || s.index + 1))
      t.x = val('p-cx')
      t.y = val('p-cy')
      t.r = Math.max(8, val('p-cr'))
      // TOR reste implicite (clé absente) : les fichiers existants ne changent pas
      const mode = text('p-cmode')
      if (mode === 'nor' || mode === 'maintien' || mode === 'bascule' || mode === 'memoire' || mode === 'efface')
        t.mode = mode
      else delete t.mode
    } else if (s.kind === 'condensat') {
      const c = (this.level.condensats ?? [])[s.index]
      c.x = val('p-cdx')
      c.y = val('p-cdy')
      c.cl = Math.max(1, Math.min(200, Math.round(val('p-cdcl') || 8)))
    } else if (s.kind === 'fiole') {
      const f = this.level.fiole
      if (f) {
        f.x = val('p-fx')
        f.y = val('p-fy')
      }
    } else if (s.kind === 'plot') {
      const p = (this.level.plots ?? [])[s.index]
      const id = text('p-plart')
      const catalogue =
        p.monnaie === 'memoire' ? ARTICLES_COMPTOIR : ETAL_ECONOMAT
      if (catalogue.some((a) => a.id === id))
        p.article = id as PlotMeta['article']
      const prix = Math.round(val('p-plprix'))
      if (prix >= 1) p.prix = Math.min(999, prix)
      else delete p.prix
    } else if (s.kind === 'structure') {
      const st = (this.level.structures ?? [])[s.index]
      if (st) {
        const type = Number(text('p-stype'))
        st.type = type === STRUCT_COULOIR ? STRUCT_COULOIR : STRUCT_CHAMBRE
        const norm = this.normalized(
          val('p-minX'),
          val('p-minY'),
          val('p-maxX'),
          val('p-maxY'),
        )
        if (structureViable({ ...st, ...norm })) Object.assign(st, norm)
        const ep = Math.round(val('p-stEp'))
        if (ep >= EP_MIN && structureViable({ ...st, ep })) st.ep = ep
        const ang = Math.round(val('p-stAng'))
        if (ang) st.angle = Math.max(-180, Math.min(180, ang))
        else delete st.angle
        if (text('p-stAuto') === '1') delete st.ouvertures
        else {
          let m = 0
          COQUE_COTES.forEach((bit, i) => {
            const el = document.getElementById(`p-stC${i}`) as HTMLInputElement | null
            if (el?.checked) m |= bit
          })
          st.ouvertures = m
        }
        if (st.type === STRUCT_CHAMBRE) {
          const ch = val('p-stCh') / 100
          st.chanfrein = Math.max(0, Math.min(CHANFREIN_MAX, ch))
          delete st.axe
          delete st.bouchon
        } else {
          st.axe = Number(text('p-stAxe')) === 1 ? 1 : 0
          const rac = document.getElementById('p-stRac') as HTMLInputElement | null
          if (rac && !rac.checked) st.raccord = false
          else delete st.raccord
          const bou = Number(text('p-stBou'))
          if (MATIERES_PORTE.includes(bou)) st.bouchon = bou
          else delete st.bouchon
          delete st.chanfrein
        }
      }
    } else if (s.kind === 'ancre') {
      const a = (this.level.ancres ?? [])[s.index]
      const role = text('p-anrole') as RoleAncre
      if (ROLES_ANCRE.includes(role)) a.role = role
      if (a.role === 'station' || a.role === 'degat') {
        const id = text('p-anid')
        // le rôle vient peut-être de changer : sans liste au panneau, la
        // station reste celle d'avant, ou la première du catalogue
        if (REPARATIONS.some((r) => r.id === id)) a.id = id
        else if (!a.id) a.id = REPARATIONS[0].id
      } else delete a.id
    } else if (s.kind === 'marchand') {
      const m = this.level.marchand
      if (m) {
        m.x = val('p-mx')
        m.y = val('p-my')
        const f = text('p-mfig') as FigureMarchand
        if (FIGURES_MARCHAND.includes(f)) m.figure = f
        else delete m.figure
      }
    } else if (s.kind === 'eclat') {
      const e = (this.level.eclats ?? [])[s.index]
      if (e) {
        e.x = val('p-ex')
        e.y = val('p-ey')
        e.memoire = Math.max(1, Math.min(99, Math.round(val('p-emem') || 2)))
      }
    } else if (s.kind === 'chasse') {
      const q = (this.level.chasses ?? [])[s.index]
      q.angle = Math.round(val('p-chang'))
      const allure = Math.round(val('p-chall'))
      if (allure > 0 && allure !== CHASSE_ALLURE_DEFAUT) q.allure = allure
      else delete q.allure
      const canal = Math.round(val('p-chc'))
      if (canal >= 1) q.canal = canal
      else if (canal < 0) q.canal = -1
      else delete q.canal
      const regleCh = text('p-chregle')
      if (regleCh === 'et' || regleCh === 'ouex') q.regle = regleCh
      else delete q.regle
      const duree = val('p-chd')
      if (duree > 0 && duree !== CHASSE_DUREE_DEFAUT) q.duree = duree
      else delete q.duree
      Object.assign(
        q,
        this.normalized(
          val('p-minX'),
          val('p-minY'),
          val('p-maxX'),
          val('p-maxY'),
        ),
      )
    } else if (s.kind === 'porte') {
      const q = (this.level.portes ?? [])[s.index]
      const canal = Math.round(val('p-pc'))
      q.canal = canal >= 1 ? canal : -1
      const regle = text('p-pregle')
      if (regle === 'et' || regle === 'ouex') q.regle = regle
      else delete q.regle
      if (text('p-prepos') === 'ouverte') q.repos = 'ouverte'
      else delete q.repos
      // la matérialisation : ses réglages ne s'écrivent qu'à l'écart du
      // défaut, et disparaissent tous avec elle (une porte d'un coup n'a
      // ni sens ni charnière). Un champ absent de la fiche (l'autre façon)
      // laisse la valeur en place : `val` rend 0 pour un champ manquant,
      // d'où la garde sur sa présence.
      const mat = text('p-pmat')
      if (mat === 'rideau' || mat === 'eventail') {
        q.materialisation = mat
        if (mat === 'rideau') {
          // les réglages de l'AUTRE façon s'en vont : sans ce ménage, un
          // aller-retour éventail → rideau → éventail ressuscitait une
          // charnière que l'auteur croyait abandonnée, et le fichier
          // gardait des champs que rien ne lit.
          delete q.pivot
          delete q.horaire
          if (this.host.querySelector('#p-psens')) {
            const sens = Math.round(val('p-psens'))
            if (sens !== PORTE_SENS_DEFAUT) q.sens = sens
            else delete q.sens
          }
        } else {
          delete q.sens
          if (this.host.querySelector('#p-ppivot')) {
            const pivot = Math.round(val('p-ppivot'))
            if (pivot >= 1 && pivot <= 7) q.pivot = pivot
            else delete q.pivot
            if (text('p-prot') === 'horaire') q.horaire = true
            else delete q.horaire
          }
        }
        const allure = Math.round(val('p-pall'))
        if (allure >= 1 && allure !== PORTE_ALLURE_DEFAUT) q.allure = allure
        else delete q.allure
      } else {
        delete q.materialisation
        delete q.sens
        delete q.pivot
        delete q.horaire
        delete q.allure
      }
      Object.assign(
        q,
        this.normalized(
          val('p-minX'),
          val('p-minY'),
          val('p-maxX'),
          val('p-maxY'),
        ),
      )
    } else if (s.kind === 'pupitre') {
      const q = (this.level.pupitres ?? [])[s.index]
      const ecran = text('p-puecran') as EcranPupitre
      if (fichePupitre(ecran)) q.ecran = ecran
      const titre = text('p-putitre').toUpperCase().replace(/\s+/g, ' ').slice(0, 40).trim()
      if (titre) q.titre = titre
      else delete q.titre
    } else if (s.kind === 'label') {
      const l = this.level.labels[s.index]
      // les sauts de ligne SURVIVENT (ils sont le geste demandé) ; le reste
      // est normalisé, et la limite s'élargit puisqu'un texte tient sur
      // plusieurs lignes désormais
      l.text =
        text('p-text')
          .toUpperCase()
          .replace(/\r\n?/g, '\n')
          .replace(/[ \t]+/g, ' ')
          .replace(/\n{3,}/g, '\n\n')
          .slice(0, 120)
          .trim() || l.text
      l.tone = text('p-tone') as WorldLabel['tone']
      l.x = val('p-lx')
      l.y = val('p-ly')
    } else if (s.kind === 'decal') {
      const d = (this.level.decals ?? [])[s.index]
      const k = DECAL_SORTES.find((x) => x === text('p-dk'))
      if (k) d.kind = k
      d.x = val('p-dx')
      d.y = val('p-dy')
      d.w = Math.max(8, val('p-dw'))
      d.h = Math.max(8, val('p-dh'))
      if (text('p-df') === 'oui') d.flip = true
      else delete d.flip
      // 0,55 est le défaut : on efface la clé pour garder le fichier minimal
      const fade = Math.max(0.05, Math.min(1, val('p-do')))
      if (fade !== 0.55) d.fade = fade
      else delete d.fade
    }
  }

  private normalized(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
  ): Rect {
    return {
      minX: Math.min(minX, maxX),
      minY: Math.min(minY, maxY),
      maxX: Math.max(minX, maxX),
      maxY: Math.max(minY, maxY),
    }
  }

  /** LA DURÉE de la ligne prédite dans l'éditeur (s) : douze secondes — de
   *  quoi voir une chaîne de puits entière (les orbites : dix). */
  static readonly PREVISION_DUREE = 12
  /** LA PRÉVISION EXACTE : le vrai solveur, sans écran, sur ce tableau — le
   *  corps né au départ, lancé par l'impulsion, sous les puits. Par tranches
   *  (setTimeout), pour que l'éditeur reste vivant pendant les secondes que
   *  cela coûte ; la ligne pleine s'écrit à vue. Effacée à toute
   *  modification du tableau (commit). */
  private previsionExacte: { points: { x: number; y: number }[]; t: number; enCours: boolean; jeton: number } | null = null
  private lancePrevisionExacte(): void {
    const P = this.hooks.params?.() ?? DEFAULT_PARAMS
    const sp = this.level.spawn
    const sim = new FluidSim({ ...P }, this.level.bounds, 4096)
    sim.setLevel(this.level.boxes, this.level.sponges)
    const fermees = (this.level.portes ?? []).map((q) => ({ minX: q.minX, minY: q.minY, maxX: q.maxX, maxY: q.maxY }))
    if (fermees.length > 0) sim.setDoors(fermees)
    sim.spawnDisc(sp.x, sp.y, Math.min(3000, sp.n), KIND_PLAYER)
    if (sp.impulsion) {
      const a = (sp.impulsion.angle * Math.PI) / 180
      sim.lanceCorps(Math.cos(a) * sp.impulsion.vitesse, Math.sin(a) * sp.impulsion.vitesse)
    }
    sim.relabel()
    const jeton = (this.previsionExacte?.jeton ?? 0) + 1
    const pe = { points: [{ x: sim.stats.centroidX, y: sim.stats.centroidY }], t: 0, enCours: true, jeton }
    this.previsionExacte = pe
    const puits = this.level.puits ?? []
    const duree = LevelEditor.PREVISION_DUREE
    const tranche = (): void => {
      if (this.previsionExacte !== pe) return // effacée ou relancée : on s'arrête
      const t0 = performance.now()
      while (pe.t < duree && performance.now() - t0 < 24) {
        if (puits.length > 0) sim.applyPuits(puits, P.dt)
        sim.step(P.dt)
        pe.t += P.dt
        if (Math.round(pe.t / P.dt) % 4 === 0) {
          sim.updatePlayerStats()
          pe.points.push({ x: sim.stats.centroidX, y: sim.stats.centroidY })
        }
        if (sim.dispersed) pe.t = duree
      }
      pe.enCours = pe.t < duree
      this.draw()
      if (pe.enCours) window.setTimeout(tranche, 0)
    }
    this.hint = 'La prévision exacte s’écrit : le vrai solveur court sur ce tableau.'
    window.setTimeout(tranche, 0)
  }

  private validate(): void {
    const host = this.el('ed-check')
    // l'atelier : les messages du concepteur retirés, les autres redits
    // pour le joueur (profilJoueur.ts) — et pas de jauge de blocs
    const v = this.joueur ? verdictsJoueur(checkLevel(this.level)) : checkLevel(this.level)
    this.majJauge()
    this.peintPastilleControle(v)
    if (v.length === 0) {
      host.innerHTML = this.joueur
        ? '<div class="ed-ok">Rien ne bloque : la salle peut être essayée.</div>'
        : '<div class="ed-ok">Tableau valide — prêt à essayer.</div>'
      return
    }
    // un message qui désigne UN élément devient un bouton : il le cadre et
    // le choisit (editor/controle.ts) — « une porte est asservie… » disait
    // le défaut, il fallait encore trouver laquelle
    host.innerHTML = v
      .map((x, i) => {
        const classe = `ed-v ${x.niveau === 'erreur' ? 'err' : 'warn'}`
        const texte = `${x.niveau === 'erreur' ? '✕' : '!'} ${x.message}`
        return x.ou && cadreDuLieu(this.level, x.ou)
          ? `<button type="button" class="${classe} ed-v-lieu" data-verdict="${i}" title="Montrer l’élément">${texte}<span class="ed-v-voir">Montrer ›</span></button>`
          : `<div class="${classe}">${texte}</div>`
      })
      .join('')
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('[data-verdict]'))) {
      const ou = v[Number(b.dataset.verdict)]?.ou
      if (ou) b.addEventListener('click', () => this.montreLieu(ou))
    }
  }

  /** Cadre et choisit l'élément qu'un verdict du Contrôle désigne. */
  private montreLieu(ou: LieuVerdict): void {
    const c = cadreDuLieu(this.level, ou)
    if (!c) return
    const vue = vueSurCadre(
      c,
      Math.max(1, this.canvas.clientWidth),
      Math.max(1, this.canvas.clientHeight),
      ZOOM_MIN,
      ZOOM_MAX,
    )
    this.camX = vue.camX
    this.camY = vue.camY
    this.zoom = vue.zoom
    this.multi = []
    this.sel = 'index' in ou ? ({ kind: ou.kind, index: ou.index } as Sel) : ({ kind: ou.kind } as Sel)
    if (this.tool.kind !== 'select') this.setTool({ kind: 'select' })
    this.syncProps()
    this.draw()
  }

  /** La pastille du pli CONTRÔLE : l'état du tableau se lit pli fermé. */
  private peintPastilleControle(v: readonly { niveau: string }[]): void {
    const el = this.host.querySelector<HTMLElement>('#ed-check-badge')
    if (!el) return
    const err = v.filter((x) => x.niveau === 'erreur').length
    const alertes = v.length - err
    el.className = `ed-pli-badge ${err ? 'err' : alertes ? 'warn' : 'ok'}`
    el.textContent = err
      ? `${err} erreur${err > 1 ? 's' : ''}`
      : alertes
        ? `${alertes} alerte${alertes > 1 ? 's' : ''}`
        : 'valide'
  }

  /** LA JAUGE DU BUDGET : le moteur ne dessine que MAX_BOXES−1 blocs par
   * tableau, structures expansées comprises. Le concepteur doit le voir
   * AVANT de dépasser, pas au moment du refus. */
  private majJauge(): void {
    const host = document.getElementById('ed-budget')
    if (!host) return
    const poses = this.level.boxes.length
    const coques = coutStructures(this.level.structures)
    const total = poses + coques
    const max = MAX_BOXES - 1
    host.className =
      total > max ? 'ed-v err' : total > max * 0.88 ? 'ed-v warn' : 'ed-jauge'
    host.textContent = coques
      ? `${total} / ${max} blocs — ${poses} posés, ${coques} de structure`
      : `${total} / ${max} blocs`
  }

  private showCoords(x: number, y: number): void {
    this.el('ed-coords').textContent = `x ${Math.round(x)} · y ${Math.round(y)}`
  }

  // ——— Dessin ————————————————————————————————————————
  private draw(): void {
    const c = this.canvas
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = c.clientWidth
    const h = c.clientHeight
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
    }
    // le zoom en pour cent, à côté de ses boutons : on sait où l'on en est
    // (1 unité du monde = 1 pixel à 100 %)
    const zoomTexte = `${Math.round(this.zoom * 100)} %`
    if (this.zoomVal && this.zoomVal.textContent !== zoomTexte) this.zoomVal.textContent = zoomTexte
    const g = this.ctx
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    g.fillStyle = '#060d16'
    g.fillRect(0, 0, w, h)

    const b = this.level.bounds
    const a = this.toScreen(b.minX, b.maxY)
    const d = this.toScreen(b.maxX, b.minY)

    // grille du monde
    if (this.grid * this.zoom > 5) {
      g.strokeStyle = 'rgba(99,183,230,0.07)'
      g.lineWidth = 1
      g.beginPath()
      const step = this.grid * (this.grid * this.zoom < 12 ? 5 : 1)
      for (let x = Math.ceil(b.minX / step) * step; x <= b.maxX; x += step) {
        const p = this.toScreen(x, 0)
        g.moveTo(p.sx, a.sy)
        g.lineTo(p.sx, d.sy)
      }
      for (let y = Math.ceil(b.minY / step) * step; y <= b.maxY; y += step) {
        const p = this.toScreen(0, y)
        g.moveTo(a.sx, p.sy)
        g.lineTo(d.sx, p.sy)
      }
      g.stroke()
    }

    // cuve
    g.strokeStyle = '#2c4560'
    g.lineWidth = 2
    g.strokeRect(a.sx, a.sy, d.sx - a.sx, d.sy - a.sy)

    // zones d'état, sous tout le reste. Le rectangle est l'outil de TRAVAIL
    // (poignées, redimensionnement) ; le rayon d'action RÉEL est la lisière
    // ondulée, dessinée pleine — la même formule que le jeu (zoneOutline).
    for (const z of this.level.zones ?? []) {
      const p = this.toScreen(z.minX, z.maxY)
      const q = this.toScreen(z.maxX, z.minY)
      const col = ZONE_COLORS[z.force]
      // le cadre de travail, discret
      g.strokeStyle = col + '44'
      g.setLineDash([4, 6])
      g.lineWidth = 1
      g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      g.setLineDash([])
      // l'illustration de la cause, ajustée comme dans le jeu (contain,
      // centrée, marge 6 %) — on voit dans l'éditeur ce que verra le joueur
      const ta =
        z.force === 'eau'
          ? 1.5
          : z.force === 'glace'
            ? 0.667
            : z.force === 'vapeur'
              ? 1.0
              : 0
      if (ta > 0) {
        const name =
          z.force === 'eau'
            ? 'zone-buses'
            : z.force === 'glace'
              ? 'zone-hublot'
              : 'zone-conduite'
        const im = this.img(name)
        if (im) {
          const zw = (z.maxX - z.minX) * 0.94
          const zhh = (z.maxY - z.minY) * 0.94
          const sc = Math.min(zw / ta, zhh)
          const fw = ta * sc
          const fh = sc
          const cx = (z.minX + z.maxX) / 2
          const cy = (z.minY + z.maxY) / 2
          const ip = this.toScreen(cx - fw / 2, cy + fh / 2)
          g.globalAlpha = 0.8
          g.drawImage(im, ip.sx, ip.sy, fw * this.zoom, fh * this.zoom)
          g.globalAlpha = 1
        }
      }
      // la lisière réelle
      const pts = zoneOutline(z, 64)
      g.beginPath()
      for (let i = 0; i < pts.length; i++) {
        const sp = this.toScreen(pts[i].x, pts[i].y)
        if (i === 0) g.moveTo(sp.sx, sp.sy)
        else g.lineTo(sp.sx, sp.sy)
      }
      g.closePath()
      g.fillStyle = col + '26'
      g.fill()
      g.strokeStyle = col + 'bb'
      g.lineWidth = 1.5
      g.stroke()
      g.fillStyle = col
      g.font = LevelEditor.POLICE_LABEL
      g.fillText(
        `${zoneName(z)} · ${z.force.toUpperCase()}`,
        p.sx + 6,
        p.sy + 15,
      )
    }

    // cachettes : hachures sombres + étiquette — bien visibles À L'ÉDITEUR
    // (le concepteur doit les voir), voilées seulement en jeu. Le chemin
    // épouse la FORME (disque, capsule, coin, arc, rotation…).
    for (let ci = 0; ci < (this.level.caches ?? []).length; ci++) {
      const c = this.level.caches![ci]
      const p = this.toScreen(c.minX, c.maxY)
      const q = this.toScreen(c.maxX, c.minY)
      const w = q.sx - p.sx
      const h = q.sy - p.sy
      const chemin = (): void => {
        const pts = formeOutline(c, 56)
        g.beginPath()
        for (let k = 0; k < pts.length; k++) {
          const sp = this.toScreen(pts[k].x, pts[k].y)
          if (k === 0) g.moveTo(sp.sx, sp.sy)
          else g.lineTo(sp.sx, sp.sy)
        }
        g.closePath()
      }
      g.save()
      chemin()
      g.clip()
      g.fillStyle =
        c.style === 'paroi' ? 'rgba(58,68,80,0.50)' : 'rgba(20,28,40,0.45)'
      g.fillRect(p.sx, p.sy, w, h)
      g.strokeStyle = 'rgba(120,140,170,0.30)'
      g.lineWidth = 1
      g.beginPath()
      const pas = 14
      for (let x = -h; x < w; x += pas) {
        g.moveTo(p.sx + x, p.sy + h)
        g.lineTo(p.sx + x + h, p.sy)
      }
      g.stroke()
      g.restore()
      g.strokeStyle = '#8ea2bd'
      g.setLineDash([6, 5])
      g.lineWidth = 1.5
      chemin()
      g.stroke()
      g.setLineDash([])
      g.fillStyle = '#aebfd8'
      g.font = LevelEditor.POLICE_LABEL
      g.fillText(
        c.style === 'paroi'
          ? 'CACHETTE — paroi factice'
          : 'CACHETTE — voilée en jeu',
        p.sx + 6,
        p.sy + 15,
      )
    }

    // éponges
    this.level.sponges.forEach((sp, si) => {
      const p = this.toScreen(sp.minX, sp.minY + sp.rows * sp.cellSize)
      const q = this.toScreen(sp.minX + sp.cols * sp.cellSize, sp.minY)
      // une éponge peut prendre le dessus dans la Superposition : elle porte
      // alors le même liseré doré que les parois
      const gagnante =
        this.cutWinner?.kind === 'sponge' && this.cutWinner.index === si
      g.fillStyle = 'rgba(215,173,85,0.30)'
      g.fillRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      g.strokeStyle = gagnante ? '#ffd24a' : '#d7ad55'
      g.lineWidth = gagnante ? 3 : 1
      g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      if (sp.cellSize * this.zoom > 6) {
        g.strokeStyle = 'rgba(215,173,85,0.35)'
        g.beginPath()
        for (let i = 1; i < sp.cols; i++) {
          const x = this.toScreen(sp.minX + i * sp.cellSize, 0).sx
          g.moveTo(x, p.sy)
          g.lineTo(x, q.sy)
        }
        for (let j = 1; j < sp.rows; j++) {
          const y = this.toScreen(0, sp.minY + j * sp.cellSize).sy
          g.moveTo(p.sx, y)
          g.lineTo(q.sx, y)
        }
        g.stroke()
      }
    })

    // Zones d'effet des surfaces : la portée RÉELLE des auras, aux réglages
    // par défaut du banc (porteesAura : portée + rayon d'un grain, et la
    // portée à froid complet — la plaque froide s'étend, la chaudière
    // rétrécit). Le contour iso-distance d'un rectangle est un rectangle
    // arrondi de rayon = portée. Une forme à PIÈCES (chaudière, conduite)
    // rayonne depuis ce qu'elle dessine, pas depuis sa boîte : l'éditeur
    // trace l'iso-distance exacte de ses pièces (editor/aura.ts).
    const P = this.hooks.params?.() ?? DEFAULT_PARAMS
    // les formes physiques, UNE fois par tracé (mises en cache par
    // signature du décor) : les bouts plongés d'une conduite sondent toutes
    // les boîtes — pas à refaire pour chaque aura, à chaque mouvement
    const formes = formesPhysiques(this.level.boxes, this.level.bounds)
    const precedents = this.contoursAura
    this.contoursAura = new Map()
    // un point tous les ~2 pixels, au pas arrondi à une puissance de 2 : un
    // zoom continu ne recalcule pas les contours à chaque cran
    const pas = Math.min(16, Math.max(0.5, 2 ** Math.round(Math.log2(2 / this.zoom))))
    this.level.boxes.forEach((box, bi) => {
      const forme = formes[bi]
      for (const a of porteesAura(box, P)) {
        // L'aura PIVOTE avec sa pièce : la portée est une iso-distance de la
        // surface — une pièce oblique porte donc une aura oblique.
        const c = aPieces(box) ? this.contourAuraCache(precedents, forme, a.portee, pas) : null
        if (c) {
          if (a.fond) {
            g.beginPath()
            for (const surf of c.surfaces) {
              surf.forEach((pt, i) => {
                const sp = this.toScreen(pt.x, pt.y)
                if (i === 0) g.moveTo(sp.sx, sp.sy)
                else g.lineTo(sp.sx, sp.sy)
              })
              g.closePath()
            }
            // l'union des pièces gonflées : « nonzero » la remplit une fois
            g.fillStyle = a.couleur + a.fond
            g.fill('nonzero')
          }
          g.beginPath()
          for (const m of c.morceaux) {
            m.points.forEach((pt, i) => {
              const sp = this.toScreen(pt.x, pt.y)
              if (i === 0) g.moveTo(sp.sx, sp.sy)
              else g.lineTo(sp.sx, sp.sy)
            })
            // seul le bord ENTIER d'une pièce se referme : un arc ouvert
            // refermé tirerait une corde à travers la forme
            if (m.ferme) g.closePath()
          }
          g.strokeStyle = a.couleur + a.trait
          g.setLineDash(a.tirets)
          g.lineWidth = 1
          g.stroke()
          g.setLineDash([])
          continue
        }
        const w = (box.maxX - box.minX + 2 * a.portee) * this.zoom
        const h = (box.maxY - box.minY + 2 * a.portee) * this.zoom
        const r = Math.min(a.portee * this.zoom, w / 2, h / 2)
        const ctr = this.toScreen((box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2)
        g.save()
        g.translate(ctr.sx, ctr.sy)
        // même convention que le tracé des pièces : l'écran a l'axe y
        // inversé, l'angle trigonométrique s'y dessine en négatif
        if (box.angle) g.rotate((-box.angle * Math.PI) / 180)
        g.beginPath()
        g.roundRect(-w / 2, -h / 2, w, h, Math.max(0, r))
        if (a.fond) {
          g.fillStyle = a.couleur + a.fond
          g.fill()
        }
        g.strokeStyle = a.couleur + a.trait
        g.setLineDash(a.tirets)
        g.lineWidth = 1
        g.stroke()
        g.setLineDash([])
        g.restore()
      }
    })

    // LES STRUCTURES DE COQUE, sous le mobilier : on dessine les PAROIS
    // RÉELLEMENT FABRIQUÉES (portes percées comprises), pas un schéma —
    // le concepteur voit ce que le moteur verra
    const structs = this.level.structures ?? []
    if (structs.length > 0) {
      for (const paroi of boxesDesStructures(structs)) {
        const col = MAT_COLORS[paroi.material] ?? '#5c7183'
        if (paroi.forme === FORME_COQUE) {
          // une COQUE se trace morceau par morceau : ce qu'on voit est la
          // matière, et le creux reste creux — portes comprises
          for (const piece of coquePieces(paroi)) {
            g.beginPath()
            piece.forEach((pt, i) => {
              const sp = this.toScreen(pt.x, pt.y)
              if (i === 0) g.moveTo(sp.sx, sp.sy)
              else g.lineTo(sp.sx, sp.sy)
            })
            g.closePath()
            g.fillStyle = '#33465699'
            g.fill()
            g.strokeStyle = '#7f9bb3'
            g.lineWidth = 1
            g.stroke()
          }
          continue
        }
        const p = this.toScreen(paroi.minX, paroi.maxY)
        const q = this.toScreen(paroi.maxX, paroi.minY)
        g.save()
        if (paroi.angle) {
          const cx = (p.sx + q.sx) / 2
          const cy = (p.sy + q.sy) / 2
          g.translate(cx, cy)
          g.rotate((-paroi.angle * Math.PI) / 180)
          g.translate(-cx, -cy)
        }
        g.fillStyle = paroi.material === MAT_WALL ? '#33465699' : col + '99'
        g.fillRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
        g.strokeStyle = paroi.material === MAT_WALL ? '#7f9bb3' : col
        g.lineWidth = 1
        g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
        g.restore()
      }
      // l'emprise de chaque structure, en pointillé : c'est elle que les
      // poignées tiennent
      structs.forEach((st, si) => {
        const p = this.toScreen(st.minX, st.maxY)
        const q = this.toScreen(st.maxX, st.minY)
        const vise = this.sel?.kind === 'structure' && this.sel.index === si
        g.save()
        if (st.angle) {
          const cx = (p.sx + q.sx) / 2
          const cy = (p.sy + q.sy) / 2
          g.translate(cx, cy)
          g.rotate((-st.angle * Math.PI) / 180)
          g.translate(-cx, -cy)
        }
        g.setLineDash(vise ? [8, 5] : [3, 6])
        g.strokeStyle = vise ? '#8ee0ff' : '#5fd0ff66'
        g.lineWidth = vise ? 2 : 1
        g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
        g.setLineDash([])
        g.restore()
        if (vise || this.zoom > 0.16) {
          g.fillStyle = vise ? '#8ee0ff' : '#5fd0ff99'
          g.font = '600 10px ui-monospace, monospace'
          g.textAlign = 'left'
          g.fillText(
            `${st.type === STRUCT_COULOIR ? 'COULOIR' : 'CHAMBRE'} · ${coutStructures([st])} blocs`,
            p.sx + 4,
            p.sy - 5,
          )
        }
      })
    }

    // surfaces (les obliques pivotent autour de leur centre) — une FORME se
    // trace par son contour partagé (formeOutline) : ce que l'éditeur montre
    // est la silhouette que le shader et la physique évaluent en SDF.
    // Dans l'ordre de PEINTURE du jeu : les fonds d'abord, sous le reste.
    rangsDePeinture(this.level.boxes).forEach((bi) => {
      const box = this.level.boxes[bi]
      const col = MAT_COLORS[box.material] ?? '#888'
      const gagnant =
        this.cutWinner?.kind === 'box' && this.cutWinner.index === bi
      g.save()
      if (box.forme === FORME_COQUE) {
        for (const piece of coquePieces(box)) {
          g.beginPath()
          piece.forEach((pt, i) => {
            const sp = this.toScreen(pt.x, pt.y)
            if (i === 0) g.moveTo(sp.sx, sp.sy)
            else g.lineTo(sp.sx, sp.sy)
          })
          g.closePath()
          g.fillStyle = col + '55'
          g.fill()
          g.strokeStyle = gagnant ? '#ffd24a' : col
          g.lineWidth = gagnant ? 3 : 1.5
          g.stroke()
        }
        g.restore()
        return
      }
      if (box.forme) {
        const pts = formeOutline(box, 64)
        g.beginPath()
        for (let i = 0; i < pts.length; i++) {
          const s = this.toScreen(pts[i].x, pts[i].y)
          if (i === 0) g.moveTo(s.sx, s.sy)
          else g.lineTo(s.sx, s.sy)
        }
        g.closePath()
        g.fillStyle = col + '55'
        g.fill()
        g.strokeStyle = gagnant ? '#ffd24a' : col
        g.lineWidth = gagnant ? 3 : 1.5
        g.stroke()
        // la boîte englobante en filigrane quand la pièce est sélectionnée :
        // c'est elle que tiennent les poignées
        const sel = this.sel
        if (sel?.kind === 'box' && sel.index === bi) {
          const p = this.toScreen(box.minX, box.maxY)
          const q = this.toScreen(box.maxX, box.minY)
          g.strokeStyle = col + '44'
          g.lineWidth = 1
          g.setLineDash([4, 4])
          if (box.angle) {
            const cx = (p.sx + q.sx) / 2
            const cy = (p.sy + q.sy) / 2
            g.translate(cx, cy)
            g.rotate((-box.angle * Math.PI) / 180)
            g.translate(-cx, -cy)
          }
          g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
          g.setLineDash([])
        }
        g.restore()
        return
      }
      const p = this.toScreen(box.minX, box.maxY)
      const q = this.toScreen(box.maxX, box.minY)
      if (box.angle) {
        const cx = (p.sx + q.sx) / 2
        const cy = (p.sy + q.sy) / 2
        g.translate(cx, cy)
        g.rotate((-box.angle * Math.PI) / 180)
        g.translate(-cx, -cy)
      }
      g.fillStyle = col + '55'
      g.fillRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      g.strokeStyle = gagnant ? '#ffd24a' : col
      g.lineWidth = gagnant ? 3 : 1.5
      g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      g.restore()
    })

    // guides magnétiques : les repères pointillés d'un déplacement en cours
    if (this.guides.length > 0) {
      g.save()
      g.strokeStyle = '#ff5cf0'
      g.lineWidth = 1
      g.setLineDash([6, 5])
      for (const gd of this.guides) {
        g.beginPath()
        if (gd.axe === 'v') {
          const s = this.toScreen(gd.pos, 0)
          g.moveTo(s.sx, 0)
          g.lineTo(s.sx, this.canvas.height)
        } else {
          const s = this.toScreen(0, gd.pos)
          g.moveTo(0, s.sy)
          g.lineTo(this.canvas.width, s.sy)
        }
        g.stroke()
      }
      g.restore()
    }

    // écarts ÉGAUX : les mesures roses de l'équirépartition — deux
    // segments à butées, chacun porte sa longueur ; quand les nombres
    // sont les mêmes, c'est équitablement réparti.
    if (this.ecarts.length > 0) {
      g.save()
      g.strokeStyle = '#ff5cf0'
      g.lineWidth = 1
      g.setLineDash([])
      g.font = '11px ui-monospace, monospace'
      for (const ec of this.ecarts) {
        const p =
          ec.axe === 'x'
            ? this.toScreen(ec.a, ec.lat)
            : this.toScreen(ec.lat, ec.a)
        const q =
          ec.axe === 'x'
            ? this.toScreen(ec.b, ec.lat)
            : this.toScreen(ec.lat, ec.b)
        g.beginPath()
        g.moveTo(p.sx, p.sy)
        g.lineTo(q.sx, q.sy)
        if (ec.axe === 'x') {
          g.moveTo(p.sx, p.sy - 5)
          g.lineTo(p.sx, p.sy + 5)
          g.moveTo(q.sx, q.sy - 5)
          g.lineTo(q.sx, q.sy + 5)
        } else {
          g.moveTo(p.sx - 5, p.sy)
          g.lineTo(p.sx + 5, p.sy)
          g.moveTo(q.sx - 5, q.sy)
          g.lineTo(q.sx + 5, q.sy)
        }
        g.stroke()
        const txt = `${Math.round(Math.abs(ec.b - ec.a))}`
        const mx = (p.sx + q.sx) / 2
        const my = (p.sy + q.sy) / 2
        const wT = g.measureText(txt).width
        g.fillStyle = 'rgba(20,26,34,0.92)'
        g.fillRect(mx - wT / 2 - 4, my - 8, wT + 8, 15)
        g.fillStyle = '#ffd9fb'
        g.fillText(txt, mx - wT / 2, my + 3)
      }
      g.restore()
    }

    // ROTATION en cours : l'angle s'affiche en vif près de la poignée —
    // « (accordée) » quand il épouse celui d'une autre paroi oblique
    if (this.drag?.mode === 'rotate' && this.sel?.kind === 'box') {
      const b = this.level.boxes[this.sel.index]
      const h = this.rotateHandlePos()
      if (b && h) {
        const angle = b.angle ?? 0
        const idx = this.sel.index
        const accord =
          angle !== 0 &&
          this.level.boxes.some((o, i) => i !== idx && (o.angle ?? 0) === angle)
        const txt = accord ? `${angle}° (accordée)` : `${angle}°`
        g.save()
        g.font = '12px ui-monospace, monospace'
        const wT = g.measureText(txt).width
        const bx = h.sx + 14
        const by = h.sy - 18
        g.fillStyle = 'rgba(20,26,34,0.92)'
        g.strokeStyle = '#ff5cf0'
        g.lineWidth = 1
        g.fillRect(bx - 6, by - 13, wT + 12, 20)
        g.strokeRect(bx - 6, by - 13, wT + 12, 20)
        g.fillStyle = '#ffd9fb'
        g.fillText(txt, bx, by + 2)
        g.restore()
      }
    }

    // sas
    {
      const e = this.level.exit
      const p = this.toScreen(e.minX, e.maxY)
      const q = this.toScreen(e.maxX, e.minY)
      g.fillStyle = 'rgba(53,224,164,0.22)'
      g.fillRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      g.strokeStyle = '#35e0a4'
      g.lineWidth = 2
      g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      g.fillStyle = '#35e0a4'
      g.font = LevelEditor.POLICE_LABEL
      g.fillText('SAS', p.sx + 5, p.sy + 14)
      // le rayon d'aspiration : la vraie portée du courant qui hale l'eau
      // (et la glace) vers la bouche — réglage par défaut du banc
      const mx = (e.minX + e.maxX) / 2
      const my = (e.minY + e.maxY) / 2
      const m = this.toScreen(mx, my)
      g.strokeStyle = 'rgba(53,224,164,0.35)'
      g.setLineDash([6, 5])
      g.lineWidth = 1
      g.beginPath()
      g.arc(m.sx, m.sy, P.exitRadius * this.zoom, 0, Math.PI * 2)
      g.stroke()
      g.setLineDash([])
      g.fillStyle = 'rgba(53,224,164,0.55)'
      g.font = '600 9px ui-monospace, monospace'
      g.fillText('ASPIRATION', m.sx - 28, m.sy - P.exitRadius * this.zoom - 4)
    }

    // décals (tuyaux, vannes) : du décor pur, dessiné comme dans la cuve —
    // un tableau chargé avec ses décals se relit fidèlement ici
    for (const dcl of this.level.decals ?? []) {
      const im = this.img(`decal-${dcl.kind}`)
      const dp = this.toScreen(dcl.x - dcl.w / 2, dcl.y + dcl.h / 2)
      const dw = dcl.w * this.zoom
      const dh = dcl.h * this.zoom
      if (!im) {
        // image pas (encore) là : un gabarit tient sa place — le décal
        // reste visible, donc saisissable et déplaçable comme le reste
        g.save()
        g.strokeStyle = 'rgba(169,192,210,0.5)'
        g.lineWidth = 1
        g.setLineDash([3, 3])
        g.strokeRect(dp.sx, dp.sy, dw, dh)
        g.setLineDash([])
        g.fillStyle = 'rgba(169,192,210,0.6)'
        g.font = '10px ui-monospace, monospace'
        g.fillText(dcl.kind, dp.sx + 3, dp.sy + 12)
        g.restore()
        continue
      }
      g.save()
      g.globalAlpha = dcl.fade ?? 0.55
      if (dcl.flip) {
        g.translate(dp.sx + dw, dp.sy)
        g.scale(-1, 1)
        g.drawImage(im, 0, 0, dw, dh)
      } else {
        g.drawImage(im, dp.sx, dp.sy, dw, dh)
      }
      g.restore()
    }

    // ---- Lampes : la monture (soleil à rayons), la hauteur en toutes
    // lettres, et — sur la lampe sélectionnée — sa portée réelle en
    // pointillé. L'ombre elle-même se juge au bouton ESSAYER.
    const lumieres = this.level.lumieres ?? []
    const diagCuve = Math.hypot(
      this.level.bounds.maxX - this.level.bounds.minX,
      this.level.bounds.maxY - this.level.bounds.minY,
    )
    // Sans lampe posée, la cuve garde sa LAMPE PAR DÉFAUT — invisible en
    // jeu, mais elle éclaire : c'est elle qui explique qu'un tableau reste
    // lumineux à éclairage général 0. On la montre ici en fantôme, sinon le
    // modèle est incompréhensible (« d'où vient cette lumière ? »).
    if (lumieres.length === 0) {
      const b = this.level.bounds
      const s0 = this.toScreen(
        (b.minX + b.maxX) / 2,
        b.minY + (b.maxY - b.minY) * 0.7,
      )
      g.save()
      g.setLineDash([4, 4])
      g.strokeStyle = '#ffd97788'
      g.lineWidth = 1.5
      g.beginPath()
      g.arc(s0.sx, s0.sy, 10, 0, Math.PI * 2)
      g.stroke()
      g.beginPath()
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2
        g.moveTo(s0.sx + Math.cos(a) * 13, s0.sy + Math.sin(a) * 13)
        g.lineTo(s0.sx + Math.cos(a) * 18, s0.sy + Math.sin(a) * 18)
      }
      g.stroke()
      g.setLineDash([])
      g.fillStyle = '#ffd977aa'
      g.font = '600 9px ui-monospace, monospace'
      g.fillText('LAMPE PAR DÉFAUT — invisible en jeu', s0.sx + 22, s0.sy - 6)
      g.fillText('posez une lampe pour la remplacer', s0.sx + 22, s0.sy + 6)
      g.restore()
    }
    for (let i = 0; i < lumieres.length; i++) {
      const l = lumieres[i]
      const s = this.toScreen(l.x, l.y)
      const selLampe = this.sel?.kind === 'lumiere' && this.sel.index === i
      const eteinte = i >= MAX_LUMIERES // au-delà du plafond : elle n'éclaire pas
      // le pictogramme prend la couleur de la lampe (le blanc neutre garde
      // le jaune d'interface : un soleil blanc disparaîtrait sur la cuve)
      const col = eteinte
        ? '#7b93a8'
        : l.couleur && l.couleur !== '#ffffff'
          ? l.couleur
          : '#ffd977'
      g.save()
      // le bandeau se dessine en SEGMENT à sa vraie longueur : on voit d'un
      // coup d'œil ce qu'il couvre, et l'angle se lit sans ouvrir la fiche
      if (l.forme === 'bandeau') {
        const demi = ((l.longueur ?? 260) / 2) * this.zoom
        const a = (((l.angle ?? 0) % 360) * Math.PI) / 180
        const dx = Math.cos(a) * demi
        const dy = -Math.sin(a) * demi // écran : y vers le bas
        g.strokeStyle = col + (selLampe ? 'ff' : 'aa')
        g.lineWidth = selLampe ? 5 : 4
        g.beginPath()
        g.moveTo(s.sx - dx, s.sy - dy)
        g.lineTo(s.sx + dx, s.sy + dy)
        g.stroke()
      }
      // rayons — ceux d'une lampe ORIENTÉE ne partent que dans son secteur :
      // on lit d'un coup d'œil de quel côté elle éclaire
      const dirL = l.direction === undefined ? null : (l.direction * Math.PI) / 180
      const demiL = (borneOuverture(l.ouverture ?? OUVERTURE_DEFAUT) * Math.PI) / 360
      g.strokeStyle = col + (selLampe ? 'ff' : 'aa')
      g.lineWidth = selLampe ? 2 : 1.5
      g.beginPath()
      for (let k = 0; k < 8; k++) {
        // (écran : y vers le bas — l'angle du monde se retourne)
        const a = dirL === null ? (k / 8) * Math.PI * 2 : -dirL + ((k - 3.5) / 3.5) * Math.min(demiL, Math.PI * 0.6)
        g.moveTo(s.sx + Math.cos(a) * 9, s.sy + Math.sin(a) * 9)
        g.lineTo(s.sx + Math.cos(a) * 15, s.sy + Math.sin(a) * 15)
      }
      g.stroke()
      if (dirL !== null) {
        // la flèche de la direction, et — lampe choisie — sa poignée au bout
        const bx = s.sx + Math.cos(dirL) * BRAS_LAMPE_PX
        const by = s.sy - Math.sin(dirL) * BRAS_LAMPE_PX
        g.strokeStyle = col + (selLampe ? 'ff' : '88')
        g.lineWidth = selLampe ? 2 : 1.5
        g.beginPath()
        g.moveTo(s.sx + Math.cos(dirL) * 18, s.sy - Math.sin(dirL) * 18)
        g.lineTo(bx, by)
        g.stroke()
        if (selLampe) {
          g.fillStyle = '#0a1420'
          g.beginPath()
          g.arc(bx, by, 6, 0, Math.PI * 2)
          g.fill()
          g.stroke()
        } else {
          for (const da of [2.6, -2.6]) {
            g.beginPath()
            g.moveTo(bx, by)
            g.lineTo(bx + Math.cos(-dirL + da) * 9, by + Math.sin(-dirL + da) * 9)
            g.stroke()
          }
        }
      }
      // la monture
      g.fillStyle = col
      g.beginPath()
      g.arc(s.sx, s.sy, 6, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = '#0a1420'
      g.lineWidth = 1
      g.stroke()
      // hauteur en toutes lettres : c'est le réglage qui sculpte l'ombre
      g.fillStyle = col + 'cc'
      g.font = '600 9px ui-monospace, monospace'
      g.fillText(
        eteinte
          ? `LAMPE ${i + 1} — ÉTEINTE (plafond)`
          : `${l.forme === 'bandeau' ? 'BANDE' : dirL === null ? 'LAMPE' : 'APPLIQUE'} ${i + 1} · h ${l.h ?? LAMPE_HAUTEUR_DEFAUT}`,
        s.sx + 18,
        s.sy - 6,
      )
      if (selLampe) {
        const portee = l.portee && l.portee > 0 ? l.portee : diagCuve * 0.62
        g.strokeStyle = col + '55'
        g.setLineDash([6, 5])
        g.lineWidth = 1
        g.beginPath()
        if (dirL === null) {
          g.arc(s.sx, s.sy, portee * this.zoom, 0, Math.PI * 2)
        } else {
          // LE SECTEUR d'une lampe orientée : ses deux bords et l'arc de sa
          // portée (un bandeau l'éclaire depuis toute sa longueur : le tracé
          // est celui de son milieu)
          g.moveTo(s.sx, s.sy)
          g.arc(s.sx, s.sy, portee * this.zoom, -dirL - demiL, -dirL + demiL)
          g.closePath()
        }
        g.stroke()
        g.setLineDash([])
        g.fillStyle = col + '88'
        const aTxt = dirL === null ? Math.PI / 4 : dirL
        g.fillText(
          'PORTÉE',
          s.sx + portee * this.zoom * Math.cos(aTxt) + 4,
          s.sy - portee * this.zoom * Math.sin(aTxt) - 4,
        )
      }
      g.restore()
    }

    // ---- Mécanismes laser : portes, cibles, émetteurs, et l'APERÇU du
    // faisceau — le même traceur que le jeu (sans miroir de glace : il n'y a
    // pas de corps ici, le rayon file droit et montre le trajet à vide).
    const portes = this.level.portes ?? []
    const cibles = this.level.cibles ?? []
    const lasers = this.level.lasers ?? []
    for (let i = 0; i < portes.length; i++) {
      const q = portes[i]
      const p = this.toScreen(q.minX, q.maxY)
      const r = this.toScreen(q.maxX, q.minY)
      // LA PORTE BLINDÉE, comme en jeu (render/porteBlindee.ts) : la dalle
      // debout ; OUVERTE AU REPOS, enfoncée — sa fente seule au ras du sol,
      // elle en sortira quand son canal l'alimentera. Le cadre ambre pâle la
      // désigne (le rouge d'avant est réservé à l'alerte des cinématiques)
      const ouverte = q.repos === 'ouverte'
      const vers = (x: number, y: number): { sx: number; sy: number } => this.toScreen(x, y)
      dessinePorte(g, q, ouverte ? 0 : 1, ouverte ? 0 : 1, { sommet: vers, pied: vers, oeil: null, temps: 0 }, this.img('porte-blindee'))
      g.strokeStyle = '#f2c98e'
      g.lineWidth = 1.5
      if (ouverte) g.setLineDash([6, 4])
      g.strokeRect(p.sx, p.sy, r.sx - p.sx, r.sy - p.sy)
      g.setLineDash([])
      g.fillStyle = '#f2c98e'
      g.font = '600 10px ui-monospace, monospace'
      const regle = q.regle === 'et' ? ' (ET)' : q.regle === 'ouex' ? ' (OUEX)' : ''
      g.fillText(
        q.canal < 0
          ? 'PORTE SCÉNARISÉE'
          : `PORTE → CANAL ${q.canal}${regle}${ouverte ? ' · OUVERTE AU REPOS' : ''}`,
        p.sx + 4,
        p.sy - 4,
      )
      // LA MATÉRIALISATION se lit sur la carte : la part déjà déployée à
      // mi-course, et son front en trait vif — la flèche dit où il va. On
      // voit d'un coup d'œil de quel côté le corps sera poussé.
      if (q.materialisation) {
        // l'aperçu se prend à MI-AIRE, pas à mi-course : sur un éventail
        // étroit, la mi-course ne montre qu'un éclat dans un coin (6 % sur
        // une porte 40 × 340 pivotée sur un angle) et ne dit rien de la
        // forme balayée. On cherche l'avancement qui en matérialise la
        // moitié — vingt pas de dichotomie, c'est un dessin d'éditeur.
        let lo = 0
        let hi = 1
        for (let k = 0; k < 20; k++) {
          const mid = (lo + hi) / 2
          if (portePart(q, mid) < 0.5) lo = mid
          else hi = mid
        }
        const { contour, front } = portePolygone(q, (lo + hi) / 2)
        g.fillStyle = 'rgba(99,183,230,0.22)'
        g.beginPath()
        for (let k = 0; k < contour.length; k++) {
          const c = this.toScreen(contour[k].x, contour[k].y)
          if (k === 0) g.moveTo(c.sx, c.sy)
          else g.lineTo(c.sx, c.sy)
        }
        g.closePath()
        g.fill()
        if (front.length === 2) {
          const f0 = this.toScreen(front[0].x, front[0].y)
          const f1 = this.toScreen(front[1].x, front[1].y)
          g.strokeStyle = '#d6e8f5'
          g.lineWidth = 2.5
          g.beginPath()
          g.moveTo(f0.sx, f0.sy)
          g.lineTo(f1.sx, f1.sy)
          g.stroke()
          // la flèche : du milieu du front, vers ce qui reste à combler
          const k = porteCoupe(q, (lo + hi) / 2)
          const mx = (front[0].x + front[1].x) / 2
          const my = (front[0].y + front[1].y) / 2
          const L = Math.min(40, Math.hypot(q.maxX - q.minX, q.maxY - q.minY) / 4)
          const m0 = this.toScreen(mx, my)
          const m1 = this.toScreen(mx + k.nx * L, my + k.ny * L)
          const ax = m1.sx - m0.sx
          const ay = m1.sy - m0.sy
          const al = Math.hypot(ax, ay) || 1
          g.beginPath()
          g.moveTo(m0.sx, m0.sy)
          g.lineTo(m1.sx, m1.sy)
          g.moveTo(m1.sx - (ax * 6 + ay * 4) / al, m1.sy - (ay * 6 - ax * 4) / al)
          g.lineTo(m1.sx, m1.sy)
          g.lineTo(m1.sx - (ax * 6 - ay * 4) / al, m1.sy - (ay * 6 + ax * 4) / al)
          g.stroke()
        }
      }
    }
    // chasses : le rectangle, et des chevrons dans le sens du souffle — le
    // même dessin qu'en jeu, immobile
    const chasses = this.level.chasses ?? []
    for (let i = 0; i < chasses.length; i++) {
      const q = chasses[i]
      const p = this.toScreen(q.minX, q.maxY)
      const r = this.toScreen(q.maxX, q.minY)
      const w = r.sx - p.sx
      const h = r.sy - p.sy
      g.save()
      g.beginPath()
      g.rect(p.sx, p.sy, w, h)
      g.clip()
      g.fillStyle = 'rgba(79,200,255,0.10)'
      g.fillRect(p.sx, p.sy, w, h)
      const rad = (q.angle * Math.PI) / 180
      const ux = Math.cos(rad)
      const uy = -Math.sin(rad)
      const pas = Math.max(14, 90 * this.zoom)
      const taille = Math.max(5, 22 * this.zoom)
      const L = Math.hypot(w, h)
      const cx = (p.sx + r.sx) / 2
      const cy = (p.sy + r.sy) / 2
      g.strokeStyle = 'rgba(120,225,255,0.6)'
      g.lineWidth = 1.5
      g.beginPath()
      for (let rr = -L / 2; rr <= L / 2; rr += pas * 1.4) {
        for (let t = -L / 2; t <= L / 2; t += pas) {
          const x = cx + ux * t - uy * rr
          const y = cy + uy * t + ux * rr
          g.moveTo(x - ux * taille + uy * taille * 0.6, y - uy * taille - ux * taille * 0.6)
          g.lineTo(x, y)
          g.lineTo(x - ux * taille - uy * taille * 0.6, y - uy * taille + ux * taille * 0.6)
        }
      }
      g.stroke()
      g.restore()
      g.strokeStyle = '#4fc8ff'
      g.lineWidth = 1.5
      g.strokeRect(p.sx, p.sy, w, h)
      g.fillStyle = '#9fe0ff'
      g.font = '600 10px ui-monospace, monospace'
      g.fillText(
        `CHASSE ${i} → ${q.angle}°` +
          (q.canal === undefined
            ? ' · PERMANENTE'
            : q.canal < 0
              ? ' · SÉQUENCE'
              : ` · CANAL ${q.canal}${q.regle === 'et' ? ' (ET)' : ''}`),
        p.sx + 4,
        p.sy - 4,
      )
    }
    // rails magnétiques : la bande de capture (l'arc s'accroche n'importe où
    // le long de la ligne), la ligne, ses nœuds, et les CHEVRONS du sens de
    // circulation — l'ordre du tracé est le sens de l'arc.
    const rails = this.level.rails ?? []
    for (let i = 0; i < rails.length; i++) {
      const pts = rails[i].points
      if (pts.length < 2) continue
      const selRail = this.sel?.kind === 'rail' && this.sel.index === i
      const chemin = (): void => {
        g.beginPath()
        const p0 = this.toScreen(pts[0].x, pts[0].y)
        g.moveTo(p0.sx, p0.sy)
        for (let k = 1; k < pts.length; k++) {
          const pk = this.toScreen(pts[k].x, pts[k].y)
          g.lineTo(pk.sx, pk.sy)
        }
      }
      g.strokeStyle = 'rgba(150,120,255,0.09)'
      g.lineWidth = Math.max(2, P.plasmaRailRadius * 2 * this.zoom)
      g.lineJoin = 'round'
      g.lineCap = 'round'
      chemin()
      g.stroke()
      g.strokeStyle = selRail ? '#cdb4ff' : 'rgba(150,120,255,0.55)'
      g.lineWidth = selRail ? 2.5 : 1.8
      g.setLineDash([3, 8])
      chemin()
      g.stroke()
      g.setLineDash([])
      g.strokeStyle = selRail ? '#e6dcff' : 'rgba(190,160,255,0.8)'
      g.lineWidth = 1.6
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k]
        const b = pts[k + 1]
        const len = Math.hypot(b.x - a.x, b.y - a.y)
        if (len < 1) continue
        const ux = (b.x - a.x) / len
        const uy = (b.y - a.y) / len
        const n = Math.max(1, Math.floor((len * this.zoom) / 34))
        const taille = 6
        for (let m = 1; m <= n; m++) {
          const t = m / (n + 1)
          const p = this.toScreen(a.x + ux * len * t, a.y + uy * len * t)
          const ex = ux
          const ey = -uy // écran : y vers le bas
          g.beginPath()
          g.moveTo(
            p.sx - (ex + ey * 0.6) * taille,
            p.sy - (ey - ex * 0.6) * taille,
          )
          g.lineTo(p.sx, p.sy)
          g.lineTo(
            p.sx - (ex - ey * 0.6) * taille,
            p.sy - (ey + ex * 0.6) * taille,
          )
          g.stroke()
        }
      }
      // LES NŒUDS. Au repos, de simples pastilles ; sur le rail
      // SÉLECTIONNÉ, de vraies POIGNÉES CARRÉES à la taille de la prise —
      // c'est ce qui dit qu'un point se tire tout seul, et c'est ce qui
      // manquait pour régler un tronçon sans emporter le rail entier.
      const actif = selRail ? this.noeudActif() : -1
      for (let k = 0; k < pts.length; k++) {
        const p = this.toScreen(pts[k].x, pts[k].y)
        if (!selRail) {
          g.fillStyle = '#b8a0f5'
          g.beginPath()
          g.arc(p.sx, p.sy, k === 0 || k === pts.length - 1 ? 4 : 2.5, 0, Math.PI * 2)
          g.fill()
          continue
        }
        const c = Math.max(4, Math.min(9, this.prise * 0.7))
        g.fillStyle = k === actif ? '#fff2b0' : '#e6dcff'
        g.strokeStyle = '#2a1c47'
        g.lineWidth = 1.4
        g.beginPath()
        g.rect(p.sx - c, p.sy - c, c * 2, c * 2)
        g.fill()
        g.stroke()
        // le DÉPART du tracé porte un point : c'est par là que l'arc entre
        if (k === 0) {
          g.fillStyle = '#2a1c47'
          g.beginPath()
          g.arc(p.sx, p.sy, Math.max(1.5, c * 0.3), 0, Math.PI * 2)
          g.fill()
        }
      }
      // LES MESURES du rail tenu : chaque tronçon dit sa longueur, à
      // l'endroit où on la règle — sans quoi « allonger un peu » se fait
      // à l'œil, et le concepteur repasse par le panneau à chaque essai.
      if (selRail) {
        g.font = '600 10px ui-monospace, monospace'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        for (let k = 0; k + 1 < pts.length; k++) {
          const a = pts[k]
          const b = pts[k + 1]
          const len = Math.hypot(b.x - a.x, b.y - a.y)
          if (len * this.zoom < 26) continue
          // décalée d'un cheveu SUR LE CÔTÉ : au milieu pile, l'étiquette
          // recouvrait le chevron qui dit le sens de l'arc
          const m = this.toScreen((a.x + b.x) / 2, (a.y + b.y) / 2)
          const nx = ((b.y - a.y) / len) * 14
          const ny = ((b.x - a.x) / len) * 14
          m.sx += nx
          m.sy += ny
          const txt = String(Math.round(len))
          const l = g.measureText(txt).width + 8
          g.fillStyle = 'rgba(20,14,36,0.78)'
          g.fillRect(m.sx - l / 2, m.sy - 8, l, 15)
          g.fillStyle = '#e6dcff'
          g.fillText(txt, m.sx, m.sy)
        }
        g.textAlign = 'left'
        g.textBaseline = 'alphabetic'
      }
    }
    // L'ACCROCHE ANNONCÉE : le nœud voisin où le point tiré va se poser
    // s'entoure d'un halo — on voit la jonction se faire AVANT de lâcher.
    if (this.railAccroche) {
      const a = this.toScreen(this.railAccroche.x, this.railAccroche.y)
      g.strokeStyle = '#ffe58a'
      g.lineWidth = 2
      g.beginPath()
      g.arc(a.sx, a.sy, Math.max(8, this.prise), 0, Math.PI * 2)
      g.stroke()
    }
    // l'aperçu des faisceaux d'abord : les pastilles se dessinent par-dessus
    const touchees = new Set<number>()
    for (const em of lasers) {
      const t = traceLaser(em, {
        bounds: this.level.bounds,
        boxes: this.level.boxes,
        // l'aperçu se trace AU REPOS : une porte ouverte au repos laisse
        // passer le rayon
        portesFermees: portes.filter((q) => q.repos !== 'ouverte'),
        cibles,
        iceNormal: null,
        eau: null, // pas de corps dans l'aperçu : ni miroir, ni prisme…
        vapeur: null, // …ni nuage : les rails restent muets, le trajet est à vide
        rails: this.level.rails ?? [],
      })
      for (const c of t.touchees) touchees.add(c)
      g.strokeStyle = 'rgba(255,90,70,0.8)'
      g.lineWidth = 1.5
      g.setLineDash([8, 6])
      g.beginPath()
      const p0 = this.toScreen(t.points[0].x, t.points[0].y)
      g.moveTo(p0.sx, p0.sy)
      for (let k = 1; k < t.points.length; k++) {
        const pk = this.toScreen(t.points[k].x, t.points[k].y)
        g.lineTo(pk.sx, pk.sy)
      }
      g.stroke()
      g.setLineDash([])
    }
    for (let i = 0; i < cibles.length; i++) {
      const t = cibles[i]
      const p = this.toScreen(t.x, t.y)
      const rr = Math.max(5, t.r * this.zoom)
      g.beginPath()
      g.arc(p.sx, p.sy, rr, 0, Math.PI * 2)
      g.fillStyle = touchees.has(i)
        ? 'rgba(110,255,185,0.30)'
        : 'rgba(48,64,76,0.7)'
      g.fill()
      g.strokeStyle = touchees.has(i)
        ? '#6dffb8'
        : t.mode === 'nor'
          ? '#c99a4e'
          : '#7b93a8'
      g.lineWidth = 2
      g.stroke()
      if (t.mode === 'nor') {
        // l'anneau pointillé ambré du récepteur À MAINTIEN (même langage
        // visuel qu'en jeu) : la porte veut le faisceau TENU
        g.beginPath()
        g.setLineDash([3, 5])
        g.arc(p.sx, p.sy, rr * 0.72, 0, Math.PI * 2)
        g.strokeStyle = '#a67c3f'
        g.lineWidth = 1.5
        g.stroke()
        g.setLineDash([])
      } else if (t.mode === 'maintien') {
        g.beginPath()
        g.setLineDash([2, 4])
        g.arc(p.sx, p.sy, rr * 0.72, 0, Math.PI * 2)
        g.strokeStyle = '#5f8fb0'
        g.lineWidth = 1.5
        g.stroke()
        g.setLineDash([])
      } else if (t.mode === 'bascule') {
        for (const a0 of [0.15, Math.PI + 0.15]) {
          g.beginPath()
          g.arc(p.sx, p.sy, rr * 0.72, a0, a0 + Math.PI - 0.3)
          g.strokeStyle = '#8a6cb0'
          g.lineWidth = 1.8
          g.stroke()
        }
      } else if (t.mode === 'memoire') {
        // l'anneau PLEIN vert d'eau : un bit qui tient (même dessin qu'en jeu)
        g.beginPath()
        g.arc(p.sx, p.sy, rr * 0.72, 0, Math.PI * 2)
        g.strokeStyle = '#4fa58a'
        g.lineWidth = 1.8
        g.stroke()
      } else if (t.mode === 'efface') {
        // la croix rouge : elle reprend, elle n'allume rien. Quatre
        // branches SANS centre : le cœur de la pastille porte son numéro
        g.beginPath()
        for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          g.moveTo(p.sx + dx * rr * 0.36, p.sy + dy * rr * 0.36)
          g.lineTo(p.sx + dx * rr * 0.6, p.sy + dy * rr * 0.6)
        }
        g.strokeStyle = '#b0605a'
        g.lineWidth = 1.8
        g.stroke()
      }
      g.fillStyle = touchees.has(i) ? '#0c1a14' : '#cfe2ef'
      g.font = '700 10px ui-monospace, monospace'
      const num = String(canalDeCible(cibles, i))
      g.fillText(num, p.sx - 3 * num.length, p.sy + 3.5)
    }
    // LE MÉTA POSÉ : plots d'article (pointillés teintés par la monnaie,
    // icône + prix), banc des mémoires, marchand, éclats — le langage du jeu
    for (const p of this.level.plots ?? []) {
      const a = this.toScreen(p.minX, p.maxY)
      const b = this.toScreen(p.maxX, p.minY)
      const teinte = p.monnaie === 'memoire' ? '109,255,184' : '140,215,255'
      g.fillStyle = `rgba(${teinte},0.08)`
      g.fillRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
      g.setLineDash([7, 6])
      g.strokeStyle = `rgba(${teinte},0.8)`
      g.lineWidth = 1.5
      g.strokeRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
      g.setLineDash([])
      const fiche = ficheArticle(p)
      const cx = (a.sx + b.sx) / 2
      const cy = (a.sy + b.sy) / 2
      const t = Math.max(9, Math.min(22, 80 * this.zoom))
      g.textAlign = 'center'
      g.font = `${t}px system-ui`
      g.fillText(fiche?.icone ?? '?', cx, cy - t * 0.15)
      g.fillStyle = `rgba(${teinte},0.95)`
      g.font = `600 ${Math.max(8, Math.round(t * 0.55))}px ui-monospace, monospace`
      g.fillText(
        `${p.prix ?? fiche?.prix ?? '?'} ${p.monnaie === 'memoire' ? 'mém.' : 'cL'}`,
        cx,
        cy + t * 0.75,
      )
      g.textAlign = 'left'
    }
    // LES ANCRES MÉTA : les rendez-vous du module, en trait ambré — on les
    // veut LISIBLES sans être confondues avec les plots d'article
    for (const a of this.level.ancres ?? []) {
      const p0 = this.toScreen(a.minX, a.maxY)
      const p1 = this.toScreen(a.maxX, a.minY)
      const barre = a.role === 'degat' || a.role === 'sceau' || a.role === 'porte-cuve'
      const teinte = barre ? '255,120,110' : '236,178,90'
      g.fillStyle = `rgba(${teinte},0.10)`
      g.fillRect(p0.sx, p0.sy, p1.sx - p0.sx, p1.sy - p0.sy)
      g.setLineDash(barre ? [3, 4] : [9, 5])
      g.strokeStyle = `rgba(${teinte},0.9)`
      g.lineWidth = 1.5
      g.strokeRect(p0.sx, p0.sy, p1.sx - p0.sx, p1.sy - p0.sy)
      g.setLineDash([])
      const cx = (p0.sx + p1.sx) / 2
      const cy = (p0.sy + p1.sy) / 2
      const fiche =
        a.role === 'station' || a.role === 'degat'
          ? ficheReparation(a.id ?? '')
          : null
      g.textAlign = 'center'
      if (fiche) {
        const t = Math.max(9, Math.min(20, 70 * this.zoom))
        g.font = `${t}px system-ui`
        g.fillStyle = `rgba(${teinte},0.95)`
        g.fillText(fiche.icone, cx, cy + t * 0.35)
      }
      g.fillStyle = `rgba(${teinte},0.95)`
      g.font = '600 9px ui-monospace, monospace'
      g.fillText(
        fiche ? `${ANCRE_NOMS[a.role].toUpperCase()} · ${fiche.nom}` : ANCRE_NOMS[a.role].toUpperCase(),
        cx,
        p0.sy - 5,
      )
      g.textAlign = 'left'
    }
    // LES PUPITRES : bleu console — la famille du banc (même mobilier),
    // mais chacun porte l'icône de SON écran, pour qu'un module truffé de
    // consoles se lise d'un coup d'œil.
    for (const q of this.level.pupitres ?? []) {
      const a = this.toScreen(q.minX, q.maxY)
      const b = this.toScreen(q.maxX, q.minY)
      const fiche = fichePupitre(q.ecran)
      g.fillStyle = 'rgba(95,208,255,0.10)'
      g.fillRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
      g.setLineDash([4, 7])
      g.strokeStyle = 'rgba(95,208,255,0.85)'
      g.lineWidth = 1.5
      g.strokeRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
      g.setLineDash([])
      const cx = (a.sx + b.sx) / 2
      g.textAlign = 'center'
      g.fillStyle = 'rgba(95,208,255,0.95)'
      g.font = `${Math.max(10, Math.min(24, 80 * this.zoom))}px system-ui`
      g.fillText(fiche?.icone ?? '?', cx, (a.sy + b.sy) / 2 + 4)
      g.fillStyle = '#a9e4ff'
      g.font = '600 9px ui-monospace, monospace'
      g.fillText(plaquePupitre(q), cx, a.sy - 5)
      g.textAlign = 'left'
    }
    if (this.level.bancMemoires) {
      const bz = this.level.bancMemoires
      const a = this.toScreen(bz.minX, bz.maxY)
      const b = this.toScreen(bz.maxX, bz.minY)
      g.fillStyle = 'rgba(109,255,184,0.10)'
      g.fillRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
      g.setLineDash([4, 7])
      g.strokeStyle = 'rgba(109,255,184,0.8)'
      g.lineWidth = 1.5
      g.strokeRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
      g.setLineDash([])
      g.textAlign = 'center'
      g.font = `${Math.max(10, Math.min(24, 80 * this.zoom))}px system-ui`
      g.fillText('⚛', (a.sx + b.sx) / 2, (a.sy + b.sy) / 2 + 4)
      g.fillStyle = '#8effcd'
      g.font = '600 9px ui-monospace, monospace'
      g.fillText('BANC DES MÉMOIRES', (a.sx + b.sx) / 2, a.sy - 5)
      g.textAlign = 'left'
    }
    if (this.level.marchand) {
      const p = this.toScreen(this.level.marchand.x, this.level.marchand.y)
      const rr = Math.max(8, 30 * this.zoom)
      g.beginPath()
      g.arc(p.sx, p.sy, rr, 0, Math.PI * 2)
      g.fillStyle = 'rgba(255,170,210,0.18)'
      g.fill()
      g.setLineDash([2, 5])
      g.strokeStyle = '#ffbedd'
      g.lineWidth = 1.6
      g.stroke()
      g.setLineDash([])
      g.fillStyle = '#ffbedd'
      g.font = '600 9px ui-monospace, monospace'
      g.fillText(
        figureMarchand(this.level) === 'automate' ? 'AUTOMATE' : 'L’AÎNÉ',
        p.sx - 26,
        p.sy - rr - 4,
      )
    }
    for (const e of this.level.eclats ?? []) {
      const p = this.toScreen(e.x, e.y)
      const rr = Math.max(6, 16 * this.zoom)
      g.beginPath()
      g.moveTo(p.sx, p.sy - rr * 1.15)
      g.lineTo(p.sx + rr * 0.72, p.sy)
      g.lineTo(p.sx, p.sy + rr * 1.15)
      g.lineTo(p.sx - rr * 0.72, p.sy)
      g.closePath()
      g.fillStyle = 'rgba(140,255,205,0.45)'
      g.fill()
      g.strokeStyle = '#8effcd'
      g.lineWidth = 1.5
      g.stroke()
      g.fillStyle = '#eafff5'
      g.font = '700 9px ui-monospace, monospace'
      const t = `+${e.memoire}`
      g.fillText(t, p.sx - 2.7 * t.length, p.sy + 3)
    }
    // les pastilles de CONDENSAT posées main (leur valeur en cL au centre)
    // et l'emplacement de FIOLE — le langage visuel du jeu
    for (let i = 0; i < (this.level.condensats ?? []).length; i++) {
      const c = this.level.condensats![i]
      const p = this.toScreen(c.x, c.y)
      const rr = Math.max(5, 15 * this.zoom)
      g.beginPath()
      g.arc(p.sx, p.sy, rr, 0, Math.PI * 2)
      g.fillStyle = 'rgba(140,215,255,0.45)'
      g.fill()
      g.strokeStyle = '#9fdcff'
      g.lineWidth = 1.5
      g.stroke()
      g.fillStyle = '#eaf7ff'
      g.font = '700 9px ui-monospace, monospace'
      const t = String(c.cl)
      g.fillText(t, p.sx - 2.7 * t.length, p.sy + 3)
    }
    if (this.level.fiole) {
      const p = this.toScreen(this.level.fiole.x, this.level.fiole.y)
      const rr = Math.max(6, 18 * this.zoom)
      g.beginPath()
      g.arc(p.sx, p.sy, rr, 0, Math.PI * 2)
      g.fillStyle = 'rgba(190,130,255,0.30)'
      g.fill()
      g.strokeStyle = '#c99aff'
      g.lineWidth = 2
      g.stroke()
      g.beginPath()
      g.arc(p.sx, p.sy, rr * 0.55, 0, Math.PI * 2)
      g.strokeStyle = '#e8d2ff'
      g.lineWidth = 1.2
      g.stroke()
      g.fillStyle = '#e8d2ff'
      g.font = '600 9px ui-monospace, monospace'
      g.fillText('FIOLE', p.sx - 13, p.sy - rr - 4)
    }
    for (const em of lasers) {
      const p = this.toScreen(em.x, em.y)
      const a = (-em.angle * Math.PI) / 180
      g.save()
      g.translate(p.sx, p.sy)
      g.rotate(a)
      const L = Math.max(9, 15 * this.zoom)
      g.fillStyle = '#2a3742'
      g.strokeStyle = '#ff8a70'
      g.lineWidth = 1.5
      g.beginPath()
      g.roundRect(-L, -L * 0.45, L * 1.7, L * 0.9, L * 0.2)
      g.fill()
      g.stroke()
      g.fillStyle = '#ff6a5a'
      g.beginPath()
      g.arc(L * 0.7, 0, Math.max(2.5, L * 0.22), 0, Math.PI * 2)
      g.fill()
      g.restore()
    }

    // LES PUITS DE GRAVITÉ : le cœur (un anneau plein — dedans, les orbites
    // sont sûres), la portée en pointillé, une croix, la force écrite
    {
      const puits = this.level.puits ?? []
      for (let i = 0; i < puits.length; i++) {
        const pu = puits[i]
        const c = this.toScreen(pu.x, pu.y)
        const R = (pu.rayon ?? PUITS_RAYON_DEFAUT) * this.zoom
        const sel = this.sel?.kind === 'puits' && this.sel.index === i
        g.beginPath()
        g.arc(c.sx, c.sy, R, 0, Math.PI * 2)
        g.fillStyle = sel ? 'rgba(180,160,255,0.14)' : 'rgba(180,160,255,0.07)'
        g.fill()
        g.strokeStyle = sel ? '#d2c6ff' : 'rgba(180,160,255,0.8)'
        g.lineWidth = sel ? 2.5 : 1.5
        g.stroke()
        if (pu.portee) {
          g.beginPath()
          g.arc(c.sx, c.sy, pu.portee * this.zoom, 0, Math.PI * 2)
          g.strokeStyle = 'rgba(180,160,255,0.35)'
          g.setLineDash([6, 8])
          g.lineWidth = 1
          g.stroke()
          g.setLineDash([])
        }
        g.strokeStyle = '#d2c6ff'
        g.lineWidth = 1.5
        g.beginPath()
        g.moveTo(c.sx - 7, c.sy)
        g.lineTo(c.sx + 7, c.sy)
        g.moveTo(c.sx, c.sy - 7)
        g.lineTo(c.sx, c.sy + 7)
        g.stroke()
        // la chute du jeu, figée à cet instant : des grains qui tombent vers
        // le centre, leur traîne derrière eux ; et le noyau
        for (const gr of grainsPuits(pu, performance.now() / 1000, i)) {
          const q = this.toScreen(gr.x, gr.y)
          const rayon = Math.max(1, gr.taille * this.zoom)
          const traine = Math.min(70 * this.zoom, gr.vitesse * 0.1 * this.zoom)
          g.strokeStyle = `rgba(200,185,255,${0.5 * gr.alpha})`
          g.lineWidth = Math.max(1, rayon * 0.9)
          g.beginPath()
          g.moveTo(q.sx - gr.tx * traine, q.sy + gr.ty * traine)
          g.lineTo(q.sx, q.sy)
          g.stroke()
          g.fillStyle = `rgba(230,220,255,${gr.alpha})`
          g.beginPath()
          g.arc(q.sx, q.sy, rayon, 0, Math.PI * 2)
          g.fill()
        }
        g.fillStyle = 'rgba(30,20,60,0.9)'
        g.beginPath()
        g.arc(c.sx, c.sy, rayonNoyau(pu) * this.zoom, 0, Math.PI * 2)
        g.fill()
        g.strokeStyle = 'rgba(225,210,255,0.8)'
        g.lineWidth = 1.5
        g.stroke()
        g.fillStyle = 'rgba(210,198,255,0.85)'
        g.font = LevelEditor.POLICE_LABEL
        g.fillText(`PUITS ${pu.force ?? PUITS_FORCE_DEFAUT}`, c.sx + 10, c.sy - 10)
      }
    }
    // LES MIRES : des cercles concentriques et les points, comme en jeu
    {
      const mires = this.level.mires ?? []
      for (let i = 0; i < mires.length; i++) {
        const m = mires[i]
        const c = this.toScreen(m.x, m.y)
        const R = m.r * this.zoom
        const sel = this.sel?.kind === 'mire' && this.sel.index === i
        for (let k = 3; k >= 1; k--) {
          g.beginPath()
          g.arc(c.sx, c.sy, (R * k) / 3, 0, Math.PI * 2)
          g.fillStyle = k % 2 === 1 ? 'rgba(255,120,120,0.18)' : 'rgba(255,240,240,0.12)'
          g.fill()
        }
        g.beginPath()
        g.arc(c.sx, c.sy, R, 0, Math.PI * 2)
        g.strokeStyle = sel ? '#ffd2d2' : 'rgba(255,150,150,0.85)'
        g.lineWidth = sel ? 2.5 : 1.5
        g.stroke()
        g.fillStyle = 'rgba(255,255,255,0.92)'
        g.font = LevelEditor.POLICE_LABEL
        g.textAlign = 'center'
        g.fillText(`${m.points} pts`, c.sx, c.sy + 4)
        g.textAlign = 'start'
      }
    }
    // LES COUPELLES : la bouche cerclée du jeu, son trait en clair et son
    // canal — et un fil pointillé vers chaque porte et chasse qu'elle
    // alimente : le péage se lit avec ce qu'il ouvre
    {
      const coupelles = this.level.coupelles ?? []
      for (let i = 0; i < coupelles.length; i++) {
        const k = coupelles[i]
        const c = this.toScreen(k.x, k.y)
        const R = Math.max(5, k.r * this.zoom)
        const sel = this.sel?.kind === 'coupelle' && this.sel.index === i
        g.setLineDash([4, 6])
        g.strokeStyle = 'rgba(140,215,255,0.55)'
        g.lineWidth = 1
        const fils = [
          ...(this.level.portes ?? []).filter((q) => q.canal === k.canal),
          ...(this.level.chasses ?? []).filter((q) => q.canal === k.canal),
        ]
        for (const q of fils) {
          const b = this.toScreen((q.minX + q.maxX) / 2, (q.minY + q.maxY) / 2)
          g.beginPath()
          g.moveTo(c.sx, c.sy)
          g.lineTo(b.sx, b.sy)
          g.stroke()
        }
        // la PORTÉE de son courant, au-delà de la bouche
        const P = champCoupelle(k.r, k.aspiration).portee * this.zoom
        if (P > R + 1) {
          g.setLineDash([2, 5])
          g.strokeStyle = 'rgba(140,215,255,0.4)'
          g.beginPath()
          g.arc(c.sx, c.sy, P, 0, Math.PI * 2)
          g.stroke()
        }
        g.setLineDash([])
        g.beginPath()
        g.arc(c.sx, c.sy, R, 0, Math.PI * 2)
        g.fillStyle = 'rgba(12,22,30,0.7)'
        g.fill()
        g.lineWidth = sel ? 3 : 2
        g.strokeStyle = sel ? '#e8f4ff' : '#8cd7ff'
        g.stroke()
        // le cran du trait, à midi, comme en jeu
        g.beginPath()
        g.moveTo(c.sx, c.sy - R - 4)
        g.lineTo(c.sx, c.sy - R + 6)
        g.strokeStyle = '#e8f4ff'
        g.lineWidth = 2
        g.stroke()
        g.fillStyle = 'rgba(232,244,255,0.95)'
        g.font = LevelEditor.POLICE_LABEL
        g.textAlign = 'center'
        g.fillText(`nº ${k.canal} · ${Math.round(k.seuil * 100)} %`, c.sx, c.sy + 4)
        g.textAlign = 'start'
      }
    }
    // LA LIGNE PRÉDITE depuis le départ (l'impulsion, les puits, les parois,
    // les portes fermées) — l'outil de conception : elle se recalcule à
    // chaque réglage. Un pointillé qui pâlit avec le temps, un cercle à
    // chaque rebond ; l'impulsion dessinée en flèche. Et la PRÉVISION EXACTE
    // (le bouton), en trait plein, quand on l'a demandée.
    if (this.level.spawn.impulsion || (this.level.puits?.length ?? 0) > 0) {
      const sp = this.level.spawn
      const imp = sp.impulsion
      const a = ((imp?.angle ?? 0) * Math.PI) / 180
      const v = imp?.vitesse ?? 0
      const P = this.hooks.params?.() ?? DEFAULT_PARAMS
      const fermees = (this.level.portes ?? []).map((q) => ({ minX: q.minX, minY: q.minY, maxX: q.maxX, maxY: q.maxY, material: 0 }))
      // le rayon d'un corps de n particules : ≈ 105 u pour 900, en racine
      const rayonCorps = 105 * Math.sqrt(Math.max(50, sp.n) / 900)
      const tr = traceTrajectoire(
        { x: sp.x, y: sp.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v },
        { bounds: this.level.bounds, boxes: [...this.level.boxes, ...fermees], puits: this.level.puits ?? [], rayonCorps, duree: LevelEditor.PREVISION_DUREE, dt: P.dt },
      )
      const pts = tr.points
      g.save()
      g.setLineDash([6, 8])
      g.lineWidth = 1.5
      const tronçon = Math.max(1, Math.floor(pts.length / 16))
      for (let k = 0; k + 1 < pts.length; k += tronçon) {
        const fin = Math.min(pts.length - 1, k + tronçon)
        const alpha = 0.9 * (1 - (0.8 * pts[k].t) / LevelEditor.PREVISION_DUREE)
        g.strokeStyle = `rgba(255,230,160,${alpha.toFixed(3)})`
        g.beginPath()
        const p0 = this.toScreen(pts[k].x, pts[k].y)
        g.moveTo(p0.sx, p0.sy)
        for (let j = k + 1; j <= fin; j++) {
          const q = this.toScreen(pts[j].x, pts[j].y)
          g.lineTo(q.sx, q.sy)
        }
        g.stroke()
      }
      g.setLineDash([])
      for (const ev of tr.evenements) {
        const e = this.toScreen(ev.x, ev.y)
        g.strokeStyle = ev.type === 'colle' ? 'rgba(120,220,255,0.9)' : 'rgba(255,200,120,0.9)'
        g.lineWidth = 1.5
        g.beginPath()
        g.arc(e.sx, e.sy, 5, 0, Math.PI * 2)
        g.stroke()
      }
      // les secondes, tous les 2 s, pour lire le rythme
      g.fillStyle = 'rgba(255,230,160,0.8)'
      g.font = LevelEditor.POLICE_LABEL
      for (const q of pts) {
        if (q.t > 0 && Math.abs(q.t / 2 - Math.round(q.t / 2)) < 1e-3) {
          const e = this.toScreen(q.x, q.y)
          g.fillText(`${Math.round(q.t)} s`, e.sx + 5, e.sy - 5)
        }
      }
      if (imp && v > 0) {
        const s0 = this.toScreen(sp.x, sp.y)
        const lg = Math.max(30, Math.min(160, v * 0.35 * this.zoom))
        const ex = s0.sx + Math.cos(a) * lg
        const ey = s0.sy - Math.sin(a) * lg
        g.strokeStyle = '#ffe58a'
        g.lineWidth = 2
        g.beginPath()
        g.moveTo(s0.sx, s0.sy)
        g.lineTo(ex, ey)
        g.stroke()
        g.beginPath()
        g.moveTo(ex, ey)
        g.lineTo(ex - Math.cos(a - 0.5) * 9, ey + Math.sin(a - 0.5) * 9)
        g.lineTo(ex - Math.cos(a + 0.5) * 9, ey + Math.sin(a + 0.5) * 9)
        g.closePath()
        g.fillStyle = '#ffe58a'
        g.fill()
        g.fillText(`${v} u/s · ${imp.angle}°`, ex + 6, ey - 6)
      }
      const pe = this.previsionExacte
      if (pe && pe.points.length > 1) {
        g.strokeStyle = pe.enCours ? 'rgba(160,255,200,0.6)' : 'rgba(160,255,200,0.95)'
        g.lineWidth = 2.5
        g.beginPath()
        const p0 = this.toScreen(pe.points[0].x, pe.points[0].y)
        g.moveTo(p0.sx, p0.sy)
        for (let j = 1; j < pe.points.length; j++) {
          const q = this.toScreen(pe.points[j].x, pe.points[j].y)
          g.lineTo(q.sx, q.sy)
        }
        g.stroke()
        g.fillStyle = 'rgba(160,255,200,0.9)'
        const d = pe.points[pe.points.length - 1]
        const e = this.toScreen(d.x, d.y)
        g.fillText(pe.enCours ? `EXACTE… ${pe.t.toFixed(1)} s` : `EXACTE ${pe.t.toFixed(1)} s`, e.sx + 6, e.sy + 14)
      }
      g.restore()
    }

    // départ
    {
      const s = this.toScreen(this.level.spawn.x, this.level.spawn.y)
      const r = Math.max(6, 40 * this.zoom)
      g.strokeStyle = '#63b7e6'
      g.lineWidth = 2
      g.beginPath()
      g.arc(s.sx, s.sy, r, 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = 'rgba(99,183,230,0.25)'
      g.fill()
      g.fillStyle = '#63b7e6'
      g.font = LevelEditor.POLICE_LABEL
      g.fillText('DÉPART', s.sx + r + 4, s.sy + 4)
    }

    // étiquettes
    g.font = LevelEditor.POLICE_LABEL
    for (const l of this.level.labels) {
      const p = this.toScreen(l.x, l.y)
      g.fillStyle = '#a9c0d2'
      g.fillText(l.text, p.sx - g.measureText(l.text).width / 2, p.sy + 4)
    }

    // rectangle en cours de tracé — la GOMME se peint en jaune barré : on
    // voit qu'on efface, pas qu'on pose
    if (this.drag?.mode === 'create') {
      const p = this.toScreen(
        Math.min(this.drag.x0, this.drag.x1),
        Math.max(this.drag.y0, this.drag.y1),
      )
      const q = this.toScreen(
        Math.max(this.drag.x0, this.drag.x1),
        Math.min(this.drag.y0, this.drag.y1),
      )
      const efface = this.tool.kind === 'gomme'
      if (efface && angleGomme(this.gommeAngle) !== 0) {
        // la gomme INCLINÉE se peint telle qu'elle effacera
        const z = zoneDuTrace(this.drag.x0, this.drag.y0, this.drag.x1, this.drag.y1, angleGomme(this.gommeAngle))
        g.beginPath()
        coinsZone(z).forEach(([x, y], i) => {
          const e = this.toScreen(x, y)
          if (i === 0) g.moveTo(e.sx, e.sy)
          else g.lineTo(e.sx, e.sy)
        })
        g.closePath()
        g.fillStyle = 'rgba(255,210,74,0.12)'
        g.fill()
        g.setLineDash([5, 4])
        g.strokeStyle = '#ffd24a'
        g.lineWidth = 1.5
        g.stroke()
        g.setLineDash([])
      } else {
        if (efface) {
          g.fillStyle = 'rgba(255,210,74,0.12)'
          g.fillRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
        }
        g.setLineDash([5, 4])
        g.strokeStyle = efface ? '#ffd24a' : '#ffffff'
        g.lineWidth = efface ? 1.5 : 1
        g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
        g.setLineDash([])
      }
    }

    // le PINCEAU de la gomme : le trait en cours se peint tel qu'il
    // effacera, et, au repos, la pointe suit la souris
    if (this.tool.kind === 'gomme' && this.gommeMode === 'pinceau') {
      const peint = (zones: Zone[], plein: boolean): void => {
        g.beginPath()
        for (const z of zones) {
          coinsZone(z).forEach(([x, y], i) => {
            const e = this.toScreen(x, y)
            if (i === 0) g.moveTo(e.sx, e.sy)
            else g.lineTo(e.sx, e.sy)
          })
          g.closePath()
        }
        // le trait : un aplat seul (les contours des segments, qui se
        // chevauchent, quadrillaient le trait) ; la pointe : un pointillé
        if (plein) {
          g.fillStyle = 'rgba(255,210,74,0.3)'
          g.fill('nonzero')
          return
        }
        g.setLineDash([4, 3])
        g.strokeStyle = '#ffd24a'
        g.lineWidth = 1
        g.stroke()
        g.setLineDash([])
      }
      if (this.drag?.mode === 'pinceau')
        peint(zonesPinceau(this.drag.pts, this.gommeTaille, angleGomme(this.gommeAngle)), true)
      else if (this.souris && !this.drag)
        peint(zonesPinceau([this.souris], this.gommeTaille, angleGomme(this.gommeAngle)), false)
    }

    // le PINCEAU DE PAROIS : le trait en cours se peint REDRESSÉ, tel qu'il
    // sera posé (on voit la courbe se tendre en droite) ; au repos, la
    // pointe suit la souris
    if (this.tool.kind === 'pinceau') {
      const col = MAT_COLORS[this.matiereCourante] ?? '#4a6b80'
      const taille = this.pinceauTaille
      const ronde = this.pinceauPointe === 'ronde'
      const h = taille / 2
      const pts =
        this.drag?.mode === 'pinceau'
          ? redresseTrait(this.drag.pts, taille, {
              force: this.pinceauForce,
              debut: this.pinceauDebut,
              fin: this.pinceauAimant,
            })
          : this.souris && !this.drag && this.pinceauGeste === 'libre'
            ? [this.souris]
            : []
      const enCours = this.drag?.mode === 'pinceau'
      if (pts.length > 0) {
        g.beginPath()
        const carre = (x: number, y: number): void => {
          const p = this.toScreen(x - h, y + h)
          g.rect(p.sx, p.sy, taille * this.zoom, taille * this.zoom)
        }
        if (ronde) {
          if (pts.length === 1) {
            const c = this.toScreen(pts[0].x, pts[0].y)
            g.moveTo(c.sx + h * this.zoom, c.sy)
            g.arc(c.sx, c.sy, h * this.zoom, 0, Math.PI * 2)
          } else
            for (let i = 0; i + 1 < pts.length; i++) {
              // une capsule par segment : deux demi-disques et la bande
              const a = this.toScreen(pts[i].x, pts[i].y)
              const b = this.toScreen(pts[i + 1].x, pts[i + 1].y)
              const ang = Math.atan2(b.sy - a.sy, b.sx - a.sx)
              const r = h * this.zoom
              g.moveTo(a.sx + r * Math.cos(ang + Math.PI / 2), a.sy + r * Math.sin(ang + Math.PI / 2))
              g.arc(a.sx, a.sy, r, ang + Math.PI / 2, ang + (3 * Math.PI) / 2)
              g.arc(b.sx, b.sy, r, ang - Math.PI / 2, ang + Math.PI / 2)
              g.closePath()
            }
        } else {
          pts.forEach((p, i) => {
            if (sommetCarre(pts, i)) carre(p.x, p.y)
          })
          for (let i = 0; i + 1 < pts.length; i++) {
            const a = pts[i]
            const b = pts[i + 1]
            const L = Math.hypot(b.x - a.x, b.y - a.y)
            if (L < 1e-9) continue
            // la planche (oblique) ou la bande (droite) entre deux sommets ;
            // un sommet sans carré, la planche le couvre en se prolongeant
            const ux = (b.x - a.x) / L
            const uy = (b.y - a.y) / L
            const ea = sommetCarre(pts, i) ? 0 : h
            const eb = sommetCarre(pts, i + 1) ? 0 : h
            const nx = -uy * h
            const ny = ux * h
            const a0 = { x: a.x - ux * ea, y: a.y - uy * ea }
            const b0 = { x: b.x + ux * eb, y: b.y + uy * eb }
            const coins = [
              [a0.x + nx, a0.y + ny],
              [b0.x + nx, b0.y + ny],
              [b0.x - nx, b0.y - ny],
              [a0.x - nx, a0.y - ny],
            ].map(([x, y]) => this.toScreen(x, y))
            // même sens de parcours que les carrés : sans quoi « nonzero »
            // creusait la planche là où elle chevauche un carré
            let aire = 0
            coins.forEach((e, k) => {
              const f = coins[(k + 1) % 4]
              aire += e.sx * f.sy - f.sx * e.sy
            })
            if (aire < 0) coins.reverse()
            coins.forEach((e, k) => {
              if (k === 0) g.moveTo(e.sx, e.sy)
              else g.lineTo(e.sx, e.sy)
            })
            g.closePath()
          }
        }
        if (enCours) {
          g.fillStyle = col + 'aa'
          g.fill('nonzero')
        } else {
          g.setLineDash([4, 3])
          g.strokeStyle = col
          g.lineWidth = 1.5
          g.stroke()
          g.setLineDash([])
        }
      }
    }

    // L'ACCROCHE MAGNÉTIQUE proposée : un anneau vert sur la cible, et un
    // mot pour dire ce qu'elle fait — on la voit avant de relâcher
    if (this.tool.kind === 'pinceau' && this.pinceauAimant) {
      const a = this.pinceauAimant
      const e = this.toScreen(a.x, a.y)
      const col = a.sorte === 'debut' ? '#ffd76a' : '#6dffb8'
      g.beginPath()
      g.arc(e.sx, e.sy, 8, 0, Math.PI * 2)
      g.strokeStyle = col
      g.lineWidth = 2
      g.stroke()
      g.beginPath()
      g.arc(e.sx, e.sy, 2.5, 0, Math.PI * 2)
      g.fillStyle = col
      g.fill()
      const mot = a.sorte === 'debut' ? 'refermer' : a.sorte === 'sommet' ? 'accroche' : 'contre la paroi'
      g.font = '11px ui-monospace, monospace'
      g.fillStyle = col
      g.fillText(mot, e.sx + 12, e.sy - 10)
    }

    if (this.tool.kind === 'pinceau') this.dessineAidesPinceau(g)

    // le CADRE DE SÉLECTION en cours : un voile clair, liseré pointillé
    if (this.drag?.mode === 'lasso') {
      const p = this.toScreen(
        Math.min(this.drag.x0, this.drag.x1),
        Math.max(this.drag.y0, this.drag.y1),
      )
      const q = this.toScreen(
        Math.max(this.drag.x0, this.drag.x1),
        Math.min(this.drag.y0, this.drag.y1),
      )
      g.fillStyle = 'rgba(255,215,106,0.08)'
      g.fillRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      g.setLineDash([5, 4])
      g.strokeStyle = '#ffd76a'
      g.lineWidth = 1
      g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      g.setLineDash([])
    }

    // sélection multiple : chaque élément retenu porte son liseré
    if (this.multi.length > 1) {
      g.strokeStyle = '#ffd76a'
      g.lineWidth = 1.5
      g.setLineDash([5, 4])
      for (const m of this.multi) {
        const b = this.boundsOf(m)
        if (!b) continue
        const p = this.toScreen(b.minX - 6, b.maxY + 6)
        const q = this.toScreen(b.maxX + 6, b.minY - 6)
        g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      }
      g.setLineDash([])
    }

    // sélection et poignées
    const r = this.selRect()
    const obSel = this.selOblique()
    if (r && obSel) {
      // élément OBLIQUE (paroi, cachette, coque) : contour et poignées aux
      // VRAIS coins, pivotés — les poignées droites mentiraient ; les
      // milieux de côté, plus petits, tirent un seul axe
      const hx = (obSel.maxX - obSel.minX) / 2
      const hy = (obSel.maxY - obSel.minY) / 2
      const coins = COINS_OBLIQUES.map((q) => {
        const c = pointPoignee(obSel, q)
        return this.toScreen(c.x, c.y)
      })
      const cotes = COTES_OBLIQUES.map((q) => {
        const c = pointPoignee(obSel, q)
        return this.toScreen(c.x, c.y)
      })
      g.strokeStyle = '#ffffff'
      g.lineWidth = 1.5
      g.setLineDash([4, 3])
      g.beginPath()
      // COINS_OBLIQUES est rangé NW, NE, SW, SE : le tracé passe NW → NE → SE → SW
      g.moveTo(coins[0].sx, coins[0].sy)
      g.lineTo(coins[1].sx, coins[1].sy)
      g.lineTo(coins[3].sx, coins[3].sy)
      g.lineTo(coins[2].sx, coins[2].sy)
      g.closePath()
      g.stroke()
      g.setLineDash([])
      g.fillStyle = '#ffffff'
      for (const c of coins) g.fillRect(c.sx - 4, c.sy - 4, 8, 8)
      for (const c of cotes) g.fillRect(c.sx - 3, c.sy - 3, 6, 6)
      g.fillStyle = '#a9c0d2'
      g.font = '11px ui-monospace, monospace'
      const bas = coins.reduce((a, c) => (c.sy > a.sy ? c : a))
      g.fillText(
        `${Math.round(hx * 2)} × ${Math.round(hy * 2)}`,
        bas.sx + 8,
        bas.sy + 15,
      )
    } else if (r) {
      const p = this.toScreen(r.minX, r.maxY)
      const q = this.toScreen(r.maxX, r.minY)
      g.strokeStyle = '#ffffff'
      g.lineWidth = 1.5
      g.setLineDash([4, 3])
      g.strokeRect(p.sx, p.sy, q.sx - p.sx, q.sy - p.sy)
      g.setLineDash([])
      g.fillStyle = '#ffffff'
      for (const [hx, hy] of [
        [p.sx, p.sy],
        [q.sx, p.sy],
        [p.sx, q.sy],
        [q.sx, q.sy],
      ]) {
        g.fillRect(hx - 4, hy - 4, 8, 8)
      }
      g.fillStyle = '#a9c0d2'
      g.font = '11px ui-monospace, monospace'
      g.fillText(
        `${Math.round(r.maxX - r.minX)} × ${Math.round(r.maxY - r.minY)}`,
        p.sx,
        q.sy + 15,
      )
    } else if (this.sel?.kind === 'label' || this.sel?.kind === 'spawn') {
      const pt =
        this.sel.kind === 'label'
          ? this.level.labels[this.sel.index]
          : { x: this.level.spawn.x, y: this.level.spawn.y }
      const s = this.toScreen(pt.x, pt.y)
      g.strokeStyle = '#ffffff'
      g.setLineDash([4, 3])
      g.strokeRect(s.sx - 26, s.sy - 12, 52, 24)
      g.setLineDash([])
    }

    // poignée de ROTATION (boîtes, droites comme obliques) : un bras qui
    // part du bord haut — dans le repère de la boîte — et un anneau à
    // saisir. Aimantée aux 15°.
    const hRot = this.rotateHandlePos()
    if (hRot && this.sel?.kind === 'box') {
      const b = this.level.boxes[this.sel.index]
      const cx = (b.minX + b.maxX) / 2
      const cy = (b.minY + b.maxY) / 2
      const rad = ((b.angle ?? 0) * Math.PI) / 180
      const demiH = (b.maxY - b.minY) / 2
      const bord = this.toScreen(
        cx - Math.sin(rad) * demiH,
        cy + Math.cos(rad) * demiH,
      )
      g.strokeStyle = '#ffffff'
      g.lineWidth = 1.2
      g.beginPath()
      g.moveTo(bord.sx, bord.sy)
      g.lineTo(hRot.sx, hRot.sy)
      g.stroke()
      g.beginPath()
      g.arc(hRot.sx, hRot.sy, 6.5, 0, Math.PI * 2)
      g.fillStyle = '#12202c'
      g.fill()
      g.strokeStyle = '#ffffff'
      g.stroke()
      g.beginPath()
      g.arc(hRot.sx, hRot.sy, 2.2, 0, Math.PI * 2)
      g.fillStyle = '#ffffff'
      g.fill()
      if (b.angle) {
        g.fillStyle = '#a9c0d2'
        g.font = '11px ui-monospace, monospace'
        g.fillText(`${b.angle}°`, hRot.sx + 10, hRot.sy + 4)
      }
    }

    if (this.redimCuve) this.dessineCuveRedim(g)

    this.el('ed-hint').textContent = this.hint
  }

  /** Le contour de la cuve en mode Redimensionner : trait vif, huit
   *  poignées, et la mesure au-dessus — celle qu'on cherche en tirant. */
  private dessineCuveRedim(g: CanvasRenderingContext2D): void {
    const b = this.level.bounds
    const a = this.toScreen(b.minX, b.maxY)
    const d = this.toScreen(b.maxX, b.minY)
    const tire = this.drag?.mode === 'cuve' ? this.drag.code : null
    const ambre = '#ffc861'
    g.save()
    g.strokeStyle = ambre
    g.lineWidth = 2
    g.setLineDash([10, 6])
    g.strokeRect(a.sx, a.sy, d.sx - a.sx, d.sy - a.sy)
    g.setLineDash([])
    // le bord tenu, souligné en plein
    if (tire) {
      g.lineWidth = 4
      g.beginPath()
      if (tire.includes('N')) { g.moveTo(a.sx, a.sy); g.lineTo(d.sx, a.sy) }
      if (tire.includes('S')) { g.moveTo(a.sx, d.sy); g.lineTo(d.sx, d.sy) }
      if (tire.includes('W')) { g.moveTo(a.sx, a.sy); g.lineTo(a.sx, d.sy) }
      if (tire.includes('E')) { g.moveTo(d.sx, a.sy); g.lineTo(d.sx, d.sy) }
      g.stroke()
    }
    const mx = (a.sx + d.sx) / 2
    const my = (a.sy + d.sy) / 2
    const poignees: [PoigneeCuve, number, number][] = [
      ['NW', a.sx, a.sy], ['N', mx, a.sy], ['NE', d.sx, a.sy],
      ['W', a.sx, my], ['E', d.sx, my],
      ['SW', a.sx, d.sy], ['S', mx, d.sy], ['SE', d.sx, d.sy],
    ]
    for (const [code, x, y] of poignees) {
      const r = code === tire ? 9 : 7
      g.fillStyle = code === tire ? ambre : '#12202c'
      g.strokeStyle = ambre
      g.lineWidth = 2
      g.fillRect(x - r, y - r, r * 2, r * 2)
      g.strokeRect(x - r, y - r, r * 2, r * 2)
    }
    const texte = dimensionsCuve(b)
    g.font = '600 13px ui-monospace, monospace'
    const tw = g.measureText(texte).width
    const ty = Math.max(18, a.sy - 16)
    g.fillStyle = 'rgba(3, 7, 16, 0.85)'
    g.fillRect(mx - tw / 2 - 8, ty - 14, tw + 16, 20)
    g.fillStyle = ambre
    g.textAlign = 'center'
    g.fillText(texte, mx, ty)
    g.restore()
  }
}
