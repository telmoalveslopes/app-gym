# Continuar noutra conversa

> Ler isto primeiro. Ponto de situação em **06-12-2026**, versão publicada **`appgym-v72`** (v71: «Os meus» só com os alimentos do Telmo; v72: notificações do treino em curso e do fim do descanso)

> **✅ Supabase da v72 feito a 06-12-2026 (Claude do PC):** `supabase/live.sql` corrido («Success»; `push_live` com RLS, só o `service_role` mexe) e função `reminders` publicada (Verify JWT desligado; `?pk=1`, POST vazio e `live_off` respondem bem). **v74 (06-12-2026):** só fica a notificação do fim do descanso (a do treino em curso foi tirada a pedido do Telmo) e não deve repetir. **Falta o Telmo testar no iPhone:** começar treino, marcar uma série, sair da app (ecrã principal, outra app ou bloquear) e ver se chega UMA notificação quando o descanso acaba.
> **v79 (07-12-2026):** texto da notificação do descanso voltou ao da v77 (o Telmo pediu; o «A seguir:» da v78 foi tirado). Corrigido: depois de a app recarregar, o endereço das notificações podia ficar vazio (conta a entrar depois dos 2,5 s) → agora procura-se também ao começar cada descanso. Falta o Telmo confirmar que a notificação chega.
> **v80–v81 (07-12-2026):** v80 com 8 erros da revisão corrigidos; v81 com 5 melhorias do treino (valores a cinzento da série de cima, deslizar para o exercício seguinte, escrever o tempo na barra do descanso, menu «⋯» no exercício, «Última vez» nas rotinas). Falta o Telmo experimentar no iPhone. **v82 (07-12-2026):** A) alimentos feito (pesquisa numa lista com linhas tipo FatSecret, marca em qualquer alimento, doses por tamanho + doses minhas); falta o Telmo experimentar. **v83–v84 (07-12-2026):** tirado o deslizar automático (Telmo não gostou); códigos de barras: USDA de marcas como último recurso, UPC-E, associações partilhadas (FatSecret não dá: só EUA no plano grátis). Para mais cobertura em Portugal a melhor via é a comunidade (cada associação ajuda todos) e contribuir para o Open Food Facts. **v85:** C) Perfil arrumado (feito). Pedidos A, B e C do Telmo de 07-12-2026 todos feitos; falta ele experimentar no iPhone e dizer o que não gostou. ~~B) códigos de barras~~ (feito). C) arrumar o Perfil. Forma de trabalhar: Superpowers (brainstorming → design → plano → executar → revisão).
> **v86 (07-12-2026):** categoria «Gelados 🍦» com 50 gelados (Olá/Magnum/Cornetto/Calippo/Carte d'Or, Häagen-Dazs, Ben & Jerry's, Nestlé Extrême/Pirulo/Nuii), valores do Open Food Facts; doses «1 gelado» ou 1/2/3 bolas. Se o Telmo pedir mais marcas, o script de recolha está descrito no histórico do `ESTADO.md` (pesquisa do Open Food Facts por `brands_tags` + `categories_tags=en:ice-creams-and-sorbets`; o servidor dá 503 se se pedir depressa: esperar 15–30 s entre pedidos).
> **v87 (08-12-2026):** +347 gelados do Open Food Facts (PT + marcas de Espanha que há cá), gerados por `docs/gelados/build.mjs` → `src/js/13b-gelados-data.js`. Falta: Epá e outros clássicos da Olá que não estão no Open Food Facts (só pelo código de barras ou criando o alimento).
> **v88–v89 (08-12-2026):** lista do Telmo toda feita: ✕ para apagar texto, etiquetas existentes ao criar alimento, passadeira inclinada, barra de baixo presa (corrigida às cegas: não se reproduziu; se voltar, perguntar o que estava a fazer), calendário de calorias no Perfil, contar médias a partir de uma data (com confirmação), reordenar exercícios no treino e nas rotinas. Falta o Telmo experimentar no iPhone.
> **v104 (21-12-2026):** notificação do descanso não chegou → a app volta a registar o aparelho no servidor sozinha (`47-live.js`). **Para o Claude do PC:** confirmar nos registos da Edge Function `reminders` se os POST `live` dão 200 (não 401/404) e que o «Verify JWT» continua DESLIGADO depois da republicação de 20-12 (CRON_SECRET).
> **Segurança (16-12-2026):** 20 pontos do vídeo verificados (`docs/SEGURANCA.md` secção 6), sem código da app mudado. ✅ MFA ligado no Supabase e GitHub. **Falta o Telmo:** Supabase → Authentication → Email → «Password requirements: letters and digits». Avisos do `@capacitor/cli` 6 ficam para quando se mexer na APK.
> **v103 (14-12-2026):** copiar o «Anterior», aviso ⚠️ de valor invulgar, 🏆 na hora ao mexer numa série feita (`57-set-check.js`).
> **v101 (12-12-2026):** criar alimento «à unidade» sem peso (`f.nw`).
> **v100 (11-12-2026):** substituir exercício (⋯ no treino, ⇄ na rotina). Pendente: bug das reps («67, apagar o 7, sai sozinho») — não reproduzido, à espera do vídeo certo do Telmo.
> **v99 (10-12-2026):** cartões Líquidos e Cafeína encolhem e ocultam-se (`55-ncards.js`); cafeína com visual novo.
> **v98 (10-12-2026):** cafeína automática (estimativa pelo nome) + cartão ☕ na Nutrição; micronutrientes verificados.
> **v97 (10-12-2026):** a inclinação (e os watts) contam nas kcal estimadas do cardio.
> **v96 (10-12-2026):** cardio rápido com inclinação/nível/andares/watts/FC conforme a máquina. Pages com build e deploy separados (deixou de falhar).
> **Marketing (10-12-2026):** projeto novo `telmoalveslopes/marketing-redes` (privado). Plugins do vídeo avaliados e não instalados (razões em `NOTAS-CLAUDE.md`). Falta o Telmo fazer o `/entrevista` lá.
> **v95 (10-12-2026):** ecrãs por cima (adicionar comida, definições…) já não deixam deslizar a página de trás (`53-overlay-lock.js`).
> **v94 (09-12-2026):** deslizar para apagar treinos do histórico, rotinas e «Os meus» pede confirmação.
> **v93 (09-12-2026):** Perfil = Nutrição (calendário de calorias) · Treino (calendário de treinos + números) · Hábitos (calendário de hábitos + números) · Corpo.
> **v92 (09-12-2026):** Perfil a «prender» ao deslizar para cima: `39-viewport.js` já não faz `scrollTo` a meio de um deslize. **Falta o Telmo confirmar no iPhone**; se continuar, suspeitar a seguir de `49-clear-input.js` (escuta scroll) e do ressalto do iOS.
> **v91 (09-12-2026):** pesquisa da comida já não fica tapada pelo cabeçalho no iPhone; sem «Atividade semanal» no Perfil → Treino.
> **v90 (08-12-2026):** «↩ Voltar a hoje» na Nutrição; «🗑 Apagar a comida antes de…» no calendário de Calorias (2 confirmações); Perfil sem Resumo (Peso+Energia → Corpo, números do treino → Treino, proteína/água → Calorias); sem peso no calendário Treinos e hábitos. Falta o Telmo ver no iPhone.
> Tudo o que está em «Feito» está **terminado, publicado e verificado** (ver «Última verificação geral»).
> Este ficheiro + `docs/ESTADO.md` + `CLAUDE.md` chegam para continuar: não é preciso a conversa antiga.

