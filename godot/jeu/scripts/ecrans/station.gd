class_name Station extends Plateau
## LA CARTE DE LA STATION : la vraie station, en volume, au-dessus de la Terre.
## On vise un module, on lit ce qu'il demande, on y entre.

const MODELES := {HUB = "hub", T1 = "echangeurs", T2 = "serre", T3 = "chaufferie", C1 = "cryostat", C2 = "pompage", C3 = "turbines", P1 = "puits", P2 = "laboratoire", P3 = "tokamak", ANTI = "collecteurs", OBS = "observatoire", N1 = "noeud", N2 = "noeud", N3 = "noeud"}
const RANGS := {"haut": ["GLACE", GLACE], "milieu": ["LIQUIDE", EAU], "bas": ["GAZ", VAPEUR]}
var run: Descente; var mem: Memoires; var corps_ := {}; var tubes := {}; var goutte: MeshInstance3D; var ouverts := {}; var bas := Rect2(); var part := ""; var depart := 0.0; var fixe := Vector3.ZERO; var etape := 1

static func place(m: Dictionary) -> Vector3: return Vector3((m.x - 950.0) * 0.01, -(m.y - 402.0) * 0.0112, 0.0)
static func modele(id: String) -> Mesh: return load("res://modules/%s.res" % MODELES[id])
static func habit(allume := 1.0, teinte := EAU) -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://shaders/ecrans/module.gdshader"); m.set_shader_parameter("allume", allume); m.set_shader_parameter("lisere", teinte); return m
func batit() -> void:
	cam.fov = 26.0; ciel.set_shader_parameter("fond", Color(0.03, 0.045, 0.07)); Ciel.pose(self, Vector3(9.5, -3.0, -26), 13.0, -55.0, Vector3(0.45, -0.6, 0.2), 1.0, etape)
	var metal := Pupitre.metal("sas", Color(0.30, 0.34, 0.39), 0.42, 0.3).duplicate() as ShaderMaterial; metal.set_shader_parameter("echelle", 1.6)
	for m: Dictionary in Memoires.donnees().station.modules:
		var o := Node3D.new(); add_child(o); o.position = place(m); var h := habit(1.0, RANGS[Descente.rangee(m)][1]); var x := Moule.pose(o, modele(m.id), h); var k := 0.40 if m.id == "HUB" else 0.30 if m.id == "OBS" else 0.27 if m.id.begins_with("N") else 0.214; x.scale = Vector3.ONE * k
		if m.id == "HUB": x.position = Vector3(-0.62, 0, 0)
		elif m.id != "OBS" and not m.id.begins_with("N"): x.position = Vector3(-3.4 * k, 0, 0)
		corps_[m.id] = {noeud = o, mat = h, allume = 0.0, vise = 0.0}
		if m.id != "HUB": var id: String = m.id; var r := 0.34 if id.begins_with("N") else 0.80; cible(id, func() -> Rect2: return _zone(id, r), func() -> void: _entre(id))
	cible("arbre", func() -> Rect2: return _bouton(0), func() -> void: ordre.emit("arbre", null)); cible("hub", func() -> Rect2: return _bouton(1), func() -> void: ordre.emit("hub", null))
	for l: Dictionary in Memoires.donnees().station.liens:
		var a := place(Descente.module_de(l.de)); var b := place(Descente.module_de(l.vers)); var ra := 0.60 if l.de == "HUB" else 0.25 if l.de.begins_with("N") else 1.06; var rb := 0.85 if l.vers == "OBS" else 0.25 if l.vers.begins_with("N") else 1.06; var pts := PackedVector3Array(); a.x += ra; b.x -= rb
		if absf(a.y - b.y) < 0.1: for k in 9: pts.append(a.lerp(b, k / 8.0))
		else: for k in 17: var t := k / 16.0; var s := smoothstep(0.12, 0.88, t); pts.append(Vector3(lerpf(a.x, b.x, t), lerpf(a.y, b.y, s), -0.10 * sin(PI * t)))
		Moule.pose(self, Moule.tube(pts, 0.085, 14, Vector3.BACK), metal); var lon := 0.0
		for k in range(1, pts.size()): lon += pts[k].distance_to(pts[k - 1]); if lon > 0.16: lon = 0.0; var t := TorusMesh.new(); t.inner_radius = 0.075; t.outer_radius = 0.115; t.rings = 20; t.ring_segments = 6; var y := Moule.pose(self, t, metal); y.position = pts[k]; var d := (pts[k] - pts[k - 1]).normalized(); y.basis = Basis(Vector3.BACK.cross(d).normalized(), d, Vector3.BACK).orthonormalized()
		var av := PackedVector3Array(); for p in pts: av.append(p + Vector3(0, 0, 0.088)); var c := ShaderMaterial.new(); c.shader = load("res://shaders/ecrans/conduit.gdshader"); c.set_shader_parameter("teinte", {"glace": GLACE, "vapeur": VAPEUR}.get(l.type, EAU)); Moule.pose(self, Moule.tube(av, 0.022, 8, Vector3.BACK), c, false); tubes[l.de + ">" + l.vers] = c
	goutte = MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = 0.15; s.height = 0.30; goutte.mesh = s; var e := StandardMaterial3D.new(); e.albedo_color = Color(0.05, 0.25, 0.4); e.roughness = 0.05; e.emission_enabled = true; e.emission = Color(0.10, 0.55, 0.95); e.emission_energy_multiplier = 1.6; e.rim_enabled = true; goutte.material_override = e; add_child(goutte)
	var so := DirectionalLight3D.new(); so.rotation = Vector3(deg_to_rad(-38), deg_to_rad(-46), 0); so.light_color = Color(1.0, 0.97, 0.92); so.light_energy = 2.3; so.shadow_enabled = true; so.directional_shadow_max_distance = 60.0; so.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; add_child(so)
	var te := DirectionalLight3D.new(); te.rotation = Vector3(deg_to_rad(35), deg_to_rad(30), 0); te.light_color = Color(0.35, 0.6, 1.0); te.light_energy = 0.7; add_child(te); relit()
