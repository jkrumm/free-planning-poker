---
title: "Free Planning Poker vs Kollabe: comparação"
description: "O Kollabe é grátis e sem cadastro para 10 pessoas por sala e 4 reuniões por mês. O Free Planning Poker não tem esses limites. Cada fato tem data e link."
published: 2026-11-22
updated: 2026-12-16
checked: 2026-12-11
verdict: "O Free Planning Poker atende um time de até 30 pessoas que estima toda semana sem pagar e quer guardar o histórico; fique com o Kollabe se as estimativas precisam ir para o Jira, GitHub, Azure DevOps ou Linear e um plano pago for aceitável."
tool:
  name: "Kollabe"
  url: "https://kollabe.com/"
  origins:
    - "https://kollabe.com/"
facts:
  - topic: "Jogadores no plano grátis"
    claim: "Free: \"Team Members: Up to 10 participants\" na tabela comparativa, \"10 team members per room\" no card do plano."
    source: "https://kollabe.com/pricing"
    read: 2026-12-11
    ahead: us
    column: seats
    ours: "30 jogadores por sala."
  - topic: "Jogadores acima desse número"
    claim: "\"Our large team feature allows you to invite up to 500 users in a single room.\" A página não vincula esse recurso a nenhum plano. Os cards dos planos pagos listam \"Unlimited participants\" (Planning Poker Only) e \"Unlimited team members\" (Premium)."
    source: "https://kollabe.com/planning-poker"
    read: 2026-12-09
    ahead: them
    ours: "30 jogadores por sala, para todo mundo."
  - topic: "Reuniões por mês"
    claim: "Free: \"Planning Poker Meetings: Up to 4 per month\". Premium: \"Unlimited meetings\"."
    source: "https://kollabe.com/pricing"
    read: 2026-12-11
    ahead: us
    column: rounds
    ours: "Sem limite de salas ou de sessões."
  - topic: "Rodadas de votação"
    claim: "\"Voting Rounds: Unlimited\" tanto no Free quanto no Premium."
    source: "https://kollabe.com/pricing"
    read: 2026-12-09
    ahead: even
    ours: "Sem limite de rodadas."
  - topic: "Cadastro"
    claim: "Botão do plano grátis: \"Start Free\", \"No signup required\". \"Guests can join without needing to create an account.\""
    source: "https://kollabe.com/planning-poker"
    read: 2026-12-11
    ahead: even
    column: account
    ours: "Não existe conta."
  - topic: "Histórico de reuniões"
    claim: "Free: \"Meeting History: 7 days\". Premium: \"Unlimited\"."
    source: "https://kollabe.com/pricing"
    read: 2026-12-09
    ahead: us
    ours: "Cada rodada fica guardada junto com a sala."
  - topic: "Preço dos planos pagos"
    claim: "O \"Planning Poker Only\" custa \"$12.00\" \"per space / month\" (\"$120.00 Billed Annually\"). O Premium custa \"$29.00\" \"per space / month\" (\"$290.00 Billed Annually\")."
    source: "https://kollabe.com/pricing"
    read: 2026-12-09
    ahead: us
    ours: "Grátis. Não existe plano pago."
  - topic: "Integrações com trackers"
    claim: "Os cards dos planos Planning Poker Only e Premium listam \"Jira, GitHub, Azure DevOps & Linear\"."
    source: "https://kollabe.com/pricing"
    read: 2026-12-11
    ahead: them
    column: ahead
    ours: "Nenhuma integração com trackers no lançamento."
  - topic: "Estimativas de volta no tracker"
    claim: "\"Import your issues from Jira, GitHub, Azure DevOps, or Linear, and have the estimates automatically synced back.\""
    source: "https://kollabe.com/planning-poker"
    read: 2026-12-09
    ahead: them
    ours: "O resultado é copiado como Markdown ou exportado como CSV, manualmente."
  - topic: "Exportação e API"
    claim: "\"Data export\" aparece no Planning Poker Only. O Premium lista \"MCP server & public API access\"."
    source: "https://kollabe.com/pricing"
    read: 2026-12-09
    ahead: even
    ours: "O resumo da sessão pode ser copiado como Markdown e exportado como CSV, de graça. Sem API pública no lançamento."
  - topic: "Anúncios"
    claim: "\"Scale seamlessly with your team when you're ready, all without any ads.\" A frase não cita nenhum plano."
    source: "https://kollabe.com/planning-poker"
    read: 2026-12-11
    ahead: even
    column: ads
    ours: "Sem anúncios."
  - topic: "Cookies e rastreamento"
    claim: "\"We use persistent cookies.\" \"We partner with Microsoft Clarity and Microsoft Advertising to capture how you use and interact with our website through behavioral metrics, heatmaps, and session replay\"."
    source: "https://kollabe.com/privacy"
    read: 2026-12-11
    ahead: us
    column: cookies
    ours: "Não definimos cookies, e nenhum rastreador de terceiros é executado."
questions:
  - question: "O Kollabe é grátis?"
    answer: "Ele tem um plano grátis sem cadastro: até 10 participantes por sala, até 4 reuniões de planning poker por mês e 7 dias de histórico, conforme lido em 2026-12-09. Os planos pagos começam em US$ 12 por espaço por mês."
  - question: "O Kollabe limita as rodadas de votação?"
    answer: "Não, segundo a página de preços lida em 2026-12-09: ela lista rodadas de votação ilimitadas no plano grátis e no Premium."
---

## Onde o Kollabe é melhor

Ele se conecta ao seu tracker. Os planos pagos importam issues do Jira, GitHub, Azure DevOps e Linear e sincronizam as estimativas de volta, e o Premium ainda oferece uma API pública e um servidor MCP. Não temos nada disso no lançamento. O Kollabe também afirma que uma sala comporta até 500 usuários; a nossa vai até 30. Os planos pagos listam participantes e membros de time ilimitados, e a frase sobre os 500 usuários não cita nenhum plano, então pergunte antes de planejar uma sala grande contando com isso.

## Onde o Free Planning Poker é melhor

Cabe muito mais no plano grátis. O do Kollabe para em 10 jogadores e 4 reuniões de planning poker por mês, com 7 dias de histórico. Aqui a sala tem 30 lugares, o número de sessões não é limitado e o histórico permanece.

## Qual escolher

Escolha o Kollabe se as estimativas precisam ir para o Jira, GitHub, Azure DevOps ou Linear e um plano pago for aceitável. Escolha o Free Planning Poker para um time de até 30 pessoas que estima toda semana sem pagar nada e quer guardar o histórico.