## ⏳ Pendente (tudo num só sítio, atualizado a 03-12-2026, noite)
**Do Telmo:**
1. Experimentar no iPhone a `appgym-v35`:
   - **Lembretes:** ⚙️ → Geral → 🔔 Lembretes → «Ligar notificações neste aparelho». Só funciona com a app aberta pelo ícone do ecrã principal. Depois «Enviar um teste» e criar um lembrete para daqui a 2–3 minutos.
   - **Histórico de treinos:** Treino → «📅 Histórico completo».
   - **Boneco dos músculos novo:** abrir um exercício.
2. Marcar o #20 como ✓ Resolvido na app (Alunos → Reportes).
- Já confirmado pelo Telmo a 03-12-2026:
  - `appgym-v34`, código de barras, dois passos e deslizar para apagar: funcionam;
  - #20 não voltou a acontecer;
  - remetente «App GymTL» fica assim;
  - sessão na nuvem no iPhone: não interessa por agora (não perguntar).

**Do Claude:**
1. ▶ Enviar a app aos primeiros testadores (ver «Próximo passo» abaixo).
2. Tudo o que não é urgente está em **`docs/PARA-FAZER.md`**: reportes adiados 9/15/17/24, INSA, lembretes mais espertos e testes com 2 contas.

## Lembretes por notificação (03-12-2026, `appgym-v35`)
- **App:** `src/js/37-remind.js`. Os lembretes ficam em `S.rem`, que vai para a nuvem com o resto dos dados. Os eventos `push` e `notificationclick` estão em `src/sw.js`.
- **Servidor:** a Edge Function `reminders` (código em `supabase/functions/reminders/index.ts`) foi publicada pelo painel do Supabase, com **Verify JWT desligado**. Para a mudar: Edge Functions → reminders → Code → colar → Deploy.
- **Base de dados:** `supabase/reminders.sql` já foi corrido a 03-12-2026. Cria:
  - `push_subs` (um aparelho por linha, RLS: cada um só vê os seus);
  - `push_vapid` (chaves criadas pela própria função; só o servidor as lê);
  - as permissões do `service_role`, que neste projeto não as tem por defeito;
  - o `pg_cron` «app-gym-reminders», que corre a cada minuto.
