# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite 8 + React 18 + TypeScript 5 + Tailwind CSS 3.4. Client-only SPA; dados persistidos em localStorage; chamadas diretas à Telegram Bot API via fetch. Deploy alvo: Firebase Hosting (firebase.json presente).

## Users

[Inferido — sem entrevista] Donos e admins de canais/grupos Telegram brasileiros que vendem conteúdo (VIP) e precisam publicar em massa: mensagens formatadas, mídia, botões inline e agendamento. Usam o painel no desktop; público móvel secundário.

## Product Purpose

Painel de gestão de canais Telegram ("Snake Club"): criar, pré-visualizar e enviar postagens (texto formatado, mídia, botões inline, emojis premium), agendar postagens avulsas e recorrentes, gerenciar múltiplos bots/canais e acompanhar histórico de envios — tudo no navegador, sem backend.

## Positioning

Um único painel onde o gestor conecta o token do bot via @BotFather, aponta para os canais e controla publicação imediata + agendamento + emojis premium (custom_emoji) sem escrever código. [Inferido — sem entrevista]

## Operating Context

- Conexão do bot: token colado no painel (modal BotFather) e armazenado localmente.
- Canais: adicionar via @username ou ID numérico; validação via getChat.
- Publicação: mensagem + mídia (upload/URL) + botões inline em linhas; preview em tempo real estilo Telegram.
- Agendamento: data/hora ou intervalo recorrente; calendário visual; disparo manual.
- Perfil do usuário editável (nome, avatar, cargo); temas escuro/claro persistidos.

## Capabilities and Constraints

- Envio via sendMessage/sendPhoto/sendVideo com parse_mode HTML e entidades custom_emoji (offsets em UTF-16, sem parse_mode junto com entities).
- Sem backend: agendamento depende de o navegador estar aberto no painel (sem scheduler de servidor). [Fato técnico]
- Limite de texto Telegram 4096 chars; bots inline até 100 botões.
- localStorage como único armazenamento (perda se limpar dados do navegador).

## Brand Commitments

- Nome: "Snake Club". Logo: /logo.png (cobra; fallback 🐍).
- Cor de marca: verde (--green #22C55E), visual dark tech com glow verde; linguagem pt-BR.
- Token/email não são enviados a nenhum servidor próprio (só à API do Telegram).

## Evidence on Hand

- Código-fonte completo em src/ (composer, channels, calendar, layout).
- Logo /logo.png. Sem depoimentos, benchmarks ou números de clientes reais — não fabricar.

## Product Principles

1. Publicar é ação primária: o fluxo enviar/agendar deve estar sempre a um clique.
2. Preview honesto: o que o usuário vê no preview é o que chega ao Telegram.
3. Dados locais e privados: nada sai do navegador além da API oficial do Telegram.
4. Consistência visual da marca (verde em fundo escuro) em todas as superfícies.
5. Recuperação de erro clara: falhas de API explicadas em português, com próximo passo.

## Accessibility & Inclusion

[Inferido — sem entrevista] alvo WCAG AA: contraste texto/CTAs, focus-visible verde, prefers-reduced-motion respeitado, navegação por teclado nos controles principais.