func relit() -> void:
	ouverts = {}; for c: Dictionary in run.choix(): ouverts[c.id] = c
	var libres := ouverts.values().filter(func(c: Dictionary) -> bool: return c.manque == ""); if vise == "" or not corps_.has(vise): vise = (libres[mini(1, libres.size() - 1)].id if libres.size() > 1 and libres[0].id != "T2" else libres[0].id) if not libres.is_empty() else "T2"
func _zone(id: String, r: float) -> Rect2: var a := ecran_de(corps_[id].noeud.position); var u := rond_de(corps_[id].noeud.position, 1.0).z; return Rect2(a.x - u * r * 1.2, a.y - u * r * 0.62, u * r * 2.4, u * r * 1.24)
func _bouton(k: int) -> Rect2: return Rect2(taille.x - 60 - 270 * (k + 1) + 15 * k, 96, 255, 54)
func met_en_page() -> void:
	bas = Rect2(80, taille.y - 372, taille.x - 160, 250); pupitre.cadre(bas, Color(0.10, 0.35, 0.50), 20.0, 26.0, 1.0); pupitre.touche("agir", Rect2(bas.end.x - 430, bas.end.y - 108, 404, 82), VERT); pupitre.touche("arbre", _bouton(0), VIOLET); pupitre.touche("hub", _bouton(1), EAU)
func _entre(id: String) -> void:
	if part != "": return
	if not ouverts.has(id) or ouverts[id].manque != "": son.emit("refus"); return
	part = id; depart = 0.0; son.emit("tisse")
func retour() -> void: ordre.emit("hub", null)
func special() -> void: ordre.emit("arbre", null)
func voisin(d: Vector2) -> String: var v := super(d); return v

