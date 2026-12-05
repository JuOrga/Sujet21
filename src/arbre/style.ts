// LES STYLES DE L'ARBRE DES MÉMOIRES — portés par l'écran, pas par
// index.html : tant que l'arbre n'a pas remplacé l'écran du cycle, il ne
// pèse rien sur la feuille du jeu (même parti que la carte, carteNeo/style.ts).
//
// CE QUI EST RENDU ET CE QUI EST DESSINÉ. Le pupitre, le plateau, les alvéoles, le cœur
// et le cadre de la fiche sont des images (tools/images/blender/arbre.py) : de l'acier,
// du verre, de la lumière. La feuille ne fait que poser dessus ce qui change. Le premier
// jet était tout en dégradés translucides et en filets d'un pixel : lisible, mais il
// ressemblait à une page web, pas à un objet du jeu. D'où les règles d'ici : des
// matières pleines, des reliefs (un bord clair en haut, une ombre en bas), des voyants.
//
// Les tailles DANS le disque sont en unités du dessin (le disque fait 1000
// de côté) ; sur un Steam Deck, une unité vaut à peu près 0,7 px — d'où des
// nombres qui paraissent gros. Hors du disque, les textes suivent --ui comme
// partout dans le jeu.

export const STYLE = `
#arbre { position: fixed; inset: 0; z-index: 59; color: #d9ecf7; --ab-t: #63b7e6; background: #05080d;
  font-family: var(--font-mono, 'IBM Plex Mono', ui-monospace, monospace);
  user-select: none; -webkit-user-select: none; }
#arbre[hidden] { display: none; }
/* le pupitre : la tôle sur laquelle tout est monté, et la lueur de la branche visée qui y tombe */
#arbre .ab-pupitre { position: absolute; inset: 0; background: #0a0e14 url(/assets/arbre/pupitre.webp) center / cover no-repeat; }
#arbre .ab-pupitre::after { content: ''; position: absolute; inset: 0; background:
  radial-gradient(ellipse 52% 70% at 36% 50%, color-mix(in srgb, var(--ab-t) 20%, transparent), transparent 72%),
  radial-gradient(ellipse 90% 90% at 38% 50%, rgba(3, 6, 11, 0.5) 30%, rgba(2, 4, 8, 0.9) 100%); }
/* la colonne est bornée : sans minmax(0, …), un titre qui ne se replie pas élargissait toute la
   grille au-delà d'un écran étroit, et le plateau débordait à droite */
#arbre .ab-ecran { position: absolute; inset: 0; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }

/* ---- la tête : POSÉE SUR la scène — le plateau est rond, ses coins sont
   libres, et il gagne toute la hauteur de l'écran ---- */
#arbre .ab-tete { position: absolute; z-index: 3; top: 0; left: 0; right: 0; display: flex; align-items: flex-start; gap: 14px; padding: 16px 22px 8px; pointer-events: none; }
#arbre .ab-tete button { pointer-events: auto; }
#arbre .ab-titres { display: flex; flex-direction: column; gap: 4px; margin-right: auto; min-width: 0; }
#arbre .ab-titres small { font-size: calc(9.5px * var(--ab-u, 1)); letter-spacing: 0.3em; color: #7890a6; white-space: nowrap; text-shadow: 0 1px 0 #000; }
/* le titre est frappé dans l'acier : un métal clair, son ombre portée */
#arbre .ab-titres h2 { margin: 0; font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400;
  font-size: calc(22px * var(--ab-u, 1)); letter-spacing: 0.2em; white-space: nowrap;
  background: linear-gradient(180deg, #ffffff 12%, #b9c8d8 52%, #7c8ea2 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 2px 0 rgba(0, 0, 0, 0.85)) drop-shadow(0 0 14px rgba(99, 183, 230, 0.3)); }
#arbre .ab-compte { display: flex; flex-direction: column-reverse; align-items: flex-start; gap: 6px; margin-top: 5px; }
#arbre .ab-compte span { font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(8.5px * var(--ab-u, 1)); letter-spacing: 0.18em; color: #8a9db0; text-shadow: 0 1px 0 #000; white-space: nowrap; }
#arbre .ab-compte span b { font-weight: 400; color: #f2faff; font-size: calc(11.5px * var(--ab-u, 1)); }
#arbre .ab-compte span em { font-style: normal; }
/* une rainure dans la tôle, et ce qui la remplit */
#arbre .ab-compte i { display: block; width: calc(120px * var(--ab-k, 1)); height: 7px; border-radius: 4px; background: #04070b;
  box-shadow: inset 0 2px 3px #000, 0 1px 0 rgba(255, 255, 255, 0.1); overflow: hidden; }
#arbre .ab-compte i u { display: block; height: 100%; width: calc(var(--p, 0) * 100%); border-radius: 4px;
  background: linear-gradient(180deg, #d9f3ff, #63b7e6 55%, #2f7fb5); box-shadow: 0 0 8px #63b7e6; transition: width 0.6s cubic-bezier(0.3, 0.9, 0.3, 1); }
/* la réserve de mémoire : un afficheur encastré */
#arbre .ab-bourse { display: flex; align-items: center; gap: 11px; padding: 7px 15px 7px 12px; border-radius: 7px;
  border: 2px solid #3a4554; border-top-color: #66758a; border-bottom-color: #1a2029;
  background: linear-gradient(180deg, #05070c, #0c1220); box-shadow: inset 0 3px 8px #000, 0 3px 0 rgba(0, 0, 0, 0.55), 0 8px 18px rgba(0, 0, 0, 0.5); }
#arbre .ab-bourse svg { width: 20px; height: 20px; color: #cdbcff; filter: drop-shadow(0 0 6px #b9a4ff); }
#arbre .ab-bourse div { display: flex; flex-direction: column; gap: 1px; }
#arbre .ab-bourse span { font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(8px * var(--ab-u, 1)); letter-spacing: 0.22em; color: #9a8ad0; }
#arbre .ab-bourse b { font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(19px * var(--ab-u, 1));
  color: #efe8ff; text-shadow: 0 0 12px rgba(185, 164, 255, 0.85); font-variant-numeric: tabular-nums; }
/* une touche : elle a une épaisseur, et elle s'enfonce */
#arbre #arbre-fermer { flex: none; width: 40px; height: 40px; border-radius: 8px; border: 0; color: #c9d6e2; font: inherit; font-size: calc(14px * var(--ab-u, 1)); cursor: pointer;
  background: linear-gradient(180deg, #3b4656, #232b37); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), inset 0 -2px 0 rgba(0, 0, 0, 0.4), 0 4px 0 #080b10, 0 8px 14px rgba(0, 0, 0, 0.55); }
#arbre #arbre-fermer:hover { color: #fff; background: linear-gradient(180deg, #4a586b, #2a3442); }
#arbre #arbre-fermer:active { transform: translateY(3px); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 1px 0 #080b10; }

/* l'outil du concepteur : une étiquette en pointillé, pas une touche — il ne fait pas partie du jeu */
#arbre #arbre-detisser { display: none; flex: none; padding: 7px 10px; border-radius: 6px; border: 1px dashed rgba(255, 201, 142, 0.45); background: none; color: #d9b98a;
  font: inherit; font-size: calc(9px * var(--ab-u, 1)); letter-spacing: 0.16em; cursor: pointer; }
body.concepteur #arbre #arbre-detisser:not([hidden]) { display: inline-block; }
#arbre #arbre-detisser:hover { border-style: solid; color: #ffd9a8; }

/* ---- le corps : le plateau, puis la fiche ---- */
#arbre .ab-corps { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, calc(372px * var(--ab-k, 1))); min-height: 0; }
#arbre .ab-scene { min-width: 0; min-height: 0; display: flex; align-items: center; justify-content: flex-end; padding: 8px 4px 8px 12px; container-type: size; }
/* le plateau est un carré, calé à droite contre la fiche : le titre tient
   dans le coin qu'il laisse en haut à gauche */
#arbre .ab-disque { position: relative; flex: none; width: min(100cqw, 100cqh); height: min(100cqw, 100cqh); }
/* son ombre sur le pupitre : c'est elle qui le pose */
#arbre .ab-disque::before { content: ''; position: absolute; inset: 1.2%; border-radius: 50%; box-shadow: 10px 18px 46px 10px rgba(0, 0, 0, 0.8); }
#arbre .ab-disque > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; touch-action: manipulation; }
#arbre .ab-scene text { font-family: var(--font-display, 'Michroma', sans-serif); }
#arbre .ab-plateau, #arbre .ab-sprite { pointer-events: none; }

/* le secteur visé : sa couleur tombe sur l'acier du plateau */
#arbre .ab-sect { opacity: 0; transition: opacity 0.35s; mix-blend-mode: screen; }
#arbre .ab-sect.actif { opacity: 1; }
#arbre .ab-sect.gele { fill: rgba(150, 170, 190, 0.07); }
#arbre .ab-givre { fill: none; stroke: rgba(190, 210, 228, 0.22); stroke-width: 1.2; stroke-dasharray: 1 6; opacity: 0; transition: opacity 0.4s; }
#arbre .ab-givre.gele { opacity: 1; }

/* ce qui flotte au-dessus du plateau : quelques poussières, lentes */
#arbre .ab-poussiere { fill: #a7ddf5; opacity: 0; animation: ab-flotte var(--d, 14s) ease-in-out var(--r, 0s) infinite; }
@keyframes ab-flotte { 0%, 100% { opacity: 0; transform: translate(0, 0); } 20% { opacity: var(--o, 0.5); } 50% { transform: translate(var(--dx), var(--dy)); opacity: var(--o, 0.5); } 80% { opacity: 0; } }

/* la lunette : le rendu porte les glyphes et les plaques ; ici, le nom gravé
   sur chaque plaque et le filet qui s'allume au bord du secteur visé */
#arbre .ab-lun-arc { opacity: 0; transition: opacity 0.35s; }
#arbre .ab-lun-arc.actif { opacity: 1; }
#arbre .ab-lun-arc path { fill: none; stroke: color-mix(in srgb, var(--t) 70%, #fff); stroke-width: 2.6; stroke-linecap: round; }
#arbre .ab-lun-arc .ab-lun-arc-lueur { stroke: var(--t); stroke-width: 13; opacity: 0.3; }
#arbre .ab-lun-nom { font-size: 14px; letter-spacing: 3.4px; fill: color-mix(in srgb, var(--t) 50%, #55657a);
  paint-order: stroke; stroke: rgba(0, 0, 0, 0.7); stroke-width: 2.4px; transition: fill 0.35s; pointer-events: none; }
#arbre .ab-lun-nom.actif { fill: color-mix(in srgb, var(--t) 78%, #fff); }
#arbre .ab-lun-nom .ab-lun-n { font-size: 11px; letter-spacing: 1.4px; fill: #8a9db0; }
#arbre .ab-lun-nom.actif .ab-lun-n { fill: #e6f2fb; }
#arbre .ab-lun-nom.gele { fill: #5b6a7c; }
#arbre .ab-lun-touche { fill: none; stroke: transparent; stroke-width: 46; pointer-events: stroke; cursor: pointer; }

/* les conduites : un tube d'acier posé sur le plateau, une gorge, et ce qui y coule */
#arbre .ab-l path { fill: none; stroke-linecap: round; }
#arbre .ab-l-ombre { stroke: rgba(0, 0, 0, 0.45); stroke-width: 11.5; transform: translate(3px, 4.5px); }
#arbre .ab-l-tube { stroke: #4b596d; stroke-width: 9; }
/* l'arête éclairée : la lumière vient d'en haut à gauche, comme dans les rendus */
#arbre .ab-l-arete { stroke: rgba(214, 228, 242, 0.55); stroke-width: 1.3; transform: translate(-2.2px, -2.2px); }
#arbre .ab-l-gorge { stroke: #05080d; stroke-width: 4.6; }
#arbre .ab-l-lueur { stroke: var(--t); stroke-width: 16; opacity: 0; transition: opacity 0.4s; }
#arbre .ab-l-veine { stroke: #0e151f; stroke-width: 2.6; transition: stroke 0.4s, stroke-width 0.4s; }
#arbre .ab-l.amorce .ab-l-veine { stroke: color-mix(in srgb, var(--t) 62%, #121a25); stroke-dasharray: 5 7; animation: ab-file-12 1.5s linear infinite; }
#arbre .ab-l.coule .ab-l-veine { stroke: color-mix(in srgb, var(--t) 80%, #fff); stroke-width: 3.3; }
#arbre .ab-l.coule .ab-l-lueur { opacity: 0.2; }
#arbre .ab-l-flux { stroke: #fff; stroke-width: 2.4; stroke-dasharray: 2 22; opacity: 0; }
#arbre .ab-l.coule .ab-l-flux { opacity: 0.9; animation: ab-file-24 1.5s linear infinite; }
#arbre .ab-l.mystere .ab-l-veine { stroke: rgba(201, 154, 255, 0.5); stroke-dasharray: 2 7; }
#arbre .ab-l-comete { stroke: #fff; stroke-width: 6.5; stroke-dasharray: 30 200; stroke-dashoffset: 30; opacity: 0;
  filter: drop-shadow(0 0 6px var(--t)); }
#arbre .ab-l-comete.va { opacity: 1; animation: ab-comete var(--dur, 0.24s) linear forwards; }
@keyframes ab-file-12 { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
@keyframes ab-file-24 { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
@keyframes ab-comete { from { stroke-dashoffset: 30; } to { stroke-dashoffset: -100; } }

/* le cœur : le volume dans son berceau, et ce qu'il lui reste de mémoire */
#arbre .ab-coeur { cursor: pointer; }
#arbre .ab-coeur image { pointer-events: none; }
#arbre .ab-coeur-halo { animation: ab-souffle 4.2s ease-in-out infinite; transform-origin: 0 0; }
#arbre .ab-coeur-etoile { fill: #0a2c47; opacity: 0.85; }
/* le nombre se lit en SOMBRE : le verre est presque blanc en son milieu */
#arbre .ab-coeur-n { font-size: 30px; fill: #05213a; text-anchor: middle; font-variant-numeric: tabular-nums;
  paint-order: stroke; stroke: rgba(236, 250, 255, 0.5); stroke-width: 5px; stroke-linejoin: round; }
#arbre .ab-coeur.bat .ab-coeur-corps { animation: ab-bat 0.45s cubic-bezier(0.2, 1.5, 0.4, 1); transform-origin: 0 0; }
@keyframes ab-souffle { 0%, 100% { opacity: 0.5; transform: scale(0.92); } 50% { opacity: 1; transform: scale(1.06); } }
@keyframes ab-bat { 0% { transform: scale(1); } 35% { transform: scale(0.9); } 100% { transform: scale(1); } }

/* une alvéole : le rendu éteint, le rendu plein rogné au niveau, le symbole par-dessus */
#arbre .ab-n { cursor: pointer; }
#arbre .ab-n-corps { transform-origin: 0 0; transition: transform 0.16s cubic-bezier(0.2, 0.9, 0.3, 1); }
#arbre .ab-n.vise .ab-n-corps { transform: scale(1.1); }
#arbre .ab-cible { fill: transparent; }
#arbre .ab-halo { opacity: 0; transition: opacity 0.45s; }
#arbre .ab-ico { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; }
#arbre .ab-ico-clair { color: #5f6f82; stroke-width: 1.9; transition: color 0.35s; }
#arbre .ab-ico-lueur { color: var(--t); stroke-width: 6; opacity: 0; transition: opacity 0.35s; }
#arbre .ab-ico-sombre { color: #06243d; stroke-width: 2.4; }
/* la mémoire MONTE dans le verre, rang après rang, et le symbole s'inverse là où il trempe */
#arbre .ab-bain { clip-path: inset(calc(var(--coupe, 1) * 100%) 0 0 0); transition: clip-path 0.75s cubic-bezier(0.3, 0.9, 0.3, 1); }
#arbre .ab-bain-cadre { fill: none; stroke: none; }
#arbre .ab-tour { fill: none; stroke: color-mix(in srgb, var(--t) 80%, #fff); stroke-width: 2.6; stroke-linejoin: round; opacity: 0; transition: opacity 0.35s; }
#arbre .ab-badge { opacity: 0; transition: opacity 0.3s; }
#arbre .ab-badge-run { display: none; }
#arbre .ab-badge-fond { fill: #0b1119; stroke: #536277; stroke-width: 1.5; }
#arbre .ab-badge-trait { fill: none; stroke: var(--t); stroke-width: 1.9; }
#arbre .ab-badge-point { fill: var(--t); }
/* les paliers : deux voyants sertis à côté de l'alvéole */
#arbre .ab-pip-monture { fill: #0a0f16; stroke: #56657a; stroke-width: 1.4; }
#arbre .ab-pip-feu { fill: #18212d; transition: fill 0.4s; }
#arbre .ab-pip.on .ab-pip-feu { fill: color-mix(in srgb, var(--t) 70%, #fff); filter: drop-shadow(0 0 4px var(--t)); }

#arbre .ab-n.s-pret .ab-ico-clair { color: color-mix(in srgb, var(--t) 78%, #fff); }
#arbre .ab-n.s-pret .ab-ico-lueur { opacity: 0.32; }
#arbre .ab-n.s-pret .ab-tour { opacity: 1; animation: ab-pouls 2.4s ease-in-out infinite; }
#arbre .ab-n.s-pret .ab-halo { opacity: 0.5; animation: ab-pouls 2.4s ease-in-out infinite; }
#arbre .ab-n.s-cher .ab-ico-clair { color: color-mix(in srgb, var(--t) 60%, #3a4656); }
#arbre .ab-n.s-run .ab-ico-clair { color: color-mix(in srgb, var(--t) 62%, #3a4656); }
#arbre .ab-n.s-run .ab-tour { opacity: 0.85; stroke-width: 1.9; stroke-dasharray: 6 6; }
#arbre .ab-n.s-run .ab-badge, #arbre .ab-n.s-ferme .ab-badge, #arbre .ab-n.s-avenir .ab-badge { opacity: 1; }
#arbre .ab-n.s-run .ab-badge-run { display: inline; }
#arbre .ab-n.s-run .ab-badge-verrou { display: none; }
#arbre .ab-n.s-ferme .ab-ico-clair { color: #56647a; }
/* « à venir » : le geste n'est pas construit. Il porte un CADENAS comme toute voie fermée (c'est
   la consigne : présent, sous clé, lisible) et son symbole garde sa couleur, on doit voir ce que
   le geste promet. Il portait aussi un tour en pointillé : dix-sept tours de plus sur le plateau,
   c'était du bruit entre les alvéoles — la fiche dit « À VENIR », cela suffit. */
#arbre .ab-n.s-avenir .ab-ico-clair { color: color-mix(in srgb, var(--t) 58%, #3a4656); }
#arbre .ab-n.entame .ab-halo { opacity: 0.4; }
#arbre .ab-n.s-pleine .ab-halo { opacity: 0.6; animation: none; }
#arbre .ab-n.s-mystere .ab-ico-clair { color: #ecd9ff; animation: ab-voile 3.6s ease-in-out infinite; }
#arbre .ab-n.s-mystere .ab-halo { opacity: 0.4; }
@keyframes ab-pouls { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.95; } }
@keyframes ab-voile { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }

#arbre .ab-n.eveil .ab-n-corps { animation: ab-eveil 0.6s cubic-bezier(0.2, 1.5, 0.4, 1); }
#arbre .ab-n.reveil .ab-n-corps { animation: ab-eveil 0.5s cubic-bezier(0.2, 1.5, 0.4, 1); }
#arbre .ab-n.refus .ab-n-corps { animation: ab-refus 0.36s; }
@keyframes ab-eveil { 0% { transform: scale(1); } 40% { transform: scale(1.24); } 100% { transform: scale(1); } }
@keyframes ab-refus { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 45% { transform: translateX(6px); } 70% { transform: translateX(-4px); } }

/* le viseur : il GLISSE d'une alvéole à l'autre, et sa jauge se remplit tant qu'on tient */
#arbre .ab-viseur { color: var(--ab-t); pointer-events: none; transform: translate(var(--x, 0px), var(--y, 0px)) scale(var(--s, 1));
  transition: transform 0.17s cubic-bezier(0.2, 0.9, 0.3, 1), color 0.3s; filter: drop-shadow(0 0 5px currentColor); }
#arbre .ab-viseur path { fill: none; stroke: color-mix(in srgb, currentColor 35%, #fff); stroke-width: 5.6; stroke-linecap: round; }
#arbre .ab-viseur-tour { transform-origin: 0 0; animation: ab-tour 9s linear infinite; }
#arbre .ab-viseur circle { fill: none; stroke: #fff; stroke-width: 5.5; stroke-linecap: round; stroke-dasharray: 100; stroke-dashoffset: calc(100 - var(--tenue, 0) * 100);
  transform: rotate(-90deg); transform-origin: 0 0; opacity: calc(var(--tenue, 0) * 4); }
@keyframes ab-tour { to { transform: rotate(360deg); } }

/* ce qui jaillit quand une mémoire se tisse */
#arbre .ab-fx-onde { fill: none; stroke: var(--t); stroke-width: 3.5; transform-origin: 0 0; animation: ab-onde 0.75s cubic-bezier(0.2, 0.7, 0.3, 1) forwards; }
#arbre .ab-fx-onde.b { animation-delay: 0.12s; stroke: #fff; stroke-width: 1.8; opacity: 0; }
#arbre .ab-fx-goutte { fill: color-mix(in srgb, var(--t) 70%, #fff); animation: ab-goutte 0.7s cubic-bezier(0.15, 0.7, 0.3, 1) forwards; }
@keyframes ab-onde { 0% { transform: scale(0.9); opacity: 1; } 100% { transform: scale(2.7); opacity: 0; } }
@keyframes ab-goutte { 0% { transform: translate(0, 0) scale(1); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(0.2); opacity: 0; } }

/* ---- la fiche : un écran dans un cadre d'acier boulonné au pupitre ---- */
#arbre .ab-fiche { --t: var(--ab-t); display: flex; flex-direction: column; padding: calc(80px * var(--ab-k, 1)) 16px 10px 2px; min-height: 0; }
#arbre .ab-f-carte { position: relative; flex: 1; min-height: 0; overflow: hidden auto; display: flex; flex-direction: column; gap: calc(11px * var(--ab-k, 1));
  border: calc(27px * var(--ab-k, 1)) solid transparent; border-image: url(/assets/arbre/cadre.webp) 74 fill / calc(31px * var(--ab-k, 1)) stretch;
  padding: 4px 6px 6px; filter: drop-shadow(8px 14px 16px rgba(0, 0, 0, 0.6)); }
#arbre .ab-f-tete { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
#arbre .ab-f-famille { display: flex; align-items: center; gap: 8px; font-family: var(--font-display, 'Michroma', sans-serif);
  font-size: calc(9.5px * var(--ab-u, 1)); letter-spacing: 0.2em; color: var(--t); text-shadow: 0 0 10px color-mix(in srgb, var(--t) 60%, transparent); }
#arbre .ab-f-famille svg { width: 16px; height: 16px; }
#arbre .ab-f-famille svg path { fill: color-mix(in srgb, var(--t) 35%, transparent); stroke: var(--t); stroke-width: 7; stroke-linejoin: round; }
/* l'état : un voyant, puis son mot — pas une étiquette encadrée */
#arbre .ab-f-etat { display: flex; align-items: center; gap: 7px; font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(8.5px * var(--ab-u, 1)); letter-spacing: 0.13em;
  color: #8496a8; white-space: nowrap; }
#arbre .ab-f-etat i { flex: none; width: 9px; height: 9px; border-radius: 50%; background: #1d2632; box-shadow: 0 0 0 2px #05080c, 0 0 0 3px #4a586a; }
#arbre .ab-f-etat.e-pleine { color: var(--t); }
#arbre .ab-f-etat.e-pret { color: #6dffb8; }
#arbre .ab-f-etat.e-cher { color: #ffb37a; }
#arbre .ab-f-etat.e-run { color: var(--t); }
#arbre .ab-f-etat.e-mystere { color: #c99aff; }
#arbre .ab-f-etat.e-pleine i, #arbre .ab-f-etat.e-pret i, #arbre .ab-f-etat.e-cher i, #arbre .ab-f-etat.e-run i, #arbre .ab-f-etat.e-mystere i {
  background: radial-gradient(circle at 36% 30%, #fff, currentColor 60%); box-shadow: 0 0 0 2px #05080c, 0 0 0 3px #4a586a, 0 0 10px 2px currentColor; }
#arbre .ab-f-etat.e-pret i { animation: ab-pouls 1.6s ease-in-out infinite; }
/* le nom, à côté de l'alvéole elle-même : la fiche montre l'objet qu'on vise */
#arbre .ab-f-nom { display: grid; grid-template-columns: calc(92px * var(--ab-k, 1)) minmax(0, 1fr); gap: 6px; align-items: center;
  padding-bottom: calc(9px * var(--ab-k, 1)); border-bottom: 2px solid #020406; box-shadow: 0 1px 0 rgba(160, 196, 230, 0.12); }
#arbre .ab-f-nom > svg { width: 100%; aspect-ratio: 1; overflow: visible; margin-left: -6px; }
#arbre .ab-f-nom h3 { margin: 0; font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400;
  font-size: calc(14.5px * var(--ab-u, 1)); line-height: 1.3; letter-spacing: 0.06em; color: #fff; overflow-wrap: anywhere; text-shadow: 0 0 14px color-mix(in srgb, var(--t) 55%, transparent); }
#arbre .ab-f-nom p { margin: 5px 0 0; font-size: calc(10.5px * var(--ab-u, 1)); letter-spacing: 0.14em; color: var(--t); }
#arbre .ab-f-desc { margin: 0; font-size: calc(12.5px * var(--ab-u, 1)); line-height: 1.55; color: #cddcea; }
/* paliers et conditions : des logements creusés dans l'écran, un voyant par ligne */
#arbre .ab-f-rangs { display: flex; gap: 7px; }
#arbre .ab-f-rangs span, #arbre .ab-f-paliers li { border-radius: 5px; background: #04070b; box-shadow: inset 0 2px 5px #000, 0 1px 0 rgba(160, 196, 230, 0.1); color: #8496a8; }
#arbre .ab-f-rangs span { flex: 1; display: flex; flex-direction: column; gap: 3px; padding: 7px 9px 6px; }
#arbre .ab-f-rangs span small { font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(8px * var(--ab-u, 1)); letter-spacing: 0.16em; color: #6f8296; }
#arbre .ab-f-rangs span b { font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(12px * var(--ab-u, 1)); }
#arbre .ab-f-paliers { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
#arbre .ab-f-paliers li { position: relative; display: grid; grid-template-columns: 20px minmax(0, 1fr) auto; gap: 9px; align-items: center; padding: 7px 10px 7px 13px;
  font-size: calc(11.5px * var(--ab-u, 1)); line-height: 1.4; overflow: hidden; }
#arbre .ab-f-paliers li::before, #arbre .ab-f-rangs span::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: #17202b; }
#arbre .ab-f-rangs span { position: relative; overflow: hidden; padding-left: 13px; }
#arbre .ab-f-paliers small { font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(9px * var(--ab-u, 1)); color: #6f8296; text-align: center; }
#arbre .ab-f-paliers b { font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(11px * var(--ab-u, 1)); }
#arbre .ab-f-paliers li.on, #arbre .ab-f-rangs span.on { color: #f2faff; background: linear-gradient(90deg, color-mix(in srgb, var(--t) 30%, #04070b), #04070b 80%); }
#arbre .ab-f-paliers li.on::before, #arbre .ab-f-rangs span.on::before { background: var(--t); box-shadow: 0 0 10px 1px var(--t); }
#arbre .ab-f-paliers li.on small, #arbre .ab-f-paliers li.on b, #arbre .ab-f-rangs span.on small, #arbre .ab-f-rangs span.on b { color: #fff; }
#arbre .ab-f-paliers li.suite, #arbre .ab-f-rangs span.suite { color: #cddcea; }
#arbre .ab-f-paliers li.suite::before, #arbre .ab-f-rangs span.suite::before { background: color-mix(in srgb, var(--t) 55%, #17202b); animation: ab-pouls 1.6s ease-in-out infinite; }
#arbre .ab-f-paliers li.suite b, #arbre .ab-f-rangs span.suite b { color: var(--t); }
#arbre .ab-f-cond { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
#arbre .ab-f-cond li { display: flex; gap: 9px; align-items: center; font-size: calc(11.5px * var(--ab-u, 1)); line-height: 1.4; color: #a3b6c9; }
/* le signe reste écrit (✓ ✕) : la couleur seule ne suffirait pas à qui la distingue mal */
#arbre .ab-f-cond li i { flex: none; width: 17px; height: 17px; display: grid; place-items: center; border-radius: 4px; font-style: normal; font-size: 10px; line-height: 1;
  background: #04070b; box-shadow: inset 0 1px 3px #000, 0 1px 0 rgba(160, 196, 230, 0.12); color: #5f7084; }
#arbre .ab-f-cond li b { font-weight: 600; color: #e6f3ff; letter-spacing: 0.04em; }
#arbre .ab-f-cond li.ok i { color: #6dffb8; text-shadow: 0 0 8px #6dffb8; }
#arbre .ab-f-cond li.non i { color: #ff8f85; text-shadow: 0 0 8px #ff8f85; }
#arbre .ab-f-cond li.non b { color: #ffc2bb; }
/* LE BOUTON. Une vraie touche : une épaisseur dessous, un bord clair dessus, et elle s'enfonce
   quand on la tient. Éteinte, c'est une plaque d'acier ; prête, elle est allumée de l'intérieur. */
#arbre .ab-f-action { position: relative; overflow: hidden; margin-top: auto; flex: none; display: flex; align-items: center; justify-content: center; gap: 11px;
  min-height: calc(50px * var(--ab-k, 1)); padding: 8px 14px; border-radius: 8px; margin-bottom: 5px;
  background: linear-gradient(180deg, #2c3643, #1a212b); color: #8697a9;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 0 -2px 0 rgba(0, 0, 0, 0.45), 0 4px 0 #04060a;
  font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(10px * var(--ab-u, 1)); letter-spacing: 0.13em;
  line-height: 1.5; text-align: center; cursor: default; touch-action: none; transition: transform 0.08s, box-shadow 0.08s; }
#arbre .ab-f-action > * { position: relative; }
#arbre .ab-f-action > u { position: absolute; inset: 0; width: calc(var(--tenue, 0) * 100%); background: rgba(255, 255, 255, 0.6); text-decoration: none; }
#arbre .ab-f-action.pret { cursor: pointer; color: #04192b; text-shadow: 0 1px 0 rgba(255, 255, 255, 0.4);
  background: linear-gradient(180deg, color-mix(in srgb, var(--t) 55%, #fff), var(--t) 48%, color-mix(in srgb, var(--t) 72%, #062038));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75), inset 0 -3px 0 rgba(0, 20, 40, 0.3), 0 5px 0 color-mix(in srgb, var(--t) 34%, #000), 0 0 26px color-mix(in srgb, var(--t) 50%, transparent); }
#arbre .ab-f-action.pret b { font-weight: 400; }
#arbre .ab-f-action.tient { transform: translateY(4px); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 1px 0 color-mix(in srgb, var(--t) 34%, #000), 0 0 34px color-mix(in srgb, var(--t) 70%, transparent); }
#arbre .ab-f-geste { text-align: left; white-space: nowrap; }
#arbre .ab-f-geste small { font-family: var(--font-mono, 'IBM Plex Mono', monospace); font-weight: 600; font-size: calc(9.5px * var(--ab-u, 1)); letter-spacing: 0.22em; opacity: 0.8; display: block; margin-bottom: 2px; }
#arbre .ab-f-action.rappel .ab-f-geste small { animation: ab-rappel 0.6s; }
@keyframes ab-rappel { 0%, 40%, 80% { opacity: 1; color: #fff; text-shadow: 0 0 10px #fff; } 20%, 60%, 100% { opacity: 0.8; } }
#arbre .ab-f-action.cher { color: #ffb37a; }
#arbre .ab-f-action.pleine { color: var(--t); text-shadow: 0 0 10px color-mix(in srgb, var(--t) 50%, transparent); }
#arbre .ab-f-action.refus { animation: ab-refus 0.36s; color: #ffc2bb; box-shadow: inset 0 0 0 2px #ff8f85, 0 4px 0 #04060a; }
#arbre .ab-f-action kbd { flex: none; min-width: 24px; height: 24px; padding: 0 6px; display: inline-grid; place-items: center; border-radius: 12px;
  background: #6dffb8; color: #06101a; font: inherit; font-size: calc(9.5px * var(--ab-u, 1)); text-shadow: none;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 2px 0 rgba(0, 0, 0, 0.55); }
#arbre .ab-f-action kbd.clavier { border-radius: 5px; background: #0b2238; color: #f2faff; }

/* la légende : le bandeau du bas du pupitre */
#arbre .ab-legende { position: relative; z-index: 2; background: linear-gradient(180deg, #19202a, #0c1016); border-top: 1px solid #36414f;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 -8px 20px rgba(0, 0, 0, 0.55); }

/* ---- l'entrée en scène : le plateau se cale, les branches poussent du cœur ---- */
#arbre.ab-entre .ab-plateau, #arbre.ab-entre .ab-lunette { animation: ab-cale 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; transform-origin: 0 0; }
#arbre.ab-entre .ab-coeur { animation: ab-eclot 0.5s 0.25s cubic-bezier(0.2, 1.4, 0.4, 1) backwards; transform-origin: 0 0; }
#arbre.ab-entre .ab-l { animation: ab-fondu 0.35s ease-out backwards; animation-delay: calc(var(--rang) * 85ms + 260ms); }
#arbre.ab-entre .ab-n-corps { animation: ab-eclot 0.42s cubic-bezier(0.2, 1.4, 0.4, 1) backwards; animation-delay: calc(var(--rang) * 85ms + 310ms); }
#arbre.ab-entre .ab-viseur { animation: ab-fondu 0.3s 0.8s backwards; }
#arbre.ab-entre .ab-fiche { animation: ab-glisse 0.5s 0.2s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
#arbre.ab-entre .ab-tete { animation: ab-fondu 0.5s backwards; }
@keyframes ab-cale { from { transform: rotate(-32deg) scale(1.05); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes ab-fondu { from { opacity: 0; } }
@keyframes ab-eclot { from { transform: scale(0.2); opacity: 0; } }
@keyframes ab-glisse { from { transform: translateX(26px); opacity: 0; } }

/* ---- l'écran étroit ou en hauteur : la fiche passe sous le plateau ---- */
@media (max-width: 860px), (max-aspect-ratio: 1/1) {
  #arbre .ab-ecran { grid-template-rows: auto minmax(0, 1fr) auto; }
  #arbre .ab-tete { position: static; padding: 12px 14px 4px; align-items: center; }
  #arbre .ab-titres small { display: none; }
  #arbre .ab-titres h2 { font-size: calc(15px * var(--ab-u, 1)); letter-spacing: 0.14em; }
  #arbre .ab-corps { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1.25fr) minmax(0, 1fr); }
  #arbre .ab-scene { justify-content: center; padding: 4px; }
  #arbre .ab-fiche { padding: 4px 10px 8px; }
  #arbre .ab-compte { display: none; }
  #arbre .ab-f-nom { grid-template-columns: 72px minmax(0, 1fr); }
  #arbre .ab-legende { flex-wrap: wrap; row-gap: 4px; }
}

@media (prefers-reduced-motion: reduce) {
  #arbre *, #arbre *::before, #arbre *::after { animation: none !important; transition: none !important; }
}
#arbre.ab-calme *, #arbre.ab-calme *::before, #arbre.ab-calme *::after { animation: none !important; transition: none !important; }
`
