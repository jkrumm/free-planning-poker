# Text corrections before launch

Read on 2026-12-22 against the running beta host. The rows `tx-*` and `la-*` of docs/plan/launch apply these tables. A line the owner dictated for the landing page is not in them (docs/design/verdicts.md).

## Where a text describes something the room does not do

*Code:* `packages/table/src/layout.ts` has one oval and no grid; `table-pick.md:27` says "no grid is built here".

- `docs/table.md` says the table "turns into a grid of seats".
- `guides/large-rooms.md` gives the grid's threshold, a question "Table or grid?" and seat steps at 9 and 17 players.
- `guides/when-a-spread-means-split.md` says cards "sort into columns" and "a click on any bar settles". The bars take no click (`panel.tsx`).
- `blog/what-is-new-in-9-0-0.md` adds a Grid view, a streak counter and "a code".

**2. Three claims contradict the product (high).**

- Landing: "Rounds end on time". When the timer runs out, nothing happens unless auto-reveal is on (`docs/rounds.md`).
- `vs/planitpoker.md`: "We state no such number". The start page shows 20,627 users.
- `vs/planning-poker-online.md`: "stores no name in any record". The privacy page says the live state keeps names.

## One word for one thing

| Thing | Words in use | Use |
|-|-|-|
| What is estimated | topic (room), item, story, ticket | topic in the room and docs; story in articles; ticket only for a tracker's |
| Secret of a locked room | password, code, access code | password |
| Outcome of a round | final value, estimate, "settle", "Decide" | final value; decide |
| Taking part | Play, Become a player, Take a seat | Become a player; take a seat only on joining |
| Lowest to highest card | spread, gap, split | spread; split only for no consensus |

## English lines

Landing lines the owner dictated are left out.

| Where | Now | Better |
|-|-|-|
| landing, timer | Rounds end on time, cards turn by themselves. | Set a countdown, or reveal once everyone has voted. |
| landing, spectators | Watch the table without a card. Vote again in one step. | Watch without a card. Become a player with one click. |
| landing, link | One link seats the team | One invite link |
| landing, link | No account. Open a room, send the link, everyone is in. | Open a room and send the link. Nobody needs an account. |
| landing, topics | Topics, if you want them | Optional topics |
| landing, deck | The number is what the statistics compare. | (cut) |
| landing, devices | the table fits the screen, for up to 30 people in one room | the table fits the screen |
| landing, tickets | Bring the tickets in from Jira, … and take the estimates back. | Paste tickets or import a CSV from Jira, …. Copy the estimates back. |
| landing, privacy | Every line is public on GitHub. No account, no ads, … | The code is public, and a room asks only for a name. |
| landing, ads | Nothing on the page sells your attention. | None on the site, none in the room. |
| landing, guide | How story points and planning poker help a team agree on an estimate. | How a round works, which deck to use, what to do when votes differ. |
| landing, roadmap | What ships next and what just did | What comes next, what is new |
| room | The room did not accept that. Try again. | That did not go through. Try again, or reload the page. |
| room | Someone at the table removed your seat. | Someone at the table removed you. You can take a seat again. |
| room | No players at the table | No players yet. Become a player to vote. |
| lock | Others re-enter the code | Ask everyone for the new password |
| lock | That password is not allowed. Use 2 to 32 characters, no control characters. | Use 2 to 32 characters. |
| lock | Only people seated in this room can change this. | Take a seat in this room to change this. |
| invite | Whoever opens this link takes a seat at your table. | Anyone with this link can join. |
| insights | The room did not accept your seat, so its history could not be read. … | The history did not load. Reload the page. |
| insights | Wins per card | Final values per card |
| deck | "{entry}" is no card. | "{entry}" does not work as a card. |
| topics | That is no CSV file. | That is not a CSV file. |
| settings | Seats may throw emoji at each other. | Players can throw emoji at each other. |
| settings | Set sound, … back to how a new device starts? | Reset sound, calm mode, vibration and notices? |
| keys | Vote by typed value | Type a card's value to vote |
| guide | The talk is the point. The number that comes out is a by-product you can plan with. | The team plans with the number and learns from the talk. |
| guide | Fine steps invite fine arguments. | With every number on offer, teams argue about 6 or 7. |
| guide | Two voices, then a new vote. Thirty explanations are a different meeting. | Let only the lowest and the highest explain, then vote again. |
| guide | So do not expect a forecast machine. | Expect a modest gain in accuracy. |
| round length | Those numbers are my suggestion, not a measurement. | Half of 15,420 rounds here were revealed within 75 seconds. |
| round length | A short round is not the goal. The goal is … | (cut) |
| never agrees | A parked item with a written question is honest. A number nobody believes ends up in a plan. | Park the story and write down the question. |
| why estimate | An estimate is worth the conversation it forces, not the number it prints. | A blind vote shows in a minute who sees different work. |
| large rooms | Seats are spaced by arc length around the table edge | (cut) |
| analytics, description | Public analytics of Free Planning Poker. | How many teams estimate here, which cards they play and how often they agree. |
| 404 | The page you are looking for does not exist. Please go back to the homepage. | There is no page at this address. Start a room, or open the guide. |
| contact | feel free reach out to me or to create a issue on GitHub | write to me or open an issue on GitHub |
| roadmap | A silent observer seat: a seat for someone who follows a round without voting | (cut: visitors have spectators) |
| Jira post | v9, the version this post describes, has no connection to a tracker | Free Planning Poker does not connect to a tracker |

