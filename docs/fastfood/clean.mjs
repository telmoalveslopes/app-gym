// Limpa fastfood-extraido.json (+ telepizza.json se existir) -> fastfood-limpo.json
// Regras: tira nomes vazios, partidos ou que são títulos de secção; repetidos iguais ficam um;
// repetidos com valores diferentes (pizzas da Pizza Hut sem o tipo de massa) ficam só o primeiro da tabela.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const D = fileURLToPath(new URL('.', import.meta.url));
let all = JSON.parse(fs.readFileSync(D + 'fastfood-extraido.json', 'utf8'));
if (fs.existsSync(D + 'telepizza.json')) all = all.concat(JSON.parse(fs.readFileSync(D + 'telepizza.json', 'utf8')));
const SECT = /^(carbonaras|para partilhar|mexican|pizzas massa pan|molhos\)?|entradas?|especialidades|únicas|vegan|buffet|slice|sobremesas|bebidas|saladas|menus?|clássicas)$/i;
// saladas da Pizza Hut que perderam a palavra «Salada»
const SAL = new Set(['Caprese', 'Chicken Deluxe', 'Chicken Garden', 'Orange', 'Rústica', 'Summer']);
const fixName = o => {
  let n = String(o.n || '').replace(/\s+/g, ' ').replace(/Paõ/g, 'Pão').trim();
  if (o.c == 'Pizza Hut' && SAL.has(n)) n = 'Salada ' + n;
  if (o.c == 'Pizza Hut' && /^(BATATAS|CHICKEN|ASAS|PANxPAN)/.test(n)) n = n.toLowerCase().replace(/(^|\s)(\S)/g, (m, p, c) => p + c.toUpperCase()).replace(/Panxpan/, 'PANxPAN');
  return n.replace(/\s*\((apenas )?dispon[ií]vel[^)]*\)?$/i, '').replace(/\s*\((apenas disponível[^)]*)\)/i, '').replace(/\bA MAIOR\b/, 'A Maior').trim();
};
const bad = [], out = [], seen = new Map();
const unbal = n => (n.match(/\(/g) || []).length != (n.match(/\)/g) || []).length;
for (const o of all) {
  const n = fixName(o);
  if (!n) { bad.push([o.c, '(vazio)', o.g + o.u]); continue }
  if (n.length < 4 || /^[a-zà-ú]/.test(n) || unbal(n) || SECT.test(n)) { bad.push([o.c, n]); continue }
  const k = o.c + '|' + n.toLowerCase(), v = o.v.map(Number);
  if (seen.has(k)) { bad.push([o.c, n, JSON.stringify(seen.get(k).v) == JSON.stringify(v) ? 'repetido igual' : 'repetido (outra massa/tamanho)']); continue }
  const r = { c: o.c, n, g: o.g, u: o.u || 'g', v };
  seen.set(k, r); out.push(r);
}
fs.writeFileSync(D + 'fastfood-limpo.json', JSON.stringify(out));
const by = {}; out.forEach(o => by[o.c] = (by[o.c] || 0) + 1);
console.log('ficam', out.length, JSON.stringify(by), '| tirados', bad.length);
if (process.argv[2] == '-v') bad.forEach(b => console.log('  -', b.join(' | ')));
