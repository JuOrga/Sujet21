class_name DecorArbre extends Node3D
## CE QUE LES TROIS ARBRES PARTAGENT : la place des nœuds, les frontières du
## diagramme, les médaillons et les conduites. Chaque décor redéfinit ce qui
## lui est propre. Le plateau du site (1200 × 1000) devient 12 × 10 mètres.

const TRIPLE := Vector2(455, 600)
const FRONTIERES := {
	fusion = [Vector2(455, 600), Vector2(437, 440), Vector2(408, 250), Vector2(380, 40), Vector2(372, -40)],
	vapo = [Vector2(455, 600), Vector2(640, 562), Vector2(820, 455), Vector2(965, 300)],
	subli = [Vector2(455, 600), Vector2(372, 700), Vector2(250, 800), Vector2(40, 892), Vector2(-40, 922)],
}
var a: Arbre; var mats := {}; var tubes := {}; var corps := {}; var lampes := {}
var normale := Vector3.UP ## ce qui sort du plateau, vers l'œil
var titre := ""; var dit := ""
static var carte: ImageTexture

func monte(arbre: Arbre) -> void: a = arbre; batit()
func batit() -> void: pass
func vit(_dt: float) -> void: pass
func place(n: Dictionary) -> Vector3: return Vector3((n.x - 600.0) * 0.01, 0.0, (n.y - 500.0) * 0.01)
func rayon(n: Dictionary) -> float: return float(n.r) * 0.0128
func couleur(n: Dictionary) -> Color: return {"liquide": Color(0.22, 0.66, 1.0), "glace": Color(0.62, 0.88, 1.0), "vapeur": Color(1.0, 0.70, 0.36), "frontiere": Color(0.62, 0.44, 1.0), "sommet": Color(0.86, 0.50, 1.0)}[n.territoire]
func v3(p: Vector2, y := 0.0) -> Vector3: return Vector3((p.x - 600.0) * 0.01, y, (p.y - 500.0) * 0.01)

static func courbe(p: Array, pas := 12) -> PackedVector2Array: ## Catmull-Rom, comme traceFrontiere
	var o := PackedVector2Array(); var q := [p[0]] + p + [p[-1]]
	for i in range(1, q.size() - 2):
		for k in pas: o.append((q[i] as Vector2).cubic_interpolate(q[i + 1], q[i - 1], q[i + 2], float(k) / pas))
	o.append(p[-1]); return o

static func territoires() -> Dictionary:
	var f := courbe(FRONTIERES.fusion); var v := courbe(FRONTIERES.vapo + [Vector2(1100, 215), Vector2(1240, 170)]); var s := courbe(FRONTIERES.subli); var fr := f.duplicate(); fr.reverse()
	return {glace = PackedVector2Array([Vector2(-40, -40)]) + fr + s, liquide = f + PackedVector2Array([Vector2(1240, -40)]) + _envers(v)}
static func _envers(p: PackedVector2Array) -> PackedVector2Array: var q := p.duplicate(); q.reverse(); return q
## Trois couches (glace, eau, vapeur), 0,5 sur la frontière, le dégradé sur 90 unités de part et d'autre.
static func la_carte() -> ImageTexture:
	if carte: return carte
	var t := territoires(); var lignes := [courbe(FRONTIERES.fusion, 5), courbe(FRONTIERES.vapo + [Vector2(1100, 215), Vector2(1240, 170)], 5), courbe(FRONTIERES.subli, 5)]; var w := 126; var h := 106; var im := Image.create(w, h, false, Image.FORMAT_RGB8)
	for y in h:
		for x in w:
			var p := Vector2((x + 0.5) * 10.0 - 30.0, (y + 0.5) * 10.0 - 30.0); var d := 1e9
			for l: PackedVector2Array in lignes: for k in l.size() - 1: d = minf(d, p.distance_squared_to(Geometry2D.get_closest_point_to_segment(p, l[k], l[k + 1])))
			var dedans := clampf(0.5 + sqrt(d) / 180.0, 0.5, 1.0); var c := [1.0 - dedans, 1.0 - dedans, 1.0 - dedans]; c[0 if Geometry2D.is_point_in_polygon(p, t.glace) else 1 if Geometry2D.is_point_in_polygon(p, t.liquide) else 2] = dedans; im.set_pixel(x, y, Color(c[0], c[1], c[2]))
	carte = ImageTexture.create_from_image(im); return carte

