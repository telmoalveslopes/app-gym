function rest(s){RT={left:s,end:Date.now()+s*1e3,p:0};try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}drawRT()}
function rtP(){if(RT){RT.p=!RT.p;if(!RT.p)RT.end=Date.now()+RT.left*1e3;drawRT()}}
function rtA(d){if(RT){RT.left=Math.max(1,RT.left+d);RT.end=Date.now()+RT.left*1e3;drawRT()}}
function drawRT(){const r=$('#rt');r.style.display=RT?'flex':'none';if(RT){$('#rtt').textContent=mmss(RT.left);$('#rtp').textContent=RT.p?'▶':'⏸'}rtKeep()}
// 06-12-2026 (Telmo: «fechei a app e o tempo de descanso desapareceu»): o descanso fica guardado no treino em curso
// (W.rt, campo novo e opcional; nunca passa para o histórico) e volta ao abrir a app, a contar pela hora certa.
// Só grava quando muda (começar, pausa, ±15, fechar, acabar), não a cada segundo.
let RTK='';function rtKeep(){if(!W)return;const k=RT?(RT.p?'p'+RT.left:'e'+RT.end):'';if(k===RTK)return;RTK=k;if(RT)W.rt={end:RT.end,left:RT.left,p:RT.p?1:0};else delete W.rt;try{save()}catch(e){}}
function rtLoad(){try{const r=W&&W.rt;if(!r)return;if(r.p&&+r.left>0)RT={left:+r.left,end:0,p:1};else if(+r.end>Date.now())RT={left:Math.ceil((r.end-Date.now())/1e3),end:+r.end,p:0};RTK=RT?(RT.p?'p'+RT.left:'e'+RT.end):'';if(!RT)delete W.rt}catch(e){}}
let AC=null;function beep(){try{navigator.vibrate&&navigator.vibrate([200,100,200]);const c=AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(c.state=='suspended')c.resume();const o=c.createOscillator();o.connect(c.destination);o.frequency.value=880;o.start();o.stop(c.currentTime+.4)}catch(e){}}
const tickRT=()=>{if(RT&&!RT.p){RT.left=Math.max(0,Math.ceil((RT.end-Date.now())/1e3));if(RT.left<=0){RT=null;beep()}drawRT()}};setInterval(tickRT,500);document.addEventListener('visibilitychange',tickRT);
function openPK(cb){PK={cb,sel:[],q:'',g:'',mk:null};drawPK()}
function closePK(){PK=null;$('#pk').style.display='none'}
function donePK(){const c=PK.cb,l=PK.sel;closePK();c(l)}
function togPK(n){const i=PK.sel.indexOf(n);i<0?PK.sel.push(n):PK.sel.splice(i,1);listPK()}
function saveEx(){const m=PK.mk,n=m.n.trim();if(!n)return;const old=S.custom.find(c=>c.n==n);if(old&&old.hid){delete old.hid}else if(!EXM.has(n)&&!old)S.custom.push({n,g:m.g,t:m.t});if(!PK.sel.includes(n))PK.sel.push(n);PK.mk=null;save();drawPK()}
function drawPK(){const p=$('#pk'),m=PK.mk;p.style.display='block';
p.innerHTML=`<div class="w" style="padding-bottom:0"><div style="display:flex;align-items:center;gap:6px"><h1 style="flex:1">${x('ex')}</h1>${m?'':`<button class="btn alt sm" onclick="PK.mk={n:PK.q.trim(),g:PK.g||'Peito',t:'wr'};drawPK()">${x('ce')}</button>`}<button class="btn red" onclick="closePK()">✕</button></div>`+
(m?`<div class="card"><h2>${x('nm')}</h2><input value="${esc(m.n)}" oninput="PK.mk.n=this.value"><h2 style="margin-top:12px">${x('mg')}</h2><select onchange="PK.mk.g=this.value">${Object.keys(LIB).map(g=>`<option value="${g}" ${m.g==g?'selected':''}>${gn(g)}</option>`).join('')}</select><h2 style="margin-top:12px">${x('ty')}</h2><select onchange="PK.mk.t=this.value">${Object.keys(FT).map(t=>`<option value="${t}" ${m.t==t?'selected':''}>${x(t)}</option>`).join('')}</select><button class="btn full" onclick="saveEx()">${x('sv')}</button><button class="btn red full" onclick="PK.mk=null;drawPK()">${x('cn')}</button></div>`
:`<input id="pq" placeholder="${x('sx')}" oninput="PK.q=this.value;listPK()"><div class="chips">${['',...Object.keys(LIB)].map(g=>`<button class="chip ${PK.g===g?'on':''}" onclick="PK.g=this.dataset.g;drawPK()" data-g="${g}">${g?gn(g):x('al')}</button>`).join('')}</div><div id="pl"></div><div class="pkf"><button class="btn" style="width:100%" id="pb" onclick="donePK()"></button></div>`)+`</div>`;
if(!m){$('#pq').value=PK.q;listPK()}}
// pesquisa tolerante (02-12-2026): ignora hífens, pontos e espaços («pushup», «push up» e «push-up» dão o mesmo) e aceita as palavras por qualquer ordem
const nxs=s=>norm(String(s||'')).replace(/[^a-z0-9]+/g,' ').trim(),exMatch=(t,q)=>{if(!q)return true;const h=nxs(t);return h.replace(/ /g,'').includes(q.replace(/ /g,''))||q.split(' ').every(w=>h.includes(w))};
function listPK(){const q=nxs(PK.q);let last='';const all=[...EX,...S.custom.filter(c=>!c.hid).map(c=>({...c,c:1}))].filter(e=>(!PK.g||e.g===PK.g)&&exMatch(e.n+' '+xn(e.n)+' '+(EN[e.n]||''),q)).sort((a,b)=>xn(a.n).localeCompare(xn(b.n),L));
$('#pl').innerHTML=all.map(e=>{const l=xn(e.n)[0].toUpperCase(),h=l!==last?`<h2 style="margin-top:12px">${last=l}</h2>`:'';return h+`<label class="row"><input type="checkbox" ${PK.sel.includes(e.n)?'checked':''} data-n="${esc(e.n)}" onchange="togPK(this.dataset.n)"><span class="grow">${e.c?'★ ':''}${esc(xn(e.n))}<div class="mut">${esc(exEquip(e.n))} · ${x(e.t)}</div></span><span class="mut">${gn(e.g)}</span></label>`}).join('');
$('#pb').textContent=`${x('add')} (${PK.sel.length})`}
