class_name Pupitre extends Node3D
## LE PUPITRE : les cadres et les touches, de vraies pièces fixées devant
## l'œil. On les place en PIXELS, comme une page ; elles prennent la lumière
## du lieu, s'enfoncent quand on appuie, et leur texte vient de l'encre.

const RECUL := 1.0
var touches := {}; var t := Vector2.ZERO
static var c := {}

static func metal(cle: String, teinte: Color, rug := 0.34, usure := 0.5, lueur := Color.BLACK) -> ShaderMaterial:
	if c.has(cle): return c[cle]
	var m := ShaderMaterial.new(); m.shader = load("res://shaders/ecrans/piece.gdshader"); for k in [["teinte", teinte], ["rugueux", rug], ["usure", usure], ["echelle", 0.0022], ["lueur", lueur]]: m.set_shader_parameter(k[0], k[1])
	c[cle] = m; return m
static func dalle(taille: Vector2, lueur: Color, force := 0.25, op := 0.93) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://shaders/ecrans/ecran.gdshader"); for k in [["taille", taille], ["lueur", lueur], ["force", force], ["opacite", op]]: m.set_shader_parameter(k[0], k[1])
	return m

func cale(cam: Camera3D, taille: Vector2) -> void: t = taille; position = Vector3(0, 0, -RECUL); scale = Vector3.ONE * (2.0 * RECUL * tan(deg_to_rad(cam.fov * 0.5)) / taille.y)
func vide() -> void:
	touches.clear(); for x in get_children(): remove_child(x); x.queue_free()
func ou(p: Vector2, z := 0.0) -> Vector3: return Vector3(p.x - t.x * 0.5, t.y * 0.5 - p.y, z)

func vis(o: Node3D, taille: Vector2, r := 5.0, retrait := 17.0) -> void: ## quatre vis, chacune arrêtée où elle a bien voulu
	var m := Moule.tire(Moule.rond(r, 14), PackedVector2Array([Vector2(0, 0), Vector2(0, 2), Vector2(1.4, 3.2)])); var f := Moule.tire(Moule.rect(Vector2(r * 1.5, 1.6), 0.4, 1), PackedVector2Array([Vector2(0, 3.0), Vector2(0, 3.4)])); var h := taille * 0.5 - Vector2.ONE * retrait
	for q in [Vector2(h.x, h.y), Vector2(-h.x, h.y), Vector2(h.x, -h.y), Vector2(-h.x, -h.y)]: var a := Moule.pose(o, m, metal("vis", Color(0.32, 0.36, 0.40), 0.25, 0.2), false); a.position = Vector3(q.x, q.y, 9); var b := Moule.pose(a, f, metal("fente", Color(0.01, 0.012, 0.015), 0.8, 0.0), false); b.rotation.z = q.x * 1.7 + q.y

## Un cadre usiné autour d'une dalle de verre sombre.
func cadre(r: Rect2, lueur := Color(0.10, 0.35, 0.50), bord := 20.0, coupe := 26.0, op := 0.93) -> Node3D:
	var o := Node3D.new(); o.position = ou(r.get_center()); add_child(o); var e := r.size + Vector2.ONE * bord * 2.0; var ext := Moule.pan(e, coupe)
	Moule.pose(o, Moule.tire(ext, PackedVector2Array([Vector2(0, -26), Vector2(0, 4), Vector2(4, 9), Vector2(bord - 6, 9), Vector2(bord, 3), Vector2(bord, -6)]), false), metal("cadre", Color(0.095, 0.11, 0.13), 0.40, 0.16), false)
	Moule.pose(o, Moule.tire(Moule.pan(r.size, maxf(4.0, coupe - bord * 0.6)), PackedVector2Array([Vector2(-1, -5), Vector2(0, -4.9)])), dalle(r.size, lueur, 0.25, op), false); vis(o, e, 5.0, bord * 0.5 + 6.0); return o

## Une touche : un corps, un liseré qui s'allume, une course.
func touche(id: String, r: Rect2, lueur := Color(0.35, 0.8, 1.0), coupe := 12.0) -> Node3D:
	var o := Node3D.new(); o.position = ou(r.get_center()); add_child(o); var s := r.size
	Moule.pose(o, Moule.tire(Moule.pan(s + Vector2(10, 10), coupe + 3), PackedVector2Array([Vector2(0, -12), Vector2(0, 0), Vector2(2, 2), Vector2(5, 2), Vector2(5, -10)])), metal("logement", Color(0.03, 0.036, 0.045), 0.55, 0.3), false)
	var b := Node3D.new(); o.add_child(b); Moule.pose(b, Moule.tire(Moule.pan(s, coupe), PackedVector2Array([Vector2(0, -8), Vector2(0, 7), Vector2(5, 12), Vector2(9, 12)])), metal("touche", Color(0.085, 0.105, 0.13), 0.42, 0.35), false)
	var m := ShaderMaterial.new(); m.shader = metal("touche", Color.BLACK).shader; for k in [["teinte", lueur * 0.12], ["lueur", lueur], ["metal", 0.0], ["usure", 0.0], ["echelle", 0.0022]]: m.set_shader_parameter(k[0], k[1])
	var l := Moule.pose(b, Moule.tire(Moule.pan(s, coupe), PackedVector2Array([Vector2(9, 11.5), Vector2(9, 12.6), Vector2(12, 12.6), Vector2(12, 11.5)]), false), m, false)
	touches[id] = {noeud = b, lisere = l, r = r, k = 0.0, actif = true}; return o

func maj(p: Plateau, dt: float) -> void:
	for id: String in touches:
		var q: Dictionary = touches[id]; var on := p.vise == id; q.k = lerpf(q.k, 1.0 if on else 0.0, 1.0 - exp(-dt * 12.0)); var bas := on and (p.tenu == id or (p.clic and p.dessus(p.souris) == id))
		q.noeud.position.z = lerpf(q.noeud.position.z, -9.0 if bas else 5.0 * q.k, 1.0 - exp(-dt * 24.0)); q.lisere.set_instance_shader_parameter("allume", (0.10 + 1.5 * q.k) if q.actif else 0.02 + 0.3 * q.k)
