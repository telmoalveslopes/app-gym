// ===== Nutrição: refeições com nomes à escolha, refeições guardadas e ecrã de adicionar alimento =====
// S.meals = [{k,n?,off?}] lista das refeições do dia (k = chave em S.nlog[dia]; n = nome dado pela pessoa; off = escondida).
//   Esconder uma refeição nunca apaga nada: os alimentos já registados nela continuam a aparecer e a contar.
// S.cmeals = [{id,n,items:[{n,g}]}] refeições personalizadas (combinações de alimentos para adicionar de uma vez).
const mealsOn=()=>S.meals.filter(m=>!m.off).map(m=>m.k);
const mname=k=>{const m=S.meals.find(y=>y.k==k);return m&&m.n&&m.n.trim()?m.n.trim():D['m_'+k]?x('m_'+k):x('mnew')};
// S.mord = {dia:[chaves]} ordem das refeições só nesse dia (arrastar no ecrã da Nutrição). Sem entrada = ordem habitual (S.meals).
const mealBase=d=>{const on=mealsOn(),lg=S.nlog[d]||{};return[...on,...Object.keys(lg).filter(k=>k!='w'&&Array.isArray(lg[k])&&lg[k].length&&!on.includes(k))]};
const mealList=d=>{const b=mealBase(d),o=(S.mord||{})[d];if(!Array.isArray(o))return b;return[...o.filter(k=>b.includes(k)),...b.filter(k=>!o.includes(k))]};
const mealCustom=d=>{const a=mealList(d),b=mealBase(d);return a.some((k,i)=>k!==b[i])};
const nit=n=>n+" "+x(n==1?"itm1":"itms"),fkc=l=>l.reduce((a,e)=>{const f=fInfo(e.n);return a+(f?f.v[0]*e.g/100:0)},0);

// --- adicionar alimento: primeiro o que já comeste (dias anteriores, recentes, refeições guardadas); pesquisar é um passo à parte ---
// 03-12-2026 (reportes #33/#34, como na FatSecret): o ＋ adiciona sem fechar; o alimento fica com «✓ Adicionado» e aparece «Desfazer».
// Dá para adicionar o mesmo outra vez. Em cima, «✓ N» (quantos se adicionaram) fecha. FS.ok = nº adicionados, FS.addN = {nome: vezes}.
// FS.ed = {m,i}: a editar um alimento já registado (tocar nele na Nutrição abre este mesmo ecrã, com «Guardar» e «Remover»).
function openFD(m){FS={m,v:'home',tab:'rec',q:'',c:'',sel:null,g:100,mk:null,cm:null,pick:0,ok:0,addN:{}};drawFD()}
function closeFD(){if(FS&&FS.mk&&mkDirty(FS.mk)&&!confirm(x('mk_disc')))return;FS=null;$('#fd').style.display='none';if(tab=='alunos')R()}
function drawFD(){const p=$('#fd'),s=FS;if(s.bcLink&&s.sel&&fInfo(s.sel)){S.barcodes[s.bcLink]=s.sel;const cf=S.cfoods.find(f=>f.n===s.sel);if(cf&&cf.src!='USDA'&&typeof shareFood=='function')shareFood(cf,cf.src=='Open Food Facts'?'off':'user','',s.bcLink);s.bcLink=null;save();setTimeout(()=>alert(x('bc_linked')),50)}p.style.display='block';const bld=s.cm&&!s.pick,srch=s.v=='search'&&!s.sel&&!s.mk&&!bld;
const title=s.ed?x('fa_ed'):s.mk?(s.mk.ed?x('cf_edt'):x('cf').replace('+ ','')):bld?(s.cm.id?x('cmed'):x('cmnew')):s.pick?x('cmadd'):mname(s.m);
const head=`<div class="fdhd" style="display:flex;align-items:center;gap:6px">${s.v=='search'||s.sel||s.mk||s.cm?`<button class="btn alt sm" onclick="fdBack()" aria-label="${x('back')}">←</button>`:''}<h1 style="flex:1;font-size:24px">${esc(title)}</h1>${s.sel||s.mk||bld?'':`<button class="btn alt sm" onclick="FS.mk={n:FS.q.trim(),v:['','','','','']};drawFD()">${x('cf')}</button><button class="btn alt sm" onclick="openBC()" aria-label="${x('bc')}">${bcIco()}</button>`}<span id="fdx">${fdX()}</span></div>`;
const body=s.mk?mkF():s.sel?selF():bld?cmF():srch?`<input id="fq" placeholder="${x('srchf')}" oninput="FS.q=this.value;listFD()"><div class="chips fchips">${['',...(s.c==LIQC?[LIQC]:[]),...Object.keys(FDB),'★'].map(c=>`<button class="chip ${s.c===c?'on':''}" data-c="${c}" onclick="FS.c=this.dataset.c;drawFD()">${c==LIQC?'🥤 '+x('liq'):c?(FCI[c]||'')+' '+cat(c):x('al')}</button>`).join('')}</div><div id="fl"></div>`:fdHome();
p.innerHTML=`<div class="w" style="padding-bottom:40px">${head}${body}</div>`;
if(srch){const q=$('#fq');q.value=s.q;listFD();if(s.foc){s.foc=0;q.focus()}const oc=p.querySelector('.fchips .on');if(oc&&s.c)oc.scrollIntoView({inline:'center',block:'nearest'})}if(s.sel)pvF()}
// ← (ou deslizar da borda esquerda): volta UM passo, sem perder o que se escreveu na pesquisa
//   alimento escolhido / criar alimento → lista de onde veio; categoria escolhida → todas; pesquisa → início; refeição a criar → início
function fdBack(){const s=FS;if(!s)return;if(s.ed)return closeFD();if(s.sel){s.sel=null}else if(s.mk){s.mk=null}else if(s.v=='search'&&s.c){s.c=''}else if(s.v=='search'){if(s.pick)s.pick=0;else s.v='home'}else if(s.cm){s.cm=null}else return closeFD();drawFD()}
(()=>{let sx=0,sy=0,on=0;addEventListener('touchstart',e=>{const t=e.touches[0];on=FS&&t&&t.clientX<28&&$('#fd').style.display=='block';if(on){sx=t.clientX;sy=t.clientY}},{passive:true});
addEventListener('touchend',e=>{if(!on)return;on=0;const t=e.changedTouches[0];if(t&&t.clientX-sx>70&&Math.abs(t.clientY-sy)<60)fdBack()},{passive:true})})();

