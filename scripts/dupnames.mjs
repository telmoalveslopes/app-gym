// Procura nomes repetidos entre ficheiros (os scripts não são módulos: o último a carregar substitui o outro SEM aviso).
// Foi assim que o «Apagar treino» do histórico deixou de funcionar: A.wdel (treino) foi substituído por A.wdel (água).
// Verifica: funções globais «function nome(» repetidas e ações A.nome definidas em mais de um sítio.
import fs from 'node:fs';import path from 'node:path';
const BS=String.fromCharCode(92);
// salta uma string/template começada em s[i]; devolve o índice da aspa final
function skipStr(s,i){const q=s[i];i++;while(i<s.length&&s[i]!==q){if(s[i]===BS)i++;i++}return i}
export function dupNames(dir){const files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort(),fn=new Map(),act=new Map(),out=[];
 const add=(m,k,f)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(f)};
 for(const f of files){const s=fs.readFileSync(path.join(dir,f),'utf8');
  for(const m of s.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm))add(fn,m[1],f);
  // blocos das ações: const A={ ... } e Object.assign(A,{ ... })
  for(const st of [...s.matchAll(/const A=\{|Object\.assign\(A,\{/g)]){const i0=st.index+st[0].length;let d=1,j=i0;
   for(;j<s.length&&d;j++){const c=s[j];if(c=='{')d++;else if(c=='}')d--;else if(c=='`'||c=="'"||c=='"')j=skipStr(s,j)}
   const body=s.slice(i0,j-1);let depth=0,prev=',';
   for(let k=0;k<body.length;k++){const c=body[k];
    if(/\s/.test(c))continue;
    if(depth==0&&prev==','){const m=body.slice(k).match(/^(?:async\s+)?([A-Za-z_$][\w$]*)\s*(\(|:)/);if(m)add(act,m[1],f)}
    if(c=='`'||c=="'"||c=='"'){k=skipStr(body,k);prev='s';continue}
    if(c=='{'||c=='('||c=='[')depth++;else if(c=='}'||c==')'||c==']')depth--;prev=c}}}
 for(const [k,l] of fn)if(l.length>1)out.push(`função ${k}() definida ${l.length}× (${l.join(', ')})`);
 for(const [k,l] of act)if(l.length>1)out.push(`ação A.${k} definida ${l.length}× (${l.join(', ')})`);
 return out}
