import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COMPOSE_FS, COMPOSE_FS_LEGER, compositionDeSecours } from './renderer'

// LA COMPOSITION LÉGÈRE — ce qui fait partir le jeu en dix secondes sous
// Direct3D au lieu de cinq minutes (29/11, Chrome sur le PC du concepteur :
// 5 min 18 s au premier chargement, la légère compilée en 10 s sur la même
// machine). Le Renderer la compile à côté de la vraie, sous Direct3D
// seulement, et passe à la vraie dès qu'elle est liée (programmes.ts).

describe('La composition légère', () => {
  it('est la même source, avec COMPO_LEGERE défini juste après #version', () => {
    expect(COMPOSE_FS_LEGER.startsWith('#version 300 es\n#define COMPO_LEGERE\n')).toBe(true)
    expect(COMPOSE_FS_LEGER.replace('#define COMPO_LEGERE\n', '')).toBe(COMPOSE_FS)
  })

  it('remplace tout le corps de la boucle des boîtes, du #ifdef au #endif', () => {
    const debut = COMPOSE_FS.indexOf('#ifdef COMPO_LEGERE')
    const sinon = COMPOSE_FS.indexOf('#else', debut)
    const fin = COMPOSE_FS.indexOf('#endif', sinon)
    expect(debut).toBeGreaterThan(0)
    expect(sinon).toBeGreaterThan(debut)
    expect(fin).toBeGreaterThan(sinon)
    // un seul aiguillage : la vraie composition ne doit rien perdre ailleurs
    expect(COMPOSE_FS.split('#ifdef COMPO_LEGERE')).toHaveLength(2)
    // le corps de la vraie est entre #else et #endif : les matières y sont
    const vrai = COMPOSE_FS.slice(sinon, fin)
    expect(vrai).toContain('flancPieces(')
    expect(vrai).toContain('matiereFlanc(')
    // la légère, elle, ne lit aucune texture : c'est ce qui la rend rapide
    const leger = COMPOSE_FS.slice(debut, sinon).replace(/\/\/.*$/gm, '')
    expect(leger).not.toMatch(/\btexture\w*\(/)
    // et le #endif ferme le corps de la boucle, pas plus loin : l'accolade
    // qui suit est celle de la boucle
    expect(COMPOSE_FS.slice(fin).split('\n')[1].trim()).toBe('}')
  })
})

describe('Le passage de la légère à la vraie', () => {
  // Les blocs d'uniformes se lient PAR PROGRAMME. Liés une seule fois, au
  // premier (la légère), ils laissaient la vraie avec Boites et Tuiles au
  // même point 0 : la composition lisait les listes de tuiles dans les boîtes.
  it('relie les blocs Boites et Tuiles au nouveau programme', () => {
    const source = readFileSync(new URL('./renderer.ts', import.meta.url), 'utf8')
    const debut = source.indexOf('if (choisi !== this.composeProgram) {')
    expect(debut).toBeGreaterThan(0)
    const bloc = source.slice(debut, source.indexOf('}', debut))
    expect(bloc).toContain('this.blocCompo.lie = false')
    expect(bloc).toContain('this.tuilesLiees = false')
  })
})

describe('compositionDeSecours — sous Direct3D seulement', () => {
  const RENDU = 0x9246
  const gl = (o: { parallele: boolean; rendu: string | null }) => ({
    getExtension: (nom: string) =>
      nom === 'KHR_parallel_shader_compile'
        ? o.parallele
          ? {}
          : null
        : nom === 'WEBGL_debug_renderer_info'
          ? o.rendu === null
            ? null
            : { UNMASKED_RENDERER_WEBGL: RENDU }
          : null,
    getParameter: (p: number) => (p === RENDU ? o.rendu : null),
  })

  it('oui pour Chrome sous Windows (ANGLE, Direct3D 11), le PC mesuré', () => {
    const rendu =
      'ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Ti (0x00002803) Direct3D11 vs_5_0 ps_5_0, D3D11)'
    expect(compositionDeSecours(gl({ parallele: true, rendu }) as never)).toBe(true)
  })

  it('non sans compilation parallèle : le verdict figerait le fil sur les deux', () => {
    const rendu = 'ANGLE (Intel, Intel(R) UHD Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)'
    expect(compositionDeSecours(gl({ parallele: false, rendu }) as never)).toBe(false)
  })

  it('non ailleurs : Steam Deck, téléphone, Mac — la vraie y compile en secondes', () => {
    for (const rendu of [
      'AMD Custom GPU 0405 (radeonsi, vangogh, LLVM 15.0.7, DRM 3.54)',
      'Adreno (TM) 740',
      'Apple GPU',
      'ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)',
      'ANGLE (NVIDIA, Vulkan 1.3.277 (NVIDIA GeForce RTX 4060 Ti), NVIDIA)',
    ])
      expect(compositionDeSecours(gl({ parallele: true, rendu }) as never), rendu).toBe(false)
  })

  it('non quand le navigateur masque le nom du rendu', () => {
    expect(compositionDeSecours(gl({ parallele: true, rendu: null }) as never)).toBe(false)
  })
})