// dias anteriores com esta refeição (sem repetir combinações iguais)
const fsig=l=>l.map(e=>e.n+'@'+e.g).sort().join('|');
function prevDays(){const o=[];for(let i=1;i<=21&&o.length<3;i++){const q=new Date(ND+'T12:00');q.setDate(q.getDate()-i);const d=day(q),l=((S.nlog[d]||{})[FS.m]||[]).filter(e=>fInfo(e.n));if(l.length&&!o.some(z=>z.sig==fsig(l)))o.push({d,l,i,sig:fsig(l)})}return o}
const dlab=(d,i)=>i==1?x('yest'):new Date(d+'T12:00').toLocaleDateString(LC(),{weekday:'long',day:'numeric',month:'short'});
// alimentos recentes com a última quantidade usada
// recentes (reporte #14): com mk só os dessa refeição (o que comi no pós-treino aparece no pós-treino, não no almoço); skip = nomes a saltar
function recentFG(n,mk,skip){const out=[],seen=new Set(skip||[]);for(let i=0;i<60&&out.length<n;i++){const lg=S.nlog[back(i)]||{};Object.keys(lg).filter(m=>m!='w'&&Array.isArray(lg[m])&&(!mk||m===mk)).forEach(m=>lg[m].slice().reverse().forEach(e=>{const f=fInfo(e.n);if(f&&!seen.has(e.n)&&out.length<n){seen.add(e.n);out.push([f,e.g])}}))}return out}
function fRow(f,g){return `<div class="row"><div class="grow" style="cursor:pointer" data-n="${esc(f.n)}" data-g="${g}" onclick="FS.sel=this.dataset.n;FS.g=+this.dataset.g;drawFD()">${esc(xn(f.n))}<div class="mut">${f.tg?`<span class="tgb">🏷️ ${esc(f.tg)}</span> `:''}${typeof qtyT=='function'?qtyT(f.n,g):g+' g'} · ${Math.round(f.v[0]*g/100)} kcal</div>${fAddB(f.n)}</div><button class="qadd" data-n="${esc(f.n)}" onclick="qAdd(this.dataset.n,${g},this)">＋</button></div>`}
const fAddB=(n,nw)=>FS&&FS.addN&&FS.addN[n]>0?`<span class="fadd${nw||FS.just===n?' fin':''}">✓ ${x('fa_a')}</span>`:'';
const fdX=a=>FS&&FS.ok&&!FS.ed?`<button class="btn fdok${a==1?' fin':''}" onclick="closeFD()" aria-label="${x('fa_ok')}">✓ <span class="${a==2?'qi':''}">${FS.ok}</span></button>`:`<button class="btn red" onclick="closeFD()">✕</button>`;
// depois de adicionar: conta, marca os nomes e mostra «Desfazer» (tira exatamente os registos acabados de pôr)
function fdAdded(objs,label){if(!FS||!objs.length)return;const d=ND,m=FS.m;const was=FS.ok;FS.ok+=objs.length;objs.forEach(o=>FS.addN[o.n]=(FS.addN[o.n]||0)+1);const h=$('#fdx');if(h)h.innerHTML=fdX(was?2:1);
swToast({ms:3500,m:x('fa_t').replace('{n}',label).replace('{m}',mname(m)),u(){const l=(S.nlog[d]||{})[m]||[];objs.forEach(o=>{const i=l.indexOf(o);if(i>=0)l.splice(i,1);if(FS){FS.ok=Math.max(0,FS.ok-1);if(FS.addN[o.n])FS.addN[o.n]--}});saveN(d)}})}
// Recentes (05-12-2026, pedido do Telmo, como no FatSecret), duas partes:
//  «Consumidos recentemente» (só desta refeição, 10; «Mostrar mais <refeição>» até 40)
//  «Todas as outras refeições» (o que se comeu nas outras e não está acima, 10; «Mostrar mais» até 40). Sem «copiar dos dias anteriores».
function fdHome(){const s=FS,lm=s.rmM?40:10,lo=s.rmO?40:10,rf=recentFG(lm+1,FS.m),moreM=!s.rmM&&rf.length>lm,rfl=rf.slice(0,lm),
skip=recentFG(60,FS.m).map(([f])=>f.n),ro=recentFG(lo+1,null,skip),moreO=!s.rmO&&ro.length>lo,rol=ro.slice(0,lo);
const search=`<button class="fsrch" onclick="FS.v='search';FS.foc=1;drawFD()"><span>🔍</span>${x('srchf')}</button>`;
const tabs=`<div class="seg tabs">${[['rec',x('rcnt')],['fav','★ '+x('favs')],['ml',x('cmeals')],['my',x('myf')]].map(([k,l])=>`<button class="${s.tab==k?'on':''}" onclick="FS.tab='${k}';drawFD()">${l}</button>`).join('')}</div>`;
let b='';
if(s.tab=='rec')b=`<div class="frh">🍽️ ${x('rc_eat')}</div>`+(rfl.length?`<div class="card" style="padding-top:2px;padding-bottom:2px">${rfl.map(([f,g])=>fRow(f,g)).join('')}</div>${moreM?`<button class="lnk frm" onclick="FS.rmM=1;drawFD()">${x('rc_more')} ${esc(mname(FS.m))} ▾</button>`:''}`:`<div class="card empty">${x('rnone2')}</div>`)
+(rol.length?`<div class="frh">🕘 ${x('rc_oth')}</div><div class="card" style="padding-top:2px;padding-bottom:2px">${rol.map(([f,g])=>fRow(f,g)).join('')}</div>${moreO?`<button class="lnk frm" onclick="FS.rmO=1;drawFD()">${x('rc_more')} ▾</button>`:''}`:'');
else if(s.tab=='fav'){const fv=favList();b=fv.length?`<div class="card" style="padding-top:2px;padding-bottom:2px;margin-top:10px">${fv.map(([f,g])=>fRow(f,g)).join('')}</div>`:`<div class="card empty" style="margin-top:10px">${x('favn')}</div>`}
else if(s.tab=='ml')b=`<button class="btn ar full" onclick="FS.cm={n:'',items:[]};drawFD()">＋ ${x('cmnew')}</button>`+(S.cmeals.length?S.cmeals.slice().sort((a,b)=>(b.cr?1:0)-(a.cr?1:0)).map(c=>`<div class="card"><div style="display:flex;align-items:center;gap:8px"><div class="grow"><b>${esc(c.n)}</b>${c.cr?' <span class="pill" style="font-size:12px">🧑‍🏫 PT</span>':''}<div class="mut">${nit(c.items.length)} · ${Math.round(fkc(c.items))} kcal</div></div><button class="ibtn s" onclick="editCM(${c.id})">✏️</button><button class="btn ar sm" onclick="addCM(${c.id})">＋</button></div><div class="mut clamp" style="margin:6px 0 0">${c.items.map(e=>esc(xn(e.n))+' '+qtyT(e.n,e.g)).join(' · ')}</div></div>`).join(''):`<div class="card empty">${x('cmnone')}</div>`);
else b=S.cfoods.some(cfMine)?`${typeof tgChips=='function'?tgChips():''}<div class="mut" style="margin:10px 2px 0">${x('sw_hint')}</div><div class="card" style="padding-top:2px;padding-bottom:2px">${S.cfoods.filter(f=>cfMine(f)&&(!FS.tgf||f.tg===FS.tgf)).reverse().map(f=>swW('c',f.n,fRow(f,f.u||100),'srow')).join('')}</div>`:`<div class="card empty">${x('myfn')}</div>`;
return search+tabs+b}
function logAdd(l){const d=ND,a=S.nlog[d]=S.nlog[d]||{},o=l.map(e=>({n:e.n,g:+e.g||0}));a[FS.m]=(a[FS.m]||[]).concat(o);saveN(d);return o}
function qAdd(n,g,b){const o=logAdd([{n,g}]);R();fdAdded(o,xn(n));if(b){b.innerHTML='<i class="qi">✓</i>';b.classList.add('on');clearTimeout(b._t);b._t=setTimeout(()=>{b.innerHTML='<i class="qi">＋</i>';b.classList.remove('on')},1400);
const r=b.closest('.row,.frw'),gr=r&&r.querySelector('.grow');if(gr&&!gr.querySelector('.fadd'))gr.insertAdjacentHTML('beforeend',fAddB(n,1))}try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}}
function addDay(d){const o=logAdd((S.nlog[d]||{})[FS.m]||[]);R();fdAdded(o,x('fa_n').replace('{k}',o.length));drawFD()}
function addCM(id){const c=S.cmeals.find(y=>y.id==id);if(!c)return;const o=logAdd(c.items);R();fdAdded(o,c.n);drawFD()}

