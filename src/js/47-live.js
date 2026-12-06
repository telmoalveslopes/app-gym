// ===== Treino em curso no ecrã bloqueado (06-12-2026, pedido do Telmo: «notificações em tempo real do workout, sem atraso») =====
// No iPhone uma app web não pode ter Live Activity (só apps nativas). O mais perto que dá, com as notificações dos lembretes:
//  • ao sair da app a meio de um treino → notificação já: «Treino em curso · 3/6 exercícios · a seguir: Remo, série 2»;
//  • se o descanso está a contar → outra notificação AO SEGUNDO em que acaba: «⏱️ Descanso acabou · Remo, série 2».
// Quem envia é o servidor (Edge Function reminders, `live`): a app só diz quanto tempo falta (ms), e o servidor espera até lá.
// Ao voltar à app → cancela o aviso por enviar e fecha a notificação do treino.
// Precisa das notificações ligadas (⚙️ → Lembretes) e de conta. Interruptores: S.set.lvw / S.set.lvr (campos novos, 0 = desligado).
const lvOn=k=>S.set[k]!==0;
async function lvSub(){try{if(!rmCan()||Notification.permission!='granted'||!CU)return null;const r=await navigator.serviceWorker.getRegistration();return r&&await r.pushManager.getSubscription()}catch(e){return null}}
function lvPost(o){try{return fetch(rmFnUrl(),{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(o)})}catch(e){}}
// texto: exercício e série que vêm a seguir (o mesmo sítio para onde a app salta ao voltar)
function lvTxt(){const ex=W.ex,i=wkCur(),e=ex[i],done=ex.filter(z=>z.sets.length&&!wkLeft(z)).length;
const j=e?e.sets.findIndex(z=>!z.ok):-1,nx=e&&j>=0?xn(e.name)+' · '+x('lv_set').replace('{n}',j+1):x('lv_all');
return {nx,body:`${done}/${ex.length} ${x('lv_ex')} · ${x('lv_next')}: ${nx}`}}
// o endereço do aparelho fica guardado antes: ao ir para segundo plano o iPhone pode parar a página logo a seguir, por isso
// o pedido sai sem esperar por nada (keepalive)
let LVS=0,LVEP=''; // LVS: 1 = há uma notificação/aviso pendente no servidor
const lvRef=()=>lvSub().then(s=>{LVEP=s?s.endpoint:''});
function lvHide(){if(!LVEP||!W||!W.ex||!W.ex.length||(!lvOn('lvw')&&!lvOn('lvr')))return;const s={endpoint:LVEP};
const t=lvTxt(),rest=RT&&!RT.p&&RT.end>Date.now()&&lvOn('lvr');
const now=lvOn('lvw')?{title:'🏋️ '+(W.name||x('lv_wk')),body:rest?x('lv_rst').replace('{t}',new Date(RT.end).toLocaleTimeString(L=='en'?'en-GB':'pt-PT',{hour:'2-digit',minute:'2-digit',second:'2-digit'}))+' · '+t.body:t.body}:null;
if(!now&&!rest)return;LVS=1;lvPost({live:{ep:s.endpoint,now,in:rest?RT.end-Date.now():0,rest:rest?{title:'⏱️ '+x('lv_end'),body:t.nx}:null}})}
async function lvShow(){lvRef();if(!LVS)return;LVS=0;if(LVEP)lvPost({live_off:LVEP});
try{const r=await navigator.serviceWorker.getRegistration();(await r.getNotifications({tag:'wk'})).forEach(n=>n.close())}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')lvHide();else lvShow()});
setTimeout(lvRef,2500);
// interruptores no ecrã dos Lembretes
function lvCard(){const t=(k,l,h)=>`<div style="display:flex;align-items:center;gap:8px;margin-top:8px"><div class="grow"><b>${x(l)}</b><div class="mut" style="font-size:13px">${x(h)}</div></div><label class="tgl"><input type="checkbox" ${lvOn(k)?'checked':''} onchange="S.set.${k}=this.checked?1:0;save()"><i></i></label></div>`;
return `<div class="sh"><span>🏋️ ${x('lv_t')}</span></div><div class="card">${t('lvw','lv_w','lv_wh')}${t('lvr','lv_r','lv_rh')}</div>`}
Object.assign(D,{lv_t:['Durante o treino','During a workout'],lv_w:['Treino em curso','Workout in progress'],lv_wh:['Ao sair da app a meio do treino, mostra o que vem a seguir.','When you leave the app mid-workout, shows what comes next.'],
lv_r:['Fim do descanso','Rest finished'],lv_rh:['Avisa no segundo em que o descanso acaba, se estiveres fora da app (noutra app, no ecrã principal ou com o telemóvel bloqueado).','Alerts the second your rest ends while you are outside the app (another app, home screen or phone locked).'],
lv_set:['série {n}','set {n}'],lv_all:['tudo feito ✓','all done ✓'],lv_ex:['exercícios','exercises'],lv_next:['a seguir','next'],lv_wk:['Treino','Workout'],
lv_rst:['Descanso até às {t}','Resting until {t}'],lv_end:['Descanso acabou','Rest finished']});
