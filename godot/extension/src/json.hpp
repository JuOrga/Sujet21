// UN LECTEUR DE JSON, et l'écriture des objets du jeu : de quoi lire un
// tableau sorti de l'éditeur sans passer par Godot (le banc de parité tourne
// seul, en ligne de commande).
#pragma once
#include "js.hpp"
#include <map>

namespace json {
using js::I;

struct V {
	enum { RIEN, NUL, BOOL, NOMBRE, TEXTE, LISTE, OBJET } t = RIEN;
	bool b = false;
	double n = 0;
	std::string s;
	std::vector<V> l;
	std::vector<std::pair<std::string, V>> o; // l'ordre des clés est gardé
	const V &operator[](const char *k) const {
		static const V vide;
		// une clé répétée : la dernière gagne, comme JSON.parse
		for (size_t i = o.size(); i-- > 0;) if (o[i].first == k) return o[i].second;
		return vide;
	}
	bool estLa() const { return t != RIEN; }
	bool texteEgal(const char *x) const { return t == TEXTE && s == x; }
};

struct Lecteur {
	const char *p, *f;
	bool ok = true;
	void blancs() { while (p < f && (*p == ' ' || *p == '\n' || *p == '\r' || *p == '\t')) p++; }
	bool mange(char c) { blancs(); if (p < f && *p == c) { p++; return true; } return false; }
	static void utf8(std::string &r, unsigned u) {
		if (u < 0x80) r += (char)u;
		else if (u < 0x800) { r += (char)(0xc0 | u >> 6); r += (char)(0x80 | (u & 63)); }
		else if (u < 0x10000) { r += (char)(0xe0 | u >> 12); r += (char)(0x80 | (u >> 6 & 63)); r += (char)(0x80 | (u & 63)); }
		else { r += (char)(0xf0 | u >> 18); r += (char)(0x80 | (u >> 12 & 63)); r += (char)(0x80 | (u >> 6 & 63)); r += (char)(0x80 | (u & 63)); }
	}
	unsigned hex4() { unsigned u = 0; for (int i = 0; i < 4 && p < f; i++, p++) { char c = *p; u = u * 16 + (c <= '9' ? c - '0' : (c | 32) - 'a' + 10); } return u; }
	std::string texte() {
		std::string r;
		while (p < f && *p != '"') {
			if (*p != '\\') { r += *p++; continue; }
			if (++p >= f) break;
			char c = *p++;
			switch (c) {
				case 'n': r += '\n'; break;
				case 't': r += '\t'; break;
				case 'r': r += '\r'; break;
				case 'b': r += '\b'; break;
				case 'f': r += '\f'; break;
				case 'u': {
					unsigned u = hex4();
					if (u >= 0xd800 && u < 0xdc00 && p + 1 < f && p[0] == '\\' && p[1] == 'u') { p += 2; u = 0x10000 + ((u - 0xd800) << 10) + (hex4() - 0xdc00); }
					utf8(r, u);
				} break;
				default: r += c;
			}
		}
		if (p < f) p++; else ok = false;
		return r;
	}
	V valeur(int prof = 0) {
		V v; blancs();
		if (p >= f || prof > 60) { ok = false; return v; }
		if (*p == '{') {
			p++; v.t = V::OBJET;
			if (mange('}')) return v;
			do {
				if (!mange('"')) { ok = false; return v; }
				std::string k = texte();
				if (!mange(':')) { ok = false; return v; }
				v.o.push_back({ k, valeur(prof + 1) });
			} while (ok && mange(','));
			if (!mange('}')) ok = false;
		} else if (*p == '[') {
			p++; v.t = V::LISTE;
			if (mange(']')) return v;
			do v.l.push_back(valeur(prof + 1)); while (ok && mange(','));
			if (!mange(']')) ok = false;
		} else if (*p == '"') { p++; v.t = V::TEXTE; v.s = texte(); }
		else if (f - p >= 4 && !strncmp(p, "true", 4)) { p += 4; v.t = V::BOOL; v.b = true; }
		else if (f - p >= 5 && !strncmp(p, "false", 5)) { p += 5; v.t = V::BOOL; }
		else if (f - p >= 4 && !strncmp(p, "null", 4)) { p += 4; v.t = V::NUL; }
		else {
			// strtod lit la virgule décimale selon la langue du système : on ne
			// lui donne que ce qui ressemble à un nombre JSON, langue « C »
			std::string brut; while (p < f && strchr("+-0123456789.eE", *p)) brut += *p++;
			if (brut.empty()) { ok = false; return v; }
			char *fin; v.t = V::NOMBRE; v.n = strtod(brut.c_str(), &fin);
			if (*fin == '.') { size_t i = brut.find('.'); brut[i] = ','; v.n = strtod(brut.c_str(), &fin); }
		}
		return v;
	}
};
inline V lit(const std::string &t, bool *ok = nullptr) {
	Lecteur l{ t.data(), t.data() + t.size() };
	if (t.size() > 2 && (unsigned char)t[0] == 0xef) l.p += 3; // l'en-tête des fichiers Windows
	V v = l.valeur(); l.blancs();
	if (ok) *ok = l.ok && l.p == l.f;
	return v;
}

// ---- les objets du jeu → JSON ------------------------------------------------
struct Ecrivain {
	std::string s; bool prem = true;
	static void texte(std::string &r, const std::string &t) {
		r += '"';
		for (char c : t) { if (c == '"' || c == '\\') { r += '\\'; r += c; } else if (c == '\n') r += "\\n"; else if ((unsigned char)c < 32) { char b[8]; snprintf(b, 8, "\\u%04x", c); r += b; } else r += c; }
		r += '"';
	}
	bool va(double d) { if (js::estNul(d)) return false; if (d != d || std::isinf(d)) s += "null"; else { char b[40]; snprintf(b, 40, "%.17g", d); s += b; } return true; }
	bool va(I i) { s += std::to_string(i); return true; }
	bool va(bool b) { s += b ? "true" : "false"; return true; }
	bool va(const js::Str &t) { if (js::estNul(t)) return false; texte(s, t.str()); return true; }
	template <class T> bool va(const js::P<js::Arr<T>> &a) { if (!a) return false; s += '['; for (I i = 0; i < a->taille(); i++) { if (i) s += ','; if (!va((T)a->elem(i))) s += "null"; } s += ']'; return true; }
	template <class T> bool va(const js::P<T> &o) { if (!o) return false; s += '{'; bool p = prem; prem = true; o->visite(*this); prem = p; s += '}'; return true; }
	template <class C> void champ(const char *n, C &c) { size_t l = s.size(); if (!prem) s += ','; texte(s, n); s += ':'; if (va(c)) prem = false; else s.resize(l); }
};
template <class T> std::string ecrit(const js::P<T> &o) { Ecrivain e; e.va(o); return e.s; }

// ---- JSON → un objet du jeu (sans règle : réglages et essais) -------------------
struct Remplit {
	const V *v;
	void met(const V &x, double &d) { if (x.t == V::NOMBRE) d = x.n; }
	void met(const V &x, I &d) { if (x.t == V::NOMBRE) d = (I)x.n; }
	void met(const V &x, bool &d) { if (x.t == V::BOOL) d = x.b; }
	void met(const V &x, js::Str &d) { if (x.t == V::TEXTE) d = js::Str(x.s); }
	template <class T> void met(const V &x, js::P<js::Arr<T>> &d) { if (x.t != V::LISTE) return; d = js::neuf<js::Arr<T>>(); for (const V &e : x.l) { T t = js::manque<T>(); met(e, t); d->push(t); } }
	template <class T> void met(const V &x, js::P<T> &d) { if (x.t != V::OBJET) return; d = js::neuf<T>(); Remplit r{ &x }; d->visite(r); }
	template <class C> void champ(const char *n, C &c) { const V &x = (*v)[n]; if (x.estLa()) met(x, c); }
};
} // namespace json
