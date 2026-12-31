class_name Hub extends Plateau
## LE HUB : une rotonde autour de la cuve d'où l'on repart toujours. La paroi
## compte ce qu'il reste ; par les baies, la nébuleuse approche d'une fin à l'autre.

const LIEUX := {
	sas = ["LE SAS", "Partir en descente", "La station commence derrière cette porte. Vous partez avec ce que vous savez, et rien d’autre."],
	arbre = ["LES MÉMOIRES", "Apprendre un geste", "La cuve garde ce que vous avez compris. Une mémoire apprise l’est pour toujours."],
	aine = ["L’AÎNÉ", "Échanger de la mémoire", "Un bocal plus ancien que les autres. On dit que c’était le premier sujet."],
	economat = ["L’ÉCONOMAT", "L’automate du comptoir", "Il échange le condensat. Au hub, votre bourse est vide : c’est en descente qu’il a quelque chose à vendre."],
	salles = ["LE CONTRÔLE", "Rejouer une salle", "Toutes les salles de la station, et les vôtres, à refaire une par une."],
	endormis = ["LES ENDORMIS", "L’aile du fond", "L’équipage dort en attendant le tir. Personne ne sait que vous passez devant eux."],
}
var mem: Memoires; var run: Descente; var lieux := {}; var verre: ShaderMaterial; var yeux := {}; var porte := {}; var bas := Rect2(); var reste := 24364800.0; var cadran: Label3D; var etape := 1; var part := 0.0

