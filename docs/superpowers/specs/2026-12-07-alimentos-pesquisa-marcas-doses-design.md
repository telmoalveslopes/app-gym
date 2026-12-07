# Alimentos: pesquisa mais clara, marcas em qualquer alimento, doses por tamanho (design curto)

Pedido do Telmo (07-12-2026): «a pesquisa dos alimentos devia ser menos confusa», «etiquetas por marcas, não só nos alimentos
que eu crio; eu é que devo pôr caso não existam», «doses melhores: banana muito pequena, pequena, média, grande, isso para tudo».
O Telmo disse «avança sem exemplo», por isso as decisões abaixo são minhas (Claude), tiradas do código e do FatSecret.

## O que confunde hoje (lido no código, `26-food-search.js`)
- Até 7 secções com títulos diferentes (Os meus, Alimentos, Marcas e suplementos, Fast food, Comunidade, Online, USDA), cada uma com o seu «Ver mais».
- Cada linha tem duas contas de kcal diferentes (`150 g = 195 kcal` à esquerda e `130 kcal/100g` à direita).
- Não se vê a marca nem as macros na linha.

## Abordagens
1. **Filtros em cima + uma lista + linhas como no FatSecret (escolhida).** Chips «Tudo · Alimentos · Marcas · Fast food · Os meus»; os resultados da app numa só lista ordenada; cada linha: nome, «marca · dose · P/H/G», e à direita as kcal DESSA dose. O online fica por baixo, com um só título «Mais resultados (online)».
2. Só arrumar as linhas e manter as secções: menos trabalho, mas continua a «parede» de títulos.
3. Separadores por fonte (como antes de 30-11-2026): já foi tirado por ser pior (obrigava a escolher a fonte).

## Marcas
- Qualquer alimento (da app, online, da comunidade, os meus) pode ter uma marca posta pelo utilizador: no ecrã do alimento, «🏷️ Pôr marca» / «🏷️ Marca: X ✏️».
- Os meus alimentos continuam a usar `f.tg` (já existe). Os outros guardam em `S.ftg[nome] = 'Marca'` (campo novo, opcional; `fixData` e `mergeS` só acrescentam).
- A marca entra na pesquisa (escrever «mimosa» encontra) e aparece na linha. Sugestões das marcas que já usaste (datalist).

## Doses por tamanho
- Tabela embutida `PORT` para os alimentos comuns, com tamanhos em gramas (valores USDA da parte comestível): fruta (banana, maçã, pera, laranja, kiwi, pêssego, tangerina, manga…), ovos, batata, batata-doce, pão (fatia/carcaça), etc.
  Ex.: Banana muito pequena 81 g · pequena 101 g · média 118 g · grande 136 g.
- Para tudo o resto: tamanhos genéricos por categoria (prato pequeno / médio / grande para carne, peixe, arroz, massa, leguminosas; copo para bebidas; colher para gorduras e frutos secos).
- O utilizador pode juntar a sua dose a QUALQUER alimento («＋ Nova dose»: nome + gramas) → `S.fpor[nome] = [{n,g}]` (campo novo, opcional).
- A dose antiga (`f.u`/`f.un`) mantém-se e aparece primeiro.
- No ecrã do alimento: chips com as doses («Média · 118 g»); ao tocar, a caixa passa a contar doses (1, 1,5, 2…) dessa dose. O registo continua em gramas (`{n,g}`): nada muda nos dados antigos.

## Não fazer
- Não mudar o formato dos registos (`nlog`), nem os nomes dos alimentos, nem a fonte dos dados.
- Não pôr as marcas dos utilizadores na comunidade (só ficam no aparelho/conta da pessoa).

## Verificação
Cliques no Chromium 375×812 (procurar «banana», escolher «Média», adicionar 1,5; pôr marca num alimento da app e procurá-la; filtros), `npm run test:webkit`, `npm run test:cloud` (dados novos `ftg`/`fpor` sincronizam), revisão de código.
