// LE SOLVEUR DU JEU, porté depuis src/sim/solver.ts. Chaque fonction garde
// le nom et l'ordre de son modèle : pour comprendre une règle, lire le
// commentaire de la fonction homonyme là-bas — il dit POURQUOI, ici on ne
// répète que ce qui diffère du modèle.
#include "solveur_jeu.h"

#include <godot_cpp/core/class_db.hpp>
#include <algorithm>
#include <cmath>
#include <cstring>

using namespace godot;

namespace {
constexpr int KIND_FREE = 0, KIND_PLAYER = 1;
constexpr int MAT_WALL = 0, MAT_HYDROPHILE = 1, MAT_HYDROPHOBE = 2, MAT_EXIT = 3, MAT_FROID = 4, MAT_GRILLE = 5,
			  MAT_CHAUD = 6, MAT_MEMBRANE = 7, MAT_RIDEAU = 8, MAT_SURCHAUFFEUR = 9, MAT_VIDE = 11, MAT_BAIE = 12;
constexpr int ECLAT_MIN = 3;
constexpr float PI_F = 3.14159265358979f;

// formes.ts : rectContactAxe
void rectContactAxe(float x, float y, const Boite &b, Contact &out) {
	const bool inside = x > b.minX && x < b.maxX && y > b.minY && y < b.maxY;
	if (!inside) {
		const float cx = x < b.minX ? b.minX : (x > b.maxX ? b.maxX : x);
		const float cy = y < b.minY ? b.minY : (y > b.maxY ? b.maxY : y);
		const float dx = x - cx, dy = y - cy;
		const float d = std::sqrt(dx * dx + dy * dy);
		out.dist = d;
		if (d > 1e-9f) {
			out.nx = dx / d;
			out.ny = dy / d;
		} else {
			out.nx = 0;
			out.ny = 1;
		}
		return;
	}
	float pen = x - b.minX, nx = -1, ny = 0;
	if (b.maxX - x < pen) { pen = b.maxX - x; nx = 1; ny = 0; }
	if (y - b.minY < pen) { pen = y - b.minY; nx = 0; ny = -1; }
	if (b.maxY - y < pen) { pen = b.maxY - y; nx = 0; ny = 1; }
	out.dist = -pen;
	out.nx = nx;
	out.ny = ny;
}

// formes.ts : disqueContactAxe (ellipse inscrite, distance approchée)
void disqueContactAxe(float x, float y, const Boite &b, Contact &out) {
	const float rx = std::max(1e-6f, (b.maxX - b.minX) / 2), ry = std::max(1e-6f, (b.maxY - b.minY) / 2);
	const float px = x - (b.minX + b.maxX) / 2, py = y - (b.minY + b.maxY) / 2;
	const float k0 = std::hypot(px / rx, py / ry);
	if (k0 < 1e-6f) {
		out.dist = -std::min(rx, ry);
		out.nx = 0;
		out.ny = 1;
		return;
	}
	const float gx = px / (rx * rx), gy = py / (ry * ry);
	const float k1 = std::hypot(gx, gy);
	out.dist = (k0 * (k0 - 1)) / k1;
	out.nx = gx / k1;
	out.ny = gy / k1;
}

inline float lcg(long long &seed) {
	seed = (seed * 48271) % 2147483647;
	return float(seed) / 2147483647.0f;
}
} // namespace

// ───────────────────────── géométrie ─────────────────────────

void SolveurJeu::contact(float x, float y, const Boite &b, Contact &c) const {
	if (b.angle != 0) {
		const float cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
		const float rad = b.angle * PI_F / 180;
		const float ca = std::cos(rad), sa = std::sin(rad);
		const float rx = x - cx, ry = y - cy;
		const float lx = cx + rx * ca + ry * sa, ly = cy - rx * sa + ry * ca;
		if (b.forme == 1) disqueContactAxe(lx, ly, b, c);
		else rectContactAxe(lx, ly, b, c);
		const float nx = c.nx * ca - c.ny * sa, ny = c.nx * sa + c.ny * ca;
		c.nx = nx;
		c.ny = ny;
	} else if (b.forme == 1) {
		disqueContactAxe(x, y, b, c);
	} else {
		rectContactAxe(x, y, b, c);
	}
}

bool SolveurJeu::horsBoite(const Boite &b, float x, float y, float marge) const {
	if (b.angle != 0) {
		const float r = std::hypot(b.maxX - b.minX, b.maxY - b.minY) / 2 + marge;
		const float cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
		return std::fabs(x - cx) > r || std::fabs(y - cy) > r;
	}
	return x < b.minX - marge || x > b.maxX + marge || y < b.minY - marge || y > b.maxY + marge;
}

bool SolveurJeu::dansBoite(const Boite &b, float x, float y) const {
	if (b.forme == 0) {
		if (b.angle == 0) return x > b.minX && x < b.maxX && y > b.minY && y < b.maxY;
		const float cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
		const float rad = b.angle * PI_F / 180, ca = std::cos(rad), sa = std::sin(rad);
		const float rx = x - cx, ry = y - cy;
		const float lx = cx + rx * ca + ry * sa, ly = cy - rx * sa + ry * ca;
		return lx > b.minX && lx < b.maxX && ly > b.minY && ly < b.maxY;
	}
	Contact c;
	contact(x, y, b, c);
	return c.dist < 0;
}

// ───────────────────────── mise en place ─────────────────────────

float SolveurJeu::w(float r2) const {
	const float h2 = kernelRadius * kernelRadius;
	if (r2 >= h2) return 0;
	const float t = h2 - r2;
	return poly6 * t * t * t;
}

void SolveurJeu::configure(Vector2 mini, Vector2 maxi) {
	bminX = mini.x;
	bminY = mini.y;
	bmaxX = maxi.x;
	bmaxY = maxi.y;
	const float h = kernelRadius;
	poly6 = 4.0f / (PI_F * std::pow(h, 8.0f));
	spikyGrad = -30.0f / (PI_F * std::pow(h, 5.0f));
	// computeRestDensity : réseau hexagonal parfait à l'espacement donné
	const float s = particleSpacing, rowH = s * std::sqrt(3.0f) * 0.5f;
	const int extent = int(std::ceil((h * 1.5f) / std::min(s, rowH))) + 1;
	rho0 = 0;
	for (int row = -extent; row <= extent; row++) {
		const float y = row * rowH, xo = (row & 1) ? s * 0.5f : 0;
		for (int col = -extent; col <= extent; col++) {
			const float x = col * s + xo;
			rho0 += w(x * x + y * y);
		}
	}
	const float marge = h * 4;
	gcell = h;
	gx0 = bminX - marge;
	gy0 = bminY - marge;
	gnx = std::max(1, int(std::ceil((bmaxX + marge - gx0) / gcell)));
	gny = std::max(1, int(std::ceil((bmaxY + marge - gy0) / gcell)));
}

void SolveurJeu::pose_niveau(PackedFloat32Array bs, PackedFloat32Array es) {
	boxes.clear();
	for (int k = 0; k + 7 < bs.size(); k += 8) {
		Boite b{ bs[k], bs[k + 1], bs[k + 2], bs[k + 3], int(bs[k + 4]), bs[k + 5], int(bs[k + 6]), bs[k + 7] };
		if (b.mat == MAT_EXIT || b.mat == MAT_VIDE || b.mat == MAT_BAIE) continue; // sansPhysique
		if (b.aura <= 0) b.aura = 1;
		boxes.push_back(b);
	}
	// refreshBoxCaches
	coldBoxes.clear();
	heatBoxes.clear();
	grilleBoxes.clear();
	chemBoxes.clear();
	surchIdx.clear();
	for (int i = 0; i < int(boxes.size()); i++) {
		const Boite &b = boxes[i];
		if (b.mat == MAT_FROID) coldBoxes.push_back(b);
		if (b.mat == MAT_CHAUD) heatBoxes.push_back(b);
		if (b.mat == MAT_GRILLE) grilleBoxes.push_back(b);
		if (b.mat == MAT_WALL || b.mat == MAT_HYDROPHILE || b.mat == MAT_HYDROPHOBE) chemBoxes.push_back(b);
		if (b.mat == MAT_SURCHAUFFEUR) surchIdx.push_back(i);
	}
	hasCold = !coldBoxes.empty();
	hasHeat = !heatBoxes.empty();
	hasGrille = !grilleBoxes.empty();
	hasSurchauffeur = !surchIdx.empty();
	surchauffesVides.clear();
	sponges.clear();
	for (int k = 0; k + 5 < es.size(); k += 6) {
		EpongeSim e;
		e.minX = es[k];
		e.minY = es[k + 1];
		e.cell = es[k + 2];
		e.cols = int(es[k + 3]);
		e.rows = int(es[k + 4]);
		e.capacite = int(es[k + 5]);
		e.maxX = e.minX + e.cols * e.cell;
		e.maxY = e.minY + e.rows * e.cell;
		e.saturation.assign(size_t(e.cols * e.rows), 0.0f);
		sponges.push_back(e);
	}
}

void SolveurJeu::pose_puits(PackedFloat32Array p) {
	puits.clear();
	for (int k = 0; k + 4 < p.size(); k += 5) puits.push_back({ p[k], p[k + 1], p[k + 2], p[k + 3], p[k + 4] });
}

void SolveurJeu::pose_chasses(PackedFloat32Array c) {
	chasses.clear();
	for (int k = 0; k + 5 < c.size(); k += 6) chasses.push_back({ c[k], c[k + 1], c[k + 2], c[k + 3], c[k + 4], c[k + 5] });
}

int SolveurJeu::ajoute(float x, float y, int g) {
	const int i = n++;
	auto push = [&](std::vector<float> &v, float val) { if (int(v.size()) <= i) v.resize(size_t(i + 1)); v[i] = val; };
	auto pushi = [&](std::vector<int> &v, int val) { if (int(v.size()) <= i) v.resize(size_t(i + 1)); v[i] = val; };
	push(posX, x); push(posY, y); push(prdX, x); push(prdY, y);
	push(velX, 0); push(velY, 0); push(lambda_, 0); push(dpX, 0); push(dpY, 0); push(dvX, 0); push(dvY, 0);
	push(cooldown, 0); push(frost, 0); push(vapor, 0); push(gasLink, 0); push(souffle, 0); push(contactTime, 0);
	push(contactNX, 0); push(contactNY, 0); push(contactVn, 0);
	pushi(kind, g); pushi(frozen, 0); pushi(gaseous, 0); pushi(welded, 0); pushi(duCorps, 0);
	pushi(labels, -1); pushi(iceLabels, -1); pushi(contactMat, -1);
	if (g == KIND_PLAYER) playerCount++;
	return i;
}

