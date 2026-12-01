# Emails automáticos da App Gym

> **Estado (01-12-2026): feito.** SMTP do Gmail ligado pelo Telmo; os 5 modelos estão colados no Supabase com os assuntos da tabela do passo 2; limite de envio 100/h; *Email OTP Length* = 6. Falta só experimentar (ver `docs/PASSOS-TELMO.md`, passo A).

Os emails de conta (confirmar conta, nova password, entrar sem password, mudar email, código de segurança) são enviados **sozinhos** pelo Supabase. Esta pasta tem os modelos com o aspeto da app. Cada email traz:
- um **código de 6 dígitos** para escrever na app (Definições → Conta e nuvem). Isto resolve o problema do iPhone: o link do email abre no Safari, e não na app do ecrã principal, mas o código escreve-se dentro da app;
- o botão com o link, para quem preferir.

> Sem os passos 1 e 2, o Supabase continua a mandar o email simples dele (sem código, só com link) e só manda cerca de 2 a 4 por hora. A app já está pronta para o código: o campo aparece depois de «Criar conta», «Reenviar» e «Esqueci a password», e há o botão «Tenho um código do email».

## 1. Servidor de envio próprio (SMTP), grátis com o Gmail
O Supabase grátis só deixa mudar o texto dos emails com um servidor de envio próprio. O mais simples, sem domínio e sem pagar, é usar uma conta Gmail (até 500 emails por dia).

1. Na conta Google que vai enviar (de preferência uma conta só para a app, ex.: `appgym.notificacoes@gmail.com`):
   - Conta Google → **Segurança** → ligar a **Verificação em 2 passos** (obrigatória para o passo seguinte).
   - Conta Google → Segurança → **Palavras-passe de apps** → criar uma com o nome «Supabase». O Google mostra uma password de 16 letras. **Esta password é só para o Supabase: não a dês a ninguém, nem ao Claude.**
2. No Supabase: https://supabase.com/dashboard/project/zcqfceygctyqsjexangc → **Authentication → Emails → SMTP Settings** → ligar **Enable custom SMTP**:
   | Campo | Valor |
   |---|---|
   | Sender email | o email do Gmail do passo 1 |
   | Sender name | `App Gym` |
   | Host | `smtp.gmail.com` |
   | Port | `465` |
   | Username | o email do Gmail do passo 1 |
   | Password | a password de 16 letras do passo 1 |
   | Minimum interval | `60` segundos (o normal) |
   Carregar em **Save**.
3. **Authentication → Rate Limits** → *Rate limit for sending emails*: pôr `100` por hora (com SMTP próprio já se pode subir).

Mais tarde, com muitos alunos ou com um domínio próprio (ex.: `appgym.pt`), trocar o Gmail por **Brevo** (300 emails/dia grátis) ou **Resend** (3000/mês grátis, precisa de domínio). Só mudam os campos do passo 2.

## 2. Colar os modelos
**Authentication → Emails → Templates**. Para cada separador: pôr o **Subject**, apagar o conteúdo de *Message body* (vista *Source*), colar o ficheiro inteiro e **Save**.

| Separador no Supabase | Subject | Ficheiro |
|---|---|---|
| Confirm sign up | `Confirma a tua conta · código {{ .Token }}` | `confirmar-conta.html` |
| Reset password | `Nova password · código {{ .Token }}` | `nova-password.html` |
| Magic link | `Entrar na App Gym · código {{ .Token }}` | `link-magico.html` |
| Change email address | `Confirma o novo email · código {{ .Token }}` | `mudar-email.html` |
| Reauthentication | `Código de segurança: {{ .Token }}` | `reautenticar.html` |

(*Invite user* não se usa na app.)

Confirmar também em **Authentication → Providers → Email**: *Email OTP Expiration* = `3600` (1 hora) e *Email OTP Length* = `6`.

## 3. Experimentar
1. Na app: Definições → Conta e nuvem → criar uma conta com um email teu de teste.
2. Deve chegar o email novo, com o código. Escrever o código no campo que aparece → «Email confirmado. Já estás dentro da conta.»
3. Experimentar «Esqueci a password» da mesma forma.
4. Se o email não chegar: ver a pasta de spam e, no Supabase, **Logs → Auth** (aparece o erro do Gmail, normalmente password de app errada).

## Notas
- Nos modelos, `{{ .Token }}`, `{{ .ConfirmationURL }}`, `{{ .Email }}` e `{{ .NewEmail }}` são preenchidos pelo Supabase. Não os apagar.
- O logótipo vem de `https://telmoalveslopes.github.io/app-gym/icons/icon-192.png` (a app publicada).
- Para ver os modelos no PC: abrir o ficheiro `.html` no browser (os `{{ … }}` aparecem tal e qual).
