# Ferramentas extra para o Claude (06-12-2026)

O Telmo mandou um vídeo com ferramentas para o Claude Code (Supabase, Vercel, Superpowers, simulador de iOS) e pediu
«faz o que achares melhor». Decisão:

| Ferramenta | Para a App Gym | Decisão |
|---|---|---|
| **Supabase (MCP)** | O Claude lia os reportes dos testadores e via a base de dados sozinho, sem o Telmo copiar e colar. | **Sim, só leitura, só no PC.** Passos abaixo. |
| **Vercel** | Publicar sites. A app já publica sozinha no GitHub Pages, de graça. | Não. |
| **Superpowers** | Instruções para o Claude planear antes de fazer. Não muda a app. | ~~Não é preciso.~~ **Instalado a 06-12-2026** (2.º vídeo do Telmo, «vibe coder 10x»): plugin `superpowers@claude-plugins-official` no projeto (`.claude/settings.json`, vai para o git). Como se usa: `CLAUDE.md` → «Forma de trabalhar». |
| **Argent** (2.º vídeo) | O Claude controla o simulador do iPhone. | Só em Mac com Xcode: não dá. Fica o WebKit (abaixo). |
| **Superwall / PostHog** (2.º vídeo) | Pagamentos/subscrições e analytics. | Não: a app não tem pagamentos nem analytics. |
| **Simulador de iOS** | Precisa de um Mac com Xcode; o Telmo usa Windows. | Não dá. Em vez disso: **WebKit do Playwright** (o motor do Safari), passos abaixo. |

## 1. Supabase só de leitura (no PC, Claude Code) — já preparado no repositório (06-12-2026)
Assim o Claude pode ler os reportes (`feedback`) e ver tabelas, mas **não consegue mudar nem apagar nada**.
O SQL que mude dados continua a ser corrido à mão pelo Telmo, como até aqui.

O ficheiro `.mcp.json` (na raiz do repositório) já tem o servidor do Supabase **só de leitura** e **só para o projeto da app**:
`https://mcp.supabase.com/mcp?project_ref=zcqfceygctyqsjexangc&read_only=true`. Não tem nenhuma chave: a entrada faz-se no browser.

**Ligado a 06-12-2026 (feito pelo Telmo; testado: o Claude leu os reportes sozinho).** Como correu, para repetir noutro PC:
- O `claude` instalou-se em `%USERPROFILE%\.localin\claude.exe`, mas o instalador não juntou essa pasta ao PATH
  («claude is not recognized»). Correr pelo caminho completo: `cd C:\App_ginásio; & "$env:USERPROFILE\.localin\claude.exe"`
  (ou juntar `%USERPROFILE%\.localin` ao PATH do utilizador e abrir um terminal novo).
- Na pergunta «New MCP server found», escolher **«Use this MCP server»**, nunca «Use this and all future MCP servers»
  (o repositório é público: aceitaria sem perguntar servidores que alguém juntasse).
- Só leitura: o Claude lê, mas não consegue mudar o `status` dos reportes; o Telmo marca ✓ na app.

**Histórico (06-12-2026, antes de ligar):** `git pull` feito, mas o servidor ainda **não estava ligado** (o Claude não vê
nenhuma ferramenta do Supabase). Falta o passo 2 e 3, que só o Telmo pode fazer (aprovar e entrar na conta).
Na app Claude (desktop) é mais simples fazê-lo uma vez num terminal: na pasta `C:\App_ginásio` correr `claude`,
aceitar o servidor `supabase`, `/mcp` → `supabase` → Authenticate, e depois abrir uma conversa nova.

O que o Telmo faz no PC (uma vez):
1. Na pasta `C:\App_ginásio`: `git pull` (para receber o `.mcp.json`) e abrir o Claude Code.
2. O Claude Code pergunta se quer usar o servidor `supabase` deste projeto → **aceitar**.
3. Escrever `/mcp` → `supabase` → **Authenticate**. Abre o browser: entrar na conta do Supabase e **autorizar**.
4. Experimentar: «lê os reportes novos dos testadores».

Nunca tirar o `read_only=true` nem o `project_ref` do `.mcp.json`. Se um dia for preciso escrever na base de dados,
continua a ser SQL corrido à mão pelo Telmo no site do Supabase.

Nas sessões na nuvem (iPhone) o servidor aparece mas não tem a entrada feita: aí continua o botão «📋 Copiar os novos para o Claude».

Alternativa (se a entrada pelo browser falhar): gerar um token em supabase.com → Account → Access Tokens e correr no PC
`claude mcp add supabase -s local -e SUPABASE_ACCESS_TOKEN=O_TEU_TOKEN -- npx -y @supabase/mcp-server-supabase@latest --read-only --project-ref=zcqfceygctyqsjexangc`
(o token nunca vai para o repositório nem para o chat).

## 2. Testar com o motor do Safari (WebKit), no PC — instalado a 06-12-2026
**Já está instalado no PC** (Playwright global + WebKit 27.2 em `%LOCALAPPDATA%\ms-playwright`). Para testar:
1. Num terminal: `npm run test:cloud -- 5182` (cópia da app com base de dados falsa).
2. Noutro: `npm run test:webkit` (`scripts/test-webkit.cjs`): abre como iPhone 13, fecha o guia «Como começar»,
   carrega em cada separador, guarda capturas em `.test-webkit/` e falha se houver erros na consola.
   Para testes próprios, copiar esse ficheiro: ele já sabe encontrar o Playwright instalado com `-g`.

Como foi instalado (só repetir se mudar de PC; se `npm i -g` der ENOENT, criar antes a pasta `%APPDATA%\npm`):
O Chromium não se porta como o Safari do iPhone (teclado, barras fixas, datas). O Playwright tem o WebKit, que é o motor do Safari:
```
npm i -g playwright
npx playwright install webkit
```
(instalar à parte, com `-g`, e **não** como dependência do projeto: nas sessões na nuvem o Playwright já vem instalado com
o Chromium, e outra versão no `node_modules` deixava de o encontrar.) Depois, nos testes, usar `const {webkit, devices} = require('playwright')` e `webkit.launch()` com `devices['iPhone 13']`.
Não é um iPhone a sério (o teclado virtual não aparece), mas apanha mais problemas do Safari do que o Chromium.
Nas sessões na nuvem o Playwright só tem o Chromium; não correr `playwright install` lá.
