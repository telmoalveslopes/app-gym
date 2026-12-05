// ===== Cardio com detalhes (30-11-2026) =====
// Cada exercício de cardio ganha, por baixo das séries, os campos que fazem sentido para ele (guardados em e.cx, campo novo e opcional
// nos exercícios do treino; nada antigo muda). O pace/velocidade é calculado sozinho a partir da distância e do tempo:
//   corrida/caminhada/passadeira: pace médio (min/km) — pode escrever-se o pace e a app calcula o tempo (ou a distância) que falta;
//   bicicleta: velocidade média (km/h); remo/ski: ritmo por 500 m; natação: ritmo por 100 m.
// Escadas (stairmaster): andares, degraus, nível. Outros: FC média, kcal, inclinação, nível, watts, cadência.
const CXL={pace:['Pace médio','Avg pace'],spd:['Velocidade média','Avg speed'],p500:['Ritmo /500 m','Split /500 m'],p100:['Ritmo /100 m','Pace /100 m'],
hr:['FC média (bpm)','Avg HR (bpm)'],hrx:['FC máxima (bpm)','Max HR (bpm)'],kcal:['Calorias (kcal)','Calories (kcal)'],inc:['Inclinação (%)','Incline (%)'],lvl:['Nível / resistência','Level / resistance'],
fl:['Andares','Floors'],stp:['Degraus','Steps'],w:['Watts médios','Avg watts'],spm:['Cadência (por min)','Cadence (per min)'],rpm:['Rotações (rpm)','Cadence (rpm)'],elv:['Desnível (m)','Elevation gain (m)']};
function cxKeys(n,t){const s=norm(n+' '+(EN[n]||''));if(!(t=='dd'||t=='d'||exInfo(n).g=='Cardio e corpo inteiro'&&t!='wr'&&t!='br'&&t!='wb'))return null;
if(/escada|stair/.test(s))return['fl','stp','lvl','hr','kcal'];
if(/passadeira|treadmill|inclinada/.test(s))return['pace','inc','hr','kcal'];
if(/corrida|caminhada|sprint|hiking|rucking|walk|run|trail/.test(s))return['pace','elv','spm','hr','kcal'];
if(/bicicleta|ciclismo|spinning|bike|cycl/.test(s))return['spd','w','rpm','lvl','hr','kcal'];
if(/remo|rowing|ski erg|ergometro/.test(s))return['p500','w','spm','hr','kcal'];
if(/natacao|swim/.test(s))return['p100','hr','kcal'];
if(/eliptica|elliptical/.test(s))return['spd','lvl','spm','hr','kcal'];
return['hr','hrx','kcal']}
// totais das séries (sem aquecimento): distância em km e tempo em s
const cxTot=e=>e.sets.filter(z=>z.ty!='w').reduce((a,z)=>({d:a.d+(+z.dist||0),s:a.s+(+z.time||0)}),{d:0,s:0});
const mi=()=>S.set.ud=='mi',KMI=1.609344;
function cxAuto(k,e){const {d,s}=cxTot(e);if(!(d>0&&s>0))return null;
if(k=='pace')return mmss(Math.round(s/(mi()?d/KMI:d)))+' /'+U.d();if(k=='spd')return(Math.round((mi()?d/KMI:d)/(s/3600)*10)/10)+' '+U.d()+'/h';
if(k=='p500')return mmss(Math.round(s/(d*2)))+' /500 m';if(k=='p100')return mmss(Math.round(s/(d*10)))+' /100 m';return null}
const CXA=new Set(['pace','spd','p500','p100']);
function cxCard(e,i){const ks=cxKeys(e.name,e.t);if(!ks)return'';const c=e.cx||{};
return `<div class="cxb">${ks.map(k=>{const a=CXA.has(k),au=a&&cxAuto(k,e);
if(k=='pace')return `<label class="cxf"><span>${lx(CXL[k])}</span><input type="text" inputmode="numeric" oninput="tmask(this)" placeholder="mm:ss /${U.d()}" value="${au?au.split(' ')[0]:''}" onchange="A.cxp(${i},this.value)"><small>${au?x('cx_auto'):x('cx_ph')}</small></label>`;
if(a)return `<div class="cxf"><span>${lx(CXL[k])}</span><b>${au||'–'}</b></div>`;
return `<label class="cxf"><span>${lx(CXL[k])}</span><input type="text" inputmode="decimal" value="${c[k]??''}" onchange="A.cxs(${i},'${k}',this.value)"></label>`}).join('')}</div>`}
// resumo (histórico e detalhe do treino)
function cxSum(e,t,big){const ks=cxKeys(e.name,t||e.t);if(!ks)return'';const c=e.cx||{},p=[];
ks.forEach(k=>{if(CXA.has(k)){const a=cxAuto(k,e);if(a)p.push(a)}else if(c[k]!=null&&c[k]!=='')p.push(k=='hr'?'♥ '+c[k]+' bpm':k=='hrx'?'♥max '+c[k]:k=='kcal'?'🔥 '+c[k]+' kcal':k=='fl'?c[k]+' '+lx(CXL.fl).toLowerCase():k=='stp'?c[k]+' '+lx(CXL.stp).toLowerCase():k=='inc'?c[k]+' %':k=='w'?c[k]+' W':lx(CXL[k]).split(' (')[0]+' '+c[k])});
if(!p.length)return'';return big?`<div class="mut" style="margin:6px 0 0">🏃 ${p.join(' · ')}</div>`:' · '+p.join(' · ')}
Object.assign(A,{
cxs(i,k,v){const e=W.ex[i];e.cx=e.cx||{};const n=String(v).replace(',','.').trim();if(n===''||isNaN(+n))delete e.cx[k];else e.cx[k]=+n;save()},
// pace escrito à mão: calcula o tempo (ou a distância) que falta; com os dois, acerta o tempo de cada série
cxp(i,v){const e=W.ex[i],p0=parseT(v);if(!(p0>0))return R();const p=mi()?p0/KMI:p0,ss=e.sets.filter(z=>z.ty!='w');e.cx=e.cx||{};e.cx.pace=Math.round(p);
const hasD=ss.some(z=>+z.dist>0),hasT=ss.some(z=>+z.time>0);
if(hasD)ss.forEach(z=>{if(+z.dist>0)z.time=Math.round(z.dist*p)});else if(hasT)ss.forEach(z=>{if(+z.time>0)z.dist=Math.round(z.time/p*100)/100});
save();R()}});
Object.assign(D,{cx_auto:['calculado pela distância e tempo','from distance and time'],cx_ph:['escreve o pace e a app calcula o tempo','type your pace and the app works out the time']});
