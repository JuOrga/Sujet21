import { describe, expect, it } from 'vitest'
import { Programmes, type GLProgrammes } from './programmes'

// LA COMPILATION EN COULISSE — ce que la boucle de rendu attend d'elle.
//
// La panne vécue : le Renderer demandait LINK_STATUS à sa naissance, ce qui
// force le pilote à finir la compilation du shader de composition (107 ko
// de GLSL) dans le fil principal — plusieurs secondes de page noire. Ces
// tests jouent un WebGL de carton qui NOTE chaque question posée : la
// question bloquante ne doit jamais partir tant que le pilote n'a pas dit
// « fini ».

const COMPLETION_STATUS_KHR = 0x91b1

function glDeCarton(options: { parallele: boolean; lie?: boolean }) {
  const questions: string[] = []
  let fini = false
  // les programmes dans l'ordre de naissance, et combien sont finis (le
  // pilote les lie un à un, pas tous d'un coup)
  const programmes: object[] = []
  let finis = 0
  // ceux que le pilote a finis HORS de l'ordre (le secours, plus léger,
  // finit avant le gros qu'il remplace)
  const finisHorsOrdre = new Set<number>()
  const uniformes = ['uBoxCount', 'uBoxes[0]']
  const gl = {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    LINK_STATUS: 3,
    COMPILE_STATUS: 4,
    ACTIVE_UNIFORMS: 5,
    createShader: (type: number) => ({ type }),
    shaderSource: () => {},
    compileShader: () => {},
    createProgram: () => {
      const p = {}
      programmes.push(p)
      return p
    },
    attachShader: () => {},
    linkProgram: () => {},
    getExtension: (nom: string) =>
      nom === 'KHR_parallel_shader_compile' && options.parallele
        ? { COMPLETION_STATUS_KHR }
        : null,
    getProgramParameter: (p: unknown, quoi: number) => {
      if (quoi === COMPLETION_STATUS_KHR) {
        questions.push('COMPLETION')
        const i = programmes.indexOf(p as object)
        return fini || i < finis || finisHorsOrdre.has(i)
      }
      if (quoi === 3) {
        questions.push('LINK_STATUS')
        return options.lie ?? true
      }
      if (quoi === 5) return uniformes.length
      return null
    },
    getProgramInfoLog: () => 'lien refusé',
    getShaderParameter: (s: { type: number }) => s.type !== 2, // le fragment est le fautif
    getShaderInfoLog: () => 'ERROR: 0:12: syntaxe',
    getActiveUniform: (_p: unknown, i: number) => ({ name: uniformes[i] }),
    getUniformLocation: (_p: unknown, nom: string) => ({ nom }),
  } as unknown as GLProgrammes
  return {
    gl,
    questions,
    finit: () => (fini = true),
    finitUn: () => finis++,
    finitLe: (i: number) => finisHorsOrdre.add(i),
  }
}

const SOURCES = [
  { nom: 'compose', vs: 'vs', fs: 'fs' },
  { nom: 'splat', vs: 'vs', fs: 'fs' },
]

describe('Programmes — la compilation en coulisse', () => {
  it('ne pose JAMAIS la question bloquante tant que le pilote travaille', () => {
    const { gl, questions, finit } = glDeCarton({ parallele: true })
    const p = new Programmes(gl, SOURCES)
    expect(questions).toEqual([]) // la naissance n'attend rien
    expect(p.pret()).toBe(false)
    expect(p.pret()).toBe(false)
    expect(questions).not.toContain('LINK_STATUS')
    finit()
    expect(p.pret()).toBe(true)
    expect(questions.filter((q) => q === 'LINK_STATUS')).toHaveLength(2)
    // les uniformes ne sont relevés qu'à ce moment-là, et une seule fois
    expect(p.uniformes('compose')).toEqual({
      uBoxCount: { nom: 'uBoxCount' },
      'uBoxes[0]': { nom: 'uBoxes[0]' },
    })
    const n = questions.length
    expect(p.pret()).toBe(true)
    expect(questions).toHaveLength(n)
  })

  // L'AVANCEMENT : ce que l'écran de chargement montre et ce que la garde
  // d'amorçage reçoit en pouls — un pilote qui lie ses programmes un à un
  // n'est pas une panne, même s'il dépasse douze secondes (Chrome, 14/09).
  it('compte les programmes liés un à un, et interroge chacun à chaque image', () => {
    const { gl, questions, finitUn } = glDeCarton({ parallele: true })
    const p = new Programmes(gl, SOURCES)
    expect(p.avancement()).toEqual({ fait: 0, total: 2, restants: ['compose', 'splat'] })
    expect(p.pret()).toBe(false)
    expect(questions.filter((q) => q === 'COMPLETION')).toHaveLength(2)
    finitUn()
    expect(p.pret()).toBe(false)
    // ce qui reste est NOMMÉ : l'écran de chargement dit sur quoi le
    // compilateur travaille quand le compte s'arrête des minutes sur le dernier
    expect(p.avancement()).toEqual({ fait: 1, total: 2, restants: ['splat'] })
    finitUn()
    expect(p.pret()).toBe(true)
    expect(p.avancement()).toEqual({ fait: 2, total: 2, restants: [] })
  })

  it('sans l’extension, laisse passer UNE image avant de se figer sur le verdict', () => {
    const { gl, questions } = glDeCarton({ parallele: false })
    const p = new Programmes(gl, SOURCES)
    expect(p.enParallele).toBe(false)
    expect(p.pret()).toBe(false) // l'image qui peint le mot du chargement
    expect(questions).toEqual([])
    expect(p.pret()).toBe(true)
    expect(questions).toEqual(['LINK_STATUS', 'LINK_STATUS'])
  })

  it('un shader refusé se dit au moment du verdict, avec le journal du fautif', () => {
    const { gl, finit } = glDeCarton({ parallele: true, lie: false })
    const p = new Programmes(gl, SOURCES)
    expect(p.pret()).toBe(false) // pas d'erreur tant que rien n'est fini
    finit()
    expect(() => p.pret()).toThrow(/compose.*fragment.*syntaxe/)
  })

  it('rend ses programmes par nom, et refuse un nom inconnu', () => {
    const { gl } = glDeCarton({ parallele: true })
    const p = new Programmes(gl, SOURCES)
    expect(p.programme('splat')).toBeDefined()
    expect(p.uniformes('splat')).toEqual({}) // vide tant que ce n'est pas prêt
    expect(() => p.programme('ombre')).toThrow(/inconnu/)
  })
})

