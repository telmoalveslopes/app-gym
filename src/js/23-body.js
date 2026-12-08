// ===== Corpo, atividade (calculadora de TDEE) e evolução =====
// Campos em S.set (só acrescentados por fixData; nada antigo muda de significado):
//  am  'simple' (nível de atividade antigo, S.set.act) | 'det' (cálculo detalhado abaixo)
//  bf  % de gordura (opcional)   bmrf fórmula do metabolismo basal: auto | mif | hb | katch | cun
//  job tipo de trabalho: s sentado, m misto, p físico   stp passos por dia
//  sd  dias de musculação por semana   smin minutos por sessão   sint intensidade da musculação: l | m | h
//  cardio [{t,n,min,km,spd,inc,w,int}] tipo, vezes/semana, minutos, km por sessão, velocidade (km/h), inclinação (%), watts, intensidade (l|m|h)
//  useReal 1 = usar o TDEE real (pelos registos) quando houver dados suficientes
// TDEE = (BMR + passos + dia a dia + musculação + cardio) / 0,9  (os 10 % que faltam são a digestão, TEF)
// Fontes (ver bSrc): Mifflin-St Jeor 1990; Harris-Benedict revista (Roza & Shizgal 1984); Katch-McArdle; Cunningham 1980;
// equações metabólicas do ACSM (caminhar/correr com velocidade e inclinação, bicicleta em watts); Compendium of Physical Activities 2024 (MET);
// efeito térmico dos alimentos ≈ 10 % (Westerterp 2004); 7700 kcal por kg de peso (aproximação clássica).
// CARDIO: [MET leve, moderado, intenso], emoji, nome, campos extra: s = velocidade+inclinação, w = watts
const CARDIO={run:[[8,9.8,11.5],'🏃',['Corrida','Running'],'s'],walk:[[3,4.3,5.3],'🚶',['Caminhada','Walking'],'s'],tread:[[4,7,10],'🏃‍♂️',['Passadeira','Treadmill'],'s'],bike:[[5.5,7.5,10],'🚴',['Bicicleta','Cycling'],'w'],spin:[[6.8,8.5,11],'🚲',['Spinning / bicicleta estática','Spin / stationary bike'],'w'],
swim:[[5.8,7,9.8],'🏊',['Natação','Swimming'],''],ell:[[4.6,5,6.5],'⛷️',['Elíptica','Elliptical'],''],row:[[4.8,7,8.5],'🚣',['Remo','Rowing'],'w'],stair:[[4,7.5,9],'🪜',['Escadas / stepper','Stairs / stepper'],''],hiit:[[6,8,10],'🔥',['HIIT / aulas','HIIT / classes'],''],team:[[5,7,9],'⚽',['Futebol / desporto','Football / sport'],''],padel:[[5,6,7.3],'🎾',['Padel / ténis','Padel / tennis'],''],box:[[5.5,7.8,9.5],'🥊',['Boxe / artes marciais','Boxing / martial arts'],'']};
const JOB={s:[.05,['Sentado','Desk']],m:[.12,['Misto','Mixed']],p:[.25,['Físico','Physical']]};
const SINT={l:[3.5,['Leve','Light']],m:[5,['Moderada','Moderate']],h:[6,['Intensa','Intense']]};
const INT=[['l',['Leve','Easy']],['m',['Moderada','Moderate']],['h',['Intensa','Hard']]],IX={l:0,m:1,h:2};
const lx=a=>L=='en'?a[1]:a[0];
const BMRF={mif:'Mifflin-St Jeor',hb:'Harris-Benedict',katch:'Katch-McArdle',cun:'Cunningham'};
function bmrAll(s){const m=s.sex!='f',w=+s.w||70,h=+s.h||170,a=+s.age||30,bf=+s.bf,lbm=bf>=3&&bf<=60?w*(1-bf/100):null;
return{mif:10*w+6.25*h-5*a+(m?5:-161),hb:m?88.362+13.397*w+4.799*h-5.677*a:447.593+9.247*w+3.098*h-4.330*a,katch:lbm?370+21.6*lbm:null,cun:lbm?500+22*lbm:null}}
// automático: Katch-McArdle quando há % de gordura (mais certo para quem treina), senão Mifflin-St Jeor (o mais exato em estudos com pessoas comuns)
function bmrOf(s){const all=bmrAll(s),f=s.bmrf&&s.bmrf!='auto'&&all[s.bmrf]?s.bmrf:all.katch?'katch':'mif';return{v:all[f],how:f}}
const stride=s=>(+s.h||170)*(s.sex=='f'?.413:.415)/100; // comprimento do passo (m) pela altura
// gasto LÍQUIDO (acima do repouso) de uma sessão de cardio, em kcal
function carKcal(c,w){const mi=Math.max(0,+c.min||0),C=CARDIO[c.t]||CARDIO.hiit,met=C[0][IX[c.int]??1],km=+c.km||0,spd=+c.spd||0,inc=Math.max(0,+c.inc||0)/100,wt=+c.w||0;
if(C[3]=='s'&&(spd>0||km>0)){const S_=spd>0?spd*1000/60:km*1000/Math.max(1,mi),run=c.t=='run'||(c.t!='walk'&&S_>134), // ACSM: >8 km/h corre
vo2=run?.2*S_+.9*S_*inc:.1*S_+1.8*S_*inc,min=spd>0?mi:Math.max(1,mi);return vo2*w*min*5/1000}
if(C[3]=='w'&&wt>0)return (1.8*wt*6.12/w+3.5)*w*mi*5/1000*(c.t=='row'?1.1:1); // ACSM bicicleta: VO2 = 1,8 × trabalho (kgm/min) / kg + 3,5 (líquido)
return(met-1)*w*mi/60}
function tdeeDet(s=S.set){const w=+s.w||70,b=bmrOf(s).v,stp=Math.max(0,Math.min(60000,+s.stp||0)),st=stp*stride(s)/1000*.5*w, // ACSM: caminhar custa ~0,5 kcal/kg/km acima do repouso
jb=b*(JOB[s.job]||JOB.s)[0],str=Math.max(0,Math.min(7,+s.sd||0))*Math.max(0,+s.smin||0)/60*((SINT[s.sint]||SINT.m)[0]-1)*w/7,
car=(Array.isArray(s.cardio)?s.cardio:[]).reduce((a,c)=>a+carWk(c,w),0)/7,sub=b+st+jb+str+car,t=sub/.9;
return{bmr:b,st,jb,str,car,tef:t-sub,t}}
// TDEE real pelos dados: média do que comeu nos dias registados − (tendência do peso × 7700 kcal/kg)
let RTC={};
function realTdee(n=28){const ck=(S._at||0)+'|'+n+'|'+kc0()+'|'+Object.keys(S.wlog).length;if(ck in RTC)return RTC[ck];return RTC[ck]=realTdee0(n)}
function realTdee0(n){const ds=Array.from({length:n},(_,i)=>back(n-1-i)),kc=ds.filter(kcOk).map(d=>tot(d)[0]).filter(v=>v>300),wp=ds.filter(d=>S.wlog[d]!=null).map(d=>[ddays(ds[0],d),+S.wlog[d]]);
if(kc.length<10||wp.length<2||wp[wp.length-1][0]-wp[0][0]<10)return null;const sl=slope(wp),av=kc.reduce((a,b)=>a+b,0)/kc.length;return{t:Math.round((av-sl*7700)/10)*10,av:Math.round(av),sl,n:kc.length,wn:wp.length}}
const ddays=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const slope=p=>{const n=p.length,mx=p.reduce((a,z)=>a+z[0],0)/n,my=p.reduce((a,z)=>a+z[1],0)/n,num=p.reduce((a,z)=>a+(z[0]-mx)*(z[1]-my),0),den=p.reduce((a,z)=>a+(z[0]-mx)**2,0);return den?num/den:0};
const lastW=()=>{const k=Object.keys(S.wlog).sort();return k.length?S.wlog[k[k.length-1]]:null};

