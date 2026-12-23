// Le CATALOGUE des images livrées avec le jeu : tout ce qui dort dans
// public/assets — textures de surfaces, planches de cinématiques, décors,
// fonds, objets. La bibliothèque d'images les présente à côté des visuels
// importés, pour qu'un concepteur voie d'un seul écran TOUT ce dont il
// dispose (et puisse réemployer un décor existant dans une planche).
//
// La liste n'est pas tenue à la main : Vite énumère le dossier à la
// compilation (import.meta.glob ne lit que les CLÉS, aucune image n'est
// embarquée deux fois — elles sont déjà servies telles quelles depuis
// public/). Déposer un fichier suffit à le voir apparaître ; rien ne peut
// manquer au catalogue, et rien n'y traîne après une suppression.

export interface AssetLivre {
  url: string
  nom: string
  rubrique: string
  /** son alpha est un RELIEF, pas une transparence (reliefDansAlpha) */
  relief: boolean
}

/** Les surfaces dont la couche alpha porte le RELIEF (docs/assets-ia.md §37 :
 *  le mur, la seconde paroi, les deux matières, l'atlas des habillages) — le
 *  shader l'y lit comme une hauteur. Montrées telles quelles, elles
 *  paraîtraient trouées : la cire est presque à zéro sous ses perles, le fond
 *  des joints à zéro. La galerie les montre donc SANS leur alpha. */
export function reliefDansAlpha(url: string): boolean {
  const f = url.slice(url.lastIndexOf('/') + 1)
  // les deux matières (phile, phobe) sont revenues aux images en ligne,
  // opaques (le concepteur, 15/11)
  return /^(wall|wall-a|paroi-atlas)\.webp$/.test(f)
}

/** L'ordre des rubriques : celui du regard d'un concepteur — d'abord ce
 *  qu'on met en scène, ensuite ce dont la cuve est faite, puis le lointain. */
export const RUBRIQUES = [
  'Cinématiques — planches',
  'Surfaces & matériaux',
  'Zones d’état',
  'Machinerie & décalques',
  'Méta & commerce',
  'Cérémonie station',
  'Avaries — stations',
  'Codex — aperçus',
  'Multi',
  'Serre & cultures',
  'Coque & fonds',
  'Objets & emblèmes',
  'Autres',
] as const

