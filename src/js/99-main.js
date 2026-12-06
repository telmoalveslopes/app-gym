function R(){document.body.dataset.tab=tab;if(tab=='alunos'&&!(typeof isCo=='function'&&isCo()))tab='hoje';$('#m').innerHTML={hoje,habitos,treino,nutri,perfil,alunos}[tab]();if(tab=='nutri'){const b=$('#mdl');if(b)dragList(b,'.dgi',ks=>mealsDay(ND,ks))}if(tab=='treino'&&RB&&!(W&&!WMIN)){const b=$('#rbl');if(b)dragList(b,'.dgi',ks=>{RB.ex=ks.map(k=>RB.ex[+k]).filter(Boolean);RSM=null;R()},1)}$('#gear').style.display=(tab=='treino'&&W&&!WMIN)?'none':'block';
$('#n').innerHTML=['hoje','habitos','treino','nutri','perfil',...(typeof isCo=='function'&&isCo()?['alunos']:[])].map(k=>`<button class="${tab===k?'on':''}" onclick="A.tab('${k}')">${icon(k)}<span>${x(k)}</span></button>`).join('');drawSY();drawWB();updTM()}
const updTM=()=>{const t=$('#tm');if(t&&W)t.textContent=hms(Math.floor((Date.now()-W.t)/1e3))};setInterval(updTM,1000);
if(S.set.home&&!W&&['hoje','habitos','treino','nutri','perfil'].includes(S.set.home))tab=S.set.home;
try{if(akSync())save()}catch(e){}
if(W)tab='treino'; // #25: treino a meio → a app abre nele (continua guardado em S.W)
if(typeof rtLoad=='function'){rtLoad();drawRT()}
R();if(W&&typeof wkGo=='function')wkGo(1);if(typeof cloudInit=='function')cloudInit();

