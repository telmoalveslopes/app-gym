// ===== Alimentos da comunidade (tabela foods_shared no Supabase, ver supabase/schema.sql) =====
// Quando alguém com conta escolhe um alimento do Open Food Facts / USDA ou cria um com rótulo, ele vai para a cache partilhada.
// A pesquisa de alimentos mostra primeiro os da comunidade (mais usados primeiro) e o código de barras procura lá antes do Open Food Facts.
// Escrever só pela função share_food (valida tudo no servidor). Se a tabela ainda não existir, tudo isto fica calado.
let SHC=new Map(),SHT=null,SHQ='',SHR=[];
const shOn=()=>!!(CU&&SB);
// envia um alimento para a comunidade (sem esperar pela resposta)
function shareFood(f,src,ext,barcode){if(!shOn()||!f||!f.n||!Array.isArray(f.v))return;
const v=f.v.slice(0,120).map(z=>Math.max(0,Math.round((+z||0)*1000)/1000));if(v.length<5||v[0]>1000)return;
try{SB.rpc('share_food',{p:{src,ext:ext?String(ext):'',name:String(f.n).replace(/ \(USDA\)( \d+)?$/,'').slice(0,120),brand:f.brand||'',barcode:barcode||'',unit:+f.u||100,v}}).then(()=>{},()=>{})}catch(e){}}
// pesquisa (com atraso de 350 ms enquanto se escreve; resultados guardados por pesquisa)
function shSearch(q){q=norm(String(q||'')).replace(/[^a-z0-9 \-]/g,' ').replace(/\s+/g,' ').trim();SHQ=q;clearTimeout(SHT);
if(!shOn()||q.length<2){SHR=[];return drawSH()}if(SHC.has(q)){SHR=SHC.get(q);return drawSH()}
SHT=setTimeout(async()=>{try{const {data,error}=await SB.from('foods_shared').select('k,name,brand,barcode,src,unit,v,uses').ilike('name_n','%'+q+'%').order('uses',{ascending:false}).limit(25);
if(error)throw error;SHC.set(q,data||[]);if(SHQ===q){SHR=data||[];drawSH()}}catch(e){SHC.set(q,[]);if(SHQ===q){SHR=[];drawSH()}}},350)}
function shCard(){const own=new Set([...S.cfoods,...FOODS].map(f=>f.n)),l=SHR.filter(r=>!own.has(r.name)&&!own.has(r.name+' (USDA)'));if(!l.length)return'';
return `<div class="card" style="margin-top:10px"><h2>👥 ${x('sh_t')}</h2><div class="mut" style="margin-bottom:4px">${x('sh_h')}</div>${l.map(r=>`<div class="row" style="cursor:pointer" data-k="${esc(r.k)}" onclick="shPick(this.dataset.k)"><div class="grow">${esc(r.name)}<div class="mut">${r.brand?esc(r.brand)+' · ':''}${r.src=='off'?'Open Food Facts':r.src=='usda'?'USDA':x('sh_user')} · ${r.uses}× ${x('sh_used')}</div></div><span class="mut">${Math.round(+r.v[0]||0)} kcal/100g</span></div>`).join('')}</div>`}
const drawSH=()=>{const e=$('#fsh');if(e)e.innerHTML=shCard()};
// escolher um alimento da comunidade: fica nos «Os meus» (★) e conta mais um uso
function shPick(k){const r=SHR.find(z=>z.k===k);if(!r)return;let n=r.name;if(!fInfo(n)){const v=Array(NU.length).fill(0);r.v.forEach((z,i)=>{if(i<v.length)v[i]=+z||0});
const f={n,c:'★',u:+r.unit||100,v,src:x('sh_t')};S.cfoods.push(f);if(r.barcode&&!S.barcodes[r.barcode])S.barcodes[r.barcode]=n;save()}
shareFood(fInfo(n),r.src,String(r.k).split(':')[1]||'',r.barcode);FS.sel=n;FS.g=fInfo(n).u||100;drawFD()}
// código de barras: procura primeiro na comunidade
async function shBarcode(code){if(!shOn()||!code)return null;try{const {data}=await SB.from('foods_shared').select('k,name,brand,barcode,src,unit,v,uses').eq('barcode',code).limit(1);
const r=data&&data[0];if(!r)return null;let n=r.name;if(!fInfo(n)){const v=Array(NU.length).fill(0);r.v.forEach((z,i)=>{if(i<v.length)v[i]=+z||0});S.cfoods.push({n,c:'★',u:+r.unit||100,v,src:x('sh_t')})}
S.barcodes[code]=n;save();shareFood(fInfo(n),r.src,String(r.k).split(':')[1]||'',code);return n}catch(e){return null}}
Object.assign(D,{sh_t:['Alimentos da comunidade','Community foods'],sh_h:['Encontrados ou criados por outras pessoas da App Gym.','Found or created by other App Gym users.'],sh_user:['criado por um utilizador','created by a user'],sh_used:['usado','used']});
