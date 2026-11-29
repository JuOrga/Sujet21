# Les paliers de compréhension (lore M3)

> 29/11/2026. Le mécanisme de la [bible du lore](lore.md) §10 : le volume
> comprend le monde des scientifiques un peu plus à chaque palier de
> mémoire. Code : `src/game/paliers.ts`.

## Les trois paliers

| Palier | Ce que le volume en saisit | Mémoire acquise |
| --- | --- | --- |
| **1** | incompréhensible | moins de 300 |
| **2** | quelques mots, quelques gestes | de 300 à 1299 |
| **3** | presque tout | 1300 et plus |

Les seuils sont **communs à tout le jeu** et vivent dans **un seul
endroit** : `SEUILS_PALIERS` dans `src/game/paliers.ts`. Les valeurs ont
été **choisies par JuC137 le 29/11/2026**, avec une baisse des gains (PR
« Mémoire : réduire les gains… ») : la première proposition (150 / 1200)
tombait dès la première run. Elles restent **estimées, pas mesurées en
partie**, d'après les formules de gain (`recolte.memoireDuSas` : 5 par sas,
+2 la première fois, +1 par record, rien de plus pour une salle générée,
×1 à ×3 selon le confinement ; +10 à l'expédition bouclée ; trophées et
fiches à 5) sur une route d'une trentaine de salles :

- un premier échec grave de l'ordre de 80 ;
- la première expédition bouclée, de l'ordre de 350 ;
- les suivantes, de l'ordre de 200.

D'où « quelques mots » après deux ou trois runs, vers la première fin, et
« presque tout » vers la deuxième ou la troisième fin. À reprendre quand le
gain par run sera mesuré en partie (bible §13, q. 4).

**La mémoire ACQUISE, pas le solde.** Le palier lit un cumul
(`Records.memoireAcquise`) qui ne baisse pas quand on dépense : acheter
une réparation ne rend pas l'écriteau illisible. Ce qu'on a compris reste
compris.

## La forme d'un texte à paliers

Commune à **tous** les chantiers d'écriture : une **chaîne ordinaire**,
pour qu'un champ de l'éditeur, un JSON publié ou une constante du code la
portent sans changer de format.

**Mode abrégé.** On écrit le texte complet (palier 3) et on met **entre
crochets** les mots déjà lisibles au palier 2 :

```
Niveau [constant] après chaque [fuite].
```

- palier 1 : tout brouillé (`▖░▒▚▗▜ ▀▚▜▄▞▀▞▐ ▄▞▀▘▚ ▀▒▜▘░░ ░▙▐▐▒.`) ;
- palier 2 : seuls les crochets (`▖░▒▚▗▜ constant ▄▞▀▘▚ ▀▒▜▘░░ fuite.`) ;
- palier 3 : tout, crochets retirés.

**Mode explicite.** Quand le palier 2 n'est pas un extrait du 3 (une
scène, un geste, une mauvaise lecture), des lignes qui commencent par
`§1`, `§2`, `§3` donnent chaque palier :

```
§1 Une forme passe derrière le verre.
§2 Un humain. Il regarde la cuve, il trace des signes.
§3 Une technicienne relève le niveau de la cuve.
```

Un bloc qui porte des crochets n'en montre que les crochets, le reste
brouillé — c'est ainsi qu'un palier peut **mal lire** :

```
§2 [CUVE] DE RÉCUPÉRATION|[SUJET 21] — CONTENANCE FIXE
§3 CUVE DE RÉCUPÉRATION|SUJET 2.1 — CONTENANCE FIXE
```

Un palier absent se déduit du `§3` comme en mode abrégé.

**Les règles.**

- Un texte **sans crochets ni §** est **identique à tous les paliers** :
  les pancartes de règle (« HYDROPHOBE|ELLE REPOUSSE ») ne se brouillent
  jamais.
- `\[` et `\]` écrivent un crochet littéral.
- Le brouillage est **déterministe** (le même texte, les mêmes glyphes :
  aucun scintillement) ; il garde espaces, ponctuation, sauts de ligne, le
  `|` des plaques et la longueur des mots.
- La limite d'écriture de la bible tient à tous les paliers : un
  scientifique peut supposer, jamais conclure que le liquide pense.

## Où ça passe aujourd'hui

- **Les pancartes** de tous les tableaux (`level.labels`), hub compris.
  Un texte à paliers y a droit à 600 signes (120 sinon).
- **La vitre** : une pancarte à `scene: 'vitre'` devient un hublot où
  passe une silhouette (floue au palier 1, nette au 3) ; son texte est la
  légende, ce que le volume comprend de la scène.
- **L'annonce** : le passage d'un palier se dit une fois, au hub.

Pour un autre texte (journal d'un tableau, réplique, écran) :
`textePalier(texte, palierCourant())` au moment de l'afficher.

## Aperçu

- `?palier=1`, `?palier=2`, `?palier=3` force le palier ;
- `window.__palier(2)` relit les pancartes au palier 2 sans recharger
  (`__palier(null)` rend celui de la mémoire).

## Ce qui attend le concepteur

- **La voix des textes** : les quatre éléments du hub sont provisoires
  (`hubRotonde.ts`, clés `hub.palier-*`).
- **La silhouette de la vitre** : dessinée en CSS, à remplacer par une
  image ou une animation.
- **La révélation « Sujet 2.1 »** : posée en proposition sur la plaque de
  la cuve au palier 3 (bible §13, q. 2) — à confirmer ou déplacer.
- **Les seuils** : à régler une fois le gain par run mesuré.
