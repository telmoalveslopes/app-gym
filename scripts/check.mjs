// Verifica sintaxe de cada ficheiro JS e que o index.html referencia todos.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const d=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','src'),js=fs.readdirSync(d+'/js').filter(f=>f.endsWith('.js')).sort(),html=fs.readFileSync(d+'/index.html','utf8');
let bad=0;for(const f of [path.join(d,'..','tests','fake-supabase.js')]){try{execFileSync('node',['--check',f],{stdio:'pipe'})}catch(e){bad++;console.error('ERRO',path.basename(f),String(e.stderr).split('\n').slice(0,4).join('\n'))}}
{const refs=[...html.matchAll(/src="(js\/[^"]+)"/g)].map(m=>m[1]),dup=refs.filter((r,i)=>refs.indexOf(r)!==i);if(dup.length){bad++;console.error('ERRO: script repetido no index.html:',dup.join(', '))}}
for(const f of js){try{execFileSync('node',['--check',d+'/js/'+f],{stdio:'pipe'})}catch(e){bad++;console.error('ERRO',f,String(e.stderr).split('\n').slice(0,4).join('\n'))}
if(!html.includes(`js/${f}`)){bad++;console.error('não referenciado no index.html:',f)}}
// service worker: guarda todos os scripts do index.html (pela mesma ordem) e VERSION sobe quando src/ muda
{const sw=fs.readFileSync(d+'/sw.js','utf8'),refs=[...html.matchAll(/src="js\/([^"]+)\.js"/g)].map(m=>m[1]),m=sw.match(/JS=\[([^\]]*)\]/),swjs=m?[...m[1].matchAll(/'([^']+)'/g)].map(z=>z[1]):[];
if(refs.join()!==swjs.join()){bad++;console.error('ERRO: a lista JS do src/sw.js não é igual aos scripts do index.html.\n  index.html: '+refs.join(',')+'\n  sw.js:      '+swjs.join(','))}
const ver=s=>(s.match(/VERSION='([^']+)'/)||[])[1];
try{const ch=String(execFileSync('git',['diff','--name-only','HEAD','--','src'],{cwd:path.join(d,'..'),stdio:'pipe'})).split('\n').map(s=>s.trim()).filter(s=>s&&s!=='src/sw.js'),
old=ver(String(execFileSync('git',['show','HEAD:src/sw.js'],{cwd:path.join(d,'..'),stdio:'pipe'})));
if(ch.length&&old===ver(sw)){bad++;console.error(`ERRO: mudaste ${ch.length} ficheiro(s) em src/ mas a VERSION do src/sw.js continua '${old}'. Sobe-a (sem isso o iPhone não recebe a versão nova).`)}}catch(e){}}
// nomes repetidos entre ficheiros (o último substitui o primeiro sem aviso)
{const {dupNames}=await import('./dupnames.mjs');const dn=dupNames(d+'/js');if(dn.length){bad++;dn.forEach(z=>console.error('ERRO: '+z))}}
// variáveis let/const repetidas entre ficheiros: no browser o 2.º script falha inteiro (SyntaxError «already been declared»).
// Compilar todos juntos pela ordem do index.html apanha isso (03-12-2026: «let HF» repetido parou a app).
{const vm=await import('node:vm'),refs=[...html.matchAll(/src="(js\/[^"]+)"/g)].map(m=>m[1]);try{new vm.Script(refs.map(r=>fs.readFileSync(path.join(d,r),'utf8')).join(';'+String.fromCharCode(10)))}catch(e){bad++;console.error('ERRO (todos os scripts juntos):',e.message)}}
// CSP (06-12-2026): o index.html só deixa a app falar com o projeto Supabase do src/config.js; se o projeto mudar, a CSP tem de mudar também
{const c=fs.readFileSync(d+'/config.js','utf8'),u=(c.match(/https:\/\/[a-z0-9-]+\.supabase\.co/)||[])[0],csp=(html.match(/Content-Security-Policy" content="([^"]+)"/)||[])[1]||'';
if(u&&!csp.includes(u)){bad++;console.error('ERRO: a CSP do index.html não deixa ligar a '+u+' (o projeto do src/config.js). Atualiza o connect-src.')}}
// dados das pessoas: fixData só acrescenta e a junção não perde nada (tests/data-safety.mjs)
try{console.log(String(execFileSync('node',[path.join(d,'..','tests','data-safety.mjs')],{stdio:'pipe'})).trim())}catch(e){bad++;console.error(String(e.stdout||'')+String(e.stderr||''))}
console.log(bad?'FALHOU':`OK (${js.length} ficheiros)`);process.exit(bad?1:0);
