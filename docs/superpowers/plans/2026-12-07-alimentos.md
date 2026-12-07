# Alimentos — plano

**Spec:** `docs/superpowers/specs/2026-12-07-alimentos-pesquisa-marcas-doses-design.md`

## Global Constraints
- Dados: só acrescentar `S.ftg` (objeto nome→marca) e `S.fpor` (objeto nome→[{n,g}]) em `fixData`; juntar ambos em `mergeS` (como `barcodes`). Registos continuam `{n,g}`.
- Textos PT/EN no `D`. `VERSION` +1 no fim. Push direto para `main`.

## Review Focus
- Alimento sem doses conhecidas → só gramas, como hoje (mais as genéricas da categoria).
- Mudar a dose depois de escrever a quantidade → as gramas recalculam-se com a dose nova.
- Editar um registo antigo (FS.ed) → abre em gramas, como hoje.
- Marca com aspas/HTML → aparece escapada (`esc`).
- Pesquisa com filtro + texto vazio → mostra a lista do filtro.

### Task 1: Doses (`27-portions.js` novo + `21-food-add.js` `selF`/`fG`/`fQI`/`fUM`, `14-nutrition-logic.js` `qtyT`)
- `ports(f):[{n:string,g:number,k?:string}]` — dose antiga (`f.u` se `hasDose`), da tabela `PORT` (por regex do nome), genéricas da categoria, e as do utilizador `S.fpor[f.n]`; sem repetidos de gramas.
- `FS.pu` = índice da dose escolhida ou −1 (gramas). Caixa: com dose, mostra o nº de doses; `FS.g = q × g`.
- `porAdd()` (prompt nome + gramas) e apagar uma dose minha (✕ no chip).
- `qtyT` mostra «1,5 média banana · 177 g» quando bate certo com uma dose.
### Task 2: Marcas (`27-portions.js` + `selF` + `26-food-search.js` `fKey`/`fLocal`/`fsRow`)
- `ftag(f):string` = `f.tg || S.ftg[f.n] || ''`; `tagSet(n)` prompt com sugestões; vazio apaga.
- Pesquisa: `fLocal` junta `ftag` à chave.
### Task 3: Pesquisa (`26-food-search.js`)
- Chips de filtro `FS.fk` ∈ all/gen/br/ff/my; uma só lista ordenada (sem secções); linhas: nome · «marca · dose · P H G» · kcal da dose.
- Online e comunidade debaixo de um só título «Mais resultados (online)».
### Task 4: Fecho
- `VERSION`, check, cliques, webkit, test:cloud, revisão, `ESTADO.md`, `CONTINUAR.md`, commit e push.
