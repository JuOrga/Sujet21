# L'ouverture — la prémisse à l'écran (lore M5)

> **29/11/2026.** L'ouverture (`CINEMATIQUE_ESSAI`, `src/game/cinematique.ts`)
> raconte désormais la prémisse fixée dans la [bible du lore](lore.md) §1
> à §4, avant de couper sur la cuve. Le montage est en place et jouable.
> **Le 29/11, le concepteur a livré les planches 1 à 5** (la Terre, les
> deux soleils, le front, le tokamak, le bouclier), ramenées en WebP
> 1600 × 900. **Il manque encore `premisse-6`** (la station et le
> télescope), provisoire, dessinée au calcul par
> `tools/cine/premisse-provisoire.py`, et, en option, `approche-5` à
> refaire avec la Terre. Déposer une planche sous le même nom dans
> `public/assets/cine/` suffit, aucune ligne de code ne change.

## 1. Pourquoi l'ouverture change

L'ancienne ouverture s'ouvrait sur une **planète à anneau** et ne disait
rien de la supernova, du bouclier ni du télescope. Or la bible fait de
l'ouverture **le seul endroit où le second soleil apparaît** (§1) : le jeu
se passe des années après le flash, et son ciel n'en garde rien. Trois
répliques contredisaient aussi le lore fixé le 28/11 :

| Réplique retirée | Ce qui la fait céder |
| --- | --- |
| « Vingt tentatives. Vingt échecs. Puis vous. » | le volume est **le même soi** d'une fuite à l'autre, jamais le suivant d'une série (§5) |
| « Ils partent. Personne ne vient vous chercher. » | les fuites sont **pompées** et rendues à la cuve (§5) |
| « Personne ne reviendra chercher l'expérience ratée. » | même raison |

« Qui êtes-vous ? Où êtes-vous ? », « Ils ne vous regardent pas. Ils vous
relèvent. », « Le confinement cède. », le couloir qui aspire et « Rien ne
se perd. Tout ce qui passe compte. » restent : ils tiennent avec la bible.

LE DÉPART (la reprise courte, rejouée à chaque run) n'est **pas** touché
ici : ses répliques relèvent du chantier S2.

## 2. Le déroulé — 24 battements, ~2 minutes

Le joueur peut toujours toucher pour avancer, ou maintenir pour tout
passer. Les textes sont **provisoires** : la voix finale revient au
concepteur, et se règle à la table de montage ou dans le code.

| # | Planche | Mouvement | Réplique |
| --- | --- | --- | --- |
| | **1. La supernova** | | |
| 1 | `premisse-1` la Terre | zoom avant, fondu noir | Il y a neuf ans, une étoile errante a frôlé le système solaire. |
| 2 | `premisse-2` le flash | tremblement, **fondu blanc** | À une année-lumière d'ici, elle a explosé. |
| 3 | `premisse-2` | panoramique vers le haut | Pendant un temps, le ciel a eu deux soleils. |
| 4 | `premisse-3` le front | panoramique vers la droite | La lumière arrive la première. La matière suit. |
| 5 | `premisse-3` | zoom avant | Dix ans après le flash, un front mince et dense passera en quelques minutes. |
| 6 | `premisse-3` | zoom avant | Il arrachera l'atmosphère. |
| | **2. La réponse** | | |
| 7 | `premisse-4` la fusion | zoom avant | L'humanité s'est unie. Un budget sans limite, et tout sur la fusion. |
| 8 | `premisse-5` le bouclier | zoom arrière | Autour de la Terre, un bouclier de plasma. |
| 9 | `premisse-5` | zoom avant | Il ne tirera qu'une fois, et ne tiendra que quelques instants. |
| 10 | `premisse-6` la station | panoramique vers la droite | Son cœur est en orbite : la station. |
| 11 | `premisse-6` | zoom avant | Pour savoir quand tirer, il lui faut un télescope. Et au télescope, un miroir. |
| | **3. Le volume** | | |
| 12 | `approche-5` le module Méduse | zoom avant | *(muette)* |
| 13 | `approche-6` le hublot | zoom avant | *(muette)* |
| 14 | `ouverture-1` la cuve | zoom avant | Module Méduse. Dans la cuve, le miroir. |
| 15 | `ouverture-1` | panoramique vers le haut | La lumière de l'étoile a traversé ce liquide. Les expériences ont fait le reste. |
| 16 | `ouverture-2` derrière la vitre | panoramique vers la droite | Qui êtes-vous ? Où êtes-vous ? |
| 17 | `ouverture-2` | zoom avant | Ils ne vous regardent pas. Ils vous relèvent. |
| 18 | `ouverture-3` l'alerte | battement rouge | Les alertes se succèdent. Le télescope n'est pas amarré. |
| 19 | `ouverture-3` | panoramique vers la gauche | L'amarrage a manqué. La station passe en mode survie. |
| 20 | `ouverture-4` la brèche | tremblement | Le confinement cède. |
| 21 | `depart-1` le module vide | zoom arrière | Le module est vide. Le télescope attend son miroir, au bout de la station. |
| 22 | `depart-1` | panoramique vers la droite | Personne ne peut plus l'y porter. Il faudra y aller vous-même. |
| 23 | `depart-2` le couloir | zoom avant | Une seule ouverture, au bout du couloir. Elle aspire. |
| 24 | `depart-3` le seuil | zoom avant | Rien ne se perd. Tout ce qui passe compte. |

