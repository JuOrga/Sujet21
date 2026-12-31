class_name Regard extends Camera3D
## LES CAMÉRAS. Cinq points de vue tout prêts, et par-dessus une prise libre :
## tourner, pencher, reculer, glisser de côté. Le corps reste la cible : dès
## que le joueur repousse, le glissement se résorbe et l'œil revient à lui.

## penche : degrés depuis la verticale ; suit : l'œil passe derrière la course
const VUES := [
	{nom = "DESSUS", penche = 20.0, champ = 1.0, suit = false},
	{nom = "ZÉNITH", penche = 0.0, champ = 1.15, suit = false},
	{nom = "INCLINÉE", penche = 42.0, champ = 0.95, suit = false},
	{nom = "POURSUITE", penche = 60.0, champ = 0.80, suit = true},
	{nom = "RASANTE", penche = 76.0, champ = 0.62, suit = false},
]
var cible := Vector2.ZERO; var centre := Vector2.ZERO
var champ := 900.0 ## hauteur du monde montrée, en unités
var champ_but := 900.0; var secousse := 0.0; var bornes := Rect2()
var plan := Salle.MILIEU ## la hauteur du corps : c'est là que tombent la main et l'œil
var rang := 0; var libre := false ## vrai dès que la main a pris la caméra
var lacet := 0.0; var penche := deg_to_rad(20.0); var lacet_but := 0.0; var penche_but := deg_to_rad(20.0); var ecart := Vector2.ZERO; var repos := 0.0

func _ready() -> void: fov = 34.0; near = 0.3; far = 600.0
func cadre(b: Rect2) -> void: bornes = b
func saute(c: Vector2, h: float) -> void: centre = c; cible = c; champ = h; champ_but = h; ecart = Vector2.ZERO; _place()

func choisit(k: int) -> void: rang = posmod(k, VUES.size()); recentre()
func recentre() -> void: libre = false; ecart = Vector2.ZERO; penche_but = deg_to_rad(VUES[rang].penche); lacet_but = lacet + wrapf(-lacet, -PI, PI) if not VUES[rang].suit else lacet_but
func nom() -> String: return "LIBRE" if libre else str(VUES[rang].nom)
## d : radians, lacet puis penché
func tourne(d: Vector2) -> void: lacet_but += d.x; penche_but = clampf(penche_but + d.y, 0.0, deg_to_rad(82.0)); lacet = lerp_angle(lacet, lacet_but, 0.5); penche = lerpf(penche, penche_but, 0.5); libre = true; repos = 2.5
## d : part de la hauteur de l'écran
func glisse(d: Vector2) -> void: ecart = (ecart + d.rotated(lacet) * champ).limit_length(2200.0); libre = true; repos = 1.0

func maj(dt: float, vit := Vector2.ZERO, pousse := false) -> void:
	repos = maxf(0.0, repos - dt)
	if pousse and repos == 0.0: ecart = ecart.lerp(Vector2.ZERO, 1.0 - exp(-dt * 2.0))
	if VUES[rang].suit and not libre and vit.length() > 45.0: lacet_but += wrapf(atan2(-vit.x, vit.y) - lacet_but, -PI, PI) * (1.0 - exp(-dt * minf(1.4, vit.length() * 0.006)))
	var a := 1.0 - exp(-dt * 7.0); lacet = lerpf(lacet, lacet_but, a); penche = lerpf(penche, penche_but, a)
	var k := 1.0 - exp(-dt * 2.6); champ = lerpf(champ, champ_but * float(VUES[rang].champ), 1.0 - exp(-dt * 2.2)); var l := champ * get_viewport().get_visible_rect().size.aspect()
	# vue de haut, l'image déborde un peu de la salle, jamais plus : le dehors est
	# un cadre. Penchée ou tournée, elle suit simplement le corps
	var c := cible; var b := bornes.grow(150.0)
	if penche < 0.5 and absf(wrapf(lacet, -PI, PI)) < 0.2 and ecart.length() < 10.0:
		c.x = clampf(c.x, b.position.x + l * 0.5, b.end.x - l * 0.5) if l < b.size.x else b.get_center().x; c.y = clampf(c.y, b.position.y + champ * 0.5, b.end.y - champ * 0.5) if champ < b.size.y else b.get_center().y
	else: c += ecart
	centre = centre.lerp(c, k if ecart.length() < 10.0 else a); secousse = move_toward(secousse, 0.0, dt * 1.6); _place()

func _place() -> void:
	var d := champ * 0.01 * 0.5 / tan(deg_to_rad(fov * 0.5)); var t := Time.get_ticks_msec() * 0.001; var s := secousse * secousse * 0.12
	var o := Salle.m3(centre.x, centre.y, plan) + Vector3(sin(t * 47.0), 0, cos(t * 53.0)) * s
	# le haut de l'image se calcule : au zénith, « le haut du monde » ne veut plus rien dire
	var z := Vector3(sin(lacet) * sin(penche), cos(penche), cos(lacet) * sin(penche)); var x := Vector3(cos(lacet), 0, -sin(lacet))
	transform = Transform3D(Basis(x, z.cross(x), z), o + z * d)
	RenderingServer.global_shader_parameter_set("oeil", position)
## Ce que le corps doit garder de visible ; vu d'en haut, rien ne le cache.
func perce(corps: Vector2, r: float) -> void: RenderingServer.global_shader_parameter_set("trouee", Vector4(corps.x * 0.01, plan, -corps.y * 0.01, r * 0.01 if penche > 0.45 else 0.0))

## Une direction de l'écran (x à droite, y vers le haut) dans le plan du jeu.
func oriente(d: Vector2) -> Vector2: return d.rotated(lacet)
## Le point du plan du jeu sous un pixel ; au-dessus de l'horizon, très loin devant.
func pointe(p: Vector2, h := plan) -> Vector2:
	var a := project_ray_origin(p); var d := project_ray_normal(p); d.y = minf(d.y, -0.04); var q := a + d * ((h - a.y) / d.y); return Vector2(q.x, -q.z) * 100.0
## La part de la salle qu'on voit, en unités ; penchée, elle s'arrête au lointain.
func vue() -> Rect2:
	var t := get_viewport().get_visible_rect().size; var r := Rect2(pointe(Vector2.ZERO, 0.0), Vector2.ZERO)
	for h in [0.0, 2.2]: for p in [Vector2.ZERO, Vector2(t.x, 0), Vector2(0, t.y), t]: r = r.expand(pointe(p, h))
	var m := maxf(champ, 700.0) * 1.5; r = r.intersection(Rect2(centre - Vector2(m, m), Vector2(m, m) * 2.0)); return r.grow(20.0)