func nuance(nom: String, p := {}) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://shaders/ecrans/%s.gdshader" % nom); for k in p: m.set_shader_parameter(k, p[k])
	return m

# ---- le médaillon : une monture usinée, une lentille d'émail ------------------------
func contour(n: Dictionary, r: float) -> PackedVector2Array:
	match str(n.territoire):
		"liquide": return Moule.rond(r, 40)
		"glace": return Moule.polygone(r * 1.06, 6, PI / 6)
		"vapeur": return Moule.lobes(r * 1.06, 9, 0.13)
		"frontiere": return Moule.polygone(r * 1.05, 8, PI / 8, 0.10)
	return Moule.lobes(r * 1.10, 16, 0.09, true, 160)
func medaillon(n: Dictionary) -> Node3D:
	var o := Node3D.new(); var r := rayon(n); var c := contour(n, r); add_child(o)
	Moule.pose(o, Moule.tire(c, PackedVector2Array([Vector2(-0.03, -0.34), Vector2(-0.03, -0.10), Vector2(0, -0.05), Vector2(0, 0.02), Vector2(r * 0.07, 0.055), Vector2(r * 0.17, 0.055), Vector2(r * 0.22, 0.0)]), false), a.metal_noeud)
	var m := nuance("email", {dessin = Memoires.dessin(n.icone), teinte = couleur(n), rayon = r * 0.80}); Moule.pose(o, Moule.tire(contour(n, r * 0.80), PackedVector2Array([Vector2(0, -0.02), Vector2(0, 0.005), Vector2(r * 0.05, 0.02)])), m, false); mats[n.id] = m; corps[n.id] = o
	return o
func conduite(de: Dictionary, vers: Dictionary) -> MeshInstance3D:
	var p := place(de); var q := place(vers); var d := (q - p); var u := d.normalized(); var cote := u.cross(normale).normalized() * minf(0.16, d.length() * 0.07); p += u * rayon(de) * 0.92; q -= u * rayon(vers) * 0.92
	var pts := PackedVector3Array(); for k in 21: var t := k / 20.0; pts.append(p.lerp(q, t) + cote * 4.0 * t * (1.0 - t) + normale * arche(t, d.length()))
	return tuyau(vers.id + "<" + de.id, pts, 0.052, couleur(vers))
func arche(_t: float, _l: float) -> float: return 0.0
func tuyau(cle: String, pts: PackedVector3Array, r: float, col: Color) -> MeshInstance3D: var m := nuance("conduit", {teinte = col}); tubes[cle] = {mat = m, plein = 0.0}; return Moule.pose(self, Moule.tube(pts, r, 12, normale), m)

# ---- l'état des lieux ------------------------------------------------------------------
func montre(dt: float) -> void: ## chaque image : les matières glissent vers ce que dit la mémoire
	var k := 1.0 - exp(-dt * 6.0)
	for n: Dictionary in Memoires.noeuds():
		var s: String = a.statuts[n.id].suite; var c: Dictionary = a.vue[n.id]
		c.su = lerpf(c.su, 1.0 if s == "su" else 0.0, k); c.pret = lerpf(c.pret, 1.0 if s == "pret" else 0.0, k); c.vise = lerpf(c.vise, 1.0 if a.vise == n.id else 0.0, 1.0 - exp(-dt * 12.0)); c.plein = a.jauge if a.vise == n.id else 0.0; habille(n, c)
	for cle: String in tubes: var t: Dictionary = tubes[cle]; var de := cle.get_slice("<", 1); var vers := cle.get_slice("<", 0); var b := voie(vers, de); t.plein = move_toward(t.plein, b, dt * 1.6); t.mat.set_shader_parameter("plein", t.plein); t.mat.set_shader_parameter("ouvert", 1.0 if a.statuts.has(vers) and a.statuts[vers].suite in ["pret", "cher"] and a.mem.sait(de) else 0.0)
func voie(vers: String, _de: String) -> float: return 1.0 if a.mem.sait(vers) else 0.0
func habille(n: Dictionary, c: Dictionary) -> void:
	for q in ["su", "pret", "vise", "plein"]: mats[n.id].set_shader_parameter(q, c[q])
	mats[n.id].set_shader_parameter("voile", 1.0 if a.statuts[n.id].suite == "voile" else 0.0)
