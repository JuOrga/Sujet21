class_name Lecons extends RefCounted
## LES LEÇONS DE LA DÉMO : une surface nouvelle par salle, jamais deux, et
## toujours dans le même ordre : la voir, l'essayer sans danger, s'en servir.
## Les salles viennent de la bibliothèque (la gamme 21-01 à 21-10 a été dessinée
## pour cela) ; à la fin de chaque chapitre, une grande salle sert d'épreuve.
##
## etapes : [ce qu'on lit, la commande à montrer, ce qui la valide, son argument]
## Un texte peut être {souris, manette, doigt} quand la main change la phrase.
## chemin : un passage sûr, montré à qui bloque.

const CHAPITRES := ["L’EAU", "LA GLACE", "LA VAPEUR"]
const SAS := ["Rejoignez le sas vert.", "", "sas", 0]
const TOUT := [
	{f = "01-le-berceau", chapitre = 0, surface = "paroi", muet = true,
		etapes = [
			[{souris = "Maintenez le clic derrière vous : l’eau part, vous avancez.", manette = "Stick vers où aller, et maintenez A : l’eau part derrière, vous avancez.", doigt = "Gardez le doigt derrière vous : l’eau part, vous avancez."}, "pousse", "avance", 130],
			["Rien ne vous arrête ici. Poussez dans l’autre sens pour freiner.", "pousse", "freine", 0],
			["Chaque poussée coûte de l’eau. Rejoignez le sas vert avec le plus d’eau possible.", "", "sas", 0]],
		conseil = "De petites poussées suffisent : l’élan ne se perd jamais tout seul.",
		chemin = [[-520, 200], [100, 260], [700, 90], [1110, 0]]},
	{f = "02-le-rebond", chapitre = 0, surface = "phobe", vue = [-630, -350, 700],
		etapes = [["Jetez-vous contre le bloc violet.", "", "touche", 0], ["Il vous renvoie sans prendre une goutte. Passez la chicane jusqu’au sas.", "", "sas", 0]],
		conseil = "Le violet vous renvoie : servez-vous-en pour tourner sans dépenser d’eau.",
		chemin = [[-420, 260], [-140, 340], [60, 0], [260, -330], [560, -100], [800, 230], [1110, 380]]},
	{f = "03-l-ancrage", chapitre = 0, surface = "phile", vue = [-560, -20, 700],
		etapes = [["Posez-vous sur le bloc turquoise.", "", "touche", 0], ["Il vous tient. Une poussée franche pour vous arracher.", "pousse", "ecart", 90], ["Servez-vous-en pour vous arrêter net avant la fenêtre.", "", "sas", 0]],
		conseil = "Le turquoise vous retient : une poussée longue vous en arrache, une petite ne suffit pas.",
		chemin = [[-560, 220], [-120, 480], [300, 260], [640, 130], [800, 50], [1110, 0]]},
	{f = "04-la-buveuse", chapitre = 0, surface = "eponge", vue = [-620, 355, 620],
		etapes = [["Frôlez le petit bloc d’éponge, et regardez votre volume.", "", "bu", 0], ["Elle boit votre eau, puis durcit comme un mur. Le couloir est au-dessus de la grande.", "", "x", 120], ["Passez au milieu de la fenêtre, sans traîner.", "", "sas", 0]],
		conseil = "Contre l’éponge, chaque seconde coûte de l’eau. Ne vous y arrêtez pas.",
		chemin = [[-400, 200], [0, 145], [400, 60], [720, 0], [1110, 0]]},
	{f = "05-la-corniche", chapitre = 0, surface = "vide", vue = [0, -180, 1500],
		etapes = [["Trois secondes au-dessus du vide, et il vous prend. Longez le bord.", "", "sas", 0]],
		conseil = "Vous pouvez couper un bord du vide, mais pas plus de trois secondes.",
		chemin = [[-800, 380], [-300, 560], [300, 560], [800, 380], [1300, 0]]},
	{f = "06-le-cerveau", chapitre = 0, epreuve = [["phobe", "eau"], ["phile", "eau"]],
		etapes = [["Le violet repousse, le turquoise retient. À vous.", "", "sas", 0]],
		conseil = "Un arrêt sur le turquoise coûte moins d’eau qu’un long freinage.",
		chemin = [[306, -432], [-135, -342], [-585, -405], [-909, -180], [-1330, 200]]},
	{f = "07-le-premier-gel", chapitre = 1, surface = "froid", vue = [-570, -310, 700],
		etapes = [["Devenez glace.", "glace", "etat", "glace"], ["Gelé, vous ne poussez plus : vous glissez et rebondissez. Redevenez eau.", "glace", "etat", "eau"], ["Une plaque froide vous gèle toute seule. Approchez celle du bas.", "", "gele", 0], ["Fondez, puis traversez. La plaque du fond peut vous servir de frein.", "", "sas", 0]],
		conseil = "Contre une plaque froide, la glace reste soudée. Poussez dès que vous avez fondu.",
		chemin = [[-520, 60], [-100, 0], [360, 150], [660, 180], [820, 30], [1110, 0]]},
	{f = "08-le-rideau", chapitre = 1, surface = "rideau", vue = [-600, -400, 700],
		etapes = [["Prenez de l’élan vers le grand rideau, puis devenez glace avant de le toucher.", "glace", "x", 90], ["C’est passé. Fondez, visez la seconde ouverture, et recommencez.", "glace", "x", 780], SAS],
		conseil = "Le rideau ne s’ouvre qu’à la glace, et la glace ne pousse pas : l’élan se prend avant de geler.",
		chemin = [[-500, 90], [20, 90], [300, 90], [720, 40], [1110, 0]]},
	{f = "09-la-membrane", chapitre = 1, surface = "membrane", vue = [-610, 400, 700],
		etapes = [["À l’inverse du rideau, la membrane ne laisse passer que l’eau.", "", "x", 60], ["Cherchez la seconde membrane dans le mur.", "", "sas", 0]],
		conseil = "Restez eau devant la membrane : la glace et la vapeur y butent.",
		chemin = [[-500, 60], [-20, 160], [350, 290], [600, 300], [860, 200], [1110, 0]]},
	{f = "10-l-emmental", chapitre = 1, epreuve = [["eponge", "eau"], ["eponge", "glace"]],
		etapes = [["L’éponge boit l’eau, mais la glace rebondit dessus. Gelez avant de toucher.", "glace", "sas", 0]],
		conseil = "Poussez dans les trous, gelez pour frôler l’éponge, fondez pour repartir.",
		chemin = [[-1210, -660], [-530, -850], [170, -470], [900, -850], [1705, -480]]},
	{f = "11-le-premier-souffle", chapitre = 2, surface = "event", double = "chaudiere", vue = [80, -300, 1100],
		etapes = [["Devenez vapeur. La chaudière le fait aussi, si vous restez contre elle.", "vapeur", "etat", "vapeur"], [{souris = "Maintenez le clic là où vous voulez aller, puis relâchez.", manette = "Stick vers où aller, maintenez A, puis relâchez.", doigt = "Posez le doigt là où vous voulez aller, puis relâchez."}, "pousse", "dash", 0], ["Seule la vapeur traverse les évents. Trois élans, pas un de plus.", "", "x", 700], ["Redevenez eau, ou laissez le froid le faire, et gagnez le sas.", "vapeur", "sas", 0]],
		conseil = "Devenir vapeur coûte un cinquième de votre eau : faites-le tout près de l’évent.",
		chemin = [[-300, 0], [80, 0], [420, 0], [640, 0], [860, 0], [1110, 0]]},
	{f = "12-la-halte", chapitre = 2, surface = "borne", vue = [-630, 220, 700],
		etapes = [["Devenez vapeur.", "vapeur", "etat", "vapeur"], ["Chaque borne orange frôlée rend un élan, une seule fois.", "", "recharge", 0], ["Allez de borne en borne, par le haut.", "", "sas", 0]],
		conseil = "Une borne ne rend rien si vos élans sont au complet : dépensez-en un d’abord.",
		chemin = [[-450, 60], [80, 340], [590, 420], [860, 330], [1110, 0]]},
	{f = "13-les-regimes", chapitre = 2, surface = "zones", vue = [-550, 500, 900],
		etapes = [["Une zone colorée choisit l’état à votre place. Traversez celle de vapeur.", "", "zone", "vapeur"], ["L’évent est au milieu : la zone vous a donné ce qu’il fallait.", "", "x", 400], ["La zone de glace vous lance vers le sas.", "", "sas", 0]],
		conseil = "Entrez dans une zone avec de l’élan : elle change votre état, pas votre vitesse.",
		chemin = [[-500, 0], [120, 0], [560, 0], [1110, 0]]},
	{f = "14-le-sous-marin", chapitre = 2, epreuve = [["event", "vapeur"], ["borne", "vapeur"]],
		etapes = [["Dernière épreuve : l’eau pour avancer, la vapeur pour passer les évents.", "vapeur", "sas", 0]],
		conseil = "Approchez l’évent en eau, passez en vapeur au dernier moment, rechargez aux bornes.",
		chemin = [[-900, 260], [-430, 295], [60, 295], [700, 260], [950, 0]]},
]
## les cartes offertes à la fin des deux premiers chapitres : celles qui servent dans la suite
const CARTES := [["tuyere", "surpresseur", "plastron", "gueule-ouverte", "vanne-de-secours", "peau-tendue"], ["patins-de-givre", "bascule-rapide", "buse-calibree", "detendeur", "lentille-de-visee", "chambre-etanche", "tamis-fin"]]
## les surfaces du carnet, dans l'ordre où on les rencontre
const CARNET := ["paroi", "phobe", "phile", "eponge", "vide", "froid", "rideau", "membrane", "event", "chaudiere", "borne", "zones"]
const MATIERES := {paroi = 0, phobe = 2, phile = 1, froid = 4, event = 5, chaudiere = 6, membrane = 7, rideau = 8, borne = 9, vide = 11}
