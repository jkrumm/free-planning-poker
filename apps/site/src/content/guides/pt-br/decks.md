---
title: "Cartas de planning poker: qual usar?"
description: "Fibonacci, modificada, tamanhos de camiseta, potências de dois ou cartas próprias: quando usar cada baralho."
published: 2026-11-22
figure: result
updated: 2026-12-22
questions:
  - question: Com qual baralho um time novo deve começar?
    answer: "Fibonacci, o padrão da sala. Troque de baralho quando o trabalho pedir, por exemplo para tamanhos de camiseta em uma primeira passada pelo backlog."
  - question: Por que não usar todos os números de 1 a 13?
    answer: "Porque aí o time discute diferenças pequenas que não importam para o planejamento. A Atlassian descreve os intervalos dos números de Fibonacci como o remédio: a escolha fica entre 5 e 8, o que mantém o time olhando para o todo."
  - question: O time pode passar de tamanhos de camiseta para números?
    answer: "Sim. Na sala, toda carta tem um número por trás do rótulo, e os tamanhos de camiseta correspondem aos números de Fibonacci, então histórico e estatísticas se comparam entre baralhos. Trate o número correspondente como uma faixa aproximada e vote de novo, com números, nas histórias com que vocês vão se comprometer."
  - question: O que significa a carta “?”?
    answer: "Na sala, ela é uma abstenção. Combine um significado com o time antes da primeira rodada: veja a seção sobre a carta ? e a carta de pausa."
  - question: O time pode usar os próprios valores?
    answer: "Sim, a sala aceita valores personalizados. Mantenha a lista curta e garanta que todos saibam dizer o que o menor e o maior valor representam."
---

Com qual baralho o time deve estimar? Use [Fibonacci](/glossary/fibonacci-sequence) até ter um motivo para mudar. Use [tamanhos de camiseta](/glossary/t-shirt-sizing) para uma passada aproximada em um trabalho que ninguém dimensionou, e passe para números nas histórias com que vocês vão se comprometer.

## Os baralhos da sala

| Baralho | O que é |
|-|-|
| Fibonacci | O padrão |
| Fibonacci modificada | Uma variação da Fibonacci |
| Camiseta | Tamanhos em vez de números |
| Potências de dois | Cada valor é o dobro do anterior |
| Personalizado | Valores definidos pelo time |

Todo baralho tem uma carta `?` e uma carta de pausa. Toda carta também carrega um número, e os tamanhos de camiseta correspondem aos números de Fibonacci, então o histórico se compara entre baralhos. A revelação mede a distância entre duas cartas em posições do baralho, então o consenso funciona do mesmo jeito para tamanhos e números.

Vão jogar em volta de uma mesa? [Imprima as cartas](/guides/printable-cards).

## Qual baralho para qual trabalho

**Fibonacci.** Os intervalos crescem junto com a incerteza: 1 e 2 estão próximos, 13 e 21 estão muito distantes. Sem um 6 ou um 7, ninguém discute essa diferença ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Simplesmente dobrar os valores sugeriria precisão demais ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

**Fibonacci modificada.** Uma versão típica é 0, 1, 2, 3, 5, 8, 13, 20, 40 e 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Depois do 13, os valores são arredondados, porque uma história grande não pode ser estimada com tanta precisão ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Use quando houver histórias grandes na sessão.

**Tamanhos de camiseta.** Eles servem para ter rapidamente uma noção do tamanho do trabalho, não para o compromisso da sprint ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Recorra a eles para um backlog sem estimativas, um roadmap ou uma primeira passada em busca de histórias claramente grandes demais. Combinem antes uma referência pequena e uma grande. Tamanhos não se somam, então reestimem com números as histórias de curto prazo se quiserem [velocity](/glossary/velocity).

**Potências de dois.** A Wikipedia lista baralhos como 1, 2, 4, 8 ao lado da Fibonacci ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Eles sobem mais rápido. Escolha um deles por um motivo que o time saiba explicar.

**Valores personalizados.** Todos precisam da mesma noção do que cada valor representa. Para conferir, peguem as últimas cinco histórias entregues com o mesmo valor e discutam se o esforço foi parecido ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## A carta ? e a carta de pausa

A carta `?` significa "Não entendo isso o suficiente para estimar". Na sala, ela é uma abstenção. Uma carta de café significa que o time precisa de uma pausa. Decidam antes da primeira rodada o que um `?` dispara: uma pergunta de esclarecimento ao product owner é uma resposta comum. Um valor muito alto diz que a história é grande demais para ser estimada, então dividam-na ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Escolham um baralho para a próxima sessão e mantenham até aparecer uma história real que não caiba nele.

## Fontes

Consultadas em 22/12/2026.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