func batit() -> void:
	cam.fov = 38.0; ciel.set_shader_parameter("fond", Color(0.035, 0.05, 0.075)); ciel.set_shader_parameter("force", 1.5); Ciel.pose(self, Vector3(-9, 3.0, -46), 17.0, -75.0, Vector3(0.3, 0.8, 0.2), 1.3, etape)
	var r := 8.2; var sol := CylinderMesh.new(); sol.top_radius = r; sol.bottom_radius = r; sol.height = 0.3; sol.radial_segments = 64; var ms := StandardMaterial3D.new(); ms.albedo_texture = load("res://textures/sol_c.webp"); ms.albedo_color = Color(0.55, 0.60, 0.68); ms.normal_enabled = true; ms.normal_texture = load("res://textures/sol_n.webp"); ms.metallic = 0.7; ms.roughness = 0.42; ms.uv1_triplanar = true; ms.uv1_world_triplanar = true; ms.uv1_scale = Vector3.ONE * 0.28; ms.ao_enabled = true; ms.ao_texture = load("res://textures/sol_o.webp"); Moule.pose(self, sol, ms).position.y = -0.15
	for q in [[2.35, Color(0.12, 0.6, 1.0), 1.6], [6.9, Color(0.35, 0.75, 1.0), 0.7]]: Pieces.anneau(self, Vector3(0, 0.0, 0), q[0], 0.03, Pieces.lueur(q[1], q[2]))
	for k in 16: var a := TAU * k / 16.0; var x := Pieces.tole(self, Vector3(cos(a) * 4.6, 0.004, sin(a) * 4.6), Vector2(0.10, 4.2), 0.03, Pieces.noir(), 0.02); x.rotation = Vector3(-PI / 2, 0, 0); x.basis = Basis(Vector3(-sin(a), 0, cos(a)), Vector3(cos(a), 0, sin(a)), Vector3.UP) * Basis.IDENTITY
	var n := 14 # la paroi, en arc derrière : un panneau plein, une baie, et ainsi de suite
	for k in n + 1:
		var a := PI + PI * (k - 0.5) / n; var d := Vector3(cos(a), 0, sin(a)); var o := Pieces.neuf(self, d * r, 0.0); o.basis = Basis.looking_at(d, Vector3.UP); var l := r * PI / n * 1.02; var pleine: bool = k in [0, 1, 6, 7, 8, 9, 13, 14]
		if pleine: Pieces.tole(o, Vector3(0, 2.5, 0), Vector2(l, 5.0), 0.22, Pieces.acier(), 0.10); Pieces.tole(o, Vector3(0, 2.9, 0.12), Vector2(l * 0.72, 2.6), 0.10, Pieces.noir(), 0.14); Pieces.tole(o, Vector3(0, 0.75, 0.14), Vector2(l * 0.72, 0.9), 0.12, Pieces.acier("clair", Color(0.30, 0.34, 0.38), 0.3, 0.3), 0.08)
		else: Pieces.tole(o, Vector3(0, 0.55, 0), Vector2(l, 1.1), 0.30, Pieces.acier(), 0.08); Pieces.tole(o, Vector3(0, 4.6, 0), Vector2(l, 0.8), 0.30, Pieces.acier(), 0.08)
		Pieces.tole(o, Vector3(l * 0.5, 2.5, 0.16), Vector2(0.20, 5.0), 0.30, Pieces.acier("clair", Color(0.30, 0.34, 0.38), 0.3, 0.3), 0.04); Pieces.tole(o, Vector3(0, 4.25, 0.24), Vector2(l * 0.86, 0.05), 0.05, Pieces.lueur(Color(0.65, 0.86, 1.0), 1.8), 0.01)
	verre = Pieces.cuve(Pieces.neuf(self, Vector3(0, 0, 0.2), 0.0, 0.74))
	var ecran := Pieces.neuf(self, Vector3(0, 5.75, -r + 0.6)); Pieces.tole(ecran, Vector3.ZERO, Vector2(7.4, 1.5), 0.24, Pieces.acier(), 0.20); Pieces.tole(ecran, Vector3(0, 0, 0.12), Vector2(7.0, 1.16), 0.04, Pieces.lueur(Color(0.20, 0.05, 0.03), 0.6), 0.14)
	cadran = Label3D.new(); cadran.font = titres; cadran.font_size = 96; cadran.pixel_size = 0.0042; cadran.modulate = Color(1.0, 0.52, 0.32) * 1.5; cadran.outline_size = 0; cadran.position = Vector3(0, 0.02, 0.17); cadran.shaded = false; ecran.add_child(cadran)
	lieux = {sas = Pieces.neuf(self, Vector3(5.6, 0, -2.6), -0.85), arbre = Pieces.neuf(self, Vector3(0, 0, 0.2)), economat = Pieces.neuf(self, Vector3(-2.7, 0, -5.9), 0.25, 0.84), aine = Pieces.neuf(self, Vector3(2.5, 0, -5.9), -0.2, 0.86), salles = Pieces.neuf(self, Vector3(4.6, 0, 2.9), -0.75, 0.95), endormis = Pieces.neuf(self, Vector3(-5.9, 0, -1.6), 1.0)}
	porte = Pieces.sas(lieux.sas, 1.45); yeux = Pieces.automate(lieux.economat); Pieces.aine(lieux.aine); Pieces.table(lieux.salles); for k in 4: var c := Pieces.neuf(lieux.endormis, Vector3((k - 1.5) * 1.35, 0, -0.45 * absf(k - 1.5))); Pieces.endormi(c, k)
	for id: String in LIEUX: var i := id; var h: float = {arbre = 2.2, sas = 1.8, economat = 1.5, aine = 1.9, salles = 0.8, endormis = 1.4}[i]; cible(i, func() -> Vector3: return rond_de(lieux[i].position + Vector3(0, h, 0), 1.5 if i != "salles" else 1.0), func() -> void: _va(i))
	vise = "sas" if vise == "" else vise; var so := DirectionalLight3D.new(); so.rotation = Vector3(deg_to_rad(-55), deg_to_rad(-30), 0); so.light_color = Color(0.75, 0.86, 1.0); so.light_energy = 1.5; so.shadow_enabled = true; so.directional_shadow_max_distance = 40.0; so.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; add_child(so)
	lampe(Vector3(0, 2.4, 2.8), Color(0.25, 0.7, 1.0), 2.4, 9.0); lampe(Vector3(-2.2, 2.6, -3.6), Color(1.0, 0.68, 0.32), 2.2, 6.0); lampe(Vector3(2.2, 2.6, -3.6), Color(0.65, 0.45, 1.0), 2.2, 6.0); lampe(Vector3(4.2, 2.4, -1.4), Color(0.35, 1.0, 0.7), 1.8, 5.5); lampe(Vector3(-4.6, 2.2, 0.0), Color(0.5, 0.85, 1.0), 1.5, 6.0); lampe(Vector3(3.6, 2.6, 4.0), Color(0.5, 0.8, 1.0), 1.4, 5.0)
func met_en_page() -> void: bas = Rect2(80, taille.y - 262, taille.x - 160, 142); pupitre.cadre(bas, Color(0.10, 0.35, 0.50), 18.0, 22.0, 1.0); pupitre.touche("agir", Rect2(bas.end.x - 400, bas.position.y + 28, 374, 86), VERT)
func _va(i: String) -> void:
	if i == "endormis": son.emit("refus"); return
	if i == "sas": part = 0.001; son.emit("tisse")
	else: ordre.emit(i, null)
