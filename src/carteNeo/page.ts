// LA NOUVELLE CARTE, EN ESSAI — ouverte par ?carte-neo, à côté du jeu.
//
// Le concepteur veut une refonte complète « mais pas encore remplacement » :
// cette page ne remplace rien. L'amorce (amorce.ts) la charge À LA PLACE du
// jeu quand l'adresse porte ?carte-neo : le moteur ne se monte pas, la page
// est là en une seconde, et la carte du jeu reste celle qu'elle était.
//
// Ce qu'on y essaie : une run entière sur le plan, du hub à l'observatoire.
// On vise un biome (souris, doigt, flèches), sa fiche dit sa rangée, ses
// DEUX MÉCANIQUES et ce qu'il en coûte d'y entrer ; on y va (clic, Entrée),
// le volume file dans la coursive. Un pupitre d'essai règle ce qu'une vraie
// partie fournirait : les orbes acquis, les fins jouées (départs plus loin),
// le dépôt de condensat, la graine des paires.

import { CARTE_LIVREE, accessibles, cheminLePlusCourt, moduleParId } from '../game/carteStation'
import {
  ETAT_DE_RANGEE,
  mecanique,
  mecaniquesDe,
  orbeManquant,
  placeDe,
  tirePlan,
  type PlanMecaniques,
} from '../game/carteNeoRegles'
import { iconeOutil } from '../editor/iconesAtelier'
import {
  Ciel,
  arc,
  cadre,
  courbe,
  ease,
  peintParticules,
  peintStation,
  peintVolume,
  point,
  rayon,
  teinteDe,
  TEINTES,
  type Camera,
  type Etat,
  type Particule,
  type Vue,
} from './scene'
import { STYLE } from './style'
import { cielDeLEtape } from '../render/cielEtapes'
import { compteursFins, lisEtapeApercu, type CoteFinal, type EtapeMonde } from '../game/etapeMonde'
import { chargeVaisseau } from './vaisseau'
import { Descente } from './descente'
import { chargeModules, prechauffeModules } from './modules'
import { avanceBiomes, chargeBiomes } from './biomes'

const carte = CARTE_LIVREE
const params = new URLSearchParams(location.search)

// ---- L'état d'une run d'essai ----------------------------------------------

interface Run {
  courant: string
  visites: string[]
  parcourues: Set<number>
  orbes: Set<string>
  fins: number
  depot: { cl: number } | null
  graine: string
  plan: PlanMecaniques
}

function nouvelleRun(prec?: Run): Run {
  const graine = prec?.graine ?? params.get('graine') ?? String(Math.floor(Math.random() * 1e6))
  return {
    courant: carte.regles.depart,
    visites: [],
    parcourues: new Set(),
    orbes: prec?.orbes ?? new Set(params.has('orbes') ? ['solidification', 'vaporisation'] : []),
    // sans réglage, les vraies fins de la sauvegarde : le ciel est le sien
    fins: prec?.fins ?? (params.has('fins') ? Number(params.get('fins')) : Math.max(compteursFins().devoir, compteursFins().liberte)),
    depot: prec ? prec.depot : params.has('depot') ? { cl: 260 } : null,
    graine,
    plan: tirePlan(graine),
  }
}

let run = nouvelleRun()

/** Les modules qu'on peut choisir d'ici : le bout des coursives qui partent
 *  du module courant, et — au hub, avant de partir — les nœuds que les fins
 *  ouvrent comme départ plus loin. */
function choix(): { id: string; lien: number | null; orbe: string | null }[] {
  const l: { id: string; lien: number | null; orbe: string | null }[] = []
  carte.liens.forEach((c, k) => {
    if (c.de === run.courant) l.push({ id: c.vers, lien: k, orbe: orbeManquant(c.vers, run.orbes) })
  })
  if (run.courant === carte.regles.depart && run.visites.length === 0)
    for (const m of carte.modules) if (m.depart && run.fins >= m.depart.fins) l.push({ id: m.id, lien: null, orbe: null })
  return l
}

function departsOfferts(): Set<string> {
  return new Set(choix().filter((c) => c.lien === null).map((c) => c.id))
}