// --- escolher a quantidade (ecrã de um alimento) ---
const MACC=[[1,'#6fd69a',['Proteína','Protein'],4],[2,'#3cc8d8',['Hidratos','Carbs'],4],[3,'#b878d0',['Gordura','Fat'],9]];
const s0ed=()=>!!(FS&&FS.ed); // a editar uma quantidade já registada: sem «Corrigir»
function selF(){const f=fInfo(FS.sel),pk=FS.pick;return `<div class="fsel"><div style="display:flex;align-items:flex-start;gap:8px"><div class="fnm grow">${esc(xn(f.n))}</div>${typeof cfOf=='function'&&cfOf(f.n)&&!s0ed()?`<button class="btn alt sm" style="flex:none" data-n="${esc(f.n)}" onclick="cfEdit(this.dataset.n)">✏️ ${x('cf_ed')}</button>`:''}<button class="favb ${isFav(f.n)?'on':''}" aria-label="${x('favs')}" data-n="${esc(f.n)}" onclick="favT(this.dataset.n)">${isFav(f.n)?'★':'☆'}</button></div><div class="mut">${f.src?x('srcf')+': '+esc(f.src):FM.has(f.n)?'≈ '+x('apx'):''}${f.lb?' · '+x('lbn'):''}</div>
<div id="fp"></div>
${(()=>{const hs=hasDose(f),sm=hs&&FS.um=='s',uu=fUnit(f),dn=esc(doseN(f));return `${hs?`<div class="seg" style="margin:8px 0 2px"><button class="${sm?'':'on'}" onclick="fUM('g')">${uu}</button><button class="${sm?'on':''}" onclick="fUM('s')">${dn} (${f.u} ${uu})</button></div>`:''}
<div class="qty"><button onclick="fG(-1)">−</button><label><input id="fgi" type="text" inputmode="decimal" value="${sm?Math.round(FS.g/f.u*100)/100:FS.g}" oninput="fQI(this.value)"><span>${sm?dn:uu}</span></label><button onclick="fG(1)">+</button></div>
<div class="chips" style="justify-content:center;flex-wrap:wrap">${sm?[0.5,1,1.5,2,3,4].map(v=>`<button class="chip" onclick="fQI(${v},1)">${v.toLocaleString(LC())} ${dn}</button>`).join(''):[f.u,50,100,150,200,250].filter((v,i,a)=>v&&a.indexOf(v)==i).map(v=>`<button class="chip" onclick="fQI(${v},1)">${v} ${uu}</button>`).join('')}</div>`})()}
${pk?'':`<h2 style="margin:14px 0 4px">${FS.ed?x('fa_ml'):x('tomeal')}</h2><div class="chips">${mealsOn().map(k=>`<button class="chip ${FS.m==k?'on':''}" onclick="FS.m='${k}';drawFD()">${esc(mname(k))}</button>`).join('')}</div>`}
<div class="mut" style="margin:8px 0;font-size:13px">${x('p100')}: ${r1s(f.v[0])} kcal · P ${r1s(f.v[1])} · ${L=='en'?'C':'H'} ${r1s(f.v[2])} · ${L=='en'?'F':'G'} ${r1s(f.v[3])}</div>
<button class="btn ar big full" onclick="addF()">${pk?x('cmadd'):FS.ed?x('sv'):x('add')+' · '+esc(mname(FS.m))}</button>${FS.ed?`<button class="btn red full" onclick="fdDelEd()">🗑 ${x('fa_rm')}</button>`:''}<button class="btn alt full" onclick="${FS.ed?'closeFD()':'FS.sel=null;drawFD()'}">${x('cn')}</button></div>`}
function fG(d){const f=fInfo(FS.sel);if(hasDose(f)&&FS.um=='s'){const q=Math.max(0,Math.round(((+FS.g||0)/f.u+d)*2)/2);return fQI(q,1)}FS.g=Math.max(0,Math.round((+FS.g||0)+d*10));const e=$('#fgi');if(e)e.value=FS.g;pvF()}
// doses (02-12-2026): no modo dose a caixa mostra o nº de doses e FS.g = doses × gramas da dose. O registo continua em gramas.
function fQI(v,set){const f=fInfo(FS.sel),q=+String(v).replace(',','.')||0,sm=hasDose(f)&&FS.um=='s';FS.g=sm?Math.round(q*f.u*10)/10:q;if(set){const e=$('#fgi');if(e)e.value=q}pvF()}
function fUM(m){FS.um=m;drawFD()}
function pvF(){const f=fInfo(FS.sel),k=(+FS.g||0)/100,e=$('#fp');if(!e)return;const cal=MACC.map(([i,,,m])=>f.v[i]*m),ct=cal.reduce((a,b)=>a+b,0)||1;let acc=0;
const cg=ct>0&&cal.some(v=>v)?MACC.map(([,c],j)=>{const a=acc;acc+=cal[j]/ct*100;return `${c} ${a}% ${acc}%`}).join(','):'var(--bd) 0 100%';
e.innerHTML=`<div class="fmac"><div class="donut" style="background:conic-gradient(${cg})"><div><b>${Math.round(f.v[0]*k)}</b><span>kcal</span></div></div><div class="ftiles">${MACC.map(([i,c,l],j)=>`<div style="--c:${c}"><span>${l[L=='en'?1:0]}</span><b>${r1s(f.v[i]*k)} g</b><i><u style="width:${Math.round(cal[j]/ct*100)}%"></u></i></div>`).join('')}</div></div>`}
function addF(){if(FS.pick){FS.cm.items.push({n:FS.sel,g:+FS.g||0});FS.sel=null;FS.pick=0;FS.v='home';FS.q='';drawFD();return}if(FS.ed)return fdSaveEd();const n=FS.sel,o=logAdd([{n,g:FS.g}]);R();FS.sel=null;fdAdded(o,xn(n));FS.just=n;drawFD();FS.just=null}
// editar um registo (#33): mesma quantidade em gramas ou doses; mudar a refeição move-o
function fdSaveEd(){const {m,i}=FS.ed,d=ND,a=S.nlog[d]||{},l=a[m]||[],e=l[i],g=Math.round((+FS.g||0)*10)/10;if(!e||!(g>0))return closeFD();e.g=g;
if(FS.m!==m){l.splice(i,1);a[FS.m]=(a[FS.m]||[]).concat(e)}saveN(d);closeFD();R()}
function fdDelEd(){const {m,i}=FS.ed;closeFD();const r=SWA.f(m+'|'+i);R();if(r)swToast(r)}

