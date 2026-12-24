---
title: Qual método de estimativa usar?
heading: "Planning poker ou outro método de estimativa: qual usar?"
description: "Planning poker, estimativa por afinidade, Magic Estimation, tamanhos de camiseta e Wideband Delphi: backlog, grupo, tempo, resultado e passos."
published: 2026-12-23
updated: 2026-12-23
draft: false
questions:
  - question: "Qual método é o mais rápido para um backlog grande?"
    answer: "Magic Estimation e a estimativa por afinidade passam por muitos itens em uma reunião, porque todos posicionam em silêncio e depois só discutem alguns."
  - question: "Dá para combinar planning poker com outro método?"
    answer: "Sim. Dê um tamanho aproximado a todo o backlog com afinidade ou Magic Estimation e use planning poker nos itens próximos, polêmicos, surpreendentemente grandes ou importantes."
  - question: "Tamanhos de camiseta são um método diferente do planning poker?"
    answer: "Não necessariamente. Dá para separar itens por tamanho sem cartas, e os tamanhos também são um baralho para jogar planning poker."
---

Qual método de estimativa um time deve usar? Use [planning poker](/glossary/planning-poker) para poucos itens que precisam de conversa. Troque quando o backlog, o grupo, o tempo ou o resultado que você precisa pedirem um de outros quatro: estimativa por afinidade quando há itens demais para ver um a um, Magic Estimation para um primeiro número em 100 ou mais numa reunião curta, tamanhos de camiseta para um time novo em estimativa relativa e Wideband Delphi para uma lista de tarefas e uma faixa antes de aprovar um projeto.

|Método|Backlog; grupo|Tempo; resultado|
|-|-|-|
|Planning poker|Poucos itens que pedem conversa; quem faz o trabalho|Meta de cerca de 20 itens por hora; story points|
|Estimativa por afinidade|Demais para ver um a um; quem faz o trabalho|Cerca de 60 itens por hora, às vezes mais de 100; pontos aproximados e uma lista para discutir|
|Magic Estimation|100 a 200 itens; o time, com o Product Owner observando|10 a 15 minutos anunciados; um lugar na escala para cada história|
|Tamanhos de camiseta|Uma primeira passada; sem número|Sem número; tamanhos como S, M e L|
|Wideband Delphi|Até várias dezenas de tarefas; moderação, gerência de projeto, 2 a 4 estimadores|Várias reuniões mais preparação; lista de tarefas e uma faixa em horas|

Cada número tem sua fonte na seção do método.

## Estimativa por afinidade

Na estimativa por afinidade, quem faz o trabalho organiza os itens sob valores de story points, quase sempre em silêncio ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation), a fonte desta seção).

1. Coloque os valores de story points em colunas, do menor para o maior.
2. Alguém lê um item rapidamente.
3. Um estimador o coloca sob um valor sem falar.
4. Os outros podem movê-lo uma vez, em silêncio.
5. Se alguém quiser movê-lo uma segunda vez, ele vai para a pilha de discussão.
6. Estime essa pilha com planning poker.

Prefira-a ao planning poker quando há itens demais para estimar um a um. Um time costuma fazer cerca de 60 itens por hora, às vezes mais de 100, contra uma meta de referência de cerca de 20 com planning poker. Você ganha pontos aproximados e uma lista de itens que pedem atenção. O custo é pouca conversa, e as estimativas costumam ser menos precisas.

## Magic Estimation

No Magic Estimation todos colocam histórias numa escala em paralelo. Boris Gloger desenvolveu o método a partir da ideia de estimativa por afinidade de Lowell Lindstrom. Estes passos vêm do livro de Gloger, citado em [borisgloger.com](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0) (em alemão).

1. O Product Owner prepara as histórias e as distribui por igual.
2. Monte a escala.
3. Em silêncio e sem gestos, todos colocam as próprias histórias na escala ao mesmo tempo.
4. Depois cada um move as histórias alheias de que discorda, quantas vezes for preciso.
5. O Product Owner marca as histórias que não param de pular, porque precisam de esclarecimento.
6. Termina quando ninguém move mais nada.

