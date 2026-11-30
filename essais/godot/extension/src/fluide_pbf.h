// LE SOLVEUR PBF EN C++ — le même que scripts/fluide.gd, ligne pour ligne.
//
// POURQUOI une extension native : en GDScript, 900 particules coûtaient
// 32 ms par pas (mesuré dans le conteneur, Godot 4.7) ; le jeu en demande
// 120 par seconde, soit près de 4 s de calcul par seconde de jeu. Le jeu web
// a buté sur le même mur et l'a franchi par WebAssembly (asm/noyaux.ts) :
// ici, c'est une GDExtension.
#pragma once

#include <godot_cpp/classes/ref_counted.hpp>
#include <godot_cpp/variant/packed_float32_array.hpp>
#include <godot_cpp/variant/packed_int32_array.hpp>
#include <godot_cpp/variant/vector2.hpp>
#include <vector>

namespace godot {

class FluidePBF : public RefCounted {
	GDCLASS(FluidePBF, RefCounted)

public:
	// Les réglages du jeu web (params.ts, DEFAULT_PARAMS).
	float h = 12.0f, espacement = 6.6f, epsilon_lambda = 1e-4f;
	float scorr_k = 0.05f, scorr_dq = 0.25f, xsph_c = 0.25f, max_dp = 0.1f;
	float vitesse_max = 3000.0f;
	int iterations = 3;
	float debit_jet = 32.0f, vitesse_jet = 1400.0f, entrain_jet = 0.16f;
	float localite_recul = 0.6f, delai_reabsorption = 1.2f;
	float rappel_rassemble = 700.0f, amorti_rassemble = 6.0f;
	float bande_hydro = 80.0f, attraction_hydrophile = 900.0f;
	float friction_hydrophile = 5.0f, repousse_hydrophobe = 1400.0f;

	void configure(Vector2 mini, Vector2 maxi);
	void pose_parois(PackedFloat32Array dist, PackedInt32Array mat, float x0, float y0, int lw, int lh, float pas);
	// les éponges, en rectangles (minX, minY, maxX, maxY à la suite) : elles
	// freinent l'eau (spongeDrag) — l'essai ne les fait pas boire
	void pose_eponges(PackedFloat32Array rects);
	void disque(float cx, float cy, int nombre);
	void pas(float dt);
	void ejecte(Vector2 vise, float dt);
	void rassemble(float dt);

	int get_n() const { return n; }
	int get_nb_joueur() const { return nb_joueur; }
	Vector2 get_centre() const { return centre; }
	Vector2 get_vitesse_corps() const { return vitesse_corps; }
	float litres() const { return nb_joueur * 0.005f; }
	// Les particules, empaquetées pour un MultiMesh 2D : 8 flottants de
	// transformation (l'ellipse étirée le long de la vitesse) et 4 de
	// données (vitesse, appartenance au corps).
	PackedFloat32Array tampon_rendu(float taille, float echelle_vitesse) const;

protected:
	static void _bind_methods();

private:
	int n = 0;
	std::vector<float> px, py, vx, vy, ax, ay, lam, dx, dy, delai;
	std::vector<int> genre;
	std::vector<int> voisins, nb_voisins, tete, suivant;
	static constexpr int MAX_VOISINS = 40;
	float gx0 = 0, gy0 = 0;
	int gw = 0, gh = 0;
	float rho0 = 1, k_poly6 = 0, k_spiky = 0, w_dq = 1;
	Vector2 mini, maxi;
	int nb_joueur = 0;
	Vector2 centre, vitesse_corps;
	float report_jet = 0;
	// les parois
	std::vector<float> sdf;
	std::vector<int> sdf_mat;
	float sx0 = 0, sy0 = 0, spas = 8;
	int slw = 0, slh = 0;
	bool chimie = false;
	std::vector<float> eponges;
	float frein_eponge = 7.0f;

	float w(float r2) const;
	void grille();
	float distance(float x, float y) const;
	Vector2 normale(float x, float y) const;
	int matiere(float x, float y) const;
	void ajoute(float x, float y, int g);
	void stats();
};

} // namespace godot
