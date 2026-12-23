// LES MAINS : ce qu'un appui veut dire, une fois l'arbre appris.
//
// Deux machines à états, pures (mainGestes.spec.ts) :
//
//   MainSecond   le bouton du SECOND GESTE. Il dit quand le geste part, quand
//                il se tient, quand il se lâche — y compris pour la part
//                laissée, où l'appui court et l'appui long ne disent pas la
//                même chose une fois le réveil appris.
//   MainEtats    les boutons d'ÉTAT. L'appui long sur le gel devient la coque,
//                gel et vapeur ensemble deviennent la capsule.
//
// LA RÈGLE : qui n'a pas appris ne sent rien. Aucun bouton ne prend de retard
// tant que le geste qui le lui demande n'est pas acquis.

import type { GesteDef } from './gestes'
import type { EtatManuel } from './input'

/** s : l'appui long de la part laissée la rappelle au lieu d'y sauter */
export const APPUI_LONG = 0.4
/** s : le gel met 0,45 s à prendre — la coque se décide avant qu'il ait pris */
export const APPUI_COQUE = 0.32
/** s : l'écart toléré entre gel et vapeur « ensemble » */
export const ENSEMBLE = 0.16

export type OrdreSecond = 'appuie' | 'relache' | 'rappelle'

export class MainSecond {
  private vu = 0
  private tenu = false
  private etat: EtatManuel | null = null
  private attente = -1 // depuis quand l'appui sur la part attend son sens

  /** À chaque image. `appuis` compte les appuis depuis toujours : un appui
   *  plus court qu'une image n'est pas perdu. */
  avance(o: {
    appuis: number
    bas: boolean
    geste: GesteDef | null
    partEtReveil: boolean
    t: number
  }): OrdreSecond[] {
    const out: OrdreSecond[] = []
    const neuf = o.appuis !== this.vu
    this.vu = o.appuis
    // changer d'état en tenant un geste le lâche : le bras ne survit pas au gel
    if (this.tenu && (!o.geste || o.geste.etat !== this.etat || !o.bas)) {
      this.tenu = false
      out.push('relache')
    }
    if (this.attente >= 0 && o.t - this.attente >= APPUI_LONG) {
      this.attente = -1
      if (o.geste) out.push('rappelle')
    } else if (this.attente >= 0 && !o.bas) {
      this.attente = -1
      if (o.geste) out.push('appuie')
    }
    if (neuf && o.geste) {
      if (o.geste.id === 'part' && o.partEtReveil) {
        this.attente = o.t
        if (!o.bas) {
          this.attente = -1
          out.push('appuie')
        }
      } else {
        out.push('appuie')
        if (o.geste.tenu) {
          this.etat = o.geste.etat
          if (o.bas) this.tenu = true
          else out.push('relache')
        }
      }
    }
    return out
  }

  /** la salle recommence : plus rien n'est tenu */
  oublie(): void {
    this.tenu = false
    this.attente = -1
  }
}

export type VerdictEtat = 'passe' | 'retient' | 'ouvre' | 'capsule'

export class MainEtats {
  private vapeurA = -1 // une vapeur retenue, le temps de voir si le gel suit
  private glaceA = -1 // un gel demandé depuis l'eau
  private long = false

  /** Un bouton d'état vient d'être enfoncé. */
  demande(
    vers: EtatManuel,
    de: EtatManuel,
    t: number,
    sait: { coque: boolean; capsule: boolean; abrite: boolean },
  ): VerdictEtat {
    // sous une coque, le premier bouton d'état l'ouvre ; le suivant transforme
    if (sait.abrite) return 'ouvre'
    const glaceRecente = this.glaceA >= 0 && t - this.glaceA <= ENSEMBLE
    if (sait.capsule) {
      if (vers === 'glace' && this.vapeurA >= 0) {
        this.vapeurA = -1
        return 'capsule'
      }
      if (vers === 'vapeur' && de === 'glace' && glaceRecente) {
        this.glaceA = -1
        return 'capsule'
      }
      if (vers === 'vapeur' && de === 'eau') {
        // la vapeur coûte un cinquième du corps : on ne la lance pas pour la
        // reprendre un dixième de seconde plus tard
        this.vapeurA = t
        return 'retient'
      }
    }
    this.vapeurA = -1
    this.glaceA = vers === 'glace' && de === 'eau' ? t : -1
    this.long = this.glaceA >= 0 && sait.coque
    return 'passe'
  }

  /** À chaque image : ce qui se décide à la durée. `allure` : le temps de la
   *  cuve peut courir plus vite, et le gel avec lui. */
  avance(t: number, glaceTenue: boolean, allure = 1): 'vapeur' | 'coque' | null {
    if (this.vapeurA >= 0 && t - this.vapeurA > ENSEMBLE) {
      this.vapeurA = -1
      return 'vapeur'
    }
    if (this.long) {
      if (!glaceTenue) this.long = false
      else if (t - this.glaceA >= APPUI_COQUE / Math.max(1, allure)) {
        this.long = false
        this.glaceA = -1
        return 'coque'
      }
    }
    return null
  }

  oublie(): void {
    this.vapeurA = this.glaceA = -1
    this.long = false
  }
}
