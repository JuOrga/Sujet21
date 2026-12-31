class_name Liste extends Plateau
## LES GRANDES LISTES : salles, cartes et gestes, réglages. Des onglets en
## haut (LB et RB), une page de touches à gauche, ce qu'on vise à droite.

const PAR_PAGE := 8
var titre_ := ""; var groupes: Array = [] ## {nom, teinte, lignes: [{nom, detail, etat, icone, chemin, fait: Callable, grise, valeur}], vide}
var pied: Array = [] ## [[texte, ordre, valeur]]
var g := 0; var page := 0; var plan := Ui.Apercu.new(); var vu := ""; var message := ""; var icones: Array = Recolte.icones(); var atlas: Texture2D = load("res://textures/instruments-icones.webp"); var droite := Rect2(); var aide_ := ""

func batit() -> void:
	cam.fov = 32.0; ciel.set_shader_parameter("fond", Color(0.03, 0.045, 0.065)); ciel.set_shader_parameter("force", 0.9); Pieces.mur(self, EAU); lampe(Vector3(-2.5, 3.6, 3.0), Color(0.6, 0.85, 1.0), 2.4, 9.0); lampe(Vector3(3.5, 3.4, 3.0), Color(0.75, 0.9, 1.0), 2.4, 9.0); calque.add_child(plan); plan.mouse_filter = Control.MOUSE_FILTER_IGNORE; plan.visible = false; _dresse()
func _lignes() -> Array: return groupes[g].lignes
func pages() -> int: return maxi(1, ceili(_lignes().size() / float(PAR_PAGE)))
func _dresse(garde := "") -> void:
	cibles.clear(); page = clampi(page, 0, pages() - 1); var l := _lignes(); for i in mini(PAR_PAGE, l.size() - page * PAR_PAGE): var k := i; cible("l%d" % i, func() -> Rect2: return _ligne(k), func() -> void: _fait(k))
	for i in pied.size(): var k := i; cible("p%d" % i, func() -> Rect2: return _pied(k), func() -> void: ordre.emit(pied[k][1], pied[k][2] if pied[k].size() > 2 else null))
	vise = garde if not la_cible(garde).is_empty() else cibles[0].id
	if pret: pupitre.vide(); pupitre.cale(cam, taille); met_en_page(); range_couches(pupitre)
	change()
func remplace(gr: Array) -> void: groupes = gr; _dresse(vise) ## les mêmes listes, à jour
func _haut() -> float: return 236.0
func _ligne(i: int) -> Rect2: var h := minf(88.0, (taille.y - _haut() - 214.0) / PAR_PAGE); return Rect2(80, _haut() + i * h, 820, h - 14)
func _pied(i: int) -> Rect2: var large := (taille.x - 160.0 - 24.0 * (pied.size() - 1)) / maxf(3.0, pied.size()); return Rect2(80 + i * (large + 24.0), taille.y - 178, large, 66)
func met_en_page() -> void:
	droite = Rect2(980, _haut() + 8, taille.x - 1080, taille.y - _haut() - 236); pupitre.cadre(droite, groupes[g].get("teinte", EAU) * 0.4, 18.0, 24.0, 1.0); var l := _lignes(); for i in mini(PAR_PAGE, l.size() - page * PAR_PAGE): pupitre.touche("l%d" % i, _ligne(i), VERT if l[page * PAR_PAGE + i].get("etat", false) else groupes[g].get("teinte", EAU), 10.0)
	for i in pied.size(): pupitre.touche("p%d" % i, _pied(i), EAU, 10.0)
	plan.position = droite.position + Vector2(20, 20); plan.size = Vector2(droite.size.x - 40, droite.size.y - 210)
func la() -> Dictionary:
	if vise.begins_with("l"): var i := page * PAR_PAGE + vise.trim_prefix("l").to_int(); if i < _lignes().size(): return _lignes()[i]
	return {}
func _fait(i: int) -> void:
	var q: Dictionary = _lignes()[page * PAR_PAGE + i]; if q.get("grise", false): son.emit("refus"); return
	son.emit("pas"); q.fait.call()
