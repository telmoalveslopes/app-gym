// ===== Doses por tamanho e marca em qualquer alimento (07-12-2026, pedido do Telmo) =====
// «deve haver doses melhores: banana muito pequena, pequena, média, grande, isso para tudo» e «etiquetas por marcas, não é só
// nos alimentos que eu crio». Design: docs/superpowers/specs/2026-12-07-alimentos-pesquisa-marcas-doses-design.md
// Dados (campos novos e opcionais; os registos continuam {n,g} em gramas):
//   S.fpor[nome] = [{n:'Taça',g:250}]  doses minhas em qualquer alimento
//   S.ftg[nome]  = 'Marca'               marca posta por mim num alimento que não criei (os meus usam f.tg, como antes)
// Tamanhos: gramas da parte que se come (valores de referência USDA, arredondados).
const PSZ={xs:['Muito pequen{o}','Extra small'],s:['Pequen{o}','Small'],m:['Médi{o}','Medium'],l:['Grande','Large'],xl:['Muito grande','Extra large'],
ps:['Porção pequena','Small portion'],pm:['Porção média','Medium portion'],pl:['Porção grande','Large portion']};
// [regex do nome, género (a/o), tamanhos] — tamanho = [chave de PSZ, g] ou [[pt,en], g]
const PORT=[
[/^Banana/,'a',[['xs',81],['s',101],['m',118],['l',136],['xl',152]]],
[/^Maçã/,'a',[['xs',101],['s',149],['m',182],['l',223]]],
[/^Pera\b/,'a',[['s',148],['m',178],['l',230]]],
[/^Laranja/,'a',[['s',96],['m',131],['l',184]]],
[/^(Tangerina|Clementina)/,'a',[['s',60],['m',76],['l',100]]],
[/^Kiwi/,'o',[['s',60],['m',75],['l',91]]],
[/^(Pêssego|Nectarina)/,'o',[['s',120],['m',145],['l',175]]],
[/^Manga/,'a',[['s',150],['m',207],['l',300]]],
[/^Ameixa$/,'a',[['s',50],['m',66],['l',80]]],
[/^Abacate/,'o',[[['Meio','Half'],75],['s',120],['m',150],['l',200]]],
[/^Toranja/,'a',[[['Metade','Half'],123],['m',246]]],
[/^Dióspiro/,'o',[['s',120],['m',168],['l',220]]],
[/^Figo fresco/,'o',[['s',40],['m',50],['l',64]]],
[/^Alperce$/,'o',[['m',35]]],
[/^Romã/,'a',[['m',174]]],
[/^(Limão|Lima)$/,'o',[['m',58]]],
[/^Morangos/,'',[[['1 morango','1 strawberry'],12],[['Taça','Bowl'],150]]],
[/^Uvas/,'',[[['Cacho pequeno','Small bunch'],80],[['Cacho','Bunch'],150]]],
[/^Cerejas/,'',[[['10 cerejas','10 cherries'],80]]],
[/^Tâmaras/,'',[[['1 tâmara','1 date'],8],[['1 tâmara Medjool','1 Medjool date'],24]]],
[/^(Melancia|Melão)/,'',[[['Fatia pequena','Small slice'],150],[['Fatia','Slice'],280]]],
[/^(Ovo cozido|Ovo cru)/,'o',[['s',38],['m',44],['l',50],['xl',56]]],
[/^Clara de ovo/,'',[[['1 clara','1 egg white'],33]]],
[/^Gema de ovo/,'',[[['1 gema','1 yolk'],17]]],
[/^Batata (cozida|crua)/,'a',[['s',140],['m',170],['l',300]]],
[/^Batata-doce/,'a',[['s',110],['m',150],['l',220]]],
[/^(Pão de forma)/,'',[[['1 fatia','1 slice'],27],[['2 fatias','2 slices'],54]]],
[/^(Pão de trigo|Pão integral|Pão de centeio)/,'',[[['Fatia fina','Thin slice'],20],[['Fatia','Slice'],30],[['Fatia grossa','Thick slice'],45]]],
[/^Carcaça/,'',[[['1 carcaça','1 roll'],50]]],
[/^Tomate$/,'o',[['s',91],['m',123],['l',182]]],
[/^Cebola/,'a',[['s',70],['m',110],['l',150]]],
[/^Cenoura/,'a',[['s',50],['m',61],['l',72]]],
[/^Pimento/,'o',[['s',74],['m',119],['l',164]]],
[/^Pepino/,'o',[[['Metade','Half'],100],['m',200]]],
[/^Tomate cherry/,'',[[['1 tomate','1 tomato'],17]]],
[/^Iogurte/,'',[[['1 iogurte','1 pot'],125]]],
[/^(Queijo flamengo|Queijo cheddar|Queijo mozarela)/,'',[[['1 fatia','1 slice'],20],[['2 fatias','2 slices'],40]]],
[/^(Mel|Açúcar)$/,'',[[['Colher de chá','Teaspoon'],5],[['Colher de sopa','Tablespoon'],15]]],
[/^Manteiga de amendoim/,'',[[['Colher de sopa','Tablespoon'],16]]],
[{test:n=>/^(Häagen-Dazs|Ben & Jerry's|Carte d'Or|Gelado de (baunilha|chocolate)$|Sorvete de fruta$)/.test(n)||(typeof GEL_TUB!='undefined'&&GEL_TUB.has(n))},'',[[['1 bola','1 scoop'],50],[['2 bolas','2 scoops'],100],[['3 bolas','3 scoops'],150]]]];
// genéricas por categoria (para tudo o resto)
const CPORT={'Carnes e ovos':[['ps',100],['pm',150],['pl',200]],'Peixe e marisco':[['ps',100],['pm',150],['pl',200]],
'Cereais e pão':[['ps',100],['pm',150],['pl',250]],'Leguminosas':[['ps',80],['pm',130],['pl',180]],'Legumes e vegetais':[['ps',80],['pm',150],['pl',250]],
'Fruta':[[['1 unidade','1 piece'],0]],'Lacticínios':[[['Copo pequeno','Small glass'],150],[['Copo','Glass'],250]],'Bebidas':[[['Copo','Glass'],200],[['Lata','Can'],330]],
'Gorduras':[[['Colher de chá','Teaspoon'],5],[['Colher de sopa','Tablespoon'],13]],'Frutos secos e sementes':[[['Punhado pequeno','Small handful'],15],[['Mão cheia','Handful'],30]],'Gelados':[[['1 gelado','1 ice cream'],0]]};
const CRAW=/\b(cru|crua|seco|seca)\b/i;
const pLab=(k,gn)=>{const l=Array.isArray(k)?k:PSZ[k];return L=='en'?l[1]:l[0].replace('{o}',gn=='a'?'a':'o')};
// lista de doses de um alimento: [{n:rótulo,g,k:'d'|'t'|'c'|'u',i?:índice em S.fpor}]
function ports(f){if(!f)return[];if(f.nw)return[{n:f.un||x('mk_un1'),g:+f.u||100,k:'d'}]; // à unidade: só a unidade (nwF)
const out=[],seen=new Set(),add=(n,g,k,i)=>{g=Math.round(+g*10)/10;if(!(g>0)||(k!='u'&&seen.has(g)))return;seen.add(g);out.push({n,g,k,...(i!=null?{i}:{})})};
const t=PORT.find(([r])=>r.test(f.n));
if(f.un&&+f.u>0)add(f.un,f.u,'d');
if(t)t[2].forEach(([k,g])=>add(pLab(k,t[1]),g,'t'));
else if(f.c&&CPORT[f.c]&&!(CRAW.test(f.n)&&/Cereais|Leguminosas/.test(f.c))){CPORT[f.c].forEach(([k,g])=>add(pLab(k),g||f.u,'c'))}
else if(hasDose(f)&&!f.un)add('1 '+x('dose'),f.u,'d');
((S.fpor||{})[f.n]||[]).forEach((p,i)=>add(p.n,p.g,'u',i));
return out}
// dose escolhida no ecrã do alimento: FS.pu = índice em ports(f) ou −1 (gramas). Ao abrir: a dose antiga se FS.um=='s'.
function puCur(f){if(!FS)return -1;if(f&&f.nw){FS.puSel=FS.sel;FS.pu=0;FS.um='s';return 0}if(FS.puSel!==FS.sel){FS.puSel=FS.sel;const l=ports(f);FS.pu=FS.um=='s'&&l[0]&&l[0].k=='d'?0:-1;
if(FS.pu<0&&!FS.ed){const e=l.findIndex(p=>Math.abs(p.g-(+FS.g||0))<.05);if(e>=0&&l[e].k!='c')FS.pu=e}}const l=ports(f);return FS.pu>=0&&l[FS.pu]?FS.pu:-1}
function puSet(i){const f=fInfo(FS.sel),l=ports(f);FS.pu=i;FS.um=i>=0?'s':'g';if(i>=0){FS.g=l[i].g}drawFD()}
const puQ=f=>{const i=puCur(f),l=ports(f);return i>=0?Math.round((+FS.g||0)/l[i].g*100)/100:+FS.g||0};
// zona da quantidade no ecrã do alimento (substitui a escolha g/dose antiga)
function porUI(f){const l=ports(f),i=puCur(f),uu=fUnit(f),p=l[i],q=i>=0?puQ(f):FS.g;
return `${l.length&&!f.nw?`<div class="chips pchips" style="margin:8px 0 2px">${`<button class="chip${i<0?' on':''}" onclick="puSet(-1)">${uu}</button>`}${l.map((z,j)=>`<button class="chip${i==j?' on':''}" onclick="puSet(${j})">${esc(z.n)} <small>${numL(z.g)} ${uu}</small>${z.k=='u'?`<span class="pdel" onclick="event.stopPropagation();porDel(${z.i})">✕</span>`:''}</button>`).join('')}</div>`:''}
<div class="qty"><button onclick="fG(-1)">−</button><label><input id="fgi" type="text" inputmode="decimal" value="${i>=0?numL(q):FS.g}" oninput="fQI(this.value)"><span>${i>=0?esc(p.n.length>14?x('dose'):p.n.replace(/^1 /,'')):uu}</span></label><button onclick="fG(1)">+</button></div>
<div class="chips" style="justify-content:center;flex-wrap:wrap">${i>=0?[0.5,1,1.5,2,3].map(v=>`<button class="chip" onclick="fQI(${v},1)">${v.toLocaleString(LC())}× ${esc(p.n.replace(/^1 /,''))}</button>`).join(''):[f.u,50,100,150,200,250].filter((v,j,a)=>v&&a.indexOf(v)==j).map(v=>`<button class="chip" onclick="fQI(${v},1)">${v} ${uu}</button>`).join('')}</div>
${f.nw?'':`<div style="text-align:center;margin-top:4px"><button class="lnk" onclick="porAdd()">＋ ${x('po_add')}</button>${i>=0?` <span class="mut" style="font-size:13px">· <span class="porg">${numL(Math.round((+FS.g||0)*10)/10)} ${uu}</span></span>`:''}</div>`}`}
function porAdd(){const f=fInfo(FS.sel);if(!f)return;const n=prompt(x('po_n'),'');if(!n||!n.trim())return;const g=+String(prompt(x('po_g').replace('{u}',fUnit(f)),'')||'').replace(',','.');if(!(g>0))return alert(x('po_bad'));
S.fpor=S.fpor||{};const a=S.fpor[f.n]=S.fpor[f.n]||[];a.push({n:n.trim().slice(0,30),g:Math.round(g*10)/10});save();FS.puSel=FS.sel;FS.pu=ports(f).findIndex(p=>p.k=='u'&&p.i==a.length-1);FS.um='s';FS.g=Math.round(g*10)/10;drawFD()}
function porDel(i){const f=fInfo(FS.sel),a=f&&(S.fpor||{})[f.n];if(!a||!a[i]||!confirm(x('po_del').replace('{n}',a[i].n)))return;a.splice(i,1);if(!a.length)delete S.fpor[f.n];save();FS.pu=-1;FS.um='g';drawFD()}
// texto da quantidade nos registos: «1,5 × Média · 177 g» quando bate com uma dose
function porTxt(f,g){if(!f||!(g>0))return'';if(f.nw){const q=Math.round(g/(+f.u||100)*100)/100;return (q==1?'1 ':q.toLocaleString(LC())+' × ')+(f.un||x('mk_un1'))}const l=ports(f);for(const p of l){if(p.k=='c')continue;const q=Math.round(g/p.g*100)/100;if(q>0&&q<=20&&Math.abs(q*4-Math.round(q*4))<.02)return (q==1?'':q.toLocaleString(LC())+' × ')+p.n}return''}
// ----- marcas -----
const ftag=f=>f?((S.ftg||{})[f.n]||f.tg||''):'';
function tagSet(){const f=fInfo(FS.sel);if(!f)return;const cur=ftag(f),all=[...new Set([...tgAll(),...Object.values(S.ftg||{})])],v=prompt(x('ft_q')+(all.length?'\n'+x('ft_used')+': '+all.slice(0,8).join(', '):''),cur);if(v==null)return;const t=tgClean(v);
const own=S.cfoods.find(c=>c.n===f.n&&!c.hid);if(own&&cfMine(own)){if(t)own.tg=t;else delete own.tg;if(S.ftg)delete S.ftg[f.n]}else{S.ftg=S.ftg||{};if(t)S.ftg[f.n]=t;else delete S.ftg[f.n]}save();FIDX=null;drawFD()}
const tagLine=f=>{const t=ftag(f);return `<button class="lnk tagb" onclick="tagSet()">🏷️ ${t?esc(t)+' ✏️':x('ft_add')}</button>`};
Object.assign(D,{po_add:['Nova dose','New serving'],po_n:['Nome da dose (ex.: taça, fatia, colher)','Serving name (e.g. bowl, slice, spoon)'],po_g:['Quantos {u} tem esta dose?','How many {u} in this serving?'],po_bad:['Escreve um número maior que 0.','Enter a number above 0.'],po_del:['Apagar a dose «{n}»?','Delete the serving "{n}"?'],
ft_q:['Marca deste alimento (vazio para tirar):','Brand of this food (empty to remove):'],ft_used:['Já usadas','Already used'],ft_add:['Pôr marca','Add brand']});
