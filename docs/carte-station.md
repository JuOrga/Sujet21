# La carte de la station — données, dessin, éditeur

> Le plan à routes ramifiées du §9 du document fonctionnel, parti du dessin
> du concepteur (handoff « Carte de la station », septembre 2026, copié dans
> `docs/carte-station/`) et refait le 15/09 pour que les routes se
> distinguent (voir « Les routes »). Douze modules, vingt et une coursives,
> cinq zones, des conditions d'accès selon l'état du sujet (eau · glace ·
> vapeur) et trois secteurs sous confinement supérieur (compté sur la carte
> livrée le 10/11).

> La MÉCANIQUE des routes — ce qu'une route met en jeu, où chaque paramètre
> se règle, les natures de salle et les pistes propres au jeu — est dans
> [`routes.md`](routes.md). Ici : la carte, ses données, son dessin, son éditeur.

> La PROGRESSION voulue depuis le 01/12/2026 — la rangée fait l'état, deux
> mécaniques par biome, le nœud reprend sa colonne — est dans
> [`mecaniques-biomes.md`](mecaniques-biomes.md). Elle n'est pas encore
> dans le code ni dans la carte livrée.

## Où sont les choses

| Fichier | Rôle |
| --- | --- |
| `src/game/carteStation.json` | **La source de vérité.** Ce que l'éditeur exporte, ce que le jeu lit. Rien de la carte n'est écrit en dur ailleurs. |
| `src/game/cartePartage.ts` | Le partage : la carte PUBLIÉE (magasin `/api/reglages`, domaine `carte`) joue pour tout le monde si elle est lisible et sans erreur ; la livrée reste le filet. |
| `src/game/carteStation.ts` | Le modèle : types, lecture (`parseCarte`), sérialisation à l'identique, vérification de fond (`verifieCarte`), et les questions pures — où passe une coursive (`traceLien`), quel module est atteignable, quelle couleur pour cette température. |
| `src/game/dessinCarte.ts` | Le dessin, en une chaîne SVG (`dessinCarteSVG`), et ce que le plan dit au joueur : l'état d'un module (`etatModule`), le cadre du jeu (`cadreCarte`), la légende (`legendeCarte`), le nom des coursives (`nomLien`). Pur : il sert à l'éditeur, à la cérémonie et à l'écran LA STATION. |
| `src/editor/carteOperations.ts` | Les gestes, purs : déplacer, redimensionner, lier, renommer, supprimer, l'historique. |
| `src/editor/editeurCarte.ts` | L'éditeur lui-même (DOM) : la barre, les listes, la scène, les formulaires, l'aperçu jeu. |
| `docs/carte-station/` | Le handoff du concepteur : le cahier, la maquette interactive (`.dc.html`, à ouvrir avec le runtime Claude Design — non inclus), les prompts d'assets. |

