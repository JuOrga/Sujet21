# Les mécaniques par biome — la progression voulue

> La conception arrêtée avec le concepteur le 01/12/2026 : quel état chaque
> rangée de la carte exige, quelles mécaniques chaque biome présente, ce que
> le tableau d'un nœud en reprend. Ce document dit où l'on va, et ce que la
> carte et la bibliothèque d'aujourd'hui en sont loin. **Le tirage des
> paires existe en essai** (`src/game/carteNeoRegles.ts`, derrière
> `?carte-neo`) ; la carte livrée, les salles et leurs dangers ne suivent
> pas encore. La carte est décrite dans
> [`carte-station.md`](carte-station.md), ce qu'une route met en jeu dans
> [`routes.md`](routes.md).

Chaque ligne porte son statut : **décidé** (le concepteur l'a dit),
**proposé** (avancé en réponse, pas encore validé), **mesuré** (un chiffre
relevé, avec sa date).

## Un mot d'abord : « mécanique » veut dire deux choses

Dans le code, la *mécanique* d'un tableau est sa **famille d'état** — le
chiffre du code atelier (0 eau, 1 glace, 2 vapeur, 3 toutes), celui que la
mini-carte tisse et que la pioche filtre. Dans ce document, une *mécanique*
est un **élément posé dans la salle** : l'éponge, le rideau, l'évent. Les
deux se croisent — la rangée fixe la famille d'état, le biome fixe les
éléments — et il faudra deux noms distincts le jour où le code portera les
deux.

## 1. La rangée fait l'état — décidé

| Rangée | Modules | Ce que les tableaux exigent |
| --- | --- | --- |
| **Haut** | T1, C1, P1 | une transformation en **glace, manuelle** |
| **Milieu** | T2, C2, P2 | **rien** : tout se résout en liquide |
| **Bas** | T3, C3, P3 | une transformation en **gaz, manuelle** |

Au milieu, la glace et le gaz restent permis à qui les possède — jamais
nécessaires (proposé : les verrouiller ôterait au joueur avancé une façon
d'exprimer sa maîtrise).

**La carte n'y est qu'à moitié.** La première colonne suit déjà la règle
(TRANSFO GLACE, AUCUNE TRANSFO, TRANSFO GAZ, deux cadenas d'orbe au départ
du hub). Mais depuis les nœuds 1 et 2, les coursives vers C1, C3, P1 et P3
sont libres : on entre au cryostat sans savoir geler. **Quatre cadenas
manquent** — un réglage de l'éditeur de carte, les types de coursive
`glace` et `vapeur` existent.

## 2. Les mécaniques et leurs rangées — décidé

Le schéma du concepteur (01/12) : seize mécaniques, chacune avec les
rangées où elle peut paraître.

| Mécanique | Haut (glace) | Milieu (liquide) | Bas (gaz) |
| --- | :-: | :-: | :-: |
| Aura froide (plaque froide) | ● | | tolérée |
| Rideau lamellaire | ● | | |
| Zone glace | ● | | |
| Évent | | | ● |
| Chaudière | | | ● |
| Surchauffeur | | | ● |
| Zone gaz | | | ● |
| Membrane | ● | ● | ● |
| Zone eau | ● | ● | ● |
| Hydrophobe | ● | ● | ● |
| Hydrophile | ● | ● | ● |
| Laser (cibles, portes, miroirs, rails) | ● | ● | ● |
| Éponge | ● | ● | ● |
| Vide | ● | ● | ● |
| Puits de gravité | ● | ● | ● |
| Courant | ● | ● | ● |

- **L'aura froide est tolérée en bas** (décidé) : presque tous les tableaux
  à gaz écrits en portent une, pour recondenser. Sans cette tolérance,
  aucun n'était éligible à la rangée du bas.
- **La membrane et la zone eau ne font rien au milieu** tant que tout s'y
  joue en liquide : un filtre que seule l'eau passe, une zone qui remet en
  eau. Elles ne se proposent donc qu'en haut et en bas (proposé).
- **La coupelle et le tir de glace** ne sont pas dans le schéma : laissés
  de côté. Ce sont les deux candidats si une quatrième colonne s'ouvre un
  jour (§6).

## 3. Deux mécaniques par biome — décidé ; la grille — proposée

Chaque biome présente **deux mécaniques**. Six salles par biome en donnent
trois par mécanique : la montrer, la varier, la combiner.

Le concepteur veut **une part d'aléatoire, cohérente avec les règles**
(décidé). La proposition :

- **La colonne 1 est fixe** — c'est l'école, elle doit rester la même pour
  qu'on apprenne.
- **Les colonnes 2 et 3 se tirent** à la graine de la run (ou du jour, pour
  la descente du jour). En haut et en bas, une paire vaut une mécanique
  **d'état** plus une mécanique **commune** ; au milieu, deux communes.
- **Trois garde-fous** : jamais deux fois la même paire dans une run ;
  chaque mécanique d'état sort au moins une fois dans sa rangée ; les zones
  forcées et le puits de gravité ne sortent pas avant la colonne 3.
- **La paire se lit sur la carte**, au survol du biome, avant de choisir —
  sinon l'aléatoire est une surprise subie, pas un choix de route.

La grille de référence — la colonne 1 telle quelle, les colonnes 2 et 3
comme exemple d'un tirage :

| | Colonne 1 (fixe) | Colonne 2 | Colonne 3 |
| --- | --- | --- | --- |
| **Haut** | rideau + hydrophobe | aura froide + membrane | zone glace + puits de gravité |
| **Milieu** | hydrophile + hydrophobe | laser + éponge | courant + vide |
| **Bas** | évent + surchauffeur | chaudière + membrane | zone gaz + zone eau |

Pourquoi ces paires : en haut, geler et rebondir pour passer le rideau,
puis la membrane qui oblige à refondre pendant que l'aura regèle, puis la
zone qui retire le pilotage et le puits qui courbe la trajectoire. En bas,
l'évent et le dash, puis la chaudière face à la membrane, puis un réacteur
qui impose ses états — la zone eau y remet en liquide, il faut se
revaporiser à la main et payer 20 % du volume à chaque fois, ce qui va à
son confinement +2.

**Les soutes passent à six salles** (décidé le 01/12, 16 h) : trois salles
ne suffisaient pas à présenter deux mécaniques, et le milieu est la seule
route d'un joueur sans orbe. La « voie courte » de `routes.md` §2.7
disparaît avec elles : le milieu ne paie plus en salles, il reste la voie
sûre.

## 4. Le nœud reprend sa colonne — décidé ; sa forme — proposée

Le tableau d'un nœud contient **jusqu'aux six mécaniques des trois biomes
de la colonne qui le précède** — pas seulement celles du biome qu'on vient
de traverser (décidé). Avec un tirage, il reprend ce qui a réellement été
tiré.

- **Le cumul s'arrête à six** (proposé) : douze au nœud 2 et dix-huit au
  nœud 3 seraient illisibles — la médiane des tableaux écrits est de trois
  éléments, seize sur quatre-vingt-huit en dépassent six (mesuré le 01/12).
  Les mécaniques des colonnes passées reviennent dans les biomes suivants,
  pas dans le nœud.
- **Le nœud doit garder une voie en liquide seul** (proposé). Les trois
  nœuds sont sur la rangée du milieu ; un joueur sans orbe y arrive, et le
  rideau ou l'évent le bloqueraient. La forme : trois voies parallèles, une
  par rangée, la liquide toujours praticable — « Les 3 voies » et
  « tryptique » sont déjà bâtis ainsi.
- **Le nœud est aussi un départ.** Après une vraie fin, on peut y commencer
  la run avec moins de ressources (bible du lore, §9) : une raison de plus
  de le borner à six.

## 4 bis. La glace se débloque au nœud 1 — décidé le 03/12 (11 h 45)

Jusqu'ici la glace ne venait pas de la run : l'orbe de solidification
s'achetait au marchand du hub contre de la mémoire, et le cadenas du hub
vers 1A le lisait. Elle arrivait quand la bourse le permettait, sans moment
à elle. Le concepteur veut la débloquer **au premier nœud** ; des trois
façons proposées, il a retenu celle-ci (carte de décision) :

- **Le nœud 1 donne l'orbe de solidification, une fois pour toutes.** Il
  est durable, comme l'orbe d'une cache : pris une fois par poste, gardé
  d'une run à l'autre.
- **Le tableau du nœud 1 devient la leçon de glace** : une zone forcée la
  fait goûter avant de la posséder, l'orbe attend à la sortie.
- **La première run passe par le milieu.** 1A (baie des échangeurs) reste
  sous cadenas tant que l'orbe n'est pas acquis ; le joueur prend la glace
  au nœud, et le cryostat, en 2A, s'ouvre aussitôt. Dès la run suivante,
  1A s'ouvre depuis le hub.
- **Rien ne bouge ailleurs** : le haut reste la rangée de la glace
  manuelle, la colonne 1 reste fixe, la grille des biomes est la même.

Ce que le choix entraîne — **fait le 03/12** (`src/game/leconGlace.ts`,
`src/game/orbeEveil.ts`), revu le même jour avec le concepteur (15 h 45) :

- **L'orbe de solidification quitte le marchand** (`ORBES_HORS_ETAL` dans
  `marchand.ts`), sinon le nœud n'offre plus rien à qui l'a déjà acheté.
  Les joueurs qui le tiennent déjà le gardent ; l'écran des mémoires dit
  « ORBE MANQUANT · AU NŒUD DES COURSIVES ».
- **Un nœud est un seul niveau** : la scène garde l'habillage du choix à
  trois portes (la mini-carte tissée), mais n'offre qu'une carte — la voie
  du milieu (`carteDuNoeud`). Vaut pour les trois nœuds.
- **Au nœud 1, tant que la glace manque, cette carte est la leçon de
  glace.** À la première run, le nœud 1 n'est pas l'examen de 1A : la
  leçon *présente* le rideau lamellaire — un rideau d'essai hors de la
  route (l'eau bute), un hublot d'essai hors de la route (on gèle sans
  risque), puis les rideaux de la route au cœur d'un hublot fendu qui
  impose la glace. Qui tient la glace retrouve au nœud son tableau
  ordinaire.
- **La salle est une géode à quatre trajets** (revue le 24/12, retour du
  concepteur : « il y a un seul chemin en général avec des cul de sac avec
  des bonus dedans, c'est dommage »). On contourne une gemme par-dessus ou
  par-dessous, un rideau dans chaque passage ; les deux se rejoignent au
  col de l'orbe, trop étroit pour la manquer ; puis deux galeries, l'une
  barrée d'un rideau **sans hublot** (la glace qu'on vient de gagner y
  sert tout de suite), l'autre libre, pour que personne ne reste bloqué.
  Les condensats sont sur les trajets, autant en haut qu'en bas.
- **La glace se prend en absorbant une orbe** posée passé le rideau
  (`LevelDef.orbeEveil`) : une sphère de givre rayonnante, plus grosse
  qu'une pastille de condensat, animée (halo, couronne de rais, flocon,
  paillettes). Bue, elle tisse la solidification sur-le-champ et joue sa
  cérémonie : le corps gèle de lui-même (1,4 s), revient en liquide, le
  bouton GLACE du cadran bat et rayonne, et la phrase « Transformation
  manuelle en glace débloquée » s'écrit lettre à lettre sur la paroi —
  dans le monde, pas dans un bandeau —, reste vive, puis demeure gravée,
  pâle, jusqu'à la sortie de la salle.
- **Au plan suivant, la voie du haut s'ouvre en image** : une lueur de
  givre court la coursive jusqu'au module qu'elle fermait (2A), le cadenas
  éclate, « ❄ VOIE OUVERTE » monte et s'éteint (`ChoixNeo.devoile`).
- **Le nœud 1 se reconnaît à son identifiant** (`N1`, comme le reste de la
  grille) et non à une donnée du module : une carte publiée depuis
  l'éditeur remplace `carteStation.json`, l'identifiant y est déjà.
- **Le cadenas N1 → 2A devient une formalité** : qui sort du nœud 1 tient
  l'orbe. Il ne sert plus qu'à qui commencerait la run plus loin.
- Pour essayer la salle seule : `?tableau=1&lecon=glace` (la cérémonie se
  joue, rien ne s'écrit aux registres).

Écartées : la glace regagnée à chaque run (1A ne serait plus jamais
jouable, la grille validée serait à refaire) ; le marchand et le nœud à la
fois (le moment perd son sens pour qui a acheté avant).

**Le gaz reste une question ouverte.** S'il se vend toujours au hub, 1C
s'ouvre avant 1A ; la symétrie serait de le donner au nœud 2 (proposé, sans
réponse).

## 4 ter. La vapeur se débloque au nœud 2 — décidé le 23/12 (17 h 14)

« ok pour la vapeur au second nœud ». La VAPORISATION suit la glace : elle se
gagne en route, une fois pour toutes, et ne s'achète plus chez l'Aîné. Qui
l'avait déjà (tissée, ou l'orbe en poche) la garde.