// --- refeições personalizadas ---
function editCM(id){FS.cm=JSON.parse(JSON.stringify(S.cmeals.find(y=>y.id==id)));drawFD()}
function cmF(){const c=FS.cm;return `<div class="card"><h2>${x('nm')}</h2><input value="${esc(c.n)}" placeholder="${x('cmph')}" oninput="FS.cm.n=this.value">
<h2 style="margin-top:14px">${x('itmsT')} · ${Math.round(fkc(c.items))} kcal</h2>${c.items.map((e,i)=>`<div class="row"><div class="grow">${esc(xn(e.n))}</div><input type="text" inputmode="decimal" style="width:76px;text-align:center" value="${e.g}" onchange="FS.cm.items[${i}].g=+this.value.replace(',','.')||0;drawFD()"><span class="mut">g</span><button class="btn red" onclick="FS.cm.items.splice(${i},1);drawFD()">✕</button></div>`).join('')||`<div class="mut">${x('cmempty')}</div>`}
<button class="btn alt full" onclick="FS.pick=1;FS.v='search';FS.q='';FS.foc=1;drawFD()">＋ ${x('cmadd')}</button></div>
<button class="btn ar full" onclick="saveCM()">${x('sv')}</button><button class="btn alt full" onclick="FS.cm=null;drawFD()">${x('cn')}</button>${c.id?`<button class="btn red full" onclick="delCM(${c.id})">${x('dlcm')}</button>`:''}`}
function saveCM(){const c=FS.cm;if(!c.n.trim()||!c.items.length)return alert(x('cmreq'));const o={n:c.n.trim(),items:c.items.map(e=>({n:e.n,g:+e.g||0}))};const ex=c.id&&S.cmeals.find(y=>y.id==c.id);if(ex)Object.assign(ex,o);else S.cmeals.push({id:Date.now(),...o});const co=FS.co;FS.cm=null;FS.tab='ml';save();if(co&&typeof coMSaved=='function'){closeFD();coMSaved(o);return}drawFD()}
function delCM(id){const c=S.cmeals.find(y=>y.id==id);if(!c||!confirm(x('dlq').replace('{n}',c.n)))return;S.cmeals=S.cmeals.filter(y=>y.id!=id);FS.cm=null;save();drawFD()}
function saveAsCM(m){const l=(S.nlog[ND]||{})[m]||[];if(!l.length)return;const n=prompt(x('cmph'),mname(m));if(!n||!n.trim())return;S.cmeals.push({id:Date.now(),n:n.trim(),items:l.map(e=>({n:e.n,g:e.g}))});save();alert(x('cmok'))}

