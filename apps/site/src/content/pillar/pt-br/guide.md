---
title: "Planning Poker online: o guia completo"
heading: "Planning Poker online: como funciona e como jogar"
description: "Como funciona o Planning Poker online: a rodada passo a passo, baralhos, story points, dispersão, times remotos e grandes e os erros a evitar."
published: 2026-11-22
updated: 2026-12-16
verdict: "Cada um escolhe uma carta em segredo, todos revelam juntos e a diferença abre a conversa."
questions:
  - question: O que é planning poker?
    answer: "Um jeito de o time estimar o trabalho em conjunto. Cada um escolhe uma carta em segredo, todas são reveladas ao mesmo tempo e o time conversa sobre a diferença entre a mais baixa e a mais alta antes de definir um valor."
  - question: Por que as cartas seguem a sequência de Fibonacci?
    answer: "Os intervalos entre os números crescem com o tamanho do trabalho, assim como a incerteza. Ninguém precisa discutir se uma história é 6 ou 7: a escolha é 5 ou 8."
  - question: O que fazer quando os votos estão muito distantes?
    answer: "Peça a quem jogou a carta mais baixa e a mais alta que explique o raciocínio e votem de novo. Se o time continuar dividido depois de algumas rodadas, esclareça a história ou quebre-a."
  - question: Quando uma história é grande demais para estimar?
    answer: "Quando ninguém sabe dizer o que é estar pronta, ou quando ela passa do maior tamanho que o time aceita em uma sprint. Quebre-a e estime as partes."
  - question: Todos precisam de uma conta para estimar?
    answer: "No Free Planning Poker, não. Abra uma sala, compartilhe o link e estime. Não há conta, cadastro nem aviso de cookies."
---

Planning poker é um jeito de o time estimar o trabalho em conjunto. Cada um escolhe uma carta em segredo, as cartas viram ao mesmo tempo e o time conversa sobre a diferença. A conversa importa mais que o número.

<!-- figure:split -->

