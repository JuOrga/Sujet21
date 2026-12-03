// LE FROID EN HAUT, LA CHALEUR EN BAS — sur les modules de la station.
//
// Retour du concepteur (02/12) : sur le plan de la station, on ne voyait pas
// assez que la rangée du haut demande la glace et celle du bas la vapeur. Il
// proposait de le dire sur les modules eux-mêmes, sur leur paroi, ou par un
// effet animé : « l'effet de chaleur sur les modules du bas, et de givre
// avec aura sur ceux du haut ».
//
// Le haut se GIVRE : une croûte de glace sur l'arête et les épaulements de
// la caisse, des stalactites sous son ventre, une aura froide qui respire et
// des cristaux qui dérivent autour. Le bas CHAUFFE : une aura de braise qui
// vacille, la caisse entière qui ondule dans l'air chaud (une vraie
// déformation, par bandes — pas un voile posé dessus), des filets d'air
// brûlant et des bouffées de vapeur qui montent.
//
// Seuls les modules de la STATION le portent (scene.ts) : les salles de la
// mini-carte disent déjà leur mécanique par leur icône.

/** Un hasard figé : la même croûte et les mêmes stalactites à chaque image. */
const fige = (i: number): number => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** L'AURA, derrière le caisson : froide et lente en haut, chaude et
 *  vacillante en bas. `force` va de 0 (éteint) à 1. */
export function auraRangee(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rangee: 'haut' | 'bas', t: number, force: number): void {
  if (force <= 0) return
  const froid = rangee === 'haut'
  const souffle = froid ? 0.5 + 0.5 * Math.sin(t * 1.3) : 0.5 + 0.3 * Math.sin(t * 5.1) + 0.2 * Math.sin(t * 8.7)
  const a = force * (froid ? 0.22 + 0.16 * souffle : 0.3 + 0.18 * souffle)
  const rgb = froid ? '150,225,255' : '255,130,50'
  g.save()
  // une ellipse, à la forme de la caisse
  g.translate(x, y + (froid ? 0 : h * 0.08))
  g.scale(1, (h * 1.25) / w)
  const r = w * 0.78
  const aura = g.createRadialGradient(0, 0, r * 0.35, 0, 0, r)
  aura.addColorStop(0, `rgba(${rgb},${a})`)
  aura.addColorStop(0.6, `rgba(${rgb},${a * 0.45})`)
  aura.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = aura
  g.beginPath()
  g.arc(0, 0, r, 0, 6.283)
  g.fill()
  g.restore()
}

