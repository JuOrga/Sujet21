// LE LIEN VERS L'APPLICATION À INSTALLER (essais/electron/).
//
// Sous Windows, Chrome met ~5 minutes à compiler le shader de composition
// au premier chargement (Direct3D, PR 667) ; emballé en application sur
// OpenGL, le jeu a chargé en moins de 20 s sur le PC du concepteur
// (30/11/2026). D'où une porte depuis l'accueil, pour que lui et ses amis
// récupèrent l'application sans passer par un partage de fichiers.
//
// Les zips (~190 Mo chacun) ne passent PAS par Vercel : ils vivent sur la
// page de publication « application » du dépôt GitHub, gratuite et sans
// plafond de téléchargement. Le lien vise la page, pas un fichier : elle
// porte les deux zips (Windows, Steam Deck) et le mode d'emploi.

export const URL_APPLICATION = 'https://github.com/JuOrga/Sujet21/releases/tag/application'

/** Le jeu tourne-t-il DÉJÀ dans l'application ? Là, proposer de la
 *  télécharger n'aurait pas de sens. Deux signes : le PONT qu'elle pose
 *  sur la page (preload.js) — depuis le 01/12 elle ouvre le site en ligne,
 *  en https comme un navigateur, et le protocole ne la distingue plus —
 *  et le protocole sujet21: des premiers zips, qui servaient le jeu
 *  embarqué et n'avaient pas encore de pont. */
export function dansApplication(fenetre: object, protocole: string): boolean {
  return pontApplication(fenetre) !== null || protocole === 'sujet21:'
}

/** Ce que l'application pose sur la page (essais/electron/app/preload.js,
 *  par contextBridge). Absent dans un navigateur. */
export interface PontApplication {
  quitte(): void
  /** La version de l'application elle-même (son package.json) ; absente
   *  dans les zips d'avant le 01/12. */
  version?: string
}

/** Le numéro du coin de l'accueil : celui du jeu, et dans l'application
 *  celui de l'application à côté — le jeu suit chaque livraison, elle ne
 *  change que quand on refait les zips : sans son numéro, impossible de
 *  savoir quel zip on a installé. */
export function texteVersion(versionJeu: string, pont: PontApplication | null): string {
  const v = `v${versionJeu}`
  return pont?.version ? `${v} · app ${pont.version}` : v
}

/** Le pont de l'application, s'il est là et complet ; sinon null. C'est
 *  sa présence, pas le protocole, qui décide de QUITTER LE JEU : une
 *  application plus ancienne, sans pont, ne montre pas un bouton mort. */
export function pontApplication(fenetre: object): PontApplication | null {
  const pont = (fenetre as { sujet21Application?: unknown }).sujet21Application
  if (pont && typeof (pont as PontApplication).quitte === 'function') return pont as PontApplication
  return null
}
