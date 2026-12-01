// Le bandeau de l'essai : quel chemin graphique Chromium a VRAIMENT pris
// (pas celui qu'on a demandé : s'il refuse OpenGL, il retombe en silence
// sur Direct3D, et c'est exactement ce qu'il faut voir), et combien de
// secondes depuis le lancement jusqu'à la première image du jeu.
//
// La première image, c'est le signal que le jeu donne déjà lui-même : la
// garde d'amorçage (index.html) pose la classe « fini » sur #amorce quand
// window.__sujet21Demarre est appelé. On l'observe, on ne touche à rien.
'use strict'
const { ipcRenderer, contextBridge } = require('electron')

// Le pont vers la page : QUITTER LE JEU (accueil) ferme l'application.
// Le jeu ne montre ce bouton que s'il trouve ce pont (src/game/application.ts).
// La version de l'APPLICATION (package.json) voyage avec : le jeu l'affiche
// à côté de la sienne, au coin de l'accueil — deux numéros, parce que le
// jeu change à chaque livraison et l'application seulement quand ce
// dossier change (« il manque le numéro de version sur l'app », 01/12).
contextBridge.exposeInMainWorld('sujet21Application', {
  version: require('./package.json').version,
  quitte: () => ipcRenderer.send('sujet21:quitter'),
})

function renduReel() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl')
    if (!gl) return 'WebGL indisponible'
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return String(r)
  } catch (e) {
    return 'inconnu (' + e + ')'
  }
}

function nomCourt(rendu) {
  const r = rendu.toLowerCase()
  if (r.includes('swiftshader')) return 'rendu LOGICIEL (SwiftShader) — la carte graphique n’est pas utilisée'
  if (r.includes('vulkan')) return 'Vulkan'
  if (r.includes('direct3d11') || r.includes('d3d11')) return 'Direct3D 11 (le chemin lent de Chrome)'
  if (r.includes('direct3d9') || r.includes('d3d9')) return 'Direct3D 9'
  if (r.includes('opengl')) return 'OpenGL'
  return rendu
}

function duree(s) {
  s = Math.round(s)
  if (s < 60) return s + ' s'
  const r = s % 60
  return Math.floor(s / 60) + ' min ' + (r < 10 ? '0' : '') + r + ' s'
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'F11') {
    e.preventDefault()
    ipcRenderer.send('sujet21:plein-ecran')
  }
})

window.addEventListener('DOMContentLoaded', async () => {
  const infos = await ipcRenderer.invoke('sujet21:infos')
  const rendu = renduReel()
  const court = nomCourt(rendu)
  const b = document.createElement('div')
  b.style.cssText =
    'position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:2147483647;pointer-events:none;' +
    'background:rgba(3,7,16,.85);color:#d9ecf7;border:1px solid #2b4a63;border-radius:6px;' +
    'padding:8px 12px;font:13px/1.45 ui-monospace,Consolas,monospace;max-width:46vw;transition:opacity .8s'
  document.documentElement.appendChild(b)
  const ecrit = (etat) => {
    b.innerHTML = ''
    for (const t of ['ESSAI APPLICATION', 'graphisme : ' + court, etat]) {
      const l = document.createElement('div')
      l.textContent = t
      b.appendChild(l)
    }
  }
  let fini = false
  const tic = () => {
    if (fini) return
    const a = document.getElementById('amorce')
    const s = (Date.now() - infos.lance) / 1000
    if (a && (a.classList.contains('fini') || a.hidden)) {
      fini = true
      ecrit('jeu prêt en ' + duree(s) + ' depuis le lancement' + (infos.premiereFois ? ' (cache effacé)' : ''))
      ipcRenderer.send('sujet21:pret', { secondes: s, rendu, premiereFois: infos.premiereFois })
      // Il reste lisible une demi-minute, puis s'efface pour laisser jouer.
      setTimeout(() => (b.style.opacity = '0'), 30000)
      return
    }
    ecrit('chargement… ' + duree(s))
    setTimeout(tic, 250)
  }
  tic()
})
