# App Gym: estado do projeto

> Documento de referência, atualizado a cada alteração. Última atualização: **28-11-2026 (noite), versão `appgym-v19`**.
> Para retomar o trabalho noutra conversa, ler primeiro **[CONTINUAR.md](CONTINUAR.md)**.

## 1. O que é
App de telemóvel que junta **Hábitos** (estilo Upwell), **Treino** (estilo Hevy) e **Nutrição** (estilo Kiwi/FatSecret).
- Endereço (iPhone, Safari → Partilhar → Adicionar ao ecrã principal): https://telmoalveslopes.github.io/app-gym/
- Código: https://github.com/telmoalveslopes/app-gym (público). Cada push para `main` publica sozinho em cerca de 1 minuto.
- Pasta local: `C:\App_ginásio`

## 2. Onde ficam os dados (e porque não se perdem)

| Camada | Onde | Para quê |
|---|---|---|
| 1. Aparelho | `localStorage` do iPhone, chave `appgym1` | Funciona sem rede. Grava a cada alteração. |
| 2. Cópia diária no aparelho | chaves `appgym1_bak_AAAA-MM-DD` (últimos 7 dias) | Recuperar se os dados locais se estragarem. |
| 3. Nuvem (base de dados) | Supabase, tabela `app_data` (uma linha por pessoa) | Dados de cada conta, em qualquer telemóvel. |
| 4. Cópia diária na nuvem | Supabase, tabela `app_backups` (uma por pessoa por dia) | Restaurar um dia anterior (Definições → Conta e nuvem). |
| 5. Exportar | ficheiro `.json` (Definições → Cópia de segurança) | Cópia manual guardada onde quiseres. |
| 6. Personal trainer | Supabase, tabelas `profiles`, `coach_links`, `coach_plans` | Estatuto de cada conta, ligações PT↔aluno e planos do PT (ver secção 2.1). |
| 7. Alimentos da comunidade | Supabase, tabela `foods_shared` (desde 28-11-2026) | Cache partilhada de alimentos (sem dados pessoais). Com conta vê-se só o que está **verificado** (USDA logo; Open Food Facts se as calorias baterem com as macros; criados à mão só depois de o admin aprovar), mais os seus. Escreve-se só pelas funções `share_food` (valida tudo, máx. 3000 por conta), `report_food` (esconde até rever) e `admin_food` (só admin aprova). Cada um só corrige e apaga os seus; o admin pode apagar. |

**Garantias (testadas a 26-11-2026, com base de dados simulada):**
- Fechar e abrir a app no iPhone: os dados ficam no aparelho e a sessão mantém-se.
- Mudar ou reinstalar o telemóvel: depois de entrar na conta, os dados voltam da nuvem.
- Sem rede: grava no aparelho e envia quando houver ligação.
- Dois telemóveis a mudar ao mesmo tempo: as alterações juntam-se e fica uma cópia do estado anterior.
- Dados locais estragados: não se escreve por cima. Guarda-se o estragado (`appgym1_corrupt_…`), recupera-se a cópia diária e a nuvem tem prioridade.
- Outra pessoa no mesmo telemóvel: cada conta vê só os seus dados (regras RLS no servidor).
- Atualizações da app: `fix()` só acrescenta campos novos e nunca apaga dados. O formato tem versão (`S.v`, atual = 2).
- A app pede ao sistema armazenamento persistente (`navigator.storage.persist`).

