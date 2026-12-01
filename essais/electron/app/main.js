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
// LE JEU EST EMBARQUÉ (dossier jeu/, la construction de `pnpm build`) et
// servi par un protocole maison, sujet21://jeu/. Seuls les appels /api/…
// partent vers le site en ligne : records, journal, sauvegardes partagées
// restent les mêmes que sur le web, sans toucher une ligne du jeu.

'use strict'
const { app, BrowserWindow, protocol, net, ipcMain, session } = require('electron')
const path = require('node:path')
const fs = require('node:fs')

const LANCE = Date.now()
const SITE = 'https://sujet21.vercel.app'
const JEU = path.join(__dirname, 'jeu')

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

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'sujet21',
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true },
  },
])

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
}

async function sert(requete) {
  const url = new URL(requete.url)
  // L'API : relayée telle quelle vers le site en ligne. Le relais part du
  // processus principal, pas de la page : aucune question d'origine croisée.
  if (url.pathname.startsWith('/api/')) {
    const entetes = new Headers(requete.headers)
    entetes.delete('origin')
    entetes.delete('referer')
    const init = { method: requete.method, headers: entetes }
    if (requete.method !== 'GET' && requete.method !== 'HEAD') {
      init.body = await requete.arrayBuffer()
    }
    try {
      return await net.fetch(SITE + url.pathname + url.search, init)
    } catch (e) {
      return new Response('hors ligne', { status: 503 })
    }
  }
  // Le reste : un fichier du jeu embarqué. Un chemin inconnu rend
  // index.html (le jeu n'a qu'une page ; ses paramètres sont dans ?…).
  let rel = decodeURIComponent(url.pathname)
  if (rel === '/' || rel === '') rel = '/index.html'
  let fichier = path.normalize(path.join(JEU, rel))
  if (!fichier.startsWith(JEU)) return new Response('interdit', { status: 403 })
  try {
    if (!fs.statSync(fichier).isFile()) throw new Error('pas un fichier')
  } catch {
    if (path.extname(rel)) return new Response('introuvable', { status: 404 })
    fichier = path.join(JEU, 'index.html')
  }
  const corps = await fs.promises.readFile(fichier)
  const type = TYPES[path.extname(fichier).toLowerCase()] || 'application/octet-stream'
  return new Response(corps, { headers: { 'content-type': type, 'cache-control': 'no-cache' } })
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
  protocol.handle('sujet21', sert)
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
  // Les liens externes (s'il y en a) s'ouvrent dans le navigateur, pas ici.
  fenetre.webContents.setWindowOpenHandler(({ url }) => {
    require('electron').shell.openExternal(url)
    return { action: 'deny' }
  })
  const parametres = argument('parametres') // ex. --parametres=tableau=1
  fenetre.loadURL('sujet21://jeu/' + (parametres ? '?' + parametres : ''))
})

app.on('window-all-closed', () => app.quit())
