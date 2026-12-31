class_name Menu extends Plateau
## L'ACCUEIL ET LA PAUSE : une colonne de touches, et un lieu derrière.

var sorte := "accueil"; var titre_ := "PAUSE"; var sous := ""; var lignes: Array = [] ## [texte, ordre, précision, couleur]
var station := Node3D.new(); var verre: ShaderMaterial; var niveau := 0.8; var etape := 1; var dit := ""; var haut_ := 330.0; var pas := 88.0

func batit() -> void:
	if sorte == "accueil":
		cam.fov = 30.0; ciel.set_shader_parameter("fond", Color(0.03, 0.045, 0.07)); ciel.set_shader_parameter("force", 1.1); Ciel.pose(self, Vector3(21, -26, -52), 26.0, -75.0, Vector3(0.35, 0.6, 0.2), 1.7, etape); add_child(station); station.position = Vector3(3.0, -0.5, -6.0); station.rotation = Vector3(0.42, -0.62, 0.10); station.scale = Vector3.ONE * 0.52
		for m: Dictionary in Memoires.donnees().station.modules: var x := Moule.pose(station, Station.modele(m.id), Station.habit(1.0, Station.RANGS[Descente.rangee(m)][1])); x.position = Station.place(m); x.scale = Vector3.ONE * 0.36
		var so := DirectionalLight3D.new(); so.rotation = Vector3(deg_to_rad(-28), deg_to_rad(-52), 0); so.light_energy = 2.3; so.light_color = Color(1.0, 0.95, 0.88); so.shadow_enabled = true; so.directional_shadow_max_distance = 60.0; so.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; add_child(so)
		var t := TextMesh.new(); t.text = "SUJET 21"; t.font = titres; t.font_size = 64; t.depth = 0.10; t.pixel_size = 0.0108; t.curve_step = 0.6; var o := Moule.pose(self, t, Pieces.acier("titre", Color(0.62, 0.70, 0.78), 0.22, 0.15)); o.name = "titre"; lampe(Vector3(-1.5, 5.4, 6.0), Color(0.55, 0.85, 1.0), 5.0, 14.0)
	else:
		cam.fov = 32.0; ciel.set_shader_parameter("fond", Color(0.03, 0.045, 0.065)); ciel.set_shader_parameter("force", 1.0); Pieces.mur(self, EAU); verre = Pieces.cuve(Pieces.neuf(self, Vector3(2.7, 0, 0), 0.0, 1.0)); lampe(Vector3(0.4, 3.4, 3.0), Color(0.6, 0.85, 1.0), 3.0, 9.0, not modeste); lampe(Vector3(4.6, 3.0, 2.0), Color(1.0, 0.8, 0.55), 2.0, 7.0); lampe(Vector3(-3.4, 3.2, 2.4), Color(0.6, 0.8, 1.0), 1.6, 7.0)
	for i in lignes.size(): var k := i; cible("m%d" % i, func() -> Rect2: return _ligne(k), func() -> void: ordre.emit(lignes[k][1], lignes[k][4] if lignes[k].size() > 4 else null))
	vise = "m0"
func _ligne(i: int) -> Rect2: return Rect2(90, haut_ + i * pas, 700, pas - 20)
func met_en_page() -> void: haut_ = 340.0 if sorte == "accueil" else 250.0; pas = minf(88.0, (taille.y - haut_ - 110.0) / lignes.size()); for i in lignes.size(): pupitre.touche("m%d" % i, _ligne(i), lignes[i][3], 12.0)
func _input(ev: InputEvent) -> void:
	if pret and sorte == "pause" and ev is InputEventJoypadButton and ev.pressed and ev.button_index == JOY_BUTTON_START: retour(); get_viewport().set_input_as_handled()
	else: super(ev)
func retour() -> void: ordre.emit(lignes[0][1] if sorte == "pause" else "", null)
func vit(dt: float) -> void:
	if sorte == "accueil":
		cam.position = Vector3(regard_doux.x * 0.3, 1.0 - regard_doux.y * 0.2, 13.0); cam.look_at(global_position + Vector3(0, 0.6, 0), Vector3.UP); station.rotation.y = -0.62 + 0.10 * sin(temps * 0.07); var o := get_node("titre") as Node3D; var u := 2.0 * 13.0 * tan(deg_to_rad(15.0)) / taille.y; o.position = Vector3((90.0 + 400.0 - taille.x * 0.5) * u, 0.62 + (taille.y * 0.5 - 175.0) * u, 0.0); o.rotation = Vector3(-0.04 + regard_doux.y * 0.03, 0.10 + regard_doux.x * 0.05, 0)
	else: cam.position = Vector3(0.4 + regard_doux.x * 0.35, 2.5 - regard_doux.y * 0.2, 11.6); cam.look_at(global_position + Vector3(0.4, 2.05, 0), Vector3.UP); verre.set_shader_parameter("niveau", 0.02 + 0.95 * niveau * smoothstep(0.0, 0.8, temps))
func ecrit(e: Encre) -> void:
	if sorte != "accueil": e.haut(); e.titre(titre_, Vector2(90, 110), 44); e.mot(sous, Vector2(92, 156), 24, PALE)
	else: e.mot(sous, Vector2(94, 292), 25, PALE)
	for i in lignes.size(): var r := _ligne(i); var c := r.get_center().y; var l: Array = lignes[i]; e.titre(l[0], Vector2(r.position.x + 34, c + 9), 25 if i == 0 else 22, CLAIR, 0, 640 if l[2] == "" else 350); e.mot(l[2], Vector2(r.end.x - 26, c + 8), 21, PALE, null, -1, 290)
	if dit != "": e.mot(dit, Vector2(92, taille.y - 84), 23, Color(1.0, 0.8, 0.45))
	e.aide([["✛", "↑↓", "parcourir"], ["A", "ENTRÉE", "choisir"]] + ([["B", "ÉCHAP", "reprendre"]] if sorte == "pause" else []), taille.y - 38.0)
