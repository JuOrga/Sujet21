// Filme l'ouverture en BD image par image (cineBD.ts, rendu pur du temps)
// Préparer : python3 tools/cine/bd/encre.py <planche> /tmp/bd/img/<nom>.webp pour chaque planche,
// esbuild tools/cine/bd/entree.ts --bundle --format=iife --outfile=<dossier du script>/bd.js,
// et son.wav (la chanson et ses bruitages) à côté. Les polices viennent de public/assets/fonts.
// Usage : node film.cjs images <t1,t2,…> <dossier>   |   node film.cjs film <sortie.mp4> [debut] [fin]
const fs = require('fs'), path = require('path'), { spawn } = require('child_process')
const { chromium } = require('playwright')
const R = '/home/user/Sujet21/public'
const BD = '/tmp/bd/img'
const FPS = 30
const b64 = (f) => fs.readFileSync(f).toString('base64')
const noms = ['etoile','etoile-mourante','premisse-1','premisse-2','premisse-3','premisse-4','premisse-5','dessin','approche-5','approche-6','ouverture-1','volume-1','volume-2']
const images = {}
for (const n of noms) {
  const f = fs.existsSync(path.join(BD, n + '.webp')) ? path.join(BD, n + '.webp') : path.join(R, 'assets/cine', n + '.webp')
  images[n] = 'data:image/webp;base64,' + b64(f)
}
images['rebours-fond'] = 'data:image/webp;base64,' + b64(path.join(R, 'assets/cine/rebours-fond.webp'))
const [mode, a1, a2, a3, a4] = process.argv.slice(2)
;(async () => {
  const b = await chromium.launch()
  const page = await b.newPage({ viewport: { width: 1920, height: 1080 } })
  await page.setContent(`<!doctype html><style>
    @font-face { font-family: 'Michroma'; src: url(data:font/woff2;base64,${b64(path.join(R, 'assets/fonts/michroma-400-latin.woff2'))}) format('woff2'); }
    @font-face { font-family: 'IBM Plex Mono'; font-weight: 400; src: url(data:font/woff2;base64,${b64(path.join(R, 'assets/fonts/plex-mono-400-latin.woff2'))}) format('woff2'); }
    @font-face { font-family: 'IBM Plex Mono'; font-weight: 600; src: url(data:font/woff2;base64,${b64(path.join(R, 'assets/fonts/plex-mono-600-latin.woff2'))}) format('woff2'); }
    html, body { margin: 0; background: #000; } canvas { display: block; }
  </style><canvas id="c" width="1920" height="1080"></canvas><script>${fs.readFileSync(path.join(__dirname, 'bd.js'), 'utf8')}</script>`)
  await page.evaluate(async (images) => {
    await document.fonts.load('40px Michroma'); await document.fonts.load('40px "IBM Plex Mono"'); await document.fonts.load('600 40px "IBM Plex Mono"')
    const im = {}
    await Promise.all(Object.entries(images).map(async ([n, src]) => { const i = new Image(); i.src = src; await i.decode(); im[n] = i }))
    const c = document.getElementById('c'), g = c.getContext('2d')
    const res = { image: (n) => im[n] ?? null, fondCompteur: () => im['rebours-fond'], police: '"IBM Plex Mono"' }
    window.rendu = (t) => { BD.dessineBD(g, 1920, 1080, t, BD.cine, res) }
    window.duree = BD.dureeBD(BD.cine)
  }, images)
  const total = await page.evaluate(() => window.duree)
  if (mode === 'images') {
    fs.mkdirSync(a2, { recursive: true })
    for (const t of a1.split(',').map(Number)) {
      await page.evaluate((t) => window.rendu(t), t)
      await page.screenshot({ path: path.join(a2, `t${t.toFixed(2).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 85 })
    }
  } else {
    const debut = Number(a2 || 0), fin = Number(a3 || total)
    const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-']
    if (!a4) args.push('-ss', String(debut), '-i', '/tmp/bd/film/son.wav', '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest')
    args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', a1)
    const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] })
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
