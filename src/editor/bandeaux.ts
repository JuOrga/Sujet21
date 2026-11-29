// LES BANDEAUX REPLIABLES des deux éditeurs (tableaux et carte).
//
// Sur le Steam Deck (1280 × 800) comme sur l'iPad, les deux colonnes
// latérales prennent chacune jusqu'au tiers de l'écran : la scène n'a plus
// que ce qui reste entre elles. Le concepteur, le 29/11 : « sur Steam Deck
// et iPad il faut pouvoir replier les bandeaux verticaux de gauche et
// droite ». Une poignée à chaque bord de la scène replie ou déplie sa
// colonne — au doigt, au pavé, à la souris, et à la manette (LB, RB).
//
// Le pliage lui-même est en CSS : l'hôte porte « bd-replie-g » ou
// « bd-replie-d » et sa grille ramène la colonne à zéro. La colonne reste
// dans la page (rien n'est retiré : les éditeurs lisent leurs champs sans
// garde), elle est seulement cachée.

export type Cote = 'g' | 'd'

export interface EtatBandeaux {
  /** la colonne de gauche est repliée */
  g: boolean
  /** la colonne de droite est repliée */
  d: boolean
}

/** Rien de replié : c'est l'état d'un premier lancement. Les colonnes
 *  portent les outils, on ne les cache pas à qui ne sait pas encore
 *  qu'elles existent. */
export const ETAT_DEPLIE: EtatBandeaux = { g: false, d: false }

/** L'état retenu, relu depuis le stockage. Une valeur abîmée ou absente
 *  rend l'état déplié : jamais un éditeur ouvert sans ses outils sur la
 *  foi d'un stockage illisible. */
export function lisEtatBandeaux(brut: string | null): EtatBandeaux {
  if (!brut) return { ...ETAT_DEPLIE }
  try {
    const m = JSON.parse(brut) as unknown
    if (typeof m !== 'object' || m === null) return { ...ETAT_DEPLIE }
    const o = m as Record<string, unknown>
    return { g: o.g === true, d: o.d === true }
  } catch {
    return { ...ETAT_DEPLIE }
  }
}

/** La flèche d'une poignée : elle montre où ira la colonne si on appuie.
 *  À gauche, déplié « ‹ » (elle rentre vers le bord), replié « › » ; à
 *  droite, l'inverse. */
export function flechePoignee(cote: Cote, replie: boolean): string {
  if (cote === 'g') return replie ? '›' : '‹'
  return replie ? '‹' : '›'
}

const NOMS: Record<Cote, string> = { g: 'la colonne de gauche', d: 'la colonne de droite' }

export interface Bandeaux {
  bascule(cote: Cote): void
  etat(): EtatBandeaux
}

/** Pose les deux poignées dans la scène et branche le pliage sur l'hôte.
 *  `apres` est rappelée après chaque bascule, une fois la grille refaite :
 *  le canevas de l'éditeur de tableaux se redessine à sa nouvelle taille
 *  (il ne le fait sinon qu'au redimensionnement de la fenêtre). */
export function installeBandeaux(
  hote: HTMLElement,
  scene: HTMLElement,
  cle: string,
  apres: () => void = () => {},
): Bandeaux {
  let etat: EtatBandeaux
  try {
    etat = lisEtatBandeaux(localStorage.getItem(cle))
  } catch {
    etat = { ...ETAT_DEPLIE }
  }
  const poignees = {} as Record<Cote, HTMLButtonElement>
  const applique = (): void => {
    for (const cote of ['g', 'd'] as const) {
      hote.classList.toggle(`bd-replie-${cote}`, etat[cote])
      const b = poignees[cote]
      b.textContent = flechePoignee(cote, etat[cote])
      const action = etat[cote] ? 'Déplier' : 'Replier'
      const touche = cote === 'g' ? 'LB' : 'RB'
      b.title = `${action} ${NOMS[cote]} (${touche} à la manette)`
      b.setAttribute('aria-label', `${action} ${NOMS[cote]}`)
      b.setAttribute('aria-expanded', String(!etat[cote]))
    }
  }
  for (const cote of ['g', 'd'] as const) {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = `bd-poignee bd-poignee--${cote}`
    b.addEventListener('click', () => bascule(cote))
    scene.appendChild(b)
    poignees[cote] = b
  }
  const bascule = (cote: Cote): void => {
    etat = { ...etat, [cote]: !etat[cote] }
    applique()
    try {
      localStorage.setItem(cle, JSON.stringify(etat))
    } catch {
      /* stockage refusé : le pliage vaut pour la séance */
    }
    // la grille se refait au prochain calcul de style : on attend l'image
    // suivante pour que la scène ait déjà sa nouvelle largeur
    requestAnimationFrame(apres)
  }
  applique()
  return { bascule, etat: () => ({ ...etat }) }
}
