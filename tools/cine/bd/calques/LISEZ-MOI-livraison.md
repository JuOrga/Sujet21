# Ouverture en BD : les pistes séparées, pour DaVinci Resolve

Deux dossiers, un par version, rangés de la même façon :

- **bd-origine** : la première BD (papier crème, lettrage manuscrit) ;
- **bd-sf** : la BD au design SF du jeu.

Chaque version dure 2 min 54 (174 s), en 1920 × 1080, 30 images/s.
Tous les fichiers commencent à 00:00 et durent le film entier : posés
les uns sur les autres à zéro, ils redonnent exactement le film.

## Récupérer les fichiers

Le dossier d'une version pèse environ 4,5 Go ; le dossier partagé du projet
refuse les fichiers de plus de 500 Mo, il est donc coupé en morceaux
(`ouverture-bd-sf-pistes.7z.001`, `.002`… et de même pour `bd-origine`).

1. Télécharge **tous** les morceaux d'une version dans un même dossier.
2. Installe **7-Zip** (gratuit, https://www.7-zip.org) si tu ne l'as pas.
3. Clic droit sur le `.7z.001` → 7-Zip → **Extraire vers…** →
   `C:\Sujet21-ouverture\`. 7-Zip enchaîne les autres morceaux tout seul.

## Ce qu'il y a dans un dossier

| Fichier | Piste | Contenu |
| --- | --- | --- |
| `pistes/1-fond.mov` | V1 (en bas) | le fond : la grille et le vide (SF), le papier (origine). Opaque. |
| `pistes/2-images.mov` | V2 | les images dans les cases, avec leurs zooms et la caméra |
| `pistes/3-cadres.mov` | V3 | les cadres des cases, étiquettes CAM, bandeau d'archive (SF) ; le trait d'encre (origine) |
| `pistes/4-effets.mov` | V4 | flash blanc, éclairs des coupes, balayages, volets, stores, diaphragme, page tournée, déchirure, goutte du prologue |
| `pistes/5-textes.mov` | V5 (en haut) | les cartouches et bulles, les mots qui paraissent un à un |
| `son/musique-a-harmonic-minor.wav` | A1 | la chanson |
| `son/bruitages-cales.wav` | (plan B) | les 4 bruitages déjà placés, sur toute la durée |
| `son/bruitages/*.wav` | A2 | chaque bruitage seul (la timeline les place) |
| `sous-titres.srt` | sous-titres | les répliques en texte, modifiables dans Resolve |
| `images-sources/` | — | les planches telles qu'utilisées (`encrees/`) et d'origine (`originales/`), en PNG |
| `montage-resolve.fcpxml` | — | la timeline toute montée |
| `montage-resolve.otio` | — | la même, au format OpenTimelineIO (Resolve 18.5 et plus) |

Les `.mov` sont en **ProRes 4444 avec transparence** (le fond en ProRes 422 HQ) :
Resolve et Premiere les lisent ; CapCut aussi en principe, mais je n'ai pas pu vérifier
qu'il garde la transparence (si non, passe par Resolve, gratuit).

## Importer dans Resolve (la timeline montée)

1. Après l'extraction, tu dois avoir
   `C:\Sujet21-ouverture\bd-sf\pistes\1-fond.mov` (et `…\bd-origine\…`).
   À cet endroit, Resolve trouve les fichiers tout seul.
2. Crée un projet, puis **Fichier → Importer → Timeline…** (*Import Timeline*)
   et choisis `montage-resolve.fcpxml`. Laisse cochée l'option qui importe
   les médias dans la médiathèque.
3. La timeline arrive avec 5 pistes vidéo, 2 pistes audio et des marqueurs
   aux changements de page (PROLOGUE, I · LA NUIT OÙ IL A FAIT JOUR…).
   Les pistes 1 à 4 sont coupées à chaque page, la piste 5 à chaque
   réplique : tu peux déplacer, raccourcir ou supprimer un plan sans toucher
   aux autres.
4. Si tu as mis le dossier ailleurs, les plans arrivent en rouge (hors
   ligne) : sélectionne-les dans la médiathèque, clic droit → **Relink
   Selected Clips** (Relier les clips) et montre-lui le dossier `pistes`.

Si l'import XML pose problème, essaie `montage-resolve.otio` par le même menu.

## Plan B : sans la timeline (Resolve, Premiere, CapCut)

Crée une timeline 1920 × 1080 à 30 images/s et pose à **00:00** :
`1-fond` sur V1, `2-images` sur V2, `3-cadres` sur V3, `4-effets` sur V4,
`5-textes` sur V5, la musique sur A1, `bruitages-cales.wav` sur A2. C'est tout.

## Réécrire les textes toi-même

**Fichier → Importer → Sous-titres** et choisis `sous-titres.srt` : les
répliques arrivent sur une piste de sous-titres que tu peux réécrire et
styler. Coupe alors la piste V5 (l'œil de la piste) pour ne pas avoir les
deux.

## Bon à savoir

- Les transitions entre pages sont **dans chaque piste** : chaque calque
  passe à la page suivante avec le même masque (goutte, blocs, volets…), et
  ce qui recouvre l'écran pendant la transition (volets, stores, lames) est
  sur la piste 4. Si tu remplaces une image, la transition suit.
- Le flash blanc (vers 24 s) s'ajoutait à l'image dans le film ; seul sur sa
  piste, il est posé en blanc normal. La différence se voit à peine.
- Si un bord de calque paraît sombre ou trop clair : clic droit sur le plan →
  *Clip Attributes* → *Alpha Mode* → **Straight** (la transparence n'est
  pas prémultipliée).
- Bruitages placés au volume du jeu (−3 dB), musique à 0 dB.
