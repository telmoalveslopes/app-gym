# Notas para o Claude (o que se aprendeu a trabalhar nesta app)

> Copiadas da memória do Claude no PC do Telmo a 02-12-2026, para que uma sessão na nuvem (Claude Code na app Claude do iPhone, com o PC desligado) saiba o mesmo.
> Quando se aprender algo novo que não esteja no código nem no `docs/ESTADO.md`, acrescentar aqui (com data dd-mm-aaaa).

## Quem usa e como
- O Telmo usa **iPhone** (não Android). A App Gym chega lá como web app (Safari → Adicionar ao ecrã principal) a partir de https://telmoalveslopes.github.io/app-gym/. Um push para `main` publica sozinho.
- Não há Mac/Xcode: não sugerir APK nem adb para o telemóvel dele. App nativa **adiada** (28-11-2026): não começar sem ele pedir; plano em `docs/IPHONE-NATIVO.md`.
- **Usa a app em inglês** (visto nos reportes de 03-12-2026, `info.lang='en'`): testar também em inglês o que se mudar (nomes de exercícios passam por `xn()`, textos por `x()`).
- Escreve em português de Portugal, prático e concreto. Separar o que está confirmado do que está pendente; nunca dar algo por resolvido sem verificar.

## Os dados nunca se perdem
- Ele usa a app todos os dias; perder histórico de treino ou nutrição seria grave. Regras no `CLAUDE.md` («Dados dos utilizadores»): `fix()` só acrescenta campos; `npm run test:cloud` antes de publicar mudanças a dados; `docs/ESTADO.md` com histórico datado.
- Se o formato dos dados mudar, acrescentar uma amostra do formato novo em `tests/data-safety.mjs` (corre no `npm run check`).

## Testar a sério
- 28-11-2026: um erro no login chegou ao iPhone porque o teste punha os valores nos campos por código; e um script incluído duas vezes no `index.html` só se viu na consola do site publicado.
- Por isso: testar os ecrãs com cliques e texto a sério, e ler os erros da consola **depois** de recarregar (pôr um `console.log` de marca antes).
- `npm run test:cloud` serve uma **cópia** da app com base de dados falsa (porta 5181; `npm run test:cloud -- 5182` para outra) e não termina sozinho. **A cópia é feita quando arranca: depois de mudar o código, reiniciar o servidor**, senão testa-se o código antigo.

## Armadilhas já encontradas
- Os registos de comida guardam só o NOME do alimento + gramas. Mudar o nome de um alimento obriga a trocá-lo em `S.nlog`, `S.cmeals`, `S.fav` e `S.barcodes` (ver `cfRename` em `41-food-edit.js`), senão os dias antigos perdem as calorias.
- A classe CSS `.stk` já existe (barra empilhada): não a reutilizar para outra coisa.
- (05-12-2026) iPhone, app do ecrã principal: barras `position:fixed` podem ficar a meio do ecrã depois do teclado ou ao voltar à app. Tratado em `39-viewport.js`; uma barra fixa nova deve entrar na lista de lá (`nav,#wb,#rt`) e na regra `body.kb` do CSS.
- **(04-12-2026) Números para mostrar**: usar `numL(v)` (ou `fu`/`fvol`) e nunca o número cru, senão aparece «3.3» em português. Dentro de campos usar `numI(v)` (sem espaços de milhares, que a leitura não aceita).
- (04-12-2026) Revisão visual automática: script Playwright que semeia dados (treinos com `A.start`+`A.fin`, `S.nlog`, `S.wlog`, hábitos) e tira capturas por ecrã em claro/escuro. As capturas `fullPage` deixam a barra de baixo a meio da imagem: tirar várias do tamanho do ecrã a descer.
- **(04-12-2026) Vírgula nos números**: não usar `type="number"` em campos com decimais. No iPhone com teclado português aparece a «,», mas o Safari dá o campo como vazio («22,5» não é válido) e o valor perde-se. Usar `type="text" inputmode="decimal"` e ler com `.replace(',','.')` (ou `uOut`). Corrigido na `appgym-v36`, confirmado pelo Telmo no iPhone.
- **Barras invertidas perdidas em expressões regulares**: a 02-12-2026 o painel do PT não mostrava nada dos alunos porque a data era validada com `/^d{4}-dd-dd$/` em vez de `/^\d{4}-\d\d-\d\d$/`. Dentro de template strings (`` `...` ``) o `\d` também se perde. Confirmar sempre o ficheiro depois de escrever uma regex.
- Funções ou ações `A.xxx` com o mesmo nome em dois ficheiros: a segunda apaga a primeira sem aviso (o `npm run check` apanha).
- Os ficheiros `src/js/*.js` não são módulos: a ordem no `index.html` importa e cada um só aparece uma vez.
- Arrastar para mudar a ordem: tirar o foco da caixa que está a ser escrita antes de reordenar (senão o valor vai para o item errado).
- No PC: o PowerShell 5.1 estraga acentos ao gravar (usar as ferramentas de edição); heredocs no Bash com aspas e acentos graves falham às vezes (escrever o script num ficheiro).

