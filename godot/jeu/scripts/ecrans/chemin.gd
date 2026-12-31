class_name Chemin extends Station
## LE CHEMIN DANS LE MODULE : la caméra est entrée. Trois voies, un rang par
## salle ; on choisit la porte suivante en voyant où elle mène.

const TEINTES := {salle = EAU, economat = Color(1.0, 0.80, 0.42), repos = VIOLET, don = VERT}
var noeuds: Array = []; var fils := {}; var plan := Ui.Apercu.new(); var vu := ""; var larg := 10.2; var corps_mat: ShaderMaterial

func ou(q: Dictionary) -> Vector3: var n := run.grille().size(); return Vector3((float(q.rang) - (n - 1) * 0.5) * (1.52 if n > 1 else 0.0), (1.0 - float(q.voie)) * 0.98 - 0.02, 1.05)
func batit() -> void:
	cam.fov = 28.0; var m := run.ici(); var tint: Color = RANGS[Descente.rangee(m)][1]; ciel.set_shader_parameter("fond", Color(0.03, 0.045, 0.07)); Ciel.pose(self, Vector3(16, -30, -34), 26.0, -55.0, Vector3(0.45, -0.6, 0.2), 1.0, etape)
	corps_mat = habit(1.0, tint); var x := Moule.pose(self, modele(m.id), corps_mat); var petit: bool = m.id.begins_with("N") or m.id == "OBS"; x.position = Vector3.ZERO if petit else Vector3(-3.4, 0, 0) * 1.02; x.scale = Vector3.ONE * (1.65 if m.id.begins_with("N") else 1.0 if petit else 1.02); corps_mat.set_shader_parameter("jour", 0.75)
	if petit: x.position.z = -1.6
	var metal := Pupitre.metal("sas", Color(0.30, 0.34, 0.39), 0.42, 0.3); var g := run.grille()
	for l: Array in g:
		for q: Dictionary in l:
			var r := 0.27 if q.nature == "salle" else 0.24; var d := Medaille.fait(self, "depot" if q.depot else ("glace" if Descente.rangee(m) == "haut" else "gaz" if Descente.rangee(m) == "bas" else "liquide") if q.nature == "salle" else q.nature, tint if q.nature == "salle" else TEINTES[q.nature], r, "octogone" if q.nature == "salle" else "lobes" if q.nature == "economat" else "rond"); d.noeud.position = ou(q)
			if q.prime != "": var t := TorusMesh.new(); t.inner_radius = r * 1.12; t.outer_radius = r * 1.24; t.rings = 40; t.ring_segments = 8; var y := Moule.pose(d.noeud, t, Pupitre.metal("or", Color(0.85, 0.58, 0.20), 0.25, 0.2)); y.rotation.x = PI / 2
			var c := q; var id := "n%d-%d" % [q.rang, q.voie]; noeuds.append({q = q, id = id, med = d}); cible(id, func() -> Vector3: return rond_de(ou(c), 0.36), func() -> void: _ouvre(c))
			for s: int in q.suivants:
				var v: Dictionary = g[q.rang + 1][s]; var a := ou(q) + Vector3(r, 0, -0.10); var b := ou(v) - Vector3(r, 0, 0.10); var pts := PackedVector3Array(); for k in 17: var t := k / 16.0; pts.append(Vector3(lerpf(a.x, b.x, t), lerpf(a.y, b.y, smoothstep(0.1, 0.9, t)), a.z - 0.05 * sin(PI * t)))
				var k := ShaderMaterial.new(); k.shader = load("res://shaders/ecrans/conduit.gdshader"); k.set_shader_parameter("teinte", tint); Moule.pose(self, Moule.tube(pts, 0.042, 12, Vector3.BACK), k); fils["%d-%d>%d" % [q.rang, q.voie, s]] = k
	goutte = MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = 0.16; s.height = 0.32; goutte.mesh = s; var e := StandardMaterial3D.new(); e.albedo_color = Color(0.05, 0.25, 0.4); e.roughness = 0.05; e.emission_enabled = true; e.emission = Color(0.10, 0.55, 0.95); e.emission_energy_multiplier = 1.6; e.rim_enabled = true; goutte.material_override = e; add_child(goutte)
	cible("arbre", func() -> Rect2: return _bouton(0), func() -> void: ordre.emit("arbre", null)); cible("hub", func() -> Rect2: return _bouton(1), func() -> void: ordre.emit("station", null))
	var so := DirectionalLight3D.new(); so.rotation = Vector3(deg_to_rad(-40), deg_to_rad(-44), 0); so.light_color = Color(1.0, 0.97, 0.92); so.light_energy = 1.7; so.shadow_enabled = true; so.directional_shadow_max_distance = 60.0; so.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; add_child(so)
	calque.add_child(plan); plan.mouse_filter = Control.MOUSE_FILTER_IGNORE; relit()