Os times também o chamam de scrum poker ou poker de planejamento. O [Scrum Guide](https://scrumguides.org/scrum-guide.html) não cita nenhum método de estimativa. Só diz que os developers dimensionam o trabalho.

## De onde vem o planning poker

James Grenning conta [como tudo começou](https://wingman-sw.com/articles/planning-poker): em 2002, em American Fork, Utah, ele facilitava um planning de XP que duas pessoas seniores tomaram com debates enquanto os outros cochilavam. Ele distribuiu fichas ao time. Seu [artigo de abril de 2002](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) descreve o jogo: o cliente lê uma história, cada programador anota uma estimativa sem discutir e todas as cartas viram juntas.

O baralho dele tinha cartas de 1, 2, 3, 5, 7 e 10 dias, mais o infinito para uma história grande demais. O objetivo era o time inteiro participar, não só os mais falantes ou experientes. Grenning relata que a maioria das histórias passou a levar cerca de um minuto, em vez de 10 a 30.

Mike Cohn popularizou o método com o livro [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning), de 2005. A [Wikipedia](https://en.wikipedia.org/wiki/Planning_poker) descreve o planning poker como uma variação do método Delphi de banda larga (Wideband Delphi). Grenning diz que já o tinha esquecido e que a ideia veio do brainstorming silencioso de um emprego anterior.

## Uma rodada de planning poker, passo a passo

Uma pessoa conduz a sessão. O product owner traz os itens e responde perguntas. Quem vai fazer o trabalho estima.

1. **Apresentar um item.** O product owner diz o que é e por que importa.
2. **Perguntar.** O time esclarece as premissas e combina o que precisa valer para o item estar pronto.
3. **Escolher em segredo.** Cada um escolhe uma carta e não mostra a ninguém.
4. **Revelar juntos.** Todas as cartas viram de uma vez.
5. **Conversar sobre os extremos.** Se as cartas diferem, quem jogou a mais baixa e a mais alta explica primeiro.
6. **Votar de novo.** O time escolhe outra vez com o que acabou de aprender.
7. **Registrar um valor.** Parem quando o time entender o item o bastante para planejar com o número.

A meta não é a concordância perfeita. A Mountain Goat Software fala em [concordância suficiente para sustentar a decisão](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker) para a qual a estimativa serve. De uma a três rodadas costumam bastar. Depois disso, o item pede esclarecimento, divisão ou uma decisão do product owner.

As cartas ficam ocultas por causa da ancoragem. Se alguém diz "deve ser um três", uns puxam o voto para lá, outros param de pensar. Em segredo, cada um forma opinião antes de ouvir os outros.

No Free Planning Poker, a carta fica no servidor até a revelação. Nenhum outro navegador a recebe, então ninguém consegue espiar.

## Baralhos e escalas

Um baralho é o conjunto de valores com que o time pode responder. Nos bons baralhos, os intervalos aumentam com o trabalho, porque [distinguir um 2 de um 3 é fácil, e um 20 de um 21 é chute](https://www.atlassian.com/agile/project-management/estimation).

- **Fibonacci:** 1, 2, 3, 5, 8, 13, 21. O padrão da sala e o ponto de partida usual.
- **Fibonacci modificada:** 0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100. Mais arredondada no topo, para sessões com itens grandes e ainda no início.
- **Tamanhos de camiseta:** de PP a GG (XS a XXL). Para uma primeira passada em um backlog que ninguém dimensionou.
- **Potências de dois:** 1, 2, 4, 8, 16, 32, 64. Cada carta é o dobro da anterior.
- **Personalizado:** seus valores, se o time já tem uma escala em que confia.

Todo baralho da sala tem uma carta `?` para "não sei o suficiente para estimar" e uma carta de pausa.

Por que Fibonacci, e não todos os números de 1 a 21? Passos curtos pedem discussões miúdas. Ninguém distingue de antemão um 6 de um 7, então o baralho oferece [5 ou 8](https://www.atlassian.com/agile/project-management/fibonacci-story-points). E por que não um baralho que só dobra? "Exatamente o dobro do trabalho" promete mais precisão do que alguém tem. Com Fibonacci, uma tarefa com cerca do dobro do tamanho de um 5 precisa ser [um 8 ou um 13](https://en.wikipedia.org/wiki/Planning_poker).

Mais que o baralho, pesa a constância: trocar de escala apaga o histórico de previsões.

## Story points, e por que não horas

Story point é uma unidade para o [esforço de um item comparado a outro](https://www.mountaingoatsoftware.com/blog/what-are-story-points). Pesa o volume de trabalho, a complexidade e o risco. Um 2 é mais ou menos o dobro de um 1, seja quem for o responsável.

É isso que as horas não fazem. Um dev sênior e um colega novo levam tempos diferentes na mesma tarefa, então discutem sobre horas. Mas podem concordar que ela tem o dobro do tamanho da tela de login que os dois conhecem.

Os pontos não são desligados do tempo: esforço tem a ver com quanto algo demora. Um ponto só não é um número fixo de horas. Quando "um ponto são oito horas" vira regra, a estimativa volta a depender de quem faz o trabalho e [o benefício da estimativa relativa se perde](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

Valores de referência para o baralho padrão. Escreva os seus com histórias já entregues pelo time.

| Story points | O que costuma significar |
|-|-|
| 1 | Mudança já feita muitas vezes, em um só lugar |
| 2 | Trabalho de rotina com mais alguns pontos a alterar |
| 3 | Passos claros, mas com trabalho real ou algum cuidado |
| 5 | Dúvidas em aberto sobre como construir |
| 8 | Peça grande, com incerteza ou risco de verdade |
| 13 | Tão grande ou confusa que vale tentar dividir |
| 21 | Grande demais para planejar: divida antes da sprint |

Uma data ainda sai dos pontos, pela velocidade: os pontos que o time conclui em uma sprint. Divida os pontos restantes pela velocidade das sprints recentes. O resultado é o número de sprints que faltam, de preferência como um intervalo. As horas seguem úteis quando há [dinheiro ou data fixa em jogo](https://www.atlassian.com/agile/project-management/estimation), como um contrato ou um lançamento.

Os pontos têm críticos. Ron Jeffries escreve que [talvez tenha inventado os story points e hoje lamenta](https://ronjeffries.com/articles/019-01ff/story-points/Index.html), se foi o caso. Para ele, são fracos para prever quando o trabalho ficará pronto e prejudiciais para comparar times. Seu conselho é abandonar as estimativas que não geram valor para o time.

## O que significa uma dispersão

A dispersão é a distância entre a carta mais baixa e a mais alta. Se é pequena, o time vê o mesmo trabalho. Se é grande, não vê, e isso vale mais que qualquer média.

- **A carta alta** costuma apontar trabalho escondido: migração de dados, testes, revisão de segurança, um caso de borda.
- **A carta baixa** pode apontar um atalho: um componente que já existe ou um design mais simples.
- **Um `?`** diz que o item não está pronto. Leve a dúvida ao product owner.

Não apague a diferença com uma média. Entre um 5 e um 13, chamar o item de 8 parece justo e [joga fora a discordância](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker) antes de alguém saber o motivo dela.

No Free Planning Poker, as cartas viram em seus lugares, e o meio da mesa mostra a média das cartas que valem um número. Leia o cartão Resultado antes dela: ele conta os votos por carta, marca a mais baixa e a mais alta e lista quem jogou o quê. Quando todos concordam, as cartas se juntam em uma pilha.

<!-- figure:spread -->

## Planning poker remoto

A sessão remota segue a mesma rodada. A diferença é que você não vê quem está perdido, distraído ou esperando.

- **Envie os itens antes,** para ninguém ler um ticket pela primeira vez com os outros esperando.
- **Mantenha uma chamada de voz.** As cartas mostram que vocês discordam, não por quê.
- **Use um timebox.** Pare no horário marcado e deixe o resto para depois.
- **Chame os quietos pelo nome.** A carta oculta protege o voto, não a vez de falar.

Uma sala compartilhada substitui o baralho físico. Abra uma, envie o link, e cada um entra pelo notebook ou celular. Dá para colar uma lista de tópicos ou importar um CSV do Jira, Linear, GitHub ou Azure DevOps e, no fim, copiar os resultados como Markdown ou CSV. O link não define o idioma, então cada um lê a sala no seu.

## Planning poker com time grande

Acima de umas dez pessoas, pergunte se é mesmo um time só. O [Scrum Guide](https://scrumguides.org/scrum-guide.html) descreve um Scrum Team como tendo tipicamente 10 pessoas ou menos e diz que um time grande demais deve se reorganizar em vários, com um objetivo de produto e um backlog. Cada um estima o próprio trabalho.

Quando o grupo todo precisa estimar junto:

- **Deixe votar quem faz o trabalho.** Os demais podem [entrar na discussão](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating) sem carta.
- **Pese o conhecimento, não os votos.** O time não adota o número mais popular. Quem escreveu o código em questão [merece mais crédito](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating) do que quem nunca o viu.
- **Defina quem revela,** para o grupo não ficar esperando a si mesmo.
- **Ouça só os extremos.** Duas falas e um novo voto. Trinta explicações já são outra reunião.

Uma sala comporta até 30 jogadores, com espectadores ao lado da mesa que nunca travam a revelação.

## Antipadrões do planning poker

- **Dizer um número antes da revelação.** Isso ancora a sala, e tanto faz jogar com cartas abertas.
- **Tirar a média de um grupo dividido.** O time anota um número e não aprende nada.
- **Votar até a sala desistir.** Consenso por cansaço não é consenso. Deixe o item de lado e anote a dúvida em aberto.
- **Estimar o que não está pronto.** Um número faz um item confuso parecer planejado.
- **O product owner pressionar para baixo.** Ele decide o que será construído, não o tamanho.
- **Converter pontos em horas.** Sobram horas com um arredondamento a mais.
- **Comparar times pela velocidade.** Cada time tem sua escala: um 5 aqui não é um 5 ali.
- **Estimar tudo.** Se um item só precisa de um tamanho aproximado, use um método mais rápido. Se ninguém decide nada com o número, pule.

## Funciona mesmo?

A melhor evidência é modesta. Em um [estudo de um projeto de software](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058), publicado em 2008, metade das tarefas foi estimada com planning poker. As estimativas acordadas pelo grupo foram menos otimistas e mais precisas que a média das estimativas individuais das mesmas pessoas. Especialistas que estimaram sozinhos outras tarefas do projeto chegaram a uma precisão parecida.

Então não espere uma máquina de previsões. O mesmo estudo viu mais esforço nas tarefas do planning poker: suas mudanças eram mais complexas, talvez pelo que a discussão levantou.

## Fontes

Lido em 2026-12-09.

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: Why the whole team should participate when estimating](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