// --- editar a lista de refeições (nomes, ordem, acrescentar, esconder) ---
function openML(){drawML()}
function closeML(){$('#ml').style.display='none';R()}
function drawML(){const p=$('#ml');p.style.display='block';
p.innerHTML=`<div class="w" style="padding-bottom:40px"><div style="display:flex;align-items:center"><h1 style="flex:1">${x('mled')}</h1><button class="btn red" onclick="closeML()">✕</button></div><div class="mut" style="margin-top:6px">${x('mlh')}</div>
<div class="card"><div id="mlist">${S.meals.map((m,i)=>`<div class="row dgi${m.off?' mloff':''}" data-k="${esc(m.k)}"><span class="dh" title="${x('mldrag')}">⠿</span><input value="${esc(m.n||'')}" placeholder="${esc(D['m_'+m.k]?x('m_'+m.k):x('mnew'))}" oninput="S.meals[${i}].n=this.value;save()" style="flex:1;min-width:0"><button class="ibtn s" title="${x(m.off?'mlres':'mlhide')}" onclick="mlOff(${i})">${m.off?'🙈':'👁'}</button></div>`).join('')}</div>
<button class="btn ar full" onclick="S.meals.push({k:'m'+Date.now(),n:x('mnew')});save();drawML()">＋ ${x('mladd')}</button></div>
<div class="mut" style="margin-top:6px">${x('mlkeep')}</div></div>`;
dragList($('#mlist'),'.dgi',ks=>{const by=new Map(S.meals.map(m=>[m.k,m]));S.meals=ks.map(k=>by.get(k)).filter(Boolean).concat(S.meals.filter(m=>!ks.includes(m.k)));save();drawML()},1)}
// olho: esconder/mostrar (nunca apaga; tem de ficar pelo menos uma à vista)
function mlOff(i){const m=S.meals[i];if(!m.off&&mealsOn().length<=1)return;m.off=m.off?0:1;save();drawML()}
// ordem de um dia (ecrã da Nutrição): guarda-se só se for diferente da habitual
function mealsDay(d,ks){S.mord=S.mord||{};S.mord[d]=ks;if(!mealCustom(d))delete S.mord[d];save();R()}
function mealsDayReset(d){if(S.mord)delete S.mord[d];save();R()}
function mealsDayKeep(d){const o=mealList(d),by=new Map(S.meals.map(m=>[m.k,m])),on=o.filter(k=>by.has(k)&&!by.get(k).off);
S.meals=[...on.map(k=>by.get(k)),...S.meals.filter(m=>!on.includes(m.k))];if(S.mord)delete S.mord[d];save();R()}
// arrastar para reordenar: carregar no ⠿ arrasta logo; manter o dedo uns instantes noutro sítio do item também (até num alimento:
// o toque que acaba o arrasto não abre nada). cb recebe a lista nova de data-k. handleOnly=1: só pelo ⠿ (linhas com campos de texto).
// Suave (01-12-2026): o item segue o dedo e os outros DESLIZAM para o lugar novo (técnica FLIP: mede antes, muda a ordem, anima a
// diferença), em vez de saltarem. Ao soltar, o item assenta no sítio com animação e só depois se grava/redesenha.
// Os ouvintes de window são postos uma só vez; o item em arrasto fica em DRG.
let DRG=null,DRGW=null,DRGNC=0;
const tyOf=el=>{const t=getComputedStyle(el).transform;if(!t||t=='none')return 0;const m=t.match(/matrix(3d)?\(([^)]+)\)/);if(!m)return 0;const v=m[2].split(',').map(Number);return m[1]?v[13]:v[5]};
function dragList(box,sel,cb,handleOnly){if(!box)return;
const items=()=>[...box.querySelectorAll(sel)];
const start=(el,y,lp)=>{try{const ae=document.activeElement;if(ae&&ae!==document.body&&ae.blur)ae.blur()}catch(e){} // grava a caixa que estava a ser escrita antes de mudar a ordem
DRG={box,sel,cb,items,el,y0:y,top0:el.getBoundingClientRect().top,lp};el.classList.add('drg');box.classList.add('drgon');try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}};
box.addEventListener('pointerdown',e=>{if(e.button||DRG)return;const el=e.target.closest(sel);if(!el||!box.contains(el))return;
if(e.target.closest('.dh')){e.preventDefault();start(el,e.clientY);return}
if(handleOnly||e.target.closest('button,input,a,select,textarea'))return;
const sx=e.clientX,sy=e.clientY;DRGW={t:setTimeout(()=>{DRGW=null;start(el,sy,1)},380),sx,sy}});
box.addEventListener('contextmenu',e=>{if(DRG||DRGW)e.preventDefault()})}
addEventListener('pointermove',e=>{if(DRGW&&(Math.abs(e.clientX-DRGW.sx)>8||Math.abs(e.clientY-DRGW.sy)>8)){clearTimeout(DRGW.t);DRGW=null}
const g=DRG;if(!g||g.end)return;e.preventDefault();const y=e.clientY,it=g.el;it.style.transform='';
const others=g.items().filter(o=>o!==it),vis=new Map(others.map(o=>[o,o.getBoundingClientRect().top]));let moved=0;
for(const o of others){const r=o.getBoundingClientRect(),top=r.top-tyOf(o),mid=top+r.height/2,me=it.getBoundingClientRect();
if(y<mid&&me.top>top){g.box.insertBefore(it,o);moved=1;break}if(y>mid&&me.top<top){o.after(it);moved=1}}
if(moved)others.forEach(o=>{o.style.transition='none';o.style.transform='';const dy=vis.get(o)-o.getBoundingClientRect().top;if(!dy)return;o.style.transform=`translateY(${dy}px)`;o.offsetHeight;o.style.transition='transform .24s cubic-bezier(.2,.8,.2,1)';o.style.transform=''});
const t=it.getBoundingClientRect().top;it.style.transform=`translateY(${(y-g.y0)-(t-g.top0)}px) scale(1.02)`},{passive:false});
addEventListener('touchmove',e=>{if(DRG)e.preventDefault()},{passive:false});
// depois de um arrasto por toque longo, o «click» que o browser manda a seguir não deve abrir o alimento/refeição
addEventListener('click',e=>{if(DRGNC&&Date.now()-DRGNC<500){e.preventDefault();e.stopPropagation()}DRGNC=0},true);
const dragEnd=()=>{if(DRGW){clearTimeout(DRGW.t);DRGW=null}const g=DRG;if(!g||g.end)return;g.end=1;const it=g.el;DRGNC=Date.now();
it.style.transition='transform .2s cubic-bezier(.2,.8,.2,1)';it.style.transform='';
const ks=g.items().map(e=>e.dataset.k);setTimeout(()=>{it.classList.remove('drg');g.box.classList.remove('drgon');g.items().forEach(o=>{o.style.transition='';o.style.transform=''});if(DRG===g)DRG=null;g.cb(ks)},210)};
addEventListener('pointerup',dragEnd);addEventListener('pointercancel',dragEnd);

