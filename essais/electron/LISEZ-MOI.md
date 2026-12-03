# Essai : le jeu web emballé en application (Electron)

Un ESSAI, à part du jeu : aucune ligne de `src/` ni de `api/` n'est touchée,
et rien ici ne part en ligne. Il répond à une question : le jeu web actuel,
installé comme une application Windows / Steam Deck, charge-t-il plus vite
que dans Chrome ? (À comparer avec l'essai Godot, branche
`claude/project-thread-7lmny4`.)

## Ce qui change par rapport à Chrome

Sous Windows, Chrome passe WebGL par ANGLE sur Direct3D 11 ; le compilateur
fxc y met ~5 minutes sur le shader de composition au premier chargement
(diagnostic : PR 667). Une application choisit son moteur ANGLE avant le
démarrage de Chromium : `main.js` impose **OpenGL** par défaut sous Windows
(`--use-angle=gl`). Vulkan et Direct3D restent accessibles par
`--graphisme=vulkan|d3d11` (les `.bat` du zip). Sous Linux, rien n'est
imposé : ANGLE y est déjà sur OpenGL.

## Le jeu et le serveur

L'application ouvre **le site en ligne** (`https://sujet21.vercel.app`,
`--site=…` pour un aperçu) : une livraison en production y arrive seule,
les zips ne sont à refaire que si `essais/electron/` change. Les premiers
zips (30/11) embarquaient le jeu et le servaient par `sujet21://jeu/` :
abandonné le 01/12, une copie embarquée se figeait. Le jeu reconnaît
l'application au pont que pose `preload.js` (`window.sujet21Application`) :
QUITTER LE JEU y paraît, la ligne APPLICATION y disparaît. Sans connexion,
un mot s'affiche et l'on réessaie toutes les 5 s. Le localStorage est celui
de l'application, distinct de Chrome.

## La mesure

`preload.js` affiche en bas à droite le moteur RÉELLEMENT pris (chaîne
`UNMASKED_RENDERER` : si Chromium refuse OpenGL, il retombe sur Direct3D et
ça se voit) et le temps entre le lancement et la classe `fini` posée sur
`#amorce` par la garde d'amorçage (première image du jeu). Une ligne par
lancement dans `mesures-chargement.txt`, à côté de l'exécutable.
`--premiere-fois` efface le cache de shaders avant de démarrer.

## Construire

```bash
essais/electron/construit.sh   # → essais/electron/sortie/*.zip
```

Pas d'outil d'emballage : l'Electron officiel (45.3.3) pour chaque système,
`app/` posé dans `resources/app`, l'exécutable renommé — sans Wine, d'où
l'icône Electron par défaut sous Windows.

Vérifié dans le conteneur (Linux, Xvfb, sans carte graphique, rendu
SwiftShader) : l'application démarre, le jeu arrive à l'écran. Les temps
mesurés là (19 s à 3 min 30 selon les essais) ne disent rien d'une vraie
carte : seul le PC du concepteur tranche.
