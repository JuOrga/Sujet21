## LA SALLE VIDE — toute la physique du jeu, sans décor ni objectif.
##
## Le solveur est celui du jeu, porté en C++ (extension/src/solveur_jeu.cpp,
## depuis src/sim/solver.ts) ; la salle (scripts/labo_plan.gd) pose un
## exemplaire de chaque élément. Les commandes sont celles du jeu : on
## éjecte pour avancer, F gèle, G vaporise, en vapeur la visée lance un dash,
## en glace elle tire un éclat.
extends Node2D

const PAS := 1.0 / 120.0 # le pas fixe du jeu web (params.ts, dt)
const MAX_PAS_PAR_IMAGE := 4
const TAILLE_GOUTTE := 13.0
const ECHELLE_VITESSE := 220.0
const RALENTI_VISEE := 0.06 # params.ts, gasAimSlow : viser fige presque le temps
const VORTEX_DUREE := 1.6 # params.ts, vortexDuration

const COULEURS := {
	0: Color(0.42, 0.48, 0.55), # paroi neutre
	1: Color(0.25, 0.75, 0.68), # hydrophile
	2: Color(0.62, 0.45, 0.90), # hydrophobe
	4: Color(0.45, 0.75, 1.0), # froid
	5: Color(0.62, 0.66, 0.70), # grille
	6: Color(1.0, 0.50, 0.25), # chaud
	7: Color(0.35, 0.70, 0.95), # membrane
	8: Color(0.80, 0.85, 0.95), # rideau
	9: Color(1.0, 0.35, 0.20), # surchauffeur
}

var s # le SolveurJeu
var camera: Camera2D
var dessin: Node2D
var champs := [] # [SubViewport, Camera2D, MultiMeshInstance2D] par état : eau, glace, vapeur
var compositions := []
var hud_etat: Label
var hud_compte: Label
var hud_perf: Label
var hud_aide: Label
var hud_annonce: Label
var fond_bas: ColorRect

var accumulateur := 0.0
var ms_physique := 0.0
var gel := false
var vapeur := false
var visee := false
var vise := Vector2.ZERO
var stick_avant := Vector2.ZERO
var vortex_t := 0.0
var vortex_c := Vector2.ZERO
var vue_ensemble := false
var fin_t := -1.0
var t_scene := 0.0
var capture := false
var auto_gaz_arme := true


func _ready() -> void:
	RenderingServer.set_default_clear_color(Color(0.012, 0.016, 0.024))
	camera = Camera2D.new()
	add_child(camera)
	dessin = Node2D.new()
	dessin.set_script(load("res://scripts/labo_dessin.gd"))
	add_child(dessin)
	_monte_liquide()
	_monte_hud()
	capture = "--capture" in OS.get_cmdline_user_args()
	recommence()


func recommence(depart := LaboPlan.DEPART) -> void:
	s = LaboPlan.nouveau_solveur(depart)
	gel = false
	vapeur = false
	visee = false
	vortex_t = 0.0
	fin_t = -1.0
	hud_annonce.text = ""
	dessin.s = s
	camera.position = depart
	camera.zoom = Vector2.ONE * 0.75


# ─── LE LIQUIDE : un champ par état ───────────────────────────────────────

func _monte_liquide() -> void:
	var noms := ["res://shaders/liquide.gdshader", "res://shaders/glace.gdshader", "res://shaders/vapeur.gdshader"]
	var couche := CanvasLayer.new()
	couche.layer = 1
	add_child(couche)
	for k in 3:
		var vp := SubViewport.new()
		vp.transparent_bg = true
		vp.use_hdr_2d = true
		vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR
		add_child(vp)
		var cam := Camera2D.new()
		vp.add_child(cam)
		var mmi := MultiMeshInstance2D.new()
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_2D
		mm.use_custom_data = true
		# la boîte de visibilité est FIXÉE à toute la salle : calculée sur un
		# premier tampon vide (pas encore de glace), elle restait un point à
		# l'origine, et le champ de la glace était écarté de l'écran
		mm.custom_aabb = AABB(Vector3(-500, -500, -1), Vector3(3600, 2500, 2))
		var quad := QuadMesh.new()
		quad.size = Vector2(2, 2)
		mm.mesh = quad
		mmi.multimesh = mm
		var mg := ShaderMaterial.new()
		mg.shader = load("res://shaders/goutte.gdshader")
		mmi.material = mg
		vp.add_child(mmi)
		champs.append([vp, cam, mmi])
		var r := ColorRect.new()
		r.set_anchors_preset(Control.PRESET_FULL_RECT)
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var mc := ShaderMaterial.new()
		mc.shader = load(noms[k])
		mc.set_shader_parameter("champ", vp.get_texture())
		if k == 0:
			mc.set_shader_parameter("givre_mode", true)
		r.material = mc
		couche.add_child(r)
		compositions.append(r)


