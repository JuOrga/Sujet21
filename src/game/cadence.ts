// LA CADENCE : le verrou de fréquence et sa mesure, sortis de la boucle de
// main.ts pour être éprouvés seuls (cadence.spec.ts).

/**
 * Le verrou de fréquence. Cadencement à DETTE CONSERVÉE : l'horloge avance
 * d'une période exacte, pas jusqu'à `now` — sinon le verrou cale sur un
 * sous-multiple de l'écran (60 demandés sur un 144 Hz donnaient 48 im/s :
 * chaque image « en avance » repoussait toute la grille). La milliseconde de
 * tolérance absorbe le tremblement des horodatages du navigateur.
 * Rend vrai si l'image doit être simulée et rendue, faux si elle est sautée.
 */
export function passeVerrou(horloge: { precedent: number }, now: number, fpsCap: number): boolean {
  const periode = 1000 / fpsCap
  if (now - horloge.precedent < periode - 1) return false // image sautée
  horloge.precedent += periode
  // jamais plus d'une période de dette : une pause (onglet caché) ne
  // déclenche pas une rafale de rattrapage
  if (now - horloge.precedent > periode) horloge.precedent = now
  return true
}

/**
 * La mesure lissée de la cadence, en images par seconde. On lisse la DURÉE
 * des images, puis on l'inverse — jamais l'inverse de chaque durée.
 *
 * Pourquoi (retour joueur, Steam Deck, 04/12 : « le compteur ne bloque pas à
 * la valeur des paramètres ») : verrouillée à 45 sur un écran à 60 Hz, la
 * boucle rend une image toutes les 33, 17, 17 ms — 45 images par seconde,
 * exactement. Mais moyenner 1/durée donne (30 + 60 + 60) / 3 = 50 : le
 * compteur affichait 50, et 67 pour un verrou à 60 sur l'écran à 90 Hz du
 * Deck OLED. Le verrou tenait ; c'est la moyenne qui mentait, et la qualité
 * adaptative, qui lit la même mesure, croyait avoir de la marge.
 */
export function lisseDuree(dureeLisse: number, dt: number, k = 0.05): number {
  return dt > 0 ? dureeLisse + (dt - dureeLisse) * k : dureeLisse
}
