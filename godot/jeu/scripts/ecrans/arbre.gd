class_name Arbre extends Plateau
## L'ARBRE DES MÉMOIRES. Le contenu est celui du site (31 nœuds, trois prix) ;
## le lieu, au choix : la cuve, la goutte ou la verrerie. Ici, ce qui ne
## dépend pas du décor : les mains, la fiche, les gestes en main.

const LOOKS := ["cuve", "goutte", "verrerie"]
const NOMS := {"liquide": "LIQUIDE", "glace": "GLACE", "vapeur": "VAPEUR", "frontiere": "FRONTIÈRE", "sommet": "SOMMET"}
const ORDRE := ["glace", "frontiere", "liquide", "sommet", "vapeur"]
const SUITES := {"su": "APPRIS", "pret": "PRÊT À TISSER", "cher": "MÉMOIRE INSUFFISANTE", "gagne": "SE GAGNE EN DESCENTE", "ferme": "VOIE FERMÉE", "voile": "VOILÉ"}
var mem: Memoires; var look := "cuve"; var decor: DecorArbre; var statuts := {}; var vue := {}; var metal_noeud: ShaderMaterial
var large_voulu := 14.9; var haut_voulu := 12.4 ## ce que le décor occupe, en mètres
var vue_de := Vector3(0, 23, 9); var vue_vers := Vector3.ZERO; var fiche := Rect2(); var entree := 0.0; var tisse := -10.0; var refus := -10.0
var demo: Demonstration

func _init() -> void:
	super(); vise = "regroupement"
	metal_noeud = Pupitre.metal("noeud", Color(0.20, 0.225, 0.26), 0.28, 0.6); metal_noeud.set_shader_parameter("echelle", 1.0)
func batit() -> void:
	for n: Dictionary in Memoires.noeuds(): vue[n.id] = {su = 1.0 if mem.sait(n.id) else 0.0, pret = 0.0, vise = 0.0, plein = 0.0}; var m := n; cible(n.id, func() -> Vector3: return rond_de(decor.place(m), decor.rayon(m) * 1.15), func() -> void: _agit(m), func() -> bool: return statuts[m.id].suite == "pret")
	for q in ["eau", "glace", "vapeur"]: var e: String = q; cible("main-" + e, func() -> Rect2: return _case(e), func() -> void: _suivant(e))
	cible("look", func() -> Rect2: return Rect2(taille.x * 0.5 - 170, 28, 340, 52), func() -> void: change_look(1)); relit(); _decor()
func _decor() -> void:
	if decor: remove_child(decor); decor.queue_free()
	decor = {"cuve": DecorCuve, "goutte": DecorGoutte, "verrerie": DecorVerrerie}[look].new(); add_child(decor); decor.monte(self); range_couches(decor); entree = 0.0
func change_look(sens: int) -> void: look = LOOKS[posmod(LOOKS.find(look) + sens, LOOKS.size())]; _decor(); met_en_page_encore(); ordre.emit("look", look); son.emit("territoire")
func met_en_page_encore() -> void: pupitre.vide(); pupitre.cale(cam, taille); met_en_page(); range_couches(pupitre)
func relit() -> void: for n: Dictionary in Memoires.noeuds(): statuts[n.id] = mem.statut(n)
func met_en_page() -> void:
	fiche = Rect2(taille.x - 540, 120, 480, taille.y - 230); pupitre.cadre(fiche)
	pupitre.touche("agir", Rect2(fiche.position.x + 26, fiche.end.y - 290, fiche.size.x - 52, 78), VERT)
	for q in ["eau", "glace", "vapeur"]: pupitre.touche("main-" + q, _case(q), {"eau": EAU, "glace": GLACE, "vapeur": VAPEUR}[q])
	pupitre.touche("look", Rect2(taille.x * 0.5 - 170, 28, 340, 52), VIOLET)
func _case(e: String) -> Rect2: var l := (fiche.size.x - 52 - 28) / 3.0; return Rect2(fiche.position.x + 26 + (l + 14) * ["eau", "glace", "vapeur"].find(e), fiche.end.y - 148, l, 124)

# ---- les mains -----------------------------------------------------------------------
func voisin(d: Vector2) -> String: ## la croix reste sur le plateau ; de la fiche, on y revient
	var v := super(d); if v.begins_with("main-") and not vise.begins_with("main-") and d.x < 0.9: return ""
	return v
