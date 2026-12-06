# Ferramentas extra para o Claude (06-12-2026)

O Telmo mandou um vídeo com ferramentas para o Claude Code (Supabase, Vercel, Superpowers, simulador de iOS) e pediu
«faz o que achares melhor». Decisão:

| Ferramenta | Para a App Gym | Decisão |
|---|---|---|
| **Supabase (MCP)** | O Claude lia os reportes dos testadores e via a base de dados sozinho, sem o Telmo copiar e colar. | **Sim, só leitura, só no PC.** Passos abaixo. |
| **Vercel** | Publicar sites. A app já publica sozinha no GitHub Pages, de graça. | Não. |
| **Superpowers** | Instruções para o Claude planear antes de fazer. Não muda a app. | Não é preciso. |
| **Simulador de iOS** | Precisa de um Mac com Xcode; o Telmo usa Windows. | Não dá. Em vez disso: **WebKit do Playwright** (o motor do Safari), passos abaixo. |

## 1. Supabase só de leitura (no PC, Claude Code)
Assim o Claude pode ler os reportes (`feedback`) e ver tabelas, mas **não consegue mudar nem apagar nada**.
O SQL que mude dados continua a ser corrido à mão pelo Telmo, como até aqui.

1. Em supabase.com → foto da conta (canto) → **Account → Access Tokens → Generate new token**. Nome: `claude-pc`. Copiar o token.
   Este token é pessoal: **nunca** vai para o repositório nem para o chat.
2. Num terminal na pasta `C:\App_ginásio` (pôr o token no lugar de `O_TEU_TOKEN`):
   ```
   claude mcp add supabase -s local -e SUPABASE_ACCESS_TOKEN=O_TEU_TOKEN -- npx -y @supabase/mcp-server-supabase@latest --read-only --project-ref=zcqfceygctyqsjexangc
   ```
   (`-s local` = só neste PC e nesta pasta; não vai para o git.)
3. Abrir o Claude Code de novo e escrever `/mcp`: deve aparecer `supabase` ligado.
4. Experimentar: «lê os reportes novos dos testadores».

Se o comando tiver mudado entretanto, o Claude do PC deve confirmar na documentação do Supabase («Supabase MCP server»)
e manter sempre `--read-only` e o `--project-ref` do projeto da app.

Nas sessões na nuvem (iPhone) isto não existe: aí continua o botão «📋 Copiar os novos para o Claude».

## 2. Testar com o motor do Safari (WebKit), no PC
O Chromium não se porta como o Safari do iPhone (teclado, barras fixas, datas). O Playwright tem o WebKit, que é o motor do Safari:
```
npx playwright install webkit
```
Depois, nos testes, usar `const {webkit, devices} = require('playwright')` e `webkit.launch()` com `devices['iPhone 13']`.
Não é um iPhone a sério (o teclado virtual não aparece), mas apanha mais problemas do Safari do que o Chromium.
Nas sessões na nuvem o Playwright só tem o Chromium; não correr `playwright install` lá.
