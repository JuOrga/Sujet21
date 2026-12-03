// ESSAI : le jeu web, tel qu'il est en ligne, emballé dans une application
// de bureau (Electron, qui embarque son propre Chromium).
//
// POURQUOI CET ESSAI. Sous Windows, Chrome dessine WebGL par ANGLE sur
// Direct3D 11, et le compilateur de shaders de Direct3D (fxc) passe
// ~5 minutes sur le shader de composition au premier chargement (mesuré le
// 29/11 sur le PC du concepteur : 5 min 18 s ; Steam Deck : ~10 s, il n'a
// pas fxc). Un navigateur, on ne lui impose pas son chemin graphique. Une
// application, si : ici on choisit le moteur d'ANGLE AVANT que Chromium
// démarre. Par défaut, OpenGL — le pilote NVIDIA compile le GLSL lui-même,
// sans passer par fxc. Vulkan ne sert pas de défaut : sur le PC du
// concepteur, Chrome disait le réglage Vulkan indisponible pour l'appareil.
//
// L'APPLICATION OUVRE LE SITE EN LIGNE (sujet21.vercel.app). Elle a d'abord
// embarqué les fichiers du jeu (30/11), mais une copie embarquée se fige :
// chaque livraison en production aurait demandé de refaire les zips, et
// aux joueurs de retélécharger ~190 Mo. Le concepteur a choisi le site en
// ligne (01/12) : une livraison en prod arrive toute seule dans
// l'application. Ce qui reste à l'application, c'est ce qu'un navigateur
// ne permet pas — le chemin graphique — et le pont vers la page
// (preload.js). Les zips ne sont à refaire que si CE dossier change.

'use strict'
const { app, BrowserWindow, ipcMain, shell } = require('electron')
const path = require('node:path')
const fs = require('node:fs')

const LANCE = Date.now()
// --site=… : ouvrir un aperçu plutôt que la production (essais).
const SITE = (process.argv.find((x) => x.startsWith('--site=')) || '--site=https://sujet21.vercel.app').slice(7).replace(/\/$/, '')

// ── Le chemin graphique ──────────────────────────────────────────────────
// --graphisme=opengl | vulkan | d3d11 | d3d9 | auto (Chromium choisit).
// Sous Linux (Steam Deck), ANGLE est déjà sur OpenGL, sans fxc : on n'y
// touche pas par défaut.
function argument(nom) {
  const prefixe = `--${nom}=`
  const a = process.argv.find((x) => x.startsWith(prefixe))
  return a ? a.slice(prefixe.length).toLowerCase() : null
}
const MOTEURS = { opengl: 'gl', vulkan: 'vulkan', d3d11: 'd3d11', d3d9: 'd3d9' }
const demande = argument('graphisme') || (process.platform === 'win32' ? 'opengl' : 'auto')
if (MOTEURS[demande]) {
  app.commandLine.appendSwitch('use-angle', MOTEURS[demande])
  // Vulkan sous ANGLE demande aussi que Chromium l'active.
  if (demande === 'vulkan') app.commandLine.appendSwitch('enable-features', 'Vulkan')
}
// Sur une machine qui refuse le GPU, Chromium retombe sur son rendu
// logiciel ; le bandeau le dira (« SwiftShader »), rien n'est caché.
app.commandLine.appendSwitch('enable-unsafe-swiftshader')
// Le son démarre sans attendre un clic : c'est une application, pas une page.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')

// Les réglages et le cache de shaders vivent dans un dossier à part, pour
// ne jamais se mêler à Chrome.
app.setName('Sujet21-essai')

