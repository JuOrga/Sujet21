// LE PONT : la physique du jeu web (TypeScript) traduite en C++ pour Godot.
//
// POURQUOI UN TRADUCTEUR ET PAS UNE RÉÉCRITURE. La physique du jeu — le
// liquide, les parois, les lasers, les portes, les gestes de l'arbre — fait
// des milliers de lignes réglées au fil de mois d'essais. Réécrite à la main,
// elle dériverait au premier correctif du jeu web, et les salles dessinées
// pour l'une ne se finiraient plus dans l'autre. Ici le TypeScript RESTE la
// source : on relance `node traduit.cjs`, et les deux versions ont la même
// physique (parite.sh le vérifie nombre par nombre).
//
// Ce qui se traduit : le sous-ensemble du langage que ces fichiers emploient.
// Une tournure inconnue arrête la traduction avec son fichier et sa ligne —
// jamais de C++ deviné en silence.
const path = require('path')
const fs = require('fs')
const RACINE = path.resolve(__dirname, '../..')
const ts = require(require.resolve('typescript', { paths: [RACINE] }))
const ENTREE = path.join(__dirname, 'partie.ts')
const SORTIE = process.argv[2] || path.join(__dirname, '../extension/src/genere.hpp')
const SK = ts.SyntaxKind
const TF = ts.TypeFlags

const cfg = ts.readConfigFile(path.join(RACINE, 'tsconfig.json'), ts.sys.readFile).config
const opts = ts.parseJsonConfigFileContent(cfg, ts.sys, RACINE).options
const prog = ts.createProgram([ENTREE], { ...opts, noEmit: true, strict: true })
const ck = prog.getTypeChecker()

const erreurs = []
function lieu(n) {
  const s = n.getSourceFile()
  const p = s.getLineAndCharacterOfPosition(n.getStart())
  return `${path.relative(RACINE, s.fileName)}:${p.line + 1}`
}
function err(n, m) {
  erreurs.push(`${lieu(n)} : ${m} — ${n.getText().slice(0, 90).replace(/\s+/g, ' ')}`)
  return '/*ERREUR*/'
}

// ---- 1. ce qui est atteint depuis l'entrée ---------------------------------
const resout = (sym) => (sym && sym.flags & ts.SymbolFlags.Alias ? ck.getAliasedSymbol(sym) : sym)
const chezNous = (d) => { const f = d.getSourceFile().fileName; return !f.includes('node_modules') && !/\/lib\.[^/]*\.d\.ts$/.test(f) && !f.endsWith('.d.ts') }
const EXCLUS = new Set(['NoyauxWasm'])
const fonctions = new Map(), classes = new Map(), constantes = new Map() // symbole → déclaration
const ordreConst = []
const vus = new Set()
function visiteDecl(sym) {
  sym = resout(sym)
  if (!sym || vus.has(sym)) return
  const d = sym.valueDeclaration
  if (!d || !chezNous(d)) return
  if (ts.isFunctionDeclaration(d)) { vus.add(sym); fonctions.set(sym, d); parcourt(d) }
  else if (ts.isClassDeclaration(d)) { vus.add(sym); classes.set(sym, d); parcourt(d) }
  else if (ts.isVariableDeclaration(d) && ts.isSourceFile(d.parent.parent.parent)) { vus.add(sym); parcourt(d); constantes.set(sym, d); ordreConst.push(sym) }
}
function parcourt(n) {
  ts.forEachChild(n, function v(c) {
    if (ts.isTypeNode(c) && !ts.isExpressionWithTypeArguments(c)) return
    if (ts.isIdentifier(c)) {
      let s = ck.getSymbolAtLocation(c)
      if (c.parent && ts.isShorthandPropertyAssignment(c.parent)) s = ck.getShorthandAssignmentValueSymbol(c.parent)
      if (s) visiteDecl(s)
    }
    ts.forEachChild(c, v)
  })
}
const src = prog.getSourceFile(ENTREE)
for (const s of ck.getExportsOfModule(ck.getSymbolAtLocation(src))) visiteDecl(s)
const unites = [...fonctions.values(), ...classes.values(), ...constantes.values()]

