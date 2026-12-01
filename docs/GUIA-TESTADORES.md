# Guia para testadores da App Gym

> Preparado a 30-11-2026. Primeiro a parte do Telmo (antes de convidar), depois a mensagem pronta a enviar.

## 1. Antes de convidar pessoas (Telmo)

| O quê | Porquê | Estado |
|---|---|---|
| **Ligar o envio de emails (SMTP)** — `supabase/emails/LEIA-ME.md` | Sem SMTP próprio, o Supabase grátis só envia **poucos emails por hora**. Com várias pessoas a criar conta ao mesmo tempo, os emails de confirmação deixam de chegar e elas não conseguem entrar. | ⏳ por fazer |
| Alternativa rápida (se não quiseres ligar já o SMTP): Supabase → Authentication → Sign In / Providers → Email → desligar **Confirm email** durante os testes | As contas ficam ativas logo, sem email. Menos seguro (qualquer pessoa pode criar conta com um email que não é seu). Voltar a ligar depois. | decisão tua |
| Correr o `supabase/schema.sql` (feito pelo Claude a 30-11-2026, ver `docs/ESTADO.md`) | Cria a tabela dos reportes (`app_feedback`). | ver ESTADO |
| Ver os reportes | Na app, aba **Alunos** (conta admin) → cartão **«Reportes dos testadores»**: ler, marcar ✓ Resolvido ou apagar. | pronto |

Dica: começa com 3–5 pessoas. Quando os reportes acalmarem, convida mais.

## 2. Mensagem para enviar (copiar e colar)

> Olá! Estou a criar uma app de treino, alimentação e hábitos e gostava que a testasses durante uns dias. É grátis e não tem publicidade.
>
> **1. Instalar (2 minutos)**
> • **iPhone:** abre este link no **Safari** (não no Chrome nem no Instagram): https://telmoalveslopes.github.io/app-gym/ → botão Partilhar (o quadrado com a seta ↑) → **Adicionar ao ecrã principal** → Adicionar. Abre sempre pelo ícone que aparece no ecrã.
> • **Android:** abre o link no **Chrome** → menu ⋮ → **Instalar app** (ou «Adicionar ao ecrã principal»).
>
> **2. Criar conta (para não perderes nada)**
> Na app: aba **Perfil** → ⚙️ (canto de cima) → **Conta** → **Criar conta** → email e uma palavra-passe (8 caracteres ou mais) → **Criar conta**. Vai chegar um email com um **código de 6 dígitos**: escreve-o na app e já estás dentro (se não chegar, vê no Spam).
> Com conta, os teus dados ficam guardados na nuvem e voltam se mudares de telemóvel.
>
> **3. Pôr os teus dados**
> ⚙️ → **Corpo** (sexo, idade, altura, peso, objetivo) e **Atividade** (passos, treinos, cardio) → **Guardar**. A app calcula as tuas calorias e macros.
>
> **4. Usar normalmente uns dias**
> • **Nutrição:** ＋ numa refeição → escreve o que comeste («frango», «big mac», «leite mimosa»…) ou ▦ para ler o código de barras. Se o código não for encontrado, escreve o nome do produto e escolhe-o: o código fica associado. Toca nos totais de uma refeição para a encolher; ⚙️ Colunas escolhe o que aparece; mantém o dedo numa refeição para mudar a ordem.
> • **Treino:** ▶ Começar → kg e reps em cada série → ✓. Na corrida/escadas/bicicleta há campos próprios (pace, andares, FC…).
> • **Hábitos** e **Hoje:** cria os teus hábitos e marca-os.
> • Para apagar: desliza a rotina, o treino ou o alimento para a **esquerda** (dá para anular).
>
> **5. Encontraste um erro ou tens uma ideia?** 🙏
> ⚙️ → **Conta** → **🐞 Reportar um problema ou ideia**. Diz: **o que fizeste**, **o que esperavas** e **o que aconteceu** (ex.: «Na Nutrição carreguei em ＋ no Almoço, escrevi arroz e a lista ficou vazia»). A app junta sozinha a versão e os erros técnicos (não envia os teus treinos nem a tua comida).
> Se não conseguires enviar, carrega em **Copiar texto** e manda-me por mensagem.
>
> **Privacidade:** os dados ficam no teu telemóvel e na tua conta (servidor na União Europeia, Frankfurt). Ninguém mais os vê, a não ser que tu te ligues a um personal trainer com o código dele. Podes exportar tudo em ⚙️ → **Dados** e apagar a conta e todos os dados em ⚙️ → **Conta** → **Apagar conta**.
>
> Obrigado! 💪

## 3. O que pedir aos testadores para experimentar (lista)
- [ ] Instalar no ecrã principal e abrir pelo ícone; fechar e voltar a abrir (os dados ficam).
- [ ] Criar conta, confirmar o email, entrar. Terminar sessão e voltar a entrar.
- [ ] Preencher Corpo e Atividade; ver se as calorias fazem sentido.
- [ ] Registar 3 refeições num dia: pesquisa, código de barras, criar um alimento novo com código de barras, apagar um alimento a deslizar.
- [ ] Um treino de musculação completo e um de cardio (corrida com pace, ou escadas com andares).
- [ ] Apagar um treino do histórico (deslizar ou abrir o treino → ⋯ → Apagar treino).
- [ ] Criar 2 hábitos e marcá-los durante 3 dias.
- [ ] Usar sem rede (modo avião) e voltar a ligar: os dados sincronizam?
- [ ] Reportar pelo menos uma coisa (mesmo que seja «correu tudo bem»).

## 4. Como o Telmo trata os reportes
1. Aba **Alunos** → «Reportes dos testadores»: cada reporte tem quem, quando, versão da app, aparelho, a mensagem e os erros técnicos.
2. Passar ao Claude (copiar o texto) para corrigir. Depois de corrigido e publicado, marcar **✓ Resolvido**.
