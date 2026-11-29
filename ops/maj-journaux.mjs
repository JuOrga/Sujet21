// RÉÉCRITURE DES JOURNAUX DES SALLES PUBLIÉES — chantier S3 du lore
// (docs/lore.md §3 : les scientifiques ne savent pas que le liquide pense).
// Les 83 journaux visés vivent dans la bibliothèque partagée (/api/levels),
// pas dans le dépôt : 43 étaient signés d'un personnage supprimé, 40
// étaient restés au texte par défaut. ops/journaux-salles.json porte, salle
// par salle, le texte relevé (« avant ») et le nouveau (« apres »).
//
// On ne touche QU'AU champ `journal`, et seulement si la salle porte encore
// exactement le texte « avant » : une salle qu'un concepteur a retouchée
// depuis la sauvegarde du 28/11 est laissée telle quelle et signalée. Le
// script est donc ré-exécutable sans danger (une salle déjà à jour est
// sautée), et ne réécrase jamais le travail d'un autre.
//
// SIMULATION PAR DÉFAUT : sans ECRIT=oui, il lit, compare et dit ce qu'il
// ferait, sans rien écrire. Gâchette : push sur maj-journaux-go (le
// workflow passe ECRIT=oui) — l'environnement d'analyse ne joint pas
// l'API, GitHub Actions si.

import { readFileSync } from 'node:fs'

const API = process.env.API ?? 'https://sujet21.vercel.app/api/levels'
const ECRIT = process.env.ECRIT === 'oui'
const { salles } = JSON.parse(readFileSync(new URL('./journaux-salles.json', import.meta.url), 'utf8'))

const get = await fetch(API, { cache: 'no-store' })
if (!get.ok) throw new Error(`GET ${get.status}`)
const levels = (await get.json()).levels ?? []
const parId = new Map(levels.map((e) => [e.id, e]))
console.log('bibliothèque :', levels.length, 'tableaux ·', salles.length, 'journaux à réécrire ·', ECRIT ? 'ÉCRITURE' : 'simulation')

const bilan = { ecrits: 0, deja: 0, retouches: 0, absents: 0 }
for (const s of salles) {
  const e = parId.get(s.id)
  if (!e) {
    console.log('absente de la bibliothèque, sautée :', s.id)
    bilan.absents++
    continue
  }
  const actuel = e.level?.journal ?? ''
  if (actuel === s.apres) {
    bilan.deja++
    continue
  }
  if (actuel !== s.avant) {
    // retouchée depuis le relevé : la version du concepteur prime
    console.log('retouchée depuis le relevé, laissée telle quelle :', s.id, '→', actuel.slice(0, 80))
    bilan.retouches++
    continue
  }
  if (ECRIT) {
    // sémantique saveLevel : POST avec l'id remplace l'entrée ; l'auteur
    // d'origine est rendu pour que la fiche de la salle ne change pas de main
    const r = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-cle-concepteur': process.env.CLE_CONCEPTEUR ?? '' },
      body: JSON.stringify({ level: { ...e.level, journal: s.apres }, id: e.id, auteur: e.auteur ?? '' }),
    })
    if (!r.ok) throw new Error(`POST ${s.id} → ${r.status}`)
  }
  console.log(ECRIT ? 'réécrit :' : 'à réécrire :', s.id, `(${s.code})`)
  bilan.ecrits++
}
console.log('bilan :', JSON.stringify(bilan))
if (ECRIT && bilan.ecrits > 0) console.log('NOTE : le cache CDN (60 s) peut servir l’ancienne version en relecture immédiate')
