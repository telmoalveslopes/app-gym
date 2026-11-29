// converte os textos das tabelas oficiais em JSON: {c,n,g,u,v:[kcal,P,C,F,fibra,açúcar,saturada,sal] por 100 g}
import fs from 'node:fs';
const D=process.argv[2];const num=s=>+String(s).replace(',','.');const isN=s=>/^-?\d+([,.]\d+)?$/.test(String(s).trim());
const alc=n=>/cerveja|sagres|super bock|coral|vinho|sidra/i.test(n);const kok0=v=>Math.abs(v[0]-(4*v[1]+4*v[2]+9*v[3]+2*v[4]))<=Math.max(25,.2*v[0]);
const kok=(v,n)=>kok0(v)||(alc(n||'')&&v[0]>=4*v[1]+4*v[2]+9*v[3]);const out=[],bad=[],skip=[];
const title=s=>s.toLowerCase().replace(/(^|[\s(\-\/])([a-zà-ú])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\bMc(\w)/g,(m,a)=>'Mc'+a.toUpperCase());
// McDonald's: nome | porção | kJ | kcal | % | P | % | C | % | açúc | % | G | % | sat | % | fibra | sal | %
{const L=fs.readFileSync(D+'/mcd.txt','utf8').split(/\r?\n/);let prev='',cat='';
for(const line of L){const t=line.split(' | ').map(s=>s.trim());
 const por=/^(\d+([,.]\d+)?)\s*(g|mL|ml|mg)$/;
 let name=null,d=null;
 if(t.length==18&&por.test(t[1])){name=t[0];d=t.slice(1)}else if(t.length==17&&por.test(t[0])){name=prev;d=t}
 if(d&&d.slice(1).every(isN)){const m=d[0].match(por),gr=num(m[1])*(m[3]=='mg'?.001:1);
  if(gr<3){skip.push('mcd '+name+' (porção '+d[0]+')');prev='';continue}
  const kc=num(d[2]),P=num(d[4]),C=num(d[6]),su=num(d[8]),F=num(d[10]),sa=num(d[12]),fi=num(d[14]),sal=num(d[15]),f=100/gr,r=x=>Math.round(x*f*10)/10;
  const v=[Math.round(kc*f),r(P),r(C),r(F),r(fi),r(su),r(sa),r(sal)];const o={c:"McDonald's",cat,n:name,g:gr,u:m[3].toLowerCase()=='ml'?'ml':'g',v,por:[kc,P,C,F]};
  if(/SEM GL/.test(cat))o.n+=' (sem glúten)';o.n=o.n.replace(/\s*-?\s*\(dispon[íi]vel apenas nas Ilhas\)/i,' (Ilhas)');(kc<2||kok(v,name)?out:bad).push(o);prev=''}
 else{if(t.length==1&&!/^(=== |Page |\d+ novembro|UNIDADE|CONSUMO|legislada|\(DDR\)|Não$|Referência|Dose)/.test(t[0])){if(t[0]===t[0].toUpperCase()&&/[A-Z]/.test(t[0])){cat=t[0];prev=''}else if(prev&&/^[a-zà-ú(]/.test(t[0]))prev+=' '+t[0];else prev=t[0]}else if(t.length>1)prev=''}}}
// Domino's: nome | kcal | kJ | P | C | açúc | G | sat | fibra | sal  (por 100 g)
{const L=fs.readFileSync(D+'/dominos.txt','utf8').split(/\r?\n/);let on=false;
for(const line of L){if(line.includes('PÁGINA 4'))on=true;if(!on)continue;const t=line.split(' | ').map(s=>s.trim());
 if(t.length==10&&!isN(t[0])&&t.slice(1).every(isN)){const [kc,kj,P,C,su,F,sa,fi,sal]=t.slice(1).map(num);
  
  const v=[Math.round(kc),P,C,F,fi,su,sa,sal];const o={c:"Domino's",n:t[0],g:100,u:'g',v};(kok(v,t[0])?out:bad).push(o)}
 else if(t.length>1&&t.some(isN)&&!/^(KCAL|DOS|PRODUTO|VALOR|DECLARA)/.test(t[0]))skip.push('dominos linha partida: '+line.slice(0,70))}}
fs.writeFileSync(D+'/ff.json',JSON.stringify(out));
console.log('ok',out.length,'por cadeia',JSON.stringify(out.reduce((a,o)=>(a[o.c]=(a[o.c]||0)+1,a),{})));
console.log('REJEITADOS (calorias não batem):',bad.length);bad.forEach(b=>console.log('  ',b.c,b.n,JSON.stringify(b.v||b)));
console.log('IGNORADOS:',skip.length);skip.forEach(s=>console.log('  ',s));
