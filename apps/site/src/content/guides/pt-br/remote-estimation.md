---
title: Como fazer estimativa ágil com o time remoto?
description: "Envie os itens antes, votem em segredo, revelem juntos, ouçam os extremos e deixem de lado o que não está claro. Planning Poker remoto, passo a passo."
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
    answer: "Pouco. A Atlassian diz que a maioria dos times precisa de cerca de 30 minutos para percorrer o refinamento do backlog. Parem no horário marcado e deixem o resto para depois."
---

Como fazer uma sessão remota de [planning poker](/glossary/planning-poker)? Compartilhe os itens antes da chamada. Votem em segredo e revelem de uma vez. Ouçam primeiro quem deu o voto mais baixo e o mais alto e deixem de lado o que continuar sem clareza depois de três rodadas. A ordem importa mais que a ferramenta.

## Antes da chamada

**Escolha os itens.** Pegue o que o time vai fazer em breve e garanta que o product owner consiga responder perguntas sobre cada um. Envie a lista um dia antes, para ninguém ler um ticket pela primeira vez enquanto os outros esperam.

**Marque um horário curto.** A Atlassian diz que a maioria dos times precisa de cerca de 30 minutos para o [refinamento](/glossary/backlog-refinement) do backlog ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Parem no horário marcado e deixem o resto para depois.

**Prepare a sala.** Uma sala nova leva um clique e não pede conta, e o link de convite é copiado quando o navegador permite. Um time que volta pode reservar um nome para a sala, que fica com ela por seis meses após a última visita. Uma sala nova está aberta a quem tiver o link ou o número. Bloqueie-a com uma senha se gente de fora puder topar com o número. O link de convite passa a levar a senha, então envie esse link só para o time.

**Carregue os tópicos.** Digite um tópico por linha, cole linhas que começam com a chave de um ticket ou solte a exportação CSV do Jira, Linear, GitHub ou Azure DevOps. A sala comporta até 200 tópicos na fila ou em estimativa.

**Escolha duas pessoas.** Uma conduz a sessão e aperta o botão de revelar, a outra anota as premissas. A sala não tem dono, então todo jogador pode revelar, definir o valor e seguir em frente.

## Combinem isto antes do primeiro item

| Pergunta | Uma resposta que funciona |
|-|-|
| O que significa a carta `?`? | "Ainda não entendi o item." O product owner explica e o time vota de novo. |
| O que significa a carta de pausa? | O time para por cinco minutos. |
| O que é uma história pequena aqui? | Um ou dois itens concluídos de que todos se lembram, para comparar. |
| Qual baralho? | Fibonacci, o padrão da sala, a menos que o time tenha um motivo para mudar. |

## Para cada item

1. O product owner apresenta um item.
2. O time faz perguntas e combina o que significa "pronto".
3. Quem vai fazer o trabalho escolhe uma carta em segredo. A carta `?` é uma abstenção.
4. Revelem. Até lá, o servidor não envia sua carta a nenhum outro navegador.
5. Quem deu o voto mais baixo e o mais alto explica o raciocínio primeiro.
6. Definam um valor ou votem de novo.
7. Depois de três rodadas sem acordo, deixem o item de lado e anotem a dúvida em aberto.

A Mountain Goat Software descreve o mesmo ciclo. De uma a três rodadas costumam bastar. Mais que isso quer dizer que o item precisa de esclarecimento, divisão ou uma decisão do product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). O time não precisa de concordância perfeita, só o suficiente para a decisão que a estimativa sustenta.

Mantenham o item na tela enquanto conversam. A sala mostra o tópico na barra da rodada, e o ticket pode ficar em uma segunda janela.

## O que dá errado no remoto

A estimativa remota falha quando as pessoas fazem outra coisa ao mesmo tempo, ou quando alguém convence o time de um número antes de os outros terem pensado. A Mountain Goat Software orienta o facilitador a abrir espaço para a discordância silenciosa ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). As cartas ocultas fazem metade desse trabalho. A outra metade é chamar a pessoa quieta pelo nome.

**Alguém não votou.** O cartão de votos ao lado da mesa diz quem falta. Depois de 20 segundos, já com alguma carta na mesa, qualquer um pode cutucar.

**Alguém trocou de aba.** Deixe a aba da sala oculta por 30 segundos e seu lugar fica esmaecido: você conta como ausente. Com a revelação automática ligada, a contagem regressiva pode começar sem o seu voto. Deixe-a desligada se o time lê tickets em outra aba. Se for mantê-la ligada, escolha uma espera longa o bastante para alguém cancelar.

**Uma conexão cai.** Recarregar a página ou perder a rede por pouco tempo mantém o lugar e a carta por dois minutos. Depois disso, a pessoa precisa sentar de novo.

**Metade do time está no mesmo escritório.** Os arranjos mistos são o caso difícil. Martin Fowler diz que é muito difícil fazer quem trabalha a distância ser eficaz quando a maioria está no mesmo lugar. Um time remote-first, no mesmo artigo, não tem subgrupos presenciais ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Peça que todos entrem do próprio notebook, com a própria câmera, inclusive os cinco que dividem uma sala de reunião. Do contrário, o escritório pode fechar a estimativa enquanto o pessoal remoto só assiste.

**O time fala vários idiomas.** O link não define o idioma, então cada um lê a sala no seu: inglês, alemão, espanhol, francês, chinês simplificado ou português do Brasil. Os quatro últimos aparecem como beta até que um falante os tenha lido por inteiro.

**Alguém está no celular.** A sala também funciona ali. Dá para alcançar as cartas com um só polegar.

## Fusos horários

Uma sessão ao vivo precisa de um horário em que todos possam. Se não houver, uma sala compartilhada não resolve. Ou dividam a estimativa por região, com cada time dimensionando os próprios itens, ou deixem os devs comentarem o ticket por escrito e fechem na próxima janela em comum. As duas opções são melhores que uma sessão com metade do time dormindo.

## Depois da chamada

O resumo lista cada tópico com o valor final, a [dispersão](/glossary/spread), o número de rodadas e quanto tempo elas levaram. Copie como Markdown ou exporte como CSV e leve os valores para o seu tracker: a sala não escreve de volta nele. Os tópicos ficam na sala, então um item deixado de lado continua lá na semana seguinte.

Se as sessões se arrastam, olhe o painel Análises da sala. Ele mostra a dispersão típica e a mediana do tempo até a revelação. Dispersão grande em muitos itens é motivo para rever como os tickets são escritos.

## Fontes

Lido em 2026-12-09.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
