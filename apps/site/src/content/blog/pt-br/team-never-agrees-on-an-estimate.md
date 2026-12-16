---
title: O que fazer quando o time nunca concorda em uma estimativa
description: "Uma história travada é normal. Travar na maioria é outro problema. Como resolver o primeiro caso e como achar a causa do segundo."
published: 2026-12-09
figure: split
updated: 2026-12-16
questions:
  - question: Precisamos concordar com um único número?
    answer: "Não. A Agile Alliance alerta que transformar o consenso em obrigação pode apagar a informação que uma dispersão grande carrega. O time precisa de um valor com o qual consiga conviver para a decisão em questão, ou de uma pergunta em aberto a responder antes."
  - question: Devemos tirar a média dos votos?
    answer: "Melhor não. A Mountain Goat Software aconselha mais uma rodada e depois perguntar quem consegue apoiar um número sugerido. Se o time fizer questão de uma conta, ela recomenda a mediana em vez da média."
  - question: O que fazemos com um item em que ninguém concorda?
    answer: "Estacione-o com a pergunta em aberto por escrito, quebre-o ou peça ao product owner que decida o que está no escopo. O artigo de James Grenning também permite ficar com a estimativa mais baixa."
  - question: Por que discordamos em quase todos os itens?
    answer: "Geralmente porque o time compara com coisas diferentes: faltam histórias de referência em comum, falta uma definição de pronto compartilhada ou os itens chegam sem preparo."
---

O que um time deve fazer quando nunca concorda em uma estimativa? Primeiro, veja se é um item ou a maioria deles. Um item travado tem uma saída curta: mais uma rodada, um valor que todos consigam apoiar ou estacioná-lo. Desacordo na maioria dos itens raramente é um problema de votação. Em geral, o time está medindo em relação a coisas diferentes, e mais rodadas não resolvem isso.

## É mesmo um desacordo?

Eu não considero um 5 ao lado de um 8 um conflito. As cartas são vizinhas na escala: escolham uma e sigam em frente. Um 3 ao lado de um 13 merece conversa, porque duas pessoas estão imaginando trabalhos diferentes.

Se a sua retrospectiva diz “a gente nunca concorda”, conte primeiro. Nas duas últimas sessões, quantos itens terminaram com mais de uma carta de distância depois da segunda votação? Como regra prática e aproximada, dois em vinte apontam para dois tickets mal explicados, e doze em vinte apontam para um padrão.

## Um item travado

**Deixe as pontas explicarem.** Quem deu o voto mais baixo e o mais alto fala primeiro. A carta alta muitas vezes esconde um risco; a baixa, um atalho. Não tente convencer ninguém a mudar de número: pergunte o que a pessoa viu.

**Dê nome à premissa.** Duas perguntas funcionam bem: o que precisaria ser verdade para isto ser um 3, e o que precisaria ser verdade para um 13? A Mountain Goat Software sugere exatamente isso ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)). As respostas costumam ser fatos que alguém pode conferir.

**Vote mais uma vez.** Que seja a segunda ou terceira votação do item, e a última. Se as cartas ainda divergirem, sugira um valor e pergunte se todos conseguem apoiá-lo. Apoiar é menos do que concordar: significa que as preocupações foram ouvidas e que o número é bom o bastante para a decisão. A Mountain Goat Software prefere isso a tirar a média e diz que, quando o time insiste em uma fórmula, a mediana é melhor que a média ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)).

**Ou estacione.** O artigo original de Grenning é tranquilo quanto a isso: se não houver consenso, não se desgaste, é uma história entre muitas. Adie, quebre ou fique com a estimativa baixa ([Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)). Eu deixaria de lado a terceira opção em qualquer coisa que tenha prazo. Um item estacionado com uma pergunta por escrito é honesto. Um número em que ninguém acredita vai parar em um plano.

Pergunte também se a resposta importa. Se o product owner ordenaria o backlog do mesmo jeito com um 5 ou um 8, parem de discutir.

## Desacordo na maioria dos itens

Encontre a linha que se parece com a sua última sessão.

| O que você vê | Causa provável | Solução |
|-|-|-|
| Os números de cada pessoa são sempre altos ou sempre baixos | Faltam histórias de referência em comum | Escolham dois itens concluídos e deem a eles valores fixos |
| “Pronto” significa coisas diferentes | Falta uma definição de pronto compartilhada | Escrevam uma e estimem de acordo com ela |
| As perguntas tomam a maior parte da reunião | Os itens chegam sem preparo | Refinem antes de estimar |
| Especialistas votam distantes uns dos outros | Cada um estima só a própria parte | Estimem o item inteiro, com todo o trabalho incluído |
| Discussões sobre horas | Uns pensam em tempo, outros em pontos | Escolham uma unidade |

