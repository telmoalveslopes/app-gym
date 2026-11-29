// Tabelas Ibersol (vivabem.pt): Taco Bell, KFC, Pizza Hut. Cada produto: nome entre a linha «por 100g» e a linha «por unidade/fatia/dose».
// Só aceita se: (1) calorias batem com as macros nas duas linhas; (2) a razão unidade/100g é a mesma para kcal, gordura, hidratos e proteína.
import fs from 'node:fs';
const D=process.argv[2];const num=s=>+String(s).replace(',','.');const isN=s=>/^-?\d+([,.]\d+)?$/.test(String(s).trim());
const kok=v=>Math.abs(v.kc-(4*v.P+4*v.C+9*v.F))<=Math.max(20,.15*v.kc);
const CH={taco_bell:["Taco Bell",'kcal'],kfc:["KFC",'kj'],pizza_hut:["Pizza Hut",'kj']};
const out=[],bad=[];
for(const [f,[chain,first]] of Object.entries(CH)){const L=fs.readFileSync(D+'/'+f+'.txt','utf8').split(/\r?\n/);
 const seq=[];for(const line of L){const t=line.split(' | ').map(s=>s.trim()).filter(Boolean);if(!t.length||/^(=== |Data de|INFORMA|TABELA|Sal \(|Energia|\(kj\)|\(g\)|saturados|Lípidos|Por |por )$/i.test(t[0])&&t.length<3)continue;
  const ni=t.findIndex(isN);
  if(ni>0&&t.length-ni==8&&t.slice(ni).every(isN)){const lab=t.slice(0,ni).join(' ');const n=t.slice(ni).map(num);const [a,b,F,sa,C,su,P,sal]=n;const kc=first=='kcal'?a:b,kj=first=='kcal'?b:a;
   const kind=/100\s*(g|ml)/i.test(lab)?'H':/unidade|fatia|dose|bola|consumo|pedaço/i.test(lab)?'U':'X';seq.push({k:kind,lab,v:{kc,kj,F,sa,C,su,P,sal}})}
  else if(ni<0){const txt=t.filter(s=>!(s===s.toUpperCase()&&/[A-ZÁÉÍÓÚÇ]{3}/.test(s)&&t.length>1)).join(' ');
   if(/^(Data|INFORMA|TABELA|Energia|Sal|Lípidos|saturados|\(|…|\.\.\.|Por|por|Hidratos|Carbono|açuc|Proteínas|\d)/i.test(txt))continue;
   const last=seq[seq.length-1];if(last&&last.k=='N'&&/^[a-zà-ú(]/.test(txt))last.n+=' '+txt;else seq.push({k:'N',n:txt})}}
 for(let i=0;i<seq.length;i++){if(seq[i].k!='N')continue;const a=seq[i-1],b=seq[i+1];let H=null,U=null;
  if(a&&b&&a.k=='H'&&b.k=='U'){H=a;U=b}else if(a&&b&&a.k=='U'&&b.k=='H'){H=b;U=a}
  if(!H){bad.push(chain+' sem par: '+seq[i].n);continue}
  const h=H.v,u=U.v,r=h.kc>0?u.kc/h.kc:0,same=x=>h[x]<1&&u[x]<1||Math.abs(u[x]/(h[x]||1e-9)-r)<=Math.max(.12*r,.6/(h[x]||1));
  const tc=x=>x===x.toUpperCase()?x.toLowerCase().replace(/(^|[\s(\-\/])([a-zà-ú])/g,(m,p,c)=>p+c.toUpperCase()).replace(/\b(De|Do|Da|Com|E|Sem|Em|Ao|Dos|Das)\b/g,w=>w.toLowerCase()):x;
  const name=tc(seq[i].n).replace(/\s*\((consultar molhos)\)/i,'').replace(/\s+/g,' ').trim();
  if(!(kok(h)&&kok(u))){bad.push(chain+' calorias: '+name+' '+JSON.stringify(h));continue}
  if(!(r>0&&same('F')&&same('C')&&same('P'))){bad.push(chain+' unidade≠100g: '+name+' r='+r.toFixed(2));continue}
  const g=Math.round(r*100),ml=/100\s*ml/i.test(H.lab);
  out.push({c:chain,n:name,g,u:ml?'ml':'g',por:U.lab,v:[Math.round(h.kc),h.P,h.C,h.F,0,h.su,h.sa,h.sal]})}}
// junta com o ficheiro do McDonald's/Domino's
const prev=JSON.parse(fs.readFileSync(D+'/ff.json','utf8')).filter(o=>!['Taco Bell','KFC','Pizza Hut'].includes(o.c));
fs.writeFileSync(D+'/ff.json',JSON.stringify(prev.concat(out)));
console.log('ok',out.length,JSON.stringify(out.reduce((a,o)=>(a[o.c]=(a[o.c]||0)+1,a),{})));console.log('rejeitados',bad.length);bad.forEach(b=>console.log('  ',b));
out.filter((o,i)=>i%25==0).forEach(o=>console.log('exemplo',o.c,'|',o.n,'|',o.g+o.u,o.por,'|',o.v.join(',')));
