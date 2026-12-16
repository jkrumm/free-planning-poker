---
title: Ancoragem
description: "Ancoragem é o viés em que o primeiro número ouvido puxa as estimativas seguintes para perto dele; o Planning Poker esconde as cartas para evitá-la."
published: 2026-11-22
figure: voting
updated: 2026-12-16
guide: large-rooms
related: [planning-poker, re-vote]
---

Ancoragem é o viés em que um número ouvido logo no começo puxa as estimativas seguintes para perto dele, mesmo quando tem pouco a ver com a pergunta. Amos Tversky e Daniel Kahneman a descreveram em 1974. Em um dos estudos deles, as pessoas viam uma roda da fortuna parar no 10 ou no 65 e depois estimavam a porcentagem de países africanos nas Nações Unidas. O grupo que viu o 10 chutou 25% em média; o grupo que viu o 65 chutou 45%.

Reuniões de estimativa estão cheias de números assim. Alguém diz “essa é rapidinha, talvez um 3”, e todo mundo passa a pesar a própria resposta em relação ao 3. O Planning Poker evita isso fazendo cada pessoa escolher uma carta em segredo e revelar ao mesmo tempo, de modo que cada estimativa se forma antes de qualquer outra ficar visível. O mesmo vale para a conversa antes da votação: pergunte sobre escopo e risco, sem mencionar tamanho.

## Exemplo

Um time analisa uma história para incluir pagamento com cartão. Se a pessoa mais sênior abre com “uns 5”, as outras tendem a ficar perto do 5. Com as cartas escondidas, as mesmas cinco pessoas mostram 3, 5, 5, 8 e 13. O 13 é de alguém que sabe que o provedor de pagamento exige um novo webhook, e isso aparece antes de custar uma sprint.

## Na sala

O Free Planning Poker mantém cada voto no servidor até a revelação. Até lá, os outros lugares veem apenas que você votou, então nenhum valor chega antes da hora a outro navegador, nem mesmo na aba de rede. Uma sala com revelação automática vira as cartas depois de uma contagem curta, assim que o último jogador vota.

## Fontes

Lido em 2026-12-09.

- [Wikipedia: Anchoring effect](https://en.wikipedia.org/wiki/Anchoring_effect)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/planning-poker)
