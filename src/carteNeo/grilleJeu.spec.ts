import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { aleaDeGraine } from '../game/voie'
import { TISSAGE_DEFAUT, iconeDuNoeud, tisseMiniCarte, type MiniCarte } from '../game/voiesModule'
import { etats, formeDuBiome, miseEnPage, vueGenerique, type VueModule2d } from '../render/module2d'
import { BIOMES } from './biomes'
import { UNITES_PAR_SALLE, miniCarteDAttente, poseEnJeu, vueDeRetour } from './grilleJeu'
import { CAISSON, baieDe, etatNoeud, joignables, peintGrille, peintIcone, planModule, poseDuPlan } from './module'
import { TEINTES } from './scene'

const tisse = (graine: string, n = 6): MiniCarte =>
  tisseMiniCarte(n, aleaDeGraine(graine), [0, 1, 2], () => 1, { debut: 1, suite: 1 }, true, TISSAGE_DEFAUT)

/** Un chemin joué jusqu'au rang `rang` : de la voie du milieu, toujours par
 *  la première voie qui s'offre. */
function vueAuRang(mc: MiniCarte, rang: number): VueModule2d {
  const chemin = [1]
  for (let r = 0; r < rang; r++) chemin.push(mc.rangs[r][chemin[r]].suivants[0])
  return {
    rangs: mc.rangs.length,
    voies: mc.voies,
    rang,
    voie: chemin[rang],
    joues: chemin.slice(0, rang),
    suivants: (r, v) => mc.rangs[r]?.[v]?.suivants ?? [],
  }
}
/** la salle jouée, coque comprise, de rapport hauteur / largeur `hr` */
const salleDe = (hr: number) => ({ minX: 0, minY: 0, maxX: 300, maxY: 300 * hr })

/** UNE TOILE TÉMOIN : elle ne peint rien, elle note chaque geste et
 *  l'opacité qu'il avait — vitest n'a ni toile ni images, et sans pièces les
 *  peintres retombent sur leurs tracés de secours, qui suffisent à dire OÙ
 *  ils peignent. */
function toileTemoin(): { g: CanvasRenderingContext2D; gestes: { nom: string; args: number[]; alpha: number }[] } {
  const gestes: { nom: string; args: number[]; alpha: number }[] = []
  const etat: Record<string, unknown> = { globalAlpha: 1 }
  const pile: number[] = []
  const g = new Proxy(etat, {
    get(c, nom: string) {
      if (nom in c) return c[nom]
      if (nom === 'save') return () => pile.push(c.globalAlpha as number)
      if (nom === 'restore') return () => (c.globalAlpha = pile.pop() ?? 1)
      if (nom === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })
      if (nom.startsWith('create')) return () => ({ addColorStop: () => {} })
      if (nom === 'measureText') return () => ({ width: 10 })
      return (...args: number[]) => void gestes.push({ nom, args, alpha: c.globalAlpha as number })
    },
    set(c, nom: string, v) {
      c[nom] = v
      return true
    },
  })
  return { g: g as unknown as CanvasRenderingContext2D, gestes }
}
// les icônes se tracent en Path2D, que vitest n'a pas
;(globalThis as { Path2D?: unknown }).Path2D ??= class {
  constructor(public d: string) {}
}