Object.assign(D,{m_s:['Lanche','Snack'],cmed:['Editar refeição','Edit meal'],cmnew:['Criar refeição','Create meal'],cmadd:['Adicionar alimento','Add food'],yest:['Ontem','Yesterday'],cmeals:['Refeições','Meals'],myf:['Os meus','My foods'],
prevd:['Dias anteriores','Previous days'],itms:['alimentos','foods'],itm1:['alimento','food'],addall:['Tudo','All'],rfood:['Alimentos recentes','Recent foods'],rnone2:['Ainda não registaste alimentos. Usa a pesquisa acima.','No foods logged yet. Use the search above.'],
cmnone:['Guarda combinações que comes muitas vezes (ex.: "Pequeno-almoço habitual") para as adicionar de uma vez.','Save combos you eat often (e.g. "Usual breakfast") to add them in one tap.'],myfn:['Os alimentos que criares (ou corrigires) aparecem aqui. Os do código de barras e da pesquisa online ficam nos Recentes e na pesquisa.','Foods you create (or correct) show up here. Scanned and online foods stay in Recent and in search.'],
cmph:['Nome da refeição','Meal name'],itmsT:['Alimentos','Foods'],cmempty:['Ainda sem alimentos.','No foods yet.'],dlcm:['Apagar refeição','Delete meal'],cmreq:['Dá um nome e adiciona pelo menos um alimento.','Give it a name and add at least one food.'],
tomeal:['Adicionar a','Add to'],mled:['Editar refeições','Edit meals'],mlh:['Muda os nomes, arrasta pelo ⠿ para mudar a ordem habitual, esconde com o 👁 ou acrescenta refeições (ex.: Pré-treino, Ceia).','Rename, drag by ⠿ to change the usual order, hide with 👁 or add meals (e.g. Pre-workout, Supper).'],mldrag:['Arrastar','Drag'],mlhide:['Esconder','Hide'],md_h:['Mantém o dedo numa refeição (ou arrasta pelo ⠿) para mudar a ordem só deste dia. Toca nos totais para encolher.','Hold a meal (or drag by ⠿) to reorder this day only. Tap the totals to collapse.'],md_c:['Ordem só deste dia','Order for this day only'],md_r:['Voltar à habitual','Back to usual'],md_k:['Usar sempre','Always use'],mladd:['Adicionar refeição','Add meal'],
mlhid:['Escondidas','Hidden'],mlres:['Mostrar','Show'],mlkeep:['Esconder (🙈) não apaga nada: os alimentos já registados numa refeição escondida continuam lá e a contar.','Hiding (🙈) deletes nothing: foods already logged in a hidden meal are kept and still count.'],mnew:['Nova refeição','New meal'],cmok:['Refeição guardada. Encontras em ＋ → Refeições.','Meal saved. Find it under ＋ → Meals.'],svcm:['Guardar como refeição','Save as meal']});
Object.assign(D,{fa_t:['Adicionaste {n} à refeição {m}','Added {n} to {m}'],fa_a:['Adicionado','Added'],fa_n:['{k} alimentos','{k} foods'],fa_ok:['Concluído','Done'],fa_ed:['Editar alimento','Edit food'],fa_rm:['Remover da refeição','Remove from meal'],fa_ml:['Refeição','Meal']});
Object.assign(D,{rc_more:['Mostrar mais','Show more'],rc_eat:['Consumidos recentemente','Recently eaten'],rc_oth:['Todas as outras refeições','All other meals']});
// sombra no topo fixo quando a lista já deslizou
document.addEventListener('scroll',e=>{const p=e.target;if(p&&p.id=='fd'){const h=p.querySelector('.fdhd');if(h)h.classList.toggle('fdsh',p.scrollTop>4)}},{capture:true,passive:true});