// --- Definições: aba Corpo (desenha com S.set = rascunho, ver drawST) ---
function stCorpo(){const s=S.set,lw=lastW(),b=bmrOf(s),all=bmrAll(s);
return `<div class="card"><h2>👤 ${x('pro')}</h2><div class="seg"><button class="${s.sex!='f'?'on':''}" onclick="bset('sex','m',1)">${x('sx_m')}</button><button class="${s.sex=='f'?'on':''}" onclick="bset('sex','f',1)">${x('sx_f')}</button></div>
${[['age',x('age'),'',s.age],['h',x('ht0'),U.h(),uIn('h',s.h)],['w',x('wt0'),U.w(),uIn('w',s.w)],['bf',x('b_bf'),'%',s.bf]].map(([k,l,u,v])=>`<div class="row"><span class="grow">${l}${u?` <span class="mut">(${u})</span>`:''}</span><input type="text" inputmode="decimal" style="width:110px" value="${v??''}" placeholder="${k=='bf'?x('b_opt'):''}" oninput="bnum('${k}',this.value)"></div>`).join('')}
${lw&&Math.abs(lw-(+s.w||0))>=.1?`<button class="btn alt full" onclick="bset('w',${lw},1)">⚖️ ${x('b_usew')} (${fu('w',lw)})</button>`:''}
<div class="mut" style="margin-top:8px">${x('b_bfh')}</div></div>
<div class="card"><h2>🎯 ${x('goalx')}</h2><select onchange="bset('goal',this.value,1)">${[['cut','g1'],['mcut','g2'],['maint','g3'],['lean','g4'],['bulk','g5']].map(([v,l])=>`<option value="${v}" ${s.goal==v?'selected':''}>${x(l)}</option>`).join('')}</select></div>
<div class="card"><h2>🔬 ${x('b_bmr')}</h2><div style="display:flex;align-items:baseline;gap:8px"><b id="bbmr" style="font-size:24px">${Math.round(b.v)} kcal</b><span class="mut" id="bhow">${BMRF[b.how]}</span></div>
<div class="mut" style="margin:10px 0 4px">${x('b_frm')}</div><select onchange="bset('bmrf',this.value,1)"><option value="auto" ${!s.bmrf||s.bmrf=='auto'?'selected':''}>${x('b_auto')}</option>${Object.entries(BMRF).map(([k,l])=>`<option value="${k}" ${s.bmrf==k?'selected':''} ${all[k]==null?'disabled':''}>${l}${all[k]!=null?' · '+Math.round(all[k])+' kcal':' ('+x('b_needbf')+')'}</option>`).join('')}</select>
<div class="mut" style="margin-top:8px">${x('b_frmh')}</div>
<button class="btn ar full" onclick="STT='act';drawST()">🏃 ${x('b_toact')} ›</button></div>`}
// --- Definições: aba Atividade ---
// Cada cardio tem as suas sessões da semana (06-12-2026, pedido do Telmo: «1 corrida de 5 km e uma de 20»): c.ses=[{km}|{min}],
// campo novo e opcional; c.n continua a ser o número de sessões (hábitos, cardio rápido) e c.min a média de minutos.
// Só distância OU tempo por sessão: o pace e o resto ficam para o registo (cardio rápido). Os antigos (sem ses) contam como antes.
const CSPD={run:10,walk:5,tread:9,bike:20,spin:25,swim:2.5,ell:8,row:12}; // km/h típicos, para estimar o tempo de uma sessão por distância
const carSes=c=>Array.isArray(c.ses)&&c.ses.length?c.ses:Array.from({length:Math.max(0,Math.round(+c.n||0))},()=>+c.km>0&&!(+c.min>0)&&CSPD[c.t]?{km:+c.km}:{min:+c.min||30});
const sesMin=(c,s)=>+s.min>0?+s.min:+s.km>0&&CSPD[c.t]?+s.km/CSPD[c.t]*60:0;
const sesKcal=(c,s,w)=>carKcal({t:c.t,int:c.int||'m',min:sesMin(c,s),km:+s.km||0},w);
const carWk=(c,w)=>Array.isArray(c.ses)?c.ses.reduce((a,s)=>a+sesKcal(c,s,w),0):Math.max(0,+c.n||0)*carKcal(c,w);
function carRow(c,i){const C=CARDIO[c.t]||CARDIO.run,ss=carSes(c),hasD=!!CSPD[c.t],tm=ss.some(z=>z.km==null);
return `<div class="pre"><div style="display:flex;gap:8px;align-items:center"><select style="flex:1" onchange="bcar(${i},'t',this.value,1)">${Object.entries(CARDIO).map(([k,v])=>`<option value="${k}" ${c.t==k?'selected':''}>${v[1]} ${lx(v[2])}</option>`).join('')}</select><button class="btn red" onclick="sdraft().cardio.splice(${i},1);bset('am','det',1)">✕</button></div>
${ss.map((z,j)=>{const d=z.km!=null;return `<div class="cses"><span class="mut">${j+1}.</span>${hasD?`<div class="seg"><button class="${d?'on':''}" onclick="bses(${i},${j},'u','km')">${U.d()}</button><button class="${d?'':'on'}" onclick="bses(${i},${j},'u','min')">min</button></div>`:''}<input type="text" inputmode="decimal" value="${d?(z.km!==''?numI(uIn('d',z.km)):''):(z.min??'')}" placeholder="${d?'5':'30'}" oninput="bses(${i},${j},'v',this.value)"><span class="mut">${d?U.d():'min'}</span><button class="ibtn" onclick="bses(${i},${j},'del')" aria-label="${x('dl')}">✕</button></div>`}).join('')}
<button class="btn alt full" style="margin-top:8px" onclick="bses(${i},-1,'add')">＋ ${x('b_sesadd')}</button>
${tm?`<div class="seg" style="margin-top:8px">${INT.map(([k,l])=>`<button class="${(c.int||'m')==k?'on':''}" onclick="bcar(${i},'int','${k}',1)">${lx(l)}</button>`).join('')}</div>`:''}
<div class="mut cest" style="margin-top:6px;font-size:12px">${carEst(c)}</div></div>`}
const carEst=c=>`${carSes(c).length}× ${x('b_wk')} · ≈ ${Math.round(carWk(c,+S.set.w||70))} kcal ${x('b_pwk')}`;
function bses(i,j,op,v){const s=sdraft(),c=s.cardio[i];if(!c)return;if(!Array.isArray(c.ses))c.ses=carSes(c).map(z=>({...z}));const ss=c.ses;
if(op=='add'){const l=ss[ss.length-1];ss.push(l?{...l}:CSPD[c.t]?{km:5}:{min:30})}
else if(op=='del')ss.splice(j,1);
else if(op=='u'){const z=ss[j];if(!z||(v=='km')==(z.km!=null))return;ss[j]=v=='km'?{km:Math.round(sesMin(c,z)/60*(CSPD[c.t]||10)*10)/10||''}:{min:Math.round(sesMin(c,z))||''}}
else if(op=='v'){const z=ss[j];if(!z)return;const n=String(v).replace(',','.').trim(),num=n===''||isNaN(+n)?'':Math.max(0,+n);if(z.km!=null)z.km=num===''?'':Math.round(+uOut('d',num)*1000)/1000;else z.min=num}
c.n=ss.length;const mins=ss.map(z=>sesMin(c,z)).filter(m=>m>0);c.min=mins.length?Math.round(mins.reduce((a,b)=>a+b,0)/mins.length):(+c.min||0);s.am='det';
if(op=='v'){bLive();const e=document.querySelectorAll('#st .pre .cest')[i];if(e)withSet(s,()=>{e.textContent=carEst(c)})}else drawST()}
function stAct(){const s=S.set,det=s.am=='det',cs=Array.isArray(s.cardio)?s.cardio:[];
const mode=`<div class="seg tabs"><button class="${det?'on':''}" onclick="bset('am','det',1)">${x('b_det')}</button><button class="${det?'':'on'}" onclick="bset('am','simple',1)">${x('b_sim')}</button></div>`;
if(!det)return mode+`<div class="card"><h2>${x('act')}</h2><select onchange="bset('act',+this.value)">${[[1.2,'a1'],[1.375,'a2'],[1.55,'a3'],[1.725,'a4'],[1.9,'a5']].map(([v,l])=>`<option value="${v}" ${+s.act==v?'selected':''}>${x(l)}</option>`).join('')}</select><div class="mut" style="margin-top:8px">${x('b_simh')}</div></div><div class="card" id="bres">${bRes()}</div>`;
return mode+`<div class="card"><h2>💼 ${x('b_job')}</h2><div class="seg">${Object.entries(JOB).map(([k,v])=>`<button class="${(s.job||'s')==k?'on':''}" onclick="bset('job','${k}',1)">${lx(v[1])}</button>`).join('')}</div><div class="mut" style="margin-top:6px">${x('b_jobh')}</div></div>
<div class="card"><h2>👟 ${x('b_stp')}</h2><div class="row"><span class="grow">${x('b_stpd')}</span><input id="bstp" type="number" inputmode="numeric" style="width:110px" value="${s.stp??''}" oninput="bnum('stp',this.value)"></div>
<div class="chips" style="margin-top:6px">${[3000,5000,7500,10000,12500,15000].map(v=>`<button class="chip ${+s.stp==v?'on':''}" onclick="bset('stp',${v},1)">${(v/1000).toLocaleString(LC())}k</button>`).join('')}</div><div class="mut" style="margin-top:6px">${x('b_stph')}</div></div>
<div class="card"><h2>🏋️ ${x('b_str')}</h2><div class="row"><span class="grow">${x('b_days')}</span><div class="stp"><button onclick="bset('sd',Math.max(0,(+sdraft().sd||0)-1),1)">−</button><b>${+s.sd||0}</b><button onclick="bset('sd',Math.min(7,(+sdraft().sd||0)+1),1)">＋</button></div></div>
<div class="mut" style="margin:10px 0 4px">${x('b_min')}</div><div class="chips">${[30,45,60,75,90,120].map(v=>`<button class="chip ${+s.smin==v?'on':''}" onclick="bset('smin',${v},1)">${v} min</button>`).join('')}</div>
<div class="mut" style="margin:10px 0 4px">${x('b_sint')}</div><div class="seg">${Object.entries(SINT).map(([k,v])=>`<button class="${(s.sint||'m')==k?'on':''}" onclick="bset('sint','${k}',1)">${lx(v[1])}</button>`).join('')}</div>
<div class="mut" style="margin-top:6px">${x('b_strh').replace('{n}',bRealSd())}</div></div>
<div class="card"><h2>🏃 ${x('b_car')}</h2>${cs.map(carRow).join('')||`<div class="mut">${x('b_nocar')}</div>`}
<button class="btn alt full" onclick="sdraft().cardio=(sdraft().cardio||[]).concat([{t:'run',n:1,min:30,ses:[{km:5}]}]);bset('am','det',1)">＋ ${x('b_addc')}</button></div>
<div class="card" id="bres">${bRes()}</div>`}
// resultado: decomposição do TDEE, kcal recomendadas, macros e TDEE real pelos dados
function bRes(){const s=S.set,c=calc(),d=s.am=='det'?tdeeDet(s):null,r=realTdee(),nm=i=>L=='en'?NU[i][2]:NU[i][1];
const parts=d?[[x('b_bmr'),d.bmr,'#8b7bff'],[x('b_stp'),d.st,'#2dc58a'],[x('b_job'),d.jb,'#4aa3ff'],[x('b_str'),d.str,'#ff7a3d'],[x('b_car'),d.car,'#f2a93b'],[x('b_tef'),d.tef,'#9aa0a8']]:[];
return `<h2>🔥 ${x('b_res')}</h2><div class="kpi"><div><b>${c.bmr}</b><span class="mut">BMR</span></div><div><b>${c.tdee}</b><span class="mut">TDEE${c.real?' ✓':''}</span></div><div><b style="color:var(--area)">${c.k}</b><span class="mut">kcal ${x('rec')}</span></div></div>
${d&&!c.real?`<div class="stk">${parts.map(([l,v,col])=>`<i style="width:${v/d.t*100}%;background:${col}" title="${l}"></i>`).join('')}</div>${parts.map(([l,v,col])=>`<div class="mprow"><span class="grow"><i class="dot" style="background:${col}"></i>${l}</span><b>${Math.round(v)}</b><span class="mut" style="width:42px;text-align:right">${Math.round(v/d.t*100)}%</span></div>`).join('')}`:''}
<div style="margin-top:10px">${[[1,c.P,4],[2,c.C,4],[3,c.F,9]].map(([i,g,k])=>`<div class="mprow"><span class="grow">${nm(i)}</span><b>${g} g</b><span class="mut" style="width:42px;text-align:right">${Math.round(g*k/(c.k||1)*100)}%</span></div>`).join('')}</div>
${s.mode=='custom'?`<div class="mut" style="margin-top:8px">⚠️ ${x('b_cust')}</div>`:''}${coachG()?`<div class="mut" style="margin-top:8px">🧑‍🏫 ${x('b_ptg')}</div>`:''}
<div class="real">${r?`<b>📊 ${x('b_real')}: ${r.t} kcal</b><div class="mut">${x('b_realh').replace('{a}',r.av).replace('{w}',(r.sl*7>0?'+':'')+numL(uIn('w',r.sl*7))+' '+U.w()).replace('{n}',r.n)}</div><label class="tgl" style="margin-top:8px"><input type="checkbox" ${s.useReal?'checked':''} onchange="bset('useReal',this.checked?1:0,1)"> ${x('b_usereal')}</label>`:`<div class="mut">📊 ${x('b_real0')}</div>`}</div>
<details class="dt" style="margin-top:8px"><summary>📚 ${x('b_src')}</summary><div class="mut" style="font-size:13px;line-height:1.5">${x('b_srct')}</div></details>`}
const bRealSd=()=>{const ws=S.workouts.filter(w=>w.date>=back(27)).length;return Math.round(ws/4*10)/10};
// as edições vão para o rascunho das Definições (sdraft, 24-more.js) e só ficam com «Guardar»
const bLive=()=>withSet(sdraft(),()=>{const e=$('#bres');if(e)e.innerHTML=bRes();const m=$('#bbmr');if(m){const b=bmrOf(S.set),h=$('#bhow');m.textContent=Math.round(b.v)+' kcal';if(h)h.textContent=BMRF[b.how]}})||sdUpd();
const DETK=['job','stp','sd','smin','sint','cardio'];
function bset(k,v,redraw){const s=sdraft();s[k]=v;if(DETK.includes(k))s.am='det';if(redraw)drawST();else bLive()}
function bnum(k,v){const s=sdraft();v=String(v).replace(',','.').trim();if(k=='bf'){s.bf=v===''?'':Math.max(0,Math.min(60,+v||0))}else if(k=='age'||k=='stp'){if(v===''||isNaN(+v))return;s[k]=Math.round(+v)}else{const q=k=='w'?'w':k=='h'?'h':null,m=q?+uOut(q,v):+v;if(!(m>0))return;s[k]=m}if(DETK.includes(k))s.am='det';bLive()}
// pace (min por km ou milha) ⇄ velocidade: escrever um calcula o outro. «5:30», «5.5» ou «5» (minutos) servem.
const paceSec=v=>{v=String(v).trim().replace(',','.');if(!v)return 0;if(v.includes(':')){const a=v.split(':').map(Number);return a[0]*60+(a[1]||0)}const n=+v;return n>0?Math.round(n*60):0};
const spdPace=sp=>sp>0?mmss(Math.round(3600/sp)):'';
function bpace(i,v){const p=paceSec(v);if(!(p>=120&&p<=3600))return;const sp=Math.round(3600/p*100)/100,e=$('#cspd'+i);if(e)e.value=sp;bcar(i,'spd',uOut('d',sp))}
function bcar(i,k,v,redraw){const s=sdraft(),c=s.cardio[i];if(!c)return;if(k=='t'&&Array.isArray(c.ses)&&!CSPD[v])c.ses=c.ses.map(z=>z.km!=null?{min:Math.round(sesMin(c,z))||30}:z);c[k]=k=='t'||k=='int'?v:(String(v).trim()===''?'':Math.max(0,+String(v).replace(',','.')||0));s.am='det';if(redraw)drawST();else{bLive();const e=document.querySelectorAll('#st .pre .cest')[i];if(e)withSet(s,()=>{e.textContent=carEst(c)})}}

