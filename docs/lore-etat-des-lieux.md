# Le jeu actuel face au lore — état des lieux

> **28/11/2026**, mis à jour le même soir avec les réponses du concepteur. Ce que le jeu raconte et fait aujourd'hui, confronté à la
> [bible du lore](lore.md) (v4). Pour chaque écart : ce qui coince, où ça
> vit, et l'effort, classé **simple / moyen / lourd** pour choisir l'ordre
> des chantiers. Rien n'est modifié dans le jeu par ce document.
>
> Les **mutateurs d'endgame** et les **reflets à l'arrêt** sont reportés
> par le concepteur : ils ne sont pas chiffrés ici.

**La règle de préséance.** Ce qui a été fixé le 28/11 fait foi : partout
où un texte du jeu contredit la bible, **le texte cède**. Les verdicts
ci-dessous le disent texte par texte ; ils ne demandent plus l'avis du
concepteur à chaque conflit.

**Les trois classes d'effort**

- **Simple** — du texte ou des données : l'atelier RÉCIT & FINS, la table
  de montage, l'éditeur de tableaux, ou une chaîne dans le code. Aucune
  règle de jeu ne change.
- **Moyen** — un élément nouveau mais circonscrit : un décor, un écran,
  un filtre de texte, des images à produire. Un ou deux modules touchés.
- **Lourd** — un système : la sauvegarde, la carte, la fin de run, la
  pioche des salles. Plusieurs modules, une migration des registres des
  joueurs, des tests à écrire.

---

## 1. Ce qui a été inventorié

