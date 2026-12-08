// ===== Apagar tudo de uma vez ao escrever (08-12-2026, pedido do Telmo: «ao escrever dar para apagar tudo de uma vez, por exemplo na nutrição») =====
// Em qualquer caixa de texto larga (pesquisa de alimentos, quantidade, nomes, notas de uma linha…) com texto e o foco, aparece um ✕ à direita.
// Tocar no ✕ apaga tudo e o teclado fica aberto (o toque não tira o foco). As caixas pequenas das séries do treino ficam como estavam.
(function(){let el=null;const b=document.createElement('button');b.id='clrx';b.type='button';b.textContent='✕';b.tabIndex=-1;b.setAttribute('aria-label','Apagar / Clear');b.style.display='none';
const ok=e=>!!e&&e.tagName=='INPUT'&&/^(text|search|email|url|tel|)$/.test(e.getAttribute('type')||'')&&!e.readOnly&&!e.disabled&&e.offsetWidth>=110&&!e.closest('#rt');
const place=()=>{if(!el||!el.isConnected||!el.value||document.activeElement!==el){b.style.display='none';if(el&&!el.isConnected)el=null;return}
const r=el.getBoundingClientRect();b.style.display='';b.style.top=Math.round(r.top+r.height/2-15)+'px';b.style.left=Math.round(r.right-36)+'px'};
const clr=ev=>{ev.preventDefault();ev.stopPropagation();if(!el)return;el.value='';el.dispatchEvent(new Event('input',{bubbles:true}));el.focus();place()};
b.addEventListener('touchstart',clr,{passive:false});b.addEventListener('mousedown',clr);
const add=()=>{if(!b.isConnected)document.body.appendChild(b)};
document.addEventListener('focusin',e=>{if(ok(e.target)){add();if(el&&el!==e.target)el.classList.remove('hasclr');el=e.target;el.classList.add('hasclr');place()}});
document.addEventListener('input',e=>{if(e.target===el)place()},true);
document.addEventListener('focusout',e=>{if(e.target===el)setTimeout(place,60)});
window.addEventListener('scroll',place,true);window.addEventListener('resize',place);if(window.visualViewport){visualViewport.addEventListener('resize',place);visualViewport.addEventListener('scroll',place)}})();
