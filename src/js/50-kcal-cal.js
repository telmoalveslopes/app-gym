// ===== Calendário de calorias e «contar a partir de» (08-12-2026, pedido do Telmo: «calendário como no FatSecret para as calorias»,
// «poder dar reset ao cálculo médio de calorias, começar a ver a partir de agora»; «garante que carregar nesse botão requer confirmação») =====
// Perfil → Calendário → «🍽️ Calorias»: um mês de seg a dom com as kcal de cada dia (verde = ±10 % da meta, amarelo = abaixo,
// vermelho = acima; ≤ 300 kcal não conta como dia registado) e uma coluna Ø com a média de cada semana. Tocar num dia abre a Nutrição.
// S.set.kc0 = 'AAAA-MM-DD' (campo novo e opcional): as MÉDIAS de calorias só contam a partir desse dia (calendário, Resumo, Nutrição
// «últimos 7 dias», TDEE real). Nada se apaga. '' = contar tudo (fica '' em vez de apagar, para a nuvem não trazer a data antiga de volta).
let CK='kc'; // Calendário: 'kc' calorias | 'oth' treinos e hábitos (o de antes)
const kc0=()=>{const v=(S.set&&S.set.kc0)||'';return /^\d{4}-\d{2}-\d{2}$/.test(v)&&v<=day()?v:''};
const kcOk=d=>{const z=kc0();return !z||d>=z};
const kcFd=d=>fd(d)+'/'+d.slice(0,4);
function kc0Set(v){v=/^\d{4}-\d{2}-\d{2}$/.test(v||'')?(v>day()?day():v):'';
if(v===kc0()){R();return}
if(!confirm(v?x('kc_q').replace('{d}',kcFd(v)):x('kc_qall'))){R();return}
S.set.kc0=v;save();if(typeof RTC!='undefined')RTC={};R()}
function kcCal(md,td){const G=goal(),g=G[0]||1,z=kc0(),TT={},tt=d=>TT[d]||(TT[d]=tot(d)),cnt=d=>!!d&&d<=td&&kcOk(d)&&tt(d)[0]>300;
const rows=[];let row=Array(dow(md[0])).fill(null);md.forEach(d=>{row.push(d);if(row.length==7){rows.push(row);row=[]}});if(row.length){while(row.length<7)row.push(null);rows.push(row)}
const cell=d=>{if(!d)return '<i class="kce"></i>';if(d>td)return `<i class="kcd cfut"><b>${+d.slice(8)}</b></i>`;const k=Math.round(tt(d)[0]),c=k>300?(Math.abs(k-g)<=g*.1?'cn-ok':k>g?'cn-hi':'cn-lo'):'';
return `<button class="kcd ${c}${kcOk(d)?'':' kcold'}" onclick="ND='${d}';A.tab('nutri')"><b>${+d.slice(8)}</b><span>${k>0?k:''}</span></button>`};
const avg=l=>l.length?Math.round(l.reduce((a,d)=>a+tt(d)[0],0)/l.length):null;
const lg=md.filter(cnt),kav=avg(lg),pav=lg.length?Math.round(lg.reduce((a,d)=>a+tt(d)[1],0)/lg.length):null,kok=lg.filter(d=>Math.abs(tt(d)[0]-g)<=g*.1).length;
return `<div class="kcal">${DN().map(d=>`<i class="kh">${d.slice(0,3)}</i>`).join('')}<i class="kh kho">Ø</i>
${rows.map(r=>{const a=avg(r.filter(cnt));return r.map(cell).join('')+`<i class="kavg">${a!=null?a:'–'}</i>`}).join('')}</div>
<div class="mut" style="margin-top:8px;font-size:12px"><i class="lg cn-ok"></i> ${x('cl_ok')} <i class="lg cn-lo"></i> ${x('cl_lo')} <i class="lg cn-hi"></i> ${x('cl_hi')} · ${x('kc_h')}</div>
<div class="evg"><div><span class="mut">${x('kc_avm')}</span><b>${kav!=null?kav:'–'}<small> / ${G[0]}</small></b></div><div><span class="mut">${x('kc_ok')}</span><b>${kok}<small> / ${lg.length}</small></b></div><div><span class="mut">${x('kc_p')}</span><b>${pav!=null?pav:'–'}<small> / ${G[1]} g</small></b></div></div>${typeof kcMore=='function'?kcMore(md,td):''}
<div class="mut" style="margin-top:12px;font-size:13px">${z?x('kc_from').replace('{d}',kcFd(z)):x('kc_all')}</div>
<div class="chips" style="flex-wrap:wrap"><button class="chip" onclick="kc0Set(day())">↺ ${x('kc_today')}</button><label class="chip kcpick">📅 ${x('kc_pick')}<input type="date" max="${td}" value="${z}" onchange="kc0Set(this.value)" aria-label="${x('kc_pick')}"></label>${z?`<button class="chip" onclick="kc0Set('')">${x('kc_allb')}</button>`:''}${typeof kcDelBtn=='function'?kcDelBtn():''}</div>`}
Object.assign(D,{kc_t:['Calorias','Calories'],kc_oth:['Treinos e hábitos','Workouts & habits'],kc_avm:['Média do mês','Month average'],kc_ok:['Dias na meta','Days on target'],kc_p:['Proteína Ø','Protein avg'],
kc_h:['toca num dia para ver o que comeste','tap a day to see what you ate'],
kc_from:['As médias de calorias contam a partir de {d}. Os dias antes continuam guardados (mais apagados no calendário).','Calorie averages count from {d}. Earlier days are still saved (faded in the calendar).'],
kc_all:['As médias de calorias contam todos os dias registados.','Calorie averages count every logged day.'],
kc_today:['Contar a partir de hoje','Count from today'],kc_pick:['Escolher data','Pick a date'],kc_allb:['Contar tudo','Count everything'],
kc_q:['As médias de calorias (calendário, Resumo, Nutrição e TDEE real) passam a contar só a partir de {d}.\nOs registos antigos NÃO se apagam.\n\nContinuar?','Calorie averages (calendar, Summary, Nutrition and real TDEE) will only count from {d}.\nOld logs are NOT deleted.\n\nContinue?'],
kc_qall:['As médias de calorias voltam a contar todos os dias registados.\n\nContinuar?','Calorie averages will count every logged day again.\n\nContinue?']});
