// Voir fluide_pbf.h — et scripts/fluide.gd pour la version commentée pas à
// pas : les deux doivent rester jumelles.
#include "fluide_pbf.h"

#include <godot_cpp/core/class_db.hpp>
#include <algorithm>
#include <cmath>

using namespace godot;

static constexpr int LIBRE = 0;
static constexpr int JOUEUR = 1;
static constexpr int HYDROPHILE = 1;
static constexpr int HYDROPHOBE = 2;

void FluidePBF::_bind_methods() {
	ClassDB::bind_method(D_METHOD("configure", "mini", "maxi"), &FluidePBF::configure);
	ClassDB::bind_method(D_METHOD("pose_parois", "dist", "mat", "x0", "y0", "lw", "lh", "pas"), &FluidePBF::pose_parois);
	ClassDB::bind_method(D_METHOD("pose_eponges", "rects"), &FluidePBF::pose_eponges);
	ClassDB::bind_method(D_METHOD("disque", "cx", "cy", "nombre"), &FluidePBF::disque);
	ClassDB::bind_method(D_METHOD("pas", "dt"), &FluidePBF::pas);
	ClassDB::bind_method(D_METHOD("ejecte", "vise", "dt"), &FluidePBF::ejecte);
	ClassDB::bind_method(D_METHOD("rassemble", "dt"), &FluidePBF::rassemble);
	ClassDB::bind_method(D_METHOD("get_n"), &FluidePBF::get_n);
	ClassDB::bind_method(D_METHOD("get_nb_joueur"), &FluidePBF::get_nb_joueur);
	ClassDB::bind_method(D_METHOD("get_centre"), &FluidePBF::get_centre);
	ClassDB::bind_method(D_METHOD("get_vitesse_corps"), &FluidePBF::get_vitesse_corps);
	ClassDB::bind_method(D_METHOD("litres"), &FluidePBF::litres);
	ClassDB::bind_method(D_METHOD("tampon_rendu", "taille", "echelle_vitesse"), &FluidePBF::tampon_rendu);
}

float FluidePBF::w(float r2) const {
	float d = h * h - r2;
	return d > 0 ? k_poly6 * d * d * d : 0.0f;
}

void FluidePBF::configure(Vector2 p_mini, Vector2 p_maxi) {
	mini = p_mini;
	maxi = p_maxi;
	k_poly6 = 4.0f / (float(Math_PI) * std::pow(h, 8.0f));
	// le gradient du noyau « spiky » est NÉGATIF (kernels.ts) : un signe
	// oublié ici renverse la correction de densité, et le corps, au lieu de
	// se tenir, s'emballe tout seul — vécu à la première mesure de l'essai
	k_spiky = -30.0f / (float(Math_PI) * std::pow(h, 5.0f));
	// densité de repos : le pavage hexagonal, comme computeRestDensity
	float rang_h = espacement * std::sqrt(3.0f) * 0.5f;
	int ext = int(std::ceil(h * 1.5f / std::min(espacement, rang_h))) + 1;
	rho0 = 0;
	for (int r = -ext; r <= ext; r++) {
		float y = r * rang_h;
		float dec = (r & 1) ? espacement * 0.5f : 0.0f;
		for (int c = -ext; c <= ext; c++) {
			float x = c * espacement + dec;
			rho0 += w(x * x + y * y);
		}
	}
	float q = scorr_dq * h;
	w_dq = w(q * q);
	gx0 = mini.x - h;
	gy0 = mini.y - h;
	gw = int(std::ceil((maxi.x - mini.x) / h)) + 3;
	gh = int(std::ceil((maxi.y - mini.y) / h)) + 3;
	tete.assign(gw * gh, -1);
}

void FluidePBF::pose_parois(PackedFloat32Array dist, PackedInt32Array mat, float x0, float y0, int lw, int lh, float p) {
	sdf.assign(dist.ptr(), dist.ptr() + dist.size());
	sdf_mat.assign(mat.ptr(), mat.ptr() + mat.size());
	chimie = false;
	for (int m : sdf_mat)
		if (m == HYDROPHILE || m == HYDROPHOBE) chimie = true;
	sx0 = x0; sy0 = y0; slw = lw; slh = lh; spas = p;
}

