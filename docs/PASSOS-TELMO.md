# O que falta fazer (Telmo) — guia passo a passo

> Atualizado a 01-12-2026. Já feito: SMTP ligado (por ti), modelos dos 5 emails colados e limite de envio a 100 por hora (pelo Claude).
> Faz pela ordem. Cada passo diz quanto tempo leva e como saber que correu bem.

---

## ✅ Passo A — Experimentar os emails novos (feito a 01-12-2026)
Serve para confirmar que o Gmail está mesmo a enviar e que o email tem o aspeto da app.

1. No iPhone, abre a App Gym (fecha-a de vez antes, para carregar a versão nova).
2. **Perfil** → ⚙️ (canto de cima) → separador **Conta**.
3. Carrega em **Terminar sessão** (os teus dados ficam guardados na nuvem e no telemóvel).
4. Escreve **outro email teu** (não o principal; pode ser um Hotmail/Outlook ou outro Gmail) e uma palavra-passe com **8 ou mais caracteres** → **Criar conta**.
5. Vai à caixa de correio desse email (vê também o **Spam**). Deve chegar um email:
   - remetente «App GymTL» (ver nota abaixo), assunto **«Confirma a tua conta · código 123456»**;
   - com o logótipo da app, um **código de 6 números** grande e um botão verde.
6. Volta à app e escreve o código no campo que apareceu → deve dizer que a conta está confirmada.
7. Agora apaga essa conta de teste: ⚙️ → **Conta** → **Apagar conta** → escreve `APAGAR` → **Apagar a conta para sempre**.
8. Volta a entrar com a **tua conta principal** (⚙️ → Conta → email e palavra-passe → **Entrar**).

✅ Correu bem se: o email chegou em menos de 1 minuto e o código funcionou.
❌ Se o email não chegar em 5 minutos: diz-me. Eu vejo os registos no Supabase (normalmente é a palavra-passe de app do Gmail).

> **Nota sobre o nome do remetente:** no Supabase ficou «App GymTL». Se foi de propósito, está tudo bem. Se querias só «App Gym», diz-me e eu corrijo (ou: Supabase → Authentication → Emails → SMTP Settings → *Sender name* → Save).

---

## ✅ Passo B — Chave da USDA (feito a 01-12-2026: já está na app)
**Para que serve:** a pesquisa de alimentos genéricos (ex.: «chicken thigh», «arroz») usa a base americana USDA. Sem chave própria, a app usa uma chave pública partilhada que só dá ~30 pesquisas por hora **para toda a gente** — com vários testadores esgota depressa. Com a tua chave passa a 1000 por hora.

1. Abre no telemóvel ou no PC: **https://fdc.nal.usda.gov/api-key-signup**
2. Preenche:
   - **First Name**: Telmo
   - **Last Name**: o teu apelido
   - **Email**: um email teu (é para onde vai a chave)
   - (se pedir *Organization*, podes pôr «App Gym» ou deixar em branco)
3. Carrega em **Sign up**.
4. Em poucos minutos chega um email do **api.data.gov** com uma linha parecida com:
   `Your API key for ... is: aBcD1234EfGh5678IjKl...` (uma sequência de ~40 letras e números).
5. **Copia essa sequência e cola-a aqui no chat do Claude.**
   - Esta pode ser partilhada comigo: é uma chave de pesquisa gratuita e vai ficar no código público da app. **Não é** uma palavra-passe.
6. Eu ponho-a na app e publico. Não tens de fazer mais nada.

✅ Correu bem se: eu disser «publicado» e a pesquisa de genéricos deixar de dar o aviso de limite.

---

## ✅ Passo C — Proteger as contas com dois passos (feito: o Telmo confirmou a 03-12-2026)
**Porquê:** quem entrar na tua conta GitHub ou Supabase consegue mudar a app e ver a base de dados de todos os utilizadores. Com dois passos, só a palavra-passe não chega: é preciso também o código do teu telemóvel.

### C1. Instalar uma app de códigos no iPhone (2 minutos)
- App Store → instala **Google Authenticator** (ou **Microsoft Authenticator**). Grátis.

### C2. GitHub (5 minutos)
1. No PC, abre **https://github.com/settings/security** (entra se pedir).
2. Em **Two-factor authentication**, carrega em **Enable two-factor authentication**.
3. Aparece um **código QR**. No iPhone, abre o Authenticator → **＋** → **Ler código QR** → aponta para o ecrã.
4. O Authenticator mostra 6 números que mudam a cada 30 segundos. Escreve-os no GitHub → **Continue**.
5. **MUITO IMPORTANTE:** o GitHub mostra os **Recovery codes**. Carrega em **Download** e guarda o ficheiro num sítio seguro (ex.: pen, ou imprime). Se perderes o telemóvel, são a única forma de entrar.
6. Carrega em **I have saved my recovery codes** → **Done**.

### C3. Supabase (3 minutos)
1. Abre **https://supabase.com/dashboard/account/security**
2. Em **Multi-factor authentication**, carrega em **Add new app**.
3. Lê o código QR com o mesmo Authenticator, escreve os 6 números → **Verify**.

> Como entras no Supabase com o GitHub, o passo C2 já protege muito. O C3 é uma camada extra.

✅ Correu bem se: ao entrar de novo no GitHub, ele te pedir os 6 números do Authenticator.

---

## Passo D — Testar a app no iPhone (15 minutos)
Fecha a app de vez e volta a abrir. Depois marca o que funcionou:

- [x] **Código de barras** (funciona no iPhone, 03-12-2026): Nutrição → ＋ numa refeição → ▦ → aponta para uma embalagem (iogurte, bolachas). Deve ler sozinho e abrir o produto.
  - Se disser «Código não encontrado»: carrega em **Associar a um alimento que já tenho**, escolhe um alimento; lê outra vez o mesmo código → deve abrir logo esse alimento.
- [x] **Deslizar para apagar** (confirmado a 03-12-2026): desliza um alimento registado para a **esquerda** até ao fim → apaga; carrega em **Anular** → volta. Faz o mesmo numa rotina (Treino).
- [ ] **Pesquisa:** escreve «whopper», «big mac», «zinger», «leite mimosa» — tudo aparece numa só lista.
- [ ] **Corrida com pace:** primeiro vê em ⚙️ → **Conta** (no fim) a **Versão da app**: tem de ser `appgym-v25` ou mais. Depois Treino → Iniciar treino livre → adicionar «Corrida» → escreve 5 no **KM** → **desce** até por baixo do botão «+ Série» → no **Pace médio** escreve `5:30` → o tempo fica 27:30.
- [ ] **Reportar um problema:** ⚙️ → Conta → **Reportar um problema ou ideia** → escreve «teste» → Enviar. Depois vê na aba **Alunos** → «Reportes dos testadores».

Se algo falhar: usa o «Reportar um problema» na própria app (eu vejo lá), ou diz-me aqui o que fizeste e o que viste.

---

## Passo E — Convidar os primeiros testadores (quando A–D estiverem bem)
1. Abre `docs/GUIA-TESTADORES.md`, secção 2: tem a **mensagem pronta** a copiar para o WhatsApp.
2. Começa com 3 a 5 pessoas de confiança.
3. Os reportes delas aparecem na aba **Alunos** → «Reportes dos testadores». Copia-os para o Claude para corrigir.
