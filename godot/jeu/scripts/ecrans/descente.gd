class_name Descente extends RefCounted
## UNE DESCENTE : où l'on est sur la station, ce qu'on porte, ce qui s'ouvre
## ensuite. Les règles de src/game (descenteCarte.ts, voiesModule.ts,
## depotCondensat.ts, recolte.ts), sans une ligne d'écran.

const HALTES := ["economat", "repos", "don"]
const NOMS := {salle = "SALLE", economat = "ÉCONOMAT", repos = "ALCÔVE DE REPOS", don = "BONBONNE OUBLIÉE"}
const PRIMES := {memoire = "MÉMOIRE ×2", condensat = "CONDENSAT ×2", tirage = "TIRAGE GARANTI"}
var graine := 0; var module := "HUB"; var rang := 0; var visites: Array = []; var trace: Array = [] ## les voies prises dans ce module
var vies := 1; var condensat := 0; var essence := 1.0; var franchies := 0; var gagnee := 0; var jouees: Array = []; var noeud := {} ## le nœud ouvert
var instruments: Array = [] ## les cartes prises, dans l'ordre
var depot := {} ## la dernière mort : {cl, chemin, module}
var grilles := {}; var salles: Array = [] ## {chemin, nom, froid, chaud}
var orbes: Callable = func(_o: String) -> bool: return false
var fins := 0

static func module_de(id: String) -> Dictionary:
	for m: Dictionary in Memoires.donnees().station.modules: if m.id == id: return m
	return {}
static func rangee(m: Dictionary) -> String: return "haut" if m.y < 300 and m.zone > 0 else "bas" if m.y > 500 and m.zone > 0 else "milieu"
static func colonne(m: Dictionary) -> int: return {"T": 1, "C": 2, "P": 3}.get(str(m.id).left(1), 0) if str(m.id).length() == 2 and str(m.id)[1] in "123" and not str(m.id).begins_with("N") else 0
func ici() -> Dictionary: return module_de(module)

## Les deux mécaniques d'un module : fixes en colonne 1, tirées ensuite.
func mecaniques(id: String) -> Array:
	var m := module_de(id); var c := colonne(m); var r := rangee(m); if c == 0: return []
	if c == 1: return Memoires.donnees().colonne1[r]
	var familles: Array = {"haut": ["glace", "commune"], "milieu": ["commune"], "bas": ["gaz", "commune"]}[r]; var l: Array = Memoires.donnees().mecaniques.filter(func(q: Dictionary) -> bool: return q.famille == familles[0]).map(func(q: Dictionary) -> String: return q.id); var k: Array = Memoires.donnees().mecaniques.filter(func(q: Dictionary) -> bool: return q.famille == "commune").map(func(q: Dictionary) -> String: return q.id); var h := absi(hash("%d-%s" % [graine, id]))
	var un: String = l[h % l.size()]; k.erase(un); return [un, k[(h / 97) % k.size()]]

func commence(d: int, m: Memoires) -> void:
	graine = d; module = "HUB"; rang = 0; visites = []; trace = []; franchies = 0; gagnee = 0; jouees = []; noeud = {}; instruments = []; grilles = {}; condensat = 0; vies = 1 + (1 if m.durables.has("souffle") else 0); essence = 1.05 if m.durables.has("reserve") else 1.0

## Ce qui s'ouvre depuis le module fini : {id, manque: l'orbe qui manque ou "", injecte: un nœud de départ}
func choix() -> Array:
	if not module_fini(): return [{id = module, manque = "", injecte = false}] # y retourner
	var r: Array = []; for l: Dictionary in Memoires.donnees().station.liens: if l.de == module: var o: String = {"glace": "solidification", "vapeur": "vaporisation"}.get(l.type, ""); r.append({id = l.vers, manque = "" if o == "" or orbes.call(o) else o, injecte = false})
	if module == "HUB": for m: Dictionary in Memoires.donnees().station.modules: if m.has("depart") and fins >= int(m.depart.fins): r.append({id = m.id, manque = "", injecte = true})
	return r