Quelques choix d'écriture, à revoir avec la voix finale :

- **« Il y a neuf ans »** : le compte à rebours du hub part de 0 an
  9 mois 12 jours (§6) et le front arrive « environ dix ans » après le
  flash (§1). Neuf ans tombe juste sans figer un chiffre plus précis.
- **« Dans la cuve, le miroir »** : c'est le nom que les scientifiques
  donnent au produit. Le joueur l'entend avant de comprendre (première fin
  devoir, §9).
- **Le flash n'est pas daté** (« pendant un temps ») : la bible ne dit pas
  combien de temps le second soleil a brillé.
- **L'origine de la conscience reste floue** exprès (§3) : la lumière, puis
  les expériences, et rien de plus.
- Aucune réplique ne dit que les scientifiques savent : « ils vous
  relèvent », ils mesurent un produit.

## 3. Les images à fournir

Même famille que les autres planches ([assets-ia.md](assets-ia.md) §11) :

- **1600 × 900, 16:9 paysage, WebP**, ≤ 260 Ko (recompressé à
  l'intégration, qualité 84) ;
- **aucun texte** dans l'image ;
- **5 % de marge** sur les bords : le lecteur cadre en `cover` et bouge
  lentement (zoom, panoramique) ;
- luminance moyenne **≤ 0,50** ;
- le mouvement de chaque planche est donné : il dit où laisser de la place.

Ton commun : l'espace froid des planches d'approche (noirs profonds,
bleus acier), **sans référence aux années 70** (charte abandonnée). Le
plasma du jeu est **violet** (`#c99aff`) : le tokamak et le bouclier le
reprennent.

| Fichier | Contenu | Mouvement appliqué | Priorité |
| --- | --- | --- | --- |
| `premisse-1.webp` ✅ livrée | **La Terre vue de l'espace**, calme, en partie dans la nuit : terminateur, lumières des villes côté nuit, liseré bleu de l'atmosphère. Un monde ordinaire, le dernier plan « d'avant ». Rien d'inquiétant. | zoom avant lent | 1 |
| `premisse-2.webp` ✅ livrée | **Le flash : deux soleils**, vus **depuis le sol**. Un horizon (collines, une ville en silhouette) ; le Soleil, bas et chaud ; et très haut, un **second soleil** blanc-bleu, plus intense, qui écrase le ciel et allonge des ombres doubles. C'est **la seule image du jeu** où il apparaît. | entre par un fondu blanc, tremblement, puis panoramique vers le haut : garder de l'air au-dessus du second soleil | 1 |
| `premisse-3.webp` ✅ livrée | **Le front** : la nébuleuse de la supernova vue de l'espace, avec en avant une **coquille mince et dense** (un front net, pas un nuage diffus), immense. La **Terre minuscule**, un point bleu, sur sa route. Même famille de nébuleuse que les ciels du hub (chantier M2), pour qu'on la reconnaisse ensuite. | panoramique vers la droite, puis deux zooms avant : la Terre au tiers droit, le front à gauche | 1 |
| `premisse-4.webp` ✅ livrée | **La fusion** : un **tokamak** dans une halle immense, l'anneau de plasma violet allumé, les bobines autour, des humains minuscules en bas pour l'échelle. L'effort de toute l'humanité. | zoom avant | 2 |
| `premisse-5.webp` ✅ livrée | **Le bouclier** : la Terre entière, enveloppée d'un **maillage de plasma** violet, une résille lumineuse tendue autour de la planète, encore éteinte ou en essai. | zoom arrière puis zoom avant : la Terre au centre | 1 |
| `premisse-6.webp` ⏳ **à fournir** | **La station en orbite de la Terre** (silhouette de la carte, [référence](reference/station-reference.png), l'arc à gauche et le mât à droite), avec le **télescope** à l'écart, **pas encore amarré** à l'Observatoire : un feu d'alerte, un léger désaxement. La Terre en bas du cadre, sans anneau. | panoramique vers la droite, puis zoom avant : le télescope dans le tiers droit | 1 |
| `approche-5.webp` *(à refaire)* | Le module Méduse et son hublot, **comme aujourd'hui**, mais avec **la Terre** en bas du cadre au lieu des bandes de la géante gazeuse. | zoom avant | 3 |

**Priorité 1** : ce qui porte la prémisse (la Terre, les deux soleils, le
front, le bouclier, la station). **2** : le tokamak, qu'une réplique porte
déjà. **3** : une retouche d'arrière-plan.

### Des pistes de prompt (anglais, à adapter au générateur)

Les planches d'approche (§26 d'assets-ia) ont montré qu'un générateur
ajoute volontiers une lune, un second soleil ou du texte. D'où les
négatifs.

- `premisse-1` — *Earth seen from low orbit at night, the terminator
  crossing the globe, warm city lights on the night side, thin blue
  atmosphere rim, deep black space with faint stars, calm, cinematic,
  photoreal, 16:9 — no text, no moon, no spacecraft, no ring.*
- `premisse-2` — *View from the ground at dusk: rolling hills and a
  distant city skyline in silhouette, the Sun low and orange near the
  horizon, and high in the sky a second sun, blinding blue-white, larger
  glare, casting double shadows, eerie and beautiful, cinematic, 16:9 —
  no text, no people in the foreground, no lens-flare logos.*
- `premisse-3` — *Deep space: the expanding shell of a supernova remnant,
  a thin, dense, sharply defined shock front sweeping across the frame
  from the left, violet and pale blue filaments behind it, a tiny blue
  Earth in the right third directly in its path, cold, vast, 16:9 — no
  text, no sun disc, no planets other than Earth.*
- `premisse-4` — *A colossal tokamak fusion reactor inside an immense
  dark hall, its toroidal ring glowing with violet plasma, massive
  magnetic coils around it, tiny engineers on gangways for scale, cold
  steel and violet light, cinematic, 16:9 — no text, no logos, no retro
  1970s styling.*
- `premisse-5` — *The whole Earth seen from space, wrapped in a vast
  lattice of violet plasma, a glowing geodesic mesh suspended above the
  atmosphere, faint and tense, deep black space, 16:9 — no text, no
  moon, no ring.*
- `premisse-6` — *A large space station in low Earth orbit, matching the
  reference silhouette (crescent hull on the left, three corridors of
  octagonal modules, a round node, an octagonal observatory with an
  empty glass dome, a slanted solar mast on the right); a separate
  cylindrical telescope module floats beside the observatory, misaligned,
  a red warning light on it; Earth's curved limb at the bottom of the
  frame, 16:9 — no text, no ring, no gas giant.*

## 4. Ce qui reste ouvert

- **La voix finale des répliques** : au concepteur.
- **Les vraies planches** : au concepteur (§3).
- **La nébuleuse** de `premisse-3` gagne à reprendre celle des ciels du
  hub une fois ceux-ci fixés (chantier M2), pour qu'on la reconnaisse en
  levant les yeux dans le hub.
