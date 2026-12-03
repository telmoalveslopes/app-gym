// ===== Mais personalização, água, recordes, músculos, unilaterais, calendário e Guardar/Cancelar =====
// Campos novos (só acrescentados): S.set.nview ('left' | 'eaten'), S.set.home (ecrã inicial), S.set.hTasks, S.set.hMood (mostrar no Hoje),
// S.exUni {exercício: 1|0} (preferência unilateral), e.uni nos exercícios dos treinos (volume conta os dois lados).
const NLV=()=>S.set.nview!='eaten';

// --- água: escolher a quantidade bebida ---
function waterCard(d){const l=((S.nlog[d]||{}).w||[]),ml=wml(d),wg=wgoal(),p=Math.min(100,wg?ml/wg*100:0),q=S.set.uv=='oz'?[5,8,12,16,24]:[150,250,330,500,750];
return `<div class="card"><div class="meal"><b class="grow">💧 ${x('wtr')}</b><span class="mut"><b style="color:var(--tx)">${uIn('v',ml)}</b> / ${fu('v',wg)}</span></div>
<div class="wbar"><i style="width:${p}%"></i></div>
<div class="chips" style="margin-top:10px">${q.map(v=>{const m=S.set.uv=='oz'?Math.round(v*29.5735):v;return `<button class="chip" onclick="A.wadd(${m})">＋ ${v} ${U.v()}</button>`}).join('')}</div>
<div style="display:flex;gap:8px;margin-top:8px"><input id="wcus" type="number" inputmode="decimal" placeholder="${x('wcus')} (${U.v()})"><button class="btn" onclick="const v=+uOut('v',$('#wcus').value);if(v>0)A.wadd(v)">＋</button></div>
${l.length?`<div class="wlog">${l.map((e,i)=>`<span class="wit">${fu('v',e.g)}<button onclick="A.wtdel(${i})" title="${x('dl')}">✕</button></span>`).join('')}</div>`:''}</div>`}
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
const exEquip=n=>EXD[n]?EXD[n][0]:/smith/i.test(n)?'Smith':/máquina|machine|leg press|peck|hack/i.test(n)?x('eq_m'):/cabo|polia/i.test(n)?x('eq_c'):/halter/i.test(n)?x('eq_h'):/kettlebell/i.test(n)?'Kettlebell':/elástico/i.test(n)?x('eq_e'):/landmine/i.test(n)?'Landmine':/barra/i.test(n)?x('eq_b'):x('eq_pc');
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
const BODY={f:{chest:'<ellipse cx="41.5" cy="46" rx="8.5" ry="6"/><ellipse cx="58.5" cy="46" rx="8.5" ry="6"/>',delts:'<circle cx="29.5" cy="39" r="6"/><circle cx="70.5" cy="39" r="6"/>',biceps:'<ellipse cx="24.5" cy="57" rx="4.3" ry="9"/><ellipse cx="75.5" cy="57" rx="4.3" ry="9"/>',
forearm:'<ellipse cx="21.5" cy="80" rx="3.8" ry="10"/><ellipse cx="78.5" cy="80" rx="3.8" ry="10"/>',abs:'<rect x="43.5" y="54" width="13" height="28" rx="4"/>',obl:'<ellipse cx="37.5" cy="68" rx="3.6" ry="9"/><ellipse cx="62.5" cy="68" rx="3.6" ry="9"/>',
adds:'<ellipse cx="46.5" cy="104" rx="3" ry="9"/><ellipse cx="53.5" cy="104" rx="3" ry="9"/>',quads:'<ellipse cx="41" cy="114" rx="6.5" ry="18"/><ellipse cx="59" cy="114" rx="6.5" ry="18"/>',calves:'<ellipse cx="41.5" cy="158" rx="4" ry="13"/><ellipse cx="58.5" cy="158" rx="4" ry="13"/>',traps:'<path d="M43 30 L50 34 L57 30 L55 34 L45 34Z"/>'},
b:{traps:'<path d="M40 31 Q50 27 60 31 L56 48 L50 52 L44 48Z"/>',rdelts:'<circle cx="29.5" cy="39" r="6"/><circle cx="70.5" cy="39" r="6"/>',lats:'<path d="M35 44 Q38 66 46 76 L46 52Z"/><path d="M65 44 Q62 66 54 76 L54 52Z"/>',triceps:'<ellipse cx="24.5" cy="57" rx="4.3" ry="9"/><ellipse cx="75.5" cy="57" rx="4.3" ry="9"/>',
forearm:'<ellipse cx="21.5" cy="80" rx="3.8" ry="10"/><ellipse cx="78.5" cy="80" rx="3.8" ry="10"/>',lowback:'<rect x="44" y="70" width="12" height="15" rx="4"/>',glutes:'<ellipse cx="43" cy="96" rx="7.5" ry="7.5"/><ellipse cx="57" cy="96" rx="7.5" ry="7.5"/>',
hams:'<ellipse cx="41.5" cy="121" rx="6" ry="15"/><ellipse cx="58.5" cy="121" rx="6" ry="15"/>',calves:'<ellipse cx="41.5" cy="155" rx="5" ry="12"/><ellipse cx="58.5" cy="155" rx="5" ry="12"/>',adds:''}};
const SIL='<circle cx="50" cy="13" r="9"/><rect x="46" y="20" width="8" height="8"/><rect x="31" y="28" width="38" height="62" rx="13"/><rect x="18" y="33" width="12" height="70" rx="6"/><rect x="70" y="33" width="12" height="70" rx="6"/><rect x="35.5" y="86" width="13.5" height="104" rx="6.5"/><rect x="51" y="86" width="13.5" height="104" rx="6.5"/>';
function bodySvg(p,s,h,col){col=col||'var(--area)';const P=new Set(p||[]),Q=new Set(s||[]);const fig=(k,l)=>`<svg viewBox="0 0 100 196" class="bfig"><g fill="color-mix(in srgb,var(--tx) 9%,transparent)">${SIL}</g>${Object.entries(BODY[k]).map(([r,sh])=>{const v=h?h[r]||0:P.has(r)?1:Q.has(r)?.45:0;return sh?`<g fill="${v?col:'color-mix(in srgb,var(--tx) 16%,transparent)'}" opacity="${v?Math.max(.25,v):1}">${sh}</g>`:''}).join('')}<text x="50" y="195" text-anchor="middle" font-size="8" fill="var(--mut)">${l}</text></svg>`;
return `<div class="body2">${fig('f',x('bf_f'))}${fig('b',x('bf_b'))}</div>`}
const RNAME={chest:['Peito','Chest'],delts:['Ombros','Shoulders'],rdelts:['Ombros (trás)','Rear delts'],biceps:['Bíceps','Biceps'],triceps:['Tríceps','Triceps'],forearm:['Antebraço','Forearm'],abs:['Abdominais','Abs'],obl:['Oblíquos','Obliques'],traps:['Trapézio','Traps'],lats:['Dorsais','Lats'],lowback:['Lombar','Lower back'],glutes:['Glúteos','Glutes'],quads:['Quadríceps','Quads'],hams:['Isquiotibiais','Hamstrings'],calves:['Gémeos','Calves'],adds:['Adutores','Adductors']};
function exInfoCard(n){const [p,s]=exRegs(n),d=EXD[n];return `<div class="card">${bodySvg(p,s)}<div class="mprow"><span class="grow mut">${x('eq')}</span><b>${esc(exEquip(n))}</b></div><div class="mprow"><span class="grow mut">${x('mus_p')}</span><b>${p.map(r=>lx(RNAME[r])).join(', ')||'–'}</b></div>${s.length?`<div class="mprow"><span class="grow mut">${x('mus_s')}</span><span>${s.map(r=>lx(RNAME[r])).join(', ')}</span></div>`:''}<div class="mprow"><span class="grow mut">${x('uni')}</span><span>${isUni(n)?'✓ '+x('yes'):x('no')}</span></div>${d&&d[3]?`<div class="mut" style="margin-top:8px">💡 ${esc(d[3])}</div>`:''}</div>`}

