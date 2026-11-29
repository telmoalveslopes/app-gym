# Base de dados de alimentos: como a ter boa sem meter tudo à mão

> Estudo de 28-11-2026. **O ponto 1 (alimentos da comunidade) foi feito e ligado no Supabase real a 28-11-2026** (segurança 43/43 ok). Os pontos 2 a 4 continuam por fazer.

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

## Proposta de 29-11-2026: marcas todas sem depender da aprovação do admin
**Problema (Telmo):** o «só aparece depois de o admin aprovar» não é bom. O alimento criado por uma pessoa fica escondido dos outros até alguém ir ao painel, e a base da comunidade quase não cresce.

**FEITO a 29-11-2026** (`appgym-v21`; pontos 1 a 3; detalhes no histórico do `docs/ESTADO.md`). Ficou assim: criado à mão precisa de 1 outra conta a confirmar (o criador conta como a primeira); Open Food Facts com calorias estranhas precisa de 2; produtos do Open Food Facts **sem valores** já não se guardam com zeros: abre «criar alimento» com nome e código. Proposta original:
1. **Open Food Facts primeiro, com Portugal à frente.** A pesquisa passa a pedir antes os produtos vendidos em Portugal (`countries_tags=en:portugal`) e só depois os do resto do mundo, e a procurar também pela marca (ex.: «iogurte mimosa», «atum ramirez»). É aqui que estão quase todas as marcas do Continente, Pingo Doce, Lidl, Mercadona; não precisa de aprovação de ninguém e já está ligado.
2. **Confiança automática em vez de aprovação manual.** Os alimentos criados à mão aparecem logo a toda a gente, com uma marca:
   - ✓ **Confirmado** quando: as calorias batem com as macros **e** tem código de barras, ou **2 contas diferentes** o confirmaram (botão «✓ Os valores estão certos», que aparece a quem o escolhe ou lê o código de barras), ou é igual ao do Open Food Facts.
   - ⏳ **Por confirmar** nos restantes: aparece abaixo dos confirmados, com o aviso, mas aparece.
   - ⚠️ Com **2 reportes** de contas diferentes sai da pesquisa sozinho (hoje basta 1, o que deixa uma pessoa esconder alimentos certos).
   - O admin deixa de ser obrigatório: o painel fica só para os reportados.
3. **Produto que não existe em lado nenhum:** ler o código de barras → criar com os valores do rótulo → fica na comunidade (e quem quiser pode depois acrescentá-lo também ao Open Food Facts, que é aberto).
4. Mais tarde: tabela do INSA para genéricos portugueses (depende das condições de uso).

**O que exige:** mudar a função `share_food`, a regra de leitura e acrescentar `confirm_food` em `supabase/schema.sql` (corro eu no SQL Editor como da outra vez) e repetir o teste de segurança. Não mexe nos dados de ninguém.
