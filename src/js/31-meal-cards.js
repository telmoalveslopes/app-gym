// ===== Cartões das refeições no ecrã da Nutrição (01-12-2026) =====
// Cada refeição mostra, por baixo do nome, os totais das colunas escolhidas (ex.: Proteína, Hidratos, Gordura, Fibra) e as kcal.
// Tocar na linha dos totais (ou na seta) encolhe/estende a lista de alimentos; cada alimento mostra a quantidade e as mesmas colunas.
// Preferências (campos novos e opcionais de S.set; sem eles usa-se o habitual):
//   S.set.mcols = [índices de NU] colunas a mostrar (1 a 5); S.set.mfold = {chave da refeição: 1} refeições encolhidas.
const MCOPT=[[1,['Prot','Prot']],[2,['Hidr','Carb']],[3,['Gord','Fat']],[4,['Fibra','Fiber']],[5,['Açúc','Sugar']],[6,['Sat','Sat']],[8,['Sódio','Sodium']]];
const MCDEF=[1,2,3,4];
const mcols=()=>{const c=S.set.mcols;return Array.isArray(c)&&c.length?c.filter(i=>MCOPT.some(o=>o[0]==i)).slice(0,5):MCDEF};
const mcLab=i=>{const o=MCOPT.find(z=>z[0]==i);return o?o[1][L=='en'?1:0]:''};
const mcNum=v=>{v=+v||0;const r=Math.abs(v)>=100?Math.round(v):Math.round(v*10)/10;return r.toLocaleString(LC())};
const mfolded=k=>!!(S.set.mfold&&S.set.mfold[k]);
let MCP=0; // painel «escolher colunas» aberto
// somas de uma lista de registos: v[i] para cada nutriente
const mSum=l=>l.reduce((a,e)=>{const f=fInfo(e.n);if(f)f.v.forEach((y,i)=>a[i]=(a[i]||0)+(+y||0)*e.g/100);return a},[]);
const mGrid=(v,lab)=>`<div class="mgrid" style="--n:${mcols().length}">${mcols().map(i=>`<div>${lab?`<small>${mcLab(i)}</small>`:''}<span>${mcNum(v[i])}</span></div>`).join('')}</div>`;
function mealCard(d,m,lg){const l=lg[m]||[],v=mSum(l),kk=Math.round(v[0]||0),yd=!l.length&&yday(m),fo=mfolded(m)&&l.length;
const foods=l.map((e,i)=>{const f=fInfo(e.n);if(!f)return'';const fv=f.v.map(y=>(+y||0)*e.g/100);
return swW('f',m+'|'+i,`<div class="mfr" onclick="A.edF('${m}',${i})"><div class="mfn">${esc(xn(e.n))}</div><div class="mfq">${qtyT(e.n,e.g)}</div><div class="mgr">${mGrid(fv)}<span class="mfk">${Math.round(fv[0])}<i>›</i></span></div></div>`,'srow')}).join('');
return `<div class="card dgi mc${fo?' fold':''}" data-k="${esc(m)}"><div class="meal"><span class="dh" title="${x('mldrag')}">⠿</span><b class="grow">${esc(mname(m))}</b><span class="mkc"><b>${kk}</b><small>kcal</small></span><button class="ibtn s ar" onclick="openFD('${m}')">＋</button></div>
${l.length?`<div class="mgr mtot" onclick="mFold(this,'${m}')">${mGrid(v,1)}<span class="mfk mch" aria-label="${x('mc_tg')}"></span></div>
<div class="mfl"><div>${foods}<div class="mft"><button class="lnk ar" onclick="saveAsCM('${m}')">💾 ${x('svcm')}</button></div></div></div>`
:`<div class="mut" style="margin-top:6px">${x('mempty')}${yd?` · <button class="lnk ar" style="font-size:14px" onclick="A.cpM('${m}')">📋 ${x('cpy')} (${yd})</button>`:''}</div>`}</div>`}
// encolher/estender sem redesenhar o ecrã (a animação é do CSS)
function mFold(el,m){const c=el.closest('.mc');if(!c)return;const on=!c.classList.contains('fold');c.classList.toggle('fold',on);S.set.mfold=S.set.mfold||{};if(on)S.set.mfold[m]=1;else delete S.set.mfold[m];save()}
function mFoldAll(on){S.set.mfold={};if(on)mealList(ND).forEach(k=>S.set.mfold[k]=1);save();R()}
// escolher as colunas
function mcPanel(){if(!MCP)return'';const c=mcols();return `<div class="card"><div style="display:flex;align-items:center"><h2 style="flex:1;margin:0">${x('mc_t')}</h2><button class="ibtn s" onclick="MCP=0;R()">✕</button></div><div class="mut" style="margin:4px 0 8px">${x('mc_h')}</div>
<div class="chips" style="flex-wrap:wrap">${MCOPT.map(([i])=>`<button class="chip ${c.includes(i)?'on':''}" onclick="mcTog(${i})">${esc(L=='en'?NU[i][2]:NU[i][1])}</button>`).join('')}</div>
<div style="display:flex;gap:14px;margin-top:10px;flex-wrap:wrap"><button class="lnk ar" style="font-size:14px" onclick="mFoldAll(1)">⌄ ${x('mc_fa')}</button><button class="lnk ar" style="font-size:14px" onclick="mFoldAll(0)">⌃ ${x('mc_ua')}</button><button class="lnk" style="font-size:14px;color:var(--mut)" onclick="S.set.mcols=MCDEF.slice();save();R()">↺ ${x('mc_def')}</button></div></div>`}
function mcTog(i){let c=mcols().slice();if(c.includes(i)){if(c.length<=1)return;c=c.filter(y=>y!=i)}else{if(c.length>=5)return alert(x('mc_max'));c.push(i)}c.sort((a,b)=>MCOPT.findIndex(o=>o[0]==a)-MCOPT.findIndex(o=>o[0]==b));S.set.mcols=c;save();R()}
Object.assign(D,{back:['Voltar','Back'],mc_t:['O que aparece nas refeições','What meals show'],mc_h:['Escolhe até 5 valores para os totais de cada refeição e de cada alimento. As kcal aparecem sempre.','Pick up to 5 values for each meal and food. Calories always show.'],
mc_b:['Colunas','Columns'],mc_fa:['Encolher todas','Collapse all'],mc_ua:['Estender todas','Expand all'],mc_def:['Repor','Reset'],mc_max:['No máximo 5 colunas.','At most 5 columns.'],mc_tg:['Encolher ou estender','Collapse or expand']});
