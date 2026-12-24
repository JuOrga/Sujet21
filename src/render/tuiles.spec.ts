import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { MAT_BAIE, MAT_CHAUD, MAT_EXIT, MAT_FROID, MAT_HYDROPHILE, MAT_VIDE, MAT_WALL } from '../game/level'
import { boitesDansLaVue, boitesVueVides, type BoitesVue, type CadrePortee } from './portee'
import { COTE_TUILE, MAX_TUILES, TOUTES, TUILES_GLSL, TUILES_VEC4, decoupe, rangeTuiles, tuilesVides, type Tuiles } from './tuiles'

// LES TUILES NE CHANGENT PAS L'IMAGE. Le shader ne lit plus que la liste de sa
// tuile : une boîte oubliée y disparaîtrait par carrés d'écran entiers. Ces
// tests relisent les mots comme le shader les lit, et tiennent la promesse
// que tuiles.ts fait : toute boîte que horsPortee garde en un pixel est dans
// la liste de ce pixel, à son rang de peinture.
// (La preuve à l'écran : le banc logiciel du 24/12/2026, les deux façons dans
// la même page — 0 octet différent sur 12 cadrages de deux salles.)

function tirage(graine: number): () => number {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cadre = (zoom: number, relief: number, vueW = 1366, vueH = 886, cx = 130, cy = -70): CadrePortee => ({
  zoom,
  relief,
  vueW,
  vueH,
  cx,
  cy,
  hydro: 80,
  chaud: 130,
  froid: 85,
  sas: 240,
})

/** Un tableau au hasard, trié pour la vue comme render() le fait. */
function vueDe(alea: () => number, c: CadrePortee, n: number, mats: number[]): BoitesVue {
  const boxes = new Float32Array(n * 4)
  const aux = new Float32Array(n * 4)
  const hauteurs = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const x = c.cx + ((alea() * 2 - 1) * 0.8 * c.vueW) / c.zoom
    const y = c.cy + ((alea() * 2 - 1) * 0.8 * c.vueH) / c.zoom
    const hx = 8 + alea() * 300
    const hy = 8 + alea() * 120
    boxes.set([x - hx, y - hy, x + hx, y + hy], i * 4)
    aux.set([mats[i % mats.length], alea() < 0.3 ? alea() * 3 : 0, 0, 1], i * 4)
  }
  const v = boitesVueVides(n)
  boitesDansLaVue(n, boxes, aux, hauteurs, c, v)
  return v
}

/** La liste d'une tuile, lue comme listeTuile et boiteDe du shader. */
function liste(t: Tuiles, tuile: number, famille: 0 | 1): { toutes: boolean; boites: number[] } {
  const m = t.mots[tuile * 2 + famille]
  const debut = m & 65535
  const compte = m >>> 16
  const toutes = debut === TOUTES
  const boites = Array.from({ length: compte }, (_, k) => {
    if (toutes) return k
    const e = MAX_TUILES * 4 + debut + k
    const mot = t.mots[e >> 1]
    return e & 1 ? mot >>> 16 : mot & 65535
  })
  return { toutes, boites }
}

/** horsPortee du shader. */
const hors = (v: BoitesVue, i: number, x: number, y: number, e: number): boolean => {
  const r = v.portees[i] + e
  return x < v.boxes[i * 4] - r || y < v.boxes[i * 4 + 1] - r || x > v.boxes[i * 4 + 2] + r || y > v.boxes[i * 4 + 3] + r
}

/** Compare, pixel par pixel, ce que le shader garde avec et sans les listes. */
function ecarts(v: BoitesVue, c: CadrePortee, t: Tuiles, pas = 40): string[] {
  const out: string[] = []
  for (let i = 0; i <= pas; i++)
    for (let j = 0; j <= pas; j++) {
      const u = i / pas
      const w = j / pas
      const x = c.cx + ((u - 0.5) * c.vueW) / c.zoom
      const y = c.cy + ((w - 0.5) * c.vueH) / c.zoom
      const tuile = Math.min(t.rangs - 1, Math.floor(w * t.rangs)) * t.cols + Math.min(t.cols - 1, Math.floor(u * t.cols))
      for (const famille of [0, 1] as const) {
        const e = famille ? v.couvertureProche : 0
        const l = liste(t, tuile, famille)
        const attendues: number[] = []
        for (let b = 0; b < v.n; b++) if ((famille === 1 && l.toutes) || !hors(v, b, x, y, e)) attendues.push(b)
        const lues = l.boites.filter((b) => (famille === 1 && l.toutes) || !hors(v, b, x, y, e))
        if (attendues.join() !== lues.join()) out.push(`zoom ${c.zoom}, famille ${famille}, tuile ${tuile} : ${attendues} contre ${lues}`)
      }
    }
  return out
}

const MATS = [MAT_WALL, MAT_FROID, MAT_CHAUD, MAT_HYDROPHILE, MAT_EXIT]