function etats(): Map<string, Etat> {
  const e = new Map<string, Etat>()
  const ch = choix()
  const joignables = accessibles(carte, run.courant)
  for (const c of ch) if (c.lien === null) for (const id of accessibles(carte, c.id)) joignables.add(id)
  for (const m of carte.modules) {
    const c = ch.find((x) => x.id === m.id)
    e.set(
      m.id,
      m.id === run.courant
        ? 'courant'
        : run.visites.includes(m.id)
          ? 'visite'
          : c
            ? c.orbe
              ? 'verrou'
              : 'choix'
            : joignables.has(m.id)
              ? 'futur'
              : 'hors',
    )
  }
  return e
}

// ---- La page ----------------------------------------------------------------

const racine = document.createElement('div')
racine.id = 'carte-neo'
racine.innerHTML = `
  <style>${STYLE}</style>
  <canvas id="cn-toile"></canvas>
  <header class="cn-tete">
    <div class="cn-titre">
      <span class="cn-sur" id="cn-sur">PLAN DE LA STATION</span>
      <h1 id="cn-lieu">HUB</h1>
      <span class="cn-sous" id="cn-sous"></span>
    </div>
    <div class="cn-orbes" id="cn-orbes"></div>
  </header>
  <aside class="cn-fiche" id="cn-fiche" hidden></aside>
  <footer class="cn-pied" id="cn-pied"></footer>
  <div class="cn-actions" id="cn-actions"></div>
  <div class="cn-voile" id="cn-fin" hidden></div>
  <details class="cn-essai" id="cn-essai">
    <summary>ESSAI</summary>
    <div class="cn-essai-corps" id="cn-essai-corps"></div>
  </details>
`
document.body.appendChild(racine)
document.title = 'Sujet 21 — nouvelle carte (essai)'

const toile = racine.querySelector<HTMLCanvasElement>('#cn-toile')!
const g = toile.getContext('2d')!
const fiche = racine.querySelector<HTMLElement>('#cn-fiche')!
const ciel = new Ciel()
/** L'étape du ciel : `?etape=1…4l` comme au hub, sinon les fins de l'essai
 *  (0 fin : étape 1 … 3 fins : l'endgame, côté devoir). */
let apercuEtape = lisEtapeApercu(location.search)
/** à 3 fins, de quel côté : le ciel d'endgame n'est pas le même */
let coteEssai: CoteFinal = apercuEtape?.cote ?? 'devoir'
function majCiel(): void {
  const e = apercuEtape ?? { etape: Math.min(4, run.fins + 1) as EtapeMonde, cote: run.fins >= 3 ? coteEssai : null }
  ciel.regle(cielDeLEtape(e.etape, e.cote))
}
chargeVaisseau()
chargeModules()
chargeBiomes()

let W = 0, H = 0, dpr = 1
/** le plafond de densité, abaissé d'office si la machine peine (voir la boucle) */
let densiteMax = 2
let cam: Camera = { s: 1, ox: 0, oy: 0 }
function redimensionne(): void {
  // sur un écran tactile, 1,5 suffit à l'œil et coûte ~40 % de pixels en
  // moins que 2 — la carte se repeint à chaque image
  const tactile = window.matchMedia('(pointer: coarse)').matches
  dpr = Math.min(tactile ? 1.5 : 2, densiteMax, window.devicePixelRatio || 1)
  W = window.innerWidth
  H = window.innerHeight
  toile.width = Math.round(W * dpr)
  toile.height = Math.round(H * dpr)
  toile.style.width = `${W}px`
  toile.style.height = `${H}px`
  // sur un écran étroit, la fiche passe en bas : on laisse la place
  const court = H < 520
  cam = cadre(W, H, { haut: W < 700 ? 110 : court ? 64 : 100, bas: court ? 30 : W < 700 ? 60 : 64, cotes: 12 })
}
window.addEventListener('resize', redimensionne)
redimensionne()

const versEcran = (x: number, y: number): [number, number] => [x * cam.s + cam.ox, y * cam.s + cam.oy]
const versMonde = (x: number, y: number): [number, number] => [(x - cam.ox) / cam.s, (y - cam.oy) / cam.s]

