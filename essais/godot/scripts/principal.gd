## L'ESSAI GODOT — le hub (la rotonde du module Méduse) et une salle (« Le
## sas », tableau 1), avec le volume liquide.
##
## Tout se monte par le code, à partir des fichiers de donnees/ : ce sont les
## tableaux du jeu web, exportés PAR LE CODE DU JEU (outils/export-niveaux) —
## les coques, arcs et disques y arrivent déjà en polygones. C'est la part qui
## se reprend telle quelle ; tout le reste (le solveur, les shaders, la
## caméra, l'interface) est réécrit ici.
##
## Le monde du jeu web a y vers le HAUT ; Godot, vers le BAS : on retourne
## les y une fois, au chargement, et plus jamais ensuite.
extends Node2D

const PAS_PHYSIQUE := 1.0 / 120.0 # le pas fixe du jeu web (params.ts, dt)
const MAX_PAS_PAR_IMAGE := 4 # au-delà, le jeu ralentit plutôt que de s'emballer
const TAILLE_GOUTTE := 13.0 # particleRenderRadius
const ECHELLE_VITESSE := 220.0 # speedColorScale

const TEINTES := {
	"mur": Color(0.62, 0.72, 0.80), "sas": Color(0.45, 0.95, 0.80),
	"chaud": Color(1.0, 0.62, 0.35), "froid": Color(0.62, 0.85, 1.0),
	"grille": Color(0.70, 0.74, 0.78), "phile": Color(0.40, 0.90, 0.85),
	"phobe": Color(0.80, 0.62, 1.0), "eponge": Color(0.95, 0.80, 0.45),
}

var niveau_courant := "hub"
var fluide: FluidePBF
var monde: Node2D
var camera: Camera2D
var cam_champ: Camera2D
var champ: SubViewport
var gouttes: MultiMeshInstance2D
var composition: ColorRect
var halo: Sprite2D
var hud_titre: Label
var hud_litres: Label
var hud_perf: Label
var hud_aide: Label
var rebours: Label
var fondu: ColorRect
var baies: Array[Polygon2D] = []

var sortie := Rect2()
var accumulateur := 0.0
var ms_physique := 0.0
var zoom_cible := 0.55
var temps_rebours := (9 * 30 + 12) * 86400.0 # 9 mois 12 jours (lore : ciel de départ)
var en_transition := false
var dernier_vise := Vector2.ZERO
var temps_capture := -1.0 # mode capture : voir _capture()


func _ready() -> void:
	RenderingServer.set_default_clear_color(Color(0.01, 0.012, 0.02))
	_monte_interface()
	var args := OS.get_cmdline_user_args()
	if "--salle" in args:
		niveau_courant = "salle"
	# venu de la salle vide (labo.gd) par H ou S
	if Engine.has_meta("niveau"):
		niveau_courant = Engine.get_meta("niveau")
	charge(niveau_courant)
	if "--capture" in args:
		_capture(args)


# ─── LE CHARGEMENT ────────────────────────────────────────────────────────