- **Verificação:** `curl .../functions/v1/reminders?pk=1` deve dar a chave pública. Um POST vazio deve dar `{"ok":true,"sent":N}`.
- **iPhone:** só funciona com a app adicionada ao ecrã principal e iOS 16.4 ou mais recente. O browser da app Claude no PC bloqueia notificações, por isso o envio a um aparelho a sério só se testa no iPhone.

## Reportes da app (como os ler e tratar)
- Ficam na tabela `app_feedback` (o Telmo vê-os em Alunos → «Reportes dos testadores»). O Claude lê-os no SQL Editor (ver «Como correr SQL no Supabase»), numa só linha:
  `select json_agg(t order by created_at) from (select f.id, f.kind, f.status, f.created_at, u.email, f.msg, f.info from public.app_feedback f left join auth.users u on u.id=f.user_id) t;`
- Depois de corrigir e publicar, marcar: `update public.app_feedback set status='done' where id in (...);` (`seen` = visto mas por fazer).
- **Na nuvem (sem Supabase)**: pedir ao Telmo o texto do botão «📋 Copiar os novos para o Claude» (Alunos → Reportes); no fim dizer-lhe os números para ele marcar ✓ na app.
- Estados (03-12-2026): `new` (novo), `seen` (visto, à espera de confirmação), `later` (adiado: não dá agora), `done`. Só os `new` vão no botão de copiar.
- **03-12-2026 (fim do dia)**: reportes 31–34 tratados na `appgym-v32` e marcados `done`. Adiados (`later`): 9, 15, 17, 24. O 20 (ecrã preto) fica `seen` até o Telmo dizer se ainda acontece.
- **03-12-2026 (tarde)**: reportes 28–30 tratados na `appgym-v30` e marcados `done`.
- **03-12-2026**: tratados os reportes 13 a 27 na `appgym-v29` (ver «Feito»). Marcados `done`: 13, 14, 16, 18, 19, 21, 22, 23, 25, 26, 27. Ficam `seen`: 9, 15, 17, 24 (não dá numa web app) e 20 (ecrã preto: correção às cegas, confirmar com o Telmo).
- Truque para ler o resultado no SQL Editor: a grelha corta o texto; clicar na célula → «View full cell content» e ler o texto da página.
- **02-12-2026**: tratados os reportes 5 a 12 (todos do Telmo) na `appgym-v27`; o 9 fica `seen` (ligar à app Saúde não dá numa web app).

## Claude Code no telemóvel com o PC desligado
- **03-12-2026: guia passo a passo para o Telmo em `docs/TELEMOVEL.md`.** Na `appgym-v31` a lista de reportes (aba Alunos) tem o botão «📋 Copiar os novos para o Claude»: o Telmo cola o texto na sessão da nuvem e, no fim, marca ✓ Resolvido na própria app nos números que o Claude indicar. (03-12-2026: o Telmo não tem interesse nisto por agora; não perguntar.)
- **02-12-2026: tudo passou a estar no GitHub** para isto funcionar: as notas da memória do Claude do PC estão em `docs/NOTAS-CLAUDE.md` e o `CLAUDE.md` tem as regras para as sessões na nuvem (sem Supabase no browser, como publicar).
- O repositório `telmoalveslopes/app-gym` está no GitHub e a conta Claude tem um ambiente na nuvem («Default»). No iPhone: app Claude (ou claude.ai/code no Safari) → **Code** → repositório `telmoalveslopes/app-gym` → ambiente Default. Corre nos servidores da Anthropic, sem o PC.
- Na nuvem: não há o browser com sessão no Supabase (não dá para ler os reportes nem correr SQL; o Telmo cola o texto do reporte no chat); a sessão trabalha num ramo próprio (`claude/...`) e a app só vai para o ar quando esse ramo entrar no `main` (merge pedido na sessão ou pelo pull request no GitHub).

## ▶ Próximo passo (combinado a 01-12-2026)
**Enviar a app aos primeiros testadores** (passo E de `docs/PASSOS-TELMO.md`).
- Rever com o Telmo a mensagem pronta da secção 2 de `docs/GUIA-TESTADORES.md` (link da app, como instalar no iPhone/Android, criar conta, o que testar, como reportar). Ajustar se ele quiser e dar-lha pronta a copiar para o WhatsApp.
- Começar com 3 a 5 pessoas de confiança. Os reportes aparecem na aba **Alunos** → «Reportes dos testadores» (tabela `app_feedback`; o Claude pode lê-los no SQL Editor).
- Ainda por fazer pelo Telmo (não bloqueia os testadores): passo C (dois passos no GitHub e Supabase). Ver no iPhone a `appgym-v26` (⚙️ → Conta → «Versão da app»): refeições novas, arrastar, ← na pesquisa, ecrã da conta, pace em Definições → Atividade.
- Já feito a 01-12-2026: SMTP + 5 modelos de email (testado pelo Telmo, chegou), chave USDA, conta de teste criada e apagada. A conta do Telmo é o Gmail dele; palavra-passe reposta por «Esqueci a password». Nome do remetente no SMTP: «App GymTL» (perguntar se é para ficar).