## Translated lines

The first name in a row is the catalogue or page; "guide" is the pillar guide, "blog" is `team-never-agrees-on-an-estimate`. Meaning stays; where the English line changes above, translate the new English.

The first name in a row is the catalogue or page; "guide" is `pillar`, "blog" is `team-never-agrees-on-an-estimate`.

**German.** Also: Storypoints becomes Story Points; the owner reads the landing page and guide once.

| Where | Now | Replace with |
|-|-|-|
| landing | Planning Poker aus der Ferne | Planning Poker remote (auch im Guide) |
| landing | die Karten drehen sich von selbst | die Karten decken sich von selbst auf |
| landing | Runde durchlaufen | Runde abspielen |
| landing | Sprich darüber und stimme dann noch einmal ab. | Sprecht darüber und stimmt noch einmal ab. |
| landing | Vollgepackt mit Funktionen | Alles drin |
| app | wurde frei gegeben | wurde freigegeben |
| round | Per getippten Wert abstimmen | Wert eintippen und abstimmen |
| insights | Gesamte Zeit bis zur Aufdeckung | Gesamtzeit bis zum Aufdecken |
| insights | Siege pro Karte | Endwerte pro Karte |
| guide | Mittle sie nicht weg. | Bilde keinen Durchschnitt. |
| guide | Sprich Stille namentlich an. | Sprich stille Leute mit Namen an. |
| guide | Hör nur die Enden. | Lass nur die beiden Enden erklären. |
| guide | Also kein Orakel. | Erwarte also keine Prognosemaschine. |
| blog | Die hohe Karte verbirgt oft ein Risiko | Hinter der hohen Karte steckt oft ein Risiko |
| blog | Redet niemanden zu einer Zahl | Überredet niemanden zu einer Zahl |

**Spanish.** Also: translate the guide whole.

| Where | Now | Replace with |
|-|-|-|
| landing | Vuelve a votar en un solo paso. | Vuelve a jugar con un clic. |
| landing | Móvil, tableta o portátil | Teléfono, tablet o laptop |
| landing | No ponemos cookies | No instalamos cookies |
| landing | las cartas se giran solas | las cartas se revelan solas |
| landing | Repleto de funciones | Con todo incluido |
| landing | El enlace de invitación la lleva. | El enlace de invitación ya la incluye. |
| app | Te han sacado de la sala | Te quitaron de la sala |
| settings | Se pueden lanzar emojis entre los asientos. | Los participantes pueden lanzarse emojis. |
| insights | Victorias por carta | Valores finales por carta |
| topics | Intro los añade; Mayús e Intro empiezan | Enter los añade; Shift + Enter empieza |
| glossary | El Planning Poker online, o póker de planificación, es | El planning poker es |
| guide | dimensionan los developers que harán el trabajo | el tamaño lo estiman quienes harán el trabajo |
| guide | Con más de diez, divide | Con más de diez personas, divide el equipo |
| guide | No hagas la media | No promedies |
| blog | Apárcalo | Déjalo pendiente (y «aparca» en la guía) |

