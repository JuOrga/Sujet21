class_name Memoires extends RefCounted
## CE QUE LE VOLUME SAIT, et ce qu'il lui en coûte d'apprendre. Les règles de
## src/arbre/modele.ts et pont.ts : pas une ligne d'écran ici.

static var d := {} ## ecrans.json, lu une fois
var memoire := 0; var acquise := 0
var sus: Array = [] ## les nœuds appris (le regroupement est su d'origine)
var orbes: Array = []; var fins: Array = [] ## « devoir », « liberte »
var equipe := {} ## état -> geste en main
var durables: Array = [] ## les provisions pour toujours de l'Aîné

static func donnees() -> Dictionary:
	if d.is_empty(): d = JSON.parse_string(FileAccess.get_file_as_string("res://ecrans.json"))
	return d
static func noeuds() -> Array: return donnees().arbre.noeuds
static func noeud(id: String) -> Dictionary:
	for n: Dictionary in noeuds(): if n.id == id: return n
	return {}

func sait(id: String) -> bool: return id == "regroupement" or sus.has(id)
## su, pret, cher (la mémoire manque), gagne (il se prend en run), ferme (il manque un parent), voile
func statut(n: Dictionary) -> Dictionary:
	var manque: Array = n.parents.filter(func(p: String) -> bool: return not sait(p)); var prix: int = int(n.prix) if n.prix != null else 0; var s := "pret"
	if sait(n.id): s = "su"
	elif n.source.sorte == "scelle" or (n.has("fin") and not fins.has(n.fin)): s = "voile"
	elif orbes.has(n.id): prix = 0
	elif n.prix == null: s = "gagne"
	elif not manque.is_empty(): s = "ferme"
	elif memoire < prix: s = "cher"
	return {suite = s, prix = prix, manque = manque}
func apprend(id: String) -> bool:
	var n := noeud(id); var s := statut(n); if s.suite != "pret": return false
	memoire -= s.prix; orbes.erase(id); recoit(id); return true
## Appris sans payer : à un nœud de la station.
func recoit(id: String) -> void:
	if sait(id): return
	sus.append(id); var n := noeud(id); if n.has("geste") and not equipe.has(donnees().arbre.etats[n.geste]): equipe[donnees().arbre.etats[n.geste]] = n.geste
func prend(id: String) -> bool:
	var n := noeud(id); if not n.has("geste") or not sait(id): return false
	equipe[donnees().arbre.etats[n.geste]] = n.geste; return true
func en_main(id: String) -> bool: return equipe.values().has(id)
func gagne(m: int) -> void: memoire += m; acquise += m
## Ce que la bibliothèque du jeu attend : les gestes sus, et ceux en main (le dernier gagne).
func gestes() -> Array: return sus.filter(func(x: String) -> bool: return noeud(x).get("source", {}).get("sorte", "") == "geste")
func mains() -> Array: return equipe.values()
func garde() -> Dictionary: return {memoire = memoire, acquise = acquise, sus = sus, orbes = orbes, fins = fins, equipe = equipe, durables = durables}
func lit(j: Dictionary) -> void:
	memoire = int(j.get("memoire", 0)); acquise = int(j.get("acquise", 0)); sus = j.get("sus", []); orbes = j.get("orbes", []); fins = j.get("fins", []); equipe = j.get("equipe", {}); durables = j.get("durables", [])

## Les dessins au trait du site, rendus en images une seule fois.
const TRAITS := {
	cadenas = "<rect x='5' y='11' width='14' height='9' rx='2'/><path d='M8 11V8a4 4 0 0 1 8 0v3M12 14.5v2'/>",
	memoire = "<circle cx='12' cy='12' r='3'/><path d='M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21M5.6 5.6l2.5 2.5M15.9 15.9l2.5 2.5M18.4 5.6l-2.5 2.5M8.1 15.9l-2.5 2.5'/>",
	condensat = "<path d='M12 3c3.6 4.4 6 7.4 6 10.6a6 6 0 0 1-12 0C6 10.400 8.400 7.400 12 3z'/><path d='M9.200 14.200a3 3 0 0 0 2.300 2.600'/>",
	vie = "<path d='M9 3h6M10 3v5l-4.300 8.600A3 3 0 0 0 8.400 21h7.200a3 3 0 0 0 2.700-4.400L14 8V3M7.500 14h9'/>",
	salle = "<path d='M7 21V5l3-2h4l3 2v16M4 21h16M12 11v3'/>", economat = "<rect x='5' y='3' width='14' height='18' rx='2'/><path d='M8 7h8M8 11h8M10 16h4'/>",
	repos = "<path d='M19 14.500A8 8 0 1 1 10.500 4a6.500 6.500 0 0 0 8.500 10.500z'/>", don = "<path d='M9 4h6v3l2 2.500V20H7V9.500L9 7zM7 13h10'/>", depot = "<path d='M12 3v10M8 9.500l4 4 4-4M4 15v5h16v-5'/>",
	liquide = "<path d='M12 3c3.6 4.4 6 7.4 6 10.6a6 6 0 0 1-12 0C6 10.400 8.400 7.400 12 3z'/>", glace = "<path d='M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2'/>", gaz = "<path d='M4 9h10a3 3 0 1 0-3-3M4 13h14a3 3 0 1 1-3 3M4 17h7'/>",
	sac = "<path d='M6 9h12l1.500 10a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2zM9 9V7a3 3 0 0 1 6 0v2M12 13v4M10 15h4'/>", fin = "<circle cx='12' cy='12' r='8'/><path d='M8.500 12.500l2.500 2.500 4.500-5'/>"} ## les pictogrammes que l'arbre du site n'a pas
static var im := {}
static func dessin(cle: String, cote := 256) -> Texture2D:
	if im.has(cle): return im[cle]
	var svg := "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'>%s</svg>" % str(donnees().arbre.glyphes.get(cle, TRAITS.get(cle, ""))).replace("currentColor", "white")
	var i := Image.new(); i.load_svg_from_string(svg, cote / 24.0); i.generate_mipmaps(); im[cle] = ImageTexture.create_from_image(i); return im[cle]