// ---- Ce qui bouge -------------------------------------------------------------

let vise: string | null = null
let viseAuDoigt: string | null = null
const zooms = new Map<string, number>()
const particules: Particule[] = []
const souris = { x: 0, y: 0 }
let voyage: Vue['voyage'] = null
let volume = { x: 0, y: 0 }
const t0 = performance.now()
let retirage = -10
let secousse: { id: string; t: number } | null = null

function posVolume(id: string): { x: number; y: number } {
  const m = moduleParId(carte, id)!
  const p = placeDe(id)
  const r = p.genre === 'hub' ? 120 : rayon(m)
  return { x: m.x, y: m.y - r - (p.genre === 'noeud' ? 26 : 34) }
}
volume = posVolume(run.courant)

function eclat(x: number, y: number, couleur: string, n = 40, vitesse = 160): void {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283
    const v = vitesse * (0.3 + Math.random())
    particules.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0.6 + Math.random() * 0.6, max: 1.2, r: 1.5 + Math.random() * 2.5, c: couleur })
  }
}

function va(id: string): void {
  // un module en cours : le plan se regarde, il ne se choisit qu'au sas
  if (voyage || descente.actif()) return
  const c = choix().find((x) => x.id === id)
  if (!c) return
  if (c.orbe) {
    secousse = { id, t: 0 }
    fiche.classList.remove('cn-refus')
    void fiche.offsetWidth
    fiche.classList.add('cn-refus')
    return
  }
  voyage = { de: run.courant, vers: id, lien: c.lien, t: 0 }
  fiche.hidden = true
}

function arrive(): void {
  if (!voyage) return
  const { vers, lien } = voyage
  run.visites.push(run.courant)
  if (lien !== null) run.parcourues.add(lien)
  run.courant = vers
  const m = moduleParId(carte, vers)!
  eclat(m.x, m.y, teinteDe(m).c, 60, 200)
  voyage = null
  vise = null
  viseAuDoigt = null
  // UN MODULE DE SALLES : on plonge dans sa cuve, la mini-carte s'ouvre
  // (descente.ts). Le dépôt de condensat n'est plus rendu à l'arrivée : il
  // attend dans SA salle, la première du module, comme en jeu
  if (m.niveaux > 0) descente.entre(m)
  else majInterface()
}

/** Le sas du module passé : le plan reprend la main. */
function sortieDuModule(id: string): void {
  const m = moduleParId(carte, id)!
  eclat(m.x, m.y, teinteDe(m).c, 50, 180)
  majInterface()
  if (id === carte.regles.objectif) setTimeout(montreFin, 500)
}

/** LE DÉPÔT RENDU, dans sa salle. */
function rendDepot(): void {
  if (!run.depot) return
  toast(`DÉPÔT RETROUVÉ · +${run.depot.cl} cL de condensat · +5 mémoire`)
  run.depot = null
}

// ---- L'interface HTML : titre, orbes, fiche, pied, essai ----------------------

