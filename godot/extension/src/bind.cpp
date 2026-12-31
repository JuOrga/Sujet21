// LE PONT AVEC GODOT : une classe, Sujet21, qui lit un tableau de l'éditeur,
// joue la partie (partie.ts traduit) et rend de quoi la dessiner.
//
// Rien ici n'est une règle du jeu : si un nombre change une trajectoire, sa
// place est dans src/sim du dépôt, et il arrive par la traduction.
#include "niveau.hpp"
#include "geo.hpp"
#include <godot_cpp/classes/ref_counted.hpp>
#include <godot_cpp/classes/image.hpp>
#include <godot_cpp/core/class_db.hpp>
#include <godot_cpp/godot.hpp>
#include <godot_cpp/variant/utility_functions.hpp>

namespace gd = godot;
using js::I; using js::P; using js::Str; using js::Arr; using js::neuf;

static gd::String versGodot(const Str &s) { return s.s ? gd::String::utf8(s.s->c_str()) : gd::String(); }
static std::string deGodot(const gd::String &s) { gd::CharString c = s.utf8(); return std::string(c.get_data(), (size_t)c.length()); }

// les objets du jeu → dictionnaires Godot (les champs absents n'y sont pas)
struct VersGodot {
	gd::Dictionary d;
	static bool va(double x, gd::Variant &r) { if (js::estNul(x)) return false; r = x; return true; }
	static bool va(I x, gd::Variant &r) { r = (int64_t)x; return true; }
	static bool va(bool x, gd::Variant &r) { r = x; return true; }
	static bool va(const Str &x, gd::Variant &r) { if (js::estNul(x)) return false; r = versGodot(x); return true; }
	template <class T> static bool va(const P<Arr<T>> &a, gd::Variant &r) { if (!a) return false; gd::Array l; for (I i = 0; i < a->taille(); i++) { gd::Variant v; va((T)a->elem(i), v); l.push_back(v); } r = l; return true; }
	template <class T> static bool va(const P<T> &o, gd::Variant &r) { if (!o) return false; VersGodot e; o->visite(e); r = e.d; return true; }
	template <class C> void champ(const char *n, C &c) { gd::Variant v; if (va(c, v)) d[gd::String(n)] = v; }
};
template <class T> static gd::Variant enGodot(const T &x) { gd::Variant v; VersGodot::va(x, v); return v; }

static P<Arr<Str>> mots(const gd::PackedStringArray &a) { auto r = neuf<Arr<Str>>(); for (int i = 0; i < a.size(); i++) r->push(Str(deGodot(a[i]))); return r; }

class Sujet21 : public gd::RefCounted {
	GDCLASS(Sujet21, gd::RefCounted)
	P<jeu::O_LevelDef> niveau, joue;
	P<jeu::Partie> p;
	P<jeu::O_Commandes> cmd;
	std::vector<float> A, B, masque, tmp, plein_, rond_, rond2_; 
	std::vector<uint8_t> film; int filmL = 0, filmH = 0; double filmX = 0, filmY = 0; float filmReste = 0;
	static constexpr double FILM = 10, MARGE = 130; // une trace d'eau n'a pas besoin de mieux ; la marge couvre la coque