void SolveurJeu::retire(int i) {
	if (kind[i] == KIND_PLAYER) playerCount--;
	if (duCorps[i] == 2) enPretCount = std::max(0, enPretCount - 1);
	iceDirty = true;
	const int last = n - 1;
	if (i != last) {
		posX[i] = posX[last]; posY[i] = posY[last]; prdX[i] = prdX[last]; prdY[i] = prdY[last];
		velX[i] = velX[last]; velY[i] = velY[last]; kind[i] = kind[last]; cooldown[i] = cooldown[last];
		contactTime[i] = contactTime[last]; frost[i] = frost[last]; frozen[i] = frozen[last]; vapor[i] = vapor[last];
		gaseous[i] = gaseous[last]; gasLink[i] = gasLink[last]; welded[i] = welded[last]; souffle[i] = souffle[last];
		duCorps[i] = duCorps[last];
	}
	n = last;
}

void SolveurJeu::disque(float cx, float cy, int nombre) {
	const float s = particleSpacing, rowH = s * std::sqrt(3.0f) * 0.5f;
	const int extent = int(std::ceil(std::sqrt(float(nombre)))) + 2;
	struct P { float x, y, d2; };
	std::vector<P> pts;
	for (int row = -extent; row <= extent; row++) {
		const float y = row * rowH, xo = (row & 1) ? s * 0.5f : 0;
		for (int col = -extent; col <= extent; col++) {
			const float x = col * s + xo;
			pts.push_back({ x, y, x * x + y * y });
		}
	}
	std::stable_sort(pts.begin(), pts.end(), [](const P &a, const P &b) { return a.d2 < b.d2; });
	for (int i = 0; i < nombre && i < int(pts.size()); i++) ajoute(cx + pts[i].x, cy + pts[i].y, KIND_PLAYER);
	baseVolume += nombre;
	updatePlayerStats();
}

// ───────────────────────── la grille ─────────────────────────

void SolveurJeu::grilleConstruit(const std::vector<float> &X, const std::vector<float> &Y) {
	tete.assign(size_t(gnx * gny), -1);
	suivant.assign(size_t(n), -1);
	// insertion en tête de liste, parcourue à rebours : l'ordre de visite
	// diffère du jeu (qui trie par case), le résultat physique non
	for (int i = n - 1; i >= 0; i--) {
		int cx = int(std::floor((X[i] - gx0) / gcell)), cy = int(std::floor((Y[i] - gy0) / gcell));
		cx = std::clamp(cx, 0, gnx - 1);
		cy = std::clamp(cy, 0, gny - 1);
		const int c = cy * gnx + cx;
		suivant[i] = tete[c];
		tete[c] = i;
	}
}

int SolveurJeu::collecte(const std::vector<float> &X, const std::vector<float> &Y, float x, float y, float r, int self, int *out, int cap) const {
	const float r2 = r * r;
	const int cx0 = std::clamp(int(std::floor((x - r - gx0) / gcell)), 0, gnx - 1);
	const int cy0 = std::clamp(int(std::floor((y - r - gy0) / gcell)), 0, gny - 1);
	const int cx1 = std::clamp(int(std::floor((x + r - gx0) / gcell)), 0, gnx - 1);
	const int cy1 = std::clamp(int(std::floor((y + r - gy0) / gcell)), 0, gny - 1);
	int k = 0;
	for (int cy = cy0; cy <= cy1; cy++)
		for (int cx = cx0; cx <= cx1; cx++)
			for (int j = tete[cy * gnx + cx]; j >= 0; j = suivant[j]) {
				if (j == self) continue;
				const float dx = x - X[j], dy = y - Y[j];
				if (dx * dx + dy * dy < r2) {
					out[k++] = j;
					if (k >= cap) return k;
				}
			}
	return k;
}

int SolveurJeu::labelComponents(std::vector<int> &lab, float rayon, bool glaceSeule, const std::vector<float> &X, const std::vector<float> &Y) {
	// components.ts : parcours en profondeur ; le voisinage est passé ici
	// sous forme de règle (glace seule pour les blocs, lien de vapeur sinon)
	std::fill(lab.begin(), lab.begin() + n, -1);
	std::vector<int> pile;
	pile.reserve(size_t(n));
	static thread_local std::vector<int> tampon;
	tampon.resize(2048);
	const float linkR = linkRadiusFactor * kernelRadius, linkR2 = linkR * linkR;
	const float gasSpan = std::max(1.0f, gasLinkFactor) - 1;
	int next = 0;
	for (int i = 0; i < n; i++) {
		if (lab[i] != -1) continue;
		lab[i] = next;
		pile.clear();
		pile.push_back(i);
		while (!pile.empty()) {
			const int p = pile.back();
			pile.pop_back();
			if (glaceSeule && frozen[p] == 0) continue; // le liquide : singletons
			const int m = collecte(X, Y, X[p], Y[p], rayon, p, tampon.data(), int(tampon.size()));
			for (int e = 0; e < m; e++) {
				const int j = tampon[e];
				const float dx = X[p] - X[j], dy = Y[p] - Y[j], d2 = dx * dx + dy * dy;
				bool lie;
				if (glaceSeule) {
					lie = frozen[j] != 0 && d2 <= linkR2;
				} else {
					const float v = std::max(gasLink[p], gasLink[j]);
					if (v > 0) {
						const float lr = linkR * (1 + gasSpan * v);
						lie = d2 <= lr * lr;
					} else lie = d2 <= linkR2;
				}
				if (lie && lab[j] == -1) {
					lab[j] = next;
					pile.push_back(j);
				}
			}
		}
		next++;
	}
	return next;
}

// ───────────────────────── les gestes ─────────────────────────

void SolveurJeu::ejecte(Vector2 vise, float dt) {
	if (dispersed) return;
	const float aimX = vise.x, aimY = vise.y;
	ejectCarry += ejectRate * dt;
	const float vJet = ejectSpeed;
	while (ejectCarry >= 1) {
		ejectCarry -= 1;
		if (playerCount <= 1) {
			dispersed = true;
			return;
		}
		int best = -1;
		float bestD2 = 1e30f;
		for (int i = 0; i < n; i++) {
			if (kind[i] != KIND_PLAYER || frozen[i] == 1 || gaseous[i] == 1) continue;
			const float dx = posX[i] - aimX, dy = posY[i] - aimY, d2 = dx * dx + dy * dy;
			if (d2 < bestD2) { bestD2 = d2; best = i; }
		}
		if (best < 0) return;
		float dirX = aimX - posX[best], dirY = aimY - posY[best];
		float len = std::hypot(dirX, dirY);
		if (len < 1e-6f) {
			dirX = aimX - st_cx;
			dirY = aimY - st_cy;
			len = std::hypot(dirX, dirY);
			if (len < 1e-6f) { dirX = 1; dirY = 0; len = 1; }
		}
		dirX /= len;
		dirY /= len;
		const float departX = posX[best], departY = posY[best];
		const float newVx = st_vx + dirX * vJet, newVy = st_vy + dirY * vJet;
		const float dvx = newVx - velX[best], dvy = newVy - velY[best];
		velX[best] = newVx;
		velY[best] = newVy;
		posX[best] += dirX * kernelRadius * 0.8f;
		posY[best] += dirY * kernelRadius * 0.8f;
		kind[best] = KIND_FREE;
		cooldown[best] = reabsorbCooldown;
		duCorps[best] = 2;
		enPretCount++;
		playerCount--;

		float entrainX = 0, entrainY = 0;
		if (ejectEntrain > 0 && playerCount > 0) {
			const float R = kernelRadius * 1.8f, R2 = R * R;
			for (int i = 0; i < n; i++) {
				if (kind[i] != KIND_PLAYER || frozen[i] == 1 || gaseous[i] == 1) continue;
				const float dx = departX - posX[i], dy = departY - posY[i], d2 = dx * dx + dy * dy;
				if (d2 >= R2 || d2 < 1e-6f) continue;
				const float d = std::sqrt(d2), ww = 1 - d / R, a = (vJet * ejectEntrain * ww) / d;
				velX[i] += dx * a;
				velY[i] += dy * a;
				entrainX += dx * a;
				entrainY += dy * a;
			}
		}
		const float locality = std::clamp(recoilLocality, 0.0f, 1.0f), localR = kernelRadius * 3;
		float wSum = 0;
		int liquid = 0;
		for (int i = 0; i < n; i++) {
			if (kind[i] != KIND_PLAYER || frozen[i] == 1 || gaseous[i] == 1) continue;
			liquid++;
			float ww = 1 - locality;
			const float d = std::hypot(posX[i] - departX, posY[i] - departY);
			if (d < localR) ww += locality * (1 - d / localR);
			dvX[i] = ww;
			wSum += ww;
		}
		if (wSum < 1e-6f) {
			if (liquid == 0) continue;
			wSum = float(liquid);
			for (int i = 0; i < n; i++)
				if (kind[i] == KIND_PLAYER && frozen[i] == 0 && gaseous[i] == 0) dvX[i] = 1;
		}
		const float rx = -(dvx + entrainX) / wSum, ry = -(dvy + entrainY) / wSum;
		for (int i = 0; i < n; i++)
			if (kind[i] == KIND_PLAYER && frozen[i] == 0 && gaseous[i] == 0) {
				velX[i] += rx * dvX[i];
				velY[i] += ry * dvX[i];
			}
	}
}

float SolveurJeu::rayonCompact() const {
	const float s = particleSpacing;
	return std::sqrt((st_count * s * s * std::sqrt(3.0f) * 0.5f) / PI_F);
}

void SolveurJeu::finRassemble() {
	if (r_uX != 0 || r_uY != 0)
		for (int i = 0; i < n; i++) {
			if (kind[i] != KIND_PLAYER || frozen[i] == 1 || gaseous[i] == 1) continue;
			velX[i] -= r_uX;
			velY[i] -= r_uY;
		}
	r_actif = false;
	r_resteX = r_resteY = r_uX = r_uY = 0;
}

