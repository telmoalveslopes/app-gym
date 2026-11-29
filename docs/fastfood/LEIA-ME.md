# Fast food: tabelas oficiais (na app desde 30-11-2026, `appgym-v23`)

Na app: categoria **«Fast food»** com **968 produtos** em `src/js/13a-fastfood-data.js` (gerado, não editar à mão).
Nomes como «Big Mac® (McDonald's)»; ao escolher um aparece a fonte (ex.: «Tabela oficial McDonald's Portugal (24-11-2026)»).
Pesquisar o nome da cadeia («mcdonalds», «mac donalds», «kfc», «pizza hut», «dominos», «taco bell», «telepizza») mostra todos os produtos dela.

| Cadeia | Produtos | Fonte |
|---|---|---|
| McDonald's | 134 | https://www.mcdonalds.pt/media/11546/18-nutricao-balcao-24_novembro_2026.pdf (Big Tasty de fora: a tabela tem kcal errada) |
| Domino's | 257 | https://www.dominospizza.pt/gallery/pdf/nutritional_pt_pt.pdf (agosto de 2023; valores por 100 g) |
| Taco Bell | 197 | https://www.vivabem.pt/tabelas/tabela_taco_bell.pdf (Ibersol, novembro de 2026) |
| KFC | 155 | https://www.vivabem.pt/tabelas/tabela_kfc.pdf |
| Pizza Hut | 164 | https://www.vivabem.pt/tabelas/tabela_pizza_hut.pdf |
| Telepizza | 61 | https://www.telepizza.pt/tabela-nutricional.html (1-06-2026; por 100 g; 2 pizzas vegan de fora: kcal não batem com as macros) |

## Como refazer
1. `fastfood-extraido.json` (McDonald's, Domino's, Ibersol: `pdftext.mjs` → `parse.mjs` / `parse2.mjs`) e `telepizza.json` (tirado da página com o browser).
2. `node docs/fastfood/clean.mjs -v` → `fastfood-limpo.json`. Tira nomes vazios, partidos ou que são títulos de secção, e repetidos.
   Pizzas da Pizza Hut com o mesmo nome e valores diferentes (outra massa ou tamanho; a tabela não diz qual): fica só a primeira.
3. `node docs/fastfood/build-app.mjs` → `src/js/13a-fastfood-data.js`. Subir `VERSION` em `src/sw.js` e publicar.

## Falta
- **Burger King**: tabela oficial não encontrada (procurar em burgerking.pt com o browser).
- Pans & Company fica de fora (tabela de 2019 que não se lê bem).
- Pizza Hut: saber o tipo de massa das pizzas repetidas (abrir o PDF e ver os títulos das secções) para as voltar a pôr com o nome certo.
- Opcional: chave USDA própria (grátis em https://fdc.nal.usda.gov/api-key-signup) → `src/config.js` como `usda`. Dá 1000 pesquisas por hora (a pública dá ~30) e permite juntar a base «Branded» (~400 mil produtos de marca, sobretudo dos EUA).
