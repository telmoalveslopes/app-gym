# Continuar noutra conversa

> Ler isto primeiro. Ponto de situação em **28-11-2026 (fim do dia)**. Tudo o que está em "Feito" está **terminado, publicado e a funcionar**.

## Como começar
1. Abrir uma conversa nova com a pasta `C:\App_ginásio`.
2. Dizer, por exemplo: *"Lê o docs/CONTINUAR.md e o docs/ESTADO.md e continuamos."*
3. O `CLAUDE.md` desta pasta tem as regras (publicação automática, os dados nunca se perdem, manter a documentação em dia), e o Claude lê-o sozinho.

## Onde está tudo
| O quê | Onde |
|---|---|
| App no iPhone | https://telmoalveslopes.github.io/app-gym/ (Safari → Partilhar → Adicionar ao ecrã principal) |
| Código (GitHub, público) | https://github.com/telmoalveslopes/app-gym (ramo `main` publica sozinho, cerca de 1 minuto) |
| Pasta local | `C:\App_ginásio` |
| Estado completo e histórico | `docs/ESTADO.md` |
| Regras para o Claude | `CLAUDE.md` |
| Base de dados (estrutura) | `supabase/schema.sql` |
| Base de dados (Supabase) | projeto `app-gym`, ref. `zcqfceygctyqsjexangc`, Frankfurt, plano grátis: https://supabase.com/dashboard/project/zcqfceygctyqsjexangc (o Telmo entra com o GitHub) |
| Ligação à base de dados | `src/config.js` (URL e chave pública; NUNCA a `service_role`) |
| Teste de segurança no servidor | `supabase/test-security.sql` (colar no SQL Editor e correr; as 43 linhas devem dizer "ok"; não grava nada) |
| Emails automáticos (modelos + guia SMTP) | `supabase/emails/LEIA-ME.md` |
| Plano app nativa iPhone | `docs/IPHONE-NATIVO.md` |
| APK Android de teste | `AppGym-debug.apk` (gera-se com `npm run apk`; não vai para o GitHub) |

## Feito (terminado e publicado)
- **App completa:**
  - Hoje.
  - Hábitos (com o dia de hoje assinalado).
  - Treino: rotinas, supersets, notas, histórico por exercício, PRs e 564 exercícios. O kg vem antes das reps e a série só é válida com peso (0 conta) e reps; quando fica feita, a linha inteira fica verde.
  - Nutrição:
    - refeições com nomes à escolha, mais refeições personalizadas;
    - adicionar alimento abre primeiro nos recentes e nas refeições dos dias anteriores, e a pesquisa vem depois;
    - água, macros e micronutrientes;
    - pesquisa no Open Food Facts e no USDA;
    - código de barras.
  - Perfil: separadores, calendário, peso e unidades (kg/lb e outras) para a app toda.
- **Os dados nunca se perdem:**
  - No aparelho (`localStorage` `appgym1`): cópia diária e recuperação de dados estragados.
  - Na nuvem (Supabase, uma conta por pessoa): `app_data` com cópia diária em `app_backups`. Quando o mesmo dado muda em dois aparelhos, as versões juntam-se.
- **Personal trainer:**
  - Estatutos user/coach/admin. Só o admin dá o estatuto de PT.
  - O aluno liga-se ao PT com o código do PT e pode terminar a ligação.
  - O PT vê o progresso dos alunos e define metas, rotinas, hábitos, refeições, pesagens e uma nota.
  - O PT só lê os dados do aluno, não os altera.
  - Regras de segurança (RLS) testadas no servidor real: 34 de 34 ok.
- **PT a sério (28-11, publicado):**
  - Aba própria «Alunos» para o PT, com quem precisa de atenção primeiro.
  - Em cada aluno: Progresso, Dia (comida, água, peso, treino com séries, hábitos), Treino (evolução das cargas e histórico) e Plano.
  - Plano: criar rotinas de raiz com séries e objetivo por exercício, criar refeições, hábitos, metas, nota, copiar de outro aluno.
  - Aluno: refeições do PT ficam logo nas refeições guardadas, rotinas no Treino (objetivo visível durante o treino), hábitos nos Hábitos, ecrã «O meu plano».
