// ===== Resumo ao terminar o treino + cardio rápido (05-12-2026, reporte #36 do Telmo, versão de teste) =====
// Depois de «Terminar treino» aparece um resumo: duração, séries, volume, os recordes batidos neste treino
// (os mesmos da lista de Recordes, calculados na hora com prSaved: nada fica guardado) e, se houver cardio,
// um cartão com distância, tempo, pace, calorias e umas comparações divertidas.
// «Cardio rápido» na aba Treino começa logo um treino só com esse exercício.
// Ligado à Atividade (Perfil → Atividade → Cardio, tipos CARDIO de 23-body.js) e aos hábitos automáticos (AKC / akDone em 24-more.js):
// o mesmo tipo de cardio conta nos três sítios. Exercício do treino → tipo: FINQ (nome exato) ou as expressões AKC.
const FINQ=[['Corrida','run'],['Passadeira','tread'],['Passadeira inclinada','tread'],['Caminhada','walk'],['Bicicleta estática','spin'],['Ciclismo','bike'],['Remo ergómetro','row'],['Elíptica','ell'],['Escadas (stairmaster)','stair']];
function finCarKey(n){const q=FINQ.find(z=>z[0]==n);if(q)return q[1];const s=norm(n+' '+(EN[n]||''));for(const k of['tread','spin','run','walk','bike','row','ell','stair','swim'])if(AKC[k]&&AKC[k].test(s))return k;return null}
const finEm=k=>(CARDIO[k]||[0,'🏃'])[1];
// sessões desta semana deste tipo de cardio (as mesmas que marcam o hábito «Corrida 2× por semana»)
const finWeek=k=>wdays(day()).filter(d=>d<=day()&&akDone('car:'+k,d)).length;
// valor de uma série para mostrar no resumo
function finSetTxt(t,z){const kg=+z.kg||0,r=+z.reps||0,tm=+z.time||0,ds=+z.dist||0;
if(t=='wr'||t=='wb')return(kg?fu('w',kg)+' × ':'')+r;if(t=='br'||t=='ab')return r+' reps';if(t=='d')return hms(tm);if(t=='dd')return fu('d',ds)+(tm?' · '+hms(tm):'');
if(t=='dw')return fu('w',kg)+' · '+hms(tm);if(t=='wd')return fu('w',kg)+' · '+fu('d',ds);return ''}
// recordes de um treino guardado: [{n, txt, k:[tipos]}]
function finPRs(w){const o=[];w.ex.forEach(e=>{const t=e.t||exInfo(e.name).t,k=prSaved(w,e,t);e.sets.forEach((z,j)=>{if(k[j]&&k[j].length)o.push({n:e.name,txt:finSetTxt(t,z),k:k[j]})})});return o}
// cardio: distância (km), tempo (s), kcal (escrito ou estimado) e o tipo (corrida, caminhada, bicicleta…)
function finCardio(e){const t=e.t||exInfo(e.name).t;if(!(t=='d'||t=='dd'||(typeof cxKeys=='function'&&cxKeys(e.name,t))))return null;
const {d,s}=cxTot(e);if(!(d>0||s>0))return null;const nm=norm(e.name+' '+(EN[e.name]||'')),c=e.cx||{};
const ck=finCarKey(e.name),k=ck=='run'||ck=='tread'?'run':ck=='walk'?'walk':ck=='bike'||ck=='spin'?'bike':ck=='row'?'row':/corrida|run|sprint|trail/.test(nm)?'run':/caminhada|walk|hiking/.test(nm)?'walk':'oth';
const kg=+S.set.w||70,h=s/3600;let kc=+c.kcal||0,est=0;
// sem kcal escritas: a mesma conta da Atividade (carKcal, ACSM/MET, gasto acima do repouso) + o repouso (1 MET)
// 10-12-2026 (Telmo: «a passadeira deu muito mais calorias que a app»): a inclinação e os watts escritos entram na conta
// (antes ficavam de fora: 30 min a 12% contavam como plano). Passadeira inclinada só com tempo: assume-se 5 km/h a andar.
const inc=+c.inc||0,km=d>0?d:inc>0&&(ck=='tread'||ck=='walk')?5*h:0;
if(!kc){est=1;kc=ck&&s>0?carKcal({t:ck,min:s/60,km,inc,w:+c.w||0,int:'m'},kg)+kg*h:k=='run'&&d?kg*d*1.0:k=='walk'&&d?kg*d*.6:kg*h*6}
return{e,t,k,ck,d,s,kc:Math.round(kc),est,hr:+c.hr||0,sets:e.sets.filter(z=>z.ty!='w')}}
function finCardioCard(c){const fact=[];const km=c.d;
if(km>0&&(c.k=='run'||c.k=='walk'))fact.push(['🏟️',numL(Math.round(km*1000/400*10)/10),lx(['voltas a uma pista de atletismo','laps of a running track'])]);
if(km>0&&(c.k=='run'||c.k=='walk'))fact.push(['👣','≈ '+numL(Math.round(km*(c.k=='run'?1250:1350)/50)*50),lx(['passos','steps'])]);
if(km>0&&c.k=='bike')fact.push(['🗼',numL(Math.round(km*1000/330*10)/10),lx(['vezes a altura da Torre Eiffel','times the Eiffel Tower height'])]);
if(c.kc>0)fact.push(['🍕',numL(Math.round(c.kc/285*10)/10),lx(['fatias de pizza queimadas','slices of pizza burned'])]);
if(c.kc>0)fact.push(['🍌',numL(Math.round(c.kc/105*10)/10),lx(['bananas de energia','bananas of energy'])]);
const pace=c.d>0&&c.s>0?cxAuto(c.k=='bike'?'spd':c.k=='row'?'p500':'pace',c.e):'';
// ritmo de cada série/volta (quando há mais do que uma com distância e tempo)
const sp=c.sets.filter(z=>+z.dist>0&&+z.time>0).map(z=>z.time/z.dist);let bars='';
if(sp.length>1){const mx=Math.max(...sp),mn=Math.min(...sp);bars=`<div class="fsp">${sp.map((p,i)=>`<div><span>${i+1}</span><i style="width:${Math.round(30+70*(mx==mn?1:(mx-p)/(mx-mn)))}%" class="${p==mn?'best':''}"></i><b>${mmss(Math.round(mi()?p*KMI:p))}</b></div>`).join('')}</div>`}
return `<div class="fcd"><div class="fct">${finEm(c.ck)} ${esc(xn(c.e.name))}</div>
<div class="fcb">${c.d>0?`<div><b>${numL(uIn('d',c.d))}</b><span>${U.d()}</span></div>`:''}${c.s>0?`<div><b>${hms(Math.round(c.s))}</b><span>${lx(['tempo','time'])}</span></div>`:''}${pace?`<div><b>${pace.split(' /')[0].replace(/ .*/,'')}</b><span>${pace.includes('/h')?U.d()+'/h':'/'+pace.split(' /')[1]}</span></div>`:''}<div><b>${c.kc}</b><span>kcal${c.est?' ≈':''}</span></div>${c.hr?`<div><b>${c.hr}</b><span>♥ bpm</span></div>`:''}</div>
${bars}${fact.length?`<div class="fcf">${fact.map(f=>`<div><i>${f[0]}</i><b>${f[1]}</b> ${f[2]}</div>`).join('')}</div>`:''}</div>`}
// 07-12-2026: na 1.ª vez de um exercício não há com que comparar (sem recordes), mas o ecrã 🏆 Recordes já o mostra.
// Em vez de «Sem recordes» diz que são as marcas de partida, com os exercícios novos.
function finFirst(w){const bf=o=>o!==w&&(o.date<w.date||(o.date==w.date&&o.id<w.id));return w.ex.filter(e=>e.sets.length&&!S.workouts.some(o=>bf(o)&&o.ex.some(z=>z.name===e.name)))}
function finShow(w){if(!w)return;const prs=finPRs(w),fst=finFirst(w),cs=w.ex.map(finCardio).filter(Boolean),ns=w.ex.reduce((a,e)=>a+e.sets.length,0),vl=vol(w),n=S.workouts.length;
let q=$('#fsm');if(!q){q=document.createElement('div');q.id='fsm';q.className='fq';q.onclick=e=>{if(e.target===q)finClose()};document.body.appendChild(q)}
const conf=prs.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches?`<div class="cft" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="left:${(i*37)%100}%;background:${['#ff3d8b','#22c7e0','#ffc531','#6fd69a','#b878d0','var(--area)'][i%6]};animation-delay:${(i%7)*.07}s;animation-duration:${1.1+(i%5)*.18}s"></i>`).join('')}</div>`:'';
q.innerHTML=`<div class="sheet fsh" role="dialog" aria-modal="true">${conf}<div class="fhd"><div class="fbig">${prs.length?'🏆':'🎉'}</div><div style="font-size:22px;font-weight:800">${x('fs_t')}</div><div class="mut">${esc(w.name)} · ${x('fs_n').replace('{n}',n)}</div></div>
<div class="evg" style="margin:14px 0"><div><span class="mut">${x('du')}</span><b>${fdur(w.dur)}</b></div><div><span class="mut">${x('ss')}</span><b>${ns}</b></div>${wVolBox(w)}</div>
<div class="sh" style="margin-top:4px"><span>🏆 ${x('fs_pr')}${prs.length?` <span class="badge">${prs.length}</span>`:''}</span></div>
${prs.length?`<div class="fpr">${prs.map(p=>`<div class="fpi"><div class="grow"><b>${esc(xn(p.n))}</b><div class="mut">${p.txt}</div></div>${prTag(p.k,1)}</div>`).join('')}</div>`:fst.length?`<div class="mut" style="margin:2px 0 6px">🆕 ${x('fs_1st')}</div><div class="fpr">${fst.map(e=>`<div class="fpi"><div class="grow"><b>${esc(xn(e.name))}</b></div></div>`).join('')}</div>`:`<div class="mut" style="margin:2px 0 6px">${x('fs_nopr')}</div>`}
${cs.map(finCardioCard).join('')}${finHab(w)}
<div style="display:flex;gap:8px;margin-top:14px"><button class="btn alt" style="flex:1" onclick="finClose();A.wd(${w.id})">📋 ${x('fs_see')}</button><button class="btn ar" style="flex:1" onclick="finClose()">${x('fs_ok')}</button></div></div>`;
q.style.display='flex';q.offsetHeight;q.classList.add('on')}
function finClose(){const q=$('#fsm');if(q){q.classList.remove('on');q.style.display='none';q.innerHTML=''}}
// hábitos que este treino marcou (Treinar, Corrida 2× por semana…)
function finHab(w){const hs=S.habits.filter(h=>(h.auto||h.ak=='wk'||(h.ak&&h.ak.startsWith('car:')))&&hdone(h,w.date));if(!hs.length)return'';
return `<div class="sh" style="margin-top:14px"><span>✅ ${x('fs_hab')}</span></div><div class="fpr">${hs.map(h=>`<div class="fpi"><span style="font-size:22px">${esc(h.emoji)}</span><b class="grow">${esc(h.name)}</b><span class="mut">${h.f=='w'?wk(h,w.date)+'/'+h.t+' '+x('xw'):'✓'}</span></div>`).join('')}</div>`}
// linha curta para o histórico: 🏃 5 km · 24:40 · 4:56 /km
function finCardLine(w){const cs=w.ex.map(finCardio).filter(Boolean);if(!cs.length)return'';return `<div class="mut clamp1" style="font-size:13px">${cs.map(c=>{const p=c.d>0&&c.s>0?cxAuto(c.k=='bike'?'spd':c.k=='row'?'p500':'pace',c.e):'';return finEm(c.ck)+' '+[c.d>0?fu('d',c.d):'',c.s>0?hms(Math.round(c.s)):'',p].filter(Boolean).join(' · ')}).join(' · ')}</div>`}
// «Cardio rápido» (debaixo das rotinas): primeiro os tipos da Atividade, com as sessões desta semana (1/2)
function finQuick(){const ac=(S.set.cardio||[]).filter(c=>+c.n>0),cn=carCnt(),goal=k=>cn[k]||0;
const l=FINQ.filter(q=>exInfo(q[0]).t).sort((a,b)=>(goal(b[1])?1:0)-(goal(a[1])?1:0));
return `<div class="sh" style="margin-top:18px"><span>⚡ ${x('fs_q')}</span></div><div class="chips">${l.map(q=>{const g=goal(q[1]),n=g?finWeek(q[1]):0;return `<button class="chip${g&&n>=g?' on':''}" onclick="A.cardio('${q[0]}')">${finEm(q[1])} ${esc(xn(q[0]))}${g?` <small>${n}/${g}</small>`:''}</button>`}).join('')}</div>
<div class="mut" style="font-size:12px;margin:6px 2px 0">${ac.length?x('fs_qh'):x('fs_qh0')}</div>`}
// A.cardio (registo rápido) está em 42-quick-cardio.js
Object.assign(D,{fs_t:['Treino concluído!','Workout complete!'],fs_n:['treino n.º {n}','workout #{n}'],fs_pr:['Recordes neste treino','Records this workout'],fs_1st:['Primeira vez nestes exercícios: as marcas de hoje ficam como ponto de partida nos Recordes.','First time on these exercises: today’s numbers are your starting point in Records.'],fs_nopr:['Sem recordes desta vez. Continua, eles chegam! 💪','No records this time. Keep going, they will come! 💪'],
fs_see:['Ver treino','View workout'],fs_ok:['Fechar','Close'],fs_q:['Cardio rápido','Quick cardio'],fs_beta:['teste','test'],fs_hab:['Hábitos feitos','Habits done'],fs_qh:['Os números são as sessões desta semana da tua Atividade. Contam também nos hábitos.','Numbers are this week\'s sessions from your Activity. They also count for habits.'],fs_qh0:['Junta o teu cardio em Perfil → Atividade para ver aqui as sessões da semana.','Add your cardio in Profile → Activity to see weekly sessions here.']});
// quadrado «Volume» de um treino guardado: num treino sem pesos mas com distância mostra a distância (em vez de «0 kg»)
function wVolBox(w){const v=vol(w);if(v>0||!w.ex.some(e=>{const t=e.t||exInfo(e.name).t;return t=='dd'||t=='wd'}))return `<div><span class="mut">${x('vo')}</span><b>${fvol(v)}</b></div>`;
return `<div><span class="mut">${x('dist_l')}</span><b>${fu('d',Math.round(w.ex.reduce((a,e)=>a+e.sets.reduce((b,z)=>b+(z.ty!='w'?+z.dist||0:0),0),0)*100)/100)}</b></div>`}