func epaule(sens: int) -> void:
	var t: String = Memoires.noeud(vise).get("territoire", "liquide"); var la: Array = Memoires.noeuds().filter(func(n: Dictionary) -> bool: return n.territoire == ORDRE[posmod(ORDRE.find(t) + sens, ORDRE.size())])
	var p := la.filter(func(n: Dictionary) -> bool: return statuts[n.id].suite == "pret"); va((p + la)[0].id, false); son.emit("territoire")
func special() -> void: ## la prochaine mémoire prête
	var p := Memoires.noeuds().filter(func(n: Dictionary) -> bool: return statuts[n.id].suite == "pret").map(func(n: Dictionary) -> String: return n.id)
	if p.is_empty(): son.emit("refus")
	else: va(p[(p.find(vise) + 1) % p.size()])
func _agit(n: Dictionary) -> void:
	match str(statuts[n.id].suite):
		"pret": if mem.apprend(n.id): relit(); tisse = temps; son.emit("tisse"); ordre.emit("appris", n.id)
		"su": if mem.prend(n.id): son.emit("main"); ordre.emit("appris", n.id)
		_: refus = temps; son.emit("refus")
func _suivant(e: String) -> void:
	var l: Array = Memoires.noeuds().filter(func(n: Dictionary) -> bool: return n.has("geste") and mem.sait(n.id) and Memoires.donnees().arbre.etats[n.geste] == e).map(func(n: Dictionary) -> String: return n.id)
	if l.size() < 2: son.emit("refus"); return
	mem.prend(l[(l.find(mem.equipe.get(e, "")) + 1) % l.size()]); son.emit("main"); ordre.emit("appris", "")
func change() -> void: if demo: demo.montre(vise)

func vit(dt: float) -> void:
	entree = minf(1.0, entree + dt / 1.4); var s := 1.0 - pow(1.0 - entree, 3.0); var n := Memoires.noeud(vise); var c := decor.place(n) if not n.is_empty() else Vector3.ZERO
	# le plateau se cale à gauche de la fiche : on vise à côté, sans tourner le regard
	var o := vue_vers + c * Vector3(0.05, 0.05, 0.05); var d := (vue_de - vue_vers) * lerpf(1.12, 1.0, s) * _recul(); cam.position = o + d + cam.basis.x * regard_doux.x * 0.5 - cam.basis.y * regard_doux.y * 0.4; cam.look_at(global_position + o, Vector3.UP if absf(d.normalized().y) < 0.99 else Vector3.FORWARD); var u := 2.0 * d.length() * tan(deg_to_rad(cam.fov * 0.5)) / taille.y; cam.position += cam.basis.x * u * 262.0 - cam.basis.y * u * -8.0
	decor.montre(dt); decor.vit(dt); pupitre.maj(self, 0.0)
	var a: Dictionary = pupitre.touches.get("agir", {}); if not a.is_empty(): a.actif = false; a.noeud.position.z = lerpf(a.noeud.position.z, -9.0 if tenu != "" else 0.0, 1.0 - exp(-dt * 20.0)); a.lisere.set_instance_shader_parameter("allume", 1.3 if statuts.get(vise, {}).get("suite", "") == "pret" else 0.12)
func _recul() -> float: return maxf(large_voulu / ((taille.x - 610.0) / taille.y), haut_voulu / ((taille.y - 200.0) / taille.y)) / (2.0 * tan(deg_to_rad(cam.fov * 0.5)) * (vue_de - vue_vers).length())