func charge(quoi: String) -> void:
	niveau_courant = quoi
	var chemin := "res://donnees/hub.json" if quoi == "hub" else "res://donnees/salle-le-sas.json"
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(chemin))
	if monde:
		monde.queue_free()
	baies.clear()
	monde = Node2D.new()
	add_child(monde)
	move_child(monde, 0)

	var b: Dictionary = d.bounds
	var mini := Vector2(b.minX, -b.maxY)
	var maxi := Vector2(b.maxX, -b.minY)

	_monte_fond(d)
	var polys: Array = []
	var mats := PackedInt32Array()
	for s in d.solides:
		var p := PackedVector2Array()
		var pts: Array = s.pts
		for k in range(0, pts.size(), 2):
			p.append(Vector2(pts[k], -pts[k + 1]))
		var m := int(s.mat)
		_dessine_solide(p, m, int(s.skin))
		if m == 12 or m == 3:
			continue # la baie vitrée se traverse du regard, pas du corps… mais elle est au sol : rien à heurter
		polys.append(p)
		mats.append(_matiere_physique(m))
	_monte_sortie(d)
	_monte_etiquettes(d)
	if quoi == "hub":
		_monte_rebours(d)

	# les parois en champ de distance, puis le solveur natif
	var t0 := Time.get_ticks_msec()
	var col := Collision.new(mini, maxi, polys, mats)
	fluide = FluidePBF.new()
	fluide.configure(mini, maxi)
	fluide.pose_parois(col.dist, col.mat, col.x0, col.y0, col.lw, col.lh, Collision.PAS)
	var ep := PackedFloat32Array()
	for e in d.get("sponges", []):
		var w: float = e.cols * e.cellSize
		var hh: float = e.rows * e.cellSize
		ep.append_array([e.minX, -(e.minY + hh), e.minX + w, -e.minY])
		_dessine_eponge(Rect2(e.minX, -(e.minY + hh), w, hh))
	fluide.pose_eponges(ep)
	print("parois précalculées en ", Time.get_ticks_msec() - t0, " ms")
	var sp: Dictionary = d.spawn
	fluide.disque(sp.x, -sp.y, int(sp.n))

	camera.position = fluide.get_centre()
	zoom_cible = 0.62 if quoi == "salle" else 0.5
	camera.zoom = Vector2.ONE * zoom_cible
	camera.limit_left = int(mini.x - 300)
	camera.limit_right = int(maxi.x + 300)
	camera.limit_top = int(mini.y - 300)
	camera.limit_bottom = int(maxi.y + 300)
	hud_titre.text = String(d.name).to_upper()
	accumulateur = 0.0


func _matiere_physique(m: int) -> int:
	if m == 1:
		return Collision.HYDROPHILE
	if m == 2:
		return Collision.HYDROPHOBE
	return Collision.MUR


# ─── LE DÉCOR ─────────────────────────────────────────────────────────────

func _texture(nom: String) -> Texture2D:
	return load("res://images/" + nom) as Texture2D


func _monte_fond(d: Dictionary) -> void:
	# le dehors : des étoiles, et au hub la nébuleuse lointaine
	var dehors := Parallax2D.new()
	dehors.scroll_scale = Vector2(0.08, 0.08)
	dehors.repeat_size = Vector2(1024, 1024)
	dehors.repeat_times = 6
	var et := Sprite2D.new()
	et.texture = _texture("stars.webp")
	et.centered = false
	dehors.add_child(et)
	monde.add_child(dehors)
	if niveau_courant == "hub":
		var neb := Parallax2D.new()
		neb.scroll_scale = Vector2(0.12, 0.12)
		var s := Sprite2D.new()
		s.texture = _texture("nebuleuse-1.webp")
		s.position = Vector2(-1500, -900)
		s.scale = Vector2(1.6, 1.6)
		s.modulate = Color(1, 1, 1, 0.85)
		neb.add_child(s)
		monde.add_child(neb)
	# le sol de chaque coque (au hub) ou de la salle
	for r in d.sols:
		var rect := Rect2(r.minX, -r.maxY, r.maxX - r.minX, r.maxY - r.minY)
		var sol := Polygon2D.new()
		sol.polygon = PackedVector2Array([rect.position, Vector2(rect.end.x, rect.position.y), rect.end, Vector2(rect.position.x, rect.end.y)])
		sol.texture = _texture("tank-bg.webp")
		sol.texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
		sol.texture_scale = Vector2(1.25, 1.25)
		sol.color = Color(0.55, 0.62, 0.70)
		monde.add_child(sol)
	# le halo du sujet : il éclaire le sol sous lui (renderer.ts, uHalo)
	halo = Sprite2D.new()
	var g := GradientTexture2D.new()
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(1.0, 0.5)
	g.width = 256
	g.height = 256
	var gr := Gradient.new()
	gr.set_color(0, Color(0.11, 0.26, 0.36, 0.55))
	gr.set_color(1, Color(0.11, 0.26, 0.36, 0.0))
	g.gradient = gr
	halo.texture = g
	halo.scale = Vector2(2.6, 2.6)
	var mat := CanvasItemMaterial.new()
	mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	halo.material = mat
	monde.add_child(halo)


