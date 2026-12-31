// CE QUE LE C++ GÉNÉRÉ ATTEND DE JAVASCRIPT : des objets partagés par
// référence, un `undefined` qui voyage dans un nombre, des tableaux qui
// s'allongent, et les arrondis de Math. Rien d'autre — le reste est du C++.
#pragma once
#include <algorithm>
#include <climits>
#include <cmath>
#include <coroutine>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <initializer_list>
#include <limits>
#include <memory>
#include <string>
#include <tuple>
#include <type_traits>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
#ifndef M_PI
#define M_PI 3.14159265358979323846
#define M_SQRT2 1.41421356237309504880
#define M_SQRT1_2 0.70710678118654752440
#define M_E 2.7182818284590452354
#endif

namespace js {

typedef long long I;

// ---- undefined : un NaN reconnaissable, rangé dans le nombre lui-même --------
static constexpr uint64_t BITS_U = 0x7ff8dead00000021ull;
inline double undef() { double d; uint64_t b = BITS_U; std::memcpy(&d, &b, 8); return d; }
inline bool estNul(double d) { uint64_t b; std::memcpy(&b, &d, 8); return b == BITS_U; }
inline bool estNul(I) { return false; }
inline bool estNul(bool) { return false; }
inline bool memeU(double a, double b) { return a == b || (estNul(a) && estNul(b)); }
static const double INFINI = std::numeric_limits<double>::infinity();
static const double PASNOMBRE = std::numeric_limits<double>::quiet_NaN();

struct Nul {
	operator double() const { return undef(); }
	operator bool() const { return false; }
};
static const Nul nul;

// ---- les objets : un compteur de références, sans fil concurrent -------------
struct Rc {
	mutable int rc = 0;
	mutable Rc *notes[3] = { nullptr, nullptr, nullptr }; // ce que les WeakMap attachent
	Rc() {}
	Rc(const Rc &) {}
	Rc &operator=(const Rc &) { return *this; }
	virtual ~Rc() { for (Rc *n : notes) lache(n); }
	static void prend(const Rc *p) { if (p) p->rc++; }
	static void lache(const Rc *p) { if (p && --p->rc == 0) delete p; }
};

template <class T>
struct P {
	Rc *p = nullptr;
	P() {}
	P(Nul) {}
	P(T *q) : p((Rc *)q) { Rc::prend(p); }
	P(const P &o) : p(o.p) { Rc::prend(p); }
	P(P &&o) noexcept : p(o.p) { o.p = nullptr; }
	template <class U, class = std::enable_if_t<std::is_same_v<T, Rc> && !std::is_same_v<U, Rc>>>
	P(const P<U> &o) : p(o.p) { Rc::prend(p); }
	~P() { Rc::lache(p); }
	P &operator=(const P &o) { Rc::prend(o.p); Rc *v = p; p = o.p; Rc::lache(v); return *this; }
	P &operator=(P &&o) noexcept { if (this != &o) { Rc *v = p; p = o.p; o.p = nullptr; Rc::lache(v); } return *this; }
	T *operator->() const { return (T *)p; }
	T &operator*() const { return *(T *)p; }
	explicit operator bool() const { return p != nullptr; }
	bool operator==(const P &o) const { return p == o.p; }
	bool operator!=(const P &o) const { return p != o.p; }
	bool operator==(const T *o) const { return p == (const Rc *)o; }
};
template <class T> bool estNul(const P<T> &p) { return !p.p; }
template <class T, class... A> P<T> neuf(A &&...a) { return P<T>(new T(std::forward<A>(a)...)); }
struct Exclu : Rc {};

// ---- les chaînes : internées, donc comparées d'un pointeur --------------------
struct Str {
	const std::string *s = nullptr;
	Str() {}
	Str(Nul) {}
	Str(const char *c) : s(interne(c)) {}
	Str(const std::string &c) : s(interne(c)) {}
	static const std::string *interne(const std::string &c) { static std::unordered_set<std::string> t; return &*t.insert(c).first; }
	bool operator==(const Str &o) const { return s == o.s; }
	bool operator!=(const Str &o) const { return s != o.s; }
	Str &operator+=(const Str &o) { s = interne(str() + o.str()); return *this; }
	I length() const { return s ? (I)utf16().size() : 0; }
	std::string str() const { return s ? *s : std::string(); }
	bool startsWith(const Str &o) const { return s && o.s && s->rfind(*o.s, 0) == 0; }
	// les codes de tableaux sont en UTF-8 ici, en UTF-16 dans le navigateur
	std::vector<int> utf16() const { std::vector<int> r; std::string t = str(); for (size_t i = 0; i < t.size();) { unsigned c = (unsigned char)t[i]; int n = c < 0x80 ? 1 : c < 0xe0 ? 2 : c < 0xf0 ? 3 : 4; int u = n == 1 ? c : c & (0xff >> (n + 1)); for (int k = 1; k < n && i + k < t.size(); k++) u = u << 6 | ((unsigned char)t[i + k] & 0x3f); i += n; if (u > 0xffff) { u -= 0x10000; r.push_back(0xd800 + (u >> 10)); r.push_back(0xdc00 + (u & 0x3ff)); } else r.push_back(u); } return r; }
	double charCodeAt(I i) const { return utf16()[(size_t)i]; }
	Str slice(I a) const { return s ? Str(s->substr(std::min((size_t)a, s->size()))) : Str(); }
};
inline bool estNul(const Str &s) { return !s.s; }
inline Str enStr(const Str &s) { return s; }
inline Str enStr(double d) { char b[40]; std::snprintf(b, sizeof b, "%.17g", d); return Str(b); }
inline Str enStr(I d) { return Str(std::to_string(d)); }
inline Str cat(std::initializer_list<Str> l) { std::string r; for (const Str &x : l) r += x.str(); return Str(r); }
inline Str toFixed(double d, double n) { char b[64]; std::snprintf(b, sizeof b, "%.*f", (int)n, d); return Str(b); }

inline bool vrai(bool b) { return b; }
inline bool vrai(double d) { return d == d && d != 0; }
inline bool vrai(I i) { return i != 0; }
inline bool vrai(const Str &s) { return s.length() > 0; }
template <class T> bool vrai(const P<T> &p) { return p.p != nullptr; }

// ---- les fonctions rangées dans une variable -----------------------------------
template <class S> struct Fn;
template <class R, class... A>
struct Fn<R(A...)> {
	std::function<R(A...)> f;
	const void *qui = nullptr; // l'identité d'une fonction nommée (c.f === f)
	Fn() {}
	Fn(Nul) {}
	Fn(const Fn &) = default;
	Fn(Fn &&) = default;
	Fn &operator=(const Fn &) = default;
	// JS laisse un rappel ignorer ses derniers arguments, C++ non
	template <class F, size_t... K> static decltype(auto) moins(F &g, std::tuple<A...> &&t, std::index_sequence<K...>) {
		if constexpr (std::is_invocable_v<F &, std::tuple_element_t<K, std::tuple<A...>>...>) return g(std::get<K>(std::move(t))...);
		else return moins(g, std::move(t), std::make_index_sequence<sizeof...(K) - 1>());
	}
	template <class F, class = std::enable_if_t<std::is_class_v<F> || std::is_function_v<std::remove_pointer_t<F>>>> Fn(F g, const void *q = nullptr) : qui(q) {
		if constexpr (std::is_invocable_r_v<R, F, A...>) f = std::move(g);
		else f = [g](A... a) mutable -> R {
			std::tuple<A...> t(a...);
			// « boolean | void » : un rappel qui ne rend rien rend undefined, donc faux
			if constexpr (std::is_void_v<decltype(moins(g, std::move(t), std::index_sequence_for<A...>()))> && !std::is_void_v<R>) { moins(g, std::move(t), std::index_sequence_for<A...>()); return R(); }
			else return moins(g, std::move(t), std::index_sequence_for<A...>());
		};
	}
	R operator()(A... a) const { return f(a...); }
	explicit operator bool() const { return (bool)f; }
	bool operator==(const Fn &o) const { return qui && qui == o.qui; }
};
template <class S> bool estNul(const Fn<S> &f) { return !f; }
template <class S> bool vrai(const Fn<S> &f) { return (bool)f; }

// ---- appeler un rappel qui prend (x) ou (x, i) ----------------------------------
template <class F, class T> auto rappel(F &f, const T &x, I i) {
	if constexpr (std::is_invocable_v<F &, const T &, double>) return f(x, (double)i);
	else if constexpr (std::is_invocable_v<F &, const T &>) return f(x);
	else return f();
}

template <class T> T manque() { return T(nul); }

template <class T>
struct Arr : Rc {
	std::vector<T> v;
	typedef typename std::vector<T>::const_reference CR;
	Arr() {}
	explicit Arr(I n) : v((size_t)n) {}
	I length() const { return (I)v.size(); }
	I taille() const { return (I)v.size(); }
	T elem(I i) const { return v[(size_t)i]; }
	T at(I i) const { return i >= 0 && i < (I)v.size() ? (T)v[(size_t)i] : manque<T>(); }
	typename std::vector<T>::reference ref(I i) { if (i >= (I)v.size()) v.resize((size_t)i + 1, manque<T>()); return v[(size_t)i]; }
	I push(const T &x) { v.push_back(x); return (I)v.size(); }
	T pop() { if (v.empty()) return manque<T>(); T x = v.back(); v.pop_back(); return x; }
	T shift() { if (v.empty()) return manque<T>(); T x = v.front(); v.erase(v.begin()); return x; }
	void unshift(const T &x) { v.insert(v.begin(), x); }
	P<Arr> slice(I a = 0, I b = LLONG_MAX) const {
		I n = (I)v.size(); if (a < 0) a = std::max<I>(0, n + a); if (b < 0) b = n + b; b = std::min(b, n);
		auto r = neuf<Arr>(); if (a < b) r->v.assign(v.begin() + a, v.begin() + b); return r;
	}
	P<Arr> splice(I a, I n) { auto r = slice(a, a + n); v.erase(v.begin() + a, v.begin() + std::min<I>(a + n, (I)v.size())); return r; }
	template <class... X> P<Arr> splice(I a, I n, const X &...x) { auto r = splice(a, n); v.insert(v.begin() + a, { x... }); return r; }
	template <class R, class F> P<Arr<R>> map(F f) const { auto r = neuf<Arr<R>>(); r->v.reserve(v.size()); for (I i = 0; i < (I)v.size(); i++) r->v.push_back(rappel(f, (T)v[i], i)); return r; }
	template <class R, class F> P<Arr<R>> flatMap(F f) const { auto r = neuf<Arr<R>>(); for (I i = 0; i < (I)v.size(); i++) { auto s = rappel(f, (T)v[i], i); for (auto x : s->v) r->v.push_back(x); } return r; }
	template <class F> P<Arr> filter(F f) const { auto r = neuf<Arr>(); for (I i = 0; i < (I)v.size(); i++) if (vrai(rappel(f, (T)v[i], i))) r->v.push_back(v[i]); return r; }
	template <class F> bool some(F f) const { for (I i = 0; i < (I)v.size(); i++) if (vrai(rappel(f, (T)v[i], i))) return true; return false; }
	template <class F> bool every(F f) const { for (I i = 0; i < (I)v.size(); i++) if (!vrai(rappel(f, (T)v[i], i))) return false; return true; }
	template <class F> T find(F f) const { for (I i = 0; i < (I)v.size(); i++) if (vrai(rappel(f, (T)v[i], i))) return v[i]; return manque<T>(); }
	template <class F> I findIndex(F f) const { for (I i = 0; i < (I)v.size(); i++) if (vrai(rappel(f, (T)v[i], i))) return i; return -1; }
	template <class F> void forEach(F f) const { for (I i = 0; i < (I)v.size(); i++) rappel(f, (T)v[i], i); }
	template <class F> P<Arr> sort(F f) { std::stable_sort(v.begin(), v.end(), [&](const T &a, const T &b) { return f(a, b) < 0; }); return P<Arr>(this); }
	bool includes(const T &x) const { for (const auto &y : v) if ((T)y == x) return true; return false; }
	I indexOf(const T &x) const { for (size_t i = 0; i < v.size(); i++) if ((T)v[i] == x) return (I)i; return -1; }
	P<Arr> fill(const T &x) { std::fill(v.begin(), v.end(), x); return P<Arr>(this); }
	P<Arr> concat(const P<Arr> &o) const { auto r = slice(); r->v.insert(r->v.end(), o->v.begin(), o->v.end()); return r; }
	Str join(const Str &sep) const { std::string r; for (size_t i = 0; i < v.size(); i++) { if (i) r += sep.str(); r += enStr((T)v[i]).str(); } return Str(r); }
};
template <class T> P<Arr<T>> arr(std::initializer_list<T> l) { auto r = neuf<Arr<T>>(); r->v.assign(l.begin(), l.end()); return r; }

template <class T>
struct TA : Rc {
	std::vector<T> d;
	explicit TA(double n) : d((size_t)n) {}
	explicit TA(I n) : d((size_t)n) {}
	I length() const { return (I)d.size(); }
	I taille() const { return (I)d.size(); }
	T elem(I i) const { return d[(size_t)i]; }
	P<TA> fill(double x, double a = 0, double b = 1e18) { size_t n = d.size(), j = (size_t)std::min<double>(b, (double)n); for (size_t i = (size_t)a; i < j; i++) d[i] = (T)x; return P<TA>(this); }
	struct Vue { const T *p; I n; };
	Vue subarray(double a, double b) const { return { d.data() + (I)a, (I)std::min<double>(b, (double)d.size()) - (I)a }; }
	void set(const Vue &v, double o = 0) { std::memmove(d.data() + (I)o, v.p, (size_t)v.n * sizeof(T)); }
	void set(const P<TA> &v) { std::copy(v->d.begin(), v->d.end(), d.begin()); }
};

// L'ordre d'insertion compte (JS parcourt un Set dans cet ordre) : une liste,
// et un index par-dessus dès qu'elle cesse d'être courte.
struct Hache {
	size_t operator()(double x) const { return std::hash<double>()(x); }
	size_t operator()(I x) const { return std::hash<I>()(x); }
	size_t operator()(const Str &x) const { return std::hash<const void *>()(x.s); }
	template <class T> size_t operator()(const P<T> &x) const { return std::hash<const void *>()(x.p); }
};
template <class K>
struct Index {
	std::unordered_map<K, size_t, Hache> m;
	template <class L, class C> I ou(const L &v, const K &k, C cle) {
		if (v.size() <= 12) { for (size_t i = 0; i < v.size(); i++) if (cle(v[i]) == k) return (I)i; return -1; }
		if (m.size() != v.size()) { m.clear(); for (size_t i = 0; i < v.size(); i++) m[cle(v[i])] = i; }
		auto it = m.find(k); return it == m.end() ? -1 : (I)it->second;
	}
	void ajout(const K &k, size_t n) { if (m.size() == n) m[k] = n; }
	void vide() { m.clear(); }
};
template <class T>
struct JSet : Rc {
	std::vector<T> v;
	mutable Index<T> ix;
	static const T &soi(const T &x) { return x; }
	JSet() {}
	explicit JSet(const P<Arr<T>> &a) { if (a) for (auto x : a->v) add(x); }
	I size() const { return (I)v.size(); }
	I taille() const { return (I)v.size(); }
	T elem(I i) const { return v[(size_t)i]; }
	bool has(const T &x) const { return ix.ou(v, x, soi) >= 0; }
	void add(const T &x) { if (!has(x)) { ix.ajout(x, v.size()); v.push_back(x); } }
	bool delete_(const T &x) { I i = ix.ou(v, x, soi); if (i < 0) return false; v.erase(v.begin() + i); ix.vide(); return true; }
	void clear() { v.clear(); ix.vide(); }
	template <class F> void forEach(F f) { for (size_t i = 0; i < v.size(); i++) f(v[i]); }
};
template <class K, class V>
struct JMap : Rc {
	std::vector<std::pair<K, V>> v;
	mutable Index<K> ix;
	static const K &cle(const std::pair<K, V> &e) { return e.first; }
	I size() const { return (I)v.size(); }
	bool has(const K &k) const { return ix.ou(v, k, cle) >= 0; }
	V get(const K &k) const { I i = ix.ou(v, k, cle); return i < 0 ? manque<V>() : v[(size_t)i].second; }
	void set(const K &k, const V &x) { I i = ix.ou(v, k, cle); if (i >= 0) { v[(size_t)i].second = x; return; } ix.ajout(k, v.size()); v.push_back({ k, x }); }
	bool delete_(const K &k) { I i = ix.ou(v, k, cle); if (i < 0) return false; v.erase(v.begin() + i); ix.vide(); return true; }
	void clear() { v.clear(); ix.vide(); }
};
// la note s'attache à l'objet lui-même : elle meurt avec lui
template <class V>
struct WMap : Rc {
	int rang;
	static int &compte() { static int n = 0; return n; }
	WMap() : rang(compteur()++) { if (rang >= 3) { std::fprintf(stderr, "trop de WeakMap\n"); std::abort(); } }
	static int &compteur();
	V get(const P<Rc> &k) const { V r; r.p = k.p ? k.p->notes[rang] : nullptr; Rc::prend(r.p); return r; }
	void set(const P<Rc> &k, const V &x) { Rc::prend(x.p); Rc::lache(k.p->notes[rang]); k.p->notes[rang] = x.p; }
};
inline int &compteurWeak() { static int n = 0; return n; }
template <class V> int &WMap<V>::compteur() { return compteurWeak(); }

template <class T>
struct Gen {
	struct promise_type {
		T v;
		Gen get_return_object() { return Gen{ std::coroutine_handle<promise_type>::from_promise(*this) }; }
		std::suspend_always initial_suspend() { return {}; }
		std::suspend_always final_suspend() noexcept { return {}; }
		std::suspend_always yield_value(T x) { v = x; return {}; }
		void return_void() {}
		void unhandled_exception() { std::abort(); }
	};
	std::coroutine_handle<promise_type> h;
	explicit Gen(std::coroutine_handle<promise_type> h) : h(h) {}
	Gen(Gen &&o) noexcept : h(o.h) { o.h = nullptr; }
	Gen(const Gen &) = delete;
	~Gen() { if (h) h.destroy(); }
	bool suivant() { h.resume(); return !h.done(); }
	T valeur() const { return h.promise().v; }
};

template <class T> P<Arr<T>> enTableau(const P<JSet<T>> &s) { auto r = neuf<Arr<T>>(); r->v = s->v; return r; }
template <class T> P<Arr<T>> enTableau(const P<Arr<T>> &s) { return s->slice(); }
template <class T> P<Arr<T>> enTableau(Gen<T> g) { auto r = neuf<Arr<T>>(); while (g.suivant()) r->push(g.valeur()); return r; }
template <class T, class U> void etale(const P<Arr<T>> &a, const P<Arr<U>> &b) { if (b) for (auto x : b->v) a->push(x); }
template <class T, class U> void etale(const P<Arr<T>> &a, const P<JSet<U>> &b) { if (b) for (auto x : b->v) a->push(x); }
template <class T, class U> void etale(const P<Arr<T>> &a, Gen<U> g) { while (g.suivant()) a->push(g.valeur()); }
template <class T, class F> P<Arr<T>> depuis(double n, F f) {
	auto r = neuf<Arr<T>>();
	for (I i = 0; i < (I)n; i++) { if constexpr (std::is_invocable_v<F, Nul, double>) r->push(f(nul, (double)i)); else r->push(f()); }
	return r;
}

// {...a} et Object.assign : le premier copie tout, le second ce qui est posé
template <class T> void copie(T &a, const T &b) { a = b; }
struct Fusion {
	std::vector<void *> ou; size_t i = 0; bool lit = true;
	template <class C> void champ(const char *, C &c) { if (lit) ou.push_back(&c); else { C &s = *(C *)ou[i++]; if constexpr (std::is_same_v<C, bool>) { if (s) c = s; } else if (!estNul(s)) c = s; } }
};
template <class T> void fusionne(T &a, const T &b) { Fusion f; const_cast<T &>(b).visite(f); f.lit = false; a.visite(f); }
template <class T> P<T> assigne(const P<T> &a, const P<T> &b) { fusionne(*a, *b); return a; }

// ---- Math ------------------------------------------------------------------------
// sin, cos, pow… n'ont pas de dernier chiffre garanti : le navigateur et la
// bibliothèque C ne tombent pas toujours sur le même. En jeu, peu importe. Au
// banc de parité, les deux côtés arrondissent au flottant simple : ce qui
// diffère encore est alors une vraie faute de traduction.
#ifdef PARITE
#define TRANSC(x) (double)(float)(x)
#else
#define TRANSC(x) (x)
#endif
inline double mSin(double x) { return TRANSC(std::sin(x)); }
inline double mCos(double x) { return TRANSC(std::cos(x)); }
inline double mTan(double x) { return TRANSC(std::tan(x)); }
inline double mExp(double x) { return TRANSC(std::exp(x)); }
inline double mLog(double x) { return TRANSC(std::log(x)); }
inline double mAtan(double x) { return TRANSC(std::atan(x)); }
inline double mAtan2(double y, double x) { return TRANSC(std::atan2(y, x)); }
inline double mAcos(double x) { return TRANSC(std::acos(x)); }
inline double mAsin(double x) { return TRANSC(std::asin(x)); }
inline double mPow(double a, double b) { return TRANSC(std::pow(a, b)); }
inline double mCbrt(double x) { return TRANSC(std::cbrt(x)); }
inline double mTanh(double x) { return TRANSC(std::tanh(x)); }
inline I jsFloor(double x) { return (I)std::floor(x); }
inline I jsCeil(double x) { return (I)std::ceil(x); }
inline I jsRound(double x) { return (I)std::floor(x + 0.5); }
inline I jsTrunc(double x) { return (I)x; }
inline I jsImul(double a, double b) { return (I)(int32_t)((uint32_t)(I)a * (uint32_t)(I)b); }
inline double jsSign(double x) { return x > 0 ? 1 : x < 0 ? -1 : x; }
inline double jsAbs(double x) { return std::fabs(x); }
inline I jsAbs(I x) { return x < 0 ? -x : x; }
inline double jsMin(double a, double b) { return a != a || b != b ? PASNOMBRE : a < b ? a : b; }
inline double jsMax(double a, double b) { return a != a || b != b ? PASNOMBRE : a > b ? a : b; }
inline I jsMin(I a, I b) { return a < b ? a : b; }
inline I jsMax(I a, I b) { return a > b ? a : b; }
inline double jsMin(I a, double b) { return jsMin((double)a, b); }
inline double jsMin(double a, I b) { return jsMin(a, (double)b); }
inline double jsMax(I a, double b) { return jsMax((double)a, b); }
inline double jsMax(double a, I b) { return jsMax(a, (double)b); }
template <class A> double jsMinDe(const A &a) { double m = INFINI; for (auto x : a->v) m = jsMin(m, (double)x); return m; }
template <class A> double jsMaxDe(const A &a) { double m = -INFINI; for (auto x : a->v) m = jsMax(m, (double)x); return m; }
inline bool jsEntier(double x) { return std::isfinite(x) && std::floor(x) == x; }
// V8 calcule hypot par le plus grand terme et une somme de Kahan : la même
// recette, pour que les deux versions du jeu tombent sur le même nombre
inline double jsHypot(double a) { return std::fabs(a); }
inline double jsHypot(double a, double b) {
	a = std::fabs(a); b = std::fabs(b);
	double m = a > b ? a : b;
	if (m == 0) return 0;
	if (std::isinf(a) || std::isinf(b)) return INFINI;
	double s = 0, c = 0;
	for (double v : { a, b }) { double n = v / m, y = n * n - c, t = s + y; c = (t - s) - y; s = t; }
	return std::sqrt(s) * m;
}
inline double jsHypot(double a, double b, double e) { return jsHypot(jsHypot(a, b), e); }

} // namespace js
