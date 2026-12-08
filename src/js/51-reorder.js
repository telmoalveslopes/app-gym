// ===== Reordenar exercícios como no Hevy (08-12-2026, pedido do Telmo: «a meio do workout dar para mudar a ordem dos exercícios»,
// «nas rotinas tornar mais prático trocar a ordem, vê como é no Hevy») =====
// No treino: menu ⋯ do exercício → «↕ Reordenar exercícios». Na rotina: botão «↕ Reordenar». Abre uma folha só com os nomes;
// arrasta-se pela pega ⠿ e «Feito» grava. Um superset anda inteiro (o grupo é uma linha). Só muda a ordem: séries, valores,
// notas e o descanso ficam como estavam.
let REO=null; // {k:'w'|'r', ord:[índices dos grupos pela ordem nova]}
const reoArr=()=>REO&&(REO.k=='w'?(W&&W.ex):(RB&&RB.ex))||null;
const reoName=e=>e.name||e.n||'';
// grupos: um exercício sozinho, ou um superset inteiro (lk = ligado ao seguinte)
const reoGroups=a=>{const g=[];for(let i=0;i<a.length;i++){const c=[i];while(a[i].lk&&i+1<a.length){i++;c.push(i)}g.push(c)}return g};
function reoOpen(k){RMN=null;REO={k,ord:[]};const a=reoArr();if(!a||a.length<2){REO=null;R();return}REO.ord=reoGroups(a).map((_,i)=>i);reoDraw();R()}
function reoDraw(){const a=reoArr();if(!a)return reoClose();const gs=reoGroups(a),sl=ssL(a);let q=$('#reos');
if(!q){q=document.createElement('div');q.id='reos';q.className='fq';q.onclick=e=>{if(e.target===q)reoClose()};document.body.appendChild(q)}
q.innerHTML=`<div class="sheet fsh" role="dialog" aria-modal="true"><h2 style="margin:0 0 4px">↕ ${x('reo_t')}</h2><div class="mut" style="margin-bottom:10px">${x('reo_h')}</div>
<div id="reol" class="reol">${REO.ord.map(gi=>{const c=gs[gi];return `<div class="row dgi reo" data-k="${gi}"><span class="dh" aria-label="${x('reo_t')}">⠿</span><div class="grow">${sl[c[0]]?ssTag(sl[c[0]])+'<br>':''}${c.map(j=>`<b>${esc(xn(reoName(a[j])))}</b>`).join('<br>')}</div></div>`}).join('')}</div>
<button class="btn full" style="margin-top:12px" onclick="reoDone()">${x('reo_ok')}</button><button class="btn alt full" style="margin-top:8px" onclick="reoClose()">${x('cn')}</button></div>`;
dragList($('#reol'),'.dgi',ks=>{REO.ord=ks.map(Number)},1);
if(q.style.display!='flex'){q.style.display='flex';q.offsetHeight;q.classList.add('on')}}
function reoClose(){const q=$('#reos');if(q){q.classList.remove('on');q.style.display='none'}REO=null}
function reoDone(){const a=reoArr();if(!a)return reoClose();const gs=reoGroups(a),seen=new Set(REO.ord);
if(REO.ord.length!==gs.length||seen.size!==gs.length){reoClose();return} // algo mudou entretanto: não mexe
const na=REO.ord.flatMap(gi=>gs[gi].map(j=>a[j])),k=REO.k;
if(k=='w'){W.ex=na;SM=null;save()}else{RB.ex=na;if(typeof RSM!='undefined')RSM=null}
reoClose();R()}
Object.assign(D,{reo_t:['Reordenar exercícios','Reorder exercises'],reo_h:['Arrasta pela pega ⠿. Um superset anda inteiro.','Drag by the ⠿ handle. A superset moves as one.'],reo_ok:['Feito','Done'],reo_b:['Reordenar','Reorder']});
