// Gera src/js/13a-fastfood-data.js a partir de fastfood-limpo.json (correr clean.mjs antes)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const D = fileURLToPath(new URL('.', import.meta.url));
const l = JSON.parse(fs.readFileSync(D + 'fastfood-limpo.json', 'utf8'));
const r = v => Math.round(v * 100) / 100;
const rows = l.map(o => { const [k, P, C, F, fi, su, sa, sal] = o.v; return `${o.n.replace(/[|,]/g, ' ').replace(/\s+/g, ' ').trim()} (${o.c})|${o.g || 100}|${[k, P, C, F, fi, su, sa, Math.round(sal * 393)].map(r).join(',')}` });
const SRC = {"McDonald's":"Tabela oficial McDonald's Portugal (24-11-2026)","Domino's":"Tabela oficial Domino's Portugal (08-2023)","Taco Bell":"Tabela oficial Taco Bell / Ibersol (11-2026)","KFC":"Tabela oficial KFC / Ibersol (11-2026)","Pizza Hut":"Tabela oficial Pizza Hut / Ibersol (11-2026)","Telepizza":"Tabela oficial Telepizza Portugal (01-06-2026)","Burger King":"Valores oficiais do site burgerking.pt (30-11-2026)"};
const js = `// Fast food das cadeias em Portugal: tabelas oficiais (gerado por docs/fastfood/build-app.mjs, não editar à mão).
// Linhas: Nome (Cadeia)|porção|kcal,P,H,G,fibra,açúcar,saturada,sódio_mg por 100 g. ${l.length} produtos.
const FF_SRC=${JSON.stringify(SRC)};
const FDB_FF={'Fast food':${JSON.stringify(rows)}};
`;
fs.writeFileSync(D + '../../src/js/13a-fastfood-data.js', js);
console.log('ok', rows.length, (js.length / 1024).toFixed(0) + ' KB');