// ---- 2. les familles d'objets ----------------------------------------------
// TypeScript compare les formes, C++ les noms. Deux types d'objets entre
// lesquels une valeur circule deviennent la MÊME struct.
const pere = new Map()
function racine(s) { while (pere.get(s) !== undefined && pere.get(s) !== s) s = pere.get(s); return s }
const typesDe = new Map() // symbole → [types]
const TABLEAUX_TYPES = { Float32Array: 'float', Int32Array: 'int32_t', Uint8Array: 'uint8_t', Int8Array: 'int8_t', Float64Array: 'double' }
function nonNul(t) {
  if (t.flags & TF.Union) {
    const l = t.types.filter((x) => !(x.flags & (TF.Undefined | TF.Null | TF.Void)))
    return l
  }
  if (t.flags & TF.TypeParameter) { const c = ck.getBaseConstraintOfType(t); return c ? nonNul(c) : [] }
  return [t]
}
function peutManquer(t) { return !!(t.flags & (TF.Undefined | TF.Null)) || !!(t.flags & TF.Union && t.types.some((x) => x.flags & (TF.Undefined | TF.Null))) }
function sorteObjet(t) {
  // 'tableau' | 'typé' | 'set' | 'map' | 'weak' | 'gen' | 'fn' | 'classe' | 'struct' | 'objet'
  if (t.flags & TF.NonPrimitive) return 'objet'
  if (t.flags & TF.Intersection) return 'struct'
  const nom = t.symbol && t.symbol.name
  if (ck.isTupleType(t) || ck.isArrayType(t)) return 'tableau'
  if (nom && TABLEAUX_TYPES[nom]) return 'typé'
  if (nom === 'Set' || nom === 'ReadonlySet') return 'set'
  if (nom === 'Map' || nom === 'ReadonlyMap') return 'map'
  if (nom === 'WeakMap') return 'weak'
  if (nom === 'Generator' || nom === 'IterableIterator') return 'gen'
  if (t.symbol && t.symbol.flags & ts.SymbolFlags.Class) return 'classe'
  if (t.getCallSignatures().length && !t.getProperties().length) return 'fn'
  return 'struct'
}
function elemDe(t) {
  if (ck.isTupleType(t)) return ck.getTypeArguments(t)
  return ck.getTypeArguments(t)
}
function membresStruct(t) { // un type struct → les symboles de type qui le composent
  if (t.aliasSymbol && ['Partial', 'Readonly', 'Required'].includes(t.aliasSymbol.name)) return nonNul(t.aliasTypeArguments[0]).flatMap(membresStruct)
  if (t.flags & TF.Intersection) return t.types.flatMap(membresStruct)
  return t.symbol ? [[t.symbol, t]] : []
}
function note(s, t) {
  if (!pere.has(s)) { pere.set(s, s); typesDe.set(s, []) }
  const l = typesDe.get(s)
  if (!l.includes(t)) l.push(t)
}
const unisVus = new Set()
function unit(a, b, prof = 0) {
  if (!a || !b || a === b || prof > 6) return
  const cle = a.id + ':' + b.id
  if (unisVus.has(cle)) return
  unisVus.add(cle)
  for (const x of nonNul(a)) for (const y of nonNul(b)) {
    if (!((x.flags | y.flags) & (TF.Object | TF.Intersection)) || !(x.flags & (TF.Object | TF.Intersection)) || !(y.flags & (TF.Object | TF.Intersection))) continue
    const sx = sorteObjet(x), sy = sorteObjet(y)
    if (sx !== sy) continue
    if (sx === 'struct') {
      const mx = membresStruct(x), my = membresStruct(y)
      for (const [s, t] of [...mx, ...my]) note(s, t)
      const tous = [...mx, ...my]
      for (let i = 1; i < tous.length; i++) { const r0 = racine(tous[0][0]), r1 = racine(tous[i][0]); if (r0 !== r1) pere.set(r1, r0) }
      for (const p of x.getProperties()) { const q = y.getProperty(p.name); if (q) unit(typeProp(p), typeProp(q), prof + 1) }
    } else if (sx === 'tableau' || sx === 'set' || sx === 'map' || sx === 'weak' || sx === 'gen') {
      const ex = elemDe(x), ey = elemDe(y)
      if (sx === 'tableau') { for (const u of ex) for (const v of ey) unit(u, v, prof + 1) }
      else for (let i = 0; i < Math.min(ex.length, ey.length); i++) unit(ex[i], ey[i], prof + 1)
    } else if (sx === 'fn') {
      const fx = x.getCallSignatures()[0], fy = y.getCallSignatures()[0]
      unit(fx.getReturnType(), fy.getReturnType(), prof + 1)
      const px = fx.getParameters(), py = fy.getParameters()
      for (let i = 0; i < Math.min(px.length, py.length); i++) unit(typeProp(px[i]), typeProp(py[i]), prof + 1)
    }
  }
}
function typeProp(p) { return ck.getTypeOfSymbol(p) }
function balaieTypes(n) {
  ;(function v(c) {
    if (ts.isMethodDeclaration(c) && c.name.text === 'copiePourPrevision') return
    if (ts.isTypeNode(c)) { const t = ck.getTypeAtLocation(c); touche(t); return }
    if (ts.isExpression(c)) {
      const t = ck.getTypeAtLocation(c)
      touche(t)
      const k = ts.isSpreadElement(c) ? null : ck.getContextualType(c)
      if (k) unit(k, t)
      if (ts.isBinaryExpression(c) && [SK.EqualsToken, SK.QuestionQuestionToken, SK.BarBarToken].includes(c.operatorToken.kind)) {
        unit(ck.getTypeAtLocation(c.left), ck.getTypeAtLocation(c.right))
        unit(t, ck.getTypeAtLocation(c.right)); unit(t, ck.getTypeAtLocation(c.left))
      }
      if (ts.isConditionalExpression(c)) { unit(t, ck.getTypeAtLocation(c.whenTrue)); unit(t, ck.getTypeAtLocation(c.whenFalse)) }
      if (ts.isAsExpression(c)) unit(t, ck.getTypeAtLocation(c.expression))
      if (ts.isArrayLiteralExpression(c)) for (const e of c.elements) if (!ts.isSpreadElement(e)) for (const u of nonNul(t)) if (u.flags & TF.Object && sorteObjet(u) === 'tableau') for (const w of elemDe(u)) unit(w, ck.getTypeAtLocation(e))
      if (ts.isCallExpression(c)) {
        const sg = ck.getResolvedSignature(c)
        if (sg && sg.declaration && chezNous(sg.declaration)) {
          const d = sg.declaration
          c.arguments.forEach((a, i) => { const p = d.parameters && d.parameters[i]; if (p) unit(ck.getTypeAtLocation(p), ck.getTypeAtLocation(a)) })
          // un générique : son résultat est ce qu'on lui donne
          const r = ck.getSignatureFromDeclaration(d)
          if (r) unit(r.getReturnType(), t)
        }
      }
      if (ts.isObjectLiteralExpression(c)) for (const p of c.properties) if (ts.isSpreadAssignment(p) && !ts.isConditionalExpression(horsPar(p.expression))) unit(t, ck.getTypeAtLocation(p.expression))
    }
    // « as unknown as T » : l'objet change de nom, pas de mémoire
    if (ts.isAsExpression(c)) { let q = c.expression; while (ts.isAsExpression(q) || ts.isParenthesizedExpression(q)) q = q.expression; const a = ck.getTypeAtLocation(q), b = ck.getTypeAtLocation(c); touche(a); touche(b); unit(b, a) }
    if (ts.isVariableDeclaration(c) || ts.isPropertyDeclaration(c) || ts.isParameter(c)) { const t = ck.getTypeAtLocation(c); touche(t); if (c.initializer) unit(t, ck.getTypeAtLocation(c.initializer)) }
    if (ts.isReturnStatement(c) && c.expression) {
      let f = c.parent; while (f && !ts.isFunctionLike(f)) f = f.parent
      const sg = f && ck.getSignatureFromDeclaration(f)
      if (sg) unit(sg.getReturnType(), ck.getTypeAtLocation(c.expression))
    }
    ts.forEachChild(c, v)
  })(n)
}
const touches = new Set()
function touche(t, prof = 0) {
  if (!t || touches.has(t) || prof > 8) return
  touches.add(t)
  for (const u of nonNul(t)) {
    if (!(u.flags & (TF.Object | TF.Intersection))) continue
    const s = sorteObjet(u)
    if (s === 'struct') {
      const m = membresStruct(u)
      for (const [sy, ty] of m) note(sy, ty)
      for (let i = 1; i < m.length; i++) { const r0 = racine(m[0][0]), r1 = racine(m[i][0]); if (r0 !== r1) pere.set(r1, r0) }
      if (m.some(([sy]) => (sy.declarations || []).some(chezNous))) for (const p of u.getProperties()) touche(typeProp(p), prof + 1)
    } else if (['tableau', 'set', 'map', 'weak', 'gen'].includes(s)) elemDe(u).forEach((e) => touche(e, prof + 1))
    else if (s === 'fn') { const g = u.getCallSignatures()[0]; touche(g.getReturnType(), prof + 1); g.getParameters().forEach((p) => touche(typeProp(p), prof + 1)) }
  }
}
function horsPar(e) { while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isNonNullExpression(e) || (ts.isSatisfiesExpression && ts.isSatisfiesExpression(e))) e = e.expression; return e }
for (const u of unites) balaieTypes(u)

const nomStruct = new Map(), nomsPris = new Set()
function nomDe(rac) {
  if (nomStruct.has(rac)) return nomStruct.get(rac)
  const membres = [...pere.keys()].filter((s) => racine(s) === rac)
  const nommes = membres.filter((s) => !s.name.startsWith('__')).map((s) => s.name)
  // le nom le plus parlant : celui du type nommé qui a le plus de champs
  nommes.sort((a, b) => a.length - b.length)
  const gros = membres.filter((s) => !s.name.startsWith('__')).sort((a, b) => (b.members ? b.members.size : 0) - (a.members ? a.members.size : 0))[0]
  let n = gros ? 'O_' + gros.name : null
  if (!n) {
    const d = membres[0].declarations && membres[0].declarations[0]
    let q = d; while (q && !(q.name && ts.isIdentifier(q.name))) q = q.parent
    n = 'O_' + (q ? q.name.text : 'anonyme')
  }
  let m = n, k = 2
  while (nomsPris.has(m)) m = n + k++
  nomsPris.add(m); nomStruct.set(rac, m)
  return m
}
function cpp(t, n) {
  const l = nonNul(t)
  if (l.length === 0) return t.flags & TF.Void ? 'void' : 'Nul'
  if (l.length > 1 && l.every((x) => x.symbol && TABLEAUX_TYPES[x.symbol.name])) return 'auto'
  const s = new Set(l.map((x) => cpp1(x, n)))
  if (s.size > 1) { if (n) err(n, 'type mêlé : ' + [...s].join(' | ')); return [...s][0] }
  return [...s][0]
}
function cpp1(t, n) {
  if (t.flags & TF.Never) return 'Nul'
  if (t.flags & (TF.NumberLike | TF.Enum)) return 'double'
  if (t.flags & TF.BooleanLike) return 'bool'
  if (t.flags & TF.StringLike || t.flags & TF.TemplateLiteral) return 'Str'
  if (t.flags & TF.Void) return 'void'
  if (t.flags & TF.TypeParameter) { const c = ck.getBaseConstraintOfType(t); if (c) return cpp(c, n) }
  if (t.flags & (TF.Object | TF.Intersection | TF.NonPrimitive)) {
    const s = sorteObjet(t)
    switch (s) {
      case 'objet': return 'P<Rc>'
      case 'tableau': {
        const e = [...new Set(elemDe(t).map((x) => cpp(x, n)))].filter((x) => x !== 'Nul')
        if (e.length > 1) { if (n) err(n, 'tableau mêlé ' + e.join(',')) }
        return `P<Arr<${e[0] || 'Nul'}>>`
      }
      case 'typé': return `P<TA<${TABLEAUX_TYPES[t.symbol.name]}>>`
      case 'set': return `P<JSet<${cpp(elemDe(t)[0], n)}>>`
      case 'map': return `P<JMap<${cpp(elemDe(t)[0], n)}, ${cpp(elemDe(t)[1], n)}>>`
      case 'weak': return `P<WMap<${cpp(elemDe(t)[1], n)}>>`
      case 'gen': return `Gen<${cpp(elemDe(t)[0], n)}>`
      case 'fn': { const g = t.getCallSignatures()[0]; return `Fn<${cpp(g.getReturnType(), n)}(${g.getParameters().map((p) => cpp(typeProp(p), n)).join(', ')})>` }
      case 'classe': if (EXCLUS.has(t.symbol.name)) return 'P<Exclu>'; return `P<${t.symbol.name}>`
      case 'struct': {
        const m = membresStruct(t)
        if (!m.length) return 'P<Rc>'
        if (EXCLUS.has(m[0][0].name)) return 'P<Exclu>'
        for (const [sy, ty] of m) note(sy, ty)
        return `P<${nomDe(racine(m[0][0]))}>`
      }
    }
  }
  if (n) err(n, 'type inconnu ' + ck.typeToString(t))
  return 'auto'
}