**Histórias de referência.** Pegue um item pequeno já concluído de que todos se lembrem e chame-o de 2, não de 1, para sobrar espaço abaixo. Pegue um claramente maior e chame-o de 5 ou 8. Deixe os dois à vista enquanto votam. A Mountain Goat Software recomenda duas ou três referências desse tipo, escolhidas entre trabalhos concluídos e revistas quando as estimativas começam a se desviar ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)). Aí a pergunta muda de “qual o tamanho disto?” para “isto se parece mais com o 2 ou com o 8?”, que é mais fácil de responder.

**Uma definição de pronto.** Uma pessoa inclui os testes, a revisão e a implantação. Outra inclui o código. Cada uma está certa sobre o próprio número. O Scrum Guide chama a Definition of Done (definição de pronto) de entendimento compartilhado sobre o que um trabalho concluído inclui, e exige que todo time tenha uma ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Escrevam-na em uma tela só e apontem para ela.

**Refinamento.** A estimativa é uma péssima hora para descobrir que ninguém sabe o que o item pede. O mesmo guia descreve o refinamento como quebrar itens e acrescentar detalhes, e diz que os developers que fazem o trabalho são responsáveis por dimensioná-los.

**O item inteiro.** O 8 de quem testa e o 2 de quem desenvolve podem descrever o mesmo ticket. A estimativa é do item, não da fatia de um papel, então os testes contam mesmo para quem não vai fazê-los.

**A unidade.** Se metade do time converte cada carta em horas, a discussão vira sobre velocidade, e cada pessoa tem a sua. Decidam de uma vez se a carta significa tamanho relativo ou tempo.

## Quando o desacordo é o objetivo

Um time que concorda em tudo logo na primeira votação pode estar ancorado. As cartas ficam escondidas justamente para que as opiniões se formem antes de alguém falar, e uma dispersão grande é informação sobre o trabalho. A Agile Alliance lista como armadilha transformar a convergência em obrigação, em vez de resultado natural da conversa ([Agile Alliance](https://agilealliance.org/glossary/planning-poker/)).

A pesquisa dá apoio à conversa, com um limite. Em um projeto de software, as estimativas que um grupo acordou com Planning Poker foram menos otimistas e mais precisas do que a média das estimativas individuais para as mesmas tarefas ([Moløkken-Østvold, Haugen e Benestad, 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)). Um estudo com equipes de estudantes encontrou o efeito contrário entre os estudantes: o Planning Poker piorou o excesso de otimismo deles. Especialistas no mesmo estudo se saíram melhor com ele do que com uma média simples, e os autores concluem que o viés cai com a experiência ([Mahnič e Hovelja, 2012](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)).

São dois estudos isolados. Minha leitura: a discussão ajuda mais quando quem conversa conhece o trabalho. Se o seu time é novo em uma base de código, nenhuma regra de votação vai criar esse conhecimento. Gaste uma hora em um spike e depois estime.

## Confira se funcionou

Depois da sessão, liste os itens estacionados e o motivo de cada um. Essa lista é a sua pauta de refinamento.

O Free Planning Poker cuida do resto:

- O resultado de uma rodada marca a carta mais baixa e a mais alta e lista quem jogou o quê.
- **Votar de novo** mantém o tópico e limpa as cartas.
- O painel Análises mostra a parcela de rodadas com consenso e a dispersão típica.

Acompanhe esses dois números por algumas sessões. Se eles não mudarem depois que as histórias de referência estiverem em uso, olhe para os tickets.

Para ver o método do começo ao fim, leia o [guia de Planning Poker](/guide).

## Fontes

Lido em 2026-12-09.

- [James Grenning: Planning Poker, or how to avoid analysis paralysis while release planning (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software: Don't average during planning poker](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)
- [Mountain Goat Software: Getting better story point estimates](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Mountain Goat Software: Story point baselines](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)
- [Agile Alliance: Planning poker](https://agilealliance.org/glossary/planning-poker/)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Moløkken-Østvold, Haugen, Benestad: Using planning poker for combining expert estimates in software projects (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Mahnič, Hovelja: On using planning poker for estimating user stories (2012)](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)
