// ===== Treino em curso: minimizar, barra nos outros ecrãs e dados do topo (03-12-2026, reportes #18, #21, #25, #27) =====
// WMIN = treino minimizado (só nesta sessão; o treino continua em W e guardado em S.W como antes).
// S.set.wkpi = lista dos dados que aparecem na barra do topo do treino (campo novo e opcional; sem ele usa WKPI_DEF).
let WMIN=0;
Object.assign(D,{wmin:['Minimizar','Minimize'],wcur:['Treino em curso','Workout in progress'],wres:['Continuar ›','Resume ›'],
wk_du:['Duração','Duration'],wk_vo:['Volume','Volume'],wk_sd:['Séries feitas','Sets done'],wk_sl:['Séries por fazer','Sets left'],wk_el:['Exercícios por fazer','Exercises left'],
wk_pc:['% feito','% done'],wk_rp:['Repetições','Reps'],wk_ls:['Desde a última série','Since last set'],unich:['tocar para mudar','tap to change'],wk_cfg:['Escolhe até 4 dados para a barra do treino','Pick up to 4 stats for the workout bar']});
const WKPI_ALL=['du','vo','sd','sl','el','pc','rp','ls'],WKPI_DEF=['du','vo','sd','sl'];let WKCFG=0;
const wkpiOn=()=>{const l=Array.isArray(S.set.wkpi)?S.set.wkpi.filter(k=>WKPI_ALL.includes(k)):[];return l.length?l:WKPI_DEF};
// valores da barra (sem contar séries de aquecimento no volume)
function wkpiVal(k){const all=W.ex.flatMap(e=>e.sets.map(s=>[e,s])),done=all.filter(([e,s])=>s.ok);
if(k=='du')return `<b id="tm">${hms(Math.floor((Date.now()-W.t)/1e3))}</b>`;
if(k=='vo'&&wkCarOnly())return `<b>${fu('d',Math.round(W.ex.reduce((a,e)=>a+e.sets.reduce((b,s)=>b+(s.ok&&s.ty!='w'?+s.dist||0:0),0),0)*100)/100)}</b>`;
if(k=='vo')return `<b>${fvol(W.ex.reduce((a,e)=>a+(e.t=='wr'||e.t=='wb'?e.sets.reduce((b,s)=>b+(s.ok&&s.ty!='w'?(+s.kg||0)*(+s.reps||0):0),0):0),0))}</b>`;
if(k=='sd')return `<b>${done.length}</b>`;if(k=='sl')return `<b>${all.length-done.length}</b>`;
if(k=='el')return `<b>${W.ex.filter(e=>e.sets.some(s=>!s.ok)).length}</b>`;
if(k=='pc')return `<b>${all.length?Math.round(done.length/all.length*100):0}%</b>`;
if(k=='rp')return `<b>${done.reduce((a,[e,s])=>a+(+s.reps||0),0)}</b>`;
if(k=='ls')return `<b id="tls">${W.ls?hms(Math.floor((Date.now()-W.ls)/1e3)):'–'}</b>`;return ''}
// barra do topo do treino (fica presa em cima ao descer); ⚙ escolhe os dados
// treino só de cardio com distância (ex.: «Cardio rápido»): o quadrado do volume (0 kg) passa a mostrar a distância
const wkCarOnly=()=>!!W&&W.ex.length>0&&!W.ex.some(e=>e.t=='wr'||e.t=='wb')&&W.ex.some(e=>e.t=='dd'||e.t=='wd');
function wkBar(){const on=wkpiOn();return `<div class="wkbar"><div class="wkk" style="grid-template-columns:repeat(${on.length},1fr)">${on.map(k=>`<div><span class="mut">${k=='vo'&&wkCarOnly()?x('dist_l'):x('wk_'+k)}</span>${wkpiVal(k)}</div>`).join('')}</div><button class="wkc" onclick="A.wkcfg()" aria-label="⚙">⚙︎</button></div>`}
const wkCfg=()=>{const on=wkpiOn();return WKCFG?`<div class="card"><div class="mut" style="margin-bottom:8px">${x('wk_cfg')}</div><div class="chips wkch">${WKPI_ALL.map(k=>`<button class="chip ${on.includes(k)?'on':''}" onclick="A.wkpi('${k}')">${on.includes(k)?'✓ ':''}${x('wk_'+k)}</button>`).join('')}</div></div>`:''}
// barra «treino em curso» nos outros ecrãs (ou com o treino minimizado): tocar volta ao treino
function drawWB(){const b=$('#wb');if(!b)return;const on=!!(W&&(tab!='treino'||WMIN));document.body.classList.toggle('wbon',on);
b.innerHTML=on?`<button onclick="A.wres()"><span class="grow"><small>${x('wcur')}</small><b>${esc(W.name)} · <span id="tm">${hms(Math.floor((Date.now()-W.t)/1e3))}</span></b></span><span class="wbr">${x('wres')}</span></button>`:''}
Object.assign(A,{
wmin(){WMIN=1;tab='treino';R();try{scrollTo(0,0)}catch(e){}},
wres(){WMIN=0;tab='treino';R();wkGo()},
wkcfg(){WKCFG=!WKCFG;R()},
wkpi(k){let l=wkpiOn().slice();const i=l.indexOf(k);if(i>=0){if(l.length>1)l.splice(i,1)}else{if(l.length>=4)l.shift();l.push(k)}S.set.wkpi=WKPI_ALL.filter(z=>l.includes(z));save();R()}});
// #18: ✓ numa série vazia usa os valores da vez anterior (o que aparece a cinzento), como na Hevy; se não houver, os da série de cima
// Valores a cinzento (07-12-2026, como no Hevy): os do último treino; se não houver, os da série de cima já preenchida.
// O ✓ numa série vazia usa os mesmos (wkFill).
function wkPh(i,j){const e=W.ex[i],p=prev(e.name)[j];if(p)return p;const u=j>0&&e.sets[j-1];return u&&setOK(e.t,u)?u:null}
const wkPhS=(e,p,k)=>p?(k=='time'?mmss(p.time||0):numI(kq(e.t,k)?uIn(kq(e.t,k),p[k]||0):p[k])):k=='time'?'mm:ss':'';
// depois de escrever na série j, a de baixo mostra logo os novos valores (sem redesenhar: o teclado do iPhone não fecha)
function wkPhNext(i,j){try{const e=W.ex[i];if(!e.sets[j+1])return;const p=wkPh(i,j+1);FT[e.t].forEach(k=>{const el=document.querySelector(`input[data-k="${i}|${j+1}|${k}"]`);if(el)el.placeholder=wkPhS(e,p,k)})}catch(er){}}
function wkFill(i,j){const e=W.ex[i],s=e.sets[j],p=wkPh(i,j);if(!p)return;let ch=0;
FT[e.t].forEach(k=>{if(!fOK(k,s[k])&&fOK(k,p[k])){s[k]=+p[k];ch=1}});return ch}
// #25: o treino a meio continua ao fechar e abrir a app; abre logo nele
const wkTick=()=>{const t=$('#tls');if(t&&W&&W.ls)t.textContent=hms(Math.floor((Date.now()-W.ls)/1e3))};setInterval(wkTick,1000);
// #20: no iPhone, ao voltar de outra app o ecrã às vezes ficava preto (o Safari das apps no ecrã principal não volta a pintar).
// Ao voltar: força uma pintura nova (opacidade quase igual durante 2 frames) e atualiza o cronómetro.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;const b=document.body;
requestAnimationFrame(()=>{b.style.opacity='.995';requestAnimationFrame(()=>{b.style.opacity='';try{updTM();wkTick();drawWB()}catch(e){}})})});

