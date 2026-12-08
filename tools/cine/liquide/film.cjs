// Filme l'ouverture « mémoire liquide » (cineLiquide.ts) image par image.
// node film.cjs images <t1,t2…> <dossier> [l h]  |  node film.cjs film <sortie.mp4> [debut] [fin]
const fs = require('fs'), path = require('path'), { spawn } = require('child_process')
const { chromium } = require('playwright')
const R = '/home/user/Sujet21/public'
const FPS = 30
const b64 = (f) => fs.readFileSync(f).toString('base64')
const images = {}
for (const f of fs.readdirSync(path.join(R, 'assets/cine'))) if (f.endsWith('.webp')) images[f.replace('.webp', '')] = 'data:image/webp;base64,' + b64(path.join(R, 'assets/cine', f))
const [mode, a1, a2, a3] = process.argv.slice(2)
const L = Number(process.env.L || 1920), H = Number(process.env.H || 1080)
;(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const page = await b.newPage({ viewport: { width: L, height: H } })
  page.on('console', (m) => console.log('console:', m.text()))
  page.on('pageerror', (e) => console.log('erreur:', e.message))
  await page.setContent(`<!doctype html><style>
    @font-face { font-family: 'IBM Plex Mono'; font-weight: 400; src: url(data:font/woff2;base64,${b64(path.join(R, 'assets/fonts/plex-mono-400-latin.woff2'))}) format('woff2'); }
    @font-face { font-family: 'IBM Plex Mono'; font-weight: 600; src: url(data:font/woff2;base64,${b64(path.join(R, 'assets/fonts/plex-mono-600-latin.woff2'))}) format('woff2'); }
    html, body { margin: 0; background: #000; } canvas { display: block; }
  </style><canvas id="c" width="${L}" height="${H}"></canvas><script>${fs.readFileSync(path.join(__dirname, 'liq.js'), 'utf8')}</script>`)
  await page.evaluate(async (images) => {
    await document.fonts.load('600 40px "IBM Plex Mono"'); await document.fonts.load('40px "IBM Plex Mono"')
    const im = {}
    await Promise.all(Object.entries(images).map(async ([n, src]) => { const i = new Image(); i.src = src; await i.decode(); im[n] = i }))
    const r = new LIQ.RenduLiquide(document.getElementById('c'), LIQ.cine, { image: (n) => im[n] ?? null, fondCompteur: () => im['rebours-fond'], police: '"IBM Plex Mono"' })
    window.rendu = (t) => { r.dessine(t) }
    window.duree = r.duree
  }, images)
  const total = await page.evaluate(() => window.duree)
  if (mode === 'images') {
    fs.mkdirSync(a2, { recursive: true })
    for (const t of a1.split(',').map(Number)) {
      const t0 = Date.now()
      await page.evaluate((t) => window.rendu(t), t)
      await page.screenshot({ path: path.join(a2, `t${t.toFixed(2).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 88 })
      console.log(t, Date.now() - t0, 'ms')
    }
  } else {
    const debut = Number(a2 || 0), fin = Number(a3 || total)
    const son = process.env.MUET ? [] : ['-ss', String(debut), '-i', '/tmp/bd/film/son.wav', '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest']
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...son,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', a1], { stdio: ['pipe', 'inherit', 'inherit'] })
    const N = Math.round((fin - debut) * FPS), t0 = Date.now()
    for (let f = 0; f < N; f++) {
      await page.evaluate((t) => window.rendu(t), debut + f / FPS)
      const buf = await page.screenshot({ type: 'jpeg', quality: 92 })
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r))
      if (f % 300 === 0) console.log(`image ${f}/${N}, ${((Date.now() - t0) / 1000).toFixed(0)} s`)
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r))
  }
  await b.close()
})()
