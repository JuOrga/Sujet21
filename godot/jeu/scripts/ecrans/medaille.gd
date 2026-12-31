class_name Medaille extends RefCounted
## Une monture usinée et sa lentille : le nœud d'un chemin, l'étiquette d'un article.
var noeud := Node3D.new(); var mat := ShaderMaterial.new(); var e := {su = 0.0, pret = 0.0, vise = 0.0}
static func fait(parent: Node3D, icone: String, teinte: Color, r: float, forme := "rond") -> Medaille:
	var m := Medaille.new(); parent.add_child(m.noeud); var c := func(q: float) -> PackedVector2Array: return Moule.polygone(q * 1.06, 6, PI / 6) if forme == "hexagone" else Moule.polygone(q * 1.05, 8, PI / 8, 0.1) if forme == "octogone" else Moule.lobes(q * 1.08, 12, 0.10) if forme == "lobes" else Moule.rond(q, 40)
	var metal := Pupitre.metal("noeud", Color(0.20, 0.225, 0.26), 0.28, 0.6); metal.set_shader_parameter("echelle", 1.0)
	Moule.pose(m.noeud, Moule.tire(c.call(r), PackedVector2Array([Vector2(-r * 0.09, -r), Vector2(-r * 0.09, -r * 0.3), Vector2(0, -r * 0.15), Vector2(0, r * 0.05), Vector2(r * 0.07, r * 0.16), Vector2(r * 0.17, r * 0.16), Vector2(r * 0.22, 0.0)]), false), metal)
	m.mat.shader = load("res://shaders/ecrans/email.gdshader"); m.mat.set_shader_parameter("dessin", Memoires.dessin(icone)); m.mat.set_shader_parameter("teinte", teinte); m.mat.set_shader_parameter("rayon", r * 0.8); Moule.pose(m.noeud, Moule.tire(c.call(r * 0.8), PackedVector2Array([Vector2(0, -r * 0.06), Vector2(0, r * 0.015), Vector2(r * 0.05, r * 0.06)])), m.mat, false); return m
func maj(su: float, pret: float, vise: float, dt: float) -> void:
	var k := 1.0 - exp(-dt * 9.0); e.su = lerpf(e.su, su, k); e.pret = lerpf(e.pret, pret, k); e.vise = lerpf(e.vise, vise, k); for q in e: mat.set_shader_parameter(q, e[q])