// Les noms lisibles des images connues ; le reste est déduit du fichier.
const NOMS: Record<string, string> = {
  'wall.webp': 'Paroi',
  'wall-a.webp': 'Paroi (seconde)',
  'paroi-atlas.webp': 'Atlas des habillages de paroi (4×2)',
  'phile.webp': 'Surface hydrophile',
  'phobe.webp': 'Surface hydrophobe',
  'legende-surfaces.webp': 'Légende — pastilles du mur et des deux matières (opaques)',
  'conduite-atlas.webp': 'Conduite d’ammoniac (tronçon, bride, joint, givre du sol)',
  'chaudiere-atlas.webp': 'Chaleurs : la chaudière (rampe, bout, joint, brûleur, compacte, sol chauffé) et le surchauffeur (tube de verre, tête, dôme)',
  'filtres-atlas.webp': 'Filtres : la grille de l’évent et le rideau lamellaire (de face : tronçon à lanières, montant ; d’en haut : rail, chapeau)',
  'sponge-dry.webp': 'Éponge sèche',
  'sponge-wet.webp': 'Éponge gorgée',
  'zone-hublot.webp': 'Zone — hublot fendu (glace)',
  'zone-conduite.webp': 'Zone — conduite rompue (vapeur)',
  'zone-buses.webp': 'Zone — rampe de buses (liquide)',
  'decal-tuyaux.webp': 'Décalque — tuyaux',
  'decal-vanne.webp': 'Décalque — vanne',
  'decal-ecran-on.webp': 'Décalque — écran de contrôle (allumé)',
  'decal-ecran-off.webp': 'Décalque — écran de contrôle (éteint)',
  'plafond.webp': 'Plafond du reflet (vu du dessous)',
  'lampe-coursive.webp': 'Luminaire — lampe de coursive (lampe ronde)',
  'lampe-cable.webp': 'Luminaire — une maille de son câble',
  'lampe-tube.webp': 'Luminaire — tube nu (bandeau)',
  'lampe-applique.webp': 'Luminaire — applique, néon court à réflecteur (lampe ronde orientée)',
  'lampe-reglette.webp': 'Luminaire — réglette à réflecteur (bandeau orienté)',
  'iris.webp': 'Sas — iris mécanique',
  'hull.webp': 'Coque de la cuve',
  'tank-bg.webp': 'Fond de cuve',
  'stars.webp': 'Ciel étoilé (proche)',
  'stars-far.webp': 'Ciel étoilé (lointain, station)',
  'ciel.webp': 'Plaque de ciel — la Voie lactée, à la taille de sa source (tools/ciel/prepare-plaque.py)',
  'terre.webp': 'La Terre vue de l’ISS — le jour en RVB, les villes dans l’alpha inversé (tools/ciel/prepare-terre.py)',
  'ciel-etoiles.webp': 'Les étoiles du fond commun (hub, tableaux, carte) — la plaque ESO réduite à ses étoiles les plus vives, 1466 × 824 (tools/ciel/prepare-etoiles.py)',
  'terre-jour.webp': 'La Terre du fond commun sur la carte de la station — terre.webp sans son alpha de villes, 2048 × 1024 (carteNeo/terre.ts)',
  'nebuleuse-1.webp': 'La nébuleuse de la supernova, étape 1 : lointaine (tools/ciel/prepare-nebuleuse.py)',
  'nebuleuse-2.webp': 'La nébuleuse de la supernova, étape 2 : plus proche (tools/ciel/prepare-nebuleuse.py)',
  'nebuleuse-3.webp': 'La nébuleuse de la supernova, étape 3 : très proche (tools/ciel/prepare-nebuleuse.py)',
  'home.webp': 'Fiche — illustration d’accueil',
  'card-galerie.webp': 'Carton de journal — la galerie noyée',
  'fiole-pleine.webp': 'Fiole pleine (semblable)',
  'fiole-vide.webp': 'Fiole vide (semblable)',
  'badge.webp': 'Badge du protocole',
  // LA SERRE (niveau serre) — les prompts vivent dans docs/assets-ia.md ;
  // déposer le fichier sous ce nom suffit à le voir arriver bien nommé
  'serre-roquette.webp': 'Serre — bac de roquette',
  'serre-ble-nain.webp': 'Serre — blé nain',
  'serre-tomates.webp': 'Serre — colonne de tomates',
  'serre-rampe.webp': 'Serre — gouttière et barre horticole',
  'serre-rampe-a.webp': 'Serre — gouttière et barre horticole (seconde)',
  // LE MÉTA (commerce, banc, marchand, éclats) — prompts en § 15 de
  // docs/assets-ia.md ; déposer le fichier sous ce nom suffit
  'meta-alcove.webp': 'Méta — alcôve d’étal',
  'meta-banc.webp': 'Méta — pupitre du banc des mémoires',
  'meta-automate.webp': 'Méta — l’automate de l’Économat (marchand du condensat)',
  'meta-aine.webp': 'Méta — l’Aîné, Sujet 1 (marchand de la mémoire)',
  'sas-raccord.webp': 'Sas de raccord (col vertical)',
  'sas-raccord-v.webp': 'Sas de raccord (quart de tour)',
  // LES PORTES de l'éditeur — rendues dans Blender (tools/images/blender/porte_blindee.py)
  'porte-blindee.webp': 'Porte blindée — dessus, sabot, face et fente au sol (atlas)',
  'meta-eclat.webp': 'Méta — éclat de mémoire',
  'meta-icones.webp': 'Méta — planche d’icônes (4×2)',
  // L'ARBRE DES MÉMOIRES (public/assets/arbre) — rendu dans Blender
  // (tools/images/blender/arbre*.py, puis tools/images/arbre_planches.py)
  'alveoles.webp': 'Arbre des mémoires — planche des alvéoles, look « cuve » (6×3)',
  'plateau.webp': 'Arbre des mémoires — le plateau, look « cuve »',
  'da-goutte.webp': 'Arbre des mémoires — plateau, look « dans la goutte »',
  'n-goutte.webp': 'Arbre des mémoires — nœuds, look « dans la goutte »',
  'da-relief.webp': 'Arbre des mémoires — plateau, look « vu du ciel »',
  'n-relief.webp': 'Arbre des mémoires — nœuds, look « vu du ciel »',
  'da-planche.webp': 'Arbre des mémoires — plateau, look « planche de labo »',
  'n-planche.webp': 'Arbre des mémoires — nœuds, look « planche de labo »',
  'da-verrerie.webp': 'Arbre des mémoires — plateau, look « verrerie »',
  'n-verrerie.webp': 'Arbre des mémoires — nœuds, look « verrerie »',
  'cadre.webp': 'Arbre des mémoires — cadre de la fiche',
  'pupitre.webp': 'Arbre des mémoires — tôle du pupitre',
  // LA CÉRÉMONIE STATION — rendue dans Blender (docs/assets-ia.md § 36)
  'ceremonie-icones.webp': 'Cérémonie — planche d’icônes (7×4)',
  'ceremonie-sceaux.webp': 'Cérémonie — sceaux de rang et de module (3×2)',
  'ceremonie-bonbonne-dos.webp': 'Cérémonie — bonbonne (dos)',
  'ceremonie-bonbonne-verre.webp': 'Cérémonie — bonbonne (verre)',
  'ceremonie-reserve-dos.webp': 'Cérémonie — bocal de réserve (dos)',
  'ceremonie-reserve-verre.webp': 'Cérémonie — bocal de réserve (verre)',
  'ceremonie-maitrise-dos.webp': 'Cérémonie — colonne de maîtrise (dos)',
  'ceremonie-maitrise-verre.webp': 'Cérémonie — colonne de maîtrise (verre)',
  'ceremonie-anneau.webp': 'Cérémonie — anneau de palier (intact, brisé)',
  'instruments-icones.webp': 'Cérémonie — planche des instruments et contreparties (8×5)',
  // LES ICÔNES PEINTES (docs/assets-ia.md §23) : le cycle des états et les
  // trophées, rendus dans Blender — noms imposés par iconesPeintes.ts
  'cycle-icones.webp': 'Icônes — cycle des états et transformations (4×3)',
  'trophees-icones.webp': 'Icônes — trophées (4×2)',
  'fin-capsule.webp': 'Fin — la bonbonne scellée part en capsule',
  'fin-fiole-brisee.webp': 'Fin — l’échantillon perdu, la fiole brisée',
  // les illustrations du tableau des avaries (public/assets/avaries/<id>.webp),
  // une par station de reparations.ts — la même image éteinte ou allumée
  'eclairage.webp': 'Avarie — réseau d’éclairage',
  'table-depart.webp': 'Avarie — table de départ',
  'mur-records.webp': 'Avarie — mur des records',
  'bac-sable.webp': 'Avarie — bac d’essai',
  'distillateur.webp': 'Avarie — distillateur de primes',
  'aile-endormis.webp': 'Avarie — aile des endormis',
  'passerelle-4.webp': 'Avarie — passerelle du secteur 4',
  // LES STATIONS DU HUB — rendues dans Blender (tools/images/blender/
  // hub_stations.py), des décalques que l'admin pose dans l'éditeur ; à ne
  // pas confondre avec les illustrations ci-dessus (même station, dossier
  // avaries/, vue en perspective pour l'écran)
  'hub-eclairage.webp': 'Hub — réseau d’éclairage',
  'hub-table-depart.webp': 'Hub — table de départ',
  'hub-mur-records.webp': 'Hub — mur des records',
  'hub-bac-sable.webp': 'Hub — bac d’essai',
  'hub-distillateur.webp': 'Hub — distillateur de primes',
  'plafond-hub.webp': 'Plafond du reflet — le hub',
}

