# Calendário de calorias, contar médias a partir de uma data e reordenar exercícios (design curto)

Pedido do Telmo (08-12-2026): «um melhor perfil com uma espécie de calendário como no FatSecret para as calorias»;
«poder dar reset ao cálculo médio de calorias, começar a ver a partir de agora»; «a meio do workout mudar a ordem dos
exercícios; nas rotinas tornar mais prático trocar a ordem, vê como é no Hevy». Aprovado: «Avança, mas garante que carregar
nesse botão requer confirmação».

## Abordagens
1. **Calendário de calorias dentro do separador Calendário, aberto por defeito (escolhida).** Reaproveita o mês, as cores
   da meta (verde/amarelo/vermelho) e as setas que já existem; junta o número de kcal em cada dia e uma coluna Ø por semana.
2. Um ecrã novo só para calorias na Nutrição: duplicava o calendário e ficava longe do Perfil, onde o Telmo o pediu.
3. Gráfico de barras por mês: não é o que ele viu no FatSecret (grelha com números por dia).

Reordenar: **lista curta só com os nomes, a arrastar (como no Hevy)**, aberta pelo menu ⋯ do exercício no treino e por um
botão nas rotinas. Arrastar os cartões inteiros (o que há hoje nas rotinas) é difícil porque os cartões são grandes.

## O que se faz
- Perfil: separadores **Calendário · Resumo · Treino · Hábitos · Corpo**; abre no Calendário. Em cima, «🍽️ Calorias ·
  📅 Treinos e hábitos» (o segundo é o calendário de antes, sem mudanças).
- Calorias: grelha seg→dom + coluna Ø; cada dia com as kcal (verde ±10 % da meta, amarelo abaixo, vermelho acima, sem cor se
  ≤ 300 kcal = não conta); tocar num dia abre a Nutrição desse dia. Por baixo: média do mês / meta, dias na meta, proteína Ø.
- Contar a partir de: campo novo opcional `S.set.kc0` ('AAAA-MM-DD' ou '' = tudo). Só ACRESCENTA (nada se apaga; `set` já
  sincroniza em `mergeS`; vazio em vez de apagar o campo para a nuvem não o trazer de volta). Usado em todas as médias de kcal:
  calendário (os dois), Resumo (kcal Ø, proteína Ø, dias na meta), Nutrição «últimos 7 dias», TDEE real.
  Botões «↺ Contar a partir de hoje», «📅 Escolher data», «Contar tudo»: **todos pedem confirmação** antes de mudar.
  Os dias antes da data ficam mais apagados no calendário, mas continuam lá.
- Reordenar: `A.reo('w'|'r')` abre uma folha com os nomes e a pega ⠿; arrastar muda a ordem; «Feito» grava. Os supersets
  andam juntos (o grupo move-se inteiro). No treino não se perdem séries nem valores (só muda a ordem de `W.ex`).

## Não fazer
- Não apagar nem mudar registos antigos. Não mudar `nlog`, `workouts` nem os nomes dos campos.

## Verificação
Cliques no Chromium 375×812: calendário com números e Ø; tocar num dia; os 3 botões pedem confirmação e «Cancelar» não muda
nada; reordenar no treino e numa rotina (com superset). `npm run check`, `npm run test:webkit`, `npm run test:cloud` (campo novo em
`set`), revisão de código.
