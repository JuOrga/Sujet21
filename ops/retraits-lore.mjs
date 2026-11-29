// RETRAITS DU LORE — geste unique de la livraison du 29/11/2026.
// Le contenu PUBLIÉ prime sur le code : tant que le journal de BOIZ
// (29/09) reste publié, le journal réécrit du lore (S1, S7) n'est jamais
// joué ; tant que la cinématique ESSAI-3 reste à la table de montage, elle
// reste proposée. Retirer le journal publié (DELETE) fait reprendre le
// LIVRÉ — même effet que « BROUILLON = LIVRÉ » puis « PUBLIER », sans
// figer une copie qui masquerait les retouches futures du code. La fin
// « Le miroir » part avec lui : elle n'existe que dans ce journal publié.
//
// Les deux documents ont été exportés avant (fichiers du projet,
// sauvegarde-avant-lore-2026-11-29/) : un POST de l'export les rend.
const API = (process.env.API ?? 'https://sujet21.vercel.app/api').replace(/\/$/, '')
const cle = process.env.CLE_CONCEPTEUR ?? ''
if (!cle) throw new Error('CLE_CONCEPTEUR absente')
const h = { 'x-cle-concepteur': cle }

const avantJ = await (await fetch(`${API}/journal`, { cache: 'no-store' })).json()
console.log('journal publié avant :', avantJ.journal ? `${avantJ.auteur} ${avantJ.date}` : 'aucun')
if (avantJ.journal) {
  const r = await fetch(`${API}/journal`, { method: 'DELETE', headers: h })
  if (!r.ok) throw new Error(`DELETE journal → ${r.status}`)
  console.log('journal publié retiré : le livré reprend')
}

const avantC = await (await fetch(`${API}/cinematiques`, { cache: 'no-store', headers: h })).json()
const codes = (avantC.cines ?? []).map((c) => c.code)
console.log('cinématiques avant :', codes.join(', '))
if (codes.some((c) => c.toLowerCase() === 'essai-3')) {
  const r = await fetch(`${API}/cinematiques?code=ESSAI-3`, { method: 'DELETE', headers: h })
  if (!r.ok) throw new Error(`DELETE ESSAI-3 → ${r.status}`)
  console.log('cinématiques après :', ((await r.json()).cines ?? []).map((c) => c.code).join(', '))
}

const apresJ = await (await fetch(`${API}/journal?frais=${Date.now()}`, { cache: 'no-store' })).json()
console.log('journal publié après :', apresJ.journal ? 'ENCORE PRÉSENT' : 'aucun (le livré joue)')
