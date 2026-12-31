class_name Recolte extends Plateau
## AU SAS : ce qui est arrivé se verse dans la fiole, et trois instruments
## se présentent. Un seul lieu, un seul temps : rien à passer pour choisir.

const VERSE := 1.8
var bilan := {}; var table: Array = []; var bans := 0; var relances := 0; var bourse := 0; var titre_ := "SAS FRANCHI"; var nom_salle := ""; var suite := "CONTINUER"; var tirages := 1
var run: Descente; var mem: Memoires; var fiole: ShaderMaterial; var pods: Array = []; var elan := {}; var fini := -1.0; var pris := -1; var depuis := 0.0

func batit() -> void:
	cam.fov = 32.0; ciel.set_shader_parameter("fond", Color(0.03, 0.045, 0.065)); ciel.set_shader_parameter("force", 1.1); Pieces.mur(self, VERT); var g := Pieces.neuf(self, Vector3(-3.35, 0, 0.2)); fiole = Pieces.bocal(Color(0.12, 0.62, 0.95), 2.9, 0.0, 1.0); Pieces.cyl(g, Vector3(0, 1.95, 0), 0.62, 2.9, fiole, -1.0, 56).sorting_offset = 1.0
	Pieces.cyl(g, Vector3(0, 0.24, 0), 0.90, 0.48, Pieces.acier(), 0.72); Pieces.cyl(g, Vector3(0, 3.52, 0), 0.70, 0.24, Pieces.acier(), 0.78); Pieces.anneau(g, Vector3(0, 0.50, 0), 0.66, 0.04, Pieces.laiton()); Pieces.anneau(g, Vector3(0, 3.40, 0), 0.66, 0.04, Pieces.laiton()); Pieces.tuyau(g, [Vector3(0, 3.6, 0), Vector3(0, 4.3, -0.2), Vector3(-0.9, 5.0, -1.2), Vector3(-1.0, 6.2, -1.6)], 0.16, Pieces.acier())
	for k in 4: var a := TAU * (k + 0.5) / 4.0; Pieces.cyl(g, Vector3(cos(a) * 0.68, 1.95, sin(a) * 0.68), 0.03, 2.9, Pieces.laiton(), -1.0, 10)
	for k in 9: Pieces.tole(g, Vector3(0.0, 0.8 + k * 0.29, 0.64), Vector2(0.22 if k % 4 == 0 else 0.12, 0.018), 0.01, Pieces.lueur(Color(0.7, 0.9, 1.0), 1.0), 0.004)
	lampe(Vector3(-2.2, 3.4, 2.8), Color(0.7, 0.88, 1.0), 3.4, 9.0, not modeste); lampe(Vector3(2.4, 3.6, 2.6), Color(1.0, 0.93, 0.84), 3.4, 8.0); lampe(Vector3(2.2, 0.9, 1.4), Color(0.25, 0.9, 0.7), 0.7, 6.0); dresse()
