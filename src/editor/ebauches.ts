// LES ÉBAUCHES : des tableaux d'étude livrés AVEC l'éditeur, à ouvrir d'un
// clic pour les retoucher.
//
// Pourquoi une liste à part, et pas la bibliothèque ni les livrés : la
// bibliothèque EST la séquence de l'expédition, et un tableau livré se joue
// même sans y figurer (en fin de séquence). Une ébauche, elle, n'est pas
// encore un tableau du jeu : elle a passé le solveur une fois, sur un geste
// scripté, pas l'épreuve d'une main. Ici elle ne se joue nulle part tant que
// le concepteur ne l'a pas ouverte, retouchée, puis ENREGISTRÉE — c'est ce
// geste, et lui seul, qui la fait entrer dans la bibliothèque.
//
// Le fichier d'une ébauche est un tableau ordinaire (le format de l'export) :
// le retirer d'ici quand il est devenu un vrai tableau ne casse rien.
import alambic from './ebauches/alambic.json'
import carrousel from './ebauches/carrousel.json'
import entonnoir from './ebauches/entonnoir.json'
import gouttiere from './ebauches/gouttiere.json'
import gue from './ebauches/gue.json'
import orbite from './ebauches/orbite.json'
import tremplin from './ebauches/tremplin.json'

export interface Ebauche {
  cle: string
  nom: string
  /** ce qu'elle met en jeu, en trois mots — lu sous le nom dans la liste */
  dit: string
  /** ce que l'essai au solveur a donné : la part du corps arrivée au sas sur
   *  un geste scripté. Un repère pour savoir d'où l'on part, pas une note. */
  mesure: string
  tableau: unknown
}

export const EBAUCHES: readonly Ebauche[] = [
  { cle: 'gouttiere', nom: 'La gouttière', dit: 'liquide · demi-lune de paroi', mesure: '44 % au sas en deux poussées', tableau: gouttiere },
  { cle: 'tremplin', nom: 'Le tremplin', dit: 'liquide · rampe hydrophobe', mesure: '45 à 62 % au sas en une poussée', tableau: tremplin },
  { cle: 'gue', nom: 'Le gué des étoiles', dit: 'liquide · vide', mesure: '78 % au sas en une poussée de 2 s', tableau: gue },
  { cle: 'carrousel', nom: 'Le carrousel', dit: 'liquide · courants', mesure: '49 % au sas après un tour et une poussée', tableau: carrousel },
  { cle: 'orbite', nom: 'L’orbite', dit: 'liquide · puits de gravité', mesure: '55 % au sas après un tour et une accélération', tableau: orbite },
  { cle: 'entonnoir', nom: 'L’entonnoir', dit: 'glace · rideau', mesure: '81 % au sas, un ricochet', tableau: entonnoir },
  { cle: 'alambic', nom: 'L’alambic', dit: 'gaz · chaudière, évent, membrane', mesure: '23 % au sas, un dash', tableau: alambic },
]
