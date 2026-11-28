// Les polices sont importées par l'entrée, src/amorce.ts, qui charge ce
// module une fois la page affichée.
import { DEFAULT_PARAMS, type SimParams } from './sim/params'
import { FluidSim, KIND_PLAYER, COEUR_PART } from './sim/solver'
import { NoyauxWasm } from './sim/wasm'
import { TROPHEES, Trophees } from './game/trophees'
import { evenementsPlasma } from './game/plasmaFx'
import { Codex, fichesCodex } from './game/codex'
import { AtelierJournal } from './editor/atelierJournal'
import { Regie } from './editor/regie'
import { tirABlanc } from './game/tirABlanc'
import { deleteReglage, fetchReglage, pushReglage } from './game/reglagesPartages'
import { etatPlan, litPlanPublie, planAuDemarrage } from './game/planPartage'
import { CLE_CARTE_BROUILLON, documentCarte, litBrouillonCarte, litCartePubliee } from './game/cartePartage'
import {
  deleteReglageCodex,
  fetchReglagesCodex,
  pushReglageCodex,
  reglageDe,
  type ReglagesCodex,
} from './game/codexReglages'
import { CaptureCodex } from './game/captureCodex'
import { CADENCES_TAMPON, tamponDisponible, type CadenceTampon } from './game/tamponCapture'
import { niveauExpanse } from './game/structures'
import {
  articleComptoir,
  hubDeBibliotheque,
  hubParAdresse,
  zonesDuHub,
  type ArticleHub,
} from './game/hub'
import {
  REPARATIONS,
  appliqueReparations,
  avaries,
  poseAvaries,
  reparationDef,
  stationDebout,
} from './game/reparations'
import { RegieAvaries, detailAvaries } from './editor/regieAvaries'
import {
  avariesAuDemarrage,
  catalogueAvaries,
  documentAvaries,
  lisAvaries,
  type FicheAvarie,
} from './game/avariesPartage'
import {
  denouementAtteint,
  fetchJournal,
  finsVues,
  fragmentsVus,
  journalCourant,
  poseJournal,
  prochainFragment,
  prochaineFin,
  pushJournal,
  deleteJournal,
  revelationAtteinte,
} from './game/journal'
import {
  MECANIQUE_NOMS,
  codeCanon,
  decodeCode21,
  decodeCodeAtelier,
  CODE_HUB,
  estCodeHub,
  type CodeAtelier,
} from './game/levelIO'
import { dessineMiniCarte } from './game/carte'
import { indexNonVu, piocheEcrite, propositionsSalles } from './game/poule'
import {
  genereNiveauAtelier,
  OPTIONS_DEFAUT,
  type OptionsGen,
} from './game/generateur'
import { FAMILLES_REGLES, reglesDeFamille } from './game/reglesGen'
import {
  aleaDeGraine,
  ampleurAuRang,
  clampPlanVoie,
  diffAuRang,
  figureDeLaCarte,
  figuresDuChoix,
  litPalmaresVoie,
  masqueMecanique,
  masquePermis,
  mecaniquesDuChoix,
  mecaniquesPermises,
  momentAuRang,
  reglageAuRang,
  varianteDuJour,
  PLAN_VOIE_DEFAUTS,
  type PalmaresVoie,
  type PlanVoie,
} from './game/voie'
import {
  CARTE_LIVREE,
  type CarteStation,
  ORBES,
  accessibles,
  biomeDeSalle,
  biomesAEtiqueter,
  biomeEffectif,
  biomesDeCarte,
  mecaniqueDuBiome,
  plusCourtVers,
  couleurTemperature,
  moduleParId,
  zoneDe,
  type ModuleCarte,
} from './game/carteStation'
import {
  dessinMiniCarteSVG,
  portesDuRang,
  tisseMiniCarte,
  iconeDuNoeud,
  typesDuModule,
  type MiniCarte,
  type NatureNoeud,
  type NoeudVoie,
  type ReglagesTissage,
  type PrimeNoeud,
  NOMS_PRIME,
  PRIMES,
  cheminDePorte,
  fermeParPorte,
  REPERES_VOIE,
} from './game/voiesModule'
import { armeAuToucher, viseePuisEntree } from './game/porteArmee'
import { CLE_MANQUES, inventairePool, litManques, noteManque, type Manque } from './game/manques'
import {
  arriveRafales,
  avanceOrbites,
  avancePalet,
  compteAuDela,
  estMiniJeu,
  CODE_CIBLES,
  CODE_ORBITES,
  CODE_PALET,
  CODE_RAFALES,
  ETAT_ORBITES_NEUF,
  ETAT_CIBLES_NEUF,
  avanceCibles,
  multiplicateurSerie,
  noteCibles,
  tableauCibles,
  VERDICTS_CIBLES,
  type EtatCibles,
  ETAT_PALET_NEUF,
  meilleurLancer,
  noteOrbites,
  notePalet,
  noteRafales,
  noteTrait,
  phaseCouperet,
  tableauCouperet,
  tableauOrbites,
  tableauPalet,
  tableauRafales,
  tireMiniJeu,
  tireTrait,
  VERDICTS_ORBITES,
  VERDICTS_PALET,
  VERDICTS_RAFALES,
  VERDICTS_TRAIT,
  type EtatOrbites,
  type EtatPalet,
  type Lancer,
  type NoteTrait,
} from './game/minijeux'
import { CODE_RONDE, sansSas, tableauRonde } from './game/ronde'
import { dureeChuteCoeur, grainsPuits, porteeVisible, rayonNoyau } from './game/puitsDessin'
import {
  cleOffre,
  detailOffre,
  ditEffet,
  offresDe,
  resoutChoix,
  stationVisee,
  tireEvenement,
  type ChoixEvenement,
  type EffetEvenement,
  type EtatJoueur,
  type EvenementDef,
} from './game/evenements'
import {
  ETATS_DITS,
  cadreCarte,
  dessinCarteSVG,
  etatModule,
  legendeCarteHTML,
  nomLien,
  type OptionsDessin,
} from './game/dessinCarte'
import {
  choisitVoie,
  choixModules,
  climatDuModule,
  derniereVoie,
  difficulteSousCran,
  ditProjection,
  graineModule,
  moduleEffectif,
  niveauxRestants,
  offreDon,
  projectionDepuis,
  reveleInconnu,
  offresRepos,
  REPOS_ESSENCE,
  type DonsHalte,
  postureDuModule,
  primeMemoire,
  departCarte,
  entreModule,
  franchitSalle,
  sauteAuDernierRang,
  litEtatCarteRun,
  longueurRun as longueurRunCarte,
  moduleCourant,
  moduleFini,
  objectifAtteint,
  orbesDuCycle,
  type EtatCarteRun,
} from './game/descenteCarte'
import {
  apercuDescente,
  bilanDescentes,
  tireDescente,
  type RangTirage,
} from './game/descente'
import { FIGURE_FAMILLES, FIGURE_NOMS } from './game/figures'
import { CIRCUITS } from './game/circuits'
import type { EtatsOuverts, LevierId } from './game/leviers'
import { ondeCarte } from './game/ondeVue'
import type { OndeCarte, OptionsOnde } from './game/ondeVue'
import {
  brouillonRecompensesActif,
  catalogueRecompenses,
  documentRecompenses,
  exporteRecompenses,
  poseConcepteurRecompenses,
  poseRecompensesPubliees,
  recompensesPubliees,
  reprendRecompensesPubliees,
  idDepuisNom,
  importeRecompenses,
  poseRecompense,
  recompensesPerso,
  retireRecompense,
} from './game/recompenses'
import type { InstrumentDef } from './game/instruments'
import { cartesActives, partTirEffective } from './game/cartesTableau'
import {
  BONBONNE_CAP,
  INSTRUMENTS,
  PALIERS_XP,
  aContrepartie,
  calibreInstrument,
  descriptionInstrument,
  famillesInstrument,
  instrumentDef,
  levier,
  paliersAtteints,
  prochainPalier,
  tirageInstruments,
  instrumentOuvert,
} from './game/instruments'
import {
  FAMILLE_NOMS,
  LEVIERS,
  forceEffet,
  levierDef,
  neutre,
  phraseEffet,
  sensEffet,
  valeurLevier,
  valeurProposee,
} from './game/leviers'
import { FORME_COQUE, FORME_RECT, coquePieces, dansForme, formeOutline, type FormeBox } from './game/formes'
import {
  VOILE_DUREE,
  VOILE_SOBRE_DUREE,
  demiPlanDevant,
  dessineDissolutionParoi,
  dessineDissolutionParoiSobre,
  dessineVoile,
  dessineVoileSobre,
  echellesColonne,
  mesures,
} from './render/voileCache'
import {
  DOMAINE_NOMS,
  catalogueMarkdown,
  catalogueTextes,
  comptesParDomaine,
  type DomaineTexte,
} from './textes/catalogue'
import {
  DOMAINES_LUS,
  codexLu,
  langueLue,
  poseLangueLue,
} from './textes/lecture'
import {
  LANGUES,
  LANGUE_SOURCE,
  applique,
  avance,
  brouillonTextesActif,
  brouillonTextesVide,
  documentTextes,
  exporteTextes,
  importeTextes,
  nombreRetouches,
  poseConcepteurTextes,
  poseTextesPublies,
  reprendTextesPublies,
  textesPublies,
  langueDef,
  poseTexte,
  retireTexte,
  type EntreeLangue,
  type EtatTexte,
  type Langue,
} from './textes/atelier'
import {
  PLAFOND_DPR,
  echelleDepart,
  viseEchelle,
} from './game/resolution'
import {
  DERNIERE_LIVRAISON,
  VERSION,
  litLivraisons,
  versionDe,
} from './bench/changelog'
import { Camera } from './render/camera'
import { COQUE_EPAISSEUR, COQUE_FRANGE } from './render/coque'
import {
  DUREE_ENTREE,
  centreCellule,
  dureeTransition,
  etatEntree,
  etatTransition,
  fenetreProche,
  fenetreVue,
  vueCouverte,
  suisCamera,
  type FenetreMonde,
  type SuiviCamera,
  type MiseEnPage,
  formeDuBiome,
  genreTransition,
  miseEnPage,
  vueGenerique,
  zoomEnsemble,
  type EtatTransition,
  type FormeModule,
  type PositionSalle,
  type VueModule2d,
} from './render/module2d'
import { chargePiecesModule2d, peintCelluleSeule, peintModule2d, type Pieces } from './render/module2dCanvas'
import { MAX_BOXES, Renderer } from './render/renderer'
import { HAUTEUR_BLOCS } from './render/hauteurs'
import { fractionSommet, hauteurAppui, pointDuSommet, pointPose } from './render/reliefParois'
import {
  PORTE_BLINDEE_URL,
  decalsDesPortes,
  dessinePorte,
  effaceVolumes,
  fermeCalque,
  leveeSuivante,
  ouvreCalque,
  type Occultant,
} from './render/porteBlindee'
import { remetReglagesParDefaut } from './game/remiseReglages'
import { Motes, VIE_STRIDE, remplitVie, toucheLeCorps } from './render/vie'
import { panDepuis } from './game/ouie'
import { corpsBuParLeSas } from './game/sortieSas'
import { dangerDevant, directionDeMarche, saccade, type Saccade } from './game/regard'
import { AGONIE_DUREE, agonie, clignement, intervalleClignement } from './game/paupiere'
import { FixedLoop } from './game/loop'
import { Input } from './game/input'
import {
  MAT_EXIT,
  sansPhysique,
  CHASSE_ALLURE_DEFAUT,
  CHASSE_DUREE_DEFAUT,
  MAT_FROID,
  TABLEAU_1BIS,
  TABLEAUX,
  TABLEAUX_ECOLE,
  MAT_CHAUD,
  MAT_WALL,
  pointInBox,
  ZONE_CAUSES,
  zoneForceAt,
  zoneName,
  zoneShape,
  type DecalDef,
  type ImpulsionDef,
  type LevelDef,
  PUITS_RAYON_DEFAUT,
  type PupitreDef,
  type LumiereDef,
  type ObstacleBox,
  type PlotMeta,
  type ZoneForce,
  AMBIANTE_DEFAUT,
} from './game/level'
import type { LevelEditor } from './editor/editor'
import type { EditeurCarte } from './editor/editeurCarte'
import { porteAvance, porteBoite } from './game/porte'
import { EcranCodex } from './game/ecranCodex'
import { EcranMarchand } from './game/ecranMarchand'
import { EcranAvaries } from './game/ecranAvaries'
import {
  absorbe as absorbeLumiere,
  traceLaser,
  creerEtatRecepteurs,
  avancerRecepteurs,
  cibleActive,
  effaceTenue,
  canalActif,
  etatPorte,
  type PorteFermee,
  type SourceCanal,
  type TraceResultat,
} from './game/laser'
import { capaciteCoupelle, champCoupelle, COUPELLE_DEBIT, sourcesCoupelles } from './game/coupelle'
import { BOUTON, Manette } from './game/manette'
import {
  MANOEUVRES,
  actionDeTouche,
  boutonDe,
  nomBouton,
  nomTouche,
  poseSourisInverse,
  redefinis as redefinisCommande,
  redefinie as commandeRedefinie,
  reinitialise as reinitialiseCommandes,
  sections as sectionsCommandes,
  sourisInverse,
  toucheDe,
} from './game/commandes'
import { avanceCurseur, nouveauCurseurVolume, prendCurseur } from './game/curseurVolume'
import { picto, type NomPicto } from './game/athPictos'
import { entreesTiroir } from './game/athTiroir'
import {
  gesteEtat,
  gestesFermerDossier,
  motCoque,
  peripheriqueALaMain,
  type Peripherique,
} from './game/dossier'
import { pancarteLibre, zonesInterdites, type Rect } from './game/athZones'
import { CLE_REGLAGE_ATH, athAuRepos, litReglageAth, pointeurPres, type ReglageAth } from './game/athRepos'
import {
  PARALLAXE_DEFAUTS,
  PLAQUE_DEFAUTS,
  cadrePlaque,
  facteurG,
} from './render/parallaxe'
import { TERRE_DEFAUTS, cadreTerre, lumiereStation, type VueTerre } from './render/terre'
import { decalageStandardMin, lieuDuJoueur } from './render/lieu'
import { PerfCollector } from './game/perf'
import {
  fetchLibrary,
  reorderLibrary,
  mentionSaisie,
  raisonDuRefus,
  saveLevel,
  type StoredLevel,
} from './game/netLevels'
import {
  REPOS_VERSEMENT_S,
  blocsBonbonne,
  bonbonneIllimitee,
  doitSecourir,
  doitVerserAuto,
  doseVersementAuto,
  gainVersement,
  inviteBonbonne,
  renflouementEngage,
  segmentsJauge,
  type EtatDescente,
  type InviteBonbonne,
} from './game/bonbonne'
import { AudioFx, loadAudioPrefs } from './game/audio'
import type { VoixCeremonie } from './game/sonsCeremonie'
import {
  Soundtrack,
  type Bruitage,
  type Piste,
  type Ponctuation,
} from './game/soundtrack'
import { Jukebox, PISTES_ECOUTE } from './game/jukebox'
import { auteurAvis, avisDe, ligneAvis, ligneBilan, lisAvisEcoute, poseAvis, type Avis, type DocumentAvis } from './game/ecouteAvis'
import {
  CODE_MAX,
  CRANS_AVIS,
  MOTS_AVIS,
  avisDeTouche,
  carnetApresEnvoi,
  elagueAvisSalles,
  ligneMoyenne,
  lisAvisSalles,
  lisCarnetAvis,
  noteAuCarnet,
  superposeAttente,
  type AvisSalle,
  type CarnetAvis,
} from './game/avisSalles'
import {
  compteur,
  douce,
  GARDE_GESTE_MS,
  gesteAuVersement,
  gesteTropTot,
  motDeNote,
  rangDeSalle,
  TEMPS_BILAN,
  titreDuTirage,
} from './game/ceremonie'
import { cartoucheHTML, iconeDuGlyphe, offreHTML, plaqueHTML, puceHTML } from './game/cartouches'
import { fmtDuree, fmtL, fmtTime } from './game/formats'
import {
  brancheStockageCreations,
  deposeRecordCreation,
  mesCreations,
  publieCreation,
  raisonCreation,
} from './game/netCreations'
import { EcranCreations } from './game/ecranCreations'
import { bilanPartie } from './game/creationsVue'
import { CLE_ATELIER_SALLES, reprendAtelierDuNavigateur } from './game/clesAtelier'
import {
  ANNONCE_COMMUNAUTE,
  CLE_ANNONCES_VUES,
  annonceAMontrer,
  lisAnnoncesVues,
  marqueAnnonceVue,
  rendCarteAnnonce,
} from './game/annonce'
import { lisSalles } from './editor/sallesAtelier'
import { cuveHTML, sceauHTML, SCENES_FIN } from './game/ceremonieObjets'
import {
  finDescenteHTML,
  levierFin,
  levierFinPret,
  releveDescente,
  titresFin,
  type IssueDescente,
  type ReleveDescente,
} from './game/finDescente'
import { anneauxHTML, colonneMaitrise, couleeColonne, niveauColonne, type Colonne } from './game/colonneMaitrise'
import {
  ICONES_CEREMONIE_URL,
  dessineIconeCeremonie,
  iconeCeremonieHTML,
  iconeInstrumentHTML,
  type IconeCeremonie,
} from './game/iconesStation'
import {
  condensatDuSas,
  gainsDeModule,
  gainsDeSalle,
  litRecolte,
  memoireDuSas,
  pastillesDeSalles,
  recolteNeuve,
  virgule,
  type Gain,
  type RecolteModule,
} from './game/recolte'
import { Feu, type Rafale } from './game/ceremonieFx'
import {
  CINEMATIQUES_LIVREES,
  chargeCinematiques,
  type CinematiqueDef,
} from './game/cinematique'
import { LecteurCinematique } from './game/cinelecteur'
import { TableMontage } from './game/montage'
import { Imagerie } from './game/imagerie'
import { fetchBibliotheque } from './game/netCines'
import {
  SEQUENCE_ALERTE,
  Sequenceur,
  poseSequencesPubliees,
  sequencesJouees,
  sequencesPubliees,
  type SequenceDef,
} from './game/sequence'
import {
  type EtatScenario,
  type MomentScenario,
  type ScenarioDef,
  avecScenarioLivre,
  chargeScenario,
  chargeVues,
  choisitRegle,
  noteVue,
  sauveScenario,
} from './game/scenario'
import { Records } from './game/records'
import { coffre } from './game/coffre'
import {
  ETAT_EAU,
  ETAT_GLACE,
  ETAT_VAPEUR,
  EV_DASH,
  EnregistreurFantome,
  Fantomes,
  LecteurFantome,
  SECTEURS,
  profilDe,
  type CategorieFantome,
  type EchantillonFantome,
  type FantomeDef,
} from './game/fantome'
import {
  fetchFantomesPartages,
  fetchIndexFantomes,
  pushFantomePartage,
} from './game/netFantomes'
import {
  fichePupitre,
  plaquePupitre,
  type EcranPupitre,
} from './game/pupitres'
import {
  RAYON_PASTILLE,
  absorbePastilles,
  semeFiole,
  semePastilles,
  type CondensatDef,
} from './game/condensat'
import { FIOLES, FIOLES_SLOTS, fioleDef } from './game/fioles'
import { CODE_ACCUEIL, cadreAccueil, satellitesAccueil, tableauAccueil } from './game/cuveAccueil'
import {
  LIEUX_ACCUEIL,
  LIEUX_PREMIER_LANCEMENT,
  PICTOS_ACCUEIL,
  valeursLieux,
  SOUS_LIEUX_COMMUNAUTE,
  valeursCommunaute,
  verbeAccueil,
} from './game/accueil'
import {
  ETATS_CYCLE,
  TRANSFOS_CYCLE,
  transfoAchetable,
  transfoCycle,
  transfoEntre,
  transfoTenue,
} from './game/cycle'
import type { EtatManuel } from './game/input'
import {
  ECLAT_URL,
  ICONES_COLONNES,
  ICONES_RANGEES,
  ICONES_URL,
  cadreAlcove,
  caseIcone,
  ceremonieDeMonnaie,
  decalsDuMeta,
  iconeMetaHTML,
  vuesEclat,
} from './game/metaAssets'
import { sprite, spritesCharges } from './render/sprites'
import {
  ETAL_ECONOMAT,
  TABLEAU_ECONOMAT,
  articleEtal,
  estEconomat,
  type ArticleEconomat,
} from './game/economat'
import {
  fetchSharedBoard,
  pushExpeditionRecord,
  pushTableauRecord,
  type SharedBoard,
} from './game/netRecords'
import type { BenchMonitor } from './bench/bench'
import type { Pane } from 'tweakpane'
import { amorcePresets } from './bench/amorcePresets'
import { creeGardeImage, type PanneImage } from './game/gardeBoucle'
import { appelle } from './game/reseau'
import { chargeCle, clePosee, rangeCle, verifieCle } from './game/cleConcepteur'
import {
  audessusDuVide,
  blocsVide,
  forceVide,
  majVide,
  menaceVide,
  nouvelEtatVide,
  remiseVide,
  VIDE_DELAI,
  VIDE_ENGLOUTI,
} from './game/vide'
import {
  estIconeCycle,
  etatsEnIcones,
  guettePlanchesPeintes,
  iconeCycleHTML,
  iconeEtatHTML,
  iconeTropheeHTML,
} from './game/iconesPeintes'

const CAPACITY = 4096

// LA CLÉ CONCEPTEUR rangée sur ce poste rejoint la cloison réseau AVANT
// tout geste : sans elle, le serveur refuse chaque publication (api/_cle.ts).
chargeCle()

// LES PLANCHES PEINTES (cycle des états, trophées) : guettées dès
// l'ouverture. Tant qu'elles manquent, chaque pastille montre l'emoji
// d'avant ; à leur arrivée, la racine prend sa classe et la feuille bascule
// toutes les pastilles d'un coup — y compris celles déjà affichées.
guettePlanchesPeintes(document.documentElement)

// L'AMORÇAGE, RACONTÉ À LA PAGE. index.html affiche un mot de chargement dès
// le premier pixel et tient une veille (la garde d'amorçage) ; chaque étape
// franchie ici lui est dite, pour que le mot avance et que la veille ne
// prenne pas un démarrage lent pour une panne — c'est ainsi que le panneau
// « met trop longtemps » recouvrait un jeu qui tournait déjà.
function etapeAmorce(etape: 'ouverture' | 'rendu'): void {
  const w = window as unknown as { __sujet21Etape?: (e: string) => void }
  w.__sujet21Etape?.(etape)
}
etapeAmorce('ouverture')
// LE POULS DE LA COMPILATION. L'étape « rendu » n'est dite qu'une fois,
// mais tant que le pilote compile en coulisse, la boucle tourne et
// l'interroge à chaque image : c'est un signe de vie, et la garde doit le
// recevoir — sinon, sur une carte où la compilation dépasse douze secondes
// (Chrome sur Windows : c'est le compilateur Direct3D qui travaille, dans
// ses fils), elle sonnait « trop longtemps » par-dessus un chargement qui
// avançait, et son conseil de RECHARGER relançait tout de zéro : le
// panneau revenait, encore et encore. La garde borne elle-même la patience
// (index.html) : un pilote qui n'en finit jamais finit par être signalé.
function poulsAmorce(fait: number, total: number): void {
  const w = window as unknown as { __sujet21Compile?: (f: number, t: number) => void }
  w.__sujet21Compile?.(fait, total)
}
// (l'ancien délai d'affichage du bilan a cédé la place à la MISE EN
// BONBONNE : c'est le choix d'instrument qui mène au tableau suivant)

const params: SimParams = { ...DEFAULT_PARAMS }

// L'expédition (§7) : les tableaux en séquence, UNE fois. Le surplus de
// chaque sas part en bonbonne ; seul le dernier sas conclut l'expédition.
// Pendant ce temps, le vaisseau refroidit (§5) : pas de chronomètre affiché,
// le monde devient moins jouable — c'est la pression temporelle.
const run = {
  bonbonneLiters: 0,
  exitTimer: 0, // > 0 : bilan de sortie affiché, tableau suivant imminent
  tableauTime: 0, // secondes simulées depuis l'entrée du tableau (pour les records)
  runTime: 0, // secondes simulées depuis le début de l'expédition (refroidissement)
  ended: false, // expédition conclue : bilan affiché, en attente de la suivante
  // Les VIES du roguelike : des ÉCHANTILLONS DE SECOURS. On part avec UN
  // seul — toujours. Une dispersion en consomme un et renvoie à la première
  // goutte du tableau ; le dernier perdu, c'est la fin de la run — retour
  // au labo. Les échantillons SUPPLÉMENTAIRES ne se gagnent pas en route :
  // ils se FARMENT (façon Hadès) — futur banc d'étalonnage (permanent,
  // payé en condensat) et instruments embarqués (par run).
  vies: 1,
  conclues: 0, // salles conclues cette run (statistique, et futur farm)
  // Les INSTRUMENTS EMBARQUÉS : les cartes emportées aux mises en bonbonne
  // de cette run — des avantages latéraux, perdus à la fin de la run.
  instruments: [] as string[],
  // L'XP D'ÉTALONNAGE : les litres versés côté instruments — chaque palier
  // franchi (PALIERS_XP) ouvre un tirage de cartes.
  xp: 0,
  // Le TOTAL LIVRÉ de la run (records d'expédition) : la bonbonne, elle,
  // est une réserve qui se VIDE quand on la verse dans le corps.
  livreTotal: 0,
  // Les PASTILLES bues dans CE tableau (centilitres) — pour le bilan de la
  // mise en bonbonne ; remis à zéro à chaque entrée de tableau.
  pastillesCl: 0,
  // La MÉMOIRE gravée pendant cette run (l'affichage du butin ; le solde
  // vrai vit dans les registres et survit à tout).
  memoireGagnee: 0,
  // L'ESSENCE MAXIMALE, en part du plein : le volume avec lequel le corps
  // NAÎT à chaque salle. Une salle SACRIFICE (evenements.ts) la rogne, et
  // c'est la seule perte du jeu qui ne se rattrape pas en route — d'où le
  // plancher, sous lequel la run deviendrait une impasse.
  essence: 1,
  // LE CONFINEMENT PROMIS : des crans que la station ajoute à la PROCHAINE
  // salle jouée, parce qu'un événement l'a réveillée. Consommé à l'entrée.
  confinementDu: 0,
  // les salles événement déjà traversées cette run : on ne rejoue pas deux
  // fois la même rencontre tant qu'il en reste d'autres
  evenementsVus: [] as string[],
  // LA PRIME DE LA SALLE EN COURS : posée à l'ouverture d'une porte à prime
  // de la mini-carte, servie au sas (mémoire ×2, condensat ×2, tirage
  // garanti), effacée à l'entrée de la salle suivante
  primeSalle: null as PrimeNoeud | null,
  // LA RÉCOLTE DU MODULE EN COURS : ce qu'il a rendu depuis qu'on y est
  // entré (game/recolte.ts) — le bilan de fin de module la lit, la
  // sauvegarde l'écrit, l'entrée dans un autre module la remet à neuf
  recolte: recolteNeuve('') as RecolteModule,
}
const VIES_MAX = 3 // plafond, étalonnage et instruments compris
// Sonde de test : l'état de la run depuis la console (comme __sim, __cam)
;(window as unknown as { __run: typeof run }).__run = run

// ---- LE CONDENSAT : la monnaie de RUN du roguelike. De la MATIÈRE — les
// centilitres livrés au sas, les pastilles ramassées dans les tableaux et
// les cachettes. Elle se dépense EN ROUTE (cartes payantes de la mise en
// bonbonne, et bientôt l'Économat du Semblable) ; à la fin de la run,
// réussie ou non, le laboratoire PURGE la cuve : le condensat est
// confisqué. Seule la MÉMOIRE (records) survit — le Sujet se souvient.
const CLE_CONDENSAT = 'sujet21-condensat-v1' // l'héritage : migré en mémoire
let condensat = 0
function gagneCondensat(cl: number): void {
  if (cl <= 0) return
  condensat += Math.round(cl)
  // tout ce qui entre en bourse compte à la récolte du module, d'où que ça
  // vienne (sas, pastille, halte, rencontre) : un seul point de passage
  run.recolte.condensatCl += Math.round(cl)
}
/** Débite la réserve de la run si elle suffit (cartes payantes de la mise
 * en bonbonne, étal de l'Économat). */
function depenseCondensat(cl: number): boolean {
  if (cl <= 0) return true
  if (condensat < cl) return false
  condensat -= cl
  return true
}
/** La PURGE : la fin de run (réussie, perdue ou abandonnée) confisque la
 * matière. Le compteur repart à zéro — la mémoire, elle, ne bouge pas. */
function purgeCondensat(): void {
  condensat = 0
}

// LA LECTURE DES RÉCOMPENSES. Le jeu ne demande jamais « ai-je telle
// carte » : il demande ce que vaut un LEVIER, tous instruments confondus.
// Une carte fabriquée à l'atelier répond donc exactement comme une carte
// livrée — c'est ce qui rend l'écran des récompenses jouable, et pas
// seulement décoratif.
// LES CARTES DU TABLEAU EN COURS (LevelDef.cartes) : posées par createSim,
// lues comme si le joueur les tenait, le temps de la salle — une carte déjà
// en poche ne compte qu'une fois (cartesTableau.ts dit la règle entière).
let cartesDuTableau: string[] = []
/** Ce qui joue ici : les cartes de la run, puis celles que la salle impose. */
function cartesEnJeu(): string[] {
  return cartesActives(run.instruments, cartesDuTableau)
}
function lev(id: LevierId): number {
  return levier(cartesEnJeu(), id, catalogueRecompenses())
}

// La fiche d'une carte, LIVRÉE OU FABRIQUÉE. Passer par ici plutôt que par
// `instrumentDef(id)` nu : sans le catalogue complet, une carte d'atelier
// est tirée puis introuvable — elle disparaît du tirage, du HUD et du
// bilan sans un mot. Un seul point de lecture, plus d'oubli possible.
function carteDef(id: string): InstrumentDef | null {
  return instrumentDef(id, catalogueRecompenses())
}

// La contenance de la bonbonne POUR CETTE RUN : le BALLAST (instrument
// embarqué) lui ajoute trois litres. Toute lecture passe par ici — jauges
// et bilans compris, sinon la réserve afficherait un plafond qu'elle
// dépasse, ou refuserait un versement qu'elle peut tenir.
// Sonde de test : ce que vaut un levier depuis la console (comme __sim,
// __run) — « __levier('bonbonne') » dit tout de suite ce que les cartes
// embarquées pèsent sur un réglage.
;(window as unknown as { __levier: (id: LevierId) => number }).__levier = lev

/** LE VOLUME DE DÉPART EFFECTIF d'une salle, en particules : le plein du
 *  tableau, rogné par l'ESSENCE MAXIMALE de la run (une salle sacrifice).
 *  TOUTE lecture du « plein du corps » passe par ici — le versement
 *  automatique, la jauge, le trophée « sans une goutte », le dossier :
 *  sinon le jeu croirait le corps en manque de ce qu'il n'a jamais eu. */
function volumeDepart(lv: { spawn: { n: number } } = level): number {
  return Math.max(1, Math.round(lv.spawn.n * Math.max(essencePlancher(), run.essence)))
}
/** LE PLANCHER D'ESSENCE du plan (en part du plein) : le curseur de
 *  LA DESCENTE, sinon la constante d'avant. */
function essencePlancher(): number {
  return Math.max(0.05, Math.min(1, voiePlan.essencePlancher / 100))
}
/** CE QU'UNE HALTE REND, lu du plan. */
function donsHalte(): DonsHalte {
  return { reserveL: voiePlan.halteReserveCl / 100, condensatCl: voiePlan.halteCondensatCl }
}
/** LA PRIME DE MÉMOIRE du module, au taux du plan. */
function primeMemoireDu(m: ModuleCarte | undefined): number {
  return primeMemoire(m, voiePlan.memoireParCran / 100)
}

function capBonbonne(): number {
  // une contrepartie peut rogner la bonbonne — jamais en dessous de deux
  // litres : en dessous, la réserve ne servirait plus à rien
  return Math.max(2, BONBONNE_CAP + lev('bonbonne'))
}

function chillNow(): number {
  // la gaine isolante (instrument embarqué) ralentit le refroidissement —
  // la fiole d'ISOLANT (équipée au placard) s'y cumule
  const gaine = Math.max(0.2, lev('froid'))
  const fiole = records.fioleEquipee('isolant') ? 1.15 : 1
  return Math.min(
    1,
    run.runTime / (Math.max(30, params.chillDuration) * gaine * fiole),
  )
}

// Effets sonores : le contexte audio naît au premier geste (clic, toucher)
const audio = new AudioFx(loadAudioPrefs())
// Bande-son : mêmes réglages, même bus — elle ne s'éveille qu'au premier geste
// et ne télécharge rien tant que le son est coupé.
const bande = new Soundtrack(audio)
// La voix de la cérémonie : un seul point d'entrée, pour que les écrans de
// récompense n'aient pas à connaître l'AudioFx — chaque geste (compteur,
// sceau, cartouche, levier…) appelle la sienne.
const sonCeremonie = (voix: VoixCeremonie, force = 1): void => audio.ceremonie(voix, force)
function eveilAudio(): void {
  audio.resume()
  if (audio.enabled) {
    bande.eveiller()
  }
  majInviteSon()
}
window.addEventListener('pointerdown', eveilAudio)
window.addEventListener('keydown', eveilAudio)
// Le navigateur n'autorise le son qu'après un geste : sans invitation, le
// premier geste de la partie est le clic sur COMMENCER, et le thème d'accueil
// n'aurait jamais l'occasion de se faire entendre. La fiche le propose donc.
// Le son s'éveille au premier geste (toucher, clic, touche) — plus de
// bouton d'activation. La fiche garde un simple MUTE, comme la barre du jeu.
const btnMute = document.getElementById('home-mute') as HTMLButtonElement | null
function majInviteSon(): void {
  if (!btnMute) return
  btnMute.innerHTML = audio.enabled ? PICTOS_ACCUEIL.son : PICTOS_ACCUEIL.muet
  const nom = audio.enabled ? 'Son' : 'Son coupé'
  btnMute.title = nom
  btnMute.setAttribute('aria-label', nom)
}
btnMute?.addEventListener('click', () => {
  audio.setEnabled(!audio.enabled)
  if (audio.enabled) eveilAudio()
  majInviteSon()
})
majInviteSon()
// Mémoire pour les transitions sonores (fronts d'état)
const sfx = {
  allFrozen: false,
  allGas: false,
  dispersed: false,
  swallowed: 0,
  aiming: false,
  dropTimer: 0,
  lastCall: false,
  spent: false,
  // les coupelles déjà payées : chaque trait atteint s'entend une fois
  coupellesPleines: [] as boolean[],
  // les gouttes déjà bues par les coupelles : la gorgée s'entend
  coupelleBues: 0,
}
// LE FRÉMISSEMENT des outres (le dessin) : ce que chacune avait bu à
// l'image précédente, et l'onde de la dernière gorgée (1 → 0)
const coupelleVue: number[] = []
const coupelleFrisson: number[] = []

// Registres du labo (§10) : records par tableau et historique des essais.
const records = new Records(coffre.stockage)
// L'ATELIER DU JOUEUR dans le coffre (game/clesAtelier.ts) : ses salles et
// son jeton d'auteur suivent la partie, l'export et le Steam Cloud. Ce que
// le navigateur en tenait encore y passe une fois.
reprendAtelierDuNavigateur(coffre.stockage, (() => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
})())
brancheStockageCreations(coffre.stockage)

// ---- LA MÉMOIRE : la monnaie PERSISTANTE de l'Éveil, gravée dans les
// registres. De l'information, pas de la matière : la purge de fin de run
// ne peut pas la confisquer — le Sujet se souvient, même d'une run
// échouée. Elle paiera l'arbre de l'Éveil (améliorations permanentes).
// L'accueil se relit à son prochain passage dans la boucle (majAccueil) :
// la ligne MÉMOIRES montre les orbes, et la mémoire paie ce qui s'y tisse.
let accueilPerime = true
function majMemoireUI(): void {
  accueilPerime = true
}
/** Grave la mémoire ET tient le compteur de butin de la run courante.
 * La fiole de SOUVENIR majore chaque gain de 25 %. */
function gagneMemoireRun(n: number): number {
  if (n <= 0) return 0
  const majore = Math.round(n * (records.fioleEquipee('souvenir') ? 1.25 : 1))
  records.gagneMemoire(majore)
  run.memoireGagnee += majore
  run.recolte.memoire += majore // la récolte du module, comme le condensat
  majMemoireUI()
  // ce qui s'est VRAIMENT gravé, fiole comprise : la cérémonie l'affiche tel quel
  return majore
}
// L'HÉRITAGE : l'ancien condensat persistant (d'avant la purge) devient de
// la mémoire, une fois pour toutes — 10 cL de matière = 1 souvenir. La clé
// disparaît ensuite : rien ne se migre deux fois.
try {
  const brut = Math.floor(Number(coffre.stockage.getItem(CLE_CONDENSAT)))
  if (Number.isFinite(brut) && brut > 0) {
    records.gagneMemoire(Math.max(1, Math.floor(brut / 10)))
  }
  coffre.stockage.removeItem(CLE_CONDENSAT)
} catch {
  // stockage indisponible : rien à migrer
}
majMemoireUI()

// fmtTime, fmtL, fmtDuree : game/formats.ts (le relevé de la descente les partage)

// ---- Moteur physique : les noyaux WASM (public/noyaux.wasm), chargés en
// arrière-plan. Choix mémorisé (sujet21-moteur) : WASM par défaut quand le
// module charge, JAVASCRIPT sinon ou sur demande — le retour arrière est
// instantané, même en pleine partie (le solveur bascule au pas suivant).
let noyauxWasm: NoyauxWasm | null = null
// Défaut : JAVASCRIPT — verdict des rapports du Pixel (A/B propre du
// 15/08) : le JIT mobile bat les noyaux WASM de ~40 % sur ces boucles.
// Le WASM reste en option : c'est un instrument de mesure, pas un dogme.
let moteurChoisi = localStorage.getItem('sujet21-moteur') ?? 'js'
function appliqueMoteur(s: FluidSim): void {
  s.noyauxWasm = noyauxWasm
  s.moteurWasm = noyauxWasm !== null && moteurChoisi === 'wasm'
}

function createSim(level: LevelDef): FluidSim {
  // LES RÉGLAGES DU MINI-JEU : rendus d'abord (la salle précédente en
  // avait peut-être), puis ceux de cette salle, s'il y en a — le banc n'est
  // jamais modifié, il est recouvert le temps de la salle
  Object.assign(params, reglagesRendus)
  reglagesRendus = {}
  // LES RÉGLAGES DU TABLEAU (un preset du banc copié par l'éditeur), puis
  // ceux du mini-jeu par-dessus — chaque clé recouverte est rendue à la
  // salle suivante, une seule fois même si les deux la portent
  for (const src of [level.reglages, level.minijeu?.reglages]) {
    if (!src) continue
    for (const k of Object.keys(src) as (keyof SimParams)[]) {
      if (!(k in reglagesRendus)) reglagesRendus[k] = params[k]
      params[k] = src[k] as never
    }
  }
  // LES CARTES IMPOSÉES par le tableau jouent dès maintenant : tout lev()
  // ci-dessous les voit. Puis LE TIR DE GLACE se compose : le preset a fixé
  // la base (params.glaceTir, souvent 0), les cartes s'ajoutent par-dessus
  // (l'Éclateur), la vitesse se multiplie — recouverts comme un réglage du
  // tableau, donc rendus à la salle suivante, et lus par le solveur, la
  // visée et le HUD au même endroit (params) : une seule vérité du geste.
  cartesDuTableau = level.cartes ?? []
  // seulement si une carte contribue : sans carte, le banc n'est JAMAIS
  // réécrit — la revue du 18/09 : le plafond de partTirEffective rognait en
  // silence un banc réglé au-delà (le concepteur qui teste 0,6 lisait 0,5)
  const bonusTir = lev('glaceTir')
  if (bonusTir > 0) {
    if (!('glaceTir' in reglagesRendus)) reglagesRendus.glaceTir = params.glaceTir
    params.glaceTir = partTirEffective(params.glaceTir, bonusTir)
  }
  const vitesseTir = lev('glaceTirVitesse')
  if (vitesseTir !== 1) {
    if (!('glaceTirVitesse' in reglagesRendus)) reglagesRendus.glaceTirVitesse = params.glaceTirVitesse
    params.glaceTirVitesse = params.glaceTirVitesse * vitesseTir
  }
  const sim = new FluidSim(params, level.bounds, CAPACITY)
  appliqueMoteur(sim)
  // les dashs sont la RÉSERVE DU TABLEAU : N par écran (le tableau peut
  // fixer son propre nombre, sinon celui du banc), pleins dès le chargement.
  // La première vapeur du tableau refait le plein ; ensuite, changer d'état
  // n'y touche plus, et seul un surchauffeur frôlé en rend un, plafonné au max.
  sim.dashBudgetMax = level.dashBudget ?? params.gasDashBudget
  // Instruments embarqués : la buse calibrée agrandit la réserve d'un dash,
  // l'aimant à rosée bonifie la recondensation
  // Les instruments embarqués, lus PAR LEVIER : le réglage du banc n'est
  // jamais modifié, il est multiplié (ou augmenté) pour cette run.
  // une carte à contrepartie peut RETIRER un dash : jamais sous un seul,
  // sinon la vapeur devient une impasse au lieu d'un choix
  sim.dashBudgetMax = Math.max(1, sim.dashBudgetMax + lev('dashs'))
  sim.recondBonus = lev('rosee')
  sim.exitRadiusFactor = lev('sasPortee')
  sim.reabsorbFactor = lev('reabsorption')
  sim.vaporTollFactor = lev('peageVapeur')
  sim.iceBounceFactor = lev('rebondGlace')
  sim.spongeGripFactor = lev('priseEponge')
  sim.criticalFactor = lev('seuilDispersion')
  sim.basculeFactor = lev('bascule')
  sim.perteGazFactor = lev('perteVapeur')
  sim.perteGrilleFactor = lev('perteGrille')
  sim.priseSasGlaceFactor = lev('priseSasGlace')
  sim.glisseGlaceFactor = lev('glisseGlace')
  sim.jetVitesseFactor = lev('vitesseJet')
  sim.jetDebitFactor = lev('debitJet')
  const naitVapeur =
    zoneForceAt(level, level.spawn.x, level.spawn.y) === 'vapeur'
  sim.dashBudget = sim.dashBudgetMax
  sim.setLevel(level.boxes, level.sponges)
  // DEUX ÉPAISSEURS, ET CHACUNE EST CELLE QU'ON DESSINE. Le tube d'un
  // conduit épouse la bande de convoyage (railConvoy travaille à
  // plasmaRailRadius × 2,5) : ce qui est porté est exactement ce qui est
  // dedans, sinon le nuage se ferait expulser d'un bord qu'il croyait libre.
  // Le corps d'un rail ordinaire, lui, est sa BANDE DE CAPTURE — la portée
  // du champ, celle que le calque trace en violet translucide. Le dépôt
  // s'est déjà fait avoir une fois dans l'autre sens (« le tube mentait sur
  // sa taille » : collision sur 150, dessiné sur 60).
  sim.setConduits(
    level.rails ?? [],
    params.plasmaRailRadius * 2.5,
    params.plasmaRailRadius,
  )
  // la cuve de l'accueil naît avec ses satellites (peupleCuve)
  if (level.code === CODE_ACCUEIL) peupleCuve(sim, volumeDepart(level))
  else sim.spawnDisc(level.spawn.x, level.spawn.y, volumeDepart(level), KIND_PLAYER)
  // l'impulsion se tient jusqu'à la fin de l'entrée de caméra (voir sertImpulsion)
  impulsionEnAttente = level.spawn.impulsion ?? null
  // né dans une zone qui impose la vapeur : le corps EST un nuage dès la
  // première image — sinon le compteur annonce des dashs qui ne partent pas,
  // le temps que la vaporisation progressive s'achève
  if (naitVapeur) sim.naitEnVapeur()
  sim.relabel()
  // LES COUPELLES : leur trait devient une capacité ICI, sur le corps qui
  // vient de naître — la masse de référence est le volume à l'entrée du
  // tableau, et Recommencer la retrouve à l'identique
  const reference = sim.aliveCount()
  sim.setCoupelles(
    (level.coupelles ?? []).map((c) => ({
      x: c.x,
      y: c.y,
      r: c.r,
      capacite: capaciteCoupelle(c.seuil, reference),
      ...champCoupelle(c.r, c.aspiration),
      debit: COUPELLE_DEBIT,
    })),
  )
  return sim
}

// Enchaînement des tableaux : chaque sas mène au suivant, puis on boucle.
let levelIndex = 0
// Aide au level design : ?tableau=N démarre où l'on veut, ?spawn=x,y place le corps
{
  const q = new URLSearchParams(location.search)
  const t = Number(q.get('tableau'))
  if (Number.isFinite(t) && t >= 1 && t <= TABLEAUX.length) levelIndex = t - 1
  const spawnParam = q.get('spawn')
  if (spawnParam) {
    const [sx, sy] = spawnParam.split(',').map(Number)
    if (Number.isFinite(sx) && Number.isFinite(sy)) {
      const lv = TABLEAUX[levelIndex]
      lv.spawn = { ...lv.spawn, x: sx, y: sy }
    }
  }
}
// La séquence jouable : les tableaux de la bibliothèque partagée d'abord
// (dans l'ordre fixé par l'éditeur), puis TOUS les tableaux livrés, dans
// l'ordre choisi de l'expédition. La bibliothèque ne REMPLACE plus
// l'expédition — elle s'y enchaîne (avant : un seul tableau d'éditeur
// amputait les 13 livrés). Un tableau de bibliothèque qui porte le CODE
// d'un livré (une variante de 21-A) prend sa place : pas de doublon, la
// version de l'éditeur prime. Memoïsé : le HUD interroge chaque image.
let libraryLevels: LevelDef[] = []
let sequenceCache: { source: LevelDef[]; seq: LevelDef[] } | null = null
function playedLevels(): LevelDef[] {
  if (sequenceCache?.source !== libraryLevels) {
    // le HUB (code « HUB ») vit dans la bibliothèque comme salle spéciale :
    // éditable comme les autres, mais jamais dans la séquence de l'expédition.
    // TOUTE la famille est écartée (HUB2, les chantiers…) : une copie du hub
    // publiée deviendrait la « salle 1 » et le sas semblerait y renvoyer.
    const jouables = libraryLevels.filter((l) => !estCodeHub(l.code))
    const codes = new Set(jouables.map((l) => l.code))
    sequenceCache = {
      source: libraryLevels,
      seq:
        jouables.length === 0
          ? TABLEAUX
          : [...jouables, ...TABLEAUX.filter((t) => !codes.has(t.code))],
    }
  }
  return sequenceCache.seq
}

// Le hub joué : la version publiée dans la bibliothèque (code « HUB ») prime
// sur celle du code — le laboratoire se remodèle depuis l'éditeur.
let hubMemo: { base: LevelDef; cle: string; lv: LevelDef } | null = null
/** Le hub JOUÉ : le hub cible (code ou bibliothèque), DÉGRADÉ pour
 * chaque réparation encore due — l'accident du télescope se lit dans les
 * murs. Mémoïsé : même base + mêmes réparations → même référence (le
 * niveau est comparé par référence un peu partout). */
function finOuverte(): boolean {
  return (
    revelationAtteinte(journalCourant(), records.decouvertesVues()) &&
    stationDebout('passerelle-4', records.estRepare('passerelle-4'))
  )
}
function hubJoue(): LevelDef {
  const base = hubLevel()
  const opts = {
    cuveClose: !acteZeroPasse() || eveilEnCours || alerteDifferee,
    finOuverte: finOuverte(),
  }
  const cle = `${opts.cuveClose ? 'cuve|' : ''}${opts.finOuverte ? 'fin|' : ''}${records.reparationsFaites().sort().join('+')}`
  if (hubMemo && hubMemo.base === base && hubMemo.cle === cle) return hubMemo.lv
  const lv = appliqueReparations(base, records.reparationsFaites(), opts)
  hubMemo = { base, cle, lv }
  return lv
}

// LE HUB À L'ESSAI (`?hub=rotonde`, game/hub.ts) passe devant la
// bibliothèque : on juge un module sur ce poste avant de le publier pour
// tous. Lu une fois — l'adresse ne change pas sous la partie.
const HUB_ESSAI = hubParAdresse(location.search)
function hubLevel(): LevelDef {
  // la rotonde depuis le 22/11 (CODE_HUB, levelIO.ts) : l'entrée HUB3 de la
  // bibliothèque, sinon celle du code
  return HUB_ESSAI ?? hubDeBibliotheque(libraryLevels, CODE_HUB)
}

// LES SALLES DE MINI-JEU jouées : même règle — la copie de bibliothèque qui
// porte le code de la salle (MJ-PALET, MJ-ORBITES…), remodelée dans
// l'éditeur et publiée, prime sur la salle du code (le concepteur, 17/09 :
// « si je modifie ce tableau, est-ce que cela va conserver les effets même
// si je publie ? »). Le couperet reste au code : son trait se tire à la
// graine. Une copie sans mini-jeu (la clé effacée) se joue telle quelle.
function salleMiniJeu(code: string, fabrique: () => LevelDef): LevelDef {
  return libraryLevels.find((l) => l.code === code) ?? fabrique()
}

// L'Économat joué : même règle — la copie de bibliothèque (code « ECO »),
// remodelable dans l'éditeur, prime sur la salle du code.
function economatLevel(): LevelDef {
  return libraryLevels.find((l) => estEconomat(l)) ?? TABLEAU_ECONOMAT
}

// Un essai hors expédition : un tableau à part (prototype, salle laser,
// tableau d'éditeur), sans toucher aux registres. La FILE enchaîne les
// tableaux d'essai au sas — la trilogie laser se joue ainsi.
let testLevel: LevelDef | null = null
// LA RÉSERVE ET L'HORLOGE DE LA RUN, mises de côté le temps d'un essai :
// l'essai part d'une bonbonne vide et d'un chrono à zéro, mais un essai
// lancé en pleine descente les effaçait pour de bon — au retour, la salle
// de la run repartait à sec. restart() les rend dès que plus aucun essai
// n'est joué ; une run neuve, reprise ou close les oublie.
let sauveEssai: { bonbonneLiters: number; runTime: number } | null = null
/** L'essai démarre : bonbonne vide, chrono à zéro — la run mise de côté. */
function ouvreEssai(): void {
  if (!sauveEssai)
    sauveEssai = { bonbonneLiters: run.bonbonneLiters, runTime: run.runTime }
  run.bonbonneLiters = 0
  run.runTime = 0
}
// La file d'essai est mixte : tableaux et cinématiques s'y enchaînent.
let testQueue: (LevelDef | CinematiqueDef)[] = []
let level: LevelDef = TABLEAUX[levelIndex]
// Les boîtes rendues incluent le sas (rendu seulement, pas de physique solide),
// et la bouche d'aspiration est le centre du sas du tableau courant.
let renderBoxes: ObstacleBox[] = []
let levelHasCold = false // le HUD n'annonce la rosée que si des plaques la rendent
const exitMouth = { x: 0, y: 0 }
// LE HUB : le module d'accueil (src/game/hub.ts) — la zone de départ du
// roguelike. Prioritaire derrière les essais (testLevel) : l'éditeur et les
// parcours d'essai passent toujours devant. C'est aussi le décor du
// CHARGEMENT : derrière la fiche, l'échantillon dérive déjà — dans la CUVE
// DE L'ACCUEIL, l'anneau et son puits (game/cuveAccueil.ts), tant qu'aucune
// partie n'a commencé (sauf navigation directe ?tableau=N, outil de
// conception). COMMENCER entre au hub ; « quitter » y ramène la fiche, et
// la fiche ramène la cuve.
let auHub = !new URLSearchParams(location.search).has('tableau')
// Une partie tourne-t-elle derrière la fiche ? Déclaré ICI, avant le
// premier applyLevel du chargement, qui le lit pour choisir la cuve.
let hasPlayed = false
const CUVE_ACCUEIL = tableauAccueil()
// LA PAUSE MONTRE LA CUVE (le concepteur, 18/11 : « le jeu est figé et on se
// retrouve sur la structure ronde de l'accueil, complètement à part du
// niveau en cours »). La partie part de côté TOUT ENTIÈRE — sa salle, sa
// simulation, le cadrage de sa caméra — et rien d'elle n'avance : la fiche
// la tient en pause (input.paused). La cuve a sa propre simulation, neuve,
// qui seule avance. Non nulle : la cuve est à l'écran, la partie attend ici.
let vitrinePause: {
  level: LevelDef
  sim: FluidSim
  cam: { x: number; y: number; zoom: number; manualZoom: number | null; manualPan: boolean }
} | null = null
/** Le hub est-il la salle JOUÉE ? `auHub` seul ne le dit pas : il vaut vrai
 *  dès le chargement, et l'essai d'éditeur ne le baisse pas (la salle
 *  essayée passe devant le hub sans l'effacer, pour que « quitter » y
 *  ramène). Tout ce qui décide qu'on est AU hub pour y jouer lit ce
 *  prédicat, pas `auHub` : sinon la salle essayée hérite du hub. */
function salleHub(): boolean {
  return auHub && testLevel === null
}
// L'ALERTE DIFFÉRÉE : l'éveil peut se conclure dans une salle d'essai (la
// planche, le bis le lancent au premier contact). L'alerte — la brèche de
// LA CUVE DU HUB — n'a rien à y faire : elle attend le hub, dont la cuve
// reste close jusque-là. Sans cette attente, l'éveil gravé la rendait
// introuvable : le joueur ne voyait jamais la brèche.
let alerteDifferee = false
// UN ÉVEIL EST EN COURS : la cuve des hubs qui en ont une reste close tant
// qu'il dure. Un drapeau et non `eveil.etape` : hubJoue se lit dès le
// premier applyLevel du chargement, des milliers de lignes avant que
// `eveil` soit déclaré. Levé par lanceEveil, baissé quand l'éveil conclut.
let eveilEnCours = false
// Le tableau COMMENCE-t-il en vapeur (départ posé dans une zone qui
// l'impose) ? Alors la vapeur est l'ÉTAT INITIAL, pas une bascule : elle ne
// se paie pas. Le drapeau se consomme au premier basculement de l'image.
let departEnVapeur = false

// ---- LA VOIE SEMI-PROCÉDURALE : l'état de la descente --------------------
// Armée par le bouton de la fiche : à chaque récompense, la suite ÉCRITE de
// la séquence est mise en face d'une salle GÉNÉRÉE assortie à la
// progression de la run. La salle générée élue s'INTERCALE : elle prend la
// place du rang suivant, puis la séquence reprend son cours.
// UNE SEULE DESCENTE. Il n'y a plus de « mode voie » : toute descente suit
// le PLAN (longueur, rampe de difficulté, moments) et gagne les mêmes
// récompenses, le même butin, le même rail, le même palmarès. Le seul
// réglage qui la change : voiePlan.generees — les salles fabriquées
// proposées (ou non) à chaque récompense.
const sallesGenerees = (): boolean => voiePlan.generees
// la DESCENTE DU JOUR forcée par le SAS DE VAPEUR du hub — le temps d'une
// run, sans toucher au réglage du plan (qui reste celui du poste)
let voieDuJourForcee = false
function descenteDuJour(): boolean {
  return voiePlan.graineDuJour || voieDuJourForcee
}
let voieGenereeChoisie: LevelDef | null = null
let voieIntercalaire: LevelDef | null = null
// LA PREMIÈRE SALLE d'une run lancée par la carte : rien n'a encore été
// joué — le choix vise l'index 0, pas l'index suivant (revue du 03/09 :
// sans salles générées, la salle 1 de la bibliothèque était sautée)
let premiereSalleDeLaRun = false
// le RANG de la descente en cours : combien de salles FRANCHIES — la voie
// se boucle quand il atteint la longueur du plan, quelle que soit la
// séquence écrite (épuisée, elle cède la place aux salles générées)
let voieRang = 0
// LE REGISTRE DES SALLES VUES de la descente en cours (par code). La pioche
// du pool tire dans la bibliothèque sans se soucier de l'ordre : c'est lui
// qui garantit qu'on ne rejoue pas deux fois le même tableau dans une run,
// et c'est lui qui rend le SAUT ARRIÈRE sûr (un tableau situé plus haut
// dans la bibliothèque peut remplir une case tardive du plan).
const voieVues = new Set<string>()

// L'ÉCONOMAT : la salle du Semblable s'intercale UNE fois par run, à
// mi-descente — son sas est un passage (rien ne s'y consigne), ses achats
// se font au contact des alcôves de l'étal.
let economatIntercalaire: LevelDef | null = null
let economatVisiteCetteRun = false
// L'ÉCONOMAT COMME NŒUD DE LA CARTE : quand le plan porte un module
// économat, c'est lui qui décide — on y entre par sa coursive, et
// l'intercalation automatique de mi-descente se tait. Une carte sans
// économat (un outil, une carte d'avant les haltes) garde l'ancien réflexe.
const carteAUnEconomat = (): boolean => carte.modules.some((m) => m.type === 'economat')
// APPELER LE SEMBLABLE (outil de conception, banc et pupitre) : l'Économat
// s'intercale d'ordinaire tout seul, une fois par run et à mi-descente —
// impossible à convoquer pour l'essayer. Armé ici, il prend la prochaine
// salle quoi qu'il arrive, même déjà visité cette run. Le drapeau ne
// s'efface QUE lorsqu'il a servi : armé au hub, il tient jusqu'à la
// première traversée ; armé en salle, il ouvre la suivante.
let economatForce = false
// LE MINI-JEU choisi à la porte de la mini-carte : sa salle, construite en
// code (minijeux.ts), s'intercale comme l'économat-nœud ; sa lame pèse au
// lieu que le sas collecte, puis le module reprend
let minijeuIntercalaire: LevelDef | null = null
let minijeuForce = false
// LE VERDICT D'UN MINI-JEU : posé par le mini-jeu lui-même (la lame du
// couperet qui tranche, le dernier lancer du palet), la salle conclut à
// l'image — la note au barème, le titre et le détail de la carte
let minijeuResultat: { note: NoteTrait; titre: string; detail: string; mesure: number } | null = null
// L'IMPULSION DE DÉPART EN ATTENTE : posée par createSim, servie à la
// première image où l'entrée de caméra est finie (la physique tourne pendant
// le plan large : lancer au spawn ferait partir le corps avant qu'on le
// voie). Tant qu'elle attend, les puits n'agissent pas non plus : le corps
// reste immobile, en apesanteur, là où le tableau l'a posé.
let impulsionEnAttente: ImpulsionDef | null = null
// LE COUPERET en cours : la lame était-elle baissée au sous-pas précédent
// (la pesée se fait à l'instant où elle tombe, une seule fois)
let couperetLamePrec = false
// LE PALET en cours : ses lancers, avancés à l'image (avancePalet, pur),
// et combien ont déjà été montrés (un lancer fini ouvre le choix : relancer
// ou valider — une fois)
let paletEtat: EtatPalet = ETAT_PALET_NEUF
let paletLancersVus = 0
// LES ORBITES en cours : les anneaux passés (avanceOrbites, pur), et
// l'instant du lancer — l'horloge du mini-jeu part de là, pas du plan large
// de l'entrée de caméra, que la physique traverse immobile
let orbitesEtat: EtatOrbites = ETAT_ORBITES_NEUF
let orbitesT0 = 0
// LES CIBLES en cours : les points et les touches (avanceCibles, pur), et
// les dernières touches pour l'éclair du dessin (où, quand, combien)
let ciblesEtat: EtatCibles = ETAT_CIBLES_NEUF
let ciblesEclairs: { x: number; y: number; t: number; points: number; force: number; serie: number }[] = []
// LA JAUGE des paliers : ce qu'elle montre (elle glisse vers les points),
// l'instant du dernier palier franchi (elle pulse), l'instant de la
// dernière touche par mire (la mire pulse), la dernière seconde tiquée
let ciblesJauge = 0
let ciblesPalierT = -Infinity
let ciblesMireT: number[] = []
let ciblesTic = -1
let ciblesFlashT = -Infinity // l'instant de la dernière touche : l'écran s'éclaire
// LE BILAN : à zéro, le monde se fige, le total se compte, le verdict se
// tamponne — puis seulement la carte (BILAN_COMPTE, BILAN_TAMPON, BILAN_FIN en s)
let ciblesBilan: { t0: number } | null = null
const BILAN_COMPTE = 1.6
const BILAN_TAMPON = 2.0
const BILAN_FIN = 3.4
// LES RÉGLAGES d'un mini-jeu en cours : les valeurs du banc qu'il a
// remplacées, pour les rendre à la salle suivante
let reglagesRendus: Partial<SimParams> = {}
// la CLEF DE CACHETTE achetée : les voiles du PROCHAIN tableau tombent
let clefCachette = false
// les achats déjà servis dans CETTE visite de l'Économat, et l'état
// d'occupation des alcôves (l'achat se tente au FRONT d'entrée)
const achatsEconomat = new Set<string>()
// ---- LE COMPTOIR DU HUB : les provisions de la PROCHAINE descente ------
// Payées en MÉMOIRE (la monnaie qui survit à la purge), elles s'appliquent
// au lancement de l'expédition suivante — le temps de la session.
const achatsHub = new Set<string>()
let plotsHubDedans: boolean[] = []
// les STATIONS DE RÉPARATION du hub accidenté : front montant par station.
// Repéré par IDENTIFIANT et non par rang — la régie réordonne le catalogue
// et en retire des stations : un rang gardé d'une image à l'autre aurait
// désigné une autre panne, et déclenché une réparation que personne n'a
// demandée.
const plotsReparDedans = new Set<string>()
let sasScelleDedans = false
// les PLOTS POSÉS du tableau courant (le méta en données — hub et Économat
// modernes compris) : un drapeau « dedans » par plot, l'achat se tente au
// FRONT d'entrée seulement
let plotsPosesDedans: boolean[] = []
// les ÉCLATS DE MÉMOIRE : gravés une fois par RUN (pas de ferme au R) —
// la clé note la salle et l'index de l'éclat
const eclatsPrisRun = new Set<string>()
let eclatsEssai: { x: number; y: number; memoire: number; cle: string }[] = []
let eclatsPrisEssai: boolean[] = []
let bancMemoiresDedans = false
// LA PAUSE D'UN PUPITRE : un voile plein écran par-dessus une simulation
// qui continue, c'est une dispersion qu'on ne voit pas venir — on fige donc
// l'essai à l'ouverture. La main se rend dès que le voile retombe, QUEL QUE
// SOIT le geste qui l'a fermé (la croix, le clic à côté) : chaque voile a
// ses propres sorties, et les brancher une à une serait un piège à oublis.
// La frame tourne même en pause : ce guet ne coûte qu'un booléen par image.
let pupitreAPose = false
// LES PUPITRES du tableau courant : un drapeau « dedans » par pupitre —
// l'écran s'ouvre au FRONT D'ENTRÉE, jamais tant qu'on reste posé dessus
// (sans quoi il se rouvrirait à chaque image dès qu'on le referme).
let pupitresDedans: boolean[] = []
// …et le drapeau qui demande de les RESEMER depuis la position du corps.
// Repartir de « false » rouvrait l'écran sous les pieds du joueur : réparer
// le mur des records repose le tableau à chaud (applyLevel), la console
// reparaît, et le corps qui l'occupait déjà passait pour y entrer. Le semis
// dit « on y est déjà » — l'écran attend qu'on sorte et qu'on revienne.
let pupitresASemer = false
const provisionsRun = { bonbonne: 0, vies: 0, clef: false, condensat: 0 }
let plotsDedans: boolean[] = []

// Le PLAN de la voie : réglé dans l'écran LA DESCENTE. Le BROUILLON du
// poste (localStorage) est l'outil de réglage ; le plan PUBLIÉ (magasin
// partagé, /api/reglages) joue pour tout le monde — la règle « qui joue
// quel plan » vit dans planPartage.ts. Au démarrage, le brouillon du poste
// s'il y en a un (le publié arrive ensuite et tranche, voir plus bas).
const CLE_PLAN_VOIE = 'sujet21-voie-plan-v1'
const planBrouillonInitial: PlanVoie | null = (() => {
  try {
    const brut = localStorage.getItem(CLE_PLAN_VOIE)
    return brut ? clampPlanVoie(JSON.parse(brut) as Partial<PlanVoie>) : null
  } catch {
    return null
  }
})()
const voiePlan: PlanVoie = clampPlanVoie(planBrouillonInitial)
let planPublie: PlanVoie | null = null
let planPublieInfo = { auteur: '', date: '', charge: false }
// LE PLAN PUBLIÉ arrive du magasin : un joueur le joue tel quel (son poste
// ne règle jamais le plan) ; un concepteur garde son brouillon s'il en a
// un — l'écran LA DESCENTE lui dit lequel joue
void fetchReglage('plan-voie').then((p) => {
  if (!p) return
  planPublie = litPlanPublie(p.document)
  planPublieInfo = { auteur: p.auteur, date: p.date, charge: true }
  const r = planAuDemarrage({
    brouillon: planBrouillonInitial,
    publie: planPublie,
    concepteur: document.body.classList.contains('concepteur'),
  })
  Object.assign(voiePlan, r.plan)
  if (descenteEl && !descenteEl.hidden) renderDescente()
})
// ---- LA CARTE DE LA STATION : la descente est pilotée par le plan ------
// Un module est un BIOME (des salles, réglées dans carteStation.json) ; au
// bout de ses salles, la carte s'ouvre dans la cérémonie et la coursive
// suivante se choisit. La LONGUEUR d'une run n'est plus le réglage du plan
// de voie : elle DÉCOULE du trajet — salles franchies, salles restantes du
// module, plus court chemin en niveaux jusqu'à l'objectif (descenteCarte.ts).
// Le plan de voie garde tout le reste : rampe de difficulté, moments,
// postures, pioche — il reçoit simplement la longueur vraie (planEffectif).
// La carte JOUÉE : la livrée, ou la PUBLIÉE par le concepteur dès qu'elle
// arrive du magasin (cartePartage.ts : lisible et sans erreur, sinon la
// livrée reste). Le brouillon de l'éditeur ne joue jamais : il a son aperçu.
let carte: CarteStation = CARTE_LIVREE
let carteRun: EtatCarteRun = departCarte(carte)
let cartePubliee: CarteStation | null = null
/** Les biomes des menus Biome (éditeur de tableaux, planche) : la carte
 *  jouée, et celle que l'éditeur de carte montre sur ce poste — son
 *  brouillon, sinon la livrée (carteStation.ts, biomesAEtiqueter). */
function biomesProposes(): { code: string; nom: string; horsJeu?: true }[] {
  let brut: string | null = null
  try {
    brut = localStorage.getItem(CLE_CARTE_BROUILLON)
  } catch {
    // stockage refusé : la carte jouée seule
  }
  return biomesAEtiqueter(carte, litBrouillonCarte(brut) ?? CARTE_LIVREE)
}
function appliqueCartePubliee(c: CarteStation | null): void {
  carte = c ?? CARTE_LIVREE
  // l'état de run se relit contre la carte neuve : un module disparu
  // ramène au départ, tout le reste tient
  carteRun = litEtatCarteRun(carteRun, carte)
  hubMemo = null
}
void fetchReglage('carte').then((p) => {
  if (!p) return
  cartePubliee = litCartePubliee(p.document)
  if (cartePubliee) appliqueCartePubliee(cartePubliee)
})
// LES RÉCOMPENSES, LES TEXTES, LES SÉQUENCES publiés : même règle que le
// plan — un joueur joue le publié, un concepteur son brouillon s'il en a un
let recPublieInfo = { auteur: '', date: '', charge: false }
let txPublieInfo = { auteur: '', date: '', charge: false }
void fetchReglage('recompenses').then((p) => {
  if (!p) return
  poseRecompensesPubliees(p.document)
  recPublieInfo = { auteur: p.auteur, date: p.date, charge: true }
})
void fetchReglage('textes').then((p) => {
  if (!p) return
  poseTextesPublies(p.document)
  txPublieInfo = { auteur: p.auteur, date: p.date, charge: true }
})
void fetchReglage('sequences').then((p) => {
  if (p) poseSequencesPubliees(p.document)
})
// ---- LES AVARIES DU MODULE : l'accident du télescope, réglable ---------
// Le catalogue des stations (prix, plaques, pictogrammes, effets de la
// panne, ordre du tableau) se règle dans LA RÉGIE et se publie pour tout le
// monde. Même règle que le plan de la descente : un JOUEUR joue le publié,
// sinon le livré ; un CONCEPTEUR garde son brouillon de poste s'il en a un —
// la règle vit dans avariesPartage.ts.
const CLE_AVARIES = 'sujet21-avaries-v1'
const avBrouillonInitial: FicheAvarie[] | null = (() => {
  try {
    const brut = localStorage.getItem(CLE_AVARIES)
    return brut ? lisAvaries(JSON.parse(brut)) : null
  } catch {
    return null
  }
})()
let avFiches: FicheAvarie[] = avBrouillonInitial ?? lisAvaries(null)
let avPubliees: FicheAvarie[] | null = null
let avPublieInfo = { auteur: '', date: '', charge: false }
// au démarrage, le catalogue se pose SANS repeindre : le premier tableau
// n'est pas encore monté (applyLevel vient plus bas)
poseAvaries(catalogueAvaries(avFiches))
/** Le concepteur vient de retoucher (ou le magasin de répondre) : le
 *  catalogue joue, le hub se remodèle À CHAUD s'il est sous les pieds. */
function appliqueAvaries(fiches: FicheAvarie[], garde: boolean): void {
  avFiches = fiches
  poseAvaries(catalogueAvaries(fiches))
  hubMemo = null // les pannes ont changé : le hub mémoïsé est périmé
  if (garde) {
    try {
      localStorage.setItem(CLE_AVARIES, JSON.stringify(documentAvaries(fiches)))
    } catch {
      // stockage refusé : le réglage ne tiendra que la session
    }
  }
  if (auHub) applyLevel()
  ecranAvaries.render() // le tableau du joueur, s'il est ouvert
}
void fetchReglage('avaries').then((p) => {
  if (!p) return
  avPubliees = p.document ? lisAvaries(p.document) : null
  avPublieInfo = { auteur: p.auteur, date: p.date, charge: true }
  appliqueAvaries(
    avariesAuDemarrage({
      brouillon: avBrouillonInitial,
      publie: avPubliees,
      concepteur: document.body.classList.contains('concepteur'),
    }).fiches,
    false,
  )
  regieAvaries.rafraichit()
})
/** Les orbes ACQUIS, pour les cadenas de la carte : ceux en poche, plus
 *  ceux que le cycle tient déjà (une transformation tissée vaut son orbe —
 *  on l'a dépensé pour elle — et un état atteint vaut le sien). */
function orbesAcquis(): string[] {
  const out = new Set(orbesDuCycle(records.eveilAcquis(), records.verrousCycle()))
  for (const o of records.orbes()) out.add(o)
  return [...out]
}
function longueurRun(): number {
  return longueurRunCarte(carte, carteRun, voieRang)
}
function planEffectif(): PlanVoie {
  return { ...voiePlan, longueur: longueurRun() }
}
/** LA LONGUEUR DE LA CARTE : la plus courte route du départ à l'objectif,
 *  en salles — ce que dure une descente neuve. Le plan la lit, il ne la
 *  règle plus (revue du 16/09 : « la longueur ne compte plus »). */
function longueurCarte(): number {
  return longueurRunCarte(carte, departCarte(carte), 0)
}
/** Le plan tel que l'écran LA DESCENTE le déroule : les réglages du poste
 *  sur la longueur de la carte — la même que le jeu, sans dépendre du rang
 *  où l'on en est. */
function planEcran(): PlanVoie {
  return { ...voiePlan, longueur: longueurCarte() }
}
function moduleEnCours(): ModuleCarte | undefined {
  return moduleCourant(carte, carteRun)
}
/** LA GRAINE DE LA RUN : la descente du jour donne la date — le même
 *  tissage pour tous les postes ; sinon le poste en tire une au départ.
 *  Chaque module en dérive la sienne (graineModule), ce qui permet de
 *  tisser un module AVANT d'y entrer : le survol dit ce qu'on y trouvera. */
function graineRun(): string {
  return descenteDuJour()
    ? new Date().toISOString().slice(0, 10)
    : `r${Math.floor(Math.random() * 36 ** 8).toString(36)}`
}
/** La graine du tissage d'un module qu'on entre : dérivée de la run, ou
 *  tirée sur place pour une sauvegarde d'avant la graine de run. */
function graineTissage(id: string): string {
  return graineModule(carteRun, id) || `${id}#${Math.floor(Math.random() * 36 ** 6).toString(36)}`
}
/** TISSER UN MODULE depuis une graine, au rang de descente où l'on y
 *  entre — pour le module en cours comme pour un module qu'on survole. */
function tisseModule(m: ModuleCarte, graine: string, rangEntree: number): MiniCarte | null {
  if (m.niveaux <= 0 || !graine) return null
  const acquis = records.eveilAcquis()
  const verrous = records.verrousCycle()
  const permises = mecaniquesPermises(
    transfoTenue('solidification', acquis, verrous),
    transfoTenue('vaporisation', acquis, verrous),
  )
  return tisseMiniCarte(
    m.niveaux,
    aleaDeGraine(graine),
    permises,
    (r) => momentAuRang(rangEntree + 1 + r, planEffectif()),
    { debut: voiePlan.figuresDebut, suite: voiePlan.figuresSuite },
    voiePlan.ecrites,
    reglagesTissage(m),
  )
}
/** LA MINI-CARTE À VOIES du module en cours, retissée depuis sa graine —
 *  null sans graine (un outil, une carte d'avant) ou sans salle. */
function miniCarteDuModule(): MiniCarte | null {
  const m = moduleEnCours()
  if (!m) return null
  // le rang de la descente à l'entrée du module : les salles déjà
  // franchies dedans se retranchent du rang courant
  return tisseModule(m, carteRun.tissage, voieRang - carteRun.niveau)
}
/** LE MODULE EN 2D autour de la salle (render/module2d.ts) : sa mini-carte
 *  vue d'ici — la voie jouée à chaque rang franchi, ce qui part de chaque
 *  salle —, ou une mini-carte d'attente hors d'une run (`reel` : faux).
 *  Lue UNE fois, au chargement de la salle (restart) : pendant la
 *  cérémonie, la run a déjà compté la salle franchie, et peut même avoir
 *  changé de module. */
function vueModule2d(): { vue: VueModule2d; reel: boolean } {
  const mini = miniCarteDuModule()
  if (!mini || mini.rangs.length === 0) return { vue: vueGenerique(), reel: false }
  const rang = Math.min(carteRun.niveau, mini.rangs.length - 1)
  const tr = carteRun.trace[rang]
  const voie = typeof tr === 'number' ? tr : (derniereVoie(carteRun) ?? Math.floor(mini.voies / 2))
  return {
    vue: {
      rangs: mini.rangs.length,
      voies: mini.voies,
      rang,
      voie,
      joues: carteRun.trace.slice(0, rang),
      suivants: (r, v) => mini.rangs[r]?.[v]?.suivants ?? [],
      // ce qu'est chaque nœud : la cellule le dit par son icône, comme la
      // mini-carte de la cérémonie
      noeud: (r, v) => {
        const nd = mini.rangs[r]?.[v]
        return nd ? { icone: iconeDuNoeud(nd), prime: nd.prime !== null } : undefined
      },
    },
    reel: true,
  }
}
/** LA SALLE CHARGÉE, relevée une fois au chargement (restart) : sa position
 *  (module2d.ts, transitionPermise), et tout ce que la coque en montre — sa
 *  mini-carte, la forme de son module. Rien n'y est relu à chaque image. */
let salle2d: (PositionSalle & { vue: VueModule2d; reel: boolean; forme: FormeModule; biome: string; num: number }) | null = null
let salle2dNum = 0
function releveSalle2d(): void {
  const m = moduleEnCours()
  const { vue, reel } = vueModule2d()
  // le biome donne la forme du module ET sa teinte (module2dCanvas, THEMES)
  // — à l'essai, celui que le TABLEAU porte (carteStation.ts, biomeDeSalle)
  const biome = biomeDeSalle(carte, m?.biome, level.biome, testLevel !== null)
  salle2d = { module: m?.id ?? '', niveau: carteRun.niveau, vue, reel, forme: formeDuBiome(biome), biome, num: ++salle2dNum }
}
// les pièces se chargent à la première salle ; un échec se retente au bout
// de dix secondes (une seule image manquante laissait le module invisible
// pour toute la partie)
let piecesModule2d: Pieces | null = null
let piecesModule2dDemandeesA = -Infinity
// la toile se recompose seulement quand la salle change (la clé)
let module2dCle = ''
let module2dVersion = 0
let module2dMonde: { monde: Rect2d; proche: Rect2d } | null = null
// LA TOILE FINE SUIT LA VUE (module2d.ts, fenetreVue) : la mise en page de la
// salle, la fenêtre fine en place, et depuis quand la caméra est arrêtée
let module2dMp: MiseEnPage | null = null
let module2dFenetre: FenetreMonde | null = null
let module2dCam: SuiviCamera | null = null
type Rect2d = { minX: number; minY: number; maxX: number; maxY: number }
function demandePiecesModule2d(): void {
  const maintenant = performance.now()
  if (!piecesModule2d && maintenant - piecesModule2dDemandeesA > 10000) {
    piecesModule2dDemandeesA = maintenant
    chargePiecesModule2d()
      .then((p) => (piecesModule2d = p))
      .catch((e) => console.warn('module 2D :', e))
  }
}
function majModule2d(b: Rect2d): void {
  demandePiecesModule2d()
  if (!piecesModule2d || !salle2d) return
  const cle = `${b.minX},${b.minY},${b.maxX},${b.maxY}|${salle2d.num}`
  const T = COQUE_EPAISSEUR
  const avecCoque = { minX: b.minX - T, minY: b.minY - T, maxX: b.maxX + T, maxY: b.maxY + T }
  if (cle !== module2dCle) {
    module2dCle = cle
    module2dVersion++
    // une forme FIXE par type de module (module2d.ts, formeDuBiome)
    const mp = miseEnPage(avecCoque, salle2d.vue, salle2d.forme, salle2d.biome)
    // et, autour de la salle, une toile plus fine : la toile entière était
    // floue dès qu'on zoomait (aperçu du 02/10)
    const fp = fenetreProche(mp)
    const toile = peintModule2d(mp, piecesModule2d)
    const proche = peintModule2d(mp, piecesModule2d, fp)
    renderer.setModule2d({
      toile,
      monde: mp.monde,
      procheToile: proche,
      proche: fp.monde,
      version: module2dVersion,
      salle: b,
      coque: avecCoque,
      // LES DEUX CELLULES DE LA TRANSITION, peintes comme celles du module
      // (icône comprise) : celle où l'on entre — la porte qu'on vient de
      // choisir, ambre — et celle qu'on quitte, la dernière du chemin joué
      cellule: peintCelluleSeule(piecesModule2d, mp.forme, 'ambre', mp.ici),
      celluleDepart: peintCelluleSeule(piecesModule2d, mp.forme, 'joue', celluleQuittee(salle2d.vue)),
      // dans la serre, la capsule de culture garde ses proportions
      proportions: mp.forme === 'cylindre',
    })
    // envoyées au GPU, les toiles se libèrent tout de suite : deux toiles
    // de plusieurs dizaines de Mo par salle pesaient sur la mémoire (Safari)
    toile.width = toile.height = proche.width = proche.height = 0
    module2dMonde = { monde: mp.monde, proche: fp.monde }
    module2dMp = mp
    module2dFenetre = fp
  }
  suisVueModule2d(b, avecCoque)
  if (module2dMonde) renderer.setModule2d({ version: module2dVersion, ...module2dMonde, salle: b, coque: avecCoque })
  // la transition en cours : la cellule qui grossit sur la salle
  const tt = camera.piloteT
  const etat = tt !== null && transition2d ? transition2d.etat(tt) : null
  renderer.setCouvertureModule2d(etat && transition2d ? { salle: transition2d.salle, ...etat } : null)
  voileEffets2d(etat ? etat.ombre : 1)
}
/** LA TOILE FINE SUIT LA VUE : la caméra posée, si la fenêtre fine ne couvre
 *  plus ce que l'écran montre (on a dézoomé, ou glissé vers le dôme), une
 *  autre se repeint sur la vue, à la finesse de l'écran. Pas pendant une
 *  transition : la caméra y est pilotée, et la salle d'après repeindra. */
function suisVueModule2d(salle: Rect2d, coque: Rect2d): void {
  const mp = module2dMp
  if (!mp || !piecesModule2d || !module2dMonde || camera.piloteT !== null) return
  const dl = window.innerWidth / (2 * camera.zoom)
  const dh = window.innerHeight / (2 * camera.zoom)
  const { suivi, posee } = suisCamera(module2dCam, camera, dl, dh, performance.now())
  module2dCam = suivi
  if (!posee) return
  const vue = { minX: camera.x - dl, maxX: camera.x + dl, minY: camera.y - dh, maxY: camera.y + dh }
  // pixels PHYSIQUES par unité : la toile se lit à la densité de l'écran
  const px = camera.zoom * (renderer.dprNatif || window.devicePixelRatio || 1)
  if (vueCouverte(module2dFenetre, mp, vue, px)) return
  const fv = fenetreVue(mp, vue, px)
  if (!fv) return
  const proche = peintModule2d(mp, piecesModule2d, fv)
  module2dFenetre = fv
  module2dMonde = { monde: module2dMonde.monde, proche: fv.monde }
  renderer.setModule2d({ version: module2dVersion, ...module2dMonde, procheToile: proche, salle, coque })
  proche.width = proche.height = 0
}
/** LA TOILE DES EFFETS SE TAIT SOUS LA COUVERTURE. Les faisceaux, les éclats
 *  de mémoire, les fantômes, les cadres des cachettes se dessinent sur une
 *  toile 2D posée PAR-DESSUS celle du moteur : pendant une transition, la
 *  salle était couverte mais eux restaient — des points et des cadres à la
 *  taille de la salle, flottant sur le module autour d'une cellule
 *  minuscule (vu dans le vrai moteur le 10/11). Ils reviennent avec la
 *  salle, au même rythme que son ombre. */
let effets2dVisibles = 1
function voileEffets2d(visible: number): void {
  if (visible === effets2dVisibles) return
  effets2dVisibles = visible
  fxCanvas.style.opacity = visible >= 1 ? '' : String(visible)
}
/** La case d'où l'on arrive : la dernière du chemin joué — une salle, ou la
 *  rencontre, la halte qu'on vient de traverser. */
function celluleQuittee(vue: VueModule2d): { icone: string; prime: boolean } {
  const voie = vue.joues[vue.rang - 1]
  return (vue.rang > 0 && voie !== undefined && voie >= 0 ? vue.noeud?.(vue.rang - 1, voie) : undefined) ?? { icone: '', prime: false }
}
/** La transition en cours : ce que sa couverture cache (la salle où elle
 *  mène, sa coque et la frange de sa coque) et son état à chaque instant —
 *  entre deux salles, ou l'entrée dans le module. */
let transition2d: { salle: Rect2d; etat: (t: number) => EtatTransition } | null = null
/** LA TRANSITION À L'ARRIVÉE DANS UNE SALLE (module2d.ts) : au lieu du plan
 *  large tenu, soit la salle quittée rétrécit dans sa cellule, la vue glisse
 *  le long du chemin joué et la cellule choisie grossit jusqu'à la salle ;
 *  soit — à l'entrée d'un module — le module entier tient l'écran, puis la
 *  vue plonge sur la salle. Rien à un nouvel essai, ni sans vraie mini-carte.
 *  Rend sa durée en secondes, 0 si rien ne joue (le plan d'ouverture suivra,
 *  sans son plan large). */
function lanceTransition2d(avant: PositionSalle | null, b: Rect2d, vw: number, vh: number): number {
  // une transition en cours s'arrête là, sans sa suite : la salle a changé
  transition2d = null
  renderer.setCouvertureModule2d(null)
  voileEffets2d(1)
  if (!module2dActif || level.coque === 'structures' || !piecesModule2d || !salle2d?.reel) return 0
  const genre = genreTransition(avant, salle2d)
  if (genre === 'aucune') return 0
  const vue = salle2d.vue
  const T = COQUE_EPAISSEUR
  const salle = { minX: b.minX - T, minY: b.minY - T, maxX: b.maxX + T, maxY: b.maxY + T }
  const zoomSalle = Math.min(vw / (b.maxX - b.minX), vh / (b.maxY - b.minY)) * 0.92
  let etat: (t: number) => EtatTransition
  let duree: number
  // LE CHEMIN JOUÉ depuis la salle quittée : sa cellule, puis chaque case
  // traversée sans salle (une rencontre, une halte franchissent un rang) —
  // la glissade passe par elles. La trace peut avoir un trou (une salle
  // franchie sans porte, VOIE_INCONNUE) : sans chemin sûr, le plan d'ensemble
  const chemin: { x: number; y: number }[] = []
  if (genre === 'salle' && avant)
    for (let r = avant.niveau; r < vue.rang; r++) {
      const v = vue.joues[r]
      if (v === undefined || v < 0) break
      chemin.push(centreCellule(salle, vue, r, v))
    }
  if (genre === 'salle' && avant && chemin.length === vue.rang - avant.niveau && chemin.length > 0) {
    // la salle quittée rétrécit jusqu'à sa cellule (etatTransition, depart),
    // peinte nette par-dessus la toile : à sa taille de salle, la toile n'y a
    // que ~100 px
    const p = { de: chemin[0], par: chemin.slice(1), salle, zoomSalle }
    etat = (t) => etatTransition(t, p)
    duree = dureeTransition(p)
  } else {
    // le module entier : la toile de la salle n'est pas encore composée
    // (majModule2d, à la prochaine image) — la mise en page, pure, suffit
    const module = miseEnPage(salle, vue, salle2d.forme, salle2d.biome).monde
    const p = { module, zoomModule: zoomEnsemble(module, vw, vh, zoomSalle), salle, zoomSalle }
    etat = (t) => etatEntree(t, p)
    duree = DUREE_ENTREE
  }
  // LA COUVERTURE DÉBORDE DE LA SALLE, de toute la frange de sa coque : le
  // moteur peint autour de la coque un liseré qui s'éteint sur 560 unités, et
  // une couverture arrêtée à la coque le laissait dépasser — un fin cadre à
  // la taille de la salle autour de la cellule, pendant toute la transition
  // (vu dans le vrai moteur le 10/11)
  const F = COQUE_FRANGE
  transition2d = { salle: { minX: salle.minX - F, minY: salle.minY - F, maxX: salle.maxX + F, maxY: salle.maxY + F }, etat }
  camera.piloter(
    (t) => etat(t).camera,
    duree,
    () => {
      transition2d = null
      renderer.setCouvertureModule2d(null)
      voileEffets2d(1)
      camera.startIntro(b, vw, vh, 0.25)
    },
  )
  return duree
}
/** CE QU'ON TROUVERA dans un module qu'on n'a pas encore entré — les types,
 *  pas les comptes (le concepteur, 16/09). Le rang d'entrée s'estime par le
 *  plus court chemin ; seule la part des figures en dépend. */
function typesDuModuleVise(m: ModuleCarte): string[] {
  const graine = graineModule(carteRun, m.id)
  if (!graine || m.niveaux <= 0) return []
  const loin = plusCourtVers(carte, carteRun.module, m.id) ?? m.niveaux
  const mc = tisseModule(m, graine, voieRang + niveauxRestants(carte, carteRun) + loin - m.niveaux)
  return mc ? typesDuModule(mc) : []
}
/** LES RÉGLAGES DU TISSAGE d'un module : ceux du plan, plus la cache si le
 *  module recèle un orbe — c'est la carte qui le dit, pas le plan. */
function reglagesTissage(m: ModuleCarte): ReglagesTissage {
  return {
    partEvenement: voiePlan.partEvenement / 100,
    rangMin: voiePlan.rangMinEvenement,
    bifurcation: voiePlan.bifurcation / 100,
    economats: voiePlan.economatsParModule,
    repos: voiePlan.reposParModule,
    dons: voiePlan.donsParModule,
    coffre: !!m.orbe,
    minijeux: voiePlan.minijeuxParModule,
    // le biome du module pèse sa mécanique favorite (la carte le dit)
    favori: mecaniqueDuBiome(carte, m.biome),
    partFavori: voiePlan.partBiome / 100,
    partPrime: voiePlan.partPrime / 100,
    // le module objectif se boucle au sas de sa dernière salle : ce rang
    // n'a ni rencontre ni halte
    dernierRangSalles: m.id === carte.regles.objectif,
  }
}
function sauvePlanVoie(): void {
  try {
    localStorage.setItem(CLE_PLAN_VOIE, JSON.stringify(clampPlanVoie(voiePlan)))
  } catch {
    // stockage refusé : le plan ne tiendra que la session
  }
}

// Le PALMARÈS de la voie : descentes, bouclées, profondeur record, meilleur
// livré — ce qui donne envie de redescendre. Par poste.
const CLE_PALMARES_VOIE = 'sujet21-voie-palmares-v1'
function chargePalmaresVoie(): PalmaresVoie {
  let brut: string | null = null
  try {
    brut = coffre.stockage.getItem(CLE_PALMARES_VOIE)
  } catch {
    brut = null
  }
  return litPalmaresVoie(brut)
}
function sauvePalmaresVoie(p: PalmaresVoie): void {
  try {
    coffre.stockage.setItem(CLE_PALMARES_VOIE, JSON.stringify(p))
  } catch {
    // stockage refusé : tant pis pour cette fois
  }
}

// Le BUTIN de la voie : les salles générées ÉLUES, retenues sur ce poste
// (registres locaux) — rejouables depuis l'écran SALLES, publiables dans la
// bibliothèque partagée d'un geste. Dédupliqué par code, borné aux 20 plus
// récentes.
const CLE_BUTIN_VOIE = 'sujet21-voie-elues-v1'
interface SalleElue {
  level: LevelDef
  eluAt: string
  publie?: boolean
}
function chargeButin(): SalleElue[] {
  try {
    const arr = JSON.parse(
      coffre.stockage.getItem(CLE_BUTIN_VOIE) ?? '[]',
    ) as unknown
    return Array.isArray(arr)
      ? (arr as SalleElue[]).filter(
          (e) => e && e.level && typeof e.level.code === 'string',
        )
      : []
  } catch {
    return []
  }
}
function sauveButin(butin: SalleElue[]): void {
  try {
    coffre.stockage.setItem(CLE_BUTIN_VOIE, JSON.stringify(butin.slice(0, 20)))
  } catch {
    // stockage refusé : le butin ne tiendra que la session — sans gravité
  }
}
function noteSalleElue(lv: LevelDef): void {
  const butin = chargeButin().filter((e) => e.level.code !== lv.code)
  butin.unshift({ level: structuredClone(lv), eluAt: new Date().toISOString() })
  sauveButin(butin)
}

function applyLevel(): void {
  // LES STRUCTURES DE COQUE se déplient ICI, à l'entonnoir unique : le jeu
  // et le bouton ESSAYER de l'éditeur voient exactement la même chose. Un
  // tableau sans structure traverse sans être touché (même référence).
  const lv = niveauExpanse(
    testLevel ??
      (auHub && !hasPlayed
        ? CUVE_ACCUEIL
        : auHub
        ? hubJoue()
        : (economatIntercalaire ??
          minijeuIntercalaire ??
          voieIntercalaire ??
          playedLevels()[levelIndex] ??
          playedLevels()[0])),
  )
  // LA PAUSE MONTRE LA CUVE (vitrinePause) : la salle recalculée attend de
  // côté, avec la partie ; c'est rendPartie qui la posera à la reprise
  if (vitrinePause) {
    vitrinePause.level = lv
    return
  }
  level = lv
  poseLevel()
}
/** Ce qui se déduit de la salle posée : parois du rendu, bouche du sas,
 *  ambiance, étiquettes. Rejoué tel quel quand la pause rend la salle. */
function poseLevel(): void {
  levelHasCold = level.boxes.some((b) => b.material === MAT_FROID)
  rebuildRenderBoxes()
  exitMouth.x = (level.exit.minX + level.exit.maxX) * 0.5
  exitMouth.y = (level.exit.minY + level.exit.maxY) * 0.5
  bande.setAmbiance((level.ambiance as Piste | undefined) ?? null)
  departEnVapeur = zoneForceAt(level, level.spawn.x, level.spawn.y) === 'vapeur'
  buildWorldLabels()
}

// Étiquettes de monde : le nom de chaque surface, projeté par la caméra —
// la lisibilité de la légende, mais dans le décor lui-même.
const worldLabelsHost = document.getElementById(
  'world-labels',
) as HTMLDivElement
// Chaque pancarte connaît sa taille (mesurée UNE fois, à la construction :
// le zoom ne fait que la mettre à l'échelle) et sa portée — de quoi décider,
// à chaque image, qui a le droit d'occuper la place.
let labelEls: {
  span: HTMLSpanElement
  x: number
  y: number
  w: number
  h: number
  secteur: boolean
  place: boolean // avait sa place à l'image précédente (mémoire anti-papillotement)
}[] = []
const ZONE_LABEL_COLORS: Record<string, string> = {
  eau: '#63b7e6',
  glace: '#8fc8ee',
  vapeur: '#f2c98e',
  libre: '#7b93a8',
}
// Une étiquette peut se composer sur PLUSIEURS LIGNES : le saut de ligne
// saisi dans l'éditeur en devient un à l'écran (jamais de HTML injecté —
// on assemble des nœuds de texte et des <br>).
function poseLignes(hote: HTMLElement, texte: string): void {
  const lignes = texte.trim().split('\n')
  lignes.forEach((ligne, i) => {
    if (i > 0) hote.appendChild(document.createElement('br'))
    hote.appendChild(document.createTextNode(ligne.trim()))
  })
}

function buildWorldLabels(): void {
  worldLabelsHost.innerHTML = ''
  labelEls = level.labels.map((l) => {
    const span = document.createElement('span')
    span.className = `world-label wl-${l.tone}`
    // PICTOGRAMME D'ÉTAT (bible v3.1) : un rectangle à la couleur du
    // matériau, trois rangées de points EAU/GLACE/VAPEUR notées 0..3.
    // Aucun texte : une indication pour les HUMAINS, énigmatique pour le
    // joueur — la grille de lecture se gagne.
    if (l.picto) {
      span.classList.add('wl-picto')
      const swatch = document.createElement('i')
      swatch.className = 'picto-swatch'
      swatch.style.background = l.picto.couleur
      span.appendChild(swatch)
      const ETATS: ['eau' | 'glace' | 'vapeur', string][] = [
        ['eau', '#63b7e6'],
        ['glace', '#8fc8ee'],
        ['vapeur', '#f2c98e'],
      ]
      for (const [etat, couleur] of ETATS) {
        const rangee = document.createElement('u')
        rangee.className = 'picto-rangee'
        const note = l.picto[etat]
        for (let d = 0; d < 3; d++) {
          const point = document.createElement('b')
          point.className = d < note ? 'plein' : 'vide'
          point.style.color = couleur
          rangee.appendChild(point)
        }
        span.appendChild(rangee)
      }
      worldLabelsHost.appendChild(span)
      return { span, x: l.x, y: l.y, w: 0, h: 0, secteur: false, place: false }
    }
    // « SUR-TITRE|TITRE » : l'étiquette devient une PLAQUE de signalétique
    // sur deux lignes (petit sur-titre mono, titre en capitales), avec fond
    // et liseré teinté — la lisibilité d'un panneau, plus un texte qui flotte
    if (l.text.includes('|')) {
      const [sur, titre] = l.text.split('|')
      span.classList.add('plaque')
      const i = document.createElement('i')
      poseLignes(i, sur)
      const b = document.createElement('b')
      poseLignes(b, titre)
      span.append(i, b)
    } else {
      poseLignes(span, l.text)
    }
    worldLabelsHost.appendChild(span)
    return {
      span,
      x: l.x,
      y: l.y,
      w: 0,
      h: 0,
      secteur: l.rang === 'secteur',
      place: false,
    }
  })
  // Chaque zone d'état porte son nom en haut de son emprise : la règle du
  // lieu s'annonce, elle ne se découvre pas en la subissant.
  for (const z of level.zones ?? []) {
    if (z.force === 'libre') continue
    const span = document.createElement('span')
    span.className = 'world-label wl-zone'
    // le nom dit la CAUSE (« hublot fendu »), le suffixe dit la règle
    span.textContent = `${zoneName(z)} · ${z.force.toUpperCase()}`
    span.style.color = ZONE_LABEL_COLORS[z.force] ?? '#7b93a8'
    span.style.borderColor = ZONE_LABEL_COLORS[z.force] ?? '#7b93a8'
    worldLabelsHost.appendChild(span)
    labelEls.push({
      span,
      x: (z.minX + z.maxX) / 2,
      y: z.maxY - 40,
      w: 0,
      h: 0,
      secteur: false,
      place: false,
    })
  }
  // Mesure unique : la taille d'une pancarte ne dépend que de son texte —
  // le zoom ne fait que l'échelonner. Une seule lecture de mise en page par
  // tableau chargé, jamais par image.
  for (const l of labelEls) {
    l.w = l.span.offsetWidth
    l.h = l.span.offsetHeight
  }
}

// Marge de respiration entre deux pancartes, en pixels d'écran : elles ne
// doivent pas seulement NE PAS se toucher, elles doivent se laisser lire.
const MARGE_PANCARTE = 10
// OÙ UNE PANCARTE PEUT SE POSER. L'interface était deux bandes : on
// interdisait 46 px en haut et ~150 px en bas, sur toute la largeur. Elle
// tient maintenant dans des coins (game/athZones.ts) : une pancarte ne
// s'efface que si elle TOUCHE un poste.
// Relu quatre fois par seconde — les postes apparaissent avec la partie,
// changent de place en tournant l'écran, et une lecture de mise en page par
// image ne se justifie pas pour ça.
let zonesAth: Rect[] = []
/** les postes qui s'estompent au repos : capsule, commandes, cadran */
let postesAth: Rect[] = []
let zonesMesurees = 0
let coinsBasPublie = 0
function majZonesAth(t: number): void {
  if (t - zonesMesurees < 250) return
  zonesMesurees = t
  const mesure = (sel: string): Rect | null => {
    const r = document.querySelector(sel)?.getBoundingClientRect()
    return r && r.width > 0 && r.height > 0 ? r : null
  }
  const vital = mesure('.ath-vital')
  const mobiles = [mesure('.ath-etat'), mesure('#touchbar'), mesure('#statebar')]
  // le bas des deux coins du haut, publié pour ce qui se pose DESSOUS (la
  // bannière d'alerte, les trophées, le panneau des instruments) : leur
  // hauteur dépend de la taille des textes et de la zone sûre de l'appareil
  const bas = Math.max(vital?.bottom ?? 0, mobiles[0]?.bottom ?? 0)
  if (bas > 0 && bas !== coinsBasPublie) {
    coinsBasPublie = bas
    document.documentElement.style.setProperty('--coins-bas', `${Math.round(bas)}px`)
  }
  zonesAth = zonesInterdites([vital, ...mobiles], MARGE_PANCARTE)
  postesAth = mobiles.filter((r): r is Rect => r !== null)
}

// Les pancartes gardent une taille de LECTURE quel que soit le zoom (comme
// les noms sur un plan) — d'où le risque de les voir s'empiler quand la
// carte se resserre. La place est donc ATTRIBUÉE, à chaque image : les
// plaques de secteur (les lieux) servies d'abord, puis les détails du plus
// proche du regard au plus lointain ; ce qui ne rentre plus s'efface en
// fondu. Résultat : jamais deux textes l'un sur l'autre, à aucun zoom, et
// le plan large se lit comme une carte — les lieux, sans le bavardage.
function updateWorldLabels(vw: number, vh: number): void {
  majZonesAth(performance.now())
  // Au plan large, les pancartes RÉTRÉCISSENT avec la carte (plancher 0,45)
  // au lieu de garder leur taille de lecture : deux plaques géantes
  // masquaient la carte entière et effaçaient toutes les autres — la
  // signalétique redevient une carte annotée, et grossit en zoomant.
  const scale = Math.max(0.45, Math.min(1.3, Math.sqrt(camera.zoom)))
  const cx = vw * 0.5
  const cy = vh * 0.5
  const candidats: {
    l: (typeof labelEls)[number]
    sx: number
    sy: number
    hw: number
    hh: number
    cle: number
  }[] = []
  for (const l of labelEls) {
    // sous un voile de cachette encore fermé : la pancarte flotterait
    // AU-DESSUS du brouillard et vendrait le secret — elle se tait
    if (dansCacheVoilee(l.x, l.y)) {
      l.span.style.display = 'none'
      l.place = false
      continue
    }
    const sx = cx + (l.x - camera.x) * camera.zoom
    const sy = cy - (l.y - camera.y) * camera.zoom
    const hw = (l.w * scale) / 2 + MARGE_PANCARTE
    const hh = (l.h * scale) / 2 + MARGE_PANCARTE
    // hors champ : rien à dessiner, et surtout aucune place à réserver
    if (sx + hw < 0 || sx - hw > vw || sy + hh < 0 || sy - hh > vh) {
      l.span.style.display = 'none'
      l.place = false
      continue
    }
    // sur un poste de l'interface : la pancarte serait masquée à moitié —
    // qu'elle s'efface franchement plutôt que de dépasser d'un bouton
    if (!pancarteLibre(sx, sy, hw, hh, zonesAth)) {
      l.span.style.display = ''
      l.span.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`
      l.span.classList.add('efface')
      l.place = false
      continue
    }
    l.span.style.display = ''
    l.span.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`
    // clé de service : les secteurs d'abord (rang 0), puis — À RANG ÉGAL —
    // les TITULAIRES avant les prétendants (mémoire d'image en image : une
    // pancarte affichée garde sa place tant qu'elle tient, au lieu de la
    // perdre parce qu'une voisine s'est approchée du centre du regard),
    // enfin du plus proche du centre de l'écran au plus lointain
    const d = Math.hypot(sx - cx, sy - cy)
    candidats.push({
      l,
      sx,
      sy,
      hw,
      hh,
      cle: (l.secteur ? 0 : 1e7) + (l.place ? 0 : 5e6) + d,
    })
  }
  candidats.sort((a, b) => a.cle - b.cle)
  const places: typeof candidats = []
  for (const c of candidats) {
    // Hystérésis : un titulaire tolère un léger chevauchement (le zoom
    // respire sans faire clignoter la plaque) ; un prétendant doit entrer
    // avec la marge pleine. L'apparition reste progressive, sans va-et-vient.
    const marge = c.l.place ? -8 : 0
    const gene = places.some(
      (p) =>
        Math.abs(p.sx - c.sx) < p.hw + c.hw + marge &&
        Math.abs(p.sy - c.sy) < p.hh + c.hh + marge,
    )
    c.l.span.classList.toggle('efface', gene)
    c.l.place = !gene
    if (!gene) places.push(c)
  }
}
applyLevel()

const canvas = document.getElementById('glcanvas') as HTMLCanvasElement
const overlay = document.getElementById('overlay') as HTMLDivElement
const overlayTitle = document.getElementById('overlay-title') as HTMLDivElement
const overlaySub = document.getElementById('overlay-sub') as HTMLDivElement

const el = (id: string) => document.getElementById(id) as HTMLElement
const hudTableau = el('hud-tableau')
const hudVies = el('hud-vies')
const hudViesChip = el('hud-vies-chip') as HTMLButtonElement
const bonbonneEl = el('bonbonne') as HTMLButtonElement
// le groupe du liquide : on le fait GLISSER dans le verre (translateY en
// unités du viewBox) — l'intérieur est clippé, le niveau se lit tout seul
const bbBarre = el('bb-barre')
// la barre telle qu'elle est dessinée : on ne touche au DOM que si elle change
let bbBarreSig = ''
// le niveau AFFICHÉ court après le niveau réel : la réserve monte et descend
// à vue, jamais d'un coup — c'est là qu'est le plaisir
let bbAffiche = 0
const bbInviteEl = el('bb-invite')
let bbInviteSig = ''
const gaugeReserve = el('gauge-reserve')
let bbPresenteA = -1 // instant de la dernière présentation (début de tableau)
const hudBonbonne = el('hud-bonbonne')
const hudCondChip = el('hud-cond-chip') as HTMLButtonElement
const hudCond = el('hud-cond')
const hudCoque = el('hud-coque')
const hudCoqueChip = el('hud-coque-chip')
const hudVolume = el('hud-volume')
const gaugeFill = el('gauge-fill')
const gaugeThreshold = el('gauge-threshold')
const hudPerte = el('hud-perte')
const hudRosee = el('hud-rosee')
const hudDanger = el('hud-danger')
/** L'alarme en HTML (une icône peinte y entre), réécrite seulement quand elle
 *  CHANGE : elle se recalcule à chaque image, et un innerHTML rebâtit ses
 *  nœuds — l'icône clignoterait, et la région « assertive » se relirait. */
let alarmeHTML = ''
function ecritAlarme(html: string): void {
  if (html === alarmeHTML) return
  alarmeHTML = html
  hudDanger.innerHTML = html
}
const objArrow = el('obj-arrow')
const objArrowGlyph = objArrow.firstElementChild as HTMLElement
const objDist = el('obj-dist')
const homeVolume = el('home-volume')
const releveAccueil = el('accueil-releve')
// Le litrage de l'accueil SUIT l'échantillon : un point au bord du corps
// (en haut à droite), projeté par la caméra comme les étiquettes du monde.
// Le relevé d'avant était un tableau de six cases à côté de la cuve ; on
// lisait le chiffre, pas le corps. Dispersé ou hors champ : il se tait.
/** La place que le menu laisse à la cuve, en px CSS : au téléphone debout,
 *  la fenêtre du rail ; ailleurs, tout ce qui est à droite du verbe. */
function placeLibreAccueil(vw: number, vh: number): { left: number; top: number; right: number; bottom: number } {
  const fenetre = document.querySelector<HTMLElement>('#home .acc-fenetre')
  if (fenetre && fenetre.offsetHeight > 0) {
    const r = fenetre.getBoundingClientRect()
    return { left: 0, top: r.top, right: vw, bottom: r.bottom }
  }
  const verbe = startBtn.getBoundingClientRect()
  return { left: verbe.right > 0 ? verbe.right + 24 : 0, top: 0, right: vw, bottom: vh }
}
function placeReleveAccueil(): void {
  const z = camera.zoom
  const r = Math.max(10, sim.stats.rmsRadius * 1.35 * z)
  const ax = window.innerWidth / 2 + (sim.stats.centroidX - camera.x) * z + r * 0.72
  const ay = window.innerHeight / 2 - (sim.stats.centroidY - camera.y) * z - r * 0.72
  const dedans = !sim.dispersed && ax > 0 && ax < window.innerWidth - 120 && ay > 50 && ay < window.innerHeight
  releveAccueil.hidden = !dedans
  if (dedans) releveAccueil.style.transform = `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px)`
}
const recEssai = el('rec-essai')
const recRows = el('rec-rows')

// Le tableau d'honneur partagé (/api/records) : chargé au démarrage, mis à
// jour à chaque record publié. Hors ligne, les registres locaux suffisent.
let sharedBoard: SharedBoard | null = null
fetchSharedBoard().then((b) => {
  if (b) {
    sharedBoard = b
    renderRegistres()
  }
})

// Écran record de la fiche : DEUX colonnes par salle — 💧 VOLUME (le
// meilleur du protocole partagé prime sur le local) et ⏱ CHRONO (vos
// meilleurs temps, tenus en local). Le détenteur signe chaque record.
function renderRegistres(): void {
  recEssai.textContent = `ÉCHANTILLON Nº ${records.essaiNumber()}`
  const moi = records.operator()
  const signe = (name: string): string =>
    name
      ? `<i class="rec-qui${name === moi ? ' rec-moi' : ''}">${htmlSafe(name)}</i>`
      : ''
  // Le panneau est le CONDENSÉ de l'écran RECORDS : le palmarès partagé
  // (note, volume, chrono — rang 1 de chaque podium), seules les salles
  // qui ONT un palmarès s'affichent, bornées pour tenir SANS défilement.
  // Le détail (top 5, trophées) vit derrière le bouton RECORDS.
  const rows: string[] = []
  const tops = sharedBoard?.tops ?? {}
  let affichees = 0
  let cachees = 0
  for (const t of playedLevels()) {
    const top = tops[t.code]
    if (!top || top.note.length === 0) continue
    if (affichees >= 9) {
      cachees++
      continue
    }
    affichees++
    const n0 = top.note[0]
    const v0 = top.volume[0]
    const c0 = top.chrono[0]
    rows.push(
      `<div class="rec-row"><span class="rec-code">${t.code}</span><span class="rec-name">${t.name}</span>` +
        `<span class="rec-val rec-note"><b>${n0.note} pts</b> ${signe(n0.name)}</span>` +
        `<span class="rec-val rec-vol"><b>${fmtL(v0?.liters ?? 0)}</b> ${signe(v0?.name ?? '')}</span>` +
        `<span class="rec-val rec-chr"><b>${fmtTime(c0?.time ?? 0)}</b> ${signe(c0?.name ?? '')}</span></div>`,
    )
  }
  if (rows.length > 0) {
    rows.unshift(
      `<div class="rec-row rec-titres"><span class="rec-code"></span><span class="rec-name">SALLE</span>` +
        `<span class="rec-val rec-note">★ NOTE</span>` +
        `<span class="rec-val rec-vol">💧 VOLUME</span><span class="rec-val rec-chr">⏱ CHRONO</span></div>`,
    )
  } else {
    rows.push(
      '<div class="rec-hist">Le palmarès est à prendre : chaque collecte y inscrit sa note, son volume et son chrono.</div>',
    )
  }
  if (cachees > 0) {
    rows.push(
      `<div class="rec-hist">+ ${cachees} autre(s) salle(s) au palmarès — bouton RECORDS.</div>`,
    )
  }
  // le palmarès de LA VOIE : la ligne qui donne envie de redescendre
  {
    const palm = chargePalmaresVoie()
    if (palm.descentes > 0) {
      rows.push(
        `<div class="rec-hist">⑂ LA VOIE : ${palm.bouclees} bouclée(s) sur ${palm.descentes} descente(s) · profondeur record ${palm.profondeurRecord} · meilleur livré ${fmtL(palm.meilleurLivre)}</div>`,
      )
    }
  }
  const localExp = records.expedition()
  const sharedExp = sharedBoard?.expedition ?? null
  const exp =
    sharedExp &&
    (!localExp ||
      sharedExp.tableaux > localExp.tableaux ||
      (sharedExp.tableaux === localExp.tableaux &&
        (sharedExp.liters > localExp.liters ||
          (sharedExp.liters === localExp.liters &&
            sharedExp.time < localExp.time))))
      ? sharedExp
      : localExp
  if (exp) {
    rows.unshift(
      `<div class="rec-row rec-exp"><span class="rec-code">EXPÉDITION</span><span class="rec-name"></span>` +
        `<span class="rec-val" style="grid-column: span 2"><b>${exp.tableaux}/${playedLevels().length} salles</b> · 💧 ${fmtL(exp.liters)} · ⏱ ${fmtDuree(exp.time)} ${
          exp.name
            ? `<i class="rec-qui${exp.name === moi ? ' rec-moi' : ''}">${htmlSafe(exp.name)}</i>`
            : ''
        }</span></div>`,
    )
  }
  recRows.innerHTML = rows.join('')
}
renderRegistres()

// Le nom estampillé sur les records, façon borne d'arcade — et obligatoire :
// le protocole n'admet pas d'opérateur anonyme dans la cuve.
const recName = document.getElementById('rec-name') as HTMLInputElement
const recNeed = document.getElementById('rec-need') as HTMLDivElement
recName.value = records.operator()
recName.addEventListener('input', () => {
  if (recName.value.trim()) {
    recName.classList.remove('need')
    recNeed.hidden = true
  }
})
recName.addEventListener('change', () => {
  records.setOperator(recName.value)
  recName.value = records.operator()
  renderRegistres()
})

// La fiche s'ouvre EN HAUT, toujours : le navigateur restaure sinon le
// défilement de la visite précédente une demi-seconde après l'affichage —
// le titre devenait inaccessible sans remonter à la main (constaté).
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)
requestAnimationFrame(() => {
  window.scrollTo(0, 0)
  const homeEl = document.getElementById('home')
  if (homeEl) homeEl.scrollTop = 0
})

// ---- Voile de SIGNATURE (premier lancement) : le nom, et le geste qui
// éveille l'audio. Il couvre tout : aucun clic inopiné ne part vers la
// fiche ou la cuve tant qu'on n'a pas signé. La clé versionnée le montre
// UNE fois par version — y compris aux joueurs d'avant le voile.
{
  const sigEl = document.getElementById('signature') as HTMLDivElement
  const sigNom = document.getElementById('sig-nom') as HTMLInputElement
  const signer = (): void => {
    const nom = sigNom.value.trim()
    if (!nom) {
      sigNom.classList.remove('need')
      void sigNom.offsetWidth
      sigNom.classList.add('need')
      sigNom.focus()
      return
    }
    records.setOperator(nom)
    recName.value = records.operator()
    // le clic de signature EST le geste utilisateur : l'audio s'éveille là
    audio.resume()
    bande.eveiller()
    majInviteSon()
    renderRegistres()
    try {
      coffre.stockage.setItem('sujet21-signature-v1', '1')
    } catch {
      // sans gravité : le voile se remontrerait, simple re-clic
    }
    sigEl.hidden = true
  }
  document.getElementById('sig-valider')?.addEventListener('click', signer)
  sigNom.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') signer()
  })
  // les clics sur le voile ne traversent jamais (pas de fermeture au fond :
  // signer est le seul chemin — c'est un portail, pas un popup)
  sigEl.addEventListener('pointerdown', (e) => e.stopPropagation())
  // Le voile se montre au premier lancement — ET une fois aux joueurs qui
  // ont un nom d'AVANT le voile : ils re-signent (champ PRÉ-REMPLI, un
  // clic suffit) et le son s'éveille par la même occasion. La clé versionnée
  // garantit « une fois » ; la re-signature n'efface aucun record.
  const CLE_SIGNATURE = 'sujet21-signature-v1'
  if (!records.operator() || !coffre.stockage.getItem(CLE_SIGNATURE)) {
    sigNom.value = records.operator()
    sigEl.hidden = false
    // le focus attend une image : le champ existe et la fiche est posée —
    // pas de défilement parasite ni de clavier mobile ouvert sur du vide
    requestAnimationFrame(() => sigNom.focus({ preventScroll: true }))
  }
}

// La plongée exige un nom : on interpelle le champ au lieu d'ouvrir la cuve.
function requireName(): boolean {
  // le champ peut être rempli sans avoir encore perdu le focus (pas de change)
  if (recName.value.trim()) records.setOperator(recName.value)
  if (records.operator()) return false
  // sur mobile, les registres (et leur champ de nom) vivent derrière le
  // bouton RECORDS : on ouvre le voile pour montrer où signer
  if (recName.offsetParent === null) ouvrirRecs()
  recNeed.hidden = false
  recName.classList.remove('need')
  void recName.offsetWidth // relance l'animation de secousse
  recName.classList.add('need')
  recName.scrollIntoView({ block: 'center', behavior: 'smooth' })
  recName.focus({ preventScroll: true })
  return true
}
// Fiche d'essai : visible au chargement ; « échap » pour y revenir
// directement, ou l'entrée « fiche » du tiroir ≡.
// L'essai continue de dériver derrière la fiche — elle observe, elle ne fige pas.
const startBtn = document.getElementById('start') as HTMLButtonElement
// ---- Onboarding tactile : trois gestes, montrés une fois, au premier
// lancement sur écran tactile. Le voile intercepte les touchers (il couvre
// le canvas) et fige l'essai le temps de la lecture.
const onboardEl = document.getElementById('onboard') as HTMLDivElement
let obEtape = 0
// La prise en main se montre PARTOUT : cartes tactiles au doigt, cartes
// souris/clavier ailleurs — chaque mode a sa propre mémoire (on peut
// découvrir le jeu au bureau puis sur téléphone, chaque main a sa leçon).
const obTactile = (): boolean => window.matchMedia('(pointer: coarse)').matches
const obCle = (): string =>
  obTactile() ? 'projet21.onboard.v1' : 'projet21.onboard.pc.v1'
// L'ÉVEIL (la prise en main scénarisée) a sa propre clé — versionnée : en
// changer la version rejoue l'éveil à tout le monde. Déclarée ici car
// le chargement (plus bas) doit savoir s'il faut geler l'échantillon.
// v2 : l'éveil finalisé (bouton CONTINUER, dizaine d'impulsions, ralenti
// + fondus) se rejoue une fois pour tous — même les premiers testeurs.
const CLE_EVEIL = 'sujet21-eveil-v3' // v3 : l'accident du télescope — l'acte 0 se rejoue pour tous
function eveilJoue(): boolean {
  try {
    return !!coffre.stockage.getItem(CLE_EVEIL)
  } catch {
    return true // stockage muet : ne jamais enfermer le joueur
  }
}
// Cartes gestuelles MISES DE CÔTÉ : l'ÉVEIL les remplace au premier
// lancement. Le code et les cartes restent entiers au cas où — remettre
// ce drapeau à true les rendrait au premier plan.
const CARTES_GESTES: boolean = false
// LE TUTO ET LA NARRATION DU HUB, MIS DE CÔTÉ À LEUR TOUR (le concepteur,
// 22/11 : « désactive la narration du hub […] tuto désactivé par défaut »).
// Même règle que les cartes gestuelles : le code reste entier, un drapeau
// le rend.
//  · EVEIL_PAR_DEFAUT : l'ÉVEIL (cryostase, cartes, ralenti — la prise en
//    main scénarisée) ne se lance plus tout seul, ni à l'entrée au hub, ni à
//    la reprise, ni au premier essai. Le bouton « rejouer l'éveil » du
//    protocole le lance toujours : désactivé PAR DÉFAUT, pas supprimé.
//  · NARRATION_HUB : les moments du scénario joués au hub se taisent — en
//    arrivant (« premier lancement », « avant le hub ») comme en partant
//    (« lancement de la run », la cinématique du départ : « coupe aussi la
//    cinématique de départ », 22/11). L'ALERTE (la brèche de la cuve) suit
//    l'éveil : sans éveil, pas d'alerte. Les PANNES, elles, jouent : ailes
//    condamnées, stations à réparer — ce n'est pas de la narration, c'est
//    la progression.
const EVEIL_PAR_DEFAUT: boolean = false
const NARRATION_HUB: boolean = false
/** L'ACTE 0 EST-IL DERRIÈRE LE JOUEUR ? L'éveil joué, ou l'éveil qui ne se
 *  joue plus de lui-même. Sans la seconde branche, un nouveau venu restait
 *  avant l'acte 0 POUR TOUJOURS : la cuve des anciens hubs restait close, et
 *  le récit (fragments, fins) ne se livrait jamais — il attend l'acte 0. */
function acteZeroPasse(): boolean {
  return eveilJoue() || !EVEIL_PAR_DEFAUT
}
function majOnboard(): void {
  const etapes = Array.from(
    onboardEl.querySelectorAll<HTMLElement>('.ob-etape'),
  )
  etapes.forEach((e, i) => {
    e.hidden = i !== obEtape
  })
  const points = Array.from(
    onboardEl.querySelectorAll<HTMLElement>('.ob-points i'),
  )
  points.forEach((p, i) => p.classList.toggle('on', i === obEtape))
  const suite = onboardEl.querySelector<HTMLElement>('.ob-suite')
  if (suite) {
    const geste = obTactile() ? 'TOUCHER' : 'CLIQUER'
    suite.textContent =
      obEtape >= 4 ? `${geste} POUR PLONGER` : `${geste} POUR CONTINUER`
  }
}
function montrerOnboard(): void {
  if (!CARTES_GESTES) return
  if (localStorage.getItem(obCle())) return
  onboardEl.dataset.mode = obTactile() ? 'tactile' : 'pc'
  obEtape = 0
  majOnboard()
  onboardEl.hidden = false
  input.paused = true
  input.gelees = true // AUCUNE commande de jeu pendant la prise en main
}
function avanceOnboard(): void {
  obEtape++
  if (obEtape > 4) {
    onboardEl.hidden = true
    try {
      localStorage.setItem(obCle(), '1')
    } catch {
      // stockage refusé : l'onboarding se remontrera, sans gravité
    }
    input.paused = false
    input.gelees = false
  } else {
    majOnboard()
  }
}
onboardEl.addEventListener('pointerdown', (e) => {
  e.stopPropagation()
  e.preventDefault()
  avanceOnboard()
})

// Le verrou de rotation existe : « continuer en portrait » retire le voile
document.getElementById('tourner-quand-meme')?.addEventListener('click', () => {
  document.body.classList.add('portrait-ok')
})

// ---- Le voile RECORDS (mobile) : les registres se déplacent dedans ----
const recsEl = document.getElementById('recs') as HTMLDivElement
const recsBoite = recsEl.querySelector('.recs-boite') as HTMLDivElement
const recsBloc = document.querySelector('.home-records') as HTMLDivElement
const recsParent = recsBloc.parentElement as HTMLElement
function ouvrirRecs(): void {
  recsBoite.appendChild(recsBloc) // le bloc déménage dans le voile
  recsEl.hidden = false
}
function fermerRecs(): void {
  recsEl.hidden = true
  recsParent.appendChild(recsBloc) // et revient à sa place sur la fiche
}
recsEl.addEventListener('pointerdown', (e) => {
  if (e.target === recsEl) fermerRecs()
})

// ---- Le voile SALLES : charger n'importe quel tableau, à l'essai ----
// La liste se RECONSTRUIT à chaque changement de bibliothèque : les salles
// de l'éditeur (dans l'ordre fixé là-bas) s'affichent en tête quand la
// bibliothèque partagée en contient, au-dessus de l'expédition livrée.
const sallesEl = document.getElementById('salles') as HTMLDivElement
// Tri du voile : l'ordre de l'éditeur (défaut), ou l'un des trois chiffres
// du CODE ATELIER (« 111 » : phase · mécanique requise · difficulté). Les
// codes hors convention se rangent après, dans l'ordre de l'éditeur.
let sallesTri: 'editeur' | 'moment' | 'meca' | 'diff' = 'editeur'
// le MOMENT en un mot, pour les pastilles et la carte de couverture
const MOMENT_COURT: Record<CodeAtelier['moment'], string> = {
  1: 'DÉBUT',
  2: 'MILIEU',
  3: 'FIN',
}
// Filtres par les chiffres du code : null = tout montrer. Quand un filtre
// est actif, seuls les codes atelier peuvent répondre — les autres (livrés
// 21-A, HUB…) sont masqués, et la section le dit.
let sallesFiltreMeca: CodeAtelier['mecanique'] | null = null
let sallesFiltreDiff: number | null = null
let sallesCouvVisible = false
function renderSalles(): void {
  const liste = document.getElementById('salles-liste') as HTMLDivElement
  liste.innerHTML = ''
  const esc = (t: string): string =>
    t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const section = (titre: string): void => {
    const h = document.createElement('div')
    h.className = 'salles-sec'
    h.textContent = titre
    liste.appendChild(h)
  }
  const salle = (lv: LevelDef): void => {
    const b = document.createElement('button')
    b.type = 'button'
    const d = decodeCodeAtelier(lv.code)
    const chips = d
      ? `<span class="salle-chips"><i>${MOMENT_COURT[d.moment]}</i>` +
        `<i class="sc-m${d.mecanique}">${MECANIQUE_NOMS[d.mecanique].toUpperCase()}</i>` +
        `<i>DIFF ${d.difficulte}</i></span>`
      : ''
    b.innerHTML = `<b>${esc(lv.code)}</b><span class="salle-nom">${esc(lv.name)}</span>${chips}`
    b.addEventListener('click', () => {
      sallesEl.hidden = true
      startTest([lv])
    })
    liste.appendChild(b)
  }
  let enSequence = libraryLevels.filter((l) => !estCodeHub(l.code))
  const decodes = enSequence
    .map((lv) => decodeCodeAtelier(lv.code))
    .filter((d): d is CodeAtelier => d !== null)

  // ---- les FILTRES : mécanique et difficulté, bâtis sur ce qui existe ----
  const filtres = document.getElementById('salles-filtres') as HTMLDivElement
  if (decodes.length === 0) {
    filtres.innerHTML = ''
    sallesFiltreMeca = null
    sallesFiltreDiff = null
  } else {
    const mecas = [...new Set(decodes.map((d) => d.mecanique))].sort()
    const diffs = [...new Set(decodes.map((d) => d.difficulte))].sort(
      (a, b) => a - b,
    )
    const chip = (
      groupe: 'fm' | 'fd',
      valeur: number | null,
      texte: string,
      actif: boolean,
    ): string =>
      `<button type="button" data-${groupe}="${valeur ?? ''}"${actif ? ' class="actif"' : ''}>${texte}</button>`
    filtres.innerHTML =
      `<span>MÉCANIQUE</span>` +
      chip('fm', null, 'TOUT', sallesFiltreMeca === null) +
      mecas
        .map((m) =>
          chip(
            'fm',
            m,
            MECANIQUE_NOMS[m].toUpperCase(),
            sallesFiltreMeca === m,
          ),
        )
        .join('') +
      `<span style="margin-left:8px">DIFFICULTÉ</span>` +
      chip('fd', null, 'TOUT', sallesFiltreDiff === null) +
      diffs
        .map((d) => chip('fd', d, String(d), sallesFiltreDiff === d))
        .join('')
    for (const b of Array.from(filtres.querySelectorAll('button'))) {
      b.addEventListener('click', () => {
        if (b.dataset.fm !== undefined) {
          sallesFiltreMeca =
            b.dataset.fm === ''
              ? null
              : (Number(b.dataset.fm) as CodeAtelier['mecanique'])
        } else {
          sallesFiltreDiff = b.dataset.fd === '' ? null : Number(b.dataset.fd)
        }
        renderSalles()
      })
    }
  }

  // ---- la CARTE DE COUVERTURE : salles par case phase × difficulté ----
  const couv = document.getElementById('salles-couv') as HTMLDivElement
  couv.hidden = !sallesCouvVisible
  document
    .getElementById('salles-couv-btn')
    ?.classList.toggle('actif', sallesCouvVisible)
  if (sallesCouvVisible) {
    if (decodes.length === 0) {
      couv.innerHTML =
        '<p class="couv-note">Aucune salle au code atelier (« 111 ») dans la bibliothèque : rien à cartographier.</p>'
    } else {
      const pMin = Math.min(...decodes.map((d) => d.moment))
      const pMax = Math.max(...decodes.map((d) => d.moment))
      const dMin = Math.min(...decodes.map((d) => d.difficulte))
      const dMax = Math.max(...decodes.map((d) => d.difficulte))
      let html = '<table><tr><th></th>'
      for (let df = dMin; df <= dMax; df++) html += `<th>DIFF ${df}</th>`
      html += '</tr>'
      for (let p = pMin; p <= pMax; p++) {
        html += `<tr><th>${MOMENT_COURT[p as CodeAtelier['moment']]}</th>`
        for (let df = dMin; df <= dMax; df++) {
          const dedans = enSequence
            .map((lv) => ({ lv, d: decodeCodeAtelier(lv.code) }))
            .filter(
              (x): x is { lv: LevelDef; d: CodeAtelier } =>
                x.d !== null && x.d.moment === p && x.d.difficulte === df,
            )
          if (dedans.length === 0) {
            html += '<td class="vide">—</td>'
            continue
          }
          const noms = dedans.map(
            (x) =>
              `${x.lv.code} ${x.lv.name} (${MECANIQUE_NOMS[x.d.mecanique]})`,
          )
          // un point par MÉCANIQUE présente dans la case, couleur des chips
          const mecas = [...new Set(dedans.map((x) => x.d.mecanique))].sort()
          const points = mecas
            .map((m) => `<i class="cm-${m}" title="${MECANIQUE_NOMS[m]}"></i>`)
            .join('')
          html += `<td class="plein" title="${esc(noms.join('\n'))}">${dedans.length}<span class="couv-mecas">${points}</span></td>`
        }
        html += '</tr>'
      }
      html +=
        '</table><p class="couv-note">Chaque case compte les salles de la bibliothèque — les « — » sont les trous à combler. Les points donnent les mécaniques présentes (gris aucune · bleu glace · ambre vapeur · violet toutes) ; survolez une case pour lire les noms.</p>'
      couv.innerHTML = html
    }
  }

  // ---- le TRI, puis le FILTRE, puis la liste ----
  if (sallesTri !== 'editeur') {
    const rang = (d: CodeAtelier): number =>
      sallesTri === 'moment'
        ? d.moment
        : sallesTri === 'meca'
          ? d.mecanique
          : d.difficulte
    // tri STABLE : à égalité, l'ordre de l'éditeur tient ; le chiffre choisi
    // prime, les deux autres départagent (phase, puis mécanique, puis diff)
    enSequence = [...enSequence].sort((a, b) => {
      const da = decodeCodeAtelier(a.code)
      const db = decodeCodeAtelier(b.code)
      if (!da && !db) return 0
      if (!da) return 1
      if (!db) return -1
      return (
        rang(da) - rang(db) ||
        da.moment - db.moment ||
        da.mecanique - db.mecanique ||
        da.difficulte - db.difficulte
      )
    })
  }
  const filtreActif = sallesFiltreMeca !== null || sallesFiltreDiff !== null
  if (filtreActif) {
    enSequence = enSequence.filter((lv) => {
      const d = decodeCodeAtelier(lv.code)
      if (!d) return false
      if (sallesFiltreMeca !== null && d.mecanique !== sallesFiltreMeca)
        return false
      if (sallesFiltreDiff !== null && d.difficulte !== sallesFiltreDiff)
        return false
      return true
    })
    section(
      enSequence.length > 0
        ? 'BIBLIOTHÈQUE DU LABO — filtrée par le code atelier (les codes hors convention sont masqués)'
        : 'Aucune salle ne répond à ce filtre — TOUT le retire.',
    )
    for (const lv of enSequence) salle(lv)
    return
  }
  if (enSequence.length > 0) {
    section(
      sallesTri === 'editeur'
        ? 'BIBLIOTHÈQUE DU LABO — en tête de séquence, dans l’ordre de l’éditeur'
        : 'BIBLIOTHÈQUE DU LABO — triée par le code atelier',
    )
    for (const lv of enSequence) salle(lv)
    section('EXPÉDITION LIVRÉE — elle s’enchaîne à la suite')
  }
  for (const lv of [...TABLEAUX_ECOLE, ...TABLEAUX, TABLEAU_1BIS]) salle(lv)
  // LE BUTIN DE LA VOIE : les salles générées élues pendant les descentes
  // semi-procédurales — retenues sur ce poste, rejouables, publiables
  const butin = chargeButin()
  if (butin.length > 0) {
    section(
      'LE BUTIN DE LA VOIE — les salles générées élues en descente (ce poste)',
    )
    for (const e of butin) {
      const ligne = document.createElement('div')
      ligne.className = 'salle-butin'
      const dg = /^G-(\d)(\d)(\d)-/.exec(e.level.code)
      const chips = dg
        ? `<span class="salle-chips"><i>${MOMENT_COURT[Number(dg[1]) as CodeAtelier['moment']]}</i>` +
          `<i class="sc-m${dg[2]}">${MECANIQUE_NOMS[Number(dg[2]) as CodeAtelier['mecanique']].toUpperCase()}</i>` +
          `<i>DIFF ${dg[3]}</i></span>`
        : ''
      const dt = new Date(e.eluAt)
      const quand = Number.isNaN(dt.getTime())
        ? ''
        : `élue le ${dt.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })} à ${dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
      const b = document.createElement('button')
      b.type = 'button'
      b.title = 'Rejouer cette salle générée (essai)'
      b.innerHTML =
        `<b>${esc(e.level.code)}</b><span class="salle-nom">${esc(e.level.name)}</span>` +
        `<small class="salle-butin-date">${quand}</small>${chips}`
      b.addEventListener('click', () => {
        sallesEl.hidden = true
        startTest([structuredClone(e.level)])
      })
      const pub = document.createElement('button')
      pub.type = 'button'
      pub.className = 'salle-butin-act'
      pub.textContent = e.publie ? '✓ PUBLIÉE' : '⇪ PUBLIER'
      pub.disabled = !!e.publie
      pub.title =
        'Publier cette salle dans la BIBLIOTHÈQUE PARTAGÉE (en fin de séquence) — elle apparaîtra dans la planche et l’éditeur, réordonnable comme les autres'
      pub.addEventListener('click', () => {
        pub.disabled = true
        pub.textContent = '…'
        void saveLevel(
          structuredClone(e.level),
          '',
          records.operator() || 'anonyme',
        ).then((saved) => {
          if (saved) {
            const maj = chargeButin()
            const mienne = maj.find((x) => x.level.code === e.level.code)
            if (mienne) mienne.publie = true
            sauveButin(maj)
            plancheSync(saved.levels) // bibliothèque, planche, salles : tout suit
          } else {
            pub.disabled = false
            pub.textContent = 'INJOIGNABLE — RÉESSAYER'
          }
        })
      })
      const sup = document.createElement('button')
      sup.type = 'button'
      sup.className = 'salle-butin-act'
      sup.textContent = '✕'
      sup.title = 'Retirer du butin (la salle reste regénérable par son code)'
      sup.addEventListener('click', () => {
        sauveButin(chargeButin().filter((x) => x.level.code !== e.level.code))
        renderSalles()
      })
      ligne.append(b, pub, sup)
      liste.appendChild(ligne)
    }
  }
  // LE CABINET LOGIQUE : les mécanismes détournés en algèbre booléenne —
  // des démonstrations à l'essai, volontairement hors expédition et hors
  // accueil (l'écran SALLES est déjà l'antichambre du concepteur)
  section(
    'LE CABINET LOGIQUE — pastilles et portes en algèbre booléenne (démonstration)',
  )
  for (const lv of CIRCUITS) salle(lv)
}
renderSalles()
{
  const boutons = Array.from(
    document.querySelectorAll<HTMLButtonElement>(
      '#salles-outils button[data-tri]',
    ),
  )
  for (const btn of boutons) {
    btn.addEventListener('click', () => {
      sallesTri = (btn.dataset.tri as typeof sallesTri) ?? 'editeur'
      for (const b of boutons) b.classList.toggle('actif', b === btn)
      renderSalles()
    })
  }
  document.getElementById('salles-couv-btn')?.addEventListener('click', () => {
    sallesCouvVisible = !sallesCouvVisible
    renderSalles()
  })
}
// ---- Le voile NOTES DE VERSION : le journal du chantier, sorti du banc ----
// Chaque entrée peut porter une illustration (champ figure) et affiche la
// version qu'elle a inaugurée ; le bouton TÉLÉCHARGER exporte tout le
// journal en Markdown, hors ligne compris.
const livraisonsEl = document.getElementById('livraisons') as HTMLDivElement
{
  // la version, affichée partout depuis la même source : au coin de
  // l'accueil (en petit) et dans l'en-tête du voile
  const versionJeu = document.getElementById('version-jeu')
  if (versionJeu) versionJeu.textContent = `v${VERSION}`

  // ---- MODE CONCEPTEUR : deux accueils dans le même jeu ----
  // L'accueil PUBLIC ne montre que l'essentiel (jouer, records, codex,
  // commandes, paramètres) ; le mode concepteur rallume les outils
  // (éditeur, montage, salles, pupitre…). Il se gagne par ?dev dans l'URL,
  // ou par 7 TOUCHERS sur le numéro de version — Steam Deck et mobile
  // n'ont pas de barre d'adresse sous la main. ?dev=0 le rend.
  const CLE_CONCEPTEUR = 'projet21.concepteur.v1'
  const concepteurActif = (): boolean => {
    try {
      return localStorage.getItem(CLE_CONCEPTEUR) === '1'
    } catch {
      return false
    }
  }
  const poseConcepteur = (on: boolean): void => {
    try {
      if (on) localStorage.setItem(CLE_CONCEPTEUR, '1')
      else localStorage.removeItem(CLE_CONCEPTEUR)
    } catch {
      // stockage refusé : le mode ne tiendra que la session — sans gravité
    }
    document.body.classList.toggle('concepteur', on)
    poseConcepteurRecompenses(on)
    poseConcepteurTextes(on)
  }
  {
    const q = new URLSearchParams(location.search)
    if (q.get('dev') === '0') poseConcepteur(false)
    else if (q.has('dev')) poseConcepteur(true)
    else {
      document.body.classList.toggle('concepteur', concepteurActif())
      poseConcepteurRecompenses(concepteurActif())
      poseConcepteurTextes(concepteurActif())
    }
  }
  let tapsVersion = 0
  let dernierTapVersion = 0
  versionJeu?.addEventListener('pointerdown', () => {
    const t = performance.now()
    if (t - dernierTapVersion > 1600) tapsVersion = 0
    dernierTapVersion = t
    tapsVersion++
    if (tapsVersion < 7) return
    tapsVersion = 0
    const on = !concepteurActif()
    poseConcepteur(on)
    const avant = versionJeu.textContent
    versionJeu.textContent = on
      ? 'MODE CONCEPTEUR ACTIVÉ'
      : 'ACCUEIL PUBLIC RÉTABLI'
    window.setTimeout(() => {
      versionJeu.textContent = avant
    }, 2200)
  })
  const livVersion = document.getElementById('liv-version')
  if (livVersion) livVersion.textContent = `le jeu est en v${VERSION}`
  const corps = document.getElementById('livraisons-corps') as HTMLDivElement
  let rendu = false
  // Le journal n'est plus dans le paquet : il arrive à la PREMIÈRE
  // ouverture de l'écran. Le voile s'affiche tout de suite, la liste se
  // remplit un instant après — sur un écran que l'on vient d'ouvrir, cela
  // ne se voit pas ; dans le paquet de tous les joueurs, cela se voyait.
  const renderLivraisons = async (): Promise<void> => {
    if (rendu) return
    rendu = true
    const DELIVERIES = await litLivraisons()
    const esc = (t: string): string => t.replace(/</g, '&lt;')
    // L'ESSENTIEL — le récap éclair des dernières 24 h : une ligne par
    // livraison (heure + titre), pour embrasser la journée avant le détail
    const litDate = (d: string): number => {
      const m = /^(\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d)$/.exec(d.trim())
      if (!m) return NaN
      return new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]).getTime()
    }
    const aujourdhui = new Date()
    const jourDe = (t: number): string =>
      new Date(t).getDate() === aujourdhui.getDate() ? '' : 'hier '
    const fraiches = DELIVERIES.map((d) => ({ d, t: litDate(d.date) })).filter(
      (x) => Number.isFinite(x.t) && Date.now() - x.t < 24 * 3600_000,
    )
    const recap =
      fraiches.length >= 2
        ? `<div class="liv-recap"><h3>L’ESSENTIEL — DERNIÈRES 24 H (${fraiches.length} livraisons)</h3>` +
          fraiches
            .map(
              (x) =>
                `<div class="liv-r"><time>${jourDe(x.t)}${x.d.date.slice(11)}</time><span>${esc(x.d.title)}</span></div>`,
            )
            .join('') +
          `</div>`
        : ''
    corps.innerHTML =
      recap +
      DELIVERIES.map(
        (d, i) =>
          `<div class="liv-e"><h3>${esc(d.title)}</h3>` +
          `<time>v${versionDe(i)} · ${esc(d.date)}</time>` +
          (d.figure ? `<img src="${d.figure}" alt="" loading="lazy" />` : '') +
          `<ul>${d.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>`,
      ).join('')
  }
  document.getElementById('home-livraisons')?.addEventListener('click', () => {
    void renderLivraisons()
    livraisonsEl.hidden = false
  })
  document
    .getElementById('livraisons-fermer')
    ?.addEventListener('click', () => {
      livraisonsEl.hidden = true
    })
  livraisonsEl.addEventListener('pointerdown', (e) => {
    if (e.target === livraisonsEl) livraisonsEl.hidden = true
  })
  document.getElementById('livraisons-dl')?.addEventListener('click', () => {
    void (async () => {
    const DELIVERIES = await litLivraisons()
    const md =
      `# Sujet 21 — notes de version (v${VERSION})\n\n` +
      DELIVERIES.map(
        (d, i) =>
          `## v${versionDe(i)} — ${d.date} — ${d.title}\n\n${d.notes.map((n) => `- ${n}`).join('\n')}\n`,
      ).join('\n')
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'sujet21-notes-de-version.md'
    a.click()
    URL.revokeObjectURL(url)
    })()
  })
}

// ---- Compteur de FPS permanent (réglage du voile PARAMÈTRES) ----
const fpsCoin = document.getElementById('fps-coin') as HTMLDivElement
let fpsAffiche = localStorage.getItem('sujet21-fps-aff') === '1'
fpsCoin.hidden = !fpsAffiche
let fpsCoinTimer = 0
function majFpsCoin(dtReal: number): void {
  if (!fpsAffiche) return
  fpsCoinTimer += dtReal
  if (fpsCoinTimer < 0.25) return
  fpsCoinTimer = 0
  fpsCoin.textContent = `${Math.round(fpsSmoothed)} im/s`
}

// ---- Trophées du protocole : succès internes, prêts pour Steam ----
// Les déblocages passent par un toast (la petite fanfare) ; la page vit
// dans le voile RECORDS. Détection par échantillonnage léger (4 Hz).
const trophees = new Trophees(coffre.stockage)

// ---- LES FANTÔMES (game/fantome.ts) : la trace du corps, rejouée -----------
// À chaque salle, la course s'enregistre (dix échantillons par seconde de
// temps simulé) ; au sas, si un record tombe, sa trace prend la place de
// l'ancienne — VOLUME et CHRONO, chacun sa silhouette. Les fantômes de la
// salle se relisent à l'entrée et se dessinent sur le canvas d'effets, au
// temps simulé du tableau : la pause les fige, le time warp les presse.
// Rangés dans l'emplacement de sauvegarde, donc dans le fichier que le
// Steam Cloud synchronise.
const fantomes = new Fantomes(coffre.stockage)
let fantomeRec: EnregistreurFantome | null = null
let fantomesLus: { cat: CategorieFantome; lecteur: LecteurFantome; partage?: boolean }[] = []
// chaque armement a son jeton : la réponse du palmarès d'une salle quittée
// entre-temps ne se pose pas dans la suivante
let fantomesJeton = 0
// le réglage de l'appareil : voir ou non les fantômes (PARAMÈTRES)
let fantomesVisibles = localStorage.getItem('sujet21-fantomes') !== 'off'
// TOUS : les miens et ceux du palmarès partagé ; LES MIENS : sans le palmarès
let fantomesPartagesVoulus = localStorage.getItem('sujet21-fantomes') !== 'miens'
// la direction de poussée du pas en cours (null : le joueur n'éjecte pas)
let pousseeFantome: number | null = null
// ce qui vient d'être dessiné (position écran, rayon) : lu par la sonde de test
let fantomesDessines: { cat: CategorieFantome; sx: number; sy: number; r: number }[] = []
function armeFantomes(): void {
  // le jeton monte à CHAQUE armement, sorties anticipées comprises : la
  // réponse du palmarès d'une salle quittée ne se pose ni au hub ni à l'essai
  fantomesJeton++
  fantomeRec = null
  fantomesLus = []
  fantomesFx = []
  fantomesEtat = []
  fantomesT = 0
  if (hudFantome) hudFantome.textContent = ''
  // le REJEU : une seule course, à regarder — et rien à enregistrer
  if (rejeu) {
    fantomesLus = [{ cat: rejeu.cat, lecteur: rejeu.lecteur }]
    return
  }
  // ni le hub ni l'essai d'éditeur ne consignent de record : pas de fantôme
  if (testLevel || auHub) return
  fantomeRec = new EnregistreurFantome()
  const f = fantomes.pour(level.code)
  if (f.volume) fantomesLus.push({ cat: 'volume', lecteur: new LecteurFantome(f.volume) })
  // la même course détient les deux records : une seule silhouette
  const meme = f.volume && f.chrono && f.volume.donnees === f.chrono.donnees
  if (f.chrono && !meme) fantomesLus.push({ cat: 'chrono', lecteur: new LecteurFantome(f.chrono) })
  // LE PALMARÈS : la course du détenteur de chaque record partagé, quand
  // ce n'est pas déjà l'une des miennes — elle arrive après l'entrée, le
  // temps d'une lecture, et seulement si l'on est toujours dans cette salle
  if (!fantomesPartagesVoulus || !fantomesVisibles) return
  const jeton = fantomesJeton
  const code = level.code
  void fetchFantomesPartages(code).then((p) => {
    if (!p || jeton !== fantomesJeton || rejeu) return
    const dejaLa = new Set(fantomesLus.map((l) => l.lecteur.def.donnees))
    for (const cat of ['volume', 'chrono'] as const) {
      const d = p[cat]
      if (!d || dejaLa.has(d.donnees)) continue
      dejaLa.add(d.donnees)
      fantomesLus.push({ cat, lecteur: new LecteurFantome(d), partage: true })
    }
  })
}
/** Au pas de simulation : un échantillon par cran de cadence, pas plus —
 *  le parcours des particules n'a lieu que dix fois par seconde simulée. */
function echantillonneFantome(): void {
  if (!fantomeRec || sim.dispersed || !fantomeRec.aBesoin(run.tableauTime)) return
  sim.updatePlayerStats()
  let gel = 0
  let gaz = 0
  for (let i = 0; i < sim.count; i++) {
    if (sim.kind[i] !== KIND_PLAYER) continue
    if (sim.frozen[i] === 1) gel++
    else if (sim.gaseous[i] === 1) gaz++
  }
  const n = sim.playerCount
  const etat =
    n > 0 && gel * 2 >= n ? ETAT_GLACE : n > 0 && gaz * 2 >= n ? ETAT_VAPEUR : ETAT_EAU
  const cx = sim.stats.centroidX
  const cy = sim.stats.centroidY
  fantomeRec.note(run.tableauTime, {
    x: cx,
    y: cy,
    r: sim.stats.rmsRadius,
    cl: sim.liters() * 100,
    etat,
    poussee: pousseeFantome,
    // la FORME : l'étendue du corps dans seize secteurs — dix fois par seconde simulée
    profil: profilDe(cx, cy, sim.posX, sim.posY, (i) => sim.kind[i] === KIND_PLAYER, sim.count),
  })
}
// Sonde de test : suivre les fantômes depuis la console (comme __sim, __eveil)
;(window as unknown as { __fantomes: unknown }).__fantomes = {
  rangement: fantomes,
  Enregistreur: EnregistreurFantome,
  rec: () => fantomeRec,
  lus: () => fantomesLus,
  code: () => level.code,
  dessines: () => fantomesDessines,
  montre: (v: boolean) => {
    fantomesVisibles = v
  },
}
const tropheeToast = document.getElementById('trophee-toast') as HTMLDivElement
// LE GENRE D'UNE RÉCOMPENSE : six natures partageaient un seul bandeau
// gris — trophée, fiche de codex, éclat de mémoire, fiole, achat. Le genre
// leur donne une couleur et un cartouche, pour qu'on sache d'un coup d'œil
// ce qu'on vient de gagner. Il se DÉDUIT de l'étiquette déjà passée : aucun
// appelant n'a à changer, chacun pourra le préciser ensuite.
type ToastGenre = 'trophee' | 'codex' | 'eclat' | 'fiole' | 'achat'
const toastFile: {
  nom: string
  icone: string
  sur?: string
  fiche?: string
  genre?: ToastGenre
  // l'article du méta, quand il y en a un : son icône vient alors de LA
  // PLANCHE (la même sur toutes les machines), pas d'un emoji système
  article?: string
  // le trophée, quand c'en est un : sa case de la planche des trophées
  trophee?: string
}[] = []
function toastGenre(t: {
  sur?: string
  fiche?: string
  genre?: ToastGenre
}): ToastGenre {
  if (t.genre) return t.genre
  if (t.fiche) return 'codex'
  const sur = (t.sur ?? '').toUpperCase()
  if (sur.includes('CODEX')) return 'codex'
  if (sur.includes('ÉCLAT')) return 'eclat'
  if (sur.includes('FIOLE')) return 'fiole'
  if (sur.includes('ÉCONOMAT') || sur.includes('COMPTOIR')) return 'achat'
  return 'trophee'
}
const TOAST_TEINTE: Record<ToastGenre, string> = {
  trophee: '#ffd977',
  codex: '#63b7e6',
  eclat: '#c99aff',
  fiole: '#6dffb8',
  achat: '#8fd8c8',
}
// La durée d'un toast se compte en TEMPS RÉEL, pas en temps de rendu : la
// barre de vie qui se vide est une animation CSS (horloge du navigateur),
// et le toast doit disparaître AVEC elle. Le delta est plafonné à une
// demi-seconde pour qu'un onglet caché ne consomme pas la file d'un coup.
let toastTimer = 0
let toastHorloge = 0
trophees.onDebloque = (t) => {
  toastFile.push({ nom: `${t.nom} · +10 mémoire`, icone: t.icone, trophee: t.id })
  audio.collect()
  // chaque trophée grave sa mémoire — une seule fois, l'amont le garantit
  gagneMemoireRun(10)
}
// Le CODEX partage la fanfare des trophées : même toast, autre étiquette —
// et sa page (fiche d'essai, bouton CODEX) se remplit au fil des découvertes
const codex = new Codex(coffre.stockage)
// LES RÉGLAGES DU CODEX (mémoire à la découverte, rareté, vidéo envoyée) :
// le magasin partagé les donne, le code porte les défauts — hors-ligne,
// chaque fiche vaut dix de mémoire et sa vidéo est celle du dossier
let reglagesCodex: ReglagesCodex = {}
void fetchReglagesCodex().then((r) => {
  if (!r) return
  reglagesCodex = r
  renderCodexVoile()
})
// LE JOURNAL (récit, fins, seuils) : celui publié par le concepteur, s'il y
// en a un — le livré joue en attendant, et hors-ligne
void fetchJournal().then((p) => {
  if (!p?.journal) return
  poseJournal(p.journal)
  renderCodexVoile()
})
codex.onDecouverte = (d) => {
  // chaque fiche grave sa mémoire — le montant est réglé par le concepteur,
  // fiche par fiche ; une seule fois, Codex.marque le garantit
  const gain = reglageDe(reglagesCodex, d.id).memoire
  gagneMemoireRun(gain)
  toastFile.push({
    nom: gain > 0 ? `${codexLu(d).titre} · +${gain} mémoire` : codexLu(d).titre,
    icone: d.icone,
    sur: 'CODEX — NOUVELLE FICHE',
    fiche: d.id,
  })
  audio.collect()
  renderCodexVoile()
}
function majToast(): void {
  const now = performance.now()
  const dt = toastHorloge > 0 ? Math.min((now - toastHorloge) / 1000, 0.5) : 0
  toastHorloge = now
  if (toastTimer > 0) {
    toastTimer -= dt
    if (toastTimer <= 0) {
      tropheeToast.classList.remove('visible')
      document.body.classList.remove('toast-on')
    }
    return
  }
  const t = toastFile.shift()
  if (!t) return
  // une fiche codex se VISITE : le toast devient un bouton — clic, toucher,
  // ou SELECT à la manette — et le codex s'ouvre, défilé sur la fiche neuve
  const voir = t.fiche
    ? `<em class="tt-voir">${manette.connectee ? 'SELECT · VOIR LA FICHE' : 'VOIR LA FICHE'}</em>`
    : ''
  const genre = toastGenre(t)
  const duree = t.fiche ? 5.2 : 3.8
  tropheeToast.style.setProperty('--tt', TOAST_TEINTE[genre])
  tropheeToast.style.setProperty('--dur', `${duree}s`)
  tropheeToast.dataset.genre = genre
  // un trophée et un article passent par leur planche (la mémoire d'un
  // éclat, l'échantillon de secours : le dessin de la cérémonie), l'emoji
  // en repli ; une fiche ou une fiole n'ont pas de dessin rendu et gardent
  // leur glyphe
  const glyphe = t.trophee
    ? iconeTropheeHTML(t.trophee, t.icone)
    : t.article ? iconeMetaHTML(t.article, t.icone) : `<i>${t.icone}</i>`
  tropheeToast.innerHTML =
    `<span class="tt-cartouche">${glyphe}</span>` +
    `<span class="tt-corps"><b>${t.sur ?? 'TROPHÉE DÉBLOQUÉ'}</b>` +
    `<span class="tt-nom">${htmlSafe(t.nom)}</span>${voir}</span>` +
    `<span class="tt-vie"></span>`
  if (t.fiche) tropheeToast.dataset.fiche = t.fiche
  else delete tropheeToast.dataset.fiche
  tropheeToast.classList.toggle('cliquable', Boolean(t.fiche))
  // relancer l'entrée quand deux récompenses s'enchaînent : sans ce
  // redémarrage, la seconde hériterait de l'animation déjà consommée
  tropheeToast.classList.remove('visible')
  void tropheeToast.offsetWidth
  tropheeToast.classList.add('visible')
  // le panneau des instruments occupe le MÊME coin : il se décale sous le
  // toast le temps qu'il vive, au lieu de disparaître dessous
  document.documentElement.style.setProperty(
    '--toast-h',
    `${Math.round(tropheeToast.offsetHeight) + 10}px`,
  )
  document.body.classList.add('toast-on')
  toastTimer = duree
}
tropheeToast.addEventListener('click', () => {
  const fiche = tropheeToast.dataset.fiche
  if (!fiche || !tropheeToast.classList.contains('visible')) return
  tropheeToast.classList.remove('visible')
  document.body.classList.remove('toast-on')
  toastTimer = 0
  ouvreCodexSur(fiche)
})
// état de détection par salle — remis à zéro quand la salle change
let tropheeNiveauRef: unknown = null
let gelContinu = 0
let vuEau = -1
let vuGel = -1
let vuVapeur = -1
let tropheeEchant = 0
function updateTrophees(dtReal: number): void {
  majToast()
  if (tropheeNiveauRef !== level) {
    tropheeNiveauRef = level
    gelContinu = 0
    vuEau = -1
    vuGel = -1
    vuVapeur = -1
  }
  if (input.paused || run.ended || sim.dispersed) return
  tropheeEchant += dtReal
  if (tropheeEchant < 0.25) return
  const pas = tropheeEchant
  tropheeEchant = 0
  const n = sim.count
  if (n === 0) return
  let gels = 0
  let gaz = 0
  for (let i = 0; i < n; i++) {
    if (sim.frozen[i] === 1) gels++
    else if (sim.gaseous[i] === 1) gaz++
  }
  // « Palet parfait » : gelé en continu (≥ 80 % du corps) pendant 30 s
  if (gels / n >= 0.8) {
    gelContinu += pas
    if (gelContinu >= 30) trophees.debloque('palet-parfait')
  } else {
    gelContinu = 0
  }
  // « Trois états » : les trois régimes vus dans une fenêtre de 15 s
  if (gels / n >= 0.5) vuGel = elapsed
  else if (gaz / n >= 0.5) vuVapeur = elapsed
  else vuEau = elapsed
  if (vuEau >= 0 && vuGel >= 0 && vuVapeur >= 0) {
    if (elapsed - Math.min(vuEau, vuGel, vuVapeur) < 15)
      trophees.debloque('trois-etats')
  }
  // « Miroir vivant » : un faisceau réfléchi par le corps gelé
  if (!trophees.gagne('miroir-vivant')) {
    for (const vue of laserEtat.vues) {
      if ((vue.rebondsGlace ?? 0) > 0) {
        trophees.debloque('miroir-vivant')
        break
      }
    }
  }
  // « Recondensé » : cinq gouttes de rosée perlées sur cette salle
  if (sim.roseePerlee >= 5) trophees.debloque('recondense')

  // ---- CODEX : les découvertes de la salle, au même échantillonnage ----
  // Les combinaisons état × matériau viennent du solveur (contacts et
  // passages consignés au vol) ; les phénomènes se lisent ici.
  codex.litContacts(sim.codexContacts)
  if (sim.roseePerlee > 0) codex.marque('rosee')
  if (!codex.connu('laser-glace')) {
    for (const vue of laserEtat.vues) {
      if ((vue.rebondsGlace ?? 0) > 0) {
        codex.marque('laser-glace')
        break
      }
    }
  }
  if (!codex.connu('eponge')) {
    for (const sp of sim.sponges) {
      let bu = false
      for (let c = 0; c < sp.saturation.length; c++)
        if (sp.saturation[c] > 0) {
          bu = true
          break
        }
      if (bu) {
        codex.marque('eponge')
        break
      }
    }
  }
  const forceIci = zoneForceAt(level, sim.stats.centroidX, sim.stats.centroidY)
  if (forceIci === 'glace' && gels / n >= 0.5) codex.marque('zone-glace')
  if (forceIci === 'vapeur' && gaz / n >= 0.5) codex.marque('zone-vapeur')
}

// ---- Le voile RECORDS : le palmarès partagé, trois podiums par salle ----
// La NOTE (cL × 60 / (60 + s)) est calculée serveur ET client — même
// formule des deux côtés, l'affichage recalcule pour les vieux rapports.
const recordsEl = document.getElementById('records') as HTMLDivElement
const recordsCorps = document.getElementById('records-corps') as HTMLDivElement
function renderRecordsVoile(): void {
  recordsCorps.innerHTML = '<div class="rec-vide">Chargement du palmarès…</div>'
  // L'AVIS DES JOUEURS sur chaque salle arrive avec le palmarès (deux fetch
  // publics, aucune opération du magasin) ; hors ligne, il manque et rien
  // d'autre ne change
  void Promise.all([fetchSharedBoard(), fetchReglage('avis-salles')]).then(([board, avisPublies]) => {
    if (!board) {
      recordsCorps.innerHTML =
        '<div class="rec-vide">Palmarès injoignable (hors ligne ou serveur local).</div>' +
        blocFantomes() +
        '<div id="rec-fant-palmares"></div>'
      remplitPalmaresFantomes()
      return
    }
    const moi = records.operator()
    const esc = (t: string): string => t.replace(/</g, '&lt;')
    const podium = (
      titre: string,
      liste: { name: string; note: number; liters: number; time: number }[],
      fmt: (e: { note: number; liters: number; time: number }) => string,
      brut: (e: { note: number; liters: number; time: number }) => number,
      desc: boolean,
    ): string => {
      const meilleurs = liste.slice(0, 5)
      const medailles = ['①', '②', '③', '4.', '5.']
      let h = `<div class="rec-pod"><h4>${titre}</h4>`
      for (let i = 0; i < meilleurs.length; i++) {
        const e = meilleurs[i]
        h += `<div class="rec-ligne${e.name === moi ? ' moi' : ''}"><span class="rg">${medailles[i]}</span><span class="nm">${esc(e.name)}</span><span class="vl">${fmt(e)}</span></div>`
      }
      // l'aiguillon : l'écart de MA ligne au rang au-dessus
      const r = meilleurs.findIndex((e) => e.name === moi)
      if (r > 0) {
        const d = Math.abs(brut(meilleurs[r - 1]) - brut(meilleurs[r]))
        const unite =
          titre === 'CHRONO' ? 's' : titre === 'VOLUME' ? 'cL' : 'pts'
        const v =
          titre === 'VOLUME'
            ? Math.max(1, Math.round(d * 100))
            : Math.ceil(d * 10) / 10
        h += `<div class="rec-ecart">à ${v} ${unite} du rang ${r}${desc ? '' : ''}</div>`
      }
      return h + '</div>'
    }
    let html =
      '<div class="rec-salle">TROPHÉES DU PROTOCOLE</div><div class="tro-grille">'
    for (const t of TROPHEES) {
      const ok = trophees.gagne(t.id)
      const date = ok
        ? new Date(trophees.quand(t.id)).toLocaleDateString('fr-FR')
        : ''
      html += `<div class="tro-carte${ok ? '' : ' verrou'}">${iconeTropheeHTML(t.id, t.icone)}<div><b>${t.nom}</b><span>${t.desc}</span>${ok ? `<em>débloqué le ${date}</em>` : ''}</div></div>`
    }
    html += '</div>'
    html += blocFantomes()
    html += '<div id="rec-fant-palmares"></div>'
    const tops = board.tops ?? {}
    // mes avis pas encore publiés comptent déjà : on vient de les poser,
    // ne pas les retrouver ici ferait croire qu'ils sont perdus
    const avisSalles = superposeAttente(
      lisAvisSalles(avisPublies?.document ?? null),
      carnetAvis.attente,
      auteurAvis(records.operator()),
    )
    for (const lv of playedLevels()) {
      const t = tops[lv.code]
      const avis = ligneMoyenne(avisSalles, lv.code)
      html +=
        `<div class="rec-salle">${esc(lv.code)} — ${esc(lv.name)}` +
        (avis ? `<span class="rec-avis" title="l’avis des joueurs sur la salle, posé au bilan">AVIS ${avis}</span>` : '') +
        `</div>`
      if (!t || t.note.length === 0) {
        html +=
          '<div class="rec-vide">Aucune collecte enregistrée — le palmarès est à prendre.</div>'
        continue
      }
      html += '<div class="rec-grille">'
      html += podium(
        'NOTE',
        t.note,
        (e) => `${e.note} pts`,
        (e) => e.note,
        true,
      )
      html += podium(
        'VOLUME',
        t.volume,
        (e) => fmtL(e.liters),
        (e) => e.liters,
        true,
      )
      html += podium(
        'CHRONO',
        t.chrono,
        (e) => fmtDuree(e.time),
        (e) => e.time,
        false,
      )
      html += '</div>'
    }
    recordsCorps.innerHTML = html || '<div class="rec-vide">Aucune salle.</div>'
    remplitPalmaresFantomes()
  })
}
/** VOS FANTÔMES : une ligne par salle, un bouton par course — ▶ lance le rejeu. */
function blocFantomes(): string {
  const codes = fantomes.codes()
  if (codes.length === 0) return ''
  let h = '<div class="rec-salle">VOS FANTÔMES — rejouer une course</div><div class="rec-fantomes">'
  for (const code of codes) {
    const lv = levelParCode(code)
    const f = fantomes.pour(code)
    h += `<div class="rec-fant"><span class="code">${htmlSafe(code)}${lv ? ` — ${htmlSafe(lv.name)}` : ' — salle inconnue'}</span>`
    for (const cat of ['volume', 'chrono'] as const) {
      const d = f[cat]
      if (!d) continue
      h += `<button type="button" class="rec-rejouer" data-code="${htmlSafe(code)}" data-cat="${cat}"${lv ? '' : ' disabled'}>▶ ${cat === 'volume' ? 'VOLUME' : 'CHRONO'} · ${htmlSafe(d.nom || 'anonyme')} · ${fmtL(d.litres)} · ${fmtDuree(d.temps)}</button>`
    }
    h += '</div>'
  }
  return h + '</div>'
}
/** FANTÔMES DU PALMARÈS : la course du détenteur de chaque record partagé,
 *  à rejouer — l'index se lit en une fois, la trace au clic. */
function remplitPalmaresFantomes(): void {
  const hote = document.getElementById('rec-fant-palmares')
  if (!hote) return
  void fetchIndexFantomes().then((index) => {
    if (!index || hote !== document.getElementById('rec-fant-palmares')) return
    const codes = Object.keys(index)
    if (codes.length === 0) return
    let h = '<div class="rec-salle">FANTÔMES DU PALMARÈS — la course de chaque record partagé</div><div class="rec-fantomes">'
    for (const code of codes) {
      const lv = levelParCode(code)
      h += `<div class="rec-fant"><span class="code">${htmlSafe(code)}${lv ? ` — ${htmlSafe(lv.name)}` : ' — salle inconnue'}</span>`
      for (const cat of ['volume', 'chrono'] as const) {
        const m = index[code][cat]
        if (!m) continue
        h += `<button type="button" class="rec-rejouer" data-partage="1" data-code="${htmlSafe(code)}" data-cat="${cat}"${lv ? '' : ' disabled'}>▶ ${cat === 'volume' ? 'VOLUME' : 'CHRONO'} · ${htmlSafe(m.nom || 'anonyme')} · ${fmtL(m.litres)} · ${fmtDuree(m.temps)}</button>`
      }
      h += '</div>'
    }
    hote.innerHTML = h + '</div>'
  })
}
recordsCorps.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button.rec-rejouer')
  if (!b || b.disabled) return
  const code = b.dataset.code ?? ''
  const cat = (b.dataset.cat as CategorieFantome) ?? 'volume'
  if (b.dataset.partage) {
    // la trace du palmarès se lit au clic : elle pèse, on ne la lit pas pour rien
    b.disabled = true
    void fetchFantomesPartages(code).then((p) => {
      b.disabled = false
      const def = p?.[cat]
      if (def) lanceRejeu(code, cat, def)
    })
    return
  }
  lanceRejeu(code, cat)
})
document.getElementById('home-records')?.addEventListener('click', () => {
  recordsEl.hidden = false
  renderRecordsVoile()
})
document.getElementById('records-fermer')?.addEventListener('click', () => {
  recordsEl.hidden = true
})
recordsEl.addEventListener('pointerdown', (e) => {
  if (e.target === recordsEl) recordsEl.hidden = true
})

// ---- Le voile des MÉMOIRES : le cycle des états ------------------------
// Le diagramme (le croquis du concepteur) est posé en dur dans index.html :
// trois états en colonne, l'entité mystère, les liens en SVG. Ici on
// habille : chaque lien porte son statut — TISSÉ (le flux anime le trait),
// À TISSER (cliquer la bulle achète, si la mémoire suffit), MYSTÈRE.
const cycleEl = document.getElementById('cycle') as HTMLDivElement
const cycleEcran = document.getElementById('cycle-ecran') as HTMLDivElement
const cycleScene = document.getElementById('cycle-scene') as HTMLDivElement
const cycleRegListe = document.getElementById(
  'cycle-reg-liste',
) as HTMLDivElement
/** Le STATUT d'un lien : offert d'origine · tissé · à tisser, l'orbe en
 * poche · à tisser, l'orbe manque · mystère. Il pilote le trait, la plaque
 * ET la ligne du registre. Les deux premiers sont ACQUIS — même vert, même
 * lien qui coule : ce qui compte, c'est de l'avoir, pas de l'avoir payé.
 * Un VERROU narratif referme même un lien offert : il redevient à tisser.
 * DEPUIS LES ORBES (03/09), tisser ne coûte plus de mémoire : il faut
 * l'orbe de la transformation, acheté au marchand du hub ou trouvé en
 * cache — la mémoire se dépense là-bas, pas ici. */
function statutTransfo(
  t: (typeof TRANSFOS_CYCLE)[number],
  acquis: readonly string[],
  orbes: readonly string[],
  verrous: readonly string[],
): 'origine' | 'tenue' | 'payable' | 'verrou' | 'mystere' {
  if (t.etat === 'mystere') return 'mystere'
  if (!transfoTenue(t.id, acquis, verrous))
    return orbes.includes(t.id) ? 'payable' : 'verrou'
  return t.etat === 'acquis-depart' && !acquis.includes(t.id)
    ? 'origine'
    : 'tenue'
}
const CY_STATUTS = [
  'cy-origine',
  'cy-tenue',
  'cy-payable',
  'cy-verrou',
  'cy-mystere',
]
function renderCycleVoile(): void {
  const acquis = records.eveilAcquis()
  const verrous = records.verrousCycle()
  const orbes = records.orbes()
  const soldeEl = document.getElementById('cycle-solde-n')
  if (soldeEl) soldeEl.textContent = String(orbes.length)
  const memEl = document.getElementById('cycle-memoire')
  if (memEl)
    memEl.textContent = `mémoire ${records.memoire()} — les orbes s’achètent au marchand du hub, ou se trouvent en cache`
  let registre = ''
  for (const t of TRANSFOS_CYCLE) {
    const statut = statutTransfo(t, acquis, orbes, verrous)
    const sous =
      statut === 'mystere'
        ? '???'
        : statut === 'origine'
          ? 'ACQUISE D’ORIGINE'
          : statut === 'tenue'
            ? 'TISSÉE'
            : statut === 'payable'
              ? '▸ TISSER · ORBE EN POCHE'
              : `ORBE MANQUANT · ${t.cout} AU MARCHAND`
    const plaque = cycleScene.querySelector<HTMLElement>(
      `.cy-transfo[data-transfo="${t.id}"]`,
    )
    if (plaque) {
      plaque.classList.remove(...CY_STATUTS, 'cy-refus')
      plaque.classList.add(`cy-${statut}`)
      plaque.innerHTML = `<b>${t.nom}</b><span>${sous}</span>`
      plaque.title = t.desc
    }
    // le lien du schéma : trois couches (halo, corps, comètes) réglées par
    // le statut porté sur leur groupe
    cycleScene
      .querySelector<SVGGElement>(`.cy-lien[data-transfo="${t.id}"]`)
      ?.setAttribute('data-etat', statut)
    const de = ETATS_CYCLE[t.de].nom
    const vers = ETATS_CYCLE[t.vers].nom
    // la transformation a sa case sur la planche du cycle (source → cible) :
    // elle n'avait aucune icône, elle n'en montre toujours aucune tant que
    // la planche manque — la pastille vide ne prend pas de place
    const ico = estIconeCycle(t.id) ? iconeCycleHTML(t.id) : ''
    registre += `<button type="button" class="cy-reg cy-${statut}" data-transfo="${t.id}" title="${t.desc}">${ico}<span><b>${t.nom}</b><small>${de} → ${vers}</small></span><em>${sous}</em></button>`
  }
  cycleRegListe.innerHTML = registre
  cycleScene.classList.remove('cy-isole') // le registre est neuf : rien n'est survolé
}
// LE SURVOL ISOLE : approcher une plaque (ou sa ligne au registre) éteint
// tous les autres traits. C'est la réponse à « à quel lien appartient ce
// label ? » — la question ne se pose plus une seconde. Le focus clavier
// fait pareil : la manette et le Deck y ont droit aussi.
function survoleTransfo(id: string | null): void {
  cycleScene.classList.toggle('cy-isole', id !== null)
  for (const el of cycleEcran.querySelectorAll<HTMLElement>(
    '.cy-lien, .cy-transfo, .cy-reg',
  ))
    el.classList.toggle('cy-survol', id !== null && el.dataset.transfo === id)
}
const survolDepuis = (e: Event): void => {
  const c = (e.target as HTMLElement).closest(
    '.cy-transfo, .cy-reg',
  ) as HTMLElement | null
  survoleTransfo(c?.dataset.transfo ?? null)
}
cycleEcran.addEventListener('pointerover', survolDepuis)
cycleEcran.addEventListener('focusin', survolDepuis)
cycleEcran.addEventListener('pointerleave', () => survoleTransfo(null))

// Le tissage se fait des DEUX mains : la plaque du projecteur ou la ligne
// du registre — même lien, même geste. Un refus secoue ce qu'on a touché.
cycleEcran.addEventListener('click', (e) => {
  const cible = (e.target as HTMLElement).closest(
    '.cy-transfo, .cy-reg',
  ) as HTMLElement | null
  if (!cible) return
  const t = transfoCycle(cible.dataset.transfo ?? '')
  if (
    !t ||
    !transfoAchetable(t.id, records.eveilAcquis(), records.verrousCycle())
  )
    return
  if (!records.tisseAvecOrbe(t.id)) {
    // l'orbe manque : le registre le dit, la plaque proteste
    renderCycleVoile()
    const rendu = document.querySelector<HTMLElement>(
      `.cy-reg[data-transfo="${t.id}"]`,
    )
    const proteste = cible.isConnected ? cible : rendu
    if (proteste) {
      proteste.classList.remove('cy-refus')
      void proteste.offsetWidth // relance l'animation même en refus répété
      proteste.classList.add('cy-refus')
    }
    return
  }
  majMemoireUI()
  audio.collect()
  renderCycleVoile()
})
document.getElementById('home-cycle')?.addEventListener('click', () => {
  cycleEl.hidden = false
  renderCycleVoile()
})
document.getElementById('cycle-fermer')?.addEventListener('click', () => {
  cycleEl.hidden = true
})
// OUTIL CONCEPTEUR : tout détisser pour rejouer la progression du cycle.
// Les liens tissés s'effacent et la mémoire dépensée revient — les verrous
// narratifs, eux, ne bougent pas : ils appartiennent au scénario. Le
// bouton n'existe qu'en mode concepteur (CSS body.concepteur).
document.getElementById('cycle-reset')?.addEventListener('click', () => {
  records.reinitialiseCycle() // les orbes reviennent en poche
  majMemoireUI()
  renderCycleVoile()
  audio.collect()
})
cycleEl.addEventListener('pointerdown', (e) => {
  if (e.target === cycleEl) cycleEl.hidden = true
})

// ---- LE MARCHAND DU HUB : le Semblable du comptoir vend ce qui DURE ----
// Les ORBES d'essence de conscience (contre de la mémoire ; l'écran des
// mémoires les dépense), les AMÉLIORATIONS DURABLES (une fois pour toutes,
// à chaque descente), et les provisions du comptoir d'à côté. Le voile
// s'ouvre AU CONTACT de l'étal du comptoir, au hub — et depuis la régie
// en mode concepteur, pour le régler sans nager.
const marchandEl = document.getElementById('marchand') as HTMLDivElement
let marchandDedans = false
// L'ÉCRAN DU MARCHAND (game/ecranMarchand.ts) : la maquette « Marchand v2 »
// — il ne connaît ni les registres ni la caisse, il reçoit ce qu'il lit et
// remet l'achat ici, par ces crochets. La caisse reste celle d'avant : les
// registres pour les orbes et les améliorations, le comptoir (tenteAchatHub)
// pour les provisions — un seul chemin par article, quel que soit l'écran.
const ecranMarchand = new EcranMarchand(marchandEl, {
  registres: () => ({
    memoire: records.memoire(),
    orbes: records.orbes(),
    tissees: records.eveilAcquis(),
    verrous: records.verrousCycle(),
    ameliorations: records.ameliorations(),
    servies: [...achatsHub],
  }),
  achete: (a) => {
    if (a.rayon === 'provisions') {
      // le comptoir sonne, compte et fait le toast lui-même
      const base = articleComptoir(a.id)
      return !!base && tenteAchatHub({ ...base, plot: { minX: 0, minY: 0, maxX: 0, maxY: 0 } })
    }
    if (a.rayon === 'orbes') {
      if (!records.acheteOrbe(a.id, a.prix)) return false
      toastFile.push({ nom: a.nom, icone: '🔮', sur: 'LE MARCHAND' })
    } else {
      if (!records.acheteAmelioration(a.id, a.prix)) return false
      toastFile.push({ nom: `${a.nom} — ${a.detail}`, icone: a.icone, sur: 'LE MARCHAND' })
    }
    audio.collect()
    majMemoireUI()
    return true
  },
  fermer: () => ecranMarchand.close(),
  manette: () => manette.connectee,
})
function ouvreMarchand(): void {
  ecranMarchand.open()
}

// ---- Le voile FIOLES : la collection d'échantillons scellés ------------
// Deux logements ; cliquer une fiole possédée l'équipe ou la range — les
// effets sont passifs et valent pour toute la run.
const fiolesEl = document.getElementById('fioles') as HTMLDivElement
const fiolesCorps = document.getElementById('fioles-corps') as HTMLDivElement
function renderFiolesVoile(): void {
  const eq = records.fiolesEquipees()
  const titre = document.getElementById('fioles-titre')
  if (titre)
    titre.textContent = `LES FIOLES — ${records.fioles().length}/${FIOLES.length} trouvées · ${eq.length}/${FIOLES_SLOTS} équipées`
  let html = '<div class="cdx-grille">'
  for (const f of FIOLES) {
    if (records.possedeFiole(f.id)) {
      const equipee = eq.includes(f.id)
      html += `<div class="cdx-carte" data-fiole="${f.id}" style="cursor:pointer${equipee ? ';outline:2px solid #6dffb8' : ''}"><i>${f.icone}</i><div><b>${f.nom}${equipee ? ' · ÉQUIPÉE' : ''}</b><span>${f.desc}</span></div></div>`
    } else {
      html += `<div class="cdx-carte cdx-verrou"><i>?</i><div><b>FIOLE À TROUVER</b><span>${f.rare ? 'Elle dort dans une cachette profonde…' : 'Cachette profonde, ou le sac du Semblable…'}</span></div></div>`
    }
  }
  html += '</div>'
  fiolesCorps.innerHTML = html
}
fiolesCorps.addEventListener('click', (e) => {
  const carte = (e.target as HTMLElement).closest('[data-fiole]')
  if (!carte) return
  records.basculeFiole(carte.getAttribute('data-fiole') ?? '', FIOLES_SLOTS)
  renderFiolesVoile()
})
document.getElementById('home-fioles')?.addEventListener('click', () => {
  fiolesEl.hidden = false
  renderFiolesVoile()
})
document.getElementById('fioles-fermer')?.addEventListener('click', () => {
  fiolesEl.hidden = true
})
fiolesEl.addEventListener('pointerdown', (e) => {
  if (e.target === fiolesEl) fiolesEl.hidden = true
})

// ---- Le voile SAUVEGARDES : les trois emplacements du coffre ---------------
// Trois cartes, une par emplacement : le résumé lu sans ouvrir la partie
// (game/coffre.ts), l'actif marqué. JOUER écrit le pointeur et RECHARGE —
// tout l'état de ce fichier se construit à l'ouverture depuis l'emplacement
// actif, on ne le rebâtit pas à chaud. EFFACER se confirme en deux clics
// (comme la réinitialisation de l'opérateur). EXPORTER livre le document tel
// qu'écrit — le fichier que le Steam Cloud synchronisera — et IMPORTER le
// repose dans l'emplacement visé.
const sauvegardesEl = document.getElementById('sauvegardes') as HTMLDivElement
const svCorps = document.getElementById('sv-corps') as HTMLDivElement
const svFichier = document.getElementById('sv-fichier') as HTMLInputElement
let svEffaceArme: { n: number; t: number } | null = null
let svImportVers = 0
let svDit: { n: number; texte: string } | null = null
function fmtQuandCoffre(iso: string): string {
  const d = iso ? new Date(iso) : null
  if (!d || Number.isNaN(d.getTime())) return ''
  const p = (v: number): string => String(v).padStart(2, '0')
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`
}
function renderSauvegardesVoile(): void {
  const cartes = coffre.resumes().map((r) => {
    const actif = r.n === coffre.actif
    const arme = svEffaceArme?.n === r.n
    let corps: string
    if (r.vide) {
      corps = '<div class="sv-vide">Vide — une nouvelle partie commence ici.</div>'
    } else {
      corps =
        `<div class="sv-nom">${htmlSafe(r.operateur || 'SANS NOM')}</div>` +
        '<dl class="sv-releve">' +
        `<dt>ESSAIS</dt><dd>${r.essais}</dd>` +
        `<dt>MÉMOIRE</dt><dd>${r.memoire}</dd>` +
        `<dt>SALLES AU RECORD</dt><dd>${r.salles}</dd>` +
        `<dt>FIOLES</dt><dd>${r.fioles}</dd>` +
        `<dt>TROPHÉES</dt><dd>${r.trophees}</dd>` +
        `<dt>RUN EN COURS</dt><dd>${r.runEnCours ? 'oui' : '—'}</dd>` +
        '</dl>'
      const quand = fmtQuandCoffre(r.majAt)
      if (quand)
        corps += `<div class="sv-quand">enregistré le ${quand}${r.machine ? ` · poste ${htmlSafe(r.machine)}` : ''}</div>`
      if (r.lectureSeule)
        corps +=
          '<div class="sv-quand">Écrit par une version plus récente du jeu : lisible, jamais réécrit ici.</div>'
    }
    const actions =
      (actif
        ? ''
        : `<button type="button" class="appel" data-sv="jouer" data-n="${r.n}">${r.vide ? 'COMMENCER ICI' : 'JOUER'}</button>`) +
      (r.vide
        ? ''
        : `<button type="button" data-sv="exporter" data-n="${r.n}">EXPORTER</button>` +
          `<button type="button" class="${arme ? 'danger' : ''}" data-sv="effacer" data-n="${r.n}">${arme ? 'EFFACER — CONFIRMER' : 'EFFACER'}</button>`) +
      (r.lectureSeule
        ? ''
        : `<button type="button" data-sv="importer" data-n="${r.n}">IMPORTER</button>`)
    const dit = svDit?.n === r.n ? htmlSafe(svDit.texte) : ''
    return (
      `<div class="sv-carte${actif ? ' actif' : ''}${r.lectureSeule ? ' lecture' : ''}">` +
      `<div class="sv-tete"><span>EMPLACEMENT ${r.n}</span>${actif ? '<span class="sv-badge">EN COURS</span>' : ''}</div>` +
      corps +
      `<div class="sv-actions">${actions}</div>` +
      `<div class="sv-dit">${dit}</div>` +
      '</div>'
    )
  })
  svCorps.innerHTML = cartes.join('')
}
function ouvreSauvegardes(): void {
  svEffaceArme = null
  svDit = null
  if (svOperateur) svOperateur.value = records.operator()
  sauvegardesEl.hidden = false
  renderSauvegardesVoile()
}
// LE NOM D'OPÉRATEUR se change ici : il vivait sur la fiche d'accueil, qui
// ne garde que ce qui se joue. Vide, il reste ce qu'il était — le protocole
// n'admet pas d'opérateur anonyme (le voile de signature l'a exigé).
const svOperateur = document.getElementById('sv-operateur') as HTMLInputElement | null
svOperateur?.addEventListener('change', () => {
  const nom = svOperateur.value.trim()
  if (nom) {
    records.setOperator(nom)
    recName.value = records.operator()
    renderRegistres()
  }
  svOperateur.value = records.operator()
})
document.getElementById('home-sauvegardes')?.addEventListener('click', ouvreSauvegardes)
document.getElementById('sauvegardes-fermer')?.addEventListener('click', () => {
  sauvegardesEl.hidden = true
})
sauvegardesEl.addEventListener('pointerdown', (e) => {
  if (e.target === sauvegardesEl) sauvegardesEl.hidden = true
})
svCorps.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-sv]')
  if (!btn) return
  const n = Number(btn.dataset.n)
  const geste = btn.dataset.sv
  if (geste === 'jouer') {
    // la run en cours est déjà écrite au fil de l'eau (sauveRun) : rien à
    // sauver de plus avant de partir
    coffre.choisit(n)
    location.reload()
    return
  }
  if (geste === 'effacer') {
    const now = performance.now()
    if (!svEffaceArme || svEffaceArme.n !== n || now - svEffaceArme.t > 6000) {
      svEffaceArme = { n, t: now }
      svDit = { n, texte: 'Définitif. Cliquez de nouveau pour confirmer.' }
      renderSauvegardesVoile()
      window.setTimeout(() => {
        // non confirmé à temps : le bouton se désarme, rien n'est perdu
        if (svEffaceArme && svEffaceArme.n === n && performance.now() - svEffaceArme.t >= 5900) {
          svEffaceArme = null
          svDit = null
          renderSauvegardesVoile()
        }
      }, 6000)
      return
    }
    svEffaceArme = null
    coffre.efface(n)
    // l'actif effacé : les modules chargés tiennent encore l'ancienne partie
    // en mémoire — on recharge pour repartir d'une page blanche, vraiment
    if (n === coffre.actif) {
      location.reload()
      return
    }
    svDit = { n, texte: 'Emplacement effacé.' }
    renderSauvegardesVoile()
    return
  }
  if (geste === 'exporter') {
    const texte = coffre.exporte(n)
    if (!texte) return
    const url = URL.createObjectURL(new Blob([texte], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `sujet21-sauvegarde-${n}.json`
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    return
  }
  if (geste === 'importer') {
    svImportVers = n
    svFichier.value = ''
    svFichier.click()
  }
})
svFichier.addEventListener('change', () => {
  const f = svFichier.files?.[0]
  const n = svImportVers
  if (!f || n < 1) return
  void f.text().then((texte) => {
    if (!coffre.importe(n, texte)) {
      svDit = { n, texte: 'Ce fichier n’est pas une sauvegarde de Sujet 21.' }
      renderSauvegardesVoile()
      return
    }
    // l'actif importé : les modules chargés relisent tout au rechargement
    if (n === coffre.actif) {
      location.reload()
      return
    }
    svDit = { n, texte: 'Sauvegarde importée.' }
    renderSauvegardesVoile()
  })
})

// ---- Le voile TABLEAU DES AVARIES : l'état du module ------------------
// Aucun bouton du menu ne l'ouvre : c'est un PUPITRE posé dans le module
// qui l'appelle. Il ne répare rien (la réparation se paie au contact du
// plot de sa station) — il dit ce qui est debout, ce qui est en panne, et
// ce que coûte le reste. Une console de diagnostic, pas une boutique.
// L'ÉCRAN (game/ecranAvaries.ts ; la vue pure dans avariesVue.ts) : le
// dessin du codex et du marchand — il ne connaît pas les registres, il
// reçoit ce qu'il lit par ces crochets, et ne débite jamais rien.
const reparEl = document.getElementById('reparations') as HTMLDivElement
const ecranAvaries = new EcranAvaries(reparEl, {
  registres: () => ({ memoire: records.memoire(), faites: records.reparationsFaites() }),
  fermer: () => ecranAvaries.close(),
  manette: () => manette.connectee,
})

// ---- LES PUPITRES : le contact ouvre l'écran --------------------------
// Un seul aiguillage pour tous les écrans posables. Chaque branche fait
// exactement ce que fait le bouton du menu d'accueil : ouvrir le voile
// après l'avoir rendu (un voile rendu à l'ouverture ne montre jamais un
// état périmé — la mémoire dépensée entre deux visites, par exemple).
function ouvrePupitre(ecran: EcranPupitre): void {
  // le plan de la station fige déjà de lui-même ; la table de départ n'est
  // qu'un toast — les autres voiles, eux, cachent la cuve : on fige
  if (
    ecran !== 'station' &&
    ecran !== 'table-depart' &&
    hasPlayed &&
    !input.paused
  ) {
    input.togglePause()
    pupitreAPose = true
  }
  switch (ecran) {
    case 'records':
      recordsEl.hidden = false
      renderRecordsVoile()
      break
    case 'station':
      ouvreStation(true)
      break
    case 'reparations':
      ecranAvaries.open()
      break
    case 'cycle':
      cycleEl.hidden = false
      renderCycleVoile()
      break
    case 'codex':
      ecranCodex.open()
      break
    case 'fioles':
      fiolesEl.hidden = false
      renderFiolesVoile()
      break
    case 'table-depart':
      // le seul écran qui n'en est pas un : un toast, comme au plan de
      // travail du hub — rien à fermer, on continue de jouer
      montreTableDepart()
      break
    case 'marchand':
      ouvreMarchand()
      break
  }
}

/** Un écran de pupitre est-il DÉJÀ ouvert ? On ne rouvre pas par-dessus :
 *  deux voiles empilés se ferment l'un après l'autre, ce qui donne
 *  l'impression que le premier clic n'a pas pris. */
function pupitreOuvert(ecran: EcranPupitre): boolean {
  switch (ecran) {
    case 'records':
      return !recordsEl.hidden
    case 'station':
      return !!stationEl && !stationEl.hidden
    case 'reparations':
      return !reparEl.hidden
    case 'cycle':
      return !cycleEl.hidden
    case 'codex':
      return !codexEl.hidden
    case 'fioles':
      return !fiolesEl.hidden
    case 'table-depart':
      return false // un toast ne se « ferme » pas : il s'empile
    case 'marchand':
      return !marchandEl.hidden
  }
}

// ---- Le voile CODEX : le manuel écrit par la partie elle-même ----------
// Chaque fiche se débloque en VIVANT l'interaction (toucher une surface
// hydrophile en liquide, écarter un rideau en glace…). Verrouillée, une
// fiche n'affiche qu'un « ? » : la question donne envie d'aller essayer.
const codexEl = document.getElementById('codex') as HTMLDivElement
// L'ÉCRAN DU CODEX (game/ecranCodex.ts) : la maquette « Codex v2 » — il ne
// connaît pas les registres, il reçoit ce qu'il lit par ces crochets
const ecranCodex = new EcranCodex(codexEl, {
  // les objectifs suivis sont de la progression : l'emplacement de sauvegarde
  stockage: coffre.stockage,
  connu: (id) => codex.connu(id),
  quand: (id) => codex.quand(id),
  lu: (d) => codexLu(d),
  fermer: () => fermeCodex(),
  reglage: (id) => reglageDe(reglagesCodex, id),
  // le mode concepteur se lit sur le body (data-dev) : c'est lui qui montre
  // ou cache les outils, l'atelier suit la même règle
  concepteur: () => document.body.classList.contains('concepteur'),
  manette: () => manette.connectee,
  atelierJournal: () => {
    fermeCodex()
    void atelierJournal.open()
  },
  // LE PASSE-PARTOUT DU CONCEPTEUR : voir le codex plein sans jouer trente
  // parties. Ce qu'il avait vraiment découvert part de côté et lui revient
  // au reverrouillage — le bouton ne mange pas sa partie.
  basculeTout: (debloquer) => {
    if (debloquer) codex.debloqueTout()
    else codex.reverrouille()
  },
  sauve: async (id, r, video) => {
    const res = await pushReglageCodex(id, r, records.operator() || 'anonyme', video)
    if (res) reglagesCodex = res
    return res !== null
  },
  retablit: async (id) => {
    const res = await deleteReglageCodex(id)
    if (res) reglagesCodex = res
    return res !== null
  },
})
function renderCodexVoile(): void {
  ecranCodex.render()
}
// LA CAPTURE POUR LE CODEX (game/captureCodex.ts) : en mode concepteur, le
// bouton ⏺ du HUD filme quatre secondes de la scène et les envoie à une
// fiche — par le même chemin que l'atelier du codex, réglage compris, pour
// que l'envoi de la vidéo ne remette pas la mémoire ou la rareté à zéro.
// Les canvas sont lus au moment d'enregistrer : fxCanvas est déclaré plus
// bas dans ce fichier, une lecture ici même le trouverait avant sa lettre.
const captureCodex = new CaptureCodex(
  document.getElementById('capture-codex') as HTMLDivElement,
  document.getElementById('hud-capture') as HTMLButtonElement | null,
  {
    sources: () => ({ gl: canvas, fx: fxCanvas }),
    fiches: () => fichesCodex().map((f) => ({ id: f.id, titre: codexLu(f).titre, groupe: f.groupe })),
    concepteur: () => document.body.classList.contains('concepteur'),
    cadenceTampon: () => cadenceTampon,
    envoie: async (id, video) => {
      const r = reglageDe(reglagesCodex, id)
      const res = await pushReglageCodex(id, { memoire: r.memoire, rarete: r.rarete }, records.operator() || 'anonyme', video)
      if (res) reglagesCodex = res
      return res !== null
    },
  },
)
// L'ATELIER DU JOURNAL (editor/atelierJournal.ts) : récit, fins, seuils —
// publié pour tous au magasin partagé ; « essayer sur ce poste » fait
// jouer le brouillon ici, tout de suite
const atelierJournalEl = document.getElementById('journal-atelier') as HTMLDivElement
const atelierJournal = new AtelierJournal(atelierJournalEl, {
  auteur: () => records.operator() || 'anonyme',
  charge: () => fetchJournal(),
  publie: (j) => pushJournal(j, records.operator() || 'anonyme'),
  retire: () => deleteJournal(),
  applique: (j) => {
    poseJournal(j)
    renderCodexVoile()
  },
  fermer: () => atelierJournal.close(),
})
document.getElementById('home-codex')?.addEventListener('click', () => {
  // ce que le codex compte à l'ouverture est « vu » : le voyant de la
  // fiche ne se rallume qu'à la prochaine découverte
  try {
    coffre.stockage.setItem(CLE_CODEX_VU, String(codex.compte()))
  } catch {
    // stockage muet : le voyant restera allumé, sans autre gravité
  }
  accueilPerime = true
  ecranCodex.open()
})
// Ouvert DEPUIS LE TOAST en pleine partie, le codex fige l'essai (lecture au
// calme) et le rend en se fermant — ouvert depuis la fiche, rien à figer.
let codexAPause = false
function fermeCodex(): void {
  ecranCodex.close()
  if (codexAPause) {
    codexAPause = false
    input.paused = false
  }
}
/** Ouvre le codex DÉFILÉ sur une fiche : le chemin du toast (clic, toucher,
 * SELECT à la manette) — la fiche neuve s'illumine le temps d'un regard. */
function ouvreCodexSur(fiche: string): void {
  if (document.body.classList.contains('playing') && !input.paused) {
    input.paused = true
    codexAPause = true
  }
  ecranCodex.open(fiche)
}

document.getElementById('salles-fermer')?.addEventListener('click', () => {
  sallesEl.hidden = true
})
sallesEl.addEventListener('pointerdown', (e) => {
  if (e.target === sallesEl) sallesEl.hidden = true
})

// ---- Le voile PARAMÈTRES : les réglages du joueur (le banc règle la physique) ----
// Premier réglage : le VERROU DE FRÉQUENCE, anti yo-yo. Le joueur choisit
// une cadence plafond ; la boucle saute les images d'avance. Sur un écran
// rapide (90/120 Hz), verrouiller à 60 échange le « parfois 90, parfois
// 55 » contre un 60 régulier — c'est la stabilité qui se sent, pas la
// pointe. La qualité adaptative vise la cadence choisie (bornée à 60).
// 45 : le Steam Deck cadencé à 45 Hz (réglage SteamOS) — le verrou épouse
// alors exactement la grille de l'écran. Sur un téléphone à 60 Hz, 45 ne
// divise pas 60 : la cadence alterne 17/25 ms (tressautement mécanique) —
// sur écran 60 Hz, préférer 60 ou 30.
const FPS_CHOIX = [30, 45, 50, 60, 90, 120, 240]
let fpsCap = ((): number => {
  const v = Number(localStorage.getItem('sujet21-fps-cap'))
  return FPS_CHOIX.includes(v) ? v : 60
})()
let fpsCapPrecedent = 0 // horloge du limiteur (dernière image RENDUE)
// LA MÉMOIRE DE CAPTURE (game/tamponCapture.ts) : sa cadence, 0 = éteinte.
// Un réglage de concepteur, sur PC et Steam Deck seulement — ailleurs il
// n'est ni montré ni lu, et la mémoire ne tourne jamais.
let cadenceTampon: CadenceTampon = ((): CadenceTampon => {
  const v = Number(localStorage.getItem('sujet21-capture-tampon'))
  return (CADENCES_TAMPON as readonly number[]).includes(v) ? (v as CadenceTampon) : 0
})()
// Résolution dynamique : DÉSACTIVÉE par défaut — le rendu reste en
// résolution native constante, aucune surprise visuelle. Sur une machine
// borderline, la qualité qui descendait « pour tenir 60 » se voyait plus
// que les images perdues. Qui veut l'adaptatif (mobile) l'active au voile.
// Résolution de rendu : FIXE au choix (élevée = native, moyenne ×0,75,
// faible ×0,5) ou DYNAMIQUE (l'adaptatif historique). Constat qui l'a
// motivée : à réglages égaux, le Pixel pousse ~4,2 Mpx quand le Steam Deck
// en pousse ~1 — le shader de composition coûte PAR PIXEL, le téléphone
// paie 4×. Moyenne = 56 % des pixels, faible = 25 % : un allègement GPU
// massif et CONSTANT (pas de yo-yo), l'interface HTML restant nette.
type ResChoix = 'elevee' | 'moyenne' | 'faible' | 'dyn'
const RES_ECHELLES: Record<ResChoix, number> = {
  elevee: 1,
  moyenne: 0.75,
  faible: 0.5,
  dyn: 1,
}
let resChoix: ResChoix = ((): ResChoix => {
  const v = localStorage.getItem('sujet21-res')
  if (v === 'elevee' || v === 'moyenne' || v === 'faible' || v === 'dyn')
    return v
  // migration : l'ancien interrupteur résolution dynamique
  if (localStorage.getItem('sujet21-res-dyn') === '1') return 'dyn'
  // PREMIÈRE OUVERTURE. Sur un écran TACTILE, « élevée » veut dire natif,
  // c'est-à-dire cinq mégapixels sur un iPad — mesuré à ~10 im/s. Personne
  // ne va chercher un réglage avant de juger un jeu : l'adaptatif prend la
  // main par défaut, et il ne descend jamais sous « faible ». Sur un écran
  // de bureau, où le natif passe, on ne touche à rien.
  try {
    if (window.matchMedia('(pointer: coarse)').matches) return 'dyn'
  } catch {
    // pas de matchMedia : on garde le défaut historique
  }
  return 'elevee'
})()
const resDynamique = (): boolean => resChoix === 'dyn'
// NETTETÉ DU DÉCOR : la résolution réduite ne touche que le volume (l'eau),
// le décor reste natif (renderer.decorNet). Demandé : « les textures doivent
// toujours être en haute résolution ». DÉBRANCHÉ par défaut, parce que c'est
// le décor, pas l'eau, qui coûte : mesuré sous Chromium en rendu logiciel
// (400×280, DPR 2, tableau 8, 60 s), élevée 0,31 im/s, faible 0,75, faible
// avec décor net 0,36 — autant que le natif. Par défaut, l'adaptatif des
// écrans tactiles n'aurait plus rien à alléger.
let decorNet = localStorage.getItem('sujet21-decor-net') === '1'
// rendu de la section MOTEUR PHYSIQUE — paresseux : `sim` n'existe pas
// encore quand le voile se câble, il se dessine à l'ouverture
let majMoteurUI: () => void = () => {}
// Rattrapage après un accroc : TEMPS RÉEL (historique — la simulation
// rattrape le temps perdu, quitte à allonger l'image suivante) ou
// FLUIDITÉ (anti-domino : jamais plus de pas que le régime de croisière,
// le retard est abandonné). Les rapports montrent que 80-90 % des images
// lentes du téléphone sont des rafales de rattrapage — mais le ressenti
// appartient au joueur : c'est un réglage.
let rattrapageFluide = localStorage.getItem('sujet21-rattrapage') === 'fluide'
// Cadence de SIMULATION (expérimental) : 120 Hz (précision, défaut) ou
// 60 Hz (économie — un pas par image à 60 im/s : CPU et CHAUFFE divisés
// par deux). Verdict des rapports Pixel : le coût d'un pas TRIPLE au fil
// d'une session (throttling thermique) — le seul remède est de calculer
// moins par seconde. Le comportement physique diffère légèrement à 60 Hz
// (pas deux fois plus grands) : c'est un réglage assumé, pas un défaut.
let simHz: 60 | 120 = localStorage.getItem('sujet21-simhz') === '60' ? 60 : 120
function appliqueSimHz(): void {
  params.dt = 1 / simHz
}
appliqueSimHz()
// Graphismes du décor : RICHE par défaut (bruit procédural complet), SOBRE
// pour débrancher le décoratif dans le shader de composition — mêmes formes,
// mêmes auras, moins de calcul par pixel. C'est l'instrument du test A/B :
// deux rapports de performance, mêmes conditions, seul ce réglage change —
// l'écart chiffre le coût réel des graphismes sur la machine du joueur.
let decorRiche = localStorage.getItem('sujet21-decor') !== 'sobre'
// LE DEHORS DU MODULE : les modules voisins, la station au loin et le
// matériel posé sur la coque (compositionCoque.ts). MASQUÉ par défaut, le
// temps de le mettre au point : seule la coque se dessine, avec les vides
// qui la percent. ?exterieur=1 (ou 0) dans l'adresse l'impose et s'en
// souvient — c'est le chemin des aperçus sur tablette.
// LE MODULE EN 2D (render/module2d.ts) : ?module2d=1 (ou 0) dans l'adresse
// l'impose et s'en souvient, comme le dehors ; allumé par défaut.
let module2dActif = (() => {
  const q = new URLSearchParams(location.search).get('module2d')
  try {
    if (q === '1' || q === '0') localStorage.setItem('sujet21-module2d', q === '1' ? 'on' : 'off')
    return localStorage.getItem('sujet21-module2d') !== 'off'
  } catch {
    return q !== '0'
  }
})()
let exterieurActif = (() => {
  const q = new URLSearchParams(location.search).get('exterieur')
  try {
    if (q === '1' || q === '0') localStorage.setItem('sujet21-exterieur', q === '1' ? 'on' : 'off')
    return localStorage.getItem('sujet21-exterieur') === 'on'
  } catch {
    return q === '1'
  }
})()
// LE VOILE DES CACHETTES : le brouillard (défaut, voileCache.ts) ou le
// voile SOBRE d'avant — le rectangle plein, les nappes discrètes, le liseré.
// Un choix de goût autant que de coût : le joueur qui préfère l'ancien le
// retrouve tel quel.
let voileSobre = localStorage.getItem('sujet21-voile') === 'sobre'
// LE CIEL DU DEHORS. Quatre fonds pour le vide : la TERRE vue de l'ISS
// (défaut — la planète sous la station, à l'heure du joueur, render/terre.ts),
// la PLAQUE (une Voie lactée photographiée), la TUILE d'intérim (l'ancien
// fond, deux petites textures répétées), le PROCÉDURAL (rien à charger, tout
// calculé). La Terre et la plaque ne se téléchargent qu'à leur premier
// affichage — un joueur qui les coupe ne les paie jamais.
type CielChoix = 'terre' | 'plaque' | 'tuile' | 'procedural'
const CIEL_MODE: Record<CielChoix, number> = { procedural: 0, tuile: 1, plaque: 2, terre: 3 }
let cielChoix = (localStorage.getItem('sujet21-ciel') ??
  'terre') as CielChoix
if (!(cielChoix in CIEL_MODE)) cielChoix = 'terre'
// LA TERRE : ses réglages (render/terre.ts) et son cadre, cuit à l'image
// dans un seul tableau — pas d'allocation par image. Sonde : __terre depuis
// la console (decalageMin : 46 pour passer du jour à la nuit).
const terreReglages = { ...TERRE_DEFAUTS }
// LE POINT DE VUE sur la Terre : au-dessus de chez le joueur (défaut — sa
// région, à son heure), l'ISS (le sol qui défile, l'horizon) ou un point de
// Lagrange (la Terre entière, un disque) — retenu comme le ciel. La clé a
// changé avec l'arrivée de « chez vous » : l'éclairage doit suivre l'heure
// du joueur (retour du 30/09), et un choix de L1 fait la veille, quand
// cette vue n'existait pas, ne doit pas l'en priver.
const VUES_TERRE: readonly VueTerre[] = ['chez-vous', 'iss', 'l1-lune', 'l1-soleil']
const CLE_VUE_TERRE = 'sujet21-terre-vue2'
const vueLue = localStorage.getItem(CLE_VUE_TERRE) as VueTerre | null
if (vueLue && VUES_TERRE.includes(vueLue)) terreReglages.vue = vueLue
// OÙ JOUE LE JOUEUR : son fuseau horaire, jamais la géolocalisation
// (render/lieu.ts)
{
  let fuseau: string | undefined
  try {
    fuseau = Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    fuseau = undefined
  }
  const lieu = lieuDuJoueur(fuseau, decalageStandardMin(new Date().getFullYear()))
  terreReglages.lieuLat = lieu.lat
  terreReglages.lieuLon = lieu.lon
}
const terreCadre = new Float32Array(16)
const terreLumiere = new Float32Array(8)
;(window as unknown as { __terre: typeof terreReglages }).__terre = terreReglages
// Réglés au banc, à vue : c'est en regardant le vide qu'on trouve le dosage.
// La FORCE dose la plaque — le vide doit rester plus sombre que la cuve
// éclairée, sans quoi la hiérarchie lumineuse s'inverse. L'ÉTENDUE dit
// combien d'unités-monde la plaque couvre : plus elle est petite, plus le
// ciel est net et plus il défile vite. (Depuis que la plaque est UNE image
// cadrée par rapport à l'écran, l'étendue en unités-monde a cédé la place à
// la PART de la plaque que l'écran montre — voir plus bas.)
// Les défauts sont ceux du premier étalonnage à l'écran : à force 1, la
// plaque écrasait la station — le vide devenait le sujet et les modules des
// découpes plates. 0,45 la remet DERRIÈRE la cuve éclairée, là où elle doit
// être. L'étendue de 6000 donnait des volutes énormes, plus proches d'un
// ciel de nuages que d'un champ profond ; 12 000 les diluait en brume.
// 8 000 rend la structure lisible sans qu'elle prenne toute la place.
// La Voie lactée livrée est une VRAIE photographie (ESO/S. Brunier) : plus
// sombre qu'une image générée — à 0,75, en jeu, elle se devinait à peine
// derrière la station. Pleine force. Si elle écrase les modules d'un
// tableau, c'est ce curseur du banc.
// Les étoiles nettes ne passent pas par ce dosage.
// LA TAILLE : la largeur de la galaxie en fraction de l'écran, au zoom de
// jeu — plafonnée par la netteté (render/parallaxe.ts, cadrePlaque).
const cielReglages = { force: 1, taille: PLAQUE_DEFAUTS.taille }
// les réglages du cadre, tenus en un seul objet (pas d'allocation par image)
const plaqueReglages = { ...PLAQUE_DEFAUTS }

// LA PROFONDEUR DES COUCHES DE FOND : la règle, les valeurs et les tests
// vivent dans render/parallaxe.ts — ici on n'en tient que la copie RÉGLABLE,
// celle que les curseurs du banc modifient en direct. Aplatie en un objet
// plat parce que le banc lie des champs, pas des objets imbriqués.
const parallaxeReglages = {
  cielSuivi: PARALLAXE_DEFAUTS.ciel.suivi,
  cielZoom: PARALLAXE_DEFAUTS.ciel.zoom,
  semisSuivi: PARALLAXE_DEFAUTS.semis.suivi,
  semisZoom: PARALLAXE_DEFAUTS.semis.zoom,
  cuveSuivi: PARALLAXE_DEFAUTS.cuve.suivi,
  cuveZoom: PARALLAXE_DEFAUTS.cuve.zoom,
  ref: PARALLAXE_DEFAUTS.ref,
}
// Sonde de test : la profondeur du fond depuis la console (comme __sim, __cam)
;(
  window as unknown as { __parallaxe: typeof parallaxeReglages }
).__parallaxe = parallaxeReglages
// Relief FORT, liquide RICHE, éclairages ACTIFS pour tout le monde : les
// choix anciens de ces réglages sont effacés UNE fois par remise, ici, avant
// qu'on ne les lise juste dessous (remiseReglages.ts).
remetReglagesParDefaut(localStorage)
// Graphismes du LIQUIDE, séparés du décor : SOBRE débranche l'éclairage de
// l'eau (relief, spéculaire, miroir, scintillement) dans le shader — la
// silhouette, les couleurs de vitesse et les états restent. C'est le second
// bras du test A/B : si c'est le rendu du liquide qui pèse, c'est CE
// réglage qui fera bouger les chiffres, pas celui du décor.
let eauRiche = localStorage.getItem('sujet21-eau') !== 'sobre'
// Surface du fluide, TROIS rendus au choix : MIROITANT MERCURE (défaut —
// le reflet s'enroule d'un seul tenant autour du corps, comme une bille de
// mercure : le cœur mire le plafond, le bord balaie la salle, les lampes
// s'y mirent), MIROITANTE (reflet des alentours par la houle de chaque
// goutte) ou CLASSIQUE (l'ancien rendu, au pixel près). Valeur passée
// telle quelle au shader : 0 classique, 1 miroitante, 2 mercure.
// La FLÈCHE DE CAP à la manette : retirée par défaut (le regard du Sujet
// suit déjà le stick) — réactivable dans PARAMÈTRES pour qui la préfère.
let flecheVisible = localStorage.getItem('sujet21-fleche') === 'visible'
let reglageAth: ReglageAth = litReglageAth(localStorage.getItem(CLE_REGLAGE_ATH))
// LE FAISCEAU laser, trois crans : FOUDROYANT par défaut (aura pulsante
// + mini-arcs électriques qui crépitent le long du rayon, sursaut
// amplifié), SOMPTUEUX (flux + lueurs, sursaut sobre), CLASSIQUE
// (l'ancien rendu au pixel près).
let faisceauChoix = ((): number => {
  const v = localStorage.getItem('sujet21-faisceau')
  return v === 'classique' ? 0 : v === 'somptueux' ? 1 : 2
})()
let eauMiroir =
  localStorage.getItem('sujet21-miroir') === 'classique'
    ? 0
    : localStorage.getItem('sujet21-miroir') === 'miroir'
      ? 1
      : 2
// Éclairage de la PIÈCE : une lampe par cuve, des ombres portées cuites dans
// une carte de lumière (recalculée seulement au changement de décor) et un
// biseau directionnel sur les arêtes — du relief pour presque rien. ACTIF
// par défaut, débranchable ici même ; l'éclairage du volume viendra après.
let lumiereActive = localStorage.getItem('sujet21-lumiere') !== 'off'
// Éclairage du VOLUME : le corps (eau, glace, vapeur) baigne dans la même
// lumière que la pièce — ombres portées comprises, reflet vers la lampe.
// Débranchable séparément ; sans éclairage de pièce, il n'a rien à recevoir.
let lumiereEauActive = localStorage.getItem('sujet21-lumiere-eau') !== 'off'
// RELIEF 2.5D des parois : leur sommet fuit le centre de la caméra, la face
// latérale se révèle du côté qui regarde le centre — en se déplaçant, on
// aperçoit les flancs des éléments qu'on aborde. FORT par défaut (demande
// du concepteur, 17/11, après LÉGER le 16/11) ; les choix anciens sont
// effacés une fois, ceux de l'essai puis tous (remiseReglages.ts).
let reliefChoix = (localStorage.getItem('sujet21-relief') ?? 'fort') as
  | 'off'
  | 'leger'
  | 'fort'
const RELIEF_K = { off: 0, leger: 0.035, fort: 0.07 } as const

// L'ÉCHELLE DES TEXTES. Toute l'interface est écrite en `calc(Npx *
// var(--ui))` : ce seul nombre grossit tout d'un coup, sans qu'aucune boîte
// ne soit redessinée. Un Steam Deck (7 pouces, à bout de bras) et un 27
// pouces posé à soixante centimètres ne demandent pas la même chose — d'où
// un réglage, et non une valeur unique décidée ici. Il s'applique AVANT le
// premier dessin : la page ne doit pas sauter sous les yeux du joueur.
const ECHELLES = [1, 1.15, 1.3, 1.45] as const
let uiEchelle = ((): number => {
  const v = Number(localStorage.getItem('sujet21-ui-echelle'))
  return ECHELLES.includes(v as (typeof ECHELLES)[number]) ? v : 1
})()
function appliqueEchelle(): void {
  document.documentElement.style.setProperty('--ui', String(uiEchelle))
}
appliqueEchelle()

const paramsEl = document.getElementById('params') as HTMLDivElement
{
  const choixTaille = document.getElementById('params-taille') as HTMLDivElement
  const renderTaille = (): void => {
    choixTaille.innerHTML = ''
    for (const [k, label] of [
      [1, 'NORMALE'],
      [1.15, 'GRANDE'],
      [1.3, 'TRÈS GRANDE'],
      [1.45, 'ÉNORME'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = k === uiEchelle ? 'actif' : ''
      b.addEventListener('click', () => {
        uiEchelle = k
        localStorage.setItem('sujet21-ui-echelle', String(k))
        appliqueEchelle()
        renderTaille()
      })
      choixTaille.appendChild(b)
    }
  }
  renderTaille()

  const choix = document.getElementById('params-fps') as HTMLDivElement
  const renderFps = (): void => {
    choix.innerHTML = ''
    for (const hz of FPS_CHOIX) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = `${hz}`
      b.className = hz === fpsCap ? 'actif' : ''
      b.addEventListener('click', () => {
        fpsCap = hz
        localStorage.setItem('sujet21-fps-cap', String(hz))
        fpsCapPrecedent = 0 // la prochaine image passe tout de suite
        perf.reset() // la fenêtre de mesure repart : un rapport = une config
        renderFps()
      })
      choix.appendChild(b)
    }
  }
  renderFps()

  // la mémoire de capture : le bloc ne se montre que là où elle tourne
  const blocTampon = document.getElementById('params-tampon-bloc') as HTMLDivElement | null
  const choixTampon = document.getElementById('params-tampon') as HTMLDivElement | null
  if (blocTampon && choixTampon && tamponDisponible()) {
    blocTampon.hidden = false
    const renderTampon = (): void => {
      choixTampon.innerHTML = ''
      for (const ips of CADENCES_TAMPON) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = ips === 0 ? 'ÉTEINTE' : `${ips} i/s`
        b.className = ips === cadenceTampon ? 'actif' : ''
        b.addEventListener('click', () => {
          cadenceTampon = ips
          localStorage.setItem('sujet21-capture-tampon', String(ips))
          perf.reset() // la fenêtre de mesure repart : armée ou éteinte, un rapport chacune
          renderTampon()
        })
        choixTampon.appendChild(b)
      }
    }
    renderTampon()
  }

  const choixRes = document.getElementById('params-resdyn') as HTMLDivElement
  const renderRes = (): void => {
    choixRes.innerHTML = ''
    for (const [mode, label] of [
      ['elevee', 'ÉLEVÉE'],
      ['moyenne', 'MOYENNE'],
      ['faible', 'FAIBLE'],
      ['dyn', 'DYNAMIQUE'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = resChoix === mode ? 'actif' : ''
      b.addEventListener('click', () => {
        resChoix = mode
        localStorage.setItem('sujet21-res', mode)
        dynAmorce = false // l'adaptatif se réamorce au prochain passage
        perf.reset()
        renderRes()
      })
      choixRes.appendChild(b)
    }
  }
  renderRes()

  const choixDecorNet = document.getElementById('params-decornet') as HTMLDivElement
  const renderDecorNet = (): void => {
    choixDecorNet.innerHTML = ''
    for (const [net, label] of [
      [true, 'TOUJOURS NET'],
      [false, 'SUIT LA RÉSOLUTION'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = decorNet === net ? 'actif' : ''
      b.addEventListener('click', () => {
        decorNet = net
        localStorage.setItem('sujet21-decor-net', net ? '1' : '0')
        dynAmorce = false // la cadence change : l'adaptatif se réamorce
        perf.reset()
        renderDecorNet()
      })
      choixDecorNet.appendChild(b)
    }
  }
  renderDecorNet()

  const choixDecor = document.getElementById('params-decor') as HTMLDivElement
  const renderDecor = (): void => {
    choixDecor.innerHTML = ''
    for (const [riche, label] of [
      [true, 'RICHES'],
      [false, 'SOBRES'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = decorRiche === riche ? 'actif' : ''
      b.addEventListener('click', () => {
        decorRiche = riche
        localStorage.setItem('sujet21-decor', riche ? 'riche' : 'sobre')
        perf.reset()
        renderDecor()
      })
      choixDecor.appendChild(b)
    }
  }
  renderDecor()

  const choixExterieur = document.getElementById('params-exterieur') as HTMLDivElement | null
  const renderExterieur = (): void => {
    if (!choixExterieur) return
    choixExterieur.innerHTML = ''
    for (const [on, label] of [
      [true, 'AFFICHÉ'],
      [false, 'MASQUÉ'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = exterieurActif === on ? 'actif' : ''
      b.addEventListener('click', () => {
        exterieurActif = on
        try {
          localStorage.setItem('sujet21-exterieur', on ? 'on' : 'off')
        } catch {
          // stockage refusé : le choix ne tiendra que la session
        }
        renderExterieur()
      })
      choixExterieur.appendChild(b)
    }
  }
  renderExterieur()

  const choixVoile = document.getElementById('params-voile') as HTMLDivElement
  const renderVoile = (): void => {
    if (!choixVoile) return
    choixVoile.innerHTML = ''
    for (const [sobre, label] of [
      [false, 'BROUILLARD'],
      [true, 'SOBRE'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = voileSobre === sobre ? 'actif' : ''
      b.addEventListener('click', () => {
        voileSobre = sobre
        localStorage.setItem('sujet21-voile', sobre ? 'sobre' : 'brouillard')
        perf.reset()
        renderVoile()
      })
      choixVoile.appendChild(b)
    }
  }
  renderVoile()

  const choixCiel = document.getElementById('params-ciel') as HTMLDivElement
  const renderCiel = (): void => {
    if (!choixCiel) return
    choixCiel.innerHTML = ''
    for (const [mode, label] of [
      ['terre', 'TERRE'],
      ['plaque', 'PLAQUE'],
      ['tuile', 'TUILE'],
      ['procedural', 'PROCÉDURAL'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = cielChoix === mode ? 'actif' : ''
      b.addEventListener('click', () => {
        cielChoix = mode
        localStorage.setItem('sujet21-ciel', mode)
        perf.reset()
        renderCiel()
      })
      choixCiel.appendChild(b)
    }
  }
  renderCiel()

  const choixVueTerre = document.getElementById('params-terre-vue') as HTMLDivElement | null
  const renderVueTerre = (): void => {
    if (!choixVueTerre) return
    choixVueTerre.innerHTML = ''
    for (const [vue, label] of [
      ['chez-vous', 'AU-DESSUS DE CHEZ VOUS'],
      ['iss', 'ISS'],
      ['l1-lune', 'L1 TERRE–LUNE'],
      ['l1-soleil', 'L1 SOLEIL–TERRE'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = terreReglages.vue === vue ? 'actif' : ''
      b.addEventListener('click', () => {
        terreReglages.vue = vue
        localStorage.setItem(CLE_VUE_TERRE, vue)
        // choisir un point de vue, c'est vouloir voir la Terre
        cielChoix = 'terre'
        localStorage.setItem('sujet21-ciel', 'terre')
        perf.reset()
        renderCiel()
        renderVueTerre()
      })
      choixVueTerre.appendChild(b)
    }
  }
  renderVueTerre()

  const choixRelief = document.getElementById('params-relief') as HTMLDivElement
  const renderRelief = (): void => {
    choixRelief.innerHTML = ''
    for (const [mode, label] of [
      ['off', 'OFF'],
      ['leger', 'LÉGER'],
      ['fort', 'FORT'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = reliefChoix === mode ? 'actif' : ''
      b.addEventListener('click', () => {
        reliefChoix = mode
        localStorage.setItem('sujet21-relief', mode)
        perf.reset()
        renderRelief()
      })
      choixRelief.appendChild(b)
    }
  }
  renderRelief()

  const choixFpsAff = document.getElementById('params-fpsaff') as HTMLDivElement
  const renderFpsAff = (): void => {
    choixFpsAff.innerHTML = ''
    for (const [on, label] of [
      [false, 'MASQUÉ'],
      [true, 'AFFICHÉ'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = fpsAffiche === on ? 'actif' : ''
      b.addEventListener('click', () => {
        fpsAffiche = on
        localStorage.setItem('sujet21-fps-aff', on ? '1' : '0')
        fpsCoin.hidden = !on
        renderFpsAff()
      })
      choixFpsAff.appendChild(b)
    }
  }
  renderFpsAff()

  const choixSim = document.getElementById('params-simhz') as HTMLDivElement
  const renderSimHz = (): void => {
    choixSim.innerHTML = ''
    for (const hz of [120, 60] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = hz === 120 ? '120 — PRÉCISION' : '60 — ÉCONOMIE'
      b.className = simHz === hz ? 'actif' : ''
      b.addEventListener('click', () => {
        simHz = hz
        localStorage.setItem('sujet21-simhz', String(hz))
        appliqueSimHz()
        perf.reset()
        renderSimHz()
      })
      choixSim.appendChild(b)
    }
  }
  renderSimHz()

  const choixRatt = document.getElementById(
    'params-rattrapage',
  ) as HTMLDivElement
  const renderRatt = (): void => {
    choixRatt.innerHTML = ''
    for (const [fluide, label] of [
      [false, 'TEMPS RÉEL'],
      [true, 'FLUIDITÉ'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = rattrapageFluide === fluide ? 'actif' : ''
      b.addEventListener('click', () => {
        rattrapageFluide = fluide
        localStorage.setItem('sujet21-rattrapage', fluide ? 'fluide' : 'reel')
        perf.reset()
        renderRatt()
      })
      choixRatt.appendChild(b)
    }
  }
  renderRatt()

  const choixMoteur = document.getElementById('params-moteur') as HTMLDivElement
  const etatMoteur = document.getElementById(
    'params-moteur-etat',
  ) as HTMLDivElement
  const renderMoteur = (): void => {
    choixMoteur.innerHTML = ''
    for (const [mode, label] of [
      ['wasm', 'WASM'],
      ['js', 'JAVASCRIPT'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      const actif = mode === 'wasm' ? sim.moteurWasm : !sim.moteurWasm
      b.className = actif ? 'actif' : ''
      if (mode === 'wasm' && noyauxWasm === null) b.disabled = true
      b.addEventListener('click', () => {
        moteurChoisi = mode
        localStorage.setItem('sujet21-moteur', mode)
        appliqueMoteur(sim)
        perf.reset() // A/B propre : le rapport ne mélange jamais deux moteurs
        renderMoteur()
      })
      choixMoteur.appendChild(b)
    }
    etatMoteur.textContent =
      noyauxWasm === null
        ? 'Module WASM en cours de chargement — JavaScript en attendant.'
        : sim.moteurWasm
          ? 'Noyaux compilés actifs (grille, voisins, densité, viscosité).'
          : 'Moteur JavaScript historique actif.'
  }
  majMoteurUI = renderMoteur

  const choixEau = document.getElementById('params-eau') as HTMLDivElement
  const renderEau = (): void => {
    choixEau.innerHTML = ''
    for (const [riche, label] of [
      [true, 'RICHE'],
      [false, 'SOBRE'],
    ] as const) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.className = eauRiche === riche ? 'actif' : ''
      b.addEventListener('click', () => {
        eauRiche = riche
        localStorage.setItem('sujet21-eau', riche ? 'riche' : 'sobre')
        perf.reset()
        renderEau()
      })
      choixEau.appendChild(b)
    }
  }
  renderEau()

  const choixMiroir = document.getElementById(
    'params-miroir',
  ) as HTMLDivElement | null
  if (choixMiroir) {
    const renderMiroir = (): void => {
      choixMiroir.innerHTML = ''
      for (const [miroir, cle, label] of [
        [2, 'mercure', 'MIROITANT MERCURE'],
        [1, 'miroir', 'MIROITANTE'],
        [0, 'classique', 'CLASSIQUE'],
      ] as const) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = label
        b.className = eauMiroir === miroir ? 'actif' : ''
        b.addEventListener('click', () => {
          eauMiroir = miroir
          localStorage.setItem('sujet21-miroir', cle)
          perf.reset()
          renderMiroir()
        })
        choixMiroir.appendChild(b)
      }
    }
    renderMiroir()
  }

  const choixFaisceau = document.getElementById(
    'params-faisceau',
  ) as HTMLDivElement | null
  if (choixFaisceau) {
    const renderFaisceau = (): void => {
      choixFaisceau.innerHTML = ''
      for (const [val, cle, label] of [
        [2, 'foudroyant', 'FOUDROYANT'],
        [1, 'somptueux', 'SOMPTUEUX'],
        [0, 'classique', 'CLASSIQUE'],
      ] as const) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = label
        b.className = faisceauChoix === val ? 'actif' : ''
        b.addEventListener('click', () => {
          faisceauChoix = val
          localStorage.setItem('sujet21-faisceau', cle)
          renderFaisceau()
        })
        choixFaisceau.appendChild(b)
      }
    }
    renderFaisceau()
  }

  const choixFleche = document.getElementById(
    'params-fleche',
  ) as HTMLDivElement | null
  if (choixFleche) {
    const renderFleche = (): void => {
      choixFleche.innerHTML = ''
      for (const [visible, cle, label] of [
        [false, 'masquee', 'MASQUÉE'],
        [true, 'visible', 'VISIBLE'],
      ] as const) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = label
        b.className = flecheVisible === visible ? 'actif' : ''
        b.addEventListener('click', () => {
          flecheVisible = visible
          localStorage.setItem('sujet21-fleche', cle)
          renderFleche()
        })
        choixFleche.appendChild(b)
      }
    }
    renderFleche()
  }

  const choixAth = document.getElementById('params-ath') as HTMLDivElement | null
  if (choixAth) {
    const renderAth = (): void => {
      choixAth.innerHTML = ''
      for (const [cle, label] of [
        ['discret', 'DISCRÈTE'],
        ['complet', 'COMPLÈTE'],
      ] as const) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = label
        b.className = reglageAth === cle ? 'actif' : ''
        b.addEventListener('click', () => {
          reglageAth = cle
          localStorage.setItem(CLE_REGLAGE_ATH, cle)
          renderAth()
        })
        choixAth.appendChild(b)
      }
    }
    renderAth()
  }

  const choixFantomes = document.getElementById(
    'params-fantomes',
  ) as HTMLDivElement | null
  if (choixFantomes) {
    const renderFantomes = (): void => {
      choixFantomes.innerHTML = ''
      const courant = !fantomesVisibles ? 'off' : fantomesPartagesVoulus ? 'on' : 'miens'
      for (const [cle, label] of [
        ['on', 'TOUS'],
        ['miens', 'LES MIENS'],
        ['off', 'MASQUÉS'],
      ] as const) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = label
        b.className = courant === cle ? 'actif' : ''
        b.addEventListener('click', () => {
          fantomesVisibles = cle !== 'off'
          fantomesPartagesVoulus = cle === 'on'
          localStorage.setItem('sujet21-fantomes', cle)
          renderFantomes()
        })
        choixFantomes.appendChild(b)
      }
    }
    renderFantomes()
  }

  const choixLumiere = document.getElementById(
    'params-lumiere',
  ) as HTMLDivElement | null
  if (choixLumiere) {
    const renderLumiere = (): void => {
      choixLumiere.innerHTML = ''
      for (const [on, label] of [
        [true, 'ACTIF'],
        [false, 'COUPÉ'],
      ] as const) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = label
        b.className = lumiereActive === on ? 'actif' : ''
        b.addEventListener('click', () => {
          lumiereActive = on
          localStorage.setItem('sujet21-lumiere', on ? 'on' : 'off')
          perf.reset()
          renderLumiere()
        })
        choixLumiere.appendChild(b)
      }
    }
    renderLumiere()
  }

  const choixLumEau = document.getElementById(
    'params-lumeau',
  ) as HTMLDivElement | null
  if (choixLumEau) {
    const renderLumEau = (): void => {
      choixLumEau.innerHTML = ''
      for (const [on, label] of [
        [true, 'ACTIF'],
        [false, 'COUPÉ'],
      ] as const) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = label
        b.className = lumiereEauActive === on ? 'actif' : ''
        b.addEventListener('click', () => {
          lumiereEauActive = on
          localStorage.setItem('sujet21-lumiere-eau', on ? 'on' : 'off')
          perf.reset()
          renderLumEau()
        })
        choixLumEau.appendChild(b)
      }
    }
    renderLumEau()
  }
}

// ---- Rapport de performance : mesurer la VRAIE machine, analyser à distance ----
const perf = new PerfCollector()
const perfVif = document.getElementById('perf-vif') as HTMLDivElement
const perfEtat = document.getElementById('perf-etat') as HTMLDivElement
let perfVifCompte = 0
function majPerfVifForce(): void {
  const r = perf.resume()
  // la VERSION est dite ici aussi : c'est la question qu'on se pose juste
  // avant de mesurer (« suis-je bien sur le paquet que je crois ? »), et
  // un iPad peut garder un onglet ouvert longtemps après une mise en ligne
  perfVif.textContent =
    `v${VERSION} · ` +
    (r.images < 30
      ? 'mesure en cours — jouez quelques secondes, le voile ouvert ou fermé.'
      : `en direct : ${r.p50.toFixed(0)} im/s en médiane · plancher (p5) ${r.p95.toFixed(0)} im/s · fenêtre de ${r.images} images.`)
}
function majPerfVif(): void {
  if (paramsEl.hidden) return
  if (++perfVifCompte % 30 !== 0) return // rafraîchi ~2 fois par seconde
  majPerfVifForce()
}
function rapportPerf(): Record<string, unknown> {
  return perf.rapport({
    // LA VERSION DU JEU MESURÉ. Sans elle, un rapport ne se rattache à
    // rien : on ne peut pas dire si une correction a payé, ni même si
    // l'appareil tournait sur la version qu'on croit (un iPad garde un
    // paquet en cache bien après la mise en ligne). Deux rapports ne se
    // comparent que s'ils disent d'où ils viennent.
    build: {
      version: VERSION,
      livraison: DERNIERE_LIVRAISON.date,
      titre: DERNIERE_LIVRAISON.title,
    },
    config: {
      fpsCap,
      resolution: resChoix,
      resolutionDynamique: resDynamique(),
      graphismes: decorRiche ? 'riches' : 'sobres',
      voile: voileSobre ? 'sobre' : 'brouillard',
      liquide: eauRiche ? 'riche' : 'sobre',
      eclairage: lumiereActive ? 'actif' : 'coupe',
      eclairageVolume: lumiereActive && lumiereEauActive ? 'actif' : 'coupe',
      moteur: sim.moteurWasm
        ? 'wasm'
        : noyauxWasm
          ? 'javascript'
          : 'javascript (wasm non chargé)',
      rattrapage: rattrapageFluide ? 'fluidite' : 'temps-reel',
      simHz,
      // l'ÉCHELLE DE RENDU réellement appliquée (1 = natif, plafonné à
      // 2 dpr) : c'est le seul chiffre qui explique une cadence, puisque
      // le coût est proportionnel au nombre de pixels
      echelleRendu: Math.round(echelleRendue() * 1000) / 1000,
      megapixels:
        Math.round(
          ((window.innerWidth * window.innerHeight * echelleRendue() ** 2) /
            1e6) * 100,
        ) / 100,
      // le décor net recalcule le décor EN NATIF : l'échelle ne dit alors
      // plus que le coût de l'eau — sans ce drapeau, le rapport tromperait
      decorNet,
      // les pixels RÉELS de la toile, et si la passe nette l'a repassée en
      // natif — « megapixels » (l'échelle au carré) ne le dit pas
      megapixelsToile: Math.round(((canvas.width * canvas.height) / 1e6) * 100) / 100,
      passeNette: renderer.passeNette,
      timeWarp: params.timeWarp,
      downsampleChamp: params.renderDownsample,
    },
    amorcage: {
      ...amorce,
      compileParallele: renderer.compileEnParallele,
    },
    session: {
      tableau: `${level.code} — ${level.name}`,
      particules: sim.count,
      volumeL: Math.round(sim.liters() * 100) / 100,
      // la composition dit ce que le tableau coûte : boîtes (rendu par
      // pixel + collisions), lasers (traçage par image), zones, éponges
      composition: {
        boites: level.boxes.length,
        lasers: (level.lasers ?? []).length,
        cibles: (level.cibles ?? []).length,
        zones: (level.zones ?? []).length,
        rails: (level.rails ?? []).length,
        lumieres: (level.lumieres ?? []).length,
        cellulesEponge: (level.sponges ?? []).reduce(
          (a, s) => a + s.cols * s.rows,
          0,
        ),
        etiquettes: level.labels.length,
      },
      enPause: input.paused,
    },
  })
}
// COPIER et ENVOYER : une seule mise en œuvre, DEUX poignées — le voile
// PARAMÈTRES et le banc. Chacune rend le mot d'état, que l'appelant
// affiche chez lui. Le banc compte double ici : il flotte AU-DESSUS du jeu
// qui tourne, alors que le voile s'ouvre depuis la fiche, laquelle met
// l'essai en pause. Un rapport pris au banc mesure donc une VRAIE partie ;
// un rapport pris au voile mesure le menu.
/**
 * COPIER UN TEXTE. `navigator.clipboard` manque en contexte non sécurisé
 * (http://) et sur de vieux navigateurs : sans ce garde, la promesse
 * n'existe pas et le clic part en erreur au lieu de retomber sur la
 * console. Rend `false` quand le presse-papier a refusé — l'appelant le
 * dit à sa façon, et le texte est dans la console dans tous les cas.
 */
async function copieTexte(texte: string): Promise<boolean> {
  try {
    if (!navigator.clipboard) throw new Error('presse-papier indisponible')
    await navigator.clipboard.writeText(texte)
    return true
  } catch {
    console.log(texte)
    return false
  }
}
async function copiePerf(): Promise<string> {
  return (await copieTexte(JSON.stringify(rapportPerf(), null, 2)))
    ? 'Rapport copié — collez-le dans la conversation d’analyse.'
    : 'Presse-papier refusé — le rapport est dans la console (F12).'
}
async function envoiePerf(): Promise<string> {
  try {
    const r = await appelle('/api/perf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        auteur: records.operator() || 'anonyme',
        rapport: rapportPerf(),
      }),
    })
    if (!r.ok) throw new Error(String(r.status))
    return 'Envoyé au labo ✓ — signalez-le, l’analyse peut commencer.'
  } catch {
    return 'Envoi impossible (hors ligne ou serveur local) — utilisez COPIER.'
  }
}
document.getElementById('perf-copier')?.addEventListener('click', () => {
  void copiePerf().then((mot) => {
    perfEtat.textContent = mot
  })
})
document.getElementById('perf-envoyer')?.addEventListener('click', () => {
  perfEtat.textContent = 'Envoi…'
  void envoiePerf().then((mot) => {
    perfEtat.textContent = mot
  })
})

document.getElementById('home-params')?.addEventListener('click', () => {
  paramsEl.hidden = false
  majPerfVifForce() // l'aperçu s'affiche tout de suite, pas 30 images plus tard
  majMoteurUI() // la section moteur reflète l'état réel (module chargé ou non)
})
document.getElementById('params-fermer')?.addEventListener('click', () => {
  paramsEl.hidden = true
})
// ---- PROTOCOLE : rejouer l'éveil, réinitialiser l'opérateur ----
document.getElementById('proto-rejouer')?.addEventListener('click', () => {
  try {
    coffre.stockage.removeItem(CLE_EVEIL)
  } catch {
    // sans gravité : lanceEveil rejouera quand même cette session
  }
  paramsEl.hidden = true
  if (requireName()) return
  // l'éveil se rejoue SUR le tableau en cours : plan large, cryostase, cartes
  document.body.classList.add('playing')
  input.paused = false
  hasPlayed = true
  majAccueil()
  homeRestartBtn.hidden = false
  // l'éveil AVANT le restart : le hub reconstruit le voit en cours
  // (eveilEnCours) et ferme sa cuve — l'éveil étant désactivé par défaut,
  // le seul « pas encore joué » ne suffit plus à la fermer
  lanceEveil(true)
  restart()
})
// Réinitialiser l'opérateur : destructif, donc DEUX clics — le premier arme
// le bouton (libellé rouge explicite), le second efface nom + registres
// locaux et recharge : le voile de signature revient, vierge. Les trophées
// et les réglages restent (seuls les RECORDS sont annoncés perdus).
const protoReset = document.getElementById(
  'proto-reset-nom',
) as HTMLButtonElement | null
let protoResetArme = 0
protoReset?.addEventListener('click', () => {
  const now = performance.now()
  if (now - protoResetArme > 6000) {
    protoResetArme = now
    protoReset.classList.add('danger')
    protoReset.textContent = 'EFFACER NOM + RECORDS — CONFIRMER'
    window.setTimeout(() => {
      // non confirmé à temps : le bouton se désarme, rien n'est perdu
      if (performance.now() - protoResetArme >= 5900) {
        protoReset.classList.remove('danger')
        protoReset.textContent = 'RÉINITIALISER L’OPÉRATEUR'
      }
    }, 6000)
    return
  }
  try {
    coffre.stockage.removeItem('projet21.registres.v1')
    coffre.stockage.removeItem('sujet21-signature-v1')
    coffre.stockage.removeItem('sujet21-fantomes-v1') // les fantômes suivent les records
  } catch {
    // stockage indisponible : rien à effacer non plus
  }
  location.reload()
})
paramsEl.addEventListener('pointerdown', (e) => {
  if (e.target === paramsEl) paramsEl.hidden = true
})

// ---- L'appel de l'œil : à l'arrivée sur la fiche, le son et le plein
// écran battent trois fois — on sait où toucher d'abord.
function appelOeil(): void {
  for (const id of ['home-mute', 'home-plein']) {
    const b = document.getElementById(id) as HTMLButtonElement | null
    if (!b || b.hidden) continue
    b.classList.remove('appel')
    void b.offsetWidth // relance l'animation
    b.classList.add('appel')
  }
}
window.setTimeout(appelOeil, 600)

// ---- LE LECTEUR : la musique de l'accueil, ses touches pour tout le monde
// Les lits et leurs candidates, dans un ordre tiré au sort à l'ouverture :
// la première de l'ordre est LA musique de l'accueil — chargée tout de
// suite, jouée dès que le son est permis, notable telle quelle. Les touches
// la changent, l'arrêtent, la relancent. En jeu elle s'efface, et revient
// à l'accueil ; la bande-son ne repose plus sur un lit d'accueil gravé.
const jukebox = new Jukebox(PISTES_ECOUTE)
bande.litAccueil(jukebox.enCours()?.fichier ?? null)
const ecouteTitre = document.getElementById('ecoute-titre')
const ecouteLecture = document.getElementById('ecoute-lecture') as HTMLButtonElement | null
const ecouteAvisBoutons: { [K in Avis | 0]: HTMLButtonElement | null } = {
  1: document.getElementById('ecoute-plus') as HTMLButtonElement | null,
  0: document.getElementById('ecoute-neutre') as HTMLButtonElement | null,
  [-1]: document.getElementById('ecoute-moins') as HTMLButtonElement | null,
}
// L'AVIS PARTAGÉ (game/ecouteAvis.ts, domaine « ecoute » du magasin des
// réglages) : un avis par personne et par piste, le total en face. Ce
// qu'on tient en main, et ce qui attend d'être publié.
let avisEcoute: DocumentAvis = lisAvisEcoute(null)
let avisEcouteCharge = false
let avisEcouteRefuse = false
/** Les avis posés ici et pas encore au magasin, par fichier — ils priment
 *  sur tout ce qu'on relit, y compris un neutre (0) qui retire le sien. */
let avisEcouteModifies = new Map<string, { avis: Avis | 0; auteur: string; date: string }>()
function superposeAvis(base: DocumentAvis, modifs: typeof avisEcouteModifies): DocumentAvis {
  let doc = base
  for (const [f, m] of modifs) doc = poseAvis(doc, f, m.avis, m.auteur, m.date)
  return doc
}
function majEcoute(): void {
  const p = jukebox.enCours()
  // MON avis (celui de la borne) enfonce sa touche ; le titre dit la piste
  // chargée, son état (à l'arrêt, son coupé), le total et qui pense quoi —
  // la ligne se coupe, l'infobulle la garde entière
  const mien: Avis | 0 = p ? avisDe(avisEcoute, p.fichier, records.operator()) : 0
  const avis = p ? ligneAvis(avisEcoute, p.fichier) : ''
  if (ecouteTitre) {
    const suffixe = avisEcouteRefuse ? ' — avis non publié' : avisEcouteModifies.size > 0 ? ' …' : ''
    const etat = !jukebox.enLecture ? ' — à l’arrêt' : !audio.enabled ? ' — son coupé' : ''
    const bilan = ligneBilan(avisEcoute)
    ecouteTitre.textContent = !p
      ? 'aucune musique'
      : `${jukebox.rang()}/${jukebox.total} · ${p.titre}${p.enJeu ? '' : ' (candidate)'}${etat}${avis ? ` · ${avis}` : ''}${suffixe}`
    ecouteTitre.title = p ? [p.titre, avis, bilan].filter(Boolean).join('\n') : ''
  }
  ecouteLecture?.classList.toggle('actif', jukebox.enLecture)
  const courant = mien
  for (const v of [1, 0, -1] as const) {
    const b = ecouteAvisBoutons[v]
    if (!b) continue
    b.disabled = !p
    b.setAttribute('aria-pressed', p && courant === v ? 'true' : 'false')
  }
}
/** Le document publié, une fois, au démarrage — le lecteur est à tout le
 *  monde, ses avis aussi (deux fetch publics, aucune opération du magasin) ;
 *  et à la première touche si le réseau manquait. */
async function chargeAvisEcoute(): Promise<void> {
  if (avisEcouteCharge) return
  avisEcouteCharge = true
  const p = await fetchReglage('ecoute')
  if (!p) {
    avisEcouteCharge = false // pas de réseau : on réessaiera à la prochaine touche
    return
  }
  avisEcoute = superposeAvis(lisAvisEcoute(p.document), avisEcouteModifies)
  majEcoute()
}
void chargeAvisEcoute()
// LA PUBLICATION est différée et regroupée : trois touches coup sur coup
// (+1, non −1, finalement neutre) ne coûtent qu'une écriture au magasin
// (2 put + 1 list, cf. api/_magasin.ts). Avant d'écrire, on relit le
// document publié pour poser nos avis PAR-DESSUS — deux concepteurs qui
// trient en même temps ne s'effacent pas l'un l'autre (à la fenêtre près
// du cache de lecture du magasin, 15 s : accepté, ce sont des notes de
// tri, pas un registre).
let avisEcouteMinuterie = 0
let avisEcouteEnVol = false
async function publieAvisEcoute(): Promise<void> {
  if (avisEcouteEnVol || avisEcouteModifies.size === 0) return
  avisEcouteEnVol = true
  const posees = avisEcouteModifies
  avisEcouteModifies = new Map()
  const distant = await fetchReglage('ecoute')
  const doc = superposeAvis(distant ? lisAvisEcoute(distant.document) : avisEcoute, posees)
  const r = await pushReglage('ecoute', doc, auteurAvis(records.operator()))
  avisEcouteEnVol = false
  if (r) {
    // ce qui a été posé pendant l'écriture reste par-dessus le publié
    avisEcoute = superposeAvis(lisAvisEcoute(r.document), avisEcouteModifies)
    avisEcouteRefuse = false
    avisEcouteCharge = true
  } else {
    // refusé ou hors ligne : nos avis restent en main, le titre le dit, et
    // la prochaine touche retentera — sans écraser un avis posé depuis
    for (const [f, m] of posees) if (!avisEcouteModifies.has(f)) avisEcouteModifies.set(f, m)
    avisEcouteRefuse = true
  }
  majEcoute()
  if (r && avisEcouteModifies.size > 0) void publieAvisEcoute()
}
function voteEcoute(avis: Avis | 0): void {
  const p = jukebox.enCours()
  if (!p) return
  const m = { avis, auteur: auteurAvis(records.operator()), date: new Date().toISOString() }
  avisEcoute = poseAvis(avisEcoute, p.fichier, m.avis, m.auteur, m.date)
  avisEcouteModifies.set(p.fichier, m)
  avisEcouteRefuse = false
  majEcoute()
  window.clearTimeout(avisEcouteMinuterie)
  avisEcouteMinuterie = window.setTimeout(() => void publieAvisEcoute(), 800)
}
for (const v of [1, 0, -1] as const) ecouteAvisBoutons[v]?.addEventListener('click', () => voteEcoute(v))
/** Une touche du lecteur : la bande-son suit la piste chargée (ou se tait
 *  à l'arrêt), et le titre le dit. */
function joueEcoute(geste: 'suivant' | 'precedent' | 'lecture' | 'stop'): void {
  eveilAudio()
  void chargeAvisEcoute()
  if (geste === 'suivant') jukebox.suivant()
  else if (geste === 'precedent') jukebox.precedent()
  else if (geste === 'lecture') jukebox.joue()
  else jukebox.stop()
  bande.litAccueil(jukebox.enLecture ? (jukebox.enCours()?.fichier ?? null) : null)
  majEcoute()
}
document.getElementById('ecoute-lecture')?.addEventListener('click', () => joueEcoute('lecture'))
document.getElementById('ecoute-suiv')?.addEventListener('click', () => joueEcoute('suivant'))
document.getElementById('ecoute-prec')?.addEventListener('click', () => joueEcoute('precedent'))
document.getElementById('ecoute-stop')?.addEventListener('click', () => joueEcoute('stop'))
// quand le son revient, la piste part et le titre cesse de dire « son coupé »
bande.onLitAccueil = () => majEcoute()
majEcoute()

const homeRestartBtn = document.getElementById(
  'home-restart',
) as HTMLButtonElement
function closeHome(): void {
  if (requireName()) return // pas de plongée sans opérateur identifié
  // NAVIGATION DIRECTE (?tableau=N, outil de conception) : on entre dans
  // CETTE salle — le bouton ne doit pas renvoyer au module d'accueil.
  if (!hasPlayed && !auHub) {
    hasPlayed = true
    document.body.classList.add('playing')
    input.paused = false
    majAccueil()
    homeRestartBtn.hidden = false
    restart()
    return
  }
  // Une descente SAUVÉE attend et rien n'a encore été joué : le bouton
  // principal EST la reprise (au début de sa salle) — aucune fausse
  // manœuvre ne peut repartir de la salle 1 par réflexe.
  const save = runSauvee()
  if (!hasPlayed && save) {
    reprendreRun(save)
    return
  }
  if (!hasPlayed) {
    // Premier plongeon : le jeu COMMENCE AU HUB — la cuve d'entraînement
    // du module Méduse, sous l'œil des Créateurs. L'éveil s'y joue.
    entrerHub()
    return
  }
  rendPartie() // la salle reprend l'écran, telle qu'on l'a laissée
  document.body.classList.add('playing')
  input.paused = false // la fiche figeait l'essai : il repart
  majAccueil()
  homeRestartBtn.hidden = false
}

// Entrer au hub : le module d'accueil, joué SANS enjeu (pas de records,
// pas d'échantillon consommé). Son sas lance la run.
function entrerHub(): void {
  auHub = true
  testLevel = null
  fromEditor = false
  hasPlayed = true
  document.body.classList.add('playing')
  input.paused = false
  majAccueil()
  homeRestartBtn.hidden = false
  restart()
  montrerOnboard()
  lanceEveil() // la cryostase s'éveille dans la cuve d'entraînement
  // LE SCÉNARIO : l'ouverture froide (une seule fois dans la vie du
  // joueur) puis l'arrivée au hub — elles s'enchaînent si les deux
  // s'appliquent. C'est ici que vit le fil narratif du roguelike.
  if (NARRATION_HUB)
    void joueMoment('premier-lancement').then(() => joueMoment('avant-hub'))
}
// L'AVIS DU JOUEUR SUR UNE SALLE (game/avisSalles.ts) : le CARNET du poste
// — mes avis, et ceux qui attendent le magasin. La rangée du bilan
// (mbAvisOuvre, plus bas) n'écrit que là.
const CLE_AVIS_SALLES = 'sujet21-avis-salles-v1'
let carnetAvis: CarnetAvis = (() => {
  try {
    return lisCarnetAvis(localStorage.getItem(CLE_AVIS_SALLES))
  } catch {
    return lisCarnetAvis(null)
  }
})()
function gardeCarnetAvis(): void {
  try {
    localStorage.setItem(CLE_AVIS_SALLES, JSON.stringify(carnetAvis))
  } catch {
    // stockage plein ou interdit : l'avis tient jusqu'à la fin de la session
  }
}
// LA PUBLICATION EST GROUPÉE : un avis par salle franchie, publié à
// chaque bilan, coûterait 3 opérations du magasin par salle (2 put + 1
// list, api/_magasin.ts) sur les 2 000 du mois. Le carnet se verse d'UN
// coup : à la fin de la descente, au retour à la fiche, et au démarrage
// s'il reste de l'attente (onglet fermé en pleine descente). On RELIT le
// document publié avant d'écrire, et on pose notre attente par-dessus —
// sans lecture, pas d'écriture : hors ligne, publier ce qu'on a en main
// effacerait les avis de tous les autres. Deux postes qui publient dans la
// même fenêtre du cache de lecture du magasin peuvent encore s'écraser :
// accepté, comme pour l'avis sur une musique — c'est un sondage, pas un
// registre.
let avisSallesEnVol = false
async function publieAvisSalles(): Promise<void> {
  const envoi = carnetAvis.attente
  if (avisSallesEnVol || Object.keys(envoi).length === 0) return
  avisSallesEnVol = true
  try {
    const distant = await fetchReglage('avis-salles')
    if (!distant) return
    const auteur = auteurAvis(records.operator())
    const doc = elagueAvisSalles(superposeAttente(lisAvisSalles(distant.document), envoi, auteur))
    const r = await pushReglage('avis-salles', doc, auteur)
    if (!r) return // refusé : l'attente reste au carnet, la prochaine occasion retentera
    carnetAvis = carnetApresEnvoi(carnetAvis, envoi)
    gardeCarnetAvis()
  } finally {
    avisSallesEnVol = false
  }
}
void publieAvisSalles()

/** LA CUVE NAÎT AVEC SES SATELLITES (game/cuveAccueil.ts) : quelques
 *  boules du corps déjà en orbite, tirées au sort à CHAQUE ouverture — au
 *  chargement comme à chaque pause. Elles sont prises AU corps : n est le
 *  total, le corps en garde ce qui n'est pas en orbite. */
function peupleCuve(s: FluidSim, n: number): void {
  const billes = satellitesAccueil(Math.random, s.params.particleSpacing)
  s.spawnDisc(CUVE_ACCUEIL.spawn.x, CUVE_ACCUEIL.spawn.y, Math.max(1, n - billes.length), KIND_PLAYER)
  for (const b of billes) s.poseEgaree(b.x, b.y, b.vx, b.vy)
}
/** La fiche s'ouvre sur une partie : la partie part de côté, intacte, et
 *  la cuve de l'accueil prend l'écran avec sa propre simulation — neuve à
 *  chaque pause, comme au premier jour : 4,5 L, en eau, au centre. */
function montreCuvePause(): void {
  if (vitrinePause || !hasPlayed) return
  vitrinePause = {
    level,
    sim,
    cam: {
      x: camera.x,
      y: camera.y,
      zoom: camera.zoom,
      manualZoom: camera.manualZoom,
      manualPan: camera.manualPan,
    },
  }
  level = niveauExpanse(CUVE_ACCUEIL)
  poseLevel()
  // PAS createSim : il recouvre les réglages du banc par ceux de la salle et
  // repose les cartes imposées — la partie les retrouverait défaits. La
  // cuve n'a ni réglage ni carte : un solveur nu, son anneau, son corps.
  const s = new FluidSim(params, level.bounds, CAPACITY)
  appliqueMoteur(s)
  s.setLevel(level.boxes, level.sponges)
  peupleCuve(s, level.spawn.n)
  sim = s
  exposeSim()
  prevision = null // la ligne prédite était celle de la salle
}
/** La partie revient, telle qu'on l'a laissée : sa salle, sa simulation,
 *  sa caméra. Appelée avant tout ce qui fait jouer (reprendre, recommencer,
 *  quitter, essayer) — et la boucle la rappelle si la partie se remet à
 *  jouer par un autre chemin : jamais la cuve en pleine partie. */
function rendPartie(): void {
  const v = vitrinePause
  if (!v) return
  vitrinePause = null
  level = v.level
  poseLevel()
  sim = v.sim
  exposeSim()
  prevision = null
  camera.snapTo(v.cam.x, v.cam.y, v.cam.zoom)
  camera.manualZoom = v.cam.manualZoom
  camera.manualPan = v.cam.manualPan
}

// ---- LES ESCAPADES DE COMMUNAUTÉ : l'éditeur du joueur, une création jouée --
// Elles passent par les mêmes chemins que les essais du concepteur (l'éditeur,
// startTest), qui supposent une partie en cours : au retour, la fiche se
// croyait en PAUSE (REPRENDRE, RECOMMENCER, QUITTER) et la salle essayée —
// ou celle de l'expédition — restait figée derrière elle, ses pancartes
// comprises (le concepteur, 25/11). On retient donc à l'aller s'il y avait
// une partie, et on rend au retour la fiche exactement telle qu'elle était :
// sans partie, la cuve de l'accueil qui vit, comme au chargement.
let partieAvantCommunaute: boolean | null = null
/** À l'aller (éditeur du joueur, création jouée) : la première fois
 *  seulement — un ESSAYER dans l'éditeur ne doit pas l'écraser. */
function partCommunaute(): void {
  if (partieAvantCommunaute === null) partieAvantCommunaute = hasPlayed
}
/** Au retour : la fiche d'avant l'escapade. */
function reviensDeCommunaute(): void {
  const avant = partieAvantCommunaute ?? hasPlayed
  partieAvantCommunaute = null
  fromEditor = false
  testLevel = null
  hasPlayed = avant
  if (!avant) {
    // comme quitteAuMenu : la cuve de l'accueil, vivante, derrière la fiche
    document.body.classList.remove('playing')
    input.paused = false
    homeRestartBtn.hidden = true
  }
  // restart() AVANT openHome() : avec une partie, la fiche la range de côté
  // et montre la cuve ; sans partie, restart() pose la cuve lui-même
  restart()
  majBoutonsRun()
  openHome()
}

function openHome(): void {
  document.body.classList.remove('playing')
  appelOeil()
  void publieAvisSalles()
  // La fiche fige l'essai : revenir au menu, c'est faire une pause — la
  // cuve n'avance plus dans le dos du joueur.
  if (hasPlayed) input.paused = true
  montreCuvePause() // la pause montre la cuve ; la partie attend de côté
  homeRestartBtn.hidden = !hasPlayed
  majBoutonsRun() // et la fiche se relit (majAccueil)
}
// LE BOUTON PRINCIPAL : il n'y a qu'UNE descente et qu'une porte. Reprendre
// celle qui est sauvée, ou rejoindre le module — c'est son sas qui lance.
startBtn.addEventListener('click', () => {
  // une VRAIE partie commence (pas la reprise d'une création en pause) :
  // l'escapade de COMMUNAUTÉ retenue n'a plus cours
  if (testLevel === null) partieAvantCommunaute = null
  voieDuJourForcee = false // le réglage du plan décide, pas un bouton
  closeHome()
  majVoieHud()
})

// ---- L'EXPÉDITION SE SOUVIENT : la progression (salle atteinte, réserve,
// chrono) s'écrit au DÉBUT de chaque salle du parcours PRINCIPAL. On peut
// retourner au menu, fermer le jeu, revenir — et reprendre au début de la
// salle où on était. La RUN SECONDAIRE joue le même parcours (records
// comptés) sans JAMAIS toucher à cette sauvegarde : l'expédition
// principale reste à l'abri.
const CLE_RUN = 'sujet21-run-v1'
interface RunSauvee {
  index: number
  rang?: number // profondeur dans le plan (absente : vieilles sauvegardes)
  liters: number
  time: number
  vies: number
  conclues: number
  instruments: string[]
  xp: number
  livreTotal: number
  condensat?: number // la bourse de la run (absente : anciennes sauvegardes)
  memoireGagnee?: number // le butin de mémoire déjà gravé cette run
  economatVisite?: boolean // l'annexe du Semblable a-t-elle déjà servi ?
  carte?: unknown // où l'on en est sur la carte (descenteCarte.ts)
  essence?: number // l'essence maximale rognée par les sacrifices
  confinementDu?: number // les crans promis à la prochaine salle
  evenementsVus?: string[] // les rencontres déjà traversées
  primeSalle?: string // la prime de la salle en cours (voiesModule.ts)
  vues?: string[] // les tableaux déjà joués de la run, dans l'ordre des passages
  recolte?: unknown // la récolte du module en cours (game/recolte.ts, litRecolte)
}
function runSauvee(): RunSauvee | null {
  try {
    const d = JSON.parse(
      coffre.stockage.getItem(CLE_RUN) ?? 'null',
    ) as RunSauvee | null
    if (!d || typeof d.index !== 'number' || d.index < 1) return null
    return {
      index: Math.floor(d.index),
      liters: Number(d.liters) || 0,
      time: Number(d.time) || 0,
      // sauvegardes d'avant les vies : on reprend avec l'échantillon unique
      vies: Math.max(1, Math.min(VIES_MAX, Math.floor(Number(d.vies) || 1))),
      conclues: Math.max(0, Math.floor(Number(d.conclues) || 0)),
      instruments: Array.isArray(d.instruments)
        ? d.instruments.filter((x): x is string => typeof x === 'string')
        : [],
      xp: Math.max(0, Number(d.xp) || 0),
      livreTotal: Math.max(0, Number(d.livreTotal) || 0),
      // ces champs s'écrivaient sans jamais être RELUS : la reprise repartait
      // au rang de l'index, bourse vide, Économat oublié — ils reviennent
      rang: typeof d.rang === 'number' ? d.rang : undefined,
      condensat: typeof d.condensat === 'number' ? d.condensat : undefined,
      memoireGagnee: typeof d.memoireGagnee === 'number' ? d.memoireGagnee : undefined,
      economatVisite: typeof d.economatVisite === 'boolean' ? d.economatVisite : undefined,
      carte: d.carte,
      // une sauvegarde d'avant les salles événement : essence pleine, rien promis
      essence: typeof d.essence === 'number' ? d.essence : undefined,
      confinementDu: typeof d.confinementDu === 'number' ? d.confinementDu : undefined,
      evenementsVus: Array.isArray(d.evenementsVus)
        ? d.evenementsVus.filter((x): x is string => typeof x === 'string')
        : undefined,
      primeSalle: typeof d.primeSalle === 'string' ? d.primeSalle : undefined,
      vues: Array.isArray(d.vues) ? d.vues.filter((x): x is string => typeof x === 'string') : undefined,
      // lue telle quelle : litRecolte la valide à la reprise
      recolte: d.recolte,
    }
  } catch {
    return null
  }
}
function sauveRun(): void {
  // seule l'expédition PRINCIPALE s'écrit — et seulement passée la salle 1
  // (une partie à peine commencée n'a rien à sauver ; y revenir efface).
  // Le hub, hors run, ne touche jamais à la sauvegarde.
  if (testLevel || auHub) return
  try {
    if (levelIndex < 1) coffre.stockage.removeItem(CLE_RUN)
    else
      coffre.stockage.setItem(
        CLE_RUN,
        JSON.stringify({
          index: levelIndex,
          rang: voieRang,
          liters: run.bonbonneLiters,
          time: run.runTime,
          vies: run.vies,
          conclues: run.conclues,
          instruments: run.instruments,
          xp: run.xp,
          livreTotal: run.livreTotal,
          condensat,
          memoireGagnee: run.memoireGagnee,
          economatVisite: economatVisiteCetteRun,
          carte: carteRun,
          essence: run.essence,
          confinementDu: run.confinementDu,
          evenementsVus: run.evenementsVus,
          // le registre des salles vues survit à la reprise : il ne vivait
          // qu'en mémoire, et une run reprise reproposait tout le pool
          vues: [...voieVues],
          primeSalle: run.primeSalle ?? undefined,
          recolte: run.recolte,
        }),
      )
  } catch {
    // stockage indisponible : la reprise attendra
  }
  majBoutonsRun()
}
function effaceRun(): void {
  try {
    coffre.stockage.removeItem(CLE_RUN)
  } catch {
    // sans gravité
  }
  majBoutonsRun()
}
function reprendreRun(save: RunSauvee): void {
  sauveEssai = null // la run d'avant l'essai n'est plus celle qu'on joue
  auHub = false
  testLevel = null
  fromEditor = false
  levelIndex = Math.min(save.index, playedLevels().length - 1)
  // le rang de la descente : celui de la sauvegarde, ou l'index à défaut
  voieRang = Math.max(0, Math.round(save.rang ?? save.index))
  run.bonbonneLiters = save.liters
  run.runTime = save.time
  run.vies = save.vies
  run.conclues = save.conclues
  run.instruments = save.instruments.slice()
  run.xp = save.xp
  run.livreTotal = save.livreTotal
  condensat = Math.max(0, Math.round(save.condensat ?? 0))
  run.memoireGagnee = Math.max(0, Math.round(save.memoireGagnee ?? 0))
  economatIntercalaire = null
  minijeuIntercalaire = null
  minijeuForce = false
  economatVisiteCetteRun = save.economatVisite ?? false
  carteRun = litEtatCarteRun(save.carte, carte)
  // l'essence rognée par les sacrifices survit à la reprise — sinon un
  // sacrifice se rendrait en fermant l'onglet
  run.essence = Math.max(essencePlancher(), Math.min(1, save.essence ?? 1))
  run.confinementDu = Math.max(0, Math.round(save.confinementDu ?? 0))
  run.evenementsVus = (save.evenementsVus ?? []).slice()
  run.primeSalle = PRIMES.includes(save.primeSalle as PrimeNoeud) ? (save.primeSalle as PrimeNoeud) : null
  // le compte du module reprend où il en était — ou repart d'ici si la
  // sauvegarde date d'avant lui (le bilan sous-comptera, sans rien inventer)
  run.recolte = litRecolte(save.recolte, carteRun.module, run.instruments, paliersAtteints(run.xp))
  // LE REGISTRE DES SALLES VUES : celui de la sauvegarde ; à défaut (une
  // sauvegarde d'avant lui), au moins les salles du module en cours, que
  // la récolte a retenues — mieux qu'un pool qui repropose tout
  voieVues.clear()
  for (const code of save.vues ?? run.recolte.salles.map((x) => x.code)) voieVues.add(code)
  hasPlayed = true
  document.body.classList.add('playing')
  input.paused = false
  majAccueil()
  homeRestartBtn.hidden = false
  appliqueProvisions() // les provisions du comptoir valent aussi à la reprise
  restart()
  lanceEveil()
  majBoutonsRun()
}
function majBoutonsRun(): void {
  const btnAband = document.getElementById(
    'start-abandon',
  ) as HTMLButtonElement | null
  if (btnAband) {
    // seulement quand une run est EN COURS : au labo il n'y a rien à quitter,
    // et un essai d'éditeur se referme par son propre chemin
    btnAband.hidden = auHub || !!testLevel || !hasPlayed
    if (btnAband.hidden) {
      btnAband.classList.remove('arme')
      btnAband.textContent = 'QUITTER'
    }
  }
  // hors partie, le bouton dit ce qu'il fera : reprendre la descente
  // sauvée, ou en commencer une (par le module et son sas)
  majAccueil()
}

// ---- L'ACCUEIL : le verbe, les lieux et leurs valeurs (game/accueil.ts).
// La seule écriture des libellés de la fiche. On l'appelle quand l'état
// change d'un coup (ouverture, fermeture, reprise) ; la boucle la relit
// tant que la fiche est à l'écran (accueilPerime, ou chaque seconde) : les
// écrans qu'elle ouvre changent ce qu'elle dit — un orbe tissé, une fiole
// équipée — et personne ne prévient la fiche en les refermant.
// ---- L'ANNONCE DES NOUVEAUTÉS (game/annonce.ts) ----------------------------
// Une fois par emplacement, par-dessus la fiche : trois cartes à feuilleter.
// Vue = fermée (la croix, B, Échap, le fond, ou l'un des deux boutons qui
// mènent droit à COMMUNAUTÉ) : on la retient dans le coffre, comme le
// voyant du codex.
const annonceEl = document.getElementById('annonce') as HTMLDivElement
let annonceCarte = 0
function annoncesVues(): string[] {
  try {
    return lisAnnoncesVues(coffre.stockage.getItem(CLE_ANNONCES_VUES))
  } catch {
    return []
  }
}
function peintAnnonce(): void {
  const corps = document.getElementById('an-corps')
  if (!corps) return
  corps.innerHTML = rendCarteAnnonce(ANNONCE_COMMUNAUTE, annonceCarte)
  // le focus sur le bouton qui avance : Entrée, ou A à la manette, feuillette
  corps.querySelector<HTMLElement>('.an-actions .primary')?.focus({ preventScroll: true })
}
function ouvreAnnonce(): void {
  annonceCarte = 0
  peintAnnonce()
  annonceEl.hidden = false
}
function fermeAnnonce(): void {
  if (annonceEl.hidden) return
  annonceEl.hidden = true
  try {
    coffre.stockage.setItem(CLE_ANNONCES_VUES, JSON.stringify(marqueAnnonceVue(annoncesVues(), ANNONCE_COMMUNAUTE.id)))
  } catch {
    // stockage refusé : elle reviendra, rien de grave
  }
}
function feuillette(i: number): void {
  annonceCarte = Math.max(0, Math.min(i, ANNONCE_COMMUNAUTE.cartes.length - 1))
  peintAnnonce()
}
annonceEl.addEventListener('click', (e) => {
  const cible = e.target as HTMLElement
  // un clic sur le fond (hors de la boîte) referme
  if (cible === annonceEl) return fermeAnnonce()
  const b = cible.closest<HTMLElement>('button')
  if (!b) return
  if (b.id === 'an-fermer') fermeAnnonce()
  else if (b.id === 'an-suiv') feuillette(annonceCarte + 1)
  else if (b.id === 'an-prec') feuillette(annonceCarte - 1)
  else if (b.dataset.carte !== undefined) feuillette(Number(b.dataset.carte))
  else if (b.id === 'an-editeur') {
    fermeAnnonce()
    document.getElementById('home-atelier')?.click()
  } else if (b.id === 'an-creations') {
    fermeAnnonce()
    document.getElementById('home-creations')?.click()
  }
})
// au clavier : les flèches feuillettent, Échap referme — en CAPTURE, pour
// que la fiche (qui écoute Échap) ne réagisse pas en même temps
window.addEventListener(
  'keydown',
  (e) => {
    if (annonceEl.hidden) return
    if (e.key === 'Escape') fermeAnnonce()
    else if (e.key === 'ArrowRight') feuillette(annonceCarte + 1)
    else if (e.key === 'ArrowLeft') feuillette(annonceCarte - 1)
    else return
    e.preventDefault()
    e.stopImmediatePropagation()
  },
  true,
)

const CLE_CODEX_VU = 'sujet21-accueil-codex-vu'
function codexVu(): number {
  try {
    return Math.max(0, Number(coffre.stockage.getItem(CLE_CODEX_VU)) || 0)
  } catch {
    return 0
  }
}
let accueilLu = 0 // l'instant de la dernière relecture (performance.now)
function ecritSiChange(el: Element | null, texte: string): void {
  if (el && el.textContent !== texte) el.textContent = texte
}
function majAccueil(): void {
  accueilPerime = false
  accueilLu = performance.now()
  const homeEl = document.getElementById('home')
  if (!homeEl) return
  // une partie tourne derrière : la fiche est une PAUSE (le titre le dit)
  homeEl.classList.toggle('pause', hasPlayed)
  const save = hasPlayed ? null : runSauvee()
  const enDescente = hasPlayed && !auHub && !testLevel
  const verbe = verbeAccueil({
    pause: hasPlayed,
    enDescente,
    rang: enDescente ? voieRang : save ? (save.rang ?? save.index) : null,
    total: longueurRun(),
  })
  ecritSiChange(document.getElementById('acc-verbe-nom'), verbe.nom)
  ecritSiChange(document.getElementById('acc-verbe-detail'), verbe.detail)
  // LA FICHE GRANDIT AVEC LA PARTIE : au tout premier lancement, un nouveau
  // venu n'a qu'une chose à faire. Le reste paraît dès que la partie a
  // laissé une trace — ou tout de suite pour le concepteur.
  const progression =
    hasPlayed ||
    !!save ||
    eveilJoue() ||
    codex.compte() > 0 ||
    records.memoire() > 0 ||
    document.body.classList.contains('concepteur')
  const devise = document.getElementById('acc-devise')
  if (devise) devise.hidden = progression
  // l'annonce des nouveautés : une fois, quand COMMUNAUTÉ paraît dans le rail
  // (dès le premier lancement depuis le 25/11 : LIEUX_PREMIER_LANCEMENT)
  const communauteVisible = progression || LIEUX_PREMIER_LANCEMENT.includes('home-communaute')
  if (
    annonceEl.hidden &&
    !document.body.classList.contains('playing') &&
    annonceAMontrer(ANNONCE_COMMUNAUTE, { vues: annoncesVues(), lieuVisible: communauteVisible, enPause: hasPlayed })
  ) {
    ouvreAnnonce()
  }
  const etatCarte = enDescente ? carteRun : save?.carte ? litEtatCarteRun(save.carte, carte) : null
  const valeurs = valeursLieux({
    orbes: records.orbes().length,
    fiolesEquipees: records.fiolesEquipees().length,
    fiolesLogements: FIOLES_SLOTS,
    codexConnues: codex.compte(),
    codexTotal: fichesCodex().length,
    codexVu: codexVu(),
    module: etatCarte ? (carte.modules.find((m) => m.id === etatCarte.module)?.nom ?? '') : '',
    recordSalles: records.expedition()?.tableaux ?? 0,
    emplacement: coffre.actif,
  })
  const communaute = valeursCommunaute({
    sallesAtelier: lisSalles(coffre.stockage.getItem(CLE_ATELIER_SALLES)).length,
    creationsPubliees: mesCreations().length,
  })
  for (const id of SOUS_LIEUX_COMMUNAUTE) {
    ecritSiChange(document.getElementById(id)?.querySelector('small') ?? null, communaute[id])
  }
  for (const id of LIEUX_ACCUEIL) {
    const b = document.getElementById(id)
    if (!b) continue
    b.hidden = !progression && !LIEUX_PREMIER_LANCEMENT.includes(id)
    ecritSiChange(b.querySelector('small'), valeurs[id].val)
    const voyant = b.querySelector<HTMLElement>('.acc-voyant')
    if (voyant) voyant.hidden = !valeurs[id].neuf
  }
}
// Abandonner : en DEUX temps (l'expédition en cours se perd — un clic de
// travers ne doit pas l'emporter). Le second clic renvoie au labo.
document.getElementById('start-abandon')?.addEventListener('click', (e) => {
  const b = e.currentTarget as HTMLButtonElement
  if (!b.classList.contains('arme')) {
    b.classList.add('arme')
    b.textContent = 'CONFIRMER — LA DESCENTE SERA PERDUE'
    return
  }
  b.classList.remove('arme')
  b.textContent = 'QUITTER'
  quitteAuMenu()
})
// au chargement, la fiche est déjà à l'écran : les boutons disent tout de
// suite s'il y a une expédition à reprendre
majBoutonsRun()
// Recommencer depuis la fiche : on referme, on relance le tableau courant
homeRestartBtn.addEventListener('click', () => {
  if (requireName()) return
  document.body.classList.add('playing')
  input.paused = false
  majAccueil()
  resetAction()
})
// Un essai HORS EXPÉDITION : un tableau (ou une file de tableaux) joué à
// part, sans toucher aux registres. Sert au prototype 21-A bis (depuis le
// banc) et aux salles laser (bouton de la fiche) — la file enchaîne les
// tableaux au sas, comme une mini-expédition d'essai.
// ---- Les cinématiques : le lecteur plein écran, branché sur la bande-son.
// La file d'essai est MIXTE : une étape est un tableau OU une cinématique —
// l'ouverture jouable enchaînera exactement ainsi (planches, puis la cuve).
const lecteurCine = new LecteurCinematique(el('cine'), {
  bruitage: (n) => bande.bruitage(n as Bruitage),
  ponctuation: (n) => bande.ponctuation(n as Ponctuation),
  // null : la cinématique rend la main — le lit du tableau courant reprend
  piste: (n) =>
    bande.setAmbiance(
      n === null
        ? ((level.ambiance as Piste | undefined) ?? null)
        : (n as Piste),
    ),
})
function lireCine(cine: CinematiqueDef): Promise<void> {
  const pause = input.paused
  input.paused = true // aucun geste de jeu ne traverse l'écran de cinématique
  return lecteurCine.joue(cine).then(() => {
    input.paused = pause
  })
}
// Les cinématiques ANCRÉES aux tableaux (cineAvant/cineApres, zones
// déclencheuses) référencent un CODE : cherché parmi les livrées, puis les
// cinématiques du poste (montage), puis la bibliothèque PARTAGÉE — un code
// inconnu est ignoré sans bruit.
let cinesPartagees: CinematiqueDef[] = []
// LE SCÉNARIO : le fil narratif hors tableaux (avant le hub, au lancement
// d'une run, à la défaite…). Le poste garde le dernier connu ; la version
// PARTAGÉE fait foi dès qu'elle arrive.
let scenario: ScenarioDef = avecScenarioLivre(chargeScenario())
fetchBibliotheque().then((biblio) => {
  if (!biblio) return
  cinesPartagees = biblio.cines.map((s) => s.cine)
  if (biblio.scenario) {
    scenario = avecScenarioLivre(biblio.scenario)
    sauveScenario(biblio.scenario) // hors ligne la prochaine fois, il est là
  }
})
function lireCineParCode(code: string): Promise<void> {
  const cible = code.trim().toLowerCase()
  const cine = [
    ...CINEMATIQUES_LIVREES,
    ...chargeCinematiques(),
    ...cinesPartagees,
  ].find((c) => c.code.trim().toLowerCase() === cible)
  return cine ? lireCine(cine) : Promise.resolve()
}
// L'état du jeu que les conditions du scénario interrogent — tout existe
// déjà ailleurs, on ne fait que le présenter.
function etatScenario(): EtatScenario {
  return {
    runs: Math.max(0, records.essaiNumber() - 1),
    salleMax: records.expedition()?.tableaux ?? 0,
    condensat,
    // seuls les fragments du RÉCIT comptent (les fins, les marqueurs, non)
    decouvertes: fragmentsVus(journalCourant(), records.decouvertesVues()),
    revelation: revelationAtteinte(journalCourant(), records.decouvertesVues()),
    denouement: denouementAtteint(journalCourant(), records.decouvertesVues()),
    trophee: (id) => trophees.gagne(id),
  }
}
/**
 * Joue la cinématique que le scénario retient pour ce moment, s'il y en a
 * une. Premier match gagne ; une règle « une seule fois » est mémorisée
 * DÈS le déclenchement (sauter la cinématique ne la fait pas revenir).
 */
function joueMoment(moment: MomentScenario): Promise<void> {
  const regle = choisitRegle(scenario, moment, etatScenario(), chargeVues())
  if (!regle) return Promise.resolve()
  if (regle.uneFois) noteVue(regle.id)
  return lireCineParCode(regle.cine)
}

// ---- LES SÉQUENCES IN-MAP : la mise en scène DANS le tableau. Le
// séquenceur dit ce qui doit être vrai (teinte des lampes, secousse,
// carte, brèches ouvertes) ; le jeu applique, ici et à chaque image.
const sequenceur = new Sequenceur({
  bruitage: (n) => bande.bruitage(n as Bruitage),
  ponctuation: (n) => bande.ponctuation(n as Ponctuation),
  piste: (n) => bande.setAmbiance(n as Piste),
  cinematique: (code) => lireCineParCode(code),
})
;(window as unknown as { __seq: Sequenceur }).__seq = sequenceur
;(window as unknown as { __repare: (id: string) => void }).__repare =
  tenteReparation
/** Une séquence par son code : livrée, puis celles du poste. */
function trouveSequence(code: string): SequenceDef | null {
  const cible = code.trim().toLowerCase()
  return (
    [SEQUENCE_ALERTE, ...sequencesJouees()].find(
      (s) => s.code.trim().toLowerCase() === cible,
    ) ?? null
  )
}
function demarreSequence(code: string): void {
  const seq = trouveSequence(code)
  if (seq) sequenceur.demarre(seq)
}
// La carte de séquence : un bandeau discret, dans le monde du jeu
const carteSeqEl = el('carte-seq')
let carteSeqTexte = ''
/** Applique à l'écran ce que le séquenceur tient pour vrai. */
function appliqueSequence(): void {
  if (sequenceur.etat.carte !== carteSeqTexte) {
    carteSeqTexte = sequenceur.etat.carte
    carteSeqEl.textContent = carteSeqTexte
    carteSeqEl.classList.toggle('visible', !!carteSeqTexte)
  }
  document.body.classList.toggle('secousse', sequenceur.etat.secousse)
}
/** Les lampes du tableau, teintées par la séquence s'il y a lieu. On ne
 *  touche JAMAIS aux données du tableau : c'est une copie de rendu. */
function lumieresVives(): LumiereDef[] {
  const base = level.lumieres ?? []
  const { teinte, gain } = sequenceur.etat
  if (!teinte && gain === 1) return base
  return base.map((l) => ({
    ...l,
    couleur: teinte ?? l.couleur,
    intensite: (l.intensite ?? 1) * gain,
  }))
}

// Déclencheurs déjà joués dans l'essai en cours (réarmés par restart)
const cinesVues = new Set<string>()
// Le tableau dont la cinématique d'entrée a été jouée : un R sur place ne
// doit pas la rejouer, seule l'ARRIVÉE dans un autre tableau la relance.
let cineNiveauVu: LevelDef | null = null
function estCine(e: LevelDef | CinematiqueDef): e is CinematiqueDef {
  return 'planches' in e
}
// Joue les cinématiques en tête de file (il peut y en avoir plusieurs à la
// suite), puis rend la main au tableau qui suit.
function joueCinesEnTete(puis: () => void): void {
  const tete = testQueue[0]
  if (tete && estCine(tete)) {
    testQueue.shift()
    void lireCine(tete).then(() => joueCinesEnTete(puis))
    return
  }
  puis()
}
function startTest(etapes: (LevelDef | CinematiqueDef)[]): void {
  if (requireName()) {
    openHome() // le champ du nom s'ouvre dans le voile des registres, sur la fiche
    return
  }
  testQueue = etapes.slice()
  fromEditor = false
  // tout nouveau départ désarme le retour-planche : seule la carte ⏵ le
  // ré-arme, juste après cet appel (et de même le retour aux créations)
  fromPlanche = false
  fromCreation = null
  document.getElementById('planche-retour')?.setAttribute('hidden', '')
  ouvreEssai()
  hasPlayed = true
  // « playing » d'abord : restart() se charge alors lui-même du plan large et
  // du carton de journal — sinon les deux se jouaient en double, en décalé.
  document.body.classList.add('playing')
  input.paused = false
  majAccueil()
  homeRestartBtn.hidden = false
  joueCinesEnTete(() => {
    const lv = testQueue.shift()
    if (!lv || estCine(lv)) {
      // la file ne contenait que des cinématiques : retour à la fiche
      testLevel = null
      openHome()
      return
    }
    testLevel = lv
    restart()
    montrerOnboard() // premier contact tactile : la prise en main d'abord
    lanceEveil() // premier contact tout court : l'éveil d'abord
  })
}
function startBisTest(): void {
  startTest([TABLEAU_1BIS])
}
// La bibliothèque d'images : import (recompressé WebP), catalogue partagé,
// sélecteur pour les planches — accessible de l'éditeur et du montage
const imagerie = new Imagerie(el('imagerie'), {
  auteur: () => records.operator(),
})
document
  .getElementById('ed-images')
  ?.addEventListener('click', () => imagerie.open())
// La table de montage des cinématiques : l'écran où le concepteur a la
// main — planches, effets, sons, lecture immédiate, export/import, partage.
const montage = new TableMontage(el('montage'), {
  livrees: CINEMATIQUES_LIVREES,
  lire: (c) => lireCine(c),
  auteur: () => records.operator(),
  choisirImage: (rend) => imagerie.open(rend),
  surPartagees: (liste) => {
    cinesPartagees = liste
  },
  surScenario: (s) => {
    scenario = s
  },
  trophees: TROPHEES.map((t) => ({ id: t.id, nom: t.nom })),
  sequencesPartage: {
    publiees: () => sequencesPubliees(),
    publie: async (seqs) => {
      const p = await pushReglage('sequences', { sequences: seqs }, records.operator() || 'anonyme')
      if (p) poseSequencesPubliees(p.document)
      return p !== null
    },
    retire: async () => {
      const ok = await deleteReglage('sequences')
      if (ok) poseSequencesPubliees(null)
      return ok
    },
  },
})
// …et depuis l'éditeur aussi : la table s'ouvre PAR-DESSUS lui (z-index),
// on compose la cinématique puis on branche son code dans le tableau
document
  .getElementById('ed-montage')
  ?.addEventListener('click', () => montage.open())
// Sondes de conception/test : jouer une cinématique arbitraire, lire l'état
;(
  window as unknown as { __lireCine: (c: unknown) => Promise<void> }
).__lireCine = (c) => lireCine(c as CinematiqueDef)
;(window as unknown as { __cineActif: () => boolean }).__cineActif = () =>
  lecteurCine.actif
// ---- Éditeur de tableaux ----
// Il se superpose au jeu ; « Essayer » repasse par le même chemin que le
// prototype (testLevel), donc un tableau édité se joue avec toutes les
// mécaniques, sans toucher à l'expédition ni aux registres.
// « Essayer » vient-il de l'éditeur ? Si oui, on doit pouvoir y retourner
// d'un geste, à tout instant — y compris depuis l'écran de fin d'essai.
let fromEditor = false
// L'ESSAI DE L'ATELIER publie-t-il la salle à la sortie atteinte ? (le bouton
// « ESSAYER ET PUBLIER » oui, « ESSAYER » non — un essai pour soi)
let essaiPublie = false
// …et LA SALLE TELLE QUE L'ATELIER L'A ENVOYÉE, figée au lancement : c'est
// elle qui se publie, jamais l'objet que le jeu charge — l'atelier compare
// son brouillon à la version en ligne, elles doivent être identiques
let salleAtelier: LevelDef | null = null

// ---- LE CHARGEMENT DE L'ATELIER ------------------------------------------
// Les outils du concepteur — l'éditeur de tableaux, l'éditeur de la carte,
// le banc de réglage (Tweakpane) — ne sont plus dans le paquet de départ :
// import() les fait venir à la PREMIÈRE demande, en morceaux séparés par
// Vite. Avant, ils étaient importés et construits au chargement du module :
// un joueur qui n'ouvrait jamais le mode concepteur téléchargeait et
// exécutait quand même dix mille lignes (paquet principal mesuré à 1 269 ko
// avant, voir le commit). Entre le clic et l'outil, un mot à l'écran dit ce
// qui se passe : sur un réseau lent, un bouton qui ne répond pas est un
// bouton cassé. Et si le morceau ne vient pas (réseau coupé, cache
// périmé), on le dit au lieu de se taire. Le mot demande de RECHARGER LA
// PAGE, pas de réessayer : un module dont la lecture a échoué reste noté
// en échec par le navigateur pour toute la vie de la page — un second
// import() de la même adresse retombe aussitôt sur la même erreur, sans
// rien redemander au réseau (vérifié en navigateur : le second appui
// rendait le même mot, le rechargement ouvrait l'outil).
const atelierChargementEl = document.getElementById('atelier-chargement') as HTMLDivElement | null
let atelierChargementTimer = 0
// les chargements EN VOL, par nom : le cartouche est unique, il dit celui qui
// reste quand un autre a fini, et ne s'efface qu'au dernier
const atelierEnVol = new Set<string>()
// « l’éditeur de tableaux » → « L’éditeur de tableaux se charge… » : le nom
// garde son article, la phrase commence par lui
const majuscule = (quoi: string): string => quoi.charAt(0).toUpperCase() + quoi.slice(1)
/** Peint l'état courant : un échec affiché garde la main (son minuteur
 *  l'effacera), sinon le prochain chargement en vol, sinon rien. */
function peintAtelierChargement(): void {
  if (!atelierChargementEl || atelierChargementEl.classList.contains('echec')) return
  const suivant = atelierEnVol.values().next()
  if (suivant.done) {
    atelierChargementEl.hidden = true
    return
  }
  atelierChargementEl.textContent = `${majuscule(suivant.value)} se charge…`
  atelierChargementEl.hidden = false
}
async function chargeAtelier<T>(quoi: string, charge: () => Promise<T>): Promise<T | null> {
  // une nouvelle demande efface un échec affiché : c'est un nouveau geste
  window.clearTimeout(atelierChargementTimer)
  atelierChargementEl?.classList.remove('echec')
  atelierEnVol.add(quoi)
  peintAtelierChargement()
  try {
    const r = await charge()
    atelierEnVol.delete(quoi)
    peintAtelierChargement()
    return r
  } catch (e) {
    atelierEnVol.delete(quoi)
    console.error(`chargement de ${quoi}`, e)
    if (atelierChargementEl) {
      atelierChargementEl.textContent = `${majuscule(quoi)} n’a pas pu se charger — vérifiez le réseau, puis rechargez la page.`
      atelierChargementEl.classList.add('echec')
      atelierChargementEl.hidden = false
      atelierChargementTimer = window.setTimeout(() => {
        atelierChargementEl.classList.remove('echec')
        peintAtelierChargement()
      }, 6000)
    }
    return null
  }
}
/** Un outil chargé UNE FOIS : la première demande le fabrique, les suivantes
 *  rendent la même instance ; une demande pendant le chargement rejoint la
 *  promesse en cours ; un échec oublie le chargeur (le mot est déjà dit). */
function chargeUneFois<T>(quoi: string, fabrique: () => Promise<T>): () => Promise<T | null> {
  let instance: T | null = null
  let enCours: Promise<T | null> | null = null
  return () => {
    if (instance) return Promise.resolve(instance)
    if (enCours) return enCours
    enCours = chargeAtelier(quoi, fabrique).then((x) => {
      if (x) instance = x
      else enCours = null
      return x
    })
    return enCours
  }
}

let editor: LevelEditor | null = null
/** L'éditeur de tableaux, construit au premier appel — null si le morceau
 *  n'a pas pu venir (le mot d'échec est déjà à l'écran). */
const chargeEditeur = chargeUneFois('l’éditeur de tableaux', async () => {
    const { LevelEditor } = await import('./editor/editor')
    const ed = new LevelEditor(el('editor'), {
      // les portées dessinées (aspiration du sas, auras, rails) suivent le banc
      params: () => params,
      play: (lvl, opts) => {
        testLevel = lvl
        fromEditor = true
        // l'atelier : « ESSAYER ET PUBLIER » publie à la sortie, « ESSAYER » non
        essaiPublie = opts?.publier === true
        salleAtelier = structuredClone(lvl)
        ouvreEssai()
        hasPlayed = true
        ed.close()
        document.body.classList.add('playing')
        input.paused = false
        restart()
      },
      quit: () => {
        ed.close()
        fromEditor = false
        testLevel = null
        // le joueur rentre de COMMUNAUTÉ : la fiche telle qu'il l'avait laissée
        if (ed.profil === 'joueur') {
          reviensDeCommunaute()
          return
        }
        // L'ORDRE COMPTE : restart() repose la salle, PUIS la fiche range la
        // partie de côté et montre la cuve (montreCuvePause). Dans l'autre
        // ordre, restart() effaçait la cuve tout juste posée (rendPartie) et
        // la salle restait figée derrière la fiche, pancartes comprises (le
        // concepteur, 25/11 : « l'accueil est tout bugué »)
        restart()
        openHome()
      },
      operator: () => records.operator(),
      // les menus déroulants de l'éditeur : les VRAIES cinématiques et séquences
      // connues du poste — livrées, composées ici, et partagées en ligne
      cines: () =>
        [...CINEMATIQUES_LIVREES, ...chargeCinematiques(), ...cinesPartagees]
          .filter((c, i, t) => t.findIndex((o) => o.code === c.code) === i)
          .map((c) => ({ code: c.code, titre: c.titre })),
      sequences: () =>
        [SEQUENCE_ALERTE, ...sequencesJouees()]
          .filter((s, i, t) => t.findIndex((o) => o.code === s.code) === i)
          .map((s) => ({ code: s.code, titre: s.titre })),
      // les biomes de la carte de la station : le champ Biome du tableau
      biomes: () => biomesProposes(),
      libraryChanged: (levels) => {
        libraryLevels = levels.map((s) => s.level)
        renderRegistres()
        updateLibraryButton()
        renderSalles()
      },
      // l'éditeur n'ordonne plus lui-même : son bouton renvoie à LA PLANCHE
      planche: () => void ouvrePlanche(),
      // L2 tenu = Maj : la multi-sélection au Steam Deck (trackpad droit en
      // souris, aucune touche Maj sous la main)
      modMulti: () => manette.ltVal > 0.5,
      // l'atelier du joueur range ses salles dans le coffre de l'emplacement
      stockageAtelier: () => coffre.stockage,
    })
    editor = ed
    // la bibliothèque que la planche a déjà reçue du serveur : l'éditeur
    // l'adopte telle quelle (re-télécharger tomberait sur le cache, 60 s)
    if (plancheTous.length > 0) ed.adopteBibliotheque(plancheTous)
    return ed
})

// Un élément ne défile de côté que s'il l'a déclaré : « hidden » (ou
// « visible ») refuse la molette et l'ascenseur, mais PAS l'écriture de
// scrollLeft — la garde est donc à faire ici, avant chaque écriture.
function defileDeCote(el: HTMLElement): boolean {
  return /(auto|scroll)/.test(getComputedStyle(el).overflowX)
}

// ---- Les panneaux de l'éditeur se TIRENT au doigt --------------------------
// Steam Deck, trackpad gauche en souris : presser n'importe où dans le
// panneau et GLISSER — le contenu suit le geste, convention tactile (on tire
// le contenu, pas l'ascenseur : glisser vers le haut fait monter le bas de
// la liste). Un clic sans glissement reste un clic ; passé 6 px, le geste
// devient défilement et le clic qui suivrait est avalé.
function glisseAuDoigt(zone: HTMLElement): void {
  let suivi: {
    id: number
    x0: number
    y0: number
    cible: HTMLElement
    top0: number
    left0: number
    // le panneau accepte-t-il de défiler DE CÔTÉ ? Un panneau en
    // « overflow-x: hidden » n'a ni ascenseur ni molette pour revenir, mais
    // scrollLeft s'y écrit quand même : c'est ainsi qu'un glisser un peu
    // oblique poussait la palette hors champ — et rien ne la ramenait.
    lateral: boolean
    engage: boolean
  } | null = null
  let avaleClic = false
  // la zone à défiler : le défilable le plus proche du point pressé (la
  // liste des tableaux a son propre ascenseur, imbriqué dans le panneau)
  const defilable = (depart: HTMLElement): HTMLElement => {
    let n: HTMLElement | null = depart
    while (n) {
      if (n.scrollHeight > n.clientHeight + 1) {
        const s = getComputedStyle(n)
        if (/(auto|scroll)/.test(s.overflowY)) return n
      }
      if (n === zone) break
      n = n.parentElement
    }
    return zone
  }
  zone.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    avaleClic = false
    const t = e.target as HTMLElement
    if (t.closest('input, select, textarea')) return // les champs d'abord
    suivi = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      cible: defilable(t),
      top0: 0,
      left0: 0,
      lateral: false,
      engage: false,
    }
    suivi.top0 = suivi.cible.scrollTop
    suivi.left0 = suivi.cible.scrollLeft
    suivi.lateral = defileDeCote(suivi.cible)
  })
  zone.addEventListener('pointermove', (e) => {
    if (!suivi || e.pointerId !== suivi.id) return
    const dx = e.clientX - suivi.x0
    const dy = e.clientY - suivi.y0
    if (!suivi.engage) {
      if (Math.hypot(dx, dy) < 6) return
      suivi.engage = true
      try {
        zone.setPointerCapture(e.pointerId)
      } catch {
        // pointeur déjà relâché ou simulé : le glissement marche sans capture
      }
    }
    suivi.cible.scrollTop = suivi.top0 - dy
    if (suivi.lateral) suivi.cible.scrollLeft = suivi.left0 - dx
    e.preventDefault()
  })
  const finit = (e: PointerEvent): void => {
    if (!suivi || e.pointerId !== suivi.id) return
    avaleClic = suivi.engage // le glissement ne doit pas cliquer en se posant
    suivi = null
  }
  zone.addEventListener('pointerup', finit)
  zone.addEventListener('pointercancel', finit)
  zone.addEventListener(
    'click',
    (e) => {
      if (avaleClic) {
        avaleClic = false
        e.preventDefault()
        e.stopPropagation()
      }
    },
    true,
  )
}
for (const p of Array.from(
  document.querySelectorAll<HTMLElement>('#editor .ed-side'),
))
  glisseAuDoigt(p)

// ---- L'ÉDITEUR au STICK GAUCHE : ses panneaux défilent comme la planche —
// même mécanique que le stick droit des menus, même vitesse. Le trackpad
// gauche du Deck configuré en joystick parle sur les mêmes axes. Le
// défilement vise le défilable SOUS LE CURSEUR (panneau gauche, panneau
// droit, liste des tableaux…) — à défaut, le panneau de droite.
const editeurHote = document.getElementById('editor') as HTMLElement
let editeurDefilable: HTMLElement | null = null
function defilableSous(depart: HTMLElement | null): HTMLElement | null {
  let n: HTMLElement | null = depart
  while (n && n !== editeurHote) {
    if (
      n.scrollHeight > n.clientHeight + 4 ||
      n.scrollWidth > n.clientWidth + 4
    ) {
      const s = getComputedStyle(n)
      if (/(auto|scroll)/.test(s.overflowY + s.overflowX)) return n
    }
    n = n.parentElement
  }
  return null
}
editeurHote.addEventListener('pointermove', (e) => {
  editeurDefilable = defilableSous(e.target as HTMLElement)
})
function defileEditeur(dt: number): void {
  const vx = manette.dirX * manette.force
  const vy = manette.dirY * manette.force
  if (Math.abs(vx) < 0.02 && Math.abs(vy) < 0.02) return
  const sc =
    editeurDefilable && document.contains(editeurDefilable)
      ? editeurDefilable
      : document.querySelector<HTMLElement>('#editor .ed-side--right')
  if (!sc) return
  sc.scrollTop += vy * 1100 * dt
  // même garde que le glisser au doigt : un panneau qui interdit le
  // défilement latéral ne se pousse pas de côté au stick
  if (defileDeCote(sc)) sc.scrollLeft += vx * 1100 * dt
}

// ---- LA PLANCHE : l'ordonnancement de l'expédition, en cartes visuelles --
// Toutes les salles de la bibliothèque en mini-cartes : glisser (ou ◀ ▶)
// réordonne LA séquence — la même que l'éditeur (reorderLibrary), qui se
// resynchronise aussitôt. Le champ code enregistre la nomenclature via
// saveLevel. Le hub et ses chantiers ne s'affichent pas (hors séquence)
// mais GARDENT leur place dans l'ordre envoyé au serveur.
const plancheEl = document.getElementById('planche') as HTMLDivElement
let plancheTous: StoredLevel[] = []
let plancheBusy = false
// L'ESSAI DEPUIS LA PLANCHE : le ⏵ d'une carte lance le tableau, et l'on
// REVIENT là où on en était — bouton « revenir à la planche » en jeu, et
// retour automatique à la conclusion de l'essai (le miroir de fromEditor).
let fromPlanche = false
// LA SALLE D'UN JOUEUR jouée depuis l'écran CRÉATIONS : son identifiant et
// l'empreinte de la version jouée (un record ne compte que pour elle) —
// la sortie atteinte y dépose la partie, le retour ramène à l'écran
let fromCreation: { id: string; empreinte: string } | null = null
let plancheScroll = 0
function retournePlanche(): void {
  fromPlanche = false
  document.getElementById('planche-retour')?.setAttribute('hidden', '')
  openHome() // fige l'essai, comme le retour au menu
  plancheEl.hidden = false
  const corps = document.getElementById('planche-corps')
  if (corps) corps.scrollTop = plancheScroll
}
document
  .getElementById('planche-retour')
  ?.addEventListener('click', retournePlanche)
function plancheDit(msg: string): void {
  const e = document.getElementById('planche-etat')
  if (e) e.textContent = msg
}
/** Répercute une réponse serveur partout : planche, fiche, salles, éditeur.
 * L'éditeur ADOPTE la réponse telle quelle : re-télécharger tomberait sur le
 * cache du magasin (pointeur servi 60 s) et faisait revenir l'ancien ordre. */
function plancheSync(saved: StoredLevel[]): void {
  plancheTous = saved
  libraryLevels = saved.map((s) => s.level)
  renderRegistres()
  updateLibraryButton()
  renderSalles()
  editor?.adopteBibliotheque(saved)
  renderPlanche()
}
async function ouvrePlanche(): Promise<void> {
  plancheEl.hidden = false
  const corps = document.getElementById('planche-corps')
  if (corps) corps.innerHTML = ''
  plancheDit('Chargement de la bibliothèque…')
  const lib = await fetchLibrary()
  if (!lib) {
    plancheDit(
      'Bibliothèque injoignable (hors ligne ou serveur local) : la planche ordonne la bibliothèque partagée, elle a besoin du serveur.',
    )
    return
  }
  // LA PLANCHE SYNCHRONISE TOUT LE MONDE, pas seulement ses cartes. Elle se
  // contentait de « plancheTous = lib ; renderPlanche() » : l'éditeur, lui,
  // gardait sa bibliothèque d'avant. Un tableau apparu depuis (autre poste,
  // autre session) s'affichait donc bien dans la planche, mais son ✎
  // ouvrait un identifiant que l'éditeur ne connaissait pas — il ne
  // chargeait rien, gardait le tableau précédent, et ENREGISTRER écrivait
  // ce tableau-là. La modification semblait « pas prise en compte », et une
  // autre salle pouvait se faire écraser au passage.
  plancheSync(lib)
  plancheDit(
    plancheTous.some((s) => !estCodeHub(s.level.code))
      ? ''
      : 'Bibliothèque vide : enregistrez des tableaux depuis l’éditeur, ils apparaîtront ici.',
  )
}
/** L'ordre COMPLET à envoyer : les cartes visibles réarrangées, le hub et
 * ses chantiers inchangés à leurs positions d'origine. */
async function plancheOrdonne(visibles: StoredLevel[]): Promise<void> {
  if (plancheBusy) return
  plancheBusy = true
  let k = 0
  const ordre = plancheTous.map((s) =>
    estCodeHub(s.level.code) ? s.id : visibles[k++].id,
  )
  // rendu optimiste : la carte bouge tout de suite, le serveur confirme
  const avant = plancheTous
  plancheTous = ordre.map((id) => plancheTous.find((s) => s.id === id)!)
  renderPlanche()
  plancheDit('Enregistrement de l’ordre…')
  const saved = await reorderLibrary(ordre)
  plancheBusy = false
  if (saved) {
    plancheSync(saved)
    plancheDit('Ordre enregistré — la séquence de l’éditeur suit.')
  } else {
    plancheTous = avant
    renderPlanche()
    plancheDit('Réordonnancement refusé : bibliothèque injoignable.')
  }
}
async function plancheCode(id: string, brut: string): Promise<void> {
  if (plancheBusy) return
  const entry = plancheTous.find((s) => s.id === id)
  if (!entry) return
  const code = codeCanon(brut.trim()).slice(0, 16)
  if (!code || code === entry.level.code) {
    renderPlanche() // restaure l'affichage si le champ a été vidé
    return
  }
  plancheBusy = true
  entry.level.code = code
  plancheDit(`Enregistrement du code « ${code} »…`)
  const saved = await saveLevel(
    entry.level,
    id,
    records.operator() || 'anonyme',
  )
  plancheBusy = false
  if (saved) {
    plancheSync(saved.levels)
    const d = decodeCodeAtelier(code)
    plancheDit(
      d
        ? `Code « ${code} » enregistré — ${MOMENT_COURT[d.moment].toLowerCase()} · ${MECANIQUE_NOMS[d.mecanique]} · difficulté ${d.difficulte}.`
        : `Code « ${code} » enregistré (hors nomenclature : il se joue pareil, sans tri par code).`,
    )
  } else {
    plancheDit(
      `Enregistrement refusé : ${raisonDuRefus() || 'bibliothèque injoignable'}.`,
    )
    void ouvrePlanche() // repart de l'état serveur
  }
}
/** LE BIOME D'UNE CARTE DE LA PLANCHE : le module de la carte de la station
 *  qui peut proposer ce tableau — vide, le tableau est universel. Même
 *  chemin que le code : la bibliothèque partagée le retient. */
async function plancheBiome(id: string, biome: string): Promise<void> {
  if (plancheBusy) return
  const entry = plancheTous.find((s) => s.id === id)
  if (!entry) return
  const v = biome.trim()
  if ((entry.level.biome ?? '') === v) return
  plancheBusy = true
  if (v) entry.level.biome = v
  else delete entry.level.biome
  plancheDit(v ? `Enregistrement du biome « ${v} »…` : 'Le tableau redevient universel…')
  const saved = await saveLevel(entry.level, id, records.operator() || 'anonyme')
  plancheBusy = false
  if (saved) {
    plancheSync(saved.levels)
    const b = biomesDeCarte(carte).find((x) => x.code === v)
    plancheDit(
      v
        ? `Biome « ${v} » enregistré — ${b ? b.nom : 'module absent de la carte'} : seul ce module proposera ce tableau.`
        : 'Tableau universel enregistré : tout module peut le proposer.',
    )
  } else {
    plancheDit(`Enregistrement refusé : ${raisonDuRefus() || 'bibliothèque injoignable'}.`)
    void ouvrePlanche()
  }
}
/** Le filtre de la planche : null = tout, '' = sans biome, sinon un code. */
let plancheFiltre: string | null = null

// ---- Les MOLETTES du code : chaque chiffre se règle sur place ----------
// Un cran ▴ au-dessus, la valeur au centre (une liste déroulante : le
// picker natif sur iPad), un cran ▾ en dessous — sobre, au doigt comme à
// la souris. L'enregistrement part un instant après le dernier cran.
const CHOIX_MOMENT = ['1', '2', '3']
const CHOIX_MECA = ['0', '1', '2', '3']
const CHOIX_DIFF = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
function roueHtml(
  cur: string,
  choix: string[],
  titre: string,
  cap: string,
): string {
  const i = choix.indexOf(cur)
  const opts = choix
    .map(
      (v) =>
        `<option value="${v}"${v === cur ? ' selected' : ''}>${v}</option>`,
    )
    .join('')
  return (
    `<span class="pr-col">` +
    `<button type="button" class="pr-cran" data-dir="1" title="${titre} — cran au-dessus"${i >= choix.length - 1 ? ' disabled' : ''}>▴</button>` +
    `<select class="pr-sel" title="${titre}">${opts}</select>` +
    `<button type="button" class="pr-cran" data-dir="-1" title="${titre} — cran en dessous"${i <= 0 ? ' disabled' : ''}>▾</button>` +
    `<small class="pr-cap">${cap}</small>` +
    `</span>`
  )
}
function chipsHtml(code: string): string {
  const d = decodeCodeAtelier(code)
  return d
    ? `<i>${MOMENT_COURT[d.moment]}</i>` +
        `<i class="sc-m${d.mecanique}">${MECANIQUE_NOMS[d.mecanique].toUpperCase()}</i>` +
        `<i>DIFF ${d.difficulte}</i>`
    : ''
}
const plancheTimers = new Map<string, number>()
/** On peut monter plusieurs crans d'affilée : un seul enregistrement part,
 * un instant après le dernier geste. */
function plancheCodePlusTard(id: string, code: string): void {
  const t = plancheTimers.get(id)
  if (t !== undefined) window.clearTimeout(t)
  plancheTimers.set(
    id,
    window.setTimeout(() => {
      plancheTimers.delete(id)
      if (plancheBusy) {
        plancheCodePlusTard(id, code) // le serveur est occupé : on repasse
        return
      }
      void plancheCode(id, code)
    }, 600),
  )
}
function renderPlanche(): void {
  const corps = document.getElementById('planche-corps')
  if (!corps) return
  const toutes = plancheTous.filter((s) => !estCodeHub(s.level.code))
  // LES BIOMES : un filtre par module de la carte, avec le COMPTE de
  // salles — d'un regard, quels biomes sont vides. L'ordre de jeu (◀ ▶,
  // glisser) ne se règle que sur la vue complète : un rang n'a de sens
  // que dans la liste entière.
  const biomes = biomesProposes()
  // le biome effectif d'une salle (un ancien code de module suit son biome)
  // — lu ici, avant que la vignette n'appelle « carte » son élément
  const biomeDe = (code: string | undefined): string => biomeEffectif(carte, code)
  const filtres = document.getElementById('planche-filtres')
  if (filtres) {
    const nb = (code: string): number => toutes.filter((s) => biomeDe(s.level.biome) === code).length
    const bouton = (val: string | null, libelle: string, n: number, titre: string): string =>
      `<button type="button" data-filtre="${val === null ? '*' : val}" class="${plancheFiltre === val ? 'on' : ''}${n === 0 && val ? ' vide' : ''}" title="${titre}">${libelle} <b>${n}</b></button>`
    filtres.innerHTML =
      bouton(null, 'TOUTES', toutes.length, 'Toutes les salles de la bibliothèque — la seule vue où l’ordre de jeu se règle') +
      bouton('', 'SANS BIOME', nb(''), 'Les salles universelles : tout module de la carte peut les proposer') +
      biomes
        .map((b) => bouton(b.code, `${b.code} · ${b.nom}`, nb(b.code), `Les salles que seul le module ${b.nom} propose — 0 : un biome vide, le module n’aura que des salles générées et universelles`))
        .join('')
    for (const b of Array.from(filtres.querySelectorAll<HTMLButtonElement>('[data-filtre]')))
      b.addEventListener('click', () => {
        const v = b.dataset.filtre ?? '*'
        plancheFiltre = v === '*' ? null : v
        renderPlanche()
      })
  }
  const visibles =
    plancheFiltre === null
      ? toutes
      : toutes.filter((s) => biomeDe(s.level.biome) === plancheFiltre)
  const ordonnable = plancheFiltre === null
  corps.innerHTML = ''
  visibles.forEach((s, i) => {
    const carte = document.createElement('div')
    carte.className = 'pl-carte'
    carte.draggable = true
    carte.dataset.id = s.id
    const d = decodeCodeAtelier(s.level.code)
    const esc = htmlSafe
    // le code, molette par molette : « 123 » nu, ou la codification
    // complète « 21AB-123 » — le préfixe ET les lettres d'ordre sont
    // GRAVÉS (l'ordre de jeu se règle en glissant les cartes, pas dans le
    // code) : seuls les trois chiffres de la fin s'ajustent
    const m21 = /^21\s*([A-Z])([A-Z])\s*-\s*(\d)(\d)(\d)$/i.exec(s.level.code)
    const m3 = /^(\d)(\d)(\d)$/.exec(s.level.code.trim())
    const roues = d !== null && (m21 !== null || m3 !== null)
    const chiffres = m21
      ? [m21[3], m21[4], m21[5]]
      : m3
        ? [m3[1], m3[2], m3[3]]
        : []
    const rouesHtml = !roues
      ? ''
      : `<div class="pl-roues">` +
        (m21
          ? `<span class="pr-fixe" title="Le préfixe et les lettres sont GRAVÉS — l'ordre de jeu se règle en glissant les cartes, pas dans le code. Seuls les chiffres de la fin s'ajustent.">21${m21[1].toUpperCase()}${m21[2].toUpperCase()}-</span>`
          : '') +
        roueHtml(
          chiffres[0],
          CHOIX_MOMENT,
          'MOMENT de la run — 1 début · 2 milieu · 3 fin',
          'MOMENT',
        ) +
        roueHtml(
          chiffres[1],
          CHOIX_MECA,
          'MÉCANIQUE requise — 0 aucune · 1 glace · 2 vapeur · 3 toutes',
          'MÉCA',
        ) +
        roueHtml(
          chiffres[2],
          CHOIX_DIFF,
          'DIFFICULTÉ — de 0 à 9, à moment et mécanique égaux',
          'DIFF',
        ) +
        `</div>`
    // sous le code : QUI l'a saisi et QUAND — en petit, pour savoir à qui
    // s'adresser quand une codification surprend (l'heure exacte en info-bulle)
    const quand = s.codeAt ? new Date(s.codeAt) : null
    const saisi = `<small class="pl-saisi" title="${esc(
      quand && !Number.isNaN(quand.getTime())
        ? `Code saisi par ${s.codeAuteur || 'anonyme'} — ${quand.toLocaleString('fr-FR')}`
        : `Code saisi par ${s.codeAuteur || 'anonyme'}`,
    )}">${esc(mentionSaisie(s.codeAuteur, s.codeAt))}</small>`
    carte.innerHTML =
      `<canvas width="220" height="126"></canvas>` +
      `<span class="pl-rang">${i + 1}</span>` +
      `<button type="button" class="pl-jouer" title="Essayer ce tableau — le bouton « revenir à la planche » vous ramènera ici">⏵</button>` +
      `<button type="button" class="pl-editer" title="Ouvrir ce tableau dans l'ÉDITEUR — la planche est le sélecteur grand format">✎</button>` +
      rouesHtml +
      (roues ? saisi : '') +
      `<div class="pl-bas">` +
      (roues
        ? ''
        : `<input class="pl-code" maxlength="16" value="${esc(s.level.code)}" title="Le code nomenclature (« 111 ») — Entrée ou sortir du champ enregistre" />`) +
      `<span class="pl-nom" title="${esc(s.level.name)}">${esc(s.level.name)}</span>` +
      `<span class="pl-ord">` +
      `<button type="button" data-tot="-1" title="Jouer plus tôt"${i === 0 || !ordonnable ? ' disabled' : ''}>◀</button>` +
      `<button type="button" data-tot="1" title="Jouer plus tard"${i === visibles.length - 1 || !ordonnable ? ' disabled' : ''}>▶</button>` +
      `</span></div>` +
      (roues ? '' : saisi) +
      (d ? `<span class="salle-chips">${chipsHtml(s.level.code)}</span>` : '') +
      // LE BIOME : le module de la carte qui propose ce tableau
      `<select class="pl-biome" title="Le BIOME : le module de la carte de la station qui peut proposer ce tableau. Universel : tout module le pioche. La liste vient de carteStation.json — un module ajouté dans l'éditeur de carte apparaît ici.">` +
      `<option value=""${s.level.biome ? '' : ' selected'}>— universel —</option>` +
      // un tableau encore marqué d'un code de module (« C1 ») se montre
      // dans le biome de ce module : rien à réétiqueter pour qu'il joue
      biomes
        .map((b) => `<option value="${esc(b.code)}"${biomeDe(s.level.biome) === b.code ? ' selected' : ''}>${esc(b.code)} · ${esc(b.nom)}${b.horsJeu ? ' (carte non publiée)' : ''}</option>`)
        .join('') +
      (s.level.biome && !biomes.some((b) => b.code === biomeDe(s.level.biome))
        ? `<option value="${esc(s.level.biome)}" selected>${esc(s.level.biome)} (plus sur la carte)</option>`
        : '') +
      `</select>`
    dessineMiniCarte(
      carte.querySelector('canvas') as HTMLCanvasElement,
      s.level,
    )
    const biomeSel = carte.querySelector('.pl-biome') as HTMLSelectElement
    biomeSel.addEventListener('change', () => void plancheBiome(s.id, biomeSel.value))
    biomeSel.addEventListener('pointerdown', (e) => e.stopPropagation())
    // ◀ ▶ : l'échange avec la voisine
    for (const b of Array.from(
      carte.querySelectorAll<HTMLButtonElement>('[data-tot]'),
    )) {
      b.addEventListener('click', () => {
        const j = i + Number(b.dataset.tot)
        if (j < 0 || j >= visibles.length) return
        const next = [...visibles]
        ;[next[i], next[j]] = [next[j], next[i]]
        void plancheOrdonne(next)
      })
    }
    if (roues) {
      // les MOLETTES : chaque cran ajuste un caractère, l'ensemble
      // recompose le code et l'enregistre après le dernier geste
      const sels = Array.from(
        carte.querySelectorAll<HTMLSelectElement>('.pr-sel'),
      )
      const chips = carte.querySelector('.salle-chips')
      // les lettres gravées viennent du code d'origine — seules les trois
      // molettes de chiffres écrivent
      const lire = (): string =>
        m21
          ? `21${m21[1].toUpperCase()}${m21[2].toUpperCase()}-${sels[0].value}${sels[1].value}${sels[2].value}`
          : sels.map((x) => x.value).join('')
      const applique = (): void => {
        for (const col of Array.from(carte.querySelectorAll('.pr-col'))) {
          const sel = col.querySelector('select') as HTMLSelectElement
          for (const b of Array.from(
            col.querySelectorAll<HTMLButtonElement>('.pr-cran'),
          ))
            b.disabled =
              b.dataset.dir === '1'
                ? sel.selectedIndex >= sel.options.length - 1
                : sel.selectedIndex <= 0
        }
        const code = lire()
        if (chips) chips.innerHTML = chipsHtml(code) // le sens suit le cran
        plancheCodePlusTard(s.id, code)
      }
      for (const sel of sels) {
        sel.addEventListener('change', applique)
        sel.addEventListener('pointerdown', (e) => e.stopPropagation())
      }
      for (const b of Array.from(
        carte.querySelectorAll<HTMLButtonElement>('.pr-cran'),
      )) {
        b.addEventListener('click', () => {
          const sel = b.parentElement?.querySelector('select')
          if (!sel) return
          const j = sel.selectedIndex + Number(b.dataset.dir)
          if (j < 0 || j >= sel.options.length) return
          sel.selectedIndex = j
          applique()
        })
        b.addEventListener('pointerdown', (e) => e.stopPropagation())
      }
    } else {
      // code hors nomenclature : le champ libre reste — Entrée ou la
      // sortie du champ enregistre (taper « 123 » fait naître les molettes)
      const codeInp = carte.querySelector('.pl-code') as HTMLInputElement
      codeInp.addEventListener(
        'change',
        () => void plancheCode(s.id, codeInp.value),
      )
      codeInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          codeInp.blur()
        }
        e.stopPropagation()
      })
      codeInp.addEventListener('pointerdown', (e) => e.stopPropagation())
    }
    // le ✎ : la carte s'ouvre dans l'ÉDITEUR — le sélecteur grand format,
    // bien plus commode au doigt que la liste du panneau (Steam Deck)
    carte.querySelector('.pl-editer')?.addEventListener('click', (e) => {
      e.stopPropagation()
      // la planche ne se replie qu'une fois l'éditeur LÀ : un chargement
      // manqué la laisse ouverte, avec sa bibliothèque et son défilement
      void openEditor('concepteur').then((ed) => {
        if (!ed) return
        plancheEl.hidden = true
        sallesEl.hidden = true
        ed.ouvreTableau(s.id)
      })
    })
    // l'ESSAI : la carte se joue, et on saura revenir ici même
    carte.querySelector('.pl-jouer')?.addEventListener('click', (e) => {
      e.stopPropagation()
      plancheScroll = corps.scrollTop
      plancheEl.hidden = true
      sallesEl.hidden = true
      editor?.close() // la planche peut être posée sur l'éditeur : on le replie
      startTest([s.level])
      // startTest peut rendre la main à la fiche (nom d'opérateur manquant) :
      // le retour ne s'arme que si l'essai a vraiment démarré
      if (document.body.classList.contains('playing')) {
        fromPlanche = true
        document.getElementById('planche-retour')?.removeAttribute('hidden')
      }
    })
    // le glisser-déposer : attraper une carte, la lâcher sur une autre —
    // la carte prend cette place (le geste de l'éditeur, en grand)
    carte.addEventListener('dragstart', (e) => {
      if (
        (e.target as HTMLElement).closest(
          'input, select, .pl-roues, .pl-ord, .pl-jouer, .pl-editer',
        )
      ) {
        e.preventDefault()
        return
      }
      e.dataTransfer?.setData('text/plain', s.id)
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
      carte.classList.add('dragging')
    })
    carte.addEventListener('dragend', () => {
      carte.classList.remove('dragging')
      for (const c of Array.from(corps.querySelectorAll('.drag-over')))
        c.classList.remove('drag-over')
    })
    carte.addEventListener('dragover', (e) => {
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
      carte.classList.add('drag-over')
    })
    carte.addEventListener('dragleave', () =>
      carte.classList.remove('drag-over'),
    )
    carte.addEventListener('drop', (e) => {
      e.preventDefault()
      carte.classList.remove('drag-over')
      const id = e.dataTransfer?.getData('text/plain') ?? ''
      const from = visibles.findIndex((x) => x.id === id)
      if (!ordonnable || id === '' || from < 0 || from === i) return
      const next = [...visibles]
      const [prise] = next.splice(from, 1)
      next.splice(i, 0, prise)
      void plancheOrdonne(next)
    })
    corps.appendChild(carte)
  })
}
document
  .getElementById('salles-planche-btn')
  ?.addEventListener('click', () => void ouvrePlanche())
// la planche s'ouvre aussi depuis l'ACCUEIL (mode concepteur) et depuis
// l'ÉDITEUR : le voile se pose par-dessus, le fermer rend l'écran d'avant
document
  .getElementById('ed-planche')
  ?.addEventListener('click', () => void ouvrePlanche())
document.getElementById('planche-fermer')?.addEventListener('click', () => {
  plancheEl.hidden = true
})
plancheEl?.addEventListener('pointerdown', (e) => {
  if (e.target === plancheEl) plancheEl.hidden = true
})

// ---- LE CAHIER DES RÈGLES : la génération procédurale, noir sur blanc ----
// Le catalogue (reglesGen.ts) dit ce que le générateur FAIT et ce qu'un
// level designer en ATTEND ; l'écran laisse ANNOTER chaque règle et en
// CONSIGNER de nouvelles en texte libre. Notes et ajouts vivent dans le
// magasin partagé (/api/regles) : écrits depuis le Deck ou la tablette,
// ils sont relus au moment d'implémenter — le cahier est le pont entre
// la partie et l'atelier.
const reglesEl = document.getElementById('regles') as HTMLDivElement
interface NoteRegle {
  id: string
  note: string
  auteur: string
  date: string
}
interface AjoutRegle {
  id: string
  titre: string
  texte: string
  auteur: string
  date: string
}
let reglesNotes: NoteRegle[] = []
let reglesAjouts: AjoutRegle[] = []
let reglesJoignable = false
let reglesBusy = false
function reglesDit(msg: string): void {
  const e = document.getElementById('regles-etat')
  if (e) e.textContent = msg
}
function signeRegle(verbe: string, auteur: string, date: string): string {
  const dt = new Date(date)
  if (Number.isNaN(dt.getTime())) return ''
  const quand = `${dt.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })} à ${dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
  return `${verbe} par ${auteur || 'anonyme'} le ${quand}`
}
async function ouvreRegles(): Promise<void> {
  reglesEl.hidden = false
  const corps = document.getElementById('regles-corps')
  if (corps) corps.innerHTML = ''
  reglesDit('Chargement du cahier partagé…')
  try {
    const r = await appelle('/api/regles')
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const d = (await r.json()) as { notes?: NoteRegle[]; ajouts?: AjoutRegle[] }
    reglesNotes = Array.isArray(d.notes) ? d.notes : []
    reglesAjouts = Array.isArray(d.ajouts) ? d.ajouts : []
    reglesJoignable = true
    reglesDit('')
  } catch {
    reglesNotes = []
    reglesAjouts = []
    reglesJoignable = false
    reglesDit(
      'Magasin injoignable (hors ligne ou serveur local) : le cahier se lit, mais notes et ajouts ne s’enregistreront pas.',
    )
  }
  renderRegles()
}
// Sur ÉCHEC ou refus, on ne re-rend JAMAIS l'écran : ce que le concepteur a
// tapé reste sous ses yeux — seul le succès reconstruit (et vide le champ).
function reglesOccupe(): boolean {
  if (!reglesBusy) return false
  reglesDit('Un enregistrement est déjà en cours — réessayez dans un instant.')
  return true
}
/** Annote une règle (note vide : l'annotation s'efface). */
async function posteNoteRegle(id: string, note: string): Promise<void> {
  if (!reglesJoignable || reglesOccupe()) return
  reglesBusy = true
  reglesDit('Enregistrement de la note…')
  try {
    const r = await appelle('/api/regles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'note',
        id,
        note,
        auteur: records.operator() || 'anonyme',
      }),
    })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const d = (await r.json()) as { note?: NoteRegle }
    reglesNotes = reglesNotes.filter((n) => n.id !== id)
    if (d.note && d.note.note) reglesNotes.push(d.note)
    reglesBusy = false
    reglesDit(
      note ? 'Note enregistrée — partagée entre postes.' : 'Note effacée.',
    )
    renderRegles()
  } catch {
    reglesBusy = false
    reglesDit(
      'Enregistrement refusé : magasin injoignable — la note reste à l’écran, réessayez.',
    )
  }
}
/** Consigne une règle nouvelle (ou réécrit un ajout existant : même id). */
async function posteAjoutRegle(texte: string, id?: string): Promise<void> {
  if (!reglesJoignable || !texte.trim() || reglesOccupe()) return
  reglesBusy = true
  reglesDit('Consignation de la règle…')
  try {
    const r = await appelle('/api/regles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'ajout',
        ...(id ? { id } : {}),
        texte,
        auteur: records.operator() || 'anonyme',
      }),
    })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const d = (await r.json()) as { ajout?: AjoutRegle }
    if (d.ajout) {
      reglesAjouts = reglesAjouts.filter((a) => a.id !== d.ajout!.id)
      reglesAjouts.push(d.ajout)
    }
    reglesBusy = false
    reglesDit(
      id
        ? 'Règle réécrite.'
        : 'Règle consignée — elle attend son implémentation.',
    )
    renderRegles()
  } catch {
    reglesBusy = false
    reglesDit(
      'Consignation refusée : magasin injoignable — votre texte reste à l’écran, réessayez.',
    )
  }
}
async function oteAjoutRegle(id: string): Promise<void> {
  if (!reglesJoignable || reglesOccupe()) return
  reglesBusy = true
  reglesDit('Retrait de la règle…')
  try {
    const r = await appelle(`/api/regles?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    reglesAjouts = reglesAjouts.filter((a) => a.id !== id)
    reglesNotes = reglesNotes.filter((n) => n.id !== id)
    reglesBusy = false
    reglesDit('Règle retirée.')
    renderRegles()
  } catch {
    reglesBusy = false
    reglesDit('Retrait refusé : magasin injoignable.')
  }
}
/** La zone d'annotation d'une règle : le texte se pose, le blur enregistre. */
function zoneNoteRegle(id: string, conteneur: HTMLElement): void {
  const note = reglesNotes.find((n) => n.id === id)
  const ta = document.createElement('textarea')
  ta.className = 'rg-note'
  ta.placeholder =
    'Annoter cette règle — votre note est partagée entre concepteurs…'
  ta.value = note?.note ?? ''
  ta.dataset.initial = ta.value
  ta.disabled = !reglesJoignable
  ta.addEventListener('blur', () => {
    if (ta.value.trim() === (ta.dataset.initial ?? '').trim()) return
    void posteNoteRegle(id, ta.value.trim())
  })
  conteneur.appendChild(ta)
  if (note?.note) {
    const s = document.createElement('small')
    s.className = 'rg-signe'
    s.textContent = signeRegle('annotée', note.auteur, note.date)
    conteneur.appendChild(s)
  }
}
// ==== L'ÉCRAN « LA STATION » : le plan général, pour le joueur ==========
// La descente était une SUITE — un rail de crans sur le flanc droit — et le
// joueur ne traversait aucun lieu. Ici, elle traverse une station : six
// modules amarrés à une poutre, franchis d'un bout à l'autre au fil de la
// run. Ce que le rail disait en chiffres (« salle 5 / 12 »), le plan le dit
// en géographie : d'où l'on vient, où l'on est, ce qui attend, et jusqu'où
// on est déjà allé.
//
// LE PLAN NE SE RECONSTRUIT PAS AU SURVOL. Le SVG est bâti une fois à
// l'ouverture ; survoler ou tabuler un module ne fait que basculer une
// classe et repeindre la FICHE du bas. Rebâtir le dessin à chaque
// déplacement du pointeur relancerait toutes les animations (le halo, la
// route) et volerait le focus au clavier.
//
// IL MET LA PARTIE EN PAUSE, et c'est délibéré : le plan couvre tout
// l'écran, or le corps dérive derrière. Le dossier de descente (Tab), lui,
// ne fige rien — mais il est un panneau de côté, pas un voile. La pause
// n'est rendue qu'à la fermeture, et SEULEMENT si c'est le plan qui l'a
// posée : on ne réveille pas une partie que le joueur avait figée exprès.
const stationEl = document.getElementById('station') as HTMLDivElement | null
let stationVise: string | null = null
let stationAPose = false
const enRunCarte = (): boolean => hasPlayed && !auHub && testLevel === null

function optionsStation(): OptionsDessin {
  return {
    mode: 'jeu',
    courant: enRunCarte() ? carteRun.module : carte.regles.depart,
    visites: enRunCarte() ? carteRun.visites : [],
    selection: stationVise,
    lienSelection: null,
    orbes: orbesAcquis(),
    afficherTemp: true,
    retour: enRunCarte()
      ? (choixModules(carte, carteRun, orbesAcquis()).find((x) => x.retour)?.module.id ?? null)
      : null,
    revelations: enRunCarte() ? carteRun.revelations : {},
  }
}

/** LA FICHE DU BAS : le module lu — celui qu'on vise, ou celui où l'on est
 *  quand rien n'est visé. Elle porte la teinte de sa zone, comme le plan. */
function peintFicheStation(): void {
  const fiche = document.getElementById('station-fiche')
  if (!fiche) return
  const id = stationVise ?? (enRunCarte() ? carteRun.module : carte.regles.depart)
  const m = moduleParId(carte, id)
  if (!m) {
    fiche.innerHTML = ''
    return
  }
  const z = zoneDe(carte, m)
  fiche.style.setProperty('--t', z?.couleur ?? '#7f9cb0')
  const esc = htmlSafe
  const ici = enRunCarte() && id === carteRun.module
  const choix = enRunCarte()
    ? choixModules(carte, carteRun, orbesAcquis()).find((x) => x.module.id === id)
    : undefined
  const salles =
    m.niveaux > 0 ? `${m.niveaux} salle${m.niveaux > 1 ? 's' : ''}` : 'sans salle'
  // hors des cas qui ont leur phrase, l'état se dit comme le plan le dessine
  // (dessinCarte, etatModule) : « plus loin sur la route » ou « hors de portée »
  const etat = ici
    ? `vous êtes ici · salle ${Math.min(m.niveaux, carteRun.niveau + 1)} / ${m.niveaux}`
    : enRunCarte() && carteRun.visites.includes(id)
      ? 'traversé'
      : choix
        ? choix.orbeManquant
          ? `verrouillé — orbe nécessaire : ${nomOrbe(choix.orbeManquant)}`
          : choix.retour
            ? 'revenir sur ses pas — l’objectif est hors de portée d’ici'
            : 'accessible depuis votre position'
        : enRunCarte()
          ? `${salles} · ${ETATS_DITS[etatModule(carte, optionsStation(), id)]}`
          : salles
  fiche.innerHTML =
    `<h3>${esc(m.nom)}</h3>` +
    `<span class="st-rangs">${esc(`${z ? `${z.code} · ${z.nom}` : ''} · ${etat}`)}</span>` +
    `<p>${esc(m.desc)}</p>` +
    `<div class="st-matieres"><i>${esc(carte.types[m.type])}</i>` +
    `<i style="color:${couleurTemperature(carte, m.temp)}">${m.temp}°C</i>` +
    (m.niveaux > 0 ? `<i>${esc(salles)}</i>` : '') +
    `</div>`
}

/** LA LIGNE D'AVANCE, en haut à droite : le module d'abord (c'est le
 *  lieu), la salle ensuite (c'est le compte). */
function peintAvanceStation(): void {
  const e = document.getElementById('station-etat')
  if (!e) return
  const objectif = moduleParId(carte, carte.regles.objectif)?.nom ?? '?'
  if (!enRunCarte()) {
    e.innerHTML =
      `AU MODULE D’ACCUEIL<small>${carte.modules.length} modules · objectif : ${objectif}</small>`
    return
  }
  const total = longueurRun()
  const m = moduleEnCours()
  e.innerHTML =
    `${m?.nom ?? '?'}` +
    `<small>salle ${Math.min(total, voieRang + 1)} / ${total} de la descente · objectif : ${objectif}</small>`
}

/** L'orbe, par son nom (ORBES) : la fiche disait son identifiant de données. */
function nomOrbe(id: string): string {
  return ORBES.find((o) => o.id === id)?.nom ?? id
}

/** La légende suit la carte, jamais une liste en dur — et c'est la même que
 *  celle de la cérémonie (dessinCarte, legendeCarte) : elle ne nommait que
 *  les types de coursive, par leur clé de données (« main », « alt »). */
function peintLegendeStation(): void {
  const l = document.getElementById('station-legende')
  if (l) l.innerHTML = legendeCarteHTML(carte)
}

function renderStation(): void {
  const hote = document.getElementById('station-plan')
  if (!hote) return
  hote.innerHTML = dessinCarteSVG(carte, optionsStation())
  const cadre = cadreCarte(carte, 'jeu')
  hote.style.setProperty('--cadre', `${cadre.w} / ${cadre.h}`)
  peintAvanceStation()
  peintFicheStation()
  peintLegendeStation()
}

/** Le module visé change : on ne repeint que ce qui bouge. */
function viseStation(id: string | null): void {
  if (stationVise === id) return
  stationVise = id
  const plan = document.getElementById('station-plan')
  plan?.querySelectorAll('.cs-sel').forEach((g) => g.classList.remove('cs-sel'))
  if (id !== null)
    plan?.querySelector(`[data-mod="${CSS.escape(id)}"]`)?.classList.add('cs-sel')
  peintFicheStation()
}

function ouvreStation(v: boolean): void {
  if (!stationEl) return
  if (v) {
    stationVise = null
    renderStation()
    // le plan couvre l'écran : on fige, sauf si la partie l'était déjà
    if (hasPlayed && !input.paused) {
      input.togglePause()
      stationAPose = true
    }
    stationEl.hidden = false
    // une fois l'écran affiché : caché, le plan n'a pas de taille à défiler
    const plan = document.getElementById('station-plan')
    if (plan) centrePlanSurIci(plan)
  } else {
    stationEl.hidden = true
    if (stationAPose && input.paused) input.togglePause()
    stationAPose = false
  }
}

document
  .getElementById('home-station')
  ?.addEventListener('click', () => ouvreStation(true))
document
  .getElementById('station-fermer')
  ?.addEventListener('click', () => ouvreStation(false))
stationEl?.addEventListener('pointerdown', (e) => {
  if (e.target === stationEl) ouvreStation(false)
})
// le survol, le clic et le CLAVIER visent le même module : un plan qui ne
// se lirait qu'à la souris laisserait la manette et le clavier dehors
{
  const plan = document.getElementById('station-plan')
  const lit = (e: Event): string | null =>
    (e.target as Element | null)?.closest?.('[data-mod]')?.getAttribute('data-mod') ??
    null
  plan?.addEventListener('pointermove', (e) => viseStation(lit(e)))
  plan?.addEventListener('pointerleave', () => viseStation(null))
  plan?.addEventListener('focusin', (e) => viseStation(lit(e)))
  plan?.addEventListener('pad-vise', (e) => viseStation(lit(e))) // la manette survole aussi
  plan?.addEventListener('click', (e) => viseStation(lit(e)))
}

// ==== L'ÉCRAN « LA DESCENTE » : régler le déroulement d'une run =========
// POURQUOI UN ÉCRAN ENTIER. Le plan de la voie tenait dans un tiroir du
// cahier des règles : deux crans et trois cases. Or ce plan ne décide pas
// d'un détail — il décide de TOUT le déroulement d'une run. Et la moitié de
// ce déroulement n'était réglable NULLE PART : la forme de la rampe, la
// posture des rangs et les quatre poids de l'algorithme de pioche étaient
// des nombres écrits dans le code. Pour voir l'effet d'un chiffre, il
// fallait descendre — un quart d'heure par essai.
//
// TROIS CHOSES SE FONT ICI, et l'écran est rangé dans cet ordre :
//   · RÉGLER — le plan, la rampe, la posture, les poids de la pioche ;
//   · VOIR — la table du plan déroulé, rang par rang, refaite à chaque
//     cran : ce que la descente POSERA, sans jouer une seconde ;
//   · ÉPROUVER — tirer une descente à blanc (rejouable à la graine près),
//     en tirer cent et compter, et sauter à un rang pour aller y jouer.
//
// RIEN N'EST GÉNÉRÉ ICI. La table et les tirages ne déroulent que les
// DÉCISIONS (moment, difficulté, posture, mécaniques, tableau pioché) —
// construire les salles coûterait des dizaines de millisecondes chacune et
// échouerait parfois sur une graine ingrate : l'écran figerait et mentirait.
// Ce qu'on lit est donc exactement ce que le plan commande, tout de suite.
const descenteEl = document.getElementById('descente') as HTMLDivElement | null
// la graine du dernier tirage à blanc : elle reste À L'ÉCRAN et se rejoue —
// comparer deux réglages n'a de sens qu'à hasard égal
let descenteGraine = ''
let descenteTirage: RangTirage[] | null = null
let descenteBilanFait: ReturnType<typeof bilanDescentes> | null = null
// les MÉMOIRES supposées tissées pour les tirages : par défaut les deux,
// c'est-à-dire la descente d'un joueur avancé. Les décocher montre ce que
// voit un joueur qui n'a pas encore tissé ses liens — et c'est là que les
// mauvaises surprises se cachent (un pool qui se vide, des cartes qui
// répètent la même mécanique faute de mieux).
const descenteMemoires = { solidification: true, vaporisation: true }
// le nombre de descentes du bilan : réglable, parce que 20 suffit pour une
// impression et 500 pour une preuve
let descenteCombien = 100

function descenteDit(msg: string): void {
  const e = document.getElementById('descente-etat')
  if (e) e.textContent = msg
}

// L'AMPLEUR n'avait pas de nom lisible : les trois autres colonnes en
// avaient déjà un (MOMENT_COURT, MECANIQUE_NOMS), on les reprend plutôt
// que d'en écrire de nouveaux — une seule liste de mots par notion.
const AMPLEUR_NOMS = ['auto', 'intime', 'vaste', 'immense']

/** Une graine neuve, courte et lisible — on doit pouvoir la recopier. */
function descenteGraineNeuve(): string {
  return Math.floor(Math.random() * 36 ** 5)
    .toString(36)
    .toUpperCase()
    .padStart(5, '0')
}

/** Un titre de section. */
function dscSec(txt: string): HTMLElement {
  const d = document.createElement('div')
  d.className = 'dsc-sec'
  d.textContent = txt
  return d
}

/** Un CRAN : − valeur +, avec son nom et sa raison d'être. Toute pose
 *  repasse par clampPlanVoie (les bornes vivent là, et nulle part ailleurs)
 *  puis enregistre et refait l'écran — la table doit dire la vérité à
 *  l'instant même où le chiffre change. */
function dscCran(
  nom: string,
  aide: string,
  lit: () => number,
  pose: (v: number) => void,
  pas = 1,
  format: (v: number) => string = String,
): HTMLElement {
  const p = document.createElement('div')
  p.className = 'dsc-cran'
  const txt = document.createElement('div')
  const b = document.createElement('b')
  b.textContent = nom
  const s = document.createElement('small')
  s.textContent = aide
  txt.append(b, s)
  const moins = document.createElement('button')
  moins.type = 'button'
  moins.textContent = '−'
  moins.setAttribute('aria-label', `${nom} : diminuer`)
  const val = document.createElement('output')
  val.textContent = format(lit())
  const plus = document.createElement('button')
  plus.type = 'button'
  plus.textContent = '+'
  plus.setAttribute('aria-label', `${nom} : augmenter`)
  const applique = (delta: number): void => {
    pose(lit() + delta)
    poseDescente(`${nom} : ${format(lit())}`)
  }
  moins.addEventListener('click', () => applique(-pas))
  plus.addEventListener('click', () => applique(pas))
  p.append(txt, moins, val, plus)
  return p
}

/** Une CASE À COCHER, même contrat que le cran. */
function dscCoche(
  nom: string,
  aide: string,
  lit: () => boolean,
  pose: (v: boolean) => void,
): HTMLElement {
  const p = document.createElement('div')
  p.className = 'dsc-cran'
  const lab = document.createElement('label')
  const coche = document.createElement('input')
  coche.type = 'checkbox'
  coche.checked = lit()
  const txt = document.createElement('div')
  const b = document.createElement('b')
  b.textContent = nom
  const s = document.createElement('small')
  s.textContent = aide
  txt.append(b, s)
  lab.append(coche, txt)
  coche.addEventListener('change', () => {
    pose(coche.checked)
    poseDescente(`${nom} : ${coche.checked ? 'actif' : 'coupé'}`)
  })
  p.appendChild(lab)
  return p
}

/** Enregistre le plan, invalide les tirages (ils ne décrivent plus ce
 *  plan-là) et refait l'écran. Le tirage à blanc SURVIT à un réglage
 *  seulement s'il est refait : garder à l'écran un tirage périmé ferait
 *  juger un réglage sur les résultats du précédent. */
function poseDescente(quoi: string): void {
  Object.assign(voiePlan, clampPlanVoie(voiePlan))
  sauvePlanVoie()
  if (descenteTirage) descenteTirage = tirageDescenteCourant()
  descenteBilanFait = null
  renderDescente()
  descenteDit(`${quoi} — enregistré, effet à la prochaine descente.`)
}

/** La bibliothèque telle que la pioche la voit (le hub en est déjà exclu). */
function descenteBibliotheque(): LevelDef[] {
  return playedLevels()
}

function tirageDescenteCourant(): RangTirage[] {
  return tireDescente(
    descenteBibliotheque(),
    planEcran(),
    descenteGraine,
    descenteMemoires,
  )
}

/** LA RAMPE DESSINÉE : une barre par rang, teintée par le moment. La forme
 *  d'une rampe (le sommet, les respirations, la victoire finale) ne se lit
 *  pas dans une colonne de chiffres — elle se lit d'un trait. */
function dscRampe(): HTMLElement {
  const d = document.createElement('div')
  d.className = 'dsc-rampe'
  const rangs = apercuDescente(planEcran())
  const haut = Math.max(1, ...rangs.map((r) => r.difficulte))
  for (const r of rangs) {
    const s = document.createElement('span')
    if (r.moment === 2) s.className = 'dsc-m2'
    if (r.moment === 3) s.className = 'dsc-m3'
    // une difficulté 0 garde un trait : sinon la barre disparaît et l'on
    // croit à un rang manquant
    s.style.height = `${8 + (r.difficulte / haut) * 92}%`
    s.title = `rang ${r.rang} · ${MOMENT_COURT[r.moment]} · difficulté ${r.difficulte}`
    d.appendChild(s)
  }
  return d
}

/** LA TABLE : une ligne par rang. Sans tirage, elle dit ce que le plan
 *  commande ; après un tirage, elle ajoute ce que la pioche a choisi. */
function dscTable(): HTMLElement {
  const rangs = apercuDescente(planEcran())
  const t = document.createElement('table')
  t.className = 'dsc-table'
  const entetes = [
    'RANG',
    'MOMENT',
    'DIFF.',
    'AMPLEUR',
    'FIG.',
    'POSTURE',
    descenteTirage ? 'TABLEAU PIOCHÉ' : 'MÉCANIQUES (au tirage)',
  ]
  const thead = document.createElement('thead')
  const trh = document.createElement('tr')
  for (const e of entetes) {
    const th = document.createElement('th')
    th.textContent = e
    trh.appendChild(th)
  }
  thead.appendChild(trh)
  t.appendChild(thead)
  const tb = document.createElement('tbody')
  for (const r of rangs) {
    const tr = document.createElement('tr')
    if (r.moment === 2) tr.className = 'dsc-mom2'
    if (r.moment === 3) tr.className = 'dsc-mom3'
    const cell = (contenu: string | HTMLElement, large = false): void => {
      const td = document.createElement('td')
      if (large) td.className = 'dsc-large'
      if (typeof contenu === 'string') td.textContent = contenu
      else td.appendChild(contenu)
      tr.appendChild(td)
    }
    cell(`${r.rang} / ${longueurCarte()}`)
    cell(MOMENT_COURT[r.moment])
    cell(String(r.difficulte))
    cell(AMPLEUR_NOMS[r.ampleur])
    cell(`${r.figures} / 3`)
    const posture = document.createElement('span')
    const badge = (txt: string): void => {
      const s = document.createElement('span')
      s.className = 'dsc-badge'
      s.textContent = txt
      posture.appendChild(s)
    }
    if (r.dangers) badge('SANS DANGER')
    if (r.purete) badge('LEÇON PURE')
    if (r.laby) badge('LABY')
    if (r.contraste) badge('CONTRASTE')
    if (!posture.childElementCount) badge('—')
    cell(posture, true)
    const tire = descenteTirage?.[r.rang - 1]
    if (!descenteTirage) {
      cell('—')
    } else if (tire?.ecrite) {
      const c = document.createElement('span')
      const cah = tire.ecrite.cahier
      c.textContent = `${tire.ecrite.code} — ${tire.ecrite.nom}`
      if (cah)
        c.textContent += ` (${MOMENT_COURT[cah.moment].toLowerCase()} · ${MECANIQUE_NOMS[cah.mecanique]} · diff. ${cah.difficulte})`
      cell(c, true)
    } else {
      const c = document.createElement('span')
      c.className = 'dsc-vide'
      c.textContent = `procédurale seule — ${(tire?.mecaniques ?? []).map((m) => MECANIQUE_NOMS[m]).join(', ')}`
      cell(c, true)
    }
    tb.appendChild(tr)
  }
  t.appendChild(tb)
  return t
}

/** LES MOMENTS QU'UN BIOME JOUE : d'après la carte, quels tiers de la
 *  descente ses modules occupent (les transformateurs le début, le cœur
 *  début et milieu, l'antichambre milieu et fin…). La grille des manques
 *  ne demande des tableaux que pour ces moments-là : une case que le jeu
 *  ne piochera jamais n'est pas un manque. */
function momentsDuBiome(): Map<string, Set<CodeAtelier['moment']>> {
  const plan = planEcran()
  const out = new Map<string, Set<CodeAtelier['moment']>>()
  for (const mod of carte.modules) {
    const code = mod.biome.trim()
    if (!code || mod.niveaux <= 0) continue
    const jusque = plusCourtVers(carte, carte.regles.depart, mod.id)
    if (jusque === null) continue
    const avant = jusque - mod.niveaux // les salles jouées avant d'entrer
    const set = out.get(code) ?? new Set<CodeAtelier['moment']>()
    for (let r = 1; r <= mod.niveaux; r++) set.add(momentAuRang(avant + r, plan))
    out.set(code, set)
  }
  return out
}

/** LES MANQUES DU POOL : l'inventaire (ce que la bibliothèque a, par biome
 *  de la carte et moment que ce biome joue, une case par mécanique — une
 *  case vide est un tableau à écrire, et la liste du bas les nomme une à
 *  une) et le relevé de ce que le jeu a dû générer faute de tableau. Le
 *  concepteur a demandé « un moyen de savoir facilement où il manque des
 *  salles à créer pour remplacer les générées » (16/09) — et, la première
 *  grille lue, « du mal à savoir ce qu'il manque » : d'où la liste en clair.
 *  Les tableaux marqués d'un code de module suivent le biome du module. */
function dscManques(): HTMLElement {
  const d = document.createElement('div')
  const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const biomes = biomesDeCarte(carte)
  const bib = descenteBibliotheque().map((lv) => (lv.biome ? { ...lv, biome: biomeEffectif(carte, lv.biome) } : lv))
  const inv = inventairePool(bib, biomes.map((b) => b.code))
  const moments = momentsDuBiome()
  const muets = bib.filter((lv) => !decodeCodeAtelier(lv.code)).length
  const nombre = (biome: string, mec: CodeAtelier['mecanique'], mom: CodeAtelier['moment']): number =>
    inv.find((c) => c.biome === biome && c.mecanique === mec && c.moment === mom)?.codes.length ?? 0
  const MOMENT_MOT: Record<CodeAtelier['moment'], string> = { 1: 'début', 2: 'milieu', 3: 'fin' }
  // LES CASES VIDES, dans l'ordre où elles se voient en jeu : l'eau d'abord
  // (la seule mécanique du débutant), puis le début avant la fin, puis le biome
  const vides: { biome: string; nom: string; mec: CodeAtelier['mecanique']; mom: CodeAtelier['moment'] }[] = []
  for (const b of biomes)
    for (const mom of [1, 2, 3] as const) {
      if (!moments.get(b.code)?.has(mom)) continue
      for (const mec of [0, 1, 2, 3] as const) if (nombre(b.code, mec, mom) === 0) vides.push({ biome: b.code, nom: b.nom, mec, mom })
    }
  vides.sort((a, b) => a.mec - b.mec || a.mom - b.mom || biomes.findIndex((x) => x.code === a.biome) - biomes.findIndex((x) => x.code === b.biome))

  const aide = document.createElement('p')
  aide.className = 'dsc-aide'
  aide.innerHTML =
    'Générées coupées, chaque porte de la mini-carte pioche un tableau écrit de la <b>mécanique</b> de son nœud, dans le ' +
    '<b>biome</b> du module, au <b>moment</b> de la descente où l’on est. La grille compte ces tableaux, une ligne par biome et ' +
    'par moment que ce biome joue réellement (la carte le dit), une case par mécanique. Un tableau sans biome compte pour ' +
    'tous ; un tableau marqué d’un ancien code de module compte pour le biome de ce module ; un tableau sans code ' +
    'd’atelier ne compte nulle part. <b>Une case à zéro est une salle à écrire</b> — la liste sous la grille les nomme, ' +
    'les plus vues en jeu d’abord.'
  d.appendChild(aide)

  const t = document.createElement('table')
  t.className = 'dsc-table'
  const thead = document.createElement('thead')
  const trh = document.createElement('tr')
  for (const e of ['BIOME', 'MOMENT', ...([0, 1, 2, 3] as const).map((mec) => MECANIQUE_NOMS[mec].toUpperCase())]) {
    const th = document.createElement('th')
    th.textContent = e
    trh.appendChild(th)
  }
  thead.appendChild(trh)
  t.appendChild(thead)
  const tb = document.createElement('tbody')
  for (const b of biomes) {
    const joues = ([1, 2, 3] as const).filter((mom) => moments.get(b.code)?.has(mom))
    joues.forEach((mom, i) => {
      const tr = document.createElement('tr')
      if (mom === 2) tr.className = 'dsc-mom2'
      if (mom === 3) tr.className = 'dsc-mom3'
      const tdB = document.createElement('td')
      tdB.textContent = i === 0 ? `${b.nom} (${b.code})` : ''
      tr.appendChild(tdB)
      const tdM = document.createElement('td')
      tdM.textContent = MOMENT_MOT[mom]
      tr.appendChild(tdM)
      for (const mec of [0, 1, 2, 3] as const) {
        const td = document.createElement('td')
        const n = nombre(b.code, mec, mom)
        const s = document.createElement('span')
        s.className = 'dsc-badge' + (n === 0 ? ' dsc-manque' : '')
        s.textContent = n === 0 ? '0 · à écrire' : String(n)
        s.title = `${b.nom} · ${MOMENT_MOT[mom]} · ${MECANIQUE_NOMS[mec]} : ${n} tableau${n > 1 ? 'x' : ''} jouable${n > 1 ? 's' : ''}`
        td.appendChild(s)
        tr.appendChild(td)
      }
      tb.appendChild(tr)
    })
  }
  t.appendChild(tb)
  d.appendChild(t)

  const bilan = document.createElement('p')
  bilan.className = 'dsc-aide'
  bilan.innerHTML =
    `<b>${vides.length}</b> case${vides.length > 1 ? 's' : ''} à écrire · <b>${bib.length}</b> tableau${bib.length > 1 ? 'x' : ''} dans la bibliothèque, ` +
    `dont <b>${muets}</b> muet${muets > 1 ? 's' : ''} (sans code 21XX-MMD : jamais compté${muets > 1 ? 's' : ''}, pioché${muets > 1 ? 's' : ''} en dernier).`
  d.appendChild(bilan)
  if (vides.length > 0) {
    const ul = document.createElement('ul')
    ul.className = 'dsc-manques'
    for (const v of vides) {
      const li = document.createElement('li')
      // le code à donner au tableau qui remplira la case : le moment, la
      // mécanique, et la difficulté qui reste au choix
      li.innerHTML =
        `<b>${MECANIQUE_NOMS[v.mec].toUpperCase()}</b> · ${MOMENT_MOT[v.mom]} · ${esc(v.nom)} — ` +
        `code <code>21__-${v.mom}${v.mec}_</code>, biome « ${esc(v.biome)} » ou universel`
      ul.appendChild(li)
    }
    d.appendChild(ul)
  }

  const releve = litManquesDuPoste()
  const p = document.createElement('p')
  p.className = 'dsc-aide'
  if (releve.length === 0) {
    p.textContent = 'Relevé du poste : aucune porte générée faute de tableau jusqu’ici.'
    d.appendChild(p)
    return d
  }
  p.innerHTML = `<b>Relevé du poste</b> — ${releve.length} manque${releve.length > 1 ? 's' : ''} vu${releve.length > 1 ? 's' : ''} en jeu :`
  d.appendChild(p)
  const ul = document.createElement('ul')
  ul.className = 'dsc-manques'
  for (const mq of releve) {
    const li = document.createElement('li')
    li.textContent =
      `${MECANIQUE_NOMS[mq.mecanique]} · ${MOMENT_MOT[mq.moment]} · diff. ${mq.difficulte}` +
      ` — ${mq.biome || 'sans biome'}${mq.module ? ` (${mq.module})` : ''} — ${mq.fois} fois`
    ul.appendChild(li)
  }
  d.appendChild(ul)
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.textContent = 'EFFACER LE RELEVÉ'
  btn.addEventListener('click', () => {
    try {
      coffre.stockage.removeItem(CLE_MANQUES)
    } catch {
      // sans gravité
    }
    renderDescente()
    descenteDit('Relevé des manques effacé.')
  })
  const outils = document.createElement('div')
  outils.className = 'dsc-outils'
  outils.appendChild(btn)
  d.appendChild(outils)
  return d
}

/** LE BILAN AFFICHÉ : ce que cent descentes proposent — et surtout ce
 *  qu'elles ne proposent JAMAIS. */
function dscBilan(): HTMLElement {
  const d = document.createElement('div')
  d.className = 'dsc-bilan'
  const b = descenteBilanFait
  if (!b) {
    d.className += ' dsc-vide'
    d.textContent =
      'Aucun bilan tiré. Le bilan répond à la seule question que le tirage à blanc ne pose pas : sur cent descentes, quels tableaux sortent — et lesquels ne sortent jamais.'
    return d
  }
  const ligne = (html: string): void => {
    const p = document.createElement('div')
    p.innerHTML = html
    d.appendChild(p)
  }
  const total = b.parMecanique.reduce((s, n) => s + n, 0) || 1
  ligne(
    `<b>${b.descentes}</b> descentes tirées · <b>${b.ecritesParDescente.toFixed(1)}</b> tableaux écrits par descente en moyenne (sur ${longueurCarte()} rangs) · <b>${b.parCode.length}</b> tableaux distincts proposés.`,
  )
  ligne(
    'Cartes générées par mécanique : ' +
      b.parMecanique
        .map(
          (n, m) =>
            `${MECANIQUE_NOMS[m as CodeAtelier['mecanique']]} <b>${((n / total) * 100).toFixed(0)} %</b>`,
        )
        .join(' · '),
  )
  const tete = b.parCode.slice(0, 8)
  if (tete.length)
    ligne(
      'Les plus proposés : ' +
        tete
          .map((c) => `${c.code} <b>${(c.part * 100).toFixed(0)} %</b>`)
          .join(' · '),
    )
  if (b.oublies.length) {
    const p = document.createElement('div')
    p.className = 'dsc-oublies'
    p.textContent =
      `JAMAIS PROPOSÉS (${b.oublies.length}) — un tableau qu'aucune descente ne pose est un tableau mort : ` +
      b.oublies.map((o) => `${o.code} ${o.nom}`).join(' · ')
    d.appendChild(p)
  } else {
    ligne('Aucun tableau oublié : toute la bibliothèque se propose.')
  }
  return d
}

/** LES OUTILS : tirer, compter, sauter, revenir aux défauts. */
function dscOutils(): HTMLElement {
  const d = document.createElement('div')
  d.className = 'dsc-outils'
  const bouton = (txt: string, titre: string, fait: () => void): void => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = txt
    b.title = titre
    b.addEventListener('click', fait)
    d.appendChild(b)
  }
  const graine = document.createElement('input')
  graine.type = 'text'
  graine.value = descenteGraine
  graine.placeholder = 'GRAINE'
  graine.setAttribute('aria-label', 'Graine du tirage à blanc')
  graine.title =
    'La graine du tirage. Deux tirages de MÊME graine donnent la même descente : c’est la seule façon de juger un réglage — en ne changeant qu’une chose à la fois.'
  graine.addEventListener('change', () => {
    descenteGraine = graine.value.trim() || descenteGraineNeuve()
  })
  d.appendChild(graine)
  bouton(
    '↯ TIRER UNE DESCENTE',
    'Déroule la descente entière sans rien générer : le tableau que la pioche choisirait à chaque rang, et les mécaniques des trois cartes.',
    () => {
      descenteGraine = graine.value.trim() || descenteGraineNeuve()
      descenteTirage = tirageDescenteCourant()
      renderDescente()
      descenteDit(`Descente tirée sur la graine ${descenteGraine}.`)
    },
  )
  bouton('⟳ NOUVELLE GRAINE', 'Une autre descente, mêmes réglages.', () => {
    descenteGraine = descenteGraineNeuve()
    descenteTirage = tirageDescenteCourant()
    renderDescente()
    descenteDit(`Descente tirée sur la graine ${descenteGraine}.`)
  })
  bouton(
    `∑ BILAN SUR ${descenteCombien} DESCENTES`,
    'Tire N descentes et compte : quels tableaux sortent, à quelle fréquence, et lesquels ne sortent jamais.',
    () => {
      const t0 = performance.now()
      descenteBilanFait = bilanDescentes(
        descenteBibliotheque(),
        planEcran(),
        descenteCombien,
        descenteGraine || descenteGraineNeuve(),
        descenteMemoires,
      )
      const ms = performance.now() - t0
      renderDescente()
      descenteDit(
        `Bilan de ${descenteCombien} descentes en ${ms.toFixed(0)} ms.`,
      )
    },
  )
  bouton(
    '↺ REVENIR AUX DÉFAUTS',
    'Remet tout le plan — rampe, posture, figures, poids — aux valeurs d’origine.',
    () => {
      Object.assign(voiePlan, clampPlanVoie(PLAN_VOIE_DEFAUTS))
      sauvePlanVoie()
      descenteTirage = null
      descenteBilanFait = null
      renderDescente()
      descenteDit('Plan remis aux défauts.')
    },
  )
  // LE SAUT DE RANG : le seul outil qui touche à la partie en cours. Régler
  // la fin d'une descente demandait d'en jouer douze salles ; ici on se pose
  // au rang voulu et la prochaine cérémonie propose ce que ce rang commande.
  bouton(
    '⇥ SE POSER AU RANG…',
    'Pose la profondeur de la descente en cours au rang voulu : la prochaine fin de salle proposera ce que CE rang commande. Rien d’autre ne bouge — ni réserve, ni registres.',
    () => {
      const rep = window.prompt(
        `Se poser à quel rang ? (1 à ${longueurRun()}, la descente en est au rang ${voieRang})`,
        String(Math.min(longueurRun(), voieRang + 1)),
      )
      if (rep === null) return
      const n = Math.round(Number(rep))
      if (!Number.isFinite(n) || n < 0 || n > longueurRun()) {
        descenteDit(`Rang hors du plan : gardez-vous entre 0 et ${longueurRun()}.`)
        return
      }
      voieRang = n
      majVoieHud()
      descenteDit(
        `Descente posée au rang ${n} — la prochaine fin de salle proposera le rang ${Math.min(longueurRun(), n + 1)}.`,
      )
    },
  )
  return d
}

/** LE PLAN PARTAGÉ : d'où vient le plan qui joue sur ce poste, et les
 *  quatre gestes — publier le brouillon pour tous, revenir au publié,
 *  relire le magasin, retirer le publié (le livré reprend pour tous). */
function dscPartage(): HTMLElement {
  const d = document.createElement('div')
  const etat = etatPlan({ courant: voiePlan, publie: planPublie })
  const statut = document.createElement('p')
  statut.className = 'dsc-partage'
  const quand = planPublieInfo.date ? formateDateCourte(planPublieInfo.date) : ''
  statut.innerHTML =
    (planPublie
      ? `<b>PUBLIÉ</b> par ${htmlSafe(planPublieInfo.auteur || 'anonyme')}${quand ? `, ${quand}` : ''}`
      : planPublieInfo.charge
        ? `<b>LE LIVRÉ JOUE</b> pour les joueurs — rien de publié`
        : `<b>MAGASIN NON LU</b> — hors-ligne, ou pas encore`) +
    ' · ce poste joue ' +
    (etat.source === 'publie'
      ? 'le publié'
      : etat.source === 'livre'
        ? 'le livré'
        : `<i class="dsc-modifie">un brouillon ${planPublie ? 'différent du publié' : 'différent du livré'}, non publié</i>`)
  d.appendChild(statut)
  const outils = document.createElement('div')
  outils.className = 'dsc-outils'
  const bouton = (txt: string, titre: string, off: boolean, fait: () => void): void => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = txt
    b.title = titre
    b.disabled = off
    b.addEventListener('click', fait)
    outils.appendChild(b)
  }
  bouton('⬆ PUBLIER', 'Publie le plan de ce poste au magasin partagé : il joue pour tout le monde dès leur prochaine descente.', etat.identiqueAuPublie, () => {
    descenteDit('Publication…')
    void pushReglage('plan-voie', clampPlanVoie(voiePlan), records.operator() || 'anonyme').then((p) => {
      if (!p) {
        descenteDit('Échec : le magasin partagé ne répond pas — rien n’a été publié.')
        return
      }
      planPublie = litPlanPublie(p.document)
      planPublieInfo = { auteur: p.auteur, date: p.date, charge: true }
      renderDescente()
      descenteDit('Plan publié : il joue pour tout le monde.')
    })
  })
  bouton('↩ REVENIR AU PUBLIÉ', 'Abandonne le brouillon de ce poste : reprend le plan publié.', planPublie === null || etat.identiqueAuPublie, () => {
    if (!planPublie) return
    Object.assign(voiePlan, clampPlanVoie(planPublie))
    sauvePlanVoie()
    descenteTirage = null
    descenteBilanFait = null
    renderDescente()
    descenteDit('Brouillon remis sur le plan publié.')
  })
  bouton('⟳ RECHARGER', 'Relit le plan publié (le brouillon de ce poste est gardé).', false, () => {
    descenteDit('Lecture du magasin…')
    void fetchReglage('plan-voie').then((p) => {
      if (!p) {
        descenteDit('Magasin injoignable.')
        return
      }
      planPublie = litPlanPublie(p.document)
      planPublieInfo = { auteur: p.auteur, date: p.date, charge: true }
      renderDescente()
      descenteDit(planPublie ? 'Plan publié relu.' : 'Rien de publié : le livré joue pour les joueurs.')
    })
  })
  bouton('✕ RETIRER LE PUBLIÉ', 'Retire le plan publié : le plan livré avec le code reprend pour tout le monde.', planPublie === null, () => {
    if (!window.confirm('Retirer le plan publié ? Le plan livré avec le code reprendra pour tout le monde.')) return
    descenteDit('Retrait…')
    void deleteReglage('plan-voie').then((ok) => {
      if (!ok) {
        descenteDit('Échec : le magasin partagé ne répond pas.')
        return
      }
      planPublie = null
      planPublieInfo = { auteur: '', date: '', charge: true }
      renderDescente()
      descenteDit('Plan publié retiré : le livré joue pour tout le monde.')
    })
  })
  d.appendChild(outils)
  return d
}

function formateDateCourte(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

/** LE PLAN EN CLAIR : le JSON, à copier d'un poste à l'autre. Un réglage
 *  qui ne se transmet pas n'existe que sur la machine qui l'a trouvé. */
function dscEchange(): HTMLElement {
  const d = document.createElement('div')
  const zone = document.createElement('textarea')
  zone.className = 'dsc-json'
  zone.spellcheck = false
  zone.value = JSON.stringify(clampPlanVoie(voiePlan), null, 1)
  zone.setAttribute('aria-label', 'Le plan de la descente, en JSON')
  const outils = document.createElement('div')
  outils.className = 'dsc-outils'
  const appliquer = document.createElement('button')
  appliquer.type = 'button'
  appliquer.textContent = '⤓ APPLIQUER CE PLAN'
  appliquer.title = 'Relit le texte ci-dessus et pose le plan qu’il décrit.'
  appliquer.addEventListener('click', () => {
    try {
      const lu = JSON.parse(zone.value) as Partial<PlanVoie>
      Object.assign(voiePlan, clampPlanVoie(lu))
      sauvePlanVoie()
      descenteTirage = null
      descenteBilanFait = null
      renderDescente()
      descenteDit('Plan appliqué — les valeurs hors bornes ont été ramenées.')
    } catch {
      descenteDit('Ce texte n’est pas un plan lisible : rien n’a été changé.')
    }
  })
  outils.appendChild(appliquer)
  d.append(zone, outils)
  return d
}

function renderDescente(): void {
  const corps = document.getElementById('descente-corps')
  if (!corps) return
  // le défilement se garde : un cran refait tout l'écran, et perdre sa
  // place à chaque clic rendrait le réglage pénible
  const haut = corps.scrollTop
  corps.innerHTML = ''
  const aide = document.createElement('p')
  aide.className = 'dsc-aide'
  aide.innerHTML =
    'Tout ce qui décide du <b>déroulement d’une run</b> se règle ici, et se lit tout de suite dans la table du bas : ' +
    'le <b>plan</b> (plafond de difficulté, ce qui se propose), la <b>forme de la rampe</b>, la <b>posture</b> ' +
    'des rangs et les <b>quatre poids</b> de l’algorithme qui choisit les tableaux du pool. Chaque réglage s’enregistre ' +
    'aussitôt sur ce poste (le <b>brouillon</b>) et prend effet à la <b>prochaine descente</b> ; <b>PUBLIER</b> le fait jouer ' +
    'pour tout le monde. Rien n’est généré ici : on déroule les décisions, ' +
    'pas les salles — c’est ce qui rend l’aperçu instantané et honnête.'
  corps.appendChild(aide)

  corps.appendChild(dscSec('LE PLAN PARTAGÉ — ce que les joueurs jouent'))
  corps.appendChild(dscPartage())

  corps.appendChild(dscSec('LE PLAN'))
  // LA LONGUEUR N'EST PLUS UN RÉGLAGE : elle découle de la carte (la plus
  // courte route du hub à l'observatoire). Le cran restait à l'écran alors
  // que le jeu ne le lisait plus (planEffectif l'écrase) — il disait un
  // chiffre pour rien, et la table du bas déroulait un plan d'une autre
  // longueur que la descente jouée (revue du 16/09).
  const aideLongueur = document.createElement('p')
  aideLongueur.className = 'dsc-aide'
  aideLongueur.innerHTML =
    `La <b>longueur</b> n’est pas un réglage : elle découle de la carte de la station — <b>${longueurCarte()} salles</b> ` +
    'du hub à l’objectif par la plus courte route (la rampe, les moments et la table du bas se déroulent dessus). ' +
    'Pour la changer, changer la carte (<code>?carte</code>).'
  corps.appendChild(aideLongueur)
  const g1 = document.createElement('div')
  g1.className = 'dsc-grille'
  g1.append(
    dscCran(
      'DIFFICULTÉ MAX',
      'le plafond que la rampe atteint au sommet',
      () => voiePlan.diffMax,
      (v) => {
        voiePlan.diffMax = v
      },
    ),
    dscCoche(
      'SALLES GÉNÉRÉES',
      'des salles fabriquées derrière les portes de la mini-carte — coupées, la même mini-carte, mais chaque porte pioche un tableau déjà écrit',
      () => voiePlan.generees,
      (v) => {
        voiePlan.generees = v
      },
    ),
    dscCoche(
      'GÉNÉRER SI LE POOL MANQUE',
      'générées coupées : une porte sans tableau écrit de sa mécanique se génère (et le manque se note) — coupé, elle pioche une autre mécanique',
      () => voiePlan.genereSiManque,
      (v) => {
        voiePlan.genereSiManque = v
      },
    ),
    dscCoche(
      'TABLEAUX ÉCRITS',
      'la pioche du pool pose un tableau fait main en face — coupés alors que les générées tiennent, la descente est TOUT PROCÉDURALE',
      () => voiePlan.ecrites,
      (v) => {
        voiePlan.ecrites = v
      },
    ),
    dscCoche(
      'DESCENTE DU JOUR',
      'les salles viennent de la date : les mêmes pour tous les postes, les palmarès se comparent',
      () => voiePlan.graineDuJour,
      (v) => {
        voiePlan.graineDuJour = v
      },
    ),
  )
  corps.appendChild(g1)

  corps.appendChild(dscSec('LA RAMPE — la forme de la difficulté'))
  corps.appendChild(dscRampe())
  const g2 = document.createElement('div')
  g2.className = 'dsc-grille'
  g2.append(
    dscCran(
      'RECUL DU SOMMET',
      'de combien de rangs le pic recule depuis la fin (1 : l’avant-dernier)',
      () => voiePlan.sommetRecul,
      (v) => {
        voiePlan.sommetRecul = v
      },
    ),
    dscCran(
      'RESPIRATION',
      'un rang sur N redescend d’un cran — 0 : la rampe est lisse',
      () => voiePlan.respiration,
      (v) => {
        voiePlan.respiration = v
      },
    ),
    dscCran(
      'FINALE',
      'la part du plafond au dernier rang : une victoire à prendre, pas un mur',
      () => voiePlan.finale,
      (v) => {
        voiePlan.finale = v
      },
      10,
      (v) => `${v} %`,
    ),
  )
  corps.appendChild(g2)

  corps.appendChild(dscSec('LA POSTURE DES RANGS — enseigner, éprouver, tordre'))
  const g3 = document.createElement('div')
  g3.className = 'dsc-grille'
  g3.append(
    dscCran(
      'RANGS SANS DANGER',
      'les premiers rangs n’en posent aucun : une nouveauté à la fois',
      () => voiePlan.rangsSansDanger,
      (v) => {
        voiePlan.rangsSansDanger = v
      },
    ),
    dscCran(
      'CADENCE LABYRINTHE',
      'au MILIEU, un rang sur N se tord — 0 : jamais',
      () => voiePlan.cadenceLaby,
      (v) => {
        voiePlan.cadenceLaby = v
      },
    ),
    dscCran(
      'CADENCE CONTRASTE',
      'à la FIN, un rang sur N passe en pénombre sculptée (jamais le dernier) — 0 : jamais',
      () => voiePlan.cadenceContraste,
      (v) => {
        voiePlan.cadenceContraste = v
      },
    ),
    dscCran(
      'FIGURES AU DÉBUT',
      'combien des trois cartes sont des FIGURES au début de la descente',
      () => voiePlan.figuresDebut,
      (v) => {
        voiePlan.figuresDebut = v
      },
    ),
    dscCran(
      'FIGURES ENSUITE',
      'combien dès que le milieu s’ouvre',
      () => voiePlan.figuresSuite,
      (v) => {
        voiePlan.figuresSuite = v
      },
    ),
  )
  corps.appendChild(g3)

  corps.appendChild(dscSec('LES VOIES ET LES RENCONTRES — la mini-carte d’un module'))
  const aideVoies = document.createElement('p')
  aideVoies.className = 'dsc-aide'
  aideVoies.innerHTML =
    'Dans un module, les salles se tissent en RANGS sur trois VOIES : ouvrir une porte ferme les autres. Une part des nœuds ' +
    'n’est pas une salle mais une RENCONTRE — du texte, un choix, un prix. Ces trois réglages font la forme de la grille ; ' +
    'la graine du jour la rend commune à tous les postes.'
  corps.appendChild(aideVoies)
  const g3b = document.createElement('div')
  g3b.className = 'dsc-grille'
  g3b.append(
    dscCran(
      'PART DE RENCONTRES',
      'la part des nœuds qui sont une rencontre plutôt qu’une salle, passé le rang minimal — 0 : aucune, jamais les trois d’un rang',
      () => voiePlan.partEvenement,
      (v) => {
        voiePlan.partEvenement = v
      },
      5,
      (v) => `${v} %`,
    ),
    dscCran(
      'RANG MINIMAL',
      'le premier rang d’un module où une rencontre peut se poser — 1 : on entre toujours par une salle',
      () => voiePlan.rangMinEvenement,
      (v) => {
        voiePlan.rangMinEvenement = v
      },
    ),
    dscCran(
      'BIFURCATION',
      'la chance qu’une voie ouvre aussi sur une voisine au rang suivant — 0 : trois couloirs parallèles, 100 : tout mène partout',
      () => voiePlan.bifurcation,
      (v) => {
        voiePlan.bifurcation = v
      },
      5,
      (v) => `${v} %`,
    ),
    dscCran(
      'ÉCONOMATS PAR MODULE',
      'le comptoir du Semblable, posé en nœud de la mini-carte — 0 : aucun',
      () => voiePlan.economatsParModule,
      (v) => {
        voiePlan.economatsParModule = v
      },
    ),
    dscCran(
      'ALCÔVES PAR MODULE',
      'le repos : de l’essence, de la réserve ou du condensat — 0 : aucune',
      () => voiePlan.reposParModule,
      (v) => {
        voiePlan.reposParModule = v
      },
    ),
    dscCran(
      'SALLES À PRIME',
      'la part des rangs qui portent une salle scellée : plus dure d’un cran, elle paie plus au sas (mémoire ×2, condensat ×2 ou tirage garanti) — une par rang au plus ; 0 : aucune',
      () => voiePlan.partPrime,
      (v) => {
        voiePlan.partPrime = v
      },
      5,
      (v) => `${v} %`,
    ),
    dscCran(
      'PART DU BIOME',
      'la chance qu’une voie prenne la mécanique favorite de son biome (cryo : glace, chaud : vapeur) — jamais les trois voies d’un rang ; 0 : le biome ne pèse pas',
      () => voiePlan.partBiome,
      (v) => {
        voiePlan.partBiome = v
      },
      10,
      (v) => `${v} %`,
    ),
    dscCran(
      'MINI-JEUX PAR MODULE',
      'le couperet, le palet, les rafales ou les orbites, tirés à la graine : la précision paie en mémoire — 0 : aucun',
      () => voiePlan.minijeuxParModule,
      (v) => {
        voiePlan.minijeuxParModule = v
      },
    ),
    dscCran(
      'BONBONNES PAR MODULE',
      'une réserve oubliée, sans choix — 0 : aucune. La cache, elle, vient de l’orbe du module sur la carte',
      () => voiePlan.donsParModule,
      (v) => {
        voiePlan.donsParModule = v
      },
    ),
  )
  corps.appendChild(g3b)

  corps.appendChild(dscSec('CE QUE PÈSE UNE ROUTE — risque contre récompense'))
  const aidePese = document.createElement('p')
  aidePese.className = 'dsc-aide'
  aidePese.innerHTML =
    'Les nombres qui décident si un détour vaut la salle d’à côté, jusqu’où un joueur peut parier sur lui-même, et ce que ' +
    'paie la route difficile. Ils étaient écrits dans le code ; ils se trouvent en jouant.'
  corps.appendChild(aidePese)
  const g3c = document.createElement('div')
  g3c.className = 'dsc-grille'
  g3c.append(
    dscCran(
      'RÉSERVE D’UNE HALTE',
      'ce que l’alcôve ou la bonbonne oubliée rend en bonbonne',
      () => voiePlan.halteReserveCl,
      (v) => {
        voiePlan.halteReserveCl = v
      },
      10,
      (v) => `${(v / 100).toFixed(1).replace('.', ',')} L`,
    ),
    dscCran(
      'CONDENSAT D’UNE HALTE',
      'ce que l’alcôve ou le fût rend dans la bourse',
      () => voiePlan.halteCondensatCl,
      (v) => {
        voiePlan.halteCondensatCl = v
      },
      10,
      (v) => `${v} cL`,
    ),
    dscCran(
      'PLANCHER D’ESSENCE',
      'l’essence maximale ne descend jamais sous cette part du plein — un sacrifice de trop ne fait pas une impasse',
      () => voiePlan.essencePlancher,
      (v) => {
        voiePlan.essencePlancher = v
      },
      5,
      (v) => `${v} %`,
    ),
    dscCran(
      'PRIME DE MÉMOIRE PAR CRAN',
      'la mémoire du sas se multiplie par 1 + cran × prime — 100 : ×2 au cran 1, ×3 au cran 2 ; 0 : le confinement ne paie pas',
      () => voiePlan.memoireParCran,
      (v) => {
        voiePlan.memoireParCran = v
      },
      25,
      (v) => `${v} %`,
    ),
  )
  corps.appendChild(g3c)

  corps.appendChild(
    dscSec('L’ALGORITHME DE PIOCHE — ce qui choisit le tableau du pool'),
  )
  const aidePioche = document.createElement('p')
  aidePioche.className = 'dsc-aide'
  aidePioche.innerHTML =
    'À chaque rang, le plan demande un trigramme (moment · mécanique · difficulté) et la pioche prend, parmi les tableaux ' +
    'jamais vus de la descente, celui dont l’ÉCART est le plus petit — à écart égal, le hasard tranche. Ces quatre poids ' +
    '<b>sont</b> l’écart. Monter le poids du moment interdit à un tableau de fin d’ouvrir une descente ; le descendre à zéro ' +
    'brasse toute la bibliothèque. Le <b>coût d’un tableau muet</b> (sans code « 21XX-MMD ») le garde tirable tout en le ' +
    'faisant passer derrière n’importe quel tableau codé : il ne peut pas descendre sous le pire écart réel, sinon la ' +
    'nomenclature ne servirait plus à rien.'
  corps.appendChild(aidePioche)
  const g4 = document.createElement('div')
  g4.className = 'dsc-grille'
  g4.append(
    dscCran(
      'POIDS DU MOMENT',
      'ce que coûte un moment d’écart — le plus lourd des trois d’ordinaire',
      () => voiePlan.poids.moment,
      (v) => {
        voiePlan.poids.moment = v
      },
      10,
    ),
    dscCran(
      'POIDS DE LA DIFFICULTÉ',
      'ce que coûte un cran de difficulté d’écart',
      () => voiePlan.poids.difficulte,
      (v) => {
        voiePlan.poids.difficulte = v
      },
      1,
    ),
    dscCran(
      'MALUS MÉCANIQUE RÉPÉTÉE',
      'ce que coûte de reproposer la mécanique qu’on vient de jouer — la foulée varie',
      () => voiePlan.poids.mecaRepetee,
      (v) => {
        voiePlan.poids.mecaRepetee = v
      },
    ),
    dscCran(
      'COÛT D’UN TABLEAU MUET',
      'le prix d’un tableau sans code d’atelier — jamais sous le pire écart réel',
      () => voiePlan.poids.sansCahier,
      (v) => {
        voiePlan.poids.sansCahier = v
      },
      100,
    ),
  )
  corps.appendChild(g4)

  corps.appendChild(dscSec('LES MANQUES DU POOL — où écrire des tableaux pour remplacer les générées'))
  corps.appendChild(dscManques())

  corps.appendChild(dscSec('LES OUTILS — éprouver le plan sans le jouer'))
  corps.appendChild(dscOutils())
  const g5 = document.createElement('div')
  g5.className = 'dsc-grille'
  g5.append(
    dscCran(
      'DESCENTES DU BILAN',
      'combien de descentes le bilan tire — 20 pour une impression, 500 pour une preuve',
      () => descenteCombien,
      (v) => {
        descenteCombien = Math.max(5, Math.min(1000, v))
      },
      20,
    ),
    dscCoche(
      'SOLIDIFICATION TISSÉE',
      'les tirages supposent le lien de la GLACE acquis — décoché, la descente d’un joueur qui ne l’a pas',
      () => descenteMemoires.solidification,
      (v) => {
        descenteMemoires.solidification = v
      },
    ),
    dscCoche(
      'VAPORISATION TISSÉE',
      'idem pour la VAPEUR — c’est là que se voient les pools qui se vident',
      () => descenteMemoires.vaporisation,
      (v) => {
        descenteMemoires.vaporisation = v
      },
    ),
  )
  corps.appendChild(g5)
  corps.appendChild(dscBilan())

  corps.appendChild(
    dscSec(
      descenteTirage
        ? `LA DESCENTE DÉROULÉE — tirage sur la graine ${descenteGraine}`
        : 'LA DESCENTE DÉROULÉE — ce que le plan commande, rang par rang',
    ),
  )
  corps.appendChild(dscTable())

  corps.appendChild(dscSec('LE PLAN, EN CLAIR — à garder en note, ou à coller ailleurs'))
  corps.appendChild(dscEchange())
  corps.scrollTop = haut
}

function ouvreDescente(): void {
  if (!descenteEl) return
  if (!descenteGraine) descenteGraine = descenteGraineNeuve()
  descenteEl.hidden = false
  descenteDit('')
  renderDescente()
}
document.getElementById('descente-fermer')?.addEventListener('click', () => {
  if (descenteEl) descenteEl.hidden = true
})
descenteEl?.addEventListener('pointerdown', (e) => {
  if (e.target === descenteEl) descenteEl.hidden = true
})

/** LE CAHIER RENVOIE À L'ÉCRAN. Le plan de la voie se réglait ici, dans un
 * tiroir du cahier des règles : deux crans et trois cases, pendant que la
 * moitié du déroulement (la rampe, la posture, les poids de la pioche)
 * n'était réglable nulle part. Tout a déménagé dans l'écran LA DESCENTE, et
 * ce bouton est ce qui reste : UNE seule porte, donc un seul endroit où le
 * plan se règle — deux panneaux qui écrivent le même plan auraient fini par
 * se contredire à l'écran. */
function monteCycleRegles(corps: HTMLElement): void {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'rg-cycle-btn'
  btn.id = 'regles-cycle-btn'
  btn.textContent = '⚙ LE DÉROULEMENT DE LA RUN — OUVRIR L’ÉCRAN « LA DESCENTE »'
  btn.addEventListener('click', () => {
    reglesEl.hidden = true
    ouvreDescente()
  })
  corps.appendChild(btn)
  const note = document.createElement('p')
  note.className = 'rg-cycle-note'
  note.textContent =
    'Le plan de la descente — longueur, rampe de difficulté, posture des rangs, part des figures et les quatre poids de l’algorithme qui choisit les tableaux — se règle dans son écran, qui le déroule rang par rang et le tire à blanc sans jouer.'
  corps.appendChild(note)
}

function renderRegles(): void {
  const corps = document.getElementById('regles-corps')
  if (!corps) return
  corps.innerHTML = ''
  // ---- Les PARAMÈTRES DU CYCLE : le plan de la voie, réglé ici ----
  monteCycleRegles(corps)
  // ---- VOS RÈGLES : les ajouts en texte libre, la partie vivante ----
  const tete = document.createElement('div')
  tete.className = 'rg-famille'
  tete.innerHTML = `VOS RÈGLES <small>en texte libre — à implémenter</small>`
  corps.appendChild(tete)
  for (const a of [...reglesAjouts].sort((x, y) =>
    x.date.localeCompare(y.date),
  )) {
    const carte = document.createElement('div')
    carte.className = 'rg-regle rg-libre'
    const oter = document.createElement('button')
    oter.type = 'button'
    oter.className = 'rg-oter'
    oter.textContent = '✕'
    oter.title = 'Retirer cette règle du cahier'
    oter.disabled = !reglesJoignable
    oter.addEventListener('click', () => void oteAjoutRegle(a.id))
    carte.appendChild(oter)
    const teteR = document.createElement('div')
    teteR.className = 'rg-tete'
    teteR.innerHTML = `<span class="rg-badge">RÈGLE À IMPLÉMENTER</span>`
    carte.appendChild(teteR)
    const ta = document.createElement('textarea')
    ta.className = 'rg-note'
    ta.value = a.texte
    ta.dataset.initial = a.texte
    ta.disabled = !reglesJoignable
    ta.addEventListener('blur', () => {
      const neuf = ta.value.trim()
      if (neuf === (ta.dataset.initial ?? '').trim()) return
      if (neuf) void posteAjoutRegle(neuf, a.id)
      else renderRegles() // vider n'efface pas : le ✕ est le geste d'effacement
    })
    carte.appendChild(ta)
    const s = document.createElement('small')
    s.className = 'rg-signe'
    s.textContent = signeRegle('consignée', a.auteur, a.date)
    carte.appendChild(s)
    corps.appendChild(carte)
  }
  const ajout = document.createElement('div')
  ajout.className = 'rg-ajout'
  const taNeuf = document.createElement('textarea')
  taNeuf.className = 'rg-note'
  taNeuf.id = 'regles-neuve'
  taNeuf.placeholder =
    'Écrivez une règle nouvelle pour le générateur — en français libre, comme elle vous vient. Exemple : « une salle sur trois doit se traverser sans jamais toucher une paroi ».'
  taNeuf.disabled = !reglesJoignable
  const consigner = document.createElement('button')
  consigner.type = 'button'
  consigner.className = 'rg-consigner'
  consigner.id = 'regles-consigner'
  consigner.textContent = 'CONSIGNER LA RÈGLE'
  consigner.disabled = !reglesJoignable
  consigner.addEventListener('click', () => {
    const texte = taNeuf.value.trim()
    if (!texte) {
      reglesDit('La règle est vide : écrivez-la d’abord.')
      return
    }
    // le champ n'est PAS vidé ici : seul le succès reconstruit l'écran —
    // un refus (occupé, hors ligne) laisse le texte sous les yeux
    void posteAjoutRegle(texte)
  })
  ajout.appendChild(taNeuf)
  ajout.appendChild(consigner)
  corps.appendChild(ajout)
  // ---- Le CATALOGUE : en place (annotable) et propositions ----
  for (const f of FAMILLES_REGLES) {
    const t = document.createElement('div')
    t.className = 'rg-famille'
    t.innerHTML = `${f.nom} <small>${f.propos}</small>`
    corps.appendChild(t)
    for (const r of reglesDeFamille(f.id)) {
      const carte = document.createElement('div')
      carte.className = `rg-regle ${r.etat === 'en-place' ? 'rg-place' : 'rg-propo'}`
      const teteR = document.createElement('div')
      teteR.className = 'rg-tete'
      const badge = r.etat === 'en-place' ? 'EN PLACE' : 'PROPOSITION'
      teteR.innerHTML = `<span class="rg-titre"></span><span class="rg-badge">${badge}</span>`
      teteR.querySelector('.rg-titre')!.textContent = r.titre
      carte.appendChild(teteR)
      const texte = document.createElement('p')
      texte.className = 'rg-texte'
      texte.textContent = r.texte
      carte.appendChild(texte)
      zoneNoteRegle(r.id, carte)
      corps.appendChild(carte)
    }
  }
}
document.getElementById('regles-fermer')?.addEventListener('click', () => {
  reglesEl.hidden = true
})
reglesEl?.addEventListener('pointerdown', (e) => {
  if (e.target === reglesEl) reglesEl.hidden = true
})

// La fiche annonce la séquence jouée : bibliothèque partagée en tête
// (si elle en contient), puis l'expédition livrée à la suite.
const homeSeq = el('version-jeu')
function updateLibraryButton(): void {
  const nb = libraryLevels.filter((l) => !estCodeHub(l.code)).length
  homeSeq.title =
    nb > 0
      ? `Séquence : ${nb} tableau(x) de la bibliothèque, puis l'expédition livrée — ${playedLevels().length} salles en tout.`
      : `Expédition livrée : ${TABLEAUX.length} tableaux. La bibliothèque partagée est vide.`
}
updateLibraryButton()

// Au démarrage : si la bibliothèque contient une séquence, elle passe en
// tête de l'expédition — mais jamais au milieu d'une partie en cours.
fetchLibrary().then((lib) => {
  if (!lib || lib.length === 0) return
  libraryLevels = lib.map((s) => s.level)
  updateLibraryButton()
  renderRegistres()
  renderSalles()
  if (!hasPlayed) {
    levelIndex = 0
    restart()
  }
})

// Sonde de débogage/test : le tableau en cours d'édition
;(window as unknown as { __editorLevel: () => LevelDef | null }).__editorLevel = () =>
  editor?.currentLevel() ?? null
// L'éditeur possède son document : on le rouvre tel qu'on l'a laissé, sans
// écraser le travail en cours par le tableau qu'on vient d'essayer.
// Il se charge au premier appel : l'écran ne bascule qu'une fois l'outil
// là — un échec de chargement laisse le jeu exactement où il était.
/** Ouvre l'éditeur. Avec un profil, il y bascule (concepteur : tout
 *  l'éditeur ; joueur : l'atelier) ; sans, il garde le sien — c'est le
 *  retour d'un essai, qui doit rendre l'atelier à l'atelier. */
async function openEditor(profil?: 'concepteur' | 'joueur'): Promise<LevelEditor | null> {
  const ed = await chargeEditeur()
  if (!ed) return null
  if (profil) ed.setProfil(profil)
  if (ed.profil === 'joueur') partCommunaute()
  overlay.classList.remove('visible')
  if (mbFinOuverte()) fermeMiseEnBonbonne() // la scène de fin remplace l'overlay
  document.body.classList.remove('playing')
  // l'éditeur a la main : le jeu se met en PAUSE derrière lui — la physique
  // ne tourne plus dans son dos (« Essayer » relance, quitter rend la fiche)
  input.paused = true
  ed.open()
  return ed
}
// ---- L'ATELIER DU JOUEUR : la sortie atteinte partage la salle -------------
// La partie qui vient d'atteindre la sortie est la PREUVE que la salle se
// traverse : elle part avec la salle et en devient le premier record
// (api/_creations.ts). Le serveur trie la salle par la liste blanche
// (api/_creation.ts) et la range. La première fois, il lui donne un
// identifiant, que le brouillon de l'atelier retient : les essais réussis
// suivants RETOUCHENT la même salle au lieu d'en créer une autre — et une
// salle retouchée repart avec des records vierges.
const echappeHtml = (t: string): string =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

async function partageDepuisAtelier(
  ed: LevelEditor,
  salle: LevelDef,
  litres: number,
  temps: number,
): Promise<void> {
  const auteur = records.operator() || 'ANONYME'
  const deja = ed.creationId
  const p = await publieCreation(salle, auteur, { litres, temps }, deja || undefined)
  // L'ATELIER APPREND TOUJOURS LE RÉSULTAT. Le garde « l'écran de fin
  // est-il encore ouvert ? » passait AVANT : un retour à l'atelier avant la
  // réponse (un aperçu qui démarre à froid met une ou deux secondes) et la
  // salle publiée n'était pas notée, l'échec pas dit — « il ne s'est rien
  // passé à la fin » (le concepteur, 24/11). Seul l'écran de fin, refermé,
  // ne se rouvre pas ; l'encart « Votre salle » garde le message.
  const raison = raisonCreation() || 'le serveur est injoignable'
  if (p) {
    ed.noteCreation(p.id, salle)
    ed.notePublication(true, `${deja ? 'Republiée' : 'Publiée'} à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} : elle est dans les Créations de la communauté.`)
  } else {
    ed.notePublication(false, `La dernière publication a échoué : ${raison}.`)
  }
  if (!overlay.classList.contains('visible')) return
  if (p) {
    showOverlay(
      deja ? 'SALLE REPUBLIÉE' : 'SALLE PUBLIÉE',
      `« ${echappeHtml(salle.name)} » est en ligne, sous le nom ${echappeHtml(auteur)}, dans les Créations de la communauté. ` +
        `${fmtL(litres)} en ${fmtTime(temps)} : ${deja ? 'si la salle a changé, ses records repartent de cette partie' : 'le premier record de la salle'}.`,
      'success',
      'RETOUR À L’ÉDITEUR',
    )
  } else {
    showOverlay(
      'SORTIE ATTEINTE — NON PUBLIÉE',
      `La salle n’a pas pu être publiée : ${echappeHtml(raison)}. ` +
        `Elle reste enregistrée sur ce poste ; « ESSAYER ET PUBLIER » réessaiera.`,
      'danger',
      'RETOUR À L’ÉDITEUR',
    )
  }
}

// ---- L'ÉDITEUR DE LA CARTE DE LA STATION (editor/editeurCarte.ts) ----
// Même porte que l'éditeur de tableaux : mode concepteur, ou ?carte dans
// l'URL. Il couvre l'écran et fige la partie derrière lui.
let editeurCarte: EditeurCarte | null = null
const chargeEditeurCarte = chargeUneFois('l’éditeur de la carte', async () => {
    const { EditeurCarte } = await import('./editor/editeurCarte')
    const ec = new EditeurCarte(el('carte-editeur'), {
      quit: () => {
        ec.close()
        openHome()
      },
      partage: {
        charge: async () => {
          const p = await fetchReglage('carte')
          if (!p) return null
          cartePubliee = litCartePubliee(p.document)
          return { carte: cartePubliee, auteur: p.auteur, date: p.date }
        },
        publie: async (c) => {
          const p = await pushReglage('carte', documentCarte(c), records.operator() || 'anonyme')
          if (!p) return false
          cartePubliee = litCartePubliee(p.document)
          appliqueCartePubliee(cartePubliee)
          return cartePubliee !== null
        },
        retire: async () => {
          const ok = await deleteReglage('carte')
          if (ok) {
            cartePubliee = null
            appliqueCartePubliee(null)
          }
          return ok
        },
      },
    })
    editeurCarte = ec
    return ec
})
async function openEditeurCarte(): Promise<EditeurCarte | null> {
  const ec = await chargeEditeurCarte()
  if (!ec) return null
  overlay.classList.remove('visible')
  if (mbFinOuverte()) fermeMiseEnBonbonne() // la scène de fin remplace l'overlay
  document.body.classList.remove('playing')
  input.paused = true
  ec.open()
  return ec
}

// ---- LE RÉGLAGE DES AVARIES (editor/regieAvaries.ts) --------------------
// Le réglage de l'accident du télescope : prix, plaques, pictogrammes,
// effets de la panne et ordre du tableau, station par station. Il s'ouvre
// depuis la régie et vit AU-DESSUS d'elle : la fermer ramène à la console.
// À ne pas confondre avec le TABLEAU DES AVARIES (game/ecranAvaries.ts),
// l'écran que le joueur lit au pupitre du centre de contrôle : celui-ci le
// RÈGLE, celui-là le montre.
const regieAvariesEl = document.getElementById('regie-avaries') as HTMLDivElement
const regieAvaries = new RegieAvaries(regieAvariesEl, {
  // une COPIE : l'écran retouche la sienne et la rend par pose()
  courantes: () => avFiches.map((f) => ({ ...f })),
  pose: (fiches) => appliqueAvaries(fiches, true),
  publie: () => ({ fiches: avPubliees, ...avPublieInfo }),
  publier: async () => {
    const p = await pushReglage('avaries', documentAvaries(avFiches), records.operator() || 'anonyme')
    if (!p) return null
    avPubliees = p.document ? lisAvaries(p.document) : null
    avPublieInfo = { auteur: p.auteur, date: p.date, charge: true }
    return { fiches: avPubliees, ...avPublieInfo }
  },
  retirer: async () => {
    if (!(await deleteReglage('avaries'))) return false
    avPubliees = null
    avPublieInfo = { auteur: '', date: '', charge: true }
    return true
  },
  fermer: () => regieAvaries.close(),
})

// ---- LA RÉGIE : la console du concepteur (editor/regie.ts) ----------------
// LA SEULE PORTE des outils du concepteur sur l'accueil (les anciens boutons
// sont partis : douze portes pour douze outils, c'était l'accueil du
// concepteur qui débordait). Chaque section ouvre l'outil existant, la
// régie reste dessous et on y revient en fermant l'outil — sauf les deux
// éditeurs plein écran (tableaux, carte), qui vivent sous elle : elle se
// ferme pour eux, et leur porte ↩ ramène à l'accueil. ?editeur et ?carte
// dans l'URL restent des raccourcis.
const regieEl = document.getElementById('regie') as HTMLDivElement
const regie = new Regie(regieEl, {
  sections: [
    {
      id: 'carte',
      nom: 'LA CARTE',
      icone: '⌬',
      sous: 'modules, coursives, cadenas',
      description:
        'Le plan à routes ramifiées de la station : un module est un biome, ses salles, ses coursives et leurs conditions d’accès. L’éditeur se glisse, se lie, se vérifie, se rejoue en aperçu ; PUBLIER fait jouer la carte à tout le monde (refusé si elle a une erreur).',
      domaines: ['carte'],
      ouvre: () => {
        // l'éditeur de carte vit SOUS la régie (z-index) : on la ferme une
        // fois l'outil là, sa porte ↩ Accueil ramène à la fiche
        void openEditeurCarte().then((ec) => ec && regie.close())
      },
    },
    {
      id: 'descente',
      nom: 'LA DESCENTE',
      icone: '▼',
      sous: 'rampe, posture, pioche',
      description:
        'Le déroulement d’une run réglé de bout en bout : le plafond de difficulté, la forme de la rampe, la posture des rangs et les quatre poids de l’algorithme qui choisit les tableaux. Le plan se déroule rang par rang sous les yeux et se tire à blanc ; PUBLIER le fait jouer à tout le monde.',
      domaines: ['plan-voie'],
      ouvre: () => ouvreDescente(),
    },
    {
      id: 'planche',
      nom: 'LA PLANCHE',
      icone: '▧',
      sous: 'les salles, leur ordre, leur biome',
      description:
        'Toutes les salles de la bibliothèque partagée en vignettes : glisser pour réordonner la séquence, régler le code atelier et le biome, essayer d’un clic. La bibliothèque est partagée d’office.',
      domaines: [],
      ouvre: () => void ouvrePlanche(),
    },
    {
      id: 'journal',
      nom: 'RÉCIT & FINS',
      icone: '🚪',
      sous: 'fragments, fins, seuils',
      description:
        'Le récit et les fins que chaque expédition bouclée révèle, dans l’ordre du concepteur ; le seuil de la révélation et celui du dénouement. Brouillon par poste, PUBLIER pour tous. La mémoire, la rareté et la vidéo de chaque entrée se règlent dans le codex.',
      domaines: ['journal'],
      ouvre: () => void atelierJournal.open(),
    },
    {
      id: 'scenario',
      nom: 'SCÉNARIO & MONTAGE',
      icone: '▤',
      sous: 'cinématiques, règles, séquences',
      description:
        'La table de montage : les cinématiques, le scénario qui les déclenche (avant le hub, au lancement, à la révélation, au dénouement…) et les séquences jouées dans le tableau. Cinématiques et scénario se partagent par la bibliothèque ; les séquences se publient depuis leur onglet.',
      domaines: ['sequences'],
      ouvre: () => montage.open(),
    },
    {
      id: 'codex',
      nom: 'LE CODEX',
      icone: '◉',
      sous: 'fiches, mémoire, rareté, vidéo',
      description:
        'Le manuel écrit par la partie : les fiches d’expérience et le journal. Sous chaque fiche, l’atelier règle la mémoire gravée à la découverte, la rareté et la vidéo de l’effet — publiés pour tous dès l’enregistrement.',
      domaines: ['codex'],
      ouvre: () => ecranCodex.open(),
    },
    {
      id: 'marchand',
      nom: 'MARCHAND & ORBES',
      icone: '🔮',
      sous: 'ce qui s’achète en mémoire',
      description:
        'Le marchand du hub : les orbes d’essence de conscience (une transformation ou un état chacun, ils ouvrent les cadenas de la carte), les améliorations durables, les provisions — payés en mémoire. Les prix et le catalogue vivent dans le code pour l’instant.',
      domaines: [],
      ouvre: () => ouvreMarchand(),
    },
    {
      id: 'avaries',
      nom: 'LES AVARIES',
      icone: '🛠️',
      sous: 'l’accident du télescope',
      description:
        'Les stations du module laissées en panne par l’accident : le prix en mémoire de chacune, sa plaque, son pictogramme, la ligne de sa remise en état, les trois effets de sa panne (le module s’assombrit, les écrans du plot s’éteignent, une porte condamne l’aile) et l’ordre du TABLEAU DES AVARIES. PUBLIER POUR TOUS fait jouer ces avaries à tout le monde.',
      domaines: ['avaries'],
      ouvre: () => regieAvaries.open(),
    },
    {
      id: 'recompenses',
      nom: 'LES RÉCOMPENSES',
      icone: '❖',
      sous: 'les cartes du tirage',
      description:
        'Le catalogue des instruments et la forge : une carte fabriquée ici se tire, s’emporte et agit comme une carte gravée. PUBLIER POUR TOUS la met au tirage de tout le monde.',
      domaines: ['recompenses'],
      ouvre: () => ouvreRecompenses(),
    },
    {
      id: 'textes',
      nom: 'LES TEXTES',
      icone: '¶',
      sous: 'tout ce que le joueur lit',
      description:
        'Le catalogue des textes, chaque entrée avec sa clé et l’endroit où elle paraît : le plan de travail de la réécriture et le socle d’une traduction. PUBLIER fait lire les retouches à tout le monde.',
      domaines: ['textes'],
      ouvre: () => ouvreTextes(),
    },
    // ---- les autres outils : ils ne règlent pas le système de run, mais
    // ils avaient un bouton sur l'accueil — la régie est leur seule porte
    {
      id: 'editeur',
      groupe: 'AUTRES OUTILS',
      nom: 'ÉDITEUR DE TABLEAUX',
      icone: '✎',
      sous: 'créer ou modifier une salle',
      description:
        'L’éditeur de tableaux : les surfaces, les mécanismes, les zones, le biome et le code atelier d’une salle — publiée dans la bibliothèque partagée, elle entre dans la planche et dans la pioche.',
      domaines: [],
      ouvre: () => {
        void openEditor('concepteur').then((ed) => ed && regie.close())
      },
    },
    {
      id: 'regles',
      groupe: 'AUTRES OUTILS',
      nom: 'RÈGLES DE GÉNÉRATION',
      icone: '§',
      sous: 'le cahier du générateur',
      description:
        'Ce que le générateur fait (annotable), ce qu’un level designer en attend (propositions), et vos règles nouvelles en texte libre — partagé entre concepteurs, relu au moment d’implémenter.',
      domaines: [],
      ouvre: () => void ouvreRegles(),
    },
    {
      id: 'salles',
      groupe: 'AUTRES OUTILS',
      nom: 'SALLES',
      icone: '▦',
      sous: 'la réserve du poste',
      description: 'Les salles de ce poste : rejouables, publiables dans la bibliothèque partagée d’un geste.',
      domaines: [],
      ouvre: () => {
        sallesEl.hidden = false
      },
    },
    {
      id: 'pupitre',
      groupe: 'AUTRES OUTILS',
      nom: 'PUPITRE D’ESSAIS',
      icone: '▚',
      sous: 'simuler les événements',
      description: 'Simuler les événements du jeu au doigt — cérémonie, bonbonne, paliers, sons — sans console navigateur.',
      domaines: [],
      ouvre: () => {
        pupitreEl.hidden = false
        pupDit('')
      },
    },
  ],
  statuts: async () => {
    const [plan, carte, rec, tx, seq, av, jr, cx] = await Promise.all([
      fetchReglage('plan-voie'),
      fetchReglage('carte'),
      fetchReglage('recompenses'),
      fetchReglage('textes'),
      fetchReglage('sequences'),
      fetchReglage('avaries'),
      fetchJournal(),
      fetchReglagesCodex(),
    ])
    const de = (nom: string, p: { document: unknown; auteur: string; date: string } | null, detail?: string) =>
      p ? { nom, publie: p.document !== null, auteur: p.auteur, date: p.date, detail } : { nom, publie: false, auteur: '', date: '', injoignable: true }
    const nCx = cx ? Object.keys(cx).length : 0
    return {
      'plan-voie': de('Le plan de la descente', plan),
      carte: de('La carte de la station', carte),
      recompenses: de('Les cartes de l’atelier', rec, rec?.document ? `${(rec.document as { cartes?: unknown[] }).cartes?.length ?? 0} carte(s)` : undefined),
      textes: de('Les retouches de textes', tx),
      sequences: de('Les séquences', seq, seq?.document ? `${(seq.document as { sequences?: unknown[] }).sequences?.length ?? 0} séquence(s)` : undefined),
      avaries: de('Les avaries du module', av, av?.document ? detailAvaries(lisAvaries(av.document)) : undefined),
      journal: jr
        ? { nom: 'Le récit et les fins', publie: jr.journal !== null, auteur: jr.auteur, date: jr.date, detail: jr.journal ? `${jr.journal.recit.length} fragments, ${jr.journal.fins.length} fin(s)` : undefined }
        : { nom: 'Le récit et les fins', publie: false, auteur: '', date: '', injoignable: true },
      codex: cx
        ? { nom: 'Les réglages du codex', publie: nCx > 0, auteur: '', date: '', detail: `${nCx} fiche(s) réglée(s)` }
        : { nom: 'Les réglages du codex', publie: false, auteur: '', date: '', injoignable: true },
    }
  },
  tir: (n) => tirABlanc(journalCourant(), scenario, n),
  cle: { posee: clePosee, range: rangeCle, verifie: verifieCle },
  fermer: () => regie.close(),
})
document.getElementById('home-regie')?.addEventListener('click', () => regie.open())
// ---- LE MULTI (multi/ecranMulti.ts) : jouer à deux -------------------------
// Ouvert à tous (depuis le 22/11), et chargé à la demande comme l'atelier : tout
// son dossier (une copie du solveur, un rendu, la liaison) reste hors du
// paquet de départ. Tant qu'il est ouvert, le jeu derrière lui ne simule ni
// ne dessine (corpsImage rend la main) : la machine qui héberge une partie
// a mieux à faire que d'animer une cuve que personne ne voit.
let multiOuvert = false
const chargeMulti = chargeUneFois('le multi', async () => {
  const { creeEcranMulti } = await import('./multi/ecranMulti')
  return creeEcranMulti(() => {
    multiOuvert = false
    // La manette du jeu n'est pas relevée tant que le multi couvre l'écran,
    // mais elle n'a pas cessé de NOTER les appuis : sans cette relève à
    // blanc, le A qui vient de valider « retour à l'accueil » dans le multi
    // validerait aussi le bouton principal de l'accueil à l'image suivante.
    manette.poll(performance.now() / 1000)
  })
})
const ouvreMulti = (code?: string): void => {
  void chargeMulti().then((ecran) => {
    if (!ecran) return
    multiOuvert = true
    ecran.ouvre(code)
  })
}
document.getElementById('home-multi')?.addEventListener('click', () => ouvreMulti())
// LES CRÉATIONS DES JOUEURS (game/ecranCreations.ts) : jouées hors de
// l'expédition, par le même chemin que les essais de la planche
const creationsEl = document.getElementById('creations') as HTMLDivElement
const ecranCreations = new EcranCreations(creationsEl, {
  jouer: (lvl, c) => {
    ecranCreations.close()
    partCommunaute()
    startTest([lvl])
    // startTest peut rendre la main à la fiche (nom d'opérateur manquant) :
    // le retour ne s'arme que si la partie a vraiment démarré
    if (document.body.classList.contains('playing')) fromCreation = c
  },
  creer: () => {
    ecranCreations.close()
    void openEditor('joueur')
  },
  // une salle publiée depuis ce poste se rouvre dans l'atelier : sa copie
  // de MES SALLES, sinon la version en ligne
  modifier: (lvl, id) => {
    ecranCreations.close()
    void openEditor('joueur').then((ed) => ed?.ouvreCreation(id, lvl))
  },
  fermer: () => ecranCreations.close(),
  operateur: () => records.operator(),
})
document.getElementById('home-creations')?.addEventListener('click', () => ecranCreations.open())
// COMMUNAUTÉ s'ouvre SUR PLACE, dans le rail : ses deux choix paraissent
// dessous (le concepteur, 24/11 : « un sous-menu dans le même style »)
document.getElementById('home-communaute')?.addEventListener('click', (e) => {
  const b = e.currentTarget as HTMLButtonElement
  const sous = document.getElementById('acc-communaute')
  if (!sous) return
  const ouvert = b.getAttribute('aria-expanded') !== 'true'
  b.setAttribute('aria-expanded', String(ouvert))
  sous.hidden = !ouvert
})

/** La sortie atteinte dans une création : la partie part dans ses records
 *  (api/_creations.ts), et l'écran de fin dit ce qu'elle y vaut. */
async function recordDepuisCreation(
  c: { id: string; empreinte: string },
  litres: number,
  temps: number,
): Promise<void> {
  const r = await deposeRecordCreation(c.id, c.empreinte, records.operator() || 'ANONYME', litres, temps)
  // l'écran de fin a pu être refermé entre-temps : on ne le rouvre pas
  if (!overlay.classList.contains('visible')) return
  const b = bilanPartie(r ? r.ameliore : null, r ? r.records : null, litres, temps)
  showOverlay(b.titre, echappeHtml(b.texte), r ? 'success' : 'danger', 'RETOUR AUX CRÉATIONS')
}

// L'ATELIER DU JOUEUR : l'éditeur, au profil joueur (editor/profilJoueur.ts)
document.getElementById('home-atelier')?.addEventListener('click', () => {
  void openEditor('joueur')
})
// LE LIEN D'INVITATION : « ?multi=CODE » mène droit dans la partie —
// l'ami n'a ni bouton à trouver ni code à taper (sur un téléphone, c'est la
// différence entre rejoindre et renoncer). Comme le bouton, il vaut pour
// tous (il demandait « ?dev » tant que le multi était réservé au
// concepteur ; un vieux lien qui l'a gardé marche toujours).
{
  const code = new URLSearchParams(location.search).get('multi')
  if (code) ouvreMulti(code)
}
// Sonde de test : la carte en cours d'édition
;(window as unknown as { __carte: () => unknown }).__carte = () =>
  editeurCarte?.carteCourante() ?? null
// ---- Le panneau COMMANDES : trois onglets (PC, manette, tactile) ----
// Les commandes ont quitté la fiche : un bouton, un panneau, trois écrans.
const cmdsEl = document.getElementById('cmds') as HTMLDivElement
function ongletCmds(nom: string): void {
  for (const b of Array.from(
    cmdsEl.querySelectorAll<HTMLButtonElement>('[data-onglet]'),
  )) {
    b.classList.toggle('on', b.dataset.onglet === nom)
  }
  for (const p of Array.from(
    cmdsEl.querySelectorAll<HTMLElement>('[data-page]'),
  )) {
    p.hidden = p.dataset.page !== nom
  }
}
document.getElementById('home-cmds')?.addEventListener('click', () => {
  // l'onglet d'accueil suit la façon de jouer : tactile au doigt, sinon PC
  ongletCmds(window.matchMedia('(pointer: coarse)').matches ? 'tactile' : 'pc')
  cmdsEl.hidden = false
})
for (const b of Array.from(
  cmdsEl.querySelectorAll<HTMLButtonElement>('[data-onglet]'),
)) {
  b.addEventListener('click', () => ongletCmds(b.dataset.onglet!))
}
document.getElementById('cmds-fermer')?.addEventListener('click', () => {
  cmdsEl.hidden = true
})
cmdsEl.addEventListener('pointerdown', (e) => {
  if (e.target === cmdsEl) cmdsEl.hidden = true // toucher le voile referme
})

// ---- Plein écran : PC comme mobile — masqué là où l'API manque (iOS) ----
const pleinBtn = document.getElementById(
  'home-plein',
) as HTMLButtonElement | null
function majPictoPlein(): void {
  if (!pleinBtn) return
  pleinBtn.innerHTML = document.fullscreenElement ? PICTOS_ACCUEIL.quitterPlein : PICTOS_ACCUEIL.plein
  const nom = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'
  pleinBtn.title = nom
  pleinBtn.setAttribute('aria-label', nom)
}
majPictoPlein()
{
  const cmds = document.getElementById('home-cmds')
  if (cmds) cmds.innerHTML = PICTOS_ACCUEIL.commandes
  const params = document.getElementById('home-params')
  if (params) params.innerHTML = PICTOS_ACCUEIL.parametres
}
if (pleinBtn) {
  if (!document.documentElement.requestFullscreen) {
    pleinBtn.hidden = true
  } else {
    pleinBtn.addEventListener('click', () => {
      if (document.fullscreenElement) void document.exitFullscreen()
      else void document.documentElement.requestFullscreen().catch(() => {})
    })
    document.addEventListener('fullscreenchange', () => {
      majPictoPlein()
    })
  }
}
window.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement | null
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return
  if (e.key === 'Escape') {
    if (lecteurCine.actif) return // le lecteur gère lui-même son Échap (sauter)
    // le plan de la station passe AVANT tout : c'est le voile du dessus, et
    // il a figé la partie — Échap doit d'abord la rendre
    if (stationEl && !stationEl.hidden) ouvreStation(false)
    else if (editeurCarte?.visible) {
      // le geste, puis la sélection, puis l'écran : Échap défait dans l'ordre
      if (!editeurCarte.echap()) {
        editeurCarte.close()
        openHome()
      }
    } else if (!marchandEl.hidden) marchandEl.hidden = true
    else if (!recsEl.hidden)
      fermerRecs() // les voiles d'abord
    else if (!cmdsEl.hidden) cmdsEl.hidden = true
    else if (!sallesEl.hidden) sallesEl.hidden = true
    else if (imagerie.visible) imagerie.close()
    else if (el('montage').classList.contains('visible')) montage.close()
    else if (document.body.classList.contains('playing')) openHome()
    else closeHome()
  } else if (e.key === 'Tab' && actionDeTouche('Tab') === 'dossier') {
    // le dossier passe par la table des commandes (input.onCommande) ; ici
    // on empêche seulement la tabulation de promener le focus
    e.preventDefault()
  }
  // légende, états, dossier, recadrage : voir la table des commandes
  // (game/commandes.ts) — ils arrivent par input.onCommande, redéfinis ou non
})

let sim = createSim(level)
// Sonde de débogage : accès à la simulation depuis la console du navigateur
const exposeSim = (): void => {
  ;(window as unknown as { __sim: FluidSim }).__sim = sim
}
exposeSim()
const camera = new Camera()
;(window as unknown as { __cam: Camera }).__cam = camera
;(window as unknown as { __params: SimParams }).__params = params
;(window as unknown as { __audio: AudioFx }).__audio = audio
// Sonde de test : injecter des zones dans le tableau courant sans l'éditeur
;(
  window as unknown as { __zones: (z: NonNullable<LevelDef['zones']>) => void }
).__zones = (z) => {
  level.zones = z
  buildWorldLabels()
}
// Sonde de test : régler la lumière générale du tableau courant en direct
;(window as unknown as { __ambiante: (v: number) => void }).__ambiante = (
  v,
) => {
  level.ambiante = Math.max(0, Math.min(1, v))
}

camera.snapTo(sim.stats.centroidX, sim.stats.centroidY, 1)

// Chargement des noyaux WASM, en arrière-plan : le jeu démarre sur le
// moteur JS et bascule dès que le module est prêt (sauf choix contraire au
// voile PARAMÈTRES). Échec de chargement = on reste en JS, sans bruit.
fetch('/noyaux.wasm')
  .then((r) =>
    r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))),
  )
  .then((buf) => NoyauxWasm.charge(buf))
  .then((n) => {
    noyauxWasm = n
    appliqueMoteur(sim)
    majMoteurUI()
  })
  .catch(() => {
    noyauxWasm = null
    majMoteurUI()
  })

const renderer = new Renderer(canvas, CAPACITY)
const rendererNe = performance.now() // pour dater l'attente de compilation
const loop = new FixedLoop()
const input = new Input()
// Ouverture directe par ?editeur — APRÈS la naissance d'input : openEditor
// met le jeu en pause via input, l'appeler plus haut plantait tout le
// module au premier lancement (TDZ) et laissait une page à moitié câblée.
if (new URLSearchParams(location.search).has('editeur')) {
  hasPlayed = true
  void openEditor('concepteur')
}
if (new URLSearchParams(location.search).has('carte')) {
  hasPlayed = true
  void openEditeurCarte()
}
// CRYOSTASE : tant que l'éveil n'a pas été joué, l'échantillon attendait
// GELÉ dès le premier pixel — même en dérive derrière la fiche. Elle ne vaut
// plus que si l'éveil se joue de lui-même (EVEIL_PAR_DEFAUT) : sans lui, le
// corps de la cuve du menu se figeait (888 particules sur 900 en 25 s,
// mesuré le 22/11) sans qu'aucune carte vienne jamais dire comment redevenir
// liquide — « supprime le fait d'être congelé au début » (le concepteur).
if (EVEIL_PAR_DEFAUT && !coffre.stockage.getItem(CLE_EVEIL)) input.freezeIntent = true

// ---- Manette (Steam Deck, Xbox, DualSense) ----
// Elle pilote le même pointeur que le doigt : un curseur en orbite autour du
// corps, la gâchette pour agir. Le tactile garde toujours la priorité.
const manette = new Manette()
const manetteCurseur = { x: 0, y: 0 }
let manetteTenait = false // le « doigt » manette était posé à l'image d'avant
// LE CURSEUR DANS LE VOLUME (game/curseurVolume.ts) : LB tenu, le
// stick gauche le promène dans le corps et A regroupe LÀ — le clic sur le
// corps, qui n'existait qu'à la souris
const curseurVol = nouveauCurseurVolume()
let regroupeAuCurseur = false // A tenu en mode curseur : on se rassemble au curseur
// A déjà enfoncé quand on prend ou lâche la gâchette : il attend d'être
// relâché. Sans cela, lâcher la gâchette un instant avant A changeait le
// regroupement en ÉJECTION (payante), et la prendre en pleine éjection la
// changeait en regroupement — le geste d'après doit être un geste voulu.
let manetteAttendRelache = false
const CURSEUR_VOL_PX_S = 520 // course du curseur, stick à fond (px écran par seconde)
/** Le bouton du curseur de regroupement est-il TENU ? */
function curseurTenu(): boolean {
  const b = boutonDe('curseur')
  return b !== null && manette.tenu(b)
}

function boutonVisible(el: HTMLElement | null): el is HTMLElement {
  if (!el || (el as HTMLButtonElement).hidden) return false
  const r = el.getBoundingClientRect()
  const st = getComputedStyle(el)
  return (
    r.width > 0 &&
    r.height > 0 &&
    st.visibility !== 'hidden' &&
    st.pointerEvents !== 'none'
  )
}

/** A dans les écrans de JEU (relance, fin de tableau) : valide le bouton.
 *  CONTINUER n'y est PAS : il s'offre en pleine partie, quand le corps a
 *  encore de quoi nager — A le validait dès son apparition, et le joueur ne
 *  pouvait plus piloter le reste du volume sans conclure. Il a son geste,
 *  « conclure » (croix ↓ par défaut). */
function clicMenuManette(): boolean {
  for (const id of ['relance', 'overlay-btn']) {
    const el = document.getElementById(id)
    if (boutonVisible(el)) {
      el.click()
      return true
    }
  }
  return false
}

// ---- LA NAVIGATION MANETTE DES MENUS : générique, le même geste partout --
// Fini la liste de boutons codée en dur : l'écran ACTIF est le premier
// visible de la pile ci-dessous, et ses éléments actionnables (boutons,
// sélecteurs, cases) se parcourent à la croix ou au stick dans l'ORDRE
// VISUEL — la navigation est en 2D : on va au plus proche dans la
// direction pressée. A active, B REVIENT (chaque écran déclare sa porte
// de sortie), gauche/droite ajustent un sélecteur, et le focus — liseré
// bleu — reste toujours en vue (défilement suiveur).
interface CoucheMenu {
  id: string
  /** ce que B déclenche : l'id du bouton de fermeture de l'écran */
  retour?: string
  /** couche LÉGÈRE (légende, états, panneau d'instruments, dossier, ouverts
   * en pleine partie) : seul B est capté — le jeu garde tous ses boutons */
  legere?: boolean
  /** condition d'activation supplémentaire (défaut : le conteneur est visible) */
  actif?: () => boolean
  /** l'écran CONDUIT sa manette lui-même (le schéma des maquettes : croix
   * = grille, LB/RB = rayon, A/X/Y = actions) — le parcours générique
   * ne s'y applique pas, B reste la porte de sortie */
  pilote?: () => void
}
const COUCHES_MENU: CoucheMenu[] = [
  { id: 'mb-veil' }, // la cérémonie : pas de porte de sortie — on choisit
  { id: 'annonce', retour: 'an-fermer' }, // les nouveautés, par-dessus la fiche
  { id: 'creations', retour: 'cr-fermer' }, // les créations de la communauté : sans elles ici, B ne les fermait pas et la fiche dessous volait la croix
  { id: 'codex', retour: 'codex-fermer', pilote: () => ecranCodex.manette(manette, manettePollNow) },
  { id: 'cmds', retour: 'cmds-fermer' },
  { id: 'planche', retour: 'planche-fermer' },
  { id: 'regles', retour: 'regles-fermer' },
  { id: 'journal-atelier', retour: 'aj-fermer' }, // l'atelier du journal (récit & fins)
  { id: 'regie', retour: 'regie-fermer' }, // la console du concepteur — sous les outils, donc après eux
  { id: 'cycle', retour: 'cycle-fermer' }, // les mémoires — ouvertes au banc du hub aussi
  { id: 'marchand', retour: 'marchand-fermer', pilote: () => ecranMarchand.manette(manette, manettePollNow) }, // le marchand — ouvert à l'étal du hub aussi
  { id: 'salles', retour: 'salles-fermer' },
  { id: 'records', retour: 'records-fermer' },
  // ouvrables AU CONTACT d'un pupitre, donc en pleine partie : sans elles
  // ici, la manette n'avait aucun bouton pour refermer un voile qui fige
  // l'essai — Échap ouvrait la fiche par-dessus, et B ne faisait rien
  { id: 'reparations', retour: 'repar-fermer', pilote: () => ecranAvaries.manette(manette, manettePollNow) },
  { id: 'fioles', retour: 'fioles-fermer' },
  { id: 'sauvegardes', retour: 'sauvegardes-fermer' },
  { id: 'rejeu-barre', retour: 'rejeu-quitter' }, // le rejeu d'un fantôme : B quitte
  { id: 'livraisons', retour: 'livraisons-fermer' },
  // l'écran des commandes se pose SUR les paramètres : il passe donc avant
  { id: 'touches', retour: 'touches-fermer' },
  { id: 'params', retour: 'params-fermer' },
  // le dossier vit HORS-CHAMP, jamais masqué (c'est le glissement qui le
  // montre) : sans cette condition il passerait pour visible, fermé, et
  // volerait B et le stick droit à toute la partie
  {
    id: 'dossier',
    retour: 'do-fermer',
    legere: true,
    actif: () =>
      document.getElementById('dossier')?.classList.contains('ouvert') === true,
  },
  { id: 'legend', retour: 'legend-close', legere: true },
  { id: 'states', retour: 'states-close', legere: true },
  { id: 'instr-panel', retour: 'hud-instr-chip', legere: true },
  {
    id: 'home',
    retour: 'start', // B depuis la fiche : reprendre l'essai (s'il y en a un)
    actif: () => !document.body.classList.contains('playing'),
  },
]

function elementVisible(el: HTMLElement | null): el is HTMLElement {
  if (!el || el.hidden) return false
  const r = el.getBoundingClientRect()
  if (r.width <= 0 || r.height <= 0) return false
  const st = getComputedStyle(el)
  return st.visibility !== 'hidden' && st.display !== 'none'
}

/** L'écran actuellement au-dessus, s'il y en a un. */
function coucheMenuActive(): CoucheMenu | null {
  for (const c of COUCHES_MENU) {
    const el = document.getElementById(c.id)
    if (!elementVisible(el)) continue
    if (c.actif && !c.actif()) continue
    return c
  }
  return null
}

/** Les éléments actionnables de l'écran, visibles et vivants. */
function actionnables(couche: HTMLElement): HTMLElement[] {
  const els = couche.querySelectorAll<HTMLElement>(
    'button, select, input[type="checkbox"], input[type="range"], [role="button"]',
  )
  return [...els].filter(
    (el) =>
      elementVisible(el) &&
      !(el as HTMLButtonElement).disabled &&
      getComputedStyle(el).pointerEvents !== 'none',
  )
}

// le focus par écran : l'élément visé survit à l'aller-retour d'un
// sous-menu ; s'il disparaît (liste reconstruite), on reprend au début
const focusParCouche = new Map<string, HTMLElement>()
let padNavPret = true // anti-répétition du stick
let padNavDepuis = 0 // début du maintien, pour la répétition auto

/** Un pas de navigation 2D : le plus proche dans la direction pressée. */
function plusProcheVers(
  depuis: HTMLElement,
  parmi: HTMLElement[],
  dx: number,
  dy: number,
): HTMLElement | null {
  const a = depuis.getBoundingClientRect()
  const ax = (a.left + a.right) / 2
  const ay = (a.top + a.bottom) / 2
  let mieux: HTMLElement | null = null
  let mieuxScore = Infinity
  for (const el of parmi) {
    if (el === depuis) continue
    const b = el.getBoundingClientRect()
    const bx = (b.left + b.right) / 2
    const by = (b.top + b.bottom) / 2
    const le = (bx - ax) * dx + (by - ay) * dy // l'avancée dans la direction
    if (le < 4) continue
    const travers = Math.abs((bx - ax) * dy) + Math.abs((by - ay) * dx)
    const score = le + travers * 2.2
    if (score < mieuxScore) {
      mieuxScore = score
      mieux = el
    }
  }
  return mieux
}

// ---- Le DÉFILEMENT au stick droit : le geste « pavé » du Steam Deck ----
// Dans n'importe quel écran de menu, le stick droit (ou le pavé configuré
// en joystick) fait défiler — comme la molette en mode bureau. On défile
// le conteneur du focus s'il en a un, sinon le plus grand défilable de
// l'écran (mémorisé tant qu'il reste valable).
const defilables = new Map<string, HTMLElement>()

function conteneurDefilant(
  couche: HTMLElement,
  depuis: HTMLElement | null,
): HTMLElement | null {
  const defile = (el: HTMLElement): boolean => {
    if (
      el.scrollHeight <= el.clientHeight + 4 &&
      el.scrollWidth <= el.clientWidth + 4
    )
      return false
    const st = getComputedStyle(el)
    return /(auto|scroll)/.test(st.overflowY + st.overflowX)
  }
  let el: HTMLElement | null = depuis
  while (el && el !== couche.parentElement) {
    if (defile(el)) return el
    el = el.parentElement
  }
  const connu = defilables.get(couche.id)
  if (connu && couche.contains(connu) && defile(connu)) return connu
  if (defile(couche)) {
    defilables.set(couche.id, couche)
    return couche
  }
  let mieux: HTMLElement | null = null
  let aire = 0
  for (const cand of couche.querySelectorAll<HTMLElement>(
    'div, section, aside',
  )) {
    if (!defile(cand)) continue
    const r = cand.getBoundingClientRect()
    if (r.width * r.height > aire) {
      aire = r.width * r.height
      mieux = cand
    }
  }
  if (mieux) defilables.set(couche.id, mieux)
  return mieux
}

function defileCouche(couche: CoucheMenu, dt: number): void {
  if (Math.abs(manette.panX) < 0.02 && Math.abs(manette.panY) < 0.02) return
  const host = document.getElementById(couche.id)
  if (!host) return
  const vise = focusParCouche.get(couche.id) ?? null
  const sc = conteneurDefilant(host, vise && host.contains(vise) ? vise : null)
  if (!sc) return
  sc.scrollTop += manette.panY * 1100 * dt
  sc.scrollLeft += manette.panX * 1100 * dt
}

/** La navigation d'un écran de menu, une image. */
function navigueMenu(couche: CoucheMenu, dt: number): void {
  const host = document.getElementById(couche.id)!
  // le stick droit défile — dans tous les écrans, légers compris
  defileCouche(couche, dt)
  // B : la porte de sortie de l'écran
  if (manette.edge(BOUTON.B) && couche.retour) {
    const porte = document.getElementById(couche.retour)
    if (boutonVisible(porte)) {
      porte.click()
      return
    }
  }
  if (couche.legere) return // légende & co : B seulement, le jeu garde la main
  // ☰ (Start) depuis la fiche : reprendre l'essai directement
  if (couche.id === 'home' && manette.edge(BOUTON.START)) {
    document.getElementById('start')?.click()
    return
  }
  // le codex garde ses fermetures historiques (START et SELECT)
  if (
    couche.id === 'codex' &&
    (manette.edge(BOUTON.START) || manette.edge(BOUTON.SELECT))
  ) {
    document.getElementById('codex-fermer')?.click()
    return
  }
  // l'écran qui conduit sa manette lui-même : à lui la croix et les boutons
  if (couche.pilote) {
    couche.pilote()
    return
  }
  const els = actionnables(host)
  // la cérémonie en phase contemplative (bilan) : aucun bouton — A avance
  if (els.length === 0) {
    if (manette.edge(BOUTON.A))
      host.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    return
  }
  let vise = focusParCouche.get(couche.id) ?? null
  if (!vise || !els.includes(vise)) vise = els[0]
  // la direction pressée : croix, ou stick avec un cran anti-répétition
  // (puis répétition douce au maintien — les longues listes se parcourent)
  let dx = 0
  let dy = 0
  if (manette.edge(BOUTON.HAUT)) dy = -1
  else if (manette.edge(BOUTON.BAS)) dy = 1
  else if (manette.edge(BOUTON.GAUCHE)) dx = -1
  else if (manette.edge(BOUTON.DROITE)) dx = 1
  else if (manette.force > 0.55) {
    const now = performance.now() / 1000
    if (padNavPret || now - padNavDepuis > 0.34) {
      if (Math.abs(manette.dirY) > Math.abs(manette.dirX))
        dy = manette.dirY > 0 ? 1 : -1
      else dx = manette.dirX > 0 ? 1 : -1
      if (padNavPret) padNavDepuis = now
      else padNavDepuis = now - 0.22 // la répétition suivante vient plus vite
      padNavPret = false
    }
  }
  if (manette.force < 0.3) padNavPret = true
  // un SÉLECTEUR visé : gauche/droite changent sa valeur, pas le focus
  if (dx !== 0 && vise instanceof HTMLSelectElement) {
    const n = vise.options.length
    if (n > 0) {
      vise.selectedIndex = Math.max(0, Math.min(n - 1, vise.selectedIndex + dx))
      vise.dispatchEvent(new Event('change', { bubbles: true }))
    }
    dx = 0
  }
  if (dx !== 0 || dy !== 0) {
    const prochain = plusProcheVers(vise, els, dx, dy)
    if (prochain) vise = prochain
  }
  const avant = focusParCouche.get(couche.id) ?? null
  focusParCouche.set(couche.id, vise)
  // le liseré s'affiche si la MANETTE a la main (a parlé plus récemment
  // que le pointeur) — pas de fenêtre de temps : sur un menu au rendu
  // plafonné, une horloge expirerait entre deux images. UN SEUL liseré à
  // l'écran : celui de la couche active — l'écran de dessous rend le sien
  // (il le retrouvera par la mémoire de focus en revenant).
  const padALaMain = manette.lastActivity > input.lastPointerAt
  const avaitLisere = vise.classList.contains('pad-focus')
  for (const el of document.querySelectorAll<HTMLElement>('.pad-focus'))
    if (el !== vise) el.classList.remove('pad-focus')
  vise.classList.toggle('pad-focus', padALaMain)
  if (dx !== 0 || dy !== 0)
    vise.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  // LE SURVOL À LA MANETTE : viser un élément vaut le survoler. La carte de
  // la station, les portes de la mini-carte, l'écran LA STATION lisent le
  // pointeur et le focus clavier pour peindre leur fiche et leur
  // projection ; la manette ne posait ni l'un ni l'autre (revue du 16/09).
  // Un événement « pad-vise » part quand la visée change (ou quand la
  // manette reprend la main sur la même cible), « pad-quitte » part de
  // l'ancienne cible ; ces écrans les écoutent comme un survol et sa fin.
  if (padALaMain && (vise !== avant || !avaitLisere)) {
    if (avant && avant !== vise)
      avant.dispatchEvent(new CustomEvent('pad-quitte', { bubbles: true }))
    vise.dispatchEvent(new CustomEvent('pad-vise', { bubbles: true }))
  }
  // A ouvre. Un module de la carte est un <g> SVG : il porte role="button"
  // mais pas click() (HTMLElement seulement) — on lui envoie l'événement
  if (manette.edge(BOUTON.A)) {
    if (typeof (vise as { click?: unknown }).click === 'function') vise.click()
    else vise.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  }
}
// sonde du banc d'essai : l'état de la navigation manette, lisible du dehors
let manettePolls = 0
let manettePollNow = 0
;(window as unknown as { __menu: unknown }).__menu = {
  couche: () => coucheMenuActive()?.id ?? null,
  pad: () => ({
    connectee: manette.connectee,
    active: manette.active,
    polls: manettePolls,
    now: manettePollNow,
    vie: manette.lastActivity,
  }),
  actionnables: (id: string) => {
    const el = document.getElementById(id)
    return el ? actionnables(el).length : -1
  },
}
input.attach(canvas)
// la cuve de l'accueil se touche dès le menu (game/cuveAccueil.ts) : seul
// le geste d'éjecter, et seulement elle — un voile ouvert par-dessus prend
// les touchers avant le canvas
input.vitrine = () => level.code === CODE_ACCUEIL

const monitor: BenchMonitor = {
  fps: 0,
  particles: 0,
  volume: 0,
  speed: 0,
  quality: 0,
  physMs: 0,
  renderMs: 0,
  overview: false,
}

// Vortex de regroupement : déclenché au clic droit, actif vortexDuration s
const vortex = { x: 0, y: 0, timer: 0 }

// LE VIDE QUI ASPIRE (game/vide.ts) : la minuterie du corps attardé
// au-dessus du dehors, et les blocs de vide du tableau — filtrés une fois
// par tableau (la référence des boîtes change à chaque chargement).
const vide = nouvelEtatVide()
let videBlocs: ObstacleBox[] = []
let videBoites: readonly ObstacleBox[] | null = null
function majVideAuPas(dt: number): void {
  if (videBoites !== level.boxes) {
    videBoites = level.boxes
    videBlocs = blocsVide(level.boxes)
  }
  if (videBlocs.length === 0 && !vide.prise) return
  // l'impulsion de départ attend : le corps n'est pas encore lâché
  if (impulsionEnAttente) return
  if (!vide.prise) {
    if (sim.dispersed || sim.playerCount === 0) return
    const x = sim.stats.centroidX
    const y = sim.stats.centroidY
    if (majVide(vide, audessusDuVide(videBlocs, x, y), x, y, dt)) {
      manette.rumble(1, 600) // la brèche prend : ça se sent dans les mains
    }
    return
  }
  majVide(vide, true, vide.oeilX, vide.oeilY, dt)
  // le débit se règle sur le corps de DÉPART : un corps plein part en
  // VIDE_ENGLOUTI secondes, un corps entamé plus vite — jamais d'un coup
  const debit = Math.max(60, sim.baseVolume / VIDE_ENGLOUTI)
  sim.applyAspirationVide(vide.oeilX, vide.oeilY, dt, forceVide(vide), debit)
}

// Le pointeur est-il posé SUR le corps ? (à un rayon de noyau et des
// poussières près : la surface visible dépasse un peu les centres de
// particules). Sert à retourner l'impulsion : sur soi, on se rassemble.
function corpsSousLePointeur(x: number, y: number): boolean {
  const r = params.kernelRadius * 1.6
  const r2 = r * r
  for (let i = 0; i < sim.count; i++) {
    if (sim.kind[i] !== KIND_PLAYER || sim.gaseous[i] === 1) continue
    const dx = sim.posX[i] - x
    const dy = sim.posY[i] - y
    if (dx * dx + dy * dy < r2) return true
  }
  return false
}

// Ondes d'éjection (rendu seulement) : une onde traverse le corps à chaque
// salve d'éjection, depuis le point de sortie de la matière
const MAX_WAVES = 8
const WAVE_EVERY = 0.16 // s d'éjection continue entre deux ondes
const waves: { x: number; y: number; t: number }[] = []
const waveScratch = new Float32Array(MAX_WAVES * 4)
let waveCarry = WAVE_EVERY // première salve : onde immédiate

// Fin de course (refonte 2026) : il n'y a plus de minimum à ramener, ni de
// mort. Sous le seuil, le corps a droit à UNE dernière impulsion ; elle
// relâchée, il se fige en glace avec l'élan qu'il lui reste et dérive — rien
// ne le freine. Un rebond peut encore le mener au sas ; sinon le joueur
// relance quand il le décide, avec un bouton qui ne masque pas la dérive.
const endgame = {
  lastCall: false, // la prochaine impulsion est la dernière
  spent: false, // elle a été donnée : le corps se fige et dérive
  wasAiming: false, // front de relâchement du pointeur
  sasVu: 0, // particules avalées déjà constatées (détection « le sas boit »)
  sasBoitJusqua: -1, // temps simulé jusqu'auquel la fin de course se tait
  enCollecte: false, // le sas boit en ce moment : alarmes et seuils se taisent
  empriseJusqua: -1, // temps simulé du dernier instant du corps dans l'emprise du sas
  rattrapee: false, // la dispersion de cet essai a conclu en victoire (CONTINUER offert)
}
// Dash de vapeur : viser fige le temps, relâcher lance le nuage (« air
// dash »). On ne retient qu'une chose entre deux images : était-on en visée.
const dash = { aiming: false }
// Le tir de glace : même mémoire, même geste — en glace, quand le tableau
// l'active (params.glaceTir), viser ralentit, relâcher tire un éclat
const tir = { aiming: false }
// Front montant de l'intention vapeur : la TRANSFORMATION (péage + dashs)
// se paie au basculement, quelle qu'en soit la cause.
let gasIntentAvant = false

// ---- Mécanismes laser (palier 1) ----
// Le faisceau se trace une fois par IMAGE (pas par pas physique) : la glace
// bouge à l'échelle de l'image, pas du sous-pas. Une cible reste « allumée »
// un court instant après le dernier photon (persistance) : la porte ne
// clignote pas quand le miroir tremble.
const fxCanvas = document.getElementById('fx-canvas') as HTMLCanvasElement
const fxCtx = fxCanvas.getContext('2d')!
// LA BASCULE D'UN RAIL, LISSÉE. Un rail passe de PAROI à ligne de champ
// ouverte quand l'arc s'engage sur lui, et l'inverse quand il retombe ou
// que le corps se condense. Sauter d'un état à l'autre en une image ne se
// lit pas : on garde donc, par rail, la valeur COURANTE, qui court vers sa
// cible en un tiers de seconde. C'est cet écart qui donne son temps à
// l'éclair — et il vaut dans les deux sens, sans rien de plus à écrire.
const railBascule: number[] = []
// LA CHARGE D'ÉTINCELLE, PAR RAIL. L'éclair ne vit pas dans la POSITION de
// la bascule mais dans son MOUVEMENT : un corps arrêté à 95 % de vapeur
// tient une valeur intermédiaire pour toujours, et faisait crépiter chaque
// rail engagé en permanence — un feu d'artifice qui ne disait plus rien.
// On charge donc au déplacement, et la charge retombe seule.
const railEtincelle: number[] = []
let railBasculeT = 0
let dtFx = 0.016

const laserEtat = {
  vues: [] as TraceResultat[],
  // La mémoire des récepteurs (TOR : verrou ouvrant · NOR : maintien, la
  // première coupure scelle) — machine à états pure, voir laser.ts
  recepteurs: creerEtatRecepteurs(0),
  portesOuvertes: [] as boolean[],
  // LA MATÉRIALISATION, par porte : 0 la paroi n'existe pas, 1 elle est
  // pleine, entre les deux son front avance (porte.ts). Une porte d'un coup
  // saute de l'un à l'autre.
  portesAvance: [] as number[],
  // LA POSE : à l'ouverture d'un tableau, les portes prennent leur état
  // SANS JOUER L'ANIMATION — une porte que son canal ouvre dès le départ
  // est ouverte, elle ne se rétracte pas pendant une seconde en poussant le
  // corps posé dessus. Le drapeau tombe quand l'état des canaux est connu,
  // c'est-à-dire après le premier traçage des faisceaux.
  portesPose: false,
  doorsKey: '', // signature des portes fermées envoyées au solveur
  // LES CHASSES : qui souffle en cet instant, et le reste de bouffée (s)
  // d'une chasse déclenchée par séquence
  chassesActives: [] as boolean[],
  chasseBouffee: [] as number[],
  // LE SURSAUT DE VICTOIRE : à l'allumage d'une pastille, la trajectoire
  // du rayon vainqueur est GELÉE un court instant et rejouée en flash —
  // même si la physique l'a déjà emporté ailleurs. Un balayage éclair sur
  // la cible ne passe plus inaperçu.
  impacts: [] as {
    t0: number
    cible: number
    points: { x: number; y: number; eau?: boolean; plasma?: boolean }[]
  }[],
  litPrec: [] as boolean[],
  // ——— LES DEUX INSTANTS DU PLASMA ————————————————————————————————————
  // Ils étaient jusqu'ici invisibles : le rayon changeait de couleur, le
  // rail s'allumait, et c'était tout. Or ce sont les deux gestes que
  // l'énigme demande — se vaporiser DANS la lumière, puis amener l'arc au
  // pied du tube. Ce qu'on demande au joueur doit se voir quand il le
  // réussit. Chaque événement GÈLE sa géométrie : le rayon vivant est
  // reparti ailleurs bien avant la fin du flash.
  //
  // L'IONISATION : le faisceau vient d'entrer dans la vapeur du corps.
  ionisations: [] as {
    t0: number
    entree: { x: number; y: number }
    points: { x: number; y: number }[]
  }[],
  // LA CAPTURE : l'arc ionisé vient d'être happé par un rail — le champ
  // s'engage, et si c'est un conduit, le tube s'ouvre. `cumul` : les deux
  // instants sont tombés dans la MÊME image (le joueur s'est vaporisé pile
  // au pied du tube) — un seul temps fort, plus large, remplace les deux.
  captures: [] as {
    t0: number
    prise: { x: number; y: number }
    ligne: { x: number; y: number }[]
    cumul: boolean
  }[],
  // l'arête d'ionisation se lit par émetteur : un rayon qui RESTE dans la
  // vapeur ne doit pas rallumer l'effet soixante fois par seconde
  ionisePrec: [] as boolean[],
}
// Sonde de test : l'état des portes/récepteurs depuis la console (comme __sim)
;(window as unknown as { __laserEtat: typeof laserEtat }).__laserEtat =
  laserEtat
// ---- LE DÉCOR AFFICHÉ : le décor POSÉ, plus les décalques que le méta
// synthétise (l'alcôve d'un plot, le pupitre du banc, la masse du Sujet 12).
// Le résultat se mémorise par tableau : la liste ne bouge pas d'une image à
// l'autre, et il serait absurde de la reconstruire soixante fois par seconde.
let decorMemoTableau: LevelDef | null = null
let decorMemoListe: DecalDef[] = []
function decorAffiche(): DecalDef[] {
  if (decorMemoTableau !== level) {
    decorMemoTableau = level
    const meta = decalsDuMeta(level)
    // LA TRAPPE DES PORTES (render/porteBlindee.ts) : posée SOUS les autres
    // décalques — c'est le sol —, le sens de chaque dalle lu sur les murs
    // qui la bordent, comme en jeu
    const boites = level.boxes
    const trappes = decalsDesPortes(level.portes ?? [], (x, y) => boites.some((b) => dansForme(b, x, y)))
    decorMemoListe =
      meta.length > 0 || trappes.length > 0
        ? [...trappes, ...(level.decals ?? []), ...meta]
        : (level.decals ?? [])
  }
  return decorMemoListe
}
// Sonde d'atelier : le décor réellement envoyé au rendu, méta compris
;(window as unknown as { __decor: () => DecalDef[] }).__decor = decorAffiche
// Sonde d'atelier : les images 2D effectivement chargées (méta compris)
;(window as unknown as { __sprites: () => string[] }).__sprites = spritesCharges

// ---- LES DEUX PIÈCES 2D DU MÉTA : elles se dessinent PAR-DESSUS le fluide
// (un éclat noyé qu'on ne verrait plus serait une information perdue), donc
// ici et pas en décalque. Chacune prend son image si elle est livrée, et
// retombe sur le tracé vectoriel sinon — le jeu ne dépend jamais d'un fichier.

/** L'icône d'un article : une MONNAIE du méta (l'échantillon de secours)
 *  prend le dessin de la cérémonie, comme dans l'ATH et les toasts ; le
 *  reste, la case de la planche du méta ; l'emoji du catalogue tant que la
 *  planche n'est pas prête. Le centre est donné ; l'appelant a posé
 *  textAlign/textBaseline au centre. */
function dessineIconeArticle(
  g: CanvasRenderingContext2D,
  article: string,
  emoji: string,
  cx: number,
  cy: number,
  taille: number,
): void {
  const monnaie = ceremonieDeMonnaie(article)
  if (
    monnaie &&
    dessineIconeCeremonie(g, sprite(ICONES_CEREMONIE_URL), monnaie, cx - taille / 2, cy - taille / 2, taille)
  )
    return
  const planche = sprite(ICONES_URL)
  const c = caseIcone(article)
  if (planche && c !== null) {
    const cw = planche.naturalWidth / ICONES_COLONNES
    const ch = planche.naturalHeight / ICONES_RANGEES
    const col = c % ICONES_COLONNES
    const rang = Math.floor(c / ICONES_COLONNES)
    g.drawImage(
      planche,
      col * cw,
      rang * ch,
      cw,
      ch,
      cx - taille / 2,
      cy - taille / 2,
      taille,
      taille,
    )
    return
  }
  g.font = `${taille}px system-ui`
  g.fillText(emoji, cx, cy)
}

/** L'éclat de mémoire. Trois cas : une BANDE de vues déjà tournées (le moteur
 *  y puise la vue du moment), une vignette carrée (il la fait pivoter), ou
 *  rien de livré — et le losange se trace au vecteur, comme aujourd'hui. */
function dessineEclat(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  phase: number,
): void {
  const img = sprite(ECLAT_URL)
  if (img) {
    // la vignette garde SA forme : le cristal livré est haut et étroit, le
    // forcer dans un carré l'écraserait
    const vues = vuesEclat(img.naturalWidth, img.naturalHeight)
    const source = img.naturalWidth / vues
    const hauteur = r * 3.2
    const largeur = hauteur * (source / img.naturalHeight)
    if (vues > 1) {
      const tour = (((phase / (Math.PI * 2)) % 1) + 1) % 1
      const k = Math.min(vues - 1, Math.floor(tour * vues))
      g.drawImage(
        img,
        k * source,
        0,
        source,
        img.naturalHeight,
        cx - largeur / 2,
        cy - hauteur / 2,
        largeur,
        hauteur,
      )
    } else {
      g.save()
      g.translate(cx, cy)
      g.rotate(phase)
      g.drawImage(img, -largeur / 2, -hauteur / 2, largeur, hauteur)
      g.restore()
    }
    return
  }
  g.save()
  g.translate(cx, cy)
  g.rotate(phase)
  g.beginPath()
  g.moveTo(0, -r * 1.15)
  g.lineTo(r * 0.72, 0)
  g.lineTo(0, r * 1.15)
  g.lineTo(-r * 0.72, 0)
  g.closePath()
  g.fillStyle = 'rgba(140,255,205,0.5)'
  g.fill()
  g.lineWidth = 1.5
  g.strokeStyle = '#8effcd'
  g.stroke()
  g.beginPath()
  g.arc(0, -r * 0.25, r * 0.22, 0, Math.PI * 2)
  g.fillStyle = 'rgba(235,255,245,0.9)'
  g.fill()
  g.restore()
}

// LA RECHARGE PAR UN SURCHAUFFEUR. Le solveur rend le dash sans bruit : le
// compteur change, rien d'autre. Chaque recharge lance ici une GERBE —
// des étincelles dorées quittent la borne et filent vers le corps ; le son
// (souffle et carillon) part avec. La borne, elle, flashe et lance son onde
// de choc (renderer, aux.w). Ni anneau ni « +1 DASH » autour du corps :
// essayés, retirés à la demande du concepteur (27/09).
type Recharge = { t0: number; x: number; y: number; etincelles: { dx: number; dy: number; retard: number; courbe: number }[] }
let recharges: Recharge[] = []
let surchVidesVus = new Set<number>()
let surchGeneration = -1

/** Les surchauffeurs vidés DEPUIS la dernière image : chacun lance sa gerbe. */
function guetteRecharges(maintenant: number): void {
  const vides = sim.surchauffesVides
  // un tableau (re)chargé : ses indices ne sont plus ceux d'avant — on
  // repart de zéro (la TAILLE de l'ensemble ne le dit pas toujours)
  if (sim.generation !== surchGeneration) {
    surchGeneration = sim.generation
    surchVidesVus = new Set()
  }
  for (const bi of vides) {
    if (surchVidesVus.has(bi)) continue
    surchVidesVus.add(bi)
    const b = sim.boxes[bi]
    if (!b) continue
    const w = b.maxX - b.minX
    const h = b.maxY - b.minY
    const etincelles = Array.from({ length: 16 }, () => ({
      dx: (Math.random() - 0.5) * w * 0.8,
      dy: (Math.random() - 0.5) * h * 0.8,
      retard: Math.random() * 0.18,
      courbe: (Math.random() - 0.5) * 1.6,
    }))
    const x = (b.minX + b.maxX) / 2
    const y = (b.minY + b.maxY) / 2
    recharges.push({ t0: maintenant, x, y, etincelles })
    // placé comme les autres sons, par rapport au corps (ouie.ts)
    audio.recharge(panDepuis(sim.stats.centroidX, x))
  }
}

function drawRecharges(vw: number, vh: number, dpr: number, maintenant: number): void {
  if (recharges.length === 0) return
  recharges = recharges.filter((r) => maintenant - r.t0 < 0.8)
  if (!document.body.classList.contains('playing')) return
  const g = fxCtx
  const dprC = Math.min(dpr, 2)
  g.setTransform(dprC, 0, 0, dprC, 0, 0)
  const z = camera.zoom
  const S = (x: number, y: number): [number, number] => [vw * 0.5 + (x - camera.x) * z, vh * 0.5 - (y - camera.y) * z]
  // le corps, là où arrive la vapeur (il bouge : on vise où il EST)
  const [cx, cy] = S(sim.stats.centroidX, sim.stats.centroidY)
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (const r of recharges) {
    const age = maintenant - r.t0
    // LES ÉTINCELLES : de la borne au corps en ~0,55 s, sur une courbe,
    // chacune avec sa traîne
    for (const e of r.etincelles) {
      const u = (age - e.retard) / 0.55
      if (u <= 0 || u >= 1) continue
      const [sx, sy] = S(r.x + e.dx, r.y + e.dy)
      const pos = (k: number): [number, number] => {
        const ease = 1 - Math.pow(1 - k, 2.2)
        const mx = (sx + cx) / 2 - (cy - sy) * e.courbe * 0.35
        const my = (sy + cy) / 2 + (cx - sx) * e.courbe * 0.35
        const a = 1 - ease
        return [a * a * sx + 2 * a * ease * mx + ease * ease * cx, a * a * sy + 2 * a * ease * my + ease * ease * cy]
      }
      const [px, py] = pos(u)
      const [qx, qy] = pos(Math.max(0, u - 0.12))
      const vie = Math.sin(u * Math.PI)
      g.strokeStyle = `rgba(255,190,70,${0.55 * vie})`
      g.lineWidth = 2.2
      g.beginPath()
      g.moveTo(qx, qy)
      g.lineTo(px, py)
      g.stroke()
      g.fillStyle = `rgba(255,246,210,${0.95 * vie})`
      g.beginPath()
      g.arc(px, py, 2.6, 0, Math.PI * 2)
      g.fill()
    }
  }
  g.restore()
}

// LES CONTOURS AU SOL d'un solide qui peut cacher une porte, gardés par
// boîte (une boîte de décor ne change pas de forme d'une image à l'autre ;
// l'éditeur en recrée une neuve quand il la déplace). Une COQUE est creuse :
// ses morceaux de paroi, pas sa silhouette, qui couvrirait la salle entière.
const contoursParBoite = new WeakMap<ObstacleBox, { x: number; y: number }[][]>()
function contoursOccultant(box: ObstacleBox): { x: number; y: number }[][] {
  const connu = contoursParBoite.get(box)
  if (connu) return connu
  const c = (box.forme ?? FORME_RECT) === FORME_COQUE ? coquePieces(box) : [formeOutline(box, 32)]
  contoursParBoite.set(box, c)
  return c
}

// LA LEVÉE MONTRÉE de chaque porte d'un coup (0 au ras du sol, 1 debout),
// pour le tableau `leveesTableau` — une image seulement, voir drawMecanismes
let leveesPortes: number[] = []
let leveesTableau: LevelDef | null = null
let leveesHorloge = -1

// La superposition des mécanismes : faisceaux, émetteurs, cibles, portes —
// dessinée en 2D par-dessus la cuve, avec la même caméra que le rendu WebGL.
function drawMecanismes(vw: number, vh: number, dpr: number): void {
  const lasers = level.lasers ?? []
  const cibles = level.cibles ?? []
  const portes = level.portes ?? []
  const rails = level.rails ?? []
  const caches = level.caches ?? []
  const actif =
    lasers.length +
      cibles.length +
      portes.length +
      rails.length +
      caches.length +
      (level.chasses?.length ?? 0) + // un tableau qui n'a QU'une chasse se dessine aussi
      (level.puits?.length ?? 0) + // les puits et la ligne prédite
      (level.mires?.length ?? 0) + // les cibles à points
      (level.coupelles?.length ?? 0) + // les péages en volume
      pastilles.length +
      eclatsEssai.length +
      (level.plots?.length ?? 0) +
      (level.pupitres?.length ?? 0) +
      (level.bancMemoires ? 1 : 0) +
      (level.marchand ? 1 : 0) +
      (fiolePastille ? 1 : 0) >
    0
  const dprC = Math.min(dpr, 2)
  if (
    fxCanvas.width !== Math.round(vw * dprC) ||
    fxCanvas.height !== Math.round(vh * dprC)
  ) {
    fxCanvas.width = Math.round(vw * dprC)
    fxCanvas.height = Math.round(vh * dprC)
  }
  // (variable : le temps des faisceaux, `g` est leur calque — voir plus bas)
  let g = fxCtx
  g.setTransform(dprC, 0, 0, dprC, 0, 0)
  g.clearRect(0, 0, vw, vh)
  if (!actif || !document.body.classList.contains('playing')) return
  const S = (x: number, y: number): { sx: number; sy: number } => ({
    sx: vw * 0.5 + (x - camera.x) * camera.zoom,
    sy: vh * 0.5 - (y - camera.y) * camera.zoom,
  })
  const z = camera.zoom

  // portes : des dalles blindées qui sortent du sol (render/porteBlindee.ts)
  // — debout quand closes, leur fente au ras du sol quand ouvertes, et entre
  // les deux la PART MATÉRIALISÉE seule, levée, bordée par son front : ce
  // que le solveur oppose au corps est exactement ce qu'on voit
  //
  // RELIEF ALLUMÉ, ELLES SONT POSÉES SUR LE SOMMET DES MURS. Le dessus des
  // cloisons fuit le centre de l'écran (reliefParois.ts) ; dessinées au pied,
  // les barres du hub restaient en arrière des murs qu'elles relient — « les
  // portes ne sont plus placées correctement » (le concepteur, 15/11 ; relief
  // éteint, elles l'étaient). Une porte ferme le passage entre deux murs
  // hauts : elle prend leur sommet, comme un décalque prend celui de son mur.
  // Le calcul se fait à l'écran — l'homothétie autour du centre y est la même
  // que dans le monde (reliefParois.spec.ts). Relief éteint, f = 0 : S seul.
  //
  // À LA HAUTEUR DE CE QU'ELLES TOUCHENT. Elles prenaient d'office le sommet
  // d'un mur haut : entre deux solides plus bas (vitre, hydro, membrane…),
  // la barre dépassait leur dessus et s'en décollait vers les bords de
  // l'écran. `fPortes` se règle donc avant chaque porte et chaque chasse
  // (fractionAppui) sur les solides qui la bordent ; seule, sans rien autour,
  // elle garde le mur haut d'avant.
  const fMurHaut = fractionSommet(RELIEF_K[reliefChoix], camera.zoom, HAUTEUR_BLOCS)
  let fPortes = fMurHaut
  const hauteurEn = (x: number, y: number): number => renderer.hauteurSousDecal(x, y)
  // CE QUI PEUT CACHER UNE PORTE (render/porteBlindee.ts) : les solides
  // dressés assez près d'elle — au-delà de r·f(mur haut), r sa distance à
  // l'œil, le dessus d'un mur ne l'atteint plus —, leurs contours au sol et
  // leur hauteur ; et la projection du relief, celle du shader
  const projetteRelief = (x: number, y: number, h: number): { sx: number; sy: number } => {
    const q = S(x, y)
    const f = h > 0 ? fractionSommet(RELIEF_K[reliefChoix], camera.zoom, h) : 0
    if (f <= 0) return q
    const [sx, sy] = pointDuSommet(q.sx, q.sy, vw * 0.5, vh * 0.5, f)
    return { sx, sy }
  }
  // `garde` : quels solides comptent (les faisceaux ne sont cachés que par
  // ce qui arrête la lumière)
  const occultantsPres = (
    r: { minX: number; minY: number; maxX: number; maxY: number },
    garde: (box: ObstacleBox) => boolean = () => true,
  ): Occultant[] => {
    const d = Math.hypot((r.minX + r.maxX) / 2 - camera.x, (r.minY + r.maxY) / 2 - camera.y)
    const portee = Math.hypot(r.maxX - r.minX, r.maxY - r.minY) / 2
    const marge = ((d + portee) * fMurHaut) / Math.max(1e-6, 1 - fMurHaut) + 8
    return renderer
      .solidesPres(r.minX, r.minY, r.maxX, r.maxY, marge)
      .filter(({ box }) => garde(box))
      .map(({ box, hauteur }) => ({
        contours: contoursOccultant(box),
        hauteur,
      }))
  }
  const fractionAppui = (r: { minX: number; minY: number; maxX: number; maxY: number }): number => {
    if (fMurHaut <= 0) return 0 // relief éteint : ni sonde ni calcul
    const h = hauteurAppui(r, hauteurEn)
    return h < 0 ? fMurHaut : fractionSommet(RELIEF_K[reliefChoix], camera.zoom, h)
  }
  const auSommet = (x: number, y: number): { sx: number; sy: number } => {
    const q = S(x, y)
    if (fPortes <= 0) return q
    const [sx, sy] = pointDuSommet(q.sx, q.sy, vw * 0.5, vh * 0.5, fPortes)
    return { sx, sy }
  }
  // le pied, nommé : seule la tranche d'une porte s'y pose (le reste du
  // dessin des portes et des chasses prend le sommet)
  const auPied = S
  // CE QUI EST POSÉ SUR UN SOLIDE PREND SON SOMMET, à la hauteur de CE
  // solide : c'est la
  // règle des décalques, avec la même recherche du support — une coupelle
  // et le logement plaqué derrière elle tombent donc au même pixel. Au sol,
  // ou relief éteint : S seul, sans recherche.
  const surSupport = (x: number, y: number): { sx: number; sy: number } => {
    const q = S(x, y)
    const kRelief = RELIEF_K[reliefChoix]
    if (kRelief <= 0) return q
    const [sx, sy] = pointPose(
      q.sx, q.sy, vw * 0.5, vh * 0.5, kRelief, camera.zoom, renderer.hauteurSousDecal(x, y),
    )
    return { sx, sy }
  }
  const atlasPorte = sprite(PORTE_BLINDEE_URL)
  // LA LEVÉE des portes d'un coup (render/porteBlindee.ts) : une image
  // seulement — le solveur, lui, a déjà la porte pleine ou absente. Tant que
  // les portes ne sont pas POSÉES (posePortes), et à chaque nouveau tableau,
  // elle prend l'état d'un coup : une porte ouverte dès le départ ne
  // s'enfonce pas sous les yeux du joueur.
  const dtLevee = leveesHorloge < 0 ? 0 : Math.min(0.1, Math.max(0, elapsed - leveesHorloge))
  leveesHorloge = elapsed
  const leveeCible = (i: number): number =>
    (laserEtat.portesAvance[i] ?? (laserEtat.portesOuvertes[i] ? 0 : 1)) > 0 ? 1 : 0
  if (leveesTableau !== level || leveesPortes.length !== portes.length || !laserEtat.portesPose) {
    leveesTableau = level
    leveesPortes = portes.map((_, i) => leveeCible(i))
  }
  for (let i = 0; i < portes.length; i++) leveesPortes[i] = leveeSuivante(leveesPortes[i], leveeCible(i), dtLevee)
  for (let i = 0; i < portes.length; i++) {
    const p = portes[i]
    // sous un voile de cachette : la porte se tait (elle flotterait
    // au-dessus d'une paroi factice et vendrait le secret)
    if (dansCacheVoilee((p.minX + p.maxX) / 2, (p.minY + p.maxY) / 2)) continue
    fPortes = fractionAppui(p)
    const avance =
      laserEtat.portesAvance[i] ?? (laserEtat.portesOuvertes[i] ? 0 : 1)
    // LA PORTE BLINDÉE (render/porteBlindee.ts) : une dalle d'acier qui sort
    // du sol — levée sur la part matérialisée, ce que le solveur oppose au
    // corps —, la fente au ras du sol tant qu'elle n'est pas toute sortie,
    // et relief allumé, sa FACE tournée vers l'œil descend du haut au pied
    // (« on ne voit pas de hauteur », le concepteur, 16/11). Relief éteint,
    // pied et sommet se confondent.
    dessinePorte(
      g,
      p,
      avance,
      leveesPortes[i],
      {
        sommet: auSommet,
        pied: auPied,
        oeil: fPortes > 0 ? { x: camera.x, y: camera.y } : null,
        // chaque porte bat à sa phase : deux portes voisines ne clignotent
        // pas comme une guirlande
        temps: elapsed + i * 0.37,
        // les solides qui peuvent la cacher, et leur projection : leur
        // volume est effacé de ce qui est derrière lui
        occultants: fPortes > 0 ? occultantsPres(p) : undefined,
        projette: projetteRelief,
        // la trappe est au décor (decorAffiche) : sous le fluide, sous les murs
        solAuDecor: true,
      },
      atlasPorte,
    )
  }

  // LE COUPERET : le trait au sol (une ligne vive à travers le col), le
  // compte à rebours de la lame et, en direct, ce que le corps laisse
  // dépasser contre le trait demandé — c'est la jauge du mini-jeu, lue dans
  // sa silhouette ET en chiffres, pour qu'on sache ce que la lame va peser
  if (level.minijeu?.type === 'couperet') {
    const mj = level.minijeu
    const haut = S(mj.trait, 800)
    const bas = S(mj.trait, -800)
    g.save()
    g.strokeStyle = 'rgba(255,200,120,0.55)'
    g.setLineDash([6, 8])
    g.lineWidth = Math.max(1, 2 * z)
    g.beginPath()
    g.moveTo(haut.sx, haut.sy)
    g.lineTo(bas.sx, bas.sy)
    g.stroke()
    g.setLineDash([])
    const n = compteAuDela(sim.count, sim.posX, mj.trait, (i) => sim.kind[i] === KIND_PLAYER)
    const auDela = minijeuResultat ? minijeuResultat.mesure : n * params.litersPerParticle
    const ph = phaseCouperet(run.tableauTime, mj.rythme)
    const lame = minijeuResultat ? 'TRANCHÉ' : ph.tombee ? 'LA LAME TOMBE' : `LA LAME TOMBE DANS ${ph.avant.toFixed(1).replace('.', ',')} s`
    const t = Math.max(12, Math.min(28, 90 * z))
    const anc = S(mj.trait, -340)
    g.textAlign = 'center'
    g.font = `600 ${Math.round(t * 0.8)}px ui-monospace, monospace`
    g.fillStyle = ph.tombee || minijeuResultat ? 'rgba(255,110,110,0.95)' : ph.avant < 1 ? 'rgba(255,200,120,0.95)' : 'rgba(200,220,235,0.8)'
    g.fillText(lame, anc.sx, anc.sy)
    g.font = `${Math.round(t)}px ui-monospace, monospace`
    g.fillStyle = 'rgba(255,255,255,0.92)'
    g.fillText(`À DROITE DU TRAIT ${fmtL(auDela)} / ${fmtL(mj.cible)}`, anc.sx, anc.sy + t * 1.25)
    g.restore()
  }

  // LE PALET : la ligne de lancer, la maison (trois cercles), et la
  // consigne du moment — quel lancer, gelez avant la ligne, la glace
  // glisse, puis chaque lancer fini avec sa distance et son verdict
  if (level.minijeu?.type === 'palet') {
    const r = level.minijeu.regles
    g.save()
    const h = S(r.ligne, 800)
    const b = S(r.ligne, -800)
    g.strokeStyle = 'rgba(255,200,120,0.55)'
    g.setLineDash([6, 8])
    g.lineWidth = Math.max(1, 2 * z)
    g.beginPath()
    g.moveTo(h.sx, h.sy)
    g.lineTo(b.sx, b.sy)
    g.stroke()
    g.setLineDash([])
    const c = S(r.maison.x, r.maison.y)
    const teintes = ['rgba(255,110,110,0.9)', 'rgba(255,200,120,0.8)', 'rgba(140,200,255,0.7)']
    for (let k = 2; k >= 0; k--) {
      g.beginPath()
      g.arc(c.sx, c.sy, r.rayons[k] * z, 0, Math.PI * 2)
      g.fillStyle = teintes[k].replace(/[\d.]+\)$/, '0.08)')
      g.fill()
      g.strokeStyle = teintes[k]
      g.lineWidth = 2
      g.stroke()
    }
    const t = Math.max(12, Math.min(28, 90 * z))
    const anc = S(r.ligne, -560)
    g.textAlign = 'center'
    g.font = `600 ${Math.round(t * 0.8)}px ui-monospace, monospace`
    const num = paletEtat.lancers.length + (paletEtat.enCours ? 1 : 0)
    const consigne = minijeuResultat
      ? 'FINI'
      : paletEtat.enCours
        ? `LANCER ${num} / ${r.lancers} — LA GLACE GLISSE`
        : paletEtat.arme
          ? `LANCER ${Math.min(r.lancers, num + 1)} / ${r.lancers} — PRENEZ DE LA VITESSE, LA LIGNE VOUS GÈLE`
          : `REVENEZ DERRIÈRE LA LIGNE POUR LE LANCER ${Math.min(r.lancers, num + 1)}`
    g.fillStyle = !paletEtat.arme && !paletEtat.enCours ? 'rgba(255,200,120,0.95)' : 'rgba(255,255,255,0.92)'
    g.fillText(consigne, anc.sx, anc.sy)
    g.font = `${Math.round(t * 0.7)}px ui-monospace, monospace`
    g.fillStyle = 'rgba(200,220,235,0.85)'
    paletEtat.lancers.forEach((l, i) => {
      g.fillText(`${i + 1}. ${Math.round(l.distance)} u — ${VERDICTS_PALET[l.verdict]}`, anc.sx, anc.sy + t * (1.1 + i * 0.95))
    })
    g.restore()
  }

  // LES ORBITES : les anneaux (passé : vert ; le prochain : ambre qui bat ;
  // les autres : gris), la cible (un cercle discret, le croissant est une
  // paroi dessinée par le rendu), et la consigne du moment
  if (level.minijeu?.type === 'orbites') {
    const r = level.minijeu.regles
    g.save()
    r.anneaux.forEach((an, i) => {
      const c = S(an.x, an.y)
      const passe = i < orbitesEtat.anneauxPasses
      const prochain = i === orbitesEtat.anneauxPasses && !minijeuResultat
      const bat = prochain ? 0.7 + 0.3 * Math.sin(elapsed * 4) : 1
      g.beginPath()
      g.arc(c.sx, c.sy, an.r * z, 0, Math.PI * 2)
      g.fillStyle = passe ? 'rgba(140,255,190,0.12)' : prochain ? `rgba(255,200,120,${(0.14 * bat).toFixed(3)})` : 'rgba(200,210,230,0.05)'
      g.fill()
      g.strokeStyle = passe ? 'rgba(140,255,190,0.9)' : prochain ? `rgba(255,200,120,${(0.95 * bat).toFixed(3)})` : 'rgba(200,210,230,0.4)'
      g.lineWidth = prochain ? 3 : 2
      g.stroke()
      g.fillStyle = g.strokeStyle
      g.font = `600 ${Math.max(11, Math.min(24, 70 * z))}px ui-monospace, monospace`
      g.textAlign = 'center'
      g.fillText(String(i + 1), c.sx, c.sy + 5)
    })
    const cc = S(r.cible.x, r.cible.y)
    g.beginPath()
    g.arc(cc.sx, cc.sy, r.cible.r * z, 0, Math.PI * 2)
    g.strokeStyle = 'rgba(140,255,190,0.35)'
    g.setLineDash([4, 10])
    g.lineWidth = 1.5
    g.stroke()
    g.setLineDash([])
    const t = Math.max(12, Math.min(28, 90 * z))
    const anc = S(0, 930)
    g.textAlign = 'center'
    g.font = `600 ${Math.round(t * 0.85)}px ui-monospace, monospace`
    g.fillStyle = 'rgba(255,255,255,0.92)'
    const part = sim.baseVolume > 0 ? Math.round((100 * sim.playerCount) / sim.baseVolume) : 0
    const consigne = minijeuResultat
      ? 'FINI'
      : impulsionEnAttente
        ? 'LE LANCER ATTEND LA FIN DU PLAN LARGE'
        : orbitesEtat.anneauxPasses < r.anneaux.length
          ? `ANNEAU ${orbitesEtat.anneauxPasses + 1} / ${r.anneaux.length} — IL VOUS RESTE ${part} %`
          : `AU CROISSANT — IL VOUS RESTE ${part} %`
    g.fillText(consigne, anc.sx, anc.sy)
    g.restore()
  }

  // LES MIRES (les cibles à points) : des cercles concentriques, les points
  // au centre ; une touche fait un éclair et écrit ses points. Le chrono et
  // le compte des cibles en tête de salle.
  if ((level.mires?.length ?? 0) > 0) {
    g.save()
    for (const m of level.mires!) {
      const c = S(m.x, m.y)
      const R = m.r * z
      for (let k = 3; k >= 1; k--) {
        g.beginPath()
        g.arc(c.sx, c.sy, (R * k) / 3, 0, Math.PI * 2)
        g.fillStyle = k % 2 === 1 ? 'rgba(255,120,120,0.16)' : 'rgba(255,240,240,0.12)'
        g.fill()
      }
      g.beginPath()
      g.arc(c.sx, c.sy, R, 0, Math.PI * 2)
      g.strokeStyle = 'rgba(255,150,150,0.85)'
      g.lineWidth = 2
      g.stroke()
      g.fillStyle = 'rgba(255,255,255,0.92)'
      g.font = `700 ${Math.max(11, Math.min(26, 80 * z))}px ui-monospace, monospace`
      g.textAlign = 'center'
      g.fillText(String(m.points), c.sx, c.sy + Math.max(4, 28 * z))
    }
    // la mire touchée pulse : un anneau qui gonfle et s'éteint en un tiers de seconde
    level.mires!.forEach((m, i) => {
      const age = elapsed - (ciblesMireT[i] ?? -Infinity)
      if (age < 0 || age > 0.35) return
      const c = S(m.x, m.y)
      const k = age / 0.35
      g.beginPath()
      g.arc(c.sx, c.sy, m.r * z * (1 + 0.35 * k), 0, Math.PI * 2)
      g.strokeStyle = `rgba(255,220,150,${(0.9 * (1 - k)).toFixed(3)})`
      g.lineWidth = 4 * (1 - k) + 1
      g.stroke()
    })
    // les éclairs des touches : un cercle qui s'ouvre et les points qui
    // montent — le chiffre grossit avec la touche, la série s'annonce
    for (const e of ciblesEclairs) {
      const age = elapsed - e.t
      if (age < 0 || age > 1.1) continue
      const c = S(e.x, e.y)
      // deux cercles qui s'ouvrent, épais, et un disque qui s'éteint
      const vie = 1 - age / 1.1
      g.fillStyle = `rgba(255,230,160,${(0.35 * vie * vie).toFixed(3)})`
      g.beginPath()
      g.arc(c.sx, c.sy, (60 + 120 * e.force) * z * (0.6 + 0.4 * age), 0, Math.PI * 2)
      g.fill()
      for (const k of [0, 0.18]) {
        const a2 = age - k
        if (a2 < 0) continue
        g.beginPath()
        g.arc(c.sx, c.sy, (20 + (180 + 240 * e.force) * a2) * z, 0, Math.PI * 2)
        g.strokeStyle = `rgba(255,230,160,${(vie * (1 - a2)).toFixed(3)})`
        g.lineWidth = 4 + 6 * e.force
        g.stroke()
      }
      if (e.points > 0) {
        // le chiffre : gros, sur un fond sombre, en pixels d'écran (lisible à tout zoom)
        const taille = (34 + 30 * e.force) * (age < 0.15 ? 1 + (0.15 - age) * 5 : 1)
        const yTxt = c.sy - 40 * z - 60 * age
        g.font = `900 ${Math.round(taille)}px ui-monospace, monospace`
        g.textAlign = 'center'
        g.lineWidth = Math.max(4, taille * 0.18)
        g.strokeStyle = `rgba(30,10,40,${(0.9 * vie).toFixed(3)})`
        g.strokeText(`+${e.points}`, c.sx, yTxt)
        g.fillStyle = `rgba(255,240,180,${vie.toFixed(3)})`
        g.fillText(`+${e.points}`, c.sx, yTxt)
        if (e.serie >= 2) {
          g.font = `800 ${Math.round(taille * 0.55)}px ui-monospace, monospace`
          g.strokeText(`SÉRIE ×${e.serie}`, c.sx, yTxt - taille * 0.95)
          g.fillStyle = `rgba(255,150,120,${vie.toFixed(3)})`
          g.fillText(`SÉRIE ×${e.serie}`, c.sx, yTxt - taille * 0.95)
        }
      }
    }
    if (level.minijeu?.type === 'cibles') {
      const r = level.minijeu.regles
      const tJeu = run.tableauTime - orbitesT0
      const reste = Math.max(0, r.duree - tJeu)
      // TOUT LE HUD DES CIBLES EST EN PIXELS D'ÉCRAN, pas dans le monde : au
      // zoom de la salle, le compte et la jauge passaient sous les barres ou
      // devenaient illisibles (le concepteur, 17/09 : « plus voyant »)
      const W = vw
      const H = vh
      // L'ÉCLAIR D'UNE TOUCHE : l'écran s'allume un dixième de seconde
      const flash = elapsed - ciblesFlashT
      if (flash >= 0 && flash < 0.14) {
        g.fillStyle = `rgba(255,235,170,${(0.28 * (1 - flash / 0.14)).toFixed(3)})`
        g.fillRect(0, 0, W, H)
      }
      // LA JAUGE DES PALIERS, au bord droit de l'écran : graduée aux trois
      // paliers avec leur verdict, elle se remplit avec les points (en
      // glissant), pulse au palier franchi ; le haut vaut le premier palier
      // et un quart de plus
      const plein = r.paliers[0] * 1.25
      ciblesJauge += (ciblesEtat.points - ciblesJauge) * Math.min(1, dtFx * 6)
      const jx = W - 46
      const jHaut = 110
      const jBas = H - 150
      const larg = 22
      const HJ = jBas - jHaut
      g.fillStyle = 'rgba(0,0,0,0.35)'
      g.fillRect(jx - larg / 2 - 4, jHaut - 4, larg + 8, HJ + 8)
      g.fillStyle = 'rgba(255,255,255,0.1)'
      g.fillRect(jx - larg / 2, jHaut, larg, HJ)
      const part = Math.min(1, ciblesJauge / plein)
      const depuisPalier = elapsed - ciblesPalierT
      const pulse = depuisPalier < 0.5 ? 1 + 0.7 * (1 - depuisPalier / 0.5) : 1
      const teinte = ciblesJauge >= r.paliers[0] ? '140,255,190' : ciblesJauge >= r.paliers[1] ? '255,200,120' : '255,150,150'
      g.fillStyle = `rgba(${teinte},${(0.75 + 0.25 * (pulse - 1)).toFixed(3)})`
      g.fillRect(jx - (larg * pulse) / 2, jBas - HJ * part, larg * pulse, HJ * part)
      g.strokeStyle = 'rgba(255,255,255,0.5)'
      g.lineWidth = 1
      g.strokeRect(jx - larg / 2, jHaut, larg, HJ)
      g.font = '700 12px ui-monospace, monospace'
      g.textAlign = 'right'
      const verdicts = [VERDICTS_CIBLES.juste, VERDICTS_CIBLES.proche, VERDICTS_CIBLES.loin]
      r.paliers.forEach((p, i) => {
        const y = jBas - HJ * Math.min(1, p / plein)
        const atteint = ciblesEtat.points >= p
        g.strokeStyle = atteint ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.45)'
        g.lineWidth = atteint ? 2 : 1
        g.beginPath()
        g.moveTo(jx - larg / 2 - 8, y)
        g.lineTo(jx + larg / 2, y)
        g.stroke()
        g.fillStyle = atteint ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.55)'
        g.fillText(`${verdicts[i]} ${p}`, jx - larg / 2 - 12, y + 4)
      })
      // LE COMPTE ET LE CHRONO, en haut au centre, gros : les dix dernières
      // secondes, le chrono grossit, rougit et bat
      g.textAlign = 'center'
      const cx = W / 2
      const dernieres = reste <= 10 && reste > 0 && !ciblesBilan
      const bat = dernieres ? 1.3 + 0.3 * Math.max(0, 1 - (Math.ceil(reste) - reste) * 4) : 1
      if (!ciblesBilan) {
        g.fillStyle = 'rgba(0,0,0,0.45)'
        g.fillRect(cx - 150, 52, 300, 62)
        g.font = '900 34px ui-monospace, monospace'
        g.fillStyle = 'rgba(255,255,255,0.96)'
        g.fillText(`${ciblesEtat.points} PTS`, cx - 60, 96)
        g.font = `${dernieres ? 900 : 700} ${Math.round(30 * bat)}px ui-monospace, monospace`
        g.fillStyle = dernieres ? 'rgba(255,150,130,0.98)' : 'rgba(255,230,170,0.95)'
        g.fillText(impulsionEnAttente ? '—' : `${Math.ceil(reste)} s`, cx + 70, 96)
        if (impulsionEnAttente) {
          g.font = '600 14px ui-monospace, monospace'
          g.fillStyle = 'rgba(255,255,255,0.8)'
          g.fillText('LE LANCER ATTEND LA FIN DU PLAN LARGE', cx, 132)
        }
      } else {
        // LE BILAN : le total se compte chiffre à chiffre, puis le verdict se tamponne
        const age = elapsed - ciblesBilan.t0
        const compte = Math.round(ciblesEtat.points * Math.min(1, age / BILAN_COMPTE))
        const gros = Math.max(72, Math.min(160, H * 0.2))
        const cy = H * 0.45
        g.fillStyle = 'rgba(0,0,0,0.55)'
        g.fillRect(cx - 260, cy - gros * 1.25, 520, gros * 2.1)
        g.font = `900 ${Math.round(gros)}px ui-monospace, monospace`
        g.fillStyle = 'rgba(255,255,255,0.98)'
        g.fillText(`${compte}`, cx, cy)
        g.font = `700 ${Math.round(gros * 0.3)}px ui-monospace, monospace`
        g.fillStyle = 'rgba(255,230,170,0.95)'
        g.fillText(`POINT${compte > 1 ? 'S' : ''} · ${ciblesEtat.touches} TOUCHE${ciblesEtat.touches > 1 ? 'S' : ''}`, cx, cy + gros * 0.5)
        if (age >= BILAN_TAMPON) {
          const k = Math.min(1, (age - BILAN_TAMPON) / 0.25)
          const note = noteCibles(ciblesEtat.points, r)
          const echelle = 2.4 - 1.4 * k
          g.save()
          g.translate(cx, cy - gros * 0.85)
          g.rotate(-0.08)
          g.scale(echelle, echelle)
          g.font = `900 ${Math.round(gros * 0.4)}px ui-monospace, monospace`
          g.fillStyle = `rgba(${note.verdict === 'juste' ? '140,255,190' : note.verdict === 'rate' ? '255,120,120' : '255,200,120'},${(0.35 + 0.63 * k).toFixed(3)})`
          g.fillText(VERDICTS_CIBLES[note.verdict], 0, 0)
          g.restore()
        }
      }
    }
    g.restore()
  }

  // LES RAFALES : l'arrivée (un cadre), le compte à rebours du souffle et
  // ce qu'il reste du corps contre le départ — la jauge du mini-jeu
  if (level.minijeu?.type === 'rafales') {
    const r = level.minijeu.regles
    g.save()
    const a = S(r.arrivee.minX, r.arrivee.maxY)
    const b = S(r.arrivee.maxX, r.arrivee.minY)
    g.strokeStyle = 'rgba(140,255,190,0.7)'
    g.setLineDash([6, 8])
    g.lineWidth = 2
    g.strokeRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
    g.setLineDash([])
    const ph = phaseCouperet(run.tableauTime, r.rythme)
    const t = Math.max(12, Math.min(28, 90 * z))
    const anc = S(0, 520)
    g.textAlign = 'center'
    g.font = `600 ${Math.round(t * 0.85)}px ui-monospace, monospace`
    g.fillStyle = minijeuResultat ? 'rgba(140,255,190,0.95)' : ph.tombee ? 'rgba(255,110,110,0.95)' : ph.avant < 1 ? 'rgba(255,200,120,0.95)' : 'rgba(200,220,235,0.85)'
    g.fillText(
      minijeuResultat ? 'TRAVERSÉ' : ph.tombee ? 'RAFALE !' : `RAFALE DANS ${ph.avant.toFixed(1).replace('.', ',')} s`,
      anc.sx,
      anc.sy,
    )
    g.font = `${Math.round(t * 0.8)}px ui-monospace, monospace`
    g.fillStyle = 'rgba(255,255,255,0.92)'
    const part = sim.baseVolume > 0 ? Math.round((100 * sim.playerCount) / sim.baseVolume) : 0
    g.fillText(`IL VOUS RESTE ${part} %`, anc.sx, anc.sy + t * 1.15)
    g.restore()
  }

  // LES PUITS DE GRAVITÉ. Plus d'anneau en jeu (le concepteur, 17/09) : une
  // AURA — un halo qui s'éteint avec la distance —, un NOYAU au centre (la
  // masse, sa taille dit la force) et LA CHUTE (puitsDessin.ts) : des grains
  // qui tombent droit vers le centre à l'accélération du solveur, en cadence
  // dans le cœur (isochrone), à la traîne dans le halo — aucun sens de
  // rotation, la gravité n'en a pas. On lit le puits, son étendue et sa
  // lisière sans un trait. La ligne prédite du point-masse ne se dessine
  // pas en jeu : c'est un outil de conception, dans l'éditeur. En jeu, seule
  // la PRÉVISION EXACTE se demande (P).
  if ((level.puits?.length ?? 0) > 0) {
    const puits = level.puits!
    const tChute = performance.now() / 1000
    g.save()
    for (let i = 0; i < puits.length; i++) {
      const p = puits[i]
      const c = S(p.x, p.y)
      const R = (p.rayon ?? PUITS_RAYON_DEFAUT) * z
      const aura = porteeVisible(p) * z
      // l'aura : un dégradé, vif au centre, éteint à la portée visible
      const grad = g.createRadialGradient(c.sx, c.sy, 0, c.sx, c.sy, aura)
      grad.addColorStop(0, 'rgba(190,170,255,0.22)')
      grad.addColorStop(Math.min(1, R / Math.max(1, aura)), 'rgba(180,160,255,0.07)')
      grad.addColorStop(1, 'rgba(180,160,255,0)')
      g.fillStyle = grad
      g.beginPath()
      g.arc(c.sx, c.sy, aura, 0, Math.PI * 2)
      g.fill()
      // les grains et leurs traînes, derrière eux, vers l'extérieur
      // (l'écran a l'axe y vers le bas)
      g.lineCap = 'round'
      for (const gr of grainsPuits(p, tChute, i)) {
        const q = S(gr.x, gr.y)
        const rayon = Math.max(1, gr.taille * z)
        const traine = Math.min(70 * z, gr.vitesse * 0.1 * z)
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
      // le noyau : une masse sombre, un liseré qui respire au rythme des chutes
      const rn = rayonNoyau(p) * z
      const souffle = 0.6 + 0.4 * (0.5 + 0.5 * Math.cos((tChute / dureeChuteCoeur(p)) * Math.PI * 2))
      g.fillStyle = 'rgba(30,20,60,0.9)'
      g.beginPath()
      g.arc(c.sx, c.sy, rn, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = `rgba(225,210,255,${0.55 + 0.4 * souffle})`
      g.lineWidth = Math.max(1.5, 2.5 * z)
      g.stroke()
    }
    // LA PRÉVISION EXACTE, en trait plein, qui grandit tant qu'elle se calcule
    if (prevision && prevision.points.length > 1) {
      const pts = prevision.points
      g.strokeStyle = prevision.tFait >= PREVISION_EXACTE_DUREE ? 'rgba(160,255,200,0.9)' : 'rgba(160,255,200,0.6)'
      g.lineWidth = Math.max(1.5, 2.5 * z)
      g.beginPath()
      const a = S(pts[0].x, pts[0].y)
      g.moveTo(a.sx, a.sy)
      for (let j = 1; j < pts.length; j++) {
        const q = S(pts[j].x, pts[j].y)
        g.lineTo(q.sx, q.sy)
      }
      g.stroke()
    }
    g.restore()
  }

  // chasses : des courants de poussée — des chevrons qui FILENT dans le sens
  // du souffle tant qu'elle est active, un cadre discret et des chevrons
  // immobiles quand elle se tait. Le sens se lit avant d'y entrer.
  //
  // RELIEF ALLUMÉ, ELLE PREND LE SOMMET DES MURS, comme les portes : une
  // chasse remplit l'espace entre deux cloisons hautes. Dessinée au pied, un
  // jour s'ouvrait entre elle et le mur d'un côté et elle mordait sous celui
  // d'en face — « les éléments paraissent décalés selon le point de vue »
  // (le concepteur, 16/11 ; relief éteint, ils tombaient juste).
  {
    const chasses = level.chasses ?? []
    for (let i = 0; i < chasses.length; i++) {
      const c = chasses[i]
      if (dansCacheVoilee((c.minX + c.maxX) / 2, (c.minY + c.maxY) / 2)) continue
      fPortes = fractionAppui(c)
      const a = auSommet(c.minX, c.maxY)
      const b = auSommet(c.maxX, c.minY)
      const w = b.sx - a.sx
      const h = b.sy - a.sy
      const active = laserEtat.chassesActives[i] === true
      const rad = (c.angle * Math.PI) / 180
      const ux = Math.cos(rad)
      const uy = -Math.sin(rad) // l'écran a l'axe y vers le bas
      const px = -uy
      const py = ux
      g.save()
      g.beginPath()
      g.rect(a.sx, a.sy, w, h)
      g.clip()
      if (active) {
        g.fillStyle = 'rgba(80,200,255,0.10)'
        g.fillRect(a.sx, a.sy, w, h)
      }
      const pas = Math.max(14, 90 * z)
      const decal = active ? ((elapsed * (c.allure ?? CHASSE_ALLURE_DEFAUT) * z) % pas) : 0
      const cx = (a.sx + b.sx) / 2
      const cy = (a.sy + b.sy) / 2
      const L = Math.hypot(w, h)
      const taille = Math.max(5, 22 * z)
      g.strokeStyle = active ? 'rgba(120,225,255,0.75)' : 'rgba(120,180,220,0.28)'
      g.lineWidth = active ? 2 : 1.2
      g.beginPath()
      for (let r = -L / 2; r <= L / 2; r += pas * 1.4) {
        for (let t = -L / 2 - pas + decal; t <= L / 2; t += pas) {
          const x = cx + ux * t + px * r
          const y = cy + uy * t + py * r
          g.moveTo(x - ux * taille - px * taille * 0.6, y - uy * taille - py * taille * 0.6)
          g.lineTo(x, y)
          g.lineTo(x - ux * taille + px * taille * 0.6, y - uy * taille + py * taille * 0.6)
        }
      }
      g.stroke()
      g.restore()
      g.strokeStyle = active ? 'rgba(120,225,255,0.8)' : 'rgba(120,180,220,0.35)'
      g.setLineDash(active ? [] : [5, 7])
      g.lineWidth = 1.5
      g.strokeRect(a.sx, a.sy, w, h)
      g.setLineDash([])
    }
  }

  // rails magnétiques : des lignes de champ posées dans le décor — bande de
  // capture translucide (l'arc s'accroche N'IMPORTE OÙ le long), pointillé
  // violet, et des CHEVRONS qui donnent le sens de circulation de l'arc.
  // Le faisceau ordinaire les ignore ; seul le plasma s'y accroche.
  // MINI-ARCS ÉLECTRIQUES (mode foudroyant) : un éclair en zigzag qui
  // serpente le long d'un segment — ancré aux deux bouts, offsets
  // perpendiculaires pseudo-aléatoires re-tirés plusieurs fois par
  // seconde (le crépitement), amplitude en ventre au milieu du chemin.
  // Partagé par le rayon vivant, le sursaut de victoire et la bascule des
  // rails — d'où sa place ICI, avant tous ceux qui l'appellent.
  const bruitArc = (graine: number, i: number): number => {
    const v = Math.sin(graine * 127.1 + i * 311.7) * 43758.5453
    return (v - Math.floor(v)) * 2 - 1
  }
  const traceArcFx = (
    a: { sx: number; sy: number },
    b: { sx: number; sy: number },
    graine: number,
    amp: number,
    coul: string,
    larg: number,
  ): void => {
    const dx = b.sx - a.sx
    const dy = b.sy - a.sy
    const L = Math.hypot(dx, dy)
    if (L < 14) return
    const n = Math.min(26, Math.max(4, Math.round(L / (22 * Math.max(0.4, z)))))
    const px = -dy / L
    const py = dx / L
    g.strokeStyle = coul
    g.lineWidth = larg
    g.lineJoin = 'round'
    g.beginPath()
    g.moveTo(a.sx, a.sy)
    for (let i = 1; i < n; i++) {
      const tI = i / n
      const ventre = Math.sin(Math.PI * tI)
      const off = bruitArc(graine, i) * amp * ventre
      g.lineTo(a.sx + dx * tI + px * off, a.sy + dy * tI + py * off)
    }
    g.lineTo(b.sx, b.sy)
    g.stroke()
  }

  // Le pas de temps du calque, mesuré à l'horloge réelle : le dessin des
  // mécanismes n'est pas la simulation, il ne connaît pas son dt.
  {
    const t = performance.now() / 1000
    dtFx = railBasculeT > 0 ? Math.min(0.1, t - railBasculeT) : 0.016
    railBasculeT = t
  }

  // CE QUE LE CORPS EST, À CET INSTANT. Un rail barre l'eau et la glace et
  // laisse filer le gaz : le dessin doit donc dépendre de l'ÉTAT du joueur,
  // pas seulement du rail. On mesure la part gazeuse du corps — pas
  // l'intention de touche : pendant les deux dixièmes de la transformation,
  // c'est bien la matière qui décide de qui passe, particule par particule.
  // Un tableau SANS rail ne paie pas ce balayage : c'est la règle du dépôt
  // partout ailleurs (setConduits sort au premier test), et la plupart des
  // tableaux n'ont aucun rail.
  let partGaz = 1
  if (rails.length > 0) {
    let n = 0
    let gaz = 0
    for (let i = 0; i < sim.count; i++) {
      if (sim.kind[i] !== KIND_PLAYER) continue
      n++
      if (sim.gaseous[i] === 1) gaz++
    }
    if (n > 0) partGaz = gaz / n
  }
  // Ce qui reste de solide pour un corps gazeux : rien, SI la ligne porte un
  // arc. Le calcul se fait par rail, plus bas — `engage` en décide.
  const gazBloque = 1 - partGaz

  rails.forEach((rail, railIdx) => {
    const pts = rail.points
    if (pts.length < 2) return
    // un rail entièrement sous voile se tait ; un rail qui en sort reste
    // dessiné (le voile brume le couvre, et couper une polyligne la fausse)
    if (pts.every((p) => dansCacheVoilee(p.x, p.y))) return
    const engage = railsEngages.has(railIdx)
    // CE QUI BLOQUE SE DESSINE COMME TEL. Un rail ne se franchit qu'au
    // PLASMA — de la vapeur sur une ligne dont l'arc est engagé. Tout le
    // reste bute : l'eau, la glace, et la vapeur ordinaire. Le rail se
    // montre donc en paroi dès qu'il barre, et ne redevient la ligne de
    // champ ouverte que là où il laisse vraiment passer : arc engagé ET
    // corps gazeux. Une paroi qu'on ne distingue pas d'un décalque est un
    // piège, et le corps butait jusqu'ici sur une chose qui avait l'air
    // d'un passage.
    const cible = engage ? gazBloque : 1
    const courant = railBascule[railIdx] ?? cible
    const railSolide =
      courant + (cible - courant) * Math.min(1, dtFx / 0.33)
    railBascule[railIdx] = railSolide
    // L'ÉCLAIR VIT DANS LE MOUVEMENT. Il naissait de la POSITION de la
    // bascule (nulle aux deux bouts, maximale à mi-chemin) — mais un corps
    // arrêté en chemin s'y arrête aussi : à 95 % de vapeur, chaque rail
    // engagé crépitait pour toujours, et l'effet ne signalait plus rien.
    // On lit donc ce qu'il RESTE à parcourir, et on garde la charge un
    // court instant pour que la décharge ait une queue. Nul à l'arrêt,
    // maximal quand ça bouge — dans les DEUX SENS, sans rien de plus.
    const ecart = Math.abs(cible - courant)
    const memoire = (railEtincelle[railIdx] ?? 0) * Math.exp(-dtFx / 0.18)
    const bascule = Math.min(1, Math.max(memoire, ecart * 2.4))
    railEtincelle[railIdx] = bascule
    const chemin = (): void => {
      g.beginPath()
      const p0 = S(pts[0].x, pts[0].y)
      g.moveTo(p0.sx, p0.sy)
      for (let k = 1; k < pts.length; k++) {
        const pk = S(pts[k].x, pts[k].y)
        g.lineTo(pk.sx, pk.sy)
      }
    }
    // la bande de capture : la portée du champ, tout du long
    // LA BANDE DESSINÉE DOIT ÊTRE LE TUBE RÉEL. Un conduit fait collision sur
    // `plasmaRailRadius × 2,5` (la bande de convoyage) alors que la bande de
    // CAPTURE du faisceau ne fait qu'un rayon : dessiner la seconde pour un
    // conduit ferait buter le corps 45 unités avant tout ce qui se voit.
    const rayonDessine = rail.conduit === true
      ? params.plasmaRailRadius * 2.5
      : params.plasmaRailRadius
    // ET LA PAROI SE PEINT À L'ÉPAISSEUR QUI ARRÊTE — celle-là seulement.
    // L'eau et la glace butent sur tout le tube ; la vapeur sans arc bute
    // sur son CŒUR (COEUR_PART du rayon d'ionisation, cf. solver). Peindre
    // le mur à 75 devant un corps gazeux qui s'arrête à 27, c'était le
    // « tube qui ment sur sa taille » à l'envers : le corps s'immobilisait
    // loin d'une surface qu'on lui montrait pourtant collée. La paroi
    // s'amincit donc à mesure que le corps se vaporise.
    const rayonCoeur = Math.min(
      rayonDessine,
      params.plasmaRailRadius * COEUR_PART,
    )
    const rayonParoi = rayonDessine + (rayonCoeur - rayonDessine) * partGaz
    g.strokeStyle = rail.conduit === true
      ? 'rgba(150,120,255,0.14)' // un conduit est une PAROI : il se voit plus
      : 'rgba(150,120,255,0.07)'
    g.lineWidth = Math.max(2, rayonDessine * 2 * z)
    g.lineJoin = 'round'
    g.lineCap = 'round'
    chemin()
    g.stroke()
    // ═══ LE RAIL VU PAR UN CORPS CONDENSÉ : UN MUR ════════════════════════
    // En vapeur, rien de ceci ne se dessine (alpha nul) et le rail garde
    // EXACTEMENT l'aspect qu'il a toujours eu : une ligne de champ, ouverte.
    // Dès que le corps se condense, la même bande s'épaissit en matière et
    // gagne deux arêtes vives — parce qu'à cet instant elle ARRÊTE. Une
    // paroi qu'on ne distingue pas d'un décalque est un piège, et le corps
    // butait jusqu'ici sur une chose qui avait l'air d'un passage.
    //
    // La largeur peinte est celle de la COLLISION, au pixel : `rayonParoi`
    // suit l'état du corps — tout le tube pour du condensé, son cœur pour
    // de la vapeur. Le dépôt s'est déjà fait avoir deux fois sur ce point.
    if (railSolide > 0.01) {
      const k = railSolide
      // le corps de la paroi : dense, un peu froid, franchement opaque
      g.strokeStyle = `rgba(74,62,120,${(0.62 * k).toFixed(3)})`
      g.lineWidth = Math.max(2, rayonParoi * 2 * z)
      chemin()
      g.stroke()
      // LES DEUX ARÊTES, D'UN SEUL TRAIT ET AVEC DE VRAIES JOINTURES. C'est
      // le liseré qui fait lire une SURFACE — mais tracé segment par
      // segment, il se brisait à chaque coude : les deux droites décalées
      // se croisaient au lieu de se rejoindre, et le rail montrait une
      // encoche à l'intérieur du virage et un trou à l'extérieur. Le
      // contour décalé se calcule donc en une passe, avec un raccord
      // d'ONGLET : au sommet, on prend l'intersection des deux droites
      // décalées, dans la direction bissectrice.
      const contour = (cote: number): { sx: number; sy: number }[] => {
        const e = pts.map((q) => S(q.x, q.y))
        const d = rayonParoi * z * cote
        // la normale de chaque tronçon, en écran
        const nrm: { x: number; y: number }[] = []
        for (let m = 0; m + 1 < e.length; m++) {
          const dx = e[m + 1].sx - e[m].sx
          const dy = e[m + 1].sy - e[m].sy
          const l = Math.hypot(dx, dy) || 1
          nrm.push({ x: -dy / l, y: dx / l })
        }
        const out: { sx: number; sy: number }[] = []
        for (let m = 0; m < e.length; m++) {
          if (m === 0 || m === e.length - 1) {
            // un bout : la normale de son unique tronçon
            const n = nrm[m === 0 ? 0 : nrm.length - 1]
            out.push({ sx: e[m].sx + n.x * d, sy: e[m].sy + n.y * d })
            continue
          }
          // UN SOMMET : la bissectrice des deux normales, allongée de
          // 1/cos(θ/2) pour retomber sur l'intersection des deux droites
          // décalées. Bornée à trois épaisseurs, sinon un angle très aigu
          // ferait jaillir une aiguille de plusieurs écrans.
          const a = nrm[m - 1]
          const b3 = nrm[m]
          let mx = a.x + b3.x
          let my = a.y + b3.y
          const ml = Math.hypot(mx, my)
          if (ml < 1e-4) {
            // demi-tour parfait : pas de bissectrice, on garde la normale
            out.push({ sx: e[m].sx + a.x * d, sy: e[m].sy + a.y * d })
            continue
          }
          mx /= ml
          my /= ml
          const cos = mx * a.x + my * a.y
          const allonge = Math.min(3, 1 / Math.max(0.34, cos))
          out.push({
            sx: e[m].sx + mx * d * allonge,
            sy: e[m].sy + my * d * allonge,
          })
        }
        return out
      }
      g.lineJoin = 'round'
      g.lineCap = 'butt'
      for (const cote of [-1, 1]) {
        const c = contour(cote)
        // l'arête, d'un seul trait : plus aucune brisure aux coudes
        g.strokeStyle = `rgba(198,178,255,${(0.85 * k).toFixed(3)})`
        g.lineWidth = Math.max(1, 1.7 * z)
        g.beginPath()
        g.moveTo(c[0].sx, c[0].sy)
        for (let m = 1; m < c.length; m++) g.lineTo(c[m].sx, c[m].sy)
        g.stroke()
      }
      // LE BISEAU. Une paroi n'est pas un aplat : un second liseré, plus
      // fin et rentré, donne l'épaisseur — la lumière accroche le bord et
      // le centre reste sombre. C'est le même geste que le chant des
      // solides dans le rendu du décor.
      g.strokeStyle = `rgba(150,124,235,${(0.4 * k).toFixed(3)})`
      g.lineWidth = Math.max(1, 1.1 * z)
      for (const cote of [-1, 1]) {
        const c = contour(cote * 0.72)
        g.beginPath()
        g.moveTo(c[0].sx, c[0].sy)
        for (let m = 1; m < c.length; m++) g.lineTo(c[m].sx, c[m].sy)
        g.stroke()
      }
      // LA VEINE DU CHAMP. Même figée, la ligne reste une ligne de champ :
      // un trait clair court en son milieu. C'est ce qui garde la parenté
      // avec l'état ouvert — on reconnaît le même objet, barré.
      g.strokeStyle = `rgba(214,198,255,${(0.3 * k).toFixed(3)})`
      g.lineWidth = Math.max(1, 1.2 * z)
      g.lineCap = 'round'
      chemin()
      g.stroke()
      // LES BOUTS SE FERMENT EN DEMI-LUNE. Le tube est une CAPSULE : son
      // contour, c'est une arête, un demi-cercle, l'autre arête. Un cercle
      // entier rapporté au bout dessinait un anneau en travers de la
      // paroi — une perle posée là, qui n'existe nulle part dans la
      // collision. On ne trace donc que la moitié qui REFERME, centrée sur
      // la direction de sortie, et elle se raccorde pile aux deux arêtes.
      g.lineWidth = Math.max(1, 1.7 * z)
      g.strokeStyle = `rgba(198,178,255,${(0.85 * k).toFixed(3)})`
      const bouts: [{ x: number; y: number }, { x: number; y: number }][] = [
        [pts[0], pts[1]],
        [pts[pts.length - 1], pts[pts.length - 2]],
      ]
      for (const [bout, voisin] of bouts) {
        const p = S(bout.x, bout.y)
        const v = S(voisin.x, voisin.y)
        // la direction de SORTIE : du voisin vers le bout, prolongée
        const dehors = Math.atan2(p.sy - v.sy, p.sx - v.sx)
        const r = Math.max(1, rayonParoi * z)
        g.beginPath()
        g.arc(p.sx, p.sy, r, dehors - Math.PI / 2, dehors + Math.PI / 2)
        g.stroke()
      }
    }
    // ═══ LA BASCULE : L'ÉLECTRICITÉ DU CHANGEMENT D'ÉTAT ═════════════════
    // Une paroi qui s'ouvre au plasma, ou qui se referme quand l'arc lâche,
    // ne doit pas se contenter de fondre : c'est un champ magnétique qui
    // s'amorce ou qui claque. Trois filaments serpentent le long de chaque
    // tronçon, re-tirés trente fois par seconde — le crépitement — sur un
    // cœur blanc qui court toute la ligne. Aux sommets, là où le champ se
    // plie, une étincelle plus vive : c'est aux coudes que ça craque.
    //
    // `bascule` est nul aux deux bouts et culmine à mi-chemin : l'effet
    // joue donc à l'ouverture COMME à la fermeture, sans qu'on ait besoin
    // de savoir dans quel sens on va.
    if (bascule > 0.02) {
      const e = pts.map((q) => S(q.x, q.y))
      const grain = Math.floor((performance.now() / 1000) * 30)
      const ampl = rayonParoi * z * (0.55 + 0.85 * bascule)
      g.lineCap = 'round'
      for (let m = 0; m + 1 < e.length; m++) {
        // la nappe : large, sourde, elle donne le volume de la décharge
        traceArcFx(
          e[m],
          e[m + 1],
          grain * 5.1 + m * 13.7,
          ampl,
          `rgba(150,90,255,${(0.32 * bascule).toFixed(3)})`,
          Math.max(1.4, 5 * z),
        )
        // les deux filaments : c'est eux qu'on voit crépiter
        traceArcFx(
          e[m],
          e[m + 1],
          grain * 9.7 + m * 3.1,
          ampl * 0.8,
          `rgba(215,190,255,${(0.75 * bascule).toFixed(3)})`,
          Math.max(1, 1.7 * z),
        )
        traceArcFx(
          e[m],
          e[m + 1],
          grain * 2.3 + m * 27.9 + 41,
          ampl * 0.45,
          `rgba(252,250,255,${(0.9 * bascule).toFixed(3)})`,
          Math.max(0.8, 1.1 * z),
        )
      }
      // le cœur : un trait blanc sur toute la ligne, l'amorce du champ
      g.strokeStyle = `rgba(252,250,255,${(0.85 * bascule).toFixed(3)})`
      g.lineWidth = Math.max(1, 2.2 * z * bascule)
      g.lineJoin = 'round'
      chemin()
      g.stroke()
      // AUX COUDES, ÇA CRAQUE. Un éclat à chaque sommet — c'est là que la
      // ligne se plie, donc là que le champ force le plus.
      for (let m = 1; m + 1 < e.length; m++) {
        const r = rayonParoi * z * (0.6 + 1.5 * bascule)
        const gr = g.createRadialGradient(e[m].sx, e[m].sy, 0, e[m].sx, e[m].sy, Math.max(2, r))
        gr.addColorStop(0, `rgba(252,250,255,${(0.8 * bascule).toFixed(3)})`)
        gr.addColorStop(0.45, `rgba(180,140,255,${(0.35 * bascule).toFixed(3)})`)
        gr.addColorStop(1, 'rgba(150,90,255,0)')
        g.fillStyle = gr
        g.beginPath()
        g.arc(e[m].sx, e[m].sy, Math.max(2, r), 0, Math.PI * 2)
        g.fill()
      }
    }
    // la ligne elle-même — et quand le champ est ENGAGÉ (il porte un nuage,
    // même rayon éteint), le rail s'embrase : halo + tirets qui défilent
    // dans le sens du convoyage. Il s'éteint quand l'attirance se relâche.
    if (engage) {
      g.strokeStyle = 'rgba(190,160,255,0.30)'
      g.lineWidth = Math.max(3, 10 * z)
      chemin()
      g.stroke()
    }
    // LE POINTILLÉ ET LES CHEVRONS DISENT « ÇA CIRCULE ». Devant un corps
    // condensé, ils mentent : rien n'y circule, ça bute. Ils s'effacent donc
    // à mesure que la paroi apparaît — sans disparaître tout à fait, le rail
    // reste le même objet, c'est le regard qui change.
    const vivant = 1 - 0.72 * railSolide
    g.strokeStyle = engage
      ? `rgba(215,190,255,${(0.95 * vivant).toFixed(3)})`
      : `rgba(150,120,255,${(0.45 * vivant).toFixed(3)})`
    g.lineWidth = Math.max(1, (engage ? 3 : 2) * z)
    g.setLineDash([2 * z, 9 * z])
    if (engage) g.lineDashOffset = -((performance.now() * 0.05) % 11) * z
    chemin()
    g.stroke()
    g.setLineDash([])
    g.lineDashOffset = 0
    // chevrons de sens, à intervalle régulier le long de chaque tronçon
    g.strokeStyle = `rgba(190,160,255,${(0.7 * vivant).toFixed(3)})`
    g.lineWidth = Math.max(1, 1.6 * z)
    const taille = Math.max(3, 7 * z)
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k]
      const b = pts[k + 1]
      const len = Math.hypot(b.x - a.x, b.y - a.y)
      if (len < 1) continue
      const ux = (b.x - a.x) / len
      const uy = (b.y - a.y) / len
      const n = Math.max(1, Math.floor(len / 70))
      for (let m = 1; m <= n; m++) {
        const t = m / (n + 1)
        const p = S(a.x + ux * len * t, a.y + uy * len * t)
        // direction en coordonnées écran (y inversé)
        const ex = ux
        const ey = -uy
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
  })

  // LES FAISCEAUX PASSENT SOUS LE DESSUS DES MURS. Ils se peignent dans la
  // toile 2D, par-dessus le rendu WebGL : relief allumé, le sommet d'un mur
  // fuit le centre de l'écran et recouvre le sol au-delà de son pied — mais
  // le rayon, tracé au sol, se dessinait PAR-DESSUS ce dessus et semblait
  // traverser la paroi (le concepteur, 25/11 : « on dirait que les lasers
  // traversent les parois avec l'effet de profondeur » — le rayon du haut
  // longeait une rangée de cloisons, celui de droite coupait un mur en
  // biais). Même remède que les portes (render/porteBlindee.ts) : rayons,
  // sursaut et ionisation se peignent sur un calque, le volume projeté des
  // solides voisins en est effacé, puis le calque rejoint la toile. Seuls
  // cachent les solides qui ARRÊTENT la lumière (laser.ts : absorbe) : à
  // travers une grille ou un sas, le rayon passe, on doit le voir passer.
  // Relief éteint, rien ne change : pas de calque, pas de sonde.
  const fxG = g
  let calqueFaisceaux: {
    c: CanvasRenderingContext2D
    rect: { x0: number; y0: number; x1: number; y1: number }
    occ: Occultant[]
  } | null = null
  if (fMurHaut > 0) {
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    const englobe = (pts: readonly { x: number; y: number }[]): void => {
      for (const q of pts) {
        minX = Math.min(minX, q.x)
        minY = Math.min(minY, q.y)
        maxX = Math.max(maxX, q.x)
        maxY = Math.max(maxY, q.y)
      }
    }
    for (const t of laserEtat.vues) englobe(t.points)
    if (faisceauChoix >= 1) for (const im of laserEtat.impacts) englobe(im.points)
    for (const io of laserEtat.ionisations) englobe(io.points)
    if (minX <= maxX) {
      const rMonde = { minX, minY, maxX, maxY }
      const occ = occultantsPres(rMonde, absorbeLumiere)
      if (occ.length > 0) {
        // le plus large de ce qui se peint autour d'un rayon : l'anneau
        // d'ionisation (84·z) et son trait
        const marge = 110 * z
        const a = S(minX, maxY)
        const b = S(maxX, minY)
        const rect = { x0: a.sx - marge, y0: a.sy - marge, x1: b.sx + marge, y1: b.sy + marge }
        const c = ouvreCalque(fxG, rect)
        if (c) {
          calqueFaisceaux = { c, rect, occ }
          g = c
        }
      }
    }
  }

  // faisceaux : halo large + cœur fin, en fusion additive
  g.globalCompositeOperation = 'lighter'
  for (const t of laserEtat.vues) {
    if (t.points.length < 2) continue
    const chemins = t.points.map((pt) => S(pt.x, pt.y))
    const scint = 0.85 + 0.15 * Math.sin(elapsed * 21)
    // dans l'air : trait rouge net. Sous l'eau : le halo s'élargit et
    // rosit — la lumière diffuse dans le corps qu'elle traverse. Ionisé
    // (vapeur, rail) : un ARC blanc-violet, éblouissant.
    const AIR: [number, string][] = [
      [10 * z, `rgba(255,60,50,${(0.1 * scint).toFixed(3)})`],
      [4.5 * z, `rgba(255,90,70,${(0.3 * scint).toFixed(3)})`],
      [1.8 * z, `rgba(255,220,200,${(0.95 * scint).toFixed(3)})`],
    ]
    const EAU: [number, string][] = [
      [15 * z, `rgba(255,70,110,${(0.13 * scint).toFixed(3)})`],
      [6.5 * z, `rgba(255,120,150,${(0.32 * scint).toFixed(3)})`],
      [1.8 * z, `rgba(255,235,225,${(0.88 * scint).toFixed(3)})`],
    ]
    const scintP = 0.7 + 0.3 * Math.sin(elapsed * 37) // l'arc crépite plus vite
    const PLASMA: [number, string][] = [
      [18 * z, `rgba(150,90,255,${(0.16 * scintP).toFixed(3)})`],
      [7.5 * z, `rgba(190,150,255,${(0.42 * scintP).toFixed(3)})`],
      [2.4 * z, `rgba(250,245,255,${(0.98 * scintP).toFixed(3)})`],
    ]
    const palettes = [AIR, EAU, PLASMA]
    const modeDe = (pt: (typeof t.points)[number]): number =>
      pt.plasma === true ? 2 : pt.eau === true ? 1 : 0
    // tronçons homogènes (air / eau / plasma) tracés d'un trait chacun
    // Mode SOMPTUEUX : un FLUX de paquets lumineux remonte chaque tronçon
    // (tirets animés le long du chemin) — l'énergie VOYAGE au lieu de
    // poser un simple trait. Le classique garde ses trois passes, au
    // pixel près.
    const FLUX: string[] = [
      'rgba(255,240,230,0.55)',
      'rgba(255,245,240,0.5)',
      'rgba(255,255,255,0.6)',
    ]
    let k = 0
    while (k + 1 < chemins.length) {
      const mode = modeDe(t.points[k])
      let e = k + 1
      while (e + 1 < chemins.length && modeDe(t.points[e]) === mode) e++
      // en FOUDROYANT, l'aura respire : une seconde nappe encore plus
      // large dont l'intensité pulse lentement — le rayon irradie
      const pulseAura = 0.75 + 0.25 * Math.sin(elapsed * 3.1)
      const passes: [number, string][] =
        faisceauChoix >= 1
          ? [
              ...(faisceauChoix === 2
                ? ([
                    [
                      40 * z,
                      mode === 2
                        ? `rgba(150,90,255,${(0.05 * pulseAura).toFixed(3)})`
                        : `rgba(255,60,45,${(0.055 * pulseAura).toFixed(3)})`,
                    ],
                  ] as [number, string][])
                : []),
              // l'AMBIANCE : une nappe très large et très douce — le rayon
              // baigne la salle au lieu de la rayer
              [
                26 * z,
                mode === 2
                  ? `rgba(140,80,255,${(0.06 * scintP).toFixed(3)})`
                  : `rgba(255,50,40,${(0.07 * scint).toFixed(3)})`,
              ],
              ...palettes[mode].map(
                ([l, c]) =>
                  [l * (faisceauChoix === 2 ? 1.5 : 1.35), c] as [
                    number,
                    string,
                  ],
              ),
            ]
          : palettes[mode]
      for (const [larg, coul] of passes) {
        g.strokeStyle = coul
        g.lineWidth = Math.max(0.8, larg)
        g.lineJoin = 'round'
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(chemins[k].sx, chemins[k].sy)
        for (let m = k + 1; m <= e; m++) g.lineTo(chemins[m].sx, chemins[m].sy)
        g.stroke()
      }
      if (faisceauChoix >= 1) {
        const pas = 46 * z
        g.strokeStyle = FLUX[mode]
        g.lineWidth = Math.max(1.1, 3.2 * z)
        g.setLineDash([12 * z, pas - 12 * z])
        g.lineDashOffset = -((elapsed * 300 * z) % pas)
        g.beginPath()
        g.moveTo(chemins[k].sx, chemins[k].sy)
        for (let m = k + 1; m <= e; m++) g.lineTo(chemins[m].sx, chemins[m].sy)
        g.stroke()
        g.setLineDash([])
        g.lineDashOffset = 0
      }
      if (faisceauChoix === 2) {
        // deux éclairs par SEGMENT (un rayon plié garde ses coudes),
        // re-tirés ~24 fois par seconde : le CRÉPITEMENT
        const grainT = Math.floor(elapsed * 24)
        for (let m = k; m < e; m++) {
          traceArcFx(
            chemins[m],
            chemins[m + 1],
            grainT * 7.31 + m * 13.7,
            8 * z,
            mode === 2 ? 'rgba(210,180,255,0.6)' : 'rgba(150,215,255,0.55)',
            Math.max(0.8, 1.3 * z),
          )
          traceArcFx(
            chemins[m],
            chemins[m + 1],
            grainT * 11.73 + m * 5.1 + 99,
            4.5 * z,
            'rgba(255,255,255,0.4)',
            Math.max(0.7, 1.0 * z),
          )
        }
      }
      k = e
    }
    if (faisceauChoix >= 1) {
      // les EXTRÉMITÉS luisent : la bouche de l'émetteur, et le point
      // d'arrivée du rayon — l'absorption se VOIT, elle crépite doucement
      const bouts = [chemins[0], chemins[chemins.length - 1]]
      for (let b = 0; b < 2; b++) {
        const pt = bouts[b]
        const r =
          (b === 0 ? 10 : 16) * z * (0.85 + 0.15 * Math.sin(elapsed * 23 + b))
        const gr = g.createRadialGradient(
          pt.sx,
          pt.sy,
          0,
          pt.sx,
          pt.sy,
          Math.max(2, r),
        )
        gr.addColorStop(0, 'rgba(255,235,225,0.85)')
        gr.addColorStop(0.4, 'rgba(255,120,90,0.4)')
        gr.addColorStop(1, 'rgba(255,80,60,0)')
        g.fillStyle = gr
        g.beginPath()
        g.arc(pt.sx, pt.sy, Math.max(2, r), 0, Math.PI * 2)
        g.fill()
      }
    }
  }

  // LE SURSAUT DE VICTOIRE : les trajectoires gelées à l'allumage d'une
  // pastille rejouent en flash blanc-vert pendant ~un demi-souffle — le
  // rayon SURSAUTE, la cible irradie, des étincelles jaillissent. Même si
  // le rayon vivant est déjà parti ailleurs : la victoire reste lisible.
  if (faisceauChoix >= 1 && laserEtat.impacts.length > 0) {
    const nowFx = performance.now() / 1000
    // en FOUDROYANT, le sursaut dure un souffle de plus et frappe plus fort
    const DUR = faisceauChoix === 2 ? 0.7 : 0.55
    const boost = faisceauChoix === 2 ? 1.6 : 1
    laserEtat.impacts = laserEtat.impacts.filter((im) => nowFx - im.t0 < DUR)
    for (const im of laserEtat.impacts) {
      const age = nowFx - im.t0
      const kAge = age / DUR
      const flash = Math.exp(-age / 0.12) // le sursaut : violent puis calmé
      const alpha = 1 - kAge
      const chemins = im.points.map((pt) => S(pt.x, pt.y))
      const PASSES: [number, string][] = [
        [
          16 * z * (1 + 1.6 * flash * boost),
          `rgba(120,255,190,${(0.16 * alpha).toFixed(3)})`,
        ],
        [
          6 * z * (1 + 2.2 * flash * boost),
          `rgba(180,255,220,${(0.4 * alpha).toFixed(3)})`,
        ],
        [
          2.2 * z * (1 + 2.6 * flash * boost),
          `rgba(255,255,250,${(0.95 * alpha).toFixed(3)})`,
        ],
      ]
      for (const [larg, coul] of PASSES) {
        g.strokeStyle = coul
        g.lineWidth = Math.max(0.8, larg)
        g.lineJoin = 'round'
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(chemins[0].sx, chemins[0].sy)
        for (let m = 1; m < chemins.length; m++)
          g.lineTo(chemins[m].sx, chemins[m].sy)
        g.stroke()
      }
      if (faisceauChoix === 2) {
        // la FOUDRE de la victoire : des éclairs verts serpentent le long
        // de la trajectoire gelée tant que le flash vit
        const grainV = Math.floor(nowFx * 30)
        for (let m = 0; m + 1 < chemins.length; m++) {
          traceArcFx(
            chemins[m],
            chemins[m + 1],
            grainV * 9.17 + m * 3.3,
            12 * z * (0.4 + 0.6 * flash),
            `rgba(190,255,225,${(0.7 * alpha).toFixed(3)})`,
            Math.max(0.9, 1.5 * z),
          )
          traceArcFx(
            chemins[m],
            chemins[m + 1],
            grainV * 5.53 + m * 17.9 + 41,
            7 * z * (0.4 + 0.6 * flash),
            `rgba(255,255,255,${(0.5 * alpha).toFixed(3)})`,
            Math.max(0.8, 1.1 * z),
          )
        }
      }
      // la cible irradie : anneau qui s'évase depuis la pastille touchée
      const cib = cibles[im.cible]
      if (cib) {
        const pc = S(cib.x, cib.y)
        const rBase = Math.max(4, cib.r * z)
        g.strokeStyle = `rgba(150,255,200,${(0.8 * alpha).toFixed(3)})`
        g.lineWidth = Math.max(1, 3 * z * (1 - kAge * 0.6))
        g.beginPath()
        g.arc(pc.sx, pc.sy, rBase * (1 + (2.6 + boost) * kAge), 0, Math.PI * 2)
        g.stroke()
        if (faisceauChoix === 2 && kAge > 0.18) {
          // le second anneau part avec un temps de retard — l'onde double
          const k2 = (kAge - 0.18) / (1 - 0.18)
          g.strokeStyle = `rgba(210,255,235,${(0.55 * (1 - k2)).toFixed(3)})`
          g.lineWidth = Math.max(1, 2 * z * (1 - k2 * 0.5))
          g.beginPath()
          g.arc(pc.sx, pc.sy, rBase * (1 + 3.4 * k2), 0, Math.PI * 2)
          g.stroke()
        }
        // les étincelles : huit éclats déterministes qui fusent de l'impact
        const fin = chemins[chemins.length - 1]
        const nEtin = faisceauChoix === 2 ? 12 : 8
        for (let s2 = 0; s2 < nEtin; s2++) {
          const a2 = (s2 / nEtin) * Math.PI * 2 + im.t0 * 3.7
          const d0 = rBase * 0.5 + (10 + 34 * kAge) * z
          const d1 = d0 + (6 + 10 * flash) * z
          g.strokeStyle = `rgba(220,255,235,${(0.75 * alpha).toFixed(3)})`
          g.lineWidth = Math.max(0.8, 1.6 * z)
          g.beginPath()
          g.moveTo(fin.sx + Math.cos(a2) * d0, fin.sy + Math.sin(a2) * d0)
          g.lineTo(fin.sx + Math.cos(a2) * d1, fin.sy + Math.sin(a2) * d1)
          g.stroke()
        }
      }
    }
  }
  // ═══ LES DEUX INSTANTS DU PLASMA ═══════════════════════════════════════
  // Ce que l'énigme demande — se vaporiser DANS la lumière, puis amener
  // l'arc au pied du tube — ne se voyait pas quand on le réussissait : le
  // rayon changeait de teinte, le rail s'allumait, et c'était tout. Deux
  // temps forts le disent maintenant, et un troisième quand ils coïncident.

  // ① L'IONISATION : la traversée s'embrase. Une onde blanche court sur la
  // portion ionisée, l'entrée dans le nuage souffle un anneau, et deux
  // filaments serpentent le long du chemin — le gaz devient conducteur, il
  // ne se contente pas de changer de couleur.
  if (laserEtat.ionisations.length > 0) {
    const nowFx = performance.now() / 1000
    const DUR = 0.42
    laserEtat.ionisations = laserEtat.ionisations.filter(
      (io) => nowFx - io.t0 < DUR,
    )
    for (const io of laserEtat.ionisations) {
      const age = nowFx - io.t0
      const k = age / DUR
      const vif = Math.exp(-age / 0.09) // le claquement, puis la braise
      const a = 1 - k
      const ch = io.points.map((pt) => S(pt.x, pt.y))
      if (ch.length >= 2) {
        for (const [larg, coul] of [
          [26 * z * (1 + 1.4 * vif), `rgba(150,90,255,${(0.18 * a).toFixed(3)})`],
          [9 * z * (1 + 2.0 * vif), `rgba(200,160,255,${(0.45 * a).toFixed(3)})`],
          [2.6 * z * (1 + 2.4 * vif), `rgba(252,248,255,${(0.95 * a).toFixed(3)})`],
        ] as [number, string][]) {
          g.strokeStyle = coul
          g.lineWidth = Math.max(0.8, larg)
          g.lineJoin = 'round'
          g.lineCap = 'round'
          g.beginPath()
          g.moveTo(ch[0].sx, ch[0].sy)
          for (let m = 1; m < ch.length; m++) g.lineTo(ch[m].sx, ch[m].sy)
          g.stroke()
        }
        // les filaments : le gaz conduit, et ça se tord
        const grain = Math.floor(nowFx * 34)
        for (let m = 0; m + 1 < ch.length; m++) {
          traceArcFx(ch[m], ch[m + 1], grain * 7.7 + m * 4.1,
            14 * z * (0.3 + 0.7 * vif),
            `rgba(215,180,255,${(0.7 * a).toFixed(3)})`, Math.max(0.9, 1.4 * z))
          traceArcFx(ch[m], ch[m + 1], grain * 3.3 + m * 12.7 + 61,
            8 * z * (0.3 + 0.7 * vif),
            `rgba(250,245,255,${(0.5 * a).toFixed(3)})`, Math.max(0.7, 1 * z))
        }
      }
      // l'anneau de souffle, au point d'entrée dans le nuage
      const pe = S(io.entree.x, io.entree.y)
      g.strokeStyle = `rgba(205,170,255,${(0.75 * a * a).toFixed(3)})`
      g.lineWidth = Math.max(1, 3 * z * (1 - k * 0.7))
      g.beginPath()
      g.arc(pe.sx, pe.sy, Math.max(3, (14 + 70 * k) * z), 0, Math.PI * 2)
      g.stroke()
    }
  }

  // le calque des faisceaux rejoint la toile, les murs effacés — en fusion
  // additive, comme s'ils y avaient été peints
  if (calqueFaisceaux) {
    const { c, rect, occ } = calqueFaisceaux
    g = fxG
    g.globalCompositeOperation = 'lighter'
    fermeCalque(g, c, rect, (m) => effaceVolumes(m, occ, projetteRelief))
  }

  // ② LA CAPTURE, et ③ LE CUMUL : le champ prend l'arc. Une CRÊTE remonte
  // la ligne du point de prise jusqu'au bout — le champ se propage, il ne
  // s'allume pas d'un bloc — et une onde s'ouvre au point de prise. En
  // cumul (l'ionisation dans la même image), tout est plus large, plus
  // long, et une seconde onde part en retard : c'est l'énigme qui se
  // résout d'un seul geste, ça mérite un temps fort à part.
  if (laserEtat.captures.length > 0) {
    const nowFx = performance.now() / 1000
    laserEtat.captures = laserEtat.captures.filter(
      (c) => nowFx - c.t0 < (c.cumul ? 1.0 : 0.7),
    )
    for (const c of laserEtat.captures) {
      const DUR = c.cumul ? 1.0 : 0.7
      const boost = c.cumul ? 1.9 : 1
      const age = nowFx - c.t0
      const k = age / DUR
      const a = 1 - k
      const ch = c.ligne.map((q) => S(q.x, q.y))
      // longueurs cumulées : la crête avance à vitesse constante le long
      // du tracé, quel que soit le nombre de tronçons
      const cum = [0]
      for (let m = 1; m < ch.length; m++)
        cum.push(cum[m - 1] + Math.hypot(ch[m].sx - ch[m - 1].sx, ch[m].sy - ch[m - 1].sy))
      const total = cum[cum.length - 1] || 1
      const tete = total * Math.min(1, k * 1.7)
      const queue = Math.max(0, tete - total * 0.35)
      const sur = (d: number): { sx: number; sy: number } => {
        let m = 1
        while (m < cum.length - 1 && cum[m] < d) m++
        const t = (d - cum[m - 1]) / Math.max(1e-6, cum[m] - cum[m - 1])
        return {
          sx: ch[m - 1].sx + (ch[m].sx - ch[m - 1].sx) * t,
          sy: ch[m - 1].sy + (ch[m].sy - ch[m - 1].sy) * t,
        }
      }
      // la crête : un segment lumineux qui remonte la ligne
      if (tete > queue) {
        const pas = Math.max(6, total / 40)
        const pts: { sx: number; sy: number }[] = []
        for (let d = queue; d <= tete; d += pas) pts.push(sur(d))
        pts.push(sur(tete))
        for (const [larg, coul] of [
          [24 * z * boost, `rgba(150,90,255,${(0.20 * a).toFixed(3)})`],
          [10 * z * boost, `rgba(200,165,255,${(0.5 * a).toFixed(3)})`],
          [3 * z * boost, `rgba(252,250,255,${(0.95 * a).toFixed(3)})`],
        ] as [number, string][]) {
          g.strokeStyle = coul
          g.lineWidth = Math.max(0.8, larg)
          g.lineJoin = 'round'
          g.lineCap = 'round'
          g.beginPath()
          g.moveTo(pts[0].sx, pts[0].sy)
          for (let m = 1; m < pts.length; m++) g.lineTo(pts[m].sx, pts[m].sy)
          g.stroke()
        }
      }
      // l'onde au point de prise — deux en cumul, la seconde en retard
      const pp = S(c.prise.x, c.prise.y)
      const anneau = (kk: number, larg: number, alpha: number): void => {
        if (kk <= 0 || kk >= 1) return
        g.strokeStyle = `rgba(215,185,255,${(alpha * (1 - kk)).toFixed(3)})`
        g.lineWidth = Math.max(1, larg * z * (1 - kk * 0.6))
        g.beginPath()
        g.arc(pp.sx, pp.sy, Math.max(3, (10 + 110 * boost * kk) * z), 0, Math.PI * 2)
        g.stroke()
      }
      anneau(k, 3.4 * boost, 0.85)
      if (c.cumul) anneau((k - 0.22) / 0.78, 2.4, 0.6)
      // les étincelles de la prise : l'arc SAUTE sur la ligne
      const nEt = c.cumul ? 14 : 9
      for (let e = 0; e < nEt; e++) {
        const ang = (e / nEt) * Math.PI * 2 + c.t0 * 5.1
        const d0 = (12 + 60 * boost * k) * z
        const d1 = d0 + (7 + 14 * (1 - k)) * z
        g.strokeStyle = `rgba(235,215,255,${(0.8 * a).toFixed(3)})`
        g.lineWidth = Math.max(0.8, 1.6 * z)
        g.beginPath()
        g.moveTo(pp.sx + Math.cos(ang) * d0, pp.sy + Math.sin(ang) * d0)
        g.lineTo(pp.sx + Math.cos(ang) * d1, pp.sy + Math.sin(ang) * d1)
        g.stroke()
      }
    }
  }
  g.globalCompositeOperation = 'source-over'

  // LES ÉMETTEURS ET LES CIBLES PASSENT SOUS LE DESSUS DES MURS, comme les
  // faisceaux qui en partent et y arrivent. Peints à plat par-dessus le
  // rendu WebGL, ils restaient visibles là où le sommet d'un mur, fuyant le
  // centre de l'écran, recouvre le sol au-delà de son pied : le rayon
  // disparaissait sous la paroi, son émetteur la traversait (« émetteur
  // laser pas caché par la perspective », le concepteur, 27/11). Le même
  // remède : leur calque, dont le volume des solides voisins qui arrêtent
  // la lumière est effacé. Relief éteint, rien ne change.
  let calquePoses: {
    c: CanvasRenderingContext2D
    rect: { x0: number; y0: number; x1: number; y1: number }
    occ: Occultant[]
  } | null = null
  if (fMurHaut > 0 && lasers.length + cibles.length > 0) {
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    for (const q of [...lasers, ...cibles]) {
      minX = Math.min(minX, q.x)
      minY = Math.min(minY, q.y)
      maxX = Math.max(maxX, q.x)
      maxY = Math.max(maxY, q.y)
    }
    // le plus large de ce qui se peint autour d'un point : le fût d'un
    // émetteur (1,7 × 16 unités, 8 px au moins), le rayon d'une cible
    const rayon = Math.max(30, ...cibles.map((t) => t.r))
    const rMonde = { minX: minX - rayon, minY: minY - rayon, maxX: maxX + rayon, maxY: maxY + rayon }
    const occ = occultantsPres(rMonde, absorbeLumiere)
    if (occ.length > 0) {
      const a = S(rMonde.minX, rMonde.maxY)
      const b = S(rMonde.maxX, rMonde.minY)
      const marge = 16
      const rect = { x0: a.sx - marge, y0: a.sy - marge, x1: b.sx + marge, y1: b.sy + marge }
      const c = ouvreCalque(fxG, rect)
      if (c) {
        calquePoses = { c, rect, occ }
        g = c
      }
    }
  }

  // émetteurs : un fût court orienté, une bouche lumineuse
  for (const em of lasers) {
    if (dansCacheVoilee(em.x, em.y)) continue
    const p = S(em.x, em.y)
    const a = (-em.angle * Math.PI) / 180 // écran : y vers le bas
    g.save()
    g.translate(p.sx, p.sy)
    g.rotate(a)
    const L = Math.max(8, 16 * z)
    g.fillStyle = '#2a3742'
    g.strokeStyle = '#5c7285'
    g.lineWidth = 1.5
    g.beginPath()
    g.roundRect(-L, -L * 0.45, L * 1.7, L * 0.9, L * 0.2)
    g.fill()
    g.stroke()
    g.fillStyle = '#ff6a5a'
    g.beginPath()
    g.arc(L * 0.7, 0, Math.max(2, L * 0.22), 0, Math.PI * 2)
    g.fill()
    g.restore()
  }

  // cibles : pastille éteinte / embrasée — et pour le NOR, l'anneau ambré
  // dit « à maintien », la pastille GRILLÉE dit que la coupure est passée ;
  // le MAINTIEN porte un anneau pointillé bleu (il suit le faisceau, sans
  // jamais griller), la BASCULE deux demi-anneaux (elle change d'état à
  // chaque passage), la MÉMOIRE un anneau plein vert d'eau (un bit qui
  // tient), l'EFFACE une croix rouge (elle reprend, elle n'allume rien)
  const nowCibles = performance.now() / 1000
  for (let c = 0; c < cibles.length; c++) {
    const t = cibles[c]
    if (dansCacheVoilee(t.x, t.y)) continue
    const p = S(t.x, t.y)
    const nor = t.mode === 'nor'
    const scellee = nor && laserEtat.recepteurs.scellees[c] === true
    const lit = !scellee && cibleActive(t, laserEtat.recepteurs, c, nowCibles)
    const r = Math.max(4, t.r * z)
    g.beginPath()
    g.arc(p.sx, p.sy, r, 0, Math.PI * 2)
    g.fillStyle = scellee
      ? 'rgba(48,32,30,0.75)'
      : lit
        ? 'rgba(120,255,190,0.30)'
        : 'rgba(40,56,66,0.6)'
    g.fill()
    g.lineWidth = 2
    g.strokeStyle = scellee
      ? '#6b4a42'
      : lit
        ? '#6dffb8'
        : nor
          ? '#c99a4e'
          : '#5c7285'
    g.stroke()
    if (nor && !scellee) {
      // l'anneau pointillé ambré : ce récepteur veut le faisceau MAINTENU
      g.beginPath()
      g.setLineDash([3, 5])
      g.arc(p.sx, p.sy, r * 0.72, 0, Math.PI * 2)
      g.strokeStyle = lit ? '#ffd98a' : '#a67c3f'
      g.lineWidth = 1.5
      g.stroke()
      g.setLineDash([])
    } else if (t.mode === 'maintien') {
      g.beginPath()
      g.setLineDash([2, 4])
      g.arc(p.sx, p.sy, r * 0.72, 0, Math.PI * 2)
      g.strokeStyle = lit ? '#bfe8ff' : '#5f8fb0'
      g.lineWidth = 1.5
      g.stroke()
      g.setLineDash([])
    } else if (t.mode === 'bascule') {
      for (const a0 of [0.15, Math.PI + 0.15]) {
        g.beginPath()
        g.arc(p.sx, p.sy, r * 0.72, a0, a0 + Math.PI - 0.3)
        g.strokeStyle = lit ? '#e2c6ff' : '#8a6cb0'
        g.lineWidth = 1.8
        g.stroke()
      }
    } else if (t.mode === 'memoire') {
      g.beginPath()
      g.arc(p.sx, p.sy, r * 0.72, 0, Math.PI * 2)
      g.strokeStyle = lit ? '#c8ffe6' : '#4fa58a'
      g.lineWidth = 1.8
      g.stroke()
    } else if (t.mode === 'efface') {
      // `lit` reste faux pour elle (elle n'alimente rien) : c'est sa croix
      // qui s'embrase tant que le faisceau la tient, pour que le joueur
      // voie que son geste porte
      const tenue = effaceTenue(t, laserEtat.recepteurs, c, nowCibles)
      // quatre branches SANS centre : le cœur de la pastille se peint
      // juste après, il mangerait le croisement
      g.beginPath()
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        g.moveTo(p.sx + dx * r * 0.36, p.sy + dy * r * 0.36)
        g.lineTo(p.sx + dx * r * 0.6, p.sy + dy * r * 0.6)
      }
      g.strokeStyle = tenue ? '#ff9c8f' : '#b0605a'
      g.lineWidth = tenue ? 2.6 : 1.8
      g.stroke()
    }
    g.beginPath()
    g.arc(p.sx, p.sy, r * 0.45, 0, Math.PI * 2)
    g.fillStyle = scellee ? '#241b19' : lit ? '#a9ffd6' : '#33424e'
    g.fill()
    if (scellee) {
      // la fêlure : la pastille a brûlé, plus rien n'y passera
      g.beginPath()
      g.moveTo(p.sx - r * 0.5, p.sy + r * 0.42)
      g.lineTo(p.sx - r * 0.1, p.sy - r * 0.05)
      g.lineTo(p.sx + r * 0.18, p.sy + r * 0.2)
      g.lineTo(p.sx + r * 0.52, p.sy - r * 0.4)
      g.strokeStyle = '#8a5a50'
      g.lineWidth = 1.5
      g.stroke()
    }
  }
  if (calquePoses) {
    const { c, rect, occ } = calquePoses
    g = fxG
    fermeCalque(g, c, rect, (m) => effaceVolumes(m, occ, projetteRelief))
  }

  // les COUPELLES : une bouche d'aspiration au centre de son OUTRE. Le
  // cercle qui se remplissait « en mode gaming » ne disait pas que de l'eau
  // partait (essai du 24/10) : c'est l'outre qui le dit — en apesanteur, un
  // réservoir n'a pas de fond où l'eau tombe, il a une poche souple qui
  // gonfle (les réservoirs spatiaux à vessie). Vide, elle pend fripée autour
  // de la grille ; chaque gorgée la gonfle et la fait frémir ; pleine, elle
  // est tendue et luisante, la vanne s'allume du vert des pastilles. Le
  // courant d'aspiration se lit aux traits qui filent vers la bouche. Le
  // corps qui s'y étire, lui, c'est la physique qui le dessine.
  {
    const defs = level.coupelles ?? []
    const t = performance.now() / 1000
    for (let i = 0; i < defs.length && i < sim.coupelles.length; i++) {
      const k = sim.coupelles[i]
      if (dansCacheVoilee(k.x, k.y)) continue
      // RELIEF ALLUMÉ, ELLE SUIT LE SOMMET DE SON MUR : dessinée au pied,
      // elle quittait le centre de son logement dès qu'elle s'éloignait du
      // milieu de l'écran (le logement, plaqué sur le mur, glisse avec son
      // dessus). La physique reste au pied : c'est là que le fluide touche.
      const p = surSupport(k.x, k.y)
      const R = Math.max(6, k.r * z)
      const part = Math.min(1, k.bu / k.capacite)
      // la gorgée récente fait frémir l'outre (elle retombe en ~0,4 s)
      const bu0 = coupelleVue[i] ?? k.bu
      if (k.bu > bu0) coupelleFrisson[i] = 1
      coupelleVue[i] = k.bu
      const frisson = coupelleFrisson[i] ?? 0
      coupelleFrisson[i] = frisson * 0.9
      // LE COURANT : des traits qui filent vers la bouche, dans la portée
      if (!k.pleine && k.courant > 0) {
        const P = k.portee * z
        g.strokeStyle = 'rgba(160,220,255,0.35)'
        g.lineWidth = Math.max(1, R * 0.04)
        for (let n = 0; n < 10; n++) {
          const a = n * 2.399963 + i
          const f = (t * (k.courant / Math.max(1, k.portee)) * 0.6 + n * 0.37) % 1
          const r1 = R * 0.7 + (P - R * 0.7) * (1 - f)
          const r2 = Math.max(R * 0.6, r1 - Math.max(6, R * 0.35))
          g.beginPath()
          g.moveTo(p.sx + Math.cos(a) * r1, p.sy + Math.sin(a) * r1)
          g.lineTo(p.sx + Math.cos(a) * r2, p.sy + Math.sin(a) * r2)
          g.stroke()
        }
      }
      // L'OUTRE : de 55 % du rayon (fripée) au rayon entier (tendue)
      const Ro = R * (0.55 + 0.45 * part) * (1 + 0.05 * frisson * Math.sin(t * 40))
      const fripes = (1 - part) * 0.08
      g.beginPath()
      for (let n = 0; n <= 48; n++) {
        const a = (n / 48) * Math.PI * 2
        const rr = Ro * (1 + fripes * Math.sin(a * 7 + i) + fripes * 0.5 * Math.sin(a * 11 + t))
        const x = p.sx + Math.cos(a) * rr
        const y = p.sy + Math.sin(a) * rr
        if (n === 0) g.moveTo(x, y)
        else g.lineTo(x, y)
      }
      g.closePath()
      const eau = g.createRadialGradient(p.sx - Ro * 0.3, p.sy - Ro * 0.35, Ro * 0.1, p.sx, p.sy, Ro)
      eau.addColorStop(0, `rgba(170,225,255,${0.25 + 0.45 * part})`)
      eau.addColorStop(1, `rgba(60,140,205,${0.18 + 0.5 * part})`)
      g.fillStyle = eau
      g.fill()
      g.strokeStyle = k.pleine ? 'rgba(109,255,184,0.9)' : 'rgba(180,215,235,0.7)'
      g.lineWidth = Math.max(1.5, R * 0.05)
      g.stroke()
      // le reflet d'une outre tendue
      if (part > 0.5) {
        g.beginPath()
        g.ellipse(p.sx - Ro * 0.35, p.sy - Ro * 0.4, Ro * 0.22, Ro * 0.1, -0.6, 0, Math.PI * 2)
        g.fillStyle = `rgba(255,255,255,${0.35 * (part - 0.5) * 2})`
        g.fill()
      }
      // LA BOUCHE : une grille d'acier au centre ; la vanne, verte une fois pleine
      const Rb = Math.max(4, R * 0.28)
      g.beginPath()
      g.arc(p.sx, p.sy, Rb, 0, Math.PI * 2)
      g.fillStyle = k.pleine ? '#1d4a3a' : '#16222c'
      g.fill()
      g.strokeStyle = k.pleine ? '#6dffb8' : '#7b93a8'
      g.lineWidth = Math.max(1.5, R * 0.05)
      g.stroke()
      g.strokeStyle = k.pleine ? 'rgba(109,255,184,0.8)' : 'rgba(123,147,168,0.8)'
      g.lineWidth = Math.max(1, R * 0.025)
      for (let n = -1; n <= 1; n++) {
        g.beginPath()
        g.moveTo(p.sx - Rb * 0.7, p.sy + n * Rb * 0.45)
        g.lineTo(p.sx + Rb * 0.7, p.sy + n * Rb * 0.45)
        g.stroke()
      }
      // le numéro de canal, sur une étiquette au pied de l'outre
      if (R >= 14) {
        const fs = Math.round(Math.max(9, Math.min(15, R * 0.24)))
        g.font = `600 ${fs}px system-ui, sans-serif`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillStyle = k.pleine ? '#6dffb8' : '#cfe3f2'
        g.fillText(String(defs[i].canal), p.sx, p.sy + R + fs * 0.9)
        g.textAlign = 'start'
        g.textBaseline = 'alphabetic'
      }
    }
  }

  // les pastilles de CONDENSAT : des gouttes de matière pure qui respirent
  // doucement — bues au contact, elles s'éteignent du tableau
  const nowPastilles = performance.now() / 1000
  for (let i = 0; i < pastilles.length; i++) {
    if (pastillesPrises[i]) continue
    const pa = pastilles[i]
    // la fiole de SONDE fait luire les pastilles à travers les voiles
    if (!fioleActive('sonde') && dansCacheVoilee(pa.x, pa.y)) continue
    const p = S(pa.x, pa.y)
    const pouls = 0.82 + 0.18 * Math.sin(nowPastilles * 2.1 + i * 1.7)
    const r = Math.max(3, RAYON_PASTILLE * 0.55 * z) * pouls
    // le halo : la pastille se voit de loin, sans crier
    g.beginPath()
    g.arc(p.sx, p.sy, r * 2.1, 0, Math.PI * 2)
    g.fillStyle = 'rgba(110,200,255,0.10)'
    g.fill()
    g.beginPath()
    g.arc(p.sx, p.sy, r, 0, Math.PI * 2)
    g.fillStyle = 'rgba(140,215,255,0.55)'
    g.fill()
    g.lineWidth = 1.5
    g.strokeStyle = '#9fdcff'
    g.stroke()
    g.beginPath()
    g.arc(p.sx - r * 0.28, p.sy - r * 0.3, r * 0.32, 0, Math.PI * 2)
    g.fillStyle = 'rgba(235,250,255,0.85)'
    g.fill()
  }
  // la FIOLE scellée : un double anneau violet, plus rare que la matière
  if (
    fiolePastille &&
    !fiolePrise &&
    (fioleActive('sonde') || !dansCacheVoilee(fiolePastille.x, fiolePastille.y))
  ) {
    const p = S(fiolePastille.x, fiolePastille.y)
    const pouls = 0.85 + 0.15 * Math.sin(nowPastilles * 1.6)
    const r = Math.max(4, RAYON_PASTILLE * 0.7 * z) * pouls
    g.beginPath()
    g.arc(p.sx, p.sy, r * 2, 0, Math.PI * 2)
    g.fillStyle = 'rgba(200,140,255,0.10)'
    g.fill()
    g.beginPath()
    g.arc(p.sx, p.sy, r, 0, Math.PI * 2)
    g.fillStyle = 'rgba(190,130,255,0.35)'
    g.fill()
    g.lineWidth = 2
    g.strokeStyle = '#c99aff'
    g.stroke()
    g.beginPath()
    g.arc(p.sx, p.sy, r * 0.55, 0, Math.PI * 2)
    g.strokeStyle = '#e8d2ff'
    g.lineWidth = 1.2
    g.stroke()
  }

  // ---- LE MÉTA POSÉ : plots d'article, banc des mémoires, marchand,
  // éclats — la teinte dit la monnaie (cyan : condensat, menthe : mémoire).
  const plotsDessin = level.plots ?? []
  for (let i = 0; i < plotsDessin.length; i++) {
    const pl = plotsDessin[i]
    if (dansCacheVoilee((pl.minX + pl.maxX) / 2, (pl.minY + pl.maxY) / 2))
      continue
    const fiche =
      pl.monnaie === 'memoire'
        ? articleComptoir(pl.article)
        : articleEtal(pl.article)
    if (!fiche) continue
    const servi =
      pl.monnaie === 'memoire'
        ? achatsHub.has(pl.article)
        : achatsEconomat.has(pl.article)
    // le cadre suit LA NICHE DESSINÉE, pas le rectangle du plot : sans cela
    // le trait en pointillés doublait le cadre de métal de l'alcôve, plus
    // large que lui, et l'œil voyait deux boîtes au lieu d'une
    const cadre = cadreAlcove(pl)
    const a = S(cadre.minX, cadre.maxY)
    const b = S(cadre.maxX, cadre.minY)
    if (b.sx < 0 || a.sx > vw || b.sy < 0 || a.sy > vh) continue
    const teinte = pl.monnaie === 'memoire' ? '109,255,184' : '140,215,255'
    const pouls = servi ? 0 : 0.5 + 0.5 * Math.sin(nowPastilles * 1.8 + i)
    // l'alcôve respire tant qu'elle n'a pas servi
    g.fillStyle = `rgba(${teinte},${servi ? 0.03 : 0.05 + 0.04 * pouls})`
    g.fillRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
    g.setLineDash([7, 6])
    g.lineWidth = servi ? 1 : 1.6
    g.strokeStyle = `rgba(${teinte},${servi ? 0.22 : 0.55 + 0.25 * pouls})`
    g.strokeRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
    g.setLineDash([])
    // la fiche au centre : l'icône, puis le prix (ou « servi »)
    const cx = (a.sx + b.sx) / 2
    const cy = (a.sy + b.sy) / 2
    const t = Math.max(10, Math.min(26, 88 * z))
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.globalAlpha = servi ? 0.35 : 1
    g.fillStyle = `rgba(${teinte},0.95)`
    dessineIconeArticle(g, pl.article, fiche.icone, cx, cy - t * 0.42, t)
    g.font = `600 ${Math.round(t * 0.62)}px system-ui, sans-serif`
    g.fillStyle = `rgba(${teinte},0.9)`
    g.fillText(
      servi
        ? 'SERVI'
        : `${pl.prix ?? fiche.prix} ${pl.monnaie === 'memoire' ? 'mém.' : 'cL'}`,
      cx,
      cy + t * 0.55,
    )
    g.globalAlpha = 1
  }
  // le BANC DES MÉMOIRES : une lueur menthe, l'atome au centre
  if (level.bancMemoires) {
    const bz = level.bancMemoires
    if (!dansCacheVoilee((bz.minX + bz.maxX) / 2, (bz.minY + bz.maxY) / 2)) {
      const a = S(bz.minX, bz.maxY)
      const b = S(bz.maxX, bz.minY)
      const cx = (a.sx + b.sx) / 2
      const cy = (a.sy + b.sy) / 2
      const pouls = 0.6 + 0.4 * Math.sin(nowPastilles * 1.3)
      const ray = Math.max(8, Math.max(b.sx - a.sx, b.sy - a.sy) * 0.6)
      const grad = g.createRadialGradient(cx, cy, 0, cx, cy, ray)
      grad.addColorStop(0, `rgba(109,255,184,${0.08 + 0.16 * pouls})`)
      grad.addColorStop(1, 'rgba(109,255,184,0)')
      g.fillStyle = grad
      g.fillRect(cx - ray, cy - ray, ray * 2, ray * 2)
      g.setLineDash([4, 7])
      g.strokeStyle = `rgba(109,255,184,${0.35 + 0.3 * pouls})`
      g.lineWidth = 1.4
      g.strokeRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
      g.setLineDash([])
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `${Math.max(12, Math.min(30, 100 * z))}px system-ui`
      g.fillStyle = '#bdffdf'
      g.fillText('⚛', cx, cy)
    }
  }
  // les PUPITRES : une console bleue qui respire, l'icône de SON écran au
  // centre et sa plaque au-dessus — on doit savoir ce qu'on va ouvrir
  // AVANT de s'y poser, sans quoi le contact est une surprise, pas un
  // geste. (Même dessin que le banc, à la teinte et au titre près.)
  for (const q of level.pupitres ?? []) {
    if (dansCacheVoilee((q.minX + q.maxX) / 2, (q.minY + q.maxY) / 2)) continue
    const a = S(q.minX, q.maxY)
    const b = S(q.maxX, q.minY)
    const cx = (a.sx + b.sx) / 2
    const cy = (a.sy + b.sy) / 2
    const pouls = 0.6 + 0.4 * Math.sin(nowPastilles * 1.3)
    const ray = Math.max(8, Math.max(b.sx - a.sx, b.sy - a.sy) * 0.6)
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, ray)
    grad.addColorStop(0, `rgba(95,208,255,${0.08 + 0.16 * pouls})`)
    grad.addColorStop(1, 'rgba(95,208,255,0)')
    g.fillStyle = grad
    g.fillRect(cx - ray, cy - ray, ray * 2, ray * 2)
    g.setLineDash([4, 7])
    g.strokeStyle = `rgba(95,208,255,${0.35 + 0.3 * pouls})`
    g.lineWidth = 1.4
    g.strokeRect(a.sx, a.sy, b.sx - a.sx, b.sy - a.sy)
    g.setLineDash([])
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const t = Math.max(12, Math.min(30, 100 * z))
    g.font = `${t}px system-ui`
    g.fillStyle = '#bfe8ff'
    g.fillText(fichePupitre(q.ecran)?.icone ?? '?', cx, cy)
    g.font = `600 ${Math.max(9, Math.round(t * 0.34))}px ui-monospace, monospace`
    g.fillStyle = `rgba(191,232,255,${0.5 + 0.3 * pouls})`
    g.fillText(plaquePupitre(q), cx, a.sy - t * 0.35)
  }
  // le MARCHAND : une présence — l'anneau rose pâle pulse autour du point
  if (level.marchand && !dansCacheVoilee(level.marchand.x, level.marchand.y)) {
    const p = S(level.marchand.x, level.marchand.y)
    const pouls = 0.75 + 0.25 * Math.sin(nowPastilles * 1.1)
    const r = Math.max(10, 150 * z) * pouls
    const grad = g.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, r * 1.8)
    grad.addColorStop(0, 'rgba(255,170,210,0.16)')
    grad.addColorStop(1, 'rgba(255,170,210,0)')
    g.fillStyle = grad
    g.beginPath()
    g.arc(p.sx, p.sy, r * 1.8, 0, Math.PI * 2)
    g.fill()
    g.beginPath()
    g.arc(p.sx, p.sy, r, 0, Math.PI * 2)
    g.setLineDash([2, 6])
    g.strokeStyle = `rgba(255,190,220,${0.3 + 0.3 * pouls})`
    g.lineWidth = 1.6
    g.stroke()
    g.setLineDash([])
  }
  // les ÉCLATS DE MÉMOIRE : le losange menthe qui tourne — l'information
  // cristallisée, visible à travers les voiles avec la SONDE seulement
  for (let i = 0; i < eclatsEssai.length; i++) {
    if (eclatsPrisEssai[i]) continue
    const e = eclatsEssai[i]
    if (!fioleActive('sonde') && dansCacheVoilee(e.x, e.y)) continue
    const p = S(e.x, e.y)
    const pouls = 0.85 + 0.15 * Math.sin(nowPastilles * 2.4 + i)
    const r = Math.max(4, RAYON_PASTILLE * 0.62 * z) * pouls
    g.beginPath()
    g.arc(p.sx, p.sy, r * 2.2, 0, Math.PI * 2)
    g.fillStyle = 'rgba(109,255,184,0.10)'
    g.fill()
    dessineEclat(g, p.sx, p.sy, r, nowPastilles * 1.4 + i * 0.9)
  }

  // LES CACHETTES, EN DERNIER : le brouillard « non cartographié » couvre
  // TOUT — parois, fluide, mécanismes, décor. Le centre du corps qui entre
  // lève le voile : le brouillard se dissipe depuis ce point d'entrée
  // (voileCache.ts) et reste levé pour l'essai (Recommencer re-voile, la
  // découverte se rejoue).
  if (cachesLevee.length !== caches.length) {
    cachesLevee = caches.map(() => Infinity)
    cachesEntree = caches.map(() => null)
  }
  const vue = {
    vw,
    vh,
    zoom: z,
    dpr: dprC,
    versEcran: S,
    calque: calqueVoileCtx,
    memo: memoVoile,
  }
  for (let i = 0; i < caches.length; i++) {
    const c = caches[i]
    if (
      cachesLevee[i] === Infinity &&
      !sim.dispersed &&
      dansForme(c, sim.stats.centroidX, sim.stats.centroidY)
    ) {
      cachesLevee[i] = elapsed
      cachesEntree[i] = { x: sim.stats.centroidX, y: sim.stats.centroidY }
      // la PAROI FACTICE sort du décor à l'instant de la révélation — la
      // dissolution 2D ci-dessous couvre la transition
      if (c.style === 'paroi') rebuildRenderBoxes()
    }
    // sans point d'entrée (la CLEF DE CACHETTE lève tout d'emblée), le
    // brouillard se dissipe depuis le centre du pan
    const entree = cachesEntree[i] ?? {
      x: (c.minX + c.maxX) / 2,
      y: (c.minY + c.maxY) / 2,
    }
    const etat = { levee: cachesLevee[i], entreeX: entree.x, entreeY: entree.y }
    const dessine = (gg: CanvasRenderingContext2D): void => {
      if (voileSobre) {
        if (c.style === 'paroi') dessineDissolutionParoiSobre(gg, c, etat, elapsed, vue)
        else dessineVoileSobre(gg, c, etat, elapsed, vue, i)
      } else if (c.style === 'paroi') {
        dessineDissolutionParoi(gg, c, etat, elapsed, vue)
      } else {
        dessineVoile(gg, c, etat, elapsed, vue, i)
      }
    }
    // relief éteint : la nappe au sol, telle qu'avant
    if (fMurHaut <= 0) {
      dessine(g)
      continue
    }
    // rien à peindre — la paroi factice encore voilée (le moteur la rend,
    // en relief), un voile levé depuis longtemps : ni sonde ni calque
    if (c.style === 'paroi' && etat.levee === Infinity) continue
    if (etat.levee !== Infinity && elapsed - etat.levee > Math.max(VOILE_DUREE, VOILE_SOBRE_DUREE)) continue
    // LA COLONNE (voileCache.ts) : à la hauteur du plus haut solide caché,
    // posée en couches du pied au dessus ; puis le volume des solides
    // DEVANT elle s'en efface, comme d'une porte. Sans rien de dressé
    // dedans, elle reste au sol — mais un mur devant la couvre tout de même.
    const contour = formeOutline(c, 32)
    let bx0 = Infinity
    let by0 = Infinity
    let bx1 = -Infinity
    let by1 = -Infinity
    for (const q of contour) {
      bx0 = Math.min(bx0, q.x)
      by0 = Math.min(by0, q.y)
      bx1 = Math.max(bx1, q.x)
      by1 = Math.max(by1, q.y)
    }
    const emprise = { minX: bx0, minY: by0, maxX: bx1, maxY: by1 }
    const cache = (box: ObstacleBox): boolean =>
      dansForme(c, (box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2)
    let hCachee = 0
    for (const { box, hauteur } of renderer.solidesPres(bx0, by0, bx1, by1, 0))
      if (cache(box)) hCachee = Math.max(hCachee, hauteur)
    // la paroi factice a quitté le décor à la révélation : sa dissolution
    // prend la hauteur du mur que le moteur rendait l'instant d'avant
    if (c.style === 'paroi') hCachee = Math.max(hCachee, HAUTEUR_BLOCS)
    const sHaut = hCachee > 0 ? 1 / (1 - fractionSommet(RELIEF_K[reliefChoix], z, hCachee)) : 1
    const cxE = vw * 0.5
    const cyE = vh * 0.5
    let ecart = 0
    for (const q of contour) {
      const e = S(q.x, q.y)
      ecart = Math.max(ecart, Math.hypot(e.sx - cxE, e.sy - cyE) * (sHaut - 1))
    }
    const { lisiere } = mesures(z)
    const couches = echellesColonne(sHaut, ecart, lisiere)
    const colonne = (gg: CanvasRenderingContext2D): void => {
      for (const s of couches) {
        gg.save()
        gg.translate(cxE, cyE)
        gg.scale(s, s)
        gg.translate(-cxE, -cyE)
        dessine(gg)
        gg.restore()
      }
    }
    const devant = demiPlanDevant(contour, camera.x, camera.y)
    // les solides du dehors seulement : ce que la colonne cache, elle le couvre
    const occ = devant ? occultantsPres(emprise, (box) => absorbeLumiere(box) && !cache(box)) : []
    if (occ.length === 0) {
      colonne(g)
      continue
    }
    // l'emprise à l'écran : le contour au pied et au dessus, et la lisière
    // du brouillard qui déborde des deux
    const rect = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
    for (const q of contour) {
      const e = S(q.x, q.y)
      for (const sc of [1, sHaut]) {
        const x = cxE + (e.sx - cxE) * sc
        const y = cyE + (e.sy - cyE) * sc
        rect.x0 = Math.min(rect.x0, x)
        rect.y0 = Math.min(rect.y0, y)
        rect.x1 = Math.max(rect.x1, x)
        rect.y1 = Math.max(rect.y1, y)
      }
    }
    const bord = lisiere * sHaut + 4
    rect.x0 -= bord
    rect.y0 -= bord
    rect.x1 += bord
    rect.y1 += bord
    const cq = ouvreCalque(g, rect)
    if (!cq) {
      colonne(g)
      continue
    }
    colonne(cq)
    fermeCalque(g, cq, rect, (m) => effaceVolumes(m, occ, projetteRelief, devant!))
  }
}

// Flèche de cap manette : elle apparaît dès qu'on touche le stick et montre
// où l'on veut ALLER — l'éjection, elle, part à l'opposé sans qu'on y pense.
// Tout est lissé (naissance, cap, longueur) : la flèche glisse, elle ne
// saute pas. En visée de dash, la ligne du dash prend le relais.
const fleche = { alpha: 0, ang: 0, len: 60 }
// ---- LE REJEU : regarder une course sans la jouer ---------------------------
// Depuis l'écran des records, ▶ sur un fantôme charge sa salle par le même
// chemin qu'un essai hors expédition (testLevel), mais SANS corps : les
// particules du spawn sont retirées, la simulation ne fait pas un pas — le
// temps du tableau avance au rythme choisi, la caméra suit le fantôme, et
// les registres ne bougent pas (rien ne bout le sas). À la fin de la trace,
// une seconde et demie de silence, puis la course repart du début.
interface Rejeu {
  code: string
  cat: CategorieFantome
  lecteur: LecteurFantome
  vitesse: number
  pause: boolean
  partage: boolean // une course du palmarès partagé, pas l'une des miennes
  niveau: LevelDef // la salle regardée : un restart vers une autre salle met fin au rejeu
  // la run en cours, mise de côté le temps du rejeu et rendue à la sortie
  sauve: { bonbonneLiters: number; runTime: number }
  dernier: EchantillonFantome | null // où la caméra reste quand le fantôme a bu le sas
}
let rejeu: Rejeu | null = null
const rejeuBarre = document.getElementById('rejeu-barre') as HTMLDivElement
const rejeuTemps = document.getElementById('rejeu-temps') as HTMLElement
const rejeuPause = document.getElementById('rejeu-pause') as HTMLButtonElement

/** La salle d'un code : la séquence jouée, puis toute la bibliothèque, puis
 *  les tableaux livrés — un fantôme survit à un réordonnancement. */
function levelParCode(code: string): LevelDef | null {
  return (
    playedLevels().find((l) => l.code === code) ??
    libraryLevels.find((l) => l.code === code) ??
    TABLEAUX.find((l) => l.code === code) ??
    null
  )
}
function majBarreRejeu(): void {
  if (!rejeu) return
  rejeuPause.textContent = rejeu.pause ? '▶' : '⏸'
  for (const b of Array.from(rejeuBarre.querySelectorAll<HTMLButtonElement>('button[data-vitesse]'))) {
    b.classList.toggle('actif', Number(b.dataset.vitesse) === rejeu.vitesse)
  }
  const titre = document.getElementById('rejeu-titre')
  if (titre)
    titre.textContent = `REJEU${rejeu.partage ? ' · PALMARÈS' : ''} · ${rejeu.cat === 'volume' ? 'VOLUME' : 'CHRONO'}${rejeu.lecteur.def.nom ? ` · ${rejeu.lecteur.def.nom}` : ''}`
}
function lanceRejeu(code: string, cat: CategorieFantome, defDonnee?: FantomeDef): void {
  const lv = levelParCode(code)
  const def = defDonnee ?? fantomes.pour(code)[cat]
  if (!lv || !def) return
  recordsEl.hidden = true
  rejeu = {
    code,
    cat,
    lecteur: new LecteurFantome(def),
    vitesse: 1,
    pause: false,
    partage: !!defDonnee,
    niveau: lv,
    // RECORDS s'ouvre aussi en pleine expédition : la réserve et l'horloge de
    // la run ne doivent pas se perdre dans un rejeu
    sauve: { bonbonneLiters: run.bonbonneLiters, runTime: run.runTime },
    dernier: null,
  }
  testLevel = lv
  testQueue = []
  fromEditor = false
  fromPlanche = false
  fromCreation = null
  document.getElementById('planche-retour')?.setAttribute('hidden', '')
  run.bonbonneLiters = 0
  run.runTime = 0
  hasPlayed = true
  document.body.classList.add('playing')
  document.body.classList.add('rejeu')
  input.paused = false
  homeRestartBtn.hidden = false
  restart()
  majBarreRejeu()
  rejeuBarre.hidden = false
}
/** La fin du rejeu, quel que soit le chemin : la barre tombe, la run
 *  retrouve sa réserve et son horloge. Appelée par QUITTER — et par restart()
 *  quand une AUTRE salle se charge (le hub, l'éditeur, l'éveil rejoué) : sans
 *  ça, on arrivait au hub sans corps, la simulation figée, avec la barre du
 *  rejeu encore à l'écran. */
function finRejeu(): void {
  if (!rejeu) return
  run.bonbonneLiters = rejeu.sauve.bonbonneLiters
  run.runTime = rejeu.sauve.runTime
  rejeu = null
  rejeuBarre.hidden = true
  document.body.classList.remove('rejeu')
}
function quitteRejeu(): void {
  if (!rejeu) return
  finRejeu()
  testLevel = null
  openHome()
  restart()
  recordsEl.hidden = false
  renderRecordsVoile()
}
/** Le temps du tableau avance à la vitesse du rejeu — pas de simulation. */
function avanceRejeu(dtReal: number): void {
  if (!rejeu || input.paused || rejeu.pause) return
  run.tableauTime += dtReal * rejeu.vitesse
  if (run.tableauTime > rejeu.lecteur.duree + 1.5) run.tableauTime = 0
}
rejeuPause.addEventListener('click', () => {
  if (!rejeu) return
  rejeu.pause = !rejeu.pause
  majBarreRejeu()
})
document.getElementById('rejeu-debut')?.addEventListener('click', () => {
  if (rejeu) run.tableauTime = 0
})
document.getElementById('rejeu-quitter')?.addEventListener('click', quitteRejeu)
rejeuBarre.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-vitesse]')
  if (!b || !rejeu) return
  rejeu.vitesse = Number(b.dataset.vitesse) || 1
  majBarreRejeu()
})
// Sonde de test : lancer et lire le rejeu depuis la console
;(window as unknown as { __rejeu: unknown }).__rejeu = {
  lance: (code: string, cat: CategorieFantome) => lanceRejeu(code, cat),
  quitte: () => quitteRejeu(),
  etat: () => (rejeu ? { code: rejeu.code, cat: rejeu.cat, vitesse: rejeu.vitesse, pause: rejeu.pause, t: run.tableauTime, duree: rejeu.lecteur.duree } : null),
}

// ---- Le dessin des fantômes : la forme, le geste, la ligne de course ------
// Les effets éphémères : le trait d'un dash, l'éclair d'une bascule d'état.
// Datés en temps RÉEL (ils habillent l'image, ils ne sont pas la trace).
let fantomesFx: { t0: number; type: 'dash' | 'gel' | 'vapeur' | 'eau'; x: number; y: number; angle: number }[] = []
let fantomesT = 0 // le temps simulé lu à l'image d'avant : chaque événement se joue une fois
let fantomesEtat: number[] = [] // l'état de chaque lecteur à l'image d'avant (les bascules)
const hudFantome = document.getElementById('hud-fantome') as HTMLElement | null

function teinteFantome(etat: number): string {
  return etat === ETAT_GLACE ? '205,236,255' : etat === ETAT_VAPEUR ? '236,226,255' : '120,200,255'
}

/** Les silhouettes des fantômes de la salle, au temps simulé du tableau.
 *  La FORME vient du profil en seize secteurs (une courbe lissée par les
 *  milieux des côtés) ; à défaut, un cercle à 1,4 fois le rayon quadratique
 *  moyen — le rms d'un disque plein vaut R/√2. Le GESTE : les gouttelettes
 *  du jet dans la direction de poussée, le trait du dash, l'éclair des
 *  bascules. La LIGNE DE COURSE : toute la trace en filigrane, colorée par
 *  état. Et l'écart au fantôme dans le HUD, façon jeu de course. */
function drawFantomes(vw: number, vh: number, dpr: number): void {
  fantomesDessines = []
  const t = run.tableauTime
  if (t < fantomesT) {
    // la salle est repartie : les événements se rejoueront, les effets tombent
    fantomesFx = []
    fantomesEtat = []
  }
  if (!fantomesVisibles || fantomesLus.length === 0 || !document.body.classList.contains('playing')) {
    fantomesT = t
    if (hudFantome && hudFantome.textContent) hudFantome.textContent = ''
    return
  }
  const dprC = Math.min(dpr, 2)
  const g = fxCtx
  g.setTransform(dprC, 0, 0, dprC, 0, 0)
  const z = camera.zoom
  const S = (x: number, y: number): [number, number] => [
    vw * 0.5 + (x - camera.x) * z,
    vh * 0.5 - (y - camera.y) * z,
  ]
  const maintenant = performance.now() / 1000
  const hud: string[] = []
  fantomesLus.forEach(({ cat, lecteur, partage }, idx) => {
    const teinteCat = partage ? '255,214,120' : cat === 'volume' ? '120,200,255' : '160,225,190'
    const prefixe = partage ? 'PALMARÈS ' : ''
    // ---- la ligne de course : un point sur k, colorée par état
    const pts = lecteur.pts
    if (pts.length > 1) {
      const k = Math.max(1, Math.ceil(pts.length / 600))
      g.lineWidth = 1
      g.setLineDash([3, 6])
      let etatTrait = -1
      for (let i = 0; i < pts.length; i += k) {
        const p = pts[i]
        const [sx, sy] = S(p.x, p.y)
        if (p.etat !== etatTrait) {
          if (etatTrait >= 0) g.stroke()
          g.beginPath()
          if (i > 0) {
            const q = pts[Math.max(0, i - k)]
            const [qx, qy] = S(q.x, q.y)
            g.moveTo(qx, qy)
          }
          g.strokeStyle = `rgba(${teinteFantome(p.etat)},0.22)`
          etatTrait = p.etat
        }
        g.lineTo(sx, sy)
      }
      g.stroke()
      g.setLineDash([])
    }
    const e = lecteur.a(t)
    // ---- les événements de l'intervalle, joués une fois
    for (const ev of lecteur.evenementsEntre(fantomesT, t)) {
      const ou = e ?? lecteur.a(Math.min(lecteur.duree, ev.t))
      if (ou) fantomesFx.push({ t0: maintenant, type: 'dash', x: ou.x, y: ou.y, angle: ev.angle })
    }
    // ---- les bascules d'état : un éclair au changement
    const etatAvant = fantomesEtat[idx]
    if (e && etatAvant !== undefined && etatAvant >= 0 && etatAvant !== e.etat) {
      fantomesFx.push({
        t0: maintenant,
        type: e.etat === ETAT_GLACE ? 'gel' : e.etat === ETAT_VAPEUR ? 'vapeur' : 'eau',
        x: e.x,
        y: e.y,
        angle: 0,
      })
    }
    fantomesEtat[idx] = e ? e.etat : -1
    // ---- l'écart au fantôme, dans le HUD
    const nom = lecteur.def.nom ? ` ${htmlSafe(lecteur.def.nom)}` : ''
    const etiquette = `<b>${prefixe}${cat === 'volume' ? 'VOLUME' : 'CHRONO'}${nom}</b>`
    if (rejeu) {
      const txt = `${fmtDuree(Math.min(t, lecteur.duree))} / ${fmtDuree(lecteur.duree)}`
      if (rejeuTemps.textContent !== txt) rejeuTemps.textContent = txt
      hud.push(`${etiquette} ${txt} · ×${rejeu.vitesse}`)
    } else if (e) {
      const maDist = Math.hypot(sim.stats.centroidX - exitMouth.x, sim.stats.centroidY - exitMouth.y)
      const ecart = lecteur.ecartTemps(t, maDist, exitMouth.x, exitMouth.y)
      const dl = sim.liters() - e.cl / 100
      const signe = (v: number, dec = 1): string =>
        Math.abs(v) < 0.5 * 10 ** -dec ? (0).toFixed(dec) : (v > 0 ? '+' : '−') + Math.abs(v).toFixed(dec)
      const tempsTxt =
        ecart === null
          ? '<span class="avance">devant</span>'
          : `<span class="${ecart > 0.05 ? 'retard' : 'avance'}">${signe(ecart)} s</span>`
      const volTxt = `<span class="${dl < -0.005 ? 'retard' : 'avance'}">${signe(dl, 2)} L</span>`
      hud.push(`${etiquette} ${tempsTxt} · ${volTxt}`)
    } else if (t > lecteur.duree) {
      hud.push(`${etiquette} au sas en ${fmtTime(lecteur.def.temps)} · ${lecteur.def.litres.toFixed(2)} L`)
    }
    if (!e) return
    // ---- la silhouette
    const [sx, sy] = S(e.x, e.y)
    const teinte = teinteFantome(e.etat)
    const profil = e.profil.length === SECTEURS ? e.profil : null
    const rayonMax = Math.max(4, (profil ? Math.max(...profil) : e.r * 1.41) * z)
    fantomesDessines.push({ cat, sx, sy, r: rayonMax })
    const grad = g.createRadialGradient(sx, sy, rayonMax * 0.1, sx, sy, rayonMax)
    grad.addColorStop(0, `rgba(${teinte},${e.etat === ETAT_VAPEUR ? 0.14 : 0.22})`)
    grad.addColorStop(1, `rgba(${teinte},0.02)`)
    g.fillStyle = grad
    g.beginPath()
    if (profil) {
      // la courbe passe par les milieux des côtés, chaque sommet tire un arc
      const P: [number, number][] = []
      for (let s = 0; s < SECTEURS; s++) {
        const a = ((s + 0.5) / SECTEURS) * Math.PI * 2
        const d = Math.max(3, profil[s]) * z
        P.push([sx + Math.cos(a) * d, sy - Math.sin(a) * d])
      }
      const M = (i: number): [number, number] => {
        const a = P[i % SECTEURS]
        const b = P[(i + 1) % SECTEURS]
        return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      }
      const m0 = M(0)
      g.moveTo(m0[0], m0[1])
      for (let i = 1; i <= SECTEURS; i++) {
        const p = P[i % SECTEURS]
        const m = M(i)
        g.quadraticCurveTo(p[0], p[1], m[0], m[1])
      }
      g.closePath()
    } else {
      g.arc(sx, sy, rayonMax, 0, Math.PI * 2)
    }
    g.fill()
    g.strokeStyle = `rgba(${teinte},${e.etat === ETAT_VAPEUR ? 0.3 : 0.55})`
    g.lineWidth = e.etat === ETAT_GLACE ? 1.6 : 1.2
    if (e.etat !== ETAT_GLACE) g.setLineDash([4, 5])
    g.stroke()
    g.setLineDash([])
    // ---- le jet : les gouttelettes qui partent vers le point visé (le corps recule)
    if (e.poussee !== null && e.etat !== ETAT_VAPEUR) {
      const a = e.poussee
      const tour = Math.PI * 2
      const s = Math.min(SECTEURS - 1, Math.floor((((a % tour) + tour) % tour) / tour * SECTEURS))
      const bord = (profil ? profil[s] : e.r * 1.41) * z
      const ux = Math.cos(a)
      const uy = -Math.sin(a)
      const ech = Math.max(0.5, Math.min(1.6, z))
      for (let k = 0; k < 5; k++) {
        const phase = (elapsed * 3.2 + k / 5) % 1 // les gouttes défilent
        const dist = bord + (6 + phase * 46) * ech
        const ecart = Math.sin(k * 2.1 + elapsed * 5) * 4 * ech
        const gx = sx + ux * dist - uy * ecart
        const gy = sy + uy * dist + ux * ecart
        g.fillStyle = `rgba(${teinte},${(0.6 * (1 - phase)).toFixed(3)})`
        g.beginPath()
        g.arc(gx, gy, Math.max(1, (2.6 - phase * 1.6) * ech), 0, Math.PI * 2)
        g.fill()
      }
    }
    // ---- l'étiquette : quel record, et qui l'a posé
    g.font = '9px Michroma, "Arial Black", sans-serif'
    g.textAlign = 'center'
    g.fillStyle = `rgba(${teinteCat},0.75)`
    const qui = lecteur.def.nom ? ` · ${lecteur.def.nom}` : ''
    g.fillText(`${prefixe}${cat === 'volume' ? 'VOLUME' : 'CHRONO'}${qui}`, sx, sy - rayonMax - 6)
  })
  fantomesT = t
  // ---- les effets éphémères : 0,7 s de vie en temps réel
  const VIE = 0.7
  fantomesFx = fantomesFx.filter((fx) => maintenant - fx.t0 < VIE)
  const ech = Math.max(0.5, Math.min(1.5, z))
  for (const fx of fantomesFx) {
    const age = (maintenant - fx.t0) / VIE
    const [sx, sy] = S(fx.x, fx.y)
    const alpha = 1 - age
    if (fx.type === 'dash') {
      const ux = Math.cos(fx.angle)
      const uy = -Math.sin(fx.angle)
      const L = (40 + 160 * age) * ech
      const gr = g.createLinearGradient(sx, sy, sx + ux * L, sy + uy * L)
      gr.addColorStop(0, `rgba(236,226,255,${(0.7 * alpha).toFixed(3)})`)
      gr.addColorStop(1, 'rgba(236,226,255,0)')
      g.strokeStyle = gr
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(sx, sy)
      g.lineTo(sx + ux * L, sy + uy * L)
      g.stroke()
    } else {
      const teinte = fx.type === 'gel' ? '205,236,255' : fx.type === 'vapeur' ? '236,226,255' : '120,200,255'
      const r = (10 + 70 * age) * ech
      g.strokeStyle = `rgba(${teinte},${(0.8 * alpha).toFixed(3)})`
      g.lineWidth = fx.type === 'gel' ? 2.2 : 1.4
      g.beginPath()
      g.arc(sx, sy, r, 0, Math.PI * 2)
      g.stroke()
      if (fx.type === 'vapeur') {
        g.fillStyle = `rgba(${teinte},${(0.18 * alpha).toFixed(3)})`
        g.fill()
      }
    }
  }
  if (hudFantome) {
    const html = hud.slice(0, 2).join('   ')
    if (hudFantome.innerHTML !== html) hudFantome.innerHTML = html
  }
}

// LE NOYAU DE REGROUPEMENT : le curseur de la manette n'est pas une mire
// posée sur l'eau — c'est le CORPS qui montre où il va se ramasser (une
// lueur sous sa peau, des rides qui convergent : uNoyau, render/renderer.ts).
// Ici, seulement son état lissé : la lueur naît et s'éteint en douceur, et
// garde sa place le temps de s'éteindre.
const noyau = { x: 0, y: 0, presence: 0, prise: 0 }
function majNoyau(dtReal: number): void {
  const montre =
    curseurVol.actif &&
    !input.paused &&
    !sim.dispersed &&
    document.body.classList.contains('playing')
  if (montre) {
    noyau.x = sim.stats.centroidX + curseurVol.dx
    noyau.y = sim.stats.centroidY + curseurVol.dy
  }
  noyau.presence +=
    ((montre ? 1 : 0) - noyau.presence) * Math.min(1, dtReal * (montre ? 14 : 7))
  const pris = montre && regroupeAuCurseur
  noyau.prise += ((pris ? 1 : 0) - noyau.prise) * Math.min(1, dtReal * 10)
}

function drawFleche(dtReal: number, dpr: number): void {
  const enJeu = document.body.classList.contains('playing')
  const aMain =
    manette.connectee &&
    manette.lastActivity > input.lastPointerAt &&
    input.touchCount === 0
  const veut =
    flecheVisible &&
    aMain &&
    enJeu &&
    manette.force > 0.03 &&
    // gâchette tenue, le stick promène le curseur : il ne donne plus de cap
    !curseurVol.actif &&
    !dash.aiming &&
    !input.paused
  // naissance et extinction en douceur
  fleche.alpha += ((veut ? 1 : 0) - fleche.alpha) * Math.min(1, dtReal * 9)
  if (fleche.alpha < 0.02) return
  // cap : on tourne par le plus court chemin, sans à-coup
  const cible = Math.atan2(manette.dirY, manette.dirX)
  let d = cible - fleche.ang
  while (d > Math.PI) d -= Math.PI * 2
  while (d < -Math.PI) d += Math.PI * 2
  fleche.ang += d * Math.min(1, dtReal * 14)
  const lenCible =
    (36 + 90 * manette.force) * Math.max(0.5, Math.min(1.6, camera.zoom))
  fleche.len += (lenCible - fleche.len) * Math.min(1, dtReal * 10)

  const dprC = Math.min(dpr, 2)
  const g = fxCtx
  g.setTransform(dprC, 0, 0, dprC, 0, 0)
  const bx =
    window.innerWidth * 0.5 + (sim.stats.centroidX - camera.x) * camera.zoom
  const by =
    window.innerHeight * 0.5 - (sim.stats.centroidY - camera.y) * camera.zoom
  const r0 = sim.stats.rmsRadius * camera.zoom + 12 // on part du bord du corps
  const L = fleche.len
  const puls = 1 + 0.04 * Math.sin(elapsed * 4.2)
  g.save()
  g.translate(bx, by)
  g.rotate(fleche.ang)
  g.scale(puls, puls)
  const bout = r0 + L
  const grad = g.createLinearGradient(r0, 0, bout, 0)
  grad.addColorStop(0, `rgba(140,210,255,0)`)
  grad.addColorStop(1, `rgba(215,240,255,${(0.9 * fleche.alpha).toFixed(3)})`)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  // halo doux, puis fût net
  g.strokeStyle = `rgba(120,190,240,${(0.16 * fleche.alpha).toFixed(3)})`
  g.lineWidth = 9
  g.beginPath()
  g.moveTo(r0, 0)
  g.lineTo(bout - 6, 0)
  g.stroke()
  g.strokeStyle = grad
  g.lineWidth = 3.2
  g.beginPath()
  g.moveTo(r0, 0)
  g.lineTo(bout - 6, 0)
  g.stroke()
  // la pointe : un chevron galbé
  g.strokeStyle = `rgba(230,246,255,${(0.92 * fleche.alpha).toFixed(3)})`
  g.lineWidth = 3.2
  g.beginPath()
  g.moveTo(bout - 13, -8)
  g.quadraticCurveTo(bout - 3, 0, bout - 13, 8)
  g.stroke()
  g.restore()
}

let lastRailTime = 0
// quand le hub a versé pour la dernière fois (temps de tableau) : le repos
// entre deux versements évite que le son de collecte ne crépite
let dernierVersementAuto = -99
// L'HYSTÉRÉSIS DU RENFLOUEMENT : engagé sous 30 % du plein, relâché au
// plein. Sans cette mémoire, la première dose repasserait le seuil et le
// corps vivrait collé à 30 %, à un souffle de l'alerte.
let renflouementHub = false
// ---- LA BONBONNE EN DESCENTE : l'invite et le secours (game/bonbonne.ts)
// où en est l'invite à cette image, et ce que le geste rendrait — la fiole,
// la jauge et la bannière d'alarme lisent les deux
let bbInvite: InviteBonbonne = 'aucune'
let bbGainL = 0
// le dernier secours tenté (temps de tableau) : même repos qu'au hub, pour
// qu'un corps qui n'absorbe pas ne relance pas le versement à chaque image
let dernierSecours = -99
// jusqu'à quand la bannière DIT que le secours vient de servir, et combien
// il a rendu : un sauvetage muet n'apprendrait pas que la bonbonne existe
let bbSecoursJusqua = -1
let bbSecoursL = 0
// ce que le dernier versement a réellement posé, en litres (le mot le dit)
let bbDernierVerseL = 0
// le joueur a-t-il déjà versé DE LUI-MÊME dans cette run ? Tant que non,
// la fiole redit son geste à chaque salle où elle arrive chargée.
let bbGesteConnu = false
// rails dont le champ est engagé : allumés par un arc, ils ne se relâchent
// qu'une fois leur bande vidée (le nuage porté jusqu'à l'arrivée)
const railsEngages = new Set<number>()
// Sonde de test : l'état du champ depuis la console (comme __sim et
// __laserEtat). C'est par elle qu'on peut jouer la bascule d'un rail —
// paroi ↔ ligne ouverte — sans avoir à réussir l'énigme à la main.
;(window as unknown as { __railsEngages: Set<number> }).__railsEngages =
  railsEngages
// LES CACHETTES : l'instant où le voile de chaque pan s'est levé
// (Infinity : encore voilé). Le corps qui entre lève le voile — et
// Recommencer re-voile tout : la découverte se rejoue à chaque essai.
let cachesLevee: number[] = []
// le point du monde où le corps est entré dans chaque pan — le brouillard
// se dissipe de là ; null : pas encore entré (ou levé par la clef)
let cachesEntree: ({ x: number; y: number } | null)[] = []
// LE CALQUE DU VOILE : chaque cachette se compose dessus (le fondu du bord
// et le front se creusent en effacement) puis se pose d'un coup sur le
// canevas des effets. Un seul canevas, gardé, agrandi au besoin, vidé à
// chaque voile — jamais alloué dans la boucle d'image.
let calqueVoile: HTMLCanvasElement | null = null
function calqueVoileCtx(w: number, h: number): CanvasRenderingContext2D {
  if (!calqueVoile) calqueVoile = document.createElement('canvas')
  if (calqueVoile.width < w) calqueVoile.width = w
  if (calqueVoile.height < h) calqueVoile.height = h
  const c = calqueVoile.getContext('2d')!
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, w, h)
  return c
}
// LES MÉMOS DU VOILE : le voile fermé de chaque cachette, rendu une fois
// dans son bitmap et posé en un drawImage par image — repeint seulement
// quand sa signature change (zoom, forme, emprise, pas des nappes). Un
// canevas par cachette du tableau, vidés au changement de tableau.
const memosVoile: { canvas: HTMLCanvasElement; signature: string }[] = []
function memoVoile(
  indice: number,
  signature: string,
  w: number,
  h: number,
): { c: CanvasRenderingContext2D; neuf: boolean } {
  let m = memosVoile[indice]
  if (!m) {
    m = { canvas: document.createElement('canvas'), signature: '' }
    memosVoile[indice] = m
  }
  const c = m.canvas.getContext('2d')!
  if (m.signature === signature) return { c, neuf: false }
  m.signature = signature
  // redimensionner vide le canevas ; à taille égale, on le vide soi-même
  if (m.canvas.width !== w || m.canvas.height !== h) {
    m.canvas.width = w
    m.canvas.height = h
  } else {
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, w, h)
  }
  return { c, neuf: true }
}
// LES PASTILLES DE CONDENSAT : semées à l'entrée du tableau (condensat.ts,
// semis déterministe par code — les cachettes ont les leurs), bues au
// contact du corps. « Recommencer » re-sème tout : la cueillette se rejoue.
let pastilles: CondensatDef[] = []
let pastillesPrises: boolean[] = []
// LA FIOLE du tableau (au plus une, dans la cachette la plus profonde) —
// null : ce tableau n'en cache pas, ou la collection est complète
let fiolePastille: { x: number; y: number } | null = null
let fiolePrise = false
/** Une fiole équipée est-elle active ? (les effets passifs de la run) */
const fioleActive = (id: string): boolean => records.fioleEquipee(id)
/** Ce point est-il sous un voile encore fermé ? (masque étiquettes et
 * mécanismes — la cachette a la forme qu'on lui a donnée). */
function dansCacheVoilee(x: number, y: number): boolean {
  const caches = level.caches ?? []
  for (let i = 0; i < caches.length; i++) {
    if ((cachesLevee[i] ?? Infinity) === Infinity && dansForme(caches[i], x, y))
      return true
  }
  return false
}
// Le décor rendu : les parois du tableau, PLUS les PAROIS FACTICES des
// cachettes voilées (style « paroi ») — le moteur les rend comme de vraies
// parois, ombres portées comprises. À la révélation, la factice sort du
// décor (et la carte de lumière se recuit une fois, sans elle).
function rebuildRenderBoxes(): void {
  const factices: ObstacleBox[] = (level.caches ?? [])
    .filter(
      (c, i) =>
        c.style === 'paroi' && (cachesLevee[i] ?? Infinity) === Infinity,
    )
    .map(({ style: _style, ...reste }) => ({ ...reste, material: MAT_WALL }))
  // un mini-jeu n'a pas de sas : sa sortie (exigée par LevelDef) est hors
  // des bornes et ne se dessine pas — la lame conclut, rien n'aspire
  renderBoxes = [
    ...level.boxes.slice(0, Math.max(1, MAX_BOXES - 1 - factices.length)),
    ...factices,
    ...(sansSas(level) ? [] : [{ ...level.exit, material: MAT_EXIT }]),
  ]
}
// ---- LE PACK PRÉSENCE : le Sujet est vivant ----
// Trois signes de vie, purement visuels, calculés ici et rendus au shader :
// · le REGARD — un noyau interne glisse vers ce que le corps regarde (la
//   visée, un mécanisme proche, le sas) ;
// · la RESPIRATION — le contour pulse : lent au calme, court en alerte
//   (réserve à sec), suspendu pendant la visée ;
// · le FRISSON — un tremblement bref quand le froid saisit le corps.
const presence = {
  x: 0,
  y: 0,
  int: 0,
  amp: 0,
  vit: 1.7,
  frisson: 0,
  t0Frisson: -9,
  armeFrisson: true,
  ondule: 0, // 0..1 : l'ondulation du contour, quand on le laisse tranquille
  halo: 0, // 0..1 : la lueur au sol sous le corps — il est une source
  // LA PAUPIÈRE (game/paupiere.ts) : le clignement, le stress qui le
  // rapproche et resserre la lueur, le sommeil qui l'éteint presque,
  // l'agonie qui la ferme pour de bon
  stress: 0, // 0..1 : la peur lisible (réserve à sec, danger devant)
  cligne: 0, // 0..1 : la fermeture de la lueur
  tCligne: 0, // l'instant du prochain clignement (elapsed)
  cligneT0: -9, // le début du clignement en cours
  sommeil: 0, // 0..1 : endormi
  eveilT0: -9, // le sursaut du réveil : la lueur monte un instant
  agonieT0: -1, // le début de l'agonie (elapsed), -1 hors dispersion
  // LA CARESSE (D1) : le pointeur posé sur le corps sans cliquer
  caresse: 0, // 0..1, lissé
  caresseX: 0,
  caresseY: 0,
  caresseT0: -9, // le début du toucher (elapsed) : les rides en partent
  // LA PEAU (G3) et LA TEINTE VITALE (G2), lissées
  peau: 0, // -1 relâché .. +1 tendu
  fatigue: 0, // 0..1 : réserve à sec, agonie
}
;(window as unknown as { __presence: typeof presence }).__presence = presence
// LA VIE VISIBLE (render/vie.ts, docs/sujet-vivant.md G1 et G6) : les motes
// en suspension dans le corps et la lueur des gouttes perdues. Rendu
// seulement — les motes sont portées par les gouttes, rien n'est simulé.
const motes = new Motes()
const vieTampon = new Float32Array((CAPACITY + 128) * VIE_STRIDE)
;(window as unknown as { __motes: Motes }).__motes = motes
/** L'humeur de l'image, pour les motes et le halo : ce que le corps
 *  ressent se lit déjà dans l'état du jeu (péril, visée, abandon). */
function majVie(dtReal: number): void {
  const peril = endgame.lastCall || endgame.spent || menaceVide(vide) > 0
  motes.update(
    dtReal,
    sim,
    {
      regardX: presence.x,
      regardY: presence.y,
      // sous la peur, les grains se serrent autour du regard ; en visée, un
      // peu ; laissé tranquille, ils s'étalent
      rassemble: peril ? 0.8 : input.aimActive ? 0.3 : 0.25 * presence.caresse,
      agite: peril ? 1 : input.aimActive ? 0.5 : idle.t > 4 ? 0 : 0.2,
      dispersed: sim.dispersed,
      sommeil: presence.sommeil,
    },
  )
  const n = remplitVie(
    vieTampon,
    motes,
    sim,
    params.reabsorbCooldown * sim.reabsorbFactor,
  )
  renderer.setVie(vieTampon, n)
  // le halo : plein au calme, il se rétracte sous la peur (il se cache) et
  // s'éteint quand le corps se défait
  const haloCible =
    (sim.dispersed ? 0 : peril ? 0.45 : input.aimActive ? 0.8 : 1) *
    (1 - 0.6 * presence.sommeil)
  presence.halo += (haloCible - presence.halo) * (1 - Math.exp(-2.5 * dtReal))
  presence.halo = Math.max(0, Math.min(1, presence.halo))
  // LA CARESSE (D1) : la souris posée SUR le corps, sans cliquer — il la
  // sent : une fossette et des rides sous le doigt (shader), le regard qui
  // vient dessous, le souffle qui s'apaise, un ronron. Cliquer éjecte ;
  // survoler est libre : la place était prise par rien. Souris seulement —
  // au tactile, poser le doigt vise ; à la manette, rien à poser.
  const enVieCaresse =
    document.body.classList.contains('playing') &&
    !input.paused &&
    !sim.dispersed &&
    !run.ended
  const sourisPresente =
    performance.now() / 1000 - input.sourisAt < 8 &&
    input.lastPointerAt >= manette.lastActivity
  const touche =
    enVieCaresse &&
    sourisPresente &&
    !input.aimActive &&
    toucheLeCorps(aimMonde.x, aimMonde.y, sim, 16)
  if (touche) {
    if (presence.caresse < 0.05) presence.caresseT0 = elapsed
    presence.caresseX = aimMonde.x
    presence.caresseY = aimMonde.y
  }
  presence.caresse +=
    ((touche ? 1 : 0) - presence.caresse) * (1 - Math.exp(-(touche ? 4 : 3) * dtReal))
  audio.setRonron(presence.caresse)
  // LA PEAU (G3) : tendue sous le stress et en visée, relâchée dans le
  // sommeil et sous la caresse
  const peauCible = Math.max(
    -1,
    Math.min(
      1,
      presence.stress + (input.aimActive ? 0.4 : 0) - 0.8 * presence.sommeil - 0.5 * presence.caresse,
    ),
  )
  presence.peau += (peauCible - presence.peau) * (1 - Math.exp(-4 * dtReal))
  // LA FATIGUE (G2) : la réserve à sec délave la matière ; l'agonie la
  // grise tout à fait, vite
  const fatigueCible = presence.agonieT0 >= 0 ? 1 : peril ? 1 : 0
  presence.fatigue +=
    (fatigueCible - presence.fatigue) *
    (1 - Math.exp(-(presence.agonieT0 >= 0 ? 4 : 1.2) * dtReal))
  // LE SOMMEIL (docs/sujet-vivant.md, C4) : sans geste pendant longtemps,
  // il s'endort — lentement (quelques secondes) ; au premier geste, LE
  // SURSAUT (D2) : un frisson (contour et manette), la lueur qui bondit,
  // et le réveil est vif. Une seule fois par réveil.
  const enVieSommeil =
    document.body.classList.contains('playing') &&
    !input.paused &&
    !sim.dispersed &&
    !run.ended
  const sommeilCible = enVieSommeil && idle.t >= SOMMEIL_APRES ? 1 : 0
  if (presence.sommeil > 0.3 && sommeilCible === 0 && !coeur.sursautFait) {
    coeur.sursautFait = true
    presence.t0Frisson = elapsed
    presence.eveilT0 = elapsed
  }
  if (presence.sommeil > 0.9) coeur.sursautFait = false
  presence.sommeil +=
    (sommeilCible - presence.sommeil) *
    (1 - Math.exp(-(sommeilCible ? 0.7 : 6) * dtReal))
  // LE CŒUR DANS LA MANETTE (docs/sujet-vivant.md, II1) : sous la peur, un
  // battement dans les mains — deux coups, le second plus faible, à un
  // rythme de cœur qui s'affole ; au calme, rien. Et LE FRISSON (II2) : le
  // tremblement du contour passe aussi dans la manette. Le corps du joueur
  // reçoit ce que le corps du Sujet reçoit. Sans manette, rien ne se passe.
  const enVie =
    document.body.classList.contains('playing') &&
    !input.paused &&
    !sim.dispersed &&
    !run.ended
  if (peril && enVie && manette.connectee) {
    coeur.t += dtReal
    if (coeur.t >= COEUR_PERIODE) {
      coeur.t = 0
      manette.rumble(0.55, 70)
      setTimeout(() => manette.rumble(0.35, 55), 160)
    }
  } else {
    coeur.t = COEUR_PERIODE * 0.7 // le premier battement vient vite
  }
  if (presence.t0Frisson !== coeur.dernierFrisson) {
    coeur.dernierFrisson = presence.t0Frisson
    if (enVie && manette.connectee) manette.rumble(0.3, 140)
  }
}
// un cœur qui s'affole : ~100 battements par minute
const COEUR_PERIODE = 0.6
const coeur = { t: 0, dernierFrisson: -9, sursautFait: false }
// sans geste pendant ce temps, il s'endort
const SOMMEIL_APRES = 25
// le point de visée en monde, mémorisé à l'image pour la caresse
const aimMonde = { x: 0, y: 0 }
const craqueGlace = { t: 2 }

// ---- LES CURSEURS DE L'ŒIL : la présence se règle (banc → L'œil) ----
// Sept curseurs, mémorisés par appareil. Les DÉFAUTS ci-dessous sont
// l'étalonnage du concepteur (26/08) : un noyau plus lumineux dans une
// pénombre discrète, un œil un rien plus petit et plus plat, un regard
// plus vif qui erre peu — et un Sujet nettement plus occupé. La valeur
// 1 sur un curseur reste « le rendu du moteur, non dosé ».
const OEIL_DEFAUTS = {
  lueur: 1.6, // luminosité du noyau (0 : éteint · 2,5 : phare)
  ombre: 0.3, // profondeur de la pénombre (0 : aucune silhouette)
  taille: 0.9, // échelle de l'œil entier (noyau, ombre, dôme)
  relief: 0.85, // hauteur du dôme : courbure du miroir et modelé
  vivacite: 1.25, // vitesse de glissement du regard
  errance: 0.8, // le regard vagabonde quand rien ne l'appelle
  curiosite: 1.85, // fréquence des vignettes d'idle (toilette, tentacule…)
}
type OeilRegl = typeof OEIL_DEFAUTS
const CLE_OEIL = 'sujet21-oeil-v1'
const oeilRegl: OeilRegl = (() => {
  try {
    const d = JSON.parse(
      localStorage.getItem(CLE_OEIL) ?? 'null',
    ) as Partial<OeilRegl> | null
    const lit = (v: unknown, def: number): number =>
      typeof v === 'number' && Number.isFinite(v)
        ? Math.max(0, Math.min(3, v))
        : def
    return {
      lueur: lit(d?.lueur, OEIL_DEFAUTS.lueur),
      ombre: lit(d?.ombre, OEIL_DEFAUTS.ombre),
      taille: Math.max(0.4, lit(d?.taille, OEIL_DEFAUTS.taille)),
      relief: lit(d?.relief, OEIL_DEFAUTS.relief),
      vivacite: Math.max(0.2, lit(d?.vivacite, OEIL_DEFAUTS.vivacite)),
      errance: lit(d?.errance, OEIL_DEFAUTS.errance),
      curiosite: Math.max(0.25, lit(d?.curiosite, OEIL_DEFAUTS.curiosite)),
    }
  } catch {
    return { ...OEIL_DEFAUTS }
  }
})()
function sauveOeil(): void {
  try {
    localStorage.setItem(CLE_OEIL, JSON.stringify(oeilRegl))
  } catch {
    // stockage refusé : les curseurs ne tiendront que la session
  }
}
// Les curseurs vivent dans LE BANC (dossier « L'œil du Sujet ») : le banc
// flotte sur le jeu qui tourne — réglage à vue, image par image. Voir le
// branchement dans createBench (actions.oeil), plus bas.

// ---- L'IDLE : la vie quand on ne joue pas ----
// Sans geste pendant quelques secondes, le Sujet EXISTE tout seul — de
// petites vignettes, jamais utiles, jamais à sa place : il fait sa
// toilette (se resserre soigneusement), pense au sas (le regard y
// glisse), s'étire (une grande respiration lente), tapote la paroi la
// plus proche (deux petits coups, comme on éprouve un mur), ou étend un
// TENTACULE — un doigt de liquide qui va toucher la paroi, puis rentre.
// Le moindre geste du joueur remet tout à zéro.
const idle = {
  t: 0, // secondes sans geste
  prochaine: 6, // seuil (en secondes d'idle) de la prochaine vignette
  type: '' as '' | 'toilette' | 'sas' | 'etire' | 'tapote' | 'tentacule',
  t0: 0, // début de la vignette (elapsed)
  murX: 0,
  murY: 0,
  ancX: 0, // l'ancre du centroïde au départ de la vignette : rien à gagner
  ancY: 0,
}
;(window as unknown as { __idle: typeof idle }).__idle = idle
// L'ÉVEIL DU TABLEAU : pendant le zoom automatique d'entrée, le Sujet se
// RÉVEILLE — un petit scénario aléatoire à chaque salle : grande
// inspiration, regard qui balaie un coin de la pièce avant de glisser au
// sas, parfois un frisson, parfois une vignette physique (toilette,
// étirement). Jamais deux fois le même réveil : la salle paraît vivante
// dès le plan large.
const reveil = {
  actif: false,
  t0: 0,
  frissonT: -1, // instant du frisson de réveil dans l'intro (-1 : aucun)
  frissonFait: false,
  balayageX: 0, // le point que le regard visite avant le sas
  balayageY: 0,
  bascule: 1, // seconde où le regard quitte ce point pour le sas
}
;(window as unknown as { __reveil: typeof reveil }).__reveil = reveil
// Le STICK parle-t-il ? incliné, et la manette plus récente que le pointeur :
// le regard le suit, et l'idle sait que le joueur est là
function stickVise(): boolean {
  return (
    manette.connectee &&
    input.touchCount === 0 &&
    manette.lastActivity > input.lastPointerAt &&
    manette.force > 0.03
  )
}
function majIdle(dtReal: number): void {
  // une souris qui BOUGE compte comme un geste (fenêtre courte : posée,
  // elle laisse l'idle venir même si le regard la fixe encore)
  const geste =
    input.aimActive ||
    input.freezeIntent ||
    input.gasIntent ||
    stickVise() ||
    performance.now() / 1000 - input.sourisAt < 0.4
  const enVie =
    document.body.classList.contains('playing') &&
    !input.paused &&
    !sim.dispersed &&
    !run.ended &&
    !miseEnBonbonne &&
    !lecteurCine.actif
  if (geste || !enVie) {
    idle.t = 0
    idle.type = ''
    // la CURIOSITÉ (curseur) rapproche ou éloigne la prochaine vignette
    idle.prochaine = (6 + Math.random() * 3) / oeilRegl.curiosite
    return
  }
  idle.t += dtReal
  if (idle.type) {
    const age = elapsed - idle.t0
    const duree =
      idle.type === 'tentacule'
        ? 3.9
        : idle.type === 'sas'
          ? 2.6
          : idle.type === 'etire'
            ? 1.9
            : idle.type === 'tapote'
              ? 1.1
              : 1.0
    if (age > duree) {
      idle.type = ''
      idle.prochaine = idle.t + (4 + Math.random() * 5) / oeilRegl.curiosite
    }
  } else if (idle.t >= idle.prochaine && presence.sommeil < 0.2) {
    // choisir la vignette — tapoter seulement si une paroi est à portée
    // (endormi, il ne fait rien : les vignettes attendent le réveil)
    const cx = sim.stats.centroidX
    const cy = sim.stats.centroidY
    let murX = 0
    let murY = 0
    let best = Infinity
    for (const b of level.boxes) {
      if (sansPhysique(b.material)) continue // on ne toque pas sur le vide
      const px = Math.max(b.minX, Math.min(cx, b.maxX))
      const py = Math.max(b.minY, Math.min(cy, b.maxY))
      const d = Math.hypot(px - cx, py - cy)
      if (d < best) {
        best = d
        murX = px
        murY = py
      }
    }
    const choix: Array<'toilette' | 'sas' | 'etire' | 'tapote' | 'tentacule'> =
      ['toilette', 'sas', 'etire']
    if (best < sim.stats.rmsRadius + 130) choix.push('tapote')
    // le TENTACULE porte plus loin que le toc-toc — et c'est la vignette
    // vedette : deux billets dans le chapeau
    if (best > 30 && best < sim.stats.rmsRadius + 300)
      choix.push('tentacule', 'tentacule')
    idle.type = choix[Math.floor(Math.random() * choix.length)]
    idle.t0 = elapsed
    idle.murX = murX
    idle.murY = murY
    idle.ancX = cx
    idle.ancY = cy
  }
  // les vignettes PHYSIQUES — infimes, sans aucun gain de déplacement
  if (idle.type === 'toilette') {
    // la toilette : le corps se resserre soigneusement sur lui-même
    const cx = sim.stats.centroidX
    const cy = sim.stats.centroidY
    const k = Math.min(1, 2.2 * dtReal)
    for (let i = 0; i < sim.count; i++) {
      if (
        sim.kind[i] !== KIND_PLAYER ||
        sim.frozen[i] === 1 ||
        sim.gaseous[i] === 1
      )
        continue
      const dx = cx - sim.posX[i]
      const dy = cy - sim.posY[i]
      const d = Math.hypot(dx, dy)
      if (d < 1e-3) continue
      const ux = dx / d
      const uy = dy / d
      const vTarget = Math.min(38, d * 1.1)
      const vRadial = sim.velX[i] * ux + sim.velY[i] * uy
      sim.velX[i] += (vTarget - vRadial) * ux * k * 0.5
      sim.velY[i] += (vTarget - vRadial) * uy * k * 0.5
    }
  } else if (idle.type === 'tapote') {
    // deux petits coups vers la paroi, puis plus rien — un toc-toc
    const age = elapsed - idle.t0
    const coup = age < 0.14 || (age > 0.45 && age < 0.59)
    if (coup) {
      const cx = sim.stats.centroidX
      const cy = sim.stats.centroidY
      const d = Math.hypot(idle.murX - cx, idle.murY - cy) || 1
      const ax = ((idle.murX - cx) / d) * 240 * dtReal
      const ay = ((idle.murY - cy) / d) * 240 * dtReal
      for (let i = 0; i < sim.count; i++) {
        if (
          sim.kind[i] !== KIND_PLAYER ||
          sim.frozen[i] === 1 ||
          sim.gaseous[i] === 1
        )
          continue
        sim.velX[i] += ax
        sim.velY[i] += ay
      }
    }
    const panMur = panDepuis(sim.stats.centroidX, idle.murX, 300)
    if (age >= 0.14 && age < 0.14 + dtReal) audio.iceImpact(0.16, panMur)
    if (age >= 0.59 && age < 0.59 + dtReal) audio.iceImpact(0.12, panMur)
  } else if (idle.type === 'tentacule') {
    // le PSEUDOPODE : un aimant au bout du doigt tire les gouttes en
    // chaîne — il sort du flanc, s'étire jusqu'à la paroi, l'effleure,
    // puis rentre en se rembobinant
    const age = elapsed - idle.t0
    const cx = sim.stats.centroidX
    const cy = sim.stats.centroidY
    const dxM = idle.murX - cx
    const dyM = idle.murY - cy
    const dMur = Math.hypot(dxM, dyM) || 1
    const ux = dxM / dMur
    const uy = dyM / dMur
    const depart = Math.min(dMur, sim.stats.rmsRadius * 0.85)
    // l'avancée du bout : sortie (→1,2 s), toucher (→1,9 s), retour
    // (→3,15 s), rassemblement (→3,9 s). Le bout vise LÉGÈREMENT DANS la
    // paroi : la collision fait le contact — les gouttes traînent toujours
    // un peu derrière l'aimant, sans ça le doigt s'arrêtait à vingt unités
    const lisse = (t: number): number => t * t * (3 - 2 * t)
    const av =
      lisse(Math.min(1, age / 1.2)) *
      (1 - lisse(age < 2.1 ? 0 : Math.min(1, (age - 2.1) / 1.05)))
    const tipD = depart + (dMur + 18 - depart) * av
    const tipX = cx + ux * tipD
    const tipY = cy + uy * tipD
    const k = Math.min(1, 5 * dtReal)
    const retire = age >= 2.1 ? 1.35 : 1 // le rembobinage tire plus fort
    let mvx = 0
    let mvy = 0
    let nLiq = 0
    for (let i = 0; i < sim.count; i++) {
      if (
        sim.kind[i] !== KIND_PLAYER ||
        sim.frozen[i] === 1 ||
        sim.gaseous[i] === 1
      )
        continue
      nLiq++
      const px = tipX - sim.posX[i]
      const py = tipY - sim.posY[i]
      const d = Math.hypot(px, py)
      if (age < 3.15) {
        // aimant du bout, puis rassemblement
        if (d > 52 || d < 1e-3) {
          // rien : hors de portée de l'aimant
        } else {
          const vCible = Math.min(130, 26 + d * 2.0) * retire
          sim.velX[i] += ((px / d) * vCible - sim.velX[i]) * k
          sim.velY[i] += ((py / d) * vCible - sim.velY[i]) * k
        }
      } else {
        // le RASSEMBLEMENT : ce qui dépasse encore rentre au bercail
        const gx = cx - sim.posX[i]
        const gy = cy - sim.posY[i]
        const g = Math.hypot(gx, gy)
        if (g >= sim.stats.rmsRadius * 1.05) {
          const vCible = Math.min(60, g * 1.2)
          const vRad = (sim.velX[i] * gx + sim.velY[i] * gy) / g
          sim.velX[i] += ((vCible - vRad) * gx * k * 0.6) / g
          sim.velY[i] += ((vCible - vRad) * gy * k * 0.6) / g
        }
      }
      mvx += sim.velX[i]
      mvy += sim.velY[i]
    }
    // l'ANCRE : le pseudopode ne doit RIEN faire gagner. La neutralité
    // d'élan ne suffit pas — le contact de la paroi POUSSE le corps ; un
    // ressort doux (uniforme : il ne déforme pas le doigt) ramène le
    // centroïde à sa position de départ et amortit la vitesse d'ensemble
    if (nLiq > 0) {
      mvx /= nLiq
      mvy /= nLiq
      const rx = ((idle.ancX - cx) * 6 - mvx * 2.5) * dtReal
      const ry = ((idle.ancY - cy) * 6 - mvy * 2.5) * dtReal
      for (let i = 0; i < sim.count; i++) {
        if (
          sim.kind[i] !== KIND_PLAYER ||
          sim.frozen[i] === 1 ||
          sim.gaseous[i] === 1
        )
          continue
        sim.velX[i] += rx
        sim.velY[i] += ry
      }
    }
    if (age >= 1.25 && age < 1.25 + dtReal)
      audio.iceImpact(0.09, panDepuis(sim.stats.centroidX, idle.murX, 300))
  }
}
// LA MÉCANIQUE DU REGARD (game/regard.ts) : les saccades, et les deux
// coups d'œil de l'éjection — à l'amorce vers ce qu'il éjecte, au relâcher
// vers les gouttes parties (la perte, docs/sujet-vivant.md A1)
const regardEtat = {
  sacc: { x: 0, y: 0, t0: 0, duree: 0.8 } as Saccade,
  aimAvant: false,
  tClic: -9,
  tLache: -9,
  aimX: 0,
  aimY: 0,
  danger: false, // un danger dans la marche, cette image (le stress le lit)
}
// les DANGERS du tableau (chaudières, plaques froides, éponges) : les
// points que le regard fixe quand la marche y mène — recalculés au
// changement de tableau seulement
let dangerNiveau: unknown = null
let dangerPoints: { x: number; y: number }[] = []
function pointsDanger(): { x: number; y: number }[] {
  if (dangerNiveau !== level) {
    dangerNiveau = level
    dangerPoints = []
    for (const b of level.boxes) {
      if (b.material === MAT_CHAUD || b.material === MAT_FROID)
        dangerPoints.push({ x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 })
    }
    for (const sp of sim.sponges)
      dangerPoints.push({ x: (sp.def.minX + sp.maxX) / 2, y: (sp.def.minY + sp.maxY) / 2 })
  }
  return dangerPoints
}
function majPresence(dtReal: number, aimX: number, aimY: number): void {
  const cx = sim.stats.centroidX
  const cy = sim.stats.centroidY
  const now = performance.now() / 1000
  const peril = endgame.lastCall || endgame.spent || menaceVide(vide) > 0
  // les fronts de l'éjection : l'amorce et le relâcher (le dernier point
  // de visée est gardé pour le coup d'œil du relâcher)
  if (input.aimActive) {
    if (!regardEtat.aimAvant) regardEtat.tClic = now
    regardEtat.aimX = aimX
    regardEtat.aimY = aimY
  } else if (regardEtat.aimAvant) {
    regardEtat.tLache = now
  }
  regardEtat.aimAvant = input.aimActive
  regardEtat.danger = false
  // L'AGONIE (E3) : à la dispersion, l'œil ne s'éteint plus d'un coup —
  // il CHERCHE ses fragments, la lueur se resserre en un point, un dernier
  // clignement lent la ferme, et la note tenue se coupe. L'écran froid
  // du laboratoire attend la fin de la scène (DELAI_DISPERSION).
  if (sim.dispersed && presence.agonieT0 < 0) {
    presence.agonieT0 = elapsed
    audio.dernierSouffle()
  }
  if (!sim.dispersed) presence.agonieT0 = -1
  const ag = presence.agonieT0 >= 0 ? agonie(elapsed - presence.agonieT0) : null
  // le réveil ne vit que le temps de l'intro caméra
  if (reveil.actif && (!camera.introEnCours || sim.dispersed))
    reveil.actif = false
  const tReveil = now - reveil.t0
  // 1. l'ATTENTION : la visée d'abord ; sinon le mécanisme notable le plus
  // proche — chaudière, cible laser, cachette encore voilée — puis le sas
  let tx = 0
  let ty = 0
  let vise = false
  if (ag && ag.cherche) {
    // il cherche ses fragments : le regard balaie autour de ce qu'il reste
    // de lui (les gouttes marquées du corps), par petits sauts
    let sx = 0
    let sy = 0
    let n = 0
    for (let i = 0; i < sim.count; i++) {
      if (sim.duCorps[i] === 0) continue
      sx += sim.posX[i]
      sy += sim.posY[i]
      n++
    }
    const pas = Math.floor((elapsed - presence.agonieT0) / 0.22)
    const ang = pas * 2.4
    tx = (n > 0 ? sx / n : cx) + Math.cos(ang) * 90
    ty = (n > 0 ? sy / n : cy) + Math.sin(ang) * 90
    vise = true
  } else if (reveil.actif) {
    // le RÉVEIL : le regard visite un coin de la salle, puis glisse au sas
    if (tReveil < reveil.bascule) {
      tx = reveil.balayageX
      ty = reveil.balayageY
    } else {
      tx = exitMouth.x
      ty = exitMouth.y
    }
    vise = true
  } else if (
    !sim.dispersed &&
    (now - regardEtat.tClic < 0.3 || (!input.aimActive && now - regardEtat.tLache < 0.4))
  ) {
    // LA PERTE (A1) : à l'amorce du jet, un regard bref vers ce qu'il
    // éjecte ; au relâcher, il suit un instant les gouttes parties. Le
    // même scénario à la souris et à la manette.
    tx = regardEtat.aimX
    ty = regardEtat.aimY
    vise = true
  } else if (!sim.dispersed && (input.aimActive || stickVise())) {
    // L'INTENTION : là où il VA — la vitesse du corps, ou l'opposé du jet
    // à l'arrêt ; au stick seul, la direction du stick (axe Y du stick vers
    // le bas, monde vers le haut). À la souris comme à la manette, il
    // regarde devant lui, plus derrière.
    const m =
      stickVise() && !input.aimActive
        ? { dx: manette.dirX, dy: -manette.dirY }
        : directionDeMarche(sim.stats.velX, sim.stats.velY, cx, cy, aimX, aimY)
    if (m) {
      // LE DANGER GAGNE (B1) : si la marche mène vers une chaudière, une
      // plaque froide ou une éponge, c'est LUI qu'il fixe — il a peur, et
      // il y va quand même
      const danger = dangerDevant(cx, cy, m.dx, m.dy, pointsDanger(), sim.stats.rmsRadius + 300)
      regardEtat.danger = danger !== null
      if (danger) {
        tx = danger.x
        ty = danger.y
      } else {
        tx = cx + m.dx * 400
        ty = cy + m.dy * 400
      }
      vise = true
    }
  } else if (!sim.dispersed && noyau.presence > 0.3) {
    // LE NOYAU : il regarde l'endroit où il va se ramasser
    tx = noyau.x
    ty = noyau.y
    vise = true
  } else if (!sim.dispersed && presence.caresse > 0.3 && !input.aimActive) {
    // LA CARESSE : le regard vient sous le doigt et y reste
    tx = presence.caresseX
    ty = presence.caresseY
    vise = true
  } else if (
    !sim.dispersed &&
    now - input.sourisAt < 1.5 &&
    input.lastPointerAt >= manette.lastActivity
  ) {
    // LE COUP D'ŒIL : une souris qui bouge, il la remarque ; arrêtée, il
    // décroche au bout d'une seconde et demie et retourne à ses affaires
    // (mécanismes, sas, vignettes d'idle) — la reconnaissance, pas la garde
    tx = aimX
    ty = aimY
    vise = true
  } else if (idle.type === 'sas') {
    // la vignette d'idle : il pense au sas — le regard y glisse
    tx = exitMouth.x
    ty = exitMouth.y
    vise = true
  } else if (idle.type === 'tentacule' || idle.type === 'tapote') {
    // il regarde ce qu'il touche : le point de paroi de son propre geste
    tx = idle.murX
    ty = idle.murY
    vise = true
  } else if (!sim.dispersed) {
    let best = Infinity
    const regarde = (x: number, y: number, portee: number): void => {
      const d = Math.hypot(x - cx, y - cy)
      if (d < portee && d < best) {
        best = d
        tx = x
        ty = y
        vise = true
      }
    }
    for (const b of level.boxes) {
      if (b.material === MAT_CHAUD)
        regarde((b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2, 420)
    }
    for (const t of level.cibles ?? []) regarde(t.x, t.y, 500)
    const caches = level.caches ?? []
    for (let i = 0; i < caches.length; i++) {
      if ((cachesLevee[i] ?? Infinity) === Infinity) {
        const c = caches[i]
        regarde((c.minX + c.maxX) / 2, (c.minY + c.maxY) / 2, 420)
      }
    }
    regarde(exitMouth.x, exitMouth.y, 1100)
  }
  // endormi, rien ne l'appelle : le regard s'immobilise presque
  if (presence.sommeil > 0.5) vise = false
  // le noyau vit DANS le corps : à mi-chemin du bord, du côté regardé —
  // la VIVACITÉ (curseur) règle la vitesse du glissement
  const k = 1 - Math.exp(-4.5 * oeilRegl.vivacite * dtReal)
  if (vise) {
    // EN SACCADES : le regard se pose sur un point du monde et n'en bouge
    // que si la cible s'est déplacée assez, ou après une fixation — et
    // alors il SAUTE (~60 ms). La poursuite lisse d'avant lisait comme un
    // réticule ; le saut, comme un œil.
    saccade(regardEtat.sacc, tx, ty, now)
    const sx = regardEtat.sacc.x
    const sy = regardEtat.sacc.y
    const d = Math.hypot(sx - cx, sy - cy) || 1
    const portee = Math.min(d, sim.stats.rmsRadius * 0.55)
    const kSaut = 1 - Math.exp(-14 * oeilRegl.vivacite * dtReal)
    presence.x += (cx + ((sx - cx) / d) * portee - presence.x) * kSaut
    presence.y += (cy + ((sy - cy) / d) * portee - presence.y) * kSaut
  } else {
    // l'ERRANCE (curseur) : rien ne l'appelle — au lieu de rentrer se
    // poser au centre, le regard vagabonde lentement dans le corps
    const port =
      sim.stats.rmsRadius *
      0.3 *
      Math.min(1.6, oeilRegl.errance) *
      (1 - 0.85 * presence.sommeil)
    const tw = elapsed * 0.33
    const wx = Math.sin(tw + 1.7) * 0.7 + Math.sin(tw * 2.3) * 0.3
    const wy = Math.cos(tw * 0.83) * 0.7 + Math.sin(tw * 1.9 + 4.2) * 0.3
    presence.x += (cx + wx * port - presence.x) * k
    presence.y += (cy + wy * port - presence.y) * k
  }
  // sans cible, l'œil ne s'éteint plus tout à fait : l'errance se VOIT
  // (elle garde une demi-présence — 0 sur le curseur la rend invisible)
  const intCible =
    (ag ? ag.int : vise ? 1 : Math.min(0.65, 0.65 * oeilRegl.errance)) *
    (1 - 0.85 * presence.sommeil)
  presence.int += (intCible - presence.int) * k
  // LA PAUPIÈRE (game/paupiere.ts) : le stress rapproche les clignements
  // et resserre la lueur ; le clignement est un dixième de seconde, à
  // intervalle tiré au sort ; l'agonie impose son dernier clignement lent
  const stressCible = sim.dispersed ? 0 : peril ? 1 : regardEtat.danger ? 0.6 : 0
  presence.stress += (stressCible - presence.stress) * (1 - Math.exp(-3 * dtReal))
  if (ag) {
    presence.cligne = ag.cligne
  } else {
    if (elapsed >= presence.tCligne) {
      presence.cligneT0 = elapsed
      presence.tCligne = elapsed + intervalleClignement(presence.stress)
    }
    presence.cligne = clignement(elapsed - presence.cligneT0)
  }
  // 2. la RESPIRATION : le rythme raconte l'état intérieur
  // l'idle approfondit le souffle ; l'ÉTIREMENT est une grande inspiration ;
  // le SOMMEIL est ample et lent
  const dort = presence.sommeil > 0.5
  const caresse = presence.caresse > 0.5
  const ampCible = reveil.actif
    ? 0.03 // la grande inspiration du réveil
    : dort
      ? 0.03
      : caresse
        ? 0.01 // sous la caresse, le souffle s'apaise
        : input.aimActive
      ? 0.004
      : peril
        ? 0.022
        : idle.type === 'etire'
          ? 0.034
          : idle.t > 4
            ? 0.017
            : 0.013
  const vitCible = reveil.actif
    ? 1.0
    : dort
      ? 0.6
      : caresse
        ? 1.2
        : peril
      ? 4.8
      : idle.type === 'etire'
        ? 0.9
        : idle.t > 4
          ? 1.35
          : 1.7
  presence.amp += (ampCible - presence.amp) * k
  presence.vit += (vitCible - presence.vit) * k
  // l'ONDULATION de l'abandon : un court répit et le contour se met à
  // onduler franchement (le shader la dessine) — un geste, et elle s'efface
  const ondCible = idle.t > 1.5 && !dort ? 1 : 0
  presence.ondule +=
    (ondCible - presence.ondule) * (1 - Math.exp(-2.0 * dtReal))
  // 3. le FRISSON : armé hors du froid, déclenché quand il saisit
  if (sim.froidFrac < 0.05) presence.armeFrisson = true
  if (presence.armeFrisson && sim.froidFrac >= 0.18) {
    presence.armeFrisson = false
    presence.t0Frisson = elapsed
  }
  // le frisson de RÉVEIL, à son instant tiré au sort
  if (
    reveil.actif &&
    !reveil.frissonFait &&
    reveil.frissonT >= 0 &&
    tReveil >= reveil.frissonT
  ) {
    reveil.frissonFait = true
    presence.t0Frisson = elapsed
  }
  const dtF = elapsed - presence.t0Frisson
  presence.frisson = dtF >= 0 && dtF < 1 ? Math.exp(-dtF * 3.4) : 0
}

// ---- HUD : les instruments emportés, et la bonbonne qui se VERSE ----
const hudInstrChip = document.getElementById(
  'hud-instr-chip',
) as HTMLButtonElement
const hudInstr = document.getElementById('hud-instr') as HTMLElement
const instrPanel = document.getElementById('instr-panel') as HTMLDivElement
/** La pastille montre les icônes emportées ; le panneau donne le détail. */
function majInstrumentsUI(): void {
  if (!hudInstrChip) return
  const defs = run.instruments
    .map((id) => carteDef(id))
    .filter((d): d is NonNullable<typeof d> => d !== null)
  // les cartes que LA SALLE impose (et que le joueur n'a pas déjà) : elles
  // jouent, elles se voient — marquées, car elles partent avec la salle
  const imposees = cartesDuTableau
    .filter((id) => !run.instruments.includes(id))
    .map((id) => carteDef(id))
    .filter((d): d is NonNullable<typeof d> => d !== null)
  // les cases rendues de la planche des instruments (une carte perso garde
  // son émoji : iconeInstrumentHTML le rend)
  hudInstr.innerHTML =
    defs.length + imposees.length > 0 ? [...defs, ...imposees].map((d) => iconeInstrumentHTML(d)).join('') : '—'
  if (instrPanel) {
    const ligne = (d: InstrumentDef, note = ''): string =>
      `<div class="ip-row"><span class="ip-ico">${iconeInstrumentHTML(d)}</span><div><b>${d.nom}</b>${note}<small>${d.desc}</small></div></div>`
    instrPanel.innerHTML =
      `<h4>INSTRUMENTS EMBARQUÉS</h4>` +
      (defs.length === 0 && imposees.length === 0
        ? `<p class="ip-vide">Aucun pour l'instant — les paliers de maîtrise (XP) ouvrent les tirages.</p>`
        : defs.map((d) => ligne(d)).join('') +
          imposees.map((d) => ligne(d, ` <em>· imposée par la salle</em>`)).join('')) +
      `<p class="ip-note">valables jusqu'à la fin de la run${imposees.length > 0 ? ' — les imposées, le temps de la salle' : ''}</p>`
  }
}
hudInstrChip?.addEventListener('click', () => {
  if (instrPanel) instrPanel.hidden = !instrPanel.hidden
})
instrPanel?.addEventListener('click', () => {
  instrPanel.hidden = true
})

/** VERSER LA BONBONNE : la réserve se reverse dans le corps, en jeu — même
 * non pleine. Le corps se regonfle d'un coup jusqu'à son volume de
 * départ ; ce que la réserve tient en plus y reste. L'état
 * liquide est requis (la glace n'absorbe pas, le nuage disperserait). */
function verserBonbonne(
  o: { dose?: number; discret?: boolean } = {},
): string {
  // AU HUB, la réserve est INFINIE et le versement y est admis : on ne
  // s'assèche pas chez soi, et perdre un corps en allant parler au marchand
  // n'a aucun intérêt de jeu. Ailleurs, le contexte refuse comme avant.
  const illimitee = bonbonneIllimitee(auHub)
  if ((auHub && !illimitee) || testLevel || miseEnBonbonne || sim.dispersed)
    return 'contexte'
  if (input.paused || run.ended || run.exitTimer > 0) return 'pause'
  if (input.freezeIntent || input.gasIntent) return 'etat'
  // LE CREUX SE COMPTE COMME LA JAUGE LE MONTRE : halo compris. On lisait
  // `playerCount`, qui ignore les gouttes du halo — or elles REVIENNENT, et
  // la règle qui décide s'il faut verser, elle, lit `liters()` (halo
  // compris). Les deux ne parlaient donc pas de la même chose, et l'écart
  // se versait en trop.
  const manque = Math.max(0, volumeDepart() - sim.aliveCount())
  // LA DOSE borne le versement AUTOMATIQUE ; le geste, lui, remplit d'un
  // trait — c'est une décision du joueur, elle a le droit d'être franche.
  const plafond =
    o.dose === undefined ? manque : Math.max(0, Math.floor(o.dose))
  // LE CORPS REVIENT À SON VOLUME DE DÉPART, pas au-delà : le surplus
  // RESTE EN RÉSERVE (décision du concepteur, 28/11). Tout verser portait
  // un corps de 4,5 L à 12,5 L, et le recul se divise par le volume.
  const nParts = Math.min(
    manque,
    plafond,
    illimitee
      ? Number.POSITIVE_INFINITY
      : Math.floor(run.bonbonneLiters / params.litersPerParticle + 1e-6),
  )
  if (nParts < 1) return 'rien'
  // le versement s'installe dans les CREUX autour du corps (jamais sur les
  // particules en place) : poser au centroïde faisait exploser la densité —
  // la bonbonne ne se débite que de ce qui a réellement trouvé sa place
  const poses = sim.verserAuCorps(
    sim.stats.centroidX,
    sim.stats.centroidY,
    nParts,
    KIND_PLAYER,
  )
  if (poses < 1) return 'rien'
  bbDernierVerseL = poses * params.litersPerParticle
  // une réserve infinie ne se débite pas — sinon la jauge du hub tomberait
  // à zéro en montrant « ∞ »
  if (!illimitee)
    run.bonbonneLiters = Math.max(
      0,
      run.bonbonneLiters - poses * params.litersPerParticle,
    )
  sim.relabel()
  // LE VERSEMENT AUTOMATIQUE EST MUET. Il passe désormais souvent (une dose
  // par repos, au lieu d'un renflouement rare), et le sting de collecte
  // crépiterait — c'est exactement ce que REPOS_VERSEMENT_S existait pour
  // empêcher. Le son et l'ouverture du verre restent au GESTE : ils
  // récompensent une décision, pas un entretien.
  if (!o.discret) {
    bande.ponctuation('sting-collecte', 0.5)
    bonbonneEl.classList.add('ouvert')
    window.setTimeout(() => bonbonneEl.classList.remove('ouvert'), 600)
  }
  return 'ok'
}
/** LE GESTE COMPLET : verser, et DIRE ce qui s'est passé — au toucher, à la
 *  touche V ou à la croix HAUT de la manette. Sans un mot, un refus (corps
 *  plein, état glace, réserve vide) passait pour un bouton mort. */
/** Ce bouton-ci vient-il d'être pressé POUR CETTE MANŒUVRE ? La table des
 *  commandes donne l'index (redéfini ou d'origine) ; sans bouton assigné,
 *  la manœuvre n'a pas de geste manette et la réponse est non. */
function manetteFait(id: string): boolean {
  const b = boutonDe(id)
  return b !== null && manette.edge(b)
}

/** L'ÉTAT QUE LA RÈGLE LIT (game/bonbonne.ts), relevé sur le jeu. « Actif »
 *  = une salle de run se joue là, maintenant : partout ailleurs, ni invite
 *  ni secours — et quand le SAS BOIT, le volume fond parce qu'il est
 *  collecté ; y verser la réserve serait la livrer sans l'avoir décidée. */
function etatDescente(): EtatDescente {
  return {
    actif:
      !auHub &&
      !testLevel &&
      !miseEnBonbonne &&
      !sim.dispersed &&
      !input.paused &&
      !run.ended &&
      run.exitTimer <= 0 &&
      !endgame.spent &&
      !endgame.enCollecte &&
      !vide.prise,
    litres: sim.liters(),
    litresPleins: volumeDepart() * params.litersPerParticle,
    reserveL: run.bonbonneLiters,
    litreParticule: params.litersPerParticle,
    alerteL: params.lastCallLiters,
    critiqueL: params.criticalVolumeLiters,
    liquide: !input.freezeIntent && !input.gasIntent,
    // la SOUPAPE DE SECOURS, achat durable du marchand (game/marchand.ts)
    secoursAcquis: records.aAmelioration('secours'),
  }
}
/** LE GESTE, NOMMÉ PAR CE QUE LE JOUEUR A EN MAIN : la touche (redéfinie ou
 *  d'origine), le bouton de la manette si c'est elle qui a parlé en dernier,
 *  le doigt au tactile. Une invite qui dit « V » à qui tient une manette
 *  n'invite personne. Vide quand la manœuvre n'a pas de commande. */
function gesteVerser(): string {
  if (manette.lastActivity > input.lastPointerAt) {
    const b = boutonDe('verser')
    if (b !== null) return nomBouton(b)
  }
  if (obTactile()) return 'TOUCHER'
  const t = toucheDe('verser')
  return t ? nomTouche(t) : ''
}
function verseEtDis(): void {
  const r = verserBonbonne()
  if (r === 'ok') bbGesteConnu = true
  bbMot(
    r === 'ok'
      ? `bonbonne versée · +${bbDernierVerseL.toFixed(2)} L`
      : r === 'rien'
        ? run.bonbonneLiters < params.litersPerParticle
          ? 'bonbonne vide'
          : 'le corps est déjà plein'
        : r === 'etat'
          ? 'seulement en LIQUIDE'
          : r === 'pause'
            ? 'pas maintenant'
            : 'pas ici',
    r === 'ok',
  )
}
let bbMotTimer = 0
/** Le mot sous la fiole : deux secondes (ou la durée dite), puis il s'efface. */
function bbMot(texte: string, bon: boolean, dureeMs = 2200): void {
  const e = document.getElementById('bb-mot')
  if (!e) return
  e.textContent = texte
  e.classList.toggle('bb-non', !bon)
  e.classList.add('visible')
  window.clearTimeout(bbMotTimer)
  bbMotTimer = window.setTimeout(() => e.classList.remove('visible'), dureeMs)
}
// le toucher sur la fiole : le même geste — et il ne file JAMAIS au jeu
// derrière (un clic à côté coûtait une goutte : la cible s'est élargie)
bonbonneEl?.addEventListener('pointerdown', (e) => e.stopPropagation())
bonbonneEl?.addEventListener('click', (e) => {
  e.stopPropagation()
  verseEtDis()
})
input.onVerser = verseEtDis
// LA BANNIÈRE D'ALARME PORTE LE GESTE quand la bonbonne peut répondre
// (classe « action », posée à l'affichage) : la toucher verse. Hors de ce
// cas elle reste transparente aux pointeurs, comme avant — ces écouteurs ne
// reçoivent alors rien.
hudDanger.addEventListener('pointerdown', (e) => e.stopPropagation())
hudDanger.addEventListener('click', (e) => {
  e.stopPropagation()
  if (hudDanger.classList.contains('action')) verseEtDis()
})
// LES MANŒUVRES D'ÉCRAN : la table des commandes les nomme, le jeu les
// exécute — c'est le même chemin pour la touche d'origine et pour celle
// que le joueur a redéfinie.
// ---- L'ÉCRAN DES COMMANDES : redéfinir touches et boutons ---------------
// Une ligne par manœuvre, deux cases : la touche et le bouton. On clique la
// case, l'écran ÉCOUTE (le clavier en capture, la manette au sondage), et le
// premier appui devient la commande. ÉCHAP annule, ⌫ efface. La commande est
// exclusive : si elle servait ailleurs, elle y est libérée — et l'écran le
// dit, pour qu'on ne cherche pas ensuite pourquoi un geste a disparu.
const touchesEl = el('touches')
const touchesListe = el('touches-liste')
const touchesAide = el('touches-aide')
const touchesSouris = el('touches-souris') as HTMLInputElement
const AIDE_TOUCHES =
  'Cliquez une case, puis appuyez sur la touche ou le bouton voulu. ÉCHAP annule ; ⌫ efface la commande.'
let ecouteCase: { id: string; quoi: 'clavier' | 'manette' } | null = null

function litTouches(): void {
  touchesSouris.checked = sourisInverse()
  let html = ''
  for (const sec of sectionsCommandes()) {
    html += `<div class="tch-sec">${sec.titre}</div>`
    html +=
      '<div class="tch-tete"><span>manœuvre</span><span>clavier</span><span>manette</span></div>'
    for (const m of sec.manoeuvres) {
      const t = nomTouche(toucheDe(m.id))
      const b = nomBouton(boutonDe(m.id))
      const chg = commandeRedefinie(m.id) ? ' tch-change' : ''
      const fixe = m.fixe
        ? ' disabled title="commande fixe : elle ouvre et ferme les écrans"'
        : ''
      html +=
        `<div class="tch-ligne"><div class="tch-nom">${m.nom}<small>${m.aide}</small></div>` +
        `<button type="button" class="tch-case${chg}" data-tch="${m.id}" data-quoi="clavier"${fixe}>${t}</button>` +
        `<button type="button" class="tch-case${chg}" data-tch="${m.id}" data-quoi="manette"${fixe}>${b}</button></div>`
    }
  }
  touchesListe.innerHTML = html
  for (const b of Array.from(
    touchesListe.querySelectorAll<HTMLButtonElement>('.tch-case'),
  )) {
    b.addEventListener('click', () => {
      if (b.disabled) return
      ecouteCase = {
        id: b.dataset.tch ?? '',
        quoi: (b.dataset.quoi as 'clavier' | 'manette') ?? 'clavier',
      }
      for (const x of Array.from(touchesListe.querySelectorAll('.tch-case')))
        x.classList.remove('tch-ecoute')
      b.classList.add('tch-ecoute')
      b.textContent = ecouteCase.quoi === 'clavier' ? 'appuyez…' : 'un bouton…'
      if (ecouteCase.quoi === 'manette') armeSondeManette()
      else arreteSondeManette()
      touchesAide.textContent =
        ecouteCase.quoi === 'clavier'
          ? 'Appuyez sur la touche voulue (ÉCHAP annule, ⌫ efface).'
          : 'Appuyez sur le bouton de la manette (ÉCHAP annule, ⌫ efface).'
    })
  }
}

// L'ÉCOUTE D'UN BOUTON a son propre sondage (16 ms) : quand un panneau est
// ouvert, la boucle d'images du jeu se met en veille — attendre une image
// pour lire la manette, c'est attendre indéfiniment.
let sondeEcoute = 0
let etatBoutons: boolean[] = []
function armeSondeManette(): void {
  arreteSondeManette()
  etatBoutons = []
  sondeEcoute = window.setInterval(() => {
    if (!ecouteCase || ecouteCase.quoi !== 'manette' || touchesEl.hidden) return
    const pads = navigator.getGamepads?.() ?? []
    const gp = [...pads].find((g) => g?.connected)
    if (!gp) return
    for (let i = 0; i < gp.buttons.length && i < 16; i++) {
      const b = gp.buttons[i]
      const p = !!b && (b.pressed || b.value > 0.5)
      if (p && !etatBoutons[i]) {
        etatBoutons[i] = p
        poseCommande(i)
        return
      }
      etatBoutons[i] = p
    }
  }, 16)
}
function arreteSondeManette(): void {
  if (sondeEcoute) window.clearInterval(sondeEcoute)
  sondeEcoute = 0
}

/** Termine l'écoute : pose la commande (ou l'annule) et redessine. */
function poseCommande(valeur: string | number | null, annule = false): void {
  const c = ecouteCase
  ecouteCase = null
  arreteSondeManette()
  if (!c) return
  if (!annule) {
    const libere = redefinisCommande(c.id, c.quoi, valeur)
    touchesAide.textContent = libere
      ? `Commande posée — elle a été libérée de « ${MANOEUVRES.find((m) => m.id === libere)?.nom ?? libere} ».`
      : 'Commande posée.'
  } else {
    touchesAide.textContent = AIDE_TOUCHES
  }
  litTouches()
}

// le CLAVIER de l'écoute : en capture, avant tout le reste du jeu
window.addEventListener(
  'keydown',
  (e) => {
    if (!ecouteCase || touchesEl.hidden) return
    e.preventDefault()
    e.stopPropagation()
    if (e.key === 'Escape') return poseCommande(null, true)
    if (e.key === 'Backspace' || e.key === 'Delete') return poseCommande(null)
    if (ecouteCase.quoi === 'clavier') poseCommande(e.key)
  },
  true,
)
;(
  window as unknown as {
    __commandes: {
      touche: (id: string) => string | null
      bouton: (id: string) => number | null
      action: (t: string) => string | null
      redefinis: typeof redefinisCommande
      reinitialise: typeof reinitialiseCommandes
    }
  }
).__commandes = {
  touche: toucheDe,
  bouton: boutonDe,
  action: actionDeTouche,
  redefinis: redefinisCommande,
  reinitialise: reinitialiseCommandes,
}

el('params-touches')?.addEventListener('click', () => {
  touchesEl.hidden = false
  touchesAide.textContent = AIDE_TOUCHES
  litTouches()
})
el('touches-fermer')?.addEventListener('click', () => {
  ecouteCase = null
  arreteSondeManette()
  touchesEl.hidden = true
})
touchesEl.addEventListener('pointerdown', (e) => {
  if (e.target === touchesEl) {
    ecouteCase = null
    touchesEl.hidden = true
  }
})
touchesSouris.addEventListener('change', () => {
  poseSourisInverse(touchesSouris.checked)
  touchesAide.textContent = touchesSouris.checked
    ? 'Souris inversée : le clic DROIT éjecte, le GAUCHE attrape la caméra.'
    : 'Souris standard : le clic GAUCHE éjecte, le DROIT attrape la caméra.'
})
el('touches-defaut')?.addEventListener('click', () => {
  reinitialiseCommandes()
  touchesSouris.checked = false
  touchesAide.textContent = 'Toutes les commandes sont revenues à l’origine.'
  litTouches()
})

input.onCommande = (id: string): boolean => {
  if (id === 'legende') toggleLegend()
  else if (id === 'etats') toggleStates()
  else if (id === 'dossier') ouvreDossier(!dossierOuvert)
  else if (id === 'carte') ouvreStation(!!stationEl?.hidden)
  else if (id === 'recadrer') camera.resetAutoZoom()
  else if (id === 'prevision') lancePrevisionExacte()
  else if (id === 'conclure') return conclureSalle()
  else return false
  return true
}
// Sonde de test : verser depuis la console (comme __sim, __run)
;(window as unknown as { __verser: () => string }).__verser = verserBonbonne
/** La cérémonie avec un surplus factice — la sonde __bonbonne et le
 * PUPITRE D'ESSAIS passent tous deux par ici. */
// VALIDER LA SALLE EN COURS (outil de conception). Rien n'est simulé : on
// déclare le sas franchi, et c'est le VRAI chemin de fin de salle qui se
// déroule — surplus réellement compté, records consignés, condensat versé,
// rang de la descente creusé, cérémonie ouverte. Une cérémonie simulée
// (boutons voisins) ne fait rien de tout cela : elle ne sert qu'à regarder
// l'écran couler.
let forceSas = false
function valideSalleCourante(): string {
  if (!hasPlayed) return 'menu'
  if (salleHub()) return 'hub'
  if (miseEnBonbonne || run.ended) return 'deja'
  if (sim.dispersed) return 'disperse'
  forceSas = true
  return 'ok'
}

// VALIDER LE MODULE EN COURS (outil de conception). Traverser un module
// salle par salle, c'est six fois « Valider », six cérémonies, six choix de
// porte — pour qui veut seulement voir le module SUIVANT, ou la carte. Ici
// les salles restantes sont comptées franchies (sauteAuDernierRang), puis
// la salle en cours se conclut exactement comme « Valider la salle en
// cours » : vraie cérémonie, et le module épuisé ouvre son bilan puis la
// carte. Rien de plus ne se gagne : les salles sautées ne livrent ni
// condensat, ni mémoire, ni orbe de cache — un outil ne crédite pas ce
// qu'on n'a pas joué.
function valideModuleCourant(): { r: string; sautees: number } {
  if (!hasPlayed) return { r: 'menu', sautees: 0 }
  if (salleHub()) return { r: 'hub', sautees: 0 }
  // un essai de tableau (éditeur, mini-jeu seul) n'est dans aucun module
  if (testLevel) return { r: 'essai', sautees: 0 }
  const m = moduleEnCours()
  if (!m || m.niveaux <= 0) return { r: 'hors-module', sautees: 0 }
  // L'ÉCONOMAT DE MI-DESCENTE (module non tissé) est une annexe : sa
  // sortie ne franchit aucune salle, le module ne s'épuiserait pas — et la
  // salle choisie, qui l'attend, se jouerait au rang d'après la fin
  if (estEconomat(level) && !carteRun.tissage) return { r: 'economat', sautees: 0 }
  const r = valideSalleCourante()
  if (r !== 'ok') return { r, sautees: 0 }
  // le sas n'est franchi qu'à l'image suivante : le rang se pose AVANT,
  // et c'est franchitSalle, sur le vrai chemin, qui épuise le module
  const saut = sauteAuDernierRang(carte, carteRun)
  carteRun = saut.etat
  voieRang += saut.sautees // la descente se creuse d'autant
  return { r: 'ok', sautees: saut.sautees }
}

// PASSER LE HUB (outil de conception). Le hub est un tableau comme un
// autre pour le concepteur — sauf qu'il faut le TRAVERSER À LA NAGE
// jusqu'au bon sas, et que le sas n'est pas un détail de trajet : c'est
// lui qui décide du mode de descente (l'expédition écrite par le sas
// principal, LA VOIE par le givre, LA DESCENTE DU JOUR par la vapeur).
// Comme pour la salle, rien n'est simulé : on lève un drapeau, et c'est
// le VRAI chemin de sortie qui se déroule à l'image suivante — même
// cinématique, même son, même reprise de sauvegarde.
// Le type porte les trois portes ; seul le sas principal est câblé au
// panneau pour l'instant (les deux gardées coûteront un bouton chacune).
let forceSortieHub: 'principal' | 'givre' | 'vapeur' | null = null
function passeLeHub(sortie: 'principal' | 'givre' | 'vapeur'): string {
  if (!hasPlayed) return 'menu'
  if (!salleHub()) return 'dehors'
  if (sim.dispersed) return 'disperse'
  forceSortieHub = sortie
  return 'ok'
}

// Arme l'Économat pour la prochaine salle. Rien n'est déplacé tout de
// suite : c'est la traversée suivante qui l'intercale, comme le ferait la
// mi-descente — le chemin est le vrai, seul le déclenchement est forcé.
function appelleEconomat(): string {
  if (testLevel) return 'essai'
  if (estEconomat(level)) return 'dedans'
  economatForce = true
  return auHub ? 'hub' : 'ok'
}

function simuleBonbonne(surplus = 2): void {
  montreMiseEnBonbonne({
    surplus,
    prime: 0,
    pct: Math.min(1, surplus / 4),
    temps: 61.2,
    newVolume: false,
    newChrono: false,
    recVol: '',
    recChr: '',
    note: 0,
    // ni jugé : la cérémonie simulée n'a pas de salle derrière elle
    codeAvis: null,
    // rien n'est crédité par une cérémonie simulée : les tuiles montrent ce
    // que la salle AURAIT rendu, sur la bourse et les registres tels quels
    gains: gainsDeSalle({
      condensat: condensatDuSas({ surplusL: surplus, rendement: 1, primeDouble: false, pastillesCl: 0 }),
      bourseCl: condensat,
      memoire: 5,
      memoireDetail: 'traversée +5',
      memoireSolde: records.memoire(),
      tirageGaranti: false,
      orbe: null,
    }),
  })
}
// Sonde de test : la cérémonie depuis la console — __bonbonne(2.5) ouvre la
// mise en bonbonne avec un surplus factice, pour regarder la jauge couler
;(window as unknown as { __bonbonne: (surplus?: number) => void }).__bonbonne =
  simuleBonbonne

// ---- LE PUPITRE D'ESSAIS : les événements du jeu, simulés au doigt ----
// La console navigateur n'existe ni sur Steam Deck ni sur mobile : le
/** Le réglage système « moins d'animations » : la mise en scène du tirage
 * se saute, le jeu reste jouable au même rythme. */
function sansAnimation(): boolean {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

// ---- LA CARTE DE RÉCOMPENSE : un seul dessin, trois emplois ----
// L'atelier (vignette), le tirage de fin de salle (draft) et l'aperçu
// vivant de la forge passent tous par `carteHTML`. Ce que le concepteur
// fabrique a donc EXACTEMENT les mots, l'icône et les effets de ce que le
// joueur tire — c'est ce qui fait de l'atelier autre chose qu'une maquette.
// Le tirage en montre AUTANT, dans son propre dessin (une carte plus
// grande, index.html, « LE TIRAGE ») : la phrase y est revenue le 21/11.
// L'infobulle, que toutes les variantes portent, garde le texte complet.
// Contenu en phrasing pur (span/b/em/i) : la carte du tirage est un
// <button>, qui n'admet ni <p> ni <ul>.

const FAMILLE_TEINTE: Record<string, string> = {
  corps: '#63b7e6',
  etats: '#f2c98e',
  collecte: '#6dffb8',
  protocole: '#c99aff',
}
const CALIBRE_MOT: Record<string, string> = {
  commun: 'Commun',
  notable: 'Notable',
  majeur: 'Majeur',
}
// les noms de famille en court : sur une carte, « Le corps et sa matière »
// mange la ligne et répète le titre de la rangée
const FAMILLE_COURT: Record<string, string> = {
  corps: 'Corps',
  etats: 'États',
  collecte: 'Collecte',
  protocole: 'Protocole',
}

/** La valeur d'un effet, en clair : « +40 % », « −20 % », « +1 ». Jamais
 * « ×0,8 » — un joueur ne lit pas un facteur. */
function valeurEffetLisible(e: { levier: string; valeur: number }): string {
  const l = levierDef(e.levier)
  if (!l) return ''
  if (l.mode === 'add') {
    // un levier additif dont le PAS est sous l'unité compte en points de
    // rendement, pas en unités : « +0,35 » ne veut rien dire, « +35 pts » si
    const v = l.pas < 1 ? Math.round(e.valeur * 100) : e.valeur
    const unite = l.pas < 1 ? ' pts' : ''
    return `${v > 0 ? '+' : '−'}${Math.abs(v)}${unite}`
  }
  const pct = Math.round((e.valeur - 1) * 100)
  return `${pct > 0 ? '+' : '−'}${Math.abs(pct)} %`
}

/** LA PONCTUATION HAUTE NE PASSE PAS SEULE À LA LIGNE. Écrite sur la carte
 * du tirage, en lignes équilibrées, la phrase « Le sas aspire de moitié plus
 * loin : les traînardes rentrent seules. » se coupait AVANT son deux-points,
 * qui ouvrait la ligne suivante (capture du 21/11). L'espace qui précède
 * « : ; ! ? » » et celle qui suit « « » deviennent insécables — à
 * l'affichage seulement : les textes du catalogue ne changent pas. */
function sansPonctuationOrpheline(t: string): string {
  return t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
}

interface CarteOpts {
  variante: 'vignette' | 'draft' | 'apercu'
  /** Déjà embarquée dans la run en cours. */
  tenue?: boolean
  /** Prix en condensat (tirage) : 0 = offerte, undefined = pas de prix. */
  prix?: number
  /** HTML des boutons d'action, glissé dans le pied (atelier). */
  actions?: string
  /** Rendu en <button> (tirage) plutôt qu'en <div>. */
  bouton?: boolean
  /** Attributs supplémentaires sur l'élément racine. */
  attrs?: string
}

/** Le dessin complet d'une carte, prêt à coller dans un innerHTML. */
function carteHTML(d: InstrumentDef, o: CarteOpts): string {
  const fams = famillesInstrument(d)
  const t1 = FAMILLE_TEINTE[fams[0] ?? 'corps'] ?? '#63b7e6'
  const t2 = FAMILLE_TEINTE[fams[1] ?? fams[0] ?? 'corps'] ?? t1
  const cal = calibreInstrument(d)
  const ctr = aContrepartie(d)
  const rang =
    `${CALIBRE_MOT[cal]} · ` +
    fams.map((f) => FAMILLE_COURT[f] ?? f).join(' + ')
  const effets = d.effets
    .map((e) => {
      const l = levierDef(e.levier)
      if (!l) return ''
      const prix = sensEffet(e) < 0
      return (
        `<span class="eff${prix ? ' eff-prix' : ''}">` +
        `<i>${htmlSafe(l.nom)}</i><em>${valeurEffetLisible(e)}</em>` +
        `<span class="eff-jauge" style="--f:${forceEffet(e).toFixed(2)}"></span>` +
        `</span>`
      )
    })
    .join('')
  const pied: string[] = []
  if (o.tenue) pied.push('<i class="crt-tenue">EN POCHE</i>')
  if (d.perso) pied.push('<i class="crt-perso">ATELIER</i>')
  if (o.prix !== undefined)
    pied.push(
      o.prix > 0
        ? `<em class="crt-prix">${o.prix} cL</em>`
        : `<em class="crt-prix crt-offert">offert</em>`,
    )
  if (o.actions) pied.push(`<span class="crt-actions">${o.actions}</span>`)
  const cls =
    `crt crt-${o.variante} cal-${cal}` +
    (ctr ? ' a-contrepartie' : '') +
    (d.perso ? ' crt-perso-c' : '')
  const balise = o.bouton ? 'button' : 'div'
  const phrase = descriptionInstrument(d)
  // LE TIRAGE DIT CE QUE LA CARTE FAIT. Il a été une cartouche (13/11) :
  // l'icône, le nom, les leviers, le prix — la phrase passée dans
  // l'infobulle, que ni le doigt ni la manette n'ouvrent : on choisissait
  // sur « Seuil de dispersion −20 % » sans savoir ce que ça change. « Plus
  // de détails sur ce que ça fait, mais de belle manière, sans que ça fasse
  // lourd » (le concepteur, 21/11) : la phrase revient, sur une carte plus
  // grande. Sa ligne de rang dit la FAMILLE (c'est elle qui teinte le
  // filet) et ne dit le calibre que s'il sort de l'ordinaire : « Commun »,
  // écrit sur quatre cartes sur cinq, n'apprenait rien.
  const sousTitre =
    o.variante === 'draft'
      ? fams.map((f) => FAMILLE_COURT[f] ?? f).join(' + ') + (cal === 'commun' ? '' : ` · ${CALIBRE_MOT[cal]}`)
      : rang
  return (
    `<${balise} class="${cls}" style="--fam:${t1};--fam2:${t2}" title="${htmlSafe(`${d.nom} — ${phrase} (${rang})`)}"${o.bouton ? ' type="button"' : ''}${o.attrs ?? ''}>` +
    `<span class="crt-halo"></span>` +
    // l'icône rendue dans Blender ; une carte sans case (fabriquée à
    // l'atelier) rend son émoji, jamais un carré vide (iconesStation.ts)
    `<span class="crt-tete"><i class="crt-ico">${iconeInstrumentHTML(d)}</i>` +
    `<span class="crt-titres"><b class="crt-nom">${htmlSafe(d.nom)}</b>` +
    `<i class="crt-rang">${htmlSafe(sousTitre)}</i>` +
    `</span></span>` +
    `<span class="crt-txt">${htmlSafe(sansPonctuationOrpheline(phrase))}</span>` +
    (ctr ? `<span class="crt-ctr">CONTREPARTIE</span>` : '') +
    `<span class="crt-effets">${effets}</span>` +
    (pied.length ? `<span class="crt-pied">${pied.join('')}</span>` : '') +
    `</${balise}>`
  )
}

// ---- L'ÉCRAN DES TEXTES : relire ET RÉÉCRIRE le lore d'un seul endroit ----
// Le catalogue (src/textes/catalogue.ts) parcourt les modules et rend une
// liste plate à clés — c'est la SOURCE, elle vient du code. L'atelier
// (src/textes/atelier.ts) pose par-dessus les retouches du concepteur,
// rangées par langue.
//
// Réécrire et traduire sont le même geste : une retouche française
// remplace la source, une entrée anglaise remplit un vide. Même écran,
// même stockage, même export — et ajouter une langue ne demandera qu'une
// ligne dans LANGUES.
const textesEl = document.getElementById('textes') as HTMLDivElement
let txFiltre: DomaineTexte | 'tout' = 'tout'
let txQuete = ''
/**
 * LA LANGUE REGARDÉE EST CELLE DU JEU. Il n'y a pas deux réglages : basculer
 * sur ENGLISH ici met le jeu en anglais — c'est ce qui rend la traduction
 * jouable au lieu de rester un tableur. L'écran et le jeu la RENDENT
 * différemment, et c'est voulu : l'écran laisse voir les trous, le jeu les
 * bouche avec le français (src/textes/lecture.ts).
 */
const txLangue = (): Langue => langueLue()
let txSaisie: string | null = null // la clé en cours d'édition, s'il y en a une

function txDit(msg: string): void {
  const el = document.getElementById('tx-etat')
  if (el) el.textContent = msg
}

/** Le catalogue vu dans la langue du moment. */
function txToutes(): EntreeLangue[] {
  return applique(catalogueTextes(), txLangue())
}

/** Les entrées qui passent le filtre et la recherche du moment. */
function txRetenues(): EntreeLangue[] {
  const q = txQuete.trim().toLowerCase()
  return txToutes().filter((e) => {
    if (txFiltre !== 'tout' && e.domaine !== txFiltre) return false
    if (!q) return true
    // on cherche dans le TEXTE, la SOURCE, la CLÉ et le LIEU : « où ai-je
    // écrit ça ? » et « qu'est-ce qui parle du sas ? » sont la même
    // question ici — et en traduisant, on cherche dans le français
    return (
      e.texte.toLowerCase().includes(q) ||
      e.source.toLowerCase().includes(q) ||
      e.cle.toLowerCase().includes(q) ||
      e.ou.toLowerCase().includes(q)
    )
  })
}

/** Le passage cherché, surligné — sans jamais laisser passer de balise. */
function txSurligne(texte: string, q: string): string {
  const sur = htmlSafe(texte)
  if (!q) return sur
  const cible = htmlSafe(q)
  const i = sur.toLowerCase().indexOf(cible.toLowerCase())
  if (i < 0) return sur
  return (
    sur.slice(0, i) +
    `<mark>${sur.slice(i, i + cible.length)}</mark>` +
    sur.slice(i + cible.length)
  )
}

function renderTxLangues(): void {
  const host = document.getElementById('tx-langues')
  if (!host) return
  host.innerHTML = LANGUES.map((l) => {
    const a = avance(applique(catalogueTextes(), l.code))
    // la langue SOURCE n'a pas d'avancement à montrer (tout y est écrit) :
    // on y compte les RETOUCHES, ce qui n'est pas la même promesse
    const chiffre = l.source ? `${a.faits} retouches` : `${a.faits} / ${a.total}`
    return (
      `<button type="button" class="tx-lg${l.code === txLangue() ? ' on' : ''}"` +
      ` title="Affiche le catalogue ET LE JEU dans cette langue` +
      `${l.source ? '' : ' — un texte non traduit y reste en français'}"` +
      ` data-lg="${l.code}">${htmlSafe(l.nom.toUpperCase())}<i>${chiffre}</i></button>`
    )
  }).join('')
}

function renderTxFiltres(): void {
  const host = document.getElementById('tx-filtres')
  if (!host) return
  const cat = txToutes()
  const chips = [
    { cle: 'tout' as const, mot: 'Tout', n: cat.length },
    ...comptesParDomaine(cat).map((c) => ({
      cle: c.domaine,
      mot: c.nom,
      n: c.entrees,
    })),
  ]
  // une pastille grisée : le domaine se retouche, mais le JEU ne le lit pas
  // encore — la bascule se fait domaine par domaine, et il vaut mieux le
  // dire que laisser réécrire dans le vide
  host.innerHTML = chips
    .map((c) => {
      const lu = c.cle === 'tout' || DOMAINES_LUS.has(c.cle)
      return (
        `<button type="button" class="tx-chip${c.cle === txFiltre ? ' on' : ''}` +
        `${lu ? '' : ' pas-lu'}" data-dom="${c.cle}"` +
        ` title="${
          lu
            ? 'Le jeu affiche ces textes tels que vous les écrivez ici'
            : 'Pas encore branché : vos retouches sont gardées et exportables, mais le jeu affiche encore le texte du code'
        }">${htmlSafe(c.mot.toUpperCase())} · ${c.n}${lu ? '' : ' °'}</button>`
      )
    })
    .join('')
}

const TX_ETAT_MOT: Record<EtatTexte, string> = {
  origine: '',
  retouche: 'RETOUCHÉ',
  traduit: 'TRADUIT',
  'a-traduire': 'À TRADUIRE',
}

/** Ce que les joueurs lisent, et ce que CE poste lit — dit en clair. */
function renderTxPartage(): void {
  const e = document.getElementById('tx-partage')
  if (!e) return
  const pub = textesPublies()
  const nPub = nombreRetouches(pub)
  const nBrouillon = nombreRetouches(documentTextes())
  const quand = txPublieInfo.date ? formateDateCourte(txPublieInfo.date) : ''
  e.innerHTML =
    (pub
      ? `<b>PUBLIÉ</b> : ${nPub} retouche${nPub > 1 ? 's' : ''} par ${htmlSafe(txPublieInfo.auteur || 'anonyme')}${quand ? `, ${quand}` : ''}`
      : txPublieInfo.charge
        ? `<b>RIEN DE PUBLIÉ</b> — les joueurs lisent le code`
        : `<b>MAGASIN NON LU</b>`) +
    ' · ce poste lit ' +
    (brouillonTextesActif()
      ? pub
        ? `<i>son brouillon (${nBrouillon}) à la place du publié — non publié</i>`
        : `son brouillon (${nBrouillon})`
      : 'le publié')
  const off = (id: string, v: boolean): void => {
    const b = document.getElementById(id) as HTMLButtonElement | null
    if (b) b.disabled = v
  }
  off('tx-publier', brouillonTextesVide())
  off('tx-reprendre', !pub)
  off('tx-retirer', !pub)
}

function renderTextes(): void {
  renderTxPartage()
  const host = document.getElementById('tx-liste')
  if (!host) return
  const toutes = txToutes()
  const a = avance(toutes)
  const mets = (id: string, v: string): void => {
    const el = document.getElementById(id)
    if (el) el.textContent = v
  }
  mets('tx-n-entrees', String(a.total))
  mets('tx-n-faits', String(a.faits))
  mets('tx-n-signes', String(a.signes))
  const vues = txRetenues()
  if (vues.length === 0) {
    host.innerHTML = `<p class="tx-vide">Rien ne répond à « ${htmlSafe(txQuete)} ». La recherche va dans le texte, la source, la clé et le lieu.</p>`
    return
  }
  const q = txQuete.trim()
  const estSource = txLangue() === LANGUE_SOURCE
  let out = ''
  for (const c of comptesParDomaine(vues)) {
    const lot = vues.filter((e) => e.domaine === c.domaine)
    out +=
      `<div class="tx-fam">${htmlSafe(c.nom.toUpperCase())}` +
      `<small>${c.entrees} entrées</small>` +
      (DOMAINES_LUS.has(c.domaine)
        ? `<small class="tx-lu">lu par le jeu</small>`
        : `<small class="tx-pas-lu">pas encore lu par le jeu</small>`) +
      `</div>`
    for (const e of lot) {
      const mot = TX_ETAT_MOT[e.etat]
      const vide = e.texte.length === 0
      out +=
        `<article class="tx-e ${e.etat}${e.engendre ? ' engendre' : ''}" data-cle="${htmlSafe(e.cle)}">` +
        `<div class="tx-e-tete"><code class="tx-cle">${htmlSafe(e.cle)}</code>` +
        `<span class="tx-ou">${htmlSafe(e.ou)}</span>` +
        (e.engendre ? `<i class="tx-tag">ENGENDRÉE PAR LE CODE</i>` : '') +
        (mot ? `<i class="tx-etat-tag">${mot}</i>` : '') +
        (e.etat === 'retouche' || e.etat === 'traduit'
          ? `<button type="button" class="tx-defaire" data-defaire="${htmlSafe(e.cle)}">rendre à la source</button>`
          : '') +
        `</div>` +
        `<p class="tx-t${vide ? ' vide' : ''}" data-edit="${htmlSafe(e.cle)}">` +
        (vide ? 'à traduire — cliquez pour écrire' : txSurligne(e.texte, q)) +
        `</p>` +
        // en traduction, le français reste sous les yeux : on n'écrit pas
        // une langue en se souvenant de l'autre
        (!estSource
          ? `<p class="tx-src">${txSurligne(e.source, q)}</p>`
          : '') +
        `</article>`
    }
  }
  host.innerHTML = out
  if (txSaisie) txOuvreSaisie(txSaisie)
}

/** Le texte devient une zone de saisie, sur place. Une seule à la fois. */
function txOuvreSaisie(cle: string): void {
  const p = document.querySelector<HTMLElement>(`.tx-t[data-edit="${CSS.escape(cle)}"]`)
  if (!p) return
  const e = txToutes().find((x) => x.cle === cle)
  if (!e) return
  txSaisie = cle
  const ta = document.createElement('textarea')
  ta.className = 'tx-saisie'
  ta.value = e.texte
  ta.rows = Math.max(2, Math.min(14, e.texte.split('\n').length + 1))
  const aide = document.createElement('p')
  aide.className = 'tx-aide-saisie'
  aide.textContent =
    'Entrée pour un retour à la ligne · Échap pour annuler · cliquer ailleurs pour garder'
  p.replaceWith(ta)
  ta.after(aide)
  ta.focus()
  ta.setSelectionRange(ta.value.length, ta.value.length)
  let annule = false
  ta.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      annule = true
      ta.blur()
    }
  })
  ta.addEventListener('blur', () => {
    txSaisie = null
    if (!annule) {
      poseTexte(txLangue(), cle, ta.value, e.source)
      txDit(
        `« ${cle} » enregistré sur ce poste` +
          `${DOMAINES_LUS.has(e.domaine) ? ' — et déjà visible en jeu' : ''}. ` +
          `Exportez pour le graver dans le dépôt.`,
      )
    }
    renderTxLangues()
    renderTextes()
  })
}

function ouvreTextes(): void {
  textesEl.hidden = false
  renderTxLangues()
  renderTxFiltres()
  renderTextes()
  const lus = [...DOMAINES_LUS].map((d) => DOMAINE_NOMS[d].toLowerCase())
  txDit(
    `Cliquez un texte pour le réécrire — ${lus.join(', ')} : ce que vous écrivez ` +
      `PARAÎT EN JEU tout de suite, sur ce poste. Les autres domaines attendent leur bascule. ` +
      `Les retouches sont un BROUILLON de ce poste : PUBLIER les fait lire par tout le monde ; ` +
      `exporter reste la voie pour les graver dans le dépôt.`,
  )
}
document.getElementById('textes-fermer')?.addEventListener('click', () => {
  textesEl.hidden = true
})
document.getElementById('tx-langues')?.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button')
  const l = b?.dataset.lg
  if (!l || !langueDef(l)) return
  poseLangueLue(l as Langue)
  txSaisie = null
  renderTxLangues()
  renderTxFiltres()
  renderTextes()
})
document.getElementById('tx-filtres')?.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button')
  const d = b?.dataset.dom
  if (!d) return
  txFiltre = d as DomaineTexte | 'tout'
  renderTxFiltres()
  renderTextes()
})
document.getElementById('tx-q')?.addEventListener('input', (ev) => {
  txQuete = (ev.target as HTMLInputElement).value
  renderTextes()
})
document.getElementById('tx-liste')?.addEventListener('click', (ev) => {
  const cible = ev.target as HTMLElement
  const rendre = cible.closest<HTMLElement>('[data-defaire]')?.dataset.defaire
  if (rendre) {
    retireTexte(txLangue(), rendre)
    txDit(`« ${rendre} » rendu à la source.`)
    renderTxLangues()
    renderTextes()
    return
  }
  const cle = cible.closest<HTMLElement>('[data-edit]')?.dataset.edit
  if (cle && cle !== txSaisie) txOuvreSaisie(cle)
})
// L'EXPORT : le Markdown se lit et s'annote ; l'export de RETOUCHES est ce
// qu'on rend pour graver dans le code, ou ce qu'un traducteur renvoie.
document.getElementById('tx-md')?.addEventListener('click', () => {
  const t = catalogueMarkdown(txRetenues())
  void copieTexte(t).then((ok: boolean) =>
    txDit(
      ok
        ? `Markdown copié — ${txRetenues().length} entrées, clés comprises.`
        : 'Presse-papier refusé — le Markdown est dans la console (F12).',
    ),
  )
})
document.getElementById('tx-exp')?.addEventListener('click', () => {
  const a = avance(txToutes())
  if (a.faits === 0) {
    txDit('Aucune retouche dans cette langue : rien à exporter.')
    return
  }
  void copieTexte(exporteTextes(txLangue())).then((ok: boolean) =>
    txDit(
      ok
        ? `${a.faits} retouche(s) copiée(s) en ${txLangue().toUpperCase()} — collez-les-moi pour que je les grave.`
        : 'Presse-papier refusé — l’export est dans la console (F12).',
    ),
  )
})
document.getElementById('tx-publier')?.addEventListener('click', () => {
  txDit('Publication…')
  void pushReglage('textes', documentTextes(), records.operator() || 'anonyme').then((p) => {
    if (!p) {
      txDit('Échec : le magasin partagé ne répond pas — rien n’a été publié.')
      return
    }
    poseTextesPublies(p.document)
    txPublieInfo = { auteur: p.auteur, date: p.date, charge: true }
    renderTextes()
    txDit(`${nombreRetouches(textesPublies())} retouche(s) publiée(s) : tout le monde les lit.`)
  })
})
document.getElementById('tx-reprendre')?.addEventListener('click', () => {
  if (!window.confirm('Remplacer le brouillon de ce poste par le publié ?')) return
  reprendTextesPublies()
  renderTxLangues()
  renderTextes()
  txDit('Brouillon remis sur le publié.')
})
document.getElementById('tx-retirer')?.addEventListener('click', () => {
  if (!window.confirm('Retirer les retouches publiées ? Les joueurs liront de nouveau les textes du code.')) return
  void deleteReglage('textes').then((ok) => {
    if (!ok) {
      txDit('Échec : le magasin partagé ne répond pas.')
      return
    }
    poseTextesPublies(null)
    txPublieInfo = { auteur: '', date: '', charge: true }
    renderTextes()
    txDit('Retouches publiées retirées : les joueurs lisent le code.')
  })
})
document.getElementById('tx-imp')?.addEventListener('click', () => {
  const ta = document.getElementById('tx-io') as HTMLTextAreaElement
  ta.hidden = false
  if (!ta.value.trim()) {
    ta.placeholder = 'Collez un export de retouches ici, puis reprenez ce bouton.'
    ta.focus()
    txDit('Collez un export dans la zone, puis reprenez « Importer ».')
    return
  }
  const r = importeTextes(ta.value)
  if (r.repris < 0) {
    txDit('Ce n’est pas un export lisible (il lui faut une langue et des textes).')
    return
  }
  if (r.langue) poseLangueLue(r.langue)
  ta.value = ''
  ta.hidden = true
  renderTxLangues()
  renderTxFiltres()
  renderTextes()
  txDit(`${r.repris} texte(s) repris en ${String(r.langue).toUpperCase()}.`)
})

// ---- L'ATELIER DES RÉCOMPENSES ----
// Un écran pour VOIR le catalogue (ce que chaque carte tire comme levier,
// livrée ou fabriquée), et une forge pour en faire de neuves avec les
// mêmes pièces. Rien n'y est maquette : une carte fabriquée ici entre au
// tirage, s'emporte et agit — c'est le même chemin que les cartes gravées.
const recEl = document.getElementById('recompenses') as HTMLDivElement
let recEffetsForme: { levier: string; valeur: number }[] = []
let recEdite: string | null = null // l'identifiant en cours de retouche
let recFiltre = 'tout'

function recDit(msgs: string[], bon = false): void {
  const el = document.getElementById('rec-refus')
  if (!el) return
  el.classList.toggle('bon', bon)
  el.innerHTML = msgs.map((m) => htmlSafe(m)).join('<br>')
}

/** Les chips de tri : d'abord la provenance, puis les quatre familles. */
const AT_FILTRES: { cle: string; mot: string; teinte?: string }[] = [
  { cle: 'tout', mot: 'Toutes' },
  { cle: 'atelier', mot: 'Atelier', teinte: '#8fd8c8' },
  { cle: 'poche', mot: 'En poche', teinte: '#6dffb8' },
  { cle: 'corps', mot: FAMILLE_NOMS.corps, teinte: FAMILLE_TEINTE.corps },
  { cle: 'etats', mot: FAMILLE_NOMS.etats, teinte: FAMILLE_TEINTE.etats },
  {
    cle: 'collecte',
    mot: FAMILLE_NOMS.collecte,
    teinte: FAMILLE_TEINTE.collecte,
  },
  {
    cle: 'protocole',
    mot: FAMILLE_NOMS.protocole,
    teinte: FAMILLE_TEINTE.protocole,
  },
]

function renderRecFiltres(): void {
  const host = document.getElementById('at-filtres')
  if (!host) return
  host.innerHTML = AT_FILTRES.map(
    (f) =>
      `<button type="button" class="at-chip${f.cle === recFiltre ? ' on' : ''}"` +
      ` data-filtre="${f.cle}"${f.teinte ? ` style="--fc:${f.teinte}"` : ''}>` +
      `${htmlSafe(f.mot.toUpperCase())}</button>`,
  ).join('')
}

function renderRecCompteurs(): void {
  const mets = (id: string, n: number): void => {
    const el = document.getElementById(id)
    if (el) el.textContent = String(n)
  }
  mets('at-n-livrees', INSTRUMENTS.length)
  mets('at-n-atelier', recompensesPerso().length)
  mets('at-n-poche', run.instruments.length)
  renderRecPartage()
}

/** Ce que les joueurs jouent, et ce que CE poste joue — dit en clair. */
function renderRecPartage(): void {
  const e = document.getElementById('rec-partage')
  if (!e) return
  const pub = recompensesPubliees()
  const n = recompensesPerso().length
  const quand = recPublieInfo.date ? formateDateCourte(recPublieInfo.date) : ''
  e.innerHTML =
    (pub
      ? `<b>PUBLIÉES</b> : ${pub.length} carte${pub.length > 1 ? 's' : ''} par ${htmlSafe(recPublieInfo.auteur || 'anonyme')}${quand ? `, ${quand}` : ''}`
      : recPublieInfo.charge
        ? `<b>RIEN DE PUBLIÉ</b> — les joueurs n’ont que les cartes livrées`
        : `<b>MAGASIN NON LU</b> — hors-ligne, ou pas encore`) +
    ' · ce poste joue ' +
    (brouillonRecompensesActif()
      ? `<i class="at-modifie">ses ${n} carte${n > 1 ? 's' : ''} d’atelier à la place des publiées — non publiées</i>`
      : pub
        ? 'les publiées'
        : 'les livrées seules')
  const off = (id: string, v: boolean): void => {
    const b = document.getElementById(id) as HTMLButtonElement | null
    if (b) b.disabled = v
  }
  off('rec-publier', n === 0)
  off('rec-reprendre', !pub)
  off('rec-retirer', !pub)
}

/** La vitrine : les cartes du catalogue, groupées par FAMILLE de leviers
 * — c'est le rangement qui parle au joueur (« qu'est-ce que ça touche »),
 * pas celui du dépôt (« livrée ou fabriquée »), déjà dit par le liseré. */
function renderRecListe(): void {
  const host = document.getElementById('rec-liste')
  if (!host) return
  renderRecCompteurs()
  const vignette = (d: InstrumentDef): string =>
    carteHTML(d, {
      variante: 'vignette',
      tenue: run.instruments.includes(d.id),
      actions:
        `<button type="button" data-rec-essai="${htmlSafe(d.id)}" title="embarquer tout de suite dans la run en cours">essayer</button>` +
        (d.perso
          ? `<button type="button" data-rec-edit="${htmlSafe(d.id)}" title="reprendre cette carte">✎</button>` +
            `<button type="button" data-rec-sup="${htmlSafe(d.id)}" title="retirer de l’atelier">✕</button>`
          : ''),
    })
  const tout = catalogueRecompenses().filter((d) => {
    if (recFiltre === 'tout') return true
    if (recFiltre === 'atelier') return d.perso === true
    if (recFiltre === 'poche') return run.instruments.includes(d.id)
    return famillesInstrument(d).includes(
      recFiltre as ReturnType<typeof famillesInstrument>[number],
    )
  })
  if (tout.length === 0) {
    host.innerHTML = `<p class="at-vide">Aucune carte ici. Changez de filtre, ou fabriquez-en une : la forge, à droite, part d’un nom et d’un levier.</p>`
    return
  }
  const familles = ['corps', 'etats', 'collecte', 'protocole'] as const
  let out = ''
  for (const fam of familles) {
    // une carte multi-familles paraît sous SA PREMIÈRE famille, pas deux fois
    const lot = tout.filter((d) => famillesInstrument(d)[0] === fam)
    if (lot.length === 0) continue
    out +=
      `<div class="at-fam" style="--fc:${FAMILLE_TEINTE[fam]}">${htmlSafe(FAMILLE_NOMS[fam].toUpperCase())}` +
      `<small>${lot.length}</small></div>` +
      `<div class="at-rangee">${lot.map(vignette).join('')}</div>`
  }
  host.innerHTML = out
}

/** La carte en cours de fabrication, telle que la validation la verra. */
function recBrouillon(): InstrumentDef {
  const lit = (id: string): string =>
    (document.getElementById(id) as HTMLInputElement | null)?.value ?? ''
  const nom = lit('rec-nom').trim()
  return {
    id: recEdite ?? idDepuisNom(nom),
    nom: nom || 'Carte sans nom',
    desc: lit('rec-desc').trim(),
    icone: lit('rec-icone').trim() || '✦',
    effets: recEffetsForme as { levier: LevierId; valeur: number }[],
    perso: true,
  }
}

/** L'APERÇU VIVANT : la carte se dessine pendant qu'on la fabrique, et le
 * verdict dit son rang — le calibre se DÉDUIT, il n'y a rien à saisir. */
function recApercu(): void {
  const boite = document.getElementById('at-apercu-carte')
  const verdict = document.getElementById('rec-apercu')
  const d = recBrouillon()
  if (boite)
    boite.innerHTML =
      d.effets.length === 0
        ? `<p class="at-vide">Posez un levier : la carte se dessinera ici.</p>`
        : carteHTML(d, { variante: 'apercu' })
  if (verdict) {
    if (d.effets.length === 0) verdict.textContent = ''
    else {
      const cal = calibreInstrument(d)
      verdict.textContent =
        `Calibre ${CALIBRE_MOT[cal].toUpperCase()}` +
        (aContrepartie(d) ? ' · à contrepartie' : '') +
        ` · ${famillesInstrument(d)
          .map((f) => FAMILLE_NOMS[f])
          .join(' + ')}`
    }
  }
}

function renderRecEffets(): void {
  const host = document.getElementById('rec-effets')
  if (!host) return
  host.innerHTML = ''
  recEffetsForme.forEach((e, i) => {
    const def = levierDef(e.levier)
    const bloc = document.createElement('div')
    bloc.className = 'at-effet'
    const tete = document.createElement('div')
    tete.className = 'at-effet-tete'
    const sel = document.createElement('select')
    for (const fam of ['corps', 'etats', 'collecte', 'protocole'] as const) {
      const g = document.createElement('optgroup')
      g.label = FAMILLE_NOMS[fam]
      for (const l of LEVIERS.filter((x) => x.famille === fam)) {
        const o = document.createElement('option')
        o.value = l.id
        o.textContent = l.nom
        o.selected = l.id === e.levier
        g.appendChild(o)
      }
      sel.appendChild(g)
    }
    sel.addEventListener('change', () => {
      const l = levierDef(sel.value)
      // à changement de levier, on propose une valeur qui FAIT quelque
      // chose, et qui tombe sur le pas du levier
      recEffetsForme[i] = {
        levier: sel.value,
        valeur: l ? valeurProposee(l) : 1,
      }
      renderRecEffets()
      recApercu()
    })
    const val = document.createElement('input')
    val.type = 'number'
    val.className = 'at-val'
    const glis = document.createElement('input')
    glis.type = 'range'
    if (def) {
      for (const c of [val, glis]) {
        c.min = String(def.min)
        c.max = String(def.max)
        c.step = String(def.pas)
      }
    }
    val.value = String(e.valeur)
    glis.value = String(e.valeur)
    const sup = document.createElement('button')
    sup.type = 'button'
    sup.className = 'at-sup'
    sup.textContent = '✕'
    sup.title = 'retirer cet effet'
    sup.addEventListener('click', () => {
      recEffetsForme.splice(i, 1)
      renderRecEffets()
      recApercu()
    })
    tete.append(sel, val, sup)
    // LA PISTE : la moitié qui AVANTAGE le joueur est teintée en vert, la
    // moitié qui coûte en ambre, et la valeur neutre porte un repère. On
    // voit qu'on franchit la ligne au lieu de le déduire d'un signe.
    const piste = document.createElement('div')
    piste.className = 'at-piste'
    piste.appendChild(glis)
    const phrase = document.createElement('p')
    phrase.className = 'at-phrase'
    const raconte = (): void => {
      const eff = recEffetsForme[i] as { levier: LevierId; valeur: number }
      phrase.textContent = phraseEffet(eff)
      bloc.classList.toggle('eff-prix', sensEffet(eff) < 0)
    }
    if (def) {
      const n = neutre(def)
      const part = Math.max(
        0,
        Math.min(100, ((n - def.min) / (def.max - def.min)) * 100),
      )
      // `bon: +1` : le gain est à DROITE du repère ; `bon: -1` : à gauche
      const gauche =
        def.bon > 0 ? 'rgba(242,201,142,.22)' : 'rgba(109,255,184,.22)'
      const droite =
        def.bon > 0 ? 'rgba(109,255,184,.22)' : 'rgba(242,201,142,.22)'
      piste.style.setProperty('--gsplit', `${part.toFixed(1)}%`)
      piste.style.setProperty('--g1', gauche)
      piste.style.setProperty('--g2', droite)
    }
    const change = (src: HTMLInputElement, autre: HTMLInputElement): void => {
      const v = Number(src.value)
      if (!Number.isFinite(v)) return
      recEffetsForme[i].valeur = v
      autre.value = src.value
      raconte()
      recApercu()
    }
    val.addEventListener('input', () => change(val, glis))
    glis.addEventListener('input', () => change(glis, val))
    raconte()
    bloc.append(tete, piste, phrase)
    host.append(bloc)
  })
}

function recVideForme(): void {
  recEdite = null
  recEffetsForme = []
  for (const id of ['rec-nom', 'rec-icone', 'rec-desc'])
    (document.getElementById(id) as HTMLInputElement).value = ''
  const t = document.getElementById('rec-forge-titre')
  if (t) t.textContent = 'FABRIQUER UNE CARTE'
  renderRecEffets()
  recApercu()
  recDit([])
}

function recReprend(d: InstrumentDef): void {
  recEdite = d.id
  ;(document.getElementById('rec-nom') as HTMLInputElement).value = d.nom
  ;(document.getElementById('rec-icone') as HTMLInputElement).value = d.icone
  ;(document.getElementById('rec-desc') as HTMLInputElement).value = d.desc
  recEffetsForme = d.effets.map((e) => ({ ...e }))
  const t = document.getElementById('rec-forge-titre')
  if (t) t.textContent = `REPRENDRE « ${d.nom.toUpperCase()} »`
  renderRecEffets()
  recApercu()
  recDit([])
  document.querySelector('.at-etabli')?.scrollIntoView({ block: 'nearest' })
}

function ouvreRecompenses(): void {
  recEl.hidden = false
  renderRecFiltres()
  renderRecListe()
  renderRecEffets()
  recApercu()
}
document.getElementById('recompenses-fermer')?.addEventListener('click', () => {
  recEl.hidden = true
})
// l'aperçu suit la frappe : nom, icône et texte se voient sur la carte
for (const id of ['rec-nom', 'rec-icone', 'rec-desc'])
  document.getElementById(id)?.addEventListener('input', recApercu)
document.getElementById('at-filtres')?.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button')
  const f = b?.dataset.filtre
  if (!f) return
  recFiltre = f
  renderRecFiltres()
  renderRecListe()
})
document.getElementById('rec-ajout-effet')?.addEventListener('click', () => {
  // le premier levier libre : on ne propose jamais deux fois le même sur
  // une carte (deux valeurs pour un même levier ne se liraient pas)
  const pris = new Set(recEffetsForme.map((e) => e.levier))
  const l = LEVIERS.find((x) => !pris.has(x.id))
  if (!l) {
    recDit(['Tous les leviers sont déjà posés sur cette carte.'])
    return
  }
  recEffetsForme.push({ levier: l.id, valeur: valeurProposee(l) })
  renderRecEffets()
  recApercu()
})
document.getElementById('rec-annuler')?.addEventListener('click', recVideForme)
document.getElementById('rec-fabriquer')?.addEventListener('click', () => {
  const nom = (document.getElementById('rec-nom') as HTMLInputElement).value
  const icone = (document.getElementById('rec-icone') as HTMLInputElement).value
  const desc = (document.getElementById('rec-desc') as HTMLInputElement).value
  const refus = poseRecompense(
    {
      id: recEdite ?? idDepuisNom(nom),
      nom,
      icone,
      desc,
      effets: recEffetsForme as { levier: LevierId; valeur: number }[],
    },
    recEdite ?? undefined,
  )
  if (refus.length > 0) {
    recDit(refus)
    return
  }
  const neuve = recEdite === null
  recVideForme()
  renderRecListe()
  recDit(
    [
      neuve
        ? `« ${nom.trim()} » rejoint le catalogue : elle entre au tirage dès la prochaine fin de salle.`
        : `« ${nom.trim()} » est mise à jour.`,
    ],
    true,
  )
})
document.getElementById('rec-exporter')?.addEventListener('click', () => {
  const ta = document.getElementById('rec-json') as HTMLTextAreaElement
  ta.hidden = false
  ta.value = exporteRecompenses()
  ta.select()
  recDit(
    ['Le JSON est prêt : à coller dans instruments.ts pour graver ces cartes.'],
    true,
  )
})
document.getElementById('rec-publier')?.addEventListener('click', () => {
  recDit(['Publication…'])
  void pushReglage('recompenses', documentRecompenses(), records.operator() || 'anonyme').then((p) => {
    if (!p) {
      recDit(['Échec : le magasin partagé ne répond pas — rien n’a été publié.'])
      return
    }
    poseRecompensesPubliees(p.document)
    recPublieInfo = { auteur: p.auteur, date: p.date, charge: true }
    renderRecListe()
    recDit(['Cartes publiées : elles entrent au tirage pour tout le monde.'], true)
  })
})
document.getElementById('rec-reprendre')?.addEventListener('click', () => {
  if (!window.confirm('Remplacer les cartes de cet atelier par les publiées ?')) return
  const n = reprendRecompensesPubliees()
  renderRecListe()
  recDit([`${n} carte(s) reprise(s) des publiées : l’atelier repart de ce qui joue.`], true)
})
document.getElementById('rec-retirer')?.addEventListener('click', () => {
  if (!window.confirm('Retirer les cartes publiées ? Les joueurs n’auront plus que les cartes livrées.')) return
  void deleteReglage('recompenses').then((ok) => {
    if (!ok) {
      recDit(['Échec : le magasin partagé ne répond pas.'])
      return
    }
    poseRecompensesPubliees(null)
    recPublieInfo = { auteur: '', date: '', charge: true }
    renderRecListe()
    recDit(['Cartes publiées retirées : les livrées seules restent au tirage.'], true)
  })
})
document.getElementById('rec-importer')?.addEventListener('click', () => {
  const ta = document.getElementById('rec-json') as HTMLTextAreaElement
  ta.hidden = false
  if (!ta.value.trim()) {
    recDit(['Collez un export dans la zone, puis reprenez ce bouton.'])
    return
  }
  const n = importeRecompenses(ta.value)
  if (n < 0) {
    recDit(['Ce n’est pas un export lisible.'])
    return
  }
  renderRecListe()
  recDit([`${n} carte(s) reprise(s).`], true)
})
document.getElementById('rec-liste')?.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest('button')
  if (!b) return
  const essai = b.dataset.recEssai
  const edit = b.dataset.recEdit
  const sup = b.dataset.recSup
  if (essai) {
    const d = carteDef(essai)
    if (!d) return
    const gainVies = valeurLevier(d.effets, 'vies')
    if (gainVies > 0) run.vies = Math.min(VIES_MAX, run.vies + gainVies)
    if (
      d.effets.some((e) => e.levier !== 'vies') &&
      !run.instruments.includes(d.id)
    )
      run.instruments.push(d.id)
    majInstrumentsUI()
    majBoutonsRun()
    // les facteurs se posent au chargement du tableau : on le recharge pour
    // que la carte agisse tout de suite, sans attendre la salle suivante
    if (hasPlayed) restart()
    renderRecListe()
    recDit(
      [`« ${d.nom} » embarquée — le tableau est rechargé pour qu’elle agisse.`],
      true,
    )
  } else if (edit) {
    const d = carteDef(edit)
    if (d) recReprend(d)
  } else if (sup) {
    if (retireRecompense(sup)) {
      const i = run.instruments.indexOf(sup)
      if (i >= 0) run.instruments.splice(i, 1) // plus au catalogue, plus en poche
      majInstrumentsUI()
      renderRecListe()
      recDit(['Carte retirée de l’atelier.'], true)
    }
  }
})

// pupitre est un écran du menu (mode concepteur) qui rejoue les mêmes
// événements en gros boutons — cérémonie, bonbonne, paliers, sons.
const pupitreEl = document.getElementById('pupitre') as HTMLDivElement
let pupDernierMot = ''
function pupDit(msg: string): void {
  pupDernierMot = msg
  const e = document.getElementById('pup-etat')
  if (e) e.textContent = msg
}
document.getElementById('pupitre-fermer')?.addEventListener('click', () => {
  pupitreEl.hidden = true
})
pupitreEl?.addEventListener('pointerdown', (e) => {
  if (e.target === pupitreEl) pupitreEl.hidden = true
})
/** UNE MANŒUVRE DU PUPITRE, par sa clé (data-pup). Le panneau du menu et le
 *  BANC de réglage l'appellent tous deux : une seule mécanique, deux
 *  poignées. Renvoie le mot que la manœuvre a laissé (le banc l'affiche
 *  dans sa ligne d'aide, faute d'avoir celle du pupitre sous les yeux). */
function actionPupitre(quoi: string): string {
  pupDernierMot = ''
  lanceManoeuvre(quoi)
  return pupDernierMot
}
;(window as unknown as { __pupitre: (c: string) => string }).__pupitre =
  actionPupitre
function lanceManoeuvre(quoi: string): void {
  {
    if (quoi.startsWith('ceremonie-')) {
      pupitreEl.hidden = true
      simuleBonbonne(Number(quoi.split('-')[1]))
      return
    }
    switch (quoi) {
      case 'economat': {
        const r = appelleEconomat()
        pupDit(
          r === 'ok'
            ? 'Le Semblable est appelé : l’Économat prendra la prochaine salle — la salle choisie à la cérémonie attendra sa sortie. (Avec « Valider la salle en cours », il est là en deux gestes.)'
            : r === 'hub'
              ? 'Le Semblable est appelé : l’Économat s’intercalera dès la première salle franchie de la descente.'
              : r === 'dedans'
                ? 'Vous y êtes déjà — c’est l’Économat.'
                : 'Pas d’Économat dans un essai de tableau : lancez une descente.',
        )
        break
      }
      case 'couperet': {
        // la salle du mini-jeu, seule : on la joue, la lame dit le verdict
        lanceCouperetEssai()
        pupitreEl.hidden = true
        closeHome()
        break
      }
      case 'palet': {
        lancePaletEssai()
        pupitreEl.hidden = true
        closeHome()
        break
      }
      case 'rafales': {
        lanceRafalesEssai()
        pupitreEl.hidden = true
        closeHome()
        break
      }
      case 'orbites': {
        lanceOrbitesEssai()
        pupitreEl.hidden = true
        closeHome()
        break
      }
      case 'ronde': {
        lanceRondeEssai()
        pupitreEl.hidden = true
        closeHome()
        break
      }
      case 'cibles': {
        lanceCiblesEssai()
        pupitreEl.hidden = true
        closeHome()
        break
      }
      case 'hub-principal': {
        const r = passeLeHub('principal')
        if (r === 'ok') {
          // la fiche fige l'essai : sans la refermer, la boucle ne tourne
          // pas et le sas ne serait jamais franchi
          pupitreEl.hidden = true
          closeHome()
        } else {
          pupDit(
            r === 'menu'
              ? 'Aucun essai en cours : entrez au hub d’abord.'
              : r === 'dehors'
                ? 'Vous n’êtes pas au hub — ici, c’est « Valider la salle en cours ».'
                : 'Le corps est dispersé : le sas ne s’ouvre pas.',
          )
        }
        break
      }
      case 'valider-salle': {
        const r = valideSalleCourante()
        if (r === 'ok') {
          // la fiche fige l'essai : sans la refermer, la boucle ne tourne
          // pas et le sas ne serait jamais franchi
          pupitreEl.hidden = true
          closeHome()
        } else {
          pupDit(
            r === 'menu'
              ? 'Aucun essai en cours : lancez une descente d’abord.'
              : r === 'hub'
                ? 'Au hub il n’y a rien à valider : prenez « Partir par le sas principal ».'
                : r === 'deja'
                  ? 'La salle est déjà conclue (cérémonie ouverte ou expédition achevée).'
                  : 'Le corps est dispersé : plus rien à livrer.',
          )
        }
        break
      }
      case 'valider-module': {
        const { r, sautees } = valideModuleCourant()
        if (r === 'ok') {
          // même raison que pour la salle : la fiche fige l'essai
          pupitreEl.hidden = true
          closeHome()
          pupDit(
            sautees > 0
              ? `${sautees} salle${sautees > 1 ? 's' : ''} passée${sautees > 1 ? 's' : ''} : la salle en cours se conclut, le module s’épuise.`
              : 'C’était déjà la dernière salle du module : elle se conclut, le module s’épuise.',
          )
        } else {
          pupDit(
            r === 'menu'
              ? 'Aucun essai en cours : lancez une descente d’abord.'
              : r === 'hub'
                ? 'Au hub il n’y a pas de module à traverser : prenez « Partir par le sas principal ».'
                : r === 'essai'
                  ? 'Un essai de tableau n’est dans aucun module : lancez une descente.'
                  : r === 'hors-module'
                    ? 'Aucun module à salles en cours (un nœud de la carte) : choisissez d’abord une coursive.'
                    : r === 'economat'
                      ? 'Vous êtes à l’Économat de mi-descente : sortez-en, puis validez le module.'
                      : r === 'deja'
                        ? 'La salle est déjà conclue (cérémonie ouverte ou expédition achevée).'
                        : 'Le corps est dispersé : plus rien à livrer.',
          )
        }
        break
      }
      case 'bonbonne-plus':
        run.bonbonneLiters = Math.min(capBonbonne(), run.bonbonneLiters + 2)
        pupDit(
          `Bonbonne : ${run.bonbonneLiters.toFixed(1)} / ${capBonbonne()} L.`,
        )
        break
      case 'bonbonne-vider':
        run.bonbonneLiters = 0
        pupDit('Bonbonne vidée.')
        break
      case 'verser': {
        const r = verserBonbonne()
        pupDit(
          r === 'ok'
            ? 'Versé au corps.'
            : r === 'rien'
              ? 'Rien à verser : bonbonne vide, ou corps déjà au volume de départ.'
              : r === 'etat'
                ? 'Impossible en glace ou en vapeur — redevenez liquide.'
                : r === 'pause'
                  ? 'Impossible : jeu en pause ou essai conclu.'
                  : 'Impossible ici (hub, essai de tableau ou cérémonie en cours).',
        )
        break
      }
      case 'xp-bord': {
        const p = prochainPalier(run.xp)
        if (p === null) {
          pupDit('Table des paliers épuisée : plus rien à franchir.')
        } else {
          run.xp = Math.max(run.xp, p - 0.5)
          pupDit(
            `XP amenée à ${run.xp.toFixed(1)} L (palier à ${p} L) — la prochaine cérémonie le franchira.`,
          )
        }
        break
      }
      case 'xp-sec':
        run.xp += 2
        pupDit(
          `XP : ${run.xp.toFixed(1)} L — à sec, sans cérémonie (les tirages ne s'ouvrent qu'en cérémonie).`,
        )
        break
      case 'condensat':
        gagneCondensat(150)
        pupDit('Condensat +150 cL (bourse de la run).')
        break
      case 'memoire':
        gagneMemoireRun(25)
        pupDit(`Mémoire +25 — solde gravé : ${records.memoire()}.`)
        break
      case 'fiole': {
        const manque = FIOLES.filter((f) => !records.possedeFiole(f.id))
        if (manque.length === 0) {
          pupDit('La collection de fioles est déjà complète.')
        } else {
          const f = manque[Math.floor(Math.random() * manque.length)]
          records.ajouteFiole(f.id)
          pupDit(`${f.nom} ajoutée à la collection (${fioleDef(f.id)?.desc}).`)
        }
        break
      }
      case 'toasts': {
        // LES CINQ POPUPS DE RÉCOMPENSE, à la file : chaque nature a sa
        // couleur et son cartouche, et l'enchaînement se voit d'un coup.
        // Rien ne se grave : ni trophée, ni fiche, ni fiole — c'est un
        // essai d'affichage, pas un gain.
        pupitreEl.hidden = true
        toastFile.push(
          {
            nom: 'Essai d’affichage — rien n’est gravé',
            icone: '🏆',
            genre: 'trophee',
          },
          {
            nom: 'Essai d’affichage — rien n’est gravé',
            icone: '📄',
            sur: 'CODEX — NOUVELLE FICHE',
            genre: 'codex',
          },
          {
            nom: '+3 mémoire — essai d’affichage',
            icone: '✦',
            article: 'memoire',
            sur: 'ÉCLAT DE MÉMOIRE',
            genre: 'eclat',
          },
          {
            nom: 'Essai d’affichage — rien n’est gravé',
            icone: '🧪',
            sur: 'FIOLE TROUVÉE',
            genre: 'fiole',
          },
          {
            nom: 'Essai d’affichage — rien n’est débité',
            icone: '🛒',
            article: 'gouttes',
            sur: 'L’ÉCONOMAT',
            genre: 'achat',
          },
        )
        pupDit('Cinq popups à la file — aucun registre touché.')
        break
      }
      case 'cycle':
        // l'écran des mémoires s'ouvre PAR-DESSUS le pupitre : on tisse,
        // on referme, le pupitre est toujours là
        cycleEl.hidden = false
        renderCycleVoile()
        pupDit(
          `L’écran des mémoires est ouvert — mémoire disponible : ${records.memoire()}.`,
        )
        break
      case 'verrous': {
        // L'ACTE 0 en essai : le scénario referme les deux liens offerts —
        // le Sujet sort de cuve sans même savoir revenir liquide, et les
        // rachète en mémoire. Bascule, pour éprouver le déblocage progressif.
        const ferme = records.basculeVerrouCycle('fusion')
        if (records.verrousCycle().includes('liquefaction') !== ferme)
          records.basculeVerrouCycle('liquefaction')
        renderCycleVoile()
        pupDit(
          ferme
            ? 'Verrous posés : fusion et liquéfaction sont à retisser.'
            : 'Verrous levés : le retour au liquide est de nouveau offert.',
        )
        break
      }
      case 'vie':
        run.vies = Math.min(VIES_MAX, run.vies + 1)
        majBoutonsRun()
        pupDit(`Vies : ${run.vies} / ${VIES_MAX}.`)
        break
      case 'son-collecte':
        bande.ponctuation('sting-collecte', 0.8)
        pupDit('♪ sting-collecte')
        break
      case 'son-record':
        bande.ponctuation('sting-record', 0.8)
        pupDit('♪ sting-record')
        break
      case 'son-fin':
        bande.ponctuation('fin-de-course', 0.8)
        pupDit('♪ fin-de-course')
        break
    }
  }
}
// LE PANNEAU : chaque bouton tire la même corde que le banc
for (const b of Array.from(
  pupitreEl?.querySelectorAll<HTMLButtonElement>('[data-pup]') ?? [],
)) {
  b.addEventListener('click', () => actionPupitre(b.dataset.pup ?? ''))
}

/** LE CATALOGUE des manœuvres, lu sur le panneau lui-même : le HTML reste
 *  la seule source (titres, explications, ordre) — le banc s'en sert pour
 *  offrir les mêmes gestes sans qu'on ait à tenir deux listes. */
function cataloguePupitre(): {
  titre: string
  boutons: { cle: string; titre: string; aide: string }[]
}[] {
  const out: {
    titre: string
    boutons: { cle: string; titre: string; aide: string }[]
  }[] = []
  const corps = pupitreEl?.querySelector('.pup-corps')
  let section: (typeof out)[number] | null = null
  for (const el of Array.from(corps?.children ?? [])) {
    if (el.classList.contains('pup-sec')) {
      section = { titre: (el.textContent ?? '').trim(), boutons: [] }
      out.push(section)
      continue
    }
    for (const b of Array.from(
      el.querySelectorAll<HTMLElement>('[data-pup]'),
    )) {
      if (!section) {
        section = { titre: 'Manœuvres', boutons: [] }
        out.push(section)
      }
      section.boutons.push({
        cle: b.dataset.pup ?? '',
        titre: (
          b.querySelector('b')?.textContent ??
          b.dataset.pup ??
          ''
        ).trim(),
        aide: (b.querySelector('small')?.textContent ?? '').trim(),
      })
    }
  }
  return out
}

/** LES PORTES, AU SOUS-PAS. Le front avance du temps qu'on lui donne, et
 *  le solveur reçoit ce qui EXISTE de chaque porte : rien, le rectangle
 *  tronqué par le front, ou la paroi pleine.
 *
 *  POURQUOI AU SOUS-PAS ET NON PAR IMAGE. Le front avançait d'un coup de
 *  toute l'image, puis la physique jouait ses sous-pas sur une porte figée :
 *  le saut était encaissé par un seul sous-pas, et la position corrigée s'y
 *  traduit en vitesse (v = déplacement / dt). La propulsion valait donc
 *  l'allure MULTIPLIÉE par le nombre de sous-pas de l'image — elle dépendait
 *  de la cadence de la machine. Mesuré le 15/09/2026, allure réglée à 300
 *  u/s, vitesse crête du corps : 488 u/s à un sous-pas par image, 559 à
 *  deux, 1 480 à quatre, 2 243 à huit. Au sous-pas : 488 u/s dans les quatre
 *  cas. (Pour mémoire, la note de CHASSE_ALLURE_DEFAUT : à 700 u/s le corps
 *  s'écrase sur la paroi d'en face jusqu'à se disperser.) */
/** Les coupelles comme sources de canal, à l'état de l'instant — mêlées
 *  aux pastilles laser du même numéro (canalActif). Pas de constante de
 *  module pour le cas vide : la fonction peut servir avant que le module
 *  ait fini de s'initialiser. */
function sourcesCanal(): SourceCanal[] {
  const coupelles = level.coupelles ?? []
  if (coupelles.length === 0) return []
  return sourcesCoupelles(coupelles, sim.coupelles.map((k) => k.pleine))
}

function majPortes(dt: number): void {
  const portes = level.portes ?? []
  if (portes.length === 0) return
  if (laserEtat.portesOuvertes.length !== portes.length) {
    laserEtat.portesOuvertes = portes.map(() => false)
  }
  if (laserEtat.portesAvance.length !== portes.length) {
    laserEtat.portesAvance = portes.map(() => 1)
  }
  for (let i = 0; i < portes.length; i++) {
    if (sequenceur.etat.brechesOuvertes.has(i))
      laserEtat.portesOuvertes[i] = true
  }
  // SANS ÉMETTEUR, personne n'établit l'état des canaux (le bloc des lasers
  // ne tourne pas) : c'est fait ici, à chaque sous-pas — la porte s'ouvre
  // à la goutte qui remplit la coupelle, et une porte OUVERTE AU REPOS
  // l'est dès la première image, même sans la moindre source
  if ((level.lasers?.length ?? 0) === 0) {
    const autres = sourcesCanal()
    const cibles = level.cibles ?? []
    for (let i = 0; i < portes.length; i++) {
      laserEtat.portesOuvertes[i] =
        sequenceur.etat.brechesOuvertes.has(i) ||
        etatPorte(portes[i], canalActif(cibles, portes[i].canal, portes[i].regle, laserEtat.recepteurs, 0, autres))
    }
  }
  majCouperet()
  // un tableau SANS émetteur n'attend rien d'un faisceau : ses portes se
  // posent dès la première image (voir posePortes)
  if (!laserEtat.portesPose && (level.lasers?.length ?? 0) === 0) posePortes()
  for (let i = 0; i < portes.length; i++) {
    laserEtat.portesAvance[i] = porteAvance(
      portes[i],
      laserEtat.portesAvance[i],
      laserEtat.portesOuvertes[i],
      dt,
    )
  }
  const closes: FormeBox[] = []
  for (let i = 0; i < portes.length; i++) {
    const b = porteBoite(portes[i], laserEtat.portesAvance[i])
    if (b) closes.push(b)
  }
  // recomposé au changement seulement — donc à chaque sous-pas tant qu'un
  // front bouge, et plus du tout une fois toutes les portes posées
  const cle = closes
    .map(
      (b) =>
        `${b.minX},${b.minY},${b.maxX},${b.maxY}` +
        (b.coupe
          ? `|${b.coupe.x.toFixed(2)},${b.coupe.y.toFixed(2)},${b.coupe.nx.toFixed(4)},${b.coupe.ny.toFixed(4)}`
          : ''),
    )
    .join(';')
  if (cle !== laserEtat.doorsKey) {
    laserEtat.doorsKey = cle
    sim.setDoors(closes)
  }
}

/** LA LAME DU COUPERET : la première porte du tableau, tenue au rythme du
 *  mini-jeu — ouverte, puis baissée `garde` secondes toutes les `periode`
 *  secondes (phaseCouperet, sur le temps simulé de la salle). LA PESÉE se
 *  fait à l'instant précis où elle tombe, AVANT que le solveur ne pose la
 *  paroi : on compte ce qui, du corps, dépasse le trait — les gouttes libres
 *  ne comptent pas. La lame qui tombe à vide (rien du corps au-delà) se
 *  relève et le rythme continue ; celle qui tranche quelque chose reste
 *  baissée : la part est scellée dans la cuve, la salle conclut à l'image. */
function majCouperet(): void {
  const mj = level.minijeu
  if (!mj || mj.type !== 'couperet' || (level.portes?.length ?? 0) === 0) return
  if (minijeuResultat) {
    laserEtat.portesOuvertes[0] = false
    return
  }
  const ph = phaseCouperet(run.tableauTime, mj.rythme)
  if (ph.tombee && !couperetLamePrec) {
    const n = compteAuDela(sim.count, sim.posX, mj.trait, (i) => sim.kind[i] === KIND_PLAYER)
    if (n > 0) {
      const peseL = n * params.litersPerParticle
      const note = noteTrait(peseL, mj.cible)
      minijeuResultat = {
        note,
        mesure: peseL,
        titre: `LE COUPERET — ${VERDICTS_TRAIT[note.verdict]}`,
        detail: `${fmtL(peseL)} tranchés pour ${fmtL(mj.cible)} demandés — écart ${Math.round(note.ecart * 100)} %`,
      }
    }
  }
  couperetLamePrec = ph.tombee
  laserEtat.portesOuvertes[0] = !ph.tombee
}

/** LES RAFALES, à l'image : le corps dont le centre entre dans l'arrivée a
 *  traversé ; ce qu'il lui reste, contre son volume de départ, fait le
 *  verdict. */
function majRafales(): void {
  const mj = level.minijeu
  if (!mj || mj.type !== 'rafales' || minijeuResultat) return
  if (!arriveRafales(sim.stats.centroidX, sim.stats.centroidY, mj.regles)) return
  const part = sim.baseVolume > 0 ? sim.playerCount / sim.baseVolume : 0
  const note = noteRafales(part, mj.regles.paliers)
  minijeuResultat = {
    note,
    mesure: part,
    titre: `LES RAFALES — ${VERDICTS_RAFALES[note.verdict]}`,
    detail: `${fmtL(sim.playerCount * params.litersPerParticle)} à l'arrivée sur ${fmtL(sim.baseVolume * params.litersPerParticle)} au départ — ${Math.round(part * 100)} % gardés, en ${run.tableauTime.toFixed(1).replace('.', ',')} s`,
  }
}

/** LES ORBITES, à l'image : le centre du corps passe les anneaux dans
 *  l'ordre, la cible conclut, le temps aussi ; le verdict tient à la part du
 *  volume gardée, un palier de moins par anneau manqué. */
function majOrbites(): void {
  const mj = level.minijeu
  if (!mj || mj.type !== 'orbites' || minijeuResultat || impulsionEnAttente) return
  const t = run.tableauTime - orbitesT0
  orbitesEtat = avanceOrbites(orbitesEtat, { t, x: sim.stats.centroidX, y: sim.stats.centroidY }, mj.regles)
  if (!orbitesEtat.fini) return
  const part = sim.baseVolume > 0 ? sim.playerCount / sim.baseVolume : 0
  const note = noteOrbites(part, orbitesEtat.anneauxPasses, orbitesEtat.fin, mj.regles)
  minijeuResultat = {
    note,
    mesure: part,
    titre: `LES ORBITES — ${VERDICTS_ORBITES[note.verdict]}`,
    detail:
      orbitesEtat.fin === 'cible'
        ? `${orbitesEtat.anneauxPasses} anneau${orbitesEtat.anneauxPasses > 1 ? 'x' : ''} sur ${mj.regles.anneaux.length}, ${Math.round(part * 100)} % gardés, au croissant en ${t.toFixed(1).replace('.', ',')} s`
        : `${orbitesEtat.anneauxPasses} anneau${orbitesEtat.anneauxPasses > 1 ? 'x' : ''} sur ${mj.regles.anneaux.length}, le croissant jamais atteint en ${mj.regles.dureeMax} s`,
  }
}

/** LES CIBLES, à l'image : les éclats libres qui touchent une mire sont
 *  comptés et retirés (touchesMires), les points vont à la taille, le chrono
 *  part du lancer et conclut. */
function majCibles(): void {
  const mj = level.minijeu
  if (!mj || mj.type !== 'cibles' || minijeuResultat || impulsionEnAttente) return
  const r = mj.regles
  // LE BILAN en cours : le monde est figé, le compte s'écrit ; à la fin, la carte
  if (ciblesBilan) {
    if (elapsed - ciblesBilan.t0 < BILAN_FIN) return
    const note = noteCibles(ciblesEtat.points, r)
    minijeuResultat = {
      note,
      mesure: ciblesEtat.points,
      titre: `LES CIBLES — ${VERDICTS_CIBLES[note.verdict]}`,
      detail: `${ciblesEtat.points} point${ciblesEtat.points > 1 ? 's' : ''} en ${ciblesEtat.touches} touche${ciblesEtat.touches > 1 ? 's' : ''}, ${Math.round((100 * sim.playerCount) / Math.max(1, sim.baseVolume))} % du corps gardés`,
    }
    return
  }
  const t = run.tableauTime - orbitesT0
  const mires = level.mires ?? []
  const touches = sim.touchesMires(mires)
  const avant = ciblesEtat
  ciblesEtat = avanceCibles(ciblesEtat, t, touches, mires, sim.baseVolume, r)
  if (touches.length > 0) {
    // chaque touche : ses points (la taille, la série), son éclair, sa mire qui pulse, son son
    let serie = avant.serie
    let derniere = avant.derniereTouche
    const reference = Math.max(1, sim.baseVolume * r.reference)
    for (const tc of touches) {
      const m = mires[tc.mire]
      if (!m) continue
      serie = t - derniere <= r.serieDelai ? serie + 1 : 1
      derniere = t
      const force = Math.min(r.plafond, tc.taille / reference) / r.plafond
      const pts = Math.round(m.points * Math.min(r.plafond, tc.taille / reference)) * multiplicateurSerie(serie, r)
      ciblesEclairs.push({ x: tc.x, y: tc.y, t: elapsed, points: pts, force, serie })
      ciblesMireT[tc.mire] = elapsed
      ciblesFlashT = elapsed
      audio.toucheMire(force)
      if (force >= 0.5) {
        // une touche pleine se sent : la cuve tremble un instant
        document.body.classList.remove('coup')
        void document.body.offsetWidth
        document.body.classList.add('coup')
        manette.rumble(0.7, 90)
      }
    }
    if (ciblesEclairs.length > 12) ciblesEclairs.splice(0, ciblesEclairs.length - 12)
    // un palier franchi : la jauge pulse
    for (const p of r.paliers) if (avant.points < p && ciblesEtat.points >= p) ciblesPalierT = elapsed
  }
  // les dix dernières secondes tiquent, une fois par seconde
  const reste = r.duree - t
  if (reste <= 10 && reste > 0) {
    const s = Math.ceil(reste)
    if (s !== ciblesTic) {
      ciblesTic = s
      audio.tic()
    }
  }
  if (!ciblesEtat.fini) return
  // ZÉRO : le coup, le monde se fige, le compte commence
  ciblesBilan = { t0: elapsed }
  audio.coupFinal()
  manette.rumble(1, 220)
  bande.ponctuation('fin-de-course', 0.8)
}

// LA PRÉVISION EXACTE : une COPIE DU SOLVEUR, prise sur l'état du corps à
// l'instant de la demande, avance À PART et écrit la vraie trajectoire de
// son centre — là où la ligne pointillée (un point-masse) dévie : les
// parois, les marées du halo, les éponges. Un pas à 900 particules coûte
// quelques millisecondes : trois secondes prédites font ~360 pas, ~1,5 s de
// calcul — impossible en une image. La copie avance donc par TRANCHES, un
// budget par image de rendu, et la ligne pleine grandit à vue : l'attente
// se lit. Effacée à toute éjection ou changement d'état (elle ne vaut que
// depuis un état non perturbé), et à chaque salle.
const PREVISION_EXACTE_DUREE = 3
const PREVISION_BUDGET_MS = 6
let prevision: { copie: FluidSim; points: { x: number; y: number }[]; tFait: number } | null = null
let previsionFreezeAvant = false
let previsionGasAvant = false

/** LANCER la prévision exacte depuis l'état présent (la commande « p »).
 *  Pas tant que l'impulsion de départ attend : le corps n'est pas encore
 *  lancé et les puits se taisent — la copie tomberait dans un puits que le
 *  vrai corps ne verra pas. */
function lancePrevisionExacte(): void {
  if (!document.body.classList.contains('playing') || sim.dispersed || run.ended || impulsionEnAttente) return
  const copie = sim.copiePourPrevision()
  copie.updatePlayerStats()
  prevision = { copie, points: [{ x: copie.stats.centroidX, y: copie.stats.centroidY }], tFait: 0 }
}

/** AVANCER la prévision exacte d'une tranche, à chaque image de rendu.
 *  Seuls les puits poussent la copie : ni le souffle du sas, ni les chasses,
 *  ni le vortex — les salles à puits n'en ont pas (les orbites), et la ligne
 *  s'écarterait dans une salle qui les mêlerait. */
function avancePrevisionExacte(): void {
  const pv = prevision
  if (!pv || pv.tFait >= PREVISION_EXACTE_DUREE) return
  const t0 = performance.now()
  const puits = level.puits ?? []
  let pas = 0
  while (pv.tFait < PREVISION_EXACTE_DUREE && performance.now() - t0 < PREVISION_BUDGET_MS) {
    if (puits.length > 0) pv.copie.applyPuits(puits, params.dt)
    pv.copie.step(params.dt)
    pv.tFait += params.dt
    pas++
    if (pas % 4 === 0) {
      pv.copie.updatePlayerStats()
      pv.points.push({ x: pv.copie.stats.centroidX, y: pv.copie.stats.centroidY })
    }
    if (pv.copie.dispersed) {
      pv.tFait = PREVISION_EXACTE_DUREE
      break
    }
  }
}

/** L'IMPULSION DE DÉPART est servie dès que l'entrée de caméra est finie
 *  (ou coupée par le premier geste) : le corps part exactement comme le
 *  tableau le dit, sous les yeux du joueur, et les puits s'allument. */
function sertImpulsion(): void {
  const imp = impulsionEnAttente
  if (!imp || camera.introEnCours || sim.dispersed) return
  impulsionEnAttente = null
  const a = (imp.angle * Math.PI) / 180
  sim.lanceCorps(Math.cos(a) * imp.vitesse, Math.sin(a) * imp.vitesse)
  orbitesT0 = run.tableauTime
  prevision = null // le lancer change tout : une ligne demandée avant ne vaut plus
}

/** LE PALET, à l'image : ce que le jeu observe du corps (la glace est-elle
 *  prise, où est son centre, à quelle vitesse) passe à avancePalet, qui
 *  tient les lancers. Le dernier lancer fini — ou le joueur qui conclut
 *  avec au moins un lancer fait — pose le verdict du meilleur. */
function majPalet(): void {
  const mj = level.minijeu
  if (!mj || mj.type !== 'palet' || minijeuResultat || miseEnBonbonne) return
  const n = sim.count
  let gels = 0
  for (let i = 0; i < n; i++) if (sim.frozen[i] === 1) gels++
  paletEtat = avancePalet(
    paletEtat,
    {
      t: run.tableauTime,
      gele: n > 0 && gels / n >= mj.regles.partGel,
      x: sim.stats.centroidX,
      y: sim.stats.centroidY,
      vitesse: Math.hypot(sim.stats.velX, sim.stats.velY),
    },
    mj.regles,
  )
  if (paletEtat.lancers.length <= paletLancersVus) return
  // UN LANCER VIENT DE FINIR. Le dernier conclut ; sinon le joueur choisit :
  // relancer (remise en place, même volume de départ) ou valider le meilleur
  paletLancersVus = paletEtat.lancers.length
  if (paletEtat.fini) validePalet()
  else mbMontreChoixPalet(paletEtat.lancers[paletEtat.lancers.length - 1])
}

/** VALIDER LE PALET : le meilleur lancer fait le verdict. */
function validePalet(): void {
  const mj = level.minijeu
  const best = meilleurLancer(paletEtat)
  if (!mj || mj.type !== 'palet' || !best) return
  const note = notePalet(best.distance, mj.regles.rayons)
  minijeuResultat = {
    note,
    mesure: best.distance,
    titre: `LE PALET — ${VERDICTS_PALET[note.verdict]}`,
    detail: `${paletEtat.lancers.length} lancer${paletEtat.lancers.length > 1 ? 's' : ''}, le meilleur à ${Math.round(best.distance)} u du centre`,
  }
}

/** RELANCER : la piste se remet en place — le corps renaît au départ avec
 *  le volume de base — et les lancers faits restent. Le concepteur (17/09) :
 *  « une fois un essai, remettre en place avec même volume de base ». */
function relancePalet(): void {
  const garde = paletEtat
  restart() // resetLasers y remet le palet à neuf : on restaure après
  paletEtat = { ...garde, enCours: null, arme: false }
  paletLancersVus = garde.lancers.length
}

/** LE CHOIX APRÈS UN LANCER : deux offres — relancer, ou valider le
 *  meilleur. Le bouton CONTINUER du sas ne convient pas ici (« en plein
 *  milieu alors qu'on doit repartir ») : la remise en place est le geste.
 *  Le palet rendu en héros ; une offre claque (flash, éclat, levier) et la
 *  cérémonie se ferme d'un coup — le jeu reprend sous le doigt. */
function mbMontreChoixPalet(dernier: Lancer): void {
  const mj = level.minijeu
  if (!mj || mj.type !== 'palet') return
  const num = paletEtat.lancers.length
  const best = meilleurLancer(paletEtat)!
  miseEnBonbonne = true
  mbBilanCourant = null
  mbVeil.hidden = false
  mbScene.classList.add('mb-compact')
  mbScene.classList.remove('mb-large')
  mbEl('mb-releve').hidden = true
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  mbEl('mb-choix').hidden = false
  mbEtape = 'repos'
  mbEl('mb-choix-titre').textContent = `LANCER ${num} / ${mj.regles.lancers} — ${Math.round(dernier.distance)} u DU CENTRE · ${VERDICTS_PALET[dernier.verdict]}`
  const host = mbCartes()
  host.innerHTML = ''
  mbQuestion('LE PALET')
  const halte = document.createElement('div')
  halte.className = 'mb-halte'
  halte.innerHTML = `<div class="mb-halte-heros">${iconeCeremonieHTML('palet')}</div><div class="mb-halte-offres"></div>`
  const offres = halte.querySelector('.mb-halte-offres')!
  host.appendChild(halte)
  // le lancer qui vient de finir s'est peut-être joué au bouton que l'offre
  // va recevoir : ce geste-là ne choisit rien (game/ceremonie.ts)
  const ouvertA = performance.now()
  let elu = false
  const offre = (i: number, icone: 'palet' | 'note', nom: string, detail: string, action: () => void): HTMLButtonElement => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'mb-cartouche mb-offre'
    mbEauAuBouton(btn, MB_EAU_OFFRE)
    btn.style.setProperty('--i', String(i))
    btn.innerHTML = offreHTML({ icone, nom, detail })
    btn.addEventListener('click', () => {
      if (elu || gesteTropTot(performance.now(), ouvertA)) return
      elu = true
      mbFlash()
      mbEclate(btn, { n: 50, teintes: MB_EAU, vitesse: 420, gravite: 400, forme: 'etincelle', duree: 0.8, taille: 4 })
      sonCeremonie('levier')
      // le flash et le feu vivent dans le voile : le fermer dans le même
      // tour les cachait avant leur première image. On ferme 260 ms plus
      // tard (comme la fin ordinaire), si la cérémonie est encore ouverte.
      window.setTimeout(() => {
        if (!miseEnBonbonne) return
        fermeMiseEnBonbonne()
        action()
      }, sansAnimation() ? 0 : 260)
    })
    offres.appendChild(btn)
    return btn
  }
  offre(0, 'palet', `LANCER ${num + 1} / ${mj.regles.lancers}`, 'remise en place au départ, même volume de base', relancePalet)
    .focus({ preventScroll: true })
  offre(1, 'note', 'VALIDER', `garder le meilleur : ${Math.round(best.distance)} u · ${VERDICTS_PALET[best.verdict]}`, validePalet)
}

/** LA POSE : chaque porte prend l'état de son canal d'un coup, sans jouer
 *  sa matérialisation. Appelée une fois par tableau, quand l'état des
 *  canaux est connu. Sans elle, une porte ouverte dès le départ partait de
 *  « pleine » (l'état de repos) et se rétractait en une seconde ou deux, en
 *  poussant le corps — une animation que personne n'a demandée, au pire
 *  moment. */
function posePortes(): void {
  const portes = level.portes ?? []
  for (let i = 0; i < portes.length; i++) {
    laserEtat.portesAvance[i] = laserEtat.portesOuvertes[i] ? 0 : 1
  }
  laserEtat.portesPose = true
}

function resetLasers(): void {
  laserEtat.vues = []
  laserEtat.impacts = []
  laserEtat.litPrec = []
  laserEtat.ionisations = []
  laserEtat.captures = []
  laserEtat.ionisePrec = []
  laserEtat.recepteurs = creerEtatRecepteurs((level.cibles ?? []).length)
  laserEtat.portesOuvertes = (level.portes ?? []).map(() => false)
  laserEtat.portesAvance = (level.portes ?? []).map(() => 1)
  laserEtat.portesPose = false
  laserEtat.doorsKey = ''
  couperetLamePrec = false
  minijeuResultat = null
  prevision = null
  paletEtat = ETAT_PALET_NEUF
  paletLancersVus = 0
  orbitesEtat = ETAT_ORBITES_NEUF
  orbitesT0 = 0
  ciblesEtat = ETAT_CIBLES_NEUF
  ciblesEclairs = []
  ciblesJauge = 0
  ciblesPalierT = -Infinity
  ciblesMireT = []
  ciblesTic = -1
  ciblesFlashT = -Infinity
  ciblesBilan = null
  document.body.classList.remove('coup')
  tir.aiming = false
  laserEtat.chassesActives = (level.chasses ?? []).map(() => false)
  laserEtat.chasseBouffee = (level.chasses ?? []).map(() => 0)
  lastRailTime = 0
  railsEngages.clear()
  // LA BASCULE NE SE TRANSMET PAS D'UN TABLEAU À L'AUTRE. Sans cela, le
  // rail n° 0 du tableau suivant héritait de la valeur lissée du rail n° 0
  // du précédent : un tiers de seconde de fondu et une gerbe d'éclairs à
  // chaque chargement, pour un rail qui n'avait rien changé.
  railBascule.length = 0
  railEtincelle.length = 0
  // les motes renaissent sur le corps neuf : sans cela, celles de l'ancien
  // tableau se raccrochaient au hasard depuis l'autre bout de la salle
  motes.reset()
  cachesLevee = (level.caches ?? []).map(() => Infinity)
  cachesEntree = (level.caches ?? []).map(() => null)
  memosVoile.length = 0 // les bitmaps de l'ancien tableau ne servent plus
  // la CLEF DE CACHETTE se consomme ici : les voiles du tableau tombent
  // d'emblée (le hub et l'Économat ne l'usent pas). Un ESSAI non plus : la
  // clef est achetée pour la run, et un essai d'éditeur lancé en pleine
  // descente la brûlait — la salle suivante de la run gardait ses voiles.
  if (clefCachette && !estEconomat(level) && !auHub && testLevel === null) {
    clefCachette = false
    cachesLevee = (level.caches ?? []).map(() => 0)
  }
  // les pastilles de condensat se re-sèment (mêmes places : semis
  // déterministe) — ni au hub ni à l'Économat, on n'y farme rien. Le hub
  // se lit par salleHub() : `auHub` reste vrai pendant un essai d'éditeur,
  // et les pastilles des salles essayées disparaissaient (celles posées
  // main comprises, pourtant visibles à l'éditeur)
  pastilles = salleHub() || estEconomat(level) ? [] : semePastilles(level)
  pastillesPrises = pastilles.map(() => false)
  run.pastillesCl = 0
  // la FIOLE — seulement s'il en manque encore à la collection : posée
  // main par le tableau (level.fiole), sinon le semis automatique décide
  const manqueFiole = FIOLES.some((f) => !records.possedeFiole(f.id))
  fiolePastille =
    salleHub() || estEconomat(level) || !manqueFiole
      ? null
      : level.fiole
        ? { ...level.fiole }
        : semeFiole(level)
  fiolePrise = false
  // l'étal de l'Économat se réarme (le condensat dépensé, lui, l'est)
  achatsEconomat.clear()
  plotsDedans = ETAL_ECONOMAT.map(() => false)
  // le comptoir du hub aussi : un article par VISITE du module — le
  // réarmement suit la géométrie du hub joué, pas un compte figé
  achatsHub.clear()
  plotsHubDedans = (zonesDuHub(level)?.etal ?? []).map(() => false)
  plotsReparDedans.clear()
  sasScelleDedans = false
  // les plots POSÉS du tableau (le méta en données)
  plotsPosesDedans = (level.plots ?? []).map(() => false)
  // les éclats de mémoire : ceux déjà gravés CETTE RUN ne reviennent pas
  eclatsEssai = (level.eclats ?? [])
    .map((e, i) => ({ ...e, cle: `${level.code}|${i}` }))
    .filter((e) => !eclatsPrisRun.has(e.cle))
  eclatsPrisEssai = eclatsEssai.map(() => false)
  bancMemoiresDedans = false
  pupitresDedans = (level.pupitres ?? []).map(() => false)
  pupitresASemer = true
  rebuildRenderBoxes() // les parois factices reprennent leur poste
}

// ---- L'ACHAT à l'Économat : le corps plonge dans une alcôve de l'étal —
// le prix se débite, l'effet s'applique, le Semblable ne rend jamais.
function tenteAchat(a: ArticleEconomat): void {
  if (achatsEconomat.has(a.id)) {
    toastFile.push({
      nom: `${a.nom} — DÉJÀ SERVI`,
      icone: a.icone,
      article: a.id,
      sur: 'L’ÉCONOMAT',
    })
    return
  }
  // la fiole de TROC : le Semblable vous reconnaît, les prix baissent
  const prix = fioleActive('troc') ? Math.round(a.prix * 0.75) : a.prix
  if (!depenseCondensat(prix)) {
    toastFile.push({
      nom: `${a.nom} — CONDENSAT INSUFFISANT (${prix} cL)`,
      icone: '🚫',
      sur: 'L’ÉCONOMAT',
    })
    return
  }
  achatsEconomat.add(a.id)
  audio.collect()
  let detail = a.detail
  switch (a.id) {
    case 'gouttes':
      run.bonbonneLiters = Math.min(capBonbonne(), run.bonbonneLiters + 0.8)
      break
    case 'dashs':
      sim.dashBudget = sim.dashBudgetMax
      break
    case 'clef':
      clefCachette = true
      break
    case 'secours':
      run.vies = Math.min(VIES_MAX, run.vies + 1)
      majBoutonsRun()
      break
    case 'sac': {
      const tirage = Math.random()
      const communes = FIOLES.filter(
        (f) => !f.rare && !records.possedeFiole(f.id),
      )
      if (tirage < 0.4) {
        gagneCondensat(100)
        detail = 'dedans : +100 cL de condensat'
      } else if (tirage < 0.7) {
        gagneMemoireRun(2)
        detail = 'dedans : +2 mémoire — il vous a appris quelque chose'
      } else if (tirage < 0.85 && communes.length > 0) {
        const f = communes[Math.floor(Math.random() * communes.length)]
        records.ajouteFiole(f.id)
        detail = `dedans : ${f.nom} — ${f.desc}`
      } else {
        detail = 'le sac était vide. Le Semblable vous fixe.'
      }
      break
    }
  }
  toastFile.push({
    nom: `${a.nom} — ${detail}`,
    icone: a.icone,
    article: a.id,
    sur: 'L’ÉCONOMAT',
  })
}

// ---- L'ACHAT au COMPTOIR du hub : payé en MÉMOIRE, livré au départ -----
// Le Semblable détaché au module vend des PROVISIONS : elles s'appliquent
// au lancement de la prochaine descente (le viatique ne gonfle pas une
// bonbonne qui sera remise à zéro au départ — il attend le départ).
// ---- LA RÉPARATION au contact : le corps se pose sur une station en
// panne — la mémoire se débite, la gravure est atomique (records.repare),
// et le hub se RALLUME à chaud : le mémo est invalidé, applyLevel repose
// pancartes, écrans, lumières ; les portes d'énergie se lèvent au frame
// suivant (doorsKey → setDoors). Pas de restart : rien ne respawn.
// Une station déjà réparée se tait (la table de départ vit sur sa zone).
function tenteReparation(id: string): void {
  const r = reparationDef(id)
  if (!r || records.estRepare(id)) return
  if (!records.repare(id, r.prix)) {
    toastFile.push({
      nom: `${r.nom} — MÉMOIRE INSUFFISANTE (${r.prix})`,
      icone: '🚫',
      sur: 'RÉPARATION',
    })
    return
  }
  audio.collect()
  bande.ponctuation('sting-collecte', 0.8)
  majMemoireUI()
  hubMemo = null
  applyLevel()
  toastFile.push({
    nom: `${r.nom} — RÉPARÉ · ${r.detail}`,
    icone: r.icone,
    sur: 'LE MODULE SE RALLUME',
  })
}

// ---- LA TABLE DE DÉPART (réparée) : le récapitulatif de ce qu'on
// emportera à la prochaine descente, quand on longe le plan de travail.
let tableDepartDedans = false
function montreTableDepart(): void {
  const vies = Math.min(
    VIES_MAX,
    1 + (fioleActive('second-souffle') ? 1 : 0) + provisionsRun.vies,
  )
  const morceaux = [`${vies} vie${vies > 1 ? 's' : ''}`]
  if (provisionsRun.bonbonne > 0)
    morceaux.push(
      `réserve +${provisionsRun.bonbonne.toFixed(1).replace('.', ',')} L`,
    )
  const eq = records.fiolesEquipees()
  if (eq.length > 0) morceaux.push(`fioles : ${eq.join(' + ')}`)
  if (provisionsRun.clef) morceaux.push('clef de cachette')
  if (provisionsRun.condensat > 0)
    morceaux.push(`+${provisionsRun.condensat} cL de condensat`)
  toastFile.push({
    nom: morceaux.join(' · '),
    icone: '🗺️',
    sur: 'LA TABLE DE DÉPART — VOUS EMPORTEZ',
  })
}

function tenteAchatHub(a: ArticleHub): boolean {
  if (achatsHub.has(a.id)) {
    toastFile.push({
      nom: `${a.nom} — DÉJÀ SERVI`,
      icone: a.icone,
      article: a.id,
      sur: 'LE COMPTOIR',
    })
    return false
  }
  if (!records.depenseMemoire(a.prix)) {
    toastFile.push({
      nom: `${a.nom} — MÉMOIRE INSUFFISANTE (${a.prix})`,
      icone: '🚫',
      sur: 'LE COMPTOIR',
    })
    return false
  }
  achatsHub.add(a.id)
  audio.collect()
  majMemoireUI()
  let detail = a.detail
  switch (a.id) {
    case 'viatique':
      provisionsRun.bonbonne += 0.8
      break
    case 'clef':
      provisionsRun.clef = true
      break
    case 'secours':
      provisionsRun.vies += 1
      break
    case 'sac': {
      const tirage = Math.random()
      if (tirage < 0.45) {
        provisionsRun.condensat += 100
        detail = 'dedans : +100 cL de condensat, au départ de la descente'
      } else if (tirage < 0.8) {
        records.gagneMemoire(2)
        majMemoireUI()
        detail = 'dedans : +2 mémoire — il vous a appris quelque chose'
      } else {
        detail = 'dedans : rien. Le Semblable vous fixe.'
      }
      break
    }
  }
  toastFile.push({
    nom: `${a.nom} — ${detail}`,
    icone: a.icone,
    article: a.id,
    sur: 'LE COMPTOIR',
  })
  return true
}

// ---- L'ACHAT sur un PLOT POSÉ : le méta en données. La monnaie choisit
// le catalogue ET la caisse — condensat : l'étal (effet immédiat) ;
// mémoire : le comptoir (provisions de la PROCHAINE descente, où que le
// plot soit posé). Le prix posé surcharge le catalogue. Les caisses
// « déjà servi » restent celles des étals : deux plots du même article
// dans un tableau ne servent qu'une fois.
function tenteAchatPlot(p: PlotMeta): void {
  if (p.monnaie === 'memoire') {
    const base = articleComptoir(p.article)
    if (!base) return
    tenteAchatHub({ ...base, prix: p.prix ?? base.prix, plot: p })
  } else {
    const base = articleEtal(p.article)
    if (!base) return
    tenteAchat({ ...base, prix: p.prix ?? base.prix, plot: p })
  }
}

/** Les PROVISIONS achetées au comptoir se livrent au départ de la
 * descente — puis la besace se vide (elles valent UNE expédition). */
function appliqueProvisions(): void {
  // LES AMÉLIORATIONS DURABLES du marchand : à chaque descente, pour toujours
  if (records.aAmelioration('souffle')) provisionsRun.vies += 1
  if (records.aAmelioration('reserve')) provisionsRun.bonbonne += 0.5
  if (records.aAmelioration('flair')) provisionsRun.clef = true
  if (provisionsRun.vies > 0)
    run.vies = Math.min(VIES_MAX, run.vies + provisionsRun.vies)
  if (provisionsRun.bonbonne > 0)
    run.bonbonneLiters = Math.min(
      capBonbonne(),
      run.bonbonneLiters + provisionsRun.bonbonne,
    )
  if (provisionsRun.clef) clefCachette = true
  if (provisionsRun.condensat > 0) gagneCondensat(provisionsRun.condensat)
  provisionsRun.bonbonne = 0
  provisionsRun.vies = 0
  provisionsRun.clef = false
  provisionsRun.condensat = 0
  majBoutonsRun()
}

// ---- LA MISE EN BONBONNE : l'écran de récompense de fin de salle ----
// Quatre temps : la compression (le surplus coule dans la bonbonne), la
// lecture du protocole (les lignes tombent, les records se tamponnent), le
// condensat (les centilitres s'égrènent vers la bourse de la run), et LE CHOIX
// (trois cartes d'instruments, on en emporte une — certaines payantes en
// condensat). Un toucher saute aux cartes ; le choix, lui, ne se saute pas.
let miseEnBonbonne = false
const mbVeil = document.getElementById('mb-veil') as HTMLDivElement
const mbScene = document.getElementById('mb-scene') as HTMLDivElement
const mbTimers: number[] = []

// ---- LE FEU, LE FLASH ET LA SECOUSSE : les trois ponctuations de la scène.
// Chaque grand instant (le rang qui tombe, le record tamponné, le palier
// franchi, la carte élue, la porte ouverte) jette ses éclats, blanchit
// l'écran un instant, secoue la scène — et fait vibrer la manette. Le
// canvas ne tourne que tant qu'il reste une particule vivante : la
// cérémonie au repos ne coûte pas une image.
const mbFeu = new Feu()
const mbFeuCanvas = document.getElementById('mb-feu') as HTMLCanvasElement
let mbFeuBoucleActive = false
let mbFeuT0 = 0

/** Le canvas du feu prend la taille de l'écran (et sa densité de pixels). */
function mbFeuDimensionne(): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const w = Math.round(mbVeil.clientWidth * dpr)
  const h = Math.round(mbVeil.clientHeight * dpr)
  if (mbFeuCanvas.width !== w || mbFeuCanvas.height !== h) {
    mbFeuCanvas.width = w
    mbFeuCanvas.height = h
  }
}

function mbFeuBoucle(now: number): void {
  if (!miseEnBonbonne || !mbFeu.vivant) {
    mbFeuBoucleActive = false
    const ctx = mbFeuCanvas.getContext('2d')
    ctx?.clearRect(0, 0, mbFeuCanvas.width, mbFeuCanvas.height)
    return
  }
  const dt = (now - mbFeuT0) / 1000
  mbFeuT0 = now
  mbFeu.pas(dt)
  const ctx = mbFeuCanvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, mbFeuCanvas.width, mbFeuCanvas.height)
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    ctx.save()
    ctx.scale(dpr, dpr)
    mbFeu.dessine(ctx)
    ctx.restore()
  }
  requestAnimationFrame(mbFeuBoucle)
}

/** Une RAFALE d'éclats au centre d'un élément de la scène. Sans animation
 *  (réglage système), rien ne jaillit : le feu est un spectacle. */
function mbEclate(el: Element | null, rafale: Rafale): void {
  if (!el || sansAnimation() || !miseEnBonbonne) return
  mbFeuDimensionne()
  const r = el.getBoundingClientRect()
  const v = mbVeil.getBoundingClientRect()
  mbFeu.eclate(r.left + r.width / 2 - v.left, r.top + r.height / 2 - v.top, rafale)
  if (!mbFeuBoucleActive) {
    mbFeuBoucleActive = true
    mbFeuT0 = performance.now()
    requestAnimationFrame(mbFeuBoucle)
  }
}

/** Le FLASH : l'écran blanchit un instant. */
function mbFlash(): void {
  if (sansAnimation()) return
  const f = mbEl('mb-flash')
  f.classList.remove('mb-on')
  void f.offsetWidth // relance l'animation CSS
  f.classList.add('mb-on')
}

/** La SECOUSSE : la scène tremble — et la manette avec. */
function mbSecousse(force = 0.6): void {
  if (manette.connectee) manette.rumble(force, 120)
  if (sansAnimation()) return
  mbScene.classList.remove('mb-secousse')
  void mbScene.offsetWidth
  mbScene.classList.add('mb-secousse')
}

// les teintes des rafales, à la charte de l'accueil comme le reste de la
// cérémonie (index.html, « le poste d'observation continue ») : l'ambre de
// ce qui se gagne (le record, le palier), le vert de la seule maîtrise, et
// le bleu du spécimen — celui de l'eau, et de tout choix qu'on prend. Le
// feu jetait de l'or vif et de la menthe fluo sur un écran qui n'en porte
// plus ; la teinte d'une carte ou d'un rang s'y ajoute quand elle est connue
const MB_OR = ['#f2c98e', '#f7dcb4', '#fbeed9', '#d9ecf7']
const MB_MENTHE = ['#3fd69b', '#8fe6c4', '#a7ddf5', '#d9ecf7']
const MB_EAU = ['#63b7e6', '#a7ddf5', '#d9ecf7', '#4fa8d8']

// Le fil de la cérémonie : bilan (temps 1-3, sautables ; il ne passe
// jamais seul, il attend un geste) → versement (le
// surplus choisit sa destination) → draft (un tirage par palier franchi)
// → fin (jauge et CONTINUER). Le versement et la suite ne se sautent pas.
let mbEtape:
  | 'bilan'
  | 'versement'
  | 'etalonnage'
  | 'draft'
  | 'carte'
  | 'repos'
  | 'evenement'
  | 'module'
  | 'salles'
  | 'fin' = 'bilan'
let mbDraftsRestants = 0
// le dernier tirage de la file vient de la SALLE SCELLÉE, pas d'un palier
let mbTirageGaranti = false
let mbBilanCourant: BilanSalle | null = null

/** Le sas mène à la salle suivante (raccourci éventuel compris). */
function avanceSalle(): void {
  overlay.classList.remove('visible')
  if (mbFinOuverte()) fermeMiseEnBonbonne() // la scène de fin remplace l'overlay
  const premiere = premiereSalleDeLaRun
  premiereSalleDeLaRun = false
  // la salle GÉNÉRÉE élue s'INTERCALE : elle prend la place du rang suivant
  // de la séquence — franchie, la séquence reprend après ce rang
  if (voieGenereeChoisie) {
    voieIntercalaire = voieGenereeChoisie
    voieGenereeChoisie = null
    if (!premiere) levelIndex += 1
    restart()
    return
  }
  // LE MINI-JEU choisi à la porte s'intercale, comme l'économat-nœud : sa
  // salle se joue, son sas mesure, puis le module reprend — la séquence
  // écrite ne bouge pas
  if (minijeuForce && minijeuIntercalaire) {
    minijeuForce = false
    economatIntercalaire = null // le mini-jeu passe devant tout autre intercalaire
    voieIntercalaire = null
    restart()
    return
  }
  // L'ÉCONOMAT : on en SORT (la séquence reprend son cours), ou il
  // s'INTERCALE — une fois par run, à mi-descente. Le choix de salle fait
  // à la cérémonie (salleChoisie) attend sagement la sortie de l'annexe.
  if (economatIntercalaire && estEconomat(level)) {
    economatIntercalaire = null
    minijeuIntercalaire = null
    minijeuForce = false
    // on SORT de l'économat-nœud : la halte n'a pas de salle, la carte se
    // rouvre sur ses coursives — rien d'autre ne se joue ici
    const m = moduleEnCours()
    if (m && m.type === 'economat' && moduleFini(carte, carteRun)) {
      montreCarteRun('suite')
      return
    }
    // l'ÉCONOMAT-NŒUD de la mini-carte : on en sort, le module reprend
    if (carteRun.tissage) {
      montreSuiteRun()
      return
    }
  } else if (
    !auHub &&
    !testLevel &&
    // un module TISSÉ porte ses propres économats : le réflexe de mi-descente se tait
    (economatForce || (!economatVisiteCetteRun && !carteAUnEconomat() && !carteRun.tissage))
  ) {
    const total = longueurRun()
    const rang = voieRang
    if (economatForce || (total >= 4 && rang >= Math.floor(total / 2))) {
      economatForce = false // il a servi
      economatVisiteCetteRun = true
      economatIntercalaire = economatLevel()
      voieIntercalaire = null // la salle précédente est franchie
      restart()
      return
    }
  }
  voieIntercalaire = null // l'intercalaire vient d'être franchie (ou quittée)
  // RACCOURCI (mécanique roguelike, préparée) : un tableau peut déclarer
  // `raccourciVers` — son sas envoie alors directement à la salle codée,
  // en SAUTANT les intermédiaires. Vers l'avant uniquement (pas de boucle).
  const cible = level.raccourciVers
    ? playedLevels().findIndex((t) => t.code === level.raccourciVers)
    : -1
  // le CHOIX du pool prime : la salle élue à la cérémonie devient la suivante.
  // LE SAUT ARRIÈRE EST PERMIS depuis que la voie PIOCHE dans le pool : la
  // position d'un tableau dans la bibliothèque n'est plus son rang, et une
  // case tardive du plan peut très bien se remplir d'un tableau rangé haut.
  // Ce qui interdit la boucle n'est plus la direction mais le REGISTRE des
  // salles vues — un tableau déjà joué n'est jamais repioché de la run.
  const elue = salleChoisie
  // par le CODE, pas par la référence : la bibliothèque peut se recharger
  // entre la porte et le sas (sequenceCache se rebâtit), et l'élue n'était
  // alors plus « dans » la séquence — l'enchaînement retombait sur
  // `levelIndex + 1`, un tableau que personne n'avait choisi
  const choix = elue ? playedLevels().findIndex((t) => t.code === elue.code) : -1
  salleChoisie = null
  const sautLibre = choix >= 0 && elue !== null && !voieVues.has(elue.code)
  levelIndex =
    choix > levelIndex || sautLibre
      ? choix
      : cible > levelIndex
        ? cible
        : premiere
          ? levelIndex // la salle 1 n'a pas été jouée : elle vient
          : levelIndex + 1
  // garde-fou : séquence écrite épuisée sans salle élue — on ne REboucle
  // jamais sur la salle 1 en pleine descente (la dernière écrite tient)
  levelIndex = Math.min(levelIndex, Math.max(0, playedLevels().length - 1))
  // … mais ni la case suivante ni ce garde-fou ne savaient ce qui avait
  // déjà été joué : la dernière écrite « tenait » en se rejouant, et le
  // joueur reprenait le tableau qu'il venait de finir. Le registre des
  // salles vues tranche : un tableau joué ne revient pas de la run, sauf
  // pool à sec (voir indexNonVu). La salle ÉLUE passe telle quelle.
  if (!sautLibre && choix !== levelIndex)
    levelIndex = indexNonVu(playedLevels(), levelIndex, voieVues)
  restart()
}

interface BilanSalle {
  surplus: number
  prime: number
  pct: number // part du volume de départ livrée (0..1+)
  temps: number
  newVolume: boolean
  newChrono: boolean
  recVol: string
  recChr: string
  note: number
  /** LA RÉCOLTE de la salle, en tuiles (game/recolte.ts, gainsDeSalle) */
  gains: Gain[]
  /** le code de la salle que le joueur peut juger (game/avisSalles.ts) —
   *  null : pas de rangée d'avis (cérémonie simulée, essai de l'éditeur) */
  codeAvis: string | null
}

function mbEl(id: string): HTMLElement {
  return mbVeil.querySelector('#' + id) as HTMLElement
}

function fermeMiseEnBonbonne(): void {
  for (const t of mbTimers) clearTimeout(t)
  mbTimers.length = 0
  mbVeil.hidden = true
  mbScene.classList.remove('mb-large', 'mb-compact', 'mb-secousse', 'mb-question')
  mbEl('mb-palier-eclair').hidden = true
  // la scène de fin rend le voile tel qu'elle l'a trouvé : ni image, ni
  // mise en page pleine hauteur pour la cérémonie suivante
  mbVeil.classList.remove('mb-fin-descente')
  delete mbVeil.dataset.issue
  mbEl('mb-fin-vue').hidden = true
  // mbFlash pose « mb-on » et ne l'ôte pas : laissée là, l'animation
  // rejouait à la réouverture du voile — la défaite s'ouvrait sur un éclair
  mbEl('mb-flash').classList.remove('mb-on')
  mbFeu.vide()
  miseEnBonbonne = false
  mbBilanCourant = null
  mbAvisOuvre(null)
}

/** La part livrée, bornée à la bonbonne pleine : la prime peut porter
 *  au-delà du départ, l'eau ne déborde pas du verre ni l'arc du cadran. */
function mbPartPleine(b: BilanSalle): number {
  return Math.max(0, Math.min(1, Number.isFinite(b.pct) ? b.pct : 0))
}

/** Fige les temps 1-3 à leur état final (saut ou passage naturel). Les
 *  minuteurs tombent tous ici : un temps du bilan qui arriverait après le
 *  saut ne réécrit rien (les compteurs qui roulent vérifient l'étape). */
function mbFigeBilan(): void {
  for (const t of mbTimers) clearTimeout(t)
  mbTimers.length = 0
  const b = mbBilanCourant
  if (b) {
    mbEl('mb-rang').hidden = false
    // les étoiles du rang, pas les cinq : un D sauté reste un D
    const etoiles = rangDeSalle(b.pct).etoiles
    Array.from(mbEl('mb-etoiles').children).forEach((e, i) => {
      if (i < etoiles) e.classList.add('mb-on')
    })
    const part = mbPartPleine(b)
    mbEl('mb-bonbonne').querySelector<HTMLElement>('.mb-cuve-liquide')?.style.setProperty('--mb-niveau', part.toFixed(3))
    mbEl('mb-mano').style.setProperty('--mb-mano-p', part.toFixed(3))
    mbEl('mb-part').textContent = `${Math.round(b.pct * 100)} %`
    mbEl('mb-l').textContent = fmtL(b.surplus)
    if (b.prime >= 0.01) {
      const pr = mbEl('mb-prime')
      pr.hidden = false
      pr.textContent = `dont +${fmtL(b.prime)} de PRIME DE GLACE`
    }
    mbEl('mb-ligne').classList.add('mb-on')
    // les cartouches, à leur état final : chacune posée, son chiffre exact
    Array.from(mbEl('mb-gains').children).forEach((c, i) => {
      c.classList.add('mb-on')
      const val = c.querySelector('.mb-cartouche-val')
      if (val && b.gains[i]) val.textContent = b.gains[i].valeur
    })
  }
  // le levier ressert au palier, où il PASSE la coulée : il y revient avec
  // son premier mot, pas avec le CONTINUER d'un bilan lu jusqu'au bout
  mbEl('mb-passer').textContent = 'PASSER ▸'
  mbEl('mb-passer').hidden = true
  // l'avis se pose au bilan, pas après : la rangée s'en va avec lui
  mbAvisOuvre(null)
}

/** POSE UNE CUVE (cuveHTML) dans son hôte, et rend son liquide. Ses deux
 *  images viennent de l'atelier Blender : tant qu'elles manquent (pas
 *  encore livrées, réseau lent, nom faux), Chrome dessinait à leur place
 *  l'icône d'image cassée, cadre compris, au cœur du héros. Une image en
 *  échec se cache ; le dos chargé, la silhouette CSS qui tenait la place
 *  s'efface (.mb-cuve-rendue). Une image déjà en cache a pu conclure avant
 *  qu'on l'écoute : on lit aussi son état présent. */
function mbPoseCuve(hote: HTMLElement, html: string): HTMLElement | null {
  hote.innerHTML = html
  const cuve = hote.querySelector<HTMLElement>('.mb-cuve')
  for (const img of Array.from(hote.querySelectorAll('img'))) {
    const echoue = (): void => {
      img.hidden = true
    }
    const charge = (): void => {
      if (img.classList.contains('mb-cuve-dos')) cuve?.classList.add('mb-cuve-rendue')
    }
    if (img.complete) {
      if (img.naturalWidth === 0) echoue()
      else charge()
    } else {
      img.addEventListener('error', echoue, { once: true })
      img.addEventListener('load', charge, { once: true })
    }
  }
  return hote.querySelector<HTMLElement>('.mb-cuve-liquide')
}

/** LE GESTE QUI OUVRE N'EST PAS CELUI QUI CHOISIT : le versement ignore les
 *  gestes de ses premières 400 ms, puis ceux des 400 ms qui suivent le choix
 *  (la règle et ses bornes : ceremonie.ts, gesteAuVersement). L'heure
 *  d'ouverture, sur l'horloge du jeu. */
let mbVersementOuvertA = -Infinity

/** Le focus que le versement ou le tirage pose LUI-MÊME à l'ouverture (pour
 *  qu'Entrée, Espace et A trouvent une cible) n'est pas une visée : son
 *  focusin faisait pencher l'orbe vers la réserve, même pour un joueur à la
 *  souris qui n'avait rien visé — et aurait isolé la première carte du
 *  tirage. Levé le temps de cet appel. */
let mbFocusOuverture = false
/** Le temps de voir le liquide monter et d'entendre l'orbe s'y déverser,
 *  avant que la maîtrise ne prenne la scène. Le liquide monte en 1,3 s sur
 *  la courbe cubic-bezier(0.2, 0.7, 0.3, 1) de .mb-cuve-liquide : à 800 ms
 *  il a fait 95 % du chemin (calculé sur la courbe, pas mesuré à l'écran).
 *  Un geste pendant ce temps enchaîne sans attendre. */
const MB_DEVERSE_MS = 800

/** LE VERSEMENT : le surplus choisit sa destination — la RÉSERVE (bonbonne,
 * reversable dans le corps en route) ou la MAÎTRISE (l'XP des
 * instruments). Bonbonne pleine : la maîtrise est le seul chemin.
 * La scène : le bilan s'en va (il restait en grand au-dessus, et le bas
 * des plaques tombait sous l'écran : 789 px de scène pour 717 visibles à
 * 1280 × 720), la poutre pose la question ; deux cuves rendues de part et
 * d'autre de l'orbe du surplus, chacune un seul chiffre — ce qu'elle
 * contiendra. Viser une cuve fait pencher l'orbe et couler son flux vers
 * elle ; la choisir l'y déverse, et son liquide monte. */
function mbMontreVersement(): void {
  if (mbEtape !== 'bilan') return
  mbEtape = 'versement'
  mbVersementOuvertA = performance.now()
  mbFigeBilan()
  const b = mbBilanCourant
  if (!b) return
  const host = mbCartes()
  host.innerHTML = ''
  // le bilan est lu : le titre se replie et pose la question, une ligne
  // rappelle la salle — rien d'autre au-dessus des cuves. La question se
  // lit EN CLAIR, comme celle des salles (mbQuestion) : elle gardait le
  // titre replié, éteint, parce que grossie elle se cassait sur deux lignes
  // entre les bandes de la poutre — les bandes sont parties (21/11), et une
  // question posée au joueur ne se lit plus en gris
  mbScene.classList.add('mb-compact')
  mbEl('mb-releve').hidden = true
  mbQuestion('OÙ VERSER LE SURPLUS ?')
  mbEl('mb-choix').hidden = false
  mbEl('mb-choix-titre').textContent = `SALLE FRANCHIE · ${level.code} · ${rangDeSalle(b.pct).nom}`
  const cap = capBonbonne()
  const espace = Math.max(0, cap - run.bonbonneLiters)
  const verse = Math.min(b.surplus, espace)
  const spill = b.surplus - verse
  const pleine = espace < 0.01
  const prochain = prochainPalier(run.xp)
  const franchit = prochain !== null && run.xp + b.surplus >= prochain
  const fmt = (l: number): string => l.toFixed(2).replace('.', ',')
  const borne = (v: number): number => Math.max(0, Math.min(1, v))

  const scene = document.createElement('div')
  scene.className = 'mb-versement'
  const goutte = document.createElement('div')
  goutte.className = 'mb-goutte'
  goutte.innerHTML =
    `<span class="mb-flux mb-flux-g" aria-hidden="true"></span>` +
    `<span class="mb-flux mb-flux-d" aria-hidden="true"></span>` +
    `<span class="mb-goutte-corps"><b>${fmt(b.surplus)} L</b><i>SURPLUS</i></span>`

  // UNE CUVE À CHOISIR : son nom, la cuve rendue (dos, liquide, verre), un
  // chiffre. Le liquide se tient à son niveau d'avant ; un fantôme montre
  // jusqu'où le versement le portera (--mb-avant → --mb-apres). Les
  // phrases d'avant (à quoi sert la réserve, le palier suivant) passent
  // dans l'infobulle.
  const cuve = (
    o: 'reserve' | 'maitrise',
    html: string,
    i: number,
    niveau: number,
    apres: number,
    chiffre: string,
    pied: string,
    titre: string,
  ): { btn: HTMLButtonElement; liquide: HTMLElement | null } => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = `mb-dest mb-coupe mb-dest-${o}`
    btn.style.setProperty('--i', String(i))
    btn.title = titre
    btn.innerHTML =
      `<b class="mb-dest-nom">${o === 'reserve' ? 'RÉSERVE' : 'MAÎTRISE'}</b>` +
      `<span class="mb-dest-cuve"></span>` +
      `<b class="mb-dest-val">${chiffre}</b>` +
      pied
    const liquide = mbPoseCuve(btn.querySelector<HTMLElement>('.mb-dest-cuve')!, html)
    liquide?.style.setProperty('--mb-niveau', niveau.toFixed(3))
    liquide?.style.setProperty('--mb-avant', niveau.toFixed(3))
    liquide?.style.setProperty('--mb-apres', apres.toFixed(3))
    return { btn, liquide }
  }

  // la RÉSERVE : la bonbonne de route, et ce que le surplus y ajoute
  const res = cuve(
    'reserve',
    cuveHTML('reserve', 'mb-v-res'),
    0,
    borne(run.bonbonneLiters / Math.max(0.01, cap)),
    borne((run.bonbonneLiters + verse) / Math.max(0.01, cap)),
    pleine ? 'PLEINE' : `${fmt(run.bonbonneLiters + verse)} L`,
    !pleine && spill > 0.01 ? `<em class="mb-dest-plus">+${fmt(spill)} L → MAÎTRISE</em>` : '',
    pleine
      ? `Réserve pleine (${cap} / ${cap} L) — tout le surplus ira à la maîtrise`
      : `Réserve : ${fmt(run.bonbonneLiters)} → ${fmt(run.bonbonneLiters + verse)} L sur ${cap} L — à reverser dans le corps, en pleine salle` +
        (spill > 0.01 ? ` ; ${fmt(spill)} L d’excédent vers la maîtrise` : ''),
  )
  const cb = res.btn
  if (pleine) {
    // le bocal plein grisé : on le voit, on ne le choisit pas
    cb.classList.add('mb-pauvre')
    cb.disabled = true
  }

  // la MAÎTRISE : la colonne et ses anneaux — un siège par palier à venir ;
  // celui que le surplus franchirait luit
  const col = colonneMaitrise(run.xp)
  const mai = cuve(
    'maitrise',
    cuveHTML('maitrise', 'mb-v-mai'),
    1,
    niveauColonne(col, run.xp),
    niveauColonne(col, run.xp + b.surplus),
    `${virgule(run.xp + b.surplus, 1)} L`,
    franchit ? `<em class="mb-dest-plus mb-dest-ouvre">UN PALIER SE FRANCHIT — TIRAGE OUVERT</em>` : '',
    `Maîtrise : ${virgule(run.xp, 1)} → ${virgule(run.xp + b.surplus, 1)} L` +
      (prochain !== null ? `, palier à ${prochain} L` : ', table complète') +
      ' — chaque palier ouvre un tirage d’instrument',
  )
  const cx = mai.btn
  if (franchit) cx.classList.add('mb-dest-palier')
  cx.querySelector('.mb-cuve')?.insertAdjacentHTML('beforeend', anneauxHTML(col, run.xp, run.xp + b.surplus))

  // le bandeau replié dira où le surplus est parti (il le disait « livré »,
  // sans dire qu'il était versé, ni où)
  const noteVersement = (texte: string): void => {
    const v = mbEl('mb-verse')
    v.textContent = texte
    v.hidden = false
  }
  // LE DÉVERSEMENT : l'orbe part vers la cuve, son liquide monte, la voix
  // s'écoule — puis la maîtrise prend la scène, d'elle-même ou au geste
  // suivant. Un seul choix, une seule suite.
  let choixA: number | null = null
  let suite: (() => void) | null = null
  let suivi = false
  const enchaine = (): void => {
    if (suivi || !miseEnBonbonne || mbEtape !== 'versement') return // déjà fait, ou cérémonie fermée
    suivi = true
    suite?.()
  }
  const deverse = (cote: 'g' | 'd', c: { btn: HTMLButtonElement; liquide: HTMLElement | null }, teintes: string[], apres: () => void): void => {
    choixA = performance.now()
    suite = apres
    scene.dataset.verse = cote
    scene.dataset.vers = cote
    c.liquide?.style.setProperty('--mb-niveau', c.liquide.style.getPropertyValue('--mb-apres'))
    sonCeremonie('deversement')
    mbEclate(c.btn.querySelector('.mb-dest-cuve'), { n: 36, teintes, vitesse: 320, gravite: 700 })
    mbTimers.push(window.setTimeout(enchaine, sansAnimation() ? 250 : MB_DEVERSE_MS))
  }
  // UN SEUL ÉCOUTEUR pour tout geste dans la scène : le clic, Entrée et
  // Espace sur une cuve (le bouton en fait un clic), A à la manette (qui
  // clique la cuve visée). Avant le choix, il choisit ; pendant le
  // déversement, il enchaîne — sauf sous le geste qui vient d'ouvrir ou de
  // choisir (ceremonie.ts, gesteAuVersement)
  scene.addEventListener('click', (e) => {
    const geste = gesteAuVersement(performance.now(), mbVersementOuvertA, choixA)
    if (geste === 'ignore') return
    if (geste === 'enchaine') {
      enchaine()
      return
    }
    const btn = (e.target as Element).closest('button')
    // LES DEUX CRÉDITS TOMBENT AU CLIC, seule la mise en scène attend :
    // la maîtrise créditée à l'enchaînement (≤ 800 ms) se perdait si la
    // cérémonie se fermait entre-temps (un essai du pupitre), la réserve non
    const avantXp = run.xp
    if (btn === cb && !cb.disabled) {
      run.bonbonneLiters = Math.min(cap, run.bonbonneLiters + verse)
      run.xp += spill
      noteVersement(spill > 0.01 ? `→ réserve, ${fmt(spill)} L à la maîtrise` : '→ versé à la réserve')
      deverse('g', res, MB_EAU, () => mbVerseXp(avantXp))
    } else if (btn === cx) {
      run.xp += b.surplus
      noteVersement('→ versé à la maîtrise')
      deverse('d', mai, MB_MENTHE, () => mbVerseXp(avantXp))
    }
  })

  // LA VISÉE fait pencher l'orbe et couler son flux vers la cuve : le
  // survol, la manette (pad-vise) ou les flèches du clavier (Tab est mort
  // dans la cérémonie : la table des commandes en fait le dossier) — pas
  // le focus que la scène pose elle-même à l'ouverture
  const vise = (cote: 'g' | 'd' | ''): void => {
    if (choixA !== null) return // l'orbe déversée ne se redresse ni ne se retourne
    if (cote) scene.dataset.vers = cote
    else delete scene.dataset.vers
  }
  // le contour d'eau des deux cuves — pas de la réserve pleine : on la
  // voit, on ne la vise pas
  for (const btn of [cb, cx]) if (!btn.disabled) mbEauAuChoix(btn, () => scene.dataset.verse !== undefined)
  for (const [btn, cote] of [[cb, 'g'], [cx, 'd']] as const) {
    for (const ev of ['pointerenter', 'pad-vise'] as const)
      btn.addEventListener(ev, () => { if (!btn.disabled) vise(cote) })
    btn.addEventListener('focusin', () => { if (!btn.disabled && !mbFocusOuverture) vise(cote) })
    for (const ev of ['pointerleave', 'focusout', 'pad-quitte'] as const)
      btn.addEventListener(ev, () => vise(''))
  }
  // les FLÈCHES passent d'une cuve à l'autre (la manette a sa croix) ; la
  // réserve pleine reste hors d'atteinte
  scene.addEventListener('keydown', (e) => {
    const vers = e.key === 'ArrowLeft' ? cb : e.key === 'ArrowRight' ? cx : null
    if (!vers || vers.disabled) return
    e.preventDefault()
    vers.focus({ preventScroll: true })
  })
  scene.append(cb, goutte, cx)
  host.appendChild(scene)
  // le levier du bilan, qui avait le focus, vient de disparaître : le focus
  // passe à la première cuve offerte — Entrée, Espace et la manette
  // trouvent une cible, sans que le geste qui a ouvert ne la presse
  mbFocusOuverture = true
  scene.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true })
  mbFocusOuverture = false
}

// ---- LE PALIER : la COLONNE DE MAÎTRISE coule, palier par palier ----
// La colonne du versement, en grand. Le liquide monte dans la fenêtre de
// paliers que la coulée a figée à son départ (colonneMaitrise.ts,
// couleeColonne) ; chaque palier franchi brise son anneau, fait sauter le
// compte et tamponne « PALIER n — TIRAGE OUVERT ». Plus de trois paliers
// d'une coulée : la colonne se vide et se réarme sur les suivants.
// Repliée (fin de salle), une barre mince dit où l'on en est du segment.

/** Le segment de la barre mince : dernier palier atteint → prochain. */
function mbSegmentXp(xp: number): { base: number; cible: number | null } {
  let base = 0
  for (const p of PALIERS_XP) {
    if (xp >= p) base = p
    else return { base, cible: p }
  }
  return { base, cible: null }
}

/** Le liquide de la colonne du palier : il vient de cuveHTML, la coque ne
 *  le porte pas — on le cherche dans son alvéole. */
function mbEtalLiquide(): HTMLElement | null {
  return mbEl('mb-etal-colonne').querySelector<HTMLElement>('.mb-cuve-liquide')
}

/** Peint la maîtrise pour une valeur d'XP : le liquide dans la fenêtre
 *  `col` (celle que la coulée a figée), les litres, le compte des paliers
 *  et le prochain, la barre mince de la maîtrise repliée. */
function mbPeintEtal(xp: number, col: Colonne = colonneMaitrise(xp)): void {
  mbEtalLiquide()?.style.setProperty('--mb-niveau', niveauColonne(col, xp).toFixed(4))
  const seg = mbSegmentXp(xp)
  const part =
    seg.cible === null
      ? 1
      : Math.max(0, Math.min(1, (xp - seg.base) / (seg.cible - seg.base)))
  mbEl('mb-etal-barre').style.setProperty('--p', part.toFixed(4))
  mbEl('mb-etal-l').textContent = virgule(xp, 1)
  mbEl('mb-etal-pg').querySelector('b')!.textContent = String(
    paliersAtteints(xp),
  )
  const pd = mbEl('mb-etal-pd')
  pd.querySelector('b')!.textContent =
    seg.cible === null ? '★' : `${seg.cible} L`
  pd.querySelector('small')!.textContent =
    seg.cible === null ? 'complet' : 'prochain'
}

/** LA MAÎTRISE REPLIÉE : la coulée finie, elle tient sur une ligne. En
 *  grand, tampon « TIRAGE OUVERT » compris, elle restait en scène après le
 *  tirage — 160 px qui poussaient les portes sous le bas d'un écran de
 *  800 px, sous un tampon qui annonçait un tirage déjà pris. */
function mbJaugeMince(): void {
  const etal = mbEl('mb-etal')
  // le compte des paliers garde sa classe « saute » du dernier palier : la
  // colonne réaffichée, l'animation repartait — un PALIER doré qui
  // sautait encore en fin de salle, pour un palier franchi bien avant
  mbEl('mb-etal-pg').classList.remove('saute')
  etal.hidden = false
  etal.classList.add('mb-mince')
  mbEl('mb-etal-tampon').hidden = true
  mbEl('mb-etal-gain').hidden = true
  mbPeintEtal(run.xp)
}

/** LE RELEVÉ DE LA SALLE SE RETIRE : passé le choix de la porte, il parle
 *  d'une salle qui n'est plus le sujet. Il restait pourtant en tête des
 *  rencontres, des haltes et du plan — « SUPERFLUIDE · 4,50 L » au-dessus
 *  d'un Semblable endormi, puis d'un module qu'on venait de finir. */
function mbReleveHors(): void {
  mbEl('mb-releve').hidden = true
}

/** L'instant où le sceau du module touche la scène : 0,1 s de retard, puis
 *  55 % des 0,62 s de mb-sceau-tombe (l'image où il se plaque) — 441 ms,
 *  calculé sur la feuille (index.html, .mb-module-sceau), pas mesuré à
 *  l'écran. Le choc et le feu partent là. */
const MB_SCEAU_MODULE_MS = 440
/** LE BILAN DU MODULE. Le module épuisé, le plan se rouvrait d'office : rien
 *  ne marquait qu'un module venait de se finir, ni ce qu'on en rapportait.
 *  Ce temps-là le dit — les salles franchies et leur régime, le volume, la
 *  bourse, la mémoire, la maîtrise, les instruments, l'orbe — puis rend la
 *  main au plan. Un module sans salle (cache, halte) n'a rien traversé : le
 *  plan revient tout de suite, comme avant.
 *  La scène est celle du bilan de salle, à l'échelle du module : le SCEAU
 *  du module en héros (il tombe, comme celui du rang), le nom à sa gauche,
 *  le volume à sa droite ; dessous, une rangée de petits sceaux de rang, un
 *  par salle, teintés de leur régime ; puis les cartouches ; un levier. */
function mbMontreBilanModule(): void {
  const m = moduleEnCours()
  const r = run.recolte
  if (!m || m.niveaux <= 0 || r.salles.length + r.haltes === 0) {
    mbMontreCarte('suite')
    return
  }
  mbEtape = 'module'
  mbScene.classList.remove('mb-large')
  mbScene.classList.add('mb-compact')
  mbReleveHors()
  mbEl('mb-choix-titre').textContent = `DESCENTE ${voieRang} / ${longueurRun()} · CE QUE LE MODULE A RENDU`
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  mbEl('mb-choix').hidden = false
  const host = mbCartes()
  host.innerHTML = ''
  mbQuestion('MODULE TRAVERSÉ')
  const nSalles = r.salles.length
  const sous = [
    carte.types[m.type].toLowerCase(),
    `${nSalles} salle${nSalles > 1 ? 's' : ''} franchie${nSalles > 1 ? 's' : ''}`,
    r.haltes > 0 ? `${r.haltes} rencontre${r.haltes > 1 ? 's' : ''} ou halte${r.haltes > 1 ? 's' : ''}` : '',
    m.cran > 0 ? `confinement +${m.cran}` : '',
  ].filter(Boolean)
  const gains = gainsDeModule({
    recolte: r,
    bourseCl: condensat,
    memoireSolde: records.memoire(),
    instruments: run.instruments,
    nomInstrument: (id) => {
      const d = carteDef(id)
      return d ? { nom: d.nom } : null
    },
    paliers: paliersAtteints(run.xp),
  })
  // le VOLUME est le grand chiffre de la scène, à droite du sceau — les
  // autres gains suivent en cartouches
  const livre = gains.find((g) => g.cle === 'livre')
  const bloc = document.createElement('div')
  bloc.className = 'mb-module'
  bloc.innerHTML =
    // le sceau rendu (acier neutre) prend sa teinte dans la feuille : celle
    // de la dernière salle reste sur le voile (--mb-rang)
    `<div class="mb-module-sceau mb-sceau">${sceauHTML('module')}</div>` +
    `<div class="mb-module-nom"><b>${htmlSafe(m.nom)}</b><small>${htmlSafe(sous.join(' · '))}</small></div>` +
    (livre
      ? `<div class="mb-module-total"><small>${htmlSafe(livre.nom)}</small><b>${htmlSafe(livre.valeur)}</b></div>`
      : '') +
    // une salle = un petit sceau de son rang, à la teinte de son régime ; le
    // nom du régime (SUPERFLUIDE…) passe dans l'infobulle et la lecture
    // d'écran, le code et les litres restent écrits
    `<ol class="mb-module-salles" aria-label="Les salles franchies">` +
    pastillesDeSalles(r)
      .map(
        (p, i) =>
          `<li class="mb-salle" style="--mb-rang:${p.teinte};--i:${i}" title="${htmlSafe(p.nom)}">` +
          `<span class="mb-salle-sceau mb-sceau" role="img" aria-label="${htmlSafe(p.nom)}">${sceauHTML(p.rang)}</span>` +
          `<span class="mb-salle-code">${htmlSafe(p.code)}</span><b class="mb-salle-l">${p.litres}</b></li>`,
      )
      .join('') +
    `</ol>` +
    `<div class="mb-gains">` +
    gains
      .filter((g) => g !== livre)
      .map((g, i) => cartoucheHTML(g, i))
      .join('') +
    `</div>`
  host.appendChild(bloc)
  // LE SCEAU TOMBE : le choc, le flash et le feu partent à son impact
  // (MB_SCEAU_MODULE_MS), pas à l'ouverture. Passé avant, le minuteur ne
  // fait plus rien.
  const sceau = bloc.querySelector('.mb-module-sceau')
  mbTimers.push(
    window.setTimeout(() => {
      if (mbEtape !== 'module') return
      mbFlash()
      mbSecousse(0.7)
      sonCeremonie('sceau', 1)
      bande.ponctuation('sting-record', 0.6)
      mbEclate(sceau, {
        n: 70, teintes: [...MB_MENTHE, ...MB_OR], vitesse: 420, gravite: 480, forme: 'confetti', duree: 1.4, taille: 6,
      })
    }, sansAnimation() ? 0 : MB_SCEAU_MODULE_MS),
  )
  // LE LEVIER a le focus dès l'ouverture : Entrée, Espace et A le pressent,
  // le clic aussi. Le geste qui a fermé l'étape d'avant (A martelé, double
  // clic) le trouverait sous lui : il ne compte pas (game/ceremonie.ts).
  const ouvertA = performance.now()
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'mb-levier mb-module-levier'
  mbEauAuBouton(btn, MB_EAU_VERBE)
  btn.textContent = 'CHOISIR LA COURSIVE SUIVANTE ▸'
  btn.addEventListener('click', () => {
    if (btn.disabled || gesteTropTot(performance.now(), ouvertA)) return
    btn.disabled = true
    sonCeremonie('levier')
    mbMontreCarte('suite')
  })
  host.appendChild(btn)
  btn.focus({ preventScroll: true })
}

/** L'heure d'ouverture du palier : le geste qui vient de finir le versement
 *  (le second clic d'un double clic, le A suivant d'une rafale) ne le passe
 *  pas — la garde des 400 ms du versement (ceremonie.ts, gesteTropTot). */
let mbEtalOuvertA = -Infinity
/** Ce que le levier fait au palier : finir la coulée d'un coup. Posé par
 *  mbAnimeEtalonnage, repris par le premier geste qui le passe. */
let mbEtalSaute: (() => void) | null = null

/** LA COLONNE COULE de `depart` à `arrivee` : le liquide monte, les litres
 * roulent, chaque palier franchi brise son anneau et se tamponne, puis
 * `onDone` enchaîne — d'elle-même, ou au premier geste (mbSauteEtalonnage). */
function mbAnimeEtalonnage(
  depart: number,
  arrivee: number,
  onDone: () => void,
): void {
  const etal = mbEl('mb-etal')
  etal.hidden = false
  etal.classList.remove('mb-mince') // la coulée se regarde en grand
  const tampon = mbEl('mb-etal-tampon')
  tampon.hidden = true
  const pg = mbEl('mb-etal-pg')
  pg.classList.remove('saute')
  const gainEl = mbEl('mb-etal-gain')
  const gain = arrivee - depart
  if (gain > 0.005) {
    gainEl.hidden = false
    // au même format que le total qu'il fait monter (« 4.5 L +4.50 L »)
    gainEl.textContent = `+${virgule(gain, 2)} L`
  } else {
    gainEl.hidden = true
  }
  // LA COLONNE DU VERSEMENT, en grand : la même cuve rendue, ses anneaux
  // sur les sièges. La fenêtre de paliers est figée au départ de la coulée
  // (couleeColonne) : l'anneau qu'on brise ne quitte pas son siège
  const troncons = couleeColonne(depart, arrivee)
  const hote = mbEl('mb-etal-colonne')
  mbPoseCuve(hote, cuveHTML('maitrise', 'mb-etal-fluide'))
  const anneaux = (col: Colonne, xp: number): void => {
    const cuve = hote.querySelector('.mb-cuve')
    cuve?.querySelectorAll('.mb-anneau').forEach((a) => a.remove())
    // ceux que la coulée va franchir luisent déjà
    cuve?.insertAdjacentHTML('beforeend', anneauxHTML(col, xp, arrivee))
  }
  anneaux(troncons[0]?.colonne ?? colonneMaitrise(depart), depart)
  mbPeintEtal(depart, troncons[0]?.colonne)
  // un filet sans palier ne se regarde pas couler ; un filet qui atteint un
  // palier, si : sinon le tirage s'ouvrait sur un palier jamais montré
  // (la colonne ne reste pas en grand au-dessus de ce qui suit)
  if (gain <= 0.005 && !troncons.some((t) => t.palier !== null)) {
    etal.hidden = true
    onDone()
    return
  }
  // LE LEVIER a le focus : Entrée, Espace et A le pressent, le clic aussi
  // — il finit la coulée d'un coup (mbSauteEtalonnage)
  const levier = mbEl('mb-passer')
  levier.hidden = false
  levier.focus({ preventScroll: true })
  mbEtalOuvertA = performance.now()
  let fini = false // la coulée est à son état final
  let parti = false // la suite est partie
  // LA SUITE : la colonne et son levier se retirent. En grand, la colonne
  // restait au-dessus du tirage et le poussait sous le bas d'un écran de
  // 720 px (730 px de scène pour 717 visibles, mesuré au banc) ; la fin
  // de salle la rappelle repliée (mbJaugeMince)
  // La POUTRE du palier part avec elle : son minuteur la gardait 1,65 s,
  // et un palier franchi en fin de coulée la faisait courir au-dessus des
  // cartes du tirage
  const part = (): void => {
    if (parti || !miseEnBonbonne || mbEtape !== 'etalonnage') return // déjà fait, ou cérémonie fermée
    parti = true
    mbEtalSaute = null
    levier.hidden = true
    etal.hidden = true
    mbEl('mb-palier-eclair').hidden = true
    onDone()
  }
  const finit = (attente: number): void => {
    fini = true
    mbTimers.push(window.setTimeout(part, attente))
  }
  // SAUTÉE, la coulée se pose à son état final (les anneaux franchis
  // brisés, le compte et le tampon à jour) et s'y tient le temps d'une
  // garde avant le tirage : le second geste d'une rafale tombe sur le
  // levier, qui ne fait plus rien — pas sur une carte du tirage
  mbEtalSaute = () => {
    if (!fini) {
      const fin = troncons[troncons.length - 1]?.colonne ?? colonneMaitrise(arrivee)
      anneaux(fin, arrivee)
      mbPeintEtal(arrivee, fin)
      if (paliersAtteints(arrivee) > paliersAtteints(depart)) {
        tampon.hidden = false
        tampon.textContent = `PALIER ${paliersAtteints(arrivee)} — TIRAGE OUVERT`
      }
    }
    finit(GARDE_GESTE_MS)
  }
  const liquide = mbEtalLiquide()
  // un tronçon : le liquide monte de t.de à t.a, la durée suit la part du
  // gain, bornée pour que ni un filet ni un torrent ne cassent le rythme
  const avance = (i: number): void => {
    if (fini) return
    const t = troncons[i]
    const duree = Math.max(450, Math.min(1400, ((t.a - t.de) / Math.max(0.001, gain)) * 1800))
    sonCeremonie('compteur', i === 0 ? 1 : 0.6)
    const t0 = performance.now()
    const anime = (): void => {
      if (fini || !miseEnBonbonne || mbEtape !== 'etalonnage') return // sautée, ou cérémonie fermée
      const u = Math.min(1, (performance.now() - t0) / duree)
      mbPeintEtal(t.de + (t.a - t.de) * douce(u), t.colonne)
      if (u < 1) {
        requestAnimationFrame(anime)
        return
      }
      const suite = i + 1 < troncons.length
      if (t.palier === null || t.siege === null) {
        finit(450)
        return
      }
      // PALIER FRANCHI : l'anneau de son siège se brise (la case brisée de
      // la planche, qui s'écarte), le compte saute, le tampon doré, la
      // ponctuation des records
      const no = paliersAtteints(t.palier)
      const anneau = hote.querySelectorAll<HTMLElement>('.mb-anneau')[t.siege] ?? null
      anneau?.classList.remove('mb-anneau-franchit')
      anneau?.classList.add('mb-anneau-brise', 'mb-anneau-casse')
      pg.classList.remove('saute')
      void pg.offsetWidth // relance l'animation CSS
      pg.classList.add('saute')
      tampon.hidden = false
      tampon.textContent = `PALIER ${no} — TIRAGE OUVERT`
      sonCeremonie('palier')
      bande.ponctuation('sting-record', 0.75)
      // LE « LEVEL UP » : la poutre traverse l'écran, le feu jaillit de
      // l'anneau et du compte, l'écran blanchit, la manette tremble
      mbPalierEclair(no)
      mbFlash()
      mbSecousse(0.8)
      mbEclate(anneau ?? hote, { n: 60, teintes: [...MB_MENTHE, ...MB_OR], vitesse: 300, gravite: 600, forme: 'confetti', duree: 1.6, taille: 6 })
      mbEclate(pg, { n: 90, teintes: MB_OR, vitesse: 520, gravite: 380, forme: 'etincelle', duree: 1.1, taille: 4 })
      if (suite) mbTimers.push(window.setTimeout(() => coule(i + 1), 850))
      else finit(1000)
    }
    requestAnimationFrame(anime)
  }
  // LA COLONNE SE RÉARME (plus de trois paliers d'une coulée) : la
  // fenêtre avance, les anneaux se reposent, le liquide se vide d'un trait
  // jusqu'à son nouveau niveau — puis il remonte
  const coule = (i: number): void => {
    if (fini) return
    const t = troncons[i]
    if (!t.rearme) {
      avance(i)
      return
    }
    anneaux(t.colonne, t.de)
    liquide?.classList.add('mb-vidange')
    mbPeintEtal(t.de, t.colonne)
    mbTimers.push(
      window.setTimeout(() => {
        liquide?.classList.remove('mb-vidange')
        avance(i)
      }, sansAnimation() ? 0 : 420),
    )
  }
  coule(0)
}

/** LE SAUT AU PALIER : le levier (qui a le focus), Entrée, Espace, A ou un
 *  toucher de la scène finissent la coulée d'un coup. Une fois : les gestes
 *  suivants d'une rafale ne trouvent plus rien à sauter ; et pas sous le
 *  geste qui vient de finir le versement. */
function mbSauteEtalonnage(): void {
  if (mbEtape !== 'etalonnage' || !mbEtalSaute) return
  if (gesteTropTot(performance.now(), mbEtalOuvertA)) return
  const saute = mbEtalSaute
  mbEtalSaute = null
  sonCeremonie('levier')
  saute()
}

/** LE PALIER TRAVERSE L'ÉCRAN : une poutre « PALIER n — TIRAGE OUVERT »
 *  entre par la gauche, tient au milieu, ressort à droite, par-dessus tout.
 *  Elle se retire d'elle-même ; un second palier dans la même coulée la
 *  relance. */
function mbPalierEclair(no: number): void {
  const poutre = mbEl('mb-palier-eclair')
  mbEl('mb-palier-eclair-no').textContent = `PALIER ${no}`
  poutre.hidden = true
  void poutre.offsetWidth // relance l'animation CSS si un palier suit l'autre
  poutre.hidden = false
  mbTimers.push(window.setTimeout(() => { poutre.hidden = true }, sansAnimation() ? 900 : 1650))
}

/** Fait COULER la colonne de maîtrise depuis l'XP d'avant le versement —
 * puis un tirage par palier franchi, sinon la suite de la cérémonie. L'XP
 * est déjà créditée au clic (mbMontreVersement) : la scène ne la touche
 * plus, une cérémonie fermée avant elle ne la perd plus. */
function mbVerseXp(avantXp: number): void {
  const litres = run.xp - avantXp
  const avant = paliersAtteints(avantXp)
  // LE TIRAGE GARANTI de la salle scellée s'ajoute aux paliers franchis ;
  // la prime est servie, elle s'éteint ici (les portes suivantes en posent
  // une autre ou aucune)
  mbTirageGaranti = run.primeSalle === 'tirage'
  mbDraftsRestants = paliersAtteints(run.xp) - avant + (mbTirageGaranti ? 1 : 0)
  run.primeSalle = null
  mbEtape = 'etalonnage'
  // le bilan est lu : il se replie en bandeau, la colonne prend la scène —
  // et le tirage qui suit tient dans l'écran du Deck sans ascenseur. Le
  // versement l'avait caché et avait posé sa question dans la poutre : le
  // bandeau revient rappeler la salle (et où le surplus est parti)
  mbScene.classList.add('mb-compact')
  mbEl('mb-releve').hidden = false
  mbEl('mb-titre').textContent = 'SALLE FRANCHIE'
  // les cuves du versement s'effacent : la colonne prend la scène
  mbEl('mb-choix-titre').textContent =
    litres > 0.005 ? 'LA MAÎTRISE MONTE' : 'MAÎTRISE'
  mbCartes().innerHTML = ''
  mbAnimeEtalonnage(avantXp, run.xp, () => {
    if (mbDraftsRestants > 0) mbMontreDraft()
    else mbApresRecompense()
  })
}

/** Le porte-cartes de la cérémonie, remis à neuf. Versement, tirage et
 * choix de salle le réemploient tour à tour : il ne doit rien garder de
 * l'étape précédente — ni disposition, ni mise en scène en cours. */
function mbCartes(): HTMLElement {
  const h = mbEl('mb-cartes')
  h.classList.remove('mb-draft', 'mb-isole', 'mb-elu', 'mb-station', 'mb-trio')
  h.style.removeProperty('--n')
  mbScene.classList.remove('mb-question')
  return h
}

/** LE GESTE QUI OUVRE LE TIRAGE N'EST PAS CELUI QUI CHOISIT. Le palier
 *  sauté tient sa garde, puis le tirage s'ouvre : un A martelé, un double
 *  clic qui durait au-delà tombaient sur une carte et la CHOISISSAIENT. Le
 *  tirage ignore à son tour les gestes de ses premières 400 ms (la règle et
 *  ses bornes : ceremonie.ts, gesteTropTot). L'heure d'ouverture, sur
 *  l'horloge du jeu. */
let mbDraftOuvertA = -Infinity

/** LES ÉTATS OUVERTS, ceux que la descente lit déjà pour ses salles : la
 *  glace avec la solidification tissée, la vapeur avec la vaporisation —
 *  verrous du scénario compris (cycle.ts, transfoTenue). */
function etatsOuverts(): EtatsOuverts {
  const acquis = records.eveilAcquis()
  const verrous = records.verrousCycle()
  return {
    glace: transfoTenue('solidification', acquis, verrous),
    vapeur: transfoTenue('vaporisation', acquis, verrous),
  }
}

/** Un TIRAGE d'instruments (palier franchi) : trois cartes, on en emporte
 * une — certaines payantes en condensat, jamais toutes. */
function mbMontreDraft(): void {
  mbEtape = 'draft'
  mbDraftOuvertA = performance.now()
  // LA COLONNE ET SON TAMPON S'EN VONT : en grand au-dessus des cartes, ils
  // poussaient le tirage sous le bas d'un écran de 720 px, sous un tampon
  // « TIRAGE OUVERT » qui n'apprenait plus rien. Le palier les retire déjà
  // en partant (part) ; le tirage ne compte pas sur lui pour ça
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  // la ligne de contexte dit d'où vient le tirage (ceremonie.ts,
  // titreDuTirage) ; et la BOURSE se lit là où l'on paie : une carte payante
  // se juge sur ce qu'on a
  mbEl('mb-choix-titre').textContent =
    `${titreDuTirage(paliersAtteints(run.xp), mbDraftsRestants, mbTirageGaranti)} · EN BOURSE : ${condensat} cL`
  const host = mbCartes()
  host.innerHTML = ''
  // LA QUESTION, EN GRAND, ET RIEN D'AUTRE AU-DESSUS DES CARTES. L'écran
  // gardait « SALLE FRANCHIE » éteint en titre, la consigne en petites
  // capitales dans la ligne de contexte, et le bandeau de la salle (le
  // régime, le volume et où il a été versé, la bourse, la mémoire) — tout
  // ce que le bilan et le palier venaient de dire. « Supprime les textes
  // dont les informations ont déjà été données sur l'écran d'avant », et la
  // consigne « en plus visible / grand » (le concepteur, 21/11) : elle
  // devient la question de l'étape, comme celle des salles
  mbQuestion('CHOISISSEZ VOTRE INSTRUMENT')
  mbReleveHors()
  // le CARNET DU SEMBLABLE ouvre une quatrième carte ; une carte d'un état
  // pas encore tissé ne se propose pas
  const cartes = tirageInstruments(
    Math.random,
    run.instruments,
    run.vies,
    VIES_MAX,
    3 + lev('cartes'),
    catalogueRecompenses(),
    etatsOuverts(),
  )
  const suite = (): void => {
    mbDraftsRestants -= 1
    if (mbDraftsRestants > 0) mbMontreDraft()
    else mbApresRecompense()
  }
  if (cartes.length === 0) {
    // plus rien au bassin (tout emporté, réserve pleine) : palier honoré
    mbDraftsRestants = 0
    mbApresRecompense()
    return
  }
  // les colonnes suivent le NOMBRE de cartes : le Carnet du Semblable en
  // ouvre une quatrième, qui passait jusqu'ici seule à la ligne
  host.classList.add('mb-draft')
  host.style.setProperty('--n', String(Math.min(4, cartes.length)))
  // LE TIRAGE SE RETOURNE : chaque carte arrive dos visible et pivote sur
  // sa face, l'une après l'autre — c'est le pli (`.mb-pli`) qui tourne,
  // portant deux faces : la carte `.crt` (le composant partagé avec
  // l'atelier) et son dos (`.mb-pli-dos`). Le survol isole et INCLINE
  // celle qu'on regarde ; au clavier ou à la manette, le focus fait le
  // même office que la souris — sauf le focus posé par le tirage lui-même.
  // LE CONTOUR D'EAU DE CHAQUE CARTE (ondeVue.ts) : visée, ses quatre
  // traits deviennent un filet d'eau — une goutte y tombe et fait le tour
  // de la carte, une houle le garde vivant tant qu'elle a le focus — et la
  // carte flotte sur des ressorts. Il remplace l'inclinaison qui sautait
  // d'un pointermove à l'autre et se remettait à plat d'un coup (« ça fait
  // buggé, pas fluide », le concepteur, 22/11)
  const ondes = new Map<Element, OndeCarte>()
  const isole = (pli: HTMLElement | null): void => {
    host.classList.toggle('mb-isole', pli !== null)
    for (const c of host.children) {
      c.classList.toggle('mb-vise', c === pli)
      // la visée qui ne vient pas du pointeur (clavier, manette) ; le
      // pointeur, lui, pose sa goutte là où il franchit le bord (ondeVue.ts)
      if (c === pli) ondes.get(c)?.vise()
      else ondes.get(c)?.quitte()
    }
  }
  let elu = false
  // les FLÈCHES passent d'une carte à l'autre (la manette a sa croix ; Tab
  // est mort dans la cérémonie, la table des commandes en fait le dossier) ;
  // une carte trop chère reste hors d'atteinte. Écoutées sur chaque carte,
  // neuves à chaque tirage : le porte-cartes, lui, sert à toutes les étapes
  const fleches = (e: KeyboardEvent): void => {
    const pas = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!pas || elu) return
    const offertes = [...host.querySelectorAll<HTMLButtonElement>('.crt-draft:not(:disabled)')]
    const ici = offertes.indexOf(e.currentTarget as HTMLButtonElement)
    const vers = offertes[Math.max(0, Math.min(offertes.length - 1, ici + pas))]
    if (!vers) return
    e.preventDefault()
    vers.focus({ preventScroll: true })
  }
  cartes.forEach((carte, i) => {
    const def = carteDef(carte.id)
    if (!def) return
    const payable = carte.prix === 0 || condensat >= carte.prix
    const pli = document.createElement('div')
    pli.className = 'mb-pli'
    pli.style.setProperty('--i', String(i))
    pli.innerHTML =
      carteHTML(def, {
        variante: 'draft',
        bouton: true,
        prix: carte.prix,
      }) +
      // LE DOS, une vraie face peinte à 180° : le même corps que la face,
      // et l'icône du tirage, éteinte
      `<span class="mb-pli-dos" aria-hidden="true">${iconeCeremonieHTML('tirage')}</span>`
    const btn = pli.firstElementChild as HTMLButtonElement
    btn.style.setProperty('--i', String(i))
    if (!payable) {
      // trop chère : grisée, et hors d'atteinte du clic comme du focus
      btn.classList.add('mb-pauvre')
      btn.disabled = true
    }
    // l'eau AVANT les écouteurs de la visée : son pointerenter passe le
    // premier et pose la goutte là où le pointeur franchit le bord ; la visée qui suit
    // (isole) trouve la carte déjà visée et n'en jette pas une seconde
    ondes.set(pli, ondeCarte(btn, pli, sansAnimation))
    for (const ev of ['pointerenter', 'pad-vise'] as const)
      btn.addEventListener(ev, () => { if (!elu) isole(pli) })
    btn.addEventListener('focusin', () => { if (!elu && !mbFocusOuverture) isole(pli) })
    for (const ev of ['pointerleave', 'focusout', 'pad-quitte'] as const)
      btn.addEventListener(ev, () => { if (!elu) isole(null) })
    btn.addEventListener('keydown', fleches)
    // la carte tombée sur sa face claque, une par une : la voix d'une
    // cartouche qui se pose (le sting reste au choix)
    mbTimers.push(window.setTimeout(() => {
      if (mbEtape === 'draft' && !elu) sonCeremonie('cartouche', 0.6)
    }, sansAnimation() ? 0 : 500 + i * 200))
    btn.addEventListener('click', () => {
      if (elu) return
      // le geste qui a ouvert (le palier sauté, le choix du tirage
      // précédent) ne choisit pas : le second clic d'un double clic, le A
      // suivant d'une rafale tombent ici
      if (gesteTropTot(performance.now(), mbDraftOuvertA)) return
      if (!depenseCondensat(carte.prix)) return
      elu = true
      // LA CARTE ÉLUE s'embrase, les autres se retirent — puis la suite
      // l'eau se tait d'un coup : l'élan de l'élue est une animation, et le
      // contour qui ondulait encore ne doit rien ajouter à la sienne
      for (const o of ondes.values()) o.arrete()
      isole(null)
      host.classList.add('mb-elu')
      pli.classList.add('mb-elu-c')
      const fam = getComputedStyle(btn).getPropertyValue('--fam').trim() || '#63b7e6'
      mbEclate(btn, { n: 70, teintes: [fam, ...MB_EAU], vitesse: 420, gravite: 520, forme: 'confetti', duree: 1.4, taille: 6 })
      mbEclate(btn, { n: 40, teintes: [fam, '#ffffff'], vitesse: 600, gravite: 200, forme: 'etincelle', duree: 0.7, taille: 4 })
      mbSecousse(0.5)
      // le levier « vies » se consomme À L'INSTANT (une vie n'est pas un
      // facteur qu'on relit : elle se prend) ; tout le reste s'embarque
      const def = carteDef(carte.id)
      const gainVies = valeurLevier(def?.effets ?? [], 'vies')
      if (gainVies > 0) {
        run.vies = Math.min(VIES_MAX, run.vies + gainVies)
        majBoutonsRun()
      }
      if ((def?.effets ?? []).some((e) => e.levier !== 'vies'))
        run.instruments.push(carte.id)
      majInstrumentsUI()
      sonCeremonie('elu')
      bande.ponctuation('sting-record', 0.6)
      // l'embrasement dure 400 ms ; sans animation (réglage système), la
      // suite s'enchaîne quand même — le tirage reste jouable. Une
      // cérémonie fermée entre-temps (retour au hub) n'a plus de suite.
      window.setTimeout(() => {
        if (miseEnBonbonne) suite()
      }, sansAnimation() ? 0 : 420)
    })
    host.appendChild(pli)
  })
  // le levier du palier, qui avait le focus, vient de disparaître : le
  // focus passe à la première carte offerte — Entrée, Espace et la manette
  // trouvent une cible, sans que le geste qui a ouvert ne la presse, et
  // sans l'isoler : rien n'a été visé
  mbFocusOuverture = true
  host.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true })
  mbFocusOuverture = false
}

// ---- Le POOL de salles : le choix de la prochaine, après la récompense --
// Deux chemins, et il faut les distinguer. En VOIE (salles générées
// allumées, l'ordinaire), le choix se compose au rang : trois salles
// fabriquées et, si les tableaux écrits tiennent, un tableau PIOCHÉ dans le
// pool sur le trigramme du plan. Hors voie, le vieux chemin subsiste : les
// codes « 21XX-MMD » peuvent porter plusieurs tableaux au MÊME ordre, et le
// jeu en propose alors deux — sinon l'enchaînement reste linéaire.
let salleChoisie: LevelDef | null = null

/** Après la récompense : en VOIE SEMI-PROCÉDURALE, le tableau PIOCHÉ dans
 * le pool face aux salles générées ; sinon le choix du pool au rang, si
 * celui-ci offre deux tableaux — à défaut, la fin ordinaire. */
function mbApresRecompense(): void {
  // LA CARTE : le module épuisé, la coursive suivante se choisit sur le plan
  if (moduleFini(carte, carteRun)) {
    mbMontreBilanModule()
    return
  }
  mbMontreSallesDuModule()
}

/** LE RELEVÉ DES MANQUES du pool, gardé sur le poste : chaque porte
 *  générée faute de tableau de sa mécanique s'y compte. L'écran LA DESCENTE
 *  le montre ; un outil (essai, éditeur) ne note rien. */
function litManquesDuPoste(): Manque[] {
  try {
    return litManques(JSON.parse(coffre.stockage.getItem(CLE_MANQUES) ?? '[]'))
  } catch {
    return []
  }
}
function noteManqueDuPool(m: Omit<Manque, 'fois' | 'dernier'>): void {
  if (testLevel) return
  try {
    coffre.stockage.setItem(CLE_MANQUES, JSON.stringify(noteManque(litManquesDuPoste(), m)))
  } catch {
    // stockage indisponible : le relevé attendra
  }
}

/** Les salles du module en cours : la voie (générées + pioche du biome),
 *  ou le vieux choix du pool, ou la fin ordinaire. */
function mbMontreSallesDuModule(): void {
  const seq = playedLevels()
  // LA MINI-CARTE VIT SANS LES GÉNÉRÉES : générées coupées, ses portes
  // piochent toutes dans le pool (voir piocheDuPool). Elle ne se tait que
  // sans tissage, ou quand plus rien ne peut se proposer (ni générées ni
  // écrites) — là, le vieux choix du pool, ou la fin
  if (sallesGenerees() || (voiePlan.ecrites && carteRun.tissage)) {
    const duo = propositionsVoie(seq)
    if (duo) {
      mbMontreSallesVoie(duo)
      return
    }
  }
  const props = propositionsSalles(seq, levelIndex + (premiereSalleDeLaRun ? 1 : 2), seq.length, voieVues)
  if (props.length === 2) mbMontreSalles(props)
  else mbMontreFin()
}

/** LA CARTE DANS LA CÉRÉMONIE. Le module épuisé (ou le sas de lancement
 *  franchi), le plan de la station se déploie et la coursive suivante se
 *  choisit d'un clic — un module fermé dit l'orbe qui manque, un module
 *  hors de portée dit qu'aucune coursive n'y mène. Le module élu
 *  S'AGRANDIT (la scène zoome sur lui), puis ses salles se présentent en
 *  vignettes : un écran, deux temps, comme le concepteur l'a voulu. Un
 *  NŒUD (module sans salle) rouvre la carte aussitôt. */
function montreCarteRun(raison: 'depart' | 'suite'): void {
  miseEnBonbonne = true // tableauDone en découle : le sas du hub se tait
  mbBilanCourant = null
  mbVeil.hidden = false
  mbScene.classList.add('mb-compact')
  // pas de bilan au sas de lancement : le relevé n'a rien à dire, seul le
  // plan se montre — la bannière annonce la station
  mbEl('mb-releve').hidden = true
  mbQuestion('CHOISISSEZ LA COURSIVE')
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  mbEl('mb-choix').hidden = false
  mbMontreCarte(raison)
}

function mbMontreCarte(raison: 'depart' | 'suite'): void {
  mbEtape = 'carte'
  const ouvertA = performance.now() // la garde du geste qui l'ouvre (choisit)
  mbReleveHors()
  mbScene.classList.add('mb-large')
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  const m = moduleEnCours()
  mbEl('mb-choix-titre').textContent =
    raison === 'depart'
      ? 'LE SAS EST FRANCHI — CHOISISSEZ UNE COURSIVE'
      : m && choixModules(carte, carteRun, orbesAcquis()).every((x) => x.retour)
        ? `${m.nom} — CUL-DE-SAC : ON REVIENT SUR SES PAS`
        : m && m.niveaux > 0
          ? `${m.nom} TRAVERSÉ — CHOISISSEZ LA COURSIVE SUIVANTE`
          : `${m?.nom ?? 'NŒUD'} — UNE COURSIVE À CHOISIR`
  const host = mbCartes()
  host.innerHTML = ''
  mbQuestion('CHOISISSEZ LA COURSIVE')
  host.classList.add('mb-station')
  const orbes = orbesAcquis()
  const choix = choixModules(carte, carteRun, orbes)
  const scene = document.createElement('div')
  // un vrai cadre (.mb-coupe) : le coin coupé du verbe, et un filet
  scene.className = 'mb-station-carte mb-coupe'
  // LE CADRE DE L'ÉCRAN ÉPOUSE CELUI DU PLAN (dessinCarte, cadreCarte) : la
  // feuille le tenait à 1600 / 804, la taille d'une scène qui en fait 2100
  // depuis le 16/09 — le plan flottait dans un cadre qui n'était plus le sien
  const cadre = cadreCarte(carte, 'jeu')
  scene.style.setProperty('--cadre', `${cadre.w} / ${cadre.h}`)
  scene.innerHTML = dessinCarteSVG(carte, {
    mode: 'jeu',
    courant: carteRun.module,
    visites: carteRun.visites,
    selection: null,
    lienSelection: null,
    orbes,
    afficherTemp: true,
    retour: choix.find((x) => x.retour)?.module.id ?? null,
    revelations: carteRun.revelations,
  })
  const fiche = document.createElement('p')
  fiche.className = 'mb-station-fiche'
  // LA FICHE A TROIS LIGNES, TOUJOURS : le module, ce qu'on y trouve, la
  // route. Une fiche d'une ligne qui passait à trois au survol poussait la
  // carte vers le bas — l'écran « sautait » (revue du 16/09, soir). Chaque
  // ligne tient sur une ligne (points de suspension au-delà, le texte
  // entier en infobulle) : la carte ne bouge plus d'un pixel.
  const escF = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  // le nom d'une coursive conditionnelle vient de son badge (« ❄ glace ») :
  // à la ligne, son glyphe d'état devient l'icône peinte (l'emoji en repli) ;
  // l'infobulle, du texte seul, le garde
  const lignes = (a: string, b: string, c: string): void => {
    fiche.innerHTML = [a, b, c].map((t) => `<span title="${escF(t)}">${etatsEnIcones(escF(t))}</span>`).join('')
  }
  const ouvertes = choix.filter((x) => !x.orbeManquant).length
  const defaut = `${ouvertes} coursive${ouvertes > 1 ? 's' : ''} ouverte${ouvertes > 1 ? 's' : ''} · descente ${voieRang} / ${longueurRun()} salles`
  // « visez un module », pas « survolez une porte » : le plan montre des
  // modules, et ni le doigt ni la manette ne survolent
  const aideDefaut = [
    'visez un module allumé : ce qu’on y trouve, et la route la plus courte jusqu’à l’objectif se trace en blanc sur le plan',
    'ce qui s’éteint alors ne sera plus joignable par là — c’est ce que ce choix ferme',
  ] as const
  const litId = (e: Event): string | null =>
    (e.target as Element | null)?.closest?.('[data-mod]')?.getAttribute('data-mod') ?? null
  // LE SURVOL QUI PROJETTE : la route la plus courte depuis le module visé
  // jusqu'à l'objectif s'allume sur le plan — modules et coursives — et la
  // fiche la mesure. Le SVG n'est pas rebâti : des classes basculent, comme
  // sur l'écran LA STATION (rebâtir relancerait le halo et volerait le focus).
  const projette = (id: string | null): void => {
    for (const el of scene.querySelectorAll('.cs-projet, .cs-hors')) el.classList.remove('cs-projet', 'cs-hors')
    if (!id) return
    const p = projectionDepuis(carte, id)
    if (!p) return
    // CE QUI SE FERME : les modules que cette porte ne permet plus
    // d'atteindre s'éteignent — c'est ainsi que trois portes dont les
    // routes se rejoignent plus loin se distinguent quand même (revue du
    // 16/09 : la route projetée était la même pour les trois)
    const joignables = accessibles(carte, id)
    const hors = new Set<string>()
    for (const m of carte.modules)
      if (!joignables.has(m.id) && m.id !== carteRun.module && !carteRun.visites.includes(m.id)) {
        hors.add(m.id)
        scene.querySelector(`[data-mod="${CSS.escape(m.id)}"]`)?.classList.add('cs-hors')
      }
    // LES COURSIVES QUI S'Y RENDENT S'ÉTEIGNENT AVEC EUX : le même langage
    // que la mini-carte des voies — au survol d'une porte, ce qu'elle ferme
    // recule, le reste garde sa pleine intensité (revue du 25/09)
    carte.liens.forEach((l, k) => {
      if (hors.has(l.de) || hors.has(l.vers))
        scene.querySelector(`.cs-route[data-lien="${k}"]`)?.classList.add('cs-hors')
    })
    p.chemin.forEach((m, i) => {
      scene.querySelector(`[data-mod="${CSS.escape(m)}"]`)?.classList.add('cs-projet')
      if (i === 0) return
      const k = carte.liens.findIndex((l) => l.de === p.chemin[i - 1] && l.vers === m)
      if (k >= 0) scene.querySelector(`.cs-route[data-lien="${k}"]`)?.classList.add('cs-projet')
    })
  }
  const dit = (id: string | null, auDoigt = false): void => {
    // un « ? » révélé se lit sous sa nature ; non révélé, il garde son secret
    const mod = id ? moduleEffectif(carte, carteRun, moduleParId(carte, id)) : undefined
    const vise = mod && choix.some((c) => c.module.id === id) ? mod.id : null
    projette(vise)
    if (!mod) {
      lignes(defaut, aideDefaut[0], aideDefaut[1])
      return
    }
    const x = choix.find((c) => c.module.id === id)
    // LA FICHE PARLE COMME LE PLAN : le nom de la coursive, pas sa clé de
    // données (« coursive « alt » ouverte ») ; et pour un module qu'on ne
    // peut pas viser, pourquoi — plus loin sur la route, ou hors de portée
    // pour de bon (« aucune coursive n'y mène d'ici » répondait aux deux)
    const acces = x
      ? x.orbeManquant
        ? `verrouillé — orbe nécessaire : ${nomOrbe(x.orbeManquant)}`
        : x.retour
          ? 'revenir sur ses pas — l’objectif est hors de portée d’ici'
          : `${nomLien(carte, x.lien.type)} — ouverte`
      : ETATS_DITS[
          etatModule(carte, { courant: carteRun.module, visites: carteRun.visites, orbes, retour: choix.find((c) => c.retour)?.module.id ?? null }, mod.id)
        ]
    const projection = vise ? projectionDepuis(carte, vise) : null
    // CE QU'ON Y TROUVERA, par types : les mécaniques des salles, les
    // formes, les rencontres et les haltes de sa mini-carte — pas les
    // comptes (le concepteur, 16/09)
    const types = vise && mod.niveaux > 0 ? typesDuModuleVise(mod) : []
    const nature =
      mod.type === 'inconnu'
        ? 'nature inconnue — se révèle à l’entrée'
        : `${carte.types[mod.type].toLowerCase()} · ${mod.niveaux > 0 ? `${mod.niveaux} salle${mod.niveaux > 1 ? 's' : ''}` : 'sans salle'}`
    lignes(
      // visé au doigt : la consigne d'abord — en fin de ligne, les points de
      // suspension d'un écran étroit la mangeaient
      (auDoigt ? 'TOUCHEZ ENCORE POUR ENTRER ▸ ' : '') +
        `${mod.nom} · ${nature}` +
        (mod.cran > 0 ? ` · confinement +${mod.cran}, mémoire ×${primeMemoireDu(mod)}` : '') +
        ` · ${mod.temp}°C · ${acces}`,
      types.length ? `on y trouve : ${types.join(', ')}` : '',
      projection ? ditProjection(carte, projection) : '',
    )
  }
  dit(null)
  scene.addEventListener('pointerover', (e) => dit(litId(e)))
  scene.addEventListener('pointerout', () => dit(null))
  scene.addEventListener('focusin', (e) => dit(litId(e)))
  scene.addEventListener('pad-vise', (e) => dit(litId(e))) // la manette survole aussi
  let elu = false
  const elit = (x: (typeof choix)[number]): void => {
    if (elu) return
    elu = true
    const mod = x.module
    // LE ZOOM PART DU MODULE ÉLU, là où il est À L'ÉCRAN : calculé en parts de
    // la scène entière, il visait à côté dès que le plan n'emplit pas son
    // cadre (bandes du « meet ») — et plus encore depuis que le jeu cadre serré
    const fut = scene.querySelector(`[data-mod="${CSS.escape(mod.id)}"] .cs-bord`)?.getBoundingClientRect()
    const boite = scene.getBoundingClientRect()
    if (fut) scene.style.transformOrigin = `${(fut.left + fut.width / 2 - boite.left).toFixed(1)}px ${(fut.top + fut.height / 2 - boite.top).toFixed(1)}px`
    scene.querySelector(`[data-mod="${CSS.escape(mod.id)}"]`)?.classList.add('cs-sel')
    scene.classList.add('mb-station-zoom')
    dit(mod.id)
    bande.ponctuation('sting-collecte', 0.7)
    mbFlash()
    mbEclate(scene.querySelector(`[data-mod="${CSS.escape(mod.id)}"]`), { n: 50, teintes: MB_EAU, vitesse: 380, gravite: 300, forme: 'etincelle', duree: 0.8, taille: 4 })
    window.setTimeout(() => entreModuleRun(mod.id), sansAnimation() ? 0 : 420)
  }
  const choisit = (id: string | null): void => {
    // LE PLAN S'OUVRE DANS LE GESTE QUI CLÔT L'ÉTAPE D'AVANT (le levier de
    // « MODULE TRAVERSÉ », une halte, le don) : un A martelé retombait sur
    // le premier module et y entrait — un choix qui ne se reprend pas, pris
    // sans avoir vu le plan. Avant la visée : un toucher trop tôt ne vise pas
    if (gesteTropTot(performance.now(), ouvertA)) return
    if (!id) return
    const x = choix.find((c) => c.module.id === id)
    if (!x) {
      dit(id)
      return
    }
    if (x.orbeManquant) {
      dit(id)
      scene.classList.remove('mb-station-refus')
      void scene.offsetWidth
      scene.classList.add('mb-station-refus')
      return
    }
    // AU DOIGT, LE PREMIER TOUCHER VISE (game/porteArmee, viseePuisEntree) :
    // la fiche, la route et ce qui s'éteint se montrent, le second toucher entre
    if (!garde.clic(x.module.id)) {
      for (const el of scene.querySelectorAll('.cs-sel')) el.classList.remove('cs-sel')
      scene.querySelector(`[data-mod="${CSS.escape(x.module.id)}"]`)?.classList.add('cs-sel')
      dit(x.module.id, true)
      return
    }
    elit(x)
  }
  const garde = viseePuisEntree()
  scene.addEventListener('pointerdown', (e) => garde.pointeur(e.pointerType))
  scene.addEventListener('click', (e) => choisit(litId(e)))
  scene.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      choisit(litId(e))
    }
  })
  host.appendChild(scene)
  // LA LÉGENDE, là où le choix se prend : elle n'existait que sur l'écran LA
  // STATION, qu'on n'ouvre pas pendant la cérémonie
  const legende = document.createElement('ul')
  legende.className = 'mb-station-legende'
  legende.setAttribute('aria-label', 'Légende du plan')
  legende.innerHTML = legendeCarteHTML(carte)
  host.appendChild(legende)
  host.appendChild(fiche)
  centrePlanSurIci(scene)
}

/** SUR UN PETIT ÉCRAN LE PLAN SE FAIT DÉFILER (la feuille : .mb-station-carte,
 *  .st-plan) — il s'ouvre donc sur le module où l'on se tient, au tiers
 *  gauche : les portes qu'il ouvre sont à sa droite. Sans défilement (un
 *  écran de bureau, un Deck), rien ne bouge. */
function centrePlanSurIci(hote: HTMLElement): void {
  requestAnimationFrame(() => {
    const ici = hote.querySelector('.cs-courant .cs-bord')?.getBoundingClientRect()
    if (!ici) return
    const b = hote.getBoundingClientRect()
    if (hote.scrollWidth > hote.clientWidth) hote.scrollLeft += ici.left + ici.width / 2 - (b.left + b.width / 3)
    if (hote.scrollHeight > hote.clientHeight) hote.scrollTop += ici.top + ici.height / 2 - (b.top + b.height / 2)
  })
}

/** LA CACHE REND SON ORBE quand le module qui le recèle est ÉPUISÉ — une
 *  fois par poste, jamais sous un outil (rien de mérité ne s'écrit). Deux
 *  moments l'appellent, et il en faut deux : le sas de la dernière salle
 *  d'une cache qui se joue, ET l'entrée dans une cache SANS salle (une
 *  chambre au trésor, qu'on ouvre et qu'on quitte) — sans ce second appel,
 *  une cache à zéro niveau ne donnait jamais rien, en silence. */
function prendOrbeDuModule(): string | null {
  const mod = moduleEnCours()
  if (!mod?.orbe || !moduleFini(carte, carteRun)) return null
  // UN MODULE TISSÉ porte sa cache EN NŒUD de sa mini-carte (reglagesTissage,
  // coffre: !!m.orbe) : l'orbe se prend là, ou pas — le sas de la dernière
  // salle ne le donnait pas moins, et le nœud n'était plus un choix (revue
  // du 16/09). Seule une cache sans salle, ou un module d'avant les voies,
  // rend son orbe à l'épuisement.
  if (carteRun.tissage && mod.niveaux > 0 && mod.type !== 'coffre') return null
  // un orbe déjà en poche ou déjà tissé ne se gagne pas deux fois : la
  // cache se vide quand même, et le toast le dit tel quel
  const dejaTenu = records.aOrbe(mod.orbe) || records.eveilTient(mod.orbe)
  if (!records.videCache(mod.id, mod.orbe)) return null
  const nomOrbe = ORBES.find((o) => o.id === mod.orbe)?.nom ?? mod.orbe
  if (!dejaTenu) run.recolte.orbes.push(nomOrbe)
  toastFile.push(
    dejaTenu
      ? { nom: `LA CACHE EST VIDE — l’orbe ${nomOrbe}, vous l’aviez déjà`, icone: '🔮', sur: mod.nom }
      : { nom: `ORBE D’ESSENCE — ${nomOrbe.toUpperCase()}`, icone: '🔮', sur: `TROUVÉ DANS ${mod.nom}` },
  )
  majMemoireUI()
  // le nom de l'orbe VRAIMENT gagné : le relevé de la salle le montre en
  // tuile — le toast seul passait pendant que la médaille tombait
  return dejaTenu ? null : nomOrbe
}

/** Entrer dans un module de la carte : un nœud rouvre la carte, un biome
 *  présente ses salles. */
function entreModuleRun(id: string): void {
  const suivant = entreModule(carte, carteRun, id, orbesAcquis())
  if (!suivant) return
  carteRun = { ...suivant, tissage: graineTissage(id) }
  // LE « ? » SE RÉVÈLE à l'entrée — le même tirage pour tous les postes le
  // jour d'une descente du jour, sinon le hasard du poste
  carteRun = reveleInconnu(
    carte,
    carteRun,
    id,
    descenteDuJour() ? aleaDeGraine(`${new Date().toISOString().slice(0, 10)}@?${id}`) : Math.random,
  )
  // UN AUTRE MODULE, UN AUTRE COMPTE : la récolte repart de ce qu'on tient
  // en entrant — le bilan de fin de module ne dira que ce que CE module a rendu
  run.recolte = recolteNeuve(id, run.instruments, paliersAtteints(run.xp))
  const m = moduleEnCours()
  // LES HALTES, à la manière du marchand et du feu de camp de Slay the
  // Spire : l'ÉCONOMAT est une salle qu'on joue (la cérémonie se ferme, le
  // Semblable s'intercale tout de suite — economatForce prend la prochaine
  // salle quoi qu'il arrive), l'ALCÔVE DE REPOS pose son choix dans la
  // cérémonie même. Dans les deux cas, la carte se rouvre ensuite.
  if (m?.type === 'economat') {
    economatForce = true
    fermeMiseEnBonbonne()
    avanceSalle()
    return
  }
  if (m?.type === 'repos') {
    mbMontreRepos(m)
    return
  }
  if (m?.type === 'don') {
    mbMontreDon(m)
    return
  }
  if (moduleFini(carte, carteRun)) {
    // une CACHE SANS SALLE : on l'ouvre, on prend, la carte se rouvre
    if (!testLevel) prendOrbeDuModule()
    mbMontreCarte('suite')
    return
  }
  mbScene.classList.remove('mb-large')
  mbCartes() // ôte mb-station : la grille des vignettes reprend ses colonnes
  mbMontreSallesDuModule()
}

/** L'ALCÔVE DE REPOS : trois offres, une seule se prend — un second
 *  repos profond (de l'essence maximale), de la réserve (la bonbonne), du
 *  condensat (la bourse). Le choix se juge sur ce qu'on possède : une offre qui ne
 *  donnerait rien reste visible mais grisée. Puis la carte se rouvre.
 *  L'alcôve rendue en héros, les offres en cartouches (le glyphe de la
 *  donnée traduit par ICONE_DE_GLYPHE) ; prendre claque comme tout choix. */
function mbMontreRepos(m: ModuleCarte, suite: () => void = () => mbMontreCarte('suite')): void {
  mbEtape = 'repos'
  mbReleveHors()
  mbScene.classList.remove('mb-large')
  mbEl('mb-choix-titre').textContent = `${m.nom} — UNE SEULE OFFRE`
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  const host = mbCartes()
  host.innerHTML = ''
  // l'alcôve s'appelle REPOS : elle disait le type du module où elle se
  // tient — « ÉNIGME » pour une halte tirée en voie dans un module d'énigmes
  mbQuestion('REPOS')
  const offres = offresRepos(
    {
      essence: run.essence,
      bonbonne: run.bonbonneLiters,
      cap: capBonbonne(),
    },
    donsHalte(),
  )
  const halte = document.createElement('div')
  halte.className = 'mb-halte'
  halte.innerHTML = `<div class="mb-halte-heros">${iconeCeremonieHTML('repos')}</div><div class="mb-halte-offres"></div>`
  const rangee = halte.querySelector('.mb-halte-offres')!
  host.appendChild(halte)
  const ouvertA = performance.now()
  let elu = false
  offres.forEach((o, i) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = `mb-cartouche mb-offre mb-cartouche-${iconeDuGlyphe(o.icone) ?? 'offre'}` + (o.possible ? '' : ' mb-pauvre')
    mbEauAuBouton(btn, MB_EAU_OFFRE)
    btn.disabled = !o.possible
    btn.style.setProperty('--i', String(i))
    btn.innerHTML = offreHTML({ glyphe: o.icone, nom: o.nom, detail: o.detail })
    btn.addEventListener('click', () => {
      if (elu || gesteTropTot(performance.now(), ouvertA)) return
      elu = true
      if (o.id === 'profond') run.essence = Math.max(essencePlancher(), Math.min(1, run.essence + REPOS_ESSENCE))
      else if (o.id === 'reserve')
        run.bonbonneLiters = Math.min(capBonbonne(), run.bonbonneLiters + donsHalte().reserveL)
      else gagneCondensat(donsHalte().condensatCl)
      majBoutonsRun()
      sauveRun() // la halte prise s'écrit : une reprise ne la rejoue pas
      mbFlash()
      mbEclate(btn, { n: 50, teintes: MB_EAU, vitesse: 420, gravite: 400, forme: 'etincelle', duree: 0.8, taille: 4 })
      sonCeremonie('levier')
      suite()
    })
    rangee.appendChild(btn)
  })
  // Entrée, Espace et A trouvent la première offre qu'on peut prendre
  rangee.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true })
}

/** LE DON — une bonbonne oubliée dans une halte : une seule offre, on la
 *  prend, la carte se rouvre. De la réserve, ou du condensat si la
 *  bonbonne est pleine. L'objet rendu en héros, l'offre en cartouche. */
function mbMontreDon(m: ModuleCarte, suite: () => void = () => mbMontreCarte('suite')): void {
  mbEtape = 'repos'
  mbReleveHors()
  mbScene.classList.remove('mb-large')
  mbEl('mb-choix-titre').textContent = `${m.nom} — QUELQU’UN A LAISSÉ ÇA LÀ`
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  const host = mbCartes()
  host.innerHTML = ''
  mbQuestion('UNE HALTE — PRENEZ')
  const o = offreDon({ bonbonne: run.bonbonneLiters, cap: capBonbonne() }, donsHalte())
  const halte = document.createElement('div')
  halte.className = 'mb-halte'
  halte.innerHTML = `<div class="mb-halte-heros">${iconeCeremonieHTML('don')}</div><div class="mb-halte-offres"></div>`
  host.appendChild(halte)
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = `mb-cartouche mb-offre mb-cartouche-${iconeDuGlyphe(o.icone) ?? 'offre'}`
  mbEauAuBouton(btn, MB_EAU_OFFRE)
  btn.innerHTML = offreHTML({ glyphe: o.icone, nom: o.nom, detail: o.detail })
  const ouvertA = performance.now()
  let elu = false
  btn.addEventListener('click', () => {
    if (elu || gesteTropTot(performance.now(), ouvertA)) return
    elu = true
    if (o.id === 'reserve')
      run.bonbonneLiters = Math.min(capBonbonne(), run.bonbonneLiters + donsHalte().reserveL)
    else gagneCondensat(donsHalte().condensatCl)
    majBoutonsRun()
    sauveRun()
    mbFlash()
    mbEclate(btn, { n: 50, teintes: MB_EAU, vitesse: 420, gravite: 400, forme: 'etincelle', duree: 0.8, taille: 4 })
    sonCeremonie('levier')
    suite()
  })
  halte.querySelector('.mb-halte-offres')!.appendChild(btn)
  btn.focus({ preventScroll: true })
}

/** Une carte du choix de la voie. */
interface CarteVoie {
  /** null : la porte n'est pas une salle mais une RENCONTRE (evenements.ts) */
  lv: LevelDef | null
  cahier: CodeAtelier | null
  generee: boolean
  etiquette: string
  /** la voie de la mini-carte que cette porte ouvre — absente sans voies */
  voie?: number
  /** un nœud qui n'est PAS une salle : rencontre ou halte — aucun tableau */
  nature?: Exclude<NatureNoeud, 'salle'>
  /** la salle est SCELLÉE : plus dure d'un cran, elle paie plus au sas */
  prime?: PrimeNoeud
  /** la FAMILLE de la figure, pour une générée en figure : la porte la nomme */
  figure?: string
  /** le pool manquait pour cette porte : à noter au relevé quand le choix se
   *  prend (pas à chaque rendu des portes — une reprise les rebâtit) */
  manqueNote?: Omit<Manque, 'fois' | 'dernier'>
}

/** LA VOIE SEMI-PROCÉDURALE : le choix du rang suivant, tiré du PLAN de
 * descente (longueur, rampe de difficulté, moment par tiers). TROIS salles
 * générées, trois mécaniques — plus, quand les tableaux écrits tiennent, un
 * tableau PIOCHÉ dans le pool sur le trigramme du rang. Pool vide ou
 * tableaux écrits coupés : la descente est tout procédurale et continue
 * jusqu'au bout du plan. En DESCENTE DU JOUR, graine, mécaniques et pioche
 * viennent de la date : les mêmes salles pour tous les postes ce jour-là. */
function propositionsVoie(seq: LevelDef[]): CarteVoie[] | null {
  const rangSuivant = voieRang + 1 // la salle que le choix désigne, dans le plan
  if (rangSuivant > longueurRun()) return null // la fin se joue au sas
  const moment = momentAuRang(rangSuivant, planEffectif())
  // LE MODULE fait la salle : son cran monte la rampe, sa nature pose la
  // posture (dangers, faisceaux, cachette) — voir descenteCarte.ts
  const module = moduleEnCours()
  // le cran du module, plus les crans PROMIS par un événement (la station
  // s'est réveillée) — ceux-là se consomment à l'entrée de la salle
  const difficulte = Math.min(
    9,
    difficulteSousCran(diffAuRang(rangSuivant, planEffectif()), module) + run.confinementDu,
  )
  const jour = new Date().toISOString().slice(0, 10)
  const alea = descenteDuJour()
    ? aleaDeGraine(`${jour}@${rangSuivant}`)
    : Math.random
  // LE CYCLE tient aussi la voie : la descente ne propose jamais une salle
  // qui exige une transformation manuelle non tissée — mécaniques ET
  // maillons se restreignent aux liens que le joueur possède.
  const acquisCycle = records.eveilAcquis()
  const verrousCycle = records.verrousCycle()
  const solidTenue = transfoTenue('solidification', acquisCycle, verrousCycle)
  const vapoTenue = transfoTenue('vaporisation', acquisCycle, verrousCycle)
  const permises = mecaniquesPermises(solidTenue, vapoTenue)
  const masqueCycle = masquePermis(solidTenue, vapoTenue)
  // LA PIOCHE DU POOL remplace l'ordre figé. Le tableau écrit ne vient plus
  // de la POSITION suivante dans la bibliothèque : le plan dit ce qu'il veut
  // pour ce rang (le trigramme moment · mécanique · difficulté) et l'on tire
  // dans le pool le tableau qui s'en approche le plus, parmi ceux qu'on n'a
  // pas encore vus de la descente. Deux runs ne racontent plus la même
  // suite. Coupée au banc (« tableaux écrits »), la descente est TOUT
  // PROCÉDURALE : aucun tableau fait main ne se propose.
  const jouee = identiteAtelier(level)?.mecanique ?? null
  // LE BIOME du module : un tableau qui en porte un autre ne se propose pas
  // ici ; un tableau sans biome est universel (bibliothèque pas encore
  // réétiquetée) ; une salle générée prend le biome du module
  const biomeCourant = moduleEnCours()?.biome ?? ''
  const marqueBiome = (lv: LevelDef): LevelDef =>
    biomeCourant ? { ...lv, biome: biomeCourant } : lv
  const prisIci = new Set<string>()
  // un tableau qui EXIGE un état non tissé n'est pas jouable
  const jouable = (lv: LevelDef): boolean =>
    (!lv.biome || !biomeCourant || biomeEffectif(carte, lv.biome) === biomeCourant) &&
    (lv.exige ?? []).every((e) => (e === 'glace' ? solidTenue : vapoTenue))
  // les portes d'un même rang s'excluent entre elles (prisIci, plus bas) :
  // deux nœuds « écrits » pouvaient sinon montrer le même tableau
  const pioche = (): LevelDef | null => {
    const lv = piocheEcrite(seq, { moment, mecanique: 3, difficulte }, new Set([...voieVues, ...prisIci]), jouable, alea, jouee, voiePlan.poids)
    if (lv) prisIci.add(lv.code)
    return lv
  }
  // SANS SALLES GÉNÉRÉES (le réglage du plan coupé) : la mini-carte est la
  // même — mêmes nœuds, mêmes mécaniques, mêmes figures —, seule la SOURCE
  // change : derrière chaque porte, un tableau DÉJÀ ÉCRIT de la mécanique
  // du nœud, d'une autre mécanique si le pool n'en a plus, jamais deux
  // fois le même dans un choix ; le pool à sec se génère quand même (la
  // voie ne meurt jamais). Le concepteur, 16/09 : « le même système que
  // lorsque la génération est activée, mais des cartes déjà présentes ».
  // Et quand le pool n'a AUCUN tableau de la mécanique du nœud : sous
  // « générer si le pool manque », la porte se génère et LE MANQUE SE NOTE
  // (le relevé de l'écran LA DESCENTE dit au concepteur quoi écrire) ;
  // sinon elle pioche une autre mécanique, et ne se génère que le pool à sec.
  const piocheDuPool = (
    mec: CodeAtelier['mecanique'],
    diff = difficulte,
  ): { lv: LevelDef | null; manque: Omit<Manque, 'fois' | 'dernier'> | null } => {
    const exclus = new Set<string>([...voieVues, ...prisIci])
    const memeMecanique = (lv: LevelDef): boolean =>
      jouable(lv) && decodeCodeAtelier(lv.code)?.mecanique === mec
    const meme = piocheEcrite(seq, { moment, mecanique: mec, difficulte: diff }, exclus, memeMecanique, alea, null, voiePlan.poids)
    if (meme) {
      prisIci.add(meme.code)
      return { lv: meme, manque: null }
    }
    // le manque se NOTE quand le choix se prend (mbMontreSallesVoie), pas
    // ici : les portes se rebâtissent à chaque rendu, et une reprise de
    // sauvegarde recomptait le même trou (revue du 16/09)
    const manque = { biome: biomeCourant, mecanique: mec, moment, difficulte: diff, module: module?.id ?? '' }
    if (voiePlan.genereSiManque) return { lv: null, manque }
    const autre = piocheEcrite(seq, { moment, mecanique: 3, difficulte: diff }, exclus, jouable, alea, jouee, voiePlan.poids)
    if (autre) prisIci.add(autre.code)
    return { lv: autre, manque }
  }
  // LA MINI-CARTE À VOIES : les portes du rang sont les nœuds joignables
  // depuis celui qu'on vient d'ouvrir — chacun décidé au tissage (sa
  // mécanique, figure ou non, tableau du pool ou générée). Sans voies (un
  // outil, une carte d'avant), le choix historique tient : trois générées
  // et le pool en quatrième
  const mini = miniCarteDuModule()
  const portes: NoeudVoie[] = mini ? portesDuRang(mini, carteRun.niveau, derniereVoie(carteRun)) : []
  const ecrite = voiePlan.ecrites && portes.length === 0 ? pioche() : null
  const aEcrite = ecrite ? decodeCodeAtelier(ecrite.code) : null
  // la mécanique de la salle qu'on VIENT de jouer s'évite : la foulée varie
  const [mecaA, mecaB, mecaC] = mecaniquesDuChoix(
    aEcrite?.mecanique ?? null,
    alea,
    jouee,
    permises,
  )
  // le RÉGLAGE DU RANG (enseigner · éprouver · tordre) : la posture de la
  // salle générée — pureté du début, laby du milieu, contraste de la fin,
  // dangers différés — voyage dans le code (suffixe ~), l'identité tient
  const regl = reglageAuRang(rangSuivant, planEffectif())
  // LE MÉLANGE DES DEUX GÉNÉRATEURS : les salles à compartiments (le
  // système historique) et les FIGURES — dont les familles tirées des
  // tableaux de BOIZ. Le choix du rang en montre les deux : une figure au
  // début, deux dès que le milieu s'ouvre, les autres cartes en
  // compartiments. La famille se tire dans le vivier éligible (mémoires
  // tissées, mécanique de la carte, moment du plan).
  const modesFigure = figuresDuChoix(
    moment,
    alea,
    voiePlan.figuresDebut,
    voiePlan.figuresSuite,
  )
  const optionsDuRang = (
    mec: CodeAtelier['mecanique'],
    estFigure: boolean,
  ): OptionsGen => ({
    ...OPTIONS_DEFAUT,
    dangers: regl.dangers,
    laby: regl.laby,
    contraste: regl.contraste,
    familles: (regl.purete ? masqueMecanique(mec) : 127) & masqueCycle,
    figure: figureDeLaCarte(
      estFigure,
      moment,
      mec,
      solidTenue,
      vapoTenue,
      alea,
    ),
    ampleur: ampleurAuRang(rangSuivant, planEffectif()),
    // la TEMPÉRATURE du module fait le climat des dangers : froid ou chaud
    climat: climatDuModule(module),
    // la nature du module prime sur le réglage du rang — sauf les premiers
    // rangs sans danger, que la posture respecte (sansDanger)
    ...postureDuModule(module, regl.dangers === 1),
  })
  const variante = (n: number): string =>
    descenteDuJour()
      ? varianteDuJour(jour, rangSuivant * 10 + n)
      : Math.floor(Math.random() * 36 ** 4)
          .toString(36)
          .toUpperCase()
          .padStart(2, '0')
  const genere = (
    mecanique: CodeAtelier['mecanique'],
    n: number,
    estFigure: boolean,
    diff = difficulte,
  ): { lv: LevelDef; cahier: CodeAtelier; figure: number } | null => {
    const cahier: CodeAtelier = { moment, mecanique, difficulte: diff }
    // les options se tirent UNE FOIS par carte (la famille de figure est un
    // tirage) : les variantes de secours redonnent la même salle, pas une
    // autre famille — et l'étiquette de la carte reste vraie
    const opts = optionsDuRang(mecanique, estFigure)
    // une figure qui ne se prouve pas ne coûte pas la carte : le repli est
    // la salle à compartiments, le système historique
    for (const o of opts.figure !== 0 ? [opts, { ...opts, figure: 0 }] : [opts])
      for (let essai = 0; essai < 3; essai++) {
        try {
          return {
            lv: marqueBiome(genereNiveauAtelier(cahier, variante(n + essai * 3), o)),
            cahier,
            figure: o.figure,
          }
        } catch {
          // graine sans salle prouvée : on retire une variante voisine
        }
      }
    return null
  }
  // une figure s'annonce PAR SA FAMILLE : le joueur apprend à les
  // reconnaître d'un rang à l'autre, et le choix se prend sur la forme
  // autant que sur la mécanique
  const etiquettesGen = [
    'SALLE GÉNÉRÉE — INÉDITE, PROUVÉE',
    'SALLE GÉNÉRÉE — L’AUTRE MÉCANIQUE',
    'SALLE GÉNÉRÉE — LA TROISIÈME MÉCANIQUE',
  ]
  const etiquetteGeneree = (figure: number, i: number): string => {
    const fam = FIGURE_FAMILLES[figure - 2]
    return fam
      ? `SALLE GÉNÉRÉE — FIGURE : ${FIGURE_NOMS[fam].toUpperCase()}`
      : etiquettesGen[Math.min(i, etiquettesGen.length - 1)]
  }
  // la famille seule, pour la ligne courte de la porte (l'étiquette entière
  // passe dans l'infobulle)
  const figureDe = (figure: number): { figure?: string } => {
    const fam = FIGURE_FAMILLES[figure - 2]
    return fam ? { figure: FIGURE_NOMS[fam] } : {}
  }
  // LES PORTES DE LA MINI-CARTE : une carte par nœud joignable. Le nœud du
  // pool pioche à l'instant ; pool vide (tout vu, rien de jouable), il se
  // génère avec sa mécanique — la voie ne meurt jamais sur un pool sec
  if (portes.length > 0) {
    const cartes: CarteVoie[] = []
    for (const p of portes) {
      // UNE RENCONTRE ne se prépare pas : la porte dit qu'il y a quelque
      // chose, jamais quoi — l'événement se tire à l'ouverture, comme le
      // « ? » d'un Slay the Spire
      if (p.nature !== 'salle') {
        cartes.push({
          lv: null,
          cahier: null,
          generee: false,
          etiquette: NOMS_NOEUD[p.nature].etiquette,
          voie: p.voie,
          nature: p.nature,
        })
        continue
      }
      // LA PRIME : la salle scellée est plus dure d'un cran (borné à 9), et
      // la porte le dit avec ce qu'elle paie
      const diffPorte = p.prime ? Math.min(9, difficulte + 1) : difficulte
      const suffixePrime = p.prime ? ` · PRIME : ${NOMS_PRIME[p.prime].toUpperCase()}` : ''
      let ecr: LevelDef | null = null
      let manqueNote: Omit<Manque, 'fois' | 'dernier'> | null = null
      if (voiePlan.ecrites) {
        if (!sallesGenerees()) {
          const r = piocheDuPool(p.mecanique, diffPorte)
          ecr = r.lv
          manqueNote = r.manque
        } else if (p.ecrite) ecr = pioche()
      }
      const manque = manqueNote !== null
      if (ecr) {
        cartes.push({
          lv: ecr,
          cahier: decodeCodeAtelier(ecr.code),
          generee: false,
          // un tableau d'une AUTRE mécanique que le nœud : la porte le dit
          etiquette:
            (manque
              ? `TABLEAU DU POOL — PAS DE ${MECANIQUE_NOMS[p.mecanique].toUpperCase()} AU POOL`
              : 'TABLEAU DU POOL') + suffixePrime,
          voie: p.voie,
          ...(p.prime ? { prime: p.prime } : {}),
          ...(manqueNote ? { manqueNote } : {}),
        })
        continue
      }
      const g = genere(p.mecanique, 1 + p.voie, p.figure, diffPorte)
      if (g)
        cartes.push({
          lv: g.lv,
          cahier: g.cahier,
          generee: true,
          // générée FAUTE DE TABLEAU : le concepteur le lit sur la porte même
          etiquette:
            (manque
              ? `GÉNÉRÉE — LE POOL MANQUE (${MECANIQUE_NOMS[p.mecanique]})`
              : etiquetteGeneree(g.figure, p.voie)) + suffixePrime,
          ...figureDe(g.figure),
          voie: p.voie,
          ...(p.prime ? { prime: p.prime } : {}),
          ...(manqueNote ? { manqueNote } : {}),
        })
    }
    // une porte au moins : sinon le filet historique ci-dessous
    if (cartes.length >= 1) return cartes
  }
  // Sans voies, le choix porte TOUJOURS TROIS salles générées, trois
  // mécaniques — la suite écrite (si la séquence en offre une) s'y ajoute
  // en quatrième carte : la voie reste procédurale d'abord, l'écrite est
  // une option.
  const cartes: CarteVoie[] = []
  // le tableau pioché (déjà filtré sur ce qu'il EXIGE) ouvre le choix :
  // la voie reste procédurale d'abord, l'écrit est une option
  if (ecrite)
    cartes.push({
      lv: ecrite,
      cahier: aEcrite,
      generee: false,
      etiquette: 'TABLEAU DU POOL',
    })
  ;[mecaA, mecaB, mecaC].forEach((mec, i) => {
    const g = genere(mec, i + 1, modesFigure[i] ?? false)
    if (g)
      cartes.push({
        lv: g.lv,
        cahier: g.cahier,
        generee: true,
        etiquette: etiquetteGeneree(g.figure, i),
        ...figureDe(g.figure),
      })
  })
  // le FILET : si un tirage a échoué (graine ingrate), on balaie les
  // mécaniques restantes jusqu'à tenir la garantie — au moins UNE générée,
  // et trois tant que le générateur en donne
  if (cartes.filter((c) => c.generee).length < 3) {
    for (const mec of permises) {
      if (cartes.filter((c) => c.generee).length >= 3) break
      if (cartes.some((c) => c.generee && c.cahier?.mecanique === mec)) continue
      const gx = genere(mec, 5 + mec, modesFigure[cartes.filter((c) => c.generee).length] ?? false)
      if (gx)
        cartes.push({
          lv: gx.lv,
          cahier: gx.cahier,
          generee: true,
          etiquette: etiquetteGeneree(gx.figure, 0),
          ...figureDe(gx.figure),
        })
    }
  }
  // il faut au moins une porte pour continuer la descente ; une seule carte
  // reste un choix jouable (la séquence épuisée sur une graine ingrate)
  return cartes.length >= 1 ? cartes : null
}

/** La ligne de fiche de la mini-carte du choix en cours (rien sans elle). */

function mbMontreSallesVoie(cartes: CarteVoie[]): void {
  mbEtape = 'salles'
  // le CHANGEMENT DE STADE s'annonce : franchir un tiers du plan est un
  // événement de la descente, pas un détail de nomenclature
  const rangSuivant = voieRang + 1
  const stadeNeuf =
    voieRang >= 1 &&
    momentAuRang(rangSuivant, planEffectif()) !==
      momentAuRang(Math.max(1, voieRang), planEffectif())
      ? momentAuRang(rangSuivant, planEffectif()) === 2
        ? ' · LE MILIEU S’OUVRE'
        : ' · LA FIN S’OUVRE'
      : ''
  const m = moduleEnCours()
  mbEl('mb-choix-titre').textContent =
    // UNE LIGNE DE CONTEXTE, pas une phrase : le module (c'est son biome
    // qu'on traverse), la salle dans le module, le rang dans la descente.
    // Les mentions rares mais décisives restent, en quelques mots
    `${m?.nom ?? 'LA VOIE SE SÉPARE'} · SALLE ${Math.min(m?.niveaux ?? 1, carteRun.niveau + 1)}/${m?.niveaux ?? '?'}` +
    ` · DESCENTE ${rangSuivant}/${longueurRun()}` +
    // le CONFINEMENT SUPÉRIEUR s'annonce : plus dur, plus généreux
    ((m?.cran ?? 0) > 0 ? ` · CONFINEMENT +${m!.cran} · MÉMOIRE ×${primeMemoireDu(m)}` : '') +
    (run.confinementDu > 0 ? ` · STATION RÉVEILLÉE +${run.confinementDu}` : '') +
    (descenteDuJour() ? ' · DESCENTE DU JOUR' : '') +
    stadeNeuf
  // L'ÉTAPE ÉPURÉE : ni le relevé de la salle jouée, ni la jauge de
  // maîtrise, ni le rang des jauges, ni la consigne. Le joueur les a lus à
  // l'étape d'avant ; ici, ils empilaient ~180 px au-dessus des portes, qui
  // passaient sous le bas d'un écran de 720 ou 800 px (« la page déborde,
  // il y a trop d'informations », le joueur, 13/11)
  mbReleveHors()
  mbEl('mb-etal').hidden = true
  mbScene.classList.add('mb-compact')
  const host = mbCartes()
  host.innerHTML = ''
  // LA QUESTION en tête de scène : c'est la salle SUIVANTE qu'on choisit,
  // et il faut que ça se lise avant tout — le module et le rang de la
  // descente passent en ligne de contexte sous elle
  mbQuestion('CHOISISSEZ LA SALLE SUIVANTE')
  // trois portes : trois colonnes ; quatre (l'écrite en plus) : en rang
  host.classList.toggle('mb-trio', cartes.length === 3)
  // LA MINI-CARTE À VOIES du module, au-dessus des portes : le chemin déjà
  // ouvert, les portes de ce rang allumées, et ce qu'elles ouvrent ensuite
  // — on choisit une porte en voyant où elle mène
  const mini = miniCarteDuModule()
  if (mini && cartes.some((c) => c.voie !== undefined)) {
    const voies = document.createElement('div')
    voies.className = 'mb-voies'
    voies.innerHTML = dessinMiniCarteSVG(mini, {
      rang: carteRun.niveau,
      trace: carteRun.trace,
      portes: cartes.map((c) => c.voie).filter((v): v is number => v !== undefined),
    })
    // LA FICHE DE LA MINI-CARTE est partie : une ligne qui paraissait au
    // milieu de l'écran, au pied de la carte, à chaque porte ou case visée
    // (« VOIE DU HAUT · tableau du pool · ferme 10 cases ») — « du texte qui
    // apparaît au centre de la page quand on sélectionne un tableau, il
    // faut l'enlever » (le concepteur, 22/11). La carte dit déjà ce qu'une
    // porte ferme : elle l'éteint (allume, plus bas)
    host.appendChild(voies)
  }
  // LES MANQUES DU POOL se notent quand le choix se prend, une fois : ce
  // sont les trous que ce choix a réellement présentés au joueur
  let manquesNotes = false
  const noteLesManques = (): void => {
    if (manquesNotes) return
    manquesNotes = true
    for (const c of cartes) if (c.manqueNote) noteManqueDuPool(c.manqueNote)
  }
  cartes.forEach((c, i) => {
    const porte = c.nature
      ? mbPorteNoeud(
          i,
          c.etiquette,
          c.nature,
          () => {
            noteLesManques()
            if (c.voie !== undefined) carteRun = choisitVoie(carteRun, c.voie)
            ouvreNoeud(c.nature!)
          },
          c.voie,
        )
      : mbPorte(
          c.lv!,
          i,
          {
            etiquette: c.etiquette,
            cahier: c.cahier,
            voie: c.voie,
            ...(c.prime ? { prime: c.prime } : {}),
            ...(c.figure ? { figure: c.figure } : {}),
          },
          () => {
            noteLesManques()
            // la porte ouverte s'inscrit dans la trace : la salle suivante
            // ne s'ouvrira que depuis ce nœud de la mini-carte
            if (c.voie !== undefined) carteRun = choisitVoie(carteRun, c.voie)
            // LA PRIME DE LA PORTE : la salle scellée se jouera pour ce qu'elle paie
            run.primeSalle = c.prime ?? null
            // LE CONFINEMENT PROMIS EST SERVI : les trois portes ont été
            // fabriquées avec ces crans en plus, la dette s'éteint ici —
            // sinon la station resterait fâchée pour le reste de la run
            run.confinementDu = 0
            if (c.generee) {
              voieGenereeChoisie = c.lv
              noteSalleElue(c.lv!) // le butin retient l'élue : rejouable, publiable
            } else salleChoisie = c.lv
          },
        )
    // VISER UNE PORTE MONTRE CE QU'ELLE FERME sur la mini-carte : la
    // coursive qui y entre s'allume, son repère aussi, et ce que les autres
    // portes gardaient ouvert s'éteint comme s'éteindra ce que le choix
    // interdit — le survol est l'aperçu de l'après. Allumer tout ce qu'une
    // porte ouvre couvrait presque la grille en début de module : ce qui
    // décide, c'est ce qu'on perd (revue du 25/09).
    if (c.voie !== undefined && mini) {
      const voie = c.voie
      const portes = cartes.map((x) => x.voie).filter((v): v is number => v !== undefined)
      const allume = (oui: boolean): void => {
        const svg = host.querySelector('.mv-svg')
        if (!svg) return
        for (const el of svg.querySelectorAll('.mv-perdu, .mv-entree, .mv-vise'))
          el.classList.remove('mv-perdu', 'mv-entree', 'mv-vise')
        if (!oui) return
        const vient = derniereVoie(carteRun)
        const perdu = fermeParPorte(mini, carteRun.niveau, voie, portes, vient)
        for (const k of perdu.noeuds) {
          const [r, v] = k.split('-')
          svg.querySelector(`.mv-noeud[data-rang="${r}"][data-voie="${v}"]`)?.classList.add('mv-perdu')
        }
        for (const k of perdu.liens) svg.querySelector(`.mv-lien[data-lien="${k}"]`)?.classList.add('mv-perdu')
        const entree = cheminDePorte(mini, carteRun.niveau, voie, vient).entree
        if (entree) svg.querySelector(`.mv-lien[data-lien="${entree}"]`)?.classList.add('mv-entree')
        svg.querySelector(`.mv-noeud[data-rang="${carteRun.niveau}"][data-voie="${voie}"]`)?.classList.add('mv-vise')
        svg.querySelector(`.mv-repere[data-voie="${voie}"]`)?.classList.add('mv-vise')
      }
      for (const ev of ['pointerenter', 'focusin', 'pad-vise'] as const) porte.addEventListener(ev, () => allume(true))
      for (const ev of ['pointerleave', 'focusout', 'pad-quitte'] as const) porte.addEventListener(ev, () => allume(false))
    }
    host.appendChild(porte)
  })
}

function mbMontreSalles(props: LevelDef[]): void {
  mbEtape = 'salles'
  mbEl('mb-choix-titre').textContent = 'PAROI DU SAS OUVERTE — DEUX SALLES SE PROPOSENT'
  // la même épure que la voie : relevé et jauge ont été lus avant
  mbReleveHors()
  mbEl('mb-etal').hidden = true
  mbScene.classList.add('mb-compact')
  const host = mbCartes()
  host.innerHTML = ''
  mbQuestion('CHOISISSEZ LA SALLE SUIVANTE')
  props.forEach((lv, i) => {
    const c21 = decodeCode21(lv.code)
    host.appendChild(
      mbPorte(lv, i, { cahier: c21?.atelier ?? null }, () => {
        salleChoisie = lv
      }),
    )
  })
}

/** LA QUESTION de l'étape, en tête de scène : elle remplace « SALLE
 *  FRANCHIE » le temps du choix, en grand et en clair — ce qu'on attend du
 *  joueur doit se lire avant le reste. */
function mbQuestion(texte: string): void {
  mbEl('mb-titre').textContent = texte
  mbScene.classList.add('mb-question')
}

/** Les jauges de la fin ordinaire : la réserve, la bourse, les vies, la
 *  profondeur — une plaque chacune (un chiffre, un nom, l'icône rendue).
 *  Le choix de salle ne les montre plus (l'épure du 13/11). */
function mbJauges(): HTMLElement {
  const jauges = document.createElement('div')
  jauges.className = 'mb-jauges'
  jauges.innerHTML = [
    plaqueHTML({ cle: 'reserve', icone: 'reserve', valeur: `${virgule(run.bonbonneLiters)} / ${capBonbonne()} L`, nom: 'RÉSERVE' }, 0),
    plaqueHTML({ cle: 'condensat', icone: 'condensat', valeur: `${condensat} cL`, nom: 'BOURSE' }, 1),
    plaqueHTML({ cle: 'secours', icone: 'secours', valeur: `×${run.vies}`, nom: 'ÉCHANTILLONS' }, 2),
    plaqueHTML({ cle: 'profondeur', icone: 'profondeur', valeur: `${voieRang} / ${longueurRun()}`, nom: 'PROFONDEUR' }, 3),
  ].join('')
  return jauges
}

/** UNE PORTE : la salle proposée, plan en vitrine, repère dans l'angle,
 *  code, nom, UNE ligne courte — la difficulté, et la prime ou la figure
 *  quand il y en a — puis la mention ENTRER à la visée. L'étiquette longue
 *  (« SALLE GÉNÉRÉE — FIGURE : … », « TABLEAU DU POOL ») et la mécanique
 *  passent dans l'infobulle : en ligne, elles faisaient trois rangs de plus
 *  par porte, et la mécanique se lit déjà à l'icône de la mini-carte. Élue,
 *  elle S'OUVRE (elle grandit, blanchit, le feu jaillit, l'écran flashe)
 *  pendant que les autres se referment, puis `choisit` retient la salle et
 *  le sas mène à la suivante. Un second clic pendant l'ouverture ne compte
 *  pas : la porte est déjà prise. */
/** LES CONTOURS D'EAU des choix de la cérémonie, par élément : de quoi
 *  les arrêter tous quand l'un d'eux est pris. */
const mbOndes = new WeakMap<Element, OndeCarte>()

/**
 * LE CONTOUR D'EAU D'UN CHOIX taillé au chanfrein — une cuve du versement,
 * une porte de salle : « applique cela au choix du surplus et au choix de
 * la salle » (le concepteur, 22/11, après le contour d'eau du tirage).
 * Le bouton n'a pas de pli : la toile vit dedans, le contour court à 5 px
 * du bord (son clip-path rognerait ce qui déborde), et c'est lui qui penche
 * et flotte, avec sa propre perspective (ondeVue.ts, OptionsOnde). La visée
 * vient du pointeur (écouté par l'onde), du clavier (focusin — sauf le focus
 * que l'étape pose elle-même à l'ouverture) et de la manette (pad-vise).
 * Le choix fait (`choisi`), l'eau de toute la rangée se tait d'un coup :
 * l'élan de l'élue et la chute des autres sont des animations.
 */
function mbEauAuChoix(btn: HTMLElement, choisi: () => boolean): OndeCarte {
  // à 5 px du bord, des vagues à 60 % : le ruban reste dans les 10 px de
  // marge d'une porte (à pleine hauteur, il frôlait le code de la salle),
  // et ses crêtes ne touchent pas le bord qui les rognerait
  const o = ondeCarte(btn, btn, sansAnimation, { retrait: 5, amplitude: 0.6, flotte: -4, perspective: 1200 })
  mbOndes.set(btn, o)
  btn.addEventListener('focusin', () => { if (!mbFocusOuverture) o.vise() })
  btn.addEventListener('pad-vise', () => o.vise())
  for (const ev of ['focusout', 'pad-quitte'] as const) btn.addEventListener(ev, () => o.quitte())
  // après le tour de l'événement : le choix d'une cuve est décidé par
  // l'écouteur de la scène, qui passe APRÈS celui du bouton
  btn.addEventListener('click', () => {
    window.setTimeout(() => {
      if (!choisi()) return
      for (const frere of btn.parentElement?.children ?? []) mbOndes.get(frere)?.arrete()
    }, 0)
  })
  return o
}

function mbPorte(
  lv: LevelDef,
  i: number,
  o: {
    etiquette?: string
    cahier: CodeAtelier | null
    voie?: number
    prime?: PrimeNoeud
    figure?: string
  },
  choisit: () => void,
): HTMLButtonElement {
  const btn = document.createElement('button')
  btn.type = 'button'
  // le cadre de la cérémonie (.mb-coupe) : rien au repos, la visée le révèle
  btn.className = 'mb-porte mb-coupe'
  btn.style.setProperty('--i', String(i))
  // l'infobulle garde tout ce que la porte ne dit plus en ligne : le
  // concepteur y lit encore « GÉNÉRÉE — LE POOL MANQUE (…) »
  btn.title = [
    o.etiquette,
    o.cahier ? `${MOMENT_COURT[o.cahier.moment]} · ${MECANIQUE_NOMS[o.cahier.mecanique]}` : '',
  ]
    .filter(Boolean)
    .join(' — ')
  const ligne = [
    o.cahier ? `<i>DIFF ${o.cahier.difficulte}</i>` : '',
    o.prime ? `<i class="mb-porte-prime">PRIME ${htmlSafe(NOMS_PRIME[o.prime].toUpperCase())}</i>` : '',
    o.figure ? `<i>FIGURE ${htmlSafe(o.figure.toUpperCase())}</i>` : '',
  ].join('')
  btn.innerHTML =
    // ENTRER est le verbe de la porte (.mb-levier) : il ne paraît qu'à la
    // visée — et sur la porte armée au doigt, où porteArmee.ts y écrit
    // « TOUCHEZ ENCORE ». Au pied de la vitrine : dans l'angle du haut, il
    // couvrait le repère de la voie
    `<span class="mb-porte-vue">${mbNumeroPorte(i, o.voie)}<canvas width="440" height="252"></canvas>` +
    `<span class="mb-porte-entrer mb-levier">ENTRER ▸</span></span>` +
    `<b>${htmlSafe(lv.code)}</b><small>${htmlSafe(lv.name)}</small>` +
    (ligne ? `<span class="mb-porte-ligne">${ligne}</span>` : '')
  dessineMiniCarte(btn.querySelector('canvas') as HTMLCanvasElement, lv)
  // LA PORTE NAÎT DANS LE GESTE QUI CLÔT L'ÉTAPE D'AVANT : une halte, le
  // tirage, le levier de la cache posent les portes dans le même appel. Un A
  // martelé retombait sur la première porte (la cible disparue, la manette
  // reprend le premier élément), encore invisible à l'opacité 0 de son
  // entrée — une salle choisie sans avoir été vue. La garde passe AVANT
  // l'armement : un toucher trop tôt n'arme pas non plus
  const ouvertA = performance.now()
  const ouvre = armeAuToucher(btn, o.voie !== undefined)
  btn.addEventListener('click', () => {
    if (gesteTropTot(performance.now(), ouvertA)) return
    if (!ouvre()) return
    const host = btn.parentElement
    if (!host || host.classList.contains('mb-elu')) return
    host.classList.add('mb-elu')
    btn.classList.add('mb-elue')
    choisit()
    bande.ponctuation('sting-collecte', 0.7)
    mbFlash()
    mbSecousse(0.7)
    mbEclate(btn, { n: 80, teintes: MB_EAU, vitesse: 520, gravite: 260, forme: 'etincelle', duree: 0.9, taille: 4 })
    // la porte s'ouvre en 550 ms, puis on passe ; sans animation, tout de suite
    window.setTimeout(() => {
      if (!miseEnBonbonne) return
      fermeMiseEnBonbonne()
      avanceSalle()
    }, sansAnimation() ? 0 : 520)
  })
  mbEauAuChoix(btn, () => btn.classList.contains('mb-elue'))
  return btn
}

/** CE QUE DIT LA PORTE d'un nœud qui n'est pas une salle : l'étiquette de
 *  la voie, le titre, une phrase COURTE (une ligne sur la porte), le texte
 *  entier (l'infobulle), et l'icône de la planche de cérémonie en grand —
 *  l'objet rendu que la halte montrera en héros. C'était le symbole SVG de
 *  la mini-carte, agrandi : un pictogramme de plan, pas un objet. */
const NOMS_NOEUD: Record<
  Exclude<NatureNoeud, 'salle'>,
  { etiquette: string; titre: string; court: string; texte: string; ceremonie: IconeCeremonie }
> = {
  evenement: {
    etiquette: 'RENCONTRE',
    titre: 'SIGNAL',
    court: 'Quelque chose vit encore derrière.',
    texte: 'Quelque chose vit encore derrière cette porte. Le plan du module ne dit pas quoi.',
    ceremonie: 'rencontre',
  },
  economat: {
    etiquette: 'ÉCONOMAT',
    titre: 'LE SEMBLABLE',
    court: 'Il troque contre du condensat.',
    texte: 'Le comptoir du Sujet 12, derrière sa grille. Il troque contre du condensat.',
    ceremonie: 'economat',
  },
  repos: {
    etiquette: 'ALCÔVE',
    titre: 'REPOS',
    court: 'De l’essence, de la réserve ou du condensat.',
    texte: 'Une alcôve tiède. Un repos profond, de la réserve ou du condensat — un seul des trois.',
    ceremonie: 'repos',
  },
  don: {
    etiquette: 'BONBONNE',
    titre: 'UNE RÉSERVE OUBLIÉE',
    court: 'Une bonbonne laissée là.',
    texte: 'Quelqu’un a laissé sa bonbonne là et n’est jamais revenu la chercher.',
    ceremonie: 'don',
  },
  coffre: {
    etiquette: 'CACHE',
    titre: 'LA CACHE',
    court: 'Un orbe d’essence y dort.',
    texte: 'Une chambre close. Un orbe d’essence y dort depuis onze ans.',
    ceremonie: 'cache',
  },
  minijeu: {
    etiquette: 'MINI-JEU',
    titre: 'LA PESÉE',
    court: 'La précision paie en mémoire.',
    texte: 'Une cuve graduée. Versez-y exactement ce qu’elle demande — ni plus, ni moins. La précision paie en mémoire.',
    ceremonie: 'minijeu',
  },
}

/** LE NUMÉRO D'UNE PORTE : sur une mini-carte à voies, le REPÈRE de sa voie
 *  (▲ HAUT, ● MILIEU, ▼ BAS), le même signe que le bord de la mini-carte —
 *  « PORTE 2 » à côté de « VOIE 3 » obligeait à traduire. Sans voies, le
 *  rang de la porte, comme avant. */
function mbNumeroPorte(i: number, voie: number | undefined): string {
  const rep = voie !== undefined ? REPERES_VOIE[voie] : undefined
  return rep
    ? `<span class="mb-porte-no mb-porte-repere"><i>${rep.signe}</i> VOIE DU ${rep.nom}</span>`
    : `<span class="mb-porte-no">PORTE ${i + 1}</span>`
}

/** LA PORTE D'UN NŒUD SANS SALLE : elle ne montre aucun plan — il n'y a pas
 *  de tableau derrière. L'icône de la mini-carte en grand, le titre, la
 *  phrase. Pour une rencontre, on ne sait pas laquelle attend. */
function mbPorteNoeud(
  i: number,
  etiquette: string,
  nature: Exclude<NatureNoeud, 'salle'>,
  ouvre: () => void,
  voie?: number,
): HTMLButtonElement {
  const d = NOMS_NOEUD[nature]
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = `mb-porte mb-coupe mb-porte-ev mb-porte-${nature}`
  btn.style.setProperty('--i', String(i))
  // la même épure que la porte d'une salle : titre, phrase courte, une
  // ligne (l'étiquette) — le texte entier reste à l'infobulle
  btn.title = d.texte
  btn.innerHTML =
    `<span class="mb-porte-vue mb-ev-vue">${mbNumeroPorte(i, voie)}` +
    `<span class="mb-ev-objet">${iconeCeremonieHTML(d.ceremonie)}</span>` +
    `<span class="mb-porte-entrer mb-levier">ENTRER ▸</span></span>` +
    `<b>${htmlSafe(d.titre)}</b><small>${htmlSafe(d.court)}</small>` +
    `<span class="mb-porte-ligne mb-porte-ligne-ev"><i>${htmlSafe(etiquette)}</i></span>`
  // la même garde que la porte d'une salle (mbPorte) : le geste qui l'a
  // fait naître ne l'ouvre pas, et un toucher trop tôt ne l'arme pas
  const ouvertA = performance.now()
  const arme = armeAuToucher(btn, voie !== undefined)
  btn.addEventListener('click', () => {
    if (gesteTropTot(performance.now(), ouvertA)) return
    if (!arme()) return
    const host = btn.parentElement
    if (!host || host.classList.contains('mb-elu')) return
    host.classList.add('mb-elu')
    btn.classList.add('mb-elue')
    bande.ponctuation('sting-collecte', 0.7)
    mbFlash()
    window.setTimeout(() => {
      if (miseEnBonbonne) ouvre()
    }, sansAnimation() ? 0 : 420)
  })
  mbEauAuChoix(btn, () => btn.classList.contains('mb-elue'))
  return btn
}

/** OUVRIR UN NŒUD qui n'est pas une salle. La rencontre se tire et se
 *  joue dans la cérémonie ; l'ÉCONOMAT est une salle qu'on joue (la
 *  cérémonie se ferme, le Semblable s'intercale) ; l'alcôve, la bonbonne
 *  et la cache posent leur choix ou leur don dans la cérémonie. Tous
 *  reprennent ensuite le module là où il en est (mbApresHalte). */
function ouvreNoeud(nature: Exclude<NatureNoeud, 'salle'>): void {
  const m = moduleEnCours()
  switch (nature) {
    case 'evenement':
      mbMontreEvenement()
      return
    case 'economat':
      economatForce = true
      fermeMiseEnBonbonne()
      avanceSalle()
      return
    case 'repos':
      if (m) mbMontreRepos(m, mbApresHalte)
      return
    case 'don':
      if (m) mbMontreDon(m, mbApresHalte)
      return
    case 'coffre':
      if (m) mbMontreCache(m)
      return
    case 'minijeu': {
      // LE MINI-JEU se tire au catalogue, à la graine du module et du rang
      // (le même pour tous les postes en descente du jour) ; le trait du
      // couperet, sur le volume de départ que la salle donnera au corps —
      // l'essence rognée comprise
      const alea = aleaDeGraine(`${carteRun.tissage || graineRun()}@minijeu${carteRun.niveau}`)
      const quel = tireMiniJeu(alea)
      if (quel === 'palet') minijeuIntercalaire = salleMiniJeu(CODE_PALET, tableauPalet)
      else if (quel === 'rafales') minijeuIntercalaire = salleMiniJeu(CODE_RAFALES, tableauRafales)
      else if (quel === 'orbites') minijeuIntercalaire = salleMiniJeu(CODE_ORBITES, tableauOrbites)
      else if (quel === 'cibles') minijeuIntercalaire = salleMiniJeu(CODE_CIBLES, tableauCibles)
      else {
        const volumeL = volumeDepart(tableauCouperet(1)) * params.litersPerParticle
        minijeuIntercalaire = tableauCouperet(tireTrait(volumeL, alea))
      }
      minijeuForce = true
      fermeMiseEnBonbonne()
      avanceSalle()
      return
    }
  }
}

/** LE RÉSULTAT D'UN MINI-JEU : l'objet du mini-jeu rendu en héros (le
 *  couperet, le palet, les rafales, les orbites, les cibles), le verdict,
 *  la mémoire gagnée en plaque — puis le module reprend (mbApresHalte). */
function mbMontreResultatMiniJeu(r: NonNullable<typeof minijeuResultat>, suite: () => void): void {
  const res = r.note
  miseEnBonbonne = true
  mbBilanCourant = null
  mbVeil.hidden = false
  mbScene.classList.add('mb-compact')
  mbScene.classList.remove('mb-large')
  mbEl('mb-releve').hidden = true
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  mbEl('mb-choix').hidden = false
  mbEtape = 'repos'
  mbEl('mb-choix-titre').textContent = r.detail.toUpperCase()
  const host = mbCartes()
  host.innerHTML = ''
  mbQuestion(r.titre.split(' — ')[0])
  const halte = document.createElement('div')
  halte.className = 'mb-halte'
  halte.innerHTML =
    `<div class="mb-halte-heros">${iconeCeremonieHTML(level.minijeu?.type ?? 'couperet')}</div>` +
    `<b class="mb-halte-verdict">${htmlSafe(r.titre.split(' — ')[1] ?? '')}</b>` +
    (res.memoire > 0
      ? `<div class="mb-halte-puces">${plaqueHTML({ cle: 'memoire', icone: 'memoire', valeur: `+${res.memoire}`, nom: 'MÉMOIRE' }, 0)}</div>`
      : `<p class="mb-halte-rien">rien — le trait est loin</p>`)
  host.appendChild(halte)
  const ouvertA = performance.now()
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'mb-levier mb-halte-levier'
  mbEauAuBouton(btn, MB_EAU_VERBE)
  btn.textContent = 'REPRENDRE LA DESCENTE ▸'
  btn.addEventListener('click', () => {
    if (btn.disabled || gesteTropTot(performance.now(), ouvertA)) return
    btn.disabled = true
    mbFlash()
    mbEclate(btn, { n: 50, teintes: MB_EAU, vitesse: 420, gravite: 400, forme: 'etincelle', duree: 0.8, taille: 4 })
    sonCeremonie('levier')
    // le sting reste au verdict juste : c'est un record du trait
    if (res.verdict === 'juste') bande.ponctuation('sting-record', 0.6)
    suite()
  })
  halte.appendChild(btn)
  btn.focus({ preventScroll: true })
}

/** APRÈS UNE HALTE OU UNE RENCONTRE : le nœud est un nœud comme un autre,
 *  il consomme sa place dans le module et son rang dans la descente — sans
 *  quoi la longueur annoncée et la mini-carte ne parleraient plus du même
 *  chemin. Puis les portes suivantes, ou la carte si le module est épuisé. */
function mbApresHalte(): void {
  voieRang += 1
  carteRun = franchitSalle(carteRun)
  run.recolte.haltes += 1
  sauveRun()
  if (moduleFini(carte, carteRun)) mbMontreBilanModule()
  else mbMontreSallesDuModule()
}

/** LA CÉRÉMONIE S'OUVRE EN PLEINE RUN, sans bilan : après l'économat-nœud,
 *  dont le sas ne collecte rien, il faut rendre la main au module — les
 *  portes suivantes, ou la carte. Le miroir de montreCarteRun. */
function montreSuiteRun(): void {
  miseEnBonbonne = true
  mbBilanCourant = null
  mbVeil.hidden = false
  mbScene.classList.add('mb-compact')
  mbEl('mb-releve').hidden = true
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  mbEl('mb-choix').hidden = false
  mbApresHalte()
}

/** LA CACHE : l'orbe que le module recèle se prend ici, une fois par
 *  poste — la cache s'ouvre, dit ce qu'elle rend, et le module reprend.
 *  Le coffre rendu en héros, le récit dans un cadre de la station, l'orbe
 *  pris en plaque ; le levier claque comme un choix. */
function mbMontreCache(m: ModuleCarte): void {
  mbEtape = 'repos'
  mbReleveHors()
  mbScene.classList.remove('mb-large')
  mbEl('mb-choix-titre').textContent = `${m.nom} — UNE CHAMBRE CLOSE`
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  const host = mbCartes()
  host.innerHTML = ''
  mbQuestion('LA CACHE')
  const orbe = m.orbe ?? ''
  const nomOrbe = ORBES.find((o) => o.id === orbe)?.nom ?? orbe
  const dejaTenu = !!orbe && (records.aOrbe(orbe) || records.eveilTient(orbe))
  // sous un outil rien ne s'écrit ; sinon la cache se vide, une fois par poste
  const prise = !!orbe && !testLevel && records.videCache(m.id, orbe)
  if (prise) majMemoireUI()
  if (prise && !dejaTenu) run.recolte.orbes.push(nomOrbe)
  const texte = !orbe
    ? 'La chambre est vide. Quelqu’un est passé avant vous.'
    : prise
      ? dejaTenu
        ? `L’orbe ${nomOrbe} y dormait — vous l’aviez déjà. La chambre est vide désormais.`
        : `L’orbe d’essence de conscience — ${nomOrbe}. Il vous suit.`
      : 'Vous avez déjà ouvert cette cache sur ce poste : elle est vide.'
  const halte = document.createElement('div')
  halte.className = 'mb-halte mb-halte-a-recit'
  halte.innerHTML =
    `<div class="mb-halte-heros">${iconeCeremonieHTML('cache')}</div>` +
    `<div class="mb-ev-recit mb-ev-issue mb-coupe"><em>${htmlSafe(m.nom)}</em><p>${htmlSafe(texte)}</p></div>` +
    (prise && !dejaTenu
      ? `<div class="mb-halte-puces">${plaqueHTML({ cle: 'orbe', icone: 'orbe', valeur: nomOrbe, nom: 'ORBE D’ESSENCE' }, 0)}</div>`
      : '')
  host.appendChild(halte)
  // un orbe trouvé claque à l'ouverture, comme la cartouche d'un gain
  if (prise && !dejaTenu) {
    sonCeremonie('cartouche', 1)
    mbEclate(halte.querySelector('.mb-halte-puces .mb-cartouche'), { n: 40, teintes: ['#e58bff', '#eaf6ff', ...MB_MENTHE], vitesse: 300, gravite: 420, duree: 1, taille: 4 })
  }
  const ouvertA = performance.now()
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'mb-levier mb-halte-levier'
  mbEauAuBouton(btn, MB_EAU_VERBE)
  btn.textContent = 'REPRENDRE LA DESCENTE ▸'
  btn.addEventListener('click', () => {
    if (btn.disabled || gesteTropTot(performance.now(), ouvertA)) return
    btn.disabled = true
    mbFlash()
    mbEclate(btn, { n: 50, teintes: MB_EAU, vitesse: 420, gravite: 400, forme: 'etincelle', duree: 0.8, taille: 4 })
    sonCeremonie('levier')
    mbApresHalte()
  })
  halte.appendChild(btn)
  btn.focus({ preventScroll: true })
}

/** L'ÉTAT DE LA RUN que les offres d'un événement consultent — juste assez
 *  pour qu'une offre sache dire qu'elle ne donnerait rien. */
function etatJoueurEvenement(): EtatJoueur {
  return {
    bonbonne: run.bonbonneLiters,
    cap: capBonbonne(),
    vies: run.vies,
    viesMax: VIES_MAX,
    essence: run.essence,
    plancher: essencePlancher(),
    orbeAPrendre: ORBES.some((o) => !records.aOrbe(o.id) && !records.eveilTient(o.id)),
    inconnuALire: carte.modules.some(
      (m) => m.type === 'inconnu' && !carteRun.revelations[m.id],
    ),
    stationsEnPanne: stationsEnPanne(),
  }
}

/** Les stations du hub encore en panne, dans l'ordre du catalogue qui joue
 *  (la régie peut en retirer : une station retirée est debout d'office). */
function stationsEnPanne(): string[] {
  return avaries()
    .map((r) => r.id)
    .filter((id) => !stationDebout(id, records.estRepare(id)))
}

/** LES STATIONS RALLUMÉES DEPUIS LA DESCENTE, à annoncer au retour : la
 *  réparation est gravée sur-le-champ (records), le hub reconstruit les
 *  verra de lui-même ; cette liste ne sert qu'à DIRE au joueur, en rentrant,
 *  que c'est lui. Perdue au rechargement de l'onglet — le hub, lui, reste
 *  rallumé, et c'est l'essentiel. */
let stationsRallumeesEnRoute: string[] = []

/** APPLIQUER UNE ISSUE : chaque effet du vocabulaire d'evenements.ts tire
 *  sur un levier réel de la run. Rend les lignes à afficher — ce qu'on a
 *  VRAIMENT gagné, pas ce qui était promis (une réserve pleine ne rend pas
 *  la moitié d'une offre en silence). */
function appliqueEffets(effets: readonly EffetEvenement[]): string[] {
  const lignes: string[] = []
  for (const e of effets) {
    switch (e.quoi) {
      case 'bonbonne': {
        const avant = run.bonbonneLiters
        run.bonbonneLiters = Math.max(0, Math.min(capBonbonne(), run.bonbonneLiters + e.litres))
        const d = run.bonbonneLiters - avant
        lignes.push(`🫙 réserve ${d >= 0 ? '+' : ''}${d.toFixed(1).replace('.', ',')} L`)
        break
      }
      case 'condensat':
        if (e.cl >= 0) gagneCondensat(e.cl)
        else depenseCondensat(-e.cl)
        lignes.push(`💧 condensat ${e.cl >= 0 ? '+' : ''}${Math.round(e.cl)} cL`)
        break
      case 'memoire':
        gagneMemoireRun(e.n)
        lignes.push(`🧠 mémoire +${Math.round(e.n)}`)
        break
      case 'vies': {
        const avant = run.vies
        run.vies = Math.max(0, Math.min(VIES_MAX, run.vies + e.n))
        if (run.vies !== avant)
          lignes.push(`💠 ${run.vies - avant > 0 ? '+' : ''}${run.vies - avant} échantillon de secours`)
        break
      }
      case 'essence': {
        const avant = run.essence
        run.essence = Math.max(essencePlancher(), Math.min(1, run.essence + e.part))
        lignes.push(
          `🜄 essence maximale ${Math.round((run.essence - avant) * 100)} % — le corps naîtra à ${Math.round(run.essence * 100)} % du plein`,
        )
        break
      }
      case 'instrument': {
        const ouverts = etatsOuverts()
        const vivier = catalogueRecompenses().filter((d) =>
          e.bon
            ? !d.contrepartie &&
              instrumentOuvert(d, ouverts) &&
              !run.instruments.includes(d.id) &&
              (!d.effets.some((x) => x.levier === 'vies') || run.vies < VIES_MAX)
            : d.contrepartie === true && !run.instruments.includes(d.id),
        )
        const pris = vivier[Math.floor(Math.random() * vivier.length)]
        if (!pris) break
        const gainVies = valeurLevier(pris.effets, 'vies')
        if (gainVies > 0) run.vies = Math.min(VIES_MAX, run.vies + gainVies)
        if (pris.effets.some((x) => x.levier !== 'vies')) run.instruments.push(pris.id)
        majInstrumentsUI()
        lignes.push(`${pris.icone} ${e.bon ? '' : 'CONTREPARTIE — '}${pris.nom} : ${pris.desc}`)
        break
      }
      case 'orbe': {
        const libre = ORBES.filter((o) => !records.aOrbe(o.id) && !records.eveilTient(o.id))
        const pris = libre[Math.floor(Math.random() * libre.length)]
        if (pris && records.gagneOrbe(pris.id)) {
          run.recolte.orbes.push(pris.nom)
          majMemoireUI()
          lignes.push(`🔮 orbe d’essence — ${pris.nom}`)
        }
        break
      }
      case 'revele': {
        // la carte se lit d'avance : chaque « ? » encore fermé prend sa
        // nature maintenant, et le plan la montre
        // le même tirage que l'entrée d'un « ? » : la descente du jour révèle
        // la même chose pour tous les postes
        for (const m of carte.modules)
          if (m.type === 'inconnu')
            carteRun = reveleInconnu(
              carte,
              carteRun,
              m.id,
              descenteDuJour() ? aleaDeGraine(`${new Date().toISOString().slice(0, 10)}@?${m.id}`) : Math.random,
            )
        lignes.push('🗺️ les modules « ? » de la station se lisent d’avance')
        break
      }
      case 'confinement':
        run.confinementDu += Math.max(0, Math.round(e.crans))
        lignes.push(`⚠️ confinement +${e.crans} à la prochaine salle`)
        break
      case 'station': {
        // la réparation est GRATUITE en mémoire (l'offre a fait payer
        // autrement) et gravée tout de suite : une run perdue ensuite ne
        // rééteint pas le hub — c'est tout l'intérêt de l'effet
        const id = stationVisee(e, stationsEnPanne())
        const r = id ? reparationDef(id) : null
        if (!id || !r || !records.repare(id, 0)) {
          lignes.push('🛠️ le hub n’avait plus rien à rallumer')
          break
        }
        stationsRallumeesEnRoute.push(id)
        lignes.push(`🛠️ ${r.nom} — rétabli au hub : ${r.detail}`)
        break
      }
      case 'rien':
        break
    }
  }
  majBoutonsRun()
  return lignes
}

/** LA SALLE ÉVÉNEMENT : un lieu, un texte, deux ou trois offres — puis ce
 *  que ça donne, et la descente reprend. L'événement se TIRE ici (le joueur
 *  ne savait pas lequel l'attendait) parmi ceux qu'il n'a pas encore vus de
 *  la run ; la descente du jour en donne le même à tous les postes. */
function mbMontreEvenement(): void {
  mbEtape = 'evenement'
  const alea = descenteDuJour()
    ? aleaDeGraine(`${new Date().toISOString().slice(0, 10)}@ev${voieRang}`)
    : Math.random
  const ev = tireEvenement(run.evenementsVus, alea)
  if (!run.evenementsVus.includes(ev.id)) run.evenementsVus.push(ev.id)
  mbPeintEvenement(ev, alea)
}

/** LA RENCONTRE PEINTE : le signal rendu en héros, le récit — la seule
 *  prose du jeu, gardée telle quelle — dans un cadre de la station, et les
 *  offres en cartouches. */
function mbPeintEvenement(ev: EvenementDef, alea: () => number): void {
  mbReleveHors()
  mbScene.classList.remove('mb-large')
  mbScene.classList.add('mb-compact')
  mbEl('mb-choix-titre').textContent =
    `${moduleEnCours()?.nom ?? 'LA STATION'} — RENCONTRE · DESCENTE ${voieRang + 1} / ${longueurRun()}`
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  const host = mbCartes()
  host.innerHTML = ''
  mbQuestion(ev.titre)
  const halte = document.createElement('div')
  halte.className = 'mb-halte mb-halte-a-recit'
  halte.innerHTML = `<div class="mb-halte-heros">${iconeCeremonieHTML('rencontre')}</div>`
  const recit = document.createElement('div')
  recit.className = 'mb-ev-recit mb-coupe'
  recit.innerHTML = `<em>${htmlSafe(ev.lieu)}</em><p>${htmlSafe(ev.texte)}</p>`
  halte.appendChild(recit)
  const rangee = document.createElement('div')
  rangee.className = 'mb-halte-offres'
  halte.appendChild(rangee)
  host.appendChild(halte)
  const ouvertA = performance.now()
  let elu = false
  offresDe(ev, etatJoueurEvenement()).forEach(({ choix, possible }, i) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'mb-cartouche mb-offre' + (possible ? '' : ' mb-pauvre')
    mbEauAuBouton(btn, MB_EAU_OFFRE)
    btn.disabled = !possible
    btn.style.setProperty('--i', String(i))
    // le détail ne se lit que d'une offre déjà prise ; une offre hors de
    // portée le dit (evenements, règle 4)
    const detail = detailOffre(choix, records.offreEssayee(cleOffre(ev, choix)), possible)
    btn.innerHTML = offreHTML({
      nom: choix.libelle,
      detail: detail.texte,
      voile: detail.voilee,
      mention:
        choix.issues.length > 1
          ? `<em class="mb-ev-pari">⚄ ${choix.issues.length} issues possibles</em>`
          : `<em class="mb-ev-sur">▸ sans risque</em>`,
    })
    btn.addEventListener('click', () => {
      if (elu || gesteTropTot(performance.now(), ouvertA)) return
      elu = true
      mbEclate(btn, { n: 50, teintes: MB_EAU, vitesse: 420, gravite: 400, forme: 'etincelle', duree: 0.8, taille: 4 })
      sonCeremonie('levier')
      mbTranche(ev, choix, alea) // le flash part avec l'issue
    })
    rangee.appendChild(btn)
  })
  rangee.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true })
}

/** LE CHOIX EST PRIS : l'issue se tire, les effets s'appliquent, et l'écran
 *  dit ce qui vient d'arriver avant de rendre la main. Les lignes de
 *  l'issue (appliqueEffets, en émojis) deviennent des cartouches : leur
 *  glyphe passe par ICONE_DE_GLYPHE ; celui d'un instrument, par sa case. */
function mbTranche(ev: EvenementDef, choix: ChoixEvenement, alea: () => number): void {
  const issue = resoutChoix(choix, alea)
  // l'offre prise se dévoile — elle, pas ses voisines écartées
  records.noteOffreEssayee(cleOffre(ev, choix))
  const lignes = appliqueEffets(issue.effets)
  mbFlash()
  const host = mbCartes()
  host.innerHTML = ''
  mbQuestion(ev.titre)
  const dites = lignes.length > 0 ? lignes : [issue.effets.map(ditEffet).join(' · ') || 'rien']
  // l'émoji d'un instrument n'est pas dans la table : la ligne porte son
  // nom, qui désigne sa case rendue (deux instruments peuvent partager un
  // émoji, pas un nom)
  const instrument = (glyphe: string, texte: string): string | null => {
    const d = catalogueRecompenses().find((x) => x.icone === glyphe && texte.includes(x.nom))
    return d ? iconeInstrumentHTML(d) : null
  }
  const halte = document.createElement('div')
  halte.className = 'mb-halte mb-halte-a-recit'
  halte.innerHTML =
    `<div class="mb-halte-heros">${iconeCeremonieHTML('rencontre')}</div>` +
    `<div class="mb-ev-recit mb-ev-issue mb-coupe"><em>${htmlSafe(choix.libelle)} — ${htmlSafe(choix.detail)}</em><p>${htmlSafe(issue.texte)}</p></div>` +
    `<ul class="mb-halte-puces">${dites.map((l, i) => puceHTML(l, i, instrument)).join('')}</ul>`
  host.appendChild(halte)
  const ouvertA = performance.now()
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'mb-levier mb-halte-levier'
  mbEauAuBouton(btn, MB_EAU_VERBE)
  btn.textContent = 'REPRENDRE LA DESCENTE ▸'
  btn.addEventListener('click', () => {
    if (btn.disabled || gesteTropTot(performance.now(), ouvertA)) return
    btn.disabled = true
    sonCeremonie('levier')
    mbApresHalte()
  })
  halte.appendChild(btn)
  btn.focus({ preventScroll: true })
}

/** La FIN : l'état des jauges, et le levier mène à la salle suivante. */
function mbMontreFin(): void {
  mbEtape = 'fin'
  // après une halte au dernier rang, la poutre portait encore son titre
  // (« REPOS », posé en question) : la fin ordinaire reprend le sien
  mbEl('mb-titre').textContent = 'SALLE FRANCHIE'
  mbEl('mb-choix-titre').textContent = 'PAROI DU SAS OUVERTE'
  // le bandeau de la salle revient : le tirage, s'il y en a eu un, l'a
  // retiré pour laisser la scène à ses cartes — la fin ordinaire a le même
  // visage qu'on y arrive par un tirage ou non
  mbEl('mb-releve').hidden = false
  // la jauge d'étalonnage reste en scène, repliée sur une ligne
  mbJaugeMince()
  mbScene.classList.add('mb-compact')
  const host = mbCartes()
  host.innerHTML = ''
  host.appendChild(mbJauges())
  const ouvertA = performance.now()
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'mb-levier mb-halte-levier'
  mbEauAuBouton(btn, MB_EAU_VERBE)
  btn.textContent = 'SALLE SUIVANTE ▸'
  btn.addEventListener('click', () => {
    if (btn.disabled || gesteTropTot(performance.now(), ouvertA)) return
    btn.disabled = true
    sonCeremonie('levier')
    mbFlash()
    mbEclate(btn, { n: 50, teintes: MB_EAU, vitesse: 420, gravite: 400, forme: 'etincelle', duree: 0.8, taille: 4 })
    window.setTimeout(() => {
      if (!miseEnBonbonne) return
      fermeMiseEnBonbonne()
      avanceSalle()
    }, sansAnimation() ? 0 : 260)
  })
  host.appendChild(btn)
  btn.focus({ preventScroll: true })
}

/** La scène de fin est-elle à l'écran ? Son levier, et tout ce qui retirait
 *  l'overlay qu'elle remplace (relancer une salle, ouvrir un éditeur, quitter
 *  la descente), la ferment. */
function mbFinOuverte(): boolean {
  return miseEnBonbonne && mbVeil.classList.contains('mb-fin-descente')
}

/** LE RELEVÉ DE LA RUN EN COURS, tel que la scène de fin l'écrit — rien que
 *  des chiffres que la run tient déjà (game/finDescente.ts). La longueur est
 *  celle du rail et du bilan de module, pas la taille de la bibliothèque. */
function releveDeLaRun(): ReleveDescente {
  return releveDescente({
    salles: voieRang,
    total: longueurRun(),
    livreL: run.livreTotal,
    dureeS: run.runTime,
    instruments: run.instruments.length,
    memoireGagnee: run.memoireGagnee,
    palier: paliersAtteints(run.xp),
  })
}

/** LES FINS DE PARTIE : la descente bouclée, la défaite définitive, la
 *  reprise sur un échantillon de secours. Elles étaient un #overlay brut —
 *  un titre, un paragraphe gris, un bouton, le même pour avoir tout gagné et
 *  pour avoir tout perdu. Ce sont des scènes du voile : l'image rendue en
 *  fond (la capsule qui part, la fiole brisée ; la reprise n'en a pas, ce
 *  n'est pas une fin), la poutre, le relevé en sceau et en cartouches, puis
 *  UN levier qui a le focus — clic, toucher, Entrée, Espace, A. `suite` est
 *  ce que faisait le bouton de l'overlay (resetAction). La cinématique joue
 *  avant : l'appelant attend qu'elle finisse. `tampons` : les records que
 *  la descente vient de battre. */
function mbMontreFinDescente(issue: IssueDescente, r: ReleveDescente, suite: () => void, tampons: readonly string[] = []): void {
  // l'heure d'ouverture : le levier ne répond qu'une fois paru (levierFinPret)
  const ouvertA = performance.now()
  // un minuteur d'une étape précédente ne tombe pas sur la scène de fin
  for (const t of mbTimers) clearTimeout(t)
  mbTimers.length = 0
  miseEnBonbonne = true
  mbEtape = 'fin'
  mbBilanCourant = null
  mbDraftsRestants = 0
  mbVeil.hidden = false
  mbVeil.classList.add('mb-fin-descente')
  mbVeil.dataset.issue = issue
  mbFeuDimensionne()
  mbScene.classList.remove('mb-compact', 'mb-large', 'mb-secousse', 'mb-question')
  mbScene.scrollTop = 0
  mbReleveHors()
  mbEl('mb-etal').hidden = true
  mbEl('mb-passer').hidden = true
  mbAvisOuvre(null)
  // la descente est finie : les avis posés en route partent au magasin
  void publieAvisSalles()
  mbEl('mb-palier-eclair').hidden = true
  mbEl('mb-choix').hidden = false
  // le sceau du module se teinte : l'or de la bouclée, le rouge du figé
  mbVeil.style.setProperty('--mb-rang', rangDeSalle(issue === 'bouclee' ? 1 : 0).teinte)
  // L'IMAGE RENDUE : une image absente ou en échec se cache — reste le fond
  // du voile, la scène se lit pareil
  const vue = mbEl('mb-fin-vue')
  const img = vue.querySelector('img') as HTMLImageElement
  if (issue === 'reprise') vue.hidden = true
  else {
    img.hidden = false
    img.onerror = () => {
      img.hidden = true
    }
    img.src = SCENES_FIN[issue]
    vue.hidden = false
  }
  const { sur, titre, contexte } = titresFin(issue, vide.prise)
  mbEl('mb-sur').textContent = sur
  mbEl('mb-titre').textContent = titre
  const host = mbCartes()
  mbEl('mb-choix-titre').textContent = contexte
  // le palmarès est celui du poste, cette descente comprise ; le butin, les
  // instruments emportés (un instrument retiré du catalogue ne s'affiche pas)
  const palm = issue === 'bouclee' ? chargePalmaresVoie() : null
  host.innerHTML = finDescenteHTML({
    issue,
    releve: r,
    butin: run.instruments.map((i) => carteDef(i)).filter((d): d is InstrumentDef => d !== null),
    tampons,
    palmares: palm ? { bouclees: palm.bouclees, profondeurRecord: palm.profondeurRecord, meilleurLivre: fmtL(palm.meilleurLivre) } : null,
    purgeCl: issue === 'bouclee' ? condensat : null,
    secours: run.vies - 1,
  })
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'mb-levier mb-fin-levier'
  mbEauAuBouton(btn, MB_EAU_VERBE)
  btn.textContent = levierFin(issue, levelIndex + 1)
  btn.addEventListener('click', () => {
    if (btn.disabled) return
    // UN GESTE EN RAFALE NE SAUTE PAS LA SCÈNE : Entrée ou Espace, qui
    // faisaient avancer la cinématique, pressaient le levier encore
    // invisible. Il ne répond qu'une fois paru (finDescente.ts).
    if (!levierFinPret(performance.now(), ouvertA, sansAnimation())) return
    btn.disabled = true
    sonCeremonie('levier')
    suite()
  })
  host.appendChild(btn)
  btn.focus({ preventScroll: true })
  // LA CHORÉGRAPHIE, calée sur la feuille (index.html, « LES FINS DE
  // PARTIE ») : le sceau tombe à 0,5 s et touche vers 0,84 s (55 % de ses
  // 0,62 s), les cartouches claquent à 1 s puis toutes les 120 ms, le
  // tampon RECORD sur le sceau à 1,6 s (il touche vers 1,85 s), le levier
  // paraît à 1,2 s. Sans animation, tout est posé d'emblée : un seul choc.
  const apres = (ms: number, fn: () => void): void => {
    mbTimers.push(window.setTimeout(() => {
      if (mbFinOuverte()) fn()
    }, ms))
  }
  const sceau = host.querySelector('.mb-fin-sceau')
  if (sansAnimation()) {
    sonCeremonie(sceau ? 'sceau' : 'cartouche', 0.8)
    return
  }
  if (sceau)
    apres(840, () => {
      sonCeremonie('sceau', issue === 'bouclee' ? 1 : 0.7)
      mbSecousse(issue === 'bouclee' ? 0.9 : 0.5)
      if (issue === 'bouclee') {
        mbFlash()
        mbEclate(sceau, { n: 110, teintes: [...MB_OR, '#eaf6ff'], vitesse: 520, gravite: 460, forme: 'confetti', duree: 1.6, taille: 6 })
      }
    })
  const nCartouches = host.querySelectorAll('.mb-cartouche').length
  for (let i = 0; i < nCartouches; i++) apres((sceau ? 1200 : 600) + 120 * i, () => sonCeremonie('cartouche', 0.5))
  const premierTampon = host.querySelector('.mb-fin-tampon')
  if (premierTampon)
    apres(1850, () => {
      sonCeremonie('sceau', 0.8)
      bande.ponctuation('sting-record', 0.55)
      mbEclate(premierTampon, { n: 46, teintes: MB_OR, vitesse: 360, gravite: 520, forme: 'confetti', duree: 1.3, taille: 5 })
    })
}

function montreMiseEnBonbonne(b: BilanSalle): void {
  miseEnBonbonne = true
  mbEtape = 'bilan'
  mbDraftsRestants = 0
  mbTirageGaranti = false
  mbBilanCourant = b
  mbVeil.hidden = false
  mbFeuDimensionne()
  mbCartes() // la disposition du choix repart à neuf
  mbScene.classList.remove('mb-compact', 'mb-large', 'mb-question')
  mbScene.scrollTop = 0
  // état de départ : la poutre claque seule, la bonbonne attend, vide
  const verdict = rangDeSalle(b.pct)
  const part = mbPartPleine(b)
  mbVeil.style.setProperty('--mb-rang', verdict.teinte)
  mbEl('mb-releve').hidden = false
  mbEl('mb-titre').textContent = 'SALLE FRANCHIE'
  mbEl('mb-sur').textContent =
    `MISE EN BONBONNE · ${level.code}` + (run.primeSalle ? ` · PRIME : ${NOMS_PRIME[run.primeSalle].toUpperCase()}` : '')
  // LE SCEAU DU RANG : le médaillon rendu (un seul, teinté par --mb-rang),
  // le nom du régime ; le mot (« IMPECCABLE ») passe dans l'infobulle
  const rang = mbEl('mb-rang')
  rang.hidden = true
  rang.title = `${verdict.nom} — ${verdict.mot}`
  mbEl('mb-rang-img').innerHTML = sceauHTML(verdict.rang)
  mbEl('mb-rang-lettre').textContent = verdict.nom
  // la taille du mot suit sa longueur (index.html, .mb-sceau-mot)
  mbEl('mb-rang-lettre').style.setProperty('--mb-nom-n', String(verdict.nom.length))
  mbEl('mb-etoiles').innerHTML = '<i>★</i>'.repeat(5)
  // LA BONBONNE : posée à neuf (le liquide repart de zéro, sans transition),
  // cerclée du manomètre de la part livrée, vide lui aussi
  const eau = mbPoseCuve(mbEl('mb-bonbonne'), cuveHTML('bonbonne', 'mb-eau'))
  const mano = mbEl('mb-mano')
  mano.style.setProperty('--mb-mano-p', '0')
  mbEl('mb-part').textContent = '0 %'
  mbEl('mb-l').textContent = '0,00 L'
  mbEl('mb-prime').hidden = true
  mbEl('mb-verse').hidden = true
  mbEl('mb-choix').hidden = true
  // CHRONO ET NOTE, en une ligne : l'icône et le chiffre ; le mot de la
  // note et le record à battre vont dans l'infobulle. Un record la remplace
  // par son tampon — celui du chrono garde son temps, celui du volume
  // renvoie au grand chiffre juste au-dessus.
  const record = b.newVolume || b.newChrono
  const quoi = [b.newVolume ? 'volume' : '', b.newChrono ? 'chrono' : ''].filter((x) => x).join(' et ')
  const recordChrono = b.recChr && b.recChr !== '—' ? ` — record ${b.recChr}` : ''
  const ligne = mbEl('mb-ligne')
  ligne.classList.remove('mb-on')
  ligne.innerHTML = record
    ? `<em class="mb-record" title="${htmlSafe(`record du protocole : ${quoi}`)}">RECORD` +
      (b.newChrono ? `${iconeCeremonieHTML('chrono')}<b>${fmtTime(b.temps)}</b>` : '') +
      `</em>`
    : `<span class="mb-ligne-it" title="${htmlSafe(`chrono${recordChrono}`)}">${iconeCeremonieHTML('chrono')}<b>${fmtTime(b.temps)}</b></span>` +
      `<span class="mb-ligne-it" title="${htmlSafe(`note — ${motDeNote(b.note)}, le volume pesé par la vitesse`)}">${iconeCeremonieHTML('note')}<b>${b.note}</b></span>`
  // LES CARTOUCHES : posées d'emblée, cachées à leur place — la rangée ne
  // grandit pas quand elles claquent
  mbEl('mb-gains').innerHTML = b.gains.map(cartoucheHTML).join('')
  mbEl('mb-etal').hidden = true
  mbEl('mb-etal').classList.remove('mb-mince')
  mbEtalSaute = null
  mbEl('mb-etal-tampon').hidden = true
  mbEl('mb-etal-gain').hidden = true
  mbEl('mb-palier-eclair').hidden = true
  // LE LEVIER a le focus dès l'ouverture : Entrée, Espace et A le pressent
  // (la manette vise le seul bouton de l'écran), le clic aussi
  mbEl('mb-passer').hidden = false
  mbEl('mb-passer').textContent = 'PASSER ▸'
  // la rangée d'avis AVANT le focus : c'est le levier qui le garde
  mbAvisOuvre(b.codeAvis)
  mbEl('mb-passer').focus({ preventScroll: true })
  const apres = (ms: number, fn: () => void): void => {
    mbTimers.push(window.setTimeout(fn, ms))
  }
  // Temps 1 — LE SCEAU TOMBE : il claque sur la scène, l'écran flashe, la
  // manette tremble, le feu jaillit — puis les étoiles s'allument une à
  // une. Un superfluide ou un laminaire garde le sting du record.
  apres(TEMPS_BILAN.rang, () => {
    rang.hidden = false
    mbFlash()
    mbSecousse(verdict.etoiles >= 4 ? 0.9 : 0.5)
    sonCeremonie('sceau', verdict.etoiles >= 4 ? 1 : 0.7)
    if (verdict.etoiles >= 4) bande.ponctuation('sting-record', 0.7)
    mbEclate(rang, {
      n: 40 + verdict.etoiles * 16,
      teintes: [verdict.teinte, ...MB_EAU],
      vitesse: 480,
      gravite: 420,
      forme: 'etincelle',
      duree: 1,
      taille: 4,
    })
    Array.from(mbEl('mb-etoiles').children).forEach((e, i) => {
      if (i < verdict.etoiles) apres(240 + i * 110, () => e.classList.add('mb-on'))
    })
  })
  // Temps 2 — LA BONBONNE SE REMPLIT : le liquide monte, l'arc du
  // manomètre tourne, le volume et la part ROULENT
  apres(TEMPS_BILAN.litres, () => {
    eau?.style.setProperty('--mb-niveau', part.toFixed(3))
    mano.style.setProperty('--mb-mano-p', part.toFixed(3))
    sonCeremonie('compteur')
    const t0 = performance.now()
    const litres = (): void => {
      // l'image déjà demandée quand on SAUTE ne doit pas repasser derrière
      // la valeur finale : on vérifie l'étape avant d'écrire
      if (mbEtape !== 'bilan') return
      const t = Math.min(1, (performance.now() - t0) / 1300)
      mbEl('mb-l').textContent = fmtL(compteur(0, b.surplus, t))
      mbEl('mb-part').textContent = `${Math.round(compteur(0, b.pct * 100, t))} %`
      if (t < 1) requestAnimationFrame(litres)
    }
    requestAnimationFrame(litres)
  })
  if (b.prime >= 0.01) {
    apres(TEMPS_BILAN.prime, () => {
      const pr = mbEl('mb-prime')
      pr.hidden = false
      // « dont » : la prime est DANS le volume affiché, elle ne s'y ajoute pas
      pr.textContent = `dont +${fmtL(b.prime)} de PRIME DE GLACE`
      audio.iceImpact(1)
      mbEclate(mbEl('mb-bonbonne'), { n: 24, teintes: MB_EAU, vitesse: 240, gravite: 500 })
    })
  }
  // Temps 3 — CHRONO ET NOTE glissent sous le volume ; un record se
  // TAMPONNE, en or, avec son feu (le tampon claque 350 ms après la ligne,
  // voir le retard CSS de .mb-record)
  apres(TEMPS_BILAN.lignes, () => {
    ligne.classList.add('mb-on')
    if (record)
      apres(360, () => {
        sonCeremonie('sceau', 0.8)
        bande.ponctuation('sting-record', 0.55)
        mbSecousse(0.4)
        mbEclate(ligne.querySelector('.mb-record'), { n: 46, teintes: MB_OR, vitesse: 360, gravite: 520, forme: 'confetti', duree: 1.3, taille: 5 })
      })
  })
  // Temps 4 — LES CARTOUCHES CLAQUENT une à une, à 170 ms d'écart ; leur
  // chiffre ROULE jusqu'au gain — la bourse, la mémoire, puis l'exceptionnel
  Array.from(mbEl('mb-gains').children).forEach((c, i) => {
    const g = b.gains[i]
    if (!g) return
    apres(TEMPS_BILAN.condensat + 170 * i, () => {
      c.classList.add('mb-on')
      const teinte = getComputedStyle(c).getPropertyValue('--mb-liseret').trim() || '#63b7e6'
      mbEclate(c.querySelector('.mb-cartouche-alv'), { n: 22, teintes: [teinte, '#eaf6ff'], vitesse: 220, gravite: 420, duree: 0.8, taille: 3 })
      sonCeremonie('cartouche', g.cle === 'orbe' || g.cle === 'tirage' ? 1 : 0.7)
      const val = c.querySelector('.mb-cartouche-val')
      if (!val || g.n <= 0) return
      sonCeremonie('compteur', 0.4)
      const c0 = performance.now()
      const roule = (): void => {
        if (mbEtape !== 'bilan') return // sauté : mbFigeBilan a écrit la valeur finale
        const t = Math.min(1, (performance.now() - c0) / 1000)
        // arrivé, le chiffre est celui du module de règles, à la lettre
        val.textContent = t >= 1 ? g.valeur : `${g.prefixe}${Math.round(compteur(0, g.n, t))}${g.suffixe}`
        if (t < 1) requestAnimationFrame(roule)
      }
      requestAnimationFrame(roule)
    })
  })
  // Temps 5 — LA LECTURE EST FINIE, ET LE BILAN ATTEND. Il passait seul au
  // versement à 4,9 s : le rang, le record, les gains s'en allaient avant
  // d'être lus, et un joueur qui levait les yeux une seconde trouvait déjà
  // la question des cuves. Rien ne quitte plus cet écran sans un geste
  // (mbSauteBilan) ; le levier, qui disait PASSER tant que la lecture
  // roulait, dit CONTINUER : il ne saute plus rien, il enchaîne.
  apres(TEMPS_BILAN.lu, () => {
    mbEl('mb-passer').textContent = 'CONTINUER ▸'
  })
}
/** LE SAUT AU GESTE. Le bilan ne se passait qu'au pointeur : ni Entrée, ni
 *  Espace, ni A n'y faisaient rien. Le levier (qui a le focus) et le toucher
 *  de la scène mènent ici. Une fois : le premier geste fige le bilan et
 *  ouvre le versement ; les suivants d'une rafale (Entrée tenue, double
 *  clic, A martelé) trouvent l'étape passée et ne font rien — le versement,
 *  lui, ignore le geste qui vient de l'ouvrir (mbGesteTropTot). */
function mbSauteBilan(): void {
  if (mbEtape !== 'bilan') return
  sonCeremonie('levier')
  mbMontreVersement()
}
mbEl('mb-passer').addEventListener('click', mbSauteBilan)

/**
 * LE CONTOUR D'EAU D'UN BOUTON de la cérémonie — le verbe PASSER /
 * CONTINUER, les crans de l'avis : « applique aussi cet effet aux
 * différents boutons » (le concepteur, 22/11). La visée est celle que la
 * feuille dessine déjà pour eux : le survol (écouté par l'onde), le focus
 * VISIBLE (le clavier) et la manette — pas un focus posé par programme, que
 * le verbe reçoit à chaque bilan pour qu'Entrée et A le trouvent : l'eau
 * aurait ondulé sous chaque bilan sans qu'on vise rien.
 */
function mbEauAuBouton(btn: HTMLElement, options: OptionsOnde): OndeCarte {
  const o = ondeCarte(btn, btn, sansAnimation, options)
  btn.addEventListener('focusin', () => { if (btn.matches(':focus-visible')) o.vise() })
  btn.addEventListener('pad-vise', () => o.vise())
  for (const ev of ['focusout', 'pad-quitte'] as const) btn.addEventListener(ev, () => o.quitte())
  return o
}
// LE VERBE de chaque étape (PASSER / CONTINUER, celui d'une cache, d'un
// mini-jeu, d'une rencontre, du module, de la fin) est un APLAT : un filet
// bleu sur du bleu ne se verrait pas — c'est son bord qui ondule
// (ondeVue.ts, mode « bord »), au coin coupé du verbe (12 px)
const MB_EAU_VERBE: OptionsOnde = {
  mode: 'bord',
  retrait: 4,
  amplitude: 0.5,
  pas: 4,
  chanfrein: 12,
  flotte: -2,
  inclinaison: 4,
  perspective: 600,
}
// LES OFFRES d'une halte (repos, don, choix d'une rencontre, palet) : des
// cartouches sans filet ni chanfrein, qui prennent le voile à la visée —
// le filet d'eau, à 4 px du bord (leur marge intérieure en fait 10 et plus)
const MB_EAU_OFFRE: OptionsOnde = {
  retrait: 4,
  amplitude: 0.6,
  pas: 6,
  chanfrein: 0,
  flotte: -3,
  inclinaison: 4,
  perspective: 900,
}
mbEauAuBouton(mbEl('mb-passer'), MB_EAU_VERBE)

// LE MENU PRINCIPAL : « applique aussi l'effet au menu principal » (le
// concepteur, 22/11). Il parle la même langue que la cérémonie : COMMENCER
// est l'aplat du verbe (son bord ondule, au chanfrein de 14 px du menu) ;
// les lieux prennent un voile et deux équerres à la visée, les
// pictogrammes un filet — le filet d'eau. RECOMMENCER et QUITTER sont des
// mots sans cadre ni marge : un contour les traverserait, ils restent nus
mbEauAuBouton(document.getElementById('start')!, { ...MB_EAU_VERBE, chanfrein: 14 })
for (const lieu of document.querySelectorAll<HTMLElement>('#home .acc-lieu'))
  mbEauAuBouton(lieu, { retrait: 3, amplitude: 0.45, pas: 4, chanfrein: 0, flotte: -2, inclinaison: 3, perspective: 900 })
for (const picto of document.querySelectorAll<HTMLElement>('#home .acc-reglages button'))
  mbEauAuBouton(picto, { retrait: 2.5, amplitude: 0.45, pas: 3, chanfrein: 0, flotte: -2, inclinaison: 6, perspective: 400 })

// ---- L'AVIS DU JOUEUR SUR LA SALLE (game/avisSalles.ts) ----
// Cinq crans sous le levier du bilan, puis PAS D'AVIS : un clic, un
// toucher, une touche (1 à 5, 0 pour pas d'avis), ou la croix puis A. PAS
// D'AVIS est l'état de départ — enfoncé tant qu'on n'a rien dit — et la
// façon de retirer le sien : re-presser son cran ne le retire plus (un
// double clic effaçait l'avis qu'il venait de poser). Poser un avis NE
// PASSE PAS le bilan, et ne prend pas la main au levier : le focus lui
// revient aussitôt, Entrée, Espace et A continuent d'enchaîner.
/** La salle que la rangée juge ; null : pas de rangée. */
let mbAvisCode: string | null = null
function mbAvisPeint(): void {
  const mien: AvisSalle | 0 = mbAvisCode ? carnetAvis.miens[mbAvisCode]?.avis ?? 0 : 0
  for (const cran of Array.from(mbEl('mb-avis-crans').children)) {
    const n = Number((cran as HTMLElement).dataset.avis)
    // la jauge : tous les crans jusqu'au mien s'allument ; PAS D'AVIS (0)
    // s'enfonce seul, sans l'aplat — il ne dit rien de la salle
    cran.classList.toggle('mb-on', n > 0 && n <= mien)
    cran.setAttribute('aria-pressed', n === mien ? 'true' : 'false')
  }
  mbEl('mb-avis').classList.toggle('mb-pose', mien > 0)
  mbEl('mb-avis-mot').textContent = mien ? `${mien} / 5 — ${MOTS_AVIS[mien]}` : `1 : ${MOTS_AVIS[1]} — 5 : ${MOTS_AVIS[5]}`
}
/** Pose (ou retire, `null`) la rangée d'avis de la salle `code`. Les crans
 *  sont REFAITS à chaque bilan : la manette retient l'élément visé d'un
 *  écran à l'autre (focusParCouche) — un cran visé à la salle précédente,
 *  resté dans le document, aurait gardé la visée à l'ouverture du bilan
 *  suivant, et A aurait jugé la salle au lieu de passer. Rallumée sur mon
 *  avis si j'ai déjà jugé cette salle. */
function mbAvisOuvre(code: string | null): void {
  mbAvisCode = code ? code.trim().slice(0, CODE_MAX) || null : null
  mbEl('mb-avis').hidden = mbAvisCode === null
  if (mbAvisCode === null) return
  mbEl('mb-avis-crans').innerHTML =
    CRANS_AVIS.map(
      (n) =>
        `<button type="button" class="mb-avis-cran" data-avis="${n}" aria-pressed="false" ` +
        `title="${n} / 5 — ${MOTS_AVIS[n]}" aria-label="${n} sur 5 : ${MOTS_AVIS[n]}">${n}</button>`,
    ).join('') +
    `<button type="button" class="mb-avis-cran mb-avis-sans" data-avis="0" aria-pressed="true" ` +
    `title="ne pas juger cette salle (touche 0)">PAS D’AVIS</button>`
  // LES CRANS : des carrés de 36 px sans chanfrein — un nœud tous les 3 px
  // (à 8 px, 18 nœuds pour un cran : une onde en escalier), le filet à
  // 2,5 px du bord, des vagues basses : le chiffre est au milieu
  for (const cran of mbEl('mb-avis-crans').children)
    mbEauAuBouton(cran as HTMLElement, {
      retrait: 2.5,
      amplitude: 0.45,
      pas: 3,
      chanfrein: 0,
      flotte: -2,
      inclinaison: 6,
      perspective: 400,
    })
  mbAvisPeint()
}
function mbAvisVote(cran: AvisSalle | 0): void {
  if (!miseEnBonbonne || mbEtape !== 'bilan' || mbAvisCode === null) return
  const avant = carnetAvis
  carnetAvis = noteAuCarnet(carnetAvis, mbAvisCode, cran, new Date().toISOString())
  // rien n'a changé (PAS D'AVIS sans avis, son cran re-pressé) : rien à garder
  if (carnetAvis !== avant) gardeCarnetAvis()
  sonCeremonie('cartouche', 0.5)
  mbAvisPeint()
  const levier = mbEl('mb-passer')
  levier.focus({ preventScroll: true })
  focusParCouche.set('mb-veil', levier)
}
/** UN TOUCHER RATÉ ENTRE DEUX CRANS ne passe pas le bilan : on visait la
 *  rangée, pas la suite. Et il ne prend pas le focus au levier
 *  (preventDefault) : sans cela, Entrée et Espace ne passaient plus rien
 *  après un clic à côté d'un cran (vu au banc, 16/11). Rend vrai si le
 *  toucher était pour la rangée. */
function mbToucheAvis(e: PointerEvent): boolean {
  if ((e.target as HTMLElement).closest('.mb-avis') === null) return false
  e.preventDefault()
  return true
}
mbEl('mb-avis-crans').addEventListener('click', (e) => {
  const cran = (e.target as HTMLElement).closest<HTMLElement>('.mb-avis-cran')
  const n = cran ? avisDeTouche(cran.dataset.avis ?? '') : null
  if (n !== null) mbAvisVote(n)
})
// les touches 1 à 5 et 0, tant que le bilan est à l'écran (mbAvisVote le vérifie)
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
  const n = avisDeTouche(e.key)
  if (n !== null) mbAvisVote(n)
})
// le même levier passe le palier (chacun ne répond qu'à son étape)
mbEl('mb-passer').addEventListener('click', mbSauteEtalonnage)
// un toucher sur le bilan — en pleine lecture ou une fois lu — ouvre le
// versement (jamais l'inverse) ;
// au palier, il finit la coulée
mbVeil?.addEventListener('pointerdown', (e) => {
  if ((e.target as HTMLElement).closest('button') !== null || mbToucheAvis(e)) return
  mbSauteBilan()
  mbSauteEtalonnage()
})
// LES TOUCHES DE LA CÉRÉMONIE SONT À ELLE. Espace était au jeu : la table
// des commandes en fait la PAUSE, et input.ts l'annulait sur window
// (preventDefault) — or un bouton ne s'actionne pas sur une touche annulée.
// input.ts laisse désormais toute touche visant le voile à la cérémonie
// (cibleHorsJeu) ; elle remonte quand même, et le réveil du son comme
// l'aide clavier du dossier la voient (couper sa remontée, comme on le
// faisait ici, les rendait aveugles). Reste une règle à la cérémonie : une
// touche TENUE (répétition) n'actionne rien — Entrée gardée enfoncée sur le
// levier presserait sinon la cuve qui prend le focus.
mbVeil?.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return
  if ((e.target as HTMLElement).closest('button') === null) return
  if (e.repeat) e.preventDefault()
})
// le canvas du feu suit la fenêtre : un écran tourné en pleine cérémonie
// (téléphone) ne laisse pas les éclats hors champ
window.addEventListener('resize', () => {
  if (miseEnBonbonne) mbFeuDimensionne()
})
const dashAimEl = el('dash-aim')
const dashCostEl = el('dash-cost')

// ---- LE FIL DE LA DESCENTE : elle se lit d'un regard --------------------
// Un rail à CRANS dans la capsule de statut (haut-droit) — un cran par salle
// de la séquence (la suite écrite comme le plan de la voie), les tiers
// (début · milieu · fin) marqués d'une couture, le cran courant qui pulse
// menthe, les franchis pleins, la profondeur record étoilée ✦. Borné en
// largeur (27 à 30 salles), il disparaît sur téléphone : SALLE n/N y porte
// seul le compte. Et à chaque entrée de salle, la CARTE D'IDENTITÉ complète
// (nom, code, moment, mécanique, difficulté, rang) passe en fondu — sans
// rien bloquer.
const voieHudEl = document.getElementById('voie-hud') as HTMLDivElement
const voieCarteEl = document.getElementById('voie-carte') as HTMLDivElement
let voieCarteTimer = 0

/** L'identité atelier d'une salle, quel que soit son code : « 21XX-MMD »,
 * « MMD » nu, ou généré « G-MMD-VAR » (suffixe d'options toléré). */
function identiteAtelier(lv: LevelDef): CodeAtelier | null {
  const d = decodeCodeAtelier(lv.code)
  if (d) return d
  const g = /^G-([123])([0-3])(\d)-/.exec(lv.code.trim().toUpperCase())
  if (!g) return null
  return {
    moment: Number(g[1]) as CodeAtelier['moment'],
    mecanique: Number(g[2]) as CodeAtelier['mecanique'],
    difficulte: Number(g[3]),
  }
}

/** LE RAIL SE MONTRE DANS TOUTE DESCENTE, pas seulement en VOIE. Il était
 *  enfermé dans le mode voie depuis le premier jour : hors de ce mode, plus
 *  rien sur le flanc droit ne disait où l'on en était de la séquence — la
 *  question la plus élémentaire d'un jeu de salles. Seuls le hub et l'essai
 *  d'éditeur s'en passent (on sait où l'on est), et une séquence d'une seule
 *  salle n'a pas de progression à montrer. */
function voieHudVisible(): boolean {
  if (!hasPlayed || auHub || testLevel !== null) return false
  return longueurRun() > 1
}

/** Le MOMENT d'un rang de la descente (début · milieu · fin) — le rail
 *  pose une couture à chaque changement. En VOIE le plan donne le moment de
 *  chaque rang ; en descente ordinaire, c'est le code de la salle elle-même
 *  qui le dit. */
function momentDuRang(r: number, total: number): 1 | 2 | 3 {
  if (voiePlan.longueur > 0) return momentAuRang(r, planEffectif())
  const lv = playedLevels()[r - 1]
  const id = lv ? identiteAtelier(lv) : null
  if (id) return id.moment
  // sans code lisible, on retombe sur les tiers de la séquence
  return r <= total / 3 ? 1 : r <= (2 * total) / 3 ? 2 : 3
}

/** Reconstruit le rail : appelé à chaque entrée de salle (restart). */
function majVoieHud(): void {
  const montre = voieHudVisible()
  voieHudEl.hidden = !montre
  if (!montre) return
  const total = longueurRun()
  const rang = Math.min(total, voieRang + 1) // la salle en cours
  el('vh-rang').textContent = `${rang} / ${total}`
  const id = identiteAtelier(level)
  const mod = moduleEnCours()
  el('vh-stade').textContent =
    (mod && mod.niveaux > 0
      ? `${mod.nom} · ${Math.min(mod.niveaux, carteRun.niveau + 1)}/${mod.niveaux} · `
      : '') +
    MOMENT_COURT[momentDuRang(rang, total)] +
    (id ? ` · DIFF ${id.difficulte}` : '')
  const rail = el('vh-rail')
  rail.innerHTML = ''
  // l'étoile marque la PROFONDEUR RECORD : elle n'a de sens qu'en voie, où
  // la descente se rejoue depuis le début et se compare à elle-même
  const record = chargePalmaresVoie().profondeurRecord
  for (let r = 1; r <= total; r++) {
    if (r > 1 && momentDuRang(r, total) !== momentDuRang(r - 1, total)) {
      const sep = document.createElement('i')
      sep.className = 'vh-tiers'
      rail.appendChild(sep)
    }
    const c = document.createElement('i')
    c.className =
      'vh-cran' + (r < rang ? ' vh-franchi' : r === rang ? ' vh-courant' : '')
    if (r === record && record > 0) {
      c.classList.add('vh-record')
      c.title = 'profondeur record du poste'
    }
    rail.appendChild(c)
  }
}

/** La carte d'entrée : l'identité complète de la salle, en fondu. Elle se
 * montre à CHAQUE entrée de tableau — descente ordinaire comprise : c'est
 * la présentation du niveau, pas un ornement du mode voie. Seuls le hub et
 * l'essai d'éditeur s'en passent (on sait où l'on est). */
function annonceVoieCarte(): void {
  if (auHub || testLevel !== null) return
  clearTimeout(voieCarteTimer)
  const total = longueurRun()
  const rang = Math.min(total, voieRang + 1)
  el('vc-rang').textContent =
    `SALLE ${rang} / ${total}` +
    // LE MODULE se nomme à l'entrée de chaque salle : sans lui, la station
    // n'existerait que dans son écran, et le biome ne serait qu'un dessin.
    ` · ${moduleEnCours()?.nom ?? 'HORS CARTE'}` +
    (estEconomat(level) ? ' · L’ÉCONOMAT' : '') +
    (voieIntercalaire ? ' · SALLE GÉNÉRÉE' : '') +
    (descenteDuJour() ? ' · DESCENTE DU JOUR' : '')
  el('vc-nom').textContent = level.name
  el('vc-code').textContent = level.code
  const id = identiteAtelier(level)
  const chips = el('vc-chips')
  chips.innerHTML = id
    ? `<i>${MOMENT_COURT[id.moment]}</i>` +
      `<i class="sc-m${id.mecanique}">${MECANIQUE_NOMS[id.mecanique].toUpperCase()}</i>` +
      `<i>DIFF ${id.difficulte}</i>`
    : ''
  chips.hidden = !id
  voieCarteEl.hidden = false
  voieCarteEl.classList.remove('joue')
  void voieCarteEl.offsetWidth // repartir l'animation du fondu
  voieCarteEl.classList.add('joue')
  voieCarteTimer = window.setTimeout(() => {
    voieCarteEl.hidden = true
  }, 4400)
}

function restart(): void {
  // la cuve de la pause s'efface d'abord : la salle qu'on recharge (ou
  // qu'on quitte) est celle de la partie, pas la vitrine
  rendPartie()
  // un rejeu ne survit qu'à SA salle : toute autre salle chargée y met fin
  // (avant sauveRun, qui graverait sinon une réserve à zéro)
  if (rejeu && testLevel !== rejeu.niveau) finRejeu()
  // plus d'essai joué : la run retrouve sa réserve et son horloge (avant
  // sauveRun, qui graverait sinon une bonbonne vide)
  if (sauveEssai && testLevel === null) {
    run.bonbonneLiters = sauveEssai.bonbonneLiters
    run.runTime = sauveEssai.runTime
    sauveEssai = null
  }
  run.exitTimer = 0
  run.tableauTime = 0
  // remis à zéro AVEC l'horloge qu'il mesure : sans cela, après un versement
  // au temps T, la visite suivante du hub calculait depuisDernier = −T et
  // taisait le versement pendant T secondes — donc la bannière d'alerte
  // s'affichait au hub, précisément ce que la mécanique promet d'éviter
  dernierVersementAuto = -99
  renflouementHub = false
  dernierSecours = -99
  bbSecoursJusqua = -1
  // la BONBONNE se présente : le niveau repart de zéro et remonte à vue,
  // l'éclat balaie le verre — un rappel discret de ce qu'on a en réserve
  bbAffiche = 0
  bbPresenteA = 0
  bonbonneEl.classList.remove('presente')
  void bonbonneEl.offsetWidth // relancer l'animation, même deux fois de suite
  if (run.bonbonneLiters > 0) bonbonneEl.classList.add('presente')
  // ET ELLE DIT SON GESTE, tant que le joueur ne l'a jamais fait de lui-même
  // dans cette run : la fiole arrivait chargée sans qu'on sache quoi en
  // faire (signalé : « très peu indiqué »). Dès le premier versement
  // décidé, elle se tait — on ne répète pas ce qui est su.
  if (run.bonbonneLiters > 0 && !bbGesteConnu) {
    const g = gesteVerser()
    bbMot(`${g ? g + ' · ' : ''}verser la bonbonne dans le corps`, true, 5200)
  }
  run.ended = false
  ecranDispersion = 'aucun'
  dispersionDelai = 0
  perduAvant = false
  endgame.lastCall = false
  endgame.sasVu = 0
  endgame.sasBoitJusqua = -1
  endgame.empriseJusqua = -1
  endgame.rattrapee = false
  remiseVide(vide)
  continuerVoulu = false
  btnContinuer.classList.remove('visible')
  endgame.spent = false
  endgame.wasAiming = false
  vortex.timer = 0
  lossPrevLiters = -1
  lossRate = 0
  input.freezeIntent = false
  input.gasIntent = false
  // un éveil en cours reprend du début : la cryostase ressaisit l'échantillon
  if (eveil.etape !== 'off') lanceEveil(true)
  // chaque début de salle grave la progression de l'expédition principale
  sauveRun()
  applyLevel()
  majVoieHud()
  sim = createSim(level)
  exposeSim()
  armeFantomes()
  // le REJEU se regarde sans corps : le spawn est retiré, la salle reste
  if (rejeu) while (sim.count > 0) sim.removeParticle(sim.count - 1)
  resetLasers()
  loop.reset()
  overlay.classList.remove('visible')
  // la scène de fin remplace l'overlay : une salle relancée depuis la fiche
  // (Échap pendant la scène) la laissait par-dessus, le jeu figé sous le voile
  if (mbFinOuverte()) fermeMiseEnBonbonne()
  // les déclencheurs (cinématiques, séquences) se réarment à chaque essai
  cinesVues.clear()
  // la mise en scène repart de zéro : lampes rendues, brèches refermées
  sequenceur.reinitialise()
  appliqueSequence()
  // la salle chargée, relevée ICI une fois (module2d.ts, transitionPermise)
  const salleAvant = salle2d
  releveSalle2d()
  if (document.body.classList.contains('playing')) {
    const dureeTransition2d = lanceTransition2d(salleAvant, sim.bounds, window.innerWidth, window.innerHeight)
    if (dureeTransition2d <= 0) camera.startIntro(sim.bounds, window.innerWidth, window.innerHeight)
    // le RÉVEIL : tirage du petit scénario joué pendant l'intro caméra —
    // chronométré en temps RÉEL. Le plan d'ouverture, lui, tolère les
    // accrocs (une image longue ne le fait pas sauter, voir camera.ts) : sur
    // une machine qui traîne, il dure un peu plus que le réveil — sans
    // conséquence, le réveil s'éteint de lui-même à la fin du plan.
    reveil.actif = true
    // la transition passe d'abord : le réveil part avec le plan d'ouverture
    reveil.t0 = performance.now() / 1000 + dureeTransition2d
    reveil.frissonT = Math.random() < 0.7 ? 0.4 + Math.random() * 1.2 : -1
    reveil.frissonFait = false
    const bv = level.bounds
    reveil.balayageX =
      bv.minX + (0.2 + 0.6 * Math.random()) * (bv.maxX - bv.minX)
    reveil.balayageY =
      bv.minY + (0.2 + 0.6 * Math.random()) * (bv.maxY - bv.minY)
    reveil.bascule = 0.8 + Math.random() * 0.9
    // une vignette physique au réveil, une fois sur deux — le corps se
    // rassemble ou s'étire en sortant de sa torpeur
    if (Math.random() < 0.55) {
      idle.type = Math.random() < 0.5 ? 'toilette' : 'etire'
      idle.t0 = elapsed
    }
    annonceVoieCarte()
    // la cinématique d'ENTRÉE du tableau : à l'arrivée seulement — un R sur
    // place ne la rejoue pas (et MAINTENIR la saute de toute façon)
    if (level !== cineNiveauVu) {
      cineNiveauVu = level
      if (level.cineAvant) void lireCineParCode(level.cineAvant)
    }
    // la SÉQUENCE du tableau démarre à chaque essai : elle fait partie du
    // tableau, pas de l'arrivée — la rejouer après un R est le bon geste
    if (level.sequence) demarreSequence(level.sequence)
    // l'ALERTE qu'un éveil conclu en essai a laissée en attente : au hub
    // joué, et seulement là, la brèche cède enfin
    if (alerteDifferee && salleHub()) {
      alerteDifferee = false
      if ((level.portes?.length ?? 0) > 0) demarreSequence('ALERTE')
    }
  } else {
    camera.snapTo(sim.stats.centroidX, sim.stats.centroidY, camera.zoom)
  }
  majInstrumentsUI()
}

// Nouvelle expédition : retour au premier tableau, réserve vidée, vaisseau
// retiédi. Le protocole recommence avec l'échantillon suivant (§10).
// Crochet d'atelier : lancer l'expédition SANS traverser le hub — les
// essais automatisés (et le pupitre, au besoin) sautent le sas de lancement.
;(window as unknown as { __expedition: () => void }).__expedition = () => {
  auHub = false
  hasPlayed = true
  // un essai en cours (Économat, prototype) resterait sinon le tableau joué,
  // et la descente se croirait « hors run » — dossier sans butin, registres
  // muets. Lancer l'expédition, c'est quitter l'essai.
  testLevel = null
  document.body.classList.add('playing')
  newExpedition()
}

// Crochet d'atelier : entrer directement à l'ÉCONOMAT (essai hors run) —
// pour les sondes et le pupitre ; les registres ne bougent pas.
;(window as unknown as { __economat: () => void }).__economat = () => {
  auHub = false
  hasPlayed = true
  document.body.classList.add('playing')
  testLevel = economatLevel()
  restart()
}

// JOUER LE COUPERET EN ESSAI (le pupitre, et la sonde __couperet(cible?)) :
// la salle du mini-jeu seule, hors run — la lame pèse et dit le verdict,
// rien ne se gagne, retour au protocole. Le trait : celui donné, sinon tiré
// au hasard du poste sur le volume de départ de la salle. C'est ainsi qu'on
// éprouve un mini-jeu sans lancer de descente (le concepteur, 17/09).
function lanceCouperetEssai(cible?: number): void {
  const gabarit = tableauCouperet(1)
  const volumeL = volumeDepart(gabarit) * params.litersPerParticle
  const trait = cible !== undefined && Number.isFinite(cible) && cible > 0 ? Math.round(cible * 10) / 10 : tireTrait(volumeL, Math.random)
  if (miseEnBonbonne) fermeMiseEnBonbonne()
  auHub = false
  hasPlayed = true
  document.body.classList.add('playing')
  testLevel = tableauCouperet(trait)
  restart()
}
;(window as unknown as { __couperet: (cible?: number) => void }).__couperet = lanceCouperetEssai
// JOUER LE PALET EN ESSAI (le pupitre, et la sonde __palet()) : la piste
// seule, hors run — trois lancers, le verdict, rien ne se gagne
function lancePaletEssai(): void {
  if (miseEnBonbonne) fermeMiseEnBonbonne()
  auHub = false
  hasPlayed = true
  document.body.classList.add('playing')
  testLevel = salleMiniJeu(CODE_PALET, tableauPalet)
  restart()
}
;(window as unknown as { __palet: () => void }).__palet = lancePaletEssai
// JOUER LES RAFALES EN ESSAI (le pupitre, et la sonde __rafales())
function lanceRafalesEssai(): void {
  if (miseEnBonbonne) fermeMiseEnBonbonne()
  auHub = false
  hasPlayed = true
  document.body.classList.add('playing')
  testLevel = salleMiniJeu(CODE_RAFALES, tableauRafales)
  restart()
}
;(window as unknown as { __rafales: () => void }).__rafales = lanceRafalesEssai
// JOUER LES ORBITES EN ESSAI (le pupitre, et la sonde __orbites())
function lanceOrbitesEssai(): void {
  if (miseEnBonbonne) fermeMiseEnBonbonne()
  auHub = false
  hasPlayed = true
  document.body.classList.add('playing')
  testLevel = salleMiniJeu(CODE_ORBITES, tableauOrbites)
  restart()
}
;(window as unknown as { __orbites: () => void }).__orbites = lanceOrbitesEssai

// JOUER LES CIBLES EN ESSAI (le pupitre, et la sonde __cibles())
function lanceCiblesEssai(): void {
  if (miseEnBonbonne) fermeMiseEnBonbonne()
  auHub = false
  hasPlayed = true
  document.body.classList.add('playing')
  testLevel = salleMiniJeu(CODE_CIBLES, tableauCibles)
  restart()
}
;(window as unknown as { __cibles: () => void }).__cibles = lanceCiblesEssai

// VOIR LA RONDE (le pupitre, et la sonde __ronde()) : le tableau de
// démonstration des puits — en glace, lancé, sans fin
function lanceRondeEssai(): void {
  if (miseEnBonbonne) fermeMiseEnBonbonne()
  auHub = false
  hasPlayed = true
  document.body.classList.add('playing')
  testLevel = salleMiniJeu(CODE_RONDE, tableauRonde)
  restart()
}
;(window as unknown as { __ronde: () => void }).__ronde = lanceRondeEssai

function newExpedition(avecCarte = false): void {
  sauveEssai = null // la run d'avant l'essai n'est plus celle qu'on joue
  levelIndex = 0
  voieRang = 0 // une descente neuve repart du premier rang du plan
  voieVues.clear()
  run.bonbonneLiters = 0
  bbGesteConnu = false
  run.runTime = 0
  // la fiole de SECOND SOUFFLE ajoute son échantillon de secours au départ
  run.vies = Math.min(VIES_MAX, 1 + (fioleActive('second-souffle') ? 1 : 0))
  run.conclues = 0
  run.instruments = []
  run.xp = 0
  run.livreTotal = 0
  run.memoireGagnee = 0
  // le corps repart ENTIER : les sacrifices d'une run ne suivent pas dans
  // la suivante (le laboratoire recommence avec un échantillon neuf)
  run.essence = 1
  run.confinementDu = 0
  run.evenementsVus = []
  run.primeSalle = null
  // les éclats de mémoire repoussent : une nouvelle run, une nouvelle chance
  eclatsPrisRun.clear()
  purgeCondensat() // la bourse d'une run commence toujours vide
  economatIntercalaire = null
  minijeuIntercalaire = null
  minijeuForce = false
  economatVisiteCetteRun = false
  clefCachette = false
  // les PROVISIONS du comptoir se livrent maintenant — après la remise à
  // zéro (le viatique s'ajoute à une bonbonne vide), avant la première salle
  appliqueProvisions()
  carteRun = { ...departCarte(carte), graineRun: graineRun() }
  premiereSalleDeLaRun = avecCarte
  // la récolte repart avec la run ; l'entrée dans le premier module la
  // rattachera à lui (entreModuleRun)
  run.recolte = recolteNeuve(carteRun.module, run.instruments, paliersAtteints(run.xp))
  if (avecCarte) {
    // AU SAS DE LANCEMENT, la carte s'ouvre : le premier module se choisit
    // sur le plan, puis ses salles en vignettes — la première salle de la
    // run n'est plus la première de la bibliothèque
    montreCarteRun('depart')
    return
  }
  // sans carte (outils, essais automatisés) : on entre d'office par la
  // première coursive ouverte, et la salle 1 se joue comme avant
  const premiere = choixModules(carte, carteRun, orbesAcquis()).find(
    (x) => !x.orbeManquant,
  )
  if (premiere)
    carteRun =
      entreModule(carte, carteRun, premiere.module.id, orbesAcquis()) ??
      carteRun
  run.recolte = recolteNeuve(carteRun.module, run.instruments, paliersAtteints(run.xp))
  restart()
}

// Fin de run (dernier échantillon dispersé, ou expédition conclue) : le
// laboratoire rappelle — on se réveille AU HUB, prêt à relancer par le sas.
function retourAuLabo(): void {
  sauveEssai = null // la run d'avant l'essai n'est plus celle qu'on joue
  // (le récit et les fins ne se livrent plus ici : une run perdue ou
  // abandonnée ne raconte rien — c'est l'expédition BOUCLÉE qui les sert)
  // LE DISTILLATEUR (réparé) : la prime du retour — le delta garanti
  if (stationDebout('distillateur', records.estRepare('distillateur')) && !testLevel) {
    gagneMemoireRun(2)
    toastFile.push({
      nom: '+2 MÉMOIRE — la prime du retour',
      icone: '⚗️',
      sur: 'LE DISTILLATEUR',
    })
  }
  // LES STATIONS RALLUMÉES EN DESCENTE (salles événement) : le hub les
  // montre déjà rallumées — on dit au joueur que c'est son œuvre
  for (const id of stationsRallumeesEnRoute) {
    const r = reparationDef(id)
    if (r)
      toastFile.push({
        nom: `${r.nom} — ${r.detail}`,
        icone: r.icone,
        sur: 'RALLUMÉ PENDANT VOTRE DESCENTE',
      })
  }
  stationsRallumeesEnRoute = []
  voieIntercalaire = null
  voieGenereeChoisie = null
  voieDuJourForcee = false // la descente du jour forcée valait UNE run
  voieRang = 0 // la profondeur est déjà consignée au palmarès, en direct
  voieVues.clear()
  levelIndex = 0
  run.bonbonneLiters = 0
  run.runTime = 0
  run.vies = 1
  run.conclues = 0
  run.instruments = []
  run.xp = 0
  run.livreTotal = 0
  run.ended = false
  run.memoireGagnee = 0
  // LA PURGE : le labo confisque la matière de la run — la mémoire reste
  purgeCondensat()
  economatIntercalaire = null
  minijeuIntercalaire = null
  minijeuForce = false
  economatVisiteCetteRun = false
  clefCachette = false
  entrerHub()
  majBoutonsRun()
}
// L'ÉCRAN DE DISPERSION paraît TOUT SEUL, une seconde après la perte du
// corps — le temps de voir le nuage se défaire. Avant, il fallait deviner
// qu'il fallait presser R : la run semblait sans fin, le game over
// « ne fonctionnait pas ». Deux visages selon la réserve d'échantillons :
// « RELANCE » (il en reste) ou « FIN » (c'était le dernier).
let ecranDispersion: 'aucun' | 'relance' | 'fin' = 'aucun'
let dispersionDelai = 0
let perduAvant = false
// Battement avant l'écran, selon CE QUI a été perdu :
// — le corps s'est défait (dispersed) : une seconde, on l'a vu partir ;
// — la RÉSERVE est à sec (endgame.spent) : le corps gelé dérive encore et
//   une paroi peut le renvoyer au sas. On lui laisse ce sursis, puis le
//   protocole conclut. Sans lui, la run ne se terminait JAMAIS : le palet
//   dérivait sans fin et « ÉCHANTILLON PERDU » n'arrivait pas — c'était le
//   game over qui « ne fonctionnait pas ».
// l'agonie joue d'abord (game/paupiere.ts) : l'écran ne paraît qu'après
const DELAI_DISPERSION = AGONIE_DUREE + 0.4
const SURSIS_EPUISE = 6

// Sonde de test : l'état de la fin de run depuis la console (comme __run)
const sondeFin = {
  get ecran() {
    return ecranDispersion
  },
  get delai() {
    return dispersionDelai
  },
  get hub() {
    return auHub
  },
  get spent() {
    return endgame.spent
  },
  get lastCall() {
    return endgame.lastCall
  },
  get vise() {
    return input.aimActive
  },
  get collecte() {
    return endgame.enCollecte
  },
  get sortie() {
    return run.exitTimer
  },
  get finie() {
    return run.ended
  },
}
;(window as unknown as { __fin: typeof sondeFin }).__fin = sondeFin

function afficheDispersion(): void {
  if (ecranDispersion !== 'aucun') return
  dispersionDelai = 0
  if (run.vies > 1) {
    ecranDispersion = 'relance'
    // la reprise n'est pas une fin : une scène du voile, sans image, qui
    // dit les secours qui restent ; le levier fait ce que faisait le bouton
    mbMontreFinDescente('reprise', releveDeLaRun(), resetAction)
    return
  }
  // dernier échantillon : GAME OVER — la sauvegarde de la principale
  // s'efface (la run est perdue), la secondaire n'y touche pas
  ecranDispersion = 'fin'
  effaceRun()
  // LE SCÉNARIO : la cinématique de défaite joue d'abord ; la scène de fin
  // vient APRÈS elle (sans cinématique, tout de suite). Le relevé se lit
  // maintenant : la run n'est purgée qu'au retour au labo. Si l'écran a
  // changé pendant la cinématique (quitter la descente), la scène ne vient pas.
  const r = releveDeLaRun()
  const ouvre = (): void => {
    if (ecranDispersion === 'fin' && !mbFinOuverte()) mbMontreFinDescente('perdue', r, resetAction)
  }
  void joueMoment('run-perdue').then(ouvre, ouvre)
}

/** QUITTER LA DESCENTE : la partie s'arrête et l'on revient au MENU (pas au
 * module — quitter, c'est vraiment sortir). La descente en cours est perdue,
 * les acquis (mémoire, liens, fioles, records) restent : ils survivent à
 * tout. Le bouton principal redira alors COMMENCER. */
function quitteAuMenu(): void {
  sauveEssai = null // la run d'avant l'essai n'est plus celle qu'on joue
  effaceRun()
  ecranDispersion = 'aucun'
  overlay.classList.remove('visible')
  if (mbFinOuverte()) fermeMiseEnBonbonne() // la scène de fin remplace l'overlay
  // l'état de descente se remet à zéro sans passer par le module
  voieIntercalaire = null
  voieGenereeChoisie = null
  voieDuJourForcee = false
  voieRang = 0
  voieVues.clear()
  levelIndex = 0
  economatIntercalaire = null
  minijeuIntercalaire = null
  minijeuForce = false
  economatVisiteCetteRun = false
  clefCachette = false
  run.ended = false
  purgeCondensat()
  testLevel = null
  // ON REVIENT À L'ÉTAT DU CHARGEMENT : le hub derrière la fiche, et le
  // bouton COMMENCER qui y entre. Le drapeau à FAUX prenait le chemin de la
  // navigation directe (?tableau=N) dans closeHome, qui relance la salle
  // courante : après « quitter la descente », COMMENCER repartait en salle
  // 1 sans passer par le hub (revue du 16/09).
  auHub = true
  hasPlayed = false // la partie est close : le bouton redit COMMENCER
  document.body.classList.remove('playing')
  // la cuve de l'accueil revient derrière la fiche, et elle VIT comme au
  // chargement : figée, elle ne rendrait plus ce qu'on y éjecte
  input.paused = false
  homeRestartBtn.hidden = true
  restart() // la cuve de l'accueil reprend sa place derrière la fiche
  majVoieHud()
  majBoutonsRun()
  openHome()
}

// Recommencer un tableau relance l'essai ; une expédition conclue (bilan
// affiché) ou un échantillon dispersé repart pour une expédition neuve.
// En mode prototype (21-A bis) : l'essai conclu ramène au protocole, la
// dispersion remet l'échantillon en cuve pour un nouvel essai du bis.
function resetAction(): void {
  // LA SCÈNE DE FIN tient le voile (la cérémonie se tait) : son levier la
  // ferme d'abord, puis fait ce que le bouton annonçait. R aussi, mais
  // seulement si le focus a quitté le voile : input.ts laisse au voile les
  // touches qui le visent (cibleHorsJeu), et le levier y a le focus
  if (mbFinOuverte()) fermeMiseEnBonbonne()
  if (miseEnBonbonne) return // la mise en bonbonne se conclut par une carte
  if (testLevel) {
    if (run.ended) {
      if (fromEditor) {
        void openEditor() // l'essai vient de l'éditeur : on y retourne
        return
      }
      if (fromPlanche) {
        retournePlanche() // l'essai vient de la planche : on y retourne
        return
      }
      if (fromCreation) {
        // la salle venait de l'écran CRÉATIONS : on y retourne, records relus
        // — et la fiche dessous redevient celle d'avant la partie
        fromCreation = null
        reviensDeCommunaute()
        ecranCreations.open()
        return
      }
      // la file d'essai continue : le sas mène à la salle suivante —
      // en jouant d'abord les cinématiques qui la précèdent
      if (testQueue.length > 0) {
        joueCinesEnTete(() => {
          const lv = testQueue.shift()
          if (!lv || estCine(lv)) {
            // il ne restait que des cinématiques : la file est finie
            testLevel = null
            newExpedition()
            openHome()
            return
          }
          testLevel = lv
          run.runTime = 0
          restart()
        })
        return
      }
      testLevel = null
      newExpedition()
      openHome()
      return
    }
    run.runTime = 0
    restart()
    return
  }
  if (ecranDispersion !== 'aucun') {
    // l'écran de dispersion est à l'écran : le bouton fait ce qu'il annonce
    const quoi = ecranDispersion
    ecranDispersion = 'aucun'
    overlay.classList.remove('visible')
    if (quoi === 'fin') {
      retourAuLabo()
      return
    }
    // un échantillon de secours prend le relais : retour à la première
    // goutte du tableau — la run continue
    run.vies -= 1
    restart()
    return
  }
  if (auHub) {
    // au hub, rien ne se paie : la dispersion recompose, R recommence
    restart()
    return
  }
  if (run.ended) {
    // expédition conclue : le bilan ramène au labo — le sas relancera
    retourAuLabo()
    return
  }
  if (sim.dispersed) {
    // R pressé avant la fin du battement : l'écran paraît tout de suite
    afficheDispersion()
    return
  }
  restart()
}

document.getElementById('overlay-btn')!.addEventListener('click', resetAction)

// L'AMORCE des présets reste au démarrage, pour tout le monde : le préset
// par défaut des testeurs s'applique ici, sans le banc (amorcePresets.ts).
amorcePresets(params)
let pane: Pane | null = null
let benchHost: HTMLElement | null = null
const chargeBanc = chargeUneFois('le banc de réglage', async () => {
    const { createBench } = await import('./bench/bench')
    const p = createBench(params, monitor, {
      reset: resetAction,
      autoZoom: () => camera.resetAutoZoom(),
      oeil: { regl: oeilRegl, defauts: OEIL_DEFAUTS, sauve: sauveOeil },
      // le PUPITRE au banc : mêmes manœuvres, catalogue lu sur le panneau
      pupitre: { sections: cataloguePupitre(), lance: actionPupitre },
      perf: { copier: copiePerf, envoyer: envoiePerf },
      ciel: cielReglages,
      parallaxe: parallaxeReglages,
      tableaux: TABLEAUX.map((t) => t.name),
      gotoTableau: (index) => {
        testLevel = null // le banc navigue dans l'expédition, pas dans le prototype
        auHub = false
        fromEditor = false
        levelIndex = index
        restart()
      },
      gotoBis: () => startBisTest(),
      sound: {
        get actif() {
          return audio.enabled
        },
        set actif(v: boolean) {
          audio.resume()
          audio.setEnabled(v)
          if (v) {
            bande.eveiller()
          }
          majInviteSon()
        },
        get volume() {
          return audio.volume
        },
        set volume(v: number) {
          audio.setVolume(v)
        },
      },
    }, { defautDejaApplique: true })
    pane = p
    benchHost = p.element.closest('.tp-dfwv') as HTMLElement | null
    return p
})
input.onReset = resetAction
input.onZoom = (factor, cx, cy) =>
  camera.zoomAt(factor, cx, cy, window.innerWidth, window.innerHeight, params)
input.onPan = (dx, dy) => camera.panBy(dx, dy)
input.onPanEnd = (vx, vy) => camera.flingBy(vx, vy)
input.onVortex = (clientX, clientY) => {
  if (params.vortexEnabled < 0.5) return // outil de test, coupé dans le protocole
  const w = camera.screenToWorld(
    clientX,
    clientY,
    window.innerWidth,
    window.innerHeight,
  )
  vortex.x = w.x
  vortex.y = w.y
  vortex.timer = params.vortexDuration
  audio.vortex()
  bande.bruitage('vortex-sas', 0.55)
}

// LES COMMANDES DE L'ATH. Trois boutons restent à l'écran (le tiroir, la
// pause, le temps — plus le retour à l'éditeur pendant un essai) ; les
// autres se rangent dans le tiroir, bâti depuis game/athTiroir.ts.
const touchbar = document.getElementById('touchbar') as HTMLDivElement
const tiroir = document.getElementById('tiroir') as HTMLDivElement
function athBouton(
  hote: HTMLElement,
  nom: NomPicto,
  title: string,
  onTap: () => void,
  cls = '',
): HTMLButtonElement {
  const b = document.createElement('button')
  b.type = 'button'
  b.dataset.picto = nom
  b.innerHTML = picto(nom)
  b.title = title
  b.setAttribute('aria-label', title)
  if (cls) b.className = cls
  b.addEventListener('click', onTap)
  hote.appendChild(b)
  return b
}
/** Change le pictogramme d'un bouton SANS réécrire le DOM à chaque image :
 *  seul le svg est remplacé, le nom et la touche restent. */
function posePicto(b: HTMLButtonElement, nom: NomPicto): void {
  if (b.dataset.picto === nom) return
  b.dataset.picto = nom
  b.querySelector('svg')?.remove()
  b.insertAdjacentHTML('afterbegin', picto(nom))
}

// Panneaux de lecture : la légende des surfaces et les trois états (qui
// bloque quoi). Chips étiquetées en tête de barre — mises en évidence, sans
// rivaliser avec le sélecteur d'état. Un seul panneau ouvert à la fois.
const legend = document.getElementById('legend') as HTMLDivElement
const statesPanel = document.getElementById('states') as HTMLDivElement
function togglePanel(el: HTMLDivElement, other: HTMLDivElement): void {
  const show = !el.classList.contains('visible')
  other.classList.remove('visible')
  el.classList.toggle('visible', show)
}
const toggleLegend = (): void => togglePanel(legend, statesPanel)
const toggleStates = (): void => togglePanel(statesPanel, legend)
document.getElementById('legend-close')!.addEventListener('click', toggleLegend)
document.getElementById('states-close')!.addEventListener('click', toggleStates)

// Banc de réglage : plus de panneau flottant permanent en haut — le bouton
// BANC de la barre le montre et le masque. Le premier appui le CHARGE
// (Tweakpane et le banc ne sont pas dans le paquet de départ), puis le
// montre : Tweakpane pose son panneau ouvert, c'est ce qu'on a demandé.
function toggleBench(): void {
  if (benchHost) {
    benchHost.style.display = benchHost.style.display === 'none' ? '' : 'none'
    return
  }
  void chargeBanc() // en route : un second appui rejoint le même chargement
}

// Le tiroir — placé après toggleLegend, toggleStates, toggleBench : le geste
// LÉGENDE / ÉTATS / BANC ci-dessous les appelle.
let tiroirOuvert = false
const btnTiroir = athBouton(touchbar, 'menu', 'les autres commandes', () =>
  ouvreTiroir(!tiroirOuvert),
)
btnTiroir.setAttribute('aria-expanded', 'false')
btnTiroir.setAttribute('aria-controls', 'tiroir')

function basculeSon(): void {
  audio.resume()
  audio.setEnabled(!audio.enabled)
  if (audio.enabled) {
    bande.eveiller()
  }
  majInviteSon()
  pane?.refresh()
}
const GESTES_TIROIR: Record<string, () => void> = {
  legende: () => toggleLegend(),
  etats: () => toggleStates(),
  dossier: () => ouvreDossier(!dossierOuvert),
  station: () => ouvreStation(true),
  recadrer: () => camera.resetAutoZoom(),
  vortex: () => {
    input.vortexArmed = !input.vortexArmed
  },
  son: () => basculeSon(),
  recommencer: () => resetAction(),
  fiche: () => openHome(),
  banc: () => toggleBench(),
}
const boutonsTiroir: Record<string, HTMLButtonElement> = {}
// toutes les entrées sont bâties, vortex compris : c'est la boucle qui le
// montre ou le masque selon le réglage (params.vortexEnabled peut changer)
for (const e of entreesTiroir({ vortexActif: true })) {
  const b = athBouton(tiroir, e.picto, e.nom, () => {
    // le vortex s'ARME et le son BASCULE : le tiroir reste ouvert pour qu'on
    // voie l'état changer ; tout le reste ouvre autre chose — il cède la place
    if (e.id !== 'vortex' && e.id !== 'son') ouvreTiroir(false)
    GESTES_TIROIR[e.id]()
  })
  b.insertAdjacentHTML('beforeend', `<span class="ti-nom">${e.nom}</span><kbd></kbd>`)
  b.dataset.manoeuvre = e.manoeuvre ?? ''
  boutonsTiroir[e.id] = b
}
const chipLegend = boutonsTiroir.legende
const chipStates = boutonsTiroir.etats
const chipBench = boutonsTiroir.banc
const btnVortex = boutonsTiroir.vortex
const btnSound = boutonsTiroir.son

/** Les touches affichées sont celles EN VIGUEUR : relues à chaque ouverture,
 *  le joueur a pu les redéfinir entre-temps. */
function majTouchesTiroir(): void {
  for (const b of Object.values(boutonsTiroir)) {
    const kbd = b.querySelector('kbd') as HTMLElement
    const m = b.dataset.manoeuvre
    const t = m ? toucheDe(m) : null
    kbd.textContent = t ? nomTouche(t) : ''
    kbd.hidden = !t
  }
}
function ouvreTiroir(v: boolean): void {
  tiroirOuvert = v
  tiroir.hidden = !v
  btnTiroir.classList.toggle('active', v)
  btnTiroir.setAttribute('aria-expanded', String(v))
  if (v) majTouchesTiroir()
}
// un toucher ailleurs le referme — sans RETENIR le toucher : viser la cuve
// avec le tiroir ouvert vise, et le referme au passage
document.addEventListener(
  'pointerdown',
  (ev) => {
    if (!tiroirOuvert) return
    const t = ev.target as Node
    if (tiroir.contains(t) || btnTiroir.contains(t)) return
    ouvreTiroir(false)
  },
  true,
)
// Échap, tiroir ouvert, referme le tiroir — et ne mène PAS à la fiche
window.addEventListener(
  'keydown',
  (ev) => {
    if (!tiroirOuvert || ev.key !== 'Escape') return
    ev.preventDefault()
    ev.stopImmediatePropagation()
    ouvreTiroir(false)
  },
  true,
)

// LE REPOS (game/athRepos.ts) : main.ts ne fait que dire l'heure du dernier
// geste VERS l'interface. Le stick ne compte pas : il bouge en permanence.
let dernierGesteAth = performance.now()
function reveilleAth(): void {
  dernierGesteAth = performance.now()
}
window.addEventListener(
  'pointermove',
  (ev) => {
    if (pointeurPres(ev.clientX, ev.clientY, postesAth)) reveilleAth()
  },
  { passive: true },
)
for (const sel of ['#touchbar', '#tiroir', '#statebar', '.ath-etat'])
  document.querySelector(sel)?.addEventListener('pointerdown', reveilleAth)

// Le cadran des états publie sa propre hauteur (--cadran-h) : voir sa
// déclaration plus bas, avec statebarEl.
const btnPause = athBouton(touchbar, 'pause', 'pause (espace)', () => input.togglePause())
const tbTime = document.createElement('div')
tbTime.id = 'tb-time'
touchbar.appendChild(tbTime)
let replieTemps = 0
/** ‹ et › ne paraissent que 3 s après un toucher sur ×N (ou au survol) :
 *  la vitesse est une INFO permanente, ses réglages non. */
function deplieTemps(): void {
  tbTime.classList.add('deplie')
  window.clearTimeout(replieTemps)
  replieTemps = window.setTimeout(() => tbTime.classList.remove('deplie'), 3000)
}
const pasTemps = (label: string, title: string, sens: -1 | 1): void => {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'tb-pas'
  b.textContent = label
  b.title = title
  b.addEventListener('click', () => {
    input.stepWarp(sens)
    deplieTemps()
  })
  tbTime.appendChild(b)
}
pasTemps('‹', 'ralentir le temps (,)', -1)
const tbSpeed = document.createElement('button')
tbSpeed.type = 'button'
tbSpeed.id = 'tb-speed'
tbSpeed.textContent = '×1'
tbSpeed.title = 'vitesse du temps simulé — toucher pour la régler'
tbSpeed.addEventListener('click', deplieTemps)
tbTime.appendChild(tbSpeed)
pasTemps('›', 'accélérer le temps (.)', 1)
// Retour à l'éditeur : n'apparaît que pendant l'essai d'un tableau édité
const chipEditor = athBouton(
  touchbar,
  'editeur',
  'revenir à l’éditeur (le tableau est retrouvé tel qu’il était)',
  () => void openEditor(),
  'tb-editor',
)
chipEditor.insertAdjacentHTML('beforeend', '<span class="ti-nom">ÉDITEUR</span>')
chipEditor.style.display = 'none'
// (La puce « ⌂ HUB » — le hub à tout moment, outil de conception — a été
// retirée le 16/09 : elle menait au hub AVEC une run en cours, et le sas
// reprenait cette run en silence — le joueur croyait commencer et se
// retrouvait en salle 4. On n'arrive au hub qu'en mourant, en bouclant
// l'expédition, ou par le menu ; et dans ces trois cas la sauvegarde est
// effacée.)

// ---- LE CADRAN DU CYCLE (refonte du sélecteur d'état) -------------------
// Trois LOGEMENTS fixes — ❄ à gauche, 💧 au centre, 💨 à droite : la
// mémoire musculaire tient, au doigt comme à la manette (X / B / Y). Mais
// ce qu'ils montrent a changé : le logement de l'état COURANT devient le
// MÉDAILLON (l'identité, pas une commande), et les autres portent le NOM
// de la TRANSFORMATION qui y mène (FUSION, SOLIDIFICATION…), le
// vocabulaire de l'écran des mémoires. Les trois restent TOUJOURS
// affichés : une transformation non tissée GRISE son logement, cadenas au
// coin (#455). Les cacher faisait disparaître la vapeur en passant en
// glace, comme un état jamais débloqué — le joueur ne voyait plus ce qui
// restait à tisser.
// Le médaillon reste cliquable : re-toucher son état, c'est demander le
// retour au liquide (le geste historique du dégel ne se perd pas).
const stateEau = document.getElementById('state-eau') as HTMLButtonElement
const stateGlace = document.getElementById('state-glace') as HTMLButtonElement
const stateVapeur = document.getElementById('state-vapeur') as HTMLButtonElement
const stateZoneEl = document.getElementById('state-zone') as HTMLDivElement
const statebarEl = document.getElementById('statebar') as HTMLDivElement

// Le cadran publie sa hauteur réelle : les boutons de relance se posent
// AU-DESSUS de lui. (Avant, tout s'empilait sur la barre du bas via sa
// propre variable de hauteur mesurée ; en colonne sur téléphone elle
// mesurait ~459 px, et la barre de rejeu partait hors de l'écran.)
function publieHauteurCadran(): void {
  const h = Math.round(statebarEl.getBoundingClientRect().height)
  if (h > 0) document.documentElement.style.setProperty('--cadran-h', `${h}px`)
}
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(publieHauteurCadran).observe(statebarEl)
} else {
  window.addEventListener('resize', publieHauteurCadran)
}
publieHauteurCadran()

stateEau.addEventListener('click', () => input.demande('eau'))
stateGlace.addEventListener('click', () => input.demande('glace'))
stateVapeur.addEventListener('click', () => input.demande('vapeur'))

// Le GARDE du cycle : en descente (hors tableau d'atelier et tableaux
// « états libres »), une transformation MANUELLE exige son lien tissé.
// Les régimes du décor (zones, chaudière, cryostase) n'y passent pas.
const CYCLE_PAR_ETAT = {
  eau: 'liquide',
  glace: 'solide',
  vapeur: 'gaz',
} as const
function cycleGateActif(): boolean {
  return testLevel === null && level.etats !== 'libres'
}
input.peutDevenir = (vers) => {
  if (!cycleGateActif()) return true
  const t = transfoEntre(
    CYCLE_PAR_ETAT[input.etatManuel()],
    CYCLE_PAR_ETAT[vers],
  )
  return (
    t !== null &&
    transfoTenue(t.id, records.eveilAcquis(), records.verrousCycle())
  )
}
// Un refus MONTRE le verrou : le logement visé paraît quelques secondes,
// cadenassé, le nom du lien à tisser dessus — l'envie se sème là.
const verrouEtat = { slot: null as EtatManuel | null, jusqua: 0 }
input.onDevenirRefuse = (vers) => {
  verrouEtat.slot = vers
  verrouEtat.jusqua = performance.now() / 1000 + 2.6
}

// Le cadran ne réécrit le DOM que quand sa SIGNATURE change — pas à
// chaque image. La zone forcée verrouille tout et s'annonce en badge.
let cadranSignature = ''
function majCadranEtats(zoneActive: ZoneForce): void {
  const cur = input.etatManuel()
  const manetteActive = manette.lastActivity > input.lastPointerAt
  const verrou =
    verrouEtat.slot !== null && performance.now() / 1000 < verrouEtat.jusqua
      ? verrouEtat.slot
      : null
  const acquis = records.eveilAcquis()
  const verrousCycle = records.verrousCycle()
  const gate = cycleGateActif()
  const zone = zoneActive !== 'libre'
  const sig = [
    cur,
    manetteActive,
    verrou,
    zoneActive,
    gate,
    acquis.join('+'),
    verrousCycle.join('+'),
  ].join('|')
  if (sig === cadranSignature) return
  cadranSignature = sig
  reveilleAth() // l'état change (clavier, doigt ou manette) : le cadran se montre
  const NOMS_ETAT = {
    eau: 'LIQUIDE',
    glace: 'GLACE',
    vapeur: 'VAPEUR',
  } as const
  const slots = [
    { el: stateGlace, etat: 'glace' as const, kbd: 'F', pad: 'X' },
    {
      el: stateEau,
      etat: 'eau' as const,
      kbd: cur === 'vapeur' ? 'G' : 'F',
      pad: 'B',
    },
    { el: stateVapeur, etat: 'vapeur' as const, kbd: 'G', pad: 'Y' },
  ]
  for (const s of slots) {
    const label = s.el.querySelector('.st-label') as HTMLElement | null
    const kbd = s.el.querySelector('kbd') as HTMLElement | null
    if (!label || !kbd) continue
    const estCur = s.etat === cur
    const t = estCur
      ? null
      : transfoEntre(CYCLE_PAR_ETAT[cur], CYCLE_PAR_ETAT[s.etat])
    const tenue =
      t !== null && (!gate || transfoTenue(t.id, acquis, verrousCycle))
    // LES TROIS LOGEMENTS RESTENT TOUJOURS À LEUR PLACE. Un lien non tissé
    // ne cache plus son logement : il le GRISE, cadenas au coin. Avant, en
    // passant de liquide à glace, la vapeur (la SUBLIMATION, non tissée)
    // disparaissait comme jamais débloquée — le cadran changeait de forme
    // avec l'état, et le joueur ne voyait plus ce qui restait à tisser.
    const verrouille = !estCur && !tenue
    // un refus tout juste essuyé AVIVE le logement cadenassé un instant
    const refuse = verrouille && verrou === s.etat
    s.el.hidden = false
    s.el.classList.toggle('st-cur', estCur)
    s.el.classList.toggle('st-verrou', verrouille)
    s.el.classList.toggle('st-refus', refuse)
    // PAS désactivé : le toucher (ou X/Y) sur un logement cadenassé passe
    // par le refus, qui l'avive et le dit — un bouton mort ne dit rien
    s.el.disabled = zone
    label.textContent = !estCur && t ? t.nom : NOMS_ETAT[s.etat]
    if (verrouille) kbd.innerHTML = picto('verrou')
    else kbd.textContent = manetteActive ? s.pad : s.kbd
    kbd.hidden = estCur
    s.el.title = estCur
      ? 're-toucher : revenir liquide'
      : verrouille
        ? `${t?.nom} — mémoire non tissée. Passez par le liquide, ou tissez le lien à l’écran des MÉMOIRES.`
        : (t?.desc ?? '')
  }
  statebarEl.classList.toggle('st-zone', zone)
  stateZoneEl.hidden = !zone
  if (zone)
    stateZoneEl.innerHTML = `${picto('verrou')} ${ZONE_CAUSES[zoneActive]} — RÉGIME IMPOSÉ`
}

// ---- LE DOSSIER DE DESCENTE : un carnet court, lu en jouant -------------
// TAB (l'entrée DOSSIER du tiroir ≡, R3 à la manette) fait glisser le panneau
// depuis la droite. Il ne fige RIEN — la descente continue derrière —, il
// doit donc se lire d'un coup d'œil entre deux gestes : l'objectif de la
// salle, le corps, les états, le butin, l'équipement, et pas une phrase.
// La première version expliquait chaque ligne (huit phrases, un rail des
// salles, des pastilles d'atelier) ; un joueur l'a trouvée « beaucoup trop
// chargée » : les explications vivent dans les infobulles, plus à l'écran.
// Rafraîchi quatre fois par seconde tant qu'il est ouvert ; fermé, il ne
// coûte pas une instruction.
const dossierEl = document.getElementById('dossier') as HTMLElement
const doCorps = document.getElementById('do-corps') as HTMLDivElement
const doChrono = document.getElementById('do-chrono') as HTMLElement
const doPied = document.getElementById('dossier-pied') as HTMLElement
dossierEl.hidden = false // le panneau vit hors-champ : c'est le glissement qui le montre
dossierEl.setAttribute('aria-hidden', 'true')
let dossierOuvert = false
let dossierProchainMaj = 0
let doPiedEcrit = ''
// Le dernier appui CLAVIER : le reste du jeu ne départage que la manette et
// le pointeur, or c'est Tab qui ouvre le dossier — sans cette heure, un
// joueur passé de la manette au clavier se voyait réclamer « B ».
let dossierClavierAt = -1e9
window.addEventListener('keydown', () => {
  dossierClavierAt = performance.now() / 1000
})
const dossierTactile = window.matchMedia('(pointer: coarse)')

function peripheriqueDossier(): Peripherique {
  return peripheriqueALaMain({
    manetteConnectee: manette.connectee,
    manetteAt: manette.lastActivity,
    pointeurAt: input.lastPointerAt,
    clavierAt: dossierClavierAt,
    tactile: dossierTactile.matches,
  })
}

/** Des pastilles : une réserve qui se compte sur les doigts, pas un ratio. */
const doPastilles = (n: number, max: number, cls = ''): string => {
  let h = '<span class="do-pastilles">'
  for (let i = 0; i < max; i++)
    h += `<i class="${cls}${i < n ? ' plein' : ''}"></i>`
  return h + '</span>'
}

/** Une LIGNE de jauge : le mot, la barre, la valeur — rien dessous. */
function doLigne(
  mot: string,
  valeur: string,
  frac: number,
  o: { cls?: string; jauge?: string; titre?: string } = {},
): string {
  const p = Math.max(0, Math.min(1, frac)) * 100
  return (
    `<div class="do-ligne ${o.cls ?? ''}"${o.titre ? ` title="${o.titre}"` : ''}>` +
    `<span>${mot}</span>` +
    `<div class="do-jauge ${o.jauge ?? ''}"><i style="width:${p}%"></i></div>` +
    `<b>${valeur}</b></div>`
  )
}

/** LE DOSSIER, ÉCRIT POUR CELUI QUI DESCEND : ce que je dois faire ICI,
 *  ce qu'il me RESTE, ce que je PEUX, ce que j'EMPORTE. Hors descente (le
 *  laboratoire, un essai isolé), seul ce qui s'y applique s'affiche. */
function majDossier(): void {
  const enRun = !auHub && testLevel === null
  doChrono.textContent = enRun ? fmtTime(run.tableauTime) : '—'
  const litres = sim.liters()
  const p = peripheriqueDossier()

  // ---- LA SALLE : où l'on est, et ce qu'on vient chercher
  const total = longueurRun()
  const rang = Math.min(total, voieRang + 1)
  let salle =
    '<section class="do-sec do-salle"><div class="do-titre">' +
    `<b>${salleHub() ? 'LE LABORATOIRE' : level.name}</b>` +
    (enRun && total > 1 ? `<span>· salle ${rang}/${total}</span>` : '') +
    '</div>'
  if (enRun) {
    // l'objectif passe avant tout : c'est LA question du joueur
    if (level.par) {
      const atteint = litres >= level.par
      salle += doLigne(`RAMENER ${fmtL(level.par)}`, fmtL(litres), litres / level.par, {
        cls: `do-but${atteint ? ' atteint' : ''}`,
        jauge: `j-but${atteint ? ' plein' : ''}`,
        titre: atteint
          ? 'Le compte y est : le sas t’attend, le surplus part à la bonbonne.'
          : `Il manque ${fmtL(Math.max(0, level.par - litres))}.`,
      })
    } else {
      salle += '<div class="do-but"><span>ATTEINDRE LE SAS</span></div>'
    }
    const rec = records.tableauRecord(level.code)
    salle += rec
      ? `<div class="do-record">✦ record ${fmtL(rec.volume.liters)} · ${fmtTime(rec.chrono.time)}</div>`
      : '<div class="do-record vierge">aucun record</div>'
  }
  salle += '</section>'

  // ---- LE CORPS : ce qu'il reste, et ce qui presse
  const depart = sim.baseVolume > 0 ? sim.baseVolume : volumeDepart()
  const coque = Math.round(21 - 81 * chillNow())
  // sous ce seuil, le protocole conclut : la couleur suffit à le crier
  const critique = litres < params.criticalVolumeLiters * 1.7
  const corps =
    '<section class="do-sec do-reserves">' +
    doLigne('VOLUME', fmtL(litres), depart > 0 ? sim.playerCount / depart : 0, {
      cls: critique ? 'alerte' : '',
      jauge: critique ? 'j-alerte' : '',
      titre: `${sim.playerCount} gouttes sur ${depart}`,
    }) +
    doLigne('COQUE', motCoque(coque), chillNow(), {
      cls: coque < -20 ? 'froid' : '',
      jauge: 'j-froid',
      titre: `${coque > 0 ? '+' : ''}${coque}° — la coque ne se réchauffe pas d’une salle à l’autre`,
    }) +
    '<div class="do-duo">' +
    '<span title="Trois par salle ; se changer en vapeur soi-même les rend">DASHS' +
    doPastilles(sim.dashBudget, Math.max(sim.dashBudgetMax, sim.dashBudget)) +
    '</span>' +
    (enRun
      ? '<span title="Un échantillon relève d’une dispersion, une fois chacun">SECOURS' +
        doPastilles(run.vies, VIES_MAX, 'vie') +
        '</span>'
      : '') +
    '</div></section>'

  // ---- LES ÉTATS, sur une ligne : l'actuel marqué, les autres avec LEUR
  // commande vraie (celle de la table, redéfinie ou non, de l'appareil qui
  // a la main), ou le verrou si la mémoire n'est pas tissée
  const cur = input.etatManuel()
  const acquis = records.eveilAcquis()
  const verrous = records.verrousCycle()
  const gate = cycleGateActif()
  const NOMS: Record<EtatManuel, string> = {
    eau: 'LIQUIDE',
    glace: 'GLACE',
    vapeur: 'VAPEUR',
  }
  let cycle = '<section class="do-sec do-cycle">'
  for (const e of ['glace', 'eau', 'vapeur'] as EtatManuel[]) {
    if (e === cur) {
      cycle += `<span class="do-etat actuel" title="L’état du corps">${NOMS[e]}<i>◀</i></span>`
      continue
    }
    const t = transfoEntre(CYCLE_PAR_ETAT[cur], CYCLE_PAR_ETAT[e])
    const tenue = t !== null && (!gate || transfoTenue(t.id, acquis, verrous))
    if (!tenue) {
      cycle +=
        `<span class="do-etat verrou" title="${t ? t.nom : NOMS[e]} — mémoire non tissée : repasse par le liquide">` +
        `${NOMS[e]}${picto('verrou')}</span>`
      continue
    }
    const g = gesteEtat(p, toucheDe(e), boutonDe(e))
    cycle +=
      `<span class="do-etat" title="${t.nom}">${NOMS[e]}` +
      (g !== null ? `<kbd>${g}</kbd>` : '') +
      '</span>'
  }
  cycle += '</section>'

  // ---- LE BUTIN, sur une ligne : ce que la descente a déjà rapporté
  const butin = enRun
    ? '<section class="do-sec do-butin">' +
      `<span title="Bonbonne : ${run.bonbonneLiters.toFixed(2).replace('.', ',')} L sur ${capBonbonne()}">🫙<b>${run.bonbonneLiters.toFixed(1).replace('.', ',')} L</b></span>` +
      `<span title="Condensat">${iconeCeremonieHTML('condensat')}<b>${condensat} cL</b></span>` +
      `<span class="vert" title="Mémoire gagnée pendant la descente">${iconeCeremonieHTML('memoire')}<b>+${run.memoireGagnee}</b></span>` +
      '</section>'
    : ''

  // ---- L'ÉQUIPEMENT : des icônes et des noms ; ce que fait chaque objet,
  // l'infobulle le dit. Les mains vides n'occupent pas de place.
  const instrs = run.instruments
    .map((i) => carteDef(i))
    .filter((d): d is NonNullable<typeof d> => d !== null)
  const fioles = records
    .fiolesEquipees()
    .map((f) => fioleDef(f))
    .filter((d): d is NonNullable<typeof d> => d !== null)
  // l'icône est déjà du HTML : la case rendue d'un instrument (ou l'émoji
  // d'une carte perso), le glyphe d'une fiole, qui n'a pas de dessin rendu
  const objets = [
    ...instrs.map((d) => ({ ico: iconeInstrumentHTML(d), nom: d.nom, desc: d.desc })),
    ...fioles.map((d) => ({ ico: '<i>⚗</i>', nom: d.nom, desc: d.desc })),
  ]
  const equip =
    objets.length === 0
      ? ''
      : '<section class="do-sec do-equip">' +
        objets
          .map(
            (o) =>
              `<span title="${o.desc.replace(/"/g, '&quot;')}">${o.ico}${o.nom}</span>`,
          )
          .join('') +
        '</section>'

  doCorps.innerHTML = salle + corps + cycle + butin + equip

  // LE PIED dit le geste de l'appareil qui a la main — réécrit seulement
  // s'il change, il est relu quatre fois par seconde
  const pied = `<kbd>${gestesFermerDossier(p, toucheDe('dossier'), boutonDe('dossier')).join(' / ')}</kbd>FERMER`
  if (pied !== doPiedEcrit) {
    doPied.innerHTML = pied
    doPiedEcrit = pied
  }
}

function ouvreDossier(v: boolean): void {
  dossierOuvert = v
  dossierEl.classList.toggle('ouvert', v)
  dossierEl.setAttribute('aria-hidden', v ? 'false' : 'true')
  if (v) {
    majDossier()
    dossierProchainMaj = performance.now() / 1000 + 0.25
  }
}
document.getElementById('do-fermer')?.addEventListener('click', () => {
  ouvreDossier(false)
})
// sonde d'essai : ouvrir/fermer le dossier depuis la console (comme __sim)
;(window as unknown as { __dossier: (v: boolean) => void }).__dossier =
  ouvreDossier

// ---- L'ÉVEIL : la prise en main scénarisée ------------------------------
// Trois temps, diégétiques. (1) Sortie de cryostase : le corps est GLACE
// depuis le chargement, le plan large se joue, puis une carte pose l'état —
// pas de direction, l'élan se conserve, et un mystère qui donne envie.
// (2) L'invite plane au-dessus du corps : redevenir liquide (💧 / F), le
// bouton d'interface pulse — le DÉGEL est la réponse, pas un clic de plus.
// (3) Une dizaine d'impulsions données (appui puis relâcher), une carte scelle la
// leçon du VOLUME. La clé CLE_EVEIL mémorise le passage ; PARAMÈTRES →
// REFAIRE LA PRISE EN MAIN la rejoue sur le tableau en cours.
const eveil1El = document.getElementById('eveil1') as HTMLDivElement
const eveil2El = document.getElementById('eveil2') as HTMLDivElement
const eveilInviteEl = document.getElementById('eveil-invite') as HTMLDivElement
type EveilEtape =
  | 'off'
  | 'zoom'
  | 'annonce1' // le monde décélère : la carte de cryostase s'annonce
  | 'glace'
  | 'invite'
  | 'gestes'
  | 'annonce2' // idem avant la carte du volume — jamais d'apparition sèche
  | 'volume'
// ralenti : le facteur de temps de l'éveil (1 = temps normal). Quand une
// carte s'annonce, la CIBLE descend vers ~0 et le monde décélère en douceur
// (même levier que le slow-mo de visée vapeur) ; la carte ne paraît qu'une
// fois le monde presque figé, en fondu. À la fermeture, la cible remonte :
// le monde se réveille progressivement au lieu de repartir d'un coup.
const eveil = {
  etape: 'off' as EveilEtape,
  gestes: 0,
  visePrec: false,
  ralenti: 1,
  cible: 1,
}
// Sonde de test : suivre l'éveil depuis la console (comme __sim, __cam)
;(window as unknown as { __eveil: typeof eveil }).__eveil = eveil
function lanceEveil(force = false): void {
  // désactivé par défaut : seul un geste explicite (le bouton du protocole,
  // ou un éveil déjà en cours qu'un R relance) le joue
  if (!force && !EVEIL_PAR_DEFAUT) return
  if (coffre.stockage.getItem(CLE_EVEIL)) return
  eveilEnCours = true
  // relance propre (restart en plein éveil) : tout voile retombe d'abord
  for (const carte of [eveil1El, eveil2El]) {
    carte.hidden = true
    carte.classList.remove('montre')
  }
  eveilInviteEl.hidden = true
  stateEau.classList.remove('eveil-appel')
  input.gelees = false
  eveil.etape = 'zoom'
  eveil.gestes = 0
  eveil.ralenti = 1
  eveil.cible = 1
  // la cryostase tient l'échantillon : GLACE, quel que soit l'état d'avant
  input.freezeIntent = true
  input.gasIntent = false
}
function carteEveil(carte: HTMLDivElement, montrer: boolean): void {
  if (montrer) {
    carte.dataset.mode = obTactile() ? 'tactile' : 'pc'
    // fondu d'entrée : le voile paraît transparent, la classe « montre »
    // (posée à l'image suivante) lance la transition — jamais d'apparition sèche
    carte.hidden = false
    requestAnimationFrame(() => carte.classList.add('montre'))
  } else {
    // fondu de sortie : la classe s'en va, le voile s'efface, puis se cache
    carte.classList.remove('montre')
    window.setTimeout(() => {
      carte.hidden = true
    }, 600)
  }
  // les cartes figent tout, comme la prise en main : lecture au calme
  input.paused = montrer
  input.gelees = montrer
}
function avanceEveil(): void {
  if (eveil.etape === 'glace') {
    carteEveil(eveil1El, false)
    eveil.cible = 1 // le monde se réveille en douceur derrière le fondu
    eveil.etape = 'invite'
    eveilInviteEl.dataset.mode = obTactile() ? 'tactile' : 'pc'
    eveilInviteEl.hidden = false
    stateEau.classList.add('eveil-appel')
  } else if (eveil.etape === 'volume') {
    carteEveil(eveil2El, false)
    eveil.cible = 1
    eveil.etape = 'off'
    eveilEnCours = false
    try {
      coffre.stockage.setItem(CLE_EVEIL, '1')
    } catch {
      // stockage refusé : l'éveil se rejouera, sans gravité
    }
    // L'ALERTE : au moment où le sujet SAIT se mouvoir, la station bascule
    // en rouge, la cuve tremble — et la brèche (porte d'index 0 : celle de
    // la cuve) cède. On naît enfermé, on sort par l'accident.
    // Hors du hub (un essai), elle attend le hub : voir alerteDifferee.
    if (!salleHub()) alerteDifferee = true
    else if ((level.portes?.length ?? 0) > 0) demarreSequence('ALERTE')
  }
}
for (const carte of [eveil1El, eveil2El]) {
  // le voile ÉCRANTE (rien ne traverse vers le jeu) mais n'avance pas :
  // seul le bouton CONTINUER / PLONGER tourne la page — pas de carte
  // sautée par un clic malheureux (à la manette, A reste le bouton)
  carte.addEventListener('pointerdown', (e) => e.stopPropagation())
  carte.querySelector('.ev-continuer')?.addEventListener('click', avanceEveil)
}
// Appelé chaque image (après la caméra) : fait avancer l'éveil au rythme
// de ce que fait réellement le joueur — pas de minuteries arbitraires.
function majEveil(dtReal: number): void {
  // le facteur de temps poursuit sa cible même hors éveil (le réveil du
  // monde après la dernière carte doit finir sa rampe) — descente vive
  // (~0,5 s), remontée plus paresseuse (~1 s) : on se réveille, on ne sursaute pas
  if (eveil.ralenti !== eveil.cible) {
    const k = 1 - Math.exp(-dtReal * (eveil.cible < eveil.ralenti ? 5 : 2.5))
    eveil.ralenti += (eveil.cible - eveil.ralenti) * k
    if (Math.abs(eveil.ralenti - eveil.cible) < 0.005)
      eveil.ralenti = eveil.cible
  }
  if (eveil.etape === 'off' || !document.body.classList.contains('playing'))
    return
  if (eveil.etape === 'zoom') {
    // le plan large d'abord — la salle se lit — puis le monde décélère
    if (!camera.introEnCours) {
      eveil.etape = 'annonce1'
      eveil.cible = 0.04
    }
  } else if (eveil.etape === 'annonce1') {
    // la carte ne paraît qu'une fois le monde presque figé : le ralenti
    // EST l'annonce — l'œil comprend qu'il se passe quelque chose
    if (eveil.ralenti < 0.09) {
      eveil.etape = 'glace'
      carteEveil(eveil1El, true)
    }
  } else if (eveil.etape === 'invite') {
    // l'invite plane au-dessus du corps et suit sa dérive
    const vw = window.innerWidth
    const vh = window.innerHeight
    const sx = vw * 0.5 + (sim.stats.centroidX - camera.x) * camera.zoom
    const sy =
      vh * 0.5 -
      (sim.stats.centroidY - camera.y) * camera.zoom -
      sim.stats.rmsRadius * camera.zoom -
      14
    const ax = Math.min(vw - 30, Math.max(30, sx))
    const ay = Math.min(vh - 120, Math.max(96, sy))
    eveilInviteEl.style.transform = `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px) translate(-50%, -100%)`
    if (!input.freezeIntent) {
      // le dégel EST la réponse : l'invite s'efface, place aux impulsions
      eveilInviteEl.hidden = true
      stateEau.classList.remove('eveil-appel')
      eveil.etape = 'gestes'
      eveil.gestes = 0
      eveil.visePrec = input.aimActive
    }
  } else if (eveil.etape === 'gestes') {
    // une DIZAINE d'impulsions complètes (appui puis relâcher) : on laisse
    // vraiment jouer — sentir le volume qui part, essayer, se tromper —
    // puis la carte vient nommer ce qu'on vient de vivre
    if (eveil.visePrec && !input.aimActive) {
      eveil.gestes++
      if (eveil.gestes >= 10) {
        eveil.etape = 'annonce2'
        eveil.cible = 0.04
      }
    }
    eveil.visePrec = input.aimActive
  } else if (eveil.etape === 'annonce2') {
    if (eveil.ralenti < 0.09) {
      eveil.etape = 'volume'
      carteEveil(eveil2El, true)
    }
  }
}
input.onTimeWarpChange = (warp) => {
  params.timeWarp = warp
  majVitesse()
  pane?.refresh()
}
// La vitesse affichée (barre + HUD) : mise à jour au changement ET à chaque
// image (le banc peut aussi changer timeWarp par ses curseurs)
function majVitesse(): void {
  const w = params.timeWarp
  const txt = `×${w}`
  if (tbSpeed.textContent !== txt) tbSpeed.textContent = txt
  tbSpeed.classList.toggle('actif', w !== 1)
}

const overlayBtn = document.getElementById('overlay-btn') as HTMLButtonElement
// Relance discrète : elle n'apparaît qu'une fois la dernière impulsion donnée,
// et ne recouvre rien — on peut la laisser là et regarder la dérive finir.
// Pastilles du HUD : un toucher montre le nom de la donnée, brièvement
for (const chip of Array.from(
  document.querySelectorAll<HTMLButtonElement>('.hud-chip'),
)) {
  chip.addEventListener('click', () => {
    chip.classList.add('ouvert')
    window.setTimeout(() => chip.classList.remove('ouvert'), 2400)
  })
}

const btnRelance = document.getElementById('relance') as HTMLButtonElement
// Continuer : le corps principal est bu, le joueur conclut quand il veut
const btnContinuer = document.getElementById('continuer') as HTMLButtonElement
let continuerVoulu = false
// le passage auto à l'état gazeux (chaudière) : armé tant que le corps
// n'a pas déjà déclenché — réarmé quand il ressort de l'aura
let autoGazArme = true
// la zone forcée actuellement TENUE par le corps (déclenchée à 95 %,
// relâchée sous 85 %) — l'état, lui, persiste à la sortie
let zoneTenue: number | null = null
btnContinuer.addEventListener('click', () => {
  continuerVoulu = true
  btnContinuer.classList.remove('visible')
})
function continuerOffert(): boolean {
  return btnContinuer.classList.contains('visible')
}
/** Le geste « conclure » (clavier, manette) : le même effet que le clic sur
 *  CONTINUER — et rien du tout tant que le bouton ne s'offre pas. */
function conclureSalle(): boolean {
  if (!continuerOffert()) return false
  btnContinuer.click()
  return true
}
// Le tableau seul reprend : la réserve déjà en bonbonne et le refroidissement
// du vaisseau, eux, ne se rembobinent pas — sinon la pression n'existerait plus.
// « J'en reste là » : en RUN, ce bouton ne rejoue pas la salle gratuitement
// (les échantillons de secours n'auraient plus de sens) — il conclut, et
// l'écran de fin décide : un secours engagé, ou la fin de la run. Au labo,
// dans un essai ou un tableau d'éditeur, il relance simplement.
btnRelance.addEventListener('click', () => {
  if (!testLevel && !auHub && !run.ended) {
    afficheDispersion()
    return
  }
  restart()
})
/** L'échappement HTML de la maison — texte ET attributs : le guillemet
 *  aussi, sinon un code de biome qui en porte un casse un `value="…"`. */
function htmlSafe(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function showOverlay(
  title: string,
  sub: string,
  tone: 'success' | 'danger',
  btn?: string,
): void {
  overlayTitle.textContent = title
  overlaySub.innerHTML = sub
  overlay.classList.remove('success', 'danger', 'end')
  overlay.classList.add('visible', tone)
  if (btn) {
    overlay.classList.add('end')
    overlayBtn.textContent = btn
  }
}

let lastTime = performance.now()
let elapsed = 0
let fpsSmoothed = 60
// Débit de perte lissé (litres par seconde simulée) : ce que l'action en
// cours coûte au corps — éjection, coût d'état vapeur, éponge, radiateur.
let lossPrevLiters = -1
let lossPrevT = 0
let lossRate = 0

// Qualité adaptative : si la machine ne suit pas, on baisse LA RÉSOLUTION DE
// RENDU, et elle seule. Le champ de métaballes ne se grossit plus jamais tout
// seul : il est déjà rendu au 1/2, il ne porte que ~900 sprites, il ne pèse
// RIEN à côté de la composition plein écran — le grossir se voyait beaucoup
// (fluide en patchwork) et ne rapportait presque rien. La physique, elle,
// n'est jamais dégradée : sous forte charge, le jeu ralentit doucement
// (plafond de pas par image) au lieu de saccader.
// ---- LA RÉSOLUTION ADAPTATIVE ----
// Le calcul vit dans src/game/resolution.ts, où il se teste : le coût d'une
// image est proportionnel au nombre de pixels (mesuré sur iPad Pro M1), donc
// l'échelle qui atteint la cible se CALCULE au lieu de se chercher par
// paliers. Ici ne reste que le TEMPS : on descend vite, on remonte lentement.
let echelleDyn = 1
/** L'ÉCHELLE DE RENDU effective : ce par quoi on multiplie la taille de la
 * vue pour obtenir le tampon de dessin. C'est LE chiffre qui explique une
 * cadence, puisque le coût est proportionnel au nombre de pixels — d'où sa
 * place dans le rapport de performance, à côté des mégapixels qu'elle
 * représente. L'interface HTML, elle, reste à la netteté native. */
function echelleRendue(): number {
  return (
    Math.min(window.devicePixelRatio || 1, PLAFOND_DPR) *
    (resDynamique() ? echelleDyn : RES_ECHELLES[resChoix])
  )
}
let dynAmorce = false
let dynDepuis = 0 // s depuis le dernier ajustement
function updateQuality(dtReal: number): void {
  // Résolution FIXE choisie (voile PARAMÈTRES) : l'échelle est constante,
  // rien d'adaptatif ne s'applique — pas de yo-yo visuel.
  if (!resDynamique()) {
    dynAmorce = false
    echelleDyn = 1
    return
  }
  if (!dynAmorce) {
    dynAmorce = true
    const p = Math.min(window.devicePixelRatio || 1, PLAFOND_DPR)
    echelleDyn = echelleDepart(window.innerWidth * p * window.innerHeight * p)
    dynDepuis = 0
    return
  }
  dynDepuis += dtReal
  // La cible est la cadence VERROUILLÉE, bornée à 60 : le rendu est taillé
  // pour 60 — au-delà, l'écran rapide profite du surplus sans que la
  // qualité se sacrifie pour courir après 120.
  const a = viseEchelle(echelleDyn, fpsSmoothed, Math.min(fpsCap, 60))
  if (!a) return
  // Asymétrie : on descend vite (1,2 s de confirmation), on remonte
  // lentement (5 s) — remonter trop tôt fait clignoter la netteté.
  if (dynDepuis < (a.sens === 'baisse' ? 1.2 : 5)) return
  dynDepuis = 0
  echelleDyn = a.echelle
}


let tickPrecedent = 0
// La GARDE D'AMORÇAGE (index.html) tient un écran de panne prêt tant que le
// jeu n'a pas donné signe de vie : WebGL2 absent, exception au démarrage, ou
// douze secondes sans rien. C'est la PREMIÈRE IMAGE qui la désarme — et pas
// la fin du module : le module peut s'évaluer entièrement et la boucle ne
// jamais tourner. Une seule fois, puis plus rien : un incident en cours de
// partie n'a pas à recouvrir le jeu d'un panneau.
let amorceSignalee = false
// CE QUE L'AMORÇAGE A COÛTÉ, pour le rapport de performance : l'attente de
// la compilation du rendu (le poste qu'on soupçonne sur les cartes
// ordinaires, sans pouvoir le mesurer d'ici) et la date de la première
// image depuis l'ouverture de la page. Un chiffre mesuré sur la machine du
// joueur vaut mieux qu'une estimation.
const amorce = { compileRenduMs: -1, premiereImageMs: -1 }
let attenteRenduDite = false

// LE CORPS DE L'IMAGE. Il ne réarme rien : c'est `frame`, l'enveloppe
// (tout en bas), qui garde la chaîne de requestAnimationFrame — une
// exception ici ne doit plus figer le jeu pour de bon (voir gardeBoucle.ts).
// Renvoie `false` pour une image sautée (le rendu pas encore compilé, le
// plafond de cadence) : la garde ne la compte pas comme une image saine.
function corpsImage(now: number): boolean {
  // LE RENDU SE COMPILE EN COULISSE (render/programmes.ts). Tant que ses
  // programmes ne sont pas liés, on ne simule ni ne dessine : la page reste
  // vivante, le mot du chargement le dit, et la première image — celle qui
  // désarme la garde — sera une vraie image. L'étape n'est dite qu'UNE fois :
  // la redire à chaque image réarmerait la veille sans fin, et un pilote qui
  // ne finit jamais sa compilation doit finir par être signalé.
  if (!renderer.pret()) {
    if (!attenteRenduDite) {
      attenteRenduDite = true
      etapeAmorce('rendu')
    }
    const av = renderer.avancementCompilation()
    poulsAmorce(av.fait, av.total)
    return false
  }
  if (!amorceSignalee) {
    amorceSignalee = true
    amorce.compileRenduMs = Math.round(performance.now() - rendererNe)
    amorce.premiereImageMs = Math.round(performance.now())
    const w = window as unknown as { __sujet21Demarre?: () => void }
    w.__sujet21Demarre?.()
  }
  // chaque rappel rAF, rendu OU sauté, date l'horloge de l'écran : le
  // collecteur en tire le Hz réel du panneau (adaptatif sur mobile)
  if (tickPrecedent > 0) perf.tick(now - tickPrecedent)
  tickPrecedent = now
  // LE MULTI COUVRE TOUT L'ÉCRAN : rien n'est simulé ni rendu derrière lui.
  // L'horloge de l'image suit quand même : sans cela, la première image du
  // retour porterait toute la durée de la partie à deux, et le rapport de
  // performance y lirait une image de plusieurs minutes.
  if (multiOuvert) {
    lastTime = now
    return false
  }
  // Verrou de fréquence : l'image d'avance est SAUTÉE (rien n'est simulé ni
  // rendu — dtReal la rattrapera). Cadencement à DETTE CONSERVÉE : l'horloge
  // avance d'une période exacte, pas jusqu'à `now` — sinon le verrou cale
  // sur un sous-multiple de l'écran (60 demandés sur un 144 Hz donnaient
  // 48 im/s : chaque image « en avance » repoussait toute la grille).
  const periode = 1000 / fpsCap
  if (now - fpsCapPrecedent < periode - 1) return false // image sautée
  fpsCapPrecedent += periode
  // jamais plus d'une période de dette : une pause (onglet caché) ne
  // déclenche pas une rafale de rattrapage
  if (now - fpsCapPrecedent > periode) fpsCapPrecedent = now
  const dtBrutMs = now - lastTime // non plafonné : la VRAIE durée, pour le rapport
  const frameT0 = performance.now() // départ du CPU de cette frame (collecteur)
  const dtReal = Math.min((now - lastTime) / 1000, 0.1)
  lastTime = now
  elapsed += dtReal
  if (dtReal > 0) fpsSmoothed += (1 / dtReal - fpsSmoothed) * 0.05

  updateQuality(dtReal)
  // jamais la cuve de la pause en pleine partie : quel que soit le chemin qui
  // a remis le jeu en marche sans passer par rendPartie, la partie reprend
  // l'écran avant que la moindre logique de jeu ne tourne sur la vitrine
  if (vitrinePause && document.body.classList.contains('playing')) rendPartie()
  const vw = window.innerWidth
  const vh = window.innerHeight
  // l'échelle fixe choisie s'applique ici : seul le canvas est mis à
  // l'échelle, l'interface HTML reste à la netteté native
  const dpr = echelleRendue()
  // LE DÉCOR NET, s'il est demandé : repassé à la densité native de l'écran
  // (renderer.ts, passeNetteRequise)
  renderer.dprNatif = Math.min(window.devicePixelRatio || 1, PLAFOND_DPR)
  renderer.decorNet = decorNet
  // le module en 2D respire (module2dShader) — sauf sous « moins d'animations »
  renderer.module2dAnime = !sansAnimation()
  renderer.boitesMurs = level.boxes
  // mesures brutes de CETTE image, pour le collecteur de performance
  let physRaw = 0
  let stepsFaits = 0
  let laserRaw = 0 // le traçage des faisceaux : un poste à part dans le rapport

  // ---- Manette : elle écrit dans le même pointeur que le doigt ----
  manettePolls++
  manettePollNow = performance.now() / 1000
  manette.poll(manettePollNow)
  if (manette.connectee) {
    const enJeu = document.body.classList.contains('playing')
    // (l'écoute d'un bouton pour REDÉFINIR une commande ne passe pas par
    // ici : elle a son propre sondage, la boucle d'images étant à l'arrêt
    // quand un panneau est ouvert — voir sondeManetteEcoute)
    // l'écran de menu au-dessus, s'il y en a un — codex, sous-menus de la
    // fiche, cérémonie, fiche elle-même… B y est TOUJOURS le retour
    const couche = coucheMenuActive()
    // une couche LÉGÈRE (légende, états, instruments, dossier — ouvertes en
    // pleine partie) : B la referme et se consume, le jeu garde tout le reste
    let bConsomme = false
    if (couche?.legere) {
      // le stick droit défile le panneau (la caméra lui cède le geste)
      defileCouche(couche, dtReal)
      if (manette.edge(BOUTON.B)) {
        navigueMenu(couche, dtReal)
        bConsomme = true
      }
    }
    if (!onboardEl.hidden) {
      // prise en main à l'écran : A avance les cartes, rien d'autre ne passe
      if (manette.edge(BOUTON.A)) avanceOnboard()
    } else if (!eveil1El.hidden || !eveil2El.hidden) {
      // cartes de l'éveil : A tourne la page, rien d'autre ne passe
      if (manette.edge(BOUTON.A)) avanceEveil()
    } else if (
      editeurHote.classList.contains('visible') &&
      (!couche || couche.id === 'home')
    ) {
      // l'ÉDITEUR : le stick gauche (ou le pavé gauche en joystick) défile
      // ses panneaux. La fiche SOUS l'éditeur ne prend pas la main — mais
      // une couche posée SUR lui (la planche, le montage…) la garde.
      defileEditeur(dtReal)
    } else if (couche && !couche.legere) {
      // un MENU au premier plan : croix/stick naviguent, A active, B revient
      navigueMenu(couche, dtReal)
    } else if (manette.edge(BOUTON.A) && clicMenuManette()) {
      // écrans de jeu (relance, fin de tableau) : le clic a consommé le A
    } else if (enJeu) {
      // ☰ (Start) : pause ET menu — la fiche fige l'essai en s'ouvrant
      if (manette.edge(BOUTON.START)) openHome()
      // SELECT : recommencer — sauf pendant le toast d'une fiche codex, où
      // il VISITE la fiche (l'invite du toast l'annonce)
      if (manette.edge(BOUTON.SELECT)) {
        const fiche = tropheeToast.classList.contains('visible')
          ? tropheeToast.dataset.fiche
          : undefined
        if (fiche) {
          tropheeToast.classList.remove('visible')
          ouvreCodexSur(fiche)
        } else {
          input.onReset?.()
        }
      }
      // le temps : croix ← ralentit, croix → accélère (LB, tenu, porte le
      // curseur de regroupement ; RB est libre)
      if (manetteFait('ralentir')) input.stepWarp(-1)
      if (manetteFait('accelerer')) input.stepWarp(1)
      // les trois états sur les trois boutons restants : X glace, Y vapeur,
      // B retour à l'eau — A reste la main qui agit. Tout passe par la
      // DEMANDE : le cycle des mémoires tranche, le cadran montre le verrou.
      if (manetteFait('glace')) input.demande('glace')
      if (manetteFait('vapeur')) input.demande('vapeur')
      if (!bConsomme && manetteFait('eau')) {
        // retour à l'eau, quel que soit l'état — sauf si B vient de
        // refermer un panneau léger (légende, états, instruments)
        input.demande('eau')
      }
      // CONCLURE : valide CONTINUER quand il s'offre. Posé sur un cran de
      // la croix (↓ par défaut), il prend alors le pas sur ce que ce cran
      // fait d'ordinaire — la caméra ne doit pas reculer, ni le temps
      // changer, au moment où l'on conclut. Relevé AVANT de conclure : le
      // geste retire le bouton, et le cran reprendrait son rôle à la même image.
      const cranConclure = continuerOffert() ? boutonDe('conclure') : null
      // la croix ↔ règle TOUJOURS le temps, même si « ralentir » ou
      // « accélérer » ont été redéfinis ailleurs. Un cran qui porte déjà la
      // manœuvre (← pour ralentir, par défaut) ne compte qu'une fois : sans
      // cette garde, un appui sautait deux crans de vitesse.
      if (
        cranConclure !== BOUTON.GAUCHE &&
        boutonDe('ralentir') !== BOUTON.GAUCHE &&
        manette.edge(BOUTON.GAUCHE)
      )
        input.stepWarp(-1)
      if (
        cranConclure !== BOUTON.DROITE &&
        boutonDe('accelerer') !== BOUTON.DROITE &&
        manette.edge(BOUTON.DROITE)
      )
        input.stepWarp(1)
      // la croix HAUT verse la réserve : viser une fiole de douze pixels au
      // pavé tactile n'était pas un geste — au Deck, c'est un cran de croix
      if (manetteFait('verser')) verseEtDis()
      // enfoncer le stick GAUCHE recadre : la caméra revient au suivi auto
      if (manetteFait('recadrer')) camera.resetAutoZoom()
      // le stick DROIT ouvre le DOSSIER — la convention manette pour « la
      // fiche d'état » ; la descente continue derrière, comme au clavier.
      // Ouvert, c'est une couche LÉGÈRE (COUCHES_MENU) : B le referme
      // plus haut, sans repasser le corps à l'eau
      if (manetteFait('dossier')) ouvreDossier(!dossierOuvert)
      if (manetteFait('conclure')) conclureSalle()
      if (manette.zoomAvant && cranConclure !== BOUTON.HAUT)
        camera.zoomBy(Math.pow(1.9, dtReal), params)
      if (manette.zoomArriere && cranConclure !== BOUTON.BAS)
        camera.zoomBy(Math.pow(1.9, -dtReal), params)
      // les grosses gâchettes zooment, la pression dose la vitesse
      if (manette.rtVal > 0.02)
        camera.zoomBy(Math.pow(2.2, manette.rtVal * dtReal), params)
      if (manette.ltVal > 0.02)
        camera.zoomBy(Math.pow(2.2, -manette.ltVal * dtReal), params)
      if (!couche && (manette.panX !== 0 || manette.panY !== 0)) {
        // pousser à droite REGARDE à droite (le pan de drag est inversé) —
        // sauf panneau ouvert : le stick droit y DÉFILE, la caméra cède
        camera.panBy(-manette.panX * 900 * dtReal, -manette.panY * 900 * dtReal)
      }
      // viser et agir — seulement si la manette a parlé plus récemment que
      // la souris, et qu'aucun doigt n'est posé. Le STICK dit où l'on veut
      // ALLER : en eau, l'éjection part automatiquement à l'opposé (c'est
      // elle qui pousse) ; en vapeur, le dash part dans la direction du stick.
      if (
        input.touchCount === 0 &&
        manette.lastActivity > input.lastPointerAt
      ) {
        const scx = vw * 0.5 + (sim.stats.centroidX - camera.x) * camera.zoom
        const scy = vh * 0.5 - (sim.stats.centroidY - camera.y) * camera.zoom
        // pleine inclinaison = pleine puissance de dash ; un plancher garde
        // la direction lisible même stick à peine poussé
        const rPx =
          (0.15 + 0.85 * manette.force) * params.gasDashRange * camera.zoom
        // eau : le point d'éjection est derrière (l'éjection pousse) ; vapeur
        // et TIR DE GLACE : le stick dit où l'on envoie (« au joystick c'est
        // inversé », le concepteur, 17/09 — le tir suivait la règle de l'eau)
        const sens = input.gasIntent || (params.glaceTir > 0 && input.freezeIntent) ? 1 : -1
        const tenu = curseurTenu()
        if (tenu !== curseurVol.actif) {
          // on prend ou on lâche la gâchette : le doigt posé se relève, et
          // un A encore enfoncé attend son relâchement (voir plus haut)
          if (tenu) prendCurseur(curseurVol)
          else curseurVol.actif = false
          regroupeAuCurseur = false
          manetteAttendRelache = manette.agit
          if (manetteTenait) {
            manetteTenait = false
            input.aimActive = false
          }
        }
        if (!manette.agit) manetteAttendRelache = false
        if (curseurVol.actif) {
          // LE CURSEUR DANS LE VOLUME : le stick ne vise plus, il promène
          // le point où le corps se reformera. Vitesse à l'ÉCRAN (le zoom
          // ne change pas la main), position dans le repère du corps.
          const cxM = sim.stats.centroidX
          const cyM = sim.stats.centroidY
          avanceCurseur(
            curseurVol,
            manette.dirX * manette.force,
            manette.dirY * manette.force,
            (CURSEUR_VOL_PX_S * dtReal) / camera.zoom,
            (dx, dy) => corpsSousLePointeur(cxM + dx, cyM + dy),
          )
          manetteCurseur.x = scx + curseurVol.dx * camera.zoom
          manetteCurseur.y = scy - curseurVol.dy * camera.zoom
          input.aimClientX = manetteCurseur.x
          input.aimClientY = manetteCurseur.y
          // A regroupe AU CURSEUR — en liquide seulement : en vapeur ou en
          // glace, poser le doigt armerait un dash ou un tir vers le curseur,
          // et le mode n'est pas là pour ça
          const peut =
            !input.gasIntent && !input.freezeIntent && !sim.dispersed
          if (manette.agit && !manetteAttendRelache && peut) {
            input.aimActive = true
            manetteTenait = true
            regroupeAuCurseur = true
          } else if (manetteTenait) {
            manetteTenait = false
            input.aimActive = false
            regroupeAuCurseur = false
          }
        } else {
          manetteCurseur.x = scx + manette.dirX * rPx * sens
          manetteCurseur.y = scy + manette.dirY * rPx * sens
          if (manette.agit && !manetteAttendRelache) {
            input.aimActive = true
            input.aimClientX = manetteCurseur.x
            input.aimClientY = manetteCurseur.y
            manetteTenait = true
          } else if (manetteTenait) {
            manetteTenait = false
            input.aimActive = false
          } else if (manette.active) {
            // le curseur suit même sans presser : la visée se prépare
            input.aimClientX = manetteCurseur.x
            input.aimClientY = manetteCurseur.y
          }
        }
      } else {
        // la souris ou le doigt a la main : le curseur de regroupement se range
        curseurVol.actif = false
        regroupeAuCurseur = false
        if (manetteTenait) {
          // …et s'ils l'ont reprise en pleine action manette, on relâche
          manetteTenait = false
          input.aimActive = false
        }
      }
    }
  }

  const aim = camera.screenToWorld(input.aimClientX, input.aimClientY, vw, vh)
  const tableauDone = run.exitTimer > 0 || run.ended || miseEnBonbonne

  // Zones d'état (refonte 2026) : une zone impose un état et verrouille le
  // sélecteur tant qu'on y est. L'intention du joueur est écrasée, pas effacée
  // — en ressortant, il retrouve l'état qu'il avait choisi.
  // Règle du 12/08 : une zone n'impose son état que lorsque 95 % du CORPS
  // ACTIF (les particules joueur — les gouttes éjectées ne comptent pas)
  // est dedans ; elle le tient ensuite jusqu'à retomber sous 85 %.
  const zonesForcees = (level.zones ?? [])
    .map((z, i) => ({ z, i }))
    .filter((e) => e.z.force !== 'libre')
  let zoneActive: ZoneForce = 'libre'
  if (zonesForcees.length > 0 && sim.playerCount > 0) {
    let bestFrac = 0
    let bestI = -1
    for (const e of zonesForcees) {
      let dedans = 0
      for (let i = 0; i < sim.count; i++) {
        if (sim.kind[i] !== KIND_PLAYER) continue
        // TOUT le rectangle déclaré compte : la lisière ondulée n'est que le
        // dessin (inscrite, sa bande morte au ras des parois posées en bord
        // de zone rendait les 95 % inatteignables — l'eau plaquée contre le
        // mur était « dehors » sans que rien ne le montre)
        const x = sim.posX[i]
        const y = sim.posY[i]
        if (x >= e.z.minX && x <= e.z.maxX && y >= e.z.minY && y <= e.z.maxY)
          dedans++
      }
      const f = dedans / sim.playerCount
      if (f > bestFrac) {
        bestFrac = f
        bestI = e.i
      }
    }
    const seuil = zoneTenue === bestI ? 0.85 : 0.95
    if (bestI >= 0 && bestFrac >= seuil) {
      zoneTenue = bestI
      zoneActive = (level.zones ?? [])[bestI].force
    } else {
      zoneTenue = null
    }
  } else {
    zoneTenue = null
  }
  if (zoneActive !== 'libre') {
    input.freezeIntent = zoneActive === 'glace'
    input.gasIntent = zoneActive === 'vapeur'
  }
  // la cuve de la pause est à part : le corps de la partie était peut-être
  // en glace, le sien reste en eau
  sim.freezeIntent = vitrinePause ? false : input.freezeIntent
  sim.gasIntent = vitrinePause ? false : input.gasIntent
  // AU PALET, la ligne gèle : tant qu'un lancer est en cours, le corps est
  // tenu en glace quoi que fasse le joueur — le lancer fini, l'intention
  // redevient la sienne et la glace fond (thawTime du mini-jeu)
  if (level.minijeu?.type === 'palet' && paletEtat.enCours) sim.freezeIntent = true
  // La BASCULE en vapeur — G, chaudière à 95 %, zone forcée : toute cause —
  // se règle à l'instant du basculement : péage de 20 % du volume actif
  // (gerbe de gouttes récupérables). Le compteur de dashs, lui, n'est
  // rempli que par la PREMIÈRE bascule du tableau, quelle qu'en soit la
  // cause ; les suivantes ne rendent rien — seul le surchauffeur recharge
  // (solver.ts, transfoVapeur).
  // Et un tableau qui COMMENCE en vapeur ne bascule pas : c'est son état de
  // départ. Ni péage, ni événement — le corps naît nuage, avec sa réserve
  // (createSim l'a remplie), sans qu'on lui prenne un cinquième de lui-même.
  if (input.gasIntent && !gasIntentAvant && !tableauDone && !input.paused) {
    // l'état de départ, c'est la PREMIÈRE prise de la zone, au tout début du
    // tableau : une bascule décidée plus tard (touche G) se paie normalement,
    // mais ne rend pas de dashs — naître nuage valait déjà la première vapeur
    const etatDeDepart =
      departEnVapeur && zoneActive === 'vapeur' && run.tableauTime < 3
    departEnVapeur = false
    if (!etatDeDepart) sim.transfoVapeur()
  }
  gasIntentAvant = input.gasIntent

  sim.chill = chillNow() // le vaisseau refroidit : la physique suit
  if (input.aimActive) camera.cancelIntro() // le joueur agit : la caméra suit
  sertImpulsion()

  // ---- Dash de vapeur (« air dash ») : viser RALENTIT fortement le temps
  // (physique, refroidissement, chrono — tout suit, rien ne se fige),
  // relâcher lance le nuage vers le point visé. Une impulsion unique — pas
  // de recul, pas d'éjection ; la DISTANCE du doigt règle la puissance.
  const vif = !input.paused && !tableauDone && !sim.dispersed && !endgame.spent && !ciblesBilan
  const dashAiming = vif && input.gasIntent && input.aimActive
  // LE TIR DE GLACE (le mini-jeu des cibles) : le même geste que le dash, en
  // glace, seulement quand le tableau l'active — la visée ralentit le temps,
  // la relâche détache un éclat (sim.lanceEclat) ; pas de tir tant que
  // l'impulsion de départ attend, ni une fois le verdict posé
  const tirAiming = vif && params.glaceTir > 0 && input.freezeIntent && !input.gasIntent && input.aimActive && !impulsionEnAttente && !minijeuResultat
  // Le ralenti s'entend : tout le mixage plonge sous un passe-bas (et
  // baisse de moitié), un cœur au ralenti bat, la texture du temps suspendu
  // s'ouvre — seule à rester nette —, et l'air revient au dash.
  // (le ralenti d'annonce de l'éveil s'entend aussi : même texture suspendue)
  // l'agonie ferme l'ouïe comme le temps suspendu : le monde s'éloigne
  const suspendu = dashAiming || tirAiming || eveil.ralenti < 0.7 || presence.agonieT0 >= 0
  audio.setSlowMo(suspendu)
  bande.setSuspendu(suspendu)
  if (dash.aiming && !dashAiming) {
    // Relâcher déclenche ; changer d'état ou perdre la main en pleine visée
    // annule sans frais — la visée n'engage à rien tant qu'on n'a pas lâché.
    // Un second doigt posé (pincement pour zoomer) ANNULE la visée : elle ne
    // conclut pas. Sans ça, dézoomer en vapeur lâchait le dash.
    if (vif && input.gasIntent && !input.aimActive && !input.aimAnnulee) {
      const spent = sim.gasDash(aim.x, aim.y)
      if (spent > 0)
        fantomeRec?.evenement(
          run.tableauTime,
          EV_DASH,
          Math.atan2(aim.y - sim.stats.centroidY, aim.x - sim.stats.centroidX),
        )
      if (spent > 0) manette.rumble(0.6, 90) // le dash se voit, il ne souffle plus
    }
  }
  dash.aiming = dashAiming
  if (tir.aiming && !tirAiming) {
    if (vif && params.glaceTir > 0 && input.freezeIntent && !input.aimActive && !input.aimAnnulee && !minijeuResultat) {
      const n = sim.lanceEclat(aim.x, aim.y)
      if (n > 0) {
        manette.rumble(0.5, 70)
        prevision = null // un tir change la trajectoire du corps (le recul n'existe pas, mais sa masse)
      }
    }
  }
  tir.aiming = tirAiming

  // ---- Impulsion SANS direction : le geste se retourne vers soi ----
  // Stick au neutre (manette), ou doigt/pointeur posé SUR le corps : au lieu
  // d'éjecter au petit bonheur, le corps se RASSEMBLE — l'anti-dispersion,
  // gratuite (rien ne part, rien ne se paie). Le stick n'a pas de point : il
  // rassemble au centre. Le doigt, lui, en a un : le corps se reforme LÀ où
  // on le touche (voir FluidSim.rassemble pour les garde-fous).
  // Le CURSEUR de la manette (gâchette tenue) a un point, lui aussi : A y
  // regroupe comme le doigt — et là, le stick promène le curseur, son neutre
  // ne veut plus dire « au centre ».
  const auCurseur = manetteTenait && regroupeAuCurseur
  const rassembleAuCentre = manetteTenait && !auCurseur && manette.force < 0.02
  const rassembler =
    input.aimActive &&
    !input.gasIntent &&
    !sim.dispersed &&
    (rassembleAuCentre || auCurseur || corpsSousLePointeur(aim.x, aim.y))
  ;(window as unknown as { __rass: boolean }).__rass = rassembler // sonde de test

  if (rejeu) {
    avanceRejeu(dtReal)
  } else if (!input.paused && !tableauDone && !ciblesBilan) {
    // Budget CPU des pas physiques : ~60 % du temps d'image, borné à 5-12 ms.
    // Sans cette borne, une image en retard impose plus de pas, coûte plus
    // cher, prend plus de retard — et la machine s'installe à 15-20 fps.
    // ACCÉLÉRER étend le budget d'autant : le joueur qui met ×4 achète des
    // pas de simulation contre des images par seconde — sans cela, sur une
    // machine au taquet, le HUD affichait ×4 et la cuve restait à ×1.
    // le ralenti d'annonce de l'éveil multiplie le temps comme le slow-mo
    // de visée : physique, chrono, refroidissement — tout décélère ensemble
    // L'AGONIE ÉTIRE LE TEMPS (docs/sujet-vivant.md, III1) : le monde
    // ralentit pendant la scène — les gouttes dérivent au ralenti tandis
    // que l'œil les cherche. Le temps réel (elapsed, la scène, l'écran)
    // n'est pas touché : seul le monde décélère.
    const warpNow =
      (dashAiming || tirAiming
        ? params.timeWarp * params.gasAimSlow * lev('visee')
        : params.timeWarp) *
      eveil.ralenti *
      (presence.agonieT0 >= 0 ? 0.3 : 1)
    const boost = Math.max(1, warpNow)
    // Troisième borne (retour joueur : « en accélérant, chutes drastiques ») :
    // la physique ne dépasse JAMAIS ~70 % de la période du verrou, même
    // accélérée. Machine rapide : ×4 tient en 6-8 ms, plein régime inchangé.
    // Machine juste : l'accélération plafonne d'elle-même — le temps avance
    // aussi vite que la machine le permet SANS casser la cadence, au lieu
    // d'afficher ×4 à 25 im/s. Le plancher 5 ms garantit le pas minimal.
    const bornePeriode = Math.max(5, (1000 / fpsCap) * 0.7)
    const stepBudget = Math.min(
      12 * boost,
      Math.max(5, dtReal * 1000 * 0.6 * boost),
      bornePeriode,
    )
    // FLUIDITÉ : plafond de pas au régime de croisière (cadence lissée,
    // bornée par le verrou) — l'accroc ne se paie qu'une fois. TEMPS RÉEL :
    // pas de plafond (le budget CPU reste seul juge), comportement historique.
    const periodeCroisiere = Math.min(
      50,
      Math.max(1000 / fpsCap, fpsSmoothed > 1 ? 1000 / fpsSmoothed : 1000 / 60),
    )
    const plafondPas = rattrapageFluide
      ? Math.max(
          1,
          Math.ceil(((periodeCroisiere / 1000) * warpNow) / params.dt - 0.05),
        )
      : Number.POSITIVE_INFINITY
    // L'anti-domino (plafond de pas au régime de croisière) a été ESSAYÉ
    // puis débranché : au ressenti sur machine réelle, l'abandon du temps
    // simulé après chaque accroc se voyait plus que la deuxième image lente
    // qu'il évitait. Le rattrapage historique reprend (budget CPU seul en
    // garde-fou) ; la capacité reste dans FixedLoop, testée, si on y revient.
    const physT0 = performance.now()
    stepsFaits = loop.advance(
      dtReal,
      warpNow,
      params.dt,
      () => {
        pousseeFantome = null
        if (
          input.aimActive &&
          !input.gasIntent &&
          !tirAiming &&
          !sim.dispersed &&
          !endgame.spent &&
          // pris par le vide, le corps ne se pilote plus : il est emporté
          !vide.prise
        ) {
          // En eau, maintenir éjecte ; en vapeur, la visée fige le temps —
          // le dash part au relâchement (voir plus haut), rien ne se pilote.
          // Sans direction (stick neutre, doigt sur le corps) : on se reforme.
          if (rassembler) {
            if (rassembleAuCentre) sim.rassemble(params.dt)
            else sim.rassemble(params.dt, aim.x, aim.y)
          }
          else {
            sim.eject(aim.x, aim.y, params.dt)
            prevision = null // une éjection change la trajectoire : la ligne exacte ne vaut plus
            // le geste du fantôme : vers où l'on éjecte (le corps part à l'opposé)
            pousseeFantome = Math.atan2(aim.y - sim.stats.centroidY, aim.x - sim.stats.centroidX)
          }
        }
        if (vortex.timer > 0) {
          const life = Math.min(1, vortex.timer / params.vortexDuration)
          sim.applyVortex(vortex.x, vortex.y, params.dt, life)
          vortex.timer -= params.dt
        }
        // un MINI-JEU n'a pas de sas : rien n'aspire, jamais — la lame
        // conclut ; sinon arroser un sas de loin pèserait
        sim.exitRadiusFactor = sansSas(level) ? 0 : lev('sasPortee')
        sim.applyExitSuction(exitMouth.x, exitMouth.y, params.dt)
        // LE VIDE : la minuterie tourne au temps de jeu, et une fois le
        // corps pris, le courant l'emporte vers l'œil de la brèche
        majVideAuPas(params.dt)
        // les CHASSES qui soufflent : le courant s'applique au pas, comme le
        // sas — et la bouffée d'une chasse déclenchée s'épuise au temps de jeu
        {
          const chasses = level.chasses ?? []
          for (let i = 0; i < chasses.length; i++) {
            if (laserEtat.chasseBouffee[i] > 0) laserEtat.chasseBouffee[i] -= params.dt
            if (laserEtat.chassesActives[i]) sim.applyChasse(chasses[i], params.dt)
          }
        }
        // LES PUITS DE GRAVITÉ : la seule accélération pure, avant le pas comme
        // les autres champs — muets tant que l'impulsion de départ attend
        if (!impulsionEnAttente && (level.puits?.length ?? 0) > 0) sim.applyPuits(level.puits!, params.dt)
        // Rien ne freine le corps figé : dans le vide, une dérive reste une
        // trajectoire. Elle peut encore rencontrer une paroi, rebondir, et
        // finir dans le sas — c'est au joueur de décider quand y renoncer.
        sim.step(params.dt)
        run.tableauTime += params.dt // temps simulé : le time warp ne fausse pas les records
        if (sim.dansEmprise) endgame.empriseJusqua = run.tableauTime
        echantillonneFantome()
        run.runTime += params.dt // le vaisseau refroidit au fil de l'expédition
        // la mise en scène avance au TEMPS DE JEU : une pause la suspend,
        // une cinématique aussi (la boucle physique ne tourne plus)
        sequenceur.avance(params.dt)
        // les PORTES qui se matérialisent : au sous-pas, juste après le
        // séquenceur — une brèche ouverte à l'instant vaut dès ce sous-pas
        majPortes(params.dt)
      },
      stepBudget,
      plafondPas,
    )
    physRaw = performance.now() - physT0
    monitor.physMs += (physRaw - monitor.physMs) * 0.08
  } else if (vitrinePause) {
    // LA CUVE DE LA PAUSE : la partie est figée (input.paused), la cuve seule
    // avance — le geste (éjecter, se rassembler sous le doigt), son puits,
    // son pas. Rien d'autre du jeu ne tourne : ni chrono, ni séquence, ni
    // fantôme, ni sas — ils appartiennent à la partie mise de côté.
    loop.advance(
      dtReal,
      1,
      params.dt,
      () => {
        if (input.aimActive && !sim.dispersed) {
          if (rassembler) sim.rassemble(params.dt, aim.x, aim.y)
          else sim.eject(aim.x, aim.y, params.dt)
        }
        sim.applyPuits(level.puits ?? [], params.dt)
        sim.step(params.dt)
      },
      8,
    )
  }

  // ---- LES PORTES vers le solveur. HORS du bloc des lasers : un tableau
  // peut n'avoir que des portes SCÉNARISÉES (la brèche de l'ouverture),
  // sans le moindre émetteur — leur paroi doit tout de même être solide
  // jusqu'à l'instant où le récit la crève.
  // ---- LES PORTES vers le solveur. Le front, lui, avance DANS la boucle
  // physique (majPortes au sous-pas) : ici on ne fait que tenir le solveur
  // à jour quand aucun sous-pas n'a tourné — en pause, en cinématique, ou
  // à la toute première image d'un tableau. HORS du bloc des lasers : un
  // tableau peut n'avoir que des portes SCÉNARISÉES (la brèche de
  // l'ouverture), sans le moindre émetteur.
  majPortes(0)

  // ---- LES CHASSES : qui souffle. HORS du bloc des lasers pour la même
  // raison que les portes — une chasse permanente ou scénarisée n'a pas
  // besoin d'un émetteur. Une bouffée déclenchée par séquence est un
  // ÉVÉNEMENT : consommée ici, une fois, elle devient un compte à rebours.
  {
    const chasses = level.chasses ?? []
    if (chasses.length > 0) {
      if (laserEtat.chassesActives.length !== chasses.length) {
        laserEtat.chassesActives = chasses.map(() => false)
        laserEtat.chasseBouffee = chasses.map(() => 0)
      }
      for (const i of sequenceur.etat.chassesDeclenchees) {
        if (i < chasses.length)
          laserEtat.chasseBouffee[i] = chasses[i].duree ?? CHASSE_DUREE_DEFAUT
      }
      sequenceur.etat.chassesDeclenchees.clear()
      const cibles = level.cibles ?? []
      const now = performance.now() / 1000
      for (let i = 0; i < chasses.length; i++) {
        const c = chasses[i]
        laserEtat.chassesActives[i] =
          laserEtat.chasseBouffee[i] > 0 ||
          c.canal === undefined ||
          canalActif(cibles, c.canal, c.regle, laserEtat.recepteurs, now, sourcesCanal())
      }
      // AUX RAFALES, les chasses sont scénarisées et c'est le rythme qui les
      // allume — toutes ensemble, une seconde toutes les quatre — tant que
      // la traversée n'est pas conclue
      if (level.minijeu?.type === 'rafales') {
        const souffle = !minijeuResultat && phaseCouperet(run.tableauTime, level.minijeu.regles.rythme).tombee
        for (let i = 0; i < chasses.length; i++) laserEtat.chassesActives[i] = souffle
      }
    }
  }

  // ---- Les pastilles de CONDENSAT : bues au contact du corps ----
  if (pastilles.length > 0 && !sim.dispersed) {
    // la fiole d'AIMANT élargit le rayon de collecte
    const rayon = (RAYON_PASTILLE + 14) * (fioleActive('aimant') ? 1.6 : 1)
    const bues = absorbePastilles(pastilles, pastillesPrises, sim, rayon)
    for (const i of bues) {
      const cl = pastilles[i].cl
      // en ESSAI, la pastille se boit mais la bourse de la run n'en voit
      // rien : on ne farme pas depuis un banc (règle des éclats)
      if (!testLevel) gagneCondensat(cl)
      run.pastillesCl += cl
      audio.collect(panDepuis(sim.stats.centroidX, pastilles[i].x))
    }
  }
  // ---- Les ÉCLATS DE MÉMOIRE : l'information cristallisée, gravée au
  // contact — une fois par RUN (la clé retient la salle). Aux essais
  // d'éditeur, l'éclat se prend mais rien ne se grave : on ne farme pas
  // les registres depuis un banc.
  if (eclatsEssai.length > 0 && !sim.dispersed) {
    const formes = eclatsEssai.map((e) => ({ x: e.x, y: e.y, cl: 1 }))
    const graves = absorbePastilles(formes, eclatsPrisEssai, sim)
    for (const i of graves) {
      const e = eclatsEssai[i]
      if (testLevel) {
        toastFile.push({
          nom: 'essai : rien ne se grave aux registres',
          icone: '✦',
          article: 'memoire',
          sur: 'ÉCLAT DE MÉMOIRE',
        })
      } else {
        // la clé ne se retient qu'en run : prise en essai, l'éclat restait
        // « déjà pris » pour la run, et sa mémoire était perdue
        eclatsPrisRun.add(e.cle)
        gagneMemoireRun(e.memoire)
        toastFile.push({
          nom: `+${e.memoire} mémoire — la matière se souvient`,
          icone: '✦',
          article: 'memoire',
          sur: 'ÉCLAT DE MÉMOIRE',
        })
      }
      audio.collect()
    }
  }
  // la FIOLE de la cachette profonde : l'échantillon scellé rejoint la
  // collection — laquelle, le tableau en décide (celles qui manquent)
  if (fiolePastille && !fiolePrise && !sim.dispersed) {
    const marque = [false]
    if (
      absorbePastilles([{ ...fiolePastille, cl: 0 }], marque, sim).length > 0
    ) {
      fiolePrise = true
      const manquantes = FIOLES.filter((f) => !records.possedeFiole(f.id))
      if (testLevel) {
        // en ESSAI, la fiole se prend mais rien ne rejoint la collection —
        // comme les éclats : on ne farme pas les registres depuis un banc
        toastFile.push({
          nom: 'essai : rien ne rejoint la collection',
          icone: '⚗️',
          sur: 'FIOLE TROUVÉE',
        })
        audio.collect()
      } else if (manquantes.length > 0) {
        let h = 0
        for (const ch of level.code) h = (h * 31 + ch.charCodeAt(0)) | 0
        const f = manquantes[Math.abs(h) % manquantes.length]
        records.ajouteFiole(f.id)
        toastFile.push({
          nom: `${f.nom} — ${f.desc}`,
          icone: f.icone,
          sur: 'FIOLE TROUVÉE',
        })
        audio.collect()
      } else {
        gagneCondensat(30)
      }
    }
  }

  // ---- LES PLOTS POSÉS (le méta en données) : l'achat au front d'entrée
  // d'une alcôve. Le hub et l'Économat modernes passent ICI — les blocs
  // hérités qui suivent ne couvrent plus que les vieux instantanés de
  // bibliothèque, sans plots dans leur fichier.
  const plotsNiveau = level.plots ?? []
  if (plotsNiveau.length > 0 && !sim.dispersed) {
    for (let i = 0; i < plotsNiveau.length; i++) {
      const p = plotsNiveau[i]
      const dedans =
        sim.stats.centroidX > p.minX &&
        sim.stats.centroidX < p.maxX &&
        sim.stats.centroidY > p.minY &&
        sim.stats.centroidY < p.maxY
      if (dedans && !plotsPosesDedans[i]) tenteAchatPlot(p)
      plotsPosesDedans[i] = dedans
    }
  }

  // (hérité) l'étal de l'Économat en dur, pour un vieil instantané ECO
  if (estEconomat(level) && plotsNiveau.length === 0 && !sim.dispersed) {
    for (let i = 0; i < ETAL_ECONOMAT.length; i++) {
      const a = ETAL_ECONOMAT[i]
      const dedans =
        sim.stats.centroidX > a.plot.minX &&
        sim.stats.centroidX < a.plot.maxX &&
        sim.stats.centroidY > a.plot.minY &&
        sim.stats.centroidY < a.plot.maxY
      if (dedans && !plotsDedans[i]) tenteAchat(a)
      plotsDedans[i] = dedans
    }
  }

  // ---- LE MÉTA AU HUB : les zones héritées (comptoir par géométrie) —
  // seulement quand le module joué n'a pas de plots en données
  const zonesHub = salleHub() && !sim.dispersed ? zonesDuHub(level) : null
  if (zonesHub && plotsNiveau.length === 0) {
    for (let i = 0; i < zonesHub.etal.length; i++) {
      const a = zonesHub.etal[i]
      const dedans =
        sim.stats.centroidX > a.plot.minX &&
        sim.stats.centroidX < a.plot.maxX &&
        sim.stats.centroidY > a.plot.minY &&
        sim.stats.centroidY < a.plot.maxY
      if (dedans && !plotsHubDedans[i]) tenteAchatHub(a)
      plotsHubDedans[i] = dedans
    }
  }
  // ---- LES STATIONS DE RÉPARATION : le corps se pose sur la station en
  // panne, la mémoire se débite, le module se rallume À CHAUD ----
  if (zonesHub) {
    // Le drapeau « dedans » se tient pour TOUTES les stations connues (le
    // catalogue LIVRÉ, la liste fermée des ids), pas seulement pour celles
    // qui sont en avarie : une station retirée de l'accident garde le
    // sien. Sans quoi, la remettre en avarie pendant que le corps est posé
    // sur son plot devenu inerte aurait débité la mémoire à l'image
    // suivante, sans un geste du joueur. tenteReparation, lui, ne fait
    // rien pour une station hors accident.
    for (const r of REPARATIONS) {
      const plot = zonesHub.stations[r.id]
      if (!plot) continue
      const dedans = pointInBox(sim.stats.centroidX, sim.stats.centroidY, plot)
      if (dedans && !plotsReparDedans.has(r.id)) tenteReparation(r.id)
      if (dedans) plotsReparDedans.add(r.id)
      else plotsReparDedans.delete(r.id)
    }
    // LE SECTEUR 4 (fin ouverte) : entrer dans l'alcôve joue la fin de
    // l'arc — le convoyeur, la montée, le choix. Rejouable à chaque
    // visite du module : la route reste ouverte.
    const surScelle =
      finOuverte() &&
      pointInBox(sim.stats.centroidX, sim.stats.centroidY, zonesHub.sasScelle)
    if (surScelle && !sasScelleDedans) {
      // le DÉNOUEMENT demande son compte de fins (seuil du journal) : tant
      // qu'il manque, l'alcôve le dit au lieu de rester muette
      const journal = journalCourant()
      if (denouementAtteint(journal, records.decouvertesVues())) {
        records.noteDecouverte('fin-jouee') // le marqueur de la fin vue
        void lireCineParCode('MIROIR')
      } else {
        const reste = journal.denouementApres - finsVues(journal, records.decouvertesVues())
        toastFile.push({
          nom: `ENCORE ${reste} FIN${reste > 1 ? 'S' : ''} À ATTEINDRE — bouclez des expéditions`,
          icone: '🚪',
          sur: 'LE SECTEUR 4',
        })
      }
    }
    sasScelleDedans = surScelle
    // LA TABLE DE DÉPART (une fois réparée) : le récapitulatif de ce
    // qu'on emporte, au moment où on longe le plan de travail
    const surTable =
      stationDebout('table-depart', records.estRepare('table-depart')) &&
      pointInBox(sim.stats.centroidX, sim.stats.centroidY, zonesHub.tableDepart)
    if (surTable && !tableDepartDedans) montreTableDepart()
    tableDepartDedans = surTable
  }
  // ---- LE BANC DES MÉMOIRES : posé en données (n'importe quel tableau),
  // sinon celui du module hérité. Le contact ouvre l'écran du cycle.
  const bancRect =
    level.bancMemoires ?? (zonesHub && !level.plots ? zonesHub.banc : null)
  if (bancRect && !sim.dispersed) {
    const surBanc = pointInBox(
      sim.stats.centroidX,
      sim.stats.centroidY,
      bancRect,
    )
    if (surBanc && !bancMemoiresDedans && cycleEl.hidden) {
      cycleEl.hidden = false
      renderCycleVoile()
      audio.collect()
    }
    bancMemoiresDedans = surBanc
  }
  // ---- LE MARCHAND : au contact de l'ÉTAL du comptoir (la boîte qui
  // englobe ses alcôves, élargie), le voile s'ouvre — une fois par entrée.
  // Les alcôves, elles, vendent toujours au contact : les deux se cumulent.
  if (salleHub() && !sim.dispersed && !(level.pupitres ?? []).some((q) => q.ecran === 'marchand')) {
    const plots = level.plots?.length
      ? level.plots.filter((p) => p.monnaie === 'memoire')
      : (zonesHub?.etal ?? []).map((a) => a.plot)
    if (plots.length > 0) {
      const marge = 140
      const boite = {
        minX: Math.min(...plots.map((p) => p.minX)) - marge,
        minY: Math.min(...plots.map((p) => p.minY)) - marge,
        maxX: Math.max(...plots.map((p) => p.maxX)) + marge,
        maxY: Math.max(...plots.map((p) => p.maxY)) + marge,
      }
      const dedans = pointInBox(sim.stats.centroidX, sim.stats.centroidY, boite)
      if (dedans && !marchandDedans && marchandEl.hidden) {
        ouvreMarchand()
        audio.collect()
      }
      marchandDedans = dedans
    }
  }
  // ---- LES PUPITRES : le contact du corps ouvre l'écran nommé. Front
  // d'entrée par pupitre (rester posé ne rouvre pas), et rien tant que le
  // même voile est déjà levé — sinon refermer le rouvrirait aussitôt.
  const pupitres = level.pupitres ?? []
  if (pupitres.length > 0 && !sim.dispersed) {
    const dedansDe = (q: PupitreDef): boolean =>
      pointInBox(sim.stats.centroidX, sim.stats.centroidY, q)
    if (pupitresASemer || pupitresDedans.length !== pupitres.length) {
      // le semis ne DÉCLENCHE rien : il photographie
      pupitresDedans = pupitres.map(dedansDe)
      pupitresASemer = false
    } else
      for (let i = 0; i < pupitres.length; i++) {
        const q = pupitres[i]
        const dedans = dedansDe(q)
        if (dedans && !pupitresDedans[i] && !pupitreOuvert(q.ecran)) {
          ouvrePupitre(q.ecran)
          audio.collect()
        }
        pupitresDedans[i] = dedans
      }
  }
  // le voile d'un pupitre est retombé : on rend l'essai. Sauf si la FICHE
  // s'est ouverte entre-temps (Échap par-dessus le voile) : elle a figé la
  // cuve pour son propre compte, et la relancer dans son dos ferait avancer
  // la simulation derrière le menu. On lâche alors le drapeau sans toucher
  // à la pause — c'est closeHome qui la rendra.
  if (
    pupitreAPose &&
    recordsEl.hidden &&
    reparEl.hidden &&
    cycleEl.hidden &&
    codexEl.hidden &&
    fiolesEl.hidden &&
    marchandEl.hidden
  ) {
    if (input.paused && document.body.classList.contains('playing'))
      input.togglePause()
    pupitreAPose = false
  }

  // ---- Lasers : traçage, cibles, portes ----
  const lasers = level.lasers ?? []
  if (lasers.length > 0) {
    const cibles = level.cibles ?? []
    const portes = level.portes ?? []
    if (laserEtat.recepteurs.vues.length !== cibles.length) resetLasers()
    // portes fermées AVANT ce traçage : un faisceau ne traverse pas une porte
    // encore close — elle s'ouvrira pour l'image suivante. Une porte dont le
    // front avance n'absorbe que là où sa paroi existe déjà.
    const fermees: PorteFermee[] = []
    for (let i = 0; i < portes.length; i++) {
      const b = porteBoite(
        portes[i],
        laserEtat.portesAvance[i] ?? (laserEtat.portesOuvertes[i] ? 0 : 1),
      )
      if (b) fermees.push(b)
    }
    const rIce = params.particleSpacing * 1.3
    // le rayon du champ qui DÉFINIT la surface du liquide (dioptres)
    const rEau = params.laserMirrorSmooth * 0.6
    // chronométré à part : le rapport de performance du 14/09/2026 (salle
    // démineur, Firefox) montrait 97 ms d'« autre JS » par image sans dire
    // d'où ils venaient — c'était ici. Le poste a maintenant son nom.
    const laserT0 = performance.now()
    laserEtat.vues = lasers.map((em) =>
      traceLaser(em, {
        bounds: sim.bounds,
        boxes: level.boxes,
        portesFermees: fermees,
        cibles,
        // contact précis, normale MOYENNÉE large : le miroir est une facette
        // plane, pas une râpe — le reflet ne tremble plus à chaque bosse
        iceNormal: (x, y) =>
          sim.iceNormalAt(x, y, rIce, params.laserMirrorSmooth),
        // palier 2 : le corps liquide est un prisme — le rayon se plie à
        // chaque dioptre, et se piège sous la surface au-delà de ~49°.
        // Le milieu est LISSÉ au même rayon que la normale : la surface
        // effective est l'isoligne de densité, pas le grain des particules.
        // Le dioptre : la surface traversée et la normale qui plie le rayon
        // doivent décrire LA MÊME surface. Elles se calculaient sur deux
        // champs de rayons différents (0,6× pour l'appartenance, 1× pour la
        // normale) : la normale n'était pas perpendiculaire au dioptre
        // franchi — 4,7° d'écart en moyenne, jusqu'à 14,6°, doublés par les
        // deux interfaces. L'angle de sortie était faux.
        eau: {
          dedans: (x, y) => sim.liquidAt(x, y, rEau),
          normale: (x, y) => sim.liquidNormalAt(x, y, rEau),
        },
        indice: params.laserRefractIndex,
        // palier 3 : la vapeur ionise le faisceau en arc de plasma, que
        // les rails magnétiques capturent et guident
        vapeur: (x, y) => sim.gasAt(x, y, rIce),
        // le raccourci de la boucle chaude : les trois questions du pas en
        // un seul parcours de voisins (mêmes rayons, mêmes règles)
        milieu: (x, y) => sim.milieuAt(x, y, rIce, rEau),
        rails: level.rails ?? [],
        railRadius: params.plasmaRailRadius,
      }),
    )
    laserRaw = performance.now() - laserT0
    // Récepteurs : TOR à verrou (un passage allume pour de bon), NOR à
    // maintien (ouvert sous le faisceau ; la première coupure scelle la
    // porte fermée, définitivement) — machine à états dans laser.ts.
    const nowRecepteurs = performance.now() / 1000
    const toucheesImage: number[] = []
    for (const t of laserEtat.vues)
      for (const c of t.touchees) toucheesImage.push(c)
    avancerRecepteurs(
      cibles,
      toucheesImage,
      laserEtat.recepteurs,
      nowRecepteurs,
    )
    // une porte s'ouvre par son laser… ou par une SÉQUENCE (la brèche).
    // Elle vise un CANAL (le n° des pastilles) avec sa règle : OU (défaut,
    // une pastille active suffit) ou ET (toutes en même temps) — une porte
    // sans canal valide est une paroi que seul le récit ouvre.
    laserEtat.portesOuvertes = portes.map(
      (p, i) =>
        sequenceur.etat.brechesOuvertes.has(i) ||
        etatPorte(
          p,
          canalActif(
            cibles,
            p.canal,
            p.regle,
            laserEtat.recepteurs,
            nowRecepteurs,
            sourcesCanal(),
          ),
        ),
    )
    // LA POSE des portes : l'état des canaux vient d'être établi pour la
    // première fois de ce tableau — chaque porte y saute sans jouer sa
    // matérialisation, et le solveur reçoit la géométrie posée tout de suite.
    if (!laserEtat.portesPose) {
      posePortes()
      majPortes(0)
    }
    // le FRONT MONTANT d'une pastille : l'instant de la victoire — on gèle
    // la trajectoire du rayon qui l'a allumée pour le sursaut (mode
    // somptueux ; le classique reste au pixel près)
    {
      const litNow = cibles.map((t, c) =>
        cibleActive(t, laserEtat.recepteurs, c, nowRecepteurs),
      )
      if (faisceauChoix >= 1) {
        for (let c = 0; c < litNow.length; c++) {
          if (!litNow[c] || laserEtat.litPrec[c] === true) continue
          const trace = laserEtat.vues.find((t) => t.touchees.includes(c))
          if (trace && trace.points.length >= 2) {
            laserEtat.impacts.push({
              t0: nowRecepteurs,
              cible: c,
              points: trace.points.map((p) => ({ ...p })),
            })
            if (laserEtat.impacts.length > 6) laserEtat.impacts.shift()
          }
        }
      }
      laserEtat.litPrec = litNow
    }
    // convoyage : quand un arc circule sur un rail, le champ s'y ENGAGE —
    // et il reste engagé tant qu'un nuage voyage dans la bande, même si le
    // rayon ne traverse plus la vapeur : ce qui est pris est porté jusqu'à
    // l'ARRIVÉE du rail. Le champ ne se relâche que la bande vide (nuage
    // arrivé, dispersé ou recondensé). Au rythme du temps simulé réellement
    // avancé (le ralenti de visée compte).
    const dtRail = Math.max(0, run.tableauTime - lastRailTime)
    if (dtRail > 0 && !input.paused && !tableauDone && !sim.dispersed) {
      const railsDuNiveau = level.rails ?? []
      const actifs = new Set<number>()
      for (const t of laserEtat.vues)
        for (const ri of t.railsSuivis) actifs.add(ri)
      // LES DEUX INSTANTS DU PLASMA, relevés AVANT d'engager les rails :
      // c'est la comparaison avec l'image d'avant qui fait l'événement. La
      // règle vit dans un module PUR (game/plasmaFx.ts) parce qu'aucun test
      // ne vient ici ; main.ts ne fait que la brancher et la dessiner.
      const fx = evenementsPlasma(
        laserEtat.vues,
        railsDuNiveau,
        railsEngages,
        laserEtat.ionisePrec,
        performance.now() / 1000,
      )
      laserEtat.ionisations.push(...fx.ionisations)
      laserEtat.captures.push(...fx.captures)
      // on ne garde que les derniers : un effet vit moins d'une seconde,
      // en empiler douze ne ferait que blanchir l'écran
      if (laserEtat.ionisations.length > 4)
        laserEtat.ionisations.splice(0, laserEtat.ionisations.length - 4)
      if (laserEtat.captures.length > 4)
        laserEtat.captures.splice(0, laserEtat.captures.length - 4)
      laserEtat.ionisePrec = fx.ionise
      for (const ri of actifs) railsEngages.add(ri)
      // LE CONDUIT S'OUVRE AU PLASMA, PAS À LA VAPEUR. Un nuage seul ne
      // suffit pas : il faut que l'arc ionisé circule sur CE rail — donc
      // s'être vaporisé DANS le faisceau, au pied du tube. Le raccourci est
      // la récompense de l'énigme, pas son contournement. Tant que le champ
      // n'est pas levé, le tube reste plein pour tout le monde.
      sim.setConduitsActifs(railsEngages)
      for (const ri of [...railsEngages]) {
        const rail = railsDuNiveau[ri]
        if (!rail) {
          railsEngages.delete(ri)
          continue
        }
        // bande de convoyage plus large que la capture : le nuage ENTIER
        // embarque, pas seulement son cœur posé sur la ligne
        const nBande = sim.railConvoy(
          rail.points,
          params.plasmaRailRadius * 2.5,
          params.plasmaConvoy,
          dtRail,
        )
        if (nBande === 0 && !actifs.has(ri)) railsEngages.delete(ri)
      }
    }
  }
  lastRailTime = run.tableauTime

  // Sortie (§7.1-7.2). Sas aspirant : la victoire n'arrive que lorsque le sas
  // a quasi tout bu (≤ 2 % du volume de base) — l'animation d'engloutissement
  // se joue en entier, le tampon ne coupe plus la spirale. Sas désactivé au
  // banc (rayon ou courant à 0) : règle historique, le centre du corps
  // franchit la boîte. L'eau avalée est mise en bonbonne dans les deux cas.
  const drainActive = params.exitRadius > 0 && params.exitPull > 0
  // La victoire : quand TOUT est bu, elle est automatique. Mais des gouttes
  // égarées traînent presque toujours quelque part — alors dès que le CORPS
  // PRINCIPAL est avalé, un bouton CONTINUER s'offre : c'est le joueur qui
  // décide de conclure, ou d'aller cueillir les dernières gouttes.
  const seuilBu = Math.max(6, sim.baseVolume * 0.02)
  // « un peu d'aspiration » : un dixième du volume de départ en bonbonne
  // suffit — la route coûte de l'eau (chaque impulsion éjecte), exiger la
  // moitié du volume INITIAL rendait le bouton inatteignable en vraie partie
  // dans un MINI-JEU, rien ne s'aspire et le bouton ne sert pas : c'est le
  // jeu qui conclut (la lame du couperet ; au palet, le choix après chaque
  // lancer — relancer ou valider)
  // Pris par le VIDE, plus rien ne se conclut au sas : ni CONTINUER offert,
  // ni dispersion « rattrapée » — le corps est perdu, pas collecté.
  const aspireAssez =
    sansSas(level) || vide.prise
      ? false
      : sim.swallowed >= Math.max(20, sim.baseVolume * 0.1)
  // à la manette, le bouton dit son geste : A n'y mène plus (il pilote)
  const bConclure = manette.connectee ? boutonDe('conclure') : null
  const texteBouton =
    'CONTINUER — CONCLURE L’ESSAI' +
    (bConclure !== null ? ` · ${nomBouton(bConclure)}` : '')
  if (btnContinuer.textContent !== texteBouton) btnContinuer.textContent = texteBouton
  // Une traversée déclarée par un OUTIL de conception. La salle se conclut
  // pour de bon — cérémonie, condensat, descente qui avance — mais RIEN DE
  // CE QUI SE MÉRITE ne s'écrit : ni record du protocole, ni tableau
  // partagé, ni palmarès de la voie, ni trophée. Un outil ne doit jamais
  // pouvoir salir les registres : un chrono de 0,1 s y resterait pour
  // toujours, et il ne serait de personne.
  const sasOutil = forceSas
  forceSas = false // le drapeau ne vaut que pour cette image
  // LA SORTIE DU HUB déclarée par un outil : lue ICI, avec l'autre
  // drapeau, pour qu'elle ne fuie jamais vers l'image suivante — même si
  // la branche du hub ne s'exécute pas (dispersion, salle déjà conclue).
  const sortieOutil = forceSortieHub
  forceSortieHub = null
  // LA SORTIE MÉRITÉE NE SE REPERD PAS. Une fois CONTINUER offert, le sas
  // a bu l'essentiel : ce qui reste du corps est sous le seuil critique, et
  // seule l'emprise du sas le tenait. Un clic à côté du bouton éjectait, le
  // corps quittait l'emprise… et se DISPERSAIT — la salle, gagnée, était
  // perdue. Conclure était déjà offert : la dispersion conclut à sa place.
  // MAIS seulement celle qui naît de l'emprise : le corps y était il y a
  // moins que le délai de grâce (+ une marge). Dix pour cent bus puis le
  // reste perdu loin du sas, sur un danger, reste une défaite (revue #453).
  // LE CORPS BU JUSQU'À LA DERNIÈRE GOUTTE (game/sortieSas.ts) : sous la
  // dernière impulsion, le corps à sec qui dérive dans le sas y disparaît —
  // mais les gouttes semées ailleurs fermaient « tout bu », et ce qu'il
  // restait ne suffisait pas à CONTINUER. Le sursis tombait : DÉFAITE, la
  // salle franchie. Disparu dans l'emprise, il est rattrapé comme ci-dessus.
  const corpsBu = corpsBuParLeSas({
    swallowed: sim.swallowed,
    playerCount: sim.playerCount,
    empriseRecente:
      endgame.empriseJusqua >= 0 && run.tableauTime - endgame.empriseJusqua <= 0.5,
    videPris: vide.prise,
  })
  const sortieRattrapee =
    endgame.rattrapee ||
    corpsBu ||
    (aspireAssez &&
      sim.dispersed &&
      endgame.empriseJusqua >= 0 &&
      run.tableauTime - endgame.empriseJusqua <= params.dispersalGrace + 0.5)
  if (sortieRattrapee) endgame.rattrapee = true
  // Le VIDE qui vide la salle n'est pas le sas qui la boit : sans cette
  // garde, un peu d'eau bue plus tôt suffisait — le vide avalait le reste,
  // « count ≤ seuilBu » tombait vrai, et la brèche concluait en VICTOIRE.
  const drunk =
    sasOutil ||
    (!vide.prise && sim.swallowed > 0 && sim.count <= seuilBu) ||
    (aspireAssez && continuerVoulu) ||
    sortieRattrapee
  // le corps « tient » pour les conclusions : vivant, ou rattrapé ci-dessus
  const corpsTient = !sim.dispersed || sortieRattrapee
  btnContinuer.classList.toggle(
    'visible',
    aspireAssez &&
      !drunk &&
      !tableauDone &&
      !sim.dispersed &&
      !input.paused &&
      document.body.classList.contains('playing'),
  )
  // un mini-jeu ne se conclut jamais en atteignant la cuve : c'est sa lame
  // qui tranche — sans quoi nager dans la cuve avant la chute finirait la
  // salle comme une salle ordinaire
  const reached =
    !drainActive &&
    !sansSas(level) &&
    pointInBox(sim.stats.centroidX, sim.stats.centroidY, level.exit)
  // au HUB, pas d'engloutissement à attendre : dès que le CORPS est dans la
  // bouche du sas, la run part — le sas de lancement est une porte, pas un
  // collecteur
  // Zones déclencheuses de cinématique : le corps (son centre) entre dans
  // la zone → la cinématique codée se joue, UNE fois par essai. La lecture
  // met la simulation en pause ; au retour, rien n'a bougé.
  if (!lecteurCine.actif && !run.ended && !sim.dispersed) {
    const zs = level.zones ?? []
    for (let i = 0; i < zs.length; i++) {
      const dedans = (): boolean =>
        zoneShape(zs[i], sim.stats.centroidX, sim.stats.centroidY) <= 1
      const code = zs[i].cine
      if (code && !cinesVues.has(`${i}:${code}`) && dedans()) {
        cinesVues.add(`${i}:${code}`)
        void lireCineParCode(code)
      }
      // …et la SÉQUENCE in-map, même règle : une fois par essai
      const seq = zs[i].sequence
      if (seq && !cinesVues.has(`s${i}:${seq}`) && dedans()) {
        cinesVues.add(`s${i}:${seq}`)
        demarreSequence(seq)
      }
    }
  }
  // LES TROIS SAS DU HUB : le sas principal (l'eau) lance la descente
  // écrite ; le SAS DU GIVRE (derrière le rideau — la glace) lance LA
  // VOIE ; le SAS DE VAPEUR (derrière la grille) lance la DESCENTE DU
  // JOUR. Le verrou est la MATIÈRE : sans le lien tissé, pas de passage.
  // salleHub() et non `auHub` : au premier essai après le chargement,
  // `auHub` est encore vrai, et le sas de la salle essayée lançait une
  // descente — zonesDuHub rend en outre les zones codées en dur du hub pour
  // toute salle de plus de 2 600 u (sas de givre et de vapeur invisibles)
  const auSasDuHub = salleHub()
  const zonesSas = auSasDuHub ? zonesDuHub(level) : null
  // une sortie DÉCLARÉE par le pupitre vaut le corps posé dessus : tout
  // l'aval reste le vrai chemin (mode de descente, son, cinématique,
  // reprise de la sauvegarde) — seul le déclenchement est forcé
  const surSasGivre =
    sortieOutil === 'givre' ||
    (!!zonesSas &&
      pointInBox(sim.stats.centroidX, sim.stats.centroidY, zonesSas.sasGivre))
  const surSasVapeur =
    sortieOutil === 'vapeur' ||
    (!!zonesSas &&
      pointInBox(sim.stats.centroidX, sim.stats.centroidY, zonesSas.sasVapeur))
  const rejointSasHub =
    (auSasDuHub &&
      (sortieOutil !== null ||
        pointInBox(sim.stats.centroidX, sim.stats.centroidY, level.exit))) ||
    surSasGivre ||
    surSasVapeur
  if (
    !tableauDone &&
    !sim.dispersed &&
    (drunk || reached || rejointSasHub) &&
    auSasDuHub
  ) {
    // LE SAS DE LANCEMENT : au hub, le sas ne collecte rien — il LANCE une
    // descente NEUVE. Il ne reprend plus de sauvegarde : on n'arrive au hub
    // qu'en mourant, en bouclant l'expédition ou par le menu, et ces trois
    // chemins l'effacent. Une sauvegarde qui traînerait encore (une autre
    // version, un outil) serait reprise en silence — le joueur croirait
    // commencer et se retrouverait en salle 4 (revue du 16/09) : elle
    // s'efface ici. La reprise, c'est le bouton du menu, qui l'annonce.
    auHub = false
    voieDuJourForcee = surSasVapeur
    audio.collect()
    bande.ponctuation('sting-collecte', 0.85)
    // LE SCÉNARIO : la cinématique du départ, s'il y en a une — la run
    // attend qu'elle finisse (la simulation est en pause pendant ce temps).
    // Elle se tait avec la narration du hub (NARRATION_HUB) : on part tout
    // de suite.
    const partir = (): void => {
      effaceRun()
      newExpedition(true)
    }
    if (NARRATION_HUB) void joueMoment('lancement-run').then(partir)
    else partir()
  } else if (!tableauDone && !sim.dispersed && estMiniJeu(level) && level.minijeu && (majPalet(), majRafales(), majOrbites(), majCibles(), minijeuResultat)) {
    // LE MINI-JEU A CONCLU : la lame du couperet a pesé, le palet a fait
    // ses lancers (ou le joueur a conclu). Rien ne se consigne aux registres
    // (pas un tableau du protocole), la mémoire se gagne au barème, la
    // salle compte comme une halte — un rang de la descente, une salle du
    // module — et le module reprend. EN ESSAI (le pupitre, __couperet,
    // __palet) : le verdict s'affiche, rien ne se gagne, retour au
    // protocole — c'est ainsi qu'on éprouve un mini-jeu sans lancer de run.
    audio.collect()
    const r = minijeuResultat
    const res = r.note
    bande.ponctuation(res.verdict === 'juste' ? 'sting-record' : 'sting-collecte', 0.85)
    if (testLevel) {
      run.ended = true
      showOverlay(
        r.titre,
        `${r.detail}. En run, cela vaudrait ${res.memoire > 0 ? `+${res.memoire} mémoire` : 'rien'} ; en essai, les registres ne bougent pas.`,
        'success',
        'RETOUR AU PROTOCOLE',
      )
    } else {
      gagneMemoireRun(res.memoire)
      minijeuIntercalaire = null
      mbMontreResultatMiniJeu(r, mbApresHalte)
    }
  } else if (
    !tableauDone &&
    corpsTient &&
    (drunk || reached) &&
    testLevel
  ) {
    // Prototype 21-A bis : l'essai conclut sans toucher aux registres ni à
    // l'expédition — on félicite, on ramène au protocole.
    const surplus = sim.liters() + sim.swallowed * params.litersPerParticle
    audio.collect()
    bande.ponctuation('sting-collecte', 0.85)
    run.ended = true
    const bestsLibre = records.tableauRecord(level.code)
    const refRecords = bestsLibre
      ? ` Records de la salle : 💧 ${fmtL(bestsLibre.volume.liters)} · ⏱ ${fmtTime(bestsLibre.chrono.time)}.`
      : ''
    if (fromCreation && testLevel) {
      // une CRÉATION : la partie entre (peut-être) dans ses records — jamais
      // dans les registres ni le palmarès officiel
      void recordDepuisCreation(fromCreation, surplus, run.tableauTime)
    }
    if (fromEditor && editor?.profil === 'joueur' && salleAtelier && essaiPublie) {
      // L'ATELIER : la sortie atteinte est la PREUVE de traversée — la salle
      // se publie (ou se republie) avec cette partie pour premier record
      void partageDepuisAtelier(editor, salleAtelier, surplus, run.tableauTime)
    }
    showOverlay(
      fromEditor ? 'TABLEAU FRANCHI' : `ESSAI ${level.code} CONCLU`,
      fromEditor
        ? editor?.profil === 'joueur'
          ? essaiPublie
            ? `${surplus.toFixed(2)} L collectés en ${fmtTime(run.tableauTime)} — publication de la salle…`
            : `${surplus.toFixed(2)} L collectés en ${fmtTime(run.tableauTime)} — essai pour vous : la salle n’est pas publiée. « ESSAYER ET PUBLIER » la partage.`
          : `${surplus.toFixed(2)} L collectés en ${fmtTime(run.tableauTime)} — le tableau se termine. Retour à l’éditeur pour l’ajuster.`
        : `${surplus.toFixed(2)} L collectés en ${fmtTime(run.tableauTime)} — essai hors expédition : les registres ne bougent pas.${refRecords}`,
      'success',
      fromEditor
        ? 'RETOUR À L’ÉDITEUR'
        : testQueue.length > 0
          ? 'SALLE SUIVANTE'
          : 'RETOUR AU PROTOCOLE',
    )
    // la cinématique de CONCLUSION : par-dessus le bilan, qui l'attend derrière
    if (level.cineApres) void lireCineParCode(level.cineApres)
  } else if (
    !tableauDone &&
    corpsTient &&
    (drunk || reached) &&
    estEconomat(level)
  ) {
    // LE SAS DE REPRISE de l'Économat : un passage, pas un collecteur —
    // rien ne se consigne, pas de cérémonie ; la descente reprend, la
    // bourse en poche.
    audio.collect()
    bande.ponctuation('sting-collecte', 0.85)
    avanceSalle()
  } else if (!tableauDone && corpsTient && (drunk || reached)) {
    // Prime de glace : ce que le sas a avalé SOLIDE vaut plus cher que ce
    // qu'il a bu goutte à goutte.
    // CHAMBRE FROIDE : la prime de glace vaut moitié plus — la carte le
    // promettait depuis le premier jour sans que rien ne l'applique
    const prime =
      sim.swallowedIce *
      params.litersPerParticle *
      params.iceCollectBonus *
      lev('primeGlace')
    const surplus =
      sim.liters() + sim.swallowed * params.litersPerParticle + prime
    run.livreTotal += surplus
    // FILTRE À CONDENSAT : un quart de plus sur tout ce qui passe le sas
    const rendement = lev('condensat')
    // chaque centilitre livré nourrit le CONDENSAT (la bourse de la RUN,
    // purgée à la fin) — y compris sur la
    // dernière salle : rien de ce qui atteint le sas n'est jamais perdu
    // LA PRIME DE CONDENSAT : la salle scellée paie double dans la bourse
    // UN SEUL CALCUL pour le crédit et pour l'écran (game/recolte.ts) : le
    // relevé annonçait le gain sans le doublement de la salle scellée —
    // 900 cL versés, « +450 cL » affichés
    const condSas = condensatDuSas({
      surplusL: surplus,
      rendement,
      primeDouble: run.primeSalle === 'condensat',
      pastillesCl: run.pastillesCl,
    })
    gagneCondensat(condSas.verse)
    // Trophées de collecte : « Sans une goutte » (≥ 95 % du volume de
    // départ livré) et « Opérateur de nuit » (21 collectes cumulées)
    if (!sasOutil) {
      if (surplus >= 0.95 * volumeDepart() * params.litersPerParticle)
        trophees.debloque('sans-une-goutte')
      if (trophees.compte('collectes') >= 21)
        trophees.debloque('operateur-de-nuit')
      codex.marque('sas') // le codex consigne la première mise en bonbonne
    }
    const premiereFois = records.tableauRecord(level.code) === null
    // les registres ne bougent pas sous un outil : aucun record consigné,
    // donc aucun record neuf à annoncer
    const { newVolume, newChrono } = sasOutil
      ? { newVolume: false, newChrono: false }
      : records.noteCollection(level.code, surplus, run.tableauTime)
    // la trace de la course : le record local qui tombe la range, et la
    // tête du palmarès partagé (plus bas) l'envoie à tous
    const traceCourse =
      fantomeRec && !sasOutil ? fantomeRec.fin(records.operator(), surplus, run.tableauTime) : null
    if (traceCourse) {
      if (newVolume) fantomes.pose(level.code, 'volume', traceCourse)
      if (newChrono) fantomes.pose(level.code, 'chrono', traceCourse)
    }
    fantomeRec = null
    // LA MÉMOIRE se grave à chaque sas — l'information survit à la purge :
    // +5 la traversée, +5 la toute première de ce tableau, +2 par record ;
    // LE MUR DES RECORDS réparé double la part des records (le banc
    // optique consigne mieux)
    const primeMur =
      stationDebout('mur-records', records.estRepare('mur-records')) && (newVolume || newChrono) ? 2 : 0
    // LE CONFINEMENT SUPÉRIEUR paie : la mémoire du sas se multiplie par
    // 1 + cran du module — « plus difficile, plus généreux » (§9.3)
    // (le calcul vit dans game/recolte.ts : le relevé de la salle en montre
    // le détail — cette mémoire se gravait jusqu'ici sans paraître à l'écran)
    const memSas = memoireDuSas({
      premiereFois,
      newVolume,
      newChrono,
      primeMur,
      facteurModule: primeMemoireDu(moduleEnCours()),
      // LA PRIME DE MÉMOIRE : la salle scellée paie double au sas
      primeDouble: run.primeSalle === 'memoire',
    })
    const memoireGravee = gagneMemoireRun(memSas.brut)
    // Publication au tableau d'honneur partagé : le serveur ne garde que le
    // meilleur — la réponse remet les registres affichés à jour.
    if (!sasOutil)
      pushTableauRecord(
        level.code,
        surplus,
        run.tableauTime,
        records.operator(),
      ).then((b) => {
        if (b) {
          sharedBoard = b
          renderRegistres()
          // « La ligne de crête » : le rang 1 en NOTE vient de tomber ?
          const top = b.tops?.[level.code]?.note?.[0]
          if (top && top.name === records.operator())
            trophees.debloque('ligne-de-crete')
          // LE FANTÔME DU PALMARÈS : en tête du volume ou du chrono, la
          // trace part pour tous — le serveur ne la garde que si elle bat
          // celle en place (la même règle que les registres)
          // — et seulement quand le record LOCAL vient de tomber : un
          // détenteur qui refait sa salle sans la battre n'envoie rien (chaque
          // envoi refusé coûterait une lecture fraîche au magasin)
          if (traceCourse) {
            for (const cat of ['volume', 'chrono'] as const) {
              if (!(cat === 'volume' ? newVolume : newChrono)) continue
              const tete = b.tops?.[level.code]?.[cat]?.[0]
              if (tete && tete.name === records.operator())
                void pushFantomePartage(level.code, cat, traceCourse)
            }
          }
        }
      })
    // sous un outil, la salle peut n'avoir aucun record : le bilan le dit
    const bests = records.tableauRecord(level.code)
    audio.collect()
    // Le record a sa propre fanfare : la collecte ordinaire ne doit pas
    // sonner comme un exploit, sinon plus rien ne sonne comme un exploit.
    bande.ponctuation(
      newVolume || newChrono ? 'sting-record' : 'sting-collecte',
      0.85,
    )
    // LA VOIE : chaque sas bu creuse la descente d'un rang — le palmarès
    // suit en direct (profondeur record, descentes entamées)
    voieRang += 1 // la descente avance : c'est la progression, pas un titre
    carteRun = franchitSalle(carteRun) // et le module se vide d'une salle
    // LA CACHE : un module qui recèle un orbe le donne quand il est épuisé
    const orbeRendu = sasOutil ? null : prendOrbeDuModule()
    // la salle s'inscrit à la récolte du module : son code, sa part, ses litres
    const partLivree = surplus / Math.max(0.01, volumeDepart() * params.litersPerParticle)
    run.recolte.salles.push({ code: level.code, pct: partLivree, litres: surplus })
    // la pioche ne la reproposera pas de la run ; retirée puis remise, une
    // salle rejouée (pool à sec) passe en QUEUE du registre — indexNonVu
    // rejoue d'abord le passage le plus ancien
    voieVues.delete(level.code)
    voieVues.add(level.code)
    if (!sasOutil) {
      const p = chargePalmaresVoie()
      if (voieRang === 1) p.descentes += 1
      if (voieRang > p.profondeurRecord) p.profondeurRecord = voieRang
      sauvePalmaresVoie(p)
    }
    // la fin : la descente se boucle au bout du PLAN — c'est le réglage de
    // longueur qui dit combien de salles fait une descente
    // LA FIN : le module objectif de la carte, épuisé — plus la longueur du plan
    const finExpedition = objectifAtteint(carte, carteRun)
    if (finExpedition) {
      // Dernier sas : l'expédition est achevée — bilan, et registres à jour
      run.ended = true
      if (!sasOutil) trophees.debloque('integrale')
      gagneMemoireRun(10) // l'expédition bouclée grave son souvenir
      // L'ARC DES DÉCOUVERTES ET LES FINS : une expédition BOUCLÉE livre
      // le prochain fragment du récit, puis la prochaine fin — chacun dans
      // sa file, dans l'ordre. La fiche se consigne au codex (groupes
      // RÉCIT et FINS), le toast est celui des fiches. Jamais depuis
      // l'outil, un ESSAI d'éditeur, ni avant l'acte 0 : le récit ne se
      // livre qu'aux vraies descentes.
      if (!sasOutil && acteZeroPasse() && !testLevel) {
        const journal = journalCourant()
        const fragment = prochainFragment(journal, records.decouvertesVues())
        if (fragment) {
          records.noteDecouverte(fragment)
          codex.marque(fragment)
        }
        const fin = prochaineFin(journal, records.decouvertesVues())
        if (fin) {
          records.noteDecouverte(fin)
          codex.marque(fin)
        }
      }
      const sallesFranchies = voieRang
      // une expédition CONCLUE PAR L'OUTIL ne s'inscrit nulle part : ni
      // record d'expédition, ni tableau partagé
      const exp = sasOutil
        ? { newRecord: false }
        : records.noteExpedition(sallesFranchies, run.livreTotal, run.runTime)
      if (!sasOutil)
        pushExpeditionRecord(
          sallesFranchies,
          run.livreTotal,
          run.runTime,
          records.operator(),
        ).then((b) => {
          if (b) {
            sharedBoard = b
            renderRegistres()
          }
        })
      // le palmarès de la voie : la descente est BOUCLÉE
      let voieNeuf = false
      if (!sasOutil) {
        const p = chargePalmaresVoie()
        p.bouclees += 1
        if (run.livreTotal > p.meilleurLivre) {
          p.meilleurLivre = run.livreTotal
          voieNeuf = true
        }
        sauvePalmaresVoie(p)
      }
      renderRegistres()
      // l'expédition principale conclue n'a plus rien à reprendre
      if (!testLevel) effaceRun()
      // LE SCÉNARIO : la cinématique de fin d'expédition joue d'abord ; la
      // scène de fin vient APRÈS elle — le relevé (salles, litres, durée,
      // instruments, mémoire, palier), le butin en icônes, les records
      // tamponnés, le palmarès du poste et la purge. Le relevé se lit
      // maintenant : la run n'est purgée qu'au retour au labo.
      const releve = releveDeLaRun()
      const tampons = [voieNeuf ? 'MEILLEURE DESCENTE' : '', exp.newRecord ? 'MEILLEURE EXPÉDITION' : ''].filter(Boolean)
      const ouvreFin = (): void => {
        if (run.ended && !mbFinOuverte()) mbMontreFinDescente('bouclee', releve, resetAction, tampons)
      }
      void joueMoment('expedition-achevee').then(ouvreFin, ouvreFin)
    } else {
      renderRegistres()
      run.conclues += 1
      // LA MISE EN BONBONNE : la cérémonie remplace le bandeau — elle tient
      // l'essai en suspens jusqu'au choix d'instrument, qui mène à la suite
      montreMiseEnBonbonne({
        surplus,
        prime,
        pct: partLivree,
        temps: run.tableauTime,
        newVolume,
        newChrono,
        recVol: bests
          ? `${fmtL(bests.volume.liters)}${bests.volume.name ? ' · ' + htmlSafe(bests.volume.name) : ''}`
          : '—',
        recChr: bests
          ? `${fmtTime(bests.chrono.time)}${bests.chrono.name ? ' · ' + htmlSafe(bests.chrono.name) : ''}`
          : '—',
        note: Math.round((surplus * 100 * 60) / (60 + run.tableauTime)),
        // l'essai de l'éditeur ne juge pas : la salle n'est pas publiée,
        // son code peut être celui d'une autre
        codeAvis: testLevel ? null : level.code,
        // LA RÉCOLTE : ce que le sas a réellement crédité, en tuiles
        gains: gainsDeSalle({
          condensat: condSas,
          bourseCl: condensat,
          memoire: memoireGravee,
          memoireDetail:
            memSas.detail + (records.fioleEquipee('souvenir') ? ' · fiole de souvenir +25 %' : ''),
          memoireSolde: records.memoire(),
          tirageGaranti: run.primeSalle === 'tirage',
          orbe: orbeRendu,
        }),
      })
    }
    // la cinématique de CONCLUSION du tableau : par-dessus le bilan — la
    // pause de lecture retient aussi le passage automatique à la suite
    if (level.cineApres) void lireCineParCode(level.cineApres)
  }
  if (run.exitTimer > 0) {
    run.exitTimer -= dtReal
    if (run.exitTimer <= 0) avanceSalle()
  }

  // Ondes d'éjection : naissance côté visée, sur le bord du corps (pas en vapeur)
  if (
    input.aimActive &&
    !input.gasIntent &&
    !sim.dispersed &&
    !input.paused &&
    !tableauDone
  ) {
    waveCarry += dtReal
    if (waveCarry >= WAVE_EVERY) {
      waveCarry = 0
      const dx = aim.x - sim.stats.centroidX
      const dy = aim.y - sim.stats.centroidY
      const len = Math.hypot(dx, dy) || 1
      const r = sim.stats.rmsRadius * 1.1
      // en rassemblement, l'onde part du POINT où le corps se reforme : le
      // battement d'un cœur qui se ramasse, pas une salve qui sort
      const ici = rassembler ? sim.pointDeRassemblement() : null
      waves.push({
        x: rassembler
          ? (ici?.x ?? sim.stats.centroidX)
          : sim.stats.centroidX + (dx / len) * r,
        y: rassembler
          ? (ici?.y ?? sim.stats.centroidY)
          : sim.stats.centroidY + (dy / len) * r,
        t: elapsed,
      })
      if (waves.length > MAX_WAVES) waves.shift()
    }
  } else {
    waveCarry = WAVE_EVERY
  }
  while (waves.length > 0 && elapsed - waves[0].t > 1) waves.shift()
  for (let i = 0; i < waves.length; i++) {
    waveScratch[i * 4] = waves[i].x
    waveScratch[i * 4 + 1] = waves[i].y
    waveScratch[i * 4 + 2] = waves[i].t
    waveScratch[i * 4 + 3] = 1
  }

  // Caméra : suivi du corps, ou vue d'ensemble du tableau depuis le banc.
  // La salle d'abord : le plancher du recul se règle sur elle, quelle que
  // soit la façon dont elle a été ouverte (render/camera.ts, salle)
  camera.salle(sim.bounds)
  // LE MODULE EN 2D autour de la salle : pas pour un tableau bâti en modules
  // (il EST un module, ses coques sont ses parois)
  const module2dIci = module2dActif && level.coque !== 'structures'
  if (module2dIci) majModule2d(sim.bounds)
  else {
    renderer.setModule2d(null)
    // LES PIÈCES SE DEMANDENT DÈS QU'ON JOUE, même dans une salle sans module
    // autour (le hub bâti en structures) : attendues à la première salle d'un
    // module, elles arrivaient après son chargement, et le plan d'ensemble de
    // l'entrée — qui a besoin d'elles — ne jouait pas pour le premier module
    if (module2dActif && document.body.classList.contains('playing')) demandePiecesModule2d()
  }
  // le grand recul seulement quand le module est là pour le montrer
  camera.reculModule = module2dIci && module2dMonde !== null
  if (monitor.overview) {
    const b = sim.bounds
    const fitZoom =
      Math.min(vw / (b.maxX - b.minX), vh / (b.maxY - b.minY)) * 0.94
    camera.snapTo((b.minX + b.maxX) * 0.5, (b.minY + b.maxY) * 0.5, fitZoom)
  } else if (level.code === CODE_ACCUEIL) {
    // LA CUVE DE L'ACCUEIL se montre entière, au milieu de la place que le
    // menu laisse : la caméra ne suit pas le corps (il revient toujours au
    // centre, game/cuveAccueil.ts), elle cadre la vitrine
    const c = cadreAccueil(vw, vh, placeLibreAccueil(vw, vh))
    camera.snapTo(c.x, c.y, c.zoom)
  } else if (rejeu) {
    // le rejeu : la caméra suit le fantôme, et reste où il a bu le sas
    const e = rejeu.lecteur.a(run.tableauTime) ?? rejeu.dernier
    if (e) {
      rejeu.dernier = e
      camera.update(dtReal, e.x, e.y, Math.max(e.r, 40), vw, vh, params)
    }
  } else {
    camera.update(
      dtReal,
      sim.stats.centroidX,
      sim.stats.centroidY,
      sim.stats.rmsRadius,
      vw,
      vh,
      params,
    )
    majEveil(dtReal) // l'éveil suit la caméra : ses repères (invite) sont à jour
  }
  updateTrophees(dtReal)
  majFpsCoin(dtReal)
  updateWorldLabels(vw, vh)
  appliqueSequence() // carte et secousse de la mise en scène
  // un CHANGEMENT d'état efface aussi la ligne — le changement, pas l'état :
  // la glace qui dérive a une trajectoire, et la demander en glace doit marcher
  if (input.freezeIntent !== previsionFreezeAvant || input.gasIntent !== previsionGasAvant) prevision = null
  previsionFreezeAvant = input.freezeIntent
  previsionGasAvant = input.gasIntent
  avancePrevisionExacte()
  drawMecanismes(vw, vh, dpr)
  guetteRecharges(performance.now() / 1000)
  drawRecharges(vw, vh, dpr, performance.now() / 1000)
  drawFantomes(vw, vh, dpr)
  drawFleche(dtReal, dpr)
  majNoyau(dtReal)
  majIdle(dtReal)
  majPresence(dtReal, aim.x, aim.y)
  aimMonde.x = aim.x
  aimMonde.y = aim.y
  majVie(dtReal)
  // LE SOL DES MODULES : un tableau bâti en coques n'a pas de cuve — son
  // fond ne se peint qu'à l'intérieur des modules, et le dehors est le vide.
  // Le réglage se pose ICI, à l'image, et non dans applyLevel : applyLevel
  // tourne AU CHARGEMENT DU MODULE, avant que le renderer existe — l'appeler
  // là-bas jetait « Cannot access before initialization » et l'accueil ne
  // s'affichait plus du tout. Posé à l'image, il ne peut ni arriver trop tôt
  // ni rester en retard d'un tableau.
  renderer.setSolModules(level.coque === 'structures')
  renderer.setExterieur(exterieurActif)
  // LA CUVE DE L'ACCUEIL (et de la pause) a son ciel à elle : un ciel
  // étoilé, rien d'autre (« enlève la Terre derrière », puis « pas la Voie
  // lactée, juste un ciel étoilé », le concepteur, 18/11). Le procédural :
  // des étoiles sur la nuit, rien à télécharger. La partie garde le ciel
  // que le joueur a choisi.
  const cielVu: CielChoix = level.code === CODE_ACCUEIL ? 'procedural' : cielChoix
  renderer.setCiel(CIEL_MODE[cielVu])
  // LA PLAQUE, cadrée à l'image : une seule Voie lactée, jamais agrandie
  // au-delà de ce que l'image rend net sur CET écran (densité native)
  if (cielVu === 'plaque' && renderer.plaqueTexels > 0) {
    plaqueReglages.taille = cielReglages.taille
    const c = cadrePlaque(
      camera.x, camera.y, camera.zoom, vw, vh,
      // la densité la plus fine de la TOILE : le ciel y est peint
      Math.min(window.devicePixelRatio || 1, PLAFOND_DPR),
      renderer.plaqueTexels,
      plaqueReglages,
    )
    // bornée à 1, comme l'opacité du calque qui la dosait : au-delà, la
    // photographie sature et le vide passe devant la cuve éclairée
    renderer.setPlaque(c.cx, c.cy, c.parPx, Math.min(1, Math.max(0, cielReglages.force)))
  }
  // LA TERRE, à l'horloge du joueur : la station a avancé depuis l'image
  // précédente, le Soleil aussi — c'est Date.now() et non le temps du jeu,
  // qui s'arrête en pause : dehors, l'orbite ne s'arrête pas.
  if (cielVu === 'terre') {
    renderer.setTerre(
      cadreTerre(Date.now(), camera.x, camera.y, vw, vh, terreCadre, terreReglages),
    )
    // la station sous la MÊME lumière que la Terre (render/terre.ts)
    renderer.setLumiereScene(lumiereStation(terreCadre, vw, vh, terreLumiere, terreReglages))
  } else {
    renderer.setLumiereScene(null)
  }
  // LA PROFONDEUR DES COUCHES DE FOND : posée à l'image comme le ciel, pour
  // que le banc l'entende tout de suite. Le facteur se cuisine ICI, une fois
  // par image (il ne dépend que du zoom et des réglages) : le shader n'a plus
  // qu'une multiplication par pixel. En décor SOBRE, facteur 1 partout — le
  // rendu d'avant, au pixel près : un réglage d'ambiance ne doit pas être ce
  // qui distingue les deux branches du test A/B.
  const par = parallaxeReglages
  const g = (suivi: number, zoom: number): [number, number] => [
    suivi,
    decorRiche ? facteurG(camera.zoom, { suivi, zoom }, par.ref) : 1,
  ]
  renderer.setParallaxe(
    g(par.cielSuivi, par.cielZoom),
    g(par.semisSuivi, par.semisZoom),
    g(par.cuveSuivi, par.cuveZoom),
  )
  const renderT0 = performance.now()
  renderer.render(
    sim,
    camera,
    params,
    vw,
    vh,
    dpr,
    renderBoxes,
    elapsed,
    waveScratch,
    waves.length,
    params.renderDownsample,
    chillNow(),
    decorAffiche(),
    level.zones ?? [],
    decorRiche ? 1 : 0,
    eauRiche ? 1 : 0,
    lumiereActive ? 1 : 0,
    lumieresVives(),
    lumiereEauActive ? 1 : 0,
    level.ambiante ?? AMBIANTE_DEFAUT,
    RELIEF_K[reliefChoix],
    level.brume ?? 0,
    eauMiroir,
    level.plafond ?? '',
    {
      regardX: presence.x,
      regardY: presence.y,
      regardInt: presence.int,
      respAmp: presence.amp,
      respVit: presence.vit,
      frisson: presence.frisson,
      ondule: presence.ondule,
      // la paupière module les curseurs : le clignement éteint, le stress
      // avive et resserre, le sommeil éteint presque, le sursaut avive, et
      // l'agonie resserre en un point
      oeilLueur:
        oeilRegl.lueur *
        (1 - presence.cligne) *
        (1 + 0.45 * presence.stress) *
        (1 - 0.8 * presence.sommeil) *
        (1 + 0.6 * Math.max(0, 1 - (elapsed - presence.eveilT0) / 0.6)),
      oeilOmbre: oeilRegl.ombre,
      oeilTaille:
        oeilRegl.taille *
        (1 - 0.3 * presence.stress) *
        (presence.agonieT0 >= 0 ? agonie(elapsed - presence.agonieT0).taille : 1),
      oeilRelief: oeilRegl.relief,
      halo: presence.halo,
      caresseX: presence.caresseX,
      caresseY: presence.caresseY,
      caresse: presence.caresse,
      caresseT0: presence.caresseT0,
      noyauX: noyau.x,
      noyauY: noyau.y,
      noyau: noyau.presence,
      noyauPrise: noyau.prise,
      peau: presence.peau,
      vitalStress: presence.stress,
      vitalFatigue: presence.fatigue,
      vitalSommeil: presence.sommeil,
    },
  )
  const rendRaw = performance.now() - renderT0
  monitor.renderMs += (rendRaw - monitor.renderMs) * 0.08
  // le collecteur note CHAQUE image rendue — c'est la matière du rapport.
  // Le CPU total inclut tout le rappel jusqu'ici : laser, étiquettes,
  // panneau 2D, HUD — ce que « autreJsMs » isole dans le rapport.
  // la capture pour le codex compose les deux canvas ICI, dans le même
  // rappel que le rendu : après, le navigateur aura composé l'image et le
  // tampon WebGL (sans preserveDrawingBuffer) ne se relit plus
  captureCodex.compose()
  perf.note(
    dtBrutMs,
    performance.now() - frameT0,
    physRaw,
    rendRaw,
    stepsFaits,
    sim.count,
    Math.round(echelleRendue() * 100),
    laserRaw,
  )
  majPerfVif()

  const speed = Math.hypot(sim.stats.velX, sim.stats.velY)
  monitor.fps = fpsSmoothed
  monitor.particles = sim.count
  monitor.volume = sim.liters()
  monitor.speed = speed
  monitor.quality = echelleRendue()

  posePicto(btnPause, input.paused ? 'lecture' : 'pause')
  btnPause.classList.toggle('active', input.paused)
  chipLegend.classList.toggle('active', legend.classList.contains('visible'))
  chipStates.classList.toggle(
    'active',
    statesPanel.classList.contains('visible'),
  )
  chipBench.classList.toggle(
    'active',
    benchHost !== null && benchHost.style.display !== 'none',
  )
  chipEditor.style.display = fromEditor ? '' : 'none'
  btnVortex.classList.toggle('active', input.vortexArmed)
  btnVortex.style.display = params.vortexEnabled >= 0.5 ? '' : 'none'
  majCadranEtats(zoneActive)
  document.body.classList.toggle(
    'ath-repos',
    athAuRepos({
      maintenant: performance.now(),
      dernierGeste: dernierGesteAth,
      reglage: reglageAth,
      // tiroir ouvert, pause, dispersion, jauge en alerte : l'interface
      // doit rester lisible
      force:
        tiroirOuvert ||
        input.paused ||
        sim.dispersed ||
        gaugeFill.classList.contains('danger'),
    }),
  )
  // le DOSSIER se rafraîchit quatre fois par seconde tant qu'il est ouvert
  if (dossierOuvert) {
    const tMaj = performance.now() / 1000
    if (tMaj >= dossierProchainMaj) {
      majDossier()
      dossierProchainMaj = tMaj + 0.25
    }
  }
  // dans une zone imposée, le sélecteur se grise : le choix n'est plus offert
  const locked = zoneActive !== 'libre'
  stateEau.disabled = locked
  stateGlace.disabled = locked
  stateVapeur.disabled = locked
  document.body.classList.toggle('state-locked', locked)
  posePicto(btnSound, audio.enabled ? 'son' : 'muet')

  // Instruments de bord
  const fraction = sim.baseVolume > 0 ? sim.playerCount / sim.baseVolume : 0
  hudTableau.textContent = testLevel
    ? 'BIS'
    : auHub
      ? 'LABO'
      : estEconomat(level)
        ? 'ÉCONOMAT'
        : `SALLE ${levelIndex + 1}/${playedLevels().length}`
  // les échantillons de secours (vies) et la bonbonne : en run seulement —
  // au labo comme aux essais, rien ne se paie et rien ne se collecte
  hudViesChip.hidden = !!testLevel || auHub
  bonbonneEl.hidden = !!testLevel || auHub
  hudCondChip.hidden = !!testLevel || auHub
  hudCond.textContent = `${condensat} cL`
  hudVies.textContent = `×${run.vies}`
  // La coque refroidit : +21° au départ, −60° à froid complet — la pression
  // temporelle se lit ici (chiffre ET barre), jamais sur un chronomètre
  const coque = Math.round(21 - 81 * chillNow())
  hudCoque.textContent = `${coque > 0 ? '+' : ''}${coque}°`
  hudCoque.classList.toggle('warn', chillNow() > 0.75)
  hudCoqueChip.classList.toggle('gele', chillNow() > 0.75)
  // AU HUB la réserve est infinie : afficher un litrage qui ne descend
  // jamais ferait croire à une jauge en panne.
  const bbInfinie = bonbonneIllimitee(auHub)
  hudBonbonne.textContent = bbInfinie
    ? '∞'
    : `${run.bonbonneLiters.toFixed(2)} / ${capBonbonne()} L`
  // LA BARRE (game/bonbonne.ts) : la réserve en BLOCS, de gauche à droite.
  // Elle MONTE en douceur (un gain se regarde arriver) et PERD d'un coup
  // ce qu'on en verse (le versement est un événement, pas une fuite) : la poursuite ne joue
  // donc qu'à la hausse.
  const bbCible = bbInfinie
    ? 1
    : Math.max(0, Math.min(1, run.bonbonneLiters / capBonbonne()))
  if (bbCible < bbAffiche) bbAffiche = bbCible
  else bbAffiche += (bbCible - bbAffiche) * Math.min(1, dtReal * 5)
  if (Math.abs(bbCible - bbAffiche) < 0.002) bbAffiche = bbCible
  const blocs = blocsBonbonne(bbAffiche * capBonbonne(), capBonbonne())
  const sigBarre = blocs.map((b) => Math.round(b * 50)).join(',')
  if (sigBarre !== bbBarreSig) {
    bbBarreSig = sigBarre
    if (bbBarre.childElementCount !== blocs.length)
      bbBarre.innerHTML = blocs.map(() => '<i><b></b></i>').join('')
    blocs.forEach((b, i) => {
      const plein = bbBarre.children[i].firstElementChild as HTMLElement
      plein.style.width = `${(b * 100).toFixed(0)}%`
      bbBarre.children[i].classList.toggle('plein', b >= 1)
    })
  }
  // le versement est possible : le verre s'ourle de vert pour inviter au geste
  const peutVerser =
    run.bonbonneLiters >= params.litersPerParticle &&
    sim.aliveCount() < volumeDepart() &&
    !input.freezeIntent &&
    !input.gasIntent
  bonbonneEl.classList.toggle('verse-ok', peutVerser)
  // L'INVITE (game/bonbonne.ts) : sous la moitié du volume, la fiole se
  // DÉPLIE en bouton qui nomme le geste et ce qu'il rend ; à l'alerte, elle
  // bat — et la bannière d'alarme, plus bas, porte le même geste. La fiole
  // seule (12 px, dans un coin) ne se faisait pas remarquer : elle battait
  // déjà à la dernière goutte, et personne ne versait (signalé).
  const eDesc = etatDescente()
  bbInvite = inviteBonbonne(eDesc)
  bbGainL = gainVersement(eDesc)
  bonbonneEl.classList.toggle('invite', bbInvite !== 'aucune')
  bonbonneEl.classList.toggle('rappel', bbInvite === 'pressante')
  if (bbInvite !== 'aucune') {
    const g = gesteVerser()
    const sig = `${g}|${bbGainL.toFixed(2)}`
    if (sig !== bbInviteSig) {
      bbInviteSig = sig
      bbInviteEl.innerHTML = `${g ? `<kbd>${g}</kbd>` : ''}<span>VERSER</span><b>+${bbGainL.toFixed(2)} L</b>`
    }
  }
  // PRÉSENTATION : au début du tableau, la fiole se pose et son éclat
  // balaie le verre — le niveau remonte de zéro sous les yeux du joueur
  if (bbPresenteA >= 0 && run.tableauTime - bbPresenteA > 1) {
    bbPresenteA = -1
    bonbonneEl.classList.remove('presente')
  }
  if (hudInstrChip) {
    hudInstrChip.hidden = !!testLevel || auHub || cartesEnJeu().length === 0
    if (hudInstrChip.hidden && instrPanel) instrPanel.hidden = true
  }
  // La vie compte la matière VIVANTE : le corps plus les gouttes marquées
  // encore dans son halo (la règle : n'est perdu que ce qui en SORT — et
  // tout ce qui reste dans le halo revient, le rappel s'en charge).
  // le litrage seul : le compte de particules est une mesure d'atelier, il
  // se lit au survol — l'écran garde ce qui se joue
  hudVolume.innerHTML = `${sim.liters().toFixed(2)} <small>L</small>`
  hudVolume.title = `${sim.aliveCount()} particules`
  gaugeFill.style.width = `${Math.min(100, fraction * 100).toFixed(1)}%`
  // CE QUE LA BONBONNE RENDRAIT, en hachures à la suite du corps : la jauge
  // est l'endroit qu'on regarde quand le volume inquiète — c'est là que la
  // réserve doit se rappeler, pas dans un coin. Visible dès que le geste
  // rendrait quelque chose, invite ou non : on sait toujours ce qu'on a.
  const seg = segmentsJauge(
    sim.playerCount * params.litersPerParticle,
    sim.baseVolume * params.litersPerParticle,
    eDesc.actif ? bbGainL : 0,
  )
  gaugeReserve.style.left = `${(seg.corps * 100).toFixed(1)}%`
  gaugeReserve.style.width = `${(seg.reserve * 100).toFixed(1)}%`
  // Le seuil est un volume ABSOLU : sa position sur la jauge (graduée en % du
  // volume de départ) dépend donc du volume de base de ce tableau.
  const baseLiters = sim.baseVolume * params.litersPerParticle
  const seuilPct =
    baseLiters > 0 ? (params.criticalVolumeLiters / baseLiters) * 100 : 0
  gaugeThreshold.style.left = `${Math.min(100, seuilPct).toFixed(1)}%`

  // Débit de perte lissé : combien coûte l'action en cours, et à quoi
  const nowLiters = sim.liters()
  const simT = run.tableauTime
  if (lossPrevLiters >= 0 && simT > lossPrevT) {
    const inst = (lossPrevLiters - nowLiters) / (simT - lossPrevT)
    lossRate +=
      (Math.max(0, inst) - lossRate) * Math.min(1, (simT - lossPrevT) * 4)
  } else if (simT < lossPrevT) {
    lossRate = 0
  }
  lossPrevLiters = nowLiters
  lossPrevT = simT
  if (lossRate > 0.02 && !sim.dispersed && !tableauDone) {
    const cause = input.gasIntent
      ? 'coût vapeur'
      : input.aimActive
        ? 'éjection'
        : 'surfaces'
    hudPerte.textContent = `−${lossRate.toFixed(2)} L/s · ${cause}`
  } else {
    hudPerte.textContent = ''
  }
  // La rosée : ce que la vapeur a perdu et que les plaques froides rendront
  const roseeL = sim.vaporBank * params.litersPerParticle
  hudRosee.textContent =
    levelHasCold && roseeL >= 0.05
      ? `rosée récupérable aux plaques froides : ${roseeL.toFixed(2)} L`
      : ''

  // ---- LE VERSEMENT AUTOMATIQUE DU HUB ------------------------------
  // Au hub, la jauge basse n'est pas une tension de jeu : c'est une gêne.
  // La réserve s'y renfloue donc toute seule — mais en DEUX TEMPS : le
  // renflouement s'amorce sous 30 % du volume de départ, puis rend une
  // DOSE par repos jusqu'au plein (src/game/bonbonne.ts). Le corps garde
  // ainsi le droit de maigrir, donc sa nervosité, et ne reprend jamais son
  // volume d'un bloc — ce qui divisait sa poussée d'un coup.
  // Placé juste avant le bloc de fin de course, qui est celui qui lève les
  // alertes : à l'image où la bannière se poserait, le corps est renfloué.
  const etatVersement = {
    auHub,
    litres: sim.liters(),
    litresPleins: volumeDepart() * params.litersPerParticle,
    empeche:
      input.paused ||
      input.freezeIntent ||
      input.gasIntent ||
      miseEnBonbonne ||
      sim.dispersed ||
      run.ended ||
      run.exitTimer > 0,
    depuisDernier: run.tableauTime - dernierVersementAuto,
    renflouement: renflouementHub,
  }
  // le drapeau se tient à CHAQUE image, pas seulement quand on verse :
  // c'est lui qui porte l'hystérésis, et il doit se relâcher au plein même
  // si le dernier versement a été empêché
  renflouementHub = renflouementEngage(etatVersement)
  if (doitVerserAuto(etatVersement)) {
    // l'horodatage se pose sur TOUTE tentative, pas seulement sur celle qui
    // réussit : un corps qui n'arrive pas à absorber (creux pleins) renvoie
    // 'rien', et sans cela le versement — et son son de collecte — repartait
    // à chaque image. C'est exactement le crépitement que le repos existe
    // pour empêcher.
    verserBonbonne({
      dose:
        doseVersementAuto(
          sim.liters(),
          volumeDepart() * params.litersPerParticle,
        ) / params.litersPerParticle,
      discret: true,
    })
    dernierVersementAuto = run.tableauTime
  }

  // ---- Fin de course : dernière impulsion, gel, arrêt ----
  // Aucun minimum à ramener : on peut finir un tableau sur un souffle. Sous le
  // seuil, la prochaine impulsion est la dernière ; une fois donnée, le corps
  // se fige avec son élan et l'essai s'achève à l'arrêt.
  // MAIS : quand le SAS BOIT, le volume fond parce qu'il est COLLECTÉ — la
  // fin de course n'a rien à y redire. Tant que l'aspiration avale (et une
  // bonne seconde après), alerte, dernière impulsion et gel se taisent.
  if (sim.swallowed > endgame.sasVu) {
    endgame.sasVu = sim.swallowed
    endgame.sasBoitJusqua = run.tableauTime + 1.2
  }
  const sasBoit = run.tableauTime <= endgame.sasBoitJusqua
  // Dès qu'un peu d'aspiration a eu lieu, le bouton CONTINUER prend le
  // relais : la fin de course funeste (alerte, dernière impulsion, gel)
  // n'a plus voix — un corps qui fond parce qu'il se fait BOIRE n'agonise
  // pas. Sans cela, 1,2 s après la fin de l'aspiration, « playerCount ≤ 8 »
  // déclarait « l'échantillon dérive » sur un corps... collecté.
  endgame.enCollecte = sasBoit || aspireAssez
  if (endgame.enCollecte) endgame.lastCall = false // le sas boit : l'alarme se tait
  // pris par le VIDE, la fin de course se tait aussi : le corps fondait
  // sous l'aspiration, passait la dernière impulsion et se GELAIT — un palet
  // de glace qui résistait au courant au lieu d'y plonger
  if (vide.prise) endgame.lastCall = false
  const alive = !sim.dispersed && !tableauDone && !run.ended
  if (alive && !endgame.spent && !endgame.enCollecte && !vide.prise) {
    // LE SECOURS : au seuil de la dernière impulsion, la bonbonne se verse
    // TOUTE SEULE pour qui a acheté la SOUPAPE au marchand du hub
    // (game/bonbonne.ts, game/marchand.ts) — AVANT que le seuil ne soit constaté,
    // pour que la dernière impulsion ne soit jamais déclarée sur un corps
    // qui avait de quoi tenir. On mourait à sec, la réserve intacte.
    // Le secours n'est PAS muet, au contraire du hub : c'est un événement,
    // et c'est lui qui apprend que la bonbonne existe.
    if (
      doitSecourir(etatDescente()) &&
      (run.tableauTime - dernierSecours < 0 ||
        run.tableauTime - dernierSecours >= REPOS_VERSEMENT_S)
    ) {
      // l'horodatage sur TOUTE tentative, comme au hub : un corps qui
      // n'absorbe pas renvoie 'rien', et le secours repartirait chaque image
      dernierSecours = run.tableauTime
      if (verserBonbonne() === 'ok') {
        bbSecoursL = bbDernierVerseL
        bbSecoursJusqua = run.tableauTime + 3.2
        bbMot(`secours · +${bbSecoursL.toFixed(2)} L`, true, 3200)
        manette.rumble(0.6, 180) // le sauvetage se sent, moins fort que la fin
        const apres = etatDescente()
        bbInvite = inviteBonbonne(apres)
        bbGainL = gainVersement(apres)
      }
    }
    endgame.lastCall = sim.liters() <= params.criticalVolumeLiters
    // se rassembler ne dépense rien : ce maintien-là n'est pas une impulsion,
    // il ne consomme pas la dernière
    const aiming = input.aimActive && !input.paused && !rassembler
    // le relâchement du pointeur conclut l'impulsion en cours
    if (endgame.lastCall && endgame.wasAiming && !aiming) endgame.spent = true
    // plus rien à éjecter : le gel s'impose sans attendre le relâchement
    if (sim.playerCount <= 8) endgame.spent = true
    endgame.wasAiming = aiming
    if (endgame.spent) {
      input.freezeIntent = true // le froid saisit ce qu'il reste, l'élan est gardé
      input.gasIntent = false
      manette.rumble(1, 260) // la dernière impulsion se sent dans les mains
    }
  }
  if (endgame.spent && alive) {
    // Le corps reste figé et dérive. Aucun arrêt ne conclut : le vide ne
    // freine rien, et une paroi peut encore renvoyer le palet vers le sas.
    // C'est le joueur qui décide d'en rester là — le bouton de relance
    // apparaît, sans rien masquer de la trajectoire.
    input.freezeIntent = true
    input.gasIntent = false
  }

  // La relance s'offre dès la dernière impulsion donnée, et ne coupe rien.
  // Son LIBELLÉ dit la vérité du moment : en run, elle conclut (le sursis
  // court, le sas peut encore boire) ; ailleurs, elle rejoue la salle.
  btnRelance.textContent =
    !testLevel && !auHub && !run.ended
      ? 'EN RESTER LÀ — CONCLURE LA SALLE'
      : 'RECOMMENCER LE TABLEAU'
  btnRelance.classList.toggle(
    'visible',
    (endgame.spent || sim.dispersed) &&
      // le CONTINUER offert prime : une seule invite à l'écran
      !(aspireAssez && !sim.dispersed) &&
      // une sortie rattrapée est une victoire : pas de relance, même
      // l'image où elle tombe (tableauDone n'est vrai qu'à la suivante)
      !sortieRattrapee &&
      document.body.classList.contains('playing') &&
      !tableauDone &&
      !run.ended,
  )

  const nearLast =
    alive &&
    !endgame.spent &&
    !endgame.enCollecte &&
    sim.liters() <= params.lastCallLiters
  // une fois le CONTINUER offert, plus aucune bannière funeste : le bouton
  // est l'interface de fin, l'alarme n'a plus rien à dire
  // LE VIDE prime sur toute autre alarme : c'est la seule qui laisse un
  // délai, et c'est maintenant qu'il faut le lire
  const menaceDuVide = alive ? menaceVide(vide) : 0
  // le secours vient-il de servir ? (l'alarme, si elle a encore à dire, prime)
  const secoursDit = alive && run.tableauTime < bbSecoursJusqua
  const inDanger =
    menaceDuVide > 0 ||
    (alive && !aspireAssez && (endgame.spent || endgame.lastCall || nearLast))
  if (menaceDuVide > 0) {
    ecritAlarme(
      vide.prise
        ? '⚠ LE VIDE ASPIRE L’ÉCHANTILLON'
        : `⚠ AU-DESSUS DU VIDE — QUITTEZ LA BRÈCHE (${Math.ceil(VIDE_DELAI * (1 - menaceDuVide))} s)`,
    )
  } else if (inDanger) {
    // LA BONBONNE PEUT RÉPONDRE : l'alarme ne se contente plus de constater,
    // elle PORTE LE GESTE — et se touche. « Réserve basse » parlait du
    // corps alors que « la réserve » est aussi le nom de la bonbonne : avec
    // de quoi verser au dos, on lisait une alarme sans issue.
    const g = gesteVerser()
    const gain = `+${bbGainL.toFixed(2)} L`
    const versable = !input.freezeIntent && !input.gasIntent
    const offre = !versable
      ? 'LA BONBONNE SE VERSE EN LIQUIDE'
      : g === 'TOUCHER'
        ? `TOUCHEZ ICI : VERSER LA BONBONNE <b>${gain}</b>`
        : `${g ? `<kbd>${g}</kbd> ` : ''}VERSER LA BONBONNE <b>${gain}</b>`
    // la dérive gelée porte l'icône peinte de la glace (l'emoji en repli)
    ecritAlarme(
      endgame.spent
        ? `${iconeEtatHTML('solide')} DERNIÈRE IMPULSION DONNÉE — L’ÉCHANTILLON DÉRIVE`
        : bbInvite === 'pressante'
          ? endgame.lastCall
            ? `⚠ DERNIÈRE IMPULSION — ${offre}`
            : `⚠ VOLUME BAS — ${offre}`
          : endgame.lastCall
            ? '⚠ RÉSERVE À SEC — LA PROCHAINE IMPULSION EST LA DERNIÈRE'
            : '⚠ RÉSERVE BASSE — LA DERNIÈRE IMPULSION APPROCHE',
    )
  } else if (secoursDit) {
    ecritAlarme(`✚ BONBONNE DE SECOURS VERSÉE <b>+${bbSecoursL.toFixed(2)} L</b>`)
  }
  const alarmeVisible =
    (inDanger || secoursDit) && document.body.classList.contains('playing') && !input.paused
  hudDanger.classList.toggle('visible', alarmeVisible)
  // la bannière se TOUCHE quand elle offre le versement — et seulement là
  hudDanger.classList.toggle(
    'action',
    alarmeVisible &&
      menaceDuVide <= 0 &&
      inDanger &&
      !endgame.spent &&
      bbInvite === 'pressante' &&
      !input.freezeIntent &&
      !input.gasIntent,
  )
  // le secours vient de servir : la bannière le DIT, en vert, trois secondes
  hudDanger.classList.toggle('secours', alarmeVisible && !inDanger && secoursDit)
  hudDanger.classList.toggle('spent', endgame.spent)
  gaugeFill.classList.toggle(
    'danger',
    (inDanger && endgame.lastCall) ||
      (endgame.spent && !aspireAssez) ||
      sim.dispersed,
  )
  gaugeFill.classList.toggle(
    'warn',
    nearLast && !endgame.lastCall && !sim.dispersed,
  )

  // L'objectif : quand le sas sort de l'écran, une flèche le pointe depuis le
  // bord du cadre, avec la distance restante — on sait toujours où aller.
  const exitSx = vw * 0.5 + (exitMouth.x - camera.x) * camera.zoom
  const exitSy = vh * 0.5 - (exitMouth.y - camera.y) * camera.zoom
  // plus de bandes à éviter : le sas est « à l'écran » dès qu'il est
  // visible, et la flèche se pose sous les coins du haut, au-dessus du
  // cadran et des commandes
  const exitOnScreen =
    exitSx > 30 && exitSx < vw - 30 && exitSy > 30 && exitSy < vh - 30
  const showArrow =
    document.body.classList.contains('playing') &&
    !tableauDone &&
    !sim.dispersed &&
    !monitor.overview &&
    !exitOnScreen
  if (showArrow) {
    const ang = Math.atan2(exitSy - vh * 0.5, exitSx - vw * 0.5)
    const ax = Math.min(vw - 48, Math.max(48, exitSx))
    const ay = Math.min(vh - 96, Math.max(84, exitSy))
    objArrow.style.transform = `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px) translate(-50%, -50%)`
    objArrowGlyph.style.transform = `rotate(${((ang * 180) / Math.PI).toFixed(1)}deg)`
    const dWorld = Math.hypot(
      exitMouth.x - sim.stats.centroidX,
      exitMouth.y - sim.stats.centroidY,
    )
    objDist.textContent = `SAS · ${Math.round(dWorld)} u`
  }
  objArrow.classList.toggle('visible', showArrow)

  // Ligne de visée du dash : du corps au pointeur, avec le coût annoncé —
  // on choisit sa trajectoire en connaissance de cause, le temps attendra.
  if (dash.aiming) {
    const sx = vw * 0.5 + (sim.stats.centroidX - camera.x) * camera.zoom
    const sy = vh * 0.5 - (sim.stats.centroidY - camera.y) * camera.zoom
    const ex = input.aimClientX
    const ey = input.aimClientY
    const len = Math.hypot(ex - sx, ey - sy)
    const ang = Math.atan2(ey - sy, ex - sx)
    dashAimEl.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${((ang * 180) / Math.PI).toFixed(2)}deg)`
    dashAimEl.style.width = `${Math.max(0, len - 14).toFixed(1)}px`
    dashCostEl.style.transform = `translate(${(ex + 18).toFixed(1)}px, ${(ey - 30).toFixed(1)}px)`
    // La puissance suit la distance du doigt AU CORPS (en unités monde) :
    // l'étiquette annonce les deux termes du marché — la poussée et le prix.
    const dMonde = Math.hypot(
      aim.x - sim.stats.centroidX,
      aim.y - sim.stats.centroidY,
    )
    const puissance = Math.min(1, dMonde / Math.max(1, params.gasDashRange))
    // À sec DANS une zone qui impose la vapeur : le sélecteur est verrouillé
    // et la zone ne recharge pas — l'étiquette dit où trouver un dash.
    dashCostEl.textContent =
      sim.dashBudget > 0
        ? `DASH ${Math.round(puissance * 100)} % · ${sim.dashBudget} dash${sim.dashBudget > 1 ? 's' : ''}`
        : zoneActive === 'vapeur'
          ? `À SEC — la zone impose la vapeur, elle ne recharge pas : un surchauffeur`
          : `À SEC — retransformez-vous, ou frôlez un surchauffeur`
  }
  if (tir.aiming) {
    const sx = vw * 0.5 + (sim.stats.centroidX - camera.x) * camera.zoom
    const sy = vh * 0.5 - (sim.stats.centroidY - camera.y) * camera.zoom
    const ex = input.aimClientX
    const ey = input.aimClientY
    const len = Math.hypot(ex - sx, ey - sy)
    const ang = Math.atan2(ey - sy, ex - sx)
    dashAimEl.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${((ang * 180) / Math.PI).toFixed(2)}deg)`
    dashAimEl.style.width = `${Math.max(0, len - 14).toFixed(1)}px`
    dashCostEl.style.transform = `translate(${(ex + 18).toFixed(1)}px, ${(ey - 30).toFixed(1)}px)`
    const dMonde = Math.hypot(aim.x - sim.stats.centroidX, aim.y - sim.stats.centroidY)
    const puissance = Math.min(1, dMonde / Math.max(1, params.gasDashRange))
    const eclat = Math.round(sim.playerCount * params.glaceTir)
    dashCostEl.textContent = `ÉCLAT ${Math.round(puissance * 100)} % · ${eclat} grain${eclat > 1 ? 's' : ''} sur ${sim.playerCount}`
    // la flèche grossit avec la puissance, et s'allume à 100 %
    dashAimEl.style.setProperty('--p', puissance.toFixed(3))
    dashAimEl.classList.toggle('plein', puissance >= 0.999)
  }
  if (!tir.aiming) {
    dashAimEl.style.setProperty('--p', '1')
    dashAimEl.classList.remove('plein')
  }
  dashAimEl.classList.toggle('visible', dash.aiming || tir.aiming)
  dashCostEl.classList.toggle('visible', dash.aiming || tir.aiming)
  let frozenCount = 0
  let gasCount = 0
  for (let i = 0; i < sim.count; i++) {
    if (sim.kind[i] !== KIND_PLAYER) continue
    if (sim.frozen[i] === 1) frozenCount++
    else if (sim.gaseous[i] === 1) gasCount++
  }
  const allFrozen = sim.playerCount > 0 && frozenCount >= sim.playerCount
  const allGas = sim.playerCount > 0 && gasCount >= sim.playerCount
  // L'OREILLE DU SUJET (game/ouie.ts) : le corps est le point d'écoute, et
  // chaque état est une oreille — l'eau voile à peine, la glace assourdit,
  // la vapeur ouvre. Au prorata du corps : une transformation se SENT venir.
  audio.setOuie(
    sim.playerCount > 0 ? frozenCount / sim.playerCount : 0,
    sim.playerCount > 0 ? gasCount / sim.playerCount : 0,
  )
  // Chaudière (règle du 12/08) : l'échauffement n'est qu'un effet visuel —
  // la TRANSFORMATION se déclenche quand 95 % du corps actif baigne dans
  // l'aura. Réarmement quand le corps en ressort (présence sous 50 %) :
  // revenir à l'eau dans l'aura ne déclenche pas de lutte.
  if (sim.chauffeFrac < 0.5) autoGazArme = true
  if (
    autoGazArme &&
    sim.chauffeFrac >= 0.95 &&
    !input.gasIntent &&
    !tableauDone &&
    !sim.dispersed &&
    !input.paused
  ) {
    autoGazArme = false
    if (input.freezeIntent) input.toggleFreeze()
    input.toggleGas() // le même chemin que la touche G : sons et UI suivent
  }

  // ---- Sons : boucles continues et fronts d'état ----
  const audible = !input.paused && !tableauDone && !sim.dispersed
  // LA GLACE CRAQUE DE L'INTÉRIEUR : entièrement gelé, le bloc travaille de
  // loin en loin — on est dedans, on l'entend de dedans (ouie.ts)
  if (audible && allFrozen) {
    craqueGlace.t -= dtReal
    if (craqueGlace.t <= 0) {
      audio.craque()
      craqueGlace.t = 2 + Math.random() * 4
    }
  } else {
    craqueGlace.t = 1 + Math.random() * 2
  }
  // Le souffle continu d'éjection est retiré (la voix elle-même n'existe
  // plus) : l'eau se signale par la goutte qui « ploc » à chaque impulsion.
  audio.setGasLevel(
    audible && gasCount > 0
      ? input.aimActive && input.gasIntent
        ? 1
        : 0.35
      : 0,
  )

  // ---- Bande-son : décor sonore et ponctuations ----
  const enJeu = document.body.classList.contains('playing')
  bande.setScene(enJeu ? 'cuve' : 'accueil')
  bande.setChill(chillNow())
  bande.setZone(zoneActive)
  // Le geste d'impulsion : une bouffée à l'amorce, pas un souffle continu —
  // la boucle procédurale tient déjà la durée.
  // L'éjection d'eau est une goutte qui tombe dans l'eau — et elle GOUTTE :
  // une première au contact, puis une toutes les ~0,17 s tant qu'on maintient,
  // à cadence légèrement irrégulière (l'eau n'est pas un métronome). Trois
  // prises de hauteurs différentes tirées au sort, plus un écart de ±7 % :
  // deux fois le même « bloop » à la même note et l'oreille entend une
  // machine. En vapeur, la visée est silencieuse — le souffle part au dash.
  // pas de « ploc » en glace : un palet n'éjecte rien, il n'a pas à goutter —
  // ni en rassemblement : rien ne sort, rien ne goutte
  const vise =
    audible &&
    input.aimActive &&
    !input.gasIntent &&
    !input.freezeIntent &&
    !rassembler
  if (vise) {
    sfx.dropTimer -= dtReal
    if (!sfx.aiming || sfx.dropTimer <= 0) {
      const prise = 1 + Math.floor(Math.random() * 3)
      bande.bruitage(
        `ejection-${prise}` as Bruitage,
        0.65,
        0.93 + Math.random() * 0.14,
      )
      sfx.dropTimer = 0.12 + Math.random() * 0.1
    }
  }
  sfx.aiming = vise
  // L'éponge boit en silence : son bruit de succion agaçait plus qu'il
  // n'informait — la jauge et le feutre qui se remplit suffisent à le dire.
  // La coupelle, elle, doit se faire entendre : sans son, on ne savait pas
  // que de l'eau y partait (essai du 24/10). Son TRAIT atteint s'entend
  // aussi : c'est l'instant où la porte s'ouvre, souvent hors du cadre.
  for (let i = 0; i < sim.coupelles.length; i++) {
    const k = sim.coupelles[i]
    if (k.pleine && sfx.coupellesPleines[i] !== true && audible)
      audio.vanne(panDepuis(sim.stats.centroidX, k.x))
  }
  sfx.coupellesPleines = sim.coupelles.map((k) => k.pleine)
  // LA GORGÉE : la coupelle qui boit s'entend, plus bas que le sas — on
  // sait que l'eau part même quand l'outre est hors du cadre
  if (sim.coupelleBues > sfx.coupelleBues && audible) audio.gorgee(sim.coupelleBues - sfx.coupelleBues)
  sfx.coupelleBues = sim.coupelleBues
  if (endgame.lastCall && !sfx.lastCall)
    bande.ponctuation('sting-derniere-impulsion', 0.8)
  sfx.lastCall = endgame.lastCall
  if (endgame.spent && !sfx.spent) bande.ponctuation('fin-de-course', 0.85)
  sfx.spent = endgame.spent
  const drainOn = params.exitRadius > 0 && params.exitPull > 0
  const mouthDist = Math.hypot(
    sim.stats.centroidX - exitMouth.x,
    sim.stats.centroidY - exitMouth.y,
  )
  // l'aspiration s'entend DU CÔTÉ du sas, depuis le corps
  audio.setDrainPan(panDepuis(sim.stats.centroidX, exitMouth.x))
  audio.setDrainLevel(
    audible && drainOn
      ? Math.max(0, 1 - mouthDist / Math.max(1, params.exitRadius))
      : 0,
  )
  if (sim.swallowed > sfx.swallowed)
    audio.pulseSwallow(sim.swallowed - sfx.swallowed)
  sfx.swallowed = sim.swallowed
  if (allFrozen && !sfx.allFrozen) {
    audio.freezeOn()
    bande.bruitage('gel', 0.7)
  } else if (!allFrozen && sfx.allFrozen) {
    audio.freezeOff()
    bande.bruitage('goutte-rosee', 0.6) // le dégel retombe en gouttes
  }
  sfx.allFrozen = allFrozen
  if (allGas && !sfx.allGas) {
    audio.vaporizeOn()
    bande.bruitage('vaporisation', 0.7)
  } else if (!allGas && sfx.allGas) {
    audio.vaporizeOff()
    bande.bruitage('condensation', 0.7)
  }
  sfx.allGas = allGas
  // une sortie RATTRAPÉE (CONTINUER offert, dispersion née de l'emprise du
  // sas) est une victoire : ni son de dispersion, ni fin d'expédition
  // consignée — sinon la run continuait avec un record de fin publié
  if (sim.dispersed && !sfx.dispersed && !endgame.rattrapee) {
    audio.disperse()
    if (!testLevel && !auHub) {
      // fin de l'échantillon ET de l'expédition : les registres consignent
      // tout — mais pas au hub, où la dispersion recompose simplement
      // l'échantillon : elle ne clôt aucun essai, ne grave rien
      records.noteDispersion(level.code, run.tableauTime)
      // même l'échec grave sa mémoire : le Sujet apprend de ses dispersions
      gagneMemoireRun(2)
      records.noteExpedition(levelIndex, run.livreTotal, run.runTime)
      if (levelIndex > 0 || run.livreTotal >= 0.01) {
        pushExpeditionRecord(
          levelIndex,
          run.livreTotal,
          run.runTime,
          records.operator(),
        ).then((b) => {
          if (b) {
            sharedBoard = b
            renderRegistres()
          }
        })
      }
      renderRegistres()
    }
  }
  sfx.dispersed = sim.dispersed
  if (sim.iceImpact > 60) {
    audio.iceImpact(sim.iceImpact)
    // le choc porte : plus il est franc, plus l'échantillon sonne fort et sec
    const force = Math.min(1, sim.iceImpact / 700)
    bande.bruitage('impact-glace', 0.25 + 0.55 * force, 0.9 + 0.25 * force)
  }
  sim.iceImpact = 0

  document.body.classList.toggle('dispersed', sim.dispersed)
  majVitesse()

  // Relevé vivant de l'accueil : le litrage, posé au bord de l'échantillon
  if (!document.body.classList.contains('playing')) {
    homeVolume.textContent = `${sim.liters().toFixed(2)} L`
    placeReleveAccueil()
    if (accueilPerime || performance.now() - accueilLu > 1000) majAccueil()
  }

  // ---- LA RUN SE CONCLUT D'ELLE-MÊME ------------------------------------
  // Deux façons de perdre le corps : il se DÉFAIT (dispersed), ou sa RÉSERVE
  // est à SEC (endgame.spent — la dernière impulsion a été donnée, il se
  // fige et dérive). Le second cas était sans issue : rien ne concluait, le
  // palet dérivait indéfiniment. Il conclut maintenant, après un sursis
  // pendant lequel le sas peut encore le boire.
  {
    const horsRun =
      !!testLevel || auHub || run.ended || tableauDone || endgame.rattrapee
    const perdu = !horsRun && (sim.dispersed || endgame.spent)
    // Le sas qui AVALE suspend le sursis (la salle peut encore se conclure)
    // — mais la simple PROXIMITÉ du sas ne suffit pas : un palet gelé qui
    // stationne dans le rayon d'aspiration sans jamais être bu gelait la run
    // pour de bon (enCollecte restait vrai à jamais). Seule une gorgée
    // récente compte, et si elle s'arrête, le compte repart ENTIER.
    const sasAvale = run.tableauTime <= endgame.sasBoitJusqua
    const enSursis = perdu && !sasAvale
    if (enSursis && !perduAvant) {
      dispersionDelai = sim.dispersed ? DELAI_DISPERSION : SURSIS_EPUISE
    }
    perduAvant = enSursis
    if (!enSursis) dispersionDelai = 0
    else if (!input.paused) {
      dispersionDelai -= dtReal
      if (dispersionDelai <= 0) afficheDispersion()
    }
  }

  // Plus d'écran de fin : ni dispersion, ni fin de course. Ce qui reste de
  // l'échantillon dérive à l'écran, et le bouton de relance attend en bas
  // sans rien recouvrir. Seuls la victoire et le bilan d'expédition ouvrent
  // encore un tampon. (Recalculé, pas tableauDone : si la victoire tombe dans
  // cette image, le tampon SAS ATTEINT ne doit pas être effacé aussitôt.)
  if (run.exitTimer <= 0 && !run.ended && ecranDispersion === 'aucun') {
    overlay.classList.remove('visible')
  }
  return true
}

// LA PANNE D'UNE IMAGE, SIGNALÉE : la console (avec la pile), une bannière
// à l'écran — le joueur sait ce qui vient d'arriver et quoi transmettre —,
// et le dernier incident gardé au poste pour le rapport. Avant la garde, le
// symptôme était un écran figé sans un mot : la chaîne de
// requestAnimationFrame cassée par l'exception, l'interface HTML toujours
// vivante par-dessus (la carte, la fiche de la salle), la cuve immobile.
const CLE_DERNIERE_PANNE = 'sujet21-derniere-panne'
const panneBoucleEl = document.getElementById('panne-boucle') as HTMLDivElement
let panneBoucleTimer = 0
function signalePanneImage(p: PanneImage): void {
  console.error(`[boucle] une image a levé une exception — ${p.message}\n${p.pile}`)
  panneBoucleEl.textContent =
    `⚠ AVARIE DE LA BOUCLE — ${p.message}\n` +
    'Le jeu continue. Le détail est dans la console du navigateur (F12) — c’est lui qu’il faut transmettre.'
  panneBoucleEl.hidden = false
  clearTimeout(panneBoucleTimer)
  panneBoucleTimer = window.setTimeout(() => {
    panneBoucleEl.hidden = true
  }, 20000)
  try {
    localStorage.setItem(
      CLE_DERNIERE_PANNE,
      JSON.stringify({
        date: new Date().toISOString(),
        message: p.message,
        pile: p.pile.slice(0, 4000),
        tableau: level.code,
        auHub,
      }),
    )
  } catch {
    // stockage refusé : la console a déjà tout
  }
}
const image = creeGardeImage(corpsImage, signalePanneImage)
// L'ENVELOPPE : la seule à réarmer la chaîne, image réussie ou non.
function frame(now: number): void {
  image(now)
  requestAnimationFrame(frame)
}

requestAnimationFrame(frame)
