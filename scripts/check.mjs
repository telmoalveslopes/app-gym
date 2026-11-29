// Verifica sintaxe de cada ficheiro JS e que o index.html referencia todos.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const d=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','src'),js=fs.readdirSync(d+'/js').filter(f=>f.endsWith('.js')).sort(),html=fs.readFileSync(d+'/index.html','utf8');
let bad=0;for(const f of [path.join(d,'..','tests','fake-supabase.js')]){try{execFileSync('node',['--check',f],{stdio:'pipe'})}catch(e){bad++;console.error('ERRO',path.basename(f),String(e.stderr).split('\n').slice(0,4).join('\n'))}}
{const refs=[...html.matchAll(/src="(js\/[^"]+)"/g)].map(m=>m[1]),dup=refs.filter((r,i)=>refs.indexOf(r)!==i);if(dup.length){bad++;console.error('ERRO: script repetido no index.html:',dup.join(', '))}}
for(const f of js){try{execFileSync('node',['--check',d+'/js/'+f],{stdio:'pipe'})}catch(e){bad++;console.error('ERRO',f,String(e.stderr).split('\n').slice(0,4).join('\n'))}
if(!html.includes(`js/${f}`)){bad++;console.error('não referenciado no index.html:',f)}}
// nomes repetidos entre ficheiros (o último substitui o primeiro sem aviso)
{const {dupNames}=await import('./dupnames.mjs');const dn=dupNames(d+'/js');if(dn.length){bad++;dn.forEach(z=>console.error('ERRO: '+z))}}
// dados das pessoas: fixData só acrescenta e a junção não perde nada (tests/data-safety.mjs)
try{console.log(String(execFileSync('node',[path.join(d,'..','tests','data-safety.mjs')],{stdio:'pipe'})).trim())}catch(e){bad++;console.error(String(e.stdout||'')+String(e.stderr||''))}
console.log(bad?'FALHOU':`OK (${js.length} ficheiros)`);process.exit(bad?1:0);
