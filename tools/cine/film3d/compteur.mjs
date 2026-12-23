// LES FACES DU COMPTE À REBOURS, pour le film : le panneau du hub, peint par
// SA vraie fonction (compteAReboursVue.ts), une image par instant où il
// change. moteur.py les pose sur l'écran géant du plan 11.
//   node tools/cine/film3d/compteur.mjs /tmp/film3d/compteur
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'
import { fileURLToPath } from 'url'
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const req = createRequire(RACINE + '/package.json')
const esbuild = createRequire(req.resolve('vite'))('esbuild')
const { chromium } = createRequire(import.meta.url)('playwright')
const sortie = process.argv[2] ?? '/tmp/film3d/compteur'
fs.mkdirSync(sortie, { recursive: true })
const { outputFiles } = await esbuild.build({
  stdin: { contents: `export {dessinePanneauRebours} from './src/game/compteAReboursVue'; export {casesCompteur,parseCompteur} from './src/game/compteurCine'`, resolveDir: RACINE, loader: 'ts' },
  bundle: true, write: false, format: 'iife', globalName: 'C',
})
const police = (f) => fs.readFileSync(path.join(RACINE, 'node_modules/@fontsource', f)).toString('base64')
const b = await chromium.launch()
const page = await b.newPage()
await page.setContent(`<style>@font-face{font-family:'IBM Plex Mono';font-weight:600;src:url(data:font/woff2;base64,${police('ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2')})}
@font-face{font-family:'IBM Plex Mono';font-weight:400;src:url(data:font/woff2;base64,${police('ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2')})}
@font-face{font-family:'Michroma';src:url(data:font/woff2;base64,${police('michroma/files/michroma-latin-ext-400-normal.woff2')})}
@font-face{font-family:'Michroma';src:url(data:font/woff2;base64,${police('michroma/files/michroma-latin-400-normal.woff2')})}</style><canvas id=c width=2048 height=512></canvas>`)
await page.addScriptTag({ content: outputFiles[0].text + ';window.C=C' })
await page.evaluate(() => Promise.all(['600 40px "IBM Plex Mono"', '400 40px "IBM Plex Mono"', '40px Michroma'].map((f) => document.fonts.load(f))))
const peint = async (nom, compteur, t, duree) => {
  const url = await page.evaluate(([compteur, t, duree]) => {
    const g = document.getElementById('c').getContext('2d')
    g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 512)
    C.dessinePanneauRebours(g, { gx: 0, gy: 512, dx: 2048, dy: 512, h: 512 }, C.casesCompteur(C.parseCompteur(compteur), t, duree), { arrete: false, temps: 0, opacite: 1, titre: 'ARRIVÉE DU FRONT' })
    return document.getElementById('c').toDataURL('image/png')
  }, [compteur, t, duree])
  fs.writeFileSync(path.join(sortie, nom + '.png'), Buffer.from(url.split(',')[1], 'base64'))
}
await peint('a', '09 11 28', 0, 5)
for (let i = 0; i <= 66; i++) await peint('d' + String(i).padStart(2, '0'), '09 11 28 > 08 11 28', i / 24, 2.72)
await peint('b', '02 01 19', 0, 5)
await b.close()