func dresse() -> void: ## les trois socles, et ce qu'ils portent
	for p: Dictionary in pods: remove_child(p.noeud); p.noeud.queue_free()
	pods = []; cibles.clear(); elan = {}; depuis = temps
	for i in table.size():
		var n := Pieces.neuf(self, _place(i)); var prix: int = int(table[i].prix); var c := VERT if prix == 0 else Color(1.0, 0.74, 0.35); var l := Pieces.lueur(c, 0.5); Pieces.cyl(n, Vector3(0, -1.60, 0), 0.62, 0.30, Pieces.acier(), 0.52, 8); Pieces.anneau(n, Vector3(0, -1.43, 0), 0.46, 0.03, l); var t := Pieces.neuf(n); Pieces.tole(t, Vector3.ZERO, Vector2(1.62, 1.95), 0.22, Pieces.acier(), 0.16); Pieces.tole(t, Vector3(0, 0, 0.10), Vector2(1.44, 1.77), 0.06, Pieces.noir(), 0.13)
		var ex := Moule.pan(Vector2(1.50, 1.83), 0.14); Moule.pose(t, Moule.tire(ex, PackedVector2Array([Vector2(0, 0.12), Vector2(0, 0.145), Vector2(0.025, 0.145), Vector2(0.025, 0.12)]), false), l, false)
		var k: int = icones().find(table[i].carte.id); if k >= 0: Pieces.vignette(t, load("res://textures/instruments-icones.webp"), Rect2(k % 8 * 256, k / 8 * 256, 256, 256), Vector2(1.36, 1.36), Vector3(0, 0.05, 0.26))
		pods.append({noeud = n, plaque = t, lueur = l, k = 0.0}); var j := i; cible("c%d" % i, func() -> Rect2: var a := ecran_de(_place(j) + Vector3(-0.85, 1.0, 0.2)); var b := ecran_de(_place(j) + Vector3(0.85, -1.0, 0.2)); return Rect2(a, b - a), func() -> void: _prend(j), func() -> bool: return prix > 0 and prix <= bourse)
	if table.is_empty(): cible("passe", func() -> Rect2: return _bouton(0), func() -> void: retour())
	else:
		cible("relance", func() -> Rect2: return _bouton(1), func() -> void: special()); cible("passe", func() -> Rect2: return _bouton(0), func() -> void: retour())
	if la_cible(vise).is_empty(): vise = "c1" if table.size() > 1 else cibles[0].id
	if pret: pupitre.vide(); pupitre.cale(cam, taille); met_en_page(); range_couches(self)
static func icones() -> Array: return JSON.parse_string(FileAccess.get_file_as_string("res://donnees.json")).icones
func _place(i: int) -> Vector3: return Vector3(0.05 + (i + (3 - table.size()) * 0.5) * 2.05, 2.72, 0.0)
func _bouton(k: int) -> Rect2: return Rect2(taille.x - 80 - 420 - k * 452, taille.y - 172, 420, 74)
func met_en_page() -> void:
	for id in ["passe", "relance"]: var c := la_cible(id); if not c.is_empty(): pupitre.touche(id, c.ou.call(), EAU)
func _prend(i: int) -> void:
	if fini >= 0.0: return
	if int(table[i].prix) > bourse: son.emit("refus"); return
	son.emit("tisse"); pris = i; fini = 0.0
func retour() -> void: if fini < 0.0: ordre.emit("prend", null)
func special() -> void:
	if fini < 0.0 and relances > 0 and not table.is_empty(): son.emit("pas"); ordre.emit("relance", null)
	else: son.emit("refus")
func epaule(s: int) -> void: if s > 0 and bans > 0 and vise.begins_with("c") and fini < 0.0: son.emit("refus"); ordre.emit("bannit", vise.trim_prefix("c").to_int())
func _input(ev: InputEvent) -> void: super(ev); if pret and ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_RIGHT: epaule(1)
func vit(dt: float) -> void:
	cam.position = Vector3(0.45 + regard_doux.x * 0.35, 2.5 - regard_doux.y * 0.2, 12.4 - 0.7 * smoothstep(0.0, 1.0, minf(temps, 1.0))); cam.look_at(global_position + Vector3(0.45, 2.05, 0), Vector3.UP)
	var v := smoothstep(0.1, VERSE, temps); fiole.set_shader_parameter("niveau", 0.03 + 0.93 * v * clampf(float(bilan.surplus) / maxf(0.01, float(bilan.base)), 0.0, 1.0)); fiole.set_shader_parameter("force", 1.0 + 0.8 * v * (1.0 - v) * 4.0)
	if fini >= 0.0: fini += dt; if fini > 0.75: var q: Dictionary = table[pris]; fini = -1.0; pris = -1; ordre.emit("prend", q); return
	for i in pods.size():
		var p: Dictionary = pods[i]; var on := vise == "c%d" % i; p.k = lerpf(p.k, 1.0 if on else 0.0, 1.0 - exp(-dt * 10.0)); var entre := smoothstep(0.0, 1.0, clampf((temps - depuis - 0.25 - i * 0.14) / 0.55, 0.0, 1.0)); var part := clampf(fini, 0.0, 0.75) / 0.75
		p.noeud.position = _place(i) + Vector3(0, (entre - 1.0) * 4.5, 0.55 * p.k); p.plaque.position = Vector3(0, 0.03 * sin(temps * 1.3 + i), 0); p.plaque.rotation = Vector3(-regard_doux.y * 0.10 * p.k, regard_doux.x * 0.22 * p.k + 0.05 * sin(temps * 0.7 + i * 2.0), 0); p.lueur.emission_energy_multiplier = 0.45 + 2.2 * p.k + 1.5 * jauge * float(on)
		if fini >= 0.0: if i == pris: p.plaque.position += Vector3(0, 0.2, 2.2) * part * part; p.plaque.rotation.y += TAU * part * part
		elif fini >= 0.0: p.noeud.position.y -= 4.0 * part * part
