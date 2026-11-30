## LE PLAN DE LA SALLE VIDE — un exemplaire de chaque élément physique du
## jeu, posé à part pour qu'on puisse l'essayer seul. Repère Godot (y vers
## le BAS), unités du jeu. Partagé par la scène (scripts/labo.gd) et le banc
## (outils/banc-labo.gd) : ce qu'on mesure est ce qu'on joue.
class_name LaboPlan

const MUR := 0
const HYDROPHILE := 1
const HYDROPHOBE := 2
const FROID := 4
const GRILLE := 5
const CHAUD := 6
const MEMBRANE := 7
const RIDEAU := 8
const SURCHAUFFEUR := 9

const BORNES := Rect2(0, 0, 2600, 1900)
const DEPART := Vector2(1100, 750)
const PARTICULES := 900

## minX, minY, maxX, maxY, matière, angle (degrés), forme (0 rect, 1 disque), aura, étiquette
## Tout est à 400-600 u du départ : le corps file à ~50 u/s après une
## seconde de jet (comme dans le jeu), une salle plus grande ferait attendre.
const BOITES := [
	[560, 230, 600, 650, HYDROPHOBE, 0, 0, 1, "HYDROPHOBE\nl'eau rebondit,\nla glace est renvoyée"],
	[560, 850, 600, 1270, HYDROPHILE, 0, 0, 1, "HYDROPHILE\nl'eau colle,\nla glace freine"],
	[850, 290, 1350, 330, FROID, 0, 0, 1, "PLAQUE FROIDE · givre, gel, rosée"],
	[850, 1300, 1350, 1340, CHAUD, 0, 0, 1, "CHAUDIÈRE · l'eau frémit, la vapeur s'y perd"],
	[1500, 330, 1560, 390, SURCHAUFFEUR, 45, 0, 1, "SURCHAUFFEUR\nrend un dash, en vapeur"],
	[1480, 970, 1600, 1090, HYDROPHOBE, 0, 1, 1, "DISQUE\nHYDROPHOBE"],
	# les trois chambres de droite, chacune fermée par une paroi sélective
	[1900, 480, 2600, 510, MUR, 0, 0, 1, ""],
	[1900, 940, 2600, 970, MUR, 0, 0, 1, ""],
	[1900, 0, 1930, 480, GRILLE, 0, 0, 1, "GRILLE\nseule la\nvapeur passe"],
	[1900, 510, 1930, 940, MEMBRANE, 0, 0, 1, "MEMBRANE\nseule l'eau\npasse"],
	[1900, 970, 1930, 1900, RIDEAU, 0, 0, 1, "RIDEAU\nseule la\nglace passe"],
]

## minX, minY, taille de cellule, colonnes, rangées, capacité par cellule
const EPONGES := [[220, 670, 20, 12, 8, 4]]
const EPONGE_ETIQUETTE := "ÉPONGE · elle boit,\nse gorge, devient mur"

## x, y, force, rayon du cœur, portée (-1 : tout le tableau)
## le cœur (180 u) plus large que le corps (~110 u) : un cœur plus petit
## l'étire en marée et le déchire (vu à la deuxième vidéo) ; le jeu met 300
const PUITS := [[450, 1620, 540, 180, 330]]
const PUITS_ETIQUETTE := "PUITS DE GRAVITÉ"

## minX, minY, maxX, maxY, angle (degrés), allure (u/s)
const CHASSES := [[850, 960, 1350, 1100, 0, 350]]
const CHASSE_ETIQUETTE := "CHASSE · courant vers la droite"

## le sas, au fond de la chambre du rideau : on n'y entre qu'en glace
## (sa portée, 240 u, ne doit pas déborder dans la chambre de la membrane :
## elle y buvait l'eau passée par la membrane — vu à la première vidéo)
const SAS := Vector2(2330, 1450)


static func boites_plates() -> PackedFloat32Array:
	var t := PackedFloat32Array()
	for b in BOITES:
		for k in 8:
			t.append(float(b[k]))
	return t


static func eponges_plates() -> PackedFloat32Array:
	var t := PackedFloat32Array()
	for e in EPONGES:
		for v in e:
			t.append(float(v))
	return t


static func puits_plats() -> PackedFloat32Array:
	var t := PackedFloat32Array()
	for p in PUITS:
		for v in p:
			t.append(float(v))
	return t


static func chasses_plates() -> PackedFloat32Array:
	var t := PackedFloat32Array()
	for c in CHASSES:
		for v in c:
			t.append(float(v))
	return t


## Le solveur prêt à jouer : la salle posée, le corps au départ. glaceTir à
## 0,1 : c'est la valeur du mini-jeu des cibles (game/minijeux.ts) — ailleurs
## dans le jeu, en glace, rien ne part ; ici on veut pouvoir l'essayer.
static func nouveau_solveur(depart := DEPART) -> Object:
	var s = ClassDB.instantiate("SolveurJeu")
	s.configure(BORNES.position, BORNES.end)
	s.pose_niveau(boites_plates(), eponges_plates())
	s.pose_puits(puits_plats())
	s.pose_chasses(chasses_plates())
	s.regle("glaceTir", 0.1)
	s.disque(depart.x, depart.y, PARTICULES)
	return s
