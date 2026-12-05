let PT='evo'; // separador do Perfil: res (resumo), tr (treino), hab (hábitos), corpo
function perfil(){const td=day(),days=P=='w'?wdays():mdays(),el=days.filter(d=>d<=td),n=el.length,H=S.habits.length||1,nm=S.set.name,
wl=Object.keys(S.wlog).sort(),lw=wl.length?S.wlog[wl[wl.length-1]]:null;
const rows=S.habits.map(h=>{const [done,ex]=habExp(h,el);return{h,done,ex,p:ex?Math.min(100,Math.round(done/ex*100)):0}});
const seg=`<div class="seg" style="margin:4px 0 10px">${[['w',x('wk')],['m',x('mo')]].map(([k,l])=>`<button class="${P==k?'on':''}" onclick="A.per('${k}')">${l}</button>`).join('')}</div>`;
let body='';
if(PT=='evo')body=evoView();
else if(PT=='res'){const md=mdaysO(CM);
body=`<div class="card"><div style="display:flex;align-items:center;gap:6px;margin-bottom:8px"><h2 style="flex:1;margin:0">${x('ca')} · ${new Date(md[0]+'T12:00').toLocaleDateString(LC(),{month:'long',year:'numeric'})}</h2><button class="ibtn s" onclick="A.cm(-1)">‹</button><button class="ibtn s" onclick="A.cm(1)" ${CM<0?'':'disabled style="opacity:.35"'}>›</button></div>
${calView(md,td)}</div>${dayDet(CD)}`}
else if(PT=='tr'){const wks=[7,6,5,4,3,2,1,0].map(i=>{const ws=wdays(back(7*i)),l=S.workouts.filter(w=>ws.includes(w.date));return{l:fd(ws[0]),v:M=='n'?l.length:M=='du'?l.reduce((a,w)=>a+w.dur,0):l.reduce((a,w)=>a+vol(w),0)}}),mxw=Math.max(1,...wks.map(w=>w.v)),ms={};
S.workouts.filter(w=>el.includes(w.date)).forEach(w=>w.ex.forEach(e=>{const g=exInfo(e.name).g;ms[g]=(ms[g]||0)+e.sets.length}));const mxm=Math.max(1,...Object.values(ms)),pw=S.workouts.filter(w=>el.includes(w.date));
body=`<div class="card"><h2>${x('wa')}</h2><div class="seg" style="margin-bottom:10px">${[['n',x('wo')],['du','min'],['vo',U.w()]].map(([k,l])=>`<button class="${M==k?'on':''}" style="font-size:13px" onclick="A.met('${k}')">${l}</button>`).join('')}</div><div class="bars">${wks.map(w=>`<div><b style="height:${Math.round(w.v/mxw*80)}px;background:var(--area)"></b>${w.l}</div>`).join('')}</div></div>
${seg}<div class="kpi"><div><b>${pw.length}</b><span class="mut">${x('wo')}</span></div><div><b>${pw.reduce((a,w)=>a+w.dur,0)}</b><span class="mut">min</span></div><div><b>${Math.round(uIn('w',pw.reduce((a,w)=>a+vol(w),0)))}</b><span class="mut">${U.w()}</span></div></div>
<div class="card"><h2>${x('sm')}</h2>${(()=>{const h={};S.workouts.filter(w=>el.includes(w.date)).forEach(w=>w.ex.forEach(e=>{const [p,q]=exRegs(e.name),c=e.sets.filter(z=>z.ty!='w').length;p.forEach(r=>h[r]=(h[r]||0)+c);q.forEach(r=>h[r]=(h[r]||0)+c*.4)}));const m=Math.max(0,...Object.values(h));if(!m)return'';Object.keys(h).forEach(k=>h[k]=h[k]/m);return bodySvg([],[],h)})()}${Object.entries(ms).sort((a,b)=>b[1]-a[1]).map(([g,c])=>`<div style="margin:6px 0"><div style="display:flex"><span class="grow">${gn(g)}</span><span class="mut">${c}</span></div><div class="pb"><i style="width:${c/mxm*100}%;background:var(--area)"></i></div></div>`).join('')||'<div class="mut">–</div>'}</div>
<div class="card"><h2>${x('te')}</h2>${tops()}<button class="btn alt full" onclick="openRC()">🏆 ${x('rc_t')} ›</button></div>`}
else if(PT=='hab'){const avg=habPct(el.filter(d=>d<=day())); // mesma conta que o resto da app (antes: média simples de cada hábito, dava outro número)
body=`${seg}<div class="hero" style="display:flex;align-items:center;gap:14px">${ring(avg,74,8,avg+'%','var(--area)')}<div><b style="font-size:18px">${x('hb')}</b><div class="mut">${P=='w'?x('wk'):x('mo')}</div></div></div>
<div class="card"><h2>${x('bd')}</h2><div class="bars">${days.map(d=>`<div><b style="height:${d<=td?Math.round(S.habits.filter(h=>hdone(h,d)).length/H*80):0}px;background:var(--area)"></b>${P=='w'?DN()[dow(d)][0]:(+d.slice(8))%5==0?+d.slice(8):''}</div>`).join('')}</div></div>
<div class="card"><h2>${x('ph')}</h2>${rows.map(r=>`<div style="margin:8px 0"><div style="display:flex"><span class="grow">${esc(r.h.emoji)} ${esc(r.h.name)}</span><span class="mut">${r.done}/${r.ex} · ${r.p}%</span></div><div class="pb"><i style="width:${r.p}%;background:var(--area)"></i></div></div>`).join('')||'<div class="mut">–</div>'}</div>
<div class="card"><h2>${x('md')}</h2><div style="display:flex;justify-content:space-between;font-size:${P=='w'?24:12}px;flex-wrap:wrap">${days.map(d=>`<span>${S.mood[d]?mm[S.mood[d]-1]:'·'}</span>`).join('')}</div></div>`}
else body=wcard();
return `<div class="hd"><div class="av" style="background:var(--area)">${nm?esc(nm[0].toUpperCase()):'🙂'}</div><div class="grow"><h1 style="font-size:24px">${nm?esc(nm):x('perfil')}</h1><div class="mut">${x('since')} ${fd(sinceD())}/${S.since.slice(0,4)}</div></div><button class="ibtn" onclick="openST()">⚙️</button></div>
<div class="kpi"><div><b>${S.workouts.length}</b><span class="mut">${x('wo')}</span></div><div><b>${habPct(wdays().filter(d=>d<=td))}%</b><span class="mut">${x('hb')}</span></div><div><b>${lw?uIn('w',lw):'–'}</b><span class="mut">${U.w()}</span></div></div>
<div class="seg tabs">${[['evo',x('pevo')],['res',x('pres')],['tr',x('treino')],['hab',x('habitos')],['corpo',x('pbody')]].map(([k,l])=>`<button class="${PT==k?'on':''}" onclick="PT='${k}';R()">${l}</button>`).join('')}</div>${body}`}

// «Desde»: o dia do primeiro registo (num telemóvel novo S.since é o dia em que se abriu a app, mas os treinos/comida vindos
// da nuvem podem ser mais antigos). Só para mostrar; S.since não muda.
function sinceD(){let m=S.since||day();const k=d=>{if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<m)m=d};S.workouts.forEach(w=>k(w.date));Object.keys(S.nlog||{}).forEach(d=>{const l=S.nlog[d];if(l&&Object.values(l).some(a=>Array.isArray(a)&&a.length))k(d)});Object.keys(S.wlog||{}).forEach(k);return m}