// confirmar antes de terminar o treino (04-12-2026, pedido do Telmo: um toque sem querer terminava logo)
function finAsk(){if(!W)return;try{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()}catch(e){}
const ok=W.ex.reduce((a,e)=>a+e.sets.filter(z=>z.ok).length,0),pend=W.ex.reduce((a,e)=>a+e.sets.filter(z=>!z.ok&&setOK(e.t,z)).length,0),emp=W.ex.reduce((a,e)=>a+e.sets.filter(z=>!z.ok&&!setOK(e.t,z)).length,0),vl=W.ex.reduce((a,e)=>a+(e.t=='wr'||e.t=='wb'?e.sets.reduce((b,z)=>b+(z.ok&&z.ty!='w'?(+z.kg||0)*(+z.reps||0):0),0):0),0),mins=Math.max(1,Math.round((Date.now()-W.t)/6e4));
let q=$('#fq');if(!q){q=document.createElement('div');q.id='fq';q.className='fq';q.onclick=e=>{if(e.target===q)finNo()};document.body.appendChild(q)}
q.innerHTML=`<div class="sheet" role="dialog" aria-modal="true"><div style="font-size:22px;font-weight:800;margin:0 0 2px">🏁 ${x('fq_t')}</div><div class="mut">${esc(W.name)}</div>
<div class="evg" style="margin:14px 0"><div><span class="mut">${x('du')}</span><b>${fdur(mins)}</b></div><div><span class="mut">${x('ss')}</span><b>${ok}</b></div>${wkCarOnly()?`<div><span class="mut">${x('dist_l')}</span>${wkpiVal('vo')}</div>`:`<div><span class="mut">${x('vo')}</span><b>${fvol(vl)}</b></div>`}</div>
${pend?`<div class="mut" style="margin:-4px 0 12px">⚠️ ${x('fq_pend').replace('{n}',pend)}</div>`:''}${ok?'':`<div class="mut" style="margin:-4px 0 12px">⚠️ ${x('fq_none')}</div>`}${ok&&emp?`<div class="mut" style="margin:-4px 0 12px">ℹ️ ${(emp==1?x('fq_emp1'):x('fq_emp')).replace('{n}',emp)}</div>`:''}
${(typeof finRtBox=='function'&&finRtBox())||`<button class="btn ar full" onclick="finNo();A.fin()">✓ ${x('fin')}</button>`}<button class="btn alt full" style="margin-top:8px" onclick="finNo()">${x('fq_no')}</button></div>`;
q.style.display='flex';q.offsetHeight;q.classList.add('on')}
function finNo(){const q=$('#fq');if(q){q.classList.remove('on');q.style.display='none'}}
Object.assign(D,{fq_t:['Terminar o treino?','Finish the workout?'],fq_no:['Continuar a treinar','Keep training'],fq_pend:['Tens {n} série(s) preenchida(s) por marcar com ✓.','You have {n} filled set(s) not ticked ✓.'],fq_emp1:['1 série vazia não fica guardada.','1 empty set will not be saved.'],fq_emp:['{n} séries vazias não ficam guardadas.','{n} empty sets will not be saved.'],fq_none:['Ainda não marcaste nenhuma série.','You have not ticked any set yet.']});

