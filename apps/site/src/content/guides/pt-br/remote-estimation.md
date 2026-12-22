---
title: "Como fazer estimativa ágil com o time remoto?"
description: "Envie as histórias antes, votem em segredo, revelem juntos, ouçam os extremos e deixem de lado o que não está claro. Planning Poker remoto, passo a passo."
published: 2026-12-09
figure: voting
updated: 2026-12-22
draft: false
questions:
  - question: "Ainda precisamos de uma chamada de vídeo?"
    answer: "Sim. A sala mostra as cartas e o resultado, não a conversa. O motivo de uma estimativa é a discussão sobre a dispersão, e isso precisa de vozes."
  - question: "Dá para votar antes da reunião?"
    answer: "Não de forma confiável. A sala foi feita para uma sessão ao vivo: ela mantém um lugar sem conexão, com a carta, por dois minutos e depois o libera."
  - question: "A revelação automática deve ficar ligada?"
    answer: "Comece com ela desligada. Uma aba escondida há 30 segundos conta como ausente e não segura a contagem, então quem estiver lendo um ticket em outro lugar pode perder a votação."
  - question: "Quanto tempo deve durar uma sessão?"
    answer: "Curta e com tempo limitado. A Atlassian sugere duas horas para a primeira sessão de refinamento e uma hora para cada uma depois. Parem no horário reservado e deixem o resto para depois."
---

Como fazer uma sessão remota de [Planning Poker](/glossary/planning-poker)? Compartilhem as histórias antes da chamada. Votem em segredo e revelem ao mesmo tempo. Ouçam primeiro quem votou mais baixo e mais alto e deixem de lado o que continuar obscuro depois de uma segunda votação.

## Antes da chamada

**Escolha as histórias.** Pegue aquilo em que o time vai trabalhar em breve, garanta que o product owner consiga responder perguntas sobre cada uma e mande a lista um dia antes.

**Reserve um horário fixo.** Uma hora basta depois da primeira [sessão de refinamento](/glossary/backlog-refinement), que pode precisar de duas ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Parem no horário reservado e deixem o resto para depois.

**Prepare a sala.** Uma sala nova não precisa de conta. Um time que volta pode reservar um nome, que fica com ele por seis meses depois da última visita. Qualquer pessoa com o link ou o número pode entrar, então bloqueie a sala com uma senha se alguém de fora puder encontrá-la e mande esse link de convite só para o time.

**Carregue os tópicos.** Digite um por linha, cole linhas que começam com a chave de um ticket ou solte uma exportação CSV do Jira, Linear, GitHub ou Azure DevOps. A sala comporta até 200 tópicos abertos.

**Nomeie duas pessoas.** Uma conduz a sessão e aperta revelar, outra anota as premissas.

## Combinem isto antes do primeiro tópico

| Pergunta | Uma resposta que funciona |
|-|-|
| O que significa uma carta `?`? | “Ainda não entendi a história.” O product owner explica e o time vota de novo. |
| O que significa a carta de pausa? | O time para por cinco minutos. |
| O que é uma história pequena aqui? | Uma ou duas histórias concluídas de que todos se lembram. |
| Qual baralho? | Fibonacci, a menos que o time tenha um motivo para mudar. |

## Para cada história

1. O product owner apresenta uma história.
2. O time faz perguntas e combina o que significa “pronto”.
3. Todos que vão fazer o trabalho escolhem uma carta em segredo.
4. Revelem. Até lá o servidor não envia sua carta a nenhum outro navegador.
5. Quem votou mais baixo e mais alto explica primeiro.
6. Decidam um valor ou votem de novo.
7. Ainda distantes? Deixem a história de lado e anotem a pergunta em aberto.

Busquem acordo suficiente para tomar a decisão para a qual serve a estimativa, não cartas idênticas. A sala mostra o tópico na barra da rodada, e o ticket pode ficar numa segunda janela.

## O que dá errado no remoto

As pessoas fazem várias coisas ao mesmo tempo, ou uma convence o time de um número antes que os outros pensem. Cartas escondidas resolvem metade disso. A outra metade é abrir espaço para a discordância silenciosa ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)): chame a pessoa quieta pelo nome.

**Alguém não votou.** O cartão de votos ao lado da mesa nomeia quem falta. Depois de 20 segundos, assim que houver uma carta, qualquer um pode cutucar.

**Alguém mudou de aba.** Uma aba escondida há 30 segundos conta como ausente, e a revelação automática pode começar sem esse voto. Deixe-a desligada se o time lê os tickets em outra aba.

**Uma conexão cai.** Recarregar ou uma queda curta de rede mantém o lugar e a carta por dois minutos.

**Metade do time está num escritório.** É muito difícil tornar eficazes os trabalhadores remotos quando a maioria está no mesmo lugar ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Peça que todos entrem do próprio notebook e câmera, inclusive os cinco que dividem uma sala de reunião.

**O time fala vários idiomas.** Cada pessoa lê a sala no seu: inglês, alemão, espanhol, francês, chinês simplificado ou português do Brasil. Os quatro últimos aparecem como beta até que um falante nativo os tenha lido.

**Alguém está no celular.** A sala funciona lá também.

## Fusos horários

Uma sessão ao vivo precisa de uma hora que todos consigam. Se não houver, dividam a estimativa por região, com cada time dimensionando as próprias histórias, ou deixem os desenvolvedores comentar o ticket por escrito e decidam na próxima janela em comum.

## Depois da chamada

O resumo lista cada tópico com valor, [dispersão](/glossary/spread), rodadas e duração. Copie como Markdown ou exporte como CSV para o seu rastreador: a sala não grava de volta. Os tópicos ficam com a sala, então uma história deixada de lado continua lá na semana seguinte.

Se as sessões se arrastam, veja nas análises da sala a dispersão típica e o tempo mediano até a revelação. Uma dispersão grande em muitas histórias aponta para a forma como os tickets são escritos, não para a chamada.

## Fontes

Lidas em 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
