// Teste automático: «os dados nunca se perdem» (corre no `npm run check`).
// 1) fixData() (04-state-storage.js) aplicado a dados de versões antigas e atuais: TODOS os valores antigos ficam iguais
//    (só pode acrescentar campos; o único que pode mudar é a versão S.v, e só para cima).
// 2) fixData() duas vezes dá o mesmo resultado (não estraga ao reabrir a app).
// 3) mergeS() (20-cloud.js), a junção de dois aparelhos: nada do que existe num dos lados desaparece.
// Se um destes testes falhar, NÃO publicar: a alteração apagaria ou mudaria dados de quem já usa a app.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),js=f=>fs.readFileSync(path.join(R,'src/js',f),'utf8');
const st=js('04-state-storage.js'),cl=js('20-cloud.js');
const grab=(src,re,what)=>{const m=src.match(re);if(!m)throw new Error('não encontrei '+what);return m[0]};
const code=[grab(st,/const SV=\d+;/,'SV'),grab(st,/const day=[^\n]*/,'day'),grab(st,/function fixData\(S\)\{[^\n]*/,'fixData'),
 cl.slice(cl.indexOf('function mergeS('),cl.indexOf('const isEmpty='))].join('\n')+'\nthis.fixData=fixData;this.mergeS=mergeS;this.SV=SV;';
const ctx={};vm.createContext(ctx);vm.runInContext(code,ctx);
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.error('  FALHOU:',m)}};
const clone=o=>JSON.parse(JSON.stringify(o));
// todos os valores de a existem iguais em b (b pode ter mais)
function kept(a,b,p='S'){if(a===null||typeof a!='object')return a===b?[]:[p+' era '+JSON.stringify(a)+' e ficou '+JSON.stringify(b)];
 if(b===null||typeof b!='object')return[p+' desapareceu'];const out=[];for(const k of Object.keys(a)){if(p=='S'&&k=='v')continue;out.push(...kept(a[k],b[k],p+'.'+k))}return out}
// --- amostras de dados (formatos que já existiram) ---
const v1={habits:[{id:1,name:'Beber água',emoji:'💧',done:{'2026-11-20':1}},{id:7,name:'Ler',emoji:'📚',done:{'2026-11-21':1},f:'w',days:[1,3],t:2}],mood:{'2026-11-20':4},
 workouts:[{id:5,date:'2026-11-20',name:'Push',dur:55,ex:[{name:'Supino reto com barra',sets:[{reps:8,kg:80,time:0,dist:0,ty:'n'}]}]}],
 routines:[{id:1,name:'Push',ex:[['Supino reto com barra',3]]}],set:{name:'Telmo',w:82,h:180,age:30,goal:'cut',lang:'pt'},
 nlog:{'2026-11-20':{b:[{n:'Aveia (flocos)',g:60}],w:[{n:'Água',g:250}]}},cfoods:[{n:'Barra X',c:'★',u:55,v:[380,20,40,12,0]}],barcodes:{'5601234567890':'Barra X'},wlog:{'2026-11-20':82.4}};
const v2=Object.assign(clone(v1),{v:2,tasks:[{id:9,name:'Comprar frango',date:'2026-11-21',done:1}],custom:[{n:'Exercício meu',g:'Peito',t:'wr'}],meals:[{k:'b',n:'Manhã'},{k:'l'},{k:'m171',n:'Pré-treino',off:1}],
 cmeals:[{id:3,n:'Pequeno-almoço habitual',items:[{n:'Aveia (flocos)',g:60}]}],mord:{'2026-11-21':['l','b']},exRest:{'Supino reto com barra':120},exUni:{'Remada unilateral':1},coach:{id:'x',mv:1},
 set:{...v1.set,am:'det',stp:8000,cardio:[{t:'run',n:2,min:30}],nview:'left'}});
// formato de 30-11-2026: cardio com detalhes (cx) e alimentos escondidos (hid)
const v3=clone(v2);v3.workouts.push({id:6,date:'2026-11-22',name:'Corrida',dur:30,ex:[{name:'Corrida',t:'dd',cx:{pace:330,hr:152},sets:[{reps:0,kg:0,time:1650,dist:5,ty:'n'}]}]});v3.cfoods.push({n:'Escondido',c:'★',u:100,v:[100,1,1,1,0],hid:1});
// formato de 02-12-2026: séries nas rotinas (ex[i][5]), hábitos automáticos (ak), doses e líquidos nos alimentos (un, ml), metas em % (gpm, pp, pc, pf)
const v4=clone(v3);v4.routines.push({id:2,name:'Pull',ex:[['Remada com barra',2,90,0,'',[{ty:'w',kg:40,reps:10},{ty:'n',kg:70,reps:8}]]]});v4.habits.push({id:8,name:'Meta de calorias',emoji:'🎯',done:{},ak:'kcal'},{id:9,name:'Corrida 3× por semana',emoji:'🏃',done:{'2026-11-22':1},f:'w',days:[],t:3,ak:'car:run'});
v4.cfoods.push({n:'Tortitas',c:'★',u:6,un:'tortita',v:[383,8,80,1,0]},{n:'Bebida X',c:'★',u:250,ml:1,v:[40,1,8,0,0]});v4.set=Object.assign(v4.set,{mode:'custom',gpm:'p',pp:35,pc:40,pf:25,gk:2400,gp:210,gc:240,gf:67});
// formato de 03-12-2026: favoritos (fav), dados da barra do treino (set.wkpi), treino a meio com a hora da última série (W.ls)
const v5=clone(v4);v5.fav=['Tortitas','Arroz branco cozido'];v5.exEq={'Remada com barra':'ez'};v5.set.wkpi=['du','sl'];v5.rem=[{id:'a1',k:'wk',m:'Hora de treinar',t:'18:00',d:[1,3,5],on:1}];v5.W={name:'Push',t:1764750000000,ls:1764750600000,ex:[{name:'Supino reto com barra',t:'wr',rest:90,sets:[{reps:8,kg:60,time:0,dist:0,ok:1,ty:'n'}]}]};
// formato de 04-12-2026: exercício criado escondido (custom[].hid) e treino com esse exercício
const v6=clone(v5);v6.custom.push({n:'Exercício apagado',g:'Costas',t:'wr',hid:1});v6.workouts.push({id:7,date:'2026-12-03',name:'Costas',dur:40,ex:[{name:'Exercício apagado',t:'wr',sets:[{reps:10,kg:22.5,time:0,dist:0,ok:1,ty:'n'}]}]});
for(const [nm,s0] of [['v1 (sem versão)',v1],['v2',v2],['v3 (cx, hid)',v3],['v4 (séries nas rotinas, ak, doses, %)',v4],['v5 (fav, wkpi, W.ls, exEq, rem)',v5],['v6 (custom hid)',v6]]){const a=clone(s0),b=ctx.fixData(clone(s0));
 const lost=kept(a,b);ok(!lost.length,nm+': '+lost.slice(0,5).join('; '));ok((b.v||1)>=(a.v||1)&&b.v===ctx.SV,nm+': versão '+b.v);
 const c=ctx.fixData(clone(b));ok(JSON.stringify(c)===JSON.stringify(b),nm+': fixData duas vezes muda os dados');}