describe('Les listes par tuile — ce que horsPortee garde y est, dans l’ordre', () => {
  it('à tous les zooms, relief éteint et fort, sur des écrans larges, hauts et petits', () => {
    const alea = tirage(12)
    const faux: string[] = []
    for (const [w, h] of [[1366, 886], [390, 844], [1280, 800], [200, 90]])
      for (const zoom of [0.15, 0.4, 1, 2.5, 6])
        for (const relief of [0, 0.07]) {
          const c = cadre(zoom, relief, w, h)
          const v = vueDe(alea, c, 90, MATS)
          const t = tuilesVides()
          rangeTuiles(v, c, t)
          faux.push(...ecarts(v, c, t))
        }
    expect(faux.slice(0, 3)).toEqual([])
  })

  it('un tampon resservi ne garde rien de l’image d’avant', () => {
    const alea = tirage(5)
    const t = tuilesVides()
    const c = cadre(1, 0.07)
    rangeTuiles(vueDe(alea, c, 200, MATS), c, t)
    const v = vueDe(alea, c, 15, MATS)
    rangeTuiles(v, c, t)
    expect(ecarts(v, c, t).slice(0, 3)).toEqual([])
  })

  it('en salle, les listes sont courtes : c’est tout l’intérêt', () => {
    // 90 blocs étalés sur huit écrans et demi de large : un pixel n'en a que
    const alea = tirage(3)
    const c = cadre(1, 0)
    const n = 90
    const boxes = new Float32Array(n * 4)
    const aux = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) {
      const x = c.cx + (alea() * 2 - 1) * 600
      const y = c.cy + (alea() * 2 - 1) * 400
      boxes.set([x - 30, y - 15, x + 30, y + 15], i * 4)
    }
    const v = boitesVueVides(n)
    boitesDansLaVue(n, boxes, aux, new Float32Array(n), c, v)
    const t = tuilesVides()
    rangeTuiles(v, c, t)
    let somme = 0
    for (let k = 0; k < t.cols * t.rangs; k++) somme += liste(t, k, 0).boites.length
    expect(v.n).toBeGreaterThan(80)
    expect(somme / (t.cols * t.rangs)).toBeLessThan(v.n / 4)
  })
})

describe('Les ouvertures sur le dehors', () => {
  it('seules les tuiles qu’elles peignent gardent tous les solides, sans rejet', () => {
    const c = cadre(1, 0, 1366, 886, 0, 0)
    const boxes = new Float32Array([-60, -40, 60, 40, 9000, 9000, 9100, 9100])
    const v = boitesVueVides(2)
    for (const m of [MAT_VIDE, MAT_BAIE]) {
      boitesDansLaVue(2, boxes, new Float32Array([m, 0, 0, 1, MAT_WALL, 0, 0, 1]), new Float32Array(2), c, v)
      const t = tuilesVides()
      rangeTuiles(v, c, t)
      let toutes = 0
      for (let k = 0; k < t.cols * t.rangs; k++) {
        const l = liste(t, k, 1)
        // une tuile qui peut peindre l'ouverture lit le mur à 9 000 u
        if (liste(t, k, 0).boites.includes(0)) expect(l).toEqual({ toutes: true, boites: [0, 1] })
        if (l.toutes) toutes++
      }
      expect(toutes).toBeGreaterThan(0)
      expect(toutes).toBeLessThan((t.cols * t.rangs) / 2)
    }
  })
})

describe('Les garde-fous', () => {
  it('quand la place manque, une tuile lit toutes les boîtes plutôt que d’en perdre', () => {
    // trois cents blocs énormes les uns sur les autres : chaque liste déborde
    const c = cadre(1, 0)
    const n = 300
    const boxes = new Float32Array(n * 4)
    for (let i = 0; i < n; i++) boxes.set([-2000, -2000, 2000, 2000], i * 4)
    const v = boitesVueVides(n)
    boitesDansLaVue(n, boxes, new Float32Array(n * 4), new Float32Array(n), c, v)
    const t = tuilesVides()
    rangeTuiles(v, c, t)
    expect(t.n).toBeLessThanOrEqual(t.mots.length)
    expect(ecarts(v, c, t, 12).slice(0, 3)).toEqual([])
    expect(liste(t, t.cols * t.rangs - 1, 0)).toMatchObject({ toutes: true })
  })

  it('le découpage tient dans le bloc, du téléphone au grand écran', () => {
    for (const [w, h] of [[1, 1], [390, 844], [1280, 800], [2560, 1440], [3840, 2160], [6000, 300]]) {
      const { cols, rangs } = decoupe(w, h)
      expect(cols * rangs).toBeGreaterThan(0)
      expect(cols * rangs).toBeLessThanOrEqual(MAX_TUILES)
      // jamais plus fines que voulu, sauf quand l'écran tient dans une tuile
      if (w > COTE_TUILE) expect(w / cols).toBeGreaterThanOrEqual(COTE_TUILE)
    }
    // la taille de bloc que WebGL2 garantit partout
    expect(TUILES_VEC4 * 16).toBeLessThanOrEqual(16384)
  })

  it('le shader et le rangement parlent des mêmes nombres', () => {
    expect(TUILES_GLSL).toContain(`uTuiles[${TUILES_VEC4}]`)
    expect(TUILES_GLSL).toContain(`liste.x == ${TOUTES}`)
    expect(TUILES_GLSL).toContain(`${MAX_TUILES * 4} + liste.x + k`)
    const source = readFileSync(fileURLToPath(new URL('./renderer.ts', import.meta.url)), 'utf8')
    // la tuile d'un pixel se lit sur uv, qui couvre la vue de rangeTuiles
    expect(source).toContain('clamp(ivec2(uv * vec2(uTuilesGrille)), ivec2(0), uTuilesGrille - 1)')
    expect(source).toContain("gl.uniform2i(cu['uTuilesGrille'], this.tuiles.cols, this.tuiles.rangs)")
  })
})