// LE SECOURS (29/11) : sous Direct3D, la vraie composition compilait cinq
// minutes au premier chargement (Chrome Windows, le PC du concepteur) — la
// légère, dix secondes. Le jeu doit partir sur la légère, puis passer à la
// vraie à l'image où elle est liée, sans jamais poser la question bloquante
// (LINK_STATUS) à un programme qui travaille encore.
describe('Programmes — le programme de secours', () => {
  const AVEC_SECOURS = [
    { nom: 'compose', vs: 'vs', fs: 'fs' },
    { nom: 'splat', vs: 'vs', fs: 'fs' },
    { nom: 'composeLeger', vs: 'vs', fs: 'fs-leger', secoursDe: 'compose' },
  ]

  it('dit prêt dès que le secours tient la place du gros, puis passe au gros', () => {
    const { gl, questions, finitLe } = glDeCarton({ parallele: true })
    const p = new Programmes(gl, AVEC_SECOURS)
    finitLe(1) // splat
    expect(p.pret()).toBe(false) // ni compose ni son secours
    finitLe(2) // le secours
    expect(p.pret()).toBe(true)
    expect(p.lie('composeLeger')).toBe(true)
    expect(p.lie('compose')).toBe(false)
    expect(p.uniformes('compose')).toEqual({})
    // le gros n'a reçu AUCUNE question bloquante : deux verdicts, splat et
    // le secours
    expect(questions.filter((q) => q === 'LINK_STATUS')).toHaveLength(2)
    // l'écran de chargement n'a plus rien à attendre : le secours compte
    expect(p.avancement()).toEqual({ fait: 2, total: 2, restants: [] })
    expect(p.pret()).toBe(true)
    expect(p.lie('compose')).toBe(false)
    finitLe(0) // le gros finit enfin
    expect(p.pret()).toBe(true)
    expect(p.lie('compose')).toBe(true)
    expect(p.uniformes('compose')).toEqual({
      uBoxCount: { nom: 'uBoxCount' },
      'uBoxes[0]': { nom: 'uBoxes[0]' },
    })
    // tout est lié : plus une question
    const n = questions.length
    expect(p.pret()).toBe(true)
    expect(questions).toHaveLength(n)
  })

  it('le secours ne compte pas dans l’avancement, le gros si', () => {
    const { gl, finitLe } = glDeCarton({ parallele: true })
    const p = new Programmes(gl, AVEC_SECOURS)
    expect(p.avancement()).toEqual({ fait: 0, total: 2, restants: ['compose', 'splat'] })
    finitLe(0)
    p.pret()
    expect(p.avancement()).toEqual({ fait: 1, total: 2, restants: ['splat'] })
  })

  it('sans secours fini, le gros reste attendu comme avant', () => {
    const { gl, finitLe } = glDeCarton({ parallele: true })
    const p = new Programmes(gl, AVEC_SECOURS)
    finitLe(1)
    expect(p.pret()).toBe(false)
    finitLe(0)
    expect(p.pret()).toBe(true)
    expect(p.lie('compose')).toBe(true)
  })
})