describe('la grille du module vue du jeu : celle de la mini-carte', () => {
  it('chaque nœud tombe sur la place que la coque du jeu lui réserve, pour chaque biome', () => {
    for (const biome of BIOMES)
      for (const hr of [0.5, 2 / 3, 1])
        for (const rang of [0, 2, 5]) {
          const mc = tisse(`${biome}${rang}`)
          const vue = vueAuRang(mc, rang)
          const mp = miseEnPage(salleDe(hr), vue, formeDuBiome(biome), biome)
          const q = poseEnJeu(mp, vue)
          expect(mp.cellules.length).toBe(mc.rangs.length * mc.voies - 1)
          for (const k of mp.cellules) {
            const [x, y] = q.pos(k.rang, k.voie)
            expect(q.ox + x * q.k).toBeCloseTo(k.x, 6)
            expect(q.oy + y * q.k).toBeCloseTo(k.y, 6)
          }
          // et la salle jouée est à l'origine, là où le moteur la rend
          expect(q.pos(vue.rang, vue.voie)).toEqual([0, 0])
          expect(q.ox).toBeCloseTo((mp.salle.minX + mp.salle.maxX) / 2, 6)
        }
  })

  it('en dézoomant d’un tableau aux proportions courantes, on retrouve la mini-carte au trait près', () => {
    for (const biome of BIOMES) {
      const mc = tisse(`plan-${biome}`)
      const vue = vueAuRang(mc, 3)
      const jeu = poseEnJeu(miseEnPage(salleDe(2 / 3), vue, formeDuBiome(biome), biome), vue)
      const plan = poseDuPlan(planModule(mc, biome))
      const [ox, oy] = plan.pos(vue.rang, vue.voie)
      for (const rang of mc.rangs)
        for (const nd of rang) {
          const [xj, yj] = jeu.pos(nd.rang, nd.voie)
          const [xp, yp] = plan.pos(nd.rang, nd.voie)
          expect(xj).toBeCloseTo(xp - ox, 6)
          expect(yj).toBeCloseTo(yp - oy, 6)
        }
      for (const bout of ['entree', 'sas'] as const) {
        expect(jeu[bout][0]).toBeCloseTo(plan[bout][0] - ox, 6)
        expect(jeu[bout][1]).toBeCloseTo(plan[bout][1] - oy, 6)
      }
    }
  })

  it('une salle haute pousse les caissons de son rang hors de sa coque, sans toucher aux autres rangs', () => {
    const mc = tisse('haute')
    const vue = { ...vueAuRang(mc, 2), voie: 1 }
    const hr = 1.7
    const mp = miseEnPage(salleDe(hr), vue, 'etagee', 'antichambre')
    const q = poseEnJeu(mp, vue)
    const demiSalle = (hr / 2) * UNITES_PAR_SALLE
    for (const v of [0, 2]) {
      const [, y] = q.pos(vue.rang, v)
      // le bord du caisson reste au-delà du bord de la salle
      expect(Math.abs(y) - CAISSON.h / 2).toBeGreaterThan(demiSalle)
      // du même côté que sa voie
      expect(Math.sign(y)).toBe(Math.sign(v - vue.voie))
    }
    // sans la poussée, ils seraient venus au ras de la salle, à moins du jeu
    // que grilleJeu.ts leur laisse (JEU_VOISINE, 10) : c'est bien elle qui
    // les écarte. Avec les caissons de 79 de haut ils mordaient carrément ;
    // les cases de 59 (02/12) ne font plus que l'effleurer
    const voisine = mp.cellules.find((k) => k.rang === vue.rang && k.voie === 0)!
    expect(Math.abs(voisine.y - q.oy) / q.k - CAISSON.h / 2).toBeLessThan(demiSalle + 10)
    for (const k of mp.cellules.filter((k) => k.rang !== vue.rang)) expect(q.oy + q.pos(k.rang, k.voie)[1] * q.k).toBeCloseTo(k.y, 6)
  })

  it('les états sont ceux du moteur : le chemin joué, les portes du rang suivant, la suite, le reste', () => {
    const versCarte = { ici: 'joue', joue: 'joue', ambre: 'porte', bleu: 'loin', ferme: 'ferme' } as const
    for (const graine of ['e1', 'e2', 'e3'])
      for (const rang of [0, 1, 3, 5]) {
        const mc = tisse(graine)
        const vue = vueAuRang(mc, rang)
        const v = vueDeRetour(mc, vue, TEINTES.milieu)
        const j = joignables(mc, v.niveau, v.trace)
        const e = etats(vue)
        for (const r of mc.rangs) for (const nd of r) expect(etatNoeud(v, nd, j)).toBe(versCarte[e.cellule(nd.rang, nd.voie)])
      }
  })

  it('la salle jouée ne reçoit pas de caisson, et ses coursives partent de ses bords', () => {
    const mc = tisse('bords')
    const vue = vueAuRang(mc, 2)
    const q = poseEnJeu(miseEnPage(salleDe(2 / 3), vue, 'cylindre', 'tempere'), vue)
    // sous le bord de la salle, de quelques unités : la coque de la salle recouvre le bout
    expect(q.ici!.demiL).toBeLessThan(UNITES_PAR_SALLE / 2)
    expect(q.ici!.demiL).toBeGreaterThan(UNITES_PAR_SALLE / 2 - 10)
    const { g, gestes } = toileTemoin()
    peintGrille(g, q, vueDeRetour(mc, vue, TEINTES.milieu), 0, { fixe: true, flou: 2 })
    const departs = gestes.filter((x) => x.nom === 'moveTo').map((x) => x.args)
    const arrivees = gestes.filter((x) => x.nom === 'lineTo').map((x) => x.args)
    const en = (pts: number[][], x: number, y: number): number => pts.filter((p) => Math.abs(p[0] - x) < 1e-6 && Math.abs(p[1] - y) < 1e-6).length
    // vers chaque porte du rang suivant, une coursive part du bord droit ; du
    // rang d'avant, une arrive au bord gauche
    expect(en(departs, q.ici!.demiL, 0)).toBeGreaterThan(0)
    expect(en(arrivees, -q.ici!.demiL, 0)).toBeGreaterThan(0)
    // aucune ne part ni n'arrive aux sas d'un caisson qui n'est pas là
    expect(en(departs, CAISSON.w / 2, 0)).toBe(0)
    expect(en(arrivees, -CAISSON.w / 2, 0)).toBe(0)
    // et aucune baie ne se peint à sa place — les autres salles ont la leur
    const baies = gestes.filter((x) => x.nom === 'roundRect' && x.args[4] === 5)
    const ici = baieDe(0, 0)
    expect(baies.length).toBeGreaterThan(0)
    expect(baies.filter((b) => Math.abs(b.args[0] + b.args[2] / 2 - ici.x) < 1 && Math.abs(b.args[1] + b.args[3] / 2 - ici.y) < 1)).toEqual([])
  })

  it('hors d’une run, la mini-carte d’attente se peint dans la même langue : rien que des salles', () => {
    const vue = vueGenerique()
    const mc = miniCarteDAttente(vue)
    expect(mc.rangs.length).toBe(vue.rangs)
    for (const rang of mc.rangs) {
      expect(rang.length).toBe(vue.voies)
      for (const nd of rang) {
        expect(nd.nature).toBe('salle')
        expect(nd.suivants).toEqual(nd.rang + 1 < vue.rangs ? [...vue.suivants(nd.rang, nd.voie)] : [])
      }
    }
  })
})

