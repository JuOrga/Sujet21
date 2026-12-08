// LIRE LA VERSION COURANTE D'UN BLOB PUBLIC, avec l'ETag qui va avec.
//
// LA PANNE (03/12, en production) : « Retirer ma salle » répondait « trop
// d'écritures simultanées » alors que personne d'autre n'écrivait. Les
// journaux : deux publications à 18 h 17 et 18 h 18, puis deux retraits
// refusés 13 et 22 s plus tard. La lecture passait par `get(…, { useCache:
// false })` — mais le SDK IGNORE `useCache` sur un blob PUBLIC (il ne vaut
// que pour les privés, documentation de get()). L'index était donc relu
// dans le cache CDN, avec l'ETag de l'ANCIENNE version : l'écriture
// conditionnelle (ifMatch) était refusée, on relisait… le même cache, quatre
// fois en quelques millisecondes, et l'on abandonnait. Tant que le cache
// n'avait pas tourné (jusqu'à 60 s), tout retrait, retouche ou record
// suivant une écriture échouait de même.
//
// LE CORRECTIF : l'ETag se demande à l'API (`head`, jamais servi par le
// cache), puis le contenu se télécharge à une adresse qui porte cet ETag
// (`?v=…`) : une clé de cache neuve par version, que le CDN ne peut pas
// servir périmée. On vérifie que l'ETag reçu est bien celui attendu ; sinon
// on rend la paire QUE L'ON A LUE (contenu + son propre ETag) — l'écriture
// conditionnelle la refusera et l'on relira, mais jamais on n'écrasera une
// version plus récente avec un contenu ancien.
//
// LA LIMITE (08/12, mesurée) : le CDN du Blob IGNORE la chaîne de requête —
// `?v=` ne donne PAS une clé de cache neuve, et l'ancien contenu revenait
// des minutes durant. Les créations ne lisent donc plus ainsi que leurs
// anciens fichiers, le temps de les recopier en versions (_depotVersionne.ts).

export interface Tete {
  url: string
  etag: string
}

export interface Telechargement {
  statut: number
  etag: string | null
  texte: string
}

export interface OutilsLecture {
  /** L'état courant d'un blob selon l'API ; `null` s'il n'existe pas. */
  tete(chemin: string): Promise<Tete | null>
  telecharge(url: string): Promise<Telechargement>
}

/** Un ETag sans guillemets ni marque « faible » : l'API et le CDN ne
 *  l'écrivent pas toujours pareil. */
export const etagNu = (e: string): string => e.replace(/^W\//, '').replace(/^"|"$/g, '')

export async function litFrais(
  chemin: string,
  outils: OutilsLecture,
): Promise<{ corps: unknown; etag: string } | null> {
  const tete = await outils.tete(chemin)
  if (!tete) return null
  let lu: { corps: unknown; etag: string } | null = null
  for (let essai = 0; essai < 2; essai++) {
    const url = new URL(tete.url)
    url.searchParams.set('v', etagNu(tete.etag))
    // au second essai, une adresse qui n'a jamais servi : si le CDN
    // rangeait la version sans tenir compte de `v`, il ne peut plus la
    // reconnaître
    if (essai > 0) url.searchParams.set('t', String(Date.now()))
    const t = await outils.telecharge(url.toString())
    if (t.statut === 404) return null // effacé entre les deux appels
    if (t.statut !== 200) throw new Error(`lecture de ${chemin} : HTTP ${t.statut}`)
    const corps = JSON.parse(t.texte) as unknown
    if (!t.etag || etagNu(t.etag) === etagNu(tete.etag)) return { corps, etag: tete.etag }
    lu = { corps, etag: t.etag }
  }
  return lu
}