// --- recordes de cada exercício ---
function prOf(n){const t=exInfo(n).t,ws=S.workouts.filter(w=>w.ex.some(e=>e.name===n));if(!ws.length)return null;let b=null,bd='',hv=0,hvd='',rp=0,rpd='',sv=0,svd='';
ws.forEach(w=>w.ex.filter(e=>e.name===n).forEach(e=>{const ss=e.sets.filter(z=>z.ty!='w');ss.forEach(z=>{const v=e1rm(t,z);if(!b||v>e1rm(t,b)){b=z;bd=w.date}if(+z.kg>hv){hv=+z.kg;hvd=w.date}if(+z.reps>rp){rp=+z.reps;rpd=w.date}});
const vv=ss.reduce((a,z)=>a+(+z.kg||0)*(+z.reps||0),0)*(e.uni?2:1);if(vv>sv){sv=vv;svd=w.date}}));
const last=[bd,hvd,rpd,svd].filter(Boolean).sort().pop();return{n,t,b,bd,e1:b?e1rm(t,b):0,hv,hvd,rp,rpd,sv,svd,cnt:ws.length,last}}
function repMax(n){const t=exInfo(n).t;if(t!='wr'&&t!='wb')return'';const ss=S.workouts.flatMap(w=>w.ex.filter(e=>e.name===n).flatMap(e=>e.sets.filter(z=>z.ty!='w').map(z=>({...z,d:w.date}))));
const rows=[1,2,3,5,8,10,12,15].map(r=>{const c=ss.filter(z=>+z.reps>=r);if(!c.length)return null;const m=c.reduce((a,z)=>+z.kg>+a.kg?z:a);return[r,m]}).filter(Boolean);if(!rows.length)return'';
return `<div class="card"><h2>🏆 ${x('rm_t')}</h2><div class="mut" style="margin-bottom:6px">${x('rm_h')}</div>${rows.map(([r,m])=>`<div class="mprow"><span class="grow"><b>${r} RM</b></span><b>${fu('w',m.kg)}</b><span class="mut" style="width:96px;text-align:right">${m.reps} reps · ${fd(m.d)}</span></div>`).join('')}</div>`}
let RCQ='';
function openRC(){const p=$('#rc');p.style.display='block';const ns=[...new Set(S.workouts.flatMap(w=>w.ex.map(e=>e.name)))],l=ns.map(prOf).filter(Boolean).sort((a,b)=>String(b.last).localeCompare(String(a.last)));
p.innerHTML=`<div class="w" style="padding-bottom:40px"><div style="display:flex;align-items:center;gap:6px"><h1 style="flex:1;font-size:26px">🏆 ${x('rc_t')}</h1><button class="btn red" onclick="$('#rc').style.display='none'">✕</button></div>
<div class="mut" style="margin-bottom:8px">${x('rc_h')}</div>${l.length>6?`<input class="fsrch" style="color:var(--tx)" placeholder="🔍 ${x('srex')}" oninput="RCQ=norm(this.value);document.querySelectorAll('#rc .rcc').forEach(e=>e.style.display=!RCQ||e.dataset.q.includes(RCQ)?'':'none')">`:''}
${l.map(r=>{const w=r.t=='wr'||r.t=='wb';return `<div class="card rcc" data-q="${esc(norm(xn(r.n)+' '+r.n))}" style="cursor:pointer" data-n="${esc(r.n)}" onclick="openEH(this.dataset.n)"><div style="display:flex;align-items:baseline;gap:8px"><b class="grow" style="font-size:16px">${esc(xn(r.n))}</b><span class="mut">${r.cnt}× · ${fd(r.last)}</span></div>
<div class="evg">${w?`<div><span class="mut">${x('rc_e1')}</span><b>${fu('w',Math.round(r.e1*10)/10)}</b></div><div><span class="mut">${x('rc_hv')}</span><b>${fu('w',r.hv)}</b></div><div><span class="mut">${x('rc_bs')}</span><b>${r.b?pfmt(r.t,r.b):'–'}</b></div>`:`<div><span class="mut">${x('bst')}</span><b>${r.b?pfmt(r.t,r.b):'–'}</b></div><div><span class="mut">${x('rc_rp')}</span><b>${r.rp||'–'}</b></div><div><span class="mut">${x('sess')}</span><b>${r.cnt}</b></div>`}</div></div>`}).join('')||`<div class="card empty"><span class="em">🏆</span>${x('nhs')}</div>`}</div>`}

