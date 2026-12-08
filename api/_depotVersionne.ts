// LE DÉPÔT DES CRÉATIONS PAR VERSIONS : chaque écriture crée un fichier
// NEUF, jamais réécrit — et le CDN ne peut plus servir une version périmée.
//
// LA PANNE (08/12, en production) : JuC137 publie une salle à 13 h 31 ; le
// serveur répond 200, la salle et l'index sont bien écrits — mais l'écran
// CRÉATIONS (« Récentes » comme « Mes créations ») ne la montre pas. Mesuré
// depuis une fonction : l'API (`head`) donne bien le NOUVEL ETag, mais le
// CDN du Blob rend l'ANCIEN contenu, et il le rend QUELLE QUE SOIT LA
// REQUÊTE : `?v=<etag>`, `?v=…&t=<horloge>`, `?x=…` tombent tous sur la
// même entrée de cache (même `age`, `x-vercel-cache: HIT`) — le CDN ignore
// la chaîne de requête, et `?cache=0` est refusé (400) sur un blob public.
// La lecture fraîche du 03/12 (_lectureFraiche.ts) reposait sur ce `?v=` :
// elle rendait donc l'ancien index, l'ancienne liste, pendant quatre
// minutes et demie à cet endroit (dernière mise à jour du cache à 13 h 36).
// Effet secondaire, plus discret : la retouche de 13 h 32 n'a pas mis
// l'index à jour (elle y a cherché la salle dans l'ancien index, ne l'a pas
// trouvée, et a cru qu'elle avait été retirée entre-temps).
//
// LE CORRECTIF : un document `creations/index.json` vit désormais en
// versions numérotées, `creations/index/v000000000007.json`. Écrire la
// version n+1, c'est la CRÉER (`allowOverwrite: false`) : deux écrivains qui
// partent de n se disputent le même nom, le second reçoit « existe déjà »
// — c'est l'écriture conditionnelle, sans ETag. Lire, c'est demander la
// liste des versions à l'API (`list`, jamais servie par le CDN) et
// télécharger la plus haute : une adresse qui n'a jamais été réécrite, que
// le CDN ne peut connaître que dans sa seule version.
//
// L'ANCIEN FICHIER n'est ni effacé ni réécrit : tant qu'aucune version
// n'existe, on le lit (par litFrais) ; la première écriture le recopie en
// version 1. Rien à migrer à la main, rien de perdu.
//
// LE MÉNAGE : après chaque écriture, on efface les versions plus vieilles
// que les GARDEES dernières — pas la précédente, qu'un lecteur parti une
// milliseconde plus tôt est peut-être en train de télécharger.

import type { Depot, LuDepot } from './_creations.js'
import { etagNu } from './_lectureFraiche.js'

/** Ce que le dépôt demande au vrai Vercel Blob (ou au faux du banc). */
export interface OutilsVersions {
  /** Les blobs dont le chemin commence par `prefixe`, toutes pages lues. */
  liste(prefixe: string): Promise<{ chemin: string; url: string }[]>
  /** Télécharge une version (jamais réécrite : le cache ne peut pas mentir). */
  telecharge(url: string): Promise<{ statut: number; texte: string }>
  /** Crée un blob, seulement s'il n'existe pas encore. */
  cree(chemin: string, texte: string): Promise<'ok' | 'existe'>
  efface(chemins: string[]): Promise<void>
  /** L'ancien fichier à chemin fixe : lu frais (litFrais), et son ETag
   *  courant selon l'API pour vérifier qu'on ne recopie pas une vieille
   *  version. */
  litAncien(chemin: string): Promise<LuDepot | null>
  etagAncien(chemin: string): Promise<string | null>
}

/** Les versions qu'on garde derrière la dernière écrite. */
export const GARDEES = 2

const CHIFFRES = 12

/** `creations/index.json` → `creations/index/` */
export const prefixeVersions = (chemin: string): string => `${chemin.replace(/\.json$/, '')}/`

