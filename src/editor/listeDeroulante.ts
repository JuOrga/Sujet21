// LES LISTES DÉROULANTES DES ÉDITEURS, dessinées dans la page.
//
// Sur le Steam Deck, la liste NATIVE d'un <select> est une fenêtre à part
// que le navigateur ouvre hors de la page : en mode Jeu (gamescope), elle
// s'affiche décalée, derrière la page, ou pas du tout — le concepteur,
// le 29/11/2026 : « le dézoom, les listes déroulantes… ». Même quand elle
// s'affiche (mode Bureau), ses lignes font 18 px de haut : trop fines pour
// le doigt sur l'écran tactile, trop fines pour le pavé tactile.
//
// Le <select> RESTE en place — même id, même valeur, mêmes écouteurs : tout
// le code des éditeurs le lit et l'écrit comme avant. Il est seulement
// masqué, et un bouton frère, posé juste après lui, ouvre une liste dessinée
// dans la page, à lignes hautes. Choisir écrit la valeur dans le <select>
// et émet « input » puis « change », comme un choix natif.
//
// Les éditeurs remplissent leurs listes APRÈS coup (biomes, presets,
// musiques…) et l'éditeur de carte rebâtit ses formulaires à chaque geste :
// un observateur habille chaque nouveau <select> et suit leurs options.

/** Une ligne de la liste, telle qu'on la dessine. */
export interface LigneListe {
  /** 'groupe' : l'intitulé d'un <optgroup>, qu'on ne choisit pas. */
  genre: 'option' | 'groupe'
  texte: string
  valeur: string
  /** l'index de l'option dans le <select> (−1 pour un groupe) */
  index: number
  choisie: boolean
  inactive: boolean
}

/** Ce qu'on lit d'une option — l'interface minimale, pour les tests. */
interface OptionLue {
  text: string
  value: string
  disabled: boolean
  parentElement: { tagName: string; label?: string; disabled?: boolean } | null
}

/** Les lignes à dessiner : les options dans l'ordre, chaque <optgroup>
 *  annoncé par un intitulé à sa première option. */
export function lignesDe(options: ArrayLike<OptionLue>, indexChoisi: number): LigneListe[] {
  const lignes: LigneListe[] = []
  let groupe: OptionLue['parentElement'] = null
  for (let i = 0; i < options.length; i++) {
    const o = options[i]
    const parent = o.parentElement
    const dansGroupe = parent !== null && parent.tagName === 'OPTGROUP'
    if (dansGroupe && parent !== groupe) {
      lignes.push({
        genre: 'groupe',
        texte: parent.label ?? '',
        valeur: '',
        index: -1,
        choisie: false,
        inactive: true,
      })
    }
    groupe = dansGroupe ? parent : null
    lignes.push({
      genre: 'option',
      texte: o.text.trim() || o.value || '—',
      valeur: o.value,
      index: i,
      choisie: i === indexChoisi,
      inactive: o.disabled || (dansGroupe && parent.disabled === true),
    })
  }
  return lignes
}

/** Où poser la liste : SOUS le bouton s'il y a la place, AU-DESSUS sinon
 *  (un champ au bas du panneau, sur un écran de 800 px), et toujours dans
 *  l'écran — une liste qui sort de l'écran est une liste qu'on ne finit pas.
 *  Rend la position (coin haut-gauche, en pixels de la fenêtre), la largeur
 *  et la hauteur maximale. */
export function placeListe(
  bouton: { left: number; top: number; bottom: number; width: number },
  hauteurVoulue: number,
  ecran: { largeur: number; hauteur: number },
  marge = 8,
): { x: number; y: number; largeur: number; hauteurMax: number } {
  const largeur = Math.min(Math.max(bouton.width, 220), ecran.largeur - 2 * marge)
  const x = Math.max(marge, Math.min(bouton.left, ecran.largeur - marge - largeur))
  const dessous = ecran.hauteur - bouton.bottom - marge
  const dessus = bouton.top - marge
  // dessous d'abord ; au-dessus seulement si la liste n'y tient pas ET que
  // le dessus offre plus de place
  if (hauteurVoulue <= dessous || dessous >= dessus) {
    const h = Math.max(0, Math.min(hauteurVoulue, dessous))
    return { x, y: bouton.bottom + 2, largeur, hauteurMax: h }
  }
  const h = Math.min(hauteurVoulue, dessus)
  return { x, y: bouton.top - 2 - h, largeur, hauteurMax: h }
}

const HABILLE = 'ldHabille'
// la hauteur d'une ligne de la liste (voir .ld-ligne dans index.html) : sert
// à prévoir la hauteur avant de mesurer
const HAUTEUR_LIGNE = 40

let ouverte: { select: HTMLSelectElement; bouton: HTMLButtonElement; liste: HTMLElement } | null =
  null

function ferme(rendFocus = false): void {
  if (!ouverte) return
  const { bouton, liste } = ouverte
  liste.remove()
  bouton.setAttribute('aria-expanded', 'false')
  ouverte = null
  if (rendFocus) bouton.focus({ preventScroll: true })
}

function choisit(select: HTMLSelectElement, index: number): void {
  const avant = select.selectedIndex
  select.selectedIndex = index
  if (select.selectedIndex !== avant) {
    select.dispatchEvent(new Event('input', { bubbles: true }))
    select.dispatchEvent(new Event('change', { bubbles: true }))
  }
}