func relit() -> void:
	var p := run.portes(); if not p.is_empty() and not vise.begins_with("n%d-" % run.rang): var c: Dictionary = p[mini(1, p.size() - 1)]; vise = "n%d-%d" % [c.rang, c.voie]
	change()
func met_en_page() -> void: super(); plan.position = Vector2(bas.end.x - 830, bas.position.y + 14); plan.size = Vector2(376, bas.size.y - 28)
func _le(id: String) -> Dictionary:
	for n: Dictionary in noeuds: if n.id == id: return n.q
	return {}
func change() -> void:
	var q := _le(vise); plan.visible = not q.is_empty() and q.nature == "salle" and q.rang == run.rang
	if plan.visible: var s := run.salle_de(q); if vu != s.chemin: vu = s.chemin; plan.montre(s.chemin)
func _permis(q: Dictionary) -> bool: return run.portes().any(func(x: Dictionary) -> bool: return x.rang == q.rang and x.voie == q.voie)
func _ouvre(q: Dictionary) -> void:
	if part != "": return
	if _permis(q): part = "n%d-%d" % [q.rang, q.voie]; depart = 0.0; son.emit("tisse")
	else: son.emit("refus")
func retour() -> void: ordre.emit("pause", null)
func vit(dt: float) -> void:
	var u := maxf(12.4 / (taille.x - 60.0), 5.4 / (taille.y - 500.0)); var but := Vector3(0, -(taille.y * 0.5 - (130 + (taille.y - 502) * 0.5)) * u, 0.4); var d := taille.y * u / (2.0 * tan(deg_to_rad(cam.fov * 0.5))); var o := Vector3(-0.06 + regard_doux.x * 0.05, 0.10 - regard_doux.y * 0.05, 1.0).normalized() * d; var q := _le(vise); if not q.is_empty(): but += ou(q) * Vector3(0.04, 0.03, 0)
	if part != "":
		depart = minf(1.0, depart + dt / 0.9); var k := depart * depart * (3.0 - 2.0 * depart); but = but.lerp(ou(_le(part)), k); o = o.lerp(Vector3(0, 0, 0.9), k); env.tonemap_exposure = 1.15 * (1.0 - smoothstep(0.7, 1.0, depart))
		if depart >= 1.0: var c := _le(part); part = ""; ordre.emit("noeud", c); return
	cam.position = but + o; cam.look_at(global_position + but, Vector3.UP)
	for n: Dictionary in noeuds: var fait: bool = n.q.rang < run.trace.size() and run.trace[n.q.rang] == n.q.voie; var p := _permis(n.q); n.med.maj(1.0 if fait or p else 0.0, 1.0 if p else 0.0, 1.0 if vise == n.id else 0.0, dt); n.med.noeud.position = ou(n.q) + Vector3(0, 0, 0.12 * n.med.e.vise); n.med.noeud.scale = Vector3.ONE * (1.0 if p or fait or n.q.rang > run.rang else 0.8)
	for cle: String in fils: var r := int(cle.get_slice("-", 0)); var v := int(cle.get_slice("-", 1).get_slice(">", 0)); var s := int(cle.get_slice(">", 1)); var passe: bool = r < run.trace.size() and run.trace[r] == v; fils[cle].set_shader_parameter("plein", 1.0 if passe and r + 1 < run.trace.size() and run.trace[r + 1] == s else 0.0); fils[cle].set_shader_parameter("ouvert", 1.0 if passe and r + 1 == run.rang else 0.35 if r >= run.rang else 0.0)
	var ici := Vector3(-4.9, 0, 1.05) if run.trace.is_empty() else ou({rang = run.trace.size() - 1, voie = run.trace[-1]}) + Vector3(0, 0.0, 0.3); goutte.position = ici + Vector3(0, 0.03 * sin(temps * 1.5), 0); goutte.scale = Vector3(1.0 + 0.08 * sin(temps * 2.3), 1.0 + 0.08 * sin(temps * 2.0 + 2.0), 1.0)
