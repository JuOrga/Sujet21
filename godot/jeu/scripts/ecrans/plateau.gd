class_name Plateau extends Node3D
## UN PLATEAU : un écran qui est un lieu. Un décor en trois dimensions, sa
## caméra, sa lumière ; par-dessus, l'encre (le texte, à plat, toujours net).
## Les mains sont les mêmes partout : croix ou stick vers la cible voisine,
## A pour agir (maintenu quand ça dépense), B pour revenir, LB et RB, Y.

const LOIN := Vector3(0, 500, 0) ## loin de la salle, qui reste montée dessous
const COUCHE := 8 ## la couche de visibilité des plateaux : le soleil de la salle ne l'éclaire pas
const TENUE := 0.55
const CLAIR := Color(0.90, 0.96, 1.0); const PALE := Color(0.60, 0.71, 0.80); const EAU := Color(0.38, 0.80, 1.0); const GLACE := Color(0.76, 0.93, 1.0); const VAPEUR := Color(1.0, 0.78, 0.48); const VIOLET := Color(0.74, 0.60, 1.0); const VERT := Color(0.42, 1.0, 0.74); const ROUGE := Color(1.0, 0.46, 0.36)

signal ordre(quoi: String, x: Variant)
signal son(quoi: String)
var cam := Camera3D.new(); var env := Environment.new(); var ciel := ShaderMaterial.new()
var calque := CanvasLayer.new(); var encre := Encre.new(); var pupitre := Pupitre.new()
var titres: Font = load("res://polices/michroma-400-latin.ttf"); var texte: Font = load("res://polices/plex-mono-400-latin.ttf"); var gras: Font = load("res://polices/plex-mono-600-latin.ttf")
var cibles: Array[Dictionary] = [] ## {id, ou: Callable -> Vector2 ou Rect2, fait: Callable, tenir: Callable -> bool, tient: bool}
var vise := ""; var manette := false; var taille := Vector2(1920, 1080); var temps := 0.0; var pret := false
var tenu := ""; var jauge := 0.0; var arme := true; var repete := 0.0; var souris := Vector2(-1, -1); var clic := false; var regard_doux := Vector2.ZERO; var modeste := false ## l'image légère

func _init() -> void:
	ciel.shader = load("res://shaders/ecrans/studio.gdshader"); var s := Sky.new(); s.sky_material = ciel; s.radiance_size = Sky.RADIANCE_SIZE_128; s.process_mode = Sky.PROCESS_MODE_QUALITY
	env.background_mode = Environment.BG_COLOR; env.background_color = Color(0.006, 0.010, 0.017); env.sky = s; env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; env.ambient_light_energy = 0.8; env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_ACES; env.tonemap_white = 6.0; env.tonemap_exposure = 1.15; env.glow_enabled = true; env.glow_intensity = 0.5; env.glow_bloom = 0.02; env.glow_hdr_threshold = 1.0; env.glow_blend_mode = Environment.GLOW_BLEND_MODE_ADDITIVE
	for k in 7: env.set_glow_level(k, [0.0, 0.6, 0.8, 0.8, 0.5, 0.25, 0.0][k])
	cam.environment = env; cam.near = 0.05; cam.far = 400.0; cam.fov = 30.0; cam.position = Vector3(0, 8, 14); position = LOIN

func _ready() -> void:
	add_child(cam); cam.add_child(pupitre); add_child(calque); calque.layer = 3; calque.add_child(encre); encre.p = self; encre.set_anchors_preset(Control.PRESET_FULL_RECT); encre.mouse_filter = Control.MOUSE_FILTER_IGNORE
	taille = get_viewport().get_visible_rect().size; batit(); pupitre.cale(cam, taille); met_en_page(); range_couches(self); cam.make_current(); pret = true

func range_couches(n: Node) -> void: ## tout ce qui se voit d'ici, et rien que d'ici
	if n is VisualInstance3D and n.get_parent() != null: n.layers = 1 << COUCHE
	if n is Light3D: n.light_cull_mask = 1 << COUCHE
	for x in n.get_children(): range_couches(x)

# ---- ce que chaque écran remplit --------------------------------------------------
func batit() -> void: pass
func met_en_page() -> void: pass
func vit(_dt: float) -> void: pass
func ecrit(_e: Encre) -> void: pass
func retour() -> void: ordre.emit("retour", null)
func epaule(_sens: int) -> void: pass
func special() -> void: pass

# ---- les cibles ---------------------------------------------------------------------
func cible(id: String, ou: Callable, fait := Callable(), tenir := Callable()) -> void: cibles.append({id = id, ou = ou, fait = fait, tenir = tenir})
func la_cible(id: String) -> Dictionary:
	for c in cibles: if c.id == id: return c
	return {}
func centre(c: Dictionary) -> Vector2: var o: Variant = c.ou.call(); return (o as Rect2).get_center() if o is Rect2 else Vector2((o as Vector3).x, (o as Vector3).y)
func dessus(p: Vector2) -> String: ## une cible est un rectangle, ou un rond (x, y, rayon)
	var mieux := ""; var d := INF
	for c in cibles:
		var o: Variant = c.ou.call()
		if o is Rect2: if (o as Rect2).has_point(p): return c.id
		if o is Vector3: var l := p.distance_to(Vector2(o.x, o.y)); if l < o.z and l < d: d = l; mieux = c.id
	return mieux
func va(id: String, bruit := true) -> void:
	if id == "" or id == vise: return
	vise = id; tenu = ""; jauge = 0.0; if bruit: son.emit("pas")
	change()