Le tableau s'appelle `N2-GAZ` (`src/game/leconVapeur.ts`). Il prend la place
du nœud de la deuxième colonne tant que la transformation manque, comme la
leçon de glace prend celle du nœud 1 ; `src/game/lecons.ts` décide laquelle
est due, et une seule porte s'en occupe dans `main.ts`.

Depuis le 24/12, la salle est une **turbine** : deux passages autour du rotor,
puis trois galeries, soit six trajets sans impasse. La première version était
une galerie droite, et le solveur y a montré un défaut : un nuage n'a pas
d'élan, il s'arrêtait contre la grille et s'y étiolait. Ce qu'elle fait
comprendre, dans l'ordre :

1. **Hors de la route, sans danger**, une grille d'essai où l'eau bute et une
   conduite d'essai où l'on devient nuage.
2. **On la subit.** Les pales du rotor sont des grilles, au cœur d'une conduite
   rompue : par-dessus ou par-dessous, le corps y passe en vapeur sans rien
   demander. La conduite souffle, et c'est ce courant qui le porte à travers.
3. **On la boit.** L'orbe d'éveil attend au col où les deux passages se
   rejoignent, ambre au lieu de givre. La boire donne la transformation et un
   goût de vapeur immédiat.
4. **On la commande.** Une galerie par état : une grille en haut (la vapeur),
   un rideau en bas (la glace du nœud 1), rien au milieu (l'eau). Aucune n'est
   obligatoire.

Voir la leçon sans jouer jusque-là : `?tableau=1&lecon=vapeur`.

## 4 quater. La première descente présente les mécaniques — décidé le 23/12 (22 h 33)

Rien ne s'impose : **aucune suite de salles fixe, aucune règle de tirage en
plus**. Le tirage de la Serre suit les règles de ce document, et chaque
mécanique se présente **à la première rencontre**, dans la salle où elle
tombe : une phrase au mur, une fois, jamais deux ensemble
(`src/game/priseEnMain.ts`, `LECONS_RENCONTRE`).

Trois défauts du tirage sont corrigés avec elle (`src/game/poule.ts`) :

- **une salle générée suit la règle du milieu** quand la bibliothèque tient
  la rangée : une salle écrite conforme la remplace, si elle tient aussi la
  rampe de difficulté. Faute de salle, la porte reste générée ;
- **une salle vue se reconnaît à son nom**, plus à son code : « L'ancrage »,
  « Le sas » et « Le sablier » portent tous 101, et en voir une écartait les
  deux autres ;
- **une salle de fin n'arrive plus au début** : la paire du biome passait
  avant la rampe, et « La noria » (303) tombait en quatrième salle. La salle
  du bon moment passe d'abord ; sans elle, la porte se génère.

Mesuré le 23/12 : **cinq** salles écrites du milieu conviennent à un
débutant (« Le berceau », « Le rebond », « L'ancrage », « Le sas »,
« Le sablier »). Les six salles de la Serre ne peuvent donc pas encore
être toutes écrites.

## 5. Trois colonnes, et l'antichambre regroupe tout — décidé

On démarre à **trois colonnes**. L'**antichambre** reste un biome unique,
traversé par tous, qui **regroupe toutes les mécaniques** — sa fiche de
biome dit déjà « toutes ». L'observatoire reste le terminal.

Une run compte 33 salles sur la carte livrée (30 par les soutes) : trois
biomes de six, trois nœuds d'un tableau, l'antichambre et l'observatoire
(compté sur `carteStation.json` le 01/12).

## 5 bis. Ce que la règle défait dans l'existant — décidé le 01/12 (16 h)

Quatre habitudes de la carte livrée contredisent la règle des rangées. Le
concepteur les a toutes tranchées.

- **Les dangers du milieu.** Entre 10 et 45 °C, une salle générée tire à
  pile ou face un hublot froid ou une chaudière (`climatDuModule`). L'aura
  froide n'appartient qu'au haut, la chaudière qu'au bas : au milieu, les
  dangers deviennent **l'éponge et le vide**.
- **Le laser des biomes « énigme ».** TRANSFO GLACE, CONDUITS, RÉACTEUR et
  l'antichambre posent une énigme au faisceau quelle que soit leur paire.
  Le laser est désormais une mécanique comme une autre : il ne paraît que
  **s'il est tiré**, et « énigme » ne veut plus dire que « sans danger ».
- **Les noms de la colonne 1.** TRANSFO GLACE, AUCUNE TRANSFO, TRANSFO GAZ
  disent une règle qui vaut maintenant pour toute la rangée. Ils prennent
  des **noms de lieux**, et la règle se lit une fois par rangée sur la carte
  (glace, liquide, gaz). Les noms eux-mêmes : décidés, ci-dessous.
- **L'antichambre.** Sa fiche la dit « une respiration avant le terminal ».
  Elle regroupe tout : c'est **l'examen général**. Son confinement reste à
  zéro pour compenser, sa description est à réécrire.

### Les noms — réalignés sur les douze biomes (01/12, 21 h 45)

Une première proposition (la glacière, les bassins, la serre en bas) est
**retirée** : entre-temps le concepteur a choisi **douze biomes**, quatre
par rangée, dessinés chacun comme un module entier vu en coupe (fil
« Créer les visuels des 12 biomes »). Les noms de la carte livrée qui n'y
figurent pas — TRANSFO GLACE, AUCUNE TRANSFO, TRANSFO GAZ, CONDUITS,
SOUTES — disparaissent.

Le repère : colonnes 1 à 3, puis 4 l'antichambre et 5 l'observatoire ;
rangées A (haut, glace), B (milieu, liquide), C (bas, gaz).

**L'affectation**, la colonne 1 fixe comme ses mécaniques — la place de la
grille entière est décidée (la serre à 21 h 51, le bas à 22 h 05, le haut
et le milieu à 22 h 25, le 01/12) :

| | 1 | 2 | 3 | En réserve |
| --- | --- | --- | --- | --- |
| **A — glace** | BAIE DES ÉCHANGEURS | CRYOSTAT | PUITS FROID | DORTOIR GELÉ |
| **B — liquide** | SERRE | STATION DE POMPAGE | LABORATOIRE | COLLECTEURS, INFIRMERIE |
| **C — gaz** | CHAUFFERIE | SALLE DES TURBINES | TOKAMAK | — |

- **Ce qui tient à l'emplacement, pas au nom** : le confinement +1 et la
  cache en 2A, le confinement +2 et la cache en 3C. Le cryostat garde
  donc ce qu'il portait ; le tokamak hérite du confinement +2 — une
  machine à confiner, le mot tombe juste.
- **La réserve sert l'aléatoire** : en colonnes 2 et 3, le biome d'une case
  peut se tirer parmi ceux de sa rangée, comme sa paire. La colonne 1 ne
  bouge pas.
- **Le bas monte en chaleur** : chaufferie, salle des turbines, tokamak.
- **Le réacteur sort de la liste** (demande du concepteur, 01/12, 21 h 56) :
  il doublait le tokamak, qui est déjà le réacteur à fusion du lore. La
  **salle des turbines** le remplace — le lieu de la vapeur — et le
  tokamak, point le plus chaud, passe en colonne 3. **Décidé le 01/12,
  22 h 05** (« ça me va ») : le bas est chaufferie, salle des turbines,
  tokamak. Les noms écartés : la fonderie, l'incinérateur, les tuyères.

**La serre reste en 1B** (décidé le 01/12, 21 h 51). Dans le jeu elle est
déjà faite : c'est le module du biome tempéré, donc de la rangée du milieu
(`render/module2d.ts`, le cylindre de culture, le vert que la charte lui
réserve). La liste des douze la rangeait en bas, côté gaz ; elle n'y va
pas. Rien n'est à refaire, et la paire fixe de la case, hydrophile +
hydrophobe, lui va — l'eau qui s'accroche, l'eau qui perle. Conséquence :
le bas n'a pas de réserve (chaufferie, salle des turbines, tokamak), le
milieu en a deux.

## 6. La quatrième colonne — écartée pour l'instant

Posée le 01/12, non retenue. Ce qu'elle coûterait, pour le jour où la
question revient :

- **en durée** : six salles et un nœud de plus, 40 salles au lieu de 33 ;
- **en mécaniques** : 24 cases au lieu de 18 — il manque une mécanique
  propre à la glace (trois pour quatre biomes) et une commune au milieu
  (sept utiles pour huit cases) ; la coupelle et le tir de glace les
  combleraient ;
- **en salles** : 72 au minimum au lieu de 54 ;
- **en lore** : trois nœuds de départ pour trois vraies fins — un quatrième
  nœud n'aurait pas de fin pour l'ouvrir.

Si elle revient, la piste était de **découper l'antichambre en trois
rangées** plutôt que d'ajouter une colonne : la run reste à 33 salles et
les trois nœuds gardent leur sens. Une colonne s'ajoute dans l'éditeur de
carte, sans toucher au code.

## 7. Où en est la bibliothèque — mesuré le 01/12/2026

Relevé sur les 88 tableaux de la branche `sauvegardes` (commit du 30/11),
dont 86 jouables (hors hub et mini-jeu), en lisant les éléments de chaque
tableau — la lecture est automatique, aucun étiquetage à la main.

- **Aucun tableau ne porte de biome** : les 88 sont universels.
- **Une salle est éligible à une rangée** si elle ne contient que des
  mécaniques permises dans cette rangée, et — en haut et en bas — au moins
  une mécanique d'état. Avec l'aura froide tolérée en bas : **12 au
  milieu, 25 en haut, 18 en bas**.
- **40 tableaux sur 86 mêlent glace et gaz** : ils ne vont à aucune
  rangée, mais aux nœuds et à l'antichambre.
- **Il faut 54 salles au minimum** (neuf biomes de six), davantage pour
  que les trois voies d'un rang offrent un vrai choix.
- **Le milieu est le plus pauvre**, alors qu'il est la seule route d'un
  joueur sans orbe.
- **Des mécaniques sans salle à elles** : le courant (0 salle éligible),
  la zone gaz (0), le puits de gravité (1), le vide (1). Tant qu'elles
  manquent, le tirage devrait les écarter.
- **Les salles générées ne connaissent que sept familles** de maillons
  (grille, rideau, membrane, porte, et, rail, nor — `FAMILLES_OPT` de
  `generateur.ts`) : ni l'éponge, ni le puits, ni le courant, ni la
  coupelle. Elles ne peuvent pas, en l'état, servir une paire quelconque.

### Ce qui manque, mécanique par mécanique

Le nombre de tableaux éligibles qui contiennent chaque mécanique, par
rangée (même relevé). Un tiret : la mécanique ne se tire pas dans cette
rangée.

| Mécanique | Haut | Milieu | Bas |
| --- | :-: | :-: | :-: |
| Rideau lamellaire | 11 | – | – |
| Aura froide | 17 | – | 13 |
| Zone glace | 4 | – | – |
| Évent | – | – | 10 |
| Chaudière | – | – | 11 |
| Surchauffeur | – | – | 4 |
| Zone gaz | – | – | **0** |
| Hydrophile | 11 | 8 | 7 |
| Hydrophobe | 13 | 5 | 7 |
| Laser | 9 | 5 | 5 |
| Éponge | 5 | **2** | 3 |
| Membrane | 5 | – | **2** |
| Zone eau | **2** | – | **0** |
| Vide | **1** | **1** | **1** |
| Puits de gravité | **1** | **0** | **1** |
| Courant | **0** | **0** | **0** |

En visant **quatre salles par mécanique et par rangée** (trois salles la
montrent dans un biome, et il faut un choix), il manque environ
**46 salles** : 13 au milieu, 12 en haut, 21 en bas (estimation à ce seuil,
pas une mesure).

**Pour réduire la facture** (proposé) : tant que leurs salles manquent, le
courant, le vide et le puits de gravité ne se tirent **qu'au milieu**. Il
reste alors environ **26 salles** à écrire : 13 au milieu (courant 4,
puits 4, vide 3, éponge 2), 2 en haut (zone eau), 11 en bas (zone gaz 4,
zone eau 4, membrane 2, éponge 1).

**Les nœuds.** Un tableau à trois voies par nœud, mais la paire de chaque
rangée est tirée : on ne peut pas écrire un nœud par tirage. Proposé : le
nœud s'assemble de **trois tronçons** (un par rangée, choisi selon la
mécanique tirée), le tronçon liquide toujours praticable. « Les 3 voies »
et « tryptique » en sont les modèles.

## 8. Le chantier — accordé le 02/12 à 0 h 42

Le concepteur a donné son accord pour commencer (« ok pour commencer le
chantier »). Le code ne se fait pas dans la branche de ce document : chaque
étape a sa branche issue de `dev` et sa PR. Restent proposés, sans
réponse, et donc à ne pas trancher en codant : la forme du tableau du
nœud, le cumul borné à six, les mécaniques réservées au milieu.

En deux temps, une PR vers `dev` par étape :

1. **Le tirage et son affichage** : les quatre cadenas manquants, la paire
   de chaque biome (fixe en colonne 1, tirée ensuite), sa lecture sur la
   carte, l'éligibilité d'une salle par son contenu.
2. **Les salles manquantes**, le milieu d'abord, et les tableaux des trois
   nœuds.
