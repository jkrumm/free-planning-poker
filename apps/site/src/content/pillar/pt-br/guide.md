---
title: "Planning poker: como funciona"
heading: "Planning poker: como funciona e como jogar"
description: "Como funciona o planning poker: a rodada passo a passo, baralhos, story points, dispersão, times remotos e grandes e os erros a evitar."
published: 2026-11-22
updated: 2026-12-22
questions:
  - question: "O que é planning poker?"
    answer: "Um jeito de o time estimar o trabalho em conjunto. Cada um escolhe uma carta em segredo, todas as cartas viram ao mesmo tempo, e quem jogou a mais baixa e a mais alta explica antes de o time votar de novo."
  - question: "Por que as cartas seguem a sequência de Fibonacci?"
    answer: "Os intervalos crescem com o tamanho do trabalho, assim como a incerteza. Ninguém precisa escolher entre 6 e 7."
  - question: "O que fazer quando os votos ficam muito distantes?"
    answer: "Peça à carta mais baixa e à mais alta que expliquem e votem de novo. Depois de três rodadas, esclareçam a história ou a dividam."
  - question: "Quando uma história é grande demais para estimar?"
    answer: "Quando ninguém sabe dizer o que é estar pronta, ou quando ela não cabe em uma sprint. Quebrem-na e estimem as partes."
  - question: "Todos precisam de uma conta para estimar?"
    answer: "No Free Planning Poker, não. Abra uma sala e compartilhe o link. Também não há aviso de cookies."
---

## Experimente uma rodada

Planning poker, também chamado de scrum poker, é um jeito de o time estimar o trabalho em conjunto. A história nesta mesa é “Checkout: pagar com um cartão salvo”. Mara, Pål e Friederike-Charlotte, chamada de Friederike, já colocaram uma carta. Escolha a sua.

<!-- stage:try -->

Nas nossas salas, metade das rodadas chega à revelação em até {{median}} segundos.

## Como é uma rodada

Aqui está a mesma história com o time inteiro, de sete pessoas.

### Uma história na mesa

O product owner lê a história em voz alta e diz por que os clientes a querem. O time pergunta até todo mundo saber o que significa pronto.

### Cada um escolhe em segredo

