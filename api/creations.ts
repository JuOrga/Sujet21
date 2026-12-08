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
//               (en-tête x-cle-concepteur) → la régie la retire, rangée à part
// POST   { action: 'retirees' }     (clé)  → les salles rangées par la régie
// POST   { action: 'remettre', id } (clé)  → en remet une en ligne, telle quelle
//
// Ouvert sans clé concepteur, exprès : ce sont les joueurs qui écrivent.
// La liste blanche (_creation.ts) trie ce qu'ils envoient ; le jeton
// d'auteur protège leurs salles les unes des autres.

import type { VercelRequest, VercelResponse } from '@vercel/node'
import { BlobError, BlobNotFoundError, del, head, list, put } from '@vercel/blob'
import { traiteCreations, type Depot } from './_creations.js'
import { litFrais } from './_lectureFraiche.js'
import { depotVersionne } from './_depotVersionne.js'
import { cleRecue, ENTETE_CLE, verdictCle } from './_cle.js'

/** Le dépôt Blob, PAR VERSIONS (_depotVersionne.ts) : chaque écriture crée
 *  un fichier neuf, la lecture demande la liste à l'API. Le CDN du Blob
 *  ignore la chaîne de requête : la lecture « fraîche » du 03/12 (`?v=<etag>`)
 *  rendait encore l'ancien index — le 08/12, une salle publiée resta
 *  invisible plus de quatre minutes. L'ancien fichier à chemin fixe se lit
 *  encore (litFrais) tant qu'aucune version n'existe. */
const depotBlob: Depot = depotVersionne({
  async liste(prefixe) {
    const vus: { chemin: string; url: string }[] = []
    let curseur: string | undefined
    do {
      const l = await list({ prefix: prefixe, cursor: curseur, limit: 1000 })
      for (const b of l.blobs) vus.push({ chemin: b.pathname, url: b.url })
      curseur = l.hasMore ? l.cursor : undefined
    } while (curseur)
    return vus
  },
  async telecharge(url) {
    const r = await fetch(url, { cache: 'no-store' })
    return { statut: r.status, texte: r.status === 200 ? await r.text() : '' }
  },
  async cree(chemin, texte) {
    try {
      await put(chemin, texte, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: 'application/json',
        cacheControlMaxAge: 60,
      })
      return 'ok'
    } catch (e) {
      if (e instanceof BlobError && /already exists/i.test(e.message)) return 'existe'
      throw e
    }
  },
  async efface(chemins) {
    await del(chemins).catch(() => {}) // déjà partis : rien à faire
  },
  litAncien: (chemin) => litFrais(chemin, { tete: teteAncien, telecharge: telechargeAncien }),
  async etagAncien(chemin) {
    return (await teteAncien(chemin))?.etag ?? null
  },
})

async function teteAncien(c: string): Promise<{ url: string; etag: string } | null> {
  try {
    const h = await head(c)
    return { url: h.url, etag: h.etag }
  } catch (e) {
    if (e instanceof BlobNotFoundError) return null // absent : pas une panne
    throw e
  }
}

async function telechargeAncien(url: string): Promise<{ statut: number; etag: string | null; texte: string }> {
  const r = await fetch(url, { cache: 'no-store' })
  return { statut: r.status, etag: r.headers.get('etag'), texte: r.status === 200 ? await r.text() : '' }
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store')
  try {
    const query: Record<string, string | undefined> = {}
    for (const [k, v] of Object.entries(req.query)) query[k] = Array.isArray(v) ? v[0] : v
    const jeton = req.headers['x-jeton-auteur']
    // LA RÉGIE : une clé concepteur reconnue ouvre la modération (retirer la
    // salle d'un autre, la remettre). Sans clé, rien ne change pour un joueur.
    const cle = cleRecue(req.headers[ENTETE_CLE])
    const v = cle ? verdictCle(cle, process.env.CLES_CONCEPTEUR) : null
    const r = await traiteCreations(
      {
        methode: req.method ?? 'GET',
        query,
        corps: req.body,
        jeton: Array.isArray(jeton) ? jeton[0] : jeton,
        concepteur: v?.ok ? v.nom : undefined,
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
