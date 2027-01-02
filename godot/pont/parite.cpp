// LE BANC DE PARITÉ, côté C++ : la réplique exacte de parite.ts.
#include "../extension/src/niveau.hpp"
#include <chrono>
#include <fstream>
#include <iostream>
#include <sstream>
using namespace jeu;
using namespace js;

static std::string lisFichier(const std::string &f) { std::ifstream i(f, std::ios::binary); std::stringstream s; s << i.rdbuf(); return s.str(); }

static P<O_Commandes> commandes(const P<Partie> &p, int image, int graine) {
	double t = image / 60.0 + graine * 0.37, x = p->sim->stats->centroidX, y = p->sim->stats->centroidY;
	double a = std::floor(t / 1.7) * 2.399 + graine;
	int phase = image % 420;
	Str d("");
	if (phase == 120) d = Str("glace");
	if (phase == 210) d = Str("eau");
	if (phase == 230) d = Str("vapeur");
	if (phase == 360) d = Str("eau");
	if (d == Str("eau")) d = p->etat() == Str("eau") ? Str("") : p->etat();
	auto c = neuf<O_Commandes>();
	c->viseX = x + mCos(a) * 300; c->viseY = y + mSin(a) * 300;
	c->appuie = image % 50 < 28; c->centre = image % 700 > 660; c->demande = d;
	c->glaceTenue = phase >= 120 && phase < 150;
	c->secondAppuis = std::floor((image + 25) / 45.0); c->secondBas = (image + 25) % 45 < 24;
	c->secondX = x + mCos(a + 0.7) * 260; c->secondY = y + mSin(a + 0.7) * 260;
	return c;
}
static P<Arr<Str>> mots(std::initializer_list<const char *> l) { auto r = neuf<Arr<Str>>(); for (auto x : l) r->push(Str(x)); return r; }

int main(int argc, char **argv) {
	std::string mode = argv[1]; std::ifstream liste(argv[2]); std::ofstream s(argv[3]); s.precision(17);
	int IMAGES = getenv("IMAGES") ? atoi(getenv("IMAGES")) : 600;
	P<Arr<Str>> CARTES[3] = { mots({}), mots({ "tuyere", "patins-de-givre", "buse-calibree", "eclateur" }), mots({ "bascule-rapide", "gueule-ouverte", "sur-regime", "tamis-fin" }) };
	P<Arr<Str>> GESTES[5] = { mots({}), mots({ "dash", "crampon", "virage", "boulet", "mue", "coque", "reveil" }), mots({ "filament", "fissure", "souffle", "grappin", "courant", "cale" }), mots({ "part", "eclat", "aspiration", "ancrage", "reveil", "charge", "precipitation" }), mots({ "miroir", "crampon", "virage", "lacet", "capsule", "detente", "fissure2" }) };
	std::string f; int k = getenv("K") ? atoi(getenv("K")) : 0; double ms = 0; long pas = 0;
	for (; std::getline(liste, f); k++) {
		niveau::Rejets rejets;
		auto level = niveau::lit(lisFichier(f), rejets);
		if (!level) { s << "N " << k << " null\n"; continue; }
		s << "N " << k << " " << json::ecrit(level) << "\n";
		if (mode == "niveaux") continue;
		auto p = neuf<Partie>(level, k % 5 == 4 ? DEFAULT_PARAMS : reglages3D(DEFAULT_PARAMS), CARTES[k % 3], GESTES[k % 5], mots({}), 1.0, k % 4 == 3);
		auto t0 = std::chrono::steady_clock::now();
		for (int i = 0; i < IMAGES; i++) {
			p->image(1.0 / 60, commandes(p, i, k));
			pas += (long)p->pasFaits;
			if (getenv("TRACE")) {
				auto m = p->sim;
				auto S = [&](auto a) { double t = 0; for (int j = 0; j < m->count; j++) t += (double)a->d[j] * (1 + (j % 7)); return t; };
				s << "T " << i << " " << (double)m->count << " " << S(m->posX) << " " << S(m->posY) << " " << S(m->velX) << " " << S(m->velY) << " " << S(m->frost) << " " << S(m->vapor) << " " << S(m->ionise) << " " << S(m->cooldown) << " " << S(m->density) << " " << S(m->contactTime) << " " << S(m->contactNX) << " " << S(m->contactNY) << " " << S(m->contactVn) << " " << S(m->lambda) << " " << S(m->dpX) << " " << S(m->dpY) << " " << S(m->frozen) << " " << S(m->gaseous) << " " << S(m->kind) << " " << S(m->labels) << "\n";
			}
			if (i % 30 == 29 || i < 5) {
				auto m = p->sim; double sx = 0, sy = 0, sv = 0, e = 0, av = 0, vu = 0;
				for (int j = 0; j < m->count; j++) { sx += m->posX->d[j]; sy += m->posY->d[j]; sv += std::fabs((double)m->velX->d[j]) + std::fabs((double)m->velY->d[j]); e += m->frozen->d[j] + 3 * m->gaseous->d[j] + 7 * m->kind->d[j]; }
				for (auto x : p->portesAvance->v) av += x;
				for (auto v : p->vues->v) vu += v->points->length() + v->points->at(v->points->length() - 1)->x;
				s << "P " << k << " " << i << " " << (double)m->count << " " << (double)m->playerCount << " " << sx << " " << sy << " " << sv << " " << e << " " << (double)m->swallowed << " " << p->temps << " " << av << " " << vu << " " << (double)m->dashBudget << " " << p->condensatCl << " " << p->gagne << " " << p->perdu << " " << p->spent << "\n";
			}
		}
		ms += std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
	}
	std::cout << "C++ : " << k << " salles, " << pas << " pas, " << ms / std::max(1L, pas) << " ms par pas\n";
}
