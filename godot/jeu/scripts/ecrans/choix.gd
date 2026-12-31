class_name Choix extends Plateau
## L'OBSERVATOIRE, au bout : la coupole du télescope d'un côté, le sas
## d'éjection de l'autre. Le choix est un geste, et ce qu'on a déjà donné reste là.

const DIT := {
	devoir = [["LE PREMIER MIROIR", "Le volume s’étend dans la coupole et se tend, sans un pli. Dans le verre du télescope, il se voit, et il comprend ce qu’il est depuis le début : pas un échantillon, pas une fuite. Un miroir."], ["LE DEUXIÈME MIROIR", "Le deuxième miroir rejoint le premier dans la coupole. Il en manque un."], ["LE TROISIÈME MIROIR", "Le télescope voit enfin. Le front arrive ; le reflet du miroir donne le signal, le bouclier tire au bon instant, et il tient. L’humanité est sauvée. La station est évacuée, puis abandonnée. À bord, la part du volume qui n’est pas devenue miroir se réveille, seule."]],
	liberte = [["LA COQUE DE GLACE", "Dans le sas, le volume gèle une coque à sa mesure, mince et dure. Derrière la porte extérieure, il n’y a que le dehors. Pour la première fois, il comprend qu’il peut partir."], ["LE GAZ", "Le gaz est inséré dans la coque de glace. Il manque le liquide."], ["LA CAPSULE", "Le liquide entre dans la coque, chasse le gaz, et la capsule part. Le front passe ; l’humanité disparaît. La capsule descend vers la Terre, et le volume l’ensemence."]]}
var mem: Memoires; var run: Descente; var pris := ""; var depuis := 0.0; var miroirs: Array = []; var capsule: Array = []; var porte := {}; var cote_ := {}