// ---- 3. les entiers ---------------------------------------------------------
// Un nombre JS est un double. Mais un compteur de boucle en double coûte une
// conversion à chaque lecture de tableau : les variables et les champs dont
// TOUTES les affectations sont entières deviennent des entiers 64 bits.
const affect = new Map() // symbole → [expressions | 'non']
function ajouteAff(sym, e) { if (!sym) return; if (!affect.has(sym)) affect.set(sym, []); affect.get(sym).push(e) }
// Le même champ se présente sous plusieurs symboles (à travers « this », à
// travers un paramètre) : on les ramène à celui de sa déclaration, sans quoi
// une affectation à virgule passe inaperçue et le champ devient un entier.
const symDe = (n) => { let s = ck.getSymbolAtLocation(n); s = s && resout(s); return s && s.valueDeclaration && ts.isPropertyDeclaration(s.valueDeclaration) && s.valueDeclaration.symbol ? s.valueDeclaration.symbol : s }
function champDeClasse(sym) { const d = sym && sym.valueDeclaration; return d && ts.isPropertyDeclaration(d) && ts.isClassDeclaration(d.parent) }
function varLocale(sym) { const d = sym && sym.valueDeclaration; return d && ts.isVariableDeclaration(d) && ts.isIdentifier(d.name) }
for (const u of unites) (function v(c) {
  if (ts.isVariableDeclaration(c) && ts.isIdentifier(c.name) && !(ts.isForOfStatement(c.parent.parent))) { const s = symDe(c.name); if (c.initializer) ajouteAff(s, c.initializer) }
  if (ts.isVariableDeclaration(c) && ts.isIdentifier(c.name) && ts.isForOfStatement(c.parent.parent)) ajouteAff(symDe(c.name), 'non')
  if (ts.isPropertyDeclaration(c)) { const s = symDe(c.name); ajouteAff(s, c.initializer || 'non') }
  if (ts.isBinaryExpression(c) && c.operatorToken.kind >= SK.FirstAssignment && c.operatorToken.kind <= SK.LastAssignment) {
    const s = ts.isIdentifier(c.left) ? symDe(c.left) : ts.isPropertyAccessExpression(c.left) ? symDe(c.left.name) : null
    if (s) ajouteAff(s, c.operatorToken.kind === SK.EqualsToken ? c.right : { op: c.operatorToken.kind, right: c.right })
    if (ts.isArrayLiteralExpression(c.left) || ts.isObjectLiteralExpression(c.left)) err(c, 'affectation décomposée')
  }
  ts.forEachChild(c, v)
})(u)
const entiers = new Set()
for (const [s] of affect) if ((varLocale(s) || champDeClasse(s)) && cpp(ck.getTypeOfSymbol(s)) === 'double' && !peutManquer(ck.getTypeOfSymbol(s))) entiers.add(s)
function estEntier(e) {
  e = horsPar(e)
  if (ts.isNumericLiteral(e)) return Number.isInteger(+e.text) && Math.abs(+e.text) < 2 ** 40
  if (ts.isPrefixUnaryExpression(e)) return e.operator === SK.TildeToken || ([SK.MinusToken, SK.PlusToken, SK.PlusPlusToken, SK.MinusMinusToken].includes(e.operator) && estEntier(e.operand))
  if (ts.isPostfixUnaryExpression(e)) return estEntier(e.operand)
  if (ts.isIdentifier(e)) return entiers.has(symDe(e))
  if (ts.isPropertyAccessExpression(e)) {
    if (e.name.text === 'length' || (e.name.text === 'size')) return true
    return entiers.has(symDe(e.name))
  }
  if (ts.isElementAccessExpression(e)) { const t = nonNul(ck.getTypeAtLocation(e.expression))[0]; return !!t && !!t.symbol && ['Int32Array', 'Uint8Array', 'Int8Array'].includes(t.symbol.name) }
  if (ts.isBinaryExpression(e)) {
    const k = e.operatorToken.kind
    if ([SK.AmpersandToken, SK.BarToken, SK.CaretToken, SK.LessThanLessThanToken, SK.GreaterThanGreaterThanToken].includes(k)) return true
    if ([SK.PlusToken, SK.MinusToken, SK.AsteriskToken, SK.PercentToken].includes(k)) return estEntier(e.left) && estEntier(e.right)
    return false
  }
  if (ts.isConditionalExpression(e)) return estEntier(e.whenTrue) && estEntier(e.whenFalse)
  if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) && e.expression.expression.getText() === 'Math') {
    const m = e.expression.name.text
    if (['floor', 'ceil', 'round', 'trunc'].includes(m)) return true
    if (['min', 'max', 'abs'].includes(m)) return e.arguments.every(estEntier)
  }
  return false
}
for (let bouge = true; bouge;) {
  bouge = false
  for (const s of [...entiers]) {
    const ok = affect.get(s).every((e) => {
      if (e === 'non') return false
      if (e.op !== undefined) return [SK.PlusEqualsToken, SK.MinusEqualsToken, SK.AsteriskEqualsToken, SK.PercentEqualsToken].includes(e.op) ? estEntier(e.right) : [SK.BarEqualsToken, SK.AmpersandEqualsToken].includes(e.op)
      return estEntier(e)
    })
    if (!ok) { entiers.delete(s); bouge = true }
  }
}

// ---- 4. l'écriture ----------------------------------------------------------
const chaines = new Map()
function chaine(s) { if (!chaines.has(s)) chaines.set(s, `s_${chaines.size}`); return chaines.get(s) }
const RESERVES = new Set(['long', 'short', 'int', 'float', 'double', 'char', 'auto', 'register', 'signed', 'unsigned', 'struct', 'union', 'template', 'typename', 'operator', 'namespace', 'and', 'or', 'not', 'xor', 'near', 'far', 'inline', 'volatile', 'extern', 'union', 'bool', 'using', 'friend', 'asm', 'goto', 'sizeof', 'explicit', 'mutable', 'y0', 'y1', 'j0', 'j1', 'yn', 'jn', 'gamma', 'signbit', 'small', 'delete', 'nul', 'I', 'P', 'Rc', 'Arr', 'TA', 'Fn', 'Gen', 'Str', 'Nul', 'JSet', 'JMap', 'WMap', 'neuf', 'arr', 'copie', 'vrai', 'cat', 'etale', 'depuis', 'assigne', 'fusionne', 'rappel', 'undef', 'estNul', 'memeU', 'manque', 'Vue', 'div', 'index'])
// Deux fichiers peuvent avoir chacun leur « RAD » : en C++ tout vit dans le
// même espace, le second prend le nom de son fichier.
const nomsHaut = new Map(), symHaut = new Map()
function idHaut(sym) {
  if (!symHaut.has(sym)) {
    const d = sym.valueDeclaration, n = d.name.text
    let r = id(n)
    if (nomsHaut.has(r)) r = r + '_' + path.basename(d.getSourceFile().fileName, '.ts').replace(/\W/g, '_')
    nomsHaut.set(r, sym); symHaut.set(sym, r)
  }
  return symHaut.get(sym)
}
function idDe(e) { const s = symDe(e); return s && (fonctions.has(s) || constantes.has(s)) ? idHaut(s) : id(e.text) }
function id(n) { return RESERVES.has(n) ? n + '_' : n.replace(/\$/g, '_S').replace(/[^\x00-\x7f]/g, (c) => 'u' + c.charCodeAt(0).toString(16)) }
let global = false
let tmp = 0

function typeVar(sym, t, n) { return entiers.has(sym) ? 'I' : cpp(t, n) }
const typeE = (e) => ck.getTypeAtLocation(e)
function cppE(e) { return estEntier(e) ? 'I' : cpp(typeE(e), e) }

