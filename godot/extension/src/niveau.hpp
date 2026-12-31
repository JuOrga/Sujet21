// LIRE UN TABLEAU DE L'ÉDITEUR : le pendant de parseLevel (src/game/levelIO.ts).
//
// C'est la porte par laquelle entrent les salles faites sur le site : mêmes
// bornes, mêmes valeurs par défaut, mêmes rejets. Écrit à la main (parseLevel
// lit de l'inconnu, ce que le traducteur ne sait pas typer), donc comparé
// champ à champ au jeu web sur toutes les salles connues (pont/parite.sh).
#pragma once
#include "genere.hpp"
#include "json.hpp"

namespace niveau {
using namespace js;
using namespace jeu;
using J = json::V;
typedef std::vector<std::string> Rejets;

inline double num(const J &v, double d = 0) { return v.t == J::NOMBRE && std::isfinite(v.n) ? v.n : d; }
inline double arrondi(double x) { return std::floor(x + 0.5); }
inline double borne(double x, double a, double b) { return std::max(a, std::min(b, x)); }
inline std::string str(const J &v, const char *d = "") { return v.t == J::TEXTE ? v.s : d; }
inline const std::vector<J> &liste(const J &v) { static const std::vector<J> vide; return v.t == J::LISTE ? v.l : vide; }

// JS compte en UTF-16 et coupe là : « 60 signes » n'est pas « 60 octets »
inline std::string coupe(const std::string &s, int n) {
	size_t i = 0; int u = 0;
	while (i < s.size()) {
		unsigned char c = (unsigned char)s[i]; int k = c < 0x80 ? 1 : c < 0xe0 ? 2 : c < 0xf0 ? 3 : 4, w = k == 4 ? 2 : 1;
		if (u + w > n) break;
		u += w; i += k;
	}
	return s.substr(0, std::min(i, s.size()));
}
inline std::string rogne(const std::string &s) {
	auto blanc = [&](size_t i, int sens) -> size_t { // octets d'un blanc en i (sens 1) ou finissant en i (sens -1)
		unsigned char c = (unsigned char)s[i];
		if (c == ' ' || (c >= 9 && c <= 13)) return 1;
		if (sens > 0) { if (c == 0xc2 && i + 1 < s.size() && (unsigned char)s[i + 1] == 0xa0) return 2; if (c == 0xe2 && s.compare(i, 3, "\xe2\x80\xaf") == 0) return 3; }
		else { if (c == 0xa0 && i >= 1 && (unsigned char)s[i - 1] == 0xc2) return 2; if (c == 0xaf && i >= 2 && s.compare(i - 2, 3, "\xe2\x80\xaf") == 0) return 3; }
		return 0;
	};
	size_t a = 0, b = s.size();
	while (a < b) { size_t k = blanc(a, 1); if (!k) break; a += k; }
	while (b > a) { size_t k = blanc(b - 1, -1); if (!k) break; b -= k; }
	return s.substr(a, b - a);
}
inline Str ouRien(const std::string &s) { return s.empty() ? Str() : Str(s); }
inline bool materiau(double m) { return m == MAT_WALL || m == MAT_HYDROPHILE || m == MAT_HYDROPHOBE || m == MAT_FROID || m == MAT_GRILLE || m == MAT_CHAUD || m == MAT_MEMBRANE || m == MAT_RIDEAU || m == MAT_SURCHAUFFEUR || m == MAT_MIROIR || m == MAT_VIDE || m == MAT_BAIE; }
template <class T> void rect(const P<T> &r, const J &o) {
	double ax = num(o["minX"]), ay = num(o["minY"]), bx = num(o["maxX"]), by = num(o["maxY"]);
	r->minX = std::min(ax, bx); r->minY = std::min(ay, by); r->maxX = std::max(ax, bx); r->maxY = std::max(ay, by);
}
template <class T> bool vide(const P<T> &r) { return r->maxX - r->minX < 1 || r->maxY - r->minY < 1; }

// ce qu'une surface et une cachette ont en commun : forme et rotation
inline void forme(const P<O_ObstacleBox> &b, const J &o, double derniere) {
	double angle = num(o["angle"]), f = arrondi(num(o["forme"], FORME_RECT));
	double p0 = num(o["p0"], f == FORME_ARC ? ARC_EPAISSEUR_DEFAUT : 0), p1 = num(o["p1"], ARC_OUVERTURE_DEFAUT), p2 = arrondi(num(o["p2"]));
	if (angle != 0) b->angle = borne(angle, -180, 180);
	if (f > FORME_RECT && f <= derniere) b->forme = f;
	if (f == FORME_COIN && arrondi(p0) != 0) b->p0 = std::fmod(std::fmod(arrondi(p0), 4) + 4, 4);
	if (f == FORME_ARC && p0 != ARC_EPAISSEUR_DEFAUT) b->p0 = borne(p0, 0.08, 1);
	if (f == FORME_ARC && p1 != ARC_OUVERTURE_DEFAUT) b->p1 = borne(p1, 15, 180);
	if (f == FORME_COQUE && derniere >= FORME_COQUE) { b->p0 = borne(arrondi(p0), 0, 127); b->p1 = borne(arrondi(p1), 0, 1023); }
	if (f == FORME_ARC && p2 != 0) b->p2 = borne(p2, 0, 2);
}
inline P<O_ObstacleBox> surface(const J &o) {
	double m = num(o["material"], MAT_WALL);
	if (!materiau(m)) return nul;
	auto b = neuf<O_ObstacleBox>();
	rect(b, o); b->material = m;
	double aura = num(o["aura"], 1), skin = arrondi(num(o["skin"])), sens = arrondi(num(o["sens"])), f = arrondi(num(o["forme"], FORME_RECT));
	forme(b, o, FORME_COQUE);
	if (aura != 1 && m == MAT_CHAUD) b->aura = borne(aura, 0.25, 4);
	if ((sens == 1 || sens == 2) && (m == MAT_FROID || m == MAT_CHAUD || m == MAT_SURCHAUFFEUR) && f == 0) b->sens = sens;
	if (skin > 0 && m == MAT_WALL && f == FORME_RECT) b->skin = std::min(9.0, skin);
	return vide(b) ? P<O_ObstacleBox>() : b;
}
inline bool regle(const J &q, Str &r) { if (q["regle"].texteEgal("et") || q["regle"].texteEgal("ouex")) { r = Str(q["regle"].s); return true; } return false; }
inline bool couleur(const std::string &c) { if (c.size() != 7 || c[0] != '#') return false; for (int i = 1; i < 7; i++) if (!isxdigit((unsigned char)c[i])) return false; return true; }

inline P<O_WorldLabel> etiquette(const J &o) {
	std::string brut = str(o["text"]), t;
	for (size_t i = 0; i < brut.size(); i++) {
		unsigned char c = (unsigned char)brut[i];
		if (c == '\r') { t += '\n'; if (i + 1 < brut.size() && brut[i + 1] == '\n') i++; }
		else if (c == '\n' || (c >= 32 && c != 127)) t += (char)c;
	}
	// un texte à paliers (« §1 », « [mot] ») porte trois versions : plus long
	bool paliers = false, debut = true;
	for (size_t i = 0; i < brut.size(); i++) {
		if (brut[i] == '[' && (i == 0 || brut[i - 1] != '\\')) paliers = true;
		if (debut && brut.compare(i, 2, "\xc2\xa7") == 0 && i + 2 < brut.size() && brut[i + 2] >= '1' && brut[i + 2] <= '3') paliers = true;
		if (brut[i] == '\n') debut = true; else if (!isspace((unsigned char)brut[i])) debut = false;
	}
	t = rogne(coupe(t, paliers ? 600 : 120));
	P<O_picto> pic;
	const J &p = o["picto"];
	if (couleur(str(p["couleur"]))) {
		auto note = [&](const char *k) { return borne(arrondi(num(p[k])), 0, 3); };
		pic = neuf<O_picto>(); pic->couleur = Str(str(p["couleur"])); pic->eau = note("eau"); pic->glace = note("glace"); pic->vapeur = note("vapeur");
	}
	if (t.empty() && !pic) return nul;
	auto l = neuf<O_WorldLabel>();
	std::string ton = str(o["tone"], "mur"); bool connu = false;
	for (const char *k : { "mur", "phile", "phobe", "eponge", "froid", "grille", "sas", "chaud" }) if (ton == k) connu = true;
	l->x = num(o["x"]); l->y = num(o["y"]); l->text = Str(t); l->cle = ouRien(rogne(coupe(str(o["cle"]), 48))); l->tone = Str(connu ? ton : "mur"); l->picto = pic;
	if (str(o["rang"]) == "secteur") l->rang = Str("secteur");
	if (str(o["scene"]) == "vitre") l->scene = Str("vitre");
	return l;
}

inline P<O_LevelDef> lit(const J &o, Rejets &rejets) {
	if (o.t != J::OBJET) { rejets.push_back("le document n’est pas un objet JSON"); return nul; }
	auto level = neuf<O_LevelDef>();
	const J &b = o["bounds"];
	auto bounds = neuf<O_Bounds>();
	bounds->minX = num(b["minX"], -1200); bounds->minY = num(b["minY"], -750); bounds->maxX = num(b["maxX"], 1200); bounds->maxY = num(b["maxY"], 750);
	if (bounds->maxX - bounds->minX < 200 || bounds->maxY - bounds->minY < 200) { rejets.push_back("la cuve est trop petite (200 u minimum de côté)"); return nul; }
	level->bounds = bounds;
	level->name = Str(coupe(str(o["name"], "Sans titre"), 60));
	std::string code = rogne(coupe(str(o["code"], "21-?"), 16)), haut = code;
	for (char &c : haut) c = (char)toupper((unsigned char)c);
	if (haut.rfind("HUB", 0) == 0 && haut.find_first_not_of("0123456789", 3) == std::string::npos) code = haut;
	level->code = Str(code);
	level->journal = Str(str(o["journal"]));
	level->figure = ouRien(str(o["figure"]));

	const J &sp = o["spawn"], &ex = o["exit"];
	level->spawn = neuf<O_spawn>();
	level->spawn->x = num(sp["x"], bounds->minX + 250); level->spawn->y = num(sp["y"]); level->spawn->n = borne(arrondi(num(sp["n"], 900)), 50, 3000);
	level->exit = neuf<O_exit>();
	level->exit->minX = num(ex["minX"], bounds->maxX - 160); level->exit->minY = num(ex["minY"], -120);
	level->exit->maxX = num(ex["maxX"], bounds->maxX - 20); level->exit->maxY = num(ex["maxY"], 120);

	level->boxes = neuf<Arr<P<O_ObstacleBox>>>(); level->sponges = neuf<Arr<P<O_SpongeDef>>>(); level->labels = neuf<Arr<P<O_WorldLabel>>>();
	for (const J &r : liste(o["boxes"])) { auto x = surface(r); if (x) level->boxes->push(x); else rejets.push_back("une surface a été écartée (matériau inconnu ou taille nulle)"); }
	for (const J &r : liste(o["sponges"])) {
		double c = arrondi(num(r["cols"])), l = arrondi(num(r["rows"]));
		if (c < 1 || l < 1) { rejets.push_back("une éponge a été écartée (grille vide)"); continue; }
		auto s = neuf<O_SpongeDef>(); s->minX = num(r["minX"]); s->minY = num(r["minY"]); s->cols = c; s->rows = l;
		s->cellSize = std::max(4.0, num(r["cellSize"], 24)); s->capacityPerCell = std::max(1.0, arrondi(num(r["capacityPerCell"], 5)));
		level->sponges->push(s);
	}
	auto zones = neuf<Arr<P<O_ZoneDef>>>();
	for (const J &r : liste(o["zones"])) {
		auto z = neuf<O_ZoneDef>(); rect(z, r);
		std::string f = str(r["force"], "libre");
		z->force = Str(f == "eau" || f == "glace" || f == "vapeur" ? f : "libre");
		z->label = ouRien(str(r["label"])); z->cine = ouRien(coupe(rogne(str(r["cine"])), 24)); z->sequence = ouRien(coupe(rogne(str(r["sequence"])), 24));
		if (vide(z)) rejets.push_back("une zone a été écartée (taille nulle)"); else zones->push(z);
	}
	if (zones->length()) level->zones = zones;
	for (const J &r : liste(o["labels"])) { auto l = etiquette(r); if (l) level->labels->push(l); else rejets.push_back("une étiquette a été écartée (texte vide)"); }

	if (o["par"].estLa()) level->par = std::max(1.0, arrondi(num(o["par"], 3)));
	if (o["ambiante"].estLa()) level->ambiante = borne(num(o["ambiante"], 0.52), 0, 1);
	if (o["brume"].estLa()) level->brume = borne(num(o["brume"]), 0, 1);
	if (o["dashBudget"].estLa()) level->dashBudget = std::max(0.0, arrondi(num(o["dashBudget"], 3)));
	level->plafond = ouRien(coupe(rogne(str(o["plafond"])), 24));
	level->ambiance = ouRien(str(o["ambiance"]));
	if (o["etats"].texteEgal("libres")) level->etats = Str("libres");
	if (o["exige"].t == J::LISTE) { level->exige = neuf<Arr<Str>>(); for (const J &e : o["exige"].l) if (e.texteEgal("glace") || e.texteEgal("vapeur")) level->exige->push(Str(e.s)); }
	if (o["cartes"].t == J::LISTE) { auto c = neuf<Arr<Str>>(); for (const J &e : o["cartes"].l) if (e.t == J::TEXTE) { Str id(rogne(e.s)); if (id.length() && !c->includes(id)) c->push(id); } if (c->length()) level->cartes = c; }
	level->raccourciVers = ouRien(coupe(str(o["raccourciVers"]), 16));
	level->biome = ouRien(rogne(str(o["biome"])));
	level->cineAvant = ouRien(coupe(rogne(str(o["cineAvant"])), 24));
	level->cineApres = ouRien(coupe(rogne(str(o["cineApres"])), 24));
	level->sequence = ouRien(coupe(rogne(str(o["sequence"])), 24));

	auto decals = neuf<Arr<P<O_DecalDef>>>();
	for (const J &r : liste(o["decals"])) {
		bool connu = false;
		for (const char *k : { "tuyaux", "vanne", "ecran-off", "ecran-on", "fiole-pleine", "fiole-vide", "serre-ble-nain", "serre-rampe", "serre-rampe-a", "hub-eclairage", "hub-table-depart", "hub-mur-records", "hub-bac-sable", "hub-distillateur" }) if (r["kind"].texteEgal(k)) connu = true;
		auto d = neuf<O_DecalDef>(); d->x = num(r["x"]); d->y = num(r["y"]); d->w = num(r["w"]); d->h = num(r["h"]);
		if (!connu || d->w <= 0 || d->h <= 0) { rejets.push_back("un décal a été écarté (sorte inconnue ou taille nulle)"); continue; }
		d->kind = Str(r["kind"].s); d->flip = r["flip"].t == J::BOOL && r["flip"].b;
		if (r["fade"].t == J::NOMBRE) d->fade = borne(r["fade"].n, 0, 1);
		decals->push(d);
	}
	if (decals->length()) level->decals = decals;

	auto lasers = neuf<Arr<P<O_LaserDef>>>();
	for (const J &r : liste(o["lasers"])) {
		double a = num(r["angle"], PASNOMBRE);
		if (a != a) { rejets.push_back("un émetteur laser a été écarté (angle manquant)"); continue; }
		auto l = neuf<O_LaserDef>(); l->x = num(r["x"]); l->y = num(r["y"]); l->angle = std::fmod(std::fmod(a, 360) + 360, 360);
		lasers->push(l);
	}
	if (lasers->length()) level->lasers = lasers;

	auto cibles = neuf<Arr<P<O_CibleDef>>>();
	for (const J &r : liste(o["cibles"])) {
		auto c = neuf<O_CibleDef>(); c->x = num(r["x"]); c->y = num(r["y"]); c->r = std::max(8.0, num(r["r"], 26));
		for (const char *m : { "nor", "maintien", "bascule", "memoire", "efface" }) if (r["mode"].texteEgal(m)) c->mode = Str(m);
		double canal = arrondi(num(r["canal"])); if (canal >= 1) c->canal = canal;
		cibles->push(c);
	}
	if (cibles->length()) level->cibles = cibles;

	auto portes = neuf<Arr<P<O_PorteDef>>>();
	for (const J &q : liste(o["portes"])) {
		auto p = neuf<O_PorteDef>(); rect(p, q);
		if (q["canal"].estLa()) { double c = arrondi(num(q["canal"], 1)); p->canal = c >= 1 ? c : -1; }
		else { double i = arrondi(num(q["cible"])); P<O_CibleDef> c = i < 0 ? P<O_CibleDef>() : cibles->at((I)i); p->canal = i < 0 ? -1 : c && !estNul(c->canal) ? c->canal : i + 1; }
		regle(q, p->regle);
		if (q["repos"].texteEgal("ouverte")) p->repos = Str("ouverte");
		if (q["materialisation"].texteEgal("rideau") || q["materialisation"].texteEgal("eventail")) {
			p->materialisation = Str(q["materialisation"].s);
			if (q["sens"].estLa()) { double s = arrondi(num(q["sens"], PORTE_SENS_DEFAUT)); s = std::fmod(std::fmod(s + 180, 360) + 360, 360) - 180; p->sens = s == -180 ? 180 : s; }
			if (q["pivot"].estLa()) p->pivot = borne(arrondi(num(q["pivot"])), 0, 7);
			if (q["horaire"].t == J::BOOL && q["horaire"].b) p->horaire = true;
			if (num(q["allure"]) > 0) p->allure = std::max(1.0, arrondi(num(q["allure"])));
		}
		if (vide(p)) { rejets.push_back("une porte a été écartée (taille nulle)"); continue; }
		portes->push(p);
	}
	if (portes->length()) level->portes = portes;

	auto chasses = neuf<Arr<P<O_ChasseDef>>>();
	for (const J &q : liste(o["chasses"])) {
		auto c = neuf<O_ChasseDef>(); rect(c, q); c->angle = arrondi(num(q["angle"]));
		if (num(q["allure"]) > 0) c->allure = arrondi(num(q["allure"]));
		if (q["canal"].estLa()) { double n = arrondi(num(q["canal"])); if (n >= 1) c->canal = n; else if (n < 0) c->canal = -1; }
		regle(q, c->regle);
		if (num(q["duree"]) > 0) c->duree = num(q["duree"]);
		if (vide(c)) { rejets.push_back("une chasse a été écartée (taille nulle)"); continue; }
		chasses->push(c);
	}
	if (chasses->length()) level->chasses = chasses;

	if (sp["impulsion"].estLa()) {
		const J &i = sp["impulsion"]; double v = arrondi(num(i["vitesse"]));
		if (i.t == J::OBJET && v > 0) { auto m = neuf<O_ImpulsionDef>(); m->angle = arrondi(num(i["angle"])); m->vitesse = v; level->spawn->impulsion = m; }
		else rejets.push_back("l’impulsion de départ a été écartée");
	}

	auto puits = neuf<Arr<P<O_PuitsDef>>>();
	for (const J &q : liste(o["puits"])) {
		auto p = neuf<O_PuitsDef>(); p->x = num(q["x"], PASNOMBRE); p->y = num(q["y"], PASNOMBRE);
		if (p->x != p->x || p->y != p->y) { rejets.push_back("un puits a été écarté (centre illisible)"); continue; }
		if ((q["rayon"].estLa() && num(q["rayon"]) <= 0) || (q["force"].estLa() && num(q["force"]) <= 0)) { rejets.push_back("un puits a été écarté (rayon ou force nuls)"); continue; }
		if (q["force"].estLa()) p->force = arrondi(num(q["force"]));
		if (q["rayon"].estLa()) p->rayon = arrondi(num(q["rayon"]));
		if (num(q["portee"]) > 0) p->portee = arrondi(num(q["portee"]));
		puits->push(p);
	}
	if (puits->length()) level->puits = puits;

	auto mires = neuf<Arr<P<O_MireDef>>>();
	for (const J &q : liste(o["mires"])) {
		auto m = neuf<O_MireDef>(); m->x = num(q["x"], PASNOMBRE); m->y = num(q["y"], PASNOMBRE);
		if (m->x != m->x || m->y != m->y) { rejets.push_back("une mire a été écartée (centre illisible)"); continue; }
		m->r = std::max(8.0, arrondi(num(q["r"], 70))); m->points = std::max(1.0, arrondi(num(q["points"], 10)));
		mires->push(m);
	}
	if (mires->length()) level->mires = mires;

	auto coupelles = neuf<Arr<P<O_CoupelleDef>>>();
	for (const J &q : liste(o["coupelles"])) {
		auto c = neuf<O_CoupelleDef>(); c->x = num(q["x"], PASNOMBRE); c->y = num(q["y"], PASNOMBRE);
		if (c->x != c->x || c->y != c->y) { rejets.push_back("une coupelle a été écartée (centre illisible)"); continue; }
		c->r = std::max(8.0, arrondi(num(q["r"], 60))); c->seuil = bornerSeuil(num(q["seuil"], 0.1)); c->canal = std::max(1.0, arrondi(num(q["canal"], 1)));
		if (q["aspiration"].estLa()) c->aspiration = bornerAspiration(num(q["aspiration"], PASNOMBRE));
		coupelles->push(c);
	}
	if (coupelles->length()) level->coupelles = coupelles;

	// Les réglages : seules les clés du banc, finies. Un mini-jeu porte les
	// siens, posés par-dessus ; sa règle du jeu, elle, n'est pas reprise ici.
	auto regles = [&](const J &src, P<O_SimParams> &dans) {
		if (src.t != J::OBJET) return;
		auto banc = DEFAULT_PARAMS;
		struct Connu { const char *k; bool oui = false; void champ(const char *n, double &d) { if (!strcmp(n, k) && !estNul(d)) oui = true; } };
		struct Pose { const char *k; double x; void champ(const char *n, double &d) { if (!strcmp(n, k)) d = x; } };
		for (auto &e : src.o) {
			Connu c{ e.first.c_str() }; banc->visite(c);
			if (!c.oui || e.second.t != J::NOMBRE) { rejets.push_back("un réglage a été écarté (" + e.first + ")"); continue; }
			if (!dans) dans = neuf<O_SimParams>();
			Pose p{ e.first.c_str(), e.second.n }; dans->visite(p);
		}
	};
	regles(o["reglages"], level->reglages);
	if (o["minijeu"].t == J::OBJET) { regles(o["minijeu"]["reglages"], level->reglages); rejets.push_back("la règle du mini-jeu (" + str(o["minijeu"]["type"], "?") + ") n’est pas encore reprise en 3D"); }

	auto caches = neuf<Arr<P<O_ObstacleBox>>>();
	for (const J &q : liste(o["caches"])) {
		auto c = neuf<O_ObstacleBox>(); rect(c, q); forme(c, q, FORME_ARC);
		if (q["style"].texteEgal("paroi")) c->style = Str("paroi");
		if (vide(c)) { rejets.push_back("une cachette a été écartée (taille nulle)"); continue; }
		caches->push(c);
	}
	if (caches->length()) level->caches = caches;

	auto condensats = neuf<Arr<P<O_CondensatPose>>>();
	for (const J &q : liste(o["condensats"])) { auto c = neuf<O_CondensatPose>(); c->x = num(q["x"]); c->y = num(q["y"]); c->cl = borne(arrondi(num(q["cl"], 6)), 1, 200); condensats->push(c); }
	if (condensats->length()) level->condensats = condensats;
	if (o["fiole"].t == J::OBJET) { level->fiole = neuf<O_fiole>(); level->fiole->x = num(o["fiole"]["x"]); level->fiole->y = num(o["fiole"]["y"]); }

	auto structures = neuf<Arr<P<O_StructureDef>>>();
	for (const J &t : liste(o["structures"])) {
		double type = arrondi(num(t["type"], STRUCT_CHAMBRE));
		if (type != STRUCT_CHAMBRE && type != STRUCT_COULOIR) { rejets.push_back("structure de sorte inconnue écartée"); continue; }
		auto s = neuf<O_StructureDef>(); s->type = type; rect(s, t);
		bool couloir = type == STRUCT_COULOIR;
		if (t["ep"].estLa()) s->ep = borne(arrondi(num(t["ep"], 40)), EP_MIN, EP_MAX);
		if (t["chanfrein"].estLa() && !couloir) s->chanfrein = borne(num(t["chanfrein"], 0.25), 0, CHANFREIN_MAX);
		if (t["angle"].estLa()) { double a = borne(num(t["angle"]), -180, 180); if (a != 0) s->angle = a; }
		if (couloir && t["axe"].t == J::NOMBRE && (t["axe"].n == 0 || t["axe"].n == 1)) s->axe = t["axe"].n;
		if (couloir && t["raccord"].t == J::BOOL && !t["raccord"].b) s->raccord = false;
		if (t["ouvertures"].estLa()) s->ouvertures = borne(arrondi(num(t["ouvertures"])), 0, 15);
		if (t["porte"].estLa()) s->porte = borne(arrondi(num(t["porte"])), 0, 2000);
		if (couloir && t["bouchon"].estLa()) { double m = arrondi(num(t["bouchon"], MAT_WALL)); if (materiau(m)) s->bouchon = m; }
		if (t["material"].estLa()) { double m = arrondi(num(t["material"], MAT_WALL)); if (materiau(m) && m != MAT_WALL) s->material = m; }
		if (t["skin"].estLa()) { double k = arrondi(num(t["skin"])); if (k >= 0 && k <= 10) s->skin = k; }
		if (!structureViable(s)) { rejets.push_back("une structure sans intérieur a été écartée (coque trop épaisse)"); continue; }
		structures->push(s);
	}
	if (structures->length()) level->structures = structures;
	if (o["coque"].texteEgal("structures")) level->coque = Str("structures");
	if (o["raccords"].texteEgal("aucun")) level->raccords = Str("aucun");

	auto eclats = neuf<Arr<P<O_EclatPose>>>();
	for (const J &q : liste(o["eclats"])) { auto e = neuf<O_EclatPose>(); e->x = num(q["x"]); e->y = num(q["y"]); e->memoire = borne(arrondi(num(q["memoire"], 2)), 1, 99); eclats->push(e); }
	if (eclats->length()) level->eclats = eclats;

	auto rails = neuf<Arr<P<O_RailDef>>>();
	for (const J &q : liste(o["rails"])) {
		auto r = neuf<O_RailDef>(); r->points = neuf<Arr<P<O_points2>>>();
		for (const J &p : liste(q["points"])) { auto x = neuf<O_points2>(); x->x = num(p["x"]); x->y = num(p["y"]); r->points->push(x); }
		if (r->points->length() < 2) { rejets.push_back("un rail magnétique a été écarté (moins de 2 points)"); continue; }
		r->conduit = q["conduit"].t == J::BOOL && q["conduit"].b;
		rails->push(r);
	}
	if (rails->length()) level->rails = rails;

	auto lumieres = neuf<Arr<P<O_LumiereDef>>>();
	for (const J &q : liste(o["lumieres"])) {
		auto l = neuf<O_LumiereDef>(); l->x = num(q["x"]); l->y = num(q["y"]);
		double h = num(q["h"], 420), portee = num(q["portee"]), inten = num(q["intensite"], 1), taille = num(q["taille"], 1), longueur = num(q["longueur"], 260), angle = num(q["angle"]);
		std::string c = str(q["couleur"]); for (char &x : c) x = (char)tolower((unsigned char)x);
		if (h != 420) l->h = borne(h, 80, 2000);
		if (portee > 0) l->portee = borne(portee, 40, 8000);
		if (q["locale"].t == J::BOOL && q["locale"].b) l->locale = true;
		if (inten != 1) l->intensite = borne(inten, 0.2, 2);
		if (couleur(c) && c != "#ffffff") l->couleur = Str(c);
		if (q["corps"].t == J::BOOL && !q["corps"].b) l->corps = false;
		if (taille != 1) l->taille = borne(taille, 0, 3);
		if (q["forme"].texteEgal("bandeau")) {
			l->forme = Str("bandeau");
			if (longueur != 260) l->longueur = borne(longueur, 80, 1600);
			if (angle != 0) l->angle = std::fmod(std::fmod(angle, 360) + 360, 360);
		}
		if (q["direction"].t == J::NOMBRE) {
			l->direction = std::fmod(std::fmod(q["direction"].n, 360) + 360, 360);
			double ouv = num(q["ouverture"]); if (ouv > 0 && borne(ouv, 30, 300) != 180) l->ouverture = borne(ouv, 30, 300);
		}
		lumieres->push(l);
	}
	if (lumieres->length()) level->lumieres = lumieres;
	return level;
}
inline P<O_LevelDef> lit(const std::string &texte, Rejets &rejets) {
	bool ok; J j = json::lit(texte, &ok);
	if (!ok) { rejets.push_back("ce n’est pas du JSON lisible"); return nul; }
	// l'éditeur exporte le tableau nu ; un partage l'emballe parfois
	for (const char *k : { "level", "tableau", "niveau" }) if (j["bounds"].t != J::OBJET && j[k].t == J::OBJET) { J x = j[k]; j = x; break; }
	return lit(j, rejets);
}
} // namespace niveau