## Como começar
1. Abrir uma conversa nova com a pasta `C:\App_ginásio`.
2. Dizer, por exemplo: *"Lê o docs/CONTINUAR.md e o docs/ESTADO.md e continuamos."*
3. O `CLAUDE.md` desta pasta tem as regras (publicação automática, os dados nunca se perdem, documentação sempre em dia) e o Claude lê-o sozinho.

## Onde está tudo
| O quê | Onde |
|---|---|
| App no iPhone | https://telmoalveslopes.github.io/app-gym/ (Safari → Partilhar → Adicionar ao ecrã principal) |
| Código (GitHub, público) | https://github.com/telmoalveslopes/app-gym (ramo `main` publica sozinho no GitHub Pages em ~1 minuto) |
| Pasta local | `C:\App_ginásio` |
| Estado completo, estrutura do código e histórico | `docs/ESTADO.md` |
| Regras para o Claude | `CLAUDE.md` |
| O que o Claude aprendeu (quem é o Telmo, armadilhas, decisões) | `docs/NOTAS-CLAUDE.md` |
| Base de dados (estrutura) | `supabase/schema.sql` (pode ser corrido de novo sem estragar nada) + `supabase/reminders.sql` (lembretes) |
| Coisas por fazer, não urgentes | `docs/PARA-FAZER.md` |
| Base de dados (Supabase) | projeto `app-gym`, ref. `zcqfceygctyqsjexangc`, Frankfurt, plano grátis: https://supabase.com/dashboard/project/zcqfceygctyqsjexangc (o Telmo entra com o GitHub; o browser da app Claude já tem sessão iniciada) |
| Ligação à base de dados | `src/config.js` (URL e chave pública; NUNCA a `service_role`) |
| Teste de segurança no servidor | `supabase/test-security.sql` → ver «Como correr SQL no Supabase». Resultado esperado: **77 ok, «nenhuma falha»**. Não grava nada. |
| Emails automáticos (modelos + guia SMTP) | `supabase/emails/LEIA-ME.md` |
| Base de alimentos (estudo e próximos passos) | `docs/ALIMENTOS.md` |
| Fast food (fontes e como refazer) | `docs/fastfood/LEIA-ME.md` |
| Guia e mensagem para testadores | `docs/GUIA-TESTADORES.md` |
| **O que o Telmo ainda tem de fazer (passo a passo)** | `docs/PASSOS-TELMO.md` |
| Revisão de segurança e arquitetura | `docs/SEGURANCA.md` |
| Plano app nativa iPhone (ADIADO) | `docs/IPHONE-NATIVO.md` |
| APK Android de teste | `npm run apk` → `AppGym-debug.apk` (não vai para o GitHub) |

## Feito (terminado e publicado)
**05-12-2026 (`appgym-v45`)** · Descanso sempre visível (com o teclado aberto ficava escondido). Falta o Telmo confirmar no iPhone.

**05-12-2026 (`appgym-v46`)** · Ao voltar ao treino a app vai para o exercício onde se estava (antes ia para o início). Testado no Chromium: minimizar/continuar, mudar de aba e reabrir.

**05-12-2026 (`appgym-v47`)** · O regresso ao exercício agora desliza suavemente e o cartão acende (como no Hevy). Falta o Telmo ver no iPhone.

**05-12-2026 (`appgym-v48`)** · Reportes #35 (já resolvido na v36, confirmado) e #36 (versão de teste): resumo ao terminar o treino com recordes e cardio, «Cardio rápido» na aba Treino, bebidas das refeições a contar como líquidos. Dizer ao Telmo para marcar #35 e #36 como ✓ Resolvido. Ideias para depois se ele gostar: GPS/mapa na corrida, metas de cardio, mais bebidas reconhecidas.

**05-12-2026 (`appgym-v44`)** · Menu de baixo a meio do ecrã no iPhone: esconde-se com o teclado aberto e volta ao sítio quando o teclado fecha ou ao voltar à app. **Falta o Telmo confirmar no iPhone** (não dá para reproduzir no computador).

**04-12-2026 (`appgym-v43`)** · Espaço entre «Iniciar treino livre» e «Recordes/Exercícios»; verificação de espaços na app toda (sem mais casos); vírgula no detalhe do exercício.

**04-12-2026 (`appgym-v42`)** · Temas Rosa choque, Ciano, Rosa claro e Menta; «Cor de destaque» (uma cor para toda a app ou qualquer cor à escolha); confirmar antes de terminar o treino. Falta o Telmo ver no iPhone.

**04-12-2026 (`appgym-v40`)** · Recordes em cada série (Peso, 1RM, Volume, Reps; Tempo/Distância no cardio), calculados na hora: apagar ou desmarcar a série tira o recorde. Recordes com Volume (série), Mais reps e Volume (treino). Falta o Telmo ver no iPhone.

