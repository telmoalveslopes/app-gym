# Segurança e arquitetura: revisão de 30-11-2026

> Feita antes de abrir a app a testadores. Comparada com o que fazem apps do género (Hevy, MyFitnessPal, FatSecret, Strong):
> contas com dados só da própria pessoa, nada de chaves secretas no telemóvel, apagar com «anular», relatórios de erros dentro da app.

## 1. O que já estava bem
- **Regras no servidor (RLS)** em todas as tabelas: cada conta só lê e escreve os seus dados; o PT só LÊ os alunos ligados; o admin não se cria pela app. Teste no servidor real: `supabase/test-security.sql` (agora **69 verificações**).
- **Só a chave pública** no código (`src/config.js`); a `service_role` nunca vai para o código.
- **Escrita partilhada só por funções** que validam tudo (`share_food`, `confirm_food`, `report_food`, `send_feedback`) e com limites por conta.
- **Texto de outras pessoas escapado** (`esc()`) antes de ir para o ecrã: nomes de alimentos da comunidade, Open Food Facts, nomes de alunos.
- **Dados nunca se perdem**: aparelho + cópia diária + nuvem + cópia diária na nuvem; `fixData()` só acrescenta.

## 2. Corrigido nesta revisão
| Problema | Risco | Correção |
|---|---|---|
| O painel do PT mostrava números dos dados do aluno (duração, kg, gramas…) sem os validar. Um aluno mal-intencionado podia gravar texto com código no lugar de um número (pela API, fora da app). | Código a correr na app do PT, com a sessão do PT (podia ler os outros alunos dele). | `safeData()` em `22-coach.js`: na cópia que o PT vê, números passam a números, datas a datas, textos ficam curtos. Os dados do aluno na nuvem não mudam. |
| Sem política de conteúdo (CSP). | Se algum texto malicioso escapasse, podia enviar dados para qualquer site. | `Content-Security-Policy` no `index.html`: a app só fala com o próprio site, Supabase, Open Food Facts e USDA; sem `eval`, sem plugins, sem formulários para fora. `referrer` desligado. Testado: a app e o Supabase funcionam; outros sites ficam bloqueados. |
| Leitor de código de barras ia buscar uma biblioteca a um site externo (jsdelivr) sempre que abria. | Depender de um site de terceiros para correr código na app; não funcionava sem rede. | Biblioteca ZXing 0.21.3 incluída na app (`src/vendor/zxing.min.js`). |
| Dois ficheiros com uma ação com o mesmo nome (`A.wdel`): o «Apagar treino» chamava «apagar água». | Erro funcional (não de segurança), difícil de ver. | Renomeado; o `npm run check` passou a falhar se houver funções ou ações repetidas (`scripts/dupnames.mjs`). |
| Nada garantia automaticamente que uma atualização não apaga dados. | Perda de dados de quem já usa a app. | `tests/data-safety.mjs` (corre no `npm run check`): dados no formato antigo continuam todos iguais depois de `fixData()`, e a junção de dois aparelhos não perde nada. |

## 3. Recomendações que ficam para o Telmo decidir (não feitas)
1. **SMTP próprio** (ver `supabase/emails/LEIA-ME.md`): sem ele, poucos emails por hora; com vários testadores, as confirmações falham.
2. ✅ (30-11-2026) Supabase → Authentication → Email: **palavra-passe mínima de 8 caracteres** (a app também avisa). A proteção contra palavras-passe vazadas só existe no plano Pro. ✅ (16-12-2026) **2 fatores (MFA)** ligados nas contas do Supabase e do GitHub (são as chaves de tudo; tem de ser ele, com a app de autenticação).
3. ✅ (30-11-2026) **Apagar conta dentro da app** (Definições → Conta → «Apagar conta»): função `delete_my_account` (só a própria conta; a conta admin não se apaga por aqui), tudo em cascata; testes 70–77 no `test-security.sql`.
4. Plano grátis do Supabase **não tem cópias com recuo no tempo** (PITR). As cópias diárias da app (`app_backups`) cobrem os dados das pessoas; exportar de vez em quando a base toda (Database → Backups) é boa ideia.
5. Junção entre aparelhos: quando dois aparelhos mudam ao mesmo tempo, a regra é «nunca perder», por isso algo apagado num aparelho pode voltar se o outro ainda o tinha. É de propósito (melhor voltar do que perder); se incomodar, a solução é guardar «apagados» (marcas) e só os aplicar depois de os dois aparelhos sincronizarem.

