class_name Doigts extends Control
## LES DOIGTS. Un doigt sur la salle pousse l'eau vers lui, comme la souris ;
## deux doigts tournent la caméra et règlent le zoom ; les ronds de droite changent d'état. Le second
## geste s'arme d'un doigt puis se fait de l'autre, ou du même : comme sur le site.

signal pause; signal continue_; signal zoome(k: float); signal vue; signal tourne(d: Vector2)
var ui: Ui; var actif := false ## l'écran est touché, plutôt que souris ou manette
var libres := {}; var tenus := {} ## doigt → sa place ; doigt → son bouton
var vise := Vector2.ZERO; var pose := false; var arme := false; var arme_pris := false; var demande := ""; var ecart := 0.0; var entre := Vector2.INF; var meneur := -1

func _ready() -> void: set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); mouse_filter = Control.MOUSE_FILTER_IGNORE; ui.get_window().focus_exited.connect(oublie)
func oublie() -> void: libres.clear(); tenus.clear(); pose = false; arme = false; arme_pris = false; ecart = 0.0; entre = Vector2.INF; meneur = -1
func tient(b: String) -> bool: return b in tenus.values()

## Les boutons du moment : nom → [centre, rayon].
func boutons() -> Dictionary:
	var e := ui.etat; var s := size; var r := {pause = [Vector2(s.x - 76, 70), 44.0], vue = [Vector2(s.x - 186, 70), 44.0]}; if e.is_empty(): return r
	for q in [["glace", Vector2(s.x - 276, s.y - 112)], ["vapeur", Vector2(s.x - 112, s.y - 112)]]:
		if e.has("appris") and q[0] not in e.appris: continue
		if e.zone == "libre" or e.zone == q[0] or e.etat == q[0]: r[q[0]] = [q[1], 70.0]
	if e.gesteNom != "": r.geste = [Vector2(s.x - 112, s.y - 280), 64.0]
	if e.assez and not e.gagne: r.continuer = [Vector2(s.x * 0.5, s.y - 92), 74.0]
	return r

func evenement(ev: InputEvent) -> void:
	if not (ev is InputEventScreenTouch or ev is InputEventScreenDrag): return
	actif = true; if not is_visible_in_tree(): oublie(); return
	var i: int = ev.index
	if ev is InputEventScreenDrag:
		if libres.has(i): libres[i] = ev.position
	elif ev.pressed:
		var pris := ""; var b := boutons()
		for k in b: if ev.position.distance_to(b[k][0]) < b[k][1] * 1.22: pris = k
		if pris == "": libres[i] = ev.position
		else: tenus[i] = pris; _appuie(pris)
	else: libres.erase(i); tenus.erase(i)
	if libres.size() >= 2: # deux doigts : la caméra, et plus aucun jet tant qu'ils ne sont pas levés tous les deux
		var v := libres.values(); var d: float = v[0].distance_to(v[1]); if ecart > 0.0: zoome.emit(ecart / maxf(40.0, d))
		var m: Vector2 = (v[0] + v[1]) * 0.5; if entre != Vector2.INF: tourne.emit(m - entre)
		entre = m; ecart = d; pose = false; meneur = -2
	elif libres.is_empty():
		if arme_pris: arme = false; arme_pris = false
		ecart = 0.0; entre = Vector2.INF; pose = false; meneur = -1
	else:
		ecart = 0.0; entre = Vector2.INF
		if meneur == -1: meneur = libres.keys()[0]; arme_pris = arme
		if libres.has(meneur): vise = libres[meneur]; pose = true
	queue_redraw()

func _appuie(b: String) -> void:
	match b:
		"glace", "vapeur": demande = b
		"geste": arme = not arme
		"pause": oublie(); pause.emit()
		"vue": vue.emit()
		"continuer": continue_.emit()

func _process(_dt: float) -> void: visible = actif; if actif: queue_redraw()
func _draw() -> void:
	var e := ui.etat; var b := boutons()
	for k: String in b:
		var c: Vector2 = b[k][0]; var r: float = b[k][1]; var on: bool = e.get("etat", "") == k or (k == "geste" and arme) or tient(k); var col: Color = {"glace": Color(0.78, 0.94, 1.0), "vapeur": Ui.OR, "geste": Ui.VERT, "continuer": Ui.VERT}.get(k, Ui.PALE)
		draw_circle(c, r, Color(0.01, 0.03, 0.05, 0.50)); draw_circle(c, r, Color(col, 0.26 if on else 0.07)); draw_arc(c, r, 0.0, TAU, 64, Color(col, 0.95 if on else 0.45), 4.0 if on else 2.5, true)
		match k:
			"glace", "vapeur": var d := 84.0; draw_texture_rect_region(ui.cycle, Rect2(c - Vector2(d, d) * 0.5, Vector2(d, d)), Rect2(0 if k == "glace" else 512, 0, 256, 256), Color(1, 1, 1, 1.0 if on else 0.75))
			"pause": for x in [-9, 9]: draw_rect(Rect2(c + Vector2(x - 4, -15), Vector2(8, 30)), Color(Ui.CLAIR, 0.85))
			"vue": draw_rect(Rect2(c + Vector2(-20, -12), Vector2(28, 24)), Color(Ui.CLAIR, 0.85)); draw_colored_polygon(PackedVector2Array([c + Vector2(10, -3), c + Vector2(22, -11), c + Vector2(22, 11), c + Vector2(10, 3)]), Color(Ui.CLAIR, 0.85))
			"continuer": draw_colored_polygon(PackedVector2Array([c + Vector2(-16, -24), c + Vector2(26, 0), c + Vector2(-16, 24)]), Color(Ui.VERT, 0.95))
			"geste":
				var t := str(e.gesteNom).to_upper(); var f := 15; var l := ui.titres.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, f).x; if l > r * 1.75: f = int(f * r * 1.75 / l); l = r * 1.75
				draw_string(ui.titres, c + Vector2(-l * 0.5, f * 0.4), t, HORIZONTAL_ALIGNMENT_LEFT, -1, f, Ui.ROUGE if e.refus else Ui.CLAIR)
