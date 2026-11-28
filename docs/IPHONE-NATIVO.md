# Passar a App Gym a app «a sério» no iPhone

> Estudo de 28-11-2026. **ADIADO a pedido do Telmo (28-11-2026)**: fica guardado para retomar mais tarde. Nada disto está feito ainda (exceto o código de 6 dígitos nos emails): é o plano, com o que custa, o que é preciso e por que ordem.

## 1. Onde estamos
Hoje a App Gym é uma **web app** (PWA): abre-se no Safari e fica no ecrã principal. Já funciona sem rede, guarda os dados no telemóvel e na nuvem, e atualiza-se sozinha a cada publicação.

| | Web app (hoje) | App nativa (App Store / TestFlight) |
|---|---|---|
| Instalar | Safari → Partilhar → Ecrã principal | App Store ou TestFlight |
| Atualizar | Sozinha, ~1 minuto depois de publicar | Mudanças no ecrã: pode continuar a vir da internet. Mudanças nativas: nova versão revista pela Apple (1 a 3 dias) |
| Notificações | Sim, desde o iOS 16.4, só com a app no ecrã principal (Web Push) | Sim, completas (APNs), e lembretes locais sem servidor |
| Saúde (passos, peso, treinos no app Saúde) | Não | Sim (HealthKit) |
| Leitor de código de barras | Câmara pelo browser (fraco no iPhone) | Câmara nativa, rápida |
| Vibração ao marcar hábitos/séries | Não no iPhone | Sim (Haptics) |
| Widgets no ecrã principal / Apple Watch | Não | Possível (trabalho à parte, em Swift) |
| Links dos emails | Abrem no Safari, não na app | Podem abrir a app (Universal Links), mas o código de 6 dígitos já resolve isto |
| Custo | 0 € | 99 € por ano (Apple Developer Program) |
| Aparecer na App Store | Não | Sim |

## 2. O que é preciso
1. **Conta Apple Developer** (99 €/ano), em https://developer.apple.com/programs/ com o teu Apple ID (precisa de verificação em 2 passos). A inscrição e o pagamento fazes tu; demora de umas horas a 2 dias.
2. **Um Mac com Xcode** para compilar. Não tens Mac, por isso há 3 caminhos:
   - **GitHub Actions** (recomendado): o GitHub empresta um Mac na nuvem e, como o repositório é público, é grátis. Cada publicação gera a app e manda-a para o TestFlight.
   - **Codemagic**: serviço parecido, com 500 minutos grátis por mês e configuração por site.
   - Mac emprestado ou em segunda mão (um Mac mini M1 chega).
3. **Capacitor** (já está no projeto, `capacitor.config.json` e `npm run ios`): embrulha a app atual numa app nativa, sem a reescrever. Está na versão 6; convém subir para a mais recente antes de começar.
4. **Ícone e ecrã de arranque** em tamanhos da Apple (gera-se a partir de `src/icons/icon.svg` com `@capacitor/assets`).

## 3. O que a Apple exige para aprovar (e o que falta na app)
- **Apagar a conta dentro da app** (regra 5.1.1(v)): obrigatório para qualquer app com criação de conta. **Falta.** Precisa de uma função no Supabase que apague a conta e os dados (`app_data`, `app_backups`, ligações ao PT), com confirmação dupla e um último ficheiro de cópia para o utilizador.
- **Política de privacidade** num endereço público (pode ser uma página no GitHub Pages). **Falta.** Tem de dizer que dados se guardam (treinos, comida, peso, email), onde (Supabase, UE/Frankfurt), quem os vê (o próprio e o PT ligado) e como apagar.
- **Etiquetas de privacidade** no App Store Connect (que dados se recolhem). Preenche-se num formulário; eu preparo as respostas.
- **Funcionalidade mínima** (regra 4.2): a Apple recusa «sites embrulhados». A App Gym tem conteúdo próprio e funciona sem rede, mas ajuda muito juntar coisas nativas: notificações, Saúde, vibração, câmara nativa.
- **Saúde (HealthKit)**, se for usada: explicar para que serve cada dado; nunca usar esses dados para publicidade.
- **Pagamentos aos PT**: se um dia os alunos pagarem ao PT pela app, sessões de treino pessoal reais podem usar outro meio de pagamento (regra 3.1.3(d)); conteúdos digitais (planos vendidos na app) teriam de usar as compras da Apple. Hoje não há pagamentos, por isso não se aplica.
- **«Entrar com a Apple»** só é obrigatório se houver entrada com Google/Facebook. Com email e password não é preciso.

## 4. Cuidado com os dados (regra «os dados nunca se perdem»)
A app nativa tem **um armazenamento próprio**, separado do Safari. Os dados da web app **não passam sozinhos** para a app nativa. Passam pela conta:
1. Na web app, confirmar em Definições → Conta e nuvem que tens sessão iniciada e que diz «Sincronizado».
2. Instalar a app nativa e entrar com a mesma conta: os dados vêm da nuvem.
3. Só depois apagar a web app do ecrã principal.
Quem usar a app sem conta tem de fazer primeiro «Exportar» (cópia `.json`) ou criar conta. Isto vai ficar escrito num aviso dentro da própria app antes do lançamento.

## 5. Plano recomendado
**Fase 1: já, grátis, na web app**
1. ✅ Código de 6 dígitos nos emails (feito a 28-11-2026; falta ligar o SMTP, ver `supabase/emails/LEIA-ME.md`).
2. Apagar conta dentro da app + página de política de privacidade.
3. Lembretes de hábitos e treino por notificação (Web Push: precisa de uma pequena função no Supabase para enviar).

**Fase 2: TestFlight no teu iPhone (precisa dos 99 €)**
1. Tu: inscrição no Apple Developer Program; criar a app no App Store Connect (nome «App Gym», identificador `com.appgym.app`); criar uma chave de API do App Store Connect e guardá-la nos *Secrets* do GitHub (eu digo exatamente onde, a chave nunca vai para o código).
2. Eu: subir o Capacitor, gerar o projeto iOS, ícones, e o fluxo do GitHub Actions que compila e envia para o TestFlight.
3. Instalas a app pela app TestFlight e passas os dados pela conta (secção 4).
4. Eu: juntar vibração, lembretes locais, câmara nativa para o código de barras e, se quiseres, Saúde (passos e peso).

**Fase 3: App Store**
1. Capturas de ecrã (eu gero), descrição, categoria «Saúde e fitness», etiquetas de privacidade.
2. Enviar para revisão (normalmente 1 a 3 dias). Se a Apple pedir mudanças, corrigimos e voltamos a enviar.

## 6. Custos e tempo
| Item | Custo |
|---|---|
| Apple Developer Program | 99 €/ano |
| GitHub Actions (repositório público) | 0 € |
| Supabase (plano grátis) | 0 € (pode ser preciso o plano Pro, 25 $/mês, com muitos utilizadores) |
| Envio de emails (Gmail/Brevo) | 0 € |

Tempo de trabalho: Fase 1 cerca de 1 sessão; Fase 2 cerca de 1 a 2 sessões depois de a conta Apple estar ativa; Fase 3 depende da revisão da Apple.

## 7. Decisões que são tuas
- Pagar os 99 € e avançar para o TestFlight?
- Queres a app na App Store pública ou só para ti e para os teus alunos (TestFlight aceita até 10 000 testadores, mas cada versão dura 90 dias)?
- Usar o app Saúde (passos, peso, treinos)?