// --- Perfil: aba Evolução ---
let EP=30;
function lineSvg(pts,col){if(pts.length<2)return'';const W=320,H=90,xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs)||1,y0=Math.min(...ys),y1=Math.max(...ys),dy=(y1-y0)||1;
const P=pts.map(([a,b])=>[(a-x0)/((x1-x0)||1)*(W-12)+6,H-8-(b-y0)/dy*(H-22)]),ln=P.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" preserveAspectRatio="none" style="display:block;margin-top:8px"><path d="${ln} L${P[P.length-1][0].toFixed(1)} ${H} L${P[0][0].toFixed(1)} ${H} Z" fill="${col}" opacity=".14"/><path d="${ln}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>${P.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" fill="${col}"/>`).join('')}</svg>`}
const dlt=(a,b,u,inv,dec)=>{if(b==null||a==null||!isFinite(a-b))return'';const d=a-b,v=dec?Math.round(d*10)/10:Math.round(d);if(!v)return `<span class="mut evd">= </span>`;const good=inv?d<0:d>0;return `<span class="evd ${good?'up':'dn'}">${d>0?'▲ +':'▼ −'}${numL(Math.abs(v))}${u||''}</span>`};
function evoStats(n,o=0){const ds=Array.from({length:n},(_,i)=>back(o+n-1-i)),G=goal(),T=day(),kc=ds.map(d=>tot(d)),lg=kc.map((t,i)=>[ds[i],t]).filter(z=>z[1][0]>300&&kcOk(z[0])),ws=S.workouts.filter(w=>ds.includes(w.date)),wl=ds.filter(d=>S.wlog[d]!=null),wt=ds.map(d=>wml(d)).filter(v=>v>0);
return{ds,G,kav:lg.length?lg.reduce((a,z)=>a+z[1][0],0)/lg.length:null,pav:lg.length?lg.reduce((a,z)=>a+z[1][1],0)/lg.length:null,logd:lg.length,prt:kc.filter(t=>t[0]>0&&t[0]<=300).length,kok:lg.filter(z=>Math.abs(z[1][0]-G[0])<=G[0]*.1).length,pok:lg.filter(z=>z[1][1]>=G[1]*.9).length,
kc:kc.map(t=>t[0]),wo:ws.length,dur:ws.reduce((a,w)=>a+(+w.dur||0),0),vol:ws.reduce((a,w)=>a+vol(w),0),sets:ws.reduce((a,w)=>a+w.ex.reduce((b,e)=>b+e.sets.length,0),0),hp:habPct(ds.filter(d=>d<=T&&d>=sinceD())),
wpts:wl.map(d=>[ddays(ds[0],d),+S.wlog[d]]),wf:wl.length?+S.wlog[wl[0]]:null,wlast:wl.length?+S.wlog[wl[wl.length-1]]:null,water:wt.length?wt.reduce((a,b)=>a+b,0)/wt.length:null,mood:ds.map(d=>S.mood[d]).filter(Boolean)}}
// recordes (peso máximo de um exercício acima de tudo o que havia antes) dentro do período
function evoPRs(ds){const best={},o=[];S.workouts.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id).forEach(w=>w.ex.forEach(e=>{const t=e.t||exInfo(e.name).t;if(t!='wr')return;const m=Math.max(0,...e.sets.filter(z=>z.ty!='w'&&+z.reps>0).map(z=>+z.kg||0));if(!m)return;
if(best[e.name]!=null&&m>best[e.name]&&ds.includes(w.date))o.push({n:e.name,kg:m,d:w.date,prev:best[e.name]});best[e.name]=Math.max(best[e.name]||0,m)}));return o}
function evoView(){const n=EP,a=evoStats(n),b=evoStats(n,n),pr=evoPRs(a.ds),r=realTdee(Math.max(28,n)),wk=n/7,G=a.G;
const per=epSel();
const wd=a.wf!=null&&a.wlast!=null&&a.wpts.length>1?a.wlast-a.wf:null,wrate=a.wpts.length>1?slope(a.wpts)*7:null;
const bars=n<=30?a.kc.map((v,i)=>({v,l:n==7?DN()[dow(a.ds[i])][0]:(i%5==4?+a.ds[i].slice(8):'')})):Array.from({length:13},(_,j)=>{const z=a.kc.slice(j*7,j*7+7).filter(v=>v>300);return{v:z.length?z.reduce((p,q)=>p+q,0)/z.length:0,l:j%3==0?fd(a.ds[Math.min(j*7,a.ds.length-1)]):''}}),mx=Math.max(G[0]*1.15,...bars.map(z=>z.v),1);
return per+`<div class="kpi"><div><b>${a.wo}</b><span class="mut">${x('wo')}</span>${dlt(a.wo,b.wo)}</div><div><b>${a.kav!=null?Math.round(a.kav):'–'}</b><span class="mut">kcal Ø</span>${a.kav!=null&&b.kav!=null?dlt(a.kav,b.kav,'',G[0]<calc().tdee):''}</div><div><b>${a.hp}%</b><span class="mut">${x('hb')}</span>${dlt(a.hp,b.hp,'%')}</div></div>
<div class="card"><div style="display:flex;align-items:baseline;gap:8px"><h2 style="flex:1;margin:0">⚖️ ${x('wt0')}</h2>${a.wlast!=null?`<b style="font-size:20px">${fu('w',a.wlast)}</b>`:''}</div>
${a.wpts.length>1?lineSvg(a.wpts,'var(--c-pf)')+`<div class="evg"><div><span class="mut">${x('ev_chg')}</span><b>${wd>0?'+':''}${numL(uIn('w',wd))} ${U.w()}</b></div><div><span class="mut">${x('ev_rate')}</span><b>${wrate>0?'+':''}${numL(uIn('w',Math.round(wrate*100)/100))} ${U.w()}</b></div><div><span class="mut">${x('ev_wi')}</span><b>${a.wpts.length}</b></div></div>`:`<div class="mut" style="margin-top:6px">${x('ev_now')}</div><button class="btn alt full" style="margin-top:8px" onclick="PT='corpo';R();scrollTo(0,0)">⚖️ ${x('ev_wgo')} ›</button>`}</div>
<div class="card"><div style="display:flex;align-items:baseline;gap:8px"><h2 style="flex:1;margin:0">🍽️ ${x('ev_nut')}</h2><span class="mut">${a.logd}/${n} ${x('co_logd')}</span></div>${a.prt?`<div class="mut" style="font-size:12px;margin:2px 0 4px">ℹ️ ${(a.prt==1?x('ev_prt1'):x('ev_prt')).replace('{n}',a.prt)}</div>`:''}
<div style="position:relative;margin-top:10px"><div style="position:absolute;left:0;right:0;bottom:${Math.round(G[0]/mx*80)+16}px;border-top:1px dashed var(--mut);opacity:.6"></div><div class="bars">${bars.map(z=>`<div><b style="height:${Math.round(z.v/mx*80)}px;background:${z.v>G[0]*1.1?'#e5534b':z.v>=G[0]*.9?'#2dc58a':'color-mix(in srgb,var(--area) 55%,var(--bd))'};opacity:${z.v?1:.25}"></b>${z.l}</div>`).join('')}</div></div>
<div class="evg"><div><span class="mut">kcal Ø</span><b>${a.kav!=null?Math.round(a.kav):'–'}<small> / ${G[0]}</small></b></div><div><span class="mut">${L=='en'?'Protein':'Proteína'} Ø</span><b>${a.pav!=null?Math.round(a.pav):'–'}<small> / ${G[1]} g</small></b></div><div><span class="mut">${x('ev_ontg')}</span><b>${a.kok}<small> / ${a.logd}</small></b></div></div>
<div class="evg"><div><span class="mut">${x('ev_pok')}</span><b>${a.pok}<small> / ${a.logd}</small></b></div><div><span class="mut">💧 Ø</span><b>${a.water!=null?fu('v',Math.round(a.water)):'–'}</b></div><div><span class="mut">${x('mood')}</span><b>${a.mood.length?mm[Math.round(a.mood.reduce((p,q)=>p+q,0)/a.mood.length)-1]:'–'}</b></div></div></div>
<div class="card"><h2>🏋️ ${x('treino')}</h2><div class="evg"><div><span class="mut">${x('ev_pw')}</span><b>${numL(Math.round(a.wo/wk*10)/10)}</b>${dlt(a.wo/wk,b.wo/wk,'',0,1)}</div><div><span class="mut">${x('ev_vol')}</span><b>${fvol(a.vol)}</b>${dlt(uIn('w',a.vol),uIn('w',b.vol))}</div><div><span class="mut">${x('ev_time')}</span><b>${numL(Math.round(a.dur/60*10)/10)} h</b></div></div>
<div class="evg"><div><span class="mut">${x('ev_sets')}</span><b>${a.sets}</b>${dlt(a.sets,b.sets)}</div><div><span class="mut">🏆 ${x('ev_pr')}</span><b>${pr.length}</b></div><div><span class="mut">${x('ev_avgd')}</span><b>${a.wo?fdur(a.dur/a.wo):'–'}</b></div></div>
${pr.slice(-5).reverse().map(p=>`<div class="mprow"><span class="grow">🏆 ${esc(xn(p.n))}<span class="mut"> · ${fd(p.d)}</span></span><b>${fu('w',p.kg)}</b><span class="evd up">+${numL(uIn('w',p.kg-p.prev))}</span></div>`).join('')}</div>
<div class="card"><h2>🔥 ${x('ev_en')}</h2><div class="evg"><div><span class="mut">${x('ev_est')}</span><b>${calc().tdee}</b></div><div><span class="mut">${x('b_real')}</span><b>${r?r.t:'–'}</b></div><div><span class="mut">${x('ev_goal')}</span><b>${G[0]}</b></div></div><div class="mut" style="margin-top:6px">${r?x('b_realh').replace('{a}',r.av).replace('{w}',(r.sl*7>0?'+':'')+numL(uIn('w',r.sl*7))+' '+U.w()).replace('{n}',r.n):x('b_real0')}</div>
<button class="btn alt full" onclick="openST('act')">🏃 ${x('ev_edit')} ›</button></div>
<div class="mut" style="text-align:center;margin:6px 0 10px">${x('ev_cmp').replace('{n}',n)}</div>`}