func _rendu_liquide() -> void:
	var ecran := get_viewport_rect().size
	var taille := Vector2i(maxi(1, int(ecran.x / 2)), maxi(1, int(ecran.y / 2)))
	var centre := camera.get_screen_center_position()
	for k in 3:
		var vp: SubViewport = champs[k][0]
		if vp.size != taille:
			vp.size = taille
		champs[k][1].position = centre
		champs[k][1].zoom = camera.zoom * 0.5
		var mm: MultiMesh = champs[k][2].multimesh
		var t: PackedFloat32Array = s.tampon_rendu(TAILLE_GOUTTE, ECHELLE_VITESSE, k)
		# l'eau lit le givre dans le canal de la vitesse (liquide.gdshader, givre_mode)
		if k == 0:
			for i in range(0, t.size(), 12):
				t[i + 8] = t[i + 11]
		# un nombre d'instances FIXE (toutes les particules), la fin du tampon à
		# zéro : changer instance_count en cours de partie (un état qui passe
		# de 0 à 900 particules) laissait le champ vide — vu au premier gel
		var n: int = s.get_n()
		if mm.instance_count != n:
			mm.instance_count = n
		t.resize(n * 12)
		mm.buffer = t
	var xf := get_viewport().get_canvas_transform()
	var mc := compositions[0].material as ShaderMaterial
	mc.set_shader_parameter("centre_ecran", (xf * s.get_centre()) / ecran)


# ─── L'INTERFACE ──────────────────────────────────────────────────────────

func _label(parent: Node, police: Font, taille: int, pos: Vector2, couleur: Color) -> Label:
	var l := Label.new()
	l.add_theme_font_override("font", police)
	l.add_theme_font_size_override("font_size", taille)
	l.add_theme_color_override("font_color", couleur)
	l.add_theme_constant_override("outline_size", 6)
	l.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.7))
	l.position = pos
	parent.add_child(l)
	return l


func _monte_hud() -> void:
	var hud := CanvasLayer.new()
	hud.layer = 2
	add_child(hud)
	var titre := load("res://polices/michroma.woff2") as FontFile
	var mono := load("res://polices/plex-mono.woff2") as FontFile
	var fond := ColorRect.new() # sous le HUD : la salle défile derrière
	fond.color = Color(0.01, 0.015, 0.025, 0.72)
	fond.position = Vector2(12, 10)
	fond.size = Vector2(640, 166)
	fond.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(fond)
	var t := _label(hud, titre, 20, Vector2(24, 16), Color(0.75, 0.88, 0.95))
	t.text = "SALLE VIDE · TOUTE LA PHYSIQUE"
	hud_etat = _label(hud, mono, 20, Vector2(24, 48), Color(0.6, 0.88, 1.0))
	hud_compte = _label(hud, mono, 14, Vector2(24, 78), Color(0.62, 0.72, 0.78))
	hud_perf = _label(hud, mono, 13, Vector2(24, 148), Color(0.45, 0.55, 0.6))
	hud_aide = _label(hud, mono, 13, Vector2(24, 0), Color(0.62, 0.72, 0.78, 0.9))
	hud_aide.text = ("Souris : maintenir le clic = éjecter vers le curseur (en vapeur : viser puis lâcher = dash ; en glace : tir d'éclat)\n"
		+ "F gel · G vapeur · clic droit / Espace : se rassembler · V vortex · Tab vue d'ensemble · R recommencer · H hub · S salle\n"
		+ "Manette : stick = où aller (vapeur / glace : viser puis relâcher) · LB gel · RB vapeur · A rassembler · Y vortex · Select vue · Start recommencer")
	fond_bas = ColorRect.new()
	fond_bas.color = Color(0.01, 0.015, 0.025, 0.72)
	fond_bas.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(fond_bas)
	hud.move_child(fond_bas, 1)
	hud_annonce = _label(hud, titre, 26, Vector2(0, 0), Color(0.9, 0.95, 1.0))
	hud_annonce.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER


