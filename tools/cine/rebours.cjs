// LES TROIS COMPTES À REBOURS DE L'OUVERTURE (planches rebours-1 à 3).
//
//   node tools/cine/rebours.cjs public/assets/cine
//
// Pourquoi ce script : l'ouverture montre trois fois le compte à rebours qui
// s'est allumé quand on a su que le front viendrait (09 ans 11 mois 28 jours,
// puis 08 ans 4 mois 11 jours, puis 02 ans 1 mois 19 jours). Ce doit être LE
// MÊME panneau que celui du hub, pas une imitation : le joueur le retrouvera
// sur la paroi en ouvrant les yeux. Le panneau est donc peint par la vraie
// fonction du jeu (src/game/compteAReboursVue.ts, transpilée telle quelle),
// avec les vraies polices (public/assets/fonts), vu de face.
//
// LES HEURES, MINUTES ET SECONDES SONT INCONNUES (le concepteur, 05/12) : au
// début, on sait l'année, le mois, le jour, pas encore la seconde — c'est
// tout l'enjeu du télescope. Leurs cases restent sur le panneau, mais
// affichent « -- ».
//
// Il faut Playwright et son Chromium (préinstallés dans l'environnement
// d'analyse) ; rien d'autre que le dépôt.

const fs = require('fs')
const path = require('path')
const ts = require('typescript')
const { chromium } = require('playwright')

const RACINE = path.resolve(__dirname, '..', '..')
const W = 1600
const H = 900

const PLANCHES = [
  { nom: 'rebours-1', date: ['09', '11', '28'] },
  { nom: 'rebours-2', date: ['08', '04', '11'] },
  { nom: 'rebours-3', date: ['02', '01', '19'] },
]

function police(famille, poids, fichier) {
  const b64 = fs.readFileSync(path.join(RACINE, 'public/assets/fonts', fichier)).toString('base64')
  return `@font-face { font-family: ${famille}; font-weight: ${poids}; src: url(data:font/woff2;base64,${b64}) format('woff2'); }`
}

;(async () => {
  const dossier = path.resolve(process.argv[2] || path.join(RACINE, 'public/assets/cine'))
  // la vraie fonction du hub : le module n'importe rien, il se transpile seul
  const source = fs.readFileSync(path.join(RACINE, 'src/game/compteAReboursVue.ts'), 'utf8')
  const js = ts
    .transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } })
    .outputText.replace(/^export /gm, '')
  const css = [
    police('"IBM Plex Mono"', 600, 'plex-mono-600-latin.woff2'),
    police('"IBM Plex Mono"', 600, 'plex-mono-600-latin-ext.woff2'),
    police('Michroma', 400, 'michroma-400-latin.woff2'),
    police('Michroma', 400, 'michroma-400-latin-ext.woff2'),
  ].join('\n')

  const b = await chromium.launch()
  const page = await b.newPage({ viewport: { width: W, height: H } })
  await page.setContent(`<!doctype html><style>${css} body{margin:0;background:#000}</style>
    <canvas id="c" width="${W}" height="${H}"></canvas>
    <span style="font:600 20px 'IBM Plex Mono'">0</span><span style="font:20px Michroma">É</span>
    <script>${js}; window.dessinePanneauRebours = dessinePanneauRebours</script>`)
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => Promise.all([document.fonts.load('600 40px "IBM Plex Mono"'), document.fonts.load('20px Michroma')]))

  for (const p of PLANCHES) {
    const donnees = await page.evaluate(
      ({ date, W, H }) => {
        const c = document.getElementById('c')
        const g = c.getContext('2d')
        // le fond : une paroi sombre, à peine éclairée par le panneau — le
        // texte de la cinématique se lit dessous, en bas de l'image
        g.fillStyle = '#020407'
        g.fillRect(0, 0, W, H)
        const halo = g.createRadialGradient(W / 2, 400, 40, W / 2, 400, 760)
        halo.addColorStop(0, 'rgba(255, 140, 70, 0.10)')
        halo.addColorStop(0.45, 'rgba(70, 110, 140, 0.05)')
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)')
        g.fillStyle = halo
        g.fillRect(0, 0, W, H)
        // un grain fin, sans quoi le dégradé se découpe en bandes une fois
        // compressé
        const img = g.getImageData(0, 0, W, H)
        let graine = 21
        for (let i = 0; i < img.data.length; i += 4) {
          graine = (graine * 1103515245 + 12345) & 0x7fffffff
          const n = ((graine >> 16) % 7) - 3
          img.data[i] += n
          img.data[i + 1] += n
          img.data[i + 2] += n
        }
        g.putImageData(img, 0, 0)
        const cases = [
          { valeur: date[0], legende: 'ANNÉES' },
          { valeur: date[1], legende: 'MOIS' },
          { valeur: date[2], legende: 'JOURS' },
          { valeur: '--', legende: 'HEURES' },
          { valeur: '--', legende: 'MIN' },
          { valeur: '--', legende: 'SEC' },
        ]
        // de face : la base horizontale, centrée, la face au-dessus
        const L = 1000
        const h = 280
        window.dessinePanneauRebours(g, { gx: (W - L) / 2, gy: 400 + h / 2, dx: (W + L) / 2, dy: 400 + h / 2, h }, cases, {
          arrete: false,
          temps: 0,
          opacite: 1,
          titre: 'ARRIVÉE DU FRONT',
        })
        return c.toDataURL('image/webp', 0.9)
      },
      { date: p.date, W, H },
    )
    const sortie = path.join(dossier, `${p.nom}.webp`)
    fs.writeFileSync(sortie, Buffer.from(donnees.split(',')[1], 'base64'))
    console.log('écrit', sortie)
  }
  await b.close()
})()
