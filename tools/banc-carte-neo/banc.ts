// BANC DE LA CARTE EN JEU — la carte de la cérémonie (src/carteNeo/enJeu.ts)
// pilotée par une fausse run, sans le moteur.
//
// Le jeu sans tête met plusieurs minutes à se monter et rend deux images
// par seconde (pas de carte graphique dans l'environnement d'analyse) : on
// ne règle pas une transition là-dessus. Ce banc tient le rôle de main.ts —
// il dit à la carte les coursives offertes, tisse les modules avec le vrai
// tissage, fabrique les portes — et montre ce que le jeu enchaîne : le plan,
// la traversée, la plongée, le choix d'une salle, le retour d'une salle, la
// sortie par le sas.
//
// CE QUE LE BANC NE VOIT PAS : le câblage de main.ts. Le 01/12, la plongée
// et le passage porte → salle marchaient ici et pas dans le jeu — main.ts
// fermait la carte avant de montrer le module, et le moteur rejouait sa
// propre transition après la porte. Ces nœuds-là se vérifient dans la vraie
// partie (docs/carte-station.md, « Vérifier dans le vrai jeu ») et se
// gardent par enJeu.spec.ts.
//
// Servi par le serveur de développement : /tools/banc-carte-neo/index.html
//   ?moins        « moins d'animations »
//   ?orbes        les deux orbes acquis
//   ?fins=2       les départs plus loin
//   ?depot        un dépôt de condensat attend
//   ?lecture      le plan en lecture seule (l'écran LA STATION)
//   ?graine=x     la graine du plan des mécaniques (sinon « banc »)

import { CARTE_LIVREE, cheminLePlusCourt, moduleParId } from '../../src/game/carteStation'
import { orbeManquant, tirePlan } from '../../src/game/carteNeoRegles'
import { injecteDepot } from '../../src/game/depotCondensat'
import { genereNiveauAtelier } from '../../src/game/generateur'
import type { LevelDef } from '../../src/game/level'
import { aleaDeGraine, mecaniquesPermises } from '../../src/game/voie'
import { TISSAGE_DEFAUT, ditNoeud, portesDuRang, tisseMiniCarte, type MiniCarte } from '../../src/game/voiesModule'
import { cielDeLEtape } from '../../src/render/cielEtapes'
import { CarteEnJeu, type PorteNeo, type SourceStation } from '../../src/carteNeo/enJeu'
import { nomNoeud } from '../../src/carteNeo/module'

const carte = CARTE_LIVREE
const q = new URLSearchParams(location.search)
const orbes = new Set(q.has('orbes') ? ['solidification', 'vaporisation'] : [])
const fins = Number(q.get('fins') ?? 0)
const run = {
  module: carte.regles.depart,
  visites: [] as string[],
  niveau: 0,
  trace: [] as number[],
  rang: 0,
  depot: q.has('depot') ? { cl: 260 } : null,
  depotModule: null as string | null,
}
const tissages = new Map<string, MiniCarte>()
const salleEl = document.getElementById('salle')!
let joue: LevelDef | null = null
let depuisHalte = false

// le plan des mécaniques : sans bibliothèque ici, le tirage prend ses sacs entiers
const plan = tirePlan(q.get('graine') ?? 'banc')

const neo = new CarteEnJeu(document.getElementById('mb-veil')!, {
  ciel: () => cielDeLEtape(Math.min(4, fins + 1) as 1 | 2 | 3 | 4, fins >= 3 ? 'devoir' : null),
  sansAnimation: () => q.has('moins'),
  relief: () => 0.07,
  pieces: () => null,
  tropTot: (a) => performance.now() - a < 400,
  ponctue: () => {},
  apercu: (toile, lv) => {
    const g = toile.getContext('2d')!
    g.fillStyle = '#0a1422'
    g.fillRect(0, 0, toile.width, toile.height)
    g.fillStyle = '#63b7e6'
    g.font = '20px monospace'
    g.fillText(lv.code, 20, 40)
  },
  encore: () => salleEl.hidden,
  cachee: () => {},
  plan: () => plan,
})

function tissage(id: string): MiniCarte {
  let mc = tissages.get(id)
  if (!mc) {
    const m = moduleParId(carte, id)!
    mc = tisseMiniCarte(m.niveaux, aleaDeGraine(`banc@${id}`), mecaniquesPermises(orbes.has('solidification'), orbes.has('vaporisation')), () => 1, { debut: 1, suite: 1 }, true, {
      ...TISSAGE_DEFAUT,
      coffre: !!m.orbe,
    })
    if (run.depot && !run.depotModule) {
      run.depotModule = id
      mc = injecteDepot(mc)
    }
    tissages.set(id, mc)
  }
  return mc
}