function cond(e) {
  const h = horsPar(e)
  if (ts.isBinaryExpression(h) && (h.operatorToken.kind === SK.AmpersandAmpersandToken || h.operatorToken.kind === SK.BarBarToken))
    return `(${cond(h.left)} ${h.operatorToken.kind === SK.AmpersandAmpersandToken ? '&&' : '||'} ${cond(h.right)})`
  if (ts.isPrefixUnaryExpression(h) && h.operator === SK.ExclamationToken) return `!${cond(h.operand)}`
  const t = cpp(typeE(h))
  if (t === 'bool') return ex(h)
  return `vrai(${ex(h)})`
}
// une expression, amenée au type attendu
function vers(e, cible) {
  const h = horsPar(e)
  if (h.kind === SK.NullKeyword || (ts.isIdentifier(h) && h.text === 'undefined')) return `${cible}(nul)`
  if (ts.isObjectLiteralExpression(h)) return objet(h, cible)
  if (ts.isArrayLiteralExpression(h)) return tableau(h, cible)
  if (ts.isConditionalExpression(h) && cible !== 'auto') return `(${cond(h.condition)} ? ${vers(h.whenTrue, cible)} : ${vers(h.whenFalse, cible)})`
  if (ts.isArrowFunction(h) || ts.isFunctionExpression(h)) return `${cible}(${fleche(h, '=')})`
  if (cible.startsWith('Fn<') && ts.isIdentifier(h) && fonctions.has(symDe(h))) return `${cible}(${idDe(h)}, (const void *)&${idDe(h)})`
  const s = ex(h)
  if (cible === 'double' && estEntier(h)) return `(double)(${s})`
  if (cible === 'I' && !estEntier(h)) return `(I)(${s})`
  return s
}
function typeObjet(cible) { const m = /^P<(.*)>$/.exec(cible); return m && m[1] }

function structDe(nomC) { return structs.get(nomC) }
function champs(rac) {
  const out = new Map()
  for (const s of pere.keys()) if (racine(s) === rac) for (const t of typesDe.get(s)) for (const p of t.getProperties()) {
    if (!out.has(p.name)) out.set(p.name, [])
    const ty = typeProp(p)
    if (!out.get(p.name).includes(ty)) out.get(p.name).push(ty)
  }
  return out
}
function typeChamp(nomC, champ, n) {
  for (const [rac, nm] of nomStruct) if (nm === nomC) {
    const c = champs(rac).get(champ)
    if (!c) return null
    const l = [...new Set(c.map((t) => cpp(t)))].filter((x) => x !== 'Nul' && x !== 'P<Arr<Nul>>')
    if (l.length > 1) err(n || src, `champ ${nomC}.${champ} de types ${l.join(' | ')}`)
    return l[0] || 'double'
  }
  return null
}
function posePropriete(o, cl, p) {
  if (ts.isPropertyAssignment(p)) {
    if (ts.isComputedPropertyName(p.name)) return err(p, 'clé calculée')
    const nom = p.name.text
    return `${o}->${id(nom)} = ${vers(p.initializer, typeChamp(cl, nom, p) || 'auto')};`
  }
  if (ts.isShorthandPropertyAssignment(p)) {
    const s = ck.getShorthandAssignmentValueSymbol(p)
    return `${o}->${id(p.name.text)} = ${id(p.name.text)};`
  }
  if (ts.isMethodDeclaration(p)) return `${o}->${id(p.name.text)} = ${fleche(p, '=')};`
  if (ts.isSpreadAssignment(p)) {
    const h = horsPar(p.expression)
    if (ts.isConditionalExpression(h)) {
      const bras = (x) => { x = horsPar(x); if (!ts.isObjectLiteralExpression(x)) return err(x, 'étalement conditionnel'); return x.properties.map((q) => posePropriete(o, cl, q)).join(' ') }
      return `if (${cond(h.condition)}) { ${bras(h.whenTrue)} } else { ${bras(h.whenFalse)} }`
    }
    const premier = p.parent.properties[0] === p
    return premier ? `copie(*${o}, *${ex(h)});` : `fusionne(*${o}, *${ex(h)});`
  }
  return err(p, 'propriété')
}
function objet(e, cible) {
  let cl = typeObjet(cible || cpp(typeE(e), e))
  if (!cl || !cl.startsWith('O_')) { cl = typeObjet(cpp(typeE(e), e)); }
  if (!cl) return err(e, 'objet sans type')
  const o = `o${++tmp}`
  const corps = `auto ${o} = neuf<${cl}>(); ${e.properties.map((p) => posePropriete(o, cl, p)).join(' ')}`
  return global ? `[]{ ${corps} return ${o}; }()` : `({ ${corps} ${o}; })`
}
function tableau(e, cible) {
  let a = typeObjet(cible || '')
  if (!a || !a.startsWith('Arr<')) a = typeObjet(cpp(typeE(e), e))
  const el = /^Arr<(.*)>$/.exec(a)[1]
  if (!e.elements.some(ts.isSpreadElement)) return `arr<${el}>({${e.elements.map((x) => vers(x, el)).join(', ')}})`
  const o = `a${++tmp}`
  const corps = `auto ${o} = arr<${el}>({}); ` + e.elements.map((x) => ts.isSpreadElement(x) ? `etale(${o}, ${ex(x.expression)});` : `${o}->push(${vers(x, el)});`).join(' ')
  return global ? `[]{ ${corps} return ${o}; }()` : `({ ${corps} ${o}; })`
}
function reaffecte(sym, dans) {
  let r = false
  ;(function v(c) {
    if (r) return
    if (ts.isBinaryExpression(c) && c.operatorToken.kind >= SK.FirstAssignment && c.operatorToken.kind <= SK.LastAssignment && ts.isIdentifier(c.left) && symDe(c.left) === sym) r = true
    if ((ts.isPrefixUnaryExpression(c) || ts.isPostfixUnaryExpression(c)) && ts.isIdentifier(c.operand) && symDe(c.operand) === sym && c.operator !== SK.ExclamationToken && c.operator !== SK.MinusToken) r = true
    ts.forEachChild(c, v)
  })(dans)
  return r
}
// Une valeur par défaut qui n'est pas un littéral se pose DANS la fonction,
// comme en JS : undefined passé en toutes lettres la prend aussi.
function differe(p, t) { const h = horsPar(p.initializer); return t !== 'bool' && t !== 'I' && !ts.isNumericLiteral(h) && !ts.isStringLiteral(h) }
function defautsDedans(d) {
  return d.parameters.filter((p) => p.initializer && ts.isIdentifier(p.name)).map((p) => {
    const t = cpp(ck.getTypeAtLocation(p), p); if (!differe(p, t)) return ''
    const n = id(p.name.text); return `if (estNul(${n})) ${n} = ${vers(p.initializer, t)};`
  }).join('\n')
}
function params(d, defauts, parValeur) {
  return d.parameters.map((p, i) => {
    // un tableau typé de sorte variable : le lambda devient générique
    const uni = ck.getTypeAtLocation(p)
    if (uni.flags & TF.Union && uni.types.length > 1 && uni.types.every((x) => x.symbol && TABLEAUX_TYPES[x.symbol.name])) return `const auto &${id(p.name.text)}`
    let t = cpp(uni, p)
    const nom = ts.isIdentifier(p.name) ? id(p.name.text) : `_p${i}`
    const gros = /^(P|Fn)</.test(t)
    const s = (p.initializer && differe(p, t)) || (ts.isIdentifier(p.name) && d.body ? reaffecte(symDe(p.name), d.body) : false)
    const ty = gros && !s && !parValeur ? `const ${t} &` : t + ' '
    let def = ''
    if (defauts) {
      if (p.initializer) { const g = global; global = true; def = differe(p, t) ? ` = ${t}(nul)` : ` = ${vers(p.initializer, t)}`; global = g }
      else if (p.questionToken) def = ` = ${t}(nul)`
    }
    return `${ty}${nom}${def}`
  }).join(', ')
}
function retour(d) { const g = ck.getSignatureFromDeclaration(d); return cpp(g.getReturnType(), d) }
let retourCourant = 'void', generateur = false
function fleche(f, capture) {
  const [r0, g0, gl] = [retourCourant, generateur, global]
  retourCourant = retour(f); generateur = false
  const cap = global ? '[]' : `[${capture}]`
  global = false
  const corps = ts.isBlock(f.body) ? bloc(f.body, decompose(f)) : (retourCourant === 'void' ? `{ ${decompose(f)}${ex(f.body)}; }` : `{ ${decompose(f)}return ${vers(f.body, retourCourant)}; }`)
  const s = `${cap}(${params(f, false)})${capture === '=' ? ' mutable' : ''} -> ${retourCourant} ${corps}`
  retourCourant = r0; generateur = g0; global = gl
  return s
}
// Un tableau typé sorti d'un objet par `const { x } = …` : le C++ garde
// l'adresse de ses données. Sans elle, chaque lecture d'une boucle refait deux
// sauts en mémoire, et la pression y passe la moitié de son temps. Un tableau
// typé ne change jamais de taille : l'adresse reste bonne.
function brut(e) {
  if (!ts.isIdentifier(e)) return false
  const s = symDe(e), d = s && s.valueDeclaration
  if (!d || !ts.isBindingElement(d) || !ts.isObjectBindingPattern(d.parent) || !ts.isVariableDeclaration(d.parent.parent) || !(d.parent.parent.parent.flags & ts.NodeFlags.Const)) return false
  const t = ck.getTypeAtLocation(d); return !t.isUnion() && sorteObjet(t) === 'typé'
}
function donnees(e) { return brut(horsPar(e)) ? `${ex(e)}_d` : `${ex(e)}->d` }
function decompose(f) { return f.parameters.map((p, i) => ts.isIdentifier(p.name) ? '' : lie(p.name, `_p${i}`, ck.getTypeAtLocation(p))).join('') }
function lie(motif, val, t) {
  let s = ''
  if (ts.isObjectBindingPattern(motif)) for (const b of motif.elements) {
    const champ = (b.propertyName || b.name).text
    if (!ts.isIdentifier(b.name)) { err(b, 'décomposition imbriquée'); continue }
    const sy = symDe(b.name)
    const ty = typeVar(sy, ck.getTypeAtLocation(b), b)
    s += `${ty} ${id(b.name.text)} = ${val}->${id(champ)}${appelAccesseur(t, champ)}; `
    if (brut(b.name)) s += `auto *${id(b.name.text)}_d = ${id(b.name.text)}->d.data(); `
  } else motif.elements.forEach((b, i) => {
    if (ts.isOmittedExpression(b)) return
    const ty = cpp(ck.getTypeAtLocation(b), b)
    s += `${ty} ${id(b.name.text)} = ${val}->at(${i}); `
  })
  return s
}
function appelAccesseur(t, champ) { const p = nonNul(t)[0] && nonNul(t)[0].getProperty(champ); return p && p.flags & ts.SymbolFlags.GetAccessor ? '()' : '' }