function ouvre(select: HTMLSelectElement, bouton: HTMLButtonElement): void {
  ferme()
  const liste = document.createElement('div')
  liste.className = 'ld-liste'
  liste.setAttribute('role', 'listbox')
  let choisie: HTMLButtonElement | null = null
  for (const l of lignesDe(select.options, select.selectedIndex)) {
    if (l.genre === 'groupe') {
      const t = document.createElement('div')
      t.className = 'ld-groupe'
      t.textContent = l.texte
      liste.appendChild(t)
      continue
    }
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'ld-ligne'
    b.setAttribute('role', 'option')
    b.setAttribute('aria-selected', String(l.choisie))
    b.textContent = l.texte
    b.disabled = l.inactive
    b.addEventListener('click', () => {
      choisit(select, l.index)
      ferme(true)
    })
    if (l.choisie) choisie = b
    liste.appendChild(b)
  }
  liste.addEventListener('keydown', (e) => {
    const lignes = Array.from(liste.querySelectorAll<HTMLButtonElement>('.ld-ligne:not(:disabled)'))
    const i = lignes.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const j = Math.max(0, Math.min(lignes.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))
      lignes[j]?.focus()
    } else if (e.key === 'Escape') {
      // l'Échap de l'éditeur (désélectionner, fermer) n'est pas pour lui
      e.preventDefault()
      e.stopPropagation()
      ferme(true)
    } else if (e.key === 'Tab') {
      ferme()
    }
  })
  document.body.appendChild(liste)
  const r = bouton.getBoundingClientRect()
  const voulue = Math.min(liste.scrollHeight || select.options.length * HAUTEUR_LIGNE, 480)
  const p = placeListe(r, voulue, { largeur: window.innerWidth, hauteur: window.innerHeight })
  liste.style.left = `${p.x}px`
  liste.style.top = `${p.y}px`
  liste.style.minWidth = `${p.largeur}px`
  liste.style.maxWidth = `${Math.max(p.largeur, Math.min(420, window.innerWidth - p.x - 8))}px`
  liste.style.maxHeight = `${p.hauteurMax}px`
  bouton.setAttribute('aria-expanded', 'true')
  ouverte = { select, bouton, liste }
  if (choisie) {
    choisie.scrollIntoView({ block: 'center' })
    choisie.focus({ preventScroll: true })
  }
}

function habille(select: HTMLSelectElement): void {
  if (select.dataset[HABILLE] || select.multiple || select.size > 1) return
  select.dataset[HABILLE] = '1'
  const bouton = document.createElement('button')
  bouton.type = 'button'
  bouton.className = 'ld-bouton'
  bouton.setAttribute('aria-haspopup', 'listbox')
  bouton.setAttribute('aria-expanded', 'false')
  // la mise en page du select (largeur, flex) passe à son bouton
  bouton.style.cssText = select.style.cssText
  const texte = document.createElement('span')
  bouton.appendChild(texte)
  select.insertAdjacentElement('afterend', bouton)
  select.classList.add('ld-natif')
  select.tabIndex = -1

  const maj = (): void => {
    const o = select.options[select.selectedIndex]
    texte.textContent = o ? o.text.trim() || o.value : '—'
    bouton.disabled = select.disabled
    bouton.title = select.title || texte.textContent || ''
  }
  // le code des éditeurs écrit « select.value = … » sans émettre
  // d'événement : on écoute l'écriture elle-même, sur CE select seulement
  for (const nom of ['value', 'selectedIndex'] as const) {
    const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, nom)
    if (!d?.get || !d.set) continue
    Object.defineProperty(select, nom, {
      configurable: true,
      get() {
        return d.get!.call(this)
      },
      set(v: unknown) {
        d.set!.call(this, v)
        maj()
      },
    })
  }
  select.addEventListener('change', maj)
  select.addEventListener('input', maj)
  new MutationObserver(maj).observe(select, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['disabled', 'selected', 'label', 'title'],
  })
  bouton.addEventListener('click', () => {
    if (ouverte?.select === select) ferme()
    else ouvre(select, bouton)
  })
  bouton.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      ouvre(select, bouton)
    }
  })
  maj()
}

let ecoutesGlobales = false

/** Habille tous les <select> de la racine, et ceux qui y naîtront. */
export function habilleListes(racine: HTMLElement): void {
  for (const s of Array.from(racine.querySelectorAll('select'))) habille(s)
  new MutationObserver((mutations) => {
    for (const m of mutations)
      for (const n of Array.from(m.addedNodes)) {
        if (n instanceof HTMLSelectElement) habille(n)
        else if (n instanceof HTMLElement)
          for (const s of Array.from(n.querySelectorAll('select'))) habille(s)
      }
    // un select ouvert qu'on vient de retirer (formulaire rebâti) : sa
    // liste ne doit pas rester en l'air
    if (ouverte && !document.contains(ouverte.select)) ferme()
  }).observe(racine, { childList: true, subtree: true })

  if (ecoutesGlobales) return
  ecoutesGlobales = true
  // un appui hors de la liste la referme (le bouton gère son propre clic)
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!ouverte) return
      const t = e.target as Node
      if (ouverte.liste.contains(t) || ouverte.bouton.contains(t)) return
      ferme()
    },
    true,
  )
  // le panneau défile ou la fenêtre change : la liste se détacherait de
  // son champ — on la referme plutôt que de la laisser flotter
  document.addEventListener(
    'scroll',
    (e) => {
      if (ouverte && !ouverte.liste.contains(e.target as Node)) ferme()
    },
    true,
  )
  window.addEventListener('resize', () => ferme())
}