func entre(id: String) -> bool:
	if id == module and not module_fini(): return true
	var c := choix().filter(func(q: Dictionary) -> bool: return q.id == id and q.manque == ""); if c.is_empty(): return false
	if c[0].injecte: var g: float = 1.0 - float(module_de(id).depart.retenue); vies = vies if vies <= 1 else 1 + roundi((vies - 1) * g); condensat = int(condensat * g)
	visites.append(module); module = id; rang = 0; trace = []; noeud = {}; return true
func module_fini() -> bool: return rang >= int(ici().get("niveaux", 0))
func bouclee() -> bool: return module == "OBS" and module_fini()

## Le tissage : trois voies, un nœud mène tout droit et parfois à côté, sans
## jamais croiser ; des haltes posées sans prendre la dernière salle d'un rang.
func grille(id := "") -> Array:
	if id == "": id = module
	if grilles.has(id): return grilles[id]
	var g := RandomNumberGenerator.new(); g.seed = hash("%d/%s" % [graine, id]); var n := int(module_de(id).get("niveaux", 0)); var o: Array = []; if n <= 1: o = [[{rang = 0, voie = 1, nature = "salle", prime = "", depot = false, suivants = []}]] if n == 1 else []; grilles[id] = o; return o
	for r in n:
		var tir: Array = []; for v in 3: tir.append([g.randf(), g.randf()])
		tir[0][1] = minf(tir[0][0], tir[0][1]); tir[2][0] = minf(tir[2][0], tir[2][1]); var ga := [false, tir[1][0] < 0.45, tir[2][0] < 0.45]; var dr := [tir[0][1] < 0.45, tir[1][1] < 0.45, false]
		for v in 2:
			if dr[v] and ga[v + 1]:
				if tir[v][1] >= tir[v + 1][0]: dr[v] = false
				else: ga[v + 1] = false
		var l: Array = []
		for v in 3:
			var s: Array = []; if r < n - 1: s = ([v - 1] if ga[v] else []) + [v] + ([v + 1] if dr[v] else [])
			l.append({rang = r, voie = v, nature = "salle", prime = "", depot = false, suivants = s})
		if r >= 1 and g.randf() < 0.30: l[g.randi_range(0, 2)].prime = PRIMES.keys()[g.randi_range(0, 2)]
		o.append(l)
	for bord in [[0, 1], [2, 1]]: # aucune voie du bord sans issue
		if o.slice(0, n - 1).any(func(l: Array) -> bool: return l[bord[0]].suivants.has(1)): continue
		var l: Array = o[g.randi_range(0, n - 2)]; l[bord[0]].suivants = [0, 1] if bord[0] == 0 else [1, 2]; l[1].suivants.erase(bord[0])
	for nature in ["economat", "repos", "don"]:
		if nature == "don" and g.randf() > 0.5: continue
		var libres: Array = []; for r in range(1, n if id != "OBS" else n - 1): if o[r].filter(func(q: Dictionary) -> bool: return q.nature == "salle").size() > 1: libres += o[r].filter(func(q: Dictionary) -> bool: return q.nature == "salle")
		if not libres.is_empty(): var q: Dictionary = libres[g.randi_range(0, libres.size() - 1)]; q.nature = nature; q.prime = ""
	if int(depot.get("cl", 0)) > 0 and visites.size() == 1: o[0][1].depot = true
	grilles[id] = o; return o

func portes() -> Array: ## les nœuds qu'on peut ouvrir maintenant
	var g := grille(); if rang >= g.size(): return []
	return g[rang] if trace.is_empty() else g[rang].filter(func(q: Dictionary) -> bool: return g[rang - 1].filter(func(p: Dictionary) -> bool: return p.voie == trace[-1])[0].suivants.has(q.voie))
func ouvre(q: Dictionary) -> void: noeud = q
func franchit() -> void: ## le nœud ouvert est derrière nous
	if noeud.get("nature", "") == "salle": franchies += 1
	trace.append(noeud.get("voie", 1)); rang += 1; noeud = {}

