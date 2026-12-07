// ===== Estado e armazenamento local =====
// Os dados vivem em localStorage (chave K = 'appgym1') e, se houver conta, também na nuvem (20-cloud.js).
// REGRAS para nunca perder dados:
//  1. fix() só ACRESCENTA campos em falta; nunca apaga nem renomeia dados antigos.
//  2. Se os dados guardados estiverem corrompidos, NÃO se escreve por cima: guarda-se uma cópia e tenta-se a cópia diária.
//  3. Uma cópia por dia fica no aparelho (últimos LBK_KEEP dias) e outra na nuvem (tabela app_backups).
const SV=2; // versão do formato dos dados (subir só com migração que acrescenta campos)
const DEF=()=>({habits:[{id:1,name:'Beber água',emoji:'💧',done:{}},{id:2,name:'Treinar',emoji:'🏋️',done:{},auto:1},{id:3,name:'Dormir 8h',emoji:'😴',done:{}},{id:4,name:'Meta de calorias',emoji:'🎯',done:{},ak:'kcal'}],mood:{},workouts:[],
routines:[{id:1,name:'Push',ex:[['Supino reto com barra',3],['Press de ombros com halteres',3],['Extensão no cabo com corda',3]]},{id:2,name:'Pull',ex:[['Puxada à frente',3],['Remada com barra',3],['Rosca com barra EZ',3]]},{id:3,name:'Pernas',ex:[['Agachamento livre',3],['Leg press',3],['Elevação de gémeos em pé',3]]}]});
const day=(d=new Date())=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const validS=j=>!!(j&&typeof j=='object'&&Array.isArray(j.habits));
// --- cópias diárias no aparelho ---
const LBK_KEEP=7,LBK_P=K+'_bak_';
const LBK={keys(){const o=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(LBK_P))o.push(k)}return o.sort().reverse()},
get(k){try{const j=JSON.parse(localStorage.getItem(k));return validS(j)?j:null}catch(e){return null}},
latest(){for(const k of this.keys()){const j=this.get(k);if(j)return j}return null},
snap(tag){if(!S)return;const k=LBK_P+day()+(tag?'_'+tag+'_'+Date.now():'');if(!tag&&localStorage.getItem(k))return;const j=JSON.stringify(S);
for(let i=0;i<20;i++){try{localStorage.setItem(k,j);break}catch(e){if(!this.drop(1,k))break}}
const ks=this.keys();ks.filter(k=>!k.includes('_',LBK_P.length+10)).slice(LBK_KEEP).forEach(k=>localStorage.removeItem(k));ks.filter(k=>k.includes('_',LBK_P.length+10)).slice(5).forEach(k=>localStorage.removeItem(k));this.trim(k)},
// O Safari só dá ~5 MB ao localStorage (cerca de 2,5 milhões de caracteres) para TUDO. Com um ano de registos os dados têm ~0,6 milhões,
// e 7 cópias + 5 marcadas já não cabiam: a gravação principal falhava. Por isso as cópias ficam dentro de LBK_MAX caracteres
// (fica sempre pelo menos a mais recente) e, se mesmo assim faltar espaço, apagam-se cópias antes de falhar a gravação principal.
// As cópias na nuvem (app_backups) não dependem disto.
size(){return this.keys().reduce((a,k)=>a+(localStorage.getItem(k)||'').length,0)},
trim(pk){for(let i=0;i<20&&this.keys().length>1&&this.size()>LBK_MAX;i++)if(!this.drop(1,pk))break},
// apaga a cópia menos importante: marcadas mais antigas, depois diárias mais antigas; keep=1 nunca apaga a última diária nem as de dados estragados; pk = cópia acabada de fazer (fica)
drop(keep,pk){const ks=this.keys().filter(k=>k!==pk),tg=ks.filter(k=>k.includes('_',LBK_P.length+10)),dl=ks.filter(k=>!k.includes('_',LBK_P.length+10)),cr=[];
for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(K+'_corrupt_'))cr.push(k)}cr.sort();
const d1=pk&&!pk.includes('_',LBK_P.length+10)?0:1,v=tg.length?tg[tg.length-1]:dl.length>d1?dl[dl.length-1]:keep?null:cr.length?cr[0]:dl[0];if(!v)return false;try{localStorage.removeItem(v)}catch(e){return false}return true}};
const LBK_MAX=1.2e6;
let RECOVERED=0;
function readLocal(){const raw=localStorage.getItem(K);if(raw==null)return null;try{const j=JSON.parse(raw);if(validS(j))return j;throw 0}catch(e){try{localStorage.setItem(K+'_corrupt_'+Date.now(),raw)}catch(_){}RECOVERED=1;return LBK.latest()}}
let S=readLocal();const FRESH=!S;S=S||DEF();
// fixData(d) só acrescenta campos em falta ao objeto d (serve também para os dados dos alunos no painel do PT)
function fixData(S){S.set=Object.assign({lang:null,theme:'auto',acc:'',rest:90,name:'',sex:'m',age:30,w:70,h:175,act:1.55,goal:'maint',mode:'auto',am:'simple',bf:'',job:'s',stp:6000,sd:3,smin:60,uw:'kg',ud:'km',uh:'cm',uv:'ml',gk:2200,gp:150,gc:250,gf:70,gfi:30,gpm:'g',pp:30,pc:45,pf:25},S.set);S.exRest=S.exRest||{};S.barcodes=S.barcodes||{};S.tasks=S.tasks||[];S.nlog=S.nlog||{};S.cfoods=S.cfoods||[];S.custom=S.custom||[];S.meals=S.meals||[{k:'b'},{k:'l'},{k:'s'},{k:'d'}];S.cmeals=S.cmeals||[];S.mord=S.mord||{};S.since=S.since||day();S.workouts=S.workouts||[];S.wlog=S.wlog||{};S.mood=S.mood||{};S.routines=S.routines||[];S.habits.forEach(h=>{h.done=h.done||{};if(h.aw===undefined)h.aw=h.id===1&&/água|water/i.test(h.name)?1:0});S.coach=S.coach&&typeof S.coach=='object'?S.coach:{};if(!Array.isArray(S.set.cardio))S.set.cardio=[];S.exUni=S.exUni&&typeof S.exUni=='object'?S.exUni:{};if(!Array.isArray(S.fav))S.fav=[];S.exEq=S.exEq&&typeof S.exEq=='object'?S.exEq:{};S.ftg=S.ftg&&typeof S.ftg=='object'&&!Array.isArray(S.ftg)?S.ftg:{};S.fpor=S.fpor&&typeof S.fpor=='object'&&!Array.isArray(S.fpor)?S.fpor:{};S.rem=Array.isArray(S.rem)?S.rem.filter(r=>r&&typeof r=='object'):[];S.v=Math.max(S.v||1,SV);return S}
function fix(){fixData(S);L=S.set.lang||((navigator.language||'pt').startsWith('pt')?'pt':'en');document.documentElement.lang=L;applyTheme()}
let BAD=null,NR=0,WMN=0,WD=null,WE=0,WM=0,WDEL=0,SD=day(),ND=day(),FS=null,HTF=0,CM=0,SM=null,ST=false,CD=day(),W=S.W||null,tab='hoje',P='w',M='n',RB=null,PK=null,RT=null,HF={f:'d',days:[],t:3,name:'',emoji:''},HT={name:'',date:day()};
fix();
let SAVEERR=0,NOQ=0;
// grava no aparelho; NOQ=1 quando os dados vieram da nuvem (não reenviar)
// sem espaço: apaga cópias locais (as menos importantes primeiro) e tenta outra vez; os dados do dia valem mais do que cópias antigas
function writeLocal(){const j=JSON.stringify(S);for(let i=0;i<30;i++){try{localStorage.setItem(K,j);SAVEERR=0;return true}catch(e){if(!LBK.drop(0))break}}
if(!SAVEERR){SAVEERR=1;try{alert(x('sverr'))}catch(_){}}return false}
function save(){S.W=W;S._at=Date.now();writeLocal();if(!NOQ&&typeof cloudQ=='function')cloudQ()}
const saveWk=()=>save(),saveN=()=>save();
// pede ao iOS/Android para não apagar o armazenamento desta app
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}
if(RECOVERED)writeLocal(); // repõe a cópia recuperada por cima dos dados estragados
if(!FRESH)LBK.snap();
