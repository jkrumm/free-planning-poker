---
title: "Quando quebrar uma user story?"
description: "Três sinais de que a história deve ser quebrada em vez de votada de novo no planning poker."
published: 2026-11-22
figure: split
updated: 2026-12-22
questions:
  - question: O que a sala quer dizer com “Divididos”?
    answer: "Uma rodada dividida é aquela em que as cartas estão mais distantes do que cartas vizinhas do baralho. A linha de resumo mostra então \"Divididos: de 3 a 13\", e o cartão Resultado indica o voto mais baixo e o mais alto, por exemplo \"Voto mais baixo: Anna; mais alto: Ben\". É uma descrição dos votos. Se a história deve ser dividida é decisão do time."
  - question: Quantas novas votações são demais?
    answer: "Em geral basta uma segunda votação depois que os dois extremos falarem. Um time que continua dividido depois da terceira tem uma história que precisa de esclarecimento, divisão ou uma decisão do product owner."
  - question: Devemos definir o valor pela média?
    answer: "Não. A média parece eficiente e esconde a discordância, que é informação sobre a história. Em um baralho numérico, a sala mostra a média no meio da mesa, ao lado das cartas."
  - question: Quem explica primeiro quando as cartas diferem?
    answer: "As duas pessoas que jogaram a carta mais baixa e a mais alta. A sala indica ambas no resultado. A estimativa alta costuma apontar trabalho ou risco escondido, e a baixa, um atalho que os outros não viram."
  - question: E se a dispersão for de apenas duas cartas vizinhas?
    answer: "A sala chama isso de quase consenso. O time precisa de concordância suficiente para a decisão para a qual a estimativa serve, não de cartas idênticas. Ele define um valor final em Decidir ou vota de novo."
---

Quando o time deve dividir uma história em vez de votar nela de novo? Divida quando uma segunda votação não aproximar os votos, quando quem deu o voto mais baixo e quem deu o mais alto descreverem volumes de trabalho diferentes, ou quando a estimativa passar do maior tamanho com que o time se compromete.

## O que a sala mostra na revelação

Depois da virada, uma linha de resumo mostra qual dos três resultados saiu:

- **[Consenso](/glossary/consensus).** Todas as cartas são iguais. Esse valor vira o valor final do tópico.
- **Quase consenso.** As cartas estão apenas em posições vizinhas do baralho.
- **Divididos.** As cartas estão mais distantes. A linha mostra "Divididos: de 3 a 13", e o cartão Resultado indica o voto mais baixo e o mais alto: "Voto mais baixo: Anna; mais alto: Ben".

A distância é contada em posições do baralho, então isso vale também para [tamanhos de camiseta](/glossary/t-shirt-sizing). A divisão descreve os votos, não a história: cortá-la ou não é decisão do time. **Decidir**, embaixo da mesa, oferece até três cartas entre a mediana e a média, e um clique define o valor. **Votar de novo** mantém o tópico e limpa as cartas.

## Três sinais de que a história é grande demais

**Os dois extremos descrevem trabalhos diferentes.** Peça aos dois que expliquem. A carta alta muitas vezes revela trabalho ou risco escondido, a baixa um atalho ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Se a explicação de quem votou mais alto é uma parte que quem votou mais baixo não incluiu, a história provavelmente contém duas.

**Os votos não convergem.** Votar de novo custa pouco na sala, e uma terceira rodada raramente acrescenta algo. Uma história que continua sem acordo precisa então de esclarecimento, divisão ou uma decisão do product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

**A estimativa passa do teto do time.** O Scrum Guide descreve o refinamento como a quebra dos itens do backlog em itens menores e mais precisos e diz que os developers que farão o trabalho são responsáveis por dimensioná-los ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Defina um teto e divida o que estiver acima dele. Uma história desse tamanho raramente cabe inteira em uma sprint.

## Formas de dividir

Corte por algo que o usuário consegue ver, não pelas camadas do código. Estes padrões vêm do [guia da Humanizing Work](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/):

- **Etapas do fluxo.** Entregue primeiro uma fatia fina do fluxo inteiro e depois as etapas do meio.
- **Operações.** Uma história sobre “gerenciar” algo costuma esconder criar, editar e excluir.
- **Regras ou dados.** Primeiro uma regra ou um tipo de dado, o resto em histórias próprias.
- **Simples e complexo.** Construa a versão mais simples e transforme cada variação em uma história.
- **Spike.** Se ninguém sabe como construir, investigue antes com tempo limitado. O guia chama isso de último recurso.

## Depois da decisão

Se a história for dividida, digite ou cole as histórias menores na sala como tópicos, um por linha, e estime uma a uma. Se ela continuar inteira, defina um valor em **Decidir**. Uma pergunta de esclarecimento ou uma decisão de produto também pode encerrar uma rodada travada, então peçam isso primeiro. A divisão é para o caso em que a história contém duas tarefas. Se não der para nomear nenhuma das duas metades, o time ainda não sabe o suficiente: anotem o que falta e passem para a próxima história. Não recorra à média: ela parece eficiente e esconde a discordância, que é informação ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

## Fontes

Consultadas em 22/12/2026.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Humanizing Work: Guide to splitting user stories](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/) (lido em 24/12/2026)