**04-12-2026 (`appgym-v38`/`v39`)** · Revisão geral: números com vírgula em todo o lado (Perfil, campos do treino), hábito de calorias dizia «auto com treino», título das rotinas partido, separadores do Perfil apertados, ícone do código de barras, e agora dá para apagar exercícios criados (com Anular; o histórico fica). Falta o Telmo ver no iPhone.

**04-12-2026 (`appgym-v37`)** · Apagar séries no treino: deslizar a série para a esquerda ou tocar no número → «🗑 Apagar», com «Anular». **Confirmado pelo Telmo no iPhone** a 04-12-2026. Decisão: no histórico (treinos concluídos) não se apagam séries.

**04-12-2026 (`appgym-v36`)** · Vírgula nos números: os testadores não conseguiam escrever «22,5» nos treinos (o campo ficava vazio). Todos os campos decimais aceitam agora vírgula ou ponto. Feito numa sessão na nuvem; **confirmado pelo Telmo no iPhone** a 04-12-2026. Detalhe em `docs/ESTADO.md`.

**03-12-2026 (`appgym-v29`)** · Reportes 13–27: durações em horas, app abre no treino a meio, minimizar o treino com barra «Treino em curso», barra do topo do treino com dados à escolha, ✓ usa os valores anteriores, unilateral fácil de mudar, nomes em inglês em falta, favoritos e recentes por refeição, «Criar alimento» como rótulo, partilhar/importar rotinas por código, calendário do Perfil mais claro, redesenho ao voltar à app. Detalhe em `docs/ESTADO.md`.

**03-12-2026 (`appgym-v28`)** · Otimização: as cópias no aparelho já não enchem o armazenamento do iPhone (com meses de dados a gravação ia falhar); a cópia diária na nuvem sobe no máximo de 30 em 30 min (metade dos dados enviados); a app abre da cache (rápido com rede fraca e funciona sem rede desde a 1.ª vez). `npm run check` avisa se a VERSION não subir. Detalhe em `docs/ESTADO.md`.

**02-12-2026 (`appgym-v27`)** · Reportes do Telmo: semana dos hábitos de segunda a domingo; músculos certos em todos os exercícios (adução = adutores…); metas personalizadas sem fechar o teclado, barra Guardar sempre visível, metas em gramas ou % das kcal com aviso; editor de rotinas com séries (tipo W/D/F e valores que entram no treino) e arrastar pelo ⠿; pesquisa de exercícios sem hífens; alimentos com doses («2 tortita · 12 g»), ml nos líquidos e rótulo completo ao criar; hábitos automáticos (calorias, proteína, macros, treino N×/semana, cardio da Atividade, passos). Corrigido erro grave do painel do PT (não mostrava os dados dos alunos desde 30-11). Detalhe em `docs/ESTADO.md`.

**01-12-2026 (`appgym-v26`)** · Pedidos do Telmo antes dos testadores: refeições com totais e alimentos com macros, encolher/estender e «⚙️ Colunas» (estilo FatSecret); arrastar refeições suave; ← na pesquisa e resultados por secções/categorias; código de barras mais fiável (variantes, escrever o nome se não houver); ecrã de conta por passos (8 caracteres, código de 6 dígitos); pace nas Atividades. Detalhe em `docs/ESTADO.md` histórico.

**30-11-2026 (`appgym-v23`)** · **Fast food** (968 produtos de tabelas oficiais: McDonald's, Domino's, Taco Bell, KFC, Pizza Hut, Telepizza). **Pesquisa de alimentos numa só lista** (app, fast food, os meus, comunidade, Open Food Facts automático, USDA quando há poucos resultados; sem repetidos; «mcdonalds» mostra tudo da cadeia). **Código de barras** com ZXing incluído (iPhone), «associar a um alimento que já tenho», campo de código ao criar alimento. **Cardio** com pace médio (escrever o pace calcula o tempo), andares/degraus nas escadas, velocidade/watts na bicicleta, FC, kcal. **Apagar treino** no histórico corrigido. **Deslizar para a esquerda para apagar** rotinas, treinos e alimentos, com «Anular». **Testadores**: «Reportar um problema» (Definições → Conta; tabela `app_feedback`), guia de início, cartão de reportes na aba Alunos (admin). **Segurança**: dados dos alunos validados no painel do PT, CSP, `npm run check` com teste dos dados e nomes repetidos. `schema.sql` corrido no Supabase real e `test-security.sql` **69/69 ok** (30-11-2026).

**Hoje** · anéis de hábitos/calorias/treino, semana, nota e cartão do PT, tarefas e humor (podem esconder-se), animação ao marcar hábitos (o visto salta e o cartão desliza para o fim).

**Hábitos** · diários e semanais (x vezes ou dias fixos). Os semanais contam por semana com teto: «3× por semana» feito 4× conta 3/3, e 1 de 3 dá 33 %. Mostram «x/3 esta semana».

