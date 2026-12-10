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
[/expresso|espresso|\bbica\b|cafe curto|ristretto|cafe cheio/,212],
[/cappuccino|capuchino|latte|galao|meia de leite|macchiato|mocha|frappe|frappuccino|cafe com leite|flat white|cortado/,30],
[/\bcafe\b|coffee|americano|cafe longo|cafe filtro|cold brew/,40],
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
const c=cafEst(f),mg=c*(+e.g||0)/100;if(mg>=1)o.push({n:e.n,m,mg,est:!(+f.v[CAFI]>0)})}));return o}
function cafCard(d){const l=cafDay(d);if(!l.length)return'';const t=Math.round(l.reduce((a,b)=>a+b.mg,0)),p=Math.min(100,t/CAFMAX*100),ov=t>CAFMAX,es=l.some(b=>b.est);
return `<div class="card"><div class="meal"><b class="grow">☕ ${x('caf_t')}</b><span><b style="${ov?'color:#e5534b':''}">${es?'≈ ':''}${t}</b> / ${CAFMAX} mg</span></div>
<div class="wbar"><i style="width:${p}%;background:${ov?'#e5534b':'#a0703c'}"></i></div>
<div class="lqd">${l.sort((a,b)=>b.mg-a.mg).map(b=>`<div class="lqi"><span class="grow">${esc(xn(b.n))} <small class="mut">· ${esc(mname(b.m))}</small></span><span class="mut">${b.est?'≈ ':''}${Math.round(b.mg)} mg</span></div>`).join('')}</div>
<div class="mut" style="font-size:12px;margin-top:6px">${ov?'⚠️ '+x('caf_ov')+' ':''}${x('caf_h')}${es?' '+x('caf_e'):''}</div></div>`}
Object.assign(D,{caf_t:['Cafeína','Caffeine'],caf_ov:['Acima dos 400 mg que a EFSA considera seguros por dia.','Above the 400 mg a day EFSA considers safe.'],
caf_h:['Evita cafeína nas 6 h antes de dormir.','Avoid caffeine in the 6 h before bed.'],caf_e:['≈ = estimado pelo nome (para o valor exato, edita o alimento e escreve a cafeína do rótulo).','≈ = estimated from the name (for the exact value, edit the food and type the caffeine from the label).']});