func _maj_hud() -> void:
	# placés à la main à chaque image : un Label sous un CanvasLayer n'a pas
	# de parent Control, ses ancres ne suivent pas la fenêtre
	var ecran := get_viewport_rect().size
	hud_aide.position = Vector2(24, ecran.y - 70)
	fond_bas.position = Vector2(0, ecran.y - 78)
	fond_bas.size = Vector2(ecran.x, 78)
	hud_annonce.position = Vector2(0, ecran.y - 140)
	hud_annonce.size = Vector2(ecran.x, 40)
	var e: Dictionary = s.etat()
	var etat := "EAU"
	if gel:
		etat = "GLACE" if int(e.geles) > 0 else "GLACE (prise…)"
	elif vapeur:
		etat = "VAPEUR"
	elif int(e.geles) > 0:
		etat = "EAU (dégel…)"
	var dashs := ""
	for k in int(e.dash_max):
		dashs += "●" if k < int(e.dash) else "○"
	hud_etat.text = "%s   %.2f L   dashs %s" % [etat, s.litres(), dashs]
	hud_compte.text = ("corps %d / %d particules · en glace %d · en vapeur %d\n" % [e.corps, e.base, e.geles, e.gaz]
		+ "bues par l'éponge %d · par le sas %d · vapeur perdue %d · rosée perlée %d\n" % [e.epongees, e.avalees, e.vapeur_perdue, e.rosee]
		+ "surchauffeurs déchargés %d" % e.surchauffeurs_vides)
	hud_perf.text = "%d i/s · physique %.2f ms par image · %d particules" % [Engine.get_frames_per_second(), ms_physique, s.get_n()]


# ─── LES COMMANDES ────────────────────────────────────────────────────────

func _bascule_gel() -> void:
	gel = not gel
	if gel:
		vapeur = false
	visee = false


func _bascule_vapeur() -> void:
	vapeur = not vapeur
	if vapeur:
		gel = false
		s.set_vapeur(true)
		s.transfo_vapeur() # le péage se paie à l'instant du basculement (main.ts)
	visee = false


func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_R: recommence()
			KEY_F: _bascule_gel()
			KEY_G: _bascule_vapeur()
			KEY_V: _vortex(get_global_mouse_position())
			KEY_TAB: vue_ensemble = not vue_ensemble
			KEY_H: _vers_essai("hub")
			KEY_S: _vers_essai("salle")
	if e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_START: recommence()
			JOY_BUTTON_LEFT_SHOULDER: _bascule_gel()
			JOY_BUTTON_RIGHT_SHOULDER: _bascule_vapeur()
			JOY_BUTTON_Y: _vortex(s.get_centre())
			JOY_BUTTON_BACK: vue_ensemble = not vue_ensemble


func _vers_essai(quoi: String) -> void:
	Engine.set_meta("niveau", quoi)
	get_tree().change_scene_to_file("res://scenes/principal.tscn")


func _vortex(c: Vector2) -> void:
	vortex_c = c
	vortex_t = VORTEX_DUREE


func _vise_lache(cible: Vector2) -> void:
	# relâcher la visée déclenche : le dash en vapeur, l'éclat en glace
	if vapeur:
		s.dash(cible)
	elif gel:
		s.lance_eclat(cible)


func _commandes(delta: float) -> void:
	var souris := get_global_mouse_position()
	var c: Vector2 = s.get_centre()
	var stick := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X), Input.get_joy_axis(0, JOY_AXIS_LEFT_Y))
	if stick.length() < 0.3:
		stick = Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down", 0.25)
	var clic := Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT)
	var bascule := vapeur or (gel and int(s.etat().geles) > 0)
	if bascule:
		# viser fige presque le temps ; relâcher lance
		if clic:
			visee = true
			vise = souris
		elif stick.length() > 0.5:
			visee = true
			vise = c + stick.normalized() * 600.0 * clampf(stick.length(), 0.0, 1.0)
		elif visee:
			visee = false
			_vise_lache(vise)
	else:
		visee = false
		if clic:
			s.ejecte(souris, delta)
		elif stick.length() > 0.3:
			# au stick, on pousse vers où l'on veut ALLER : le jet part à l'opposé
			s.ejecte(c - stick.normalized() * 400.0, delta * clampf(stick.length(), 0.0, 1.0))
	if Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) or Input.is_key_pressed(KEY_SPACE) or Input.is_joy_button_pressed(0, JOY_BUTTON_A):
		if Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT):
			s.rassemble(delta, souris, true)
		else:
			s.rassemble(delta, Vector2.ZERO, false)
	stick_avant = stick


