// ===== Cafeína (10-12-2026, pedido do Telmo: «adicionar algo para dizer a cafeína… quando meto os produtos na nutrição regista automático») =====
// A cafeína já era um nutriente (NU 'caf', índice CAFI), mas só 3 dos alimentos da base tinham valor: café de pastelaria, chás e
// energéticas contavam 0. Agora:
//  - cafEst(f): estimativa em mg por 100 g/ml pelo nome, só quando o alimento não traz valor (o valor do rótulo/base manda sempre);
//    valores de referência USDA/EFSA (expresso ≈ 212, café de filtro ≈ 40, chá preto ≈ 20, verde ≈ 12, cola ≈ 10, energéticas ≈ 32 por 100 ml).
//  - tot() (14-nutrition-logic.js) soma a estimativa, por isso entra nos totais do dia, nos micronutrientes e no Perfil.
//  - cafCard(d): cartão ☕ por baixo dos líquidos na Nutrição (total / 400 mg, de onde veio), só nos dias com cafeína.
//  - Alimento criado à mão: campo «Cafeína (mg)» (MKX), para pré-treinos e afins.
// Nada é gravado nos dados do utilizador: a estimativa é calculada na hora.
const CAFI=NU.findIndex(n=>n[0]=='caf'),CAFMAX=400; // EFSA: até 400 mg/dia é seguro para adultos saudáveis
const CAFR=[[/descafeinad|decaf/,2],[/gelado|ice cream|sorvete|picolero|magnum|cornetto/,0], // gelados de café: pouca, fica de fora
[/expresso|espresso|\bbica\b|cafe curto|ristretto|cafe cheio|nespresso|capsula|dolce gusto|delta q\b/,212],
[/cappuccino|capuchino|latte|galao|meia de leite|macchiato|mocha|frappe|frappuccino|cafe com leite|flat white|cortado/,30],
[/\bcafe|nescafe|coffee|americano|cafe longo|cafe filtro|cold brew|soluvel/,40],
[/red ?bull|monster(?! munch)|rockstar|burn energy|celsius|energetic|energy drink|bebida energ/,32],
[/pre.?treino|pre.?workout/,-1],
[/matcha/,30],[/cha verde|green tea/,12],[/cha preto|black tea|earl grey|english breakfast|chai/,20],
[/ice ?tea|lipton|nestea|cha frio/,8],
[/cha (de )?(frutos|camomila|tilia|melissa|menta|hortela|cidreira|rooibos|maca|ervas|limao)|infus|tisana|herbal/,0],
[/\bcha\b|\btea\b/,15],
[/coca[ -]?cola|pepsi|refrigerante de cola|\bcola\b|dr pepper/,10],
[/cacau (em po|puro)|cocoa powder/,230],[/chocolate (negro|preto)|dark chocolate/,80],[/chocolate de leite|milk chocolate/,20]];
function cafEst(f){if(!f)return 0;const v=+f.v[CAFI]||0;if(v>0)return v;const s=norm(f.n);
for(const [re,mg] of CAFR)if(re.test(s)){if(mg<0)return isLiq(f)?0:2000;return mg} // pré-treino em pó: ≈ 200 mg por dose de 10 g
return 0}
// cafeína de cada registo do dia: [{n,m,mg,est}]
function cafDay(d){const lg=S.nlog[d]||{},o=[];Object.keys(lg).forEach(m=>Array.isArray(lg[m])&&lg[m].forEach(e=>{const f=fInfo(e.n);if(!f)return;
const c=cafEst(f),mg=c*(+e.g||0)/100;if(mg<1)return;const q=o.find(z=>z.n==e.n&&z.m==m);if(q){q.mg+=mg;q.k++}else o.push({n:e.n,m,mg,k:1,est:!(+f.v[CAFI]>0)})}));return o} // o mesmo alimento na mesma refeição fica numa linha (2×)
function cafCard(d){if(typeof ncHid=='function'&&ncHid('caf'))return'';const l=cafDay(d);
// 12-12-2026 (Telmo: «removeste a cafeína?»): o cartão aparece sempre (antes só nos dias com cafeína e parecia que tinha desaparecido)
if(!l.length){const val=`<span class="ncv"><b>0</b> / ${CAFMAX} mg</span>`;return `<div class="card nc${ncCol('caf')?' col':''}">${ncHead('caf',ncCol('caf')?'':x('caf_0'),val)}${ncCol('caf')?'':ncFoot('caf')}</div>`}
const t=Math.round(l.reduce((a,b)=>a+b.mg,0)),sc=Math.max(CAFMAX,t),p=t/sc*100,ov=t>CAFMAX,es=l.some(b=>b.est),cl=ncCol('caf'),
val=`<span class="ncv${ov?' ov':''}"><b>${es?'≈ ':''}${t}</b> / ${CAFMAX} mg</span>`,
bar=`<div class="cfbar"><i style="width:${p}%"></i>${ov?`<s style="left:${CAFMAX/sc*100}%"></s>`:''}</div>`;
if(cl)return `<div class="card nc col">${ncHead('caf','',val)}${bar}</div>`;
const sub=ov?`<span class="cfov">⚠️ ${x('caf_ov')}</span>`:x('caf_lf').replace('{n}',CAFMAX-t);
return `<div class="card nc">${ncHead('caf',sub,val)}${bar}
<div class="cfl">${l.sort((a,b)=>b.mg-a.mg).map(b=>`<div class="cfi"><span class="grow">${b.k>1?b.k+'× ':''}${esc(xn(b.n))}<small>${esc(mname(b.m))}</small></span><span class="cfp">${b.est?'≈ ':''}${Math.round(b.mg)} mg</span></div>`).join('')}</div>
<div class="cfh">🌙 ${x('caf_h')}${es?`<br>≈ ${x('caf_e')}`:''}</div>${ncFoot('caf')}</div>`}
Object.assign(D,{caf_0:['Conta sozinha quando registas café, chá, cola ou energéticas.','Counts by itself when you log coffee, tea, cola or energy drinks.'],caf_t:['Cafeína','Caffeine'],caf_ov:['Acima do limite seguro diário','Above the safe daily limit'],caf_lf:['Ainda {n} mg até ao limite seguro diário','{n} mg left before the safe daily limit'],
caf_h:['Evita cafeína nas 6 h antes de dormir.','Avoid caffeine in the 6 h before bed.'],caf_e:['estimado pelo nome. Para o valor exato, edita o alimento e escreve a cafeína do rótulo.','estimated from the name. For the exact value, edit the food and type the caffeine from the label.']});