	/** En demi-flottants : une puce de téléphone ne sait pas lisser une texture
	 *  en flottants entiers, et partout ailleurs c'est moitié moins à envoyer. */
	static void demis(uint16_t *o, const float *f, size_t n) {
		for (size_t i = 0; i < n; i++) {
			uint32_t b; memcpy(&b, f + i, 4); uint32_t a = b & 0x7fffffffu, h = (a - 0x38000000u + 0x1000u) >> 13;
			h = a < 0x38800000u ? 0u : a > 0x477fe000u ? 0x7bffu : h; o[i] = (uint16_t)(h | ((b >> 16) & 0x8000u));
		}
	}
	static gd::Ref<gd::Image> image4(const std::vector<float> &v, int w, int h) {
		gd::PackedByteArray o; o.resize((int64_t)v.size() * 2); demis((uint16_t *)o.ptrw(), v.data(), v.size());
		return gd::Image::create_from_data(w, h, false, gd::Image::FORMAT_RGBAH, o);
	}
	static gd::Array contours(const geo::Chemins &cs) {
		gd::Array r;
		for (auto &c : cs) { gd::PackedVector2Array v; for (auto &q : c) v.push_back(gd::Vector2((float)q.x, (float)q.y)); r.push_back(v); }
		return r;
	}
	static geo::Chemins chemins(const gd::Array &a) {
		geo::Chemins r;
		for (int i = 0; i < a.size(); i++) { gd::PackedVector2Array v = a[i]; geo::Chemin c; for (int k = 0; k < v.size(); k++) c.push_back(geo::Pt(v[k].x, v[k].y)); if (c.size() > 2) r.push_back(c); }
		return r;
	}

protected:
	static void _bind_methods();

public:
	/** Lit le JSON d'un tableau : { ok, rejets, niveau, joue } ; `joue` est le
	 *  même une fois ses structures montées en parois. */
	gd::Dictionary charge(const gd::String &texte) {
		niveau::Rejets rejets; gd::Dictionary r;
		auto l = niveau::lit(deGodot(texte), rejets);
		gd::PackedStringArray rj; for (auto &x : rejets) rj.push_back(gd::String::utf8(x.c_str()));
		r["rejets"] = rj; r["ok"] = (bool)l;
		if (!l) return r;
		niveau = l; joue = jeu::niveauExpanse(l); p = nullptr;
		r["niveau"] = enGodot(joue);
		return r;
	}
	bool demarre(const gd::PackedStringArray &cartes, const gd::PackedStringArray &gestes, const gd::PackedStringArray &equipe, double essence, bool gelPartout) {
		if (!niveau) return false;
		p = neuf<jeu::Partie>(niveau, jeu::reglages3D(jeu::DEFAULT_PARAMS), mots(cartes), mots(gestes), mots(equipe), essence, gelPartout);
		cmd = neuf<jeu::O_Commandes>();
		auto b = p->sim->bounds;
		filmX = b->minX - MARGE; filmY = b->minY - MARGE; filmL = std::max(4, (int)std::ceil((b->maxX - b->minX + 2 * MARGE) / FILM)); filmH = std::max(4, (int)std::ceil((b->maxY - b->minY + 2 * MARGE) / FILM));
		film.assign((size_t)filmL * filmH * 3, 0);
		return true;
	}
	void tient(const gd::PackedStringArray &gestes, const gd::PackedStringArray &equipe) { if (p) { p->gestesTenus = mots(gestes); p->equipe = mots(equipe); } }
	void retient(bool r) { if (p) p->lache = !r; }
	void conclut() { if (p) p->conclure = true; }
	void refroidit(double s) { if (p) p->runTime = s; }
	double verse(double l) { return p ? p->verse(l) : 0; }
	void image(double dt, const gd::Dictionary &c) {
		if (!p) return;
		cmd->viseX = c.get("viseX", 0.0); cmd->viseY = c.get("viseY", 0.0); cmd->appuie = c.get("appuie", false); cmd->annule = c.get("annule", false); cmd->centre = c.get("centre", false);
		cmd->demande = Str(deGodot(c.get("demande", ""))); cmd->glaceTenue = c.get("glaceTenue", false);
		cmd->secondAppuis = c.get("secondAppuis", 0.0); cmd->secondBas = c.get("secondBas", false); cmd->secondX = c.get("secondX", 0.0); cmd->secondY = c.get("secondY", 0.0);
		p->image(dt, cmd);
	}
	bool corps_sous(double x, double y) { return p && p->corpsSous(x, y); }

