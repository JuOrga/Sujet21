// L'ÉCRAN DES FINS : le carton d'une fin, puis — à la troisième d'un même
// côté — les crédits. Il n'en existait aucun : la seule fin du jeu était
// une cinématique jouée dans le hub.
//
// Un voile plein écran, posé par-dessus la salle du choix, qui se ferme au
// clic, à Entrée, à Espace ou au bouton A. Il ne répond qu'après un court
// délai : le geste qui a fait le choix (un clic d'éjection, un bouton
// tenu) ne doit pas fermer dans la même seconde le texte qu'il ouvre.
//
// Le dessin est PROVISOIRE (le concepteur fera les images) : de la typo
// sur fond sombre, dans les couleurs du jeu.

import type { TexteFin } from './textesFins'

const DELAI_REPONSE_MS = 900

const STYLE = `
.fin-voile{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;
  background:rgba(2,6,12,.92);color:#d9ecf5;font-family:inherit;text-align:center;padding:24px;
  opacity:0;transition:opacity .8s ease}
.fin-voile.fin-on{opacity:1}
.fin-boite{max-width:640px}
.fin-sur{letter-spacing:.3em;font-size:12px;color:#63b7e6;margin-bottom:14px}
.fin-titre{font-size:30px;letter-spacing:.12em;margin:0 0 22px}
.fin-texte{font-size:17px;line-height:1.6;color:#b9d3df}
.fin-suite{margin-top:34px;font-size:12px;letter-spacing:.25em;color:#7f9aa8;opacity:0;transition:opacity .4s}
.fin-voile.fin-pret .fin-suite{opacity:1}
.fin-credits{overflow:hidden;height:100%;width:100%;position:relative}
.fin-defile{position:absolute;left:0;right:0;top:100%;animation:fin-monte 26s linear forwards}
.fin-defile p{margin:0 0 10px;font-size:17px;color:#b9d3df}
.fin-defile p.fin-intitule{margin-top:26px;font-size:13px;letter-spacing:.3em;color:#63b7e6}
.fin-defile p.fin-grand{font-size:34px;letter-spacing:.2em;color:#d9ecf5}
@keyframes fin-monte{to{transform:translateY(calc(-100% - 60vh))}}
`

function poseStyle(): void {
  if (document.getElementById('fin-style')) return
  const s = document.createElement('style')
  s.id = 'fin-style'
  s.textContent = STYLE
  document.head.appendChild(s)
}

/** Un voile ouvert ; `ferme()` le retire et tient la promesse. */
export class VoileFin {
  private el: HTMLDivElement | null = null
  private ouvertA = 0
  private resout: (() => void) | null = null
  private clavier = (e: KeyboardEvent): void => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      this.tente()
    }
  }

  ouvert(): boolean {
    return this.el !== null
  }

  /** La réponse est-elle permise (le délai d'ouverture passé) ? */
  pret(maintenant = performance.now()): boolean {
    return this.el !== null && maintenant - this.ouvertA >= DELAI_REPONSE_MS
  }

  /** Ferme si le délai est passé (le clic, la touche, le bouton A). */
  tente(): void {
    if (this.pret()) this.ferme()
  }

  ferme(): void {
    if (!this.el) return
    this.el.remove()
    this.el = null
    window.removeEventListener('keydown', this.clavier, true)
    const r = this.resout
    this.resout = null
    r?.()
  }

  /** LE CARTON d'une fin : le lieu, le titre, le texte. */
  carton(t: TexteFin): Promise<void> {
    const boite = document.createElement('div')
    boite.className = 'fin-boite'
    const sur = document.createElement('div')
    sur.className = 'fin-sur'
    sur.textContent = t.sur
    const titre = document.createElement('h2')
    titre.className = 'fin-titre'
    titre.textContent = t.titre
    const texte = document.createElement('p')
    texte.className = 'fin-texte'
    texte.textContent = t.texte
    const suite = document.createElement('div')
    suite.className = 'fin-suite'
    suite.textContent = 'CONTINUER ▸'
    boite.append(sur, titre, texte, suite)
    return this.ouvre(boite)
  }

  /** LES CRÉDITS : un défilé, qu'on peut passer. */
  credits(lignes: readonly string[]): Promise<void> {
    const cadre = document.createElement('div')
    cadre.className = 'fin-credits'
    const defile = document.createElement('div')
    defile.className = 'fin-defile'
    lignes.forEach((l, i) => {
      const p = document.createElement('p')
      p.textContent = l || ' '
      if (i === 0) p.className = 'fin-grand'
      else if (l && l === l.toUpperCase() && /[A-Z]/.test(l)) p.className = 'fin-intitule'
      defile.appendChild(p)
    })
    cadre.appendChild(defile)
    // le défilé fini, les crédits se ferment d'eux-mêmes
    defile.addEventListener('animationend', () => this.ferme())
    return this.ouvre(cadre)
  }

  private ouvre(contenu: HTMLElement): Promise<void> {
    this.ferme() // un seul voile à la fois
    poseStyle()
    const el = document.createElement('div')
    el.className = 'fin-voile'
    el.appendChild(contenu)
    el.addEventListener('click', () => this.tente())
    document.body.appendChild(el)
    this.el = el
    this.ouvertA = performance.now()
    window.addEventListener('keydown', this.clavier, true)
    requestAnimationFrame(() => el.classList.add('fin-on'))
    setTimeout(() => {
      if (this.el === el) el.classList.add('fin-pret')
    }, DELAI_REPONSE_MS)
    return new Promise((r) => {
      this.resout = r
    })
  }
}