void SolveurJeu::rassemble(float dt, Vector2 vers, bool avec_point) {
	if (dispersed) return;
	r_vu = true;
	if (!r_actif) {
		r_actif = true;
		r_resteX = r_resteY = r_uX = r_uY = 0;
		if (avec_point) {
			const float dx = vers.x - st_cx, dy = vers.y - st_cy, d = std::hypot(dx, dy), rc = rayonCompact();
			if (d > rc) {
				r_resteX = dx * (d - rc) / d;
				r_resteY = dy * (d - rc) / d;
			}
		}
	}
	const float reste = std::hypot(r_resteX, r_resteY);
	float wX = 0, wY = 0;
	if (reste > 1e-6f) {
		const float v = std::min(std::sqrt(regroupAccel * reste), regroupDamp * reste);
		wX = r_resteX / reste * v;
		wY = r_resteY / reste * v;
	}
	float duX = wX - r_uX, duY = wY - r_uY;
	const float du = std::hypot(duX, duY), duMax = regroupAccel * dt;
	if (du > duMax) { duX *= duMax / du; duY *= duMax / du; }
	r_uX += duX;
	r_uY += duY;
	r_resteX -= r_uX * dt;
	r_resteY -= r_uY * dt;
	if (duX != 0 || duY != 0)
		for (int i = 0; i < n; i++) {
			if (kind[i] != KIND_PLAYER || frozen[i] == 1 || gaseous[i] == 1) continue;
			velX[i] += duX;
			velY[i] += duY;
		}
	const float cx = st_cx + r_resteX, cy = st_cy + r_resteY;
	const float rappel = regroupAccel * dt, keep = std::exp(-regroupDamp * dt);
	const float capture = std::max(st_rms * 2.5f, kernelRadius * 6), capture2 = capture * capture;
	float sumX = 0, sumY = 0;
	int m = 0;
	for (int i = 0; i < n; i++) {
		dvX[i] = 0;
		if (frozen[i] == 1 || gaseous[i] == 1) continue;
		if (kind[i] != KIND_PLAYER) {
			if (kind[i] != KIND_FREE || cooldown[i] > 0) continue;
			const float fx = cx - posX[i], fy = cy - posY[i];
			if (fx * fx + fy * fy > capture2) continue;
		}
		dvX[i] = 1;
		m++;
		const float dx = cx - posX[i], dy = cy - posY[i], d = std::hypot(dx, dy);
		if (d < 1e-6f) continue;
		const float ux = dx / d, uy = dy / d;
		const float g = std::min(1.0f, d / (kernelRadius * 3));
		float ivx = ux * rappel * g, ivy = uy * rappel * g;
		const float vr = velX[i] * ux + velY[i] * uy;
		if (vr < 0) {
			const float cut = -vr * (1 - keep);
			ivx += ux * cut;
			ivy += uy * cut;
		}
		velX[i] += ivx;
		velY[i] += ivy;
		sumX += ivx;
		sumY += ivy;
	}
	if (m == 0) return;
	const float mx = sumX / m, my = sumY / m;
	for (int i = 0; i < n; i++)
		if (dvX[i] == 1) { velX[i] -= mx; velY[i] -= my; }
}

void SolveurJeu::transfo_vapeur() {
	if (dispersed) return;
	if (!premiereVapeurRendue) {
		premiereVapeurRendue = true;
		dashBudget = dashBudgetMax;
	}
	updatePlayerStats();
	const int toll = int(std::floor(playerCount * vaporTollFrac));
	if (toll <= 0) return;
	const float cx = st_cx, cy = st_cy;
	const int stride = std::max(1, playerCount / toll);
	const float v = ejectSpeed * 0.85f;
	float dvxSum = 0, dvySum = 0;
	int pris = 0, vus = 0;
	for (int i = 0; i < n && pris < toll; i++) {
		if (kind[i] != KIND_PLAYER || frozen[i] == 1) continue;
		vus++;
		if (vus % stride != 0) continue;
		float ux = posX[i] - cx, uy = posY[i] - cy;
		const float d = std::hypot(ux, uy);
		if (d < 1e-6f) {
			const float a = std::fmod(i * 2.399963f, PI_F * 2);
			ux = std::cos(a);
			uy = std::sin(a);
		} else { ux /= d; uy /= d; }
		const float dvx = st_vx + ux * v - velX[i], dvy = st_vy + uy * v - velY[i];
		velX[i] += dvx;
		velY[i] += dvy;
		posX[i] += ux * kernelRadius * 0.8f;
		posY[i] += uy * kernelRadius * 0.8f;
		kind[i] = KIND_FREE;
		cooldown[i] = reabsorbCooldown;
		duCorps[i] = 2;
		enPretCount++;
		playerCount--;
		dvxSum += dvx;
		dvySum += dvy;
		pris++;
	}
	if (pris > 0 && playerCount > 0) {
		int libres = 0;
		for (int i = 0; i < n; i++) if (kind[i] == KIND_PLAYER && frozen[i] == 0) libres++;
		if (libres > 0) {
			const float rx = -dvxSum / libres, ry = -dvySum / libres;
			for (int i = 0; i < n; i++)
				if (kind[i] == KIND_PLAYER && frozen[i] == 0) { velX[i] += rx; velY[i] += ry; }
		}
	}
}

int SolveurJeu::dash(Vector2 vise) {
	if (dispersed) return 0;
	updatePlayerStats();
	float dx = vise.x - st_cx, dy = vise.y - st_cy;
	const float d = std::hypot(dx, dy);
	if (d < 1e-3f) return 0;
	dx /= d;
	dy /= d;
	const float power = std::min(1.0f, d / std::max(1.0f, gasDashRange));
	int gasCount = 0;
	for (int i = 0; i < n; i++) if (kind[i] == KIND_PLAYER && gaseous[i] == 1) gasCount++;
	if (gasCount < 3) return 0;
	if (dashBudget <= 0) return 0;
	dashBudget--;
	const float part = std::clamp(gasDashExhaust, 0.0f, 0.5f);
	const int chassables = std::max(0, gasCount - 12);
	const int souffleN = std::min(chassables, int(std::lround(gasCount * part)));
	if (souffleN > 0) {
		std::vector<std::pair<float, int>> queue;
		for (int i = 0; i < n; i++) {
			if (kind[i] != KIND_PLAYER || gaseous[i] != 1) continue;
			const float rx = posX[i] - st_cx, ry = posY[i] - st_cy;
			queue.push_back({ -(rx * dx + ry * dy), i });
		}
		std::stable_sort(queue.begin(), queue.end(), [](auto &a, auto &b) { return a.first > b.first; });
		const float vS = gasDashSpeed * power * std::max(0.0f, gasDashExhaustSpeed);
		for (int k = 0; k < souffleN && k < int(queue.size()); k++) {
			const int i = queue[k].second;
			const float ecart = (lcg(recondSeed) - 0.5f) * 0.7f;
			const float co = std::cos(ecart), si = std::sin(ecart);
			const float ex = -dx * co - -dy * si, ey = -dx * si + -dy * co;
			velX[i] = ex * vS;
			velY[i] = ey * vS;
			kind[i] = KIND_FREE;
			cooldown[i] = reabsorbCooldown;
			duCorps[i] = 0;
			souffle[i] = 4;
			playerCount--;
		}
		updatePlayerStats();
	}
	for (int i = 0; i < n; i++) {
		if (kind[i] != KIND_PLAYER || gaseous[i] != 1) continue;
		velX[i] = dx * gasDashSpeed * power;
		velY[i] = dy * gasDashSpeed * power;
	}
	return 1;
}

void SolveurJeu::vortex(Vector2 c, float dt, float life) {
	const float R = vortexRadius, R2 = R * R;
	const float fade = vortexWindDown > 0 ? std::min(1.0f, life / vortexWindDown) : 1;
	const float inv = 1 / std::sqrt(1 + vortexSwirl * vortexSwirl);
	const float vIn = vortexPull * inv * fade, vTan = vortexPull * vortexSwirl * inv * fade;
	const float drag = vortexDrag / std::max(0.15f, fade), blend = 1 - std::exp(-drag * dt);
	for (int i = 0; i < n; i++) {
		const float grip = frozen[i] == 1 ? 0.45f : 1;
		const float dx = c.x - posX[i], dy = c.y - posY[i], d2 = dx * dx + dy * dy;
		if (d2 >= R2 || d2 < 1e-6f) continue;
		const float d = std::sqrt(d2), ux = dx / d, uy = dy / d;
		const float rim = std::min(1.0f, (1 - d / R) * 2), settle = std::min(1.0f, d / (R * 0.08f));
		const float tanScale = std::min(1.0f, d / (R * 0.5f));
		const float tx = (ux * vIn * settle - uy * vTan * tanScale) * rim;
		const float ty = (uy * vIn * settle + ux * vTan * tanScale) * rim;
		velX[i] += (tx - velX[i]) * blend * grip;
		velY[i] += (ty - velY[i]) * blend * grip;
	}
}

void SolveurJeu::aspiration_sortie(Vector2 c, float dt) {
	const float R = exitRadius;
	mouthX = c.x;
	mouthY = c.y;
	drainOn = R > 0 && exitPull > 0;
	if (!drainOn) return;
	const float R2 = R * R, inv = 1 / std::sqrt(1 + exitSwirl * exitSwirl), blend = 1 - std::exp(-4 * dt);
	for (int i = 0; i < n; i++) {
		const float dx = c.x - posX[i], dy = c.y - posY[i], d2 = dx * dx + dy * dy;
		if (d2 >= R2 || d2 < 1e-6f) continue;
		const float d = std::sqrt(d2), ux = dx / d, uy = dy / d, rim = std::min(1.0f, (1 - d / R) * 2);
		if (frozen[i] == 1) {
			const float boost = 1 + 1.5f * (1 - d / R), vIn = exitPull * inv * boost * rim;
			const float grip = 1 - std::exp(-4 * exitIceGrip * dt);
			velX[i] += (ux * vIn - velX[i]) * grip;
			velY[i] += (uy * vIn - velY[i]) * grip;
			continue;
		}
		const float boost = 1 + 1.5f * (1 - d / R) + 1.5f * (1 - std::min(1.0f, d / (R * 0.3f)));
		const float vIn = exitPull * inv * boost, vTan = exitPull * exitSwirl * inv;
		const float t0 = std::min(1.0f, d / (R * 0.5f)), tanScale = t0 * t0;
		const float tx = (ux * vIn - uy * vTan * tanScale) * rim, ty = (uy * vIn + ux * vTan * tanScale) * rim;
		velX[i] += (tx - velX[i]) * blend;
		velY[i] += (ty - velY[i]) * blend;
	}
	const float sR = kernelRadius * 2.8f, sR2 = sR * sR;
	int i = 0;
	while (i < n) {
		const float dx = c.x - posX[i], dy = c.y - posY[i];
		if (dx * dx + dy * dy < sR2) {
			retire(i);
			swallowed++;
			continue;
		}
		i++;
	}
}

void SolveurJeu::applyChasses(float dt) {
	for (const ChasseSim &c : chasses) {
		const float rad = c.angle * PI_F / 180;
		const float tx = std::cos(rad) * c.allure, ty = std::sin(rad) * c.allure;
		const float blend = 1 - std::exp(-6 * dt), grip = 1 - std::exp(-2.5f * dt);
		for (int i = 0; i < n; i++) {
			const float x = posX[i], y = posY[i];
			if (x < c.minX || x > c.maxX || y < c.minY || y > c.maxY) continue;
			const float k = frozen[i] == 1 ? grip : blend;
			velX[i] += (tx - velX[i]) * k;
			velY[i] += (ty - velY[i]) * k;
		}
	}
}

