# Para fazer (NÃO urgente)

> Lista criada a 03-12-2026 a pedido do Telmo: «o resto mete num documento como para fazer mas não urgente».
> Nada disto bloqueia os testadores nem o uso diário. Fazer só quando o Telmo pedir ou quando não houver nada mais importante.
> O urgente e o que está pendente estão em `docs/CONTINUAR.md` («⏳ Pendente»).

## Ideias para a app
1. **Lembretes mais espertos.** Já existem desde a `appgym-v35`. O «Hora de treinar» não toca se já treinaste nesse dia. Os outros poderiam fazer o mesmo:
   - «Regista o almoço» não tocava se o almoço já tivesse alimentos;
   - «Pesa-te hoje» não tocava se o peso do dia já estivesse registado;
   - os hábitos lembravam só os que faltam.

   É no servidor: `supabase/functions/reminders/index.ts`, que já lê os dados da pessoa.
2. **Fim do descanso com a app fechada** (reportes #15 e #24). Agora que há notificações pelo servidor, dá para tentar: ao começar o descanso, a app pede ao servidor um aviso daqui a N segundos. O risco é o atraso, porque o servidor corre de minuto a minuto. Precisava de outro mecanismo (fila com hora exata).
3. **Tabela portuguesa do INSA** nos alimentos (bacalhau à Brás, caldo verde…). Antes é preciso confirmar com o INSA as condições de uso. Ver `docs/ALIMENTOS.md`.
4. Ver no iPhone se a pesquisa de **marcas portuguesas** (Open Food Facts) chega, ou se faz falta mais alguma fonte.

## Só com a app nativa do iPhone (ADIADA, `docs/IPHONE-NATIVO.md`)
- #9 Ligar à app **Saúde** (passos, peso, treinos). O Safari não deixa.
- #17 **Widget** no ecrã principal.
- #15/#24 Temporizador do descanso no **ecrã bloqueado** (Live Activity).

## Experimentar com calma (Telmo)
- **PT com uma segunda conta real**: a aba Alunos, o plano do aluno e a ligação pelo código do PT.
- **Alimentos da comunidade com duas contas:**
  1. Criar um alimento à mão numa das contas.
  2. Na outra conta, ele aparece como ⏳.
  3. Carregar em ✓ nessa conta: passa a ✓.
  4. Dois reportes de contas diferentes escondem-no.

## Manutenção
- **Teste de segurança** (`supabase/test-security.sql`): acrescentar as tabelas novas dos lembretes, `push_subs` e `push_vapid`. A verificar:
  - ninguém lê os aparelhos dos outros;
  - ninguém lê as chaves VAPID.

  Já foi verificado à mão a 03-12-2026: sem login dá «permission denied» nas duas.
- Os nomes de exercícios novos precisam de nome em inglês (`EN`) e de equipamento (`EQN` em `35-ex-lib.js`), se o nome não o disser.
