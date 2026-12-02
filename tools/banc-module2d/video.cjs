// LE MODULE QUI VIT, EN VIDÉO — la vue de jeu à travers le vrai shader,
// l'horloge avancée image par image (le banc ne tourne pas en temps réel :
// rendu logiciel dans le conteneur), puis assemblée par ffmpeg.
//
//   node tools/banc-module2d/video.cjs sortie.mp4 "biome=tempere&anim=1&z=0.5" [secondes] [ips] [largeur] [hauteur] [départ]
//
// `départ` : l'heure de l'horloge à la première image (20 s par défaut) —
// les scènes de la serre (?anim=1) se jouent à des heures tirées
const { chromium } = require('playwright')
const { execFileSync } = require('node:child_process')
const { mkdtempSync, rmSync } = require('node:fs')
const { join } = require('node:path')
const { tmpdir } = require('node:os')
;(async () => {
  const [out, query = '', duree = '8', ips = '30', w = '1280', h = '800', depart = '20'] = process.argv.slice(2)
  if (!out) {
    console.error('usage : video.cjs sortie.mp4 "<réglages>" [secondes] [ips] [largeur] [hauteur]')
    process.exit(1)
  }
  const base = process.env.BANC ?? 'http://127.0.0.1:5173/tools/banc-module2d'
  const dos = mkdtempSync(join(tmpdir(), 'banc-video-'))
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: +w, height: +h } })
  p.on('pageerror', (e) => console.error('ERREUR DE PAGE', e.message.slice(0, 600)))
  await p.goto(`${base}/transition.html?w=${w}&h=${h}&${query}`)
  await p.waitForFunction(() => document.title === 'pret', null, { timeout: 90000 })
  const n = Math.round(+duree * +ips)
  // l'horloge part de 20 s par défaut : la lumière qui passe et les rafales
  // ne sont pas à leur origine, comme en jeu
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => {
      window.__horloge(t)
      window.__image(null)
    }, +depart + i / +ips)
    await p.locator('#c').screenshot({ path: join(dos, `i${String(i).padStart(5, '0')}.png`) })
  }
  await b.close()
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', ips, '-i', join(dos, 'i%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out])
  rmSync(dos, { recursive: true })
})()
