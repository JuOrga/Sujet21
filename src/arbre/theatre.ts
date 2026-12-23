// LE THÉÂTRE DES GESTES : dans la fiche de l'arbre, chaque nœud JOUE ce qu'il
// apprend, en une boucle de quelques secondes.
//
// Une phrase ne dit pas ce qu'est un grappin ou une mue ; trois secondes
// d'image, si. Rien n'est filmé : tout se redessine (420 × 190 unités), donc
// aucune vidéo à livrer, et la touche montrée est toujours celle du joueur.
//
// Chaque scène : [sa durée en secondes, l'instant qui parle, son dessin]. Le
// dessin lit T (0..1, où en est la boucle) et sec (le temps qui coule, pour
// la houle). `fixe` montre l'instant qui parle, sans bouger : « moins
// d'animations », et les captures.

type Boule = [number, number, number]
type Scene = [number, number, () => void]
/** Les boutons que les scènes montrent, par leur rôle. */
export type Touche = 'second' | 'glace' | 'vapeur' | 'eau' | 'coque' | 'capsule'
let touches: Readonly<Record<Touche, string>> = {
  second: 'second geste',
  glace: 'gel',
  vapeur: 'vapeur',
  eau: 'eau',
  coque: 'gel, tenu',
  capsule: 'gel + vapeur',
}
/** Le théâtre parle les touches du joueur (clavier ou manette). */
export function touchesDuTheatre(t: Readonly<Record<Touche, string>>): void {
  touches = t
}

const W = 420
const H = 190
/** la finesse de la nappe d'eau : c'est elle qui coûte, pixel par pixel */
const F = 1.5
let nappe: HTMLCanvasElement | null = null
let n!: CanvasRenderingContext2D
let c!: CanvasRenderingContext2D
let T = 0
let sec = 0
const p = (a: number, b: number): number => {
  const k = Math.min(1, Math.max(0, (T - a) / (b - a)))
  return k * k * (3 - 2 * k)
}
const lin = (a: number, b: number): number => Math.min(1, Math.max(0, (T - a) / (b - a)))
const va = (a: number, b: number, k: number): number => a + (b - a) * k
const dans = (a: number, b: number): boolean => T >= a && T < b
const sur = (pts: number[][], k: number): number[] => {
  // un point le long d'une ligne brisée arrondie
  const u = k * (pts.length - 1),
    i = Math.min(pts.length - 2, Math.floor(u)),
    t = u - i
  const [a, b, d, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]
  return [0, 1].map(
    (j) =>
      0.5 *
      (2 * b[j] +
        (d[j] - a[j]) * t +
        (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t +
        (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t),
  )
}

// ---- la matière
/** L'eau : des boules floues qui s'additionnent, puis un seuil. Deux gouttes
 *  proches se touchent d'elles-mêmes, comme dans la cuve. */
function eau(boules: readonly (readonly number[])[], vie = 1): void {
  if (!nappe) {
    nappe = document.createElement('canvas')
    nappe.width = W * F
    nappe.height = H * F
    n = nappe.getContext('2d', { willReadFrequently: true })!
  }
  n.setTransform(F, 0, 0, F, 0, 0)
  n.globalCompositeOperation = 'source-over'
  n.clearRect(0, 0, W, H)
  n.globalCompositeOperation = 'lighter'
  for (const [x, y, r] of boules) {
    if (r < 0.6) continue
    const R = r * 1.9,
      g = n.createRadialGradient(x, y, 0, x, y, R)
    for (let i = 0; i <= 8; i++) {
      const d = i / 8
      g.addColorStop(d, `rgba(255,255,255,${((1 - d * d) ** 2).toFixed(3)})`)
    }
    n.fillStyle = g
    n.beginPath()
    n.arc(x, y, R, 0, 7)
    n.fill()
  }
  const w = nappe.width,
    h = nappe.height,
    im = n.getImageData(0, 0, w, h),
    d = im.data,
    a = new Uint8ClampedArray(w * h)
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]
  const o = 3 * w + 3
  for (let i = 0; i < a.length; i++) {
    const v = a[i],
      j = i * 4
    if (v < 122) {
      d[j + 3] = 0
      continue
    }
    const bord = Math.max(0, 1 - (v - 122) / 70),
      pente = i > o ? (v - a[i - o]) / 34 : 0,
      lum = Math.max(0, pente),
      omb = Math.max(0, -pente)
    const z = lum * 1.15 * bord + bord * 0.22
    d[j] = 26 + 210 * z - 16 * omb
    d[j + 1] = 122 + 128 * z - 60 * omb
    d[j + 2] = 188 + 67 * z - 62 * omb
    d[j + 3] = Math.min(1, (v - 122) / 16) * 245 * vie
  }
  n.putImageData(im, 0, 0)
  n.globalCompositeOperation = 'source-atop'
  const [gx, gy, gr] = boules.reduce((a, b) => (b[2] > a[2] ? b : a)),
    q = n.createRadialGradient(gx - gr * 0.45, gy - gr * 0.5, 0, gx, gy, gr * 2.2)
  q.addColorStop(0, 'rgba(150,226,255,.62)')
  q.addColorStop(0.42, 'rgba(70,170,226,.18)')
  q.addColorStop(1, 'rgba(4,34,84,.42)')
  n.fillStyle = q
  n.fillRect(0, 0, W, H)
  c.drawImage(nappe, 0, 0, W, H)
}
const M = (x: number, y: number, r: number, al = 0, an = 0): Boule[] => {
  // un corps : un gros volume et sa houle
  const b: Boule[] = [[x, y, r * 0.86]]
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + sec * 0.5,
      q = r * (0.34 + 0.07 * Math.sin(sec * 2.1 + i * 1.9))
    const u = Math.cos(a) * q * (1 + al),
      v = (Math.sin(a) * q) / (1 + al * 0.5)
    b.push([x + u * Math.cos(an) - v * Math.sin(an), y + u * Math.sin(an) + v * Math.cos(an), r * 0.42])
  }
  return b
}
const bras = (x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, m = 14): Boule[] =>
  Array.from({ length: m + 1 }, (_, i) => {
    const k = i / m
    return [va(x0, x1, k), va(y0, y1, k) + Math.sin(k * 5 + sec * 2) * 1.4, va(r0, r1, k)] as Boule
  })
