class_name Fuite extends Plateau
## LE RAPPORT DE FUITE : on vous a repompé. La cuve se remplit pendant que
## l'équipe écrit, dans une langue que vous n'apprenez que peu à peu.

var bilan := {} ## {numero, issue, module, salle, vide, depot, acquise, franchies, memoire}
var touches_: Array = [["RETOUR AU HUB", "hub"]]; var verre: ShaderMaterial; var feuille: Array = []; var gyro: OmniLight3D

static func palier(acquise: int) -> int: return 3 if acquise >= 1300 else 2 if acquise >= 300 else 1
## Un signe par lettre, toujours le même pour le même mot : une écriture, pas du bruit.
static func brouille(t: String) -> String:
	var h := hash(t); var r := ""; for c in t: h = (h * 1103515245 + 12345) & 0x7fffffff; r += "◇◈◊○◌◍◎●□▫▪△▽"[(h >> 8) % 13] if c.to_upper() != c.to_lower() or c.is_valid_int() else c
	return r
static func lisible(t: String, p: int) -> String:
	if p == 3: return t.replace("[", "").replace("]", "")
	var r := ""; var i := 0; for m in t.split("["): var a := m.split("]"); r += (a[0] if p == 2 else brouille(a[0])) + brouille(a[1]) if i > 0 and a.size() > 1 else brouille(m); i += 1
	return r
func batit() -> void:
	cam.fov = 32.0; ciel.set_shader_parameter("fond", Color(0.025, 0.03, 0.045)); ciel.set_shader_parameter("force", 0.7); Pieces.mur(self, Color(1.0, 0.45, 0.32) if bilan.issue == "perdue" else VERT); verre = Pieces.cuve(Pieces.neuf(self, Vector3(-3.0, 0, 0), 0.25, 0.86)); verre.set_shader_parameter("niveau", 0.05)
	var f := Pieces.neuf(self, Vector3(1.7, 2.62, -0.2), -0.05); Pieces.tole(f, Vector3.ZERO, Vector2(6.0, 3.55), 0.26, Pieces.acier(), 0.24); Pieces.tole(f, Vector3(0, 0, 0.12), Vector2(5.6, 3.15), 0.06, Pieces.lueur(Color(0.06, 0.045, 0.03), 0.8), 0.16); for x in [-2.2, 2.2]: Pieces.tuyau(f, [Vector3(x, 1.8, 0), Vector3(x, 2.6, -0.2), Vector3(x, 3.6, -1.0)], 0.09, Pieces.noir())
	gyro = lampe(Vector3(-0.8, 4.4, 1.2), Color(1.0, 0.35, 0.22) if bilan.issue == "perdue" else VERT, 2.0, 9.0); lampe(Vector3(-3.0, 3.0, 3.0), Color(0.35, 0.75, 1.0), 2.6, 7.0); lampe(Vector3(2.0, 3.2, 3.4), Color(1.0, 0.86, 0.66), 2.0, 8.0)
	var n: int = maxi(1, int(bilan.numero)); var p := palier(int(bilan.acquise)); var l: Array = ["RAPPORT DE [FUITE] Nº [%d]" % n]
	if bilan.issue == "bouclee": l += ["Fuite close : le volume a atteint l’[Observatoire].", "Résidus [repompés] dans les niveaux et reversés en [cuve]. Niveau rétabli, contenance fixe."]
	else: l += ["Perte constatée — %ssalle %d." % ["module %s, " % str(bilan.module).capitalize() if bilan.module != "" else "", int(bilan.salle)], "Cause : aspiration par une brèche de coque. Perte partielle dans le [vide]." if bilan.vide else "Cause : [dispersion]. Cohésion du fluide rompue.", "Liquide [repompé] dans les niveaux et reversé en [cuve]. Niveau rétabli, contenance fixe."]
	l += [Memoires.donnees().observations[n % 7], "— Équipe de récupération. Station en mode survie."]; feuille = l.map(func(x: String) -> String: return lisible(x, p))
	for i in touches_.size(): var k := i; cible("t%d" % i, func() -> Rect2: return _bouton(k), func() -> void: ordre.emit(touches_[k][1], null))
	vise = "t0"
func _bouton(k: int) -> Rect2: return Rect2(taille.x - 80 - 480 - k * 512, taille.y - 178, 480, 76)
func met_en_page() -> void: for i in touches_.size(): pupitre.touche("t%d" % i, _bouton(i), VERT if i == 0 else EAU)
func retour() -> void: ordre.emit(touches_[-1][1], null)
func vit(_dt: float) -> void:
	cam.position = Vector3(0.1 + regard_doux.x * 0.35, 2.5 - regard_doux.y * 0.2, 12.6 - 0.8 * smoothstep(0.0, 1.0, minf(temps * 0.6, 1.0))); cam.look_at(global_position + Vector3(0.1, 2.05, 0), Vector3.UP); verre.set_shader_parameter("niveau", 0.05 + 0.89 * smoothstep(0.3, 5.0, temps)); gyro.light_energy = 1.2 + 1.6 * (0.5 + 0.5 * sin(temps * 2.4)) if bilan.issue == "perdue" else 1.6
func ecrit(e: Encre) -> void:
	e.haut(); e.titre("FUITE Nº %d" % int(bilan.numero), Vector2(60, 74), 40, Color(1.0, 0.62, 0.50) if bilan.issue == "perdue" else VERT); e.mot("Le corps n’a pas tenu. On vous repompe dans la cuve." if bilan.issue == "perdue" else "Vous êtes allé au bout. On vous croit repompé.", Vector2(62, 112), 23, PALE)
	var a := ecran_de(Vector3(-0.95, 3.98, -0.05)); var b := ecran_de(Vector3(4.35, 1.2, -0.05)); var y := a.y + 22.0;
	var dit := int(temps * 90.0)
	for i in feuille.size():
		var t: String = feuille[i]; if dit <= 0: break
		var v := t.left(dit); dit -= t.length(); y += e.bloc(v, Vector2(a.x, y), b.x - a.x, 27 if i == 0 else 23, Color(1.0, 0.84, 0.62) if i == 0 else Color(0.93, 0.86, 0.76), gras if i == 0 else texte) + 12.0
	var x := 80.0; y = taille.y - 150.0; for q: Array in bilan.get("lignes", []): e.draw_texture_rect(Memoires.dessin(q[0]), Rect2(x, y - 27, 36, 36), false, q[3]); x += 48 + e.mot(str(q[1]), Vector2(x + 46, y), 28, CLAIR, gras); e.mot(q[2], Vector2(x + 10, y), 22, PALE); x += 10 + texte.get_string_size(q[2], HORIZONTAL_ALIGNMENT_LEFT, -1, 22).x + 44
	for i in touches_.size(): e.titre(touches_[i][0], _bouton(i).get_center() + Vector2(0, 8), 22, CLAIR, 1, 430)
	e.aide([["✛", "←→", "parcourir"], ["A", "ENTRÉE", "choisir"]], taille.y - 38.0)