## La salle d'un nœud : une de la rangée, jamais jouée si possible, la même à chaque regard.
func salle_de(q: Dictionary) -> Dictionary:
	if q.get("depot", false) and depot.get("chemin", "") != "": for s: Dictionary in salles: if s.chemin == depot.chemin: return s
	if q.has("salle"): return q.salle
	var r := rangee(ici()); var g := RandomNumberGenerator.new(); g.seed = hash("%d/%s/%d/%d" % [graine, module, q.rang, q.voie]); var mieux := {}; var top := -INF; var pris: Array = grille()[q.rang].filter(func(x: Dictionary) -> bool: return x.has("salle")).map(func(x: Dictionary) -> String: return x.salle.chemin)
	for s: Dictionary in salles:
		var n := g.randf(); if s.froid and not orbes.call("solidification"): n -= 20.0
		if s.chaud and not orbes.call("vaporisation"): n -= 20.0
		match r:
			"haut": n += (2.0 if s.froid else 0.0) - (1.0 if s.chaud else 0.0)
			"bas": n += (2.0 if s.chaud else 0.0) - (1.0 if s.froid else 0.0)
			"milieu": n -= 1.5 * (float(s.froid) + float(s.chaud) + 0.7 * float(s.aura)) if module not in ["ANTI", "OBS"] else -1.5 * (float(s.froid) + float(s.chaud))
		n -= 6.0 * jouees.count(s.chemin) + (8.0 if pris.has(s.chemin) else 0.0); if n > top: top = n; mieux = s
	q.salle = mieux; return mieux

## Ce qu'une salle finie rapporte : {memoire, condensat, dit: [[quoi, combien]]}
func recolte(e: Dictionary, premiere: bool, record: bool) -> Dictionary:
	var m := 5 + (2 if premiere else 0) + (1 if record else 0); var d := [["Traversée", 5]]; if premiere: d.append(["Première fois", 2])
	if record: d.append(["Record", 1])
	var c := int(ici().get("cran", 0)); if c > 0: m *= 1 + c; d.append(["Confinement ×%d" % (1 + c), 0])
	if noeud.get("prime", "") == "memoire": m *= 2; d.append(["Prime ×2", 0])
	var cl := roundi(maxf(0.0, e.surplus) * 100.0); if noeud.get("prime", "") == "condensat": cl *= 2
	cl += int(e.condensat)
	return {memoire = m, condensat = cl, dit = d}
func meurt(chemin: String) -> void: depot = {cl = int(condensat * 2.0 / 3.0), chemin = chemin, module = module}
func garde() -> Dictionary: return {graine = graine, module = module, rang = rang, visites = visites, trace = trace, vies = vies, condensat = condensat, essence = essence, franchies = franchies, gagnee = gagnee, jouees = jouees, instruments = instruments, depot = depot}
func lit(j: Dictionary) -> void:
	for k in ["graine", "rang", "vies", "condensat", "franchies", "gagnee"]: set(k, int(j.get(k, get(k))))
	for k in ["module", "visites", "jouees", "instruments", "depot"]: set(k, j.get(k, get(k)))
	trace = j.get("trace", []).map(func(x: Variant) -> int: return int(x)); essence = j.get("essence", 1.0); if depot.has("cl"): depot.cl = int(depot.cl)
func en_cours() -> bool: return module != "HUB" or not visites.is_empty()

static func lis_salles(dossiers: Array) -> Array: ## ce que chaque salle demande, lu dans son plan
	var r: Array = []
	for s: Dictionary in dossiers:
		var j: Variant = JSON.parse_string(FileAccess.get_file_as_string(s.chemin)); if not j is Dictionary: continue
		var m: Array = j.get("boxes", []).map(func(b: Dictionary) -> int: return int(b.get("material", 0))); var z: Array = j.get("zones", []).map(func(q: Dictionary) -> String: return str(q.get("force", q.get("mode", ""))))
		r.append({chemin = s.chemin, nom = s.nom, code = s.get("code", ""), froid = m.has(8) or str(j.get("exige", "")).contains("glace") or z.has("glace"), aura = m.has(4), chaud = m.has(5) or m.has(6) or m.has(9) or z.has("vapeur")})
	return r