func _dessine_solide(p: PackedVector2Array, m: int, skin: int) -> void:
	if m == 12:
		# la baie vitrée de la cuve : le dehors, à travers le plancher
		var baie := Polygon2D.new()
		baie.polygon = p
		var mat := ShaderMaterial.new()
		mat.shader = load("res://shaders/baie.gdshader")
		mat.set_shader_parameter("ciel", _texture("nebuleuse-1.webp"))
		mat.set_shader_parameter("etoiles", _texture("stars.webp"))
		baie.material = mat
		baie.uv = p
		monde.add_child(baie)
		baies.append(baie)
		var cadre := Line2D.new()
		cadre.points = p
		cadre.closed = true
		cadre.width = 6
		cadre.default_color = Color(0.45, 0.6, 0.7, 0.8)
		monde.add_child(cadre)
		return
	# l'ombre portée, puis la paroi, puis son arête éclairée
	var ombre := Polygon2D.new()
	ombre.polygon = p
	ombre.color = Color(0, 0, 0, 0.45)
	ombre.position = Vector2(10, 14)
	monde.add_child(ombre)
	var socle := Polygon2D.new()
	socle.polygon = p
	socle.color = Color(0.13, 0.16, 0.2)
	monde.add_child(socle)
	var poly := Polygon2D.new()
	poly.polygon = p
	poly.texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
	poly.texture_scale = Vector2(2.0, 2.0)
	var arete := Color(0.55, 0.66, 0.75, 0.9)
	match m:
		1:
			poly.texture = _texture("phile.webp")
			arete = Color(0.35, 0.95, 0.9)
		2:
			poly.texture = _texture("phobe.webp")
			arete = Color(0.85, 0.6, 1.0)
		4:
			poly.texture = _texture("wall.webp")
			poly.color = Color(0.6, 0.85, 1.2)
			arete = Color(0.65, 0.9, 1.0)
		5:
			poly.color = Color(0.18, 0.2, 0.23)
			arete = Color(0.6, 0.65, 0.7)
		6, 9:
			poly.texture = _texture("wall.webp")
			poly.color = Color(1.3, 0.65, 0.4)
			arete = Color(1.0, 0.6, 0.3)
		7:
			poly.texture = _texture("phile.webp")
			poly.color = Color(0.7, 1.0, 0.9, 0.85)
			arete = Color(0.4, 0.9, 0.7)
		8:
			poly.color = Color(0.3, 0.42, 0.55)
			arete = Color(0.7, 0.85, 1.0)
		_:
			poly.texture = _texture("wall.webp")
			poly.color = Color(1.5, 1.6, 1.75)
	monde.add_child(poly)
	var ligne := Line2D.new()
	ligne.points = p
	ligne.closed = true
	ligne.width = 2.5
	ligne.default_color = arete
	monde.add_child(ligne)


func _dessine_eponge(r: Rect2) -> void:
	var e := Polygon2D.new()
	e.polygon = PackedVector2Array([r.position, Vector2(r.end.x, r.position.y), r.end, Vector2(r.position.x, r.end.y)])
	e.texture = _texture("sponge-dry.webp")
	e.texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
	e.color = Color(0.9, 0.9, 0.9, 0.9)
	monde.add_child(e)


func _monte_sortie(d: Dictionary) -> void:
	var x: Dictionary = d.exit
	sortie = Rect2(x.minX, -x.maxY, x.maxX - x.minX, x.maxY - x.minY)
	var z := ColorRect.new()
	z.position = sortie.position
	z.size = sortie.size
	var mat := ShaderMaterial.new()
	mat.shader = load("res://shaders/sas.gdshader")
	z.material = mat
	z.mouse_filter = Control.MOUSE_FILTER_IGNORE
	monde.add_child(z)


