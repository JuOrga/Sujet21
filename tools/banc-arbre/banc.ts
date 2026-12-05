// BANC DE L'ARBRE DES MÉMOIRES — l'écran (src/arbre/ecran.ts) seul, sans le
// moteur, sur de faux registres.
//
// Le jeu sans tête met plusieurs minutes à se monter dans l'environnement
// d'analyse : on ne règle pas un écran là-dessus. Ce banc tient le rôle de
// main.ts — il donne à l'arbre un instantané des registres, encaisse les
// achats — et laisse jouer l'écran tel quel, souris, clavier et manette.
//
// Servi par le serveur de développement : /tools/banc-arbre/index.html
//   ?etat=neuf|debut|milieu|loin|plein   où en est le joueur (défaut : milieu)
//   ?mem=240                             le solde de mémoire
//   ?vise=patins                         le nœud visé à l'ouverture
//   ?manette                             la légende parle les boutons de la manette
//   ?tout                                lève le drapeau « à venir » : l'arbre entier se tisse
//   ?moins                               « moins d'animations »
//   ?ui=1.15                             l'échelle des textes (PARAMÈTRES › TAILLE DES TEXTES)
//
// CE QUE LE BANC NE VOIT PAS : le câblage de main.ts (les vrais registres,
// la pile des menus, le son) et la fluidité réelle sur un Steam Deck.

import '@fontsource/michroma'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/600.css'
import { Manette } from '../../src/game/manette'
import { EcranArbre } from '../../src/arbre/ecran'
import { rangsDe, statut, type EtatArbre } from '../../src/arbre/modele'
import { NOEUDS_ARBRE } from '../../src/arbre/noeuds'

const q = new URLSearchParams(location.search)

// Treize gestes restent à construire : la table les marque « à venir », et l'écran
// les montre sous cadenas. ?tout lève le drapeau, pour voir l'arbre ENTIER vivant —
// ce qu'il sera le jour où tout sera jouable.
const NOEUDS = q.has('tout') ? NOEUDS_ARBRE.map((n) => ({ ...n, aVenir: false })) : NOEUDS_ARBRE
const jouables = NOEUDS.filter((n) => !n.mystere && !n.aVenir)

const ETATS: Record<string, { memoire: number; rangs: Record<string, number> }> = {
  // un premier échec : on sort de cuve, quelques dizaines de mémoire en poche
  neuf: { memoire: 80, rangs: { liquide: 1 } },
  // la glace vient d'être bue au nœud des coursives
  debut: { memoire: 95, rangs: { liquide: 1, regroupement: 1, solidification: 1, 'second-echantillon': 1 } },
  // quelques runs bouclées : deux branches entamées, la vapeur encore gelée
  milieu: {
    memoire: 160,
    rangs: {
      liquide: 1, regroupement: 2, rappel: 1,
      solidification: 1, eclat: 1,
      'second-echantillon': 1, prevision: 1, 'flair-de-cachette': 1,
    },
  },
  // tout est ouvert, les maîtres approchent
  loin: {
    memoire: 240,
    rangs: {
      liquide: 1, regroupement: 2, rappel: 1,
      solidification: 1, eclat: 1,
      'second-echantillon': 1, prevision: 1, 'tri-du-tirage': 1, 'flair-de-cachette': 1, fantome: 1, 'soupape-de-secours': 1,
      vaporisation: 1,
    },
  },
  // tout ce qui peut se tisser l'est
  plein: { memoire: 35, rangs: Object.fromEntries(jouables.map((n) => [n.id, rangsDe(n)])) },
}

const depart = ETATS[q.get('etat') ?? 'milieu'] ?? ETATS.milieu
const registres = { memoire: Number(q.get('mem') ?? depart.memoire), rangs: { ...depart.rangs } }
if (q.has('ui')) document.documentElement.style.setProperty('--ui', q.get('ui'))

const host = document.getElementById('arbre')!
if (q.has('moins')) host.classList.add('ab-calme')
const manette = new Manette()
const journal: string[] = []

const ecran = new EcranArbre(host, NOEUDS, {
  etat: (): EtatArbre => ({ memoire: registres.memoire, rangs: { ...registres.rangs } }),
  tisse: (n) => {
    const s = statut(n, registres, NOEUDS)
    if (s.suite !== 'pret' || s.prix === null) return false
    registres.memoire -= s.prix
    registres.rangs[n.id] = s.tenus + 1
    return true
  },
  fermer: () => {
    ecran.close()
    window.setTimeout(() => ecran.open(), 500) // le banc n'a rien d'autre à montrer
  },
  manette: () => q.has('manette') || manette.active,
  son: (quoi) => journal.push(quoi),
})

ecran.open()
if (q.get('vise')) ecran.viseSur(q.get('vise')!, null)

const boucle = (): void => {
  const now = performance.now() / 1000
  manette.poll(now)
  ecran.manette(manette, now)
  requestAnimationFrame(boucle)
}
requestAnimationFrame(boucle)

// pour les prises de vue : poser un état, viser, tisser sans tenir
;(window as unknown as { __arbre: unknown }).__arbre = {
  ecran,
  registres,
  journal,
  pose(nom: string, memoire?: number): void {
    const e = ETATS[nom]
    if (!e) return
    registres.rangs = { ...e.rangs }
    registres.memoire = memoire ?? e.memoire
    ecran.render()
  },
  tisse(id: string): void {
    const n = NOEUDS.find((x) => x.id === id)
    if (n) ecran.tisse(n)
  },
}
