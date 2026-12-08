let PT='res'; // separador do Perfil: res (calendário), evo (resumo), tr (treino), hab (hábitos), corpo. 08-12-2026: abre no Calendário de calorias (50-kcal-cal.js)
// Perfil arrumado (07-12-2026, Telmo: «o Profile, a maneira como está organizado»): um só período (7/30/90 dias, EP) em Resumo,
// Treino e Hábitos; sem a fila de números repetida no topo; separadores Resumo · Treino · Hábitos · Corpo · Calendário.
const epSel=()=>`<div class="seg" style="margin:4px 0 10px">${[7,30,90].map(k=>`<button class="${EP==k?'on':''}" onclick="EP=${k};R()">${k} ${x('ev_d')}</button>`).join('')}</div>`;
const epDays=()=>Array.from({length:EP},(_,i)=>back(EP-1-i));
// barras por dia até 30 dias; com 90, médias por semana (13 barras)
const epBars=(days,f,lab)=>EP<=30?days.map((d,i)=>({v:f([d]),l:EP==7?DN()[dow(d)][0]:(i%5==4?+d.slice(8):'')})):Array.from({length:Math.ceil(days.length/7)},(_,j)=>{const w=days.slice(j*7,j*7+7);return{v:f(w),l:j%3==0?fd(w[0]):''}});
function perfil(){const td=day(),days=epDays(),s0=sinceD(),el=days.filter(d=>d>=s0),n=el.length,H=S.habits.length||1,nm=S.set.name,
wl=Object.keys(S.wlog).sort(),lw=wl.length?S.wlog[wl[wl.length-1]]:null;
const rows=S.habits.map(h=>{const [done,ex]=habExp(h,el);return{h,done,ex,p:ex?Math.min(100,Math.round(done/ex*100)):0}});
const seg=epSel();
let body='';
if(PT=='evo')body=evoView();
else if(PT=='res'){const md=mdaysO(CM);
body=`<div class="seg" style="margin:4px 0 10px">${[['kc','🍽️ '+x('kc_t')],['oth','📅 '+x('kc_oth')]].map(([k,l])=>`<button class="${CK==k?'on':''}" onclick="CK='${k}';R()">${l}</button>`).join('')}</div><div class="card"><div style="display:flex;align-items:center;gap:6px;margin-bottom:8px"><h2 style="flex:1;margin:0">${x('ca')} · ${new Date(md[0]+'T12:00').toLocaleDateString(LC(),{month:'long',year:'numeric'})}</h2><button class="ibtn s" onclick="A.cm(-1)">‹</button><button class="ibtn s" onclick="A.cm(1)" ${CM<0?'':'disabled style="opacity:.35"'}>›</button></div>
${CK=='kc'?kcCal(md,td):calView(md,td)}</div>${CK=='kc'?'':dayDet(CD)}`}
else if(PT=='tr'){body=epSel();const wks=[7,6,5,4,3,2,1,0].map(i=>{const ws=wdays(back(7*i)),l=S.workouts.filter(w=>ws.includes(w.date));return{l:fd(ws[0]),v:M=='n'?l.length:M=='du'?l.reduce((a,w)=>a+w.dur,0):l.reduce((a,w)=>a+vol(w),0)}}),mxw=Math.max(1,...wks.map(w=>w.v)),ms={};
S.workouts.filter(w=>el.includes(w.date)).forEach(w=>w.ex.forEach(e=>{const g=exInfo(e.name).g;ms[g]=(ms[g]||0)+e.sets.length}));const mxm=Math.max(1,...Object.values(ms)),pw=S.workouts.filter(w=>el.includes(w.date));
body+=`<div class="kpi"><div><b>${pw.length}</b><span class="mut">${x('wo')}</span></div><div><b>${pw.reduce((a,w)=>a+w.dur,0)}</b><span class="mut">min</span></div><div><b>${Math.round(uIn('w',pw.reduce((a,w)=>a+vol(w),0)))}</b><span class="mut">${U.w()}</span></div></div>
<div class="card"><h2>${x('sm')}</h2>${(()=>{const h={};S.workouts.filter(w=>el.includes(w.date)).forEach(w=>w.ex.forEach(e=>{const [p,q]=exRegs(e.name),c=e.sets.filter(z=>z.ty!='w').length;p.forEach(r=>h[r]=(h[r]||0)+c);q.forEach(r=>h[r]=(h[r]||0)+c*.4)}));const m=Math.max(0,...Object.values(h));if(!m)return'';Object.keys(h).forEach(k=>h[k]=h[k]/m);return bodySvg([],[],h)})()}${Object.entries(ms).sort((a,b)=>b[1]-a[1]).map(([g,c])=>`<div style="margin:6px 0"><div style="display:flex"><span class="grow">${gn(g)}</span><span class="mut">${c}</span></div><div class="pb"><i style="width:${c/mxm*100}%;background:var(--area)"></i></div></div>`).join('')||'<div class="mut">–</div>'}</div>
<div class="card"><h2>${x('te')}</h2>${tops()}<button class="btn alt full" onclick="openRC()">🏆 ${x('rc_t')} ›</button></div><div class="card"><h2>${x('wa')}</h2><div class="seg" style="margin-bottom:10px">${[['n',x('wo')],['du','min'],['vo',U.w()]].map(([k,l])=>`<button class="${M==k?'on':''}" style="font-size:13px" onclick="A.met('${k}')">${l}</button>`).join('')}</div><div class="bars">${wks.map(w=>`<div><b style="height:${Math.round(w.v/mxw*80)}px;background:var(--area)"></b>${w.l}</div>`).join('')}</div></div>`}
else if(PT=='hab'){const avg=habPct(el.filter(d=>d<=day())); // mesma conta que o resto da app (antes: média simples de cada hábito, dava outro número)
body=`${seg}<div class="hero" style="display:flex;align-items:center;gap:14px">${ring(avg,74,8,avg+'%','var(--area)')}<div><b style="font-size:18px">${x('hb')}</b><div class="mut">${EP} ${x('ev_d')}</div></div></div>
<div class="card"><h2>${x('bd')}</h2><div class="bars">${epBars(days,w=>w.reduce((a,d)=>a+S.habits.filter(h=>hdone(h,d)).length,0)/w.length/H).map(z=>`<div><b style="height:${Math.round(z.v*80)}px;background:var(--area)"></b>${z.l}</div>`).join('')}</div></div>
<div class="card"><h2>${x('ph')}</h2>${rows.map(r=>`<div style="margin:8px 0"><div style="display:flex"><span class="grow">${esc(r.h.emoji)} ${esc(r.h.name)}</span><span class="mut">${r.done}/${r.ex} · ${r.p}%</span></div><div class="pb"><i style="width:${r.p}%;background:var(--area)"></i></div></div>`).join('')||'<div class="mut">–</div>'}</div>
<div class="card"><h2>${x('md')}</h2><div style="display:flex;justify-content:space-between;font-size:${EP==7?24:EP==30?12:18}px;flex-wrap:wrap">${(EP<=30?days.map(d=>S.mood[d]||0):epBars(days,w=>{const m=w.map(d=>S.mood[d]).filter(Boolean);return m.length?Math.round(m.reduce((a,b)=>a+b,0)/m.length):0}).map(z=>z.v)).map(v=>`<span>${v?mm[v-1]:'·'}</span>`).join('')}</div></div>`}
else body=wcard();
return `<div class="hd"><div class="av" style="background:var(--area)">${nm?esc(nm[0].toUpperCase()):'🙂'}</div><div class="grow"><h1 style="font-size:24px">${nm?esc(nm):x('perfil')}</h1><div class="mut">${x('since')} ${fd(sinceD())}/${S.since.slice(0,4)}</div></div><button class="ibtn" onclick="openST()">⚙️</button></div>
<div class="seg tabs">${[['res',x('pcal')],['evo',x('pres')],['tr',x('treino')],['hab',x('habitos')],['corpo',x('pbody')]].map(([k,l])=>`<button class="${PT==k?'on':''}" onclick="PT='${k}';R()">${l}</button>`).join('')}</div>${body}`}

// «Desde»: o dia do primeiro registo (num telemóvel novo S.since é o dia em que se abriu a app, mas os treinos/comida vindos
// da nuvem podem ser mais antigos). Só para mostrar; S.since não muda.
function sinceD(){let m=S.since||day();const k=d=>{if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<m)m=d};S.workouts.forEach(w=>k(w.date));Object.keys(S.nlog||{}).forEach(d=>{const l=S.nlog[d];if(l&&Object.values(l).some(a=>Array.isArray(a)&&a.length))k(d)});Object.keys(S.wlog||{}).forEach(k);return m}

Object.assign(D,{pcal:['Calendário','Calendar'],ev_wgo:['Registar peso','Log weight']});