Object.assign(D,{st_g:['Geral','General'],st_c:['Corpo','Body'],st_a:['Atividade','Activity'],st_n:['Conta','Account'],st_d:['Dados','Data'],
b_bf:['% de gordura','Body fat %'],b_opt:['opcional','optional'],b_usew:['Usar o último peso registado','Use last logged weight'],b_bfh:['O peso aqui serve para as contas das calorias. Com a % de gordura (balança ou avaliação no ginásio) o cálculo fica mais certo.','The weight here is used for the calorie maths. With body fat % (scale or gym assessment) the result is more accurate.'],
b_bmr:['Metabolismo basal','Basal metabolism'],b_toact:['Atividade e calorias','Activity and calories'],b_det:['Detalhado','Detailed'],b_sim:['Simples','Simple'],b_simh:['O modo Detalhado usa os teus passos, dias de musculação e cardio e é mais preciso.','Detailed mode uses your steps, lifting days and cardio and is more accurate.'],
b_job:['Dia a dia','Daily life'],b_jobh:['Como passas o dia de trabalho ou estudo, sem contar com os passos.','How you spend your work or study day, not counting steps.'],b_stp:['Passos','Steps'],b_stpd:['Passos por dia (média)','Steps per day (average)'],b_stph:['Vê a média no app Saúde do iPhone (Passos → semana).','Check the average in the iPhone Health app (Steps → week).'],
b_str:['Musculação','Strength training'],b_days:['Dias por semana','Days per week'],b_min:['Duração de cada treino','Length of each session'],b_strh:['Nas últimas 4 semanas registaste {n} treinos por semana na app.','In the last 4 weeks you logged {n} workouts per week in the app.'],
b_car:['Cardio','Cardio'],b_ses:['vezes/semana','times/week'],b_sesadd:['Sessão','Session'],b_wk:['por semana','a week'],b_pwk:['por semana','a week'],b_nocar:['Sem cardio.','No cardio.'],b_addc:['Juntar cardio','Add cardio'],b_tef:['Digestão','Digestion'],b_res:['O teu gasto diário','Your daily expenditure'],
b_cust:['Tens metas personalizadas em Nutrição → Metas; estas contas servem só de referência.','You have custom goals in Nutrition → Goals; these numbers are just a reference.'],b_ptg:['As metas do teu PT têm prioridade sobre este cálculo.','Your PT goals take priority over this calculation.'],
b_real:['TDEE real','Real TDEE'],b_realh:['Pelos teus registos: comeste em média {a} kcal em {n} dias e o peso mudou {w} por semana.','From your logs: you ate {a} kcal on average over {n} days and weight changed {w} per week.'],b_real0:['O TDEE real aparece quando tiveres pelo menos 10 dias com comida registada e 2 pesagens com 10 dias de distância (últimas 4 semanas).','Real TDEE appears once you have at least 10 days of food logged and 2 weigh-ins 10 days apart (last 4 weeks).'],
pevo:['Evolução','Progress'],ev_d:['dias','days'],ev_chg:['Variação','Change'],ev_rate:['Por semana','Per week'],ev_wi:['Pesagens','Weigh-ins'],ev_now:['Ainda sem pesagens neste período.','No weigh-ins in this period yet.'],ev_prt1:['1 dia com menos de 300 kcal não conta (registo incompleto).','1 day under 300 kcal is not counted (incomplete log).'],ev_prt:['{n} dias com menos de 300 kcal não contam (registo incompleto).','{n} days under 300 kcal are not counted (incomplete log).'],ev_nut:['Alimentação','Nutrition'],ev_ontg:['Dias na meta','Days on target'],ev_pok:['Dias com proteína','Days with protein'],
ev_pw:['Treinos/semana','Workouts/week'],ev_vol:['Volume','Volume'],ev_time:['Tempo','Time'],ev_sets:['Séries','Sets'],ev_pr:['Recordes de peso','Weight records'],ev_avgd:['Duração Ø','Avg length'],ev_en:['Energia','Energy'],ev_est:['TDEE estimado','Estimated TDEE'],ev_goal:['Meta kcal','kcal goal'],ev_edit:['Ajustar atividade','Adjust activity'],ev_cmp:['▲▼ comparado com os {n} dias anteriores.','▲▼ compared with the previous {n} days.']});
Object.assign(D,{b_frm:['Fórmula','Formula'],b_auto:['Automática (recomendado)','Automatic (recommended)'],b_needbf:['precisa da % de gordura','needs body fat %'],b_frmh:['Automática: Katch-McArdle se puseres a % de gordura (melhor para quem treina), senão Mifflin-St Jeor, a mais certa em estudos com a população em geral.','Automatic: Katch-McArdle if you enter body fat % (better for people who train), otherwise Mifflin-St Jeor, the most accurate in studies of the general population.'],
b_sint:['Intensidade dos treinos','Workout intensity'],b_spd:['Velocidade','Speed'],b_pace:['Pace','Pace'],b_inc:['Inclinação','Incline'],b_watt:['Watts','Watts'],b_pses:['por sessão (acima do repouso)','per session (above rest)'],b_sph:['com velocidade e inclinação usa as equações do ACSM','with speed and incline it uses the ACSM equations'],b_wh:['com watts usa a equação do ACSM','with watts it uses the ACSM equation'],
b_usereal:['Usar o TDEE real nas minhas metas','Use real TDEE for my goals'],b_src:['Como é calculado (estudos)','How it is calculated (studies)'],
b_srct:['• Metabolismo basal: Mifflin-St Jeor (1990), Harris-Benedict revista (Roza e Shizgal, 1984), Katch-McArdle e Cunningham (1980), estas duas a partir da massa magra.<br>• Passos: custo de caminhar ≈ 0,5 kcal por kg por km acima do repouso (ACSM), com o comprimento do passo estimado pela altura.<br>• Corrida, caminhada e passadeira com velocidade e inclinação: equações metabólicas do ACSM. Bicicleta e remo com watts: equação do ACSM para cicloergómetro.<br>• Restantes atividades e musculação: valores MET do Compendium of Physical Activities (2024), contando só o que fica acima do repouso.<br>• Digestão (efeito térmico dos alimentos) ≈ 10 % do total (Westerterp, 2004).<br>• TDEE real: média do que comeste menos a variação do peso × 7700 kcal/kg; é o valor mais fiável quando há registos suficientes, porque já inclui tudo o que as fórmulas estimam.','• Basal metabolism: Mifflin-St Jeor (1990), revised Harris-Benedict (Roza & Shizgal, 1984), Katch-McArdle and Cunningham (1980), the last two from lean mass.<br>• Steps: walking costs ≈ 0.5 kcal per kg per km above rest (ACSM), with stride length estimated from height.<br>• Running, walking and treadmill with speed and incline: ACSM metabolic equations. Cycling and rowing with watts: ACSM cycle ergometer equation.<br>• Other activities and strength training: MET values from the Compendium of Physical Activities (2024), counting only what is above rest.<br>• Digestion (thermic effect of food) ≈ 10% of total (Westerterp, 2004).<br>• Real TDEE: your average intake minus weight change × 7700 kcal/kg; the most reliable value once there is enough data, as it already includes everything the formulas estimate.']});
