// ===== Testadores: reportar problemas, erros guardados e guia de início (30-11-2026) =====
// • Erros da app (JavaScript) ficam guardados no aparelho (chave appgym_errs, fora dos dados, máx. 15) e vão junto com o reporte.
// • «Reportar um problema» (Definições → Conta): mensagem + tipo (erro/ideia/outro) + informação técnica (versão, aparelho,
//   ecrã, últimos erros). Vai para a tabela app_feedback pela função send_feedback (ver supabase/schema.sql). Só a pessoa e o admin leem.
//   Sem conta: dá para copiar o texto e enviar por mensagem.
// • O admin vê os reportes na aba Alunos (marcar como visto/resolvido ou apagar).
// • Guia de início: aparece uma vez no primeiro arranque (chave appgym_guide) e fica em Definições → Conta.
let ERRS=[];try{ERRS=JSON.parse(localStorage.getItem('appgym_errs')||'[]')||[]}catch(e){}
function errLog(m,src){try{ERRS.push({t:new Date().toISOString(),m:String(m).slice(0,300),s:String(src||'').slice(0,120),tab:typeof tab!='undefined'?tab:''});ERRS=ERRS.slice(-15);localStorage.setItem('appgym_errs',JSON.stringify(ERRS))}catch(e){}}
addEventListener('error',e=>errLog(e.message,(e.filename||'').split('/').pop()+':'+e.lineno));
addEventListener('unhandledrejection',e=>{const r=e.reason;errLog('promise: '+(r&&(r.message||r.error_description)||r),'')});
async function appVer(){try{const k=await caches.keys();return k.filter(z=>z.startsWith('appgym-')).sort().pop()||'?'}catch(e){return '?'}}
async function fbInfo(){return{v:await appVer(),ua:navigator.userAgent.slice(0,200),app:!!(matchMedia('(display-mode: standalone)').matches||navigator.standalone),scr:innerWidth+'×'+innerHeight,lang:L,tab:typeof tab!='undefined'?tab:'',
email:CU&&CU.email||'',name:String(S.set.name||'').slice(0,60),n:{treinos:S.workouts.length,dias_comida:Object.keys(S.nlog||{}).length,alimentos:S.cfoods.length},errs:ERRS.slice(-10),at:new Date().toISOString()}}
let FB=null;
function fbCard(){return `<div class="card"><h2>🧪 ${x('fb_t')}</h2><div class="mut" style="margin-bottom:8px">${x('fb_h')}</div>
<button class="btn full" onclick="openFB()">🐞 ${x('fb_b')}</button><button class="btn alt full" onclick="openGuide()">📖 ${x('gd_b')}</button>${ERRS.length?`<div class="mut" style="font-size:12px;margin-top:6px">${x('fb_errs').replace('{n}',ERRS.length)}</div>`:''}<div class="mut" id="fbv" style="font-size:12px;margin-top:6px"></div></div>`}
// versão instalada (01-12-2026): ajuda a saber se o telemóvel já tem a atualização
function fbVer(){appVer().then(v=>{const e=$('#fbv');if(e)e.textContent=x('fb_ver')+': '+v})}
function fbBox(){let p=$('#fbx');if(!p){p=document.createElement('div');p.id='fbx';p.className='ovl';document.body.appendChild(p)}p.style.display='block';return p}
function openFB(){FB={k:'bug',m:'',inf:1,st:''};drawFB()}
function closeFB(){FB=null;const p=$('#fbx');if(p)p.style.display='none'}
function drawFB(){const p=fbBox(),f=FB;p.innerHTML=`<div class="w" style="padding-bottom:40px"><div style="display:flex;align-items:center"><h1 style="flex:1">🐞 ${x('fb_b')}</h1><button class="btn red" onclick="closeFB()">✕</button></div>
<div class="card"><div class="seg">${[['bug','fb_k1'],['idea','fb_k2'],['other','fb_k3']].map(([k,l])=>`<button class="${f.k==k?'on':''}" onclick="FB.k='${k}';FB.m=$('#fbm').value;drawFB()">${x(l)}</button>`).join('')}</div>
<textarea id="fbm" rows="7" maxlength="2000" placeholder="${x(f.k=='bug'?'fb_ph1':'fb_ph2')}" oninput="FB.m=this.value" style="width:100%;margin-top:12px;font:inherit;font-size:16px;color:var(--tx);background:var(--bg);border:1px solid var(--bd);border-radius:12px;padding:10px;resize:vertical">${esc(f.m)}</textarea>
<label class="row" style="border:0"><input type="checkbox" ${f.inf?'checked':''} onchange="FB.inf=this.checked?1:0" style="width:auto"><span class="grow">${x('fb_inf')}</span></label>
${CU&&SB?`<button class="btn ar full" onclick="sendFB()" ${f.st=='send'?'disabled':''}>${f.st=='send'?x('fb_sending'):'📨 '+x('fb_send')}</button>`:`<div class="mut" style="margin:6px 0">${x('fb_noacc')}</div>`}
<button class="btn alt full" onclick="copyFB()">📋 ${x('fb_copy')}</button>${f.st=='ok'?`<div class="mut" style="color:#2fbf71;margin-top:8px">✓ ${x('fb_ok')}</div>`:f.st=='err'?`<div class="mut" style="color:#ff5a52;margin-top:8px">${x('fb_err')}</div>`:''}</div></div>`}
async function sendFB(){const m=(FB.m||'').trim();if(!m)return alert(x('fb_empty'));FB.st='send';drawFB();
try{const {error}=await SB.rpc('send_feedback',{p_kind:FB.k,p_msg:m,p_info:FB.inf?await fbInfo():{}});if(error)throw error;FB={k:'bug',m:'',inf:1,st:'ok'};ERRS=[];try{localStorage.removeItem('appgym_errs')}catch(e){}}catch(e){FB.st='err'}drawFB()}
async function copyFB(){const m=(FB.m||'').trim();const t=`[App Gym · ${x(FB.k=='bug'?'fb_k1':FB.k=='idea'?'fb_k2':'fb_k3')}]\n${m}\n\n${FB.inf?JSON.stringify(await fbInfo()):''}`;try{await navigator.clipboard.writeText(t);alert(x('fb_copied'))}catch(e){prompt(x('fb_copy'),t)}}
// --- admin: reportes recebidos (aba Alunos) ---
let FBA=null;
async function fbAdmLoad(){try{const {data,error}=await SB.from('app_feedback').select('id,kind,msg,info,status,created_at').order('created_at',{ascending:false}).limit(100);if(error)throw error;FBA=data||[]}catch(e){FBA=[]}if(tab=='alunos')R()}
// estados: new (novo), seen (visto, à espera), later (adiado: não dá agora), done (resolvido). Só os novos vão para «Copiar para o Claude».
const FBST={new:['🆕 novo','🆕 new'],seen:['👀 visto','👀 seen'],later:['⏸ adiado','⏸ postponed'],done:['✓ resolvido','✓ done']};
function fbAdmCard(){if(FBA===null){setTimeout(fbAdmLoad,0);return ''}const nw=FBA.filter(r=>r.status=='new').length,ord={new:0,seen:1,later:2,done:3};FBA.sort((a,b)=>(ord[a.status]-ord[b.status])||(a.created_at<b.created_at?1:-1));
return `<div class="card"><h2>🐞 ${x('fb_adm')}<span class="cnt">${nw}</span></h2>${FBA.some(r=>r.status=='new')?`<button class="btn alt full" onclick="fbAdmCopy()">📋 ${x('fb_cc')}</button><div class="mut" style="font-size:12px;margin:-2px 0 8px">${x('fb_cch')}</div>`:''}${FBA.map(r=>{const i=r.info||{};return `<div class="pre" style="${r.status=='done'||r.status=='later'?'opacity:.55':''}"><div class="mut" style="font-size:12px">#${+r.id} · <b>${esc(lx(FBST[r.status]||[r.status,r.status]))}</b> · ${r.kind=='bug'?'🐞':r.kind=='idea'?'💡':'💬'} ${esc(new Date(r.created_at).toLocaleString(LC()))} · ${esc(i.name||'')} ${esc(i.email||'')} · ${esc(i.v||'')} · ${i.app?'app':'browser'} · ${esc(i.scr||'')}</div>
<div style="white-space:pre-wrap;margin:6px 0">${esc(r.msg)}</div>${Array.isArray(i.errs)&&i.errs.length?`<details><summary class="mut">${i.errs.length} ${x('fb_jserr')}</summary><div class="mut" style="font-size:12px;white-space:pre-wrap">${i.errs.map(e=>esc((e.t||'').slice(5,16)+' '+e.m+' '+(e.s||''))).join('\n')}</div></details>`:''}
<div style="display:flex;gap:8px;margin-top:8px">${r.status!='done'?`<button class="btn ar sm" style="flex:1" onclick="fbAdm(${+r.id},'done')">✓ ${x('fb_done')}</button>`:''}${r.status!='later'&&r.status!='done'?`<button class="btn alt sm" style="flex:1" onclick="fbAdm(${+r.id},'later')">⏸ ${x('fb_later')}</button>`:''}${r.status=='done'||r.status=='later'?`<button class="btn alt sm" style="flex:1" onclick="fbAdm(${+r.id},'new')">↺ ${x('fb_reopen')}</button>`:''}<button class="btn red sm" onclick="fbAdm(${+r.id},'delete')">🗑</button></div></div>`}).join('')||`<div class="mut">${x('fb_none')}</div>`}</div>`}
// 03-12-2026: copiar os reportes por resolver num texto só, para colar numa sessão do Claude Code no telemóvel (a nuvem não lê o Supabase)
function fbAdmText(){const l=FBA.filter(r=>r.status=='new').slice().reverse();return `Reportes novos da App Gym (${l.length}). Depois de corrigir, diz-me os números para eu os marcar como resolvidos.\n\n`+l.map(r=>{const i=r.info||{};
return `#${r.id} · ${r.kind} · ${r.status} · ${String(r.created_at).slice(0,16).replace('T',' ')} · ${i.name||''} · ${i.v||''} · ${i.app?'app':'browser'} · ${i.scr||''}\n${r.msg}${Array.isArray(i.errs)&&i.errs.length?'\nErros: '+i.errs.map(e=>(e.t||'').slice(5,16)+' '+e.m+' '+(e.s||'')).join(' | '):''}`}).join('\n\n---\n\n')}
async function fbAdmCopy(){const t=fbAdmText();try{await navigator.clipboard.writeText(t);alert(x('fb_ccok'))}catch(e){prompt(x('fb_cc'),t)}}
async function fbAdm(id,st){if(st=='delete'&&!confirm(x('fb_delq')))return;try{await SB.rpc('admin_feedback',{p_id:id,p_status:st})}catch(e){}fbAdmLoad()}
// --- guia de início ---
function openGuide(){const p=fbBox();try{localStorage.setItem('appgym_guide','1')}catch(e){}
p.innerHTML=`<div class="w" style="padding-bottom:40px"><div style="display:flex;align-items:center"><h1 style="flex:1">📖 ${x('gd_t')}</h1><button class="btn red" onclick="closeFB()">✕</button></div>
${GUIDE[L=='en'?1:0].map(([e,t,d])=>`<div class="card"><h2>${e} ${t}</h2><div class="mut" style="font-size:15px;line-height:1.45">${d}</div></div>`).join('')}
<button class="btn ar full" onclick="closeFB()">${x('gd_ok')}</button></div>`}
const GUIDE=[[
['📲','Instalar no telemóvel','<b>iPhone:</b> abre o link no <b>Safari</b> → botão Partilhar (□↑) → <b>Adicionar ao ecrã principal</b>. Abre sempre pelo ícone (fica como uma app e funciona sem rede).<br><b>Android:</b> abre no Chrome → menu ⋮ → <b>Instalar app</b>.'],
['☁️','Criar conta (os teus dados ficam guardados)','⚙️ (canto de cima, no Perfil) → <b>Conta</b> → escreve email e palavra-passe (8+ caracteres) → <b>Criar conta</b> → escreve o <b>código de 6 dígitos</b> que chega por email e já estás dentro. A partir daí tudo fica na nuvem e volta se mudares de telemóvel.'],
['👤','Pôr os teus dados','⚙️ → <b>Corpo</b> (sexo, idade, altura, peso, objetivo) e <b>Atividade</b> (passos, treinos, cardio). A app calcula as calorias e macros para ti. Carrega em <b>Guardar</b>.'],
['🍽️','Registar comida','<b>Nutrição</b> → ＋ na refeição → escreve o que comeste (ex.: «frango», «big mac», «leite mimosa»): aparece tudo numa lista (lista da app, fast food, comunidade e marcas). Ou ▦ para ler o código de barras. Desliza um alimento para a esquerda para o apagar.'],
['🏋️','Treinar','<b>Treino</b> → ▶ Começar uma rotina (ou treino livre) → em cada série põe kg e reps e carrega no ✓. No cardio (corrida, escadas…) aparecem campos próprios: pace, andares, FC. Desliza uma rotina ou treino para a esquerda para apagar.'],
['✅','Hábitos e Hoje','<b>Hábitos</b>: cria os teus (diários ou x vezes por semana). <b>Hoje</b> mostra o dia todo: hábitos, calorias, treino.'],
['🐞','Encontraste um erro?','⚙️ → <b>Conta</b> → <b>Reportar um problema</b>. Diz o que fizeste, o que esperavas e o que aconteceu. A app junta sozinha a versão e os últimos erros. Ideias também são bem-vindas!']],
[['📲','Install on your phone','<b>iPhone:</b> open the link in <b>Safari</b> → Share (□↑) → <b>Add to Home Screen</b>.<br><b>Android:</b> open in Chrome → ⋮ → <b>Install app</b>.'],
['☁️','Create an account','⚙️ (top of Profile) → <b>Account</b> → email and password → <b>Create account</b> → confirm by email → <b>Sign in</b>. Your data is then saved in the cloud.'],
['👤','Your details','⚙️ → <b>Body</b> and <b>Activity</b>. The app works out your calories and macros. Tap <b>Save</b>.'],
['🍽️','Log food','<b>Nutrition</b> → ＋ → type what you ate: everything shows in one list. Or ▦ to scan a barcode. Swipe a food left to delete it.'],
['🏋️','Train','<b>Workout</b> → ▶ Start → enter kg and reps and tap ✓. Cardio has its own fields (pace, floors, HR). Swipe left to delete.'],
['✅','Habits and Today','Create your habits; <b>Today</b> shows your whole day.'],
['🐞','Found a bug?','⚙️ → <b>Account</b> → <b>Report a problem</b>. Say what you did, what you expected and what happened.']]];
// primeiro arranque: mostra o guia uma vez (só a quem ainda não tem dados)
setTimeout(()=>{try{if(!localStorage.getItem('appgym_guide')&&typeof FRESH!='undefined'&&FRESH)openGuide()}catch(e){}},800);
Object.assign(D,{fb_t:['Testar a app','Testing the app'],fb_h:['Encontraste um erro ou tens uma ideia? Conta-nos: ajuda a melhorar a app para toda a gente.','Found a bug or have an idea? Tell us: it helps improve the app for everyone.'],fb_b:['Reportar um problema ou ideia','Report a problem or idea'],
fb_k1:['🐞 Erro','🐞 Bug'],fb_k2:['💡 Ideia','💡 Idea'],fb_k3:['💬 Outro','💬 Other'],fb_ph1:['O que fizeste? O que esperavas? O que aconteceu? (ex.: «Na Nutrição carreguei em ＋ no Almoço, escrevi arroz e a lista ficou vazia»)','What did you do? What did you expect? What happened?'],fb_ph2:['Escreve a tua ideia ou comentário…','Write your idea or comment…'],
fb_inf:['Juntar informação técnica (versão, aparelho, últimos erros). Não envia os teus treinos nem a tua comida.','Include technical info (version, device, recent errors). Your workouts and food are not sent.'],fb_ver:['Versão da app','App version'],fb_send:['Enviar','Send'],fb_sending:['A enviar…','Sending…'],fb_ok:['Enviado. Obrigado!','Sent. Thank you!'],fb_err:['Não foi possível enviar (sem rede?). Tenta outra vez ou copia o texto.','Could not send (offline?). Try again or copy the text.'],
fb_empty:['Escreve primeiro o que aconteceu.','Write what happened first.'],fb_noacc:['Para enviar daqui precisas de conta (⚙️ → Conta). Também podes copiar o texto e mandá-lo por mensagem.','To send from here you need an account. You can also copy the text and send it by message.'],fb_copy:['Copiar texto','Copy text'],fb_copied:['Copiado. Cola numa mensagem para quem te deu a app.','Copied. Paste it in a message to whoever gave you the app.'],
fb_errs:['A app registou {n} erro(s) técnico(s) neste aparelho; vão junto no próximo reporte.','The app logged {n} technical error(s) on this device; they go with your next report.'],fb_adm:['Reportes dos testadores','Tester reports'],fb_cc:['Copiar os novos para o Claude','Copy new reports for Claude'],fb_later:['Adiar','Postpone'],fb_reopen:['Reabrir','Reopen'],fb_cch:['Só os 🆕 novos (os vistos, adiados e resolvidos ficam de fora). Cola o texto numa sessão do Claude Code (app Claude → Code → app-gym).','Only 🆕 new ones (seen, postponed and done are left out). Paste it into a Claude Code session (Claude app → Code → app-gym).'],fb_ccok:['Copiado. Cola na sessão do Claude Code.','Copied. Paste it into the Claude Code session.'],fb_jserr:['erros técnicos','technical errors'],fb_done:['Resolvido','Done'],fb_none:['Ainda sem reportes.','No reports yet.'],fb_delq:['Apagar este reporte?','Delete this report?'],
gd_b:['Guia de início','Getting started'],gd_t:['Como começar','Getting started'],gd_ok:['Percebi, vamos lá!','Got it!']});