	gd::Dictionary etat() {
		gd::Dictionary r; if (!p) return r;
		auto s = p->sim; double lpp = p->params->litersPerParticle;
		r["x"] = s->stats->centroidX; r["y"] = s->stats->centroidY; r["vx"] = s->stats->velX; r["vy"] = s->stats->velY; r["rayon"] = s->stats->rmsRadius;
		r["n"] = (int64_t)s->count; r["corps"] = (int64_t)s->playerCount; r["litres"] = s->liters(); r["base"] = s->baseVolume * lpp;
		r["avale"] = (double)s->swallowed * lpp; r["dashs"] = s->dashBudget; r["dashsMax"] = s->dashBudgetMax;
		r["etat"] = versGodot(p->etat()); r["zone"] = versGodot(p->zoneActive); r["temps"] = p->temps; r["ralenti"] = p->ralenti;
		r["gagne"] = p->gagne; r["perdu"] = p->perdu; r["derniere"] = p->lastCall; r["fini"] = p->spent; r["assez"] = p->aspireAssez;
		r["surplus"] = p->surplus; r["prime"] = p->prime; r["condensat"] = p->condensatCl; r["froid"] = s->froidFrac; r["chauffe"] = s->chauffeFrac;
		r["seuil"] = p->params->criticalVolumeLiters; r["disperse"] = s->dispersed;
		r["gelX"] = s->gelCentreX; r["gelY"] = s->gelCentreY; r["gelAngle"] = s->gelAngle; r["choc"] = s->iceImpact;
		r["bouchees"] = (int64_t)s->spongeBites; r["gouttes"] = (int64_t)s->coupelleBues;
		r["menace"] = jeu::menaceVide(p->vide); r["prise"] = p->vide->prise; r["oeil"] = gd::Vector2((float)p->vide->oeilX, (float)p->vide->oeilY);
		r["geste"] = p->gesteCourant ? versGodot(p->gesteCourant->id) : gd::String(); r["gesteNom"] = p->gesteCourant ? versGodot(p->gesteCourant->nom) : gd::String(); r["gesteStick"] = p->gesteCourant ? versGodot(p->gesteCourant->stick) : gd::String();
		r["refus"] = p->secondRefus > p->horloge; r["impulsion"] = p->impulsionEnAttente;
		r["portes"] = enGodot(p->portesAvance); r["chasses"] = enGodot(p->chassesActives); r["pastilles"] = enGodot(p->pastillesPrises); r["eclats"] = enGodot(p->eclatsPris);
		gd::Array cib; if (p->level->cibles) for (I i = 0; i < p->level->cibles->taille(); i++) cib.push_back(p->cibleAllumee((double)i)); r["cibles"] = cib;
		gd::Array vues; for (auto &v : p->vues->v) { gd::PackedVector3Array t; for (auto &q : v->points->v) t.push_back(gd::Vector3((float)q->x, (float)q->y, q->plasma ? 2.f : q->eau ? 1.f : 0.f)); vues.push_back(t); } r["lasers"] = vues;
		gd::Array cp; for (auto &c : s->coupelles->v) cp.push_back(c->capacite > 0 ? std::min(1.0, c->bu / c->capacite) : 0.0); r["coupelles"] = cp;
		gd::Array rl; if (p->level->rails) for (I i = 0; i < p->level->rails->taille(); i++) rl.push_back(p->railsEngages->has((double)i)); r["rails"] = rl;
		auto g = p->gestes;
		r["abri"] = versGodot(g->abrite());
		if (g->partPosee()) r["part"] = enGodot(g->partLaissee());
		r["crampon"] = g->cramponPris();
		if (auto m = g->miroir()) r["miroir"] = enGodot(m);
		if (g->bras && g->bras->actif) r["bras"] = enGodot(g->bras);
		if (g->courants && g->courants->taille()) r["courants"] = enGodot(g->courants);
		if (g->blocs && g->blocs->taille()) { geo::Chemins c; for (auto &b : g->blocs->v) c.push_back(geo::contour(b)); r["blocs"] = contours(c); }
		return r;
	}
	/** Ce qui reste debout des éponges : { cedees, contours }. Une case bue
	 *  jusqu'au bout ne barre plus rien : elle disparaît du contour. */
	gd::Dictionary eponges(bool dessine) {
		gd::Dictionary r; I ced = 0; geo::Chemins c; if (!p) return r;
		for (auto &s : p->sim->sponges->v) {
			I co = (I)s->def->cols, n = s->saturation->taille(), av = ced; double e = s->def->cellSize, x = s->def->minX, y = s->def->minY;
			for (I k = 0; k < n; k++) if (s->isSolid((double)k)) ced++;
			if (!dessine) continue;
			if (ced == av) continue; if (ced - av == n) { c.push_back(geo::rectangle(x, y, x + co * e, y + (n / co) * e)); continue; }
			for (I l = 0; l < n / co; l++) for (I k = 0; k < co; k++) { I d = k; while (k < co && s->isSolid((double)(l * co + k))) k++; if (k > d) c.push_back(geo::rectangle(x + d * e, y + l * e, x + k * e, y + (l + 1) * e)); }
		}
		r["cedees"] = (int64_t)ced; if (dessine) r["contours"] = contours(geo::union_(c)); return r;
	}
	/** Les surchauffeurs déjà vidés de leur dash. */
	gd::PackedInt32Array surchauffes() { gd::PackedInt32Array r; if (p) for (I i = 0; i < p->level->boxes->taille(); i++) if (p->sim->surchauffesVides->has((double)i)) r.push_back((int32_t)i); return r; }

