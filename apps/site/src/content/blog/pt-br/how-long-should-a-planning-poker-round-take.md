---
title: Quanto tempo deve durar uma rodada de Planning Poker?
description: "Nenhuma norma fixa o tempo por item. O que dizem as fontes, um orçamento de tempo para testar, para onde vão os minutos e como medir suas rodadas."
published: 2026-12-09
figure: agreement
updated: 2026-12-16
questions:
  - question: Existe um limite de tempo oficial para o Planning Poker?
    answer: "Não. O Scrum Guide define um timebox para o Sprint Planning como um todo e não fixa tempo para estimar um único item. O próprio Planning Poker vem de fora do Scrum."
  - question: Quantas rodadas um item deve ter?
    answer: "A Mountain Goat Software diz que de uma a três rodadas costumam bastar. Mais do que isso geralmente significa que o item precisa ser esclarecido, quebrado ou decidido pelo product owner."
  - question: Devemos usar um cronômetro?
    answer: "Use-o para encerrar uma discussão que parou de trazer informação nova, não para apressar a escolha da carta. Um cronômetro que corta a única pessoa que viu um risco custa mais do que economiza."
  - question: Quanto tempo a sessão inteira deve durar?
    answer: "Multiplique os itens pelos seus minutos típicos por item e acrescente uma folga para os que se alongam. Se passar de uma hora, eu marcaria uma segunda sessão."
---

Quanto tempo deve durar uma rodada de Planning Poker? Nenhuma norma diz. Como ponto de partida, planeje de dois a três minutos por item em média, contando todas as votações sobre ele. Deixe a maioria dos itens se resolver em uma votação, dê no máximo três a um desacordo e estacione o item que passar de cinco ou seis minutos.

Esses números são uma sugestão minha, não uma medição. A seguir está o que as fontes de fato dizem e como descobrir o número do seu próprio time.

## O que dizem as fontes

James Grenning descreveu o Planning Poker em 2002, depois de uma reunião em que duas pessoas sêniores discutiam enquanto todas as outras cochilavam. O artigo dele não fixa limite de tempo ([a história por trás](https://wingman-sw.com/articles/planning-poker)). Ele relata que, em vez de gastar 10, 20 ou 30 minutos em cada história, a maioria das estimativas levava "a minute or so", ou seja, cerca de um minuto ([Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)).

A descrição do jogo na Wikipedia lista uma ampulheta de cozinha como equipamento opcional: o moderador ou o product owner pode virá-la e, quando ela acaba, a discussão para e o time vota de novo ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

A Mountain Goat Software também não cita um número de minutos. Ela recomenda colocar um timebox na discussão para que um item não consuma a sessão inteira e diz que de uma a três rodadas costumam bastar ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

O Scrum Guide limita o Sprint Planning a no máximo oito horas para uma Sprint de um mês e diz que o evento costuma ser mais curto em Sprints mais curtas. Não diz nada sobre quanto deve durar uma estimativa ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Para o refinamento, a Atlassian diz que a maioria dos times precisa de cerca de 30 minutos para percorrer o processo, em uma reunião antes de cada Sprint Planning ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)).

## Para onde vão os minutos

A votação é a parte barata: escolher uma carta leva segundos depois que o item foi entendido. Os minutos vão para outros lugares, e cada um tem a própria solução.

- **Ler o item pela primeira vez.** Se metade do time abre o ticket durante a reunião, os primeiros minutos são de leitura, não de estimativa. Envie a lista um dia antes.
- **Perguntas que o product owner não sabe responder.** Nenhuma quantidade de discussão substitui uma resposta que falta. Anote a pergunta, pule o item e traga-o de volta depois.
- **Desenhar a solução.** “Poderíamos usar uma fila” é o começo de uma reunião de design. Um pouco disso é necessário, porque a estimativa depende da abordagem. Quando as opções estiverem nomeadas e dimensionadas, parem. A escolha entre elas pode esperar por quem vai construir.
- **Um item grande demais.** As cartas se espalham e cada nova rodada revela mais uma parte do trabalho. Isso pede que o item seja quebrado, não uma discussão mais longa.

