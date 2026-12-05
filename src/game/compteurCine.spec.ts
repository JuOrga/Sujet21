import { describe, expect, it } from 'vitest'
import { dessinePanneauRebours, type CaseRebours } from './compteAReboursVue'
import { parseCinematique, plancheVierge } from './cinematique'
import { casesCompteur, DEFILE_DEBUT, DEFILE_FIN_MARGE, panneauCompteur, parseCompteur } from './compteurCine'

// Le compte à rebours de l'ouverture, peint en direct (le concepteur, 05/12 :
// « défiler d'une année de plus avec une animation sur le passage d'un
// chiffre à l'autre »).

const date = (cases: CaseRebours[]): string => cases.slice(0, 3).map((c) => c.valeur).join(' ')

describe('le champ compteur d’une planche', () => {
  it('lit un compteur arrêté ou qui roule', () => {
    expect(parseCompteur('09 11 28')).toEqual({ de: [9, 11, 28], a: null })
    expect(parseCompteur(' 09 11 28 > 08 11 28 ')).toEqual({ de: [9, 11, 28], a: [8, 11, 28] })
  })

  it('refuse ce qui n’est pas une date du compteur', () => {
    for (const s of ['', '09 11', '09 12 01', '09 11 30', '9 11 28 > 8', 'a b c', '01 01 01 > 02 02 02 > 03 03 03'])
      expect(parseCompteur(s), s).toBeNull()
  })

  it('survit à l’aller-retour de la table de montage, et un compteur illisible est retiré', () => {
    const r = parseCinematique({
      code: 'X',
      planches: [
        { ...plancheVierge(), compteur: '09 11 28 > 08 11 28' },
        { ...plancheVierge(), compteur: 'bientôt' },
        plancheVierge(),
      ],
    })!
    expect(r.cine.planches.map((p) => p.compteur)).toEqual(['09 11 28 > 08 11 28', undefined, undefined])
    expect(r.rejets).toEqual(['planche 2 : compteur « bientôt » illisible, retiré'])
  })
})

describe('le compteur qui défile d’une année', () => {
  const c = parseCompteur('09 11 28 > 08 11 28')!
  const duree = 2.72

  it('part de sa date, attend le fondu, et se pose sur la date d’arrivée avant la fin', () => {
    expect(date(casesCompteur(c, 0, duree))).toBe('09 11 28')
    expect(date(casesCompteur(c, DEFILE_DEBUT, duree))).toBe('09 11 28')
    expect(date(casesCompteur(c, duree - DEFILE_FIN_MARGE, duree))).toBe('08 11 28')
    expect(date(casesCompteur(c, duree, duree))).toBe('08 11 28')
    // posé : plus rien ne roule
    for (const k of casesCompteur(c, duree, duree)) expect(k.avant).toBeUndefined()
  })

  it('descend sans jamais remonter, en passant par tous les mois', () => {
    const jours = (cs: CaseRebours[]): number => {
      const [a, m, j] = cs.slice(0, 3).map((k) => Number(k.valeur))
      return a * 360 + m * 30 + j
    }
    let avant = Infinity
    const mois = new Set<string>()
    for (let t = 0; t <= duree; t += 1 / 120) {
      const cs = casesCompteur(c, t, duree)
      const v = jours(cs)
      expect(v).toBeLessThanOrEqual(avant)
      avant = v
      mois.add(cs[1].valeur)
    }
    expect(mois.size).toBe(12)
  })

  it('fait rouler les chiffres qui changent, et eux seuls', () => {
    // en pleine course, le compteur va vite : au moins les jours roulent
    // (pas au milieu exact : la valeur y tombe juste sur un jour entier)
    const cs = casesCompteur(c, DEFILE_DEBUT + 0.37 * (duree - DEFILE_FIN_MARGE - DEFILE_DEBUT), duree)
    const jours = cs[2]
    expect(jours.avant).toBeDefined()
    expect(jours.bascule!).toBeGreaterThanOrEqual(0)
    expect(jours.bascule!).toBeLessThan(1)
    expect(jours.avant).not.toBe(jours.valeur)
    // l'heure, la minute, la seconde restent inconnues, et immobiles
    for (const k of cs.slice(3)) expect(k).toEqual({ valeur: '--', legende: expect.any(String) })
  })

  it('un compteur arrêté ne bouge pas', () => {
    const fixe = parseCompteur('02 01 19')!
    for (const t of [0, 1, 3]) {
      const cs = casesCompteur(fixe, t, 7.77)
      expect(date(cs)).toBe('02 01 19')
      for (const k of cs) expect(k.avant).toBeUndefined()
    }
  })

  it('laisse le bas de l’image aux sous-titres', () => {
    const p = panneauCompteur(2560, 1440)
    expect(p.gy).toBeLessThanOrEqual(1440 * 0.62)
    expect(p.gy - p.h).toBeGreaterThan(0)
  })
})

// Une toile factice : on relève ce qui s'écrit, et où.
function toileFactice(): { g: CanvasRenderingContext2D; textes: { t: string; x: number; y: number }[] } {
  const textes: { t: string; x: number; y: number }[] = []
  const rien = (): void => {}
  const g = {
    save: rien, restore: rien, transform: rien, fillRect: rien, beginPath: rien, rect: rien, clip: rien, arc: rien, fill: rien,
    createLinearGradient: () => ({ addColorStop: rien }),
    measureText: () => ({ width: 10 }),
    fillText: (t: string, x: number, y: number) => textes.push({ t, x, y }),
    globalAlpha: 1,
  }
  return { g: g as unknown as CanvasRenderingContext2D, textes }
}

describe('le panneau fait rouler ses chiffres', () => {
  const p = { gx: 0, gy: 300, dx: 1000, dy: 300, h: 280 }
  const opts = { arrete: false, temps: 0, opacite: 1, titre: 'ARRIVÉE DU FRONT' }

  it('à l’arrêt, la case s’écrit d’un bloc', () => {
    const { g, textes } = toileFactice()
    dessinePanneauRebours(g, p, [{ valeur: '08', legende: 'ANNÉES' }], opts)
    expect(textes.map((e) => e.t)).toContain('08')
  })

  it('en roulant, le chiffre qui change sort et le suivant entre ; l’autre reste posé', () => {
    const { g, textes } = toileFactice()
    dessinePanneauRebours(g, p, [{ valeur: '08', legende: 'ANNÉES', avant: '09', bascule: 0.5 }], opts)
    const ecrits = textes.map((e) => e.t)
    expect(ecrits).not.toContain('08')
    const zero = textes.filter((e) => e.t === '0')
    const neuf = textes.find((e) => e.t === '9')!
    const huit = textes.find((e) => e.t === '8')!
    expect(zero).toHaveLength(1)
    // les deux chiffres qui roulent sont dans la même colonne, à droite du zéro
    expect(neuf.x).toBe(huit.x)
    expect(neuf.x).toBeGreaterThan(zero[0].x)
    // le compteur descend : l'ancien glisse vers le bas, le nouveau arrive d'en haut
    expect(neuf.y).toBeGreaterThan(zero[0].y)
    expect(huit.y).toBeLessThan(zero[0].y)
  })
})