	/** LES CHAMPS de la matière, sur une fenêtre du monde : c'est ce que les
	 *  shaders lisent pour en faire un volume.
	 *  0 : eau, glace, vapeur, étendue (l'eau et la glace floutées large)
	 *  1 : vitesse x, vitesse y, givre ou ébullition, ionisation */
	gd::Array champs(double x0, double y0, double cell, int w, int h, double dt) {
		gd::Array r; if (!p || w < 2 || h < 2) return r;
		size_t n = (size_t)w * h; A.assign(n * 4, 0.f); B.assign(n * 4, 0.f); masque.assign(n, 0.f);
		auto s = p->sim; const float *X = s->posX->d.data(), *Y = s->posY->d.data(), *VX = s->velX->d.data(), *VY = s->velY->d.data();
		// un noyau plus fin que deux cases ne se verrait que par éclipses
		const double RF = std::max(17.0, cell * 2.2), RG = std::max(62.0, cell * 3);
		const double plein = M_PI / 3 / (6.6 * 6.6); // densité au cœur, par u² de rayon
		for (I i = 0; i < s->count; i++) {
			bool gaz = s->gaseous->d[i], ice = s->frozen->d[i]; double R = gaz ? RG : RF, k = 1 / (plein * R * R), ir2 = 1 / (R * R);
			if (gaz) k *= 6.0; // le nuage est bien plus lâche que l'eau
			double px = (X[i] - x0) / cell - 0.5, py = (Y[i] - y0) / cell - 0.5, rc = R / cell;
			int a0 = std::max(0, (int)std::ceil(px - rc)), a1 = std::min(w - 1, (int)std::floor(px + rc)), b0 = std::max(0, (int)std::ceil(py - rc)), b1 = std::min(h - 1, (int)std::floor(py + rc));
			float vx = VX[i], vy = VY[i], gv = gaz ? 0.f : ice ? 1.f : std::max(s->frost->d[i], -s->vapor->d[i]), io = s->ionise->d[i];
			if (!gaz && !ice && s->vapor->d[i] > 0) gv = -s->vapor->d[i];
			for (int b = b0; b <= b1; b++) {
				double dy = (b - py) * cell, dy2 = dy * dy; float *pa = &A[((size_t)b * w + a0) * 4], *pb = &B[((size_t)b * w + a0) * 4];
				for (int a = a0; a <= a1; a++, pa += 4, pb += 4) {
					double dx = (a - px) * cell, q = 1 - (dx * dx + dy2) * ir2; if (q <= 0) continue;
					float g = (float)(q * q * k); pa[gaz ? 2 : ice ? 1 : 0] += g; pa[3] += g; pb[0] += g * vx; pb[1] += g * vy; pb[2] += g * gv; pb[3] += g * io;
				}
			}
		}
		for (size_t i = 0; i < n; i++) {
			float g = A[i * 4 + 3]; if (g > 1e-6f) { float k = 1 / g; B[i * 4] *= k; B[i * 4 + 1] *= k; B[i * 4 + 2] *= k; B[i * 4 + 3] *= k; }
			masque[i] = std::min(1.f, (A[i * 4] + A[i * 4 + 1]) * 1.6f);
		}
		int rb = std::max(1, (int)std::lround(26 / cell)); for (int t = 0; t < 2; t++) flou(masque, w, h, rb);
		for (size_t i = 0; i < n; i++) A[i * 4 + 3] = masque[i];
		r.push_back(image4(A, w, h)); r.push_back(image4(B, w, h)); epaisseur(r, x0, y0, cell, w, h);
		traces((float)dt);
		return r;
	}
	/** L'ÉPAISSEUR : quel volume tient sur cette silhouette ? Celui d'une
	 *  membrane gonflée dessus, −Δu = 1 et u = 0 au bord. Sur un disque,
	 *  4u = R² − r² : la racine est une boule, exactement. Sur un filament,
	 *  un boudin ; sur un C, un tore ouvert, et le passage de l'un à l'autre ne
	 *  se voit pas. Une grille lâche suffit, u est lisse.
	 *  Ajoute à `r` : l'image (4u, en m²), son cadre (coin et taille, en
	 *  unités) et la plus grande demi-hauteur, en mètres. */
	void epaisseur(gd::Array &r, double x0, double y0, double cell, int w, int h) {
		const int k = std::max(1, (int)std::lround(8 / cell)); const double c = cell * k;
		// calée sur le monde, sinon le relief frémit quand la caméra glisse
		auto cale = [&](double v) { int m = (int)std::lround(v / cell) % k; return m < 0 ? m + k : m; };
		const int ox = cale(x0), oy = cale(y0), W = (w + ox + k - 1) / k + 2, H = (h + oy + k - 1) / k + 2; size_t n = (size_t)W * H;
		plein_.assign(n, 0.f); rond2_.resize(n); const float un = 1.f / (k * k);
		for (int b = 0; b < h; b++) for (int a = 0; a < w; a++) {
			const float *q = &A[((size_t)b * w + a) * 4]; float d = q[0] + q[1]; if (d < 0.08f) continue;
			d = std::min(1.f, (d - 0.08f) / 0.22f); plein_[(size_t)((b + oy) / k + 1) * W + (a + ox) / k + 1] += d * un;
		}
		if (rond_.size() != n) rond_.assign(n, 0.f);
		std::vector<int> dedans; for (int b = 1; b < H - 1; b++) for (int a = 1; a < W - 1; a++) { int i = b * W + a; if (plein_[i] > 0.02f) dedans.push_back(i); }
		for (size_t i = 0; i < n; i++) if (plein_[i] <= 0.02f) rond_[i] = 0; // le reste repart de l'image d'avant
		const float om = 1.82f;
		for (int t = 0; t < 44; t++) for (int i : dedans) {
			float v = 1 - plein_[i], u = (rond_[i - 1] + rond_[i + 1] + rond_[i - W] + rond_[i + W] + plein_[i]) / (4 + 24 * v * v); rond_[i] += om * (u - rond_[i]);
		}
		float haut = 0; gd::PackedByteArray o; o.resize((int64_t)n * 2); float *f = rond2_.data(); const float m2 = (float)(4 * c * c * 1e-4);
		for (size_t i = 0; i < n; i++) { f[i] = std::max(0.f, rond_[i]) * m2; haut = std::max(haut, f[i]); }
		demis((uint16_t *)o.ptrw(), f, n);
		r.push_back(gd::Image::create_from_data(W, H, false, gd::Image::FORMAT_RH, o));
		r.push_back(gd::Rect2((float)(x0 - (ox + k) * cell), (float)(y0 - (oy + k) * cell), (float)(W * c), (float)(H * c))); r.push_back(std::sqrt(haut));
	}
	/** Ce que le corps a laissé : R l'eau au sol, G le givre, B l'eau bue par
	 *  les éponges (la salle et sa marge). */
	gd::Ref<gd::Image> trace_au_sol() {
		if (!filmL) return gd::Ref<gd::Image>();
		gd::PackedByteArray o; o.resize((int64_t)film.size()); memcpy(o.ptrw(), film.data(), film.size());
		return gd::Image::create_from_data(filmL, filmH, false, gd::Image::FORMAT_RGB8, o);
	}
	/** Les particules, pour les effets : x, y, sorte (0 eau, 1 glace, 2 vapeur). */
	gd::PackedVector3Array particules(int pas) {
		gd::PackedVector3Array r; if (!p) return r; auto s = p->sim;
		for (I i = 0; i < s->count; i += std::max(1, pas)) r.push_back(gd::Vector3(s->posX->d[i], s->posY->d[i], s->gaseous->d[i] ? 2.f : s->frozen->d[i] ? 1.f : 0.f));
		return r;
	}