func ecrit(e: Encre) -> void:
	e.haut(); e.titre(titre_, Vector2(60, 74), 40, VERT); e.mot("%s · %.1f s" % [nom_salle, float(bilan.temps)], Vector2(62, 110), 22, PALE)
	if run != null: etat(e)
	else: e.mot("%d cL en poche" % bourse, Vector2(taille.x - 62, 74), 25, EAU, gras, -1)
	var v := smoothstep(0.1, VERSE, temps); var p := ecran_de(Vector3(-2.45, 3.35, 0.2)); e.titre("%.2f L" % (float(bilan.surplus) * v), p, 34); e.mot("livrés sur %.2f" % float(bilan.base), p + Vector2(0, 34), 22, PALE); var y := p.y + 86.0
	for q: Array in bilan.get("lignes", []): e.draw_texture_rect(Memoires.dessin(q[0]), Rect2(p.x, y - 24, 30, 30), false, q[3]); e.mot("+%d" % roundi(int(q[1]) * v), Vector2(p.x + 42, y), 27, CLAIR, gras); e.mot(q[2], Vector2(p.x, y + 30), 21, PALE, null, 0, 230); y += 82.0
	if not table.is_empty(): e.mot("UN INSTRUMENT POUR LA SUITE" + (" · ENCORE %d TIRAGES" % tirages if tirages > 1 else ""), ecran_de(Vector3(2.1, 4.02, 0.0)), 23, CLAIR, gras, 1)
	for i in pods.size():
		if fini >= 0.0 or temps - depuis < 0.7 + i * 0.14: continue
		var k: Dictionary = table[i].carte; var c := ecran_de(_place(i) + Vector3(0, -2.46, 0.5)); var on := vise == "c%d" % i; var prix := int(table[i].prix); e.titre(str(k.nom).to_upper(), c + Vector2(0, 4), 21, CLAIR if on else PALE, 1, 330); e.mot("OFFERT" if prix == 0 else "%d cL" % prix, c + Vector2(0, 36), 22, VERT if prix == 0 else ROUGE if prix > bourse else Color(1.0, 0.8, 0.45), gras, 1)
		if on and jauge > 0.0: e.draw_rect(Rect2(c + Vector2(-130, 48), Vector2(260 * jauge, 8)), VERT)
	if vise.begins_with("c") and fini < 0.0 and not table.is_empty(): e.bloc(str(table[vise.trim_prefix("c").to_int()].carte.desc), Vector2(80, taille.y - 158), taille.x - 1080, 25, CLAIR)
	e.titre("PASSER" if not table.is_empty() else suite, _bouton(0).get_center() + Vector2(0, 8), 22, CLAIR, 1, 380); if not table.is_empty(): e.titre("RELANCER · %d" % relances, _bouton(1).get_center() + Vector2(0, 8), 22, CLAIR if relances > 0 else Color(PALE, 0.5), 1, 380)
	e.aide([["✛", "←→", "comparer"], ["A", "ENTRÉE", "prendre"], ["Y", "Y", "relancer"], ["RB", "CLIC-DROIT", "bannir (%d)" % bans], ["B", "ÉCHAP", "passer"]] if not table.is_empty() else [["A", "ENTRÉE", suite.to_lower()]], taille.y - 38.0)
func etat(e: Encre) -> void: Station.etat_run(e, run, mem, Vector2(taille.x - 62, 74))