const MATH1 = { imul: 'jsImul', floor: 'jsFloor', ceil: 'jsCeil', round: 'jsRound', trunc: 'jsTrunc', sqrt: 'std::sqrt', sin: 'mSin', cos: 'mCos', tan: 'mTan', exp: 'mExp', log: 'mLog', atan2: 'mAtan2', atan: 'mAtan', acos: 'mAcos', asin: 'mAsin', pow: 'mPow', hypot: 'jsHypot', sign: 'jsSign', abs: 'jsAbs', cbrt: 'mCbrt', tanh: 'mTanh' }
function args(call, d) {
  const as = call.arguments ? [...call.arguments] : []
  return as.map((a, i) => {
    const h = horsPar(a)
    if (ts.isArrowFunction(h)) return fleche(h, '&')
    const p = d && d.parameters && d.parameters[i]
    if (p) return vers(a, cpp(ck.getTypeAtLocation(p), p))
    if (ts.isObjectLiteralExpression(h) || ts.isArrayLiteralExpression(h)) { const k = ck.getContextualType(a); return vers(a, k ? cpp(k, a) : cpp(typeE(a), a)) }
    return ex(a)
  }).join(', ')
}
function appel(e) {
  const f = e.expression
  if (ts.isPropertyAccessExpression(f)) {
    const o = f.expression, m = f.name.text, ot = o.getText()
    if (ot === 'Math') {
      if (m === 'min' || m === 'max') {
        const tousI = e.arguments.every(estEntier)
        if (e.arguments.length === 1 && ts.isSpreadElement(e.arguments[0])) return `js${m === 'min' ? 'Min' : 'Max'}De(${ex(e.arguments[0].expression)})`
        return e.arguments.map((a) => tousI ? ex(a) : `(double)(${ex(a)})`).reduce((x, y) => `js${m === 'min' ? 'Min' : 'Max'}(${x}, ${y})`)
      }
      if (!MATH1[m]) return err(e, 'Math.' + m)
      const inte = m === 'abs' && estEntier(e.arguments[0])
      return `${MATH1[m]}(${e.arguments.map((a) => inte ? ex(a) : `(double)(${ex(a)})`).join(', ')})`
    }
    if (ot === 'Number') {
      if (m === 'isFinite') return `std::isfinite((double)(${args(e)}))`
      if (m === 'isInteger') return `jsEntier(${args(e)})`
    }
    if (ot === 'Object' && m === 'assign') {
        // champ par champ : un drapeau remis à FAUX doit l'être vraiment
        const l = horsPar(e.arguments[1]), tc = cpp(typeE(e.arguments[0]), e), v = `a${++tmp}`
        if (ts.isObjectLiteralExpression(l) && l.properties.every((p) => ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p))) {
          const cl = /^P<(.*)>$/.exec(tc)[1]
          return `({ auto ${v} = ${ex(e.arguments[0])}; ${l.properties.map((p) => `${v}->${id(p.name.text)} = ${vers(p.initializer || p.name, typeChamp(cl, p.name.text, p) || 'auto')};`).join(' ')} ${v}; })`
        }
        return `assigne(${ex(e.arguments[0])}, ${vers(e.arguments[1], cpp(typeE(e.arguments[0]), e))})`
    }
    if (ot === 'Array' && m === 'from') {
      const a0 = horsPar(e.arguments[0])
      const cible = cpp(typeE(e), e)
      const el = /^P<Arr<(.*)>>$/.exec(cible)[1]
      if (ts.isObjectLiteralExpression(a0)) return `depuis<${el}>(${ex(a0.properties[0].initializer || a0.properties[0].name)}, ${fleche(horsPar(e.arguments[1]), '&')})`
      return e.arguments[1] ? `enTableau(${ex(a0)})->map<${el}>(${fleche(horsPar(e.arguments[1]), '&')})` : `enTableau(${ex(a0)})`
    }
    const sg = ck.getResolvedSignature(e), d = sg && sg.declaration
    const nous = d && chezNous(d)
    if (nous) {
      const opt = f.questionDotToken
      if (opt) return `({ auto t${++tmp} = ${ex(o)}; t${tmp} ? t${tmp}->${id(m)}(${args(e, d)}) : ${cpp(typeE(e), e)}(nul); })`
      return `${ex(o)}->${id(m)}(${args(e, d)})`
    }
    const to = nonNul(typeE(o))[0]
    if (to.flags & TF.StringLike) return `${ex(o)}.${id(m)}(${args(e)})`
    if (to.flags & TF.NumberLike) return `${m}(${ex(o)}, ${args(e)})`
    const so = sorteObjet(to)
    if (so === 'tableau' || so === 'typé' || so === 'set' || so === 'map' || so === 'weak') {
      const tc = cpp(typeE(o), o)
      if (so === 'tableau') {
        const el = /^P<Arr<(.*)>>$/.exec(tc)[1]
        if (m === 'push') return e.arguments.some(ts.isSpreadElement) ? `etale(${ex(o)}, ${ex(e.arguments[0].expression)})` : e.arguments.map((a) => `${ex(o)}->push(${vers(a, el)})`).join(', ')
        if (m === 'map' || m === 'flatMap') { const r = /^P<Arr<(.*)>>$/.exec(cpp(typeE(e), e))[1]; const cb = horsPar(e.arguments[0]); const g = ts.isArrowFunction(cb) ? fleche(cb, '&') : ex(cb); return `${ex(o)}->${m}<${r}>(${g})` }
        if (['fill', 'includes', 'indexOf', 'unshift', 'concat'].includes(m)) return `${ex(o)}->${m}(${e.arguments.map((a, i) => i === 0 && m !== 'concat' ? vers(a, el) : ex(a)).join(', ')})`
      }
      if (so === 'set' || so === 'map') { const el = elemDe(to); return `${ex(o)}->${id(m)}(${e.arguments.map((a, i) => ts.isArrowFunction(horsPar(a)) ? fleche(horsPar(a), '&') : vers(a, cpp(el[i] || el[0], a))).join(', ')})` }
      if (so === 'weak' && m === 'set') return `${ex(o)}->set(${ex(e.arguments[0])}, ${vers(e.arguments[1], cpp(elemDe(to)[1], e))})`
      return `${ex(o)}->${id(m)}(${args(e)})`
    }
    // un champ fonction : signature de méthode ou propriété
    return `${ex(o)}->${id(m)}(${args(e, d)})`
  }
  const sg = ck.getResolvedSignature(e), d = sg && sg.declaration
  return `${ex(f)}(${args(e, d && chezNous(d) ? d : null)})`
}
function lval(e) {
  e = horsPar(e)
  if (ts.isElementAccessExpression(e)) {
    const to = nonNul(typeE(e.expression))[0], so = sorteObjet(to)
    if (so === 'typé') return `${donnees(e.expression)}[${indice(e.argumentExpression)}]`
    if (so === 'tableau') return `${ex(e.expression)}->ref(${indice(e.argumentExpression)})`
    return err(e, 'écriture indexée')
  }
  if (ts.isPropertyAccessExpression(e) && e.name.text === 'length') return err(e, 'length écrit')
  return ex(e)
}
function indice(e) { return estEntier(e) ? ex(e) : `(I)(${ex(e)})` }
const BIN = { [SK.PlusToken]: '+', [SK.MinusToken]: '-', [SK.AsteriskToken]: '*', [SK.LessThanToken]: '<', [SK.GreaterThanToken]: '>', [SK.LessThanEqualsToken]: '<=', [SK.GreaterThanEqualsToken]: '>=', [SK.AmpersandToken]: '&', [SK.BarToken]: '|', [SK.CaretToken]: '^', [SK.LessThanLessThanToken]: '<<', [SK.GreaterThanGreaterThanToken]: '>>' }
const AFF = { [SK.PlusEqualsToken]: '+=', [SK.MinusEqualsToken]: '-=', [SK.AsteriskEqualsToken]: '*=', [SK.SlashEqualsToken]: '/=' }
function estNulLit(e) { e = horsPar(e); return e.kind === SK.NullKeyword || (ts.isIdentifier(e) && e.text === 'undefined') }
function ex(e) {
  switch (e.kind) {
    case SK.ParenthesizedExpression: return `(${ex(e.expression)})`
    case SK.AsExpression: case SK.NonNullExpression: case SK.SatisfiesExpression: return ex(e.expression)
    case SK.NumericLiteral: { const v = +e.text; return Number.isInteger(v) && Math.abs(v) < 2 ** 40 ? `${v}${estEntier(e) ? 'LL' : '.0'}` : (String(v).match(/[.e]/) ? String(v) : v + '.0') }
    case SK.StringLiteral: case SK.NoSubstitutionTemplateLiteral: return chaine(e.text)
    case SK.TrueKeyword: return 'true'
    case SK.FalseKeyword: return 'false'
    case SK.NullKeyword: return 'nul'
    case SK.ThisKeyword: return 'this'
    case SK.Identifier: {
      if (e.text === 'undefined') return 'nul'
      if (e.text === 'Infinity') return 'INFINI'
      if (e.text === 'NaN') return 'PASNOMBRE'
      return idDe(e)
    }
    case SK.TemplateExpression: return `cat({${[e.head.text ? chaine(e.head.text) : null, ...e.templateSpans.flatMap((s) => [`enStr(${ex(s.expression)})`, s.literal.text ? chaine(s.literal.text) : null])].filter(Boolean).join(', ')}})`
    case SK.ObjectLiteralExpression: return objet(e)
    case SK.ArrayLiteralExpression: return tableau(e)
    case SK.ArrowFunction: return fleche(e, '&')
    case SK.ConditionalExpression: { const t = cppE(e); return vers(e, t) }
    case SK.PropertyAccessExpression: {
      const m = e.name.text, ot = e.expression.getText()
      if (ot === 'Math') return { PI: 'M_PI', SQRT2: 'M_SQRT2', SQRT1_2: 'M_SQRT1_2', E: 'M_E' }[m] || err(e, 'Math.' + m)
      if (ot === 'Number') return { POSITIVE_INFINITY: 'INFINI', NEGATIVE_INFINITY: '-INFINI', EPSILON: '2.220446049250313e-16' }[m] || err(e, ot)
      const t = nonNul(typeE(e.expression))[0]
      const suite = m === 'length' ? 'length()' : m === 'size' && ['set', 'map'].includes(sorteObjet(t)) ? 'size()' : id(m) + appelAccesseur(typeE(e.expression), m)
      if (t.flags & TF.StringLike) return `${ex(e.expression)}.${suite}`
      if (e.questionDotToken || ts.isOptionalChain(e)) { const ty = cpp(typeE(e), e), v = `t${++tmp}`; return `({ auto ${v} = ${ex(e.expression)}; ${v} ? ${ty}(${v}->${suite}) : ${ty}(nul); })` }
      return `${ex(e.expression)}->${suite}`
    }
    case SK.ElementAccessExpression: {
      const t = nonNul(typeE(e.expression))[0], so = sorteObjet(t)
      if (so === 'typé') { const b = `${donnees(e.expression)}[${indice(e.argumentExpression)}]`; return ['Float32Array', 'Float64Array'].includes(t.symbol.name) ? `(double)${b}` : `(I)${b}` }
      if (so === 'tableau') return `${ex(e.expression)}->at(${indice(e.argumentExpression)})`
      return err(e, 'lecture indexée')
    }
    case SK.CallExpression: return appel(e)
    case SK.NewExpression: {
      const nom = e.expression.getText(), t = typeObjet(cpp(typeE(e), e))
      if (TABLEAUX_TYPES[nom]) return `neuf<${t}>(${ex(e.arguments[0])})`
      if (['Set', 'Map', 'WeakMap'].includes(nom)) {
        const a0 = e.arguments && e.arguments[0] && horsPar(e.arguments[0])
        if (nom === 'Map' && a0 && ts.isCallExpression(a0) && a0.expression.name && a0.expression.name.text === 'map') {
          // new Map(liste.map((x) => [clé, valeur])) : la paire n'existe pas en C++
          const f = horsPar(a0.arguments[0]), paire = horsPar(f.body), v = `m${++tmp}`, x = id(f.parameters[0].name.text), q = `f${tmp}`
          return `({ auto ${v} = neuf<${t}>(); auto ${q} = ${ex(a0.expression.expression)}; for (I i_ = 0; i_ < ${q}->taille(); i_++) { auto ${x} = ${q}->elem(i_); ${v}->set(${ex(paire.elements[0])}, ${ex(paire.elements[1])}); } ${v}; })`
        }
        const k = ck.getContextualType(e); const tt = k ? typeObjet(cpp(k, e)) : t
        return e.arguments && e.arguments.length ? `neuf<${tt}>(${ex(e.arguments[0])})` : `neuf<${tt}>()`
      }
      const sg = ck.getResolvedSignature(e)
      return `neuf<${t}>(${args(e, sg && sg.declaration)})`
    }
    case SK.PrefixUnaryExpression: {
      if (e.operator === SK.ExclamationToken) return `!${cond(e.operand)}`
      if (e.operator === SK.PlusPlusToken || e.operator === SK.MinusMinusToken) return `${e.operator === SK.PlusPlusToken ? '++' : '--'}${lval(e.operand)}`
      if (e.operator === SK.MinusToken) return `-${ex(e.operand)}`
      if (e.operator === SK.PlusToken) return ex(e.operand)
      return err(e, 'préfixe')
    }
    case SK.PostfixUnaryExpression: return `${lval(e.operand)}${e.operator === SK.PlusPlusToken ? '++' : '--'}`
    case SK.TypeOfExpression: return err(e, 'typeof')
    case SK.SpreadElement: return err(e, 'étalement')
    case SK.YieldExpression: return `co_yield ${ex(e.expression)}`
    case SK.BinaryExpression: return binaire(e)
  }
  return err(e, 'expression ' + SK[e.kind])
}
function binaire(e) {
  const k = e.operatorToken.kind, g = e.left, d = e.right
  if (k === SK.EqualsToken) {
    const h = horsPar(g)
    let t = ts.isIdentifier(h) && entiers.has(symDe(h)) ? 'I' : ts.isPropertyAccessExpression(h) && entiers.has(symDe(h.name)) ? 'I' : null
    if (!t) {
      if (ts.isPropertyAccessExpression(h)) { const c = typeObjet(cpp(typeE(h.expression))); t = c && c.startsWith('O_') ? typeChamp(c, h.name.text, h) : cpp(declType(h), h) }
      else t = cpp(declType(h), h)
    }
    if (ts.isElementAccessExpression(h) && sorteObjet(nonNul(typeE(h.expression))[0]) === 'typé') return `${lval(g)} = ${ex(d)}`
    return `${lval(g)} = ${vers(d, t)}`
  }
  if (AFF[k]) {
    if (k === SK.SlashEqualsToken) return `${lval(g)} /= (double)(${ex(d)})`
    return `${lval(g)} ${AFF[k]} ${ex(d)}`
  }
  if (k === SK.BarEqualsToken || k === SK.AmpersandEqualsToken) return `${lval(g)} = (I)(${ex(g)}) ${k === SK.BarEqualsToken ? '|' : '&'} (I)(${ex(d)})`
  if (k === SK.QuestionQuestionEqualsToken) return err(e, '??=')
  if ([SK.EqualsEqualsEqualsToken, SK.ExclamationEqualsEqualsToken].includes(k)) {
    const non = k === SK.ExclamationEqualsEqualsToken ? '!' : ''
    if (estNulLit(d)) return `${non}estNul(${ex(g)})`
    if (estNulLit(g)) return `${non}estNul(${ex(d)})`
    const tg = cpp(typeE(g)), td = cpp(typeE(d))
    if (tg === 'double' && td === 'double' && (peutManquer(typeDecl(g)) || peutManquer(typeDecl(d)))) return `${non}memeU(${ex(g)}, ${ex(d)})`
    return `(${ex(g)} ${non ? '!=' : '=='} ${ex(d)})`
  }
  if (k === SK.AmpersandAmpersandToken || k === SK.BarBarToken) {
    const t = cpp(typeE(e), e)
    if (t === 'bool') return cond(e)
    const v = `t${++tmp}`
    if (k === SK.BarBarToken) return `({ ${t} ${v} = ${vers(g, t)}; vrai(${v}) ? ${v} : ${t}(${vers(d, t)}); })`
    return `(${cond(g)} ? ${vers(d, t)} : ${t}(nul))`
  }
  if (k === SK.QuestionQuestionToken) {
    const t = cpp(typeE(e), e), v = `t${++tmp}`
    const corps = `${t} ${v} = ${vers(g, t)}; `
    if (global) return `[]{ ${corps} return estNul(${v}) ? ${t}(${vers(d, t)}) : ${v}; }()`
    return `({ ${corps}estNul(${v}) ? ${t}(${vers(d, t)}) : ${v}; })`
  }
  if (k === SK.SlashToken) return `((double)(${ex(g)}) / (double)(${ex(d)}))`
  if (k === SK.PercentToken) return estEntier(g) && estEntier(d) ? `(${ex(g)} % ${ex(d)})` : `std::fmod(${ex(g)}, ${ex(d)})`
  if (k === SK.AsteriskAsteriskToken) return `std::pow(${ex(g)}, ${ex(d)})`
  if (k === SK.CommaToken) return `(${ex(g)}, ${ex(d)})`
  if ([SK.AmpersandToken, SK.BarToken, SK.CaretToken, SK.LessThanLessThanToken, SK.GreaterThanGreaterThanToken].includes(k)) return `((I)(int32_t)(I)(${ex(g)}) ${BIN[k]} (I)(int32_t)(I)(${ex(d)}))`
  if (BIN[k]) {
    if (k === SK.PlusToken && cpp(typeE(e)) === 'Str') return `cat({enStr(${ex(g)}), enStr(${ex(d)})})`
    return `(${ex(g)} ${BIN[k]} ${ex(d)})`
  }
  if (k === SK.GreaterThanGreaterThanGreaterThanToken) return `((I)((uint32_t)(I)(${ex(g)}) >> (I)(${ex(d)})))`
  if (k === SK.CaretEqualsToken) return `${lval(g)} = ((I)(int32_t)(I)(${ex(g)}) ^ (I)(int32_t)(I)(${ex(d)}))`
  return err(e, 'opérateur ' + SK[k])
}
function typeDecl(e) { e = horsPar(e); const s = ts.isPropertyAccessExpression(e) ? symDe(e.name) : ts.isIdentifier(e) ? symDe(e) : null; return s ? ck.getTypeOfSymbol(s) : typeE(e) }
function declType(e) { return typeDecl(e) }