export const cheminVersion = (chemin: string, n: number): string =>
  `${prefixeVersions(chemin)}v${String(n).padStart(CHIFFRES, '0')}.json`

const MOTIF_VERSION = new RegExp(`/v(\\d{${CHIFFRES}})\\.json$`)

function versions(chemin: string, blobs: { chemin: string; url: string }[]): { n: number; chemin: string; url: string }[] {
  const prefixe = prefixeVersions(chemin)
  const vues: { n: number; chemin: string; url: string }[] = []
  for (const b of blobs) {
    if (!b.chemin.startsWith(prefixe)) continue
    // seulement les versions de CE document, pas d'un document rangé plus bas
    if (b.chemin.slice(prefixe.length).includes('/')) continue
    const m = MOTIF_VERSION.exec(b.chemin)
    if (m) vues.push({ n: Number(m[1]), ...b })
  }
  return vues.sort((a, b) => b.n - a.n)
}

// L'ETag rendu au magasin est opaque pour lui : « v:7 » (la version 7 a
// été lue), ou « a:<etag> » (l'ancien fichier a été lu, dans cette version).
const etagVersion = (n: number): string => `v:${n}`
const etagAncienLu = (e: string): string => `a:${etagNu(e)}`

/** Les essais de lecture quand la version listée vient d'être effacée par
 *  le ménage d'un autre écrivain, entre la liste et le téléchargement. */
const ESSAIS_LECTURE = 3

export function depotVersionne(outils: OutilsVersions): Depot {
  return {
    async lit(chemin) {
      for (let essai = 0; essai < ESSAIS_LECTURE; essai++) {
        const vues = versions(chemin, await outils.liste(prefixeVersions(chemin)))
        const derniere = vues[0]
        if (!derniere) {
          const ancien = await outils.litAncien(chemin)
          return ancien ? { corps: ancien.corps, etag: etagAncienLu(ancien.etag) } : null
        }
        const t = await outils.telecharge(derniere.url)
        if (t.statut === 404) continue // effacée entre-temps : relister
        if (t.statut !== 200) throw new Error(`lecture de ${derniere.chemin} : HTTP ${t.statut}`)
        return { corps: JSON.parse(t.texte) as unknown, etag: etagVersion(derniere.n) }
      }
      throw new Error(`lecture de ${chemin} : les versions changent trop vite`)
    },

    async ecrit(chemin, corps, etag) {
      let suivante: number
      if (etag === null) {
        // création seule : ni version ni ancien fichier
        if (versions(chemin, await outils.liste(prefixeVersions(chemin))).length > 0) return 'conflit'
        if ((await outils.etagAncien(chemin)) !== null) return 'conflit'
        suivante = 1
      } else if (etag.startsWith('a:')) {
        // on recopie l'ancien fichier en version 1 : seulement s'il n'a pas
        // bougé depuis la lecture (ni par une version déjà créée)
        const courant = await outils.etagAncien(chemin)
        if (courant === null || etagNu(courant) !== etag.slice(2)) return 'conflit'
        suivante = 1
      } else if (etag.startsWith('v:')) {
        suivante = Number(etag.slice(2)) + 1
      } else {
        return 'conflit' // un ETag d'avant ce dépôt : relire
      }
      if ((await outils.cree(cheminVersion(chemin, suivante), JSON.stringify(corps))) !== 'ok') return 'conflit'
      // le ménage ne doit jamais faire échouer une écriture réussie
      try {
        const vieilles = versions(chemin, await outils.liste(prefixeVersions(chemin))).filter(
          (v) => v.n <= suivante - 1 - GARDEES,
        )
        if (vieilles.length) await outils.efface(vieilles.map((v) => v.url))
      } catch {
        // il sera fait à la prochaine écriture
      }
      return 'ok'
    },

    async efface(chemin) {
      const vues = versions(chemin, await outils.liste(prefixeVersions(chemin)))
      if (vues.length) await outils.efface(vues.map((v) => v.url))
      if ((await outils.etagAncien(chemin)) !== null) await outils.efface([chemin])
    },
  }
}
