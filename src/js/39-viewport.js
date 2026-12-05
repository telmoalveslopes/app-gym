// ===== Barra de baixo no sítio certo no iPhone (05-12-2026, reporte do Telmo) =====
// Na app do ecrã principal, depois de o teclado abrir e fechar (ou ao voltar de outra app), o Safari às vezes deixa
// as barras fixas (menu de baixo, «Treino em curso», descanso) a meio do ecrã até a app ser fechada.
// 1) Com o teclado aberto as barras de baixo escondem-se (classe kb no body), como nas apps nativas.
// 2) Quando o teclado fecha, ao voltar à app ou ao rodar, «acorda» o layout: repõe o deslocamento do ecrã
//    e obriga as barras fixas a recalcular a posição.
(function(){const vv=window.visualViewport;let kb=false,t=null;
const fixBars=()=>{try{const y=window.scrollY;window.scrollTo(window.scrollX,y);document.querySelectorAll('nav,#wb,#rt').forEach(e=>{e.style.transform='translateZ(0)';e.offsetHeight;e.style.transform=''})}catch(e){}};
const later=()=>{clearTimeout(t);t=setTimeout(fixBars,120)};
const check=()=>{if(!vv)return;const open=(vv.scale||1)<1.05&&window.innerHeight-vv.height>140;if(open!==kb){kb=open;document.body.classList.toggle('kb',open);if(!open){later();if(typeof drawRT=='function')drawRT()}}else if(!open&&vv.offsetTop>0)later()};
if(vv){vv.addEventListener('resize',check);vv.addEventListener('scroll',check)}
document.addEventListener('focusout',e=>{if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))setTimeout(()=>{check();later()},60)});
window.addEventListener('orientationchange',later);window.addEventListener('pageshow',later);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();later()}})})();