function esc(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

const NOM_ORBE: Record<string, string> = { solidification: 'Solidification', vaporisation: 'Vaporisation' }

function majInterface(): void {
  majCiel()
  // dans un module, la tête et le pied disent le module ou le tableau
  const en = descente.entete()
  const actions = racine.querySelector<HTMLElement>('#cn-actions')!
  if (en) {
    racine.querySelector('#cn-sur')!.textContent = en.sur
    racine.querySelector('#cn-lieu')!.textContent = en.lieu
    racine.querySelector('#cn-sous')!.innerHTML = en.sous
    racine.querySelector('#cn-pied')!.innerHTML = en.pied
    actions.innerHTML = en.actions
    peintEssai()
    return
  }
  actions.innerHTML = ''
  racine.querySelector('#cn-sur')!.textContent = 'PLAN DE LA STATION'
  const m = moduleParId(carte, run.courant)!
  racine.querySelector('#cn-lieu')!.textContent = m.nom
  // le module où l'on est compte : on n'est revenu au plan qu'après son sas
  const salles = [...run.visites, run.courant].reduce((s, id) => s + (moduleParId(carte, id)?.niveaux ?? 0), 0)
  const reste = cheminLePlusCourt(carte, run.courant, carte.regles.objectif)
  const restantes = reste ? reste.slice(1).reduce((s, id) => s + (moduleParId(carte, id)?.niveaux ?? 0), 0) : 0
  racine.querySelector('#cn-sous')!.textContent =
    run.visites.length === 0
      ? `Départ de la descente · objectif : l’observatoire`
      : `${salles > 0 ? `${salles} salles derrière · ` : 'Parti plus loin · '}au moins ${restantes} salles avant l’observatoire`
  racine.querySelector('#cn-orbes')!.innerHTML = (['solidification', 'vaporisation'] as const)
    .map((o) => {
      const a = run.orbes.has(o)
      const r = o === 'solidification' ? 'haut' : 'bas'
      return `<span class="cn-orbe ${a ? 'acquis' : ''}" style="--t:${TEINTES[r].c}"><i></i>${NOM_ORBE[o]}<small>${a ? 'acquis' : 'manquant'}</small></span>`
    })
    .join('')
  const ouvertes = choix().filter((c) => !c.orbe).length
  racine.querySelector('#cn-pied')!.innerHTML =
    run.courant === carte.regles.objectif
      ? ''
      : `<span><b>${ouvertes}</b> coursive${ouvertes > 1 ? 's' : ''} ouverte${ouvertes > 1 ? 's' : ''}</span>` +
        `<span class="cn-aide">Visez un module pour lire ses mécaniques · <kbd>clic</kbd> ou <kbd>Entrée</kbd> pour y aller · <kbd>←</kbd><kbd>→</kbd> pour passer d’une coursive à l’autre</span>` +
        (run.depot ? `<span class="cn-depot">◆ dépôt de ${run.depot.cl} cL : il vous attend dans le prochain biome</span>` : '')
  peintEssai()
}

function ficheHTML(id: string): string {
  const m = moduleParId(carte, id)!
  const p = placeDe(id)
  const te = teinteDe(m)
  const e = etats().get(id)
  const c = choix().find((x) => x.id === id)
  const mecas = mecaniquesDe(run.plan, id)
  let rang = ''
  if (p.genre === 'biome') rang = `Colonne ${p.colonne} · rangée du ${p.rangee} — <b>${ETAT_DE_RANGEE[p.rangee!]}</b>`
  else if (p.genre === 'noeud') rang = `Nœud · un tableau qui reprend la colonne ${p.colonne}`
  else if (p.genre === 'antichambre') rang = 'Biome unique · tout ce que la station a montré'
  else if (p.genre === 'observatoire') rang = 'Module terminal'
  else rang = 'Module d’accueil'
  const liste = mecas.length
    ? `<ul class="cn-mecas ${mecas.length > 2 ? 'serre' : ''}">${mecas
        .map((id2) => {
          const k = mecanique(id2)
          return `<li><span class="cn-ico">${iconeOutil(k.picto)}</span><span><b>${esc(k.nom)}</b><small>${esc(k.dit)}</small></span></li>`
        })
        .join('')}</ul>`
    : ''
  let note = ''
  if (p.genre === 'noeud') note = `<p class="cn-note">Une voie reste toujours faisable en liquide.</p>`
  if (p.genre === 'observatoire') note = `<p class="cn-note">Le dernier tableau. Puis le choix : la coupole du télescope, ou le sas d’éjection.</p>`
  if (p.genre === 'hub') note = `<p class="cn-note">La cuve où chaque fuite est repompée. On en part ; on n’y revient qu’à la fin de la run.</p>`
  let statut = ''
  if (e === 'courant') statut = `<p class="cn-statut ici">Vous êtes ici</p>`
  else if (e === 'visite') statut = `<p class="cn-statut">Traversé</p>`
  else if (e === 'verrou') statut = `<p class="cn-statut verrou">Verrouillé — il faut l’orbe de ${esc(NOM_ORBE[c!.orbe!] ?? c!.orbe!)}</p>`
  else if (e === 'choix' && c?.lien === null)
    statut = `<p class="cn-statut depart">Départ plus loin · ${Math.round((m.depart?.retenue ?? 0) * 100)} % des ressources retenues</p><button class="cn-go" data-go="${esc(id)}">PARTIR D’ICI</button>`
  else if (e === 'choix') statut = `<p class="cn-statut ok">Accessible</p><button class="cn-go" data-go="${esc(id)}">Y ALLER</button>`
  else if (e === 'futur') statut = `<p class="cn-statut">Plus loin sur la route</p>`
  else statut = `<p class="cn-statut">Hors de portée d’ici</p>`
  const cran = m.cran ? `<span class="cn-cran">CONFINEMENT +${m.cran}</span>` : ''
  const infos = m.niveaux > 0 ? `${m.niveaux} salle${m.niveaux > 1 ? 's' : ''} · ${m.temp} °C` : `${m.temp} °C`
  return (
    `<div class="cn-fiche-in" style="--t:${te.c}">` +
    `<div class="cn-f-tete"><h2>${esc(m.nom)}</h2>${cran}</div>` +
    `<p class="cn-rang">${rang}</p>` +
    liste +
    note +
    `<p class="cn-infos">${infos}</p>` +
    statut +
    `</div>`
  )
}

function placeFiche(id: string): void {
  const m = moduleParId(carte, id)!
  fiche.innerHTML = ficheHTML(id)
  fiche.hidden = false
  if (W < 700) {
    fiche.style.left = ''
    fiche.style.top = ''
    fiche.classList.add('cn-bas')
    return
  }
  fiche.classList.remove('cn-bas')
  const [x, y] = versEcran(m.x, m.y)
  const r = (placeDe(id).genre === 'hub' ? 60 : rayon(m)) * cam.s
  const fw = fiche.offsetWidth, fh = fiche.offsetHeight
  // à droite du module, sinon à gauche ; jamais hors de l'écran
  let fx = x + r + 26
  if (fx + fw > W - 12) fx = x - r - 26 - fw
  const fy = Math.max(96, Math.min(H - fh - 70, y - fh / 2))
  fiche.style.left = `${Math.max(12, fx)}px`
  fiche.style.top = `${fy}px`
}

fiche.addEventListener('click', (e) => {
  if (descente.clicFiche(e.target as HTMLElement)) return
  const b = (e.target as Element).closest<HTMLElement>('[data-go]')
  if (b) va(b.dataset.go!)
})

let toastFin = 0
function toast(texte: string): void {
  let el = racine.querySelector<HTMLElement>('.cn-toast')
  if (!el) {
    el = document.createElement('div')
    el.className = 'cn-toast'
    racine.appendChild(el)
  }
  el.textContent = texte
  el.classList.add('vu')
  clearTimeout(toastFin)
  toastFin = window.setTimeout(() => el!.classList.remove('vu'), 2800)
}

function montreFin(): void {
  const f = racine.querySelector<HTMLElement>('#cn-fin')!
  const salles = run.visites.reduce((s, id) => s + (moduleParId(carte, id)?.niveaux ?? 0), 0)
  f.innerHTML =
    `<div class="cn-fin-in"><span class="cn-sur">EXPÉDITION</span><h2>L’OBSERVATOIRE</h2>` +
    `<p>${salles} salles traversées. Le dernier tableau attend, puis le choix : la coupole, ou le sas.</p>` +
    `<button class="cn-go" id="cn-rejouer">NOUVELLE RUN</button></div>`
  f.hidden = false
  f.querySelector('#cn-rejouer')!.addEventListener('click', () => {
    f.hidden = true
    recommence()
  })
}

function recommence(nouvelleGraine = false): void {
  const prec = run
  if (nouvelleGraine) prec.graine = String(Math.floor(Math.random() * 1e6))
  run = nouvelleRun(prec)
  run.plan = tirePlan(run.graine)
  descente.mod = null
  descente.z = 0
  volume = posVolume(run.courant)
  voyage = null
  vise = null
  fiche.hidden = true
  if (nouvelleGraine) retirage = (performance.now() - t0) / 1000
  majInterface()
}

/** LE PUPITRE D'ESSAI — ce qu'une vraie partie fournirait. */
function peintEssai(): void {
  const corps = racine.querySelector<HTMLElement>('#cn-essai-corps')!
  const coche = (o: string, nom: string): string =>
    `<label><input type="checkbox" data-orbe="${o}" ${run.orbes.has(o) ? 'checked' : ''}> orbe de ${nom}</label>`
  corps.innerHTML =
    `<p class="cn-essai-t">Orbes acquis</p>${coche('solidification', 'solidification')}${coche('vaporisation', 'vaporisation')}` +
    `<p class="cn-essai-t">Vraies fins jouées <small>(départs plus loin, ciel)</small></p>` +
    `<div class="cn-seg">${[0, 1, 2].map((n) => `<button data-fins="${n}" class="${run.fins === n ? 'on' : ''}">${n}</button>`).join('')}` +
    `<button data-fins="3" data-cote="devoir" class="${run.fins >= 3 && coteEssai === 'devoir' ? 'on' : ''}">3 devoir</button>` +
    `<button data-fins="3" data-cote="liberte" class="${run.fins >= 3 && coteEssai === 'liberte' ? 'on' : ''}">3 liberté</button></div>` +
    `<label><input type="checkbox" data-depot ${run.depot ? 'checked' : ''}> un dépôt de condensat attend</label>` +
    `<p class="cn-essai-t">Graine des paires · <code>${esc(run.graine)}</code></p>` +
    `<div class="cn-seg"><button data-graine>⟳ RETIRER</button><button data-recommence>↺ RECOMMENCER</button></div>` +
    `<p class="cn-essai-n">La colonne 1 est fixe ; les colonnes 2 et 3 changent à chaque graine.</p>`
}

racine.querySelector('#cn-essai-corps')!.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  if (el.dataset.fins !== undefined) {
    run.fins = Number(el.dataset.fins)
    if (el.dataset.cote) coteEssai = el.dataset.cote as CoteFinal
    // choisir les fins dans l'ESSAI reprend la main sur ?etape= : sinon le
    // ciel restait figé sur l'étape de l'adresse (retour du concepteur, 01/12)
    apercuEtape = null
    majInterface()
  } else if (el.dataset.graine !== undefined) recommence(true)
  else if (el.dataset.recommence !== undefined) recommence()
})
racine.querySelector('#cn-essai-corps')!.addEventListener('change', (e) => {
  const el = e.target as HTMLInputElement
  if (el.dataset.orbe) {
    if (el.checked) run.orbes.add(el.dataset.orbe)
    else run.orbes.delete(el.dataset.orbe)
  } else if (el.dataset.depot !== undefined) run.depot = el.checked ? { cl: 260 } : null
  majInterface()
})
if (W >= 900 && !params.has('capture')) (racine.querySelector('#cn-essai') as HTMLDetailsElement).open = true