// junção de dois aparelhos
{const A=ctx.fixData(clone(v3)),B=ctx.fixData(clone(v3));B.workouts.push({id:8,date:'2026-11-23',name:'Pull',dur:40,ex:[]});B.nlog['2026-11-23']={l:[{n:'Arroz branco cozido',g:150}]};A.routines.push({id:4,name:'Nova',ex:[]});A.habits[0].done['2026-11-23']=1;
 for(const [x,y] of [[A,B],[B,A]]){const m=ctx.mergeS(clone(x),clone(y));for(const side of [x,y]){
  ok(side.workouts.every(w=>m.workouts.some(z=>z.id===w.id&&JSON.stringify(z)===JSON.stringify(w)||z.id===w.id)),'junção perdeu treinos');
  ok(side.routines.every(r=>m.routines.some(z=>z.id===r.id)),'junção perdeu rotinas');ok(side.cfoods.every(f=>m.cfoods.some(z=>z.n===f.n)),'junção perdeu alimentos');
  ok(Object.keys(side.nlog).every(d=>d in m.nlog),'junção perdeu dias de alimentação');ok(Object.keys(side.habits[0].done).every(d=>m.habits[0].done[d]),'junção perdeu hábitos marcados')}
  ok(m.workouts.find(w=>w.id===6).ex[0].cx.hr===152,'junção perdeu os detalhes do cardio')}}
{const A=ctx.fixData(clone(v5)),B=ctx.fixData(clone(v5));A.fav.push('Bebida X');B.fav=['Escondido'];for(const [x,y] of [[A,B],[B,A]]){const m=ctx.mergeS(clone(x),clone(y));ok([...A.fav,...B.fav].every(f=>m.fav.includes(f)),'junção perdeu favoritos');ok(m.W&&m.W.ls===v5.W.ls,'junção perdeu o treino a meio')}}
{const A=ctx.fixData(clone(v5)),B=ctx.fixData(clone(v5));B.exEq={'Supino reto com barra':'smith'};const m=ctx.mergeS(clone(A),clone(B));ok(m.exEq['Remada com barra']==='ez'&&m.exEq['Supino reto com barra']==='smith','junção perdeu o equipamento escolhido (exEq)');ok(ctx.fixData(clone(v1)).exEq&&typeof ctx.fixData(clone(v1)).exEq=='object','fixData não criou exEq')}
{const A=ctx.fixData(clone(v5)),B=ctx.fixData(clone(v1));ok(A.rem.length===1&&A.rem[0].t==='18:00','fixData perdeu os lembretes (rem)');ok(Array.isArray(B.rem)&&!B.rem.length,'fixData não criou rem nos dados antigos')}
{const A=ctx.fixData(clone(v5)),B=ctx.fixData(clone(v5));A.ftg={'Banana':'Chiquita'};A.fpor={'Banana':[{n:'Taça',g:250}]};B.ftg={'Maçã':'Continente'};B.fpor={'Arroz branco cozido':[{n:'Prato',g:300}]};
 for(const [x,y] of [[A,B],[B,A]]){const m=ctx.mergeS(clone(x),clone(y));ok(m.ftg.Banana==='Chiquita'&&m.ftg['Maçã']==='Continente','junção perdeu marcas (ftg)');ok(m.fpor.Banana[0].g===250&&m.fpor['Arroz branco cozido'][0].g===300,'junção perdeu doses (fpor)')}
 const C=ctx.fixData(clone(A));ok(C.ftg.Banana==='Chiquita'&&C.fpor.Banana.length===1,'fixData perdeu ftg/fpor');const D0=ctx.fixData(clone(v1));ok(D0.ftg&&typeof D0.ftg=='object'&&D0.fpor&&typeof D0.fpor=='object','fixData não criou ftg/fpor')}
console.log(fails?`DADOS: ${fails} de ${n} verificações FALHARAM`:`DADOS: ${n} verificações ok (nada se perde)`);process.exit(fails?1:0);