- **Espaço do localStorage no Safari (03-12-2026)**: ~5 MB para tudo (≈2,5 milhões de caracteres). Um ano de dados ≈0,6 milhões. Não acrescentar cópias locais sem contar com isto (ver `LBK.trim`/`drop` em `04-state-storage.js`).
- **Service worker desde a `appgym-v28`**: a app abre da cache da versão. Esquecer de subir `VERSION` = o iPhone não recebe a mudança (o `npm run check` apanha). Script novo em `src/js/` → acrescentar também à lista `JS` do `sw.js`. Em localhost o SW é «rede primeiro»; para testar o modo publicado, mudar `DEV=false` na cópia `.test-5182/sw.js` (não no `src/`) e no fim tirar o registo do SW e as caches no browser. O painel do browser da app Claude não aceita SW em `127.0.0.2`.
- **Login no Supabase pelo browser da app Claude**: a sessão expira; entrar pelo GitHub pede a palavra-passe, que o Claude não pode escrever. Pedir ao Telmo para entrar no painel (ou colar os reportes).

- (03-12-2026) Conversas antigas da App Gym arquivadas a pedido do Telmo (era confuso ter muitas abertas). Tudo o que interessava delas está nos `docs/`; não é preciso reabri-las.
- (03-12-2026) No SQL Editor do Supabase o Ctrl+Enter às vezes não corre a consulta (fica o resultado antigo): carregar no botão **Run** e confirmar pelas linhas devolvidas (`returning id, status`).
- (03-12-2026) Ao escrever JS com `\n` dentro de um script Python num heredoc, o `\n` pode virar uma quebra de linha a sério e partir as strings do JS: usar `chr(92)+'n'` e correr `npm run check`.

- (03-12-2026) **Supabase: o `service_role` não tem permissões por defeito nas tabelas deste projeto.** Uma Edge Function que use a chave de servidor precisa de `grant select/insert/... to service_role` (ver `supabase/reminders.sql`). O sintoma era `data` a vir `null` sem erro à vista.
- (03-12-2026) **Edge Functions pelo painel**: Edge Functions → Deploy a new function → Via editor (pôr o código no Monaco por JS) → Deploy. Depois, em Settings, desligar «Verify JWT» quando o `pg_cron` a chama sem login (as chaves novas `sb_publishable` não são JWT). Para ver os erros: Logs → clicar na linha sem método.
- (03-12-2026) No browser do PC não dá para testar notificações (permissão bloqueada) nem escrever num `<input type=time>` com o teclado: usar o `form_input`. Não redesenhar o ecrã no `onchange` de uma hora ou de um texto.
- (03-12-2026) Variáveis globais (`let`) com o mesmo nome em dois ficheiros param a app inteira (SyntaxError). O `npm run check` apanha isso desde a `appgym-v35`. Usar prefixos próprios em ficheiros novos (ex.: `HVW`, `RMS`).