void FluidePBF::pose_eponges(PackedFloat32Array rects) {
	eponges.assign(rects.ptr(), rects.ptr() + rects.size());
}

float FluidePBF::distance(float x, float y) const {
	if (slw < 2) return 1e4f;
	float fx = (x - sx0) / spas, fy = (y - sy0) / spas;
	int i = std::clamp(int(fx), 0, slw - 2);
	int j = std::clamp(int(fy), 0, slh - 2);
	float tx = std::clamp(fx - i, 0.0f, 1.0f), ty = std::clamp(fy - j, 0.0f, 1.0f);
	int b = j * slw + i;
	float a = sdf[b] + (sdf[b + 1] - sdf[b]) * tx;
	float c = sdf[b + slw] + (sdf[b + slw + 1] - sdf[b + slw]) * tx;
	return a + (c - a) * ty;
}

Vector2 FluidePBF::normale(float x, float y) const {
	float e = spas * 0.5f;
	Vector2 nn(distance(x + e, y) - distance(x - e, y), distance(x, y + e) - distance(x, y - e));
	float l = nn.length();
	return l > 1e-6f ? nn / l : Vector2(0, 1);
}

int FluidePBF::matiere(float x, float y) const {
	int i = std::clamp(int(std::lround((x - sx0) / spas)), 0, slw - 1);
	int j = std::clamp(int(std::lround((y - sy0) / spas)), 0, slh - 1);
	return sdf_mat[j * slw + i];
}

void FluidePBF::ajoute(float x, float y, int g) {
	px.push_back(x); py.push_back(y); vx.push_back(0); vy.push_back(0);
	ax.push_back(x); ay.push_back(y); lam.push_back(0); dx.push_back(0); dy.push_back(0);
	genre.push_back(g); delai.push_back(0);
	n++;
	suivant.resize(n);
	nb_voisins.resize(n);
	voisins.resize(size_t(n) * MAX_VOISINS);
}

void FluidePBF::disque(float cx, float cy, int nombre) {
	float rang_h = espacement * std::sqrt(3.0f) * 0.5f;
	float r = std::sqrt(nombre * espacement * rang_h / float(Math_PI)) + espacement;
	std::vector<Vector2> pts;
	int rang = 0;
	for (float y = -r; y <= r; y += rang_h, rang++) {
		float dec = (rang & 1) ? espacement * 0.5f : 0.0f;
		for (float x = -r + dec; x <= r; x += espacement)
			if (x * x + y * y <= r * r) pts.push_back(Vector2(x, y));
	}
	std::sort(pts.begin(), pts.end(), [](const Vector2 &a, const Vector2 &b) { return a.length_squared() < b.length_squared(); });
	for (int i = 0; i < std::min<int>(nombre, int(pts.size())); i++)
		ajoute(cx + pts[i].x, cy + pts[i].y, JOUEUR);
	stats();
}

void FluidePBF::grille() {
	std::fill(tete.begin(), tete.end(), -1);
	for (int i = 0; i < n; i++) {
		int cx = std::clamp(int((px[i] - gx0) / h), 0, gw - 1);
		int cy = std::clamp(int((py[i] - gy0) / h), 0, gh - 1);
		int c = cy * gw + cx;
		suivant[i] = tete[c];
		tete[c] = i;
	}
	float h2 = h * h;
	for (int i = 0; i < n; i++) {
		float xi = px[i], yi = py[i];
		int cx = std::clamp(int((xi - gx0) / h), 1, gw - 2);
		int cy = std::clamp(int((yi - gy0) / h), 1, gh - 2);
		int k = 0;
		int *v = &voisins[size_t(i) * MAX_VOISINS];
		for (int oy = -1; oy <= 1; oy++) {
			int ligne = (cy + oy) * gw;
			for (int ox = -1; ox <= 1; ox++) {
				for (int j = tete[ligne + cx + ox]; j >= 0 && k < MAX_VOISINS; j = suivant[j]) {
					if (j == i) continue;
					float ddx = xi - px[j], ddy = yi - py[j];
					if (ddx * ddx + ddy * ddy < h2) v[k++] = j;
				}
			}
		}
		nb_voisins[i] = k;
	}
}

