// LE DÉTAIL DES PARAMÈTRES (03/12) : la liste ne montre que le nom et les
// choix de chaque réglage ; son explication s'affiche dans la colonne de
// droite quand on le vise. « Viser », c'est le survol à la souris, le focus
// au clavier, et le liseré de la manette (l'événement « pad-vise » que la
// navigation des menus envoie à l'élément visé, main.ts) — sans ce dernier,
// le Steam Deck n'aurait jamais vu changer la colonne.

/** Le réglage (ligne de la liste) qui contient l'élément, s'il y en a un. */
function reglageDe(el: EventTarget | null): HTMLElement | null {
  return el instanceof Element ? el.closest<HTMLElement>('.params-reglage') : null
}

/** Le texte d'aide d'un réglage : ses paragraphes d'explication, sans les
 *  états vivants (moteur, rapport), qui portent un id et restent dans la liste. */
export function aidesDe(reglage: ParentNode): Element[] {
  return [...reglage.querySelectorAll(':scope > .params-desc:not([id])')]
}

export interface DetailParams {
  /** vise le premier réglage visible — à l'ouverture de l'écran */
  reinit(): void
}

export function brancheDetailParams(corps: HTMLElement, detail: HTMLElement): DetailParams {
  const nomEl = detail.querySelector<HTMLElement>('.params-detail-nom')!
  const texteEl = detail.querySelector<HTMLElement>('.params-detail-texte')!
  let courant: HTMLElement | null = null

  const montre = (reglage: HTMLElement | null): void => {
    if (!reglage || reglage === courant) return
    courant?.classList.remove('vise')
    courant = reglage
    reglage.classList.add('vise')
    nomEl.textContent = reglage.querySelector('.params-nom')?.textContent?.trim() ?? ''
    // une COPIE des paragraphes : la source reste dans la liste (masquée),
    // seule à faire foi — un texte réécrit n'a qu'un endroit à changer
    texteEl.replaceChildren(
      ...aidesDe(reglage).map((d) => {
        const p = document.createElement('p')
        p.style.margin = '0 0 10px'
        p.append(...[...d.childNodes].map((n) => n.cloneNode(true)))
        return p
      }),
    )
    detail.scrollTop = 0
  }

  const surVise = (e: Event): void => montre(reglageDe(e.target))
  corps.addEventListener('pointerover', surVise)
  corps.addEventListener('focusin', surVise)
  corps.addEventListener('pad-vise', surVise)

  return {
    reinit() {
      courant?.classList.remove('vise')
      courant = null
      const premier = [...corps.querySelectorAll<HTMLElement>('.params-reglage')].find(
        (r) => !r.hidden,
      )
      montre(premier ?? null)
    },
  }
}
