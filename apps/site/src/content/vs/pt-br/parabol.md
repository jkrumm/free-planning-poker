---
title: "Free Planning Poker vs Parabol Sprint Poker: comparação"
description: "O Parabol é uma suíte de reuniões com Jira, GitHub e GitLab, grátis para 2 times. O Free Planning Poker é só uma sala, sem cadastro. Fatos com data e link."
published: 2026-11-22
updated: 2026-12-21
checked: 2026-12-21
verdict: "O Free Planning Poker é estimativa rápida, sem configuração e sem cotas para contar; fique com o Parabol se as estimativas precisam ir para o Jira, GitHub ou GitLab, ou se o time quer retrospectivas na mesma ferramenta."
tool:
  name: "Parabol"
  url: "https://www.parabol.co/"
  origins:
    - "https://www.parabol.co/"
    - "https://raw.githubusercontent.com/ParabolInc/"
facts:
  - topic: "Limites do plano grátis"
    claim: "Starter: \"Free, for up to 2 teams\", \"Up to 10 Meetings per Month\", \"Unlimited Users\", \"30 Days of Meeting History\"."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-11
    ahead: us
    column: rounds
    ours: "Sem limite de salas, sessões ou rodadas, e sem limite de dias para uma sala ser mantida."
  - topic: "Preço do plano pago"
    claim: "Team: \"$8 per active user per month\"."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-09
    ahead: us
    ours: "Grátis. Não existe plano pago."
  - topic: "Integrações"
    claim: "\"All features available on the free plan, including integrations.\" \"Search for stories or issues from Jira, GitHub and GitLab\", e \"Estimates automatically sync back to the backlog tool they were pulled from\", para o campo no Jira ou para o comentário ou a label no GitHub ou GitLab, à sua escolha."
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-11
    ahead: them
    column: ahead
    ours: "Nenhuma integração com trackers no lançamento. A fila de tópicos aceita uma lista colada ou uma exportação CSV."
  - topic: "Escalas"
    claim: "Escalas prontas para \"the Fibonacci sequence, 5 fingers and t-shirt sizes\", todas com uma carta Question e uma carta Pass, escalas personalizadas e formatos com várias dimensões, como WSJF."
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-09
    ahead: them
    ours: "Fibonacci, Fibonacci modificado, tamanhos de camiseta, potências de dois e valores personalizados, com \"?\" para abstenção."
  - topic: "Resumo da sessão"
    claim: "\"An automated summary of your meeting when it's over, including each story, the final estimate for that story, the total story points estimated and the team's velocity\", que pode ser compartilhado ou exportado \"as a CSV\"."
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-09
    ahead: even
    ours: "O resumo lista cada tópico com o valor final, a dispersão, as rodadas e a duração. Ele pode ser copiado como Markdown e exportado como CSV."
  - topic: "Além da estimativa"
    claim: "Os planos listam resumos de retrospectivas, verificações \"Team Health\" e resumos de reunião feitos por IA, além do Sprint Poker."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-09
    ahead: them
    ours: "Somente estimativa. Quadros de retrospectiva não estão nos planos."
  - topic: "Licença"
    claim: "\"Business Source License 1.1\", que \"is not an Open Source license\"; cada versão passa para a \"GNU Affero General Public License, Version 3.0\" quatro anos depois de publicada. \"Additional Use Grant: None\"."
    source: "https://raw.githubusercontent.com/ParabolInc/parabol/master/LICENSE"
    read: 2026-12-09
    ahead: us
    ours: "AGPL-3.0."
  - topic: "Como o Parabol se descreve"
    claim: "A tabela de planos lista \"Open Source & Fully Auditable Code\" na seção Security."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-09
    ahead: even
    ours: "AGPL-3.0, com o repositório público."
  - topic: "Cadastro"
    claim: "Os botões \"Try Sprint Poker for Free\" e \"Get Parabol for Free\" levam à página de criação de conta."
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-11
    ahead: us
    column: account
    ours: "Não existe conta."
  - topic: "Anúncios"
    claim: "Uma visita em 2026-12-21 não encontrou anúncios no site nem na página de login. Seus rastreadores (Google Tag Manager, Google Analytics, DoubleClick) exibem os próprios anúncios em outros sites, como diz a política de privacidade. Uma reunião exige conta e não foi aberta."
    source: "https://www.parabol.co/privacy/"
    read: 2026-12-21
    ahead: even
    column: ads
    ours: "Sem anúncios."
  - topic: "Cookies e rastreamento"
    claim: "\"Do we use 'cookies'? Yes.\" \"We do allow third-party behavioral tracking.\""
    source: "https://www.parabol.co/privacy/"
    read: 2026-12-11
    ahead: us
    column: cookies
    ours: "Não definimos cookies, e nenhum rastreador de terceiros é executado."
  - topic: "Jogadores no plano grátis"
    claim: "\"Unlimited Users\". A página conta os usuários de um time, não as pessoas em uma reunião."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-11
    ahead: even
    column: seats
    ours: "30 jogadores por sala."
questions:
  - question: "O Parabol Sprint Poker é grátis?"
    answer: "O plano Starter é grátis para até 2 times, com até 10 reuniões por mês e 30 dias de histórico, conforme lido em 2026-12-09. O plano Team custa US$ 8 por usuário ativo por mês."
  - question: "O Parabol é código aberto?"
    answer: "O repositório está sob a Business Source License 1.1, que o próprio arquivo diz não ser uma licença Open Source. Cada versão passa para a AGPL-3.0 quatro anos depois de publicada."
---

## Onde o Parabol é melhor

É uma suíte completa. O Sprint Poker puxa histórias do Jira, GitHub e GitLab já no plano grátis e grava a estimativa de volta na issue. Ele acrescenta uma segunda dimensão à escala, para o time pontuar valor e esforço no WSJF. Também faz retrospectivas e verificações de saúde do time. O Free Planning Poker faz apenas estimativa, e nada disso no lançamento.

## Onde o Free Planning Poker é melhor

É uma sala e nada mais. O plano grátis do Parabol para em 2 times, 10 reuniões por mês e 30 dias de histórico, e o próximo passo custa US$ 8 por usuário ativo por mês. Aqui não existe plano que você vá estourar. A licença do Parabol é a Business Source 1.1, que o próprio arquivo diz não ser de código aberto até que cada versão passe para a AGPL-3.0, quatro anos depois; a nossa já é AGPL-3.0. E no Free Planning Poker não há conta para criar.

## Qual escolher

Escolha o Parabol se as estimativas precisam ir para o Jira, GitHub ou GitLab, ou se o time quer retrospectivas na mesma ferramenta. Escolha o Free Planning Poker para uma estimativa rápida, sem configuração e sem cotas para contar.
