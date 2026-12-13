import sys
f, version = sys.argv[1], sys.argv[2]
s = open(f).read()
def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: sys.exit(f"{version}: {c} occurrences de {a[:70]!r}")
    s = s.replace(a, b)

# le sélecteur de calque
rep("""// ---------------------------------------------------------------------------
// LE TEMPS
""", """// LES CALQUES (export pour le montage) : on ne peint qu'une couche à la fois
export type Calque = 'tout' | 'fond' | 'images' | 'cadres' | 'effets' | 'texte'
let CALQUE: Calque = 'tout'
export function choisisCalque(c: Calque): void {
  CALQUE = c
}
const vois = (c: Calque): boolean => CALQUE === 'tout' || CALQUE === c

// ---------------------------------------------------------------------------
// LE TEMPS
""")
# cadre vide pointillé
rep("""  if (tl < 0 && !plein) {
    // pas encore entrée : le cadre vide, crayonné
    g.save()""", """  if (tl < 0 && !plein) {
    if (!vois('cadres')) return
    // pas encore entrée : le cadre vide, crayonné
    g.save()""")
# image de la case
case_fond = "  g.fillStyle = '#030710'\n  g.fillRect(b[0], b[1], b[2], b[3])\n  if (c.nuit) {" if version=='sf' else "  g.fillStyle = '#05070a'\n  g.fillRect(b[0], b[1], b[2], b[3])\n  if (c.nuit) {"
rep(case_fond, "  if (vois('images')) {\n" + case_fond)
if version == 'sf':
    rep("""  // des lignes de balayage très fines : une image vue sur un écran de bord
  if (!plein) {""", """  }
  // des lignes de balayage très fines : une image vue sur un écran de bord
  if (!plein && vois('images')) {""")
    rep("  if (c.entree === 'coupe' && tl < 0.35) {", "  if (c.entree === 'coupe' && tl < 0.35 && vois('effets')) {")
    rep("  if (balai >= 0) {", "  if (balai >= 0 && vois('effets')) {")
    rep("  cadreSF(g, c, c.entree === 'fondu' ? lisse(e) : 1, t)", "  if (vois('cadres')) cadreSF(g, c, c.entree === 'fondu' ? lisse(e) : 1, t)")
    # fond SF : grille = fond, bandeau = cadres
    rep("""  const noir = page.fond === 'noir'
  g.save()
  const v =""", """  const noir = page.fond === 'noir'
  g.save()
  if (vois('fond')) {
  const v =""")
    rep("""  if (noir) {
    g.restore()
    return
  }
  // le bandeau""", """  }
  if (noir || !vois('cadres')) {
    g.restore()
    return
  }
  // le bandeau""")
    rep("""  g.fillStyle = '#030710'
  g.fillRect(0, 0, W, H)
  const s = W / cam[2]""", """  g.clearRect(0, 0, W, H)
  if (vois('fond')) {
    g.fillStyle = '#030710'
    g.fillRect(0, 0, W, H)
  }
  const s = W / cam[2]""")
else:
    rep("""  // la coupe franche : un éclair blanc d'une image sur la case
  if (c.entree === 'coupe' && tl < 0.12) {""", """  }
  // la coupe franche : un éclair blanc d'une image sur la case
  if (c.entree === 'coupe' && tl < 0.12 && vois('effets')) {""")
    rep("""  if (plein) return
  // le trait d'encre du cadre
  g.save()""", """  if (plein || !vois('cadres')) return
  // le trait d'encre du cadre
  g.save()""")
    rep("""  g.fillStyle = page.fond === 'papier' || page.fond === undefined ? '#ebe2cc' : '#000'
  g.fillRect(0, 0, W, H)""", """  g.clearRect(0, 0, W, H)
  g.fillStyle = page.fond === 'papier' || page.fond === undefined ? '#ebe2cc' : '#000'
  if (vois('fond')) g.fillRect(0, 0, W, H)""")
    rep("  if (page.fond !== 'noir' && page.fond !== 'plein') {\n    // le papier", "  if (page.fond !== 'noir' && page.fond !== 'plein' && vois('fond')) {\n    // le papier")

# transitions : les surcouches ne vont qu'au calque des effets
T = s.index('function transition(')
E = s.index('// LE RENDU')
tr = s[T:E]
def trep(a, b, n=1):
    global tr
    c = tr.count(a)
    if c != n: sys.exit(f"{version} transition: {c} occurrences de {a[:70]!r}")
    tr = tr.replace(a, b)
