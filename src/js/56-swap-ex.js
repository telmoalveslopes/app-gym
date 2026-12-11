// ===== Substituir exercício (11-12-2026, pedido do Telmo: «dar para substituir exercício em vez de eliminar e adicionar, nos 3 pontos;
// nas rotinas, no treino vazio ou a meio do exercício») =====
// No treino em curso (rotina ou vazio): menu ⋯ do exercício → «⇄ Substituir». Na rotina (criar/editar): botão ⇄ ao lado do ✕.
// Abre o mesmo seletor de exercícios, mas tocar num exercício escolhe-o logo (só um).
// O lugar, o superset e o objetivo da rotina ficam. Se o tipo for o mesmo (ex.: kg × reps → kg × reps), as séries ficam como estão,
// já feitas incluídas (dá para trocar a meio, ex.: máquina ocupada). Se o tipo mudar (ex.: kg × reps → tempo), ficam o mesmo número de
// séries mas vazias; se já havia valores, pergunta antes.
function swapPick(cur,cb){openPK(l=>{if(l[0]&&l[0]!==cur)cb(l[0])});PK.one=1;PK.cur=cur;const g=exInfo(cur).g;if(g&&LIB[g])PK.g=g;drawPK()} // abre no mesmo grupo muscular
const swHasV=e=>e.sets.some(z=>z.ok||+z.kg||+z.reps||+z.time||+z.dist);
Object.assign(A,{
swapW(i){RMN=null;const e=W&&W.ex[i];if(!e)return;swapPick(e.name,n=>{const o=W&&W.ex[i];if(!o||o!==e)return;const t=exInfo(n).t,same=t==(o.t||exInfo(o.name).t);
if(!same&&swHasV(o)&&!confirm(x('swx_q').replace('{a}',xn(o.name)).replace('{b}',xn(n))))return;
const ne=newEx(n,o.sets.length);if(same)ne.sets=o.sets;['lk','tg'].forEach(k=>{if(o[k]!=null)ne[k]=o[k]});
if(o.rid!=null)ne.rid=o.rid;W.ex[i]=ne;SM=null;save();R()})},
swapR(i){if(typeof RSM!='undefined')RSM=null;const e=RB&&RB.ex[i];if(!e)return;swapPick(e.n,n=>{const o=RB&&RB.ex[i];if(!o||o!==e)return;
const same=exInfo(n).t==exInfo(o.n).t;RB.ex[i]={...o,n,r:S.exRest[n]??o.r,st:same?o.st:[]};if(!same&&typeof rbSets=='function')rbSets(RB.ex[i]);R()})}});
Object.assign(D,{xm_swap:['Substituir exercício','Replace exercise'],swx_t:['Substituir por…','Replace with…'],swx_h:['Toca no exercício para trocar.','Tap an exercise to swap.'],
swx_q:['«{b}» regista-se de forma diferente de «{a}». As séries ficam vazias. Substituir?','«{b}» is logged differently from «{a}». The sets will be cleared. Replace?']});
