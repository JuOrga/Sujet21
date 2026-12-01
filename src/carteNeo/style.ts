// LES STYLES DE LA NOUVELLE CARTE — dans la page d'essai, pas dans
// index.html : tant que la carte n'est pas adoptée, elle ne pèse rien sur
// la feuille du jeu. Le jour où elle remplace l'ancienne, ces règles
// rejoindront les autres.

export const STYLE = `
#carte-neo { position: fixed; inset: 0; z-index: 9999; background: #02040b; color: #dbe8f6;
  font-family: 'IBM Plex Mono', monospace; overflow: hidden; user-select: none; -webkit-user-select: none; }
#carte-neo canvas { position: absolute; inset: 0; display: block; touch-action: manipulation; }
#carte-neo .cn-tete { position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: space-between;
  align-items: flex-start; gap: 16px; padding: 18px 24px; pointer-events: none;
  background: linear-gradient(180deg, rgba(2,4,11,0.85), rgba(2,4,11,0)); }
#carte-neo .cn-sur { font-size: 10px; letter-spacing: 0.32em; color: #6fa8d8; }
#carte-neo h1 { font-family: Michroma, sans-serif; font-weight: 400; font-size: clamp(18px, 2.6vw, 30px); letter-spacing: 0.14em;
  margin: 4px 0 2px; color: #fff; text-shadow: 0 0 18px rgba(99,183,230,0.55); }
#carte-neo .cn-sous { font-size: 12px; color: #9cb6cf; }
#carte-neo .cn-orbes { display: flex; gap: 10px; flex-wrap: wrap; justify-content: flex-end; }
#carte-neo .cn-orbe { --t: #8fe1ff; display: flex; align-items: center; gap: 8px; padding: 6px 12px 6px 8px; border-radius: 20px;
  border: 1px solid color-mix(in srgb, var(--t) 35%, transparent); background: rgba(6,12,22,0.7); font-size: 11px;
  color: #c7d6e6; opacity: 0.6; }
#carte-neo .cn-orbe small { color: #7d93a8; margin-left: 4px; }
#carte-neo .cn-orbe i { width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid var(--t); }
#carte-neo .cn-orbe.acquis { opacity: 1; border-color: var(--t); box-shadow: 0 0 14px color-mix(in srgb, var(--t) 40%, transparent); }
#carte-neo .cn-orbe.acquis i { background: radial-gradient(circle at 35% 35%, #fff, var(--t) 60%); box-shadow: 0 0 10px var(--t); }
#carte-neo .cn-orbe.acquis small { color: var(--t); }

#carte-neo .cn-fiche { position: absolute; width: 300px; pointer-events: auto; animation: cn-entre 0.18s ease-out; }
#carte-neo .cn-fiche[hidden] { display: none; }
#carte-neo .cn-fiche.cn-bas { left: 10px !important; right: 10px; bottom: 54px; top: auto !important; width: auto; }
#carte-neo .cn-fiche.cn-refus { animation: cn-refus 0.4s; }
#carte-neo .cn-fiche-in { --t: #63b7e6; position: relative; padding: 14px 16px 14px;
  background: linear-gradient(160deg, rgba(14,26,44,0.94), rgba(5,10,20,0.94));
  border: 1px solid color-mix(in srgb, var(--t) 55%, transparent); border-left: 3px solid var(--t);
  clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%);
  box-shadow: 0 0 30px color-mix(in srgb, var(--t) 22%, transparent); backdrop-filter: blur(6px); }
#carte-neo .cn-f-tete { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
#carte-neo .cn-fiche h2 { font-family: Michroma, sans-serif; font-weight: 400; font-size: 15px; letter-spacing: 0.12em; margin: 0; color: #fff; }
#carte-neo .cn-cran { font-size: 9px; letter-spacing: 0.12em; color: #ff7480; border: 1px solid #ff7480; padding: 2px 6px; border-radius: 3px; white-space: nowrap; }
#carte-neo .cn-rang { font-size: 11px; color: #9cb6cf; margin: 6px 0 10px; }
#carte-neo .cn-rang b { color: var(--t); font-weight: 600; letter-spacing: 0.06em; }
#carte-neo .cn-mecas { list-style: none; margin: 0 0 8px; padding: 0; display: grid; gap: 6px; }
#carte-neo .cn-mecas.serre { grid-template-columns: 1fr 1fr; }
#carte-neo .cn-mecas li { display: flex; gap: 10px; align-items: center; padding: 6px 8px; background: rgba(120,170,220,0.07);
  border: 1px solid rgba(120,170,220,0.14); border-radius: 4px; animation: cn-entre 0.25s ease-out backwards; }
#carte-neo .cn-mecas li:nth-child(2) { animation-delay: 0.05s; }
#carte-neo .cn-mecas li:nth-child(3) { animation-delay: 0.1s; }
#carte-neo .cn-mecas li:nth-child(4) { animation-delay: 0.15s; }
#carte-neo .cn-mecas li:nth-child(5) { animation-delay: 0.2s; }
#carte-neo .cn-mecas li:nth-child(6) { animation-delay: 0.25s; }
#carte-neo .cn-ico { flex: none; width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,0.08), rgba(255,255,255,0)); }
#carte-neo .cn-mecas.serre .cn-ico { width: 26px; height: 26px; }
#carte-neo .cn-mecas.serre .cn-ico svg { width: 24px; height: 24px; }
#carte-neo .cn-mecas b { display: block; font-size: 12px; color: #eef6ff; font-weight: 600; }
#carte-neo .cn-mecas small { display: block; font-size: 10.5px; color: #8fa7bf; line-height: 1.3; }
#carte-neo .cn-mecas.serre small { display: none; }
#carte-neo .cn-note { font-size: 11px; color: #b9cadb; margin: 4px 0 6px; line-height: 1.45; }
#carte-neo .cn-infos { font-size: 11px; color: #7f97ae; margin: 6px 0 0; }
#carte-neo .cn-statut { font-size: 11px; letter-spacing: 0.08em; margin: 8px 0 0; color: #8ea4ba; text-transform: uppercase; }
#carte-neo .cn-statut.ok { color: #7fffd4; }
#carte-neo .cn-statut.ici { color: #9be0ff; }
#carte-neo .cn-statut.verrou { color: #ff8a8a; }
#carte-neo .cn-statut.depart { color: #ffcc3d; }
#carte-neo .cn-go { margin-top: 10px; width: 100%; font-family: Michroma, sans-serif; font-size: 11px; letter-spacing: 0.2em;
  color: #031018; background: linear-gradient(90deg, var(--t, #63b7e6), #ffffff); border: 0; padding: 9px 0; cursor: pointer;
  clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%); }
#carte-neo .cn-go:hover { filter: brightness(1.15); }

#carte-neo .cn-pied { position: absolute; left: 0; right: 0; bottom: 0; display: flex; gap: 20px; align-items: center; flex-wrap: wrap;
  padding: 14px 24px; font-size: 11px; color: #8ea4ba; pointer-events: none;
  background: linear-gradient(0deg, rgba(2,4,11,0.85), rgba(2,4,11,0)); }
#carte-neo .cn-pied b { color: #fff; }
#carte-neo kbd { font-family: inherit; font-size: 10px; padding: 1px 5px; border: 1px solid #3c5470; border-radius: 3px; color: #cfe0f2; margin: 0 1px; }
#carte-neo .cn-depot { color: #ffcc3d; text-shadow: 0 0 10px rgba(255,204,61,0.5); }

#carte-neo .cn-essai { position: absolute; right: 16px; bottom: 56px; width: 250px; font-size: 11px;
  background: rgba(5,10,20,0.9); border: 1px solid rgba(120,170,220,0.25); border-radius: 6px; }
#carte-neo .cn-essai summary { cursor: pointer; padding: 8px 12px; letter-spacing: 0.25em; color: #6fa8d8; font-size: 10px; }
#carte-neo .cn-essai-corps { padding: 0 12px 12px; display: grid; gap: 6px; }
#carte-neo .cn-essai-t { margin: 8px 0 0; color: #9cb6cf; }
#carte-neo .cn-essai-t small { color: #6c8299; }
#carte-neo .cn-essai label { display: flex; gap: 8px; align-items: center; color: #cfe0f2; cursor: pointer; }
#carte-neo .cn-essai-n { margin: 4px 0 0; color: #6c8299; line-height: 1.4; }
#carte-neo .cn-seg { display: flex; flex-wrap: wrap; gap: 4px; }
#carte-neo .cn-seg button { flex: 1; font: inherit; font-size: 11px; color: #cfe0f2; background: rgba(120,170,220,0.08);
  border: 1px solid rgba(120,170,220,0.25); padding: 5px 0; cursor: pointer; border-radius: 3px; }
#carte-neo .cn-seg button.on { background: #ffcc3d; color: #1a1200; border-color: #ffcc3d; }
#carte-neo code { color: #ffcc3d; }

#carte-neo .cn-toast { position: absolute; left: 50%; top: 110px; transform: translate(-50%, -10px); opacity: 0; transition: 0.3s;
  font-family: Michroma, sans-serif; font-size: 12px; letter-spacing: 0.14em; color: #ffcc3d; padding: 10px 18px;
  background: rgba(20,14,0,0.85); border: 1px solid #ffcc3d; box-shadow: 0 0 30px rgba(255,204,61,0.35); pointer-events: none; }
#carte-neo .cn-toast.vu { opacity: 1; transform: translate(-50%, 0); }
#carte-neo .cn-voile { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(10,4,30,0.6);
  backdrop-filter: blur(4px); animation: cn-entre 0.6s ease-out; }
#carte-neo .cn-voile[hidden] { display: none; }
#carte-neo .cn-fin-in { --t: #b98cff; text-align: center; max-width: 420px; padding: 30px; }
#carte-neo .cn-fin-in h2 { font-family: Michroma, sans-serif; font-weight: 400; font-size: 28px; letter-spacing: 0.2em; color: #fff;
  text-shadow: 0 0 30px #b98cff; margin: 8px 0 14px; }
#carte-neo .cn-fin-in p { color: #cbbfe6; line-height: 1.5; }

#carte-neo .cn-actions { position: absolute; left: 50%; bottom: 48px; transform: translateX(-50%); display: flex; gap: 10px;
  pointer-events: auto; animation: cn-entre 0.3s ease-out; }
#carte-neo .cn-actions:empty { display: none; }
#carte-neo .cn-actions button { font-family: Michroma, sans-serif; font-size: 10.5px; letter-spacing: 0.18em; color: #dbe8f6;
  background: rgba(6,12,22,0.82); border: 1px solid rgba(143,200,255,0.4); padding: 9px 18px; cursor: pointer; white-space: nowrap;
  clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%); backdrop-filter: blur(6px); }
#carte-neo .cn-actions button:hover { border-color: #fff; color: #fff; background: rgba(20,40,64,0.9); }
#carte-neo .cn-actions button.vif { color: #031018; background: linear-gradient(90deg, #7fffd4, #ffffff); border: 0; }
#carte-neo .cn-sous { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
#carte-neo .cn-puces { display: inline-flex; gap: 6px; }
#carte-neo .cn-puce { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px 2px 4px; border-radius: 12px; font-size: 10.5px;
  color: #dbe8f6; background: rgba(120,170,220,0.1); border: 1px solid rgba(120,170,220,0.25); }
#carte-neo .cn-puce svg { width: 18px; height: 18px; }

@keyframes cn-entre { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes cn-refus { 0%, 100% { transform: none; } 20% { transform: translateX(-8px); } 40% { transform: translateX(7px); }
  60% { transform: translateX(-5px); } 80% { transform: translateX(3px); } }
@media (max-width: 700px) {
  #carte-neo .cn-tete { flex-direction: column; padding: 12px 14px; gap: 8px; }
  #carte-neo .cn-orbes { justify-content: flex-start; }
  #carte-neo .cn-aide { display: none; }
  #carte-neo .cn-essai { right: 10px; bottom: 50px; width: 220px; }
  #carte-neo .cn-actions { bottom: 40px; flex-direction: column; width: calc(100% - 40px); }
  #carte-neo .cn-puces { display: none; }
}
@media (max-height: 520px) {
  #carte-neo .cn-tete { padding: 8px 14px; }
  #carte-neo h1 { font-size: 16px; margin: 2px 0 0; }
  #carte-neo .cn-sous, #carte-neo .cn-aide { display: none; }
  #carte-neo .cn-pied { padding: 6px 14px; }
  #carte-neo .cn-fiche { width: 250px; }
  #carte-neo .cn-mecas small, #carte-neo .cn-note { display: none; }
  #carte-neo .cn-fiche-in { padding: 10px 12px; }
  #carte-neo .cn-essai { bottom: 34px; }
}
@media (prefers-reduced-motion: reduce) { #carte-neo * { animation: none !important; } }
`
