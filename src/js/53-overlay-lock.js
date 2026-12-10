// ===== Ecrãs por cima (adicionar comida, definições, lembretes…) não deixam deslizar a página de trás (10-12-2026) =====
// Vídeo do Telmo (ecrã «Pós-Treino» de adicionar comida): ao arrastar o dedo a lista não mexia e quem deslizava era a página
// de trás (a Nutrição), via-se só a barra de deslocamento a andar. No iPhone, quando o ecrã por cima não tem (ou ainda não tem)
// nada para deslizar, o gesto passa para a página de baixo. Agora, enquanto um destes ecrãs está aberto, a página de trás fica
// presa (classe «ovl» no <html>), e o ecrã por cima tem sempre 1 px a mais para deslizar, para ser ele a receber o gesto.
(function(){const IDS=['pk','st','fd','gl','bc','eh','ml','co','mp','rc','fbx','exl','rmd'];let on=false,raf=0;
const chk=()=>{raf=0;const o=IDS.some(i=>{const e=document.getElementById(i);return e&&e.style.display&&e.style.display!='none'});
if(o!==on){on=o;document.documentElement.classList.toggle('ovl',o)}};
new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(chk)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});chk()})();
