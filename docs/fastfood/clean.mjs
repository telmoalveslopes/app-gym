// Limpa fastfood-extraido.json (+ telepizza.json se existir) -> fastfood-limpo.json
// Regras: tira nomes vazios, partidos ou que são títulos de secção; repetidos iguais ficam um;
// Pizza Hut: o tipo de massa vem da ordem da tabela oficial (títulos das secções escritos ao alto, lidos a 30-11-2026):
//   1.º bloco «Média» = massa Pan, bloco sem «Média» = Cheesy Bites, 2.º bloco «Média» = São Francisco. Nomes perdidos recuperados pela ordem do PDF.
// Outros repetidos com valores diferentes: fica só o primeiro.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const D = fileURLToPath(new URL('.', import.meta.url));
let all = JSON.parse(fs.readFileSync(D + 'fastfood-extraido.json', 'utf8'));
const NPH = all.length; // índices só do ficheiro da extração (a Pizza Hut está lá)
if (fs.existsSync(D + 'telepizza.json')) all = all.concat(JSON.parse(fs.readFileSync(D + 'telepizza.json', 'utf8')));
const SECT = /^(carbonaras|para partilhar|mexican|pizzas massa pan|molhos\)?|entradas?|especialidades|únicas|vegan|buffet|slice|sobremesas|bebidas|saladas|menus?|clássicas)$/i;
// saladas da Pizza Hut que perderam a palavra «Salada»
const SAL = new Set(['Caprese', 'Chicken Deluxe', 'Chicken Garden', 'Orange', 'Rústica', 'Summer']);
// nomes vazios recuperados (índice → nome) e massa por blocos de índices
const PH_NOME = {814:'Original Hot&Honey Média',819:'Serrana Média',846:'Calabresa Carbonara',851:'Original Hot&Honey',869:'Havaiana Média'};
const PH_MASSA = i => i>=809&&i<=824?'massa Pan':i>=846&&i<=861?'Cheesy Bites':i>=862&&i<=876?'São Francisco':'';
const fixName = (o,i) => {
  let n = String((o.c=='Pizza Hut'&&i<NPH&&PH_NOME[i])||o.n || '').replace(/\s+/g, ' ').replace(/Paõ/g, 'Pão').trim();
  if (o.c == 'Pizza Hut' && SAL.has(n)) n = 'Salada ' + n;
  if (o.c == 'Pizza Hut' && /^(BATATAS|CHICKEN|ASAS|PANxPAN)/.test(n)) n = n.toLowerCase().replace(/(^|\s)(\S)/g, (m, p, c) => p + c.toUpperCase()).replace(/Panxpan/, 'PANxPAN');
  if (o.c == 'Pizza Hut' && i < NPH && PH_MASSA(i) && n && !SECT.test(n)) n += ' (' + PH_MASSA(i) + ')';
  return n.replace(/\s*\((apenas )?dispon[ií]vel[^)]*\)?$/i, '').replace(/\s*\((apenas disponível[^)]*)\)/i, '').replace(/\bA MAIOR\b/, 'A Maior').trim();
};
const bad = [], out = [], seen = new Map();
const unbal = n => (n.match(/\(/g) || []).length != (n.match(/\)/g) || []).length;
if (fs.existsSync(D + 'burgerking.json')) all = all.concat(JSON.parse(fs.readFileSync(D + 'burgerking.json', 'utf8')));
for (const [i, o] of all.entries()) {
  const n = fixName(o, i);
  if (!n) { bad.push([o.c, '(vazio)', o.g + o.u]); continue }
  if (n.length < 3 || /^[a-zà-ú]/.test(n) || unbal(n) || SECT.test(n)) { bad.push([o.c, n]); continue }
  const k = o.c + '|' + n.toLowerCase(), v = o.v.map(Number);
  if (seen.has(k)) { bad.push([o.c, n, JSON.stringify(seen.get(k).v) == JSON.stringify(v) ? 'repetido igual' : 'repetido (outra massa/tamanho)']); continue }
  const r = { c: o.c, n, g: o.g, u: o.u || 'g', v };
  seen.set(k, r); out.push(r);
}
fs.writeFileSync(D + 'fastfood-limpo.json', JSON.stringify(out));
const by = {}; out.forEach(o => by[o.c] = (by[o.c] || 0) + 1);
console.log('ficam', out.length, JSON.stringify(by), '| tirados', bad.length);
if (process.argv[2] == '-v') bad.forEach(b => console.log('  -', b.join(' | ')));
