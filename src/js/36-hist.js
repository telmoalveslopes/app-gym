// ===== Histórico de treinos organizado (03-12-2026, pedido do Telmo: «com muitos treinos vai ficar confuso») =====
// No Treino ficam só os 3 últimos (cartões grandes) e o botão «📅 Histórico completo».
// O ecrã do histórico: pesquisa (nome do treino ou exercício), filtro por rotina, meses com resumo
// (treinos, tempo, volume) e uma linha curta por treino. O mês atual e o anterior abrem-se sozinhos; os outros com um toque.
// Só lê S.workouts (não grava nada novo).
const HVCAR='\u0001cardio'; // filtro «🏃 Cardio» (versão de teste)
let HVW=0,HVQ='',HVF='',HVO=null;
function openHV(){HVW=1;HVQ='';HVF='';HVO=null;R();try{scrollTo(0,0)}catch(e){}}
function closeHV(){HVW=0;R();try{scrollTo(0,0)}catch(e){}}
// recordes de todos os treinos numa só passagem (o prsOf de cada cartão percorre tudo de novo; com centenas de treinos ficava lento)
function prsAll(){const pv={},out={};S.workouts.forEach(w=>{const n=[];w.ex.forEach(e=>{const b=best(e);if(pv[e.name]!==undefined&&b>pv[e.name])n.push(e.name)});w.ex.forEach(e=>{pv[e.name]=Math.max(pv[e.name]||0,best(e))});out[w.id]=n.length});return out}
const hvMk=d=>d.slice(0,7);
function hvMonthLab(k){const s=new Date(k+'-15T12:00').toLocaleDateString(LC(),{month:'long',year:'numeric'});return s[0].toUpperCase()+s.slice(1)}
function histView(){const all=S.workouts.slice().reverse(),q=nxs(HVQ);
const names=Object.entries(all.reduce((a,w)=>(a[w.name]=(a[w.name]||0)+1,a),{})).sort((a,b)=>b[1]-a[1]).slice(0,8).map(z=>z[0]);
const l=all.filter(w=>(!HVF||w.name===HVF||(HVF==HVCAR&&w.ex.some(e=>finCardio(e))))&&(!q||exMatch(w.name+' '+w.ex.map(e=>e.name+' '+xn(e.name)).join(' '),q)));
const pr=prsAll(),by=[];l.forEach(w=>{const k=hvMk(w.date);let g=by[by.length-1];if(!g||g.k!==k)by.push(g={k,w:[]});g.w.push(w)});
if(!HVO){HVO=new Set(by.slice(0,2).map(g=>g.k))}const open=k=>HVQ||HVF||HVO.has(k);
const row=w=>{const d=new Date(w.date+'T12:00'),ns=w.ex.reduce((a,e)=>a+e.sets.length,0),v=vol(w);
return swW('w',w.id,`<div class="card hrow" onclick="A.wd(${w.id})"><div class="hday"><b>${d.getDate()}</b><span>${esc(d.toLocaleDateString(LC(),{weekday:'short'}).replace('.','').slice(0,3))}</span></div><div class="grow" style="min-width:0"><div style="display:flex;align-items:center;gap:6px"><b class="clamp1">${esc(w.name)}</b>${pr[w.id]?`<span class="pill" style="font-size:12px;flex:none">🏆 ${pr[w.id]}</span>`:''}</div><div class="mut clamp1">${[fdur(w.dur),v?fvol(v):'',ns+' '+(ns==1?lx(['série','set']):lx(['séries','sets']))].filter(Boolean).join(' · ')}</div>${typeof finCardLine=='function'?finCardLine(w):''}<div class="mut clamp1" style="font-size:13px">${w.ex.slice(0,4).map(e=>esc(xn(e.name))).join(', ')}${w.ex.length>4?' +'+(w.ex.length-4):''}</div></div><span class="mut" style="font-size:20px">›</span></div>`)};
return `<div class="top"><button class="btn alt sm" onclick="closeHV()">←</button><b class="grow" style="text-align:center">📅 ${x('hv_t')}</b><span style="width:44px"></span></div>
<input id="hvq" placeholder="${x('hv_s')}" value="${esc(HVQ)}" oninput="HVQ=this.value;hvList()">
${names.length>1||S.workouts.some(w=>w.ex.some(e=>finCardio(e)))?`<div class="chips" style="margin-top:8px">${['',...(S.workouts.some(w=>w.ex.some(e=>finCardio(e)))?[HVCAR]:[]),...names].map(n=>`<button class="chip ${HVF===n?'on':''}" data-n="${esc(n)}" onclick="HVF=HVF===this.dataset.n?'':this.dataset.n;R()">${n==HVCAR?'🏃 Cardio':n?esc(n):x('al')}</button>`).join('')}</div>`:''}
<div id="hvl">${hvBody(by,open,row,l.length)}</div>`}
function hvBody(by,open,row,n){if(!n)return `<div class="card empty"><span class="em">🔎</span>${S.workouts.length?x('hv_none'):x('nhs')}</div>`;
return `<div class="mut" style="margin:10px 2px 0">${n} ${n==1?x('wo1'):x('wo')}</div>`+by.map(g=>{const t=g.w.reduce((a,w)=>a+(+w.dur||0),0),v=g.w.reduce((a,w)=>a+vol(w),0),o=open(g.k);
return `<div class="hmon" data-k="${g.k}" onclick="hvTog(this.dataset.k)"><div class="grow"><b>${hvMonthLab(g.k)}</b><div class="mut">${g.w.length} ${g.w.length==1?x('wo1'):x('wo')} · ${fdur(t)}${v?' · '+fvol(v):''}</div></div><span class="mut hchev ${o?'on':''}">›</span></div>${o?g.w.map(row).join(''):''}`}).join('')}
// pesquisar sem redesenhar o ecrã todo (o teclado não fecha)
function hvList(){const e=$('#hvl');if(!e){R();return}const p=document.createElement('div');p.innerHTML=histView();const n=p.querySelector('#hvl');if(n)e.innerHTML=n.innerHTML}
function hvTog(k){if(!HVO)HVO=new Set();HVO.has(k)?HVO.delete(k):HVO.add(k);R()}
Object.assign(D,{wo1:['treino','workout'],hv_t:['Histórico de treinos','Workout history'],hv_b:['Histórico completo','Full history'],hv_s:['Pesquisar treino ou exercício…','Search workout or exercise…'],hv_none:['Nenhum treino com esta pesquisa.','No workouts match this search.']});
