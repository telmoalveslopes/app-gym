// ===== Recordes em cada série (04-12-2026, pedido do Telmo, como no Hevy) =====
// Calculados sempre na hora a partir do histórico (nada fica guardado): se a série, o treino ou o exercício
// for apagado, desmarcado ou alterado, o recorde desaparece sozinho, tal como na lista de Recordes.
// Tipos: w = peso mais alto, e1 = 1RM estimado, vol = volume da série (peso × reps), rep = mais reps com este peso
// (ou mais pesado), time = mais tempo, dist = mais distância. Só conta com histórico anterior do exercício
// (a primeira vez não é recorde) e nunca nas séries de aquecimento.
const PRK={w:['Peso','Weight'],e1:['1RM','1RM'],vol:['Volume','Volume'],rep:['Reps','Reps'],time:['Tempo','Time'],dist:['Distância','Distance']};
let PRJ=null; // série acabada de marcar (para a animação só aparecer uma vez)
function prBase(n,keep){const o=[];for(const w of S.workouts){if(keep&&!keep(w))continue;for(const e of w.ex)if(e.name===n)for(const z of e.sets)if(z.ty!='w')o.push(z)}return o}
function prKinds(t,z,base){if(!base.length||!z||z.ty=='w')return[];const kg=+z.kg||0,r=+z.reps||0,tm=+z.time||0,ds=+z.dist||0,k=[],mx=f=>base.reduce((a,b)=>Math.max(a,f(b)||0),0);
if(t=='wr'||t=='wb'){if(!(r>0)||(t=='wr'&&!(kg>0)))return k;
 if(kg>0&&kg>mx(b=>+b.reps>0?+b.kg:0))k.push('w');
 if(r>1&&kg>0&&e1rm(t,z)>mx(b=>+b.reps>0?e1rm(t,b):0))k.push('e1');
 if(kg>0&&kg*r>mx(b=>(+b.kg||0)*(+b.reps||0)))k.push('vol');
 const at=base.filter(b=>(+b.kg||0)>=kg&&+b.reps>0);if(at.length&&r>Math.max(...at.map(b=>+b.reps)))k.push('rep')}
else if(t=='br'||t=='ab'){if(r>0&&r>mx(b=>+b.reps))k.push('rep')}
else if(t=='d'){if(tm>0&&tm>mx(b=>+b.time))k.push('time')}
else if(t=='dd'){if(ds>0&&ds>mx(b=>+b.dist))k.push('dist')}
else if(t=='dw'){if(kg>0&&kg>mx(b=>+b.kg))k.push('w');if(tm>0&&tm>mx(b=>+b.time))k.push('time')}
else if(t=='wd'){if(kg>0&&kg>mx(b=>+b.kg))k.push('w');if(ds>0&&ds>mx(b=>+b.dist))k.push('dist')}
return k}
// percorre as séries por ordem: cada uma compara com o histórico + as séries anteriores deste treino
function prRun(t,sets,base,only){const b=base.slice();return sets.map(z=>{if(only&&!only(z))return[];const k=prKinds(t,z,b);if(z.ty!='w')b.push(z);return k})}
// treino em curso: só as séries marcadas (✓); o histórico é todo o que já está guardado
function prLive(e){return prRun(e.t||exInfo(e.name).t,e.sets,prBase(e.name),z=>!!z.ok)}
// treino guardado: compara só com os treinos de antes dele
function prSaved(w,e,t){return prRun(t,e.sets,prBase(e.name,o=>o!==w&&(o.date<w.date||(o.date==w.date&&o.id<w.id))))}
function prTag(k,pop){if(!k||!k.length)return'';return `<div class="prl${pop?' pop':''}">🏆 ${k.map(q=>`<span>${lx(PRK[q])}</span>`).join('')}</div>`}
Object.assign(D,{pr_rec:['Recorde','Record'],rc_sv1:['Volume (série)','Volume (set)'],rc_sv:['Volume (treino)','Volume (workout)'],rc_rp2:['Mais reps','Most reps']});
