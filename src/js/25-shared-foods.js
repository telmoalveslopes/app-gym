// ===== Alimentos da comunidade (tabela foods_shared no Supabase, ver supabase/schema.sql) =====
// Quando alguém com conta escolhe um alimento do Open Food Facts / USDA ou cria um com rótulo, ele vai para a cache partilhada.
// A pesquisa de alimentos mostra primeiro os da comunidade (mais usados primeiro) e o código de barras procura lá antes do Open Food Facts.
// Escrever só pela função share_food (valida tudo no servidor). Se a tabela ainda não existir, tudo isto fica calado.
// Só aparecem a todos alimentos VERIFICADOS: USDA logo; Open Food Facts se as calorias baterem com as macros; criados à mão depois de o admin
// aprovar (painel em Alunos → Admin). Um erro reportado (⚠️) tira o alimento da pesquisa até o admin rever.
let SHC=new Map(),SHT=null,SHQ='',SHR=[];
const shOn=()=>!!(CU&&SB);
// envia um alimento para a comunidade (sem esperar pela resposta)
function shareFood(f,src,ext,barcode){if(!shOn()||!f||!f.n||!Array.isArray(f.v))return;
const v=f.v.slice(0,120).map(z=>Math.max(0,Math.round((+z||0)*1000)/1000));if(v.length<5||v[0]>1000)return;
try{SB.rpc('share_food',{p:{src,ext:ext?String(ext):'',name:String(f.n).replace(/ \(USDA\)( \d+)?$/,'').slice(0,120),brand:f.brand||'',barcode:barcode||'',unit:+f.u||100,v}}).then(()=>{},()=>{})}catch(e){}}
// pesquisa (com atraso de 350 ms enquanto se escreve; resultados guardados por pesquisa)
function shSearch(q){q=norm(String(q||'')).replace(/[^a-z0-9 \-]/g,' ').replace(/\s+/g,' ').trim();SHQ=q;clearTimeout(SHT);
if(!shOn()||q.length<2){SHR=[];return drawSH()}if(SHC.has(q)){SHR=SHC.get(q);return drawSH()}
SHT=setTimeout(async()=>{try{const {data,error}=await SB.from('foods_shared').select('id,k,name,brand,barcode,src,unit,v,uses,verified,created_by').ilike('name_n','%'+q+'%').order('uses',{ascending:false}).limit(25);
if(error)throw error;SHC.set(q,data||[]);if(SHQ===q){SHR=data||[];drawSH()}}catch(e){SHC.set(q,[]);if(SHQ===q){SHR=[];drawSH()}}},350)}
function shCard(){const own=new Set([...S.cfoods,...FOODS].map(f=>f.n)),l=SHR.filter(r=>!own.has(r.name)&&!own.has(r.name+' (USDA)'));if(!l.length)return'';
return `<div class="card" style="margin-top:10px"><h2>👥 ${x('sh_t')}</h2><div class="mut" style="margin-bottom:4px">${x('sh_h')}</div>${l.map(r=>`<div class="row" style="cursor:pointer" data-k="${esc(r.k)}" onclick="shPick(this.dataset.k)"><div class="grow">${esc(r.name)}<div class="mut">${r.brand?esc(r.brand)+' · ':''}${r.src=='off'?'Open Food Facts':r.src=='usda'?'USDA':x('sh_user')} · ${r.uses}× ${x('sh_used')}</div></div><span class="mut">${Math.round(+r.v[0]||0)} kcal/100g</span>${r.verified&&r.created_by!==CU.id?`<button class="btn alt sm" title="${x('sh_rep')}" onclick="event.stopPropagation();shReport(${+r.id})">⚠️</button>`:''}</div>${r.verified?'':`<div class="mut" style="font-size:12px;margin:-4px 0 6px">⏳ ${x('sh_pend')}</div>`}`).join('')}</div>`}
async function shReport(id){if(!confirm(x('sh_repq')))return;try{await SB.rpc('report_food',{p_id:id})}catch(e){}SHC.clear();SHR=SHR.filter(r=>r.id!==id);drawSH();alert(x('sh_repok'))}
// --- admin: alimentos por aprovar ou reportados ---
let SHA=null;
async function shAdmLoad(){try{const {data,error}=await SB.from('foods_shared').select('id,k,name,brand,src,v,uses,reports,verified').eq('verified',false).order('reports',{ascending:false}).limit(60);if(error)throw error;SHA=data||[]}catch(e){SHA=[]}if(tab=='alunos')R()}
const kcalOk=v=>Math.abs(v[0]-(4*v[1]+4*v[2]+9*v[3]))<=Math.max(40,.2*v[0]);
function shAdmCard(){if(SHA===null){setTimeout(shAdmLoad,0);return ''}return `<div class="card"><h2>🥗 ${x('sh_adm')}<span class="cnt">${SHA.length}</span></h2><div class="mut" style="margin-bottom:6px">${x('sh_admh')}</div>${SHA.map(r=>`<div class="pre"><b>${esc(r.name)}</b>${r.brand?` <span class="mut">· ${esc(r.brand)}</span>`:''}<div class="mut" style="font-size:13px">${r.src=='off'?'Open Food Facts':r.src=='usda'?'USDA':x('sh_user')} · ${Math.round(r.v[0])} kcal · P ${r.v[1]} · H ${r.v[2]} · G ${r.v[3]} /100 g ${kcalOk(r.v)?'':'· ⚠️ '+x('sh_kbad')}${r.reports?' · ⚠️ '+r.reports+' '+x('sh_reps'):''}</div><div style="display:flex;gap:8px;margin-top:8px"><button class="btn ar sm" style="flex:1" onclick="shAdm(${+r.id},1)">✓ ${x('sh_ok')}</button><button class="btn red sm" onclick="shAdm(${+r.id},0)">🗑</button></div></div>`).join('')||`<div class="mut">${x('sh_none')}</div>`}</div>`}
async function shAdm(id,ok){if(!ok&&!confirm(x('sh_delq')))return;try{if(ok)await SB.rpc('admin_food',{p_id:id,p_ok:true});else await SB.from('foods_shared').delete().eq('id',id)}catch(e){}SHC.clear();shAdmLoad()}
const drawSH=()=>{const e=$('#fsh');if(e)e.innerHTML=shCard()};
// escolher um alimento da comunidade: fica nos «Os meus» (★) e conta mais um uso
function shPick(k){const r=SHR.find(z=>z.k===k);if(!r)return;let n=r.name;if(!fInfo(n)){const v=Array(NU.length).fill(0);r.v.forEach((z,i)=>{if(i<v.length)v[i]=+z||0});
const f={n,c:'★',u:+r.unit||100,v,src:x('sh_t')};S.cfoods.push(f);if(r.barcode&&!S.barcodes[r.barcode])S.barcodes[r.barcode]=n;save()}
shareFood(fInfo(n),r.src,String(r.k).split(':')[1]||'',r.barcode);FS.sel=n;FS.g=fInfo(n).u||100;drawFD()}
// código de barras: procura primeiro na comunidade
async function shBarcode(code){if(!shOn()||!code)return null;try{const {data}=await SB.from('foods_shared').select('id,k,name,brand,barcode,src,unit,v,uses,verified,created_by').eq('barcode',code).limit(1);
const r=data&&data[0];if(!r)return null;let n=r.name;if(!fInfo(n)){const v=Array(NU.length).fill(0);r.v.forEach((z,i)=>{if(i<v.length)v[i]=+z||0});S.cfoods.push({n,c:'★',u:+r.unit||100,v,src:x('sh_t')})}
S.barcodes[code]=n;save();shareFood(fInfo(n),r.src,String(r.k).split(':')[1]||'',code);return n}catch(e){return null}}
Object.assign(D,{sh_rep:['Reportar erro neste alimento','Report a mistake in this food'],sh_repq:['Os valores deste alimento estão errados? Ele deixa de aparecer a toda a gente até o admin o rever.',"Are this food's values wrong? It will stop showing to everyone until the admin reviews it."],sh_repok:['Obrigado! O alimento foi escondido até ser revisto.','Thanks! The food is hidden until reviewed.'],sh_pend:['Só tu vês este alimento até ser aprovado.','Only you see this food until it is approved.'],sh_adm:['Alimentos por aprovar','Foods to approve'],sh_admh:['Criados à mão, com calorias que não batem certo, ou reportados. Só aparecem a todos depois de aprovados.','Hand-made, with calories that do not add up, or reported. Shown to everyone only after approval.'],sh_kbad:['calorias não batem com as macros','calories do not match macros'],sh_reps:['reportes','reports'],sh_ok:['Aprovar','Approve'],sh_none:['Nada para rever.','Nothing to review.'],sh_delq:['Apagar este alimento da comunidade? (Quem já o guardou mantém a sua cópia.)','Delete this food from the community? (People who saved it keep their copy.)'],sh_t:['Alimentos da comunidade','Community foods'],sh_h:['Encontrados ou criados por outras pessoas da App Gym.','Found or created by other App Gym users.'],sh_user:['criado por um utilizador','created by a user'],sh_used:['usado','used']});
