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

/** Le jeu tourne-t-il DÉJÀ dans l'application ? Elle le sert par son
 *  protocole maison (sujet21://jeu/) : là, proposer de la télécharger
 *  n'aurait pas de sens. */
export function dansApplication(protocole: string): boolean {
  return protocole === 'sujet21:'
}

/** Ce que l'application pose sur la page (essais/electron/app/preload.js,
 *  par contextBridge). Absent dans un navigateur. */
export interface PontApplication {
  quitte(): void
}

/** Le pont de l'application, s'il est là et complet ; sinon null. C'est
 *  sa présence, pas le protocole, qui décide de QUITTER LE JEU : une
 *  application plus ancienne, sans pont, ne montre pas un bouton mort. */
export function pontApplication(fenetre: object): PontApplication | null {
  const pont = (fenetre as { sujet21Application?: unknown }).sujet21Application
  if (pont && typeof (pont as PontApplication).quitte === 'function') return pont as PontApplication
  return null
}