	// ---- la géométrie --------------------------------------------------------
	/** Fond les boîtes d'une matière (et d'un habillage) en contours. */
	gd::Array contours_de(int matiere, int habillage, bool caches) {
		geo::Chemins c; if (!joue) return gd::Array(); auto bs = caches ? joue->caches : joue->boxes;
		if (bs) for (auto &b : bs->v) if ((int)b->material == matiere && (habillage < 0 || (js::estNul(b->skin) ? 0 : (int)b->skin) == habillage)) c.push_back(geo::contour(b));
		return contours(geo::union_(c));
	}
	gd::PackedVector2Array contour_boite(int i) {
		gd::PackedVector2Array v; if (!joue || i < 0 || i >= joue->boxes->taille()) return v;
		for (auto &q : geo::contour(joue->boxes->elem(i))) v.push_back(gd::Vector2((float)q.x, (float)q.y)); return v;
	}
	gd::Array contours_porte(int i, double s) {
		if (!joue || !joue->portes || i < 0 || i >= joue->portes->taille()) return gd::Array();
		auto q = jeu::portePolygone(joue->portes->elem(i), s); geo::Chemin c; for (auto &k : q->contour->v) c.push_back(geo::Pt(k->x, k->y));
		return c.size() > 2 ? contours({ c }) : gd::Array();
	}
	gd::Array fond(const gd::Array &a) { return contours(geo::union_(chemins(a))); }
	gd::Array soustrait(const gd::Array &a, const gd::Array &b) { return contours(geo::propre(Clipper2Lib::Difference(chemins(a), chemins(b), Clipper2Lib::FillRule::NonZero, 3))); }
	gd::Array gonfle(const gd::Array &a, double d) { return contours(geo::propre(Clipper2Lib::InflatePaths(chemins(a), d, Clipper2Lib::JoinType::Round, Clipper2Lib::EndType::Polygon, 2.0, 3, 0.4))); }
	/** profil : (retrait, hauteur)…, du bas vers le haut, en unités du jeu. */
	gd::Array maille(const gd::Array &a, const gd::PackedVector2Array &profil, bool dessus, bool dessous) {
		geo::Maille m; std::vector<std::pair<double, double>> pr; for (int i = 0; i < profil.size(); i++) pr.push_back({ profil[i].x, profil[i].y });
		geo::monte(m, chemins(a), pr, dessus, dessous);
		gd::Array r; if (m.idx.empty()) return r; r.resize(13); // Mesh.ARRAY_MAX
		int n = (int)m.pos.size() / 3; gd::PackedVector3Array v, no; gd::PackedVector2Array u, u2; gd::PackedInt32Array ix; gd::PackedFloat32Array ta;
		v.resize(n); no.resize(n); u.resize(n); u2.resize(n); ix.resize((int64_t)m.idx.size()); ta.resize(n * 4);
		memcpy((void *)v.ptrw(), m.pos.data(), m.pos.size() * 4); memcpy((void *)no.ptrw(), m.nor.data(), m.nor.size() * 4); memcpy((void *)u.ptrw(), m.uv.data(), m.uv.size() * 4); memcpy((void *)u2.ptrw(), m.uv2.data(), m.uv2.size() * 4); memcpy((void *)ix.ptrw(), m.idx.data(), m.idx.size() * 4);
		float *t = ta.ptrw();
		for (int i = 0; i < n; i++) { // la tangente suit le contour sur les faces, l'axe x sur les dessus
			float nx = m.nor[i * 3], nz = m.nor[i * 3 + 2], l = std::hypot(nx, nz);
			if (l < 0.3f) { t[i * 4] = 1; t[i * 4 + 1] = 0; t[i * 4 + 2] = 0; } else { t[i * 4] = nz / l; t[i * 4 + 1] = 0; t[i * 4 + 2] = -nx / l; }
			t[i * 4 + 3] = 1;
		}
		r[0] = v; r[1] = no; r[2] = ta; r[4] = u; r[5] = u2; r[12] = ix;
		return r;
	}
	/** Distance signée à deux jeux de contours, en mètres : R et G. */
	gd::Ref<gd::Image> distances(const gd::Array &a, const gd::Array &b, double x0, double y0, double cell, int w, int h, double bande) {
		auto d = geo::distance(chemins(a), x0, y0, cell, w, h, bande), e = geo::distance(chemins(b), x0, y0, cell, w, h, bande);
		gd::PackedByteArray o; o.resize((int64_t)d.size() * 8); float *q = (float *)o.ptrw(); for (size_t i = 0; i < d.size(); i++) { q[2 * i] = d[i] * 0.01f; q[2 * i + 1] = e[i] * 0.01f; }
		auto im = gd::Image::create_from_data(w, h, false, gd::Image::FORMAT_RGF, o); im->convert(gd::Image::FORMAT_RGH); return im;
	}

