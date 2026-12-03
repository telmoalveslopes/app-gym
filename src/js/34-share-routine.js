// ===== Partilhar uma rotina (03-12-2026, reporte #22) =====
// Sem servidor e sem ligação entre as contas: a rotina vai num código de texto (AGR1.…) que se envia por WhatsApp/mensagem.
// Quem recebe cola o texto em Treino → «Importar rotina» e fica com uma cópia só sua (pode mudar à vontade).
// No iPhone um link abre no Safari (que tem dados separados da app do ecrã principal); por isso o código cola-se dentro da app.
Object.assign(D,{rsh:['Partilhar','Share'],rsh_t:['Rotina para a App Gym','Routine for App Gym'],rsh_h:['Abre a App Gym → Treino → «Importar rotina» e cola esta mensagem toda:','Open App Gym → Workout → «Import routine» and paste this whole message:'],
rsh_ok:['Copiado. Cola numa mensagem para a outra pessoa.','Copied. Paste it in a message to the other person.'],rim:['Importar rotina','Import routine'],rim_q:['Cola aqui a mensagem com a rotina (começa por AGR1.)','Paste the message with the routine here (starts with AGR1.)'],
rim_bad:['Não encontrei uma rotina válida nesse texto.','No valid routine found in that text.'],rim_ok:['Rotina «{n}» importada.','Routine «{n}» imported.']});
const b64u=s=>{const b=new TextEncoder().encode(s);let t='';b.forEach(c=>t+=String.fromCharCode(c));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
ub64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const t=atob(s+'==='.slice((s.length+3)%4));return new TextDecoder().decode(Uint8Array.from(t,c=>c.charCodeAt(0)))};
// só leva o que a rotina precisa (nome, exercícios, séries, descanso, ligado, valores das séries); nada do histórico
function rtCode(r){const ex=r.ex.map(e=>{const o=[String(e[0]),+e[1]||1,e[2]??null,e[3]?1:0];if(Array.isArray(e[5]))o[4]=e[5].map(z=>{const q={};['ty','reps','kg','time','dist'].forEach(k=>{if(z&&z[k]!==''&&z[k]!=null)q[k]=z[k]});return q});return o});
return 'AGR1.'+b64u(JSON.stringify({n:String(r.name||'Rotina'),ex}))}
// valida tudo o que vem de fora (texto colado por outra pessoa)
function rtParse(txt){const m=String(txt||'').match(/AGR1\.([A-Za-z0-9_-]{8,20000})/);if(!m)return null;let j;try{j=JSON.parse(ub64(m[1]))}catch(e){return null}
if(!j||typeof j!='object'||!Array.isArray(j.ex)||!j.ex.length||j.ex.length>60)return null;const num=v=>v===''||v==null||isNaN(+v)?'':Math.max(0,Math.min(99999,+v));
const ex=j.ex.filter(e=>Array.isArray(e)&&typeof e[0]=='string'&&e[0].trim()).map(e=>{const o=[e[0].trim().slice(0,80),Math.max(1,Math.min(20,Math.round(+e[1])||1)),e[2]==null||isNaN(+e[2])?undefined:Math.max(0,Math.min(900,+e[2])),e[3]?1:0,''];
if(Array.isArray(e[4]))o[5]=e[4].slice(0,20).map(z=>({ty:['n','w','d','f'].includes(z&&z.ty)?z.ty:'n',reps:num(z&&z.reps),kg:num(z&&z.kg),time:num(z&&z.time),dist:num(z&&z.dist)}));return o});
return ex.length?{name:String(j.n||'Rotina').trim().slice(0,60)||'Rotina',ex}:null}
async function rtShare(id){const r=S.routines.find(y=>y.id==id);if(!r)return;const t=`💪 ${x('rsh_t')}: ${r.name}\n${r.ex.map(e=>'• '+xn(e[0])+' ×'+(e[1]||1)).join('\n')}\n\n${x('rsh_h')}\n${rtCode(r)}`;
try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e&&e.name=='AbortError')return}
try{await navigator.clipboard.writeText(t);alert(x('rsh_ok'))}catch(e){prompt(x('rsh_ok'),t)}}
function rtImport(){const v=prompt(x('rim_q'));if(v==null)return;const r=rtParse(v);if(!r)return alert(x('rim_bad'));S.routines.push({id:Date.now(),name:r.name,ex:r.ex});save();R();alert(x('rim_ok').replace('{n}',r.name))}
// menus «⋯» das rotinas (reporte #28: partilhar e importar não precisam de estar sempre à vista). RMN = 'h' (cabeçalho) ou id da rotina
let RMN=null;
Object.assign(D,{edr:['Editar','Edit'],dlr:['Apagar','Delete']});
Object.assign(A,{rmn(k){RMN=RMN==k?null:k;R()},rdel(id){RMN=null;const r=SWA.r(id);R();if(r&&typeof swToast=='function')swToast(r)}});
