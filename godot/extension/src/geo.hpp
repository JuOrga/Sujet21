// LA GÉOMÉTRIE DES PAROIS : des boîtes du tableau aux volumes de la 3D.
//
// Une cloison tracée au pinceau est faite de dizaines de boîtes qui se
// recouvrent. Montées telles quelles, chacune montrerait ses arêtes au milieu
// du mur. On les FOND donc d'abord en un seul contour (Clipper2), puis on
// monte ce contour : un pied, une face, un chanfrein, un dessus.
#pragma once
#include "genere.hpp"
#include "../tiers/clipper2/clipper.h"
#include "../tiers/earcut.hpp"
#include <array>
#include <functional>

namespace geo {
using namespace js;
using namespace jeu;
typedef Clipper2Lib::PathsD Chemins;
typedef Clipper2Lib::PathD Chemin;
typedef Clipper2Lib::PointD Pt;

inline Chemin contour(const P<O_ObstacleBox> &b, double pas = 64) {
	Chemin c;
	auto o = formeOutline(b, pas);
	for (I i = 0; i < o->taille(); i++) { auto p = o->elem(i); c.push_back(Pt(p->x, p->y)); }
	if (Clipper2Lib::Area(c) < 0) std::reverse(c.begin(), c.end());
	return c;
}
inline Chemin rectangle(double ax, double ay, double bx, double by) { return { Pt(ax, ay), Pt(bx, ay), Pt(bx, by), Pt(ax, by) }; }
inline Chemins propre(const Chemins &c, double eps = 0.35) {
	Chemins r;
	for (auto &p : Clipper2Lib::SimplifyPaths(c, eps)) if (p.size() > 2 && std::fabs(Clipper2Lib::Area(p)) > 4) r.push_back(p);
	return r;
}
// Un jeu d'un demi-point referme les fentes qu'aucun œil ne verrait dans
// l'éditeur (deux boîtes posées bord à bord à 0,2 u près) mais que l'éclairage
// de la 3D montrerait comme des rayures.
inline Chemins union_(const Chemins &c) {
	using namespace Clipper2Lib;
	Chemins g = InflatePaths(Union(c, FillRule::NonZero, 3), 0.6, JoinType::Miter, EndType::Polygon, 2.0, 3);
	g = InflatePaths(Union(g, FillRule::NonZero, 3), -0.6, JoinType::Miter, EndType::Polygon, 2.0, 3);
	return propre(Union(g, FillRule::NonZero, 3));
}

struct Maille {
	std::vector<float> pos, nor, uv, uv2; // uv : le long du contour, la hauteur ; uv2.x : 0 face, 1 chanfrein, 2 dessus, 3 pied ; uv2.y : la largeur du pan
	std::vector<int32_t> idx;
	int sommet(double x, double y, double z, double nx, double ny, double nz, double u, double v, double g, double h) {
		int i = (int)(pos.size() / 3);
		// le plan du jeu (x, y vers le haut) devient le plancher de la 3D (x, -z), cent unités par mètre
		pos.insert(pos.end(), { (float)(x * 0.01), (float)(z * 0.01), (float)(-y * 0.01) });
		nor.insert(nor.end(), { (float)nx, (float)nz, (float)-ny });
		uv.insert(uv.end(), { (float)u, (float)v }); uv2.insert(uv2.end(), { (float)g, (float)h });
		return i;
	}
	void quad(int a, int b, int c, int d) { idx.insert(idx.end(), { a, c, b, a, d, c }); }
};

// les normales de coin : franches aux arêtes, fondues sur les courbes
struct Anneau { std::vector<Pt> p; std::vector<Pt> nAvant, nApres, onglet; std::vector<double> s; double tour = 0; };
inline Anneau anneau(const Chemin &c, double lisse = 0.86) {
	Anneau a; size_t n = c.size(); a.p.assign(c.begin(), c.end());
	std::vector<Pt> ne(n);
	double s = 0;
	for (size_t i = 0; i < n; i++) {
		Pt p = c[i], q = c[(i + 1) % n]; double dx = q.x - p.x, dy = q.y - p.y, l = std::hypot(dx, dy); if (l < 1e-9) l = 1;
		ne[i] = Pt(dy / l, -dx / l); // le plein est à gauche (sens trigonométrique) : la normale sort à droite
		a.s.push_back(s); s += l;
	}
	a.tour = s; a.s.push_back(s);
	for (size_t i = 0; i < n; i++) {
		Pt av = ne[(i + n - 1) % n], ap = ne[i]; double d = av.x * ap.x + av.y * ap.y;
		Pt m(av.x + ap.x, av.y + ap.y); double l = std::hypot(m.x, m.y);
		if (l < 1e-6) { a.onglet.push_back(ap); a.nAvant.push_back(av); a.nApres.push_back(ap); continue; }
		m = Pt(m.x / l, m.y / l); double k = std::min(1.9, 1 / std::max(0.2, m.x * ap.x + m.y * ap.y));
		a.onglet.push_back(Pt(m.x * k, m.y * k));
		if (d > lisse) { a.nAvant.push_back(m); a.nApres.push_back(m); } else { a.nAvant.push_back(av); a.nApres.push_back(ap); }
	}
	return a;
}
/** Monte des contours : `profil` donne les couples (retrait vers l'intérieur,
 *  hauteur) du bas vers le haut ; le dernier porte le dessus. */
inline void monte(Maille &m, const Chemins &cs, const std::vector<std::pair<double, double>> &profil, bool dessus = true, bool dessous = false) {
	for (auto &c : cs) {
		Anneau a = anneau(c); size_t n = c.size();
		auto en = [&](size_t i, double r) { return Pt(a.p[i].x - a.onglet[i].x * r, a.p[i].y - a.onglet[i].y * r); };
		for (size_t k = 0; k + 1 < profil.size(); k++) {
			auto [r0, z0] = profil[k]; auto [r1, z1] = profil[k + 1];
			double dr = r1 - r0, dz = z1 - z0, l = std::hypot(dr, dz); if (l < 1e-9) continue;
			double nh = dz / l, nv = dr / l; double genre = nv > 0.05 && nv < 0.98 ? 1 : (nv >= 0.98 ? 2 : (k == 0 && profil.size() > 3 ? 3 : 0));
			if (nv < -0.05) genre = 1;
			for (size_t i = 0; i < n; i++) {
				size_t j = (i + 1) % n; Pt A = en(i, r0), B = en(j, r0), C = en(j, r1), D = en(i, r1); Pt na = a.nApres[i], nb = a.nAvant[j];
				double w = a.s[i + 1] - a.s[i];
				int s0 = m.sommet(A.x, A.y, z0, na.x * nh, na.y * nh, nv, a.s[i], z0, genre, w), s1 = m.sommet(B.x, B.y, z0, nb.x * nh, nb.y * nh, nv, a.s[i + 1], z0, genre, w);
				int s2 = m.sommet(C.x, C.y, z1, nb.x * nh, nb.y * nh, nv, a.s[i + 1], z1, genre, w), s3 = m.sommet(D.x, D.y, z1, na.x * nh, na.y * nh, nv, a.s[i], z1, genre, w);
				m.quad(s0, s1, s2, s3);
			}
		}
	}
	// le dessus : chaque contour plein avec ses trous
	// (rentré par Clipper et non par les onglets : un arrondi plus serré que le
	// chanfrein s'y retournerait, et le bouchon déborderait sur toute la salle)
	const Chemins &source = cs;
	auto couvre = [&](double r, double z, double sens) {
		Chemins cs = std::fabs(r) < 0.05 ? source : Clipper2Lib::InflatePaths(source, -r, Clipper2Lib::JoinType::Miter, Clipper2Lib::EndType::Polygon, 2.0, 3);
		std::vector<size_t> pleins, trous;
		for (size_t i = 0; i < cs.size(); i++) (Clipper2Lib::Area(cs[i]) > 0 ? pleins : trous).push_back(i);
		std::vector<int> pere(cs.size(), -1);
		for (size_t t : trous) { double best = 1e300; for (size_t p : pleins) if (Clipper2Lib::PointInPolygon(cs[t][0], cs[p]) != Clipper2Lib::PointInPolygonResult::IsOutside) { double A = Clipper2Lib::Area(cs[p]); if (A < best) { best = A; pere[t] = (int)p; } } }
		for (size_t p : pleins) {
			std::vector<std::vector<std::array<double, 2>>> poly; std::vector<int> base;
			auto ajoute = [&](size_t i) {
				std::vector<std::array<double, 2>> v;
				for (size_t k = 0; k < cs[i].size(); k++) { double x = cs[i][k].x, y = cs[i][k].y; v.push_back({ x, y }); base.push_back(m.sommet(x, y, z, 0, 0, sens, x, y, 2, 0)); }
				poly.push_back(v);
			};
			ajoute(p); for (size_t t : trous) if (pere[t] == (int)p) ajoute(t);
			auto tri = mapbox::earcut<uint32_t>(poly);
			for (size_t k = 0; k + 2 < tri.size(); k += 3) {
				int A = base[tri[k]], B = base[tri[k + 1]], C = base[tri[k + 2]];
				float *q = m.pos.data(); double cr = (q[B * 3] - q[A * 3]) * (q[C * 3 + 2] - q[A * 3 + 2]) - (q[B * 3 + 2] - q[A * 3 + 2]) * (q[C * 3] - q[A * 3]);
				if ((cr > 0) != (sens > 0)) std::swap(B, C);
				m.idx.insert(m.idx.end(), { A, B, C });
			}
		}
	};
	if (dessus) couvre(profil.back().first, profil.back().second, 1);
	if (dessous) couvre(profil.front().first, profil.front().second, -1);
}

// LA DISTANCE AU CONTOUR, signée (négative dans le plein) : le plancher s'en
// sert pour noircir le pied des murs, le dessus des murs pour ses joints.
inline std::vector<float> distance(const Chemins &cs, double x0, double y0, double cell, int w, int h, double bande) {
	std::vector<float> d((size_t)w * h, (float)bande);
	std::vector<uint8_t> dans((size_t)w * h, 0);
	for (int j = 0; j < h; j++) { // dedans ou dehors, ligne par ligne
		double y = y0 + (j + 0.5) * cell; std::vector<double> xs;
		for (auto &c : cs) for (size_t i = 0, n = c.size(); i < n; i++) { Pt a = c[i], b = c[(i + 1) % n]; if ((a.y > y) != (b.y > y)) xs.push_back(a.x + (y - a.y) / (b.y - a.y) * (b.x - a.x)); }
		std::sort(xs.begin(), xs.end());
		for (size_t k = 0; k + 1 < xs.size(); k += 2) { int i0 = std::max(0, (int)std::ceil((xs[k] - x0) / cell - 0.5)), i1 = std::min(w - 1, (int)std::floor((xs[k + 1] - x0) / cell - 0.5)); for (int i = i0; i <= i1; i++) dans[(size_t)j * w + i] = 1; }
	}
	for (auto &c : cs) for (size_t k = 0, n = c.size(); k < n; k++) {
		Pt a = c[k], b = c[(k + 1) % n]; double dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
		int i0 = std::max(0, (int)((std::min(a.x, b.x) - bande - x0) / cell)), i1 = std::min(w - 1, (int)((std::max(a.x, b.x) + bande - x0) / cell));
		int j0 = std::max(0, (int)((std::min(a.y, b.y) - bande - y0) / cell)), j1 = std::min(h - 1, (int)((std::max(a.y, b.y) + bande - y0) / cell));
		for (int j = j0; j <= j1; j++) for (int i = i0; i <= i1; i++) {
			double px = x0 + (i + 0.5) * cell - a.x, py = y0 + (j + 0.5) * cell - a.y, t = l2 > 0 ? std::max(0.0, std::min(1.0, (px * dx + py * dy) / l2)) : 0;
			float e = (float)std::hypot(px - t * dx, py - t * dy); float &q = d[(size_t)j * w + i]; if (e < q) q = e;
		}
	}
	for (size_t i = 0; i < d.size(); i++) if (dans[i]) d[i] = -d[i];
	return d;
}
} // namespace geo