## 4. Arquitetura (notas)
- Scripts clássicos (não módulos), carregados por ordem no `index.html`, partilham o mesmo espaço de nomes. Funciona e é simples de publicar, mas um nome repetido substitui outro em silêncio → agora o `npm run check` apanha isso.
- Cada área tem o seu ficheiro (`26-food-search.js`, `27-swipe.js`, `28-cardio.js`, `29-feedback.js`…). Funcionalidades novas devem ir para ficheiros novos ou para o ficheiro da sua área, e nunca redefinir funções de outro ficheiro.
- Dados: tudo em `S` (um objeto JSON), gravado no aparelho e na nuvem. Campos novos só se acrescentam (`cx` nos exercícios de cardio, `hid` nos alimentos escondidos). `SV` continua 2.
- Quando a app crescer muito: passar para módulos ES com um empacotador (Vite), testes de ecrã automáticos (Playwright) e a app nativa (ver `docs/IPHONE-NATIVO.md`, adiada).

## 5. Revisão de 06-12-2026 (vídeo «5 coisas que o Claude se esqueceu de fazer»)
| Ponto do vídeo | Na App Gym | Feito |
|---|---|---|
| 1. Sessão no local storage | É o normal numa app sem servidor próprio (o Supabase guarda a sessão no aparelho). O risco é código malicioso na página levar a sessão para fora. | A CSP já existia; o `connect-src` aceitava **qualquer** projeto `*.supabase.co` (alguém podia enviar dados para um projeto seu). Agora só o projeto da app (`zcqfceygctyqsjexangc.supabase.co`). O `npm run check` falha se a CSP não bater certo com o `src/config.js`. Testado: outro projeto Supabase fica bloqueado. |
| 2. Admin verificado no cliente | Não: papéis decididos no servidor (`profiles` só se lê; `is_admin`/`is_coach` nas regras RLS e funções). | Nada a fazer. |
| 3. Sem 2FA | Não existe na app. | Não feito (o Telmo escolheu não fazer por agora). |
| 4. Login sem limite de tentativas | O Supabase Auth limita; a app mostra «demasiadas tentativas». | Nada a fazer. |
| 5. Sem regras de password | Só 8 caracteres. | `44-password.js`: 8+ caracteres, letras E números, recusa as mais usadas (12345678, benfica123…) e as com poucos caracteres diferentes, e as que têm o nome do email. Dica ao escrever. Vale ao criar conta e ao mudar a palavra-passe. **Falta o Telmo ligar a regra também no Supabase** (Authentication → Sign In / Providers → Email → «Password requirements: letters and digits», mínimo 8), senão dá para passar por cima da app pela API. |