/** La rubrique d'un fichier, d'après son chemin. Tout finit classé : ce qui
 *  n'entre dans aucune règle tombe dans « Autres » plutôt que d'être perdu. */
export function rubriqueDe(url: string): string {
  const f = url.slice(url.lastIndexOf('/') + 1)
  if (url.includes('/cine/')) return 'Cinématiques — planches'
  // les sous-dossiers des écrans : leurs images se nomment par un id du
  // jeu (« eclairage.webp »), aucune règle de préfixe ne les attraperait —
  // le dossier fait foi, sinon elles tombaient dans « Autres »
  if (url.includes('/avaries/')) return 'Avaries — stations'
  if (url.includes('/codex/')) return 'Codex — aperçus'
  // les images du MULTI (le stade du hockey) : leur dossier fait foi
  if (url.includes('/multi/')) return 'Multi'
  // les nébuleuses des quatre ciels (render/cielEtapes.ts) : leur dossier
  // fait foi, comme pour les autres sous-dossiers
  if (url.includes('/ciel/')) return 'Coque & fonds'
  // les planches des scènes de la serre (le drone, le bras : serreScenes.ts)
  // se nomment par la scène, pas « serre-… » : sans cette règle, elles
  // tombaient dans « Autres » le jour de leur livraison
  if (url.includes('/serre-scenes/')) return 'Serre & cultures'
  // les rendus de l'arbre des mémoires (src/arbre) : « plateau », « cadre »,
  // « da-goutte »… aucun préfixe ne les attraperait — le dossier fait foi
  if (url.includes('/arbre/')) return 'Méta & commerce'
  if (/^(wall|paroi|phile|phobe|conduite|chaudiere|filtres|sponge|legende-surfaces)/.test(f))
    return 'Surfaces & matériaux'
  if (f.startsWith('zone-')) return 'Zones d’état'
  if (f.startsWith('serre-')) return 'Serre & cultures'
  if (f.startsWith('meta-')) return 'Méta & commerce'
  // les planches, objets et scènes de fin rendus pour la cérémonie : leurs
  // noms sont un contrat (iconesStation.ts, ceremonieObjets.ts) ; sans cette
  // règle, chacune tombait dans « Autres » à sa livraison
  if (/^(ceremonie-|instruments-icones|fin-)/.test(f)) return 'Cérémonie station'
  if (f.startsWith('sas-')) return 'Coque & fonds'
  // les pièces du hub sont des décalques comme la vanne : sans cette règle,
  // elles tombaient dans « Autres » le jour de leur livraison
  if (
    f.startsWith('decal-') ||
    f.startsWith('hub-') ||
    f.startsWith('iris') ||
    f.startsWith('lampe-') ||
    f.startsWith('porte-') ||
    f.startsWith('plafond')
  )
    return 'Machinerie & décalques'
  if (/^(hull|coque-|coque2d-|tank-bg|stars|ciel|terre|etoiles|home|card-)/.test(f)) return 'Coque & fonds'
  // les deux planches d'icônes peintes : sans cette règle, chacune tombait
  // dans « Autres » le jour de sa livraison
  if (/^(fiole|badge|cycle-icones|trophees-icones)/.test(f)) return 'Objets & emblèmes'
  return 'Autres'
}

