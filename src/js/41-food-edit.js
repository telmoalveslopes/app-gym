// ===== Corrigir um alimento criado por mim (05-12-2026, pedido do Telmo: «engano-me no nome ou nas macros») =====
// Botão «✏️ Corrigir» no ecrã do alimento (só nos alimentos guardados em S.cfoods: os criados à mão e os vindos de
// códigos de barras) e o ✏️ na aba «Os meus». Abre o mesmo formulário de criar, já preenchido (por 100 g/ml).
// Ao guardar:
//  - macros: o alimento fica com os valores novos; os registos antigos guardam só nome + gramas, por isso os dias em que
//    já foi comido passam a contar com os valores corrigidos (é o que se quer quando foi um engano);
//  - nome: muda em todo o lado onde o nome está guardado (registos S.nlog, refeições guardadas S.cmeals, favoritos S.fav,
//    códigos de barras S.barcodes), para nada se perder. Os outros nutrientes que o alimento tinha ficam iguais.
const cfOf=n=>S.cfoods.find(f=>f.n===n&&!f.hid);
function cfEdit(n){const f=cfOf(n);if(!f||!FS)return;const I=k=>NU.findIndex(z=>z[0]==k),r=y=>+y>0?numI(Math.round(+y*1000)/1000):'';
const xx={};MKX.forEach(k=>{if(k=='salt')return;const i=I(k);if(i>=0&&+f.v[i]>0)xx[k]=r(f.v[i])});
const bc=Object.keys(S.barcodes||{}).find(c=>S.barcodes[c]===n)||'',hasU=!!f.un||(+f.u>0&&+f.u!=100);
FS.mk={n:f.n,v:[0,1,2,3,4].map(i=>r(f.v[i])),x:xx,un:f.un||'',ug:hasU&&!f.nw?numI(f.u):'',ml:isLiq(f)&&!f.nw?1:0,...(f.nw?{nw:1}:{}),per:'100',bc,ed:n,tg:f.tg||''};FS.mk0=JSON.stringify(FS.mk);FS.sel=null;drawFD();try{$('#fd').scrollTop=0}catch(e){}}
// troca o nome de um alimento em tudo o que está guardado
function cfRename(a,b){if(a===b)return;Object.values(S.nlog||{}).forEach(lg=>Object.keys(lg||{}).forEach(m=>{if(m!='w'&&Array.isArray(lg[m]))lg[m].forEach(e=>{if(e&&e.n===a)e.n=b})}));
(S.cmeals||[]).forEach(c=>(c.items||[]).forEach(e=>{if(e&&e.n===a)e.n=b}));if(Array.isArray(S.fav))S.fav=S.fav.map(z=>z===a?b:z);
Object.keys(S.barcodes||{}).forEach(c=>{if(S.barcodes[c]===a)S.barcodes[c]=b})}
function saveFEdit(){const m=FS.mk,old=m.ed,f=cfOf(old),n=m.n.trim();if(!f){FS.mk=null;return drawFD()}if(!n)return alert(x('mk_nm'));
if(n!==old&&(FM.has(n)||S.cfoods.some(z=>z!==f&&z.n===n)))return alert(x('mk_dup'));
const nz=y=>+String(y??'').replace(',','.')>0;if(!m.v.slice(0,4).some(y=>String(y??'').trim()!==''&&!isNaN(+String(y).replace(',','.'))))return alert(x('mk_val'));
const ug=m.nw?0:+String(m.ug||'').replace(',','.')||0,k=!m.nw&&m.per=='s'&&ug>0?100/ug:1,num=y=>(+String(y??'').replace(',','.')||0)*k,r3=y=>Math.round(y*1000)/1000,v=f.v.slice();
while(v.length<NU.length)v.push(0);[0,1,2,3,4].forEach(i=>v[i]=r3(num(m.v[i])));const X=m.x||{};
MKX.forEach(q=>{if(q=='salt')return;const i=NU.findIndex(z=>z[0]==q);if(i>=0&&X[q]!==undefined)v[i]=r3(num(X[q]))});
const ni=NU.findIndex(z=>z[0]=='na');if(ni>=0&&!nz(X.na)&&nz(X.salt))v[ni]=r3(num(X.salt)*400);
f.v=v;if(ug>0)f.u=ug;else if(!String(m.un||'').trim())f.u=100;if(String(m.un||'').trim())f.un=String(m.un).trim().slice(0,30);else delete f.un;if(m.nw){f.nw=1;f.u=100;f.un=f.un||x('mk_un1');f.ml=0}else{delete f.nw;if(m.ml)f.ml=1;else if(isLiq({...f,ml:undefined}))f.ml=0;else delete f.ml}if(String(m.tg||'').trim())f.tg=tgClean(m.tg);else delete f.tg;if(f.src)f.my=1;
if(n!==old){cfRename(old,n);f.n=n}if(m.bc)S.barcodes[m.bc]=n;
save();FS.mk=null;FS.sel=n;FS.g=f.u||100;drawFD();R()}
Object.assign(D,{cf_ed:['Corrigir','Fix'],cf_edt:['Corrigir alimento','Fix food'],cf_ok:['Alimento corrigido','Food fixed'],cf_edh:['Os dias em que já o comeste passam a contar com os valores novos.','Days you already ate it will use the new values.']});
