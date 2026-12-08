// LE DÉPÔT PAR VERSIONS (api/_depotVersionne.ts), joué contre un faux
// Vercel Blob PUBLIC fidèle à ce qu'on a MESURÉ le 08/12 : le CDN range une
// réponse par CHEMIN, sans tenir compte de la chaîne de requête (`?v=`,
// `?t=`, `?x=` tombaient sur la même entrée), et la garde tant qu'on ne le
// purge pas. L'API (head, list), elle, dit toujours la vérité.
import { describe, expect, it } from 'vitest'
import { traiteCreations, type Depot, type Reponse } from '../../api/_creations'
import { cheminVersion, depotVersionne, GARDEES, type OutilsVersions } from '../../api/_depotVersionne'
import { litFrais, type OutilsLecture } from '../../api/_lectureFraiche'

const ORIGINE = 'https://magasin.public.blob.vercel-storage.com/'

function blobPublic(): {
  docs: Map<string, { texte: string; etag: string }>
  /** le CDN : une réponse par chemin, la requête ignorée */
  cdn: Map<string, { texte: string; etag: string }>
  versionne: Depot
  /** l'ancienne lecture (litFrais + écriture conditionnelle à chemin fixe) */
  ancien: Depot
  outils: OutilsVersions
} {
  const docs = new Map<string, { texte: string; etag: string }>()
  const cdn = new Map<string, { texte: string; etag: string }>()
  let n = 0
  const pose = (chemin: string, texte: string): void => {
    docs.set(chemin, { texte, etag: `e${++n}` })
  }
  const parCdn = (url: string): { statut: number; etag: string | null; texte: string } => {
    const chemin = new URL(url).pathname.slice(1)
    const enCache = cdn.get(chemin)
    if (enCache) return { statut: 200, etag: `"${enCache.etag}"`, texte: enCache.texte }
    const d = docs.get(chemin)
    if (!d) return { statut: 404, etag: null, texte: '' }
    cdn.set(chemin, d)
    return { statut: 200, etag: `"${d.etag}"`, texte: d.texte }
  }
  const lecture: OutilsLecture = {
    async tete(chemin) {
      const d = docs.get(chemin)
      return d ? { url: ORIGINE + chemin, etag: `"${d.etag}"` } : null
    },
    telecharge: async (url) => parCdn(url),
  }
  const outils: OutilsVersions = {
    async liste(prefixe) {
      return [...docs.keys()].filter((c) => c.startsWith(prefixe)).map((c) => ({ chemin: c, url: ORIGINE + c }))
    },
    async telecharge(url) {
      const t = parCdn(url)
      return { statut: t.statut, texte: t.texte }
    },
    async cree(chemin, texte) {
      if (docs.has(chemin)) return 'existe'
      pose(chemin, texte)
      return 'ok'
    },
    async efface(chemins) {
      for (const c of chemins) docs.delete(c.startsWith(ORIGINE) ? c.slice(ORIGINE.length) : c)
    },
    litAncien: (chemin) => litFrais(chemin, lecture),
    etagAncien: async (chemin) => (docs.has(chemin) ? `"${docs.get(chemin)!.etag}"` : null),
  }
  const ancien: Depot = {
    lit: (chemin) => litFrais(chemin, lecture),
    async ecrit(chemin, corps, etag) {
      const d = docs.get(chemin)
      if (etag === null ? d !== undefined : !d || etag.replace(/"/g, '') !== d.etag) return 'conflit'
      pose(chemin, JSON.stringify(corps))
      return 'ok'
    },
    async efface(chemin) {
      docs.delete(chemin)
    },
  }
  return { docs, cdn, versionne: depotVersionne(outils), ancien, outils }
}

const JETON = 'j'.repeat(40)
const SALLE = {
  name: 'Ma salle',
  bounds: { minX: -1000, minY: -600, maxX: 1000, maxY: 600 },
  spawn: { x: -800, y: 0, n: 900 },
  exit: { minX: 800, minY: -100, maxX: 950, maxY: 100 },
  boxes: [{ minX: -200, minY: 300, maxX: 200, maxY: 340, material: 0 }],
  sponges: [],
  labels: [],
}

const fait = (depot: Depot, methode: string, query: Record<string, string>, corps?: unknown): Promise<Reponse> =>
  traiteCreations({ methode, query, corps, jeton: JETON }, depot, () => '2026-12-08T13:31:29.655Z')

const publie = (depot: Depot, extra: Record<string, unknown> = {}): Promise<Reponse> =>
  fait(depot, 'POST', {}, { action: 'publier', salle: SALLE, auteur: 'JU', jeton: JETON, essai: { litres: 1.54, temps: 19.3 }, ...extra })

const liste = async (depot: Depot): Promise<string[]> =>
  ((await fait(depot, 'GET', {})).corps as { creations: { id: string }[] }).creations.map((c) => c.id).sort()

describe('une salle publiée apparaît tout de suite dans la liste (08/12)', () => {
  it('LA PANNE : avec la lecture à chemin fixe, la liste reste sur l’index en cache', async () => {
    const { ancien } = blobPublic()
    const a = ((await publie(ancien)).corps as { id: string }).id
    expect(await liste(ancien)).toEqual([a]) // l'index entre dans le cache
    const b = await publie(ancien)
    expect(b.statut).toBe(200) // le serveur dit « publié »…
    expect(await liste(ancien)).toEqual([a]) // … et la liste ne la montre pas
  })

  it('par versions : publier, lister, republier, la liste suit', async () => {
    const { versionne } = blobPublic()
    const a = ((await publie(versionne)).corps as { id: string }).id
    expect(await liste(versionne)).toEqual([a])
    const b = ((await publie(versionne)).corps as { id: string }).id
    expect(await liste(versionne)).toEqual([a, b].sort())
  })

  it('une retouche juste après la publication met l’index à jour (la retouche de 13 h 32)', async () => {
    const { versionne } = blobPublic()
    const a = (await publie(versionne)).corps as { id: string }
    await liste(versionne)
    const salle2 = { ...SALLE, name: 'Ma salle retouchée' }
    expect((await publie(versionne, { id: a.id, salle: salle2 })).statut).toBe(200)
    const l = (await fait(versionne, 'GET', {})).corps as { creations: { nom: string }[] }
    expect(l.creations[0]!.nom).toBe('Ma salle retouchée')
    const une = (await fait(versionne, 'GET', { id: a.id })).corps as { creation: { nom: string } }
    expect(une.creation.nom).toBe('Ma salle retouchée')
  })

  it('records et retrait passent juste après une écriture', async () => {
    const { versionne } = blobPublic()
    const a = (await publie(versionne)).corps as { id: string; empreinte: string }
    await fait(versionne, 'GET', { id: a.id })
    const r = await fait(versionne, 'POST', {}, { action: 'record', id: a.id, empreinte: a.empreinte, nom: 'B', litres: 5, temps: 10 })
    expect((r.corps as { ameliore: boolean }).ameliore).toBe(true)
    expect((await fait(versionne, 'DELETE', { id: a.id })).statut).toBe(200)
    expect(await liste(versionne)).toEqual([])
  })
})

describe('les versions : écriture conditionnelle, ménage, ancien fichier', () => {
  it('deux écrivains partis de la même version : le second est refusé, pas d’écrasement', async () => {
    const { versionne } = blobPublic()
    expect(await versionne.ecrit('d.json', { n: 0 }, null)).toBe('ok')
    const lu = await versionne.lit('d.json')
    expect(await versionne.ecrit('d.json', { n: 1 }, lu!.etag)).toBe('ok')
    expect(await versionne.ecrit('d.json', { n: 2 }, lu!.etag)).toBe('conflit')
    expect((await versionne.lit('d.json'))?.corps).toEqual({ n: 1 })
  })

  it('créer seulement si absent : refusé s’il existe une version ou un ancien fichier', async () => {
    const { versionne, docs } = blobPublic()
    expect(await versionne.ecrit('d.json', { n: 0 }, null)).toBe('ok')
    expect(await versionne.ecrit('d.json', { n: 0 }, null)).toBe('conflit')
    docs.set('vieux.json', { texte: '{}', etag: 'x' })
    expect(await versionne.ecrit('vieux.json', {}, null)).toBe('conflit')
  })

  it(`le ménage garde la dernière et les ${GARDEES} précédentes`, async () => {
    const { versionne, docs } = blobPublic()
    await versionne.ecrit('d.json', { n: 0 }, null)
    for (let i = 1; i < 8; i++) {
      const lu = await versionne.lit('d.json')
      expect(await versionne.ecrit('d.json', { n: i }, lu!.etag)).toBe('ok')
    }
    const restes = [...docs.keys()].filter((c) => c.startsWith('d/')).sort()
    expect(restes).toEqual([6, 7, 8].map((n) => cheminVersion('d.json', n)))
  })

  it('l’ancien fichier se lit, se recopie en version 1, et reste en place', async () => {
    const { versionne, docs } = blobPublic()
    docs.set('creations/index.json', { texte: JSON.stringify({ format: 1, creations: [] }), etag: 'vieux' })
    expect(await liste(versionne)).toEqual([])
    const a = ((await publie(versionne)).corps as { id: string }).id
    expect(await liste(versionne)).toEqual([a])
    expect(docs.has(cheminVersion('creations/index.json', 1))).toBe(true)
    expect(docs.get('creations/index.json')!.etag).toBe('vieux') // jamais réécrit
  })

  it('un ancien fichier servi périmé par le CDN n’est JAMAIS recopié', async () => {
    const { versionne, docs, cdn } = blobPublic()
    docs.set('i.json', { texte: JSON.stringify({ v: 'neuf' }), etag: 'neuf' })
    cdn.set('i.json', { texte: JSON.stringify({ v: 'vieux' }), etag: 'vieux' })
    const lu = await versionne.lit('i.json')
    expect(lu?.corps).toEqual({ v: 'vieux' })
    expect(await versionne.ecrit('i.json', { v: 'vieux+1' }, lu!.etag)).toBe('conflit')
  })

  it('les versions d’un document ne se mêlent pas à celles d’un document rangé dessous', async () => {
    const { versionne } = blobPublic()
    await versionne.ecrit('a.json', { n: 'a' }, null)
    await versionne.ecrit('a/b.json', { n: 'b' }, null)
    expect((await versionne.lit('a.json'))?.corps).toEqual({ n: 'a' })
    expect((await versionne.lit('a/b.json'))?.corps).toEqual({ n: 'b' })
  })
})
