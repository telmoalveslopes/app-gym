// ===== Perfil sem «Resumo» (08-12-2026, pedido do Telmo: «o que está em summary metes nos sítios de cada ou removes, para ficar
// melhor organizado»; «remove a parte do peso do calendário e mete noutro sítio mais lógico») =====
// O separador Resumo (evoView) saiu. Cada parte foi para o seu sítio:
//  • Peso (variação, por semana, pesagens) e Energia (TDEE estimado/real, meta) → Corpo (evoBody);
//  • Treino (treinos/semana, volume, tempo, séries, recordes, duração Ø, com ▲▼ contra o período anterior) → Treino (evoTrCard);
//  • Alimentação (proteína na meta, água Ø) → por baixo do calendário de Calorias (kcCal); o humor já está em Hábitos.
// Só mostra dados: nada se apaga nem muda nos dados guardados.
function evoTrCard(){const n=EP,a=evoStats(n),b=evoStats(n,n),pr=evoPRs(a.ds),wk=n/7;
return `<div class="card"><h2>🏋️ ${x('treino')}</h2><div class="evg"><div><span class="mut">${x('ev_pw')}</span><b>${numL(Math.round(a.wo/wk*10)/10)}</b>${dlt(a.wo/wk,b.wo/wk,'',0,1)}</div><div><span class="mut">${x('ev_vol')}</span><b>${fvol(a.vol)}</b>${dlt(uIn('w',a.vol),uIn('w',b.vol))}</div><div><span class="mut">${x('ev_time')}</span><b>${numL(Math.round(a.dur/60*10)/10)} h</b></div></div>
<div class="evg"><div><span class="mut">${x('ev_sets')}</span><b>${a.sets}</b>${dlt(a.sets,b.sets)}</div><div><span class="mut">🏆 ${x('ev_pr')}</span><b>${pr.length}</b></div><div><span class="mut">${x('ev_avgd')}</span><b>${a.wo?fdur(a.dur/a.wo):'–'}</b></div></div>
${pr.slice(-5).reverse().map(p=>`<div class="mprow"><span class="grow">🏆 ${esc(xn(p.n))}<span class="mut"> · ${fd(p.d)}</span></span><b>${fu('w',p.kg)}</b><span class="evd up">+${numL(uIn('w',p.kg-p.prev))}</span></div>`).join('')}
<div class="mut" style="font-size:12px;margin-top:6px">${x('ev_cmp').replace('{n}',n)}</div></div>`}
function evoBody(){const n=EP,a=evoStats(n),r=realTdee(Math.max(28,n)),G=a.G;
const wd=a.wf!=null&&a.wlast!=null&&a.wpts.length>1?a.wlast-a.wf:null,wrate=a.wpts.length>1?slope(a.wpts)*7:null;
return epSel()+wcard()+(a.wpts.length>1?`<div class="card"><h2>⚖️ ${x('wt0')} · ${n} ${x('ev_d')}</h2><div class="evg"><div><span class="mut">${x('ev_chg')}</span><b>${wd>0?'+':''}${numL(uIn('w',wd))} ${U.w()}</b></div><div><span class="mut">${x('ev_rate')}</span><b>${wrate>0?'+':''}${numL(uIn('w',Math.round(wrate*100)/100))} ${U.w()}</b></div><div><span class="mut">${x('ev_wi')}</span><b>${a.wpts.length}</b></div></div></div>`:'')+
`<div class="card"><h2>🔥 ${x('ev_en')}</h2><div class="evg"><div><span class="mut">${x('ev_est')}</span><b>${calc().tdee}</b></div><div><span class="mut">${x('b_real')}</span><b>${r?r.t:'–'}</b></div><div><span class="mut">${x('ev_goal')}</span><b>${G[0]}</b></div></div><div class="mut" style="margin-top:6px">${r?x('b_realh').replace('{a}',r.av).replace('{w}',(r.sl*7>0?'+':'')+numL(uIn('w',r.sl*7))+' '+U.w()).replace('{n}',r.n):x('b_real0')}</div>
<button class="btn alt full" onclick="openST('act')">🏃 ${x('ev_edit')} ›</button></div>`}
// linha extra por baixo do calendário de Calorias (mês à vista): dias com a proteína na meta e água média
function kcMore(md,td){const G=goal(),ds=md.filter(d=>d<=td&&kcOk(d)),lg=ds.filter(d=>tot(d)[0]>300),pok=lg.filter(d=>tot(d)[1]>=G[1]*.9).length,wt=ds.map(d=>wml(d)).filter(v=>v>0);
return `<div class="evg"><div><span class="mut">${x('ev_pok')}</span><b>${pok}<small> / ${lg.length}</small></b></div><div><span class="mut">💧 Ø</span><b>${wt.length?fu('v',Math.round(wt.reduce((a,b)=>a+b,0)/wt.length)):'–'}</b></div><div><span class="mut">${x('co_logd')}</span><b>${lg.length}<small> / ${ds.length}</small></b></div></div>`}
// «Reset total» (08-12-2026, Telmo: «um botão reset total, que apaga mesmo do calendário as calorias»): apaga a COMIDA registada
// antes da data (a de «contar a partir de», ou hoje). Pedida pela própria pessoa, com 2 confirmações (a 2.ª é escrever APAGAR).
// Os dias ficam com as refeições vazias (não se apaga a chave do dia): a junção com a nuvem faz {...nuvem,...mais recente} por dia,
// e um dia apagado voltava da nuvem. A água fica. Há cópia diária no aparelho e cópias na nuvem (app_backups) se for engano.
const kcDelDays=c=>Object.keys(S.nlog||{}).filter(d=>d<c&&Object.entries(S.nlog[d]||{}).some(([k,v])=>k!='w'&&Array.isArray(v)&&v.length));
function kcDelBtn(){const c=kc0()||day(),n=kcDelDays(c).length;if(!n)return'';
return `<button class="chip" style="color:#e5534b;border-color:#e5534b55" onclick="kcDel()">🗑 ${x('kc_del').replace('{d}',kcFd(c))}</button>`}
function kcDel(){const c=kc0()||day(),l=kcDelDays(c);if(!l.length)return;
if(!confirm(x('kc_delq').replace('{n}',l.length).replace('{d}',kcFd(c))))return;
const t=prompt(x('kc_delw'));if(t==null)return;if(t.trim().toUpperCase()!==x('kc_delk')){alert(x('kc_delno'));return}
l.forEach(d=>{const a=S.nlog[d];Object.keys(a).forEach(k=>{if(k!='w'&&Array.isArray(a[k]))a[k]=[]})});save();if(typeof RTC!='undefined')RTC={};R();alert(x('kc_delok').replace('{n}',l.length))}
Object.assign(D,{kc_del:['Apagar a comida antes de {d}','Delete food before {d}'],
kc_delq:['Vais APAGAR toda a comida registada em {n} dia(s) antes de {d}.\nAs calorias desses dias desaparecem do calendário, das médias e da Nutrição. A água fica.\n\nIsto não se desfaz na app. Continuar?','You are about to DELETE all food logged on {n} day(s) before {d}.\nThose days’ calories disappear from the calendar, averages and Nutrition. Water stays.\n\nThis can’t be undone in the app. Continue?'],
kc_delw:['Para confirmar, escreve APAGAR','To confirm, type DELETE'],kc_delk:['APAGAR','DELETE'],kc_delno:['Não foi apagado nada (a palavra não estava certa).','Nothing was deleted (the word didn’t match).'],
kc_delok:['Apagada a comida de {n} dia(s).','Deleted food from {n} day(s).']});
// ===== Perfil: Nutrição · Treino · Hábitos · Corpo (09-12-2026, Telmo: «em vez da aba Calendário com Calorias e Treinos e hábitos,
// cria a aba Nutrição com a parte das calorias; a parte dos treinos e hábitos mete no seu respetivo sítio») =====
// Calendário do mês só com os treinos (no separador Treino) ou só com os hábitos (no separador Hábitos), com o detalhe do dia tocado.
function calCardK(k){const md=mdaysO(CM),td=day(),cf=CF;CF=k;let h;try{h=calView(md,td)}finally{CF=cf}
h=h.replace(/^<div class="seg"[\s\S]*?<\/div>\s*/,'');const i=h.indexOf('<div class="evg">');if(i>=0)h=h.slice(0,i);
return `<div class="card"><div style="display:flex;align-items:center;gap:6px;margin-bottom:8px"><h2 style="flex:1;margin:0">${x('ca')} · ${new Date(md[0]+'T12:00').toLocaleDateString(LC(),{month:'long',year:'numeric'})}</h2><button class="ibtn s" onclick="A.cm(-1)">‹</button><button class="ibtn s" onclick="A.cm(1)" ${CM<0?'':'disabled style="opacity:.35"'}>›</button></div>${h}</div>${dayDet(CD,k)}`}