- **Definições em abas, calculadora de TDEE detalhada e aba Evolução no Perfil (28-11, publicado).** Quem já usava a app fica no modo «Simples» até escolher «Detalhado» em Definições → Atividade.
- **Alimentos da comunidade (28-11, publicado, falta o SQL no Supabase real):** cache partilhada de alimentos, pesquisa e código de barras.
- **Lote grande de 28-11 (publicado):** Guardar/Cancelar nas Definições, personalização, água por quantidade, recordes, boneco dos músculos, unilaterais, calendário com filtros, TDEE com estudos e cardio com velocidade/inclinação, correções do aquecimento, da ★ e dos hábitos semanais.
- **Pesquisa USDA melhorada (28-11, publicado):** escreve-se em português, alimentos simples primeiro, nomes em português.
- **Hábitos (28-11):** animação ao marcar no Hoje (visto salta e o cartão desliza para baixo).
- **Código de 6 dígitos nos emails (28-11):** a app já aceita o código (confirmar conta e nova password). Os modelos bonitos estão feitos, mas **falta ligar o SMTP e colá-los** (ver abaixo).
- **Base de dados ligada (27-11):** projeto criado, `schema.sql` corrido, Site URL = `https://telmoalveslopes.github.io/app-gym/`.
- **Conta do Telmo (28-11):**
  - Criada, confirmada à mão no SQL Editor, perfil `admin`.
  - Entrou no iPhone.
  - Verificado no servidor: dados do iPhone guardados e 1 cópia diária.
- **Contas (28-11):**
  - Os botões não aceitam toques repetidos.
  - Botão "Reenviar email de confirmação".
  - Aviso claro quando o link do email já não serve.
  - "Email confirmado" quando o link funciona.
  - Corrigido o erro "missing email or phone".

## Próximos passos
1. **Telmo: ligar o envio de emails** (Gmail com palavra-passe de app → Supabase SMTP) e colar os 5 modelos. Passo a passo em `supabase/emails/LEIA-ME.md`. A password de app do Gmail nunca vai para o código nem para o Claude.
2. **Experimentar o PT com uma segunda conta real** no iPhone: a aba «Alunos» aparece na conta do Telmo (admin).
3. **App nativa no iPhone (ADIADO pelo Telmo a 28-11-2026, não começar sem ele pedir)**: tudo guardado em `docs/IPHONE-NATIVO.md`. Antes de qualquer coisa paga, fazer a Fase 1: apagar conta dentro da app + política de privacidade (obrigatórios para a Apple) e lembretes por notificação. Decisão do Telmo: pagar os 99 €/ano do Apple Developer.
4. **Telmo: ligar os alimentos da comunidade no Supabase real** (a app já está pronta e publicada): SQL Editor → New query → colar o `supabase/schema.sql` inteiro → Run (pode ser corrido de novo sem estragar nada; só acrescenta a tabela `foods_shared` e a função `share_food`). Depois colar o `supabase/test-security.sql` → Run: as 43 linhas devem dizer «ok». Próximos passos da base de alimentos em `docs/ALIMENTOS.md` (tabela do INSA só depois de confirmar as condições de uso).
5. Chave USDA própria (opcional): pedir grátis em https://fdc.nal.usda.gov/api-key-signup (só precisa de email) e dar ao Claude, que a põe em `src/config.js` como `usda`. Passa de cerca de 30 para 1000 pesquisas por hora. Esta chave pode ficar no código público (não é como a `service_role`).
6. Testar o leitor de código de barras num iPhone real.

## Se um aluno não conseguir confirmar a conta
1. Pedir-lhe que carregue em "Reenviar email de confirmação" e abra só o email mais recente.
2. Em último caso, confirmar à mão no SQL Editor:
   `update auth.users set email_confirmed_at = now() where email = '<email>' and email_confirmed_at is null;`

## Notas técnicas rápidas
- Node: `C:\Program Files\nodejs` (abrir um terminal novo se `node` não for reconhecido).
- Correr no PC: `npm run dev` → http://localhost:5173 (liga-se à base de dados real).
- `npm run test:cloud` não termina sozinho: serve uma cópia da app com uma base de dados FALSA em http://localhost:5181, e os testes fazem-se no browser.
- Testar os ecrãs com cliques e texto escritos a sério, não só com chamadas de código. O erro "missing email or phone" só aparecia assim.
- Antes de publicar: `npm run check`; se mexer em dados: `npm run test:cloud` (se a porta 5181 estiver ocupada por outra conversa: `npm run test:cloud -- 5182`); subir `VERSION` em `src/sw.js` (agora `appgym-v17`); atualizar `docs/ESTADO.md`.
- Na base de dados simulada, o código do email certo é sempre `123456`.
- O PowerShell 5.1 estraga acentos ao gravar ficheiros: usar as ferramentas de edição ou o Bash, não `Set-Content`.
- SQL Editor do Supabase: escrever o SQL numa só linha (o Enter aceita a sugestão do editor). Às vezes o painel diz "Unable to reach the server": basta recarregar a página.
