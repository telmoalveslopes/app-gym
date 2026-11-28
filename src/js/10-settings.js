const unitsCard=()=>`<div class="card"><h2>📏 ${x('un')}</h2>${[['uw','u_w',[['kg','kg'],['lb','lb']]],['ud','u_d',[['km','km / m'],['mi','mi / ft']]],['uh','u_h',[['cm','cm'],['in','in']]],['uv','u_v',[['ml','ml'],['oz','fl oz']]]].map(([k,l,o])=>`<div class="mut" style="margin:10px 0 4px">${x(l)}</div><div class="seg">${o.map(([v,t])=>`<button class="${S.set[k]==v?'on':''}" onclick="S.set.${k}='${v}';save();drawST()">${t}</button>`).join('')}</div>`).join('')}<div class="mut" style="margin-top:8px">${x('unh')}</div></div>`;
let STT='ger'; // separador das Definições: ger, corpo, act, conta, dados
function openST(t){ST=true;if(typeof t=='string')STT=t;drawST();try{$('#st').scrollTo(0,0)}catch(e){}}
function closeST(){ST=false;$('#st').style.display='none';R()}
function drawST(){const nm=S.set.name,p=$('#st');p.style.display='block';
const tabs=[['ger','⚙️',x('st_g')],['corpo','👤',x('st_c')],['act','🏃',x('st_a')],['conta','☁️',x('st_n')],['dados','💾',x('st_d')]];
const gen=`<div class="card"><div class="mut">${x('yn')}</div><input value="${esc(nm)}" oninput="S.set.name=this.value;save()">
<div class="mut" style="margin-top:12px">${x('lg')}</div><div class="seg"><button class="${L=='pt'?'on':''}" onclick="A.lang('pt')">Português</button><button class="${L=='en'?'on':''}" onclick="A.lang('en')">English</button></div>
<div class="mut" style="margin:12px 0 6px">${x('tha')}</div><div class="sw">${Object.keys(TH).map(k=>{const t=TH[k]||['#09090b',0,0,0,'#4c8dff'];return `<button class="${S.set.theme==k?'on':''}" onclick="A.theme('${k}')"><span style="background:linear-gradient(90deg,${t[0]} 50%,${t[4]} 50%)"></span>${x('t'+k)}</button>`}).join('')}</div>
<div class="mut" style="margin-top:12px">${x('rd')}</div><input type="number" value="${S.set.rest}" oninput="S.set.rest=+this.value||0;save()">
</div>${unitsCard()}`;
const body=STT=='corpo'?stCorpo():STT=='act'?stAct():STT=='conta'?cloudCard()+coachCard():STT=='dados'?bkCard():gen;
p.innerHTML=`<div class="w" style="padding-bottom:40px"><div style="display:flex;align-items:center"><h1 style="flex:1">${x('se')}</h1><button class="btn red" onclick="closeST()">✕</button></div><div class="stt">${tabs.map(([k,e,l])=>`<button class="${STT==k?'on':''}" onclick="STT='${k}';drawST();$('#st').scrollTo(0,0)"><span>${e}</span>${l}</button>`).join('')}</div>${body}</div>`;drawSY()}