// voltar ao treino (05-12-2026, revisto a 06-12-2026: «está a ir para o set errado»): vai sempre para a PRÓXIMA SÉRIE POR FAZER.
// Antes repunha a posição do ecrã (que ficava errada com o teclado/troca de abas) e procurava o exercício pelo nome (errado com o
// mesmo exercício 2× ou em supersets). Agora: exercício da última série marcada (W.lxi, índice; W.lxn confirma o nome) →
// em superset, o seguinte do grupo (como no ✓) → senão o mesmo se ainda tem séries → senão o seguinte com séries por fazer → senão o 1.º que falte.
const wkLeft=e=>e&&e.sets.some(z=>!z.ok);
function wkCur(){if(!W||!W.ex.length)return 0;const ex=W.ex;let s=+W.lxi>=0&&ex[+W.lxi]&&ex[+W.lxi].name===W.lxn?+W.lxi:W.lxn!=null?ex.findIndex(e=>e.name===W.lxn):-1;
if(s<0)return Math.max(0,ex.findIndex(wkLeft));
const st=ssStart(ex,s),grp=ex[s].lk||st<s;if(grp){const nx=ex[s].lk?s+1:st;if(wkLeft(ex[nx]))return nx;for(let k=st;k<ex.length&&(k==st||ex[k-1].lk);k++)if(wkLeft(ex[k]))return k}
if(wkLeft(ex[s]))return s;for(let k=s+1;k<ex.length;k++)if(wkLeft(ex[k]))return k;const f=ex.findIndex(wkLeft);return f>=0?f:s}
// deslize suave até lá (como no Hevy) e um brilho rápido no cartão do exercício; um toque no ecrã interrompe
let WKA=0;function wkScroll(to,ms){const fr=window.scrollY,d=to-fr,t0=performance.now(),id=++WKA;if(Math.abs(d)<4||matchMedia('(prefers-reduced-motion: reduce)').matches){window.scrollTo(0,to);return}
const stop=()=>{WKA++;off()},off=()=>{removeEventListener('touchstart',stop);removeEventListener('wheel',stop)};addEventListener('touchstart',stop,{passive:true});addEventListener('wheel',stop,{passive:true});
const f=n=>{if(id!==WKA)return;const k=Math.min(1,(n-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;window.scrollTo(0,fr+d*e);if(k<1)requestAnimationFrame(f);else off()};requestAnimationFrame(f)}
function wkGo(fresh){if(!W||WMIN||tab!='treino')return;setTimeout(()=>{try{const h=($('.wtop')||{}).offsetHeight||0,i=wkCur(),c=document.getElementById('ex'+i);let to=0;
if(c&&W.ex.some(e=>e.sets.some(z=>z.ok))){const j=W.ex[i].sets.findIndex(z=>!z.ok),b=j>=0&&c.querySelector(`[onclick^="A.ok(${i},${j})"]`),row=b&&b.closest('.set'),ct=c.getBoundingClientRect().top+window.scrollY;
// o cartão do exercício no topo; se a série ficar abaixo de meio ecrã, sobe mais para a série ficar à vista
to=ct-h-8;if(row){const rt=row.getBoundingClientRect().top+window.scrollY;if(rt-to>innerHeight*.55)to=rt-innerHeight*.45}to=Math.max(0,to)}
to=Math.min(to,Math.max(0,document.documentElement.scrollHeight-innerHeight));const ms=Math.min(750,Math.max(380,Math.abs(to-window.scrollY)*.35));wkScroll(to,ms);
if(c&&to>0){c.classList.remove('exfl');void c.offsetWidth;setTimeout(()=>{c.classList.add('exfl');setTimeout(()=>c.classList.remove('exfl'),1300)},Math.max(0,ms-150))}}catch(e){}},fresh?60:30)}
Object.assign(D,{dist_l:['Distância','Distance']});
