class_name Essai extends Node
## LE BANC D'ESSAI du vrai jeu : jeu.tscn -- cle=valeur…
##   salle=res://…json  ouvre une salle          cartes=a,b  gestes=a,b  q=0..2
##   scene=fichier.json de VRAIS événements : [{"n": image, "souris"|"dir"|"clic"|"relache"|"touche"|"leve"|"bouton"|"axe"|"glisse"|"doigts"|"vue"|"dit"|"fin": …}]
##   trajet=fichier.json un joueur qui vise de point en point, à la souris ou à la manette
##   sortie=dossier des images
## Le rendu ne tourne que pour les images gardées (veut --fixed-fps 60).

var jeu: Node3D; var pilote: Array = []; var n := 0
# le joueur : ses points de passage, et ce qu'il est en train de pousser
var points: Array = []; var o := {}; var i := 0; var jusqu := -1.0; var pause_ := 0.0; var geles := false; var gestes := 0; var fini := 0; var tient := false; var dit := 0.0; var depart := Vector2.INF; var glacee := -1

func _process(_dt: float) -> void:
	n += 1; _scene(); if jeu.essai.has("trajet"): _joueur()
	if jeu.essai.has("film"): _film()

func _scene() -> void:
	if not jeu.essai.has("scene"): return
	if pilote.is_empty(): pilote = JSON.parse_string(FileAccess.get_file_as_string(jeu.essai.scene))
	var proche := false
	for q: Dictionary in pilote:
		if q.has("vue") and n <= int(q.n) and n >= int(q.n) - 4: proche = true
		if int(q.n) == n: _evenement(q)
	rend(proche)

func rend(oui: bool) -> void: RenderingServer.render_loop_enabled = oui; get_viewport().disable_3d = not oui # l'un sans l'autre dessinait quand même
func doigt(k: int, p: Vector2, bas: bool) -> void: var ev := InputEventScreenTouch.new(); ev.index = k; ev.position = get_viewport().get_screen_transform() * p; ev.pressed = bas; Input.parse_input_event(ev)
func souris(p: Vector2) -> void:
	jeu.essai.souris = p; if jeu.essai.has("tactile"): return
	var ev := InputEventMouseMotion.new(); ev.position = get_viewport().get_screen_transform() * p; ev.global_position = ev.position; Input.parse_input_event(ev)
func clic(b: int, bas: bool) -> void:
	if jeu.essai.has("tactile"): doigt(0, jeu.essai.get("souris", Vector2.ZERO), bas); return
	var ev := InputEventMouseButton.new(); ev.button_index = b as MouseButton; ev.pressed = bas; ev.position = get_viewport().get_screen_transform() * (jeu.essai.get("souris", Vector2.ZERO) as Vector2); ev.global_position = ev.position; Input.parse_input_event(ev)
func touche(k: String, bas: bool) -> void:
	if jeu.essai.has("tactile"): var b: Dictionary = jeu.ui.doigts.boutons(); var q: String = {"F": "glace", "G": "vapeur", "D": "geste"}.get(k, "pause"); if b.has(q): doigt(1, b[q][0], bas)
	if jeu.essai.has("tactile"): return
	var ev := InputEventKey.new(); ev.physical_keycode = OS.find_keycode_from_string(k); ev.keycode = ev.physical_keycode; ev.pressed = bas; Input.parse_input_event(ev)
func bouton(b: int, bas: bool) -> void: var ev := InputEventJoypadButton.new(); ev.button_index = b as JoyButton; ev.pressed = bas; Input.parse_input_event(ev)
func axe(a: int, v: float) -> void: var ev := InputEventJoypadMotion.new(); ev.axis = a as JoyAxis; ev.axis_value = v; Input.parse_input_event(ev)
func vers(x: float, y: float) -> void: souris(jeu.regard.unproject_position(Salle.m3(x, y, jeu.regard.plan)))

func _evenement(q: Dictionary) -> void:
	var e: Dictionary = jeu.e
	if q.has("dir"): vers(e.x + cos(deg_to_rad(q.dir)) * 260.0, e.y + sin(deg_to_rad(q.dir)) * 260.0)
	if q.has("souris"): souris(Vector2(q.souris[0], q.souris[1]))
	if q.has("clic"): clic(int(q.clic), true)
	if q.has("relache"): clic(int(q.relache), false)
	if q.has("touche"): touche(q.touche, true)
	if q.has("leve"): touche(q.leve, false)
	if q.has("bouton"): bouton(int(q.bouton), q.get("bas", true))
	if q.has("axe"): axe(int(q.axe), q.val)
	if q.has("glisse"): # le bouton du milieu, tenu, glisse de tant de pixels
		var ev := InputEventMouseMotion.new(); ev.relative = get_viewport().get_screen_transform().basis_xform(Vector2(q.glisse[0], q.glisse[1])); ev.button_mask = MOUSE_BUTTON_MASK_MIDDLE; ev.shift_pressed = q.get("maj", false); Input.parse_input_event(ev)
	if q.has("doigts"): for k in 2: # deux doigts qui bougent ensemble
		if q.get("pose", false): doigt(k + 3, Vector2(q.doigts[k][0], q.doigts[k][1]), true)
		else: var ev := InputEventScreenDrag.new(); ev.index = k + 3; ev.position = get_viewport().get_screen_transform() * Vector2(q.doigts[k][0], q.doigts[k][1]); Input.parse_input_event(ev)
	if q.has("dit"): dis("")
	if q.has("ordre"): jeu._ordre(q.ordre, null)
	if q.has("ecran"): jeu.demo.call(q.ecran, jeu.e) # les écrans de fin, sans jouer la salle
	if q.has("vue"): photo(str(q.vue))
	if q.has("fin"): get_tree().quit()