int SolveurJeu::lance_eclat(Vector2 vise) {
	if (dispersed || glaceTir <= 0) return 0;
	updatePlayerStats();
	int joueur = 0, geles = 0;
	for (int i = 0; i < n; i++) {
		if (kind[i] != KIND_PLAYER) continue;
		joueur++;
		if (frozen[i] == 1) geles++;
	}
	if (joueur == 0 || geles < joueur) return 0;
	float dx = vise.x - st_cx, dy = vise.y - st_cy;
	const float d = std::hypot(dx, dy);
	if (d < 1e-3f) return 0;
	dx /= d;
	dy /= d;
	const float power = std::min(1.0f, d / std::max(1.0f, gasDashRange));
	int m = std::max(ECLAT_MIN, int(std::lround(joueur * glaceTir)));
	m = std::min(m, joueur - ECLAT_MIN);
	if (m < 1) return 0;
	std::vector<std::pair<float, int>> front;
	for (int i = 0; i < n; i++) {
		if (kind[i] != KIND_PLAYER) continue;
		front.push_back({ (posX[i] - st_cx) * dx + (posY[i] - st_cy) * dy, i });
	}
	std::stable_sort(front.begin(), front.end(), [](auto &a, auto &b) { return a.first > b.first; });
	const float recul = linkRadiusFactor * kernelRadius * 2.2f;
	const float vx = st_vx + dx * glaceTirVitesse * power, vy = st_vy + dy * glaceTirVitesse * power;
	for (int k = 0; k < m; k++) {
		const int i = front[k].second;
		kind[i] = KIND_FREE;
		playerCount--;
		cooldown[i] = 0;
		posX[i] += dx * recul;
		posY[i] += dy * recul;
		prdX[i] = posX[i];
		prdY[i] = posY[i];
		velX[i] = vx;
		velY[i] = vy;
	}
	iceDirty = true;
	updatePlayerStats();
	return m;
}

void SolveurJeu::applyPuits(float dt) {
	if (puits.empty()) return;
	// game/puits.ts : cœur harmonique dans le rayon, 1/r² au-delà, fondu de portée
	auto acc = [&](float x, float y, float &ax, float &ay) {
		bool agit = false;
		for (const PuitsSim &p : puits) {
			const float dx = p.x - x, dy = p.y - y, r = std::hypot(dx, dy);
			if (r < 1e-6f) continue;
			const float R = std::max(1e-3f, p.rayon);
			float a = r <= R ? p.force * r / R : p.force * R * R / (r * r);
			if (p.portee >= 0) {
				if (r >= p.portee) continue;
				const float fondu = p.portee * 0.25f;
				if (fondu > 0) a *= std::min(1.0f, (p.portee - r) / fondu);
			}
			if (a == 0) continue;
			ax += a * dx / r;
			ay += a * dy / r;
			agit = true;
		}
		return agit;
	};
	const int blocs = iceComps;
	bool glace = false;
	if (!iceDirty && blocs > 0)
		for (int i = 0; i < n; i++) if (frozen[i] == 1) { glace = true; break; }
	if (glace) {
		std::vector<float> sx(size_t(blocs), 0), sy(size_t(blocs), 0);
		std::vector<int> cnt(size_t(blocs), 0);
		for (int i = 0; i < n; i++) {
			float ax = 0, ay = 0;
			const bool agit = acc(posX[i], posY[i], ax, ay);
			if (frozen[i] == 1) {
				const int c = iceLabels[i];
				if (c >= 0 && c < blocs) { sx[c] += ax; sy[c] += ay; cnt[c]++; continue; }
			}
			if (!agit) continue;
			velX[i] += ax * dt;
			velY[i] += ay * dt;
		}
		for (int i = 0; i < n; i++) {
			if (frozen[i] != 1) continue;
			const int c = iceLabels[i];
			if (c < 0 || c >= blocs || cnt[c] == 0) continue;
			velX[i] += sx[c] / cnt[c] * dt;
			velY[i] += sy[c] / cnt[c] * dt;
		}
		return;
	}
	for (int i = 0; i < n; i++) {
		float ax = 0, ay = 0;
		if (!acc(posX[i], posY[i], ax, ay)) continue;
		velX[i] += ax * dt;
		velY[i] += ay * dt;
	}
}

// ───────────────────────── le pas ─────────────────────────

void SolveurJeu::pas(float dt) {
	if (n == 0) return;
	if (r_actif && !r_vu) finRassemble();
	r_vu = false;
	// les champs du tableau, avant le pas, comme main.ts
	applyChasses(dt);
	applyPuits(dt);

	const float h = kernelRadius, h2 = h * h, invRho0 = 1 / rho0;
	for (int i = 0; i < n; i++) {
		prdX[i] = posX[i] + velX[i] * dt;
		prdY[i] = posY[i] + velY[i] * dt;
	}
	int liquides = 0, gazeux = 0;
	for (int i = 0; i < n; i++) {
		if (gaseous[i] == 1) gazeux++;
		else if (frozen[i] == 0) liquides++;
	}
	const bool phasePalet = liquides == 0;
	const float dq = sCorrDq * h, wDq = w(dq * dq), invWDq = wDq > 0 ? 1 / wDq : 0;

	grilleConstruit(prdX, prdY);
	nbStart.resize(size_t(n + 1));
	nbList.resize(size_t(n * MAX_NEIGHBORS));
	pairDx.resize(nbList.size());
	pairDy.resize(nbList.size());
	pairW.resize(nbList.size());
	pairC.resize(nbList.size());
	const bool besoinVoisins = !phasePalet || gazeux > 0;
	if (besoinVoisins) {
		int cursor = 0;
		const float reach = h * 1.15f;
		for (int i = 0; i < n; i++) {
			nbStart[i] = cursor;
			cursor += collecte(prdX, prdY, prdX[i], prdY[i], reach, i, nbList.data() + cursor, MAX_NEIGHBORS);
		}
		nbStart[n] = cursor;
	}
	const float selfRho = poly6 * h2 * h2 * h2;
	const int sCorrNInt = std::fabs(sCorrN - std::round(sCorrN)) < 1e-9f ? int(std::round(sCorrN)) : 0;
	const float maxPairDp = maxDeltaPFactor * h, maxPairDp2 = maxPairDp * maxPairDp;
	for (int iter = 0; iter < (phasePalet ? 0 : solverIterations); iter++) {
		for (int i = 0; i < n; i++) {
			if (gaseous[i] == 1) { lambda_[i] = 0; continue; }
			const float xi = prdX[i], yi = prdY[i];
			float rho = selfRho, sgx = 0, sgy = 0, sg2 = 0;
			for (int e = nbStart[i]; e < nbStart[i + 1]; e++) {
				const int j = nbList[e];
				pairW[e] = 0;
				pairC[e] = 0;
				if (gaseous[j] == 1) continue;
				const float dx = xi - prdX[j], dy = yi - prdY[j], r2 = dx * dx + dy * dy;
				if (r2 >= h2) continue;
				const float t = h2 - r2, ww = poly6 * t * t * t;
				rho += ww;
				const float r = std::sqrt(r2);
				if (r < 1e-6f) continue;
				const float tg = h - r, c = spikyGrad * tg * tg / r;
				pairDx[e] = dx;
				pairDy[e] = dy;
				pairW[e] = ww;
				pairC[e] = c;
				const float gx = c * dx * invRho0, gy = c * dy * invRho0;
				sgx += gx;
				sgy += gy;
				sg2 += gx * gx + gy * gy;
			}
			const float C = rho * invRho0 - 1;
			lambda_[i] = -C / (sg2 + sgx * sgx + sgy * sgy + epsilonLambda);
		}
		for (int i = 0; i < n; i++) {
			dpX[i] = dpY[i] = 0;
			if (gaseous[i] == 1) continue;
			const float li = lambda_[i];
			float dx0 = 0, dy0 = 0;
			for (int e = nbStart[i]; e < nbStart[i + 1]; e++) {
				const float c = pairC[e];
				if (c == 0) continue;
				const float ratio = pairW[e] * invWDq;
				float powed;
				if (sCorrNInt > 0) {
					powed = ratio;
					for (int q = 1; q < sCorrNInt; q++) powed *= ratio;
				} else powed = std::pow(ratio, sCorrN);
				const float scale = (li + lambda_[nbList[e]] - sCorrK * powed) * invRho0;
				float px = scale * c * pairDx[e], py = scale * c * pairDy[e];
				const float m2 = px * px + py * py;
				if (m2 > maxPairDp2) {
					const float s = maxPairDp / std::sqrt(m2);
					px *= s;
					py *= s;
				}
				dx0 += px;
				dy0 += py;
			}
			dpX[i] = dx0;
			dpY[i] = dy0;
		}
		for (int i = 0; i < n; i++) {
			if (frozen[i] == 1) continue;
			prdX[i] += dpX[i];
			prdY[i] += dpY[i];
		}
	}

	resolveObstacles(dt);

	const float inset = particleSpacing * 0.5f;
	for (int i = 0; i < n; i++) {
		float nx = 0, ny = 0;
		if (prdX[i] < bminX + inset) { prdX[i] = bminX + inset; nx = 1; }
		else if (prdX[i] > bmaxX - inset) { prdX[i] = bmaxX - inset; nx = -1; }
		if (prdY[i] < bminY + inset) { prdY[i] = bminY + inset; ny = 1; }
		else if (prdY[i] > bmaxY - inset) { prdY[i] = bmaxY - inset; ny = -1; }
		if ((nx != 0 || ny != 0) && frozen[i] == 1) {
			const float inv = 1 / std::hypot(nx, ny);
			contactMat[i] = MAT_WALL;
			contactNX[i] = nx * inv;
			contactNY[i] = ny * inv;
		}
	}

	const float invDt = 1 / dt, maxV2 = maxSpeed * maxSpeed;
	for (int i = 0; i < n; i++) {
		if (frozen[i] == 1) continue;
		float vx = (prdX[i] - posX[i]) * invDt, vy = (prdY[i] - posY[i]) * invDt;
		const float v2 = vx * vx + vy * vy;
		if (v2 > maxV2) {
			const float s = maxSpeed / std::sqrt(v2);
			vx *= s;
			vy *= s;
		}
		velX[i] = vx;
		velY[i] = vy;
	}

	applyMaterialVelocities(dt);

	if (xsphC > 0 && !phasePalet) {
		for (int i = 0; i < n; i++) {
			dvX[i] = dvY[i] = 0;
			if (frozen[i] == 1 || gaseous[i] == 1) continue;
			const float xi = prdX[i], yi = prdY[i], vxi = velX[i], vyi = velY[i];
			float ax = 0, ay = 0;
			for (int e = nbStart[i]; e < nbStart[i + 1]; e++) {
				const int j = nbList[e];
				if (gaseous[j] == 1) continue;
				const float dx = xi - prdX[j], dy = yi - prdY[j], r2 = dx * dx + dy * dy;
				if (r2 >= h2) continue;
				const float t = h2 - r2, ww = poly6 * t * t * t;
				ax += (velX[j] - vxi) * ww;
				ay += (velY[j] - vyi) * ww;
			}
			dvX[i] = ax * xsphC * invRho0;
			dvY[i] = ay * xsphC * invRho0;
		}
		for (int i = 0; i < n; i++) { velX[i] += dvX[i]; velY[i] += dvY[i]; }
	}

	icePass(dt);
	applyGasDynamics(dt);

	for (int i = 0; i < n; i++) {
		posX[i] = prdX[i];
		posY[i] = prdY[i];
		if (cooldown[i] > 0) cooldown[i] -= dt;
	}
	processCold(dt);
	applyCondenseRegroup(dt);
	applyStrayRecall(dt);
	processGasCosts(dt);
	processRecondensation(dt);
	if (!sponges.empty()) processSponges(dt);

	stepIndex++;
	if (stepIndex % std::max(1, int(std::lround(componentEvery))) == 0) relabel();
	if (belowCritical && !dispersed) criticalTimer += dt;
	else if (!belowCritical) criticalTimer = 0;
	// main.ts conclut la dispersion après dispersalGrace s sous le seuil
	// (et à l'arrêt du corps) : l'essai n'a pas de fin de run, il la constate
	if (criticalTimer > dispersalGrace) dispersed = true;
}

