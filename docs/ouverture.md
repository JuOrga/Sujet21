# L'ouverture — la prémisse à l'écran (lore M5)

> **05/12/2026.** L'ouverture (`CINEMATIQUE_ESSAI`, `src/game/cinematique.ts`)
> est **réécrite** sur le script choisi par le concepteur : un prologue et
> quatre séquences, puis un zoom muet sur le volume. 25 planches, 203 s
> au total (somme des durées du montage). Toutes les images existent :
> celles qui manquaient ont été fabriquées pour ce montage (§3), aucune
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
passer. Chaque planche dure le temps de lire sa réplique : 12 caractères
par seconde, plus une seconde pour qu'elle paraisse (le rythme de
l'ancienne ouverture, compté le 05/12). Deux planches d'une même image
alternent zoom avant et zoom arrière : la seconde reprend à l'échelle où
la première s'arrête, la coupe ne saute pas.

| # | Planche | Mouvement, fondu, son | Réplique |
| --- | --- | --- | --- |
| | **Prologue : le noir** | | |
| 1 | `noir` | fixe, fondu noir, lit glacial | Vous ne vous en souvenez pas. |
| 2 | `noir` | fixe, une goutte | À l'époque, vous n'étiez que de l'eau. |
| | **I. La nuit où il a fait jour** | | |
| 3 | `premisse-1` la Terre de nuit | zoom avant, fondu noir | Pendant des millions d'années, un soleil a erré entre les étoiles sans que personne le voie passer. Il est venu mourir à une année-lumière d'ici. |
| 4 | `premisse-1` | zoom arrière | Sa lumière a mis un an à nous parvenir. Quand elle est arrivée, il était déjà mort. |
| 5 | `blanc` le flash, 2 s | fixe, coupe franche, ponctuation de la dernière impulsion | *(muette)* |
| 6 | `premisse-2` les deux soleils | panoramique vers le haut, **fondu blanc** | Ce soir-là, le Soleil s'est couché comme il le faisait depuis que le monde est monde. Et pourtant, il a continué de faire jour. |
| 7 | `chambre` le drap cloué | zoom avant, fondu noir | On a cloué des draps aux fenêtres pour pouvoir dormir, et pendant des semaines, la radio a répété, comme une berceuse : |
| 8 | `chambre` | zoom arrière | « … cette lumière ne présente aucun danger. Nous répétons : aucun danger. » |
| | **II. Ce qui vient derrière** | | |
| 9 | `noir` | fixe, fondu noir | « Ce n'est pas la lumière qui nous inquiète. » |
| 10 | `noir` | fixe | « C'est ce qui vient derrière. » |
| 11 | `premisse-3` le front | zoom avant, fondu noir | Car un soleil qui meurt envoie deux vagues. La première est sa lumière, qui court plus vite que tout : c'est elle qui avait chassé la nuit. |
| 12 | `premisse-3` | zoom arrière | La seconde est sa matière, un front mince et dense, plus large que le ciel. Elle avance bien plus lentement : elle mettrait dix ans à venir jusqu'à nous. |
| 13 | `premisse-3` | zoom avant, un souffle | En quelques minutes, elle emportera tout l'air du monde : le bleu du ciel, le vent, et le souffle de chaque être vivant. |
| 14 | `rebours-1` 09 ans 11 mois 28 jours | zoom avant, fondu noir | Ce jour-là, l'humanité a appris à compter à rebours. |
| | **III. Contre une étoile** | | |
| 15 | `rebours-2` 08 ans 04 mois 11 jours | fixe, fondu noir | *(muette)* |
| 16 | `premisse-1` | zoom arrière, fondu noir | Alors, pour la première fois de leur histoire, les humains n'ont plus formé qu'un seul peuple, sous un seul ciel. Et c'était ce ciel qu'il fallait sauver. |
| 17 | `premisse-4` le tokamak | zoom avant, fondu noir | Ils ont tout mis en commun, jusqu'à leurs rêves d'enfants. Et contre une étoile, ils ont allumé des étoiles. |
| 18 | `premisse-5` le bouclier | zoom arrière, fondu noir | Autour de la Terre, ils ont tissé un bouclier de plasma, qui ne pourra s'allumer qu'une fois, et quelques instants seulement. |
| 19 | `premisse-5` | zoom avant | Trop tôt, il s'éteindra devant un ciel vide. Trop tard, il n'y aura plus rien à protéger. |
| | **IV. L'œil** | | |
| 20 | `rebours-3` 02 ans 01 mois 19 jours | zoom avant, fondu noir | Ils savaient l'année, puis le mois, puis le jour. Mais pour sauver le monde, il leur fallait la seconde. |
| 21 | `approche-5` le module Méduse | zoom avant, fondu noir | Là-haut, ils ont bâti la station, cœur battant du bouclier, et au bout, un télescope qui leur donnera cette seconde. |
| 22 | `approche-6` le hublot | zoom avant, la buée | Il ne lui manque qu'un miroir. Un miroir comme personne n'en a jamais fait. |
| | **Le zoom sur le volume** | | |
| 23 | `ouverture-1` la cuve | zoom avant, fondu noir, lit tiède | *(muette)* |
| 24 | `volume-1` deux fois plus près | zoom avant | *(muette)* |
| 25 | `volume-2` 3,2 fois plus près | zoom avant, une goutte | *(muette)* |

