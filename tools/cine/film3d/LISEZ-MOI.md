# Le film d'ouverture, en 3D

`public/assets/cine/ouverture.mp4` est rendu ici, image par image, par des
scènes 3D écrites en GLSL. Le montage et les partis pris sont dans
[docs/ouverture.md](../../../docs/ouverture.md) §6 ; ce fichier dit comment le
refaire.

## Ce qu'il y a

| Fichier | Rôle |
| --- | --- |
| `film.py` | le montage : quel plan, quand, et comment il passe au suivant ; le rendu par morceaux de 2 s ; l'assemblage |
| `moteur.py` | le rendu d'une image : sous-images, flou de bougé, halo, courbe, grain |
| `commun.glsl` | ce que tous les plans partagent |
| `plans/*.glsl` | un plan par fichier (`vec3 plan(vec2 u, float t)`, `t` = l'instant de la chanson), et ce que plusieurs se partagent (`terre`, `ciel`, `ville`, `homme`, `etoile`, `labo`) |
| `essai.py` | quelques images d'un plan, en petit, sur une planche contact |
| `compteur.mjs`, `compteur.py` | les faces du compte à rebours, peintes par la vraie fonction du hub |
| `textures.py` | la Terre, depuis les images de la NASA |
| `secours.py` | les deux planches fixes tirées du film |

## Refaire

```bash
pip install moderngl numpy pillow          # et ffmpeg ; Mesa (EGL) suffit, sans carte graphique
python textures.py …                       # une fois (voir son en-tête)
node compteur.mjs /tmp/film3d/compteur     # une fois

python essai.py /tmp/e.jpg 43 45 --plan 06-ville       # regarder avant de rendre
python film.py rend /tmp/brouillon --l 640 --n 1       # tout le film en petit : 8 min
python film.py rend /tmp/film                          # la pleine qualité : 4 h 40 le 23/12, sur 4 cœurs, deux plans refaits compris
python film.py assemble /tmp/film ../../../public/assets/cine/ouverture.mp4
```

Chaque image est la moyenne de 6 sous-images (12 pour les plans où une lumière
vive file vite : la Terre de nuit, l'observatoire, le bouclier). C'est ce qui
lisse les bords et le flou de bougé. La moyenne se fait sur une lumière
comprimée, sans quoi un seul point très clair suffit à créneler un bord.

Le rendu reprend où il s'est arrêté : pour retoucher un plan, effacer ses
morceaux (`mNNN.mp4`, 2 s chacun, numérotés depuis 0) et relancer.

**Les bornes viennent de `CINEMATIQUE_ESSAI`.** Une durée changée là-bas se
reporte dans `film.py` (`PLANS`, `BORNES`) ; un test garde les bornes
d'aujourd'hui pour que l'oubli se voie.
