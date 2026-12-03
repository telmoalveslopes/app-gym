# Trabalhar na App Gym só com o iPhone (PC desligado)

Guia para o Telmo, de 03-12-2026. O Claude Code corre nos servidores da Anthropic, por isso o PC pode estar desligado. Tudo o que o Claude precisa já está no GitHub: o código, os testes, `CLAUDE.md` e `docs/`.

## 1. Abrir uma sessão (uma vez por tarefa)
1. Abre a app **Claude** no iPhone e entra em **Code**. Também dá pelo Safari em claude.ai/code.
2. Escolhe o repositório **telmoalveslopes/app-gym** e o ambiente **Default**.
3. Escreve o pedido como fazes aqui no PC, por exemplo «trata destes reportes» ou «muda a cor do botão X».

Se não aparecer o repositório, o GitHub ainda não está ligado à conta Claude. Para o ligar: claude.ai/code → ligar o GitHub → dar acesso ao repositório `app-gym`.

## 2. Reportes dos testadores
A sessão na nuvem não consegue entrar no Supabase, por isso és tu que lhe passas os reportes:
1. Na App Gym: aba **Alunos** → **Reportes dos testadores** → **📋 Copiar os novos para o Claude**.
2. Cola o texto na sessão do Claude Code.
3. No fim, o Claude diz-te os números que ficaram resolvidos (ex.: #31, #32). Na mesma lista da app, carrega em **✓ Resolvido** em cada um.
4. Os que não dá para fazer agora marcas com **⏸ Adiar**. O botão só copia os 🆕 **novos**, por isso os vistos, adiados e resolvidos não voltam a ser copiados. Se quiseres voltar a um, carrega em **↺ Reabrir**.

## 3. Publicar (pôr no ar)
- O Claude tenta enviar logo para o `main`. Se conseguir, a app atualiza-se no iPhone em cerca de 1 minuto.
- Se a sessão não o deixar, ele abre um pull request. Nesse caso carregas em **Merge**: no cartão de alterações da sessão, ou no GitHub (app GitHub ou github.com → app-gym → Pull requests → Merge). Só vai para o ar depois disso.
- Para confirmar que a versão nova já está no iPhone: ⚙️ → Conta → «Versão da app». Deve mostrar a versão que o Claude indicou (ex.: `appgym-v31`).

## 4. O que a sessão na nuvem não faz
- **Ver o ecrã a sério no teu iPhone.** Testa num browser simulado. Quando não conseguir ver, diz-to e diz o que deves experimentar.
- **Correr SQL no Supabase.** Se for preciso, fica escrito em `docs/CONTINUAR.md` e corre-se depois no PC.
- **Ler a memória do PC.** O que o Claude aprende fica em `docs/NOTAS-CLAUDE.md`, que a nuvem lê.

## 5. Se correr mal
- Copia a mensagem de erro que a sessão mostrar e cola-a numa sessão nova, ou guarda-a para o PC.
- Os dados dos utilizadores não dependem disto: estão no telemóvel de cada um e no Supabase. Uma alteração ao código não os apaga (ver as regras no `CLAUDE.md`).
