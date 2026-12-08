// DIAGNOSTIC (aperçu seulement, jamais fusionné) : le dépôt par versions
// contre le vrai Blob, sur un chemin d'essai à part, effacé ensuite.
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { depotBlob } from './creations.js'

export default async function handler(_req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store')
  const chemin = `diag/essai-${Date.now()}.json`
  const pas: unknown[] = []
  try {
    pas.push({ cree: await depotBlob.ecrit(chemin, { n: 0 }, null) })
    for (let i = 1; i <= 6; i++) {
      const lu = await depotBlob.lit(chemin)
      const vu = (lu?.corps as { n: number }).n
      const ecrit = await depotBlob.ecrit(chemin, { n: i }, lu!.etag)
      const relu = (await depotBlob.lit(chemin))?.corps as { n: number }
      const perime = await depotBlob.ecrit(chemin, { n: -1 }, lu!.etag)
      pas.push({ i, vu, etag: lu!.etag, ecrit, relu: relu.n, ecritureSurVieilEtag: perime })
    }
    await depotBlob.efface(chemin)
    pas.push({ apresEffacement: await depotBlob.lit(chemin) })
    const index = await depotBlob.lit('creations/index.json')
    pas.push({ index: { etag: index?.etag, ids: ((index?.corps as { creations: { id: string }[] }).creations ?? []).map((c) => c.id) } })
    res.status(200).json({ ok: true, pas })
  } catch (e) {
    res.status(500).json({ error: String(e), pas })
  }
}
