// ===== Cardio rápido = só registar (05-12-2026, pedido do Telmo) =====
// Antes, tocar num cardio rápido começava um treino com cronómetro. Agora abre uma folha simples para registar
// o que já se fez: distância, tempo e pace (com dois, a app calcula o terceiro), calorias (opcional) e o dia.
// Ao guardar fica um treino normal no histórico (o mesmo formato do fin(), com uma série já feita), por isso conta
// na Atividade, nos hábitos e nos recordes como antes. Não mexe no treino em curso (W), se houver.
let CQ=null,CQD={}; // CQD: o que ficou escrito ao fechar sem guardar (por exercício), volta ao reabrir
// campo de tempo com o teclado numérico do iPhone (que não tem «:»): os dois-pontos põem-se sozinhos (530 → 5:30, 13000 → 1:30:00)
// 06-12-2026 (Telmo: «ver sempre os dois pontos, tipo ao escrever 25 ver logo 0:25»): os algarismos entram pela direita,
// como num micro-ondas: 2 → 0:02, 25 → 0:25, 137 → 1:37, 12345 → 1:23:45. Apagar volta para trás (0:25 → 0:02 → vazio).
function tmask(el){const d=el.value.replace(/\D/g,'').replace(/^0+/,'').slice(0,6);if(!d){el.value='';return}const s=d.padStart(3,'0');
el.value=s.length>4?s.slice(0,-4)+':'+s.slice(-4,-2)+':'+s.slice(-2):s.slice(0,-2)+':'+s.slice(-2)}
// reps (06-12-2026, Telmo: «não faz sentido dar para pôr vírgula nas reps»): só algarismos ao escrever e sempre número inteiro
function rmask(el){const v=el.value.replace(/\D/g,'').slice(0,4);if(v!==el.value)el.value=v}
const repN=v=>{v=String(v??'').trim().replace(',','.');if(v==='')return'';const n=Math.round(+v);return isFinite(n)&&n>0?n:0};
const cqPace=n=>{const ks=cxKeys(n,exInfo(n).t)||[];return ks.find(k=>CXA.has(k))||null};
// 10-12-2026 (Telmo: «na passadeira inclinada não tem nada para pôr a inclinação»): os campos da máquina do registo do treino
// (inclinação, nível, andares, degraus, watts, FC…) também aqui; ficam em e.cx como no treino
const cqXK=n=>(cxKeys(n,exInfo(n).t)||[]).filter(k=>!CXA.has(k)&&k!='kcal');
const cqCx=()=>{const o={};if(CQ.kc>0)o.kcal=CQ.kc;cqXK(CQ.n).forEach(k=>{const v=String(cqVal('x'+k)).replace(',','.').trim();if(v!==''&&isFinite(+v)&&+v>=0)o[k]=+v});return o};
const cqEx=()=>{const t=exInfo(CQ.n).t,cx=cqCx();return{name:CQ.n,t,...(Object.keys(cx).length?{cx}:{}),sets:[{reps:0,kg:0,time:Math.round(CQ.time)||0,dist:t=='dd'?Math.round(CQ.dist*1000)/1000||0:0,ty:'n'}]}};
const cqVal=k=>{const e=$('#cq_'+k);return e?e.value:''};
function cqShow(){let q=$('#cqs');if(!q){q=document.createElement('div');q.id='cqs';q.className='fq';q.onclick=e=>{if(e.target===q)cqClose()};document.body.appendChild(q)}
const n=CQ.n,t=exInfo(n).t,k=finCarKey(n),pk=cqPace(n),ph=pk=='pace';
q.innerHTML=`<div class="sheet fsh" role="dialog" aria-modal="true"><div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><div style="font-size:30px">${finEm(k)}</div><div class="grow"><div style="font-size:20px;font-weight:800">${esc(xn(n))}</div><div class="mut">${x('cq_sub')}</div></div><button class="ibtn" onclick="cqClose()" aria-label="${x('fs_ok')}">✕</button></div>
<div class="cqg">${t=='dd'?`<label class="cxf"><span>${x('dist_l')} (${U.d()})</span><input id="cq_d" type="text" inputmode="decimal" placeholder="5" oninput="cqIn('d')"></label>`:''}
<label class="cxf"><span>${x('tm')} <small class="mut">(h:mm:ss)</small></span><input id="cq_t" type="text" inputmode="numeric" placeholder="30:00" oninput="tmask(this);cqIn('t')"></label>
${ph?`<label class="cxf"><span>${lx(CXL.pace)} (/${U.d()})</span><input id="cq_p" type="text" inputmode="numeric" placeholder="5:30" oninput="tmask(this);cqIn('p')"></label>`:pk?`<div class="cxf"><span>${lx(CXL[pk])}</span><b id="cq_a">–</b></div>`:''}
<label class="cxf"><span>${lx(CXL.kcal)}</span><input id="cq_k" type="text" inputmode="numeric" oninput="cqIn('k')"></label>
${cqXK(n).map(k=>`<label class="cxf"><span>${lx(CXL[k])}</span><input id="cq_x${k}" type="text" inputmode="decimal"></label>`).join('')}</div>
<div class="mut" id="cq_h" style="font-size:12px;margin:8px 2px 0">${ph?x('cq_hp'):''}</div>
<div class="chips" style="margin:12px 0 0">${[0,1].map(o=>`<button class="chip${CQ.date==back(o)?' on':''}" onclick="CQ.date=back(${o});cqDate()">${o?x('cq_yd'):x('hoje')}</button>`).join('')}<input type="date" id="cq_dt" class="chip" style="min-width:0;flex:1" max="${day()}" value="${CQ.date}" onchange="if(this.value&&this.value<=day()){CQ.date=this.value;cqDate()}"></div>
<button class="btn ar full" id="cq_ok" style="margin-top:14px" onclick="cqSave()" disabled>✓ ${x('cq_save')}</button></div>`;
q.style.display='flex';q.offsetHeight;q.classList.add('on');cqFit();cqUpd()}
function cqDate(){document.querySelectorAll('#cqs .chips .chip').forEach((b,i)=>{if(b.tagName=='BUTTON')b.classList.toggle('on',CQ.date==back(i))});const d=$('#cq_dt');if(d)d.value=CQ.date}
// com dois dos três (distância, tempo, pace) calcula o terceiro; o que foi calculado fica marcado (CQ.au) e é o que muda a seguir
function cqIn(f){const num=v=>+String(v).replace(',','.')||0;
CQ.dist=uOut('d',num(cqVal('d')))||0;CQ.time=+parseT(cqVal('t'))||0;CQ.kc=Math.round(num(cqVal('k')))||0;
const pe=$('#cq_p');if(pe){const p0=+parseT(pe.value)||0,p=mi()?p0/KMI:p0;CQ.au=CQ.au==f?null:CQ.au;
const fill=(id,v)=>{const e=$('#cq_'+id);if(e){e.value=v;CQ.au=id}};
const pm=pe.value&&CQ.au!='p'&&p>0,fT=()=>{CQ.time=Math.round(CQ.dist*p);fill('t',hmsC(CQ.time))},fD=()=>{CQ.dist=Math.round(CQ.time/p*100)/100;fill('d',numI(uIn('d',CQ.dist)))},fP=()=>fill('p',mmss(Math.round(CQ.time/(mi()?CQ.dist/KMI:CQ.dist))));
if(f=='p'&&p>0){if(CQ.dist>0&&CQ.au!='d')fT();else if(CQ.time>0)fD()}
else if(f=='d'&&pm&&CQ.dist>0&&(CQ.au=='t'||!CQ.time))fT();
else if(f=='t'&&pm&&CQ.time>0&&(CQ.au=='d'||!CQ.dist))fD();
else if((f=='d'||f=='t')&&CQ.dist>0&&CQ.time>0)fP();
CQ.dist=uOut('d',num(cqVal('d')))||0;CQ.time=+parseT(cqVal('t'))||0}
document.querySelectorAll('#cqs input').forEach(e=>e.classList.toggle('cqau',e.id=='cq_'+CQ.au));cqUpd()}
const hmsC=s=>s>=3600?Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):mmss(s);
function cqUpd(){const e=cqEx(),ok=CQ.time>0||e.sets[0].dist>0,b=$('#cq_ok');if(b)b.disabled=!ok;
const a=$('#cq_a'),pk=cqPace(CQ.n);if(a&&pk)a.textContent=cxAuto(pk,e)||'–';
const k=$('#cq_k');if(k){const c=ok?finCardio(e):null;k.placeholder=c&&c.est?'≈ '+c.kc:''}}
function cqSave(){if(!CQ)return;const e=cqEx();if(!(e.sets[0].time>0||e.sets[0].dist>0))return;
const w={id:Date.now(),date:CQ.date,name:xn(CQ.n),dur:Math.max(1,Math.round(e.sets[0].time/60)),ex:[e]};
// no sítio certo do histórico (os treinos estão por ordem de dia)
let i=S.workouts.length;while(i>0&&S.workouts[i-1].date>w.date)i--;S.workouts.splice(i,0,w);
delete CQD[CQ.n];cqClose(0);save();R();if(typeof finShow=='function')finShow(w)}
// com o teclado aberto no iPhone, a folha fica na parte visível do ecrã (por cima do teclado)
const cqFit=()=>{const q=$('#cqs'),vv=window.visualViewport;if(!q||!vv)return;if(CQ){q.style.top=vv.offsetTop+'px';q.style.height=vv.height+'px';q.style.bottom='auto'}else q.style.top=q.style.height=q.style.bottom=''};
if(window.visualViewport){visualViewport.addEventListener('resize',cqFit);visualViewport.addEventListener('scroll',cqFit)}
function cqClose(keep){if(keep!==0&&CQ){const v={d:cqVal('d'),t:cqVal('t'),p:cqVal('p'),k:cqVal('k')};cqXK(CQ.n).forEach(k=>{const z=cqVal('x'+k);if(z)v['x'+k]=z});if(Object.values(v).some(Boolean))CQD[CQ.n]={v,date:CQ.date};else delete CQD[CQ.n]}try{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()}catch(e){}const q=$('#cqs');if(q){q.classList.remove('on');q.style.display='none'}CQ=null;cqFit()}
Object.assign(A,{cardio(n){const dr=CQD[n];CQ={n,dist:0,time:0,kc:0,date:dr&&dr.date<=day()?dr.date:day(),au:null};cqShow();if(dr){Object.keys(dr.v).forEach(k=>{const e=$('#cq_'+k);if(e&&dr.v[k])e.value=dr.v[k]});cqDate();cqIn('k')}setTimeout(()=>{const f=$('#cq_d')||$('#cq_t');if(f)f.focus()},260)}});
Object.assign(D,{cq_sub:['Regista o que já fizeste','Log what you did'],cq_save:['Guardar','Save'],cq_yd:['Ontem','Yesterday'],
cq_hp:['Preenche dois (distância, tempo ou pace) e a app calcula o outro.','Fill in two (distance, time or pace) and the app works out the other.']});