void FluidePBF::pas(float dt) {
	float rayon = espacement * 0.5f;
	for (int i = 0; i < n; i++) {
		ax[i] = px[i];
		ay[i] = py[i];
		// la chimie des parois, en forces (bande de 80 u, comme hydroBand)
		if (chimie) {
			float d = distance(px[i], py[i]);
			if (d < bande_hydro) {
				int m = matiere(px[i], py[i]);
				float f = 1.0f - d / bande_hydro;
				if (m == HYDROPHILE) {
					Vector2 nn = normale(px[i], py[i]);
					vx[i] -= nn.x * attraction_hydrophile * f * dt;
					vy[i] -= nn.y * attraction_hydrophile * f * dt;
					float am = std::exp(-friction_hydrophile * f * dt);
					vx[i] *= am;
					vy[i] *= am;
				} else if (m == HYDROPHOBE) {
					Vector2 nn = normale(px[i], py[i]);
					vx[i] += nn.x * repousse_hydrophobe * f * f * dt;
					vy[i] += nn.y * repousse_hydrophobe * f * f * dt;
				}
			}
		}
		for (size_t e = 0; e + 3 < eponges.size(); e += 4) {
			if (px[i] > eponges[e] && px[i] < eponges[e + 2] && py[i] > eponges[e + 1] && py[i] < eponges[e + 3]) {
				float am = std::exp(-frein_eponge * dt);
				vx[i] *= am;
				vy[i] *= am;
			}
		}
		px[i] += vx[i] * dt;
		py[i] += vy[i] * dt;
		if (delai[i] > 0) delai[i] -= dt;
	}
	grille();
	float h2 = h * h;
	float plafond = max_dp * h;
	float w0 = k_poly6 * h2 * h2 * h2;
	for (int it = 0; it < iterations; it++) {
		for (int i = 0; i < n; i++) {
			float xi = px[i], yi = py[i];
			float rho = w0, gix = 0, giy = 0, g2 = 0;
			const int *v = &voisins[size_t(i) * MAX_VOISINS];
			for (int k = 0; k < nb_voisins[i]; k++) {
				int j = v[k];
				float ddx = xi - px[j], ddy = yi - py[j];
				float r2 = ddx * ddx + ddy * ddy;
				if (r2 >= h2) continue;
				float d = h2 - r2;
				rho += k_poly6 * d * d * d;
				if (r2 > 1e-9f) {
					float r = std::sqrt(r2), e = h - r;
					float g = k_spiky * e * e / r / rho0;
					float gx = ddx * g, gy = ddy * g;
					gix += gx; giy += gy;
					g2 += gx * gx + gy * gy;
				}
			}
			g2 += gix * gix + giy * giy;
			lam[i] = -(rho / rho0 - 1.0f) / (g2 + epsilon_lambda);
		}
		for (int i = 0; i < n; i++) {
			float xi = px[i], yi = py[i], li = lam[i], sx = 0, sy = 0;
			const int *v = &voisins[size_t(i) * MAX_VOISINS];
			for (int k = 0; k < nb_voisins[i]; k++) {
				int j = v[k];
				float ddx = xi - px[j], ddy = yi - py[j];
				float r2 = ddx * ddx + ddy * ddy;
				if (r2 >= h2 || r2 < 1e-9f) continue;
				float d = h2 - r2;
				float wr = k_poly6 * d * d * d / w_dq;
				float scorr = -scorr_k * wr * wr * wr * wr;
				float r = std::sqrt(r2), e = h - r;
				float g = (li + lam[j] + scorr) * k_spiky * e * e / r / rho0;
				float qx = ddx * g, qy = ddy * g;
				// le plafond PAR PAIRE (solver.ts) : le terme est exactement
				// opposé pour i et j, le borner garde la quantité de mouvement
				float m2 = qx * qx + qy * qy;
				if (m2 > plafond * plafond) {
					float s = plafond / std::sqrt(m2);
					qx *= s;
					qy *= s;
				}
				sx += qx;
				sy += qy;
			}
			dx[i] = sx;
			dy[i] = sy;
		}
		for (int i = 0; i < n; i++) {
			px[i] += dx[i];
			py[i] += dy[i];
		}
	}
	// les parois et les bords, après la relaxation (comme solver.ts)
	{
		for (int i = 0; i < n; i++) {
			float x = px[i], y = py[i];
			x = std::clamp(x, mini.x + rayon, maxi.x - rayon);
			y = std::clamp(y, mini.y + rayon, maxi.y - rayon);
			float d = distance(x, y);
			if (d < rayon) {
				Vector2 nn = normale(x, y);
				x += nn.x * (rayon - d);
				y += nn.y * (rayon - d);
			}
			px[i] = x;
			py[i] = y;
		}
	}
	float inv = 1.0f / dt;
	for (int i = 0; i < n; i++) {
		vx[i] = (px[i] - ax[i]) * inv;
		vy[i] = (py[i] - ay[i]) * inv;
	}
	for (int i = 0; i < n; i++) {
		float cx = 0, cy = 0;
		const int *v = &voisins[size_t(i) * MAX_VOISINS];
		for (int k = 0; k < nb_voisins[i]; k++) {
			int j = v[k];
			float ddx = px[i] - px[j], ddy = py[i] - py[j];
			float ww = w(ddx * ddx + ddy * ddy) / rho0;
			cx += (vx[j] - vx[i]) * ww;
			cy += (vy[j] - vy[i]) * ww;
		}
		dx[i] = cx;
		dy[i] = cy;
	}
	for (int i = 0; i < n; i++) {
		vx[i] += xsph_c * dx[i];
		vy[i] += xsph_c * dy[i];
		float s = std::sqrt(vx[i] * vx[i] + vy[i] * vy[i]);
		if (s > vitesse_max) { vx[i] *= vitesse_max / s; vy[i] *= vitesse_max / s; }
	}
	// une goutte libre qui retouche le corps, son délai passé, y revient
	for (int i = 0; i < n; i++) {
		if (genre[i] != LIBRE || delai[i] > 0) continue;
		const int *v = &voisins[size_t(i) * MAX_VOISINS];
		for (int k = 0; k < nb_voisins[i]; k++)
			if (genre[v[k]] == JOUEUR) { genre[i] = JOUEUR; break; }
	}
	stats();
}

