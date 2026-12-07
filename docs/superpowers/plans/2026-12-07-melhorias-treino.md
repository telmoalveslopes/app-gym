# Melhorias do ecrã de treino — plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** as 5 melhorias aprovadas pelo Telmo a 07-12-2026 no ecrã de treino e nas rotinas.

**Architecture:** app web sem módulos (`src/js/*.js`, ordem do `index.html`); estado global `W` (treino em curso), `S` (dados), `RT` (descanso).
Só ecrã, exceto o campo novo opcional `rid` nos treinos guardados (acrescentar, nunca mudar campos existentes).

**Tech Stack:** JavaScript puro, sem framework de testes. Verificação: `npm run check`, cliques a sério no browser com
`npm run test:cloud -- 5182` (ecrã de telemóvel 375×812) e `npm run test:webkit`.

**Spec:** `docs/superpowers/specs/2026-12-07-melhorias-treino-design.md`

## Global Constraints
- Textos em PT e EN no `D` (`Object.assign(D,{chave:['pt','en']})`).
- Subir `VERSION` em `src/sw.js` uma vez no fim; atualizar `docs/ESTADO.md`; push direto para `main` (regra do `CLAUDE.md`).
- Nunca chamar `R()` dentro de `onchange` de um campo de série (fecha o teclado no iPhone quando se passa ao campo seguinte).

## Review Focus
- Série 1 sem treino anterior e sem série de cima → sem placeholder (vazio), como hoje.
- Exercício em superset → o deslizar existente (para o par do grupo) mantém-se; o novo só atua fora de superset.
- Escrever 0 ou apagar o tempo na barra do descanso → não muda o descanso (fica como estava).
- O descanso continua a contar enquanto se escreve na barra (o tick de 500 ms não pode apagar o campo).
- Treinos antigos sem `rid` → «Última vez» encontra-os pelo nome da rotina.

---

### Task 1: Valores a cinzento da série de cima
**Files:** Modify `src/js/09-views-workout.js` (função `logger`, placeholder dos inputs), `src/js/06-actions.js` (`setv`).
**Interfaces:** Produces `wkPh(i:number,j:number):object|null` (valores para mostrar na série j: `prev(e.name)[j]` ou, se não houver,
a série j−1 quando `setOK(e.t, e.sets[j-1])`), e `data-k="${i}|${j}|${k}"` em cada input de série.
- [ ] Placeholder usa `wkPh(i,j)` (mesma formatação de hoje: `mmss`, `numI`, `uIn`).
- [ ] Em `setv`, depois de `save()`, atualizar só os `placeholder` da série j+1 (por `data-k`) se essa série não tiver `prev`. Sem `R()`.
- [ ] Verificar no browser: treino livre novo, série 1 = 60/8 → a série 2 mostra 60 e 8 a cinzento; ✓ na série 2 grava 60×8.

### Task 2: Deslizar para o exercício seguinte
**Files:** Modify `src/js/06-actions.js` (`A.ok`).
- [ ] Depois de marcar: se `nx<0` (sem superset) e `!wkLeft(e)`, achar `k>i` com `wkLeft(W.ex[k])` e fazer o mesmo `scrollIntoView` suave
  já usado para o superset (60 ms depois do `R()`).
- [ ] Verificar: Push com 3 séries; marcar a 3.ª → o cartão do 2.º exercício fica no topo.

### Task 3: Escrever o tempo na barra do descanso
**Files:** Modify `src/index.html` (`#rtt` com `onclick="rtEdit()"`), `src/js/07-timer-picker.js` (`drawRT`, novas `rtEdit()`, `rtSet(v)`).
**Interfaces:** `let RTE=0`; `rtEdit():void` põe no `#rtt` um `rsInp`-like (`tmask`, Enter confirma) e foca; `rtSet(v:number):void`
— se `v>0`: `RT.left=v`, e se não está em pausa `RT.end=Date.now()+v*1e3`; `RTE=0`; `drawRT()`. `drawRT` não toca no texto enquanto `RTE`.
- [ ] Verificar: descanso a contar, tocar no tempo, escrever 45 → 0:45 e continua a contar; vazio/0 → fica como estava.

### Task 4: Menu «⋯» no cartão do exercício
**Files:** Modify `src/js/09-views-workout.js` (`logger`).
- [ ] Trocar ↔ 📝 🔗 ✕ por `<button class="ibtn s" onclick="A.rmn('x'+i)">⋯</button>`; com `RMN=='x'+i` mostrar `.dmenu` com:
  «↔ Unilateral» (✓ se ligado) → `A.uni(i)`; «📝 Nota» → `A.sn(i)`; «🔗 Superset com o seguinte» / «Tirar superset» (só se `i<len-1`) →
  `A.lk(i)`; «🗑 Remover exercício» (classe `red`) → `A.rmE(i)`. Cada um faz `RMN=null` antes.
- [ ] Textos novos `xm_uni`, `xm_note`, `xm_ss`, `xm_ssoff`, `xm_rm` (PT/EN).
- [ ] Verificar: abrir o menu, ligar Unilateral (aparece a pílula ↔), Nota (abre a caixa), Remover (sai o exercício).

### Task 5: «Última vez» nas rotinas
**Files:** Modify `src/js/06-actions.js` (`fin`: acrescentar `rid` ao treino guardado se `W.rid`), `src/js/09-views-workout.js`
(cartão da rotina, onde está «N exercícios»).
**Interfaces:** `rtLast(r):string` — treino mais recente com `w.rid==r.id` ou `w.name==r.name`; «Hoje» / «Ontem» / «há N dias» (`ddiff`)
/ «Ainda não feita». Textos `rl_last`, `rl_d`, `rl_never` (PT/EN).
- [ ] Mostrar por baixo da lista de exercícios: `🕒 Última vez: há 3 dias`.
- [ ] Verificar: rotina feita hoje → «Hoje»; rotina nunca feita → «Ainda não feita».

### Task 6: Fecho
- [ ] `VERSION` +1, `npm run check`, `npm run test:webkit`, consola sem erros depois de recarregar, `docs/ESTADO.md`, commit e push.