function declare(l, n) {
  return l.declarations.map((d) => {
    if (!ts.isIdentifier(d.name)) {
      const v = `d${++tmp}`
      return `auto ${v} = ${ex(d.initializer)}; ${lie(d.name, v, ck.getTypeAtLocation(d.initializer))}`
    }
    const h = d.initializer && horsPar(d.initializer)
    if (h && ts.isArrowFunction(h)) return `auto ${id(d.name.text)} = ${fleche(h, '&')};`
    const t = typeVar(symDe(d.name), ck.getTypeAtLocation(d), d)
    return `${t} ${id(d.name.text)}${d.initializer ? ` = ${vers(d.initializer, t)}` : t === 'double' ? ' = nul' : '{}'};`
  }).join(' ')
}
function bloc(b, avant = '') { return `{ ${avant}\n${b.statements.map(st).join('\n')}\n}` }
function corpsDe(s) { return ts.isBlock(s) ? bloc(s) : `{ ${st(s)} }` }
function st(s) {
  switch (s.kind) {
    case SK.Block: return bloc(s)
    case SK.EmptyStatement: return ';'
    case SK.VariableStatement: return declare(s.declarationList)
    case SK.ExpressionStatement: return ex(s.expression) + ';'
    case SK.IfStatement: {
      // les noyaux wasm n'ont pas lieu d'être ici : le C++ EST le code natif
      if (/(^|&& |^!)wasm$|^wasm &&/.test(s.expression.getText())) return s.elseStatement ? st(s.elseStatement) : ';'
      return `if (${cond(s.expression)}) ${corpsDe(s.thenStatement)}${s.elseStatement ? ' else ' + corpsDe(s.elseStatement) : ''}`
    }
    case SK.WhileStatement: return `while (${cond(s.expression)}) ${corpsDe(s.statement)}`
    case SK.DoStatement: return `do ${corpsDe(s.statement)} while (${cond(s.expression)});`
    case SK.ForStatement: return `{ ${s.initializer ? (ts.isVariableDeclarationList(s.initializer) ? declare(s.initializer) : ex(s.initializer) + ';') : ''} for (; ${s.condition ? cond(s.condition) : ''}; ${s.incrementor ? ex(s.incrementor) : ''}) ${corpsDe(s.statement)} }`
    case SK.ForOfStatement: {
      const d = s.initializer.declarations[0]
      const tc = typeE(s.expression), so = sorteObjet(nonNul(tc)[0])
      const v = `f${++tmp}`
      const lieE = (val) => ts.isIdentifier(d.name) ? `${cpp(ck.getTypeAtLocation(d), d)} ${id(d.name.text)} = ${val};` : `auto e_${v} = ${val}; ${lie(d.name, `e_${v}`, ck.getTypeAtLocation(d))}`
      const corps = corpsDe(s.statement)
      if (so === 'gen') return `{ auto ${v} = ${ex(s.expression)}; while (${v}.suivant()) { ${lieE(`${v}.valeur()`)} ${corps} } }`
      const cible = cpp(tc, s)
      return `{ auto ${v} = ${vers(s.expression, cible)}; for (I i_${v} = 0; i_${v} < ${v}->taille(); i_${v}++) { ${lieE(`${v}->elem(i_${v})`)} ${corps} } }`
    }
    case SK.ReturnStatement: return generateur ? 'co_return;' : s.expression ? `return ${vers(s.expression, retourCourant)};` : 'return;'
    case SK.BreakStatement: return 'break;'
    case SK.ContinueStatement: return 'continue;'
    case SK.ThrowStatement: return `std::abort();`
    case SK.SwitchStatement: {
      const v = `w${++tmp}`, cl = s.caseBlock.clauses
      const t = cpp(typeE(s.expression), s)
      const choix = cl.map((c, i) => ts.isCaseClause(c) ? `${v} == ${ex(c.expression)} ? ${i} : ` : '').join('')
      const def = cl.findIndex((c) => ts.isDefaultClause(c))
      return `{ ${t} ${v} = ${vers(s.expression, t)}; switch (${choix}${def}) { ${cl.map((c, i) => `case ${i}: { ${c.statements.map(st).join('\n')} }`).join('\n')} } }`
    }
  }
  return err(s, 'instruction ' + SK[s.kind])
}

