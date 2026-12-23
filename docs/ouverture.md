# L'ouverture — la prémisse à l'écran (lore M5)

> **05/12/2026.** L'ouverture (`CINEMATIQUE_ESSAI`, `src/game/cinematique.ts`)
> est **réécrite** sur le script choisi par le concepteur : un prologue et
> quatre séquences, puis un zoom muet sur le volume. 26 planches, **montées
> sur « A Harmonic Minor »**, la chanson qu'il a choisie le même jour : 174 s,
> la longueur du morceau (§3). Toutes les images existent :
> celles qui manquaient ont été fabriquées pour ce montage (§4), aucune
> n'attend le concepteur. Une vraie planche déposée sous le même nom dans
> `public/assets/cine/` les remplace sans toucher au code.
>
> **Le soir du 05/12**, retouché encore : l'ouverture **présente l'étoile**
> avant sa mort (HD 7521, l'étoile errante, §2), « l'obscurité n'est pas
> venue », « le second soleil », le compte à rebours **peint en direct**
> qui **défile d'une année** (§2 ter), le hublot refait par le concepteur
> (le volume derrière la buée, plus de méduse), et les planches passées
> en **2560 × 1440** (§4).

>
> **23/12/2026.** L'ouverture est **un film en 3D** (§6), plus une suite
> d'images fixes : même script, même chanson, mêmes instants. Seule la scène
> des enfants change : une **ville sans nuit**, puis **la foule sur les
> toits**. Les planches restent dessous, pour les répliques, les sauts, et
> comme images de secours.

## 1. Pourquoi l'ouverture change (05/12)

L'ouverture du 29/11 racontait la prémisse en petites phrases qui
énonçaient des faits (« Il y a neuf ans, une étoile errante a frôlé le
système solaire. »). Le concepteur la jugeait juste sur le fond, pas sur la
manière. Il a demandé :

- **de l'émotion et des phrases amples**, pas seulement de petites
  phrases ;
- que la menace **s'explique**, et joliment : la supernova envoie d'abord
  sa **lumière**, qui chasse la nuit, puis sa **matière**, un front qui
  mettra dix ans à venir ;
- que l'ouverture **s'arrête à la fin de la séquence IV**, sur le miroir
  qui manque, puis **un zoom sur le volume**, sans un mot. La suite du
  script (la cuve, l'éveil, l'amarrage manqué, le départ) « en dit
  beaucoup trop » : elle n'est pas montée ;
- que le compte à rebours **ne donne ni heure, ni minute, ni seconde** :
  au début, on sait l'année, le mois, le jour. La seconde, c'est le
  télescope qui la donnera.

Une voix sans nom raconte au volume sa propre naissance. Le prologue
reprend deux phrases de la première version du script (« Vous ne vous en
souvenez pas. » / « À l'époque, vous n'étiez que de l'eau. »). Le soir du
05/12, le concepteur a écrit lui-même le début de la séquence I : l'étoile
est présentée par son nom, « une étoile errante comme il en existe partout
dans l'univers. À une différence près, elle est venue mourir à une
année-lumière de notre berceau. » Son nom est un nom de catalogue, comme en
portent les étoiles qu'on n'a jamais regardées de près : **HD 7521**, qu'il
a choisi parmi les propositions ; il cache le 21. C'est un nom de fiction :
aucune vérification n'a été faite qu'une vraie étoile le porte.

LE DÉPART (la reprise courte, rejouée à chaque run) n'est **pas** touché.
C'est désormais le seul endroit où l'on voit le couloir et le sas.

## 2. Le déroulé — 26 planches

Le joueur peut toujours toucher pour avancer, ou maintenir pour tout
passer. La colonne « à » donne l'instant de la chanson où la planche
commence ; chaque coupe tombe sur un temps du morceau (§3). Deux planches
d'une même image alternent zoom avant et zoom arrière : la seconde reprend
à l'échelle où la première s'arrête, la coupe ne saute pas.

| # | à | Planche | Mouvement, fondu, son | Réplique |
| --- | --- | --- | --- | --- |
| | | **Prologue : le noir** | | |
| 1 | 0:00,00 | `noir` | fixe, fondu noir | Vous ne vous en souvenez pas. |
| 2 | 0:03,76 | `noir` | fixe, une goutte | À l'époque, vous n'étiez que de l'eau. |
| | | **I. La nuit où il a fait jour** | | |
| 3 | 0:07,34 | `etoile` HD 7521, l'étoile errante, son arc de choc devant elle | zoom avant, fondu noir | Voici HD 7521, une étoile errante comme il en existe partout dans l'univers.<br>À une différence près, |
| 4 | 0:14,86 | `etoile-mourante` la même étoile qui se dérègle, gonflée, coupe franche | zoom arrière | elle est venue mourir à une année-lumière de notre berceau. |
| 5 | 0:19,48 | `premisse-1` la Terre de nuit, qui ne sait pas encore | zoom avant, fondu noir | La lumière de son explosion nous est parvenue un an après sa mort. |
| 6 | 0:24,46 | `blanc` le flash, 2 s, la montée du premier sommet | fixe, coupe franche | *(muette)* |
| 7 | 0:26,49 | `premisse-2` les deux soleils | panoramique vers le haut, **fondu blanc** | Ce soir-là, le Soleil s'est couché comme il le faisait depuis que le monde est monde.<br>Et pourtant, l'obscurité n'est pas venue. |
| 8 | 0:37,66 | `ville-sans-nuit` les fenêtres qui s'éteignent, les oiseaux, la basse rentre | zoom avant, fondu noir | Pendant des semaines, il n'y a plus eu de nuit. Les villes ont éteint leurs lumières, et les oiseaux ont chanté à minuit. |
| 9 | 0:46,20 | `toits` la foule montée sur les toits | zoom arrière | Et sur les toits, tous savaient ce que le second soleil annonçait. |
| | | **II. Ce qui vient derrière** | | |
| 10 | 0:51,92 | `noir` | fixe, fondu noir | « Ce n'est pas la lumière qui nous inquiète. » |
| 11 | 0:56,18 | `noir` | fixe | « C'est ce qui vient derrière. » |
| 12 | 0:59,03 | `premisse-3` le front | zoom avant, fondu noir | Car un soleil qui meurt envoie deux vagues. La première est sa lumière, qui court plus vite que tout.<br>C'est elle qui avait chassé la nuit. |
| 13 | 1:08,95 | `premisse-3` | zoom arrière | La seconde est sa matière, un front mince et dense, plus large que le ciel. Elle avance bien plus lentement.<br>Elle mettrait dix ans à venir jusqu'à nous. |
| 14 | 1:20,28 | `premisse-3` | zoom avant, un souffle | En quelques minutes, elle emportera tout l'air du monde : le bleu du ciel, le vent, et le souffle de chaque être vivant. |
| 15 | 1:28,76 | `rebours-fond`, compteur **09 11 28** (ans, mois, jours) | zoom avant, fondu noir | Ce jour-là, l'humanité a appris à compter à rebours. |
| | | **III. Contre une étoile** | | |
| 16 | 1:33,72 | `rebours-fond`, compteur **09 11 28 > 08 11 28** : il défile d'une année | fixe, fondu noir | *(muette)* |
| 17 | 1:36,44 | `premisse-1` | zoom arrière, fondu noir | Alors, pour la première fois de leur histoire, les humains n'ont plus formé qu'un seul peuple, sous un seul ciel. Et c'était ce ciel qu'il fallait sauver. |
| 18 | 1:47,52 | `premisse-4` le tokamak | zoom avant, fondu noir | Ils ont tout mis en commun, jusqu'à leurs rêves d'enfants. Et contre une étoile, ils ont allumé des étoiles. |
| 19 | 1:55,98 | `premisse-5` le bouclier | zoom arrière, fondu noir | Autour de la Terre, ils ont tissé un bouclier de plasma, qui ne pourra s'allumer qu'une fois, et quelques instants seulement. |
| 20 | 2:05,21 | `premisse-5` | zoom avant | Trop tôt, il s'activera devant un ciel vide. Trop tard, il n'y aura plus rien à protéger. |
| | | **IV. L'œil** | | |
| 21 | 2:12,26 | `rebours-fond`, compteur **02 01 19** | zoom avant, fondu noir | Ils savaient quel jour le front arriverait.<br>Mais un jour, c'est trop long : il leur fallait la seconde. |
| 22 | 2:20,03 | `approche-5` le module Méduse, son télescope au loin, le sommet final | zoom avant, fondu noir | Là-haut, ils ont bâti la station, cœur battant du bouclier, et au bout, un télescope qui leur donnera cette seconde. |
| 23 | 2:28,74 | `approche-6` le hublot, le volume derrière la buée | zoom avant, la buée | Il ne lui manque qu'un miroir. Un miroir comme personne n'en a jamais fait. |
| | | **Le zoom sur le volume** | | |
| 24 | 2:34,53 | `ouverture-1` la cuve, le dernier coup : la musique retombe | zoom avant, fondu noir | *(muette)* |
| 25 | 2:41,38 | `volume-1` deux fois plus près | zoom avant | *(muette)* |
| 26 | 2:46,00 | `volume-2` 3,2 fois plus près, dans le silence d'avant la dernière houle | zoom avant, une goutte | *(muette)* |

Un `<br>` marque **un sous-titre de plus dans la même planche** : il
remplace le précédent à l'écran, sur la même image (§2 bis).

Quelques partis pris :

- **L'étoile d'abord, sa lumière ensuite** (plans 3 à 5). On la voit
  vivante, seule, filer entre les étoiles ; on apprend qu'elle est venue
  mourir près de nous, et d'une coupe franche elle se dérègle sous nos
  yeux ; puis on est sur la Terre de nuit, qui ne sait pas encore, quand
  sa lumière arrive. L'explosion ne se montre pas : elle se
  devine au flash. L'arc rouge devant l'étoile (un arc de choc, le gaz
  qu'elle comprime en filant) dit « errante » sans un mot.
- **Les adultes savent** (plans 8 et 9). Le concepteur, le 05/12 : « tout
  le monde savait que le front de matière allait arriver ». Les draps
  cloués aux fenêtres et la radio qui rassurait (« cette lumière ne
  présente aucun danger ») sont partis. Le dessin d'enfant qui les avait
  remplacés est parti à son tour le 23/12 (le concepteur : « change la partie
  avec les enfants, c'est un peu nul ») : tout le monde est sur les toits,
  tout le monde sait, et l'astronome ne révèle rien, il dit tout haut ce
  qu'ils redoutent.
- **La réplique du miroir tombe sur le hublot**, derrière lequel luit la
  cuve : l'image répond avant que le joueur ne comprenne. Le montage
  muet qui suit finit de répondre, sans le dire.
- **La goutte** ouvre et ferme l'ouverture : « vous n'étiez que de
  l'eau », puis le volume de tout près.
- **Les compteurs sont le panneau du hub**, le même que le joueur verra
  sur la paroi en arrivant, avec les cases de l'heure à « -- ». Ils sont
  peints en direct, et le deuxième défile d'une année (§2 ter).
- **`premisse-6` n'est plus montrée** : c'était un brouillon dessiné au
  calcul. La station est le module Méduse vu du dehors (`approche-5`) ;
  depuis le 05/12 au soir, on y voit aussi le télescope, au loin, que la
  réplique annonce.

## 2 bis. Les sous-titres

Demandé par le concepteur le 05/12, après la mise en ligne :

- **Une ligne vide dans le texte d'une planche commence un sous-titre de
  plus.** Il prend la place du précédent, qui s'efface juste avant, sur la
  même image et le même mouvement. La planche se partage entre ses
  sous-titres au prorata de leur temps de lecture (`horaireBlocs`). Trois
  phrases noyées au bout d'un long sous-titre y ont gagné leur poids :
  « À une différence près, », « Et pourtant, l'obscurité n'est pas
  venue. », « C'est elle qui avait chassé la nuit. », « Elle mettrait dix
  ans à venir jusqu'à nous. »
- **Les mots paraissent un à un**, au lieu du sous-titre entier d'un
  coup : 30 caractères par seconde, deux fois plus vite qu'on ne lit (le
  montage compte 15), pour que la phrase finisse d'arriver bien avant
  qu'on ait fini de la lire (à 20, elle venait trop lentement). Un sous-titre court en temps accélère pour être entier
  au moins 1,2 s avant de s'effacer (`horaireMots`). Le premier attend
  0,35 s que l'image s'installe, comme l'ancien fondu.

Tout est posé d'avance en CSS (un délai d'animation par mot,
`poseSousTitres` dans `cinelecteur.ts`) : rien à minuter, et un toucher
qui change de planche remplace le tout. La table de montage le rappelle
sous le champ TEXTE.

## 2 ter. Le compte à rebours, peint en direct

Demandé par le concepteur le soir du 05/12 : le compteur doit « défiler
d'une année de plus avec une animation sur le passage d'un chiffre à
l'autre ». Une image figée ne roule pas, et peinte d'avance en 1600 × 900
puis agrandie, elle était floue.

- Une planche porte un champ **`compteur`** : `09 11 28` (arrêté sur 9 ans,
  11 mois, 28 jours) ou `09 11 28 > 08 11 28` (il roule de l'un à l'autre).
  Le lecteur le peint sur une toile posée sur l'image de fond
  (`rebours-fond`), à chaque image, par **la vraie fonction du hub**
  (`dessinePanneauRebours`) : net à toute taille d'écran, et il zoome avec
  l'image.
- **Le défilement** (`compteurCine.ts`) : le compteur descend d'un jour à
  la fois, comme un vrai. Il attend 0,35 s que le fondu se lève, s'emballe,
  puis freine et se pose 0,5 s avant la fin de la planche, le temps qu'on
  lise l'année. Les jours tournent trop vite pour se lire, les mois tombent
  un à un, l'année bascule une fois. Un mois y compte trente jours : c'est
  un affichage, et une année tombe juste (360 jours).
- **Le passage d'un chiffre à l'autre** : chaque chiffre qui change roule,
  l'ancien glisse vers le bas hors de sa case et le nouveau arrive d'en
  haut ; ceux qui ne changent pas restent posés.

## 3. La musique : « A Harmonic Minor »

Le concepteur l'a choisie le 05/12 (Suno, 2 min 54, fichier livré tel
quel dans `masters/sound/a-harmonic-minor.opus`). Elle est **la seule
musique** de l'ouverture : les lits de la cuve et la ponctuation du flash,
montés avant elle, sont retirés. Les quatre bruitages restent (la goutte
deux fois, le souffle, la buée).

**Ce que le morceau fait**, mesuré (librosa, enveloppe au quart de
seconde) : une intro douce sans percussion jusqu'à 7 s ; la basse entre
vers 11 s ; un premier sommet à 26 s, puis un creux ; la basse rentre à
37,7 s ; un long plateau jusqu'à 140 s ; le sommet final, le plus fort à
151 s ; une chute nette à 155 s ; un quasi-silence vers 166 s ; une
dernière houle sombre qui s'éteint à 174 s. Pulsation : environ 85 à la
noire (un temps toutes les 0,71 s).

**Le calage.** Les grands moments du récit sont posés sur ces changements
(l'étoile à 7,34 s, la Terre de nuit à 19,48 s, le flash à 24,46 s, le blanc qui s'ouvre sur le
second soleil à 26,49 s, au plus fort du premier sommet, la ville
sans nuit à 37,66 s, la station à 140,03 s, « un miroir » à 148,74 s, la cuve sur le
dernier coup à 154,53 s, le volume au plus près à 166 s). Entre ces
points, chaque coupe est placée **sur un temps** du morceau, en
équilibrant le temps de lecture : environ 15 caractères par seconde, plus
0,9 s pour que le texte paraisse (l'ancienne ouverture : 12, plus une
seconde). Le texte passe donc un peu plus vite qu'avant : c'est la
longueur de la chanson qui le décide.

**Dans le jeu** (`cinelecteur.ts`, `Soundtrack.chanson`) :

- le lecteur attend la chanson sur le noir (2,5 s au plus), puis la
  première planche part avec la première note ;
- chaque planche finit à **l'instant du morceau** que donne la somme des
  durées, lu sur l'horloge du son et pas sur la montre : si la page passe
  en arrière-plan, le son se suspend et les planches l'attendent ;
- un toucher passe à la planche suivante **et y reprend la chanson** :
  l'image et le son restent calés ;
- son coupé, ou fichier absent : le montage se déroule à la montre, aux
  mêmes instants, en silence ; une chanson arrivée en retard rejoint le
  montage là où il en est ;
- le temps de la chanson, les lits de la cuve se taisent ; ils reviennent
  quand elle s'arrête.

Une autre cinématique peut se monter sur une chanson : la table de
montage a un champ **CHANSON**, qui affiche le total des durées face à la
longueur du morceau. Le fichier joué est `public/sound/a-harmonic-minor.mp3`
(stéréo, 128 kbps, 2,66 Mo, calé à la sonie des musiques de l'accueil :
-22,6 LUFS contre -22,7 pour « Sauve la Terre ») :

```bash
python3 tools/audio/prepare.py a-harmonic-minor
```

**Changer de chanson**, c'est refaire le calage : relever les temps et les
changements du nouveau morceau, puis redistribuer les durées. Les tests
(`cinematique.spec.ts`, « l'ouverture est montée sur sa chanson ») gardent
la durée totale et les grands moments.

## 4. Les planches

Format commun ([assets-ia.md](assets-ia.md) §11) : **2560 × 1440, WebP**
depuis le soir du 05/12 (1600 × 900 avant), aucun texte dans l'image, 5 %
de marge (le lecteur cadre en `cover` et bouge lentement), luminance
moyenne **≤ 0,50** (sauf le blanc du flash, qui est fait pour éblouir), le
**bas sombre** : c'est la bande des sous-titres.

**Pourquoi 2560.** Le concepteur trouvait les images floues. En 1600, le
lecteur les agrandissait lui-même d'environ 1,5 fois sur un écran 1920
(5 % de marge de chaque côté, zoom jusqu'à 1,1). Ses planches sont
livrées en 1672 × 941 : `tools/images/prepare.py` les agrandit en 2560
(Lanczos) puis les affûte un peu (masque flou). Mesuré sur le hublot, à la
taille où il s'affiche sur un écran 1920 : variance du laplacien **330**
en 1600 qualité 84, **774** en 2560 affûté qualité 88 ; 282 Ko contre
735 Ko. C'est plus net, ce n'est pas plus de **détail** : pour cela, il
faut des masters plus grands (2560 × 1440 au moins, ou l'« upscale » de
l'outil qui les génère). `ouverture-1` n'a pas de master plus grand que
son WebP de 1600 : elle est agrandie depuis lui.

| Fichier | D'où elle vient |
| --- | --- |
| `premisse-1` à `premisse-5`, `approche-5`, `approche-6`, `ouverture-1` | le concepteur ; refaites par lui le 05/12 au soir : `approche-6` (le volume à la place de la méduse), `approche-5` (le télescope au loin), `premisse-3` (le front). Livrées par `python3 tools/images/prepare.py cine/<nom>` depuis `masters/images/cine/`. |
| `etoile`, `etoile-mourante` | le concepteur, le 05/12 au soir (générées sur des prompts écrits pour lui) : HD 7521, bleue et seule, devant elle un arc de choc rouge (le gaz entre les étoiles qu'elle comprime en filant, comme celui de Zeta Ophiuchi) ; puis la même, gonflée, qui se dérègle. Elles remplacent une première étoile faite au calcul (`tools/cine/etoile.py`, retiré). |
| `ville-sans-nuit`, `toits` | `tools/cine/film3d/secours.py` : deux images des plans 6 et 7 du film, rendues au format des planches. Elles remplacent `dessin` (retiré le 23/12, avec ses scripts). |
| `rebours-fond` | `tools/cine/rebours.cjs` : la paroi sombre et le halo ambré du panneau, sans le panneau, que le lecteur peint en direct (§2 ter). Il remplace `rebours-1` à `rebours-3`. |
| `noir`, `blanc` | `tools/cine/ouverture-planches.py` : deux aplats légèrement grainés (sans quoi le WebP les découpe en bandes). Le blanc est **celui du fondu blanc du lecteur** (`#eaf6fa`) : le flash et le fondu qui en sort ne font qu'un. |
| `volume-1`, `volume-2` | le même script : `ouverture-1` recadrée sur le volume, deux puis 3,2 fois. Le zoom du lecteur ne pousse qu'à 1,1 : pour finir sur le volume, il faut des planches déjà rapprochées. Elles resteront floues tant que la cuve n'a pas de master plus grand : le concepteur la refait (05/12). |

Pour les refaire :

```bash
python3 tools/cine/film3d/secours.py public/assets/cine                  # voir tools/cine/film3d/LISEZ-MOI.md
node tools/cine/rebours.cjs public/assets/cine                            # Playwright
python3 tools/cine/ouverture-planches.py public/assets/cine
python3 tools/images/prepare.py cine/premisse-1 cine/etoile …           # celles du concepteur
```

## 5. Ce qui reste ouvert

- **La voix finale des répliques** : au concepteur.
- **La suite du script** (la cuve, l'éveil, l'amarrage manqué) : à
  réécrire plus tard, plus court.
- **Le hub affiche encore les heures, minutes et secondes** du compte à
  rebours. Si elles sont inconnues au début du jeu aussi, le panneau du
  hub devra les masquer jusqu'au moment où le télescope les donne.
- **La cuve** (`ouverture-1`, et donc `volume-1`, `volume-2`) : le
  concepteur la refait pour qu'on y voie le volume, plus une méduse.

## 6. Le film

Le concepteur, le 23/12 : « refaire la cinématique d'introduction en vraie
cinématique 3D, pas un enchaînement d'images ». `public/assets/cine/ouverture.mp4`
est ce film : 174 s, 1920 × 800 (2,40:1), 24 images par seconde, muet.

### Les plans

| Plan | de | à | Ce que fait la caméra |
| --- | --- | --- | --- |
| 1 | 0:00,0 | 0:07,3 | le noir, une lueur, une goutte tombe dans l'eau |
| 2 | 0:07,3 | 0:14,9 | elle traverse l'arc de choc de HD 7521 et vient à l'étoile |
| 3 | 0:14,9 | 0:19,5 | l'étoile se dérègle, se contracte, et s'éteint en un point |
| 4 | 0:19,5 | 0:26,5 | l'Europe la nuit, d'une orbite basse ; un point s'allume, tout devient blanc |
| 5 | 0:26,5 | 0:37,7 | la mer, un phare, le Soleil se couche ; elle lève les yeux : le second est là |
| 6 | 0:37,7 | 0:46,2 | **la ville sans nuit** : elle vole entre les tours, les fenêtres s'éteignent par quartiers, les oiseaux tournent |
| 7 | 0:46,2 | 0:51,9 | **les toits** : une grue s'élève derrière une foule immobile, tournée vers la lumière |
| 8 | 0:51,9 | 0:59,0 | la coupole : l'astronome de dos, puis elle passe par la fente, droit sur l'étoile |
| 9 | 0:59,0 | 1:20,3 | la lumière : une coquille qui passe sur Saturne, puis allume la Terre ; la matière : elle sort du mur de filaments en reculant, et la Terre paraît devant |
| 10 | 1:20,3 | 1:28,8 | le front passe sur la Terre et lui arrache son air |
| 11 | 1:28,8 | 1:36,4 | le compte à rebours en panneau géant, la foule à ses pieds, une année qui défile |
| 12 | 1:36,4 | 1:47,5 | les villes se relient une à une, jusqu'à l'aube |
| 13 | 1:47,5 | 1:56,0 | dans l'anneau du tokamak éteint, puis le plasma s'allume et court autour d'elle |
| 14 | 1:56,0 | 2:12,3 | le bouclier se tisse ; puis au ras du maillage, il s'embrase et retombe devant un ciel vide |
| 11 | 2:12,3 | 2:20,0 | le compte à rebours encore : elle glisse des jours aux cases vides de l'heure |
| 15 | 2:20,0 | 2:34,5 | la station longée à contre-jour, le télescope, le hublot ; elle passe entre les bras de la croix |
| 16 | 2:34,5 | 2:54,0 | la même salle, sans coupe : la cuve, le volume ; la goutte ; il se tend, et reflète le hublot |

**La fin répond sans le dire.** À 166 s la goutte parcourt le volume, sa peau
se lisse, et la salle s'y reflète, la fenêtre et la Terre au milieu. C'est un
reflet, pas une réplique : « il ne lui manque qu'un miroir » vient d'être dit.

### Dans le jeu

Une cinématique montée sur une chanson peut porter un champ **`film`**
(un `.mp4` du dossier `/assets`). Le lecteur (`cinelecteur.ts`, `filmCine.ts`) :

- **cale l'image sur le son**, jamais l'inverse : un petit écart se rattrape
  en jouant jusqu'à 8 % plus vite ou plus lentement, un grand se saute.
  Mesuré dans Chromium, à trois instants du film : 0,03 s d'écart au plus ;
- **saute dans le film** quand on touche : une image clé est posée à chaque
  borne de planche, exprès ;
- **écrit les répliques lui-même**, mot à mot comme avant : elles ne sont pas
  dans la vidéo. Elles descendent dans la bande noire du bas ;
- **attend le film 3,5 s au plus** sur le noir. S'il tarde, les planches
  commencent et il les relève au changement suivant, une fois calé. S'il
  lâche (réseau, lecture refusée par un iPhone en économie d'énergie), la
  planche en cours revient aussitôt.

Une copie de l'ouverture faite dans la table de montage garde le film : son
champ **FILM** se vide pour revoir les images des planches.

### Le refaire

Tout est dans [tools/cine/film3d](../tools/cine/film3d/LISEZ-MOI.md) : des
scènes en GLSL, rendues image par image sur le processeur. **Changer la durée
d'une planche décale le texte du film** : il faut alors rendre à nouveau les
plans touchés.
