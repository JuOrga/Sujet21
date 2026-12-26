// LA CARTE GRAPHIQUE LÂCHE LE JEU (webglcontextlost) : que faire ?
//
// Recharger, la première fois : un canvas noir est pire, et une perte
// isolée (veille du PC, pilote qui redémarre) se répare ainsi. Mais PAS en
// boucle. Vu le 26/12 chez le concepteur (Chrome, Windows) : l'écran « ce
// navigateur ne sait pas afficher le protocole » alors que ce navigateur
// savait très bien. Un Chrome dont le processus graphique tombe plusieurs
// fois finit par refuser WebGL jusqu'à son redémarrage, et notre
// rechargement automatique, sans limite, relançait à chaque fois la même
// longue compilation. À la seconde perte rapprochée, on s'arrête et on dit
// la vérité (panneau de la garde, index.html).

/** La clé que la garde d'index.html relit : même nom des deux côtés. */
export const CLE_PERTE = 'sujet21.contextePerdu'

/** Deux pertes plus proches que ça sont la même panne qui revient. Plus
 *  long que la compilation la plus lente mesurée (5 min 18 s, 29/11). */
export const PERTES_RAPPROCHEES_MS = 10 * 60_000

/** Note la perte et dit s'il faut recharger ou s'arrêter sur un panneau. */
export function apresPerte(
  maintenant: number,
  memoire: () => Pick<Storage, 'getItem' | 'setItem'>,
): 'recharger' | 'arreter' {
  try {
    const m = memoire()
    const derniere = Number(m.getItem(CLE_PERTE) ?? 0)
    m.setItem(CLE_PERTE, String(maintenant))
    return derniere > 0 && maintenant - derniere < PERTES_RAPPROCHEES_MS ? 'arreter' : 'recharger'
  } catch {
    // stockage refusé (navigation privée stricte) : on ne sait rien de la
    // perte précédente, on garde l'ancien geste
    return 'recharger'
  }
}
