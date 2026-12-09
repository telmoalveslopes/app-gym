// ===== Barra de baixo no sítio certo no iPhone (05-12-2026, reporte do Telmo) =====
// Na app do ecrã principal, depois de o teclado abrir e fechar (ou ao voltar de outra app), o Safari às vezes deixa
// as barras fixas (menu de baixo, «Treino em curso», descanso) a meio do ecrã até a app ser fechada.
// 1) Com o teclado aberto as barras de baixo escondem-se (classe kb no body), como nas apps nativas.
// 2) Quando o teclado fecha, ao voltar à app ou ao rodar, «acorda» o layout: repõe o deslocamento do ecrã
//    e obriga as barras fixas a recalcular a posição.
let TCH=0; // hora do último toque no ecrã (45-polish.js usa para não deslizar a página por cima do dedo)
(function(){const vv=window.visualViewport;let kb=false,t=null;
// 09-12-2026 (Telmo: «no perfil deslizo para baixo e depois para cima e prende»): o scrollTo a meio de um deslize (ou do
// ressalto no fim da página) pára o deslize no iPhone. Agora: só depois de o teclado fechar (KBT) e nunca com o dedo no ecrã
// ou a página ainda a mexer (LSC) — espera que pare.
let LSC=0,TON=0,KBT=0,FBN=0;addEventListener('scroll',()=>{LSC=Date.now()},{passive:true,capture:true});
const fixBars=()=>{if(TON||Date.now()-LSC<500){if(++FBN<20){clearTimeout(t);t=setTimeout(fixBars,300)}return}FBN=0;try{const y=window.scrollY;window.scrollTo(window.scrollX,y);document.querySelectorAll('nav,#wb,#rt').forEach(e=>{e.style.transform='translateZ(0)';e.offsetHeight;e.style.transform=''})}catch(e){}};
const later=()=>{clearTimeout(t);t=setTimeout(fixBars,120)};
// 08-12-2026 (Telmo: «do nada desapareceu a aba de baixo e tive de fechar e abrir a app»): a classe kb esconde a barra de baixo
// e podia ficar presa (o Safari às vezes não avisa que o teclado fechou). Agora só conta como teclado aberto se houver um campo
// de escrever com o foco; e ao voltar à app, ao tocar fora de um campo ou de 2 em 2 s confirma-se e solta-se a barra.
const typing=()=>{const a=document.activeElement;return !!a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&!/^(checkbox|radio|range|color|file|button|submit)$/.test(a.type)};
const unstick=()=>{if(kb&&!typing()){kb=false;document.body.classList.remove('kb');later()}};
setInterval(unstick,2000);document.addEventListener('touchend',()=>setTimeout(unstick,400),{passive:true});
const check=()=>{if(!vv)return;const open=(vv.scale||1)<1.05&&window.innerHeight-vv.height>140&&typing();if(open!==kb){kb=open;document.body.classList.toggle('kb',open);if(!open){KBT=Date.now();later();if(typeof drawRT=='function')drawRT()}}else if(!open&&vv.offsetTop>0&&Date.now()-KBT<3000)later()};
if(vv){vv.addEventListener('resize',check);vv.addEventListener('scroll',check)}
document.addEventListener('focusout',e=>{if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){KBT=Date.now();setTimeout(()=>{check();later()},60)}});
// 3) (06-12-2026, Telmo: «abro o teclado, arrasto para baixo e a app fica toda bugada, incluindo a aba de baixo»):
//    com o teclado aberto, arrastar o dedo pelo ecrã fecha o teclado, como nas apps nativas. Assim o Safari não chega a deslocar
//    a parte visível por baixo das barras fixas. O que estava escrito fica (o blur grava o campo).
let ty=null,tx=null,tg=null;
document.addEventListener('touchstart',e=>{const t=e.touches&&e.touches[0];if(!t)return;ty=t.clientY;tx=t.clientX;tg=e.target;TCH=Date.now();TON=1},{passive:true});
document.addEventListener('touchmove',e=>{if(ty==null)return;const a=document.activeElement,t=e.touches&&e.touches[0];if(!t||!a||!/^(INPUT|TEXTAREA)$/.test(a.tagName)||/^(checkbox|radio|range|color|file)$/.test(a.type))return;
if(tg&&(tg===a||a.contains(tg)))return;const dy=Math.abs(t.clientY-ty),dx=Math.abs(t.clientX-tx);if(dy>14&&dy>dx){ty=null;a.blur();setTimeout(()=>{check();later()},80)}},{passive:true});
document.addEventListener('touchend',()=>{ty=null;TON=0},{passive:true});document.addEventListener('touchcancel',()=>{ty=null;TON=0},{passive:true});
window.addEventListener('orientationchange',later);window.addEventListener('pageshow',later);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();unstick();later()}})})();