// ───────────────────────── les parois ─────────────────────────

void SolveurJeu::resolveObstacles(float dt) {
	const float rp = particleSpacing * 0.5f, invDt = 1 / dt;
	for (int i = 0; i < n; i++) contactMat[i] = -1;
	if (boxes.empty() && sponges.empty()) return;
	Contact cp;
	for (int i = 0; i < n; i++) {
		float x = prdX[i], y = prdY[i];
		for (const Boite &b : boxes) {
			if (horsBoite(b, x, y, rp)) continue;
			// chaque état a sa porte : grille → vapeur, membrane → eau, rideau → glace
			if (b.mat == MAT_GRILLE && gaseous[i] == 1) continue;
			if (b.mat == MAT_MEMBRANE && gaseous[i] != 1 && frozen[i] != 1) continue;
			if (b.mat == MAT_RIDEAU && frozen[i] == 1) continue;
			contact(x, y, b, cp);
			const float sep = cp.dist - rp;
			if (sep < 0) {
				const float vn = ((x - posX[i]) * cp.nx + (y - posY[i]) * cp.ny) * invDt;
				x -= cp.nx * sep;
				y -= cp.ny * sep;
				contactMat[i] = b.mat;
				contactNX[i] = cp.nx;
				contactNY[i] = cp.ny;
				contactVn[i] = vn;
			}
		}
		const bool etatLiquide = frozen[i] != 1 && gaseous[i] != 1;
		for (EpongeSim &sp : sponges) {
			if (x < sp.minX - rp || x >= sp.maxX + rp || y < sp.minY - rp || y >= sp.maxY + rp) continue;
			const int cx0 = std::max(0, int(std::floor((x - rp - sp.minX) / sp.cell)));
			const int cy0 = std::max(0, int(std::floor((y - rp - sp.minY) / sp.cell)));
			const int cx1 = std::min(sp.cols - 1, int(std::floor((x + rp - sp.minX) / sp.cell)));
			const int cy1 = std::min(sp.rows - 1, int(std::floor((y + rp - sp.minY) / sp.cell)));
			for (int cy = cy0; cy <= cy1; cy++)
				for (int cx = cx0; cx <= cx1; cx++) {
					const int cell = cy * sp.cols + cx;
					if (etatLiquide && sp.saturation[cell] < sp.capacite) continue;
					Boite cb{ sp.minX + cx * sp.cell, sp.minY + cy * sp.cell, sp.minX + (cx + 1) * sp.cell, sp.minY + (cy + 1) * sp.cell, 0, 0, 0, 1 };
					rectContactAxe(x, y, cb, cp);
					const float sep = cp.dist - rp;
					if (sep < 0) {
						x -= cp.nx * sep;
						y -= cp.ny * sep;
						contactMat[i] = 0;
						contactNX[i] = cp.nx;
						contactNY[i] = cp.ny;
						contactVn[i] = 0;
					}
				}
		}
		prdX[i] = x;
		prdY[i] = y;
	}
}

void SolveurJeu::applyMaterialVelocities(float dt) {
	if (boxes.empty()) return;
	const float rp = particleSpacing * 0.5f, band = hydroBand, wallBand = wallSplashBand, bite = surfaceBite;
	const float philDamp = std::exp(-hydrophileFriction * bite * dt);
	Contact cp;
	for (int i = 0; i < n; i++) {
		const bool gaz = gaseous[i] == 1;
		if (frozen[i] == 1) continue; // la glace répond en bloc, dans icePass
		const int mat = contactMat[i];
		if (gaz && mat >= 0 && mat != MAT_MEMBRANE && kind[i] != KIND_PLAYER) {
			// la vapeur qui n'est plus à vous perle où elle touche
			gaseous[i] = 0;
			souffle[i] = 0;
			duCorps[i] = 0;
			vapor[i] = 0;
			gasLink[i] = 0;
			velX[i] *= 0.12f;
			velY[i] *= 0.12f;
			roseePerlee++;
			continue;
		}
		if (gaz) {
		} else if (mat == MAT_HYDROPHOBE) {
			const float vnIn = contactVn[i];
			if (vnIn < 0) {
				const float nx = contactNX[i], ny = contactNY[i];
				const float vn = velX[i] * nx + velY[i] * ny, target = -vnIn * hydrophobeRestitution;
				velX[i] += (target - vn) * nx;
				velY[i] += (target - vn) * ny;
			}
		} else if (mat == MAT_HYDROPHILE) {
			const float nx = contactNX[i], ny = contactNY[i];
			float vn = velX[i] * nx + velY[i] * ny;
			float vtx = (velX[i] - vn * nx) * philDamp, vty = (velY[i] - vn * ny) * philDamp;
			if (vn > 0) vn *= 0.25f;
			velX[i] = vtx + vn * nx;
			velY[i] = vty + vn * ny;
		}
		const float x = prdX[i], y = prdY[i];
		const float poidsBande = gaz ? hydroGasWeight : 1, porteeGaz = gaz ? hydroGasReach : 1;
		for (const Boite &b : chemBoxes) {
			const float reach = b.mat == MAT_WALL ? wallBand : band * porteeGaz;
			if (horsBoite(b, x, y, reach + rp)) continue;
			contact(x, y, b, cp);
			const float sep = cp.dist - rp;
			if (sep > 0 && sep < reach) {
				const float f = 1 - sep / reach;
				if (b.mat == MAT_WALL) {
					if (gaz) continue;
					const float vn = velX[i] * cp.nx + velY[i] * cp.ny;
					if (vn > 0) {
						const float damp = 1 - std::exp(-wallSplashDamp * 60 * f * dt);
						velX[i] -= cp.nx * vn * damp;
						velY[i] -= cp.ny * vn * damp;
					}
					continue;
				}
				const float a = (b.mat == MAT_HYDROPHILE ? -hydrophilePull : hydrophobeRepel) * f * dt * bite * poidsBande;
				velX[i] += cp.nx * a;
				velY[i] += cp.ny * a;
			}
		}
	}
}

void SolveurJeu::processSponges(float dt) {
	const float mordant = surfaceBite, drag = std::exp(-spongeDrag * mordant * dt);
	const float absorbTime = spongeAbsorbTime / std::max(0.1f, mordant);
	int i = 0;
	while (i < n) {
		if (frozen[i] == 1 || gaseous[i] == 1) { i++; continue; }
		bool touching = false, removed = false;
		const float x = posX[i], y = posY[i];
		for (EpongeSim &sp : sponges) {
			if (!(x >= sp.minX && x < sp.maxX && y >= sp.minY && y < sp.maxY)) continue;
			const int cx = int(std::floor((x - sp.minX) / sp.cell)), cy = int(std::floor((y - sp.minY) / sp.cell));
			if (cx < 0 || cx >= sp.cols || cy < 0 || cy >= sp.rows) continue;
			const int cell = cy * sp.cols + cx;
			if (sp.saturation[cell] >= sp.capacite) continue;
			touching = true;
			velX[i] *= drag;
			velY[i] *= drag;
			contactTime[i] += dt;
			if (contactTime[i] >= absorbTime) {
				sp.saturation[cell] += 1;
				spongeBites++;
				retire(i);
				removed = true;
			}
			break;
		}
		if (removed) continue;
		if (!touching) contactTime[i] = 0;
		i++;
	}
}

// ───────────────────────── la chaleur, le froid, la vapeur ─────────────────────────

float SolveurJeu::heatExposureAt(float x, float y) const {
	if (!hasHeat) return 0;
	const float band = heatBand * (1 - chillHeatFade * chill);
	if (band <= 1) return 0;
	const float rp = particleSpacing * 0.5f;
	Contact cp;
	float heat = 0;
	for (const Boite &b : heatBoxes) {
		const float bandB = band * b.aura;
		if (bandB <= 1) continue;
		if (horsBoite(b, x, y, bandB + rp)) continue;
		contact(x, y, b, cp);
		const float f = 1 - std::max(0.0f, cp.dist - rp) / bandB;
		if (f > heat) heat = std::min(1.0f, f);
	}
	return heat;
}

int SolveurJeu::surchauffeurFrole(float x, float y) const {
	const float reach = particleSpacing * 2;
	Contact cp;
	for (int bi : surchIdx) {
		const Boite &b = boxes[bi];
		if (horsBoite(b, x, y, reach)) continue;
		contact(x, y, b, cp);
		if (cp.dist <= reach) return bi;
	}
	return -1;
}

bool SolveurJeu::grilleAt(float x, float y) const {
	for (const Boite &b : grilleBoxes) if (dansBoite(b, x, y)) return true;
	return false;
}