// ---- La descente dans les modules ----------------------------------------------

const descente = new Descente({
  g,
  ecran: () => ({ W, H, dpr }),
  camStation: () => cam,
  graine: () => run.graine,
  plan: () => run.plan,
  orbes: () => run.orbes,
  depot: () => run.depot,
  rendDepot,
  sallesAvant: () => run.visites.reduce((s, id) => s + (moduleParId(carte, id)?.niveaux ?? 0), 0),
  peintCiel: (t) => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    ciel.peint(g, W, H, t, souris)
  },
  peintStation: (ctx, base, t, dt, fige) => peintCoucheStation(ctx, base, t, dt, fige),
  sortie: sortieDuModule,
  majInterface,
  fiche,
})

racine.querySelector('#cn-actions')!.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')
  if (b) descente.action(b.dataset.act!)
})
toile.addEventListener('wheel', (e) => descente.molette(e), { passive: false })

// ---- Les gestes ---------------------------------------------------------------

function moduleSous(x: number, y: number): string | null {
  const [mx, my] = versMonde(x, y)
  let mieux: string | null = null
  let d = Infinity
  for (const m of carte.modules) {
    const p = placeDe(m.id)
    const r = (p.genre === 'hub' ? 70 : Math.max(rayon(m), 34)) + 12
    const dd = p.genre === 'hub' ? Math.abs(mx - m.x) < 45 && Math.abs(my - m.y) < 125 ? 0 : Infinity : Math.hypot(mx - m.x, my - m.y)
    if (dd < r && dd < d) {
      d = dd
      mieux = m.id
    }
  }
  return mieux
}