void FluidePBF::stats() {
	Vector2 c, v;
	int m = 0;
	for (int i = 0; i < n; i++) {
		if (genre[i] != JOUEUR) continue;
		c += Vector2(px[i], py[i]);
		v += Vector2(vx[i], vy[i]);
		m++;
	}
	nb_joueur = m;
	if (m > 0) { centre = c / m; vitesse_corps = v / m; }
}

void FluidePBF::ejecte(Vector2 vise, float dt) {
	report_jet += debit_jet * dt;
	while (report_jet >= 1.0f) {
		report_jet -= 1.0f;
		if (nb_joueur <= 1) return;
		int best = -1;
		float bd2 = 1e30f;
		for (int i = 0; i < n; i++) {
			if (genre[i] != JOUEUR) continue;
			float ddx = px[i] - vise.x, ddy = py[i] - vise.y;
			float d2 = ddx * ddx + ddy * ddy;
			if (d2 < bd2) { bd2 = d2; best = i; }
		}
		if (best < 0) return;
		Vector2 dir(vise.x - px[best], vise.y - py[best]);
		if (dir.length() < 1e-6f) dir = vise - centre;
		if (dir.length() < 1e-6f) dir = Vector2(1, 0);
		dir = dir.normalized();
		Vector2 depart(px[best], py[best]);
		Vector2 nv = vitesse_corps + dir * vitesse_jet;
		float dvx = nv.x - vx[best], dvy = nv.y - vy[best];
		vx[best] = nv.x;
		vy[best] = nv.y;
		px[best] += dir.x * h * 0.8f;
		py[best] += dir.y * h * 0.8f;
		genre[best] = LIBRE;
		delai[best] = delai_reabsorption;
		nb_joueur--;
		// le voisinage converge vers le point de départ : le corps se creuse
		float ex = 0, ey = 0, R = h * 1.8f;
		for (int i = 0; i < n; i++) {
			if (genre[i] != JOUEUR) continue;
			float ddx = depart.x - px[i], ddy = depart.y - py[i];
			float d2 = ddx * ddx + ddy * ddy;
			if (d2 >= R * R || d2 < 1e-6f) continue;
			float d = std::sqrt(d2);
			float a = vitesse_jet * entrain_jet * (1.0f - d / R) / d;
			vx[i] += ddx * a; vy[i] += ddy * a;
			ex += ddx * a; ey += ddy * a;
		}
		// le recul, pondéré vers le point d'éjection : conservation exacte
		float R2 = h * 3.0f, somme = 0;
		for (int i = 0; i < n; i++) {
			if (genre[i] != JOUEUR) { dx[i] = 0; continue; }
			float ww = 1.0f - localite_recul;
			float d = Vector2(px[i], py[i]).distance_to(depart);
			if (d < R2) ww += localite_recul * (1.0f - d / R2);
			dx[i] = ww;
			somme += ww;
		}
		if (somme < 1e-6f) continue;
		float rx = -(dvx + ex) / somme, ry = -(dvy + ey) / somme;
		for (int i = 0; i < n; i++)
			if (genre[i] == JOUEUR) { vx[i] += rx * dx[i]; vy[i] += ry * dx[i]; }
	}
}

