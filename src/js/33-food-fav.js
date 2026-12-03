// ===== Alimentos favoritos (03-12-2026, reporte #14) =====
// S.fav = [nomes dos alimentos] (campo novo e opcional; fixData cria-o vazio). A ★ no ecrã do alimento junta/tira.
// Separador «★ Favoritos» ao adicionar comida, com a última quantidade usada (ou a dose do alimento).
Object.assign(D,{favs:['Favoritos','Favourites'],favn:['Ainda não tens favoritos. Abre um alimento e toca na ☆ para o juntar aqui.','No favourites yet. Open a food and tap ☆ to add it here.'],rother:['Recentes noutras refeições','Recent in other meals']});
const isFav=n=>Array.isArray(S.fav)&&S.fav.includes(n);
function favT(n){if(!Array.isArray(S.fav))S.fav=[];const i=S.fav.indexOf(n);if(i>=0)S.fav.splice(i,1);else S.fav.push(n);save();drawFD()}
// última quantidade usada de cada favorito (últimos 90 dias); sem registo usa a dose (u) ou 100 g
function favList(){const g={};for(let i=0;i<90;i++){const lg=S.nlog[back(i)]||{};Object.keys(lg).forEach(m=>Array.isArray(lg[m])&&lg[m].forEach(e=>{if(g[e.n]==null&&isFav(e.n))g[e.n]=e.g}))}
return(S.fav||[]).map(n=>fInfo(n)).filter(Boolean).map(f=>[f,g[f.n]??(f.u||100)])}