// ---- 5. le fichier -----------------------------------------------------------
// Ce qui se réécrit à la main : la copie de prévision range des tableaux de
// sortes différentes dans une même liste, ce que C++ ne sait pas dire.
const REMPLACE = {
  labelComponents: `{
  labels->fill(-1, 0, count);
  I next = 0, top = 0;
  Fn<void(double)> visit = [&](double j) { if (labels->d[(I)j] == -1) { labels->d[(I)j] = (int32_t)next; stack->d[top++] = (int32_t)j; } };
  for (I i = 0; i < (I)count; i++) {
    if (labels->d[i] != -1) continue;
    top = 0; labels->d[i] = (int32_t)next; stack->d[top++] = (int32_t)i;
    while (top > 0) { I p = stack->d[--top]; forEachNeighbor((double)p, visit); }
    next++;
  }
  return (double)next;
}`,
  copiePourPrevision: `{
  auto c = neuf<FluidSim>(params, bounds, capacity);
  c->setLevel(baseBoxes, spongeDefs);
  c->coupelles = coupelles->template map<P<O_CoupelleSim>>([](const P<O_CoupelleSim> &k) { auto o = neuf<O_CoupelleSim>(); copie(*o, *k); return o; });
  if (boxes != baseBoxes) c->setDoors(boxes->slice(baseBoxes->length()));
  for (I k = 0; k < sponges->length() && k < c->sponges->length(); k++) c->sponges->at(k)->saturation->d = sponges->at(k)->saturation->d;
  c->count = count; if (c->vol && vol) c->vol->prends(vol, (double)count);
  #define C_(x) c->x->d = x->d;
  C_(posX) C_(posY) C_(prdX) C_(prdY) C_(velX) C_(velY) C_(cooldown) C_(frost) C_(vapor) C_(ionise) C_(gasLink) C_(contactTime)
  C_(contactNX) C_(contactNY) C_(contactVn) C_(souffle) C_(place) C_(kind) C_(frozen) C_(gaseous) C_(welded) C_(duCorps) C_(labels) C_(iceLabels) C_(contactMat) C_(marque)
  #undef C_
  #define C_(x) c->x = x;
  C_(baseVolume) C_(playerCount) C_(freezeIntent) C_(gasIntent) C_(dashBudget) C_(dashBudgetMax) C_(chill) C_(exitRadiusFactor) C_(reabsorbFactor)
  C_(vaporTollFactor) C_(iceBounceFactor) C_(spongeGripFactor) C_(criticalFactor) C_(basculeFactor) C_(perteGazFactor) C_(perteGrilleFactor)
  C_(priseSasGlaceFactor) C_(glisseGlaceFactor) C_(gelTenace) C_(figes) C_(corpsDansFige) C_(abrite) C_(jetVitesseFactor) C_(jetDebitFactor)
  #undef C_
  c->iceDirty = true;
  c->relabel();
  return c;
}`,
}
function corpsFonction(d) {
  if (REMPLACE[d.name && d.name.text]) return REMPLACE[d.name.text]
  retourCourant = retour(d)
  generateur = retourCourant.startsWith('Gen<')
  return bloc(d.body, defautsDedans(d) + decompose(d))
}
const protos = [], corps = [], classesTxt = [], consts = []
for (const [, d] of fonctions) {
  const n = idDe(d.name)
  protos.push(`${retour(d)} ${n}(${params(d, true)});`)
}
for (const [sym, d] of classes) {
  const n = sym.name
  let c = `struct ${n} : Rc {\n`
  const ctor = d.members.find(ts.isConstructorDeclaration)
  const inits = []
  if (ctor) for (const p of ctor.parameters) if (p.modifiers && p.modifiers.length) { c += `  ${cpp(ck.getTypeAtLocation(p), p)} ${id(p.name.text)};\n`; inits.push(`this->${id(p.name.text)} = ${id(p.name.text)};`) }
  for (const m of d.members) if (ts.isPropertyDeclaration(m)) {
    const s = symDe(m.name), t = typeVar(s, ck.getTypeAtLocation(m), m)
    if (m.modifiers && m.modifiers.some((x) => x.kind === SK.StaticKeyword)) err(m, 'statique')
    c += `  ${t} ${id(m.name.text)}${t === 'double' ? ' = nul' : t === 'I' ? ' = 0' : t === 'bool' ? ' = false' : ''};\n`
    if (m.initializer) inits.push(`this->${id(m.name.text)} = ${vers(m.initializer, t)};`)
  }
  for (const m of d.members) {
    if (ts.isMethodDeclaration(m) && m.body) {
      c += `  ${retour(m)} ${id(m.name.text)}(${params(m, true)});\n`
      corps.push(`${retour(m)} ${n}::${id(m.name.text)}(${params(m, false)}) ${corpsFonction(m)}`)
    } else if (ts.isGetAccessorDeclaration(m)) {
      c += `  ${retour(m)} ${id(m.name.text)}();\n`
      corps.push(`${retour(m)} ${n}::${id(m.name.text)}() ${corpsFonction(m)}`)
    }
  }
  c += `  ${n}(${ctor ? params(ctor, true) : ''});\n};\n`
  retourCourant = 'void'; generateur = false
  corps.push(`${n}::${n}(${ctor ? params(ctor, false) : ''}) { ${inits.join('\n')}\n${ctor ? ctor.body.statements.map(st).join('\n') : ''} }`)
  classesTxt.push(c)
}
for (const [, d] of fonctions) corps.push(`${retour(d)} ${idDe(d.name)}(${params(d, false)}) ${corpsFonction(d)}`)
for (const sym of ordreConst) {
  const d = constantes.get(sym)
  global = true
  const h = d.initializer && horsPar(d.initializer)
  if (h && ts.isArrowFunction(h)) {
    global = false
    protos.push(`${retour(h)} ${idDe(d.name)}(${params(h, true)});`)
    retourCourant = retour(h); generateur = false
    corps.push(`${retour(h)} ${idDe(d.name)}(${params(h, false)}) ${ts.isBlock(h.body) ? corpsFonction(h) : `{ return ${vers(h.body, retourCourant)}; }`}`)
    continue
  }
  const t = typeVar(sym, ck.getTypeAtLocation(d), d)
  const simple = (t === 'I' || t === 'double')
  const mut = !(d.parent.flags & ts.NodeFlags.Const)
  consts.push(`${simple && !mut ? 'static const ' : 'static '}${t} ${idDe(d.name)} = ${vers(d.initializer, t)};`)
  global = false
}
// les structs, une fois toutes les familles nommées (elles peuvent en appeler d'autres)
// absents, ces drapeaux valent OUI : le code ne les compare qu'à false
const VRAIS = new Set(['raccord', 'corps'])
const structsTxt = []
for (let fait = new Set(), k = 0; k < 20; k++) {
  const reste = [...nomStruct].filter(([, n]) => !fait.has(n))
  if (!reste.length) break
  for (const [rac, n] of reste) {
    fait.add(n)
    let s = `struct ${n} : Rc {\n`
    const visite = []
    for (const [champ] of champs(rac)) {
      if (!/^[A-Za-z_]\w*$/.test(champ)) { continue }
      const t = typeChamp(n, champ)
      s += `  ${t} ${id(champ)}${t === 'double' ? ' = nul' : t === 'bool' ? (VRAIS.has(champ) ? ' = true' : ' = false') : '{}'};\n`
      if (!t.startsWith('Fn<')) visite.push(`v.champ("${champ}", ${id(champ)});`)
    }
    s += `  template <class V> void visite(V &v) { ${visite.join(' ')} }\n};\n`
    structsTxt.push(s)
  }
}
const noms = [...[...classes.keys()].map((s) => s.name), ...nomsPris]
const sortie = `// FICHIER GÉNÉRÉ par godot/pont/traduit.cjs depuis src/ — ne pas modifier.
// Relancer : node godot/pont/traduit.cjs
#pragma once
#include "js.hpp"
namespace jeu {
using namespace js;
${noms.map((n) => `struct ${n};`).join('\n')}
${[...chaines].map(([s, n]) => `static const Str ${n}(${JSON.stringify(s)});`).join('\n')}
${structsTxt.join('\n')}
${classesTxt.join('\n')}
${protos.join('\n')}
${consts.join('\n')}
${corps.join('\n\n')}
} // namespace jeu
`
if (erreurs.length) { console.error([...new Set(erreurs)].join('\n')); console.error(`${new Set(erreurs).size} tournures non traduites`); if (!process.env.FORCE) process.exit(1) }
fs.mkdirSync(path.dirname(SORTIE), { recursive: true })
fs.writeFileSync(SORTIE, sortie)
console.log(`${fonctions.size} fonctions, ${classes.size} classes, ${constantes.size} constantes, ${nomStruct.size} familles d'objets, ${sortie.split('\n').length} lignes de C++, ${entiers.size} entiers`)
