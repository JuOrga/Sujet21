# L'ouverture — la prémisse à l'écran (lore M5)

> **05/12/2026.** L'ouverture (`CINEMATIQUE_ESSAI`, `src/game/cinematique.ts`)
> est **réécrite** sur le script choisi par le concepteur : un prologue et
> quatre séquences, puis un zoom muet sur le volume. 25 planches, **montées
> sur « A Harmonic Minor »**, la chanson qu'il a choisie le même jour : 174 s,
> la longueur du morceau (§3). Toutes les images existent :
> celles qui manquaient ont été fabriquées pour ce montage (§4), aucune
> n'attend le concepteur. Une vraie planche déposée sous le même nom dans
> `public/assets/cine/` les remplace sans toucher au code.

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
souvenez pas. » / « À l'époque, vous n'étiez que de l'eau. »), et la mort
de l'étoile reprend la sienne (« Il est venu mourir à une année-lumière
d'ici. », accordée à « un soleil »).

LE DÉPART (la reprise courte, rejouée à chaque run) n'est **pas** touché.
C'est désormais le seul endroit où l'on voit le couloir et le sas.

## 2. Le déroulé — 25 planches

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
| 3 | 0:07,34 | `premisse-1` la Terre de nuit | zoom avant, fondu noir | Pendant des millions d'années, un soleil a erré entre les étoiles sans que personne le voie passer.<br>Il est venu mourir à une année-lumière d'ici. |
| 4 | 0:18,05 | `premisse-1` | zoom arrière | Sa lumière a mis un an à nous parvenir. Quand elle est arrivée, il était déjà mort. |
| 5 | 0:24,46 | `blanc` le flash, 2 s, la montée du premier sommet | fixe, coupe franche | *(muette)* |
| 6 | 0:26,49 | `premisse-2` les deux soleils | panoramique vers le haut, **fondu blanc** | Ce soir-là, le Soleil s'est couché comme il le faisait depuis que le monde est monde.<br>Et pourtant, il a continué de faire jour. |
| 7 | 0:37,66 | `dessin` le dessin d'enfant aux deux soleils, la basse rentre | zoom avant, fondu noir | Pendant des semaines, il n'y a plus eu de nuit. Dans les écoles, les enfants se sont mis à dessiner deux soleils. |
| 8 | 0:46,20 | `dessin` | zoom arrière | Leurs parents, eux, savaient ce que le second annonçait. |
| | | **II. Ce qui vient derrière** | | |
| 9 | 0:51,92 | `noir` | fixe, fondu noir | « Ce n'est pas la lumière qui nous inquiète. » |
| 10 | 0:56,18 | `noir` | fixe | « C'est ce qui vient derrière. » |
| 11 | 0:59,03 | `premisse-3` le front | zoom avant, fondu noir | Car un soleil qui meurt envoie deux vagues. La première est sa lumière, qui court plus vite que tout.<br>C'est elle qui avait chassé la nuit. |
| 12 | 1:08,95 | `premisse-3` | zoom arrière | La seconde est sa matière, un front mince et dense, plus large que le ciel. Elle avance bien plus lentement.<br>Elle mettrait dix ans à venir jusqu'à nous. |
| 13 | 1:20,28 | `premisse-3` | zoom avant, un souffle | En quelques minutes, elle emportera tout l'air du monde : le bleu du ciel, le vent, et le souffle de chaque être vivant. |
| 14 | 1:28,76 | `rebours-1` 09 ans 11 mois 28 jours | zoom avant, fondu noir | Ce jour-là, l'humanité a appris à compter à rebours. |
| | | **III. Contre une étoile** | | |
| 15 | 1:33,72 | `rebours-2` 08 ans 04 mois 11 jours | fixe, fondu noir | *(muette)* |
| 16 | 1:36,44 | `premisse-1` | zoom arrière, fondu noir | Alors, pour la première fois de leur histoire, les humains n'ont plus formé qu'un seul peuple, sous un seul ciel. Et c'était ce ciel qu'il fallait sauver. |
| 17 | 1:47,52 | `premisse-4` le tokamak | zoom avant, fondu noir | Ils ont tout mis en commun, jusqu'à leurs rêves d'enfants. Et contre une étoile, ils ont allumé des étoiles. |
| 18 | 1:55,98 | `premisse-5` le bouclier | zoom arrière, fondu noir | Autour de la Terre, ils ont tissé un bouclier de plasma, qui ne pourra s'allumer qu'une fois, et quelques instants seulement. |
| 19 | 2:05,21 | `premisse-5` | zoom avant | Trop tôt, il s'éteindra devant un ciel vide. Trop tard, il n'y aura plus rien à protéger. |
| | | **IV. L'œil** | | |
| 20 | 2:12,26 | `rebours-3` 02 ans 01 mois 19 jours | zoom avant, fondu noir | Ils savaient quel jour le front arriverait.<br>Mais un jour, c'est trop long : il leur fallait la seconde. |
| 21 | 2:20,03 | `approche-5` le module Méduse, le sommet final | zoom avant, fondu noir | Là-haut, ils ont bâti la station, cœur battant du bouclier, et au bout, un télescope qui leur donnera cette seconde. |
| 22 | 2:28,74 | `approche-6` le hublot | zoom avant, la buée | Il ne lui manque qu'un miroir. Un miroir comme personne n'en a jamais fait. |
| | | **Le zoom sur le volume** | | |
| 23 | 2:34,53 | `ouverture-1` la cuve, le dernier coup : la musique retombe | zoom avant, fondu noir | *(muette)* |
| 24 | 2:41,38 | `volume-1` deux fois plus près | zoom avant | *(muette)* |
| 25 | 2:46,00 | `volume-2` 3,2 fois plus près, dans le silence d'avant la dernière houle | zoom avant, une goutte | *(muette)* |

