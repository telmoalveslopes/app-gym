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
if(k=='vo')return `<b>${fvol(W.ex.reduce((a,e)=>a+(e.t=='wr'||e.t=='wb'?e.sets.reduce((b,s)=>b+(s.ok&&s.ty!='w'?(+s.kg||0)*(+s.reps||0):0),0):0),0))}</b>`;
if(k=='sd')return `<b>${done.length}</b>`;if(k=='sl')return `<b>${all.length-done.length}</b>`;
if(k=='el')return `<b>${W.ex.filter(e=>e.sets.some(s=>!s.ok)).length}</b>`;
if(k=='pc')return `<b>${all.length?Math.round(done.length/all.length*100):0}%</b>`;
if(k=='rp')return `<b>${done.reduce((a,[e,s])=>a+(+s.reps||0),0)}</b>`;
if(k=='ls')return `<b id="tls">${W.ls?hms(Math.floor((Date.now()-W.ls)/1e3)):'–'}</b>`;return ''}
// barra do topo do treino (fica presa em cima ao descer); ⚙ escolhe os dados
function wkBar(){const on=wkpiOn();return `<div class="wkbar"><div class="wkk" style="grid-template-columns:repeat(${on.length},1fr)">${on.map(k=>`<div><span class="mut">${x('wk_'+k)}</span>${wkpiVal(k)}</div>`).join('')}</div><button class="wkc" onclick="A.wkcfg()" aria-label="⚙">⚙︎</button></div>`}
const wkCfg=()=>{const on=wkpiOn();return WKCFG?`<div class="card"><div class="mut" style="margin-bottom:8px">${x('wk_cfg')}</div><div class="chips wkch">${WKPI_ALL.map(k=>`<button class="chip ${on.includes(k)?'on':''}" onclick="A.wkpi('${k}')">${on.includes(k)?'✓ ':''}${x('wk_'+k)}</button>`).join('')}</div></div>`:''}
// barra «treino em curso» nos outros ecrãs (ou com o treino minimizado): tocar volta ao treino
function drawWB(){const b=$('#wb');if(!b)return;const on=!!(W&&(tab!='treino'||WMIN));document.body.classList.toggle('wbon',on);
b.innerHTML=on?`<button onclick="A.wres()"><span class="grow"><small>${x('wcur')}</small><b>${esc(W.name)} · <span id="tm">${hms(Math.floor((Date.now()-W.t)/1e3))}</span></b></span><span class="wbr">${x('wres')}</span></button>`:''}
Object.assign(A,{
wmin(){WMIN=1;tab='treino';R();try{scrollTo(0,0)}catch(e){}},
wres(){WMIN=0;tab='treino';R();try{scrollTo(0,0)}catch(e){}},
wkcfg(){WKCFG=!WKCFG;R()},
wkpi(k){let l=wkpiOn().slice();const i=l.indexOf(k);if(i>=0){if(l.length>1)l.splice(i,1)}else{if(l.length>=4)l.shift();l.push(k)}S.set.wkpi=WKPI_ALL.filter(z=>l.includes(z));save();R()}});
// #18: ✓ numa série vazia usa os valores da vez anterior (o que aparece a cinzento), como na Hevy; se não houver, os da série de cima
function wkFill(i,j){const e=W.ex[i],s=e.sets[j],p=prev(e.name)[j]||e.sets[j-1]||null;if(!p)return;let ch=0;
FT[e.t].forEach(k=>{if(!fOK(k,s[k])&&fOK(k,p[k])){s[k]=+p[k];ch=1}});return ch}
// #25: o treino a meio continua ao fechar e abrir a app; abre logo nele
const wkTick=()=>{const t=$('#tls');if(t&&W&&W.ls)t.textContent=hms(Math.floor((Date.now()-W.ls)/1e3))};setInterval(wkTick,1000);
// #20: no iPhone, ao voltar de outra app o ecrã às vezes ficava preto (o Safari das apps no ecrã principal não volta a pintar).
// Ao voltar: força uma pintura nova (opacidade quase igual durante 2 frames) e atualiza o cronómetro.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;const b=document.body;
requestAnimationFrame(()=>{b.style.opacity='.995';requestAnimationFrame(()=>{b.style.opacity='';try{updTM();wkTick();drawWB()}catch(e){}})})});
