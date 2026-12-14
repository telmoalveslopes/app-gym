// ===== Séries: copiar o anterior, aviso de valor invulgar e recordes na hora (14-12-2026, vídeo do Telmo do Hevy) =====
// 1) Tocar no «Anterior» de uma série copia esses valores (kg, reps, tempo, distância) para a série de hoje.
// 2) Valor invulgar: se o peso ou as reps forem muito acima do que já fizeste neste exercício (provável engano a escrever,
//    ex.: 65 em vez de 25), o ✓ passa a ⚠️ e, ao tocar, aparece «Peso invulgar — levantaste mesmo 65 kg?» (o dobro do máximo e +15 kg, ou reps 2,5× e +10) com
//    «Corrigir» (vai para o campo) ou «Está certo» (marca a série). Só compara com o histórico do exercício; sem histórico não avisa.
// 3) Mudar uma série já feita atualiza logo os 🏆 dessa série e mostra em cima o recorde novo (sem fechar o teclado).
const UVD=new Set(); // avisos ignorados nesta sessão (exercício|série|valor)
function uvRef(e,j){const b=prBase(e.name),p=prev(e.name)[j],mk=f=>Math.max(0,...b.map(f),p?f(p):0);return{kg:mk(z=>+z.reps>0||+z.time>0?+z.kg||0:0),reps:mk(z=>+z.reps||0)}}
// devolve 'kg' ou 'reps' se o valor da série for invulgar
function uvChk(i,j){const e=W&&W.ex[i],s=e&&e.sets[j];if(!s||s.ty=='w'||!prBase(e.name).length)return null;const t=e.t||exInfo(e.name).t,F=FT[t]||[],r=uvRef(e,j),kg=+s.kg||0,rp=+s.reps||0;
if(F.includes('kg')&&r.kg>0&&kg>=r.kg*2&&kg-r.kg>=15&&!UVD.has(e.name+'|'+j+'|kg'+kg))return 'kg';
if(F.includes('reps')&&r.reps>0&&rp>=r.reps*2.5&&rp-r.reps>=10&&!UVD.has(e.name+'|'+j+'|reps'+rp))return 'reps';return null}
// botão ✓ da série → ⚠️ quando há valor invulgar (sem redesenhar a página)
function uvMark(i,j){const b=document.querySelector(`input[data-k="${i}|${j}|${(FT[W.ex[i].t]||['kg'])[0]}"]`),row=b&&b.closest('.set'),c=row&&row.querySelector('.chk');if(!c)return;const u=uvChk(i,j);c.classList.toggle('uv',!!u);c.textContent=u?'⚠️':'✓'}
function uvShow(i,j,k){const e=W.ex[i],s=e.sets[j],v=k=='kg'?fu('w',+s.kg):s.reps+' reps',n=e.sets.slice(0,j+1).filter(z=>!z.ty||z.ty=='n').length;
let q=$('#uvs');if(!q){q=document.createElement('div');q.id='uvs';q.className='fq';q.onclick=ev=>{if(ev.target===q)uvClose()};document.body.appendChild(q)}
q.innerHTML=`<div class="sheet fsh uvsh" role="dialog" aria-modal="true"><div class="uvi">⚠️</div><b>${x(k=='kg'?'uv_tw':'uv_tr')}</b><div class="mut">${x('uv_set')} ${n} — ${esc(xn(e.name))}</div>
<p>${x(k=='kg'?'uv_qw':'uv_qr').replace('{v}',`<b>${v}</b>`)}</p><div class="mut" style="font-size:13px">${x('uv_ref').replace('{v}',k=='kg'?fu('w',uvRef(e,j).kg):uvRef(e,j).reps+' reps')}</div>
<button class="btn ar full" style="margin-top:14px" onclick="uvFix(${i},${j},'${k}')">✏️ ${x('uv_fix')}</button><button class="btn alt full" onclick="uvOk(${i},${j},'${k}')">${x('uv_ok')}</button></div>`;
q.style.display='flex';q.offsetHeight;q.classList.add('on')}
function uvClose(){const q=$('#uvs');if(q){q.classList.remove('on');q.style.display='none'}}
function uvFix(i,j,k){uvClose();const el=document.querySelector(`input[data-k="${i}|${j}|${k}"]`);if(el){el.focus();el.select&&el.select()}}
function uvOk(i,j,k){uvClose();const s=W.ex[i].sets[j];UVD.add(W.ex[i].name+'|'+j+'|'+k+(k=='kg'?+s.kg:+s.reps));if(s.ok)R();else A.ok(i,j)}
// recorde novo numa série já feita: aviso em cima (como no Hevy), some sozinho
function prToast(e,k,s){let t=$('#prt');if(!t){t=document.createElement('div');t.id='prt';document.body.appendChild(t)}const kg=+s.kg||0,rp=+s.reps||0,
val=q=>q=='w'?fu('w',kg):q=='e1'?fu('w',Math.round(e1rm(e.t,s)*10)/10):q=='vol'?fu('w',Math.round(kg*rp)):q=='rep'?rp+' reps':q=='time'?mmss(+s.time||0):q=='dist'?fu('d',+s.dist||0):'';
t.innerHTML=`<span class="pri">🏆</span><div><b>${esc(xn(e.name))}</b><div>${k.map(q=>`${lx(PRK[q])} · ${val(q)}`).join('<br>')}</div></div>`;t.classList.remove('on');t.offsetHeight;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600);try{navigator.vibrate&&navigator.vibrate([15,40,25])}catch(_){}}
// atualiza os 🏆 de todas as séries do exercício sem redesenhar (o teclado continua aberto)
function prRefresh(i,j0,before){const e=W.ex[i],L2=prLive(e);e.sets.forEach((s,j)=>{const inp=document.querySelector(`input[data-k="${i}|${j}|${(FT[e.t]||['kg'])[0]}"]`),row=inp&&inp.closest('.set');if(!row)return;
const box=row.closest('.srow')||row;let n=box.nextElementSibling;if(n&&n.classList.contains('prl'))n.remove();const h=prTag(L2[j],0);if(h)box.insertAdjacentHTML('afterend',h)});
const nw=(L2[j0]||[]).filter(k=>!(before||[]).includes(k));if(nw.length)prToast(e,nw,e.sets[j0])}
{const s0=A.setv;A.setv=function(i,j,f,v){const e=W&&W.ex[i],b=e&&e.sets[j]&&e.sets[j].ok?prLive(e)[j]:null;s0.call(A,i,j,f,v);if(!W||!W.ex[i])return;if(b)prRefresh(i,j,b);uvMark(i,j)}}
{const o0=A.ok;A.ok=function(i,j){const e=W&&W.ex[i],s=e&&e.sets[j];if(s&&!s.ok){const k=uvChk(i,j);if(k){try{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()}catch(_){}return uvShow(i,j,k)}}
else if(s&&s.ok){const k=uvChk(i,j);if(k&&document.querySelector(`input[data-k="${i}|${j}|${k}"]`)&&document.querySelector(`input[data-k="${i}|${j}|${k}"]`).closest('.set').querySelector('.chk.uv'))return uvShow(i,j,k)}
return o0.call(A,i,j)}}
Object.assign(A,{cpPrev(i,j){const e=W&&W.ex[i],p=e&&prev(e.name)[j],s=e&&e.sets[j];if(!p||!s)return;(FT[e.t]||[]).forEach(k=>{if(p[k]!=null&&p[k]!=='')s[k]=p[k]});save();R();
setTimeout(()=>{uvMark(i,j);const r=document.querySelector(`input[data-k="${i}|${j}|${(FT[e.t]||['kg'])[0]}"]`);r&&r.closest('.set')&&r.closest('.set').classList.add('cpf')},0)}});
Object.assign(D,{uv_set:['Série','Set'],uv_tw:['Peso invulgar','Unusual weight'],uv_tr:['Reps invulgares','Unusual reps'],uv_qw:['Levantaste mesmo {v}?','Did you really lift {v}?'],uv_qr:['Fizeste mesmo {v}?','Did you really do {v}?'],
uv_ref:['O máximo que tinhas neste exercício era {v}.','Your previous best on this exercise was {v}.'],uv_fix:['Corrigir','Edit set'],uv_ok:['Está certo','It is right'],pv_cp:['Tocar para copiar','Tap to copy']});