function vise_(id: string | null): void {
  if (vise === id) return
  vise = id
  if (id && !voyage) placeFiche(id)
  else fiche.hidden = true
  toile.style.cursor = id && etats().get(id) === 'choix' ? 'pointer' : 'default'
}

toile.addEventListener('pointermove', (e) => {
  souris.x = e.clientX / W - 0.5
  souris.y = e.clientY / H - 0.5
  if (e.pointerType === 'mouse' && descente.survol(e.clientX, e.clientY)) return
  if (e.pointerType === 'mouse') vise_(moduleSous(e.clientX, e.clientY))
})
toile.addEventListener('pointerleave', () => vise_(null))
toile.addEventListener('pointerdown', (e) => {
  if (descente.tape(e.clientX, e.clientY, e.pointerType !== 'mouse')) return
  const id = moduleSous(e.clientX, e.clientY)
  if (!id) {
    vise_(null)
    return
  }
  // au doigt : un premier tap lit, le second engage — on ne part pas sur
  // un module qu'on n'a pas pu lire
  if (e.pointerType !== 'mouse' && viseAuDoigt !== id) {
    viseAuDoigt = id
    vise = null
    vise_(id)
    return
  }
  va(id)
})

window.addEventListener('keydown', (e) => {
  if (descente.touche(e)) return
  const ouverts = choix()
  if (!ouverts.length) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault()
    // les choix, du haut vers le bas : la flèche suit l'ordre des rangées
    const tries = ouverts.map((c) => moduleParId(carte, c.id)!).sort((a, b) => a.y - b.y || a.x - b.x)
    const i = tries.findIndex((m) => m.id === vise)
    const pas = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1
    vise_(tries[(i + pas + tries.length) % tries.length].id)
  } else if ((e.key === 'Enter' || e.key === ' ') && vise) {
    e.preventDefault()
    va(vise)
  } else if (e.key === 'Escape') vise_(null)
})

