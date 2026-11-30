// LE SOLVEUR DU JEU, porté en C++ — src/sim/solver.ts, fonction par
// fonction, mêmes noms de réglages (params.ts) et mêmes règles.
//
// Ce qui est porté : le liquide (PBF, cohésion, XSPH), l'éjection, le
// rassemblement, la GLACE (gel volontaire et par plaque froide, blocs
// rigides qui tournent, rebondissent, se soudent, givre qui engourdit), la
// VAPEUR (bascule, péage, dash visé avec son souffle, expansion, turbulence,
// pertes au repos, aux mailles, à la chaleur, rosée qui perle), la chimie des
// parois (hydrophile, hydrophobe, amorti d'éclaboussure), les parois
// sélectives (grille, membrane, rideau), la chaudière, le surchauffeur,
// l'éponge (elle boit et se sature), les puits de gravité, les chasses, le
// vortex, l'aspiration du sas, le tir d'éclats de glace, l'identité du
// corps par amas connexes et la dispersion.
//
// Ce qui ne l'est pas : les conduits et le plasma des rails, les coupelles,
// l'aspiration du vide, les lasers (le traceur vit hors du solveur), et les
// formes autres que rectangle (tourné ou non) et disque.
#pragma once

#include <godot_cpp/classes/ref_counted.hpp>
#include <godot_cpp/variant/packed_float32_array.hpp>
#include <godot_cpp/variant/packed_int32_array.hpp>
#include <godot_cpp/variant/vector2.hpp>
#include <godot_cpp/variant/dictionary.hpp>
#include <godot_cpp/variant/string.hpp>
#include <vector>
#include <set>

namespace godot {

struct Boite {
	float minX, minY, maxX, maxY;
	int mat;
	float angle; // degrés
	int forme; // 0 rectangle, 1 disque
	float aura;
};

struct EpongeSim {
	float minX, minY, cell;
	int cols, rows, capacite;
	float maxX, maxY;
	std::vector<float> saturation;
};

struct PuitsSim {
	float x, y, force, rayon, portee; // portee < 0 : tout le tableau
};

struct ChasseSim {
	float minX, minY, maxX, maxY, angle, allure;
};

struct Contact {
	float dist, nx, ny;
};

class SolveurJeu : public RefCounted {
	GDCLASS(SolveurJeu, RefCounted)

public:
	// ── params.ts (DEFAULT_PARAMS) ──
	float dt_p = 1.0f / 120.0f;
	int solverIterations = 3;
	float kernelRadius = 12, particleSpacing = 6.6f, epsilonLambda = 1e-4f;
	float sCorrK = 0.05f, sCorrN = 4, sCorrDq = 0.25f, xsphC = 0.25f;
	float maxDeltaPFactor = 0.1f, maxSpeed = 3000;
	float ejectRate = 32, ejectSpeed = 1400, ejectEntrain = 0.16f, recoilLocality = 0.6f, reabsorbCooldown = 1.2f;
	float regroupAccel = 700, regroupDamp = 6;
	float vortexRadius = 260, vortexPull = 420, vortexSwirl = 1.4f, vortexDrag = 5, vortexDuration = 1.6f, vortexWindDown = 0.35f;
	float coldBand = 85, freezeTime = 1.2f, freezeSelfTime = 0.45f, thawTime = 2.5f, iceRestitution = 0.45f;
	float heatBand = 130, boilTime = 1.2f, heatThawTime = 0.35f, heatLossRate = 8;
	float vaporizeTime = 0.5f, condenseTime = 0.9f, gasDashSpeed = 820, gasDashRange = 380;
	float gasDashExhaust = 0.16f, gasDashExhaustSpeed = 0.85f, gasAimSlow = 0.06f;
	int gasDashBudget = 3;
	float vaporTollFrac = 0.2f, gasExpand = 260, gasTurb = 120, gasDrag = 1.3f, gasIdleLossRate = 2, grilleGasLoss = 0.35f;
	float recondRate = 4, recondFraction = 0.5f, gasLinkFactor = 3, condenseRegroup = 160, gasLinkDecay = 2.5f, dispersalGrace = 2;
	float chillDuration = 600, chillColdGrowth = 0.5f, chillHeatFade = 0.6f;
	float frostSluggish = 3, heatAgitation = 240;
	float exitRadius = 240, exitPull = 300, exitSwirl = 1.1f, exitIceGrip = 0.5f;
	float hydroBand = 80, hydrophilePull = 900, hydrophileFriction = 5, hydrophobeRepel = 1400, hydrophobeRestitution = 0.55f;
	float hydrophobeIceRestitution = 1.15f, hydrophobeIceKick = 260, hydrophileIceDrag = 1.8f, iceSlideDrag = 0;
	float glaceTir = 0.08f, glaceTirVitesse = 900;
	float hydroGasWeight = 0.35f, hydroGasReach = 2.5f, spongeDrag = 7, spongeAbsorbTime = 0.3f;
	float wallSplashDamp = 0.65f, wallSplashBand = 14, surfaceBite = 1.35f;
	float litersPerParticle = 0.005f, criticalVolumeLiters = 0.3f;
	float componentEvery = 5, linkRadiusFactor = 1.1f;

	// ── l'état piloté par le jeu ──
	bool freezeIntent = false, gasIntent = false;
	float chill = 0;
	int dashBudget = 0, dashBudgetMax = 3;
	bool premiereVapeurRendue = false;
	bool dispersed = false, belowCritical = false;
	int playerCount = 0, baseVolume = 0, enPretCount = 0;
	int swallowed = 0, spongeBites = 0, roseePerlee = 0;
	float vaporBank = 0, iceImpact = 0;
	float chauffeFrac = 0; // part du corps dans l'aura d'une chaudière (main.ts : bascule à 95 %)

