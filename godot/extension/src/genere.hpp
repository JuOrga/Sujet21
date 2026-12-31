// FICHIER GÉNÉRÉ par godot/pont/traduit.cjs depuis src/ — ne pas modifier.
// Relancer : node godot/pont/traduit.cjs
#pragma once
#include "js.hpp"
namespace jeu {
using namespace js;
struct Partie;
struct MainSecond;
struct MainEtats;
struct FluidSim;
struct SpatialGrid;
struct Sponge;
struct Gestes;
struct FiltreBoites;
struct O_ObstacleBox;
struct O_StructureDef;
struct O_centreDe;
struct O_versMonde;
struct O_versLocal;
struct O_Kernels;
struct O_famille;
struct O_CHAUDIERE;
struct O_finsChaudiere;
struct O_SURCHAUFFEUR;
struct O_finsSurchauffeur;
struct O_CONDUITE;
struct O_Coupe;
struct O_ArcFixe;
struct O_coqueUnpack;
struct O_piecesParBoite;
struct O_PuitsDef;
struct O_ZoneDef;
struct O_CondensatPose;
struct O_Bounds;
struct O_LevierDef;
struct O_Effet;
struct O_InstrumentDef;
struct O_SourceCanal;
struct O_porteCharniere;
struct O_Point;
struct O_points;
struct O_points2;
struct O_CibleDef;
struct O_normaleMiroir;
struct O_iceNormal;
struct O_normale;
struct O_formesParSalle;
struct O_formeOutline;
struct O_LevelDef;
struct O_SimParams;
struct O_GesteDef;
struct O_EtatVide;
struct O_EtatRecepteurs;
struct O_TraceResultat;
struct O_champCoupelle;
struct O_CoupelleDef;
struct O_PorteDef;
struct O_ChasseDef;
struct O_LaserDef;
struct O_RailDef;
struct O_miroir;
struct O_ImpulsionDef;
struct O_EclatPose;
struct O_exit;
struct O_CoupelleSim;
struct O_conduits;
struct O_PlayerStats;
struct O_SpongeDef;
struct O_FormeContact;
struct O_pts;
struct O_pts2;
struct O_rass;
struct O_queue;
struct O_front;
struct O_touchesMires;
struct O_Accel;
struct O_prises;
struct O_Courant;
struct O_bras;
struct O_part;
struct O_crampon;
struct O_dash;
struct O_abri;
struct O_precip;
struct O_ancre;
struct O_vers;
struct O_rang;
struct O_rang2;
struct O_rang3;
struct O_rang4;
struct O_rang5;
struct O_ecart;
struct O_c;
struct O_Enveloppe;
struct O_out;
struct O_G;
struct O_statsTrace;
struct O_cotesOuverts;
struct O_demiInterieur;
struct O_r;
struct O_arcRayons;
struct O_TraceMonde;
struct O_CorpsLecture;
struct O_EtatCorpsAuSas;
struct O_portePolygone;
struct O_sait;
struct O_Commandes;
struct O_o;
struct O_eau;
struct O_defs;
struct O_b;
struct O_pointDeRassemblement;
struct O_mires;
struct O_totalMomentum;
struct O_partLaissee;
struct O_paroi;
struct O_spawn;
struct O_WorldLabel;
struct O_DecalDef;
struct O_MireDef;
struct O_fiole;
struct O_PlotMeta;
struct O_bancMemoires;
struct O_PupitreDef;
struct O_marchand;
struct O_AncreMeta;
struct O_orbeEveil;
struct O_LumiereDef;
struct O_CouperetDef;
struct O_PaletDef;
struct O_RafalesDef;
struct O_OrbitesDef;
struct O_CiblesDef;
struct O_picto;
struct O_phrase;
struct O_RythmeCouperet;
struct O_ReglesPalet;
struct O_ReglesRafales;
struct O_ReglesOrbites;
struct O_ReglesCibles;
struct O_maison;
struct O_arrivee;
struct O_depart;
struct O_anneaux;
struct O_cible;
struct O_depart2;
static const Str s_0("libre");
static const Str s_1("");
static const Str s_2("glace");
static const Str s_3("vapeur");
static const Str s_4("eau");
static const Str s_5("coque");
static const Str s_6("capsule");
static const Str s_7("retient");
static const Str s_8("ouvre");
static const Str s_9("reveil");
static const Str s_10("relache");
static const Str s_11("rappelle");
static const Str s_12(":");
static const Str s_13(";");
static const Str s_14("primeGlace");
static const Str s_15("glaceTir");
static const Str s_16("glaceTirVitesse");
static const Str s_17("dashs");
static const Str s_18("rosee");
static const Str s_19("sasPortee");
static const Str s_20("reabsorption");
static const Str s_21("peageVapeur");
static const Str s_22("rebondGlace");
static const Str s_23("priseEponge");
static const Str s_24("seuilDispersion");
static const Str s_25("bascule");
static const Str s_26("perteVapeur");
static const Str s_27("perteGrille");
static const Str s_28("priseSasGlace");
static const Str s_29("glisseGlace");
static const Str s_30("vitesseJet");
static const Str s_31("debitJet");
static const Str s_32("visee");
static const Str s_33("froid");
static const Str s_34("appuie");
static const Str s_35("part");
static const Str s_36("passe");
static const Str s_37("miroir");
static const Str s_38("fissure2");
static const Str s_39("charge");
static const Str s_40("dash");
static const Str s_41("fissure");
static const Str s_42("eclat");
static const Str s_43("souffle");
static const Str s_44("virage");
static const Str s_45("lacet");
static const Str s_46("filament");
static const Str s_47("crampon");
static const Str s_48("boulet");
static const Str s_49("grappin");
static const Str s_50("ancrage");
static const Str s_51("cale");
static const Str s_52("detente");
static const Str s_53("courant");
static const Str s_54("mue");
static const Str s_55("precipitation");
static const Str s_56("aspiration");
static const Str s_57("longue");
static const Str s_58("compacte");
static const Str s_59("courte");
static const Str s_60("dome");
static const Str s_61("vanne");
static const Str s_62("arceau");
static const Str s_63("|");
static const Str s_64("mult");
static const Str s_65("ouverte");
static const Str s_66("efface");
static const Str s_67("et");
static const Str s_68("ouex");
static const Str s_69("nor");
static const Str s_70("maintien");
static const Str s_71("memoire");
static const Str s_72("tor");
static const Str s_73("eventail");
static const Str s_74(",");
static const Str s_75("-");
static const Str s_76("/");
static const Str s_77("echantillon-secours");
static const Str s_78("Échantillon de secours");
static const Str s_79("Un échantillon de plus en réserve : une dispersion pardonnée.");
static const Str s_80("🧪");
static const Str s_81("vies");
static const Str s_82("gaine-isolante");
static const Str s_83("Gaine isolante");
static const Str s_84("Le refroidissement du vaisseau mord un tiers plus lentement.");
static const Str s_85("🧊");
static const Str s_86("buse-calibree");
static const Str s_87("Buse calibrée");
static const Str s_88("Un dash de plus dans la réserve de chaque tableau.");
static const Str s_89("💨");
static const Str s_90("aimant-rosee");
static const Str s_91("Aimant à rosée");
static const Str s_92("La rosée recondensée rend nettement plus de volume.");
static const Str s_93("🫧");
static const Str s_94("chambre-froide");
static const Str s_95("Chambre froide");
static const Str s_96("La prime de glace vaut moitié plus au sas.");
static const Str s_97("⚗️");
static const Str s_98("peau-tendue");
static const Str s_99("Peau tendue");
static const Str s_100("Les gouttes éjectées redeviennent réabsorbables deux fois plus tôt.");
static const Str s_101("🩹");
static const Str s_102("vanne-de-secours");
static const Str s_103("Vanne de secours");
static const Str s_104("Le corps tient plus bas : le seuil de dispersion descend d’un cinquième.");
static const Str s_105("🚨");
static const Str s_106("plastron");
static const Str s_107("Plastron");
static const Str s_108("L’éponge a moins de prise : elle boit un quart moins vite.");
static const Str s_109("🛡️");
static const Str s_110("tuyere");
static const Str s_111("Tuyère");
static const Str s_112("Le jet part 20 % plus vite : la même eau pousse plus fort, chaque traversée coûte moins de volume.");
static const Str s_113("🚀");
static const Str s_114("surpresseur");
static const Str s_115("Surpresseur");
static const Str s_116("Le jet débite 40 % de gouttes en plus : on démarre et l’on freine d’un coup — mais l’on se vide aussi plus vite.");
static const Str s_117("🔩");
static const Str s_118("detendeur");
static const Str s_119("Détendeur");
static const Str s_120("Se vaporiser coûte 40 % de moins : le péage en gouttes s’allège.");
static const Str s_121("🫁");
static const Str s_122("patins-de-givre");
static const Str s_123("Patins de givre");
static const Str s_124("Le palet de glace rebondit presque sans s’amortir.");
static const Str s_125("⛸️");
static const Str s_126("lentille-de-visee");
static const Str s_127("Lentille de visée");
static const Str s_128("La visée du dash ralentit le temps deux fois plus : on choisit sa ligne.");
static const Str s_129("🔭");
static const Str s_130("gueule-ouverte");
static const Str s_131("Gueule ouverte");
static const Str s_132("Le sas aspire de moitié plus loin : les traînardes rentrent seules.");
static const Str s_133("🌀");
static const Str s_134("filtre-a-condensat");
static const Str s_135("Filtre à condensat");
static const Str s_136("Un quart de condensat en plus sur tout ce qui passe le sas.");
static const Str s_137("💧");
static const Str s_138("condensat");
static const Str s_139("ballast");
static const Str s_140("Ballast");
static const Str s_141("La bonbonne emporte trois litres de plus.");
static const Str s_142("⚖️");
static const Str s_143("bonbonne");
static const Str s_144("bascule-rapide");
static const Str s_145("Bascule rapide");
static const Str s_146("Se figer ou se vaporiser prend 40 % de temps en moins.");
static const Str s_147("⏱️");
static const Str s_148("chambre-etanche");
static const Str s_149("Chambre étanche");
static const Str s_150("Le nuage s’évapore beaucoup moins vite quand il ne fait rien.");
static const Str s_151("🧯");
static const Str s_152("tamis-fin");
static const Str s_153("Tamis fin");
static const Str s_154("Traverser une maille d’évent ne coûte presque plus de vapeur.");
static const Str s_155("🕸️");
static const Str s_156("semelles-polies");
static const Str s_157("Semelles polies");
static const Str s_158("L’hydrophile ne retient presque plus le palet : la glace garde sa ligne.");
static const Str s_159("🛷");
static const Str s_160("eclateur");
static const Str s_161("Éclateur");
static const Str s_162("En glace, le geste du dash tire un éclat : viser ralentit le temps, relâcher détache un dixième du corps vers le doigt.");
static const Str s_163("🧨");
static const Str s_164("croc-du-sas");
static const Str s_165("Croc du sas");
static const Str s_166("Le sas happe la glace : un palet ne file plus devant la bouche.");
static const Str s_167("🪝");
static const Str s_168("sur-regime");
static const Str s_169("Sur-régime");
static const Str s_170("Deux dashs de plus par tableau — la bonbonne emporte deux litres de moins.");
static const Str s_171("🔥");
static const Str s_172("ration-de-survie");
static const Str s_173("Ration de survie");
static const Str s_174("Un échantillon de secours de plus — la ration se paie : un cinquième du condensat.");
static const Str s_175("🥫");
static const Str s_176("oeilleres");
static const Str s_177("Œillères");
static const Str s_178("La visée du dash ralentit deux fois plus le temps — mais le sas aspire 30 % moins loin.");
static const Str s_179("👁️");
static const Str s_180("carnet-du-semblable");
static const Str s_181("Carnet du Semblable");
static const Str s_182("Une carte de plus à chaque tirage de fin de salle.");
static const Str s_183("📓");
static const Str s_184("cartes");
static const Str s_185("Échantillons de secours");
static const Str s_186("corps");
static const Str s_187("add");
static const Str s_188(" échantillon");
static const Str s_189("s");
static const Str s_190(" de secours de plus : ");
static const Str s_191("des dispersions pardonnées");
static const Str s_192("une dispersion pardonnée");
static const Str s_193(".");
static const Str s_194("Seuil de dispersion");
static const Str s_195("Le corps tient plus bas : le seuil de dispersion baisse de ");
static const Str s_196(" %.");
static const Str s_197("Le corps lâche plus tôt : le seuil de dispersion monte de ");
static const Str s_198("Délai de réabsorption");
static const Str s_199("Les gouttes éjectées redeviennent réabsorbables ");
static const Str s_200("× plus tôt.");
static const Str s_201("Les gouttes éjectées traînent ");
static const Str s_202("× plus longtemps avant de revenir.");
static const Str s_203("Prise de l’éponge");
static const Str s_204("L’éponge a moins de prise : elle boit ");
static const Str s_205(" % moins vite.");
static const Str s_206("L’éponge mord : elle boit ");
static const Str s_207(" % plus vite.");
static const Str s_208("Vitesse du jet");
static const Str s_209("Le jet part ");
static const Str s_210(" % plus vite : la même eau pousse plus fort.");
static const Str s_211(" % moins vite : chaque goutte pousse moins.");
static const Str s_212("Débit du jet");
static const Str s_213("Le jet débite ");
static const Str s_214(" % de gouttes en plus : on accélère plus vite, on se vide aussi plus vite.");
static const Str s_215(" % de gouttes en moins : la poussée s’alanguit.");
static const Str s_216("Réserve de dashs");
static const Str s_217("etats");
static const Str s_218(" dash");
static const Str s_219(" de plus dans la réserve de chaque tableau.");
static const Str s_220(" de moins dans la réserve de chaque tableau.");
static const Str s_221("Péage de vaporisation");
static const Str s_222("Se vaporiser coûte ");
static const Str s_223(" % de gouttes en moins.");
static const Str s_224(" % de gouttes en plus.");
static const Str s_225("Vitesse de bascule d’état");
static const Str s_226("Se figer ou se vaporiser prend ");
static const Str s_227(" % de temps en moins.");
static const Str s_228(" % de temps en plus.");
static const Str s_229("Évaporation du nuage");
static const Str s_230("Le nuage s’évapore ");
static const Str s_231(" % moins vite au repos.");
static const Str s_232(" % plus vite au repos.");
static const Str s_233("Perte dans les mailles");
static const Str s_234("Traverser une maille coûte ");
static const Str s_235(" % de vapeur en moins.");
static const Str s_236(" % de vapeur en plus.");
static const Str s_237("Rebond du palet");
static const Str s_238("Le palet de glace rebondit ");
static const Str s_239(" % plus vif.");
static const Str s_240(" % plus mou.");
static const Str s_241("Glisse du palet");
static const Str s_242("L’hydrophile retient ");
static const Str s_243(" % moins le palet : la glace garde sa ligne.");
static const Str s_244(" % plus le palet.");
static const Str s_245("Dilatation de la visée");
static const Str s_246("La visée du dash ralentit le temps ");
static const Str s_247("× plus : on choisit sa ligne.");
static const Str s_248("La visée du dash ralentit ");
static const Str s_249(" % moins le temps : il faut décider vite.");
static const Str s_250("Refroidissement de la coque");
static const Str s_251("Le froid du vaisseau mord ");
static const Str s_252("Rendement de la rosée");
static const Str s_253("La rosée recondensée rend ");
static const Str s_254(" points de rendement en plus.");
static const Str s_255("Tir de glace");
static const Str s_256("En glace, viser ralentit le temps et relâcher détache un éclat de ");
static const Str s_257(" % du corps.");
static const Str s_258("Vitesse de l’éclat");
static const Str s_259("L’éclat de glace part ");
static const Str s_260("Portée du sas");
static const Str s_261("collecte");
static const Str s_262("Le sas aspire ");
static const Str s_263(" % plus loin : les traînardes rentrent seules.");
static const Str s_264(" % moins loin : il faut aller lui porter l’eau.");
static const Str s_265("Prise du sas sur la glace");
static const Str s_266("Le sas happe la glace ");
static const Str s_267(" % plus fort : un palet ne file plus devant la bouche.");
static const Str s_268("Le sas n’a que ");
static const Str s_269(" % de prise en moins sur la glace : le palet passe tout droit.");
static const Str s_270("Prime de glace");
static const Str s_271("La prime de glace vaut ");
static const Str s_272(" % de plus au sas.");
static const Str s_273(" % de moins au sas.");
static const Str s_274("Rendement en condensat");
static const Str s_275(" % de condensat en plus sur tout ce qui passe le sas.");
static const Str s_276(" % de condensat en moins sur tout ce qui passe le sas.");
static const Str s_277("Contenance de la bonbonne");
static const Str s_278("La bonbonne emporte ");
static const Str s_279(" litre");
static const Str s_280(" de plus.");
static const Str s_281(" de moins.");
static const Str s_282("Cartes au tirage");
static const Str s_283("protocole");
static const Str s_284(" carte");
static const Str s_285(" de plus à chaque tirage de fin de salle.");
static const Str s_286("fuite-lente");
static const Str s_287("Fuite lente");
static const Str s_288("Une part de vous s’échappe en continu : le corps lâche plus tôt.");
static const Str s_289("residu-collant");
static const Str s_290("Résidu collant");
static const Str s_291("Vous avez pris quelque chose de gras : les éponges vous tiennent mieux.");
static const Str s_292("gaine-fendue");
static const Str s_293("Gaine fendue");
static const Str s_294("Le froid du vaisseau vous atteint plus vite.");
static const Str s_295("❄️");
static const Str s_296("buse-encrassee");
static const Str s_297("Buse encrassée");
static const Str s_298("Un dash de moins dans la réserve de chaque tableau.");
static const Str s_299("🕳️");
static const Str s_300("bonbonne-percee");
static const Str s_301("Bonbonne percée");
static const Str s_302("La réserve tient deux litres de moins.");
static const Str s_303("🫙");
static const Str s_304("fuite-prioritaire");
static const Str s_305("Classé fuite prioritaire");
static const Str s_306("Le vaisseau vous suit à la trace : la visée se dérègle.");
static const Str s_307("📡");
static const Str s_308("vapeur-eventee");
static const Str s_309("Vapeur éventée");
static const Str s_310("Votre gaz se dissipe nettement plus vite.");
static const Str s_311("Dash d’eau");
static const Str s_312("pousse");
static const Str s_313("Filament");
static const Str s_314("devant");
static const Str s_315("Part laissée");
static const Str s_316("Le miroir");
static const Str s_317("Fissure");
static const Str s_318("Crampon");
static const Str s_319("Éclat");
static const Str s_320("Virage");
static const Str s_321("Souffle");
static const Str s_322("Aspiration");
struct O_ObstacleBox : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  double material = nul;
  double angle = nul;
  double aura = nul;
  double skin = nul;
  double forme = nul;
  double p0 = nul;
  double p1 = nul;
  double p2 = nul;
  double sens = nul;
  Str style{};
  P<O_Coupe> coupe{};
  double bouts = nul;
  P<Arr<P<Arr<double>>>> pieces{};
  double numero = nul;
  Str sorte{};
  double n = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); v.champ("material", material); v.champ("angle", angle); v.champ("aura", aura); v.champ("skin", skin); v.champ("forme", forme); v.champ("p0", p0); v.champ("p1", p1); v.champ("p2", p2); v.champ("sens", sens); v.champ("style", style); v.champ("coupe", coupe); v.champ("bouts", bouts); v.champ("pieces", pieces); v.champ("numero", numero); v.champ("sorte", sorte); v.champ("n", n); }
};

struct O_StructureDef : Rc {
  double type = nul;
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  double ep = nul;
  double chanfrein = nul;
  double angle = nul;
  double axe = nul;
  double bouchon = nul;
  double material = nul;
  double skin = nul;
  double ouvertures = nul;
  double porte = nul;
  bool raccord = true;
  template <class V> void visite(V &v) { v.champ("type", type); v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); v.champ("ep", ep); v.champ("chanfrein", chanfrein); v.champ("angle", angle); v.champ("axe", axe); v.champ("bouchon", bouchon); v.champ("material", material); v.champ("skin", skin); v.champ("ouvertures", ouvertures); v.champ("porte", porte); v.champ("raccord", raccord); }
};

struct O_centreDe : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_versMonde : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_versLocal : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_Kernels : Rc {
  double h = nul;
  double h2 = nul;
  double poly6Coeff = nul;
  double spikyGradCoeff = nul;
  Fn<double(double)> w{};
  template <class V> void visite(V &v) { v.champ("h", h); v.champ("h2", h2); v.champ("poly6Coeff", poly6Coeff); v.champ("spikyGradCoeff", spikyGradCoeff); }
};

struct O_famille : Rc {
  double forme = nul;
  Fn<P<Arr<P<Arr<double>>>>(double, double, double)> pieces{};
  template <class V> void visite(V &v) { v.champ("forme", forme); }
};

struct O_CHAUDIERE : Rc {
  double corps = nul;
  double motif = nul;
  double bout = nul;
  double boutDemiH = nul;
  double finCorps = nul;
  P<Arr<double>> capot{};
  P<Arr<double>> chanfrein{};
  P<Arr<double>> boitier{};
  P<Arr<double>> cable{};
  P<Arr<double>> plaque{};
  double capotCourt = nul;
  double capotCourtImg = nul;
  P<Arr<double>> capotCourtCapot{};
  P<Arr<double>> capotCourtChanfrein{};
  double seuilCompacte = nul;
  double compacteMin = nul;
  double jointDemi = nul;
  double brideJoint = nul;
  double pas = nul;
  template <class V> void visite(V &v) { v.champ("corps", corps); v.champ("motif", motif); v.champ("bout", bout); v.champ("boutDemiH", boutDemiH); v.champ("finCorps", finCorps); v.champ("capot", capot); v.champ("chanfrein", chanfrein); v.champ("boitier", boitier); v.champ("cable", cable); v.champ("plaque", plaque); v.champ("capotCourt", capotCourt); v.champ("capotCourtImg", capotCourtImg); v.champ("capotCourtCapot", capotCourtCapot); v.champ("capotCourtChanfrein", capotCourtChanfrein); v.champ("seuilCompacte", seuilCompacte); v.champ("compacteMin", compacteMin); v.champ("jointDemi", jointDemi); v.champ("brideJoint", brideJoint); v.champ("pas", pas); }
};

struct O_finsChaudiere : Rc {
  double neg = nul;
  double pos = nul;
  template <class V> void visite(V &v) { v.champ("neg", neg); v.champ("pos", pos); }
};

struct O_SURCHAUFFEUR : Rc {
  double corps = nul;
  double motif = nul;
  double verre = nul;
  double bout = nul;
  double finCorps = nul;
  P<Arr<double>> couvercle{};
  P<Arr<double>> tambourA{};
  P<Arr<double>> tambourB{};
  P<Arr<double>> tambourC{};
  P<Arr<double>> bride{};
  P<Arr<double>> plaque{};
  double voyantX = nul;
  double voyantY = nul;
  double seuilDome = nul;
  double rayonDome = nul;
  double rayonVerre = nul;
  template <class V> void visite(V &v) { v.champ("corps", corps); v.champ("motif", motif); v.champ("verre", verre); v.champ("bout", bout); v.champ("finCorps", finCorps); v.champ("couvercle", couvercle); v.champ("tambourA", tambourA); v.champ("tambourB", tambourB); v.champ("tambourC", tambourC); v.champ("bride", bride); v.champ("plaque", plaque); v.champ("voyantX", voyantX); v.champ("voyantY", voyantY); v.champ("seuilDome", seuilDome); v.champ("rayonDome", rayonDome); v.champ("rayonVerre", rayonVerre); }
};

struct O_finsSurchauffeur : Rc {
  double neg = nul;
  double pos = nul;
  template <class V> void visite(V &v) { v.champ("neg", neg); v.champ("pos", pos); }
};

struct O_CONDUITE : Rc {
  double tuyau = nul;
  double bandeCorps = nul;
  double motif = nul;
  double bout = nul;
  double boutDemiH = nul;
  double finCorps = nul;
  double brideDe = nul;
  double brideA = nul;
  double brideBoutDe = nul;
  double brideBoutA = nul;
  double brideBoutDemi = nul;
  double embout = nul;
  double tuyauTraversee = nul;
  double seuilVanne = nul;
  double vanneImgL = nul;
  double vanneImgH = nul;
  double jointDemi = nul;
  double jointHaut = nul;
  double jointBas = nul;
  double brideJoint = nul;
  double pas = nul;
  template <class V> void visite(V &v) { v.champ("tuyau", tuyau); v.champ("bandeCorps", bandeCorps); v.champ("motif", motif); v.champ("bout", bout); v.champ("boutDemiH", boutDemiH); v.champ("finCorps", finCorps); v.champ("brideDe", brideDe); v.champ("brideA", brideA); v.champ("brideBoutDe", brideBoutDe); v.champ("brideBoutA", brideBoutA); v.champ("brideBoutDemi", brideBoutDemi); v.champ("embout", embout); v.champ("tuyauTraversee", tuyauTraversee); v.champ("seuilVanne", seuilVanne); v.champ("vanneImgL", vanneImgL); v.champ("vanneImgH", vanneImgH); v.champ("jointDemi", jointDemi); v.champ("jointHaut", jointHaut); v.champ("jointBas", jointBas); v.champ("brideJoint", brideJoint); v.champ("pas", pas); }
};

struct O_Coupe : Rc {
  double x = nul;
  double y = nul;
  double nx = nul;
  double ny = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("nx", nx); v.champ("ny", ny); }
};

struct O_ArcFixe : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  double p0 = nul;
  double p1 = nul;
  double p2 = nul;
  double rm = nul;
  double ht = nul;
  double ouverture = nul;
  double bout = nul;
  double cu = nul;
  double sx = nul;
  double sy = nul;
  double cosO = nul;
  double sinO = nul;
  double phi = nul;
  double cosPhi = nul;
  double sinPhi = nul;
  double creux = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); v.champ("p0", p0); v.champ("p1", p1); v.champ("p2", p2); v.champ("rm", rm); v.champ("ht", ht); v.champ("ouverture", ouverture); v.champ("bout", bout); v.champ("cu", cu); v.champ("sx", sx); v.champ("sy", sy); v.champ("cosO", cosO); v.champ("sinO", sinO); v.champ("phi", phi); v.champ("cosPhi", cosPhi); v.champ("sinPhi", sinPhi); v.champ("creux", creux); }
};

struct O_coqueUnpack : Rc {
  double cotes = nul;
  double chanfrein = nul;
  double ep = nul;
  double porte = nul;
  template <class V> void visite(V &v) { v.champ("cotes", cotes); v.champ("chanfrein", chanfrein); v.champ("ep", ep); v.champ("porte", porte); }
};

struct O_piecesParBoite : Rc {
  Fn<P<Arr<P<Arr<double>>>>(double, double, double)> f{};
  double L = nul;
  double T = nul;
  double bouts = nul;
  P<Arr<P<Arr<double>>>> pieces{};
  template <class V> void visite(V &v) { v.champ("L", L); v.champ("T", T); v.champ("bouts", bouts); v.champ("pieces", pieces); }
};

struct O_PuitsDef : Rc {
  double x = nul;
  double y = nul;
  double force = nul;
  double rayon = nul;
  double portee = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("force", force); v.champ("rayon", rayon); v.champ("portee", portee); }
};

struct O_ZoneDef : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  Str force{};
  Str label{};
  Str cine{};
  Str sequence{};
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); v.champ("force", force); v.champ("label", label); v.champ("cine", cine); v.champ("sequence", sequence); }
};

struct O_CondensatPose : Rc {
  double x = nul;
  double y = nul;
  double cl = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("cl", cl); }
};

struct O_Bounds : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); }
};

struct O_LevierDef : Rc {
  Str id{};
  Str nom{};
  Str famille{};
  Str mode{};
  double min = nul;
  double max = nul;
  double pas = nul;
  double bon = nul;
  P<Arr<Str>> etats{};
  Fn<Str(double)> phrase{};
  template <class V> void visite(V &v) { v.champ("id", id); v.champ("nom", nom); v.champ("famille", famille); v.champ("mode", mode); v.champ("min", min); v.champ("max", max); v.champ("pas", pas); v.champ("bon", bon); v.champ("etats", etats); }
};

struct O_Effet : Rc {
  Str levier{};
  double valeur = nul;
  template <class V> void visite(V &v) { v.champ("levier", levier); v.champ("valeur", valeur); }
};

struct O_InstrumentDef : Rc {
  Str id{};
  Str nom{};
  Str desc{};
  Str icone{};
  P<Arr<P<O_Effet>>> effets{};
  bool perso = false;
  bool contrepartie = false;
  template <class V> void visite(V &v) { v.champ("id", id); v.champ("nom", nom); v.champ("desc", desc); v.champ("icone", icone); v.champ("effets", effets); v.champ("perso", perso); v.champ("contrepartie", contrepartie); }
};

struct O_SourceCanal : Rc {
  double canal = nul;
  bool active = false;
  template <class V> void visite(V &v) { v.champ("canal", canal); v.champ("active", active); }
};

struct O_porteCharniere : Rc {
  double x = nul;
  double y = nul;
  double a0 = nul;
  double a1 = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("a0", a0); v.champ("a1", a1); }
};

struct O_Point : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_points : Rc {
  double x = nul;
  double y = nul;
  bool eau = false;
  bool plasma = false;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("eau", eau); v.champ("plasma", plasma); }
};

struct O_points2 : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_CibleDef : Rc {
  double x = nul;
  double y = nul;
  double r = nul;
  Str mode{};
  double canal = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("r", r); v.champ("mode", mode); v.champ("canal", canal); }
};

struct O_normaleMiroir : Rc {
  double nx = nul;
  double ny = nul;
  template <class V> void visite(V &v) { v.champ("nx", nx); v.champ("ny", ny); }
};

struct O_iceNormal : Rc {
  double nx = nul;
  double ny = nul;
  template <class V> void visite(V &v) { v.champ("nx", nx); v.champ("ny", ny); }
};

struct O_normale : Rc {
  double nx = nul;
  double ny = nul;
  template <class V> void visite(V &v) { v.champ("nx", nx); v.champ("ny", ny); }
};

struct O_formesParSalle : Rc {
  Str cle{};
  P<Arr<P<O_ObstacleBox>>> formes{};
  template <class V> void visite(V &v) { v.champ("cle", cle); v.champ("formes", formes); }
};

struct O_formeOutline : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_LevelDef : Rc {
  Str name{};
  Str code{};
  Str journal{};
  Str figure{};
  P<O_Bounds> bounds{};
  P<O_spawn> spawn{};
  P<O_exit> exit{};
  P<Arr<P<O_ObstacleBox>>> boxes{};
  P<Arr<P<O_SpongeDef>>> sponges{};
  P<Arr<P<O_WorldLabel>>> labels{};
  P<Arr<P<O_DecalDef>>> decals{};
  P<Arr<P<O_ZoneDef>>> zones{};
  P<Arr<P<O_LaserDef>>> lasers{};
  P<Arr<P<O_CibleDef>>> cibles{};
  P<Arr<P<O_PorteDef>>> portes{};
  P<Arr<P<O_ChasseDef>>> chasses{};
  P<Arr<P<O_PuitsDef>>> puits{};
  P<Arr<P<O_MireDef>>> mires{};
  P<Arr<P<O_CoupelleDef>>> coupelles{};
  P<Arr<P<O_RailDef>>> rails{};
  P<Arr<P<O_ObstacleBox>>> caches{};
  P<Arr<P<O_CondensatPose>>> condensats{};
  P<O_fiole> fiole{};
  P<Arr<P<O_PlotMeta>>> plots{};
  P<O_bancMemoires> bancMemoires{};
  P<Arr<P<O_PupitreDef>>> pupitres{};
  P<O_marchand> marchand{};
  P<Arr<P<O_StructureDef>>> structures{};
  Str coque{};
  Str raccords{};
  P<Arr<P<O_AncreMeta>>> ancres{};
  P<Arr<P<O_EclatPose>>> eclats{};
  P<O_orbeEveil> orbeEveil{};
  P<Arr<P<O_LumiereDef>>> lumieres{};
  double ambiante = nul;
  double brume = nul;
  Str plafond{};
  double par = nul;
  double dashBudget = nul;
  P<O_SimParams> reglages{};
  Str etats{};
  P<Arr<Str>> exige{};
  P<Arr<Str>> cartes{};
  Str biome{};
  P<O_CouperetDef> minijeu{};
  Str ambiance{};
  Str raccourciVers{};
  Str cineAvant{};
  Str cineApres{};
  Str sequence{};
  template <class V> void visite(V &v) { v.champ("name", name); v.champ("code", code); v.champ("journal", journal); v.champ("figure", figure); v.champ("bounds", bounds); v.champ("spawn", spawn); v.champ("exit", exit); v.champ("boxes", boxes); v.champ("sponges", sponges); v.champ("labels", labels); v.champ("decals", decals); v.champ("zones", zones); v.champ("lasers", lasers); v.champ("cibles", cibles); v.champ("portes", portes); v.champ("chasses", chasses); v.champ("puits", puits); v.champ("mires", mires); v.champ("coupelles", coupelles); v.champ("rails", rails); v.champ("caches", caches); v.champ("condensats", condensats); v.champ("fiole", fiole); v.champ("plots", plots); v.champ("bancMemoires", bancMemoires); v.champ("pupitres", pupitres); v.champ("marchand", marchand); v.champ("structures", structures); v.champ("coque", coque); v.champ("raccords", raccords); v.champ("ancres", ancres); v.champ("eclats", eclats); v.champ("orbeEveil", orbeEveil); v.champ("lumieres", lumieres); v.champ("ambiante", ambiante); v.champ("brume", brume); v.champ("plafond", plafond); v.champ("par", par); v.champ("dashBudget", dashBudget); v.champ("reglages", reglages); v.champ("etats", etats); v.champ("exige", exige); v.champ("cartes", cartes); v.champ("biome", biome); v.champ("minijeu", minijeu); v.champ("ambiance", ambiance); v.champ("raccourciVers", raccourciVers); v.champ("cineAvant", cineAvant); v.champ("cineApres", cineApres); v.champ("sequence", sequence); }
};

struct O_SimParams : Rc {
  double dt = nul;
  double solverIterations = nul;
  double kernelRadius = nul;
  double particleSpacing = nul;
  double epsilonLambda = nul;
  double sCorrK = nul;
  double sCorrN = nul;
  double sCorrDq = nul;
  double xsphC = nul;
  double maxDeltaPFactor = nul;
  double maxSpeed = nul;
  double ejectRate = nul;
  double ejectSpeed = nul;
  double ejectEntrain = nul;
  double recoilLocality = nul;
  double reabsorbCooldown = nul;
  double regroupAccel = nul;
  double regroupDamp = nul;
  double vortexEnabled = nul;
  double vortexRadius = nul;
  double vortexPull = nul;
  double vortexSwirl = nul;
  double vortexDrag = nul;
  double vortexDuration = nul;
  double vortexWindDown = nul;
  double coldBand = nul;
  double freezeTime = nul;
  double freezeSelfTime = nul;
  double thawTime = nul;
  double iceRestitution = nul;
  double heatBand = nul;
  double boilTime = nul;
  double heatThawTime = nul;
  double heatLossRate = nul;
  double vaporizeTime = nul;
  double condenseTime = nul;
  double gasDashSpeed = nul;
  double gasDashRange = nul;
  double gasAimSlow = nul;
  double gasDashBudget = nul;
  double gasDashExhaust = nul;
  double gasDashExhaustSpeed = nul;
  double vaporTollFrac = nul;
  double gasExpand = nul;
  double gasTurb = nul;
  double gasDrag = nul;
  double gasIdleLossRate = nul;
  double grilleGasLoss = nul;
  double recondRate = nul;
  double recondFraction = nul;
  double gasLinkFactor = nul;
  double condenseRegroup = nul;
  double gasLinkDecay = nul;
  double dispersalGrace = nul;
  double chillDuration = nul;
  double chillColdGrowth = nul;
  double chillHeatFade = nul;
  double frostSluggish = nul;
  double heatAgitation = nul;
  double laserMirrorSmooth = nul;
  double laserRefractIndex = nul;
  double plasmaRailRadius = nul;
  double plasmaConvoy = nul;
  double plasmaConfin = nul;
  double plasmaSortie = nul;
  double exitRadius = nul;
  double exitPull = nul;
  double exitSwirl = nul;
  double exitIceGrip = nul;
  double hydroBand = nul;
  double hydrophilePull = nul;
  double hydrophileFriction = nul;
  double hydrophobeRepel = nul;
  double hydrophobeRestitution = nul;
  double hydrophobeIceRestitution = nul;
  double hydrophobeIceKick = nul;
  double hydrophileIceDrag = nul;
  double iceSlideDrag = nul;
  double glaceTir = nul;
  double glaceTirVitesse = nul;
  double hydroGasWeight = nul;
  double hydroGasReach = nul;
  double spongeDrag = nul;
  double spongeAbsorbTime = nul;
  double wallSplashDamp = nul;
  double wallSplashBand = nul;
  double surfaceBite = nul;
  double litersPerParticle = nul;
  double criticalVolumeLiters = nul;
  double lastCallLiters = nul;
  double iceCollectBonus = nul;
  double componentEvery = nul;
  double linkRadiusFactor = nul;
  double cameraFraction = nul;
  double cameraSmoothing = nul;
  double cameraMinZoom = nul;
  double cameraMaxZoom = nul;
  double timeWarp = nul;
  double fieldThreshold = nul;
  double fieldSoftness = nul;
  double particleRenderRadius = nul;
  double speedColorScale = nul;
  double renderDownsample = nul;
  template <class V> void visite(V &v) { v.champ("dt", dt); v.champ("solverIterations", solverIterations); v.champ("kernelRadius", kernelRadius); v.champ("particleSpacing", particleSpacing); v.champ("epsilonLambda", epsilonLambda); v.champ("sCorrK", sCorrK); v.champ("sCorrN", sCorrN); v.champ("sCorrDq", sCorrDq); v.champ("xsphC", xsphC); v.champ("maxDeltaPFactor", maxDeltaPFactor); v.champ("maxSpeed", maxSpeed); v.champ("ejectRate", ejectRate); v.champ("ejectSpeed", ejectSpeed); v.champ("ejectEntrain", ejectEntrain); v.champ("recoilLocality", recoilLocality); v.champ("reabsorbCooldown", reabsorbCooldown); v.champ("regroupAccel", regroupAccel); v.champ("regroupDamp", regroupDamp); v.champ("vortexEnabled", vortexEnabled); v.champ("vortexRadius", vortexRadius); v.champ("vortexPull", vortexPull); v.champ("vortexSwirl", vortexSwirl); v.champ("vortexDrag", vortexDrag); v.champ("vortexDuration", vortexDuration); v.champ("vortexWindDown", vortexWindDown); v.champ("coldBand", coldBand); v.champ("freezeTime", freezeTime); v.champ("freezeSelfTime", freezeSelfTime); v.champ("thawTime", thawTime); v.champ("iceRestitution", iceRestitution); v.champ("heatBand", heatBand); v.champ("boilTime", boilTime); v.champ("heatThawTime", heatThawTime); v.champ("heatLossRate", heatLossRate); v.champ("vaporizeTime", vaporizeTime); v.champ("condenseTime", condenseTime); v.champ("gasDashSpeed", gasDashSpeed); v.champ("gasDashRange", gasDashRange); v.champ("gasAimSlow", gasAimSlow); v.champ("gasDashBudget", gasDashBudget); v.champ("gasDashExhaust", gasDashExhaust); v.champ("gasDashExhaustSpeed", gasDashExhaustSpeed); v.champ("vaporTollFrac", vaporTollFrac); v.champ("gasExpand", gasExpand); v.champ("gasTurb", gasTurb); v.champ("gasDrag", gasDrag); v.champ("gasIdleLossRate", gasIdleLossRate); v.champ("grilleGasLoss", grilleGasLoss); v.champ("recondRate", recondRate); v.champ("recondFraction", recondFraction); v.champ("gasLinkFactor", gasLinkFactor); v.champ("condenseRegroup", condenseRegroup); v.champ("gasLinkDecay", gasLinkDecay); v.champ("dispersalGrace", dispersalGrace); v.champ("chillDuration", chillDuration); v.champ("chillColdGrowth", chillColdGrowth); v.champ("chillHeatFade", chillHeatFade); v.champ("frostSluggish", frostSluggish); v.champ("heatAgitation", heatAgitation); v.champ("laserMirrorSmooth", laserMirrorSmooth); v.champ("laserRefractIndex", laserRefractIndex); v.champ("plasmaRailRadius", plasmaRailRadius); v.champ("plasmaConvoy", plasmaConvoy); v.champ("plasmaConfin", plasmaConfin); v.champ("plasmaSortie", plasmaSortie); v.champ("exitRadius", exitRadius); v.champ("exitPull", exitPull); v.champ("exitSwirl", exitSwirl); v.champ("exitIceGrip", exitIceGrip); v.champ("hydroBand", hydroBand); v.champ("hydrophilePull", hydrophilePull); v.champ("hydrophileFriction", hydrophileFriction); v.champ("hydrophobeRepel", hydrophobeRepel); v.champ("hydrophobeRestitution", hydrophobeRestitution); v.champ("hydrophobeIceRestitution", hydrophobeIceRestitution); v.champ("hydrophobeIceKick", hydrophobeIceKick); v.champ("hydrophileIceDrag", hydrophileIceDrag); v.champ("iceSlideDrag", iceSlideDrag); v.champ("glaceTir", glaceTir); v.champ("glaceTirVitesse", glaceTirVitesse); v.champ("hydroGasWeight", hydroGasWeight); v.champ("hydroGasReach", hydroGasReach); v.champ("spongeDrag", spongeDrag); v.champ("spongeAbsorbTime", spongeAbsorbTime); v.champ("wallSplashDamp", wallSplashDamp); v.champ("wallSplashBand", wallSplashBand); v.champ("surfaceBite", surfaceBite); v.champ("litersPerParticle", litersPerParticle); v.champ("criticalVolumeLiters", criticalVolumeLiters); v.champ("lastCallLiters", lastCallLiters); v.champ("iceCollectBonus", iceCollectBonus); v.champ("componentEvery", componentEvery); v.champ("linkRadiusFactor", linkRadiusFactor); v.champ("cameraFraction", cameraFraction); v.champ("cameraSmoothing", cameraSmoothing); v.champ("cameraMinZoom", cameraMinZoom); v.champ("cameraMaxZoom", cameraMaxZoom); v.champ("timeWarp", timeWarp); v.champ("fieldThreshold", fieldThreshold); v.champ("fieldSoftness", fieldSoftness); v.champ("particleRenderRadius", particleRenderRadius); v.champ("speedColorScale", speedColorScale); v.champ("renderDownsample", renderDownsample); }
};

struct O_GesteDef : Rc {
  Str id{};
  Str nom{};
  Str etat{};
  bool tenu = false;
  Str stick{};
  template <class V> void visite(V &v) { v.champ("id", id); v.champ("nom", nom); v.champ("etat", etat); v.champ("tenu", tenu); v.champ("stick", stick); }
};

struct O_EtatVide : Rc {
  double expo = nul;
  bool dessus = false;
  bool prise = false;
  double depuis_ = nul;
  double oeilX = nul;
  double oeilY = nul;
  template <class V> void visite(V &v) { v.champ("expo", expo); v.champ("dessus", dessus); v.champ("prise", prise); v.champ("depuis", depuis_); v.champ("oeilX", oeilX); v.champ("oeilY", oeilY); }
};

struct O_EtatRecepteurs : Rc {
  P<Arr<bool>> vues{};
  P<Arr<double>> dernierPhoton{};
  P<Arr<bool>> scellees{};
  P<Arr<bool>> basculees{};
  P<Arr<bool>> memorisees{};
  template <class V> void visite(V &v) { v.champ("vues", vues); v.champ("dernierPhoton", dernierPhoton); v.champ("scellees", scellees); v.champ("basculees", basculees); v.champ("memorisees", memorisees); }
};

struct O_TraceResultat : Rc {
  double rebondsGlace = nul;
  P<Arr<P<O_points>>> points{};
  P<Arr<double>> touchees{};
  P<Arr<double>> railsSuivis{};
  template <class V> void visite(V &v) { v.champ("rebondsGlace", rebondsGlace); v.champ("points", points); v.champ("touchees", touchees); v.champ("railsSuivis", railsSuivis); }
};

struct O_champCoupelle : Rc {
  double portee = nul;
  double courant = nul;
  template <class V> void visite(V &v) { v.champ("portee", portee); v.champ("courant", courant); }
};

struct O_CoupelleDef : Rc {
  double x = nul;
  double y = nul;
  double r = nul;
  double seuil = nul;
  double canal = nul;
  double aspiration = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("r", r); v.champ("seuil", seuil); v.champ("canal", canal); v.champ("aspiration", aspiration); }
};

struct O_PorteDef : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  double canal = nul;
  Str regle{};
  Str repos{};
  Str materialisation{};
  double sens = nul;
  double pivot = nul;
  bool horaire = false;
  double allure = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); v.champ("canal", canal); v.champ("regle", regle); v.champ("repos", repos); v.champ("materialisation", materialisation); v.champ("sens", sens); v.champ("pivot", pivot); v.champ("horaire", horaire); v.champ("allure", allure); }
};

struct O_ChasseDef : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  double angle = nul;
  double allure = nul;
  double canal = nul;
  Str regle{};
  double duree = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); v.champ("angle", angle); v.champ("allure", allure); v.champ("canal", canal); v.champ("regle", regle); v.champ("duree", duree); }
};

struct O_LaserDef : Rc {
  double x = nul;
  double y = nul;
  double angle = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("angle", angle); }
};

struct O_RailDef : Rc {
  P<Arr<P<O_points2>>> points{};
  bool conduit = false;
  template <class V> void visite(V &v) { v.champ("points", points); v.champ("conduit", conduit); }
};

struct O_miroir : Rc {
  double dx = nul;
  double dy = nul;
  template <class V> void visite(V &v) { v.champ("dx", dx); v.champ("dy", dy); }
};

struct O_ImpulsionDef : Rc {
  double angle = nul;
  double vitesse = nul;
  template <class V> void visite(V &v) { v.champ("angle", angle); v.champ("vitesse", vitesse); }
};

struct O_EclatPose : Rc {
  double x = nul;
  double y = nul;
  double memoire = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("memoire", memoire); }
};

struct O_exit : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); }
};

struct O_CoupelleSim : Rc {
  double x = nul;
  double y = nul;
  double r = nul;
  double capacite = nul;
  double portee = nul;
  double courant = nul;
  double debit = nul;
  double bu = nul;
  bool pleine = false;
  double reserve = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("r", r); v.champ("capacite", capacite); v.champ("portee", portee); v.champ("courant", courant); v.champ("debit", debit); v.champ("bu", bu); v.champ("pleine", pleine); v.champ("reserve", reserve); }
};

struct O_conduits : Rc {
  P<Arr<P<O_points2>>> pts{};
  double rayon = nul;
  bool raccourci = false;
  double rail = nul;
  bool actif = false;
  template <class V> void visite(V &v) { v.champ("pts", pts); v.champ("rayon", rayon); v.champ("raccourci", raccourci); v.champ("rail", rail); v.champ("actif", actif); }
};

struct O_PlayerStats : Rc {
  double count = nul;
  double centroidX = nul;
  double centroidY = nul;
  double velX = nul;
  double velY = nul;
  double rmsRadius = nul;
  template <class V> void visite(V &v) { v.champ("count", count); v.champ("centroidX", centroidX); v.champ("centroidY", centroidY); v.champ("velX", velX); v.champ("velY", velY); v.champ("rmsRadius", rmsRadius); }
};

struct O_SpongeDef : Rc {
  double minX = nul;
  double minY = nul;
  double cols = nul;
  double rows = nul;
  double cellSize = nul;
  double capacityPerCell = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("cols", cols); v.champ("rows", rows); v.champ("cellSize", cellSize); v.champ("capacityPerCell", capacityPerCell); }
};

struct O_FormeContact : Rc {
  double dist = nul;
  double nx = nul;
  double ny = nul;
  template <class V> void visite(V &v) { v.champ("dist", dist); v.champ("nx", nx); v.champ("ny", ny); }
};

struct O_pts : Rc {
  double x = nul;
  double y = nul;
  double d2 = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("d2", d2); }
};

struct O_pts2 : Rc {
  double x = nul;
  double y = nul;
  double d2 = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("d2", d2); }
};

struct O_rass : Rc {
  bool actif = false;
  bool vu = false;
  double resteX = nul;
  double resteY = nul;
  double uX = nul;
  double uY = nul;
  template <class V> void visite(V &v) { v.champ("actif", actif); v.champ("vu", vu); v.champ("resteX", resteX); v.champ("resteY", resteY); v.champ("uX", uX); v.champ("uY", uY); }
};

struct O_queue : Rc {
  double i = nul;
  double d = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("d", d); }
};

struct O_front : Rc {
  double i = nul;
  double s = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("s", s); }
};

struct O_touchesMires : Rc {
  double mire = nul;
  double taille = nul;
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("mire", mire); v.champ("taille", taille); v.champ("x", x); v.champ("y", y); }
};

struct O_Accel : Rc {
  double ax = nul;
  double ay = nul;
  template <class V> void visite(V &v) { v.champ("ax", ax); v.champ("ay", ay); }
};

struct O_prises : Rc {
  double i = nul;
  double d2 = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("d2", d2); }
};

struct O_Courant : Rc {
  double x = nul;
  double y = nul;
  double dx = nul;
  double dy = nul;
  double long_ = nul;
  double large = nul;
  double reste = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("dx", dx); v.champ("dy", dy); v.champ("long", long_); v.champ("large", large); v.champ("reste", reste); }
};

struct O_bras : Rc {
  bool actif = false;
  double L = nul;
  double dx = nul;
  double dy = nul;
  double n = nul;
  bool accroche = false;
  double ax = nul;
  double ay = nul;
  bool servi = false;
  template <class V> void visite(V &v) { v.champ("actif", actif); v.champ("L", L); v.champ("dx", dx); v.champ("dy", dy); v.champ("n", n); v.champ("accroche", accroche); v.champ("ax", ax); v.champ("ay", ay); v.champ("servi", servi); }
};

struct O_part : Rc {
  bool posee = false;
  double x = nul;
  double y = nul;
  double n = nul;
  double rappel_ = nul;
  template <class V> void visite(V &v) { v.champ("posee", posee); v.champ("x", x); v.champ("y", y); v.champ("n", n); v.champ("rappel", rappel_); }
};

struct O_crampon : Rc {
  bool pris = false;
  double vitesse = nul;
  double repos = nul;
  template <class V> void visite(V &v) { v.champ("pris", pris); v.champ("vitesse", vitesse); v.champ("repos", repos); }
};

struct O_dash : Rc {
  double t = nul;
  bool vire = false;
  template <class V> void visite(V &v) { v.champ("t", t); v.champ("vire", vire); }
};

struct O_abri : Rc {
  Str sorte{};
  double vx = nul;
  double vy = nul;
  double jet = nul;
  double age = nul;
  template <class V> void visite(V &v) { v.champ("sorte", sorte); v.champ("vx", vx); v.champ("vy", vy); v.champ("jet", jet); v.champ("age", age); }
};

struct O_precip : Rc {
  double t = nul;
  double x = nul;
  double y = nul;
  double vx = nul;
  double vy = nul;
  template <class V> void visite(V &v) { v.champ("t", t); v.champ("x", x); v.champ("y", y); v.champ("vx", vx); v.champ("vy", vy); }
};

struct O_ancre : Rc {
  bool actif = false;
  bool vu = false;
  double x = nul;
  double y = nul;
  double vx = nul;
  double vy = nul;
  bool refuse = false;
  template <class V> void visite(V &v) { v.champ("actif", actif); v.champ("vu", vu); v.champ("x", x); v.champ("y", y); v.champ("vx", vx); v.champ("vy", vy); v.champ("refuse", refuse); }
};

struct O_vers : Rc {
  double dx = nul;
  double dy = nul;
  double d = nul;
  template <class V> void visite(V &v) { v.champ("dx", dx); v.champ("dy", dy); v.champ("d", d); }
};

struct O_rang : Rc {
  double i = nul;
  double d = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("d", d); }
};

struct O_rang2 : Rc {
  double i = nul;
  double d = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("d", d); }
};

struct O_rang3 : Rc {
  double i = nul;
  double d = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("d", d); }
};

struct O_rang4 : Rc {
  double i = nul;
  double d = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("d", d); }
};

struct O_rang5 : Rc {
  double i = nul;
  double d = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("d", d); }
};

struct O_ecart : Rc {
  double i = nul;
  double e = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("e", e); }
};

struct O_c : Rc {
  double i = nul;
  double d = nul;
  template <class V> void visite(V &v) { v.champ("i", i); v.champ("d", d); }
};

struct O_Enveloppe : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); }
};

struct O_out : Rc {
  double tIn = nul;
  double tOut = nul;
  template <class V> void visite(V &v) { v.champ("tIn", tIn); v.champ("tOut", tOut); }
};

struct O_G : Rc {
  double dashPart = nul;
  double dashVitesse = nul;
  double dashEventail = nul;
  double bouletDuree = nul;
  double brasPart = nul;
  double brasLong = nul;
  double brasVitesse = nul;
  double brasRetour = nul;
  double grappinPart = nul;
  double grappinVitesse = nul;
  double partPart = nul;
  double rappelVitesse = nul;
  double rappelDuree = nul;
  double fissurePart = nul;
  double fissureVitesse = nul;
  double cramponPrise = nul;
  double eclatPart = nul;
  double fenetreDash = nul;
  double virageMin = nul;
  double lacetTaux = nul;
  double soufflePart = nul;
  double souffleVitesse = nul;
  double soufflePousse = nul;
  double soufflePortee = nul;
  double courantLong = nul;
  double courantLarge = nul;
  double courantDuree = nul;
  double courantAllure = nul;
  double aspirePortee = nul;
  double aspireVitesse = nul;
  double aspirePeage = nul;
  double chargeGouttes = nul;
  double muePart = nul;
  double coqueEpaisseur = nul;
  double coqueChoc = nul;
  double capsuleGaz = nul;
  double capsuleJet = nul;
  double precipPortee = nul;
  double precipDuree = nul;
  template <class V> void visite(V &v) { v.champ("dashPart", dashPart); v.champ("dashVitesse", dashVitesse); v.champ("dashEventail", dashEventail); v.champ("bouletDuree", bouletDuree); v.champ("brasPart", brasPart); v.champ("brasLong", brasLong); v.champ("brasVitesse", brasVitesse); v.champ("brasRetour", brasRetour); v.champ("grappinPart", grappinPart); v.champ("grappinVitesse", grappinVitesse); v.champ("partPart", partPart); v.champ("rappelVitesse", rappelVitesse); v.champ("rappelDuree", rappelDuree); v.champ("fissurePart", fissurePart); v.champ("fissureVitesse", fissureVitesse); v.champ("cramponPrise", cramponPrise); v.champ("eclatPart", eclatPart); v.champ("fenetreDash", fenetreDash); v.champ("virageMin", virageMin); v.champ("lacetTaux", lacetTaux); v.champ("soufflePart", soufflePart); v.champ("souffleVitesse", souffleVitesse); v.champ("soufflePousse", soufflePousse); v.champ("soufflePortee", soufflePortee); v.champ("courantLong", courantLong); v.champ("courantLarge", courantLarge); v.champ("courantDuree", courantDuree); v.champ("courantAllure", courantAllure); v.champ("aspirePortee", aspirePortee); v.champ("aspireVitesse", aspireVitesse); v.champ("aspirePeage", aspirePeage); v.champ("chargeGouttes", chargeGouttes); v.champ("muePart", muePart); v.champ("coqueEpaisseur", coqueEpaisseur); v.champ("coqueChoc", coqueChoc); v.champ("capsuleGaz", capsuleGaz); v.champ("capsuleJet", capsuleJet); v.champ("precipPortee", precipPortee); v.champ("precipDuree", precipDuree); }
};

struct O_statsTrace : Rc {
  double pas = nul;
  double testsBoites = nul;
  template <class V> void visite(V &v) { v.champ("pas", pas); v.champ("testsBoites", testsBoites); }
};

struct O_cotesOuverts : Rc {
  double cotes = nul;
  double porte = nul;
  template <class V> void visite(V &v) { v.champ("cotes", cotes); v.champ("porte", porte); }
};

struct O_demiInterieur : Rc {
  double hx = nul;
  double hy = nul;
  template <class V> void visite(V &v) { v.champ("hx", hx); v.champ("hy", hy); }
};

struct O_r : Rc {
  double cotes = nul;
  double chanfrein = nul;
  double ep = nul;
  double porte = nul;
  template <class V> void visite(V &v) { v.champ("cotes", cotes); v.champ("chanfrein", chanfrein); v.champ("ep", ep); v.champ("porte", porte); }
};

struct O_arcRayons : Rc {
  double rm = nul;
  double ht = nul;
  double ouverture = nul;
  double taper = nul;
  double bout = nul;
  double cu = nul;
  double sx = nul;
  double sy = nul;
  template <class V> void visite(V &v) { v.champ("rm", rm); v.champ("ht", ht); v.champ("ouverture", ouverture); v.champ("taper", taper); v.champ("bout", bout); v.champ("cu", cu); v.champ("sx", sx); v.champ("sy", sy); }
};

struct O_TraceMonde : Rc {
  P<O_Bounds> bounds{};
  P<Arr<P<O_ObstacleBox>>> boxes{};
  P<Arr<P<O_ObstacleBox>>> portesFermees{};
  P<Arr<P<O_CibleDef>>> cibles{};
  Fn<P<O_iceNormal>(double, double)> iceNormal{};
  P<O_eau> eau{};
  double indice = nul;
  Fn<bool(double, double)> vapeur{};
  P<Arr<P<O_RailDef>>> rails{};
  double railRadius = nul;
  Fn<double(double, double)> milieu{};
  P<O_miroir> miroir{};
  template <class V> void visite(V &v) { v.champ("bounds", bounds); v.champ("boxes", boxes); v.champ("portesFermees", portesFermees); v.champ("cibles", cibles); v.champ("eau", eau); v.champ("indice", indice); v.champ("rails", rails); v.champ("railRadius", railRadius); v.champ("miroir", miroir); }
};

struct O_CorpsLecture : Rc {
  double count = nul;
  P<TA<uint8_t>> kind{};
  P<TA<float>> posX{};
  P<TA<float>> posY{};
  template <class V> void visite(V &v) { v.champ("count", count); v.champ("kind", kind); v.champ("posX", posX); v.champ("posY", posY); }
};

struct O_EtatCorpsAuSas : Rc {
  double swallowed = nul;
  double playerCount = nul;
  bool empriseRecente = false;
  bool videPris = false;
  template <class V> void visite(V &v) { v.champ("swallowed", swallowed); v.champ("playerCount", playerCount); v.champ("empriseRecente", empriseRecente); v.champ("videPris", videPris); }
};

struct O_portePolygone : Rc {
  P<Arr<P<O_Point>>> contour{};
  P<Arr<P<O_Point>>> front{};
  template <class V> void visite(V &v) { v.champ("contour", contour); v.champ("front", front); }
};

struct O_sait : Rc {
  bool coque = false;
  bool capsule = false;
  bool abrite = false;
  template <class V> void visite(V &v) { v.champ("coque", coque); v.champ("capsule", capsule); v.champ("abrite", abrite); }
};

struct O_Commandes : Rc {
  double viseX = nul;
  double viseY = nul;
  bool appuie = false;
  bool annule = false;
  bool centre = false;
  Str demande{};
  bool glaceTenue = false;
  double secondAppuis = nul;
  bool secondBas = false;
  double secondX = nul;
  double secondY = nul;
  template <class V> void visite(V &v) { v.champ("viseX", viseX); v.champ("viseY", viseY); v.champ("appuie", appuie); v.champ("annule", annule); v.champ("centre", centre); v.champ("demande", demande); v.champ("glaceTenue", glaceTenue); v.champ("secondAppuis", secondAppuis); v.champ("secondBas", secondBas); v.champ("secondX", secondX); v.champ("secondY", secondY); }
};

struct O_o : Rc {
  double appuis = nul;
  bool bas = false;
  P<O_GesteDef> geste{};
  bool partEtReveil = false;
  double t = nul;
  template <class V> void visite(V &v) { v.champ("appuis", appuis); v.champ("bas", bas); v.champ("geste", geste); v.champ("partEtReveil", partEtReveil); v.champ("t", t); }
};

struct O_eau : Rc {
  Fn<bool(double, double)> dedans{};
  Fn<P<O_normale>(double, double)> normale{};
  template <class V> void visite(V &v) {  }
};

struct O_defs : Rc {
  double x = nul;
  double y = nul;
  double r = nul;
  double capacite = nul;
  double portee = nul;
  double courant = nul;
  double debit = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("r", r); v.champ("capacite", capacite); v.champ("portee", portee); v.champ("courant", courant); v.champ("debit", debit); }
};

struct O_b : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); }
};

struct O_pointDeRassemblement : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_mires : Rc {
  double x = nul;
  double y = nul;
  double r = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("r", r); }
};

struct O_totalMomentum : Rc {
  double px = nul;
  double py = nul;
  template <class V> void visite(V &v) { v.champ("px", px); v.champ("py", py); }
};

struct O_partLaissee : Rc {
  double x = nul;
  double y = nul;
  double rayon = nul;
  bool rappel_ = false;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("rayon", rayon); v.champ("rappel", rappel_); }
};

struct O_paroi : Rc {
  double nx = nul;
  double ny = nul;
  template <class V> void visite(V &v) { v.champ("nx", nx); v.champ("ny", ny); }
};

struct O_spawn : Rc {
  double x = nul;
  double y = nul;
  double n = nul;
  P<O_ImpulsionDef> impulsion{};
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("n", n); v.champ("impulsion", impulsion); }
};

struct O_WorldLabel : Rc {
  double x = nul;
  double y = nul;
  Str text{};
  Str cle{};
  Str tone{};
  Str rang{};
  P<O_picto> picto{};
  Str scene{};
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("text", text); v.champ("cle", cle); v.champ("tone", tone); v.champ("rang", rang); v.champ("picto", picto); v.champ("scene", scene); }
};

struct O_DecalDef : Rc {
  double x = nul;
  double y = nul;
  double w = nul;
  double h = nul;
  Str kind{};
  bool flip = false;
  double fade = nul;
  bool panne = false;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("w", w); v.champ("h", h); v.champ("kind", kind); v.champ("flip", flip); v.champ("fade", fade); v.champ("panne", panne); }
};

struct O_MireDef : Rc {
  double x = nul;
  double y = nul;
  double r = nul;
  double points = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("r", r); v.champ("points", points); }
};

struct O_fiole : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_PlotMeta : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  Str article{};
  Str monnaie{};
  double prix = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); v.champ("article", article); v.champ("monnaie", monnaie); v.champ("prix", prix); }
};

struct O_bancMemoires : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); }
};

struct O_PupitreDef : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  Str ecran{};
  Str titre{};
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); v.champ("ecran", ecran); v.champ("titre", titre); }
};

struct O_marchand : Rc {
  double x = nul;
  double y = nul;
  Str figure{};
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("figure", figure); }
};

struct O_AncreMeta : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  Str role{};
  Str id{};
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); v.champ("role", role); v.champ("id", id); }
};

struct O_orbeEveil : Rc {
  double x = nul;
  double y = nul;
  Str transfo{};
  P<O_phrase> phrase{};
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("transfo", transfo); v.champ("phrase", phrase); }
};

struct O_LumiereDef : Rc {
  double x = nul;
  double y = nul;
  double h = nul;
  double portee = nul;
  bool locale = false;
  double intensite = nul;
  Str couleur{};
  bool corps = true;
  double taille = nul;
  Str forme{};
  double longueur = nul;
  double angle = nul;
  double direction = nul;
  double ouverture = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("h", h); v.champ("portee", portee); v.champ("locale", locale); v.champ("intensite", intensite); v.champ("couleur", couleur); v.champ("corps", corps); v.champ("taille", taille); v.champ("forme", forme); v.champ("longueur", longueur); v.champ("angle", angle); v.champ("direction", direction); v.champ("ouverture", ouverture); }
};

struct O_CouperetDef : Rc {
  Str type{};
  double cible = nul;
  double trait = nul;
  P<O_RythmeCouperet> rythme{};
  P<O_SimParams> reglages{};
  template <class V> void visite(V &v) { v.champ("type", type); v.champ("cible", cible); v.champ("trait", trait); v.champ("rythme", rythme); v.champ("reglages", reglages); }
};

struct O_PaletDef : Rc {
  Str type{};
  P<O_ReglesPalet> regles{};
  P<O_SimParams> reglages{};
  template <class V> void visite(V &v) { v.champ("type", type); v.champ("regles", regles); v.champ("reglages", reglages); }
};

struct O_RafalesDef : Rc {
  Str type{};
  P<O_ReglesRafales> regles{};
  P<O_SimParams> reglages{};
  template <class V> void visite(V &v) { v.champ("type", type); v.champ("regles", regles); v.champ("reglages", reglages); }
};

struct O_OrbitesDef : Rc {
  Str type{};
  P<O_ReglesOrbites> regles{};
  P<O_SimParams> reglages{};
  template <class V> void visite(V &v) { v.champ("type", type); v.champ("regles", regles); v.champ("reglages", reglages); }
};

struct O_CiblesDef : Rc {
  Str type{};
  P<O_ReglesCibles> regles{};
  P<O_SimParams> reglages{};
  template <class V> void visite(V &v) { v.champ("type", type); v.champ("regles", regles); v.champ("reglages", reglages); }
};

struct O_picto : Rc {
  Str couleur{};
  double eau = nul;
  double glace = nul;
  double vapeur = nul;
  template <class V> void visite(V &v) { v.champ("couleur", couleur); v.champ("eau", eau); v.champ("glace", glace); v.champ("vapeur", vapeur); }
};

struct O_phrase : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_RythmeCouperet : Rc {
  double periode = nul;
  double garde = nul;
  template <class V> void visite(V &v) { v.champ("periode", periode); v.champ("garde", garde); }
};

struct O_ReglesPalet : Rc {
  double ligne = nul;
  P<O_maison> maison{};
  P<Arr<double>> rayons{};
  double lancers = nul;
  double reposVitesse = nul;
  double reposDuree = nul;
  double dureeMax = nul;
  double partGel = nul;
  template <class V> void visite(V &v) { v.champ("ligne", ligne); v.champ("maison", maison); v.champ("rayons", rayons); v.champ("lancers", lancers); v.champ("reposVitesse", reposVitesse); v.champ("reposDuree", reposDuree); v.champ("dureeMax", dureeMax); v.champ("partGel", partGel); }
};

struct O_ReglesRafales : Rc {
  P<O_arrivee> arrivee{};
  P<O_RythmeCouperet> rythme{};
  P<Arr<double>> paliers{};
  template <class V> void visite(V &v) { v.champ("arrivee", arrivee); v.champ("rythme", rythme); v.champ("paliers", paliers); }
};

struct O_ReglesOrbites : Rc {
  P<Arr<P<O_PuitsDef>>> puits{};
  P<O_depart> depart{};
  P<Arr<P<O_anneaux>>> anneaux{};
  P<O_cible> cible{};
  double dureeMax = nul;
  P<Arr<double>> paliers{};
  template <class V> void visite(V &v) { v.champ("puits", puits); v.champ("depart", depart); v.champ("anneaux", anneaux); v.champ("cible", cible); v.champ("dureeMax", dureeMax); v.champ("paliers", paliers); }
};

struct O_ReglesCibles : Rc {
  P<Arr<P<O_PuitsDef>>> puits{};
  P<O_depart2> depart{};
  double duree = nul;
  double reference = nul;
  double plafond = nul;
  P<Arr<double>> paliers{};
  double serieDelai = nul;
  double serieMax = nul;
  template <class V> void visite(V &v) { v.champ("puits", puits); v.champ("depart", depart); v.champ("duree", duree); v.champ("reference", reference); v.champ("plafond", plafond); v.champ("paliers", paliers); v.champ("serieDelai", serieDelai); v.champ("serieMax", serieMax); }
};

struct O_maison : Rc {
  double x = nul;
  double y = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); }
};

struct O_arrivee : Rc {
  double minX = nul;
  double minY = nul;
  double maxX = nul;
  double maxY = nul;
  template <class V> void visite(V &v) { v.champ("minX", minX); v.champ("minY", minY); v.champ("maxX", maxX); v.champ("maxY", maxY); }
};

struct O_depart : Rc {
  double x = nul;
  double y = nul;
  P<O_ImpulsionDef> impulsion{};
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("impulsion", impulsion); }
};

struct O_anneaux : Rc {
  double x = nul;
  double y = nul;
  double r = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("r", r); }
};

struct O_cible : Rc {
  double x = nul;
  double y = nul;
  double r = nul;
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("r", r); }
};

struct O_depart2 : Rc {
  double x = nul;
  double y = nul;
  P<O_ImpulsionDef> impulsion{};
  template <class V> void visite(V &v) { v.champ("x", x); v.champ("y", y); v.champ("impulsion", impulsion); }
};

struct Partie : Rc {
  P<Arr<Str>> gestesTenus;
  P<Arr<Str>> equipe;
  bool gelPartout;
  P<O_LevelDef> level;
  P<O_SimParams> params;
  P<FluidSim> sim;
  P<Gestes> gestes;
  bool freezeIntent = false;
  bool gasIntent = false;
  bool glaceDemandee = false;
  bool gasIntentAvant = false;
  bool viseDash = false;
  bool viseTir = false;
  P<MainSecond> mainSecond;
  P<MainEtats> mainEtats;
  P<O_GesteDef> gesteCourant;
  double secondRefus = nul;
  double temps = nul;
  double horloge = nul;
  double runTime = nul;
  double reste = nul;
  I pasFaits = 0;
  bool ralenti = false;
  Str zoneActive;
  I zoneTenue = 0;
  bool departEnVapeur = false;
  bool autoGazArme = false;
  bool impulsionEnAttente = false;
  bool lache = false;
  double exitX = nul;
  double exitY = nul;
  P<O_EtatVide> vide;
  P<Arr<P<O_ObstacleBox>>> videBlocs;
  P<Arr<bool>> chassesActives;
  P<Arr<double>> chasseBouffee;
  P<O_EtatRecepteurs> recepteurs;
  P<Arr<P<O_TraceResultat>>> vues;
  P<Arr<bool>> portesOuvertes;
  P<Arr<double>> portesAvance;
  bool portesPose = false;
  Str doorsKey;
  P<JSet<double>> breches;
  P<JSet<double>> railsEngages;
  double lastRailTime = nul;
  P<Arr<P<O_CondensatPose>>> pastilles;
  P<Arr<bool>> pastillesPrises;
  double condensatCl = nul;
  P<Arr<bool>> eclatsPris;
  bool lastCall = false;
  bool spent = false;
  bool wasAiming = false;
  I sasVu = 0;
  double sasBoitJusqua = nul;
  double empriseJusqua = nul;
  bool rattrapee = false;
  bool aspireAssez = false;
  bool conclure = false;
  bool gagne = false;
  bool perdu = false;
  double surplus = nul;
  double prime = nul;
  P<Arr<Str>> cartes;
  double visee = nul;
  double froid = nul;
  double sasPortee = nul;
  double lev(Str id);
  Str etat();
  void impose(Str etat);
  void demande(Str vers, bool tranchee, double x, double y);
  bool couvre(Str sorte);
  bool corpsSous(double x, double y);
  void majZones();
  void majGestes(bool libre, const P<O_Commandes> &c);
  P<Arr<P<O_SourceCanal>>> sources();
  void posePortes();
  void majPortes(double dt);
  void majVideAuPas(double dt);
  void declencheChasse(double i);
  P<O_CorpsLecture> corps();
  void majLasers(bool vif);
  bool cibleAllumee(double c);
  double verse(double litres);
  void image(double dtReel, const P<O_Commandes> &c);
  void sousPas(double dt, const P<O_Commandes> &c, bool rassembler, bool couve, bool viseTir);
  void majFin(const P<O_Commandes> &c, bool rassembler);
  Partie(P<O_LevelDef> level, P<O_SimParams> params, const P<Arr<Str>> &instruments, const P<Arr<Str>> &gestesTenus, const P<Arr<Str>> &equipe, double essence = (double)(1LL), bool gelPartout = false);
};

struct MainSecond : Rc {
  double vu = nul;
  bool tenu = false;
  Str etat;
  double attente = nul;
  P<Arr<Str>> avance(const P<O_o> &o);
  void oublie();
  MainSecond();
};

struct MainEtats : Rc {
  double vapeurA = nul;
  double glaceA = nul;
  bool long_ = false;
  Str demande(Str vers, Str de, double t, const P<O_sait> &sait);
  Str avance(double t, bool glaceTenue, double allure = (double)(1LL));
  void oublie();
  MainEtats();
};

struct FluidSim : Rc {
  P<O_SimParams> params;
  P<O_Bounds> bounds;
  double capacity = nul;
  I count = 0;
  P<TA<float>> posX;
  P<TA<float>> posY;
  P<TA<float>> prdX;
  P<TA<float>> prdY;
  P<TA<float>> velX;
  P<TA<float>> velY;
  P<TA<float>> lambda;
  P<TA<float>> dpX;
  P<TA<float>> dpY;
  P<TA<float>> dvX;
  P<TA<float>> dvY;
  P<TA<float>> density;
  P<TA<uint8_t>> kind;
  P<TA<float>> cooldown;
  P<TA<uint8_t>> marque;
  P<TA<float>> place;
  P<TA<int32_t>> labels;
  P<TA<float>> frost;
  P<TA<uint8_t>> frozen;
  P<TA<float>> vapor;
  P<TA<float>> ionise;
  P<TA<uint8_t>> gaseous;
  P<TA<float>> gasLink;
  bool freezeIntent = false;
  bool gasIntent = false;
  double chill = nul;
  double iceImpact = nul;
  I spongeBites = 0;
  I coupelleBues = 0;
  P<TA<uint8_t>> livreParChamp;
  P<TA<uint8_t>> welded;
  P<TA<float>> souffle;
  P<TA<uint8_t>> duCorps;
  P<TA<float>> iceVxSum;
  P<TA<float>> iceVySum;
  P<TA<int32_t>> iceCnt;
  P<TA<float>> iceNxSum;
  P<TA<float>> iceNySum;
  P<TA<uint8_t>> iceWeld;
  P<TA<float>> iceCxSum;
  P<TA<float>> iceCySum;
  P<TA<float>> icePxSum;
  P<TA<float>> icePySum;
  P<TA<int32_t>> icePCnt;
  P<TA<float>> iceInertia;
  P<TA<float>> iceOmega;
  P<TA<int32_t>> icePhobe;
  P<TA<int32_t>> icePhile;
  P<TA<float>> icePushSumX;
  P<TA<float>> icePushSumY;
  P<TA<float>> icePushX;
  P<TA<float>> icePushY;
  P<TA<float>> icePushMax;
  P<TA<int32_t>> iceLabels;
  double iceComps = nul;
  I iceLabelTtl = 0;
  bool iceDirty = false;
  P<TA<int32_t>> compScratch;
  P<TA<int32_t>> compLiquide;
  P<TA<int32_t>> relabelScratch;
  P<TA<int32_t>> reorderPerm;
  P<TA<float>> reorderScratch;
  P<Arr<P<O_ObstacleBox>>> boxes;
  P<Arr<P<Sponge>>> sponges;
  P<Arr<P<O_CoupelleSim>>> coupelles;
  P<TA<float>> contactTime;
  P<Arr<P<O_conduits>>> conduits;
  P<TA<uint8_t>> dansConduit;
  P<TA<uint8_t>> conduitOuvert;
  P<TA<uint8_t>> conduitArc;
  P<TA<float>> conduitNX;
  P<TA<float>> conduitNY;
  P<TA<float>> conduitDist;
  P<TA<float>> conduitRayon;
  P<TA<float>> conduitQX;
  P<TA<float>> conduitQY;
  P<TA<int8_t>> contactMat;
  P<TA<float>> contactNX;
  P<TA<float>> contactNY;
  P<TA<float>> contactVn;
  P<TA<uint8_t>> codexContacts;
  double baseVolume = nul;
  I playerCount = 0;
  bool dispersed = false;
  I swallowed = 0;
  I swallowedIce = 0;
  I perdusVide = 0;
  double videCarry = nul;
  double chauffeFrac = nul;
  double froidFrac = nul;
  double dashBudget = nul;
  double dashBudgetMax = nul;
  bool premiereVapeurRendue = false;
  double recondBonus = nul;
  double exitRadiusFactor = nul;
  double reabsorbFactor = nul;
  double vaporTollFactor = nul;
  double iceBounceFactor = nul;
  double spongeGripFactor = nul;
  double criticalFactor = nul;
  double basculeFactor = nul;
  double perteGazFactor = nul;
  double perteGrilleFactor = nul;
  double ecartX = nul;
  double ecartY = nul;
  I dansCourant = 0;
  double ecartTenu = nul;
  double priseSasGlaceFactor = nul;
  double glisseGlaceFactor = nul;
  bool gelTenace = false;
  I figes = 0;
  I goutteBues = 0;
  I corpsDansFige = 0;
  bool abrite = false;
  double jetVitesseFactor = nul;
  double jetDebitFactor = nul;
  P<JSet<double>> surchauffesVides;
  I generation = 0;
  double mouthX = nul;
  double mouthY = nul;
  bool drainOn = false;
  P<O_PlayerStats> stats;
  P<SpatialGrid> grid;
  P<O_Kernels> kernels;
  double restDensity = nul;
  double lastKernelRadius = nul;
  double lastSpacing = nul;
  double ejectCarry = nul;
  I stepIndex = 0;
  P<TA<int32_t>> stack;
  P<TA<int32_t>> nbStart;
  P<TA<int32_t>> nbList;
  P<TA<float>> pairDx;
  P<TA<float>> pairDy;
  P<TA<float>> pairW;
  P<TA<float>> pairC;
  P<Exclu> noyauxWasm;
  bool moteurWasm = false;
  bool hasCold = false;
  bool hasHeat = false;
  bool hasGrille = false;
  bool hasSurchauffeur = false;
  P<Arr<P<O_ObstacleBox>>> coldBoxes;
  P<Arr<P<O_ObstacleBox>>> heatBoxes;
  P<Arr<P<O_ObstacleBox>>> grilleBoxes;
  P<Arr<P<O_ObstacleBox>>> chemBoxes;
  P<Arr<P<O_ObstacleBox>>> baseChemBoxes;
  P<Arr<double>> surchIdx;
  P<Arr<P<O_ObstacleBox>>> surchFrole;
  double heatCarry = nul;
  double gasIdleCarry = nul;
  P<Arr<P<O_ObstacleBox>>> baseBoxes;
  P<Arr<P<O_SpongeDef>>> spongeDefs;
  double grilleCarry = nul;
  I vaporBank = 0;
  I roseePerlee = 0;
  double gelCentreX = nul;
  double gelCentreY = nul;
  double gelAngle = nul;
  double recondCarry = nul;
  double recondYield = nul;
  I recondSeed = 0;
  bool belowCritical = false;
  bool dansEmprise = false;
  I enPretCount = 0;
  double criticalTimer = nul;
  P<O_rass> rass;
  P<O_Accel> accPuits;
  P<TA<float>> puitsAxSum;
  P<TA<float>> puitsAySum;
  P<TA<int32_t>> puitsCnt;
  P<O_FormeContact> scratchCP;
  P<TA<double>> bornesObstacles;
  P<TA<double>> bornesChimie;
  P<SpatialGrid> makeGrid();
  void refreshDerived();
  void setLevel(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<Arr<P<O_SpongeDef>>> &sponges);
  bool surchauffeurVide(const P<O_b> &b);
  void refreshBoxCaches();
  void setDoors(const P<Arr<P<O_ObstacleBox>>> &portes);
  P<O_iceNormal> iceNormalAt(double x, double y, double rHit, double rSmooth);
  bool liquidAt(double x, double y, double r);
  double milieuAt(double x, double y, double rIce, double rEau);
  bool gasAt(double x, double y, double r);
  double railConvoy(const P<Arr<P<O_points2>>> &pts, double band, double accel, double dt);
  P<O_normale> liquidNormalAt(double x, double y, double rSmooth);
  double heatExposureAt(double x, double y);
  double surchauffeurFrole(double x, double y);
  void removeParticle(double i);
  double addParticle(double x, double y, double kind);
  double poseEgaree(double x, double y, double vx, double vy);
  void spawnDisc(double cx, double cy, double n, double kind);
  double verserAuCorps(double cx, double cy, double n, double kind);
  void ecarte(double dvx, double dvy);
  void eject(double aimX, double aimY, double dt);
  double rayonCompact();
  P<O_pointDeRassemblement> pointDeRassemblement();
  void finRassemble();
  void rassemble(double dt, double versX = double(nul), double versY = double(nul));
  void lanceCorps(double vx, double vy);
  void naitEnVapeur();
  void transfoVapeur(bool sansPeage = false);
  double gasDash(double aimX, double aimY);
  void applyVortex(double cx, double cy, double dt, double life = (double)(1LL));
  void applyExitSuction(double cx, double cy, double dt);
  void applyAspirationVide(double cx, double cy, double dt, double force, double debit = double(nul));
  void applyChasse(const P<O_ChasseDef> &c, double dt);
  double lanceEclat(double aimX, double aimY, double part = double(nul), double marque = double(nul), double numero = (double)(0LL));
  P<Arr<P<O_touchesMires>>> touchesMires(const P<Arr<P<O_mires>>> &mires);
  void applyPuits(const P<Arr<P<O_PuitsDef>>> &puits, double dt);
  P<FluidSim> copiePourPrevision();
  void reorderByCell();
  void step(double dt);
  void processGasCosts(double dt);
  void processRecondensation(double dt);
  bool grilleAt(double x, double y);
  void applyCondenseRegroup(double dt);
  double captureRadius();
  void applyStrayRecall(double dt);
  void setConduits(const P<Arr<P<O_RailDef>>> &rails, double rayonRaccourci, double rayonRail);
  void setConduitsActifs(const P<JSet<double>> &engages);
  void majConduits();
  void expulseDesConduits();
  void resolveObstacles(double dt);
  void butteAuxFiges(double dt);
  void applyMaterialVelocities(double dt);
  void processSponges(double dt);
  void setCoupelles(const P<Arr<P<O_defs>>> &defs);
  void processCoupelles(double dt);
  void aspireCoupelle(const P<O_CoupelleSim> &k, double dt);
  void boitCoupelle(const P<O_CoupelleSim> &k, double dt);
  void fadeIonise(double dt);
  void applyGasDynamics(double dt);
  void processCold(double dt);
  void icePass(double dt);
  void relabel();
  double preferePilotable(double playerLabel, double componentCount);
  void updatePlayerStats();
  P<O_totalMomentum> totalMomentum();
  double aliveCount();
  double liters();
  FluidSim(const P<O_SimParams> &params, const P<O_Bounds> &bounds, double capacity = (double)(4096LL));
};

struct SpatialGrid : Rc {
  double cellSize = nul;
  double minX = nul;
  double minY = nul;
  double nx = nul;
  double ny = nul;
  P<TA<int32_t>> cellOf;
  P<TA<int32_t>> starts;
  P<TA<int32_t>> cursor;
  P<TA<int32_t>> entries;
  double count = nul;
  double cellIndex(double x, double y);
  void build(const P<TA<float>> &posX, const P<TA<float>> &posY, double count);
  double collect(const P<TA<float>> &posX, const P<TA<float>> &posY, double x, double y, double radius, double self, const P<TA<int32_t>> &out, double offset, double max);
  double copyOrder(const P<TA<int32_t>> &out);
  void forEachNeighbor(double x, double y, double radius, const Fn<void(double)> &cb);
  SpatialGrid(double minX, double minY, double maxX, double maxY, double cellSize, double capacity);
};

struct Sponge : Rc {
  P<O_SpongeDef> def;
  P<TA<float>> saturation;
  double maxX = nul;
  double maxY = nul;
  bool contains(double x, double y);
  double cellIndexAt(double x, double y);
  bool isSolid(double cell);
  void absorb(double cell);
  P<O_ObstacleBox> cellBounds(double cell);
  Sponge(const P<O_SpongeDef> &def);
};

struct Gestes : Rc {
  P<FluidSim> sim;
  P<JSet<Str>> ajouts;
  P<Arr<P<O_Courant>>> courants;
  P<Arr<P<O_ObstacleBox>>> blocs;
  Str tenu;
  double viseX = nul;
  double viseY = nul;
  I numero = 0;
  double boulet = nul;
  P<O_bras> bras;
  bool colles = false;
  P<O_part> part;
  I fissures = 0;
  P<O_crampon> crampon;
  double vitesseAvant = nul;
  P<O_dash> dash;
  I bues = 0;
  double charge = nul;
  P<O_abri> abri;
  P<O_precip> precip;
  P<O_ancre> ancre;
  bool partPosee();
  P<O_partLaissee> partLaissee();
  Str abrite();
  bool cramponPris();
  P<O_miroir> miroir();
  bool grappinPris();
  double fissuresRestantes();
  double chargeFrac();
  Gen<double> corps();
  bool entier(Str etat, double seuil = 0.6);
  P<O_vers> vers(double aimX, double aimY);
  double libre(double x, double y, double dx, double dy, double max);
  void pousse(double ax, double ay);
  P<O_paroi> paroi(double marge);
  bool appuie(Str id, double x, double y);
  void vise(double x, double y);
  void relache();
  bool rappelle();
  bool dashEau(double x, double y);
  void tientBoulet(double dt);
  bool tendBras(double x, double y);
  void lacheBras();
  void decroche();
  void majBras(double dt);
  void tientColles();
  void accroche(double x, double y);
  void rangeBras();
  bool laisse(double x, double y);
  void devientPart(double i);
  bool saute();
  void majPart(double dt);
  bool ancrage(double dt, double x, double y);
  void finAncrage();
  bool fissure(double x, double y);
  bool eclat(double x, double y);
  void figeEclats();
  void majBlocs();
  void majCrampon();
  void lacheCrampon();
  void dashParti();
  bool vire(double x, double y);
  void tourne(double a);
  void lacet(double dt);
  bool souffle(double x, double y);
  void majCourants(double dt);
  void aspire(double dt);
  void compteBues();
  P<Arr<double>> surface(double epaisseur, double max = double(nul));
  bool mue();
  bool enCoque(Str sorte);
  void ouvreCoque();
  bool jetCapsule(double x, double y, double dt);
  void majCoque(double dt);
  bool precipite(double x, double y);
  void majPrecip(double dt);
  bool repos();
  void avantPas(double dt);
  void apresPas();
  Gestes(const P<FluidSim> &sim);
};

struct FiltreBoites : Rc {
  P<Arr<P<O_ObstacleBox>>> boites;
  P<Arr<P<O_Enveloppe>>> env;
  P<Arr<bool>> miroir;
  P<Arr<double>> cand;
  P<Arr<double>> tIn;
  P<Arr<double>> tOut;
  I n = 0;
  P<O_out> scratch;
  void segment(double ox, double oy, double dx, double dy);
  double contact(double s, double x, double y);
  P<O_ObstacleBox> boite(double i);
  FiltreBoites(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<Arr<P<O_ObstacleBox>>> &portesFermees);
};

P<O_EtatVide> nouvelEtatVide();
P<O_LevelDef> niveauExpanse(const P<O_LevelDef> &level);
P<Arr<P<O_ObstacleBox>>> boxesDesStructures(const P<Arr<P<O_StructureDef>>> &structures);
P<Arr<P<O_ObstacleBox>>> boxesDeStructure(const P<O_StructureDef> &s, P<Arr<P<O_StructureDef>>> autres = P<Arr<P<O_StructureDef>>>(nul));
bool structureViable(const P<O_StructureDef> &s);
P<O_cotesOuverts> cotesOuverts(const P<O_StructureDef> &s, const P<Arr<P<O_StructureDef>>> &autres);
double passageDe(const P<O_StructureDef> &s);
P<O_demiInterieur> demiInterieur(const P<O_StructureDef> &s);
double epaisseurDe(const P<O_StructureDef> &s);
double axeDe(const P<O_StructureDef> &s);
P<O_versMonde> versMonde(const P<O_StructureDef> &s, double px, double py);
P<O_versMonde> versMondeBoite(const P<O_StructureDef> &b, double ox, double oy);
bool dansLeVide(const P<O_StructureDef> &s, double x, double y);
P<O_versLocal> versLocal(const P<O_StructureDef> &s, double x, double y);
P<O_centreDe> centreDe(const P<O_StructureDef> &s);
P<O_ObstacleBox> coquePack(const P<O_r> &r);
P<O_ObstacleBox> boiteRaccordee(const P<O_StructureDef> &s, const P<Arr<P<O_StructureDef>>> &autres);
double epaisseurDessinee(const P<O_StructureDef> &s);
P<O_coqueUnpack> coqueUnpack(const P<O_ObstacleBox> &b);
P<Arr<Str>> cartesActives(const P<Arr<Str>> &tenues, const P<Arr<Str>> &imposees);
double partTirEffective(double base, double bonusCartes);
P<O_Kernels> makeKernels(double h);
double computeRestDensity(double h, double spacing);
bool sansPhysique(double material);
P<O_ObstacleBox> formePhysique(const P<O_ObstacleBox> &b, P<Arr<P<O_ObstacleBox>>> boxes = P<Arr<P<O_ObstacleBox>>>(nul), P<O_Bounds> bornes = P<O_Bounds>(nul));
bool aPieces(const P<O_ObstacleBox> &b);
double boutsEnMur(const P<O_ObstacleBox> &b, const P<Arr<P<O_ObstacleBox>>> &boxes, const P<O_Bounds> &bornes);
bool conduiteHoriz(double w, double h, double sens = double(nul));
Str modeChaudiere(double L, double T);
bool dansLeMur(double x, double y, const P<O_ObstacleBox> &soi, const P<Arr<P<O_ObstacleBox>>> &boxes, const P<O_Bounds> &bornes);
P<O_ObstacleBox> tronconSur(const P<O_ObstacleBox> &o);
P<O_famille> famille(double material);
P<Arr<P<Arr<double>>>> piecesChaudiere(double L, double T, double bouts = (double)(0LL));
P<O_finsChaudiere> finsChaudiere(double bouts);
P<Arr<double>> jointsChaudiere(double L, double T);
P<Arr<P<Arr<double>>>> piecesSurchauffeur(double L, double T, double bouts = (double)(0LL));
Str modeSurchauffeur(double L, double T);
P<O_finsSurchauffeur> finsSurchauffeur(double L, double T, double bouts);
P<Arr<P<Arr<double>>>> piecesConduite(double L, double T, double bouts = (double)(0LL));
Str modeConduite(double L, double T);
bool conduiteLongue(double L, double T);
double echelleArceau(double L, double T);
P<Arr<double>> jointsConduite(double L, double T);
bool dansForme(const P<O_ObstacleBox> &b, double x, double y);
void formeContact(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
void formeContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
void disqueContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
void capsuleContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
void coinContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
P<Arr<double>> coinSommets(const P<O_ObstacleBox> &b);
void arcContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
P<O_ArcFixe> arcFixe(const P<O_ObstacleBox> &b);
P<O_arcRayons> arcRayons(const P<O_ObstacleBox> &b);
double arcTaper(double rm, double ht, double ouverture);
void coqueContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
double coqueSdfLocal(double px, double py, double hx, double hy, const P<O_coqueUnpack> &r);
void piecesContactAxe(double x, double y, const Fn<P<Arr<P<Arr<double>>>>(double, double, double)> &fab, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
P<Arr<P<Arr<double>>>> piecesDe(const P<Rc> &b, const Fn<P<Arr<P<Arr<double>>>>(double, double, double)> &f, double L, double T, double bouts);
void rectContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
bool horsBoite(const P<O_ObstacleBox> &b, double x, double y, double marge);
void boxContact(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out);
bool horsForme(const P<O_ObstacleBox> &b, double x, double y, double marge);
bool creuxDeCoque(const P<O_ObstacleBox> &b, double x, double y, double marge);
bool horsCouronneArc(const P<O_ObstacleBox> &b, double x, double y, double marge);
bool accelerationPuits(const P<Arr<P<O_PuitsDef>>> &puits, double x, double y, const P<O_Accel> &out);
double intensitePuits(const P<O_PuitsDef> &p, double r);
bool dansBoite(const P<O_ObstacleBox> &b, double x, double y);
P<TA<double>> remplisBornes(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<TA<double>> &out);
double labelComponents(double count, const P<TA<int32_t>> &labels, const Fn<void(double, Fn<void(double)>)> &forEachNeighbor, const P<TA<int32_t>> &stack);
Str zoneForceAt(const P<O_LevelDef> &level, double x, double y);
P<O_champCoupelle> champCoupelle(double r, double aspiration);
double bornerAspiration(double a);
double capaciteCoupelle(double seuil, double reference);
double bornerSeuil(double seuil);
P<Arr<P<O_ObstacleBox>>> blocsVide(const P<Arr<P<O_ObstacleBox>>> &boxes);
P<O_EtatRecepteurs> creerEtatRecepteurs(double n);
P<Arr<P<O_CondensatPose>>> semePastilles(const P<O_LevelDef> &level);
Fn<double()> melange(double graine);
double hacheCode(Str txt);
bool pointFranc(double x, double y, const P<O_LevelDef> &level);
bool loinDesAutres(const P<Arr<P<O_CondensatPose>>> &out, double x, double y);
double levier(const P<Arr<Str>> &tenus, Str id, P<Arr<P<O_InstrumentDef>>> catalogue = P<Arr<P<O_InstrumentDef>>>(nul));
double valeurLevier(const P<Arr<P<O_Effet>>> &effets, Str id);
P<O_LevierDef> levierDef(Str id);
double neutre(const P<O_LevierDef> &l);
P<Arr<P<O_Effet>>> effetsTenus(const P<Arr<Str>> &tenus, P<Arr<P<O_InstrumentDef>>> catalogue = P<Arr<P<O_InstrumentDef>>>(nul));
P<O_InstrumentDef> instrumentDef(Str id, P<Arr<P<O_InstrumentDef>>> catalogue = P<Arr<P<O_InstrumentDef>>>(nul));
P<O_GesteDef> geste(Str id);
P<Arr<P<O_SourceCanal>>> sourcesCoupelles(const P<Arr<P<O_CoupelleDef>>> &coupelles, const P<Arr<bool>> &pleines);
bool etatPorte(const P<O_PorteDef> &porte, bool alimentee);
bool canalActif(const P<Arr<P<O_CibleDef>>> &cibles, double canal, Str regle, const P<O_EtatRecepteurs> &etat, double now, P<Arr<P<O_SourceCanal>>> autres = P<Arr<P<O_SourceCanal>>>(nul));
double canalDeCible(const P<Arr<P<O_CibleDef>>> &cibles, double c);
bool cibleActive(const P<O_CibleDef> &cible, const P<O_EtatRecepteurs> &etat, double c, double now);
bool sousFaisceau(const P<O_EtatRecepteurs> &etat, double c, double now);
double porteAvance(const P<O_PorteDef> &p, double avance, bool ouverte, double dt);
double porteDuree(const P<O_PorteDef> &p);
double porteCourse(const P<O_PorteDef> &p);
P<O_porteCharniere> porteCharniere(const P<O_PorteDef> &p, double pivot);
P<Arr<P<O_Point>>> coins(const P<O_PorteDef> &p);
double allureDe(const P<O_PorteDef> &p);
bool porteCalee(const P<O_ObstacleBox> &b, const P<Arr<P<O_ObstacleBox>>> &blocs);
P<O_ObstacleBox> porteBoite(const P<O_PorteDef> &p, double s);
P<O_Coupe> porteCoupe(const P<O_PorteDef> &p, double s);
bool majVide(const P<O_EtatVide> &e, bool dessus, double x, double y, double dt);
bool audessusDuVide(const P<Arr<P<O_ObstacleBox>>> &vides, double x, double y);
double forceVide(const P<O_EtatVide> &e);
P<O_TraceResultat> traceLaser(const P<O_LaserDef> &em, const P<O_TraceMonde> &monde);
bool absorbe(const P<O_ObstacleBox> &b);
P<O_Enveloppe> enveloppeBoite(const P<O_ObstacleBox> &b, double marge);
bool intervalleRayon(double ox, double oy, double dx, double dy, const P<O_Enveloppe> &e, const P<O_out> &out);
bool dansRect(double x, double y, const P<O_ObstacleBox> &r);
bool dansRectAxe(double x, double y, const P<O_ObstacleBox> &r);
P<Arr<P<O_ObstacleBox>>> formesPhysiques(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<O_Bounds> &bornes);
Str signatureBoites(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<O_Bounds> &bornes);
Str cleBoite(const P<O_ObstacleBox> &b);
P<O_normaleMiroir> normaleMiroir(const P<O_ObstacleBox> &b, double x, double y);
void avancerRecepteurs(const P<Arr<P<O_CibleDef>>> &cibles, const P<Arr<double>> &touchees, const P<O_EtatRecepteurs> &etat, double now);
P<Arr<double>> absorbePastilles(const P<Arr<P<O_CondensatPose>>> &pastilles, const P<Arr<bool>> &prises, const P<O_CorpsLecture> &corps, double rayon = double(nul), double seuil = (double)(5LL));
bool corpsBuParLeSas(const P<O_EtatCorpsAuSas> &e);
P<Arr<P<O_formeOutline>>> formeOutline(const P<O_ObstacleBox> &b, double steps = (double)(48LL));
double menaceVide(const P<O_EtatVide> &e);
double portePart(const P<O_PorteDef> &p, double s);
P<O_portePolygone> portePolygone(const P<O_PorteDef> &p, double s);
double borne(double v, double lo, double hi);
double bornePas(double v, double pas);
double boxSdf(double px, double py, double hx, double hy);
double octoSdf(double px, double py, double hx, double hy, double c);
double moins(double v);
double plus(double v);
static const double APPUI_LONG = 0.4;
static const double ENSEMBLE = 0.16;
static const double APPUI_COQUE = 0.32;
static const I PASSAGE_MIN = 24LL;
static const I EP_DEFAUT = 40LL;
static const I EP_MIN = 12LL;
static const I EP_MAX = 240LL;
static const I STRUCT_COULOIR = 1LL;
static const I COQUE_EST = 2LL;
static const I COQUE_OUEST = 8LL;
static const I COQUE_NORD = 1LL;
static const I COQUE_SUD = 4LL;
static const double RAD = ((double)(M_PI) / (double)(180LL));
static const I COQUE_EP_PAS = 8LL;
static const I COQUE_PORTE_PAS = 32LL;
static const double CHANFREIN_DEFAUT = 0.25;
static const I MAT_WALL = 0LL;
static const I FORME_COQUE = 5LL;
static const double GLACE_TIR_PART_MAX = 0.5;
static const I MAX_NEIGHBORS = 48LL;
static const I MAT_EXIT = 3LL;
static const I MAT_VIDE = 11LL;
static const I MAT_BAIE = 12LL;
static const I MAT_FROID = 4LL;
static const I MAT_CHAUD = 6LL;
static const I MAT_SURCHAUFFEUR = 9LL;
static const I SENS_HORIZONTAL = 1LL;
static const I SENS_VERTICAL = 2LL;
static P<O_CHAUDIERE> CHAUDIERE = []{ auto o401 = neuf<O_CHAUDIERE>(); o401->corps = 0.4061; o401->motif = 2.7432; o401->bout = 1.517; o401->boutDemiH = 0.5; o401->finCorps = 1.45; o401->capot = arr<double>({1.3554, 1.4998, 0.4577}); o401->chanfrein = arr<double>({1.252, 1.3554, 0.36}); o401->boitier = arr<double>({0.7048, 1.252, 0.2769}); o401->cable = arr<double>({0.5631, 0.7048, 0.1007}); o401->plaque = arr<double>({(double)(0LL), 0.5631, 0.2802}); o401->capotCourt = 0.2451; o401->capotCourtImg = 0.1616; o401->capotCourtCapot = arr<double>({0.0835, 0.2279, 0.4577}); o401->capotCourtChanfrein = arr<double>({(double)(0LL), 0.0835, 0.36}); o401->seuilCompacte = 1.6; o401->compacteMin = (double)(80LL); o401->jointDemi = 0.3212; o401->brideJoint = 0.2197; o401->pas = (double)(320LL); return o401; }();
static P<O_CONDUITE> CONDUITE = []{ auto o402 = neuf<O_CONDUITE>(); o402->tuyau = 0.28; o402->bandeCorps = 0.309; o402->motif = 1.856; o402->bout = 1.366; o402->boutDemiH = 0.5096; o402->finCorps = 1.2; o402->brideDe = (double)(0LL); o402->brideA = 0.979; o402->brideBoutDe = 1.027; o402->brideBoutA = 1.359; o402->brideBoutDemi = 0.34; o402->embout = (double)(0LL); o402->tuyauTraversee = 0.205; o402->seuilVanne = 1.6; o402->vanneImgL = 1.0195; o402->vanneImgH = 0.9942; o402->jointDemi = 0.698; o402->jointHaut = 0.557; o402->jointBas = 0.574; o402->brideJoint = 0.322; o402->pas = (double)(280LL); return o402; }();
static const I BOUT_MUR_NEG = 1LL;
static const I BOUT_MUR_POS = 2LL;
static const I FORME_CHAUDIERE = 7LL;
static const I FORME_SURCHAUFFEUR = 8LL;
static P<O_SURCHAUFFEUR> SURCHAUFFEUR = []{ auto o403 = neuf<O_SURCHAUFFEUR>(); o403->corps = 0.4294; o403->motif = 2.6016; o403->verre = 0.2913; o403->bout = 1.1055; o403->finCorps = 1.08; o403->couvercle = arr<double>({(double)(0LL), 0.1397, 0.26}); o403->tambourA = arr<double>({0.1397, 0.63, 0.43}); o403->tambourB = arr<double>({0.63, 0.7786, 0.5}); o403->tambourC = arr<double>({0.7786, 0.8529, 0.43}); o403->bride = arr<double>({0.8529, 1.0609, 0.45}); o403->plaque = arr<double>({(double)(0LL), 0.12, 0.45}); o403->voyantX = 0.7056; o403->voyantY = 0.3848; o403->seuilDome = 1.6; o403->rayonDome = 0.4545; o403->rayonVerre = 0.3394; return o403; }();
static const I FORME_CONDUITE = 6LL;
static const I FORME_RECT = 0LL;
static const I FORME_DISQUE = 1LL;
static const I FORME_CAPSULE = 2LL;
static const I FORME_COIN = 3LL;
static const I FORME_ARC = 4LL;
static P<WMap<P<O_ArcFixe>>> arcParBoite = neuf<WMap<P<O_ArcFixe>>>();
static const double ARC_EPAISSEUR_DEFAUT = 0.35;
static const I ARC_OUVERTURE_DEFAUT = 90LL;
static const I ARC_BOUT_ROND = 0LL;
static const I ARC_BOUT_DROIT = 1LL;
static const I ARC_BOUT_POINTE = 2LL;
static P<WMap<P<O_piecesParBoite>>> piecesParBoite = neuf<WMap<P<O_piecesParBoite>>>();
static P<O_FormeContact> scratch = []{ auto o404 = neuf<O_FormeContact>(); o404->dist = (double)(0LL); o404->nx = (double)(0LL); o404->ny = (double)(1LL); return o404; }();
static const I MAT_GRILLE = 5LL;
static const I MAT_HYDROPHILE = 1LL;
static const I MAT_HYDROPHOBE = 2LL;
static const I MILIEU_GLACE = 1LL;
static const I MILIEU_EAU = 2LL;
static const I MILIEU_VAPEUR = 4LL;
static const I LIVRAISON_VITESSE = 150LL;
static const I KIND_PLAYER = 1LL;
static const I MARQUE_RIEN = 0LL;
static const I KIND_FREE = 0LL;
static const I ECART_MAX = 260LL;
static const I VIDE_PORTEE = 420LL;
static const I VIDE_COURANT = 420LL;
static const I CHASSE_ALLURE_DEFAUT = 350LL;
static const I ECLAT_MIN = 3LL;
static const I PUITS_FORCE_DEFAUT = 540LL;
static const I PUITS_RAYON_DEFAUT = 300LL;
static const double PUITS_FONDU = 0.25;
static const double ECART_DUREE = 0.8;
static const double COEUR_PART = 0.9;
static const I MAT_MEMBRANE = 7LL;
static const I MAT_RIDEAU = 8LL;
static const I MARQUE_FIGE = 5LL;
static const I MARQUE_COEUR = 7LL;
static const I MARQUE_COQUE = 6LL;
static const I MARQUE_ECLAT = 4LL;
static const I MARQUE_PART = 1LL;
static const I MARQUE_BRAS = 8LL;
static const I MARQUE_COLLE = 9LL;
static const I MARQUE_RAPPEL = 2LL;
static const I MARQUE_BUE = 11LL;
static const I CAPACITE = 4096LL;
static const double COUPELLE_ASPIRATION_DEFAUT = 0.3;
static const I COUPELLE_COURANT = 420LL;
static const double COUPELLE_SEUIL_MIN = 0.01;
static const double COUPELLE_SEUIL_MAX = 0.9;
static const I COUPELLE_DEBIT = 90LL;
static P<O_G> G = []{ auto o405 = neuf<O_G>(); o405->dashPart = 0.15; o405->dashVitesse = (double)(1400LL); o405->dashEventail = 0.35; o405->bouletDuree = 2.5; o405->brasPart = 0.24; o405->brasLong = (double)(420LL); o405->brasVitesse = (double)(650LL); o405->brasRetour = (double)(450LL); o405->grappinPart = 0.03; o405->grappinVitesse = (double)(350LL); o405->partPart = 0.3; o405->rappelVitesse = (double)(420LL); o405->rappelDuree = (double)(6LL); o405->fissurePart = 0.06; o405->fissureVitesse = (double)(2200LL); o405->cramponPrise = (double)(5LL); o405->eclatPart = 0.03; o405->fenetreDash = 2.5; o405->virageMin = (double)(90LL); o405->lacetTaux = (double)(6LL); o405->soufflePart = 0.06; o405->souffleVitesse = (double)(700LL); o405->soufflePousse = (double)(520LL); o405->soufflePortee = (double)(460LL); o405->courantLong = (double)(700LL); o405->courantLarge = (double)(260LL); o405->courantDuree = (double)(4LL); o405->courantAllure = (double)(300LL); o405->aspirePortee = (double)(460LL); o405->aspireVitesse = (double)(380LL); o405->aspirePeage = (double)(5LL); o405->chargeGouttes = (double)(60LL); o405->muePart = 0.2; o405->coqueEpaisseur = (double)(14LL); o405->coqueChoc = (double)(230LL); o405->capsuleGaz = 0.18; o405->capsuleJet = 1.5; o405->precipPortee = (double)(300LL); o405->precipDuree = 0.9; return o405; }();
static const I MARQUE_BOULET = 3LL;
static const I MARQUE_ANCRE = 10LL;
static const I ECART_MIN = 260LL;
static const I CL_CACHETTE = 12LL;
static const I CL_CHAMP = 6LL;
static P<Arr<P<O_InstrumentDef>>> INSTRUMENTS = arr<P<O_InstrumentDef>>({[]{ auto o406 = neuf<O_InstrumentDef>(); o406->id = s_77; o406->nom = s_78; o406->desc = s_79; o406->icone = s_80; o406->effets = arr<P<O_Effet>>({[]{ auto o407 = neuf<O_Effet>(); o407->levier = s_81; o407->valeur = (double)(1LL); return o407; }()}); return o406; }(), []{ auto o408 = neuf<O_InstrumentDef>(); o408->id = s_82; o408->nom = s_83; o408->desc = s_84; o408->icone = s_85; o408->effets = arr<P<O_Effet>>({[]{ auto o409 = neuf<O_Effet>(); o409->levier = s_33; o409->valeur = 1.5; return o409; }()}); return o408; }(), []{ auto o410 = neuf<O_InstrumentDef>(); o410->id = s_86; o410->nom = s_87; o410->desc = s_88; o410->icone = s_89; o410->effets = arr<P<O_Effet>>({[]{ auto o411 = neuf<O_Effet>(); o411->levier = s_17; o411->valeur = (double)(1LL); return o411; }()}); return o410; }(), []{ auto o412 = neuf<O_InstrumentDef>(); o412->id = s_90; o412->nom = s_91; o412->desc = s_92; o412->icone = s_93; o412->effets = arr<P<O_Effet>>({[]{ auto o413 = neuf<O_Effet>(); o413->levier = s_18; o413->valeur = 0.35; return o413; }()}); return o412; }(), []{ auto o414 = neuf<O_InstrumentDef>(); o414->id = s_94; o414->nom = s_95; o414->desc = s_96; o414->icone = s_97; o414->effets = arr<P<O_Effet>>({[]{ auto o415 = neuf<O_Effet>(); o415->levier = s_14; o415->valeur = 1.5; return o415; }()}); return o414; }(), []{ auto o416 = neuf<O_InstrumentDef>(); o416->id = s_98; o416->nom = s_99; o416->desc = s_100; o416->icone = s_101; o416->effets = arr<P<O_Effet>>({[]{ auto o417 = neuf<O_Effet>(); o417->levier = s_20; o417->valeur = 0.5; return o417; }()}); return o416; }(), []{ auto o418 = neuf<O_InstrumentDef>(); o418->id = s_102; o418->nom = s_103; o418->desc = s_104; o418->icone = s_105; o418->effets = arr<P<O_Effet>>({[]{ auto o419 = neuf<O_Effet>(); o419->levier = s_24; o419->valeur = 0.8; return o419; }()}); return o418; }(), []{ auto o420 = neuf<O_InstrumentDef>(); o420->id = s_106; o420->nom = s_107; o420->desc = s_108; o420->icone = s_109; o420->effets = arr<P<O_Effet>>({[]{ auto o421 = neuf<O_Effet>(); o421->levier = s_23; o421->valeur = 0.75; return o421; }()}); return o420; }(), []{ auto o422 = neuf<O_InstrumentDef>(); o422->id = s_110; o422->nom = s_111; o422->desc = s_112; o422->icone = s_113; o422->effets = arr<P<O_Effet>>({[]{ auto o423 = neuf<O_Effet>(); o423->levier = s_30; o423->valeur = 1.2; return o423; }()}); return o422; }(), []{ auto o424 = neuf<O_InstrumentDef>(); o424->id = s_114; o424->nom = s_115; o424->desc = s_116; o424->icone = s_117; o424->effets = arr<P<O_Effet>>({[]{ auto o425 = neuf<O_Effet>(); o425->levier = s_31; o425->valeur = 1.4; return o425; }()}); return o424; }(), []{ auto o426 = neuf<O_InstrumentDef>(); o426->id = s_118; o426->nom = s_119; o426->desc = s_120; o426->icone = s_121; o426->effets = arr<P<O_Effet>>({[]{ auto o427 = neuf<O_Effet>(); o427->levier = s_21; o427->valeur = 0.6; return o427; }()}); return o426; }(), []{ auto o428 = neuf<O_InstrumentDef>(); o428->id = s_122; o428->nom = s_123; o428->desc = s_124; o428->icone = s_125; o428->effets = arr<P<O_Effet>>({[]{ auto o429 = neuf<O_Effet>(); o429->levier = s_22; o429->valeur = 1.35; return o429; }()}); return o428; }(), []{ auto o430 = neuf<O_InstrumentDef>(); o430->id = s_126; o430->nom = s_127; o430->desc = s_128; o430->icone = s_129; o430->effets = arr<P<O_Effet>>({[]{ auto o431 = neuf<O_Effet>(); o431->levier = s_32; o431->valeur = 0.5; return o431; }()}); return o430; }(), []{ auto o432 = neuf<O_InstrumentDef>(); o432->id = s_130; o432->nom = s_131; o432->desc = s_132; o432->icone = s_133; o432->effets = arr<P<O_Effet>>({[]{ auto o433 = neuf<O_Effet>(); o433->levier = s_19; o433->valeur = 1.5; return o433; }()}); return o432; }(), []{ auto o434 = neuf<O_InstrumentDef>(); o434->id = s_134; o434->nom = s_135; o434->desc = s_136; o434->icone = s_137; o434->effets = arr<P<O_Effet>>({[]{ auto o435 = neuf<O_Effet>(); o435->levier = s_138; o435->valeur = 1.25; return o435; }()}); return o434; }(), []{ auto o436 = neuf<O_InstrumentDef>(); o436->id = s_139; o436->nom = s_140; o436->desc = s_141; o436->icone = s_142; o436->effets = arr<P<O_Effet>>({[]{ auto o437 = neuf<O_Effet>(); o437->levier = s_143; o437->valeur = (double)(3LL); return o437; }()}); return o436; }(), []{ auto o438 = neuf<O_InstrumentDef>(); o438->id = s_144; o438->nom = s_145; o438->desc = s_146; o438->icone = s_147; o438->effets = arr<P<O_Effet>>({[]{ auto o439 = neuf<O_Effet>(); o439->levier = s_25; o439->valeur = 0.6; return o439; }()}); return o438; }(), []{ auto o440 = neuf<O_InstrumentDef>(); o440->id = s_148; o440->nom = s_149; o440->desc = s_150; o440->icone = s_151; o440->effets = arr<P<O_Effet>>({[]{ auto o441 = neuf<O_Effet>(); o441->levier = s_26; o441->valeur = 0.55; return o441; }()}); return o440; }(), []{ auto o442 = neuf<O_InstrumentDef>(); o442->id = s_152; o442->nom = s_153; o442->desc = s_154; o442->icone = s_155; o442->effets = arr<P<O_Effet>>({[]{ auto o443 = neuf<O_Effet>(); o443->levier = s_27; o443->valeur = 0.4; return o443; }()}); return o442; }(), []{ auto o444 = neuf<O_InstrumentDef>(); o444->id = s_156; o444->nom = s_157; o444->desc = s_158; o444->icone = s_159; o444->effets = arr<P<O_Effet>>({[]{ auto o445 = neuf<O_Effet>(); o445->levier = s_29; o445->valeur = 0.4; return o445; }()}); return o444; }(), []{ auto o446 = neuf<O_InstrumentDef>(); o446->id = s_160; o446->nom = s_161; o446->desc = s_162; o446->icone = s_163; o446->effets = arr<P<O_Effet>>({[]{ auto o447 = neuf<O_Effet>(); o447->levier = s_15; o447->valeur = 0.1; return o447; }()}); return o446; }(), []{ auto o448 = neuf<O_InstrumentDef>(); o448->id = s_164; o448->nom = s_165; o448->desc = s_166; o448->icone = s_167; o448->effets = arr<P<O_Effet>>({[]{ auto o449 = neuf<O_Effet>(); o449->levier = s_28; o449->valeur = (double)(2LL); return o449; }()}); return o448; }(), []{ auto o450 = neuf<O_InstrumentDef>(); o450->id = s_168; o450->nom = s_169; o450->desc = s_170; o450->icone = s_171; o450->effets = arr<P<O_Effet>>({[]{ auto o451 = neuf<O_Effet>(); o451->levier = s_17; o451->valeur = (double)(2LL); return o451; }(), []{ auto o452 = neuf<O_Effet>(); o452->levier = s_143; o452->valeur = (double)(-2LL); return o452; }()}); return o450; }(), []{ auto o453 = neuf<O_InstrumentDef>(); o453->id = s_172; o453->nom = s_173; o453->desc = s_174; o453->icone = s_175; o453->effets = arr<P<O_Effet>>({[]{ auto o454 = neuf<O_Effet>(); o454->levier = s_81; o454->valeur = (double)(1LL); return o454; }(), []{ auto o455 = neuf<O_Effet>(); o455->levier = s_138; o455->valeur = 0.8; return o455; }()}); return o453; }(), []{ auto o456 = neuf<O_InstrumentDef>(); o456->id = s_176; o456->nom = s_177; o456->desc = s_178; o456->icone = s_179; o456->effets = arr<P<O_Effet>>({[]{ auto o457 = neuf<O_Effet>(); o457->levier = s_32; o457->valeur = 0.5; return o457; }(), []{ auto o458 = neuf<O_Effet>(); o458->levier = s_19; o458->valeur = 0.7; return o458; }()}); return o456; }(), []{ auto o459 = neuf<O_InstrumentDef>(); o459->id = s_180; o459->nom = s_181; o459->desc = s_182; o459->icone = s_183; o459->effets = arr<P<O_Effet>>({[]{ auto o460 = neuf<O_Effet>(); o460->levier = s_184; o460->valeur = (double)(1LL); return o460; }()}); return o459; }()});
static P<Arr<P<O_LevierDef>>> LEVIERS = arr<P<O_LevierDef>>({[]{ auto o461 = neuf<O_LevierDef>(); o461->id = s_81; o461->nom = s_185; o461->famille = s_186; o461->mode = s_187; o461->min = (double)(1LL); o461->max = (double)(2LL); o461->pas = (double)(1LL); o461->bon = (double)(1LL); o461->etats = arr<Str>({}); o461->phrase = Fn<Str(double)>([](double v) mutable -> Str { return cat({enStr(v), s_188, enStr(((v > 1LL) ? s_189 : s_1)), s_190, enStr(((v > 1LL) ? s_191 : s_192)), s_193}); }); return o461; }(), []{ auto o462 = neuf<O_LevierDef>(); o462->id = s_24; o462->nom = s_194; o462->famille = s_186; o462->mode = s_64; o462->min = 0.6; o462->max = 1.4; o462->pas = 0.05; o462->bon = (double)(-1LL); o462->etats = arr<Str>({}); o462->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v <= 1LL) ? cat({s_195, enStr(moins(v)), s_196}) : cat({s_197, enStr(plus(v)), s_196})); }); return o462; }(), []{ auto o463 = neuf<O_LevierDef>(); o463->id = s_20; o463->nom = s_198; o463->famille = s_186; o463->mode = s_64; o463->min = 0.3; o463->max = (double)(2LL); o463->pas = 0.05; o463->bon = (double)(-1LL); o463->etats = arr<Str>({}); o463->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v <= 1LL) ? cat({s_199, enStr(((double)(jsRound((double)(((((double)(1LL) / (double)(v))) * 10LL)))) / (double)(10LL))), s_200}) : cat({s_201, enStr(((double)(jsRound((double)((v * 10LL)))) / (double)(10LL))), s_202})); }); return o463; }(), []{ auto o464 = neuf<O_LevierDef>(); o464->id = s_23; o464->nom = s_203; o464->famille = s_186; o464->mode = s_64; o464->min = 0.4; o464->max = 1.8; o464->pas = 0.05; o464->bon = (double)(-1LL); o464->etats = arr<Str>({}); o464->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v <= 1LL) ? cat({s_204, enStr(moins(v)), s_205}) : cat({s_206, enStr(plus(v)), s_207})); }); return o464; }(), []{ auto o465 = neuf<O_LevierDef>(); o465->id = s_30; o465->nom = s_208; o465->famille = s_186; o465->mode = s_64; o465->min = 0.7; o465->max = 1.4; o465->pas = 0.05; o465->bon = (double)(1LL); o465->etats = arr<Str>({}); o465->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v >= 1LL) ? cat({s_209, enStr(plus(v)), s_210}) : cat({s_209, enStr(moins(v)), s_211})); }); return o465; }(), []{ auto o466 = neuf<O_LevierDef>(); o466->id = s_31; o466->nom = s_212; o466->famille = s_186; o466->mode = s_64; o466->min = 0.6; o466->max = 1.6; o466->pas = 0.05; o466->bon = (double)(1LL); o466->etats = arr<Str>({}); o466->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v >= 1LL) ? cat({s_213, enStr(plus(v)), s_214}) : cat({s_213, enStr(moins(v)), s_215})); }); return o466; }(), []{ auto o467 = neuf<O_LevierDef>(); o467->id = s_17; o467->nom = s_216; o467->famille = s_217; o467->mode = s_187; o467->min = (double)(-2LL); o467->max = (double)(3LL); o467->pas = (double)(1LL); o467->bon = (double)(1LL); o467->etats = arr<Str>({s_3}); o467->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v > 0LL) ? cat({enStr(v), s_218, enStr(((v > 1LL) ? s_189 : s_1)), s_219}) : cat({enStr(-v), s_218, enStr(((v < -1LL) ? s_189 : s_1)), s_220})); }); return o467; }(), []{ auto o468 = neuf<O_LevierDef>(); o468->id = s_21; o468->nom = s_221; o468->famille = s_217; o468->mode = s_64; o468->min = 0.3; o468->max = 1.8; o468->pas = 0.05; o468->bon = (double)(-1LL); o468->etats = arr<Str>({s_3}); o468->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v <= 1LL) ? cat({s_222, enStr(moins(v)), s_223}) : cat({s_222, enStr(plus(v)), s_224})); }); return o468; }(), []{ auto o469 = neuf<O_LevierDef>(); o469->id = s_25; o469->nom = s_225; o469->famille = s_217; o469->mode = s_64; o469->min = 0.4; o469->max = 1.8; o469->pas = 0.05; o469->bon = (double)(-1LL); o469->etats = arr<Str>({s_2, s_3}); o469->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v <= 1LL) ? cat({s_226, enStr(moins(v)), s_227}) : cat({s_226, enStr(plus(v)), s_228})); }); return o469; }(), []{ auto o470 = neuf<O_LevierDef>(); o470->id = s_26; o470->nom = s_229; o470->famille = s_217; o470->mode = s_64; o470->min = 0.3; o470->max = (double)(2LL); o470->pas = 0.05; o470->bon = (double)(-1LL); o470->etats = arr<Str>({s_3}); o470->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v <= 1LL) ? cat({s_230, enStr(moins(v)), s_231}) : cat({s_230, enStr(plus(v)), s_232})); }); return o470; }(), []{ auto o471 = neuf<O_LevierDef>(); o471->id = s_27; o471->nom = s_233; o471->famille = s_217; o471->mode = s_64; o471->min = 0.2; o471->max = (double)(2LL); o471->pas = 0.05; o471->bon = (double)(-1LL); o471->etats = arr<Str>({s_3}); o471->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v <= 1LL) ? cat({s_234, enStr(moins(v)), s_235}) : cat({s_234, enStr(plus(v)), s_236})); }); return o471; }(), []{ auto o472 = neuf<O_LevierDef>(); o472->id = s_22; o472->nom = s_237; o472->famille = s_217; o472->mode = s_64; o472->min = 0.6; o472->max = 1.6; o472->pas = 0.05; o472->bon = (double)(1LL); o472->etats = arr<Str>({s_2}); o472->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v >= 1LL) ? cat({s_238, enStr(plus(v)), s_239}) : cat({s_238, enStr(moins(v)), s_240})); }); return o472; }(), []{ auto o473 = neuf<O_LevierDef>(); o473->id = s_29; o473->nom = s_241; o473->famille = s_217; o473->mode = s_64; o473->min = 0.2; o473->max = (double)(2LL); o473->pas = 0.05; o473->bon = (double)(-1LL); o473->etats = arr<Str>({s_2}); o473->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v <= 1LL) ? cat({s_242, enStr(moins(v)), s_243}) : cat({s_242, enStr(plus(v)), s_244})); }); return o473; }(), []{ auto o474 = neuf<O_LevierDef>(); o474->id = s_32; o474->nom = s_245; o474->famille = s_217; o474->mode = s_64; o474->min = 0.3; o474->max = 1.6; o474->pas = 0.05; o474->bon = (double)(-1LL); o474->etats = arr<Str>({s_3}); o474->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v <= 1LL) ? cat({s_246, enStr(((double)(jsRound((double)(((((double)(1LL) / (double)(v))) * 10LL)))) / (double)(10LL))), s_247}) : cat({s_248, enStr(plus(v)), s_249})); }); return o474; }(), []{ auto o475 = neuf<O_LevierDef>(); o475->id = s_33; o475->nom = s_250; o475->famille = s_217; o475->mode = s_64; o475->min = 0.6; o475->max = (double)(2LL); o475->pas = 0.05; o475->bon = (double)(1LL); o475->etats = arr<Str>({}); o475->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v >= 1LL) ? cat({s_251, enStr(moins(((double)(1LL) / (double)(v)))), s_205}) : cat({s_251, enStr(plus(((double)(1LL) / (double)(v)))), s_207})); }); return o475; }(), []{ auto o476 = neuf<O_LevierDef>(); o476->id = s_18; o476->nom = s_252; o476->famille = s_217; o476->mode = s_187; o476->min = 0.1; o476->max = 0.6; o476->pas = 0.05; o476->bon = (double)(1LL); o476->etats = arr<Str>({s_3}); o476->phrase = Fn<Str(double)>([](double v) mutable -> Str { return cat({s_253, enStr(jsRound((double)((v * 100LL)))), s_254}); }); return o476; }(), []{ auto o477 = neuf<O_LevierDef>(); o477->id = s_15; o477->nom = s_255; o477->famille = s_217; o477->mode = s_187; o477->min = 0.05; o477->max = 0.3; o477->pas = 0.05; o477->bon = (double)(1LL); o477->etats = arr<Str>({s_2}); o477->phrase = Fn<Str(double)>([](double v) mutable -> Str { return cat({s_256, enStr(jsRound((double)((v * 100LL)))), s_257}); }); return o477; }(), []{ auto o478 = neuf<O_LevierDef>(); o478->id = s_16; o478->nom = s_258; o478->famille = s_217; o478->mode = s_64; o478->min = 0.5; o478->max = (double)(2LL); o478->pas = 0.05; o478->bon = (double)(1LL); o478->etats = arr<Str>({s_2}); o478->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v >= 1LL) ? cat({s_259, enStr(plus(v)), s_207}) : cat({s_259, enStr(moins(v)), s_205})); }); return o478; }(), []{ auto o479 = neuf<O_LevierDef>(); o479->id = s_19; o479->nom = s_260; o479->famille = s_261; o479->mode = s_64; o479->min = 0.5; o479->max = 2.5; o479->pas = 0.1; o479->bon = (double)(1LL); o479->etats = arr<Str>({}); o479->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v >= 1LL) ? cat({s_262, enStr(plus(v)), s_263}) : cat({s_262, enStr(moins(v)), s_264})); }); return o479; }(), []{ auto o480 = neuf<O_LevierDef>(); o480->id = s_28; o480->nom = s_265; o480->famille = s_261; o480->mode = s_64; o480->min = 0.4; o480->max = (double)(3LL); o480->pas = 0.1; o480->bon = (double)(1LL); o480->etats = arr<Str>({s_2}); o480->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v >= 1LL) ? cat({s_266, enStr(plus(v)), s_267}) : cat({s_268, enStr(moins(v)), s_269})); }); return o480; }(), []{ auto o481 = neuf<O_LevierDef>(); o481->id = s_14; o481->nom = s_270; o481->famille = s_261; o481->mode = s_64; o481->min = 0.4; o481->max = (double)(3LL); o481->pas = 0.1; o481->bon = (double)(1LL); o481->etats = arr<Str>({s_2}); o481->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v >= 1LL) ? cat({s_271, enStr(plus(v)), s_272}) : cat({s_271, enStr(moins(v)), s_273})); }); return o481; }(), []{ auto o482 = neuf<O_LevierDef>(); o482->id = s_138; o482->nom = s_274; o482->famille = s_261; o482->mode = s_64; o482->min = 0.6; o482->max = (double)(2LL); o482->pas = 0.05; o482->bon = (double)(1LL); o482->etats = arr<Str>({}); o482->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v >= 1LL) ? cat({enStr(plus(v)), s_275}) : cat({enStr(moins(v)), s_276})); }); return o482; }(), []{ auto o483 = neuf<O_LevierDef>(); o483->id = s_143; o483->nom = s_277; o483->famille = s_261; o483->mode = s_187; o483->min = (double)(-3LL); o483->max = (double)(6LL); o483->pas = (double)(1LL); o483->bon = (double)(1LL); o483->etats = arr<Str>({}); o483->phrase = Fn<Str(double)>([](double v) mutable -> Str { return ((v > 0LL) ? cat({s_278, enStr(v), s_279, enStr(((v > 1LL) ? s_189 : s_1)), s_280}) : cat({s_278, enStr(-v), s_279, enStr(((v < -1LL) ? s_189 : s_1)), s_281})); }); return o483; }(), []{ auto o484 = neuf<O_LevierDef>(); o484->id = s_184; o484->nom = s_282; o484->famille = s_283; o484->mode = s_187; o484->min = (double)(1LL); o484->max = (double)(2LL); o484->pas = (double)(1LL); o484->bon = (double)(1LL); o484->etats = arr<Str>({}); o484->phrase = Fn<Str(double)>([](double v) mutable -> Str { return cat({enStr(v), s_284, enStr(((v > 1LL) ? s_189 : s_1)), s_285}); }); return o484; }()});
static P<Arr<P<O_InstrumentDef>>> CONTREPARTIES = arr<P<O_InstrumentDef>>({[]{ auto o485 = neuf<O_InstrumentDef>(); o485->id = s_286; o485->nom = s_287; o485->desc = s_288; o485->icone = s_137; o485->effets = arr<P<O_Effet>>({[]{ auto o486 = neuf<O_Effet>(); o486->levier = s_24; o486->valeur = 1.2; return o486; }()}); o485->contrepartie = true; return o485; }(), []{ auto o487 = neuf<O_InstrumentDef>(); o487->id = s_289; o487->nom = s_290; o487->desc = s_291; o487->icone = s_101; o487->effets = arr<P<O_Effet>>({[]{ auto o488 = neuf<O_Effet>(); o488->levier = s_23; o488->valeur = 1.5; return o488; }()}); o487->contrepartie = true; return o487; }(), []{ auto o489 = neuf<O_InstrumentDef>(); o489->id = s_292; o489->nom = s_293; o489->desc = s_294; o489->icone = s_295; o489->effets = arr<P<O_Effet>>({[]{ auto o490 = neuf<O_Effet>(); o490->levier = s_33; o490->valeur = 0.7; return o490; }()}); o489->contrepartie = true; return o489; }(), []{ auto o491 = neuf<O_InstrumentDef>(); o491->id = s_296; o491->nom = s_297; o491->desc = s_298; o491->icone = s_299; o491->effets = arr<P<O_Effet>>({[]{ auto o492 = neuf<O_Effet>(); o492->levier = s_17; o492->valeur = (double)(-1LL); return o492; }()}); o491->contrepartie = true; return o491; }(), []{ auto o493 = neuf<O_InstrumentDef>(); o493->id = s_300; o493->nom = s_301; o493->desc = s_302; o493->icone = s_303; o493->effets = arr<P<O_Effet>>({[]{ auto o494 = neuf<O_Effet>(); o494->levier = s_143; o494->valeur = (double)(-2LL); return o494; }()}); o493->contrepartie = true; return o493; }(), []{ auto o495 = neuf<O_InstrumentDef>(); o495->id = s_304; o495->nom = s_305; o495->desc = s_306; o495->icone = s_307; o495->effets = arr<P<O_Effet>>({[]{ auto o496 = neuf<O_Effet>(); o496->levier = s_32; o496->valeur = 1.4; return o496; }()}); o495->contrepartie = true; return o495; }(), []{ auto o497 = neuf<O_InstrumentDef>(); o497->id = s_308; o497->nom = s_309; o497->desc = s_310; o497->icone = s_89; o497->effets = arr<P<O_Effet>>({[]{ auto o498 = neuf<O_Effet>(); o498->levier = s_26; o498->valeur = 1.5; return o498; }()}); o497->contrepartie = true; return o497; }()});
static P<Arr<P<O_InstrumentDef>>> CATALOGUE = []{ auto a499 = arr<P<O_InstrumentDef>>({}); etale(a499, INSTRUMENTS); etale(a499, CONTREPARTIES); return a499; }();
static P<Arr<Str>> AJOUTS = arr<Str>({s_50, s_48, s_49, s_9, s_38, s_52, s_51, s_45, s_53, s_39, s_5, s_55, s_54, s_6});
static P<Arr<P<O_GesteDef>>> GESTES = arr<P<O_GesteDef>>({[]{ auto o500 = neuf<O_GesteDef>(); o500->id = s_40; o500->nom = s_311; o500->etat = s_4; o500->tenu = false; o500->stick = s_312; return o500; }(), []{ auto o501 = neuf<O_GesteDef>(); o501->id = s_46; o501->nom = s_313; o501->etat = s_4; o501->tenu = true; o501->stick = s_314; return o501; }(), []{ auto o502 = neuf<O_GesteDef>(); o502->id = s_35; o502->nom = s_315; o502->etat = s_4; o502->tenu = false; o502->stick = s_314; return o502; }(), []{ auto o503 = neuf<O_GesteDef>(); o503->id = s_37; o503->nom = s_316; o503->etat = s_4; o503->tenu = true; o503->stick = s_314; return o503; }(), []{ auto o504 = neuf<O_GesteDef>(); o504->id = s_41; o504->nom = s_317; o504->etat = s_2; o504->tenu = false; o504->stick = s_314; return o504; }(), []{ auto o505 = neuf<O_GesteDef>(); o505->id = s_47; o505->nom = s_318; o505->etat = s_2; o505->tenu = true; o505->stick = s_314; return o505; }(), []{ auto o506 = neuf<O_GesteDef>(); o506->id = s_42; o506->nom = s_319; o506->etat = s_2; o506->tenu = false; o506->stick = s_314; return o506; }(), []{ auto o507 = neuf<O_GesteDef>(); o507->id = s_44; o507->nom = s_320; o507->etat = s_3; o507->tenu = false; o507->stick = s_314; return o507; }(), []{ auto o508 = neuf<O_GesteDef>(); o508->id = s_43; o508->nom = s_321; o508->etat = s_3; o508->tenu = false; o508->stick = s_314; return o508; }(), []{ auto o509 = neuf<O_GesteDef>(); o509->id = s_56; o509->nom = s_322; o509->etat = s_3; o509->tenu = true; o509->stick = s_314; return o509; }()});
static const double CIBLE_PERSISTANCE = 0.12;
static const double RAD_porte = ((double)(M_PI) / (double)(180LL));
static const I PORTE_SENS_DEFAUT = -90LL;
static const I PORTE_ALLURE_DEFAUT = 300LL;
static const I VIDE_RECUP = 2LL;
static const I VIDE_DELAI = 3LL;
static const I VIDE_MONTEE = 1LL;
static const double VIDE_ENGLOUTI = 2.2;
static const I CHASSE_DUREE_DEFAUT = 3LL;
static const double LASER_INDICE_EAU = 1.33;
static const I LASER_RAIL_RADIUS = 30LL;
static const I LASER_STEP = 5LL;
static const double GONFLE_ENVELOPPE = (LASER_STEP * 1.5);
static const I MAT_MIROIR = 10LL;
static const I CONTACT_RIEN = -1LL;
static P<O_statsTrace> statsTrace = []{ auto o510 = neuf<O_statsTrace>(); o510->pas = (double)(0LL); o510->testsBoites = (double)(0LL); return o510; }();
static const I CONTACT_OPAQUE = -2LL;
static P<WMap<P<O_formesParSalle>>> formesParSalle = neuf<WMap<P<O_formesParSalle>>>();
static const I LASER_MAX_LENGTH = 9000LL;
static const I LASER_MAX_BOUNCES = 8LL;
static const I LASER_MAX_REFRACT = 32LL;
static const I LASER_MAX_RAILS = 6LL;
static const I PAS_MAX_PAR_IMAGE = 8LL;
static const I RAYON_PASTILLE = 26LL;
static const I KIND_JOUEUR = 1LL;
static P<O_SimParams> DEFAULT_PARAMS = []{ auto o511 = neuf<O_SimParams>(); o511->dt = ((double)(1LL) / (double)(120LL)); o511->solverIterations = (double)(3LL); o511->kernelRadius = (double)(12LL); o511->particleSpacing = 6.6; o511->epsilonLambda = 0.0001; o511->sCorrK = 0.05; o511->sCorrN = (double)(4LL); o511->sCorrDq = 0.25; o511->xsphC = 0.25; o511->maxDeltaPFactor = 0.1; o511->maxSpeed = (double)(3000LL); o511->ejectRate = (double)(32LL); o511->ejectSpeed = (double)(1400LL); o511->ejectEntrain = 0.16; o511->recoilLocality = 0.6; o511->reabsorbCooldown = 1.2; o511->regroupAccel = (double)(700LL); o511->regroupDamp = (double)(6LL); o511->vortexEnabled = (double)(0LL); o511->vortexRadius = (double)(260LL); o511->vortexPull = (double)(420LL); o511->vortexSwirl = 1.4; o511->vortexDrag = (double)(5LL); o511->vortexDuration = 1.6; o511->vortexWindDown = 0.35; o511->coldBand = (double)(85LL); o511->freezeTime = 1.2; o511->freezeSelfTime = 0.45; o511->thawTime = 2.5; o511->iceRestitution = 0.45; o511->heatBand = (double)(130LL); o511->boilTime = 1.2; o511->heatThawTime = 0.35; o511->heatLossRate = (double)(8LL); o511->vaporizeTime = 0.5; o511->condenseTime = 0.9; o511->gasDashSpeed = (double)(820LL); o511->gasDashRange = (double)(380LL); o511->gasDashExhaust = 0.16; o511->gasDashExhaustSpeed = 0.85; o511->gasAimSlow = 0.06; o511->gasDashBudget = (double)(3LL); o511->vaporTollFrac = 0.2; o511->gasExpand = (double)(260LL); o511->gasTurb = (double)(120LL); o511->gasDrag = 1.3; o511->gasIdleLossRate = (double)(2LL); o511->grilleGasLoss = 0.35; o511->recondRate = (double)(4LL); o511->recondFraction = 0.5; o511->gasLinkFactor = (double)(3LL); o511->condenseRegroup = (double)(160LL); o511->gasLinkDecay = 2.5; o511->dispersalGrace = (double)(2LL); o511->chillDuration = (double)(600LL); o511->chillColdGrowth = 0.5; o511->chillHeatFade = 0.6; o511->frostSluggish = (double)(3LL); o511->heatAgitation = (double)(240LL); o511->laserMirrorSmooth = (double)(30LL); o511->laserRefractIndex = 1.33; o511->plasmaRailRadius = (double)(30LL); o511->plasmaConvoy = (double)(950LL); o511->plasmaConfin = (double)(8LL); o511->plasmaSortie = (double)(180LL); o511->exitRadius = (double)(240LL); o511->exitPull = (double)(300LL); o511->exitSwirl = 1.1; o511->exitIceGrip = 0.5; o511->hydroBand = (double)(80LL); o511->hydrophilePull = (double)(900LL); o511->hydrophileFriction = (double)(5LL); o511->hydrophobeRepel = (double)(1400LL); o511->hydrophobeRestitution = 0.55; o511->hydrophobeIceRestitution = 1.15; o511->hydrophobeIceKick = (double)(260LL); o511->hydrophileIceDrag = 1.8; o511->iceSlideDrag = (double)(0LL); o511->glaceTir = (double)(0LL); o511->glaceTirVitesse = (double)(900LL); o511->hydroGasWeight = 0.35; o511->hydroGasReach = 2.5; o511->spongeDrag = (double)(7LL); o511->spongeAbsorbTime = 0.3; o511->wallSplashDamp = 0.65; o511->wallSplashBand = (double)(14LL); o511->surfaceBite = 1.35; o511->litersPerParticle = 0.005; o511->criticalVolumeLiters = 0.3; o511->lastCallLiters = 0.6; o511->iceCollectBonus = 0.25; o511->componentEvery = (double)(5LL); o511->linkRadiusFactor = 1.1; o511->cameraFraction = 0.12; o511->cameraSmoothing = 2.5; o511->cameraMinZoom = 0.12; o511->cameraMaxZoom = (double)(3LL); o511->timeWarp = (double)(1LL); o511->fieldThreshold = 0.8; o511->fieldSoftness = 0.3; o511->particleRenderRadius = (double)(13LL); o511->speedColorScale = (double)(220LL); o511->renderDownsample = (double)(2LL); return o511; }();
static const I STRUCT_CHAMBRE = 0LL;
static const double CHANFREIN_MAX = 0.5;
double Partie::lev(Str id) { 
return levier(this->cartes, id, CATALOGUE);
}

Str Partie::etat() { 
return (this->freezeIntent ? s_2 : (this->gasIntent ? s_3 : s_4));
}

void Partie::impose(Str etat) { 
this->glaceDemandee = (((etat == s_2) && this->freezeIntent) && this->glaceDemandee);
this->freezeIntent = (etat == s_2);
this->gasIntent = (etat == s_3);
}

void Partie::demande(Str vers, bool tranchee, double x, double y) { 
P<Gestes> g = this->gestes;
Str de = this->etat();
if (!tranchee) { 
Str verdict = this->mainEtats->demande(vers, de, this->horloge, ({ auto o1 = neuf<O_sait>(); o1->coque = g->ajouts->has(s_5); o1->capsule = g->ajouts->has(s_6); o1->abrite = !estNul(g->abrite()); o1; }));
if ((verdict == s_7)) { return; }
if ((verdict == s_8)) { 
g->ouvreCoque();
return;
}
if ((verdict == s_6)) { 
this->couvre(s_6);
return;
}
}
Str cible = ((de == vers) ? s_4 : vers);
if ((cible == de)) { return; }
if ((((this->zoneActive != s_0) && (cible != this->zoneActive)) && !(this->gelPartout && ((cible == s_2) || (de == s_2))))) { return; }
this->freezeIntent = (cible == s_2);
this->gasIntent = (cible == s_3);
this->glaceDemandee = this->freezeIntent;
if (((de == s_3) && (cible == s_4))) { g->precipite(x, y); }
}

bool Partie::couvre(Str sorte) { 
if ((this->vide->prise || !this->gestes->enCoque(sorte))) { return false; }
this->impose(s_4);
this->sim->freezeIntent = false;
return true;
}

bool Partie::corpsSous(double x, double y) { 
P<FluidSim> sim = this->sim;
double r = (this->params->kernelRadius * 1.6);
double r2 = (r * r);
{ I i = 0LL; for (; (i < sim->count); i++) { 
if ((((I)sim->kind->d[i] != KIND_PLAYER) || ((I)sim->gaseous->d[i] == 1LL))) { continue; }
double dx = ((double)sim->posX->d[i] - x);
double dy = ((double)sim->posY->d[i] - y);
if ((((dx * dx) + (dy * dy)) < r2)) { return true; }
} }
return false;
}

void Partie::majZones() { 
P<FluidSim> sim = this->sim;
P<Arr<P<O_ZoneDef>>> zones = ({ P<Arr<P<O_ZoneDef>>> t2 = this->level->zones; estNul(t2) ? P<Arr<P<O_ZoneDef>>>(arr<P<O_ZoneDef>>({})) : t2; });
Str active = s_0;
double bestFrac = (double)(0LL);
I bestI = -1LL;
if ((sim->playerCount > 0LL)) { 
{ I k = 0LL; for (; (k < zones->length()); k++) { 
P<O_ZoneDef> z = zones->at(k);
if ((z->force == s_0)) { continue; }
I dedans = 0LL;
{ I i = 0LL; for (; (i < sim->count); i++) { 
if (((I)sim->kind->d[i] != KIND_PLAYER)) { continue; }
double x = (double)sim->posX->d[i];
double y = (double)sim->posY->d[i];
if (((((x >= z->minX) && (x <= z->maxX)) && (y >= z->minY)) && (y <= z->maxY))) { dedans++; }
} }
double f = ((double)(dedans) / (double)(sim->playerCount));
if ((f > bestFrac)) { 
bestFrac = f;
bestI = k;
}
} }
}
double seuil = (((bestI >= 0LL) && (this->zoneTenue == bestI)) ? 0.85 : 0.95);
if (((bestI >= 0LL) && (bestFrac >= seuil))) { 
this->zoneTenue = bestI;
active = zones->at(bestI)->force;
} else { this->zoneTenue = -1LL; }
this->zoneActive = active;
sim->gelTenace = this->gelPartout;
if ((active == s_0)) { return; }
bool resiste = (((this->gelPartout && this->freezeIntent) && this->glaceDemandee) && ((active == s_4) || (active == s_3)));
if (!resiste) { this->impose(active); }
}

void Partie::majGestes(bool libre, const P<O_Commandes> &c) { 
P<Gestes> gestes = this->gestes;
gestes->ajouts->clear();
{ auto f3 = this->gestesTenus; for (I i_f3 = 0; i_f3 < f3->taille(); i_f3++) { Str id = f3->elem(i_f3); { if ((AJOUTS)->includes(id)) { gestes->ajouts->add(id); } } } }
Str etat = this->etat();
P<O_GesteDef> g = P<O_GesteDef>(nul);
{ auto f4 = this->equipe; for (I i_f4 = 0; i_f4 < f4->taille(); i_f4++) { Str id = f4->elem(i_f4); { 
P<O_GesteDef> d = geste(id);
if (((vrai(d) && (d->etat == etat)) && this->gestesTenus->includes(id))) { g = d; }
} } }
if (!vrai(g)) { { auto f5 = this->gestesTenus; for (I i_f5 = 0; i_f5 < f5->taille(); i_f5++) { Str id = f5->elem(i_f5); { 
P<O_GesteDef> d = geste(id);
if (((!vrai(g) && vrai(d)) && (d->etat == etat))) { g = d; }
} } } }
this->gesteCourant = g;
P<Arr<Str>> ordres = this->mainSecond->avance(({ auto o6 = neuf<O_o>(); o6->appuis = c->secondAppuis; o6->bas = c->secondBas; o6->geste = ((libre && !vrai(gestes->abrite())) ? g : P<O_GesteDef>(nul)); o6->partEtReveil = (gestes->partPosee() && gestes->ajouts->has(s_9)); o6->t = this->horloge; o6; }));
{ auto f7 = ordres; for (I i_f7 = 0; i_f7 < f7->taille(); i_f7++) { Str o = f7->elem(i_f7); { 
if ((o == s_10)) { gestes->relache(); } else { if ((o == s_11)) { gestes->rappelle(); } else { if ((vrai(g) && !gestes->appuie(g->id, c->secondX, c->secondY))) { this->secondRefus = (this->horloge + 0.35); } } }
} } }
if (vrai(g)) { gestes->vise(c->secondX, c->secondY); }
Str decide = this->mainEtats->avance(this->horloge, c->glaceTenue, this->params->timeWarp);
if ((decide == s_3)) { this->demande(s_3, true, c->viseX, c->viseY); } else { if (((decide == s_5) && libre)) { this->couvre(s_5); } }
if ((vrai(gestes->abrite()) && (this->sim->freezeIntent || this->sim->gasIntent))) { gestes->ouvreCoque(); }
}

P<Arr<P<O_SourceCanal>>> Partie::sources() { 
P<Arr<P<O_CoupelleDef>>> coupelles = ({ P<Arr<P<O_CoupelleDef>>> t8 = this->level->coupelles; estNul(t8) ? P<Arr<P<O_CoupelleDef>>>(arr<P<O_CoupelleDef>>({})) : t8; });
if ((coupelles->length() == 0LL)) { return arr<P<O_SourceCanal>>({}); }
return sourcesCoupelles(coupelles, this->sim->coupelles->map<bool>([&](const P<O_CoupelleSim> &k) -> bool { return k->pleine; }));
}

void Partie::posePortes() { 
{ I i = 0LL; for (; (i < this->portesAvance->length()); i++) { this->portesAvance->ref(i) = (this->portesOuvertes->at(i) ? (double)(0LL) : (double)(1LL)); } }
this->portesPose = true;
}

void Partie::majPortes(double dt) { 
P<Arr<P<O_PorteDef>>> portes = ({ P<Arr<P<O_PorteDef>>> t9 = this->level->portes; estNul(t9) ? P<Arr<P<O_PorteDef>>>(arr<P<O_PorteDef>>({})) : t9; });
if ((portes->length() == 0LL)) { return; }
{ I i = 0LL; for (; (i < portes->length()); i++) { if (this->breches->has((double)(i))) { this->portesOuvertes->ref(i) = true; } } }
bool sansLaser = ((({ P<Arr<P<O_LaserDef>>> t10 = this->level->lasers; estNul(t10) ? P<Arr<P<O_LaserDef>>>(arr<P<O_LaserDef>>({})) : t10; }))->length() == 0LL);
if (sansLaser) { 
P<Arr<P<O_SourceCanal>>> autres = this->sources();
P<Arr<P<O_CibleDef>>> cibles = ({ P<Arr<P<O_CibleDef>>> t11 = this->level->cibles; estNul(t11) ? P<Arr<P<O_CibleDef>>>(arr<P<O_CibleDef>>({})) : t11; });
{ I i = 0LL; for (; (i < portes->length()); i++) { this->portesOuvertes->ref(i) = (this->breches->has((double)(i)) || etatPorte(portes->at(i), canalActif(cibles, portes->at(i)->canal, portes->at(i)->regle, this->recepteurs, (double)(0LL), autres))); } }
if (!this->portesPose) { this->posePortes(); }
}
P<Arr<P<O_ObstacleBox>>> cales = this->gestes->blocs;
{ I i = 0LL; for (; (i < portes->length()); i++) { 
double avant = this->portesAvance->at(i);
double apres = porteAvance(portes->at(i), avant, this->portesOuvertes->at(i), dt);
this->portesAvance->ref(i) = ((((apres > avant) && (cales->length() > 0LL)) && porteCalee(porteBoite(portes->at(i), apres), cales)) ? avant : apres);
} }
P<Arr<P<O_ObstacleBox>>> closes = arr<P<O_ObstacleBox>>({});
Str cle = s_1;
{ I i = 0LL; for (; (i < portes->length()); i++) { 
P<O_ObstacleBox> b = porteBoite(portes->at(i), this->portesAvance->at(i));
if (!vrai(b)) { continue; }
closes->push(b);
cle += cat({enStr(i), s_12, enStr(this->portesAvance->at(i)), s_13});
} }
if ((cle != this->doorsKey)) { 
this->doorsKey = cle;
this->sim->setDoors(closes);
}
}

void Partie::majVideAuPas(double dt) { 
P<O_EtatVide> vide = this->vide;
P<FluidSim> sim = this->sim;
if (((this->videBlocs->length() == 0LL) && !vide->prise)) { return; }
if (this->impulsionEnAttente) { return; }
if (!vide->prise) { 
if (((sim->dispersed || (sim->playerCount == 0LL)) || sim->abrite)) { return; }
double x = sim->stats->centroidX;
double y = sim->stats->centroidY;
majVide(vide, audessusDuVide(this->videBlocs, x, y), x, y, dt);
return;
}
majVide(vide, true, vide->oeilX, vide->oeilY, dt);
sim->applyAspirationVide(vide->oeilX, vide->oeilY, dt, forceVide(vide), jsMax((double)(60LL), (double)(((double)(sim->baseVolume) / (double)(VIDE_ENGLOUTI)))));
}

void Partie::declencheChasse(double i) { 
P<Arr<P<O_ChasseDef>>> chasses = ({ P<Arr<P<O_ChasseDef>>> t12 = this->level->chasses; estNul(t12) ? P<Arr<P<O_ChasseDef>>>(arr<P<O_ChasseDef>>({})) : t12; });
if ((i < chasses->length())) { this->chasseBouffee->ref((I)(i)) = ({ double t13 = chasses->at((I)(i))->duree; estNul(t13) ? double((double)(CHASSE_DUREE_DEFAUT)) : t13; }); }
}

P<O_CorpsLecture> Partie::corps() { 
P<FluidSim> s = this->sim;
return ({ auto o14 = neuf<O_CorpsLecture>(); o14->count = (double)(s->count); o14->kind = s->kind; o14->posX = s->posX; o14->posY = s->posY; o14; });
}

void Partie::majLasers(bool vif) { 
P<O_LevelDef> level = this->level;
P<O_SimParams> params = this->params;
P<FluidSim> sim = this->sim;
P<Arr<P<O_LaserDef>>> lasers = ({ P<Arr<P<O_LaserDef>>> t15 = level->lasers; estNul(t15) ? P<Arr<P<O_LaserDef>>>(arr<P<O_LaserDef>>({})) : t15; });
if ((lasers->length() == 0LL)) { return; }
P<Arr<P<O_CibleDef>>> cibles = ({ P<Arr<P<O_CibleDef>>> t16 = level->cibles; estNul(t16) ? P<Arr<P<O_CibleDef>>>(arr<P<O_CibleDef>>({})) : t16; });
P<Arr<P<O_PorteDef>>> portes = ({ P<Arr<P<O_PorteDef>>> t17 = level->portes; estNul(t17) ? P<Arr<P<O_PorteDef>>>(arr<P<O_PorteDef>>({})) : t17; });
P<Arr<P<O_RailDef>>> rails = ({ P<Arr<P<O_RailDef>>> t18 = level->rails; estNul(t18) ? P<Arr<P<O_RailDef>>>(arr<P<O_RailDef>>({})) : t18; });
P<Arr<P<O_ObstacleBox>>> fermees = arr<P<O_ObstacleBox>>({});
{ I i = 0LL; for (; (i < portes->length()); i++) { 
P<O_ObstacleBox> b = porteBoite(portes->at(i), this->portesAvance->at(i));
if (vrai(b)) { fermees->push(b); }
} }
{ auto f19 = this->gestes->blocs; for (I i_f19 = 0; i_f19 < f19->taille(); i_f19++) { P<O_ObstacleBox> b = f19->elem(i_f19); { fermees->push(b); } } }
P<O_miroir> miroir = this->gestes->miroir();
double rIce = (params->particleSpacing * 1.3);
double rEau = (params->laserMirrorSmooth * 0.6);
this->vues = lasers->map<P<O_TraceResultat>>([&](const P<O_LaserDef> &em) -> P<O_TraceResultat> { return traceLaser(em, ({ auto o20 = neuf<O_TraceMonde>(); o20->bounds = sim->bounds; o20->boxes = level->boxes; o20->portesFermees = fermees; o20->cibles = cibles; o20->iceNormal = Fn<P<O_iceNormal>(double, double)>([=](double x, double y) mutable -> P<O_iceNormal> { return sim->iceNormalAt(x, y, rIce, params->laserMirrorSmooth); }); o20->eau = ({ auto o21 = neuf<O_eau>(); o21->dedans = Fn<bool(double, double)>([=](double x, double y) mutable -> bool { return sim->liquidAt(x, y, rEau); }); o21->normale = Fn<P<O_normale>(double, double)>([=](double x, double y) mutable -> P<O_normale> { return sim->liquidNormalAt(x, y, rEau); }); o21; }); o20->indice = params->laserRefractIndex; o20->vapeur = Fn<bool(double, double)>([=](double x, double y) mutable -> bool { return sim->gasAt(x, y, rIce); }); o20->milieu = Fn<double(double, double)>([=](double x, double y) mutable -> double { return sim->milieuAt(x, y, rIce, rEau); }); o20->rails = rails; o20->railRadius = params->plasmaRailRadius; o20->miroir = miroir; o20; })); });
P<Arr<double>> touchees = arr<double>({});
{ auto f22 = this->vues; for (I i_f22 = 0; i_f22 < f22->taille(); i_f22++) { P<O_TraceResultat> t = f22->elem(i_f22); { { auto f23 = t->touchees; for (I i_f23 = 0; i_f23 < f23->taille(); i_f23++) { double c = f23->elem(i_f23); { touchees->push(c); } } } } } }
avancerRecepteurs(cibles, touchees, this->recepteurs, this->horloge);
P<Arr<P<O_SourceCanal>>> autres = this->sources();
{ I i = 0LL; for (; (i < portes->length()); i++) { this->portesOuvertes->ref(i) = (this->breches->has((double)(i)) || etatPorte(portes->at(i), canalActif(cibles, portes->at(i)->canal, portes->at(i)->regle, this->recepteurs, this->horloge, autres))); } }
if (!this->portesPose) { 
this->posePortes();
this->majPortes((double)(0LL));
}
double dtRail = jsMax((double)(0LL), (double)((this->temps - this->lastRailTime)));
if ((((dtRail > 0LL) && vif) && !sim->dispersed)) { 
P<JSet<double>> actifs = neuf<JSet<double>>();
{ auto f24 = this->vues; for (I i_f24 = 0; i_f24 < f24->taille(); i_f24++) { P<O_TraceResultat> t = f24->elem(i_f24); { { auto f25 = t->railsSuivis; for (I i_f25 = 0; i_f25 < f25->taille(); i_f25++) { double ri = f25->elem(i_f25); { actifs->add(ri); } } } } } }
{ auto f26 = actifs; for (I i_f26 = 0; i_f26 < f26->taille(); i_f26++) { double ri = f26->elem(i_f26); { this->railsEngages->add(ri); } } }
sim->setConduitsActifs(this->railsEngages);
{ auto f27 = ({ auto a28 = arr<double>({}); etale(a28, this->railsEngages); a28; }); for (I i_f27 = 0; i_f27 < f27->taille(); i_f27++) { double ri = f27->elem(i_f27); { 
double n = sim->railConvoy(rails->at((I)(ri))->points, (params->plasmaRailRadius * 2.5), params->plasmaConvoy, dtRail);
if (((n == 0LL) && !actifs->has(ri))) { this->railsEngages->delete_(ri); }
} } }
}
}

bool Partie::cibleAllumee(double c) { 
P<Arr<P<O_CibleDef>>> cibles = ({ P<Arr<P<O_CibleDef>>> t29 = this->level->cibles; estNul(t29) ? P<Arr<P<O_CibleDef>>>(arr<P<O_CibleDef>>({})) : t29; });
return cibleActive(cibles->at((I)(c)), this->recepteurs, c, this->horloge);
}

double Partie::verse(double litres) { 
P<FluidSim> sim = this->sim;
if (((sim->dispersed || this->gagne) || this->perdu)) { return (double)(0LL); }
I n = jsFloor((double)(((double)(litres) / (double)(this->params->litersPerParticle))));
return (sim->verserAuCorps(sim->stats->centroidX, sim->stats->centroidY, (double)(n), (double)(KIND_PLAYER)) * this->params->litersPerParticle);
}

void Partie::image(double dtReel, const P<O_Commandes> &c) { 
P<FluidSim> sim = this->sim;
P<O_SimParams> params = this->params;
P<O_LevelDef> level = this->level;
bool fini = (this->gagne || this->perdu);
this->horloge += dtReel;
if ((((c->demande != s_1) && !fini) && !this->spent)) { this->demande(c->demande, false, c->viseX, c->viseY); }
this->majZones();
sim->freezeIntent = this->freezeIntent;
sim->gasIntent = this->gasIntent;
if (((this->gasIntent && !this->gasIntentAvant) && !fini)) { 
bool etatDeDepart = ((this->departEnVapeur && (this->zoneActive == s_3)) && (this->temps < 3LL));
this->departEnVapeur = false;
if ((!etatDeDepart && !this->gestes->mue())) { sim->transfoVapeur(); }
}
this->gasIntentAvant = this->gasIntent;
sim->chill = jsMin((double)(1LL), (double)(((double)(this->runTime) / (double)(((jsMax((double)(30LL), (double)(params->chillDuration)) * this->froid))))));
if (((this->impulsionEnAttente && (this->lache || c->appuie)) && !sim->dispersed)) { 
this->impulsionEnAttente = false;
P<O_ImpulsionDef> imp = level->spawn->impulsion;
if (vrai(imp)) { 
double a = ((double)(((imp->angle * M_PI))) / (double)(180LL));
sim->lanceCorps((mCos((double)(a)) * imp->vitesse), (mSin((double)(a)) * imp->vitesse));
}
}
bool vif = ((!fini && !sim->dispersed) && !this->spent);
bool viseDash = ((vif && this->gasIntent) && c->appuie);
bool viseTir = (((((vif && (params->glaceTir > 0LL)) && this->freezeIntent) && !this->gasIntent) && c->appuie) && !this->impulsionEnAttente);
if ((((((this->viseDash && !viseDash) && vif) && this->gasIntent) && !c->appuie) && !c->annule)) { 
if ((sim->gasDash(c->viseX, c->viseY) > 0LL)) { this->gestes->dashParti(); }
}
if (((((((this->viseTir && !viseTir) && vif) && (params->glaceTir > 0LL)) && this->freezeIntent) && !c->appuie) && !c->annule)) { sim->lanceEclat(c->viseX, c->viseY); }
this->viseDash = viseDash;
this->viseTir = viseTir;
this->ralenti = (viseDash || viseTir);
this->majGestes(((vif && !this->impulsionEnAttente) && !this->vide->prise), c);
Str couve = this->gestes->abrite();
bool rassembler = ((((c->appuie || c->centre) && !this->gasIntent) && !sim->dispersed) && (c->centre || this->corpsSous(c->viseX, c->viseY)));
this->pasFaits = 0LL;
if (!fini) { 
this->reste += ((dtReel * params->timeWarp) * ((this->ralenti ? (params->gasAimSlow * this->visee) : (double)(1LL))));
while (((this->reste >= params->dt) && (this->pasFaits < PAS_MAX_PAR_IMAGE))) { 
this->reste -= params->dt;
this->pasFaits++;
this->sousPas(params->dt, c, rassembler, !estNul(couve), viseTir);
}
if ((this->pasFaits >= PAS_MAX_PAR_IMAGE)) { this->reste = (double)(0LL); }
}
this->majPortes((double)(0LL));
P<Arr<P<O_ChasseDef>>> chasses = ({ P<Arr<P<O_ChasseDef>>> t30 = level->chasses; estNul(t30) ? P<Arr<P<O_ChasseDef>>>(arr<P<O_ChasseDef>>({})) : t30; });
if ((chasses->length() > 0LL)) { 
P<Arr<P<O_CibleDef>>> cibles = ({ P<Arr<P<O_CibleDef>>> t31 = level->cibles; estNul(t31) ? P<Arr<P<O_CibleDef>>>(arr<P<O_CibleDef>>({})) : t31; });
P<Arr<P<O_SourceCanal>>> autres = this->sources();
{ I i = 0LL; for (; (i < chasses->length()); i++) { 
P<O_ChasseDef> ch = chasses->at(i);
this->chassesActives->ref(i) = (((this->chasseBouffee->at(i) > 0LL) || estNul(ch->canal)) || canalActif(cibles, ch->canal, ch->regle, this->recepteurs, this->horloge, autres));
} }
}
if ((((this->pastilles->length() > 0LL) && !sim->dispersed) && !fini)) { { auto f32 = absorbePastilles(this->pastilles, this->pastillesPrises, this->corps(), (double)((RAYON_PASTILLE + 14LL))); for (I i_f32 = 0; i_f32 < f32->taille(); i_f32++) { double i = f32->elem(i_f32); { this->condensatCl += this->pastilles->at((I)(i))->cl; } } } }
P<Arr<P<O_EclatPose>>> eclats = ({ P<Arr<P<O_EclatPose>>> t33 = level->eclats; estNul(t33) ? P<Arr<P<O_EclatPose>>>(arr<P<O_EclatPose>>({})) : t33; });
if ((((eclats->length() > 0LL) && !sim->dispersed) && !fini)) { absorbePastilles(eclats->map<P<O_CondensatPose>>([&](const P<O_EclatPose> &e) -> P<O_CondensatPose> { return ({ auto o34 = neuf<O_CondensatPose>(); o34->x = e->x; o34->y = e->y; o34->cl = (double)(1LL); o34; }); }), this->eclatsPris, this->corps()); }
this->majLasers(!fini);
this->lastRailTime = this->temps;
if (!fini) { this->majFin(c, rassembler); }
}

void Partie::sousPas(double dt, const P<O_Commandes> &c, bool rassembler, bool couve, bool viseTir) { 
P<FluidSim> sim = this->sim;
if (((((((c->appuie || c->centre) && !this->gasIntent) && !viseTir) && !sim->dispersed) && !this->spent) && !this->vide->prise)) { 
if (rassembler) { 
if (!couve) { 
if (c->centre) { sim->rassemble(dt); } else { if (!this->gestes->ancrage(dt, c->viseX, c->viseY)) { sim->rassemble(dt, c->viseX, c->viseY); } }
}
} else { if (couve) { this->gestes->jetCapsule(c->viseX, c->viseY, dt); } else { sim->eject(c->viseX, c->viseY, dt); } }
}
sim->exitRadiusFactor = this->sasPortee;
sim->applyExitSuction(this->exitX, this->exitY, dt);
this->majVideAuPas(dt);
P<Arr<P<O_ChasseDef>>> chasses = ({ P<Arr<P<O_ChasseDef>>> t35 = this->level->chasses; estNul(t35) ? P<Arr<P<O_ChasseDef>>>(arr<P<O_ChasseDef>>({})) : t35; });
{ I i = 0LL; for (; (i < chasses->length()); i++) { 
if ((this->chasseBouffee->at(i) > 0LL)) { this->chasseBouffee->ref(i) -= dt; }
if (this->chassesActives->at(i)) { sim->applyChasse(chasses->at(i), dt); }
} }
P<Arr<P<O_PuitsDef>>> puits = ({ P<Arr<P<O_PuitsDef>>> t36 = this->level->puits; estNul(t36) ? P<Arr<P<O_PuitsDef>>>(arr<P<O_PuitsDef>>({})) : t36; });
if ((!this->impulsionEnAttente && (puits->length() > 0LL))) { sim->applyPuits(puits, dt); }
this->gestes->avantPas(dt);
sim->step(dt);
this->gestes->apresPas();
this->temps += dt;
if (sim->dansEmprise) { this->empriseJusqua = this->temps; }
this->runTime += dt;
this->majPortes(dt);
}

void Partie::majFin(const P<O_Commandes> &c, bool rassembler) { 
P<FluidSim> sim = this->sim;
P<O_SimParams> params = this->params;
bool drainActive = ((params->exitRadius > 0LL) && (params->exitPull > 0LL));
double seuilBu = jsMax((double)(6LL), (double)((sim->baseVolume * 0.02)));
this->aspireAssez = (!this->vide->prise && (sim->swallowed >= jsMax((double)(20LL), (double)((sim->baseVolume * 0.1)))));
double emprise = ((this->empriseJusqua >= 0LL) ? (this->temps - this->empriseJusqua) : INFINI);
bool corpsBu = corpsBuParLeSas(({ auto o37 = neuf<O_EtatCorpsAuSas>(); o37->swallowed = (double)(sim->swallowed); o37->playerCount = (double)(sim->playerCount); o37->empriseRecente = (emprise <= 0.5); o37->videPris = this->vide->prise; o37; }));
if ((corpsBu || ((this->aspireAssez && sim->dispersed) && (emprise <= (params->dispersalGrace + 0.5))))) { this->rattrapee = true; }
bool bu = ((((!this->vide->prise && (sim->swallowed > 0LL)) && (sim->count <= seuilBu)) || (this->aspireAssez && this->conclure)) || this->rattrapee);
P<O_exit> e = this->level->exit;
double x = sim->stats->centroidX;
double y = sim->stats->centroidY;
bool atteint = ((((!drainActive && (x >= e->minX)) && (x <= e->maxX)) && (y >= e->minY)) && (y <= e->maxY));
if (((!sim->dispersed || this->rattrapee) && (bu || atteint))) { 
this->prime = (((sim->swallowedIce * params->litersPerParticle) * params->iceCollectBonus) * this->lev(s_14));
this->surplus = ((sim->liters() + (sim->swallowed * params->litersPerParticle)) + this->prime);
this->gagne = true;
return;
}
if ((sim->dispersed || (this->vide->prise && (sim->playerCount == 0LL)))) { 
this->perdu = true;
return;
}
if ((sim->swallowed > this->sasVu)) { 
this->sasVu = sim->swallowed;
this->sasBoitJusqua = (this->temps + 1.2);
}
bool enCollecte = ((this->temps <= this->sasBoitJusqua) || this->aspireAssez);
if ((enCollecte || this->vide->prise)) { this->lastCall = false; }
if (((!this->spent && !enCollecte) && !this->vide->prise)) { 
this->lastCall = (sim->liters() <= params->criticalVolumeLiters);
bool vise = (c->appuie && !rassembler);
if (((this->lastCall && this->wasAiming) && !vise)) { this->spent = true; }
if ((sim->playerCount <= 8LL)) { this->spent = true; }
this->wasAiming = vise;
}
if (this->spent) { 
this->freezeIntent = true;
this->gasIntent = false;
}
if ((sim->chauffeFrac < 0.5)) { this->autoGazArme = true; }
if ((((this->autoGazArme && (sim->chauffeFrac >= 0.95)) && !this->gasIntent) && !((sim->gelTenace && this->freezeIntent) && this->glaceDemandee))) { 
this->autoGazArme = false;
this->freezeIntent = false;
this->glaceDemandee = false;
this->gasIntent = true;
}
}

Partie::Partie(P<O_LevelDef> level, P<O_SimParams> params, const P<Arr<Str>> &instruments, const P<Arr<Str>> &gestesTenus, const P<Arr<Str>> &equipe, double essence, bool gelPartout) { this->gestesTenus = gestesTenus;
this->equipe = equipe;
this->gelPartout = gelPartout;
this->freezeIntent = false;
this->gasIntent = false;
this->glaceDemandee = false;
this->gasIntentAvant = false;
this->viseDash = false;
this->viseTir = false;
this->mainSecond = neuf<MainSecond>();
this->mainEtats = neuf<MainEtats>();
this->gesteCourant = P<O_GesteDef>(nul);
this->secondRefus = (double)(0LL);
this->temps = (double)(0LL);
this->horloge = (double)(0LL);
this->runTime = (double)(0LL);
this->reste = (double)(0LL);
this->pasFaits = 0LL;
this->ralenti = false;
this->zoneActive = s_0;
this->zoneTenue = -1LL;
this->departEnVapeur = false;
this->autoGazArme = true;
this->impulsionEnAttente = false;
this->lache = true;
this->exitX = (double)(0LL);
this->exitY = (double)(0LL);
this->vide = nouvelEtatVide();
this->videBlocs = arr<P<O_ObstacleBox>>({});
this->chassesActives = arr<bool>({});
this->chasseBouffee = arr<double>({});
this->vues = arr<P<O_TraceResultat>>({});
this->portesOuvertes = arr<bool>({});
this->portesAvance = arr<double>({});
this->portesPose = false;
this->doorsKey = s_1;
this->breches = neuf<JSet<double>>();
this->railsEngages = neuf<JSet<double>>();
this->lastRailTime = (double)(0LL);
this->pastilles = arr<P<O_CondensatPose>>({});
this->pastillesPrises = arr<bool>({});
this->condensatCl = (double)(0LL);
this->eclatsPris = arr<bool>({});
this->lastCall = false;
this->spent = false;
this->wasAiming = false;
this->sasVu = 0LL;
this->sasBoitJusqua = (double)(-1LL);
this->empriseJusqua = (double)(-1LL);
this->rattrapee = false;
this->aspireAssez = false;
this->conclure = false;
this->gagne = false;
this->perdu = false;
this->surplus = (double)(0LL);
this->prime = (double)(0LL);
this->visee = (double)(1LL);
this->froid = (double)(1LL);
this->sasPortee = (double)(1LL);
this->level = level = niveauExpanse(level);
params = ({ auto o38 = neuf<O_SimParams>(); copie(*o38, *params); fusionne(*o38, *({ P<O_SimParams> t39 = level->reglages; estNul(t39) ? P<O_SimParams>(({ auto o40 = neuf<O_SimParams>();  o40; })) : t39; })); o38; });
this->params = params;
this->cartes = cartesActives(instruments, level->cartes);
double bonusTir = this->lev(s_15);
if ((bonusTir > 0LL)) { params->glaceTir = partTirEffective(params->glaceTir, bonusTir); }
params->glaceTirVitesse = (params->glaceTirVitesse * this->lev(s_16));
P<FluidSim> sim = neuf<FluidSim>(params, level->bounds, (double)(CAPACITE));
this->sim = sim;
sim->dashBudgetMax = ({ double t41 = level->dashBudget; estNul(t41) ? double(params->gasDashBudget) : t41; });
sim->dashBudgetMax = jsMax((double)(1LL), (double)((sim->dashBudgetMax + this->lev(s_17))));
sim->recondBonus = this->lev(s_18);
this->sasPortee = this->lev(s_19);
sim->exitRadiusFactor = this->sasPortee;
sim->reabsorbFactor = this->lev(s_20);
sim->vaporTollFactor = this->lev(s_21);
sim->iceBounceFactor = this->lev(s_22);
sim->spongeGripFactor = this->lev(s_23);
sim->criticalFactor = this->lev(s_24);
sim->basculeFactor = this->lev(s_25);
sim->perteGazFactor = this->lev(s_26);
sim->perteGrilleFactor = this->lev(s_27);
sim->priseSasGlaceFactor = this->lev(s_28);
sim->glisseGlaceFactor = this->lev(s_29);
sim->jetVitesseFactor = this->lev(s_30);
sim->jetDebitFactor = this->lev(s_31);
this->visee = this->lev(s_32);
this->froid = jsMax((double)(0.2), (double)(this->lev(s_33)));
sim->dashBudget = sim->dashBudgetMax;
sim->setLevel(level->boxes, level->sponges);
sim->setConduits(({ P<Arr<P<O_RailDef>>> t42 = level->rails; estNul(t42) ? P<Arr<P<O_RailDef>>>(arr<P<O_RailDef>>({})) : t42; }), (params->plasmaRailRadius * 2.5), params->plasmaRailRadius);
I n = jsMax(1LL, jsRound((double)((level->spawn->n * essence))));
sim->spawnDisc(level->spawn->x, level->spawn->y, (double)(n), (double)(KIND_PLAYER));
this->impulsionEnAttente = !estNul(level->spawn->impulsion);
bool naitVapeur = (zoneForceAt(level, level->spawn->x, level->spawn->y) == s_3);
if (naitVapeur) { sim->naitEnVapeur(); }
this->departEnVapeur = naitVapeur;
sim->relabel();
double reference = sim->aliveCount();
sim->setCoupelles((({ P<Arr<P<O_CoupelleDef>>> t44 = level->coupelles; estNul(t44) ? P<Arr<P<O_CoupelleDef>>>(arr<P<O_CoupelleDef>>({})) : t44; }))->map<P<O_defs>>([&](const P<O_CoupelleDef> &c) -> P<O_defs> { 
P<O_champCoupelle> champ = champCoupelle(c->r, c->aspiration);
return ({ auto o43 = neuf<O_defs>(); o43->x = c->x; o43->y = c->y; o43->r = c->r; o43->capacite = capaciteCoupelle(c->seuil, reference); o43->portee = champ->portee; o43->courant = champ->courant; o43->debit = (double)(COUPELLE_DEBIT); o43; });
}));
this->gestes = neuf<Gestes>(sim);
this->exitX = (((level->exit->minX + level->exit->maxX)) * 0.5);
this->exitY = (((level->exit->minY + level->exit->maxY)) * 0.5);
this->videBlocs = blocsVide(level->boxes);
this->chassesActives = (({ P<Arr<P<O_ChasseDef>>> t45 = level->chasses; estNul(t45) ? P<Arr<P<O_ChasseDef>>>(arr<P<O_ChasseDef>>({})) : t45; }))->map<bool>([&]() -> bool { return false; });
this->chasseBouffee = (({ P<Arr<P<O_ChasseDef>>> t46 = level->chasses; estNul(t46) ? P<Arr<P<O_ChasseDef>>>(arr<P<O_ChasseDef>>({})) : t46; }))->map<double>([&]() -> double { return (double)(0LL); });
this->recepteurs = creerEtatRecepteurs((double)((({ P<Arr<P<O_CibleDef>>> t47 = level->cibles; estNul(t47) ? P<Arr<P<O_CibleDef>>>(arr<P<O_CibleDef>>({})) : t47; }))->length()));
this->portesOuvertes = (({ P<Arr<P<O_PorteDef>>> t48 = level->portes; estNul(t48) ? P<Arr<P<O_PorteDef>>>(arr<P<O_PorteDef>>({})) : t48; }))->map<bool>([&]() -> bool { return false; });
this->portesAvance = (({ P<Arr<P<O_PorteDef>>> t49 = level->portes; estNul(t49) ? P<Arr<P<O_PorteDef>>>(arr<P<O_PorteDef>>({})) : t49; }))->map<double>([&]() -> double { return (double)(1LL); });
this->pastilles = semePastilles(level);
this->pastillesPrises = this->pastilles->map<bool>([&]() -> bool { return false; });
this->eclatsPris = (({ P<Arr<P<O_EclatPose>>> t50 = level->eclats; estNul(t50) ? P<Arr<P<O_EclatPose>>>(arr<P<O_EclatPose>>({})) : t50; }))->map<bool>([&]() -> bool { return false; }); }

P<Arr<Str>> MainSecond::avance(const P<O_o> &o) { 
P<Arr<Str>> out = arr<Str>({});
bool neuf_ = (o->appuis != this->vu);
this->vu = o->appuis;
if ((this->tenu && ((!vrai(o->geste) || (o->geste->etat != this->etat)) || !o->bas))) { 
this->tenu = false;
out->push(s_10);
}
if (((this->attente >= 0LL) && ((o->t - this->attente) >= APPUI_LONG))) { 
this->attente = (double)(-1LL);
if (vrai(o->geste)) { out->push(s_11); }
} else { if (((this->attente >= 0LL) && !o->bas)) { 
this->attente = (double)(-1LL);
if (vrai(o->geste)) { out->push(s_34); }
} }
if ((neuf_ && vrai(o->geste))) { 
if (((o->geste->id == s_35) && o->partEtReveil)) { 
this->attente = o->t;
if (!o->bas) { 
this->attente = (double)(-1LL);
out->push(s_34);
}
} else { 
out->push(s_34);
if (o->geste->tenu) { 
this->etat = o->geste->etat;
if (o->bas) { this->tenu = true; } else { out->push(s_10); }
}
}
}
return out;
}

void MainSecond::oublie() { 
this->tenu = false;
this->attente = (double)(-1LL);
}

MainSecond::MainSecond() { this->vu = (double)(0LL);
this->tenu = false;
this->etat = Str(nul);
this->attente = (double)(-1LL);
 }

Str MainEtats::demande(Str vers, Str de, double t, const P<O_sait> &sait) { 
if (sait->abrite) { return s_8; }
bool glaceRecente = ((this->glaceA >= 0LL) && ((t - this->glaceA) <= ENSEMBLE));
if (sait->capsule) { 
if (((vers == s_2) && (this->vapeurA >= 0LL))) { 
this->vapeurA = (double)(-1LL);
return s_6;
}
if ((((vers == s_3) && (de == s_2)) && glaceRecente)) { 
this->glaceA = (double)(-1LL);
return s_6;
}
if (((vers == s_3) && (de == s_4))) { 
this->vapeurA = t;
return s_7;
}
}
this->vapeurA = (double)(-1LL);
this->glaceA = (((vers == s_2) && (de == s_4)) ? t : (double)(-1LL));
this->long_ = ((this->glaceA >= 0LL) && sait->coque);
return s_36;
}

Str MainEtats::avance(double t, bool glaceTenue, double allure) { 
if (((this->vapeurA >= 0LL) && ((t - this->vapeurA) > ENSEMBLE))) { 
this->vapeurA = (double)(-1LL);
return s_3;
}
if (this->long_) { 
if (!glaceTenue) { this->long_ = false; } else { if (((t - this->glaceA) >= ((double)(APPUI_COQUE) / (double)(jsMax((double)(1LL), (double)(allure)))))) { 
this->long_ = false;
this->glaceA = (double)(-1LL);
return s_5;
} }
}
return Str(nul);
}

void MainEtats::oublie() { 
this->vapeurA = this->glaceA = (double)(-1LL);
this->long_ = false;
}

MainEtats::MainEtats() { this->vapeurA = (double)(-1LL);
this->glaceA = (double)(-1LL);
this->long_ = false;
 }

P<SpatialGrid> FluidSim::makeGrid() { 
double h = this->params->kernelRadius;
double margin = (h * 4LL);
return neuf<SpatialGrid>((this->bounds->minX - margin), (this->bounds->minY - margin), (this->bounds->maxX + margin), (this->bounds->maxY + margin), h, this->capacity);
}

void FluidSim::refreshDerived() { 
P<O_SimParams> p = this->params;
if (((p->kernelRadius != this->lastKernelRadius) || (p->particleSpacing != this->lastSpacing))) { 
this->lastKernelRadius = p->kernelRadius;
this->lastSpacing = p->particleSpacing;
this->kernels = makeKernels(p->kernelRadius);
this->restDensity = computeRestDensity(p->kernelRadius, p->particleSpacing);
this->grid = this->makeGrid();
}
}

void FluidSim::setLevel(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<Arr<P<O_SpongeDef>>> &sponges) { 
P<Arr<P<O_ObstacleBox>>> physiques = boxes->filter([&](const P<O_ObstacleBox> &b) -> bool { return !sansPhysique(b->material); })->map<P<O_ObstacleBox>>([&](const P<O_ObstacleBox> &b) -> P<O_ObstacleBox> { return formePhysique(b, boxes, this->bounds); });
this->baseBoxes = physiques;
this->boxes = physiques;
this->spongeDefs = sponges;
this->sponges = sponges->map<P<Sponge>>([&](const P<O_SpongeDef> &d) -> P<Sponge> { return neuf<Sponge>(d); });
this->refreshBoxCaches();
this->surchauffesVides->clear();
this->codexContacts->fill(0LL);
this->generation++;
}

bool FluidSim::surchauffeurVide(const P<O_b> &b) { 
{ auto f55 = this->surchauffesVides; for (I i_f55 = 0; i_f55 < f55->taille(); i_f55++) { double bi = f55->elem(i_f55); { 
P<O_ObstacleBox> o = this->baseBoxes->at((I)(bi));
if (((((vrai(o) && (o->minX == b->minX)) && (o->minY == b->minY)) && (o->maxX == b->maxX)) && (o->maxY == b->maxY))) { return true; }
} } }
return false;
}

void FluidSim::refreshBoxCaches() { 
P<Arr<P<O_ObstacleBox>>> boxes = this->baseBoxes;
this->hasCold = boxes->some([&](const P<O_ObstacleBox> &b) -> bool { return (b->material == MAT_FROID); });
this->hasHeat = boxes->some([&](const P<O_ObstacleBox> &b) -> bool { return (b->material == MAT_CHAUD); });
this->hasGrille = boxes->some([&](const P<O_ObstacleBox> &b) -> bool { return (b->material == MAT_GRILLE); });
this->hasSurchauffeur = boxes->some([&](const P<O_ObstacleBox> &b) -> bool { return (b->material == MAT_SURCHAUFFEUR); });
this->coldBoxes = boxes->filter([&](const P<O_ObstacleBox> &b) -> bool { return (b->material == MAT_FROID); });
this->heatBoxes = boxes->filter([&](const P<O_ObstacleBox> &b) -> bool { return (b->material == MAT_CHAUD); });
this->grilleBoxes = boxes->filter([&](const P<O_ObstacleBox> &b) -> bool { return (b->material == MAT_GRILLE); });
this->baseChemBoxes = boxes->filter([&](const P<O_ObstacleBox> &b) -> bool { return (((b->material == MAT_WALL) || (b->material == MAT_HYDROPHILE)) || (b->material == MAT_HYDROPHOBE)); });
this->chemBoxes = this->baseChemBoxes;
this->surchIdx = arr<double>({});
this->surchFrole = arr<P<O_ObstacleBox>>({});
{ I bi = 0LL; for (; (bi < boxes->length()); bi++) { 
P<O_ObstacleBox> b = boxes->at(bi);
if ((b->material != MAT_SURCHAUFFEUR)) { continue; }
this->surchIdx->push((double)(bi));
this->surchFrole->push((memeU((b)->forme, FORME_SURCHAUFFEUR) ? ({ auto o56 = neuf<O_ObstacleBox>(); o56->minX = b->minX; o56->minY = b->minY; o56->maxX = b->maxX; o56->maxY = b->maxY; o56->material = b->material; if (vrai(b->angle)) { o56->angle = b->angle; } else {  } o56; }) : b));
} }
}

void FluidSim::setDoors(const P<Arr<P<O_ObstacleBox>>> &portes) { 
if ((portes->length() == 0LL)) { 
this->boxes = this->baseBoxes;
this->chemBoxes = this->baseChemBoxes;
return;
}
P<Arr<P<O_ObstacleBox>>> murs = portes->map<P<O_ObstacleBox>>([&](const P<O_ObstacleBox> &p) -> P<O_ObstacleBox> { return ({ auto o57 = neuf<O_ObstacleBox>(); copie(*o57, *p); o57->material = (double)(MAT_WALL); o57; }); });
this->boxes = ({ auto a58 = arr<P<O_ObstacleBox>>({}); etale(a58, this->baseBoxes); etale(a58, murs); a58; });
this->chemBoxes = ({ auto a59 = arr<P<O_ObstacleBox>>({}); etale(a59, this->baseChemBoxes); etale(a59, murs); a59; });
}

P<O_iceNormal> FluidSim::iceNormalAt(double x, double y, double rHit, double rSmooth) { 
bool hit = false;
double rHit2 = (rHit * rHit);
this->grid->forEachNeighbor(x, y, rHit, [&](double j) -> void { 
if (((I)this->frozen->d[(I)(j)] != 1LL)) { return; }
double dx = (x - (double)this->posX->d[(I)(j)]);
double dy = (y - (double)this->posY->d[(I)(j)]);
if ((((dx * dx) + (dy * dy)) < rHit2)) { hit = true; }
});
if (!hit) { return P<O_iceNormal>(nul); }
double sx = (double)(0LL);
double sy = (double)(0LL);
double rs = jsMax((double)(rSmooth), (double)(rHit));
double rs2 = (rs * rs);
this->grid->forEachNeighbor(x, y, rs, [&](double j) -> void { 
if (((I)this->frozen->d[(I)(j)] != 1LL)) { return; }
double dx = (x - (double)this->posX->d[(I)(j)]);
double dy = (y - (double)this->posY->d[(I)(j)]);
double d2 = ((dx * dx) + (dy * dy));
if ((d2 >= rs2)) { return; }
double t = (1LL - ((double)(std::sqrt((double)(d2))) / (double)(rs)));
double w = (t * t);
sx += (dx * w);
sy += (dy * w);
});
double l = jsHypot((double)(sx), (double)(sy));
if ((l < 0.000001)) { return ({ auto o60 = neuf<O_iceNormal>(); o60->nx = (double)(0LL); o60->ny = (double)(1LL); o60; }); }
return ({ auto o61 = neuf<O_iceNormal>(); o61->nx = ((double)(sx) / (double)(l)); o61->ny = ((double)(sy) / (double)(l)); o61; });
}

bool FluidSim::liquidAt(double x, double y, double r) { 
double somme = (double)(0LL);
double r2 = (r * r);
this->grid->forEachNeighbor(x, y, r, [&](double j) -> void { 
if ((((I)this->frozen->d[(I)(j)] == 1LL) || ((I)this->gaseous->d[(I)(j)] == 1LL))) { return; }
double dx = (x - (double)this->posX->d[(I)(j)]);
double dy = (y - (double)this->posY->d[(I)(j)]);
double d2 = ((dx * dx) + (dy * dy));
if ((d2 >= r2)) { return; }
double t = (1LL - ((double)(std::sqrt((double)(d2))) / (double)(r)));
somme += (t * t);
});
double h = this->params->particleSpacing;
double plein = ((double)((((M_PI * r) * r))) / (double)(((((3LL * std::sqrt((double)(3LL))) * h) * h))));
return (somme > (plein * 0.5));
}

double FluidSim::milieuAt(double x, double y, double rIce, double rEau) { 
bool glace = false;
bool vapeur = false;
double somme = (double)(0LL);
double rIce2 = (rIce * rIce);
double rEau2 = (rEau * rEau);
this->grid->forEachNeighbor(x, y, jsMax((double)(rIce), (double)(rEau)), [&](double j) -> void { 
double dx = (x - (double)this->posX->d[(I)(j)]);
double dy = (y - (double)this->posY->d[(I)(j)]);
double d2 = ((dx * dx) + (dy * dy));
if (((I)this->frozen->d[(I)(j)] == 1LL)) { 
if ((d2 < rIce2)) { glace = true; }
} else { if (((I)this->gaseous->d[(I)(j)] == 1LL)) { 
if ((d2 < rIce2)) { vapeur = true; }
} else { if ((d2 < rEau2)) { 
double t = (1LL - ((double)(std::sqrt((double)(d2))) / (double)(rEau)));
somme += (t * t);
} } }
});
double h = this->params->particleSpacing;
double plein = ((double)((((M_PI * rEau) * rEau))) / (double)(((((3LL * std::sqrt((double)(3LL))) * h) * h))));
return (double)(((I)(int32_t)(I)(((I)(int32_t)(I)(((glace ? MILIEU_GLACE : 0LL))) | (I)(int32_t)(I)((((somme > (plein * 0.5)) ? MILIEU_EAU : 0LL))))) | (I)(int32_t)(I)(((vapeur ? MILIEU_VAPEUR : 0LL)))));
}

bool FluidSim::gasAt(double x, double y, double r) { 
bool hit = false;
double r2 = (r * r);
this->grid->forEachNeighbor(x, y, r, [&](double j) -> void { 
if (((I)this->gaseous->d[(I)(j)] != 1LL)) { return; }
double dx = (x - (double)this->posX->d[(I)(j)]);
double dy = (y - (double)this->posY->d[(I)(j)]);
if ((((dx * dx) + (dy * dy)) < r2)) { hit = true; }
});
return hit;
}

double FluidSim::railConvoy(const P<Arr<P<O_points2>>> &pts, double band, double accel, double dt) { 
if ((((accel <= 0LL) || (band <= 0LL)) || (pts->length() < 2LL))) { return (double)(0LL); }
I nBande = 0LL;
I nTerminus = 0LL;
double cxB = (double)(0LL);
double cyB = (double)(0LL);
P<Arr<bool>> dansBande = arr<bool>({});
P<Arr<bool>> auTerminus = arr<bool>({});
P<Arr<bool>> livre = arr<bool>({});
P<Arr<double>> uxA = arr<double>({});
P<Arr<double>> uyA = arr<double>({});
P<Arr<double>> qxA = arr<double>({});
P<Arr<double>> qyA = arr<double>({});
P<O_points2> fin = pts->at((pts->length() - 1LL));
P<O_points2> avantFin = pts->at((pts->length() - 2LL));
double lFin = jsMax((double)(0.000001), (double)(jsHypot((double)((fin->x - avantFin->x)), (double)((fin->y - avantFin->y)))));
double sx = ((double)(((fin->x - avantFin->x))) / (double)(lFin));
double sy = ((double)(((fin->y - avantFin->y))) / (double)(lFin));
{ I i = 0LL; for (; (i < this->count); i++) { 
dansBande->ref(i) = false;
livre->ref(i) = false;
if (((I)this->gaseous->d[i] != 1LL)) { continue; }
double px = (double)this->posX->d[i];
double py = (double)this->posY->d[i];
double best = INFINI;
double ux = (double)(0LL);
double uy = (double)(0LL);
double qx = (double)(0LL);
double qy = (double)(0LL);
I sBest = -1LL;
double qFinDist = (double)(0LL);
{ I s = 0LL; for (; ((s + 1LL) < pts->length()); s++) { 
P<O_points2> a = pts->at(s);
P<O_points2> b = pts->at((s + 1LL));
double abx = (b->x - a->x);
double aby = (b->y - a->y);
double len2 = ((abx * abx) + (aby * aby));
if ((len2 < 1e-9)) { continue; }
double t = jsMax((double)(0LL), (double)(jsMin((double)(1LL), (double)(((double)((((((px - a->x)) * abx) + (((py - a->y)) * aby)))) / (double)(len2))))));
double cx = (a->x + (abx * t));
double cy = (a->y + (aby * t));
double d2 = ((((px - cx)) * ((px - cx))) + (((py - cy)) * ((py - cy))));
if ((d2 < best)) { 
best = d2;
double inv = ((double)(1LL) / (double)(std::sqrt((double)(len2))));
ux = (abx * inv);
uy = (aby * inv);
qx = cx;
qy = cy;
sBest = s;
qFinDist = jsHypot((double)((b->x - cx)), (double)((b->y - cy)));
}
} }
if ((best > (band * band))) { continue; }
if ((((sBest >= 0LL) && ((sBest + 2LL) < pts->length())) && (qFinDist < band))) { 
P<O_points2> a2 = pts->at((sBest + 1LL));
P<O_points2> b2 = pts->at((sBest + 2LL));
double l2 = jsHypot((double)((b2->x - a2->x)), (double)((b2->y - a2->y)));
if ((l2 > 0.000001)) { 
double f = (1LL - ((double)(qFinDist) / (double)(band)));
double mx = ((ux * ((1LL - f))) + ((((double)(((b2->x - a2->x))) / (double)(l2))) * f));
double my = ((uy * ((1LL - f))) + ((((double)(((b2->y - a2->y))) / (double)(l2))) * f));
double ml = jsHypot((double)(mx), (double)(my));
if ((ml > 0.000001)) { 
ux = ((double)(mx) / (double)(ml));
uy = ((double)(my) / (double)(ml));
}
}
}
dansBande->ref(i) = true;
auTerminus->ref(i) = (jsHypot((double)((qx - fin->x)), (double)((qy - fin->y))) < (band * 1.2));
if (!auTerminus->at(i)) { this->livreParChamp->d[i] = 0LL; }
if (((I)this->livreParChamp->d[i] == 1LL)) { 
dansBande->ref(i) = false;
livre->ref(i) = true;
continue;
}
uxA->ref(i) = ux;
uyA->ref(i) = uy;
qxA->ref(i) = qx;
qyA->ref(i) = qy;
nBande++;
if (auTerminus->at(i)) { nTerminus++; }
cxB += px;
cyB += py;
} }
if ((nBande == 0LL)) { return (double)(0LL); }
cxB /= (double)(nBande);
cyB /= (double)(nBande);
if (((nTerminus > (nBande * 0.6)) && (((((cxB - fin->x)) * sx) + (((cyB - fin->y)) * sy)) > (band * 0.3)))) { 
{ I i = 0LL; for (; (i < this->count); i++) { if (dansBande->at(i)) { this->livreParChamp->d[i] = 1LL; } } }
return (double)(0LL);
}
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((I)this->gaseous->d[i] != 1LL)) { continue; }
if (livre->at(i)) { continue; }
double px = (double)this->posX->d[i];
double py = (double)this->posY->d[i];
if (dansBande->at(i)) { 
this->ionise->d[i] = jsMin((double)(1LL), (double)(((double)this->ionise->d[i] + (6LL * dt))));
}
if ((dansBande->at(i) && auTerminus->at(i))) { 
double vAxe = (((double)this->velX->d[i] * sx) + ((double)this->velY->d[i] * sy));
double k = jsMin((double)(1LL), (double)((6LL * dt)));
this->velX->d[i] += ((sx * ((LIVRAISON_VITESSE - vAxe))) * k);
this->velY->d[i] += ((sy * ((LIVRAISON_VITESSE - vAxe))) * k);
double vx = ((double)this->velX->d[i] - (((((double)this->velX->d[i] * sx) + ((double)this->velY->d[i] * sy))) * sx));
double vy = ((double)this->velY->d[i] - (((((double)this->velX->d[i] * sx) + ((double)this->velY->d[i] * sy))) * sy));
double frein = (1LL - mExp((double)((-6LL * dt))));
this->velX->d[i] -= (vx * frein);
this->velY->d[i] -= (vy * frein);
this->velX->d[i] += ((((((double)(((qxA->at(i) - px))) / (double)(band))) * accel) * 0.3) * dt);
this->velY->d[i] += ((((((double)(((qyA->at(i) - py))) / (double)(band))) * accel) * 0.3) * dt);
} else { if (dansBande->at(i)) { 
double ux = uxA->at(i);
double uy = uyA->at(i);
double va = (((double)this->velX->d[i] * ux) + ((double)this->velY->d[i] * uy));
double g = mExp((double)((-this->params->plasmaConfin * dt)));
this->velX->d[i] = ((va * ux) + ((((double)this->velX->d[i] - (va * ux))) * g));
this->velY->d[i] = ((va * uy) + ((((double)this->velY->d[i] - (va * uy))) * g));
this->velX->d[i] += ((((ux + ((((double)(((qxA->at(i) - px))) / (double)(band))) * 0.8))) * accel) * dt);
this->velY->d[i] += ((((uy + ((((double)(((qyA->at(i) - py))) / (double)(band))) * 0.8))) * accel) * dt);
} else { 
double dx = (cxB - px);
double dy = (cyB - py);
double d = jsHypot((double)(dx), (double)(dy));
if (((d > 0.000001) && (d < (band * 6LL)))) { 
this->velX->d[i] += ((((((double)(dx) / (double)(d))) * accel) * 0.7) * dt);
this->velY->d[i] += ((((((double)(dy) / (double)(d))) * accel) * 0.7) * dt);
}
} }
} }
return (double)(nBande);
}

P<O_normale> FluidSim::liquidNormalAt(double x, double y, double rSmooth) { 
double sx = (double)(0LL);
double sy = (double)(0LL);
double rs2 = (rSmooth * rSmooth);
this->grid->forEachNeighbor(x, y, rSmooth, [&](double j) -> void { 
if ((((I)this->frozen->d[(I)(j)] == 1LL) || ((I)this->gaseous->d[(I)(j)] == 1LL))) { return; }
double dx = (x - (double)this->posX->d[(I)(j)]);
double dy = (y - (double)this->posY->d[(I)(j)]);
double d2 = ((dx * dx) + (dy * dy));
if ((d2 >= rs2)) { return; }
double t = (1LL - ((double)(std::sqrt((double)(d2))) / (double)(rSmooth)));
double w = (t * t);
sx += (dx * w);
sy += (dy * w);
});
double l = jsHypot((double)(sx), (double)(sy));
if ((l < 0.000001)) { return ({ auto o62 = neuf<O_normale>(); o62->nx = (double)(0LL); o62->ny = (double)(1LL); o62; }); }
return ({ auto o63 = neuf<O_normale>(); o63->nx = ((double)(sx) / (double)(l)); o63->ny = ((double)(sy) / (double)(l)); o63; });
}

double FluidSim::heatExposureAt(double x, double y) { 
if (!this->hasHeat) { return (double)(0LL); }
double band = (this->params->heatBand * ((1LL - (this->params->chillHeatFade * this->chill))));
if ((band <= 1LL)) { return (double)(0LL); }
double rp = (this->params->particleSpacing * 0.5);
P<O_FormeContact> cp = this->scratchCP;
double heat = (double)(0LL);
{ auto f64 = this->heatBoxes; for (I i_f64 = 0; i_f64 < f64->taille(); i_f64++) { P<O_ObstacleBox> b = f64->elem(i_f64); { 
double bandB = (band * (({ double t65 = b->aura; estNul(t65) ? double((double)(1LL)) : t65; })));
if ((bandB <= 1LL)) { continue; }
if (horsBoite(b, x, y, (bandB + rp))) { continue; }
boxContact(x, y, b, cp);
double f = (1LL - ((double)(jsMax((double)(0LL), (double)((cp->dist - rp)))) / (double)(bandB)));
if ((f > heat)) { heat = jsMin((double)(1LL), (double)(f)); }
} } }
return heat;
}

double FluidSim::surchauffeurFrole(double x, double y) { 
double reach = (this->params->particleSpacing * 2LL);
P<O_FormeContact> cp = this->scratchCP;
{ I k = 0LL; for (; (k < this->surchIdx->length()); k++) { 
P<O_ObstacleBox> b = this->surchFrole->at(k);
if (horsBoite(b, x, y, reach)) { continue; }
boxContact(x, y, b, cp);
if ((cp->dist <= reach)) { return this->surchIdx->at(k); }
} }
return (double)(-1LL);
}

void FluidSim::removeParticle(double i) { 
if (((I)this->kind->d[(I)(i)] == KIND_PLAYER)) { this->playerCount--; }
if (((I)this->duCorps->d[(I)(i)] == 2LL)) { this->enPretCount = jsMax(0LL, (this->enPretCount - 1LL)); }
this->iceDirty = true;
I last = (this->count - 1LL);
if ((i != last)) { 
this->posX->d[(I)(i)] = (double)this->posX->d[last];
this->posY->d[(I)(i)] = (double)this->posY->d[last];
this->prdX->d[(I)(i)] = (double)this->prdX->d[last];
this->prdY->d[(I)(i)] = (double)this->prdY->d[last];
this->velX->d[(I)(i)] = (double)this->velX->d[last];
this->velY->d[(I)(i)] = (double)this->velY->d[last];
this->kind->d[(I)(i)] = (I)this->kind->d[last];
this->cooldown->d[(I)(i)] = (double)this->cooldown->d[last];
this->contactTime->d[(I)(i)] = (double)this->contactTime->d[last];
this->frost->d[(I)(i)] = (double)this->frost->d[last];
this->frozen->d[(I)(i)] = (I)this->frozen->d[last];
this->vapor->d[(I)(i)] = (double)this->vapor->d[last];
this->ionise->d[(I)(i)] = (double)this->ionise->d[last];
this->gaseous->d[(I)(i)] = (I)this->gaseous->d[last];
this->gasLink->d[(I)(i)] = (double)this->gasLink->d[last];
this->welded->d[(I)(i)] = (I)this->welded->d[last];
this->souffle->d[(I)(i)] = (double)this->souffle->d[last];
this->duCorps->d[(I)(i)] = (I)this->duCorps->d[last];
this->marque->d[(I)(i)] = (I)this->marque->d[last];
this->place->d[(I)(i)] = (double)this->place->d[last];
}
this->count = last;
}

double FluidSim::addParticle(double x, double y, double kind) { 
if ((this->count >= this->capacity)) { return (double)(-1LL); }
I i = this->count++;
this->posX->d[i] = x;
this->posY->d[i] = y;
this->velX->d[i] = 0LL;
this->velY->d[i] = 0LL;
this->kind->d[i] = kind;
this->cooldown->d[i] = 0LL;
this->contactTime->d[i] = 0LL;
this->frost->d[i] = 0LL;
this->frozen->d[i] = 0LL;
this->vapor->d[i] = 0LL;
this->ionise->d[i] = 0LL;
this->gaseous->d[i] = 0LL;
this->gasLink->d[i] = 0LL;
this->welded->d[i] = 0LL;
this->souffle->d[i] = 0LL;
this->duCorps->d[i] = 0LL;
this->marque->d[i] = MARQUE_RIEN;
this->place->d[i] = 0LL;
if ((kind == KIND_PLAYER)) { this->playerCount++; }
return (double)(i);
}

double FluidSim::poseEgaree(double x, double y, double vx, double vy) { 
double i = this->addParticle(x, y, (double)(KIND_FREE));
if ((i < 0LL)) { return (double)(-1LL); }
this->velX->d[(I)(i)] = vx;
this->velY->d[(I)(i)] = vy;
this->duCorps->d[(I)(i)] = 1LL;
this->baseVolume++;
return i;
}

void FluidSim::spawnDisc(double cx, double cy, double n, double kind) { 
double s = this->params->particleSpacing;
double rowH = ((s * std::sqrt((double)(3LL))) * 0.5);
I extent = (jsCeil((double)(std::sqrt((double)(n)))) + 2LL);
P<Arr<P<O_pts>>> pts = arr<P<O_pts>>({});
{ I row = -extent; for (; (row <= extent); row++) { 
double y = (row * rowH);
double xOffset = (((((I)(int32_t)(I)(row) & (I)(int32_t)(I)(1LL))) != 0LL) ? (s * 0.5) : (double)(0LL));
{ I col = -extent; for (; (col <= extent); col++) { 
double x = ((col * s) + xOffset);
pts->push(({ auto o66 = neuf<O_pts>(); o66->x = x; o66->y = y; o66->d2 = ((x * x) + (y * y)); o66; }));
} }
} }
pts->sort([&](const P<O_pts> &a, const P<O_pts> &b) -> double { return (a->d2 - b->d2); });
{ I i = 0LL; for (; ((i < n) && (i < pts->length())); i++) { 
this->addParticle((cx + pts->at(i)->x), (cy + pts->at(i)->y), kind);
} }
if ((kind == KIND_PLAYER)) { this->baseVolume += n; }
this->updatePlayerStats();
}

double FluidSim::verserAuCorps(double cx, double cy, double n, double kind) { 
double s = this->params->particleSpacing;
double rowH = ((s * std::sqrt((double)(3LL))) * 0.5);
double seuil2 = std::pow(((0.9 * s)), 2LL);
double rp = (s * 0.5);
P<O_FormeContact> cp = this->scratchCP;
this->updatePlayerStats();
double mvx = this->stats->velX;
double mvy = this->stats->velY;
P<JMap<double, P<Arr<double>>>> casier = neuf<JMap<double, P<Arr<double>>>>();
auto cle = [&](double gx, double gy) -> double { return ((((gx + 32768LL)) * 65536LL) + ((gy + 32768LL))); };
auto range = [&](double i) -> void { 
double k = cle((double)(jsFloor((double)(((double)((double)this->posX->d[(I)(i)]) / (double)(s))))), (double)(jsFloor((double)(((double)((double)this->posY->d[(I)(i)]) / (double)(s))))));
P<Arr<double>> c = casier->get(k);
if (vrai(c)) { c->push(i); } else { casier->set(k, arr<double>({i})); }
};
{ I i = 0LL; for (; (i < this->count); i++) { range((double)(i)); } }
auto libre = [&](double px, double py) -> bool { 
if (((((px < (this->bounds->minX + rp)) || (px > (this->bounds->maxX - rp))) || (py < (this->bounds->minY + rp))) || (py > (this->bounds->maxY - rp)))) { 
return false;
}
I gx = jsFloor((double)(((double)(px) / (double)(s))));
I gy = jsFloor((double)(((double)(py) / (double)(s))));
{ I oy = -1LL; for (; (oy <= 1LL); oy++) { 
{ I ox = -1LL; for (; (ox <= 1LL); ox++) { 
P<Arr<double>> c = casier->get(cle((double)((gx + ox)), (double)((gy + oy))));
if (!vrai(c)) { continue; }
{ auto f67 = c; for (I i_f67 = 0; i_f67 < f67->taille(); i_f67++) { double i = f67->elem(i_f67); { 
double dx = ((double)this->posX->d[(I)(i)] - px);
double dy = ((double)this->posY->d[(I)(i)] - py);
if ((((dx * dx) + (dy * dy)) < seuil2)) { return false; }
} } }
} }
} }
{ auto f68 = this->boxes; for (I i_f68 = 0; i_f68 < f68->taille(); i_f68++) { P<O_ObstacleBox> b = f68->elem(i_f68); { 
if (horsForme(b, px, py, rp)) { continue; }
boxContact(px, py, b, cp);
if ((cp->dist < rp)) { return false; }
} } }
{ auto f69 = this->sponges; for (I i_f69 = 0; i_f69 < f69->taille(); i_f69++) { P<Sponge> sp = f69->elem(i_f69); { 
if (!sp->contains(px, py)) { continue; }
double cell = sp->cellIndexAt(px, py);
if (((cell >= 0LL) && sp->isSolid(cell))) { return false; }
} } }
return true;
};
I poses = 0LL;
I extent = (jsCeil((double)(std::sqrt((double)(n)))) + 2LL);
{ I essai = 0LL; for (; ((essai < 6LL) && (poses < n)); essai++) { 
P<Arr<P<O_pts2>>> pts = arr<P<O_pts2>>({});
{ I row = -extent; for (; (row <= extent); row++) { 
double y = (row * rowH);
double xOffset = (((((I)(int32_t)(I)(row) & (I)(int32_t)(I)(1LL))) != 0LL) ? (s * 0.5) : (double)(0LL));
{ I col = -extent; for (; (col <= extent); col++) { 
double x = ((col * s) + xOffset);
pts->push(({ auto o70 = neuf<O_pts2>(); o70->x = x; o70->y = y; o70->d2 = ((x * x) + (y * y)); o70; }));
} }
} }
pts->sort([&](const P<O_pts2> &a, const P<O_pts2> &b) -> double { return (a->d2 - b->d2); });
{ auto f71 = pts; for (I i_f71 = 0; i_f71 < f71->taille(); i_f71++) { P<O_pts2> pt = f71->elem(i_f71); { 
if ((poses >= n)) { break; }
double px = (cx + pt->x);
double py = (cy + pt->y);
if (!libre(px, py)) { continue; }
double idx = this->addParticle(px, py, kind);
if ((idx < 0LL)) { break; }
range(idx);
this->velX->d[(I)(idx)] = mvx;
this->velY->d[(I)(idx)] = mvy;
poses++;
} } }
extent = (jsCeil((double)((extent * 1.4))) + 1LL);
} }
this->updatePlayerStats();
return (double)(poses);
}

void FluidSim::ecarte(double dvx, double dvy) { 
this->ecartTenu = 0.1;
this->ecartX += dvx;
this->ecartY += dvy;
double e = jsHypot((double)(this->ecartX), (double)(this->ecartY));
if ((e > ECART_MAX)) { 
this->ecartX *= ((double)(ECART_MAX) / (double)(e));
this->ecartY *= ((double)(ECART_MAX) / (double)(e));
}
}

void FluidSim::eject(double aimX, double aimY, double dt) { 
if (this->dispersed) { return; }
P<O_SimParams> p = this->params;
this->ejectCarry += ((p->ejectRate * this->jetDebitFactor) * dt);
double vJet = (p->ejectSpeed * this->jetVitesseFactor);
while ((this->ejectCarry >= 1LL)) { 
this->ejectCarry -= 1LL;
if ((this->playerCount <= 1LL)) { 
this->dispersed = true;
return;
}
I best = -1LL;
double bestD2 = INFINI;
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->frozen->d[i] == 1LL)) || ((I)this->gaseous->d[i] == 1LL))) { continue; }
double dx = ((double)this->posX->d[i] - aimX);
double dy = ((double)this->posY->d[i] - aimY);
double d2 = ((dx * dx) + (dy * dy));
if ((d2 < bestD2)) { 
bestD2 = d2;
best = i;
}
} }
if ((best < 0LL)) { return; }
double dirX = (aimX - (double)this->posX->d[best]);
double dirY = (aimY - (double)this->posY->d[best]);
double len = jsHypot((double)(dirX), (double)(dirY));
if ((len < 0.000001)) { 
dirX = (aimX - this->stats->centroidX);
dirY = (aimY - this->stats->centroidY);
len = jsHypot((double)(dirX), (double)(dirY));
if ((len < 0.000001)) { 
dirX = (double)(1LL);
dirY = (double)(0LL);
len = (double)(1LL);
}
}
dirX /= (double)(len);
dirY /= (double)(len);
double departX = (double)this->posX->d[best];
double departY = (double)this->posY->d[best];
double newVx = (this->stats->velX + (dirX * vJet));
double newVy = (this->stats->velY + (dirY * vJet));
double dvx = (newVx - (double)this->velX->d[best]);
double dvy = (newVy - (double)this->velY->d[best]);
this->velX->d[best] = newVx;
this->velY->d[best] = newVy;
if ((this->dansCourant > 0LL)) { this->ecarte(((double)(-dvx) / (double)(jsMax(1LL, this->playerCount))), ((double)(-dvy) / (double)(jsMax(1LL, this->playerCount)))); }
this->posX->d[best] += ((dirX * p->kernelRadius) * 0.8);
this->posY->d[best] += ((dirY * p->kernelRadius) * 0.8);
this->kind->d[best] = KIND_FREE;
this->cooldown->d[best] = (p->reabsorbCooldown * this->reabsorbFactor);
this->duCorps->d[best] = 2LL;
this->enPretCount++;
this->playerCount--;
double entrainX = (double)(0LL);
double entrainY = (double)(0LL);
if (((p->ejectEntrain > 0LL) && (this->playerCount > 0LL))) { 
double R = (p->kernelRadius * 1.8);
double R2 = (R * R);
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->frozen->d[i] == 1LL)) || ((I)this->gaseous->d[i] == 1LL))) { continue; }
double dx = (departX - (double)this->posX->d[i]);
double dy = (departY - (double)this->posY->d[i]);
double d2 = ((dx * dx) + (dy * dy));
if (((d2 >= R2) || (d2 < 0.000001))) { continue; }
double d = std::sqrt((double)(d2));
double w = (1LL - ((double)(d) / (double)(R)));
double a = ((double)((((vJet * p->ejectEntrain) * w))) / (double)(d));
double ax = (dx * a);
double ay = (dy * a);
this->velX->d[i] += ax;
this->velY->d[i] += ay;
entrainX += ax;
entrainY += ay;
} }
}
double locality = jsMin((double)(1LL), (double)(jsMax((double)(0LL), (double)(p->recoilLocality))));
double localR = (p->kernelRadius * 3LL);
double wSum = (double)(0LL);
I liquid = 0LL;
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->frozen->d[i] == 1LL)) || ((I)this->gaseous->d[i] == 1LL))) { continue; }
liquid++;
double w = (1LL - locality);
double dx = ((double)this->posX->d[i] - departX);
double dy = ((double)this->posY->d[i] - departY);
double d = jsHypot((double)(dx), (double)(dy));
if ((d < localR)) { w += (locality * ((1LL - ((double)(d) / (double)(localR))))); }
this->dvX->d[i] = w;
wSum += w;
} }
if ((wSum < 0.000001)) { 
if ((liquid == 0LL)) { continue; }
wSum = (double)(liquid);
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((((I)this->kind->d[i] == KIND_PLAYER) && ((I)this->frozen->d[i] == 0LL)) && ((I)this->gaseous->d[i] == 0LL))) { 
this->dvX->d[i] = 1LL;
}
} }
}
double rx = ((double)(-((dvx + entrainX))) / (double)(wSum));
double ry = ((double)(-((dvy + entrainY))) / (double)(wSum));
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((((I)this->kind->d[i] == KIND_PLAYER) && ((I)this->frozen->d[i] == 0LL)) && ((I)this->gaseous->d[i] == 0LL))) { 
this->velX->d[i] += (rx * (double)this->dvX->d[i]);
this->velY->d[i] += (ry * (double)this->dvX->d[i]);
}
} }
}
}

double FluidSim::rayonCompact() { 
double s = this->params->particleSpacing;
return std::sqrt((double)(((double)((((((this->stats->count * s) * s) * std::sqrt((double)(3LL))) * 0.5))) / (double)(M_PI))));
}

P<O_pointDeRassemblement> FluidSim::pointDeRassemblement() { 
if (!this->rass->actif) { return P<O_pointDeRassemblement>(nul); }
return ({ auto o72 = neuf<O_pointDeRassemblement>(); o72->x = (this->stats->centroidX + this->rass->resteX); o72->y = (this->stats->centroidY + this->rass->resteY); o72; });
}

void FluidSim::finRassemble() { 
P<O_rass> r = this->rass;
if (((r->uX != 0LL) || (r->uY != 0LL))) { 
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->frozen->d[i] == 1LL)) || ((I)this->gaseous->d[i] == 1LL))) { continue; }
this->velX->d[i] -= r->uX;
this->velY->d[i] -= r->uY;
} }
}
r->actif = false;
r->resteX = r->resteY = r->uX = r->uY = (double)(0LL);
}

void FluidSim::rassemble(double dt, double versX, double versY) { 
if (this->dispersed) { return; }
P<O_SimParams> p = this->params;
P<O_rass> r = this->rass;
r->vu = true;
if (!r->actif) { 
r->actif = true;
r->resteX = r->resteY = r->uX = r->uY = (double)(0LL);
if ((!estNul(versX) && !estNul(versY))) { 
double dx = (versX - this->stats->centroidX);
double dy = (versY - this->stats->centroidY);
double d = jsHypot((double)(dx), (double)(dy));
double rc = this->rayonCompact();
if ((d > rc)) { 
r->resteX = ((double)(((dx * ((d - rc))))) / (double)(d));
r->resteY = ((double)(((dy * ((d - rc))))) / (double)(d));
}
}
}
double reste = jsHypot((double)(r->resteX), (double)(r->resteY));
double wX = (double)(0LL);
double wY = (double)(0LL);
if ((reste > 0.000001)) { 
double v = jsMin((double)(std::sqrt((double)((p->regroupAccel * reste)))), (double)((p->regroupDamp * reste)));
wX = ((((double)(r->resteX) / (double)(reste))) * v);
wY = ((((double)(r->resteY) / (double)(reste))) * v);
}
double duX = (wX - r->uX);
double duY = (wY - r->uY);
double du = jsHypot((double)(duX), (double)(duY));
double duMax = (p->regroupAccel * dt);
if ((du > duMax)) { 
duX *= ((double)(duMax) / (double)(du));
duY *= ((double)(duMax) / (double)(du));
}
r->uX += duX;
r->uY += duY;
r->resteX -= (r->uX * dt);
r->resteY -= (r->uY * dt);
if (((duX != 0LL) || (duY != 0LL))) { 
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->frozen->d[i] == 1LL)) || ((I)this->gaseous->d[i] == 1LL))) { continue; }
this->velX->d[i] += duX;
this->velY->d[i] += duY;
} }
}
double cx = (this->stats->centroidX + r->resteX);
double cy = (this->stats->centroidY + r->resteY);
double rappel_ = (p->regroupAccel * dt);
double keep = mExp((double)((-p->regroupDamp * dt)));
double capture = jsMax((double)((this->stats->rmsRadius * 2.5)), (double)((p->kernelRadius * 6LL)));
double capture2 = (capture * capture);
double sumX = (double)(0LL);
double sumY = (double)(0LL);
I n = 0LL;
{ I i = 0LL; for (; (i < this->count); i++) { 
this->dvX->d[i] = 0LL;
if ((((I)this->frozen->d[i] == 1LL) || ((I)this->gaseous->d[i] == 1LL))) { continue; }
if (((I)this->kind->d[i] != KIND_PLAYER)) { 
if (((((I)this->kind->d[i] != KIND_FREE) || ((double)this->cooldown->d[i] > 0LL)) || ((I)this->marque->d[i] != MARQUE_RIEN))) { continue; }
double fx = (cx - (double)this->posX->d[i]);
double fy = (cy - (double)this->posY->d[i]);
if ((((fx * fx) + (fy * fy)) > capture2)) { continue; }
}
this->dvX->d[i] = 1LL;
n++;
double dx = (cx - (double)this->posX->d[i]);
double dy = (cy - (double)this->posY->d[i]);
double d = jsHypot((double)(dx), (double)(dy));
if ((d < 0.000001)) { continue; }
double ux = ((double)(dx) / (double)(d));
double uy = ((double)(dy) / (double)(d));
double g = jsMin((double)(1LL), (double)(((double)(d) / (double)(((p->kernelRadius * 3LL))))));
double ivx = ((ux * rappel_) * g);
double ivy = ((uy * rappel_) * g);
double vr = (((double)this->velX->d[i] * ux) + ((double)this->velY->d[i] * uy));
if ((vr < 0LL)) { 
double cut = (-vr * ((1LL - keep)));
ivx += (ux * cut);
ivy += (uy * cut);
}
this->velX->d[i] += ivx;
this->velY->d[i] += ivy;
sumX += ivx;
sumY += ivy;
} }
if ((n == 0LL)) { return; }
double mx = ((double)(sumX) / (double)(n));
double my = ((double)(sumY) / (double)(n));
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((double)this->dvX->d[i] != 1LL)) { continue; }
this->velX->d[i] -= mx;
this->velY->d[i] -= my;
} }
}

void FluidSim::lanceCorps(double vx, double vy) { 
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((I)this->kind->d[i] != KIND_PLAYER)) { continue; }
this->velX->d[i] = vx;
this->velY->d[i] = vy;
} }
this->updatePlayerStats();
}

void FluidSim::naitEnVapeur() { 
this->premiereVapeurRendue = true;
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((I)this->kind->d[i] != KIND_PLAYER)) { continue; }
this->vapor->d[i] = 1LL;
this->gaseous->d[i] = 1LL;
this->gasLink->d[i] = 1LL;
this->frost->d[i] = 0LL;
this->frozen->d[i] = 0LL;
} }
}

void FluidSim::transfoVapeur(bool sansPeage) { 
if (this->dispersed) { return; }
P<O_SimParams> p = this->params;
if (!this->premiereVapeurRendue) { 
this->premiereVapeurRendue = true;
this->dashBudget = this->dashBudgetMax;
}
if (sansPeage) { return; }
this->updatePlayerStats();
I toll = jsFloor((double)(((this->playerCount * p->vaporTollFrac) * this->vaporTollFactor)));
if ((toll <= 0LL)) { return; }
double cx = this->stats->centroidX;
double cy = this->stats->centroidY;
I stride = jsMax(1LL, jsFloor((double)(((double)(this->playerCount) / (double)(toll)))));
double v = (p->ejectSpeed * 0.85);
double dvxSum = (double)(0LL);
double dvySum = (double)(0LL);
I pris = 0LL;
I vus = 0LL;
{ I i = 0LL; for (; ((i < this->count) && (pris < toll)); i++) { 
if ((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->frozen->d[i] == 1LL))) { continue; }
vus++;
if (((vus % stride) != 0LL)) { continue; }
double ux = ((double)this->posX->d[i] - cx);
double uy = ((double)this->posY->d[i] - cy);
double d = jsHypot((double)(ux), (double)(uy));
if ((d < 0.000001)) { 
double a = std::fmod(((i * 2.399963)), ((M_PI * 2LL)));
ux = mCos((double)(a));
uy = mSin((double)(a));
} else { 
ux /= (double)(d);
uy /= (double)(d);
}
double dvx = ((this->stats->velX + (ux * v)) - (double)this->velX->d[i]);
double dvy = ((this->stats->velY + (uy * v)) - (double)this->velY->d[i]);
this->velX->d[i] += dvx;
this->velY->d[i] += dvy;
this->posX->d[i] += ((ux * p->kernelRadius) * 0.8);
this->posY->d[i] += ((uy * p->kernelRadius) * 0.8);
this->kind->d[i] = KIND_FREE;
this->cooldown->d[i] = (p->reabsorbCooldown * this->reabsorbFactor);
this->duCorps->d[i] = 2LL;
this->enPretCount++;
this->playerCount--;
dvxSum += dvx;
dvySum += dvy;
pris++;
} }
if (((pris > 0LL) && (this->playerCount > 0LL))) { 
I libres = 0LL;
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->kind->d[i] == KIND_PLAYER) && ((I)this->frozen->d[i] == 0LL))) { libres++; }
} }
if ((libres > 0LL)) { 
double rx = ((double)(-dvxSum) / (double)(libres));
double ry = ((double)(-dvySum) / (double)(libres));
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->kind->d[i] == KIND_PLAYER) && ((I)this->frozen->d[i] == 0LL))) { 
this->velX->d[i] += rx;
this->velY->d[i] += ry;
}
} }
}
}
}

double FluidSim::gasDash(double aimX, double aimY) { 
if (this->dispersed) { return (double)(0LL); }
P<O_SimParams> p = this->params;
this->updatePlayerStats();
double dx = (aimX - this->stats->centroidX);
double dy = (aimY - this->stats->centroidY);
double d = jsHypot((double)(dx), (double)(dy));
if ((d < 0.001)) { return (double)(0LL); }
dx /= (double)(d);
dy /= (double)(d);
double power = jsMin((double)(1LL), (double)(((double)(d) / (double)(jsMax((double)(1LL), (double)(p->gasDashRange))))));
I gasCount = 0LL;
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->kind->d[i] == KIND_PLAYER) && ((I)this->gaseous->d[i] == 1LL))) { gasCount++; }
} }
if ((gasCount < 3LL)) { return (double)(0LL); }
if ((this->dashBudget <= 0LL)) { 
return (double)(0LL);
}
this->dashBudget--;
double part = jsMax((double)(0LL), (double)(jsMin((double)(0.5), (double)(p->gasDashExhaust))));
I chassables = jsMax(0LL, (gasCount - 12LL));
I souffle = jsMin(chassables, jsRound((double)((gasCount * part))));
if ((souffle > 0LL)) { 
P<Arr<P<O_queue>>> queue = arr<P<O_queue>>({});
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->gaseous->d[i] != 1LL))) { continue; }
double rx = ((double)this->posX->d[i] - this->stats->centroidX);
double ry = ((double)this->posY->d[i] - this->stats->centroidY);
queue->push(({ auto o73 = neuf<O_queue>(); o73->i = i; o73->d = -(((rx * dx) + (ry * dy))); o73; }));
} }
queue->sort([&](const P<O_queue> &a, const P<O_queue> &b) -> double { return (b->d - a->d); });
double vSouffle = ((p->gasDashSpeed * power) * jsMax((double)(0LL), (double)(p->gasDashExhaustSpeed)));
{ I k = 0LL; for (; ((k < souffle) && (k < queue->length())); k++) { 
double i = queue->at(k)->i;
this->recondSeed = (((this->recondSeed * 48271LL)) % 2147483647LL);
double ecart = (((((double)(this->recondSeed) / (double)(2147483647LL)) - 0.5)) * 0.7);
double co = mCos((double)(ecart));
double si = mSin((double)(ecart));
double ex = ((-dx * co) - (-dy * si));
double ey = ((-dx * si) + (-dy * co));
this->velX->d[(I)(i)] = (ex * vSouffle);
this->velY->d[(I)(i)] = (ey * vSouffle);
this->kind->d[(I)(i)] = KIND_FREE;
this->cooldown->d[(I)(i)] = (p->reabsorbCooldown * this->reabsorbFactor);
this->duCorps->d[(I)(i)] = 0LL;
this->souffle->d[(I)(i)] = 4LL;
this->playerCount--;
} }
this->updatePlayerStats();
}
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->gaseous->d[i] != 1LL))) { continue; }
this->velX->d[i] = ((dx * p->gasDashSpeed) * power);
this->velY->d[i] = ((dy * p->gasDashSpeed) * power);
} }
if ((this->dansCourant > 0LL)) { this->ecarte(((dx * p->gasDashSpeed) * power), ((dy * p->gasDashSpeed) * power)); }
return (double)(1LL);
}

void FluidSim::applyVortex(double cx, double cy, double dt, double life) { 
P<O_SimParams> p = this->params;
double R = p->vortexRadius;
double R2 = (R * R);
double fade = ((p->vortexWindDown > 0LL) ? jsMin((double)(1LL), (double)(((double)(life) / (double)(p->vortexWindDown)))) : (double)(1LL));
double inv = ((double)(1LL) / (double)(std::sqrt((double)((1LL + (p->vortexSwirl * p->vortexSwirl))))));
double vIn = ((p->vortexPull * inv) * fade);
double vTan = (((p->vortexPull * p->vortexSwirl) * inv) * fade);
double drag = ((double)(p->vortexDrag) / (double)(jsMax((double)(0.15), (double)(fade))));
double blend = (1LL - mExp((double)((-drag * dt))));
{ I i = 0LL; for (; (i < this->count); i++) { 
double grip = (((I)this->frozen->d[i] == 1LL) ? 0.45 : (double)(1LL));
double dx = (cx - (double)this->posX->d[i]);
double dy = (cy - (double)this->posY->d[i]);
double d2 = ((dx * dx) + (dy * dy));
if (((d2 >= R2) || (d2 < 0.000001))) { continue; }
double d = std::sqrt((double)(d2));
double ux = ((double)(dx) / (double)(d));
double uy = ((double)(dy) / (double)(d));
double rim = jsMin((double)(1LL), (double)((((1LL - ((double)(d) / (double)(R)))) * 2LL)));
double settle = jsMin((double)(1LL), (double)(((double)(d) / (double)(((R * 0.08))))));
double tanScale = jsMin((double)(1LL), (double)(((double)(d) / (double)(((R * 0.5))))));
double tx = (((((ux * vIn) * settle) - ((uy * vTan) * tanScale))) * rim);
double ty = (((((uy * vIn) * settle) + ((ux * vTan) * tanScale))) * rim);
this->velX->d[i] += ((((tx - (double)this->velX->d[i])) * blend) * grip);
this->velY->d[i] += ((((ty - (double)this->velY->d[i])) * blend) * grip);
} }
}

void FluidSim::applyExitSuction(double cx, double cy, double dt) { 
P<O_SimParams> p = this->params;
double R = (p->exitRadius * this->exitRadiusFactor);
this->mouthX = cx;
this->mouthY = cy;
this->drainOn = ((R > 0LL) && (p->exitPull > 0LL));
if (!this->drainOn) { return; }
double R2 = (R * R);
double inv = ((double)(1LL) / (double)(std::sqrt((double)((1LL + (p->exitSwirl * p->exitSwirl))))));
double blend = (1LL - mExp((double)((-4LL * dt))));
{ I i = 0LL; for (; (i < this->count); i++) { 
double dx = (cx - (double)this->posX->d[i]);
double dy = (cy - (double)this->posY->d[i]);
double d2 = ((dx * dx) + (dy * dy));
if (((d2 >= R2) || (d2 < 0.000001))) { continue; }
double d = std::sqrt((double)(d2));
double ux = ((double)(dx) / (double)(d));
double uy = ((double)(dy) / (double)(d));
double rim = jsMin((double)(1LL), (double)((((1LL - ((double)(d) / (double)(R)))) * 2LL)));
if (((I)this->frozen->d[i] == 1LL)) { 
double boost = (1LL + (1.5 * ((1LL - ((double)(d) / (double)(R))))));
double vIn = (((p->exitPull * inv) * boost) * rim);
double grip = (1LL - mExp((double)((((-4LL * p->exitIceGrip) * this->priseSasGlaceFactor) * dt))));
this->velX->d[i] += ((((ux * vIn) - (double)this->velX->d[i])) * grip);
this->velY->d[i] += ((((uy * vIn) - (double)this->velY->d[i])) * grip);
continue;
}
double boost = ((1LL + (1.5 * ((1LL - ((double)(d) / (double)(R)))))) + (1.5 * ((1LL - jsMin((double)(1LL), (double)(((double)(d) / (double)(((R * 0.3))))))))));
double vIn = ((p->exitPull * inv) * boost);
double vTan = ((p->exitPull * p->exitSwirl) * inv);
double t0 = jsMin((double)(1LL), (double)(((double)(d) / (double)(((R * 0.5))))));
double tanScale = (t0 * t0);
double tx = ((((ux * vIn) - ((uy * vTan) * tanScale))) * rim);
double ty = ((((uy * vIn) + ((ux * vTan) * tanScale))) * rim);
this->velX->d[i] += (((tx - (double)this->velX->d[i])) * blend);
this->velY->d[i] += (((ty - (double)this->velY->d[i])) * blend);
} }
double swallowR = (p->kernelRadius * 2.8);
double swallowR2 = (swallowR * swallowR);
I i = 0LL;
while ((i < this->count)) { 
double dx = (cx - (double)this->posX->d[i]);
double dy = (cy - (double)this->posY->d[i]);
if ((((dx * dx) + (dy * dy)) < swallowR2)) { 
if (((I)this->frozen->d[i] == 1LL)) { this->swallowedIce++; }
this->removeParticle((double)(i));
this->swallowed++;
continue;
}
i++;
}
}

void FluidSim::applyAspirationVide(double cx, double cy, double dt, double force, double debit) { if (estNul(debit)) debit = INFINI;
if ((force <= 0LL)) { return; }
I R = VIDE_PORTEE;
I R2 = (R * R);
double vIn0 = (VIDE_COURANT * force);
double vTan0 = (vIn0 * 0.6);
double blend = (1LL - mExp((double)(((-6LL * force) * dt))));
{ I i = 0LL; for (; (i < this->count); i++) { 
double dx = (cx - (double)this->posX->d[i]);
double dy = (cy - (double)this->posY->d[i]);
double d2 = ((dx * dx) + (dy * dy));
if ((((d2 >= R2) && ((I)this->kind->d[i] != KIND_PLAYER)) || (d2 < 0.000001))) { continue; }
double d = std::sqrt((double)(d2));
double ux = ((double)(dx) / (double)(d));
double uy = ((double)(dy) / (double)(d));
double pres = (1LL - jsMin((double)(1LL), (double)(((double)(d) / (double)(R)))));
double vIn = (vIn0 * ((1LL + (2LL * pres))));
double t0 = jsMin((double)(1LL), (double)(((double)(d) / (double)(((R * 0.4))))));
double vTan = ((vTan0 * t0) * t0);
double tx = ((ux * vIn) - (uy * vTan));
double ty = ((uy * vIn) + (ux * vTan));
double grip = (((I)this->frozen->d[i] == 1LL) ? 0.7 : (double)(1LL));
this->velX->d[i] += ((((tx - (double)this->velX->d[i])) * blend) * grip);
this->velY->d[i] += ((((ty - (double)this->velY->d[i])) * blend) * grip);
} }
double swallowR = (this->params->kernelRadius * 2.8);
double swallowR2 = (swallowR * swallowR);
this->videCarry = jsMin((double)(this->count), (double)((this->videCarry + ((debit * force) * dt))));
I i = 0LL;
while (((i < this->count) && (this->videCarry >= 1LL))) { 
double dx = (cx - (double)this->posX->d[i]);
double dy = (cy - (double)this->posY->d[i]);
if ((((dx * dx) + (dy * dy)) < swallowR2)) { 
this->removeParticle((double)(i));
this->perdusVide++;
this->videCarry--;
continue;
}
i++;
}
if ((this->playerCount < 2LL)) { this->dispersed = true; }
}

void FluidSim::applyChasse(const P<O_ChasseDef> &c, double dt) { 
double rad = ((double)(((c->angle * M_PI))) / (double)(180LL));
double allure = ({ double t74 = c->allure; estNul(t74) ? double((double)(CHASSE_ALLURE_DEFAUT)) : t74; });
double tx = (mCos((double)(rad)) * allure);
double ty = (mSin((double)(rad)) * allure);
double blend = (1LL - mExp((double)((-6LL * dt))));
double grip = (1LL - mExp((double)((-2.5 * dt))));
double ux = mCos((double)(rad));
double uy = mSin((double)(rad));
double mx = this->stats->centroidX;
double my = this->stats->centroidY;
double ecart = ((this->ecartY * ux) - (this->ecartX * uy));
if (((((mx >= c->minX) && (mx <= c->maxX)) && (my >= c->minY)) && (my <= c->maxY))) { 
this->dansCourant = 2LL;
this->ecartX = (-uy * ecart);
this->ecartY = (ux * ecart);
}
bool devie = (ecart != 0LL);
double jx = (tx - (uy * ecart));
double jy = (ty + (ux * ecart));
{ I i = 0LL; for (; (i < this->count); i++) { 
double x = (double)this->posX->d[i];
double y = (double)this->posY->d[i];
if (((((x < c->minX) || (x > c->maxX)) || (y < c->minY)) || (y > c->maxY))) { continue; }
if ((this->abrite && ((I)this->kind->d[i] == KIND_PLAYER))) { continue; }
double k = (((I)this->frozen->d[i] == 1LL) ? grip : blend);
if (((devie && ((I)this->kind->d[i] == KIND_PLAYER)) && ((I)this->frozen->d[i] != 1LL))) { 
this->velX->d[i] += (((jx - (double)this->velX->d[i])) * k);
this->velY->d[i] += (((jy - (double)this->velY->d[i])) * k);
continue;
}
this->velX->d[i] += (((tx - (double)this->velX->d[i])) * k);
this->velY->d[i] += (((ty - (double)this->velY->d[i])) * k);
} }
}

double FluidSim::lanceEclat(double aimX, double aimY, double part, double marque, double numero) { if (estNul(part)) part = this->params->glaceTir;
if (estNul(marque)) marque = (double)(MARQUE_RIEN);

P<O_SimParams> p = this->params;
if ((this->dispersed || (part <= 0LL))) { return (double)(0LL); }
this->updatePlayerStats();
I joueur = 0LL;
I geles = 0LL;
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((I)this->kind->d[i] != KIND_PLAYER)) { continue; }
joueur++;
if (((I)this->frozen->d[i] == 1LL)) { geles++; }
} }
if (((joueur == 0LL) || (geles < joueur))) { return (double)(0LL); }
double dx = (aimX - this->stats->centroidX);
double dy = (aimY - this->stats->centroidY);
double d = jsHypot((double)(dx), (double)(dy));
if ((d < 0.001)) { return (double)(0LL); }
dx /= (double)(d);
dy /= (double)(d);
double power = jsMin((double)(1LL), (double)(((double)(d) / (double)(jsMax((double)(1LL), (double)(p->gasDashRange))))));
I n = jsMax(ECLAT_MIN, jsRound((double)((joueur * part))));
n = jsMin(n, (joueur - ECLAT_MIN));
if ((n < 1LL)) { return (double)(0LL); }
P<Arr<P<O_front>>> front = arr<P<O_front>>({});
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((I)this->kind->d[i] != KIND_PLAYER)) { continue; }
double rx = ((double)this->posX->d[i] - this->stats->centroidX);
double ry = ((double)this->posY->d[i] - this->stats->centroidY);
front->push(({ auto o75 = neuf<O_front>(); o75->i = i; o75->s = ((rx * dx) + (ry * dy)); o75; }));
} }
front->sort([&](const P<O_front> &a, const P<O_front> &b) -> double { return (b->s - a->s); });
double recul = ((p->linkRadiusFactor * p->kernelRadius) * 2.2);
double vx = (this->stats->velX + ((dx * p->glaceTirVitesse) * power));
double vy = (this->stats->velY + ((dy * p->glaceTirVitesse) * power));
{ I k = 0LL; for (; (k < n); k++) { 
double i = front->at(k)->i;
this->kind->d[(I)(i)] = KIND_FREE;
this->playerCount--;
this->cooldown->d[(I)(i)] = 0LL;
this->marque->d[(I)(i)] = marque;
this->place->d[(I)(i)] = numero;
this->posX->d[(I)(i)] += (dx * recul);
this->posY->d[(I)(i)] += (dy * recul);
this->prdX->d[(I)(i)] = (double)this->posX->d[(I)(i)];
this->prdY->d[(I)(i)] = (double)this->posY->d[(I)(i)];
this->velX->d[(I)(i)] = vx;
this->velY->d[(I)(i)] = vy;
} }
this->iceDirty = true;
this->updatePlayerStats();
return (double)(n);
}

P<Arr<P<O_touchesMires>>> FluidSim::touchesMires(const P<Arr<P<O_mires>>> &mires) { 
P<Arr<P<O_touchesMires>>> out = arr<P<O_touchesMires>>({});
if ((((mires->length() == 0LL) || this->iceDirty) || (this->iceComps == 0LL))) { return out; }
I n = this->count;
P<TA<int32_t>> labels = this->iceLabels;
double blocs = this->iceComps;
P<TA<int32_t>> touche = neuf<TA<int32_t>>(blocs)->fill(-1LL);
P<TA<uint8_t>> duCorps = neuf<TA<uint8_t>>(blocs);
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)this->frozen->d[i] != 1LL)) { continue; }
I c = (I)labels->d[i];
if (((c < 0LL) || (c >= blocs))) { continue; }
if (((I)this->kind->d[i] == KIND_PLAYER)) { 
duCorps->d[c] = 1LL;
continue;
}
if (((I)touche->d[c] >= 0LL)) { continue; }
{ I m = 0LL; for (; (m < mires->length()); m++) { 
double ddx = ((double)this->posX->d[i] - mires->at(m)->x);
double ddy = ((double)this->posY->d[i] - mires->at(m)->y);
if ((((ddx * ddx) + (ddy * ddy)) <= (mires->at(m)->r * mires->at(m)->r))) { 
touche->d[c] = m;
break;
}
} }
} }
P<TA<int32_t>> taille = neuf<TA<int32_t>>(blocs);
P<TA<double>> sx = neuf<TA<double>>(blocs);
P<TA<double>> sy = neuf<TA<double>>(blocs);
{ I i = 0LL; for (; (i < n); i++) { 
if ((((I)this->frozen->d[i] != 1LL) || ((I)this->kind->d[i] == KIND_PLAYER))) { continue; }
I c = (I)labels->d[i];
if (((((c < 0LL) || (c >= blocs)) || ((I)touche->d[c] < 0LL)) || ((I)duCorps->d[c] == 1LL))) { continue; }
taille->d[c]++;
sx->d[c] += (double)this->posX->d[i];
sy->d[c] += (double)this->posY->d[i];
} }
{ I c = 0LL; for (; (c < blocs); c++) { 
if (((((I)touche->d[c] < 0LL) || ((I)duCorps->d[c] == 1LL)) || ((I)taille->d[c] == 0LL))) { continue; }
out->push(({ auto o76 = neuf<O_touchesMires>(); o76->mire = (double)((I)touche->d[c]); o76->taille = (double)((I)taille->d[c]); o76->x = ((double)((double)sx->d[c]) / (double)((I)taille->d[c])); o76->y = ((double)((double)sy->d[c]) / (double)((I)taille->d[c])); o76; }));
} }
if ((out->length() == 0LL)) { return out; }
{ I i = (n - 1LL); for (; (i >= 0LL); i--) { 
if ((((I)this->frozen->d[i] != 1LL) || ((I)this->kind->d[i] == KIND_PLAYER))) { continue; }
I c = (I)labels->d[i];
if (((((c < 0LL) || (c >= blocs)) || ((I)touche->d[c] < 0LL)) || ((I)duCorps->d[c] == 1LL))) { continue; }
this->removeParticle((double)(i));
} }
return out;
}

void FluidSim::applyPuits(const P<Arr<P<O_PuitsDef>>> &puits, double dt) { 
if ((puits->length() == 0LL)) { return; }
P<O_Accel> acc = this->accPuits;
I n = this->count;
auto d77 = this; P<TA<uint8_t>> frozen = d77->frozen; P<TA<float>> velX = d77->velX; P<TA<float>> velY = d77->velY; P<TA<float>> posX = d77->posX; P<TA<float>> posY = d77->posY; 
double blocs = this->iceComps;
bool glace = false;
if ((!this->iceDirty && (blocs > 0LL))) { 
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)frozen->d[i] == 1LL)) { 
glace = true;
break;
}
} }
}
if (glace) { 
P<TA<float>> ax = this->puitsAxSum;
P<TA<float>> ay = this->puitsAySum;
P<TA<int32_t>> cnt = this->puitsCnt;
ax->fill(0LL, 0LL, blocs);
ay->fill(0LL, 0LL, blocs);
cnt->fill(0LL, 0LL, blocs);
P<TA<int32_t>> labels = this->iceLabels;
{ I i = 0LL; for (; (i < n); i++) { 
acc->ax = (double)(0LL);
acc->ay = (double)(0LL);
bool agit = accelerationPuits(puits, (double)posX->d[i], (double)posY->d[i], acc);
if (((I)frozen->d[i] == 1LL)) { 
I c = (I)labels->d[i];
if (((c >= 0LL) && (c < blocs))) { 
ax->d[c] += acc->ax;
ay->d[c] += acc->ay;
cnt->d[c]++;
continue;
}
}
if (!agit) { continue; }
velX->d[i] += (acc->ax * dt);
velY->d[i] += (acc->ay * dt);
} }
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)frozen->d[i] != 1LL)) { continue; }
I c = (I)labels->d[i];
if ((((c < 0LL) || (c >= blocs)) || ((I)cnt->d[c] == 0LL))) { continue; }
velX->d[i] += ((((double)((double)ax->d[c]) / (double)((I)cnt->d[c]))) * dt);
velY->d[i] += ((((double)((double)ay->d[c]) / (double)((I)cnt->d[c]))) * dt);
} }
return;
}
{ I i = 0LL; for (; (i < n); i++) { 
acc->ax = (double)(0LL);
acc->ay = (double)(0LL);
if (!accelerationPuits(puits, (double)posX->d[i], (double)posY->d[i], acc)) { continue; }
velX->d[i] += (acc->ax * dt);
velY->d[i] += (acc->ay * dt);
} }
}

P<FluidSim> FluidSim::copiePourPrevision() {
  auto c = neuf<FluidSim>(params, bounds, capacity);
  c->setLevel(baseBoxes, spongeDefs);
  c->coupelles = coupelles->template map<P<O_CoupelleSim>>([](const P<O_CoupelleSim> &k) { auto o = neuf<O_CoupelleSim>(); copie(*o, *k); return o; });
  if (boxes != baseBoxes) c->setDoors(boxes->slice(baseBoxes->length()));
  for (I k = 0; k < sponges->length() && k < c->sponges->length(); k++) c->sponges->at(k)->saturation->d = sponges->at(k)->saturation->d;
  c->count = count;
  #define C_(x) c->x->d = x->d;
  C_(posX) C_(posY) C_(prdX) C_(prdY) C_(velX) C_(velY) C_(cooldown) C_(frost) C_(vapor) C_(ionise) C_(gasLink) C_(contactTime)
  C_(contactNX) C_(contactNY) C_(contactVn) C_(souffle) C_(place) C_(kind) C_(frozen) C_(gaseous) C_(welded) C_(duCorps) C_(labels) C_(iceLabels) C_(contactMat) C_(marque)
  #undef C_
  #define C_(x) c->x = x;
  C_(baseVolume) C_(playerCount) C_(freezeIntent) C_(gasIntent) C_(dashBudget) C_(dashBudgetMax) C_(chill) C_(exitRadiusFactor) C_(reabsorbFactor)
  C_(vaporTollFactor) C_(iceBounceFactor) C_(spongeGripFactor) C_(criticalFactor) C_(basculeFactor) C_(perteGazFactor) C_(perteGrilleFactor)
  C_(priseSasGlaceFactor) C_(glisseGlaceFactor) C_(gelTenace) C_(figes) C_(corpsDansFige) C_(abrite) C_(jetVitesseFactor) C_(jetDebitFactor)
  #undef C_
  c->iceDirty = true;
  c->relabel();
  return c;
}

void FluidSim::reorderByCell() { 
I n = this->count;
P<TA<int32_t>> perm = this->reorderPerm;
this->grid->build(this->posX, this->posY, (double)(n));
this->grid->copyOrder(perm);
P<TA<float>> f = this->reorderScratch;
auto permuteF = [&](const P<TA<float>> &a) -> void { 
{ I i = 0LL; for (; (i < n); i++) { f->d[i] = (double)a->d[(I)perm->d[i]]; } }
a->set(f->subarray(0LL, n));
};
auto permuteI = [&](const auto &a) -> void { 
{ I i = 0LL; for (; (i < n); i++) { f->d[i] = (I)a->d[(I)perm->d[i]]; } }
{ I i = 0LL; for (; (i < n); i++) { a->d[i] = (double)f->d[i]; } }
};
permuteF(this->posX);
permuteF(this->posY);
permuteF(this->prdX);
permuteF(this->prdY);
permuteF(this->velX);
permuteF(this->velY);
permuteF(this->cooldown);
permuteF(this->frost);
permuteF(this->vapor);
permuteF(this->ionise);
permuteF(this->gasLink);
permuteF(this->contactTime);
permuteF(this->contactNX);
permuteF(this->contactNY);
permuteF(this->contactVn);
permuteI(this->kind);
permuteI(this->frozen);
permuteI(this->gaseous);
permuteI(this->welded);
permuteF(this->souffle);
permuteI(this->duCorps);
permuteI(this->marque);
permuteF(this->place);
permuteI(this->labels);
permuteI(this->iceLabels);
permuteI(this->contactMat);
this->iceDirty = true;
}

void FluidSim::step(double dt) { 
if ((this->dansCourant > 0LL)) { 
this->dansCourant--;
this->ecartTenu -= dt;
double reste = ((this->ecartTenu > 0LL) ? (double)(1LL) : mExp((double)(((double)(-dt) / (double)(ECART_DUREE)))));
this->ecartX *= reste;
this->ecartY *= reste;
} else { this->ecartX = this->ecartY = (double)(0LL); }
this->refreshDerived();
P<O_SimParams> p = this->params;
I n = this->count;
if ((n == 0LL)) { return; }
if ((this->rass->actif && !this->rass->vu)) { this->finRassemble(); }
this->rass->vu = false;
if (((n >= 128LL) && ((this->stepIndex % 30LL) == 0LL))) { this->reorderByCell(); }
auto d78 = this; P<TA<float>> posX = d78->posX; P<TA<float>> posY = d78->posY; P<TA<float>> prdX = d78->prdX; P<TA<float>> prdY = d78->prdY; P<TA<float>> velX = d78->velX; P<TA<float>> velY = d78->velY; P<TA<float>> lambda = d78->lambda; P<TA<float>> dpX = d78->dpX; P<TA<float>> dpY = d78->dpY; P<TA<float>> dvX = d78->dvX; P<TA<float>> dvY = d78->dvY; P<TA<float>> density = d78->density; 
P<O_Kernels> k = this->kernels;
double h = k->h;
double h2 = k->h2;
double rho0 = this->restDensity;
double invRho0 = ((double)(1LL) / (double)(rho0));
P<SpatialGrid> grid = this->grid;
P<TA<uint8_t>> frozen = this->frozen;
{ I i = 0LL; for (; (i < n); i++) { 
prdX->d[i] = ((double)posX->d[i] + ((double)velX->d[i] * dt));
prdY->d[i] = ((double)posY->d[i] + ((double)velY->d[i] * dt));
} }
I liquides = 0LL;
I gazeux = 0LL;
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)this->gaseous->d[i] == 1LL)) { gazeux++; } else { if (((I)frozen->d[i] == 0LL)) { liquides++; } }
} }
bool phasePalet = (liquides == 0LL);
double dq = (p->sCorrDq * h);
double wDq = k->w((dq * dq));
double invWDq = ((wDq > 0LL) ? ((double)(1LL) / (double)(wDq)) : (double)(0LL));
grid->build(prdX, prdY, (double)(n));
P<TA<int32_t>> nbStart = this->nbStart;
P<TA<int32_t>> nbList = this->nbList;
P<TA<float>> pairDx = this->pairDx;
P<TA<float>> pairDy = this->pairDy;
P<TA<float>> pairW = this->pairW;
P<TA<float>> pairC = this->pairC;
bool besoinVoisins = (!phasePalet || (gazeux > 0LL));
double reach = (h * 1.15);
P<Exclu> wasm = ((this->moteurWasm && besoinVoisins) ? this->noyauxWasm : P<Exclu>(nul));
if (besoinVoisins) { 
double cursor = (double)(0LL);
{ I i = 0LL; for (; (i < n); i++) { 
nbStart->d[i] = cursor;
cursor = grid->collect(prdX, prdY, (double)prdX->d[i], (double)prdY->d[i], reach, (double)(i), nbList, cursor, (double)(MAX_NEIGHBORS));
} }
nbStart->d[n] = cursor;
}
double selfRho = (((k->poly6Coeff * h2) * h2) * h2);
I sCorrNInt = ((jsAbs((double)((p->sCorrN - jsRound((double)(p->sCorrN))))) < 1e-9) ? jsRound((double)(p->sCorrN)) : 0LL);
P<TA<uint8_t>> gaseous = this->gaseous;
;
{ I iter = 0LL; for (; (iter < (((phasePalet || vrai(wasm)) ? (double)(0LL) : p->solverIterations))); iter++) { 
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)gaseous->d[i] == 1LL)) { 
density->d[i] = selfRho;
lambda->d[i] = 0LL;
continue;
}
double xi = (double)prdX->d[i];
double yi = (double)prdY->d[i];
double rho = selfRho;
double sumGradX = (double)(0LL);
double sumGradY = (double)(0LL);
double sumGrad2 = (double)(0LL);
I end = (I)nbStart->d[(i + 1LL)];
{ I e = (I)nbStart->d[i]; for (; (e < end); e++) { 
I j = (I)nbList->d[e];
if (((I)gaseous->d[j] == 1LL)) { 
pairW->d[e] = 0LL;
pairC->d[e] = 0LL;
continue;
}
double dx = (xi - (double)prdX->d[j]);
double dy = (yi - (double)prdY->d[j]);
double r2 = ((dx * dx) + (dy * dy));
if ((r2 >= h2)) { 
pairW->d[e] = 0LL;
pairC->d[e] = 0LL;
continue;
}
double t = (h2 - r2);
double w = (((k->poly6Coeff * t) * t) * t);
rho += w;
double r = std::sqrt((double)(r2));
if ((r < 0.000001)) { 
pairW->d[e] = 0LL;
pairC->d[e] = 0LL;
continue;
}
double tg = (h - r);
double c = ((double)((((k->spikyGradCoeff * tg) * tg))) / (double)(r));
pairDx->d[e] = dx;
pairDy->d[e] = dy;
pairW->d[e] = w;
pairC->d[e] = c;
double gx = ((c * dx) * invRho0);
double gy = ((c * dy) * invRho0);
sumGradX += gx;
sumGradY += gy;
sumGrad2 += ((gx * gx) + (gy * gy));
} }
density->d[i] = rho;
double C = ((rho * invRho0) - 1LL);
double denom = (((sumGrad2 + (sumGradX * sumGradX)) + (sumGradY * sumGradY)) + p->epsilonLambda);
lambda->d[i] = ((double)(-C) / (double)(denom));
} }
double maxPairDp = (p->maxDeltaPFactor * h);
double maxPairDp2 = (maxPairDp * maxPairDp);
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)gaseous->d[i] == 1LL)) { 
dpX->d[i] = 0LL;
dpY->d[i] = 0LL;
continue;
}
double li = (double)lambda->d[i];
double dx0 = (double)(0LL);
double dy0 = (double)(0LL);
I end = (I)nbStart->d[(i + 1LL)];
{ I e = (I)nbStart->d[i]; for (; (e < end); e++) { 
double c = (double)pairC->d[e];
if ((c == 0LL)) { continue; }
double ratio = ((double)pairW->d[e] * invWDq);
double powed = nul;
if ((sCorrNInt > 0LL)) { 
powed = ratio;
{ I q = 1LL; for (; (q < sCorrNInt); q++) { powed *= ratio; } }
} else { 
powed = mPow((double)(ratio), (double)(p->sCorrN));
}
double sCorr = (-p->sCorrK * powed);
double scale = ((((li + (double)lambda->d[(I)nbList->d[e]]) + sCorr)) * invRho0);
double px = ((scale * c) * (double)pairDx->d[e]);
double py = ((scale * c) * (double)pairDy->d[e]);
double m2 = ((px * px) + (py * py));
if ((m2 > maxPairDp2)) { 
double s = ((double)(maxPairDp) / (double)(std::sqrt((double)(m2))));
px *= s;
py *= s;
}
dx0 += px;
dy0 += py;
} }
dpX->d[i] = dx0;
dpY->d[i] = dy0;
} }
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)frozen->d[i] == 1LL)) { continue; }
prdX->d[i] += (double)dpX->d[i];
prdY->d[i] += (double)dpY->d[i];
} }
} }
this->resolveObstacles(dt);
if ((this->figes > 0LL)) { this->butteAuxFiges(dt); }
P<O_Bounds> b = this->bounds;
double inset = (p->particleSpacing * 0.5);
{ I i = 0LL; for (; (i < n); i++) { 
I nx = 0LL;
I ny = 0LL;
if (((double)prdX->d[i] < (b->minX + inset))) { 
prdX->d[i] = (b->minX + inset);
nx = 1LL;
} else { if (((double)prdX->d[i] > (b->maxX - inset))) { 
prdX->d[i] = (b->maxX - inset);
nx = -1LL;
} }
if (((double)prdY->d[i] < (b->minY + inset))) { 
prdY->d[i] = (b->minY + inset);
ny = 1LL;
} else { if (((double)prdY->d[i] > (b->maxY - inset))) { 
prdY->d[i] = (b->maxY - inset);
ny = -1LL;
} }
if ((((nx != 0LL) || (ny != 0LL)) && ((I)frozen->d[i] == 1LL))) { 
double inv = ((double)(1LL) / (double)(jsHypot((double)(nx), (double)(ny))));
this->contactMat->d[i] = MAT_WALL;
this->contactNX->d[i] = (nx * inv);
this->contactNY->d[i] = (ny * inv);
}
} }
double invDt = ((double)(1LL) / (double)(dt));
double maxV = p->maxSpeed;
double maxV2 = (maxV * maxV);
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)frozen->d[i] == 1LL)) { continue; }
double vx = ((((double)prdX->d[i] - (double)posX->d[i])) * invDt);
double vy = ((((double)prdY->d[i] - (double)posY->d[i])) * invDt);
double v2 = ((vx * vx) + (vy * vy));
if ((v2 > maxV2)) { 
double s = ((double)(maxV) / (double)(std::sqrt((double)(v2))));
vx *= s;
vy *= s;
}
velX->d[i] = vx;
velY->d[i] = vy;
} }
this->applyMaterialVelocities(dt);
if (((p->xsphC > 0LL) && !phasePalet)) { 
{ I i = 0LL; for (; (i < n); i++) { 
if ((((I)frozen->d[i] == 1LL) || ((I)gaseous->d[i] == 1LL))) { 
dvX->d[i] = 0LL;
dvY->d[i] = 0LL;
continue;
}
double xi = (double)prdX->d[i];
double yi = (double)prdY->d[i];
double vxi = (double)velX->d[i];
double vyi = (double)velY->d[i];
double ax = (double)(0LL);
double ay = (double)(0LL);
I end = (I)nbStart->d[(i + 1LL)];
{ I e = (I)nbStart->d[i]; for (; (e < end); e++) { 
I j = (I)nbList->d[e];
if (((I)gaseous->d[j] == 1LL)) { continue; }
double dx = (xi - (double)prdX->d[j]);
double dy = (yi - (double)prdY->d[j]);
double r2 = ((dx * dx) + (dy * dy));
if ((r2 >= h2)) { continue; }
double t = (h2 - r2);
double w = (((k->poly6Coeff * t) * t) * t);
ax += ((((double)velX->d[j] - vxi)) * w);
ay += ((((double)velY->d[j] - vyi)) * w);
} }
dvX->d[i] = ((ax * p->xsphC) * invRho0);
dvY->d[i] = ((ay * p->xsphC) * invRho0);
} }
{ I i = 0LL; for (; (i < n); i++) { 
velX->d[i] += (double)dvX->d[i];
velY->d[i] += (double)dvY->d[i];
} }
}
this->icePass(dt);
this->applyGasDynamics(dt);
this->fadeIonise(dt);
{ I i = 0LL; for (; (i < n); i++) { 
posX->d[i] = (double)prdX->d[i];
posY->d[i] = (double)prdY->d[i];
if (((double)this->cooldown->d[i] > 0LL)) { this->cooldown->d[i] -= dt; }
} }
this->processCold(dt);
this->applyCondenseRegroup(dt);
this->applyStrayRecall(dt);
this->processGasCosts(dt);
this->processRecondensation(dt);
if ((this->sponges->length() > 0LL)) { this->processSponges(dt); }
if ((this->coupelles->length() > 0LL)) { this->processCoupelles(dt); }
this->stepIndex++;
if (((this->stepIndex % jsMax(1LL, jsRound((double)(p->componentEvery)))) == 0LL)) { 
this->relabel();
}
if ((this->belowCritical && !this->dispersed)) { 
this->criticalTimer += dt;
} else { if (!this->belowCritical) { 
this->criticalTimer = (double)(0LL);
} }
}

void FluidSim::processGasCosts(double dt) { 
P<O_SimParams> p = this->params;
bool anyPlayerGas = false;
I inMesh = 0LL;
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((I)this->gaseous->d[i] != 1LL)) { continue; }
if (((I)this->kind->d[i] == KIND_PLAYER)) { 
anyPlayerGas = true;
if ((this->hasSurchauffeur && (this->dashBudget < this->dashBudgetMax))) { 
double bi = this->surchauffeurFrole((double)this->posX->d[i], (double)this->posY->d[i]);
if (((bi >= 0LL) && !this->surchauffesVides->has(bi))) { 
this->surchauffesVides->add(bi);
this->dashBudget++;
}
}
}
if ((this->hasGrille && this->grilleAt((double)this->posX->d[i], (double)this->posY->d[i]))) { inMesh++; }
} }
if ((inMesh > 0LL)) { this->grilleCarry += (((inMesh * p->grilleGasLoss) * this->perteGrilleFactor) * dt); } else { this->grilleCarry = (double)(0LL); }
while ((this->grilleCarry >= 1LL)) { 
this->grilleCarry -= 1LL;
I pick = -1LL;
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((I)this->gaseous->d[i] != 1LL)) { continue; }
if (this->grilleAt((double)this->posX->d[i], (double)this->posY->d[i])) { 
pick = i;
break;
}
} }
if (((pick < 0LL) || (((I)this->kind->d[pick] == KIND_PLAYER) && (this->playerCount <= 2LL)))) { break; }
this->removeParticle((double)(pick));
this->vaporBank++;
}
if (anyPlayerGas) { this->gasIdleCarry += ((p->gasIdleLossRate * this->perteGazFactor) * dt); } else { this->gasIdleCarry = (double)(0LL); }
while (((this->gasIdleCarry >= 1LL) && (this->playerCount > 2LL))) { 
this->gasIdleCarry -= 1LL;
I worst = -1LL;
double worstD2 = (double)(-1LL);
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->gaseous->d[i] != 1LL))) { continue; }
double dx = ((double)this->posX->d[i] - this->stats->centroidX);
double dy = ((double)this->posY->d[i] - this->stats->centroidY);
double d2 = ((dx * dx) + (dy * dy));
if ((d2 > worstD2)) { 
worstD2 = d2;
worst = i;
}
} }
if ((worst < 0LL)) { break; }
this->removeParticle((double)(worst));
this->vaporBank++;
}
}

void FluidSim::processRecondensation(double dt) { 
P<O_SimParams> p = this->params;
if ((((this->coldBoxes->length() == 0LL) || (this->vaporBank < 1LL)) || (p->recondRate <= 0LL))) { return; }
this->recondCarry += (p->recondRate * dt);
while ((((this->recondCarry >= 1LL) && (this->vaporBank >= 1LL)) && (this->count < this->capacity))) { 
this->recondCarry -= 1LL;
this->vaporBank -= 1LL;
this->recondYield += jsMin((double)(0.92), (double)(((p->recondFraction + (0.25 * this->chill)) + this->recondBonus)));
if ((this->recondYield < 1LL)) { continue; }
this->recondYield -= 1LL;
this->recondSeed = (((this->recondSeed * 48271LL)) % 2147483647LL);
double r1 = ((double)(this->recondSeed) / (double)(2147483647LL));
this->recondSeed = (((this->recondSeed * 48271LL)) % 2147483647LL);
double r2 = ((double)(this->recondSeed) / (double)(2147483647LL));
P<O_ObstacleBox> b = this->coldBoxes->at((jsFloor((double)((r1 * this->coldBoxes->length()))) % this->coldBoxes->length()));
double dist = (((p->coldBand * ((1LL + (p->chillColdGrowth * this->chill)))) * 1.12) + p->particleSpacing);
double x = nul;
double y = nul;
if ((vrai(b->angle) || vrai(b->forme))) { 
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
double th = ((r2 * M_PI) * 2LL);
double rayon = (((double)(jsHypot((double)((b->maxX - b->minX)), (double)((b->maxY - b->minY)))) / (double)(2LL)) + dist);
x = (cx + (rayon * mCos((double)(th))));
y = (cy + (rayon * mSin((double)(th))));
P<O_FormeContact> cp = this->scratchCP;
{ I k = 0LL; for (; (k < 3LL); k++) { 
boxContact(x, y, b, cp);
x += (cp->nx * ((dist - cp->dist)));
y += (cp->ny * ((dist - cp->dist)));
} }
} else { if (((b->maxX - b->minX) > (b->maxY - b->minY))) { 
x = (b->minX + (r2 * ((b->maxX - b->minX))));
y = ((r1 > 0.5) ? (b->maxY + dist) : (b->minY - dist));
} else { 
x = ((r1 > 0.5) ? (b->maxX + dist) : (b->minX - dist));
y = (b->minY + (r2 * ((b->maxY - b->minY))));
} }
this->addParticle(x, y, (double)(KIND_FREE));
this->roseePerlee++;
}
}

bool FluidSim::grilleAt(double x, double y) { 
{ auto f79 = this->grilleBoxes; for (I i_f79 = 0; i_f79 < f79->taille(); i_f79++) { P<O_ObstacleBox> b = f79->elem(i_f79); { 
if (dansBoite(b, x, y)) { return true; }
} } }
return false;
}

void FluidSim::applyCondenseRegroup(double dt) { 
P<O_SimParams> p = this->params;
if (((p->condenseRegroup <= 0LL) || (this->playerCount == 0LL))) { return; }
double cx = this->stats->centroidX;
double cy = this->stats->centroidY;
{ I i = 0LL; for (; (i < this->count); i++) { 
double v = jsMax((double)((double)this->vapor->d[i]), (double)((double)this->gasLink->d[i]));
if (((v <= 0.02) || ((I)this->frozen->d[i] == 1LL))) { continue; }
if ((this->gasIntent && ((I)this->kind->d[i] == KIND_PLAYER))) { continue; }
if ((((I)this->kind->d[i] != KIND_PLAYER) && (((double)this->souffle->d[i] > 0LL) || ((double)this->cooldown->d[i] > 0LL)))) { continue; }
if (((this->hasHeat && ((I)this->gaseous->d[i] == 0LL)) && (this->heatExposureAt((double)this->posX->d[i], (double)this->posY->d[i]) > 0LL))) { continue; }
double dx = (cx - (double)this->posX->d[i]);
double dy = (cy - (double)this->posY->d[i]);
double d = jsHypot((double)(dx), (double)(dy));
if ((d < 0.001)) { continue; }
double ux = ((double)(dx) / (double)(d));
double uy = ((double)(dy) / (double)(d));
double vTarget = jsMin((double)(p->condenseRegroup), (double)(d));
double vRadial = (((double)this->velX->d[i] * ux) + ((double)this->velY->d[i] * uy));
double k = jsMin((double)(1LL), (double)(((6LL * v) * dt)));
this->velX->d[i] += ((((vTarget - vRadial)) * ux) * k);
this->velY->d[i] += ((((vTarget - vRadial)) * uy) * k);
} }
}

double FluidSim::captureRadius() { 
P<O_SimParams> p = this->params;
return jsMax((double)((this->stats->rmsRadius * 2.5)), (double)((p->kernelRadius * 6LL)));
}

void FluidSim::applyStrayRecall(double dt) { 
P<O_SimParams> p = this->params;
if (((this->playerCount == 0LL) || this->drainOn)) { return; }
double cx = this->stats->centroidX;
double cy = this->stats->centroidY;
double capture = this->captureRadius();
double c2 = (capture * capture);
double impX = (double)(0LL);
double impY = (double)(0LL);
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((((I)this->duCorps->d[i] == 0LL) || ((I)this->kind->d[i] == KIND_PLAYER)) || ((I)this->marque->d[i] != MARQUE_RIEN))) { continue; }
if (((((double)this->cooldown->d[i] > 0LL) || ((I)this->frozen->d[i] == 1LL)) || ((I)this->gaseous->d[i] == 1LL))) { continue; }
double dx = (cx - (double)this->posX->d[i]);
double dy = (cy - (double)this->posY->d[i]);
double d2 = ((dx * dx) + (dy * dy));
if ((d2 > c2)) { continue; }
double d = std::sqrt((double)(d2));
if ((d < 0.001)) { continue; }
double ux = ((double)(dx) / (double)(d));
double uy = ((double)(dy) / (double)(d));
double vTarget = jsMin((double)(p->condenseRegroup), (double)(d));
double vRadial = (((double)this->velX->d[i] * ux) + ((double)this->velY->d[i] * uy));
double k = jsMin((double)(1LL), (double)((5LL * dt)));
double ivx = ((((vTarget - vRadial)) * ux) * k);
double ivy = ((((vTarget - vRadial)) * uy) * k);
this->velX->d[i] += ivx;
this->velY->d[i] += ivy;
impX += ivx;
impY += ivy;
} }
if (((impX != 0LL) || (impY != 0LL))) { 
I libres = 0LL;
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->kind->d[i] == KIND_PLAYER) && ((I)this->frozen->d[i] == 0LL))) { libres++; }
} }
if ((libres > 0LL)) { 
double rx = ((double)(-impX) / (double)(libres));
double ry = ((double)(-impY) / (double)(libres));
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->kind->d[i] != KIND_PLAYER) || ((I)this->frozen->d[i] == 1LL))) { continue; }
this->velX->d[i] += rx;
this->velY->d[i] += ry;
} }
}
}
}

void FluidSim::setConduits(const P<Arr<P<O_RailDef>>> &rails, double rayonRaccourci, double rayonRail) { 
this->conduits = arr<P<O_conduits>>({});
{ I i = 0LL; for (; (i < rails->length()); i++) { 
P<O_RailDef> r = rails->at(i);
if ((r->points->length() < 2LL)) { continue; }
bool raccourci = (r->conduit == true);
this->conduits->push(({ auto o80 = neuf<O_conduits>(); o80->pts = r->points; o80->rayon = (raccourci ? rayonRaccourci : rayonRail); o80->raccourci = raccourci; o80->rail = (double)(i); o80->actif = false; o80; }));
} }
}

void FluidSim::setConduitsActifs(const P<JSet<double>> &engages) { 
{ auto f81 = this->conduits; for (I i_f81 = 0; i_f81 < f81->taille(); i_f81++) { P<O_conduits> tube = f81->elem(i_f81); { tube->actif = engages->has(tube->rail); } } }
}

void FluidSim::majConduits() { 
I n = this->count;
if ((this->conduits->length() == 0LL)) { 
if ((n > 0LL)) { this->dansConduit->fill(0LL, 0LL, n); }
return;
}
{ I i = 0LL; for (; (i < n); i++) { 
this->dansConduit->d[i] = 0LL;
double px = (double)this->prdX->d[i];
double py = (double)this->prdY->d[i];
double best = INFINI;
double bnx = (double)(0LL);
double bny = (double)(0LL);
double brayon = (double)(0LL);
I bouvert = 0LL;
I barc = 0LL;
I bRang = -1LL;
double bqx = (double)(0LL);
double bqy = (double)(0LL);
{ auto f82 = this->conduits; for (I i_f82 = 0; i_f82 < f82->taille(); i_f82++) { P<O_conduits> tube = f82->elem(i_f82); { 
P<Arr<P<O_points2>>> pts = tube->pts;
I arc = (tube->actif ? 1LL : 0LL);
I ouvert = ((tube->actif && tube->raccourci) ? 1LL : 0LL);
I rang = ((ouvert * 2LL) + arc);
if ((rang < bRang)) { continue; }
{ I k = 0LL; for (; ((k + 1LL) < pts->length()); k++) { 
P<O_points2> a = pts->at(k);
P<O_points2> b = pts->at((k + 1LL));
double abx = (b->x - a->x);
double aby = (b->y - a->y);
double len2 = ((abx * abx) + (aby * aby));
if ((len2 < 1e-9)) { continue; }
double t = jsMax((double)(0LL), (double)(jsMin((double)(1LL), (double)(((double)((((((px - a->x)) * abx) + (((py - a->y)) * aby)))) / (double)(len2))))));
double cx = (a->x + (abx * t));
double cy = (a->y + (aby * t));
double dx = (px - cx);
double dy = (py - cy);
double d2 = ((dx * dx) + (dy * dy));
if ((d2 > (tube->rayon * tube->rayon))) { continue; }
if (((rang == bRang) && (d2 >= best))) { continue; }
best = d2;
bRang = rang;
barc = arc;
bouvert = ouvert;
bqx = cx;
bqy = cy;
double d = std::sqrt((double)(d2));
if ((d > 0.000001)) { 
bnx = ((double)(dx) / (double)(d));
bny = ((double)(dy) / (double)(d));
} else { 
double inv = ((double)(1LL) / (double)(std::sqrt((double)(len2))));
bnx = (-aby * inv);
bny = (abx * inv);
}
brayon = tube->rayon;
} }
} } }
if ((brayon > 0LL)) { 
this->dansConduit->d[i] = 1LL;
this->conduitOuvert->d[i] = bouvert;
this->conduitArc->d[i] = barc;
this->conduitNX->d[i] = bnx;
this->conduitNY->d[i] = bny;
this->conduitDist->d[i] = std::sqrt((double)(best));
this->conduitRayon->d[i] = brayon;
this->conduitQX->d[i] = bqx;
this->conduitQY->d[i] = bqy;
}
} }
}

void FluidSim::expulseDesConduits() { 
if ((this->conduits->length() == 0LL)) { return; }
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((I)this->dansConduit->d[i] != 1LL)) { continue; }
double rayon = (double)this->conduitRayon->d[i];
if (((I)this->gaseous->d[i] == 1LL)) { 
if (((I)this->conduitArc->d[i] == 1LL)) { continue; }
rayon = jsMin((double)(rayon), (double)((this->params->plasmaRailRadius * COEUR_PART)));
}
double prof = (rayon - (double)this->conduitDist->d[i]);
if ((prof <= 0LL)) { continue; }
double nx = (double)this->conduitNX->d[i];
double ny = (double)this->conduitNY->d[i];
double maxPas = (this->params->plasmaSortie * this->params->dt);
if ((prof > maxPas)) { prof = maxPas; }
this->prdX->d[i] += (nx * prof);
this->prdY->d[i] += (ny * prof);
if (((I)this->gaseous->d[i] == 1LL)) { 
double qx = (double)this->conduitQX->d[i];
double qy = (double)this->conduitQY->d[i];
double dPos = (((((double)this->posX->d[i] - qx)) * nx) + ((((double)this->posY->d[i] - qy)) * ny));
double dPrd = (((((double)this->prdX->d[i] - qx)) * nx) + ((((double)this->prdY->d[i] - qy)) * ny));
double corr = (dPrd - dPos);
this->posX->d[i] += (nx * corr);
this->posY->d[i] += (ny * corr);
}
double vn = ((double)(((((((double)this->prdX->d[i] - (double)this->posX->d[i])) * nx) + ((((double)this->prdY->d[i] - (double)this->posY->d[i])) * ny)))) / (double)(jsMax((double)(0.000001), (double)(this->params->dt))));
this->contactMat->d[i] = MAT_WALL;
this->contactNX->d[i] = nx;
this->contactNY->d[i] = ny;
this->contactVn->d[i] = jsMin((double)(0LL), (double)(vn));
this->dansConduit->d[i] = 0LL;
} }
}

void FluidSim::resolveObstacles(double dt) { 
I n = this->count;
P<O_SimParams> p = this->params;
double rp = (p->particleSpacing * 0.5);
double invDt = ((double)(1LL) / (double)(dt));
P<O_FormeContact> cp = this->scratchCP;
this->contactMat->fill(-1LL, 0LL, n);
this->majConduits();
this->expulseDesConduits();
if (((this->boxes->length() == 0LL) && (this->sponges->length() == 0LL))) { return; }
P<Arr<P<O_ObstacleBox>>> boxes = this->boxes;
I nb = boxes->length();
P<TA<double>> bornes = this->bornesObstacles = remplisBornes(boxes, this->bornesObstacles);
{ I i = 0LL; for (; (i < n); i++) { 
double x = (double)this->prdX->d[i];
double y = (double)this->prdY->d[i];
if (((((I)this->dansConduit->d[i] == 1LL) && ((I)this->conduitOuvert->d[i] == 1LL)) && ((I)this->gaseous->d[i] == 1LL))) { continue; }
{ I k = 0LL; for (; (k < nb); k++) { 
I o = (k * 4LL);
if (((((x < ((double)bornes->d[o] - rp)) || (x > ((double)bornes->d[(o + 2LL)] + rp))) || (y < ((double)bornes->d[(o + 1LL)] - rp))) || (y > ((double)bornes->d[(o + 3LL)] + rp)))) { continue; }
P<O_ObstacleBox> b = boxes->at(k);
if (((b->material == MAT_GRILLE) && ((I)this->gaseous->d[i] == 1LL))) { 
if ((((((((I)this->codexContacts->d[((MAT_GRILLE * 3LL) + 2LL)] == 0LL) && ((I)this->kind->d[i] == KIND_PLAYER)) && (x > b->minX)) && (x < b->maxX)) && (y > b->minY)) && (y < b->maxY))) { this->codexContacts->d[((MAT_GRILLE * 3LL) + 2LL)] = 1LL; }
continue;
}
if ((((b->material == MAT_MEMBRANE) && ((I)this->gaseous->d[i] != 1LL)) && ((I)this->frozen->d[i] != 1LL))) { 
if ((((((((I)this->codexContacts->d[(MAT_MEMBRANE * 3LL)] == 0LL) && ((I)this->kind->d[i] == KIND_PLAYER)) && (x > b->minX)) && (x < b->maxX)) && (y > b->minY)) && (y < b->maxY))) { this->codexContacts->d[(MAT_MEMBRANE * 3LL)] = 1LL; }
continue;
}
if (((b->material == MAT_RIDEAU) && ((I)this->frozen->d[i] == 1LL))) { 
if ((((((((I)this->codexContacts->d[((MAT_RIDEAU * 3LL) + 1LL)] == 0LL) && ((I)this->kind->d[i] == KIND_PLAYER)) && (x > b->minX)) && (x < b->maxX)) && (y > b->minY)) && (y < b->maxY))) { this->codexContacts->d[((MAT_RIDEAU * 3LL) + 1LL)] = 1LL; }
continue;
}
if (horsForme(b, x, y, rp)) { continue; }
boxContact(x, y, b, cp);
double sep = (cp->dist - rp);
if ((sep < 0LL)) { 
double vn = ((((((x - (double)this->posX->d[i])) * cp->nx) + (((y - (double)this->posY->d[i])) * cp->ny))) * invDt);
x -= (cp->nx * sep);
y -= (cp->ny * sep);
this->contactMat->d[i] = b->material;
this->contactNX->d[i] = cp->nx;
this->contactNY->d[i] = cp->ny;
this->contactVn->d[i] = vn;
}
} }
bool etatLiquide = (((I)this->frozen->d[i] != 1LL) && ((I)this->gaseous->d[i] != 1LL));
{ auto f83 = this->sponges; for (I i_f83 = 0; i_f83 < f83->taille(); i_f83++) { P<Sponge> sp = f83->elem(i_f83); { 
P<O_SpongeDef> d = sp->def;
if (((((x < (d->minX - rp)) || (x >= (sp->maxX + rp))) || (y < (d->minY - rp))) || (y >= (sp->maxY + rp)))) { continue; }
I cx0 = jsMax(0LL, jsFloor((double)(((double)((((x - rp) - d->minX))) / (double)(d->cellSize)))));
I cy0 = jsMax(0LL, jsFloor((double)(((double)((((y - rp) - d->minY))) / (double)(d->cellSize)))));
double cx1 = jsMin((double)((d->cols - 1LL)), (double)(jsFloor((double)(((double)((((x + rp) - d->minX))) / (double)(d->cellSize))))));
double cy1 = jsMin((double)((d->rows - 1LL)), (double)(jsFloor((double)(((double)((((y + rp) - d->minY))) / (double)(d->cellSize))))));
{ I cy = cy0; for (; (cy <= cy1); cy++) { 
{ I cx = cx0; for (; (cx <= cx1); cx++) { 
double cell = ((cy * d->cols) + cx);
if (((etatLiquide || (this->abrite && ((I)this->kind->d[i] == KIND_PLAYER))) && !sp->isSolid(cell))) { continue; }
P<O_ObstacleBox> cb = sp->cellBounds(cell);
boxContact(x, y, cb, cp);
double sep = (cp->dist - rp);
if ((sep < 0LL)) { 
x -= (cp->nx * sep);
y -= (cp->ny * sep);
this->contactMat->d[i] = 0LL;
this->contactNX->d[i] = cp->nx;
this->contactNY->d[i] = cp->ny;
this->contactVn->d[i] = 0LL;
}
} }
} }
} } }
this->prdX->d[i] = x;
this->prdY->d[i] = y;
} }
}

void FluidSim::butteAuxFiges(double dt) { 
P<O_SimParams> p = this->params;
I n = this->count;
double R = (p->particleSpacing * 1.15);
auto d84 = this; P<TA<uint8_t>> marque = d84->marque; P<TA<float>> posX = d84->posX; P<TA<float>> posY = d84->posY; P<TA<float>> prdX = d84->prdX; P<TA<float>> prdY = d84->prdY; P<O_FormeContact> scratchCP = d84->scratchCP; 
P<TA<int32_t>> buf = this->relabelScratch;
double invDt = ((double)(1LL) / (double)(dt));
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)marque->d[i] == MARQUE_FIGE)) { 
prdX->d[i] = (double)posX->d[i];
prdY->d[i] = (double)posY->d[i];
continue;
}
bool corps = ((I)this->kind->d[i] == KIND_PLAYER);
double fin = this->grid->collect(prdX, prdY, (double)prdX->d[i], (double)prdY->d[i], (R + 2LL), (double)(i), buf, (double)(0LL), (double)(buf->length()));
{ I e = 0LL; for (; (e < fin); e++) { 
I j = (I)buf->d[e];
if (((I)marque->d[j] != MARQUE_FIGE)) { continue; }
if ((corps && ((double)this->place->d[j] == this->corpsDansFige))) { continue; }
double dx = ((double)prdX->d[i] - (double)posX->d[j]);
double dy = ((double)prdY->d[i] - (double)posY->d[j]);
double d = jsHypot((double)(dx), (double)(dy));
if (((d >= R) || (d < 0.000001))) { continue; }
scratchCP->nx = ((double)(dx) / (double)(d));
scratchCP->ny = ((double)(dy) / (double)(d));
this->contactVn->d[i] = (((((((double)prdX->d[i] - (double)posX->d[i])) * scratchCP->nx) + ((((double)prdY->d[i] - (double)posY->d[i])) * scratchCP->ny))) * invDt);
prdX->d[i] = ((double)posX->d[j] + (scratchCP->nx * R));
prdY->d[i] = ((double)posY->d[j] + (scratchCP->ny * R));
this->contactMat->d[i] = MAT_WALL;
this->contactNX->d[i] = scratchCP->nx;
this->contactNY->d[i] = scratchCP->ny;
} }
} }
}

void FluidSim::applyMaterialVelocities(double dt) { 
if ((this->boxes->length() == 0LL)) { return; }
I n = this->count;
P<O_SimParams> p = this->params;
double rp = (p->particleSpacing * 0.5);
P<O_FormeContact> cp = this->scratchCP;
double band = p->hydroBand;
double wallBand = p->wallSplashBand;
P<Arr<P<O_ObstacleBox>>> chem = this->chemBoxes;
I nc = chem->length();
P<TA<double>> bornes = this->bornesChimie = remplisBornes(chem, this->bornesChimie);
double bite = p->surfaceBite;
double philDamp = mExp((double)(((-p->hydrophileFriction * bite) * dt)));
{ I i = 0LL; for (; (i < n); i++) { 
bool gel = ((I)this->frozen->d[i] == 1LL);
bool gaz = ((I)this->gaseous->d[i] == 1LL);
if (gel) { continue; }
I mat = (I)this->contactMat->d[i];
if (((mat >= 0LL) && ((I)this->kind->d[i] == KIND_PLAYER))) { this->codexContacts->d[((mat * 3LL) + ((gaz ? 2LL : 0LL)))] = 1LL; }
if ((((gaz && (mat >= 0LL)) && (mat != MAT_MEMBRANE)) && ((I)this->kind->d[i] != KIND_PLAYER))) { 
this->gaseous->d[i] = 0LL;
this->souffle->d[i] = 0LL;
this->duCorps->d[i] = 0LL;
this->vapor->d[i] = 0LL;
this->gasLink->d[i] = 0LL;
this->velX->d[i] *= 0.12;
this->velY->d[i] *= 0.12;
this->roseePerlee++;
continue;
}
if (gaz) { 

} else { if ((mat == MAT_HYDROPHOBE)) { 
double vnIn = (double)this->contactVn->d[i];
if ((vnIn < 0LL)) { 
double nx = (double)this->contactNX->d[i];
double ny = (double)this->contactNY->d[i];
double vn = (((double)this->velX->d[i] * nx) + ((double)this->velY->d[i] * ny));
double target = (-vnIn * p->hydrophobeRestitution);
this->velX->d[i] += (((target - vn)) * nx);
this->velY->d[i] += (((target - vn)) * ny);
}
} else { if ((mat == MAT_HYDROPHILE)) { 
double nx = (double)this->contactNX->d[i];
double ny = (double)this->contactNY->d[i];
double vn = (((double)this->velX->d[i] * nx) + ((double)this->velY->d[i] * ny));
double vtx = ((double)this->velX->d[i] - (vn * nx));
double vty = ((double)this->velY->d[i] - (vn * ny));
vtx *= philDamp;
vty *= philDamp;
if ((vn > 0LL)) { vn *= 0.25; }
this->velX->d[i] = (vtx + (vn * nx));
this->velY->d[i] = (vty + (vn * ny));
} } }
double x = (double)this->prdX->d[i];
double y = (double)this->prdY->d[i];
double poidsBande = (gaz ? p->hydroGasWeight : (double)(1LL));
double porteeGaz = (gaz ? p->hydroGasReach : (double)(1LL));
double margeMax = (jsMax((double)(wallBand), (double)((band * porteeGaz))) + rp);
{ I k = 0LL; for (; (k < nc); k++) { 
I o = (k * 4LL);
if (((((x < ((double)bornes->d[o] - margeMax)) || (x > ((double)bornes->d[(o + 2LL)] + margeMax))) || (y < ((double)bornes->d[(o + 1LL)] - margeMax))) || (y > ((double)bornes->d[(o + 3LL)] + margeMax)))) { continue; }
P<O_ObstacleBox> b = chem->at(k);
double reach = ((b->material == MAT_WALL) ? wallBand : (band * porteeGaz));
if (horsForme(b, x, y, (reach + rp))) { continue; }
boxContact(x, y, b, cp);
double sep = (cp->dist - rp);
if (((sep > 0LL) && (sep < reach))) { 
double f = (1LL - ((double)(sep) / (double)(reach)));
if ((b->material == MAT_WALL)) { 
if (gaz) { continue; }
double vn = (((double)this->velX->d[i] * cp->nx) + ((double)this->velY->d[i] * cp->ny));
if ((vn > 0LL)) { 
double damp = (1LL - mExp((double)((((-p->wallSplashDamp * 60LL) * f) * dt))));
this->velX->d[i] -= ((cp->nx * vn) * damp);
this->velY->d[i] -= ((cp->ny * vn) * damp);
}
continue;
}
double a = (((((((b->material == MAT_HYDROPHILE) ? -p->hydrophilePull : p->hydrophobeRepel)) * f) * dt) * bite) * poidsBande);
this->velX->d[i] += (cp->nx * a);
this->velY->d[i] += (cp->ny * a);
}
} }
} }
}

void FluidSim::processSponges(double dt) { 
P<O_SimParams> p = this->params;
double mordant = (p->surfaceBite * this->spongeGripFactor);
double drag = mExp((double)(((-p->spongeDrag * mordant) * dt)));
double absorbTime = ((double)(p->spongeAbsorbTime) / (double)(jsMax((double)(0.1), (double)(mordant))));
I i = 0LL;
while ((i < this->count)) { 
if (((I)this->frozen->d[i] == 1LL)) { 
i++;
continue;
}
if ((this->abrite && ((I)this->kind->d[i] == KIND_PLAYER))) { 
i++;
continue;
}
if (((I)this->gaseous->d[i] == 1LL)) { 
i++;
continue;
}
bool touching = false;
bool removed = false;
double x = (double)this->posX->d[i];
double y = (double)this->posY->d[i];
{ auto f85 = this->sponges; for (I i_f85 = 0; i_f85 < f85->taille(); i_f85++) { P<Sponge> sp = f85->elem(i_f85); { 
if (!sp->contains(x, y)) { continue; }
double cell = sp->cellIndexAt(x, y);
if (((cell < 0LL) || sp->isSolid(cell))) { continue; }
touching = true;
this->velX->d[i] *= drag;
this->velY->d[i] *= drag;
this->contactTime->d[i] += dt;
if (((double)this->contactTime->d[i] >= absorbTime)) { 
sp->absorb(cell);
this->spongeBites++;
this->removeParticle((double)(i));
removed = true;
}
break;
} } }
if (removed) { continue; }
if (!touching) { this->contactTime->d[i] = 0LL; }
i++;
}
}

void FluidSim::setCoupelles(const P<Arr<P<O_defs>>> &defs) { 
this->coupelles = defs->map<P<O_CoupelleSim>>([&](const P<O_defs> &d) -> P<O_CoupelleSim> { return ({ auto o86 = neuf<O_CoupelleSim>(); o86->x = d->x; o86->y = d->y; o86->r = d->r; o86->capacite = (double)(jsMax(1LL, jsRound((double)(d->capacite)))); o86->portee = jsMax((double)(d->r), (double)(d->portee)); o86->courant = jsMax((double)(0LL), (double)(d->courant)); o86->debit = jsMax((double)(1LL), (double)(d->debit)); o86->bu = (double)(0LL); o86->pleine = false; o86->reserve = (double)(0LL); o86; }); });
}

void FluidSim::processCoupelles(double dt) { 
{ auto f87 = this->coupelles; for (I i_f87 = 0; i_f87 < f87->taille(); i_f87++) { P<O_CoupelleSim> k = f87->elem(i_f87); { 
if (k->pleine) { continue; }
this->aspireCoupelle(k, dt);
this->boitCoupelle(k, dt);
} } }
}

void FluidSim::aspireCoupelle(const P<O_CoupelleSim> &k, double dt) { 
if ((k->courant <= 0LL)) { return; }
double R = k->portee;
double R2 = (R * R);
double blend = (1LL - mExp((double)((-4LL * dt))));
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->frozen->d[i] == 1LL) || ((I)this->gaseous->d[i] == 1LL))) { continue; }
double dx = (k->x - (double)this->posX->d[i]);
double dy = (k->y - (double)this->posY->d[i]);
double d2 = ((dx * dx) + (dy * dy));
if (((d2 >= R2) || (d2 < 0.000001))) { continue; }
double d = std::sqrt((double)(d2));
double rim = jsMin((double)(1LL), (double)((((1LL - ((double)(d) / (double)(R)))) * 2LL)));
double boost = ((d < k->r) ? 1.6 : (double)(1LL));
double settle = jsMin((double)(1LL), (double)(((double)(d) / (double)(((k->r * 0.15))))));
double v = (((k->courant * boost) * settle) * rim);
this->velX->d[i] += ((((((((double)(dx) / (double)(d))) * v) - (double)this->velX->d[i])) * blend) * rim);
this->velY->d[i] += ((((((((double)(dy) / (double)(d))) * v) - (double)this->velY->d[i])) * blend) * rim);
} }
}

void FluidSim::boitCoupelle(const P<O_CoupelleSim> &k, double dt) { 
double rafale = (k->debit * 0.25);
k->reserve = jsMin((double)((rafale + 1LL)), (double)((k->reserve + (k->debit * dt))));
double n = jsMin((double)(jsFloor((double)(k->reserve))), (double)((k->capacite - k->bu)));
if ((n <= 0LL)) { return; }
double r2 = (k->r * k->r);
P<Arr<P<O_prises>>> prises = arr<P<O_prises>>({});
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->frozen->d[i] == 1LL) || ((I)this->gaseous->d[i] == 1LL))) { continue; }
double dx = ((double)this->posX->d[i] - k->x);
double dy = ((double)this->posY->d[i] - k->y);
double d2 = ((dx * dx) + (dy * dy));
if ((d2 <= r2)) { prises->push(({ auto o88 = neuf<O_prises>(); o88->i = i; o88->d2 = d2; o88; })); }
} }
if ((prises->length() == 0LL)) { return; }
prises->sort([&](const P<O_prises> &a, const P<O_prises> &b) -> double { return (a->d2 - b->d2); });
P<Arr<double>> bues = prises->slice(0LL, n)->map<double>([&](const P<O_prises> &q) -> double { return q->i; });
bues->sort([&](double a, double b) -> double { return (b - a); });
{ auto f89 = bues; for (I i_f89 = 0; i_f89 < f89->taille(); i_f89++) { double i = f89->elem(i_f89); { this->removeParticle(i); } } }
k->bu += bues->length();
k->reserve -= bues->length();
this->coupelleBues += bues->length();
if ((k->bu >= k->capacite)) { k->pleine = true; }
}

void FluidSim::fadeIonise(double dt) { 
double fade = mExp((double)((-2.2 * dt)));
P<TA<float>> ionise = this->ionise;
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((double)ionise->d[i] == 0LL)) { continue; }
if ((((I)this->gaseous->d[i] != 1LL) || ((double)ionise->d[i] < 0.001))) { ionise->d[i] = 0LL; } else { ionise->d[i] *= fade; }
} }
}

void FluidSim::applyGasDynamics(double dt) { 
I n = this->count;
P<TA<uint8_t>> gaseous = this->gaseous;
bool any = false;
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)gaseous->d[i] == 1LL)) { 
any = true;
break;
}
} }
if (!any) { return; }
P<O_SimParams> p = this->params;
P<O_Kernels> k = this->kernels;
double h = k->h;
double h2 = k->h2;
double drag = mExp((double)((-p->gasDrag * dt)));
auto d90 = this; P<TA<float>> prdX = d90->prdX; P<TA<float>> prdY = d90->prdY; P<TA<float>> velX = d90->velX; P<TA<float>> velY = d90->velY; 
P<TA<int32_t>> nbStart = this->nbStart;
P<TA<int32_t>> nbList = this->nbList;
double time = (this->stepIndex * dt);
double k1 = 0.011;
double k2 = 0.023;
double turb = (p->gasTurb * dt);
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)gaseous->d[i] != 1LL)) { continue; }
velX->d[i] *= drag;
velY->d[i] *= drag;
double xi = (double)prdX->d[i];
double yi = (double)prdY->d[i];
if ((turb > 0LL)) { 
double c1x = (-mSin((double)(((xi * k1) + (time * 0.8)))) * mSin((double)(((yi * k1) - (time * 0.6)))));
double c1y = (-mCos((double)(((xi * k1) + (time * 0.8)))) * mCos((double)(((yi * k1) - (time * 0.6)))));
double c2x = (-mSin((double)(((xi * k2) - (time * 1.3)))) * mSin((double)(((yi * k2) + (time * 1.1)))));
double c2y = (-mCos((double)(((xi * k2) - (time * 1.3)))) * mCos((double)(((yi * k2) + (time * 1.1)))));
velX->d[i] += ((((c1x * 0.65) + (c2x * 0.35))) * turb);
velY->d[i] += ((((c1y * 0.65) + (c2y * 0.35))) * turb);
}
double ax = (double)(0LL);
double ay = (double)(0LL);
I end = (I)nbStart->d[(i + 1LL)];
{ I e = (I)nbStart->d[i]; for (; (e < end); e++) { 
I j = (I)nbList->d[e];
if (((I)gaseous->d[j] != 1LL)) { continue; }
double dx = (xi - (double)prdX->d[j]);
double dy = (yi - (double)prdY->d[j]);
double r2 = ((dx * dx) + (dy * dy));
if (((r2 >= h2) || (r2 < 0.000001))) { continue; }
double r = std::sqrt((double)(r2));
double a = ((double)(((p->gasExpand * ((1LL - ((double)(r) / (double)(h))))))) / (double)(r));
ax += (dx * a);
ay += (dy * a);
} }
velX->d[i] += (ax * dt);
velY->d[i] += (ay * dt);
} }
}

void FluidSim::processCold(double dt) { 
P<O_SimParams> p = this->params;
double chill = this->chill;
double band = (p->coldBand * ((1LL + (p->chillColdGrowth * chill))));
double rp = (p->particleSpacing * 0.5);
double freeze = ((double)(((dt * p->surfaceBite))) / (double)(jsMax((double)(0.05), (double)((p->freezeTime * ((1LL - (0.5 * chill))))))));
double freezeSelf = ((double)(dt) / (double)(jsMax((double)(0.05), (double)((p->freezeSelfTime * this->basculeFactor)))));
double thaw = ((double)(dt) / (double)(jsMax((double)(0.1), (double)((p->thawTime * ((1LL + chill)))))));
double boilTime = (p->boilTime * ((1LL + ((2LL * p->chillHeatFade) * chill))));
double vaporizeTime = ((p->vaporizeTime * this->basculeFactor) * ((1LL + (1.5 * chill))));
double condenseTime = (p->condenseTime * ((1LL - (0.4 * chill))));
P<O_FormeContact> cp = this->scratchCP;
bool intent = this->freezeIntent;
double time = (this->stepIndex * dt);
double agit = (p->heatAgitation * dt);
double kAgit = 0.06;
I joueursEnChauffe = 0LL;
I joueursAuFroid = 0LL;
{ I i = 0LL; for (; (i < this->count); i++) { 
double x = (double)this->posX->d[i];
double y = (double)this->posY->d[i];
double exposure = (double)(0LL);
double minSep = INFINI;
if (this->hasCold) { 
{ auto f91 = this->coldBoxes; for (I i_f91 = 0; i_f91 < f91->taille(); i_f91++) { P<O_ObstacleBox> b = f91->elem(i_f91); { 
if (horsBoite(b, x, y, (band + rp))) { continue; }
boxContact(x, y, b, cp);
double sep = (cp->dist - rp);
if ((sep < minSep)) { minSep = sep; }
double f = (1LL - ((double)(jsMax((double)(0LL), (double)(sep))) / (double)(band)));
if ((f > exposure)) { exposure = jsMin((double)(1LL), (double)(f)); }
} } }
}
this->welded->d[i] = ((((I)this->frozen->d[i] == 1LL) && ((minSep <= 1LL) || ((I)this->marque->d[i] == MARQUE_FIGE))) ? 1LL : 0LL);
double heat = this->heatExposureAt(x, y);
if (((heat > 0LL) && ((I)this->kind->d[i] == KIND_PLAYER))) { joueursEnChauffe++; }
if (((exposure > 0.05) && ((I)this->kind->d[i] == KIND_PLAYER))) { joueursAuFroid++; }
if (((double)this->souffle->d[i] > 0LL)) { 
this->souffle->d[i] = jsMax((double)(0LL), (double)(((double)this->souffle->d[i] - dt)));
if (((double)this->souffle->d[i] > 0LL)) { 
this->vapor->d[i] = 1LL;
this->gaseous->d[i] = 1LL;
this->gasLink->d[i] = 1LL;
continue;
}
}
if (((I)this->marque->d[i] == MARQUE_COEUR)) { 
this->vapor->d[i] = 1LL;
this->gaseous->d[i] = 1LL;
this->gasLink->d[i] = 1LL;
this->frost->d[i] = 0LL;
continue;
}
bool wantGas = ((this->gasIntent && ((I)this->kind->d[i] == KIND_PLAYER)) && ((I)this->frozen->d[i] == 0LL));
bool brave = ((this->gelTenace && intent) && ((I)this->kind->d[i] == KIND_PLAYER));
double dv = nul;
if ((exposure > 0LL)) { dv = (-exposure * (((double)(dt) / (double)(0.25)))); } else { if ((((heat > 0LL) && ((I)this->frozen->d[i] == 0LL)) && !brave)) { dv = (heat * (((double)(dt) / (double)(jsMax((double)(0.05), (double)(boilTime)))))); } else { if (wantGas) { dv = ((double)(dt) / (double)(jsMax((double)(0.05), (double)(vaporizeTime)))); } else { dv = ((double)(-dt) / (double)(jsMax((double)(0.05), (double)(condenseTime)))); } } }
double vap = jsMin((double)(1LL), (double)(jsMax((double)(0LL), (double)(((double)this->vapor->d[i] + dv)))));
if (((((heat > 0LL) && !this->gasIntent) && ((I)this->kind->d[i] == KIND_PLAYER)) && ((I)this->gaseous->d[i] == 0LL))) { 
vap = jsMin((double)(vap), (double)(0.98));
}
this->vapor->d[i] = vap;
if ((vap >= 1LL)) { this->gaseous->d[i] = 1LL; } else { if ((((I)this->gaseous->d[i] == 1LL) && (vap <= 0.55))) { this->gaseous->d[i] = 0LL; } }
if (((I)this->gaseous->d[i] == 1LL)) { this->gasLink->d[i] = 1LL; } else { if (((double)this->gasLink->d[i] > 0LL)) { this->gasLink->d[i] = jsMax((double)(0LL), (double)(((double)this->gasLink->d[i] - ((double)(dt) / (double)(jsMax((double)(0.2), (double)(p->gasLinkDecay))))))); } }
bool wanted = (((intent || ((I)this->marque->d[i] == MARQUE_COQUE)) && ((I)this->kind->d[i] == KIND_PLAYER)) && ((I)this->gaseous->d[i] == 0LL));
bool canFrost = ((((I)this->gaseous->d[i] == 0LL) && (vap < 0.5)) && ((heat <= 0LL) || brave));
double rate = (canFrost ? jsMax((double)((exposure * freeze)), (double)((wanted ? freezeSelf : (double)(0LL)))) : (double)(0LL));
if ((rate > 0LL)) { 
this->frost->d[i] = jsMin((double)(1LL), (double)(((double)this->frost->d[i] + rate)));
if ((((double)this->frost->d[i] >= 1LL) && ((I)this->frozen->d[i] == 0LL))) { 
this->frozen->d[i] = 1LL;
this->iceDirty = true;
}
} else { if (((((I)this->frozen->d[i] == 1LL) && ((I)this->kind->d[i] != KIND_PLAYER)) && ((p->glaceTir > 0LL) || ((((I)this->marque->d[i] == MARQUE_ECLAT) || ((I)this->marque->d[i] == MARQUE_FIGE)) && (heat <= 0LL))))) { 

} else { 
double melt = ((heat > 0LL) ? jsMax((double)(thaw), (double)(((double)(((heat * dt))) / (double)(jsMax((double)(0.05), (double)(p->heatThawTime)))))) : thaw);
this->frost->d[i] = jsMax((double)(0LL), (double)(((double)this->frost->d[i] - melt)));
if ((((I)this->frozen->d[i] == 1LL) && ((double)this->frost->d[i] <= 0.55))) { 
this->frozen->d[i] = 0LL;
this->iceDirty = true;
}
} }
if ((((I)this->frozen->d[i] == 0LL) && ((I)this->gaseous->d[i] == 0LL))) { 
double fr = (double)this->frost->d[i];
if ((((fr > 0LL) && (p->frostSluggish > 0LL)) && !(wanted && ((I)this->kind->d[i] == KIND_PLAYER)))) { 
double damp = mExp((double)(((-p->frostSluggish * fr) * dt)));
this->velX->d[i] *= damp;
this->velY->d[i] *= damp;
}
double warmth = jsMax((double)((double)this->vapor->d[i]), (double)(heat));
if (((warmth > 0.05) && (agit > 0LL))) { 
double xi = (double)this->posX->d[i];
double yi = (double)this->posY->d[i];
I sg = (((((I)(int32_t)(I)(i) & (I)(int32_t)(I)(1LL))) == 0LL) ? 1LL : -1LL);
double jx = (-mSin((double)(((xi * kAgit) + (time * 5.1)))) * mSin((double)(((yi * kAgit) - (time * 4.3)))));
double jy = (-mCos((double)(((xi * kAgit) + (time * 5.1)))) * mCos((double)(((yi * kAgit) - (time * 4.3)))));
this->velX->d[i] += (((jx * agit) * warmth) * sg);
this->velY->d[i] += (((jy * agit) * warmth) * sg);
}
}
} }
this->chauffeFrac = ((this->playerCount > 0LL) ? ((double)(joueursEnChauffe) / (double)(this->playerCount)) : (double)(0LL));
this->froidFrac = ((this->playerCount > 0LL) ? ((double)(joueursAuFroid) / (double)(this->playerCount)) : (double)(0LL));
if (this->hasHeat) { 
bool anyHotGas = false;
{ I i = 0LL; for (; (i < this->count); i++) { 
if ((((I)this->gaseous->d[i] == 1LL) && (this->heatExposureAt((double)this->posX->d[i], (double)this->posY->d[i]) > 0LL))) { 
anyHotGas = true;
break;
}
} }
if (anyHotGas) { 
this->heatCarry += ((p->heatLossRate * p->surfaceBite) * dt);
while ((this->heatCarry >= 1LL)) { 
this->heatCarry -= 1LL;
I best = -1LL;
double bestHeat = (double)(0LL);
{ I i = 0LL; for (; (i < this->count); i++) { 
if (((I)this->gaseous->d[i] != 1LL)) { continue; }
double h = this->heatExposureAt((double)this->posX->d[i], (double)this->posY->d[i]);
if ((h > bestHeat)) { 
bestHeat = h;
best = i;
}
} }
if (((best < 0LL) || (((I)this->kind->d[best] == KIND_PLAYER) && (this->playerCount <= 2LL)))) { break; }
this->removeParticle((double)(best));
this->vaporBank++;
}
} else { 
this->heatCarry = (double)(0LL);
}
}
}

void FluidSim::icePass(double dt) { 
I n = this->count;
P<TA<uint8_t>> frozen = this->frozen;
bool any = false;
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)frozen->d[i] == 1LL)) { 
any = true;
break;
}
} }
if (!any) { 
this->gelAngle = (double)(0LL);
return;
}
P<O_SimParams> p = this->params;
double linkR = (p->linkRadiusFactor * p->kernelRadius);
double linkR2 = (linkR * linkR);
auto d92 = this; P<TA<float>> prdX = d92->prdX; P<TA<float>> prdY = d92->prdY; P<TA<float>> velX = d92->velX; P<TA<float>> velY = d92->velY; 
P<TA<int32_t>> labels = this->iceLabels;
P<SpatialGrid> grid = this->grid;
P<TA<int32_t>> scratch = this->relabelScratch;
double comps = nul;
if ((this->iceDirty || (--this->iceLabelTtl <= 0LL))) { 
auto forEachIce = [&](double i, const Fn<void(double)> &cb) -> void { 
if ((((I)frozen->d[(I)(i)] == 0LL) || ((I)this->marque->d[(I)(i)] == MARQUE_FIGE))) { return; }
double xi = (double)prdX->d[(I)(i)];
double yi = (double)prdY->d[(I)(i)];
double end = grid->collect(prdX, prdY, xi, yi, linkR, i, scratch, (double)(0LL), (double)(scratch->length()));
{ I e = 0LL; for (; (e < end); e++) { 
I j = (I)scratch->d[e];
if ((((I)frozen->d[j] == 0LL) || ((I)this->marque->d[j] == MARQUE_FIGE))) { continue; }
double dx = (xi - (double)prdX->d[j]);
double dy = (yi - (double)prdY->d[j]);
if ((((dx * dx) + (dy * dy)) <= linkR2)) { cb((double)(j)); }
} }
};
comps = labelComponents((double)(n), labels, forEachIce, this->stack);
this->iceComps = comps;
this->iceDirty = false;
this->iceLabelTtl = 6LL;
} else { 
comps = this->iceComps;
}
this->iceVxSum->fill(0LL, 0LL, comps);
this->iceVySum->fill(0LL, 0LL, comps);
this->iceCnt->fill(0LL, 0LL, comps);
this->iceNxSum->fill(0LL, 0LL, comps);
this->iceNySum->fill(0LL, 0LL, comps);
this->iceWeld->fill(0LL, 0LL, comps);
this->iceCxSum->fill(0LL, 0LL, comps);
this->iceCySum->fill(0LL, 0LL, comps);
this->icePxSum->fill(0LL, 0LL, comps);
this->icePySum->fill(0LL, 0LL, comps);
this->icePCnt->fill(0LL, 0LL, comps);
this->iceInertia->fill(0LL, 0LL, comps);
this->iceOmega->fill(0LL, 0LL, comps);
this->icePhobe->fill(0LL, 0LL, comps);
this->icePhile->fill(0LL, 0LL, comps);
this->icePushSumX->fill(0LL, 0LL, comps);
this->icePushSumY->fill(0LL, 0LL, comps);
this->icePushX->fill(0LL, 0LL, comps);
this->icePushY->fill(0LL, 0LL, comps);
this->icePushMax->fill(0LL, 0LL, comps);
auto d93 = this; P<TA<float>> posX = d93->posX; P<TA<float>> posY = d93->posY; 
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)frozen->d[i] == 0LL)) { continue; }
I c = (I)labels->d[i];
this->iceVxSum->d[c] += (double)velX->d[i];
this->iceVySum->d[c] += (double)velY->d[i];
this->iceCxSum->d[c] += (double)prdX->d[i];
this->iceCySum->d[c] += (double)prdY->d[i];
this->iceCnt->d[c]++;
double pushX = (((double)prdX->d[i] - (double)posX->d[i]) - ((double)velX->d[i] * dt));
double pushY = (((double)prdY->d[i] - (double)posY->d[i]) - ((double)velY->d[i] * dt));
double push2 = ((pushX * pushX) + (pushY * pushY));
this->icePushSumX->d[c] += pushX;
this->icePushSumY->d[c] += pushY;
if ((push2 > (double)this->icePushMax->d[c])) { 
this->icePushMax->d[c] = push2;
this->icePushX->d[c] = pushX;
this->icePushY->d[c] = pushY;
}
if (((I)this->contactMat->d[i] >= 0LL)) { 
this->codexContacts->d[(((I)this->contactMat->d[i] * 3LL) + 1LL)] = 1LL;
if (((I)this->contactMat->d[i] == MAT_HYDROPHOBE)) { this->icePhobe->d[c]++; } else { if (((I)this->contactMat->d[i] == MAT_HYDROPHILE)) { this->icePhile->d[c]++; } }
this->iceNxSum->d[c] += (double)this->contactNX->d[i];
this->iceNySum->d[c] += (double)this->contactNY->d[i];
this->icePxSum->d[c] += (double)prdX->d[i];
this->icePySum->d[c] += (double)prdY->d[i];
this->icePCnt->d[c]++;
}
if (((I)this->welded->d[i] == 1LL)) { this->iceWeld->d[c] = 1LL; }
} }
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)frozen->d[i] == 0LL)) { continue; }
I c = (I)labels->d[i];
I cnt = (I)this->iceCnt->d[c];
if ((cnt == 0LL)) { continue; }
double rx = ((double)prdX->d[i] - ((double)((double)this->iceCxSum->d[c]) / (double)(cnt)));
double ry = ((double)prdY->d[i] - ((double)((double)this->iceCySum->d[c]) / (double)(cnt)));
double dvx = ((double)velX->d[i] - ((double)((double)this->iceVxSum->d[c]) / (double)(cnt)));
double dvy = ((double)velY->d[i] - ((double)((double)this->iceVySum->d[c]) / (double)(cnt)));
this->iceOmega->d[c] += ((rx * dvy) - (ry * dvx));
this->iceInertia->d[c] += ((rx * rx) + (ry * ry));
} }
double rest = jsMin((double)(1LL), (double)(jsMax((double)(0LL), (double)((p->iceRestitution * this->iceBounceFactor)))));
I MAX_SPIN = 14LL;
{ I c = 0LL; for (; (c < comps); c++) { 
I cnt = (I)this->iceCnt->d[c];
if ((cnt == 0LL)) { continue; }
double vx = ((double)((double)this->iceVxSum->d[c]) / (double)(cnt));
double vy = ((double)((double)this->iceVySum->d[c]) / (double)(cnt));
double cx = ((double)((double)this->iceCxSum->d[c]) / (double)(cnt));
double cy = ((double)((double)this->iceCySum->d[c]) / (double)(cnt));
double I_ = (double)this->iceInertia->d[c];
double omega = ((I_ > 0.000001) ? ((double)((double)this->iceOmega->d[c]) / (double)(I_)) : (double)(0LL));
if (((I)this->iceWeld->d[c] == 1LL)) { 
vx = (double)(0LL);
vy = (double)(0LL);
omega = (double)(0LL);
} else { if (((I)this->icePCnt->d[c] > 0LL)) { 
bool surPhobe = (((I)this->icePhobe->d[c] > 0LL) && ((I)this->icePhobe->d[c] >= (I)this->icePhile->d[c]));
bool surPhile = (!surPhobe && ((I)this->icePhile->d[c] > 0LL));
double nl = jsHypot((double)((double)this->iceNxSum->d[c]), (double)((double)this->iceNySum->d[c]));
if ((nl > 0.000001)) { 
double nx = ((double)((double)this->iceNxSum->d[c]) / (double)(nl));
double ny = ((double)((double)this->iceNySum->d[c]) / (double)(nl));
double rx = (((double)((double)this->icePxSum->d[c]) / (double)((I)this->icePCnt->d[c])) - cx);
double ry = (((double)((double)this->icePySum->d[c]) / (double)((I)this->icePCnt->d[c])) - cy);
double vpx = (vx - (omega * ry));
double vpy = (vy + (omega * rx));
double vn = ((vpx * nx) + (vpy * ny));
if ((vn < 0LL)) { 
double rn = ((rx * ny) - (ry * nx));
double denom = (((double)(1LL) / (double)(cnt)) + (((I_ > 0.000001) ? ((double)(((rn * rn))) / (double)(I_)) : (double)(0LL))));
double vnOut = (-vn * ((surPhobe ? p->hydrophobeIceRestitution : (surPhile ? (double)(0LL) : rest))));
if ((surPhobe && (vnOut < p->hydrophobeIceKick))) { vnOut = p->hydrophobeIceKick; }
double j = ((double)(((vnOut - vn))) / (double)(denom));
vx += ((double)(((j * nx))) / (double)(cnt));
vy += ((double)(((j * ny))) / (double)(cnt));
if ((I_ > 0.000001)) { omega += ((double)(((j * rn))) / (double)(I_)); }
if ((-vn > this->iceImpact)) { this->iceImpact = -vn; }
}
}
if (surPhile) { 
double damp = mExp((double)((((-p->hydrophileIceDrag * p->surfaceBite) * this->glisseGlaceFactor) * dt)));
vx *= damp;
vy *= damp;
omega *= damp;
}
} }
if ((p->iceSlideDrag > 0LL)) { 
double damp = mExp((double)((-p->iceSlideDrag * dt)));
vx *= damp;
vy *= damp;
omega *= damp;
}
if ((omega > MAX_SPIN)) { omega = (double)(MAX_SPIN); } else { if ((omega < -MAX_SPIN)) { omega = (double)(-MAX_SPIN); } }
this->iceVxSum->d[c] = vx;
this->iceVySum->d[c] = vy;
double cnt1 = ((double)(1LL) / (double)(cnt));
this->iceCxSum->d[c] = ((cx - ((double)this->icePushSumX->d[c] * cnt1)) + (double)this->icePushX->d[c]);
this->iceCySum->d[c] = ((cy - ((double)this->icePushSumY->d[c] * cnt1)) + (double)this->icePushY->d[c]);
this->iceOmega->d[c] = omega;
} }
I cBest = -1LL;
{ I c = 0LL; for (; (c < comps); c++) { if ((((I)this->iceCnt->d[c] > 0LL) && ((cBest < 0LL) || ((I)this->iceCnt->d[c] > (I)this->iceCnt->d[cBest])))) { cBest = c; } } }
if ((cBest >= 0LL)) { 
this->gelAngle += ((double)this->iceOmega->d[cBest] * dt);
this->gelCentreX = (double)this->iceCxSum->d[cBest];
this->gelCentreY = (double)this->iceCySum->d[cBest];
} else { 
this->gelAngle = (double)(0LL);
}
{ I c = 0LL; for (; (c < comps); c++) { 
double th = ((double)this->iceOmega->d[c] * dt);
this->icePushSumX->d[c] = ((double)(((mCos((double)(th)) - 1LL))) / (double)(dt));
this->icePushSumY->d[c] = ((double)(mSin((double)(th))) / (double)(dt));
} }
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)frozen->d[i] == 0LL)) { continue; }
I c = (I)labels->d[i];
double px = (((double)posX->d[i] + ((double)velX->d[i] * dt)) + (double)this->icePushX->d[c]);
double py = (((double)posY->d[i] + ((double)velY->d[i] * dt)) + (double)this->icePushY->d[c]);
prdX->d[i] = px;
prdY->d[i] = py;
double rx = (px - (double)this->iceCxSum->d[c]);
double ry = (py - (double)this->iceCySum->d[c]);
double cm1 = (double)this->icePushSumX->d[c];
double sn = (double)this->icePushSumY->d[c];
velX->d[i] = (((double)this->iceVxSum->d[c] + (cm1 * rx)) - (sn * ry));
velY->d[i] = (((double)this->iceVySum->d[c] + (sn * rx)) + (cm1 * ry));
} }
}

void FluidSim::relabel() { 
I n = this->count;
if ((n == 0LL)) { return; }
P<O_SimParams> p = this->params;
double linkR = (p->linkRadiusFactor * p->kernelRadius);
double linkR2 = (linkR * linkR);
double gasSpan = (jsMax((double)(1LL), (double)(p->gasLinkFactor)) - 1LL);
auto d94 = this; P<TA<float>> posX = d94->posX; P<TA<float>> posY = d94->posY; P<TA<int32_t>> labels = d94->labels; P<TA<float>> gasLink = d94->gasLink; 
double gmax = (double)(0LL);
{ I i = 0LL; for (; (i < n); i++) { if (((double)gasLink->d[i] > gmax)) { gmax = (double)gasLink->d[i]; } } }
double gasLinkR = (linkR * ((1LL + (gasSpan * gmax))));
P<SpatialGrid> grid = this->grid;
grid->build(posX, posY, (double)(n));
P<TA<int32_t>> scratch = this->relabelScratch;
P<TA<uint8_t>> marque = this->marque;
auto aPart = [&](double i) -> bool { return (((I)marque->d[(I)(i)] == MARQUE_PART) || ((I)marque->d[(I)(i)] == MARQUE_FIGE)); };
auto forEachNeighbor = [&](double i, const Fn<void(double)> &cb) -> void { 
if (aPart(i)) { return; }
double xi = (double)posX->d[(I)(i)];
double yi = (double)posY->d[(I)(i)];
double gi = (double)gasLink->d[(I)(i)];
double end = grid->collect(posX, posY, xi, yi, gasLinkR, i, scratch, (double)(0LL), (double)(scratch->length()));
{ I e = 0LL; for (; (e < end); e++) { 
I j = (I)scratch->d[e];
if (aPart((double)(j))) { continue; }
double v = ((gi > (double)gasLink->d[j]) ? gi : (double)gasLink->d[j]);
if ((v > 0LL)) { 
double dx = (xi - (double)posX->d[j]);
double dy = (yi - (double)posY->d[j]);
double lr = (linkR * ((1LL + (gasSpan * v))));
if ((((dx * dx) + (dy * dy)) <= (lr * lr))) { cb((double)(j)); }
} else { 
double dx = (xi - (double)posX->d[j]);
double dy = (yi - (double)posY->d[j]);
if ((((dx * dx) + (dy * dy)) <= linkR2)) { cb((double)(j)); }
}
} }
};
double componentCount = labelComponents((double)(n), labels, forEachNeighbor, this->stack);
P<TA<int32_t>> playerPerLabel = this->compScratch;
playerPerLabel->fill(0LL, 0LL, componentCount);
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)this->kind->d[i] == KIND_PLAYER)) { playerPerLabel->d[(I)labels->d[i]]++; }
} }
double playerLabel = (double)(-1LL);
I bestCount = 0LL;
{ I c = 0LL; for (; (c < componentCount); c++) { 
if (((I)playerPerLabel->d[c] > bestCount)) { 
bestCount = (I)playerPerLabel->d[c];
playerLabel = (double)(c);
}
} }
playerLabel = this->preferePilotable(playerLabel, componentCount);
bool inDrainGrip = (this->drainOn && (jsHypot((double)((this->stats->centroidX - this->mouthX)), (double)((this->stats->centroidY - this->mouthY))) < ((this->params->exitRadius * this->exitRadiusFactor) * 1.3)));
this->dansEmprise = inDrainGrip;
if ((playerLabel < 0LL)) { 
this->playerCount = 0LL;
this->enPretCount = 0LL;
if (!inDrainGrip) { this->dispersed = true; }
return;
}
I count = 0LL;
{ I i = 0LL; for (; (i < n); i++) { 
bool bras = ((((I)marque->d[i] == MARQUE_BRAS) || ((I)marque->d[i] == MARQUE_COLLE)) && ((I)this->kind->d[i] == KIND_PLAYER));
if ((bras || (((I)labels->d[i] == playerLabel) && ((double)this->cooldown->d[i] <= 0LL)))) { 
if ((((I)marque->d[i] == MARQUE_RAPPEL) || ((I)marque->d[i] == MARQUE_BUE))) { 
this->velX->d[i] = this->stats->velX;
this->velY->d[i] = this->stats->velY;
if (((I)marque->d[i] == MARQUE_BUE)) { this->goutteBues++; }
marque->d[i] = MARQUE_RIEN;
} else { if (((I)this->kind->d[i] != KIND_PLAYER)) { marque->d[i] = MARQUE_RIEN; } }
this->kind->d[i] = KIND_PLAYER;
this->duCorps->d[i] = 0LL;
count++;
} else { 
if (((I)this->kind->d[i] == KIND_PLAYER)) { 
this->duCorps->d[i] = 1LL;
marque->d[i] = MARQUE_RIEN;
}
this->kind->d[i] = KIND_FREE;
}
} }
this->playerCount = count;
this->updatePlayerStats();
double capture = this->captureRadius();
double cIn2 = (capture * capture);
double cOut = (capture * 1.15);
double cOut2 = (cOut * cOut);
double cx2 = this->stats->centroidX;
double cy2 = this->stats->centroidY;
bool haloActif = !this->drainOn;
I prets = 0LL;
{ I i = 0LL; for (; (i < n); i++) { 
if ((((I)this->duCorps->d[i] == 0LL) || ((I)this->kind->d[i] != KIND_FREE))) { continue; }
if ((((I)this->frozen->d[i] == 1LL) || ((I)this->gaseous->d[i] == 1LL))) { 
this->duCorps->d[i] = 1LL;
continue;
}
double dx = ((double)posX->d[i] - cx2);
double dy = ((double)posY->d[i] - cy2);
double d2 = ((dx * dx) + (dy * dy));
bool dedans = (haloActif && (((I)this->duCorps->d[i] == 2LL) ? (d2 <= cOut2) : (d2 <= cIn2)));
this->duCorps->d[i] = (dedans ? 2LL : 1LL);
if (dedans) { prets++; }
} }
this->enPretCount = prets;
if (inDrainGrip) { 
this->belowCritical = false;
return;
}
this->belowCritical = ((((count + prets)) * p->litersPerParticle) < (p->criticalVolumeLiters * this->criticalFactor));
if ((count < 2LL)) { this->dispersed = true; }
}

double FluidSim::preferePilotable(double playerLabel, double componentCount) { 
if (((playerLabel < 0LL) || this->freezeIntent)) { return playerLabel; }
I n = this->count;
P<TA<int32_t>> labels = this->labels;
P<TA<int32_t>> liquide = this->compLiquide;
liquide->fill(0LL, 0LL, componentCount);
{ I i = 0LL; for (; (i < n); i++) { 
if ((((I)this->kind->d[i] == KIND_PLAYER) && ((I)this->frozen->d[i] == 0LL))) { liquide->d[(I)labels->d[i]]++; }
} }
double meilleur = playerLabel;
{ I c = 0LL; for (; (c < componentCount); c++) { 
if (((I)liquide->d[c] > (I)liquide->d[(I)(meilleur)])) { meilleur = (double)(c); }
} }
if ((meilleur == playerLabel)) { return playerLabel; }
P<O_SimParams> p = this->params;
bool viable = (((I)liquide->d[(I)(meilleur)] * p->litersPerParticle) >= (p->criticalVolumeLiters * this->criticalFactor));
return (viable ? meilleur : playerLabel);
}

void FluidSim::updatePlayerStats() { 
I n = this->count;
double cx = (double)(0LL);
double cy = (double)(0LL);
double vx = (double)(0LL);
double vy = (double)(0LL);
I m = 0LL;
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)this->kind->d[i] != KIND_PLAYER)) { continue; }
cx += (double)this->posX->d[i];
cy += (double)this->posY->d[i];
vx += (double)this->velX->d[i];
vy += (double)this->velY->d[i];
m++;
} }
if ((m == 0LL)) { return; }
cx /= (double)(m);
cy /= (double)(m);
vx /= (double)(m);
vy /= (double)(m);
double r2sum = (double)(0LL);
{ I i = 0LL; for (; (i < n); i++) { 
if (((I)this->kind->d[i] != KIND_PLAYER)) { continue; }
double dx = ((double)this->posX->d[i] - cx);
double dy = ((double)this->posY->d[i] - cy);
r2sum += ((dx * dx) + (dy * dy));
} }
this->stats->count = (double)(m);
this->stats->centroidX = cx;
this->stats->centroidY = cy;
this->stats->velX = vx;
this->stats->velY = vy;
this->stats->rmsRadius = std::sqrt((double)(((double)(r2sum) / (double)(m))));
}

P<O_totalMomentum> FluidSim::totalMomentum() { 
double px = (double)(0LL);
double py = (double)(0LL);
{ I i = 0LL; for (; (i < this->count); i++) { 
px += (double)this->velX->d[i];
py += (double)this->velY->d[i];
} }
return ({ auto o95 = neuf<O_totalMomentum>(); o95->px = px; o95->py = py; o95; });
}

double FluidSim::aliveCount() { 
return (double)((this->playerCount + this->enPretCount));
}

double FluidSim::liters() { 
return (this->aliveCount() * this->params->litersPerParticle);
}

FluidSim::FluidSim(const P<O_SimParams> &params, const P<O_Bounds> &bounds, double capacity) { this->count = 0LL;
this->freezeIntent = false;
this->gasIntent = false;
this->chill = (double)(0LL);
this->iceImpact = (double)(0LL);
this->spongeBites = 0LL;
this->coupelleBues = 0LL;
this->iceComps = (double)(0LL);
this->iceLabelTtl = 0LL;
this->iceDirty = true;
this->boxes = arr<P<O_ObstacleBox>>({});
this->sponges = arr<P<Sponge>>({});
this->coupelles = arr<P<O_CoupelleSim>>({});
this->conduits = arr<P<O_conduits>>({});
this->codexContacts = neuf<TA<uint8_t>>(30LL);
this->baseVolume = (double)(0LL);
this->playerCount = 0LL;
this->dispersed = false;
this->swallowed = 0LL;
this->swallowedIce = 0LL;
this->perdusVide = 0LL;
this->videCarry = (double)(0LL);
this->chauffeFrac = (double)(0LL);
this->froidFrac = (double)(0LL);
this->dashBudget = (double)(0LL);
this->dashBudgetMax = (double)(3LL);
this->premiereVapeurRendue = false;
this->recondBonus = (double)(0LL);
this->exitRadiusFactor = (double)(1LL);
this->reabsorbFactor = (double)(1LL);
this->vaporTollFactor = (double)(1LL);
this->iceBounceFactor = (double)(1LL);
this->spongeGripFactor = (double)(1LL);
this->criticalFactor = (double)(1LL);
this->basculeFactor = (double)(1LL);
this->perteGazFactor = (double)(1LL);
this->perteGrilleFactor = (double)(1LL);
this->ecartX = (double)(0LL);
this->ecartY = (double)(0LL);
this->dansCourant = 0LL;
this->ecartTenu = (double)(0LL);
this->priseSasGlaceFactor = (double)(1LL);
this->glisseGlaceFactor = (double)(1LL);
this->gelTenace = false;
this->figes = 0LL;
this->goutteBues = 0LL;
this->corpsDansFige = -1LL;
this->abrite = false;
this->jetVitesseFactor = (double)(1LL);
this->jetDebitFactor = (double)(1LL);
this->surchauffesVides = neuf<JSet<double>>();
this->generation = 0LL;
this->mouthX = (double)(0LL);
this->mouthY = (double)(0LL);
this->drainOn = false;
this->stats = ({ auto o51 = neuf<O_PlayerStats>(); o51->count = (double)(0LL); o51->centroidX = (double)(0LL); o51->centroidY = (double)(0LL); o51->velX = (double)(0LL); o51->velY = (double)(0LL); o51->rmsRadius = (double)(1LL); o51; });
this->ejectCarry = (double)(0LL);
this->stepIndex = 0LL;
this->noyauxWasm = P<Exclu>(nul);
this->moteurWasm = false;
this->hasCold = false;
this->hasHeat = false;
this->hasGrille = false;
this->hasSurchauffeur = false;
this->coldBoxes = arr<P<O_ObstacleBox>>({});
this->heatBoxes = arr<P<O_ObstacleBox>>({});
this->grilleBoxes = arr<P<O_ObstacleBox>>({});
this->chemBoxes = arr<P<O_ObstacleBox>>({});
this->baseChemBoxes = arr<P<O_ObstacleBox>>({});
this->surchIdx = arr<double>({});
this->surchFrole = arr<P<O_ObstacleBox>>({});
this->heatCarry = (double)(0LL);
this->gasIdleCarry = (double)(0LL);
this->baseBoxes = arr<P<O_ObstacleBox>>({});
this->spongeDefs = arr<P<O_SpongeDef>>({});
this->grilleCarry = (double)(0LL);
this->vaporBank = 0LL;
this->roseePerlee = 0LL;
this->gelCentreX = (double)(0LL);
this->gelCentreY = (double)(0LL);
this->gelAngle = (double)(0LL);
this->recondCarry = (double)(0LL);
this->recondYield = (double)(0LL);
this->recondSeed = 1LL;
this->belowCritical = false;
this->dansEmprise = false;
this->enPretCount = 0LL;
this->criticalTimer = (double)(0LL);
this->rass = ({ auto o52 = neuf<O_rass>(); o52->actif = false; o52->vu = false; o52->resteX = (double)(0LL); o52->resteY = (double)(0LL); o52->uX = (double)(0LL); o52->uY = (double)(0LL); o52; });
this->accPuits = ({ auto o53 = neuf<O_Accel>(); o53->ax = (double)(0LL); o53->ay = (double)(0LL); o53; });
this->scratchCP = ({ auto o54 = neuf<O_FormeContact>(); o54->dist = (double)(0LL); o54->nx = (double)(0LL); o54->ny = (double)(0LL); o54; });
this->bornesObstacles = neuf<TA<double>>(64LL);
this->bornesChimie = neuf<TA<double>>(64LL);
this->params = params;
this->bounds = bounds;
this->capacity = capacity;
this->posX = neuf<TA<float>>(capacity);
this->posY = neuf<TA<float>>(capacity);
this->prdX = neuf<TA<float>>(capacity);
this->prdY = neuf<TA<float>>(capacity);
this->velX = neuf<TA<float>>(capacity);
this->velY = neuf<TA<float>>(capacity);
this->lambda = neuf<TA<float>>(capacity);
this->dpX = neuf<TA<float>>(capacity);
this->dpY = neuf<TA<float>>(capacity);
this->dvX = neuf<TA<float>>(capacity);
this->dvY = neuf<TA<float>>(capacity);
this->density = neuf<TA<float>>(capacity);
this->kind = neuf<TA<uint8_t>>(capacity);
this->cooldown = neuf<TA<float>>(capacity);
this->marque = neuf<TA<uint8_t>>(capacity);
this->place = neuf<TA<float>>(capacity);
this->labels = neuf<TA<int32_t>>(capacity);
this->frost = neuf<TA<float>>(capacity);
this->frozen = neuf<TA<uint8_t>>(capacity);
this->vapor = neuf<TA<float>>(capacity);
this->ionise = neuf<TA<float>>(capacity);
this->gasLink = neuf<TA<float>>(capacity);
this->gaseous = neuf<TA<uint8_t>>(capacity);
this->livreParChamp = neuf<TA<uint8_t>>(capacity);
this->welded = neuf<TA<uint8_t>>(capacity);
this->souffle = neuf<TA<float>>(capacity);
this->duCorps = neuf<TA<uint8_t>>(capacity);
this->iceVxSum = neuf<TA<float>>(capacity);
this->puitsAxSum = neuf<TA<float>>(capacity);
this->puitsAySum = neuf<TA<float>>(capacity);
this->puitsCnt = neuf<TA<int32_t>>(capacity);
this->iceVySum = neuf<TA<float>>(capacity);
this->iceCnt = neuf<TA<int32_t>>(capacity);
this->iceNxSum = neuf<TA<float>>(capacity);
this->iceNySum = neuf<TA<float>>(capacity);
this->iceWeld = neuf<TA<uint8_t>>(capacity);
this->iceCxSum = neuf<TA<float>>(capacity);
this->iceCySum = neuf<TA<float>>(capacity);
this->icePxSum = neuf<TA<float>>(capacity);
this->icePySum = neuf<TA<float>>(capacity);
this->icePCnt = neuf<TA<int32_t>>(capacity);
this->iceInertia = neuf<TA<float>>(capacity);
this->iceOmega = neuf<TA<float>>(capacity);
this->icePhobe = neuf<TA<int32_t>>(capacity);
this->icePhile = neuf<TA<int32_t>>(capacity);
this->icePushSumX = neuf<TA<float>>(capacity);
this->icePushSumY = neuf<TA<float>>(capacity);
this->icePushX = neuf<TA<float>>(capacity);
this->icePushY = neuf<TA<float>>(capacity);
this->icePushMax = neuf<TA<float>>(capacity);
this->iceLabels = neuf<TA<int32_t>>(capacity);
this->compScratch = neuf<TA<int32_t>>(capacity);
this->compLiquide = neuf<TA<int32_t>>(capacity);
this->relabelScratch = neuf<TA<int32_t>>(2048LL);
this->reorderPerm = neuf<TA<int32_t>>(capacity);
this->reorderScratch = neuf<TA<float>>(capacity);
this->stack = neuf<TA<int32_t>>(capacity);
this->nbStart = neuf<TA<int32_t>>((capacity + 1LL));
this->nbList = neuf<TA<int32_t>>((capacity * MAX_NEIGHBORS));
this->pairDx = neuf<TA<float>>((capacity * MAX_NEIGHBORS));
this->pairDy = neuf<TA<float>>((capacity * MAX_NEIGHBORS));
this->pairW = neuf<TA<float>>((capacity * MAX_NEIGHBORS));
this->pairC = neuf<TA<float>>((capacity * MAX_NEIGHBORS));
this->contactTime = neuf<TA<float>>(capacity);
this->dansConduit = neuf<TA<uint8_t>>(capacity);
this->conduitOuvert = neuf<TA<uint8_t>>(capacity);
this->conduitArc = neuf<TA<uint8_t>>(capacity);
this->conduitNX = neuf<TA<float>>(capacity);
this->conduitNY = neuf<TA<float>>(capacity);
this->conduitDist = neuf<TA<float>>(capacity);
this->conduitRayon = neuf<TA<float>>(capacity);
this->conduitQX = neuf<TA<float>>(capacity);
this->conduitQY = neuf<TA<float>>(capacity);
this->contactMat = neuf<TA<int8_t>>(capacity)->fill(-1LL);
this->contactNX = neuf<TA<float>>(capacity);
this->contactNY = neuf<TA<float>>(capacity);
this->contactVn = neuf<TA<float>>(capacity);
this->lastKernelRadius = params->kernelRadius;
this->lastSpacing = params->particleSpacing;
this->kernels = makeKernels(params->kernelRadius);
this->restDensity = computeRestDensity(params->kernelRadius, params->particleSpacing);
this->grid = this->makeGrid(); }

double SpatialGrid::cellIndex(double x, double y) { 
double cx = (double)(jsFloor((double)(((double)(((x - this->minX))) / (double)(this->cellSize)))));
double cy = (double)(jsFloor((double)(((double)(((y - this->minY))) / (double)(this->cellSize)))));
if ((cx < 0LL)) { cx = (double)(0LL); } else { if ((cx >= this->nx)) { cx = (this->nx - 1LL); } }
if ((cy < 0LL)) { cy = (double)(0LL); } else { if ((cy >= this->ny)) { cy = (this->ny - 1LL); } }
return ((cy * this->nx) + cx);
}

void SpatialGrid::build(const P<TA<float>> &posX, const P<TA<float>> &posY, double count) { 
this->count = count;
double ncells = (this->nx * this->ny);
this->starts->fill(0LL);
{ I i = 0LL; for (; (i < count); i++) { 
double c = this->cellIndex((double)posX->d[i], (double)posY->d[i]);
this->cellOf->d[i] = c;
this->starts->d[(I)((c + 1LL))]++;
} }
{ I c = 0LL; for (; (c < ncells); c++) { 
this->starts->d[(c + 1LL)] += (I)this->starts->d[c];
this->cursor->d[c] = (I)this->starts->d[c];
} }
{ I i = 0LL; for (; (i < count); i++) { 
I c = (I)this->cellOf->d[i];
this->entries->d[this->cursor->d[c]++] = i;
} }
}

double SpatialGrid::collect(const P<TA<float>> &posX, const P<TA<float>> &posY, double x, double y, double radius, double self, const P<TA<int32_t>> &out, double offset, double max) { 
if ((this->count == 0LL)) { return offset; }
double r2max = (radius * radius);
double nx1 = (this->nx - 1LL);
double ny1 = (this->ny - 1LL);
double cx0 = (double)(jsFloor((double)(((double)((((x - radius) - this->minX))) / (double)(this->cellSize)))));
double cy0 = (double)(jsFloor((double)(((double)((((y - radius) - this->minY))) / (double)(this->cellSize)))));
double cx1 = (double)(jsFloor((double)(((double)((((x + radius) - this->minX))) / (double)(this->cellSize)))));
double cy1 = (double)(jsFloor((double)(((double)((((y + radius) - this->minY))) / (double)(this->cellSize)))));
if ((cx0 < 0LL)) { cx0 = (double)(0LL); } else { if ((cx0 > nx1)) { cx0 = nx1; } }
if ((cy0 < 0LL)) { cy0 = (double)(0LL); } else { if ((cy0 > ny1)) { cy0 = ny1; } }
if ((cx1 < 0LL)) { cx1 = (double)(0LL); } else { if ((cx1 > nx1)) { cx1 = nx1; } }
if ((cy1 < 0LL)) { cy1 = (double)(0LL); } else { if ((cy1 > ny1)) { cy1 = ny1; } }
double cursor = offset;
double cap = (offset + max);
{ double cy = cy0; for (; (cy <= cy1); cy++) { 
{ double cx = cx0; for (; (cx <= cx1); cx++) { 
double c = ((cy * this->nx) + cx);
I end = (I)this->starts->d[(I)((c + 1LL))];
{ I e = (I)this->starts->d[(I)(c)]; for (; (e < end); e++) { 
I j = (I)this->entries->d[e];
if ((j == self)) { continue; }
double dx = (x - (double)posX->d[j]);
double dy = (y - (double)posY->d[j]);
if ((((dx * dx) + (dy * dy)) < r2max)) { 
out->d[(I)(cursor++)] = j;
if ((cursor >= cap)) { return cursor; }
}
} }
} }
} }
return cursor;
}

double SpatialGrid::copyOrder(const P<TA<int32_t>> &out) { 
out->set(this->entries->subarray(0LL, this->count));
return this->count;
}

void SpatialGrid::forEachNeighbor(double x, double y, double radius, const Fn<void(double)> &cb) { 
if ((this->count == 0LL)) { return; }
double nx1 = (this->nx - 1LL);
double ny1 = (this->ny - 1LL);
double cx0 = (double)(jsFloor((double)(((double)((((x - radius) - this->minX))) / (double)(this->cellSize)))));
double cy0 = (double)(jsFloor((double)(((double)((((y - radius) - this->minY))) / (double)(this->cellSize)))));
double cx1 = (double)(jsFloor((double)(((double)((((x + radius) - this->minX))) / (double)(this->cellSize)))));
double cy1 = (double)(jsFloor((double)(((double)((((y + radius) - this->minY))) / (double)(this->cellSize)))));
if ((cx0 < 0LL)) { cx0 = (double)(0LL); } else { if ((cx0 > nx1)) { cx0 = nx1; } }
if ((cy0 < 0LL)) { cy0 = (double)(0LL); } else { if ((cy0 > ny1)) { cy0 = ny1; } }
if ((cx1 < 0LL)) { cx1 = (double)(0LL); } else { if ((cx1 > nx1)) { cx1 = nx1; } }
if ((cy1 < 0LL)) { cy1 = (double)(0LL); } else { if ((cy1 > ny1)) { cy1 = ny1; } }
{ double cy = cy0; for (; (cy <= cy1); cy++) { 
{ double cx = cx0; for (; (cx <= cx1); cx++) { 
double c = ((cy * this->nx) + cx);
I end = (I)this->starts->d[(I)((c + 1LL))];
{ I e = (I)this->starts->d[(I)(c)]; for (; (e < end); e++) { 
cb((double)((I)this->entries->d[e]));
} }
} }
} }
}

SpatialGrid::SpatialGrid(double minX, double minY, double maxX, double maxY, double cellSize, double capacity) { this->count = (double)(0LL);
this->cellSize = cellSize;
this->minX = minX;
this->minY = minY;
this->nx = (double)(jsMax(1LL, jsCeil((double)(((double)(((maxX - minX))) / (double)(cellSize))))));
this->ny = (double)(jsMax(1LL, jsCeil((double)(((double)(((maxY - minY))) / (double)(cellSize))))));
double ncells = (this->nx * this->ny);
this->cellOf = neuf<TA<int32_t>>(capacity);
this->starts = neuf<TA<int32_t>>((ncells + 1LL));
this->cursor = neuf<TA<int32_t>>(ncells);
this->entries = neuf<TA<int32_t>>(capacity); }

bool Sponge::contains(double x, double y) { 
return ((((x >= this->def->minX) && (x < this->maxX)) && (y >= this->def->minY)) && (y < this->maxY));
}

double Sponge::cellIndexAt(double x, double y) { 
I cx = jsFloor((double)(((double)(((x - this->def->minX))) / (double)(this->def->cellSize))));
I cy = jsFloor((double)(((double)(((y - this->def->minY))) / (double)(this->def->cellSize))));
if (((((cx < 0LL) || (cx >= this->def->cols)) || (cy < 0LL)) || (cy >= this->def->rows))) { return (double)(-1LL); }
return ((cy * this->def->cols) + cx);
}

bool Sponge::isSolid(double cell) { 
return ((double)this->saturation->d[(I)(cell)] >= this->def->capacityPerCell);
}

void Sponge::absorb(double cell) { 
this->saturation->d[(I)(cell)]++;
}

P<O_ObstacleBox> Sponge::cellBounds(double cell) { 
double cx = std::fmod(cell, this->def->cols);
I cy = jsFloor((double)(((double)(cell) / (double)(this->def->cols))));
double s = this->def->cellSize;
double minX = (this->def->minX + (cx * s));
double minY = (this->def->minY + (cy * s));
return ({ auto o96 = neuf<O_ObstacleBox>(); o96->minX = minX; o96->minY = minY; o96->maxX = (minX + s); o96->maxY = (minY + s); o96; });
}

Sponge::Sponge(const P<O_SpongeDef> &def) { 
this->def = def;
this->saturation = neuf<TA<float>>((def->cols * def->rows));
this->maxX = (def->minX + (def->cols * def->cellSize));
this->maxY = (def->minY + (def->rows * def->cellSize)); }

bool Gestes::partPosee() { 
return this->part->posee;
}

P<O_partLaissee> Gestes::partLaissee() { 
P<O_part> p = this->part;
if (!p->posee) { return P<O_partLaissee>(nul); }
return ({ auto o104 = neuf<O_partLaissee>(); o104->x = p->x; o104->y = p->y; o104->rayon = (this->sim->params->particleSpacing * std::sqrt((double)(((double)(((p->n * 0.866))) / (double)(M_PI))))); o104->rappel_ = (p->rappel_ > 0LL); o104; });
}

Str Gestes::abrite() { 
return this->abri->sorte;
}

bool Gestes::cramponPris() { 
return this->crampon->pris;
}

P<O_miroir> Gestes::miroir() { 
if (((this->tenu != s_37) || !this->entier(s_4, 0.5))) { return P<O_miroir>(nul); }
double dx = (this->viseX - this->sim->stats->centroidX);
double dy = (this->viseY - this->sim->stats->centroidY);
double d = jsHypot((double)(dx), (double)(dy));
return ((d < 1LL) ? P<O_miroir>(nul) : ({ auto o105 = neuf<O_miroir>(); o105->dx = ((double)(dx) / (double)(d)); o105->dy = ((double)(dy) / (double)(d)); o105; }));
}

bool Gestes::grappinPris() { 
return this->bras->accroche;
}

double Gestes::fissuresRestantes() { 
return (double)(jsMax(0LL, (((this->ajouts->has(s_38) ? 2LL : 1LL)) - this->fissures)));
}

double Gestes::chargeFrac() { 
return (this->ajouts->has(s_39) ? ((double)(this->charge) / (double)(G->chargeGouttes)) : (double)(0LL));
}

Gen<double> Gestes::corps() { 
P<FluidSim> s = this->sim;
{ I i = 0LL; for (; (i < s->count); i++) { if (((I)s->kind->d[i] == KIND_PLAYER)) { co_yield i; } } }
}

bool Gestes::entier(Str etat, double seuil) { 
P<FluidSim> s = this->sim;
if ((s->dispersed || (s->playerCount < 12LL))) { return false; }
I n = 0LL;
{ auto f106 = this->corps(); while (f106.suivant()) { double i = f106.valeur(); { 
Str e = (((I)s->frozen->d[(I)(i)] == 1LL) ? s_2 : (((I)s->gaseous->d[(I)(i)] == 1LL) ? s_3 : s_4));
if ((e == etat)) { n++; }
} } }
return (n >= (s->playerCount * seuil));
}

P<O_vers> Gestes::vers(double aimX, double aimY) { 
this->sim->updatePlayerStats();
double dx = (aimX - this->sim->stats->centroidX);
double dy = (aimY - this->sim->stats->centroidY);
double d = jsHypot((double)(dx), (double)(dy));
return ((d < 0.001) ? P<O_vers>(nul) : ({ auto o107 = neuf<O_vers>(); o107->dx = ((double)(dx) / (double)(d)); o107->dy = ((double)(dy) / (double)(d)); o107->d = d; o107; }));
}

double Gestes::libre(double x, double y, double dx, double dy, double max) { 
P<FluidSim> s = this->sim;
{ I d = 12LL; for (; (d <= max); d += 12LL) { 
double px = (x + (dx * d));
double py = (y + (dy * d));
if (((((px < s->bounds->minX) || (px > s->bounds->maxX)) || (py < s->bounds->minY)) || (py > s->bounds->maxY))) { return (double)((d - 12LL)); }
{ auto f108 = s->boxes; for (I i_f108 = 0; i_f108 < f108->taille(); i_f108++) { P<O_ObstacleBox> b = f108->elem(i_f108); { if (((b->material != MAT_GRILLE) && dansForme(b, px, py))) { return (double)((d - 12LL)); } } } }
} }
return max;
}

void Gestes::pousse(double ax, double ay) { 
P<FluidSim> s = this->sim;
{ auto f109 = this->corps(); while (f109.suivant()) { double i = f109.valeur(); { 
s->velX->d[(I)(i)] += ax;
s->velY->d[(I)(i)] += ay;
} } }
}

P<O_paroi> Gestes::paroi(double marge) { 
P<FluidSim> s = this->sim;
P<O_Bounds> b = s->bounds;
double r = ((s->params->particleSpacing * 0.5) + marge);
I nx = 0LL;
I ny = 0LL;
I k = 0LL;
{ auto f110 = this->corps(); while (f110.suivant()) { double i = f110.valeur(); { 
if ((((I)s->contactMat->d[(I)(i)] >= 0LL) && ((I)s->contactMat->d[(I)(i)] != MAT_HYDROPHOBE))) { k++; }
if (((double)s->posX->d[(I)(i)] < (b->minX + r))) { 
nx++;
k++;
}
if (((double)s->posX->d[(I)(i)] > (b->maxX - r))) { 
nx--;
k++;
}
if (((double)s->posY->d[(I)(i)] < (b->minY + r))) { 
ny++;
k++;
}
if (((double)s->posY->d[(I)(i)] > (b->maxY - r))) { 
ny--;
k++;
}
} } }
return ((k > 0LL) ? ({ auto o111 = neuf<O_paroi>(); o111->nx = nx; o111->ny = ny; o111; }) : P<O_paroi>(nul));
}

bool Gestes::appuie(Str id, double x, double y) { 
if (vrai(this->abri->sorte)) { return false; }
this->viseX = x;
this->viseY = y;
{ Str w112 = id; switch (w112 == s_40 ? 0 : w112 == s_35 ? 1 : w112 == s_41 ? 2 : w112 == s_42 ? 3 : w112 == s_43 ? 4 : w112 == s_44 ? 5 : -1) { case 0: { return this->dashEau(x, y); }
case 1: { return (this->part->posee ? (this->ajouts->has(s_9) ? this->saute() : this->rappelle()) : this->laisse(x, y)); }
case 2: { return this->fissure(x, y); }
case 3: { return this->eclat(x, y); }
case 4: { return this->souffle(x, y); }
case 5: { if (this->ajouts->has(s_45)) { break; }
return this->vire(x, y); } } }
this->tenu = id;
return ((id == s_46) ? this->tendBras(x, y) : true);
}

void Gestes::vise(double x, double y) { 
this->viseX = x;
this->viseY = y;
}

void Gestes::relache() { 
Str id = this->tenu;
this->tenu = Str(nul);
if ((id == s_47)) { this->lacheCrampon(); }
if ((id == s_46)) { this->lacheBras(); }
}

bool Gestes::rappelle() { 
P<FluidSim> s = this->sim;
if ((!this->part->posee || (this->part->rappel_ > 0LL))) { return false; }
this->part->rappel_ = G->rappelDuree;
{ I i = 0LL; for (; (i < s->count); i++) { 
if (((I)s->marque->d[i] != MARQUE_PART)) { continue; }
s->marque->d[i] = MARQUE_RAPPEL;
s->cooldown->d[i] = 0LL;
} }
return true;
}

bool Gestes::dashEau(double x, double y) { 
P<FluidSim> s = this->sim;
P<O_SimParams> p = s->params;
if (!this->entier(s_4)) { return false; }
P<O_vers> v = this->vers(x, y);
if (!vrai(v)) { return false; }
bool boulet = this->ajouts->has(s_48);
I n = jsRound((double)((s->playerCount * G->dashPart)));
P<Arr<P<O_rang>>> rang = arr<P<O_rang>>({});
{ auto f113 = this->corps(); while (f113.suivant()) { double i = f113.valeur(); { 
if ((((I)s->frozen->d[(I)(i)] == 1LL) || ((I)s->gaseous->d[(I)(i)] == 1LL))) { continue; }
rang->push(({ auto o114 = neuf<O_rang>(); o114->i = i; o114->d = (((((double)s->posX->d[(I)(i)] - s->stats->centroidX)) * v->dx) + ((((double)s->posY->d[(I)(i)] - s->stats->centroidY)) * v->dy)); o114; }));
} } }
if ((rang->length() < (n + 6LL))) { return false; }
rang->sort([&](const P<O_rang> &a, const P<O_rang> &b) -> double { return (b->d - a->d); });
auto d115 = s->stats; double velX = d115->velX; double velY = d115->velY; 
double px = (double)(0LL);
double py = (double)(0LL);
{ I k = 0LL; for (; (k < n); k++) { 
double i = rang->at(k)->i;
double lat = (((((double)s->posY->d[(I)(i)] - s->stats->centroidY)) * v->dx) - ((((double)s->posX->d[(I)(i)] - s->stats->centroidX)) * v->dy));
double a = (boulet ? (double)(0LL) : (jsMax((double)(-1LL), (double)(jsMin((double)(1LL), (double)(((double)(lat) / (double)(jsMax((double)(1LL), (double)(s->stats->rmsRadius)))))))) * G->dashEventail));
double vt = (G->dashVitesse * ((boulet ? (double)(1LL) : (0.85 + (0.3 * (std::fmod(((k * 0.618)), 1LL)))))));
double ux = ((v->dx * mCos((double)(a))) - (v->dy * mSin((double)(a))));
double uy = ((v->dx * mSin((double)(a))) + (v->dy * mCos((double)(a))));
double nx = (velX + (ux * vt));
double ny = (velY + (uy * vt));
px += (nx - (double)s->velX->d[(I)(i)]);
py += (ny - (double)s->velY->d[(I)(i)]);
s->velX->d[(I)(i)] = nx;
s->velY->d[(I)(i)] = ny;
s->posX->d[(I)(i)] += (v->dx * p->kernelRadius);
s->posY->d[(I)(i)] += (v->dy * p->kernelRadius);
s->kind->d[(I)(i)] = KIND_FREE;
s->cooldown->d[(I)(i)] = (p->reabsorbCooldown * s->reabsorbFactor);
s->duCorps->d[(I)(i)] = 2LL;
s->enPretCount++;
s->marque->d[(I)(i)] = (boulet ? MARQUE_BOULET : MARQUE_RIEN);
s->playerCount--;
} }
this->pousse(((double)(-px) / (double)(s->playerCount)), ((double)(-py) / (double)(s->playerCount)));
if (boulet) { this->boulet = G->bouletDuree; }
s->updatePlayerStats();
return true;
}

void Gestes::tientBoulet(double dt) { 
P<FluidSim> s = this->sim;
this->boulet -= dt;
I n = 0LL;
double x = (double)(0LL);
double y = (double)(0LL);
double vx = (double)(0LL);
double vy = (double)(0LL);
{ I i = 0LL; for (; (i < s->count); i++) { 
if (((I)s->marque->d[i] != MARQUE_BOULET)) { continue; }
n++;
x += (double)s->posX->d[i];
y += (double)s->posY->d[i];
vx += (double)s->velX->d[i];
vy += (double)s->velY->d[i];
} }
if ((n == 0LL)) { return; }
x /= (double)(n);
y /= (double)(n);
vx /= (double)(n);
vy /= (double)(n);
double k = (1LL - mExp((double)((-14LL * dt))));
{ I i = 0LL; for (; (i < s->count); i++) { 
if (((I)s->marque->d[i] != MARQUE_BOULET)) { continue; }
if ((this->boulet <= 0LL)) { 
s->marque->d[i] = MARQUE_RIEN;
continue;
}
s->velX->d[i] += ((((vx + (((x - (double)s->posX->d[i])) * 2LL)) - (double)s->velX->d[i])) * k);
s->velY->d[i] += ((((vy + (((y - (double)s->posY->d[i])) * 2LL)) - (double)s->velY->d[i])) * k);
} }
}

bool Gestes::tendBras(double x, double y) { 
P<FluidSim> s = this->sim;
P<O_bras> b = this->bras;
if (b->actif) { return false; }
P<O_vers> v = this->vers(x, y);
if ((!vrai(v) || !this->entier(s_4))) { return false; }
I n = jsRound((double)((s->playerCount * G->brasPart)));
P<Arr<P<O_rang2>>> rang = arr<P<O_rang2>>({});
{ auto f116 = this->corps(); while (f116.suivant()) { double i = f116.valeur(); { 
if ((((I)s->frozen->d[(I)(i)] == 1LL) || ((I)s->gaseous->d[(I)(i)] == 1LL))) { continue; }
double rx = ((double)s->posX->d[(I)(i)] - s->stats->centroidX);
double ry = ((double)s->posY->d[(I)(i)] - s->stats->centroidY);
rang->push(({ auto o117 = neuf<O_rang2>(); o117->i = i; o117->d = (((rx * v->dx) + (ry * v->dy)) - (jsAbs((double)(((ry * v->dx) - (rx * v->dy)))) * 0.8)); o117; }));
} } }
if ((rang->length() < (n * 2LL))) { return false; }
rang->sort([&](const P<O_rang2> &p, const P<O_rang2> &q) -> double { return (q->d - p->d); });
{ I k = 0LL; for (; (k < n); k++) { 
s->marque->d[(I)(rang->at(k)->i)] = MARQUE_BRAS;
s->place->d[(I)(rang->at(k)->i)] = k;
} }
({ auto a118 = b; a118->actif = true; a118->L = (double)(20LL); a118->dx = v->dx; a118->dy = v->dy; a118->n = n; a118->accroche = false; a118->servi = false; a118; });
return true;
}

void Gestes::lacheBras() { 
if (this->bras->accroche) { this->decroche(); }
}

void Gestes::decroche() { 
P<FluidSim> s = this->sim;
P<O_bras> b = this->bras;
b->accroche = false;
b->servi = true;
{ I i = 0LL; for (; (i < s->count); i++) { 
if ((((I)s->marque->d[i] != MARQUE_COLLE) || ((I)s->kind->d[i] != KIND_PLAYER))) { continue; }
this->colles = true;
s->kind->d[i] = KIND_FREE;
s->cooldown->d[i] = 3LL;
s->duCorps->d[i] = 1LL;
s->playerCount--;
} }
s->updatePlayerStats();
}

void Gestes::majBras(double dt) { 
P<FluidSim> s = this->sim;
P<O_bras> b = this->bras;
double bx = (double)(0LL);
double by = (double)(0LL);
double bvx = (double)(0LL);
double bvy = (double)(0LL);
I m = 0LL;
{ auto f119 = this->corps(); while (f119.suivant()) { double i = f119.valeur(); { 
if ((((I)s->marque->d[(I)(i)] == MARQUE_BRAS) || ((I)s->marque->d[(I)(i)] == MARQUE_COLLE))) { continue; }
bx += (double)s->posX->d[(I)(i)];
by += (double)s->posY->d[(I)(i)];
bvx += (double)s->velX->d[(I)(i)];
bvy += (double)s->velY->d[(I)(i)];
m++;
} } }
if (((m < 6LL) || s->dispersed)) { return this->rangeBras(); }
bx /= (double)(m);
by /= (double)(m);
bvx /= (double)(m);
bvy /= (double)(m);
double R = ((s->params->particleSpacing * std::sqrt((double)(((double)(((m * 0.866))) / (double)(M_PI))))) * 0.8);
bool tenu = ((this->tenu == s_46) && !b->servi);
if (b->accroche) { 
double dx = (b->ax - bx);
double dy = (b->ay - by);
double d = jsHypot((double)(dx), (double)(dy));
double arrive = s->rayonCompact();
if ((!tenu || (d < (arrive + 24LL)))) { return this->decroche(); }
b->dx = ((double)(dx) / (double)(d));
b->dy = ((double)(dy) / (double)(d));
double k = (1LL - mExp((double)((-5LL * dt))));
double v = jsMin((double)(G->grappinVitesse), (double)((((d - arrive)) * 3.5)));
{ auto f120 = this->corps(); while (f120.suivant()) { double i = f120.valeur(); { 
if (((I)s->marque->d[(I)(i)] == MARQUE_COLLE)) { 
s->velX->d[(I)(i)] = 0LL;
s->velY->d[(I)(i)] = 0LL;
continue;
}
s->velX->d[(I)(i)] += ((((b->dx * v) - (double)s->velX->d[(I)(i)])) * k);
s->velY->d[(I)(i)] += ((((b->dy * v) - (double)s->velY->d[(I)(i)])) * k);
} } }
b->L = jsMax((double)(0LL), (double)((d - R)));
return;
}
double tipL = (double)(0LL);
I tipN = 0LL;
I touche = 0LL;
double tx = (double)(0LL);
double ty = (double)(0LL);
I q = jsMax(6LL, jsRound((double)((b->n * 0.08))));
{ auto f121 = this->corps(); while (f121.suivant()) { double i = f121.valeur(); { 
if ((((I)s->marque->d[(I)(i)] != MARQUE_BRAS) || ((double)s->place->d[(I)(i)] >= q))) { continue; }
tipL += (((((double)s->posX->d[(I)(i)] - bx)) * b->dx) + ((((double)s->posY->d[(I)(i)] - by)) * b->dy));
tipN++;
P<O_Bounds> bo = s->bounds;
double r = s->params->particleSpacing;
bool bord = (((((double)s->posX->d[(I)(i)] < (bo->minX + r)) || ((double)s->posX->d[(I)(i)] > (bo->maxX - r))) || ((double)s->posY->d[(I)(i)] < (bo->minY + r))) || ((double)s->posY->d[(I)(i)] > (bo->maxY - r)));
if ((bord || (((I)s->contactMat->d[(I)(i)] >= 0LL) && ((I)s->contactMat->d[(I)(i)] != MAT_HYDROPHOBE)))) { 
touche++;
tx += (double)s->posX->d[(I)(i)];
ty += (double)s->posY->d[(I)(i)];
}
} } }
tipL = ((tipN > 0LL) ? (((double)(tipL) / (double)(tipN)) - R) : (double)(0LL));
if (tenu) { 
double ax = (this->viseX - bx);
double ay = (this->viseY - by);
double d = jsHypot((double)(ax), (double)(ay));
if ((d > 1LL)) { 
double a0 = mAtan2((double)(b->dy), (double)(b->dx));
double da = (mAtan2((double)(ay), (double)(ax)) - a0);
da = mAtan2((double)(mSin((double)(da))), (double)(mCos((double)(da))));
double a = (a0 + jsMax((double)((-3LL * dt)), (double)(jsMin((double)((3LL * dt)), (double)(da)))));
b->dx = mCos((double)(a));
b->dy = mSin((double)(a));
}
double but = jsMax((double)(20LL), (double)(jsMin(jsMin((double)((d - R)), (double)(G->brasLong)), (double)((((((double)(b->n) / (double)(3LL))) * s->params->particleSpacing) * 0.9)))));
b->L = jsMin(jsMin((double)(but), (double)((b->L + (G->brasVitesse * dt)))), (double)(jsMax((double)(20LL), (double)((tipL + 60LL)))));
if ((this->ajouts->has(s_49) && (touche >= 2LL))) { 
this->accroche(((double)(tx) / (double)(touche)), ((double)(ty) / (double)(touche)));
return;
}
} else { 
b->L -= (G->brasRetour * dt);
if ((b->L <= 0LL)) { return this->rangeBras(); }
}
double e = s->params->particleSpacing;
double k = (1LL - mExp((double)((-28LL * dt))));
double ix = (double)(0LL);
double iy = (double)(0LL);
{ auto f122 = this->corps(); while (f122.suivant()) { double i = f122.valeur(); { 
if (((I)s->marque->d[(I)(i)] != MARQUE_BRAS)) { continue; }
double le = ((R + b->L) - ((jsFloor((double)(((double)((double)s->place->d[(I)(i)]) / (double)(3LL)))) * e) * 0.9));
if ((le < (R * 0.6))) { 
if (!tenu) { 
s->marque->d[(I)(i)] = MARQUE_RIEN;
ix += (bvx - (double)s->velX->d[(I)(i)]);
iy += (bvy - (double)s->velY->d[(I)(i)]);
s->velX->d[(I)(i)] = bvx;
s->velY->d[(I)(i)] = bvy;
}
continue;
}
double la = (((((std::fmod((double)s->place->d[(I)(i)], 3LL)) - 1LL)) * e) * 0.9);
double ex = (((bx + (b->dx * le)) - (b->dy * la)) - (double)s->posX->d[(I)(i)]);
double ey = (((by + (b->dy * le)) + (b->dx * la)) - (double)s->posY->d[(I)(i)]);
double d = jsHypot((double)(ex), (double)(ey));
double v = ((d > 0.000001) ? ((double)(jsMin((double)(800LL), (double)((d * 14LL)))) / (double)(d)) : (double)(0LL));
double gx = ((((bvx + (ex * v)) - (double)s->velX->d[(I)(i)])) * k);
double gy = ((((bvy + (ey * v)) - (double)s->velY->d[(I)(i)])) * k);
s->velX->d[(I)(i)] += gx;
s->velY->d[(I)(i)] += gy;
ix += gx;
iy += gy;
} } }
{ auto f123 = this->corps(); while (f123.suivant()) { double i = f123.valeur(); { 
if (((I)s->marque->d[(I)(i)] == MARQUE_BRAS)) { continue; }
s->velX->d[(I)(i)] -= ((double)(ix) / (double)(m));
s->velY->d[(I)(i)] -= ((double)(iy) / (double)(m));
} } }
}

void Gestes::tientColles() { 
P<FluidSim> s = this->sim;
this->colles = false;
{ I i = 0LL; for (; (i < s->count); i++) { 
if ((((I)s->marque->d[i] != MARQUE_COLLE) || ((I)s->kind->d[i] == KIND_PLAYER))) { continue; }
this->colles = true;
s->velX->d[i] = 0LL;
s->velY->d[i] = 0LL;
} }
}

void Gestes::accroche(double x, double y) { 
P<FluidSim> s = this->sim;
P<O_bras> b = this->bras;
I colle = jsMax(4LL, jsRound((double)((s->playerCount * G->grappinPart))));
{ auto f124 = this->corps(); while (f124.suivant()) { double i = f124.valeur(); { if ((((I)s->marque->d[(I)(i)] == MARQUE_BRAS) && ((double)s->place->d[(I)(i)] < colle))) { s->marque->d[(I)(i)] = MARQUE_COLLE; } } } }
b->accroche = true;
b->ax = x;
b->ay = y;
}

void Gestes::rangeBras() { 
P<FluidSim> s = this->sim;
if (this->bras->accroche) { this->decroche(); }
this->bras->actif = false;
{ I i = 0LL; for (; (i < s->count); i++) { if (((I)s->marque->d[i] == MARQUE_BRAS)) { s->marque->d[i] = MARQUE_RIEN; } } }
}

bool Gestes::laisse(double x, double y) { 
P<FluidSim> s = this->sim;
if (!this->entier(s_4)) { return false; }
P<O_vers> v = ({ P<O_vers> t125 = this->vers(x, y); estNul(t125) ? P<O_vers>(({ auto o126 = neuf<O_vers>(); o126->dx = (double)(1LL); o126->dy = (double)(0LL); o126->d = (double)(1LL); o126; })) : t125; });
I n = jsRound((double)((s->playerCount * G->partPart)));
P<Arr<P<O_rang3>>> rang = arr<P<O_rang3>>({});
{ auto f127 = this->corps(); while (f127.suivant()) { double i = f127.valeur(); { if ((((I)s->frozen->d[(I)(i)] == 0LL) && ((I)s->gaseous->d[(I)(i)] == 0LL))) { rang->push(({ auto o128 = neuf<O_rang3>(); o128->i = i; o128->d = (((double)s->posX->d[(I)(i)] * v->dx) + ((double)s->posY->d[(I)(i)] * v->dy)); o128; })); } } } }
if ((rang->length() < (n * 2LL))) { return false; }
rang->sort([&](const P<O_rang3> &a, const P<O_rang3> &b) -> double { return (b->d - a->d); });
double px = (double)(0LL);
double py = (double)(0LL);
{ I k = 0LL; for (; (k < n); k++) { 
double i = rang->at(k)->i;
this->devientPart(i);
px += (double)s->posX->d[(I)(i)];
py += (double)s->posY->d[(I)(i)];
} }
this->part = ({ auto o129 = neuf<O_part>(); o129->posee = true; o129->x = ((double)(px) / (double)(n)); o129->y = ((double)(py) / (double)(n)); o129->n = n; o129->rappel_ = (double)(0LL); o129; });
s->updatePlayerStats();
return true;
}

void Gestes::devientPart(double i) { 
P<FluidSim> s = this->sim;
s->marque->d[(I)(i)] = MARQUE_PART;
s->kind->d[(I)(i)] = KIND_FREE;
s->duCorps->d[(I)(i)] = 1LL;
s->cooldown->d[(I)(i)] = 0LL;
s->playerCount--;
}

bool Gestes::saute() { 
P<FluidSim> s = this->sim;
if (((this->part->rappel_ > 0LL) || s->dispersed)) { return false; }
I n = 0LL;
{ I i = 0LL; for (; (i < s->count); i++) { if (((I)s->marque->d[i] == MARQUE_PART)) { n++; } } }
if ((n < 12LL)) { return false; }
s->updatePlayerStats();
auto d130 = s->stats; double centroidX = d130->centroidX; double centroidY = d130->centroidY; 
this->rangeBras();
{ I i = 0LL; for (; (i < s->count); i++) { 
if (((I)s->marque->d[i] == MARQUE_PART)) { 
s->marque->d[i] = MARQUE_RIEN;
s->kind->d[i] = KIND_PLAYER;
s->duCorps->d[i] = 0LL;
s->playerCount++;
} else { if (((I)s->kind->d[i] == KIND_PLAYER)) { this->devientPart((double)(i)); } }
} }
this->part->x = centroidX;
this->part->y = centroidY;
s->updatePlayerStats();
s->relabel();
return true;
}

void Gestes::majPart(double dt) { 
P<FluidSim> s = this->sim;
P<O_part> p = this->part;
bool rappel_ = (p->rappel_ > 0LL);
if (rappel_) { p->rappel_ -= dt; }
auto d131 = s->stats; double centroidX = d131->centroidX; double centroidY = d131->centroidY; double velX = d131->velX; double velY = d131->velY; 
double rc = s->rayonCompact();
double k = (1LL - mExp((double)((-8LL * dt))));
I n = 0LL;
{ I i = 0LL; for (; (i < s->count); i++) { 
I m = (I)s->marque->d[i];
if (((m != MARQUE_PART) && (m != MARQUE_RAPPEL))) { continue; }
if (((I)s->kind->d[i] == KIND_PLAYER)) { continue; }
n++;
if ((m == MARQUE_RAPPEL)) { 
if ((p->rappel_ <= 0LL)) { 
s->marque->d[i] = MARQUE_PART;
continue;
}
double dx = (centroidX - (double)s->posX->d[i]);
double dy = (centroidY - (double)s->posY->d[i]);
double d = ({ double t132 = jsHypot((double)(dx), (double)(dy)); vrai(t132) ? t132 : double((double)(1LL)); });
double v = ((double)(jsMin((double)(G->rappelVitesse), (double)((70LL + (jsMax((double)(0LL), (double)((d - rc))) * 3LL))))) / (double)(d));
s->velX->d[i] += ((((velX + (dx * v)) - (double)s->velX->d[i])) * k);
s->velY->d[i] += ((((velY + (dy * v)) - (double)s->velY->d[i])) * k);
} else { 
double dx = (p->x - (double)s->posX->d[i]);
double dy = (p->y - (double)s->posY->d[i]);
double d = jsHypot((double)(dx), (double)(dy));
double v = ((d > 0.000001) ? ((double)(jsMin((double)(60LL), (double)((d * 0.8)))) / (double)(d)) : (double)(0LL));
s->velX->d[i] += ((((dx * v) - (double)s->velX->d[i])) * k);
s->velY->d[i] += ((((dy * v) - (double)s->velY->d[i])) * k);
}
} }
p->n = (double)(n);
if ((n == 0LL)) { p->posee = false; } else { if ((rappel_ && (p->rappel_ <= 0LL))) { 
double x = (double)(0LL);
double y = (double)(0LL);
{ I i = 0LL; for (; (i < s->count); i++) { if (((I)s->marque->d[i] == MARQUE_PART)) { 
x += (double)s->posX->d[i];
y += (double)s->posY->d[i];
} } }
p->x = ((double)(x) / (double)(n));
p->y = ((double)(y) / (double)(n));
} }
}

bool Gestes::ancrage(double dt, double x, double y) { 
P<FluidSim> s = this->sim;
P<O_ancre> a = this->ancre;
a->vu = true;
if (a->refuse) { return false; }
if (!a->actif) { 
s->updatePlayerStats();
double rc = s->rayonCompact();
double d = jsHypot((double)((x - s->stats->centroidX)), (double)((y - s->stats->centroidY)));
if (((!this->ajouts->has(s_50) || (d < (rc * 1.6))) || !this->entier(s_4))) { 
a->refuse = true;
return false;
}
({ auto a133 = a; a133->actif = true; a133->x = x; a133->y = y; a133->vx = s->stats->velX; a133->vy = s->stats->velY; a133; });
{ auto f134 = this->corps(); while (f134.suivant()) { double i = f134.valeur(); { if ((jsHypot((double)(((double)s->posX->d[(I)(i)] - x)), (double)(((double)s->posY->d[(I)(i)] - y))) < (s->params->kernelRadius * 2.5))) { s->marque->d[(I)(i)] = MARQUE_ANCRE; } } } }
}
a->x += (a->vx * dt);
a->y += (a->vy * dt);
double k = (1LL - mExp((double)((-5LL * dt))));
{ auto f135 = this->corps(); while (f135.suivant()) { double i = f135.valeur(); { 
if ((((I)s->frozen->d[(I)(i)] == 1LL) || ((I)s->gaseous->d[(I)(i)] == 1LL))) { continue; }
if (((I)s->marque->d[(I)(i)] == MARQUE_ANCRE)) { 
s->velX->d[(I)(i)] = a->vx;
s->velY->d[(I)(i)] = a->vy;
continue;
}
double dx = (a->x - (double)s->posX->d[(I)(i)]);
double dy = (a->y - (double)s->posY->d[(I)(i)]);
double d = ({ double t136 = jsHypot((double)(dx), (double)(dy)); vrai(t136) ? t136 : double((double)(1LL)); });
double v = ((double)(jsMin(jsMin((double)(std::sqrt((double)((s->params->regroupAccel * d)))), (double)((s->params->regroupDamp * d))), (double)(420LL))) / (double)(d));
s->velX->d[(I)(i)] += ((((a->vx + (dx * v)) - (double)s->velX->d[(I)(i)])) * k);
s->velY->d[(I)(i)] += ((((a->vy + (dy * v)) - (double)s->velY->d[(I)(i)])) * k);
} } }
return true;
}

void Gestes::finAncrage() { 
P<FluidSim> s = this->sim;
P<O_ancre> a = this->ancre;
if (a->actif) { 
s->updatePlayerStats();
this->pousse((a->vx - s->stats->velX), (a->vy - s->stats->velY));
{ I i = 0LL; for (; (i < s->count); i++) { if (((I)s->marque->d[i] == MARQUE_ANCRE)) { s->marque->d[i] = MARQUE_RIEN; } } }
}
a->actif = false;
a->refuse = false;
}

bool Gestes::fissure(double x, double y) { 
P<FluidSim> s = this->sim;
if (((this->fissuresRestantes() == 0LL) || !this->entier(s_2, 0.95))) { return false; }
P<O_vers> v = this->vers(x, y);
if (!vrai(v)) { return false; }
I n = jsRound((double)((s->playerCount * G->fissurePart)));
P<Arr<P<O_rang4>>> rang = arr<P<O_rang4>>({});
{ auto f137 = this->corps(); while (f137.suivant()) { double i = f137.valeur(); { rang->push(({ auto o138 = neuf<O_rang4>(); o138->i = i; o138->d = -((((((double)s->posX->d[(I)(i)] - s->stats->centroidX)) * v->dx) + ((((double)s->posY->d[(I)(i)] - s->stats->centroidY)) * v->dy))); o138; })); } } }
rang->sort([&](const P<O_rang4> &a, const P<O_rang4> &b) -> double { return (b->d - a->d); });
double px = (double)(0LL);
double py = (double)(0LL);
{ I k = 0LL; for (; (k < n); k++) { 
double i = rang->at(k)->i;
double a = (((((((double)(k) / (double)(jsMax(1LL, (n - 1LL))))) * 2LL) - 1LL)) * 0.3);
double ux = -(((v->dx * mCos((double)(a))) - (v->dy * mSin((double)(a)))));
double uy = -(((v->dx * mSin((double)(a))) + (v->dy * mCos((double)(a)))));
double nx = (s->stats->velX + (ux * G->fissureVitesse));
double ny = (s->stats->velY + (uy * G->fissureVitesse));
px += (nx - (double)s->velX->d[(I)(i)]);
py += (ny - (double)s->velY->d[(I)(i)]);
s->velX->d[(I)(i)] = nx;
s->velY->d[(I)(i)] = ny;
s->posX->d[(I)(i)] -= (v->dx * 14LL);
s->posY->d[(I)(i)] -= (v->dy * 14LL);
s->frozen->d[(I)(i)] = 0LL;
s->frost->d[(I)(i)] = 0LL;
s->vapor->d[(I)(i)] = 1LL;
s->gaseous->d[(I)(i)] = 1LL;
s->gasLink->d[(I)(i)] = 1LL;
s->souffle->d[(I)(i)] = 1.6;
s->kind->d[(I)(i)] = KIND_FREE;
s->cooldown->d[(I)(i)] = s->params->reabsorbCooldown;
s->duCorps->d[(I)(i)] = 0LL;
s->playerCount--;
} }
this->pousse(((double)(-px) / (double)(s->playerCount)), ((double)(-py) / (double)(s->playerCount)));
s->iceDirty = true;
s->updatePlayerStats();
this->fissures++;
return true;
}

bool Gestes::eclat(double x, double y) { 
return (this->sim->lanceEclat(x, y, jsMax((double)(G->eclatPart), (double)(this->sim->params->glaceTir)), (double)(MARQUE_ECLAT), (double)(this->numero++)) > 0LL);
}

void Gestes::figeEclats() { 
P<FluidSim> s = this->sim;
P<O_Bounds> b = s->bounds;
double r = ((s->params->particleSpacing * 0.5) + 1LL);
P<JSet<double>> touches = neuf<JSet<double>>();
{ I i = 0LL; for (; (i < s->count); i++) { 
if (((((I)s->marque->d[i] != MARQUE_ECLAT) || ((I)s->kind->d[i] != KIND_FREE)) || ((I)s->frozen->d[i] != 1LL))) { continue; }
bool bord = (((((double)s->posX->d[i] <= (b->minX + r)) || ((double)s->posX->d[i] >= (b->maxX - r))) || ((double)s->posY->d[i] <= (b->minY + r))) || ((double)s->posY->d[i] >= (b->maxY - r)));
if ((bord || ((I)s->contactMat->d[i] >= 0LL))) { touches->add((double)s->place->d[i]); }
} }
if ((touches->size() == 0LL)) { return; }
{ I i = 0LL; for (; (i < s->count); i++) { if ((((I)s->marque->d[i] == MARQUE_ECLAT) && touches->has((double)s->place->d[i]))) { s->marque->d[i] = MARQUE_FIGE; } } }
{ auto f139 = touches; for (I i_f139 = 0; i_f139 < f139->taille(); i_f139++) { double numero = f139->elem(i_f139); { this->blocs->push(({ auto o140 = neuf<O_ObstacleBox>(); o140->numero = numero; o140->sorte = s_51; o140->minX = (double)(0LL); o140->minY = (double)(0LL); o140->maxX = (double)(0LL); o140->maxY = (double)(0LL); o140->n = (double)(0LL); o140; })); } } }
this->majBlocs();
}

void Gestes::majBlocs() { 
P<FluidSim> s = this->sim;
I figes = 0LL;
P<JMap<double, P<O_ObstacleBox>>> par = ({ auto m141 = neuf<JMap<double, P<O_ObstacleBox>>>(); auto f141 = this->blocs; for (I i_ = 0; i_ < f141->taille(); i_++) { auto b = f141->elem(i_); m141->set(b->numero, ({ auto a142 = b; a142->minX = INFINI; a142->minY = INFINI; a142->maxX = -INFINI; a142->maxY = -INFINI; a142->n = (double)(0LL); a142; })); } m141; });
bool dedans = false;
{ I i = 0LL; for (; (i < s->count); i++) { 
if (((I)s->marque->d[i] != MARQUE_FIGE)) { continue; }
P<O_ObstacleBox> b = par->get((double)s->place->d[i]);
if ((((I)s->frozen->d[i] == 0LL) || !vrai(b))) { 
s->marque->d[i] = MARQUE_RIEN;
s->duCorps->d[i] = 1LL;
continue;
}
figes++;
s->velX->d[i] = 0LL;
s->velY->d[i] = 0LL;
b->n++;
if ((((double)s->posX->d[i] - 4LL) < b->minX)) { b->minX = ((double)s->posX->d[i] - 4LL); }
if ((((double)s->posY->d[i] - 4LL) < b->minY)) { b->minY = ((double)s->posY->d[i] - 4LL); }
if ((((double)s->posX->d[i] + 4LL) > b->maxX)) { b->maxX = ((double)s->posX->d[i] + 4LL); }
if ((((double)s->posY->d[i] + 4LL) > b->maxY)) { b->maxY = ((double)s->posY->d[i] + 4LL); }
} }
s->figes = figes;
this->blocs = this->blocs->filter([&](const P<O_ObstacleBox> &b) -> bool { return (b->n > 0LL); });
P<O_ObstacleBox> mue = par->get((double)(s->corpsDansFige));
if ((vrai(mue) && (mue->n > 0LL))) { 
{ auto f143 = this->corps(); while (f143.suivant()) { double i = f143.valeur(); { if ((((((double)s->posX->d[(I)(i)] > mue->minX) && ((double)s->posX->d[(I)(i)] < mue->maxX)) && ((double)s->posY->d[(I)(i)] > mue->minY)) && ((double)s->posY->d[(I)(i)] < mue->maxY))) { 
dedans = true;
break;
} } } }
}
if (!dedans) { s->corpsDansFige = -1LL; }
}

void Gestes::majCrampon() { 
P<FluidSim> s = this->sim;
P<O_crampon> c = this->crampon;
if (!c->pris) { 
if ((((this->tenu != s_47) || (c->repos > 0LL)) || !this->entier(s_2, 0.95))) { return; }
if (!vrai(this->paroi(G->cramponPrise))) { return; }
c->pris = true;
c->vitesse = this->vitesseAvant;
}
{ auto f144 = this->corps(); while (f144.suivant()) { double i = f144.valeur(); { 
s->velX->d[(I)(i)] = 0LL;
s->velY->d[(I)(i)] = 0LL;
if (((I)s->frozen->d[(I)(i)] == 1LL)) { s->welded->d[(I)(i)] = 1LL; }
} } }
if (!this->entier(s_2, 0.5)) { c->pris = false; }
}

void Gestes::lacheCrampon() { 
P<FluidSim> s = this->sim;
P<O_crampon> c = this->crampon;
if (!c->pris) { return; }
c->pris = false;
c->repos = 0.25;
{ auto f145 = this->corps(); while (f145.suivant()) { double i = f145.valeur(); { s->welded->d[(I)(i)] = 0LL; } } }
P<O_vers> v = (this->ajouts->has(s_52) ? this->vers(this->viseX, this->viseY) : P<O_vers>(nul));
if (vrai(v)) { 
s->lanceCorps((v->dx * c->vitesse), (v->dy * c->vitesse));
s->iceDirty = true;
}
}

void Gestes::dashParti() { 
this->dash = ({ auto o146 = neuf<O_dash>(); o146->t = G->fenetreDash; o146->vire = false; o146; });
}

bool Gestes::vire(double x, double y) { 
if (((this->dash->t <= 0LL) || this->dash->vire)) { return false; }
P<O_vers> v = this->vers(x, y);
P<FluidSim> s = this->sim;
double u = jsHypot((double)(s->stats->velX), (double)(s->stats->velY));
if ((!vrai(v) || (u < G->virageMin))) { return false; }
this->tourne((mAtan2((double)(v->dy), (double)(v->dx)) - mAtan2((double)(s->stats->velY), (double)(s->stats->velX))));
this->dash->vire = true;
return true;
}

void Gestes::tourne(double a) { 
P<FluidSim> s = this->sim;
double c = mCos((double)(a));
double n = mSin((double)(a));
{ auto f147 = this->corps(); while (f147.suivant()) { double i = f147.valeur(); { 
double vx = (double)s->velX->d[(I)(i)];
double vy = (double)s->velY->d[(I)(i)];
s->velX->d[(I)(i)] = ((vx * c) - (vy * n));
s->velY->d[(I)(i)] = ((vx * n) + (vy * c));
} } }
}

void Gestes::lacet(double dt) { 
P<FluidSim> s = this->sim;
if ((this->dash->t <= 0LL)) { return; }
P<O_vers> v = this->vers(this->viseX, this->viseY);
if ((!vrai(v) || (jsHypot((double)(s->stats->velX), (double)(s->stats->velY)) < G->virageMin))) { return; }
double a = (mAtan2((double)(v->dy), (double)(v->dx)) - mAtan2((double)(s->stats->velY), (double)(s->stats->velX)));
a = mAtan2((double)(mSin((double)(a))), (double)(mCos((double)(a))));
this->tourne(jsMax((double)((-G->lacetTaux * dt)), (double)(jsMin((double)((G->lacetTaux * dt)), (double)(a)))));
}

bool Gestes::souffle(double x, double y) { 
P<FluidSim> s = this->sim;
if (((s->dashBudget <= 0LL) || !this->entier(s_3))) { return false; }
P<O_vers> v = this->vers(x, y);
if (!vrai(v)) { return false; }
s->dashBudget--;
auto d148 = s->stats; double cx = d148->centroidX; double cy = d148->centroidY; 
P<Arr<P<O_rang5>>> rang = arr<P<O_rang5>>({});
{ auto f149 = this->corps(); while (f149.suivant()) { double i = f149.valeur(); { if (((I)s->gaseous->d[(I)(i)] == 1LL)) { rang->push(({ auto o150 = neuf<O_rang5>(); o150->i = i; o150->d = (((((double)s->posX->d[(I)(i)] - cx)) * v->dx) + ((((double)s->posY->d[(I)(i)] - cy)) * v->dy)); o150; })); } } } }
rang->sort([&](const P<O_rang5> &a, const P<O_rang5> &b) -> double { return (b->d - a->d); });
I n = jsMin((rang->length() - 12LL), jsRound((double)((rang->length() * G->soufflePart))));
double px = (double)(0LL);
double py = (double)(0LL);
{ I k = 0LL; for (; (k < n); k++) { 
double i = rang->at(k)->i;
double a = (((((((double)(k) / (double)(jsMax(1LL, (n - 1LL))))) * 2LL) - 1LL)) * 0.4);
double nx = (s->stats->velX + ((((v->dx * mCos((double)(a))) - (v->dy * mSin((double)(a))))) * G->souffleVitesse));
double ny = (s->stats->velY + ((((v->dx * mSin((double)(a))) + (v->dy * mCos((double)(a))))) * G->souffleVitesse));
px += (nx - (double)s->velX->d[(I)(i)]);
py += (ny - (double)s->velY->d[(I)(i)]);
s->velX->d[(I)(i)] = nx;
s->velY->d[(I)(i)] = ny;
s->kind->d[(I)(i)] = KIND_FREE;
s->cooldown->d[(I)(i)] = s->params->reabsorbCooldown;
s->duCorps->d[(I)(i)] = 0LL;
s->souffle->d[(I)(i)] = 2LL;
s->playerCount--;
} }
this->pousse(((double)(-px) / (double)(s->playerCount)), ((double)(-py) / (double)(s->playerCount)));
{ I i = 0LL; for (; (i < s->count); i++) { 
if (((((I)s->kind->d[i] != KIND_FREE) || ((double)s->souffle->d[i] > 0LL)) || ((I)s->marque->d[i] == MARQUE_FIGE))) { continue; }
double dx = ((double)s->posX->d[i] - cx);
double dy = ((double)s->posY->d[i] - cy);
double d = jsHypot((double)(dx), (double)(dy));
if ((((d > G->soufflePortee) || (d < 1LL)) || (((double)((((dx * v->dx) + (dy * v->dy)))) / (double)(d)) < 0.8))) { continue; }
if ((this->libre(cx, cy, ((double)(dx) / (double)(d)), ((double)(dy) / (double)(d)), d) < (d - 14LL))) { continue; }
double g = (G->soufflePousse * ((1LL - ((double)(((0.5 * d))) / (double)(G->soufflePortee)))));
s->velX->d[i] += (v->dx * g);
s->velY->d[i] += (v->dy * g);
if (((I)s->marque->d[i] == MARQUE_PART)) { s->marque->d[i] = MARQUE_RIEN; }
} }
if (this->ajouts->has(s_53)) { 
double long_ = this->libre(cx, cy, v->dx, v->dy, G->courantLong);
if ((long_ > 80LL)) { this->courants->push(({ auto o151 = neuf<O_Courant>(); o151->x = cx; o151->y = cy; o151->dx = v->dx; o151->dy = v->dy; o151->long_ = long_; o151->large = G->courantLarge; o151->reste = G->courantDuree; o151; })); }
if ((this->courants->length() > 3LL)) { this->courants->shift(); }
}
s->updatePlayerStats();
return true;
}

void Gestes::majCourants(double dt) { 
P<FluidSim> s = this->sim;
double eau = (1LL - mExp((double)((-6LL * dt))));
double glace = (1LL - mExp((double)((-2.5 * dt))));
{ auto f152 = this->courants; for (I i_f152 = 0; i_f152 < f152->taille(); i_f152++) { P<O_Courant> c = f152->elem(i_f152); { 
c->reste -= dt;
double f = jsMin((double)(1LL), (double)(((double)(c->reste) / (double)(0.6))));
{ I i = 0LL; for (; (i < s->count); i++) { 
if ((((I)s->gaseous->d[i] == 1LL) && ((I)s->kind->d[i] == KIND_PLAYER))) { continue; }
if ((((I)s->marque->d[i] == MARQUE_FIGE) || ((I)s->marque->d[i] == MARQUE_COLLE))) { continue; }
if ((s->abrite && ((I)s->kind->d[i] == KIND_PLAYER))) { continue; }
double rx = ((double)s->posX->d[i] - c->x);
double ry = ((double)s->posY->d[i] - c->y);
double l = ((rx * c->dx) + (ry * c->dy));
if ((((l < -40LL) || (l > c->long_)) || (jsAbs((double)(((ry * c->dx) - (rx * c->dy)))) > ((double)(c->large) / (double)(2LL))))) { continue; }
double k = (((((I)s->frozen->d[i] == 1LL) ? glace : eau)) * f);
s->velX->d[i] += ((((c->dx * G->courantAllure) - (double)s->velX->d[i])) * k);
s->velY->d[i] += ((((c->dy * G->courantAllure) - (double)s->velY->d[i])) * k);
} }
} } }
this->courants = this->courants->filter([&](const P<O_Courant> &c) -> bool { return (c->reste > 0LL); });
}

void Gestes::aspire(double dt) { 
P<FluidSim> s = this->sim;
if (!this->entier(s_3)) { return; }
auto d153 = s->stats; double centroidX = d153->centroidX; double centroidY = d153->centroidY; 
double k = (1LL - mExp((double)((-6LL * dt))));
{ I i = 0LL; for (; (i < s->count); i++) { 
if (((((I)s->kind->d[i] != KIND_FREE) || ((I)s->frozen->d[i] == 1LL)) || ((I)s->gaseous->d[i] == 1LL))) { continue; }
I m = (I)s->marque->d[i];
if (((m == MARQUE_PART) || (m == MARQUE_FIGE))) { continue; }
double dx = (centroidX - (double)s->posX->d[i]);
double dy = (centroidY - (double)s->posY->d[i]);
double d = jsHypot((double)(dx), (double)(dy));
if (((d > G->aspirePortee) || (d < 0.001))) { continue; }
s->marque->d[i] = MARQUE_BUE;
if (((double)s->cooldown->d[i] > 0LL)) { s->cooldown->d[i] = jsMax((double)(0LL), (double)(((double)s->cooldown->d[i] - (3LL * dt)))); }
double v = ((double)(jsMin((double)(G->aspireVitesse), (double)((d * 4LL)))) / (double)(d));
s->velX->d[i] += ((((dx * v) - (double)s->velX->d[i])) * k);
s->velY->d[i] += ((((dy * v) - (double)s->velY->d[i])) * k);
} }
}

void Gestes::compteBues() { 
P<FluidSim> s = this->sim;
I n = (s->goutteBues - this->bues);
if ((n <= 0LL)) { return; }
this->bues = s->goutteBues;
I perdues = 0LL;
{ I k = ((s->goutteBues - n) + 1LL); for (; (k <= s->goutteBues); k++) { if ((std::fmod(k, G->aspirePeage) == 0LL)) { perdues++; } } }
{ I i = (s->count - 1LL); for (; ((i >= 0LL) && (perdues > 0LL)); i--) { 
if ((((I)s->kind->d[i] != KIND_PLAYER) || (s->playerCount <= 12LL))) { continue; }
s->removeParticle((double)(i));
perdues--;
this->charge--;
} }
if (!this->ajouts->has(s_39)) { 
this->charge = (double)(0LL);
return;
}
this->charge = jsMax((double)(0LL), (double)((this->charge + n)));
if (((this->charge >= G->chargeGouttes) && (s->dashBudget < s->dashBudgetMax))) { 
this->charge -= G->chargeGouttes;
s->dashBudget++;
}
this->charge = jsMin((double)(this->charge), (double)(G->chargeGouttes));
}

P<Arr<double>> Gestes::surface(double epaisseur, double max) { if (estNul(max)) max = INFINI;
P<FluidSim> s = this->sim;
I R = 22LL;
P<JMap<double, P<Arr<double>>>> cases = neuf<JMap<double, P<Arr<double>>>>();
auto cle = [&](double x, double y) -> double { return (double)(((jsFloor((double)(((double)(x) / (double)(R)))) * 65536LL) + jsFloor((double)(((double)(y) / (double)(R)))))); };
P<Arr<double>> tous = ({ auto a154 = arr<double>({}); etale(a154, this->corps()); a154; });
{ auto f155 = tous; for (I i_f155 = 0; i_f155 < f155->taille(); i_f155++) { double i = f155->elem(i_f155); { 
double c = cle((double)s->posX->d[(I)(i)], (double)s->posY->d[(I)(i)]);
P<Arr<double>> l = cases->get(c);
if (vrai(l)) { l->push(i); } else { cases->set(c, arr<double>({i})); }
} } }
auto autour = [&](double i, double r, const Fn<bool(double, double, double)> &f) -> bool { 
{ I ox = -1LL; for (; (ox <= 1LL); ox++) { { I oy = -1LL; for (; (oy <= 1LL); oy++) { { auto f156 = ({ P<Arr<double>> t157 = cases->get(cle(((double)s->posX->d[(I)(i)] + (ox * R)), ((double)s->posY->d[(I)(i)] + (oy * R)))); estNul(t157) ? P<Arr<double>>(arr<double>({})) : t157; }); for (I i_f156 = 0; i_f156 < f156->taille(); i_f156++) { double j = f156->elem(i_f156); { 
double dx = ((double)s->posX->d[(I)(j)] - (double)s->posX->d[(I)(i)]);
double dy = ((double)s->posY->d[(I)(j)] - (double)s->posY->d[(I)(i)]);
if ((((j != i) && (((dx * dx) + (dy * dy)) < (r * r))) && f(j, dx, dy))) { return true; }
} } } } } } }
return false;
};
P<TA<uint8_t>> bord = neuf<TA<uint8_t>>(s->count);
P<Arr<P<O_ecart>>> ecart = arr<P<O_ecart>>({});
{ auto f158 = tous; for (I i_f158 = 0; i_f158 < f158->taille(); i_f158++) { double i = f158->elem(i_f158); { 
I n = 0LL;
double sx = (double)(0LL);
double sy = (double)(0LL);
autour(i, (double)(R), [&](double _j, double dx, double dy) -> void { 
n++;
sx += dx;
sy += dy;
});
double e = ((n == 0LL) ? (double)(99LL) : ((double)(jsHypot((double)(sx), (double)(sy))) / (double)(n)));
ecart->push(({ auto o159 = neuf<O_ecart>(); o159->i = i; o159->e = e; o159; }));
if ((e > (R * 0.24))) { bord->d[(I)(i)] = 1LL; }
} } }
P<Arr<P<O_ecart>>> out = ecart->filter([&](const P<O_ecart> &_p0) -> bool { double i = _p0->i; return (((I)bord->d[(I)(i)] == 1LL) || autour(i, epaisseur, [&](double j) -> bool { return ((I)bord->d[(I)(j)] == 1LL); })); });
if ((out->length() <= max)) { return out->map<double>([&](const P<O_ecart> &q) -> double { return q->i; }); }
return out->sort([&](const P<O_ecart> &a, const P<O_ecart> &b) -> double { return (b->e - a->e); })->slice(0LL, max)->map<double>([&](const P<O_ecart> &q) -> double { return q->i; });
}

bool Gestes::mue() { 
P<FluidSim> s = this->sim;
if ((!this->ajouts->has(s_54) || !this->entier(s_2, 0.95))) { return false; }
I n = jsRound((double)(((s->playerCount * G->muePart) * s->vaporTollFactor)));
P<Arr<double>> ids = this->surface(G->coqueEpaisseur, (double)(n));
if ((ids->length() < 12LL)) { return false; }
I numero = this->numero++;
{ auto f160 = ids; for (I i_f160 = 0; i_f160 < f160->taille(); i_f160++) { double i = f160->elem(i_f160); { 
s->kind->d[(I)(i)] = KIND_FREE;
s->duCorps->d[(I)(i)] = 1LL;
s->marque->d[(I)(i)] = MARQUE_FIGE;
s->place->d[(I)(i)] = numero;
s->playerCount--;
} } }
s->iceDirty = true;
s->corpsDansFige = numero;
this->blocs->push(({ auto o161 = neuf<O_ObstacleBox>(); o161->numero = numero; o161->sorte = s_54; o161->minX = (double)(0LL); o161->minY = (double)(0LL); o161->maxX = (double)(0LL); o161->maxY = (double)(0LL); o161->n = (double)(0LL); o161; }));
s->transfoVapeur(true);
s->updatePlayerStats();
this->majBlocs();
return true;
}

bool Gestes::enCoque(Str sorte) { 
P<FluidSim> s = this->sim;
if (((!this->ajouts->has(sorte) || vrai(this->abri->sorte)) || !(this->entier(s_4, 0.01) || this->entier(s_2)))) { return false; }
if (this->entier(s_3, 0.3)) { return false; }
this->rangeBras();
this->finAncrage();
s->updatePlayerStats();
{ auto f162 = this->corps(); while (f162.suivant()) { double i = f162.valeur(); { 
s->frozen->d[(I)(i)] = 0LL;
s->frost->d[(I)(i)] = 0LL;
s->welded->d[(I)(i)] = 0LL;
} } }
{ auto f163 = this->surface(G->coqueEpaisseur); for (I i_f163 = 0; i_f163 < f163->taille(); i_f163++) { double i = f163->elem(i_f163); { 
s->marque->d[(I)(i)] = MARQUE_COQUE;
s->frost->d[(I)(i)] = 1LL;
s->frozen->d[(I)(i)] = 1LL;
s->vapor->d[(I)(i)] = 0LL;
s->gaseous->d[(I)(i)] = 0LL;
} } }
if ((sorte == s_6)) { 
P<Arr<P<O_c>>> c = arr<P<O_c>>({});
{ auto f164 = this->corps(); while (f164.suivant()) { double i = f164.valeur(); { if (((I)s->marque->d[(I)(i)] != MARQUE_COQUE)) { c->push(({ auto o165 = neuf<O_c>(); o165->i = i; o165->d = jsHypot((double)(((double)s->posX->d[(I)(i)] - s->stats->centroidX)), (double)(((double)s->posY->d[(I)(i)] - s->stats->centroidY))); o165; })); } } } }
c->sort([&](const P<O_c> &a, const P<O_c> &b) -> double { return (a->d - b->d); });
{ auto f166 = c->slice(0LL, jsRound((double)((s->playerCount * G->capsuleGaz)))); for (I i_f166 = 0; i_f166 < f166->taille(); i_f166++) { auto e_f166 = f166->elem(i_f166); double i = e_f166->i;  { s->marque->d[(I)(i)] = MARQUE_COEUR; } } }
}
s->iceDirty = true;
s->abrite = true;
this->abri = ({ auto o167 = neuf<O_abri>(); o167->sorte = sorte; o167->vx = s->stats->velX; o167->vy = s->stats->velY; o167->jet = (double)(0LL); o167->age = (double)(0LL); o167; });
return true;
}

void Gestes::ouvreCoque() { 
P<FluidSim> s = this->sim;
if (!vrai(this->abri->sorte)) { return; }
this->abri->sorte = Str(nul);
s->abrite = false;
{ I i = 0LL; for (; (i < s->count); i++) { 
if (((I)s->marque->d[i] == MARQUE_COEUR)) { 
s->gaseous->d[i] = 0LL;
s->vapor->d[i] = 0.4;
} else { if (((I)s->marque->d[i] != MARQUE_COQUE)) { continue; } else { 
s->frozen->d[i] = 0LL;
s->frost->d[i] = 0LL;
} }
s->marque->d[i] = MARQUE_RIEN;
} }
s->iceDirty = true;
}

bool Gestes::jetCapsule(double x, double y, double dt) { 
P<FluidSim> s = this->sim;
if ((this->abri->sorte != s_6)) { return false; }
P<O_SimParams> p = s->params;
this->abri->jet += ((p->ejectRate * s->jetDebitFactor) * dt);
while ((this->abri->jet >= 1LL)) { 
this->abri->jet -= 1LL;
P<O_vers> v = this->vers(x, y);
if (!vrai(v)) { return true; }
double best = (double)(-1LL);
double bd = -INFINI;
double bordD = (double)(0LL);
{ auto f168 = this->corps(); while (f168.suivant()) { double i = f168.valeur(); { 
double d = (((((double)s->posX->d[(I)(i)] - s->stats->centroidX)) * v->dx) + ((((double)s->posY->d[(I)(i)] - s->stats->centroidY)) * v->dy));
if ((d > bordD)) { bordD = d; }
if ((((I)s->frozen->d[(I)(i)] == 1LL) || ((I)s->gaseous->d[(I)(i)] == 1LL))) { continue; }
if ((d > bd)) { 
bd = d;
best = i;
}
} } }
if ((best < 0LL)) { 
this->ouvreCoque();
return true;
}
double V = ((p->ejectSpeed * s->jetVitesseFactor) * G->capsuleJet);
double nx = (s->stats->velX + (v->dx * V));
double ny = (s->stats->velY + (v->dy * V));
double gx = (nx - (double)s->velX->d[(I)(best)]);
double gy = (ny - (double)s->velY->d[(I)(best)]);
s->velX->d[(I)(best)] = nx;
s->velY->d[(I)(best)] = ny;
s->posX->d[(I)(best)] = (s->stats->centroidX + (v->dx * ((bordD + 16LL))));
s->posY->d[(I)(best)] = (s->stats->centroidY + (v->dy * ((bordD + 16LL))));
s->kind->d[(I)(best)] = KIND_FREE;
s->marque->d[(I)(best)] = MARQUE_RIEN;
s->cooldown->d[(I)(best)] = (p->reabsorbCooldown * s->reabsorbFactor);
s->duCorps->d[(I)(best)] = 2LL;
s->enPretCount++;
s->playerCount--;
this->pousse(((double)(-gx) / (double)(s->playerCount)), ((double)(-gy) / (double)(s->playerCount)));
this->abri->vx -= ((double)(gx) / (double)(s->playerCount));
this->abri->vy -= ((double)(gy) / (double)(s->playerCount));
}
return true;
}

void Gestes::majCoque(double dt) { 
P<FluidSim> s = this->sim;
P<O_abri> a = this->abri;
a->age += dt;
s->updatePlayerStats();
if (((a->age > 0.1) && (jsHypot((double)((s->stats->velX - a->vx)), (double)((s->stats->velY - a->vy))) > G->coqueChoc))) { return this->ouvreCoque(); }
I c = 0LL;
double cx = (double)(0LL);
double cy = (double)(0LL);
I n = 0LL;
{ auto f169 = this->corps(); while (f169.suivant()) { double i = f169.valeur(); { 
if (((I)s->marque->d[(I)(i)] == MARQUE_COQUE)) { 
c++;
cx += (double)s->velX->d[(I)(i)];
cy += (double)s->velY->d[(I)(i)];
}
n++;
} } }
if (((c < 12LL) || ((n - c) < 12LL))) { return this->ouvreCoque(); }
cx /= (double)(c);
cy /= (double)(c);
double ix = ((double)((((s->stats->velX * n) - (cx * c)))) / (double)(((n - c))));
double iy = ((double)((((s->stats->velY * n) - (cy * c)))) / (double)(((n - c))));
double k = 0.3;
{ auto f170 = this->corps(); while (f170.suivant()) { double i = f170.valeur(); { 
bool coque = ((I)s->marque->d[(I)(i)] == MARQUE_COQUE);
s->velX->d[(I)(i)] += (((s->stats->velX - ((coque ? cx : ix)))) * k);
s->velY->d[(I)(i)] += (((s->stats->velY - ((coque ? cy : iy)))) * k);
if (((I)s->marque->d[(I)(i)] == MARQUE_COEUR)) { 
s->velX->d[(I)(i)] += ((((s->stats->centroidX - (double)s->posX->d[(I)(i)])) * 6LL) * dt);
s->velY->d[(I)(i)] += ((((s->stats->centroidY - (double)s->posY->d[(I)(i)])) * 6LL) * dt);
}
} } }
a->vx += (((s->stats->velX - a->vx)) * jsMin((double)(1LL), (double)((40LL * dt))));
a->vy += (((s->stats->velY - a->vy)) * jsMin((double)(1LL), (double)((40LL * dt))));
}

bool Gestes::precipite(double x, double y) { 
P<FluidSim> s = this->sim;
if ((!this->ajouts->has(s_55) || !this->entier(s_3))) { return false; }
P<O_vers> v = this->vers(x, y);
auto d171 = s->stats; double centroidX = d171->centroidX; double centroidY = d171->centroidY; double velX = d171->velX; double velY = d171->velY; 
double d = (vrai(v) ? this->libre(centroidX, centroidY, v->dx, v->dy, jsMin((double)(v->d), (double)(G->precipPortee))) : (double)(0LL));
this->precip = ({ auto o172 = neuf<O_precip>(); o172->t = G->precipDuree; o172->x = (centroidX + ((vrai(v) ? (v->dx * d) : (double)(0LL)))); o172->y = (centroidY + ((vrai(v) ? (v->dy * d) : (double)(0LL)))); o172->vx = velX; o172->vy = velY; o172; });
return true;
}

void Gestes::majPrecip(double dt) { 
P<FluidSim> s = this->sim;
P<O_precip> p = this->precip;
p->t -= dt;
p->x += (p->vx * dt);
p->y += (p->vy * dt);
double k = (1LL - mExp((double)((-14LL * dt))));
double rc = (s->rayonCompact() * 0.9);
{ auto f173 = this->corps(); while (f173.suivant()) { double i = f173.valeur(); { 
if (((I)s->frozen->d[(I)(i)] == 1LL)) { continue; }
double dx = (p->x - (double)s->posX->d[(I)(i)]);
double dy = (p->y - (double)s->posY->d[(I)(i)]);
double d = ({ double t174 = jsHypot((double)(dx), (double)(dy)); vrai(t174) ? t174 : double((double)(1LL)); });
double v = ((d > rc) ? ((double)(jsMin((double)(900LL), (double)((((d - (rc * 0.7))) * 7LL)))) / (double)(d)) : (double)(0LL));
s->velX->d[(I)(i)] += ((((p->vx + (dx * v)) - (double)s->velX->d[(I)(i)])) * k);
s->velY->d[(I)(i)] += ((((p->vy + (dy * v)) - (double)s->velY->d[(I)(i)])) * k);
if (((p->t < (G->precipDuree * 0.45)) && ((I)s->gaseous->d[(I)(i)] == 1LL))) { 
s->gaseous->d[(I)(i)] = 0LL;
s->vapor->d[(I)(i)] = 0.5;
}
} } }
if ((p->t > 0LL)) { return; }
s->updatePlayerStats();
this->pousse((p->vx - s->stats->velX), (p->vy - s->stats->velY));
}

bool Gestes::repos() { 
return ((((((((((((estNul(this->tenu) && (this->boulet <= 0LL)) && !this->bras->actif) && !this->part->posee) && !this->crampon->pris) && (this->crampon->repos <= 0LL)) && (this->dash->t <= 0LL)) && (this->precip->t <= 0LL)) && (this->courants->length() == 0LL)) && !this->colles) && !vrai(this->abri->sorte)) && !this->ancre->actif) && !this->ancre->refuse);
}

void Gestes::avantPas(double dt) { 
if (this->repos()) { return; }
P<FluidSim> s = this->sim;
s->updatePlayerStats();
this->vitesseAvant = jsHypot((double)(s->stats->velX), (double)(s->stats->velY));
if ((this->ancre->actif || this->ancre->refuse)) { 
if (!this->ancre->vu) { this->finAncrage(); }
this->ancre->vu = false;
}
if ((this->boulet > 0LL)) { this->tientBoulet(dt); }
if (this->bras->actif) { this->majBras(dt); }
if (this->colles) { this->tientColles(); }
if (this->part->posee) { this->majPart(dt); }
if ((this->crampon->repos > 0LL)) { this->crampon->repos -= dt; }
if ((this->dash->t > 0LL)) { this->dash->t -= dt; }
if ((this->tenu == s_44)) { this->lacet(dt); }
if ((this->tenu == s_56)) { this->aspire(dt); }
if ((this->precip->t > 0LL)) { this->majPrecip(dt); }
if ((this->courants->length() > 0LL)) { this->majCourants(dt); }
if (vrai(this->abri->sorte)) { this->majCoque(dt); }
}

void Gestes::apresPas() { 
P<FluidSim> s = this->sim;
if ((this->fissures > 0LL)) { 
bool gele = false;
{ auto f175 = this->corps(); while (f175.suivant()) { double i = f175.valeur(); { if (((I)s->frozen->d[(I)(i)] == 1LL)) { 
gele = true;
break;
} } } }
if (!gele) { this->fissures = 0LL; }
}
if ((this->crampon->pris || (this->tenu == s_47))) { this->majCrampon(); }
if (this->ajouts->has(s_51)) { this->figeEclats(); }
if ((this->blocs->length() > 0LL)) { this->majBlocs(); }
if ((s->goutteBues != this->bues)) { this->compteBues(); }
}

Gestes::Gestes(const P<FluidSim> &sim) { this->sim = sim;
this->ajouts = neuf<JSet<Str>>();
this->courants = arr<P<O_Courant>>({});
this->blocs = arr<P<O_ObstacleBox>>({});
this->tenu = Str(nul);
this->viseX = (double)(0LL);
this->viseY = (double)(0LL);
this->numero = 1LL;
this->boulet = (double)(0LL);
this->bras = ({ auto o97 = neuf<O_bras>(); o97->actif = false; o97->L = (double)(0LL); o97->dx = (double)(1LL); o97->dy = (double)(0LL); o97->n = (double)(0LL); o97->accroche = false; o97->ax = (double)(0LL); o97->ay = (double)(0LL); o97->servi = false; o97; });
this->colles = false;
this->part = ({ auto o98 = neuf<O_part>(); o98->posee = false; o98->x = (double)(0LL); o98->y = (double)(0LL); o98->n = (double)(0LL); o98->rappel_ = (double)(0LL); o98; });
this->fissures = 0LL;
this->crampon = ({ auto o99 = neuf<O_crampon>(); o99->pris = false; o99->vitesse = (double)(0LL); o99->repos = (double)(0LL); o99; });
this->vitesseAvant = (double)(0LL);
this->dash = ({ auto o100 = neuf<O_dash>(); o100->t = (double)(0LL); o100->vire = false; o100; });
this->bues = 0LL;
this->charge = (double)(0LL);
this->abri = ({ auto o101 = neuf<O_abri>(); o101->sorte = Str(nul); o101->vx = (double)(0LL); o101->vy = (double)(0LL); o101->jet = (double)(0LL); o101->age = (double)(0LL); o101; });
this->precip = ({ auto o102 = neuf<O_precip>(); o102->t = (double)(0LL); o102->x = (double)(0LL); o102->y = (double)(0LL); o102->vx = (double)(0LL); o102->vy = (double)(0LL); o102; });
this->ancre = ({ auto o103 = neuf<O_ancre>(); o103->actif = false; o103->vu = false; o103->x = (double)(0LL); o103->y = (double)(0LL); o103->vx = (double)(0LL); o103->vy = (double)(0LL); o103->refuse = false; o103; });
 }

void FiltreBoites::segment(double ox, double oy, double dx, double dy) { 
this->n = 0LL;
P<O_out> sc = this->scratch;
{ I i = 0LL; for (; (i < this->boites->length()); i++) { 
if (!intervalleRayon(ox, oy, dx, dy, this->env->at(i), sc)) { continue; }
this->cand->ref(this->n) = (double)(i);
this->tIn->ref(this->n) = sc->tIn;
this->tOut->ref(this->n) = sc->tOut;
this->n++;
} }
}

double FiltreBoites::contact(double s, double x, double y) { 
double miroir = (double)(CONTACT_RIEN);
bool opaque = false;
{ I k = 0LL; for (; (k < this->n); k++) { 
if (((s < this->tIn->at(k)) || (s > this->tOut->at(k)))) { continue; }
double i = this->cand->at(k);
statsTrace->testsBoites++;
if (!dansRect(x, y, this->boites->at((I)(i)))) { continue; }
if (this->miroir->at((I)(i))) { 
if ((miroir == CONTACT_RIEN)) { miroir = i; }
} else { opaque = true; }
} }
if ((miroir != CONTACT_RIEN)) { return miroir; }
return (opaque ? (double)(CONTACT_OPAQUE) : (double)(CONTACT_RIEN));
}

P<O_ObstacleBox> FiltreBoites::boite(double i) { 
return this->boites->at((I)(i));
}

FiltreBoites::FiltreBoites(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<Arr<P<O_ObstacleBox>>> &portesFermees) { this->boites = arr<P<O_ObstacleBox>>({});
this->env = arr<P<O_Enveloppe>>({});
this->miroir = arr<bool>({});
this->cand = arr<double>({});
this->tIn = arr<double>({});
this->tOut = arr<double>({});
this->n = 0LL;
this->scratch = ({ auto o176 = neuf<O_out>(); o176->tIn = (double)(0LL); o176->tOut = (double)(0LL); o176; });
{ auto f177 = boxes; for (I i_f177 = 0; i_f177 < f177->taille(); i_f177++) { P<O_ObstacleBox> b = f177->elem(i_f177); { 
if (!absorbe(b)) { continue; }
this->boites->push(b);
this->env->push(enveloppeBoite(b, GONFLE_ENVELOPPE));
this->miroir->push((b->material == MAT_MIROIR));
} } }
{ auto f178 = portesFermees; for (I i_f178 = 0; i_f178 < f178->taille(); i_f178++) { P<O_ObstacleBox> p = f178->elem(i_f178); { 
this->boites->push(p);
this->env->push(enveloppeBoite(p, GONFLE_ENVELOPPE));
this->miroir->push(false);
} } } }

P<O_EtatVide> nouvelEtatVide() { 
return ({ auto o179 = neuf<O_EtatVide>(); o179->expo = (double)(0LL); o179->dessus = false; o179->prise = false; o179->depuis_ = (double)(0LL); o179->oeilX = (double)(0LL); o179->oeilY = (double)(0LL); o179; });
}

P<O_LevelDef> niveauExpanse(const P<O_LevelDef> &level) { 
if ((!vrai(level->structures) || (level->structures->length() == 0LL))) { return level; }
return ({ auto o180 = neuf<O_LevelDef>(); copie(*o180, *level); o180->boxes = ({ auto a181 = arr<P<O_ObstacleBox>>({}); etale(a181, boxesDesStructures(level->structures)); etale(a181, level->boxes); a181; }); o180; });
}

P<Arr<P<O_ObstacleBox>>> boxesDesStructures(const P<Arr<P<O_StructureDef>>> &structures) { 
if ((!vrai(structures) || (structures->length() == 0LL))) { return arr<P<O_ObstacleBox>>({}); }
P<Arr<P<O_ObstacleBox>>> out = arr<P<O_ObstacleBox>>({});
{ auto f182 = structures; for (I i_f182 = 0; i_f182 < f182->taille(); i_f182++) { P<O_StructureDef> s = f182->elem(i_f182); { etale(out, boxesDeStructure(s, structures)); } } }
return out;
}

P<Arr<P<O_ObstacleBox>>> boxesDeStructure(const P<O_StructureDef> &s, P<Arr<P<O_StructureDef>>> autres) { if (estNul(autres)) autres = arr<P<O_StructureDef>>({});
if (!structureViable(s)) { return arr<P<O_ObstacleBox>>({}); }
auto d183 = cotesOuverts(s, autres); double cotes = d183->cotes; double porte = d183->porte; 
double petit = jsMin((double)(((double)(jsAbs((double)((s->maxX - s->minX)))) / (double)(2LL))), (double)(((double)(jsAbs((double)((s->maxY - s->minY)))) / (double)(2LL))));
auto d184 = coquePack(({ auto o185 = neuf<O_r>(); o185->cotes = cotes; o185->chanfrein = ((s->type == STRUCT_COULOIR) ? (double)(0LL) : ({ double t186 = s->chanfrein; estNul(t186) ? double(CHANFREIN_DEFAUT) : t186; })); o185->ep = epaisseurDe(s); o185->porte = jsMax((double)(0LL), (double)(jsMin((double)(porte), (double)(((2LL * petit) - (2LL * epaisseurDe(s))))))); o185; })); double p0 = d184->p0; double p1 = d184->p1; 
P<O_ObstacleBox> r = boiteRaccordee(s, autres);
P<O_ObstacleBox> b = ({ auto o187 = neuf<O_ObstacleBox>(); copie(*o187, *r); o187->material = ({ double t188 = s->material; estNul(t188) ? double((double)(MAT_WALL)) : t188; }); o187->forme = (double)(FORME_COQUE); o187->p0 = p0; o187->p1 = p1; o187; });
if (vrai(s->angle)) { b->angle = jsMax((double)(-180LL), (double)(jsMin((double)(180LL), (double)(s->angle)))); }
if ((!estNul(s->skin) && (s->skin > 0LL))) { b->skin = s->skin; }
P<Arr<P<O_ObstacleBox>>> out = arr<P<O_ObstacleBox>>({b});
if (((s->type == STRUCT_COULOIR) && !estNul(s->bouchon))) { 
auto d189 = demiInterieur(s); double hx = d189->hx; double hy = d189->hy; 
double e = epaisseurDe(s);
double axe = axeDe(s);
P<O_centreDe> c = centreDe(s);
P<O_ObstacleBox> lame = ((axe == 0LL) ? ({ auto o190 = neuf<O_ObstacleBox>(); o190->minX = (c->x - ((double)(e) / (double)(2LL))); o190->minY = (c->y - hy); o190->maxX = (c->x + ((double)(e) / (double)(2LL))); o190->maxY = (c->y + hy); o190->material = s->bouchon; o190; }) : ({ auto o191 = neuf<O_ObstacleBox>(); o191->minX = (c->x - hx); o191->minY = (c->y - ((double)(e) / (double)(2LL))); o191->maxX = (c->x + hx); o191->maxY = (c->y + ((double)(e) / (double)(2LL))); o191->material = s->bouchon; o191; }));
if (vrai(s->angle)) { lame->angle = jsMax((double)(-180LL), (double)(jsMin((double)(180LL), (double)(s->angle)))); }
out->push(lame);
}
return out;
}

bool structureViable(const P<O_StructureDef> &s) { 
double w = jsAbs((double)((s->maxX - s->minX)));
double h = jsAbs((double)((s->maxY - s->minY)));
return ((w >= (4LL * PASSAGE_MIN)) && (h >= (4LL * PASSAGE_MIN)));
}

P<O_cotesOuverts> cotesOuverts(const P<O_StructureDef> &s, const P<Arr<P<O_StructureDef>>> &autres) { 
double hx = ((double)(jsAbs((double)((s->maxX - s->minX)))) / (double)(2LL));
double hy = ((double)(jsAbs((double)((s->maxY - s->minY)))) / (double)(2LL));
if (!estNul(s->ouvertures)) { return ({ auto o192 = neuf<O_cotesOuverts>(); o192->cotes = (double)(jsMax(0LL, jsMin(15LL, jsRound((double)(s->ouvertures))))); o192->porte = ({ double t193 = s->porte; estNul(t193) ? double(passageDe(s)) : t193; }); o192; }); }
if ((s->type == STRUCT_COULOIR)) { return ({ auto o194 = neuf<O_cotesOuverts>(); o194->cotes = ((axeDe(s) == 0LL) ? (double)(((I)(int32_t)(I)(COQUE_EST) | (I)(int32_t)(I)(COQUE_OUEST))) : (double)(((I)(int32_t)(I)(COQUE_NORD) | (I)(int32_t)(I)(COQUE_SUD)))); o194->porte = ({ double t195 = s->porte; estNul(t195) ? double(passageDe(s)) : t195; }); o194; }); }
P<Arr<P<Arr<double>>>> faces = arr<P<Arr<double>>>({arr<double>({(double)(COQUE_NORD), (double)(0LL), hy}), arr<double>({(double)(COQUE_EST), hx, (double)(0LL)}), arr<double>({(double)(COQUE_SUD), (double)(0LL), -hy}), arr<double>({(double)(COQUE_OUEST), -hx, (double)(0LL)})});
I cotes = 0LL;
double porte = (double)(0LL);
{ auto f196 = faces; for (I i_f196 = 0; i_f196 < f196->taille(); i_f196++) { auto e_f196 = f196->elem(i_f196); double bit = e_f196->at(0); double px = e_f196->at(1); double py = e_f196->at(2);  { 
P<O_versMonde> m = versMonde(s, px, py);
{ auto f197 = autres; for (I i_f197 = 0; i_f197 < f197->taille(); i_f197++) { P<O_StructureDef> o = f197->elem(i_f197); { 
if (((o == s) || !structureViable(o))) { continue; }
if (!dansLeVide(o, m->x, m->y)) { continue; }
cotes = (I)(cotes) | (I)(bit);
porte = jsMax((double)(porte), (double)(passageDe(o)));
break;
} } }
} } }
return ({ auto o198 = neuf<O_cotesOuverts>(); o198->cotes = cotes; o198->porte = ({ double t199 = s->porte; estNul(t199) ? double(({ double t200 = porte; vrai(t200) ? t200 : double(passageDe(s)); })) : t199; }); o198; });
}

double passageDe(const P<O_StructureDef> &s) { 
auto d201 = demiInterieur(s); double hx = d201->hx; double hy = d201->hy; 
if ((s->type == STRUCT_COULOIR)) { return (2LL * jsMax((double)(0LL), (double)(jsMin((double)(hx), (double)(hy))))); }
return (2LL * jsMax((double)(0LL), (double)(jsMin((double)(hx), (double)(hy)))));
}

P<O_demiInterieur> demiInterieur(const P<O_StructureDef> &s) { 
double e = epaisseurDe(s);
return ({ auto o202 = neuf<O_demiInterieur>(); o202->hx = (((double)(jsAbs((double)((s->maxX - s->minX)))) / (double)(2LL)) - e); o202->hy = (((double)(jsAbs((double)((s->maxY - s->minY)))) / (double)(2LL)) - e); o202; });
}

double epaisseurDe(const P<O_StructureDef> &s) { 
return borne((double)(jsRound((double)(({ double t203 = s->ep; estNul(t203) ? double((double)(EP_DEFAUT)) : t203; })))), (double)(EP_MIN), (double)(EP_MAX));
}

double axeDe(const P<O_StructureDef> &s) { 
if ((memeU(s->axe, 0LL) || memeU(s->axe, 1LL))) { return s->axe; }
return ((jsAbs((double)((s->maxY - s->minY))) > jsAbs((double)((s->maxX - s->minX)))) ? (double)(1LL) : (double)(0LL));
}

P<O_versMonde> versMonde(const P<O_StructureDef> &s, double px, double py) { 
return versMondeBoite(s, px, py);
}

P<O_versMonde> versMondeBoite(const P<O_StructureDef> &b, double ox, double oy) { 
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
double rad = ((double)((((({ double t204 = b->angle; estNul(t204) ? double((double)(0LL)) : t204; })) * M_PI))) / (double)(180LL));
double co = mCos((double)(rad));
double si = mSin((double)(rad));
return ({ auto o205 = neuf<O_versMonde>(); o205->x = ((cx + (co * ox)) - (si * oy)); o205->y = ((cy + (si * ox)) + (co * oy)); o205; });
}

bool dansLeVide(const P<O_StructureDef> &s, double x, double y) { 
P<O_versLocal> p = versLocal(s, x, y);
auto d206 = demiInterieur(s); double hx = d206->hx; double hy = d206->hy; 
if (((hx <= 0LL) || (hy <= 0LL))) { return false; }
double e = epaisseurDe(s);
double marge = ((s->type == STRUCT_COULOIR) ? (e + 2LL) : (double)(0LL));
double axe = axeDe(s);
double dx = (hx + ((((s->type == STRUCT_COULOIR) && (axe == 0LL)) ? marge : (double)(0LL))));
double dy = (hy + ((((s->type == STRUCT_COULOIR) && (axe == 1LL)) ? marge : (double)(0LL))));
return ((jsAbs((double)(p->x)) < dx) && (jsAbs((double)(p->y)) < dy));
}

P<O_versLocal> versLocal(const P<O_StructureDef> &s, double x, double y) { 
P<O_centreDe> c = centreDe(s);
double a = (-(({ double t207 = s->angle; estNul(t207) ? double((double)(0LL)) : t207; })) * RAD);
double co = mCos((double)(a));
double si = mSin((double)(a));
double dx = (x - c->x);
double dy = (y - c->y);
return ({ auto o208 = neuf<O_versLocal>(); o208->x = ((co * dx) - (si * dy)); o208->y = ((si * dx) + (co * dy)); o208; });
}

P<O_centreDe> centreDe(const P<O_StructureDef> &s) { 
return ({ auto o209 = neuf<O_centreDe>(); o209->x = ((double)(((s->minX + s->maxX))) / (double)(2LL)); o209->y = ((double)(((s->minY + s->maxY))) / (double)(2LL)); o209; });
}

P<O_ObstacleBox> coquePack(const P<O_r> &r) { 
I cotes = jsMax(0LL, jsMin(15LL, jsRound((double)(r->cotes))));
I ch = jsMax(0LL, jsMin(7LL, jsRound((double)(((((double)(r->chanfrein) / (double)(0.5))) * 7LL)))));
return ({ auto o210 = neuf<O_ObstacleBox>(); o210->p0 = (double)((cotes + (16LL * ch))); o210->p1 = (bornePas(r->ep, (double)(COQUE_EP_PAS)) + (32LL * bornePas(r->porte, (double)(COQUE_PORTE_PAS)))); o210; });
}

P<O_ObstacleBox> boiteRaccordee(const P<O_StructureDef> &s, const P<Arr<P<O_StructureDef>>> &autres) { 
P<O_ObstacleBox> brut = ({ auto o211 = neuf<O_ObstacleBox>(); o211->minX = jsMin((double)(s->minX), (double)(s->maxX)); o211->minY = jsMin((double)(s->minY), (double)(s->maxY)); o211->maxX = jsMax((double)(s->minX), (double)(s->maxX)); o211->maxY = jsMax((double)(s->minY), (double)(s->maxY)); o211; });
if ((((s->type != STRUCT_COULOIR) || (s->raccord == false)) || vrai(s->angle))) { return brut; }
double axe = axeDe(s);
P<O_centreDe> c = centreDe(s);
double bas = ((axe == 0LL) ? brut->minX : brut->minY);
double haut = ((axe == 0LL) ? brut->maxX : brut->maxY);
double travers = ((axe == 0LL) ? c->y : c->x);
double a = bas;
double b = haut;
{ auto f212 = autres; for (I i_f212 = 0; i_f212 < f212->taille(); i_f212++) { P<O_StructureDef> o = f212->elem(i_f212); { 
if ((((o == s) || vrai(o->angle)) || !structureViable(o))) { continue; }
double e = epaisseurDessinee(o);
double oBas = ((axe == 0LL) ? jsMin((double)(o->minX), (double)(o->maxX)) : jsMin((double)(o->minY), (double)(o->maxY)));
double oHaut = ((axe == 0LL) ? jsMax((double)(o->minX), (double)(o->maxX)) : jsMax((double)(o->minY), (double)(o->maxY)));
double oT0 = ((((axe == 0LL) ? jsMin((double)(o->minY), (double)(o->maxY)) : jsMin((double)(o->minX), (double)(o->maxX)))) + e);
double oT1 = ((((axe == 0LL) ? jsMax((double)(o->minY), (double)(o->maxY)) : jsMax((double)(o->minX), (double)(o->maxX)))) - e);
if (((travers <= oT0) || (travers >= oT1))) { continue; }
if (((oBas < bas) && (oHaut > haut))) { continue; }
if (((oBas < bas) && (oHaut > bas))) { a = jsMax((double)(a), (double)((oHaut - e))); }
if (((oHaut > haut) && (oBas < haut))) { b = jsMin((double)(b), (double)((oBas + e))); }
} } }
if (((b - a) < (4LL * PASSAGE_MIN))) { return brut; }
return ((axe == 0LL) ? ({ auto o213 = neuf<O_ObstacleBox>(); copie(*o213, *brut); o213->minX = a; o213->maxX = b; o213; }) : ({ auto o214 = neuf<O_ObstacleBox>(); copie(*o214, *brut); o214->minY = a; o214->maxY = b; o214; }));
}

double epaisseurDessinee(const P<O_StructureDef> &s) { 
return coqueUnpack(coquePack(({ auto o215 = neuf<O_r>(); o215->cotes = (double)(0LL); o215->chanfrein = (double)(0LL); o215->ep = epaisseurDe(s); o215->porte = (double)(0LL); o215; })))->ep;
}

P<O_coqueUnpack> coqueUnpack(const P<O_ObstacleBox> &b) { 
I p0 = jsMax(0LL, jsRound((double)(({ double t216 = b->p0; estNul(t216) ? double((double)(0LL)) : t216; }))));
I p1 = jsMax(0LL, jsRound((double)(({ double t217 = b->p1; estNul(t217) ? double((double)(0LL)) : t217; }))));
return ({ auto o218 = neuf<O_coqueUnpack>(); o218->cotes = (double)((p0 % 16LL)); o218->chanfrein = (((jsFloor((double)(((double)(p0) / (double)(16LL)))) % 8LL)) * (((double)(0.5) / (double)(7LL)))); o218->ep = (double)((((p1 % 32LL)) * COQUE_EP_PAS)); o218->porte = (double)((jsFloor((double)(((double)(p1) / (double)(32LL)))) * COQUE_PORTE_PAS)); o218; });
}

P<Arr<Str>> cartesActives(const P<Arr<Str>> &tenues, const P<Arr<Str>> &imposees) { 
P<Arr<Str>> out = tenues->slice();
{ auto f219 = ({ P<Arr<Str>> t220 = imposees; estNul(t220) ? P<Arr<Str>>(arr<Str>({})) : t220; }); for (I i_f219 = 0; i_f219 < f219->taille(); i_f219++) { Str id = f219->elem(i_f219); { if (!out->includes(id)) { out->push(id); } } } }
return out;
}

double partTirEffective(double base, double bonusCartes) { 
double b = (std::isfinite((double)(base)) ? jsMax((double)(0LL), (double)(base)) : (double)(0LL));
double c = (std::isfinite((double)(bonusCartes)) ? jsMax((double)(0LL), (double)(bonusCartes)) : (double)(0LL));
return jsMin((double)(GLACE_TIR_PART_MAX), (double)((b + c)));
}

P<O_Kernels> makeKernels(double h) { 
double h2 = (h * h);
double poly6Coeff = ((double)(4LL) / (double)(((M_PI * mPow((double)(h), (double)(8LL))))));
double spikyGradCoeff = ((double)(-30LL) / (double)(((M_PI * mPow((double)(h), (double)(5LL))))));
return ({ auto o221 = neuf<O_Kernels>(); o221->h = h; o221->h2 = h2; o221->poly6Coeff = poly6Coeff; o221->spikyGradCoeff = spikyGradCoeff; o221->w = [=](double r2) mutable -> double { 
if ((r2 >= h2)) { return (double)(0LL); }
double t = (h2 - r2);
return (((poly6Coeff * t) * t) * t);
}; o221; });
}

double computeRestDensity(double h, double spacing) { 
P<O_Kernels> k = makeKernels(h);
double rowH = ((spacing * std::sqrt((double)(3LL))) * 0.5);
I extent = (jsCeil((double)(((double)(((h * 1.5))) / (double)(jsMin((double)(spacing), (double)(rowH)))))) + 1LL);
double density = (double)(0LL);
{ I row = -extent; for (; (row <= extent); row++) { 
double y = (row * rowH);
double xOffset = (((((I)(int32_t)(I)(row) & (I)(int32_t)(I)(1LL))) != 0LL) ? (spacing * 0.5) : (double)(0LL));
{ I col = -extent; for (; (col <= extent); col++) { 
double x = ((col * spacing) + xOffset);
density += k->w(((x * x) + (y * y)));
} }
} }
return density;
}

bool sansPhysique(double material) { 
return (((material == MAT_EXIT) || (material == MAT_VIDE)) || (material == MAT_BAIE));
}

P<O_ObstacleBox> formePhysique(const P<O_ObstacleBox> &b, P<Arr<P<O_ObstacleBox>>> boxes, P<O_Bounds> bornes) { if (estNul(boxes)) boxes = arr<P<O_ObstacleBox>>({});
if (estNul(bornes)) bornes = P<O_Bounds>(nul);
if (!aPieces(b)) { return b; }
double bouts = boutsEnMur(b, boxes, bornes);
double w = (b->maxX - b->minX);
double h = (b->maxY - b->minY);
bool horiz = conduiteHoriz(w, h, (b)->sens);
P<O_famille> f = famille(b->material);
P<Arr<P<Arr<double>>>> pieces = f->pieces((horiz ? w : h), (horiz ? h : w), bouts);
return ({ auto o222 = neuf<O_ObstacleBox>(); copie(*o222, *b); o222->forme = f->forme; o222->pieces = pieces; if (vrai(bouts)) { o222->bouts = bouts; } else {  } o222; });
}

bool aPieces(const P<O_ObstacleBox> &b) { 
return ((((b->material == MAT_FROID) || (b->material == MAT_CHAUD)) || (b->material == MAT_SURCHAUFFEUR)) && !vrai(b->forme));
}

double boutsEnMur(const P<O_ObstacleBox> &b, const P<Arr<P<O_ObstacleBox>>> &boxes, const P<O_Bounds> &bornes) { 
if ((!aPieces(b) || vrai(b->angle))) { return (double)(0LL); }
double w = (b->maxX - b->minX);
double h = (b->maxY - b->minY);
bool horiz = conduiteHoriz(w, h, b->sens);
double T = (horiz ? h : w);
if (((b->material == MAT_CHAUD) && (modeChaudiere((horiz ? w : h), T) != s_57))) { return (double)(0LL); }
if ((b->material == MAT_SURCHAUFFEUR)) { return (double)(0LL); }
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
I e = 3LL;
double flanc = (((((b->material == MAT_CHAUD) ? CHAUDIERE->corps : CONDUITE->tuyau)) * T) * 0.9);
I bouts = 0LL;
{ auto f223 = arr<P<Arr<double>>>({arr<double>({(double)(BOUT_MUR_NEG), (double)(-1LL)}), arr<double>({(double)(BOUT_MUR_POS), (double)(1LL)})}); for (I i_f223 = 0; i_f223 < f223->taille(); i_f223++) { auto e_f223 = f223->elem(i_f223); double bit = e_f223->at(0); double signe = e_f223->at(1);  { 
bool plein = true;
{ auto f224 = arr<double>({(double)(0LL), -flanc, flanc}); for (I i_f224 = 0; i_f224 < f224->taille(); i_f224++) { double t = f224->elem(i_f224); { 
double x = (horiz ? ((signe < 0LL) ? (b->minX - e) : (b->maxX + e)) : (cx + t));
double y = (horiz ? (cy + t) : ((signe < 0LL) ? (b->minY - e) : (b->maxY + e)));
if (!dansLeMur(x, y, b, boxes, bornes)) { 
plein = false;
break;
}
} } }
if (plein) { bouts = (I)(bouts) | (I)(bit); }
} } }
return (double)(bouts);
}

bool conduiteHoriz(double w, double h, double sens) { 
if (memeU(sens, SENS_HORIZONTAL)) { return true; }
if (memeU(sens, SENS_VERTICAL)) { return false; }
return (w >= h);
}

Str modeChaudiere(double L, double T) { 
if ((L >= ((((CHAUDIERE->bout + CHAUDIERE->capotCourt) + 1.5)) * T))) { return s_57; }
return ((L < (CHAUDIERE->seuilCompacte * T)) ? s_58 : s_59);
}

bool dansLeMur(double x, double y, const P<O_ObstacleBox> &soi, const P<Arr<P<O_ObstacleBox>>> &boxes, const P<O_Bounds> &bornes) { 
if ((vrai(bornes) && ((((x < bornes->minX) || (x > bornes->maxX)) || (y < bornes->minY)) || (y > bornes->maxY)))) { return true; }
{ auto f225 = boxes; for (I i_f225 = 0; i_f225 < f225->taille(); i_f225++) { P<O_ObstacleBox> o = f225->elem(i_f225); { 
if (((o == soi) || sansPhysique(o->material))) { continue; }
P<O_ObstacleBox> f = (aPieces(o) ? tronconSur(o) : o);
if (dansForme(f, x, y)) { return true; }
} } }
return false;
}

P<O_ObstacleBox> tronconSur(const P<O_ObstacleBox> &o) { 
return ({ auto o226 = neuf<O_ObstacleBox>(); copie(*o226, *o); o226->forme = famille(o->material)->forme; o226->bouts = (double)(((I)(int32_t)(I)(BOUT_MUR_NEG) | (I)(int32_t)(I)(BOUT_MUR_POS))); o226; });
}

P<O_famille> famille(double material) { 
if ((material == MAT_CHAUD)) { return ({ auto o227 = neuf<O_famille>(); o227->forme = (double)(FORME_CHAUDIERE); o227->pieces = Fn<P<Arr<P<Arr<double>>>>(double, double, double)>(piecesChaudiere, (const void *)&piecesChaudiere); o227; }); }
if ((material == MAT_SURCHAUFFEUR)) { return ({ auto o228 = neuf<O_famille>(); o228->forme = (double)(FORME_SURCHAUFFEUR); o228->pieces = Fn<P<Arr<P<Arr<double>>>>(double, double, double)>(piecesSurchauffeur, (const void *)&piecesSurchauffeur); o228; }); }
return ({ auto o229 = neuf<O_famille>(); o229->forme = (double)(FORME_CONDUITE); o229->pieces = Fn<P<Arr<P<Arr<double>>>>(double, double, double)>(piecesConduite, (const void *)&piecesConduite); o229; });
}

P<Arr<P<Arr<double>>>> piecesChaudiere(double L, double T, double bouts) { 
P<O_CHAUDIERE> C = CHAUDIERE;
Str mode = modeChaudiere(L, T);
if ((mode == s_58)) { 
double c = jsMin((double)(L), (double)(T));
return ((c >= C->compacteMin) ? arr<P<Arr<double>>>({arr<double>({((double)(-c) / (double)(2LL)), ((double)(c) / (double)(2LL)), ((double)(c) / (double)(2LL)), ((double)(c) / (double)(2LL))})}) : arr<P<Arr<double>>>({arr<double>({((double)(-c) / (double)(2LL)), ((double)(c) / (double)(2LL)), ((double)(c) / (double)(2LL))})}));
}
auto deux = [&](double de, double a, double e, const P<Arr<P<Arr<double>>>> &out, bool neg, bool pos) -> void { 
if (pos) { out->push(arr<double>({(((double)(L) / (double)(2LL)) - (a * T)), (((double)(L) / (double)(2LL)) - (de * T)), (e * T)})); }
if (neg) { out->push(arr<double>({(((double)(-L) / (double)(2LL)) + (de * T)), (((double)(-L) / (double)(2LL)) + (a * T)), (e * T)})); }
};
if ((mode == s_59)) { 
P<Arr<P<Arr<double>>>> out = arr<P<Arr<double>>>({arr<double>({(((double)(-L) / (double)(2LL)) + (C->capotCourtCapot->at(0LL) * T)), (((double)(L) / (double)(2LL)) - (C->capotCourtCapot->at(0LL) * T)), (C->corps * T)})});
{ auto f230 = arr<P<Arr<double>>>({C->capotCourtCapot, C->capotCourtChanfrein}); for (I i_f230 = 0; i_f230 < f230->taille(); i_f230++) { auto e_f230 = f230->elem(i_f230); double de = e_f230->at(0); double a = e_f230->at(1); double e = e_f230->at(2);  { deux(de, a, e, out, true, true); } } }
return out;
}
P<O_finsChaudiere> fin = finsChaudiere(bouts);
auto retrait = [&](double f) -> double { return ((((f == 0LL) ? (double)(0LL) : ((f == 1LL) ? C->capotCourtCapot->at(0LL) : C->capot->at(0LL)))) * T); };
P<Arr<P<Arr<double>>>> out = arr<P<Arr<double>>>({arr<double>({(((double)(-L) / (double)(2LL)) + retrait(fin->neg)), (((double)(L) / (double)(2LL)) - retrait(fin->pos)), (C->corps * T)})});
{ auto f231 = arr<P<Arr<double>>>({C->capot, C->chanfrein, C->boitier, C->cable, C->plaque}); for (I i_f231 = 0; i_f231 < f231->taille(); i_f231++) { auto e_f231 = f231->elem(i_f231); double de = e_f231->at(0); double a = e_f231->at(1); double e = e_f231->at(2);  { 
deux(de, a, e, out, (fin->neg == 2LL), (fin->pos == 2LL));
} } }
{ auto f232 = arr<P<Arr<double>>>({C->capotCourtCapot, C->capotCourtChanfrein}); for (I i_f232 = 0; i_f232 < f232->taille(); i_f232++) { auto e_f232 = f232->elem(i_f232); double de = e_f232->at(0); double a = e_f232->at(1); double e = e_f232->at(2);  { deux(de, a, e, out, (fin->neg == 1LL), (fin->pos == 1LL)); } } }
{ auto f233 = jointsChaudiere(L, T); for (I i_f233 = 0; i_f233 < f233->taille(); i_f233++) { double j = f233->elem(i_f233); { 
out->push(arr<double>({jsMax((double)(((double)(-L) / (double)(2LL))), (double)((j - (C->brideJoint * T)))), jsMin((double)(((double)(L) / (double)(2LL))), (double)((j + (C->brideJoint * T)))), ((double)(T) / (double)(2LL))}));
} } }
return out;
}

P<O_finsChaudiere> finsChaudiere(double bouts) { 
bool murNeg = ((((I)(int32_t)(I)(bouts) & (I)(int32_t)(I)(BOUT_MUR_NEG))) != 0LL);
bool murPos = ((((I)(int32_t)(I)(bouts) & (I)(int32_t)(I)(BOUT_MUR_POS))) != 0LL);
return ({ auto o234 = neuf<O_finsChaudiere>(); o234->neg = (murNeg ? (double)(0LL) : (double)(1LL)); o234->pos = (murPos ? (double)(0LL) : (murNeg ? (double)(1LL) : (double)(2LL))); o234; });
}

P<Arr<double>> jointsChaudiere(double L, double T) { 
if ((modeChaudiere(L, T) != s_57)) { return arr<double>({}); }
double libre = (((double)(L) / (double)(2LL)) - ((((CHAUDIERE->bout + 0.05) + CHAUDIERE->jointDemi)) * T));
P<Arr<double>> out = arr<double>({});
I n = jsFloor((double)(((double)(libre) / (double)(CHAUDIERE->pas))));
{ I k = -n; for (; (k <= n); k++) { out->push((k * CHAUDIERE->pas)); } }
return out;
}

P<Arr<P<Arr<double>>>> piecesSurchauffeur(double L, double T, double bouts) { 
P<O_SURCHAUFFEUR> C = SURCHAUFFEUR;
if ((modeSurchauffeur(L, T) == s_60)) { 
double r = (C->rayonDome * jsMin((double)(L), (double)(T)));
return arr<P<Arr<double>>>({arr<double>({-r, r, r, r})});
}
P<O_finsSurchauffeur> fin = finsSurchauffeur(L, T, bouts);
P<Arr<P<Arr<double>>>> out = arr<P<Arr<double>>>({arr<double>({((double)(-L) / (double)(2LL)), ((double)(L) / (double)(2LL)), (C->corps * T)})});
auto pose = [&](double de, double a, double e, bool neg, bool pos) -> void { 
if (pos) { out->push(arr<double>({(((double)(L) / (double)(2LL)) - (a * T)), (((double)(L) / (double)(2LL)) - (de * T)), (e * T)})); }
if (neg) { out->push(arr<double>({(((double)(-L) / (double)(2LL)) + (de * T)), (((double)(-L) / (double)(2LL)) + (a * T)), (e * T)})); }
};
{ auto f235 = arr<P<Arr<double>>>({C->couvercle, C->tambourA, C->tambourB, C->tambourC, C->bride}); for (I i_f235 = 0; i_f235 < f235->taille(); i_f235++) { auto e_f235 = f235->elem(i_f235); double de = e_f235->at(0); double a = e_f235->at(1); double e = e_f235->at(2);  { 
pose(de, a, e, (fin->neg == 2LL), (fin->pos == 2LL));
} } }
pose(C->plaque->at(0LL), C->plaque->at(1LL), C->plaque->at(2LL), (fin->neg == 1LL), (fin->pos == 1LL));
return out;
}

Str modeSurchauffeur(double L, double T) { 
if ((L >= ((((2LL * SURCHAUFFEUR->bout) + 0.5)) * T))) { return s_57; }
return ((L < (SURCHAUFFEUR->seuilDome * T)) ? s_60 : s_59);
}

P<O_finsSurchauffeur> finsSurchauffeur(double L, double T, double bouts) { 
bool murNeg = ((((I)(int32_t)(I)(bouts) & (I)(int32_t)(I)(BOUT_MUR_NEG))) != 0LL);
bool murPos = ((((I)(int32_t)(I)(bouts) & (I)(int32_t)(I)(BOUT_MUR_POS))) != 0LL);
if ((modeSurchauffeur(L, T) == s_57)) { return ({ auto o236 = neuf<O_finsSurchauffeur>(); o236->neg = (murNeg ? (double)(0LL) : (double)(2LL)); o236->pos = (murPos ? (double)(0LL) : (double)(2LL)); o236; }); }
return ({ auto o237 = neuf<O_finsSurchauffeur>(); o237->pos = (murPos ? (double)(0LL) : (double)(2LL)); o237->neg = (murNeg ? (double)(0LL) : (murPos ? (double)(2LL) : (double)(1LL))); o237; });
}

P<Arr<P<Arr<double>>>> piecesConduite(double L, double T, double bouts) { 
P<O_CONDUITE> C = CONDUITE;
Str mode = modeConduite(L, T);
if ((mode == s_61)) { 
double c = jsMin((double)(L), (double)(T));
return arr<P<Arr<double>>>({arr<double>({((double)(-c) / (double)(2LL)), ((double)(c) / (double)(2LL)), ((double)(c) / (double)(2LL))})});
}
if ((mode == s_62)) { 
double k = echelleArceau(L, T);
return arr<P<Arr<double>>>({arr<double>({((double)(-L) / (double)(2LL)), ((double)(L) / (double)(2LL)), ((C->tuyauTraversee * k) * T)}), arr<double>({(((double)(L) / (double)(2LL)) - ((C->brideA * k) * T)), (((double)(L) / (double)(2LL)) - ((C->brideDe * k) * T)), ((double)(((k * T))) / (double)(2LL))}), arr<double>({(((double)(-L) / (double)(2LL)) + ((C->brideDe * k) * T)), (((double)(-L) / (double)(2LL)) + ((C->brideA * k) * T)), ((double)(((k * T))) / (double)(2LL))}), arr<double>({(((double)(L) / (double)(2LL)) - ((C->brideBoutA * k) * T)), (((double)(L) / (double)(2LL)) - ((C->brideBoutDe * k) * T)), ((C->brideBoutDemi * k) * T)}), arr<double>({(((double)(-L) / (double)(2LL)) + ((C->brideBoutDe * k) * T)), (((double)(-L) / (double)(2LL)) + ((C->brideBoutA * k) * T)), ((C->brideBoutDemi * k) * T)})});
}
bool murNeg = ((((I)(int32_t)(I)(bouts) & (I)(int32_t)(I)(BOUT_MUR_NEG))) != 0LL);
bool murPos = ((((I)(int32_t)(I)(bouts) & (I)(int32_t)(I)(BOUT_MUR_POS))) != 0LL);
P<Arr<P<Arr<double>>>> out = arr<P<Arr<double>>>({arr<double>({(((double)(-L) / (double)(2LL)) + ((murNeg ? (double)(0LL) : (C->embout * T)))), (((double)(L) / (double)(2LL)) - ((murPos ? (double)(0LL) : (C->embout * T)))), (C->tuyau * T)})});
if (!murPos) { 
out->push(arr<double>({(((double)(L) / (double)(2LL)) - (C->brideA * T)), (((double)(L) / (double)(2LL)) - (C->brideDe * T)), ((double)(T) / (double)(2LL))}));
out->push(arr<double>({(((double)(L) / (double)(2LL)) - (C->brideBoutA * T)), (((double)(L) / (double)(2LL)) - (C->brideBoutDe * T)), (C->brideBoutDemi * T)}));
}
if (!murNeg) { 
out->push(arr<double>({(((double)(-L) / (double)(2LL)) + (C->brideDe * T)), (((double)(-L) / (double)(2LL)) + (C->brideA * T)), ((double)(T) / (double)(2LL))}));
out->push(arr<double>({(((double)(-L) / (double)(2LL)) + (C->brideBoutDe * T)), (((double)(-L) / (double)(2LL)) + (C->brideBoutA * T)), (C->brideBoutDemi * T)}));
}
{ auto f238 = jointsConduite(L, T); for (I i_f238 = 0; i_f238 < f238->taille(); i_f238++) { double j = f238->elem(i_f238); { 
out->push(arr<double>({jsMax((double)(((double)(-L) / (double)(2LL))), (double)((j - (C->brideJoint * T)))), jsMin((double)(((double)(L) / (double)(2LL))), (double)((j + (C->brideJoint * T)))), ((double)(T) / (double)(2LL))}));
} } }
return out;
}

Str modeConduite(double L, double T) { 
if (conduiteLongue(L, T)) { return s_57; }
return ((L < (CONDUITE->seuilVanne * T)) ? s_61 : s_62);
}

bool conduiteLongue(double L, double T) { 
return (L >= ((2LL * CONDUITE->bout) * T));
}

double echelleArceau(double L, double T) { 
return jsMin((double)(1LL), (double)(((double)(L) / (double)((((2LL * CONDUITE->bout) * T))))));
}

P<Arr<double>> jointsConduite(double L, double T) { 
if (!conduiteLongue(L, T)) { return arr<double>({}); }
double libre = (((double)(L) / (double)(2LL)) - ((((CONDUITE->bout + 0.05) + CONDUITE->jointDemi)) * T));
P<Arr<double>> out = arr<double>({});
I n = jsFloor((double)(((double)(libre) / (double)(CONDUITE->pas))));
{ I k = -n; for (; (k <= n); k++) { out->push((k * CONDUITE->pas)); } }
return out;
}

bool dansForme(const P<O_ObstacleBox> &b, double x, double y) { 
if ((!vrai(({ double t239 = b->forme; estNul(t239) ? double((double)(FORME_RECT)) : t239; })) && !vrai(b->coupe))) { 
if (!vrai(b->angle)) { return ((((x > b->minX) && (x < b->maxX)) && (y > b->minY)) && (y < b->maxY)); }
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
double rad = ((double)(((b->angle * M_PI))) / (double)(180LL));
double ca = mCos((double)(rad));
double sa = mSin((double)(rad));
double rx = (x - cx);
double ry = (y - cy);
double lx = ((cx + (rx * ca)) + (ry * sa));
double ly = ((cy - (rx * sa)) + (ry * ca));
return ((((lx > b->minX) && (lx < b->maxX)) && (ly > b->minY)) && (ly < b->maxY));
}
formeContact(x, y, b, scratch);
return (scratch->dist < 0LL);
}

void formeContact(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
if (vrai(b->angle)) { 
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
double rad = ((double)(((b->angle * M_PI))) / (double)(180LL));
double ca = mCos((double)(rad));
double sa = mSin((double)(rad));
double rx = (x - cx);
double ry = (y - cy);
formeContactAxe(((cx + (rx * ca)) + (ry * sa)), ((cy - (rx * sa)) + (ry * ca)), b, out);
double nx = ((out->nx * ca) - (out->ny * sa));
double ny = ((out->nx * sa) + (out->ny * ca));
out->nx = nx;
out->ny = ny;
} else { 
formeContactAxe(x, y, b, out);
}
P<O_Coupe> c = b->coupe;
if (vrai(c)) { 
double d = ((((x - c->x)) * c->nx) + (((y - c->y)) * c->ny));
if ((d > out->dist)) { 
out->dist = d;
out->nx = c->nx;
out->ny = c->ny;
}
}
}

void formeContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
{ double w240 = ({ double t241 = b->forme; estNul(t241) ? double((double)(FORME_RECT)) : t241; }); switch (w240 == FORME_DISQUE ? 0 : w240 == FORME_CAPSULE ? 1 : w240 == FORME_COIN ? 2 : w240 == FORME_ARC ? 3 : w240 == FORME_COQUE ? 4 : w240 == FORME_CONDUITE ? 5 : w240 == FORME_CHAUDIERE ? 6 : w240 == FORME_SURCHAUFFEUR ? 7 : 8) { case 0: { disqueContactAxe(x, y, b, out);
return; }
case 1: { capsuleContactAxe(x, y, b, out);
return; }
case 2: { coinContactAxe(x, y, b, out);
return; }
case 3: { arcContactAxe(x, y, b, out);
return; }
case 4: { coqueContactAxe(x, y, b, out);
return; }
case 5: { piecesContactAxe(x, y, Fn<P<Arr<P<Arr<double>>>>(double, double, double)>(piecesConduite, (const void *)&piecesConduite), b, out);
return; }
case 6: { piecesContactAxe(x, y, Fn<P<Arr<P<Arr<double>>>>(double, double, double)>(piecesChaudiere, (const void *)&piecesChaudiere), b, out);
return; }
case 7: { piecesContactAxe(x, y, Fn<P<Arr<P<Arr<double>>>>(double, double, double)>(piecesSurchauffeur, (const void *)&piecesSurchauffeur), b, out);
return; }
case 8: { rectContactAxe(x, y, b, out); } } }
}

void disqueContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
double rx = jsMax((double)(0.000001), (double)(((double)(((b->maxX - b->minX))) / (double)(2LL))));
double ry = jsMax((double)(0.000001), (double)(((double)(((b->maxY - b->minY))) / (double)(2LL))));
double px = (x - ((double)(((b->minX + b->maxX))) / (double)(2LL)));
double py = (y - ((double)(((b->minY + b->maxY))) / (double)(2LL)));
double k0 = jsHypot((double)(((double)(px) / (double)(rx))), (double)(((double)(py) / (double)(ry))));
if ((k0 < 0.000001)) { 
out->dist = -jsMin((double)(rx), (double)(ry));
out->nx = (double)(0LL);
out->ny = (double)(1LL);
return;
}
double gx = ((double)(px) / (double)(((rx * rx))));
double gy = ((double)(py) / (double)(((ry * ry))));
double k1 = jsHypot((double)(gx), (double)(gy));
out->dist = ((double)(((k0 * ((k0 - 1LL))))) / (double)(k1));
out->nx = ((double)(gx) / (double)(k1));
out->ny = ((double)(gy) / (double)(k1));
}

void capsuleContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
double hx = ((double)(((b->maxX - b->minX))) / (double)(2LL));
double hy = ((double)(((b->maxY - b->minY))) / (double)(2LL));
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
double dx = nul;
double dy = nul;
double r = nul;
if ((hx >= hy)) { 
r = hy;
double a = (hx - r);
double qx = jsMin((double)(a), (double)(jsMax((double)(-a), (double)((x - cx)))));
dx = ((x - cx) - qx);
dy = (y - cy);
} else { 
r = hx;
double a = (hy - r);
double qy = jsMin((double)(a), (double)(jsMax((double)(-a), (double)((y - cy)))));
dx = (x - cx);
dy = ((y - cy) - qy);
}
double d = jsHypot((double)(dx), (double)(dy));
out->dist = (d - r);
if ((d > 1e-9)) { 
out->nx = ((double)(dx) / (double)(d));
out->ny = ((double)(dy) / (double)(d));
} else { 
out->nx = (double)(0LL);
out->ny = (double)(1LL);
}
}

void coinContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
auto d242 = coinSommets(b); double ax = d242->at(0); double ay = d242->at(1); double bx = d242->at(2); double by = d242->at(3); double cx = d242->at(4); double cy = d242->at(5); 
bool inside = (((((((bx - ax)) * ((y - ay))) - (((by - ay)) * ((x - ax)))) >= 0LL) && (((((cx - bx)) * ((y - by))) - (((cy - by)) * ((x - bx)))) >= 0LL)) && (((((ax - cx)) * ((y - cy))) - (((ay - cy)) * ((x - cx)))) >= 0LL));
double best = INFINI;
double qx = ax;
double qy = ay;
auto arete = [&](double x0, double y0_, double x1, double y1_) -> void { 
double ex = (x1 - x0);
double ey = (y1_ - y0_);
double t = jsMin((double)(1LL), (double)(jsMax((double)(0LL), (double)(((double)((((((x - x0)) * ex) + (((y - y0_)) * ey)))) / (double)((({ double t243 = ((ex * ex) + (ey * ey)); vrai(t243) ? t243 : double((double)(1LL)); }))))))));
double px = (x0 + (t * ex));
double py = (y0_ + (t * ey));
double d2 = ((((x - px)) * ((x - px))) + (((y - py)) * ((y - py))));
if ((d2 < best)) { 
best = d2;
qx = px;
qy = py;
}
};
arete(ax, ay, bx, by);
arete(bx, by, cx, cy);
arete(cx, cy, ax, ay);
double d = std::sqrt((double)(best));
out->dist = (inside ? -d : d);
if ((d > 1e-9)) { 
I s = (inside ? -1LL : 1LL);
out->nx = ((double)(((s * ((x - qx))))) / (double)(d));
out->ny = ((double)(((s * ((y - qy))))) / (double)(d));
} else { 
out->nx = (double)(0LL);
out->ny = (double)(1LL);
}
}

P<Arr<double>> coinSommets(const P<O_ObstacleBox> &b) { 
I o = (((((jsRound((double)(({ double t244 = b->p0; estNul(t244) ? double((double)(0LL)) : t244; }))) % 4LL)) + 4LL)) % 4LL);
{ double w245 = (double)(o); switch (w245 == 1LL ? 0 : w245 == 2LL ? 1 : w245 == 3LL ? 2 : 3) { case 0: { return arr<double>({b->maxX, b->minY, b->maxX, b->maxY, b->minX, b->minY}); }
case 1: { return arr<double>({b->maxX, b->maxY, b->minX, b->maxY, b->maxX, b->minY}); }
case 2: { return arr<double>({b->minX, b->maxY, b->minX, b->minY, b->maxX, b->maxY}); }
case 3: { return arr<double>({b->minX, b->minY, b->maxX, b->minY, b->minX, b->maxY}); } } }
}

void arcContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
auto d246 = arcFixe(b); double rm = d246->rm; double ht = d246->ht; double ouverture = d246->ouverture; double bout = d246->bout; double cu = d246->cu; double sx = d246->sx; double sy = d246->sy; double cosO = d246->cosO; double sinO = d246->sinO; double phi = d246->phi; double cosPhi = d246->cosPhi; double sinPhi = d246->sinPhi; 
double qx = (((double)(((x - ((double)(((b->minX + b->maxX))) / (double)(2LL))))) / (double)(sx)) + cu);
double qy = ((double)(((y - ((double)(((b->minY + b->maxY))) / (double)(2LL))))) / (double)(sy));
double L = jsHypot((double)(qx), (double)(qy));
double th = mAtan2((double)(qy), (double)(qx));
double a = jsAbs((double)(th));
I sg = ((th >= 0LL) ? 1LL : -1LL);
double ri = jsMax((double)(0LL), (double)((rm - ht)));
double ro = (rm + ht);
double dU = nul;
double nx = nul;
double ny = nul;
auto radiale = [&]() -> void { 
double dr = (L - rm);
dU = (jsAbs((double)(dr)) - ht);
if ((L > 1e-9)) { 
I sgn = ((dr >= 0LL) ? 1LL : -1LL);
nx = ((double)(((sgn * qx))) / (double)(L));
ny = ((double)(((sgn * qy))) / (double)(L));
} else { 
nx = (double)(0LL);
ny = (double)(1LL);
}
};
nx = (double)(0LL);
ny = (double)(1LL);
dU = (double)(0LL);
bool coupe = (ouverture < (M_PI - 0.0001));
if (((bout == ARC_BOUT_DROIT) && coupe)) { 
if ((a <= ouverture)) { 
radiale();
double scut = (L * mSin((double)((a - ouverture))));
if ((scut > dU)) { 
dU = scut;
nx = -sinO;
ny = (cosO * sg);
}
} else { 
double t = jsMin((double)(ro), (double)(jsMax((double)(ri), (double)(((qx * cosO) + (jsAbs((double)(qy)) * sinO))))));
double dx = (qx - (t * cosO));
double dy = (jsAbs((double)(qy)) - (t * sinO));
double d = jsHypot((double)(dx), (double)(dy));
dU = d;
if ((d > 1e-9)) { 
nx = ((double)(dx) / (double)(d));
ny = ((((double)(dy) / (double)(d))) * sg);
}
}
} else { if (((bout == ARC_BOUT_POINTE) && coupe)) { 
double px = (ro * cosPhi);
double py = (ro * sinPhi);
double ix = (ri * cosPhi);
double iy = (ri * sinPhi);
double tx = (rm * cosO);
double ty = (rm * sinO);
double ax = qx;
double ay = jsAbs((double)(qy));
double bd2 = INFINI;
double bx = (double)(0LL);
double by = (double)(0LL);
auto cand = [&](double cx2, double cy2) -> void { 
double d2 = ((((ax - cx2)) * ((ax - cx2))) + (((ay - cy2)) * ((ay - cy2))));
if ((d2 < bd2)) { 
bd2 = d2;
bx = cx2;
by = cy2;
}
};
auto seg = [&](double x0, double y0_, double x1, double y1_) -> void { 
double ex = (x1 - x0);
double ey = (y1_ - y0_);
double t = jsMin((double)(1LL), (double)(jsMax((double)(0LL), (double)(((double)((((((ax - x0)) * ex) + (((ay - y0_)) * ey)))) / (double)((({ double t247 = ((ex * ex) + (ey * ey)); vrai(t247) ? t247 : double((double)(1LL)); }))))))));
cand((x0 + (t * ex)), (y0_ + (t * ey)));
};
if ((a <= phi)) { 
double ux = ((L > 1e-9) ? ((double)(ax) / (double)(L)) : (double)(1LL));
double uy = ((L > 1e-9) ? ((double)(ay) / (double)(L)) : (double)(0LL));
cand((ro * ux), (ro * uy));
cand((ri * ux), (ri * uy));
} else { 
cand(px, py);
cand(ix, iy);
}
seg(px, py, tx, ty);
seg(tx, ty, ix, iy);
double c1 = ((((tx - px)) * ((ay - py))) - (((ty - py)) * ((ax - px))));
double c2 = ((((ix - tx)) * ((ay - ty))) - (((iy - ty)) * ((ax - tx))));
double c3 = ((((px - ix)) * ((ay - iy))) - (((py - iy)) * ((ax - ix))));
bool griffe = !((((c1 < 0LL) || (c2 < 0LL)) || (c3 < 0LL)) && (((c1 > 0LL) || (c2 > 0LL)) || (c3 > 0LL)));
bool dedans = ((((a <= phi) && (L >= ri)) && (L <= ro)) || griffe);
double d = std::sqrt((double)(bd2));
dU = (dedans ? -d : d);
if ((d > 1e-9)) { 
I s = (dedans ? -1LL : 1LL);
nx = ((double)(((s * ((ax - bx))))) / (double)(d));
ny = ((double)((((s * ((ay - by))) * sg))) / (double)(d));
}
} else { if ((a <= ouverture)) { 
radiale();
} else { 
double dx = (qx - (rm * cosO));
double dy = (qy - (rm * (((th >= 0LL) ? sinO : -sinO))));
double d = jsHypot((double)(dx), (double)(dy));
dU = (d - ht);
if ((d > 1e-9)) { 
nx = ((double)(dx) / (double)(d));
ny = ((double)(dy) / (double)(d));
}
} } }
double gx = ((double)(nx) / (double)(sx));
double gy = ((double)(ny) / (double)(sy));
double gl = ({ double t248 = jsHypot((double)(gx), (double)(gy)); vrai(t248) ? t248 : double(1e-9); });
out->dist = ((double)(dU) / (double)(gl));
out->nx = ((double)(gx) / (double)(gl));
out->ny = ((double)(gy) / (double)(gl));
}

P<O_ArcFixe> arcFixe(const P<O_ObstacleBox> &b) { 
P<O_ArcFixe> c = arcParBoite->get(b);
if ((((((((vrai(c) && (c->minX == b->minX)) && (c->minY == b->minY)) && (c->maxX == b->maxX)) && (c->maxY == b->maxY)) && memeU(c->p0, b->p0)) && memeU(c->p1, b->p1)) && memeU(c->p2, b->p2))) { return c; }
auto d249 = arcRayons(b); double rm = d249->rm; double ht = d249->ht; double ouverture = d249->ouverture; double taper = d249->taper; double bout = d249->bout; double cu = d249->cu; double sx = d249->sx; double sy = d249->sy; 
double phi = (ouverture - taper);
double creux = jsMax((double)(0LL), (double)((rm - ht)));
if ((bout == ARC_BOUT_POINTE)) { 
double ix = (creux * mCos((double)(phi)));
double iy = (creux * mSin((double)(phi)));
double ex = ((rm * mCos((double)(ouverture))) - ix);
double ey = ((rm * mSin((double)(ouverture))) - iy);
double t = jsMin((double)(1LL), (double)(jsMax((double)(0LL), (double)(((double)(-(((ix * ex) + (iy * ey)))) / (double)((({ double t250 = ((ex * ex) + (ey * ey)); vrai(t250) ? t250 : double((double)(1LL)); }))))))));
creux = jsMin((double)(creux), (double)(jsHypot((double)((ix + (t * ex))), (double)((iy + (t * ey))))));
}
P<O_ArcFixe> neuf_ = ({ auto o251 = neuf<O_ArcFixe>(); o251->minX = b->minX; o251->minY = b->minY; o251->maxX = b->maxX; o251->maxY = b->maxY; o251->p0 = b->p0; o251->p1 = b->p1; o251->p2 = b->p2; o251->rm = rm; o251->ht = ht; o251->ouverture = ouverture; o251->bout = bout; o251->cu = cu; o251->sx = sx; o251->sy = sy; o251->cosO = mCos((double)(ouverture)); o251->sinO = mSin((double)(ouverture)); o251->phi = phi; o251->cosPhi = mCos((double)(phi)); o251->sinPhi = mSin((double)(phi)); o251->creux = creux; o251; });
arcParBoite->set(b, neuf_);
return neuf_;
}

P<O_arcRayons> arcRayons(const P<O_ObstacleBox> &b) { 
double t = jsMin((double)(1LL), (double)(jsMax((double)(0.08), (double)(({ double t252 = b->p0; estNul(t252) ? double(ARC_EPAISSEUR_DEFAUT) : t252; })))));
double ouverture = ((double)(((jsMin((double)(180LL), (double)(jsMax((double)(15LL), (double)(({ double t253 = b->p1; estNul(t253) ? double((double)(ARC_OUVERTURE_DEFAUT)) : t253; }))))) * M_PI))) / (double)(180LL));
I bout = jsMin(2LL, jsMax(0LL, jsRound((double)(({ double t254 = b->p2; estNul(t254) ? double((double)(ARC_BOUT_ROND)) : t254; })))));
double rm = (1LL - ((double)(t) / (double)(2LL)));
double ht = ((double)(t) / (double)(2LL));
double ri = jsMax((double)(0LL), (double)((rm - ht)));
double taper = arcTaper(rm, ht, ouverture);
bool coupe = (ouverture < (M_PI - 0.0001));
double xmin = nul;
double ymax = nul;
if (((bout == ARC_BOUT_DROIT) && coupe)) { 
double c = mCos((double)(ouverture));
xmin = ((c < 0LL) ? c : (ri * c));
ymax = ((ouverture >= ((double)(M_PI) / (double)(2LL))) ? (double)(1LL) : mSin((double)(ouverture)));
} else { if (((bout == ARC_BOUT_POINTE) && coupe)) { 
double phi = (ouverture - taper);
double c = mCos((double)(phi));
xmin = jsMin((double)(((c < 0LL) ? c : (ri * c))), (double)((rm * mCos((double)(ouverture)))));
ymax = jsMax((double)(((phi >= ((double)(M_PI) / (double)(2LL))) ? (double)(1LL) : mSin((double)(phi)))), (double)((rm * mSin((double)(ouverture)))));
} else { 
xmin = ((rm * mCos((double)(ouverture))) - ht);
ymax = ((ouverture < ((double)(M_PI) / (double)(2LL))) ? ((rm * mSin((double)(ouverture))) + ht) : (double)(1LL));
} }
return ({ auto o255 = neuf<O_arcRayons>(); o255->rm = rm; o255->ht = ht; o255->ouverture = ouverture; o255->taper = taper; o255->bout = bout; o255->cu = ((double)(((xmin + 1LL))) / (double)(2LL)); o255->sx = jsMax((double)(0.000001), (double)(((double)(((b->maxX - b->minX))) / (double)(((1LL - xmin)))))); o255->sy = jsMax((double)(0.000001), (double)(((double)(((b->maxY - b->minY))) / (double)(((2LL * ymax)))))); o255; });
}

double arcTaper(double rm, double ht, double ouverture) { 
return jsMin((double)((ouverture * 0.7)), (double)(jsMax((double)(0.12), (double)(((double)(((2.2 * ht))) / (double)(rm))))));
}

void coqueContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
double hx = jsMax((double)(0.000001), (double)(((double)(((b->maxX - b->minX))) / (double)(2LL))));
double hy = jsMax((double)(0.000001), (double)(((double)(((b->maxY - b->minY))) / (double)(2LL))));
P<O_coqueUnpack> r = coqueUnpack(b);
double px = (x - cx);
double py = (y - cy);
out->dist = coqueSdfLocal(px, py, hx, hy, r);
double h = 0.5;
double gx = (coqueSdfLocal((px + h), py, hx, hy, r) - coqueSdfLocal((px - h), py, hx, hy, r));
double gy = (coqueSdfLocal(px, (py + h), hx, hy, r) - coqueSdfLocal(px, (py - h), hx, hy, r));
double g = jsHypot((double)(gx), (double)(gy));
if ((g > 1e-9)) { 
out->nx = ((double)(gx) / (double)(g));
out->ny = ((double)(gy) / (double)(g));
} else { 
out->nx = (double)(0LL);
out->ny = (double)(1LL);
}
}

double coqueSdfLocal(double px, double py, double hx, double hy, const P<O_coqueUnpack> &r) { 
double petit = jsMin((double)(hx), (double)(hy));
double c = jsMax((double)(0LL), (double)(jsMin((double)((petit * 0.9)), (double)((r->chanfrein * petit)))));
double t = jsMax((double)(1LL), (double)(jsMin((double)(petit), (double)(r->ep))));
double d = octoSdf(px, py, hx, hy, c);
double hix = (hx - t);
double hiy = (hy - t);
if (((hix > 0LL) && (hiy > 0LL))) { 
double ci = jsMax((double)(0LL), (double)((c - (t * ((M_SQRT2 - 1LL))))));
d = jsMax((double)(d), (double)(-octoSdf(px, py, hix, hiy, ci)));
}
if ((vrai(r->cotes) && (r->porte > 0LL))) { 
double demi = ((double)(r->porte) / (double)(2LL));
double prof = (t + demi);
if (vrai(((I)(int32_t)(I)(r->cotes) & (I)(int32_t)(I)(COQUE_NORD)))) { d = jsMax((double)(d), (double)(-boxSdf(px, (py - hy), demi, prof))); }
if (vrai(((I)(int32_t)(I)(r->cotes) & (I)(int32_t)(I)(COQUE_SUD)))) { d = jsMax((double)(d), (double)(-boxSdf(px, (py + hy), demi, prof))); }
if (vrai(((I)(int32_t)(I)(r->cotes) & (I)(int32_t)(I)(COQUE_EST)))) { d = jsMax((double)(d), (double)(-boxSdf((px - hx), py, prof, demi))); }
if (vrai(((I)(int32_t)(I)(r->cotes) & (I)(int32_t)(I)(COQUE_OUEST)))) { d = jsMax((double)(d), (double)(-boxSdf((px + hx), py, prof, demi))); }
}
return d;
}

void piecesContactAxe(double x, double y, const Fn<P<Arr<P<Arr<double>>>>(double, double, double)> &fab, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
double w = (b->maxX - b->minX);
double h = (b->maxY - b->minY);
bool horiz = conduiteHoriz(w, h, b->sens);
double L = (horiz ? w : h);
double T = (horiz ? h : w);
double px = (x - ((double)(((b->minX + b->maxX))) / (double)(2LL)));
double py = (y - ((double)(((b->minY + b->maxY))) / (double)(2LL)));
double s = (horiz ? px : py);
double t = (horiz ? py : px);
double best = INFINI;
double ns = (double)(0LL);
double nt = (double)(1LL);
{ auto f256 = ({ P<Arr<P<Arr<double>>>> t263 = b->pieces; estNul(t263) ? P<Arr<P<Arr<double>>>>(piecesDe(b, fab, L, T, ({ double t264 = b->bouts; estNul(t264) ? double((double)(0LL)) : t264; }))) : t263; }); for (I i_f256 = 0; i_f256 < f256->taille(); i_f256++) { P<Arr<double>> pc = f256->elem(i_f256); { 
auto d257 = pc; double s0 = d257->at(0); double s1 = d257->at(1); double e = d257->at(2); 
double r = ({ double t258 = pc->at(3LL); estNul(t258) ? double((double)(0LL)) : t258; });
double cs = ((double)(((s0 + s1))) / (double)(2LL));
double hs = (((double)(((s1 - s0))) / (double)(2LL)) - r);
double qs = (jsAbs((double)((s - cs))) - hs);
double qt = (jsAbs((double)((t - 0LL))) - ((e - r)));
double d = nul;
double gs = nul;
double gt = nul;
if (((qs > 0LL) || (qt > 0LL))) { 
double as = jsMax((double)(qs), (double)(0LL));
double at = jsMax((double)(qt), (double)(0LL));
d = jsHypot((double)(as), (double)(at));
gs = ((d > 1e-9) ? ((((double)(as) / (double)(d))) * jsSign((double)(({ double t259 = (s - cs); vrai(t259) ? t259 : double((double)(1LL)); })))) : (double)(0LL));
gt = ((d > 1e-9) ? ((((double)(at) / (double)(d))) * jsSign((double)(({ double t260 = t; vrai(t260) ? t260 : double((double)(1LL)); })))) : (double)(1LL));
} else { if ((qs > qt)) { 
d = qs;
gs = jsSign((double)(({ double t261 = (s - cs); vrai(t261) ? t261 : double((double)(1LL)); })));
gt = (double)(0LL);
} else { 
d = qt;
gs = (double)(0LL);
gt = jsSign((double)(({ double t262 = t; vrai(t262) ? t262 : double((double)(1LL)); })));
} }
d -= r;
if ((d < best)) { 
best = d;
ns = gs;
nt = gt;
}
} } }
out->dist = best;
out->nx = (horiz ? ns : nt);
out->ny = (horiz ? nt : ns);
}

P<Arr<P<Arr<double>>>> piecesDe(const P<Rc> &b, const Fn<P<Arr<P<Arr<double>>>>(double, double, double)> &f, double L, double T, double bouts) { 
P<O_piecesParBoite> c = piecesParBoite->get(b);
if (((((vrai(c) && (c->f == f)) && (c->L == L)) && (c->T == T)) && (c->bouts == bouts))) { return c->pieces; }
P<Arr<P<Arr<double>>>> pieces = f(L, T, bouts);
piecesParBoite->set(b, ({ auto o265 = neuf<O_piecesParBoite>(); o265->f = f; o265->L = L; o265->T = T; o265->bouts = bouts; o265->pieces = pieces; o265; }));
return pieces;
}

void rectContactAxe(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
bool inside = ((((x > b->minX) && (x < b->maxX)) && (y > b->minY)) && (y < b->maxY));
if (!inside) { 
double cx = ((x < b->minX) ? b->minX : ((x > b->maxX) ? b->maxX : x));
double cy = ((y < b->minY) ? b->minY : ((y > b->maxY) ? b->maxY : y));
double dx = (x - cx);
double dy = (y - cy);
double d = jsHypot((double)(dx), (double)(dy));
out->dist = d;
if ((d > 1e-9)) { 
out->nx = ((double)(dx) / (double)(d));
out->ny = ((double)(dy) / (double)(d));
} else { 
out->nx = (double)(0LL);
out->ny = (double)(1LL);
}
return;
}
double pLeft = (x - b->minX);
double pRight = (b->maxX - x);
double pBottom = (y - b->minY);
double pTop = (b->maxY - y);
double pen = pLeft;
I nx = -1LL;
I ny = 0LL;
if ((pRight < pen)) { 
pen = pRight;
nx = 1LL;
ny = 0LL;
}
if ((pBottom < pen)) { 
pen = pBottom;
nx = 0LL;
ny = -1LL;
}
if ((pTop < pen)) { 
pen = pTop;
nx = 0LL;
ny = 1LL;
}
out->dist = -pen;
out->nx = (double)(nx);
out->ny = (double)(ny);
}

bool horsBoite(const P<O_ObstacleBox> &b, double x, double y, double marge) { 
if (vrai(b->angle)) { 
double r = (((double)(jsHypot((double)((b->maxX - b->minX)), (double)((b->maxY - b->minY)))) / (double)(2LL)) + marge);
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
return ((jsAbs((double)((x - cx))) > r) || (jsAbs((double)((y - cy))) > r));
}
return ((((x < (b->minX - marge)) || (x > (b->maxX + marge))) || (y < (b->minY - marge))) || (y > (b->maxY + marge)));
}

void boxContact(double x, double y, const P<O_ObstacleBox> &b, const P<O_FormeContact> &out) { 
formeContact(x, y, b, out);
}

bool horsForme(const P<O_ObstacleBox> &b, double x, double y, double marge) { 
return ((horsBoite(b, x, y, marge) || creuxDeCoque(b, x, y, marge)) || horsCouronneArc(b, x, y, marge));
}

bool creuxDeCoque(const P<O_ObstacleBox> &b, double x, double y, double marge) { 
if (!memeU(b->forme, FORME_COQUE)) { return false; }
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
double hx = jsMax((double)(0.000001), (double)(((double)(((b->maxX - b->minX))) / (double)(2LL))));
double hy = jsMax((double)(0.000001), (double)(((double)(((b->maxY - b->minY))) / (double)(2LL))));
double px = (x - cx);
double py = (y - cy);
if (vrai(b->angle)) { 
double rad = ((double)(((b->angle * M_PI))) / (double)(180LL));
double ca = mCos((double)(rad));
double sa = mSin((double)(rad));
double lx = ((px * ca) + (py * sa));
py = ((-px * sa) + (py * ca));
px = lx;
}
P<O_coqueUnpack> r = coqueUnpack(b);
double petit = jsMin((double)(hx), (double)(hy));
double c = jsMax((double)(0LL), (double)(jsMin((double)((petit * 0.9)), (double)((r->chanfrein * petit)))));
double t = jsMax((double)(1LL), (double)(jsMin((double)(petit), (double)(r->ep))));
double hix = (hx - t);
double hiy = (hy - t);
if (((hix <= 0LL) || (hiy <= 0LL))) { return false; }
double ci = jsMax((double)(0LL), (double)((c - (t * ((M_SQRT2 - 1LL))))));
return (-octoSdf(px, py, hix, hiy, ci) > marge);
}

bool horsCouronneArc(const P<O_ObstacleBox> &b, double x, double y, double marge) { 
if (!memeU(b->forme, FORME_ARC)) { return false; }
P<O_ArcFixe> a = arcFixe(b);
double px = (x - ((double)(((b->minX + b->maxX))) / (double)(2LL)));
double py = (y - ((double)(((b->minY + b->maxY))) / (double)(2LL)));
if (vrai(b->angle)) { 
double rad = ((double)(((b->angle * M_PI))) / (double)(180LL));
double ca = mCos((double)(rad));
double sa = mSin((double)(rad));
double lx = ((px * ca) + (py * sa));
py = ((-px * sa) + (py * ca));
px = lx;
}
double qx = (((double)(px) / (double)(a->sx)) + a->cu);
double qy = ((double)(py) / (double)(a->sy));
double l2 = ((qx * qx) + (qy * qy));
double m = (((double)(marge) / (double)(jsMin((double)(a->sx), (double)(a->sy)))) + 0.000001);
double ro = ((a->rm + a->ht) + m);
double ri = (a->creux - m);
return ((l2 > (ro * ro)) || ((ri > 0LL) && (l2 < (ri * ri))));
}

bool accelerationPuits(const P<Arr<P<O_PuitsDef>>> &puits, double x, double y, const P<O_Accel> &out) { 
bool agit = false;
{ auto f266 = puits; for (I i_f266 = 0; i_f266 < f266->taille(); i_f266++) { P<O_PuitsDef> p = f266->elem(i_f266); { 
double dx = (p->x - x);
double dy = (p->y - y);
double r = jsHypot((double)(dx), (double)(dy));
if ((r < 0.000001)) { continue; }
double a = intensitePuits(p, r);
if ((a == 0LL)) { continue; }
out->ax += ((double)(((a * dx))) / (double)(r));
out->ay += ((double)(((a * dy))) / (double)(r));
agit = true;
} } }
return agit;
}

double intensitePuits(const P<O_PuitsDef> &p, double r) { 
double F = ({ double t267 = p->force; estNul(t267) ? double((double)(PUITS_FORCE_DEFAUT)) : t267; });
double R = jsMax((double)(0.001), (double)(({ double t268 = p->rayon; estNul(t268) ? double((double)(PUITS_RAYON_DEFAUT)) : t268; })));
double a = ((r <= R) ? ((double)(((F * r))) / (double)(R)) : ((double)((((F * R) * R))) / (double)(((r * r)))));
if (!estNul(p->portee)) { 
if ((r >= p->portee)) { return (double)(0LL); }
double fondu = (p->portee * PUITS_FONDU);
if ((fondu > 0LL)) { a *= jsMin((double)(1LL), (double)(((double)(((p->portee - r))) / (double)(fondu)))); }
}
return a;
}

bool dansBoite(const P<O_ObstacleBox> &b, double x, double y) { 
return dansForme(b, x, y);
}

P<TA<double>> remplisBornes(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<TA<double>> &out) { 
P<TA<double>> bornes = ((out->length() >= (boxes->length() * 4LL)) ? out : neuf<TA<double>>((boxes->length() * 8LL)));
{ I k = 0LL; for (; (k < boxes->length()); k++) { 
P<O_ObstacleBox> b = boxes->at(k);
I o = (k * 4LL);
if (vrai(b->angle)) { 
double r = ((double)(jsHypot((double)((b->maxX - b->minX)), (double)((b->maxY - b->minY)))) / (double)(2LL));
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
bornes->d[o] = (cx - r);
bornes->d[(o + 1LL)] = (cy - r);
bornes->d[(o + 2LL)] = (cx + r);
bornes->d[(o + 3LL)] = (cy + r);
} else { 
bornes->d[o] = b->minX;
bornes->d[(o + 1LL)] = b->minY;
bornes->d[(o + 2LL)] = b->maxX;
bornes->d[(o + 3LL)] = b->maxY;
}
} }
return bornes;
}

double labelComponents(double count, const P<TA<int32_t>> &labels, const Fn<void(double, Fn<void(double)>)> &forEachNeighbor, const P<TA<int32_t>> &stack) {
  labels->fill(-1, 0, count);
  I next = 0, top = 0;
  Fn<void(double)> visit = [&](double j) { if (labels->d[(I)j] == -1) { labels->d[(I)j] = (int32_t)next; stack->d[top++] = (int32_t)j; } };
  for (I i = 0; i < (I)count; i++) {
    if (labels->d[i] != -1) continue;
    top = 0; labels->d[i] = (int32_t)next; stack->d[top++] = (int32_t)i;
    while (top > 0) { I p = stack->d[--top]; forEachNeighbor((double)p, visit); }
    next++;
  }
  return (double)next;
}

Str zoneForceAt(const P<O_LevelDef> &level, double x, double y) { 
P<Arr<P<O_ZoneDef>>> zones = level->zones;
if (!vrai(zones)) { return s_0; }
{ I i = (zones->length() - 1LL); for (; (i >= 0LL); i--) { 
P<O_ZoneDef> z = zones->at(i);
if (((((x >= z->minX) && (x <= z->maxX)) && (y >= z->minY)) && (y <= z->maxY))) { return z->force; }
} }
return s_0;
}

P<O_champCoupelle> champCoupelle(double r, double aspiration) { 
double a = bornerAspiration(aspiration);
return ({ auto o269 = neuf<O_champCoupelle>(); o269->portee = (r * ((1LL + (2LL * a)))); o269->courant = (COUPELLE_COURANT * ((0.25 + (0.75 * a)))); o269; });
}

double bornerAspiration(double a) { 
if ((estNul(a) || !std::isfinite((double)(a)))) { return COUPELLE_ASPIRATION_DEFAUT; }
return jsMin((double)(1LL), (double)(jsMax((double)(0LL), (double)(a))));
}

double capaciteCoupelle(double seuil, double reference) { 
return (double)(jsMax(1LL, jsCeil((double)((bornerSeuil(seuil) * jsMax((double)(0LL), (double)(reference)))))));
}

double bornerSeuil(double seuil) { 
if (!std::isfinite((double)(seuil))) { return COUPELLE_SEUIL_MIN; }
return jsMin((double)(COUPELLE_SEUIL_MAX), (double)(jsMax((double)(COUPELLE_SEUIL_MIN), (double)(seuil))));
}

P<Arr<P<O_ObstacleBox>>> blocsVide(const P<Arr<P<O_ObstacleBox>>> &boxes) { 
return boxes->filter([&](const P<O_ObstacleBox> &b) -> bool { return (b->material == MAT_VIDE); });
}

P<O_EtatRecepteurs> creerEtatRecepteurs(double n) { 
return ({ auto o270 = neuf<O_EtatRecepteurs>(); o270->vues = depuis<bool>(n, [&]() -> bool { return false; }); o270->dernierPhoton = depuis<double>(n, [&]() -> double { return -INFINI; }); o270->scellees = depuis<bool>(n, [&]() -> bool { return false; }); o270->basculees = depuis<bool>(n, [&]() -> bool { return false; }); o270->memorisees = depuis<bool>(n, [&]() -> bool { return false; }); o270; });
}

P<Arr<P<O_CondensatPose>>> semePastilles(const P<O_LevelDef> &level) { 
if ((vrai(level->condensats) && (level->condensats->length() > 0LL))) { return level->condensats->map<P<O_CondensatPose>>([&](const P<O_CondensatPose> &p) -> P<O_CondensatPose> { return ({ auto o271 = neuf<O_CondensatPose>(); copie(*o271, *p); o271; }); }); }
Fn<double()> rng = melange(hacheCode(cat({enStr(level->code), s_63, enStr(level->name)})));
P<Arr<P<O_CondensatPose>>> out = arr<P<O_CondensatPose>>({});
{ auto f272 = ({ P<Arr<P<O_ObstacleBox>>> t274 = level->caches; estNul(t274) ? P<Arr<P<O_ObstacleBox>>>(arr<P<O_ObstacleBox>>({})) : t274; }); for (I i_f272 = 0; i_f272 < f272->taille(); i_f272++) { P<O_ObstacleBox> c = f272->elem(i_f272); { 
I n = (((((c->maxX - c->minX)) * ((c->maxY - c->minY))) > 500000LL) ? 2LL : 1LL);
{ I k = 0LL; for (; (k < n); k++) { 
{ I essai = 0LL; for (; (essai < 12LL); essai++) { 
double x = ((c->minX + 50LL) + (rng() * jsMax((double)(1LL), (double)(((c->maxX - c->minX) - 100LL)))));
double y = ((c->minY + 50LL) + (rng() * jsMax((double)(1LL), (double)(((c->maxY - c->minY) - 100LL)))));
if (!dansForme(c, x, y)) { continue; }
if (!pointFranc(x, y, level)) { continue; }
if (!loinDesAutres(out, x, y)) { continue; }
out->push(({ auto o273 = neuf<O_CondensatPose>(); o273->x = (double)(jsRound((double)(x))); o273->y = (double)(jsRound((double)(y))); o273->cl = (double)(CL_CACHETTE); o273; }));
break;
} }
} }
} } }
P<O_Bounds> b = level->bounds;
double aire = (((b->maxX - b->minX)) * ((b->maxY - b->minY)));
I vises = jsMax(2LL, jsMin(4LL, jsRound((double)(((double)(aire) / (double)(6000000LL))))));
double ex = ((double)(((level->exit->minX + level->exit->maxX))) / (double)(2LL));
double ey = ((double)(((level->exit->minY + level->exit->maxY))) / (double)(2LL));
I poses = 0LL;
{ I essai = 0LL; for (; ((essai < 140LL) && (poses < vises)); essai++) { 
double x = ((b->minX + 120LL) + (rng() * jsMax((double)(1LL), (double)(((b->maxX - b->minX) - 240LL)))));
double y = ((b->minY + 120LL) + (rng() * jsMax((double)(1LL), (double)(((b->maxY - b->minY) - 240LL)))));
if ((jsHypot((double)((x - level->spawn->x)), (double)((y - level->spawn->y))) < 500LL)) { continue; }
if ((jsHypot((double)((x - ex)), (double)((y - ey))) < 320LL)) { continue; }
if ((({ P<Arr<P<O_ObstacleBox>>> t275 = level->caches; estNul(t275) ? P<Arr<P<O_ObstacleBox>>>(arr<P<O_ObstacleBox>>({})) : t275; }))->some([&](const P<O_ObstacleBox> &c) -> bool { return ((((x > c->minX) && (x < c->maxX)) && (y > c->minY)) && (y < c->maxY)); })) { continue; }
if (!pointFranc(x, y, level)) { continue; }
if (!loinDesAutres(out, x, y)) { continue; }
out->push(({ auto o276 = neuf<O_CondensatPose>(); o276->x = (double)(jsRound((double)(x))); o276->y = (double)(jsRound((double)(y))); o276->cl = (double)(CL_CHAMP); o276; }));
poses++;
} }
return out;
}

Fn<double()> melange(double graine) { 
double a = ((I)((uint32_t)(I)(graine) >> (I)(0LL)));
return Fn<double()>([=]() mutable -> double { 
a = (double)(((I)(int32_t)(I)(((a + 1831565813LL))) | (I)(int32_t)(I)(0LL)));
double t = jsImul((double)(((I)(int32_t)(I)(a) ^ (I)(int32_t)(I)((((I)((uint32_t)(I)(a) >> (I)(15LL))))))), (double)(((I)(int32_t)(I)(1LL) | (I)(int32_t)(I)(a))));
t = (double)(((I)(int32_t)(I)(((t + jsImul((double)(((I)(int32_t)(I)(t) ^ (I)(int32_t)(I)((((I)((uint32_t)(I)(t) >> (I)(7LL))))))), (double)(((I)(int32_t)(I)(61LL) | (I)(int32_t)(I)(t))))))) ^ (I)(int32_t)(I)(t)));
return ((double)((((I)((uint32_t)(I)((((I)(int32_t)(I)(t) ^ (I)(int32_t)(I)((((I)((uint32_t)(I)(t) >> (I)(14LL)))))))) >> (I)(0LL))))) / (double)(4294967296LL));
});
}

double hacheCode(Str txt) { 
double h = (double)(2166136261LL);
{ I i = 0LL; for (; (i < txt.length()); i++) { 
h = ((I)(int32_t)(I)(h) ^ (I)(int32_t)(I)(txt.charCodeAt(i)));
h = jsImul((double)(h), (double)(16777619LL));
} }
return ((I)((uint32_t)(I)(h) >> (I)(0LL)));
}

bool pointFranc(double x, double y, const P<O_LevelDef> &level) { 
{ auto f277 = level->boxes; for (I i_f277 = 0; i_f277 < f277->taille(); i_f277++) { P<O_ObstacleBox> b = f277->elem(i_f277); { 
P<O_ObstacleBox> fb = b;
{ auto f278 = arr<P<Arr<double>>>({arr<double>({(double)(0LL), (double)(0LL)}), arr<double>({(double)(34LL), (double)(0LL)}), arr<double>({(double)(-34LL), (double)(0LL)}), arr<double>({(double)(0LL), (double)(34LL)}), arr<double>({(double)(0LL), (double)(-34LL)})}); for (I i_f278 = 0; i_f278 < f278->taille(); i_f278++) { auto e_f278 = f278->elem(i_f278); double dx = e_f278->at(0); double dy = e_f278->at(1);  { 
if (dansForme(fb, (x + dx), (y + dy))) { return false; }
} } }
} } }
return true;
}

bool loinDesAutres(const P<Arr<P<O_CondensatPose>>> &out, double x, double y) { 
return out->every([&](const P<O_CondensatPose> &p) -> bool { return (jsHypot((double)((p->x - x)), (double)((p->y - y))) >= ECART_MIN); });
}

double levier(const P<Arr<Str>> &tenus, Str id, P<Arr<P<O_InstrumentDef>>> catalogue) { if (estNul(catalogue)) catalogue = INSTRUMENTS;
return valeurLevier(effetsTenus(tenus, catalogue), id);
}

double valeurLevier(const P<Arr<P<O_Effet>>> &effets, Str id) { 
P<O_LevierDef> def = levierDef(id);
if (!vrai(def)) { return (double)(0LL); }
double v = neutre(def);
{ auto f279 = effets; for (I i_f279 = 0; i_f279 < f279->taille(); i_f279++) { P<O_Effet> e = f279->elem(i_f279); { 
if ((e->levier != id)) { continue; }
if ((def->mode == s_64)) { v *= e->valeur; } else { v += e->valeur; }
} } }
return v;
}

P<O_LevierDef> levierDef(Str id) { 
return ({ P<O_LevierDef> t280 = LEVIERS->find([&](const P<O_LevierDef> &l) -> bool { return (l->id == id); }); estNul(t280) ? P<O_LevierDef>(P<O_LevierDef>(nul)) : t280; });
}

double neutre(const P<O_LevierDef> &l) { 
return ((l->mode == s_64) ? (double)(1LL) : (double)(0LL));
}

P<Arr<P<O_Effet>>> effetsTenus(const P<Arr<Str>> &tenus, P<Arr<P<O_InstrumentDef>>> catalogue) { if (estNul(catalogue)) catalogue = INSTRUMENTS;
P<Arr<P<O_Effet>>> out = arr<P<O_Effet>>({});
{ auto f281 = tenus; for (I i_f281 = 0; i_f281 < f281->taille(); i_f281++) { Str id = f281->elem(i_f281); { 
P<O_InstrumentDef> d = instrumentDef(id, catalogue);
if (vrai(d)) { etale(out, d->effets); }
} } }
return out;
}

P<O_InstrumentDef> instrumentDef(Str id, P<Arr<P<O_InstrumentDef>>> catalogue) { if (estNul(catalogue)) catalogue = INSTRUMENTS;
return ({ P<O_InstrumentDef> t282 = catalogue->find([&](const P<O_InstrumentDef> &t) -> bool { return (t->id == id); }); estNul(t282) ? P<O_InstrumentDef>(P<O_InstrumentDef>(nul)) : t282; });
}

P<O_GesteDef> geste(Str id) { 
return ({ P<O_GesteDef> t283 = GESTES->find([&](const P<O_GesteDef> &g) -> bool { return (g->id == id); }); estNul(t283) ? P<O_GesteDef>(P<O_GesteDef>(nul)) : t283; });
}

P<Arr<P<O_SourceCanal>>> sourcesCoupelles(const P<Arr<P<O_CoupelleDef>>> &coupelles, const P<Arr<bool>> &pleines) { 
return coupelles->map<P<O_SourceCanal>>([&](const P<O_CoupelleDef> &c, double i) -> P<O_SourceCanal> { return ({ auto o284 = neuf<O_SourceCanal>(); o284->canal = c->canal; o284->active = (pleines->at((I)(i)) == true); o284; }); });
}

bool etatPorte(const P<O_PorteDef> &porte, bool alimentee) { 
return ((porte->repos == s_65) ? !alimentee : alimentee);
}

bool canalActif(const P<Arr<P<O_CibleDef>>> &cibles, double canal, Str regle, const P<O_EtatRecepteurs> &etat, double now, P<Arr<P<O_SourceCanal>>> autres) { if (estNul(autres)) autres = arr<P<O_SourceCanal>>({});
if ((canal < 0LL)) { return false; }
I sources = 0LL;
I actives = 0LL;
{ I c = 0LL; for (; (c < cibles->length()); c++) { 
if (((canalDeCible(cibles, (double)(c)) != canal) || (cibles->at(c)->mode == s_66))) { continue; }
sources++;
if (cibleActive(cibles->at(c), etat, (double)(c), now)) { actives++; }
} }
{ auto f285 = autres; for (I i_f285 = 0; i_f285 < f285->taille(); i_f285++) { P<O_SourceCanal> s = f285->elem(i_f285); { 
if ((s->canal != canal)) { continue; }
sources++;
if (s->active) { actives++; }
} } }
if ((regle == s_67)) { return ((sources > 0LL) && (actives == sources)); }
if ((regle == s_68)) { return (actives == 1LL); }
return (actives > 0LL);
}

double canalDeCible(const P<Arr<P<O_CibleDef>>> &cibles, double c) { 
return ({ double t286 = ({ auto t287 = cibles->at((I)(c)); t287 ? double(t287->canal) : double(nul); }); estNul(t286) ? double((c + 1LL)) : t286; });
}

bool cibleActive(const P<O_CibleDef> &cible, const P<O_EtatRecepteurs> &etat, double c, double now) { 
{ Str w288 = ({ Str t289 = cible->mode; estNul(t289) ? Str(s_72) : t289; }); switch (w288 == s_69 ? 0 : w288 == s_70 ? 1 : w288 == s_25 ? 2 : w288 == s_71 ? 3 : w288 == s_66 ? 4 : 5) { case 0: { return (sousFaisceau(etat, c, now) && !etat->scellees->at((I)(c))); }
case 1: { return sousFaisceau(etat, c, now); }
case 2: { return (etat->basculees->at((I)(c)) == true); }
case 3: { return (etat->memorisees->at((I)(c)) == true); }
case 4: { return false; }
case 5: { return (etat->vues->at((I)(c)) == true); } } }
}

bool sousFaisceau(const P<O_EtatRecepteurs> &etat, double c, double now) { 
return ((etat->vues->at((I)(c)) == true) && ((now - etat->dernierPhoton->at((I)(c))) <= CIBLE_PERSISTANCE));
}

double porteAvance(const P<O_PorteDef> &p, double avance, bool ouverte, double dt) { 
I cible = (ouverte ? 0LL : 1LL);
double duree = porteDuree(p);
if (!(duree > 0LL)) { return (double)(cible); }
double pas = ((double)(dt) / (double)(duree));
if ((avance < cible)) { return jsMin((double)(cible), (double)((avance + pas))); }
if ((avance > cible)) { return jsMax((double)(cible), (double)((avance - pas))); }
return (double)(cible);
}

double porteDuree(const P<O_PorteDef> &p) { 
if (!vrai(p->materialisation)) { return (double)(0LL); }
double course = porteCourse(p);
if (!(course > 0LL)) { return (double)(0LL); }
return ((double)(course) / (double)(allureDe(p)));
}

double porteCourse(const P<O_PorteDef> &p) { 
if ((p->materialisation == s_73)) { 
P<O_porteCharniere> ch = porteCharniere(p, p->pivot);
double rMax = (double)(0LL);
{ auto f290 = coins(p); for (I i_f290 = 0; i_f290 < f290->taille(); i_f290++) { P<O_Point> c = f290->elem(i_f290); { rMax = jsMax((double)(rMax), (double)(jsHypot((double)((c->x - ch->x)), (double)((c->y - ch->y))))); } } }
return (((ch->a1 - ch->a0)) * rMax);
}
double a = ((({ double t291 = p->sens; estNul(t291) ? double((double)(PORTE_SENS_DEFAUT)) : t291; })) * RAD_porte);
double ux = mCos((double)(a));
double uy = mSin((double)(a));
double tMin = INFINI;
double tMax = -INFINI;
{ auto f292 = coins(p); for (I i_f292 = 0; i_f292 < f292->taille(); i_f292++) { P<O_Point> c = f292->elem(i_f292); { 
double t = ((c->x * ux) + (c->y * uy));
tMin = jsMin((double)(tMin), (double)(t));
tMax = jsMax((double)(tMax), (double)(t));
} } }
return (tMax - tMin);
}

P<O_porteCharniere> porteCharniere(const P<O_PorteDef> &p, double pivot) { 
I k = (((((jsRound((double)(({ double t293 = pivot; estNul(t293) ? double((double)(0LL)) : t293; }))) % 8LL)) + 8LL)) % 8LL);
double cx = ((double)(((p->minX + p->maxX))) / (double)(2LL));
double cy = ((double)(((p->minY + p->maxY))) / (double)(2LL));
{ double w294 = (double)(k); switch (w294 == 0LL ? 0 : w294 == 1LL ? 1 : w294 == 2LL ? 2 : w294 == 3LL ? 3 : w294 == 4LL ? 4 : w294 == 5LL ? 5 : w294 == 6LL ? 6 : 7) { case 0: { return ({ auto o295 = neuf<O_porteCharniere>(); o295->x = p->minX; o295->y = p->minY; o295->a0 = (double)(0LL); o295->a1 = (90LL * RAD_porte); o295; }); }
case 1: { return ({ auto o296 = neuf<O_porteCharniere>(); o296->x = cx; o296->y = p->minY; o296->a0 = (double)(0LL); o296->a1 = (180LL * RAD_porte); o296; }); }
case 2: { return ({ auto o297 = neuf<O_porteCharniere>(); o297->x = p->maxX; o297->y = p->minY; o297->a0 = (90LL * RAD_porte); o297->a1 = (180LL * RAD_porte); o297; }); }
case 3: { return ({ auto o298 = neuf<O_porteCharniere>(); o298->x = p->maxX; o298->y = cy; o298->a0 = (90LL * RAD_porte); o298->a1 = (270LL * RAD_porte); o298; }); }
case 4: { return ({ auto o299 = neuf<O_porteCharniere>(); o299->x = p->maxX; o299->y = p->maxY; o299->a0 = (180LL * RAD_porte); o299->a1 = (270LL * RAD_porte); o299; }); }
case 5: { return ({ auto o300 = neuf<O_porteCharniere>(); o300->x = cx; o300->y = p->maxY; o300->a0 = (180LL * RAD_porte); o300->a1 = (360LL * RAD_porte); o300; }); }
case 6: { return ({ auto o301 = neuf<O_porteCharniere>(); o301->x = p->minX; o301->y = p->maxY; o301->a0 = (270LL * RAD_porte); o301->a1 = (360LL * RAD_porte); o301; }); }
case 7: { return ({ auto o302 = neuf<O_porteCharniere>(); o302->x = p->minX; o302->y = cy; o302->a0 = (270LL * RAD_porte); o302->a1 = (450LL * RAD_porte); o302; }); } } }
}

P<Arr<P<O_Point>>> coins(const P<O_PorteDef> &p) { 
return arr<P<O_Point>>({({ auto o303 = neuf<O_Point>(); o303->x = p->minX; o303->y = p->minY; o303; }), ({ auto o304 = neuf<O_Point>(); o304->x = p->maxX; o304->y = p->minY; o304; }), ({ auto o305 = neuf<O_Point>(); o305->x = p->maxX; o305->y = p->maxY; o305; }), ({ auto o306 = neuf<O_Point>(); o306->x = p->minX; o306->y = p->maxY; o306; })});
}

double allureDe(const P<O_PorteDef> &p) { 
return ((!estNul(p->allure) && (p->allure > 0LL)) ? p->allure : (double)(PORTE_ALLURE_DEFAUT));
}

bool porteCalee(const P<O_ObstacleBox> &b, const P<Arr<P<O_ObstacleBox>>> &blocs) { 
return (!estNul(b) && blocs->some([&](const P<O_ObstacleBox> &c) -> bool { return ((((c->minX < b->maxX) && (c->maxX > b->minX)) && (c->minY < b->maxY)) && (c->maxY > b->minY)); }));
}

P<O_ObstacleBox> porteBoite(const P<O_PorteDef> &p, double s) { 
if (!(s > 0LL)) { return P<O_ObstacleBox>(nul); }
P<O_ObstacleBox> rect = ({ auto o307 = neuf<O_ObstacleBox>(); o307->minX = p->minX; o307->minY = p->minY; o307->maxX = p->maxX; o307->maxY = p->maxY; o307; });
if (((s >= 1LL) || !vrai(p->materialisation))) { return rect; }
return ({ auto o308 = neuf<O_ObstacleBox>(); copie(*o308, *rect); o308->coupe = porteCoupe(p, s); o308; });
}

P<O_Coupe> porteCoupe(const P<O_PorteDef> &p, double s) { 
if ((p->materialisation == s_73)) { 
P<O_porteCharniere> ch = porteCharniere(p, p->pivot);
double phi = (p->horaire ? (ch->a1 - (s * ((ch->a1 - ch->a0)))) : (ch->a0 + (s * ((ch->a1 - ch->a0)))));
double fx = mCos((double)(phi));
double fy = mSin((double)(phi));
return (p->horaire ? ({ auto o309 = neuf<O_Coupe>(); o309->x = ch->x; o309->y = ch->y; o309->nx = fy; o309->ny = -fx; o309; }) : ({ auto o310 = neuf<O_Coupe>(); o310->x = ch->x; o310->y = ch->y; o310->nx = -fy; o310->ny = fx; o310; }));
}
double a = ((({ double t311 = p->sens; estNul(t311) ? double((double)(PORTE_SENS_DEFAUT)) : t311; })) * RAD_porte);
double ux = mCos((double)(a));
double uy = mSin((double)(a));
double tMin = INFINI;
double tMax = -INFINI;
{ auto f312 = coins(p); for (I i_f312 = 0; i_f312 < f312->taille(); i_f312++) { P<O_Point> c = f312->elem(i_f312); { 
double t = ((c->x * ux) + (c->y * uy));
tMin = jsMin((double)(tMin), (double)(t));
tMax = jsMax((double)(tMax), (double)(t));
} } }
double t = (tMin + (s * ((tMax - tMin))));
double cx = ((double)(((p->minX + p->maxX))) / (double)(2LL));
double cy = ((double)(((p->minY + p->maxY))) / (double)(2LL));
double tc = ((cx * ux) + (cy * uy));
return ({ auto o313 = neuf<O_Coupe>(); o313->x = (cx + (ux * ((t - tc)))); o313->y = (cy + (uy * ((t - tc)))); o313->nx = ux; o313->ny = uy; o313; });
}

bool majVide(const P<O_EtatVide> &e, bool dessus, double x, double y, double dt) { 
e->dessus = dessus;
if (e->prise) { 
e->depuis_ += dt;
return false;
}
if (!dessus) { 
e->expo = jsMax((double)(0LL), (double)((e->expo - (dt * VIDE_RECUP))));
return false;
}
e->expo += dt;
if ((e->expo < VIDE_DELAI)) { return false; }
e->expo = (double)(VIDE_DELAI);
e->prise = true;
e->depuis_ = (double)(0LL);
e->oeilX = x;
e->oeilY = y;
return true;
}

bool audessusDuVide(const P<Arr<P<O_ObstacleBox>>> &vides, double x, double y) { 
{ auto f314 = vides; for (I i_f314 = 0; i_f314 < f314->taille(); i_f314++) { P<O_ObstacleBox> b = f314->elem(i_f314); { if (dansForme(b, x, y)) { return true; } } } }
return false;
}

double forceVide(const P<O_EtatVide> &e) { 
if (!e->prise) { return (double)(0LL); }
return jsMin((double)(1LL), (double)(((double)(e->depuis_) / (double)(VIDE_MONTEE))));
}

P<O_TraceResultat> traceLaser(const P<O_LaserDef> &em, const P<O_TraceMonde> &monde) { 
double indice = ({ double t315 = monde->indice; estNul(t315) ? double(LASER_INDICE_EAU) : t315; });
bool refracte = (!estNul(monde->eau) && (indice > 1.001));
bool dansEau = (refracte && monde->eau->dedans(em->x, em->y));
P<Arr<P<O_points>>> points = arr<P<O_points>>({({ auto o316 = neuf<O_points>(); o316->x = em->x; o316->y = em->y; o316->eau = dansEau; o316; })});
P<Arr<double>> touchees = arr<double>({});
P<Arr<double>> railsSuivis = arr<double>({});
double a = ((double)(((em->angle * M_PI))) / (double)(180LL));
double dx = mCos((double)(a));
double dy = mSin((double)(a));
double x = em->x;
double y = em->y;
I bounces = 0LL;
I dioptres = 0LL;
double course = (double)(0LL);
double rr = ({ double t317 = monde->railRadius; estNul(t317) ? double((double)(LASER_RAIL_RADIUS)) : t317; });
bool dansVapeur = (!estNul(monde->vapeur) && monde->vapeur(em->x, em->y));
if (dansVapeur) { points->at(0LL)->plasma = true; }
I railsPris = 0LL;
bool miroirServi = false;
bool dansMiroir = false;
double capSursis = (double)(0LL);
P<FiltreBoites> filtre = neuf<FiltreBoites>(formesPhysiques(monde->boxes, monde->bounds), monde->portesFermees);
filtre->segment(x, y, dx, dy);
I sSeg = 0LL;
statsTrace->pas = (double)(0LL);
statsTrace->testsBoites = (double)(0LL);
auto suivreRail = [&](const P<Arr<P<O_points2>>> &ordre) -> bool { 
{ auto f318 = ordre; for (I i_f318 = 0; i_f318 < f318->taille(); i_f318++) { P<O_points2> noeud = f318->elem(i_f318); { 
double restant = jsHypot((double)((noeud->x - x)), (double)((noeud->y - y)));
if ((restant < 0.000001)) { continue; }
double ux = ((double)(((noeud->x - x))) / (double)(restant));
double uy = ((double)(((noeud->y - y))) / (double)(restant));
dx = ux;
dy = uy;
filtre->segment(x, y, ux, uy);
double sRail = (double)(0LL);
while ((restant > 0LL)) { 
if ((course >= LASER_MAX_LENGTH)) { 
points->push(({ auto o319 = neuf<O_points>(); o319->x = x; o319->y = y; o319->plasma = true; o319; }));
return true;
}
double pas = jsMin((double)(LASER_STEP), (double)(restant));
x += (ux * pas);
y += (uy * pas);
course += pas;
restant -= pas;
sRail += pas;
statsTrace->pas++;
{ I c = 0LL; for (; (c < monde->cibles->length()); c++) { 
P<O_CibleDef> t = monde->cibles->at(c);
double ddx = (x - t->x);
double ddy = (y - t->y);
if ((((ddx * ddx) + (ddy * ddy)) <= (t->r * t->r))) { 
points->push(({ auto o320 = neuf<O_points>(); o320->x = t->x; o320->y = t->y; o320; }));
touchees->push((double)(c));
return true;
}
} }
if ((filtre->contact(sRail, x, y) != CONTACT_RIEN)) { 
points->push(({ auto o321 = neuf<O_points>(); o321->x = x; o321->y = y; o321; }));
return true;
}
}
points->push(({ auto o322 = neuf<O_points>(); o322->x = noeud->x; o322->y = noeud->y; o322->plasma = true; o322; }));
} } }
return false;
};
while ((course < LASER_MAX_LENGTH)) { 
double px = x;
double py = y;
x += (dx * LASER_STEP);
y += (dy * LASER_STEP);
course += LASER_STEP;
sSeg += LASER_STEP;
statsTrace->pas++;
if (((((x < monde->bounds->minX) || (x > monde->bounds->maxX)) || (y < monde->bounds->minY)) || (y > monde->bounds->maxY))) { 
points->push(({ auto o323 = neuf<O_points>(); o323->x = x; o323->y = y; o323; }));
return ({ auto o324 = neuf<O_TraceResultat>(); o324->points = points; o324->touchees = touchees; o324->railsSuivis = railsSuivis; o324->rebondsGlace = (double)(bounces); o324; });
}
{ I c = 0LL; for (; (c < monde->cibles->length()); c++) { 
P<O_CibleDef> t = monde->cibles->at(c);
double ddx = (x - t->x);
double ddy = (y - t->y);
if ((((ddx * ddx) + (ddy * ddy)) <= (t->r * t->r))) { 
points->push(({ auto o325 = neuf<O_points>(); o325->x = t->x; o325->y = t->y; o325; }));
touchees->push((double)(c));
return ({ auto o326 = neuf<O_TraceResultat>(); o326->points = points; o326->touchees = touchees; o326->railsSuivis = railsSuivis; o326->rebondsGlace = (double)(bounces); o326; });
}
} }
double contact = filtre->contact((double)(sSeg), x, y);
P<O_ObstacleBox> miroirTouche = ((contact >= 0LL) ? filtre->boite(contact) : P<O_ObstacleBox>(nul));
if (vrai(miroirTouche)) { 
if ((bounces >= LASER_MAX_BOUNCES)) { 
points->push(({ auto o327 = neuf<O_points>(); o327->x = x; o327->y = y; o327; }));
return ({ auto o328 = neuf<O_TraceResultat>(); o328->points = points; o328->touchees = touchees; o328->railsSuivis = railsSuivis; o328->rebondsGlace = (double)(bounces); o328; });
}
bounces++;
points->push(({ auto o329 = neuf<O_points>(); o329->x = x; o329->y = y; o329; }));
P<O_normaleMiroir> n = normaleMiroir(miroirTouche, x, y);
double dsc = ((dx * n->nx) + (dy * n->ny));
dx -= ((2LL * dsc) * n->nx);
dy -= ((2LL * dsc) * n->ny);
double inv = ((double)(1LL) / (double)(jsMax((double)(0.000001), (double)(jsHypot((double)(dx), (double)(dy))))));
dx *= inv;
dy *= inv;
I garde = 0LL;
while (((garde++ < 10LL) && dansRect(x, y, miroirTouche))) { 
x += (n->nx * LASER_STEP);
y += (n->ny * LASER_STEP);
course += LASER_STEP;
}
filtre->segment(x, y, dx, dy);
sSeg = 0LL;
if (refracte) { dansEau = monde->eau->dedans(x, y); }
if (vrai(monde->vapeur)) { dansVapeur = monde->vapeur(x, y); }
points->at((points->length() - 1LL))->eau = dansEau;
points->at((points->length() - 1LL))->plasma = dansVapeur;
continue;
}
if ((contact == CONTACT_OPAQUE)) { 
points->push(({ auto o330 = neuf<O_points>(); o330->x = x; o330->y = y; o330; }));
return ({ auto o331 = neuf<O_TraceResultat>(); o331->points = points; o331->touchees = touchees; o331->railsSuivis = railsSuivis; o331->rebondsGlace = (double)(bounces); o331; });
}
double milieu = (vrai(monde->milieu) ? monde->milieu(x, y) : (double)(-1LL));
P<O_iceNormal> n = ((vrai(monde->iceNormal) && ((milieu < 0LL) || ((((I)(int32_t)(I)(milieu) & (I)(int32_t)(I)(MILIEU_GLACE))) != 0LL))) ? monde->iceNormal(x, y) : P<O_iceNormal>(nul));
if (vrai(n)) { 
if ((bounces >= LASER_MAX_BOUNCES)) { 
points->push(({ auto o332 = neuf<O_points>(); o332->x = x; o332->y = y; o332; }));
return ({ auto o333 = neuf<O_TraceResultat>(); o333->points = points; o333->touchees = touchees; o333->railsSuivis = railsSuivis; o333->rebondsGlace = (double)(bounces); o333; });
}
bounces++;
points->push(({ auto o334 = neuf<O_points>(); o334->x = x; o334->y = y; o334; }));
double d = ((dx * n->nx) + (dy * n->ny));
dx -= ((2LL * d) * n->nx);
dy -= ((2LL * d) * n->ny);
double inv = ((double)(1LL) / (double)(jsMax((double)(0.000001), (double)(jsHypot((double)(dx), (double)(dy))))));
dx *= inv;
dy *= inv;
I garde = 0LL;
while ((((garde++ < 8LL) && vrai(monde->iceNormal)) && vrai(monde->iceNormal(x, y)))) { 
x += (n->nx * LASER_STEP);
y += (n->ny * LASER_STEP);
course += LASER_STEP;
}
filtre->segment(x, y, dx, dy);
sSeg = 0LL;
if (refracte) { dansEau = monde->eau->dedans(x, y); }
if (vrai(monde->vapeur)) { dansVapeur = monde->vapeur(x, y); }
points->at((points->length() - 1LL))->eau = dansEau;
points->at((points->length() - 1LL))->plasma = dansVapeur;
continue;
}
if (refracte) { 
bool la = ((milieu < 0LL) ? monde->eau->dedans(x, y) : ((((I)(int32_t)(I)(milieu) & (I)(int32_t)(I)(MILIEU_EAU))) != 0LL));
if ((((la && !dansEau) && vrai(monde->miroir)) && !miroirServi)) { 
miroirServi = true;
dansMiroir = true;
dansEau = true;
points->push(({ auto o335 = neuf<O_points>(); o335->x = x; o335->y = y; o335->eau = true; o335; }));
dx = monde->miroir->dx;
dy = monde->miroir->dy;
filtre->segment(x, y, dx, dy);
sSeg = 0LL;
} else { if (dansMiroir) { 
if (!la) { 
dansMiroir = false;
dansEau = false;
points->push(({ auto o336 = neuf<O_points>(); o336->x = x; o336->y = y; o336->eau = false; o336; }));
}
} else { if ((la != dansEau)) { 
if ((dioptres >= LASER_MAX_REFRACT)) { 
points->push(({ auto o337 = neuf<O_points>(); o337->x = x; o337->y = y; o337; }));
return ({ auto o338 = neuf<O_TraceResultat>(); o338->points = points; o338->touchees = touchees; o338->railsSuivis = railsSuivis; o338->rebondsGlace = (double)(bounces); o338; });
}
dioptres++;
P<O_normale> n = monde->eau->normale(x, y);
double nx = n->nx;
double ny = n->ny;
double cosi = -(((dx * nx) + (dy * ny)));
if ((cosi < 0LL)) { 
nx = -nx;
ny = -ny;
cosi = -cosi;
}
double eta = (dansEau ? indice : ((double)(1LL) / (double)(indice)));
double k = (1LL - ((eta * eta) * ((1LL - (cosi * cosi)))));
if ((k < 0LL)) { 
points->push(({ auto o339 = neuf<O_points>(); o339->x = px; o339->y = py; o339->eau = dansEau; o339; }));
double d = ((dx * nx) + (dy * ny));
dx -= ((2LL * d) * nx);
dy -= ((2LL * d) * ny);
x = px;
y = py;
} else { 
points->push(({ auto o340 = neuf<O_points>(); o340->x = x; o340->y = y; o340->eau = la; o340; }));
double t = ((eta * cosi) - std::sqrt((double)(k)));
dx = ((eta * dx) + (t * nx));
dy = ((eta * dy) + (t * ny));
dansEau = la;
}
double inv = ((double)(1LL) / (double)(jsMax((double)(0.000001), (double)(jsHypot((double)(dx), (double)(dy))))));
dx *= inv;
dy *= inv;
filtre->segment(x, y, dx, dy);
sSeg = 0LL;
} } }
}
if ((capSursis > 0LL)) { capSursis -= LASER_STEP; }
if (vrai(monde->vapeur)) { 
bool ion = ((milieu < 0LL) ? monde->vapeur(x, y) : ((((I)(int32_t)(I)(milieu) & (I)(int32_t)(I)(MILIEU_VAPEUR))) != 0LL));
if ((ion != dansVapeur)) { 
dansVapeur = ion;
points->push(({ auto o341 = neuf<O_points>(); o341->x = x; o341->y = y; o341->eau = dansEau; o341->plasma = dansVapeur; o341; }));
}
if (((dansVapeur && (capSursis <= 0LL)) && (railsPris < LASER_MAX_RAILS))) { 
{ I ri = 0LL; for (; (ri < monde->rails->length()); ri++) { 
P<Arr<P<O_points2>>> pts = monde->rails->at(ri)->points;
if ((pts->length() < 2LL)) { continue; }
double best = INFINI;
double bx = (double)(0LL);
double by = (double)(0LL);
I bseg = -1LL;
{ I s = 0LL; for (; ((s + 1LL) < pts->length()); s++) { 
P<O_points2> a = pts->at(s);
P<O_points2> b = pts->at((s + 1LL));
double abx = (b->x - a->x);
double aby = (b->y - a->y);
double len2 = ((abx * abx) + (aby * aby));
double t = ((len2 < 1e-9) ? (double)(0LL) : jsMax((double)(0LL), (double)(jsMin((double)(1LL), (double)(((double)((((((x - a->x)) * abx) + (((y - a->y)) * aby)))) / (double)(len2)))))));
double qx = (a->x + (abx * t));
double qy = (a->y + (aby * t));
double d = jsHypot((double)((x - qx)), (double)((y - qy)));
if ((d < best)) { 
best = d;
bx = qx;
by = qy;
bseg = s;
}
} }
if ((best > rr)) { continue; }
railsPris++;
if (!railsSuivis->includes((double)(ri))) { railsSuivis->push((double)(ri)); }
points->push(({ auto o342 = neuf<O_points>(); o342->x = x; o342->y = y; o342->plasma = true; o342; }));
P<Arr<P<O_points2>>> ordre = ({ auto a343 = arr<P<O_points2>>({}); a343->push(({ auto o344 = neuf<O_points2>(); o344->x = bx; o344->y = by; o344; })); etale(a343, pts->slice((bseg + 1LL))); a343; });
if (suivreRail(ordre)) { return ({ auto o345 = neuf<O_TraceResultat>(); o345->points = points; o345->touchees = touchees; o345->railsSuivis = railsSuivis; o345->rebondsGlace = (double)(bounces); o345; }); }
capSursis = (rr + (LASER_STEP * 2LL));
filtre->segment(x, y, dx, dy);
sSeg = 0LL;
if (refracte) { dansEau = monde->eau->dedans(x, y); }
dansVapeur = monde->vapeur(x, y);
P<O_points> dernier = points->at((points->length() - 1LL));
dernier->eau = dansEau;
dernier->plasma = dansVapeur;
break;
} }
}
}
}
points->push(({ auto o346 = neuf<O_points>(); o346->x = x; o346->y = y; o346; }));
return ({ auto o347 = neuf<O_TraceResultat>(); o347->points = points; o347->touchees = touchees; o347->railsSuivis = railsSuivis; o347->rebondsGlace = (double)(bounces); o347; });
}

bool absorbe(const P<O_ObstacleBox> &b) { 
return ((b->material != MAT_GRILLE) && !sansPhysique(b->material));
}

P<O_Enveloppe> enveloppeBoite(const P<O_ObstacleBox> &b, double marge) { 
if (vrai(b->angle)) { 
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
double hw = ((double)(((b->maxX - b->minX))) / (double)(2LL));
double hh = ((double)(((b->maxY - b->minY))) / (double)(2LL));
double rad = ((double)(((b->angle * M_PI))) / (double)(180LL));
double ca = jsAbs((double)(mCos((double)(rad))));
double sa = jsAbs((double)(mSin((double)(rad))));
double ex = ((hw * ca) + (hh * sa));
double ey = ((hw * sa) + (hh * ca));
return ({ auto o348 = neuf<O_Enveloppe>(); o348->minX = ((cx - ex) - marge); o348->minY = ((cy - ey) - marge); o348->maxX = ((cx + ex) + marge); o348->maxY = ((cy + ey) + marge); o348; });
}
return ({ auto o349 = neuf<O_Enveloppe>(); o349->minX = (b->minX - marge); o349->minY = (b->minY - marge); o349->maxX = (b->maxX + marge); o349->maxY = (b->maxY + marge); o349; });
}

bool intervalleRayon(double ox, double oy, double dx, double dy, const P<O_Enveloppe> &e, const P<O_out> &out) { 
double tIn = (double)(0LL);
double tOut = INFINI;
if ((jsAbs((double)(dx)) < 1e-9)) { 
if (((ox < e->minX) || (ox > e->maxX))) { return false; }
} else { 
double a = ((double)(((e->minX - ox))) / (double)(dx));
double b = ((double)(((e->maxX - ox))) / (double)(dx));
if ((a < b)) { 
if ((a > tIn)) { tIn = a; }
if ((b < tOut)) { tOut = b; }
} else { 
if ((b > tIn)) { tIn = b; }
if ((a < tOut)) { tOut = a; }
}
}
if ((jsAbs((double)(dy)) < 1e-9)) { 
if (((oy < e->minY) || (oy > e->maxY))) { return false; }
} else { 
double a = ((double)(((e->minY - oy))) / (double)(dy));
double b = ((double)(((e->maxY - oy))) / (double)(dy));
if ((a < b)) { 
if ((a > tIn)) { tIn = a; }
if ((b < tOut)) { tOut = b; }
} else { 
if ((b > tIn)) { tIn = b; }
if ((a < tOut)) { tOut = a; }
}
}
if ((tOut < tIn)) { return false; }
out->tIn = tIn;
out->tOut = tOut;
return true;
}

bool dansRect(double x, double y, const P<O_ObstacleBox> &r) { 
if ((vrai(r->forme) || vrai(r->coupe))) { return dansForme(r, x, y); }
if (vrai(r->angle)) { 
double cx = ((double)(((r->minX + r->maxX))) / (double)(2LL));
double cy = ((double)(((r->minY + r->maxY))) / (double)(2LL));
double rad = ((double)(((r->angle * M_PI))) / (double)(180LL));
double ca = mCos((double)(rad));
double sa = mSin((double)(rad));
double rx = (x - cx);
double ry = (y - cy);
double lx = ((cx + (rx * ca)) + (ry * sa));
double ly = ((cy - (rx * sa)) + (ry * ca));
return ((((lx >= r->minX) && (lx <= r->maxX)) && (ly >= r->minY)) && (ly <= r->maxY));
}
return dansRectAxe(x, y, r);
}

bool dansRectAxe(double x, double y, const P<O_ObstacleBox> &r) { 
return ((((x >= r->minX) && (x <= r->maxX)) && (y >= r->minY)) && (y <= r->maxY));
}

P<Arr<P<O_ObstacleBox>>> formesPhysiques(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<O_Bounds> &bornes) { 
if (!boxes->some(aPieces)) { return boxes; }
Str cle = signatureBoites(boxes, bornes);
P<O_formesParSalle> c = formesParSalle->get(boxes);
if ((vrai(c) && (c->cle == cle))) { return c->formes; }
P<Arr<P<O_ObstacleBox>>> formes = boxes->map<P<O_ObstacleBox>>([&](const P<O_ObstacleBox> &b) -> P<O_ObstacleBox> { return formePhysique(b, boxes, bornes); });
formesParSalle->set(boxes, ({ auto o350 = neuf<O_formesParSalle>(); o350->cle = cle; o350->formes = formes; o350; }));
return formes;
}

Str signatureBoites(const P<Arr<P<O_ObstacleBox>>> &boxes, const P<O_Bounds> &bornes) { 
Str k = (vrai(bornes) ? cat({enStr(bornes->minX), s_74, enStr(bornes->minY), s_74, enStr(bornes->maxX), s_74, enStr(bornes->maxY)}) : s_75);
{ auto f351 = boxes; for (I i_f351 = 0; i_f351 < f351->taille(); i_f351++) { P<O_ObstacleBox> b = f351->elem(i_f351); { k += cleBoite(b); } } }
return k;
}

Str cleBoite(const P<O_ObstacleBox> &b) { 
P<O_ObstacleBox> f = b;
Str c = (vrai(f->coupe) ? cat({enStr(f->coupe->x), s_76, enStr(f->coupe->y), s_76, enStr(f->coupe->nx), s_76, enStr(f->coupe->ny)}) : s_1);
return cat({s_13, enStr(b->minX), s_74, enStr(b->minY), s_74, enStr(b->maxX), s_74, enStr(b->maxY), s_74, enStr(({ double t352 = f->angle; estNul(t352) ? double((double)(0LL)) : t352; })), s_74, enStr(b->material), s_74, enStr(({ double t353 = b->forme; estNul(t353) ? double((double)(0LL)) : t353; })), s_74, enStr(({ double t354 = f->p0; estNul(t354) ? double((double)(0LL)) : t354; })), s_74, enStr(({ double t355 = f->p1; estNul(t355) ? double((double)(0LL)) : t355; })), s_74, enStr(({ double t356 = f->p2; estNul(t356) ? double((double)(0LL)) : t356; })), s_74, enStr(({ double t357 = f->sens; estNul(t357) ? double((double)(0LL)) : t357; })), s_74, enStr(c)});
}

P<O_normaleMiroir> normaleMiroir(const P<O_ObstacleBox> &b, double x, double y) { 
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
if (!vrai(b->forme)) { 
double lx = x;
double ly = y;
double rad = ((double)((((({ double t358 = b->angle; estNul(t358) ? double((double)(0LL)) : t358; })) * M_PI))) / (double)(180LL));
if (vrai(b->angle)) { 
double ca = mCos((double)(rad));
double sa = mSin((double)(rad));
double rx = (x - cx);
double ry = (y - cy);
lx = ((cx + (rx * ca)) + (ry * sa));
ly = ((cy - (rx * sa)) + (ry * ca));
}
double pg = (lx - b->minX);
double pd = (b->maxX - lx);
double pb = (ly - b->minY);
double ph = (b->maxY - ly);
double m = jsMin(jsMin(jsMin((double)(pg), (double)(pd)), (double)(pb)), (double)(ph));
I nx = 0LL;
I ny = 0LL;
if ((m == pg)) { nx = -1LL; } else { if ((m == pd)) { nx = 1LL; } else { if ((m == pb)) { ny = -1LL; } else { ny = 1LL; } } }
if (!vrai(b->angle)) { return ({ auto o359 = neuf<O_normaleMiroir>(); o359->nx = nx; o359->ny = ny; o359; }); }
double ca = mCos((double)(rad));
double sa = mSin((double)(rad));
return ({ auto o360 = neuf<O_normaleMiroir>(); o360->nx = ((nx * ca) - (ny * sa)); o360->ny = ((nx * sa) + (ny * ca)); o360; });
}
if (memeU(b->forme, 1LL)) { 
double ax = jsMax((double)(0.001), (double)(((double)(((b->maxX - b->minX))) / (double)(2LL))));
double ay = jsMax((double)(0.001), (double)(((double)(((b->maxY - b->minY))) / (double)(2LL))));
double nx = ((double)(((x - cx))) / (double)(((ax * ax))));
double ny = ((double)(((y - cy))) / (double)(((ay * ay))));
double n = ({ double t361 = jsHypot((double)(nx), (double)(ny)); vrai(t361) ? t361 : double((double)(1LL)); });
nx /= (double)(n);
ny /= (double)(n);
return ({ auto o362 = neuf<O_normaleMiroir>(); o362->nx = nx; o362->ny = ny; o362; });
}
double sx = (double)(0LL);
double sy = (double)(0LL);
{ I k = 0LL; for (; (k < 8LL); k++) { 
double a = ((double)(((k * M_PI))) / (double)(4LL));
double ox = (mCos((double)(a)) * 7LL);
double oy = (mSin((double)(a)) * 7LL);
if (!dansForme(b, (x + ox), (y + oy))) { 
sx += ox;
sy += oy;
}
} }
double n = jsHypot((double)(sx), (double)(sy));
if ((n < 0.000001)) { return ({ auto o363 = neuf<O_normaleMiroir>(); o363->nx = (double)(0LL); o363->ny = (double)(1LL); o363; }); }
return ({ auto o364 = neuf<O_normaleMiroir>(); o364->nx = ((double)(sx) / (double)(n)); o364->ny = ((double)(sy) / (double)(n)); o364; });
}

void avancerRecepteurs(const P<Arr<P<O_CibleDef>>> &cibles, const P<Arr<double>> &touchees, const P<O_EtatRecepteurs> &etat, double now) { 
{ auto f365 = touchees; for (I i_f365 = 0; i_f365 < f365->taille(); i_f365++) { double c = f365->elem(i_f365); { 
if (((c < 0LL) || (c >= cibles->length()))) { continue; }
if (((cibles->at((I)(c))->mode == s_25) && !sousFaisceau(etat, c, now))) { etat->basculees->ref((I)(c)) = !etat->basculees->at((I)(c)); }
if ((cibles->at((I)(c))->mode == s_71)) { etat->memorisees->ref((I)(c)) = true; }
etat->vues->ref((I)(c)) = true;
etat->dernierPhoton->ref((I)(c)) = now;
} } }
{ I e = 0LL; for (; (e < cibles->length()); e++) { 
if (((cibles->at(e)->mode != s_66) || !sousFaisceau(etat, (double)(e), now))) { continue; }
double canal = canalDeCible(cibles, (double)(e));
{ I c = 0LL; for (; (c < cibles->length()); c++) { 
if (((cibles->at(c)->mode == s_71) && (canalDeCible(cibles, (double)(c)) == canal))) { etat->memorisees->ref(c) = false; }
} }
} }
{ I c = 0LL; for (; (c < cibles->length()); c++) { 
if (((({ Str t366 = cibles->at(c)->mode; estNul(t366) ? Str(s_72) : t366; })) != s_69)) { continue; }
if (((etat->vues->at(c) && !etat->scellees->at(c)) && ((now - etat->dernierPhoton->at(c)) > CIBLE_PERSISTANCE))) { 
etat->scellees->ref(c) = true;
}
} }
}

P<Arr<double>> absorbePastilles(const P<Arr<P<O_CondensatPose>>> &pastilles, const P<Arr<bool>> &prises, const P<O_CorpsLecture> &corps, double rayon, double seuil) { if (estNul(rayon)) rayon = (double)((RAYON_PASTILLE + 14LL));

P<Arr<double>> bues = arr<double>({});
double r2 = (rayon * rayon);
{ I pi = 0LL; for (; (pi < pastilles->length()); pi++) { 
if (prises->at(pi)) { continue; }
P<O_CondensatPose> p = pastilles->at(pi);
I n = 0LL;
{ I i = 0LL; for (; (i < corps->count); i++) { 
if (((I)corps->kind->d[i] != KIND_JOUEUR)) { continue; }
double dx = ((double)corps->posX->d[i] - p->x);
double dy = ((double)corps->posY->d[i] - p->y);
if (((((dx * dx) + (dy * dy)) < r2) && (++n >= seuil))) { 
prises->ref(pi) = true;
bues->push((double)(pi));
break;
}
} }
} }
return bues;
}

bool corpsBuParLeSas(const P<O_EtatCorpsAuSas> &e) { 
return (((!e->videPris && (e->swallowed > 0LL)) && (e->playerCount < 2LL)) && e->empriseRecente);
}

P<Arr<P<O_formeOutline>>> formeOutline(const P<O_ObstacleBox> &b, double steps) { 
double cx = ((double)(((b->minX + b->maxX))) / (double)(2LL));
double cy = ((double)(((b->minY + b->maxY))) / (double)(2LL));
P<Arr<P<O_formeOutline>>> pts = arr<P<O_formeOutline>>({});
double f = ({ double t367 = b->forme; estNul(t367) ? double((double)(FORME_RECT)) : t367; });
if ((f == FORME_DISQUE)) { 
double rx = ((double)(((b->maxX - b->minX))) / (double)(2LL));
double ry = ((double)(((b->maxY - b->minY))) / (double)(2LL));
{ I i = 0LL; for (; (i < steps); i++) { 
double t = (((((double)(i) / (double)(steps))) * M_PI) * 2LL);
pts->push(({ auto o368 = neuf<O_formeOutline>(); o368->x = (cx + (rx * mCos((double)(t)))); o368->y = (cy + (ry * mSin((double)(t)))); o368; }));
} }
} else { if ((f == FORME_CAPSULE)) { 
double hx = ((double)(((b->maxX - b->minX))) / (double)(2LL));
double hy = ((double)(((b->maxY - b->minY))) / (double)(2LL));
bool horiz = (hx >= hy);
double r = (horiz ? hy : hx);
double a = (((horiz ? hx : hy)) - r);
I n = jsMax(6LL, jsFloor((double)(((double)(steps) / (double)(2LL)))));
{ I i = 0LL; for (; (i <= n); i++) { 
double t = (((double)(-M_PI) / (double)(2LL)) + ((((double)(i) / (double)(n))) * M_PI));
double px = (a + (r * mCos((double)(t))));
double py = (r * mSin((double)(t)));
pts->push((horiz ? ({ auto o369 = neuf<O_formeOutline>(); o369->x = (cx + px); o369->y = (cy + py); o369; }) : ({ auto o370 = neuf<O_formeOutline>(); o370->x = (cx - py); o370->y = (cy + px); o370; })));
} }
{ I i = 0LL; for (; (i <= n); i++) { 
double t = (((double)(M_PI) / (double)(2LL)) + ((((double)(i) / (double)(n))) * M_PI));
double px = (-a + (r * mCos((double)(t))));
double py = (r * mSin((double)(t)));
pts->push((horiz ? ({ auto o371 = neuf<O_formeOutline>(); o371->x = (cx + px); o371->y = (cy + py); o371; }) : ({ auto o372 = neuf<O_formeOutline>(); o372->x = (cx - py); o372->y = (cy + px); o372; })));
} }
} else { if ((f == FORME_COIN)) { 
auto d373 = coinSommets(b); double ax = d373->at(0); double ay = d373->at(1); double bx = d373->at(2); double by = d373->at(3); double cx2 = d373->at(4); double cy2 = d373->at(5); 
pts->push(({ auto o374 = neuf<O_formeOutline>(); o374->x = ax; o374->y = ay; o374; })), pts->push(({ auto o375 = neuf<O_formeOutline>(); o375->x = bx; o375->y = by; o375; })), pts->push(({ auto o376 = neuf<O_formeOutline>(); o376->x = cx2; o376->y = cy2; o376; }));
} else { if ((f == FORME_COQUE)) { 
double hx = ((double)(((b->maxX - b->minX))) / (double)(2LL));
double hy = ((double)(((b->maxY - b->minY))) / (double)(2LL));
auto d377 = coqueUnpack(b); double chanfrein = d377->chanfrein; 
double c = jsMax((double)(0LL), (double)(jsMin((double)((jsMin((double)(hx), (double)(hy)) * 0.9)), (double)((chanfrein * jsMin((double)(hx), (double)(hy)))))));
{ auto f378 = arr<P<Arr<double>>>({arr<double>({(double)(1LL), (double)(1LL)}), arr<double>({(double)(-1LL), (double)(1LL)}), arr<double>({(double)(-1LL), (double)(-1LL)}), arr<double>({(double)(1LL), (double)(-1LL)})}); for (I i_f378 = 0; i_f378 < f378->taille(); i_f378++) { auto e_f378 = f378->elem(i_f378); double sx = e_f378->at(0); double sy = e_f378->at(1);  { 
pts->push(({ auto o379 = neuf<O_formeOutline>(); o379->x = (cx + (sx * ((hx - c)))); o379->y = (cy + (sy * hy)); o379; }));
pts->push(({ auto o380 = neuf<O_formeOutline>(); o380->x = (cx + (sx * hx)); o380->y = (cy + (sy * ((hy - c)))); o380; }));
} } }
pts->splice(0LL, pts->length(), ({ auto o381 = neuf<O_formeOutline>(); o381->x = ((cx + hx) - c); o381->y = (cy + hy); o381; }), ({ auto o382 = neuf<O_formeOutline>(); o382->x = (cx - ((hx - c))); o382->y = (cy + hy); o382; }), ({ auto o383 = neuf<O_formeOutline>(); o383->x = (cx - hx); o383->y = ((cy + hy) - c); o383; }), ({ auto o384 = neuf<O_formeOutline>(); o384->x = (cx - hx); o384->y = (cy - ((hy - c))); o384; }), ({ auto o385 = neuf<O_formeOutline>(); o385->x = (cx - ((hx - c))); o385->y = (cy - hy); o385; }), ({ auto o386 = neuf<O_formeOutline>(); o386->x = ((cx + hx) - c); o386->y = (cy - hy); o386; }), ({ auto o387 = neuf<O_formeOutline>(); o387->x = (cx + hx); o387->y = (cy - ((hy - c))); o387; }), ({ auto o388 = neuf<O_formeOutline>(); o388->x = (cx + hx); o388->y = ((cy + hy) - c); o388; }));
} else { if ((f == FORME_ARC)) { 
auto d389 = arcRayons(b); double rm = d389->rm; double ht = d389->ht; double ouverture = d389->ouverture; double taper = d389->taper; double bout = d389->bout; double cu = d389->cu; double sx = d389->sx; double sy = d389->sy; 
auto monde = [&](double ux, double uy) -> P<O_formeOutline> { return ({ auto o390 = neuf<O_formeOutline>(); o390->x = (cx + (((ux - cu)) * sx)); o390->y = (cy + (uy * sy)); o390; }); };
I n = jsMax(8LL, jsFloor((double)(((double)(steps) / (double)(2LL)))));
double ro = (rm + ht);
double ri = jsMax((double)(0LL), (double)((rm - ht)));
double fin = ((bout == ARC_BOUT_POINTE) ? (ouverture - taper) : ouverture);
{ I i = 0LL; for (; (i <= n); i++) { 
double t = (-fin + (((((double)(i) / (double)(n))) * 2LL) * fin));
pts->push(monde((ro * mCos((double)(t))), (ro * mSin((double)(t)))));
} }
I capN = 6LL;
auto cap = [&](double phi, double depart) -> void { 
double ex = (rm * mCos((double)(phi)));
double ey = (rm * mSin((double)(phi)));
{ I i = 1LL; for (; (i < capN); i++) { 
double t = (depart + ((((double)(i) / (double)(capN))) * M_PI));
pts->push(monde((ex + (ht * mCos((double)(t)))), (ey + (ht * mSin((double)(t))))));
} }
};
if ((bout == ARC_BOUT_ROND)) { cap(ouverture, ouverture); } else { if ((bout == ARC_BOUT_POINTE)) { pts->push(monde((rm * mCos((double)(ouverture))), (rm * mSin((double)(ouverture))))); } }
{ I i = n; for (; (i >= 0LL); i--) { 
double t = (-fin + (((((double)(i) / (double)(n))) * 2LL) * fin));
pts->push(monde((ri * mCos((double)(t))), (ri * mSin((double)(t)))));
} }
if ((bout == ARC_BOUT_ROND)) { cap(-ouverture, (-ouverture + M_PI)); } else { if ((bout == ARC_BOUT_POINTE)) { pts->push(monde((rm * mCos((double)(-ouverture))), (rm * mSin((double)(-ouverture))))); } }
} else { 
pts->push(({ auto o391 = neuf<O_formeOutline>(); o391->x = b->minX; o391->y = b->minY; o391; })), pts->push(({ auto o392 = neuf<O_formeOutline>(); o392->x = b->maxX; o392->y = b->minY; o392; })), pts->push(({ auto o393 = neuf<O_formeOutline>(); o393->x = b->maxX; o393->y = b->maxY; o393; })), pts->push(({ auto o394 = neuf<O_formeOutline>(); o394->x = b->minX; o394->y = b->maxY; o394; }));
} } } } }
if (vrai(b->angle)) { 
double rad = ((double)(((b->angle * M_PI))) / (double)(180LL));
double ca = mCos((double)(rad));
double sa = mSin((double)(rad));
{ auto f395 = pts; for (I i_f395 = 0; i_f395 < f395->taille(); i_f395++) { P<O_formeOutline> p = f395->elem(i_f395); { 
double rx = (p->x - cx);
double ry = (p->y - cy);
p->x = ((cx + (rx * ca)) - (ry * sa));
p->y = ((cy + (rx * sa)) + (ry * ca));
} } }
}
return pts;
}

double menaceVide(const P<O_EtatVide> &e) { 
if (e->prise) { return (double)(1LL); }
return (e->dessus ? ((double)(e->expo) / (double)(VIDE_DELAI)) : (double)(0LL));
}

double portePart(const P<O_PorteDef> &p, double s) { 
double total = (((p->maxX - p->minX)) * ((p->maxY - p->minY)));
if (!(total > 0LL)) { return (double)(0LL); }
auto d396 = portePolygone(p, s); P<Arr<P<O_Point>>> contour = d396->contour; 
if ((contour->length() < 3LL)) { return (double)(0LL); }
double aire = (double)(0LL);
{ I i = 0LL; for (; (i < contour->length()); i++) { 
P<O_Point> a = contour->at(i);
P<O_Point> b = contour->at((((i + 1LL)) % contour->length()));
aire += ((a->x * b->y) - (b->x * a->y));
} }
return jsMin((double)(1LL), (double)(((double)(((double)(jsAbs((double)(aire))) / (double)(2LL))) / (double)(total))));
}

P<O_portePolygone> portePolygone(const P<O_PorteDef> &p, double s) { 
P<Arr<P<O_Point>>> c = coins(p);
if (!(s > 0LL)) { return ({ auto o397 = neuf<O_portePolygone>(); o397->contour = arr<P<O_Point>>({}); o397->front = arr<P<O_Point>>({}); o397; }); }
if (((s >= 1LL) || !vrai(p->materialisation))) { return ({ auto o398 = neuf<O_portePolygone>(); o398->contour = c; o398->front = arr<P<O_Point>>({}); o398; }); }
P<O_Coupe> k = porteCoupe(p, s);
P<Arr<double>> d = c->map<double>([&](const P<O_Point> &q) -> double { return ((((q->x - k->x)) * k->nx) + (((q->y - k->y)) * k->ny)); });
P<Arr<P<O_Point>>> contour = arr<P<O_Point>>({});
P<Arr<P<O_Point>>> front = arr<P<O_Point>>({});
{ I i = 0LL; for (; (i < 4LL); i++) { 
I j = (((i + 1LL)) % 4LL);
if ((d->at(i) <= 0LL)) { contour->push(c->at(i)); }
if ((((d->at(i) <= 0LL)) != ((d->at(j) <= 0LL)))) { 
double t = ((double)(d->at(i)) / (double)(((d->at(i) - d->at(j)))));
P<O_Point> q = ({ auto o399 = neuf<O_Point>(); o399->x = (c->at(i)->x + (((c->at(j)->x - c->at(i)->x)) * t)); o399->y = (c->at(i)->y + (((c->at(j)->y - c->at(i)->y)) * t)); o399; });
contour->push(q);
front->push(q);
}
} }
return ({ auto o400 = neuf<O_portePolygone>(); o400->contour = contour; o400->front = front; o400; });
}

double borne(double v, double lo, double hi) { return jsMax((double)(lo), (double)(jsMin((double)(hi), (double)(v)))); }

double bornePas(double v, double pas) { return (double)(jsMax(0LL, jsMin(31LL, jsRound((double)(((double)(v) / (double)(pas))))))); }

double boxSdf(double px, double py, double hx, double hy) { 
double qx = (jsAbs((double)(px)) - hx);
double qy = (jsAbs((double)(py)) - hy);
return (jsHypot((double)(jsMax((double)(qx), (double)(0LL))), (double)(jsMax((double)(qy), (double)(0LL)))) + jsMin((double)(jsMax((double)(qx), (double)(qy))), (double)(0LL)));
}

double octoSdf(double px, double py, double hx, double hy, double c) { 
double d = boxSdf(px, py, hx, hy);
if ((c <= 0LL)) { return d; }
double diag = ((((jsAbs((double)(px)) + jsAbs((double)(py))) - (((hx + hy) - c)))) * M_SQRT1_2);
return jsMax((double)(d), (double)(diag));
}

double moins(double v) { return (double)(jsRound((double)((((1LL - v)) * 100LL)))); }

double plus(double v) { return (double)(jsRound((double)((((v - 1LL)) * 100LL)))); }
} // namespace jeu
