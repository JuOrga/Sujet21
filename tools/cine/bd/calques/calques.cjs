// Rend l'ouverture BD calque par calque. Usage :
//   node calques.cjs <SF|V1> film <dossier> <debut> <fin>     -> un .mov par calque (morceau)
//   node calques.cjs <SF|V1> images <dossier> <t1,t2,…>        -> PNG par calque + « tout »
//   node calques.cjs <SF|V1> horaire <fichier.json>
const fs = require('fs'), path = require('path'), { spawn } = require('child_process')
const { chromium } = require('playwright')
const R = '/home/user/Sujet21/public', BDI = '/tmp/bd/img', FPS = 30
const b64 = (f) => fs.readFileSync(f).toString('base64')
const [version, mode, dossier, a, b] = process.argv.slice(2)
const CALQUES = ['fond', 'images', 'cadres', 'effets', 'texte']
const noms = ['etoile','etoile-mourante','premisse-1','premisse-2','premisse-3','premisse-4','premisse-5','dessin','approche-5','approche-6','ouverture-1','volume-1','volume-2']
const images = {}
for (const n of noms) {
  const f = fs.existsSync(path.join(BDI, n + '.webp')) ? path.join(BDI, n + '.webp') : path.join(R, 'assets/cine', n + '.webp')
  images[n] = 'data:image/webp;base64,' + b64(f)
}
images['rebours-fond'] = 'data:image/webp;base64,' + b64(path.join(R, 'assets/cine/rebours-fond.webp'))
const polices = version === 'V1'
  ? `@font-face { font-family: 'Lettrage'; src: url(data:font/ttf;base64,${b64('/tmp/calques/polices/PatrickHandSC-Regular.ttf')}); }`
  : `@font-face { font-family: 'Michroma'; src: url(data:font/woff2;base64,${b64(path.join(R, 'assets/fonts/michroma-400-latin.woff2'))}) format('woff2'); }`
;(async () => {
  const br = await chromium.launch()
  const page = await br.newPage({ viewport: { width: 1920, height: 1080 } })
  await page.setContent(`<!doctype html><style>${polices}
    @font-face { font-family: 'IBM Plex Mono'; font-weight: 400; src: url(data:font/woff2;base64,${b64(path.join(R, 'assets/fonts/plex-mono-400-latin.woff2'))}) format('woff2'); }
    @font-face { font-family: 'IBM Plex Mono'; font-weight: 600; src: url(data:font/woff2;base64,${b64(path.join(R, 'assets/fonts/plex-mono-600-latin.woff2'))}) format('woff2'); }
    html, body { margin: 0; background: #000; }
  </style><canvas id="c" width="1920" height="1080"></canvas><script>${fs.readFileSync(`/tmp/calques/bd-${version}.js`, 'utf8')}</script>`)
  await page.evaluate(async ([images, version]) => {
    if (version === 'V1') await document.fonts.load('40px Lettrage'); else await document.fonts.load('40px Michroma')
    await document.fonts.load('40px "IBM Plex Mono"'); await document.fonts.load('600 40px "IBM Plex Mono"')
    const im = {}
    await Promise.all(Object.entries(images).map(async ([n, src]) => { const i = new Image(); i.src = src; await i.decode(); im[n] = i }))
    const c = document.getElementById('c'), g = c.getContext('2d')
    const res = { image: (n) => im[n] ?? null, fondCompteur: () => im['rebours-fond'], police: version === 'V1' ? 'Lettrage' : '"IBM Plex Mono"' }
    const enPng = () => new Promise((ok) => c.toBlob((bl) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(bl) }, 'image/png'))
    window.rendu = async (t, calques) => {
      const out = []
      for (const k of calques) {
        BD.choisisCalque(k)
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
        g.clearRect(0, 0, 1920, 1080)
        BD.dessineBD(g, 1920, 1080, t, BD.cine, res)
        out.push(await enPng())
      }
      return out
    }
  }, [images, version])
  const total = await page.evaluate(() => BD.dureeBD(BD.cine))
  if (mode === 'horaire') {
    const h = await page.evaluate(() => ({ total: BD.dureeBD(BD.cine), blocs: BD.blocsBD(BD.cine), pages: BD.pagesBD(BD.cine),
      planches: BD.cine.planches.map((p) => ({ duree: p.duree, bruitage: p.bruitage })) }))
    fs.writeFileSync(dossier, JSON.stringify(h, null, 1))
  } else if (mode === 'images') {
    fs.mkdirSync(dossier, { recursive: true })
    for (const t of a.split(',').map(Number)) {
      const pngs = await page.evaluate(([t, c]) => window.rendu(t, c), [t, [...CALQUES, 'tout']])
      ;[...CALQUES, 'tout'].forEach((k, i) => fs.writeFileSync(path.join(dossier, `t${t.toFixed(2)}-${k}.png`), Buffer.from(pngs[i], 'base64')))
    }
  } else {
    fs.mkdirSync(dossier, { recursive: true })
    const debut = Math.round(Number(a) * FPS), fin = Math.min(Math.round(Number(b) * FPS), Math.round(total * FPS))
    const ffs = CALQUES.map((k) => {
      const opaque = k === 'fond'
      const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
        '-c:v', 'prores_ks', '-profile:v', opaque ? '3' : '4', '-pix_fmt', opaque ? 'yuv422p10le' : 'yuva444p10le',
        '-vendor', 'apl0', '-qscale:v', opaque ? '9' : '12', '-r', String(FPS), path.join(dossier, `${k}.mov`)]
      if (!opaque) args.splice(args.indexOf('-qscale:v'), 0, '-alpha_bits', '8')
      const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] })
      return ff
    })
    const t0 = Date.now()
    for (let f = debut; f < fin; f++) {
      const pngs = await page.evaluate(([t, c]) => window.rendu(t, c), [f / FPS, CALQUES])
      await Promise.all(ffs.map((ff, i) => ff.stdin.write(Buffer.from(pngs[i], 'base64')) ? null : new Promise((r) => ff.stdin.once('drain', r))))
      if ((f - debut) % 150 === 0) console.log(`${version} ${dossier} image ${f - debut}/${fin - debut}, ${((Date.now() - t0) / 1000).toFixed(0)} s`)
    }
    for (const ff of ffs) ff.stdin.end()
    await Promise.all(ffs.map((ff) => new Promise((r) => ff.on('close', r))))
  }
  await br.close()
})()
