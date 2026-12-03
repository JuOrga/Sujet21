// LA LECTURE DU DÉPÔT BLOB (api/_lectureFraiche.ts), jouée contre un faux
// Vercel Blob PUBLIC : une API qui connaît la version courante (head) et
// un CDN qui garde, adresse par adresse, la première réponse qu'il a
// servie (jusqu'à 60 s en vrai). C'est ce cache qui rendait, le 03/12,
// l'index et son vieil ETag : « Retirer ma salle » juste après une
// publication tombait sur « trop d'écritures simultanées ».
import { describe, expect, it } from 'vitest'
import { traiteCreations, type Depot, type Reponse } from '../../api/_creations'
import { etagNu, litFrais, type OutilsLecture } from '../../api/_lectureFraiche'

const ORIGINE = 'https://magasin.public.blob.vercel-storage.com/'

function blobPublic(): { depot: Depot; ecritures: () => number } {
  const docs = new Map<string, { texte: string; etag: string }>()
  const cdn = new Map<string, { texte: string; etag: string }>()
  let n = 0
  let ecritures = 0
  const outils: OutilsLecture = {
    async tete(chemin) {
      const d = docs.get(chemin)
      // l'API rend l'ETag entre guillemets, comme la vraie
      return d ? { url: ORIGINE + chemin, etag: `"${d.etag}"` } : null
    },
    async telecharge(url) {
      const enCache = cdn.get(url)
      if (enCache) return { statut: 200, etag: `"${enCache.etag}"`, texte: enCache.texte }
      const d = docs.get(new URL(url).pathname.slice(1))
      if (!d) return { statut: 404, etag: null, texte: '' }
      cdn.set(url, d)
      return { statut: 200, etag: `"${d.etag}"`, texte: d.texte }
    },
  }
  const depot: Depot = {
    lit: (chemin) => litFrais(chemin, outils),
    async ecrit(chemin, corps, etag) {
      const d = docs.get(chemin)
      if (etag === null ? d !== undefined : !d || etagNu(etag) !== d.etag) return 'conflit'
      docs.set(chemin, { texte: JSON.stringify(corps), etag: `e${++n}` })
      ecritures++
      return 'ok'
    },
    async efface(chemin) {
      docs.delete(chemin)
    },
  }
  return { depot, ecritures: () => ecritures }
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
  traiteCreations({ methode, query, corps, jeton: JETON }, depot, () => '2026-12-03T18:18:00.000Z')

const publie = (depot: Depot): Promise<Reponse> =>
  fait(depot, 'POST', {}, { action: 'publier', salle: SALLE, auteur: 'JU', jeton: JETON, essai: { litres: 2.05, temps: 40 } })

const liste = async (depot: Depot): Promise<string[]> =>
  ((await fait(depot, 'GET', {})).corps as { creations: { id: string }[] }).creations.map((c) => c.id)

describe('lire un blob public sans le cache du CDN', () => {
  it('rend la version courante et son ETag, même si l’adresse nue est en cache', async () => {
    const { depot } = blobPublic()
    await depot.ecrit('x.json', { v: 1 }, null)
    const v1 = await depot.lit('x.json')
    expect(v1?.corps).toEqual({ v: 1 })
    expect(await depot.ecrit('x.json', { v: 2 }, v1!.etag)).toBe('ok')
    const v2 = await depot.lit('x.json')
    expect(v2?.corps).toEqual({ v: 2 })
    // l'ETag rendu ouvre bien l'écriture suivante
    expect(await depot.ecrit('x.json', { v: 3 }, v2!.etag)).toBe('ok')
  })

  it('un blob absent se lit null, pas une panne', async () => {
    expect(await blobPublic().depot.lit('rien.json')).toBeNull()
  })

  it('si le CDN sert malgré tout une autre version, rend CETTE version avec SON ETag : jamais un écrasement', async () => {
    let n = 0
    const r = await litFrais('i.json', {
      tete: async () => ({ url: `${ORIGINE}i.json`, etag: '"neuf"' }),
      telecharge: async () => ({ statut: 200, etag: `"vieux"`, texte: JSON.stringify({ n: ++n }) }),
    })
    expect(r).toEqual({ corps: { n: 2 }, etag: '"vieux"' })
  })
})

describe('retirer sa salle juste après l’avoir publiée (03/12)', () => {
  it('deux publications, la liste lue, puis le retrait : il passe', async () => {
    const { depot } = blobPublic()
    const a = (await publie(depot)).corps as { id: string }
    expect(await liste(depot)).toEqual([a.id]) // l'index entre dans le cache
    const b = (await publie(depot)).corps as { id: string }
    expect((await liste(depot)).sort()).toEqual([a.id, b.id].sort())
    const r = await fait(depot, 'DELETE', { id: b.id })
    expect(r).toEqual({ statut: 200, corps: { ok: true } })
    expect(await liste(depot)).toEqual([a.id])
    expect((await fait(depot, 'DELETE', { id: a.id })).statut).toBe(200)
    expect(await liste(depot)).toEqual([])
  })
})