func _monte_etiquettes(d: Dictionary) -> void:
	var titre := load("res://polices/michroma.woff2") as FontFile
	var mono := load("res://polices/plex-mono.woff2") as FontFile
	for l in d.labels:
		var texte: String = l.text
		if texte.begins_with("§") or "\n§" in texte:
			# les textes à paliers de mémoire : l'essai montre le premier
			texte = texte.split("\n§")[0].trim_prefix("§1 ").trim_prefix("§2 ")
		texte = texte.replace("[", "").replace("]", "")
		if l.get("tone", "") == "eponge":
			continue
		var lab := Label.new()
		var lignes := texte.split("|")
		var secteur: bool = l.get("rang", "") == "secteur"
		lab.text = lignes[0] + ("\n" + lignes[1] if lignes.size() > 1 else "")
		lab.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var long := "\n" in texte and lignes.size() == 1
		lab.add_theme_font_override("font", mono if long else titre)
		lab.add_theme_font_size_override("font_size", 30 if secteur else 20)
		lab.add_theme_color_override("font_color", TEINTES.get(l.get("tone", "mur"), Color.WHITE) * Color(1, 1, 1, 0.85))
		lab.add_theme_constant_override("line_spacing", 4)
		lab.reset_size()
		lab.position = Vector2(l.x, -l.y) - lab.size * 0.5
		monde.add_child(lab)


func _monte_rebours(d: Dictionary) -> void:
	# LE COMPTE À REBOURS du hub, sur sa paroi (lore : le temps ne s'écoule
	# que jeu ouvert ; 9 mois 12 jours au ciel de départ)
	var r: Dictionary = d.rebours
	var cadre := Panel.new()
	var st := StyleBoxFlat.new()
	st.bg_color = Color(0.02, 0.04, 0.05, 0.92)
	st.border_color = Color(0.9, 0.35, 0.25, 0.8)
	st.set_border_width_all(4)
	st.set_corner_radius_all(6)
	cadre.add_theme_stylebox_override("panel", st)
	cadre.size = Vector2(r.largeur, 150)
	cadre.position = Vector2(r.x - r.largeur * 0.5, -r.y + 70)
	monde.add_child(cadre)
	rebours = Label.new()
	rebours.add_theme_font_override("font", load("res://polices/michroma.woff2"))
	rebours.add_theme_font_size_override("font_size", 34)
	rebours.add_theme_color_override("font_color", Color(1.0, 0.45, 0.3))
	rebours.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rebours.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	rebours.size = cadre.size
	rebours.position = cadre.position
	monde.add_child(rebours)


# ─── L'INTERFACE ET LE RENDU DU LIQUIDE ───────────────────────────────────

func _monte_interface() -> void:
	camera = Camera2D.new()
	camera.position_smoothing_enabled = false
	add_child(camera)

	# le champ du liquide : une texture à mi-résolution (renderDownsample 2)
	champ = SubViewport.new()
	champ.transparent_bg = true
	champ.use_hdr_2d = true
	champ.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	champ.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR
	add_child(champ)
	cam_champ = Camera2D.new()
	champ.add_child(cam_champ)
	gouttes = MultiMeshInstance2D.new()
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_2D
	mm.use_custom_data = true
	var quad := QuadMesh.new()
	quad.size = Vector2(2, 2)
	mm.mesh = quad
	gouttes.multimesh = mm
	var mg := ShaderMaterial.new()
	mg.shader = load("res://shaders/goutte.gdshader")
	gouttes.material = mg
	champ.add_child(gouttes)

	var couche := CanvasLayer.new()
	couche.layer = 1
	add_child(couche)
	composition = ColorRect.new()
	composition.set_anchors_preset(Control.PRESET_FULL_RECT)
	composition.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var mc := ShaderMaterial.new()
	mc.shader = load("res://shaders/liquide.gdshader")
	mc.set_shader_parameter("champ", champ.get_texture())
	composition.material = mc
	couche.add_child(composition)

	var hud := CanvasLayer.new()
	hud.layer = 2
	add_child(hud)
	var titre := load("res://polices/michroma.woff2") as FontFile
	var mono := load("res://polices/plex-mono.woff2") as FontFile
	hud_titre = _label(hud, titre, 22, Vector2(24, 18), Color(0.75, 0.88, 0.95))
	hud_litres = _label(hud, mono, 20, Vector2(24, 52), Color(0.55, 0.85, 1.0))
	hud_perf = _label(hud, mono, 14, Vector2(24, 82), Color(0.5, 0.6, 0.65))
	hud_aide = _label(hud, mono, 14, Vector2(24, 0), Color(0.6, 0.7, 0.75, 0.8))
	hud_aide.text = "Souris : maintenir le clic pour éjecter vers le curseur · clic droit / Espace : se rassembler\nManette : stick = direction · A = se rassembler · R / Start : recommencer · H : hub · S : salle · L : salle vide (toute la physique)"
	hud_aide.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	hud_aide.position = Vector2(24, -64)
	fondu = ColorRect.new()
	fondu.color = Color(0, 0, 0, 0)
	fondu.set_anchors_preset(Control.PRESET_FULL_RECT)
	fondu.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(fondu)


