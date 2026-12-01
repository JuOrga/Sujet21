// LES PLIS DE LA COLONNE DE DROITE : ce qui est ouvert ou fermé, retenu
// d'une séance à l'autre — et PAR PROFIL.
//
// La refonte du 29/11/2026 n'avait donné la mémoire des plis qu'au
// concepteur : l'atelier du joueur gardait ses plis forcés ouverts, parce
// qu'il partage le DOM de l'éditeur (un pli fermé par le joueur se serait
// retrouvé fermé chez le concepteur, et l'inverse). Le 01/12, la refonte est
// reportée sur l'atelier : chaque profil range ses plis sous SA clé, et
// basculer de l'un à l'autre remet chacun dans l'état qu'il avait laissé.
//
// Ce module ne connaît ni le DOM ni le stockage : il prend le texte rangé
// et rend des états. L'éditeur lit et écrit localStorage.

/** Les plis du concepteur (la clé du 29/11 : son état rangé reste lu). */
export const PLIS_KEY = 'projet21.editeur.plis.v1'
/** Les plis de l'atelier du joueur. */
export const PLIS_ATELIER_KEY = 'projet21.atelier.plis.v1'

export function clePlis(joueur: boolean): string {
  return joueur ? PLIS_ATELIER_KEY : PLIS_KEY
}

/** L'état rangé : par pli, ouvert ou non. Un stockage vide ou abîmé rend
 *  une table vide — chaque pli reprend alors son état par défaut. */
export function lisPlis(texte: string | null): Record<string, boolean> {
  try {
    const m = JSON.parse(texte ?? '{}') as unknown
    if (typeof m !== 'object' || m === null || Array.isArray(m)) return {}
    const propre: Record<string, boolean> = {}
    for (const [cle, v] of Object.entries(m)) if (typeof v === 'boolean') propre[cle] = v
    return propre
  } catch {
    return {}
  }
}

/** Un pli est-il ouvert ? Ce que le profil a retenu, sinon son défaut.
 *  L'atelier n'a que quatre plis, tous utiles au premier regard : ils
 *  s'ouvrent tous par défaut. Le concepteur garde le défaut de la page
 *  (les réglages rares repliés). */
export function pliOuvert(memo: Record<string, boolean>, cle: string, joueur: boolean, defautPage: boolean): boolean {
  const retenu = memo[cle]
  if (typeof retenu === 'boolean') return retenu
  return joueur ? true : defautPage
}

/** Où en est le partage d'une salle de l'atelier — les mots du bandeau
 *  « Salle ouverte », de MES SALLES et de la pastille du pli Publication. */
export type EtatPartage = 'brouillon' | 'publiee' | 'retouchee'

export const MOTS_PARTAGE: Record<EtatPartage, string> = {
  brouillon: 'brouillon',
  publiee: 'publiée',
  retouchee: 'publiée · retouches en attente',
}

/** Le bandeau n'a qu'une ligne, que le nom de la salle partage : un mot. */
export const MOTS_BANDEAU: Record<EtatPartage, string> = {
  brouillon: 'brouillon',
  publiee: 'publiée',
  retouchee: 'retouchée',
}

/** La pastille du pli Publication : lisible pli fermé, comme celle du
 *  Contrôle. Le vert dit « rien à faire », l'ambre « il reste un geste ». */
export function pastillePartage(etat: EtatPartage): { texte: string; classe: '' | 'ok' | 'warn' } {
  if (etat === 'publiee') return { texte: 'à jour', classe: 'ok' }
  if (etat === 'retouchee') return { texte: 'retouches en attente', classe: 'warn' }
  return { texte: 'pas publiée', classe: '' }
}

/** Sous ce nombre de salles, le filtre de MES SALLES ne paraît pas : on
 *  embrasse la liste d'un regard, un champ de plus ne ferait qu'encombrer
 *  (le concepteur, lui, a plus de quatre-vingts tableaux). */
export const FILTRE_SALLES_DES = 8
