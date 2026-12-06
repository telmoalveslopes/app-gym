// ===== Atualizar a rotina com as mudanças do treino (06-12-2026, pedido do Telmo) =====
// Um treino começado de uma rotina guarda de onde veio (W.rid, campo novo e opcional do treino em curso; não vai para o histórico).
// Ao terminar, se a estrutura mudou (exercícios, ordem, n.º ou tipo de séries, descanso, superset), o «Terminar o treino?»
// mostra o que mudou e dois botões: «Terminar e atualizar a rotina» ou «Terminar e manter a rotina como estava».
// Os valores-alvo que a rotina já tinha em cada série (kg/reps) ficam; só muda a estrutura. Os pesos de hoje não passam para a rotina.
const rtOf=()=>W&&W.rid?S.routines.find(r=>r.id==W.rid):null;
const rtRest=(n,q)=>q??S.exRest[n]??S.set.rest;
// estrutura comparável: [nome, tipos das séries, descanso, superset]
const rtSigR=r=>r.ex.map(([n,c,q,lk,tg,st],i,a)=>({n,ty:Array.from({length:c||1},(_,j)=>(Array.isArray(st)&&st[j]&&st[j].ty)||'n'),r:rtRest(n,q),lk:lk&&i<a.length-1?1:0}));
const rtSigW=ex=>ex.map((e,i,a)=>({n:e.name,ty:e.sets.map(z=>z.ty||'n'),r:e.rest??rtRest(e.name),lk:e.lk&&i<a.length-1?1:0}));
// lista das mudanças em frases curtas
function rtDiff(){const r=rtOf();if(!r)return[];const A_=rtSigR(r),B=rtSigW(W.ex),o=[],nm=n=>esc(xn(n));
const an=A_.map(z=>z.n),bn=B.map(z=>z.n);
bn.filter(n=>!an.includes(n)).forEach(n=>o.push('＋ '+nm(n)));an.filter(n=>!bn.includes(n)).forEach(n=>o.push('− '+nm(n)));
const both=bn.filter(n=>an.includes(n));if(both.join('|')!==an.filter(n=>bn.includes(n)).join('|'))o.push('↕️ '+x('rs_ord'));
B.forEach(b=>{const a=A_.find(z=>z.n==b.n);if(!a)return;
if(a.ty.length!=b.ty.length)o.push(`${nm(b.n)}: ${a.ty.length} → ${b.ty.length} ${x('rs_sets')}`);else if(a.ty.join()!=b.ty.join())o.push(`${nm(b.n)}: ${x('rs_types')}`);
if(+a.r!==+b.r)o.push(`${nm(b.n)}: ${x('rs_rest')} ${mmss(+a.r||0)} → ${mmss(+b.r||0)}`);
if(a.lk!=b.lk)o.push(`${nm(b.n)}: ${b.lk?x('rs_lk1'):x('rs_lk0')}`)});
return o}
// grava a estrutura do treino na rotina (W.ex tem de ser o de antes de terminar)
function rtApply(r,ex){const old=new Map(r.ex.map(e=>[e[0],e]));
r.ex=ex.map((e,i,a)=>{const p=old.get(e.name),pst=p&&Array.isArray(p[5])?p[5]:null,rest=e.rest??rtRest(e.name),
q=rest===(S.exRest[e.name]??S.set.rest)&&!(p&&p[2]!=null)?null:rest,
st=e.sets.map((z,j)=>{const b=pst&&(pst[j]||pst[pst.length-1])||{},y={...b,ty:z.ty||'n'};return y}),
plain=st.every(z=>(z.ty||'n')=='n'&&!RBF.some(k=>z[k]!==''&&z[k]!=null)),tg=e.tg||(p&&p[4])||'';
const o=[e.name,e.sets.length,q,e.lk&&i<a.length-1?1:0,tg];if(!plain)o.push(st);else if(!tg)o.pop();return o})}
// «Terminar o treino?» com escolha (chamado pelos botões do finAsk)
function finRt(upd){if(!W)return;const r=rtOf(),ex=W.ex.map(e=>({...e,sets:e.sets.map(z=>({...z}))}));finNo();const n0=S.workouts.length;A.fin();
// só mexe na rotina se o treino ficou mesmo guardado
if(!W&&upd&&r&&S.routines.includes(r)&&S.workouts.length>n0){rtApply(r,ex);save();R()}}
function finRtBox(){const d=rtDiff(),r=rtOf();if(!d.length||!r)return'';
return `<div class="card" style="margin:0 0 12px;padding:12px;background:var(--bg)"><b>📝 ${x('rs_t').replace('{r}',esc(r.name))}</b><div class="mut" style="font-size:13px;margin-top:4px;line-height:1.5">${d.slice(0,6).join('<br>')}${d.length>6?'<br>…':''}</div></div>
<button class="btn ar full" onclick="finRt(1)">✓ ${x('rs_upd')}</button><button class="btn alt full" style="margin-top:8px" onclick="finRt(0)">✓ ${x('rs_keep')}</button>`}
Object.assign(D,{rs_t:['Mudaste a rotina «{r}»','You changed the routine «{r}»'],rs_ord:['ordem dos exercícios','exercise order'],rs_sets:['séries','sets'],rs_types:['tipos de série (aquecimento, drop…)','set types (warm-up, drop…)'],
rs_rest:['descanso','rest'],rs_lk1:['agora em superset','now in a superset'],rs_lk0:['já não está em superset','no longer in a superset'],
rs_upd:['Terminar e atualizar a rotina','Finish and update the routine'],rs_keep:['Terminar e manter a rotina como estava','Finish and keep the routine as it was']});