	// ---- le catalogue --------------------------------------------------------
	gd::Array cartes() { return enGodot(jeu::CATALOGUE); }
	gd::Array gestes() { return enGodot(jeu::GESTES); }
	gd::Array ajouts() { return enGodot(jeu::AJOUTS); }
	gd::Dictionary reglages() { return p ? enGodot(p->params) : enGodot(jeu::reglages3D(jeu::DEFAULT_PARAMS)); }

private:
	static void flou(std::vector<float> &m, int w, int h, int r) {
		std::vector<float> t(m.size()); float k = 1.f / (2 * r + 1);
		for (int j = 0; j < h; j++) { float s = 0; float *a = &m[(size_t)j * w], *b = &t[(size_t)j * w]; for (int i = -r; i <= r; i++) s += a[std::max(0, std::min(w - 1, i))]; for (int i = 0; i < w; i++) { b[i] = s * k; s += a[std::min(w - 1, i + r + 1)] - a[std::max(0, i - r)]; } }
		std::vector<float> s((size_t)w, 0.f);
		for (int j = -r; j <= r; j++) { const float *a = &t[(size_t)std::max(0, std::min(h - 1, j)) * w]; for (int i = 0; i < w; i++) s[i] += a[i]; }
		for (int j = 0; j < h; j++) { float *b = &m[(size_t)j * w]; const float *q = &t[(size_t)std::min(h - 1, j + r + 1) * w], *z = &t[(size_t)std::max(0, j - r) * w]; for (int i = 0; i < w; i++) { b[i] = s[i] * k; s[i] += q[i] - z[i]; } }
	}
	void traces(float dt) {
		if (film.empty() || dt <= 0) return;
		filmReste += dt * 28; int k = (int)filmReste; filmReste -= k; // une trace pleine sèche en neuf secondes
		if (k > 0) for (size_t i = 0; i < film.size(); i += 3) { film[i] = film[i] > k ? film[i] - k : 0; film[i + 1] = film[i + 1] > k ? film[i + 1] - k : 0; }
		auto s = p->sim;
		for (I i = 0; i < s->count; i++) {
			if (s->gaseous->d[i]) continue;
			int a = (int)((s->posX->d[i] - filmX) / FILM), b = (int)((s->posY->d[i] - filmY) / FILM); if (a < 0 || b < 0 || a >= filmL || b >= filmH) continue;
			uint8_t &c = film[((size_t)b * filmL + a) * 3 + (s->frozen->d[i] ? 1 : 0)]; c = (uint8_t)std::min(255, c + 90);
		}
		for (auto &e : s->sponges->v) { // les cases gorgées, une fois sur deux cases du film suffit : elles sont plus larges que lui
			double cs = e->def->cellSize; I co = (I)e->def->cols, n = e->saturation->taille();
			for (I k = 0; k < n; k++) { float q = e->saturation->d[(size_t)k]; if (q <= 0) continue; uint8_t v = (uint8_t)std::min(255.0, 255.0 * q / std::max(1e-6, e->def->capacityPerCell));
				int a0 = (int)((e->def->minX + (k % co) * cs - filmX) / FILM), a1 = (int)((e->def->minX + (k % co + 1) * cs - filmX) / FILM), b0 = (int)((e->def->minY + (k / co) * cs - filmY) / FILM), b1 = (int)((e->def->minY + (k / co + 1) * cs - filmY) / FILM);
				for (int b = std::max(0, b0); b <= std::min(filmH - 1, b1); b++) for (int a = std::max(0, a0); a <= std::min(filmL - 1, a1); a++) film[((size_t)b * filmL + a) * 3 + 2] = v; }
		}
	}
};