## Um orçamento de tempo para testar

Para um item, como ponto de partida:

| Etapa | Tempo |
|-|-|
| O product owner apresenta o item | 1 minuto |
| Perguntas, depois cada um escolhe uma carta | 1 minuto |
| Revelação; se as cartas estiverem próximas, definir e seguir | 30 segundos |
| Se divergirem: quem jogou a mais baixa e a mais alta explica, nova votação | 2 minutos |

Um item fácil leva cerca de dois minutos e meio. Um item disputado leva quatro e meio até a segunda votação, e uma terceira o leva a cerca de seis. Aí pare: anote a pergunta em aberto, estacione o item e pegue o próximo.

Para a sessão, multiplique. Doze itens a três minutos dão 36 minutos, então reserve 45 e deixe folga para os que se alongam. Para 40 itens, marque duas sessões em vez de uma tarde inteira. Mude todos esses números depois de duas sessões suas.

## Para que serve um cronômetro

Um cronômetro ajuda em uma coisa: a discussão que parou de produzir algo novo. Ele permite que qualquer pessoa a encerre sem parecer grosseira.

É uma ferramenta ruim para a votação em si: quem precisa de mais tempo para decidir pode ter visto alguma coisa. Na discussão, a estimativa baixa pode revelar um atalho e a alta, um risco escondido. Alguns minutos gastos nisso podem evitar uma estimativa ruim ou uma surpresa na sprint ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)).

Um bom teste enquanto o relógio corre: a decisão mudaria? Se o product owner daria a mesma prioridade ao item sendo ele um 5 ou um 8, o time não precisa resolver qual dos dois é. O mesmo artigo faz exatamente essa pergunta.

No Free Planning Poker, o cronômetro da rodada é opcional: desligado, 30, 60 ou 120 segundos, definido para a sala inteira e aplicado a partir da próxima rodada. Quando o tempo acaba, nada acontece, a não ser que a revelação automática esteja ligada. Com ela ligada, começa uma contagem curta até a revelação, e qualquer pessoa pode cancelá-la.

Um voto demorado não precisa de cronômetro. Depois de 20 segundos, desde que alguém já tenha votado, a sala mostra quem ainda falta, e você pode cutucar essa pessoa.

## Meça as suas rodadas

Você não precisa ficar no chute por muito tempo. O painel Análises da sala mostra o tempo mediano do início de uma rodada até a revelação, considerando as rodadas que a sala já jogou. É o tempo até as cartas virarem, não o tempo total por item, então a conversa depois vem por cima. O resumo da sessão lista cada tópico com o número de rodadas e o tempo que levaram, e pode ser copiado como Markdown ou exportado como CSV.

Olhe para isso depois de duas ou três sessões e faça duas perguntas:

- **Quais itens levaram mais rodadas?** Releia as descrições. Se estavam confusas, melhore a forma como os tickets são escritos antes de encurtar qualquer coisa.
- **A mediana está subindo?** Gente nova, uma parte desconhecida do código ou itens maiores podem causar isso. Descubra qual é o caso antes de criar uma regra.

Uma rodada curta não é o objetivo. O objetivo é uma estimativa em que o time confie, alcançada sem desperdiçar a manhã de ninguém. Se o item mais demorado do dia também revelou o maior risco, foi um tempo bem gasto.

Para ver o método do começo ao fim, leia o [guia de Planning Poker](/pt-br/guide).

## Fontes

Lido em 2026-12-09.

- [James Grenning: Planning Poker, or how to avoid analysis paralysis while release planning (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Wingman Software: Planning Poker](https://wingman-sw.com/articles/planning-poker)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: Getting better story point estimates](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