func vit(dt: float) -> void:
	var h := (taille.y - 372 - 150) / taille.y; var large := 17.4; var u := maxf(large / (taille.x - 60.0), 6.35 / (taille.y * h)); var but := Vector3(0.35, -0.34 - (taille.y * 0.5 - (150 + taille.y * h * 0.5)) * u, 0); var d := taille.y * u / (2.0 * tan(deg_to_rad(cam.fov * 0.5)))
	if corps_.has(vise): but += corps_[vise].noeud.position * Vector3(0.03, 0.04, 0)
	var o := Vector3(0.10 + regard_doux.x * 0.05, 0.13 - regard_doux.y * 0.05, 1.0).normalized() * d
	if part != "":
		depart = minf(1.0, depart + dt / 1.1); var k := depart * depart * (3.0 - 2.0 * depart); var c: Vector3 = corps_[part].noeud.position; but = but.lerp(c, k); o = o.lerp(Vector3(0, 0.05, 3.6), k); env.tonemap_exposure = 1.15 * (1.0 - smoothstep(0.75, 1.0, depart))
		if depart >= 1.0: var p := part; part = ""; ordre.emit("entre", p); return
	cam.position = but + o; cam.look_at(global_position + but, Vector3.UP)
	for id: String in corps_:
		var c: Dictionary = corps_[id]; var a := 1.0 if id == run.module or (ouverts.has(id) and ouverts[id].manque == "") else 0.62 if run.visites.has(id) else 0.48; c.allume = lerpf(c.allume, a, 1.0 - exp(-dt * 3.0)); c.vise = lerpf(c.vise, 1.0 if vise == id else 0.0, 1.0 - exp(-dt * 10.0)); c.mat.set_shader_parameter("allume", c.allume); c.mat.set_shader_parameter("vise", c.vise); c.mat.set_shader_parameter("jour", lerpf(0.9, 1.5, c.allume)); c.noeud.position.z = 0.22 * c.vise
	for cle: String in tubes: var de := cle.get_slice(">", 0); var vers := cle.get_slice(">", 1); var passe: bool = run.visites.has(de) and (run.visites.has(vers) or run.module == vers); tubes[cle].set_shader_parameter("plein", 1.0 if passe else 0.0); tubes[cle].set_shader_parameter("ouvert", 1.0 if de == run.module and ouverts.has(vers) and ouverts[vers].manque == "" else 0.0)
	var m := run.ici(); goutte.position = place(m) + (Vector3(0.0, 0.05, 0.75) if run.module == "HUB" else Vector3(0, 0, 0.55)) + Vector3(0, 0.03 * sin(temps * 1.5), 0); goutte.scale = Vector3(1.0 + 0.08 * sin(temps * 2.3), 1.0 + 0.08 * sin(temps * 2.0 + 2.0), 1.0)

func ecrit(e: Encre) -> void:
	if part != "": return
	e.haut(); e.titre("LA STATION", Vector2(60, 74), 40); e.mot("Descente %d · %d salles franchies" % [run.graine % 1000, run.franchies] if run.en_cours() else "Choisissez la coursive : objectif, l’observatoire", Vector2(62, 110), 22, PALE); etat_run(e, run, mem, Vector2(taille.x - 62, 74))
	for q in [["arbre", "LES MÉMOIRES", 0], ["hub", "LE HUB", 1]]: e.titre(q[1], _bouton(q[2]).get_center() + Vector2(0, 7), 20, CLAIR, 1, 215)
	for m: Dictionary in Memoires.donnees().station.modules:
		if m.id.begins_with("N") and vise != m.id: continue
		var c: Dictionary = corps_[m.id]; var u := rond_de(c.noeud.position, 1.0); var y := u.y + u.z * (0.76 if not m.id in ["HUB", "OBS"] else 1.42 if m.id == "HUB" else 1.0) + 20.0; if m.id.begins_with("N"): y = u.y + u.z * 0.45 + 16
		var ouvert: bool = ouverts.has(m.id) and ouverts[m.id].manque == ""; var col := CLAIR if ouvert or vise == m.id or run.module == m.id else Color(PALE, 0.85); e.mot(m.nom, Vector2(u.x, y), 23 if vise == m.id else 21, col, gras, 1)
		if int(m.zone) in [1, 2, 3] and not m.id.begins_with("N"): var r: Array = RANGS[Descente.rangee(m)]; e.mot("%s · %+d °C" % [r[0], int(m.temp)], Vector2(u.x, y + 25), 21, Color(r[1], 1.0 if ouvert or vise == m.id else 0.65), null, 1)
		if ouverts.has(m.id) and ouverts[m.id].manque != "": var t := Memoires.dessin("cadenas"); e.draw_circle(Vector2(u.x, u.y), 34, Color(0.01, 0.02, 0.03, 0.8)); e.draw_arc(Vector2(u.x, u.y), 34, 0, TAU, 48, RANGS[Descente.rangee(m)][1], 3.0, true); e.draw_texture_rect(t, Rect2(u.x - 20, u.y - 20, 40, 40), false, RANGS[Descente.rangee(m)][1])
		if int(m.get("cran", 0)) > 0: e.mot("+%d" % m.cran, Vector2(u.x + u.z * 0.86, u.y - u.z * 0.42), 21, ROUGE, gras, 1)
		if run.visites.has(m.id) and m.id != "HUB": e.mot("FAIT", Vector2(u.x, u.y - u.z * 0.55), 21, VERT, gras, 1)
		if run.module == m.id: e.mot("VOUS", Vector2(u.x, u.y - u.z * (0.62 if m.id != "HUB" else 1.5)), 21, EAU, gras, 1)
	if corps_.has(vise):
		var z := _zone(vise, 0.34 if vise.begins_with("N") else 0.80); var c := VERT if ouverts.has(vise) and ouverts[vise].manque == "" else CLAIR
		for k in 4: var a := Vector2(1 if k % 2 == 0 else -1, 1 if k < 2 else -1); var p := z.get_center() + z.size * 0.5 * a + a * 3.0 * sin(temps * 4.0); e.draw_polyline(PackedVector2Array([p - Vector2(a.x * 26, 0), p, p - Vector2(0, a.y * 26)]), c, 5.0, true)
	_fiche(e); e.aide([["✛", "↑↓←→", "parcourir"], ["A", "ENTRÉE", "entrer"], ["Y", "Y", "les mémoires"], ["B", "ÉCHAP", "retour au hub"]], taille.y - 38.0)