Les styles vivent dans `index.html` (blocs `#carte-editeur` / `.ce-*` pour
l'éditeur, `.cs-*` pour le dessin).

## Ouvrir l'éditeur

- En mode concepteur (`?dev`, ou sept tapes sur le numéro de version), le
  bouton **CARTE** de l'accueil.
- Ou directement : `?carte` dans l'URL.

## Les gestes

| Geste | Effet |
| --- | --- |
| clic sur un module / une coursive | le sélectionne ; le panneau de droite montre sa fiche |
| glisser un module | le déplace (centre aimanté à la grille, 8 px par défaut) |
| glisser un coin du module sélectionné | le redimensionne (le coin opposé ne bouge pas, 32 px minimum) |
| **Lier** (ou `L`, ou Maj + glisser) d'un module à un autre | trace une coursive du type choisi dans la barre |
| flèches (Maj : ×5) | déplace le module sélectionné d'un pas de grille |
| Suppr / Retour arrière | supprime la sélection (un module emporte ses coursives) |
| Ctrl+Z / Ctrl+Y | annule / rétablit — une étape par geste, pas par image |
| Échap | défait dans l'ordre : le geste en cours, l'outil, la sélection, puis l'écran |

Le panneau de droite édite tout le reste : identifiant (renommer suit
partout — coursives, décor, départ et objectif), nom, nature, zone,
silhouette, position, taille, température, description ; pour une
coursive, ses deux bouts, son type, son sens ; sans sélection, les règles
(départ, objectif, état initial), la scène, les zones et les **types de
coursive** (couleur, trait, coque, tirets, condition, badge).

Le panneau de gauche liste modules et coursives, et la **vérification** :
un identifiant en double, une coursive vers un module inconnu, un module
que nul ne peut atteindre, un objectif hors de portée, deux modules qui se
chevauchent, une halte avec des salles. Puis **les règles de route**
(`verifieRoutes`), celles que le générateur de carte de Slay the Spire
garantit à chaque acte, en attentions : au moins deux routes vers
l'objectif ; des routes à distance équivalente, à une salle près (§9.3) ;
jamais deux confinements supérieurs d'affilée ; un arrêt (halte ou cache)
sur chaque route. Cliquer un verdict sélectionne le fautif.

**Aperçu jeu** rejoue le comportement voulu in-game : le sujet part du
module de départ, seuls les modules au bout d'une coursive partant de sa
position sont accessibles, une coursive dont la condition n'est pas remplie
montre un cadenas et refuse l'accès, ENTRER avance, la coursive parcourue
s'efface à 35 %. On change l'état du sujet (eau · glace · vapeur) pour
vérifier que chaque route s'ouvre comme prévu.

## Faire évoluer la carte du jeu

1. Ouvrir l'éditeur, modifier — le document est retenu sur le poste
   (`localStorage`) d'une séance à l'autre.
2. **Exporter** : le navigateur télécharge `carteStation.json`.
3. Le déposer par-dessus `src/game/carteStation.json`, puis `pnpm test` :
   le fichier est relu par le test de `carteStation.spec.ts`, qui refuse une
   carte illisible ou avec une erreur de fond (objectif inatteignable…).
4. Commit, PR vers `dev`.

Le JSON s'exporte avec les mêmes clés dans le même ordre que le fichier du
dépôt : un export relu donne un diff vide, et un diff ne montre que ce qui a
changé. **Carte livrée** dans la barre ramène le document au fichier du
dépôt (annulable).

## Le modèle de données (`carteStation.json`)

- `scene` : la taille de la scène (2100 × 804 depuis le 16/09), le repère
  de tout le reste. L'éditeur la montre entière ; le jeu n'en cadre que ce
  qui se joue (voir « Lire le plan en jeu »).
- `zones[]` : `id`, `code` (« Z-02 »), `nom`, `couleur`.
- `types` : le libellé de chaque nature de module — `sas`, `jonction`,
  `combat`, `enigme`, `coffre`, `boss`, les trois HALTES sans salle,
  `economat` (la salle du Semblable, intercalée à l'entrée), `repos` (un
  choix, puis la carte se rouvre) et `don` (une bonbonne oubliée : on la
  prend), et `inconnu`, le **module « ? »** dont la nature ne se révèle
  qu'à l'entrée — économat, repos, don, cache, ou combat surchauffé (un
  cran de plus que le module n'en porte), tirée à parts égales, la même
  pour tous les postes un jour de descente du jour, gravée dans la
  sauvegarde (`revelations`). Ses `niveaux` ne jouent que s'il se révèle
  cache ou combat. Une carte d'avant ces natures ne les nomme pas : la
  lecture leur donne un libellé par défaut.
- `modules[]` : `id`, `nom`, `type`, `zone`, `x`, `y` (**le centre**),
  `w`, `h`, `temp` (°C), `forme` (`octogone` | `rond` | `octogone-dome`),
  `niveaux` (**un module est un biome** : le nombre de salles qu'on y joue
  avant que la carte ne s'ouvre à nouveau ; 0 pour un lieu sans salle,
  hub ou nœud), `biome` (le code du biome — `cryo`, `tempere`, `chaud`,
  `antichambre`, `observatoire` sur la carte livrée ; plusieurs modules
  partagent un biome, la pioche ne tirera que des tableaux qui le portent
  ou universels), `orbe` (optionnel :
  l'orbe que le module recèle — une cache), `cran` (optionnel, 0 à 3 : le
  **confinement supérieur** du §9.3, « plus difficile, plus généreux » —
  chaque cran monte la difficulté des salles du module d'un cran de rampe
  et multiplie la mémoire gravée à leur sas ; le dessin le marque « +1 »
  au coin du fût), `desc`.
- `liens[]` : `de`, `vers`, `type`. **Orientés** : le joueur avance de
  `de` vers `vers`. Une clé de `typesLiens`.
- `typesLiens` : par type, `couleur`, `epaisseur` (la ligne de route),
  `coque` (la largeur de la paroi), `tirets` (optionnel), `condition`
  (`null` = libre, sinon `orbe == solidification` — un id d'orbe, voir
  ci-dessous), `badge` (optionnel).
- `decor[]` : le non-jouable, ancré à un module — l'arc de coque
  (`coque-croissant`, deux courbes) et le télescope (`telescope-hubble`).
  Le télescope ne porte que son `ancrage` : il s'amarre de lui-même
  au-dessus de ce module, réduit, par un tube coudé (`amarrageTelescope`)
  — il suit donc un observatoire déplacé dans l'éditeur, et une carte
  publiée avec ses anciennes coordonnées se lit et les oublie. Les nervures et lumières de l'arc sont
  calculées sur ses courbes : l'arc peut changer de forme sans qu'on les
  refasse.
- `palette` : les couleurs du dessin.
- `regles` : `depart`, `objectif`, `couloirHub` (la règle en français),
  `temperatureCouleur` (des seuils, lus dans l'ordre : `<=0`, `<30`,
  `<60`, `sinon`).

**Les orbes d'essence de conscience.** Un cadenas ne lit pas l'état du
corps à l'instant : il lit un ACQUIS. Chaque orbe est une transformation ou
un état du cycle des mémoires (`src/game/cycle.ts`) — `fusion`,
`liquefaction`, `solidification`, `vaporisation`, `sublimation`,
`condensation`, `ionisation`, `deionisation`, et les états `solide`,
`liquide`, `gaz`, `plasma`. La liste `ORBES` de `carteStation.ts` est
dérivée du cycle : la carte ne la duplique pas. La vérification refuse une
condition qui cite un orbe inconnu. L'aperçu jeu coche les orbes acquis et
les cadenas suivent.

**Le trajet en niveaux.** `longueursTrajet` compte les salles du départ à
l'objectif, au plus court et au plus long ; la ligne de vérification de
l'éditeur l'affiche. La longueur d'une run n'est plus un réglage, c'est une
conséquence de la carte : sur la carte livrée, de 27 à 30 salles.

**La règle du hub.** « Un lien partant du HUB sort à
y = clamp(cible.y, HUB.y − 110, HUB.y + 110) ». Le 110 est h/2 − 36 pour
un fût de 292 : `traceLien` l'applique à tout module plus haut que large,
à chaque bout. Un second hub se comportera comme le premier.

## Les routes et les cinq biomes (16/09/2026)

![La carte livrée](routes/station.png)

La grande carte ne montre **que des biomes** — décision du concepteur du
16/09 : les haltes (économat, alcôve, bonbonne, cache) et le « ? » vivent
dans la mini-carte de chaque module (`voiesModule.ts`), jamais sur la
station. Le plan tient en **trois actes de six salles, une approche et un
terminal** — cinq biomes, dix-sept routes de trente salles, vingt-sept
par la voie courte des soutes :

```
HUB ─glace─ T1 TRANSFO GLACE ─┐ ┌ C1 CRYOSTAT (+1, cache) ┐ ┌ P1 PUITS FROID          ┐
HUB ─main── T2 AUCUNE TRANSFO ─┼─┼ C2 CONDUITS              ┼─┼ P2 SOUTES (3 salles)    ┼─ ANTICHAMBRE ─ OBSERVATOIRE (+1)
HUB ─vapeur T3 TRANSFO GAZ ───┘ └ C3 CHAUFFERIE            ┘ └ P3 RÉACTEUR (+2, cache) ┘
```

- **Chaque module ouvre sur deux ou trois du suivant**, jamais la même
  paire que son voisin : la route diverge dès la première porte. Le
  survol d'un module éteint ce qu'il ferme, et dit ce qu'on y trouvera.
- **La symétrie est cassée** (le concepteur, 16/09) : la voie froide paie
  tôt (le cryostat, cran 1 et sa cache), la voie chaude paie tard et gros
  (le réacteur, cran 2 et sa cache), la voie du milieu paie en salles (les
  soutes, trois au lieu de six). L'antichambre respire, le terminal est
  sous confinement pour tout le monde. Jamais deux crans d'affilée : la
  vérification y veille, et tolère trois salles d'écart entre les routes
  (`ECART_ROUTES_MAX`).
- **Les caches** viennent de l'orbe du module (`orbe`) : la mini-carte du
  cryostat et du réacteur pose un nœud cache, une fois par poste.
- **La scène fait 2100 × 804** ; l'arc de coque ne bouge pas (le HUB reste
  à x = 263), l'observatoire et le télescope glissent à droite.

## Lire le plan en jeu (10/11/2026)

Revue de lisibilité faite sur une page d'aperçu qui monte le vrai dessin
dans les vrais styles (le jeu complet ne se rend pas dans le navigateur
sans tête de l'environnement d'analyse). Ce que le plan doit dire sans
qu'on survole : **où suis-je, où puis-je aller, pourquoi pas ailleurs, où
est l'objectif.**

- **Le cadre** (`cadreCarte`). La scène fait 2100 × 804 pour loger le
  télescope et l'arc de coque ; le jouable n'en occupe que les deux tiers.
  Cadrée entière, elle tombait à 0,58 dans la cérémonie d'un écran de
  1280 × 800 : un nom de module à 6,3 px. Le jeu cadre les modules, leurs
  étiquettes et leurs plaques (110 de marge sur les côtés, 14 en haut et
  en bas) ; le décor **déborde** du cadre. Mesuré après : nom 11,3 px,
  température 9,8 px, module de 84 px. Le télescope, posé à droite de
  l'observatoire à pleine taille, en sortait : depuis le 11/11 il s'amarre
  au-dessus de l'observatoire, à 0,45 fois sa taille, entier dans le cadre.
  La scène garde ses 2100 de large ; son tiers droit est désormais libre
  dans l'éditeur.
- **L'état d'un module** (`etatModule`), une seule lecture pour le dessin,
  l'étiquette d'accessibilité et les fiches :

  | état | ce que le plan montre |
  | --- | --- |
  | `ici` | bord blanc, plaque « VOUS ÊTES ICI », le fût pulse |
  | `joignable` | allumé à la teinte de sa zone, sa coursive s'épaissit et coule |
  | `verrou` | cadenas, nom en gris, coursive fixe (elle ne coule pas) |
  | `retour` | allumé : le module par où l'on repart d'un cul-de-sac |
  | `traverse` | coche, corps à 70 % |
  | `plus-loin` | corps à 60 % : encore sur une route qu'on peut prendre |
  | `ferme` | corps à 30 %, nom à 45 % : plus aucune coursive n'y mène |

  L'objectif porte la plaque « OBJECTIF » et reste allumé. Les coursives
  qui partent d'un module hors de portée tombent à 20 % et perdent leur halo.
- **Le socle.** Les coursives vont de centre à centre, donc passent sous
  chaque module : un socle plein les cache, seul le corps s'éteint dessus.
- **La légende** (`legendeCarte`) est bâtie depuis la carte — seulement ce
  qu'elle montre — et s'affiche sur les deux écrans. Les coursives s'y
  nomment pour le joueur (`nomLien` : voie principale, voie secondaire, le
  badge pour une coursive à orbe), jamais par leur clé de données.
- **Le petit écran** (≤ 700 px de large, ou tactile de moins de 620 px de
  haut) : le plan garde une hauteur lisible et **défile** dans son cadre,
  ouvert sur le module courant. **Au doigt**, le premier toucher vise un
  module (fiche, route, ce qui s'éteint), le second y entre
  (`game/porteArmee.ts`, `viseePuisEntree`).

Laissé au concepteur : la teinte d'un module joignable reste celle de sa
ZONE (vert, givre, bleu, violet selon la colonne) — la maquette le veut,
mais « joignable » change donc de couleur à chaque acte ; et les noms
« TRANSFO GLACE », « AUCUNE TRANSFO », « TRANSFO GAZ » disent une règle
d'accès plus qu'un lieu.

## La conception retenue (concepteur, 03/09/2026)

1. **Un module = un biome = un ensemble de niveaux.** Le nombre de salles
   par module se règle dans l'éditeur (`niveaux`) ; le nombre de modules
   aussi, en en ajoutant sur la carte. L'extension se fait en ajoutant des
   modules à la suite.
2. **Au bout des niveaux du module, la carte s'ouvre.** Le joueur choisit le
   module suivant parmi ceux au bout d'une coursive partant de sa position.
   Le module choisi s'agrandit à l'écran et présente les vignettes de ses
   salles, comme le choix actuel en trois vignettes : un seul écran, deux
   temps.
3. **Les tableaux portent un code de biome**, ajouté à la nomenclature
   atelier moment · mécanique · difficulté (101, 223…). La pioche ne tire que
   des tableaux du biome du module. Depuis le 16/09 les modules se
   **regroupent** en cinq biomes (`biomes` dans le JSON : un nom et la
   mécanique favorite — la glace en cryo, la vapeur en chaud, « toutes » en
   antichambre) ; un tableau encore marqué d'un code de module (« C1 »)
   suit le biome de ce module (`biomeEffectif`), rien n'est à réétiqueter
   pour qu'il joue. Le biome **pèse au tissage** de la mini-carte : une
   part réglable des voies prend sa mécanique favorite, jamais les trois
   d'un rang.
4. **Les cadenas sont des barrières durables.** Une coursive glace ne
   s'ouvre que si l'orbe de solidification est acquis — celui-là se gagne
   au **nœud 1**, sa leçon de glace le rend déjà tissé (03/12,
   [`mecaniques-biomes.md`](mecaniques-biomes.md) §4 bis). Les autres
   orbes s'achètent au **marchand du hub** contre de la mémoire (la monnaie durable ; le
   condensat, lui, est perdu à la fin de la run), et se trouvent aussi en
   run. Le marchand vend également d'autres améliorations durables. L'écran
   des mémoires dépense les orbes pour tisser les transformations.
5. **Les caches** (S1b, S3b) restent un bonus sans règle arrêtée — un orbe
   trouvable au fond du cul-de-sac est la piste naturelle.
6. **La longueur d'une run découle du trajet** et des niveaux par module.

## La descente pilotée par la carte (`src/game/descenteCarte.ts`)

- **L'état** : `carteRun = { module, niveau, visites }` — le module où l'on
  joue, les salles déjà franchies dedans, les modules traversés. Il s'écrit
  dans la sauvegarde de run et se relit à la reprise (une sauvegarde d'avant
  la carte repart du départ).
- **Au sas de lancement**, la carte s'ouvre dans la cérémonie : le premier
  module se choisit sur le plan. Au bout des salles d'un module, **le
  bilan du module** passe d'abord (`mbMontreBilanModule`) : ses salles et
  leur régime, le volume livré, puis ce qu'il a rendu en condensat, en
  mémoire, en paliers de maîtrise, en instruments et en orbes — le compte
  est tenu dans `run.recolte` (`game/recolte.ts`), remis à neuf à chaque
  entrée de module et écrit avec la sauvegarde. Puis la carte se rouvre
  (un module sans salle la rouvre sans bilan). Un module fermé dit l'orbe qui manque (et secoue la scène), un
  module hors de portée dit qu'aucune coursive n'y mène. **Survoler un
  module joignable projette** la route la plus courte qui en part jusqu'à
  l'objectif (`projectionDepuis`) : modules et coursives s'allument, les
  modules que cette porte ne permet plus de joindre s'éteignent, et la
  fiche — trois lignes de hauteur fixe, pour que la carte ne bouge pas —
  dit le module, ce qu'on y trouve, et la route : « ouvre ensuite PUITS
  FROID ou SOUTES · au plus court (allumé) : 24 salles jusqu'à
  OBSERVATOIRE · 2 confinements sur cette route ». Le module élu
  s'agrandit (la scène zoome sur lui), puis ses salles arrivent en
  vignettes — le choix habituel de la voie, titré du nom du module et de la
  salle dans le module. Un nœud (module sans salle) rouvre la carte aussitôt.
- **La longueur d'une run** n'est plus le réglage du plan de voie : c'est
  `longueurRun()` — salles franchies + salles restantes du module + plus
  court chemin en niveaux jusqu'à l'objectif. Le plan de voie garde tout le
  reste (rampe, moments, postures, pioche) et reçoit cette longueur
  (`planEffectif()`). L'écran LA DESCENTE, lui, simule toujours avec sa
  propre longueur : c'est un banc, pas la run.
- **La fin de l'expédition** : le module objectif, épuisé.
- **Une cache n'est pas un piège.** D'un module d'où l'objectif est hors
  de portée (un cul-de-sac), la carte offre le **retour** vers le module
  d'où l'on vient — le dernier traversé qui y mène par une coursive, pas
  la cache qu'on quitte. La vérification de l'éditeur signale chaque
  module d'où l'objectif est hors de portée (la carte livrée n'en a plus).
- **Un module traversé est épuisé pour la run**, au retour comme par une
  coursive ordinaire : ses salles ne se rejouent pas (ni leur mémoire), la
  carte se rouvre aussitôt.
- **La nature du module commande la salle** (`postureDuModule`) : un
  COMBAT place ses dangers en fréquents (sauf les premiers rangs sans
  danger, la leçon du début) et n'a pas d'énigme au faisceau ; une ÉNIGME
  n'a aucun danger et une énigme au faisceau ; une CACHE a toujours sa
  cachette ; le terminal et les haltes laissent l'auto. **Le cran** monte
  la difficulté du rang d'autant (`difficulteSousCran`, borné à 9) et
  multiplie la mémoire gravée au sas par 1 + cran (`primeMemoire`) ; le
  titre du choix de salle et la fiche de la carte l'annoncent.
- **La température fait le climat** (`climatDuModule`) : sous 10 °C les
  dangers des salles générées sont des hublots fendus (le froid), dès
  45 °C des chaudières (le chaud), entre les deux le pile ou face d'avant.
  Le climat voyage dans le code de la salle (option `climat`, bits hauts
  du suffixe `~`) : un ancien code se décode inchangé. Une route froide
  se joue en glace, une route chaude en vapeur — la route est le build.
- **Les haltes** : entrer dans un module `economat` ferme la cérémonie et
  intercale la salle du Semblable tout de suite (`economatForce`) ; à sa
  sortie, la carte se rouvre. Quand le plan porte un économat,
  l'intercalation automatique de mi-descente se tait — c'est la route
  qui décide. Entrer dans un module `repos` ouvre l'ALCÔVE dans la
  cérémonie (`offresRepos`) : un repos profond (+5 % d'essence maximale, jusqu'au plein), de la réserve
  (+0,5 L en bonbonne) ou du condensat (+40 cL), une seule des trois, les
  offres sans effet grisées ; puis la carte se rouvre. Un module `don`
  offre une bonbonne oubliée (+0,5 L, ou +40 cL de condensat si la
  bonbonne est pleine). Un module `inconnu` se révèle à l'entrée
  (`reveleInconnu`) et se joue sous sa nature (`moduleCourant` rend le
  module révélé) ; le plan le dessine ensuite sous cette nature.
- **La mini-carte à voies** (`src/game/voiesModule.ts`) : à l'entrée d'un
  module de N salles, N rangs sur trois voies se tissent depuis une graine
  (la descente du jour en donne une par module, la même pour tous les
  postes ; sinon le poste en tire une, écrite dans la sauvegarde). Chaque
  nœud est une salle décidée d'avance — mécanique, figure ou non, tableau
  du pool ou générée — et mène tout droit, plus une voisine une fois sur
  deux. Les portes d'un rang sont les nœuds que celui qu'on vient d'ouvrir
  annonce (`portesDuRang`) : on choisit une porte en voyant où elle mène,
  la grille se dessine au-dessus des portes (`dessinMiniCarteSVG`), viser
  une porte allume son nœud. La salle ne se fabrique qu'à l'ouverture ; un
  nœud du pool sans tableau jouable se génère avec sa mécanique. Salles
  générées coupées au plan, la mini-carte est LA MÊME (mêmes nœuds, mêmes
  mécaniques, mêmes figures) : seule la source change, chaque porte pioche
  un tableau déjà écrit de la mécanique de son nœud, jamais deux fois le
  même dans un choix. Sans tableau de cette mécanique : sous « générer si
  le pool manque » (l'ordinaire), la porte se génère et LE MANQUE SE NOTE
  sur le poste (`src/game/manques.ts`, l'écran LA DESCENTE le montre avec
  l'inventaire du pool par biome × mécanique × moment) ; coupé, elle
  pioche une autre mécanique. Sans graine (un outil, une sauvegarde
  d'avant), le choix historique tient : trois générées et le pool en
  quatrième.
- **Les salles ÉVÉNEMENT** (`src/game/evenements.ts`) : un nœud sur trois
  environ, passé le premier rang du module, n'est pas une salle mais une
  RENCONTRE — aucun tableau à jouer, un écran dans la cérémonie. La porte
  ne dit pas laquelle : l'événement se tire à l'ouverture parmi ceux que la
  run n'a pas encore vus (la descente du jour en donne le même à tous les
  postes). Chaque rencontre porte un lieu, du lore, et deux ou trois
  offres ; une offre peut avoir PLUSIEURS ISSUES pesées — le joueur voit
  qu'il parie. Les effets sont un vocabulaire court (`EffetEvenement`) que
  `appliqueEffets` traduit en leviers réels : réserve, condensat, mémoire,
  échantillon de secours, **essence maximale** (le sacrifice : le volume
  avec lequel le corps naît à chaque salle, jamais sous
  `ESSENCE_PLANCHER`), instrument embarqué, **contrepartie** (une carte qui
  coûte — `CONTREPARTIES` d'`instruments.ts`, jamais proposée au tirage
  d'un palier), orbe, révélation des « ? », confinement promis à la salle
  suivante. Une rencontre consomme son rang comme une salle.
- **La pioche suit le biome** : un tableau qui porte un `biome` ne se
  propose que dans le module de ce biome ; un tableau sans biome est
  universel (la bibliothèque n'est pas encore réétiquetée) ; une salle
  générée prend le biome du module. Le champ `biome` d'un tableau se lit et
  s'écrit avec le tableau (levelIO), l'éditeur de tableaux ne l'expose pas
  encore (étape 4).
- **Les orbes, en attendant les orbes** (`orbesDuCycle`) : un orbe est tenu
  pour acquis quand la transformation qu'il nomme est tissée au cycle des
  mémoires, et un orbe d'état quand une transformation qui y mène l'est.
  L'étape 3 remplacera cette lecture par l'inventaire réel.
- **L'écran LA STATION** lit la carte : position, modules traversés,
  coursives ouvertes ou sous cadenas, fiche du module visé, légende tirée
  des types de coursive. Les anciens `station.ts` et `planStation.ts`
  (le plan linéaire à six modules) ne sont plus importés.
- **Les outils** (`__expedition`, files d'essai) lancent une run sans
  carte : elle entre d'office par la première coursive ouverte et joue la
  salle 1 comme avant.

## Ce qui reste à faire

Dans l'ordre, une PR vers `dev` par étape :

1. ~~Le JSON de la carte : niveaux par module, code de biome, condition lue
   sur les orbes. Éditeur mis à jour.~~ Fait.
2. ~~**La descente pilotée par la carte**~~ Fait — voir ci-dessous.
3. ~~**Les orbes**~~ Fait — voir ci-dessous.
4. ~~**Le champ biome dans la planche et l'éditeur de tableaux**~~ Fait —
   voir ci-dessous. L'étiquetage lui-même est un choix de conception par
   salle : il se fait dans la planche, les compteurs disent où il manque.
5. ~~**Retirer** `src/game/station.ts`, `planStation.ts` et
   `station.spec.ts`~~ Fait — retirés avec le codex refait, sur accord du
   concepteur.

## Étiqueter les tableaux par biome

- **Dans la planche** : un menu « biome » sous chaque carte (universel, ou
  un module de la carte de la station), enregistré dans la bibliothèque
  partagée comme le code. En tête, un filtre par biome avec le **compte de
  salles** par module : un compteur à zéro, en rouge, est un biome vide —
  le module n'aura que des salles générées et universelles. L'ordre de jeu
  (◀ ▶, glisser) ne se règle que sur la vue TOUTES : un rang n'a de sens
  que dans la liste entière.
- **Dans l'éditeur de tableaux** : la ligne « Biome » sous le code, même
  liste. Un tableau créé ou retouché sort étiqueté.
- **La liste des biomes** vient de `carteStation.json` (`biomesDeCarte`) :
  un module ajouté dans l'éditeur de carte apparaît dans les deux. Un
  tableau dont le biome n'est plus sur la carte garde son étiquette,
  marquée « plus sur la carte ».
- **Les tableaux livrés** (dans le code, `level.ts`) ne passent pas par
  la planche : pour en étiqueter un, l'ouvrir dans l'éditeur et
  l'enregistrer dans la bibliothèque — la copie de bibliothèque prime sur
  le livré du même code.

## Les orbes d'essence de conscience (`src/game/marchand.ts`, `records.ts`)

- **L'inventaire** vit dans les registres (`records.orbes()`), durable
  comme la mémoire. `acheteOrbe` (mémoire → orbe, atomique),
  `tisseAvecOrbe` (l'orbe quitte la poche, le lien se grave),
  `gagneOrbe` / `videCache` (une cache ne se pille qu'une fois par poste),
  `reinitialiseCycle` rend les orbes, plus la mémoire.
- **L'écran des mémoires** ne dépense plus de mémoire : une transformation
  se tisse avec SON orbe. La ligne dit « ORBE EN POCHE » ou « ORBE
  MANQUANT · 15 AU MARCHAND » — « AU NŒUD DES COURSIVES » pour la
  solidification, qui n'est plus à l'étal (`ORBES_HORS_ETAL`) ; le nœud 1
  la donne tissée d'un geste (`recoitTransfo`). Le prix d'un orbe est le `cout` de la
  transformation dans `cycle.ts` : une seule table de valeurs.
- **Le marchand** (`#marchand`, `src/game/ecranMarchand.ts`, la vue pure
  dans `marchandVue.ts`) : le Semblable du comptoir, peint sur la maquette
  « Marchand v2 » du concepteur. Le voile s'ouvre au hub au contact de
  l'étal (la boîte qui englobe ses alcôves, élargie de 140 unités), ou
  depuis la régie en mode concepteur. Trois rayons, tous payés en
  mémoire : les orbes (transformations non mystères, hors solidification), les **améliorations
  durables** (`AMELIORATIONS` : réserve élargie +0,5 L, second échantillon
  +1 vie, soupape de secours, flair de cachette, et le **froid intérieur** :
  se changer en glace partout, zones imposées et chaudières comprises —
  `src/game/gelPartout.ts`, fermé tant que la solidification manque), les
  provisions du comptoir (les mêmes que les alcôves). Le rail des rayons
  à gauche, l'étal au centre (filtre TOUS / ABORDABLES / ACQUIS), la fiche
  de l'article à droite avec le bouton d'achat. À la manette
  (`padEcran.ts`, le même schéma que le codex) : croix ou stick pour
  parcourir, LB/RB pour changer de rayon, A pour acheter, X pour le
  filtre, B pour quitter — au clavier, flèches, Q/E, ⏎, F, Échap ; la
  légende en pied le dit dans la langue de ce qui a la main.
- **Les caches** : un module de la carte porte un champ `orbe` (éditeur :
  « Orbe recelé »). Quand le module est épuisé, l'orbe est pris — une fois
  par poste, jamais sous un outil de conception. Sur la carte livrée, S1b
  recèle la sublimation et S3b la condensation : deux valeurs par défaut, à
  changer dans l'éditeur.
- **Les cadenas** lisent `orbesAcquis()` : les orbes en poche, plus ce que
  le cycle tient (une transformation tissée vaut son orbe, un état atteint
  vaut le sien).
- Les vignettes bitmap par module (`docs/carte-station/assets-prompts.md`)
  si l'on quitte le tout-vectoriel — le champ `img` de la maquette n'est pas
  repris dans le JSON tant qu'elles n'existent pas.

## La nouvelle carte, en essai (`?carte-neo`)

Le 01/12, le concepteur trouvait le plan « grossier », « pas très jeu
vidéo », et voulait une refonte complète avec les règles du jour
([`mecaniques-biomes.md`](mecaniques-biomes.md)) — **mais pas encore en
remplacement**. Elle vit donc à côté : `?carte-neo` dans l'adresse charge
`src/carteNeo/page.ts` À LA PLACE du jeu (voir `amorce.ts`), sans monter le
moteur. La carte du jeu n'en est pas touchée.

| Fichier | Rôle |
| --- | --- |
| `src/game/carteNeoRegles.ts` | Pur : les seize mécaniques, la colonne 1 fixe, le tirage des colonnes 2 et 3 à la graine sous les garde-fous du document, ce qu'un nœud et l'antichambre reprennent, le cadenas par rangée. |
| `src/carteNeo/scene.ts` | La peinture, en canvas 2D : ciel, charpente, cuves animées par rangée, coursives qui charrient la lumière, volume, dépôt. |
| `src/carteNeo/page.ts` | L'état d'une run d'essai, la fiche du survol (la paire de mécaniques), les gestes (souris, doigt, flèches + Entrée), le pupitre ESSAI. |

Paramètres utiles : `graine=…` (rejoue les mêmes paires), `orbes` (glace et
gaz acquis), `fins=1..3` (départs plus loin), `depot` (un dépôt attend).
Le cadenas se lit ici par la RANGÉE, à chaque colonne ; la carte livrée ne
cadenasse encore que les deux sorties du hub.

## La nouvelle carte, dans le jeu (01/12/2026)

Le concepteur a validé l'essai (« c'est bien ») et demandé qu'il **remplace**
le plan du jeu. Depuis, le plan de la cérémonie, la mini-carte des modules et
l'écran LA STATION sont la carte peinte ; l'ancien plan SVG (`dessinCarte.ts`)
ne sert plus qu'à l'éditeur de carte et de **repli**.

| Fichier | Rôle |
| --- | --- |
| `src/carteNeo/enJeu.ts` | La carte montée dans le jeu : `CarteEnJeu` (plan, plongée, mini-carte, retour d'une salle, sortie par le sas), `carteCompatible` (le repli), `cielDeCeremonie` (le ciel du plan derrière les autres étapes). |
| `src/carteNeo/biomes.ts` | La coque 2D du biome (celle qu'on voit autour d'une salle, `render/module2d.ts`) cuite en fond de la mini-carte, et son aperçu dans la baie de chaque module du plan. |
| `src/carteNeo/descente.ts` | Le zoom station → module → tableau. En jeu, son `jeu` (PontDescente) remplace tout ce que l'essai simulait. |
| `tools/banc-carte-neo/` | Le banc : la carte pilotée par une fausse run, sans le moteur (`/tools/banc-carte-neo/index.html` sur le serveur de développement). |

**Qui décide quoi.** La carte ne décide rien : `main.ts` lui donne les
coursives offertes (`choixModules`, cadenas et départs plus loin compris), le
tissage du module (`miniCarteDuModule`, dépôt compris), le chemin joué et les
portes qu'il a fabriquées (`propositionsVoie`). Elle rend la main par deux
appels : `entre(id)` quand le volume est arrivé au module (→ `entreModuleRun`),
`ouvre()` quand il est à la porte et que le zoom sur le tableau est fait (la
même suite qu'un clic sur une porte d'avant : la trace, la prime, le dépôt,
puis `fermeMiseEnBonbonne` et `avanceSalle`, ou `ouvreNoeud` pour une halte).

**L'enchaînement.** Plan → le volume file dans la coursive → on plonge par la
baie du module → mini-carte, le biome derrière → une porte : le zoom montre
son tableau, la salle se charge. Au retour de la salle (bilan, versement,
tirage : inchangés), la mini-carte revient EN DÉZOOMANT du tableau joué ; après
une halte, sans détour. Le module traversé, son bilan, puis le volume gagne le
sas et l'on remonte au plan. « Moins d'animations » saute chaque transition.

**Les trois passages, câblés dans `main.ts` (01/12/2026, le soir).** La
première intégration montrait la carte mais pas ses transitions : le banc et
la page d'essai les jouaient, le jeu non (« il n'y a pas les belles
transitions […], j'ai vu apparaître l'ancien système pendant une
transition »). Trois nœuds, que `src/carteNeo/enJeu.spec.ts` relit dans la
source de `main.ts` :

- **Plan → module.** `entreModuleRun` ne ferme plus la carte
  (`mbCartes(gardeCarte)`) : fermée puis rouverte, elle ne se savait plus
  « sur le plan » et montrait le module d'un bloc, sans la plongée.
- **Porte → salle.** La carte ne se coupe plus, elle **rend l'écran**
  (`CarteEnJeu.rendEcran`) : le dernier tableau peint reste à l'écran, sorti
  du voile de la cérémonie, le jeu charge sa salle dessous, et la carte
  s'efface en fondu (0,55 s) une fois trois images rendues
  (`retiensEcran` / `leveEcran`). Pour que les deux images se superposent,
  le tableau se cadre comme le plan d'ouverture de la caméra
  (`cadreSalle(…, true)`, `PART_PLAN_OUVERTURE`), ses pièces prennent leur
  vraie forme (`contoursPiece`) et se dressent comme dans le moteur
  (`reliefPiece` — sans quoi chaque paroi se voyait en double, 10 à 22 px
  d'écart sur un 1280 × 720). Une halte s'ouvre par le même zoom et le même
  fondu.
- **L'ancienne transition du moteur ne joue plus** dès que la carte peinte
  est active (`restart` : `lanceTransition2d`, l'ancien module en 2D qui
  tient l'écran puis plonge, ne sert plus que sous `?carte-ancienne` ou une
  carte incompatible). Une salle chargée sans passer par une porte (descente
  reprise) s'ouvre sur son plan large.

**Le module autour de la salle parle la langue de la carte (01/12/2026, plus
tard le même soir).** En dézoomant d'un tableau, le moteur montre la coque du
biome — la même que derrière la mini-carte — mais il y peignait encore SON
réseau : tubes droits à angles, pastilles à écusson, cellules barrées. Retour
du concepteur : « ce n'est plus vraiment en accord, surtout les chemins et les
icônes ». Désormais, dès que la carte peinte est celle du jeu,
`peintModule2d` reçoit une `grille` (`carteNeo/grilleJeu.ts`) qui prend la
place de ses tubes et de ses cellules, et cette grille est peinte par
`peintGrille` (`carteNeo/module.ts`) — le geste même de la mini-carte, qui
passe par lui elle aussi. Deux poses, un seul dessin : il ne peut plus y avoir
deux langues.

- Ce que le jeu montre est la mini-carte **telle qu'on la retrouvera en
  sortant de la salle** (`vueDeRetour`) : chemin joué plein, portes du rang
  suivant allumées, le reste éteint. La salle jouée tient la place de son
  caisson, à taille réelle ; ses coursives s'arrêtent sous ses bords.
- Les nœuds tombent sur les rangs et les voies de la coque (`poseEnJeu`,
  testé contre `miseEnPage`). Une salle plus haute que large **pousse** les
  caissons de son rang : le pas des voies était réglé pour les petites
  cellules d'avant.
- La toile du jeu est une image arrêtée (`fixe`) : ni pouls, ni chevron, ni
  pastille. Le flou des ombres suit la finesse de la toile (`flou`).
- Le repli (`?carte-ancienne`, carte publiée non livrée) garde l'ancien
  réseau, avec l'ancien plan : chacun reste entier dans sa langue.
- Le banc : `tools/banc-module2d/capture.cjs toile sortie.png "biome=chaud&neo=1"`.

**Sept modules ont leur visuel à eux (02/12/2026).** Les dix modules entiers
des biomes (assets-ia §40) remplacent, pour sept emplacements de la carte, la
coque du moteur derrière la mini-carte et l'aperçu dans la baie de la
station. `carteNeo/visuels.ts` dit quel emplacement prend quel visuel — une
table fixe, que le tirage des colonnes 2 et 3 remplacera ; les codes de biome
de la carte livrée (cryo, tempere, chaud…) continuent de régler le jeu.

- L'image se pose par ses repères, son rang 0 sur le premier rang de la
  grille (`geometrieBiome`, cinquième argument). Un module plus court que
  l'image se pose en son milieu ; un module plus long garde la coque du
  moteur.
- Le module se montre ENTIER : le cadre (`planModule`, `monde`) prend la
  boîte du contenu de l'image, moins 90 unités qui peuvent passer sous le
  titre. Le voile qui détache les caissons est cuit dans l'image, en fondu.
- L'image est décodée et réduite hors de la boucle (`createImageBitmap`),
  demandée pendant qu'on lit le plan pour les modules qu'on peut choisir :
  trois au plus à la fois, jamais les dix.
- **En jeu aussi, autour de la salle** (02/12, la nuit) : le premier
  branchement s'arrêtait à la carte, et en dézoomant d'un tableau du Cryostat
  on voyait encore la dorsale givrée du moteur, pas les silos qu'on venait de
  quitter. Le module autour de la salle jouée est désormais LA MÊME IMAGE
  (`render/module2dImage.ts`, `miseEnPageImage`) : la toile du moteur devient
  la boîte de l'image, la salle tombe sur la case de son rang et de sa voie,
  la grille de la carte se pose dessus comme avant. Mêmes sept modules, même
  tri que derrière la mini-carte (`visuels.ts`, `visuelEnJeu`) ; la Serre, la
  Chaufferie, les nœuds, l'antichambre, l'observatoire et le repli
  `?carte-ancienne` gardent la coque montée de pièces. L'image entière
  (27 Mo décodée) n'est gardée que pour le module en cours ; tant qu'elle
  n'est pas décodée la toile ne porte que la grille, et si elle manque la
  coque du moteur revient.
- **Ce que l'image ne tient pas : le gros plan.** Rendue à 320 px par largeur
  de salle, elle s'agrandit dès qu'on se rapproche — douce là où la coque
  montée restait nette (mesures dans assets-ia §40 : 1,4 fois autour d'une
  salle haute en vue de jeu ; une salle large en plein écran ne laisse voir
  que deux liserés du module). La grille, elle, se repeint à la finesse de
  l'écran. Pour le voir sans le jeu :
  `node tools/banc-module2d/capture.cjs toile sortie.png "biome=cryo&neo=1&teinte=haut&visuel=cryostat"`.

**Vérifier dans le vrai jeu, sans carte graphique.** Le banc ne passe pas par
`main.ts` : il ne voit pas ces nœuds. Pour les voir, jouer la vraie partie
sans tête en neutralisant les appels de dessin WebGL (la logique tourne alors
en temps réel), conduire la descente par les manœuvres du pupitre
(`__pupitre('hub-principal' | 'valider-salle' | 'valider-module')`) et filmer
image par image sous une horloge virtuelle ; ne rallumer le moteur que pour
les images où l'on veut voir la salle rendue (~30 s l'image en 1280 × 720).

**Les gestes** passent par des boutons transparents posés sur la toile, un par
module ou par nœud : la manette (`navigueMenu`), le clavier, le doigt (premier
toucher : la fiche ; second, ou son bouton : on y va) et la lecture d'écran
marchent sans règle à part. La fiche ne prend aucun geste : posée à côté du
module visé, elle couvrait son voisin.

**Le repli sur l'ancien plan.** La carte peinte place ses modules par leur
identifiant (`placeDe`) : elle ne sait peindre que la carte livrée. Une carte
publiée qui ajoute ou renomme un module, des portes sans voie de tissage, ou
l'adresse `?carte-ancienne` gardent le SVG et les portes en vignettes. Dans
ce cas seulement, le moteur rejoue sa transition d'arrivée d'avant.

**Ce que la fiche d'un module dit en jeu** : ce que le jeu sait (nature,
salles, « on y trouve », route, dépôt), PAS les paires de mécaniques de
l'essai (`carteNeoRegles.ts`, `tirePlan`) — le jeu ne tire pas encore ses
salles d'après elles. `?carte-neo` les montre toujours.

**La fluidité.** Pendant que la carte couvre l'écran, le tableau dessous
n'est plus rendu (`main.ts`, autour de `renderer.render`). Le ciel posé
derrière les autres étapes est figé, peint trois fois à l'ouverture.

**Les à-coups du choix d'un tableau (02/12/2026).** Retour du concepteur sur
l'aperçu commun : « il y a des à-coups lors du chargement du tableau quand on
fait le choix du tableau suivant sur la mini-carte ». Mesuré dans le vrai jeu
sans tête (1280 × 720, rendu logiciel, traces de Chromium), trois causes :

- **Le module se repeignait en direct pendant le zoom dans la baie** (et
  pendant le dézoom du retour) : ses caissons agrandis jusqu'à vingt fois, leur
  coque recuite à chaque palier — de 55 à 235 ms par image dans la Serre,
  jusqu'à 296 dans le Cryostat, pour ~30 à l'arrêt. Il est désormais FIGÉ EN
  PHOTO comme la station l'était déjà pendant la plongée
  (`carteNeo/cliche.ts`, partagé par les deux zooms) : l'écran entier, plus
  les abords de la baie, peints par tuiles pendant que le volume gagne la
  porte. Au retour, le tableau tient l'écran une dizaine d'images, le temps de
  la photo. Mêmes conditions : 20 à 45 ms par image pendant le zoom.
- **La toile du module se peignait deux fois** pour un module image : sans
  son image (pas encore décodée), puis avec — et la seconde, 547 ms, tombait
  pendant le fondu de la carte. L'image se demande dès que la mini-carte du
  module s'ouvre (`annonceImageModule`), et la carte attend son décodage
  avant de s'effacer.
- **La fenêtre fine se repeignait pendant le plan d'ouverture** (75 ms en
  plein fondu, puis 77 à l'arrivée de la plongée) : elle attend maintenant la
  fin de l'ouverture (`suisVueModule2d`).

Reste le chargement de la salle lui-même (peinture et envoi de la toile du
module : 470 à 550 ms sans tête) : il se passe derrière le tableau immobile
que la carte laisse à l'écran.

**La netteté du module autour de la salle (02/12/2026).** « Les fonds de
biome ne sont clairement pas assez nets » : l'image entière, rendue à 320 px
par largeur de salle, était agrandie de 1,4 à 3,6 fois autour de la salle
jouée. Chaque module a désormais un rendu deux fois plus fin, livré en tuiles
(assets-ia §40) : `module2dImage.ts`, `demandeFinesse`, ne charge que les
tuiles de la fenêtre fine peinte autour de la salle (et de celle qui suit la
vue), et `main.ts` repeint cette fenêtre seule quand elles sont arrivées. La
carte attend ces tuiles avant de s'effacer : la repeinte (~420 ms sans tête)
se fait derrière elle. Derrière la mini-carte, l'image entière suffit (elle
y est réduite).

**La taille des caissons (02/12/2026).** « Un peu trop gros », avec « un mix
en taille entre celle de la nouvelle version et celle de l'ancienne » :
`CAISSON` passe de 128 × 94 à 108 × 79, soit 48 % du pas d'un rang, entre les
57 % des premiers caissons et les 39 % des tuiles de l'ancienne mini-carte.

**La case d'une salle (02/12/2026, second retour).** Le caisson et son icône
avaient rétréci ensemble ; le concepteur voulait le CONTENANT plus petit
« sans réduire les icônes, ou alors les faire différents afin qu'on ne
confonde pas avec les modules du vaisseau », et sans les étiquettes « 1-H »,
« 2-M »… Une salle de la mini-carte n'est donc plus un caisson de la
station : c'est une case à elle (`module.ts`, `peintCaseSalle`), un écran
de 79 × 59 (35 % du pas) cerclé de la teinte de la salle, deux bornes où
les coursives se branchent, sans tôle, sans roues, sans bandeau de feux ni
code au pochoir. Sa baie (`BAIE_SALLE`, 67 × 47, au centre) garde la taille
de celle des caissons de 108 × 79, l'icône aussi ; on y voit la même salle
qu'avant (`modules.ts`, `peintBaie`, sortie de `peintCaisson`). Les trappes
des haltes et des rencontres se resserrent (rayon 30 au lieu de 39,5),
leur icône garde ses 26. La mini-carte et le module autour de la salle
jouée lisent la même taille.

## Zoomer et faire glisser la vue pendant le choix (02/12/2026)

Demande du concepteur : « il faut pouvoir permettre le zoom et dézoom dans la
station et la mini-map quand on fait les choix ». Le plan et la mini-carte se
cadrent pour tenir entiers ; sur Steam Deck ou téléphone, les caissons y sont
petits. Une **loupe** (`src/carteNeo/loupe.ts`) se pose par-dessus le cadrage :
grossissement de 1 (tout voir) à 3, jamais de vide au-delà des bords.

| Geste | Effet |
| --- | --- |
| molette | grossit ou réduit autour du pointeur ; dans un module, une fois revenue au cadrage entier, elle remonte vers la station comme avant |
| glisser (souris, doigt) | déplace la vue ; un glisser de plus de 8 px ne choisit rien |
| pincer à deux doigts | grossit autour du milieu des doigts |
| `+` / `−` | grossit ou réduit au centre |
| manette | stick droit : glisser ; RT / LT : grossir / réduire (comme la caméra du jeu) |

Tout ce qui lit la caméra passe par la loupe : la peinture, les boutons posés
sur les modules et les salles (déplacés sans être refaits, pour que la visée de
la manette tienne), la fiche, le foyer de la plongée et la photo du zoom dans un
tableau. La loupe du plan revient à 1 à chaque ouverture de la carte, celle de
la mini-carte à chaque module. Le module entier d'un biome se recharge plus fin
quand on s'en approche. Mesuré sur le banc sans tête (1280 × 800) : médiane
~20 ms par image pendant le geste, comme à l'arrêt.

## La station vivante, la Terre de jour (02/12/2026)

Demandes du concepteur : « comment faire pour que la station paraisse en
mouvement ? et qu'elle soit mieux intégrée dans le fond. De même j'aimerais
voir avec la Terre plutôt que de nuit ».

- **La Terre de jour** (`src/carteNeo/terre.ts`) : la carte du jour du jeu
  (`public/assets/terre-jour.webp`, 2048 × 1024, tirée de `terre.webp`
  sans son alpha de villes, `tools/ciel/prepare-terre-jour.py`) projetée sur un vrai globe, vu d'orbite, éclairé
  par le Soleil en haut à droite ; un tour en dix minutes. La calotte se
  calcule pixel par pixel sur une petite toile (960 px au plus), par tranches
  d'un huitième à chaque image : ~1 à 2 ms par image sans tête au lieu de
  ~6 ms d'un bloc. Sans atmosphère (fin liberté), la roche nue.
- **Le mouvement** : la station flotte de quelques pixels (par la caméra, pour
  que boutons et fiche suivent ; figée pendant une plongée, dont la photo se
  reprendrait sinon à chaque image), les trois couches d'étoiles défilent à
  des vitesses différentes et suivent le flottement à rebours, sept débris
  passent en tournant. Les feux de navigation des pointes existaient déjà.
- **La lumière** (`scene.ts`, `eclaireStation`) : ombre à l'opposé du Soleil,
  Soleil chaud, fixe, bleu renvoyé par la Terre sur les flancs du bas. Le
  reflet qui glissait le long des coques en quarante secondes a été retiré
  le 02/12 : il passait en barre claire sur les aperçus des biomes. Uniquement des
  mélanges qui MULTIPLIENT (multiply, color-dodge) : en lumière ajoutée, le
  voile éclaircissait le ciel et son bord dessinait un cadre. Coût mesuré sans
  tête (rendu logiciel, 1280 × 800, densité 2) : ~7 ms par image ; sur une
  carte graphique, ces mélanges sont pris en charge par elle.
- Le banc (`tools/banc-carte-neo/`) charge désormais les pièces de la carte
  (`<base href="/">`) : il peignait jusqu'ici une station sans tôle.

## Le fond commun : la Terre entière, le Soleil fixe (02/12/2026, soir)

Le concepteur a voulu le MÊME fond partout (hub, tableaux, plan de la
station) et a retenu le « fond C » (voir `docs/ciel.md`, *Le fond commun*).
Sur la carte, cela remplace ce qui précède :

- **le ciel** (`scene.ts`, `Ciel`) pose la toile composée du hub
  (`render/fondCompose.ts` : les étoiles ESO sobres et la nébuleuse de
  l'étape), au pixel près la même. Les trois couches d'étoiles qui
  défilaient sont retirées : le fond, infiniment loin, ne bouge plus ; les
  débris et la poussière, proches, gardent leur parallaxe ;
- **la Terre** (`terre.ts`) est ENTIÈRE, à droite (`disqueTerre`), vue du
  même satellite que dans le hub, sous le même Soleil fixe en haut à gauche,
  avec les mêmes formules (jour, terminateur, brume, roche nue sans
  atmosphère). Elle ne tourne plus : elle se calcule une fois par taille
  d'écran (et quand l'atmosphère part), en huit tranches, puis n'est qu'une
  image posée. La calotte qui tournait en dix minutes est retirée ;
- **la lumière de la station** (`eclaireStation`) vient du même Soleil, en
  haut à gauche, l'ombre en bas à droite, et la Terre renvoie son bleu sur
  ce qui passe devant elle. La station se peint désormais sur **sa propre
  toile transparente** (`enJeu.ts`, `peintCoucheStation`), éclairée seule
  en `source-atop`, puis posée sur le ciel : posée sur tout l'écran, la
  lumière ternissait et bleuissait la Terre, qui est maintenant DERRIÈRE la
  station. Le `source-atop` règle aussi la photo de la plongée (plus de
  masque recopié) et le halo clair qu'un multiply laissait autour des lueurs
  douces.
- **le coût** : mesuré sur le banc sans tête (rendu logiciel, 1280 × 800,
  densité 1, médiane sur 90 images) aux quatre étapes, 34 à 43 ms par image
  avant, 33 ms après : la Terre posée en image et le fond composé une fois
  font plus que compenser la toile ajoutée pour la station.

## Lire la station sur Steam Deck (03/12/2026)

Retour du concepteur sur Steam Deck (1280 × 800) : « la station est petite
et difficile à lire. Mini-map aussi. » Mesuré : le plan entier y tombait à
0,68 px par unité (un nom de module à 7 px, sa température à 6 px) parce que
la largeur commande — le plan est 3 fois plus large que haut. La Serre, dans
la mini-carte, mettait une case de salle à 40 px et son « SALLE 1 » à 5 px.

- **Le cadre serré** (`scene.ts`, `MONDE_SERRE`, `SEUIL_SERRE` = 0,8 px par
  unité). Sous ce seuil, le plan se cadre du bord du croissant au télescope,
  rentré au-dessus de l'observatoire : +12 % sur un Deck. Les panneaux du hub
  débordent à gauche. Au-dessus du seuil (un PC de 1920 de large), rien ne
  change.
- **Des tailles de texte en pixels** (`tailleLue`) : 12,5 px pour un nom,
  10,5 px pour la température, 10 px pour « SALLE n » dans la mini-carte, au
  cadrage de base (jamais d'après la loupe ni la plongée, sinon le texte
  changerait de taille dans le monde). Une plaque sombre sous le nom dans le
  cadre serré (les nuages de la Terre l'effaçaient), un texte qui s'éteint
  moins que le corps du module.
- **La mini-carte** (`descente.ts`, `cadreDuModule`) : sur un petit écran,
  le module se cadre sur sa coque et 120 unités d'abords (`PlanModule.serre`)
  quand son image est bien plus large ; une seule règle pour la caméra et la
  finesse des cuissons. La Serre gagne ~30 %. Un module qui remplit déjà
  l'écran (la Baie des échangeurs) ne gagne que ses étiquettes.