/** LE GIVRE, posé sur le caisson (après lui, avant son voile). */
export function givre(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, force: number): void {
  if (force <= 0) return
  const pan = h * 0.14
  const a = x - w / 2, b = x + w / 2, c = y - h / 2, d = y + h / 2
  g.save()
  g.globalAlpha *= force

  // LA CROÛTE : le long de l'arête du haut et des deux épaulements, puis
  // elle s'amincit en descendant les flancs jusqu'aux sas
  const bord: [number, number][] = [
    [a, c + pan + h * 0.18],
    [a, c + pan],
    [a + pan, c],
    [b - pan, c],
    [b, c + pan],
    [b, c + pan + h * 0.18],
  ]
  const pts: [number, number, number][] = []
  for (let s = 0; s < bord.length - 1; s++) {
    const [x0, y0] = bord[s], [x1, y1] = bord[s + 1]
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (h * 0.06)))
    for (let k = 0; k < n; k++) {
      const u = k / n
      pts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, s])
    }
  }
  pts.push([...bord[bord.length - 1], bord.length - 2])
  g.beginPath()
  g.moveTo(pts[0][0], pts[0][1])
  for (const p of pts) g.lineTo(p[0], p[1])
  // le retour, vers l'intérieur, en dents de glace
  for (let i = pts.length - 1; i >= 0; i--) {
    const [px, py, s] = pts[i]
    const flanc = s === 0 || s === bord.length - 2
    const ep = h * (flanc ? 0.02 + 0.03 * fige(i) : 0.035 + 0.06 * fige(i))
    // vers le centre de la caisse
    const vx = x - px, vy = y - py, l = Math.hypot(vx, vy) || 1
    g.lineTo(px + (vx / l) * ep, py + (vy / l) * ep)
  }
  g.closePath()
  const croute = g.createLinearGradient(0, c, 0, c + h * 0.3)
  croute.addColorStop(0, 'rgba(245,252,255,0.95)')
  croute.addColorStop(1, 'rgba(180,225,250,0.75)')
  g.fillStyle = croute
  g.fill()
  g.strokeStyle = 'rgba(140,210,255,0.55)'
  g.lineWidth = Math.max(0.6, h * 0.008)
  g.stroke()

  // LES STALACTITES sous le ventre de la caisse
  const n = 9
  for (let i = 0; i < n; i++) {
    const u = 0.08 + (0.84 * (i + 0.2 + 0.6 * fige(i + 40))) / n
    const sx = a + pan + (b - a - 2 * pan) * u
    const l = h * (0.03 + 0.045 * fige(i + 70))
    const lg = h * (0.018 + 0.014 * fige(i + 90))
    const st = g.createLinearGradient(0, d, 0, d + l)
    st.addColorStop(0, 'rgba(235,250,255,0.95)')
    st.addColorStop(1, 'rgba(170,225,255,0.15)')
    g.fillStyle = st
    g.beginPath()
    g.moveTo(sx - lg, d - 1)
    g.lineTo(sx + lg, d - 1)
    g.lineTo(sx, d + l)
    g.closePath()
    g.fill()
    // la goutte qui scintille au bout
    const scint = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7)
    g.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * scint})`
    g.fillRect(sx - 0.6, d + l - 1.4, 1.2, 1.2)
  }

  // LES CRISTAUX, qui dérivent lentement autour du module
  g.strokeStyle = 'rgba(225,245,255,0.9)'
  g.lineWidth = Math.max(0.5, h * 0.007)
  for (let i = 0; i < 7; i++) {
    const ang = fige(i + 10) * 6.283 + t * (0.08 + 0.05 * fige(i + 20))
    const rx = w * (0.58 + 0.1 * fige(i + 30)), ry = h * (0.62 + 0.12 * fige(i + 50))
    const cx = x + Math.cos(ang) * rx, cy = y + Math.sin(ang) * ry
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.6 + i * 2.3))
    const r = h * (0.018 + 0.012 * fige(i + 60))
    g.globalAlpha = force * tw
    g.beginPath()
    for (let k = 0; k < 3; k++) {
      const q = (k * Math.PI) / 3 + t * 0.4
      g.moveTo(cx - Math.cos(q) * r, cy - Math.sin(q) * r)
      g.lineTo(cx + Math.cos(q) * r, cy + Math.sin(q) * r)
    }
    g.stroke()
  }
  g.restore()
}

// LA CHALEUR QUI ONDULE : le caisson est peint sur une toile à part, puis
// reposé par bandes horizontales décalées d'une sinusoïde qui monte — l'air
// chaud qui tremble devant la caisse. Une toile par module, réutilisée.
const toiles = new Map<string, HTMLCanvasElement>()

/** Peint `peindre` (un caisson centré en x, y, de w × h, sas compris)
 *  à travers l'air chaud. `force` règle l'amplitude. */
export function ondule(
  g: CanvasRenderingContext2D,
  cle: string,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
  force: number,
  peindre: (c: CanvasRenderingContext2D) => void,
): void {
  const tr = g.getTransform()
  const s = Math.hypot(tr.a, tr.b)
  if (force <= 0.02 || typeof document === 'undefined' || !(s > 0)) return peindre(g)
  // la caisse, ses sas (22 % de la hauteur de part et d'autre) et son ombre
  const mx = h * 0.3 + 8, my = h * 0.12 + 10
  const W = Math.ceil((w + 2 * mx) * s), H = Math.ceil((h + 2 * my) * s)
  let toile = toiles.get(cle)
  if (!toile) toiles.set(cle, (toile = document.createElement('canvas')))
  if (toile.width !== W || toile.height !== H) (toile.width = W), (toile.height = H)
  const c = toile.getContext('2d')!
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.clearRect(0, 0, W, H)
  c.setTransform(s, 0, 0, s, (w / 2 + mx - x) * s, (h / 2 + my - y) * s)
  peindre(c)
  // reposée par bandes : plus d'amplitude en haut, où l'air chaud monte
  const N = 18
  const x0 = x - w / 2 - mx, y0 = y - h / 2 - my
  const A = h * 0.012 * force
  for (let i = 0; i < N; i++) {
    const sy = Math.floor((i * H) / N), sh = Math.ceil(((i + 1) * H) / N) - sy
    const haut = 1 - i / N
    const dx = A * (0.4 + 0.9 * haut) * Math.sin(i * 0.85 + t * 5.2) + A * 0.4 * Math.sin(i * 2.1 - t * 3.1)
    // un pixel de recouvrement : pas de fil de ciel entre deux bandes
    g.drawImage(toile, 0, sy, W, Math.min(sh + 1, H - sy), x0 + dx, y0 + sy / s, W / s, Math.min(sh + 1, H - sy) / s)
  }
}

/** LES FILETS D'AIR CHAUD ET LA VAPEUR, au-dessus du caisson. */
export function chaleur(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, force: number): void {
  if (force <= 0) return
  const c = y - h / 2
  const haut = h * 0.36
  g.save()
  g.globalAlpha *= force
  g.lineCap = 'round'
  // les filets : des lignes qui serpentent en montant, et s'effacent
  for (let k = 0; k < 5; k++) {
    const bx = x + w * (-0.32 + 0.16 * k)
    const ph = k * 1.9
    const grad = g.createLinearGradient(0, c, 0, c - haut)
    grad.addColorStop(0, 'rgba(255,180,110,0.16)')
    grad.addColorStop(1, 'rgba(255,180,110,0)')
    g.strokeStyle = grad
    // larges et pâles : un trouble de l'air, pas un trait dessiné
    g.lineWidth = Math.max(2, h * 0.06)
    g.beginPath()
    for (let i = 0; i <= 10; i++) {
      const u = i / 10
      const px = bx + Math.sin(u * 7 - t * 3.2 + ph) * h * 0.03 * (0.4 + u)
      const py = c - h * 0.02 - u * haut
      if (i === 0) g.moveTo(px, py)
      else g.lineTo(px, py)
    }
    g.stroke()
  }
  // la vapeur : des bouffées qui montent, gonflent et se dissipent
  for (let k = 0; k < 4; k++) {
    const u = (t * 0.22 + k * 0.25) % 1
    const px = x + w * (-0.28 + 0.19 * k) + Math.sin(t * 0.9 + k) * h * 0.04
    const py = c - u * haut * 1.1
    const r = h * (0.06 + 0.1 * u)
    const v = g.createRadialGradient(px, py, 0, px, py, r)
    v.addColorStop(0, `rgba(255,236,220,${0.28 * (1 - u)})`)
    v.addColorStop(1, 'rgba(255,236,220,0)')
    g.fillStyle = v
    g.beginPath()
    g.arc(px, py, r, 0, 6.283)
    g.fill()
  }
  // les braises qui s'échappent
  g.globalCompositeOperation = 'lighter'
  for (let k = 0; k < 6; k++) {
    const u = (t * 0.35 + fige(k + 5)) % 1
    const px = x + w * (fige(k + 15) - 0.5) * 0.9 + Math.sin(t * 2 + k) * h * 0.03
    const py = c + h * 0.05 - u * haut * 1.2
    g.fillStyle = `rgba(255,${150 + Math.round(60 * (1 - u))},60,${0.9 * (1 - u)})`
    g.fillRect(px - 0.8, py - 0.8, 1.6, 1.6)
  }
  g.restore()
}

/** LA TÔLE QUI CHAUFFE, posée sur le caisson du bas (avant son voile) : un
 *  rougeoiement qui monte du ventre et vacille, et l'arête basse portée au
 *  rouge. */
export function fournaise(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, force: number): void {
  if (force <= 0) return
  const pan = h * 0.14
  const a = x - w / 2, b = x + w / 2, c = y - h / 2, d = y + h / 2
  const vac = 0.75 + 0.15 * Math.sin(t * 6.3) + 0.1 * Math.sin(t * 11.1)
  g.save()
  g.globalAlpha *= force
  g.beginPath()
  g.moveTo(a + pan, c)
  g.lineTo(b - pan, c)
  g.lineTo(b, c + pan)
  g.lineTo(b, d - pan)
  g.lineTo(b - pan, d)
  g.lineTo(a + pan, d)
  g.lineTo(a, d - pan)
  g.lineTo(a, c + pan)
  g.closePath()
  g.save()
  g.clip()
  g.globalCompositeOperation = 'lighter'
  const r = g.createLinearGradient(0, d, 0, c + h * 0.2)
  r.addColorStop(0, `rgba(255,95,30,${0.32 * vac})`)
  r.addColorStop(1, 'rgba(255,95,30,0)')
  g.fillStyle = r
  g.fillRect(a, c, w, h)
  g.restore()
  // l'arête du bas, chauffée au rouge
  g.globalCompositeOperation = 'lighter'
  g.strokeStyle = `rgba(255,120,50,${0.55 * vac})`
  g.lineWidth = Math.max(1, h * 0.018)
  g.beginPath()
  g.moveTo(b, d - pan)
  g.lineTo(b - pan, d)
  g.lineTo(a + pan, d)
  g.lineTo(a, d - pan)
  g.stroke()
  g.restore()
}
