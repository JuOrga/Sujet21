extends Node3D
## LE BANC DES ÉCRANS, sans le jeu : godot res://ecrans.tscn -- ecran=arbre look=cuve etat=milieu vise=dash sortie=/tmp/x.png
## etat=neuf|debut|milieu|plein   n=images à attendre avant la photo   serie=1 : une image par décor

const ETATS := {neuf = [], debut = ["solidification", "dash"], milieu = ["solidification", "vaporisation", "dash", "filament", "fissure", "crampon", "virage", "souffle", "coque", "ancrage"]}
var o := {}; var p: Plateau
func _ready() -> void:
	for a in OS.get_cmdline_user_args(): if "=" in a: o[a.get_slice("=", 0)] = a.substr(a.find("=") + 1)
	var m := Memoires.new(); var e: String = o.get("etat", "milieu"); m.memoire = int(o.get("mem", "165")); if e == "plein": m.fins = ["devoir", "liberte"]
	for id: String in (Memoires.noeuds().map(func(n: Dictionary) -> String: return n.id) if e == "plein" else ETATS[e]): if id != "plasma": m.recoit(id)
	match str(o.get("ecran", "arbre")):
		"arbre": p = Arbre.new(); p.mem = m; p.look = o.get("look", "cuve")
	p.modeste = o.has("modeste"); add_child(p); if o.has("vise"): p.va(o.vise, false)
	if o.has("manette"): p.manette = true
	if o.has("sortie"): _photo()
func _photo() -> void:
	for k in int(o.get("n", "40")): get_viewport().disable_3d = k < int(o.get("n", "40")) - 3; await get_tree().process_frame
	await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png(o.sortie); get_tree().quit()
