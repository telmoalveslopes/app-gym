// ===== Cartões da Nutrição que se encolhem e se ocultam (10-12-2026, Telmo: «tem que dar para encolher/minimizar e remover
// caso a pessoa não queira ter aí… faz o mesmo para os líquidos») =====
// S.set.ncc = {w:1,caf:1} encolhidos; S.set.nch = {w:1,caf:1} ocultos (campos novos e opcionais nas definições; nada antigo muda).
// Encolhido: só o cabeçalho e a barra. Oculto: some da Nutrição e fica um botão «Mostrar» no fim dos cartões para o trazer de volta.
const NCK={w:['💧','liq','#3aa0ff'],caf:['☕','caf_t','#b07a45']};
const ncCol=k=>!!(S.set.ncc&&S.set.ncc[k]),ncHid=k=>!!(S.set.nch&&S.set.nch[k]);
// cabeçalho comum: ícone em mosaico, título (+ subtítulo), valor à direita e a seta para encolher/abrir
function ncHead(k,sub,val){const [ic,t,c]=NCK[k],cl=ncCol(k);
return `<div class="nch"><button class="nct" onclick="A.ncTog('${k}')" aria-expanded="${!cl}" aria-label="${cl?x('nc_open'):x('nc_min')}"><span class="nci" style="--c:${c}">${ic}</span><span class="grow"><b>${x(t)}</b>${sub?`<small>${sub}</small>`:''}</span></button>${val}<button class="ncb${cl?'':' on'}" onclick="A.ncTog('${k}')" aria-label="${cl?x('nc_open'):x('nc_min')}">⌃</button></div>`}
const ncFoot=k=>`<div class="ncf"><button class="lnk mut" onclick="A.ncHide('${k}')">🙈 ${x('nc_hide')}</button></div>`;
// botões para voltar a mostrar os cartões ocultos (aparece onde eles estavam)
function ncShowBar(){const h=Object.keys(NCK).filter(ncHid);if(!h.length)return'';
return `<div class="nchb"><span class="mut">👁 ${x('nc_show')}</span>${h.map(k=>`<button class="chip" onclick="A.ncShow('${k}')">${NCK[k][0]} ${x(NCK[k][1])}</button>`).join('')}</div>`}
Object.assign(A,{ncTog(k){S.set.ncc={...(S.set.ncc||{})};if(S.set.ncc[k])delete S.set.ncc[k];else S.set.ncc[k]=1;save();R()},
ncHide(k){S.set.nch={...(S.set.nch||{}),[k]:1};save();R();swToast({m:x('nc_hid'),u(){A.ncShow(k)},ms:5000})},
ncShow(k){S.set.nch={...(S.set.nch||{})};delete S.set.nch[k];save();R()}});
Object.assign(D,{nc_min:['Encolher','Collapse'],nc_open:['Abrir','Expand'],nc_hide:['Ocultar este cartão','Hide this card'],nc_show:['Cartões ocultos:','Hidden cards:'],
nc_hid:['Cartão oculto. Volta a mostrá-lo em «Cartões ocultos», no mesmo sítio.','Card hidden. Bring it back from «Hidden cards», in the same place.']});
