class_name Matieres extends RefCounted
## Les matériaux partagés, faits une fois : cent parois, un seul état de dessin.
static var c := {}

static func tex(n: String) -> Texture2D: return load("res://textures/%s.webp" % n)
static func shader(cle: String, nom: String, p := {}) -> ShaderMaterial:
	if c.has(cle): return c[cle]
	var m := ShaderMaterial.new(); m.shader = load("res://shaders/%s.gdshader" % nom)
	for k in p: m.set_shader_parameter(k, p[k])
	c[cle] = m; return m
static func trio(p: String, n: String) -> Dictionary: return {p + "_c": tex(n + "_c"), p + "_n": tex(n + "_n"), p + "_o": tex(n + "_o")}
static func sol(cle := "sol", teinte := Color.WHITE) -> ShaderMaterial:
	var d := trio("t", "sol"); d["teinte"] = teinte; return shader(cle, "sol", d)
static func paroi(cle: String, teinte: Color, rang := 0) -> ShaderMaterial:
	var d := trio("f", "face"); d.merge(trio("d", "mur")); d["teinte"] = teinte; d["rang"] = float(rang); return shader("paroi" + cle, "paroi", d)
static func matiere(n: String, lueur: Color, force: float, vie := 0.0, echelle := 1.6, satin := 0.0) -> ShaderMaterial:
	var d := trio("t", n); d.merge({"lueur": lueur, "force": force, "vie": vie, "echelle": echelle, "satin": satin}); return shader("m_" + n, "matiere", d)
static func metal(cle: String, teinte: Color, rugueux := 0.38, usure := 0.5, metal_ := 0.85, givre := 0.0) -> ShaderMaterial:
	return shader("metal_" + cle, "metal", {"teinte": teinte, "rugueux": rugueux, "usure": usure, "metal": metal_, "givre": givre, "t_n": tex("givre_n")})
static func acier() -> ShaderMaterial: return metal("acier", Color(0.30, 0.33, 0.36))
static func sombre() -> ShaderMaterial: return metal("sombre", Color(0.075, 0.085, 0.10), 0.5, 0.35, 0.7)
static func laiton() -> ShaderMaterial: return metal("laiton", Color(0.62, 0.42, 0.16), 0.3, 0.2)
static func lueur(cle: String, col: Color, force := 2.0, pouls := 0.0, vitesse := 1.0) -> ShaderMaterial:
	return shader("lueur_" + cle, "lueur", {"teinte": col, "force": force, "pouls": pouls, "vitesse": vitesse})
static func verre(cle: String, col: Color, op := 0.1, onde := 0.0, lu := 0.0) -> ShaderMaterial:
	return shader("verre_" + cle, "verre", {"teinte": col, "opacite": op, "onde": onde, "lueur": lu})
static func nappe(col: Color, genre: int, taille: Vector2, force := 1.0, allure := 1.0) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://shaders/zone.gdshader")
	for k in [["teinte", col], ["genre", genre], ["taille", taille], ["force", force], ["allure", allure]]: m.set_shader_parameter(k[0], k[1])
	return m
static func givre() -> ShaderMaterial: var m := matiere("givre", Color(0.35, 0.75, 1.0), 0.12, 0.0, 1.3); m.set_shader_parameter("teinte", Color(0.52, 0.66, 0.78)); return m
