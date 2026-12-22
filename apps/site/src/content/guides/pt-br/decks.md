---
title: Qual baralho de Planning Poker o time deve usar?
description: "Fibonacci, Fibonacci modificada, tamanhos de camiseta, potências de dois ou cartas próprias: quando usar cada baralho no Free Planning Poker."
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
  - question: O que significa a carta ??
    answer: "Na sala, ela é uma abstenção. Combine um significado com o time antes da primeira rodada: veja a seção sobre a carta ? e a carta de pausa."
  - question: O time pode usar os próprios valores?
    answer: "Sim, a sala aceita valores personalizados. Mantenha a lista curta e garanta que todos saibam dizer o que o menor e o maior valor representam."
---

Com qual baralho o time deve estimar? Use [Fibonacci](/glossary/fibonacci-sequence) até ter um motivo para mudar. Use [tamanhos de camiseta](/glossary/t-shirt-sizing) quando precisar de uma passada rápida e aproximada em um trabalho que ninguém dimensionou, e passe para números nas histórias com que vocês vão se comprometer.

## Os baralhos da sala

O Free Planning Poker tem cinco tipos de baralho:

| Baralho | O que é |
|-|-|
| Fibonacci | O padrão |
| Fibonacci modificada | Uma variação da Fibonacci |
| Camiseta | Tamanhos em vez de números |
| Potências de dois | Cada valor é o dobro do anterior |
| Personalizado | Valores definidos pelo time |

Três fatos sobre todos eles:

- Todo baralho tem uma carta `?` e uma carta de pausa.
- Toda carta tem um número por trás do rótulo, e os tamanhos de camiseta correspondem aos números de Fibonacci. É assim que o histórico e as estatísticas do time se comparam entre baralhos.
- A revelação mede a distância entre duas cartas em posições do baralho, não em números. As mesmas regras de consenso e quase consenso valem para tamanhos de camiseta e para números.

## Qual baralho para qual trabalho

**Fibonacci.** Os intervalos entre os números crescem, assim como a incerteza do trabalho: a diferença entre 1 e 2 é pequena, o salto de 13 para 21 é grande. Um time que não pode jogar um 6 ou um 7 não discute a diferença e escolhe 5 ou 8 ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Dobrar prometeria precisão demais: uma tarefa com cerca do dobro do esforço de um 5 é um pouco menos que o dobro (8) ou um pouco mais (13), e "exatamente o dobro" daria uma precisão enganosa ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

**Fibonacci modificada.** A Mountain Goat Software descreve um baralho típico como 0, 1, 2, 3, 5, 8, 13, 20, 40 e 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Depois do 13, os valores são arredondados: um time que joga 21 alega mais precisão do que a estimativa de um item tão grande tem ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Use quando houver itens grandes na sessão.

**Tamanhos de camiseta.** A TeamRetro é direta: o T-shirt sizing serve para dar forma e ganhar velocidade, não para o compromisso da sprint ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Recorra a ele quando o trabalho ainda é cru: um backlog que ninguém dimensionou, um roadmap, uma primeira triagem para achar os itens claramente grandes demais. Combinem antes um item pequeno e um grande de referência, ou os tamanhos se deslocam com o tempo. A TeamRetro também lembra que tamanhos não se somam (um P mais um M não dá um G), então não geram [velocidade](/glossary/velocity), como os story points geram. Reestime com números as histórias de curto prazo.

**Potências de dois.** A Wikipedia lista, ao lado da Fibonacci, baralhos com uma razão fixa entre os valores, como 1, 2, 4, 8 ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Têm os mesmos intervalos largos e uma subida mais íngreme. A mesma página defende a Fibonacci em vez da simples duplicação, então escolha potências de dois por um motivo que o time saiba explicar.

**Valores personalizados.** A sala aceita os valores que você definir. Seja qual for a escolha, o time precisa da mesma noção do que cada valor representa. A Atlassian sugere um teste: pegue as últimas cinco histórias entregues com o mesmo valor e discutam se o esforço foi parecido ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## A carta ? e a carta de pausa

A Mountain Goat Software lê as cartas assim ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)):

- Ponto de interrogação: "Não entendo isso o suficiente para estimar."
- Um valor muito alto ou uma carta de infinito: "isso é grande demais para ser estimado de forma útil agora."
- Carta de café: o time precisa de uma pausa.

Na sala, a carta `?` é uma abstenção, e todo baralho tem uma carta de pausa. Decidam em time o que um `?` dispara: uma pergunta de esclarecimento ao product owner é uma resposta comum.

## Fontes

Lido em 2026-11-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