Sete pessoas estimam, porque são [quem vai fazer o trabalho](https://scrumguides.org/scrum-guide.html). Cada uma coloca uma carta virada para baixo e guarda o número para si.

### Todas as cartas viram juntas

3, 5, 5, 5, 8, 8 e 13. Seis pessoas veem um trabalho comum. Pål vê algo muito maior.

### A mais baixa e a mais alta explicam

Pål acha que o time precisa guardar os números dos cartões. Friederike sabe que o provedor de pagamentos faz isso. O product owner confirma.

### O time vota de novo

Agora os sete escolhem um 5. Alguém anota e lê a próxima história.

<!-- stage:round -->

Para uma história costumam bastar [de uma a três votações](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

## Por que as cartas ficam escondidas

Imagine que Mara tivesse dito “isso é um cinco” antes de alguém escolher. Mude para essa rodada e observe as cartas.

Friederike então sobe para o 5 e Pål desce para o 8. O time parece quase de acordo, e ninguém pergunta quem guarda os números dos cartões.

<!-- stage:hidden -->

Esse efeito se chama ancoragem. Em um experimento de 1974, uma roda da fortuna foi girada na frente das pessoas, que depois estimaram que porcentagem dos países das Nações Unidas são africanos. [O número da roda puxou as respostas](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf), embora não tivesse nada a ver com a pergunta.

<!-- stage:wheel -->

No Free Planning Poker sua carta fica no servidor até a revelação, então nenhum outro navegador consegue mostrá-la antes.

## O que a dispersão diz

A dispersão é a distância entre a carta mais baixa e a mais alta. Três formatos aparecem sempre.

### Juntas

**Anotem o valor.** Todos veem mais ou menos o mesmo trabalho. Fiquem com uma das duas cartas e passem para a próxima história.

### Um ponto fora da curva

**Deixe essa pessoa explicar.** Ela sabe algo que os outros deixaram passar, ou o contrário. Depois votem de novo.

### Dois grupos

**Perguntem o que cada lado incluiu.** O time está estimando duas histórias diferentes. Definam qual é, ou quebrem a história.

<!-- stage:shapes -->

A média esconde tudo isso. Entre um 5 e um 13, um 8 parece justo, e [ninguém descobre por que os dois estavam tão longe](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

Acordo total é raro, e ainda mais raro em um time grande. Medimos isso em {{rounds}} rodadas nas nossas salas.

<!-- stage:agreement -->

Com sete a nove votantes, como no time acima, todos escolheram a mesma carta em {{agree-7}} das rodadas.

## Quais cartas usar

Comecem com Fibonacci ({{deck-fibonacci}}), o padrão nas nossas salas, a não ser que o time já tenha uma escala de que gosta. Os números se afastam conforme o trabalho cresce, porque [um 2 e um 3 são fáceis de distinguir, um 20 e um 21 não](https://www.atlassian.com/agile/project-management/estimation).

<!-- stage:cards -->

### Fibonacci modificada

Números mais redondos no alto, para sessões com ideias grandes e iniciais.

{{deck-modified-fibonacci}}

### Potências de dois

Cada carta é o dobro da anterior.

{{deck-powers-of-two}}

### Tamanhos de camiseta

Nenhum número. Bom para uma primeira passada em um backlog longo.

{{deck-t-shirt}}

<!-- stage:decks -->

Todo baralho também tem um ? para “ainda não sei” e uma xícara de café para uma pausa.

## Pontos, horas, datas

Um story point diz o tamanho de uma história ao lado de outra. Ele abrange [a quantidade de trabalho, a complexidade e o quanto ainda é desconhecido](https://www.mountaingoatsoftware.com/blog/what-are-story-points). Uma colega nova leva mais tempo que Mara na história do cartão salvo, e as duas podem dizer que essa história é maior que um formulário de login.

Esta tabela é um começo. Troquem cada linha por uma história que o time já terminou.

| Story points | O que costuma significar |
|-|-|
| 1 | Você já fez muitas vezes, em um só lugar |
| 2 | Rotina, com alguns lugares a mais para mexer |
| 3 | Passos claros que pedem algum cuidado |
| 5 | Ainda falta descobrir como construir uma parte |
| 8 | Um pedaço grande com risco de verdade |
| 13 | Tão grande ou confuso que vale tentar quebrar |
| 21 | Grande demais para uma sprint: quebre antes |

<!-- stage:points -->

Vão pedir uma data. Somem os pontos que faltam e dividam pelo que o time terminou nas últimas sprints. A mais lenta e a mais rápida dão um intervalo.

Contratos e datas fixas de lançamento [ainda pedem horas](https://www.atlassian.com/agile/project-management/estimation). Um número fixo de horas por ponto não ajuda nisso: [os pontos deixam de ser uma comparação](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

<!-- stage:dates -->

Responda com o intervalo e atualize depois de cada sprint.

## Quando dá errado

Oito frases de reuniões de estimativa e o que fazer quando você ouvir uma.

| O que você ouve | O que fazer |
|-|-|
| “Isso é um cinco, né?” | Primeiro as cartas. Números se falam depois da revelação. |
| “Vamos só tirar a média.” | Ouçam a carta mais baixa e a mais alta e votem de novo. |
| “Tá bom, eu também boto o 8.” | Parem de votar. Anotem a pergunta em aberto e deixem a história de lado. |
| “Não faço ideia do que é isso.” | Deixem de fora hoje. O product owner esclarece antes. |
| “Não dá pra ser um três?” | O product owner decide o que se constrói. Quem constrói decide o tamanho. |
| “Então um 5 são quantas horas?” | Citem uma história concluída que foi um 5. |
| “O outro time faz 40 pontos.” | Cada time tem a própria escala. Compare a sua com as suas últimas sprints. |
| “Precisamos de um número em cada ticket.” | Estimem o que alguém vai usar para planejar e pulem o resto. |

<!-- stage:phrases -->

Se você ouve a mesma frase toda semana, leve-a para a retrospectiva.

## Sua primeira sessão

Cinco histórias e meia hora bastam para começar. Copie esta folha para o convite.

**Antes**

- Escolham cinco histórias que podem começar em breve
- Mandem para o time um dia antes
- Combinem uma história já terminada que tenha sido um 3
- Abram uma sala e compartilhem o link

**Para cada história**

- Leiam em voz alta e respondam perguntas
- Cada um escolhe uma carta sem dizer o número
- Virem todas as cartas juntas
- A mais baixa e a mais alta explicam
- Votem de novo e anotem o número

**Quando travar**

- Três votações e ainda divididos: deixem a história de lado
- Dois grupos: quebrem a história
- Um ponto de interrogação: perguntem ao product owner
- Acabou o tempo: parem, o resto pode esperar

<!-- stage:sheet -->

### Em uma chamada

Deixe um canal de voz aberto: as cartas mostram que vocês discordam, e as pessoas dizem por quê. Chame pelo nome quem fala pouco.

### Mais de dez pessoas

O Scrum Guide descreve um time com [normalmente 10 pessoas ou menos](https://scrumguides.org/scrum-guide.html), então pergunte se dois times poderiam estimar separados. Senão, vota quem faz o trabalho e os outros assistem. Uma sala comporta 30 jogadores.

<!-- stage:notes -->

## Contexto

### De onde vem

- **2002:** James Grenning está em uma reunião de planejamento em American Fork, Utah. Duas pessoas experientes debatem, as outras cochilam, e [ele distribui fichas](https://wingman-sw.com/articles/planning-poker). [O artigo dele](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) descreve o jogo.
- **2005:** Mike Cohn publica [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning), com um capítulo sobre story points.
- **2008:** Pesquisadores testam o planning poker em um projeto de software real.
- **Desde então:** Ron Jeffries escreve que [talvez tenha inventado os story points, e se arrepende](https://ronjeffries.com/articles/019-01ff/story-points/Index.html).

### Funciona?

No [estudo de 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058), metade das tarefas de um projeto foi estimada com planning poker. Os números acordados pelo time foram mais precisos que a média dos números individuais das mesmas pessoas. Especialistas que estimaram outras tarefas sozinhos se saíram mais ou menos igual.

### Fontes

Consultadas em 22/12/2026.

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Tversky and Kahneman: Judgment under Uncertainty (1974)](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
