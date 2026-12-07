# Melhorias do ecrã de treino (07-12-2026) — desenho curto

**Porquê:** o Telmo escolheu 5 melhorias da revisão da app (07-12-2026) para o treino ficar mais rápido e claro no ginásio, como no Hevy.
Aprovado no chat («Sim, começa»).

## O que se faz
1. **Valores a cinzento nas séries vazias**: `placeholder` com os valores da série de cima já preenchida; na 1.ª série, os da
   série igual do último treino deste exercício (coluna «ANTERIOR»). O ✓ numa série vazia continua a usar esses valores (`wkFill`).
2. **Deslizar para o seguinte**: ao marcar a última série por fazer de um exercício (fora de superset, que já faz isto),
   desliza suavemente para o próximo exercício com séries por fazer.
3. **Tempo do descanso na barra azul**: tocar no tempo abre um campo (mesma máscara `tmask`, ex.: 45 → 0:45) para escrever
   quanto falta; Enter/sair confirma.
4. **Menu «⋯» no cartão do exercício**: em vez de ↔ 📝 🔗 ✕, um botão «⋯» com: Unilateral (liga/desliga), Nota, Fazer
   superset com o seguinte (liga/desliga), Remover exercício. As mesmas ações de antes.
5. **«Última vez» nas rotinas**: cada cartão de rotina mostra «Última vez: hoje / ontem / há N dias» ou «Ainda não feita»,
   pelo treino mais recente com essa rotina (`rid`).

## Não se faz
- Nada muda nos dados guardados (só ecrã). Nenhum campo novo em `fix()`.

## Abordagens
Uma só forma sensata para cada (usa o que a app já tem: `wkFill`, `wkScroll`, `tmask`, folhas `.sheet`).
