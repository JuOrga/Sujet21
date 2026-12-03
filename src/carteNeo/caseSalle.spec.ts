import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CAISSON, R_TRAPPE, baieDe } from './module'

const source = (f: string): string => readFileSync(new URL(f, import.meta.url), 'utf8')
const corps = (src: string, debut: string): string => {
  const i = src.indexOf(debut)
  const j = src.indexOf('\nfunction ', i + debut.length)
  const k = src.indexOf('\nexport function ', i + debut.length)
  return src.slice(i, Math.min(...[j, k].filter((n) => n > 0)))
}

// LE RETOUR VÉCU (02/12, second) : ramenés de 128 × 94 à 108 × 79, les
// caissons des salles rétrécissaient AVEC leur icône, et ressemblaient
// toujours aux modules de la station. Le concepteur voulait le contenant
// plus petit « sans réduire les icônes, ou alors les faire différents afin
// qu'on ne confonde pas avec les modules du vaisseau », et sans les
// étiquettes « 1-H », « 2-M »…
describe('la case d’une salle de la mini-carte', () => {
  it('rétrécit autour d’une icône qui garde la taille qu’elle avait à 108 × 79', () => {
    expect(CAISSON.w).toBeLessThan(108 * 0.8)
    expect(CAISSON.h).toBeLessThan(79 * 0.8)
    const b = baieDe(0, 0)
    // la baie tient dans la case, avec un liseré tout autour
    expect(CAISSON.w - b.w).toBeGreaterThanOrEqual(8)
    expect(CAISSON.h - b.h).toBeGreaterThanOrEqual(8)
    // l'icône d'une salle : 62 % du petit côté de la baie, comme avant
    const avant = Math.min(108 * 0.62, 79 * 0.6) * 0.62
    expect(Math.abs(Math.min(b.w, b.h) * 0.62 - avant)).toBeLessThan(0.5)
    // la baie est au centre de la case : c'est par elle qu'on zoome
    expect(b.x).toBe(0)
    expect(b.y).toBe(0)
  })

  it('une halte, une rencontre : la trappe se resserre, son icône garde sa taille', () => {
    expect(R_TRAPPE).toBeLessThan(79 / 2)
    const module = source('./module.ts')
    expect(module).toMatch(/const ICONE_TRAPPE = 26\b/)
    expect(module).toMatch(/peintIcone\(g, iconeDuNoeud\(nd\), x, y, ICONE_TRAPPE \* k, te\)/)
  })

  it('n’est plus un caisson de la station, et ne porte plus d’étiquette', () => {
    const module = source('./module.ts')
    expect(module).not.toMatch(/import \{[^}]*\bpeintCaisson\b[^}]*\} from '\.\/modules'/)
    const noeud = corps(module, 'export function peintNoeud(')
    expect(noeud).toMatch(/peintCaseSalle\(g, x, y, w, h, baie, rangee, te,/)
    expect(noeud).not.toMatch(/HMB/)
    const kase = corps(module, 'function peintCaseSalle(')
    // ni code au pochoir, ni tôle cuite, ni roues de sas
    expect(kase).not.toMatch(/fillText|coqueCaisson|trappe'/)
    // la salle qu'on voit par la baie, elle, est la même que dans un caisson
    expect(kase).toMatch(/peintBaie\(/)
  })
})