# ─── LA BOUCLE ────────────────────────────────────────────────────────────

func _process(delta: float) -> void:
	t_scene += delta
	if capture:
		_geste_capture(delta)
	else:
		_commandes(delta)
	s.set_gel(gel)
	s.set_vapeur(vapeur)

	var t0 := Time.get_ticks_usec()
	var echelle := RALENTI_VISEE if visee else 1.0
	accumulateur = minf(accumulateur + delta * echelle, PAS * MAX_PAS_PAR_IMAGE)
	while accumulateur >= PAS:
		if vortex_t > 0.0:
			s.vortex(vortex_c, PAS, minf(1.0, vortex_t / VORTEX_DUREE))
			vortex_t -= PAS
		s.aspiration_sortie(LaboPlan.SAS, PAS)
		s.pas(PAS)
		accumulateur -= PAS
	ms_physique = lerpf(ms_physique, (Time.get_ticks_usec() - t0) / 1000.0, 0.1)

	# la chaudière (main.ts, règle du 12/08) : le corps bascule en vapeur
	# quand 95 % de lui baigne dans l'aura ; réarmée sous 50 %
	var chauffe: float = s.get_chauffe()
	if chauffe < 0.5:
		auto_gaz_arme = true
	if auto_gaz_arme and chauffe >= 0.95 and not vapeur and not s.get_disperse():
		auto_gaz_arme = false
		_bascule_vapeur()
	_fin_de_partie(delta)
	_camera(delta)
	_rendu_liquide()
	dessin.visee = visee
	dessin.vise = vise
	dessin.centre = s.get_centre()
	dessin.vortex = vortex_c if vortex_t > 0.0 else Vector2.INF
	dessin.queue_redraw()
	_maj_hud()


func _fin_de_partie(delta: float) -> void:
	var e: Dictionary = s.etat()
	if fin_t < 0.0:
		if int(e.corps) == 0 and int(e.avalees) > 0:
			hud_annonce.text = "LE SAS A BU LE CORPS"
			fin_t = 0.0
		elif bool(e.disperse):
			hud_annonce.text = "DISPERSÉ"
			fin_t = 0.0
	else:
		fin_t += delta
		if fin_t > 2.5 and not capture:
			recommence()


func _camera(delta: float) -> void:
	var c: Vector2 = s.get_centre()
	var ecran := get_viewport_rect().size
	if vue_ensemble:
		var z := minf(ecran.x / LaboPlan.BORNES.size.x, ecran.y / LaboPlan.BORNES.size.y) * 0.98
		camera.zoom = camera.zoom.lerp(Vector2.ONE * z, 1.0 - exp(-4.0 * delta))
		camera.position = camera.position.lerp(LaboPlan.BORNES.get_center(), 1.0 - exp(-4.0 * delta))
		return
	var v: float = s.get_vitesse_corps().length()
	var z2 := 0.75 / (1.0 + v / 900.0)
	camera.zoom = camera.zoom.lerp(Vector2.ONE * z2, 1.0 - exp(-2.5 * delta))
	if int(s.get_nb_joueur()) > 0:
		camera.position = camera.position.lerp(c, 1.0 - exp(-4.0 * delta))


# ─── LE MODE CAPTURE : une visite scriptée de la salle (vidéo) ────────────
# Chaque étape : [durée, geste, cible]. Gestes : "attends", "va" (piloter
# vers la cible), "gel", "vapeur", "dash", "tir", "rassemble", "R".