### 2.1 Personal trainer e alunos (27-11-2026)
- **Estatutos**: `user` (normal), `coach` (PT), `admin` (tu). Só o admin dá ou tira o estatuto de PT (painel do PT → Admin, ou SQL). Ninguém se promove a si próprio: a tabela `profiles` não aceita escrita direta da app.
- **Ligação**: o PT dá o seu código (Definições → Personal trainer). É o **aluno** que o escreve e aceita; aluno ou PT podem terminar a ligação a qualquer momento, e o PT perde logo o acesso.
- **O que o PT pode**: LER os dados dos seus alunos (treinos, nutrição, hábitos, peso) e escrever um plano numa tabela à parte (`coach_plans`): metas (kcal, macros, peso objetivo), rotinas, hábitos, plano alimentar, pesagens e uma nota. **Nunca** altera nem apaga os dados do aluno; as cópias na nuvem do aluno continuam só dele.
- **Na app do aluno** (campo novo `S.coach`): as metas do PT substituem só os valores que ele preencheu; rotinas e hábitos do PT aparecem com 🧑‍🏫 PT; as pesagens do PT só entram em dias sem registo; a nota aparece no Hoje e o plano alimentar na Nutrição (botão ＋ para registar). Se a ligação terminar, as rotinas, hábitos e refeições ficam como normais e o histórico mantém-se.
- **Desde 28-11-2026**:
  - O PT tem uma **aba própria «Alunos»** (só aparece em contas PT/admin): resumo (alunos, ativos em 7 dias, sem registos há 3+ dias), lista com os que precisam de atenção primeiro, pesquisa, código para partilhar.
  - Em cada aluno: **Progresso** (7 dias), **Dia** (tudo o que comeu em cada refeição com gramas, kcal e macros, água, peso, treino do dia com todas as séries e hábitos), **Treino** (evolução das cargas por exercício nos últimos 90 dias e histórico com todas as séries) e **Plano**.
  - No plano, o PT pode **criar rotinas de raiz** (escolher exercícios, séries e um objetivo por exercício, ex.: «8-10 reps · 60 kg»), **criar refeições novas**, copiar o plano de outro aluno, além do que já havia.
  - No aluno: o plano alimentar fica **logo nas refeições guardadas** (Nutrição → ＋ → Refeições, com 🧑‍🏫), as rotinas no Treino (o objetivo aparece durante o treino) e os hábitos nos Hábitos. Ecrã **«O meu plano»** (cartão no Hoje ou Definições → Personal trainer) com nota, metas, rotinas (▶ Começar), refeições (＋ registar hoje) e hábitos para marcar.
  - Campos novos, só acrescentados: `cr`/`crx` e `m` nas refeições guardadas (`S.cmeals`), 5.º elemento opcional (objetivo) nas linhas das rotinas, `tg` nos exercícios do treino em curso, `mv` em `S.coach`. Nada antigo mudou de nome ou de significado; `SV` continua 2.
  - Os planos já recebidos são reaplicados uma vez (`mv`), sem duplicar nada (testado).
- **Testado no servidor real a 27-11-2026** com `supabase/test-security.sql`: 34 verificações, todas ok (utilizadores falsos; o teste desfaz tudo no fim).
- **Testado também a 27-11-2026 com a base de dados simulada** (que imita as regras do servidor): conta normal não se consegue promover; admin promove PT e não consegue despromover outro admin; PT sem ligação não lê nem escreve nada do aluno; aluno liga-se com o código; PT lê, envia plano e não consegue escrever nos dados do aluno; outra conta não vê nada e um código errado é recusado; ligar, desligar e voltar a ligar não duplica nada. **Falta experimentar com contas reais no iPhone.**

## 3. Ligar a base de dados (feito a 27-11-2026, passos 1 a 4)
Projeto Supabase `app-gym` (região Central EU, Frankfurt; plano grátis), ref. `zcqfceygctyqsjexangc`. Falta o passo 5 (conta no iPhone) e o 6 (tornar-te admin). Os passos ficam aqui para referência.
1. Criar conta grátis em https://supabase.com e um projeto novo (região: Europe, ex. Frankfurt). Guardar a password da base de dados num sítio seguro.
2. No projeto: **SQL Editor → New query**, colar o conteúdo de `supabase/schema.sql` e carregar em **Run**.
3. **Authentication → URL Configuration**: em *Site URL* pôr `https://telmoalveslopes.github.io/app-gym/`.
4. **Project Settings → API**: copiar o *Project URL* e a chave pública *anon / publishable* e dá-las ao Claude, que as põe em `src/config.js` e publica. **Nunca** dar a chave `service_role`.
5. No iPhone: Definições (⚙️ no Perfil) → Conta e nuvem → **Criar conta** → confirmar o email → **Entrar**. Os dados que já estão no telemóvel sobem para a conta.
6. Tornar-te admin (uma vez, depois do passo 5): no **SQL Editor** correr, com o teu email no lugar de O_TEU_EMAIL:
   `insert into public.profiles (user_id, role) select id, 'admin' from auth.users where email = 'O_TEU_EMAIL' on conflict (user_id) do update set role = 'admin';`
   A partir daí, em Definições → Personal trainer → Abrir, podes dar o estatuto de PT a outras contas. (O email não fica no código, que é público.)