**Treino**
- Rotinas, supersets, notas, tipos de série (aquecimento, drop, falhanço), descanso por exercício (a ★ guarda o descanso como padrão e volta a carregar para tirar), histórico e gráfico por exercício.
- 580 exercícios, com ~45 explicados (equipamento, músculos, como fazer), incluindo os conhecidos das redes sociais (Bayesian, JM press, spider, Meadows, Kelso, Lu, Larsen, Spoto, ATG…).
- **Boneco dos músculos** (frente e costas) em cada exercício; mapa de calor no Perfil → Treino.
- **Unilaterais**: deteção automática, botão ↔, volume conta os dois lados.
- **Recordes**: ecrã 🏆 (Treino e Perfil) com 1RM estimado, mais pesado e melhor série; recordes por repetições (1, 2, 3, 5, 8, 10, 12, 15 RM) em cada exercício.

**Nutrição**
- Refeições com nomes à escolha, **arrastar para mudar a ordem só desse dia** (ou «Usar sempre»), esconder com o 👁 sem apagar, refeições guardadas, recentes, cópia do dia anterior, micronutrientes.
- Calorias e macros em modo «o que falta» ou «o que comi» (tocar no título do cartão, ou Definições → Geral → Personalização).
- **Água** por quantidade (150–750 ml ou valor livre), cada registo apagável.
- Pesquisa: lista da app (242), **alimentos da comunidade**, Open Food Facts (marcas; **produtos de Portugal primeiro 🇵🇹**, kcal na lista, os «sem valores» no fim e, ao escolher um, abre «criar alimento» com nome e código preenchidos) e USDA (genéricos, aceita português, simples primeiro, nomes em português), código de barras.
- **Alimentos da comunidade** (tabela `foods_shared`, confiança automática desde 29-11-2026): Aparecem **todos** a todos, com ✓ **confirmado** (sobe na lista) ou ⏳ **por confirmar**. ✓ logo: USDA; Open Food Facts com calorias certas; criado à mão com calorias certas **e** código de barras (ou igual a um do Open Food Facts). Os ⏳ ficam ✓ quando outra conta carrega em ✓ «os valores estão certos» (criado à mão: 1 outra conta; Open Food Facts estranho: 2). Com **2 reportes ⚠️** de contas diferentes fica escondido. Alimentos sem valores nenhuns não entram. O admin já não aprova: em Alunos → «Alimentos a rever» pode confirmar, esconder ou apagar.

**Perfil** · abas Evolução (7/30/90 dias: peso, alimentação, treino, recordes, energia), Resumo (calendário com filtros Tudo/Treino/Nutrição/Hábitos e resumo do mês), Treino, Hábitos, Corpo.

**Definições** em 5 abas (Geral, Corpo, Atividade, Conta, Dados), com **Guardar/Cancelar** (aviso ao sair sem guardar). Idioma, tema e unidades mudam logo.
- **Calculadora de TDEE**: BMR à escolha (Mifflin-St Jeor, Harris-Benedict, Katch-McArdle, Cunningham), passos pela altura, dia a dia, musculação (dias, duração, intensidade), cardio (13 tipos; corrida/caminhada/passadeira com velocidade e inclinação pelas equações do ACSM; bicicleta/remo com watts), digestão 10 %, **TDEE real** pelos registos (opção de o usar nas metas). Fontes na própria app. Contas antigas ficam em «Simples» até escolherem «Detalhado».

**Personal trainer**
- Estatutos user/coach/admin (só o admin dá o estatuto de PT). O aluno liga-se com o código do PT; qualquer um termina a ligação.
- Aba **Alunos** (só PT/admin): lista com alertas, e em cada aluno Progresso, Dia (comida, água, peso, treino com séries, hábitos), Treino (evolução das cargas) e Plano (rotinas de raiz com objetivo por exercício, refeições, hábitos, metas, pesagens, nota, copiar de outro aluno).
- O aluno recebe tudo sozinho: rotinas no Treino, refeições nas refeições guardadas, hábitos nos Hábitos, ecrã «O meu plano». O PT só LÊ os dados do aluno.

**Contas e emails** · conta por email; a app aceita o **código de 6 dígitos** do email (confirmar conta e nova password). SMTP ligado (Gmail) e 5 modelos de email colados a 01-12-2026; testado pelo Telmo.

**Os dados nunca se perdem** · aparelho (`localStorage` `appgym1` + cópia diária) e nuvem (`app_data` + cópia diária em `app_backups`), junção quando dois aparelhos mudam ao mesmo tempo, recuperação de dados estragados. `fix()` só acrescenta campos; `SV` = 2.

**Base de dados real** · `schema.sql` corrido a 29-11-2026 (inclui `foods_shared`, `share_food`, `report_food`, `confirm_food`, `admin_food`); **teste de segurança 60/60 ok**. Conta do Telmo = `admin`.