func change() -> void: pass
func voisin(d: Vector2) -> String:
	var ici := la_cible(vise); if ici.is_empty(): return cibles[0].id if cibles.size() > 0 else ""
	var a := centre(ici); var mieux := ""; var score := INF
	for c in cibles:
		if c.id == vise: continue
		var v := centre(c) - a; var devant := v.dot(d); var s := devant + absf(v.cross(d)) * 2.1; if devant > 10.0 and s < score: score = s; mieux = c.id
	return mieux
func agit() -> void:
	var c := la_cible(vise); if c.is_empty(): return
	if c.tenir.is_valid() and c.tenir.call(): tenu = vise; jauge = 0.0; return
	if c.fait.is_valid(): c.fait.call()

func _input(ev: InputEvent) -> void:
	if not pret or not is_visible_in_tree(): return
	if ev is InputEventMouse or ev is InputEventKey: manette = false
	elif ev is InputEventJoypadButton or (ev is InputEventJoypadMotion and absf(ev.axis_value) > 0.4): manette = true
	if ev is InputEventMouseMotion: souris = ev.position; var u := dessus(souris); if u != "" and not clic: va(u)
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
		souris = ev.position; clic = ev.pressed
		if ev.pressed: var u := dessus(souris); if u != "": va(u); agit()
		else: tenu = ""
		get_viewport().set_input_as_handled()
	if ev is InputEventKey and not ev.echo:
		if ev.physical_keycode in [KEY_ENTER, KEY_KP_ENTER, KEY_SPACE]:
			if ev.pressed: agit()
			else: tenu = ""
			get_viewport().set_input_as_handled()
		elif ev.pressed:
			match ev.physical_keycode:
				KEY_ESCAPE, KEY_BACKSPACE: retour(); get_viewport().set_input_as_handled()
				KEY_Q, KEY_PAGEUP: epaule(-1)
				KEY_E, KEY_PAGEDOWN: epaule(1)
				KEY_Y, KEY_TAB: special()
	if ev is InputEventKey and ev.pressed:
		var d: Vector2 = {KEY_UP: Vector2.UP, KEY_DOWN: Vector2.DOWN, KEY_LEFT: Vector2.LEFT, KEY_RIGHT: Vector2.RIGHT}.get(ev.physical_keycode, Vector2.ZERO); if d != Vector2.ZERO: va(voisin(d))
	if ev is InputEventJoypadButton:
		if ev.button_index == JOY_BUTTON_A: if ev.pressed: agit()
		else: tenu = ""
		if ev.pressed:
			match ev.button_index:
				JOY_BUTTON_B, JOY_BUTTON_BACK: retour()
				JOY_BUTTON_LEFT_SHOULDER: epaule(-1)
				JOY_BUTTON_RIGHT_SHOULDER: epaule(1)
				JOY_BUTTON_Y: special()
				JOY_BUTTON_DPAD_UP: va(voisin(Vector2.UP))
				JOY_BUTTON_DPAD_DOWN: va(voisin(Vector2.DOWN))
				JOY_BUTTON_DPAD_LEFT: va(voisin(Vector2.LEFT))
				JOY_BUTTON_DPAD_RIGHT: va(voisin(Vector2.RIGHT))
		get_viewport().set_input_as_handled()

func _process(dt: float) -> void:
	if pret and temps == 0.0: temps = 0.001; vit(0.0) # une caméra jamais posée ne sait pas projeter
	if not pret or not is_visible_in_tree(): return
	temps += dt; var t := get_viewport().get_visible_rect().size
	if t != taille: taille = t; pupitre.vide(); pupitre.cale(cam, t); met_en_page(); range_couches(pupitre)
	# le stick va de cible en cible, et se répète si on le tient
	var s := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X), Input.get_joy_axis(0, JOY_AXIS_LEFT_Y)); repete -= dt
	if s.length() < 0.35: arme = true
	elif s.length() > 0.55 and (arme or repete <= 0.0): repete = 0.38 if arme else 0.16; arme = false; va(voisin(s.normalized()))
	if tenu != "":
		jauge = minf(1.0, jauge + dt / TENUE)
		if jauge >= 1.0: var c := la_cible(tenu); tenu = ""; jauge = 0.0; if c.fait.is_valid(): c.fait.call()
	else: jauge = move_toward(jauge, 0.0, dt * 3.0)
	# l'œil penche à peine vers la main : assez pour que le relief existe
	var but := (souris / taille * 2.0 - Vector2.ONE).limit_length(1.0) if not manette and souris.x >= 0.0 else Vector2(Input.get_joy_axis(0, JOY_AXIS_RIGHT_X), Input.get_joy_axis(0, JOY_AXIS_RIGHT_Y)); regard_doux = regard_doux.lerp(but + Vector2(sin(temps * 0.23), cos(temps * 0.31)) * 0.12, 1.0 - exp(-dt * 3.0))
	vit(dt); pupitre.maj(self, dt); encre.queue_redraw()

func ecran_de(p: Vector3) -> Vector2: return cam.unproject_position(to_global(p))
## Un point du plateau et son rayon, vus à l'écran : (x, y, rayon).
func rond_de(p: Vector3, r: float) -> Vector3: p = to_global(p); var a := cam.unproject_position(p); return Vector3(a.x, a.y, a.distance_to(cam.unproject_position(p + cam.global_basis.x * r)))
func lampe(p: Vector3, col: Color, e: float, portee: float, ombre := false) -> OmniLight3D: var l := OmniLight3D.new(); l.position = p; l.light_color = col; l.light_energy = e; l.omni_range = portee; l.shadow_enabled = ombre; l.omni_shadow_mode = OmniLight3D.SHADOW_DUAL_PARABOLOID; add_child(l); return l
