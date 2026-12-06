// ===== Lembretes por notificação (03-12-2026, pedido do Telmo) =====
// Definições → Geral → «🔔 Lembretes». Funcionam com a app FECHADA: quem os envia é o servidor (Edge Function «reminders»,
// corre a cada minuto; ver supabase/reminders.sql e supabase/functions/reminders/index.ts).
// S.rem = [{id, k (tipo), m (texto), t:'HH:MM', d:[dias 0=dom..6=sáb], on:1|0}] (campo novo; vai para a nuvem com o resto dos dados).
// Cada aparelho que liga as notificações fica em push_subs (precisa de conta, porque o servidor lê os lembretes da conta).
// iPhone: só com a app adicionada ao ecrã principal (Safari → Partilhar → Adicionar ao ecrã principal), iOS 16.4 ou mais recente.
const RPRE=[['wk','🏋️',['Hora de treinar','Time to train'],'18:00',[1,3,5]],['bf','🍳',['Regista o pequeno-almoço','Log your breakfast'],'09:30',[]],
['lu','🥗',['Regista o almoço','Log your lunch'],'13:30',[]],['di','🍽️',['Regista o jantar','Log your dinner'],'21:00',[]],['wa','💧',['Bebe água','Drink water'],'11:00',[]],
['wt','⚖️',['Pesa-te hoje','Weigh yourself today'],'08:00',[1]],['hb','✅',['Marca os hábitos de hoje','Tick today’s habits'],'22:00',[]],['cu','🔔',['Lembrete','Reminder'],'12:00',[]]];
let RMS=null; // estado do ecrã: {st: estado das notificações neste aparelho, busy, msg, add}
const rmFnUrl=()=>window.APPGYM_CLOUD&&APPGYM_CLOUD.url?APPGYM_CLOUD.url+'/functions/v1/reminders':'';
const rmIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
const rmStandalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const rmCan=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function remCard(){const on=(S.rem||[]).filter(r=>r.on!==0).length;return `<div class="card" style="cursor:pointer" onclick="openRM()"><div style="display:flex;align-items:center;gap:10px"><span style="font-size:22px">🔔</span><div class="grow"><b>${x('rm_t')}</b><div class="mut">${on?on+' '+x('rm_act'):x('rm_none0')}</div></div><span class="mut" style="font-size:22px">›</span></div></div>`}
async function rmState(){if(!rmCan())return rmIOS()&&!rmStandalone()?'ios':'no';if(rmIOS()&&!rmStandalone())return'ios';if(Notification.permission=='denied')return'denied';
try{const r=await navigator.serviceWorker.getRegistration();const s=r&&await r.pushManager.getSubscription();return s?'on':'off'}catch(e){return'off'}}
async function openRM(){RMS={st:'…',busy:0,msg:'',add:0};drawRM();RMS.st=await rmState();if(RMS)drawRM()}
function closeRM(){RMS=null;$('#rmd').style.display='none';if(ST)drawST()}
const rmDays=()=>(L=='en'?['S','M','T','W','T','F','S']:['D','S','T','Q','Q','S','S']);
function drawRM(){if(!RMS)return;let p=$('#rmd');if(!p){p=document.createElement('div');p.id='rmd';document.body.appendChild(p)}p.style.display='block';
const st=RMS.st,acc=typeof CU!='undefined'&&CU;
const stBox=st=='on'?`<div class="mprow"><span class="grow">✅ <b>${x('rm_on')}</b></span></div><div style="display:flex;gap:8px;margin-top:8px"><button class="btn alt" style="flex:1" ${RMS.busy?'disabled':''} onclick="rmTest()">${x('rm_test')}</button><button class="btn alt" style="flex:1" ${RMS.busy?'disabled':''} onclick="rmOff()">${x('rm_off')}</button></div>`
:st=='ios'?`<div>📱 ${x('rm_ios')}</div>`:st=='no'?`<div>${x('rm_no')}</div>`:st=='denied'?`<div>🚫 ${x('rm_den')}</div>`
:!acc?`<div>☁️ ${x('rm_acc')}</div><button class="btn alt full" style="margin-top:8px" onclick="closeRM();openST('conta')">${x('rm_go')}</button>`
:st=='off'?`<div class="mut">${x('rm_offh')}</div><button class="btn ar full" style="margin-top:8px" ${RMS.busy?'disabled':''} onclick="rmOn()">🔔 ${x('rm_en')}</button>`:'<div class="mut">…</div>';
const rows=(S.rem||[]).map((r,i)=>{const pr=RPRE.find(z=>z[0]==r.k)||RPRE[7];return `<div class="card rmrow ${r.on===0?'off':''}"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:20px">${pr[1]}</span><input class="grow" value="${esc(r.m||'')}" placeholder="${esc(lx(pr[2]))}" onchange="rmSet(${i},'m',this.value)" style="margin:0"><label class="tgl"><input type="checkbox" ${r.on!==0?'checked':''} onchange="rmSet(${i},'on',this.checked?1:0)"><i></i></label></div>
<div style="display:flex;align-items:center;gap:8px;margin-top:8px"><input type="time" value="${esc(r.t)}" onchange="rmSet(${i},'t',this.value)" style="width:auto;margin:0;font-weight:700"><div class="rmd grow">${[1,2,3,4,5,6,0].map(d=>`<button class="${!r.d.length||r.d.includes(d)?'on':''}" onclick="rmDay(${i},${d})">${rmDays()[d]}</button>`).join('')}</div><button class="ibtn s" aria-label="${x('dl')}" onclick="rmDel(${i})">🗑</button></div>
${r.k=='wk'?`<div class="mut" style="font-size:13px;margin-top:6px">${x('rm_wkh')}</div>`:''}</div>`}).join('');
p.innerHTML=`<div class="w" style="padding-bottom:40px"><div style="display:flex;align-items:center;gap:6px"><h1 style="flex:1">🔔 ${x('rm_t')}</h1><button class="btn red" onclick="closeRM()">✕</button></div>
<div class="card">${stBox}${RMS.msg?`<div class="mut" style="margin-top:8px">${esc(RMS.msg)}</div>`:''}</div>
${st=='on'&&typeof lvCard=='function'?lvCard():''}
<div class="sh"><span>${x('rm_my')}<span class="cnt">${(S.rem||[]).length}</span></span><button class="lnk" onclick="RMS.add=!RMS.add;drawRM()">＋ ${x('add')}</button></div>
${RMS.add||!(S.rem||[]).length?`<div class="card"><div class="mut" style="margin-bottom:6px">${x('rm_pick')}</div><div class="chips" style="flex-wrap:wrap">${RPRE.map(([k,e,t])=>`<button class="chip" onclick="rmAdd('${k}')">${e} ${esc(lx(t))}</button>`).join('')}</div></div>`:''}
${rows}<div class="mut" style="margin:12px 2px">${x('rm_h')}</div></div>`}
function rmAdd(k){const pr=RPRE.find(z=>z[0]==k);S.rem=S.rem||[];S.rem.push({id:Date.now().toString(36),k,m:lx(pr[2]),t:pr[3],d:pr[4].slice(),on:1});RMS.add=0;save();drawRM()}
// hora e texto: só gravar (redesenhar tirava o foco a meio de escrever a hora)
function rmSet(i,f,v){const r=S.rem[i];if(!r)return;if(f=='t'&&!/^\d\d:\d\d$/.test(v))return;r[f]=v;save();if(f=='on')drawRM()}
// dias: lista vazia = todos os dias
function rmDay(i,d){const r=S.rem[i];if(!r)return;let s=r.d.length?r.d.slice():[0,1,2,3,4,5,6];s=s.includes(d)?s.filter(z=>z!=d):[...s,d];if(!s.length)return;r.d=s.length==7?[]:s.sort();save();drawRM()}
function rmDel(i){const r=S.rem[i];if(!r)return;S.rem.splice(i,1);save();drawRM();if(typeof swToast=='function')swToast({m:x('rm_del'),u(){S.rem.splice(i,0,r);save();drawRM()}})}
const rmKey=b=>{const p='='.repeat((4-b.length%4)%4),r=atob((b+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
async function rmOn(){RMS.busy=1;RMS.msg='';drawRM();try{
const pm=await Notification.requestPermission();if(pm!='granted'){RMS.st=pm=='denied'?'denied':'off';throw new Error(x('rm_den'))}
const pk=(await (await fetch(rmFnUrl()+'?pk=1')).json()).pk;if(!pk)throw new Error('pk');
const reg=await navigator.serviceWorker.ready;let s=await reg.pushManager.getSubscription();if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:rmKey(pk)});
const j=s.toJSON(),{error}=await SB.from('push_subs').upsert({endpoint:j.endpoint,user_id:CU.id,sub:j,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/Lisbon',lang:L,updated_at:new Date().toISOString()});if(error)throw error;
RMS.st='on';if(typeof lvRef=='function')lvRef();if(!(S.rem||[]).length)RMS.add=1;if(typeof cloudPush=="function")cloudPush();RMS.msg=x('rm_ok')}catch(e){RMS.msg=x('rm_err')+' '+(e&&e.message||'')}RMS.busy=0;drawRM()}
async function rmOff(){RMS.busy=1;drawRM();try{const r=await navigator.serviceWorker.getRegistration(),s=r&&await r.pushManager.getSubscription();if(s){await SB.from('push_subs').delete().eq('endpoint',s.endpoint);await s.unsubscribe()}RMS.st='off';RMS.msg=''}catch(e){RMS.msg=x('rm_err')+' '+(e&&e.message||'')}RMS.busy=0;drawRM()}
async function rmTest(){RMS.busy=1;RMS.msg='';drawRM();try{const r=await navigator.serviceWorker.getRegistration(),s=r&&await r.pushManager.getSubscription();
const o=await (await fetch(rmFnUrl(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({test:s&&s.endpoint})})).json();RMS.msg=o.ok?x('rm_sent'):x('rm_err')}catch(e){RMS.msg=x('rm_err')+' '+(e&&e.message||'')}RMS.busy=0;drawRM()}
Object.assign(D,{rm_t:['Lembretes','Reminders'],rm_act:['ativos','active'],rm_none0:['Nenhum lembrete','No reminders'],rm_on:['Notificações ligadas neste aparelho','Notifications are on for this device'],
rm_test:['Enviar um teste','Send a test'],rm_off:['Desligar aqui','Turn off here'],rm_en:['Ligar notificações neste aparelho','Turn on notifications on this device'],
rm_offh:['Para os lembretes chegarem com a app fechada, liga as notificações neste aparelho.','To get reminders with the app closed, turn on notifications on this device.'],
rm_ios:['No iPhone os lembretes só funcionam com a app no ecrã principal: abre-a no Safari → Partilhar → «Adicionar ao ecrã principal», e depois abre a App Gym por esse ícone (iOS 16.4 ou mais recente).','On iPhone, reminders only work with the app on the Home Screen: open it in Safari → Share → “Add to Home Screen”, then open App Gym from that icon (iOS 16.4 or later).'],
rm_no:['Este browser não deixa enviar notificações.','This browser can’t receive notifications.'],rm_den:['As notificações estão bloqueadas para a App Gym. Liga-as nas definições do telemóvel (Definições → Notificações → App Gym).','Notifications are blocked for App Gym. Turn them on in your phone settings (Settings → Notifications → App Gym).'],
rm_acc:['Os lembretes precisam de conta: é o servidor que os envia com a app fechada.','Reminders need an account: the server sends them while the app is closed.'],rm_go:['Entrar na conta','Sign in'],
rm_my:['Os meus lembretes','My reminders'],rm_pick:['Escolhe um lembrete (depois podes mudar o texto, a hora e os dias):','Pick a reminder (you can change the text, time and days afterwards):'],
rm_h:['Os dias marcados são aqueles em que o lembrete toca. Os lembretes ficam na tua conta e valem para todos os aparelhos com as notificações ligadas.','The highlighted days are when the reminder goes off. Reminders are saved in your account and work on every device with notifications on.'],
rm_wkh:['Não toca nos dias em que já treinaste.','Skipped on days you already trained.'],rm_ok:['Pronto! Experimenta «Enviar um teste».','Done! Try “Send a test”.'],rm_err:['Não deu:','Didn’t work:'],rm_sent:['Teste enviado: deve chegar em segundos.','Test sent: it should arrive in seconds.'],rm_del:['Lembrete apagado','Reminder deleted']});
