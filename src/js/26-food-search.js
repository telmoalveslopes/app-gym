// ===== Pesquisa de alimentos: UMA só lista, sem escolher a fonte (30-11-2026) =====
// Ordem: lista da app + fast food + os meus (★)  →  comunidade (👥 ✓/⏳)  →  marcas online (Open Food Facts, 🇵🇹 primeiro)  →  genéricos USDA.
// A pesquisa online começa sozinha 600 ms depois de parar de escrever (3+ letras). A USDA só entra sozinha quando há poucos
// resultados (o limite da chave pública é pequeno); senão fica um botão discreto.
// Sem repetidos: o mesmo nome (normalizado) só aparece uma vez; produtos online que já tens (código de barras) ou que já estão
// na comunidade não voltam a aparecer; no Open Food Facts o mesmo nome+marca com códigos diferentes fica um.
// Cadeias: «mcdonalds», «mac donalds», «mc donalds», «kfc», «pizza hut», «dominos», «taco bell», «telepizza», «burger king»/«bk» mostram tudo da cadeia.
const sk=s=>norm(String(s||'')).replace(/['’`´®™]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const FALIAS={macdonalds:'mcdonalds',mcdonald:'mcdonalds',macdonald:'mcdonalds',mcdonals:'mcdonalds',macdonals:'mcdonalds',mcd:'mcdonalds',mcdo:'mcdonalds',domino:'dominos',kentucky:'kfc',pizzahut:'pizzahut',tacobell:'tacobell',telepizzas:'telepizza',bk:'burgerking',burguer:'burger'};
const FCHAINS=new Set(['mcdonalds','dominos','kfc','pizzahut','tacobell','telepizza','burgerking']);
const fQ=q=>{let s=sk(q).replace(/\b(mac|mc) ?donald ?s?\b/g,'mcdonalds').replace(/\bpizza hut\b/g,'pizzahut').replace(/\btaco bell\b/g,'tacobell').replace(/\btele pizza\b/g,'telepizza').replace(/\bburg(u)?er ?king\b/g,'burgerking');
const t=s.split(' ').filter(Boolean).map(w=>FALIAS[w]||w);return{s:t.join(' '),t,chain:t.some(w=>FCHAINS.has(w))}};
const fKey=f=>{const c=f.c=='Fast food'?(' fast food '+(f.n.match(/\(([^()]+)\)$/)||['',''])[1].replace(/\s/g,'')):'';return sk(f.n+' '+(xn(f.n)!=f.n?xn(f.n):'')+c)};
let FIDX=null;const fIdx=()=>FIDX||(FIDX=FOODS.map(f=>[f,fKey(f)]));
const FCI={'Cereais e pão':'🍞','Carnes e ovos':'🥩','Peixe e marisco':'🐟','Lacticínios':'🥛','Gorduras':'🫒','Legumes e vegetais':'🥦','Leguminosas':'🫘','Fruta':'🍎','Frutos secos e sementes':'🥜','Bebidas':'🥤','Outros':'🍽️','Suplementos e barras':'💪','Marcas e rótulos':'🏷️','Fast food':'🍔','★':'★'};
// pontuação: começa pela pesquisa > uma palavra começa pela 1.ª palavra > contém; ★ (os meus) sobe; fast food desce se não se pediu uma cadeia
function fScore(f,k,Q){let s=k.startsWith(Q.s)?0:k.split(' ').some(w=>w.startsWith(Q.t[0]))?1:2;if(f.c=='★')s-=.5;if(f.c=='Fast food'&&!Q.chain)s+=3;return s}
function fLocal(Q){const my=S.cfoods.filter(f=>!f.hid).map(f=>[{...f,c:'★'},fKey(f)+(f.tg?' '+fQ(f.tg).s:'')]),out=[],seen=new Set();
for(const [f,k] of [...my,...fIdx()]){if(FS.c&&(FS.c==LIQC?!isLiq(f):f.c!==FS.c))continue;if(Q.t.length&&!Q.t.every(w=>k.includes(w)))continue;const nk=sk(f.n);if(seen.has(nk))continue;seen.add(nk);out.push([f,fScore(f,k,Q)])}
return out.sort((a,b)=>a[1]-b[1]||(Q.chain?0:a[0].n.length-b[0].n.length)||xn(a[0].n).localeCompare(xn(b[0].n),L)).map(z=>z[0])}
const fSub=f=>f.c=='★'?(f.tg?'🏷️ '+esc(f.tg):f.src?esc(f.src):x('myf')):f.c=='Fast food'?esc((f.n.match(/\(([^()]+)\)$/)||['',''])[1]):esc(cat(f.c));
function fsRow(f){const nm=f.c=='Fast food'?xn(f.n).replace(/\s*\([^()]+\)$/,''):xn(f.n),g=f.u||100;
return `<div class="frw" data-n="${esc(f.n)}" onclick="FS.sel=this.dataset.n;FS.g=fInfo(FS.sel).u||100;drawFD()"><span class="fic">${FCI[f.c]||'🍽️'}</span><div class="grow"><div class="fnm1">${esc(nm)}</div><div class="mut">${fSub(f)} · ${g} ${fUnit(f)} = ${Math.round(f.v[0]*g/100)} kcal</div>${fAddB(f.n)}</div><span class="fkc"><b>${Math.round(f.v[0])}</b><small>kcal/100${fUnit(f)}</small></span>${FS.pick?'':`<button class="qadd" data-n="${esc(f.n)}" onclick="event.stopPropagation();qAdd(this.dataset.n,${g},this)">＋</button>`}</div>`}
const fsSec=(t,load)=>`<div class="fsec">${t}${load?' <span class="spin"></span>':''}</div>`;
// --- lista ---
function listFD(){const Q=fQ(FS.q||''),raw=(FS.q||'').trim(),e=$('#fl');if(!e)return;if(FS.lq!==raw){FS.lq=raw;FS.lim=0;FS.xs={}}const lnk=FS.bcLink?`<div class="card" style="margin:10px 0">🔗 ${x('bc_lnkh').replace('{c}',esc(FS.bcLink))} <button class="lnk" onclick="FS.bcLink=null;listFD()">${x('cn')}</button></div>`:'';
if(!Q.t.length&&!FS.c){const rf=recentFG(12,FS.m);e.innerHTML=lnk+`<div class="mut" style="margin:10px 2px">${x('fs_hint')}</div>`+fsSec('🗂️ '+x('fg_cat'))+`<div class="fcgrid">${[...Object.keys(FDB),'★'].map(c=>`<button data-c="${esc(c)}" onclick="FS.c=this.dataset.c;drawFD()"><span>${FCI[c]||'🍽️'}</span>${esc(c=='★'?x('myf'):cat(c))}</button>`).join('')}</div>`+(rf.length?fsSec('🕘 '+x('rfood'))+rf.map(([f])=>fsRow(f)).join(''):'');FS.nl=0;return}
const loc=fLocal(Q),lim=Q.chain||FS.c?600:(FS.lim||25);FS.nl=loc.length;FS.locK=new Set(loc.map(f=>sk(f.n)));
e.innerHTML=lnk+(FS.c?(loc.length?loc.slice(0,lim).map(fsRow).join(''):'')+(loc.length>lim?`<button class="btn alt full" onclick="FS.lim=(FS.lim||25)+50;listFD()">${x('fs_more').replace('{n}',loc.length-lim)}</button>`:''):fsGroups(loc,Q))+
(FS.c?'':`<div id="fsh"></div><div id="ores"></div>`)+(!loc.length&&FS.c?`<div class="mut" style="margin:12px 2px">${x('nores')}</div>`:'');
if(FS.c)return;if(typeof shSearch=='function')shSearch(raw);drawFR();onlAuto(raw)}
// resultados da app arrumados por secções (01-12-2026): os meus → alimentos → marcas → fast food (fast food primeiro se se pediu uma
// cadeia; secção com o melhor resultado primeiro entre alimentos/marcas). Cada secção mostra 6 e tem «Ver mais».
const FGRP=[['my','★',f=>f.c=='★'],['ff','🍔',f=>f.c=='Fast food'],['br','🏷️',f=>f.c=='Marcas e rótulos'||f.c=='Suplementos e barras'],['gen','🍎',()=>1]];
function fsGroups(loc,Q){if(!loc.length)return'';const g={};loc.forEach((f,i)=>{const k=FGRP.find(z=>z[2](f))[0];(g[k]=g[k]||[]).push([f,i])});
const ord=Object.keys(g).sort((a,b)=>(a=='my'?-1:b=='my'?1:0)||(Q.chain?(a=='ff'?-1:b=='ff'?1:0):(a=='ff'?1:b=='ff'?-1:0))||g[a][0][1]-g[b][0][1]);
FS.xs=FS.xs||{};return ord.map(k=>{const l=g[k],n=FS.xs[k]?(Q.chain&&k=='ff'?600:FS.xs[k]):(Q.chain&&k=='ff'?40:6),ic=FGRP.find(z=>z[0]==k)[1];
return fsSec(ic+' '+x('fg_'+k)+` <span class="cnt">${l.length}</span>`)+l.slice(0,n).map(([f])=>fsRow(f)).join('')+(l.length>n?`<button class="lnk ar fmore" onclick="FS.xs['${k}']=${n}+30;listFD()">${x('fs_more').replace('{n}',l.length-n)} ›</button>`:'')}).join('')}
// comunidade + online (redesenha só a parte de baixo)
function drawFR(){const a=$('#fsh');if(a)a.innerHTML=shList();drawOR()}
function shVis(){if(!FS)return[];const own=new Set([...S.cfoods,...FOODS].map(f=>sk(f.n))),seen=new Set();
return (SHR||[]).filter(r=>{const k=sk(r.name);if(own.has(k)||own.has(sk(r.name+' (USDA)'))||(r.barcode&&S.barcodes[r.barcode])||seen.has(k+'|'+sk(r.brand)))return false;seen.add(k+'|'+sk(r.brand));return true})}
function shList(){const l=shVis();return l.length?fsSec('👥 '+x('sh_t'))+l.map(shRow).join(''):''}
function shRow(r){const mine=CU&&r.created_by===CU.id,me=SHME[r.id];
return `<div class="frw" data-k="${esc(r.k)}" onclick="shPick(this.dataset.k)"><span class="fic">👥</span><div class="grow"><div class="fnm1">${esc(r.name)}</div><div class="mut">${r.verified?`<b style="color:#2fbf71">✓ ${x('sh_vok')}</b>`:`⏳ ${x('sh_vno')}`}${r.brand?' · '+esc(r.brand):''} · ${r.src=='off'?'Open Food Facts':r.src=='usda'?'USDA':x('sh_user')} · ${r.uses}× ${x('sh_used')}</div>${!r.verified?`<div class="mut" style="font-size:12px">${x(mine?'sh_pend':me=='c'?'sh_cfd':me=='r'?'sh_rpd':'sh_pend2')}</div>`:''}</div><span class="fkc"><b>${Math.round(+r.v[0]||0)}</b><small>kcal/100g</small></span>${mine||me?'':`<div class="fbt">${r.verified?'':`<button class="btn alt sm" title="${x('sh_cf')}" onclick="event.stopPropagation();shConfirm(${+r.id})">✓</button>`}<button class="btn alt sm" title="${x('sh_rep')}" onclick="event.stopPropagation();shReport(${+r.id})">⚠️</button></div>`}</div>`}
// --- online automático ---
let OS={q:'',off:{st:'',res:[]},usda:{st:'',res:[],eq:''}},OT=null;
function onlAuto(q){clearTimeout(OT);if(q.length<3){OS={q:'',off:{st:'',res:[]},usda:{st:'',res:[],eq:''}};return}if(OS.q===q)return;
OT=setTimeout(()=>{if(!FS||(FS.q||'').trim()!==q)return;OS={q,off:{st:'load',res:[]},usda:{st:'',res:[],eq:''}};drawOR();runOff(q)},600)}
async function runOff(q){const o=OS.off;try{o.res=await offSearch(q);o.st='ok'}catch(e){o.st='err'}if(OS.q===q){drawOR();if(o.st=='ok')offDetails(q);if(FS&&(FS.nl||0)+shVis().length+offVis().length<4&&!fQ(q).chain)runUsda(q)}}
async function runUsda(q){if(OS.q!==q)return;const o=OS.usda;o.st='load';drawOR();try{const [eq]=usdaQ(q);o.eq=eq;let fs=UCACHE.get(eq);
if(!fs){const r=await fetch('https://api.nal.usda.gov/fdc/v1/foods/search?api_key='+USDA_KEY+'&query='+encodeURIComponent(eq)+'&dataType=Foundation,SR%20Legacy&pageSize=60');
if(r.status==429){o.st='rl';if(OS.q===q)drawOR();return}const j=await r.json();if(j.error)throw j.error;fs=usdaRank(j.foods||[],eq).slice(0,25);UCACHE.set(eq,fs)}
o.res=fs.map(f=>({id:f.fdcId,n:f.description,pt:usdaPT(f.description),b:f.foodCategory||'',k:usdaK(f),raw:f}));o.st='ok'}catch(e){o.st='err'}if(OS.q===q)drawOR()}
// fichas completas dos primeiros 10 do Open Food Facts (o índice de pesquisa quase nunca traz as kcal)
async function offDetails(q){const o=OS.off,l=o.res.slice(0,10).filter(r=>r.k==null&&!r.nv);let i=0;
const one=async r=>{let k=OPC.get(r.id);if(k===undefined){try{const j=await (await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(r.id)+'.json?fields=nutriments')).json();const n=(j&&j.product&&j.product.nutriments)||{};
k=+n['energy-kcal_100g']>0?+n['energy-kcal_100g']:+n['energy-kj_100g']>0?n['energy-kj_100g']/4.184:+n.energy_100g>0?n.energy_100g/4.184:(+n.proteins_100g||+n.carbohydrates_100g||+n.fat_100g)?0:-1;OPC.set(r.id,k)}catch(e){return}}
if(k<0)r.nv=true;else r.k=k};
await Promise.all([0,1,2].map(async()=>{while(i<l.length){await one(l[i++]);if(OS.q===q)drawOR()}}));
if(OS.q===q){o.res.sort((a,b)=>(a.nv-b.nv)||(b.pt0-a.pt0));drawOR()}}
// linhas online sem repetidos (já tens, já está na comunidade, mesmo nome+marca)
function offVis(){const shb=new Set((SHR||[]).map(r=>r.barcode).filter(Boolean)),lk=FS&&FS.locK||new Set(),seen=new Set();
return OS.off.res.map((r,i)=>[r,i]).filter(([r])=>{if(shb.has(String(r.id)))return false;const kn=S.barcodes[r.id];if(kn&&lk.has(sk(kn)))return false;const k=sk(r.n)+'|'+sk(String(r.b||'').split('·').map(z=>z.replace(/🇵🇹/g,'').trim()).filter(Boolean)[0]);if(seen.has(k))return false;seen.add(k);return true})}
function usdaVis(){const lk=FS&&FS.locK||new Set();return OS.usda.res.map((r,i)=>[r,i]).filter(([r])=>!lk.has(sk(r.pt||r.n))&&!S.cfoods.some(c=>c.fdc==r.id&&lk.has(sk(c.n))))}
function onlRow(src,r,i){return `<div class="frw" onclick="onlPick('${src}',${i})"><span class="fic">${src=='off'?(r.pt0?'🇵🇹':'🏷️'):'🌾'}</span><div class="grow"><div class="fnm1">${esc(r.pt||r.n)}</div><div class="mut">${r.pt&&r.pt!=r.n?esc(r.n)+' · ':''}${esc(String(r.b||'').replace(/^🇵🇹 · /,''))}${r.b?' · ':''}${src=='off'?'Open Food Facts':'USDA'}</div></div><span class="fkc">${r.k!=null?`<b>${Math.round(r.k)}</b><small>kcal/100g</small>`:r.nv?`<small>${x('offnv0')}</small>`:'<span class="spin"></span>'}</span></div>`}
function onlRes(){const q=(FS&&FS.q||'').trim();if(q.length<3||OS.q!==q)return q.length>=3?fsSec('🌍 '+x('fs_onl'),1):'';const o=OS.off,u=OS.usda;let h='';
const ov=offVis();if(o.st=='load')h+=fsSec('🌍 '+x('fs_onl'),1);else if(ov.length)h+=fsSec('🌍 '+x('fs_onl'))+ov.map(([r,i])=>onlRow('off',r,i)).join('');else if(o.st=='err')h+=`<div class="mut" style="margin:8px 2px">${x('neterr')}</div>`;
const uv=usdaVis();if(u.st=='load')h+=fsSec('🌾 '+x('fs_gen'),1);else if(u.st=='rl')h+=`<div class="mut" style="margin:8px 2px">${x('usdarl')}</div>`;
else if(uv.length)h+=fsSec('🌾 '+x('fs_gen'))+(u.eq&&norm(u.eq)!=norm(q)?`<div class="mut" style="margin:0 2px 4px">🔤 ${x('usdaq')}: <b style="color:var(--tx)">${esc(u.eq)}</b></div>`:'')+uv.map(([r,i])=>onlRow('usda',r,i)).join('');
else if(u.st=='ok')h+=`<div class="mut" style="margin:10px 2px">🌾 USDA: ${x('nores')}</div>`;else if(u.st=='err')h+=`<div class="mut" style="margin:10px 2px">🌾 USDA: ${x('neterr')}</div>`;
else if(!u.st&&o.st!='load')h+=`<button class="btn alt full sm" style="margin-top:10px" onclick="runUsda(OS.q)">🌾 ${x('fs_usdab')}</button>`;
if(o.st=='ok'&&!ov.length&&!FS.nl&&!shVis().length&&u.st!='load'&&!uv.length)h+=`<div class="mut" style="margin:12px 2px">${x('nores')} · <a href="#" onclick="FS.mk={n:FS.q.trim(),v:['','','','',''],bc:''};drawFD();return false">${x('cf')}</a></div>`;
return h}
const drawOR=()=>{const e=$('#ores');if(e)e.innerHTML=onlRes()};
async function onlPick(src,i){const o=OS[src],r=o&&o.res[i];if(!r)return;let f=null;
if(src=='usda'){const ex=S.cfoods.find(c=>c.src=='USDA'&&(c.fdc==r.id||c.n.startsWith(r.n+' (USDA)')||(r.pt&&c.n.startsWith(r.pt+' (USDA)'))));f=ex||usdaFood(r.raw);if(!ex)S.cfoods.push(f);if(typeof shareFood=='function')shareFood(f,'usda',r.id)}
else{const known=S.barcodes[r.id];if(known&&fInfo(known))f=fInfo(known);else{const st=o.st;o.st='load';drawOR();try{const j=await (await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(r.id)+'.json?fields=product_name,brands,nutriments,serving_quantity,serving_quantity_unit,product_quantity_unit,quantity,categories_tags')).json();
if(!j||j.status!=1)throw 0;f=offFood(j.product,r.id);o.st=st;if(offEmpty(f)){drawOR();FS.sel=null;FS.mk={n:f.n,v:['','','','',''],bc:String(r.id),why:'offnv'};drawFD();return}f.src='Open Food Facts';S.cfoods.push(f);S.barcodes[r.id]=f.n;if(typeof shareFood=='function')shareFood({...f,brand:j.product.brands||''},'off',r.id,r.id)}catch(e){o.st='err';drawOR();return}}}
save();FS.sel=f.n;FS.g=f.u||100;drawFD()}
Object.assign(D,{fs_hint:['Escreve o que comeste: «frango», «big mac», «leite mimosa», «zinger»… Procura na lista da app, no fast food, nos teus, na comunidade e nas marcas online, tudo de uma vez.','Type what you ate: "chicken", "big mac", "zinger"… It searches the app list, fast food, your foods, the community and online brands, all at once.'],
fs_more:['Ver mais {n}','Show {n} more'],fg_my:['Os meus','My foods'],fg_ff:['Fast food','Fast food'],fg_br:['Marcas e suplementos','Brands and supplements'],fg_gen:['Alimentos','Foods'],fg_cat:['Ver por categoria','Browse by category'],fs_onl:['Marcas e produtos (online)','Brands and products (online)'],fs_gen:['Genéricos (USDA)','Generic foods (USDA)'],fs_usdab:['Procurar também alimentos genéricos (USDA)','Also search generic foods (USDA)']});
