// LES STYLES DE L'ARBRE DES MÉMOIRES — portés par l'écran, pas par
// index.html : tant que l'arbre n'a pas remplacé l'écran du cycle, il ne
// pèse rien sur la feuille du jeu (même parti que la carte, carteNeo/style.ts).
//
// Les tailles DANS le disque sont en unités du dessin (le disque fait 1000
// de côté) ; sur un Steam Deck, une unité vaut à peu près 0,7 px — d'où des
// nombres qui paraissent gros. Hors du disque, les textes suivent --ui comme
// partout dans le jeu.

export const STYLE = `
#arbre { position: fixed; inset: 0; z-index: 59; color: #d9ecf7; --ab-t: #63b7e6;
  font-family: var(--font-mono, 'IBM Plex Mono', ui-monospace, monospace);
  background:
    radial-gradient(ellipse 58% 70% at 40% 50%, color-mix(in srgb, var(--ab-t) 10%, transparent), transparent 70%),
    linear-gradient(rgba(150, 200, 235, 0.028) 1px, transparent 1px) 0 0 / 44px 44px,
    linear-gradient(90deg, rgba(150, 200, 235, 0.028) 1px, transparent 1px) 0 0 / 44px 44px,
    linear-gradient(180deg, #030812, #02050b);
  user-select: none; -webkit-user-select: none; }
#arbre[hidden] { display: none; }
#arbre .ab-ecran { position: absolute; inset: 0; display: grid; grid-template-rows: minmax(0, 1fr) auto; }

/* ---- la tête : POSÉE SUR la scène — le disque est rond, ses coins sont
   libres, et il gagne toute la hauteur de l'écran ---- */
#arbre .ab-tete { position: absolute; z-index: 3; top: 0; left: 0; right: 0; display: flex; align-items: center; gap: 22px; padding: 16px 22px 8px; pointer-events: none; }
#arbre .ab-tete button { pointer-events: auto; }
#arbre .ab-titres { display: flex; flex-direction: column; gap: 3px; margin-right: auto; min-width: 0; }
#arbre .ab-titres small { font-size: calc(10px * var(--ab-u, 1)); letter-spacing: 0.3em; color: #6f93ad; white-space: nowrap; }
#arbre .ab-titres h2 { margin: 0; font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400;
  font-size: calc(19px * var(--ab-u, 1)); letter-spacing: 0.22em; color: #f2faff; text-shadow: 0 0 22px rgba(99, 183, 230, 0.5); white-space: nowrap; }
#arbre .ab-compte { display: flex; flex-direction: column; gap: 6px; align-items: flex-end; }
#arbre .ab-compte span { font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(9.5px * var(--ab-u, 1)); letter-spacing: 0.2em; color: #8fb0c8; }
#arbre .ab-compte span b { font-weight: 400; color: #f2faff; font-size: calc(13px * var(--ab-u, 1)); }
#arbre .ab-compte i { display: block; width: 190px; height: 4px; border-radius: 2px; background: rgba(150, 200, 235, 0.14); overflow: hidden; }
#arbre .ab-compte i u { display: block; height: 100%; width: calc(var(--p, 0) * 100%); border-radius: 2px;
  background: linear-gradient(90deg, #63b7e6, #c6eeff); transition: width 0.6s cubic-bezier(0.3, 0.9, 0.3, 1); }
#arbre .ab-bourse { display: flex; align-items: center; gap: 12px; padding: 8px 16px; border-radius: 10px;
  border: 1px solid rgba(185, 164, 255, 0.4); background: linear-gradient(135deg, rgba(185, 164, 255, 0.14), rgba(185, 164, 255, 0.02)); }
#arbre .ab-bourse svg { width: 20px; height: 20px; color: #b9a4ff; filter: drop-shadow(0 0 6px #b9a4ff); }
#arbre .ab-bourse div { display: flex; flex-direction: column; gap: 1px; }
#arbre .ab-bourse span { font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(8.5px * var(--ab-u, 1)); letter-spacing: 0.22em; color: #b9a4ff; }
#arbre .ab-bourse b { font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(19px * var(--ab-u, 1));
  color: #f3efff; font-variant-numeric: tabular-nums; }
#arbre #arbre-fermer { flex: none; width: 36px; height: 36px; border-radius: 7px; background: rgba(20, 32, 46, 0.8);
  border: 1px solid rgba(150, 200, 235, 0.2); color: inherit; font: inherit; font-size: calc(14px * var(--ab-u, 1)); cursor: pointer; }
#arbre #arbre-fermer:hover { border-color: #a7ddf5; }

/* ---- le corps : le disque, puis la fiche ---- */
#arbre .ab-corps { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, calc(372px * var(--ab-k, 1))); min-height: 0; }
#arbre .ab-scene { min-width: 0; min-height: 0; display: flex; align-items: center; justify-content: flex-end; padding: 6px 4px 6px 12px; container-type: size; }
/* le disque est un carré, calé à droite contre la fiche : le titre tient
   dans le coin qu'il laisse en haut à gauche */
#arbre .ab-disque { position: relative; flex: none; width: min(100cqw, 100cqh); height: min(100cqw, 100cqh); }
#arbre .ab-disque > svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; touch-action: manipulation; }
#arbre .ab-scene text { font-family: var(--font-display, 'Michroma', sans-serif); }

/* le fond du disque */
#arbre .ab-anneau { fill: none; stroke: rgba(150, 200, 235, 0.075); stroke-width: 1; stroke-dasharray: 2 8; }
#arbre .ab-rayon { stroke: rgba(150, 200, 235, 0.1); stroke-width: 1; stroke-dasharray: 3 7; }
#arbre .ab-sect { opacity: 0.28; transition: opacity 0.35s; }
#arbre .ab-sect.actif { opacity: 1; }
#arbre .ab-sect.gele { fill: rgba(120, 140, 160, 0.05); }
#arbre .ab-givre { fill: none; stroke: rgba(170, 195, 215, 0.16); stroke-width: 1; stroke-dasharray: 1 6; opacity: 0; transition: opacity 0.4s; }
#arbre .ab-givre.gele { opacity: 1; }

/* ce qui flotte dans le projecteur : quelques poussières, lentes */
#arbre .ab-poussiere { fill: #a7ddf5; opacity: 0; animation: ab-flotte var(--d, 14s) ease-in-out var(--r, 0s) infinite; }
@keyframes ab-flotte { 0%, 100% { opacity: 0; transform: translate(0, 0); } 20% { opacity: var(--o, 0.5); } 50% { transform: translate(var(--dx), var(--dy)); opacity: var(--o, 0.5); } 80% { opacity: 0; } }

/* la lunette graduée */
#arbre .ab-lun-bague { fill: none; stroke: #071120; }
#arbre .ab-lun-bord { fill: none; stroke: rgba(150, 200, 235, 0.42); stroke-width: 1.4; }
#arbre .ab-lun-dehors { fill: none; stroke: rgba(150, 200, 235, 0.3); stroke-width: 1.2; }
#arbre .ab-lun-traits { fill: none; stroke: rgba(150, 200, 235, 0.42); }
#arbre .ab-lun-grands { fill: none; stroke: rgba(150, 200, 235, 0.7); }
#arbre .ab-lun-arc { fill: none; stroke: var(--t); stroke-width: 3.5; stroke-linecap: round; opacity: 0; transition: opacity 0.35s; }
#arbre .ab-lun-arc.actif { opacity: 1; }
#arbre .ab-lun-nom { font-size: 17px; letter-spacing: 5px; fill: color-mix(in srgb, var(--t) 55%, #5b7189); transition: fill 0.35s; }
#arbre .ab-lun-nom.actif { fill: var(--t); }
#arbre .ab-lun-nom .ab-lun-n { font-size: 13px; letter-spacing: 2px; fill: #8fb0c8; }
#arbre .ab-lun-nom.gele { fill: #56687a; }

/* les liens : un capillaire sombre, une veine, et ce qui y coule */
#arbre .ab-l-tube { fill: none; stroke: #050c17; stroke-width: 9; stroke-linecap: round; }
#arbre .ab-l-veine { fill: none; stroke: #1b2b3f; stroke-width: 2.2; stroke-linecap: round; transition: stroke 0.4s, stroke-width 0.4s; }
#arbre .ab-l.amorce .ab-l-veine { stroke: color-mix(in srgb, var(--t) 58%, #1b2b3f); stroke-dasharray: 4 6; animation: ab-file-10 1.5s linear infinite; }
#arbre .ab-l.coule .ab-l-veine { stroke: color-mix(in srgb, var(--t) 82%, #0a1727); stroke-width: 3; }
#arbre .ab-l-flux { fill: none; stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-dasharray: 2 22; opacity: 0; }
#arbre .ab-l.coule .ab-l-flux { opacity: 0.85; animation: ab-file-24 1.5s linear infinite; }
#arbre .ab-l.mystere .ab-l-veine { stroke: rgba(201, 154, 255, 0.4); stroke-dasharray: 2 6; }
#arbre .ab-l-comete { fill: none; stroke: #fff; stroke-width: 5; stroke-linecap: round; stroke-dasharray: 30 200; stroke-dashoffset: 30; opacity: 0;
  filter: drop-shadow(0 0 5px var(--t)); }
#arbre .ab-l-comete.va { opacity: 1; animation: ab-comete var(--dur, 0.24s) linear forwards; }
@keyframes ab-file-10 { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }
@keyframes ab-file-24 { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
@keyframes ab-comete { from { stroke-dashoffset: 30; } to { stroke-dashoffset: -100; } }

/* le cœur : le volume, et ce qu'il lui reste de mémoire */
#arbre .ab-coeur { cursor: pointer; }
#arbre .ab-coeur-halo { animation: ab-souffle 4.2s ease-in-out infinite; transform-origin: 0 0; }
#arbre .ab-coeur-lisere { fill: none; stroke: #a7ddf5; stroke-width: 2; }
#arbre .ab-coeur-reflet { fill: none; stroke: rgba(255, 255, 255, 0.4); stroke-width: 2.4; stroke-linecap: round; }
#arbre .ab-coeur-etoile { fill: #efe9ff; }
#arbre .ab-coeur-n { font-size: 27px; fill: #fff; text-anchor: middle; font-variant-numeric: tabular-nums; paint-order: stroke; stroke: rgba(4, 18, 31, 0.55); stroke-width: 3px; }
#arbre .ab-coeur.bat .ab-coeur-corps { animation: ab-bat 0.45s cubic-bezier(0.2, 1.5, 0.4, 1); transform-origin: 0 0; }
@keyframes ab-souffle { 0%, 100% { opacity: 0.55; transform: scale(0.94); } 50% { opacity: 1; transform: scale(1.05); } }
@keyframes ab-bat { 0% { transform: scale(1); } 35% { transform: scale(0.9); } 100% { transform: scale(1); } }

/* un nœud */
#arbre .ab-n { cursor: pointer; }
#arbre .ab-n-corps { transform-origin: 0 0; transition: transform 0.16s cubic-bezier(0.2, 0.9, 0.3, 1); }
#arbre .ab-n.vise .ab-n-corps { transform: scale(1.09); }
#arbre .ab-cible { fill: transparent; }
#arbre .ab-halo { opacity: 0; transition: opacity 0.45s; }
#arbre .ab-coque { fill: #0a1727; }
#arbre .ab-lisere { fill: none; stroke: #2a3d52; stroke-width: 1.6; stroke-linejoin: round; transition: stroke 0.35s, stroke-width 0.35s; }
#arbre .ab-reflet { fill: none; stroke: rgba(255, 255, 255, 0.16); stroke-width: 1.5; stroke-linecap: round; }
#arbre .ab-ico { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
#arbre .ab-ico-clair { color: #4d6279; transition: color 0.35s; }
#arbre .ab-ico-sombre { color: #04121f; stroke-width: 1.95; }
/* le bain : la mémoire monte dans le nœud rang après rang, et l'icône
   s'inverse là où elle trempe */
#arbre .ab-bain { clip-path: inset(calc((1 - var(--niveau, 0)) * 100%) 0 0 0); transition: clip-path 0.75s cubic-bezier(0.3, 0.9, 0.3, 1); }
#arbre .ab-bain-cadre { fill: none; stroke: none; }
#arbre .ab-badge { opacity: 0; transition: opacity 0.3s; }
#arbre .ab-badge-fond { fill: #060e1a; stroke: #3a4f66; stroke-width: 1.2; }
#arbre .ab-badge g { fill: none; stroke: #8097ad; color: #8097ad; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
#arbre .ab-badge-run { display: none; }
#arbre .ab-pip { fill: none; stroke: #1f3147; stroke-width: 5; stroke-linecap: round; transition: stroke 0.4s; }
#arbre .ab-pip.on { stroke: var(--t); }

#arbre .ab-n.s-pret .ab-lisere { stroke: var(--t); stroke-width: 2.5; }
#arbre .ab-n.s-pret .ab-ico-clair { color: var(--t); }
#arbre .ab-n.s-pret .ab-halo { opacity: 0.6; animation: ab-pouls 2.4s ease-in-out infinite; }
#arbre .ab-n.s-cher .ab-lisere { stroke: color-mix(in srgb, var(--t) 52%, #1a2a3c); stroke-width: 1.9; }
#arbre .ab-n.s-cher .ab-ico-clair { color: color-mix(in srgb, var(--t) 58%, #2a3d52); }
#arbre .ab-n.s-run .ab-lisere { stroke: color-mix(in srgb, var(--t) 70%, #1a2a3c); stroke-width: 1.9; stroke-dasharray: 5 5; }
#arbre .ab-n.s-run .ab-ico-clair { color: color-mix(in srgb, var(--t) 62%, #2a3d52); }
#arbre .ab-n.s-run .ab-badge, #arbre .ab-n.s-ferme .ab-badge { opacity: 1; }
#arbre .ab-n.s-run .ab-badge-run { display: inline; }
#arbre .ab-n.s-run .ab-badge-verrou { display: none; }
#arbre .ab-n.s-run .ab-badge-fond { stroke: color-mix(in srgb, var(--t) 70%, #1a2a3c); }
#arbre .ab-n.s-run .ab-badge g { stroke: var(--t); color: var(--t); }
/* « à venir » : le geste n'est pas construit. Il porte un CADENAS comme toute voie fermée (c'est
   la consigne : présent, sous clé, lisible), et un contour en pointillé fin le distingue de ce
   qu'un achat ouvrirait : ici, rien ne l'ouvre encore. Le glyphe reste lisible, on doit voir ce
   que le geste promet. */
#arbre .ab-n.s-avenir .ab-lisere { stroke: color-mix(in srgb, var(--t) 46%, #1a2a3c); stroke-width: 1.7; stroke-dasharray: 1.5 6; stroke-linecap: round; }
#arbre .ab-n.s-avenir .ab-ico-clair { color: color-mix(in srgb, var(--t) 52%, #2a3d52); }
#arbre .ab-n.s-avenir .ab-badge { opacity: 1; }
#arbre .ab-n.entame .ab-lisere { stroke: var(--t); stroke-width: 2.5; stroke-dasharray: none; }
#arbre .ab-n.entame .ab-halo { opacity: 0.5; }
#arbre .ab-n.s-pleine .ab-lisere { stroke: color-mix(in srgb, var(--t) 62%, #fff); }
#arbre .ab-n.s-pleine .ab-halo { opacity: 0.8; animation: none; }
#arbre .ab-n.s-mystere .ab-lisere { stroke: #c99aff; stroke-dasharray: 3 5; stroke-width: 1.8; }
#arbre .ab-n.s-mystere .ab-coque { fill: #150d25; }
#arbre .ab-n.s-mystere .ab-ico-clair { color: #c99aff; animation: ab-voile 3.6s ease-in-out infinite; }
#arbre .ab-n.s-mystere .ab-halo { opacity: 0.35; }
@keyframes ab-pouls { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.8; } }
@keyframes ab-voile { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }

#arbre .ab-n.eveil .ab-n-corps { animation: ab-eveil 0.6s cubic-bezier(0.2, 1.5, 0.4, 1); }
#arbre .ab-n.reveil .ab-n-corps { animation: ab-eveil 0.5s cubic-bezier(0.2, 1.5, 0.4, 1); }
#arbre .ab-n.refus .ab-n-corps { animation: ab-refus 0.36s; }
@keyframes ab-eveil { 0% { transform: scale(1); } 40% { transform: scale(1.22); } 100% { transform: scale(1); } }
@keyframes ab-refus { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 45% { transform: translateX(6px); } 70% { transform: translateX(-4px); } }

/* le viseur : il GLISSE d'un nœud à l'autre, et sa jauge se remplit tant qu'on tient */
#arbre .ab-viseur { color: var(--ab-t); pointer-events: none; transform: translate(var(--x, 0px), var(--y, 0px)) scale(var(--s, 1));
  transition: transform 0.17s cubic-bezier(0.2, 0.9, 0.3, 1), color 0.3s; }
#arbre .ab-viseur path { fill: none; stroke: color-mix(in srgb, currentColor 55%, #fff); stroke-width: 3.6; stroke-linecap: round; }
#arbre .ab-viseur-tour { transform-origin: 0 0; animation: ab-tour 9s linear infinite; }
#arbre .ab-viseur circle { fill: none; stroke: #fff; stroke-width: 4.5; stroke-linecap: round; stroke-dasharray: 100; stroke-dashoffset: calc(100 - var(--tenue, 0) * 100);
  transform: rotate(-90deg); transform-origin: 0 0; opacity: calc(var(--tenue, 0) * 4); filter: drop-shadow(0 0 4px currentColor); }
@keyframes ab-tour { to { transform: rotate(360deg); } }

/* ce qui jaillit quand une mémoire se tisse */
#arbre .ab-fx-onde { fill: none; stroke: var(--t); stroke-width: 3; transform-origin: 0 0; animation: ab-onde 0.75s cubic-bezier(0.2, 0.7, 0.3, 1) forwards; }
#arbre .ab-fx-onde.b { animation-delay: 0.12s; stroke: #fff; stroke-width: 1.5; opacity: 0; }
#arbre .ab-fx-goutte { fill: var(--t); animation: ab-goutte 0.7s cubic-bezier(0.15, 0.7, 0.3, 1) forwards; }
@keyframes ab-onde { 0% { transform: scale(0.9); opacity: 1; } 100% { transform: scale(2.7); opacity: 0; } }
@keyframes ab-goutte { 0% { transform: translate(0, 0) scale(1); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(0.2); opacity: 0; } }

/* ---- la fiche ---- */
#arbre .ab-fiche { --t: var(--ab-t); display: flex; flex-direction: column; gap: 12px; padding: calc(86px * var(--ab-k, 1)) 22px 14px 10px; min-height: 0; overflow: auto; }
#arbre .ab-f-carte { position: relative; display: flex; flex-direction: column; gap: 11px; padding: 16px 18px 16px;
  background: linear-gradient(165deg, rgba(14, 26, 44, 0.92), rgba(5, 10, 20, 0.92));
  border: 1px solid color-mix(in srgb, var(--t) 42%, transparent); border-left: 3px solid var(--t);
  clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%);
  box-shadow: inset 0 0 40px color-mix(in srgb, var(--t) 7%, transparent); transition: border-color 0.3s; }
#arbre .ab-f-tete { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
#arbre .ab-f-famille { display: flex; align-items: center; gap: 8px; font-family: var(--font-display, 'Michroma', sans-serif);
  font-size: calc(9.5px * var(--ab-u, 1)); letter-spacing: 0.2em; color: var(--t); }
#arbre .ab-f-famille svg { width: 16px; height: 16px; }
#arbre .ab-f-famille svg path { fill: color-mix(in srgb, var(--t) 25%, transparent); stroke: var(--t); stroke-width: 6; stroke-linejoin: round; }
#arbre .ab-f-etat { font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(8.5px * var(--ab-u, 1)); letter-spacing: 0.14em;
  padding: 4px 8px; border-radius: 3px; border: 1px solid currentColor; color: #7f9cb0; white-space: nowrap; }
#arbre .ab-f-etat.e-pleine { color: #06131f; background: var(--t); border-color: var(--t); }
#arbre .ab-f-etat.e-pret { color: #6dffb8; }
#arbre .ab-f-etat.e-cher { color: #ffb37a; }
#arbre .ab-f-etat.e-run { color: var(--t); border-style: dashed; }
#arbre .ab-f-etat.e-avenir { color: #8fa7bf; border-style: dotted; }
#arbre .ab-f-etat.e-mystere { color: #c99aff; border-style: dashed; }
#arbre .ab-f-nom { display: grid; grid-template-columns: calc(78px * var(--ab-k, 1)) minmax(0, 1fr); gap: 14px; align-items: center; }
#arbre .ab-f-nom > svg { width: 100%; aspect-ratio: 1; overflow: visible; }
#arbre .ab-f-nom h3 { margin: 0; font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400;
  font-size: calc(15px * var(--ab-u, 1)); line-height: 1.3; letter-spacing: 0.08em; color: #fff; overflow-wrap: anywhere; }
#arbre .ab-f-nom p { margin: 5px 0 0; font-size: calc(11px * var(--ab-u, 1)); letter-spacing: 0.12em; color: var(--t); }
#arbre .ab-f-desc { margin: 0; font-size: calc(12.5px * var(--ab-u, 1)); line-height: 1.55; color: #c2d6e6; min-height: calc(3.1em * 1); }
#arbre .ab-f-rangs { display: flex; gap: 6px; }
#arbre .ab-f-rangs span { flex: 1; display: flex; flex-direction: column; gap: 3px; padding: 7px 8px 6px; border-radius: 4px;
  border: 1px solid rgba(150, 200, 235, 0.14); background: rgba(120, 170, 220, 0.04); }
#arbre .ab-f-rangs span small { font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(8px * var(--ab-u, 1)); letter-spacing: 0.16em; color: #6b859b; }
#arbre .ab-f-rangs span b { font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(12px * var(--ab-u, 1)); color: #8fa7bf; }
#arbre .ab-f-rangs span.on { border-color: var(--t); background: color-mix(in srgb, var(--t) 22%, transparent); }
#arbre .ab-f-rangs span.on small, #arbre .ab-f-rangs span.on b { color: #fff; }
#arbre .ab-f-rangs span.suite { border-color: color-mix(in srgb, var(--t) 60%, transparent); border-style: dashed; }
#arbre .ab-f-rangs span.suite b { color: var(--t); }
#arbre .ab-f-paliers { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; }
#arbre .ab-f-paliers li { display: grid; grid-template-columns: 22px minmax(0, 1fr) auto; gap: 9px; align-items: center; padding: 7px 10px;
  border-radius: 4px; border: 1px solid rgba(150, 200, 235, 0.14); background: rgba(120, 170, 220, 0.04);
  font-size: calc(11.5px * var(--ab-u, 1)); line-height: 1.4; color: #8fa7bf; }
#arbre .ab-f-paliers small { font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(9px * var(--ab-u, 1)); color: #6b859b; text-align: center; }
#arbre .ab-f-paliers b { font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(11px * var(--ab-u, 1)); }
#arbre .ab-f-paliers li.on { border-color: var(--t); background: color-mix(in srgb, var(--t) 20%, transparent); color: #f2faff; }
#arbre .ab-f-paliers li.on small, #arbre .ab-f-paliers li.on b { color: #fff; }
#arbre .ab-f-paliers li.suite { border-color: color-mix(in srgb, var(--t) 60%, transparent); border-style: dashed; color: #c2d6e6; }
#arbre .ab-f-paliers li.suite b { color: var(--t); }
#arbre .ab-f-cond { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; }
#arbre .ab-f-cond li { display: flex; gap: 9px; align-items: baseline; font-size: calc(11.5px * var(--ab-u, 1)); line-height: 1.4; color: #9cb6cf; }
#arbre .ab-f-cond li i { flex: none; width: 1.1em; font-style: normal; text-align: center; color: #56687a; }
#arbre .ab-f-cond li b { font-weight: 600; color: #e6f3ff; letter-spacing: 0.04em; }
#arbre .ab-f-cond li.ok i { color: #6dffb8; }
#arbre .ab-f-cond li.non i { color: #ff8f85; }
#arbre .ab-f-cond li.non b { color: #ffc2bb; }
#arbre .ab-f-action { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; gap: 10px;
  min-height: 46px; padding: 8px 14px; border-radius: 6px; border: 1px solid rgba(150, 200, 235, 0.18); background: rgba(120, 170, 220, 0.05);
  color: #7f9cb0; font-family: var(--font-display, 'Michroma', sans-serif); font-size: calc(10.5px * var(--ab-u, 1)); letter-spacing: 0.14em;
  line-height: 1.5; text-align: center; cursor: default; touch-action: none; }
#arbre .ab-f-action > * { position: relative; }
#arbre .ab-f-action > u { position: absolute; inset: 0; width: calc(var(--tenue, 0) * 100%); background: color-mix(in srgb, var(--t) 85%, #fff); text-decoration: none; }
#arbre .ab-f-action.pret { cursor: pointer; color: #f2faff; border-color: var(--t);
  background: linear-gradient(180deg, color-mix(in srgb, var(--t) 30%, transparent), color-mix(in srgb, var(--t) 12%, transparent));
  box-shadow: 0 0 22px color-mix(in srgb, var(--t) 28%, transparent); }
#arbre .ab-f-action.pret b { font-weight: 400; color: #fff; }
#arbre .ab-f-geste { text-align: left; white-space: nowrap; }
#arbre .ab-f-geste small { font-family: var(--font-mono, 'IBM Plex Mono', monospace); font-size: calc(9.5px * var(--ab-u, 1)); letter-spacing: 0.22em; opacity: 0.75; display: block; margin-bottom: 3px; }
#arbre .ab-f-action.tient { color: #04121f; }
#arbre .ab-f-action.rappel .ab-f-geste small { animation: ab-rappel 0.6s; }
@keyframes ab-rappel { 0%, 40%, 80% { opacity: 1; color: #fff; text-shadow: 0 0 10px #fff; } 20%, 60%, 100% { opacity: 0.75; } }
#arbre .ab-f-action.cher { color: #ffb37a; border-color: rgba(255, 179, 122, 0.4); }
#arbre .ab-f-action.pleine { color: var(--t); border-color: color-mix(in srgb, var(--t) 45%, transparent); }
#arbre .ab-f-action.refus { animation: ab-refus 0.36s; border-color: #ff8f85; color: #ffc2bb; }
#arbre .ab-f-action kbd { min-width: 22px; height: 22px; padding: 0 6px; display: inline-grid; place-items: center; border-radius: 11px;
  background: #6dffb8; color: #06101a; font: inherit; font-size: calc(9px * var(--ab-u, 1)); box-shadow: 0 2px 0 rgba(0, 0, 0, 0.5); }
#arbre .ab-f-action kbd.clavier { border-radius: 5px; background: rgba(150, 200, 235, 0.2); color: #f2faff; border: 1px solid rgba(255, 255, 255, 0.2); }

/* les quatre branches, en pied de fiche : où l'on en est, et un saut d'un geste */
#arbre .ab-f-branches { display: grid; gap: 6px; margin-top: auto; }
#arbre .ab-f-branches h4 { margin: 4px 0 2px; display: flex; justify-content: space-between; align-items: center; font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400;
  font-size: calc(8.5px * var(--ab-u, 1)); letter-spacing: 0.22em; color: #6f93ad; }
#arbre .ab-br { --t: #63b7e6; display: grid; grid-template-columns: 18px minmax(0, 1fr) auto; gap: 4px 10px; align-items: center; padding: 8px 12px;
  border-radius: 6px; border: 1px solid rgba(150, 200, 235, 0.12); background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer;
  transition: border-color 0.25s, background 0.25s; }
#arbre .ab-br svg { width: 18px; height: 18px; }
#arbre .ab-br svg path { fill: color-mix(in srgb, var(--t) 22%, transparent); stroke: var(--t); stroke-width: 6; stroke-linejoin: round; }
#arbre .ab-br b { font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(10px * var(--ab-u, 1)); letter-spacing: 0.18em; color: #c2d6e6; }
#arbre .ab-br em { font-style: normal; font-size: calc(11px * var(--ab-u, 1)); color: #8fa7bf; font-variant-numeric: tabular-nums; }
#arbre .ab-br em.prets { color: #6dffb8; }
#arbre .ab-br i { grid-column: 1 / -1; height: 3px; border-radius: 2px; background: rgba(150, 200, 235, 0.12); overflow: hidden; }
#arbre .ab-br i u { display: block; height: 100%; width: calc(var(--p, 0) * 100%); background: var(--t); border-radius: 2px; transition: width 0.6s cubic-bezier(0.3, 0.9, 0.3, 1); }
#arbre .ab-br:hover { border-color: color-mix(in srgb, var(--t) 50%, transparent); }
#arbre .ab-br.actif { border-color: var(--t); background: linear-gradient(90deg, color-mix(in srgb, var(--t) 16%, transparent), transparent); box-shadow: inset 3px 0 0 var(--t); }
#arbre .ab-br.actif b { color: #fff; }
#arbre .ab-br.gele b, #arbre .ab-br.gele em { color: #56687a; }

/* ---- l'entrée en scène : la lunette se cale, les branches poussent du cœur ---- */
#arbre.ab-entre .ab-lunette { animation: ab-cale 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; transform-origin: 0 0; }
#arbre.ab-entre .ab-fond { animation: ab-fondu 0.6s ease-out backwards; }
#arbre.ab-entre .ab-coeur { animation: ab-eclot 0.5s cubic-bezier(0.2, 1.4, 0.4, 1) backwards; transform-origin: 0 0; }
#arbre.ab-entre .ab-l { animation: ab-fondu 0.35s ease-out backwards; animation-delay: calc(var(--rang) * 85ms + 60ms); }
#arbre.ab-entre .ab-n-corps { animation: ab-eclot 0.42s cubic-bezier(0.2, 1.4, 0.4, 1) backwards; animation-delay: calc(var(--rang) * 85ms + 110ms); }
#arbre.ab-entre .ab-viseur { animation: ab-fondu 0.3s 0.6s backwards; }
#arbre.ab-entre .ab-fiche { animation: ab-glisse 0.5s 0.15s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
#arbre.ab-entre .ab-tete { animation: ab-fondu 0.5s backwards; }
@keyframes ab-cale { from { transform: rotate(-38deg) scale(1.06); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes ab-fondu { from { opacity: 0; } }
@keyframes ab-eclot { from { transform: scale(0.2); opacity: 0; } }
@keyframes ab-glisse { from { transform: translateX(26px); opacity: 0; } }

/* ---- l'écran étroit ou en hauteur : la fiche passe sous le disque ---- */
@media (max-width: 860px), (max-aspect-ratio: 1/1) {
  #arbre .ab-ecran { grid-template-rows: auto minmax(0, 1fr) auto; }
  #arbre .ab-tete { position: static; padding: 12px 14px 4px; }
  #arbre .ab-corps { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1.25fr) minmax(0, 1fr); }
  #arbre .ab-scene { justify-content: center; padding: 4px; }
  #arbre .ab-fiche { padding: 6px 14px 10px; }
  #arbre .ab-compte { display: none; }
  /* Écran étroit : les quatre branches passent en deux colonnes sous la fiche, sinon la liste
     tombait sous la légende et la dernière ne se lisait plus. */
  #arbre .ab-f-branches { grid-template-columns: 1fr 1fr; margin-top: 4px; }
  #arbre .ab-f-branches h4 { display: none; }
  #arbre .ab-legende { flex-wrap: wrap; row-gap: 4px; }
}

@media (prefers-reduced-motion: reduce) {
  #arbre *, #arbre *::before, #arbre *::after { animation: none !important; transition: none !important; }
}
#arbre.ab-calme *, #arbre.ab-calme *::before, #arbre.ab-calme *::after { animation: none !important; transition: none !important; }
`