func _label(parent: Node, police: Font, taille: int, pos: Vector2, couleur: Color) -> Label:
	var l := Label.new()
	l.add_theme_font_override("font", police)
	l.add_theme_font_size_override("font_size", taille)
	l.add_theme_color_override("font_color", couleur)
	l.position = pos
	parent.add_child(l)
	return l


# ─── LA BOUCLE ────────────────────────────────────────────────────────────

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_R:
				charge(niveau_courant)
			KEY_H:
				charge("hub")
			KEY_S:
				charge("salle")
			KEY_L:
				get_tree().change_scene_to_file("res://scenes/labo.tscn")
	if e is InputEventJoypadButton and e.pressed and e.button_index == JOY_BUTTON_START:
		charge(niveau_courant)


func _process(delta: float) -> void:
	if fluide == null:
		return
	if temps_capture < 0.0:
		_commandes(delta)
	# la physique au pas fixe, plusieurs fois par image si besoin
	var t0 := Time.get_ticks_usec()
	accumulateur = minf(accumulateur + delta, PAS_PHYSIQUE * MAX_PAS_PAR_IMAGE)
	while accumulateur >= PAS_PHYSIQUE:
		fluide.pas(PAS_PHYSIQUE)
		accumulateur -= PAS_PHYSIQUE
	ms_physique = lerpf(ms_physique, (Time.get_ticks_usec() - t0) / 1000.0, 0.1)

	# la caméra suit le corps, et recule quand il file
	var c := fluide.get_centre()
	var v := fluide.get_vitesse_corps().length()
	var z := zoom_cible / (1.0 + v / 900.0)
	camera.zoom = camera.zoom.lerp(Vector2.ONE * z, 1.0 - exp(-2.5 * delta))
	camera.position = camera.position.lerp(c, 1.0 - exp(-4.0 * delta))
	_rendu_liquide()

	temps_rebours = maxf(0.0, temps_rebours - delta)
	if rebours:
		rebours.text = _texte_rebours(temps_rebours)
	hud_litres.text = "%.2f L" % fluide.litres()
	hud_perf.text = "%d i/s · physique %.1f ms par image · %d particules" % [Engine.get_frames_per_second(), ms_physique, fluide.get_n()]

	if not en_transition and sortie.has_point(c):
		_transition("salle" if niveau_courant == "hub" else "hub")


