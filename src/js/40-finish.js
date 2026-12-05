// ===== Resumo ao terminar o treino + cardio rápido (05-12-2026, reporte #36 do Telmo, versão de teste) =====
// Depois de «Terminar treino» aparece um resumo: duração, séries, volume, os recordes batidos neste treino
// (os mesmos da lista de Recordes, calculados na hora com prSaved: nada fica guardado) e, se houver cardio,
// um cartão com distância, tempo, pace, calorias e umas comparações divertidas.
// «Cardio rápido» na aba Treino começa logo um treino só com esse exercício.
const FINQ=[['Corrida','🏃'],['Passadeira','🏃‍♂️'],['Caminhada','🚶'],['Bicicleta estática','🚴'],['Ciclismo','🚵'],['Remo ergómetro','🚣'],['Elíptica','⛷️'],['Escadas (stairmaster)','🪜']];
// valor de uma série para mostrar no resumo
function finSetTxt(t,z){const kg=+z.kg||0,r=+z.reps||0,tm=+z.time||0,ds=+z.dist||0;
if(t=='wr'||t=='wb')return(kg?fu('w',kg)+' × ':'')+r;if(t=='br'||t=='ab')return r+' reps';if(t=='d')return hms(tm);if(t=='dd')return fu('d',ds)+(tm?' · '+hms(tm):'');
if(t=='dw')return fu('w',kg)+' · '+hms(tm);if(t=='wd')return fu('w',kg)+' · '+fu('d',ds);return ''}
// recordes de um treino guardado: [{n, txt, k:[tipos]}]
function finPRs(w){const o=[];w.ex.forEach(e=>{const t=e.t||exInfo(e.name).t,k=prSaved(w,e,t);e.sets.forEach((z,j)=>{if(k[j]&&k[j].length)o.push({n:e.name,txt:finSetTxt(t,z),k:k[j]})})});return o}
// cardio: distância (km), tempo (s), kcal (escrito ou estimado) e o tipo (corrida, caminhada, bicicleta…)
function finCardio(e){const t=e.t||exInfo(e.name).t;if(!(t=='d'||t=='dd'||(typeof cxKeys=='function'&&cxKeys(e.name,t))))return null;
const {d,s}=cxTot(e);if(!(d>0||s>0))return null;const nm=norm(e.name+' '+(EN[e.name]||'')),c=e.cx||{};
const k=/corrida|passadeira|run|treadmill|sprint|trail/.test(nm)?'run':/caminhada|walk|hiking|rucking/.test(nm)?'walk':/bicicleta|ciclismo|spinning|bike|cycl/.test(nm)?'bike':/remo|row/.test(nm)?'row':'oth';
const kg=+S.set.w||70,h=s/3600;let kc=+c.kcal||0,est=0;
if(!kc){est=1;kc=k=='run'&&d?kg*d*1.0:k=='walk'&&d?kg*d*.6:kg*h*(k=='bike'?7:k=='row'?7:6)}
return{e,t,k,d,s,kc:Math.round(kc),est,hr:+c.hr||0,sets:e.sets.filter(z=>z.ty!='w')}}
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
return `<div class="fcd"><div class="fct">${(FINQ.find(q=>q[0]==c.e.name)||[0,c.k=='bike'?'🚴':c.k=='row'?'🚣':c.k=='walk'?'🚶':'🏃'])[1]} ${esc(c.e.name)}</div>
<div class="fcb">${c.d>0?`<div><b>${numL(uIn('d',c.d))}</b><span>${U.d()}</span></div>`:''}${c.s>0?`<div><b>${hms(Math.round(c.s))}</b><span>${lx(['tempo','time'])}</span></div>`:''}${pace?`<div><b>${pace.split(' /')[0].replace(/ .*/,'')}</b><span>${pace.includes('/h')?U.d()+'/h':'/'+pace.split(' /')[1]}</span></div>`:''}<div><b>${c.kc}</b><span>kcal${c.est?' ≈':''}</span></div>${c.hr?`<div><b>${c.hr}</b><span>♥ bpm</span></div>`:''}</div>
${bars}${fact.length?`<div class="fcf">${fact.map(f=>`<div><i>${f[0]}</i><b>${f[1]}</b> ${f[2]}</div>`).join('')}</div>`:''}</div>`}
function finShow(w){if(!w)return;const prs=finPRs(w),cs=BETA?w.ex.map(finCardio).filter(Boolean):[],ns=w.ex.reduce((a,e)=>a+e.sets.length,0),vl=vol(w),n=S.workouts.length;
let q=$('#fsm');if(!q){q=document.createElement('div');q.id='fsm';q.className='fq';q.onclick=e=>{if(e.target===q)finClose()};document.body.appendChild(q)}
const conf=prs.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches?`<div class="cft" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="left:${(i*37)%100}%;background:${['#ff3d8b','#22c7e0','#ffc531','#6fd69a','#b878d0','var(--area)'][i%6]};animation-delay:${(i%7)*.07}s;animation-duration:${1.1+(i%5)*.18}s"></i>`).join('')}</div>`:'';
q.innerHTML=`<div class="sheet fsh" role="dialog" aria-modal="true">${conf}<div class="fhd"><div class="fbig">${prs.length?'🏆':'🎉'}</div><div style="font-size:22px;font-weight:800">${x('fs_t')}</div><div class="mut">${esc(w.name)} · ${x('fs_n').replace('{n}',n)}</div></div>
<div class="evg" style="margin:14px 0"><div><span class="mut">${x('du')}</span><b>${fdur(w.dur)}</b></div><div><span class="mut">${x('ss')}</span><b>${ns}</b></div><div><span class="mut">${x('vo')}</span><b>${fvol(vl)}</b></div></div>
<div class="sh" style="margin-top:4px"><span>🏆 ${x('fs_pr')}${prs.length?` <span class="badge">${prs.length}</span>`:''}</span></div>
${prs.length?`<div class="fpr">${prs.map(p=>`<div class="fpi"><div class="grow"><b>${esc(p.n)}</b><div class="mut">${p.txt}</div></div>${prTag(p.k,1)}</div>`).join('')}</div>`:`<div class="mut" style="margin:2px 0 6px">${x('fs_nopr')}</div>`}
${cs.map(finCardioCard).join('')}
<div style="display:flex;gap:8px;margin-top:14px"><button class="btn alt" style="flex:1" onclick="finClose();A.wd(${w.id})">📋 ${x('fs_see')}</button><button class="btn ar" style="flex:1" onclick="finClose()">${x('fs_ok')}</button></div></div>`;
q.style.display='flex';q.offsetHeight;q.classList.add('on')}
function finClose(){const q=$('#fsm');if(q){q.classList.remove('on');q.style.display='none';q.innerHTML=''}}
function finQuick(){if(!BETA)return'';return `<div class="sh" style="margin-top:18px"><span>⚡ ${x('fs_q')} <span class="badge">🧪 ${x('fs_beta')}</span></span></div><div class="chips">${FINQ.filter(q=>exInfo(q[0]).t).map(q=>`<button class="chip" onclick="A.cardio('${q[0]}')">${q[1]} ${esc(q[0])}</button>`).join('')}</div>`}
Object.assign(A,{cardio(n){if(W){tab='treino';return R()}SM=null;WMIN=0;W={name:n,t:Date.now(),ex:[newEx(n,1)]};tab='treino';save();R()}});
Object.assign(D,{fs_t:['Treino concluído!','Workout complete!'],fs_n:['treino n.º {n}','workout #{n}'],fs_pr:['Recordes neste treino','Records this workout'],fs_nopr:['Sem recordes desta vez. Continua, eles chegam! 💪','No records this time. Keep going, they will come! 💪'],
fs_see:['Ver treino','View workout'],fs_ok:['Fechar','Close'],fs_q:['Cardio rápido','Quick cardio'],fs_beta:['teste','test']});
