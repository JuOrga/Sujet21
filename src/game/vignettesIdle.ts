// LES VIGNETTES D'INACTIVITÉ (l'idle de main.ts) : ce que le Sujet a le
// droit de faire tout seul quand le joueur ne touche à rien.
//
// Panne vécue (08/12, salle à chasse forte vers le sas) : « si le liquide a
// de l'élan, au bout d'un certain temps il s'arrête d'un coup ». Sans geste
// pendant 6 à 9 s, l'idle tirait une vignette — souvent le PSEUDOPODE, dès
// qu'une paroi passait à portée. Or le pseudopode porte une ANCRE (« rien à
// gagner ») : un ressort qui ramène le centroïde à son point de départ et
// amortit la vitesse d'ensemble. Pensée pour un corps AU REPOS, elle prenait
// un corps lancé et le clouait sur place : mesuré dans le vrai jeu, 120 u/s
// → 8 u/s en moins d'une seconde, puis un recul vers l'ancre. Laisser le
// joueur souffler une seconde suffisait à perdre son élan.
//
// Deux règles, donc :
//  · les vignettes qui TOUCHENT au corps (le toc-toc, le pseudopode) ne se
//    tirent que s'il est au repos ; en marche, il regarde (le sas, l'étirement,
//    la toilette, qui ne prend rien à la translation) ;
//  · une ancre que le corps quitte — une chasse qui s'allume, le sas qui
//    aspire, un puits — est LÂCHÉE : la vignette s'arrête, l'élan reste.

export type VignetteIdle = 'toilette' | 'sas' | 'etire' | 'tapote' | 'tentacule'

// Au-delà, le corps est « en marche ». Le reste du liquide immobile frémit
// à quelques u/s (pression, vignettes elles-mêmes) ; une dérive volontaire,
// même lente, passe largement 30.
export const VITESSE_REPOS = 30

// L'écart du centroïde à l'ancre qui la fait lâcher. Le pseudopode, au repos,
// ne déplace le centre que de quelques unités (le ressort le tient) : 45 u
// ne s'atteignent que si une force extérieure emporte le corps.
export const ANCRE_LACHEE = 45

/** Les vignettes que l'idle peut tirer. `murD` : distance du centroïde à la
 *  paroi la plus proche ; `rayon` : le rayon (rms) du corps ; `vitesse` : la
 *  norme de la vitesse d'ensemble. Le pseudopode compte double : c'est la
 *  vignette vedette. */
export function vignettesPossibles(o: { vitesse: number; murD: number; rayon: number }): VignetteIdle[] {
  const choix: VignetteIdle[] = ['toilette', 'sas', 'etire']
  if (o.vitesse > VITESSE_REPOS) return choix // en marche : il regarde, il ne touche pas
  if (o.murD < o.rayon + 130) choix.push('tapote')
  if (o.murD > 30 && o.murD < o.rayon + 300) choix.push('tentacule', 'tentacule')
  return choix
}

/** L'ancre tient-elle encore ? Non dès que le centroïde s'en est écarté de
 *  ANCRE_LACHEE : quelque chose d'autre que la vignette déplace le corps. */
export function ancreTenue(ancX: number, ancY: number, cx: number, cy: number): boolean {
  return Math.hypot(cx - ancX, cy - ancY) < ANCRE_LACHEE
}
