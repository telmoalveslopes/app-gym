// uso: node pdftext.mjs <ficheiro.pdf> [tolerância] > saida.txt — texto por linhas (junta itens com y a menos de <tol> unidades), colunas " | "
import fs from 'node:fs';
import * as pdfjs from './node_modules/pdfjs-dist/legacy/build/pdf.mjs';
const data=new Uint8Array(fs.readFileSync(process.argv[2])),tol=+(process.argv[3]||1.5);
const doc=await pdfjs.getDocument({data,isEvalSupported:false,disableFontFace:true}).promise;
for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();
const its=tc.items.filter(it=>it.str&&it.str.trim()).map(it=>({x:it.transform[4],y:it.transform[5],s:it.str.trim()})).sort((a,b)=>b.y-a.y);
const rows=[];for(const it of its){const r=rows[rows.length-1];if(r&&r.y0-it.y<=tol)r.l.push(it);else rows.push({y0:it.y,l:[it]})}
console.log('=== PÁGINA '+p);rows.forEach(r=>console.log(r.l.sort((a,b)=>a.x-b.x).map(z=>z.s).join(' | ')))}