Quelques partis pris :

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

## 3. Les planches

Format commun ([assets-ia.md](assets-ia.md) §11) : **1600 × 900, WebP**,
aucun texte dans l'image, 5 % de marge (le lecteur cadre en `cover` et
bouge lentement), luminance moyenne **≤ 0,50** (sauf le blanc du flash,
qui est fait pour éblouir).

| Fichier | D'où elle vient |
| --- | --- |
| `premisse-1` à `premisse-5`, `approche-5`, `approche-6`, `ouverture-1` | le concepteur |
| `chambre` | **Blender**, `tools/cine/chambre.py` : une chambre dans la nuit, un drap cloué sur la fenêtre, derrière, une lumière de plein midi ; une radio allumée sur la table de chevet. Le drap est une vraie simulation de tissu, cloué en trois points, gonflé d'un souffle. |
| `rebours-1` à `rebours-3` | `tools/cine/rebours.cjs` : le panneau du hub, peint par **sa vraie fonction** (`dessinePanneauRebours`) avec les vraies polices, vu de face. |
| `noir`, `blanc` | `tools/cine/ouverture-planches.py` : deux aplats légèrement grainés (sans quoi le WebP les découpe en bandes). Le blanc est **celui du fondu blanc du lecteur** (`#eaf6fa`) : le flash et le fondu qui en sort ne font qu'un. |
| `volume-1`, `volume-2` | le même script : `ouverture-1` recadrée sur le volume, deux puis 3,2 fois. Le zoom du lecteur ne pousse qu'à 1,1 : pour finir sur le volume, il faut des planches déjà rapprochées. |

Pour les refaire :

```bash
python3 tools/cine/chambre.py public/assets/cine/chambre.webp 1600 96   # Blender (pip install bpy)
node tools/cine/rebours.cjs public/assets/cine                            # Playwright
python3 tools/cine/ouverture-planches.py public/assets/cine
```

## 4. Ce qui reste ouvert

- **La voix finale des répliques** : au concepteur.
- **La suite du script** (la cuve, l'éveil, l'amarrage manqué) : à
  réécrire plus tard, plus court.
- **Le hub affiche encore les heures, minutes et secondes** du compte à
  rebours. Si elles sont inconnues au début du jeu aussi, le panneau du
  hub devra les masquer jusqu'au moment où le télescope les donne.
- **Une vraie planche de la station et du télescope**, si l'on veut les
  montrer au plan 21.
