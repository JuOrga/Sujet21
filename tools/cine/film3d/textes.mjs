// LES RÉPLIQUES DU FILM, pour une copie à regarder hors du jeu (le jeu, lui,
// les écrit en direct par-dessus la vidéo muette). La vraie fonction du
// lecteur et le vrai CSS d'index.html, en images à fond transparent : le film
// livré montre ce que montre le jeu.
//   node tools/cine/film3d/textes.mjs /tmp/film3d/textes.mov
//   ffmpeg -i ouverture.mp4 -i textes.mov -i public/sound/a-harmonic-minor.mp3 \
//     -filter_complex "[0]pad=1920:1080:0:140[f];[f][1]overlay=0:H-h" …
import fs from 'fs'
import path from 'path'
import { spawn } from 'child_process'
import { createRequire } from 'module'
import { fileURLToPath } from 'url'
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const req = createRequire(RACINE + '/package.json')
const esbuild = createRequire(req.resolve('vite'))('esbuild')
const { chromium } = createRequire(import.meta.url)('playwright')
const FPS = 24, L = 1920, H = 1080, BAS = 460 // la bande où vivent les répliques, voile compris
const sortie = process.argv[2]

const { outputFiles } = await esbuild.build({
  stdin: {
    contents: `export { poseSousTitres } from './src/game/cinelecteur'; export { CINEMATIQUE_ESSAI } from './src/game/cinematique'`,
    resolveDir: RACINE, loader: 'ts',
  },
  bundle: true, write: false, format: 'iife', globalName: 'Jeu',
})
const index = fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8')
const css = index.slice(index.indexOf('      #cine {'), index.indexOf('      #cine .cn-jauge {'))
const police = (g) => {
  const f = path.join(RACINE, `node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-${g}-normal.woff2`)
  return `@font-face { font-family: 'IBM Plex Mono'; font-weight: ${g}; src: url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')}) format('woff2'); }`
}
const b = await chromium.launch()
const page = await b.newPage({ viewport: { width: L, height: H } })
await page.setContent(`<!doctype html><style>${police(400)}${police(600)}
  :root { --font-mono: 'IBM Plex Mono', monospace; --ui: 1; } html, body { margin: 0; background: transparent; }
  ${css} #cine { background: transparent !important; } #cine .cn-film { visibility: hidden; }</style>
  <div id="cine"><video class="cn-film"></video><div class="cn-sous-titres"></div></div>`)
await page.addScriptTag({ content: outputFiles[0].text })
await page.evaluate(() => document.fonts.load('600 24px "IBM Plex Mono"'))
const durees = await page.evaluate(() => Jeu.CINEMATIQUE_ESSAI.planches.map((p) => p.duree))
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'qtrle', sortie], { stdio: ['pipe', 'inherit', 'inherit'] })
let i = -1, debut = 0, t = 0, avant = null, cle = ''
const total = durees.reduce((s, d) => s + d, 0)
for (let f = 0; f < Math.round(total * FPS); f++) {
  while (i < 0 || (i + 1 < durees.length && f / FPS >= t - 1e-9)) {
    i++
    debut = t
    t += durees[i]
    await page.evaluate((i) => {
      const p = Jeu.CINEMATIQUE_ESSAI.planches[i]
      Jeu.poseSousTitres(document.querySelector('.cn-sous-titres'), p.texte, p.duree)
    }, i)
    cle = ''
  }
  // toutes les animations figées à l'instant de l'image ; une image où rien ne
  // bouge ne se photographie pas deux fois
  const c = await page.evaluate((ms) => document.getAnimations().map((a) => {
    a.pause(); a.currentTime = ms
    return a.effect.getComputedTiming().progress ?? 'x'
  }).join() || 'vide', (f / FPS - debut) * 1000)
  if (c !== cle || !avant) avant = await page.screenshot({ omitBackground: true, clip: { x: 0, y: H - BAS, width: L, height: BAS } })
  cle = c
  if (!ff.stdin.write(avant)) await new Promise((r) => ff.stdin.once('drain', r))
}
ff.stdin.end()
await new Promise((r) => ff.on('close', r))
await b.close()
