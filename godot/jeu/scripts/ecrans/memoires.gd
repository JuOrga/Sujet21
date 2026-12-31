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
static var im := {}
static func dessin(cle: String, cote := 256) -> Texture2D:
	if im.has(cle): return im[cle]
	var svg := "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'>%s</svg>" % str(donnees().arbre.glyphes[cle]).replace("currentColor", "white")
	var i := Image.new(); i.load_svg_from_string(svg, cote / 24.0); i.generate_mipmaps(); im[cle] = ImageTexture.create_from_image(i); return im[cle]