function station(lectureSeule = false): SourceStation {
  const choix: SourceStation['choix'][number][] = []
  carte.liens.forEach((l, k) => {
    if (l.de === run.module) choix.push({ id: l.vers, lien: k, verrou: !!orbeManquant(l.vers, orbes), depart: false })
  })
  if (run.module === carte.regles.depart && run.visites.length === 0)
    for (const m of carte.modules) if (m.depart && fins >= m.depart.fins) choix.push({ id: m.id, lien: null, verrou: false, depart: true })
  return {
    carte,
    courant: run.module,
    visites: run.visites,
    choix: lectureSeule ? [] : choix,
    orbes: [
      { nom: 'solidification', acquis: orbes.has('solidification'), rangee: 'haut' },
      { nom: 'vaporisation', acquis: orbes.has('vaporisation'), rangee: 'bas' },
    ],
    depot: run.depot && !run.depotModule ? run.depot : null,
    sur: lectureSeule ? 'PLAN DE LA STATION' : 'PLAN DE LA STATION · <b>CHOISISSEZ LA COURSIVE</b>',
    sous: run.visites.length ? 'Module traversé — la coursive suivante se choisit ici' : 'Le sas est franchi — objectif : l’observatoire',
    pied: `<span><b>${choix.filter((c) => !c.verrou).length}</b> coursives ouvertes</span><span>descente <b>${run.rang}</b> / 30 salles</span>`,
    lectureSeule,
    fiche: (id) => {
      const m = moduleParId(carte, id)!
      const c = choix.find((x) => x.id === id)
      const route = cheminLePlusCourt(carte, id, carte.regles.objectif)
      return {
        nom: m.nom,
        cran: m.cran ? `CONFINEMENT +${m.cran} · MÉMOIRE ×1,5` : null,
        nature: `${carte.types[m.type]} · ${m.niveaux > 0 ? `${m.niveaux} salles` : 'sans salle'} · ${m.temp} °C`,
        trouve: c && !c.verrou && m.niveaux > 0 ? ['parcours', 'gel', 'une rencontre', 'une alcôve'] : [],
        route: c && route ? `par là : ${route.length - 1} modules jusqu’à l’observatoire` : '',
        note: c && run.depot && !run.depotModule && m.niveaux > 0 ? `votre dépôt de ${run.depot.cl} cL vous y attend, et 5 de mémoire` : null,
        acces:
          id === run.module
            ? { texte: 'vous êtes ici', ton: 'ici' }
            : c
              ? c.verrou
                ? { texte: 'verrouillé — il faut l’orbe', ton: 'verrou' }
                : c.depart
                  ? { texte: `départ plus loin — ${Math.round((m.depart?.retenue ?? 0) * 100)} % des ressources retenues`, ton: 'depart' }
                  : { texte: 'coursive principale — ouverte', ton: 'ok' }
              : { texte: run.visites.includes(id) ? 'traversé' : 'plus loin sur la route', ton: 'neutre' },
      }
    },
    entre,
  }
}

function entre(id: string): void {
  run.visites = [...run.visites, run.module]
  run.module = id
  run.niveau = 0
  run.trace = []
  const m = moduleParId(carte, id)!
  if (m.niveaux > 0) montreSalles()
  else neo.montreStation(station())
}

function montreSalles(): void {
  const m = moduleParId(carte, run.module)!
  const mc = tissage(m.id)
  const portes: PorteNeo[] = portesDuRang(mc, run.niveau, run.trace[run.niveau - 1] ?? null).map((nd) => {
    let lv: LevelDef | null = null
    if (nd.nature === 'salle') {
      try {
        lv = genereNiveauAtelier({ moment: 1, mecanique: nd.mecanique, difficulte: 1 + Math.min(4, run.niveau) }, `B${m.id}${run.niveau}${nd.voie}`.replace(/[^A-Z0-9]/gi, ''))
      } catch {
        lv = null
      }
    }
    return {
      voie: nd.voie,
      lv,
      fiche: lv
        ? { titre: lv.code, sous: lv.name, lignes: [`DIFF ${1 + run.niveau}`, nd.prime ? 'PRIME' : ''].filter(Boolean), depot: nd.depot ? `${run.depot?.cl ?? 0} cL et 5 de mémoire vous attendent` : null }
        : { titre: nomNoeud(nd), sous: ditNoeud(nd), lignes: [nd.nature.toUpperCase()], depot: null },
      ouvre: () => {
        run.trace = [...run.trace, nd.voie]
        joue = lv
        if (nd.depot) run.depot = null
        salleEl.hidden = false
        salleEl.innerHTML = `<div><p>${lv ? `ON JOUE ${lv.code}` : `HALTE : ${nomNoeud(nd)}`}</p><button id="fini">${lv ? 'SALLE FRANCHIE ▸' : 'REPRENDRE ▸'}</button></div>`
        neo.cache()
        salleEl.querySelector('button')!.addEventListener('click', () => {
          salleEl.hidden = true
          run.niveau++
          run.rang++
          depuisHalte = !lv
          if (run.niveau >= mc.rangs.length) neo.montreStation(station(), { module: m, mc, trace: run.trace })
          else montreSalles()
        })
      },
    }
  })
  neo.montreModule({
    module: m,
    mc,
    trace: run.trace,
    niveau: run.niveau,
    depot: run.depotModule === m.id && !!run.depot,
    arrivee: run.niveau > 0 && !depuisHalte ? 'retour' : 'direct',
    joue: run.niveau > 0 && !depuisHalte ? joue : null,
    sur: `${carte.types[m.type].toUpperCase()} · <b>CHOISISSEZ LA SALLE SUIVANTE</b>`,
    sous: `Salle ${run.niveau + 1} / ${m.niveaux} · descente ${run.rang + 1} / 30`,
    pied: `<span><b>${portes.length}</b> portes à ce rang</span>`,
    portes,
    station: station(true),
  })
}

void document.fonts.ready.then(() => neo.montreStation(station(q.has('lecture'))))
;(window as unknown as { __banc: unknown }).__banc = { neo, run, station, montreSalles }