const COUPE = [1, 0.93, 1.05, 0.95, 1.03, 0.9, 1.02]
function contour(x: number, y: number, r: number, rot: number): void {
  c.beginPath()
  COUPE.forEach((k, i) => {
    const a = rot + (i * 6.283) / 7
    c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k)
  })
  c.closePath()
}
function glace(x: number, y: number, r: number, rot = 0, vie = 1, creuse = 0): void {
  if (vie <= 0 || r < 1) return
  c.save()
  c.globalAlpha *= vie
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r)
  g.addColorStop(0, '#e9faff')
  g.addColorStop(0.45, '#9fd2e8')
  g.addColorStop(1, '#4f87a6')
  contour(x, y, r, rot)
  if (creuse) c.arc(x, y, r * creuse, 0, 6.284, true)
  c.fillStyle = g
  c.fill('evenodd')
  c.lineWidth = 1
  c.strokeStyle = 'rgba(255,255,255,.4)'
  if (!creuse) {
    const cx = x - r * 0.12,
      cy = y - r * 0.1
    c.beginPath()
    COUPE.forEach((k, i) => {
      const a = rot + (i * 6.283) / 7
      c.moveTo(cx, cy)
      c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k)
    })
    c.stroke()
  }
  contour(x, y, r, rot)
  c.lineWidth = 1.6
  c.strokeStyle = 'rgba(240,252,255,.9)'
  c.stroke()
  c.restore()
}
function gaz(x: number, y: number, r: number, vie = 1, al = 1, an = 0): void {
  if (vie <= 0 || r < 1) return
  c.save()
  c.globalAlpha *= vie
  c.translate(x, y)
  c.rotate(an)
  c.scale(al, 1 / Math.sqrt(al))
  c.rotate(-an)
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4 + sec * (0.25 + (i % 3) * 0.08),
      q = r * Math.sqrt(i / 15) * 0.92,
      R = r * (0.44 + 0.12 * Math.sin(i * 1.7 + sec * 1.3)),
      u = Math.cos(a) * q,
      v = Math.sin(a) * q
    const g = c.createRadialGradient(u - R * 0.25, v - R * 0.3, 0, u, v, R)
    g.addColorStop(0, 'rgba(255,250,240,.46)')
    g.addColorStop(0.55, 'rgba(244,220,188,.26)')
    g.addColorStop(1, 'rgba(230,190,146,0)')
    c.fillStyle = g
    c.beginPath()
    c.arc(u, v, R, 0, 7)
    c.fill()
  }
  c.restore()
}
// ---- le décor
function mur(x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(x, y, x + w * 0.3, y + h)
  g.addColorStop(0, '#4a5668')
  g.addColorStop(1, '#202833')
  c.fillStyle = g
  c.fillRect(x, y, w, h)
  c.fillStyle = 'rgba(210,228,246,.4)'
  c.fillRect(x, y, w, 1.4)
  c.fillRect(x, y, 1.2, h)
  c.fillStyle = 'rgba(0,0,0,.45)'
  c.fillRect(x, y + h - 2, w, 2)
}
function vise(x: number, y: number, v = 1): void {
  if (v <= 0) return
  c.save()
  c.globalAlpha *= Math.min(1, v)
  c.strokeStyle = '#fff'
  c.lineWidth = 1.6
  c.beginPath()
  c.arc(x, y, 7, 0, 7)
  c.stroke()
  c.beginPath()
  for (const [u, w] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    c.moveTo(x + u * 10, y + w * 10)
    c.lineTo(x + u * 14, y + w * 14)
  }
  c.stroke()
  c.restore()
}
function trait(pts: number[][], coul = 'rgba(255,255,255,.55)', l = 1.5, tir = [3, 5]): void {
  c.save()
  c.strokeStyle = coul
  c.lineWidth = l
  c.setLineDash(tir)
  c.lineCap = 'round'
  c.beginPath()
  pts.forEach((q) => c.lineTo(q[0], q[1]))
  c.stroke()
  c.restore()
}
function rayon(pts: number[][], v = 1): void {
  c.save()
  c.globalAlpha *= v
  c.lineJoin = 'round'
  for (const [l, k] of [
    [9, 'rgba(255,70,80,.2)'],
    [4, 'rgba(255,90,96,.55)'],
    [1.6, '#ffe2de'],
  ] as [number, string][]) {
    c.strokeStyle = k
    c.lineWidth = l
    c.beginPath()
    pts.forEach((q) => c.lineTo(q[0], q[1]))
    c.stroke()
  }
  c.restore()
}
function flux(x: number, y: number, w: number, h: number, v = 1, an = 0): void {
  // un courant : des filets qui défilent
  c.save()
  c.globalAlpha *= v
  c.translate(x + w / 2, y + h / 2)
  c.rotate(an)
  c.beginPath()
  c.rect(-w / 2, -h / 2, w, h)
  c.clip()
  c.fillStyle = 'rgba(160,205,235,.10)'
  c.fillRect(-w / 2, -h / 2, w, h)
  c.strokeStyle = 'rgba(200,230,250,.55)'
  c.lineWidth = 1.4
  for (let i = 0; i < 12; i++) {
    const u = ((i * 71 + sec * 120) % (w + 50)) - w / 2 - 40,
      z = -h / 2 + (((i * 37) % 100) / 100) * h
    c.beginPath()
    c.moveTo(u, z)
    c.lineTo(u + 26, z)
    c.stroke()
  }
  c.restore()
}
function vide(x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, '#05060c')
  g.addColorStop(1, '#0c0d1c')
  c.fillStyle = g
  c.fillRect(x, y, w, h)
  c.fillStyle = '#aebbe0'
  for (let i = 0; i < 26; i++) c.fillRect(x + (((i * 53) % 97) / 97) * w, y + (((i * 31) % 89) / 89) * h, 1.2, 1.2)
  c.strokeStyle = 'rgba(255,120,110,.5)'
  c.setLineDash([5, 5])
  c.lineWidth = 1.2
  c.strokeRect(x, y, w, h)
  c.setLineDash([])
}
function zone(x: number, y: number, w: number, h: number, coul: string): void {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.fillStyle = coul + '26'
  c.fillRect(x, y, w, h)
  c.strokeStyle = coul + '55'
  c.lineWidth = 2
  for (let i = -h; i < w; i += 16) {
    const d = (sec * 8) % 16
    c.beginPath()
    c.moveTo(x + i + d, y + h)
    c.lineTo(x + i + h + d, y)
    c.stroke()
  }
  c.restore()
  c.strokeStyle = coul
  c.lineWidth = 1.4
  c.strokeRect(x, y, w, h)
}
function bouton(x: number, y: number, on: boolean): void {
  c.fillStyle = '#2b3542'
  c.fillRect(x - 13, y - 13, 26, 26)
  c.beginPath()
  c.arc(x, y, 8, 0, 7)
  c.fillStyle = on ? '#6dffb8' : '#0f1620'
  c.fill()
  c.strokeStyle = on ? '#d6ffec' : '#6c7e92'
  c.lineWidth = 1.6
  c.stroke()
}
function touche(quoi: Touche, on: boolean): void {
  const nom = touches[quoi]
  c.save()
  c.font = '600 12px "IBM Plex Mono", monospace'
  const w = c.measureText(nom).width + 18,
    y = 160 + (on ? 2 : 0)
  c.fillStyle = '#04060a'
  c.beginPath()
  c.roundRect(12, 163, w, 20, 6)
  c.fill()
  c.fillStyle = on ? '#6dffb8' : '#2d3847'
  c.beginPath()
  c.roundRect(12, y, w, 20, 6)
  c.fill()
  c.fillStyle = on ? '#04251a' : '#b9cadb'
  c.textBaseline = 'middle'
  c.fillText(nom, 21, y + 10.5)
  c.restore()
}
function pastilles(k: number, x = 392): void {
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.arc(x - i * 15, 172, 4.6, 0, 7)
    c.fillStyle = i < k ? '#f2c98e' : '#0d131b'
    c.fill()
    c.strokeStyle = '#8a7458'
    c.lineWidth = 1.2
    c.stroke()
  }
}

