// ===== Deslizar para a esquerda para apagar (30-11-2026) =====
// swW(tipo,id,html,cls) embrulha uma linha/cartão. Ao arrastar para a esquerda aparece, do outro lado, o fundo vermelho «🗑 Apagar»
// que cresce com o dedo. Soltar depois de ~45 % da largura apaga logo (com animação); soltar a meio deixa o botão «Apagar» à vista;
// pouco movimento volta ao sítio. Depois de apagar aparece «Anular» durante 6 s (repõe exatamente o que estava, no mesmo lugar).
// Tipos: r = rotina, w = treino do histórico, f = alimento registado hoje ("refeição|índice"), c = alimento dos «Os meus»
//   s = série do treino em curso ("exercício|série"; fica sempre pelo menos 1),
//   (o c só se ESCONDE com o campo hid=1, porque os registos antigos precisam dos valores dele; nada se perde).
const swW=(k,id,h,cls='')=>`<div class="swd ${cls}" data-sw="${k}" data-id="${esc(String(id))}"><div class="swbg" aria-hidden="true"><button tabindex="-1" onclick="event.stopPropagation();swDo(this.closest('.swd'))">🗑 ${x('dl')}</button></div><div class="swc">${h}</div></div>`;
const SWA={
r(id){const i=S.routines.findIndex(y=>y.id==id);if(i<0)return;const o=S.routines[i];S.routines.splice(i,1);if(RB&&RB.id==id)RB=null;save();return{m:x('sw_r').replace('{n}',o.name),u(){S.routines.splice(Math.min(i,S.routines.length),0,o);save()}}},
w(id){const i=S.workouts.findIndex(y=>y.id==id);if(i<0)return;const o=S.workouts[i];S.workouts.splice(i,1);save();return{m:x('sw_w').replace('{n}',o.name),u(){S.workouts.splice(Math.min(i,S.workouts.length),0,o);save()}}},
f(id){const p=id.lastIndexOf('|'),m=id.slice(0,p),i=+id.slice(p+1),d=ND,l=(S.nlog[d]||{})[m];if(!l||!l[i])return;const o=l[i];l.splice(i,1);saveN(d);return{m:x('sw_f').replace('{n}',xn(o.n)),u(){const a=S.nlog[d]=S.nlog[d]||{};a[m]=a[m]||[];a[m].splice(Math.min(i,a[m].length),0,o);saveN(d)}}},
s(id){const [i,j]=id.split('|').map(Number),e=W&&W.ex[i];if(!e||e.sets.length<2||!e.sets[j])return;const o=e.sets.splice(j,1)[0];SM=null;save();return{m:x('stdl'),u(){if(W&&W.ex.includes(e)){e.sets.splice(Math.min(j,e.sets.length),0,o);save()}}}},
c(id){const f=S.cfoods.find(y=>y.n===id);if(!f)return;f.hid=1;save();return{m:x('sw_c').replace('{n}',f.n),u(){delete f.hid;save()}}}};
let SW=null,SWJ=0,SWU=null,SWT=null;
function swReset(w){if(!w)return;const c=w.querySelector('.swc');c.style.transition='';c.style.transform='';w.classList.remove('swopen','swgo');w.style.removeProperty('--p')}
// 09-12-2026 (Telmo: «em coisas importantes, impossíveis de reaver, como o histórico de treinos, ao apagar para a esquerda pedir
// confirmação»): treino do histórico (w), rotina (r) e alimento dos «Os meus» (c) perguntam antes. Se disser que não, a linha volta
// ao sítio. Alimento registado (f) e série do treino em curso (s) continuam rápidos, com «Anular».
const SWQ={w:id=>{const o=S.workouts.find(y=>y.id==id);return o&&x('sw_qw').replace('{n}',o.name).replace('{d}',fd(o.date)+'/'+o.date.slice(0,4))},
r:id=>{const o=S.routines.find(y=>y.id==id);return o&&x('sw_qr').replace('{n}',o.name)},c:id=>x('sw_qc').replace('{n}',id)};
function swDo(w){if(!w||w.classList.contains('swout'))return;const c=w.querySelector('.swc'),k=w.dataset.sw,id=w.dataset.id;
if(SWQ[k]){const q=SWQ[k](id);if(q&&!confirm(q)){swReset(w);c.style.transition='transform .2s ease';SWJ=Date.now();return}}
c.style.transition='transform .22s ease';c.style.transform='translateX(-110%)';w.style.height=w.offsetHeight+'px';w.classList.add('swgo');
setTimeout(()=>{w.classList.add('swout');setTimeout(()=>{const r=SWA[k]&&SWA[k](id);if(FS&&k=='c'&&typeof drawFD=='function')drawFD();else R();if(r)swToast(r)},230)},200);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}
// aviso com «Anular» (03-12-2026, pedido do Telmo, como na FatSecret): sobe devagar do fundo, desce sozinho (r.ms; 6 s por omissão)
// e pode-se arrastar para baixo para o tirar da frente. No ecrã de adicionar alimentos fica junto ao fundo (não há menu por baixo).
function swToast(r){SWU=r;clearTimeout(SWT);let t=$('#swt');if(!t){t=document.createElement('div');t.id='swt';document.body.appendChild(t);swtDrag(t);t.offsetHeight}
t.classList.toggle('low',!!(typeof FS!='undefined'&&FS&&$('#fd')&&$('#fd').style.display=='block'));
t.innerHTML=`<span>${esc(r.m)}</span><button onclick="swUndo()">↶ ${x('sw_u')}</button>`;t.style.transform='';t.style.opacity='';requestAnimationFrame(()=>{if(SWU===r)t.classList.add('on')});SWT=setTimeout(swHide,r.ms||6000);t._ms=r.ms||6000}
function swHide(){clearTimeout(SWT);const t=$('#swt');if(t){t.style.transition='';t.style.transform='';t.style.opacity='';t.classList.remove('on')}SWU=null}
function swtDrag(t){let y0=null,dy=0,mv=0;
t.addEventListener('pointerdown',e=>{y0=e.clientY;dy=0;mv=0;clearTimeout(SWT)});
addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);if(dy>6||mv){mv=1;t.style.transition='none';t.style.transform=`translateY(${dy}px)`;t.style.opacity=String(Math.max(.25,1-dy/140))}});
const end=()=>{if(y0==null)return;y0=null;if(mv&&dy>32)return swHide();t.style.transition='';t.style.transform='';t.style.opacity='';SWT=setTimeout(swHide,Math.min(2500,t._ms||2500))};
addEventListener('pointerup',end);addEventListener('pointercancel',end);
t.addEventListener('click',e=>{if(mv){e.stopPropagation();e.preventDefault();mv=0}},true)}
function swUndo(){const r=SWU;swHide();if(r){r.u();if(FS&&typeof drawFD=='function'&&$('#fd').style.display=='block')drawFD();R()}}
addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.swbg'))return;const c=e.target.closest('.swc');document.querySelectorAll('.swd.swopen').forEach(w=>{if(!c||w!==c.parentElement)swReset(w)});
if(!c||e.target.closest('input,select,textarea,.dh'))return;const w=c.parentElement;SW={c,w,x0:e.clientX,y0:e.clientY,dx:0,on:0,base:w.classList.contains('swopen')?-104:0}},true);
addEventListener('pointermove',e=>{const g=SW;if(!g)return;const dx=e.clientX-g.x0,dy=e.clientY-g.y0;
if(!g.on){if(Math.abs(dy)>10&&Math.abs(dy)>=Math.abs(dx)){SW=null;return}if(Math.abs(dx)<10)return;g.on=1;g.c.style.transition='none';if(typeof DRGW!='undefined'&&DRGW){clearTimeout(DRGW.t);DRGW=null}}
e.preventDefault();const v=Math.min(0,g.base+dx),W=g.w.offsetWidth||300,p=Math.min(1,-v/(W*.45));g.dx=v;g.c.style.transform=`translateX(${v}px)`;g.w.style.setProperty('--p',p.toFixed(3));g.w.classList.toggle('swgo',p>=1)},{passive:false});
addEventListener('touchmove',e=>{if(SW&&SW.on)e.preventDefault()},{passive:false});
const swEnd=e=>{const g=SW;SW=null;if(!g||!g.on)return;SWJ=Date.now();const W=g.w.offsetWidth||300;g.c.style.transition='transform .2s ease';
if(e.type!='pointercancel'&&-g.dx>=W*.45)return swDo(g.w);if(e.type!='pointercancel'&&-g.dx>60){g.c.style.transform='translateX(-104px)';g.w.classList.add('swopen');g.w.classList.remove('swgo');g.w.style.setProperty('--p','.5');return}swReset(g.w)};
addEventListener('pointerup',swEnd);addEventListener('pointercancel',swEnd);
// depois de deslizar, o «clique» do fim do gesto não abre o cartão
addEventListener('click',e=>{if(Date.now()-SWJ<400&&e.target.closest('.swd')&&!e.target.closest('.swbg')){e.stopPropagation();e.preventDefault()}},true);
Object.assign(D,{sw_u:['Anular','Undo'],sw_r:['Rotina «{n}» apagada','Routine "{n}" deleted'],sw_w:['Treino «{n}» apagado','Workout "{n}" deleted'],sw_f:['«{n}» apagado','"{n}" deleted'],sw_c:['«{n}» escondido dos teus alimentos','"{n}" hidden from your foods'],sw_hint:['Dica: desliza para a esquerda para apagar.','Tip: swipe left to delete.']});
Object.assign(D,{sw_qw:['Apagar o treino «{n}» de {d}?\nVai sair do histórico, dos recordes e das estatísticas.','Delete the workout “{n}” from {d}?\nIt will be removed from your history, records and stats.'],
sw_qr:['Apagar a rotina «{n}»?','Delete the routine “{n}”?'],sw_qc:['Tirar «{n}» dos teus alimentos?','Remove “{n}” from your foods?']});