describe('l’icône d’un nœud garde la présence qu’on lui donne', () => {
  it('une icône peinte à 40 % ne dépasse jamais 40 %', () => {
    const mc = tisse('icone')
    for (const nd of mc.rangs.flat()) {
      const { g, gestes } = toileTemoin()
      g.globalAlpha = 0.4
      peintIcone(g, iconeDuNoeud(nd), 0, 0, 24, '#ffffff')
      const traits = gestes.filter((x) => x.nom === 'stroke' || x.nom === 'fill')
      expect(traits.length).toBeGreaterThan(0)
      for (const tr of traits) expect(tr.alpha).toBeLessThanOrEqual(0.4 + 1e-9)
    }
  })
})

// main.ts ne s'importe pas en test, et peintModule2d a besoin d'une toile :
// leur câblage se lit dans leur source
describe('le module du jeu prend la grille de la carte peinte (câblage)', () => {
  const main = readFileSync('src/main.ts', 'utf8')
  const peintre = readFileSync('src/render/module2dCanvas.ts', 'utf8')
  const corps = peintre.slice(peintre.indexOf('export function peintModule2d('))

  it('chaque toile du module — entière, proche, suivie, repeinte au rendu fin — reçoit la grille', () => {
    const appels = [...main.matchAll(/peintModule2d\(([^)]*)\)/g)].map((m) => m[1])
    expect(appels.length).toBe(4)
    for (const a of appels) expect(a).toMatch(/, (grille|module2dGrille)$/)
  })

  it('la carte peinte active, jamais l’ancien réseau : la coque nue en attendant les pièces', () => {
    expect(main).toMatch(/const grille: PeintreGrille \| undefined = !neo \? undefined : grillePrete \? \(c, K\) => peintGrilleEnJeu\(c, K, mp, vue, mini, teinte\) : \(\) => \{\}/)
    // la toile se repeint quand les pièces arrivent : l'état de la grille est
    // dans sa clé (suivi, depuis le 02/12, de celui de l'image du module)
    expect(main).toMatch(/\|\$\{neo \? \(grillePrete \? 'carte' : 'nue'\) : 'moteur'\}\|/)
    expect(main).toMatch(/const neo = carteNeoActive\(\)\n  salle2d = \{/)
  })

  it('une grille fournie prend la place des tubes, des cellules et de leur lueur', () => {
    const si = corps.indexOf('if (grille) {')
    const retour = corps.indexOf('return toile', si)
    expect(si).toBeGreaterThan(0)
    expect(retour).toBeGreaterThan(si)
    for (const ancien of ['LA LUEUR DES SALLES PRATICABLES', '// LES TUBES, sous les cellules', '// LES CELLULES']) expect(corps.indexOf(ancien)).toBeGreaterThan(retour)
    const bloc = corps.slice(si, retour)
    expect(bloc).toContain('grille(c, K)')
    expect(bloc).toContain('peintEquipements()')
  })

  it('la mini-carte et le jeu peignent par le même geste', () => {
    const module = readFileSync('src/carteNeo/module.ts', 'utf8')
    const jeu = readFileSync('src/carteNeo/grilleJeu.ts', 'utf8')
    expect(module).toContain('peintGrille(g, poseDuPlan(p), v, t)')
    expect(jeu).toContain("peintGrille(c, q, vueDeRetour(mc, vue, teinte), 0, { fixe: true, flou: q.k * K })")
  })
})
