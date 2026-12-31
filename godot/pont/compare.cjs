// Compare deux relevés du banc : les tableaux champ à champ, les parties au
// dernier chiffre. Sort en erreur au premier écart, salle par salle.
const fs = require('fs')
const [a, b] = [2, 3].map((i) => fs.readFileSync(process.argv[i], 'utf8').trim().split('\n'))
const noms = process.argv[4] ? fs.readFileSync(process.argv[4], 'utf8').trim().split('\n').map((x) => x.split('/').pop()) : []
const CHAMPS = 'count corps x y vitesse etats bu temps portes rayons dashs condensat gagne perdu derniere'.split(' ')
let rate = 0, niveaux = 0, points = 0
const vus = new Set()
function ecart(x, y, ou) {
  if (x === null || typeof x !== 'object' || y === null || typeof y !== 'object') return Object.is(x, y) || x === y ? null : `${ou} : ${JSON.stringify(x)} / ${JSON.stringify(y)}`
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
    // un drapeau absent vaut son défaut : le C++ l'écrit, le JSON l'omet
    const d = (o) => (o[k] === undefined ? (typeof (x[k] ?? y[k]) === 'boolean' ? ['raccord', 'corps'].includes(k) : undefined) : o[k])
    const r = d(x) === d(y) ? null : d(x) === undefined || d(y) === undefined ? `${ou}.${k} : ${JSON.stringify(x[k])} / ${JSON.stringify(y[k])}` : ecart(d(x), d(y), `${ou}.${k}`)
    if (r) return r
  }
  return null
}
if (a.length !== b.length) { console.log(`${a.length} lignes / ${b.length}`); rate++ }
for (let i = 0; i < Math.min(a.length, b.length); i++) {
  if (a[i][0] === 'N') {
    const [, k] = a[i].split(' ', 2); niveaux++
    const r = ecart(JSON.parse(a[i].slice(a[i].indexOf(' ', 2) + 1)), JSON.parse(b[i].slice(b[i].indexOf(' ', 2) + 1)), noms[k] ?? k)
    if (r) { rate++; console.log('NIVEAU ' + r) }
    continue
  }
  const x = a[i].split(' '), y = b[i].split(' '); points++
  if (vus.has(x[1])) continue
  for (let c = 1; c < x.length; c++) if (!Object.is(+x[c], +y[c]) && +x[c] !== +y[c]) { vus.add(x[1]); rate++; console.log(`PARTIE ${noms[x[1]] ?? x[1]} image ${x[2]} : ${CHAMPS[c - 3]} ${x[c]} / ${y[c]}`); break }
}
console.log(`${niveaux} tableaux, ${points} relevés, ${rate} écart(s)`)
process.exit(rate ? 1 : 0)
