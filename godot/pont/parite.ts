// LE BANC DE PARITÉ, côté jeu web. Joue des salles avec des gestes écrits
// d'avance et note l'état du corps ; parite.cpp fait la même chose avec le C++
// généré, et parite.sh compare les deux nombre par nombre.
import { readFileSync, writeFileSync } from 'node:fs'
import { parseLevel } from '../../src/game/levelIO'
import { serializeLevel } from '../../src/game/levelIO'
import { TABLEAUX } from '../../src/game/level'
import { DEFAULT_PARAMS } from '../../src/sim/params'
import { Partie, reglages3D, type Commandes } from './partie'

// voir TRANSC dans js.hpp : les fonctions sans dernier chiffre garanti sont
// arrondies des deux côtés, pour que l'écart restant soit une vraie faute
for (const f of ['sin', 'cos', 'tan', 'exp', 'log', 'atan', 'atan2', 'acos', 'asin', 'pow', 'cbrt', 'tanh'] as const) {
  const vraie = Math[f] as (...a: number[]) => number
  ;(Math as unknown as Record<string, unknown>)[f] = (...a: number[]) => Math.fround(vraie(...a))
}

const [, , mode, liste, sortie] = process.argv

if (mode === 'tableaux') {
  // les salles écrites dans le code, au format de l'éditeur
  for (const t of TABLEAUX) writeFileSync(`${liste}/${t.code.replace(/[^\w-]/g, '_')}.json`, serializeLevel(t))
  process.exit(0)
}

export function commandes(p: Partie, image: number, graine: number): Commandes {
  // un joueur de foire : il pousse, vise, change d'état, recommence. Peu
  // importe qu'il gagne : il doit toucher à tout.
  const t = image / 60 + graine * 0.37
  const x = p.sim.stats.centroidX
  const y = p.sim.stats.centroidY
  const a = Math.floor(t / 1.7) * 2.399 + graine
  const phase = image % 420
  let demande = ''
  if (phase === 120) demande = 'glace'
  if (phase === 210) demande = 'eau'
  if (phase === 230) demande = 'vapeur'
  if (phase === 360) demande = 'eau'
  if (demande === 'eau') demande = p.etat() === 'eau' ? '' : p.etat()
  const cycle = image % 50
  return {
    viseX: x + Math.cos(a) * 300,
    viseY: y + Math.sin(a) * 300,
    appuie: cycle < 28,
    annule: false,
    centre: image % 700 > 660,
    demande,
    glaceTenue: phase >= 120 && phase < 150,
    secondAppuis: Math.floor((image + 25) / 45),
    secondBas: (image + 25) % 45 < 24,
    secondX: x + Math.cos(a + 0.7) * 260,
    secondY: y + Math.sin(a + 0.7) * 260,
  }
}

const CARTES = [[], ['tuyere', 'patins-de-givre', 'buse-calibree', 'eclateur'], ['bascule-rapide', 'gueule-ouverte', 'sur-regime', 'tamis-fin']]
const GESTES = [[], ['dash', 'crampon', 'virage', 'boulet', 'mue', 'coque', 'reveil'], ['filament', 'fissure', 'souffle', 'grappin', 'courant', 'cale'], ['part', 'eclat', 'aspiration', 'ancrage', 'reveil', 'charge', 'precipitation'], ['miroir', 'crampon', 'virage', 'lacet', 'capsule', 'detente', 'fissure2']]

const OUBLIS = ['plots', 'bancMemoires', 'marchand', 'pupitres', 'ancres', 'minijeu']
const lignes: string[] = []
const fichiers = readFileSync(liste, 'utf8').trim().split('\n')
const IMAGES = Number(process.env.IMAGES ?? 600)
let ms = 0
let pas = 0
fichiers.forEach((f, rang) => {
  const k = rang + Number(process.env.K ?? 0)
  const brut = JSON.parse(readFileSync(f, 'utf8'))
  const { level } = parseLevel(brut)
  if (!level) return lignes.push(`N ${k} null`)
  const nu = { ...level } as Record<string, unknown>
  const mj = level.minijeu as { reglages?: object } | undefined
  if (mj?.reglages) nu.reglages = { ...(level.reglages ?? {}), ...mj.reglages }
  for (const c of OUBLIS) delete nu[c]
  lignes.push(`N ${k} ${JSON.stringify(nu)}`)
  if (mode === 'niveaux') return
  const p = new Partie(nu as never, k % 5 === 4 ? { ...DEFAULT_PARAMS } : reglages3D(DEFAULT_PARAMS), CARTES[k % 3], GESTES[k % 5], [], 1, k % 4 === 3)
  const t0 = performance.now()
  for (let i = 0; i < IMAGES; i++) {
    p.image(1 / 60, commandes(p, i, k))
    pas += p.pasFaits
    if (process.env.TRACE) {
      const s = p.sim
      const S = (a: ArrayLike<number>) => { let t = 0; for (let j = 0; j < s.count; j++) t += a[j] * (1 + (j % 7)); return t }
      lignes.push(`T ${i} ${s.count} ${S(s.posX)} ${S(s.posY)} ${S(s.velX)} ${S(s.velY)} ${S(s.frost)} ${S(s.vapor)} ${S(s.ionise)} ${S(s.cooldown)} ${S(s.density)} ${S(s.contactTime)} ${S(s.contactNX)} ${S(s.contactNY)} ${S(s.contactVn)} ${S(s.lambda)} ${S(s.dpX)} ${S(s.dpY)} ${S(s.frozen)} ${S(s.gaseous)} ${S(s.kind)} ${S(s.labels)}`)
    }
    if (i % 30 === 29 || i < 5) {
      const s = p.sim
      let sx = 0
      let sy = 0
      let sv = 0
      let etats = 0
      for (let j = 0; j < s.count; j++) {
        sx += s.posX[j]
        sy += s.posY[j]
        sv += Math.abs(s.velX[j]) + Math.abs(s.velY[j])
        etats += s.frozen[j] + 3 * s.gaseous[j] + 7 * s.kind[j]
      }
      lignes.push(
        `P ${k} ${i} ${[s.count, s.playerCount, sx, sy, sv, etats, s.swallowed, p.temps, p.portesAvance.reduce((a, b) => a + b, 0), p.vues.reduce((a, v) => a + v.points.length + v.points[v.points.length - 1].x, 0), s.dashBudget, p.condensatCl, p.gagne ? 1 : 0, p.perdu ? 1 : 0, p.spent ? 1 : 0].join(' ')}`,
      )
    }
  }
  ms += performance.now() - t0
})
writeFileSync(sortie, lignes.join('\n') + '\n')
console.log(`web : ${fichiers.length} salles, ${pas} pas, ${(ms / Math.max(1, pas)).toFixed(3)} ms par pas`)
