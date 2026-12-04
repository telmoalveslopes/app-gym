const mm=['😞','😕','😐','🙂','😄'];
function sched(h){return h.f!=='w'?x('dly'):h.days&&h.days.length?x('wkly')+' · '+h.days.map(i=>DN()[i]).join(', '):`${x('wkly')} · ${h.t}×`}
// hábitos que contam num dia (o mesmo critério do ecrã Hoje)
const habsOn=d=>{const T=day();return S.habits.filter(h=>d<=T?due(h,d):(h.f!=='w'||(h.days&&h.days.includes(dow(d)))))};
// % de hábitos cumpridos numa lista de dias (já passados)
// [feitos, esperados] de um hábito numa lista de dias. Hábitos semanais contam por semana e com teto:
// «3× por semana» feito 4× conta 3/3; na semana atual espera-se o total da semana (1 de 3 = 33 %).
function habExp(h,days){const T=day();if(h.f!=='w'){const v=days.filter(d=>d<=T);return[v.filter(d=>hdone(h,d)).length,v.length]}
const wk={};days.filter(d=>d<=T).forEach(d=>{const k=wdays(d)[0];(wk[k]=wk[k]||[]).push(d)});let dn=0,ex=0;
Object.values(wk).forEach(ws=>{const cur=wdays(ws[0]).includes(T),fx=h.days&&h.days.length,e=fx?ws.filter(d=>h.days.includes(dow(d))).length:cur||ws.length>=7?(+h.t||1):Math.max(1,Math.round((+h.t||1)*ws.length/7));
if(!e)return;ex+=e;dn+=Math.min(e,ws.filter(d=>hdone(h,d)).length)});return[dn,ex]}
function habPct(days){let dn=0,ex=0;S.habits.forEach(h=>{const [a,b]=habExp(h,days);dn+=a;ex+=b});return ex?Math.min(100,Math.round(dn/ex*100)):0}
function hsub(h,d){const a=h.ak&&typeof akSub=='function'&&akSub(h,d);if(a)return a;return h.auto?x('auto'):h.aw?`💧 ${uIn('v',wml(d))}/${fu('v',wgoal())}`:h.f==='w'?(h.days&&h.days.length?sched(h):`${wk(h,d)}/${h.t} ${x('xw')}`):x('dly')}
function hrow(h,d,fut){const on=hdone(h,d),s=h.f!=='w'?streak(h):0;
return `<div class="hc ${on?'dn':''}" data-h="${h.id}"><span class="em">${esc(h.emoji)}</span><div class="grow"><div class="nm">${esc(h.name)}</div><div class="mut">${hsub(h,d)}</div></div>${s>1?`<span class="badge">🔥 ${s}</span>`:''}<button class="ck ${on?'on':''}" ${fut?'disabled style="opacity:.35"':''} onclick="A.tog(${h.id})">${on?'✓':''}</button></div>`}
function tkrow(k,d){return `<div class="row"><button class="chk ${k.done?'on':''}" onclick="A.tt(${k.id})">${k.done?'✓':''}</button><div class="grow ${k.done?'str':''}">${esc(k.name)}${k.date!==d?`<div class="mut">${fd(k.date)}</div>`:''}</div><button class="btn red" onclick="A.dt(${k.id})">✕</button></div>`}

