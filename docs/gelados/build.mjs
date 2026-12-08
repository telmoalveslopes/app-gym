// Gera src/js/13b-gelados-data.js a partir de docs/gelados/openfoodfacts-07-12-2026.json (Open Food Facts, licença ODbL).
// Correr: node docs/gelados/build.mjs
// Regras: só produtos com kcal, P, H, G, açúcar e saturada; as kcal têm de bater certo com as macros (±18 %);
// de Espanha só as marcas que também há em Portugal; sem repetidos; nomes em espanhol com as palavras mais comuns em português.
import fs from 'fs';
const D=JSON.parse(fs.readFileSync(new URL('./openfoodfacts-07-12-2026.json',import.meta.url)));
const foods=fs.readFileSync(new URL('../../src/js/13-foods-data.js',import.meta.url),'utf8');
const manual=new Set([...(foods.match(/'Gelados':\[(.*?)\]/s)||['',''])[1].matchAll(/['"]([^'"|]+)\|/g)].map(m=>m[1].toLowerCase()));

const BR=[[/^(hacendado|mercadona|mecadona)/,'Mercadona'],[/^(gelatelli|lidl|deluxe)/,'Lidl'],[/^continente/,'Continente'],[/^pingo doce/,'Pingo Doce'],
[/^(magnum|ola|olá|cornetto|corneto|frigo|calippo|solero|carte d.or|unilever|walls|miko)/,'Olá'],[/^(nestl|pirulo|nuii|maxibon|extr[eê]me|froneri|m[oö]venpick)/,'Nestlé'],
[/^h[aä]agen/,'Häagen-Dazs'],[/^(ben ?(&|and) ?jerr|b&j)/,"Ben & Jerry's"],[/^(auchan|polegar)/,'Auchan'],[/^(bon gelati|mucci|aldi)/,'Aldi'],[/^(kinder|ferrero)/,'Kinder'],
[/^oreo/,'Oreo'],[/^lotus/,'Lotus'],[/^valsoia/,'Valsoia'],[/^kalise/,'Kalise'],[/^prozis/,'Prozis'],[/^haribo/,'Haribo'],[/^carrefour/,'Carrefour'],[/^(dia|día)\b/,'Dia']];
const ESOK=new Set(['Olá','Nestlé','Häagen-Dazs',"Ben & Jerry's",'Mercadona','Lidl','Aldi','Auchan','Kinder','Oreo','Lotus','Valsoia','Kalise','Prozis','Haribo','Continente','Pingo Doce']);
const brand=p=>{const b0=(p.brands||'').split(',').map(s=>s.trim()).filter(Boolean);for(const b of b0){const t=BR.find(([r])=>r.test(b.toLowerCase()));if(t)return t[1]}
const nm=(p.product_name_pt||p.product_name_es||p.product_name||'');if(/filipinos/i.test(nm))return 'Filipinos';if(/magnum|cornetto|calippo|solero/i.test(nm))return 'Olá';
return b0[0]?b0[0].replace(/\b\w/g,c=>c.toUpperCase()):''};
const ES=[[/\bhelados?\b/gi,'Gelado'],[/\bvainilla\b/gi,'baunilha'],[/\bfresas?\b/gi,'morango'],[/\bs[aá]ndwich\b/gi,'Sandwich'],[/\bgalletas?\b/gi,'bolacha'],[/\blim[oó]n\b/gi,'limão'],
[/\bbomb[oó]n\b/gi,'bombom'],[/\btarrina\b/gi,'caixa'],[/\balmendras?\b/gi,'amêndoa'],[/\bturr[oó]n\b/gi,'torrão'],[/\bavellanas?\b/gi,'avelã'],[/\bpistacho\b/gi,'pistácio'],
[/\bcon\b/gi,'com'],[/\by\b/g,'e'],[/\bsin az[uú]cares?( a[ñn]adidos)?\b/gi,'sem açúcar'],[/\bsin\b/gi,'sem'],[/\bpolos?\b/gi,'gelado de pau'],[/\bcucuruchos?\b/gi,'cone'],
[/\bmini\b/gi,'Mini'],[/\bnaranja\b/gi,'laranja'],[/\bfrutos rojos\b/gi,'frutos vermelhos'],[/\bcaf[eé]\b/gi,'café'],[/\bleche\b/gi,'leite'],[/\bmango\b/gi,'manga'],[/\bpi[ñn]a\b/gi,'ananás'],[/\bsand[ií]a\b/gi,'melancia'],[/\bnata\b/gi,'nata'],[/\bcookies?\b/gi,m=>m]];
const clean=(s,es)=>{s=String(s||'').replace(/\s+/g,' ').replace(/[’`]/g,"'").trim();
s=s.replace(/\b\d+\s*[x×]\s*\d+([.,]\d+)?\s*(ml|g|gr)\b/gi,'').replace(/\b\d+([.,]\d+)?\s*(ml|l|g|gr|kg|uds?|unidades|un)\b\.?/gi,'').replace(/\b[x×]\s*\d+\b/gi,'').replace(/\(\s*\)/g,'').replace(/\s+/g,' ').replace(/[\s\-–,·]+$/,'').trim();
if(es)for(const [r,t] of ES)s=s.replace(r,t);
if(s.length>4&&s===s.toUpperCase())s=s.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());
s=s.charAt(0).toUpperCase()+s.slice(1);return s.replace(/\|/g,'/').slice(0,60)};
const sk0=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]+/g,' ');
// nomes corrigidos à mão (produtos conhecidos com nome estranho no Open Food Facts)
const RN={'Eis Remix Cookie':'Magnum Remix Cookie','Gelado Mag amd remix':'Magnum Almond Remix','Gelado bombom Filipinos':'Filipinos (gelado bombom)','Gelado bolacha nata Sandwich original':'Sandwich de nata original (Frigo)'};
// dose de 1 unidade quando o rótulo não a traz (Filipinos: a do outro registo do mesmo gelado no Open Food Facts)
const PU={'Filipinos (gelado bombom)':62};
const r1=v=>Math.round(v*10)/10;
const qty=q=>{q=String(q||'').toLowerCase().replace(',','.');const m=q.match(/(\d+(?:\.\d+)?)\s*(kg|g|gr|ml|l)\b/);if(!m)return 0;const v=+m[1];return m[2]=='kg'||m[2]=='l'?v*1000:v};
const rows=[],TG={},TUB=[],seen=new Set(),used=new Set(manual);let drop=0;
for(const [src,list] of [['pt',D.pt],['extra',D.extra],['es',D.es]])for(const p of list){
  const n=p.n||{},b=brand(p);if(!b){drop++;continue}if(src=='es'&&!ESOK.has(b)){drop++;continue}
  const k=+n.k,P=+n.P,C=+n.C,F=+n.F,fi=+n.fi||0,su=+n.su,sa=+n.sa,na=n.na!=null?Math.round(+n.na*1000):0;
  if([k,P,C,F,su,sa].some(v=>!isFinite(v)||n[v]===null)||n.k==null||n.P==null||n.C==null||n.F==null||n.su==null||n.sa==null){drop++;continue}
  const calc=4*P+4*C+9*F+2*fi;if(k<30||k>520||calc<=0||k/calc<.82||k/calc>1.18||su>C+.5||sa>F+.5||na>700){drop++;continue}
  const es=src=='es'||(!p.product_name_pt&&src=='extra');let nm=clean(p.product_name_pt||(es?p.product_name_es:'')||p.product_name,es&&!p.product_name_pt);
  nm=RN[nm]||nm;nm=nm.replace(/^(Glace|Eis)/i,'Gelado').replace(/^Ice cream/i,'Gelado');
  if(nm.length<3||sk0(nm.replace(new RegExp(b.replace(/[^\w ]/g,'.'),'i'),'')).replace(/(gelados?|helados?|glace|ice ?cream|icecream|premium|classic|original|deluxe|gelatelli|bon gelati)/g,'').trim().length<3){drop++;continue}
  if(!/gelado|helado|ice|glace|sorvete|sorbet|cone|magnum|cornetto|calippo|solero|maxibon|extr[eê]me|pirulo|sandwich|bombom|cookie|nata|baunilha|chocolate|morango|limão|caixa/i.test(nm))nm='Gelado '+nm;
  const key=(nm+'|'+b).toLowerCase(),vk=b+'|'+[k,P,C,F].map(r1).join(',');if(seen.has(key)||seen.has(vk)){drop++;continue}seen.add(key);seen.add(vk);
  if(used.has(nm.toLowerCase()))nm=nm+' - '+b;if(used.has(nm.toLowerCase())){drop++;continue}used.add(nm.toLowerCase());
  const s=+p.serving_quantity||0,q=qty(p.quantity),qs=String(p.quantity||'').toLowerCase().replace(',','.'),
    m=qs.match(/(\d+)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*g/)||qs.match(/(\d+(?:\.\d+)?)\s*g.*?\(\s*(\d+)\s*[x×]/),
    per=m?(/\(\s*\d+\s*[x×]/.test(qs)&&!/^\d+\s*[x×]/.test(qs)?+m[1]/+m[2]:+m[2]):0,
    u0=s>=20&&s<=200?s:per>=15&&per<=200?per:q>=15&&q<=130?q:0,tub=!u0;
  if(PU[nm]){rows.push(`${nm}|${PU[nm]}|${[k,P,C,F,fi,su,sa].map(r1).join(',')},${na}`);TG[nm]=b;continue}
  const u=tub?100:Math.round(u0);
  rows.push(`${nm}|${u}|${[k,P,C,F,fi,su,sa].map(r1).join(',')},${na}`);TG[nm]=b;if(tub)TUB.push(nm);
}
const out=`// Gelados do Open Food Facts (rótulos; PT e as marcas de Espanha que também há em Portugal). Gerado por docs/gelados/build.mjs a 07-12-2026: não editar à mão.
// Linhas: Nome|porção g|kcal,P,H,G,fibra,açúcar,saturada,sódio_mg por 100 g. ${rows.length} produtos.
const FDB_GEL={'Gelados':${JSON.stringify(rows)}};
const GEL_TG=${JSON.stringify(TG)};
const GEL_TUB=new Set(${JSON.stringify(TUB)});
`;
fs.writeFileSync(new URL('../../src/js/13b-gelados-data.js',import.meta.url),out);
console.log('produtos:',rows.length,'caixas:',TUB.length,'fora:',drop);