## Última verificação geral (28-11-2026, noite)
Feita na base de dados simulada (`npm run test:cloud -- 5182`) e na app publicada:
- Utilizador novo sem conta: todas as abas, Perfil (todas as abas e filtros), Definições (5 abas, Guardar/Cancelar), treino completo (séries, aquecimento, unilateral, ★, supersets, terminar), histórico, recordes, rotinas, hábitos, nutrição (pesquisa, adicionar, água, metas), tarefas, humor, «O meu plano»: **sem erros**.
- Dados no formato antigo: nada se perdeu, campos novos acrescentados, calorias iguais às de antes.
- Sincronização (lista obrigatória do `ESTADO.md` secção 5): conta nova, telemóvel novo, sem rede, conflito entre dois aparelhos, dados estragados, outra conta no mesmo telemóvel, cópias diárias na nuvem: **todos ok**.
- PT (aba Alunos, 4 separadores do aluno) e admin (painel de alimentos): ok.
- App publicada `appgym-v19`: sem erros na consola. Foi aqui que se encontrou e corrigiu um erro (um script incluído duas vezes); o `npm run check` agora apanha isso.

## Histórico dos próximos passos
O antigo está no git; o que ainda falta está em «⏳ Pendente» (no topo) e em `docs/PARA-FAZER.md`.

## Como correr SQL no Supabase (o Claude consegue fazer sozinho)
1. Abrir no browser da app Claude: https://supabase.com/dashboard/project/zcqfceygctyqsjexangc/sql/new (já tem sessão iniciada).
2. O ficheiro tem de estar no GitHub. Para não publicar a app antes do tempo, enviá-lo para um **ramo temporário** (o GitHub Pages só publica o `main`) e apagar o ramo no fim.
3. No editor (Monaco), carregar o ficheiro com JavaScript na página: `fetch('https://raw.githubusercontent.com/telmoalveslopes/app-gym/<commit>/supabase/<ficheiro>.sql')` → `monaco.editor.getModels()[0].setValue(texto)`. Confirmar que o tamanho é igual ao ficheiro local.
4. Carregar em **Run**.
   - `schema.sql`: aparece o aviso «destructive operations» (são os `drop policy if exists` que voltam a criar as mesmas regras) → «Run query». Esperado: «Success. No rows returned».
   - `test-security.sql`: aparecem dois avisos (operações destrutivas e tabela sem RLS, ambos da tabela temporária do teste) → **«Run without RLS»**. Esperado: resumo com 60 ok e «nenhuma falha».
5. Escrever SQL à mão no editor também funciona, mas numa só linha (o Enter aceita a sugestão do editor). Se o painel disser «Unable to reach the server», basta recarregar.

## Se um aluno não conseguir confirmar a conta
1. Pedir-lhe que carregue em «Reenviar email de confirmação» e use só o email mais recente (ou o código de 6 dígitos, quando o SMTP estiver ligado).
2. Em último caso, no SQL Editor: `update auth.users set email_confirmed_at = now() where email = '<email>' and email_confirmed_at is null;`

## Notas técnicas
- Node: `C:\Program Files\nodejs` (abrir um terminal novo se `node` não for reconhecido).
- `npm run dev` → http://localhost:5173 (liga-se à base de dados REAL).
- `npm run test:cloud` → cópia da app com base de dados FALSA em http://localhost:5181 (outra porta: `npm run test:cloud -- 5182`, pasta `.test-5182/`). Não termina sozinho. Na base falsa: o código do email certo é sempre `123456`; `MOCK.setRole('email','coach'|'admin')` faz de SQL Editor; `MOCK.fail=true` simula estar sem rede.
- Testar os ecrãs com cliques e texto a sério, não só com chamadas de código. Ler também os erros da consola **depois** de recarregar (as mensagens antigas ficam na lista; usar um `console.log` de marca antes de recarregar).
- Antes de publicar: `npm run check` (sintaxe, scripts em falta ou repetidos no `index.html`); se mexer em dados: `npm run test:cloud` e os testes de sincronização; subir `VERSION` em `src/sw.js` (agora `appgym-v35`; obrigatório, o check falha sem isso); atualizar `docs/ESTADO.md` e este ficheiro.
- Ficheiros `src/js/*.js` não são módulos: a ordem no `index.html` importa e cada ficheiro só pode aparecer uma vez.
- O PowerShell 5.1 estraga acentos ao gravar ficheiros: usar as ferramentas de edição ou o Bash, não `Set-Content`.
- Comandos com `rm` no texto (ex.: `A.rmE(`) podem ser bloqueados pela proteção do Bash: procurar com a ferramenta Grep.

**05-12-2026 (`appgym-v49`)** · Cardio e líquidos desligados para todos (só com `?beta=1` no endereço, constante `BETA` em `05-helpers.js`); o resumo com recordes fica. **Falta: o Telmo aprovar o cardio e os líquidos** → então remover as condições `BETA` e publicar.

**05-12-2026 (`appgym-v50`)** · Versão de teste melhorada (cardio debaixo das rotinas, ligado à Atividade e aos hábitos, cardio no histórico; líquidos com «Bebida com calorias» por refeição). Tudo ainda só com `?beta=1`. **Falta: o Telmo aprovar** → tirar as condições `BETA`.

