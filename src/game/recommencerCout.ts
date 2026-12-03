// CE QUE COÛTE « RECOMMENCER » EN PLEINE RUN. Le concepteur, 03/12 : il
// avait recommencé une salle perdue d'avance (le corps coupé par le gel) et
// « cela ne m'a pas enlevé d'échantillon ». Recommencer était gratuit — le
// tutoriel le promettait « sans pénalité » —, donc une échappatoire à toute
// perte. Son choix : Recommencer coûte TOUJOURS un échantillon de secours.
// Au dernier, le geste est fermé (bouton grisé, R refusé) plutôt que de
// conclure la run sur un clic : pour en finir, il reste QUITTER, ou la
// dispersion qui conclut d'elle-même.

export type CoutRecommencer = 'libre' | 'paye' | 'ferme'

export function coutRecommencer(ctx: {
  /** une salle de run qu'on joue : ni le hub, ni un essai d'éditeur, ni
   *  une expédition déjà conclue */
  enRun: boolean
  /** run.vies : l'échantillon en jeu compris (1 = plus de secours) */
  vies: number
}): CoutRecommencer {
  if (!ctx.enRun) return 'libre'
  return ctx.vies > 1 ? 'paye' : 'ferme'
}
