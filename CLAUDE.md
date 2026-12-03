# App Gym — regras para o Claude

Ao começar uma conversa nova, ler `docs/CONTINUAR.md` (ponto de situação e próximo passo), `docs/ESTADO.md` (estado completo) e `docs/NOTAS-CLAUDE.md` (o que se aprendeu: quem é o Telmo, armadilhas, decisões).
No fim de cada sessão de trabalho, atualizar o `docs/CONTINUAR.md` com o que ficou feito e o que falta. O que se aprender e não estiver no código vai para `docs/NOTAS-CLAUDE.md` (não só para a memória do PC: as sessões na nuvem não a veem).

## Sessões na nuvem (Claude Code na app Claude do iPhone, PC desligado) — pedido do Telmo, 02-12-2026
- Tudo o que é preciso está neste repositório: código, testes, `supabase/`, `docs/`. O que o git ignora (`node_modules`, `www`, `android`, APK, `.test*`) refaz-se com `npm install`, `npm run build`, `npm run apk`.
- Começar com `npm install` e `npm run check`. O Node está no PATH (a nota do `C:\Program Files\nodejs` é só do PC).
- **Não há o browser com sessão no Supabase**: não dá para ler os reportes nem correr SQL. Pedir ao Telmo que carregue em «📋 Copiar os novos para o Claude» (aba Alunos → «Reportes dos testadores») e cole o texto; no fim dizer-lhe os números (#id) resolvidos (✓ Resolvido) e os que não dá para fazer (⏸ Adiar) para ele marcar na app. O botão só copia os `new`. Guia do Telmo: `docs/TELEMOVEL.md`. SQL que seja preciso correr fica no repositório e anotado em `docs/CONTINUAR.md` para o Claude do PC (ou o Telmo) correr depois.
- **Ver o ecrã**: se houver um browser sem janela (ex.: Playwright/Chromium) usar o `npm run test:cloud` e testar com cliques a sério; se não houver, dizer claramente ao Telmo que o ecrã não foi visto e o que ele deve experimentar no iPhone.
- **Publicar**: a regra de publicação automática mantém-se. Tentar `git push origin HEAD:main`. Se a sessão não deixar fazer push para o `main`, enviar o ramo, abrir o pull request e dizer ao Telmo para carregar em «Merge» (no cartão Changes da sessão ou no GitHub). Só vai para o ar depois de entrar no `main`.

## Publicação automática (pedido do Telmo, 26-11-2026)
- O ramo `main` do repositório `telmoalveslopes/app-gym` publica sozinho no GitHub Pages:
  https://telmoalveslopes.github.io/app-gym/ (workflow `.github/workflows/pages.yml`, publica a pasta `src/`).
- O Telmo usa a app no iPhone (adicionada ao ecrã principal a partir do Safari). Quer que cada mudança chegue lá sem ter de pedir.
- Por isso: depois de cada alteração à app que esteja terminada e verificada (`npm run check` a passar e, se mexer no ecrã, vista no browser), fazer commit e `git push` para `main` sem perguntar. No fim, dizer que foi publicado e que demora cerca de 1 minuto.
- Não fazer push de trabalho a meio ou com erros. Se o check falhar, corrigir primeiro.
- Quando mudar ficheiros em `src/`, aumentar `VERSION` em `src/sw.js` (ex.: `appgym-v5`). A app recarrega sozinha quando o service worker novo entra (ver o fim de `index.html`).
- Este repositório NÃO é o site do Molhe: a regra do "ok do Paulo" não se aplica aqui.

## Dados dos utilizadores: NUNCA se podem perder (pedido do Telmo, 26-11-2026)
- Os dados de cada pessoa ficam no aparelho (`localStorage`, chave `appgym1`), com cópia diária, e na nuvem (Supabase: `app_data` + `app_backups`). Ver `docs/ESTADO.md` secção 2.
- Ao mudar o código: `fix()` em `04-state-storage.js` só pode ACRESCENTAR campos. Nunca apagar, renomear ou mudar o significado de campos existentes sem migração que preserve os valores antigos. Se o formato mudar, subir `SV`.
- Nunca mudar a chave `appgym1`, os nomes das tabelas ou o formato da coluna `data` sem migração.
- Antes de publicar qualquer mudança que mexa em dados, armazenamento ou sincronização: `npm run test:cloud` e repetir os testes descritos em `docs/ESTADO.md` secção 5.
- Nunca pôr a chave `service_role` do Supabase no código. Só a chave pública (anon/publishable) vai em `src/config.js`.

## Pasta sempre atualizada (pedido do Telmo, 26-11-2026)
- Tudo o que for feito fica nesta pasta (`C:\App_ginásio`): código, `supabase/schema.sql`, testes e documentação.
- A cada alteração, atualizar `docs/ESTADO.md`: o histórico com a data (dd-mm-aaaa) e, se for preciso, as outras secções. Atualizar também o `README.md` quando mudar a forma de usar ou a estrutura.

## Notas técnicas
- Node está em `C:\Program Files\nodejs` (pode não estar no PATH de terminais antigos).
- APK Android: `npm run apk` (ver README). A pasta `android/` não vai para o git.
