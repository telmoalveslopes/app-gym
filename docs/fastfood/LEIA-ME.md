# Fast food: tabelas oficiais (na app desde 30-11-2026; Burger King e massas da Pizza Hut em `appgym-v24`)

Na app: categoria **«Fast food»** com **1059 produtos** em `src/js/13a-fastfood-data.js` (gerado, não editar à mão).
Nomes como «Big Mac® (McDonald's)»; ao escolher um aparece a fonte (ex.: «Tabela oficial McDonald's Portugal (24-11-2026)»).
Pesquisar o nome da cadeia («mcdonalds», «mac donalds», «kfc», «pizza hut», «dominos», «taco bell», «telepizza», «burger king», «bk») mostra todos os produtos dela.

| Cadeia | Produtos | Fonte |
|---|---|---|
| McDonald's | 134 | https://www.mcdonalds.pt/media/11546/18-nutricao-balcao-24_novembro_2026.pdf (Big Tasty de fora: a tabela tem kcal errada) |
| Domino's | 257 | https://www.dominospizza.pt/gallery/pdf/nutritional_pt_pt.pdf (agosto de 2023; valores por 100 g) |
| Taco Bell | 197 | https://www.vivabem.pt/tabelas/tabela_taco_bell.pdf (Ibersol, novembro de 2026) |
| KFC | 155 | https://www.vivabem.pt/tabelas/tabela_kfc.pdf |
| Pizza Hut | 180 | https://www.vivabem.pt/tabelas/tabela_pizza_hut.pdf (pizzas com a massa no nome: «(massa Pan)», «(Cheesy Bites)», «(São Francisco)») |
| Burger King | 75 | Valores do próprio site burgerking.pt (página «Valores Nutricionais», que lê a base de dados pública do site; 30-11-2026). Por porção com peso → convertido para 100 g. Na base deles muitos produtos têm valores copiados de outro (ex.: «Bacon King Pop», «Pringles Sour Creamy» com os do Whopper): desses grupos ficou só o produto base (Whopper®, Long Chicken®, Chicken Krispper®, Cowboy, Cheddar Wave, Nuggets x6…). 6 com kcal que não batem e «Double Western XXL» (peso igual ao simples) ficaram de fora. Ficheiro: `burgerking.json`. |
| Telepizza | 61 | https://www.telepizza.pt/tabela-nutricional.html (1-06-2026; por 100 g; 2 pizzas vegan de fora: kcal não batem com as macros) |

## Como refazer
1. `fastfood-extraido.json` (McDonald's, Domino's, Ibersol: `pdftext.mjs` → `parse.mjs` / `parse2.mjs`) e `telepizza.json` (tirado da página com o browser).
2. `node docs/fastfood/clean.mjs -v` → `fastfood-limpo.json`. Tira nomes vazios, partidos ou que são títulos de secção, e repetidos.
   Pizza Hut: os títulos das secções estão escritos ao alto no PDF; pela ordem, o 1.º bloco «Média» é massa Pan, o bloco sem «Média» é Cheesy Bites e o 2.º bloco «Média» é São Francisco (índices em `clean.mjs`). 5 nomes perdidos foram recuperados pela ordem do PDF.
3. `node docs/fastfood/build-app.mjs` → `src/js/13a-fastfood-data.js`. Subir `VERSION` em `src/sw.js` e publicar.

## Falta
- Pans & Company fica de fora (tabela de 2019 que não se lê bem).
- Opcional: chave USDA própria (grátis em https://fdc.nal.usda.gov/api-key-signup) → `src/config.js` como `usda`. Dá 1000 pesquisas por hora (a pública dá ~30) e permite juntar a base «Branded» (~400 mil produtos de marca, sobretudo dos EUA).
