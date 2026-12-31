class_name Signe extends Control
## LA COMMANDE, DESSINÉE : la souris, la touche, le bouton de la manette ou le
## doigt, selon ce que le joueur tient. Le dessin bat au rythme du geste.
var quoi := "pousse"; var main := "souris"; var police: Font; var t := 0.0; var cycle: Texture2D = load("res://textures/cycle-icones.webp")

func _process(dt: float) -> void: if is_visible_in_tree(): t += dt; queue_redraw()
func montre(q: String, m: String) -> void: quoi = q; main = m; visible = q != ""; custom_minimum_size = Vector2(150 if q == "pousse" and m == "manette" else 82, 82)

func _draw() -> void:
	var c := size * 0.5; var bas := fposmod(t, 1.8) < 1.1; var vif := Ui.CYAN if bas else Color(Ui.CYAN, 0.25)
	if quoi == "pousse":
		if main == "souris":
			var r := Rect2(c.x - 21, c.y - 32, 42, 64); draw_style_box(Ui.boite(Color(0.03, 0.06, 0.09, 0.9), Ui.CLAIR, 2, 20, 0), r); var g := Ui.boite(vif, Color(0, 0, 0, 0), 0, 0, 0); g.corner_radius_top_left = 17; draw_style_box(g, Rect2(r.position + Vector2(4, 4), Vector2(16, 24))); draw_line(Vector2(c.x, r.position.y + 2), Vector2(c.x, r.position.y + 30), Ui.CLAIR, 2.0); draw_line(Vector2(r.position.x + 2, r.position.y + 30), Vector2(r.end.x - 2, r.position.y + 30), Ui.CLAIR, 2.0)
		elif main == "manette":
			var o := Vector2(38, c.y); draw_circle(o, 30, Color(0.03, 0.06, 0.09, 0.9)); draw_arc(o, 30, 0, TAU, 40, Ui.PALE, 2.0, true); draw_circle(o + Vector2(11.0 if bas else 0.0, 0), 17, Ui.CLAIR, true, -1.0, true); _rond(Vector2(112, c.y), "A", Color(0.35, 1.0, 0.55), bas)
		else: _doigt(c, bas)
		return
	var k: int = {glace = 0, vapeur = 2}[quoi]; var col: Color = Vignette.ETATS[quoi]
	if main == "souris":
		var e := 3.0 if bas else 0.0; draw_style_box(Ui.boite(Color(col, 0.35) if bas else Color(0.03, 0.06, 0.09, 0.9), col, 2, 9, 0), Rect2(c.x - 29, c.y - 29 + e, 58, 58)); draw_string(police, Vector2(c.x - 30, c.y + 12 + e), "F" if quoi == "glace" else "G", HORIZONTAL_ALIGNMENT_CENTER, 60, 30, Color.WHITE)
	elif main == "manette": _rond(c, "X" if quoi == "glace" else "B", Color(0.40, 0.65, 1.0) if quoi == "glace" else Color(1.0, 0.40, 0.35), bas)
	else: draw_circle(c, 36, Color(col, 0.30 if bas else 0.10)); draw_arc(c, 36, 0, TAU, 40, col, 2.5, true); draw_texture_rect_region(cycle, Rect2(c - Vector2(25, 25), Vector2(50, 50)), Rect2(k * 256, 0, 256, 256))

func _rond(c: Vector2, l: String, col: Color, bas: bool) -> void:
	draw_circle(c, 27, Color(col, 0.45) if bas else Color(0.03, 0.06, 0.09, 0.9)); draw_arc(c, 27, 0, TAU, 40, col, 2.5, true); draw_string(police, Vector2(c.x - 30, c.y + 11), l, HORIZONTAL_ALIGNMENT_CENTER, 60, 28, Color.WHITE)
func _doigt(c: Vector2, bas: bool) -> void:
	var p := c + Vector2(0, -12); if bas: var f := fposmod(t, 1.8) / 1.1; draw_arc(p, 8 + 20 * f, 0, TAU, 32, Color(Ui.CYAN, 1.0 - f), 3.0, true)
	draw_circle(p, 9, Ui.CLAIR, true, -1.0, true); draw_line(p, c + Vector2(6, 32), Ui.CLAIR, 18.0, true); draw_circle(c + Vector2(6, 32), 9, Ui.CLAIR, true, -1.0, true)