// ---- les gestes : [durée en s, instant parlant, dessin]
const G: Record<string, Scene> = {
  regroupement: [
    4,
    0.5,
    () => {
      const k = p(0.3, 0.72) * (1 - p(0.93, 1))
      const D: number[][] = [
        [80, 60, 15],
        [130, 135, 12],
        [205, 45, 13],
        [330, 130, 16],
        [350, 50, 11],
        [255, 150, 10],
      ]
      vise(240, 92, p(0.16, 0.22) - p(0.75, 0.85))
      eau([
        ...M(240, 92, va(9, 32, k)),
        ...D.map(([x, y, r], i) => {
          const q = Math.min(1, k * (1.12 + i * 0.02))
          return [va(x, 240, q), va(y, 92, q), r * (1 - q * 0.55)] as Boule
        }),
      ])
    },
  ],
  ancrage: [
    4.6,
    0.6,
    () => {
      mur(0, 0, W, 18)
      const x0 = 70,
        y0 = 128,
        x1 = 340,
        y1 = 52,
        k = p(0.38, 0.82) * (1 - p(0.95, 1))
      const x = va(x0, x1, k),
        y = va(y0, y1, k)
      eau([...M(x, y, 28), ...bras(x, y, x1, y1, 15, 13)])
      vise(x1, y1, p(0.18, 0.24))
      if (T > 0.22) {
        c.strokeStyle = '#fff'
        c.lineWidth = 2.4
        c.beginPath()
        c.moveTo(x1, 18)
        c.lineTo(x1, y1 - 5)
        c.stroke()
        c.fillStyle = '#fff'
        c.beginPath()
        c.arc(x1, y1, 4, 0, 7)
        c.fill()
      }
    },
  ],
  dash: [
    3.6,
    0.52,
    () => {
      const k = p(0.34, 0.8),
        s = p(0.34, 0.4) * (1 - p(0.62, 0.9))
      vise(46, 95, p(0.14, 0.2) - p(0.4, 0.46))
      const x = va(190, 370, k),
        q = va(190, -60, lin(0.33, 0.7))
      eau([...M(x, 95, 33 - 4 * p(0.33, 0.36), s * 0.9), ...(T > 0.33 ? M(q - 14, 95, 17) : [])])
      touche('second', dans(0.3, 0.4))
    },
  ],
  boulet: [
    4,
    0.6,
    () => {
      const k = lin(0.28, 0.62),
        pris = T > 0.62,
        X = va(110, 330, k),
        Y = 70 + k * k * 55 - Math.sin(k * 3.14) * 36
      c.strokeStyle = '#8a9db0'
      c.lineWidth = 5
      c.beginPath()
      c.arc(330, 116, 30, 0.15, 3)
      c.stroke()
      mur(300, 150, 60, 10)
      trait(
        Array.from({ length: 24 }, (_, i) => {
          const u = i / 23
          return [va(118, 328, u), 70 + u * u * 44 - Math.sin(u * 3.14) * 36]
        }),
      )
      eau([
        ...M(va(96, 74, p(0.28, 0.6)), 78, 32 - (T > 0.28 ? 5 : 0)),
        ...(T > 0.28
          ? pris
            ? [
                [330, 126, 14],
                [317, 122, 11],
                [343, 122, 11],
              ]
            : M(X, Y, 15)
          : []),
      ])
      if (pris) {
        c.strokeStyle = '#6dffb8'
        c.globalAlpha = 1 - p(0.7, 0.95)
        c.lineWidth = 2
        c.beginPath()
        c.arc(330, 116, 30 + 30 * p(0.62, 0.9), 0, 7)
        c.stroke()
        c.globalAlpha = 1
      }
      touche('second', dans(0.24, 0.34))
    },
  ],
  filament: [
    4.4,
    0.5,
    () => {
      mur(196, 0, 26, 78)
      mur(196, 112, 26, 78)
      const k = p(0.2, 0.46) - p(0.66, 0.9),
        x = va(110, 330, k)
      bouton(338, 95, T > 0.46)
      eau([...M(110, 95, va(35, 30, k)), ...(k > 0.02 ? bras(110, 95, x, 95, 15, 7, 24) : [])])
      touche('second', dans(0.16, 0.66))
    },
  ],
  grappin: [
    4.6,
    0.5,
    () => {
      vide(120, 104, 190, 86)
      mur(0, 0, W, 16)
      mur(0, 130, 112, 60)
      mur(318, 130, 102, 60)
      const b = p(0.16, 0.36),
        k = p(0.42, 0.8),
        X = 336,
        Y = 26
      const tx = va(66, X, b),
        ty = va(92, Y, b),
        x = va(66, X - 10, k),
        y = va(92, 62, k) - Math.sin(k * 3.14) * 12
      eau([
        ...M(x, y, 29),
        ...(b > 0.02 ? bras(x, y, tx, ty, 13, 6, 26) : []),
        ...(T > 0.36
          ? [
              [X - 9, Y - 2, 8],
              [X + 9, Y - 2, 8],
            ]
          : []),
      ])
      touche('second', dans(0.13, 0.8))
    },
  ],
  part: [
    5,
    0.62,
    () => {
      const o = p(0.3, 0.42),
        k = p(0.42, 0.82)
      mur(0, 150, W, 40)
      mur(270, 0, 22, 60)
      mur(270, va(60, -34, o), 22, 90)
      c.fillStyle = o > 0.1 ? '#6dffb8' : '#6c7e92'
      c.fillRect(82, 147, 56, 4)
      const x = va(110, 362, k)
      eau([...M(x, k ? va(108, 100, k) : 108, va(35, 29, p(0.3, 0.5))), ...(T > 0.3 ? M(110, 130, 17) : [])])
      touche('second', dans(0.26, 0.36))
    },
  ],
  reveil: [
    5,
    0.62,
    () => {
      const s = p(0.34, 0.5),
        a = p(0.55, 0.9),
        x = va(90, 190, a)
      mur(0, 150, W, 40)
      mur(230, 0, 22, 150)
      c.globalAlpha = 1 - s * 0.55
      eau(M(330, 108, 31))
      c.globalAlpha = 0.55 + s * 0.45
      eau(M(x, 128, 18))
      c.globalAlpha = 1
      const cx = s < 1 ? va(330, 90, s) : x,
        cy = s < 1 ? va(108, 128, s) - Math.sin(s * 3.14) * 46 : 128
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, 17)
      g.addColorStop(0, '#fff')
      g.addColorStop(0.3, 'rgba(185,240,255,.9)')
      g.addColorStop(1, 'rgba(120,200,255,0)')
      c.fillStyle = g
      c.beginPath()
      c.arc(cx, cy, 17, 0, 7)
      c.fill()
      touche('second', dans(0.3, 0.4))
    },
  ],
  miroir: [
    5,
    0.6,
    () => {
      const a = va(0.62, -0.7, p(0.3, 0.6)),
        X = 215,
        Y = 118,
        L = va(190, 138, p(0.3, 0.6)),
        on = T > 0.58 && T < 0.97
      bouton(329, 22, on)
      mur(0, 104, 12, 28)
      eau(M(X, Y, 30))
      rayon([
        [12, Y],
        [X, Y],
        [X + Math.cos(a) * L, Y + Math.sin(a) * L],
      ])
      vise(X + Math.cos(a) * 88, Y + Math.sin(a) * 88, 0.9)
      touche('second', T > 0.12)
    },
  ],
  solidification: [
    3.8,
    0.62,
    () => {
      const g = p(0.26, 0.36),
        x = va(70, 380, lin(0.05, 0.95))
      eau(M(x, 92, 30), 1 - g)
      glace(x, 92, 31, sec * 0.15, g)
      touche('glace', dans(0.24, 0.32))
    },
  ],
  coque: [
    5.2,
    0.5,
    () => {
      zone(150, 26, 104, 130, '#c9a95c')
      const casse = p(0.78, 0.82),
        x = va(62, 372, lin(0.18, 0.78)) - 26 * p(0.8, 0.95),
        v = 1 - casse
      mur(404, 0, 16, H)
      eau(M(x, 92, va(30, 21, p(0.08, 0.16)) + casse * 8))
      glace(x, 92, 34, 0.2, p(0.08, 0.16) * v, 0.66)
      if (casse)
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9 + 1
          glace(x + Math.cos(a) * (34 + 60 * p(0.79, 1)), 92 + Math.sin(a) * (34 + 50 * p(0.79, 1)), 8, a, 1 - p(0.88, 1))
        }
      touche('coque', dans(0.04, 0.18))
    },
  ],
  'glace-six': [
    4.8,
    0.6,
    () => {
      zone(130, 12, 230, 140, '#63b7e6')
      const x = va(50, 375, lin(0.04, 0.96)),
        g = p(0.4, 0.48)
      eau(M(x, 84, 30), 1 - g)
      glace(x, 84, 31, 0.3, g)
      if (g > 0.1 && g < 1) {
        c.strokeStyle = `rgba(230,250,255,${1 - g})`
        c.lineWidth = 3
        c.beginPath()
        c.arc(x, 84, 30 + g * 40, 0, 7)
        c.stroke()
      }
      touche('glace', dans(0.37, 0.46))
    },
  ],
  fissure: [
    3.8,
    0.6,
    () => {
      const u = lin(0.02, 1),
        x = 40 + 350 * u,
        y = 62 + Math.max(0, x - 185) * 0.52 * (T > 0.4 ? 1 : 0)
      mur(330, 0, 90, 84)
      trait([
        [40, 62],
        [326, 62],
      ])
      if (T > 0.4) gaz(x - 6, y - 30 - 26 * lin(0.4, 0.7), 10 + 34 * lin(0.4, 0.7), 1 - p(0.5, 0.8))
      glace(x, y, 26, 0.2 + sec * 0.1)
      if (T > 0.36) {
        c.strokeStyle = '#1b4257'
        c.lineWidth = 2
        c.beginPath()
        c.moveTo(x - 4, y - 24)
        c.lineTo(x + 2, y - 12)
        c.lineTo(x - 4, y - 5)
        c.lineTo(x + 1, y + 2)
        c.stroke()
      }
      vise(262, 104, p(0.2, 0.26) - p(0.46, 0.52))
      touche('second', dans(0.37, 0.46))
    },
  ],
  fissure2: [
    4.6,
    0.72,
    () => {
      const x = 24 + 372 * lin(0.02, 1),
        y = x < 125 ? 50 : x < 255 ? 50 + (x - 125) * 0.62 : 130.6 - (x - 255) * 0.6
      mur(175, 0, 26, 52)
      mur(290, 142, 26, 48)
      for (const [t, s] of [
        [0.29, -1],
        [0.635, 1],
      ])
        if (T > t)
          gaz(
            24 + (372 * (t - 0.02)) / 0.98,
            (s < 0 ? 22 : 158) + s * 16 * lin(t, t + 0.25),
            8 + 28 * lin(t, t + 0.25),
            1 - p(t + 0.08, t + 0.3),
          )
      glace(x, y, 23, 0.2 + sec * 0.1)
      touche('second', dans(0.26, 0.33) || dans(0.605, 0.68))
    },
  ],
  crampon: [
    4.6,
    0.6,
    () => {
      mur(0, 134, W, 56)
      const s = p(0.34, 0.37)
      flux(0, 40, W, 90, p(0.36, 0.46), 3.1416)
      const x = T < 0.36 ? va(40, 230, lin(0, 0.36)) : 230
      if (s) {
        c.strokeStyle = '#dff6ff'
        c.lineWidth = 3
        for (const d of [-12, 0, 12]) {
          c.beginPath()
          c.moveTo(x + d, 122)
          c.lineTo(x + d * 1.25, 122 + 24 * s)
          c.stroke()
        }
      }
      glace(x, 107, 27, 0.45)
      for (let i = 0; i < 3; i++) {
        const q = (T - 0.5 - i * 0.1) / 0.28
        if (q > 0 && q < 1) eau([[va(430, -20, q), 58 + i * 16, 7]])
      }
      touche('second', T > 0.32)
    },
  ],
  detente: [
    4,
    0.7,
    () => {
      mur(0, 0, 60, H)
      mur(360, 0, 60, 46)
      const k = lin(0.52, 0.9),
        x = va(88, 330, k),
        y = va(120, 78, k),
        s = 1 - p(0.5, 0.53),
        av = lin(0, 0.2)
      if (T < 0.2) glace(va(330, 88, av), va(150, 120, av), 26, 1)
      else {
        if (s > 0) {
          c.strokeStyle = '#dff6ff'
          c.lineWidth = 3
          for (const d of [-11, 0, 11]) {
            c.beginPath()
            c.moveTo(72, 120 + d)
            c.lineTo(72 - 24 * s, 120 + d * 1.25)
            c.stroke()
          }
        }
        if (T < 0.52)
          trait([
            [116, 115],
            [320, 80],
          ])
        vise(330, 78, p(0.28, 0.34) - p(0.52, 0.58))
        glace(x, y, 26, 1)
      }
      touche('second', dans(0.16, 0.52))
    },
  ],
  eclat: [
    3.6,
    0.55,
    () => {
      const k = lin(0.32, 0.55),
        touche2 = T > 0.55
      c.save()
      c.fillStyle = 'rgba(170,215,235,.35)'
      if (!touche2) {
        c.fillRect(300, 20, 9, 130)
        c.fillStyle = 'rgba(255,255,255,.55)'
        c.fillRect(300, 20, 2, 130)
      } else
        for (let i = 0; i < 12; i++)
          c.fillRect(302 + ((i * 17) % 50) * p(0.55, 0.9), 26 + i * 10 + 40 * p(0.55, 1) * ((i % 3) - 1), 6, 7)
      c.restore()
      mur(294, 0, 21, 20)
      mur(294, 150, 21, 40)
      glace(va(110, 96, p(0.32, 0.8)), 88, 31, 0.2)
      if (T > 0.32) glace(va(140, 296, k) + 90 * lin(0.55, 0.9), 88, 9, sec * 5, 1 - p(0.8, 0.95))
      vise(302, 88, p(0.14, 0.2) - p(0.5, 0.56))
      touche('second', dans(0.29, 0.38))
    },
  ],
  cale: [
    4.8,
    0.62,
    () => {
      const k = lin(0.26, 0.42),
        f = T < 0.42 ? va(0, 34, lin(0.1, 0.42)) : va(34, 42, p(0.42, 0.5))
      mur(0, 150, W, 40)
      mur(250, 0, 30, 22 + f)
      mur(250, 142 - 0, 30, 8)
      if (T > 0.26) glace(va(110, 262, k), va(92, 124, k), 17, 0.3 + (T < 0.42 ? sec * 4 : 0))
      const x = T < 0.55 ? 88 : va(88, 392, p(0.55, 0.92))
      if (T < 0.5) glace(x, 92, 28, 0.2)
      else eau(M(x, 94 - 10 * Math.sin(3.14 * p(0.6, 0.9)), 21, 0.5))
      touche('second', dans(0.22, 0.32))
    },
  ],
  vaporisation: [
    4,
    0.6,
    () => {
      for (let y = 0; y < H; y += 15) {
        c.fillStyle = '#54637a'
        c.fillRect(236, y, 12, 7)
      }
      const g = p(0.2, 0.32),
        k = p(0.36, 0.85),
        x = va(100, 340, k)
      eau(M(100, 92, 31), 1 - g)
      gaz(x, 92, 43, g, 1 + 0.5 * Math.sin(k * 3.14))
      touche('vapeur', dans(0.17, 0.26))
    },
  ],
  precipitation: [
    4.6,
    0.62,
    () => {
      vide(110, 116, 200, 74)
      mur(0, 134, 104, 56)
      mur(316, 134, 104, 56)
      const k = p(0.5, 0.7),
        x = va(60, 270, p(0.05, 0.45))
      gaz(va(x, 366, k), va(74, 100, k), va(46, 12, k), 1 - p(0.62, 0.74))
      vise(366, 96, p(0.3, 0.36) - p(0.66, 0.72))
      if (k > 0.15) {
        const D = [
          [-34, -20],
          [-50, 10],
          [-20, 26],
          [-64, -10],
          [10, -34],
        ]
        eau([
          ...M(366, 100, 31 * p(0.54, 0.74)),
          ...D.map(([a, b]) => [366 + a * 2 * (1 - k), 100 + b * (1 - k), 9 * (1 - p(0.68, 0.78))] as Boule),
        ])
      }
      touche('eau', dans(0.46, 0.56))
    },
  ],
  virage: [
    3.8,
    0.56,
    () => {
      mur(210, 74, 30, 116)
      mur(352, 0, 30, 74)
      const k = lin(0.2, 0.52),
        a = T < 0.52
      const q = a
        ? k < 0.55
          ? [va(60, 170, k / 0.55), 142]
          : [170, va(142, 46, (k - 0.55) / 0.45)]
        : [va(170, 296, p(0.52, 0.85)), 46]
      trait([
        [60, 142],
        [170, 142],
        [170, 46],
      ])
      gaz(q[0], q[1], 32, 1, 1.25, a && k > 0.55 ? 1.57 : 0)
      vise(170, 46, p(0.36, 0.4) - p(0.55, 0.6))
      touche('second', dans(0.36, 0.44))
    },
  ],
  lacet: [
    4.2,
    0.56,
    () => {
      mur(130, 0, 26, 104)
      mur(230, 102, 22, 88)
      mur(346, 0, 26, 96)
      const S = [
          [44, 60],
          [96, 140],
          [146, 142],
          [200, 60],
          [254, 44],
          [306, 132],
          [362, 138],
          [404, 96],
        ],
        k = p(0.1, 0.92),
        q = sur(S, k),
        r = sur(S, Math.min(1, k + 0.02))
      trait(Array.from({ length: 50 }, (_, i) => sur(S, i / 49)))
      gaz(q[0], q[1], 27, 1, 1.4, Math.atan2(r[1] - q[1], r[0] - q[0]))
      touche('second', dans(0.08, 0.92))
    },
  ],
  souffle: [
    4,
    0.56,
    () => {
      const k = p(0.32, 0.9),
        s = lin(0.28, 0.62)
      mur(0, 150, W, 40)
      gaz(74, 90, va(44, 36, p(0.28, 0.5)))
      if (T > 0.28)
        for (let i = 0; i < 4; i++) {
          const q = Math.max(0, Math.min(1, s * 1.4 - i * 0.1))
          gaz(110 + 210 * q, 90 + (i - 1.5) * 16 * q, 15 + 14 * q, (1 - q) * 0.9, 1.8)
        }
      glace(va(196, 372, k), 114, 24, 0.5 + k * 1.2)
      eau([
        [va(230, 400, p(0.36, 0.95)), 60, 12],
        [va(262, 420, p(0.38, 1)), 84, 8],
      ])
      touche('second', dans(0.25, 0.36))
      pastilles(T < 0.28 ? 3 : 2)
    },
  ],
  courant: [
    5,
    0.66,
    () => {
      const f = p(0.2, 0.34)
      gaz(62, 60, 40, 1 - p(0.4, 0.5))
      vide(120, 130, 180, 60)
      mur(0, 138, 114, 52)
      mur(306, 138, 114, 52)
      flux(60, 62, 340, 62, f * (1 - p(0.94, 1)))
      const g = p(0.42, 0.52)
      glace(va(62, 386, lin(0.54, 0.92)), va(78, 92, p(0.5, 0.6)), 26, 0.3, g)
      touche('second', dans(0.17, 0.28))
      pastilles(T < 0.2 ? 3 : 2)
    },
  ],
  aspiration: [
    4.2,
    0.5,
    () => {
      const D = [
          [60, 40, 10],
          [96, 146, 12],
          [330, 44, 11],
          [364, 130, 13],
          [290, 160, 8],
          [160, 28, 8],
        ],
        k = p(0.24, 0.74)
      gaz(212, 92, va(32, 52, k))
      eau(
        D.map(([x, y, r], i) => {
          const q = Math.min(1, k * (1 + i * 0.07)),
            a = q * 1.4
          const u = (x - 212) * (1 - q),
            v = (y - 92) * (1 - q)
          return [212 + u * Math.cos(a) - v * Math.sin(a), 92 + u * Math.sin(a) + v * Math.cos(a), r * (1 - p(0.6, 0.8))] as Boule
        }),
      )
      touche('second', dans(0.2, 0.74))
    },
  ],
  charge: [
    4.6,
    0.7,
    () => {
      const k = p(0.12, 0.42),
        d = p(0.62, 0.92)
      gaz(va(120, 340, d), 92, va(30, 44, k) - 8 * d, 1, 1 + 0.8 * Math.sin(d * 3.14))
      eau([
        [va(40, 120, k), va(50, 92, k), 13 * (1 - p(0.34, 0.44))],
        [va(60, 120, k), va(150, 92, k), 11 * (1 - p(0.34, 0.44))],
        [va(190, 120, k), va(160, 92, k), 12 * (1 - p(0.34, 0.44))],
      ])
      pastilles(T > 0.44 && T < 0.62 ? 1 : 0)
      if (dans(0.44, 0.6)) {
        c.strokeStyle = `rgba(255,226,180,${1 - lin(0.44, 0.6)})`
        c.lineWidth = 2
        c.beginPath()
        c.arc(392, 172, 5 + 22 * lin(0.44, 0.6), 0, 7)
        c.stroke()
      }
      touche('second', dans(0.1, 0.42))
    },
  ],
  sublimation: [
    4,
    0.5,
    () => {
      for (let y = 0; y < H; y += 15) {
        c.fillStyle = '#54637a'
        c.fillRect(250, y, 12, 7)
      }
      const x = va(40, 385, lin(0.02, 0.98)),
        g = p(0.36, 0.46)
      glace(x, 92, 31, 0.2, 1 - g)
      gaz(x, 92, 42, g, 1.15)
      touche('vapeur', dans(0.33, 0.42))
    },
  ],
  condensation: [
    4,
    0.66,
    () => {
      mur(300, 20, 14, 130)
      if (T > 0.74) {
        c.fillStyle = '#0d141d'
        c.fillRect(300, 62, 14, 62)
        for (let i = 0; i < 6; i++) {
          c.fillStyle = '#54637a'
          c.fillRect(306 + 70 * lin(0.74, 1) * (0.5 + (i % 3) * 0.3), 66 + i * 10 + (i - 3) * 14 * lin(0.74, 1), 9, 9)
        }
      }
      const x = va(50, 268, p(0.05, 0.74)) + 80 * lin(0.74, 1),
        g = p(0.42, 0.5)
      gaz(x, 92, 42, 1 - g, 1.3)
      glace(x, 92, 30, 0.3, g)
      touche('glace', dans(0.39, 0.47))
    },
  ],
  mue: [
    4.6,
    0.62,
    () => {
      mur(0, 142, W, 48)
      const f = p(0.12, 0.3),
        g = p(0.38, 0.5),
        k = p(0.5, 0.9)
      flux(236, 20, 184, 0)
      mur(170, va(20, 74, f) - 74, 60, 74)
      glace(200, 108, 32, 0.2, 1 - g * 0.45, g > 0.05 ? 0.55 : 0)
      gaz(va(200, 352, k), va(108, 76, k), 40, g, 1 + 0.4 * Math.sin(k * 3.14))
      touche('vapeur', dans(0.35, 0.44))
    },
  ],
  capsule: [
    5.4,
    0.62,
    () => {
      const a = p(0.06, 0.18),
        b = p(0.2, 0.32),
        k = lin(0.42, 1),
        x = 180 + 250 * k * k,
        v = 1
      for (let i = 0; i < 24; i++) {
        c.fillStyle = 'rgba(200,220,255,.6)'
        c.fillRect((((i * 61 - sec * (T > 0.42 ? 90 : 6)) % 430) + 430) % 430, (i * 47) % 185, T > 0.42 ? 6 : 1.4, 1.4)
      }
      if (T > 0.42)
        for (let i = 0; i < 6; i++) {
          const q = (T * 7 + i / 6) % 1
          eau([[x - 44 - q * 130, 92 + Math.sin(i * 3) * 10 * q, 11 * (1 - q)]])
        }
      eau(M(x - 34, 92, 16 * p(0.3, 0.4)))
      gaz(x, 92, 26, b)
      glace(x, 92, 40, 0.2, a * v, 0.7)
      touche('capsule', dans(0.02, 0.42))
    },
  ],
  plasma: [
    3,
    0.5,
    () => {
      const g = c.createRadialGradient(210, 92, 0, 210, 92, 74)
      g.addColorStop(0, 'rgba(255,235,255,.9)')
      g.addColorStop(0.25, 'rgba(201,154,255,.55)')
      g.addColorStop(1, 'rgba(90,40,160,0)')
      c.fillStyle = g
      c.fillRect(0, 0, W, H)
      c.strokeStyle = 'rgba(236,217,255,.75)'
      for (let i = 0; i < 5; i++) {
        c.lineWidth = 1.2
        c.beginPath()
        c.moveTo(210, 92)
        let x = 210,
          y = 92,
          a = i * 1.256 + Math.floor(sec * 9) * 0.37
        for (let j = 0; j < 7; j++) {
          a += Math.sin(j * 7 + i * 3 + Math.floor(sec * 14)) * 0.5
          x += Math.cos(a) * 11
          y += Math.sin(a) * 11
          c.lineTo(x, y)
        }
        c.stroke()
      }
    },
  ],
}
G.voile = [
  4,
  0.5,
  () => {
    for (let i = 0; i < 60; i++) {
      const a = 0.08 + 0.3 * Math.abs(Math.sin(sec * 1.2 + i * 1.7))
      c.fillStyle = `rgba(201,154,255,${a})`
      c.fillRect(132 + (i % 12) * 13, 56 + Math.floor(i / 12) * 15, 9, 9)
    }
  },
]

/** Dessine la scène `nom` à la seconde `s`. Un nom inconnu montre le voile. */
export function dessine(ctx: CanvasRenderingContext2D, nom: string, s: number, fixe: boolean): void {
  const [duree, cle, f] = G[nom] || G.voile
  c = ctx
  T = fixe ? cle : (s % duree) / duree
  sec = fixe ? cle * duree : s
  const k = ctx.canvas.width / W
  c.setTransform(k, 0, 0, k, 0, 0)
  c.globalAlpha = 1
  const g = c.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#121b27')
  g.addColorStop(1, '#0a1019')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  c.strokeStyle = 'rgba(140,175,210,.06)'
  c.lineWidth = 1
  for (let x = 35; x < W; x += 70) {
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(x, H)
    c.stroke()
  }
  c.beginPath()
  c.moveTo(0, 95)
  c.lineTo(W, 95)
  c.stroke()
  f()
}

/** Les scènes qui existent : un nœud sans la sienne se voit à l'essai. */
export const SCENES: readonly string[] = Object.keys(G)