static func etat_run(e: Encre, r: Descente, m: Memoires, ou: Vector2) -> void: ## la mémoire, le condensat, les vies : en haut à droite, partout pareil
	var x := ou.x; for q in [["memoire", str(m.memoire), VIOLET], ["condensat", "%d cL" % r.condensat, EAU], ["vie", str(r.vies), VERT]]: var l: float = e.p.gras.get_string_size(q[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 28).x; e.mot(q[1], Vector2(x, ou.y), 28, CLAIR, e.p.gras, -1); x -= l + 44; e.draw_texture_rect(Memoires.dessin(q[0]), Rect2(x, ou.y - 27, 34, 34), false, q[2]); x -= 30
func _fiche(e: Encre) -> void:
	var m := Descente.module_de(vise); var x := bas.position.x + 32; var y := bas.position.y + 58; var r := Rect2(bas.end.x - 430, bas.end.y - 108, 404, 82)
	if m.is_empty(): e.titre("LES MÉMOIRES" if vise == "arbre" else "LE HUB", Vector2(x, y), 32); e.bloc("Ce que vous savez faire, et ce que vous pouvez apprendre." if vise == "arbre" else "Revenir au hub abandonne cette descente : le condensat reste où vous êtes." if run.en_cours() else "Revenir à la cuve, au comptoir et à l’Aîné.", Vector2(x, y + 50), 1000, 25, PALE); return
	var g: Array = RANGS[Descente.rangee(m)]; e.titre(m.nom, Vector2(x, y), 32, CLAIR, 0, 760); var n := int(m.niveaux); e.mot("%s · %d salle%s" % [Memoires.donnees().station.zones[int(m.zone)].nom.to_upper(), n, "s" if n > 1 else ""], Vector2(x, y + 36), 21, g[1]); e.bloc(m.desc, Vector2(x, y + 74), 800, 23, PALE)
	var mx := x + 860; var l: Array = run.mecaniques(vise); if not l.is_empty(): e.mot("ON Y TROUVE", Vector2(mx, y - 8), 21, PALE)
	for i in l.size(): var q: Dictionary = Memoires.donnees().mecaniques.filter(func(k: Dictionary) -> bool: return k.id == l[i])[0]; e.mot(q.nom, Vector2(mx, y + 28 + i * 84), 25, {"glace": GLACE, "gaz": VAPEUR}.get(q.famille, EAU), gras); e.bloc(q.dit, Vector2(mx, y + 56 + i * 84), minf(420, r.position.x - mx - 20), 21, PALE)
	var c: Dictionary = ouverts.get(vise, {}); var t := "HORS D’ATTEINTE"; var col := PALE
	if run.visites.has(vise): t = "DÉJÀ TRAVERSÉ"
	elif run.module == vise: t = "VOUS Y ÊTES"
	elif not c.is_empty(): t = "ENTRER" if c.manque == "" else "SE GAGNE AU NŒUD %d" % (1 if c.manque == "solidification" else 2); col = VERT if c.manque == "" else g[1]
	e.titre(t, r.get_center() + Vector2(0, 8), 22, col, 1, r.size.x - 40)
	if c.get("injecte", false): e.mot("Vanne d’injection : %d %% des ressources retenues" % int(m.depart.retenue * 100), Vector2(r.get_center().x, r.position.y - 22), 21, VAPEUR, null, 1)