func epaule(s: int) -> void: if groupes.size() > 1: g = posmod(g + s, groupes.size()); page = 0; son.emit("pas"); _dresse()
func voisin(d: Vector2) -> String:
	if vise.begins_with("l") and pages() > 1: # au bout de la page, la suivante
		var i := vise.trim_prefix("l").to_int()
		if d.y > 0.7 and i == PAR_PAGE - 1 and page < pages() - 1: page += 1; _dresse("l0"); son.emit("pas"); return ""
		if d.y < -0.7 and i == 0 and page > 0: page -= 1; _dresse("l%d" % (PAR_PAGE - 1)); son.emit("pas"); return ""
	if absf(d.x) > 0.7 and la().has("regle"): la().regle.call(1 if d.x > 0 else -1); son.emit("pas"); return ""
	return super(d)
func change() -> void:
	var q := la(); plan.visible = q.has("chemin"); if plan.visible and vu != q.chemin: vu = q.chemin; plan.montre(q.chemin)
func vit(_dt: float) -> void: cam.position = Vector3(0.4 + regard_doux.x * 0.3, 2.5 - regard_doux.y * 0.2, 11.6); cam.look_at(global_position + Vector3(0.4, 2.05, 0), Vector3.UP)
func ecrit(e: Encre) -> void:
	e.haut(); e.titre(titre_, Vector2(80, 84), 42); var x := 80.0
	if groupes.size() > 1:
		x += e.touche("LB" if manette else "Q", Vector2(x, 160)) + 18.0
		for i in groupes.size():
			var on := i == g; var col: Color = groupes[i].get("teinte", EAU) if on else PALE; var l := e.mot(groupes[i].nom, Vector2(x, 160), 22, col, gras)
			if on: e.draw_rect(Rect2(x, 172, l, 4), col)
			x += l + 34.0
		e.touche("RB" if manette else "E", Vector2(x, 160))
	if pages() > 1: e.mot("page %d sur %d" % [page + 1, pages()], Vector2(900, _haut() - 18), 21, PALE, null, -1)
	if _lignes().is_empty(): e.bloc(groupes[g].get("vide", ""), Vector2(84, _haut() + 44), 780, 25, PALE)
	for i in mini(PAR_PAGE, _lignes().size() - page * PAR_PAGE):
		var q: Dictionary = _lignes()[page * PAR_PAGE + i]; var r := _ligne(i); var y := r.get_center().y + 8; var col := Color(PALE, 0.55) if q.get("grise", false) else CLAIR; var v: String = q.get("valeur", "PRIS" if q.get("etat", false) else ""); e.titre(q.nom, Vector2(r.position.x + 28, y), 21, col, 0, 760 - (texte.get_string_size(v, HORIZONTAL_ALIGNMENT_LEFT, -1, 22).x + 20 if v != "" else 0.0))
		if v != "": e.mot(("‹ %s ›" % v) if q.has("regle") else v, Vector2(r.end.x - 24, y), 22, VERT if q.get("etat", false) else EAU, gras, -1, 420)
	var q := la()
	if not q.is_empty():
		var o := droite.position + Vector2(36, 0); var y := droite.end.y - 142.0
		if not q.has("chemin"):
			var c := minf(droite.size.x - 120.0, droite.size.y - 260.0); var k: int = icones.find(q.get("icone", ""))
			if k >= 0: e.draw_texture_rect_region(atlas, Rect2(droite.get_center().x - c * 0.5, droite.position.y + 24, c, c), Rect2(k % 8 * 256, k / 8 * 256, 256, 256))
			elif q.get("dessin", "") != "": var d := c * 0.62; e.draw_texture_rect(Memoires.dessin(q.dessin), Rect2(droite.get_center().x - d * 0.5, droite.position.y + 24 + (c - d) * 0.5, d, d), false, groupes[g].get("teinte", EAU))
			else: y = droite.position.y + 74.0
		e.titre(q.nom, Vector2(o.x, y), 27, CLAIR, 0, droite.size.x - 70); e.bloc(q.detail if not q.has("chemin") else plan.resume, Vector2(o.x, y + 42), droite.size.x - 70, 22, PALE)
	for i in pied.size(): e.titre(pied[i][0], _pied(i).get_center() + Vector2(0, 7), 20, CLAIR, 1, _pied(i).size.x - 40)
	if message != "": e.mot(message, Vector2(taille.x - 80, 84), 22, Color(1.0, 0.8, 0.45), null, -1, 1100)
	e.aide([["✛", "↑↓", "parcourir"], ["A", "ENTRÉE", aide_]] + ([["LB RB", "Q E", "onglet"]] if groupes.size() > 1 else []) + [["B", "ÉCHAP", "retour"]], taille.y - 38.0)