func compte(c: String) -> int: return mini(3, mem.fins.count(c))
func batit() -> void:
	cam.fov = 34.0; ciel.set_shader_parameter("fond", Color(0.03, 0.045, 0.07)); ciel.set_shader_parameter("force", 1.0); Ciel.pose(self, Vector3(0, -31, -40), 27.0, -70.0, Vector3(0.4, 0.5, 0.2), 1.6, mini(3, 1 + maxi(compte("devoir"), compte("liberte")))); var sol := Pieces.tole(self, Vector3(0, -0.15, 0.6), Vector2(19, 9.0), 0.3, Pieces.acier(), 0.8); sol.rotation.x = -PI / 2
	for x in [-7.6, -0.0, 7.6]: Pieces.tole(self, Vector3(x, 3.0, -1.9), Vector2(0.5, 6.2), 0.5, Pieces.acier(), 0.1)
	Pieces.tole(self, Vector3(0, 0.45, -1.9), Vector2(16, 0.9), 0.4, Pieces.acier(), 0.1); Pieces.tole(self, Vector3(0, 0.95, -1.7), Vector2(15, 0.05), 0.06, Pieces.lueur(Color(0.7, 0.88, 1.0), 1.6), 0.01)
	# la coupole : le tube du télescope, et trois facettes à tendre
	var t := Pieces.neuf(self, Vector3(-3.2, 0, -0.2), 0.28); cote_.devoir = t; Pieces.cyl(t, Vector3(0, 0.4, 0), 1.3, 0.8, Pieces.acier(), 0.9, 12); var b := Pieces.neuf(t, Vector3(0, 2.75, 0)); b.rotation.x = -0.35; for s in [-1.0, 1.0]: Pieces.tole(t, Vector3(s * 1.45, 1.6, 0), Vector2(0.26, 2.6), 0.7, Pieces.acier(), 0.08)
	var f := Pieces.cyl(b, Vector3(0, 0, -0.35), 1.36, 1.1, Pieces.noir(), 1.36, 56); f.rotation.x = PI / 2; var an := Pieces.anneau(b, Vector3(0, 0, 0.22), 1.38, 0.10, Pieces.laiton()); an.rotation.x = PI / 2
	for k in 3:
		var p := PackedVector2Array([Vector2.ZERO]); for q in 13: var a := TAU * (k + q / 12.0) / 3.0 + PI / 2; p.append(Vector2(cos(a), sin(a)) * 1.24)
		var c := Vector2(cos(TAU * (k + 0.5) / 3.0 + PI / 2), sin(TAU * (k + 0.5) / 3.0 + PI / 2)) * 0.05; for q in p.size(): p[q] += c
		var m := StandardMaterial3D.new(); m.metallic = 1.0; m.roughness = 0.03; m.albedo_color = Color(0.80, 0.93, 1.0); m.emission_enabled = true; m.emission = Color(0.10, 0.42, 0.75); var o := Moule.pose(b, Moule.tire(p, PackedVector2Array([Vector2(0, 0.20), Vector2(0, 0.26), Vector2(0.02, 0.28)])), m); miroirs.append({n = o, m = m, k = 1.0 if k < compte("devoir") else 0.0}); Pieces.tole(b, Vector3(0, 0, 0.18), Vector2(2.2, 2.2), 0.01, Pieces.noir(), 0.64)
	# le sas d'éjection : la capsule sur son berceau, la porte derrière
	var g := Pieces.neuf(self, Vector3(3.2, 0, -0.5), -0.28); cote_.liberte = g; porte = Pieces.sas(g, 1.75); var be := Pieces.neuf(g, Vector3(0, 2.0, 1.25)); Pieces.tole(g, Vector3(0, 0.35, 1.25), Vector2(1.7, 0.7), 1.0, Pieces.acier(), 0.12); for s in [-1.0, 1.0]: Pieces.tuyau(g, [Vector3(s * 0.7, 0.7, 1.25), Vector3(s * 1.0, 1.3, 1.25), Vector3(s * 0.84, 2.0, 1.25)], 0.07, Pieces.laiton())
	for k in 3: # la coque, le gaz, le liquide
		var s := SphereMesh.new(); s.radius = [0.86, 0.74, 0.52][k]; s.height = s.radius * 2.3; var m: Material
		if k == 0: var q := StandardMaterial3D.new(); q.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; q.albedo_color = Color(0.80, 0.94, 1.0, 0.26); q.roughness = 0.08; q.rim_enabled = true; q.rim = 1.0; q.emission_enabled = true; q.emission = Color(0.25, 0.5, 0.65); q.emission_energy_multiplier = 0.35; m = q
		else: m = Pieces.bocal([Color.WHITE, Color(1.0, 0.72, 0.40), Color(0.12, 0.62, 0.95)][k], s.height, 1.0, 1.0)
		var o := Moule.pose(be, s, m); o.sorting_offset = [2.0, 0.0, 1.0][k]; capsule.append({n = o, k = 1.0 if k < compte("liberte") else 0.0})
	cible("devoir", func() -> Vector3: return rond_de(cote_.devoir.position + Vector3(0, 2.6, 0), 1.9), func() -> void: _choisit("devoir"), func() -> bool: return pris == "" and compte("devoir") < 3); cible("liberte", func() -> Vector3: return rond_de(cote_.liberte.position + Vector3(0, 2.1, 0.8), 1.9), func() -> void: _choisit("liberte"), func() -> bool: return pris == "" and compte("liberte") < 3)
	vise = "devoir" if compte("devoir") < 3 else "liberte"; var so := DirectionalLight3D.new(); so.rotation = Vector3(deg_to_rad(-48), deg_to_rad(35), 0); so.light_energy = 1.4; so.light_color = Color(1.0, 0.95, 0.88); so.shadow_enabled = true; so.directional_shadow_max_distance = 40.0; so.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; add_child(so)
	lampe(Vector3(-3.4, 3.8, 2.6), Color(0.45, 0.78, 1.0), 2.4, 7.0); lampe(Vector3(3.2, 3.4, 2.8), Color(0.75, 0.95, 1.0), 2.4, 7.0)
func _choisit(c: String) -> void: pris = c; depuis = 0.0; son.emit("tisse"); mem.fins.append(c); cibles.clear(); cible("fin", func() -> Rect2: return Rect2(taille.x * 0.5 - 260, taille.y - 172, 520, 76), func() -> void: _part()); vise = "fin"; pupitre.vide(); pupitre.cale(cam, taille); pupitre.touche("fin", la_cible("fin").ou.call(), VERT); range_couches(pupitre)
func _part() -> void: if depuis > 1.5: ordre.emit("fin", pris)
func retour() -> void:
	if pris != "": _part()
	else: ordre.emit("pause", null)