const VISITE := [
	[1.2, "attends", null, "Au repos : le corps ne dérive pas"],
	[1.0, "gel", null, "F : le corps gèle (il garde son élan)"],
	[0.7, "tir", Vector2(1700, 700), "En glace, viser puis lâcher : un éclat part"],
	[1.3, "tir", Vector2(800, 1300), "En glace, viser puis lâcher : un éclat part"],
	[3.0, "gel", null, "F à nouveau : il dégèle"],
	[0.1, "R", Vector2(820, 440), ""],
	[2.2, "va", Vector2(600, 440), "Hydrophobe : l'eau rebondit"],
	[2.5, "attends", null, "Hydrophobe : l'eau rebondit"],
	[0.1, "R", Vector2(820, 1060), ""],
	[2.2, "va", Vector2(600, 1060), "Hydrophile : l'eau colle"],
	[2.5, "attends", null, "Hydrophile : l'eau colle"],
	[0.1, "R", Vector2(760, 750), ""],
	[2.5, "va", Vector2(330, 750), "L'éponge boit, se gorge, devient mur"],
	[3.0, "attends", null, "L'éponge boit, se gorge, devient mur"],
	[0.1, "R", Vector2(1250, 650), ""],
	[1.3, "vapeur", null, "G : vapeur (le péage : 20 % part en gerbe)"],
	[1.6, "dash", Vector2(1530, 360), "Dash vers le surchauffeur : il rend un dash"],
	[1.4, "dash", Vector2(2300, 220), "La grille ne laisse passer que la vapeur"],
	[1.4, "dash", Vector2(2350, 220), "La grille ne laisse passer que la vapeur"],
	[3.5, "vapeur", null, "G : la vapeur se condense, de l'autre côté"],
	[0.1, "R", Vector2(1100, 840), ""],
	[1.5, "va", Vector2(1100, 1030), "La chasse : un courant vers la droite"],
	[3.2, "attends", null, "La chasse : un courant vers la droite"],
	[0.1, "R", Vector2(1100, 560), ""],
	[1.5, "va", Vector2(1100, 440), "La plaque froide : givre, puis gel"],
	[4.0, "attends", null, "La plaque froide : givre, puis gel"],
	[0.1, "R", Vector2(830, 1700), ""],
	[1.0, "va", Vector2(450, 1620), "Le puits de gravité : on y tombe…"],
	[5.0, "attends", null, "… et on en ressort de l'autre côté"],
	[0.1, "R", Vector2(1650, 720), ""],
	[2.5, "va", Vector2(2100, 720), "La membrane laisse passer l'eau"],
	[2.5, "attends", null, "La membrane laisse passer l'eau"],
	[0.1, "R", Vector2(1640, 1450), ""],
	[2.2, "va", Vector2(2000, 1450), "Le rideau arrête l'eau…"],
	[1.0, "attends", null, "Le rideau arrête l'eau…"],
	[0.1, "R", Vector2(1600, 1450), ""],
	[1.3, "va", Vector2(2300, 1450), "… mais laisse passer la glace"],
	[0.8, "gel", null, "… mais laisse passer la glace"],
	[8.0, "attends", null, "… et le sas la boit"],
	[1.0, "attends", null, ""],
]

var _cap_t := 0.0
var _cap_i := -1


func _geste_capture(delta: float) -> void:
	_cap_t += delta
	var t := 0.0
	var i := 0
	while i < VISITE.size() and _cap_t >= t + VISITE[i][0]:
		t += VISITE[i][0]
		i += 1
	if i >= VISITE.size():
		return
	var etape = VISITE[i]
	var neuf := i != _cap_i
	if neuf:
		var e: Dictionary = s.etat()
		print("visite %5.1f s  %-48s corps %d glace %d gaz %d centre %s sas %d éponge %d" % [_cap_t, String(VISITE[_cap_i][3]) if _cap_i >= 0 else "", e.corps, e.geles, e.gaz, s.get_centre().round(), e.avalees, e.epongees])
	_cap_i = i
	hud_annonce.text = etape[3]
	var c: Vector2 = s.get_centre()
	match etape[1]:
		"gel":
			if neuf: _bascule_gel()
		"vapeur":
			if neuf: _bascule_vapeur()
		"R":
			if neuf: recommence(etape[2])
		"tir":
			if neuf: s.lance_eclat(etape[2])
		"dash":
			if neuf: s.dash(etape[2])
		"rassemble":
			s.rassemble(delta, Vector2.ZERO, false)
		"va":
			# le pilote du banc : corriger l'écart à la vitesse voulue
			var voulu: Vector2 = (etape[2] - c).limit_length(160.0)
			var ecart: Vector2 = voulu - s.get_vitesse_corps()
			if ecart.length() > 25.0:
				s.ejecte(c - ecart.normalized() * 400.0, delta)