void SolveurJeu::applyGasDynamics(float dt) {
	bool any = false;
	for (int i = 0; i < n; i++) if (gaseous[i] == 1) { any = true; break; }
	if (!any) return;
	const float h = kernelRadius, h2 = h * h, drag = std::exp(-gasDrag * dt);
	const float time = stepIndex * dt, k1 = 0.011f, k2 = 0.023f, turb = gasTurb * dt;
	for (int i = 0; i < n; i++) {
		if (gaseous[i] != 1) continue;
		velX[i] *= drag;
		velY[i] *= drag;
		const float xi = prdX[i], yi = prdY[i];
		if (turb > 0) {
			const float c1x = -std::sin(xi * k1 + time * 0.8f) * std::sin(yi * k1 - time * 0.6f);
			const float c1y = -std::cos(xi * k1 + time * 0.8f) * std::cos(yi * k1 - time * 0.6f);
			const float c2x = -std::sin(xi * k2 - time * 1.3f) * std::sin(yi * k2 + time * 1.1f);
			const float c2y = -std::cos(xi * k2 - time * 1.3f) * std::cos(yi * k2 + time * 1.1f);
			velX[i] += (c1x * 0.65f + c2x * 0.35f) * turb;
			velY[i] += (c1y * 0.65f + c2y * 0.35f) * turb;
		}
		float ax = 0, ay = 0;
		for (int e = nbStart[i]; e < nbStart[i + 1]; e++) {
			const int j = nbList[e];
			if (gaseous[j] != 1) continue;
			const float dx = xi - prdX[j], dy = yi - prdY[j], r2 = dx * dx + dy * dy;
			if (r2 >= h2 || r2 < 1e-6f) continue;
			const float r = std::sqrt(r2), a = gasExpand * (1 - r / h) / r;
			ax += dx * a;
			ay += dy * a;
		}
		velX[i] += ax * dt;
		velY[i] += ay * dt;
	}
}

void SolveurJeu::processCold(float dt) {
	const float band = coldBand * (1 + chillColdGrowth * chill), rp = particleSpacing * 0.5f;
	const float freeze = dt * surfaceBite / std::max(0.05f, freezeTime * (1 - 0.5f * chill));
	const float freezeSelf = dt / std::max(0.05f, freezeSelfTime);
	const float thaw = dt / std::max(0.1f, thawTime * (1 + chill));
	const float boilT = boilTime * (1 + 2 * chillHeatFade * chill);
	const float vaporizeT = vaporizeTime * (1 + 1.5f * chill);
	const float condenseT = condenseTime * (1 - 0.4f * chill);
	const float time = stepIndex * dt, agit = heatAgitation * dt, kAgit = 0.06f;
	Contact cp;
	int joueursEnChauffe = 0;
	for (int i = 0; i < n; i++) {
		const float x = posX[i], y = posY[i];
		float exposure = 0, minSep = 1e30f;
		if (hasCold)
			for (const Boite &b : coldBoxes) {
				if (horsBoite(b, x, y, band + rp)) continue;
				contact(x, y, b, cp);
				const float sep = cp.dist - rp;
				if (sep < minSep) minSep = sep;
				const float f = 1 - std::max(0.0f, sep) / band;
				if (f > exposure) exposure = std::min(1.0f, f);
			}
		welded[i] = frozen[i] == 1 && minSep <= 1 ? 1 : 0;
		const float heat = heatExposureAt(x, y);
		if (heat > 0 && kind[i] == KIND_PLAYER) joueursEnChauffe++;
		if (souffle[i] > 0) {
			souffle[i] = std::max(0.0f, souffle[i] - dt);
			if (souffle[i] > 0) {
				vapor[i] = 1;
				gaseous[i] = 1;
				gasLink[i] = 1;
				continue;
			}
		}
		const bool wantGas = gasIntent && kind[i] == KIND_PLAYER && frozen[i] == 0;
		float dv;
		if (exposure > 0) dv = -exposure * (dt / 0.25f);
		else if (heat > 0 && frozen[i] == 0) dv = heat * (dt / std::max(0.05f, boilT));
		else if (wantGas) dv = dt / std::max(0.05f, vaporizeT);
		else dv = -dt / std::max(0.05f, condenseT);
		float vap = std::clamp(vapor[i] + dv, 0.0f, 1.0f);
		// le jeu (main.ts) décide la bascule du CORPS à 95 % de la surface
		// active dans l'aura ; ici, la particule frémit sans basculer seule
		if (heat > 0 && !gasIntent && kind[i] == KIND_PLAYER && gaseous[i] == 0) vap = std::min(vap, 0.98f);
		vapor[i] = vap;
		if (vap >= 1) gaseous[i] = 1;
		else if (gaseous[i] == 1 && vap <= 0.55f) gaseous[i] = 0;
		if (gaseous[i] == 1) gasLink[i] = 1;
		else if (gasLink[i] > 0) gasLink[i] = std::max(0.0f, gasLink[i] - dt / std::max(0.2f, gasLinkDecay));

		const bool wanted = freezeIntent && kind[i] == KIND_PLAYER && gaseous[i] == 0;
		const bool canFrost = gaseous[i] == 0 && vap < 0.5f && heat <= 0;
		const float rate = canFrost ? std::max(exposure * freeze, wanted ? freezeSelf : 0.0f) : 0.0f;
		if (rate > 0) {
			frost[i] = std::min(1.0f, frost[i] + rate);
			if (frost[i] >= 1 && frozen[i] == 0) {
				frozen[i] = 1;
				iceDirty = true;
			}
		} else if (glaceTir > 0 && frozen[i] == 1 && kind[i] != KIND_PLAYER) {
			// un éclat tiré reste glace
		} else {
			const float melt = heat > 0 ? std::max(thaw, heat * dt / std::max(0.05f, heatThawTime)) : thaw;
			frost[i] = std::max(0.0f, frost[i] - melt);
			if (frozen[i] == 1 && frost[i] <= 0.55f) {
				frozen[i] = 0;
				iceDirty = true;
			}
		}
		if (frozen[i] == 0 && gaseous[i] == 0) {
			const float fr = frost[i];
			if (fr > 0 && frostSluggish > 0 && !(wanted && kind[i] == KIND_PLAYER)) {
				const float damp = std::exp(-frostSluggish * fr * dt);
				velX[i] *= damp;
				velY[i] *= damp;
			}
			const float warmth = std::max(vapor[i], heat);
			if (warmth > 0.05f && agit > 0) {
				const float sg = (i & 1) == 0 ? 1.0f : -1.0f;
				const float jx = -std::sin(x * kAgit + time * 5.1f) * std::sin(y * kAgit - time * 4.3f);
				const float jy = -std::cos(x * kAgit + time * 5.1f) * std::cos(y * kAgit - time * 4.3f);
				velX[i] += jx * agit * warmth * sg;
				velY[i] += jy * agit * warmth * sg;
			}
		}
	}
	chauffeFrac = playerCount > 0 ? float(joueursEnChauffe) / playerCount : 0.0f;
	if (hasHeat) {
		bool anyHotGas = false;
		for (int i = 0; i < n; i++)
			if (gaseous[i] == 1 && heatExposureAt(posX[i], posY[i]) > 0) { anyHotGas = true; break; }
		if (anyHotGas) {
			heatCarry += heatLossRate * surfaceBite * dt;
			while (heatCarry >= 1) {
				heatCarry -= 1;
				int best = -1;
				float bestHeat = 0;
				for (int i = 0; i < n; i++) {
					if (gaseous[i] != 1) continue;
					const float hh = heatExposureAt(posX[i], posY[i]);
					if (hh > bestHeat) { bestHeat = hh; best = i; }
				}
				if (best < 0 || (kind[best] == KIND_PLAYER && playerCount <= 2)) break;
				retire(best);
				vaporBank++;
			}
		} else heatCarry = 0;
	}
}

void SolveurJeu::applyCondenseRegroup(float dt) {
	if (condenseRegroup <= 0 || playerCount == 0) return;
	for (int i = 0; i < n; i++) {
		const float v = std::max(vapor[i], gasLink[i]);
		if (v <= 0.02f || frozen[i] == 1) continue;
		if (gasIntent && kind[i] == KIND_PLAYER) continue;
		if (kind[i] != KIND_PLAYER && (souffle[i] > 0 || cooldown[i] > 0)) continue;
		if (hasHeat && gaseous[i] == 0 && heatExposureAt(posX[i], posY[i]) > 0) continue;
		const float dx = st_cx - posX[i], dy = st_cy - posY[i], d = std::hypot(dx, dy);
		if (d < 1e-3f) continue;
		const float ux = dx / d, uy = dy / d, vT = std::min(condenseRegroup, d);
		const float vR = velX[i] * ux + velY[i] * uy, k = std::min(1.0f, 6 * v * dt);
		velX[i] += (vT - vR) * ux * k;
		velY[i] += (vT - vR) * uy * k;
	}
}

float SolveurJeu::captureRadius() const { return std::max(st_rms * 2.5f, kernelRadius * 6); }

void SolveurJeu::applyStrayRecall(float dt) {
	if (playerCount == 0 || drainOn) return;
	const float capture = captureRadius(), c2 = capture * capture;
	float impX = 0, impY = 0;
	for (int i = 0; i < n; i++) {
		if (duCorps[i] == 0 || kind[i] == KIND_PLAYER) continue;
		if (cooldown[i] > 0 || frozen[i] == 1 || gaseous[i] == 1) continue;
		const float dx = st_cx - posX[i], dy = st_cy - posY[i], d2 = dx * dx + dy * dy;
		if (d2 > c2) continue;
		const float d = std::sqrt(d2);
		if (d < 1e-3f) continue;
		const float ux = dx / d, uy = dy / d, vT = std::min(condenseRegroup, d);
		const float vR = velX[i] * ux + velY[i] * uy, k = std::min(1.0f, 5 * dt);
		const float ivx = (vT - vR) * ux * k, ivy = (vT - vR) * uy * k;
		velX[i] += ivx;
		velY[i] += ivy;
		impX += ivx;
		impY += ivy;
	}
	if (impX != 0 || impY != 0) {
		int libres = 0;
		for (int i = 0; i < n; i++) if (kind[i] == KIND_PLAYER && frozen[i] == 0) libres++;
		if (libres > 0)
			for (int i = 0; i < n; i++) {
				if (kind[i] != KIND_PLAYER || frozen[i] == 1) continue;
				velX[i] -= impX / libres;
				velY[i] -= impY / libres;
			}
	}
}

