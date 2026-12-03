// LES CRÉATIONS DES JOUEURS : l'endpoint. Les règles vivent dans
// _creations.ts ; ici, seulement le transport et le dépôt Vercel Blob.
//
// GET                 → { creations } : la liste, pour l'écran CRÉATIONS
// GET    ?id=…        → { creation, records } : une salle, prête à jouer
// POST   { action: 'publier', salle, auteur, jeton, essai, id? }
//                     → publie (ou, avec id, retouche) une salle
// POST   { action: 'record', id, empreinte, nom, litres, temps }
//                     → dépose une partie dans les records d'une salle
// DELETE ?id=…  (en-tête x-jeton-auteur) → son auteur la retire
//
// Ouvert sans clé concepteur, exprès : ce sont les joueurs qui écrivent.
// La liste blanche (_creation.ts) trie ce qu'ils envoient ; le jeton
// d'auteur protège leurs salles les unes des autres.

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { BlobError, BlobNotFoundError, BlobPreconditionFailedError, del, head, put } from '@vercel/blob'
import { traiteCreations, type Depot } from './_creations.js'
import { litFrais } from './_lectureFraiche.js'

/** Le dépôt Blob. LIRE : l'ETag demandé à l'API, le contenu téléchargé à
 *  une adresse propre à cette version (_lectureFraiche.ts) — PAS `get(…,
 *  { useCache: false })`, que le SDK ignore sur un blob public : l'ancienne
 *  lecture rendait le cache CDN et son vieil ETag, et chaque écriture
 *  conditionnelle qui suivait une écriture récente était refusée (le
 *  retrait « trop d'écritures simultanées » du 03/12). ÉCRIRE : à chemin
 *  fixe, avec l'ETag lu (`ifMatch`), ou en création seule
 *  (`allowOverwrite: false`). */
const depotBlob: Depot = {
  lit: (chemin) =>
    litFrais(chemin, {
      async tete(c) {
        try {
          const h = await head(c)
          return { url: h.url, etag: h.etag }
        } catch (e) {
          if (e instanceof BlobNotFoundError) return null // absent : pas une panne
          throw e
        }
      },
      async telecharge(url) {
        const r = await fetch(url, { cache: 'no-store' })
        return { statut: r.status, etag: r.headers.get('etag'), texte: r.status === 200 ? await r.text() : '' }
      },
    }),
  async ecrit(chemin, corps, etag) {
    try {
      await put(chemin, JSON.stringify(corps), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: etag !== null,
        ...(etag !== null ? { ifMatch: etag } : {}),
        contentType: 'application/json',
        cacheControlMaxAge: 60,
      })
      return 'ok'
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError) return 'conflit'
      // création seule sur un chemin déjà pris
      if (e instanceof BlobError && /already exists/i.test(e.message)) return 'conflit'
      throw e
    }
  },
  async efface(chemin) {
    await del(chemin).catch(() => {}) // déjà parti : rien à faire
  },
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store')
  try {
    const query: Record<string, string | undefined> = {}
    for (const [k, v] of Object.entries(req.query)) query[k] = Array.isArray(v) ? v[0] : v
    const jeton = req.headers['x-jeton-auteur']
    const r = await traiteCreations(
      {
        methode: req.method ?? 'GET',
        query,
        corps: req.body,
        jeton: Array.isArray(jeton) ? jeton[0] : jeton,
      },
      depotBlob,
    )
    if (r.statut === 405) res.setHeader('Allow', 'GET, POST, DELETE')
    // LA TRACE de chaque écriture, lisible dans les journaux du déploiement :
    // sans elle, une publication refusée ne laissait AUCUNE trace côté
    // serveur (24/11 : « il ne s'est rien passé », et rien à lire). Ni salle
    // ni jeton : l'action, le statut, la raison d'un refus.
    if (req.method !== 'GET') {
      const action = (req.body as { action?: unknown } | null)?.action
      const erreur = (r.corps as { error?: unknown } | null)?.error
      console.info(`[creations] ${req.method} ${typeof action === 'string' ? action : ''} → ${r.statut}${typeof erreur === 'string' ? ` · ${erreur}` : ''}`)
    }
    res.status(r.statut).json(r.corps)
  } catch (e) {
    console.error(`[creations] ${req.method} → 500 · ${String(e)}`)
    res.status(500).json({ error: 'stockage indisponible', detail: String(e) })
  }
}