**French.** Also: split the fused paragraph in the blog post and restore the original titles of its English sources.

| Where | Now | Replace with |
|-|-|-|
| app | Réessaie. | Réessayez. |
| landing | Revotez en un seul geste. | Reprenez les cartes en un clic. |
| landing | pour jusqu’à 30 personnes dans une salle | jusqu’à 30 personnes par salle |
| landing | La carte la plus basse et la plus haute s’expliquent d’abord | Les votes le plus bas et le plus haut s’expliquent d’abord |
| theme | Palette | Thème |
| settings | Avis d’arrivée et de départ | Notifications d’arrivée et de départ (« avis » = feedback) |
| app | Quasi-consensus | Presque d’accord |
| access | Qui ouvre ce lien prend place | Toute personne qui ouvre ce lien prend place |
| topics | n’a pas tenu : la file est pleine | non ajouté : la file est pleine |
| insights | Victoires par carte | Valeurs finales par carte |
| glossary | avant que toutes soient retournées en même temps, depuis son propre navigateur | puis toutes sont retournées en même temps |
| guide | l’a popularisée avec | l’a popularisé avec |
| guide | qu’il vaut un découpage | qu’il mérite d’être découpé |
| blog | que faudrait-il qu’il soit vrai pour que ce soit un 3 | qu’est-ce qui devrait être vrai pour que ce soit un 3 |
| blog | douze sur vingt un schéma | douze sur vingt une tendance |

**Brazilian Portuguese.** Also: "time" everywhere; the site says it 115 times, the room says "equipe".

| Where | Now | Replace with |
|-|-|-|
| landing | Vote de novo em um só passo. | Volte a jogar com um clique. |
| landing | Executar a rodada | Ver a rodada |
| landing | não definimos cookies | não gravamos cookies |
| landing | As rodadas acabam na hora | As rodadas terminam no tempo certo |
| landing | Jurídico | Legal |
| landing | O link de convite já a leva. | O link de convite já inclui a senha. |
| access | Convide sua equipe | Convide seu time |
| app | Este aparelho | Este dispositivo |
| app | Tente novamente. | Tente de novo. |
| insights | Vitórias por carta | Valores finais por carta |
| glossary | Planning Poker online, ou poker de planejamento, é | Planning poker é |
| glossary | as duas pessoas mais sêniores | as duas pessoas mais experientes |
| guide | Um ponto só não é um número fixo | Só que um ponto não é um número fixo |
| blog | nenhuma regra de votação o cria | nenhuma regra de votação cria esse conhecimento |
| blog | Estacione-o | Deixe-o para depois |

**Simplified Chinese.** Also: 计划扑克 throughout, and 亮牌 as the only word for the reveal.

| Where | Now | Replace with |
|-|-|-|
| landing | 再投一次，一步即可 | 一键即可重新加入投票 |
| landing | 暗中投票 | 投票保密 |
| landing | 议题，如果你需要 | 议题可选 |
| landing | 全球敏捷团队的共同选择 | 深受全球敏捷团队喜爱 |
| contact | 联系我们 | 联系我 |
| settings | 全员投票后自动揭示 | 全员投票后自动亮牌 |
| settings | 自动揭示前的等待时间 | 自动亮牌前的等待时间 |
| insights | 揭示所用的总时间 | 亮牌总用时 |
| insights | 每个已决定主题的最终值 | 每个已决定议题的最终值 |
| insights | 每张卡牌的胜出次数 | 每张牌成为最终值的次数 |
| topics | 本次会议总结 | 本场总结 |
| guide | 细台阶招细争论 | 刻度越细，争论越细 |
| guide | 更不乐观、更准 | 没那么乐观，也更准确 |
| blog | 二投后仍相差 | 第二次投票后仍相差 |
| blog | 首投就全一致 | 第一次投票就完全一致 |
