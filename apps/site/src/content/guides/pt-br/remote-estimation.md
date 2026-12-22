---
title: "Planning poker remoto: passo a passo"
description: "Estimativa ágil com o time remoto: o que preparar, como votar e o que costuma dar errado."
published: 2026-12-09
figure: voting
updated: 2026-12-22
questions:
  - question: Ainda precisamos de uma chamada de vídeo?
    answer: "Sim. A sala mostra as cartas e o resultado, não a conversa. O motivo de uma estimativa está na discussão sobre a dispersão, e para isso é preciso voz."
  - question: As pessoas podem votar antes da reunião?
    answer: "Não de forma confiável. A sala foi feita para sessões ao vivo: ela guarda um lugar sem conexão, com a carta, por dois minutos e depois o libera."
  - question: A revelação automática deve ficar ligada?
    answer: "No começo, deixe desligada. Uma aba oculta há 30 segundos conta como ausente e não segura a contagem regressiva, então quem está lendo um ticket em outra aba pode perder a votação."
  - question: Quanto tempo deve durar uma sessão?
    answer: "Pouco. A Atlassian sugere duas horas para a primeira sessão de refinamento e uma hora para cada uma das seguintes. Parem no horário marcado e deixem o resto para depois."
---

Como fazer uma sessão remota de [planning poker](/glossary/planning-poker)? Compartilhe os itens antes da chamada. Votem em segredo e revelem de uma vez. Ouçam primeiro quem deu o voto mais baixo e o mais alto e deixem de lado o que continuar sem clareza depois de uma segunda votação.

## Antes da chamada

**Escolha os itens.** Pegue o que o time vai fazer em breve, garanta que o product owner consiga responder perguntas sobre cada um e envie a lista um dia antes.

**Marque um horário fixo.** Uma hora basta depois da primeira sessão de [refinamento](/glossary/backlog-refinement), que pode precisar de duas ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Parem no horário marcado e deixem o resto para depois.

**Prepare a sala.** Uma sala nova não pede conta. Um time que volta sempre pode reservar um nome, que fica reservado para o time por seis meses após a última visita. Quem tiver o link ou o número pode entrar, então bloqueie a sala com uma senha se gente de fora puder descobri-la e envie esse link de convite só para o time.

**Carregue os tópicos.** Digite um por linha, cole linhas que começam com a chave de um ticket ou arraste para a sala um CSV exportado do Jira, Linear, GitHub ou Azure DevOps. A sala comporta até 200 tópicos em aberto.

**Escolha duas pessoas.** Uma conduz a sessão e aperta o botão de revelar, a outra anota as premissas.

## Combinem isto antes do primeiro item

| Pergunta | Uma resposta que funciona |
|-|-|
| O que significa a carta `?`? | "Ainda não entendi a história." O product owner explica e o time vota de novo. |
| O que significa a carta de pausa? | O time para por cinco minutos. |
| O que é uma história pequena aqui? | Uma ou duas histórias concluídas de que todos se lembram. |
| Qual baralho? | Fibonacci, a menos que o time tenha um motivo para mudar. |

## Para cada item

1. O product owner apresenta uma história.
2. O time faz perguntas e combina o que significa "pronto".
3. Quem vai fazer o trabalho escolhe uma carta em segredo.
4. Revelem. Até lá, o servidor não envia sua carta a nenhum outro navegador.
5. Quem deu o voto mais baixo e o mais alto explica primeiro.
6. Definam um valor ou votem de novo.
7. Ainda sem acordo? Deixem a história de lado e anotem a pergunta em aberto.

Busquem concordância suficiente para tomar a decisão que a estimativa sustenta, não cartas iguais. A sala mostra o tópico na barra da rodada, e o ticket pode ficar em uma segunda janela.

## O que dá errado à distância

As pessoas fazem outra coisa ao mesmo tempo, ou alguém convence o time de um número antes de os outros terem pensado. As cartas ocultas resolvem metade disso. A outra metade é abrir espaço para a discordância silenciosa ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)): chame a pessoa quieta pelo nome.

**Alguém não votou.** O cartão de votos ao lado da mesa diz quem falta. Depois de 20 segundos, já com alguma carta na mesa, qualquer um pode cutucar.

**Alguém trocou de aba.** Uma aba oculta há 30 segundos conta como ausente, e a revelação automática pode começar sem esse voto. Deixe a revelação automática desligada se o time lê tickets em outra aba.

**Uma conexão cai.** Recarregar a página ou perder a rede por pouco tempo mantém o lugar e a carta por dois minutos.

**Metade do time está no mesmo escritório.** É muito difícil que quem trabalha à distância seja eficaz quando a maioria está no mesmo lugar ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Peça que todos entrem do próprio notebook, com a própria câmera, inclusive os cinco que dividem uma sala de reunião.

**O time fala vários idiomas.** Cada um lê a sala no seu: inglês, alemão, espanhol, francês, chinês simplificado ou português do Brasil. Os quatro últimos aparecem como beta até que um falante nativo os tenha lido.

**Alguém está no celular.** A sala também funciona ali.

## Fusos horários

Uma sessão ao vivo precisa de uma hora em que todos possam. Se não houver, dividam a estimativa por região, com cada time dimensionando as próprias histórias, ou deixem os developers comentarem o ticket por escrito e decidam na próxima janela em comum.

## Depois da chamada

O resumo lista cada tópico com o valor, a [dispersão](/glossary/spread), as rodadas e a duração. Copie como Markdown ou exporte como CSV para o seu tracker: a sala não grava nada de volta nele. Os tópicos ficam na sala, então uma história deixada de lado continua lá na semana seguinte.

Se as sessões se arrastam, confira no painel Análises da sala a dispersão típica e a mediana do tempo até a revelação. Dispersão grande em muitas histórias aponta para o jeito como os tickets são escritos, não para a chamada.

## Fontes

Consultadas em 22/12/2026.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