## 6. Revisão de 16-12-2026 (vídeo «Is your vibe-coded app hackable?», 20 pontos)
| # | Ponto | Na App Gym |
|---|---|---|
| 1 | Chaves secretas no código | ✓ Só a chave pública do Supabase e a chave de pesquisa da USDA (pública, só gasta quota) em `src/config.js`. Nenhuma `service_role`/`sk_live` no código nem no histórico do git (repositório público). |
| 2 | Base de dados aberta | ✓ RLS em todas as tabelas (`app_data`, `app_backups`, `profiles`, `coach_*`, `foods_shared`, `app_feedback`, `push_*`); `anon` sem acesso. |
| 3 | Qualquer password serve | ✓ Supabase Auth + regras em `44-password.js`. Falta o Telmo ligar «letters and digits» no Supabase (secção 5). |
| 4 | Tentativas de login sem limite | ✓ Limites do Supabase Auth. |
| 5 | Ver dados de outros (IDOR) | ✓ `auth.uid() = user_id` em todas as regras; PT só lê alunos ligados; `test-security.sql` (77 verificações). |
| 6 | Só `/admin` | ✓ Não há página admin: papéis no servidor (`is_admin` dentro das funções). |
| 7 | Confiar no que se escreve (XSS) | ✓ `esc()` + `safeData()` + CSP. Testado hoje no Chromium: nomes maliciosos em rotina importada, exercício, hábito, alimento, porção, nota e treino passado em 11 ecrãs → 0 execuções. |
| 8 | Upload de ficheiros | ✓ Não há uploads para o servidor (fotos/ficheiros ficam no aparelho). |
| 9 | Sem 2 passos | ⏸ Na app não existe (decisão do Telmo, 06-12). ✅ MFA ligado nas contas Supabase e GitHub do Telmo (confirmado 16-12-2026). |
| 10 | Conta de teste no ar | ✓ O `test-security.sql` cria contas falsas e desfaz tudo no fim. |
| 11 | Erros que ajudam hackers | ✓ `cErr`/`errNice` traduzem os erros; nada técnico no ecrã. |
| 12 | Código copiado | ✓ Bibliotecas incluídas na app com versão fixa (`vendor/supabase.js`, `vendor/zxing.min.js`), sem CDNs. |
| 13 | Páginas antigas online | ✓ O Pages publica só `src/` (index, js, css, ícones). |
| 14 | Pagamentos | — A app não tem pagamentos. |
| 15 | Chatbot de IA | — A app não tem chatbot. |
| 16 | Passwords em texto | ✓ Guardadas pelo Supabase Auth (bcrypt); a app nunca as grava. |
| 17 | Registar-se como admin | ✓ `profiles` só se lê; `ensure_profile` cria sempre `user`; só o admin promove (teste 01–03). |
| 18 | Nunca atualizar | ⚠ `npm audit`: o site (supabase-js) está limpo. Ferramentas da APK (`@capacitor/cli` 6: tar, glob, minimatch) têm avisos; só correm no PC ao fazer a APK. Corrigido o `cross-spawn` (7.1.2). O resto pede Capacitor 7+ (mudança grande, fica para quando se mexer na APK). |
| 19 | Sem cópias | ✓ Aparelho + cópia diária local + nuvem + cópia diária na nuvem + exportar `.json`. Plano grátis sem PITR (secção 3). |
| 20 | Sem saber o que se passa | ✓ Erros guardados (`appgym_errs`) e reportes dos testadores (`app_feedback`) com o botão para o Claude. |

## 7. Revisão de 20-12-2026 (checklist do Cérebro: 7/12 pontos aplicáveis OK)
- **Feito:** `supabase/functions/reminders/index.ts` aceita agora um segredo opcional `CRON_SECRET`: com ele definido, a varredura completa só corre com o cabeçalho `x-cron-secret` certo (401 sem ele). `pk`, `test`, `live` e `live_off` (usados pela app) continuam abertos. Sem `CRON_SECRET` nada muda. Instruções em `supabase/reminders.sql`.
- **Não feito de propósito:** `esc()` não escapa `'` (escapar para `&#39;` não protegia strings JS dentro de `onclick`, porque o HTML desfaz-o antes do JS correr; hoje só leva dígitos/UUIDs); `unsafe-inline` na CSP (a app usa `onclick` inline); `npm audit` (6 avisos, 0 em produção, todos do `@capacitor/cli`; `audit fix --force` passa o Capacitor 6→9 e pode partir o APK).
- **Fica para o Telmo:** trocar a chave USDA de `src/config.js` (está no histórico do git); criar o `CRON_SECRET`, pô-lo no cabeçalho do cron e republicar a função; no Supabase → Authentication, validade curta do link de reposição.
- **Ativado em 20-12-2026:** CRON_SECRET criado no Supabase, cron reagendado com o cabeçalho e função republicada. Verificado: pedido sem segredo → 401, ?pk=1 (app) → 200, e os registos mostram o cron de minuto a minuto a dar 200.
- **Authentication (Supabase) feito em 20-12-2026:** «Password requirements» = letras e números (mínimo 8 já estava) e validade do link/OTP do email 3600 → 1800 s (30 min). Verificado a recarregar o painel. Não ativados de propósito: «Secure password change» e «Require current password» (a app não pede a palavra-passe atual, partiria a mudança de palavra-passe) e «leaked passwords» (só no plano Pro).
