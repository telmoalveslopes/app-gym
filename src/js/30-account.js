// ===== Apagar a conta (30-11-2026, RGPD) =====
// Definições → Conta → «Apagar conta». Explica o que se apaga, oferece descarregar uma cópia antes, pede para escrever APAGAR.
// No servidor: função delete_my_account (só a própria conta; a conta admin não se apaga por aqui). Em cascata vão os dados,
// as cópias na nuvem, as ligações ao PT e os reportes; os alimentos partilhados na comunidade ficam, sem autor.
// Neste telemóvel: por defeito apaga também os dados locais (pode escolher-se mantê-los, ficam só no aparelho, sem conta).
let DA=null;
const delAccBtn=()=>`<button class="lnk" style="color:#ff5a52;margin-top:12px;width:100%" onclick="openDA()">🗑 ${x('da_b')}</button>`;
function openDA(){DA={loc:1,st:''};drawDA()}
function drawDA(){const p=fbBox(),d=DA;p.innerHTML=`<div class="w" style="padding-bottom:40px"><div style="display:flex;align-items:center"><h1 style="flex:1">🗑 ${x('da_b')}</h1><button class="btn red" onclick="DA=null;closeFB()">✕</button></div>
<div class="card"><div style="line-height:1.5">${x('da_h')}</div><div class="mut" style="margin-top:8px">${esc(CU&&CU.email||'')}</div></div>
<div class="card"><h2>1. ${x('da_s1')}</h2><button class="btn alt full" onclick="bkExp()">💾 ${x('da_exp')}</button></div>
<div class="card"><h2>2. ${x('da_s2')}</h2><label class="row" style="border:0"><input type="checkbox" ${d.loc?'checked':''} onchange="DA.loc=this.checked?1:0" style="width:auto"><span class="grow">${x('da_loc')}</span></label>
<div class="mut" style="margin:10px 0 4px">${x('da_type')}</div><input id="dai" autocomplete="off" autocapitalize="characters" placeholder="${x('da_word')}">
<button class="btn red full" style="margin-top:10px" onclick="doDA()" ${d.st=='go'?'disabled':''}>${d.st=='go'?x('da_going'):'🗑 '+x('da_go')}</button>${d.st&&d.st!='go'?`<div class="mut" style="color:#ff5a52;margin-top:8px">${esc(d.st)}</div>`:''}</div></div>`}
async function doDA(){const w=($('#dai').value||'').trim().toUpperCase();if(w!==x('da_word').toUpperCase())return alert(x('da_wr'));if(!confirm(x('da_q')))return;
DA.st='go';drawDA();try{const {error}=await SB.rpc('delete_my_account');if(error)throw error}catch(e){DA.st=/admin/.test(String(e&&e.message||e))?x('da_adm'):x('da_err');drawDA();return}
try{await SB.auth.signOut()}catch(e){}CU=null;
if(DA.loc){try{Object.keys(localStorage).filter(k=>k.startsWith('appgym')).forEach(k=>localStorage.removeItem(k))}catch(e){}alert(x('da_ok'));location.reload();return}
alert(x('da_ok2'));DA=null;closeFB();if(typeof drawST=='function'&&ST)drawST();R()}
Object.assign(D,{da_b:['Apagar conta','Delete account'],da_h:['Apaga para sempre a tua conta e tudo o que está na nuvem: treinos, alimentação, hábitos, peso, cópias diárias, ligação ao PT e reportes. Os alimentos que partilhaste com a comunidade ficam, mas sem o teu nome. <b>Não dá para desfazer.</b>','Permanently deletes your account and everything in the cloud: workouts, food, habits, weight, daily backups, PT link and reports. Foods you shared with the community stay, without your name. <b>This cannot be undone.</b>'],
da_s1:['Guardar uma cópia (recomendado)','Keep a copy (recommended)'],da_exp:['Descarregar os meus dados (.json)','Download my data (.json)'],da_s2:['Confirmar','Confirm'],da_loc:['Apagar também os dados deste telemóvel','Also delete the data on this phone'],
da_type:['Para confirmar, escreve APAGAR:','To confirm, type DELETE:'],da_word:['APAGAR','DELETE'],da_wr:['Escreve a palavra exatamente para confirmar.','Type the word exactly to confirm.'],da_q:['Último aviso: apagar a conta e todos os dados na nuvem?','Last warning: delete the account and all cloud data?'],
da_go:['Apagar a conta para sempre','Delete account forever'],da_going:['A apagar…','Deleting…'],da_err:['Não foi possível apagar (sem rede?). Nada foi apagado; tenta outra vez.','Could not delete (offline?). Nothing was deleted; try again.'],
da_adm:['A conta de administrador não se apaga pela app.','The admin account cannot be deleted from the app.'],da_ok:['Conta apagada. Obrigado por teres experimentado a App Gym.','Account deleted. Thanks for trying App Gym.'],da_ok2:['Conta apagada. Os dados continuam só neste telemóvel.','Account deleted. Your data stays only on this phone.']});
