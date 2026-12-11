function rest(s){RT={left:s,end:Date.now()+s*1e3,p:0};acUnlock();drawRT()}
// Descanso com o tempo exato (06-12-2026, Telmo: «não só de 15 em 15 segundos»): o tempo é um campo onde se escreve.
// «1:30» = 90 s; sem «:» são segundos («45» = 45 s; «130» fica «1:30» pela máscara); vazio ou 0 = off. Máx. 99:59.
const rsSec=v=>{v=String(v||'').trim();if(!v)return 0;const p=v.split(':').map(n=>+n||0);return Math.max(0,Math.min(5999,p.length>1?p[0]*60+p[1]:p[0]))};
const rsInp=(v,on)=>`<input class="rsi" type="text" inputmode="numeric" autocomplete="off" value="${v?mmss(v):''}" placeholder="off" onfocus="this.select()" oninput="tmask(this)" onkeydown="if(event.key=='Enter')this.blur()" onchange="${on}">`;
function rtP(){if(RT){RT.p=!RT.p;if(!RT.p)RT.end=Date.now()+RT.left*1e3;drawRT()}}
function rtA(d){if(RT){RT.left=Math.max(1,RT.left+d);RT.end=Date.now()+RT.left*1e3;drawRT()}}
// tocar no tempo da barra deixa escrever o descanso exato (07-12-2026); enquanto se escreve o tick não mexe no campo
let RTE=0;
function rtEdit(){if(!RT||RTE)return;RTE=1;$('#rtt').innerHTML=`<input id="rti" type="text" inputmode="numeric" autocomplete="off" placeholder="${mmss(RT.left)}" oninput="tmask(this)" onkeydown="if(event.key=='Enter')this.blur()" onblur="rtSet(rsSec(this.value))">`;try{$('#rti').focus()}catch(e){}}
function rtSet(v){RTE=0;if(RT&&v>0){RT.left=v;if(!RT.p)RT.end=Date.now()+v*1e3}drawRT()}
function drawRT(){const r=$('#rt');r.style.display=RT?'flex':'none';if(!RT){RTE=0;const q=document.getElementById('rti');if(q){q.onblur=null;q.blur();$('#rtt').textContent=''}}if(RT){if(!RTE)$('#rtt').textContent=mmss(RT.left);$('#rtp').textContent=RT.p?'▶':'⏸'}rtKeep()}
// 06-12-2026 (Telmo: «fechei a app e o tempo de descanso desapareceu»): o descanso fica guardado no treino em curso
// (W.rt, campo novo e opcional; nunca passa para o histórico) e volta ao abrir a app, a contar pela hora certa.
// Só grava quando muda (começar, pausa, ±15, fechar, acabar), não a cada segundo.
let RTK='';function rtKeep(){if(!W)return;const k=RT?(RT.p?'p'+RT.left:'e'+RT.end):'';if(k===RTK)return;RTK=k;if(RT)W.rt={end:RT.end,left:RT.left,p:RT.p?1:0};else delete W.rt;try{save()}catch(e){}}
function rtLoad(){try{const r=W&&W.rt;if(!r)return;if(r.p&&+r.left>0)RT={left:+r.left,end:0,p:1};else if(+r.end>Date.now())RT={left:Math.ceil((r.end-Date.now())/1e3),end:+r.end,p:0};RTK=RT?(RT.p?'p'+RT.left:'e'+RT.end):'';if(!RT)delete W.rt}catch(e){}}
// Som do descanso (06-12-2026, Telmo: «irrita-me e é muito estourado»): antes era um apito de 880 Hz a volume máximo, que
// começava e parava de repente (o estalo). Agora: ao começar o descanso NÃO toca nada (só prepara o som em silêncio, o iPhone
// exige um toque para o som poder tocar mais tarde); ao acabar, um «ding-dong» suave de duas notas, baixo, com entrada e
// saída gradual. Fora da app quem avisa é a notificação, com o som do iPhone (47-live.js).
let AC=null;
function acUnlock(){try{const c=AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(c.state=='suspended')c.resume();
const g=c.createGain();g.gain.value=0;const o=c.createOscillator();o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.01)}catch(e){}}
function beep(){try{navigator.vibrate&&navigator.vibrate([120,80,120]);const c=AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(c.state=='suspended')c.resume();
const t0=c.currentTime+.02,note=(f,t,v)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);
g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.95)};
note(784,t0,.16);note(1175,t0+.18,.12)}catch(e){}}
const tickRT=()=>{if(RT&&!RT.p){RT.left=Math.max(0,Math.ceil((RT.end-Date.now())/1e3));if(RT.left<=0){const late=Date.now()-RT.end>3000;RT=null;if(!late&&document.visibilityState=='visible')beep()}drawRT()}};setInterval(tickRT,500);document.addEventListener('visibilitychange',tickRT);
function openPK(cb){PK={cb,sel:[],q:'',g:'',mk:null};drawPK()}
function closePK(){PK=null;$('#pk').style.display='none'}
function donePK(){const c=PK.cb,l=PK.sel;closePK();c(l)}
function togPK(n){if(PK.one){PK.sel=[n];return donePK()} // substituir (56-swap-ex.js): um toque escolhe
const i=PK.sel.indexOf(n);i<0?PK.sel.push(n):PK.sel.splice(i,1);listPK()}
function saveEx(){const m=PK.mk,n=m.n.trim();if(!n)return;const old=S.custom.find(c=>c.n==n);if(old&&old.hid){delete old.hid}else if(!EXM.has(n)&&!old)S.custom.push({n,g:m.g,t:m.t});if(PK.one){save();PK.sel=[n];return donePK()}if(!PK.sel.includes(n))PK.sel.push(n);PK.mk=null;save();drawPK()}
function drawPK(){const p=$('#pk'),m=PK.mk;p.style.display='block';p.classList.toggle('one',!!PK.one);
p.innerHTML=`<div class="w" style="padding-bottom:0"><div style="display:flex;align-items:center;gap:6px"><h1 style="flex:1">${PK.one?x('swx_t'):x('ex')}</h1>${m?'':`<button class="btn alt sm" onclick="PK.mk={n:PK.q.trim(),g:PK.g||'Peito',t:'wr'};drawPK()">${x('ce')}</button>`}<button class="btn red" onclick="closePK()">✕</button></div>`+
(m?`<div class="card"><h2>${x('nm')}</h2><input value="${esc(m.n)}" oninput="PK.mk.n=this.value"><h2 style="margin-top:12px">${x('mg')}</h2><select onchange="PK.mk.g=this.value">${Object.keys(LIB).map(g=>`<option value="${g}" ${m.g==g?'selected':''}>${gn(g)}</option>`).join('')}</select><h2 style="margin-top:12px">${x('ty')}</h2><select onchange="PK.mk.t=this.value">${Object.keys(FT).map(t=>`<option value="${t}" ${m.t==t?'selected':''}>${x(t)}</option>`).join('')}</select><button class="btn full" onclick="saveEx()">${x('sv')}</button><button class="btn red full" onclick="PK.mk=null;drawPK()">${x('cn')}</button></div>`
:`<input id="pq" placeholder="${x('sx')}" oninput="PK.q=this.value;listPK()"><div class="chips">${['',...Object.keys(LIB)].map(g=>`<button class="chip ${PK.g===g?'on':''}" onclick="PK.g=this.dataset.g;drawPK()" data-g="${g}">${g?gn(g):x('al')}</button>`).join('')}</div>${PK.one?`<div class="mut" style="margin:4px 2px">⇄ ${esc(xn(PK.cur||''))} → ${x('swx_h')}</div>`:''}<div id="pl"></div>${PK.one?'':`<div class="pkf"><button class="btn" style="width:100%" id="pb" onclick="donePK()"></button></div>`}`)+`</div>`;
if(!m){$('#pq').value=PK.q;listPK()}}
// pesquisa tolerante (02-12-2026): ignora hífens, pontos e espaços («pushup», «push up» e «push-up» dão o mesmo) e aceita as palavras por qualquer ordem
const nxs=s=>norm(String(s||'')).replace(/[^a-z0-9]+/g,' ').trim(),exMatch=(t,q)=>{if(!q)return true;const h=nxs(t);return h.replace(/ /g,'').includes(q.replace(/ /g,''))||q.split(' ').every(w=>h.includes(w))};
function listPK(){const q=nxs(PK.q);let last='';const all=[...EX,...S.custom.filter(c=>!c.hid).map(c=>({...c,c:1}))].filter(e=>(!PK.g||(PK.one&&q)||e.g===PK.g)&&exMatch(e.n+' '+xn(e.n)+' '+(EN[e.n]||''),q)).sort((a,b)=>xn(a.n).localeCompare(xn(b.n),L));
$('#pl').innerHTML=all.map(e=>{const l=xn(e.n)[0].toUpperCase(),h=l!==last?`<h2 style="margin-top:12px">${last=l}</h2>`:'';return h+`<label class="row"><input type="checkbox" ${PK.sel.includes(e.n)?'checked':''} data-n="${esc(e.n)}" onchange="togPK(this.dataset.n)"><span class="grow">${e.c?'★ ':''}${esc(xn(e.n))}<div class="mut">${esc(exEquip(e.n))} · ${x(e.t)}</div></span><span class="mut">${gn(e.g)}</span></label>`}).join('');
const pb=$('#pb');if(pb)pb.textContent=`${x('add')} (${PK.sel.length})`}
