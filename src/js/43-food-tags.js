// ===== Etiquetas nos alimentos criados por mim (06-12-2026, pedido do Telmo: «McDonald's», marcas…) =====
// Campo novo e opcional `tg` (texto, até 30 letras) em S.cfoods. Escolhe-se no formulário de criar/corrigir (com as etiquetas
// já usadas para tocar), aparece por baixo do nome, a pesquisa encontra pela etiqueta e a aba «Os meus» filtra por ela.
const tgClean=v=>String(v||'').trim().replace(/\s+/g,' ').slice(0,30);
// «Os meus» = só os que a pessoa criou à mão (sem `src`) ou corrigiu (`my:1`). Os que vêm do código de barras,
// da pesquisa online, do USDA, da base partilhada ou do PT ficam guardados à mesma (pesquisa, recentes, favoritos), mas não aparecem aqui.
const cfMine=f=>f&&!f.hid&&(!f.src||f.my);
const tgAll=()=>{const c={};S.cfoods.forEach(f=>{if(f.tg&&cfMine(f))c[f.tg]=(c[f.tg]||0)+1});return Object.keys(c).sort((a,b)=>c[b]-c[a]||a.localeCompare(b,L))};
// 08-12-2026 (Telmo: «deve dar para selecionar as etiquetas existentes ao criar os alimentos»): além das minhas, as que pus noutros
// alimentos (S.ftg) e as marcas que a app já tem (gelados, fast food); ao escrever, a lista filtra-se.
let TGX=null;const tgBrands=()=>TGX||(TGX=(()=>{const c={};FOODS.forEach(f=>{const t=f.tg||(f.c=='Fast food'?(f.n.match(/\(([^()]+)\)$/)||['',''])[1]:'');if(t)c[t]=(c[t]||0)+1});return Object.keys(c).sort((a,b)=>c[b]-c[a])})());
const tgPick=()=>[...new Set([...tgAll(),...Object.values(S.ftg||{}),...tgBrands()])];
function tgFilt(v){const q=norm(String(v||'')),w=$('#tgch');if(!w)return;w.querySelectorAll('.chip').forEach(b=>{const t=b.dataset.t;b.style.display=!q||norm(t).includes(q)?'':'none';b.classList.toggle('on',t===FS.mk.tg)})}
function tgField(m){const all=tgPick();return `<h2 style="margin-top:12px">🏷️ ${x('tg_t')}</h2><input id="mktg" value="${esc(m.tg||'')}" placeholder="${x('tg_ph')}" maxlength="30" oninput="FS.mk.tg=this.value;tgFilt(this.value)">
${all.length?`<div class="chips" id="tgch" style="margin-top:6px">${all.map(t=>`<button class="chip${m.tg===t?' on':''}" data-t="${esc(t)}" onclick="FS.mk.tg=FS.mk.tg===this.dataset.t?'':this.dataset.t;const e=$('#mktg');if(e)e.value=FS.mk.tg;this.parentNode.querySelectorAll('.chip').forEach(b=>b.classList.toggle('on',b.dataset.t===FS.mk.tg))">${esc(t)}</button>`).join('')}</div>`:''}
<div class="mut" style="font-size:13px;margin-top:4px">${x('tg_h')}</div>`}
function tgChips(){const all=tgAll();if(!all.length)return'';if(FS.tgf&&!all.includes(FS.tgf))FS.tgf='';
return `<div class="chips" style="margin:10px 0 0">${[['',x('tg_all')],...all.map(t=>[t,'🏷️ '+t])].map(([t,l])=>`<button class="chip${(FS.tgf||'')===t?' on':''}" data-t="${esc(t)}" onclick="FS.tgf=this.dataset.t;drawFD()">${esc(l)}</button>`).join('')}</div>`}
Object.assign(D,{tg_t:['Etiqueta / marca','Tag / brand'],tg_ph:['ex.: McDonald\'s, Continente, Pingo Doce','e.g. McDonald\'s, Tesco, Lidl'],tg_h:['Opcional. Serve para encontrar e arrumar os teus alimentos.','Optional. Helps you find and sort your foods.'],tg_all:['Todos','All']});
