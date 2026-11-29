// Pesquisa online de alimentos: Open Food Facts (produtos de marca, rótulos) e USDA FoodData Central (genéricos).
// Os alimentos escolhidos ficam guardados em S.cfoods (★) e passam a aparecer nos Recentes.
// chave: a de src/config.js (APPGYM_CLOUD.usda, grátis em https://fdc.nal.usda.gov/api-key-signup) ou a pública de demonstração (~30 pesquisas/hora por IP)
const USDA_KEY=(window.APPGYM_CLOUD||{}).usda||'DEMO_KEY',UCACHE=new Map(); // UCACHE: pesquisas já feitas nesta sessão (poupa o limite)
// número do nutriente USDA -> índice em NU; [fator] converte unidades quando preciso
const USDAM={'208':0,'957':0,'958':0,'203':1,'205':2,'204':3,'291':4,'269':5,'606':6,'601':7,'307':8,'320':9,'401':10,'328':11,'323':12,'430':13,'404':14,'405':15,'406':16,'415':17,'435':18,'418':19,
'301':20,'303':21,'304':22,'305':23,'306':24,'309':25,'317':26,'645':27,'646':28,'605':29,'255':32,'221':33,'262':34,'410':35,'421':36,'312':37,'315':38,
'512':40,'503':41,'504':42,'505':43,'502':46,'501':47,'510':48,'539':51,'209':52,'213':53,'851':54,'629':55,'621':56,'675':57,'319':58,'321':59,'322':60,'337':61,'338':62,'325':63,'326':64,'428':66,'313':69,
'507':72,'509':73,'513':74,'511':75,'514':76,'515':77,'516':78,'517':79,'518':80};
let OS={src:'',q:'',st:'',res:[],eq:''};
function onlCard(){const q=(FS.q||'').trim(),ok=q.length>=3;return `<div class="card" style="margin-top:14px"><h2>🌍 ${x('onl')}</h2><div class="mut" style="margin-bottom:8px">${x('onlh')}</div>
<button class="btn ${ok?'':'alt'} full" ${ok?'':'disabled'} onclick="onlS('off')">${x('offb')}</button><button class="btn alt full" ${ok?'':'disabled'} onclick="onlS('usda')">${x('usdab')}</button><div id="ores">${onlRes()}</div></div>`}
function onlRes(){if(OS.q!==(FS.q||'').trim())return'';if(OS.st=='load')return `<div class="mut">${x('srch')}</div>`;if(OS.st=='err')return `<div class="mut">${x('neterr')}</div>`;if(OS.st=='rl')return `<div class="mut">${x('usdarl')}</div>`;if(OS.st=='ok'&&!OS.res.length)return `<div class="mut">${x('nores')}</div>`;
return (OS.src=='usda'&&OS.eq&&norm(OS.eq)!=norm(OS.q)?`<div class="mut" style="margin:4px 0">🔤 ${x('usdaq')}: <b style="color:var(--tx)">${esc(OS.eq)}</b></div>`:'')+OS.res.map((r,i)=>`<div class="row" style="cursor:pointer" onclick="onlPick(${i})"><div class="grow">${esc(r.pt||r.n)}<div class="mut">${r.pt&&r.pt!=r.n?esc(r.n)+' · ':''}${esc(r.b||'')}${r.b?' · ':''}${OS.src=='off'?'Open Food Facts':'USDA'}</div></div><span class="mut">${r.k!=null?Math.round(r.k)+' kcal':r.nv?x('offnv0'):'›'}</span></div>`).join('')}
// kcal como em usdaFood: a 208 tem prioridade; senão a primeira de 957/958
const usdaK=f=>{const n=f.foodNutrients||[],a=n.find(z=>String(z.nutrientNumber)=='208');return a?a.value:(n.find(z=>['957','958'].includes(String(z.nutrientNumber)))||{}).value};
const drawOR=()=>{const e=$('#ores');if(e)e.innerHTML=onlRes()};
// produto do Open Food Facts sem valores nutricionais (muitos em Portugal): não se guarda com zeros; abre «criar alimento» com o nome e o código
const offEmpty=f=>!(+f.v[0])&&!(+f.v[1])&&!(+f.v[2])&&!(+f.v[3]);
Object.assign(D,{offnv:['Este produto ainda não tem os valores no Open Food Facts. Copia-os do rótulo (por 100 g): fica para ti e para toda a gente.',"This product has no nutrition values on Open Food Facts yet. Copy them from the label (per 100 g): it's saved for you and everyone."],offnv0:['sem valores','no values']});
// Open Food Facts: duas pesquisas ao mesmo tempo, uma só com produtos vendidos em Portugal (aparecem primeiro, 🇵🇹) e outra no mundo.
// A pesquisa procura no nome e na marca (ex.: «mimosa», «leite mimosa»). Se nada aparecer com várias palavras, tenta sem a última.
// O índice de pesquisa quase nunca traz os valores (a ficha completa traz): por isso, depois de mostrar a lista, vão-se buscar as fichas
// dos primeiros 10 (3 de cada vez, guardadas em OPC) para mostrar as kcal; só os confirmados sem valores passam para o fim («sem valores»).
const OCACHE=new Map(),OPC=new Map();
async function offDetails(q){const l=OS.res.slice(0,10).filter(r=>r.k==null&&!r.nv);let i=0;
const one=async r=>{let k=OPC.get(r.id);if(k===undefined){try{const j=await (await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(r.id)+'.json?fields=nutriments')).json();const n=(j&&j.product&&j.product.nutriments)||{};
k=+n['energy-kcal_100g']>0?+n['energy-kcal_100g']:+n['energy-kj_100g']>0?n['energy-kj_100g']/4.184:+n.energy_100g>0?n.energy_100g/4.184:(+n.proteins_100g||+n.carbohydrates_100g||+n.fat_100g)?0:-1;OPC.set(r.id,k)}catch(e){return}}
if(k<0)r.nv=true;else r.k=k};
await Promise.all([0,1,2].map(async()=>{while(i<l.length){await one(l[i++]);if(OS.q===q&&OS.src=='off')drawOR()}}));
if(OS.q===q&&OS.src=='off'){OS.res.sort((a,b)=>(a.nv-b.nv)||(b.pt0-a.pt0));drawOR()}}
async function offSearch(q){if(OCACHE.has(q))return OCACHE.get(q);
const get=async s=>{const r=await fetch('https://search.openfoodfacts.org/search?q='+encodeURIComponent(s)+'&page_size=25&fields=code,product_name,brands,quantity,countries,nutriments');if(!r.ok)throw r.status;return (await r.json()).hits||[]};
const lq=q.replace(/["\\:()\[\]{}^~*?!+\-&|\/]/g,' ').replace(/\s+/g,' ').trim();if(!lq)return[];
const run=async s=>{const [pt,w]=await Promise.all([get(s+' countries:"en:portugal"').catch(()=>[]),get(s)]);return[...pt,...w]};
let hits=await run(lq);const ws=lq.split(' ');if(!hits.length&&ws.length>1)hits=await run(ws.slice(0,-1).join(' '));
const seen=new Set(),out=[];for(const h of hits){if(!h.product_name||!h.code||seen.has(h.code))continue;seen.add(h.code);
const pt=(h.countries||[]).includes('en:portugal'),nu=h.nutriments||{},kc=+nu['energy-kcal_100g']>=0?+nu['energy-kcal_100g']:+nu['energy-kj_100g']>0?nu['energy-kj_100g']/4.184:+nu.energy_100g>0?nu.energy_100g/4.184:null,hasV=kc!=null&&(kc>0||+nu.proteins_100g>0||+nu.carbohydrates_100g>0||+nu.fat_100g>0);
out.push({id:h.code,n:h.product_name,pt0:pt,k:hasV?kc:null,nv:false,b:[(pt?'🇵🇹':''),(h.brands||[]).map(b=>String(b).replace(/^xx:/,'')).join(', '),h.quantity].filter(Boolean).join(' · ')})}
out.sort((a,b)=>b.pt0-a.pt0);const r=out.slice(0,30);OCACHE.set(q,r);return r}
async function onlS(src){const q=(FS.q||'').trim();if(q.length<3)return;OS={src,q,st:'load',res:[]};drawOR();
try{if(src=='off'){OS.res=await offSearch(q)}
else{const [eq]=usdaQ(q);OS.eq=eq;let fs=UCACHE.get(eq);if(!fs){const r=await fetch('https://api.nal.usda.gov/fdc/v1/foods/search?api_key='+USDA_KEY+'&query='+encodeURIComponent(eq)+'&dataType=Foundation,SR%20Legacy&pageSize=60');
if(r.status==429){OS.st='rl';if(OS.q===(FS.q||'').trim())drawOR();return}const j=await r.json();if(j.error)throw j.error;fs=usdaRank(j.foods||[],eq).slice(0,25);UCACHE.set(eq,fs)}
OS.res=fs.map(f=>({id:f.fdcId,n:f.description,pt:usdaPT(f.description),b:f.foodCategory||'',k:usdaK(f),raw:f}))}
OS.st='ok'}catch(e){OS.st='err'}if(OS.q===(FS.q||'').trim())drawOR();if(src=='off'&&OS.st=='ok')offDetails(q)}
function usdaFood(f){const v=Array(NU.length).fill(0),seen={};(f.foodNutrients||[]).forEach(z=>{const k=String(z.nutrientNumber),i=USDAM[k];if(i===undefined||!(+z.value>=0))return;
if(i===0){if(seen.k&&k!='208')return;if(k=='208')seen.k=1}v[i]=Math.round(z.value*1000)/1000;seen[k]=+z.value});
v[44]=(seen['506']||0)+(seen['507']||0);v[45]=(seen['508']||0)+(seen['509']||0);v[30]=(seen['851']||0)+(seen['629']||0)+(seen['621']||0)+(seen['631']||0);v[31]=seen['675']||seen['618']||0;if(!v[57])v[57]=v[31];
if(!v[0])v[0]=Math.round(4*v[1]+4*v[2]+9*v[3]);let n=usdaPT(f.description)+' (USDA)';if(fInfo(n))n+=' '+f.fdcId;return{n,c:'★',u:100,v,src:'USDA',fdc:f.fdcId}}
async function onlPick(i){const r=OS.res[i];if(!r)return;let f=null;
if(OS.src=='usda'){const ex=S.cfoods.find(c=>c.src=='USDA'&&(c.fdc==r.id||c.n.startsWith(r.n+' (USDA)')||(r.pt&&c.n.startsWith(r.pt+' (USDA)'))));f=ex||usdaFood(r.raw);if(!ex)S.cfoods.push(f);if(typeof shareFood=='function')shareFood(f,'usda',r.id)}
else{const known=S.barcodes[r.id];if(known&&fInfo(known))f=fInfo(known);else{OS.st='load';drawOR();try{const j=await (await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(r.id)+'.json?fields=product_name,brands,nutriments,serving_quantity')).json();
if(!j||j.status!=1)throw 0;f=offFood(j.product,r.id);if(offEmpty(f)){OS.st='ok';drawOR();FS.sel=null;FS.mk={n:f.n,v:['','','','',''],bc:String(r.id),why:'offnv'};drawFD();return}f.src='Open Food Facts';S.cfoods.push(f);S.barcodes[r.id]=f.n;if(typeof shareFood=='function')shareFood({...f,brand:j.product.brands||''},'off',r.id,r.id)}catch(e){OS.st='err';drawOR();return}}}
save();OS.st='ok';FS.sel=f.n;FS.g=f.u||100;drawFD()}
