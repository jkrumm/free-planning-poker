---
title: O time deve estimar em story points ou em horas?
description: "Dimensione o backlog em story points, cote datas fixas e trabalho faturável em horas sem nunca converter por taxa fixa. Entenda o porquê e o que fazer."
published: 2026-12-09
figure: result
updated: 2026-12-16
questions:
  - question: Dá para converter story points em horas?
    answer: "Não por uma taxa fixa. A Mountain Goat Software considera má ideia equiparar um ponto a um número definido de horas, porque a estimativa passa a depender de quem faz o trabalho. Para chegar a uma data, divida os pontos restantes pelos pontos que o time conclui por sprint."
  - question: O Scrum exige story points?
    answer: "Não. O Scrum Guide de 2020 não os menciona. Ele diz que os developers que farão o trabalho são responsáveis pelo dimensionamento e deixa a unidade a critério do time."
  - question: Dois times podem comparar suas velocidades?
    answer: "Não. Cada time calibra a própria escala, então um 5 em um time não é um 5 em outro. A velocidade de um time só diz algo sobre aquele time."
  - question: A sala permite estimar em horas?
    answer: "Sim. Monte um baralho personalizado com os valores em horas que o time usa. Cada carta é um número ou um nome curto com seu número, como 1d=8."
---

O time deve estimar em story points ou em horas? Dimensione o backlog e planeje as sprints em story points. Use horas quando dinheiro ou uma data dependem da resposta: um ticket faturável, um orçamento de preço fechado, um lançamento. Não converta um no outro por uma taxa fixa.

## A diferença

| | Story points | Horas |
|-|-|-|
| A pergunta | Qual o tamanho disto perto daquilo? | Quanto tempo vai levar? |
| Depende de | A escala compartilhada do time | Quem faz o trabalho |
| Reuniões e interrupções | Absorvidas pela velocidade com o tempo | Muitas vezes ficam de fora |
| Serve para | Planejamento de sprint e ordem do backlog | Prazos fixos, orçamentos, trabalho faturável |

Tabela baseada na [comparação da Atlassian](https://www.atlassian.com/agile/project-management/estimation).

## Story point é esforço, não relógio

A Mountain Goat Software define story points como uma unidade para o esforço total necessário para implementar por completo um item do backlog. Três coisas entram nesse esforço: o volume de trabalho, a complexidade e o risco ou a incerteza envolvidos ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)).

Os pontos não estão desligados do tempo. A mesma página diz que esforço é uma questão de tempo, de quanto algo vai demorar para ficar pronto. O que um ponto não é: um número *fixo* de horas. Só as proporções importam: uma história 2 tem o dobro do esforço de uma história 1, seja quem for o responsável.

Um dev sênior e um recém-chegado podem discutir para sempre quantas horas uma tarefa leva, porque cada um leva um tempo diferente. Mas podem concordar que ela tem mais ou menos o dobro do tamanho da tela de login que os dois conhecem.

## Por que uma taxa de conversão estraga tudo

"Um ponto são oito horas" parece inofensivo. A Mountain Goat Software chama isso de erro: para um desenvolvedor rápido, um ponto pode ser 2 horas, para um júnior, 8, e para o time como um todo, 3,2 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). Quando um ponto passa a valer um número de horas, a estimativa volta a depender de quem faz o trabalho, e os pontos viram só horas com um arredondamento a mais.

Também convida a contas que os números não sustentam. Um gestor soma os pontos, multiplica pela taxa e escreve uma data em um plano. A relação entre pontos e horas é uma dispersão de valores, não um fator único.

## O Scrum não pede nenhum dos dois

O [Scrum Guide](https://scrumguides.org/scrum-guide.html) não menciona story points. Ele diz que os developers que farão o trabalho são responsáveis pelo dimensionamento. Também descreve a quebra dos itens selecionados em itens de trabalho de um dia ou menos durante a Sprint Planning. Isso é um jeito de planejar o trabalho, não uma regra sobre a unidade em que se estima o backlog.

## Quando a hora é a melhor unidade

- **Alguém paga por hora.** Um cliente cobrado por tempo quer tempo.
- **A data é fixa.** A Atlassian cita orçamentos, contratos com clientes e lançamentos com data marcada como casos que costumam pedir estimativas em tempo, em um nível diferente do dimensionamento de sprint a sprint ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **Uma pessoa faz o trabalho.** A estimativa em pontos existe para conciliar ritmos diferentes. Com um só desenvolvedor, não há o que conciliar.

Se quase todo item leva menos de um dia, pule a estimativa e conte os itens concluídos por semana.

## Como tirar uma data dos pontos

Horas tentam porque parecem uma data. Os pontos também dão uma, pela velocidade: os pontos que o time conclui em uma sprint.

Faltam 120 pontos e as três últimas sprints concluíram 28, 34 e 31. A média é 31, o que dá cerca de quatro sprints. A resposta honesta é um intervalo: 3,5 sprints no melhor ritmo e 4,3 no pior, ou seja, "de quatro a cinco". Reuniões e interrupções já estão nesse número, porque a velocidade é o que foi concluído apesar delas.

Isso exige escala estável. Se mudarem as pessoas ou as histórias de referência, meça de novo antes de prometer uma data.

## A objeção que vale ouvir

Ron Jeffries escreve que talvez tenha inventado os story points e que, se foi ele, hoje lamenta. No XP, os times primeiro estimavam histórias em tempo, depois em "dias ideais", que levavam cerca de três dias reais cada, e então passaram a chamar esses dias de pontos. Lamenta o mau uso: prever "quando vamos terminar" com eles é, na melhor das hipóteses, fraco, e comparar times pela velocidade faz mal. Seu conselho é abandonar as estimativas que não geram valor para o time ([Ron Jeffries](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)).

Teste: se o time consegue citar uma decisão que mudou por causa de um valor em pontos, fique com os pontos. Se não, a unidade não é o seu problema.

## Como levar um time das horas para os pontos

1. Escolham duas ou três histórias concluídas de que todos se lembram. Chamem a pequena de 2 e a grande de 8.
2. Estimem as novas histórias contra essas, não contra o relógio. A pergunta é "é maior que a tela de login?".
3. Não publiquem uma tabela de conversão. Vão usá-la.
4. Acompanhem a velocidade por algumas sprints antes de prometer algo com base nela.
5. Deixem as horas onde são devidas: contratos, faturamento, um plano de lançamento.

## No Free Planning Poker

O baralho padrão da sala é o Fibonacci, com Fibonacci modificada, tamanhos de camiseta e potências de dois ao lado. Se o time estima em horas, monte um baralho personalizado, como `1 2 4 8 16 24 40`. Um baralho personalizado aceita até 20 cartas, cada uma um número ou um nome curto com seu número.

Toda carta tem um número por trás, e a sala mede a distância entre dois votos em posições do baralho, não nos números. Consenso e quase consenso funcionam igual, quer as cartas digam horas, pontos ou tamanhos.

A sala não calcula velocidade nem converte unidades. No fim, o resumo lista cada tópico com o valor final, para copiar como Markdown ou exportar como CSV e levar para o seu tracker.

## Fontes

Lido em 2026-12-09.

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