void Sujet21::_bind_methods() {
	using namespace godot;
#define M(n, ...) ClassDB::bind_method(D_METHOD(#n, ##__VA_ARGS__), &Sujet21::n)
	M(charge, "texte"); M(demarre, "cartes", "gestes", "equipe", "essence", "gel_partout"); M(tient, "gestes", "equipe"); M(retient, "oui"); M(conclut); M(refroidit, "secondes"); M(verse, "litres");
	M(image, "dt", "commandes"); M(corps_sous, "x", "y"); M(etat); M(eponges, "dessine"); M(surchauffes); M(champs, "x0", "y0", "cellule", "l", "h", "dt"); M(trace_au_sol); M(particules, "pas");
	M(contours_de, "matiere", "habillage", "caches"); M(contour_boite, "i"); M(contours_porte, "i", "avance"); M(fond, "contours"); M(soustrait, "a", "b"); M(gonfle, "a", "d"); M(maille, "contours", "profil", "dessus", "dessous"); M(distances, "a", "b", "x0", "y0", "cellule", "l", "h", "bande");
	M(cartes); M(gestes); M(ajouts); M(reglages);
#undef M
}

extern "C" GDExtensionBool GDE_EXPORT sujet21_init(GDExtensionInterfaceGetProcAddress g, GDExtensionClassLibraryPtr l, GDExtensionInitialization *i) {
	godot::GDExtensionBinding::InitObject o(g, l, i);
	o.register_initializer([](godot::ModuleInitializationLevel n) { if (n == godot::MODULE_INITIALIZATION_LEVEL_SCENE) GDREGISTER_CLASS(Sujet21); });
	o.register_terminator([](godot::ModuleInitializationLevel) {});
	o.set_minimum_library_initialization_level(godot::MODULE_INITIALIZATION_LEVEL_SCENE);
	return o.init();
}
