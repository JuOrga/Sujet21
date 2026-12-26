import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// LA GARDE D'AMORÇAGE (index.html) — jouée hors navigateur.
//
// La panne vécue : la veille de douze secondes partait à l'analyse du
// document et ne connaissait rien du démarrage. Sur une carte ordinaire, la
// compilation du rendu gelait le fil principal plus longtemps que ça : la
// veille sonnait dès le dégel, PUIS la première image arrivait — et le
// panneau « met trop longtemps à s'ouvrir » restait affiché par-dessus un
// jeu qui tournait. Deux règles en découlent, et ces tests les gardent :
// une étape franchie réarme la veille, et la première image retire un
// panneau que seule la veille avait posé.
//
// Le script est classique et ne touche que window, document, performance
// et les minuteries : on le lit tel quel dans index.html et on le fait
// tourner sur un document de carton.

const HTML = readFileSync(new URL('../index.html', import.meta.url), 'utf-8')

function scriptDeLaGarde(): string {
  const i = HTML.indexOf("<!-- LA GARDE D'AMORÇAGE.")
  expect(i).toBeGreaterThan(0)
  const debut = HTML.indexOf('<script>', i) + '<script>'.length
  const fin = HTML.indexOf('</script>', debut)
  return HTML.slice(debut, fin)
}

interface Element {
  classList: { add(c: string): void; remove(c: string): void; contains(c: string): boolean }
  textContent: string
  innerHTML: string
  hidden: boolean
}

type Ecouteur = (e: unknown) => void

function monde(
  options: { webgl2?: boolean; moduleArrive?: boolean; jeuArrive?: boolean; preRendu?: boolean; cartePerdue?: boolean } = {},
) {
  const elements = new Map<string, Element>()
  const el = (id: string): Element => {
    let e = elements.get(id)
    if (!e) {
      const classes = new Set<string>()
      e = {
        classList: {
          add: (c) => void classes.add(c),
          remove: (c) => void classes.delete(c),
          contains: (c) => classes.has(c),
        },
        textContent: '',
        innerHTML: '',
        hidden: false,
      }
      elements.set(id, e)
    }
    return e
  }
  const ecouteurs = new Map<string, Ecouteur[]>()
  const w: Record<string, unknown> = {
    addEventListener: (nom: string, f: Ecouteur) => {
      ecouteurs.set(nom, [...(ecouteurs.get(nom) ?? []), f])
    },
  }
  let sondesWebGL = 0
  const ecouteursDoc = new Map<string, Ecouteur[]>()
  const document = {
    prerendering: options.preRendu ?? false,
    addEventListener: (nom: string, f: Ecouteur) => {
      ecouteursDoc.set(nom, [...(ecouteursDoc.get(nom) ?? []), f])
    },
    getElementById: el,
    createElement: () => {
      sondesWebGL++
      return { getContext: () => (options.webgl2 ?? true ? {} : null) }
    },
    querySelectorAll: () => [
      { src: 'http://jeu/assets/index.js' },
      { href: 'http://jeu/assets/main.js' },
    ],
    body: { innerHTML: '' },
  }
  const performance = {
    getEntriesByName: (url: string) =>
      (options.moduleArrive ?? true) && ((options.jeuArrive ?? true) || !url.endsWith('/main.js'))
        ? [{}]
        : [],
  }
  // les minuteries se lisent au moment de l'appel : ce sont celles, factices,
  // que vitest a posées sur globalThis
  const setTimeout = (f: () => void, d: number) => globalThis.setTimeout(f, d)
  const clearTimeout = (id: number) => globalThis.clearTimeout(id)
  const sessionStorage = {
    getItem: (k: string) =>
      options.cartePerdue && k === 'sujet21.contextePerdu' ? '1766764000000' : null,
  }
  new Function('window', 'document', 'performance', 'setTimeout', 'clearTimeout', 'sessionStorage', scriptDeLaGarde())(
    w,
    document,
    performance,
    setTimeout,
    clearTimeout,
    sessionStorage,
  )
  return {
    panne: el('panne'),
    titre: el('panne-titre'),
    corps: el('panne-corps'),
    etape: el('amorce-etape'),
    amorce: el('amorce'),
    demarre: () => (w.__sujet21Demarre as () => void)(),
    cartePerdue: () => (w.__sujet21CartePerdue as () => void)(),
    franchit: (nom: string) => (w.__sujet21Etape as (n: string) => void)(nom),
    pouls: (fait: number, total: number) =>
      (w.__sujet21Compile as (f: number, t: number) => void)(fait, total),
    erreur: (message: string) => {
      for (const f of ecouteurs.get('error') ?? []) f({ message })
    },
    sondesWebGL: () => sondesWebGL,
    /** Chrome affiche enfin la page pré-rendue. */
    active: () => {
      document.prerendering = false
      for (const f of ecouteursDoc.get('prerenderingchange') ?? []) f({})
    },
  }
}

