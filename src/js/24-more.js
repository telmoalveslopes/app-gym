// ===== Mais personalização, água, recordes, músculos, unilaterais, calendário e Guardar/Cancelar =====
// Campos novos (só acrescentados): S.set.nview ('left' | 'eaten'), S.set.home (ecrã inicial), S.set.hTasks, S.set.hMood (mostrar no Hoje),
// S.exUni {exercício: 1|0} (preferência unilateral), e.uni nos exercícios dos treinos (volume conta os dois lados).
const NLV=()=>S.set.nview!='eaten';

// --- água: escolher a quantidade bebida ---
// meta de água ajustável (06-12-2026, pergunta do Telmo): toca em «770 / 2500 ml ✏️». Campo novo e opcional S.set.wgo (ml);
// sem ele (ou «Automática») continua 35 ml por kg de peso.
let WGE=0;
function wgEdit(){const au=wgAuto(),cur=+S.set.wgo>0?+S.set.wgo:0,ch=S.set.uv=='oz'?[1500,2000,2500,3000,3500,4000]:[1500,2000,2500,3000,3500,4000];
return `<div class="wge"><div class="mut" style="font-size:13px;margin-bottom:6px">🎯 ${x('wg_t')}</div><div class="chips"><button class="chip${cur?'':' on'}" onclick="wgSet(0)">${x('wg_auto')} · ${fu('v',au)}</button>${ch.map(v=>`<button class="chip${cur==v?' on':''}" onclick="wgSet(${v})">${fu('v',v)}</button>`).join('')}</div>
<div class="row" style="gap:8px;margin-top:8px"><input id="wgi" type="text" inputmode="numeric" placeholder="${x('wg_oth')} (${U.v()})" value="${cur&&!ch.includes(cur)?uIn('v',cur):''}" style="flex:1;min-width:0;text-align:left"><button class="btn sm" onclick="wgSet(+uOut('v',$('#wgi').value)||0,1)">OK</button></div>
<div class="mut" style="font-size:12px;margin-top:6px">${x('wg_h').replace('{w}',fu('w',+S.set.w||70))}</div></div>`}
function wgSet(v,typed){if(typed&&!(v>=300&&v<=8000))return alert(x('wg_bad'));if(v>0)S.set.wgo=Math.round(v);else delete S.set.wgo;WGE=0;save();R()}
function waterCard(d){const l=((S.nlog[d]||{}).w||[]),ml=wml(d),wg=wgoal(),p=Math.min(100,wg?ml/wg*100:0),dr=liqDrinks(d),dml=dr.reduce((a,b)=>a+(b.w?0:b.h),0),dkc=Math.round(dr.reduce((a,b)=>a+b.kc,0)),pw=Math.min(p,wg?wH(d)/wg*100:0),q=S.set.uv=='oz'?[5,8,12,16,24]:[150,250,330,500,750];
if(typeof ncHid=='function'&&ncHid('w'))return''; // 55-ncards.js: oculto / encolhido
const NC=typeof ncHead=='function',cl=NC&&ncCol('w'),val=`<button class="lnk mut ncv" onclick="${cl?"A.ncTog('w')":'WGE=!WGE;R()'}" aria-label="${x('wg_t')}"><b>${uIn('v',ml)}</b> / ${fu('v',wg)}${cl?'':' ✏️'}</button>`;
if(cl)return `<div class="card nc col">${ncHead('w','',val)}<div class="wbar"><i style="width:${p}%"></i></div></div>`;
return `<div class="card nc">${NC?ncHead('w','',val):`<div class="meal"><b class="grow">💧 ${x('liq')}</b>${val}</div>`}${WGE?wgEdit():''}
<div class="wbar"><i style="width:${p}%;${dr.length?`background:linear-gradient(90deg,var(--wtr,#3aa0ff) ${p?pw/p*100:0}%,#9fd3ff ${p?pw/p*100:0}%)`:''}"></i></div>
${dr.length?`<div class="lqd"><div class="mut" style="font-size:12px;margin:8px 0 4px"><span class="lqk"></span>${x('wtr')} ${fu('v',wH(d))} · <span class="lqk b"></span>${x('liq_o')} ${fu('v',dml)} · 🔥 ${dkc} kcal</div>${dr.some(b=>b.h<b.ml)?`<div class="mut" style="font-size:12px;margin:-2px 0 4px">${x('liq_h')}</div>`:''}${dr.map(b=>`<div class="lqi"><span class="grow">${b.e} ${esc(xn(b.n))} <small class="mut">· ${esc(mname(b.m))}</small></span><span class="mut">${fu('v',b.ml)}${b.h<b.ml?` → <b class="${b.h<b.ml*.6?'lqlow':''}">💧 ${fu('v',b.h)}</b>`:''} · ${Math.round(b.kc)} kcal</span></div>`).join('')}</div>`:''}
<div class="chips" style="margin-top:10px">${q.map(v=>{const m=S.set.uv=='oz'?Math.round(v*29.5735):v;return `<button class="chip" onclick="A.wadd(${m})">＋ ${v} ${U.v()}</button>`}).join('')}</div>
<div style="display:flex;gap:8px;margin-top:8px"><input id="wcus" type="text" inputmode="decimal" placeholder="${x('wcus')} (${U.v()})"><button class="btn" onclick="const v=+uOut('v',$('#wcus').value);if(v>0)A.wadd(v)">＋</button></div>
${l.length?`<div class="wlog">${l.map((e,i)=>`<span class="wit">${fu('v',e.g)}<button onclick="A.wtdel(${i})" title="${x('dl')}">✕</button></span>`).join('')}</div>`:''}
${`<div class="lqa"><b>🥤 ${x('liq_add')}</b><div class="mut" style="font-size:12px;margin:2px 0 8px">${x('liq_addh')}</div><div class="chips">${mealList(d).map(m=>`<button class="chip" onclick="liqAdd('${m}')">＋ ${esc(mname(m))}</button>`).join('')}</div></div>`}${NC?ncFoot('w'):''}</div>`}
// juntar uma bebida a uma refeição: abre a pesquisa já em «Bebidas»; fica guardada nessa refeição (é aí que contam as calorias)
function liqAdd(m){FS={m,v:'search',tab:'rec',q:'',c:LIQC,sel:null,g:100,mk:null,cm:null,pick:0,ok:0,addN:{}};drawFD()}
Object.assign(A,{wadd(ml){const a=S.nlog[ND]=S.nlog[ND]||{};a.w=(a.w||[]).concat([{n:'Água',g:Math.round(+ml)}]);saveN(ND);R()},wtdel(i){const a=(S.nlog[ND]||{}).w;if(!a)return;a.splice(i,1);saveN(ND);R()},
uni(i){const e=W.ex[i];e.uni=e.uni?0:1;S.exUni[e.name]=e.uni;save();R()}});

// --- exercícios unilaterais ---
const UNIRX=/unilateral|uma perna|um braço|com haltere$|com haltere |búlgaro|afundo|split|pistol|kroc|concentrad|cossaco|step-up|single|copenhagen|uma mão|alternad/i;
const isUni=n=>S.exUni&&S.exUni[n]!=null?!!S.exUni[n]:UNIRX.test(n)||!!(EXD[n]&&EXD[n][4]);

// --- informação dos exercícios: equipamento, músculos (regiões do boneco) e como se faz ---
// regiões: chest delts rdelts biceps triceps forearm abs obl traps lats lowback glutes quads hams calves adds
const GREG={'Peito':[['chest'],['delts','triceps']],'Costas':[['lats'],['biceps','rdelts','traps']],'Ombros':[['delts'],['triceps','traps']],'Trapézio':[['traps'],['rdelts']],'Bíceps':[['biceps'],['forearm']],'Tríceps':[['triceps'],[]],'Antebraço':[['forearm'],['biceps']],
'Abdominais':[['abs','obl'],[]],'Lombar':[['lowback'],['glutes','hams']],'Quadríceps':[['quads'],['glutes','adds']],'Isquiotibiais':[['hams'],['glutes','lowback']],'Glúteos':[['glutes'],['hams','quads']],'Gémeos':[['calves'],[]],'Cardio e corpo inteiro':[['quads','hams','glutes','calves'],['delts','abs']]};
// [equipamento, principais, secundários, como fazer, unilateral]
const EXD={'Rosca Bayesian':['Cabo',['biceps'],['forearm'],'De costas para a polia baixa, braço esticado atrás do corpo. Trabalha muito a cabeça longa do bíceps com o músculo alongado.',1],
'Press JM':['Barra (ou Smith)',['triceps'],['chest','delts'],'Mistura de supino fechado e extensão: a barra desce para o queixo/pescoço com os cotovelos à frente. Muito bom para a força do tríceps.'],
'Rosca spider':['Barra EZ ou halteres',['biceps'],['forearm'],'Deitado de barriga para baixo num banco inclinado, braços pendurados na vertical. Isola o bíceps na parte mais contraída.'],
'Remada Meadows':['Landmine',['lats'],['rdelts','traps','biceps'],'Remada unilateral com a ponta da barra num landmine, de lado. Popularizada por John Meadows.',1],
'Encolhimentos Kelso':['Barra ou halteres, peito apoiado',['traps'],['rdelts'],'Deitado de barriga num banco inclinado, junta as omoplatas sem dobrar os braços. Trabalha o trapézio médio.'],
'Peso morto Jefferson':['Barra',['glutes','adds'],['hams','lowback'],'Peso morto com uma perna de cada lado da barra, ligeiramente rodado.'],
'Copenhagen plank':['Banco (peso corporal)',['adds'],['obl'],'Prancha lateral com a perna de cima apoiada no banco. Fortalece os adutores (virilha).',1],
'Cuban press':['Halteres ou barra',['rdelts','delts'],['traps'],'Remada alta até 90°, rotação externa e press. Bom para a coifa dos rotadores.'],
'Elevação Lu':['Discos ou halteres leves',['delts'],['traps'],'Elevação frontal-lateral com os braços esticados até acima da cabeça (Lu Xiaojun).'],
'Elevação lateral egípcia':['Cabo',['delts'],[],'Elevação lateral no cabo inclinando o corpo para longe da polia (lean-away). Mais tensão no início do movimento.',1],
'Supino Larsen':['Barra',['chest'],['triceps','delts'],'Supino com as pernas esticadas no ar ou sem apoio: obriga a estabilizar só com o tronco.'],
'Supino Spoto':['Barra',['chest'],['triceps'],'Supino com pausa 2–3 cm acima do peito, sem tocar. Força no meio do movimento.'],
'Pin press':['Barra no rack',['triceps','chest'],['delts'],'Supino a partir dos pinos do rack, parado em cada repetição.'],
'Peso morto pegada de arranque':['Barra',['lats','hams'],['traps','lowback','glutes'],'Peso morto com a pegada muito larga (como no snatch): mais amplitude e mais costas superiores.'],
'Nórdico invertido':['Peso corporal',['quads'],[],'De joelhos, inclina o corpo para trás mantendo ancas esticadas. Alonga e fortalece o quadríceps (reto femoral).'],
'Agachamento cossaco':['Peso corporal ou kettlebell',['quads','adds'],['glutes'],'Agachamento lateral profundo para um lado, com a outra perna esticada.',1],
'Ponte de glúteos Kas':['Barra',['glutes'],['hams'],'Hip thrust com amplitude curta, sem descer até ao fim: tensão constante no glúteo.'],
'Press viking':['Máquina ou landmine',['delts'],['triceps','traps'],'Press de ombros com pegas neutras num braço de alavanca.'],
'Remada Helms':['Halteres, peito apoiado',['lats','rdelts'],['traps','biceps'],'Remada com o peito encostado ao banco inclinado, sem balanço (Eric Helms).'],
'Crucifixo no cabo (Y-raise)':['Cabo',['delts'],['traps'],'Cabos cruzados à altura das ancas, sobe os braços em Y. Trabalha o deltoide lateral.'],
'Dead hang':['Barra fixa',['forearm'],['lats'],'Ficar pendurado na barra. Pega e saúde dos ombros.'],
'Step-up Poliquin':['Disco ou step baixo',['quads'],['glutes'],'Step-up com o calcanhar elevado, joelho bem à frente. Trabalha o vasto medial.',1],
'Split squat ATG':['Peso corporal ou halteres',['quads','glutes'],['hams'],'Afundo parado com o joelho muito à frente do pé e amplitude total (Knees Over Toes).',1],
'Hip thrust':['Barra e banco',['glutes'],['hams','quads'],'Costas apoiadas no banco, empurra a anca para cima com a barra sobre a anca.'],
'Hip thrust com barra':['Barra e banco',['glutes'],['hams','quads'],'Costas apoiadas no banco, empurra a anca para cima com a barra sobre a anca.'],
'Nordic curl':['Peso corporal (pés presos)',['hams'],['glutes'],'De joelhos, desce o tronco devagar para a frente travando com os isquiotibiais. Previne lesões.'],
'Sissy squat':['Peso corporal',['quads'],[],'Agachamento com os joelhos para a frente e o corpo direito para trás. Isola o quadríceps.'],
'Remada Kroc':['Haltere pesado',['lats'],['biceps','traps','forearm'],'Remada unilateral pesada com muitas repetições e algum balanço (Matt Kroczaleski).',1],
'Remada Pendlay':['Barra',['lats'],['traps','rdelts','lowback'],'Remada a partir do chão em cada repetição, tronco paralelo ao chão.'],
'Remada Seal':['Barra ou halteres, banco alto',['lats'],['rdelts','biceps'],'Deitado de barriga num banco alto: sem ajuda da lombar.'],
'Remada Yates':['Barra',['lats'],['traps','biceps'],'Remada com o tronco mais levantado e pegada supinada (Dorian Yates).'],
'Press Svend':['Discos',['chest'],['delts'],'Apertar dois discos entre as mãos e empurrar para a frente.'],
'Extensão Tate':['Halteres',['triceps'],[],'Deitado, cotovelos para fora, os halteres descem para o peito.'],
'Rosca Zottman':['Halteres',['biceps','forearm'],[],'Sobe em supinação e desce em pronação. Bíceps e antebraço.'],
'Rosca drag':['Barra',['biceps'],[],'A barra sobe encostada ao corpo, cotovelos para trás.'],
'Agachamento pendular':['Máquina',['quads'],['glutes'],'Máquina em arco: muita amplitude no quadríceps com pouca carga na lombar.'],
'Agachamento belt squat':['Máquina ou cinto',['quads','glutes'],[],'O peso vai preso à anca: pernas sem carregar a coluna.'],
'Agachamento Zercher':['Barra',['quads','glutes'],['abs','lowback'],'Barra presa na dobra dos cotovelos, à frente do corpo.'],
'Frog pump':['Peso corporal',['glutes'],[],'Ponte de glúteos com as plantas dos pés juntas e joelhos para fora.'],
'Pallof press':['Cabo ou elástico',['obl','abs'],[],'Empurrar o cabo para a frente sem deixar rodar o tronco (anti-rotação).'],
'Dragon flag':['Banco',['abs'],['obl'],'Deitado, corpo direito e rígido, sobe e desce apoiado só nos ombros.'],
'Roda abdominal':['Roda',['abs'],['lats'],'Rolar a roda para a frente e voltar sem deixar a lombar cair.'],
'Face pull':['Cabo com corda',['rdelts'],['traps'],'Puxar a corda para a cara com os cotovelos altos e rodar para fora.'],
'Peso morto romeno':['Barra',['hams','glutes'],['lowback'],'Anca para trás com as pernas quase esticadas até sentir os isquiotibiais.'],
'Agachamento búlgaro':['Halteres e banco',['quads','glutes'],['adds'],'Pé de trás apoiado no banco, desce com a perna da frente.',1]};
// os que faltavam na biblioteca (grupo onde aparecem na lista)
const EXNEW={'Bíceps':['Rosca spider'],'Trapézio':['Encolhimentos Kelso'],'Ombros':['Elevação Lu','Elevação lateral egípcia','Press viking','Crucifixo no cabo (Y-raise)'],'Peito':['Supino Larsen','Supino Spoto'],'Tríceps':['Pin press','Extensão de tríceps unilateral no cabo'],
'Costas':['Peso morto pegada de arranque','Remada Helms','Puxada unilateral no cabo'],'Quadríceps':['Nórdico invertido','Agachamento cossaco','Step-up Poliquin','Split squat ATG'],'Glúteos':['Ponte de glúteos Kas','Hip thrust unilateral'],'Antebraço':['Dead hang'],'Gémeos':['Elevação de gémeos unilateral']};
const EXNEWT={'Nórdico invertido':'br','Agachamento cossaco':'wb','Dead hang':'d','Hip thrust unilateral':'wb','Ponte de glúteos Kas':'wr'};
// nomes em inglês dos exercícios acrescentados aqui (reporte #19: «Extensão de tríceps» aparecia em português com a app em inglês)
Object.assign(EN,{'Rosca spider':'Spider Curl','Encolhimentos Kelso':'Kelso Shrug','Elevação Lu':'Lu Raise','Elevação lateral egípcia':'Egyptian Lateral Raise','Press viking':'Viking Press','Crucifixo no cabo (Y-raise)':'Cable Y-Raise','Supino Larsen':'Larsen Press','Supino Spoto':'Spoto Press','Pin press':'Pin Press','Extensão de tríceps unilateral no cabo':'Single Arm Cable Triceps Extension','Peso morto pegada de arranque':'Snatch Grip Deadlift','Remada Helms':'Helms Row','Puxada unilateral no cabo':'Single Arm Cable Pulldown','Nórdico invertido':'Reverse Nordic','Agachamento cossaco':'Cossack Squat','Step-up Poliquin':'Poliquin Step-Up','Split squat ATG':'ATG Split Squat','Ponte de glúteos Kas':'Kas Glute Bridge','Hip thrust unilateral':'Single Leg Hip Thrust','Dead hang':'Dead Hang','Elevação de gémeos unilateral':'Single Leg Calf Raise'});
Object.entries(EXNEW).forEach(([g,l])=>l.forEach(n=>{if(EXM.has(n))return;const e={n,g,t:EXNEWT[n]||'wr'};EX.push(e);EXM.set(n,e)}));
const exEquip=n=>eqLab(eqKey(n)); // equipamento: ver 35-ex-lib.js (deduzido do nome ou escolhido pela pessoa)
// regras por nome (02-12-2026, reporte do Telmo: «adução» não é glúteo). Vêm antes da regra do grupo; a primeira que bate ganha. [grupo ou '', regex, principais, secundários]
const GRULE=[
['','^Adução|Adução de anca',['adds'],[]],
['','Abdução|Clamshell|Fire hydrant|Monster walk|Passada lateral',['glutes'],[]],
['','Peso morto sumo',['glutes','hams','adds'],['quads','lowback','traps']],
['','Agachamento sumo',['glutes','quads','adds'],['hams']],
['','Kickback de glúteo|Extensão de anca|Hip thrust|Ponte de glúteos|Frog pump|Ponte com uma perna|Pull-through',['glutes'],['hams']],
['','Hiperextensão reversa',['glutes','hams'],['lowback']],
['','Kettlebell swing',['glutes','hams'],['lowback','delts','forearm']],
['','Step-up',['quads','glutes'],['hams','adds']],
['','Rack pull',['lowback','traps','glutes'],['hams','lats','forearm']],
['','romeno|pernas estendidas|Good morning',['hams'],['glutes','lowback']],
['','^Peso morto com barra hexagonal',['quads','glutes','hams'],['lowback','traps','forearm']],
['','^Peso morto',['hams','glutes','lowback'],['quads','traps','forearm','lats']],
['','Afundos laterais',['quads','adds','glutes'],[]],
['','^Afundos|búlgaro|split|Agachamento pistol',['quads','glutes'],['hams','adds']],
['','Extensão de (pernas|joelho)|[Ss]issy|Agachamento Spanish',['quads'],[]],
['','^Leg press|Prensa de pernas|^Agachamento',['quads','glutes'],['adds','hams']],
['','Flexão de pernas|Nordic|Deslizamento de isquiotibiais',['hams'],['calves']],
['','tibiais',['calves'],[]],
['Peito','Pullover',['chest','lats'],['triceps']],
['','Pullover|braços estendidos',['lats'],['chest','triceps']],
['','Remada alta no cabo para trás',['rdelts','traps'],['lats','biceps']],
['','^Remada alta',['delts','traps'],['biceps']],
['','Face pull|posteriores|Peck deck invertido|Pull-apart|Rotação externa|Cuban press',['rdelts'],['traps']],
['','Rotação interna',['delts'],['chest']],
['','Elevações laterais|Elevação lateral',['delts'],['traps']],
['','Elevações frontais',['delts'],['chest']],
['','Elevações em Y|Elevação Y-T-W',['rdelts','traps'],['delts','lowback']],
['','Superman com remada',['lowback','rdelts'],['traps']],
['','Remada renegada',['lats','abs'],['triceps','delts']],
['','Muscle-up',['lats','triceps'],['chest','biceps']],
['','Barra fixa supinada para bíceps',['biceps','lats'],['forearm']],
['','Supino de pegada fechada|Flexões diamante|Flexões de tríceps|Press JM',['triceps','chest'],['delts']],
['Tríceps','Paralelas|Mergulhos',['triceps'],['chest','delts']],
['','Crucifixo|Cruzamento|Press Svend',['chest'],['delts']],
['','Rosca martelo|Rotação de pulso',['biceps','forearm'],[]],
['','Rosca inversa|pegada inversa|Zottman',['forearm','biceps'],[]],
['','Overhead carry',['delts','abs'],['traps','obl']],
['','Passeio',['traps','forearm'],['abs','obl']],
['Abdominais','Russian twist|Lenhador|Pallof|oblíquo|Prancha lateral|Rotação de tronco|Inclinação lateral|Windshield|Bicicleta abdominal|Escaladores cruzados',['obl'],['abs']],
['Abdominais','Mountain climbers',['abs'],['quads','delts']],
['Abdominais','',['abs'],['obl']],
['','Bird dog',['lowback','glutes'],['abs','rdelts']],
['','Ponte lombar',['glutes','lowback'],['hams']],
['Cardio e corpo inteiro','^Remo|máquina de remo',['lats','quads','glutes'],['hams','biceps','rdelts']],
['Cardio e corpo inteiro','^Natação',['lats','delts'],['chest','triceps','quads']],
['Cardio e corpo inteiro','^Ski ',['lats','triceps','abs'],['delts']],
['Cardio e corpo inteiro','Boxe|boxe|boxing',['delts','chest'],['triceps','abs','obl']],
['Cardio e corpo inteiro','Battle ropes|Corda naval',['delts'],['abs','forearm']],
['Cardio e corpo inteiro','Thruster|wall ball|Man maker|Devil press|Clean and press|Clean and jerk',['quads','glutes','delts'],['triceps','abs','traps']],
['Cardio e corpo inteiro','[Cc]lean|[Ss]natch',['quads','glutes','hams','traps'],['delts','lowback']],
['Cardio e corpo inteiro','Turkish|halo|Windmill',['delts','abs','obl'],['glutes']],
['Cardio e corpo inteiro','Arremesso',['abs','obl','delts'],['chest']],
['Cardio e corpo inteiro','Bear crawl|Crab walk',['delts','abs'],['quads','triceps']],
['Cardio e corpo inteiro','Escalada|VersaClimber',['lats','forearm','biceps'],['quads','abs']],
['Cardio e corpo inteiro','Assault bike',['quads'],['glutes','delts','hams']],
['Cardio e corpo inteiro','Bicicleta|Spinning|Ciclismo',['quads'],['glutes','hams','calves']],
['Cardio e corpo inteiro','trenó|pneu',['quads','glutes'],['hams','delts','calves']],
].map(([g,r,p,s])=>[g,r?new RegExp(r):null,p,s]);
const exRegs=n=>{const d=EXD[n];if(d)return[d[1],d[2]];const gg=exInfo(n).g,r=GRULE.find(([g,re])=>(!g||g==gg)&&(!re||re.test(n)));if(r)return[r[2],r[3]];return GREG[gg]||[[],[]]};
// boneco: frente e costas com os músculos pintados (p = principais, s = secundários, h = mapa de calor 0..1)
// Boneco mais detalhado (03-12-2026, pedido do Telmo): músculos com a forma real (peitoral, abdominais em gomos, deltoide, as cabeças
// do quadríceps, isquiotibiais e gémeos, dorsais em asa…). Desenha-se só o lado esquerdo e espelha-se (MIR). As chaves das regiões são as mesmas de antes.
const MIR=h=>h+`<g transform="matrix(-1 0 0 1 100 0)">${h}</g>`;
const BODY={f:{
traps:MIR('<path d="M45.6 24.5C43 27 38.5 28.6 34 29.6C38.5 30.6 43 30.6 46.3 29.5Z"/>'),
delts:MIR('<path d="M33.2 30.4C27.6 30.4 22.8 33.8 21.6 40.2C21.3 42.6 21.4 44.6 21.9 46.4C23.6 42.4 26.8 39.6 30.3 38.3C31 35.4 31.9 32.6 33.2 30.4Z"/>'),
chest:MIR('<path d="M49.3 31.6C43.8 30.9 37.7 30.9 33.8 31.7C31.4 34.7 30.4 38.6 30.6 42.6C31.6 47 36 50.3 41.6 50.6C45 50.8 47.6 50 49.3 48.6Z"/>'),
biceps:MIR('<path d="M23.4 45.2C21.1 49.6 20.6 55.6 21.6 61.3C22.2 64.3 23.4 66.3 24.4 67.1C26.3 63.2 27.6 57.2 28.2 50.6C27.9 47.2 26 45 23.4 45.2Z"/>'),
forearm:MIR('<path d="M21.4 69.4C18.8 74.6 17.2 81.6 16.6 89.4L16.4 96.2L19.4 96.4C20.6 88.6 22.6 81 24.6 75.4C24.8 72.4 23.6 70.2 21.4 69.4Z"/>'),
abs:MIR('<rect x="44.3" y="52.4" width="5" height="6.6" rx="1.8"/><rect x="44.1" y="60.2" width="5.2" height="6.6" rx="1.8"/><rect x="44" y="68" width="5.3" height="6.8" rx="1.8"/><path d="M44 76.2H49.3V90.6C47.2 89.6 45.4 86.6 44.6 82.6Z"/>'),
obl:MIR('<path d="M34.4 53C35.6 58.6 36.4 65 36.8 71.6C37 76.6 37.6 81.2 39 84.6C40.4 85.8 41.8 85.4 42.8 83.8L42.6 54.4C40 52.6 37 52.2 34.4 53Z"/><path d="M31.6 50.4L34.2 52.6L33.6 57.8L31.8 55Z"/>'),
adds:MIR('<path d="M44.8 98.4C46.6 102.4 47.8 108.4 48.4 116C48.6 119 48.4 121.4 47.8 123C46.2 116.6 44.4 109.4 43 103.6Z"/>'),
quads:MIR('<path d="M34.6 97C32.4 104.6 32.2 114.6 33.6 124.2C34.4 129.4 35.6 133.6 36.8 136.4L38.6 136.2C37.4 125.6 37.6 112.2 39.6 100.4C38.2 98.6 36.6 97.4 34.6 97Z"/><path d="M40.6 99.8C39 110.6 38.8 123 40 134.2L42.4 135.6C43.2 127.6 44.2 117.4 44.2 110.2C44 105.2 42.8 101.6 40.6 99.8Z"/><path d="M45 117.6C43.4 122.6 42.8 128.4 43.2 133.4C44.2 137 46.2 137.6 47.2 134.8C47.6 129.6 47 123 45 117.6Z"/>'),
calves:MIR('<path d="M36.4 144C35.4 150.4 35.6 158.6 37.2 166.4L38.8 172C39.6 164.4 39.8 152.8 38.8 145.4Z"/><path d="M40.4 143.6C40.8 152 40.8 163 40.2 173.6L42 174.6C43.4 165.4 44.2 154.4 43.4 146.8Z"/><path d="M44.4 145.2C45.6 151.6 46 158.6 45.4 165L46.6 162C47.2 156.4 47 150.4 45.8 145.8Z"/>')},
b:{
traps:MIR('<path d="M50 22.6V58.4C48 54.4 46.4 49.4 44.6 44.8C42 39.8 38 35.6 33.2 31.4C38.4 30 43 28 46.2 24.6C47.4 23.4 48.6 22.8 50 22.6Z"/>'),
rdelts:MIR('<path d="M32.6 31C27 30.6 22.6 34 21.6 40.2C21.3 42.6 21.4 44.6 21.9 46.4C24.2 41.8 28.4 38.6 33.6 37.4C33.8 35 33.4 32.8 32.6 31Z"/>'),
triceps:MIR('<path d="M23.2 45.4C20.8 50.2 20.4 56.6 21.4 62.4C22 65.2 23 66.6 24 67.2C26.4 62.2 27.8 55.6 28 49.4C26.8 46.6 25.2 45.2 23.2 45.4Z"/><path d="M28.6 51.6C28.2 56.6 27 61.8 25.4 66.4L27 65.4C28.6 61.2 29.4 56.4 29.2 52Z"/>'),
forearm:MIR('<path d="M21.4 69.4C18.8 74.6 17.2 81.6 16.6 89.4L16.4 96.2L19.4 96.4C20.6 88.6 22.6 81 24.6 75.4C24.8 72.4 23.6 70.2 21.4 69.4Z"/>'),
lats:MIR('<path d="M30.8 39.8C31.6 47.6 33.4 56.6 36.4 64.6C38.4 70 41 74.6 44.6 78.4L46.4 70.6C45.8 63.6 44.4 55.6 42.4 49.6C38.8 45.6 34.6 42.2 30.8 39.8Z"/>'),
lowback:MIR('<path d="M46.4 60.4C45.6 66.6 45 73.4 44.8 79.4C44.8 83.4 45.6 86.6 47 88.6L49.4 88.8V61.8C48.4 61 47.4 60.6 46.4 60.4Z"/>'),
glutes:MIR('<path d="M38 86.4C34.6 89.6 33 94.4 33.4 99.4C33.8 104.4 37 108.4 41.6 109.4C45.4 110.2 48.4 109 49.6 107.2V90.2C46.6 87.4 42.4 85.8 38 86.4Z"/>'),
hams:MIR('<path d="M34.4 110.4C33 117 33.2 125 35 132.4C36 136.6 37.6 139.6 39 141.2L40.4 140.6C39.4 131 39.2 120.4 40 112.2C38.2 111.8 36.2 111.2 34.4 110.4Z"/><path d="M41.6 112.4C41 121 41.2 131.4 42.4 140.6L44.4 141C46 133.6 47 124.2 47.2 116.4C47.2 113.6 47 111.6 46.6 110.6C45 111.8 43.4 112.4 41.6 112.4Z"/>'),
calves:MIR('<path d="M37.4 144.2C35.4 149 35 155.4 36.4 160.8C37.4 164.4 39 166.6 40.4 167L41 146.4C40 145 38.8 144.4 37.4 144.2Z"/><path d="M42.2 146.4L42.6 167.2C44.4 166.2 45.8 163.2 46.4 159.2C47 154.4 46.4 149.4 44.8 145.6C44 145.6 43 145.8 42.2 146.4Z"/><path d="M38.6 169.4C39.2 173.4 40 177 41 179.6L42.4 179.4C42.8 175.6 42.8 172 42.4 169.2Z"/>'),
adds:''}};
// silhueta (cabeça, pescoço, tronco, braço e perna; o lado direito é o espelho)
const SIL='<ellipse cx="50" cy="11.6" rx="7" ry="8.6"/>'+MIR('<path d="M46 18.6L45.6 25.6C42.4 28.2 37.6 29.4 33.4 30.2C27.6 30.6 22.6 34 21.4 40.4C20.8 44.4 20.8 48.4 20.4 52.4C19.6 58 19.8 63.6 20.6 68.6C18.2 74.8 16.4 82 15.6 90L15.2 97.6C13.8 99.6 13.2 102.4 13.4 105.4C13.6 108.4 15 110.4 16.8 110.6C18.6 110.6 19.6 108.6 19.6 105.8L19.8 98.6C21.8 90.4 24.4 82.4 26.6 75.4C27.6 72.2 28.2 68.6 28.6 65.4C29.6 60.8 30.2 56 30.8 51.4C32.6 57.4 34 64.4 34.4 71.6C34.6 77 34.2 82 33.2 86.4C32.2 91.6 32 97 32.2 102.4C31.8 112.6 32.6 124 35 135C35.8 138.6 35.8 141.8 35.2 145.2C34 152.6 34.4 160.8 36.6 168.8C37.6 172.6 38.6 176.6 38.8 180.4L38 185.4C37.2 187.8 38.4 189.4 41 189.4C43.4 189.4 44.8 188.4 44.6 186.4L44.2 180.4C44.8 175.6 46 170.4 46.8 165C47.8 158 47.4 151 46.6 145.4C46.4 142.4 46.8 139.4 47.4 136.4C48.6 127.6 49.4 117.6 49.6 107.6L50 104.6V18.6Z"/>');
function bodySvg(p,s,h,col){col=col||'var(--area)';const P=new Set(p||[]),Q=new Set(s||[]);const fig=(k,l)=>`<svg viewBox="0 0 100 196" class="bfig"><g fill="color-mix(in srgb,var(--tx) 8%,transparent)">${SIL}</g><g stroke="var(--card)" stroke-width=".7" stroke-linejoin="round">${Object.entries(BODY[k]).map(([r,sh])=>{const v=h?h[r]||0:P.has(r)?1:Q.has(r)?.45:0;return sh?`<g fill="${v?col:'color-mix(in srgb,var(--tx) 17%,transparent)'}" fill-opacity="${v?Math.max(.25,v):1}">${sh}</g>`:''}).join('')}</g><text x="50" y="195" text-anchor="middle" font-size="8" fill="var(--mut)">${l}</text></svg>`;
return `<div class="body2">${fig('f',x('bf_f'))}${fig('b',x('bf_b'))}</div>`}
const RNAME={chest:['Peito','Chest'],delts:['Ombros','Shoulders'],rdelts:['Ombros (trás)','Rear delts'],biceps:['Bíceps','Biceps'],triceps:['Tríceps','Triceps'],forearm:['Antebraço','Forearm'],abs:['Abdominais','Abs'],obl:['Oblíquos','Obliques'],traps:['Trapézio','Traps'],lats:['Dorsais','Lats'],lowback:['Lombar','Lower back'],glutes:['Glúteos','Glutes'],quads:['Quadríceps','Quads'],hams:['Isquiotibiais','Hamstrings'],calves:['Gémeos','Calves'],adds:['Adutores','Adductors']};
function exInfoCard(n){const [p,s]=exRegs(n),d=EXD[n];return `<div class="card">${bodySvg(p,s)}<div class="mprow"><span class="grow mut">${x('eq')}<div style="font-size:12px">${x('eq_ch')}</div></span>${eqSel(n)}</div><div class="mprow"><span class="grow mut">${x('mus_p')}</span><b>${p.map(r=>lx(RNAME[r])).join(', ')||'–'}</b></div>${s.length?`<div class="mprow"><span class="grow mut">${x('mus_s')}</span><span>${s.map(r=>lx(RNAME[r])).join(', ')}</span></div>`:''}<div class="mprow"><span class="grow mut">${x('uni')}</span><span>${isUni(n)?'✓ '+x('yes'):x('no')}</span></div>${d&&d[3]?`<div class="mut" style="margin-top:8px">💡 ${esc(d[3])}</div>`:''}</div>`}

// --- recordes de cada exercício ---
function prOf(n){const t=exInfo(n).t,ws=S.workouts.filter(w=>w.ex.some(e=>e.name===n));if(!ws.length)return null;let b=null,bd='',hv=0,hvd='',rp=0,rpd='',sv=0,svd='',s1=null,s1d='';
ws.forEach(w=>w.ex.filter(e=>e.name===n).forEach(e=>{const ss=e.sets.filter(z=>z.ty!='w');ss.forEach(z=>{const v=e1rm(t,z);if(!b||v>e1rm(t,b)){b=z;bd=w.date}if(+z.kg>hv){hv=+z.kg;hvd=w.date}if(+z.reps>rp){rp=+z.reps;rpd=w.date}const v1=(+z.kg||0)*(+z.reps||0);if(v1>0&&(!s1||v1>(+s1.kg||0)*(+s1.reps||0))){s1=z;s1d=w.date}});
const vv=ss.reduce((a,z)=>a+(+z.kg||0)*(+z.reps||0),0)*(e.uni?2:1);if(vv>sv){sv=vv;svd=w.date}}));
const last=[bd,hvd,rpd,svd].filter(Boolean).sort().pop();return{n,t,b,bd,e1:b?e1rm(t,b):0,hv,hvd,rp,rpd,sv,svd,s1,s1d,cnt:ws.length,last}}
function repMax(n){const t=exInfo(n).t;if(t!='wr'&&t!='wb')return'';const ss=S.workouts.flatMap(w=>w.ex.filter(e=>e.name===n).flatMap(e=>e.sets.filter(z=>z.ty!='w').map(z=>({...z,d:w.date}))));
const rows=[1,2,3,5,8,10,12,15].map(r=>{const c=ss.filter(z=>+z.reps>=r);if(!c.length)return null;const m=c.reduce((a,z)=>+z.kg>+a.kg?z:a);return[r,m]}).filter(Boolean);if(!rows.length)return'';
return `<div class="card"><h2>🏆 ${x('rm_t')}</h2><div class="mut" style="margin-bottom:6px">${x('rm_h')}</div>${rows.map(([r,m])=>`<div class="mprow"><span class="grow"><b>${r} RM</b></span><b>${fu('w',m.kg)}</b><span class="mut" style="width:96px;text-align:right">${m.reps} reps · ${fd(m.d)}</span></div>`).join('')}</div>`}
let RCQ='';
function openRC(){const p=$('#rc');p.style.display='block';const ns=[...new Set(S.workouts.flatMap(w=>w.ex.map(e=>e.name)))],l=ns.map(prOf).filter(Boolean).sort((a,b)=>String(b.last).localeCompare(String(a.last)));
p.innerHTML=`<div class="w" style="padding-bottom:40px"><div style="display:flex;align-items:center;gap:6px"><h1 style="flex:1;font-size:26px">🏆 ${x('rc_t')}</h1><button class="btn red" onclick="$('#rc').style.display='none'">✕</button></div>
<div class="mut" style="margin-bottom:8px">${x('rc_h')}</div>${l.length>6?`<input class="fsrch" style="color:var(--tx)" placeholder="🔍 ${x('srex')}" oninput="RCQ=norm(this.value);document.querySelectorAll('#rc .rcc').forEach(e=>e.style.display=!RCQ||e.dataset.q.includes(RCQ)?'':'none')">`:''}
${l.map(r=>{const w=r.t=='wr'||r.t=='wb';return `<div class="card rcc" data-q="${esc(norm(xn(r.n)+' '+r.n))}" style="cursor:pointer" data-n="${esc(r.n)}" onclick="openEH(this.dataset.n)"><div style="display:flex;align-items:baseline;gap:8px"><b class="grow" style="font-size:16px">${esc(xn(r.n))}</b><span class="mut">${r.cnt}× · ${fd(r.last)}</span></div>
<div class="evg">${w?`<div><span class="mut">${x('rc_e1')}</span><b>${fu('w',Math.round(r.e1*10)/10)}</b></div><div><span class="mut">${x('rc_hv')}</span><b>${fu('w',r.hv)}</b></div><div><span class="mut">${x('rc_bs')}</span><b>${r.b?(r.t=='wb'?'+':r.t=='ab'?'−':'')+fu('w',r.b.kg):'–'}</b>${r.b?`<small class="mut">× ${r.b.reps||0} reps</small>`:''}</div></div><div class="evg"><div><span class="mut">${x('rc_sv1')}</span><b>${r.s1?fvol((+r.s1.kg||0)*(+r.s1.reps||0)):'–'}</b>${r.s1?`<small class="mut">${pfmt(r.t,r.s1)}</small>`:''}</div><div><span class="mut">${x('rc_rp2')}</span><b>${r.rp||'–'}</b></div><div><span class="mut">${x('rc_sv')}</span><b>${r.sv?fvol(r.sv):'–'}</b></div>`:r.t=='dd'||r.t=='d'?rcCar(r):`<div><span class="mut">${x('bst')}</span><b>${r.b?pfmt(r.t,r.b):'–'}</b></div><div><span class="mut">${x('rc_rp')}</span><b>${r.rp||'–'}</b></div><div><span class="mut">${x('sess')}</span><b>${r.cnt}</b></div>`}</div></div>`}).join('')||`<div class="card empty"><span class="em">🏆</span>${x('nhs')}</div>`}</div>`}

// --- calendário do Perfil: filtros e resumo do mês ---
let CF='all';
function calCell(d,td){const G=goal(),k=tot(d)[0],hs=S.habits.length?habsOn(d):[],hp=hs.length?hs.filter(h=>hdone(h,d)).length/hs.length:0,wo=S.workouts.some(w=>w.date===d);
if(d>td)return['cfut',''];if(CF=='tr')return[wo?'cw':'',''];if(CF=='nut')return[k>300?(Math.abs(k-G[0])<=G[0]*.1?'cn-ok':k>G[0]?'cn-hi':'cn-lo'):'',''];
if(CF=='hab')return['',hp?`background:color-mix(in srgb,var(--c-hab) ${Math.round(15+hp*75)}%,var(--bd));color:${hp>.6?'#fff':'var(--tx)'}`:''];
// «Tudo» (03-12-2026, reporte #23 «o calendário está confuso»): três barrinhas fixas por dia (treino · nutrição · hábitos), cada uma com a cor da sua área
const nc=k>300?(Math.abs(k-G[0])<=G[0]*.1?'ok':k>G[0]?'hi':'lo'):'';return['call','',`<span class="cbar"><i class="bt${wo?' on':''}"></i><i class="bn ${nc}"></i><i class="bh" style="${hp?`opacity:${(.3+hp*.7).toFixed(2)};background:var(--c-cal-h)`:''}"></i></span>`]}
function calView(md,td){const G=goal(),el=md.filter(d=>d<=td),kc=el.filter(kcOk).map(d=>tot(d)[0]).filter(v=>v>300),ws=S.workouts.filter(w=>md.includes(w.date));
const leg={all:`<span class="clg"><i class="bt on"></i> ${x('treino')}</span><span class="clg"><i class="bn ok"></i><i class="bn lo"></i><i class="bn hi"></i> ${x('nutri')} (${x('cl_ok')} · ${x('cl_lo')} · ${x('cl_hi')})</span><span class="clg"><i class="bh" style="background:var(--c-cal-h)"></i> ${x('habitos')} (${x('cl_more')})</span>`,tr:`■ ${x('wo')}`,nut:`<i class="lg cn-ok"></i> ${x('cl_ok')} <i class="lg cn-lo"></i> ${x('cl_lo')} <i class="lg cn-hi"></i> ${x('cl_hi')}`,hab:x('cl_hab')}[CF];
return `<div class="seg" style="margin-bottom:8px">${[['all',x('cl_all')],['tr',x('treino')],['nut',x('nutri')],['hab',x('habitos')]].map(([k,l])=>`<button class="${CF==k?'on':''}" style="font-size:13px" onclick="CF='${k}';R()">${l}</button>`).join('')}</div>
<div class="cal">${DN().map(d=>`<i class="cdn">${d.slice(0,3)}</i>`).join('')}${'<i style="background:none"></i>'.repeat(dow(md[0]))}${md.map(d=>{const [c,st,ex]=calCell(d,td);return `<button class="${c} ${d==CD?'sel':''}" style="${st}" onclick="A.cd('${d}')"><b>${+d.slice(8)}</b>${ex||''}</button>`}).join('')}</div>
<div class="mut" style="margin-top:8px;font-size:12px">${leg}</div>
<div class="evg"><div><span class="mut">${x('wo')}</span><b>${ws.length}</b></div><div><span class="mut">kcal Ø</span><b>${kc.length?Math.round(kc.reduce((a,b)=>a+b,0)/kc.length):'–'}<small> / ${G[0]}</small></b></div><div><span class="mut">${x('hb')}</span><b>${habPct(el)}%</b></div></div>
<div class="evg"><div><span class="mut">${x('co_logd')}</span><b>${kc.length}<small> / ${el.length}</small></b></div><div><span class="mut">${x('ev_vol')}</span><b>${fvol(ws.reduce((a,w)=>a+vol(w),0))}</b></div><div><span class="mut">${x('ev_time')}</span><b>${numL(Math.round(ws.reduce((a,w)=>a+(+w.dur||0),0)/60*10)/10)} h</b></b></div></div>`}
// resumo da nutrição de um dia (vai no detalhe do dia do calendário)
function dayNut(d){const t=tot(d),G=goal();if(t[0]<1)return'';return `<div class="mprow"><span class="grow">🍽️ ${Math.round(t[0])} / ${G[0]} kcal</span><span class="mut">P ${Math.round(t[1])} · C ${Math.round(t[2])} · G ${Math.round(t[3])}</span><button class="lnk ar" style="font-size:13px" onclick="ND='${d}';A.tab('nutri')">›</button></div>`}

// --- Definições: Guardar / Cancelar ---
// As alterações de Geral (nome, descanso, personalização), Corpo e Atividade ficam num rascunho (SDR) até carregar em Guardar.
// Idioma, tema e unidades mudam logo, porque se vê o resultado na hora.
let SDR=null;
const sdraft=()=>{if(!SDR)SDR=JSON.parse(JSON.stringify(S.set));return SDR};
const SDINST=['lang','theme','acc','uw','ud','uh','uv']; // mudam logo, fora do rascunho
const sdStrip=o=>{const c={...o};SDINST.forEach(k=>delete c[k]);return JSON.stringify(c)};
const sdirty=()=>!!SDR&&sdStrip(SDR)!==sdStrip(S.set);
const withSet=(st,f)=>{const o=S.set;S.set=st;try{return f()}finally{S.set=o}};
const glOpen=()=>$('#gl').style.display=='block';
function sdSave(){if(!SDR)return;const c={...SDR};SDINST.forEach(k=>delete c[k]);Object.assign(S.set,c);SDR=null;try{akSync()}catch(e){}save();if(ST)drawST();if(glOpen())drawGL();R()}
function sdCancel(){SDR=null;if(ST)drawST();if(glOpen())drawGL()}
function sdBar(){return sdirty()?`<div class="sdbar"><button class="btn alt" onclick="sdCancel()">${x('cn')}</button><button class="btn ar" style="flex:1" onclick="sdSave()">💾 ${x('sv_ch')}</button></div>`:''}
const sdUpd=()=>{['#sdb','#gsdb'].forEach(q=>{const e=$(q);if(e)e.innerHTML=sdBar()})};
// cartão de personalização (aba Geral)
function persCard(){const s=sdraft(),sg=(k,o)=>`<div class="seg">${o.map(([v,l])=>`<button class="${(s[k]??o[0][0])==v?'on':''}" onclick="sdraft().${k}=${typeof v=='string'?`'${v}'`:v};drawST()">${l}</button>`).join('')}</div>`;
return `<div class="card"><h2>🎨 ${x('pers')}</h2><div class="mut" style="margin:6px 0 4px">${x('ps_nut')}</div>${sg('nview',[['left',x('ps_left')],['eaten',x('ps_eat')]])}
<div class="mut" style="margin:12px 0 4px">${x('ps_home')}</div><select onchange="sdraft().home=this.value;sdUpd()">${['hoje','habitos','treino','nutri','perfil'].map(k=>`<option value="${k}" ${(s.home||'hoje')==k?'selected':''}>${x(k)}</option>`).join('')}</select>
<div class="mut" style="margin:12px 0 4px">${x('ps_today')}</div>${[['hTasks','tarefas'],['hMood','mood']].map(([k,l])=>`<label class="tgl"><input type="checkbox" ${s[k]!==0?'checked':''} onchange="sdraft().${k}=this.checked?1:0;sdUpd()"> ${x(l)}</label>`).join('')}</div>`}

Object.assign(D,{defon:['padrão','default'],thisw:['esta semana','this week'],fl:['faltam','left'],keaten:['Calorias consumidas','Calories eaten'],nvtg:['Mudar entre o que falta e o que já comeste','Switch between remaining and eaten'],wcus:['Outra quantidade','Other amount'],dl:['Apagar','Delete'],
eq:['Equipamento','Equipment'],eq_m:['Máquina','Machine'],eq_c:['Cabo','Cable'],eq_h:['Halteres','Dumbbells'],eq_e:['Elástico','Band'],eq_b:['Barra','Barbell'],eq_pc:['Peso corporal','Bodyweight'],mus_p:['Músculos principais','Main muscles'],mus_s:['Também trabalha','Also works'],uni:['Unilateral (um lado de cada vez)','Unilateral (one side at a time)'],yes:['sim','yes'],no:['não','no'],bf_f:['Frente','Front'],bf_b:['Costas','Back'],
rm_t:['Recordes por repetições','Rep records'],rm_h:['O peso mais alto que já fizeste para pelo menos estas repetições.','The heaviest weight you have done for at least these reps.'],rc_t:['Recordes','Records'],rc_h:['O teu melhor em cada exercício. Toca para ver a evolução e os recordes por repetições.','Your best in each exercise. Tap to see progress and rep records.'],rc_e1:['1RM estimado','Est. 1RM'],rc_hv:['Mais pesado','Heaviest'],rc_bs:['Melhor série','Best set'],rc_rp:['Mais reps','Most reps'],srex:['Procurar exercício','Search exercise'],
cl_all:['Tudo','All'],cl_ok:['na meta','on target'],cl_lo:['abaixo','under'],cl_hi:['acima','over'],cl_more:['mais forte = mais feitos','stronger = more done'],cl_hab:['Quanto mais escuro, mais hábitos cumpridos.','Darker means more habits done.'],
sv_ch:['Guardar alterações','Save changes'],uns_q:['Tens alterações por guardar. Sair sem guardar?','You have unsaved changes. Leave without saving?'],pers:['Personalização','Personalisation'],ps_nut:['Na Nutrição mostrar','In Nutrition show'],ps_left:['O que falta','Remaining'],ps_eat:['O que comi','Eaten'],ps_home:['Ecrã ao abrir a app','Screen when opening the app'],ps_today:['Mostrar no Hoje','Show on Today'],unib:['Unilateral','Unilateral'],unis:['cada lado','each side']});

// --- hábitos automáticos (02-12-2026, reportes do Telmo) ---
// Campo novo e opcional nos hábitos: h.ak (o hábito marca-se sozinho com os registos; também se pode marcar à mão):
//  'kcal' calorias do dia a ±10 % da meta · 'prot' proteína ≥ 90 % da meta · 'mac' calorias a ±10 % e P/C/G a ±15 %
//  'wk' houve treino nesse dia (semanal: «Treinar 4× por semana») · 'car:<tipo>' houve esse cardio no treino (tipos da Atividade)
//  'stp' passos (marca-se à mão: uma web app no iPhone não consegue ler a app Saúde)
const AKC={run:/corrida|sprint|running/,walk:/caminhada|hiking|walk/,tread:/passadeira|treadmill/,bike:/bicicleta|ciclismo|assault bike|cycling/,spin:/spinning|bicicleta estatica/,swim:/natacao(?! \()|swimming/,ell:/eliptica|elliptical/,row:/remo|rowing/,stair:/escada|stair/,hiit:/hiit|circuito|burpee/,team:/futebol|basquet|football|basketball/,padel:/padel|tenis|tennis/};
function akNut(d){const t=tot(d),g=goal();return{t,g,kok:t[0]>0&&g[0]>0&&Math.abs(t[0]-g[0])<=g[0]*.1}}
function akDone(k,d){if(!k||d>day())return false;
if(k=='wk')return S.workouts.some(w=>w.date===d);
if(k.startsWith('car:')){const re=AKC[k.slice(4)];return S.workouts.some(w=>w.date===d&&w.ex.some(e=>{const s=norm(e.name+' '+(EN[e.name]||''));return re?re.test(s):exInfo(e.name).g=='Cardio e corpo inteiro'}))}
if(k=='kcal'||k=='prot'||k=='mac'){const{t,g,kok}=akNut(d);if(k=='kcal')return kok;if(k=='prot')return g[1]>0&&t[1]>=g[1]*.9;return kok&&[1,2,3].every(i=>g[i]>0&&Math.abs(t[i]-g[i])<=g[i]*.15)}
return false}
function akSub(h,d){const k=h.ak;if(k=='kcal'||k=='prot'||k=='mac'){const{t,g}=akNut(d);return k=='kcal'?`🎯 ${Math.round(t[0])}/${g[0]} kcal`:k=='prot'?`🥩 ${Math.round(t[1])}/${g[1]} g`:`P ${Math.round(t[1])}/${g[1]} · C ${Math.round(t[2])}/${g[2]} · G ${Math.round(t[3])}/${g[3]}`}
if(k=='stp')return `👣 ${x('ak_stph')}`;return ''}
// propostas: o que ainda não existe, a partir das metas e da Atividade (dias de musculação, cardio, passos)
function akList(){const s=S.set,o=[['kcal','🎯',['Meta de calorias','Calorie goal'],'d',0],['prot','🥩',['Meta de proteína','Protein goal'],'d',0],['mac','📊',['Meta de macros','Macros goal'],'d',0]];
if(+s.sd>0)o.push(['wk','🏋️',[`Treinar ${s.sd}× por semana`,`Train ${s.sd}× a week`],'w',+s.sd]);else o.push(['wk','🏋️',['Treinar 3× por semana','Train 3× a week'],'w',3]);
Object.entries(carCnt(s)).forEach(([t,n])=>{const C=CARDIO[t];o.push(['car:'+t,C[1],[`${C[2][0]} ${n}× por semana`,`${C[2][1]} ${n}× a week`],'w',Math.min(7,n)])});
if(+s.stp>0)o.push(['stp','👣',[`${(+s.stp).toLocaleString(LC())} passos por dia`,`${(+s.stp).toLocaleString(LC())} steps a day`],'d',0]);
return o.filter(([k])=>!S.habits.some(h=>h.ak==k||(k=='wk'&&h.auto)))}
// sessões por semana de cada tipo de cardio da Atividade (várias linhas do mesmo tipo somam)
const carCnt=(s=S.set)=>{const o={};(Array.isArray(s.cardio)?s.cardio:[]).forEach(c=>{if(typeof CARDIO!='undefined'&&CARDIO[c.t]&&+c.n>0)o[c.t]=(o[c.t]||0)+Math.round(+c.n)});return o};
// 06-12-2026 (reporte do Telmo: «meti 3× nas corridas e os hábitos não atualizaram»): ao guardar a Atividade, os hábitos automáticos
// que já existem acompanham o número de vezes por semana (e o nome, se ainda for o nome automático). Devolve 1 se mudou algo.
function akSync(){let ch=0;const s=S.set,cn=carCnt(s);(S.habits||[]).forEach(h=>{const k=h.ak;if(!k||h.f!='w')return;let n=0,nm=null;
if(k.startsWith('car:')){const t=k.slice(4);if(cn[t]>0){n=Math.min(7,cn[t]);nm=[`${CARDIO[t][2][0]} ${cn[t]}× por semana`,`${CARDIO[t][2][1]} ${cn[t]}× a week`]}}
else if(k=='wk'&&+s.sd>0){n=Math.min(7,+s.sd);nm=[`Treinar ${s.sd}× por semana`,`Train ${s.sd}× a week`]}
if(!n)return;if(+h.t!==n){h.t=n;ch=1}if(/^.+ \d+× (por semana|a week)$/.test(h.name||'')){const v=lx(nm);if(h.name!==v){h.name=v;ch=1}}});return ch}
function akCard(){const l=akList();if(!l.length)return'';return `<div class="card"><h2>⚡ ${x('ak_t')}</h2><div class="mut" style="margin-bottom:8px">${x('ak_h')}</div><div class="chips" style="flex-wrap:wrap">${l.map(([k,e,n,f,t])=>`<button class="chip" onclick="akAdd('${k}',this)">＋ ${e} ${esc(lx(n))}</button>`).join('')}</div></div>`}
function akAdd(k,el){const r=akList().find(z=>z[0]==k);if(!r)return;const[,e,n,f,t]=r;S.habits.push({id:Date.now(),done:{},name:lx(n),emoji:e,f,days:[],t:f=='w'?t:0,aw:0,ak:k});save();if(el&&el.closest('#st'))el.outerHTML=`<span class="chip on">✓ ${e} ${esc(lx(n))}</span>`;else R()}
Object.assign(D,{ak_t:['Hábitos automáticos','Automatic habits'],ak_h:['Marcam-se sozinhos com o que registas (comida, treinos, cardio). Toca para criar.','They tick themselves from what you log (food, workouts, cardio). Tap to create.'],ak_stph:['marca à mão (o iPhone não deixa ler a app Saúde)','tick by hand (iPhone does not let web apps read Health)']});

// --- líquidos (05-12-2026, reporte #36): as bebidas registadas nas refeições (leite, sumo, café…) contam para a
// hidratação, ao lado da água, e mostram as calorias que trazem. Calculado na hora a partir do registo: nada novo é guardado.
const LQE=n=>/leite|milk|kefir|iogurte líquido/i.test(n)?'🥛':/café|coffee|expresso|espresso/i.test(n)?'☕':/chá|tea\b/i.test(n)?'🍵':/sumo|néctar|juice|laranja/i.test(n)?'🧃':/cerveja|beer/i.test(n)?'🍺':/vinho|wine/i.test(n)?'🍷':/cola|refrigerante|soda|ice tea|limonada|energ|isotónic/i.test(n)?'🥤':/batido|smoothie|shake|proteína/i.test(n)?'🥤':/caldo|sopa/i.test(n)?'🍲':'💧';
function liqDrinks(d){const lg=S.nlog[d]||{},o=[];Object.keys(lg).forEach(m=>{if(m=='w'||!Array.isArray(lg[m]))return;lg[m].forEach(e=>{const f=fInfo(e.n);if(f&&isLiq(f)&&+e.g>0){const w=/^(água|water)\b/i.test(e.n)&&!(f.v[0]>0),ml=Math.round(+e.g);o.push({n:e.n,m,w,ml,h:w?ml:liqHyd(e.n,f,ml),kc:(f.v[0]||0)*e.g/100,e:w?'💧':LQE(e.n)})}})});return o}
// quanto hidrata cada bebida (05-12-2026, pedido do Telmo: «250 ml de vinho não são 250 ml de água»):
// álcool: o corpo perde ~10 ml de urina por grama de álcool (Hobson & Maughan 2010; Polhuis 2017), por isso
// hidrata = ml − 10 × g de álcool (nunca abaixo de 0): 330 ml de cerveja 5 % ≈ 200 ml, 250 ml de vinho 13 % ≈ 0 ml.
// Os gramas de álcool vêm do alimento (nutriente «alc») ou, se faltarem, do teor típico pelo nome.
// Sem álcool: café ≈ 90 %, refrigerantes/energéticas ≈ 90 % (cafeína/açúcar), o resto (leite, sumo, chá, bebidas vegetais) = 100 %.
const ALCI=NU.findIndex(n=>n[0]=='alc');
function liqAbv(n){const s=norm(n);if(/sem alcool|0[.,]0|alcohol.free|non.alcoholic/.test(s))return 0;
return /whisk|vodka|gin\b|rum\b|aguardente|tequila|brandy|conhaque|cognac/.test(s)?40:/licor|liqueur/.test(s)?25:/porto|port wine|vinho do porto|moscatel|madeira/.test(s)?19:/espumante|champanhe|champagne|prosecco|cava\b/.test(s)?12:/vinho|wine|sangria/.test(s)?(/sangria/.test(s)?8:12.5):/cerveja|beer|sidra|cider|imperial|fino\b/.test(s)?5:0}
function liqHyd(n,f,ml){const a=ALCI>=0&&+f.v[ALCI]>0?f.v[ALCI]*ml/100:ml*liqAbv(n)/100*.789;if(a>0)return Math.max(0,Math.round(ml-10*a));
const s=norm(n);return Math.round(ml*(/cafe|coffee|expresso|espresso/.test(s)?.9:/cola|refrigerante|soda|energ|red bull|monster/.test(s)?.9:1))}
// água posta numa refeição conta como água; as outras bebidas à parte, pelo que hidratam de verdade (h)
const liqML=d=>liqDrinks(d).reduce((a,b)=>a+(b.w?0:b.h),0),liqW=d=>liqDrinks(d).reduce((a,b)=>a+(b.w?b.ml:0),0);
const LIQC='~liq'; // filtro da pesquisa de comida: todos os líquidos (isLiq), não só a categoria Bebidas
Object.assign(D,{wg_t:['Meta de água por dia','Daily water goal'],wg_auto:['Automática','Automatic'],wg_oth:['Outra','Other'],wg_bad:['Escreve um valor entre 300 e 8000 ml.','Enter a value between 300 and 8000 ml.'],wg_h:['Automática = 35 ml por kg do teu peso ({w}). Em dias de muito calor ou treino longo, bebe mais.','Automatic = 35 ml per kg of your weight ({w}). On very hot days or long workouts, drink more.'],liq:['Líquidos','Fluids'],liq_o:['Outras bebidas','Other drinks'],liq_h:['→ 💧 = o que hidrata de verdade (o álcool faz perder líquido; o café um pouco).','→ 💧 = what actually hydrates (alcohol makes you lose fluid; coffee slightly).'],liq_add:['Bebida com calorias','Drink with calories'],liq_addh:['Leite, sumo, café, batido, pré-treino… Escolhe a refeição: as calorias contam lá e os ml aparecem aqui sozinhos.','Milk, juice, coffee, shake, pre-workout… Pick the meal: calories count there and the ml show up here automatically.']});

// recordes de cardio (05-12-2026, revisão): «Mais reps» não faz sentido numa corrida. Mostra a maior distância, o maior tempo
// e o melhor ritmo (só séries com distância e tempo) — numa série ou na sessão inteira, o que for maior.
function rcCar(r){let d=0,t=0,p=0;S.workouts.forEach(w=>w.ex.forEach(e=>{if(e.name!==r.n)return;const ss=e.sets.filter(z=>z.ty!='w'),sd=ss.reduce((a,z)=>a+(+z.dist||0),0),st=ss.reduce((a,z)=>a+(+z.time||0),0);
d=Math.max(d,sd);t=Math.max(t,st);ss.forEach(z=>{if(+z.dist>=.2&&+z.time>0){const q=z.time/z.dist;if(!p||q<p)p=q}})}));const mi=S.set.ud=='mi';
return r.t=='dd'?`<div><span class="mut">${x('rc_cd')}</span><b>${d?fu('d',d):'–'}</b></div><div><span class="mut">${x('rc_cp')}</span><b>${p?mmss(Math.round(mi?p*1.609344:p))+' /'+U.d():'–'}</b></div><div><span class="mut">${x('rc_ct')}</span><b>${t?hms(Math.round(t)):'–'}</b></div>`
:`<div><span class="mut">${x('rc_ct')}</span><b>${t?hms(Math.round(t)):'–'}</b></div><div><span class="mut">${x('sess')}</span><b>${r.cnt}</b></div><div></div>`}
Object.assign(D,{rc_cd:['Mais longe','Longest'],rc_cp:['Melhor ritmo','Best pace'],rc_ct:['Mais tempo','Longest time']});
