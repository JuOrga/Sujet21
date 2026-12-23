// LES STYLES DE L'ARBRE DES MÉMOIRES : portés par l'écran, pas par index.html.
//
// CE QUI EST RENDU ET CE QUI EST DESSINÉ. Le pupitre, le plateau, les
// alvéoles et le cadre de la fiche sont des images (tools/images/blender/) :
// de l'acier, du verre, de la lumière. La feuille ne pose dessus que ce qui
// change, avec des matières pleines et des reliefs. Jamais de dégradé plat en
// guise d'objet : le premier jet de l'arbre ressemblait à une page web.
//
// Les tailles DANS le plateau sont en unités du dessin (1200 × 1000) ; sur un
// Steam Deck, une unité vaut à peu près 0,7 px, d'où des nombres qui
// paraissent gros. Hors du plateau, les textes suivent --ui (--ab-u).

import type { LookId } from './looks'

const BASE = `
/* 60 : au-dessus de l'étal de l'Aîné (59), qui l'ouvre et reste dessous */
#arbre { position: fixed; inset: 0; z-index: 60; color: #d9ecf7; --t: #63b7e6; background: #05080d;
  font-family: var(--font-mono, 'IBM Plex Mono', ui-monospace, monospace); user-select: none; -webkit-user-select: none; }
#arbre[hidden], #arbre [hidden] { display: none !important; }
#arbre .ab-pupitre { position: absolute; inset: 0; background: #0a0e14 url(/assets/arbre/pupitre.webp) center / cover no-repeat; }
#arbre .ab-ecran { position: absolute; inset: 0; display: grid;
  grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr) minmax(300px, calc(372px * var(--ab-k, 1))); column-gap: 14px; }
#arbre .ab-ecran > .ab-tete, #arbre .ab-ecran > .ab-legende { grid-column: 1 / -1; }

/* ---- la tête ---- */
#arbre .ab-tete { display: flex; align-items: center; gap: 16px; padding: 12px 22px 8px; }
#arbre .ab-titres { margin-right: auto; min-width: 0; }
#arbre h2 { margin: 0; font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(20px * var(--ab-u, 1)); letter-spacing: 0.18em; color: #eef6fd; white-space: nowrap; text-shadow: 0 2px 0 #000; }
#arbre .ab-compte { margin: 0; font-size: calc(12px * var(--ab-u, 1)); letter-spacing: 0.1em; color: #8a9db0; white-space: nowrap; }
#arbre .ab-compte b { color: #f2faff; font-size: calc(15px * var(--ab-u, 1)); }
#arbre .ab-bourse { display: flex; align-items: center; gap: 10px; padding: 7px 14px; border-radius: 7px; background: #05070c; border: 2px solid #3a4554; border-bottom-color: #1a2029; box-shadow: inset 0 3px 8px #000, 0 3px 0 #0008; }
#arbre .ab-bourse svg { width: 18px; height: 18px; color: #cdbcff; }
#arbre .ab-bourse span { font-size: calc(10px * var(--ab-u, 1)); letter-spacing: 0.18em; color: #9a8ad0; }
#arbre .ab-bourse b { font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(18px * var(--ab-u, 1)); color: #efe8ff; font-variant-numeric: tabular-nums; }
#arbre #arbre-fermer { flex: none; width: 44px; height: 44px; border: 0; border-radius: 8px; color: #c9d6e2; font: inherit; font-size: calc(14px * var(--ab-u, 1)); cursor: pointer;
  background: #2f3947; box-shadow: inset 0 1px 0 #fff4, inset 0 -2px 0 #0006, 0 4px 0 #080b10; }
#arbre #arbre-fermer:hover { color: #fff; background: #3d4a5b; }
#arbre #arbre-fermer:active { transform: translateY(3px); box-shadow: inset 0 1px 0 #fff4, 0 1px 0 #080b10; }
/* les outils du concepteur : des étiquettes en pointillé, ils ne font pas partie du jeu */
#arbre .ab-outil { display: none; flex: none; padding: 7px 10px; border-radius: 6px; border: 1px dashed rgba(255, 201, 142, 0.55); background: #0b0f16; color: #d9b98a; font: inherit; font-size: calc(10px * var(--ab-u, 1)); letter-spacing: 0.1em; cursor: pointer; }
body.concepteur #arbre .ab-outil:not([hidden]) { display: inline-block; }
#arbre .ab-outil:hover { border-style: solid; color: #ffd9a8; }

/* ---- le plateau ---- */
#arbre .ab-scene { container-type: size; display: flex; overflow: auto; scrollbar-width: none; overscroll-behavior: contain; }
#arbre .ab-scene::-webkit-scrollbar { display: none; }
/* sous 660 unités de large les noms ne se lisent plus : il défile, et le nœud visé reste en vue */
#arbre .ab-plateau { position: relative; flex: none; margin: auto; width: max(660px, min(100cqw, 120cqh)); aspect-ratio: 1.2; }
#arbre .ab-plateau > * { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
#arbre .ab-plateau > svg { overflow: visible; }
#arbre .ab-plateau path { fill: none; }
#arbre .ab-plateau text { text-anchor: middle; pointer-events: none; }
#arbre .ab-terr text { font: 30px var(--font-display, 'Michroma', sans-serif); letter-spacing: 0.16em; fill: #ffffff3d; }
#arbre .ab-axes text { font: 13.5px var(--font-display, 'Michroma', sans-serif); letter-spacing: 0.2em; fill: #9db6cc; dominant-baseline: middle; }
/* une frontière s'allume quand on sait la passer */
#arbre .ab-front path { stroke-linecap: round; }
#arbre .ab-front .veine { stroke: #0a1017; stroke-width: 6; }
#arbre .ab-front .lueur, #arbre .ab-front .file { opacity: 0; }
#arbre .ab-front.on .veine { stroke: #a78cff; }
#arbre .ab-front.on .lueur { opacity: 0.26; stroke: #a78cff; stroke-width: 22; }
#arbre .ab-front.on .file { opacity: 0.9; stroke: #fff; stroke-width: 3; stroke-dasharray: 2 26; animation: ab-file 2s linear infinite; }
@keyframes ab-file { from { stroke-dashoffset: 28; } }
/* une conduite : son ombre, son acier, sa gorge, ce qui y coule, et la mémoire qui passe */
#arbre .ab-lien path { stroke-linecap: round; }
#arbre .ab-lien .ombre { stroke: #0007; stroke-width: 13; transform: translate(3px, 5px); }
#arbre .ab-lien .tube { stroke: #5a6980; stroke-width: 9; }
#arbre .ab-lien .gorge { stroke: #060a10; stroke-width: 5; }
#arbre .ab-lien .veine { stroke: none; }
#arbre .ab-lien.on .veine { stroke: color-mix(in srgb, var(--t) 82%, #fff); stroke-width: 3.4; }
#arbre .ab-lien.amorce .veine { stroke: var(--t); stroke-width: 2.6; stroke-dasharray: 5 8; animation: ab-file 1.6s linear infinite; }
#arbre .ab-lien .comete { stroke: #fff; stroke-width: 7; stroke-dasharray: 24 200; stroke-dashoffset: 24; opacity: 0; }
#arbre .ab-lien .comete.va { opacity: 1; animation: ab-comete var(--dur, 260ms) linear both; }
@keyframes ab-comete { to { stroke-dashoffset: -100; } }

/* ---- un nœud ---- */
#arbre .ab-n { cursor: pointer; }
#arbre .ab-touche { fill: transparent; }
#arbre .ab-halo { opacity: 0; }
#arbre .e-su .ab-halo { opacity: 0.42; }
#arbre .e-pret .ab-halo { opacity: 0.4; animation: ab-pouls 2.2s ease-in-out infinite; }
@keyframes ab-pouls { 50% { opacity: 0.85; } }
#arbre .ab-corps { transition: transform 0.16s cubic-bezier(0.2, 0.9, 0.3, 1); }
#arbre .ab-n:hover .ab-corps, #arbre .ab-n.vise .ab-corps { transform: scale(1.09); }
#arbre .ab-n.eveil .ab-corps { animation: ab-eveil 0.6s cubic-bezier(0.2, 1.5, 0.4, 1); }
@keyframes ab-eveil { 40% { transform: scale(1.35); } }
#arbre .ab-n.refus .ab-corps { animation: ab-refus 0.3s ease; }
@keyframes ab-refus { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
#arbre .ab-ico { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; color: #7e90a4; }
#arbre .ab-ico path { fill: none; }
#arbre .ab-ico.plein { color: #06243d; stroke-width: 2.4; }
#arbre .e-pret .ab-ico, #arbre .e-gagne .ab-ico { color: color-mix(in srgb, var(--t) 80%, #fff); }
#arbre .e-cher .ab-ico { color: color-mix(in srgb, var(--t) 65%, #46566a); }
#arbre .e-voile .ab-ico { color: #ecd9ff; }
#arbre .ab-nom, #arbre .ab-prix { font: 600 17px var(--font-mono, monospace); fill: #cfdeec; paint-order: stroke; stroke: #060b12; stroke-width: 5px; stroke-linejoin: round; }
#arbre .e-su .ab-nom, #arbre .vise .ab-nom { fill: #fff; }
#arbre .e-voile .ab-nom { fill: #d9c2ff; }
#arbre .ab-prix { fill: #c9b8ff; }
#arbre .e-pret .ab-prix { fill: #6dffb8; }
/* le geste en main : une couronne de points */
#arbre .ab-main { fill: none; stroke: #fff; stroke-width: 3.4; stroke-dasharray: 3 7; stroke-linecap: round; }
#arbre .ab-viseur { pointer-events: none; }
#arbre .ab-viseur path { stroke: #fff; stroke-width: 3.4; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 0 5px var(--t)); }

/* ---- la fiche ---- */
#arbre .ab-fiche { display: flex; flex-direction: column; gap: calc(9px * var(--ab-k, 1)); min-height: 0; margin: 0 18px 10px 0; padding: 2px 4px; overflow: hidden auto; scrollbar-width: none;
  border: calc(25px * var(--ab-k, 1)) solid transparent; border-image: url(/assets/arbre/cadre.webp) 74 fill / calc(29px * var(--ab-k, 1)) stretch; }
#arbre .ab-fiche p, #arbre .ab-fiche h3 { margin: 0; }
#arbre .ab-f-tete { display: flex; justify-content: space-between; gap: 10px; font-size: calc(12px * var(--ab-u, 1)); letter-spacing: 0.08em; color: var(--t); }
#arbre [data-f='etat'] { color: #9db0c3; }
#arbre .e-pret [data-f='etat'] { color: #6dffb8; }
#arbre .e-su [data-f='etat'] { color: var(--t); }
#arbre .ab-f-nom { display: grid; grid-template-columns: calc(66px * var(--ab-k, 1)) 1fr; gap: 8px; align-items: center; }
#arbre .ab-f-nom svg { width: 100%; display: block; }
#arbre .ab-f-nom h3 { font-family: var(--font-display, 'Michroma', sans-serif); font-weight: 400; font-size: calc(17px * var(--ab-u, 1)); line-height: 1.25; color: #fff; overflow-wrap: anywhere; }
#arbre [data-f='film'] { flex: none; display: block; width: 100%; aspect-ratio: 420 / 190; border-radius: 6px; background: #0c131c; box-shadow: 0 0 0 2px #04070b, 0 0 0 3px #4a586a; }
#arbre .ab-f-textes { display: grid; gap: calc(6px * var(--ab-k, 1)); }
#arbre [data-f='acte'] { font-size: calc(12px * var(--ab-u, 1)); letter-spacing: 0.06em; color: var(--t); }
#arbre [data-f='dit'] { font-size: calc(14.5px * var(--ab-u, 1)); line-height: 1.4; color: #fff; }
#arbre [data-f='plus'] { font-size: calc(12.5px * var(--ab-u, 1)); line-height: 1.45; color: #aebfd0; }
#arbre .ab-f-action { position: relative; overflow: hidden; flex: none; margin-top: auto; min-height: 46px; padding: 6px 14px; border: 0; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 12px;
  background: #212a36; box-shadow: inset 0 1px 0 #fff2, 0 4px 0 #04060a; color: #a3b4c5; font: inherit; font-size: calc(13px * var(--ab-u, 1)); font-weight: 600; letter-spacing: 0.04em; text-align: center; cursor: default; }
#arbre .a-su { color: var(--t); }
#arbre .a-pret, #arbre .a-prendre { cursor: pointer; color: #04192b; background: color-mix(in srgb, var(--t) 82%, #fff); box-shadow: inset 0 1px 0 #fffc, 0 5px 0 color-mix(in srgb, var(--t) 34%, #000); }
#arbre .ab-f-action small { display: block; font-size: 0.78em; font-weight: 400; }
#arbre .ab-f-action > * { position: relative; }
/* la jauge : elle se remplit tant qu'on tient */
#arbre .ab-f-action u { position: absolute; inset: 0; background: #6dffb8; transform-origin: left; transform: scaleX(var(--tenue, 0)); }
#arbre .ab-f-action kbd { min-width: 24px; height: 24px; display: grid; place-items: center; border-radius: 12px; background: #04192b; color: #fff; font: inherit; }
#arbre .ab-f-action.rappel small { animation: ab-rappel 0.35s ease 2; }
@keyframes ab-rappel { 50% { opacity: 0.15; } }
#arbre .ab-f-action.refus { animation: ab-refus 0.3s ease; }

/* ---- les trois gestes en main ---- */
#arbre .ab-mains { flex: none; }
#arbre .ab-mains > p { font-size: calc(11px * var(--ab-u, 1)); letter-spacing: 0.14em; color: #9db0c3; margin-bottom: 5px; }
#arbre .ab-mains > div { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
#arbre .ab-mains button { display: grid; justify-items: center; align-content: start; padding: 4px 3px 7px; border: 0; border-radius: 7px; background: #04070b; box-shadow: inset 0 2px 5px #000, 0 1px 0 #a0c4e022; font: inherit; color: inherit; cursor: pointer; }
#arbre .ab-mains button:disabled { cursor: default; }
#arbre .ab-mains svg { width: calc(46px * var(--ab-k, 1)); height: calc(46px * var(--ab-k, 1)); }
#arbre .ab-mains small { font-size: calc(10.5px * var(--ab-u, 1)); color: var(--t); }
#arbre .ab-mains b { font-size: calc(11px * var(--ab-u, 1)); line-height: 1.25; color: #fff; }
#arbre .ab-mains button:disabled b { color: #7c8d9f; font-weight: 400; }

/* ---- l'entrée ---- */
#arbre.ab-entre .ab-plateau { animation: ab-entre 0.35s ease-out; }
#arbre.ab-entre .ab-fiche { animation: ab-entre 0.35s ease-out; }
@keyframes ab-entre { from { opacity: 0; transform: translateY(14px); } }

/* ---- un écran bas et large (téléphone couché) : la fiche garde l'essentiel ---- */
@media (max-height: 560px) {
  #arbre .ab-tete { padding: 6px 14px 4px; }
  #arbre .ab-legende { display: none; }
  #arbre .ab-fiche { border-width: 14px; border-image-width: 17px; margin-bottom: 6px; }
  #arbre [data-f='film'] { display: none; }
}
/* ---- un écran étroit (téléphone debout) : la fiche passe dessous ---- */
@media (max-width: 760px) {
  #arbre .ab-ecran { grid-template: auto minmax(0, 1fr) minmax(0, 1.1fr) / minmax(0, 1fr); }
  #arbre .ab-legende, #arbre .ab-compte { display: none; }
  #arbre .ab-tete { gap: 10px; padding: 10px 12px 6px; }
  #arbre h2 { font-size: 15px; letter-spacing: 0.08em; }
  #arbre .ab-bourse span { display: none; }
  #arbre .ab-fiche { margin: 0 8px 8px; }
  /* le bouton reste sous le pouce pendant qu'on fait défiler le texte */
  #arbre .ab-f-action { position: sticky; bottom: 0; z-index: 1; }
}
#arbre.ab-calme *, #arbre.ab-calme { animation: none !important; transition: none !important; }
@media (prefers-reduced-motion: reduce) { #arbre * { animation: none !important; transition: none !important; } }
`

