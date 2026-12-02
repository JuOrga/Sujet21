# Projet 21 — assets images à générer par IA

Prompts complets, prêts à copier-coller (en anglais : les générateurs y répondent mieux).

**Avant tout prompt, lire [`charte-visuelle.md`](charte-visuelle.md)** : le monde, la
lumière, la palette et le préambule commun s'y tiennent une fois pour toutes — chaque
prompt ci-dessous **commence par ce préambule**, puis ne dit que ce qui est propre à la
pièce. La référence de style de la famille (§6 de la charte) se passe au générateur avec.

> **28/11/2026 — plus d'années 70.** La charte « laboratoire orbital de 1970 » est
> abandonnée (voir la [bible du lore](lore.md) §2 et la charte §1) : dans tous les
> prompts ci-dessous, « retro-futuristic 1970s orbital laboratory » est devenu
> « worn industrial orbital research station », et les autres mentions d'époque
> (« 1970s space program », « 1970s NASA patch »…) sont retirées. Les images déjà
> livrées ne se refont pas pour autant : elles restent les références de famille.

Une fois générées, déposez les sources dans `masters/images/` (même nom, même chemin
que dans `public/assets/`) et lancez `python3 tools/images/prepare.py` : il livre
`public/assets/` à la bonne taille et **mesure** l'image (raccord, luminance, palette,
bord, poids). Une image hors mesure n'est pas livrée. J'assure l'intégration WebGL
(raccords, étirement, animation de l'iris du sas…).

**Par où commencer** : [`assets-chantier.md`](assets-chantier.md) tient l'état des
lieux mesuré et la commande dans l'ordre — quoi refaire, quoi générer, quoi filmer.

## Conseils selon le générateur

- **Midjourney** : ajoutez `--tile` aux textures répétées, `--ar 1:1` par défaut,
  `--ar 8:1` pour la bande de coque, `--ar 4:5` pour l'illustration d'accueil.
- **Stable Diffusion / Flux** : activez l'option *tiling/seamless* pour les textures ;
  collez la ligne « Négatif » dans le champ *negative prompt*.
- **DALL·E** : pas d'option tile — demandez « seamless » dans le prompt et vérifiez le
  raccord (je peux corriger les bords à l'intégration si besoin).
- La taille exacte importe peu à la génération : générez en carré haute résolution,
  je recadre/redimensionne. La transparence, elle, doit être demandée explicitement.

---

## 1. Fond « nuit orbitale » — PRIORITAIRE
**2048×2048 · JPG/WebP · tileable · pas de transparence**

```
Seamless tileable deep space background texture for a video game. Near-black night
sky (#030710) with sparse tiny dim stars, very faint cold nebula wisps in desaturated
blue-violet, extremely dark and subtle, evenly distributed, no planet, no moon, no
bright light source, uniform edges for perfect tiling, flat 2D texture, high resolution,
no text, no watermark
```
Négatif : `planet, sun, moon, bright stars, lens flare, vignette, borders, text, watermark`

## 2. Coque du vaisseau (bande de paroi) — PRIORITAIRE
**2048×256 · PNG · tileable horizontalement**

```
Long horizontal strip of spaceship hull wall, flat orthographic side view, dark
steel-blue metal panels (#0a1420) with visible seams, small rivets, thin pipes and
conduits running along the strip, one subtle glowing cyan trim line (#63b7e6) along
the lower edge, worn industrial orbital research station style, muted cold palette,
low brightness, evenly lit, seamless horizontal tiling with matching left and right
edges, flat 2D game texture, no perspective, no text
```
Négatif : `perspective, depth of field, bright lighting, warm colors, logo, text, watermark`

## 3. Coin de coque — SANS EMPLOI, ne pas générer
**512×512 · PNG transparent**

Aucune ligne du moteur ne charge une pièce de coin (10/09/2026) : la coque se
dessine en bande (§2) et le raccord entre deux modules revient au sas de
raccord (§16). Le prompt reste pour mémoire.

```
Corner junction piece of a spaceship hull frame, 90 degree L-shape, flat orthographic
view, dark steel-blue metal panels with rivets and a reinforced corner plate, subtle
cyan glowing trim on the inner edge, worn industrial orbital research station style, muted
cold palette, isolated on transparent background, flat 2D game sprite, no perspective,
no text
```
Négatif : `background, floor, shadow on ground, perspective, text`

## 4. Bouche du sas (iris mécanique) ✅ REFAIT le 18/11

> **Rendu dans Blender** (`tools/images/blender/iris.py`), frère du sas de
> raccord (même acier, mêmes veilleuses ambre) : douze lamelles inclinées, le
> filet sarcelle, le cadre riveté. Ses rayons suivent ceux du shader — les
> lamelles TOURNENT jusqu'à 205 px du centre, la transition (205 → 282 px) est
> faite d'anneaux lisses où la rotation ne se voit pas, le cadre est fixe
> au-delà. L'anneau qui respire et les stries du courant, peints par le
> shader, passent du VERT au sarcelle à luminance égale (`bouchSas.spec.ts`).
> Mesures : luminance 0,23, 1 % de pixels chauds (33 % avant), 34 Ko.
**1024×1024 · PNG transparent · parfaitement centré**

L'iris livré est **opaque sur un fond brun** (33 % de pixels chauds, la
famille ne le tolère qu'à moitié) et son anneau est **vert** — la charte
réserve le vert à la serre et fait de l'iris l'accent **cyan** (§3 de la
charte) ; ses veilleuses, elles, sont **ambre**, comme celles du sas de
raccord (§16), dont il doit se lire comme le frère. À refaire **après** le
sas de raccord, avec celui-ci en référence de style.

```
[PRÉAMBULE — charte §5]
Circular mechanical airlock iris seen perfectly from the front, centered in
frame, shutter blades arranged radially like a camera aperture, deep black
centre hole, one thin glowing cyan ring (#63b7e6) around the opening, dark
riveted steel outer frame with bolts and weld seams, four small square amber
indicator lamps (#e8951f) evenly spaced on the frame, worn paint, symmetrical,
orthographic, isolated on transparent background, flat 2D game sprite
```
Négatif : négatif commun + `green, emerald, brown background, perspective,
tilt, off-center, motion blur`

## 5. Texture mur neutre — `wall.webp` ✗ À REFAIRE

> ✅ **Le mur et la seconde paroi sont dessinés dans Blender** (`tools/images/blender/surfaces.py`) : `wall` le 12/11, `wall-a` le 13/11 —
> la mise en page de la tôle de la chaufferie dans l'acier froid du mur,
> nervures, trappes, évents, petits boîtiers, deux faisceaux de conduites
> verticales ; luminance 0,15 (0,17 avant), raccord 0,5 / 0,3 (1,0 / 1,7),
> 19 Ko (207), livrée à 1024² comme le reste de la famille. Ce qui suit
> reste pour mémoire. **Le mur est redessiné en isogrid le 17/11** (§37) : ses
> plaques décalées se lisaient en pavés sur le dessus des parois.
**1024×1024 · PNG · tileable sur les deux axes**

Le mur par défaut montre sa couture : raccord vertical **4,7** (seuil 3,0),
mesuré le 10/09. La seconde paroi (`wall-a.webp`, 1,0 / 1,7) tient, elle :
c'est **la référence de style** de cette famille, à passer au générateur.

```
[PRÉAMBULE — charte §5]
Seamless tileable texture of a dark brushed steel wall panel seen flat, steel
blue-grey (#10151c), fine directional brushing, subtle plate seams and small
screws, matte finish, low contrast, the seams and brushing continuing exactly
across all four edges so the texture repeats on both axes with no visible
join, in the exact style of the attached reference (wall-a.webp)
```
Négatif : négatif commun + `rust, strong highlights, panel border, frame`

## 6. Texture paroi hydrophobe

> ✅ **Redessinée dans Blender le 13/11** (`tools/images/blender/surfaces.py`, `mat_phobe`) :
> une cire violette martelée où l'eau perle (260 gouttes semées en distance périodique) — luminance 0,15, raccord 0,8 / 1,0 (2,3 / 2,5 avant), 28 Ko. Le prompt ci-dessous reste pour mémoire.
**512×512 · PNG · tileable**

```
Seamless tileable texture of a dark waxy hydrophobic surface, deep muted purple
(#2a1c33) with soft highlights (#9e6bc7), small water droplets beading on top,
pearled bumpy micro-relief, soft waxy sheen, low brightness, flat 2D game texture,
perfect tiling, no text
```
Négatif : `wet film, puddles, bright purple, glitter, text`

## 7. Texture paroi hydrophile

> ✅ **Redessinée dans Blender le 13/11** (`tools/images/blender/surfaces.py`, `mat_phile`) :
> un émail sarcelle sous un film d'eau, reflet teinté à demi métallique — luminance 0,18, raccord 0,6 / 0,9 (1,8 / 1,6 avant), 49 Ko. Le prompt ci-dessous reste pour mémoire.
**512×512 · PNG · tileable**

```
Seamless tileable texture of a wet glossy surface, dark teal (#0d2a30) with soft
cyan specular streaks (#63b7e6), thin uniform water film, gentle moisture ripples,
glistening but dark, flat 2D game texture, perfect tiling, no text
```
Négatif : `droplets beading, dry areas, warm reflections, text`

## 8a. Éponge sèche
**512×512 · PNG · tileable**

```
Seamless tileable texture of dry porous sponge foam, ochre brown (#4d4226), deep
irregular holes and cavities, matte dusty surface, low brightness, flat 2D game
texture, perfect tiling, no text
```
Négatif : `wet, shiny, kitchen sponge with flat sides, yellow, text`

## 8b. Éponge gorgée d'eau
**512×512 · PNG · tileable · même structure que 8a**

```
Seamless tileable texture of a water-saturated sponge, dark wet ochre brown,
glistening pores filled with water, subtle cold cyan reflections, darker and
glossier than dry foam, flat 2D game texture, perfect tiling, no text
```
Négatif : `dry areas, bright colors, bubbles floating above surface, text`

## 9. Illustration d'accueil (optionnel)
**1600×2000 portrait · JPG/WebP**

```
Retro scientific illustration in portrait orientation: a large wobbling sphere of
water floating in zero gravity inside an orbital laboratory test chamber, surrounded
by measurement instruments, calibration marks and thin annotation lines without any
letters, blueprint technical style mixed with soft airbrush shading, dark cold
palette: near-black background (#030710), steel blue panels, cyan water (#63b7e6)
with pale highlights (#a7ddf5), one small emerald green indicator light (#3fd69b),
space program aesthetic, calm and precise mood, no text, no letters, no numbers
```
Négatif : `text, letters, numbers, labels, astronaut, faces, warm colors`

## 10. Écusson de mission — livré OPAQUE, à détourer
**1024×1024 · PNG transparent · sans texte (je pose « PROJET 21 » en typo par-dessus)**

L'écusson livré (`badge.webp`, l'accueil) est **opaque sur un fond brun**
(21 % de pixels chauds) alors que le prompt le voulait détouré. Priorité
basse : une version transparente, ou le même master rendu sur fond noir,
et je détoure.

```
Circular embroidered space mission patch, a stylized water droplet floating in zero
gravity at the center, orbital ring motif around it, dark navy and steel blue fabric,
cyan and pale blue thread details, one emerald green accent ring (#3fd69b), NASA
mission patch style, clean symmetrical composition, isolated on transparent background,
no text, no letters
```
Négatif : `text, letters, numbers, flag, rocket, bright red, white background`

---

## 11. Planches de cinématique — format imposé

**1600×900 · 16:9 PAYSAGE · WebP** (`--ar 16:9` chez Midjourney). Le jeu force le
mode paysage sur mobile : une planche portrait serait rognée de moitié. Le lecteur
étire la planche en `cover` et lui applique un lent mouvement (zoom, panoramique) —
prévoyez donc **un peu de marge sur les bords**, rien d'essentiel dans les 5 % du
cadre. Les images sont recompressées à l'intégration (qualité 84, ~160-250 Ko).

Aucun texte dans l'image : les répliques sont posées par le lecteur, réglables à la
table de montage. Une même planche sert souvent DEUX battements (autre cadrage,
autre réplique) : c'est du montage, pas du gaspillage.

L'OUVERTURE porte l'acte 0 d'une traite : ses onze battements passent par les
sept planches. LE DÉPART en reprend les quatre derniers — c'est la version
courte, celle qui se rejoue à chaque run.

Planches livrées, dans `public/assets/cine/` :

| Fichier | Plan | Cinématique |
| --- | --- | --- |
| `ouverture-1.webp` | la cuve, le sujet dans le liquide | L'OUVERTURE |
| `ouverture-2.webp` | les Créateurs derrière la vitre | L'OUVERTURE |
| `ouverture-3.webp` | l'alerte, le module en rouge | L'OUVERTURE |
| `ouverture-4.webp` | la brèche, le confinement qui cède | L'OUVERTURE |
| `depart-1.webp` | le module vide, la cuve crevée | L'OUVERTURE + LE DÉPART |
| `depart-2.webp` | le couloir vert vers le sas | L'OUVERTURE + LE DÉPART |
| `depart-3.webp` | le seuil du sas, l'aspiration cyan | L'OUVERTURE + LE DÉPART |
| `approche-1.webp` | la planète à anneau, seule | L'OUVERTURE (en tête, §26) |
| `approche-2.webp` | le limbe, un point brillant | L'OUVERTURE |
| `approche-3.webp` | la station entière | L'OUVERTURE — la référence de la station |
| `approche-4.webp` | l'arc et le hub au premier plan | L'OUVERTURE |
| `approche-5.webp` | le module Méduse, son hublot | L'OUVERTURE |
| `approche-6.webp` | le hublot, la cuve derrière la vitre | L'OUVERTURE |

---

## 12. Luminaires (vus du dessus) — remplacent le dessin procédural

Déposez les fichiers dans `public/assets/` sous CES noms exacts : dès qu'ils
existent, le jeu les dessine à la place du luminaire procédural, à la position
de chaque lampe posée (taille et rotation automatiques). Tant qu'ils n'existent
pas, le dessin procédural reste en place — aucun risque.

> **Refaits dans Blender le 16/11** (`tools/images/blender/lampes.py`). Les
> deux images générées montraient un dos de lampe en métal clair, rien
> d'allumé ; en jeu, des pastilles pâles et un bandeau étiré en pointes —
> « c'est moche » (le concepteur). On regarde toujours le luminaire
> par-dessus, mais la LUMIÈRE Y FUIT : un anneau clair autour du capot du
> plafonnier, deux bandes de part et d'autre de l'épine du bandeau. À la
> taille du jeu (une quinzaine de pixels), c'est la lumière qui doit
> dominer : un simple liseré s'y réduisait à un fil. Le bandeau se dessine
> en TROIS TRANCHES (`src/render/lampes.ts`) : deux embouts carrés jamais
> étirés, un milieu uniforme qui prend la longueur. Les consignes de
> génération ci-dessous sont gardées pour mémoire.

### 12a. `lampe-plafonnier.webp`
**512×512 · WebP/PNG TRANSPARENT · parfaitement centré · vu du DESSUS**

On voit le DOS de la lampe (du métal), jamais sa vitre — la lumière du jeu,
elle, est ajoutée par le moteur autour de l'objet.

```
Top-down view of a circular industrial ceiling light fixture seen from directly
above, we see the METAL BACK of the housing: dark brushed steel dome, concentric
panel lines, a central bolt, four small mounting brackets extending outward at
the rim, thin darker seams, space station engineering style, muted cold
palette (steel blue-grey #10151c to #2a3542), perfectly centered, orthographic,
no perspective, no visible light glow, no lens, isolated on transparent
background, flat 2D game sprite, no text
```
Négatif : `glowing, light rays, lens flare, emissive, perspective, tilt, shadow on ground, background, text`

### 12b. `lampe-bande.webp`
**1024×256 · WebP/PNG TRANSPARENT · barre HORIZONTALE centrée · vu du DESSUS**

Le jeu l'étire à la longueur réglée et la pivote : dessinez-la horizontale.
Prévoir ~40 px de marge transparente à chaque extrémité (embouts compris).

```
Top-down view of a long horizontal industrial light strip housing seen from
directly above, we see the METAL BACK: a narrow brushed steel rail with panel
seams, small mounting tabs every fifth of its length, rounded end caps with
bolts, space station engineering style, muted cold palette (steel
blue-grey #10151c to #2a3542), perfectly centered horizontal bar, orthographic,
no perspective, no visible light glow, isolated on transparent background,
flat 2D game sprite, no text
```
Négatif : `glowing, light rays, emissive, perspective, tilt, vertical, shadow, background, text`

---

## 13. Le plafond du reflet — `plafond.webp`

**1024×1024 (ou 2048²) · WebP · sombre · vu du DESSOUS**

Le plafond de la station n'est jamais visible vu du dessus — il n'existe
QUE dans le reflet de la surface miroitante du fluide. Un plafond de
substitution (généré, sommaire) est en place : déposez votre image sous
`public/assets/plafond.webp` et elle le remplace, sans autre geste.

**Un plafond PAR SALLE** : déposez des variantes sous `plafond-<nom>.webp`
(ex. `plafond-planete.webp`), puis dans l'éditeur, champ « Plafond du
reflet » du tableau : tapez le nom (`planete`). Vide = le plafond par
défaut ; variante absente = repli sur le défaut, sans trou.

Variantes livrées (suggérées par le champ) : `planete` (hublot sur une
planète gazeuse), `givre` (cryo, néons et stalactites), `observatoire`
(dôme vitré plein ciel), `breche` (coque déchirée sur les étoiles, néon
d'alerte rouge), `chaufferie` (grilles ambrées `#f2c98e`, lecture VAPEUR),
`helice` (ventilateur géant à contre-jour).

Ce qui fait l'effet : des VERRIÈRES et hublots ÉCLAIRÉS (blanc froid) sur
une machinerie sombre — ce sont eux qui brillent dans le corps, comme des
néons sur une flaque. La répétition se fait en miroir à l'affichage :
pas besoin d'un raccord parfait.

```
Looking straight UP at the ceiling of an orbital research
station, orthographic view from below: dark steel structure with
crossing support beams, thick pipes with flanges, cable trays, catwalk
grating — and several GLOWING SKYLIGHTS and round portholes (cold white
light #d6e8f5, glass with thin mullions) cut into the dark structure,
muted cold palette (steel blue-grey #10151c to #2a3542), the lit windows
clearly brighter than everything else, flat 2D game texture, no
perspective distortion, no text
```
Négatif : `floor, furniture, people, warm colors, lens flare, perspective, text, watermark`

---

## 14. LA SERRE — cultures hydroponiques

Pour le niveau SERRE. Quatre pièces qui se composent : la gouttière nue et sa
barre horticole servent de support, les trois cultures se posent dessus.

**Règles communes à ces quatre prompts** (elles sont déjà dans le texte, ne les
retirez pas) : vue de FACE strictement orthographique (le jeu n'a pas de
perspective), pièce DÉTOURÉE sur fond transparent, aucune ombre portée au sol
(le moteur pose les siennes), lumière froide venue du haut, palette de la
station — et des verts FROIDS et lumineux, seuls capables de ressortir sur le
noir de la cuve (`#030710`). Pas de terre : l'hydroponie se lit aux cubes de
laine de roche, aux billes d'argile et à l'eau dans la gouttière.

Déposez les fichiers dans `public/assets/` sous ces noms exacts — ils
apparaîtront aussitôt dans la bibliothèque d'images, rubrique « Serre &
cultures » : `serre-roquette.webp`, `serre-ble-nain.webp`,
`serre-tomates.webp`, `serre-rampe.webp`.

### 14a. Bac de roquette (jeunes pousses) — `serre-roquette.webp`
**1254×627 · PNG transparent · pièce large et basse**

```
Hydroponic tray of young rocket arugula seedlings, flat orthographic FRONT
elevation view, dense low rosettes of small lobed leaves rising from a row of
pale rockwool cubes set in a shallow steel-blue NFT gutter (#0a1420) with rivets,
a thin glowing cyan trim line (#63b7e6) and a narrow slit showing faint glowing
cyan nutrient water, cool desaturated greens from deep #1f4a35 to bright #7fe3a8,
crisp readable leaf silhouettes, soft cold light from above, subtle cyan rim
light on the leaf edges, worn industrial orbital research station greenhouse,
muted cold palette, dark scene, isolated on transparent background, flat 2D game
sprite, no perspective, no ground shadow, no text
```
Négatif : `soil, dirt, terracotta pot, garden bed, sunlight, warm yellow light, perspective, depth of field, ground shadow, background, sky, hands, people, text, watermark`

### 14b. Blé nain — `serre-ble-nain.webp` ✅ LIVRÉ (27/08)
**1024×1024 · PNG transparent · touffe dressée**

```
Tuft of dwarf wheat growing hydroponically, flat orthographic FRONT elevation
view, short stiff upright stalks with slender blades and small bearded ears at
the top, roots hidden in a bed of pale clay pebbles inside a shallow steel-blue
tray (#0a1420) with rivets and a thin glowing cyan trim (#63b7e6), stalks in cool
desaturated green (#2b6b4a) with pale silvery-green ears (#cfe8d2), fine dry
detail on the awns, soft cold light from above, subtle cyan rim light, worn
industrial orbital research station greenhouse, muted cold palette, dark scene,
isolated on transparent background, flat 2D game sprite, no perspective, no
ground shadow, no text
```
Négatif : `field, farm, soil, sunset, golden warm light, wind blur, perspective, ground shadow, background, sky, people, text, watermark`

### 14c. Colonne de tomates — `serre-tomates.webp`
**1024×1536 · PNG transparent · pièce haute**

```
Hydroponic tomato plant trained on a vertical string, flat orthographic FRONT
elevation view, tall central stem with compound serrated leaves and two trusses
of ripe round tomatoes, roots in a white rockwool slab inside a steel-blue basin
(#0a1420) with rivets, a thin glowing cyan trim (#63b7e6) and a drip line, dark
cool green foliage (#1f4a35 to #6ed3a0), the tomatoes deep muted red-orange
(#c8524a) reading as the only warm accent, soft cold light from above, subtle
cyan rim light on leaf edges, worn industrial orbital research station
greenhouse, muted cold palette, dark scene, isolated on transparent background,
flat 2D game sprite, no perspective, no ground shadow, no text
```
Négatif : `garden, soil, wooden stake, sunlight, warm ambient light, bokeh, perspective, ground shadow, background, sky, hands, text, watermark`

### 14d. Gouttière nue + barre horticole — `serre-rampe.webp` ✅ LIVRÉ (27/08, deux versions : `serre-rampe.webp` et `serre-rampe-a.webp`)
**1024×256 · PNG transparent · se répète horizontalement**

```
Empty hydroponic NFT gutter with a horticultural LED bar above it, flat
orthographic FRONT elevation view, long shallow steel-blue channel (#0a1420)
with rivets, end caps and a thin glowing cyan trim (#63b7e6), faint glowing cyan
nutrient water inside, a slim LED grow bar mounted above on two brackets casting
a discreet low-saturation rose glow (#b06a8f) downward into the channel, empty
rockwool cube slots, worn industrial orbital research station greenhouse, muted
cold palette, dark scene, matching left and right edges so several can be placed
end to end, isolated on transparent background, flat 2D game sprite, no
perspective, no ground shadow, no text
```
Négatif : `plants, leaves, vegetables, bright magenta, purple haze, lens flare, perspective, ground shadow, background, text, watermark`

**Si la lueur rose vous gêne** (elle sort de la charte froide du jeu) : remplacez
`a discreet low-saturation rose glow (#b06a8f)` par `a cold white glow (#d6e8f5)`
dans le prompt 14d — la serre reste alors strictement dans la palette station.

**Où en est la serre** (27/08) : le BLÉ NAIN et les DEUX GOUTTIÈRES sont
intégrés — nettoyés (halo de détourage, taches, voile gris), recompressés aux
réglages maison (WebP, côté ≤ 1600, qualité .85) et POSABLES : l'éditeur a
désormais un groupe d'outils « Décor (sans physique) » avec Blé nain,
Gouttière, Gouttière (2) et Machinerie. On trace un rectangle, la pièce s'y
loge ; la sorte se rechange ensuite dans le panneau.

Restent à générer : la ROQUETTE (14a) et les TOMATES (14c). Mêmes règles, même
traitement à l'arrivée — envoyez les images, je les intègre. **Toujours
manquantes au 10/09/2026** (`docs/assets-chantier.md`).

**Un mot sur le détourage** : les fonds transparents arrivent souvent avec un
liséré vert (fond incrusté) et des poussières de pixels. Je les nettoie à
l'intégration, mais si votre générateur propose « transparent background » ET
un rendu sur fond NOIR, prenez le noir : le détourage y est plus franc.

---

---

## 15. LE MÉTA — commerce, banc, marchand, éclats

Pour tout ce que le méta pose dans les salles : les alcôves d'achat, le pupitre
du banc des mémoires, les deux marchands (l’automate de l’Économat, l’Aîné du comptoir), l'éclat de mémoire, et
la planche d'icônes qui remplacera les emoji.

**Règles communes** (elles sont dans les textes, ne les retirez pas) : vue de
FACE strictement orthographique (le jeu n'a pas de perspective), pièce DÉTOURÉE
sur fond transparent, aucune ombre portée au sol (le moteur pose les siennes),
lumière froide venue du haut, palette de la station.

**À savoir sur l'intégration** — le moteur *refroidit* et *atténue* les
décalques (ils se fondent dans la cuve, et l'eau passe devant) : générez les
pièces un peu plus contrastées et un peu plus claires que le rendu voulu, elles
seront calmées à l'affichage. Les pièces marquées « 2D » ne subissent pas ce
traitement : elles se dessinent PAR-DESSUS le fluide, telles quelles.

**Les décalques s'ÉTIRENT sur le rectangle tracé dans l'éditeur** (l'alcôve sur
le plot, le pupitre sur le banc) : respectez les proportions données — carré
pour l'alcôve, deux fois plus large que haut pour le banc — sinon la pièce se
déforme quand le rectangle n'a pas la même forme. Le marchand, lui, est un
POINT : sa pièce se pose carrée, à taille fixe.

**Vérifier qu'un fichier est bien arrivé** : dans la console du jeu,
`__sprites()` liste les images 2D chargées, et `__decor()` le décor envoyé au
rendu, décalques du méta compris.

Déposez les fichiers dans `public/assets/` sous ces noms exacts — ils
apparaîtront aussitôt dans la bibliothèque d'images, rubrique « Méta &
commerce ». **Tant qu'un fichier manque, le dessin actuel (vectoriel) tient la
place** : rien ne casse, vous pouvez les livrer un par un.

### ⬛ CE QUI EST LIVRÉ (août 2026)

Les cinq pièces sont en place. Une pièce REMPLACÉE doit garder le rapport de
celle qu'elle remplace, sinon le décalque se pose plus petit (il ne se déforme
jamais : il se centre dans le rectangle, à son rapport) — et les rapports sont
inscrits dans `src/game/metaAssets.ts`, à corriger en même temps que l'image.

| Pièce | Rapport livré | Où il est inscrit |
|---|---|---|
| alcôve | 1,337 | `RAPPORT_ALCOVE` |
| pupitre du banc | 2,188 | `RAPPORT_BANC` |
| l'Aîné | 0,426 | `RAPPORT_AINE` |
| l'automate | 0,710 (624 × 879) | `RAPPORT_AUTOMATE`, et son tube : `TUBE_AUTOMATE` (la colonne de l'Économat s'en tire) |
| éclat | libre | lu sur l'image |
| planche d'icônes | 4×2 imposé | recomposée à l'intégration |

Le traitement d'intégration (recadrage, planche remise en cases égales, alpha
prémultiplié, éclaircissement ×1,30 des décalques) est refait à chaque
livraison — inutile de le préparer soi-même, un rendu propre sur fond
transparent suffit.

### 15a. LES DEUX MARCHANDS — `meta-automate.webp` et `meta-aine.webp`

La bible du lore (`docs/lore.md`, §8, 28/11) sépare les deux comptoirs. Le
« Semblable, le Sujet 12 » n'existe plus. **L'automate est livré (29/11) ; l'image de l'Aîné en place reste
provisoire** : la charte visuelle attend encore ses précisions (forme des
écrans et des voyants, place de la fusion, station d'avant ou en mode
survie). Ce qui suit fixe seulement ce que le **code** exige. Le style, lui,
reste à décider avec le concepteur.

**L'AUTOMATE de l'Économat** — `meta-automate.webp` — **LIVRÉ le 29/11**
**624 × 879 une fois recadré · décalque, vu de face, sans perspective**

L'image est arrivée en JFIF, un damier gris PEINT à la place de la
transparence, jusque dans le tube. Le détourage a recalé le damier (cases de
20,47 px), pris la silhouette en polygone net, et remplacé l'intérieur du
tube par un verre à peine teinté. Une nouvelle version gagnerait à arriver
en PNG transparent.

Le tube dessiné est plus étroit que les 44 % demandés : on a accordé la
**salle** à l'image, pas l'inverse. La colonne de pesée de l'Économat se tire
désormais du tube (`TUBE_AUTOMATE`, `tubeAutomate`) : ~82 × 203 u au lieu
de 160 × 380. Une nouvelle image change les fractions de `TUBE_AUTOMATE`,
relevées sur le fichier, et la salle suit.

Ce que la demande d'origine disait :

Un automate de la station qui pèse le condensat et rend des provisions,
**sans savoir à qui il a affaire** : une machine, pas un personnage (ni
visage, ni yeux, rien qui regarde). Deux contraintes viennent de la salle :

- l'image est **carrée** et se pose sur 380 u de haut, derrière la grille ;
- **un tube ou une colonne transparente au centre**, sur **44 % de la
  largeur** et presque toute la hauteur : c'est la colonne de pesée physique
  de la salle (hydrophile, 160 u de large), qui retient le liquide. Un dessin
  sans colonne à cet endroit montrerait le liquide retenu dans le vide.

Le provisoire d'avant venait de Blender (`tools/images/blender/automate.py`,
gardé comme banc d'essai).

**Sa planche animée** (facultative, pas encore faite pour l'image livrée) — `meta-automate-anime.webp` :
8 vues de la même pièce côte à côte (bande 4096 × 512, chaque vue au même
cadrage que l'image fixe), jouées à 12 par seconde. La vue 0 est l'image
fixe. Dans le provisoire, les voyants s'allument en chenillard et l'index
du tube monte, comme une pesée. Une vidéo courte en boucle convient aussi :
`tools/images/planche.py meta-automate video.mp4` en tire les vues.

**L'AÎNÉ, alias « Sujet 1 », au comptoir du hub** — `meta-aine.webp`
**512 × 1203 (rapport 0,426) · PNG ou WebP transparent · décalque**

Une part ancienne du volume, **ou** un autre : l'ambiguïté est voulue,
l'image ne doit pas trancher. La même matière que le joueur, plus vieille.
En attendant, c'est l'ancienne capsule de liquide du Sujet 12, qui disait
déjà « la même matière que le joueur ». Une autre forme est possible : il
suffit alors de corriger `RAPPORT_AINE` dans `src/game/metaAssets.ts`.
Une planche animée `meta-aine-anime.webp` (8 vues) est acceptée de la même
façon.

Invite de génération de la capsule provisoire (à reprendre quand la forme de l'Aîné sera fixée) :

```
Flat orthographic 2D game sprite of a captive liquid creature held in a containment
capsule, front view: a heavy viscous mass of pale blue-green fluid (#7fc9c2) sagging
under its own weight inside a dull metal capsule with reinforced rings top and bottom,
faint internal sediment and small clinging bubbles, one single dim luminous core deep
inside the mass (#a9ffd6) reading as quiet attention, slack tired silhouette, thin cold
rim light from above, worn industrial orbital research station, muted cold palette,
low brightness, evenly lit, isolated on transparent background, flat 2D game asset,
no perspective, no text
```
Négatif : `face, eyes, mouth, humanoid, character design, mascot, cute, anthropomorphic, arms, bright colors, warm colors, neon, perspective, ground shadow, background, text, watermark`

Au-dessus du fluide, le jeu dessine lui-même la **présence** de chacun
(`src/render/presenceMarchand.ts`) : l'automate cadence sa pesée (un trait
ambre par crans, des équerres de lecture), l'Aîné respire (une lueur menthe
lente). Les images n'ont donc pas à porter de halo.

### 15b. LE BANC DES MÉMOIRES — `meta-banc.webp`
**1024×512 · PNG/WebP transparent · décalque**

Le pupitre qu'on touche pour ouvrir le cycle des états. Du mobilier de
laboratoire, pas une borne d'arcade.

```
Flat orthographic front view of a low laboratory console lectern, wide and shallow,
dark steel-blue metal body with visible seams and rivets, a slanted dark glass reading
panel inset in the top surface, a row of small unlit indicator studs along the front
edge, faint mint-green glow (#6dffb8) leaking from under the panel and from a thin
engraved line across the body, worn edges, orbital research station,
muted cold palette, evenly lit, isolated on transparent background, flat 2D game asset,
no perspective, no text
```
Négatif : `screen content, user interface, letters, numbers, symbols, keyboard, chair, floor, perspective, ground shadow, background, bright glow, neon, text, watermark`

### 15c. L'ALCÔVE D'ÉTAL — `meta-alcove.webp`
**512×512 · PNG/WebP transparent · décalque**

La niche où le corps se glisse pour acheter. Une seule pièce, répétée à chaque
plot posé — donc NEUTRE : ni article dedans, ni prix (le jeu les dessine).

```
Flat orthographic front view of an empty recessed wall alcove for a shop stall, square
three-sided metal niche, dark steel-blue panels with visible seams, a plain shelf ledge
across the lower third, a small empty label holder plate under the shelf, dim cold light
washing the inner back wall, worn metal edges, orbital research station,
muted cold palette, low brightness, isolated on transparent background, flat 2D game
asset, no perspective, no text
```
Négatif : `products, goods, items, bottles, price tag, letters, numbers, shopkeeper, perspective, ground shadow, background, warm light, text, watermark`

### 15d. L'ÉCLAT DE MÉMOIRE — `meta-eclat.webp`
**256×256 · PNG/WebP transparent · 2D (dessiné par-dessus le fluide)**

L'information cristallisée, ramassée au contact. Petite, franche, lisible même
noyée dans l'eau.

```
Flat orthographic 2D game sprite of a small floating memory crystal shard, sharp
elongated diamond shape seen face on, translucent mint green (#8effcd) with pale white
inner facets, a bright concentrated highlight near the upper facet, clean crisp edges,
faint cold glow around the silhouette, sci-fi game icon, isolated on
transparent background, flat 2D game asset, no perspective, no text
```
Négatif : `hand, holder, base, pedestal, background, ground shadow, warm colors, rainbow, lens flare, text, watermark`

*Option luxe* — si vous voulez une vraie rotation plutôt qu'un pivot à plat :
une bande `2048×256` de **8 vues** du même cristal tournant sur son axe
vertical, régulièrement espacées, même cadrage et même échelle d'une case à
l'autre. Nommez-la pareil : le moteur détecte la bande à ses proportions.

### 15e. LA PLANCHE D'ICÔNES DU MÉTA — `meta-icones.webp`
**1024×512 · PNG/WebP transparent · grille 4×2 de cases 256 · 2D**

Les articles du commerce et les monnaies. Aujourd'hui ce sont des EMOJI, qui
changent de dessin d'une machine à l'autre (Windows, Steam Deck, Mac) et
cassent l'unité graphique ; cette planche les remplace partout.

L'ordre des cases est IMPOSÉ — de gauche à droite, ligne du haut puis ligne du
bas :

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **haut** | fiole de gouttes | recharge de dashs | clef de cachette | échantillon de secours |
| **bas** | sac surprise | éclat de mémoire | goutte de condensat | vie (échantillon de secours du corps) |

```
Sheet of 8 video game inventory icons arranged in a strict 4 by 2 grid on a fully
transparent background, each icon centred in its own equal square cell with generous
even margins, identical style and identical visual weight across all eight: a small
sealed vial of pale blue liquid, a stylised burst of three cold vapour jets, an angular
maintenance key, a rounded containment sample cell, a plain closed cloth pouch, a
faceted mint green crystal shard, a single fat cyan water droplet, a soft rounded
blue-white droplet with a pale core. Flat orthographic 2D icons, thin crisp outlines,
cold muted space station palette, low saturation, subtle inner shading,
no cell borders, no grid lines, no labels, no text, no drop shadows
```
Négatif : `text, letters, numbers, labels, captions, grid lines, cell borders, frames, drop shadow, background, gradient background, photorealism, 3d render, perspective, warm colors, gold, bright neon, watermark`

**Si la grille sort mal** (c'est le prompt le plus difficile de la fiche : les
générateurs alignent mal et changent de style d'une case à l'autre) : générez
les **huit icônes séparément** en 512×512, nommez-les `meta-icone-1.webp` à
`meta-icone-8.webp` dans l'ordre du tableau ci-dessus, et **j'assemble la
planche** — c'est deux minutes de traitement à l'intégration, et le résultat
est bien plus régulier.

## Ce que je peux faire sans générateur d'images

Vecteurs SVG (logo, cadres, icônes, écusson au trait) et textures procédurales en
shader (le décor actuel : étoiles, nébulosité, caustiques, métal brossé…). Les
prompts ci-dessus visent Midjourney, DALL·E, Flux, Stable Diffusion, etc.

## 16. LE SAS DE RACCORD — `sas-raccord.webp` et `sas-raccord-v.webp` — PRIORITÉ 1

> **✅ LIVRÉ le 18/11/2026, rendu dans Blender** (`tools/images/blender/sas_raccord.py`,
> d'après la référence ci-dessous) : la géométrie imposée est tenue (1024 ×
> 1280, ouverture centrée de 800 px à alpha nul, brides de 300 à 410 et de 615
> à 725). `tools/images/sas_atlas.py` fond les moignons au transparent sur
> leurs 130 derniers px (sur l'alpha : un fondu de matière s'éteignait mal sous
> la lumière) et tourne la pièce pour `sas-raccord-v`. Mesures : luminance
> 0,20, bord plein 0 %, 26 et 27 Ko. En jeu, `__decor()` liste les sas du hub
> aux tailles attendues (384 × 480, 480 × 384), centrés sur leurs jonctions.

**Toujours manquant au 10/09/2026.** Le moteur pose déjà la pièce à chaque
jonction (quatorze sur le module Méduse) et n'attend que le fichier : c'est
l'image qui change le plus le jeu pour un seul prompt.

**Référence fournie par le concepteur : `docs/reference/sas-raccord-reference.png`.**
C'est elle qui fait foi — les lignes ci-dessous ne font que la traduire en
contraintes de fabrication. Elle corrige au passage la règle commune de
palette : sur cette pièce les veilleuses sont **ambre**, pas cyan.

**1024 × 1280 · PNG/WebP TRANSPARENT · décalque** (et son quart de tour,
1280 × 1024 pour `sas-raccord-v.webp` — envoyez la pièce une seule fois si
vous préférez, je produis la rotation).

La pièce qui JOINT deux modules de la station. Le jeu la pose tout seul, à
chaque bout de couloir raccordé : elle se plante SUR la couture entre deux
coques, à cheval sur le mur traversé et sur le col du couloir. Son rôle est
double — cacher le joint entre deux parois qui ne se tuilent pas pareil, et
dire à l'œil que le passage est un vrai sas, pas un trou dans un mur.

### La géométrie est imposée — c'est le seul point non négociable

Le moteur ne recadre pas la planche : il la pose entière, à son rapport, et
il compte que **l'ouverture dessinée tombe pile sur la porte percée**. Donc,
sur une planche de 1024 × 1280 :

| élément | position |
|---|---|
| ouverture vide (transparente) | **centrée**, **800 px de haut** (les 5/8 de la hauteur), ~200 px de large |
| bride gauche | de x ≈ 300 à x ≈ 410 |
| bride droite | de x ≈ 615 à x ≈ 725 |
| moignon de coque | les ~250 px de chaque bord, **fondus au transparent sur le bord extrême** |
| col (au-dessus / au-dessous de l'ouverture) | 240 px en haut, 240 px en bas |

Les 800 px d'ouverture doivent être **franchement transparents** : c'est par
là qu'on entre, le fluide et le corps passent devant. Un décalque opaque au
milieu boucherait visuellement le passage.

Ne dessinez pas les longs fûts de modules de la référence : le moteur peint
déjà les coques, avec leur propre matière. Ce qu'il manque, c'est le collier
central — **cadrez sur les deux brides**, et laissez juste un moignon de
coque de chaque côté qui s'éteint en transparence au bord de la planche.
C'est ce moignon qui recouvre la couture.

### Le dessin

Un COL D'AMARRAGE vu de profil, comme le reste du jeu, exactement dans
l'esprit de la référence : deux brides de métal épaisses boulonnées face à
face, l'ouverture en pastille arrondie entre elles, un vérin hydraulique
vertical avec sa biellette de part et d'autre, quatre petites veilleuses
carrées ambre, tôle rivée, lignes de soudure, peinture usée.

```
side view of a spacecraft docking collar, two thick bolted metal flanges facing each other, tall rounded-rectangle passage opening between them, vertical hydraulic ram with linkage arms on each side, four small square amber indicator lamps, riveted panelled steel, weld seams, worn paint, scuffs and grime in the recesses, orbital research station, cold grey-blue palette with warm amber accents, evenly lit, flat 2D game asset, orthographic side elevation, no perspective, no text
```

Négatif : `perspective, vanishing point, text, watermark, background, ground shadow, closed door, hatch cover, sealed, people, logo, long cylinder body`

### Palette relevée sur la référence

`#14181c` fond / creux · `#22262b` ombres de tôle · `#3f454c`–`#5a6068`
métal principal · `#7d838a` arêtes vives · `#9aa3ab` chrome des vérins ·
`#e8951f` cœur des veilleuses, `#c96f14` leur cerne.

Le moteur refroidit et atténue les décalques (opacité 0,75) : générez plus
contrasté et un cran plus clair que le rendu voulu.

### Ce que ça donne en jeu

Sur le module Méduse, quatorze jonctions ; chaque sas est posé à 384 × 480
unités monde, l'ouverture couvrant exactement les 300 unités de la porte, le
col montant 90 unités au-dessus et au-dessous. Aucun sas n'en chevauche un
autre — le couloir le plus court du hub mesure 428 unités.

Déposez les fichiers dans `public/assets/` sous ces noms exacts — ils
apparaîtront aussitôt dans la bibliothèque d'images, rubrique « Coque &
fonds ». **Tant que les fichiers manquent, les jonctions restent telles
qu'elles sont** : rien ne casse, la pièce s'ajoute quand elle arrive.
Vérification en jeu : `__decor()` dans la console liste les décalques
envoyés au rendu — les sas y apparaissent sous `sas-raccord`.

---

## 17. LES DÉCALQUES ANIMÉS — `<fichier>-anime.webp`

**Une bande horizontale de vues côte à côte · WebP TRANSPARENT · ≤ 4096 px de large**

Une planche de vues posée à côté de l'image fixe (`decal-vanne-anime.webp`
à côté de `decal-vanne.webp`) et la pièce s'anime dans le jeu — absente, la
pièce reste fixe. Le nombre de vues n'est écrit nulle part : il se déduit du
rapport entre la bande et l'image fixe, donc **chaque vue a exactement le
rapport de l'image fixe**. Le moteur joue 12 vues par seconde ; 8 vues font
une boucle de deux tiers de seconde (une vanne qui tourne, une vapeur qui
sort), 12 un mouvement plus long. Détail : `docs/charte-visuelle.md` §8,
`src/render/planche.ts`.

**Comment on la fabrique.** Pas d'image par vue au générateur d'images : deux
tirages du même prompt ne se ressemblent pas. On part de l'image fixe LIVRÉE
et on demande une vidéo à un générateur image-vers-vidéo (Kling, Runway,
Luma, Veo…) :

```
Animate this exact image as a seamless loop: static camera, no zoom, no pan,
nothing enters or leaves the frame, the background stays perfectly still and
transparent; only the <valve wheel> moves — <one slow full rotation>. 2 seconds,
loop the first and last frames identically. Keep the exact colors and lighting.
```

Puis, sur votre poste :

```bash
python3 tools/images/planche.py decal-vanne vanne.webm          # ou un dossier de PNG
python3 tools/images/prepare.py decal-vanne-anime               # livre public/assets/
```

`planche.py` vérifie le rapport de chaque vue, exige la transparence (un
WebM VP9 la porte ; un MP4 ne le peut pas : `--sans-alpha`, et il faudra
détourer les vues avant), réduit les vues pour que la bande tienne dans
4096 px, et écrit le master dans `masters/images/`. `prepare.py` le livre
comme le reste.

**Ce qui vaut la peine d'être animé** (dans cet ordre) : la vanne (elle
tourne), l'écran allumé (il scintille), la gouttière de la serre (l'eau y
coule), le blé nain (il ondule). Pas le sas de raccord ni les fioles : rien
n'y bouge par nature.

**Livrées le 13/11/2026** : la vanne (`decal-vanne-anime`, 8 vues — le volant
de cinq rayons tourne de 72°, la boucle se referme exactement) et l'image
fixe avec elle, refaites dans Blender (`tools/images/blender/vanne.py`) ;
l'écran allumé (`decal-ecran-on-anime`, 8 vues : balayage, voyants,
`tools/images/ecran_anime.py`, tiré de l'image fixe livrée) ; l'éclat de
mémoire (`meta-eclat`, une bande de 24 vues carrées, `tools/images/blender/
eclat.py`). Le même jour, `wall` et `tank-bg` refaits raccordables
(`tools/images/blender/surfaces.py`).

**La phrase du mouvement, pièce par pièce** (à substituer dans le gabarit
ci-dessus ; la vanne a la sienne en §19, après sa reprise) :

| bande | seulement ceci bouge | durée · vues |
| --- | --- | --- |
| `decal-ecran-on-anime.webp` | `the glowing screen content: faint scanlines drift downward, the pale diagram on the screen redraws itself slowly, one small indicator lamp blinks twice; the housing, cables and knobs do not move` | 2 s · 12 vues |
| `serre-rampe-anime.webp` (et `-a`) | `the faint cyan nutrient water inside the gutter: it flows steadily from left to right with small ripples; the LED bar, brackets and gutter body do not move` | 2 s · 12 vues |
| `serre-ble-nain-anime.webp` | `the wheat stalks and ears: they sway very gently as in a slow draft, a few millimetres, returning to rest; the tray and pebbles do not move` | 2 s · 12 vues |

Une bande est **transparente** : demandez la vidéo sur fond uni noir ou
vert si le générateur ne sort pas d'alpha, `planche.py` détoure ensuite les
vues (`--sans-alpha`), et vérifiez la première et la dernière vue côte à
côte — si elles diffèrent, la boucle saute.

---

## 18. LES SURFACES À REFAIRE — `grille.webp`, `tank-bg.webp` (et `wall.webp`, §5)

Trois textures répétées montrent leur couture : `prepare.py --audit` du
10/09 mesure la grille à **4,6 / 4,7**, le vieux mur à **1,9 / 4,7**, le
fond de cuve à **3,2 / 1,9** — le seuil est 3,0. On les voit se répéter
dans toute cuve un peu large. Les trois sont des tuiles de 1024², sans
transparence, `--tile` chez Midjourney, *seamless* ailleurs. Avant d'envoyer,
`python3 tools/images/prepare.py --verifie <nom>` dit le raccord ; si le
générateur ne tient pas la couture de la grille, envoyez quand même : un
panneau perforé se recadre à un nombre entier de trous, je le fais.

### 18a. L'évent — `grille.webp` ✗ À REFAIRE

> Depuis le 27/09, la grille livrée loge dans la moitié haute de
> `filtres-atlas.webp` (§32), bordée de sa propre répétition : l'unité de
> texture sert aussi au rideau. Sa couture (raccord 4,6 / 4,7) y est restée
> telle quelle — la refonte de l'évent la remplacera.
**1024×1024 · tileable · pas de transparence · luminance ≤ 0,32**

```
[PRÉAMBULE — charte §5]
Seamless tileable texture of a dark perforated steel vent panel seen flat
from directly above: a strictly regular square grid of small round holes
punched through dull blue-grey sheet metal (#10151c to #2a3542), each hole
a pure black void with a faint countersunk rim, the hole pattern continuing
EXACTLY across all four edges so the texture repeats with no visible seam,
matte finish, low contrast, uniform grain
```
Négatif : négatif commun + `rust, hexagonal mesh, warped grid, uneven holes,
large holes, bright reflections, panel border`

### 18b. Le fond de cuve — `tank-bg.webp` ✅ REDESSINÉ DANS BLENDER (13/11)

> **Devenu une GRANDE DALLE le 16/11** (`tools/images/blender/fond_cuve.py`).
> Vu en jeu, le carreau de 900 unités se lisait « très basique » : deux
> baies, le même hublot quatre à six fois par tableau. La dalle fait trois
> carreaux sur deux (3072 × 2048 px, 2700 × 1800 unités : `FOND_DALLE`,
> `src/render/fondCuve.ts`) — un tableau standard n'en voit qu'une — et
> porte douze baies, un équipement différent dans chacune. Même ossature,
> mêmes matières, même luminance (0,109 mesurée). Le même jour : la trame de
> mesure du shader est retirée, et la paroi est collée au monde (plus de
> parallaxe). La scène se bâtit À PART (`fond-cuve`), sans `vide_scene()`.
> Livraison : `prepare.py tank-bg --depuis masters/images/fond-cuve`.


> Plus de prompt à envoyer : le fond se dessine dans l'atelier
> (`tools/images/blender/surfaces.py`, `cuve()`) — une ossature de cuve
> d'essai : deux montants en I et une traverse par carreau, une baie au
> hublot (lueur sarcelle de l'eau voisine) et à réglette graduée, une baie
> à évent et boîtier de mesure, deux conduites qui traversent, le marquage
> « CUVE 21 ». Mesuré à la livraison : luminance 0,11, raccord 0,5 / 1,0,
> aucun chaud, 15 Ko. Le texte ci-dessous reste pour mémoire.

**1024×1024 · tileable · pas de transparence · luminance visée 0,10 à 0,15**

Le fond est ce qu'on voit sous l'eau : il doit rester **plus sombre que les
parois** (0,17). Le liséré cyan tourne aujourd'hui en boucle sans retomber
sur lui-même au bord ; c'est lui qui trahit la couture.

```
[PRÉAMBULE — charte §5]
Seamless tileable texture of the floor of a laboratory containment tank
seen flat from directly above: large dark riveted steel plates (#0a1420)
with thin recessed seams, a few flush conduit covers and small square drain
grilles, two thin straight cyan trim lines (#63b7e6) crossing the whole
tile and meeting their own ends exactly at the edges, very low brightness,
uniform grain, perfect tiling on both axes
```
Négatif : négatif commun + `water, puddles, reflections, rust, diagonal
lines, bright lines, panel border`

---

## 19. LA VANNE, REPRISE — `decal-vanne.webp` ✗ À REFAIRE, puis `decal-vanne-anime.webp`

**1024×1536 (rapport 2:3, imposé) · PNG/WebP TRANSPARENT · décalque**

La vanne livrée est **coupée par son cadre sur 11 % du bord** : son tuyau
file hors de l'image en haut et en bas, et la pièce se lit comme une
vignette collée dès qu'on la pose seule. Le rapport 2:3 ne se discute pas :
les tableaux la posent en 190×285 et 150×225, une autre forme se
centrerait plus petite. C'est aussi la **première pièce à animer** (§17) —
refaire la fixe d'abord, la bande ensuite, depuis la fixe livrée.

```
[PRÉAMBULE — charte §5]
Flat orthographic FRONT elevation of a large industrial valve on a short
vertical pipe section: a heavy cast-iron handwheel with six spokes seen
exactly face on, mounted on a bonnet with a packing nut, the pipe ending
ABOVE and BELOW in bolted flanges that sit fully INSIDE the frame with a
clear transparent margin all around, one thin cyan trim ring (#63b7e6) on
the bonnet, riveted wall brackets, worn paint, isolated on transparent
background, flat 2D game sprite, no ground shadow
```
Négatif : négatif commun + `pipe leaving the frame, cropped, cut off,
background, ground shadow, tilt, three-quarter view`

**La bande animée**, depuis la fixe livrée (image-vers-vidéo) :

```
Animate this exact image as a seamless loop: static camera, no zoom, no pan,
nothing enters or leaves the frame, the background stays perfectly still and
transparent; only the HANDWHEEL turns — one slow full clockwise rotation,
constant speed, the pipe and brackets do not move. 2 seconds, loop the first
and last frames identically. Keep the exact colors and lighting.
```
Puis `planche.py decal-vanne <vidéo>` et `prepare.py decal-vanne-anime` :
huit vues suffisent à une roue à six rayons (le mouvement se referme).

---

## 20. LES STATIONS DU HUB — cinq décalques pour le module Méduse

> **✅ LIVRÉES le 17/11/2026, rendues dans Blender** (`tools/images/blender/hub_stations.py`,
> dans l'atelier de la chaufferie) — les prompts ci-dessous restent la
> description de chaque pièce. **Le hub va changer** (le concepteur, 17/11) :
> les pièces ne sont PAS posées par le code ; ce sont cinq sortes de décor de
> l'éditeur (bouton « Station du hub », la pièce se choisit dans le panneau)
> que l'admin pose, dimensionne et multiplie où il veut. Une pièce `hub-*`
> posée près du plot d'une station EN PANNE (le plot, plus 400 de marge — la
> zone des écrans qui s'éteignent) s'assombrit en jeu : désaturée de 35 %, 45 %
> de sa luminance (`DecalDef.panne`, posé par `appliqueReparations`, jamais
> écrit dans un fichier). Réparée, elle revient. Opacité par défaut d'un
> décalque : 0,55 — le curseur « Opacité » du panneau la rend pleine.
> Mesures (`prepare.py`, famille « décalque ») : luminance 0,12 à 0,17, bord
> plein 0 %, 18 à 36 Ko. Refaire : `stations()` puis `lance(list(PIECES),
> SORTIE, 384)`, copier `SORTIE/alpha/<nom>.png` dans `masters/images/`, puis
> `prepare.py <nom>`.

Le hub est le tableau le plus joué, et ses **stations** (celles du tableau
des avaries) n'y sont que des plots nus : un rectangle au sol que le corps
touche pour payer la réparation. Leur illustration existe pour l'écran
(`public/assets/avaries/`), pas pour la cuve. Cinq pièces de machinerie,
dans la famille de l'écran de contrôle et de la vanne (**vue de FACE
orthographique**, détourée, sans ombre au sol), posées sur le plot de
chaque station. Les rapports sont **ceux des plots** (`src/game/hub.ts`) :
un décalque se centre à son rapport, une autre forme se poserait plus
petite.

L'aile des endormis a déjà ses fioles ; la passerelle est un passage : pas
de pièce pour ces deux-là. **Une seule image par station**, en état de
marche — comme pour l'écran des avaries, c'est le moteur qui assombrit le
module en panne.

Déposez sous ces noms exacts ; j'ajoute les sortes à l'éditeur (groupe
« Décor (sans physique) ») et je les pose sur les plots à la livraison.

### 20a. Le réseau d'éclairage — `hub-eclairage.webp`
**1024×1024 (1:1) · transparent**

```
[PRÉAMBULE — charte §5]
Flat orthographic front view of a wall-mounted electrical distribution
cabinet with its door open: rows of large lever switches and ceramic fuse
cartridges on a dark steel backplate, bundled cables leaving through the
top in a tray, one small unlit indicator lamp per row, engraved blank
plates (no letters), worn paint and grime in the recesses, isolated on
transparent background, flat 2D game sprite, no ground shadow
```
Négatif : négatif commun + `text, numbers, glowing, sparks, background,
ground shadow, three-quarter view`

### 20b. La table de départ — `hub-table-depart.webp`
**1536×512 (3:1) · transparent**

```
[PRÉAMBULE — charte §5]
Flat orthographic front view of a long low launch console bench: a dark
steel body with a slanted top carrying a row of round pressure gauges with
blank dials, a brass hand rail along the front edge, a chart table surface
with faint grid lines on the right, a few rotary knobs and toggle switches,
one thin cyan trim line (#63b7e6) along the base, rivets and worn edges,
isolated on transparent background, flat 2D game sprite, no ground shadow
```
Négatif : négatif commun + `text, numbers, screen content, chair, glowing,
background, ground shadow`

### 20c. Le mur des records — `hub-mur-records.webp`
**1536×439 (3,5:1) · transparent**

```
[PRÉAMBULE — charte §5]
Flat orthographic front view of a long wall panel of mechanical record
counters: rows of split-flap display windows all BLANK (no digits, no
letters), small engraved nameplates left empty, a few round dial gauges
with plain needles, a brass frame around the whole panel, dark riveted
steel, one thin cyan trim line (#63b7e6) along the top edge, worn paint,
isolated on transparent background, flat 2D game sprite, no ground shadow
```
Négatif : négatif commun + `text, numbers, letters, digits, screen,
glowing, background, ground shadow`

### 20d. Le bac d'essai — `hub-bac-sable.webp`
**1024×1024 (1:1) · transparent**

```
[PRÉAMBULE — charte §5]
Flat orthographic front view of a square laboratory test basin: a shallow
open steel tray on a riveted stand, a grid of calibration marks etched on
the inner back wall (plain ticks, no digits), four small adjustable
nozzles on the rim, a drain valve underneath, a faint film of cyan-tinted
water (#63b7e6) at the bottom of the tray, dark blue-grey metal, worn
edges, isolated on transparent background, flat 2D game sprite, no ground
shadow
```
Négatif : négatif commun + `text, numbers, sand, soil, glowing,
background, ground shadow`

### 20e. Le distillateur de primes — `hub-distillateur.webp`
**1024×1024 (1:1) · transparent**

```
[PRÉAMBULE — charte §5]
Flat orthographic front view of a laboratory distillation column: a squat
boiler at the base, a tall riveted steel column with three glass bulbs
holding pale blue liquid (#a7ddf5), a condenser coil of dull copper on the
side, small valves and a round pressure gauge with a blank dial, one small
amber pilot lamp (#e8951f) near the base, weld seams and worn paint,
isolated on transparent background, flat 2D game sprite, no ground shadow
```
Négatif : négatif commun + `text, numbers, purple neon, glowing liquid,
bright colors, background, ground shadow`

---

## 21. DEUX PLAFONDS DE PLUS — `plafond-serre.webp`, `plafond-hub.webp`

Six variantes sont livrées (§13) et **aucun tableau n'en demande une** au
10/09 — je les attribue de mon côté (givre → chambre froide et dépôt de
givre, chaufferie → cuve thermique, hélice → conduit et évent, brèche →
galerie noyée, planète → dérive, observatoire → miroirs et prisme). Manquent
les deux salles qui ont le plus de caractère : la serre, et le hub.

Même famille que §13 : 1024² vu du DESSOUS, sombre (luminance ≤ 0,24), les
verrières et barres plus claires que tout le reste, répété en miroir (pas
de raccord à tenir).

### 21a. `plafond-serre.webp`

```
[PRÉAMBULE — charte §5]
Looking straight UP at the ceiling of a hydroponic greenhouse bay in an
orbital research station, orthographic view from below: dark crossing
beams and cable trays, several long horticultural light bars glowing cold
white (#d6e8f5) with a faint green cast (#3fd69b) at their ends, hanging
drip lines and misting nozzles, condensation beads on the dark metal, a
few round portholes showing black space, the lit bars clearly brighter
than everything else, flat 2D game texture
```
Négatif : négatif commun + `plants hanging into view, leaves, sunlight,
warm light, pink, magenta, floor, people`

### 21b. `plafond-hub.webp` — le module Méduse

> **✅ LIVRÉ le 17/11/2026, rendu dans Blender** (`plafond_hub()` dans
> `hub_stations.py`) : la verrière aux seize nervures incurvées, le verre froid
> qui s'éteint vers la jante sur le vide étoilé, douze hublots, la tôle
> rivetée. Luminance 0,16 (0,24 permis), 63 Ko. Le champ « Plafond du reflet »
> du tableau propose « hub ».

```
[PRÉAMBULE — charte §5]
Looking straight UP at the ceiling of the central hub module of an orbital
research station, orthographic view from below: one large round skylight
in the middle with radial mullions like the ribs of a jellyfish bell, glass
glowing cold white (#d6e8f5) over black space with sparse stars, a ring of
small round portholes around it, dark riveted structure with cable trays
and thick pipes between them, the glass clearly brighter than everything
else, flat 2D game texture
```
Négatif : négatif commun + `floor, furniture, people, warm colors, planet,
sun, moon, lens flare`

---

## 22. LES PLANCHES DE LA RÉVÉLATION ET DU MIROIR — six planches de cinématique

Deux cinématiques jouent aujourd'hui sur des planches **recyclées** de
l'ouverture (`src/game/cinematique.ts`) : LA RÉVÉLATION (le sceau tombe,
trois battements) et LE MIROIR (la fin de l'arc, quatre battements). Six
planches, trois par cinématique, même famille que §11 : **1600×900**, marge
sur les bords, aucun texte, luminance ≤ 0,50, ≤ 260 Ko. Elles ne se
chargent qu'à la lecture de leur cinématique.

Les répliques posées par le lecteur (rappel, pour l'image, pas pour le
prompt) :

| fichier | battement | réplique |
| --- | --- | --- |
| `revelation-1.webp` | tout est consigné, tout est lu | « Il ne reste rien à cacher. » |
| `revelation-2.webp` | la porte scellée | « Quelqu'un avait scellé cette porte en sachant ce qu'il faisait. » |
| `revelation-3.webp` | le secteur 4 s'ouvre | « Le sceau n'a plus de raison de tenir. » |
| `miroir-1.webp` | le convoyeur | « La route du plasma mène au convoyeur. Le convoyeur mène là-haut. » |
| `miroir-2.webp` | le télescope sans son miroir | « Un télescope achevé à un miroir près attend son œil. » |
| `miroir-3.webp` | le choix (deux battements) | « Devenir l'œil qui regarde l'univers… » |

### 22a. `revelation-1.webp`
```
[PRÉAMBULE — charte §5]
Wide cinematic frame, 16:9: the archive room of the laboratory, walls of
reel-to-reel tape decks and rows of bulbous cathode screens all lit with
pale cyan static, stacks of bound logbooks and pinned charts with no
readable writing, a single reading lamp off, dust in the still air, quiet
and exposed, cold palette
```
Négatif : négatif commun + `readable text, letters, numbers, people,
modern computers, flat screens`

### 22b. `revelation-2.webp`
```
[PRÉAMBULE — charte §5]
Wide cinematic frame, 16:9: a heavy bulkhead door seen from the front,
welded shut with a thick steel seal plate and crossed bars, a single
hand-painted diagonal stripe of dull red (#c8524a) across the seal, chains
and a padlock, frost at the joints, the corridor around it dark and still,
cold palette
```
Négatif : négatif commun + `text, symbols, people, open door, bright
light`

### 22c. `revelation-3.webp`
```
[PRÉAMBULE — charte §5]
Wide cinematic frame, 16:9: the same bulkhead now OPEN, its seal plate
fallen on the grating, cold pale light pouring through onto a long catwalk
beyond, and far at the end a round porthole framing a distant space
telescope against the stars, the sample as a faint glossy pool of water
at the threshold, cold palette
```
Négatif : négatif commun + `text, people, warm light, lens flare`

### 22d. `miroir-1.webp`
```
[PRÉAMBULE — charte §5]
Wide cinematic frame, 16:9: a long inclined conveyor tube rising through
the station, two field rails glowing dim violet (#9e6bc7) along its floor,
thin plasma arcs jumping between them, riveted ribs receding upward, a
hatch of cold light at the very top, cold palette with the single violet
accent
```
Négatif : négatif commun + `text, people, bright neon, pink, warm colors`

### 22e. `miroir-2.webp`
```
[PRÉAMBULE — charte §5]
Wide cinematic frame, 16:9: inside the observatory dome of an orbital research
station, a huge telescope tube seen from behind, its primary mirror cell
EMPTY — a bare circular cradle of steel spokes where the mirror should be —
stars and a faint nebula through the glass dome above, cables and a
maintenance gantry, cold blue-violet palette (#c99aff accents)
```
Négatif : négatif commun + `text, people, a mirror in place, bright
light, sun, planet`

### 22f. `miroir-3.webp`
```
[PRÉAMBULE — charte §5]
Wide cinematic frame, 16:9: the empty mirror cradle of the great telescope
now holding a perfect wobbling disc of water, its glossy surface reflecting
the whole starfield and the nebula like a liquid mirror, one small mint
green core (#a9ffd6) glowing quietly inside the water, the dome and the
stars beyond, calm and immense, cold palette
```
Négatif : négatif commun + `text, people, face, eye, warm colors, lens
flare`

---

## 23. LES PLANCHES D'ICÔNES DU CYCLE ET DES TROPHÉES — `cycle-icones.webp`, `trophees-icones.webp`

Même raison que la planche du méta (§15e) : les états du cycle, les
transformations et les trophées sont des **emoji**, qui changent de dessin
d'une machine à l'autre. Ces glyphes sont partout — le cycle des mémoires,
les cadenas de la carte de la station (❄ GLACE, ♨ VAPEUR), les trophées.
Même famille que `meta-icones.webp` : la passer en référence de style
(`--sref`), pour que les trois planches se lisent comme une seule série.

**Si la grille sort mal** (c'est toujours le prompt le plus dur) : les
icônes une par une en 512², nommées `cycle-icone-1.webp`… et
`trophee-icone-1.webp`… dans l'ordre des tableaux, j'assemble.

> **✅ LIVRÉES le 18/11/2026, rendues dans Blender** (`tools/images/blender/icones.py`,
> une pièce par case de 256 px, assemblées et CERNÉES par
> `tools/images/icones_planches.py` : à 24 px dans l'ATH, l'état courant est
> posé sur un fond de sa propre teinte — sans cerne, la goutte s'y noyait).
> Branchées par `src/game/iconesPeintes.ts` : l'écran du cycle, les rayons du
> codex, les transformations (qui n'avaient aucune icône), les logements du
> cadran de l'ATH (les boutons d'interface restent au trait), les badges de la
> carte de la station (son cadenas devient le `verrou` au trait), les trophées.
> Sans les planches, chaque endroit retombe sur son ancien dessin. Mesures
> (famille « planche d'icônes ») : cycle luminance 0,31, 17 % de pixels chauds
> (la vapeur, chaude dans la charte), 55 Ko ; trophées 0,28, 2 %, 46 Ko.

### 23a. Le cycle — `cycle-icones.webp`
**1024×768 · transparent · grille 4×3 de cases 256 · 2D**

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **haut** — les états | SOLIDE (cristal) | LIQUIDE (goutte) | GAZ (nuée) | PLASMA (arc) |
| **milieu** | FUSION (cristal → goutte) | LIQUÉFACTION (nuée → goutte) | SOLIDIFICATION (goutte → cristal) | VAPORISATION (goutte → nuée) |
| **bas** | SUBLIMATION (cristal → nuée) | CONDENSATION (nuée → cristal) | IONISATION (nuée → arc) | DÉIONISATION (arc → nuée) |

```
[PRÉAMBULE — charte §5]
Sheet of 12 video game icons arranged in a strict 4 by 3 grid on a fully
transparent background, each icon centred in its own equal square cell
with generous even margins, identical style and identical visual weight
across all twelve. Top row, the four states: a faceted ice crystal
(#a7ddf5), a single fat water droplet (#63b7e6), a soft rounded puff of
vapour (#f2c98e), a small forked plasma arc (#c99aff). Middle and bottom
rows, eight transformations, each drawn as a SMALL source symbol on the
left turning into a SMALL target symbol on the right with a thin curved
arrow between them: crystal→droplet, puff→droplet, droplet→crystal,
droplet→puff, crystal→puff, puff→crystal, puff→arc, arc→puff. Flat
orthographic 2D icons, thin crisp outlines, low saturation, subtle inner
shading, no cell borders, no grid lines, no labels
```
Négatif : négatif commun + `text, letters, numbers, labels, grid lines,
cell borders, frames, photorealism, 3d render, gold, bright neon, rainbow`

### 23b. Les trophées — `trophees-icones.webp`
**1024×512 · transparent · grille 4×2 de cases 256 · 2D**

| | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| **haut** | SANS UNE GOUTTE (une goutte entière dans un anneau) | PALET PARFAIT (un palet de glace) | TROIS ÉTATS (cristal, goutte et nuée en triangle) | LA LIGNE DE CRÊTE (une ligne de crête, un fanion au sommet) |
| **bas** | MIROIR VIVANT (un rayon brisé sur un cristal) | RECONDENSÉ (cinq perles sur une plaque) | L'INTÉGRALE (une orbite bouclée autour d'une station) | OPÉRATEUR DE NUIT (un croissant de lune sur un pupitre) |

```
[PRÉAMBULE — charte §5]
Sheet of 8 video game achievement icons arranged in a strict 4 by 2 grid
on a fully transparent background, each icon centred in its own equal
square cell with generous even margins, identical style and identical
visual weight across all eight: a whole water droplet inside a thin ring,
a flat round ice puck, a crystal, a droplet and a puff of vapour arranged
in a small triangle, a mountain ridge line with a tiny flag on the peak, a
thin beam of light bending off a crystal, five small dew beads on a flat
plate, a closed orbit ring around a tiny space station, a crescent moon
over a small console. Flat orthographic 2D icons, thin crisp outlines,
cold muted palette with cyan (#63b7e6) and ice (#a7ddf5) accents, subtle
inner shading, no cell borders, no grid lines, no labels
```
Négatif : négatif commun + `text, letters, numbers, labels, grid lines,
cell borders, frames, photorealism, 3d render, gold, trophy cup, medal,
bright neon`

---

## 24. L'ATLAS DES PAROIS N° 2 — les biomes (phase 2)

> ✅ **L'atlas n° 1 est redessiné dans Blender le 13/11**
> (`tools/images/blender/habillages.py`). Ce sont les mêmes huit sujets, dans l'acier
> et la lumière du mur et du fond de cuve. Chaque case est un carreau raccordable,
> rendu seul ; le script assemble ensuite l'atlas hors de Blender
> (`python -I tools/images/blender/habillages.py <rendus> masters/images/paroi-atlas.png`).
> Mesures : luminance 0,13 (0,14 avant), 1 % de pixels chauds (les chevrons, les câbles ocre
> et sang), 107 Ko (1 056 avant). Les cases mesurent 0,2 à 1,1 au raccord, sauf les
> caissons (4,2 en x) : le bord tombe sur le biseau continu d'une caisse, et à l'œil
> en 2×2 rien ne se voit. L'atlas n° 2 ci-dessous se fera dans le même atelier.

L'atlas livré (`paroi-atlas.webp`, huit habillages : caissons, conduites,
poutrelle, blindage, aération, hublot, écrans, câbles) est **neutre** : la
même paroi de la chambre froide à la cuve thermique. La carte de la station
va de −25 °C à 72 °C, et un module se reconnaît d'abord à ses murs. Huit
habillages de plus, trois par climat et deux pour l'observatoire.

**Huit textures séparées**, `paroi-b-1.webp` à `paroi-b-8.webp`, 1024²,
**chacune tileable sur les deux axes** (`--tile`), sans transparence,
luminance ≤ 0,32 ; j'assemble l'atlas et j'ouvre les habillages 9 à 16 dans
le moteur (c'est un chantier shader de mon côté : ne les générez pas avant
que je l'aie ouvert — d'où la phase 2).

| n° | climat | la pièce |
| --- | --- | --- |
| 1 | givre | panneaux de tôle sous une pellicule de givre, cristaux aux joints |
| 2 | givre | conduites calorifugées prises dans la glace, stalactites courtes |
| 3 | givre | hublot rond gelé de l'intérieur, fougères de givre sur le verre |
| 4 | chaufferie | tôle brûlée, peinture cloquée, traces de suie |
| 5 | chaufferie | rangée de manomètres à cadran vide, une veilleuse ambre `#e8951f` |
| 6 | chaufferie | calorifuge matelassé, sangles et brides |
| 7 | observatoire | nervures d'un dôme, verre sombre entre elles, étoiles rares |
| 8 | observatoire | baie vitrée à meneaux fins sur le noir, un liséré violet `#9e6bc7` |

Gabarit de prompt (remplacer la ligne de la pièce) :

```
[PRÉAMBULE — charte §5]
Seamless tileable texture of <la pièce>, flat orthographic view, dark
riveted steel base (#0a1420 to #2a3542), matching edges so the texture
repeats on both axes with no visible seam, low brightness, flat 2D game
texture
```
Négatif : négatif commun + `panel border, frame, warm colors` (sauf la
veilleuse de la pièce 5, qui est ambre).

---

## 25. LES CARTONS DE JOURNAL — une illustration par tableau (phase 3)

Chaque tableau porte une ligne de journal du Dr Véga ; un seul (la galerie
noyée) a son carton (`card-galerie.webp`, 1672×941, l'écran LIVRAISONS le
montre au-dessus des notes). Seize tableaux n'en ont pas. C'est du
**volume** (seize images, ~60 Ko chacune) pour un écran de concepteur : à
faire en dernier, et dans la famille des illustrations d'avaries
(`public/assets/avaries/`), qui a déjà son style — celui-là, pas celui de la
cuve.

**1672×941 · 16:9 · WebP · luminance ≤ 0,55 · ≤ 160 Ko**, nommé
`card-<code>.webp` (le code du tableau : `card-21-s1.webp`…). Gabarit :

```
[PRÉAMBULE — charte §5]
Wide illustration, 16:9, in the exact style of the attached reference
(avaries/table-depart.webp): a laboratory observation card of <le tableau>,
seen from the observation gallery through thick glass, the containment
tank below with <ce que le journal raconte>, instruments and a clipboard
with no readable writing, cold palette
```

| code | tableau | ce que le journal raconte |
| --- | --- | --- |
| 21-S1 | L'école des parois | trois parois côte à côte : mate, cireuse, mouillée |
| 21-S2 | L'école des climats | une plaque givrée, une chaudière, un évent, une éponge |
| 21-S3 | L'école des zones | un hublot fendu, une conduite rompue |
| 21-A | Le sas | l'iris du collecteur, sept trajectoires identiques tracées à la craie |
| 21-B | La chambre froide | des plaques cryogéniques fraîchement boulonnées |
| 21-C | Le conduit | un évent, un panache qui le traverse |
| 21-E | La serre | des gouttières hydroponiques, le corps accroché à une paroi mouillée |
| 21-F | Le dépôt de givre | des perles de givre sur une plaque, revenues dans l'eau |
| 21-D | La cuve thermique | une chaudière et une cryobaie dans la même cuve |
| 21-H | La salle des miroirs | un émetteur laser, un récepteur, un corps gelé qui renvoie le faisceau |
| 21-I | Le prisme | un faisceau plié à travers une masse d'eau |
| 21-J | La voie de plasma | des rails de champ, un arc violet qui les suit |
| 21-K | Les deux verrous | deux récepteurs, un faisceau renvoyé, un faisceau plié |
| 21-L | À travers l'évent | un évent, une nuée qui le traverse sur un rail |
| 21-M | La traversée des états | trois portes, trois verrous en enfilade |
| 21-G | La dérive | une cuve sans cloisons, deux ricochets tracés |

---

## 26. L'APPROCHE — six planches avant l'ouverture : de la planète au module Méduse ✅ LIVRÉ (15/09)

**Livré le 15/09/2026**, les six planches en tête de `CINEMATIQUE_ESSAI`.
Mesuré par `prepare.py` à la livraison : luminance de 0,03 (la planète
seule) à 0,18 (l'arc et le hub), 0 % de pixels chauds, de 20 à 234 Ko.
La planche 3 est devenue `docs/reference/station-reference.png` : c'est
elle qui fait foi sur la station vue du dehors. Deux fournées ont été
nécessaires — la première avait une Terre, un soleil et une lune dans le
cadre, du texte peint sur la coque, un écran plat derrière le hublot ;
d'où les négatifs durcis ci-dessous, à garder tels quels.

L'OUVERTURE commence aujourd'hui **dans** la cuve (`ouverture-1.webp`,
« Module Méduse. Une cuve, une substance. »). Le concepteur veut qu'elle
commence **dehors** : la planète vue de l'espace, puis la station, de plus
en plus près, jusqu'au hublot du module Méduse — et la coupe sur la cuve.
Six planches, même famille que §11 (**1600×900**, marge de 5 % sur les
bords, aucun texte, luminance ≤ 0,50, ≤ 260 Ko), nommées
`cine/approche-1..6.webp`. Elles s'insèrent **en tête** de l'OUVERTURE
(`CINEMATIQUE_ESSAI` dans `src/game/cinematique.ts`) ; LE DÉPART, qui se
rejoue à chaque run, ne les reprend pas — on ne refait pas l'approche à
chaque lancement.

### Deux points que le canon ne tranchait pas, tranchés ici

- **La planète.** Rien dans le scénario ne nomme la Terre, et deux images
  livrées se contredisaient à moitié : `plafond-planete.webp` montre une
  **planète gazeuse** bleu-gris à bandes, le prompt de l'observatoire
  (`docs/carte-station/assets-prompts.md`) dit **« ringed planet »**. Les
  deux se réconcilient : une **géante gazeuse froide, à bandes, ceinte d'un
  anneau fin**. Pas la Terre — ni continents, ni océans, ni lumières de
  villes : la palette reste froide, et la station orbite là où un télescope
  a quelque chose à regarder.
- **La station.** Sa silhouette **est celle de la carte**
  (`src/game/carteStation.json`) — c'est la règle du scénario : « on doit
  reconnaître la station comme on reconnaît l'ISS sur une infographie ».
  De gauche à droite : l'arc de coque en croissant portant le module
  Méduse (le hub, haut et étroit), trois coursives vers trois modules
  octogonaux empilés, un nœud rond, trois petits modules dont deux se
  prolongent en capsules isolées, le grand observatoire octogonal à dôme
  vitré avec le télescope amarré, puis le mât incliné aux quatre panneaux
  solaires et à l'antenne parabolique. L'orientation ne change **jamais** :
  l'arc à gauche, le mât à droite, dans les six planches.

### Ce qui tient la station d'une planche à l'autre

Un préambule ne suffit pas (charte §6) : six générations de la même
description donnent six stations. Trois gestes, dans cet ordre :

1. **Le SOCLE ci-dessous ouvre chaque prompt, tel quel.** Il remplace le
   préambule de la charte §5 pour cette famille : une planche de
   cinématique est un cadre, pas une pièce posée à plat dans la cuve (§22
   fait déjà l'entorse avec « wide cinematic frame »). Il porte la fiche
   d'identité de la planète, de la station et de la lumière, et chaque
   planche ne dit ensuite que son cadrage.
2. **Générer la planche 3 en premier** — la station entière, le plan
   d'ensemble. Tant qu'elle n'est pas juste (les onze modules, l'arc, le
   mât, le télescope, dans le bon ordre), rien d'autre ne se génère. Quand
   elle est bonne, elle **devient la référence de la famille** :
   `docs/reference/station-reference.png` (charte §6), et les planches 4,
   5 et 6 se génèrent **avec elle en référence d'image** : Midjourney
   `--sref <planche 3>` et le même `--seed` (ou `--oref` sur la planche 3
   en v7, qui tient l'objet et pas seulement le style) ; Stable Diffusion /
   Flux : IP-Adapter sur la planche 3 (poids 0,7) et ControlNet *depth* sur
   son recadrage quand la disposition dérive ; DALL·E / GPT : joindre la
   planche 3 et demander « the same station as in the attached image, seen
   closer ».
3. **Les planches 1 et 2 en dernier.** La station y est un point ou
   absente : la cohérence ne s'y joue pas, la planète y suffit — et la
   planète se tient par le socle seul (bandes horizontales, croissant en
   haut à gauche, nuit à droite, anneau presque de profil).

Ce qui ne bouge pas non plus : **la lumière**. Une seule clé, en haut à
gauche, d'une étoile hors cadre ; un rebond bleu froid de la planète par
en dessous ; jamais de soleil dans le cadre, jamais de flare. Une planche
éclairée d'ailleurs saute à l'œil dans l'enchaînement, plus qu'un rivet de
travers.

**Les étoiles restent minuscules** (`ciel.md`, le test d'acceptation) : le
lecteur zoome dans la planche, une étoile de quarante pixels devient une
tache. **La planète reste sombre** : c'est elle qui ferait sortir la
planche du plafond de luminance de la famille — un croissant éclairé, le
reste dans la nuit.

### Le socle — à coller en tête des six prompts, tel quel

```
Worn industrial orbital research station, wide cinematic frame, 16:9,
concept-art matte painting with crisp hard-surface detail. Muted cold
palette: near-black space #030710, steel blue-grey hulls #0a1420 to
#2a3542, one thin cyan painted line #63b7e6 along every hull, amber only
on tiny indicator lamps #f2c98e. Low brightness, no text, no watermark.

THE PLANET, identical in every frame: a cold gas giant, pale blue-grey
cloud bands running horizontally with faint darker storm streaks, a thin
flat ring seen almost edge-on and tilted slightly down to the right; the
planet mostly in shadow, a soft crescent lit from the upper left, its
night side to the right. Not Earth: no continents, no oceans, no city
lights.

THE STATION, identical in every frame, the same layout as the game's map:
a Skylab-era modular laboratory of dark riveted steel plates with weld
seams and worn paint. From left to right: a large crescent-shaped hull
arc with an elongated vertical module docked on its inner side (the
Méduse hub, the tallest module, one round lit porthole); three straight
corridors leaving the hub to the right toward three stacked octagonal
modules; the three corridors converging into a small round junction
node; from the node, three short corridors to three small octagonal
modules, the upper and lower ones each extending to one more isolated
dead-end pod; the middle one leading to a LARGE octagonal observatory
module topped with a glass dome; a Hubble-like space telescope tube
docked to the observatory by a short bent tube; and at the far right a
long tilted truss boom carrying four gridded solar panels and a
parabolic dish. Tiny amber lamps at the docking rings, a few cold white
portholes, no other light on the station.

THE LIGHT, identical in every frame: one key light from the upper left,
from a star outside the frame; a faint cool blue bounce from the planet
below; stars very small and sparse; no sun in frame, no lens flare, no
bloom.
```

Négatif commun de la famille (remplace le négatif commun de la charte) :

```
Earth, continents, oceans, city lights, sun in frame, lens flare, bloom,
bokeh, depth of field, blur, film grain, vignette, warm colors, bright
lighting, people, astronaut, rocket, text, logo, flag, watermark, border,
frame, sleek white sci-fi, holograms, neon
```

Chez Midjourney : `--ar 16:9 --style raw`, et le même `--seed` sur les six.
Générer au moins en 1600 de large ; `prepare.py` livre à 1600×900 et mesure.

### 26a. `approche-1.webp` — la planète, seule
```
[SOCLE §26]
Deep space. The planet is small, about one fifth of the frame width,
placed on the left third of the frame, a thin lit crescent on its
upper-left edge, the ring a fine line across it. Around it only the
near-black void and sparse pinpoint stars. Nothing else: no station
visible at this distance. Vast, silent, cold.
```
Négatif : négatif §26 + `station, spaceship, large stars, nebula`

### 26b. `approche-2.webp` — le limbe, et un point
```
[SOCLE §26]
Closer: the planet now fills the left two thirds of the frame, its
horizontal cloud bands readable, the ring cutting the frame as a thin
bright line. Just above the lit limb, against the black void, ONE tiny
bright speck with a barely visible cyan glint: the station, at orbital
distance, too far to have a shape. The right third of the frame is the
void and a few faint stars.
```
Négatif : négatif §26 + `recognizable station shape, large stars, nebula`

### 26c. `approche-3.webp` — la station entière — LA RÉFÉRENCE, à générer en premier
```
[SOCLE §26]
Establishing shot of the whole station in orbit, centered, spanning
about half of the frame width, seen from a slightly high three-quarter
angle so that every module and corridor of the layout is readable at
once, like an infographic silhouette: the crescent arc and the tall
Méduse hub on the left, the three stacked modules, the round node, the
small pods, the domed observatory with the telescope docked, the tilted
solar boom and the dish on the right. Behind it the planet's cloud bands
fill the lower two thirds of the frame, the black void and the ring line
above. The station is lit from the upper left, its shadowed side faintly
blue from the planet. Nothing else in frame.
```
Négatif : négatif §26 + `second station, extra modules, symmetrical
station, ISS, large stars`

Vérifier avant d'aller plus loin : onze modules, l'arc à gauche, le mât à
droite, le dôme et le télescope à l'avant-dernier rang, un seul hub haut.
Un module de trop ou un mât à gauche se reproduira sur les trois planches
suivantes.

### 26d. `approche-4.webp` — plus près, les modules
```
[SOCLE §26]
Closer, in the exact layout of the attached reference: the station
overflows the frame. In the foreground on the left, the crescent hull
arc and the tall Méduse hub fill the height of the frame, riveted
plates, weld seams, worn paint, cable trays, the round porthole lit cold
white; the three corridors run into the depth of the frame toward the
stacked modules and the round node; further back the domed observatory
and the telescope tube; the solar boom and the dish small at the far
right edge. The planet's cloud bands fill the whole background, the ring
crossing the top of the frame. Same light, same station.
```
Négatif : négatif §26 + `extra modules, large stars, planet visible as a
whole disc`

### 26e. `approche-5.webp` — le module Méduse
```
[SOCLE §26]
Close on the Méduse hub alone, the same module as in the attached
reference, filling the frame: the elongated octagonal module docked on
the inner side of the crescent arc, its hull a wall of dark riveted
steel plates with weld seams, chipped paint, flanged pipes and cable
trays running along it, the single thin cyan painted line, a docking
ring with a row of tiny amber lamps, and at the center of the frame ONE
round porthole with thin cross mullions lit cold white #d6e8f5 from
inside. The arc's ribs recede on the left, one corridor leaves on the
right. Only a sliver of the planet's cloud bands at the bottom of the
frame, the void above.
```
Négatif : négatif §26 + `whole station, planet as a disc, large stars,
many windows`

### 26f. `approche-6.webp` — le hublot, et la coupe sur la cuve
```
[SOCLE §26]
The porthole of the Méduse hub fills the frame: a heavy round steel
frame with bolts, thin cross mullions, glass frosted at the rim and
beaded with condensation. Through the glass, deep inside a dark
laboratory, the pale cyan glow #63b7e6 of a tall glass containment
cylinder, and in it a small translucent shape floating in liquid — a
hint, not a scene, the rest of the room lost in shadow. The dark hull
plates around the frame, one tiny amber lamp beside it.
```
Négatif : négatif §26 + `people, faces, hands, readable screens, bright
interior`

Le hublot reprend celui de `plafond-planete.webp` (cadre rond, croisillon
fin) et la cuve est celle d'`ouverture-1.webp` : le cylindre de verre et la
lueur cyan. C'est le raccord — la planche suivante est l'intérieur de ce
qu'on vient de voir par la vitre.

### Le montage, pour la table (une proposition, pas un prompt)

Toutes **muettes** : la première réplique de l'ouverture, « Module Méduse.
Une cuve, une substance. », tombe sur la cuve, juste après le hublot, et
c'est là qu'elle porte. Le lecteur zoome dans chaque planche : six
zooms enchaînés font un seul travelling.

| planche | effet | durée | fondu |
| --- | --- | --- | --- |
| `approche-1` | zoom-avant | 6 s | noir |
| `approche-2` | zoom-avant | 5 s | aucun |
| `approche-3` | pan-droite | 6 s | aucun |
| `approche-4` | zoom-avant | 5 s | aucun |
| `approche-5` | zoom-avant | 4,5 s | aucun |
| `approche-6` | zoom-avant | 4 s | aucun |

`ouverture-1` garde son fondu au noir : la coupe du hublot à la cuve passe
par le noir. La piste (silence, ou `cuve-tiede` avancée de six planches)
se règle à la table de montage. Comme les autres planches, celles-ci ne se
chargent qu'à la lecture de la cinématique.

---

## 27. LA CONDUITE D'AMMONIAC — l'atlas de la plaque froide ✅ LIVRÉ (24/09)
**`conduite-atlas.webp` · 1024² · RGBA · assemblé par `tools/images/conduite_atlas.py`**

La plaque froide est une conduite d'ammoniac à −40 °C : un tuyau d'acier
sombre poli, givré sur ses deux bords, des brides boulonnées aux bouts et
aux joints. Quatre images générées, réunies en **un seul atlas** (le shader
de composition n'a plus d'unité de texture libre) : il remplace
`froid.webp`. La référence de style est `docs/reference/conduite-reference.webp`
(la « version 2 » de la planche d'exploration) — joignez-la à chaque
génération (`--sref` sur Midjourney, image jointe sur ChatGPT / DALL·E).

**Les sources** vont dans `masters/images/sources/` (non versionné) :
`conduite-troncon.png`, `conduite-traversee.png`, `conduite-raccords.png`,
`conduite-givre.png`. Puis :

```bash
python3 tools/images/conduite_atlas.py        # → masters/images/conduite-atlas.png
python3 tools/images/prepare.py conduite-atlas
```

**Une nouvelle image impose de REMESURER.** Les recadrages du script et les
proportions de `CONDUITE` (`src/game/formes.ts` : la bride fait toute la
largeur du bloc, le tuyau un peu plus de la moitié, etc.) sont mesurés sur
CES images ; la physique et le shader les lisent tels quels.

Chaque prompt tient en un bloc (préambule de la charte compris). Sur
Midjourney, remplacez « Avoid: » par `--no` et ajoutez les paramètres
indiqués.

### 27.1 Le tronçon (le corps, répété en miroir) · 2048×512

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6. Evenly lit from above, low brightness, no visible light source. Seamless horizontally tileable texture strip of a single frozen ammonia pipe seen from directly above, lying horizontally and filling the full height of the image edge to edge, left and right edges match perfectly. Dark polished gunmetal steel (#141c26 to #2a3542), glossy, with one long crisp cold specular highlight along the upper third and a faint cyan reflection on the lower third. Thick white hoarfrost (#d6e8f5) clings only along both long edges of the pipe: an irregular crystalline fringe with needle crystals, and small icicles hanging from the lower edge. The centre of the pipe stays bare, clean and shiny. Subtle weld seam, a few ice sparkles. In the exact style of the attached reference. No flanges, no bolts, no joints, no background above or below the pipe. Avoid: perspective, 3/4 view, isometric, side view, depth of field, blur, film grain, lens flare, vignette, bright lighting, warm colors, text, logo, watermark, border, frame, drop shadow, pipe fully covered in snow, white pipe, translucent ice sleeve, insulation cladding, aluminium foil.
```
*Midjourney : `--ar 4:1 --tile --style raw --sref <référence>`*

### 27.2 La traversée de sol — le bout libre (détourée) · 2:1

Le tuyau passe une bride, puis plonge par un coude dans une plaque boulonnée au
plancher : il a une ARRIVÉE (un bout contre un mur, lui, plonge dans le mur, sans
pièce — `conduite.ts`). **La plaque doit être centrée sur l'axe du tuyau** : une
première génération, plaque décalée vers le bas, ne se posait pas sur un bloc
dont le tuyau suit l'axe. Mesures de l'image livrée : plaque 677 px (= la largeur
du bloc), bride ≈ 0,70 de cette largeur, tuyau 0,41 — la bride cache le passage
au tronçon, plus gros, comme un réducteur.

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6. Evenly lit from above, low brightness, no visible light source. Single sprite on a transparent background, STRICT TOP-DOWN orthographic view looking straight down at the floor, in the exact style of the attached reference: a dark polished gunmetal steel pipe lying on the floor, coming from the left edge of the image, with a bolted flange joint on the pipe just before the plate, and on the right it bends 90 degrees DOWNWARD and disappears into the floor through a square riveted steel floor plate. The plate and its hole are CENTRED ON THE PIPE AXIS: the pipe goes straight ahead into the hole without curving sideways, the hole's centre is exactly on the pipe's centre line, and the plate extends equally above and below the pipe. Seen from directly above, the bend is a rounded pipe end whose top surface darkens as it curves down, sinking into a round black hole in the plate; a thin bolted collar ring lies FLAT on the plate around the hole, seen as a perfect circle, not an ellipse. The square plate is only about 1.8 times the pipe diameter, bolted at its four corners, lying flat. White hoarfrost (#d6e8f5) crusts the collar and the rim of the hole, a little frost on the plate edges, small icicles along the pipe's lower edge; the rest is bare glossy steel with a cold specular highlight. Pipe centred vertically in the image, the whole plate inside the image, clean edges, isolated on transparent background. Avoid: perspective, 3/4 view, isometric, side view, wall, elliptical ring, pipe entering horizontally, pipe curving sideways, off-centre plate, depth of field, blur, film grain, lens flare, vignette, bright lighting, warm colors, text, logo, watermark, border, frame, drop shadow, pipe fully covered in snow, white pipe.
```
*Midjourney : `--ar 2:1 --style raw --sref <référence>`, puis détourage. Source :
`masters/images/sources/conduite-traversee.png`.*

### 27.3 Les raccords (planche détourée : le joint sert aux joints et aux plots) · 2048×1024

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6. Evenly lit from above, low brightness, no visible light source. Sprite sheet on a transparent background, top-down orthographic view, same pipe diameter and exact style as the attached reference: dark polished gunmetal steel with a long cold specular highlight, white hoarfrost fringe (#d6e8f5) and small icicles along the edges. Pieces: (1) a bolted flange joint in the middle of a pipe, two flanges face to face with hex nuts, (2) a 90-degree elbow, (3) a T-junction, (4) a pipe clamp saddle with two bolts and a small base plate, (5) a gate valve with a round pale steel handwheel. Rime on bolts, rims and outer curves, the rest bare glossy steel. Pieces evenly spaced, not touching, clean edges, isolated on transparent background. Avoid: perspective, 3/4 view, isometric, side view, depth of field, blur, film grain, lens flare, vignette, bright lighting, warm colors, text, logo, watermark, border, frame, drop shadow, background, floor, pipe fully covered in snow, white pipe.
```
*Midjourney : `--ar 2:1 --style raw --sref <référence>`, puis détourage. Seule la pièce (1) est
utilisée à ce jour ; le coude, le T, le collier et la vanne attendent dans la source.*

### 27.4 Le givre du sol (l'aire d'effet) · 1024×1024

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6. Evenly lit from above, low brightness, no visible light source. Seamless tileable transparent overlay of light frost on a flat floor, seen from directly above, matching the floor frost of the attached reference: sparse powdery rime patches (#d6e8f5), thin cold mist stains, a few small needle crystals with faint cyan glints, mostly transparent and delicate, overlay only, no floor visible, no background. Avoid: perspective, depth of field, blur, film grain, lens flare, vignette, bright lighting, warm colors, text, logo, watermark, border, frame, solid background, snow drifts, thick ice.
```
*Midjourney : `--ar 1:1 --tile --style raw --sref <référence>`. L'image livrée garde des
franges violettes : le shader n'en lit que la clarté, teintée en blanc bleuté.*

## 28. LE MATÉRIEL DE COQUE, VU DE DESSUS — une image par pièce

Le décor posé AU-DEHORS de la cuve, **vu de dessus** comme la salle. Une image par pièce,
chacune avec son prompt complet : une planche de huit (25/09) donnait des pièces trop
petites et trop vite faites. La composition (qui va où, à quelle taille) est écrite par le
moteur (`compositionCoque.ts`) : chaque image ne fournit qu'UNE pièce.

**Convention commune** : fond transparent ; la COQUE est toujours au bord BAS de l'image —
la pièce part de là vers le haut (le dehors). Soleil en haut à gauche pour toutes : c'est
ce qui les fera tenir ensemble. Conseil : générez l'aile en premier, puis passez-la en
référence de style au générateur pour les suivantes.

Dépôt : `masters/images/coque/<nom>.png`, puis `python3 tools/images/materiel.py`.

### 28.1 aile solaire — `coque/aile.png` · 16:9 (paysage)

Cadrage : l'aile couchée sur toute la largeur ; son pied (le cardan) au milieu du bord BAS.

```
Orbital research station hardware, NASA/ISS-inspired, realistic worn industrial detail: riveted steel, weld seams, scuffed paint, bolts, small stencilled hazard markings. Muted cold palette: steel blue-grey #0a1420 to #2a3542, off-white quilted thermal blankets, a single cyan accent #63b7e6, amber only on tiny indicator lamps. STRICT TOP-DOWN ORTHOGRAPHIC VIEW, seen from directly above like a floor plan or a satellite photo, no perspective, no 3/4 angle, no side faces visible. Hard sunlight from the upper left: lit edges catch a thin bright rim, the lower right sides fall into deep shadow. Isolated single object on a fully TRANSPARENT background, filling the frame with a small empty margin, crisp clean silhouette, high detail, 2D game asset. Subject: one solar array wing of a space station seen from directly above, lying flat, stretched across the whole width of a 16:9 landscape image. A long thin rectangle about five times wider than tall. It is made of two photovoltaic blankets, left and right, separated by a narrow central lattice mast running vertically through the middle. Each blanket: a dense grid of dark navy-blue solar cells with a faint violet sheen, fine silver interconnect lines, thin gold-anodized frame, tensioning cables at the outer ends, a few slightly misaligned cells. At the bottom centre, where it attaches, a compact rotating gimbal joint with a small amber status lamp. Avoid: side view, profile view, perspective, isometric, 3/4 view, ground, floor, cast shadow on a surface, background scenery, stars, planet, text, labels, logos, watermark, frame, border.
```

### 28.2 radiateur — `coque/radiateur.png` · 9:16 (portrait)

Cadrage : le panneau debout ; son attache au milieu du bord BAS.

```
Orbital research station hardware, NASA/ISS-inspired, realistic worn industrial detail: riveted steel, weld seams, scuffed paint, bolts, small stencilled hazard markings. Muted cold palette: steel blue-grey #0a1420 to #2a3542, off-white quilted thermal blankets, a single cyan accent #63b7e6, amber only on tiny indicator lamps. STRICT TOP-DOWN ORTHOGRAPHIC VIEW, seen from directly above like a floor plan or a satellite photo, no perspective, no 3/4 angle, no side faces visible. Hard sunlight from the upper left: lit edges catch a thin bright rim, the lower right sides fall into deep shadow. Isolated single object on a fully TRANSPARENT background, filling the frame with a small empty margin, crisp clean silhouette, high detail, 2D game asset. Subject: one thermal radiator panel of a space station seen from directly above, lying flat, standing tall in a 9:16 portrait image: a long rectangle about three times taller than wide. Pale off-white and light grey surface divided into many thin horizontal fins, a coolant pipe running up its centre with small flanged joints, darker structural frame on the edges, faint scorch and discoloration near the base, a hinge bracket and flexible hoses at the bottom centre where it attaches to the hull. Avoid: side view, profile view, perspective, isometric, 3/4 view, ground, floor, cast shadow on a surface, background scenery, stars, planet, text, labels, logos, watermark, frame, border.
```

### 28.3 parabole — `coque/parabole.png` · 1:1 (carré)

Cadrage : le disque centré.

```
Orbital research station hardware, NASA/ISS-inspired, realistic worn industrial detail: riveted steel, weld seams, scuffed paint, bolts, small stencilled hazard markings. Muted cold palette: steel blue-grey #0a1420 to #2a3542, off-white quilted thermal blankets, a single cyan accent #63b7e6, amber only on tiny indicator lamps. STRICT TOP-DOWN ORTHOGRAPHIC VIEW, seen from directly above like a floor plan or a satellite photo, no perspective, no 3/4 angle, no side faces visible. Hard sunlight from the upper left: lit edges catch a thin bright rim, the lower right sides fall into deep shadow. Isolated single object on a fully TRANSPARENT background, filling the frame with a small empty margin, crisp clean silhouette, high detail, 2D game asset. Subject: one parabolic communication dish of a space station seen from directly above, in a square 1:1 image. A perfect circle: the concave dish surface in matte light grey with subtle radial panel seams and eight structural ribs, the sunlight making the upper-left inner rim dark and the lower-right inner curve bright (it is a hollow bowl), a small cylindrical feed horn at the exact centre held by three thin struts, a cable running from the hub to the rim. Avoid: side view, profile view, perspective, isometric, 3/4 view, ground, floor, cast shadow on a surface, background scenery, stars, planet, text, labels, logos, watermark, frame, border.
```

### 28.4 port d'amarrage — `coque/amarrage.png` · 3:4 (portrait)

Cadrage : la collerette sur le bord BAS, le module qui monte vers le haut et s'efface.

```
Orbital research station hardware, NASA/ISS-inspired, realistic worn industrial detail: riveted steel, weld seams, scuffed paint, bolts, small stencilled hazard markings. Muted cold palette: steel blue-grey #0a1420 to #2a3542, off-white quilted thermal blankets, a single cyan accent #63b7e6, amber only on tiny indicator lamps. STRICT TOP-DOWN ORTHOGRAPHIC VIEW, seen from directly above like a floor plan or a satellite photo, no perspective, no 3/4 angle, no side faces visible. Hard sunlight from the upper left: lit edges catch a thin bright rim, the lower right sides fall into deep shadow. Isolated single object on a fully TRANSPARENT background, filling the frame with a small empty margin, crisp clean silhouette, high detail, 2D game asset. Subject: one docking port of a space station and the first section of the neighbouring module, seen from directly above, in a 3:4 portrait image. At the bottom, a heavy square bolted docking collar with guide petals and four small green approach lights. From it, a short cylindrical pressurised module rises towards the top of the image, covered in quilted off-white thermal blankets with stitched seams, handrails in faded yellow, circumferential reinforcing rings every so often, the cylinder clearly round (lit on its upper-left side, shadowed on the right). The module simply continues out of the top edge, cut cleanly by the frame. Avoid: side view, profile view, perspective, isometric, 3/4 view, ground, floor, cast shadow on a surface, background scenery, stars, planet, text, labels, logos, watermark, frame, border.
```

### 28.5 poutre en treillis — `coque/treillis.png` · 9:16 (portrait)

Cadrage : le segment vertical, raccordable en haut et en bas.

```
Orbital research station hardware, NASA/ISS-inspired, realistic worn industrial detail: riveted steel, weld seams, scuffed paint, bolts, small stencilled hazard markings. Muted cold palette: steel blue-grey #0a1420 to #2a3542, off-white quilted thermal blankets, a single cyan accent #63b7e6, amber only on tiny indicator lamps. STRICT TOP-DOWN ORTHOGRAPHIC VIEW, seen from directly above like a floor plan or a satellite photo, no perspective, no 3/4 angle, no side faces visible. Hard sunlight from the upper left: lit edges catch a thin bright rim, the lower right sides fall into deep shadow. Isolated single object on a fully TRANSPARENT background, filling the frame with a small empty margin, crisp clean silhouette, high detail, 2D game asset. Subject: one straight segment of a space station lattice truss seen from directly above, running vertically through a 9:16 portrait image from the bottom edge to the top edge. Two parallel square steel rails on the left and right, triangular diagonal bracing between them, bolted gusset plates at each node, a bundle of cables and a thin coolant line running along the middle, a small yellow handrail on one side. Both ends are cut straight and identical so the segment tiles seamlessly end to end. Avoid: side view, profile view, perspective, isometric, 3/4 view, ground, floor, cast shadow on a surface, background scenery, stars, planet, text, labels, logos, watermark, frame, border.
```

### 28.6 bloc de propulseurs — ✗ ABANDONNÉ (25/09)

Retiré de la composition : ni le tracé ni l'image générée (des tuyères
vues de face, comme des haut-parleurs) ne tenaient à côté des pièces
peintes.

### 28.7 feu de navigation — ✗ PAS D'IMAGE (25/09)

Gardé TRACÉ par le moteur : à 28 u, quelques pixels au dézoom, aucun
détail peint ne se verrait — c'est son halo coloré qui se lit. Une
image générée (une lanterne grillagée de quai) a été écartée.

### 28.8 embase — `coque/embase.png` · 2:1 (paysage)

Cadrage : la platine sur toute la largeur ; la douille (où entre le bras) au milieu, vers le HAUT ; le bord bas touche la coque.

*Aujourd'hui tracée par le moteur : l'image la remplacera si elle tient mieux à côté des pièces peintes.*

```
Orbital research station hardware, NASA/ISS-inspired, realistic worn industrial detail: riveted steel, weld seams, scuffed paint, bolts, small stencilled hazard markings. Muted cold palette: steel blue-grey #0a1420 to #2a3542, off-white quilted thermal blankets, a single cyan accent #63b7e6, amber only on tiny indicator lamps. STRICT TOP-DOWN ORTHOGRAPHIC VIEW, seen from directly above like a floor plan or a satellite photo, no perspective, no 3/4 angle, no side faces visible. Hard sunlight from the upper left: lit edges catch a thin bright rim, the lower right sides fall into deep shadow. Isolated single object on a fully TRANSPARENT background, filling the frame with a small empty margin, crisp clean silhouette, high detail, 2D game asset. Subject: one heavy bolted mounting base that fixes an external structure onto the hull of a space station, seen from directly above, in a 2:1 landscape image. A wide rectangular steel plate with chamfered corners and two rows of large hex bolts, a raised square flange socket in the middle where a lattice arm plugs in, two diagonal bracing struts rising from the plate corners towards the socket, a bundle of cables leaving the socket and disappearing into a small hatch on the plate, a thin yellow-black hazard stripe along the bottom edge. The bottom edge of the image is where the plate meets the hull. Avoid: side view, profile view, perspective, isometric, 3/4 view, ground, floor, cast shadow on a surface, background scenery, stars, planet, text, labels, logos, watermark, frame, border.
```

## 29. LA BANDE DE COQUE — `hull.webp` (refonte, 25/09)

La paroi de la cuve, vue de dessus : c'est elle qu'on voit le plus, et la
bande livrée (un aplat métallique répété) restait la partie la plus pauvre
de l'image. **Une seule image, qui se répète** le long des quatre côtés.

**Sens à respecter** : le bord **BAS** de l'image est le côté SALLE (le
trait lumineux cyan), le bord **HAUT** est le DEHORS (la peau du module).
Le moteur lit la longueur d'une répétition dans le rapport de l'image :
elle n'est jamais étirée.

Livraison : `masters/images/hull.png`, puis `python3 tools/images/prepare.py hull`
(raccord gauche-droite mesuré, luminance ≤ 0,25, ≤ 120 Ko).

```
Orbital research station hardware, NASA/ISS-inspired, realistic worn industrial detail: riveted steel, weld seams, scuffed paint, bolts, small stencilled hazard markings. Muted cold palette: steel blue-grey #0a1420 to #2a3542, off-white quilted thermal blankets, a single cyan accent #63b7e6, amber only on tiny indicator lamps. STRICT TOP-DOWN ORTHOGRAPHIC VIEW, seen from directly above like a floor plan, no perspective, no side faces visible. Hard sunlight from the upper left. Subject: a long horizontal strip, 3:1 landscape, SEAMLESSLY TILEABLE LEFT-RIGHT (the left and right edges must match perfectly), showing the thick hull wall of a space station module seen from above, like the top of a wall on an architectural plan. From bottom to top: along the BOTTOM edge, the inner face of the wall with one thin continuous glowing cyan light strip (#63b7e6); then the body of the wall, heavy structural steel: bolted armour plates of varied lengths, a recessed channel carrying two or three pipes and cable bundles with clamps, reinforcing ribs crossing the wall every so often, a small maintenance hatch, faded stencilled markings; along the TOP edge, the outer skin of the module: a narrow band of off-white quilted thermal blanket held by a thin riveted metal rim. Overall dark and low-contrast (average brightness around 20 %), so that the lit room inside stays the brightest thing. Fills the whole image, no margin, no transparency. Avoid: perspective, 3/4 view, side view, vanishing point, seams at the left and right edges, bright colours, text, labels, logos, watermark, frame, border.
```

## 30. LA CHAUDIÈRE — l'atlas de la rampe de résistances ✅ LIVRÉ (26/09)
**`chaudiere-atlas.webp` · 1024² · RGBA · assemblé par `tools/images/chaudiere_atlas.py`**

Le même travail que la conduite d'ammoniac (§27), pour la chaudière : le
rectangle à rayures devient une **rampe de résistances à ailettes** dont les
barreaux rougeoient, fermée d'un capot, alimentée par un boîtier dont le câble
plonge dans le sol. Le dessin suit la place (`CHAUDIERE`, `game/formes.ts`) :

| rapport L / T | dessin |
| --- | --- |
| moins de 1,6 | la **compacte** ronde à hublot (le **brûleur** carré sous 80 u) |
| jusqu'à 3,26 | la **rampe courte**, fermée de deux capots |
| au-delà | la **rampe longue** : UNE arrivée de courant (boîtier, câble, plaque) au bout positif, un capot à l'autre — un bout contre un mur y plonge, le courant vient du mur |

La collision suit le dessin, comme pour la conduite : l'union des pièces, et
la compacte est un disque. Dans l'aire de chaleur, le sol roussit par
**tampons** (les îlots de la source, posés tels quels). Les barreaux de
l'image respirent : une onde lente parcourt la rampe.

**La référence de style** est `docs/reference/chaudiere-reference.webp` (la
traversée livrée) ; joignez aussi `conduite-reference.webp` pour l'acier.
**L'ambre y est permis sur ce qui chauffe, et là seulement** : barreaux,
hublot, voyant (charte §3 — la famille admet 25 % de pixels chauds ; l'atlas
en mesure 24 %).

**Les sources** vont dans `masters/images/sources/` (non versionné) :
`chaudiere-troncon.png`, `chaudiere-traversee.png`, `chaudiere-raccords.png`,
`chaudiere-compacte.png`, `chaudiere-sol.png`. Puis :

```bash
python3 tools/images/chaudiere_atlas.py        # → masters/images/chaudiere-atlas.png
python3 tools/images/prepare.py chaudiere-atlas
```

**Une nouvelle image impose de REMESURER** les recadrages du script et les
proportions de `CHAUDIERE` — la physique et le shader les lisent tels quels.

### 30.1 Le tronçon (le carter, répété) · 3:1

Livré : 2172×724, raccord gauche-droite invisible (écart 14 aux bords, 13
entre colonnes voisines) — il se répète SANS miroir. Le script coupe la
bande de fond ajoutée au-dessus et au-dessous des rails.

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6; amber heat glow (#f2c98e, #e8951f, #c96f14) allowed ONLY on the heating elements themselves. Evenly lit from above, low brightness, no visible light source. Seamless horizontally tileable texture strip of an industrial electric heater bank seen from directly above, lying horizontally and filling the full height of the image edge to edge, left and right edges match perfectly. A long dark gunmetal steel housing (#141c26 to #2a3542) with two thick rails along its long edges, and between them a dense row of parallel cooling fins running across the strip, evenly spaced like a radiator. Deep in the gaps between the fins, heating rods glow a smouldering amber-orange, brightest at the centre line and fading to dark toward both rails, as if seen through the fins. The fin tips stay dark steel with a thin cold specular highlight; the rails have small rivets and a faint heat-tint discoloration (straw and bluish oxidation) near the glow. Subtle soot. In the exact steel style of the attached reference. No flanges, no bolts at the ends, no joints, no background above or below the housing. Avoid: perspective, 3/4 view, isometric, side view, depth of field, blur, film grain, lens flare, vignette, bright lighting, open flames, fire, lava, orange steel, red everywhere, glowing housing, text, logo, watermark, border, frame, drop shadow.
```
*Midjourney : `--ar 4:1 --tile --style raw --sref <référence>`*

### 30.2 La traversée — l'arrivée de courant (détourée) · 3:1

**Tout sur l'axe** : la première génération posait la plaque SOUS le boîtier,
le câble filant vers le bas de l'image — en vue de dessus, sur le côté au lieu
de plonger. Mesures de l'image livrée : rampe centrée à y 401, boîtier 397,
plaque 399 ; carter 613 px = 81 % du bloc.

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6; amber (#e8951f) allowed ONLY on one small indicator lamp and a faint glow between the last fins. Evenly lit from above, low brightness, no visible light source. Single sprite on a transparent background, STRICT TOP-DOWN orthographic view looking straight down at the floor, in the exact style of the attached reference. Everything lies on ONE HORIZONTAL LINE through the vertical centre of the image, left to right: (1) the end of a finned electric heater bank entering from the left edge, closed by a bolted steel end cap; (2) directly to its right, touching it, a squat square electrical junction box with four corner screws, one small round amber indicator lamp and a thin cyan trim line; (3) directly to the right of the box, a square riveted steel floor plate with a round black hole in its centre, where a short ribbed armoured cable coming out of the box's right side plunges straight DOWN INTO THE FLOOR — seen from above as a ribbed ring sinking into the dark hole, surrounded by a flat bolted collar that is a perfect circle. The cable does NOT run sideways, up or down the image: it goes from the box straight into the hole, all on the horizontal centre line. The box and the plate are both centred on that line and extend equally above and below it; the plate is about as tall as the heater housing. Whole piece inside the image, clean edges, isolated on transparent background. Avoid: perspective, 3/4 view, isometric, side view, cable running down the image, plate below the box, off-centre plate, elliptical ring, wall, glow halo, grey background, flames, fire, glowing box, text, letters, logo, watermark, border, frame, drop shadow.
```
*Midjourney : `--ar 3:1 --style raw --sref <référence>` ; joindre le tronçon livré, pour la hauteur du carter.*

### 30.3 La compacte à hublot (détourée) · 1:1

Livrée avec un boîtier et une bride qui dépassent du cercle : le script la
détoure à son cercle d'ailettes (centre 625, 582 ; rayon 575) et passe en
ambre le secteur rouge d'un manomètre (le rouge est réservé à l'alerte).

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6; amber heat glow (#f2c98e, #e8951f, #c96f14) allowed ONLY inside the porthole and in the fin gaps. Evenly lit from above, low brightness, no visible light source. Single sprite on a transparent background, STRICT TOP-DOWN orthographic view, in the exact steel style of the attached reference: a compact cylindrical boiler seen from directly above, a perfect circle of dark riveted gunmetal steel filling most of the image, ringed by short radial cooling fins all around its edge. In its centre a thick round porthole with a heavy bolted bezel, and behind the scratched heat-resistant glass a deep smouldering amber-orange glow, brighter at the centre, with faint dark shapes of heating coils inside. A thin cyan trim ring (#63b7e6) around the bezel, two small pressure-gauge dials and a pipe stub on the rim, heat-tint discoloration (straw to bluish) on the steel nearest the porthole, light soot. Everything except the porthole and fin gaps stays cold dark steel. Centred, whole piece inside the image with a clear transparent margin, clean edges, isolated on transparent background. Avoid: perspective, 3/4 view, isometric, side view, cylinder seen from the side, elliptical porthole, open flames, fire coming out, lava, orange steel, glowing body, depth of field, blur, film grain, lens flare, vignette, bright lighting, text, letters, logo, watermark, border, frame, drop shadow, background, floor.
```
*Midjourney : `--ar 1:1 --style raw --sref <référence>`, puis détourage.*

### 30.4 Les raccords (planche détourée) · 3:1

Le joint (les longues rampes, tous les 320 u), le brûleur (les compactes sous
80 u) ; le collier attend dans la source.

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6; amber heat glow (#e8951f, #c96f14) allowed ONLY between fins and inside burners. Evenly lit from above, low brightness, no visible light source. Sprite sheet on a transparent background, STRICT TOP-DOWN orthographic view, same width as a finned heater bank and exact steel style of the attached reference: dark gunmetal steel, thin cold specular highlights, light soot and straw-to-blue heat tint near hot parts. Pieces: (1) a bolted joint between two heater bank sections, two thick flanges face to face with hex nuts across the full width, fins stopping on each side, a faint amber glow just leaking from the gaps; (2) a small square electric burner seen from above, a round perforated grille over a glowing amber coil, four corner bolts; (3) a mounting clamp saddle with two bolts and a small base plate. Pieces evenly spaced, not touching, clean edges, isolated on transparent background. Avoid: perspective, 3/4 view, isometric, side view, open flames, fire, lava, orange steel, glowing metal body, depth of field, blur, film grain, lens flare, vignette, bright lighting, text, letters, logo, watermark, border, frame, drop shadow, background, floor.
```
*Midjourney : `--ar 2:1 --style raw --sref <référence>`, puis détourage.*

### 30.5 Le sol chauffé — des tampons (détourés) · 2:1

Demandé tuilable, livré en îlots séparés : ils servent de **tampons**, posés
en miroir tous les 520 × 260 u dans l'aire de chaleur, à faible force (à
pleine force, ils se lisaient en taches de boue). Leurs franges rouges et
jaunes sous l'alpha nul (16 331 pixels) sont effacées par le saignement du
script.

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6. Evenly lit from above, low brightness, no visible light source. Seamless tileable transparent overlay of heat damage on a flat steel floor, seen from directly above: soft soot smudges, irregular heat-tint oxidation stains on metal in straw, bronze and bluish-purple rings like tempered steel, a few fine dry cracks and flaked paint specks, sparse and uneven, mostly transparent and subtle, overlay only, no floor visible, no background. Avoid: perspective, depth of field, blur, film grain, lens flare, vignette, bright lighting, glowing embers, flames, fire, lava, red glow, text, logo, watermark, border, frame, solid background, burnt holes.
```
*Midjourney : `--ar 1:1 --tile --style raw --sref <référence>`.*

## 31. LE SURCHAUFFEUR — la borne à vapeur sous verre ✅ LIVRÉ (27/09)
**Moitié basse de `chaudiere-atlas.webp` (1024 × 2048) · assemblé par `tools/images/chaudiere_atlas.py`**

Le surchauffeur rend un dash à la vapeur qui le frôle : c'est une **borne de
recharge**, un tube de verre cerclé d'acier où tourbillonne une vapeur
dorée sous pression, fermé de têtes d'acier (vanne, manomètre, voyant). Un
premier essai en serpentin chauffé à blanc (26/09) a été écarté : trop proche
de la chaudière. Il partage l'atlas de la chaudière (plus d'unité de texture
libre).

| rapport L / T | dessin |
| --- | --- |
| moins de 1,6 | le **dôme** de verre rond |
| jusqu'à 2,71 | la **courte** : une tête à un bout, une plaque boulonnée ferme l'autre |
| au-delà | la **longue** : une tête à chaque bout |

**LA COULEUR SE FAIT AU MONTAGE.** Les images ont été générées bleu-blanc (la
vapeur froide y vient mieux) ; le script les **recolore** (`dore`) : tout ce
qui est bleuté passe sur une rampe ambre profond → jaune → blanc chaud. La
vapeur rappelle la chaudière, plus jaune et plus vive. Les prompts ci-dessous
sont donc ceux de la version bleue — à garder tels quels.

**LE MOUVEMENT EST DANS LE SHADER.** Seule la vapeur bouge (reconnue à sa
couleur) : le **dôme bouillonne** sur place (il ne tourne pas : un rond qui
tourbillonne rappelait le sas) ; dans le
**tube**, les volutes ondulent, des filets clairs **défilent** vers la tête,
et une **bouffée** de pression le parcourt de temps en temps. Le dash pris,
la vapeur ralentit, pâlit et se dissout en deux secondes : il reste un verre
terne. La collision suit le dessin ; le frôlement de la vapeur, lui, se
mesure au rectangle du bloc (solver.ts).

Sources (non versionnées) : `masters/images/sources/surch-tube.png`,
`surch-tete.png`, `surch-dome.png`. Mesures : tube raccordé bord à bord
(écart 12,1 contre 11,2) ; tête sur l'axe à 1 px (443) ; dôme (sans
spirale, livré le 27/09) centré (626, 616), anneau 549 px, verre 410. Référence : `docs/reference/surchauffeur-reference.webp`.

### 31.1 Le tube (le corps, répété) · 4:1

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6; soft white-cyan steam glow (#e8f6ff, #b8e4f7, #63b7e6) allowed ONLY inside the glass. Evenly lit from above, low brightness, no visible light source. Seamless horizontally tileable texture strip, STRICT TOP-DOWN orthographic view, filling the full height of the image edge to edge, left and right edges match perfectly, in the exact steel style of the attached references: a long thick horizontal GLASS PRESSURE TUBE seen from directly above, lying between two dark gunmetal steel rails along the top and bottom edges, held by riveted steel hoop bands crossing it at regular intervals. Inside the clear heavy glass, pressurised white-cyan steam swirls in soft turbulent wisps and eddies, glowing gently from within, moderately dense — the swirls are clearly visible but the glass is not solid white. Crisp long specular reflections run along the glass, thin cyan edge highlights where the glass meets the rails, a few tiny condensation beads on the inner wall. No background above or below the rails, no end caps. Avoid: perspective, 3/4 view, isometric, side view, depth of field, blur, film grain, lens flare, vignette, bright lighting, warm colors, orange, amber, fire, flames, liquid water, bubbles in liquid, solid white fill, text, logo, watermark, border, frame, drop shadow.
```

### 31.2 La tête (le bout, détourée) · 2:1

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6; soft white-cyan steam glow allowed ONLY inside the glass and on one indicator lamp. Evenly lit from above, low brightness, no visible light source. Single sprite on a transparent background, STRICT TOP-DOWN orthographic view, in the exact style of the attached references. Everything lies on ONE HORIZONTAL LINE through the vertical centre of the image: from the left edge, the end of a thick glass pressure tube full of swirling white-cyan steam between two steel rails, closed on the right by a heavy bolted steel END HEAD seen from above — a round flange ring clamping the glass, then a squat cylindrical steel cap slightly taller than the tube, with a small hand valve wheel, one round pressure gauge dial with a needle, and one round CYAN indicator lamp (lit, #63b7e6). The head is centred on the same horizontal line. Whole piece inside the image, clean edges, isolated on transparent background. Avoid: perspective, 3/4 view, isometric, side view, head below the tube, off-centre parts, pipes leaving the image, wall, glow halo, grey background, warm colors, orange, amber, red, text, letters, logo, watermark, border, frame, drop shadow.
```

### 31.3 Le dôme (détouré) · 1:1

**SANS SPIRALE.** Un rond où tourbillonne un vortex se lisait comme le sas de
sortie (retour du concepteur, 27/09) : la vapeur y BOUILLONNE en volutes, et
le shader la fait ondoyer sur place, jamais tourner.

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, single cyan accent #63b7e6; soft white-cyan steam glow allowed ONLY inside the glass. Evenly lit from above, low brightness, no visible light source. Single sprite on a transparent background, STRICT TOP-DOWN orthographic view, in the exact steel style of the attached references: a round GLASS STEAM DOME seen from directly above — a thick clear glass hemisphere held in a heavy riveted steel base ring with six bolted clamps, filled with pressurised white-cyan steam that BILLOWS in soft irregular clouds and turbulent puffs, like boiling steam in a pressure vessel, dense in some places and thinner in others, with NO rotation, NO spiral, NO vortex and NO centre point — the pattern has no symmetry. One crisp curved specular highlight on the upper left of the glass, a thin cyan rim light where glass meets steel, one small round CYAN indicator lamp on the base ring, a few condensation beads on the inner glass. Perfectly circular, centred, whole piece inside the image with a clear transparent margin, clean edges, isolated on transparent background. Avoid: spiral, vortex, swirl around the centre, whirlpool, radial pattern, iris, portal, perspective, 3/4 view, isometric, side view, elliptical dome, warm colors, orange, amber, fire, liquid water, solid white fill, depth of field, blur, film grain, lens flare, vignette, bright lighting, text, letters, logo, watermark, border, frame, drop shadow, background, floor.
```

## 32. LE RIDEAU LAMELLAIRE — la porte à lanières de chambre froide 🔎 EN APERÇU (27/09)
**Moitié basse de `filtres-atlas.webp` (1024 × 2048) · assemblé par `tools/images/filtres_atlas.py`**

> **27/11 — LA PORTE EST SUR LA TRANCHE.** Les deux images ci-dessous (le
> tronçon, le montant) sont vues de FACE. Tant que le jeu se regardait à
> plat, elles se couchaient sur le dessus du bloc ; depuis le relief 2.5D,
> le bloc a un dessus ET une paroi verticale, et la porte restait sur le
> toit, animation comprise, pendant que la paroi ne portait que des rayures
> tracées (le concepteur, 27/11 : « la partie animée est celle du dessus
> alors que maintenant cela devrait être la paroi verticale »). Relief
> allumé :
> - **la TRANCHE** porte la porte (`rideauTranche`) : le rail sous le
>   sommet, le seuil au pied, les lanières entre les deux — et c'est là que
>   joue le ressort décrit plus bas, inchangé. Les deux grandes faces la
>   montrent ; les deux bouts, le fût du poteau ;
> - **le DESSUS** est le rideau vu d'EN HAUT (`rideauDessus`), **modélisé
>   dans Blender** (`tools/images/blender/rideau_dessus.py`, lumière
>   neutre : le dessus pivote avec le rideau) : deux longerons boulonnés au
>   ras des faces, au milieu le rail que coiffent les lanières repliées (du
>   PVC givré, en écailles, une pince à deux rivets chacune), un chapeau à
>   voyant cyan sur chaque montant. Deux cadres de plus dans l'atlas :
>   `dessus` (880 × 266, huit lanières, raccordable, bordé de 8 px de sa
>   répétition) et `chapeau` (60 × 266) ;
> - **les FENTES** entre le rail et chaque longeron sont vides dans
>   l'image : le shader y peint le noir du dessous, et **la lanière que la
>   glace pousse** — elle sort de sous son rail du côté où la glace s'en va
>   (le sens du passage, lu à l'arrivée et figé : `rideauSuivi.ts`), puis
>   repasse l'aplomb et paraît de l'autre côté. Le même ressort que sur la
>   tranche. Pourquoi : la tranche n'a pas de hauteur au centre de l'écran,
>   et c'est là que le corps traverse — sans cela, le passage ne se lisait
>   plus.
>
> **Relief éteint**, il n'y a pas de tranche : la porte reste couchée sur le
> dessus, comme décrit ci-dessous. Un rideau À FORME, ou sans atlas, garde
> ses lamelles tracées, dessus et tranche.
>
> **Assemblage du 27/11 :** les sources du 27/09 ne sont pas versionnées ;
> le dessus et le chapeau ont été GREFFÉS sur l'atlas livré
> (`filtres_atlas.py --greffe`), que `prepare.py` a ré-encodé (qualité 80,
> 325 Ko ; la grille, le tronçon et le montant y perdent une génération de
> WebP : 38,6 à 41,5 dB de PSNR contre l'atlas d'avant, mesuré). Avec les
> sources, relancer `filtres_atlas.py` sans option refait l'atlas entier.

Le rideau ne laisse passer que la GLACE : c'est une **porte de chambre
froide à lanières** — des bandes de PVC épais, translucides et givrées,
pendues à un rail boulonné, fermées à chaque bout par un **montant** (poteau,
équerre, voyant cyan). L'ancien rendu était des lamelles tracées.

**L'ATLAS DES FILTRES.** Plus d'unité de texture libre : celle de la grille
de l'évent (`grille.webp`) devient celle de la famille des filtres — l'évent
en haut (répété à la main, marge de 32 px), le rideau en bas ; la membrane et
l'évent refondus y logeront à leur tour.

**LA PHYSIQUE NE CHANGE PAS.** Un filtre troué laisserait passer ce que sa
règle arrête : la collision reste le bloc entier. Le montant fait toute
l'épaisseur du bloc ; le tronçon occupe la bande de ses rails (6,6 % à
98,6 %).

**LE MOUVEMENT EST UN RESSORT** (`render/rideauSuivi.ts`, lu par
`rideauRendu`). Le rendu repère, sur les grains gelés du solveur, la TRAVÉE
que la glace traverse (un peu avant et après le rideau compris, 0,15 T), et
tient par rideau un ressort amorti dont la cible vaut 1 pendant le passage,
0 après (1,6 Hz ; amorti 0,6 à l'ouverture, 0,15 à la fermeture). Il passe
au shader la travée (aux.z) et l'ouverture (aux.w). Les lanières de la
travée s'écartent de son milieu — elles pendent de leur pince, leur bas
part le plus loin, celles du milieu le plus —, puis la glace sortie
repassent l'aplomb et se balancent ~0,7 s : un seul mouvement continu.
L'eau et la vapeur arrêtées contre ses faces le font frémir lentement ; un
souffle d'air le balance à peine au repos. Le rail, les pinces et le seuil
ne bougent pas. L'écartement ouvre sur le noir du dessous du bloc.

La travée se dit par son MILIEU, figé au début du passage, et sa
demi-largeur, qui rejoint la glace en douceur : un élargissement ne fait
changer aucune lanière de côté. Une glace qui traverse AILLEURS (à plus
d'une lanière) repart de sa propre travée. Limite connue : deux morceaux de
glace qui traversent ensemble loin l'un de l'autre font une seule travée —
il faudrait un état par lanière, et aucun canal vers le shader n'est libre.

Première version (27/09) : l'ouverture était lue à l'instant dans le
champ du fluide, et un balancement prenait le relais à la sortie — le
mouvement suivait le bruit du champ, le côté de poussée pouvait basculer,
et le relais se voyait : « pas assez smooth » (retour du concepteur).

**LA DISPOSITION** (`dispositionRideau`, jumeau `rideauDispo`) : un montant
à chaque bout (0,226 T), et entre eux un nombre ENTIER de
lanières au pas mesuré ÉLARGI de 1,8 (0,41 T), à peine étiré pour tomber
juste. Aux proportions de l'image (0,23 T), un rideau mince montrait des
dizaines de lanières de 9 u — « pas assez larges par rapport à l'asset »
(retour du concepteur, 27/09). Couché, le rail est en haut ; debout, à
gauche.

**Mesures** (sources non versionnées : `masters/images/sources/rideau-
troncon.png` 1774 × 887, `rideau-montant.png` 1024 × 1536, `grille.webp`) :
les 8 lanières culminent en reflet aux colonnes 219, 439, 658, 879, 1099,
1321, 1542, 1761 — espacées de 212 à 222 px par le générateur, elles sont
recoupées 5 px avant et remises toutes à 110 px ; la lanière sort de sa
pince à la ligne 111 et s'arrête à 832 ; le montant est recadré au poteau
(x 380..712, y 19..1487), rail et seuil aux lignes 116 et 1466, ce qui
raccorde ses rails à ceux du tronçon à l'échelle. Atlas livré : 312 Ko,
luminance 0,20, 0 % de pixels chauds. Référence (écartement forcé pour la
capture) : `docs/reference/rideau-reference.webp`.

### 32.1 Le tronçon (le corps, répété) · 4:1 demandé, 2:1 livré

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, pale frosted ice-blue #cfe6f2 to #8fb8cc for the plastic strips, single cyan accent #63b7e6 used sparingly. Evenly lit, low brightness, no visible light source. Seamless horizontally tileable texture strip, STRICT FLAT FRONT orthographic view, filling the full height of the image edge to edge, left and right edges match perfectly, in the exact steel style of the attached references: an industrial COLD-ROOM STRIP CURTAIN. Along the TOP edge, a heavy dark gunmetal steel mounting rail with a row of hex bolts; along the BOTTOM edge, a thin dark steel threshold bar. Hanging from the rail down to the threshold, EXACTLY 8 identical vertical strips of thick translucent frosted PVC, all the same width, evenly spaced, each overlapping the next by about one third, hanging straight and still, the image width holding exactly 8 strips with no strip cut at the left or right edge. Each strip is a thick flexible plastic band with slightly rounded bottom corners, milky and semi-transparent — the dark background shows faintly through the thinner overlapping parts — with a thin crisp specular line along one edge, fine vertical wear scratches, and a light rime of FROST crystals along its lower third, heaviest at the bottom edge. Each strip is held at the top by a small steel clamp plate with two rivets. Behind the strips, only near-black darkness. Avoid: perspective, 3/4 view, isometric, top-down view, strips swaying or parted, uneven strip widths, cut strip at the edges, fabric, cloth, curtain folds, drapery, glass tube, pipes, water, dripping liquid, ice blocks, snow pile, bright lighting, warm colors, orange, amber, red, depth of field, blur, film grain, lens flare, vignette, text, logo, watermark, border, frame, drop shadow.
```

### 32.2 Le montant (le bout, détouré) · 1:1 demandé, 2:3 livré

```
Worn industrial orbital research station, flat orthographic 2D game asset. Muted cold palette: near-black #030710, steel blue-grey #0a1420 to #2a3542, pale frosted ice-blue #cfe6f2 to #8fb8cc, single cyan accent #63b7e6. Evenly lit, low brightness, no visible light source. Single sprite on a transparent background, STRICT FLAT FRONT orthographic view, in the exact steel style of the attached references: the END POST of an industrial cold-room strip curtain. A heavy vertical steel JAMB running the full height of the image, a square-section gunmetal post with a bolted mounting flange, a riveted corner bracket at the top where a horizontal steel rail arrives from the LEFT edge and ends against the post, and a small bolted foot plate at the bottom where a thin threshold bar arrives from the left. On the left side, the first frosted translucent PVC strip hangs from the rail, partly cut by the left edge of the image. On the post, one small round CYAN indicator lamp (lit, #63b7e6) and a tiny engraved-looking steel plate with no readable text. A light rime of frost on the lower part of the post. Everything upright and centred on the vertical axis of the post, whole post inside the image, clean edges, isolated on transparent background. Avoid: perspective, 3/4 view, isometric, top-down view, door leaf, handle, hinges, wall, floor, background, glow halo, warm colors, orange, amber, red, text, letters, numbers, logo, watermark, border, frame, drop shadow.
```

## 33. LE DEHORS DU MODULE, REFAIT — voisins, sas, poutre et ailes ⏸ EN ATTENTE (30/09)

**En attente** : le concepteur garde les images actuelles (« les assets que nous
avons me conviennent », 30/09) ; ce qui gêne est la COMPOSITION — la cuve posée
seule dans le vide, flanquée de sas, se lit comme un module entre deux autres,
pas comme un bassin d'essai dans un grand vaisseau. Des maquettes de mise en
scène sont à l'étude (la cuve dans son laboratoire, le plan du pont, la salle
des cuves…). Les prompts ci-dessous restent valables si la refonte des images
revient.

**Pourquoi refaire le §28.** Retour du concepteur, 30/09 : au dézoom, « les accès
aux modules sur les côtés sont des couleurs immenses » et « la structure en haut
n'est pas top ». Trois causes, dans les images elles-mêmes :

1. **Trop claires.** Couvertures blanc cassé, cadres dorés : le §28 visait des
   objets lisibles seuls, pas des objets DERRIÈRE une salle qu'on joue. Au
   dézoom, le blanc gagne l'écran.
2. **Une lumière peinte.** « Hard sunlight from the upper left » : chaque image
   porte son soleil. Or le jeu éclaire désormais le dehors lui-même — le VRAI
   Soleil, celui de la Terre en fond, qui tourne avec l'heure, et la lueur bleue
   de la Terre (`lumiereStation`, `render/terre.ts`). Une ombre peinte à droite
   quand le Soleil est à gauche, c'est deux lumières : le « tableau posé devant
   une affiche ». La charte le disait déjà (§5 : *evenly lit, no visible light
   source*) ; le §28 s'en était écarté.
3. **Pas de voisin.** Le module voisin n'avait pas d'image : le moteur répétait
   le haut de celle du port, en bande sans fin.

**La règle de cette famille** : des pièces **sombres, éclairées également**,
qui se lisent en SILHOUETTE. Le relief vient du dessin (panneaux, nervures,
rivets), la lumière du moteur (la face selon le Soleil, un liseré doré du côté
du Soleil, bleu du côté de la Terre). Luminance moyenne visée **≤ 0,22** (la
bande de coque est à ~0,20) ; **aucun blanc franc**.

**Convention commune** (celle du §28) : vue de DESSUS stricte, fond
TRANSPARENT, la coque au bord **BAS** de l'image, la pièce part de là vers le
haut. Les pièces qui se RÉPÈTENT (tronçon, treillis) se raccordent **bord
haut / bord bas**, à l'identique.

**L'ordre, et la référence de famille** (charte §6) : générer **33.1 le
tronçon en premier**, avec `docs/reference/conduite-reference.webp` en
référence de style (l'acier de la maison). Quand il est bon, il devient la
référence de toute la famille : `--sref` + même `--seed` chez Midjourney,
IP-Adapter (0,7) chez Flux/SD, image jointe chez GPT (« in the exact style of
the attached reference »).

**Dépôt** : `masters/images/coque/<nom>.png` — par exemple sur GitHub, sur la
branche `claude/dehors-module` : *Add file → Upload files* dans ce dossier.
Puis `python3 tools/images/materiel.py` reconstruit l'atlas et
`src/render/coqueAtlas.ts` ; le moteur prend chaque image dès qu'elle est
là (les absentes gardent l'ancienne, ou le tracé).

**Le préambule de la famille** — celui de la charte §5, et la part commune :

```
Worn industrial orbital research station, flat orthographic 2D game asset,
riveted steel panels with weld seams and worn paint, thick pipes with flanges,
cable trays. Muted cold palette: near-black night #030710, steel blue-grey
#0a1420 to #2a3542, single cyan accent #63b7e6, amber only on small indicator
lamps. Evenly lit from above, low brightness, no visible light source, no
perspective, no depth of field, no text, no watermark. STRICT TOP-DOWN
ORTHOGRAPHIC VIEW, seen from directly above like a floor plan, no side faces
visible. DARK AND LOW-CONTRAST OVERALL (average brightness about 20 %), thermal
blankets in weathered dim grey, never bright white; no cast shadows, no
highlights, no rim light — the game adds the lighting. Isolated single object
on a fully TRANSPARENT background, crisp clean silhouette, high detail.
```

Négatif de la famille :

```
perspective, isometric, 3/4 view, side view, depth of field, blur, lens flare,
bright lighting, directional sunlight, hard shadows, cast shadow, specular
highlights, white, bright white panels, gold foil, warm colors, background,
stars, planet, text, labels, logos, watermark, border, frame
```

### 33.1 le tronçon du module voisin — `coque/voisin.png` · 1:2 (portrait) — EN PREMIER

Cadrage : le cylindre debout, **de bord à bord en largeur**, coupé net en haut
et en bas ; il se répète bout à bout.

```
[PRÉAMBULE §33]
Subject: one straight section of a pressurised cylindrical space station
module seen from directly above, running vertically through a 1:2 portrait
image from the bottom edge to the top edge, filling the full width. The
cylinder reads as round only through its drawing: panel seams that converge
slightly toward the two long edges, darker edges, a flat central strip. Dim
grey quilted thermal blanket panels with stitched seams, two circumferential
reinforcing rings crossing it, a pair of dark handrails along one side, a
small closed hatch, a few stencilled markings, one tiny amber lamp. The top
and bottom edges are cut straight and identical so the section tiles
seamlessly end to end.
```

### 33.2 le bout du voisin — `coque/voisin-bout.png` · 1:1

Cadrage : le bord **BAS** de l'image est la jonction avec le tronçon (même
largeur que lui, pleine largeur) ; le bout se ferme vers le haut.

```
[PRÉAMBULE §33]
Subject: the closed far end of the same cylindrical station module, seen from
directly above, in a square 1:1 image. Along the bottom edge, the cylinder at
full image width, matching the module section exactly; above it, a
reinforced end ring, then a shallow rounded end cap (a dome seen from above:
concentric panel rings narrowing toward a small central hatch with a
docking target). Two small amber lamps on the ring. The top of the image is
empty transparent space beyond the cap.
```

### 33.3 le port d'amarrage — `coque/amarrage.png` · 2:1 (paysage) — remplace §28.4

Cadrage : la collerette SEULE ; son bord bas contre la coque, son bord haut
à la largeur du tronçon (le voisin y commence).

```
[PRÉAMBULE §33]
Subject: one square docking collar joining two station modules, seen from
directly above, in a 2:1 landscape image, alone (no module attached). A
heavy dark steel ring frame with bolted flanges, four guide petals, a
flexible pressurised bellows segment in dim grey fabric, four small green
approach lights at the corners. The bottom edge of the image is where it
meets the hull; the top edge, slightly narrower, is where the next module
begins.
```

### 33.4 le treillis — `coque/treillis.png` · 1:4 (portrait) — remplace §28.5

Cadrage : le segment debout, raccordable en haut et en bas.

```
[PRÉAMBULE §33]
Subject: one straight segment of a space station lattice truss seen from
directly above, running vertically through a 1:4 portrait image from the
bottom edge to the top edge. Two parallel dark square steel rails, triangular
diagonal bracing, bolted gusset plates at each node, a bundle of dark cables
and a thin coolant line along the middle. Mostly dark open lattice: the
background shows through between the members. Both ends cut straight and
identical so it tiles seamlessly end to end.
```

### 33.5 l'aile solaire — `coque/aile.png` · 5:2 (paysage) — remplace §28.1

Cadrage : l'aile couchée sur toute la largeur ; son pied au milieu du bord BAS.

```
[PRÉAMBULE §33]
Subject: one solar array wing of a space station seen from directly above,
lying flat, stretched across a 5:2 landscape image. Two long photovoltaic
blankets left and right of a narrow central lattice mast. The cells are VERY
DARK navy, almost black, with a faint deep-violet tint and fine dim grey
interconnect lines; a thin dark steel frame (no gold), tensioning cables at
the outer ends. At the bottom centre, a compact gimbal joint with one tiny
amber lamp.
```

### 33.6 le radiateur — `coque/radiateur.png` · 2:5 (portrait) — remplace §28.2

```
[PRÉAMBULE §33]
Subject: one thermal radiator panel of a space station seen from directly
above, standing tall in a 2:5 portrait image. Dim grey surface divided into
many thin horizontal fins, a dark coolant pipe up its centre with small
flanged joints, a darker structural frame, a hinge bracket and flexible hoses
at the bottom centre where it attaches.
```

### 33.7 la parabole — `coque/parabole.png` · 1:1 — remplace §28.3

```
[PRÉAMBULE §33]
Subject: one parabolic communication dish seen from directly above, a
perfect circle in a square 1:1 image: a matte dim grey dish with radial panel
seams and eight dark ribs, a small feed horn at the exact centre held by
three thin struts. The bowl reads as hollow through its seams only, not
through lighting.
```

**Mesure à la livraison** (`materiel.py`, à étendre quand les images arrivent) :
luminance moyenne ≤ 0,22 par pièce, raccord haut/bas du tronçon et du treillis
(écart moyen de la première et de la dernière ligne), aucune zone > 0,85 de
luminance sur plus de 2 % de la pièce (le « blanc franc »).

## 35. LE MODULE EN 2D DE FACE — la coque du module, la mini-carte dedans 🔎 EN APERÇU (02/10)

Le décor autour de la salle, tout en 2D, dans le plan de la salle (le
croquis du concepteur, 01/10) : le module est une grande coque, la salle
jouée y est encastrée à sa place dans la grille de la mini-carte — rangs
de gauche à droite, voies en lignes —, les autres salles en cellules au
tiers de sa largeur, reliées par des tubes. Silhouette « étagée » : un pont
surélevé au milieu, une salle des machines sous la fin du module
(`render/module2d.ts`, `render/module2dCanvas.ts`).

**Les pièces du module tempéré** (`masters/images/coque2d/`, puis
`python3 tools/images/coque2d.py`, qui détoure, assombrit la coque d'un
quart et livre à moitié de la taille source) :

| pièce | état |
| --- | --- |
| tôle (deux variantes, raccord 4 sens) | ✅ livrées 01/10 |
| bord haut (rebord à serres), bord bas (quille à tuyères) | ✅ livrés 01/10 |
| bout gauche (collier d'entrée), bout droit (sas de sortie) | ✅ livrés 01/10 |
| quatre coins saillants | ⛔ retirés le 10/11 — un gousset dessiné à chaque sommet (voir plus bas) |
| deux angles rentrants (haut, bas ; les autres en miroir) | ⛔ retirés le 10/11 |
| baie de serre, trappe ronde, bloc de machinerie | ✅ livrés 01/10 |
| cellule de la mini-carte | ✅ livrée 01/10 — la neutre seule depuis le 10/11 : état et icône se peignent |
| équipements extérieurs (planche de six) | ✅ livrée 01/10 |
| **tôle calme** (deux variantes, sans tuyau traversant) | ✅ livrées 02/10, remplacent les premières |
| tôle de la salle des machines | ✅ livrée 02/10 |
| deuxième baie (rangée de hublots), colonne de culture | ✅ livrées 02/10 |
| planche de petits détails (six) | ✅ livrée 02/10 — semés sur la tôle, hors salle, cellules et éléments |

**Une forme fixe par type de module** (`formeDuBiome`) : étagée pour la
serre tempérée, fuseau pour la chaufferie, dorsale pour le cryo — les
marches accrochées aux rangs de la mini-carte, jamais à la salle jouée.
Pièces livrées à 80 % des sources : près de la salle, une seconde toile à
850 px par largeur de salle garde le décor net quand on zoome.

**L'analyse du 02/10, et ce qu'elle a changé** : la tôle se répétait en
bandes (une variante par rangée, le même motif ~8 fois d'affilée) — la
variante est tirée au sort par rangée et chaque carreau retourné ou non ;
les deux premières tôles n'avaient pas la même échelle et leurs tuyaux
horizontaux se confondaient avec les tubes de la mini-carte — remplacées
par des tôles calmes, les tubes cernés d'un liseré d'ombre ; les vitrages
débordent d'un halo vert ; la marche de la salle des machines a sa tôle.
Le générateur rate le raccord haut/bas des tôles : le script le refait
(`raccorde`). Les bords, coins et angles portent l'ANCIENNE tôle dans leur
moitié intérieure : le moteur ne garde que la bande du rebord (0,28 salle)
et la fond vers la tôle. Coût mesuré (rendu logiciel, médiane de 5) : la
peinture des deux toiles passe de ~610 à ~800 ms, dont ~110 ms pour le
calque des bords.

**La refonte du 10/11** (« refaire et compléter tout ce qui entoure les
tableaux ») :

- **Une teinte par biome** (`module2dCanvas.ts`, `THEMES`). Seule la serre
  avait son décor ; la chaufferie, le cryo, l'antichambre et l'observatoire
  portaient la même tôle grise à vitrages verts. Aucune image de plus : la
  tôle, les bandes de bord, les baies et les détails sont RETEINTÉS au
  chargement (`teintePixels`) — la tôle prend une dominante, et tout ce qui
  était vert prend la couleur du biome (braise, givre, blanc froid, bleu
  nuit). La mousse de la tôle devient rouille ou givre. Régler un biome :
  ses trois valeurs dans `THEMES`.
- **Le cadre de coque ne s'assemble plus, il se dessine.** Coins et angles
  rentrants avaient été peints à 0,55 – 0,7 fois l'échelle des bords, avec
  l'ancienne tôle dans leur moitié intérieure : tuyaux qui ne se
  raccordaient pas, carrés clairs aux angles, et trois pièces empilées sur
  toute arête courte (la poupe du fuseau). Désormais un profilé dessiné suit
  la silhouette ; sur chaque arête assez longue, la bande peinte découpée à
  son seul relief (le rail vitré du bord haut, la quille à tuyères, la
  quille tournée sur les flancs) ; à chaque sommet un gousset octogonal — la
  forme des modules sur le plan de la station — couvre la jonction. Des
  bouts, il ne reste que le collier d'amarrage, ce qui dépasse de la coque.
- **Une cellule dit ce qu'elle est** : l'icône de son nœud dans un écusson
  (les tracés de la mini-carte de la cérémonie, `voiesModule.ts`,
  `ICONES_NOEUD` — une seule source pour les deux), l'anneau d'or de la
  prime, une barre pour la salle fermée par les choix.
- **La coque est éclairée** : halo du module sur le ciel, dégradé de volume,
  ombre du cadre, lueur ambre ou bleue des salles praticables sur la tôle ;
  et le shader fait battre ce qui luit, en une onde qui court vers la droite
  (`uTemps` ; coupé sous « moins d'animations »).
- **Les transitions** (`module2d.ts`) : elles jouent aussi après une
  rencontre ou une halte, en passant par la case traversée ; l'entrée d'un
  module s'ouvre sur un plan d'ensemble du module entier ; pendant qu'elles
  jouent, la salle ne porte plus son ombre, les tubes rejoignent la cellule
  (`raccords`), la couverture cache aussi la frange de la coque et la toile
  des effets se tait.

Coût mesuré le 10/11 (rendu logiciel, les deux toiles, médiane de 5, deux
passes) : étagée 266 – 276 → 219 – 260 ms, fuseau 259 – 262 → 213 – 218 ms,
dorsale 264 – 280 → 211 – 216 ms, cylindre 146 – 162 → 178 – 184 ms (les
écussons et la lueur des capsules). La première toile d'un biome reteinté
coûte une fois de plus, ~110 à 200 ms. Quatorze images retirées de
`public/assets` (20 → 18 Mo).

**Juger le décor sans le jeu** : `tools/banc-module2d/` monte le peintre et
le VRAI shader sur une page servie par `pnpm dev` — la toile d'un biome,
la vue de jeu, une transition image par image (`capture.cjs`, dont
l'en-tête liste les réglages). `vrai-jeu.cjs` lance le jeu complet à
320 × 200 : sans carte graphique il y tient ~2 images par seconde, assez
pour voir une salle se monter et lire la console.

**La serre en cylindre de culture (05/10)** : la serre quitte l'étagée
(qui reste la coque des modules sans pièces propres) pour un immense
cylindre couché — deux tranches vitrées alternées sur la longueur (en
nombre entier, légèrement étirées : chaque capsule reste entière), un
anneau de structure à chaque jonction, un dôme d'entrée et un dôme de sas,
un berceau de machines dessous ; les cellules de la mini-carte sont des
capsules de culture, tenues à leurs proportions jusque dans la transition.
Sources : `masters/images/coque2d/serre-*.png` ; le script (`serre()`)
refait le raccord gauche/droite des tranches et du berceau, baisse la rampe
de culture d'un tiers et ramène dômes et anneau à la luminosité des
tranches. La toile, élargie des deux dômes, touche plus tôt son plafond de
4000 px : 301 px par salle au lieu de 360 sur six rangs (la toile proche
reste à 850).

| pièce de la serre | état |
| --- | --- |
| tranche du cylindre, et sa variante | ✅ livrées 05/10 |
| anneau de structure | ✅ livré 05/10 |
| dôme d'entrée, dôme du sas | ✅ livrés 05/10 |
| berceau technique | ✅ livré 05/10 |
| capsule de culture (cellule) | ✅ livrée 05/10 |

**La finesse (06/10)** : étirées d'un bloc à la hauteur du module (~3
salles), les tranches n'avaient que ~400 px par largeur de salle — floues
zoomé sur la salle, au Steam Deck surtout. Le script les livre en pleine
résolution et en morceaux : trois lignes (haut, bande d'étagère répétée,
bas — les deux tranches partagent leurs rebords aux lignes 429, 703 et
1281) et trois colonnes (bord gauche et son arc, cœur répété en largeur,
bord droit) ; l'anneau en trois lignes aussi. Le moteur les empile à 1024
px par salle ; la toile proche passe de 850 à 1024 px par salle, et le flou
du bord de la salle de 2,2 à 1,0 cran. Mesuré au zoom 0,6 à travers le
shader : laplacien moyen 1,47 → 2,66 (+81 %). Peinture des deux toiles
~211 → ~290 ms (rendu logiciel), toile proche 2380 × 2083 → 2867 × 2510.
Revers : deux bandes d'étagère seulement, la répétition se voit de près —
des bandes de plus sont à générer.

**Les zones (06/10)** : varier dans la longueur au lieu de répéter — une
capsule par zone le long du cylindre (jardin d'air, algues, jardin d'air,
champignonnière). Les zones livrées n'ont pas le gabarit des tranches
(bacs aux lignes 424 et 871, rebord haut plus fin) : neuf morceaux propres,
l'anneau couvre la marche de rebord à chaque jonction. Deux planches
d'étagères (aromatiques, fougères ; bacs toutes les 323 lignes) remplacent
au hasard le cœur d'une étagère sur deux du jardin d'air.

| zone | état |
| --- | --- |
| jardin d'air (les deux tranches) | ✅ |
| bioréacteurs d'algues, champignonnière | ✅ livrées 06/10 |
| étagères aromatiques, fougères | ✅ livrées 06/10 |
| potager, céréales, verger nain, pépinière | ⏳ à générer |

Les morceaux répétés se raccordent sans décaler leur coupe (`boucle`,
`amorce` dans le script) : raccorde, qui fondait la fin dans le début,
décalait le premier pixel, et chaque jonction bord|cœur ou haut|bande
faisait couture (relecture du 06/10 : écart 13 à 28 contre 3 à 8 dans une
pièce ; après, toutes les jonctions au niveau du raccord cœur|cœur).

**La chaufferie a ses pièces (12/11)** : reteintée, elle gardait des
cultures derrière ses vitres et de la mousse en guise de rouille. Ses douze
pièces ne sortent pas d'un générateur mais d'une scène Blender, modélisée
par script (`tools/images/blender/chaud_biome.py`, qui charge
`chaud_tole.py` ; rendu Cycles) : vue orthographique de face, deux soleils
froids (un du haut à 50°, un débouché partagé entre la face et le dessous),
fond noir, **1024 px par largeur de salle pour toutes** — même caméra, seul
le cadrage change. Les tôles et les bords se raccordent par construction :
le bruit des matières est pris sur un tore, le carreau est rendu au milieu
de ses copies, et une marge de 64 px est rognée. `python3
tools/images/coque2d.py chaud` les ramène à 853 px par salle (l'échelle
livrée des pièces tempérées), assombrit la coque à la luminance de la tôle
tempérée (0,083 contre 0,085, mesuré) sans éteindre ce qui luit, et lit le
détourage dans la couche alpha du rendu. Douze images, 240 Ko. Le moteur
choisit le jeu par biome (`module2dCanvas.ts`, `JEUX`) : ses pièces ne se
reteintent pas, et ses ancres (ligne de coque des bords, colliers) sont les
siennes ; les petits détails et les équipements restent communs.

| pièce de la chaufferie | état |
| --- | --- |
| tôle (deux tirages), tôle de la salle des machines | ✅ livrées 12/11 |
| bord haut (rail de résistances), bord bas (quille à tuyères), période de deux salles | ✅ livrés 12/11 |
| collier d'entrée, sas de sortie | ✅ livrés 12/11 |
| baie de résistances, rangée de regards, colonne d'échangeur | ✅ livrées 12/11 |
| trappe de foyer, machinerie (deux ballons, un corps de chauffe) | ✅ livrées 12/11 |

Refaire une pièce : ouvrir Blender, `DOSSIER = r'…/tools/images/blender'`,
exécuter `chaud_biome.py`, puis `biome()` et `lance([...], sortie)` ; copier
`chaud-*.png` et `alpha/` dans `masters/images/coque2d/`, relancer
`coque2d.py chaud`. Les ancres de chaque pièce, en largeurs de salle, sont
dans le `journal.jsonl` que le rendu écrit.

**La serre orbitale, refaite dans Blender (12/11)** : la serre peinte
n'avait que deux bandes d'étagère pour tout le cylindre — découpées en neuf
morceaux, retournées, doublées d'étagères de rechange, le motif se voyait
quand même — et personne ne semblait y travailler. Elle est refaite dans le
même atelier que la chaufferie (`tools/images/blender/serre.py`), en lieu de
travail **en orbite** : culture hors-sol, aucun outil de jardin terrestre.

- **Des bandes entières qui s'empilent dans n'importe quel ordre** (2048 ×
  274, période de deux salles) : chacune va du substrat d'un bac au dessus
  du bac suivant, sa rampe de culture, sa ligne de goutte-à-goutte et ses
  étiquettes de lot. Six cultures (feuillus, fougères, aromates, mixte,
  semis, bioréacteurs d'algues), plantées chacune par un tirage : en rendre
  une de plus, c'est une graine de plus dans `BANDES`.
- **Une bande sur trois, comptée du bas, porte une passerelle et un poste** :
  analyse (paillasse, plateaux d'échantillons, loupe, pupitre à tube),
  nutriments (râtelier de bonbonnes sanglées, doseur, caisses à loquets),
  semis (table basse sous sa rampe). L'échelle humaine : 1 m = 0,244 salle.
- **La cloison entre deux capsules** remplace l'anneau, au même gabarit
  (218 px ; tête 765, bande 260 répétée, pied 491) : une porte étanche à
  taille humaine en bas, une échelle sur toute la hauteur (quatre barreaux
  par bande répétée).
- **Le berceau** : les selles qui portent le cylindre, deux cuves, une
  pompe, et la coursive d'où on les entretient. **Les dômes** : un jardin de
  repos à l'entrée (des arbres en bac, un banc), la réserve à la sortie ;
  rendus pour un cylindre de deux salles de haut, livrés resserrés pour
  déborder de 0,655 hauteur (`CYL_DOME`).
- **Le végétal** est fait de modèles 3D de Poly Haven (CC0 : `fern_02`,
  `anthurium_botany_01`, `calathea_orbifolia_01`, `nettle_plant`,
  `shrub_04`, `shrub_01`, `pachira_aquatica_01`), importés dans la scène par
  l'addon MCP de Blender, puis copiés, tournés et mis à l'échelle par le
  script ; leur clarté est multipliée par 2,1 (sous les soleils de
  l'atelier, réglés pour l'acier, la serre sortait noire).

Le moteur (`module2dCanvas.ts`, `peintCylindre`) empile haut, bandes et bas
par capsule, chaque bande à un décalage tiré ; la cloison couvre la jonction.
Dix-huit images en remplacent quarante-cinq. Livrer :
`python3 tools/images/coque2d.py serre`.

**La netteté (12/11, le soir)** : « pas net du tout » quand le tableau tient
l'écran. Trois causes, trois réponses. Les rendus Blender ont trois à quatre
fois moins de détail fin que les pièces peintes (contraste local 3 contre 12
pour la tôle, 5 contre 18 pour la serre) : l'acier a reçu un grain en relief
et des griffures, le débruiteur de Cycles — qui les gommait — est coupé (384
échantillons à la place), les plantes ont leurs textures en 2k, et la
livraison accentue les arêtes (`affine`). La toile proche était peinte à
1024 px par salle pour une salle qui en occupe ~1900 à l'écran : toutes les
pièces de la chaufferie et de la serre sont re-rendues à **1536 px par
salle** et livrées sans réduction, la toile proche passe à 1536 sur 0,6
salle de marge (`module2d.ts`). Enfin le shader floutait d'un cran le décor
contre la salle : 0,35 cran. Poids : chaufferie 532 Ko, serre 1,4 Mo.

**À venir** : des cultures de plus (potager, céréales, verger nain) ; les
pièces propres du cryo, de l'antichambre et de
l'observatoire (ils prennent les pièces tempérées en attendant) ; une
deuxième variante de baie et de trappe.

---

## 36. LA CÉRÉMONIE STATION — les planches rendues dans Blender (13/11)

Les écrans de récompense (`#mb-veil`) et, à terme, le jeu entier quittent
les émojis pour des objets de la station rendus dans l'atelier Blender
(conception : `docs/superpowers/specs/2026-11-13-ceremonie-station-design.md`).
Aucune image générée ici. L'atelier est `tools/images/blender/ceremonie.py`,
qui charge `surfaces.py` (donc les matières, la lumière et la caméra de la
chaufferie) et rend dans une scène À LUI, `ceremonie` : la scène ouverte dans
Blender n'est pas effacée.

### 36a. Les icônes de cérémonie — `ceremonie-icones.webp` ✅ LIVRÉ (13/11)

**3584×2048 · transparente · 7 × 4 cases de 512²**, dans l'ordre de
`ICONES_CEREMONIE` (`src/game/iconesStation.ts`) : la case i est en colonne
i % 7, rangée i // 7 ; les deux dernières restent vides.

Vingt-six objets d'acier, modélisés par script : condensat (une goutte sous
cloche), mémoire (un cristal taillé sur socle octogonal), tirage (trois
cartouches en éventail, la prime ambre qui luit), orbe (une sphère dans une
cage), livré (la bonbonne à jauge), réserve (un bocal), maîtrise (une colonne
cerclée de trois anneaux), instruments (une caisse à coins coupés), chrono (un
manomètre à aiguille), note (une réglette et son curseur), secours (une
ampoule de vie menthe), profondeur (une sonde au bout de son câble), repos
(une capsule de sommeil), don (la petite bonbonne et son étiquette), rencontre
(une balise et ses ondes), cache (un coffre à cadran), économat (une balance),
carte (une plaque où les modules octogonaux sont reliés), danger (un triangle
à bandes ocre), et les cinq mini-jeux par leur objet : couperet, palet,
rafales (un ventilateur), orbites, cibles ; puis le mini-jeu (un pupitre à
manche) et la contrepartie (une conduite fendue qui fuit).

**Ce qui les tient avec le reste** : les trois soleils froids de l'atelier,
le bruit pris sur le tore, l'acier brossé de `surfaces.py` — remonté de deux
crans (`5a6878 / a2b0be`, métal 0,2 au lieu de 0,45) : au premier essai, à
l'acier des murs, la bonbonne, la colonne, la caisse et le couperet se
perdaient dans le voile à 32 px. Le fluide luit sarcelle (`5af0e0`, celui de
la maquette), la vie menthe (`6dffb8`, le rang A), le cyan de la charte
(`63b7e6`) dit les traits et les ondes ; l'ambre n'est que sur la prime du
tirage, l'ocre terni que sur le danger. Les objets sont inclinés de 0 à 24°
vers la caméra (on voit le dessus d'un fût), recentrés sur leur boîte et
bornés à une demi-taille de 0,215 case : au moins 35 px transparents autour
de chaque objet (mesuré).

**Refaire** — dans Blender :

```python
DOSSIER = r'\\wsl.localhost\Ubuntu\home\julian\projets\sujet21\tools\images\blender'
exec(compile(open(DOSSIER + r'\ceremonie.py', encoding='utf-8').read(), DOSSIER + r'\ceremonie.py', 'exec'))
atelier() ; lance(ICONES, SORTIE, 192)   # SORTIE : masters\images\ceremonie (avec brut\ et alpha\)
```

(l'`exec` et `lance` dans le même appel : le MCP ne garde rien d'un appel à
l'autre ; la même forme d'`exec` qu'en tête de `ceremonie.py`). **`atelier()`
bascule la fenêtre de Blender sur la scène `ceremonie`** (le rendu prend la
scène de la fenêtre) : la scène d'origine reste intacte, mais il faut y
revenir à la main, dans le sélecteur de scènes. Chaque case est rendue à 1024² (2048 px par unité), 192
échantillons sans débruiteur, ~2 s par case. Puis, hors de Blender :

```bash
python -I tools/images/blender/ceremonie.py icones masters/images/ceremonie masters/images/ceremonie-icones.png controle.png
python3 tools/images/prepare.py ceremonie-icones
```

L'assemblage réduit chaque case à 512² (en alpha prémultiplié : sans cela le
vide noir bave en liseré) et écrit une planche de contrôle à 32 et 64 px sur
le fond du voile — c'est elle qu'on regarde pour juger la lisibilité.

**Mesuré à la livraison** : luminance 0,30, 1 % de pixels chauds, bord vide,
**301 Ko** (qualité 82). Le test `LIVREES` de `src/game/ceremonieObjets.spec.ts`
vérifie que la planche est là et qu'elle mesure 7 × 512 sur 4 × 512 ; un
autre y compare la liste `ICONES` de `ceremonie.py` (lue en texte) à
`ICONES_CEREMONIE` : l'ordre est écrit deux fois, en Python et en TS.

### 36b. Les sceaux — `ceremonie-sceaux.webp` ✅ LIVRÉ (13/11)

**1536×1024 · transparente · 3 × 2 cases de 512²**, dans l'ordre de
`ORDRE_SCEAUX` (`src/game/ceremonieObjets.ts`) : S, A, B, C, D, module —
recopié dans la liste `SCEAUX` de `ceremonie.py`, et comparé par le même test.

Six médaillons octogonaux en **acier neutre, sans teinte** : le CSS
(`.mb-sceau`) les découpe par un `clip-path` octogonal régulier qui touche
les quatre bords du cadre, puis les teinte par `--mb-rang` en mélange
« color » à 0,85 — la teinte de l'image disparaît, seule sa luminance reste.
Le médaillon est donc ce même octogone (côtés plats sur les axes), de 504
px sur 512 (4 px de marge : le bord de la planche reste vide), une couronne
rivetée, une marche, un champ gris moyen où s'écrit le mot du rang, et une
gravure EN RELIEF — l'arête claire et l'ombre qu'elle porte sous les soleils
de l'atelier font tout le dessin une fois teinté.

La gravure dit le **régime d'écoulement** (`ceremonie.ts`), du lisse au
strié figé : S superfluide, un champ poli et une lentille sans une ride ;
A laminaire, des filets droits et parallèles ; B turbulent, des filets qui
ondulent et deux tourbillons ; C visqueux, six bourrelets épais qui enflent
et maigrissent ; D figé, les filets droits du laminaire pris dans la masse,
en arête vive, cassés par trois failles en biais (chaque bloc a glissé d'un
cran) et traversés d'une fêlure. Le sceau de module porte le plan octogonal
d'un module : la coque, les coursives en croix, quatre salles, le nœud
central et ses quatre sas. (Un premier D en zigzag se lisait en
vaguelettes : de l'eau qui coule encore.)

**Refaire** — même atelier, même appel unique :
`sceaux() ; lance(SCEAUX, SORTIE, 192)` (SORTIE : `masters\images\sceaux`,
avec `brut\` et `alpha\`), qui bascule aussi la fenêtre sur la scène
`ceremonie`. Puis :

```bash
python -I tools/images/blender/ceremonie.py sceaux masters/images/sceaux masters/images/ceremonie-sceaux.png controle.png
python3 tools/images/prepare.py ceremonie-sceaux
```

On juge le rendu TEINT : une simulation du calque CSS (mélange « color » à
0,85 aux cinq teintes de rang) a été regardée avant livraison ; chaque
gravure s'y lit.

**Mesuré à la livraison** : luminance 0,27, aucun pixel chaud, bord vide,
**70 Ko** (qualité 82) ; chaque octogone occupe 4 à 507 px de sa case, et
remplit 80,2 % du carré — l'aire de l'octogone régulier à cette taille. La
planche est dans `LIVREES`, et sa taille (3 × 512 sur 2 × 512) est vérifiée.

### 36c. La bonbonne, les deux cuves et l'anneau — `ceremonie-{bonbonne,reserve,maitrise}-{dos,verre}.webp`, `ceremonie-anneau.webp` ✅ LIVRÉ (13/11)

**Trois cuves en deux calques, transparents** : la bonbonne (512×1024), le
bocal de réserve (880×1024), la colonne de maîtrise (512×1024) ; et
**l'anneau de palier** (1024×512 : intact, brisé). `cuveHTML`
(`src/game/ceremonieObjets.ts`) empile le DOS, un liquide CSS — un
RECTANGLE, qui monte —, puis le VERRE.

- **La bonbonne**, le héros du bilan : un fût d'acier à col, robinet à volant
  et petit manomètre, deux cerclages, un pied à bandes de danger, l'étiquette
  « SUJET 21 », et la jauge — une fente vitrée dans un cadre boulonné et
  gradué, où le fluide se voit.
- **La réserve** : un bocal large, socle et couvercle d'acier, quatre
  montants, une graduation sur la vitre.
- **La maîtrise** : un tube de verre entre un socle et un chapeau
  octogonaux, deux tirants, et trois sièges d'anneau VIDES (un collier et sa
  gorge sombre).
- **L'anneau** : le collier du siège avec une gorge qui LUIT d'or (charte : ce
  qui luit, les paliers). Brisé, il éclate en six morceaux écartés et tombés,
  qui ne gardent qu'une braise, et quelques éclats.

**Les calques se trient par la PROFONDEUR, pas par une liste.** Le DOS est la
cuve entière, vide, sans sa vitre. Le VERRE est tout ce qui n'est pas
derrière le liquide plein : celui-ci y est rendu en cache (holdout). Un
premier essai rangeait les objets à la main ; un socle ou un siège entoure
le liquide, et sa moitié arrière, classée au verre, passait devant lui
(croissant sombre au fond du bocal, sièges en double anneau). La vitre des
cuves (`mat_vitre`) est claire de face : le verre des icônes, en tube fermé,
voilait le liquide à 63 %.

**La fenêtre du liquide se mesure.** Une troisième passe, la SONDE, rend le
liquide plein seul, en blanc, tous les opaques en cache : la boîte de ce qui
s'en voit est la fenêtre. L'assemblage vérifie que chaque pixel de la
fenêtre où le liquide ne se voit pas est couvert par le calque verre à plus
de moitié opaque (l'alpha du calque entier, vitre comprise ; sinon le
rectangle déborderait : il échoue), et que le verre ne voile pas plus de 2 %
du liquide visible. Mesuré : aucun pixel nu ; voile 0,06 % (bonbonne),
0,36 % (bocal), 0,15 % (colonne) — la vitre seule ne dépasse presque jamais
la moitié d'opacité : ce qui couvre la fenêtre, ce sont les opaques.

**L'anneau se pose sur la colonne.** Il est rendu dans la vue de la colonne,
autour d'un cache de la taille de son tube (sa moitié arrière passe
derrière). `ANNEAUX_MAITRISE` donne, pour chacun des trois sièges, du plus
bas au plus haut, la boîte (carrée en pixels) où poser une case de l'anneau,
en fractions de l'image de la colonne : posée par-dessus le verre, elle
recouvre le siège vide.

**Refaire** — même atelier, même appel unique : `cuves() ;
lance_cuves(SORTIE, 192)` (SORTIE : `masters\images\cuves`, avec `brut\`
et `alpha\` ; la fenêtre bascule sur la scène `ceremonie`). Puis :

```bash
python -I tools/images/blender/ceremonie.py cuves masters/images/cuves masters/images controle.png
python3 tools/images/prepare.py ceremonie-bonbonne-dos ceremonie-bonbonne-verre ceremonie-reserve-dos \
  ceremonie-reserve-verre ceremonie-maitrise-dos ceremonie-maitrise-verre ceremonie-anneau
```

et recopier dans `OBJETS` et `ANNEAUX_MAITRISE` ce que l'assemblage imprime.
La planche de contrôle montre chaque cuve remplie aux deux tiers et la
colonne avec un anneau intact et un brisé posés.

**Mesuré à la livraison** (qualité 82) : dos 20 à 21 Ko ; verres 33 Ko
(bonbonne), 61 Ko (colonne), 113 Ko (bocal) ; luminance 0,15 à 0,24 ; 0 à
5 % de chauds (les bandes de danger). L'anneau : 17 Ko, luminance 0,43,
**33 % de chauds** — son or est voulu : il a sa famille dans `prepare.py`
(« anneau de palier », plafond de chauds 40 %), pour ne pas relever celui
des icônes.

### 36d. Les instruments — `instruments-icones.webp` ✅ LIVRÉ (13/11)

**2048×1280 · transparente · 8 × 5 cases de 256²** (8 × 4 jusqu'au 23/11),
dans l'ordre de `ORDRE_INSTRUMENTS` (`src/game/iconesStation.ts`) : les 31
cases du 13/11 — 24 instruments, puis les 7 contreparties, dans l'ordre du
catalogue d'alors —, puis les cartes venues après, **à la suite** : la
Tuyère (case 32) et le Surpresseur (case 33), bien qu'elles s'insèrent au
milieu du catalogue. Une carte nouvelle ne déplace aucun dessin ; les cases
34 à 40 attendent les prochaines (`INSTRUMENTS_SANS_CASE` garde leur emoji
d'ici là). L'ordre est recopié dans la liste `INSTRUMENTS` de
`ceremonie.py`, et le test d'ordre la compare au TS.

**Chaque instrument est un objet de l'atelier qui dit son effet** (le nom et
la description de `instruments.ts`) : l'échantillon de secours, une
éprouvette pleine dans sa pince ; la gaine isolante, une conduite sous un
matelas cousu ; la buse calibrée, un cône à bague graduée et son jet ;
l'aimant à rosée, un fer à cheval qui attire des gouttes ; la chambre froide,
un cube de glace en cage ; la peau tendue, une membrane où perle une goutte ;
la vanne de secours, un volant à bandes de danger ; le plastron, un bouclier
riveté ; le détendeur, un régulateur à cadran ; les patins de givre, une
lame polie et sa trace ; la lentille de visée, une lunette dont la lentille
luit vers vous ; la gueule ouverte, une bouche d'aspiration à aubes en
spirale ; le filtre à condensat, une cartouche à plis et sa goutte ; le
ballast, un lest à anneau ; la bascule rapide, un interrupteur à levier ; la
chambre étanche, une porte ronde à crabots, sa vapeur au hublot ; le tamis
fin ; les semelles polies ; l'éclateur, une charge et ses éclats ; le croc
du sas ; le sur-régime, un compte-tours collé dans sa zone qui luit ; la
ration de survie, une conserve ; les œillères, deux verres et leurs volets ;
le carnet du Semblable, un carnet relié à l'octogone ; la tuyère, une
cloche de fusée debout, col étroit et divergent évasé, vue d'en dessous :
la lueur du col affleure derrière la lèvre et éclaire la gorge en sarcelle
(la buse calibrée, elle, est un cône couché qui souffle) ; le surpresseur,
un corps de pompe trapu à ailettes, une entrée mince, une sortie large à
grosse bride boulonnée et un voyant serti — ni volant, ni cadran. **Les contreparties
sont du même acier, abîmé** : une gourde percée qui goutte, une plaque prise
dans un gras noir, la gaine fendue d'où sort le givre, la buse encrassée, la
bonbonne percée qui fuit, une antenne encrassée qui vous traque, une
bonbonne de gaz à la vanne cassée.

**Pour l'affichage PETIT** (cartes de tirage, ATH, journal, canvas du module)
: peu de pièces, une silhouette franche, et chaque objet agrandi jusqu'à
remplir sa case (`DEMI_INSTR`). Jugé sur une planche réduite à 24 et 32 px
(la planche de contrôle de l'assemblage, à ces deux tailles depuis le 23/11).
Ce que ce jugement a changé : l'acier encrassé des contreparties (premier
essai à `2e3234`) et le matelas de la gaine sortaient noirs à 24 px —
éclaircis ; l'antenne montrait son dos ; la maille du tamis, trop fine, se
lisait en grisaille. La tuyère (23/11) : inclinée de 24° puis 38°, son col
restait caché derrière la lèvre — une cloche éteinte ; un tapis cyan peint
dedans sortait en disque plat ; à 50°, elle perdait son profil et passait
pour un abat-jour. Retenu : 42°, une cloche moins profonde, et un col assez
lumineux (`col`, 5× le voyant) pour éclairer l'acier lui-même. Même acier, même lumière, mêmes accents (sarcelle et
cyan pour ce qui luit, l'or seulement pour la zone du sur-régime) que la
planche de cérémonie.

**Refaire** — même atelier, même appel unique : `instruments() ;
lance(INSTRUMENTS, SORTIE, 160)` (SORTIE : `masters\images\instruments`,
avec `brut\` et `alpha\` ; la fenêtre bascule sur la scène `ceremonie`).
Puis :

```bash
python -I tools/images/blender/ceremonie.py instruments masters/images/instruments masters/images/instruments-icones.png controle.png
python3 tools/images/prepare.py instruments-icones
```

**Mesuré à la livraison** : luminance 0,29, 1 % de pixels chauds, bord
vide, **167 Ko** (qualité 82) ; au moins 14 px transparents autour de chaque
objet dans sa case de 256.

**Mesuré au passage à 8 × 5 (23/11)** : luminance 0,29, 1 % de chauds, bord
vide, **178 Ko** (181 828 octets, qualité 82) ; 14 px de marge au moins dans
les 33 cases, les cases 34 à 40 vides. Les rendus du 13/11 n'existaient plus
(`masters/` ne voyage pas) : les 33 cases ont été rendues à nouveau, et les
31 anciennes comparées à la planche livrée — alpha identique au pixel près,
couleurs à 1,9/255 en moyenne avant compression, quand la compression q82
seule en coûte 1,75 ; d'un webp livré à l'autre, 1,1/255 en moyenne, 1,9
au pire (le tamis fin, sa maille) — le grain de la compression, pas un dessin qui bouge.

### 36e. Les deux scènes de fin — `fin-capsule.webp`, `fin-fiole-brisee.webp` ✅ LIVRÉ (13/11)

**1600×900 · opaques**, l'écran qui suit la cinématique quand la descente
se termine (`SCENES_FIN`, `src/game/ceremonieObjets.ts`). Atelier :
`tools/images/blender/fins.py`, qui charge `ceremonie.py`. Aucune image
générée : les étoiles (un Voronoï sur le ciel, vu seulement par la caméra),
la planète et son anneau sont procéduraux, le reste est modélisé.

- **La descente bouclée** (`fin-capsule`), en trois plans. Au PREMIER, dans
  le tiers gauche, le héros : la bonbonne de la cérémonie (`cuve_bonbonne`,
  B3 : même objet, même acier), la jauge PLEINE, montée en capsule — un
  berceau de deux cerclages et quatre rails, un sceau octogonal cerclé d'un
  cyan qui luit, quatre tuyères, deux veilleuses ambre ; elle part en haut à
  gauche, sa poussée froide file vers la station, un léger flou de mouvement
  dit qu'elle bouge. Au SECOND, loin, en entier : la station du canon (§26),
  de gauche à droite — le croissant de coque et le module Méduse, trois
  modules octogonaux empilés, le nœud et ses petits modules, l'observatoire
  à dôme, ses radiateurs et son télescope, le mât aux quatre panneaux et sa
  parabole —, cerclée, ses hublots froids et quelques veilleuses ambre
  allumés, inclinée pour montrer ses dessus au soleil. Au FOND : la géante
  gazeuse froide du canon, à bandes, ceinte d'un anneau qui a de la matière
  (sillons, une division) et porte son ombre, la station devant sa nuit.
- **Une seule lumière**, `SOLEIL`, hors champ, en haut à gauche et DERRIÈRE
  la scène : calculé pour un angle de phase d'environ 127° vu de la caméra,
  il dessine le croissant de la planète (un cinquième du disque, ses bandes
  lisibles dans le jour, un limbe doux côté jour seulement) et pose le
  contre-jour sur les arêtes de la capsule et de la station. Un reflet
  froid et faible, de face, lit leurs faces — il est EXCLU de la planète
  (light linking) : il la remplissait en entier.
- **L'échantillon perdu** (`fin-fiole-brisee`). Une fiole couchée sur le
  caillebotis, son bord cassé en dents, un fond de fluide au creux du verre ;
  le col et son bouchon plus loin ; des éclats ; une flaque sombre et
  miroitante dont la lueur sarcelle s'éteint de son cœur vers ses bords. Une
  seule lumière froide d'en haut, un liseré bleu derrière. Pas d'or.

**Le bas du cadre reste sombre** : le relevé de la descente s'y pose. La
mesure (`python -I tools/images/blender/fins.py <images>`) donne la
luminance de l'image et celle du TIERS BAS (30 %), et échoue au-delà de
0,06. Ce qu'elle a changé : la poussée de la capsule, d'abord un trapèze
opaque qui descendait dans cette bande, est devenue une lueur additive,
fondue vers son bout et vers son bord, plus courte, sur une route plus
couchée ; le contre-jour de la fiole, qui se mirait sur le caillebotis
jusqu'au bas du cadre (0,08), a été resserré.

**La reprise de la capsule** (jugement de l'orchestrateur, 13/11 : « ne
porte pas le plus grand moment ») : une première version livrée avait un
soleil de face et un jour de planète calculé à part — un disque noir cerclé
de bleu, une station plate de boîtes grises, une composition éparpillée.
Cinq essais regardés : capsule trop proche et coupée (A) ; planète presque
pleine, le soleil pas assez derrière (B) ; le reflet de face qui remplissait
la planète (C) ; le liseré qui faisait le tour, la face arrière de la
coquille d'atmosphère regardant le soleil (D, retenu une fois corrigé) ; une
traînée de route vers la station, vue de bout, qui faisait une tache ronde
sur elle (E, retirée).

**Rendu** : la capsule à 3200×1800, 384 échantillons, sans débruiteur, comme
l'atelier, et `prepare.py` la réduit ; la fiole à 1600×900, 192
échantillons, débruitée — le verre éclaté sur un caillebotis brillant
demande des milliers d'échantillons sans débruiteur, et une scène dans le
noir n'a pas de grain d'acier à perdre. Les caustiques sont coupées
(elles semaient des étincelles parasites).

**Refaire** — dans Blender, en un seul appel :
`exec(compile(open(DOSSIER + r'\fins.py', …).read(), DOSSIER + r'\fins.py', 'exec'))`
puis `lance_fins(MASTERS, 384)` (MASTERS : `masters\images`). Chaque
scène a sa scène Blender, et la fenêtre y bascule : on revient à la main à
la scène d'origine. Puis :

```bash
python -I tools/images/blender/fins.py masters/images/fin-capsule.png masters/images/fin-fiole-brisee.png
python3 tools/images/prepare.py fin-capsule fin-fiole-brisee
```

**Mesuré à la livraison** : la capsule, luminance 0,056, tiers bas 0,008,
**29 Ko** ; la fiole, 0,039, tiers bas 0,027, **15 Ko** ; aucun pixel chaud.
Le test `LIVREES` vérifie qu'elles sont là, en 1600×900.

## 37. LES SURFACES SOUS LUMIÈRE NEUTRE ET LEUR RELIEF ✅ LIVRÉ (14/11)

> **Les deux matières en sont sorties (15/11).** Sur l'aperçu d'ensemble, le
> concepteur a jugé les hydro « moins jolies » (le motif, le dessus) et leurs
> parois « pas dingues ». Il a choisi, sur une planche côte à côte (en ligne /
> #516 Blender / re-rendu neutre), les images EN LIGNE : `phile.webp` et
> `phobe.webp` sont redevenues celles de `prod`, opaques — un dessus plat, que
> `lumiereRelief` rend à 1 — et le chanfrein des solides les épargne. Les
> rendus Blender restent dans l'historique (e1ba8dc, puis B1). Ne pas les
> relivrer avec un alpha sans son accord : `surfacesRelief.spec.ts` le garde.

Le chantier « volume des parois » (`docs/superpowers/specs/2026-11-14-volume-parois-design.md`,
volet 3) : les surfaces de l'atelier avaient leur lumière PEINTE — le soleil du
haut de la charte, à 50°, donnait à chaque rivet, chaque biseau, chaque tuyau un
côté clair et un côté sombre fixes, et les lampes du jeu ne pouvaient plus les
sculpter. Le mur, la seconde paroi, les deux matières et les huit habillages
sont re-rendus avec **le même dessin, le même acier, le même cadrage**, sous une
lumière neutre, et leur **relief voyage dans la couche alpha** de la même image
(aucune unité de texture n'était libre).

**La lumière neutre** (`chaud_tole.py`, `lumiere_neutre`) : un ciel couvert de
la teinte froide des soleils (0,62), qui n'éclaire que par l'avant (la tôle de
fond cache l'arrière) et que les reflets nets voient noir — vu dans les gouttes
polies de la cire, il les changeait en anneaux pâles ; plus le soleil de face
d'avant (0,13), qui vient de l'axe de la caméra et ne favorise aucun côté : c'est
lui qui allume les crêtes du film d'eau de l'émail (sans lui, l'émail tombait
de 0,18 à 0,075 de luminance, en sarcelle uni). Les autres pièces de l'atelier
gardent `lumiere_camera`.

**Le relief** (`chaud_biome.py`, `rend_relief`) : une seconde passe dans la même
scène et la même caméra, les mêmes copies autour du carreau — le raccord vient
comme celui de la couleur. Chaque matière y émet l'élévation du point vers la
caméra, plus son bump quand il dépasse 0,5 mm (les rides de l'émail, le martelé
de la cire ; le brossé de l'acier, 0,15 mm, restait sous un niveau de l'alpha :
un grésil d'un niveau, et le mur pesait 67 Ko au lieu de 23). `relief.py` la range dans l'alpha : **blanc = le
plus haut** ; la fenêtre va du point le plus haut à **6 mm sous la face
dominante** (la médiane) — plus bas, c'est plat : le fond des joints, noir sous
toute lampe, mangeait l'échelle (un rivet n'avait que 25 niveaux). Une image
opaque (alpha 1 partout) est un dessus plat.

**Le mur est redessiné (17/11).** L'appareil de plaques décalées se lisait en
pavés sur le dessus des parois (on n'en voyait que les joints) et en mur de
briques sur un bloc rond. `wall.webp` est maintenant un **isogrid** — le
treillis de nervures en triangles fraisé dans la peau des modules pressurisés,
un bossage percé à chaque nœud, deux trappes de visite à six pans et neuf
caches vissés par carreau (`surfaces.py`, `mur`). Sept mailles sur huit rangées
pour 230 unités : une maille de 33 unités, soit une rangée de triangles sur une
paroi mince, qui se lit en poutre à treillis. Même acier, même luminance
(0,148), même échelle au shader ; seule la profondeur change (0,0084 avant ; les nervures
dépassent de 12 mm, les trappes de 20). L'alpha, plus fouillé, pèse 104 Ko. La
pastille de la légende est refaite avec lui.

**La seconde paroi suit (17/11).** `wall-a` était la tôle de la chaufferie en
acier froid, à 520 unités : fondue dans l'isogrid, elle y faisait monter des
tôles et des conduites sans rapport (retour du concepteur, sur l'aperçu). Elle
est maintenant **le même treillis, à la même échelle (230) et dans le même
acier** — nervures et nœuds tombent sur ceux du mur, le fondu n'y change rien —
avec d'autres accessoires : deux trappes ailleurs, sept caches, un chemin de
câbles capoté (`surfaces.py`, `isogrid`, `bati_wall_a`). 10,9 % des pixels
diffèrent du mur. Profondeur 0,0205 (0,0290 avant), 106 Ko. **Ne pas lui
redonner une échelle à elle** : deux treillis de pas différents se
superposeraient dans le fondu.

**Pour le shader** : l'élévation vaut `alpha × profondeur` (+ une constante), en
largeurs de carreau — le carreau est rendu à 1024 px pour une largeur. La pente
vraie entre deux texels voisins est donc `Δalpha × profondeur × 1024` ; libre
au shader de l'exagérer, mais d'une surface à l'autre, c'est la profondeur qui
les accorde :

| surface | profondeur (carreau) | luminance avant → après | raccord couleur x / y | raccord relief x / y | poids avant → après |
| --- | --- | --- | --- | --- | --- |
| `wall` | 0,0205 | 0,15 → 0,15 | 0,5 / 0,5 | 0,0 / 0,0 | 8 → 23 → 104 Ko |
| `wall-a` | 0,0205 | 0,15 → 0,15 | 0,5 / 0,5 | 0,0 / 0,0 | 19 → 63 → 106 Ko |
| `phile` | 0,0051 | 0,18 → 0,18 | 0,5 / 1,0 | 0,8 / 1,0 | 49 → 204 Ko |
| `phobe` | 0,0157 | 0,15 → 0,16 | 0,6 / 0,6 | 1,0 / 1,1 | 28 → 238 Ko |
| `paroi-atlas` | par case, ci-dessous | 0,13 → 0,12 (chauds 1 → 2 %) | — | — | 107 → 342 Ko |

Les cases de l'atlas (`skin` 1 à 8), chacune sa fenêtre — les conduites
dépassent de 15 cm, l'aération d'un : caissons 0,0248, conduites 0,1005,
poutrelle 0,0391, blindage 0,0140, aération 0,0153, hublots 0,0410, écrans
0,0340, câbles 0,0361. Raccords mesurés case par case (`habillages.py`) : tous
sous 1,1, sauf les caissons — couleur 2,8 en x (4,2 le 13/11 : le bord tombe
sur le biseau continu d'une caisse), relief 1,5.

Le poids est celui d'un alpha **sans perte** : `prepare.py` encode en
`exact` (libwebp remplaçait la couleur sous un alpha nul, et le fond des
joints est à 0) ; un alpha avec perte (`alpha_quality` 85 à 95) pesait autant
ou plus sur l'émail et la cire, par son tramage (mesuré le 14/11). Les
familles `surface en relief` et `atlas des habillages` de `prepare.py`
exigent l'alpha, ne le comptent pas dans la luminance et mesurent son raccord
comme celui de la couleur ; `src/render/surfacesRelief.spec.ts` lit l'en-tête
de chaque fichier livré.

**Le fond de cuve n'est PAS re-rendu** : il est sous l'eau, derrière tout, et
le shader n'éclaire que le dessus des solides — sa lumière peinte, venue du
haut comme la lumière par défaut du jeu, ne contredit rien
(`surfaces(neutre=False)` le refait tel quel).

**La légende** (`index.html`, `.lg-sw`) montrait ces surfaces en fond CSS, où
l'alpha se lirait en transparence (la cire est presque à 0 sous ses gouttes) :
elle a sa planche opaque, `legende-surfaces.webp` (3 cases de 72 px, 2 Ko).

Refaire : dans Blender, `DOSSIER = r'…/tools/images/blender'`, exécuter
`surfaces.py`, puis `surfaces()` et `lance(['wall', 'wall-a', 'phile',
'phobe'], SORTIE, 384)` ; hors de Blender, `python -I
tools/images/blender/relief.py SORTIE masters/images wall wall-a phile phobe`.
Les habillages : `habillages.py`, `habillages()`, `lance(NOMS, SORTIE, 384)`,
puis `python -I tools/images/blender/habillages.py SORTIE
masters/images/paroi-atlas.png`. Enfin `prepare.py`.

## 38. LES FLANCS DES ÉLÉMENTS À PIÈCES — la tranche de la chaudière et du surchauffeur (17/11)

Relief 2.5D allumé, un mur se dresse : son dessus glisse et sa tranche porte sa
matière (`matiereFlanc`). La chaudière et le surchauffeur rectangulaires sont
composés **par pièces** — leur dessus est une image de l'atlas des chaleurs. Leur
image se soulevait bien, mais rien ne se peignait entre son pied et elle : la
rampe flottait à plat à côté de parois qui avaient leur volume (le concepteur,
17/11 : « quand on voit la perspective il n'y a pas de texture pour cet
élément »).

**Deux bandes, rendues dans Blender** (`tools/images/blender/flancs_pieces.py`),
dans la place restée libre au bas de `chaudiere-atlas.webp` :

| bande | cadre (x, y, l, h) | ce qu'on y voit |
| --- | --- | --- |
| `flanc-chaud` | 16, 1802, 992, 120 | le carter : socle boulonné, persiennes où rougeoient les résistances, un montant entre deux panneaux, une bande de danger un panneau sur deux, corniche rivetée |
| `flanc-surch` | 16, 1926, 992, 120 | la borne : le même socle, et entre deux cerclages le verre où bout la vapeur dorée |

Une bande est **une période** : 992 px pour 580 unités de jeu le long de l'arête
(`FLANC_PIECES.periode`, jumeau de `PERIODE` dans le script), 120 px pour les 140
unités d'un mur haut, le pied en bas. Elle est bordée de 16 px de sa propre
répétition de chaque côté : le filtrage ne sort jamais du motif. Dans l'atelier,
la bande se dessine en unités de jeu, puis chaque objet est mis à l'échelle (la
période dans 1 : le bruit des matières, pris sur un tore de période 1, se
raccorde par construction). L'acier est celui des pièces de l'atlas — sombre,
revenu, rouillé aux bords —, pas le bleu nuit des parois ; la lumière est celle
de la charte, venue du haut (sur une face verticale, c'est elle qui allume les
dessus des reliefs).

**Au shader** (`renderer.ts` : `flancPieces`, `tranchePieces`) : la tranche se
cherche sur la silhouette des PIÈCES (pas sur la boîte), le long du chemin pied →
sommet, en douze pas (à six, le bord en biais des coins tombait en marches). Elle
se peint SOUS l'image du dessus, cache le sol comme le flanc d'un mur, et prend la
lumière d'une tranche de mur ; ce qui luit (les pixels ambre : résistances,
vapeur) brille par soi-même — la vapeur de la borne pâlit avec sa charge. Relief
éteint, rien de tout cela ne se lit.

**L'atlas a été complété depuis l'image livrée** : les sources générées du 26/09
(`chaudiere-*.png`, `surch-*.png`) ne sont plus sur le poste, `chaudiere_atlas.py`
repart alors de `public/assets/chaudiere-atlas.webp` et n'y pose que les flancs.
Les pièces existantes passent donc une seconde fois par la compression : écart
moyen 1,59 / 255, PSNR 38,7 dB (prémultiplié), alpha inchangé — mesuré le 17/11.
Poids 414 → 424 Ko (plafond 450).

**La conduite d'ammoniac (17/11, le soir)** : sa bande `flanc-conduite`
(`tools/images/blender/flanc_conduite.py`) — le tuyau d'acier froid vu de côté,
son dos gagné par le givre (dans la matière même du tuyau : plus la face
regarde le haut, plus elle est blanche) et sa croûte, la barbe de glace et les
stalactites sous le ventre, plus longues entre les selles, le bourrelet de
givre au pied. Ni bride ni joint : sur le dessus, leur pas suit l'épaisseur du
bloc (`CONDUITE.motif`, en fractions de T), la bande une période fixe — ils ne
tomberaient jamais l'un sur l'autre. Trois essais avant celui-ci : des coussins
de coton, puis des aiguilles dont la face à l'ombre se lisait en éclats noirs
(le givre a maintenant un peu de lueur propre), puis un acier sourd à côté du
dessus (d'où le reflet le long du tuyau).

L'atlas de la conduite était plein : il passe de 1024² à **1024 × 2048**,
agrandi vers le bas — les pièces du dessus ne bougent pas, la bande est au
cadre `flanc` (16, 1040, 992, 120). `conduite_atlas.py` repart de l'atlas livré
(les sources ne sont plus sur le poste). Seconde compression des pièces :
écart moyen **2,67 / 255** sur l'opaque, alpha inchangé ; 441 → 439 Ko
(plafond 450). Au shader, `tranchePieces` reçoit l'atlas qui porte la bande
(celui des chaleurs ou celui de la conduite) ; `atlasCadre` rapporte u et v
chacun à son côté — il lisait un carré.

**Pas de nouvelle texture** : la composition lit déjà **16 textures**, le
minimum que WebGL2 garantit ; une 17e passerait sur une carte à 32 unités et
ne se lierait pas sur une machine à 16 (téléphones, Intel intégré, Mac, Chrome
sous Windows). `src/render/unitesTexture.spec.ts` le garde : une image de plus
va dans un atlas existant.

**Reste** : les éléments à forme gardent une tranche calculée — leur DESSUS est
calculé lui aussi (givre, rayures, serpentin, trame, poli) ; une bande Blender
sous un dessus calculé jurerait (choix du concepteur, 17/11). Le rideau : pas
pour l'instant.

Refaire : dans Blender, `DOSSIER = r'…/tools/images/blender'`, exécuter
`flancs_pieces.py`, puis `flancs()` et `lance(NOMS, SORTIE, 384)` ; copier les
deux PNG dans `masters/images/sources/`, lancer `tools/images/chaudiere_atlas.py`
puis `prepare.py chaudiere-atlas`. La conduite : `flanc_conduite.py`, puis
`flanc_conduite()` et `lance(['flanc-conduite'], SORTIE, 384)` ; copier le PNG
dans `masters/images/sources/`, lancer `tools/images/conduite_atlas.py` puis
`prepare.py conduite-atlas`.

## 39. LA PORTE BLINDÉE — la dalle escamotable des portes de l'éditeur ✅ LIVRÉ (22/11)

> **Rendue dans Blender** (`tools/images/blender/porte_blindee.py`) : un
> atlas, `porte-blindee.webp` (1176 × 288, 9 Ko, luminance 0,19, 2 % de pixels
> chauds — les deux liserés rouges), et la trappe de la porte ouverte en cinq
> décalques de sol (`porte-trappe*.webp`, 1 à 3 Ko chacun).

**Avant** : chaque porte posée à l'éditeur (`level.portes`) se dessinait au
trait, en **rouge** — une « barrière d'énergie », aplat translucide barré de
lignes. Le rouge est réservé à l'alerte des cinématiques (charte §3), la
station n'a pas d'hologramme (charte §1) : c'était le seul objet du tableau
qui ne sortait pas de l'atelier. Le concepteur la voulait « comme le protocole
porte de grange » (le verrouillage d'*Avengers: Endgame*), puis, en la voyant :
« on la voit de haut avec la 2,5D, on voit une des faces » et « elle se rentre
dans le sol […] on voit vraiment la porte s'enfoncer dans le sol et ça libère
le passage ».

**La porte est une dalle d'acier escamotable** : close, elle est debout, son
dessus au sommet des murs qu'elle relie ; elle s'ouvre en **s'enfonçant dans
le sol** ; ouverte, il ne reste que son dessus à fleur du sol — la **trappe**,
liserés et veilleuses verts. Ni montant ni cadre de part et d'autre.

**La trappe est un décalque de sol** (`decalsDesPortes`, posé sous le reste du
décor par `decorAffiche`) : des carreaux bout à bout et un sabot à chaque bout,
comme le dessus ; une porte debout prend les pièces tournées (`-v`, et
`-v-haut` pour son sabot du haut : le miroir d'un décalque n'est
qu'horizontal). Le moteur la peint SOUS le fluide — l'eau qui franchit la
porte passe dessus — et sous le dessus des murs en relief. Le premier essai la
peignait dans la toile 2D, par-dessus tout : deux lèvres de chevrons, le
milieu vide pour que le fluide s'y voie — « quand c'est ouvert ce n'est pas
très beau, il manque un asset pour porte ouverte » (le concepteur, 22/11). Elle
est toujours posée : porte close, la dalle debout la recouvre. À l'éditeur
(pas de décor de portes), la toile 2D la peint depuis l'atlas.

Quatre pièces, la longueur à l'horizontale (les rectangles sont un contrat
avec `src/render/porteBlindee.ts`, que `porteBlindee.spec.ts` relit dans le
script) :

| pièce | vue | taille | ce qu'elle montre |
| --- | --- | --- | --- |
| `dessus` | d'en haut | 320 × 160 | la tranche haute de la dalle : deux tôles de chant, deux liserés rouges, l'âme nervurée en travers, l'échine boulonnée — **pas** de chevrons : vu d'en haut, on ne voit que le haut d'une dalle épaisse |
| `bout` | d'en haut | 96 × 160 | le sabot d'extrémité (en miroir à l'autre bout) : le joint de caoutchouc qui frotte le mur, le bloc boulonné, la veilleuse — lentille éteinte, le moteur l'allume |
| `flanc` | élévation | 320 × 280 | la grande face que le relief 2,5D dévoile : la lèvre de tête, **la bande de chevrons** (elle sort du sol la première), deux panneaux, la nervure boulonnée, le joint du pied — 2 px par unité, un mur haut (140 u) |
| `trappe`, `trappe-bout` | d'en haut | 320 × 160, 96 × 160 | **porte ouverte** : le dessus et le sabot de la dalle enfoncée à fleur du sol, liserés et veilleuse allumés en vert |

**Le moteur** (`src/render/porteBlindee.ts`, appelé par `drawMecanismes` et
par l'éditeur) répète le dessus et la face le long de la porte (un carreau de
dessus ≈ deux épaisseurs, étiré pour finir au sabot ; un carreau de face = deux
de dessus, ses joints sous les leurs). La face est **accrochée par le haut** :
à mi-hauteur, on voit la moitié haute de l'image — le reste est dans le sol.

- **Porte d'un coup** (le cas courant) : le solveur la veut pleine ou absente,
  sans transition ; sa **levée** n'est qu'une image, 0,4 s du sol au sommet
  (`DUREE_LEVEE`). Montante, elle arrête le corps dès qu'elle affleure, comme
  une paroi qui sort du sol arrête une flaque.
- **Rideau, éventail** : la part matérialisée (`portePolygone`) est debout,
  le reste encore dans la fente — la porte **se déplie** depuis le sol le long
  de son front. Ce que le solveur oppose au corps reste exactement ce qu'on
  voit, en plan.
- Relief éteint (et à l'éditeur), le pied et le sommet se confondent : une
  porte basse est plus sombre (l'ombre de sa fente), c'est ce qui dit qu'elle
  monte.
- **Le code couleur des lasers** (le concepteur, 22/11 : « que le code couleur
  rappelle les lasers […] joli mais remarquable ») : une porte obéit aux
  faisceaux, elle en porte le rouge — les deux liserés du dessus, et les deux
  veilleuses, qui battent pendant la course et veillent porte close. Porte
  ouverte, les deux liserés restent au ras du sol et les veilleuses
  affleurent au bout de la fente, le tout **en vert**. C'est
  l'exception écrite à la charte (§3 : le rouge réservé à l'alerte, le vert à
  la serre) : sur une porte, ces deux couleurs sont un état de jeu.
- Relief allumé, **les murs cachent la porte, au pixel près** : la porte se
  peint dans la toile 2D, par-dessus le rendu WebGL. Chaque partie est donc
  d'abord peinte sur un calque, puis le **volume projeté** des solides
  voisins en est effacé — leur pied, leur dessus à leur hauteur, les
  quadrilatères que balaie chaque arête, par la même homothétie que le
  shader (`volumeProjete`, `surCalque`). Pour une face, seule la part des
  solides DEVANT son plan compte (`coupeDemiPlan`) — un mur plus bas que la porte n'en cache
  donc que le bas, ce qui dépasse se voit. Les bouts se peignent aussi :
  contre un mur aussi haut, ils disparaissent. Quatre captures du concepteur
  (22/11) y ont mené : la face peinte par-dessus le mur collé à elle ; puis,
  cachée tout entière, D1 n'avait plus de face (« on voit dessous le dessus
  des petites portes ») ; puis des sondes le long de la ligne de visée, qui
  cachaient par marches et en retard sur la caméra (« je la vois par-dessus
  la paroi une seconde puis elle disparaît […] cela me fait penser à une
  rustine ») ; enfin le masque exact.
- **La dalle va d'un mur à l'autre** (`sensPorte`) : ses sabots se posent
  contre les murs qu'elle relie, ses grandes faces regardent le passage. Le
  sens se lit sur les murs qui la bordent, pas sur sa longueur — une petite
  porte presque carrée qui ferme un couloir étroit se couchait en travers,
  et perdait sa face en relief (D1, D2 de la capture du 22/11). À l'éditeur,
  sans sonde des murs, le plus long côté décide.
- Le front d'une porte qui se déplie est un trait blanc froid (`#d6e8f5`).

Tant que l'atlas n'est pas chargé, la porte se dessine au vecteur dans les
mêmes teintes.

**Refaire** — sans fenêtre, avec le module `bpy` (`pip install bpy`, ~3 min sur
4 cœurs) :

```bash
python tools/images/blender/porte_blindee.py --rend SORTIE 384
python -I tools/images/blender/porte_blindee.py SORTIE masters/images/porte-blindee.png
python3 tools/images/prepare.py porte-blindee porte-trappe porte-trappe-v porte-trappe-bout porte-trappe-bout-v porte-trappe-bout-v-haut
```

(l'assemblage écrit aussi les décalques de la trappe dans `masters/images/`)

ou dans Blender : `DOSSIER = r'…/tools/images/blender'`, exécuter
`porte_blindee.py`, puis `porte()` et `lance(NOMS, SORTIE, 384)`.

---

---

## 40. LES DOUZE BIOMES DE LA CARTE — dix modules entiers, vus en coupe, et leurs vignettes 🔎 EN APERÇU (01/12)

> **Rendus dans Blender** (`tools/images/blender/biomes.py`, pièce `module`) :
> une image par biome, `coque2d-module-<biome>.webp`, à 320 px par largeur de
> salle, sa vignette `coque2d-vignette-<biome>.webp` pour la carte de la
> station, et ses repères dans `src/render/coqueModules.json`. **Branchés
> dans la carte le 02/12** (la mini-carte et les baies de la station ; pas la
> vue de jeu autour de la salle — voir « Le branchement »).

La carte range ses modules en trois rangées — en haut la glace, au milieu le
liquide, en bas le gaz. Douze biomes sont prévus : Cryostat, Baie des
échangeurs, Puits froid, Dortoir gelé ; Collecteurs, Station de pompage,
Laboratoire, Infirmerie ; Serre, Chaufferie, Salle des turbines, Tokamak. La
Serre et la Chaufferie avaient leur coque (§35) ; il en manquait dix. Quel biome va à
quel emplacement — et dans quelle rangée tombe la Serre, module tempéré du
jeu — se décide ailleurs (la progression des mécaniques par biome, encore en
relecture le 01/12) : rien ici ne le fige, une image ne connaît que son biome.

**Le premier essai, refusé.** Chaque biome recevait les douze pièces de la
chaufferie (tôle, bords, bouts, baie, colonne, trappe, machinerie), refaites à
sa couleur, que le moteur assemble sur une forme calculée. Montés, les dix
avaient la même coque, les mêmes équipements aux mêmes places : « on voit que
c'est organisé pareil, et bien trop simple, il y a juste 2/3 éléments » (le
concepteur, 01/12). Les pièces ne sont pas livrées ; leurs scènes
(`biomes_haut.py`, `biomes_milieu.py`, `biomes_bas.py`) restent le vocabulaire
du second essai — un ventilateur, une volute, un assemblage de crayons.

**Chaque biome est un module entier, vu en coupe**, comme la serre : composé
à la main d'un seul tenant, avec une silhouette qu'aucun autre n'a, des étages
pleins, et ce qui dépasse dehors. Validé sur trois (Cryostat, Station de
pompage, Tokamak : « Oui, continue ainsi », 01/12), puis les sept autres.

**La Salle des turbines a pris la place du Réacteur** (« mets autre chose à la
place du réacteur », le concepteur, 01/12). Le Réacteur avait été rendu : une
enceinte, sa cuve noyée, une salle des machines. Sa composition n'est pas dans
le dépôt. La Salle des turbines en garde la palette et les deux tours ; la
vapeur lui arrive de la Chaufferie voisine.

| biome (clé) | ce qui le fait reconnaître de loin | image | poids | sa vignette | poids |
| --- | --- | --- | --- | --- | --- |
| Cryostat (`cryostat`) | trois silos qui crèvent le toit, deux bains d'azote pendus sous la quille | 3568 × 1898 | 340 ko | le grand silo et sa jauge | 16 ko |
| Baie des échangeurs (`echangeurs`) | un fuseau pris entre deux peignes d'ailettes, des ventilateurs sur trois rangs | 3584 × 2045 | 283 ko | les ventilateurs entre deux murs d'ailettes | 31 ko |
| Puits froid (`puits`) | des gradins, un chevalement à deux molettes dessus, le puits qui plonge dessous | 3456 × 2454 | 247 ko | le puits, sous la quille | 13 ko |
| Dortoir gelé (`dortoir`) | une capsule aux bouts ronds, trois cents alvéoles, un éventail de radiateurs en queue | 4208 × 1536 | 335 ko | les alvéoles autour du tronc froid | 24 ko |
| Collecteurs (`collecteurs`) | onze tuyaux d'orgue en coupe, chacun à son niveau, trois trémies dessous | 3632 × 2077 | 226 ko | les tuyaux d'orgue et leurs niveaux | 15 ko |
| Station de pompage (`pompage`) | deux sphères sur le dos, inégalement pleines, et un château d'eau | 3770 × 2208 | 250 ko | la grande sphère, pleine | 17 ko |
| Laboratoire (`laboratoire`) | un toit en sheds, une vigie, une sphère d'observation pendue à son bras | 3424 × 2182 | 218 ko | la sphère d'observation et sa goutte | 13 ko |
| Infirmerie (`infirmerie`) | une croix : la nef et son transept, quatre sphères d'oxygène, des croix allumées | 4080 × 2064 | 187 ko | la croix, les lits, les cuves de soin | 22 ko |
| Salle des turbines (`turbines`) | une voûte sur la ligne d'arbre ouverte en coupe, deux tours de refroidissement | 3520 × 2208 | 209 ko | la ligne d'arbre, ouverte | 21 ko |
| Tokamak (`tokamak`) | l'anneau de plasma, qui dépasse la coque en haut et en bas | 3520 × 2048 | 273 ko | l'anneau | 44 ko |

Poids et tailles mesurés à la cuisson du 01/12 : 2,57 Mo les dix modules,
0,22 Mo les dix vignettes. Un module prend de 4 à 6 minutes, scène et rendu
(Cycles au processeur, 4 cœurs, 14 échantillons, débruité) ; un essai à
160 px par salle et 8 échantillons, 1 à 3 minutes.

**L'unité est la largeur de salle**, le rang 0 en x = 0, la voie du milieu en
z = 0 ; la grille de la mini-carte s'y pose telle quelle — un rang tous les
1,35, une voie tous les 0,858 (`render/module2d.ts` : `PAS_RANG`,
`pasVoie(2/3)`), un caisson de 0,765 × 0,56. Deux conséquences pour qui
compose :

- **un caisson cache le milieu de sa case.** Ce qui doit se lire va ENTRE les
  rangs (les axes x = 0,675 + 1,35 k, 0,585 de libre), entre les voies (0,30 de
  libre), autour de la grille et dehors ;
- **la coque doit contenir la grille** (x de −0,38 à 7,13, z de −1,14 à 1,14
  pour six rangs) : la silhouette se gagne par ce qu'on AJOUTE autour, pas par
  ce qu'on rogne.

**Les repères** (`src/render/coqueModules.ts`) : la taille de l'image,
l'échelle, le centre de la salle du rang 0 sur la voie du milieu, les deux
pas. Écrits par la scène (`Module.termine`), recopiés par la cuisson — un
test vérifie que la grille tient dans chaque image et que les pas sont ceux
du moteur (`coqueModules.spec.ts`).

**Les vignettes — la baie de chaque module, sur la carte de la station.**
Demandées le 01/12 (« il me faudrait également des visuels pour les vignettes
des modules sur la station »). Une vignette n'est pas un second rendu : c'est
un morceau de l'image du module, trois sur deux comme la baie, cadré sur LA
pièce qui fait reconnaître le biome — une baie fait une centaine de pixels à
l'écran, il n'y tient qu'une forme. Les cadrages sont dans la cuisson
(`coque2d.py`, `VIGNETTES`), en largeurs de salle : ils survivent à un nouveau
rendu. Chaque vignette sort en 600 × 400, assombrie comme son module, sur fond
transparent ; le repère `vignette` dit d'où elle a été prise dans l'image du
module, pour qu'une plongée par la baie arrive sur ce qu'on y voyait.

**La lumière.** Une coupe n'a pas de soleil dedans : chaque plancher porte ses
réglettes, une émission ET une vraie lampe — l'émission seule, à quatorze
échantillons, ne donnait que du grain. Les scènes sont rendues claires, pour
que le débruiteur ait de quoi lire, puis assombries à la cuisson de 22 %
(`SOMBRE_MODULE = 0,78`), sauf ce qui luit (`sombre_sauf_lueur`). Une eau en
coupe est une matière sombre à gros grain, coiffée d'un trait vif
(`Module.surface`) : en aplat lumineux, elle se lisait comme un écran allumé.

**Les pièges, vécus :**

- ce qui est DERRIÈRE le masque (y > `K.ym`) est rogné au contour ; ce qui doit
  dépasser — une antenne, un drain, une chaloupe — se pose DEVANT ;
- une vitre logée derrière la face de sa caisse ne se voit pas : la fenêtre
  se construit devant la face ;
- le givre n'existe que dans la rangée du haut : une bouteille posée dans un
  laboratoire faisait tomber toute la scène (`KeyError: 'givre'`) ;
- tous les fichiers de l'atelier partagent un seul espace de noms (`biomes.py`
  les exécute l'un après l'autre) : une `eprouvette` neuve a écrasé celle des
  pièces du laboratoire, qui s'appelait avec un argument de plus.

**Le branchement (02/12).** Sept modules de la carte prennent leur image
derrière la mini-carte et leur vignette dans leur baie ; lequel prend
laquelle se lit par l'emplacement, en un seul endroit
(`src/carteNeo/visuels.ts`) : 1A échangeurs, 2A cryostat, 3A puits, 2B
pompage, 3B laboratoire, 2C turbines, 3C tokamak. La Serre (1B) et la
Chaufferie (1C) gardent leur coque montée de pièces ; le dortoir, les
collecteurs et l'infirmerie attendent le tirage des colonnes 2 et 3. L'image
se pose par ses repères (`carteNeo/biomes.ts`, `geometrieBiome`) ; on ne
charge que celles des modules qu'on peut choisir et de celui où l'on est.

**Les images étaient livrées OPAQUES** : le rendu n'avait pas son film
transparent, et un module posé derrière la mini-carte était une dalle noire
qui cachait le ciel. Elles sont découpées de leur noir par la cuisson
(`coque2d.py`, `decoupe_du_noir`) : le dehors par remplissage depuis les
bords, plus les JOURS — ce qu'on voit du ciel à travers un chevalement ou
entre deux ailettes. `python3 tools/images/coque2d.py decoupe` l'a fait sur
les dix images déjà livrées, sans leurs sources et SANS les recompresser (le
morceau de couleur du WebP est gardé à l'octet près, on lui ajoute le seul
morceau d'alpha : +5 à +13 ko par image, 2 567 → 2 653 ko les dix) ; un
nouveau rendu opaque est découpé à sa cuisson. La cuisson note aussi la
boîte du `contenu` de chaque image, sur laquelle la carte cadre le module.
Un test tombe si une image revient sans alpha (`coqueModules.spec.ts`).

**Ce qui reste :**

- **le nombre de rangs** : les dix sont composés pour six rangs, un module en
  compte un nombre variable (`niveaux`). Étirer déforme les machines ; il
  faudra soit rendre chaque module à ses rangs, soit lui en fixer le nombre.
  En attendant, un module plus court se pose au milieu de son image, et un
  module plus long garde la coque du moteur ;
- **le gros plan** : depuis le 02/12 (la nuit) le jeu montre la MÊME image
  autour de la salle jouée (`render/module2dImage.ts`) — l'écart entre la
  mini-carte et la vue de jeu, signalé par le concepteur, est refermé. À
  320 px par largeur de salle l'image tient la mini-carte et le dézoom ; plus
  près, elle s'agrandit et devient douce, là où la coque montée de pièces
  restait nette. Mesuré dans le vrai jeu en 1280 × 720 : autour d'une salle
  haute (1430 × 2490, vue de jeu à 0,27 px par unité) elle est agrandie
  1,4 fois, douce mais lisible ; à 3,6 fois — l'échelle d'une salle large en
  plein écran — la salle couvre presque tout et il ne reste du module que
  deux liserés. Le concepteur l'a trouvée « clairement pas assez nette »
  (02/12, au matin) : le module est donc RENDU UNE SECONDE FOIS, deux fois
  plus fin (`--px 640`), et livré EN TUILES de 512 px
  (`coque2d-fin-<biome>-<colonne>-<ligne>.webp`, repère `fin` dans
  `coqueModules.json`). Le jeu ne charge que celles qui couvrent la fenêtre
  fine qu'il peint autour de la salle (`demandeFinesse` : une dizaine), l'image
  entière reste dessous. Les sept modules en service sont rendus fins
  (02/12) : de 16 à 31 min chacun sur le conteneur (4 cœurs), 80 à 96 tuiles
  et 568 à 957 Ko par module, 5,0 Mo pour les sept. Les repères du rendu fin
  doivent être ceux de l'image entière ×2, aux arrondis des deux journaux
  près (1,5 px fin) : la cuisson s'arrête sinon. Vérifié sur les sept : le
  rendu fin réduit de moitié tombe sur l'image entière sans décalage ;
- **le plasma du Tokamak est rose** : il s'écarte de la chaleur ambrée de la
  rangée du bas et frôle le violet réservé à la méta (charte §3). Gardé par
  le concepteur (02/12) ;

**Refaire** (bpy 5.3, `pip install bpy`) :

```bash
python3 tools/images/blender/biomes.py turbines SORTIE --px 320 --echantillons 14 module
cp SORTIE/turbines-module.png SORTIE/turbines-journal.jsonl masters/images/coque2d/modules/
python3 tools/images/coque2d.py turbines    # l'image, sa vignette, ses repères
# le rendu fin, en tuiles (~30 min) :
python3 tools/images/blender/biomes.py turbines FIN --px 640 --echantillons 14 module
cp FIN/turbines-module.png masters/images/coque2d/modules/turbines-module-fin.png
cp FIN/turbines-journal.jsonl masters/images/coque2d/modules/turbines-journal-fin.jsonl
python3 tools/images/coque2d.py fin turbines
```

Recadrer une vignette ne demande pas de rendu : changer son cadrage dans
`VIGNETTES`, puis recuire le biome.
