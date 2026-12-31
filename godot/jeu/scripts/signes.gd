class_name Signes extends Node3D
## LES SIGNES DES GESTES : ce que les particules ne montrent pas d'elles-mêmes.
## La part laissée, l'accroche du grappin, le miroir tenu, l'air
## laissé en place, les cales de glace, et les éclaboussures d'un choc.

var s: Sujet21; var salle: Salle
var part: MeshInstance3D; var lampe := OmniLight3D.new(); var croc: MeshInstance3D; var miroir: MeshInstance3D
var airs: Array[MeshInstance3D] = []; var cales: MeshInstance3D; var n_cales := -1; var gerbe: GPUParticles3D; var givre: GPUParticles3D

func prepare(sujet: Sujet21, ou: Salle) -> void:
	s = sujet; salle = ou; n_cales = -1; if cales: cales.queue_free(); cales = null
	if part: return
	part = _anneau(0.42, 0.018, Matieres.lueur("part", Color(0.35, 0.9, 1.0), 1.6, 0.6, 2.2)); croc = _anneau(0.13, 0.03, Matieres.lueur("croc", Color(0.5, 1.0, 0.9), 2.2))
	lampe.light_color = Color(0.35, 0.85, 1.0); lampe.omni_range = 2.4; add_child(lampe)
	var f := Forge.new(); f.leve = false; f.pave(Transform3D(Basis(), Vector3(0, 0.10, 0)), Vector3(0.07, 0.95, 1.0), 0.02); miroir = f.pose(self, Matieres.shader("miroir", "metal", {"teinte": Color(0.86, 0.90, 0.93), "rugueux": 0.10, "usure": 0.0, "metal": 1.0, "t_n": Matieres.tex("givre_n")}), false)
	gerbe = _gerbe(Color(0.45, 0.80, 1.0), 0.030); givre = _gerbe(Color(0.85, 0.96, 1.0), 0.045)

func _anneau(r: float, ep: float, m: Material) -> MeshInstance3D:
	var t := TorusMesh.new(); t.inner_radius = r - ep; t.outer_radius = r + ep; t.rings = 64; t.ring_segments = 10; var x := MeshInstance3D.new(); x.mesh = t; x.material_override = m; x.visible = false; add_child(x); return x
func _gerbe(col: Color, t: float) -> GPUParticles3D:
	var p := GPUParticles3D.new(); p.amount = 48; p.lifetime = 0.7; p.one_shot = true; p.explosiveness = 0.95; p.emitting = false; var m := ParticleProcessMaterial.new(); m.spread = 65.0; m.direction = Vector3(0, 1, 0); m.initial_velocity_min = 0.8; m.initial_velocity_max = 3.2; m.gravity = Vector3.ZERO; m.damping_min = 1.5; m.damping_max = 4.0; m.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_SPHERE; m.emission_sphere_radius = 0.2; m.scale_min = 0.4; m.scale_max = 1.3
	var c := Curve.new(); c.add_point(Vector2(0, 1)); c.add_point(Vector2(1, 0)); var ct := CurveTexture.new(); ct.curve = c; m.scale_curve = ct; p.process_material = m; var q := SphereMesh.new(); q.radius = t; q.height = t * 2.0; q.radial_segments = 8; q.rings = 4; q.material = Matieres.metal("goutte%d" % int(t * 1000), col, 0.08, 0.0, 0.1); p.draw_pass_1 = q; p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(p); return p

func maj(e: Dictionary, neuf: bool, dt: float) -> void:
	var t := Time.get_ticks_msec() * 0.001; var ici := Salle.m3(e.x, e.y, Salle.MILIEU)
	part.visible = e.has("part"); lampe.visible = part.visible
	if part.visible: var p: Dictionary = e.part; var r: float = maxf(0.3, p.rayon * 0.0125) * (1.0 + 0.05 * sin(t * 3.0)) * (0.8 if p.rappel else 1.0); part.position = Salle.m3(p.x, p.y, 0.1); part.scale = Vector3(r / 0.42, 1, r / 0.42); lampe.position = Salle.m3(p.x, p.y, 1.1); lampe.light_energy = 0.8
	croc.visible = e.has("bras") and e.bras.accroche; if croc.visible: croc.position = Salle.m3(e.bras.ax, e.bras.ay, Salle.MILIEU); croc.rotation.y = t * 2.0
	miroir.visible = e.has("miroir"); if miroir.visible: var r: float = maxf(0.3, e.rayon * 0.01); miroir.transform = Transform3D(Basis(Vector3.UP, atan2(e.miroir.dy, e.miroir.dx)).scaled_local(Vector3(1, 1, r * 1.7)), Salle.m3(e.x, e.y, 0.5))
	var l: Array = e.get("courants", [])
	while airs.size() < l.size(): var x := MeshInstance3D.new(); x.mesh = PlaneMesh.new(); x.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; x.material_override = Matieres.nappe(Color(1.0, 0.86, 0.70), 1, Vector2.ONE, 0.7, 1.6); add_child(x); airs.append(x)
	for k in airs.size():
		airs[k].visible = k < l.size(); if not airs[k].visible: continue
		var c: Dictionary = l[k]; var d := Vector2(c.dx, c.dy); var m: Vector2 = Vector2(c.x, c.y) + d * float(c.long) * 0.5; airs[k].position = Salle.m3(m.x, m.y, Salle.MILIEU + 0.18); airs[k].rotation.y = d.angle(); (airs[k].mesh as PlaneMesh).size = Vector2(c.long, c.large * 2.0) * 0.01; airs[k].material_override.set_shader_parameter("taille", (airs[k].mesh as PlaneMesh).size); airs[k].material_override.set_shader_parameter("actif", clampf(c.reste * 2.0, 0.0, 1.0))
	var b: Array = e.get("blocs", [])
	if b.size() != n_cales:
		n_cales = b.size(); if cales: cales.queue_free(); cales = null
		if n_cales > 0: cales = salle.pose_maille(b, PackedVector2Array([Vector2(0, 0), Vector2(0, 60), Vector2(5, 70)]), Matieres.givre(), true, true, self)
	if neuf and e.choc > 90.0:
		var g := givre if e.etat == "glace" else gerbe; if e.etat != "vapeur": g.position = ici + Vector3(e.vx, 0, -e.vy).normalized() * -float(e.rayon) * 0.01; g.amount_ratio = clampf(e.choc / 400.0, 0.2, 1.0); g.restart()