| Source | Où | Ce qui a été lu |
| --- | --- | --- |
| **Le journal PUBLIÉ** (« récits & fins ») | `/api/journal`, publié par BOIZ le 29/09/2026 | **14 fragments** du récit, **1 fin**, seuils révélation 10 / dénouement 1. C'est **celui que les joueurs jouent** : il prime sur le livré. |
| Le journal livré | `src/game/journal.ts` (`JOURNAL_LIVRE`) | 10 fragments, 1 fin — le filet hors-ligne. Les 10 sont repris tels quels dans le publié. |
| Les cinématiques livrées | `src/game/cinematique.ts` | ESSAI (l'ouverture), DEPART, REVELATION, MIROIR |
| Les cinématiques publiées | sauvegarde du 28/11 (`cinematiques.json`) | ESSAI-3, SONDE-CI (une sonde technique) |
| Le scénario livré | `src/game/scenario.ts` (`SCENARIO_LIVRE`) | ouverture au premier lancement, révélation au retour au hub, départ au premier lancement de run |
| Les journaux des tableaux | sauvegarde du 28/11 (`levels.json`, 88 tableaux) | le champ `journal` de chaque salle |
| Les textes du hub, des marchands, des fins de run | `src/main.ts`, `hub.ts`, `economat.ts`, `marchand.ts`, `finDescente.ts`, `reparations.ts` | ce que le joueur lit à l'écran |
| La documentation | `docs/` | ce qui sert de référence aux prochains chantiers |

**À savoir :** le journal publié **n'est pas dans les sauvegardes** du dépôt
(`ops/sauvegarde.mjs` ne couvre pas `/api/journal`). Il a été lu en ligne
pour ce document. Le réécrire dans l'atelier écrase la seule copie.
L'**exporter avant** de le retoucher est la première précaution.

## 2. Ce qui est déjà compatible — à garder

- **La fuite et le pompage** : le vaisseau qui « voit une fuite et fait son
  travail » (document fonctionnel §2, §6), la Pompe de reprise
  ([`boss-pompe.md`](boss-pompe.md), « ton eau est là-bas, va la
  reprendre »), la station qui « le voit comme une fuite »
  ([`sujet-vivant.md`](sujet-vivant.md) IV3). Le lore dit exactement cela.
- **La station en panne** : les avaries du hub (`reparations.ts`, « l'accident
  du télescope »), le refroidissement, le confinement. Le mode survie les
  justifie ; seule l'étiquette « accident du télescope » gagne à devenir
  « l'amarrage manqué » (voir S5).
- **Le volume conçu comme miroir** : les fragments « Le cahier des charges »
  et « Les calibrations » (les records sont des mesures de planéité) collent
  au lore sans retouche.
- **Les deux monnaies** : le condensat (de run) et la mémoire (durable)
  existent déjà, avec le vocabulaire du lore.
- **La carte** : cinq colonnes (hub · transformateurs · coursives ·
  profondeurs · antichambre/observatoire), et l'**Observatoire** est déjà le
  module objectif (`carteStation.json`, module `OBS`).
- **Une piste déjà écrite** : [`routes.md`](routes.md) §5.4 proposait une
  auréole sur le plan là où la run d'avant s'est dispersée. C'est le germe
  du condensat de la dernière mort (L4).

## 3. Les « récits & fins » — texte par texte

Le journal **publié** (celui que l'on joue), dans son ordre. Verdict :
**garder**, **retoucher** (l'idée tient, la lettre contredit), **réécrire**
(l'idée contredit), **question** (le concepteur tranche).

| # | Fragment | Verdict | Pourquoi |
| --- | --- | --- | --- |
| 1 | **0 l'éveil** *(publié seulement)* | retoucher | La voix du volume, à la première personne : c'est le point de vue du lore. Mais « les créateurs ont quitté les lieux » laisse croire qu'ils sont partis, alors qu'ils pompent et remettent en cuve à chaque fuite. Orthographe à reprendre. |
| 2 | **cuve d'isolement** *(publié seulement)* | garder | « Mon berceau, ma prison, mon spawn », l'impression d'être observé : juste. Le concepteur précise : **plutôt sans les reflets** (l'idée des reflets est reportée, le fragment ne doit pas s'y appuyer). Orthographe à reprendre. |
| 3 | **module méduse** *(publié seulement)* | garder | Compatible. Orthographe à reprendre. |
| 4 | **La livraison** | retoucher | La rupture au quai est la bonne idée : c'est **le problème d'amarrage**. Mais « le télescope orbital attendait sa pièce » en fait un télescope déjà en orbite ; dans le lore c'est **le module de repérage qui doit s'amarrer à la station**. |
| 5 | **sas de sortie** *(publié seulement)* | garder | Compatible. Orthographe à reprendre. |
| 6 | **Le cahier des charges** | garder | Le produit est un miroir : c'est le lore. |
| 7 | **Note de service — Dr N. Véga** | réécrire | Véga est supprimé depuis la v3 de `scenario.md`. Le fond peut rester : un scientifique a le droit de **supposer** (le lore l'autorise), pas de conclure. « Il LIT, je crois » frôle la limite : à réécrire en étonnement (une constance, un comportement inexpliqué), sans signature Véga. |
| 8 | **Les calibrations** | garder | Les records comme mesures de planéité : compatible. |
| 9 | **Les endormis** | réécrire | Fait des capsules les sujets 12 à 20, vivants, en sommeil. Or le joueur est le **Sujet 2.1** (révélé vers la fin), pas le 21 : une suite « 12 à 20 » ne tient plus. À réécrire quand les autres sujets seront définis ; d'ici là, ne rien affirmer sur leurs numéros. |
| 10 | **Le Semblable** | réécrire | Le marchand du comptoir y est **le Sujet 12**, que « personne n'a osé rendormir » (les scientifiques le savent éveillé). Le lore : le marchand de mémoire est **l'Aîné, Sujet 1, une part ancienne du volume**, et les scientifiques ne concluent jamais qu'il est conscient. (L'Aîné peut être une part du volume ou un autre : l'ambiguïté est voulue.) |
| 11 | **Pourquoi l'alerte** | retoucher | Tranché : **des alertes avant l'accident, c'est normal** (des signes avant-coureurs), mais **pas de complot**. Garder l'alerte qui précède la rupture ; retirer « scellé contre ce qui doit partir » et « quelqu'un a fermé cette porte en sachant ce qu'il faisait ». La porte du secteur 4, comme le hub, va être refaite. |
| 12 | **Là-haut** | réécrire | « Le télescope orbite depuis quatre ans » et « chaque jour de retard se compte en carrières brisées » : l'enjeu est une carrière, pas la Terre. Le lore : le télescope doit donner **l'instant du tir du bouclier** avant le passage du front. |
| 13 | **Ceux d'avant** | réécrire | Deux « produits conformes » partis avant, jamais revenus : contredit le lore, où **c'est le joueur qui remplit les trois miroirs**. Le texte cède (règle de préséance). Peut renaître plus tard avec les autres sujets. |
| 14 | **Le choix** | réécrire | Un seul choix binaire, « devenir l'œil du télescope — ou rester ce que vous êtes devenu », et une route par le secteur 4 et un convoyeur. Le lore : **deux fins**, le devoir (le miroir) ou la liberté (**construire sa capsule**, pas « rester »), dans **l'Observatoire**. |
| — | **Fin : Le miroir** | réécrire | Une seule fin, révélée « dans l'ordre » à chaque expédition bouclée. Le lore a **deux fins choisies**, trois fois chacune : la première fin devoir fait comprendre au volume qu'il est un miroir, la première fin liberté qu'il peut s'échapper ; les deuxièmes restent à écrire ; les troisièmes sont les fins finales. Le texte se réécrit en simple ; le **mécanisme** des fins est lourd (L2). |
| — | **Les seuils** (révélation 10, dénouement 1) | réécrire | Tranché : les fragments se livrent **en majorité aux expéditions réussies, mais aussi dans d'autres conditions**. Avec 3 à 5 runs finies par partie, **dix expéditions ne seront jamais atteintes** : le seuil de révélation est à revoir, et le journal doit pouvoir livrer un fragment sur d'autres conditions que l'expédition bouclée (petit ajout de code, voir S7). |

### Les cinématiques

| Cinématique | Verdict | Ce qui coince |
| --- | --- | --- |
| **ESSAI** (l'ouverture, livrée) | retoucher | L'approche s'ouvre sur **une planète à anneau** (`approche-1.webp`) : la station est en orbite de la **Terre**. Aucune planche ne montre la **prémisse** (supernova, second soleil, bouclier, compte à rebours) ; l'ouverture est **le seul endroit** où le second soleil apparaît. « Personne ne reviendra chercher l'expérience ratée » contredit le **pompage**. « Vingt tentatives. Vingt échecs. Puis vous. » fait du joueur le 21ᵉ : c'est la lecture que la fin du jeu doit **renverser** (le joueur est le **Sujet 2.1**) ; la réplique peut rester comme fausse piste, ou céder. « Ils ne vous regardent pas. Ils vous relèvent. » et « Rien ne se perd » : justes, à garder. |
| **DEPART** (livrée) | retoucher | Reprend les quatre dernières répliques d'ESSAI : même retouche sur « personne ne reviendra chercher ». |
| **REVELATION** (livrée) | retirer | Le sceau du secteur 4 qui tombe, « quelqu'un avait scellé cette porte » : le complot n'existe pas, la porte et le hub vont être refaits, et la fin part à l'Observatoire (L1). |
| **MIROIR** (livrée) | réécrire | La fin unique, jouée dans l'alcôve du hub. À remplacer par les scènes des deux fins (et des deux fins finales). |
| **ESSAI-3** (publiée) | retirer | Tranché : un essai de travail (« WTF !? »), à retirer des cinématiques publiées. |

## 4. Les autres textes qui contredisent

| Où | Ce qui est écrit | Ce qui coince |
| --- | --- | --- |
| **Les journaux des tableaux** (88 salles publiées) | **43 entrées signées « Dr N. Véga »** ; certaines disent « ce n'est plus un échantillon, c'est un équipier », « comme s'il relisait nos plans », « je ne sais plus lequel de nous deux conçoit les essais », « ce n'est plus une fuite, c'est une démonstration » (21-D, 21-I, 21-M, 21AA-522…). **40 entrées** sont encore le texte par défaut « Entrée de journal du protocole… ». | Véga est supprimé. Les **suppositions** restent permises (« une constance… inhabituelle », « Rien ne se perd. Ça m'inquiète. »), mais celles qui **concluent** à un être pensant (« un équipier », « lequel de nous deux conçoit les essais ») passent la limite. Le champ ne semble plus affiché en jeu (seuls l'éditeur et l'écran TEXTES le lisent), mais il ressortira dès qu'un écran le montrera. |
| **La fin de run** (`finDescente.ts`) | « ÉCHANTILLON PERDU », « DÉFAIT PAR LA DISPERSION », « EMPORTÉ PAR LE VIDE », « RETOUR AU LABO » | Se lit comme un game over. Le lore : une **fuite**, le liquide **pompé**, le retour **à la cuve**. |
| **Le numéro d'essai** (`main.ts`, `records.essaiNumber`) | « ÉCHANTILLON Nº X », qui compte les dispersions + 1 | Le lore : **« Fuite n° X »**, qui compte les runs. Le compteur actuel ne compte que les dispersions. |
| **L'échantillon de secours** (les vies de la run) | « ÉCHANTILLON DE SECOURS — REPRISE À LA PREMIÈRE GOUTTE » | Tranché pour le condensat : une reprise **n'est pas une mort** et ne crée pas de dépôt. Reste le nom : un *autre* échantillon qui prend le relais ressemble à un clone, alors que le lore dit « même soi ». |
| **L'Économat** (`economat.ts`, `main.ts`) | « le Semblable, le Sujet 12 », « le Charon de l'espace », « le sac était vide. Le Semblable vous fixe. », la fiche « LE SEMBLABLE — le comptoir du Sujet 12 » | Le lore : **un automate** qui ne sait pas à qui il a affaire. La masse du Sujet 12 derrière la grille est aussi **dessinée** (voir M4). |
| **Le marchand du hub** (`marchand.ts`, la régie) | « le Semblable du comptoir » | Le lore : **l'Aîné, alias Sujet 1**. |
| **Le hub** | l'aile des endormis (six fioles, une avarie `aile-endormis`), « l'accident du télescope » | L'aile des endormis est **un simple décor** pour l'instant (tranché) ; elle attendra les autres sujets et la refonte du hub. « L'accident du télescope » se garde ou devient « l'amarrage manqué ». |
| **La fin dans le hub** (`main.ts`, l'alcôve du secteur 4, `passerelle-4`) | entrer dans l'alcôve joue MIROIR ; avant, « ENCORE N FINS À ATTEINDRE » | Le lore place le choix **dans l'Observatoire**, dernier niveau de la run. |
| **La purge** (`main.ts`, `purgeCondensat`) | la fin de run confisque tout le condensat | Le lore : **2/3 du condensat en poche au moment de la mort** (ou de l'abandon) se récupèrent dans la salle de la dernière mort. |

### Dans la documentation

| Document | Ce qui coince |
| --- | --- |
| [`scenario.md`](scenario.md) | Son canon (Méduse, chercheur qui crée la vie par accident, semblables sans conscience dans les fioles, douche à mutations, révélation au 10ᵉ fragment) est remplacé par la bible. **Bannière posée dans cette PR**, renvoi vers `lore.md` ; ses sections sur les outils restent valables. |
| [`doc-fonctionnel.md`](doc-fonctionnel.md) §1, §9.3, §10 | « en train de s'échapper » (§1) ; le flacon d'origine à trois naissances (§9.3) ; « le laboratoire recommence l'expérience avec le suivant […] vous êtes la n-ième tentative » (§10), qui contredit « même soi, pas un clone ». |
| [`routes.md`](routes.md) §5.4 | « le Sujet 20 (la run d'avant) » : même contradiction. L'idée de l'auréole, elle, sert le condensat de la mort. |
| [`charte-visuelle.md`](charte-visuelle.md) §1 | « Un laboratoire orbital de 1970 » : **abandonné** par le concepteur. Le §1 et le préambule des prompts (§5) sont à réécrire sans les années 70 (S8). |
| [`ciel.md`](ciel.md) | La Terre vue de l'ISS : compatible. Il manque **la nébuleuse** et les **étapes** du ciel (la Terre évolue aussi). Le second soleil, lui, n'appartient qu'à l'ouverture. |

---

## 5. Les chantiers, classés par effort

### SIMPLE — du texte et des données

| # | Chantier | Où | Remarques |
| --- | --- | --- | --- |
| **S1** | **Réécrire le journal** : retirer la note de Véga, réécrire « Le Semblable » (l'Aîné), « Là-haut » (le bouclier, le tir), « Le choix » (devoir / liberté), retoucher « La livraison » (l'amarrage) et « 0 l'éveil », corriger l'orthographe des fragments 1, 2, 3, 5 ; réécrire la fin « Le miroir » et ajouter les entrées de la capsule. | atelier **RÉCIT & FINS** — aucun code | **Exporter le publié d'abord** (§1). Règle du journal : un id ne se réattribue jamais ; on change le texte, pas l'id. Les fragments 9, 11, 13 attendent leurs réponses. |
| **S2** | **Réécrire les répliques des cinématiques** : « personne ne reviendra chercher » → le pompage ; retirer REVELATION si le secteur 4 part. | **table de montage** — les publiées priment sur les livrées | Le texte seulement ; les nouvelles images sont M5. |
| **S3** | **Purger les journaux des tableaux** : remplacer les 43 notes de Véga par la voix des scientifiques (qui ne voient qu'un fluide), et remplir les 40 textes par défaut. | **éditeur de tableaux** (bibliothèque partagée) | Simple par texte, mais **83 textes** : c'est le plus long des simples. Peut attendre qu'un écran les affiche à nouveau. |
| **S4** | **Les fins de run disent « fuite »** : « ÉCHANTILLON PERDU » → « FUITE Nº X », « RETOUR AU LABO » → « RETOUR À LA CUVE », et le numéro d'essai du hub devient « FUITE Nº X ». | `finDescente.ts`, `main.ts` | Des chaînes, plus un choix : garder le compteur des dispersions, ou compter **toutes** les runs (une ligne de `records.ts` et sa migration). |
| **S5** | **Les marchands changent de nom** : l'Économat devient l'automate, le comptoir du hub devient l'Aîné (Sujet 1) ; « l'accident du télescope » peut devenir « l'amarrage manqué ». | `main.ts`, `economat.ts`, `marchand.ts`, régie des avaries | Les textes seulement ; le dessin de l'occupant est M4. Le journal des livraisons (`src/bench/livraisons.ts`) est un historique : il ne se réécrit pas. |
| **S6** | **Les bannières de documentation** : `doc-fonctionnel.md` §1, §9.3, §10 et `routes.md` §5.4 renvoient à la bible. | `docs/` | `scenario.md` est fait dans cette PR. |
| **S7** | **Le journal livre aussi sur d'autres conditions** que l'expédition réussie, et le seuil de révélation est revu (dix expéditions ne seront jamais atteintes en 3 à 5 runs finies). | `journal.ts`, l'atelier RÉCIT & FINS, la fin d'expédition dans `main.ts` | Simple tant qu'on réutilise les conditions du scénario (`scenario.ts`) ; quelles conditions, c'est au concepteur de les choisir. |
| **S8** | **Retirer les années 70 de la charte visuelle** : le §1 et le préambule des prompts. | `charte-visuelle.md`, `assets-ia.md` | Du texte ; les images déjà livrées ne se refont pas pour autant. Le nouveau monde (fusion, bouclier) est à décrire avec le concepteur. |

### MOYEN — des éléments nouveaux, circonscrits

| # | Chantier | Où | Remarques |
| --- | --- | --- | --- |
| **M1** | **Le compte à rebours du hub**, sur **une paroi verticale en 2,5D** : années (à 0), mois, jours, heures, minutes, secondes. Il avance en temps réel, et **saute d'une étape** quand le plus haut des deux compteurs de fins monte. | le hub (données du tableau `HUB`), le rendu des parois, la sauvegarde (l'heure de référence de l'étape) | Dépend de la façon dont le rendu dresse une paroi (les parois verticales existent déjà en essai : `parois-hydro`, `rideaux-lamellaires`). L'étape se lit dans les compteurs de L2 ; avant L2, elle peut rester à l'étape 1. Valeurs fixées : 0 an 9 mois 12 jours, 4 mois 3 jours, 19 jours, puis zéro ; le temps ne coule que jeu ouvert. |
| **M2** | **Le ciel par étapes** : la nébuleuse de plus en plus proche, puis absente en endgame ; la Terre visible, qui évolue aussi. Même étape que le compte à rebours. | `renderer.ts` (le ciel, mode TERRE), `ciel.md`, les plaques à produire | **Quatre ciels**, donc quatre plaques (trois avec nébuleuse, une sans). Le ciel se charge à la demande : un ciel par étape, pas tous à la fois. Mesurer sur le Steam Deck (`ciel.md`). |
| **M3** | **La compréhension par paliers de mémoire** : un même élément se lit à plusieurs niveaux selon la mémoire possédée. L'écriteau illisible, puis quelques mots, puis beaucoup plus ; la vitre où passe un humain, scène incomprise puis de mieux en mieux comprise. Le concepteur en veut **beaucoup, et très variés**. | un **mécanisme commun** (un élément porte ses paliers et leurs seuils de mémoire ; le jeu montre le palier atteint), branché sur les plaques et les panneaux (`labels` des tableaux), les écrans, les rapports, et des **scènes** (la vitre : une silhouette animée derrière un hublot) ; une place dans l'éditeur pour écrire les paliers | Deux parts d'effort bien distinctes. **Le mécanisme** est moyen : la mémoire est déjà comptée et durable, aucune sauvegarde nouvelle. **Le contenu** est un chantier au long cours : chaque élément demande ses deux ou trois versions, et les scènes comme la vitre demandent de l'animation. Commencer par le mécanisme et deux ou trois éléments (l'écriteau, la vitre) pour régler les seuils. Trois paliers pour tous les éléments (incompréhensible, quelques mots, presque tout), seuils de mémoire communs à tout le jeu ; seules leurs valeurs restent à choisir, d'après la mémoire gagnée par run (bible §13, q. 4). |
| **M4** | **Les visuels des marchands** : un automate à l'Économat, l'Aîné au comptoir du hub. | le dessin de l'étal (`main.ts`, la masse du Sujet 12), les images | Des images à produire, et le remplacement du dessin. |
| **M5** | **La prémisse à l'écran** : la supernova, le second soleil (le seul endroit où il apparaît), le bouclier, la station, le télescope à amarrer — en planches dans l'ouverture ; remplacer la planète à anneau par la Terre. | table de montage, `public/assets/cine/`, `assets-ia.md` §26 | Surtout des images à générer ; le montage, lui, est simple. |
| **M6** | **Le rapport « Fuite n° X »** : un vrai rapport affiché au retour à la cuve (la voix des scientifiques, brouillée par M3). | la scène de fin de run | Va avec S4 et M3. |

### LOURD — des systèmes

| # | Chantier | Où | Remarques |
| --- | --- | --- | --- |
| **L1** | **L'Observatoire, dernier niveau, et son choix** : une salle finale où le volume choisit le devoir ou la liberté. La fin quitte l'alcôve du secteur 4 dans le hub. Toute arrivée remplit un emplacement, quel que soit le volume : pas de seuil de litres. | `descenteCarte.ts` (`objectifAtteint`), `main.ts` (fin d'expédition, alcôve `sasScelle`), une salle à concevoir, les scènes | Aujourd'hui l'expédition se « boucle » en épuisant le module objectif, puis la fin se joue au hub. Il faut un geste de choix *dans* la salle, et deux issues. Côté liberté, la capsule se construit **dans l'ordre** : la coque de glace, puis le gaz à l'intérieur, puis le liquide qui éjecte le gaz et propulse — trois scènes distinctes, qui se prêtent à des gestes jouables avec les trois états. |
| **L2** | **Les compteurs de fins, les crédits, l'après-crédits** : trois miroirs, trois éléments de capsule, compteurs séparés ; trois du même côté → les crédits et la fin finale ; après, continuer, l'autre côté conservé, la fin obtenue bloquée. Ce qui est resté à l'Observatoire (miroir, capsule) se voit. Ces compteurs pilotent aussi les étapes du ciel et du compte à rebours (M1, M2). | `records.ts` (la sauvegarde), `journal.ts` (les fins ne se servent plus « dans l'ordre »), `scenario.ts` (la condition `denouement`), un écran de crédits (il n'en existe aucun) | **Migration** : des joueurs ont déjà `fin-miroir` et `fin-jouee` dans leurs registres. Décider ce qu'ils valent (question 3 ci-dessous). Les deuxièmes fins restent à écrire (bible §13, q. 3). Dépend de L1. |
| **L3** | **Les nœuds de départ** : un nœud entre chaque colonne (transformateurs │ coursives │ profondeurs │ antichambre), débloqué par une vraie fin ; **un nœud est un tableau** ; en partir coûte des ressources à l'arrivée. | `carteStation.json` et son éditeur, `carteStation.ts` (`verifieCarte`), `descenteCarte.ts` (le départ), le dessin, la sauvegarde | Touche la carte publiée (domaine `carte`) et son éditeur : trois tableaux-nœuds à concevoir et à poser entre les colonnes. Dépend de L2 (« vraie fin »). Le montant du coût est à régler. |
| **L4** | **Le condensat de la dernière mort** : à une mort ou un abandon (pas une reprise sur échantillon de secours), garder un dépôt (salle, 2/3 du condensat en poche) ; **injecter** cette salle dans la route de la run suivante, quel que soit le départ ou le module emprunté ; l'**indicateur sur la mini-carte** ; y passer rend le dépôt et 5 de mémoire ; une nouvelle mort le remplace, une run finie à l'Observatoire l'efface ; la purge change. | `main.ts` (`purgeCondensat`), `records.ts` ou `coffre.ts`, `voiesModule.ts` (le tissage de la mini-carte, déterministe par graine), le dessin de la mini-carte | Le cœur du coût est d'**injecter une salle dans un tissage à graine** sans casser la route, y compris dans un module d'un autre biome que celui de la mort. Toutes les règles sont tranchées : rien n'attend le concepteur. Indépendant des fins : peut partir en premier. |

## 6. Ce qui dépend de quoi

- **Tous les simples peuvent partir tout de suite.** Seul le fragment 9
  attend la définition des autres sujets.
- **L1 → L2 → L3** : le choix dans l'Observatoire, puis les compteurs, puis
  les nœuds qu'une vraie fin débloque.
- **L4** ne dépend de rien d'autre.
- **M3 → M6** : le rapport de fuite gagne à naître brouillé, et à se lire par paliers comme le reste.
- **M1 et M2 → L2** pour leurs étapes : avant les compteurs de fins, ils restent à l'étape 1.
- **M5** gagne à suivre S8 (le monde sans les années 70).

## 7. Les questions qui bloquent un chantier

Les questions de fond sont dans la [bible, §13](lore.md#13-questions-ouvertes-pour-le-concepteur).
Celles-ci sont propres au jeu actuel :

1. **Où se fait le choix final** une fois l'Observatoire traversé : dans
   une salle du biome Observatoire (la dernière salle de la run), ou sur
   la carte de la station ? Proposition : une salle finale dans le biome
   Observatoire, pour que le choix soit un geste joué et non un menu.
2. **Le nom des vies de la run.** Pendant une run, le joueur a des
   « échantillons de secours » : quand il meurt, il repart de la salle
   avec un nouvel échantillon au lieu de perdre la run. Le mot
   « échantillon » fait penser qu'**un autre** liquide prend le relais
   (un clone), alors que le lore dit que c'est toujours le même volume.
   Faut-il changer ce nom (par exemple « réserve de secours ») ?
3. **La sauvegarde des joueurs actuels.** Aujourd'hui, le jeu enregistre
   chez certains joueurs qu'ils ont déjà débloqué la fin « Le miroir »
   (l'ancienne fin unique, jouée dans le hub). Quand les nouvelles fins
   arriveront, que fait-on de cette trace : la compter comme **un miroir
   déjà rempli**, ou l'**effacer** pour que tout le monde reparte de
   zéro ?