/** LA STATION, peinte dans `g` sous la transformation `base` — à l'écran,
 *  ou dans la couche que la descente agrandit pendant un zoom. */
function peintCoucheStation(g: CanvasRenderingContext2D, base: DOMMatrix, t: number, dt: number, fige = false): void {
  const vue: Vue = {
    carte,
    etats: etats(),
    vise,
    projection: vise ? cheminLePlusCourt(carte, vise, carte.regles.objectif) ?? [] : [],
    parcourues: run.parcourues,
    departs: departsOfferts(),
    depot: run.depot,
    volume,
    voyage,
    eclosion: Math.min(1, t / 1.6),
    retirage,
  }
  g.setTransform(base.multiply(new DOMMatrix([cam.s, 0, 0, cam.s, cam.ox, cam.oy])))
  peintStation(g, vue, t, zooms)
  if (secousse) {
    const m = moduleParId(carte, secousse.id)!
    const k = Math.sin(secousse.t * 60) * 6 * (1 - secousse.t / 0.4)
    g.save()
    g.strokeStyle = `rgba(255,90,90,${1 - secousse.t / 0.4})`
    g.lineWidth = 4
    g.beginPath()
    g.arc(m.x + k, m.y, rayon(m) + 12, 0, 6.283)
    g.stroke()
    g.restore()
  }
  // la photo de la plongée (descente.ts) ne garde pas les étincelles : figées
  // puis agrandies ×10, elles y faisaient de grosses bulles
  if (fige) {
    peintVolume(g, volume.x, volume.y, t)
    return
  }
  // le retirage : un scintillement sur les colonnes 2 et 3
  const depuis = t - retirage
  if (depuis < 1.2)
    for (const m of carte.modules) {
      const p = placeDe(m.id)
      if (p.genre === 'biome' && p.colonne !== 1 && Math.random() < 0.5)
        particules.push({ x: m.x + (Math.random() - 0.5) * 90, y: m.y + (Math.random() - 0.5) * 90, vx: 0, vy: -40, vie: 0.6, max: 0.6, r: 1.5 + Math.random() * 2, c: '#ffffff' })
    }
  peintParticules(g, particules, dt)
  peintVolume(g, volume.x, volume.y, t)

}