# ---- l'encre ----------------------------------------------------------------------------
func ecrit(e: Encre) -> void:
	e.titre("LES MÉMOIRES", Vector2(60, 74), 40); e.mot("%d apprises sur %d" % [mem.sus.size() + 1, Memoires.noeuds().size() - 1], Vector2(62, 108), 22, PALE)
	var b := str(mem.memoire); e.titre(b, Vector2(taille.x - 62, 76), 40, VIOLET, -1); e.mot("MÉMOIRE", Vector2(taille.x - 84 - titres.get_string_size(b, HORIZONTAL_ALIGNMENT_LEFT, -1, 40).x, 74), 22, PALE, null, -1)
	e.titre(decor.titre, Vector2(taille.x * 0.5, 64), 22, CLAIR, 1)
	var pris: Array[Rect2] = [] # un nom ne marche ni sur un nœud, ni sur un prix, ni sur un autre nom
	for n: Dictionary in Memoires.noeuds():
		var r := rond_de(decor.place(n), decor.rayon(n)); pris.append(Rect2(r.x - r.z * 0.8, r.y - r.z * 0.8, r.z * 1.6, r.z * 1.6)); if statuts[n.id].suite in ["pret", "cher"]: pris.append(Rect2(r.x + r.z * 0.8 - 22, r.y - r.z * 0.8 - 16, 44, 30))
	for n: Dictionary in Memoires.noeuds():
		var s: Dictionary = statuts[n.id]; var r := rond_de(decor.place(n), decor.rayon(n)); var p := Vector2(r.x, r.y); var on: bool = vise == n.id; var y := r.y + r.z + 31.0; var col := CLAIR if s.suite in ["su", "pret"] or on else Color(PALE, 0.85)
		if s.suite == "voile": e.mot("???", Vector2(p.x, y), 22, Color(VIOLET, 0.9), gras, 1)
		else:
			var mots: Array = [n.nom]; var esp: int = n.nom.find(" "); if n.nom.length() > 9 and esp > 0: mots = [n.nom.substr(0, esp), n.nom.substr(esp + 1)]
			if s.suite in ["pret", "cher"]: _prix(e, Vector2(p.x + r.z * 0.80, p.y - r.z * 0.80), str(s.prix), VERT if s.suite == "pret" else VIOLET)
			var w: float = mots.map(func(m: String) -> float: return gras.get_string_size(m, HORIZONTAL_ALIGNMENT_LEFT, -1, 21).x).max(); var ici := Rect2()
			for essai in [Vector2(0, y), Vector2(-w * 0.28, y), Vector2(w * 0.28, y), Vector2(0, y + 20), Vector2(-r.z - w * 0.5 - 12.0, r.y + 7.0), Vector2(0, r.y - r.z - 14.0 - 23.0 * (mots.size() - 1)), Vector2(0, y)]: ici = Rect2(p.x + essai.x - w * 0.5, essai.y - 17, w, 23.0 * mots.size() - 3.0); if not pris.any(func(q: Rect2) -> bool: return q.intersects(ici)): break
			pris.append(ici); for i in mots.size(): e.mot(mots[i], Vector2(ici.get_center().x, ici.position.y + 17 + 23 * i), 23 if on else 21, col, gras, 1)
		if mem.en_main(n.get("geste", "-")): for k in 16: e.draw_arc(p, r.z * 1.24, TAU * k / 16.0 + temps * 0.25, TAU * (k + 0.55) / 16.0 + temps * 0.25, 4, Color(1, 1, 1, 0.9), 3.0, true)
		if on: _viseur(e, p, r.z * 1.34, s.suite); e.anneau(p, r.z * 1.24, jauge, couleur_de(n))
	_fiche(e)
	e.aide([["✛", "↑↓←→", "parcourir"], ["LB RB", "Q E", "territoire"], ["Y", "Y", "prochaine prête"], ["A", "ENTRÉE", "maintenir pour tisser"], ["B", "ÉCHAP", "quitter"]], taille.y - 38.0)
func _prix(e: Encre, p: Vector2, t: String, col: Color) -> void: ## l'étiquette, accrochée à la monture
	var l := t.length() * 13.0 + 16.0; e.draw_style_box(Ui.boite(Color(0.012, 0.02, 0.03, 0.94), Color(col, 0.9), 2, 6, 0), Rect2(p.x - l * 0.5, p.y - 16, l, 30)); e.draw_string(gras, Vector2(p.x - l * 0.5, p.y + 7), t, HORIZONTAL_ALIGNMENT_CENTER, l, 21, col)
func couleur_de(n: Dictionary) -> Color: return {"liquide": EAU, "glace": GLACE, "vapeur": VAPEUR}.get(n.get("territoire", ""), VIOLET)
func _viseur(e: Encre, p: Vector2, r: float, s: String) -> void:
	r += 3.0 * sin(temps * 4.0); var c := ROUGE if temps - refus < 0.35 else VERT if s == "pret" else CLAIR
	for k in 4: var a := Vector2(1 if k % 2 == 0 else -1, 1 if k < 2 else -1); e.draw_polyline(PackedVector2Array([p + a * Vector2(r, r - 16), p + a * Vector2(r, r), p + a * Vector2(r - 16, r)]), c, 5.0, true)
