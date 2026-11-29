# Fast food: tabelas oficiais (trabalho a meio, 29-11-2026)

Nada disto está ainda na app. `fastfood-extraido.json` tem 955 produtos ({c: cadeia, n: nome, g: porção, u: g/ml, v: [kcal, P, H, G, fibra, açúcar, saturada, sal] por 100 g}), só os que passaram as verificações (calorias = macros; porção coerente com os valores por 100 g).

Fontes oficiais (descarregadas com ok do Telmo):
- McDonald's: https://www.mcdonalds.pt/media/11546/18-nutricao-balcao-24_novembro_2026.pdf (146 produtos; Big Tasty de fora: a tabela tem kcal errada)
- Domino's: https://www.dominospizza.pt/gallery/pdf/nutritional_pt_pt.pdf (agosto de 2023; 258)
- Taco Bell, KFC, Pizza Hut (grupo Ibersol): https://www.vivabem.pt/tabelas/tabela_taco_bell.pdf, tabela_kfc.pdf, tabela_pizza_hut.pdf (novembro de 2026; 203, 155, 193)
- Telepizza: https://www.telepizza.pt/tabela-nutricional.html (página HTML, por 100 g, 1-06-2026). AINDA NÃO extraída.
- Pans & Company (vivabem, 2019): linhas desalinhadas, fica de fora. Burger King: tabela não encontrada (procurar em burgerking.pt no browser).

Scripts: `node pdftext.mjs <pdf> 1.5 > x.txt` (precisa de `pdfjs-dist@4`), depois `parse.mjs` (McDonald's, Domino's) e `parse2.mjs` (Ibersol).

## Falta fazer
1. Limpar antes de usar: tirar nomes vazios, nomes partidos ou de secção («do Campo», «Molhos)», «Carbonaras», «Para Partilhar», «Mexican»…), e nomes repetidos com valores diferentes (sobretudo pizzas da Pizza Hut sem o tipo de massa). Se forem repetidos mas iguais, fica um.
2. Extrair a Telepizza (tabelas HTML com 9 colunas, por 100 g).
3. Na app: nova categoria «Fast food» em `src/js/13-foods-data.js` (FDB), com linhas curtas `Nome (Cadeia)|porção|kcal,P,H,G,fibra,açúcar,saturada,sódio_mg`. O sódio é sal×393. Juntar 'Fast food' ao AP() (→ 'v'). Mostrar a fonte e a data.
4. Testar a pesquisa (ex.: «big mac», «zinger», «burrito») e publicar (subir VERSION).
5. Opcional: a base USDA «Branded» precisa de uma chave USDA própria (o DEMO_KEY esgota-se logo).