## Decisões do Telmo a manter
- Funções novas grandes (ideias, não bugs): ele pode querer vê-las antes de irem para todos. Usar a constante `BETA` (`?beta=1` no endereço) e mostrar-lhe imagens na conversa; só tirar o `BETA` quando ele aprovar (05-12-2026).
- (04-12-2026) Apagar séries só no treino em curso. No histórico não: «é o treino concluído».
- Pesquisa de alimentos numa **só lista** («não quero ser eu a escolher» a fonte).
- Alimentos da comunidade com confiança automática (✓/⏳, 2 reportes escondem); não voltar à aprovação pelo admin.
- «Os meus» alimentos só se escondem (`hid`), para os registos antigos continuarem a contar.
- Remetente dos emails «App GymTL»: confirmado pelo Telmo a 03-12-2026 (fica assim).
- Memória do Molhe (02-12-2026): fica só no PC; o Telmo disse «agora não» a pô-la no GitHub. Só a App Gym está toda no GitHub.
- Trabalho pelo iPhone (03-12-2026): reportes chegam à nuvem pelo botão «📋 Copiar os novos para o Claude»; o Telmo marca ✓ na app. Guia em `docs/TELEMOVEL.md`.
- O teclado `inputmode="numeric"` do iPhone só tem algarismos (sem «:» nem «,»): campos de tempo usam `oninput="tmask(this)"` (42-quick-cardio.js). O Telmo quer o «Cardio rápido» só para registar, nunca com cronómetro.
- O Telmo não quer números arredondados a 1 casa decimal (22,25 kg tem de aparecer 22,25). Não voltar a pôr `Math.round(v*10)/10` em valores que ele escreve.
- Mensagens de erro para o Telmo/utilizadores: nunca o texto técnico (`e.message`). Usar `errNice(e)` (45-polish.js). Botões de somar/subir que se tocam depressa têm de ficar fora da proteção de toque duplo (lista em 45-polish.js) ou ter `data-rep`.
- Testes no WebKit (PC): na primeira abertura aparece o guia «Como começar» por cima de tudo e os cliques nos separadores falham até o fechar (`button[onclick="closeFB()"]`). O Playwright global não é encontrado por `require` sem ajuda: o `scripts/test-webkit.cjs` usa `npm root -g`.
- Ferramentas extra (Supabase MCP só leitura, WebKit): ver `docs/FERRAMENTAS.md`. Nunca pôr o token do Supabase no repositório; nunca tirar o `--read-only`.
- Conversas antigas da App Gym (26-11 a 06-12-2026) apagadas a pedido do Telmo a 06-12-2026, depois de confirmar que tudo o que tinham está nos `docs/`. O que se decidiu fica aqui, no `CONTINUAR.md` e no `ESTADO.md`, nunca só numa conversa.

- **«Os meus» vs «Refeições» (06-12-2026):** para o Telmo, «Refeições» = receitas/combinações com vários itens (`S.cmeals`); «Os meus» = só os alimentos que ele criou porque não estavam na base de dados. O que vem do código de barras/online/USDA/PT também vai para `S.cfoods` (com `src`), mas não é «dele»: usar `cfMine(f)`.
- **Live Activity (06-12-2026):** impossível em app web no iPhone (só nativas, ActivityKit). Alternativa feita: notificações pelo servidor (`47-live.js` + ramo `live` da função `reminders`). «Sem atraso» = a função espera com `EdgeRuntime.waitUntil` (limite de 150 s no plano grátis). No hidden do iPhone não fazer `await` antes do `fetch` (keepalive): a página pode parar logo.
- Som do fim do descanso com a app fechada (06-12-2026): numa app web o iPhone suspende a página, por isso só a notificação (servidor) avisa. O truque do áudio em segundo plano (silêncio + som) foi proposto e o Telmo disse **não** (pararia a música e pode não funcionar). Não voltar a propor; fica para a app nativa.
- **Notificação do descanso (07-12-2026):** o Telmo quer o texto como na v77 (sem «A seguir:»). Tudo o que dependa da conta (`CU`) ao abrir a app tem de tolerar que ela entre tarde (onAuthStateChange é assíncrono).

