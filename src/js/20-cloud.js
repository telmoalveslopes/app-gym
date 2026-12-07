// ===== Base de dados na nuvem (Supabase) =====
// Cada pessoa tem conta (email + password). Os dados dessa pessoa ficam numa linha da tabela app_data
// (protegida: só o próprio a pode ler/escrever) e há uma cópia por dia na tabela app_backups.
// Funciona sem rede: grava sempre primeiro no aparelho e envia quando houver ligação.
// Configuração: src/config.js (url e chave pública do projeto). Estrutura da base de dados: supabase/schema.sql.
const CC=window.APPGYM_CLOUD||{},CLOUD_ON=!!(CC.url&&CC.key&&window.supabase&&supabase.createClient);
let AMODE='in',AEM='',SB=null,CU=null,CT=null,CBUSY=0,AMSG='',RECOV=0,CBKS=null,ABUSY=0,ACONF=0,AOTP=null; // AOTP: à espera do código do email ('signup' ou 'recovery')
let CMETA={};try{CMETA=JSON.parse(localStorage.getItem(K+'_meta'))||{}}catch(e){}
let SY=CLOUD_ON?'sn':'sl',SYT=CMETA.syncedAt?Date.parse(CMETA.syncedAt):0;
const cmSave=()=>{try{localStorage.setItem(K+'_meta',JSON.stringify(CMETA))}catch(e){}};
if(RECOVERED){CMETA.syncedAt=null;CMETA.dirty=0;cmSave()} // depois de recuperar, a versão da nuvem tem prioridade
function drawSY(){const e=$('#sy');if(e)e.textContent=x(SY)+(SY=='so'&&SYT?' · '+new Date(SYT).toLocaleTimeString(LC(),{hour:'2-digit',minute:'2-digit'}):'')}
const setSY=s=>{SY=s;drawSY()};
// dados vindos da nuvem: substituem os locais sem voltar a ser enviados
function adopt(d){NOQ=1;try{S=d;W=S.W||null;fix();writeLocal()}finally{NOQ=0}R();if(ST)drawST()}
// junta dois estados (b = o mais recente ganha quando há o mesmo registo nos dois)
function mergeS(a,b){const o={...a,...b},byId=(x,y,k)=>{const m=new Map();(x||[]).forEach(e=>m.set(e[k],e));(y||[]).forEach(e=>m.set(e[k],e));return[...m.values()]};
['habits','workouts','routines','tasks'].forEach(k=>o[k]=byId(a[k],b[k],'id'));['cfoods','custom'].forEach(k=>o[k]=byId(a[k],b[k],'n'));o.cmeals=byId(a.cmeals,b.cmeals,'id');o.meals=byId(a.meals,b.meals,'k');
['nlog','mood','wlog','barcodes','exRest','coach','mord','exEq','ftg','fpor'].forEach(k=>o[k]={...(a[k]||{}),...(b[k]||{})});
o.habits.forEach(h=>{const ha=(a.habits||[]).find(y=>y.id===h.id);if(ha)h.done={...(ha.done||{}),...(h.done||{})}});
o.fav=[...new Set([...(Array.isArray(a.fav)?a.fav:[]),...(Array.isArray(b.fav)?b.fav:[])])];o.workouts.sort((p,q)=>p.id-q.id);o.W=b.W||a.W||null;o.set={...(a.set||{}),...(b.set||{})};o.since=[a.since,b.since].filter(Boolean).sort()[0];o._at=Math.max(a._at||0,b._at||0);return o}
const isEmpty=s=>!s.workouts.length&&!Object.keys(s.nlog||{}).length&&!(s.tasks||[]).length&&!Object.keys(s.mood||{}).length&&!s.habits.some(h=>Object.keys(h.done||{}).length);
// volta do link do email: mostra se confirmou ou se o link já não servia
function authUrl(){const h=new URLSearchParams((location.hash||'').slice(1)),q=new URLSearchParams(location.search);
if(h.get('error_code')||q.get('error_code')||h.get('error')||q.get('error')){AMSG=x('e_link');ACONF=1;try{history.replaceState(null,'',location.pathname)}catch(e){}setTimeout(()=>openST('conta'),300)}
else if(h.get('type')=='signup'&&h.get('access_token')){AMSG=x('m_confok');setTimeout(()=>openST('conta'),300)}}
async function cloudInit(){if(!CLOUD_ON){drawSY();return}authUrl();
SB=supabase.createClient(CC.url,CC.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:K+'_auth'}});
SB.auth.onAuthStateChange((ev,ses)=>{CU=ses?ses.user:null;if(ev=='PASSWORD_RECOVERY'){RECOV=1;openST('conta')}
if((ev=='INITIAL_SESSION'||ev=='SIGNED_IN')&&CU)setTimeout(cloudPull,0);if(ev=='INITIAL_SESSION'&&!CU)setSY('sn');if(ev=='SIGNED_OUT')setSY('sn');if(ST)drawST();R()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'){try{const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&!(a.closest&&a.closest('#cqs')))a.blur()}catch(e){}cloudPush()}else if(CU)cloudPull()});
addEventListener('online',()=>{if(CU)cloudPull()});addEventListener('pagehide',()=>cloudPush())}
// chamado por save(): marca alterações e envia passado 1,5 s
function cloudQ(){CMETA.dirty=1;cmSave();if(!CU)return;clearTimeout(CT);setSY('pend');CT=setTimeout(cloudPush,1500)}
async function cloudPush(){if(!CU||!CMETA.dirty)return;if(CBUSY){clearTimeout(CT);CT=setTimeout(cloudPush,1500);return}CBUSY=1;clearTimeout(CT);setSY('sg');
try{const {data:row,error:e1}=await SB.from('app_data').select('updated_at').eq('user_id',CU.id).maybeSingle();if(e1)throw e1;
if(row&&CMETA.syncedAt&&row.updated_at!==CMETA.syncedAt&&Date.parse(row.updated_at)>Date.parse(CMETA.syncedAt)){CBUSY=0;return cloudPull()} // outro aparelho mudou entretanto
const at=new Date(Math.max(S._at||0,Date.now())).toISOString(),dev=(navigator.userAgent||'').slice(0,90);
const {data:up,error:e2}=await SB.from('app_data').upsert({user_id:CU.id,data:S,updated_at:at,device:dev}).select('updated_at').single();if(e2)throw e2;
// cópia do dia: no máximo de 30 em 30 min (antes ia a cada alteração e duplicava o envio; com um ano de dados são ~0,6 MB de cada vez)
let bk=CMETA.bkd!==day()||CMETA.bku!==CU.id||Date.now()-(CMETA.bkt||0)>18e5;if(bk){const {error:e3}=await SB.from('app_backups').upsert({user_id:CU.id,day:day(),data:S});if(e3)bk=false} // falhou: tenta no próximo envio
CMETA={...CMETA,uid:CU.id,syncedAt:up.updated_at,dirty:0,...(bk?{bkd:day(),bku:CU.id,bkt:Date.now()}:{})};cmSave();SYT=Date.now();setSY('so')}
catch(e){setSY(navigator.onLine===false?'off':'er')}finally{CBUSY=0}}
async function cloudPull(){if(!CU||CBUSY)return;CBUSY=1;setSY('sg');let push=0;
try{const {data:row,error}=await SB.from('app_data').select('data,updated_at').eq('user_id',CU.id).maybeSingle();if(error)throw error;
const other=CMETA.uid&&CMETA.uid!==CU.id;
if(!row){ // conta sem dados na nuvem
if(other||(!CMETA.uid&&!isEmpty(S))){if(other&&!confirm(x('useloc'))){LBK.snap('other');adopt(DEF())}}
CMETA.uid=CU.id;CMETA.dirty=1;cmSave();push=1}
else if(other){LBK.snap('other');adopt(row.data);CMETA={uid:CU.id,syncedAt:row.updated_at,dirty:0};cmSave()}
else if(row.updated_at===CMETA.syncedAt){push=!!CMETA.dirty;if(!push){SYT=Date.now();setSY('so')}}
else if(!CMETA.dirty||(!CMETA.uid&&isEmpty(S))){adopt(row.data);CMETA={uid:CU.id,syncedAt:row.updated_at,dirty:0};cmSave();SYT=Date.now();setSY('so')}
else{ // mudou no aparelho e na nuvem: junta tudo (o mais recente ganha nos registos repetidos), guarda cópia do que havia
LBK.snap('merge');const cloudNewer=Date.parse(row.updated_at)>(S._at||0);const m=cloudNewer?mergeS(S,row.data):mergeS(row.data,S);
adopt(m);CMETA={uid:CU.id,syncedAt:row.updated_at,dirty:1};cmSave();push=1}}
catch(e){setSY(navigator.onLine===false?'off':'er')}finally{CBUSY=0}if(push)await cloudPush();if(CU&&typeof coachSync=='function')coachSync()}
// ---- conta ----
const errMsg=e=>{const m=String(e&&e.message||e);return /expired or is invalid|invalid otp|token.*(expired|invalid)/i.test(m)?x('otp_bad'):/invalid login/i.test(m)?x('e_cred'):/not confirmed/i.test(m)?(ACONF=1,x('e_conf')):/rate limit|security purposes|only request/i.test(m)||e&&e.status==429?x('e_rate'):errNice(e)};
// impede toques repetidos enquanto espera pelo servidor (cada email novo anula o link do anterior)
const abusy=async f=>{if(ABUSY)return;const v=aval();ABUSY=1;drawST();const a=$('#aem'),b=$('#apw');if(a)a.value=v.em;if(b)b.value=v.pw;try{await f(v)}catch(e){AMSG=errMsg(e)}finally{const v=aval();ABUSY=0;drawST();const a=$('#aem'),b=$('#apw');if(a&&!a.value)a.value=v.em;if(b&&!b.value)b.value=v.pw}};
const aval=()=>({em:($('#aem')||{}).value||AEM||'',pw:($('#apw')||{}).value||''});
const accIn=()=>abusy(async({em,pw})=>{AMSG='';AEM=em.trim();if(!AEM||!pw){AMSG=x('e_fill');return}const {error}=await SB.auth.signInWithPassword({email:em.trim(),password:pw});if(error)AMSG=errMsg(error)});
const accUp=()=>abusy(async({em,pw})=>{AMSG='';AEM=em.trim();if(!/^\S+@\S+\.\S+$/.test(AEM)){AMSG=x('e_eml');return}{const b=pwBad(pw,AEM);if(b){AMSG=b;return}}const {data,error}=await SB.auth.signUp({email:em.trim(),password:pw,options:{emailRedirectTo:location.origin+location.pathname}});AMSG=error?errMsg(error):'';if(!error&&!data.session){ACONF=1;AOTP='signup'}});
const accResend=()=>{if(AOTP=='recovery')return accReset();abusy(async({em})=>{if(!em.trim()){AMSG=x('eml')+'?';return}const {error}=await SB.auth.resend({type:'signup',email:em.trim(),options:{emailRedirectTo:location.origin+location.pathname}});AMSG=error?errMsg(error):x('m_sent');if(!error)AOTP='signup'});}
const accReset=()=>abusy(async({em})=>{AEM=em.trim();if(!/^\S+@\S+\.\S+$/.test(AEM)){AMSG=x('e_eml');return}const {error}=await SB.auth.resetPasswordForEmail(em.trim(),{redirectTo:location.origin+location.pathname});AMSG=error?errMsg(error):'';if(!error)AOTP='recovery'});
// código que vem no email (6 dígitos, Supabase → Email OTP Length; a app aceita até 10) (funciona dentro da app do ecrã principal, ao contrário do link, que abre no Safari)
const accCode=()=>{const c=(($('#aotp')||{}).value||'').replace(/\D/g,''),ty=AOTP;abusy(async({em})=>{if(!em.trim()){AMSG=x('eml')+'?';return}if(c.length<6){AMSG=x('otp_bad');return}const {error}=await SB.auth.verifyOtp({email:em.trim(),token:c,type:ty});if(error){AMSG=errMsg(error);return}AOTP=null;ACONF=0;if(ty=='recovery'){RECOV=1;AMSG=''}else AMSG=x('otp_ok')})};
async function accNewPw(){const pw=($('#anp')||{}).value||'';{const b=pwBad(pw,CU&&CU.email);if(b){AMSG=b;drawST();return}}const {error}=await SB.auth.updateUser({password:pw});AMSG=error?errMsg(error):x('pwok');if(!error)RECOV=0;drawST()}
async function accOut(){await cloudPush();await SB.auth.signOut();CBKS=null;if(typeof PR!='undefined'){PR=null;CO=null;ADL=null}drawST()}
async function cbkList(){const {data,error}=await SB.from('app_backups').select('day,created_at').eq('user_id',CU.id).order('day',{ascending:false}).limit(30);CBKS=error?[]:data;drawST()}
async function cbkRestore(d){if(!confirm(x('rstq').replace('{d}',d)))return;const {data,error}=await SB.from('app_backups').select('data').eq('user_id',CU.id).eq('day',d).single();if(error||!validS(data.data))return alert(x('bkn'));LBK.snap('restore');adopt(data.data);save()}
function lbkRestore(k){const j=LBK.get(k);if(!j||!confirm(x('rstq').replace('{d}',k.slice(LBK_P.length,LBK_P.length+10))))return;LBK.snap('restore');adopt(j);save()}
function cloudCard(){const lb=LBK.keys().slice(0,7),lbH=lb.length?`<details class="dt"><summary>📱 ${x('lbk')} (${lb.length})</summary>${lb.map(k=>`<div class="row"><span class="grow">${k.slice(LBK_P.length,LBK_P.length+10)}${k.length>LBK_P.length+10?' · '+k.slice(LBK_P.length+11).split('_')[0]:''}</span><button class="btn alt sm" onclick="lbkRestore('${k}')">${x('rsto')}</button></div>`).join('')}</details>`:'';
const msg=AMSG?`<div class="amsg${['otp_ok','m_sent','pwok','m_confok','m_conf'].some(k=>x(k)==AMSG)?' ok':''}">${esc(AMSG)}</div>`:'';
if(!CLOUD_ON)return `<div class="card"><h2>☁️ ${x('acc')}</h2><div class="mut">${x('accoff')}</div>${lbH}</div>`;
if(RECOV)return `<div class="card"><h2>🔑 ${x('newpw')}</h2><input id="anp" type="password" autocomplete="new-password" style="text-align:left" oninput="pwHint(this.value,'anph')"><small id="anph" class="mut">${x('pw_h8')}</small><button class="btn full" onclick="accNewPw()">${x('sv')}</button>${msg}</div>`;
if(!CU)return accForm(msg,lbH);
return `<div class="card"><h2>☁️ ${x('acc')}</h2><div>${x('accin')}: <b>${esc(CU.email||'')}</b></div><div class="mut" id="sy" style="margin-top:6px"></div><button class="btn full" onclick="CMETA.dirty=1;cloudPull()">🔄 ${x('syncnow')}</button>
<details class="dt" ${CBKS?'open':''} ontoggle="if(this.open&&!CBKS)cbkList()"><summary>☁️ ${x('cbk')}</summary>${CBKS?CBKS.map(b=>`<div class="row"><span class="grow">${b.day}</span><button class="btn alt sm" onclick="cbkRestore('${b.day}')">${x('rsto')}</button></div>`).join('')||'<div class="mut">–</div>':`<div class="mut">${x('sg')}</div>`}</details>${lbH}
<button class="btn red full" onclick="accOut()">${x('logout')}</button>${typeof delAccBtn=='function'?delAccBtn():''}${msg}</div>`}
// ecrã de entrar / criar conta, por passos (01-12-2026): separadores «Entrar» | «Criar conta»; depois de criar (ou de pedir nova
// palavra-passe) aparece só o passo do código de 6 dígitos que vai no email. A palavra-passe tem de ter pelo menos 8 caracteres.
const apwT=()=>{const e=$('#apw');if(e)e.type=e.type=='password'?'text':'password'};
function accForm(msg,lbH){const dis=ABUSY?'disabled':'',em=`<label class="afl"><span>${x('eml')}</span><input id="aem" type="email" autocomplete="email" inputmode="email" autocapitalize="off" placeholder="nome@email.com" value="${esc(AEM)}" oninput="AEM=this.value"></label>`,
pw=up=>`<label class="afl"><span>${x('pwd')}</span><div class="apw"><input id="apw" type="password" autocomplete="${up?'new-password':'current-password'}" placeholder="${up?x('pw_ph8'):x('pw_ph')}"${up?` oninput="pwHint(this.value)"`:''}><button type="button" class="ibtn s" onclick="apwT()" aria-label="${x('pw_show')}">👁</button></div>${up?`<small id="apwh">${x('pw_h8')}</small>`:''}</label>`,
lk=(t,f)=>`<button class="lnk" style="color:var(--mut);font-size:14px;margin-top:10px;width:100%" ${dis} onclick="${f}">${t}</button>`;let b;
if(AOTP)b=`<div class="otp" style="margin-top:0"><b>📧 ${x(AOTP=='recovery'?'otp_t2':'otp_t1')}</b><div class="mut" style="margin-top:4px">${AEM?x('otp_sent').replace('{e}','<b style="color:var(--tx)">'+esc(AEM)+'</b>'):x('otp_noem')}</div>
${AEM?`<input id="aem" type="hidden" value="${esc(AEM)}">`:em}<input id="aotp" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="······" onkeydown="if(event.key=='Enter')accCode()"><button class="btn full" ${dis} onclick="accCode()">${x('otp_b')}</button>${msg}
<div class="mut" style="margin-top:8px;font-size:13px">${x('otp_spam')}</div></div>${AEM?lk('✉️ '+x('otp_re'),'accResend()'):''}${lk('← '+x('back'),"AOTP=null;AMSG='';drawST()")}`;
else if(AMODE=='fp')b=`<div class="mut" style="margin-bottom:8px">${x('fp_h')}</div>${em}<button class="btn full" ${dis} onclick="accReset()">${x('fp_b')}</button>${msg}${lk('← '+x('back'),"AMODE='in';AMSG='';drawST()")}`;
else b=`<div class="seg" style="margin-bottom:10px"><button class="${AMODE!='up'?'on':''}" onclick="AMODE='in';AMSG='';drawST()">${x('login')}</button><button class="${AMODE=='up'?'on':''}" onclick="AMODE='up';AMSG='';drawST()">${x('signup')}</button></div>
${AMODE=='up'?`<div class="mut" style="margin-bottom:8px">${x('up_h')}</div>`:''}${em}${pw(AMODE=='up')}
${AMODE=='up'?`<button class="btn full" style="margin-top:12px" ${dis} onclick="accUp()">${ABUSY?'…':x('signup')}</button>${msg}`:`<button class="btn full" style="margin-top:12px" ${dis} onclick="accIn()">${ABUSY?'…':x('login')}</button>${msg}${lk(x('forgot'),"AMODE='fp';AMSG='';drawST()")}${ACONF?lk('✉️ '+x('resend'),'accResend()'):''}`}
${lk('🔢 '+x('otp_have'),"AOTP='signup';AMSG='';drawST()")}`;
return `<div class="card"><h2>☁️ ${x('acc')}</h2>${AOTP||AMODE=='fp'?'':`<div class="mut" style="margin-bottom:10px">${x('acch')}</div>`}${b}${lbH}</div>`}
Object.assign(D,{pw_ph:['A tua palavra-passe','Your password'],pw_ph8:['Mínimo 8 caracteres','At least 8 characters'],pw_h8:['Pelo menos 8 caracteres, com letras e números.','At least 8 characters, with letters and numbers.'],pw_show:['Mostrar','Show'],
up_h:['Escolhe o teu email e uma palavra-passe. A seguir enviamos-te um email com um código de 6 dígitos para confirmar.','Choose your email and a password. Next we email you a 6-digit code to confirm.'],
otp_t1:['Confirma o teu email','Confirm your email'],otp_t2:['Código para a nova palavra-passe','Code for your new password'],otp_sent:['Enviámos um código de 6 dígitos para {e}. Escreve-o aqui (o código é diferente da palavra-passe).','We sent a 6-digit code to {e}. Type it here (the code is not your password).'],
otp_noem:['Escreve o teu email e o código de 6 dígitos que recebeste.','Type your email and the 6-digit code you received.'],
otp_spam:['Não chegou? Vê no Spam/Promoções e espera 1 minuto. Usa sempre o email mais recente.','Not there? Check Spam/Promotions and wait a minute. Always use the latest email.'],otp_re:['Enviar outro código','Send another code'],
fp_h:['Escreve o email da tua conta. Enviamos um código de 6 dígitos para escolheres uma palavra-passe nova.','Type your account email. We will send a 6-digit code to choose a new password.'],fp_b:['Enviar código','Send code'],
e_eml:['Escreve um email válido (ex.: nome@gmail.com).','Type a valid email (e.g. name@gmail.com).'],e_fill:['Escreve o email e a palavra-passe.','Type your email and password.']});