**05-12-2026 (`appgym-v51`)** · Cardio e líquidos aprovados pelo Telmo e ligados para todos. Bebidas contam pelo que hidratam (álcool desconta ~10 ml por grama). Falta o Telmo ver no iPhone.

**05-12-2026 (`appgym-v52`)** · Adicionar comida → Recentes: lista única dos últimos 15 alimentos (sem «copiar dos dias anteriores»), como no FatSecret.

**05-12-2026 (`appgym-v53`)** · Recentes em duas partes como no FatSecret: desta refeição + «Todas as outras refeições».

**05-12-2026 (`appgym-v54`)** · Adicionar comida: topo com ✓ fixo ao deslizar.

**05-12-2026 (`appgym-v55`)** · «✏️ Corrigir» alimento criado (nome e macros), muda em todo o lado.

**05-12-2026 (`appgym-v56`)** · Revisão geral: 7 correções (hábitos %, «Desde», recordes de cardio, distância em treinos de cardio, ml na pesquisa, «1 série», inglês). O Telmo decidiu que o Perfil (Evolução) conta só recordes de PESO (ver v57).

**05-12-2026 (`appgym-v57`)** · Perfil → Evolução: rótulo «Recordes de peso» (decisão do Telmo: contar só recordes de peso).

**05-12-2026 (`appgym-v58`)** · Cardio rápido = só registar (folha com distância/tempo/pace, sem cronómetro); campos de tempo com «:» automático; minimizar já não perde o que se está a escrever. Falta o Telmo experimentar no iPhone (teclado por cima da folha: a folha ajusta-se ao `visualViewport`).

**06-12-2026 (`appgym-v59`)** · Etiquetas/marcas nos alimentos criados; cardio da Atividade por sessões (distância ou tempo); hábitos «N× por semana» acompanham a Atividade (`akSync`). Falta o Telmo ver no iPhone.

**06-12-2026 (`appgym-v60`)** · Números já não são arredondados a 1 casa decimal (kg, km, peso do corpo).

**06-12-2026 (`appgym-v61`)** · Monster, Red Bull, Coca-Cola, etc. (e produtos em ml do Open Food Facts) contam nos Líquidos.

**06-12-2026 (`appgym-v62`)** · O tempo de descanso continua depois de fechar e abrir a app.

**06-12-2026 (`appgym-v63`)** · Segurança: CSP só com o projeto Supabase da app; regras de palavra-passe. **Por fazer (Telmo, no site do Supabase):** Authentication → Sign In / Providers → Email → Password requirements = «Lowercase, uppercase letters and digits» ou «letters and digits», mínimo 8. 2FA na app: não feito (decisão do Telmo).

**06-12-2026 (`appgym-v64`)** · Reps só com números inteiros (teclado sem vírgula).

**06-12-2026 (`appgym-v65`)** · Toque duplo já não faz ação dupla; erros em linguagem simples; teclado não tapa o campo; rascunhos do cardio rápido, reportar e criar alimento não se perdem ao fechar.

**06-12-2026 (`appgym-v66`)** · Ao terminar um treino de rotina com mudanças: escolher atualizar a rotina ou manter a antiga.

**06-12-2026 (`appgym-v67`)** · Arrastar com o teclado aberto fecha o teclado (barras deixavam de ficar no sítio). Falta o Telmo confirmar no iPhone.

**06-12-2026 (`appgym-v68`)** · Voltar ao treino vai para a próxima série por fazer. **Para o Claude do PC:** ajudar o Telmo a ligar o Supabase só de leitura e instalar o WebKit — passos em `docs/FERRAMENTAS.md`.

**06-12-2026 (`appgym-v69`)** · Meta de água ajustável (toque em «… / 2500 ml ✏️» no cartão Líquidos).

**06-12-2026** · `.mcp.json` com o Supabase **só de leitura** (entrada pelo browser, sem chave). **Para o Claude do PC:** ajudar o Telmo a aceitar o servidor e fazer `/mcp` → Authenticate; depois instalar o WebKit (`npm i -g playwright` + `npx playwright install webkit`). Passos em `docs/FERRAMENTAS.md`.

**06-12-2026 (Claude do PC, mais tarde)** · **Supabase ligado** (MCP só de leitura): o Claude já lê os reportes sozinho com `mcp__supabase__execute_sql`. Não consegue mudar o `status` (só leitura): o Telmo marca ✓ na app. Lidos a 06-12-2026: não há reportes novos além do #35 e #36 (já resolvidos na v36/v48, falta marcar ✓) e o #20 (`seen`).

**06-12-2026 (Claude do PC)** · WebKit **instalado** no PC; novo `npm run test:webkit` (app como iPhone 13 no motor do Safari): 5 separadores sem erros. **Supabase ainda por ligar**: falta o Telmo correr `claude` num terminal em `C:\App_ginásio`, aceitar o servidor `supabase` e `/mcp` → Authenticate (ver `docs/FERRAMENTAS.md`).

**06-12-2026 (`appgym-v70`)** · Alimentos com 0 kcal (bebidas zero) já se podem criar e ler pelo código de barras.
