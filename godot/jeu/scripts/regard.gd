class_name Regard extends Camera3D
## LA CAMÉRA, au-dessus de la salle, à peine inclinée : assez pour que les
## parois montrent leur face, pas assez pour qu'elles cachent le corps.

const PENCHE := deg_to_rad(12.0)
var cible := Vector2.ZERO; var centre := Vector2.ZERO
var champ := 900.0 ## hauteur du monde montrée, en unités
var champ_but := 900.0; var secousse := 0.0; var bornes := Rect2(); var vit := Vector2.ZERO
var plan := 0.44 ## la hauteur du corps : c'est là que tombent la main et l'œil

func _ready() -> void: fov = 34.0; near = 0.5; far = 600.0
func cadre(b: Rect2) -> void: bornes = b
func saute(c: Vector2, h: float) -> void: centre = c; cible = c; champ = h; champ_but = h; _place(0.0)
func maj(dt: float) -> void:
	var k := 1.0 - exp(-dt * 2.6); champ = lerpf(champ, champ_but, 1.0 - exp(-dt * 2.2)); var l := champ * get_viewport().get_visible_rect().size.aspect()
	# la vue déborde un peu de la salle, jamais plus : le dehors est un cadre
	var c := cible; var m := 150.0; var b := bornes.grow(m)
	c.x = clampf(c.x, b.position.x + l * 0.5, b.end.x - l * 0.5) if l < b.size.x else b.get_center().x; c.y = clampf(c.y, b.position.y + champ * 0.5, b.end.y - champ * 0.5) if champ < b.size.y else b.get_center().y
	centre = centre.lerp(c, k); secousse = move_toward(secousse, 0.0, dt * 1.6); _place(dt)
func _place(_dt: float) -> void:
	var d := champ * 0.01 * 0.5 / tan(deg_to_rad(fov * 0.5)); var t := Time.get_ticks_msec() * 0.001; var s := secousse * secousse * 0.12
	var o := Salle.m3(centre.x, centre.y, plan) + Vector3(sin(t * 47.0), 0, cos(t * 53.0)) * s
	position = o + Vector3(0, cos(PENCHE), sin(PENCHE)) * d; look_at(o, Vector3(0, 0, -1) if PENCHE < 0.01 else Vector3.UP)
## Le point du plan du jeu sous un pixel.
func pointe(p: Vector2, h := plan) -> Vector2:
	var a := project_ray_origin(p); var d := project_ray_normal(p); var q := a + d * ((h - a.y) / d.y); return Vector2(q.x, -q.z) * 100.0
func vue() -> Rect2:
	var t := get_viewport().get_visible_rect().size; var r := Rect2(pointe(Vector2.ZERO, 0.0), Vector2.ZERO)
	for p in [Vector2(t.x, 0), Vector2(0, t.y), t]: r = r.expand(pointe(p, 0.0))
	for p in [Vector2.ZERO, Vector2(t.x, 0), Vector2(0, t.y), t]: r = r.expand(pointe(p, 1.0))
	return r.grow(20.0)