describe('La garde d’amorçage', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('sonne au bout de douze secondes sans signe de vie', () => {
    const m = monde()
    vi.advanceTimersByTime(11_900)
    expect(m.panne.classList.contains('visible')).toBe(false)
    vi.advanceTimersByTime(200)
    expect(m.panne.classList.contains('visible')).toBe(true)
    expect(m.titre.textContent).toMatch(/TROP LONGTEMPS/)
    expect(m.corps.innerHTML).toMatch(/le fichier arrive/)
  })

  it('une étape franchie réarme la veille et fait avancer le mot', () => {
    const m = monde()
    vi.advanceTimersByTime(10_000)
    m.franchit('ouverture')
    expect(m.etape.textContent).toMatch(/module s’ouvre/)
    vi.advanceTimersByTime(10_000) // 20 s depuis le début, 10 depuis l'étape
    expect(m.panne.classList.contains('visible')).toBe(false)
    m.franchit('rendu')
    expect(m.etape.textContent).toMatch(/rendu se compile/)
    vi.advanceTimersByTime(11_000)
    expect(m.panne.classList.contains('visible')).toBe(false)
    vi.advanceTimersByTime(1_100)
    expect(m.panne.classList.contains('visible')).toBe(true)
    expect(m.corps.innerHTML).toMatch(/le rendu se compile/)
  })

  it('la première image retire l’écran de chargement (en fondu) et un panneau posé par la veille', () => {
    const m = monde()
    vi.advanceTimersByTime(12_100)
    expect(m.panne.classList.contains('visible')).toBe(true)
    m.demarre()
    expect(m.panne.classList.contains('visible')).toBe(false)
    expect(m.amorce.classList.contains('fini')).toBe(true) // le fondu part
    expect(m.amorce.hidden).toBe(false)
    vi.advanceTimersByTime(600)
    expect(m.amorce.hidden).toBe(true) // et l'écran sort du flux
    // et plus rien ne sonne ensuite
    vi.advanceTimersByTime(60_000)
    expect(m.panne.classList.contains('visible')).toBe(false)
  })

  it('une vraie erreur, elle, reste affichée quand le jeu prétend démarrer', () => {
    const m = monde()
    m.erreur('Cannot access before initialization')
    expect(m.panne.classList.contains('visible')).toBe(true)
    m.demarre()
    expect(m.panne.classList.contains('visible')).toBe(true)
    expect(m.titre.textContent).toMatch(/N’A PAS PU/)
  })

  // LA PANNE VÉCUE (Chrome, 14/09/2026) : la compilation du rendu dépassait
  // douze secondes, en coulisse, pendant que la boucle tournait et
  // l'interrogeait à chaque image. La veille ne savait rien de ce pouls :
  // elle sonnait « trop longtemps » par-dessus un chargement qui avançait,
  // et conseillait de RECHARGER — ce qui relançait la compilation de zéro,
  // panneau à nouveau douze secondes plus tard, et un navigateur figé le
  // temps que le pilote lâche l'ancien contexte.
  it('tant que la compilation du rendu bat le pouls, la veille patiente et montre l’avancement', () => {
    const m = monde()
    m.franchit('ouverture')
    m.franchit('rendu')
    // une image toutes les 16 ms, comme la boucle : le pilote lie ses
    // programmes un à un
    for (let t = 0; t < 40_000; t += 16) {
      m.pouls(t < 20_000 ? 2 : 5, 7)
      vi.advanceTimersByTime(16)
      if (t === 10_000) expect(m.etape.textContent).toBe('le rendu se compile… 2/7')
    }
    expect(m.panne.classList.contains('visible')).toBe(false)
    expect(m.etape.textContent).toBe('chargement toujours en cours… 5/7 — 40 s')
    // le mot ne met plus la lenteur sur le dos de la carte graphique : c'est
    // faux (le compilateur de shaders tourne sur le processeur), et un joueur
    // avec une RTX 4060 Ti ne pouvait qu'en douter (15/09/2026)
    expect(m.etape.textContent).not.toMatch(/carte graphique/)
  })

  // LE COMPTE FIGÉ (Chrome, RTX 4060 Ti, 15/09/2026) : « 6/7 » pendant
  // plusieurs minutes — le dernier programme est le plus gros — et rien ne
  // bougeait à l'écran. Le mot doit VIVRE : le temps écoulé avance à la
  // seconde. Et il reste COURT — le paragraphe d'explication essayé le
  // même jour a été refusé par le concepteur.
  it('sur le dernier programme, le mot dit « chargement toujours en cours » et le temps, à la seconde', () => {
    const m = monde()
    m.franchit('rendu')
    for (let t = 0; t < 11_000; t += 16) {
      m.pouls(6, 7)
      vi.advanceTimersByTime(16)
    }
    expect(m.etape.textContent).toBe('le rendu se compile… 6/7') // encore court : rien à dire
    for (let t = 11_000; t < 65_000; t += 16) {
      m.pouls(6, 7)
      vi.advanceTimersByTime(16)
      if (t === 12_000 + 16) expect(m.etape.textContent).toBe('chargement toujours en cours… 6/7 — 12 s')
      if (t === 30_000 + 16) expect(m.etape.textContent).toBe('chargement toujours en cours… 6/7 — 30 s')
    }
    expect(m.etape.textContent).toBe('chargement toujours en cours… 6/7 — 1 min 05 s')
    expect(m.panne.classList.contains('visible')).toBe(false)
  })

  it('un pouls qui s’arrête, c’est un fil figé : la veille sonne douze secondes après', () => {
    const m = monde()
    m.franchit('rendu')
    for (let t = 0; t < 30_000; t += 16) {
      m.pouls(1, 7)
      vi.advanceTimersByTime(16)
    }
    expect(m.panne.classList.contains('visible')).toBe(false)
    vi.advanceTimersByTime(11_000) // silence
    expect(m.panne.classList.contains('visible')).toBe(false)
    vi.advanceTimersByTime(1_100)
    expect(m.panne.classList.contains('visible')).toBe(true)
    expect(m.titre.textContent).toMatch(/RENDU MET TROP LONGTEMPS À SE COMPILER/)
    expect(m.corps.innerHTML).toMatch(/1 programmes liés sur 7/)
  })

  // Cinq minutes, et non plus deux : un chargement de « plusieurs minutes »
  // (Chrome, RTX 4060 Ti, 15/09/2026) ne doit pas se voir coiffé d'un
  // panneau d'alarme alors que le pouls bat et que le mot dit le temps.
  it('cinq minutes de pouls sans image : la patience a une fin, et la première image retire le panneau', () => {
    const m = monde()
    m.franchit('rendu')
    for (let t = 0; t < 299_000; t += 16) {
      m.pouls(6, 7)
      vi.advanceTimersByTime(16)
    }
    expect(m.panne.classList.contains('visible')).toBe(false)
    expect(m.etape.textContent).toMatch(/4 min 59 s/)
    for (let t = 0; t < 13_000; t += 16) {
      m.pouls(6, 7)
      vi.advanceTimersByTime(16)
    }
    expect(m.panne.classList.contains('visible')).toBe(true)
    expect(m.titre.textContent).toMatch(/SE COMPILER/)
    expect(m.corps.innerHTML).toMatch(/depuis 5 min 00 s/)
    expect(m.corps.innerHTML).toMatch(/pas sur la carte graphique/)
    expect(m.corps.innerHTML).toMatch(/Recharger la relancerait de zéro/)
    // le pilote finit enfin : le jeu tourne, le panneau part
    m.demarre()
    expect(m.panne.classList.contains('visible')).toBe(false)
  })

  it('un fichier qui met du temps à arriver n’est pas une panne : on patiente', () => {
    const m = monde({ moduleArrive: false })
    vi.advanceTimersByTime(12_100)
    expect(m.panne.classList.contains('visible')).toBe(false)
    expect(m.etape.textContent).toMatch(/connexion est lente/)
    vi.advanceTimersByTime(60_000) // 72 s : toujours pas de fichier, on patiente encore
    expect(m.panne.classList.contains('visible')).toBe(false)
    vi.advanceTimersByTime(24_000) // 96 s : la patience a une fin
    expect(m.panne.classList.contains('visible')).toBe(true)
  })

  // LA PANNE VÉCUE (Chrome, 05/11/2026) : taper « su » dans la barre
  // d'adresse figeait le navigateur plusieurs minutes — Chrome pré-rendait
  // le jeu en coulisse (voir src/activation.ts). Le jeu attend désormais
  // l'affichage ; la garde aussi. Sinon sa veille sonnait au bout de douze
  // secondes d'un pré-rendu où, par construction, rien ne démarre, et le
  // joueur arrivait sur « met trop longtemps ».
  it('pendant un pré-rendu, la garde dort : ni sonde WebGL2, ni veille — elle s’arme à l’affichage', () => {
    const m = monde({ preRendu: true })
    expect(m.sondesWebGL()).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
    vi.advanceTimersByTime(120_000) // la page reste pré-rendue deux minutes
    expect(m.panne.classList.contains('visible')).toBe(false)
    m.active()
    expect(m.sondesWebGL()).toBe(1)
    // la veille compte depuis l'affichage, pas depuis le pré-rendu
    vi.advanceTimersByTime(11_900)
    expect(m.panne.classList.contains('visible')).toBe(false)
    vi.advanceTimersByTime(200)
    expect(m.panne.classList.contains('visible')).toBe(true)
  })

  it('une erreur pendant le pré-rendu reste signalée', () => {
    const m = monde({ preRendu: true })
    m.erreur('module introuvable')
    expect(m.panne.classList.contains('visible')).toBe(true)
  })

  // L'entrée de la page (src/amorce.ts) ne pèse que deux kilo-octets : la
  // savoir arrivée ne dit rien du jeu, annoncé à côté en modulepreload.
  it('l’entrée arrivée sans le module du jeu, c’est encore la connexion : on patiente', () => {
    const m = monde({ jeuArrive: false })
    vi.advanceTimersByTime(12_100)
    expect(m.panne.classList.contains('visible')).toBe(false)
    expect(m.etape.textContent).toMatch(/connexion est lente/)
  })

  // 26/12, le PC du concepteur : un Chrome qui refuse WebGL2 après une
  // perte de la carte n'est pas un navigateur incapable.
  it('sans WebGL2 après une perte de la carte, le panneau dit de fermer le navigateur', () => {
    const m = monde({ webgl2: false, cartePerdue: true })
    expect(m.titre.textContent).toMatch(/CARTE GRAPHIQUE S’EST ARRÊTÉE/)
    expect(m.corps.innerHTML).toMatch(/Fermez complètement le navigateur/)
  })

  it('la carte perdue se dit même par-dessus un jeu démarré', () => {
    const m = monde()
    m.demarre()
    m.cartePerdue()
    expect(m.panne.classList.contains('visible')).toBe(true)
    expect(m.titre.textContent).toMatch(/CARTE GRAPHIQUE/)
  })

  it('sans WebGL2, le panneau est là tout de suite et la veille ne s’arme pas', () => {
    const m = monde({ webgl2: false })
    expect(m.panne.classList.contains('visible')).toBe(true)
    expect(m.titre.textContent).toMatch(/NE SAIT PAS AFFICHER/)
    expect(vi.getTimerCount()).toBe(0)
  })
})
