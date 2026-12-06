// ===== Acabamentos (06-12-2026, vídeo «5 sinais de que a app foi vibe coded» mandado pelo Telmo) =====

// 1) Toque duplo = ação dupla. Um toque duplo rápido no ✓ marcava e desmarcava a série; no ＋ juntava a comida 2×.
// O mesmo botão (mesmo onclick, mesmo depois de o ecrã ser redesenhado) só conta uma vez em 450 ms.
// Ficam de fora os botões de somar/subir (−15/+15, ＋/− dos passos), onde tocar depressa é de propósito.
let TAPK='',TAPT=0;
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button,[onclick]');if(!b||b.disabled)return;
if(b.closest('#rt,.stp')||/^(A\.rrs|A\.rst|fG\(|rtA\(|A\.cm\(|bset\('sd')/.test(b.getAttribute('onclick')||'')||b.dataset.rep!=null)return;
const k=(b.getAttribute('onclick')||'')+'|'+(b.id||'')+'|'+(b.textContent||'').trim().slice(0,30),t=Date.now();
if(k===TAPK&&t-TAPT<450){e.stopPropagation();e.preventDefault();return}TAPK=k;TAPT=t},true);

// 2) Erros crus no ecrã: em vez de «Não foi possível: Failed to fetch» ou mensagens técnicas em inglês, uma frase clara.
// O texto técnico fica no registo de erros (vai com os reportes) para se poder ver o que foi.
function errNice(e){const m=String(e&&(e.message||e.error_description)||e||'');try{if(typeof errLog=='function')errLog('ui: '+m,'')}catch(_){}
return navigator.onLine===false||/failed to fetch|networkerror|load failed|network request failed|timeout|fetch/i.test(m)?x('e_net'):x('e_gen2')}

// 3) Teclado tapa o campo: no iPhone (app no ecrã principal) o campo onde se escreve às vezes fica por baixo do teclado.
// Ao entrar num campo, se ele ficar fora da parte visível, a página (ou a folha) desliza para o pôr ao meio.
document.addEventListener('focusin',e=>{const el=e.target;if(!el||!/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||/^(checkbox|radio|range|color|file)$/.test(el.type))return;
const t0=Date.now(),fit=()=>{if(TCH>t0)return;try{const vv=window.visualViewport,top=vv?vv.offsetTop:0,h=vv?vv.height:innerHeight,r=el.getBoundingClientRect();
if(r.bottom>top+h-12||r.top<top+8)el.scrollIntoView({block:'center'})}catch(_){}};setTimeout(fit,350)}); // uma só vez e nunca depois de a pessoa mexer no ecrã

// 5) Fechar não apaga o formulário: criar alimento pergunta antes de deitar fora (o cardio rápido e o «Reportar» guardam o rascunho).
function mkDirty(m){if(!m)return false;if(m.ed)return FS.mk0?JSON.stringify(m)!==FS.mk0:false;
const has=v=>v!=null&&String(v).trim()!=='';return(m.v||[]).some(has)||Object.values(m.x||{}).some(has)||has(m.un)||has(m.ug)||has(m.tg)}

Object.assign(D,{e_net:['Sem ligação à internet. Tenta outra vez quando tiveres rede.','No internet connection. Try again when you are online.'],e_gen2:['Algo correu mal. Tenta outra vez daqui a pouco.','Something went wrong. Please try again in a moment.'],
mk_disc:['Deitar fora o alimento que estavas a criar?','Discard the food you were creating?']});