void FluidePBF::rassemble(float dt) {
	const float portee = 260.0f;
	Vector2 ajout;
	int m = 0;
	for (int i = 0; i < n; i++) {
		int g = genre[i];
		if (g == LIBRE && delai[i] > 0) continue;
		Vector2 d(centre.x - px[i], centre.y - py[i]);
		float l = d.length();
		if ((g == LIBRE && l > portee) || l < 1e-3f) continue;
		Vector2 u = d / l;
		Vector2 a = u * rappel_rassemble * dt * std::min(1.0f, l / 60.0f);
		float vr = (vx[i] - vitesse_corps.x) * -u.x + (vy[i] - vitesse_corps.y) * -u.y;
		if (vr > 0) a += u * vr * (1.0f - std::exp(-amorti_rassemble * dt));
		vx[i] += a.x; vy[i] += a.y;
		ajout += a;
		m++;
		if (g == LIBRE && l < 40.0f) genre[i] = JOUEUR;
	}
	if (m > 0) {
		ajout /= float(m);
		for (int i = 0; i < n; i++)
			if (genre[i] == JOUEUR) { vx[i] -= ajout.x; vy[i] -= ajout.y; }
	}
}

PackedFloat32Array FluidePBF::tampon_rendu(float taille, float echelle_vitesse) const {
	PackedFloat32Array t;
	t.resize(n * 12);
	float *o = t.ptrw();
	for (int i = 0; i < n; i++) {
		float s = std::sqrt(vx[i] * vx[i] + vy[i] * vy[i]);
		float etire = std::min(s / echelle_vitesse, 2.5f);
		float joueur = genre[i] == JOUEUR ? 1.0f : 0.0f;
		float base = taille * (joueur > 0 ? 1.0f : 0.6f);
		Vector2 dir = s > 1e-3f ? Vector2(vx[i] / s, vy[i] / s) : Vector2(1, 0);
		// l'ellipse : grand axe le long de la vitesse, comme le splat du jeu
		Vector2 a = dir * base * (1.0f + etire);
		Vector2 b = Vector2(-dir.y, dir.x) * base;
		o[0] = a.x; o[1] = b.x; o[2] = 0; o[3] = px[i];
		o[4] = a.y; o[5] = b.y; o[6] = 0; o[7] = py[i];
		o[8] = std::min(s / echelle_vitesse, 1.0f);
		o[9] = joueur;
		o[10] = etire;
		o[11] = 1;
		o += 12;
	}
	return t;
}