// ---- La boucle ------------------------------------------------------------------

let avant = performance.now()
let moyenne = 1 / 60, comptees = 0
function image(): void {
  const maintenant = performance.now()
  const brut = (maintenant - avant) / 1000
  const dt = Math.min(0.05, brut)
  avant = maintenant
  // LE FILET : si la machine n'arrive pas à suivre (moins de ~30 images par
  // seconde en moyenne sur deux secondes), on peint moins de pixels — densité
  // 1 — plutôt que de saccader. Une seule fois : on ne fait pas le yo-yo.
  if (densiteMax > 1 && brut < 0.5) {
    moyenne = moyenne * 0.97 + brut * 0.03
    if (++comptees > 120 && moyenne > 0.034) {
      densiteMax = 1
      redimensionne()
    }
  }
  const t = (maintenant - t0) / 1000

  // les zooms : le visé grossit, les autres reviennent, en douceur
  for (const m of carte.modules) {
    const cible = vise === m.id ? 1.12 : 1
    const z = zooms.get(m.id) ?? 1
    zooms.set(m.id, z + (cible - z) * Math.min(1, dt * 10))
  }

  // la traversée
  if (voyage) {
    const a = moduleParId(carte, voyage.de)!, b = moduleParId(carte, voyage.vers)!
    const duree = voyage.lien === null ? 1.4 : 1.0
    voyage.t = Math.min(1, voyage.t + dt / duree)
    const cb = voyage.lien === null ? arc(a, b) : courbe(a, b)
    const [x, y] = point(cb, ease(voyage.t))
    volume = { x, y: y - 6 }
    // une traînée de gouttelettes derrière le volume
    for (let i = 0; i < 3; i++)
      particules.push({ x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, vie: 0.5, max: 0.5, r: 2 + Math.random() * 2, c: teinteDe(b).c })
    if (voyage.t >= 1) arrive()
  } else {
    const cible = posVolume(run.courant)
    volume.x += (cible.x - volume.x) * Math.min(1, dt * 6)
    volume.y += (cible.y - volume.y) * Math.min(1, dt * 6)
  }

  prechauffeModules()
  // les biomes : une bande de coque par image, tant qu'il en reste à cuire —
  // ceux des modules qu'on peut choisir d'abord (voir biomes.ts)
  if (!voyage && !descente.actif()) for (const c of choix()) if (!c.orbe) descente.prepareBiome(moduleParId(carte, c.id)!)
  avanceBiomes()
  // la secousse d'un module verrouillé qu'on a voulu forcer
  if (secousse) {
    secousse.t += dt
    if (secousse.t > 0.4) secousse = null
  }
  descente.avance(dt)
  descente.peint(t, dt)

  requestAnimationFrame(image)
}

// les polices d'abord : une étiquette peinte avant leur arrivée resterait
// dans la police de secours jusqu'à la prochaine image — sans gravité, mais
// le premier coup d'œil compte
void document.fonts.ready.then(() => {
  majInterface()
  requestAnimationFrame(image)
})

/** Pour le banc de capture : viser et aller sans souris. */
;(window as unknown as { __carteNeo: unknown }).__carteNeo = {
  vise: (id: string | null) => vise_(id),
  va,
  run: () => run,
  descente,
  regle: (r: Partial<Pick<Run, 'fins'>> & { orbes?: string[]; depot?: boolean }) => {
    if (r.fins !== undefined) run.fins = r.fins
    if (r.orbes) run.orbes = new Set(r.orbes)
    if (r.depot !== undefined) run.depot = r.depot ? { cl: 260 } : null
    majInterface()
  },
}