Prefira-o ao planning poker quando um backlog inteiro de 100 itens ou mais precisa de um primeiro número numa reunião curta. No [relato de David Campey](https://campey.blogspot.com/2010/09/magic-estimation.html) sobre uma sessão do próprio Gloger, Gloger anunciou de 10 a 15 minutos para 100 a 200 itens. O custo é que ninguém explica nada enquanto roda.

## Tamanhos de camiseta

Com [tamanhos de camiseta](/glossary/t-shirt-sizing), o time marca os itens como S, M, L e assim por diante, comparando-os ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)). Os passos seguem o [TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/).

1. Combinem um item pequeno e um grande de referência.
2. Deem um tamanho a cada item.
3. Discutam os itens em que há divergência.

Prefira-os ao planning poker quando o time é novo em estimativa relativa. O custo é que tamanhos não se somam, e o XL de uma pessoa não é o de outra. Os times contornam isso colocando números por trás, por exemplo M = 5 e L = 10, e depois passam para os números. Os tamanhos também servem como baralho no planning poker.

## Wideband Delphi

O Wideband Delphi estima tarefas em horas ao longo de várias rodadas anônimas com um moderador. Barry Boehm e colegas o desenvolveram a partir do método Delphi no começo dos anos 1970. Esta seção segue Karl Wiegers em três partes: [quem participa](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/), [as rodadas](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/) e [os resultados](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/).

1. Moderador, gerente de projeto e mais dois a quatro estimadores se reúnem para o início.
2. Cada estimador lista sozinho as tarefas e as estima em horas.
3. Na reunião de estimativa, o moderador mostra os valores num gráfico anônimo e cada um revisa o seu em silêncio ao longo de várias rodadas.
4. Para-se depois de quatro rodadas, após cerca de duas horas, quando os valores estão próximos o bastante ou quando ninguém muda.
5. Juntem as tarefas e revisem tudo em mais uma reunião.

Prefira-o ao planning poker quando um projeto precisa de uma lista de tarefas e de uma faixa antes da aprovação, e pessoas influentes não devem conduzir o número. Você ganha uma lista de tarefas, premissas e uma faixa em horas: a média é o caso planejado, o menor valor o melhor e o maior o pior. Funciona para até várias dezenas de tarefas. O custo são várias reuniões mais a preparação.

## Outras técnicas

Seguem a [lista da Parabol](https://www.parabol.co/blog/agile-estimation-techniques/).

- **Estimativa de três pontos.** Peça um valor otimista (O), o mais provável (M) e um pessimista (P). A média triangular é (O + M + P) / 3, a média beta é (O + 4M + P) / 6.
- **Votação por pontos.** Cada pessoa coloca pontos nas histórias, mais pontos para mais esforço. Esconda os votos até todos terminarem, senão os primeiros pontos ancoram os demais.
- **Sistema de baldes.** Um backlog grande é separado em baldes de tamanho parecido.
- **#NoEstimates.** Deixe de estimar tamanhos e preveja a partir do trabalho concluído: [por que ainda estimar?](/blog/why-still-estimate)

## Quando o planning poker é a escolha

No planning poker cada um escolhe uma carta em segredo, todos viram juntos e o time discute só as divergências. [James Grenning o descreveu em 2002](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf): a maioria das histórias levava cerca de um minuto, e sem discussão, alertou Grenning, as estimativas podem perder o sentido.

É a melhor escolha quando os itens merecem uma discussão cuidadosa ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)). Dá para combinar: primeiro afinidade ou Magic Estimation, depois planning poker nos itens próximos, polêmicos, surpreendentemente grandes ou importantes.

## Fontes

Consultadas em 23/12/2026.

- [James Grenning: Planning Poker (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software: Affinity Estimation](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)
- [Mountain Goat Software: Estimating with Tee Shirt Sizes](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [borisgloger: Dynamic Magic Estimation (em alemão)](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0)
- [Parabol: 12 agile estimation techniques](https://www.parabol.co/blog/agile-estimation-techniques/) (lido em 24/12/2026)
- [David Campey: Magic Estimation](https://campey.blogspot.com/2010/09/magic-estimation.html)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 1](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 2](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 3](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/)
