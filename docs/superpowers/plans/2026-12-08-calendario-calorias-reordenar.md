# Calendário de calorias, contar a partir de, reordenar — plano

**Spec:** `docs/superpowers/specs/2026-12-08-calendario-calorias-reordenar-design.md`

## Global Constraints
- Dados: só o campo novo `S.set.kc0` (string). Nada em `fixData` precisa de mudar (campo opcional). Textos PT/EN no `D`.
- `VERSION` +1 no fim; `docs/ESTADO.md`; push direto para `main`.

## Review Focus
- Cancelar a confirmação → nada muda.
- `kc0` no futuro ou vazio → médias como antes (tudo).
- Mês com dias antes de `kc0` → números visíveis mas fora das médias e da coluna Ø.
- Reordenar com superset: o grupo continua junto e `lk` fica certo (o último do grupo sem `lk`).
- Reordenar durante o treino com o descanso a contar → `RT` e séries marcadas ficam como estavam.

### Task 1: `50-kcal-cal.js` (novo)
- `kc0():string`, `kcOk(d):boolean`; `kcCal(md,td):string` (grelha + resumo + botões); `kc0Set(v)` com `confirm`.
- `17-profile.js`: `PT='res'` por defeito, ordem dos separadores, «Calorias / Treinos e hábitos» (`CK`).
### Task 2: médias com `kcOk`
- `23-body.js` `evoStats` e `realTdee0`; `18-extras.js` `wkK`; `24-more.js` `calView` (kcal Ø).
### Task 3: Reordenar (`51-reorder.js` novo)
- `reoOpen(k)`, lista com pega ⠿ (arrastar com o dedo e o rato), `reoDone()`; grupos de superset por `ssL`.
- Menu ⋯ do treino: «↕ Reordenar exercícios»; construtor de rotinas: botão «↕ Reordenar».
### Task 4: Fecho
- check, cliques, webkit, test:cloud, revisão, docs, commit, push.