/** Le nom lisible : celui du dictionnaire, sinon le fichier déguisé en titre
 *  (« ouverture-2.webp » → « Ouverture 2 »). */
export function nomDe(url: string): string {
  const f = url.slice(url.lastIndexOf('/') + 1)
  if (NOMS[f]) return NOMS[f]
  const nu = f.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')
  return nu.charAt(0).toUpperCase() + nu.slice(1)
}

// Les clés du glob suffisent : Vite les résout à la compilation, sans
// importer une seule image (elles sont servies depuis public/).
const FICHIERS = import.meta.glob(
  '../../public/assets/**/*.{webp,png,jpg,jpeg,avif,svg,gif}',
)

/** Toutes les images livrées, classées par rubrique puis par nom. */
export function assetsLivres(): AssetLivre[] {
  const out: AssetLivre[] = []
  for (const chemin of Object.keys(FICHIERS)) {
    const i = chemin.indexOf('/public/')
    const url = i >= 0 ? chemin.slice(i + '/public'.length) : chemin
    out.push({ url, nom: nomDe(url), rubrique: rubriqueDe(url), relief: reliefDansAlpha(url) })
  }
  const rang = (r: string): number => {
    const i = (RUBRIQUES as readonly string[]).indexOf(r)
    return i < 0 ? RUBRIQUES.length : i
  }
  return out.sort(
    (a, b) =>
      rang(a.rubrique) - rang(b.rubrique) || a.nom.localeCompare(b.nom, 'fr'),
  )
}
