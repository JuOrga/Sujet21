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
//   ?fins                                une fin de chaque côté : les sommets se dévoilent
//   ?look=goutte                         le look (src/arbre/looks.ts)
//   ?vise=grappin                        le nœud visé à l'ouverture
//   ?manette                             l'écran parle les boutons de la manette
//   ?moins                               « moins d'animations »
//   ?concepteur                          les outils du concepteur
//   ?ui=1.15                             l'échelle des textes (PARAMÈTRES › TAILLE DES TEXTES)
//
// CE QUE LE BANC NE VOIT PAS : le câblage de main.ts (les vrais registres,
// la pile des menus, le son) et la fluidité réelle sur un Steam Deck.

import '@fontsource/michroma'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/600.css'
import { Manette } from '../../src/game/manette'
import { cleGeste, equipe, type Equipement } from '../../src/game/gestes'
import { EcranArbre } from '../../src/arbre/ecran'
import { etatEnJeu, noeudsEnJeu, prendEnJeu, tisseEnJeu, type RegistresArbre } from '../../src/arbre/pont'

const q = new URLSearchParams(location.search)
const NOEUDS = noeudsEnJeu()

// ce que le joueur sait : les transformations d'un côté, les gestes de l'autre
const ETATS: Record<string, { memoire: number; eveil: string[]; gestes: string[] }> = {
  neuf: { memoire: 45, eveil: [], gestes: [] },
  debut: { memoire: 70, eveil: ['solidification'], gestes: ['dash'] },
  milieu: {
    memoire: 65,
    eveil: ['solidification', 'vaporisation'],
    gestes: ['dash', 'fissure', 'fissure2', 'souffle'],
  },
  loin: {
    memoire: 160,
    eveil: ['solidification', 'vaporisation', 'sublimation'],
    gestes: [
      'ancrage',
      'dash',
      'boulet',
      'filament',
      'grappin',
      'part',
      'reveil',
      'fissure',
      'crampon',
      'detente',
      'virage',
      'souffle',
      'courant',
      'coque',
    ],
  },
  plein: {
    memoire: 35,
    eveil: ['solidification', 'vaporisation', 'sublimation', 'condensation'],
    gestes: NOEUDS.filter((n) => n.source.sorte === 'geste').map((n) => n.id),
  },
}

const depart = ETATS[q.get('etat') ?? 'milieu'] ?? ETATS.milieu
let memoire = Number(q.get('mem') ?? depart.memoire)
let eveil = [...depart.eveil]
let ameliorations = depart.gestes.map(cleGeste)
let mains: Equipement = {}
const paye = (prix: number): boolean => (memoire >= prix ? ((memoire -= prix), true) : false)
const registres: RegistresArbre = {
  memoire: () => memoire,
  eveilAcquis: () => eveil,
  verrousCycle: () => [],
  orbes: () => [],
  ameliorations: () => ameliorations,
  equipement: () => mains,
  fins: () => (q.has('fins') ? { devoir: 1, liberte: 1 } : { devoir: 0, liberte: 0 }),
  acheteOrbe: (_id, prix) => paye(prix),
  tisseAvecOrbe: (id) => ((eveil = [...eveil, id]), true),
  acheteAmelioration: (id, prix) => paye(prix) && ((ameliorations = [...ameliorations, id]), true),
  equipeGeste: (id) => ((mains = equipe(mains, id)), true),
}
if (q.has('ui')) document.documentElement.style.setProperty('--ui', q.get('ui'))
if (q.has('concepteur')) document.body.classList.add('concepteur')

const host = document.getElementById('arbre')!
if (q.has('moins')) host.classList.add('ab-calme')
const manette = new Manette()
const journal: string[] = []

const ecran: EcranArbre = new EcranArbre(host, NOEUDS, {
  etat: () => etatEnJeu(registres, NOEUDS),
  tisse: (n) => tisseEnJeu(registres, NOEUDS, n.id),
  prend: (n) => prendEnJeu(registres, n),
  fermer: () => {
    ecran.close()
    window.setTimeout(() => ecran.open(), 500) // le banc n'a rien d'autre à montrer
  },
  manette: () => q.has('manette') || manette.active,
  son: (quoi) => journal.push(quoi),
  ...(q.has('concepteur') ? { detisse: () => undefined } : {}),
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

// pour les prises de vue et les essais
;(window as unknown as { __arbre: unknown }).__arbre = {
  ecran,
  registres,
  journal,
  noeuds: NOEUDS,
}
