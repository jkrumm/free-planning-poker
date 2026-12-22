---
title: "Story points ou horas?"
description: "Dimensione o backlog em story points, dê em horas as datas fixas e o trabalho faturável, e nunca converta um no outro com uma taxa fixa. Por quê, e o que fazer."
published: 2026-12-09
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: "Dá para converter story points em horas?"
    answer: "Não com uma taxa fixa, porque aí a estimativa depende de quem faz o trabalho. Para ter uma data, divida os pontos que faltam pelos pontos que o time conclui por sprint."
  - question: "O Scrum exige story points?"
    answer: "Não. O Guia do Scrum de 2020 não os menciona. Ele diz que os developers que farão o trabalho são responsáveis pelo dimensionamento e deixa a unidade por conta do time."
  - question: "Dois times podem comparar a velocidade?"
    answer: "Não. Cada time calibra a própria escala, então um 5 num time não é um 5 em outro. A velocidade de um time só diz algo sobre esse time."
  - question: "Dá para estimar em horas na sala?"
    answer: "Sim. Crie um baralho personalizado com os valores em horas que o seu time usa. Cada carta é um número, ou um nome curto com seu número, como 1d=8."
---

[Story points](/glossary/story-points) ou horas? Dimensione o backlog em story points. Use horas para uma tarefa que uma pessoa vai terminar nesta semana e sempre que dinheiro ou uma data fixa dependam da resposta. Nunca converta um no outro com uma taxa fixa.

## A diferença

| | Story points | Horas |
|-|-|-|
| A pergunta | Qual o tamanho disto perto daquilo? | Quanto tempo isto vai levar? |
| Depende de | A escala compartilhada do time | A pessoa que faz o trabalho |
| Interrupções | Com o tempo, absorvidas pela [velocidade](/glossary/velocity) | Muitas vezes ficam de fora |
| Serve para | [Sprint planning](/glossary/sprint-planning) e ordem do backlog | Prazos, orçamentos, trabalho faturável |

A tabela segue a [comparação da Atlassian](https://www.atlassian.com/agile/project-management/estimation).

## Pontos são um tamanho que o time compartilha

Um story point representa o esforço para concluir um item do backlog: a quantidade de trabalho, sua complexidade e o risco envolvido ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)). Esforço ainda leva tempo. O que um ponto não é: um número fixo de horas. Só as proporções importam: um 2 é o dobro do esforço de um 1, seja quem for que pegue.

Pense em dois desenvolvedores inventados que dimensionam três histórias. O mais novo precisa de mais horas em cada uma.

| História | Ana, horas | Ben, horas | Time, pontos |
|-|-|-|-|
| Formulário de login | 4 | 10 | 1 |
| Redefinição de senha | 8 | 20 | 2 |
| Login único (SSO) | 20 | 50 | 5 |

As horas deles nunca batem. A ordem bate: a redefinição é o dobro do formulário de login, e o login único, cinco vezes. É sobre essa ordem que o time pode votar.

Pontos não são mais precisos. Num experimento de 2022, 102 desenvolvedores profissionais foram divididos ao acaso para estimar as mesmas tarefas em pontos ou em horas de trabalho. Os pontos foram menos precisos e demoraram mais para sair ([Jørgensen e Escott](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)). A utilidade deles é o time conseguir declarar um tamanho em conjunto.

## Horas ficam dentro da história

Depois de dimensionada a história, quem a pega pode dividi-la em tarefas e planejá-las em horas para a semana. Esse plano confere se a história cabe no sprint. Ninguém o soma num total da história nem o divide em pontos. Se as tarefas somarem duas semanas, a história está grande demais.

## Por que uma taxa de conversão estraga tudo

"Um ponto são oito horas" parece inofensivo. Para um desenvolvedor rápido um ponto pode ser 2 horas, para um júnior, 8 ([Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). Uma taxa fixa faz a estimativa voltar a depender de quem faz o trabalho, e um gestor vai multiplicá-la até virar uma data.

## Datas vêm do histórico de vocês

Pontos viram data pela velocidade, os pontos que um time conclui num sprint. Divida o que falta pelo seu sprint recente mais rápido e pelo mais lento e informe os dois. Num exemplo inventado, restam 120 pontos e os sprints fizeram de 17 a 23, então a resposta é de seis a oito sprints. Reuniões e interrupções já estão dentro desse número.

A previsão se apoia no histórico de vocês, não na unidade. Um estudo com 55 projetos concluiu que contar histórias previa quase tão bem quanto somar pontos, com grande incerteza nos dois casos ([Little e Verhoef](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)). Se as pessoas ou as histórias de referência mudarem, meçam de novo.

## Quando usar horas

- **Alguém paga por hora.** Um cliente cobrado por tempo quer tempo.
- **A data é fixa.** Orçamentos, contratos com clientes e lançamentos com data marcada costumam pedir estimativas em tempo, num nível diferente do dimensionamento do sprint ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **Uma pessoa faz o trabalho.** Pontos existem para ligar ritmos diferentes, e aqui não há o que ligar.

Se quase toda história leva menos de um dia, pule a estimativa e conte o que o time termina por semana. O Scrum também não pede pontos: o [Guia do Scrum](https://scrumguides.org/scrum-guide.html) deixa a unidade com os developers que fazem o trabalho.

## Passando de horas para pontos

1. Escolham duas ou três histórias concluídas de que todos se lembram. Chamem a pequena de 2 e a grande de 8.
2. Estimem as histórias novas comparando com essas, não com o relógio.
3. Não publiquem uma tabela de conversão. As pessoas vão usá-la.
4. Meçam a velocidade por alguns sprints antes de prometer qualquer coisa com ela.

Ron Jeffries, que talvez tenha inventado os story points, aconselha abandonar estimativas que não trazem valor ao time ([Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)). Use isso como teste: cite uma decisão que mudou por causa de um valor em pontos. Se não conseguir, o problema não é a unidade.

## Na sala

Fibonacci é o baralho padrão. Um time que estima em horas pode criar o próprio, como `1 2 4 8 16 24 40`, com até 20 cartas. A sala não calcula velocidade nem converte unidades. O resumo lista cada tópico com o valor final, para copiar como Markdown ou exportar como CSV.

## Fontes

Lidas em 2026-12-22.

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [Jørgensen and Escott: Relative estimates of software development effort (2022)](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)
- [Little and Verhoef: To estimate or #NoEstimates (HICSS 2016)](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