func dis(m: String) -> void:
	var e: Dictionary = jeu.e
	if jeu.demo.en: m += "leçon %d.%d " % [jeu.demo.rang + 1, jeu.demo.i + 1]
	print("dessinées %d, %.1f s %s image %d écran=%s t=%.2f (%.0f, %.0f) v=(%.0f,%.0f) %.2f/%.2f L %s geste=%s dashs=%d fin=%s physique %.2f ms, %s lacet %.0f penché %.0f champ %.0f" % [Engine.get_frames_drawn(), Time.get_ticks_msec() * 0.001, m, n, jeu.ui.nom, e.temps, e.x, e.y, e.vx, e.vy, e.litres, e.base, e.etat, e.gesteNom, e.dashs, jeu.fin, jeu.ms, jeu.regard.nom(), rad_to_deg(jeu.regard.lacet), rad_to_deg(jeu.regard.penche), jeu.regard.champ])
func photo(f: String) -> void: await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png("%s/%s.png" % [jeu.essai.get("sortie", "/tmp"), f])

## Un joueur ordinaire : il pousse à l'opposé de son erreur de vitesse, relâche, regarde.
func _joueur() -> void:
	var e: Dictionary = jeu.e
	if points.is_empty(): var d: Variant = JSON.parse_string(FileAccess.get_file_as_string(jeu.essai.trajet)); o = d; points = d.points; rend(false)
	if jeu.ui.nom != "" or n > int(o.get("max", 9000)):
		fini += 1
		if fini == 1: dis("FIN après %d gestes, " % gestes)
		if fini == 5 and o.has("ecran"): rend(true)
		if fini == 24 and o.has("ecran"): photo(o.ecran)
		if fini > 30: get_tree().quit()
		return
	if e.temps - dit > float(o.get("dit", 4.0)): dit = e.temps; dis("  point %d" % i)
	if jeu.fin != "" or e.temps < 0.4 or e.temps < pause_: return
	var q: Array = points[i]; var ici := Vector2(e.x, e.y); var v := Vector2(e.vx, e.vy); var r: float = o.get("r", 170.0)
	while i < points.size() - 1 and ici.distance_to(Vector2(q[0], q[1])) < r: i += 1; q = points[i]
	var mode: String = q[2] if q.size() > 2 else "eau"; var avant := Vector2(points[i - 1][0], points[i - 1][1]) if i > 0 else depart
	if depart == Vector2.INF: depart = ici; avant = ici
	var trace := Vector2(q[0], q[1]) - avant; var av := (ici - avant).dot(trace) / maxf(1.0, trace.length_squared())
	if e.etat == "vapeur" or mode == "dash":
		if e.etat != "vapeur": touche("G", true); touche("G", false); pause_ = e.temps + float(o.get("bouillir", 1.6)); return
		if tient: tient = false; clic(1, false); pause_ = e.temps + 0.6; return
		if v.length() < float(o.get("calme", 110.0)): vers(q[0], q[1]); tient = true; gestes += 1; clic(1, true); pause_ = e.temps + 0.1
		return
	if e.etat == "glace":
		if av > float(o.get("fond", 0.62)) or v.length() < 15.0 or (mode != "gel" and o.get("fonds", false)): touche("F", true); touche("F", false); pause_ = e.temps + 1.2; glacee = i
		return
	var err := (Vector2(q[0], q[1]) - ici).normalized() * float(q[3] if q.size() > 3 else o.get("v", 125.0)) - v
	if tient:
		if e.temps >= jusqu: tient = false; _pousse(false, Vector2.ZERO); pause_ = e.temps + 0.35
		return
	if err.length() > float(o.get("seuil", 0.5)) * float(o.get("v", 125.0)): tient = true; gestes += 1; jusqu = e.temps + clampf(err.length() / 75.0, 0.15, float(o.get("dur", 0.8))); _pousse(true, err.normalized())
	elif mode == "gel" and glacee != i and av > float(o.get("prend", 0.25)): touche("F", true); touche("F", false); pause_ = e.temps + 0.6; gestes += 1
func _pousse(bas: bool, d: Vector2) -> void:
	if o.get("manette", false): axe(JOY_AXIS_LEFT_X, d.x); axe(JOY_AXIS_LEFT_Y, -d.y); bouton(JOY_BUTTON_A, bas)
	else:
		if bas: vers(jeu.e.x - d.x * 300.0, jeu.e.y - d.y * 300.0)
		clic(1, bas)

## film=debut,fin,pas : une image sur `pas` du trajet, numérotée (sortie=dossier)
func _film() -> void:
	var f: Array = Array(str(jeu.essai.film).split(",")).map(func(x: String) -> int: return int(x)); if n > f[1] + 2: get_tree().quit(); return
	var garde: bool = n >= f[0] and n <= f[1] and (n - f[0]) % f[2] == 0; rend(garde); if garde: photo("%05d" % n)