Se a base de dados já existir de antes, basta voltar a correr o `supabase/schema.sql` todo: pode ser corrido várias vezes sem estragar nada e acrescenta as tabelas do PT.

Nota: no plano grátis, um projeto Supabase sem uso durante 7 dias fica em pausa. Os dados não se perdem: basta reativá-lo no site. Com uso diário isto não acontece.

## 4. Estrutura do código
- `src/index.html`: carrega os scripts por ordem (não são módulos ES).
- `src/config.js`: ligação à nuvem (URL + chave pública).
- `src/vendor/supabase.js`: biblioteca Supabase incluída na app (funciona offline). Para atualizar: `npm run vendor`.
- `src/js/04-state-storage.js`: estado `S`, `save()`, cópias diárias locais, recuperação.
- `src/js/19b-usda-rank.js`: tradução português→inglês da pesquisa USDA, ordem dos resultados e nomes em português.
- `src/js/20-cloud.js`: contas, sincronização, junção de dados, cópias na nuvem.
- `src/js/21-food-add.js`: adicionar alimento, refeições guardadas, lista de refeições editável.
- `src/js/22-coach.js`: personal trainer (aba «Alunos» do PT, ligação do aluno, aplicação do plano, ecrã «O meu plano», admin).
- `src/js/25-shared-foods.js`: alimentos da comunidade (partilhar, pesquisar, código de barras).
- `src/js/24-more.js`: água, recordes, boneco dos músculos e informação dos exercícios, unilaterais, calendário com filtros, Guardar/Cancelar e personalização.
- `src/js/23-body.js`: calculadora de TDEE detalhada (abas Corpo e Atividade das Definições) e aba «Evolução» do Perfil.
- `supabase/emails/`: modelos dos emails automáticos e guia para ligar o envio (SMTP) e colar os modelos (`LEIA-ME.md`).
- `docs/IPHONE-NATIVO.md`: plano para a app nativa no iPhone.
- `supabase/schema.sql`: tabelas e regras de segurança.
- `tests/fake-supabase.js` + `npm run test:cloud`: base de dados falsa para testar a sincronização sem tocar na real (outra porta: `npm run test:cloud -- 5182`, usa `.test-5182/`). No teste, o código do email certo é sempre `123456`.
- Restantes ficheiros: ver `README.md`.

## 5. Antes de publicar uma alteração (lista obrigatória)
1. `npm run check` (sintaxe, scripts em falta ou repetidos no `index.html`).
2. Abrir a app no browser em tamanho de telemóvel e ver o ecrã alterado com cliques a sério; ler os erros da consola **depois** de recarregar (pôr um `console.log` de marca antes, porque as mensagens antigas ficam na lista).
3. Se mexer em dados ou armazenamento: `npm run test:cloud` e repetir os testes de sincronização (nova conta, novo telemóvel, sem rede, conflito, dados estragados, outra conta).
4. Subir `VERSION` em `src/sw.js`.
5. Atualizar este documento (secção 6).
6. Commit e push para `main` (publica sozinho).

