# Base de dados de alimentos: como a ter boa sem meter tudo à mão

> Estudo de 28-11-2026. **O ponto 1 (alimentos da comunidade) foi feito a 28-11-2026**; falta só correr o `supabase/schema.sql` no Supabase real. Os pontos 2 a 4 continuam por fazer.

## Hoje
| Fonte | O quê | Quantos |
|---|---|---|
| Lista da app (`src/js/13-foods-data.js`) | Genéricos em português (arroz, frango, fruta…) | 242 |
| Open Food Facts | Produtos de marca e código de barras (base aberta, licença ODbL) | ≈ 4 milhões no mundo, boa cobertura de Portugal (Continente, Pingo Doce, Lidl…) |
| USDA FoodData Central | Genéricos com análise completa (inglês; a app traduz e ordena desde 28-11-2026) | ≈ 8000 genéricos |
| Os meus alimentos | Criados pela pessoa ou escolhidos nas pesquisas (★) | por pessoa |

## Como fazem as apps grandes (MyFitnessPal, Yazio, FatSecret)
Ninguém mete os alimentos um a um. Juntam:
1. uma **tabela oficial de genéricos** do país;
2. uma **base de produtos de marca**, a crescer com os utilizadores (código de barras e fotografia do rótulo);
3. uma **cache partilhada**: o que um utilizador encontra ou cria fica disponível para todos, e as pesquisas seguintes são instantâneas.

## Recomendação para a App Gym
1. **Alimentos da comunidade (cache partilhada no Supabase).** Uma tabela nova `foods_shared`:
   - quando alguém escolhe um alimento do Open Food Facts ou do USDA, ou cria um com rótulo, ele vai para lá;
   - a pesquisa local passa a procurar também nessa tabela, que cresce sozinha com o uso. Funciona sem gastar o limite do USDA e é rápida no ginásio com pouca rede;
   - o PT pode criar alimentos para os alunos;
   - regras de segurança: qualquer pessoa com conta lê; cada um só cria e corrige os seus; o admin pode apagar erros.
   - Precisa de correr uma vez um SQL novo no Supabase (eu preparo, tu colas no SQL Editor, como da outra vez). Não mexe nos dados de ninguém.
2. **Tabela portuguesa do INSA** (Tabela da Composição de Alimentos, PortFIR, cerca de 1000 alimentos portugueses, incluindo pratos como bacalhau à Brás ou caldo verde). Seria a melhor base de genéricos em português. **Antes de a importar é preciso confirmar com o INSA as condições de uso** (ver o site do PortFIR/INSA); não a meto na app sem isso.
3. **Open Food Facts como fonte principal de marcas**, com prioridade aos produtos vendidos em Portugal, e um botão «Este produto não existe? Fotografa o rótulo» que cria o alimento e o põe na cache partilhada.
4. **USDA como reserva** para genéricos que não estejam em mais lado nenhum (já traduzido e ordenado).

Ordem sugerida: 1 (maior ganho, pouco trabalho) → 3 → 2 (depende do INSA).