- (08-12-2026) Testes no browser: o `test-cloud` copia o `src` quando arranca, por isso depois de cada mudança é preciso parar e voltar a abrir o servidor. Um clique logo a seguir a largar um arrastar (`dragList`) é ignorado; esperar um instante (o Telmo no iPhone não sente isto).
- (08-12-2026) Open Food Facts: a pesquisa dá 503 se se fizerem pedidos seguidos; esperar 15–30 s entre pedidos. Os gelados estão em `docs/gelados/` (dados + `build.mjs`).
- **Publicação falhada sem ninguém ver (08-12-2026):** a v89 (calendário de calorias / «Contar a partir de hoje») foi para o `main` mas o deploy do Pages falhou (erro do GitHub em `deploy-pages`) e o Telmo não encontrava o botão. Depois de CADA push confirmar o resultado: `gh api "repos/telmoalveslopes/app-gym/actions/runs?head_sha=<sha>"`; se falhar, `gh api -X POST repos/telmoalveslopes/app-gym/actions/workflows/pages.yml/dispatches -f ref=main`.
- **Apagar dados a pedido (08-12-2026):** nunca apagar a chave de um dia em `S.nlog` (ou outros objetos por dia): `mergeS` faz `{...nuvem,...mais recente}` e o dia volta da nuvem. Esvaziar as listas (`[]`) e deixar a chave. Perfil do Telmo (09-12-2026): Nutrição · Treino · Hábitos · Corpo — cada separador com o seu calendário; sem Resumo nem calendário misturado.
- **Sticky em ecrãs por cima (09-12-2026):** num `position:fixed` com `padding-top:env(safe-area-inset-top)` e `overflow:auto`, um filho `sticky;top:0` prende ABAIXO do padding (desce a altura do entalhe no iPhone). Para colar ao topo: `top:calc(-1 * env(safe-area-inset-top,0px))`. Para testar no Chromium, trocar `env(safe-area-inset-top,0px)` por `47px` na folha de estilos (page.route).
- **iPhone e scrollTo (09-12-2026):** um `window.scrollTo` (mesmo para a posição onde já está) a meio de um deslize ou do ressalto pára o deslize no iOS → parece que «prende». Nunca chamar com o dedo no ecrã ou a página a mexer.
- **Testes de toque no Playwright (10-12-2026):** o «iPhone 13» do Playwright tem a área visível com 664 px de altura (não 844). Um toque em y≥664 cai fora do ecrã e o teste mente. Começar os arrastos em y≈560.

- **(10-12-2026) Plugins do vídeo «4 plugins para Claude Code» (pedido do Telmo: ver e usar)** — avaliados, nenhum instalado aqui:
  - *Ponytail* (DietrichGebert/ponytail, «código mínimo»): o anúncio diz −54% de código; o teste independente da JetBrains mediu −15% código / −10% custo, e o próprio autor diz que o efeito é quase zero quando o código já é mínimo (é o caso desta app). Corre hooks Node de terceiros em cada sessão. Fica de fora; a regra dele já se segue: a solução mais pequena que funcione.
  - *Omni* (encaminhar para modelos grátis quando acaba o limite): manda o código e os dados para fornecedores desconhecidos. **Não usar** (dados dos utilizadores).
  - *Graphify* (grafo do código): para 59 ficheiros o grep chega; acrescenta Python e um hook antes de cada pesquisa. Não vale a pena.
  - *Agent Skills* (addyosmani/agent-skills, 24 skills): repete o Superpowers que já está instalado (brainstorming ≈ interview-me/idea-refine, planos, TDD, revisão); ter os dois confunde. A ideia útil («uma pergunta de cada vez até ~95% de certeza») já está no brainstorming.
  - Se o Telmo quiser mesmo algum, instala-se em `.claude/settings.json` (`enabledPlugins`) como o Superpowers.
- **(10-12-2026) Projeto novo de marketing**: repositório privado `telmoalveslopes/marketing-redes` (TikTok + Instagram, a partir do vídeo «0 employees, 36 AI agents»). O Claude guia e escreve; o Telmo decide a marca e o orçamento, aprova e publica. Começa com `/entrevista`. Não mexe no código da app.
- **(10-12-2026) Pages**: o workflow tem dois jobs (build → deploy) desde hoje; num só job o `deploy-pages` às vezes não encontrava o artefacto. Se voltar a falhar, ver o log antes de mexer.