void SolveurJeu::processGasCosts(float dt) {
	bool anyPlayerGas = false;
	int inMesh = 0;
	for (int i = 0; i < n; i++) {
		if (gaseous[i] != 1) continue;
		if (kind[i] == KIND_PLAYER) {
			anyPlayerGas = true;
			if (hasSurchauffeur && dashBudget < dashBudgetMax) {
				const int bi = surchauffeurFrole(posX[i], posY[i]);
				if (bi >= 0 && !surchauffesVides.count(bi)) {
					surchauffesVides.insert(bi);
					dashBudget++;
				}
			}
		}
		if (hasGrille && grilleAt(posX[i], posY[i])) inMesh++;
	}
	if (inMesh > 0) grilleCarry += inMesh * grilleGasLoss * dt;
	else grilleCarry = 0;
	while (grilleCarry >= 1) {
		grilleCarry -= 1;
		int pick = -1;
		for (int i = 0; i < n; i++)
			if (gaseous[i] == 1 && grilleAt(posX[i], posY[i])) { pick = i; break; }
		if (pick < 0 || (kind[pick] == KIND_PLAYER && playerCount <= 2)) break;
		retire(pick);
		vaporBank++;
	}
	if (anyPlayerGas) gasIdleCarry += gasIdleLossRate * dt;
	else gasIdleCarry = 0;
	while (gasIdleCarry >= 1 && playerCount > 2) {
		gasIdleCarry -= 1;
		int worst = -1;
		float worstD2 = -1;
		for (int i = 0; i < n; i++) {
			if (kind[i] != KIND_PLAYER || gaseous[i] != 1) continue;
			const float dx = posX[i] - st_cx, dy = posY[i] - st_cy, d2 = dx * dx + dy * dy;
			if (d2 > worstD2) { worstD2 = d2; worst = i; }
		}
		if (worst < 0) break;
		retire(worst);
		vaporBank++;
	}
}

void SolveurJeu::processRecondensation(float dt) {
	if (coldBoxes.empty() || vaporBank < 1 || recondRate <= 0) return;
	recondCarry += recondRate * dt;
	while (recondCarry >= 1 && vaporBank >= 1 && n < 8192) {
		recondCarry -= 1;
		vaporBank -= 1;
		recondYield += std::min(0.92f, recondFraction + 0.25f * chill);
		if (recondYield < 1) continue;
		recondYield -= 1;
		const float r1 = lcg(recondSeed), r2 = lcg(recondSeed);
		const Boite &b = coldBoxes[size_t(int(std::floor(r1 * coldBoxes.size())) % int(coldBoxes.size()))];
		const float dist = coldBand * (1 + chillColdGrowth * chill) * 1.12f + particleSpacing;
		float x, y;
		if (b.angle != 0 || b.forme != 0) {
			const float cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2, th = r2 * PI_F * 2;
			const float rayon = std::hypot(b.maxX - b.minX, b.maxY - b.minY) / 2 + dist;
			x = cx + rayon * std::cos(th);
			y = cy + rayon * std::sin(th);
			Contact cp;
			for (int k = 0; k < 3; k++) {
				contact(x, y, b, cp);
				x += cp.nx * (dist - cp.dist);
				y += cp.ny * (dist - cp.dist);
			}
		} else if (b.maxX - b.minX > b.maxY - b.minY) {
			x = b.minX + r2 * (b.maxX - b.minX);
			y = r1 > 0.5f ? b.maxY + dist : b.minY - dist;
		} else {
			x = r1 > 0.5f ? b.maxX + dist : b.minX - dist;
			y = b.minY + r2 * (b.maxY - b.minY);
		}
		ajoute(x, y, KIND_FREE);
		roseePerlee++;
	}
}

// ───────────────────────── la glace ─────────────────────────

void SolveurJeu::icePass(float dt) {
	bool any = false;
	for (int i = 0; i < n; i++) if (frozen[i] == 1) { any = true; break; }
	if (!any) return;
	const float linkR = linkRadiusFactor * kernelRadius;
	int comps;
	if (iceDirty || --iceLabelTtl <= 0) {
		if (int(iceLabels.size()) < n) iceLabels.resize(size_t(n));
		comps = labelComponents(iceLabels, linkR, true, prdX, prdY);
		iceComps = comps;
		iceDirty = false;
		iceLabelTtl = 6;
	} else comps = iceComps;
	auto raz = [&](std::vector<float> &v) { v.assign(size_t(comps), 0.0f); };
	auto razi = [&](std::vector<int> &v) { v.assign(size_t(comps), 0); };
	raz(iceVxSum); raz(iceVySum); raz(iceNxSum); raz(iceNySum); raz(iceCxSum); raz(iceCySum);
	raz(icePxSum); raz(icePySum); raz(iceInertia); raz(iceOmega);
	raz(icePushSumX); raz(icePushSumY); raz(icePushX); raz(icePushY); raz(icePushMax);
	razi(iceCnt); razi(icePCnt); razi(icePhobe); razi(icePhile); razi(iceWeld);
	const std::vector<int> &lab = iceLabels;

	for (int i = 0; i < n; i++) {
		if (frozen[i] == 0) continue;
		const int c = lab[i];
		iceVxSum[c] += velX[i];
		iceVySum[c] += velY[i];
		iceCxSum[c] += prdX[i];
		iceCySum[c] += prdY[i];
		iceCnt[c]++;
		const float pushX = prdX[i] - posX[i] - velX[i] * dt, pushY = prdY[i] - posY[i] - velY[i] * dt;
		const float push2 = pushX * pushX + pushY * pushY;
		icePushSumX[c] += pushX;
		icePushSumY[c] += pushY;
		if (push2 > icePushMax[c]) {
			icePushMax[c] = push2;
			icePushX[c] = pushX;
			icePushY[c] = pushY;
		}
		if (contactMat[i] >= 0) {
			if (contactMat[i] == MAT_HYDROPHOBE) icePhobe[c]++;
			else if (contactMat[i] == MAT_HYDROPHILE) icePhile[c]++;
			iceNxSum[c] += contactNX[i];
			iceNySum[c] += contactNY[i];
			icePxSum[c] += prdX[i];
			icePySum[c] += prdY[i];
			icePCnt[c]++;
		}
		if (welded[i] == 1) iceWeld[c] = 1;
	}
	for (int i = 0; i < n; i++) {
		if (frozen[i] == 0) continue;
		const int c = lab[i];
		const int cnt = iceCnt[c];
		if (cnt == 0) continue;
		const float rx = prdX[i] - iceCxSum[c] / cnt, ry = prdY[i] - iceCySum[c] / cnt;
		const float dvx = velX[i] - iceVxSum[c] / cnt, dvy = velY[i] - iceVySum[c] / cnt;
		iceOmega[c] += rx * dvy - ry * dvx;
		iceInertia[c] += rx * rx + ry * ry;
	}
	const float rest = std::clamp(iceRestitution, 0.0f, 1.0f);
	const float MAX_SPIN = 14;
	for (int c = 0; c < comps; c++) {
		const int cnt = iceCnt[c];
		if (cnt == 0) continue;
		float vx = iceVxSum[c] / cnt, vy = iceVySum[c] / cnt;
		const float cx = iceCxSum[c] / cnt, cy = iceCySum[c] / cnt, I = iceInertia[c];
		float omega = I > 1e-6f ? iceOmega[c] / I : 0;
		if (iceWeld[c] == 1) {
			vx = vy = omega = 0;
		} else if (icePCnt[c] > 0) {
			const bool surPhobe = icePhobe[c] > 0 && icePhobe[c] >= icePhile[c];
			const bool surPhile = !surPhobe && icePhile[c] > 0;
			const float nl = std::hypot(iceNxSum[c], iceNySum[c]);
			if (nl > 1e-6f) {
				const float nx = iceNxSum[c] / nl, ny = iceNySum[c] / nl;
				const float rx = icePxSum[c] / icePCnt[c] - cx, ry = icePySum[c] / icePCnt[c] - cy;
				const float vpx = vx - omega * ry, vpy = vy + omega * rx, vn = vpx * nx + vpy * ny;
				if (vn < 0) {
					const float rn = rx * ny - ry * nx;
					const float denom = 1.0f / cnt + (I > 1e-6f ? rn * rn / I : 0);
					float vnOut = -vn * (surPhobe ? hydrophobeIceRestitution : surPhile ? 0 : rest);
					if (surPhobe && vnOut < hydrophobeIceKick) vnOut = hydrophobeIceKick;
					const float j = (vnOut - vn) / denom;
					vx += j * nx / cnt;
					vy += j * ny / cnt;
					if (I > 1e-6f) omega += j * rn / I;
					if (-vn > iceImpact) iceImpact = -vn;
				}
			}
			if (surPhile) {
				const float damp = std::exp(-hydrophileIceDrag * surfaceBite * dt);
				vx *= damp;
				vy *= damp;
				omega *= damp;
			}
		}
		if (iceSlideDrag > 0) {
			const float damp = std::exp(-iceSlideDrag * dt);
			vx *= damp;
			vy *= damp;
			omega *= damp;
		}
		omega = std::clamp(omega, -MAX_SPIN, MAX_SPIN);
		iceVxSum[c] = vx;
		iceVySum[c] = vy;
		const float cnt1 = 1.0f / cnt;
		iceCxSum[c] = cx - icePushSumX[c] * cnt1 + icePushX[c];
		iceCySum[c] = cy - icePushSumY[c] * cnt1 + icePushY[c];
		iceOmega[c] = omega;
	}
	for (int c = 0; c < comps; c++) {
		const float th = iceOmega[c] * dt;
		icePushSumX[c] = (std::cos(th) - 1) / dt;
		icePushSumY[c] = std::sin(th) / dt;
	}
	for (int i = 0; i < n; i++) {
		if (frozen[i] == 0) continue;
		const int c = lab[i];
		const float px = posX[i] + velX[i] * dt + icePushX[c], py = posY[i] + velY[i] * dt + icePushY[c];
		prdX[i] = px;
		prdY[i] = py;
		const float rx = px - iceCxSum[c], ry = py - iceCySum[c], cm1 = icePushSumX[c], sn = icePushSumY[c];
		velX[i] = iceVxSum[c] + cm1 * rx - sn * ry;
		velY[i] = iceVySum[c] + sn * rx + cm1 * ry;
	}
}

// ───────────────────────── l'identité du corps ─────────────────────────