/** Ce que chaque look change. « # » y tient lieu de « #arbre[data-look=…] ». */
const PAR_LOOK: Readonly<Record<LookId, string>> = {
  cuve: '',
  goutte: `
# .ab-pupitre { background: #04060d; }
# .ab-fiche { border: 1.5px solid #a5e4ff8c; border-image: none; border-radius: 40px; padding: 22px; background: #0a2440; box-shadow: inset 0 0 34px #63c7ff4d, inset 10px 12px 22px -12px #e6f8ffa6; }
# [data-f='film'], # .ab-f-action, # .ab-mains button { border-radius: 18px; }
# [data-f='film'] { box-shadow: 0 0 0 1.5px #a5e4ff66; }
# .ab-mains button { background: #04101f99; box-shadow: inset 0 0 12px #63c7ff33; }
# .ab-lien .ombre, # .ab-lien .tube, # .ab-front .veine { stroke: none; }
# .ab-lien .gorge { stroke: #bfeaff5c; stroke-width: 4; }
# .ab-lien.on .veine { stroke-width: 5; }
# .ab-front.on .veine { stroke: #cfc4ff; stroke-width: 4; }`,
  ciel: `
# .ab-pupitre { background: #0a4460; }
# .ab-fiche { border: 0; border-image: none; border-radius: 20px; padding: 20px; background: #f6fbfd; }
# .ab-fiche h3, # [data-f='dit'], # .ab-mains b { color: #0b2c40; }
# [data-f='plus'] { color: #3d5f72; }
# [data-f='etat'], # .ab-mains > p { color: #527080; }
# .e-pret [data-f='etat'] { color: #0b7a4b; }
# .ab-mains button { background: #e3eff4; box-shadow: none; border-radius: 14px; }
# .ab-mains button:disabled b { color: #6b8795; }
# [data-f='film'] { box-shadow: none; border-radius: 14px; }
# .ab-f-action { border-radius: 14px; background: #dbe9ef; color: #3d5f72; box-shadow: none; }
# .a-su { color: var(--t); }
# .a-pret, # .a-prendre { background: var(--t); color: #fff; }
# .ab-nom, # .e-su .ab-nom, # .vise .ab-nom { fill: #0a2b3f; stroke: #fbfeff; stroke-width: 6.5px; }
# .ab-prix { fill: #4b33b8; stroke: #fbfeff; stroke-width: 6px; }
# .e-pret .ab-prix { fill: #08703f; }
# .e-voile .ab-nom { fill: #6a3a9c; }
# .ab-terr text { fill: #0a2b3f; opacity: 0.42; }
# .ab-axes text { fill: #0a2b3f; paint-order: stroke; stroke: #ffffffb3; stroke-width: 5px; }
# .ab-lien .ombre { stroke: #04263a4d; stroke-width: 9; }
# .ab-lien .tube { stroke: #fff; stroke-width: 8; }
# .ab-lien .gorge { stroke: #c5d6de; stroke-width: 3.4; }
# .ab-lien.on .veine { stroke: var(--t); stroke-width: 4; }
# .ab-front .veine { stroke: #fff; stroke-width: 3; stroke-dasharray: 1 9; }
# .ab-front.on .veine { stroke: #6a52e0; stroke-width: 6; stroke-dasharray: none; }
# .ab-front.on .lueur { opacity: 0.8; stroke: #fff; stroke-width: 12; }
# .ab-n .ab-ico { color: #d6edf6; }
# .ab-n .ab-ico.plein { color: #052437; }
# .ab-viseur path { stroke: #ff5a1f; stroke-width: 4.4; filter: none; }
# .ab-main { stroke: #ff5a1f; }
# .ab-halo { display: none; }
# .e-pret .ab-halo { display: block; }`,
  planche: `
@font-face { font-family: 'Fell'; src: url(/assets/fonts/im-fell-english-latin-400-normal.woff2); font-display: swap; }
# .ab-pupitre { background: #5a4636 url(/assets/arbre/pupitre.webp) center / cover; background-blend-mode: multiply; }
# .ab-fiche { border: 0; border-image: none; padding: 20px; background: #ebe1ca; box-shadow: inset 0 0 40px #b0925855; color: #2a2019; font-family: Fell, Georgia, serif; }
# .ab-fiche h3 { font: calc(24px * var(--ab-u, 1)) / 1.1 Fell, Georgia, serif; color: #22180f; }
# [data-f='dit'] { font-size: calc(17px * var(--ab-u, 1)); line-height: 1.3; color: #22180f; }
# [data-f='plus'] { font-size: calc(14.5px * var(--ab-u, 1)); color: #4b3b2b; }
# [data-f='acte'], # .ab-f-tete, # [data-f='etat'], # .ab-mains > p { color: #5d4a36; }
# .e-pret [data-f='etat'] { color: #2e6b35; }
# [data-f='film'] { border-radius: 0; box-shadow: 0 0 0 6px #fbf7ea, 1px 3px 12px #0008; filter: sepia(0.35) saturate(0.8); }
# .ab-f-action { border-radius: 2px; background: none; box-shadow: inset 0 0 0 1.5px #2a2019; color: #4b3b2b; }
# .a-pret, # .a-prendre { background: #2a2019; color: #f6eeda; }
# .a-pret u { background: #2e6b35; }
# .a-su { color: var(--t); }
# .ab-mains button { background: none; box-shadow: none; }
# .ab-mains b { color: #22180f; }
# .ab-mains button:disabled b { color: #7a6750; }
# .ab-nom, # .e-su .ab-nom, # .vise .ab-nom { font: 19px Fell, Georgia, serif; fill: #1f150c; stroke: #f1e8d2; stroke-width: 5.5px; }
# .ab-prix { fill: #5b4394; stroke: #f1e8d2; }
# .e-pret .ab-prix { fill: #24602c; }
# .e-voile .ab-nom { fill: #5a2f6e; }
# .ab-terr text { font: italic 40px Fell, Georgia, serif; fill: #2a2019; opacity: 0.5; }
# .ab-axes text { font: 18px Fell, Georgia, serif; fill: #2a2019; }
# .ab-lien .ombre { stroke: none; }
# .ab-lien .tube { stroke: #2a2019; stroke-width: 6.5; }
# .ab-lien .gorge { stroke: #f1e8d2; stroke-width: 3.8; }
# .ab-lien.on .veine { stroke: var(--t); stroke-width: 4.4; }
# .ab-lien.amorce .veine { stroke: #2a2019; stroke-width: 1.8; }
# .ab-front .veine, # .ab-front.on .lueur { stroke: none; }
# .ab-front.on .veine { stroke: #6b51a8; stroke-width: 7; }
# .ab-front.on .file { opacity: 0.8; stroke: #f1e8d2; stroke-width: 2; }
# .ab-ico, # .ab-n .ab-ico { color: #4a3828; }
# .ab-ico.plein, # .ab-n .ab-ico.plein { color: #fbf3df; stroke-width: 2.2; }
# .ab-halo { display: none; }
# .ab-viseur path { stroke: #a3231c; filter: none; }
# .ab-main { stroke: #a3231c; }`,
  verrerie: `
# .ab-pupitre { background: #0a0b0f; }
# .ab-fiche { border: 2px solid color-mix(in srgb, var(--t) 60%, #1a1d24); border-image: none; border-radius: 20px; padding: 20px; background: #0b0d12; box-shadow: inset 0 0 0 7px #14171e, inset 0 0 46px color-mix(in srgb, var(--t) 13%, transparent); }
# [data-f='film'], # .ab-f-action, # .ab-mains button { border-radius: 12px; }
# [data-f='film'] { box-shadow: 0 0 0 1.5px #39414f; }
# .ab-mains button { background: #14171e; box-shadow: none; }
# .ab-lien .ombre { stroke: #0009; stroke-width: 14; }
# .ab-lien .tube { stroke: #d9e6f5; stroke-width: 12; opacity: 0.62; }
# .ab-lien .gorge { stroke: #0b0e14; stroke-width: 9; }
# .ab-lien.on .veine { stroke: var(--t); stroke-width: 7; }
# .ab-lien.amorce .veine { stroke-width: 4; stroke-dasharray: 2 9; }
# .ab-front .veine { stroke: none; }
# .ab-front.on .veine { stroke: #9c86ff; stroke-width: 9; }`,
}

export const STYLE =
  BASE +
  Object.entries(PAR_LOOK)
    // « # » n'est un sélecteur que suivi d'une espace : les couleurs n'en ont pas
    .map(([id, css]) => css.replace(/(^|\n|, )# /g, `$1#arbre[data-look='${id}'] `))
    .join('\n')