func ecrit(e: Encre) -> void:
	if part != "": return
	var m := run.ici(); var g := run.grille(); var tint: Color = RANGS[Descente.rangee(m)][1]; e.haut(); e.titre(m.nom, Vector2(60, 74), 40, CLAIR, 0, 1100); e.mot("Salle %d sur %d · %s" % [mini(run.rang + 1, g.size()), g.size(), RANGS[Descente.rangee(m)][0].to_lower()], Vector2(62, 110), 22, tint); etat_run(e, run, mem, Vector2(taille.x - 62, 74))
	for q in [["arbre", "LES MÉMOIRES", 0], ["hub", "LA STATION", 1]]: e.titre(q[1], _bouton(q[2]).get_center() + Vector2(0, 7), 20, CLAIR, 1, 215)
	for n: Dictionary in noeuds:
		var r := rond_de(ou(n.q), 0.30); if n.q.prime != "" and n.q.rang >= run.rang: e.mot({"memoire": "MÉM ×2", "condensat": "COND ×2", "tirage": "CARTE"}[n.q.prime], Vector2(r.x, r.y + r.z + 30), 21, Color(1.0, 0.82, 0.45), gras, 1)
		elif n.q.nature != "salle" and n.q.rang >= run.rang: e.mot({"economat": "ÉCONOMAT", "repos": "REPOS", "don": "DON"}[n.q.nature], Vector2(r.x, r.y + r.z + 30), 21, TEINTES[n.q.nature], gras, 1)
		if vise == n.id: for k in 4: var a := Vector2(1 if k % 2 == 0 else -1, 1 if k < 2 else -1); var p := Vector2(r.x, r.y) + a * (r.z * 1.12 + 3.0 * sin(temps * 4.0)); e.draw_polyline(PackedVector2Array([p - Vector2(a.x * 20, 0), p, p - Vector2(0, a.y * 20)]), VERT if _permis(n.q) else CLAIR, 5.0, true)
	_fiche(e); e.aide([["✛", "↑↓←→", "parcourir"], ["A", "ENTRÉE", "ouvrir la porte"], ["Y", "Y", "les mémoires"], ["B", "ÉCHAP", "pause"]], taille.y - 38.0)
func _fiche(e: Encre) -> void:
	var q := _le(vise); var x := bas.position.x + 32; var y := bas.position.y + 58; var r := Rect2(bas.end.x - 430, bas.end.y - 108, 404, 82); var large := plan.position.x - x - 30 if plan.visible else r.position.x - x - 40
	if q.is_empty(): e.titre("LES MÉMOIRES" if vise == "arbre" else "LA STATION", Vector2(x, y), 32); e.bloc("Ce que vous savez faire, et ce que vous pouvez apprendre." if vise == "arbre" else "Revoir la carte entière, sans rien perdre.", Vector2(x, y + 50), large, 25, PALE); return
	if q.nature == "salle":
		if q.rang != run.rang: e.titre("SALLE %d" % (q.rang + 1), Vector2(x, y), 32); e.bloc("On saura ce que c’est une fois devant la porte. Chaque porte ouverte ferme les autres voies de son rang.", Vector2(x, y + 50), large, 25, PALE)
		else: var s := run.salle_de(q); e.titre(str(s.nom).to_upper(), Vector2(x, y), 32, CLAIR, 0, large); e.bloc("Votre dépôt vous y attend : %d cL." % run.depot.cl if q.depot else plan.resume, Vector2(x, y + 48), large, 22, VERT if q.depot else PALE)
	else: e.titre(Descente.NOMS[q.nature], Vector2(x, y), 32, TEINTES[q.nature]); e.bloc({"economat": "L’automate échange votre condensat contre ce qu’il lui reste.", "repos": "Une alcôve intacte : on y refait une chose, une seule.", "don": "Une bonbonne que personne n’a réclamée."}[q.nature], Vector2(x, y + 50), large, 25, PALE)
	if q.prime != "": e.mot("PRIME · " + Descente.PRIMES[q.prime], Vector2(r.get_center().x, r.position.y - 24), 22, Color(1.0, 0.82, 0.45), gras, 1)
	var p := _permis(q); e.titre("OUVRIR" if p else "DERRIÈRE VOUS" if q.rang < run.rang else "PLUS LOIN" if q.rang > run.rang else "VOIE FERMÉE", r.get_center() + Vector2(0, 8), 22, VERT if p else PALE, 1, r.size.x - 40)