## 6. Histórico de alterações
- **28-11-2026 (10)**: Alimentos da comunidade passam a mostrar a todos só os **verificados** (pedido do Telmo: não deixar aparecer a todos alimentos com dados errados): USDA logo; Open Food Facts só se as calorias baterem certo com as macros (4P+4H+9G, margem 20 % ou 40 kcal); criados à mão só os vê quem os criou até o admin aprovar; botão ⚠️ para reportar (esconde até rever); painel «Alimentos por aprovar» para o admin na aba Alunos (aprovar ou apagar); se o criador mudar os valores de um alimento aprovado, volta a precisar de aprovação. Colunas novas `verified`, `reports`, `reported_by`; funções `food_kcal_ok`, `report_food`, `admin_food`. `schema.sql` corrido no Supabase real; `test-security.sql` com 50 verificações: **50/50 ok**. **Verificação geral** da app (utilizador novo, dados antigos, 6 testes de sincronização, PT, admin, app publicada): tudo ok; encontrado e corrigido um script incluído duas vezes no `index.html` (erro «SHC already declared»), e o `npm run check` passou a apanhar scripts repetidos. Versão `appgym-v19`. `docs/CONTINUAR.md` reescrito para servir sozinho numa conversa nova.
- **28-11-2026 (9)**: `supabase/schema.sql` corrido no Supabase real (Success): tabela `foods_shared` e função `share_food` criadas. `supabase/test-security.sql` corrido no servidor real: **43 de 43 ok**. O teste 06 passou a contar só as contas de teste (falhava porque agora existe a conta admin real do Telmo) e o teste mostra no fim um resumo (ok, total, falhas). Verificado depois: 0 alimentos e 0 contas de teste deixados na base de dados.
- **28-11-2026 (8)**: **Alimentos da comunidade** (`src/js/25-shared-foods.js`, tabela `foods_shared` em `supabase/schema.sql`): o que alguém escolhe no Open Food Facts/USDA ou cria com rótulo fica disponível para todos; a pesquisa mostra primeiro esses alimentos (mais usados primeiro, sem gastar o limite do USDA) e o código de barras procura lá antes do Open Food Facts. Escrita só pela função `share_food` (valida nome, valores e origem; máximo 3000 por conta; quem não criou só faz subir o contador de usos). Testes novos em `supabase/test-security.sql` (35 a 43). Base de dados simulada com a mesma regra. Testado com duas contas na base simulada. **Falta correr o `schema.sql` e o `test-security.sql` no Supabase real**; até lá a app funciona como antes, sem erros.
- **28-11-2026 (7)**: Correções: série de aquecimento ficava enorme (a classe `w` chocava com a da página); a ★ do descanso no treino passa a ligar e desligar; hábitos semanais contam por semana com teto (3× por semana feito 4× = 3/3; 1 de 3 = 33 %) e mostram «x/3 esta semana». Novo: água com quantidades à escolha (chips e valor livre, cada copo pode ser apagado); Nutrição mostra o que falta ou o que já comeu (toque no título ou Definições → Geral → Personalização, campo `S.set.nview`); Personalização também com ecrã inicial (`home`) e o que aparece no Hoje (`hTasks`, `hMood`); **Guardar/Cancelar** nas Definições (Geral, Corpo, Atividade) e nas Metas da Nutrição, com aviso ao sair sem guardar (idioma, tema e unidades continuam imediatos); calculadora de TDEE com fórmulas à escolha (Mifflin-St Jeor, Harris-Benedict revista, Katch-McArdle, Cunningham), passos pela altura (ACSM), intensidade da musculação, cardio com velocidade e inclinação (equações ACSM) ou watts, mais tipos de cardio, opção de usar o TDEE real e lista das fontes; ecrã **Recordes** (Treino e Perfil) e recordes por repetições em cada exercício; **boneco dos músculos** em cada exercício (principais e secundários, equipamento, como fazer) e mapa de calor no Perfil → Treino; 16 exercícios novos (Kelso, Lu, Larsen, Spoto, ATG, nórdico invertido…) e explicações para ~45 conhecidos (Bayesian, JM press, spider, Meadows…); exercícios **unilaterais** (deteção automática, botão ↔, volume conta os dois lados, campo `S.exUni` e `uni` nos treinos); calendário do Perfil com filtros Tudo/Treino/Nutrição/Hábitos e resumo do mês; detalhe do dia com nutrição; pesquisa USDA com mais traduções e leite líquido/aveia em flocos primeiro. Recomendação para a base de dados de alimentos em `docs/ALIMENTOS.md`. Todos os campos novos só acrescentados. Testado com cliques na base de dados simulada.
- **28-11-2026 (6)**: Pesquisa USDA melhorada (`src/js/19b-usda-rank.js`): aceita português (cerca de 200 palavras traduzidas, ex.: «peito de frango cozido» → «chicken breast cooked», e mostra «Pesquisado em inglês: …»); os resultados são reordenados (alimentos simples cru/cozinhado primeiro; fast food, marcas, panados, fiambres e comida de bebé no fim); os nomes aparecem em português quando a app conhece as palavras (o original fica por baixo) e o alimento guardado fica com o nome em português e o número USDA (`fdc`, campo novo nos alimentos guardados); pesquisas repetidas na mesma sessão não gastam o limite; aviso claro quando o limite da chave pública acaba. Chave própria opcional em `src/config.js` (`usda: '...'`). Testado com pesquisas reais (frango, arroz, ovo, salmão, batata-doce, aveia, leite) e com cliques na app.
- **28-11-2026 (5)**: Definições organizadas em 5 abas: Geral (nome, idioma, tema, descanso, unidades), Corpo (sexo, idade, altura, peso com «usar último peso registado», % de gordura opcional, objetivo), Atividade (calculadora), Conta (conta e nuvem, PT) e Dados (cópias). **Calculadora de TDEE detalhada**: metabolismo basal (Mifflin-St Jeor, ou Katch-McArdle com % de gordura) + passos por dia + dia a dia (sentado/misto/físico) + musculação (dias e duração) + cardio (9 tipos, vezes por semana, minutos, km opcional na corrida e caminhada) + digestão (10 %), com a parte de cada um e as macros. **TDEE real** calculado pelos registos (média do que comeu − tendência do peso × 7700 kcal/kg; precisa de 10 dias com comida e 2 pesagens com 10 dias de distância). Perfil com nova aba **Evolução** (7, 30 ou 90 dias, comparado com o período anterior): peso (gráfico, variação, ritmo por semana), alimentação (kcal e proteína vs meta, dias na meta, água, humor), treino (treinos por semana, volume, tempo, séries, recordes) e energia. Campos novos em `S.set` (só acrescentados): `am` (`simple` por defeito, por isso as metas de quem já usava a app não mudam até escolher «Detalhado»), `bf`, `job`, `stp`, `sd`, `smin`, `cardio`. Testado com cliques na base de dados simulada; os campos novos sobem para a nuvem.
- **28-11-2026 (4)**: Personal trainer: aba própria «Alunos» para o PT (lista com alertas de quem não regista, pesquisa, partilhar código), vista do **dia** de cada aluno (comida por refeição, água, peso, treino com séries e hábitos), **evolução das cargas** e histórico de treinos com todas as séries; no plano, criar rotinas de raiz com séries e objetivo por exercício, criar refeições novas, copiar plano de outro aluno. Aluno: plano alimentar guardado automaticamente nas refeições guardadas, objetivo do PT visível no treino, ecrã «O meu plano». Hábitos: ao marcar no Hoje, o visto salta com faíscas e o cartão desliza para o fim (respeita «reduzir movimento»). Contas: campo para o **código de 6 dígitos** do email (confirmar conta e nova password dentro da app) e botão «Tenho um código do email». Modelos de email novos em `supabase/emails/` (falta o Telmo ligar o SMTP e colá-los). Estudo da app nativa em `docs/IPHONE-NATIVO.md`. Testado com cliques na base de dados simulada: PT cria rotina, refeição e hábito e envia; o aluno recebe tudo, sem duplicados ao sincronizar outra vez, ao terminar e voltar a ligar, e ao reaplicar planos antigos; código errado recusado, certo entra; nova password por código.
- **28-11-2026 (3)**: Telmo entrou na conta no iPhone. Verificado no servidor: perfil `admin`, dados do iPhone em `app_data` e 1 cópia em `app_backups`.
- **28-11-2026 (2)**: Corrigido erro «missing email or phone» ao entrar/criar conta: a proteção contra toques repetidos redesenhava o ecrã antes de ler o email e a password. Agora lê primeiro e mantém os campos preenchidos. Testado com cliques reais na base de dados simulada.
- **28-11-2026**: Conta do Telmo criada; o link de confirmação falhou porque carregou várias vezes em «Criar conta» (cada email novo anula o link do anterior). Conta confirmada à mão no SQL Editor e tornada admin. Na app: «Criar conta»/«Entrar» não aceitam toques repetidos enquanto esperam; botão «Reenviar email de confirmação»; ao voltar de um link inválido aparece um aviso claro; ao voltar de um link bom aparece «Email confirmado» (no iPhone o link abre no Safari, depois entra-se na app do ecrã principal). Aviso: o email do Supabase grátis só envia poucos emails por hora e não deixa mudar o texto sem servidor de email (SMTP) próprio.
- **27-11-2026**: Base de dados Supabase ligada: projeto `app-gym` criado (Frankfurt, plano grátis), `schema.sql` corrido, Site URL configurado, chave pública em `src/config.js`. Novo `supabase/test-security.sql` (34 verificações de segurança no servidor real, todas ok).
- **27-11-2026**: Personal trainer: estatutos (utilizador, PT, admin), ligação aluno→PT por código, painel do PT com o progresso de cada aluno (treinos, calorias e proteína vs meta, hábitos, peso) e editor de plano (metas, peso objetivo, pesagens, rotinas, hábitos, plano alimentar, nota). Regras de segurança novas em `supabase/schema.sql`. Base de dados simulada (`tests/fake-supabase.js`) passou a imitar estas regras. Testes de sincronização repetidos.
- **27-11-2026**: Treino: kg antes das reps; uma série só fica feita com peso (pode ser 0) e reps preenchidos (os campos em falta ficam a vermelho); a linha da série feita fica toda a verde; o menu do tipo de série mostra o atual (Normal por defeito). Unidades nas Definições (kg/lb, km/mi, cm/in, ml/fl oz), os dados continuam guardados em métrico. Hábitos: o dia de hoje aparece como "Hoje". Nutrição: refeições com nomes à escolha, ordem, acrescentar e esconder (padrão: Pequeno-almoço, Almoço, Lanche, Jantar; campo novo `S.meals`); refeições personalizadas (`S.cmeals`, também "💾 Guardar como refeição"); ecrã de adicionar alimento abre em Recentes (dias anteriores dessa refeição, alimentos recentes com a última quantidade, botão ＋ rápido), com separadores Refeições e Os meus, e a pesquisa passa a ser um passo à parte; novo ecrã de quantidade (gráfico de macros, botões −/+). Exercícios: de ~210 para 564. Testado com a base de dados simulada: conta nova, telemóvel novo, conta antiga sem os campos novos, conflito entre dois aparelhos.
- **26-11-2026**: Base de dados na nuvem (Supabase) com contas, sincronização automática, cópias diárias no aparelho e na nuvem, recuperação de dados estragados, armazenamento persistente e testes com base de dados simulada. Corrigido o texto das metas, que mostrava "Nota".
- **26-11-2026**: Novo visual (cor por área, abas reorganizadas, separadores no Perfil).
- **26-11-2026**: Supersets, notas por exercício, pesquisa online de alimentos (Open Food Facts e USDA).
- **26-11-2026**: Correções (temporizador, séries vazias, confirmações), histórico por exercício, peso corporal, alimentos recentes, copiar refeição, calorias de 7 dias, exportar/importar.
- **26-11-2026**: Publicação no GitHub Pages para iPhone; APK Android de teste.
