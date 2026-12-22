---
title: "Qual baralho de Planning Poker o time deve usar?"
description: "Fibonacci, Fibonacci modificada, tamanhos de camiseta, potências de dois ou cartas próprias: quando usar cada baralho e como eles se relacionam."
published: 2026-11-22
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: "Com qual baralho um time novo deve começar?"
    answer: "Com Fibonacci, o padrão da sala. Troque de baralho quando o trabalho pedir, por exemplo para tamanhos de camiseta numa primeira passada rápida pelo backlog."
  - question: "Por que não usar todos os números de 1 a 13?"
    answer: "Porque aí o time discute diferenças pequenas que não importam para o planejamento. A Atlassian descreve os intervalos dos números de Fibonacci como o remédio: a escolha fica entre 5 e 8, o que mantém o time olhando o todo."
  - question: "O time pode passar de tamanhos de camiseta para números?"
    answer: "Sim. Na sala, cada carta carrega um número por trás do rótulo, e os tamanhos correspondem aos números de Fibonacci, então o histórico e as estatísticas se comparam entre baralhos. Trate o número atribuído como uma faixa aproximada e vote de novo com números nas histórias que vocês vão assumir."
  - question: "O que significa a carta ??"
    answer: "Na sala, é uma abstenção. Combinem um único significado antes da primeira rodada: veja a seção sobre a carta ? e a carta de pausa."
  - question: "O time pode usar valores próprios?"
    answer: "Sim, a sala aceita valores personalizados. Mantenha a lista curta e garanta que todos saibam o que representam o menor e o maior valor."
---

Com qual baralho seu time deve estimar? Use [Fibonacci](/glossary/fibonacci-sequence) até ter um motivo para mudar. Use [tamanhos de camiseta](/glossary/t-shirt-sizing) para uma passada geral por um trabalho que ninguém dimensionou e troque para números nas histórias que vocês vão assumir.

## Os baralhos da sala

| Baralho | O que é |
|-|-|
| Fibonacci | O padrão |
| Fibonacci modificada | Uma variação de Fibonacci |
| Tamanhos de camiseta | Tamanhos em vez de números |
| Potências de dois | Cada valor é o dobro do anterior |
| Personalizado | Valores definidos pelo time |

Todo baralho tem uma carta `?` e uma carta de pausa. Toda carta também carrega um número, e os tamanhos de camiseta correspondem aos números de Fibonacci, então o histórico se compara entre baralhos. Na revelação, a distância entre duas cartas é medida em posições do baralho, por isso o consenso funciona igual para tamanhos e números.

## Qual baralho para qual trabalho

**Fibonacci.** Os intervalos crescem junto com a incerteza: 1 e 2 são próximos, 13 e 21 são distantes. Sem um 6 ou um 7, ninguém discute essa diferença ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Simplesmente dobrar sugeriria precisão demais ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

**Fibonacci modificada.** Uma versão comum é 0, 1, 2, 3, 5, 8, 13, 20, 40 e 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Acima de 13 os valores são arredondados, porque uma história grande não pode ser estimada com tanta precisão ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Use quando histórias grandes entrarem na sessão.

**Tamanhos de camiseta.** Servem para forma e velocidade, não para o compromisso da sprint ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Recorra a eles num backlog sem tamanho, num roadmap ou numa primeira passada por histórias claramente grandes demais. Combinem antes uma referência pequena e uma grande. Tamanhos não se somam, então reestime com números as histórias próximas se quiser [velocidade](/glossary/velocity).

**Potências de dois.** A Wikipedia cita baralhos como 1, 2, 4, 8 ao lado de Fibonacci ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Eles sobem mais rápido. Escolha-os por um motivo que seu time saiba explicar.

**Valores próprios.** Todos precisam ter a mesma ideia do que cada valor representa. Para conferir, puxem as cinco últimas histórias entregues com um mesmo valor e discutam se o esforço foi parecido ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## A carta ? e a carta de pausa

A carta `?` significa “não entendo isso bem o bastante para estimar”. Na sala, é uma abstenção. Uma carta de café significa que o time precisa de uma pausa. Decidam antes da primeira rodada o que um `?` dispara: uma pergunta de esclarecimento ao product owner é uma resposta comum. Um valor muito grande diz que a história é grande demais para estimar, então dividam ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Escolha um baralho para a próxima sessão e fique com ele até que uma história real não caiba nele.

## Fontes

Lidas em 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
