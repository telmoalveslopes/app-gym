// ===== Fim do descanso com a app fechada (06-12-2026) =====
// Pedido do Telmo: «notificações em tempo real do workout, sem atraso». Numa app web no iPhone não há Live Activity.
// Revisto no mesmo dia (v74), a pedido dele: SÓ a notificação do fim do descanso (a do «treino em curso» foi tirada) e nunca
// repetida. Ao sair da app (outra app, ecrã principal ou bloquear) com o descanso a contar, a app diz ao servidor (Edge Function
// reminders, `live`) quantos ms faltam; o servidor envia UMA notificação no segundo em que acaba. Ao voltar à app cancela sempre
// (mesmo que o iPhone tenha recarregado a página) e fecha a que estiver à vista. Interruptor: S.set.lvr (0 = desligado).
// S.set.lvw (treino em curso) fica nos dados de quem o mudou, mas já não se usa.
const lvOn=k=>S.set[k]!==0;
async function lvSub(){try{if(!rmCan()||Notification.permission!='granted'||!CU)return null;const r=await navigator.serviceWorker.getRegistration();return r&&await r.pushManager.getSubscription()}catch(e){return null}}
function lvPost(o){try{return fetch(rmFnUrl(),{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(o)})}catch(e){}}
// texto: exercício, série e valores da próxima série por fazer (o mesmo sítio para onde a app salta ao voltar)
function lvTxt(){const ex=W.ex,e=ex[wkCur()],j=e?e.sets.findIndex(z=>!z.ok):-1;if(!e||j<0)return x('lv_all');
const z=e.sets[j],v=setOK(e.t,z)?' · '+sfmt(e.t,z):'';return `💪 ${xn(e.name)}
${x('lv_set').replace('{n}',j+1).replace('{t}',e.sets.length)}${v}`}
// o endereço do aparelho fica guardado antes: ao ir para segundo plano o iPhone pode parar a página logo a seguir, por isso
// o pedido sai sem esperar por nada (keepalive)
let LVEP='';
// 21-12-2026: o servidor apaga o aparelho de push_subs se a Apple recusar uma entrega (404/410), e só se voltava a gravar ao
// ligar os Lembretes → o fim do descanso deixava de chegar sem aviso. Agora a app volta a gravá-lo (no máximo 1×/hora).
let LVSV=0;
const lvRef=()=>lvSub().then(s=>{LVEP=s?s.endpoint:'';if(s&&CU&&SB&&Date.now()-LVSV>36e5){LVSV=Date.now();try{const j=s.toJSON();SB.from('push_subs').upsert({endpoint:j.endpoint,user_id:CU.id,sub:j,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/Lisbon',lang:L,updated_at:new Date().toISOString()}).then(r=>{if(r&&r.error)LVSV=0},()=>{LVSV=0})}catch(e){LVSV=0}}});
function lvHide(){if(!LVEP||!W||!W.ex||!W.ex.length||!lvOn('lvr')||!RT||RT.p||RT.end<=Date.now()+1500)return;
lvPost({live:{ep:LVEP,in:RT.end-Date.now(),rest:{title:'⏱️ '+x('lv_end'),body:lvTxt()}}})}
// ao voltar: cancela sempre (2.ª vez 1,5 s depois, para o caso de o pedido de saída chegar ao servidor depois deste)
async function lvShow(){await lvRef();if(LVEP&&W){lvPost({live_off:LVEP});setTimeout(()=>lvPost({live_off:LVEP}),1500)}
try{const r=await navigator.serviceWorker.getRegistration();(await r.getNotifications({tag:'wk'})).forEach(n=>n.close())}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')lvHide();else lvShow()});
setTimeout(lvShow,2500);
// 07-12-2026: depois de a app recarregar (ex.: ao atualizar) a conta (CU) pode entrar depois dos 2,5 s e o endereço ficava vazio
// → não saía notificação. Agora volta a buscá-lo sempre que começa um descanso (com a app aberta, há tempo).
{const r0=rest;rest=function(s){r0(s);lvRef()}}
// interruptores no ecrã dos Lembretes
function lvCard(){const t=(k,l,h)=>`<div style="display:flex;align-items:center;gap:8px;margin-top:8px"><div class="grow"><b>${x(l)}</b><div class="mut" style="font-size:13px">${x(h)}</div></div><label class="tgl"><input type="checkbox" ${lvOn(k)?'checked':''} onchange="S.set.${k}=this.checked?1:0;save()"><i></i></label></div>`;
return `<div class="sh"><span>🏋️ ${x('lv_t')}</span></div><div class="card">${t('lvr','lv_r','lv_rh')}</div>`}
Object.assign(D,{lv_t:['Durante o treino','During a workout'],lv_w:['Treino em curso','Workout in progress'],lv_wh:['Ao sair da app a meio do treino, mostra o que vem a seguir.','When you leave the app mid-workout, shows what comes next.'],
lv_r:['Fim do descanso','Rest finished'],lv_rh:['Avisa no segundo em que o descanso acaba, se estiveres fora da app (noutra app, no ecrã principal ou com o telemóvel bloqueado).','Alerts the second your rest ends while you are outside the app (another app, home screen or phone locked).'],
lv_set:['Série {n} de {t}','Set {n} of {t}'],lv_all:['Tudo feito ✓ Toca para terminar o treino','All done ✓ Tap to finish your workout'],lv_ex:['exercícios','exercises'],lv_next:['a seguir','next'],lv_wk:['Treino','Workout'],
lv_rst:['Descanso até às {t}','Resting until {t}'],lv_end:['Descanso acabou','Rest finished']});