func retour() -> void: ordre.emit("accueil", null)
func special() -> void: ordre.emit("arbre", null)
static func dit_reste(s: float) -> String:
	if s <= 0.0: return "00 : 00 : 00 : 00"
	var n := int(s); var j := n / 86400; var mois := j / 30; return ("%d MOIS  " % mois if mois > 0 else "") + "%02d J  %02d:%02d:%02d" % [j % 30, n / 3600 % 24, n / 60 % 60, n % 60]
func vit(dt: float) -> void:
	reste = maxf(0.0, reste - dt); cadran.text = dit_reste(reste); cadran.modulate = Color(1.0, 0.52, 0.32) * (1.5 if etape < 4 else 0.25)
	var c: Vector3 = lieux[vise].position if lieux.has(vise) else Vector3.ZERO; var o := Vector3(regard_doux.x * 0.5, 6.6 - regard_doux.y * 0.3, 13.6); var but := Vector3(0, 1.75, -1.6) + c * 0.07
	if part > 0.0: part = minf(1.0, part + dt / 1.2); var k := part * part * (3.0 - 2.0 * part); var p: Vector3 = lieux.sas.position + Vector3(0, 1.7, 0); o = o.lerp(p + lieux.sas.basis.z * 1.2, k); but = but.lerp(p, k); env.tonemap_exposure = 1.15 * (1.0 - smoothstep(0.75, 1.0, part)); if part >= 1.0: part = 0.0; ordre.emit("station", null)
	cam.position = o; cam.look_at(global_position + but, Vector3.UP)
	for l: MeshInstance3D in porte.lames: l.position.x = lerpf(l.position.x, 0.95 if part > 0.0 else 0.12 if vise == "sas" else 0.0, 1.0 - exp(-dt * 5.0))
	var cl := 0.08 if fmod(temps, 4.3) < 0.12 else 1.0; for y: MeshInstance3D in yeux.yeux: y.scale.y = lerpf(y.scale.y, cl, 0.5); y.position.x = signf(y.position.x) * 0.28 + 0.06 * sin(temps * 0.5)
func ecrit(e: Encre) -> void:
	if part > 0.0: return
	e.haut(); e.titre("LE HUB", Vector2(60, 74), 40); e.mot("Fuite nº %d · %d fin%s" % [run.graine % 1000, mem.fins.size(), "s" if mem.fins.size() > 1 else ""] if run.en_cours() else "La cuve est pleine", Vector2(62, 110), 22, PALE); e.draw_texture_rect(Memoires.dessin("memoire"), Rect2(taille.x - 62 - 34 - 20 - gras.get_string_size(str(mem.memoire), HORIZONTAL_ALIGNMENT_LEFT, -1, 28).x, 47, 34, 34), false, VIOLET); e.mot(str(mem.memoire), Vector2(taille.x - 62, 74), 28, CLAIR, gras, -1)
	for i: String in LIEUX: var h: float = {arbre = 3.75, sas = 3.75, economat = 3.4, aine = 3.95, salles = 1.75, endormis = 3.0}[i]; var p := ecran_de(lieux[i].position + Vector3(0, h, 0)); var on := vise == i; var l := gras.get_string_size(LIEUX[i][0], HORIZONTAL_ALIGNMENT_LEFT, -1, 23).x + 34; e.draw_style_box(Ui.boite(Color(0.01, 0.02, 0.03, 0.85 if on else 0.6), VERT if on else Color(PALE, 0.35), 2 if on else 1, 6, 0), Rect2(p.x - l * 0.5, p.y - 27, l, 38)); e.mot(LIEUX[i][0], p, 23, CLAIR if on else PALE, gras, 1)
	var q: Array = LIEUX.get(vise, LIEUX.sas); e.titre(q[1], Vector2(bas.position.x + 32, bas.position.y + 50), 28); e.bloc("Vous étiez au module %s. La descente reprend où vous l’avez laissée." % run.ici().nom.capitalize() if vise == "sas" and run.en_cours() else q[2], Vector2(bas.position.x + 32, bas.position.y + 90), bas.size.x - 480, 23, PALE)
	e.titre({"sas": "REPRENDRE" if run.en_cours() else "PARTIR", "endormis": "ILS DORMENT"}.get(vise, "S’APPROCHER"), Vector2(bas.end.x - 213, bas.position.y + 79), 23, VERT if vise != "endormis" else PALE, 1, 330)
	e.aide([["✛", "↑↓←→", "se tourner"], ["A", "ENTRÉE", "choisir"], ["Y", "Y", "les mémoires"], ["B", "ÉCHAP", "menu"]], taille.y - 38.0)