// --- calendário do Perfil: filtros e resumo do mês ---
let CF='all';
function calCell(d,td){const G=goal(),k=tot(d)[0],hs=S.habits.length?habsOn(d):[],hp=hs.length?hs.filter(h=>hdone(h,d)).length/hs.length:0,wo=S.workouts.some(w=>w.date===d);
if(d>td)return['cfut',''];if(CF=='tr')return[wo?'cw':'',''];if(CF=='nut')return[k>300?(Math.abs(k-G[0])<=G[0]*.1?'cn-ok':k>G[0]?'cn-hi':'cn-lo'):'',''];
if(CF=='hab')return['',hp?`background:color-mix(in srgb,var(--c-hab) ${Math.round(15+hp*75)}%,var(--bd));color:${hp>.6?'#fff':'var(--tx)'}`:''];
// «Tudo» (03-12-2026, reporte #23 «o calendário está confuso»): três barrinhas fixas por dia (treino · nutrição · hábitos), cada uma com a cor da sua área
const nc=k>300?(Math.abs(k-G[0])<=G[0]*.1?'ok':k>G[0]?'hi':'lo'):'';return['call','',`<span class="cbar"><i class="bt${wo?' on':''}"></i><i class="bn ${nc}"></i><i class="bh" style="${hp?`opacity:${(.3+hp*.7).toFixed(2)};background:var(--c-cal-h)`:''}"></i></span>`]}
function calView(md,td){const G=goal(),el=md.filter(d=>d<=td),kc=el.map(d=>tot(d)[0]).filter(v=>v>300),ws=S.workouts.filter(w=>md.includes(w.date)),wl=el.filter(d=>S.wlog[d]!=null);
const leg={all:`<span class="clg"><i class="bt on"></i> ${x('treino')}</span><span class="clg"><i class="bn ok"></i><i class="bn lo"></i><i class="bn hi"></i> ${x('nutri')} (${x('cl_ok')} · ${x('cl_lo')} · ${x('cl_hi')})</span><span class="clg"><i class="bh" style="background:var(--c-cal-h)"></i> ${x('habitos')} (${x('cl_more')})</span>`,tr:`■ ${x('wo')}`,nut:`<i class="lg cn-ok"></i> ${x('cl_ok')} <i class="lg cn-lo"></i> ${x('cl_lo')} <i class="lg cn-hi"></i> ${x('cl_hi')}`,hab:x('cl_hab')}[CF];
return `<div class="seg" style="margin-bottom:8px">${[['all',x('cl_all')],['tr',x('treino')],['nut',x('nutri')],['hab',x('habitos')]].map(([k,l])=>`<button class="${CF==k?'on':''}" style="font-size:13px" onclick="CF='${k}';R()">${l}</button>`).join('')}</div>
<div class="cal">${DN().map(d=>`<i class="cdn">${d.slice(0,3)}</i>`).join('')}${'<i style="background:none"></i>'.repeat(dow(md[0]))}${md.map(d=>{const [c,st,ex]=calCell(d,td);return `<button class="${c} ${d==CD?'sel':''}" style="${st}" onclick="A.cd('${d}')"><b>${+d.slice(8)}</b>${ex||''}</button>`}).join('')}</div>
<div class="mut" style="margin-top:8px;font-size:12px">${leg}</div>
<div class="evg"><div><span class="mut">${x('wo')}</span><b>${ws.length}</b></div><div><span class="mut">kcal Ø</span><b>${kc.length?Math.round(kc.reduce((a,b)=>a+b,0)/kc.length):'–'}<small> / ${G[0]}</small></b></div><div><span class="mut">${x('hb')}</span><b>${habPct(el)}%</b></div></div>
<div class="evg"><div><span class="mut">${x('co_logd')}</span><b>${kc.length}<small> / ${el.length}</small></b></div><div><span class="mut">${x('ev_vol')}</span><b>${fvol(ws.reduce((a,w)=>a+vol(w),0))}</b></div><div><span class="mut">⚖️</span><b>${wl.length>1?(S.wlog[wl[wl.length-1]]-S.wlog[wl[0]]>0?'+':'')+uIn('w',S.wlog[wl[wl.length-1]]-S.wlog[wl[0]])+' '+U.w():wl.length?fu('w',S.wlog[wl[0]]):'–'}</b></div></div>`}
// resumo da nutrição de um dia (vai no detalhe do dia do calendário)
function dayNut(d){const t=tot(d),G=goal();if(t[0]<1)return'';return `<div class="mprow"><span class="grow">🍽️ ${Math.round(t[0])} / ${G[0]} kcal</span><span class="mut">P ${Math.round(t[1])} · C ${Math.round(t[2])} · G ${Math.round(t[3])}</span><button class="lnk ar" style="font-size:13px" onclick="ND='${d}';A.tab('nutri')">›</button></div>`}