function hoje(){const T=day(),d=SD,isT=d==T,fut=d>T,wd=wdays(d),nm=S.set.name,
dn=new Date(d+'T12:00').toLocaleDateString(LC(),{weekday:'long',day:'numeric',month:'long'}),tr=S.workouts.filter(w=>w.date===d),
hs=habsOn(d).sort((p,q)=>(hdone(p,d)?1:0)-(hdone(q,d)?1:0)),dh=hs.filter(h=>hdone(h,d)).length,
tk=S.tasks.filter(k=>k.date===d||(isT&&k.date<d&&!k.done)),op=tk.filter(k=>!k.done),cd=tk.filter(k=>k.done),up=S.tasks.filter(k=>!k.done&&k.date>d).sort((a,b)=>a.date<b.date?-1:1),
t=tot(d),G=goal(),kc=Math.round(t[0]);
return `<div class="hd"><div class="grow"><h1>${x('hi')}${nm?', '+esc(nm):''}</h1><div class="mut cap">${dn}</div></div>${isT?'':`<button class="btn alt sm" onclick="A.sd('${T}')">${x('hoje')}</button>`}</div>
${CLOUD_ON&&!CU?`<div class="hero" style="cursor:pointer;display:flex;align-items:center;gap:12px" onclick="openST('conta')"><span style="font-size:28px">☁️</span><div class="grow"><b>${x('cta').replace('☁️ ','')}</b><div class="mut">${x('ctah')}</div></div><span class="mut">›</span></div>`:''}
<div class="wk"><button class="wnav" onclick="A.sw(-7)">‹</button>${wd.map(z=>`<button class="wd ${z==d?'on':''}" onclick="A.sd('${z}')"><span>${DN()[dow(z)].toLowerCase()}</span><b>${+z.slice(8)}</b>${z==T?'<i></i>':''}</button>`).join('')}<button class="wnav" onclick="A.sw(7)">›</button></div>
<div class="hero"><h2>${x('yday')}</h2><div class="rings3">
<button onclick="A.tab('habitos')">${ring(hs.length?dh/hs.length*100:0,78,8,`${dh}/${hs.length}`,'var(--c-hab)')}<span>${x('habitos')}</span></button>
<button onclick="ND='${d}';A.tab('nutri')">${ring(G[0]?kc/G[0]*100:0,78,8,kc,'var(--c-nut)')}<span>${x('of')} ${G[0]} kcal</span></button>
<button onclick="A.tab('treino')">${ring(tr.length?100:W&&isT?50:0,78,8,tr.length?'✓':W&&isT?'…':'–','var(--c-tr)')}<span>${x('treino')}</span></button></div></div>
${coachToday()}<div class="sh"><span>${x('habitos')}<span class="cnt">${dh}/${hs.length}</span></span><button class="lnk" onclick="A.tab('habitos')">${x('mng')} ›</button></div>
${hs.map(h=>hrow(h,d,fut)).join('')||`<div class="card empty"><span class="em">🌱</span>${x('none')}</div>`}
<div class="sh"><span>${x('treino')}</span><button class="lnk" onclick="A.tab('treino')">${x('stk')} ›</button></div>
<div class="card">${tr.map(w=>`<div class="row" style="cursor:pointer" onclick="A.wd(${w.id})"><span style="font-size:22px">✅</span><div class="grow"><b>${esc(w.name)}</b><div class="mut">${fdur(w.dur)} · ${fvol(vol(w))}</div></div><span class="mut">›</span></div>`).join('')}
${isT?(W?`<button class="btn ar full" onclick="A.start()">▶ ${x('cw')}</button>`:`${tr.length?'':`<div class="mut">${x('nw')}</div>`}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${S.routines.map(r=>`<button class="btn alt sm" onclick="A.start(${r.id})">▶ ${esc(r.name)}</button>`).join('')}<button class="btn alt sm" onclick="A.start()">${x('fr')}</button></div>`):tr.length?'':`<div class="mut">${x('nod')}</div>`}</div>
${S.set.hTasks!==0?`<div class="sh"><span>${x('tarefas')}${op.length?`<span class="cnt">${op.length}</span>`:''}</span></div>
<div class="card"><div class="tadd"><input placeholder="${x('tph')}" value="${esc(HT.name)}" oninput="HT.name=this.value" onkeydown="if(event.key=='Enter')A.addT('${d}')"><button class="btn ar" onclick="A.addT('${d}')">＋</button></div>
${op.map(k=>tkrow(k,d)).join('')||`<div class="mut" style="margin-top:10px">${x('tnone')}</div>`}
${cd.length?`<details class="dt"><summary>✓ ${x('tdone')} (${cd.length})</summary>${cd.map(k=>tkrow(k,d)).join('')}</details>`:''}
${up.length?`<details class="dt"><summary>📅 ${x('up')} (${up.length})</summary>${up.map(k=>tkrow(k,d)).join('')}</details>`:''}</div>
`:''}${S.set.hMood!==0?`<div class="card"><h2>${x('mood')}</h2><div class="moods">${mm.map((e,i)=>`<button class="${S.mood[d]===i+1?'on':''}" onclick="A.mood(${i+1})">${e}</button>`).join('')}</div></div>`:''}`}

