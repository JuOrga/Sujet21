// LA PEAU DE L'EAU : un maillage tendu à chaque image sur les particules.
//
// Rien n'est ajouté ici : ni bosse, ni ride, ni bruit. Une bosse à l'écran est
// une bosse de la simulation. La densité est posée dans une grille creuse (des
// colonnes de 8 × 8 cases, seulement là où il y a de l'eau), puis la surface où
// elle passe à moitié est maillée par « surface nets » : un sommet par case
// traversée, au barycentre des coupures. Une vue de n'importe quel angle est
// donc juste, ce qu'une épaisseur ajoutée à une silhouette ne savait pas faire.
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <vector>

namespace surface {

struct Peau {
	std::vector<float> pos, nor, ep; // sommets et normales (unités du jeu : x, y, z), épaisseur sous le regard
	std::vector<int32_t> idx;
	float cell = 7.5f, s = 13, demi = 108;

	/** n particules ; `prend(i)` dit si elle est de l'eau ou de la glace ; ox..oz : l'œil. */
	template <class F> void tend(int n, const float *X, const float *Y, const float *Z, F prend, float ex, float ey, float ez) {
		pos.clear(); nor.clear(); ep.clear(); idx.clear(); qui.clear();
		float x0 = 1e9f, y0 = 1e9f, x1 = -1e9f, y1 = -1e9f;
		for (int i = 0; i < n; i++) if (prend(i)) { qui.push_back(i); x0 = std::min(x0, X[i]); x1 = std::max(x1, X[i]); y0 = std::min(y0, Y[i]); y1 = std::max(y1, Y[i]); }
		if (qui.empty() || !(x1 - x0 < 2e4f) || !(y1 - y0 < 2e4f)) return;
		const float GR = s * 2.25f, PR = std::max(s * 1.45f, cell * 2.75f), B = cell * L; // le noyau d'un grain dans la masse, et seul
		// la grille se cale sur le monde : sinon la surface frémit quand l'eau glisse
		gx = std::floor((x0 - GR - cell * 2) / B) * B; gy = std::floor((y0 - GR - cell * 2) / B) * B; gz = -std::ceil((demi + GR) / cell) * cell;
		bw = (int)((x1 + GR + cell * 2 - gx) / B) + 1; bh = (int)((y1 + GR + cell * 2 - gy) / B) + 1; nz = (int)(-2 * gz / cell) + 2; lot = L * L * nz;
		blocs.assign((size_t)bw * bh, -1); ordre.clear(); D.clear();
		serres(X, Y, Z, x0, y0, x1, y1);
		const float ic = 1 / cell;
		for (size_t k = 0; k < qui.size(); k++) {
			int i = qui[k]; float c = std::min(1.f, std::max(0.f, (serre[k] - 0.10f) / 0.28f)); c = c * c * (3 - 2 * c);
			float R = PR + (GR - PR) * c, plein = R * R * R * 0.957f / (s * s * s), w = 1 / std::max(1.25f, plein * std::min(1.f, serre[k] * 1.35f)), ir2 = 1 / (R * R);
			float px = (X[i] - gx) * ic, py = (Y[i] - gy) * ic, pz = (Z[i] - gz) * ic, rc = R * ic;
			int a0 = (int)std::ceil(px - rc), a1 = (int)(px + rc), b0 = (int)std::ceil(py - rc), b1 = (int)(py + rc), c0 = std::max(0, (int)std::ceil(pz - rc)), c1 = std::min(nz - 1, (int)(pz + rc));
			float rz[64]; for (int q = c0; q <= c1; q++) { float d = (q - pz) * cell; rz[q - c0] = d * d * ir2; }
			for (int bj = b0 >> 3; bj <= b1 >> 3; bj++) for (int bi = a0 >> 3; bi <= a1 >> 3; bi++) {
				float *d = &D[(size_t)bloc(bi, bj) * lot];
				for (int b = std::max(b0, bj * L); b <= std::min(b1, bj * L + L - 1); b++) { float dy = (b - py) * cell, ry = dy * dy * ir2;
					for (int a = std::max(a0, bi * L); a <= std::min(a1, bi * L + L - 1); a++) { float dx = (a - px) * cell, u = 1 - ry - dx * dx * ir2; if (u <= 0) continue;
						float *o = d + ((b & 7) * L + (a & 7)) * nz + c0; int m = c1 - c0 + 1;
						for (int q = 0; q < m; q++) { float v = u - rz[q]; v = v > 0 ? v : 0; o[q] += v * v * w; }
					} }
			}
		}
		maille(); lisse(); mesure(ex, ey, ez);
	}

private:
	static constexpr int L = 8; static constexpr float SEUIL = 0.46f;
	std::vector<int> qui, blocs, ordre; std::vector<float> D, serre, gros, P2, N2, W; std::vector<int32_t> V, bouts; float gx = 0, gy = 0, gz = 0; int bw = 0, bh = 0, nz = 0, lot = 0;