func vit(dt: float) -> void:
	depuis += dt; var x := 0.0 if pris == "" else (-1.0 if pris == "devoir" else 1.0) * smoothstep(0.0, 1.4, depuis); var v := -0.35 if vise == "devoir" else 0.35 if vise == "liberte" else 0.0
	cam.position = cam.position.lerp(Vector3(x * 2.6 + v + regard_doux.x * 0.4, 2.9 - regard_doux.y * 0.25, 13.2 - absf(x) * 3.6), 1.0 if temps < 0.1 else 1.0 - exp(-dt * 3.0)); var but := Vector3(x * 3.0 + v * 0.6, 2.15 - absf(x) * 0.7, 0); cam.look_at(global_position + but, Vector3.UP); var p := 1.0 - exp(-dt * 1.6)
	for k in 3: var m: Dictionary = miroirs[k]; m.k = lerpf(m.k, 1.0 if k < compte("devoir") else 0.0, p); m.n.scale = Vector3(m.k, m.k, 1.0) + Vector3.ONE * 0.001; m.m.emission_energy_multiplier = 0.25 + 3.0 * m.k * (1.0 - m.k) + 0.3 * jauge * float(vise == "devoir")
	for k in 3: var m: Dictionary = capsule[k]; m.k = lerpf(m.k, 1.0 if k < compte("liberte") else 0.0, p); m.n.scale = Vector3.ONE * (m.k + 0.001); m.n.position = Vector3(0, 0.03 * sin(temps * 0.9 + k), -3.5 * smoothstep(1.5, 5.0, depuis) if pris == "liberte" and compte("liberte") == 3 else 0.0); m.n.rotation.z = PI / 2
	for l: MeshInstance3D in porte.lames: l.position.x = lerpf(l.position.x, 1.2 if pris == "liberte" and compte("liberte") == 3 else 0.12 if vise == "liberte" else 0.0, 1.0 - exp(-dt * 3.0))
func ecrit(e: Encre) -> void:
	e.haut(); e.titre("L’OBSERVATOIRE", Vector2(60, 74), 40); e.mot("Vous êtes au bout de la station. Ce qu’il reste de vous ira quelque part.", Vector2(62, 112), 23, PALE)
	if pris != "":
		var q: Array = DIT[pris][compte(pris) - 1]; var a := smoothstep(1.0, 2.0, depuis); var y := taille.y - 420.0; var x := taille.x * 0.5 - 720.0; e.draw_style_box(Ui.boite(Color(0.005, 0.012, 0.02, 0.86 * a), Color(EAU, 0.35 * a), 1, 10, 0), Rect2(x - 40, y - 62, 1520, 280)); e.titre(q[0], Vector2(taille.x * 0.5, y), 32, Color(VERT, a), 1); e.bloc(q[1], Vector2(x, y + 48), 1440, 27, Color(CLAIR, a), null, HORIZONTAL_ALIGNMENT_CENTER); e.titre("VOIR LA SUITE" if compte(pris) == 3 else "REVENIR DANS LA CUVE", Vector2(taille.x * 0.5, taille.y - 126), 22, Color(CLAIR, a), 1); return
	for c in ["devoir", "liberte"]:
		var p := ecran_de(cote_[c].position + Vector3(0, 0.1, 1.6)); var on: bool = vise == c; var n := compte(c); var y: float = taille.y - 236.0; e.titre({"devoir": "RESTER, ET DEVENIR MIROIR", "liberte": "PARTIR PAR LE SAS"}[c], Vector2(p.x, y), 27, CLAIR if on else PALE, 1, 760); e.mot("Cette voie est accomplie." if n >= 3 else ["Le télescope attend trois miroirs. %d posé%s.", "La capsule attend trois parts : coque, gaz, liquide. %d posée%s."][int(c == "liberte")] % [n, "s" if n > 1 else ""], Vector2(p.x, y + 38), 22, VERT if n >= 3 else PALE, null, 1, 800)
		if on: e.draw_rect(Rect2(p.x - 160, y + 62, 320, 10), Color(PALE, 0.25)); e.draw_rect(Rect2(p.x - 160, y + 62, 320 * jauge, 10), VERT)
	e.aide([["✛", "←→", "se tourner"], ["A", "ENTRÉE", "maintenir pour se donner"]], taille.y - 38.0)
