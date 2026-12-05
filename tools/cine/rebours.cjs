// LE FOND DU COMPTE À REBOURS DE L'OUVERTURE (planche rebours-fond).
//
//   node tools/cine/rebours.cjs public/assets/cine
//
// Le panneau lui-même n'est plus dans l'image : depuis le 05/12, le lecteur
// le peint EN DIRECT par la vraie fonction du hub (compteAReboursVue.ts,
// via compteurCine.ts), pour que ses chiffres roulent (le concepteur :
// « une animation sur le passage d'un chiffre à l'autre ») et qu'il reste
// net à toute taille d'écran. Les trois images rebours-1 à 3, peintes
// d'avance en 1600 × 900, sont retirées.
//
// Reste le fond : une paroi sombre, le halo ambré que le panneau jette
// autour de lui (centré sur sa place, panneauCompteur), un grain fin. Le bas
// reste noir : c'est la bande des sous-titres.
//
// Il faut Playwright et son Chromium (préinstallés dans l'environnement
// d'analyse) ; rien d'autre que le dépôt.

const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright')

const RACINE = path.resolve(__dirname, '..', '..')
// le format des planches et de la toile du compteur (cinelecteur.ts)
const W = 2560
const H = 1440

;(async () => {
  const dossier = path.resolve(process.argv[2] || path.join(RACINE, 'public/assets/cine'))
  const b = await chromium.launch()
  const page = await b.newPage({ viewport: { width: 800, height: 450 } })
  await page.setContent(`<!doctype html><canvas id="c" width="${W}" height="${H}"></canvas>`)
  const donnees = await page.evaluate(
    ({ W, H }) => {
      const c = document.getElementById('c')
      const g = c.getContext('2d')
      g.fillStyle = '#020407'
      g.fillRect(0, 0, W, H)
      // le halo, centré sur le panneau (à 44 % de la hauteur, compteurCine.ts)
      const cy = H * 0.444
      const halo = g.createRadialGradient(W / 2, cy, W * 0.025, W / 2, cy, W * 0.475)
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
      return c.toDataURL('image/webp', 0.9)
    },
    { W, H },
  )
  const sortie = path.join(dossier, 'rebours-fond.webp')
  fs.writeFileSync(sortie, Buffer.from(donnees.split(',')[1], 'base64'))
  console.log('écrit', sortie)
  await b.close()
})()