	int bloc(int i, int j) {
		int &b = blocs[(size_t)j * bw + i]; if (b < 0) { b = (int)ordre.size(); ordre.push_back(j * bw + i); D.resize(D.size() + lot, 0.f); } return b;
	}
	float lit(int a, int b, int c) const {
		if (a < 0 || b < 0 || c < 0 || c >= nz || (a >> 3) >= bw || (b >> 3) >= bh) return 0;
		int k = blocs[(size_t)(b >> 3) * bw + (a >> 3)]; return k < 0 ? 0 : D[(size_t)k * lot + ((b & 7) * L + (a & 7)) * nz + c];
	}
	/** Combien chacun est entouré, de 0 (seul) à 1 (au cœur) : un grain perdu
	 *  se dessine petit et rond, un grain de la masse s'y fond. */
	void serres(const float *X, const float *Y, const float *Z, float x0, float y0, float x1, float y1) {
		const float c = s * 1.6f, ic = 1 / c; const int w = (int)((x1 - x0) * ic) + 3, h = (int)((y1 - y0) * ic) + 3, d = (int)(2 * demi * ic) + 4; const float un = s * s * s / (c * c * c);
		gros.assign((size_t)w * h * d, 0.f); serre.resize(qui.size());
		auto passe = [&](bool pose) { for (size_t k = 0; k < qui.size(); k++) { int i = qui[k]; float a = (X[i] - x0) * ic + 0.5f, b = (Y[i] - y0) * ic + 0.5f, e = std::min((float)d - 1.01f, std::max(0.f, (Z[i] + demi) * ic + 0.5f)); int ia = (int)a, ib = (int)b, ie = (int)e; a -= ia; b -= ib; e -= ie; float t = 0;
			for (int q = 0; q < 8; q++) { float f = ((q & 1) ? a : 1 - a) * ((q & 2) ? b : 1 - b) * ((q & 4) ? e : 1 - e); float &g = gros[((size_t)(ib + ((q >> 1) & 1)) * w + ia + (q & 1)) * d + ie + (q >> 2)]; if (pose) g += f * un; else t += f * g; }
			if (!pose) serre[k] = t; } };
		passe(true); passe(false);
	}
	void maille() {
		V.assign(ordre.size() * (size_t)lot, -1); std::vector<float> &T = W; T.resize((size_t)(L + 1) * (L + 1) * nz);
		static const int AR[12][2] = { { 0, 1 }, { 2, 3 }, { 4, 5 }, { 6, 7 }, { 0, 2 }, { 1, 3 }, { 4, 6 }, { 5, 7 }, { 0, 4 }, { 1, 5 }, { 2, 6 }, { 3, 7 } };
		const size_t nb = ordre.size();
		for (size_t k = 0; k < nb; k++) {
			int bi = ordre[k] % bw, bj = ordre[k] / bw;
			for (int b = 0; b <= L; b++) for (int a = 0; a <= L; a++) {
				float *t = &T[(size_t)(b * (L + 1) + a) * nz]; int I = bi + (a >> 3), J = bj + (b >> 3), q = I < bw && J < bh ? blocs[(size_t)J * bw + I] : -1;
				if (q < 0) std::memset(t, 0, sizeof(float) * nz); else std::memcpy(t, &D[(size_t)q * lot + ((b & 7) * L + (a & 7)) * nz], sizeof(float) * nz);
			}
			for (int b = 0; b < L; b++) for (int a = 0; a < L; a++) {
				const float *t0 = &T[(size_t)(b * (L + 1) + a) * nz], *t1 = t0 + nz, *t2 = t0 + (L + 1) * nz, *t3 = t2 + nz;
				for (int c = 0; c + 1 < nz; c++) {
					int m = (t0[c] > SEUIL) + (t1[c] > SEUIL) + (t2[c] > SEUIL) + (t3[c] > SEUIL) + (t0[c + 1] > SEUIL) + (t1[c + 1] > SEUIL) + (t2[c + 1] > SEUIL) + (t3[c + 1] > SEUIL); if (m == 0 || m == 8) continue;
					const float f[8] = { t0[c], t1[c], t2[c], t3[c], t0[c + 1], t1[c + 1], t2[c + 1], t3[c + 1] }; float x = 0, y = 0, z = 0; int e = 0;
					for (auto &r : AR) { int p = r[0], q = r[1]; if ((f[p] > SEUIL) == (f[q] > SEUIL)) continue; float u = (SEUIL - f[p]) / (f[q] - f[p]);
						x += (p & 1) + u * ((q & 1) - (p & 1)); y += ((p >> 1) & 1) + u * (((q >> 1) & 1) - ((p >> 1) & 1)); z += (p >> 2) + u * ((q >> 2) - (p >> 2)); e++; }
					float ie = 1.f / e; x *= ie; y *= ie; z *= ie;
					float nx = -((f[1] - f[0]) * (1 - y) * (1 - z) + (f[3] - f[2]) * y * (1 - z) + (f[5] - f[4]) * (1 - y) * z + (f[7] - f[6]) * y * z), ny = -((f[2] - f[0]) * (1 - x) * (1 - z) + (f[3] - f[1]) * x * (1 - z) + (f[6] - f[4]) * (1 - x) * z + (f[7] - f[5]) * x * z), nn = -((f[4] - f[0]) * (1 - x) * (1 - y) + (f[5] - f[1]) * x * (1 - y) + (f[6] - f[2]) * (1 - x) * y + (f[7] - f[3]) * x * y);
					V[k * lot + (b * L + a) * nz + c] = (int32_t)(pos.size() / 3);
					pos.push_back(gx + (bi * L + a + x) * cell); pos.push_back(gy + (bj * L + b + y) * cell); pos.push_back(gz + (c + z) * cell); nor.push_back(nx); nor.push_back(ny); nor.push_back(nn);
				}
			}
		}
		auto som = [&](int a, int b, int c) -> int { int q = blocs[(size_t)(b >> 3) * bw + (a >> 3)]; return q < 0 ? -1 : V[(size_t)q * lot + ((b & 7) * L + (a & 7)) * nz + c]; };
		auto carre = [&](int p, int q, int r, int t, bool sens) { if (p < 0 || q < 0 || r < 0 || t < 0) return; if (sens) std::swap(q, t); const int32_t v[6] = { p, q, r, p, r, t }; idx.insert(idx.end(), v, v + 6); };
		for (size_t k = 0; k < nb; k++) {
			int A = (ordre[k] % bw) * L, B = (ordre[k] / bw) * L; const float *d = &D[k * lot];
			for (int b = 0; b < L; b++) for (int a = 0; a < L; a++) for (int c = 1; c + 1 < nz; c++) {
				int o = (b * L + a) * nz + c; bool in = d[o] > SEUIL; int X = A + a, Y = B + b;
				bool iz = d[o + 1] > SEUIL, ix = (a + 1 < L ? d[o + nz] : lit(X + 1, Y, c)) > SEUIL, iy = (b + 1 < L ? d[o + L * nz] : lit(X, Y + 1, c)) > SEUIL;
				if (in == iz && in == ix && in == iy) continue; if (X < 1 || Y < 1) continue;
				if (in != ix) carre(som(X, Y - 1, c - 1), som(X, Y, c - 1), som(X, Y, c), som(X, Y - 1, c), !in);
				if (in != iy) carre(som(X - 1, Y, c - 1), som(X - 1, Y, c), som(X, Y, c), som(X, Y, c - 1), !in);
				if (in != iz) carre(som(X - 1, Y - 1, c), som(X, Y - 1, c), som(X, Y, c), som(X - 1, Y, c), !in);
			}
		}
	}
	/** Deux coups de tension sur le maillage : le grain des particules
	 *  disparaît, les ondes, bien plus longues, restent. Le second repousse ce
	 *  que le premier a rétréci (Taubin), sinon les gouttes fondraient. */
	void lisse() {
		size_t n = pos.size(); if (!n) return;
		// chaque arête sert deux triangles, une fois dans chaque sens : la moitié suffit
		bouts.clear(); N2.assign(n / 3, 0.f); for (size_t t = 0; t < idx.size(); t += 3) for (int e = 0; e < 3; e++) { int a = idx[t + e], b = idx[t + (e + 1) % 3]; if (a < b) { bouts.push_back(a); bouts.push_back(b); N2[a] += 1; N2[b] += 1; } }
		for (float &c : N2) c = c > 0 ? 1 / c : 0;
		auto etale = [&](std::vector<float> &v, float k) {
			P2.assign(n, 0.f); float *o = P2.data(), *d = v.data();
			for (size_t t = 0; t < bouts.size(); t += 2) { int a = bouts[t] * 3, b = bouts[t + 1] * 3; o[a] += d[b]; o[a + 1] += d[b + 1]; o[a + 2] += d[b + 2]; o[b] += d[a]; o[b + 1] += d[a + 1]; o[b + 2] += d[a + 2]; }
			for (size_t i = 0, q = 0; q < n; i++, q += 3) { float c = N2[i]; if (c > 0) for (int e = 0; e < 3; e++) d[q + e] += k * (o[q + e] * c - d[q + e]); }
		};
		for (int t = 0; t < 5; t++) { etale(pos, 0.62f); etale(pos, -0.63f); }
		auto unit = [&] { for (size_t i = 0; i < n; i += 3) { float l = std::sqrt(nor[i] * nor[i] + nor[i + 1] * nor[i + 1] + nor[i + 2] * nor[i + 2]); l = l > 1e-9f ? 1 / l : 0; nor[i] *= l; nor[i + 1] *= l; nor[i + 2] *= l; } };
		// les normales sont celles du maillage lissé, pas celles de la grille
		std::fill(nor.begin(), nor.end(), 0.f);
		for (size_t t = 0; t < idx.size(); t += 3) { const float *a = &pos[idx[t] * 3], *b = &pos[idx[t + 1] * 3], *c = &pos[idx[t + 2] * 3]; float u[3] = { b[0] - a[0], b[1] - a[1], b[2] - a[2] }, v[3] = { c[0] - a[0], c[1] - a[1], c[2] - a[2] }, w[3] = { u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0] }; for (int e = 0; e < 3; e++) for (int q = 0; q < 3; q++) nor[idx[t + e] * 3 + q] += w[q]; }
		unit(); etale(nor, 0.6f); etale(nor, 0.6f); unit();
	}
	/** L'eau traversée sous le regard, sommet par sommet : c'est elle qui la teinte. */
	void mesure(float ex, float ey, float ez) {
		size_t n = pos.size() / 3; ep.resize(n); const float pas = cell * 1.5f, ic = 1 / cell;
		for (size_t i = 0; i < n; i++) {
			float x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], dx = x - ex, dy = y - ey, dz = z - ez, l = pas / std::sqrt(dx * dx + dy * dy + dz * dz + 1e-6f); dx *= l; dy *= l; dz *= l; float e = 0; int vide = 0;
			for (int k = 0; k < 40 && vide < 3; k++) { x += dx; y += dy; z += dz; float f = lit((int)((x - gx) * ic + 0.5f), (int)((y - gy) * ic + 0.5f), (int)((z - gz) * ic + 0.5f)); if (f > SEUIL * 0.6f) { e += std::min(1.f, (f - SEUIL * 0.6f) * 4); vide = 0; } else vide++; }
			ep[i] = e * pas;
		}
		// le pas de la marche laisse des marches : on les fond
		for (int t = 0; t < 2; t++) { P2.assign(n, 0.f); for (size_t q = 0; q < bouts.size(); q += 2) { int a = bouts[q], b = bouts[q + 1]; P2[a] += ep[b]; P2[b] += ep[a]; } for (size_t i = 0; i < n; i++) if (N2[i] > 0) ep[i] += 0.6f * (P2[i] * N2[i] - ep[i]); }
	}
};

} // namespace surface