trep("      g.fillStyle = `rgba(234, 246, 250, ${1 - q})`\n      g.fillRect(0, 0, W, H)", "      g.fillStyle = `rgba(234, 246, 250, ${1 - q})`\n      if (vois('effets')) g.fillRect(0, 0, W, H)")
if version == 'sf':
    trep("      for (const cote of [0, 1]) {\n        const x = cote ? W - l : 0", "      for (const cote of vois('effets') ? [0, 1] : []) {\n        const x = cote ? W - l : 0")
    trep("      if (k > 0.97) {", "      if (k > 0.97 && vois('effets')) {")
    trep("      g.drawImage(apres, W * (1 - q), 0)\n      g.save()", "      g.drawImage(apres, W * (1 - q), 0)\n      if (vois('effets')) {\n      g.save()")
    trep("      g.fillRect(W * (1 - q) - 2, 0, 3, H)\n      g.restore()\n", "      g.fillRect(W * (1 - q) - 2, 0, 3, H)\n      g.restore()\n      }\n")
    trep("      for (let i = 0; i < n; i++) {\n        const loc = ferme", "      for (let i = 0; i < (vois('effets') ? n : 0); i++) {\n        const loc = ferme")
    trep("          if (loc < 1) {", "          if (loc < 1 && vois('effets')) {")
    trep("      g.fillStyle = '#0a1420'\n      g.fill('evenodd')", "      g.fillStyle = '#0a1420'\n      if (vois('effets')) g.fill('evenodd')")
    trep("      for (let i = 0; i < 8; i++) {\n        const a = rot", "      for (let i = 0; i < (vois('effets') ? 8 : 0); i++) {\n        const a = rot")
else:
    # tourne : ombre et revers
    trep("      const lr = Math.max(0, W - xf) * 0.5 // la largeur du revers\n      g.save()", "      const lr = Math.max(0, W - xf) * 0.5 // la largeur du revers\n      if (!vois('effets')) break\n      g.save()")
    trep("      g.fillStyle = 'rgba(0,0,0,0.35)'\n      g.fillRect(W * (1 - q) - 18, 0, 18, H)", "      g.fillStyle = 'rgba(0,0,0,0.35)'\n      if (vois('effets')) g.fillRect(W * (1 - q) - 18, 0, 18, H)")
    trep("      for (let i = 0; i < n; i++) {\n        const loc = ferme", "      for (let i = 0; i < (vois('effets') ? n : 0); i++) {\n        const loc = ferme")
    trep("        g.strokeStyle = '#f3ecda'\n        g.lineWidth = 5\n        g.stroke()", "        g.strokeStyle = '#f3ecda'\n        g.lineWidth = 5\n        if (vois('effets')) g.stroke()")
    trep("      g.fillStyle = '#000'\n      g.fillRect(0, 0, W, H)\n      const r = Math.hypot(W, H) * 0.52", "      g.fillStyle = '#000'\n      if (vois('effets')) g.fillRect(0, 0, W, H)\n      const r = Math.hypot(W, H) * 0.52")
s = s[:T] + tr + s[E:]

# le rendu
rep("""    if (page.transition === 'flash') {
      ga.fillStyle = '#eaf6fa'
      ga.fillRect(0, 0, W, H)
    }""", """    if (page.transition === 'flash') {
      ga.clearRect(0, 0, W, H)
      ga.fillStyle = '#eaf6fa'
      if (vois('effets')) ga.fillRect(0, 0, W, H)
    }""")
rep("""  if (flash) {
    // un blanc""", """  if (flash && CALQUE === 'effets') {
    // seul sur son calque, le blanc ne peut s'ajouter à l'image : on pose
    // l'opacité qu'aurait l'addition puis le recouvrement
    const d0 = h.debuts[i]
    const k = (t - d0) / ((h.debuts[i + 1] ?? h.total) - d0)
    const a1 = lisse(k * 1.4) * 0.9
    const a2 = lisse((k - 0.35) / 0.4)
    g.fillStyle = `rgba(234, 246, 250, ${1 - (1 - a1) * (1 - a2)})`
    g.fillRect(0, 0, W, H)
  } else if (flash && CALQUE === 'tout') {
    // un blanc""")
rep("  if (page.fond === 'noir' && i === 1) {", "  if (page.fond === 'noir' && i === 1 && vois('effets')) {")
rep("  if (page.transition === 'plonge' || page.fond === 'plein') return\n", "  if (page.transition === 'plonge' || page.fond === 'plein' || !vois('texte')) return\n")
# horaire des textes, pour les sous-titres et la découpe des plans
s += """
/** Les blocs de texte, en temps absolu : début, fin, texte (pour le .srt
 *  et la découpe des plans de la piste des textes). */
export function blocsBD(cine: CinematiqueDef, pages: PageBD[] = PAGES_OUVERTURE): { debut: number; fin: number; texte: string; temps: number }[] {
  const h = horaireBD(cine)
  const out: { debut: number; fin: number; texte: string; temps: number }[] = []
  cine.planches.forEach((p, i) => {
    if (!p.texte) return
    const page = pages[pageDuTemps(pages, i)]
    if (page.transition === 'plonge' || page.fond === 'plein') return
    const retard = i === page.de ? TRANSITION_S[page.transition] * 0.75 : 0
    const fin = h.debuts[i + 1] ?? h.total
    for (const L of lettresDuTemps(cine, i, h, retard))
      out.push({ temps: i, texte: L.mots.join(' '), debut: h.debuts[i] + L.instants[0] - 0.05, fin: L.dernier ? fin : h.debuts[i] + L.fin })
  })
  return out
}
export function pagesBD(cine: CinematiqueDef, pages: PageBD[] = PAGES_OUVERTURE): { debut: number; titre: string }[] {
  const h = horaireBD(cine)
  return pages.map((p, n) => ({ debut: h.debuts[p.de], titre: p.titre ?? (n === 0 ? 'PROLOGUE' : 'LE VOLUME') }))
}
"""
open(f, 'w').write(s)
print(version, 'ok')