function habitos(){const T=day(),wd=wdays().filter(d=>d<=T),pc=habPct(wd),open=HF.open||HF.id,ed=HF.id,eh=ed&&S.habits.find(y=>y.id==ed);
const form=`<div class="card" id="hform"><h2>${ed?x('edh'):x('nh')}</h2><div style="display:flex;gap:8px"><input placeholder="😀" value="${esc(HF.emoji)}" oninput="HF.emoji=this.value" style="width:64px;text-align:center"><input placeholder="${x('hph')}" value="${esc(HF.name)}" oninput="HF.name=this.value" style="text-align:left"></div>
<div class="seg" style="margin-top:10px"><button class="${HF.f=='d'?'on':''}" onclick="A.hf('f','d')">${x('dly')}</button><button class="${HF.f=='w'?'on':''}" onclick="A.hf('f','w')">${x('wkly')}</button></div>
${HF.f=='w'?`<div style="display:flex;align-items:center;gap:8px;margin-top:10px"><span class="grow">${x('tpw')}</span><input type="number" min="1" max="7" value="${HF.t}" onchange="A.hf('t',this.value)" style="width:70px"></div><div class="mut" style="margin:10px 0 4px">${x('wdy')} · ${x('maxd')}</div><div class="seg">${DN().map((n,i)=>`<button class="${HF.days.includes(i)?'on':''}" style="padding:8px 2px;font-size:13px" onclick="A.hd(${i})">${n}</button>`).join('')}</div>${HF.days.length?`<div class="mut" style="margin-top:6px">${x('hint')} (${HF.days.length}/${HF.t})</div>`:''}`:''}
<button class="btn ar full" onclick="A.addH()">${ed?x('sv'):x('add')}</button><button class="btn alt full" onclick="A.ch()">${x('cn')}</button>${eh?`<button class="btn red full" onclick="A.delH(${ed})">${x('dlh')}</button>`:''}</div>`;
return `<div class="hd"><div class="grow"><h1>${x('habitos')}</h1><div class="mut">${pc}% ${x('wpct')}</div></div>${open?'':`<button class="ibtn ar" onclick="A.nh()">＋</button>`}</div>
${open?form:''}
${S.habits.map(h=>{const s=h.f!=='w'?streak(h):0;return `<div class="card"><div style="display:flex;align-items:center;gap:12px"><span class="em" style="font-size:26px">${esc(h.emoji)}</span><div class="grow"><b style="font-size:17px">${esc(h.name)}</b><div class="mut">${sched(h)}${h.f=='w'?` · <b style="color:${habExp(h,wdays())[0]>=habExp(h,wdays())[1]?'#2dc58a':'var(--tx)'}">${habExp(h,wdays())[0]}/${habExp(h,wdays())[1]} ${x('thisw')}</b>`:''}${h.ak?' · '+x('autoak'):h.auto?' · '+x('auto'):''}${h.ch?' · 🧑‍🏫 PT':''}</div></div>${s?`<span class="badge">🔥 ${s}</span>`:''}<button class="ibtn s" onclick="A.eh(${h.id})">✏️</button></div>
<div class="dots7">${wdays().map(d=>{const t=day(),fu=d>t;return `<button class="${hdone(h,d)?'on':''} ${d==t?'td':''} ${fu?'fu':''}" ${fu?'disabled':''} onclick="A.tog(${h.id},'${d}')"><span>${DN()[dow(d)].slice(0,3)}</span><i></i></button>`}).join('')}</div></div>`}).join('')||`<div class="card empty"><span class="em">🌱</span>${x('hnone')}</div>`}${typeof akCard=='function'?akCard():''}
${S.habits.length?`<div class="mut" style="text-align:center;margin-top:6px">${x('dsb')}</div>`:''}`}
// ===== Animação ao marcar um hábito no Hoje =====
// 1) o visto "salta" e solta umas faíscas; 2) passado um instante o cartão desliza para o fim da lista (FLIP).
const RMO=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function flipR(){const pos=new Map();document.querySelectorAll('.hc[data-h]').forEach(e=>pos.set(e.dataset.h,e.getBoundingClientRect().top));R();if(RMO())return;
document.querySelectorAll('.hc[data-h]').forEach(e=>{const t=pos.get(e.dataset.h);if(t==null||!e.animate)return;const dy=t-e.getBoundingClientRect().top;if(Math.abs(dy)<2)return;
e.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:560,easing:'cubic-bezier(.22,.9,.24,1)'})})}
function habAnim(id,on){clearTimeout(habAnim.t);const e=document.querySelector(`.hc[data-h="${id}"]`);if(!e||RMO())return on?(habAnim.t=setTimeout(flipR,250)):flipR();
if(!on)return flipR();const ck=e.querySelector('.ck');e.classList.add('dn','pop');if(ck){ck.classList.add('on');ck.textContent='✓';
if(ck.animate)for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.random()*.4,r=26+Math.random()*16,p=document.createElement('i');p.className='spark';ck.appendChild(p);
p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(.3)`,opacity:0}],{duration:560,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>p.remove()}}
try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}
habAnim.t=setTimeout(flipR,620)}