void SolveurJeu::relabel() {
	if (n == 0) return;
	const float linkR = linkRadiusFactor * kernelRadius, gasSpan = std::max(1.0f, gasLinkFactor) - 1;
	float gmax = 0;
	for (int i = 0; i < n; i++) gmax = std::max(gmax, gasLink[i]);
	grilleConstruit(posX, posY);
	if (int(labels.size()) < n) labels.resize(size_t(n));
	const int compN = labelComponents(labels, linkR * (1 + gasSpan * gmax), false, posX, posY);
	std::vector<int> parLabel(size_t(compN), 0);
	for (int i = 0; i < n; i++) if (kind[i] == KIND_PLAYER) parLabel[labels[i]]++;
	int playerLabel = -1, bestCount = 0;
	for (int c = 0; c < compN; c++) if (parLabel[c] > bestCount) { bestCount = parLabel[c]; playerLabel = c; }
	const bool inDrainGrip = drainOn && std::hypot(st_cx - mouthX, st_cy - mouthY) < exitRadius * 1.3f;
	if (playerLabel < 0) {
		playerCount = 0;
		enPretCount = 0;
		if (!inDrainGrip) dispersed = true;
		return;
	}
	int count = 0;
	for (int i = 0; i < n; i++) {
		if (labels[i] == playerLabel && cooldown[i] <= 0) {
			kind[i] = KIND_PLAYER;
			duCorps[i] = 0;
			count++;
		} else {
			if (kind[i] == KIND_PLAYER) duCorps[i] = 1;
			kind[i] = KIND_FREE;
		}
	}
	playerCount = count;
	updatePlayerStats();
	const float capture = captureRadius(), cIn2 = capture * capture, cOut = capture * 1.15f, cOut2 = cOut * cOut;
	const bool haloActif = !drainOn;
	int prets = 0;
	for (int i = 0; i < n; i++) {
		if (duCorps[i] == 0 || kind[i] != KIND_FREE) continue;
		if (frozen[i] == 1 || gaseous[i] == 1) { duCorps[i] = 1; continue; }
		const float dx = posX[i] - st_cx, dy = posY[i] - st_cy, d2 = dx * dx + dy * dy;
		const bool dedans = haloActif && (duCorps[i] == 2 ? d2 <= cOut2 : d2 <= cIn2);
		duCorps[i] = dedans ? 2 : 1;
		if (dedans) prets++;
	}
	enPretCount = prets;
	if (inDrainGrip) {
		belowCritical = false;
		return;
	}
	belowCritical = (count + prets) * litersPerParticle < criticalVolumeLiters;
	if (count < 2) dispersed = true;
}

void SolveurJeu::updatePlayerStats() {
	float cx = 0, cy = 0, vx = 0, vy = 0;
	int m = 0;
	for (int i = 0; i < n; i++) {
		if (kind[i] != KIND_PLAYER) continue;
		cx += posX[i]; cy += posY[i]; vx += velX[i]; vy += velY[i];
		m++;
	}
	if (m == 0) return;
	cx /= m; cy /= m; vx /= m; vy /= m;
	float r2 = 0;
	for (int i = 0; i < n; i++) {
		if (kind[i] != KIND_PLAYER) continue;
		const float dx = posX[i] - cx, dy = posY[i] - cy;
		r2 += dx * dx + dy * dy;
	}
	st_count = m;
	st_cx = cx; st_cy = cy; st_vx = vx; st_vy = vy;
	st_rms = std::sqrt(r2 / m);
}

// ───────────────────────── vers Godot ─────────────────────────

Dictionary SolveurJeu::etat() const {
	Dictionary d;
	int geles = 0, gaz = 0, joueurs = 0;
	for (int i = 0; i < n; i++) {
		if (kind[i] != KIND_PLAYER) continue;
		joueurs++;
		if (frozen[i]) geles++;
		if (gaseous[i]) gaz++;
	}
	d["particules"] = n;
	d["corps"] = joueurs;
	d["geles"] = geles;
	d["gaz"] = gaz;
	d["base"] = baseVolume;
	d["en_pret"] = enPretCount;
	d["dash"] = dashBudget;
	d["dash_max"] = dashBudgetMax;
	d["avalees"] = swallowed;
	d["epongees"] = spongeBites;
	d["rosee"] = roseePerlee;
	d["vapeur_perdue"] = vaporBank;
	d["disperse"] = dispersed;
	d["sous_seuil"] = belowCritical;
	d["surchauffeurs_vides"] = int(surchauffesVides.size());
	return d;
}

// Le tampon du MultiMesh, pour UN état (0 eau, 1 glace, 2 vapeur) : chaque
// état a son propre champ, que la composition traite à sa façon — l'eau en
// dôme réfractant, la glace en bloc facetté, la vapeur en nuage sans bord.
// Même disposition que FluidePBF::tampon_rendu : la transformation 2D de
// l'ellipse étirée, puis (vitesse, joueur, étirement, givre).
PackedFloat32Array SolveurJeu::tampon_rendu(float taille, float echelle_vitesse, int etat) const {
	int m = 0;
	for (int i = 0; i < n; i++) {
		const int e = gaseous[i] ? 2 : (frozen[i] ? 1 : 0);
		if (e == etat) m++;
	}
	PackedFloat32Array out;
	out.resize(m * 12);
	float *o = out.ptrw();
	for (int i = 0; i < n; i++) {
		const int e = gaseous[i] ? 2 : (frozen[i] ? 1 : 0);
		if (e != etat) continue;
		const float s = std::sqrt(velX[i] * velX[i] + velY[i] * velY[i]);
		// la glace ne s'étire pas (c'est un bloc), la vapeur gonfle (un nuage)
		const float etire = e == 1 ? 0.0f : std::min(s / echelle_vitesse, 2.5f);
		const float joueur = kind[i] == KIND_PLAYER ? 1.0f : 0.0f;
		float base = taille * (joueur > 0 ? 1.0f : 0.6f);
		if (e == 2) base = taille * 1.8f;
		const float dx = s > 1e-3f ? velX[i] / s : 1.0f, dy = s > 1e-3f ? velY[i] / s : 0.0f;
		const float ax = dx * base * (1 + etire), ay = dy * base * (1 + etire);
		const float bx = -dy * base, by = dx * base;
		o[0] = ax; o[1] = bx; o[2] = 0; o[3] = posX[i];
		o[4] = ay; o[5] = by; o[6] = 0; o[7] = posY[i];
		o[8] = std::min(s / echelle_vitesse, 1.0f);
		o[9] = joueur;
		o[10] = etire;
		o[11] = frost[i];
		o += 12;
	}
	return out;
}

int SolveurJeu::compte_etat(int etat) const {
	int m = 0;
	for (int i = 0; i < n; i++) if ((gaseous[i] ? 2 : (frozen[i] ? 1 : 0)) == etat) m++;
	return m;
}

PackedFloat32Array SolveurJeu::boites_vides() const {
	// les surchauffeurs déjà déchargés, pour que le dessin éteigne leur manomètre
	PackedFloat32Array out;
	for (int bi : surchauffesVides) {
		const Boite &b = boxes[bi];
		out.push_back((b.minX + b.maxX) / 2);
		out.push_back((b.minY + b.maxY) / 2);
	}
	return out;
}

PackedFloat32Array SolveurJeu::saturation_eponges() const {
	PackedFloat32Array out;
	for (const EpongeSim &sp : sponges)
		for (float s : sp.saturation) out.push_back(std::min(1.0f, s / std::max(1, sp.capacite)));
	return out;
}

// Les réglages qu'un tableau change (params.ts) : glaceTir pour le mini-jeu
// des cibles, chill pour le vaisseau qui refroidit.
void SolveurJeu::regle(String nom, float valeur) {
	if (nom == "glaceTir") glaceTir = valeur;
	else if (nom == "chill") chill = valeur;
	else if (nom == "iceSlideDrag") iceSlideDrag = valeur;
	else if (nom == "dashBudgetMax") dashBudgetMax = int(valeur);
}

void SolveurJeu::_bind_methods() {
	ClassDB::bind_method(D_METHOD("regle", "nom", "valeur"), &SolveurJeu::regle);
	ClassDB::bind_method(D_METHOD("configure", "mini", "maxi"), &SolveurJeu::configure);
	ClassDB::bind_method(D_METHOD("pose_niveau", "boites", "eponges"), &SolveurJeu::pose_niveau);
	ClassDB::bind_method(D_METHOD("pose_puits", "puits"), &SolveurJeu::pose_puits);
	ClassDB::bind_method(D_METHOD("pose_chasses", "chasses"), &SolveurJeu::pose_chasses);
	ClassDB::bind_method(D_METHOD("disque", "cx", "cy", "nombre"), &SolveurJeu::disque);
	ClassDB::bind_method(D_METHOD("pas", "dt"), &SolveurJeu::pas);
	ClassDB::bind_method(D_METHOD("ejecte", "vise", "dt"), &SolveurJeu::ejecte);
	ClassDB::bind_method(D_METHOD("rassemble", "dt", "vers", "avec_point"), &SolveurJeu::rassemble);
	ClassDB::bind_method(D_METHOD("transfo_vapeur"), &SolveurJeu::transfo_vapeur);
	ClassDB::bind_method(D_METHOD("dash", "vise"), &SolveurJeu::dash);
	ClassDB::bind_method(D_METHOD("lance_eclat", "vise"), &SolveurJeu::lance_eclat);
	ClassDB::bind_method(D_METHOD("vortex", "c", "dt", "vie"), &SolveurJeu::vortex);
	ClassDB::bind_method(D_METHOD("aspiration_sortie", "c", "dt"), &SolveurJeu::aspiration_sortie);
	ClassDB::bind_method(D_METHOD("set_gel", "v"), &SolveurJeu::set_gel);
	ClassDB::bind_method(D_METHOD("set_vapeur", "v"), &SolveurJeu::set_vapeur);
	ClassDB::bind_method(D_METHOD("get_n"), &SolveurJeu::get_n);
	ClassDB::bind_method(D_METHOD("get_nb_joueur"), &SolveurJeu::get_nb_joueur);
	ClassDB::bind_method(D_METHOD("get_centre"), &SolveurJeu::get_centre);
	ClassDB::bind_method(D_METHOD("get_vitesse_corps"), &SolveurJeu::get_vitesse_corps);
	ClassDB::bind_method(D_METHOD("get_rayon"), &SolveurJeu::get_rayon);
	ClassDB::bind_method(D_METHOD("get_dash"), &SolveurJeu::get_dash);
	ClassDB::bind_method(D_METHOD("get_chauffe"), &SolveurJeu::get_chauffe);
	ClassDB::bind_method(D_METHOD("get_disperse"), &SolveurJeu::get_disperse);
	ClassDB::bind_method(D_METHOD("litres"), &SolveurJeu::litres);
	ClassDB::bind_method(D_METHOD("etat"), &SolveurJeu::etat);
	ClassDB::bind_method(D_METHOD("tampon_rendu", "taille", "echelle_vitesse", "etat"), &SolveurJeu::tampon_rendu);
	ClassDB::bind_method(D_METHOD("compte_etat", "etat"), &SolveurJeu::compte_etat);
	ClassDB::bind_method(D_METHOD("boites_vides"), &SolveurJeu::boites_vides);
	ClassDB::bind_method(D_METHOD("saturation_eponges"), &SolveurJeu::saturation_eponges);
}