func _commandes(delta: float) -> void:
	var souris := get_global_mouse_position()
	var c := fluide.get_centre()
	var stick := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down", 0.25)
	var joy := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X), Input.get_joy_axis(0, JOY_AXIS_LEFT_Y))
	var joy2 := Vector2(Input.get_joy_axis(0, JOY_AXIS_RIGHT_X), Input.get_joy_axis(0, JOY_AXIS_RIGHT_Y))
	if joy2.length() > joy.length():
		joy = joy2
	if joy.length() > 0.3:
		stick = joy
	if Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
		fluide.ejecte(souris, delta)
	elif stick.length() > 0.3:
		# au stick, on pousse vers où l'on veut ALLER : le jet part à l'opposé
		fluide.ejecte(c - stick.normalized() * 400.0, delta * clampf(stick.length(), 0.0, 1.0))
	if Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) or Input.is_key_pressed(KEY_SPACE) or Input.is_joy_button_pressed(0, JOY_BUTTON_A):
		fluide.rassemble(delta)


func _rendu_liquide() -> void:
	var ecran := get_viewport_rect().size
	var taille := Vector2i(maxi(1, int(ecran.x / 2)), maxi(1, int(ecran.y / 2)))
	if champ.size != taille:
		champ.size = taille
	# le centre RÉEL de l'écran : les limites de la caméra la retiennent au
	# bord du niveau, et le champ, décalé, peignait le liquide à côté du corps
	cam_champ.position = camera.get_screen_center_position()
	cam_champ.zoom = camera.zoom * 0.5
	var t := fluide.tampon_rendu(TAILLE_GOUTTE, ECHELLE_VITESSE)
	var mm := gouttes.multimesh
	if mm.instance_count != fluide.get_n():
		mm.instance_count = fluide.get_n()
	mm.buffer = t
	# la composition a besoin de savoir où est le corps (l'ondulation)
	var xf := get_viewport().get_canvas_transform()
	var c := fluide.get_centre()
	var mc := composition.material as ShaderMaterial
	mc.set_shader_parameter("centre_ecran", (xf * c) / ecran)
	halo.position = c
	for b in baies:
		(b.material as ShaderMaterial).set_shader_parameter("camera", camera.position)
		(b.material as ShaderMaterial).set_shader_parameter("aspect", ecran.x / ecran.y)


func _texte_rebours(s: float) -> String:
	var j := int(s / 86400.0)
	var mois := j / 30
	j = j % 30
	var reste := int(s) % 86400
	return "0 AN · %d MOIS · %d JOURS\n%02d:%02d:%02d" % [mois, j, reste / 3600, (reste / 60) % 60, reste % 60]


func _transition(vers: String) -> void:
	en_transition = true
	var tw := create_tween()
	tw.tween_property(fondu, "color:a", 1.0, 0.5)
	tw.tween_callback(func() -> void: charge(vers))
	tw.tween_property(fondu, "color:a", 0.0, 0.6)
	tw.tween_callback(func() -> void: en_transition = false)


# ─── LE MODE CAPTURE (pour les images et la vidéo de l'essai) ─────────────
# Un geste scripté, rejoué à l'identique : pousser, se rassembler, pousser
# encore. Lancé par `-- --capture` (voir LISEZ-MOI).

var _script_geste: Array = []

func _capture(args: PackedStringArray) -> void:
	temps_capture = 0.0
	# (durée, direction du jet en degrés ou "R" pour se rassembler)
	if niveau_courant == "salle":
		_script_geste = [[1.0, ""], [2.2, 180.0], [1.5, ""], [1.2, 230.0], [1.5, ""], [1.2, "R"], [1.6, 160.0], [2.5, ""], [1.0, 0.0], [1.5, "R"], [4.0, ""]]
	else:
		_script_geste = [[1.5, ""], [4.0, 180.0], [1.5, "R"], [30.0, ""]]


func _physics_process(delta: float) -> void:
	if temps_capture < 0.0 or fluide == null:
		return
	temps_capture += delta
	var t := 0.0
	for etape in _script_geste:
		t += etape[0]
		if temps_capture < t:
			var g = etape[1]
			if typeof(g) == TYPE_FLOAT:
				var a := deg_to_rad(g)
				fluide.ejecte(fluide.get_centre() + Vector2(cos(a), sin(a)) * 400.0, delta)
			elif g == "R":
				fluide.rassemble(delta)
			return