func _doux(t: String) -> String: return t.left(1) + t.substr(1).to_lower()
func _fiche(e: Encre) -> void:
	var x := fiche.position.x + 28.0; var y := fiche.position.y + 44.0; var l := fiche.size.x - 56.0
	for q in [["eau", "EN EAU", EAU], ["glace", "EN GLACE", GLACE], ["vapeur", "EN VAPEUR", VAPEUR]]:
		var c := _case(q[0]); var g: String = mem.equipe.get(q[0], ""); e.mot(q[1], c.position + Vector2(c.size.x * 0.5, 36), 21, q[2], null, 1); var t := Memoires.dessin(Memoires.noeud(g).icone) if g != "" else null
		if t: e.draw_texture_rect(t, Rect2(c.position + Vector2(c.size.x * 0.5 - 20, 42), Vector2(40, 40)), false, q[2])
		e.mot(_doux(Memoires.noeud(g).get("nom", "—")) if g != "" else "rien", c.position + Vector2(c.size.x * 0.5, 104), 21, CLAIR if g != "" else PALE, gras, 1, c.size.x - 26)
	e.mot("GESTES EN MAIN", Vector2(x, fiche.end.y - 166), 21, PALE)
	var n := Memoires.noeud(vise); if n.is_empty(): _fiche_vide(e, x, y, l); return
	var s: Dictionary = statuts[vise]; var col := couleur_de(n); e.mot(NOMS[n.territoire], Vector2(x, y), 22, col); e.mot(SUITES[s.suite], Vector2(x + l, y), 21, VERT if s.suite in ["su", "pret"] else ROUGE if s.suite == "cher" else PALE, gras, -1); e.draw_line(Vector2(x, y + 16), Vector2(x + l, y + 16), Color(col, 0.35), 2.0)
	var voile: bool = s.suite == "voile"; e.titre("???" if voile else n.nom, Vector2(x, y + 62), 32, CLAIR, 0, l); y += 84.0
	if demo: demo.cadre_a(Rect2(x, y, l, l * 0.56)); y += l * 0.56 + 40.0
	else: y += 34.0
	if voile: e.bloc(n.dit if n.source.sorte == "scelle" else "Quelque chose s’apprend ici. Il faut être allé au bout, %s." % ("du devoir" if n.get("fin", "") == "devoir" else "de la liberté"), Vector2(x, y), l, 25, PALE); return
	y += e.bloc(str(n.acte), Vector2(x, y), l, 22, col) + 10.0; y += e.bloc(str(n.dit), Vector2(x, y), l, 26, CLAIR) + 10.0; e.bloc(str(n.plus), Vector2(x, y), l, 22, PALE)
	var r := Rect2(fiche.position.x + 26, fiche.end.y - 290, fiche.size.x - 52, 78); var t := ""; var c2 := CLAIR
	match str(s.suite):
		"pret": t = "MAINTENIR · TISSER · %d" % s.prix; c2 = VERT
		"su": t = "EN MAIN" if mem.en_main(n.get("geste", "-")) else "PRENDRE EN MAIN" if n.has("geste") else "TOUJOURS ACTIF"
		"cher": t = "IL MANQUE %d DE MÉMOIRE" % (s.prix - mem.memoire); c2 = VIOLET
		"gagne": t = str(n.get("gagne", "")); c2 = PALE
		"ferme": t = "D’ABORD : " + " ET ".join(s.manque.map(func(i: String) -> String: return Memoires.noeud(i).nom)); c2 = PALE
	if jauge > 0.0: e.draw_rect(Rect2(r.position + Vector2(14, 14), Vector2((r.size.x - 28) * jauge, r.size.y - 28)), Color(VERT, 0.30))
	e.titre(t, r.get_center() + Vector2(0, 8), 21, c2, 1, r.size.x - 44)
func _fiche_vide(e: Encre, x: float, y: float, l: float) -> void:
	if vise == "look": e.titre("LE DÉCOR", Vector2(x, y + 62), 32); e.bloc("Trois façons de montrer le même arbre. A ou un clic passe à la suivante.", Vector2(x, y + 130), l, 26); return
	var q := vise.trim_prefix("main-"); e.titre("EN MAIN", Vector2(x, y + 62), 32); e.bloc("Un seul geste à la fois par état. A ou un clic prend le suivant parmi ceux que vous savez, sans rien dépenser." if q != "" else "", Vector2(x, y + 130), l, 26)