// --premiere-fois : efface le cache de shaders avant de démarrer, pour
// mesurer de nouveau le PREMIER chargement (le seul qui coûte).
if (process.argv.includes('--premiere-fois')) {
  const donnees = app.getPath('userData')
  for (const d of ['GPUCache', 'GPUPersistentCache', 'ShaderCache', 'GrShaderCache', 'GraphiteDawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'Code Cache']) {
    try {
      fs.rmSync(path.join(donnees, d), { recursive: true, force: true })
    } catch {}
  }
}

// La mesure : écrite à côté de l'application (sinon dans ses données), une
// ligne par lancement — de quoi comparer sans recopier l'écran à la main.
function noteMesure(ligne) {
  const dossierExe = path.dirname(process.env.APPIMAGE || process.execPath)
  for (const d of [dossierExe, app.getPath('userData')]) {
    try {
      fs.appendFileSync(path.join(d, 'mesures-chargement.txt'), ligne + '\n')
      return
    } catch {}
  }
}

ipcMain.handle('sujet21:infos', () => ({
  lance: LANCE,
  demande,
  premiereFois: process.argv.includes('--premiere-fois'),
}))
ipcMain.on('sujet21:pret', (_e, m) => {
  const quand = new Date().toISOString().replace('T', ' ').slice(0, 19)
  noteMesure(
    `${quand}  ${m.secondes.toFixed(1)} s  graphisme=${demande}${m.premiereFois ? ' (cache effacé)' : ''}  rendu=${m.rendu}`,
  )
  // Pour la vérification sans écran (construit.sh) : une capture, puis on
  // quitte. Inerte si la variable n'est pas posée.
  const capture = process.env.SUJET21_CAPTURE
  if (capture) {
    setTimeout(async () => {
      const img = await _e.sender.capturePage()
      fs.writeFileSync(capture, img.toPNG())
      app.quit()
    }, 4000)
  }
})
// QUITTER LE JEU : on ferme la fenêtre plutôt que app.quit() d'emblée —
// la page reçoit pagehide et enregistre ce qu'elle enregistre au départ ;
// la dernière fenêtre fermée, window-all-closed quitte l'application.
ipcMain.on('sujet21:quitter', (e) => {
  const f = BrowserWindow.fromWebContents(e.sender)
  if (f) f.close()
  else app.quit()
})
ipcMain.on('sujet21:plein-ecran', (e) => {
  const f = BrowserWindow.fromWebContents(e.sender)
  if (f) f.setFullScreen(!f.isFullScreen())
})

app.whenReady().then(() => {
  // Pas de menu Electron (Fichier, Édition…) : c'est un jeu.
  const { Menu } = require('electron')
  Menu.setApplicationMenu(null)

  const fenetre = new BrowserWindow({
    width: 1280,
    height: 800,
    fullscreen: !process.argv.includes('--fenetre'),
    backgroundColor: '#030710',
    title: 'Sujet21',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: false,
      backgroundThrottling: false,
    },
  })
  // Ce qui sort du site (un lien externe) s'ouvre dans le navigateur du
  // système : la fenêtre du jeu ne devient jamais un navigateur.
  const duSite = (url) => url === SITE || url.startsWith(SITE + '/') || url.startsWith(SITE + '?')
  fenetre.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
  fenetre.webContents.on('will-navigate', (e, url) => {
    if (!duSite(url)) {
      e.preventDefault()
      shell.openExternal(url)
    }
  })
  const parametres = argument('parametres') // ex. --parametres=tableau=1
  const adresse = SITE + '/' + (parametres ? '?' + parametres : '')
  // SANS CONNEXION : un mot plutôt qu'un écran noir, et l'on réessaie
  // toutes les 5 s — le jeu repart seul quand le réseau revient.
  fenetre.webContents.on('did-fail-load', (_e, code, _desc, url, principal) => {
    if (!principal || code === -3) return // -3 : chargement interrompu, pas une panne
    const mot =
      '<body style="margin:0;height:100vh;display:grid;place-items:center;background:#030710;' +
      'color:#d9ecf7;font:16px ui-monospace,Consolas,monospace;text-align:center">' +
      '<div>Le jeu se charge depuis internet, et la connexion ne répond pas.<br><br>' +
      'Nouvel essai toutes les 5 secondes…<br><br><small>Alt+F4 pour quitter</small></div></body>'
    fenetre.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(mot))
    setTimeout(() => fenetre.loadURL(adresse), 5000)
  })
  fenetre.loadURL(adresse)
})

app.on('window-all-closed', () => app.quit())