// --- Definições: Guardar / Cancelar ---
// As alterações de Geral (nome, descanso, personalização), Corpo e Atividade ficam num rascunho (SDR) até carregar em Guardar.
// Idioma, tema e unidades mudam logo, porque se vê o resultado na hora.
let SDR=null;
const sdraft=()=>{if(!SDR)SDR=JSON.parse(JSON.stringify(S.set));return SDR};
const SDINST=['lang','theme','uw','ud','uh','uv']; // mudam logo, fora do rascunho
const sdStrip=o=>{const c={...o};SDINST.forEach(k=>delete c[k]);return JSON.stringify(c)};
const sdirty=()=>!!SDR&&sdStrip(SDR)!==sdStrip(S.set);
const withSet=(st,f)=>{const o=S.set;S.set=st;try{return f()}finally{S.set=o}};
const glOpen=()=>$('#gl').style.display=='block';
function sdSave(){if(!SDR)return;const c={...SDR};SDINST.forEach(k=>delete c[k]);Object.assign(S.set,c);SDR=null;save();if(ST)drawST();if(glOpen())drawGL();R()}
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
(s.cardio||[]).forEach(c=>{const C=typeof CARDIO!='undefined'&&CARDIO[c.t];if(!C||!(+c.n>0))return;o.push(['car:'+c.t,C[1],[`${C[2][0]} ${c.n}× por semana`,`${C[2][1]} ${c.n}× a week`],'w',Math.min(7,+c.n)])});
if(+s.stp>0)o.push(['stp','👣',[`${(+s.stp).toLocaleString(LC())} passos por dia`,`${(+s.stp).toLocaleString(LC())} steps a day`],'d',0]);
return o.filter(([k])=>!S.habits.some(h=>h.ak==k))}
function akCard(){const l=akList();if(!l.length)return'';return `<div class="card"><h2>⚡ ${x('ak_t')}</h2><div class="mut" style="margin-bottom:8px">${x('ak_h')}</div><div class="chips" style="flex-wrap:wrap">${l.map(([k,e,n,f,t])=>`<button class="chip" onclick="akAdd('${k}',this)">＋ ${e} ${esc(lx(n))}</button>`).join('')}</div></div>`}
function akAdd(k,el){const r=akList().find(z=>z[0]==k);if(!r)return;const[,e,n,f,t]=r;S.habits.push({id:Date.now(),done:{},name:lx(n),emoji:e,f,days:[],t:f=='w'?t:0,aw:0,ak:k});save();if(el&&el.closest('#st'))el.outerHTML=`<span class="chip on">✓ ${e} ${esc(lx(n))}</span>`;else R()}
Object.assign(D,{ak_t:['Hábitos automáticos','Automatic habits'],ak_h:['Marcam-se sozinhos com o que registas (comida, treinos, cardio). Toca para criar.','They tick themselves from what you log (food, workouts, cardio). Tap to create.'],ak_stph:['marca à mão (o iPhone não deixa ler a app Saúde)','tick by hand (iPhone does not let web apps read Health)']});