	void configure(Vector2 mini, Vector2 maxi);
	void pose_niveau(PackedFloat32Array boites, PackedFloat32Array eponges);
	void pose_puits(PackedFloat32Array puits);
	void pose_chasses(PackedFloat32Array chasses);
	void disque(float cx, float cy, int nombre);
	void pas(float dt);
	void ejecte(Vector2 vise, float dt);
	void rassemble(float dt, Vector2 vers, bool avec_point);
	void transfo_vapeur();
	int dash(Vector2 vise);
	int lance_eclat(Vector2 vise);
	void vortex(Vector2 c, float dt, float vie);
	void aspiration_sortie(Vector2 c, float dt);

	void regle(String nom, float valeur);
	void set_gel(bool v) { freezeIntent = v; }
	void set_vapeur(bool v) { gasIntent = v; }
	int get_n() const { return n; }
	int get_nb_joueur() const { return playerCount; }
	Vector2 get_centre() const { return Vector2(st_cx, st_cy); }
	Vector2 get_vitesse_corps() const { return Vector2(st_vx, st_vy); }
	float get_rayon() const { return st_rms; }
	int get_dash() const { return dashBudget; }
	float get_chauffe() const { return chauffeFrac; }
	bool get_disperse() const { return dispersed; }
	float litres() const { return (playerCount + enPretCount) * litersPerParticle; }
	Dictionary etat() const;
	PackedFloat32Array tampon_rendu(float taille, float echelle_vitesse, int etat) const;
	int compte_etat(int etat) const;
	PackedFloat32Array boites_vides() const;
	PackedFloat32Array saturation_eponges() const;

protected:
	static void _bind_methods();

private:
	int n = 0;
	std::vector<float> posX, posY, prdX, prdY, velX, velY, lambda_, dpX, dpY, dvX, dvY, cooldown, frost, vapor, gasLink, souffle, contactTime;
	std::vector<float> contactNX, contactNY, contactVn;
	std::vector<int> kind, frozen, gaseous, welded, duCorps, labels, iceLabels, contactMat;
	float bminX = -1000, bminY = -1000, bmaxX = 1000, bmaxY = 1000;
	// la grille
	float gx0 = 0, gy0 = 0, gcell = 12;
	int gnx = 0, gny = 0;
	std::vector<int> tete, suivant;
	static constexpr int MAX_NEIGHBORS = 48;
	std::vector<int> nbStart, nbList;
	std::vector<float> pairDx, pairDy, pairW, pairC;
	float rho0 = 1, poly6 = 0, spikyGrad = 0;
	// le niveau
	std::vector<Boite> boxes, coldBoxes, heatBoxes, grilleBoxes, chemBoxes;
	std::vector<int> surchIdx;
	std::set<int> surchauffesVides;
	bool hasCold = false, hasHeat = false, hasGrille = false, hasSurchauffeur = false;
	std::vector<EpongeSim> sponges;
	std::vector<PuitsSim> puits;
	std::vector<ChasseSim> chasses;
	// la glace
	int iceComps = 0, iceLabelTtl = 0;
	bool iceDirty = true;
	std::vector<float> iceVxSum, iceVySum, iceNxSum, iceNySum, iceCxSum, iceCySum, icePxSum, icePySum, iceInertia, iceOmega;
	std::vector<float> icePushSumX, icePushSumY, icePushX, icePushY, icePushMax;
	std::vector<int> iceCnt, icePCnt, icePhobe, icePhile, iceWeld;
	// les reports
	float ejectCarry = 0, heatCarry = 0, gasIdleCarry = 0, grilleCarry = 0, recondCarry = 0, recondYield = 0;
	long long recondSeed = 1;
	int stepIndex = 0;
	float criticalTimer = 0;
	bool drainOn = false;
	float mouthX = 0, mouthY = 0;
	// les statistiques du corps
	float st_cx = 0, st_cy = 0, st_vx = 0, st_vy = 0, st_rms = 1;
	int st_count = 0;
	// le rassemblement (solver.ts, rass)
	bool r_actif = false, r_vu = false;
	float r_resteX = 0, r_resteY = 0, r_uX = 0, r_uY = 0;

	float w(float r2) const;
	int ajoute(float x, float y, int g);
	void retire(int i);
	void grilleConstruit(const std::vector<float> &X, const std::vector<float> &Y);
	int collecte(const std::vector<float> &X, const std::vector<float> &Y, float x, float y, float r, int self, int *out, int cap) const;
	void contact(float x, float y, const Boite &b, Contact &c) const;
	bool horsBoite(const Boite &b, float x, float y, float marge) const;
	bool dansBoite(const Boite &b, float x, float y) const;
	float heatExposureAt(float x, float y) const;
	int surchauffeurFrole(float x, float y) const;
	bool grilleAt(float x, float y) const;
	void resolveObstacles(float dt);
	void applyMaterialVelocities(float dt);
	void icePass(float dt);
	void applyGasDynamics(float dt);
	void processCold(float dt);
	void applyCondenseRegroup(float dt);
	void applyStrayRecall(float dt);
	void processGasCosts(float dt);
	void processRecondensation(float dt);
	void processSponges(float dt);
	void applyPuits(float dt);
	void applyChasses(float dt);
	void relabel();
	void finRassemble();
	float rayonCompact() const;
	float captureRadius() const;
	void updatePlayerStats();
	int labelComponents(std::vector<int> &lab, float rayon, bool glaceSeule, const std::vector<float> &X, const std::vector<float> &Y);
};

} // namespace godot