Un `<br>` marque **un sous-titre de plus dans la même planche** : il
remplace le précédent à l'écran, sur la même image (§2 bis).

Quelques partis pris :

- **Les adultes savent** (plans 7 et 8). Le concepteur, le 05/12 : « tout
  le monde savait que le front de matière allait arriver ». Les draps
  cloués aux fenêtres et la radio qui rassurait (« cette lumière ne
  présente aucun danger ») sont partis : les enfants dessinent deux
  soleils, leurs parents savent ce que le second annonce, et l'astronome
  ne révèle rien, il dit tout haut ce qu'ils redoutent.
- **La réplique du miroir tombe sur le hublot**, derrière lequel luit la
  cuve : l'image répond avant que le joueur ne comprenne. Le montage
  muet qui suit finit de répondre, sans le dire.
- **La goutte** ouvre et ferme l'ouverture : « vous n'étiez que de
  l'eau », puis le volume de tout près.
- **Les compteurs sont le panneau du hub**, le même que le joueur verra
  sur la paroi en arrivant, avec les cases de l'heure à « -- ».
- **`premisse-6` n'est plus montrée** : c'était un brouillon dessiné au
  calcul. La station est le module Méduse vu du dehors (`approche-5`).
  Une vraie planche de la station et du télescope pourra revenir au
  plan 21.

## 2 bis. Les sous-titres

Demandé par le concepteur le 05/12, après la mise en ligne :

- **Une ligne vide dans le texte d'une planche commence un sous-titre de
  plus.** Il prend la place du précédent, qui s'efface juste avant, sur la
  même image et le même mouvement. La planche se partage entre ses
  sous-titres au prorata de leur temps de lecture (`horaireBlocs`). Trois
  phrases noyées au bout d'un long sous-titre y ont gagné leur poids : « Il
  est venu mourir à une année-lumière d'ici. », « Et pourtant, il a
  continué de faire jour. », « C'est elle qui avait chassé la nuit. »,
  « Elle mettrait dix ans à venir jusqu'à nous. »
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
(la Terre à 7,34 s, le flash à 24,46 s, le blanc qui s'ouvre sur le
second soleil à 26,49 s, au plus fort du premier sommet, le dessin aux
deux soleils à 37,66 s, la station à 140,03 s, « un miroir » à 148,74 s, la cuve sur le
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

Format commun ([assets-ia.md](assets-ia.md) §11) : **1600 × 900, WebP**,
aucun texte dans l'image, 5 % de marge (le lecteur cadre en `cover` et
bouge lentement), luminance moyenne **≤ 0,50** (sauf le blanc du flash,
qui est fait pour éblouir).

| Fichier | D'où elle vient |
| --- | --- |
| `premisse-1` à `premisse-5`, `approche-5`, `approche-6`, `ouverture-1` | le concepteur |
| `dessin` | **Blender**, `tools/cine/dessin.py` : un dessin d'enfant aux deux soleils sur un pupitre d'école, en pleine nuit, dans le carré de lumière que le second soleil fait entrer par la fenêtre ; des crayons de cire autour. Le dessin lui-même est tracé par `tools/cine/dessin_enfant.py` : la cire n'accroche que le grain du papier, la main tremble, déborde et repasse. Elle remplace le 05/12 la planche `chambre` (le drap cloué, la radio). |
| `rebours-1` à `rebours-3` | `tools/cine/rebours.cjs` : le panneau du hub, peint par **sa vraie fonction** (`dessinePanneauRebours`) avec les vraies polices, vu de face. |
| `noir`, `blanc` | `tools/cine/ouverture-planches.py` : deux aplats légèrement grainés (sans quoi le WebP les découpe en bandes). Le blanc est **celui du fondu blanc du lecteur** (`#eaf6fa`) : le flash et le fondu qui en sort ne font qu'un. |
| `volume-1`, `volume-2` | le même script : `ouverture-1` recadrée sur le volume, deux puis 3,2 fois. Le zoom du lecteur ne pousse qu'à 1,1 : pour finir sur le volume, il faut des planches déjà rapprochées. |

Pour les refaire :

```bash
python3 tools/cine/dessin.py public/assets/cine/dessin.webp 1600 96     # Blender (pip install bpy)
node tools/cine/rebours.cjs public/assets/cine                            # Playwright
python3 tools/cine/ouverture-planches.py public/assets/cine
```

## 5. Ce qui reste ouvert

- **La voix finale des répliques** : au concepteur.
- **La suite du script** (la cuve, l'éveil, l'amarrage manqué) : à
  réécrire plus tard, plus court.
- **Le hub affiche encore les heures, minutes et secondes** du compte à
  rebours. Si elles sont inconnues au début du jeu aussi, le panneau du
  hub devra les masquer jusqu'au moment où le télescope les donne.
- **Une vraie planche de la station et du télescope**, si l'on veut les
  montrer au plan 21.
- **Des planches animées.** Le concepteur teste un générateur de vidéo
  sur la première scène (la Terre de nuit) ; le lecteur ne montre encore
  que des images fixes. Un clip retenu demandera d'apprendre au lecteur à
  jouer une vidéo à la place d'une image.
